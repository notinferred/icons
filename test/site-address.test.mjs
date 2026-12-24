import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { collectWebsites } from '../scripts/packs.mjs'
import { siteAnswers, siteData } from '../scripts/site-answers.mjs'
import { countRequest, siteIcons, visitor } from '../worker/handler.mjs'
import { domainFinder, isDomain } from '../worker/names.mjs'

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8')
const { packs } = collectWebsites()
const data = siteData(packs)
const registeredDomain = domainFinder(data.suffixes)
const fetch = siteIcons(data)

function ask(path, { method = 'GET', address = '192.0.2.1', limit = async () => ({ success: true }), run = async () => {} } = {}) {
  const counted = [], keys = [], pending = []
  const env = {
    RATE_LIMIT: { limit: options => { keys.push(options.key); return limit(options) } },
    COUNTS: { prepare: sql => ({ bind: (...values) => ({ run: () => { counted.push(values); assert.equal(sql, countRequest); return run() } }) }) }
  }
  const request = new Request('https://icons.notinferred.com' + path, { method, headers: { 'CF-Connecting-IP': address } })
  return fetch(request, env, { waitUntil: promise => pending.push(promise) })
    .then(async response => { await Promise.all(pending); return { response, body: await response.text(), counted, keys } })
}

test('a known site lists itself first, then its product hosts', async () => {
  const { response, body, counted } = await ask('/v1/google.com')
  assert.equal(response.status, 200)
  assert.equal(response.headers.get('Content-Type'), 'text/plain')
  assert.equal(response.headers.get('Cache-Control'), 'no-store')
  const hosts = body.trimEnd().split('\n').map(line => line.split(' ')[0])
  assert.equal(hosts[0], 'google.com')
  assert.ok(hosts.includes('gemini.google.com'))
  assert.ok(hosts.every(host => host === 'google.com' || host.endsWith('.google.com')))
  assert.deepEqual(counted, [[new Date().toISOString().slice(0, 10), 'google.com', 1]])
})

test('an unknown site is a short plain 404 and is counted as missing', async () => {
  for (const site of ['example.com', 'xn--bcher-kva.com', 'xn--e1afmkfd.xn--p1ai']) {
    const { response, body, counted } = await ask('/v1/' + site)
    assert.equal(response.status, 404, site)
    assert.equal(response.headers.get('Content-Type'), 'text/plain')
    assert.equal(body, 'No icon for this website.\n')
    assert.deepEqual(counted[0].slice(1), [site, 0])
  }
})

test('malformed names get a short 404 and are never counted', async () => {
  for (const name of ['', 'GitHub.com', 'github', 'github.com/', 'github.com/login', 'github..com', '.github.com', 'github.com.',
    '-a.com', 'a-.com', 'a_b.com', 'foo_bar.com', '192.168.1.1', '[::1]', 'github.com:443', 'github.com%00', 'github.com%0Aa', 'b%C3%BCcher.com',
    'bücher.com', 'a'.repeat(64) + '.com', 'a.'.repeat(126) + 'com', 'a'.repeat(9000) + '.com']) {
    const { response, body, counted } = await ask('/v1/' + name)
    assert.equal(response.status, 404, name)
    assert.ok(body.length < 100)
    assert.deepEqual(counted, [], name)
  }
})

test('well-formed names that are not registered domains get 404 and are never counted', async () => {
  for (const name of ['mail.google.com', 'co.uk', 'redux.js.org', 'someone.github.io', 'nas.local', 'server.internal', 'abc.onion', '1.in-addr.arpa', 'constructor.prototype']) {
    const { response, counted } = await ask('/v1/' + name)
    assert.equal(response.status, 404, name)
    assert.deepEqual(counted, [], name)
  }
})

test('only GET counts, and other methods are refused', async () => {
  const head = await ask('/v1/github.com', { method: 'HEAD' })
  assert.equal(head.response.status, 200)
  assert.deepEqual(head.counted, [])
  const post = await ask('/v1/github.com', { method: 'POST' })
  assert.equal(post.response.status, 405)
  assert.deepEqual(post.counted, [])
})

test('a visitor over the limit gets 429, uncounted, and only the limiter sees the address', async () => {
  const { response, counted, keys } = await ask('/v1/github.com', { limit: async () => ({ success: false }) })
  assert.equal(response.status, 429)
  assert.equal(response.headers.get('Retry-After'), '60')
  assert.deepEqual(counted, [])
  assert.deepEqual(keys, ['192.0.2.1'])
  assert.equal(visitor('2001:db8:1:2:3:4:5:6'), '2001:db8:1:2')
  assert.equal(visitor('2001:db8::1'), '2001:db8:0:0')
  assert.equal(visitor('2001:db8::1:2:3:4:5'), '2001:db8:0:1')
})

