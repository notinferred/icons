import { families, roles } from './families.mjs'
import { closestGap, inkBounds, segments, shallowJoins } from './geometry.mjs'
import { guides, keylines } from './grid.mjs'
import { smallLimit } from '../lib/drawing.mjs'
import { sha256 } from './packs.mjs'

// A shallow join can be a readable transition. Keep a specific reason next
// to each reviewed example. The geometry test detects additions and removals.
export const junctions = {
  'at-sign': 'The tail deliberately touches the inside loop before it turns up.',
  binoculars: 'The barrels run into the lens rims. Check that both openings stay round.',
  'cloud-sync': 'The short return strokes belong to the arrowheads. Keep their two openings equal.',
  database: 'The side walls meet a continuous ellipse. Keep the two shoulders identical.',
  'folder-open': 'The sloping front edge pivots at the bottom-left corner. Leave the top edge open.',
  gift: 'Both bow loops land on the lid. Check the two openings side by side.',
  'hard-drive': 'The lid meets the rounded case on both sides. Keep the face of the drive uninterrupted.',
  headphones: 'Both sides of the band continue into the outside edges of the ear cups.',
  headset: 'The band continues into the left ear cup. Keep the microphone separate on the right.',
  music: 'A straight stem leaves each note on its tangent. The two openings stay round.',
  'text-cursor': 'The paired bracket curves deliberately meet at the single vertical stem.',
  'wifi-off': 'The innermost wave terminates on the slash. Inspect the other two wave openings separately.'
}
for (const state of ['backup', 'lock', 'plus', 'zap']) junctions['database-' + state] = junctions.database

const round = x => Number(x.toFixed(3))
function geometry(d) {
  const gap = closestGap(d)
  const points = new Map()
  for (const [op, ...args] of segments(d)) {
    if (op === 'Z') continue
    const p = args.slice(-2)
    points.set(p.join(), p)
  }
  return {
    bounds: inkBounds(d).map(round),
    gap: gap && [round(gap.gap), ...gap.a.map(round), ...gap.b.map(round)],
    joints: shallowJoins(d).map(j => j.point),
    points: [...points.values()]
  }
}

export function drawingHash(items) {
  return sha256(JSON.stringify(items.map(({ id, d, small }) => ({ id, d, small: small ?? null }))))
}

export function drawingGuides(gallery, review, weights) {
  const ui = gallery.filter(i => i.pack === 'interface')
  const byId = new Map(ui.map(i => [i.id, i]))
  const visited = new Set()
  const groups = families.map(group => {
    if (!Object.hasOwn(keylines, group.frame)) throw Error('Unknown keyline in ' + group.name)
    for (const [id, role] of group.entries) {
      if (visited.has(id) || !byId.has(id) || !Object.hasOwn(roles, role)) {
        throw Error('Invalid construction family member ' + id)
      }
      visited.add(id)
    }
    return group
  })
  const missing = ui.filter(i => !visited.has(i.id))
  if (missing.length) throw Error('Missing drawing guide for ' + missing.map(i => i.id).join(', '))
  const hash = drawingHash(ui)
  // Keep local previews usable during a redraw without presenting a result
  // for stale geometry. The test suite requires both results before release.
  const current = hash === review.sha256 && hash === weights.sha256
  const items = ui.map(({ id, aliases, d, small, smallReason }) => ({
    id, aliases, d, small, smallReason,
    standard: geometry(d), compact: small && geometry(small),
    joinNote: junctions[id]
  }))
  return { guides, keylines, roles, groups, items, smallLimit, sizes: review.sizes,
    aligned: current ? review.review : null, shifted: current ? weights.review : null,
    offsets: current ? weights.offsets : null }
}
