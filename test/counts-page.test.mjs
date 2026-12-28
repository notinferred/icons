import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import worker, { Counts, readCounts } from '../counts/index.mjs'
import { page } from '../counts/page.mjs'

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8')
const signedIn = { access: { aud: 'test' } }
const untouched = { COUNTS: { prepare() { assert.fail('read without a sign-in') } } }

test('nothing is read or shown without a sign-in', async () => {
  for (const context of [{}, { access: undefined }]) {
    const request = new Request('https://icon-counts.notinferred.com/', { headers: { 'Cf-Access-Jwt-Assertion': 'forged', 'Cf-Access-Authenticated-User-Email': 'a@example.com' } })
    const response = await worker.fetch(request, untouched, context)
    assert.equal(response.status, 403)
    assert.equal(await response.text(), 'Sign in to see this page.\n')
  }
  const config = JSON.parse(read('counts/wrangler.jsonc'))
  assert.equal(config.workers_dev, false)
  assert.equal(config.preview_urls, false)
  assert.equal(config.d1_databases[0].database_id, JSON.parse(read('wrangler.jsonc')).d1_databases[0].database_id)
})

test('other paths and methods never reach the counts', async () => {
  const status = async (path, method) => (await worker.fetch(new Request('https://a.example' + path, { method }), untouched, signedIn)).status
  assert.equal(await status('/other', 'GET'), 404)
  assert.equal(await status('/', 'POST'), 405)
})

test('the page adds up requests, keeps to its period and drops found websites from the missing list', async t => {
  const sqlite = await import('node:sqlite').catch(() => null)
  if (!sqlite) return t.skip('node:sqlite needs a newer Node.js')
  const store = new sqlite.DatabaseSync(':memory:')
  store.exec(read('worker/migrations/0001_site_requests.sql'))
  const ago = days => new Date(Date.now() - days * 864e5).toISOString().slice(0, 10)
  const add = store.prepare('INSERT INTO site_requests VALUES (?, ?, ?, ?)')
  for (const row of [[ago(0), 'a.com', 1, 5], [ago(6), 'a.com', 1, 2], [ago(7), 'old.com', 0, 50],
    [ago(0), 'b.com', 0, 3], [ago(3), 'new.com', 0, 4], [ago(0), 'new.com', 1, 1]]) add.run(...row)
  const database = {
    prepare: sql => ({ bind: (...values) => () => ({ results: store.prepare(sql).all(...values) }) }),
    batch: async statements => statements.map(run => run())
  }
  const counts = await readCounts(database, 7)
  assert.equal(counts.sites, 3)
  assert.equal(counts.withoutIcon, 1)
  assert.deepEqual(counts.found.map(row => [row.site, row.requests]), [['a.com', 7], ['new.com', 5]])
  assert.deepEqual(counts.missing.map(row => [row.site, row.requests]), [['b.com', 3]])

  assert.deepEqual(await (await Counts.fetch(new Request('https://counts/?days=7'), { COUNTS: database })).json(), JSON.parse(JSON.stringify(counts)))
  assert.equal((await Counts.fetch(new Request('https://counts/', { method: 'POST' }), untouched)).status, 405)

  const response = await worker.fetch(new Request('https://a.example/?days=7'), { COUNTS: database }, signedIn)
  const html = await response.text()
  assert.match(response.headers.get('Cache-Control'), /no-store/)
  assert.match(html, /<dt>Requests<\/dt><dd>15<\/dd>/)
  assert.match(html, /<dd>53%<\/dd>/)
  assert.equal(html.match(/<li /g).length, 7)
  assert.doesNotMatch(html, /old\.com|<script/)
})

test('an empty period and unusual text render safely', () => {
  const empty = { days: 30, daily: [], sites: 0, found: [], missing: [] }
  assert.match(page(empty, new Date()), /No requests in this period/)
  assert.doesNotMatch(page({ ...empty, missing: [{ site: '<b>x', requests: 1 }] }, new Date()), /<b>x/)
})