test('a failing limiter or database leaves the answer intact', async () => {
  const unlimited = await ask('/v1/github.com', { limit: async () => { throw Error('limiter') } })
  assert.equal(unlimited.response.status, 200)
  assert.equal(unlimited.counted.length, 1)
  const { response } = await ask('/v1/github.com', { run: async () => { throw Error('github.com') } })
  assert.equal(response.status, 200)
})

test('counts add up per day, site and result', async t => {
  const sqlite = await import('node:sqlite').catch(() => null)
  if (!sqlite) return t.skip('node:sqlite needs a newer Node.js')
  const database = new sqlite.DatabaseSync(':memory:')
  database.exec(read('worker/migrations/0001_site_requests.sql'))
  const add = database.prepare(countRequest)
  for (const row of [['2026-01-01', 'a.com', 1], ['2026-01-01', 'a.com', 1], ['2026-01-02', 'a.com', 1], ['2026-01-01', 'b.com', 0]]) add.run(...row)
  assert.deepEqual(database.prepare('SELECT * FROM site_requests').all().map(row => Object.values(row)),
    [['2026-01-01', 'a.com', 1, 2], ['2026-01-01', 'b.com', 0, 1], ['2026-01-02', 'a.com', 1, 1]])
})

test('every website host is answered under its own site, except suffixes and platform tenants', () => {
  const listed = new Map(Object.entries(data.answers).flatMap(([site, answer]) =>
    answer.trimEnd().split('\n').map(line => [line.slice(0, line.indexOf(' ')), { site, d: line.slice(line.indexOf(' ') + 1) }])))
  const omitted = []
  for (const [, hosts, d] of packs.flatMap(pack => pack.icons)) {
    for (const host of hosts) {
      if (!listed.has(host)) { omitted.push(host); continue }
      const { site, d: path } = listed.get(host)
      assert.equal(path, d)
      assert.equal(registeredDomain(host), site)
      listed.delete(host)
    }
  }
  assert.equal(listed.size, 0)
  assert.deepEqual(omitted.sort(), ['carbon.now.sh', 'gov.uk', 'mermaid.js.org', 'nhs.uk', 'redux.js.org', 'webpack.js.org'])
})

test('the build stops at an answer a reader would refuse', () => {
  const pack = (hosts, d) => [{ kind: 'core', icons: [['a', hosts, d]] }]
  const build = (hosts, d) => () => siteAnswers(pack(hosts, d), data.suffixes)
  assert.throws(build(['a.com'], 'M0 0L1e-5 2'), /exponent/)
  assert.throws(build(['a.com'], 'M0 0L49 2'), /outside/)
  assert.throws(build(['a.com'], 'L0 0'), /move/)
  assert.throws(build(['a.com'], 'M0 0H1' + ' '.repeat(8192)), /long/)
  assert.throws(build(['a.com'], 'M0 0' + 'H1Z'.repeat(900)), /steps/)
  assert.throws(build(['a.com'], 'M0 0A500 500 0 1 1 1 0'), /outside/)
  assert.throws(build(['a.com'], 'M40 0C40 0 34 0 44 0S40 5 41 5'), /outside/)
  assert.throws(build(['a.com'], 'M40 0Q34 0 44 0T41 5'), /outside/)
  assert.doesNotThrow(build(['a.com'], 'M0 12A12 12 0 1 1 24 12A12 12 0 1 1 0 12Z'))
  assert.throws(build(['a.com'], 'M0 0' + 'H1'.repeat(2000)), /steps/)
  assert.throws(build(Array.from({ length: 65 }, (_, n) => 'h' + n + '.a.com'), 'M0 0H1'), /too large/)
})

test('registered domains follow the list’s own cases', () => {
  let checked = 0
  for (const [, input, expected] of read('test/publicsuffix.txt').matchAll(/^checkPublicSuffix\('([^']+)', (?:'([^']+)'|null)\);/gm)) {
    const host = input.toLowerCase()
    // The list's default rule accepts unlisted top levels, and tenants have a domain there. Neither is a website here.
    if (!isDomain(host) || !data.suffixes.registries.some(rule => rule.replace('*.', '') === host.split('.').at(-1)) ||
        data.suffixes.platforms.some(rule => ('.' + host).endsWith('.' + rule.replace('*.', '')))) continue
    assert.equal(registeredDomain(host), expected ?? null, host)
    checked++
  }
  assert.ok(checked > 40, String(checked))
})

test('only the versioned address runs code, and it keeps no log', () => {
  const config = JSON.parse(read('wrangler.jsonc'))
  assert.deepEqual(config.assets.run_worker_first, ['/v1/*'])
  assert.deepEqual(config.observability, { enabled: false })
})
