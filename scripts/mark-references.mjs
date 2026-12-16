import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { isDeepStrictEqual } from 'node:util'

// Compare unpacked source files as data. Never import an upstream package or
// overwrite a reviewed drawing. A missing slug needs review, just like a change.
function release(dir) {
  const rows = JSON.parse(readFileSync(join(dir, 'data', 'simple-icons.json'), 'utf8'))
  const bySlug = new Map(rows.map(item => [item.slug, item]))
  if (bySlug.size !== rows.length) throw Error('Duplicate slug in ' + dir)
  const text = file => {
    try {
      return readFileSync(join(dir, file), 'utf8')
    } catch (error) {
      if (error.code !== 'ENOENT') throw error
      return null
    }
  }
  return { bySlug, text }
}

export function compareMarks(before, after, entries) {
  const left = release(before), right = release(after)
  const notices = ['LICENSE.md', 'DISCLAIMER.md'].filter(name => {
    const a = left.text(name), b = right.text(name)
    return !a || !b || a !== b
  })
  const review = []
  let checked = 0
  for (const { id, art, key } of entries) {
    if (art) continue
    if (!/^[a-z0-9-]+$/.test(id)) throw Error('Invalid source slug')
    checked++
    const a = left.bySlug.get(id), b = right.bySlug.get(id)
    const svg = 'icons/' + id + '.svg'
    const x = left.text(svg), y = right.text(svg)
    const changes = []
    if (!a || !x) changes.push('missing baseline')
    if (!b || !y) changes.push('missing candidate')
    if (x && y && x !== y) changes.push('svg')
    if (a && b) {
      for (const field of ['title', 'source', 'guidelines', 'license', 'hex', 'aliases']) {
        if (!isDeepStrictEqual(a[field], b[field])) changes.push(field)
      }
    }
    if (changes.length) review.push({ key, changes })
  }
  return { checked, notices, review }
}
