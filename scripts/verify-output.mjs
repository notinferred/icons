import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { crc32, gunzipSync, inflateRawSync } from 'node:zlib'
import { sha256 } from './packs.mjs'
import { createCatalog } from '../lib/catalog.mjs'
import { compareCatalogs } from '../lib/changes.mjs'
import { toSvg, smallLimit } from '../lib/drawing.mjs'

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
const brand = read('brand/index.html').toString()
const kit = read(manifest.brand.path)
verify(kit, manifest.brand)
const assets = unpack(kit)
for (const name of ['README.md', 'iris.svg', 'iris-dark.svg', 'app-icon.svg', 'wordmark.svg', 'wordmark-dark.svg',
  'colors.json', 'colors.css', 'LICENSE', 'gantari-v2.woff2', 'jetbrains-mono.woff2', 'licenses/gantari-OFL.txt',
  'licenses/jetbrains-mono-OFL.txt']) {
  assert.deepEqual(assets.get(name), read((name === 'LICENSE' || name.includes('/') || name.endsWith('.woff2') ? '' : 'brand/') + name))
}
const colors = json('brand/colors.json')
assert.equal(read('brand/iris-dark.svg').toString(), read('brand/iris.svg').toString().replace('currentColor', colors.dark.window))
const wordmark = read('brand/wordmark.svg').toString()
assert.ok(wordmark.includes(colors.dark.ink) && wordmark.includes(colors.dark.accent))
assert.equal(read('brand/wordmark-dark.svg').toString(), wordmark.replace(colors.dark.ink, colors.dark.window))
for (const values of Object.values(colors)) {
  for (const [name, value] of Object.entries(values)) {
    assert.ok(brand.includes('data-copy="' + value + '"'))
    assert.ok(read('brand/colors.css').toString().includes('--keypaste-' + name + ': ' + value + ';'))
  }
}
for (const [, file] of brand.matchAll(/(?:src|href)="\/([^"#]+)"/g)) {
  assert.ok(read(file.endsWith('/') ? file + 'index.html' : file).length > 0)
}
const runtime = createCatalog(json('core.json'), manifest.files['extra.json'])
await runtime.installExtras(() => read(manifest.files['extra.json'].path))
for (const i of catalog.icons) {
  if (!i.key.startsWith('services/')) continue
  for (const site of i.aliases) assert.equal('services/' + runtime.markForSite(site).id, i.key)
}
const html = read('index.html').toString()
const guide = read('principles/index.html').toString()
assert.doesNotMatch(html + guide + brand, /<!-- (?:catalog|icon|contents|principles)|localhost|127\.0\.0\.1|data:image\/|\.review\//)
const embedded = JSON.parse(html.match(/id="catalog">(.+?)<\/script>/)[1])
assert.equal(embedded.gallery.length, keys.size)
for (const item of embedded.gallery) {
  const family = ['core', 'extra'].includes(item.pack) ? 'services' : item.pack
  assert.equal(item.small, small.icons[family + '/' + item.id])
}
assert.deepEqual(embedded.taxonomy, json('taxonomy.json'))
for (const [alias, id] of Object.entries(json('interface.json').aliases)) {
  assert.ok(!keys.has('interface/' + alias))
  assert.deepEqual(read('icons/interface/' + alias + '.svg'), read('icons/interface/' + id + '.svg'))
}
for (const [alias, id] of Object.entries(embedded.redirects)) {
  assert.ok(keys.has('services/' + id) && !keys.has('services/' + alias))
  assert.deepEqual(read('icons/services/' + alias + '.svg'), read('icons/services/' + id + '.svg'))
}
const examples = [...guide.matchAll(/href="\/#([^"]+)"/g)]
assert.ok(examples.length)
for (const [, key] of examples) assert.ok(keys.has(key))
console.log('Verified archives, individual drawings, aliases, pack checksums and guide examples.')
