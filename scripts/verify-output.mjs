import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { crc32, gunzipSync, inflateRawSync } from 'node:zlib'
import { sha256 } from './packs.mjs'
import { createCatalog } from '../lib/catalog.mjs'
import { compareCatalogs } from '../lib/changes.mjs'
import { readSvg, toSvg, smallLimit } from '../lib/drawing.mjs'
import { collectionItems } from '../collections/catalog.mjs'
import { releases, matches } from '../packages/archives.mjs'
import { controlSvg } from '../collections/render.mjs'

const read = file => readFileSync(new URL('../dist/' + file, import.meta.url))
const json = file => JSON.parse(read(file))
const manifest = json('manifest.json')
const catalog = json('catalog.json')
const keys = new Set(catalog.icons.map(i => i.key))
assert.deepEqual(compareCatalogs(catalog, catalog), [])

function verify(data, descriptor) {
  assert.equal(data.length, descriptor.bytes)
  assert.equal(sha256(data), descriptor.sha256)
}

// Read the central directory, then follow each offset, decompress the entry and
// check its CRC. This also checks that ZIP contents equal individual downloads.
function unpack(data) {
  const entries = new Map()
  const tail = data.length - 22
  assert.equal(data.readUInt32LE(tail), 0x06054b50)
  let offset = data.readUInt32LE(tail + 16)
  assert.equal(offset + data.readUInt32LE(tail + 12), tail)
  while (offset < tail) {
    assert.equal(data.readUInt32LE(offset), 0x02014b50)
    const pos = data.readUInt32LE(offset + 42)
    assert.equal(data.readUInt32LE(pos), 0x04034b50)
    assert.equal(data.readUInt16LE(pos + 8), 8)
    const nameLength = data.readUInt16LE(offset + 28)
    const name = data.toString('ascii', offset + 46, offset + 46 + nameLength)
    assert.equal(data.toString('ascii', pos + 30, pos + 30 + nameLength), name)
    assert.ok(!entries.has(name))
    const start = pos + 30 + nameLength
    const bytes = inflateRawSync(data.subarray(start, start + data.readUInt32LE(offset + 20)))
    assert.equal(bytes.length, data.readUInt32LE(offset + 24))
    assert.equal(crc32(bytes), data.readUInt32LE(offset + 16))
    entries.set(name, bytes)
    offset += 46 + nameLength
  }
  assert.equal(offset, tail)
  assert.equal(entries.size, data.readUInt16LE(tail + 10))
  return entries
}

