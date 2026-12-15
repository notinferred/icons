const sha256 = /^[a-f0-9]{64}$/
const key = /^(interface|services)\/[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/
const arraysEqual = (a, b) => a.length === b.length && a.every((s, i) => s === b[i])

// Only compare public metadata. A snapshot is never a source of SVG paths.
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
