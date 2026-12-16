import { existsSync } from 'node:fs'
import { origin, read, root } from './catalog.mjs'
import { sha256 } from '../scripts/packs.mjs'

const filePattern = /^(?:notinferred-icons(?:-[a-z0-9-]+)?-[a-z0-9.-]+\.tgz|icons(?:-font|-packages)?-[a-z0-9.-]+\.zip)$/

export function records(manifest) {
  const entries = [...manifest.packages, ...manifest.archives]
  if (manifest.schema !== 1 || new Set(entries.map(i => i.file)).size !== entries.length) throw Error('Invalid package list')
  for (const { file, bytes, sha256 } of entries) {
    if (!filePattern.test(file) || !Number.isSafeInteger(bytes) || bytes < 1 || !/^[a-f0-9]{64}$/.test(sha256)) {
      throw Error('Invalid package file ' + file)
    }
  }
  return entries
}

export function releases() {
  const manifests = JSON.parse(read('packages/downloads.json'))
  const all = new Map()
  for (const list of manifests) {
    for (const item of records(list)) {
      if (all.has(item.file) && all.get(item.file).sha256 !== item.sha256) {
        throw Error('Reused archive name with different contents ' + item.file)
      }
      all.set(item.file, item)
    }
  }
  return { current: manifests.at(-1), all }
}

export function matches(data, item) {
  return data.length === item.bytes && sha256(data) === item.sha256
}

// Resolve the pinned bytes before rendering the page. A clean deployment
// has exactly the same links and checksums as one built with local packages.
export async function packageBytes(item, load, request = fetch) {
  const local = load(item.file)
  if (local && matches(local, item)) return local
  if (!request) return null
  const response = await request(origin + '/packages/' + item.file, {
    redirect: 'error', signal: AbortSignal.timeout(60000)
  })
  if (!response.ok) throw Error('Missing ' + item.file + '. Build matching archives before deployment.')
  const bytes = Buffer.from(await response.arrayBuffer())
  if (!matches(bytes, item)) throw Error('Unexpected package bytes for ' + item.file)
  return bytes
}

export async function addDownloads(files, deploy = false) {
  const { current, all } = releases()
  files.set('packages/manifest.json', JSON.stringify(current, null, 2) + '\n')
  files.set('packages/SHA256SUMS.txt', records(current).map(i => i.sha256 + '  ' + i.file + '\n').join(''))
  const load = file => {
    const path = '.artifacts/downloads/' + file
    return existsSync(new URL(path, root)) ? read(path) : null
  }
  const entries = [...all.values()]
  for (let i = 0; i < entries.length; i += 4) {
    await Promise.all(entries.slice(i, i + 4).map(async item => {
      const bytes = await packageBytes(item, load, deploy ? fetch : null)
      if (bytes) files.set('packages/' + item.file, bytes)
    }))
  }
  if (deploy) console.log('Verified ' + all.size + ' pinned package downloads')
  // An offline gallery build without compilers still links to the live files.
  const url = file => (files.has('packages/' + file) ? '' : origin) + '/packages/' + file
  return { current, url }
}
