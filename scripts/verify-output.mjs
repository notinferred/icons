import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { crc32, gunzipSync, inflateRawSync } from 'node:zlib'
import { sha256 } from './packs.mjs'
import { createCatalog } from '../lib/catalog.mjs'
import { compareCatalogs } from '../lib/changes.mjs'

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
  assert.equal(entries.has('services.json'), kind !== 'interface')
  const members = catalog.icons.filter(i => i.pack === kind)
  assert.equal([...entries.keys()].filter(k => k.endsWith('.svg')).length, members.length)
  assert.equal(pack.icons, members.length)
  for (const member of members) {
    const bytes = read('icons/' + member.key + '.svg')
    assert.equal(sha256(bytes), member.sha256)
    assert.deepEqual(entries.get(member.key.split('/')[1] + '.svg'), bytes)
  }
}
const runtime = createCatalog(json('core.json'), manifest.files['extra.json'])
await runtime.installExtras(() => read(manifest.files['extra.json'].path))
for (const i of catalog.icons) {
  if (i.pack === 'interface') continue
  for (const site of i.aliases) assert.equal('services/' + runtime.markForSite(site).id, i.key)
}
const html = read('index.html').toString()
const guide = read('principles/index.html').toString()
assert.doesNotMatch(html + guide, /<!-- (?:catalog|icon|contents|principles)|localhost|127\.0\.0\.1|data:image\/|\.review\//)
assert.equal(JSON.parse(html.match(/id="catalog">(.+?)<\/script>/)[1]).gallery.length, keys.size)
const examples = [...guide.matchAll(/href="\/#([^"]+)"/g)]
assert.ok(examples.length)
for (const [, key] of examples) assert.ok(keys.has(key))
console.log('Verified archives, individual drawings, aliases, pack checksums and guide examples.')
