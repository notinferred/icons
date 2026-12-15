import { toSvg } from './drawing.mjs'

const sha256 = /^[a-f0-9]{64}$/
const key = /^(interface|services)\/[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/
const arraysEqual = (a, b) => a.length === b.length && a.every((s, i) => s === b[i])

export function describe(i) {
  const family = i.pack === 'interface' ? 'interface' : 'services'
  return { key: family + '/' + i.id, name: i.name, pack: i.pack, aliases: i.sites ?? i.aliases }
}

// Only public fields from the gallery belong in the opt-in browser copy.
export function remember(gallery, hash) {
  return { version: 1, sha256: hash, icons: gallery.map(i => ({ ...describe(i), d: i.d })) }
}

async function digest(text) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join('')
}

// Rebuild the published snapshot from the drawings already on this device.
// Only the browser copy can supply an old drawing. Imported files never do.
export async function restore(copy) {
  if (copy?.version !== 1 || !Array.isArray(copy.icons) || !sha256.test(copy.sha256)) {
    throw Error('Invalid saved version')
  }
  const icons = await Promise.all(copy.icons.map(async ({ key, name, pack, aliases, d }) => {
    const svg = toSvg(pack === 'interface' ? 'interface' : 'services', d)
    return { key, name, pack, aliases, sha256: await digest(svg) }
  }))
  const snapshot = { version: 1, icons }
  if (await digest(JSON.stringify(snapshot) + '\n') !== copy.sha256) throw Error('Catalog mismatch')
  index(snapshot)
  return snapshot
}

// Catalog files contain only metadata and checksums.
function index(snapshot) {
  if (snapshot?.version !== 1 || !Array.isArray(snapshot.icons)) throw Error('Expected a version 1 catalog')
  const icons = new Map()
  for (const icon of snapshot.icons) {
    if (!icon || typeof icon.key !== 'string' || !key.test(icon.key) || icons.has(icon.key) ||
        typeof icon.sha256 !== 'string' || !sha256.test(icon.sha256) ||
        !['interface', 'core', 'extra'].includes(icon.pack) || typeof icon.name !== 'string' ||
        icon.key.startsWith('interface/') !== (icon.pack === 'interface') ||
        !Array.isArray(icon.aliases) || !icon.aliases.every(a => typeof a === 'string')) {
      throw Error('Invalid catalog entry')
    }
    icons.set(icon.key, icon)
  }
  return icons
}

export function compareCatalogs(before, after) {
  const old = index(before)
  const current = index(after)
  const changes = []
  for (const id of [...new Set([...old.keys(), ...current.keys()])].sort()) {
    const a = old.get(id)
    const b = current.get(id)
    if (!a || !b) {
      changes.push({ key: id, changes: [a ? 'removed' : 'added'] })
      continue
    }
    const edits = []
    if (a.sha256 !== b.sha256) edits.push('redrawn')
    if (a.name !== b.name) edits.push('renamed')
    if (a.pack !== b.pack) edits.push('moved')
    const aliases = {}
    if (!arraysEqual(a.aliases, b.aliases)) {
      edits.push('aliases')
      aliases.added = b.aliases.filter(alias => !a.aliases.includes(alias))
      aliases.removed = a.aliases.filter(alias => !b.aliases.includes(alias))
    }
    if (edits.length) changes.push({ key: id, changes: edits, ...aliases })
  }
  return changes
}
