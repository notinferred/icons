import test from 'node:test'
import assert from 'node:assert/strict'
import { sha256 } from '../scripts/packs.mjs'
import { compact, drawings, installCommand, packages, pascal, read, versions } from '../packages/catalog.mjs'
import { records, releases, packageBytes } from '../packages/archives.mjs'
import { emitCollection } from '../packages/emit.mjs'
import { checkUIContents } from '../packages/package.mjs'
import { example } from '../packages/examples.mjs'
import { readme } from '../packages/guides.mjs'
import { svgFiles, fontInput } from '../packages/static.mjs'
import { familyOf, keyOf, drawingKind } from '../lib/changes.mjs'
import { readSvg } from '../lib/drawing.mjs'

const library = drawings()
const { ui, extended, aliases, controls, gallery, lab } = library
const source = file => read(file).toString()
const byId = id => packages.find(p => p.id === id)

test('every entry has a distinct, pinned preview archive and an installation guide', () => {
  const { current, all } = releases()
  assert.deepEqual(current.versions, versions)
  assert.deepEqual(current.packages.map(i => [i.id, i.name, i.file, i.version]),
    packages.map(i => [i.id, i.name, i.file, i.version]))
  assert.equal(new Set(packages.map(i => i.name)).size, packages.length)
  assert.equal(new Set(packages.map(i => i.file)).size, packages.length)
  assert.deepEqual(current.archives.map(a => a.kind), ['icons', 'icons-font', 'icons-packages'])
  assert.equal(records(current).length, packages.length + 3)
  for (const pkg of packages) {
    const record = all.get(pkg.file)
    assert.ok(record.bytes < record.unpackedBytes)
    assert.match(record.integrity, /^sha512-[A-Za-z0-9+/]{86}==$/)
    assert.match(pkg.name, /^@notinferred\/icons(-[a-z0-9-]+)?$/)
    const text = readme(pkg, packages)
    assert.ok(text.includes(installCommand(pkg)))
    assert.ok(text.includes(example(pkg)))
    assert.ok(source('packages/README.md').includes(pkg.name + '`]'))
    assert.doesNotMatch(text, /undefined|localhost|\/Users\/|file:\/\//)
  }
  assert.ok(source('README.md').includes(installCommand(byId('react'))))
  assert.throws(() => records({ schema: 1, packages: [{ file: '../bad', bytes: 1 }], archives: [] }))
})

test('package exports keep the 24-unit UI family opt-in and reuse base modules', () => {
  assert.equal(extended.length + Object.keys(aliases).length, controls.items.length)
  for (const pkg of packages.filter(p => !p.tooling && p.id !== 'lab')) {
    const files = new Map(), exports = {}
    emitCollection(pkg, ui, 'icons', files, exports)
    emitCollection(pkg, extended, 'ui', files, exports, aliases)
    assert.ok(files.get('icons/index.js').includes('default as KeyIcon'))
    assert.ok(files.get('icons/index.js').includes('default as VpnIcon'))
    assert.ok(files.get('dynamic.js').includes("'mobile-data': () => import('./icons/arrow-up-down."))
    assert.ok(exports['./icons/vpn'].default.startsWith('./icons/globe-shield.'))
    assert.ok(files.get('dynamic.js').includes("'shield-key': () => import('./icons/shield-key."))
    assert.ok(!files.get('icons/index.js').includes('../ui/'))
    assert.ok(!files.get('dynamic.js').includes('./ui/'))
    assert.equal(files.get('ui/index.js').trim().split('\n').length, controls.items.length)
    assert.ok(files.get('ui/dynamic.js').includes("'key': () => import('../icons/key."))
    for (const [name, id] of Object.entries(aliases)) {
      const base = exports['./ui/' + name]
      assert.ok(base.default.startsWith('./icons/' + id + '.'))
      assert.ok(files.has(base.default.slice(2)))
      assert.ok(files.has(base.types.slice(2)))
      assert.ok(!files.has('ui/' + name + '.d.ts'))
    }
    for (const i of extended) {
      assert.ok(files.has('ui/' + i.id + '.d.ts'))
      const spec = exports['./ui/*'].default.replace('*', i.id)
      assert.ok(files.has(spec.slice(2)))
    }
  }
})

test('all example imports refer to the correct collection and use catalog IDs only', () => {
  for (const i of gallery) {
    const family = familyOf(i)
    const sample = { family, id: i.id, name: i.name }
    const path = family === 'interface' ? pascal(i.id) : keyOf(i)
    for (const pkg of packages.filter(p => !p.tooling && p.id !== 'lab')) {
      const snippet = example(pkg, sample)
      assert.ok(snippet.includes(path), pkg.id + ' / ' + path)
      assert.ok(!snippet.includes('undefined'))
    }
  }
  assert.throws(() => example(byId('vue'), { family: 'ui', id: '../x', name: 'Invalid' }))
})

test('static SVGs preserve stroke, solid, accent, compact and compatible forms', () => {
  const files = svgFiles(library)
  for (const item of gallery) {
    const name = keyOf(item).replace(/^interface\//, 'icons/') + '.svg'
    const kind = drawingKind(item)
    assert.equal(readSvg(kind, files.get(name), item.accent), item.d)
    if (item.small) assert.equal(readSvg(kind, files.get('small/' + name)), item.small)
    assert.equal(!!compact(item).solid, !!item.solid)
  }
  for (const i of controls.items) {
    if (i.base) assert.equal(files.get('ui/' + i.id + '.svg'), files.get('icons/' + i.base + '.svg'))
    for (const style of ['regular', 'bold', 'editable']) assert.ok(files.has('ui/' + style + '/' + i.id + '.svg'))
  }
  assert.equal((files.get('sprite.svg').match(/<symbol id=/g) || []).length, ui.length)
})

test('font assignments are unique and unaffected by catalog order', () => {
  const first = fontInput(ui, versions.core)
  const second = fontInput(ui.toReversed(), versions.core)
  assert.equal(first.icons.length, ui.length)
  assert.deepEqual(first.icons, second.icons.toReversed())
  assert.equal(new Set(first.icons.map(i => i[1])).size, ui.length)
  assert.throws(() => fontInput([{ id: 'unassigned-test-subject', d: '' }], versions.core), /codepoint/)
})

test('experimental variants reuse their established shapes', () => {
  const base = Object.fromEntries(ui.map(i => [i.id, i.d]))
  const draft = Object.fromEntries(lab.map(i => [i.id, i.d]))
  assert.ok(draft['calendar-pause'].startsWith(base.calendar))
  assert.ok(draft['cloud-pause'].startsWith(base.cloud))
  assert.ok(draft['scan-check'].startsWith(base.scan.split('m4-4h10')[0]))
  assert.ok(draft['folder-clock'].endsWith(base['calendar-clock'].slice(base['calendar-clock'].indexOf('M12.5 17a'))))
})

test('packages reject non-library files in the UI directory', () => {
  const unexpected = new Map([['ui/notes.html', '']])
  for (const pkg of packages) {
    assert.throws(() => checkUIContents(unexpected, pkg, library), /Unexpected UI package file/)
  }
})

test('deployments restore the same pinned bytes without networking on a local build', async () => {
  const expected = Buffer.from('sample')
  const pin = { file: 'sample.tgz', sha256: sha256(expected), bytes: expected.length }
  const wrong = () => Buffer.from('stale!')
  const missing = () => null
  let count = 0
  const request = async url => {
    count++
    assert.equal(url, 'https://icons.notinferred.com/packages/sample.tgz')
    return new Response(expected)
  }
  assert.equal(await packageBytes(pin, () => expected, request), expected)
  assert.equal(await packageBytes(pin, missing, null), null)
  assert.equal(await packageBytes(pin, wrong, null), null)
  assert.equal(count, 0)
  assert.deepEqual(await packageBytes(pin, missing, request), expected)
  assert.deepEqual(await packageBytes(pin, wrong, request), expected)
  assert.equal(count, 2)
  await assert.rejects(packageBytes(pin, missing, async () => new Response(wrong())), /Unexpected package bytes/)
  await assert.rejects(packageBytes(pin, missing, async () => new Response('', { status: 404 })), /Missing/)
})
