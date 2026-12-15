import test from 'node:test'
import assert from 'node:assert/strict'
import { compareCatalogs } from '../lib/changes.mjs'
import { collect, collectInterface, compile, sha256, snapshot } from '../scripts/packs.mjs'

const { packs, gallery } = collect()
const catalog = snapshot(gallery)

test('the independent interface build matches the gallery and carries only interface names', () => {
  const { packs: separate } = collectInterface()
  assert.deepEqual(separate, [packs[0]])
  const { icons, aliases } = separate[0]
  assert.deepEqual(aliases, { 'key-round': 'key', 'more-horizontal': 'ellipsis', 'trash-2': 'trash', unlock: 'lock-open' })
  for (const [id, target] of Object.entries(aliases)) {
    assert.ok(icons[target])
    assert.equal(icons[id], undefined)
  }
  assert.doesNotMatch(JSON.stringify(separate), /https?:|\.com|services|website|\.org/)
})

test('snapshots cover drawings in both namespaces and match the published checksums', () => {
  const { files, manifest } = compile(packs, gallery)
  const data = files.get('catalog.json')
  assert.equal(sha256(data), manifest.catalog.sha256)
  assert.equal(data.length, manifest.catalog.bytes)
  assert.deepEqual(compareCatalogs(catalog, JSON.parse(data)), [])
  assert.equal(catalog.icons.length, gallery.length)
  for (const [name, stats] of Object.entries(manifest.files)) {
    assert.equal(stats.path, 'packs/' + stats.sha256 + '/' + name)
    assert.deepEqual(files.get(stats.path), files.get(name))
  }
})

test('a diff separates new, removed, redrawn, renamed, moved and remapped icons', () => {
  const before = structuredClone(catalog)
  const key = before.icons.find(i => i.key === 'interface/key')
  const github = before.icons.find(i => i.key === 'services/github')
  const added = before.icons.pop()
  key.sha256 = 'a'.repeat(64)
  github.pack = 'extra'
  github.name = 'Octocat'
  github.aliases = ['previous.example']
  before.icons.push({ ...key, key: 'interface/former' })
  assert.deepEqual(compareCatalogs(before, catalog), [
    { key: 'interface/former', changes: ['removed'] },
    { key: 'interface/key', changes: ['redrawn'] },
    { key: 'services/github', changes: ['renamed', 'moved', 'aliases'], added: ['github.com'], removed: ['previous.example'] },
    { key: added.key, changes: ['added'] }
  ])
})

test('malformed catalogs and conflicting icon keys cannot be compared', () => {
  const current = catalog.icons[0]
  for (const bad of [null, { version: 2 }, { version: 1, icons: [current, current] },
    ...[{ key: '../item' }, { sha256: 'x' }, { pack: 'core' }, { aliases: {} }].map(edit =>
      ({ version: 1, icons: [{ ...current, ...edit }] }))]) {
    assert.throws(() => compareCatalogs(bad, catalog))
  }
})
