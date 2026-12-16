import assert from 'node:assert/strict'
import { existsSync, writeFileSync } from 'node:fs'
import { packages, read, root, versions } from './catalog.mjs'
import { matches, records, releases } from './archives.mjs'

const path = new URL('packages/downloads.json', root)
const previous = existsSync(path) ? JSON.parse(read('packages/downloads.json')) : []
const all = previous.length ? releases().all : new Map()
const next = JSON.parse(read('.artifacts/downloads/manifest.json'))
assert.deepEqual(next.versions, versions)
assert.deepEqual(next.packages.map(p => p.file), packages.map(p => p.file))
assert.deepEqual(next.archives.map(p => p.kind), ['icons', 'icons-font', 'icons-packages'])
for (const item of records(next)) {
  if (all.has(item.file) && all.get(item.file).sha256 !== item.sha256) {
    throw Error('Bump the version before replacing ' + item.file)
  }
  assert.ok(matches(read('.artifacts/downloads/' + item.file), item), item.file)
}
if (JSON.stringify(previous.at(-1)) !== JSON.stringify(next)) {
  writeFileSync(path, JSON.stringify([...previous, next], null, 2) + '\n')
  console.log('Pinned local downloads for ' + versions.core + ' and Lab ' + versions.lab)
}
