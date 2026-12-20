import { sha256 } from './packs.mjs'
import { smallLimit } from '../lib/drawing.mjs'

export function uiHash(gallery) {
  return sha256(JSON.stringify([smallLimit, gallery.filter(i => i.pack === 'ui')
    .map(i => [i.id, i.d, !!i.solid, i.small ?? null])]))
}

export function uiSizes(gallery, { sizes, results }) {
  const engines = Object.fromEntries(Object.entries(results).map(([k, v]) => [k, v.version]))
  if (!engines.webkit || !engines.chromium || Object.values(results).some(r => r.failures.length)) {
    throw Error('Two successful browser runs required')
  }
  const review = {}
  for (const n of sizes) {
    for (const density of [1, 2]) {
      for (const phase of ['aligned', 'x', 'y', 'xy']) {
        const cell = [n, density, phase].join('/')
        const ids = Object.values(results).flatMap(r => r.review[cell] ?? []).filter(k => k.startsWith('ui/'))
        if (ids.length) review[cell] = [...new Set(ids)].sort()
      }
    }
  }
  return { sha256: uiHash(gallery), engines, sizes, review }
}
