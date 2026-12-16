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

export function addDownloads(files) {
  const { current, all } = releases()
  const local = new Set()
  files.set('packages/manifest.json', JSON.stringify(current, null, 2) + '\n')
  files.set('packages/SHA256SUMS.txt', records(current).map(i => i.sha256 + '  ' + i.file + '\n').join(''))
  for (const item of all.values()) {
    const path = '.artifacts/downloads/' + item.file
    if (!existsSync(new URL(path, root))) continue
    const bytes = read(path)
    if (matches(bytes, item)) {
      local.add(item.file)
      files.set('packages/' + item.file, bytes)
    }
  }
  // The gallery remains buildable offline without the package compilers.
  const url = file => (local.has(file) ? '' : origin) + '/packages/' + file
  return { current, url }
}