verify(read('catalog.json'), manifest.catalog)
for (const [kind, archive] of Object.entries(manifest.archives)) {
  const name = kind + '.json'
  const pack = manifest.files[name]
  const data = read(name)
  verify(data, pack)
  assert.deepEqual(data, read(pack.path))
  assert.deepEqual(data, gunzipSync(read(name + '.gz')))
  const zip = read(archive.path)
  verify(zip, archive)
  const entries = unpack(zip)
  assert.ok(entries.has('LICENSE'))
  if (kind === 'tools') assert.deepEqual(entries.get('licenses/apache-2.0.txt'), read('licenses/apache-2.0.txt'))
  assert.equal(entries.has('services.json'), kind === 'core' || kind === 'extra')
  assert.equal(entries.has('tools.json'), kind === 'tools')
  const members = catalog.icons.filter(i => i.pack === kind)
  assert.equal([...entries.keys()].filter(k => k.endsWith('.svg')).length, members.length)
  assert.equal(pack.icons, members.length)
  for (const member of members) {
    const bytes = read('icons/' + member.key + '.svg')
    assert.equal(sha256(bytes), member.sha256)
    assert.deepEqual(entries.get(member.key.split('/')[1] + '.svg'), bytes)
  }
}
const controls = collectionItems()
// Only downloadable SVGs belong in the UI formats directory.
const filenames = controls.items.map(i => i.id + '.svg').sort()
assert.deepEqual(readdirSync(new URL('../dist/icons/ui/', import.meta.url)).sort(), filenames)
const formats = new URL('../dist/ui/', import.meta.url)
assert.deepEqual(readdirSync(formats).sort(), ['bold', 'editable', 'regular'])
for (const style of readdirSync(formats)) {
  assert.deepEqual(readdirSync(new URL(style + '/', formats)).sort(), filenames)
}
const extension = json('ui.json')
const coreControls = json('interface.json')
assert.equal(controls.version, manifest.ui.source)
assert.deepEqual(Object.keys(manifest.ui.styles), ['standard', 'regular', 'bold', 'editable'])
const additions = unpack(read(manifest.archives.ui.path))
assert.deepEqual(JSON.parse(additions.get('aliases.json')), extension.aliases)
for (const [style, entry] of Object.entries(manifest.ui.styles)) {
  const bytes = read(entry.path)
  verify(bytes, entry)
  const entries = unpack(bytes)
  assert.equal(entry.icons, controls.items.length)
  assert.equal(entries.size, entry.icons + 3)
  assert.deepEqual(entries.get('LICENSE'), additions.get('LICENSE'))
  assert.deepEqual(entries.get('SOURCES.md'), additions.get('SOURCES.md'))
  assert.deepEqual(JSON.parse(entries.get('material.json')), controls.material)
  for (const item of controls.items) {
    const file = item.id + '.svg'
    const prefix = style === 'standard' ? 'icons/ui/' : 'ui/' + style + '/'
    const data = read(prefix + file)
    assert.deepEqual(entries.get(file), data)
    if (style === 'editable') {
      assert.equal(data.toString(), controlSvg(item))
    } else if (style === 'standard') {
      if (item.base) {
        assert.equal(extension.aliases[item.id], item.base)
        assert.ok(coreControls.icons[item.base])
        assert.deepEqual(data, read('icons/interface/' + item.base + '.svg'))
      } else {
        assert.deepEqual(data, additions.get(file))
        const mode = extension.solid.includes(item.id) ? 'ui' : 'interface'
        assert.equal(readSvg(mode, data.toString()), extension.icons[item.id])
      }
    } else readSvg('ui', data.toString())
  }
}
verify(read('taxonomy.json'), manifest.taxonomy)
verify(read(manifest.small.path), manifest.small)
const small = json(manifest.small.path)
assert.equal(small.maxSize, smallLimit)
assert.equal(Object.keys(small.icons).length, manifest.small.icons)
assert.equal(manifest.small.icons, catalog.icons.filter(i => i.smallSha256).length)
const smallZip = read(manifest.small.archive.path)
verify(smallZip, manifest.small.archive)
const smallFiles = unpack(smallZip)
assert.equal([...smallFiles.keys()].filter(k => k.endsWith('.svg')).length, manifest.small.icons)
const notes = JSON.parse(smallFiles.get('notes.json'))
assert.ok(!Object.hasOwn(small.icons, 'tools/grunt'))
assert.deepEqual(read('small/tools/grunt.svg'), read('icons/tools/grunt.svg'))
for (const { key, smallSha256 } of catalog.icons.filter(i => i.smallSha256)) {
  const data = read('small/' + key + '.svg')
  assert.equal(sha256(data), smallSha256)
  assert.equal(data.toString(), toSvg(key.split('/')[0], small.icons[key]))
  assert.deepEqual(smallFiles.get(key + '.svg'), data)
  assert.ok(notes[key])
}
for (const { id, items } of json('taxonomy.json').categories) {
  const descriptor = manifest.categories[id]
  const bytes = read(descriptor.path)
  verify(bytes, descriptor)
  const archive = unpack(bytes)
  assert.ok(archive.has('LICENSE'))
  assert.equal(archive.has('SOURCES.md'), items.some(key => !key.startsWith('interface/')))
  assert.deepEqual(JSON.parse(archive.get('category.json')).items.map(i => i.key), items)
  assert.equal([...archive.keys()].filter(name => name.endsWith('.svg')).length, items.length)
  for (const key of items) assert.deepEqual(archive.get(key + '.svg'), read('icons/' + key + '.svg'))
}
for (const file of ['interface.zip', 'core.zip', 'extra.zip', 'tools.zip', 'small.zip', 'alert-channels.zip', 'grid.svg']) {
  assert.deepEqual(read('icons-' + file), read('keypaste-' + file))
}
const runtime = createCatalog(json('core.json'), manifest.files['extra.json'])
await runtime.installExtras(() => read(manifest.files['extra.json'].path))
for (const i of catalog.icons) {
  if (!i.key.startsWith('services/')) continue
  for (const site of i.aliases) assert.equal('services/' + runtime.markForSite(site).id, i.key)
}
const html = read('index.html').toString()
const bundle = read(manifest.channels.path)
verify(bundle, manifest.channels)
const channels = unpack(bundle)
const selection = JSON.parse(channels.get('channels.json'))
assert.equal(selection.smallLimit, smallLimit)
assert.equal(selection.items.length, 11)
assert.equal(manifest.channels.icons, selection.items.length)
assert.deepEqual(selection.items.map(i => i.key), json('taxonomy.json').categories.find(c => c.id === 'alert-channels').items)
for (const { key } of selection.items) {
  assert.deepEqual(channels.get(key + '.svg'), read('icons/' + key + '.svg'))
  if (small.icons[key]) assert.deepEqual(channels.get('small/' + key + '.svg'), read('small/' + key + '.svg'))
}
for (const filename of ['SOURCES.md', 'licenses/tool-notices.txt', 'licenses/Unlicense.txt']) {
  assert.deepEqual(channels.get(filename), read(filename))
}
const packages = read('packages/index.html').toString()
const guide = read('principles/index.html').toString()
const grid = read('grid/index.html').toString()
const comparison = read('compare/index.html').toString()
const research = read('research/index.html').toString()
const construction = read('research/construction/index.html').toString()
const motion = read('motion/index.html').toString()
assert.doesNotMatch(html + packages + guide + grid + comparison + research + construction + motion, /<!-- (?:catalog|icon|contents|principles|comparison)|localhost|127\.0\.0\.1|data:image\/|\.review\//)
const embedded = JSON.parse(html.match(/id="catalog">(.+?)<\/script>/)[1])
assert.equal(embedded.gallery.length, keys.size)
assert.deepEqual(embedded.uiAliases, extension.aliases)
const compared = JSON.parse(comparison.match(/id="drawings">(.+?)<\/script>/)[1])
assert.equal(compared.length, embedded.gallery.length)
assert.match(html, /href="\/compare\/"/)
for (const file of ['compare-worker.js', 'compare-pixels.js', 'lib/similarity.mjs']) read(file)
for (const [at, i] of compared.entries()) {
  const source = embedded.gallery[at]
  for (const attr of ['id', 'pack', 'name', 'aliases', 'sites', 'd', 'solid', 'small', 'accent']) {
    assert.deepEqual(i[attr], source[attr], i.id + ' ' + attr)
  }
  if (i.pack === 'interface' || i.pack === 'ui') {
    let key = i.pack + '/' + i.id
    while (embedded.shapes.icons[key].variantOf) key = embedded.shapes.icons[key].variantOf
    assert.equal(i.base, key)
  } else assert.equal(i.base, undefined)
}
for (const item of embedded.gallery) {
  const family = ['core', 'extra'].includes(item.pack) ? 'services' : item.pack
  assert.equal(item.small, small.icons[family + '/' + item.id])
}
assert.deepEqual(embedded.taxonomy, json('taxonomy.json'))
const fit = JSON.parse(grid.match(/id="data">(.+?)<\/script>/)[1])
assert.deepEqual(fit.aligned, json('research/review.json').review)
assert.deepEqual(fit.shifted, json('research/weights.json').review)
assert.deepEqual(fit.offsets, json('research/weights.json').offsets)
assert.deepEqual(fit.ui, json('research/ui-sizes.json').review)
for (const descriptor of [manifest.shapes, manifest.grid]) verify(read(descriptor.path), descriptor)
assert.deepEqual(fit.shapes, json(manifest.shapes.path))
assert.deepEqual(embedded.shapes, fit.shapes)
const checks = json(manifest.grid.path).checks
const controlCount = manifest.files['interface.json'].icons + manifest.files['ui.json'].icons
assert.equal(fit.items.length, controlCount)
assert.equal(Object.keys(fit.shapes.icons).length, controlCount)
assert.equal(Object.keys(checks).length, controlCount)
assert.equal(fit.groups.flatMap(group => group.entries).length, fit.items.length)
const ui = json('interface.json')
// A matching page element steals the hash and scrolls to that control on load.
for (const [, id] of grid.matchAll(/ id="([^"]+)"/g)) {
  assert.ok(!Object.hasOwn(ui.icons, id) && !Object.hasOwn(ui.aliases, id), 'Grid id shadows icon ' + id)
}
for (const i of fit.items) {
  const extra = i.id.startsWith('ui/')
  const key = extra ? i.id : 'interface/' + i.id
  assert.equal(i.d, extra ? extension.icons[i.id.slice(3)] : ui.icons[i.id])
  assert.equal(i.small, small.icons[key])
  assert.ok(fit.shapes.icons[key])
  assert.deepEqual(i.check, checks[key])
  assert.deepEqual(i.check.sizes, embedded.sizeWarnings[key] ?? [])
  assert.ok(['pass', 'reviewed', 'size-limit'].includes(i.check.status), key)
  assert.ok(i.standard.points.length)
}
const guides = read('guides/index.html').toString()
const logos = read('logos/index.html').toString()
for (const [path, page] of [['principles', guide], ['research', research], ['research/construction', construction], ['motion', motion]]) {
  assert.ok(guides.includes('href="/' + path + '/"'))
  assert.ok(page.includes('href="/guides/"'))
  for (const [, fragment] of page.matchAll(/href="#([^"]+)"/g)) assert.ok(page.includes('id="' + fragment + '"'), fragment)
}
assert.ok(html.includes('href="/logos/"'))
const logoArchive = unpack(read('logos/all-logos.zip'))
const standard = read('logos/standard.md')
assert.deepEqual(logoArchive.get('standard.md'), standard)
const projects = ['notinferred', 'keypaste', 'cronradar', 'massoutage', 'icons']
for (const project of projects) {
  assert.ok(logos.includes('name="project" value="' + project + '"'))
  const bundle = unpack(read('logos/' + project + '-logos.zip'))
  assert.deepEqual(bundle.get('standard.md'), standard)
  const forms = project === 'icons' ? ['combined'] : ['combined', 'symbol', 'wordmark']
  for (const form of forms) {
    for (const mode of ['light', 'dark', 'black', 'white']) {
      const name = [project, form, mode].join('-')
      for (const type of ['svg', 'png']) {
        const file = name + '.' + type
        const entry = type.toUpperCase() + '/' + file
        const asset = read('identity/' + file)
        assert.deepEqual(bundle.get(entry), asset, file)
        assert.deepEqual(logoArchive.get(project + '/' + entry), asset, file)
      }
    }
  }
  if (project === 'keypaste') {
    assert.deepEqual(bundle.get('Iris-LICENSE.txt'), read('LICENSE'))
    assert.deepEqual(logoArchive.get('keypaste/Iris-LICENSE.txt'), read('LICENSE'))
  }
  assert.equal(bundle.size, forms.length * 8 + (project === 'keypaste' ? 2 : 1))
}
assert.equal(logoArchive.size, 52 * 2 + 2) // SVG and PNG pairs, the standard and the Iris notice.
const pageColor = read('style.css').toString().match(/--page:\s*(#[0-9a-f]{6});/i)?.[1]
assert.ok(pageColor, 'Missing page background')
const missing = read('404.html').toString()
for (const page of [html, packages, guide, research, construction, motion, grid, comparison, logos, guides, missing]) {
  assert.ok(page.includes(`<meta name="theme-color" content="${pageColor}">`), 'Browser bar must match the page background')
  assert.doesNotMatch(page, /<!-- (?:site-)?(?:header|footer|specimen|projects|compact contents)/)
  for (const [, path] of page.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
    const { pathname, hash } = new URL(path, 'https://icons.notinferred.com')
    if (pathname === '/grid/' && hash) assert.ok(ui.icons[hash.slice(1)], path)
    if (pathname !== '/') read(pathname.slice(1) + (pathname.endsWith('/') ? 'index.html' : ''))
  }
}
const downloads = releases()
assert.deepEqual(json('packages/manifest.json'), downloads.current)
for (const name of readdirSync(new URL('../dist/packages/', import.meta.url))) {
  if (['index.html', 'manifest.json', 'SHA256SUMS.txt'].includes(name)) continue
  const entry = downloads.all.get(name)
  assert.ok(entry && matches(read('packages/' + name), entry), 'Unexpected package file ' + name)
}
const packageSamples = JSON.parse(packages.match(/id="examples" type="application\/json">(.+?)<\/script>/)[1])
assert.deepEqual(Object.keys(packageSamples.names).sort(), [...keys].sort())
assert.deepEqual(packageSamples.sourceOnly, embedded.sourceOnly)
assert.deepEqual(packageSamples.revised, embedded.revised)
for (const key of embedded.revised) assert.ok(keys.has(key) && !embedded.sourceOnly.includes(key), key)
for (const key of embedded.sourceOnly) assert.ok(keys.has(key), key)
if (downloads.current.versions.core === '0.1.0-next.1') {
  assert.ok(embedded.revised.includes('interface/signal'))
  assert.ok(embedded.revised.includes('services/signal'))
  assert.ok(embedded.revised.includes('services/amazon'))
  assert.ok(!embedded.revised.includes('services/github'))
  assert.ok(embedded.sourceOnly.includes('interface/wifi-lock'))
  assert.ok(embedded.sourceOnly.includes('interface/globe-shield'))
  assert.ok(!embedded.sourceOnly.includes('interface/signal'))
  assert.ok(embedded.sourceOnly.includes('interface/resistor'))
  assert.ok(!embedded.sourceOnly.includes('interface/cpu'))
  assert.ok(!embedded.sourceOnly.includes('interface/wifi'))
  assert.ok(embedded.sourceOnly.includes('ui/rabbit'))
  assert.ok(!embedded.sourceOnly.includes('ui/cat'))
  assert.ok(!embedded.sourceOnly.includes('ui/bird'))
  const pending = pack => embedded.sourceOnly.filter(key => key.startsWith(pack + '/')).length
  assert.equal(Object.keys(ui.icons).length - pending('interface'), 512)
  // The preview shipped its own drawing for these UI names. They now link to a core control.
  const linked = ['dice']
  for (const id of linked) assert.equal(extension.aliases[id], id)
  assert.equal(Object.keys(extension.icons).length - pending('ui') + linked.length, 597)
}
assert.equal(Object.keys(packageSamples.examples).length, json('packages/manifest.json').packages.length)
assert.match(read('lib/parts.mjs').toString(), /function interfaceParts/)
assert.ok(!grid.includes('<!-- drawing-guides -->'))
assert.equal((construction.match(/<figure class="examples">/g) ?? []).length, 3)
for (const [alias, id] of Object.entries(json('interface.json').aliases)) {
  assert.ok(!keys.has('interface/' + alias))
  assert.deepEqual(read('icons/interface/' + alias + '.svg'), read('icons/interface/' + id + '.svg'))
}
for (const [alias, id] of Object.entries(embedded.redirects)) {
  assert.ok(keys.has('services/' + id) && !keys.has('services/' + alias))
  assert.deepEqual(read('icons/services/' + alias + '.svg'), read('icons/services/' + id + '.svg'))
}
const examples = [...(guide + research + construction + motion).matchAll(/href="\/#([^"]+)"/g)]
assert.ok(examples.length)
for (const [, key] of examples) {
  if (key === 'changes' || key === 'packs') assert.ok(html.includes('<dialog id="' + key + '"'))
  else if (key.startsWith('search/')) assert.ok(key.slice(7))
  else if (key.startsWith('category/')) assert.ok(embedded.taxonomy.categories.some(c => c.id === key.slice(9)))
  else if (key.startsWith('size/')) assert.ok(keys.has(key.split('/').slice(1, 3).join('/')))
  else assert.ok(keys.has(key))
}
console.log('Verified archives, individual drawings, aliases, pack checksums, guide examples and project logo downloads.')
