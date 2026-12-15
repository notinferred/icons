import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { reviewSheet } from '../scripts/review-sheet.mjs'
import { imageType } from '../scripts/reference-check.mjs'
import { sha256 } from '../scripts/packs.mjs'

const item = { id: 'a', sites: ['a.test', 'alias.test'], name: 'Test & Co', d: 'M0 0H10V10Z', source: 'https://a.test/' }
const other = { ...item, id: 'b', sites: ['b.test', 'c.test'] }
const xml = Buffer.from('<?xml version="1.0"?>\n<!DOCTYPE svg PUBLIC "a" "b">\n<svg><script>test()</script></svg>')

test('the review keeps external files as images, labels differences and flags references shared across marks', t => {
  const directory = mkdtempSync(join(tmpdir(), 'icon-review-'))
  t.after(() => rmSync(directory, { recursive: true, force: true }))
  assert.equal(imageType(xml), 'svg+xml')
  assert.equal(imageType(Buffer.from('RIFF1234WEBP')), 'webp')
  assert.equal(imageType(Buffer.from('RIFF1234WAVE')), undefined)
  const records = { 'a.test': { sha256: sha256(xml) }, 'b.test': { sha256: '0'.repeat(64) } }
  const make = (...hosts) => reviewSheet([item, other], records, directory, hosts)
  assert.throws(() => make(), /No matching/)
  assert.throws(() => make('../other'), /Unknown/)
  for (const host of ['a.test', 'alias.test', 'b.test']) writeFileSync(join(directory, host), xml)
  symlinkSync(join(directory, 'b.test'), join(directory, 'c.test'))
  const sheet = make()
  assert.equal((sheet.match(/<article>/g) ?? []).length, 3)
  assert.match(sheet, /default-src 'none'; img-src data:/)
  assert.match(sheet, /Test &amp; Co/)
  assert.match(sheet, /Same bytes/)
  assert.match(sheet, /No baseline/)
  assert.match(sheet, /Image changed/)
  assert.match(sheet, /Shared by 2 drawings/)
  assert.match(sheet, /data:image\/svg\+xml;base64,/)
  assert.doesNotMatch(sheet, /<script>|<img [^>]*src="https:/)
  assert.doesNotMatch(make('a.test', 'alias.test'), /Shared by/)
  assert.match(make('c.test'), /Image unavailable/)
})
