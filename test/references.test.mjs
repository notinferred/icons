import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { checkOnline, compareImage, inspectLinks, validateReferences } from '../scripts/reference-check.mjs'
import { sha256 } from '../scripts/packs.mjs'

const file = name => JSON.parse(readFileSync(new URL('../' + name, import.meta.url), 'utf8'))
const svg = Buffer.from('<svg viewBox="0 0 24 24"></svg>')
const old = { sha256: sha256(svg) }
const linked = { ...old, url: 'https://example.test/a.svg', linked: true }
const site = 'example.test'

test('the baseline only names catalog hosts and public image references', () => {
  const known = new Set(file('services.json').flatMap(i => i.sites))
  validateReferences(file('references.json'), known)
  const fixture = sites => validateReferences({ version: 1, sites }, new Set([site]))
  assert.doesNotThrow(() => fixture({ [site]: linked }))
  assert.throws(() => fixture({ 'other.test': linked }))
  for (const bad of [{ sha256: '' }, { url: 'http://example.test/a.svg' }, { url: linked.url + '?test' },
    { url: 'https://user@example.test/a.svg' }, { linked: false }, { foo: 1 },
    { alternates: false }, { alternates: [linked.url] }, { alternates: ['/relative'] }]) {
    assert.throws(() => fixture({ [site]: { ...linked, ...bad } }))
  }
})

test('MassOutage tracks the adaptive tab SVG and the PNG and ICO fallbacks', () => {
  const ref = file('references.json').sites['massoutage.com']
  const links = '<link rel="icon" href="/icon.svg?v=2"><link rel="icon" href="/favicon.ico?v=2">' +
    '<link rel="apple-touch-icon" href="/apple-touch-icon.png?v=2">'
  assert.equal(ref.linked, true)
  assert.equal(ref.url, 'https://massoutage.com/icon.svg')
  assert.equal(inspectLinks(links, 'https://massoutage.com/', ref.url, ref.alternates), 'same')
})

test('a new tab icon alongside a retained fallback triggers review for a complete link set', async () => {
  const home = 'https://example.test/'
  const head = '<link rel=icon href="/a.svg?v=1"><link rel=icon href="/other.svg">'
  assert.equal(inspectLinks(head, home, linked.url), 'same')
  assert.equal(inspectLinks(head, home, linked.url, [home + 'other.svg']), 'same')
  const result = await checkOnline(site, { ...linked, alternates: [] }, async url => {
    assert.equal(String(url), home)
    return new Response(head)
  })
  assert.equal(result.status, 'link-changed')
  const ref = file('references.json').sites['cronradar.com']
  assert.equal(ref.linked, true)
  assert.equal(ref.url, 'https://cronradar.com/icon.svg')
  assert.deepEqual(ref.alternates, ['https://cronradar.com/favicon.ico'])
})

test('unknown, identical, changed and unavailable are distinct results and never rewrite the baseline', () => {
  const before = structuredClone(old)
  assert.deepEqual(compareImage(undefined, svg), { status: 'new', sha256: old.sha256 })
  assert.deepEqual(compareImage(old, svg), { status: 'unchanged' })
  const other = Buffer.from('<svg><path/></svg>')
  assert.deepEqual(compareImage(old, other), { status: 'changed', sha256: sha256(other) })
  for (const input of [null, Buffer.from('<!doctype html>'), Buffer.alloc(1_000_001)]) {
    assert.deepEqual(compareImage(old, input), { status: 'unavailable' })
  }
  assert.deepEqual(old, before)
})

test('a changed link is a review signal, never an instruction to download a new asset', async () => {
  const home = 'https://example.test/'
  assert.equal(inspectLinks('<link href="a.svg?v=1" rel="shortcut icon">', home, linked.url), 'same')
  assert.equal(inspectLinks('<link rel=stylesheet href="style.css">', home, linked.url), 'unknown')
  const requests = []
  const result = await checkOnline(site, linked, async url => {
    requests.push(String(url))
    return new Response('<link rel="icon" href="https://cdn.example.test/new.svg">')
  })
  assert.deepEqual(requests, [home])
  assert.equal(result.status, 'link-changed')
})

test('link checks use the saved endpoint and reject missing, oversized or unrelated responses', async () => {
  const seen = []
  const result = await checkOnline(site, linked, async (url, options) => {
    seen.push(String(url))
    assert.equal(options.credentials, 'omit')
    return new Response(url.pathname === '/' ? '<link rel=icon href="a.svg">' : svg)
  })
  assert.deepEqual(seen, ['https://example.test/', linked.url])
  assert.deepEqual(result, { status: 'unchanged' })
  for (const response of [
    async () => new Response('Not found', { status: 404 }),
    async () => new Response(Buffer.alloc(1_000_001)),
    async () => Response.redirect('https://different.example/'),
    async () => { throw Error('offline') }
  ]) assert.equal((await checkOnline(site, old, response)).status, 'unavailable')
})
