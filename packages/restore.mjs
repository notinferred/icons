// Keep every published tarball URL usable after a gallery-only deployment.
// Restore only pinned archives and verify every byte before writing the file.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { origin, root } from './catalog.mjs'
import { matches, releases } from './archives.mjs'

const { all } = releases()
async function retain(item) {
  const path = '/packages/' + item.file
  const target = new URL('dist' + path, root)
  if (existsSync(target) && matches(readFileSync(target), item)) return
  const response = await fetch(origin + path, { redirect: 'error', signal: AbortSignal.timeout(60000) })
  if (!response.ok) throw Error('Missing ' + path + '. Build the matching archives before deployment.')
  const bytes = Buffer.from(await response.arrayBuffer())
  if (!matches(bytes, item)) throw Error('Unexpected package bytes for ' + path)
  writeFileSync(target, bytes)
}

const items = [...all.values()]
for (let i = 0; i < items.length; i += 4) await Promise.all(items.slice(i, i + 4).map(retain))
console.log('Verified ' + all.size + ' pinned package downloads')
