import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { createCatalog, indexPack } from '../lib/catalog.mjs'
import { collect, compile } from '../scripts/packs.mjs'

const { packs } = collect()
const [, core, extra] = packs
const { files, manifest } = compile(packs)
const blob = files.get('extra.json')
const descriptor = manifest.files['extra.json']
const make = () => createCatalog(core, descriptor)

test('an exact site maps to one local shape for every alias', () => {
  const catalog = make()
  for (const [id, sites, d] of core.icons) {
    for (const site of sites) {
      const actual = catalog.markForSite(site)
      assert.equal(actual.id, id)
      assert.equal(actual.d, d)
      assert.equal(catalog.markForSite(site.toUpperCase()), actual)
      assert.ok(Object.isFrozen(actual))
    }
  }
  assert.equal(catalog.markForSite('keypaste.com').id, 'keypaste')
  assert.equal(catalog.markForSite('zoom.us'), catalog.markForSite('zoom.com'))
})

test('no URL parsing, fuzzy matching, filename resolution or implicit installs', () => {
  const catalog = make()
  for (const candidate of [null, undefined, {}, '', 'localhost', 'example.test', 'keypaste.com.example',
    'otherkeypaste.com', 'www.keypaste.com', 'https://keypaste.com', 'keypaste.com:443',
    'keypaste.com.', ' keypaste.com', 'keypaſte.com', 'keypaste.com/path', 'KEYPASTE.COM\n']) {
    assert.equal(catalog.markForSite(candidate), null)
  }
  for (const [, sites] of extra.icons) {
    for (const site of sites) assert.equal(catalog.markForSite(site), null)
  }
  assert.equal(catalog.hasExtras, false)
})

test('the explicit extra install is one shared call with no site argument', async () => {
  const catalog = make()
  let calls = 0
  async function load(...args) {
    calls++
    assert.deepEqual(args, [])
    return blob
  }
  const one = catalog.installExtras(load)
  const two = catalog.installExtras(load)
  assert.equal(one, two)
  assert.equal(catalog.markForSite('pypi.org'), null)
  await Promise.all([one, two])
  await catalog.installExtras(load)
  assert.equal(calls, 1)
  assert.equal(catalog.hasExtras, true)
  assert.equal(catalog.markForSite('testmuai.com').id, 'lambdatest')
  assert.equal(catalog.markForSite('testmuai.com'), catalog.markForSite('lambdatest.com'))
  for (const [id, sites, d] of extra.icons) {
    for (const site of sites) {
      assert.equal(catalog.markForSite(site).d, d)
      assert.equal(catalog.markForSite(site).id, id)
    }
  }
  assert.equal(catalog.markForSite('keypaste.com').id, 'keypaste')
})

test('failed reads, sizes or hashes keep the core intact and allow retry', async () => {
  const catalog = make()
  const before = catalog.markForSite('keypaste.com')
  const wrong = Buffer.from(blob)
  wrong[10] ^= 1
  for (const load of [
    () => { throw Error('offline') }, () => blob.subarray(1), () => wrong, () => blob.toString()
  ]) {
    await assert.rejects(catalog.installExtras(load))
    assert.equal(catalog.hasExtras, false)
    assert.equal(catalog.markForSite('keypaste.com'), before)
    assert.equal(catalog.markForSite('pypi.org'), null)
  }
  await catalog.installExtras(() => blob)
  assert.equal(catalog.markForSite('pypi.org').id, 'pypi')
})

test('a missing descriptor prevents a load', async () => {
  const catalog = createCatalog(core)
  await assert.rejects(catalog.installExtras(() => assert.fail('unexpected call')), /descriptor/)
})

test('invalid records and collisions never partially install a pack', async () => {
  const row = extra.icons[0]
  for (const problem of [
    core.icons[0], row, ['sample', ['keypaste.com'], row[2]],
    ['sample', ['invalid'], row[2]], ['sample', ['test.dev'], 'M9'],
    ['sample', [], row[2]], ['bad/id', ['example.test'], row[2]],
    ['sample', ['test.dev'], row[2], 0]
  ]) {
    const bad = Buffer.from(JSON.stringify({ ...extra, icons: [row, problem] }))
    const catalog = createCatalog(core, { bytes: bad.length, sha256: createHash('sha256').update(bad).digest('hex') })
    await assert.rejects(catalog.installExtras(() => bad))
    assert.equal(catalog.markForSite(row[1][0]), null)
    assert.equal(catalog.markForSite('keypaste.com').id, 'keypaste')
  }
  assert.throws(() => indexPack(extra, 'core'), /Wrong pack/)
  assert.throws(() => indexPack({ ...extra, version: 0 }, 'extra'), /version/)
})
