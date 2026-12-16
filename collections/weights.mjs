import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { validatePath } from '../lib/drawing.mjs'

export const file = new URL('outlines.json', import.meta.url)

export function inputs({ all }) {
  const rows = [...all.values()].map(i => {
    const { small, ...drawing } = i.standard ?? i.stroke
    return [i.id, drawing]
  })
  const data = JSON.stringify(Object.fromEntries(rows))
  const sha256 = createHash('sha256').update(data).update(readFileSync(new URL('outline.py', import.meta.url))).digest('hex')
  return { data, sha256 }
}

export function loadWeights(collection) {
  const { sha256, icons } = JSON.parse(readFileSync(file))
  if (sha256 !== inputs(collection).sha256) throw Error('Drawings changed. Run node collections/prepare.mjs')
  for (const i of collection.all.values()) {
    const { regular, bold, standard } = icons[i.id]
    validatePath(regular)
    validatePath(bold)
    if (standard) validatePath(standard)
  }
  return icons
}
