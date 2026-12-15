import { readFileSync } from 'node:fs'
import { compareCatalogs } from '../lib/changes.mjs'
import { collect, snapshot } from './packs.mjs'

const [previous, next, unexpected] = process.argv.slice(2)
if (!previous || unexpected) {
  console.error('Usage: npm run changes -- previous/catalog.json [next/catalog.json]')
  process.exitCode = 2
} else {
  const read = path => JSON.parse(readFileSync(path, 'utf8'))
  const edits = compareCatalogs(read(previous), next ? read(next) : snapshot(collect().gallery))
  console.log(JSON.stringify(edits, null, 2))
}
