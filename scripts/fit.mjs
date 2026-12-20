import { families, roles } from './families.mjs'
import { clearBands, closestGap, inkBounds, segments, shallowJoins } from './geometry.mjs'
import { frames, guides, keylines as templates } from './grid.mjs'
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

// These controls have an intentional full-width or full-height strip of
// clear space over three units. Keep a limit so a widened strip is reviewed.
export const wideSpaces = {}
function spacing(ids, limit, note) {
  for (const id of ids.split(' ')) wideSpaces[id] = { limit, note }
}
spacing('align-left align-right align-center align-justify wrap-text', 5.4, 'Three baselines share the same pitch. Preserve room to distinguish the line ends and the return arrow.')
spacing('list list-clock list-restart list-search', 4.1, 'Keep the bullet centres on the same three rows. The lower attachment may occupy the last two rows.')
spacing('list-checks logs radio-group', 3.4, 'Allow for the full height of checks, circles or bullets beside the line.')
spacing('list-filter', 4.9, 'The three shrinking bars use even spacing to keep the shortest bar legible.')
spacing('text sliders', 3.4, 'The lines share a regular pitch. Preserve the vertical rhythm of the controls.')
spacing('menu', 3.9, 'Keep the three bars equally spaced, with a little less height than the text alignment controls.')
spacing('arrow-down-to-line arrow-up-from-line', 3.4, 'A visible break distinguishes the destination from the arrowhead or shaft.')
spacing('braces parentheses brackets', 4.4, 'The central opening stands for enclosed content. Compare all three pairs together.')
spacing('code', 6.4, 'The centre is open for the implied code. Keep the angle brackets apart.')
spacing('chart-column', 3.4, 'Keep the column spacing regular and the chart baseline separate from the bars.')
spacing('signal signal-low signal-medium signal-high signal-x', 3.4, 'Keep solid and dashed bars on the same five-unit pitch across all reception levels.')
spacing('vlan', 3.65, 'The dashed boundary separates two independent links. Keep equal space above and below it.')
spacing('chevrons-up-down', 5.4, 'The two directions need separate silhouettes. Keep the points on one vertical axis.')
spacing('containers', 3.4, 'Keep the same gap between each of the three boxes. The upper one is centred above the pair.')
spacing('divide', 4.3, 'Centre the rule between the two dots. All three marks should read as one operator.')
spacing('ellipsis ellipsis-vertical', 4.5, 'Keep the three dots on one axis at equal intervals. Check their diameter in the small drawing.')
spacing('fullscreen exit-fullscreen', 4.4, 'The empty centre is the viewing area. Move the four corners together when the state changes.')
spacing('grip-dots grip-horizontal grip-vertical', 4, 'The dots occupy a regular lattice. Their centres stay fixed when the small drawing enlarges the dots.')
spacing('git-pull-request-closed', 5.65, 'Keep the two branch rails aligned with the open state. Only the branch connection changes.')
spacing('password', 3.4, 'Leave both masking characters legible as individuals over the shared line.')
spacing('qr-code', 3.4, 'Preserve the three separate finder squares and the open lane to the lower detail.')
spacing('quote', 3.4, 'Two matched letterforms share one baseline. Keep the tails distinct.')
spacing('refresh-cw', 4.4, 'Opposed arrows leave an opening in the middle. Keep both arrowheads visible.')
spacing('skip-back skip-forward', 3.4, 'The bar stays distinct from the play triangle. Mirror the gap when the direction reverses.')
spacing('underline', 3.4, 'The underline sits below the rounded base of the letter.')

const keylines = { ...templates, ...frames }

function frameFor(id, compact) {
  if (['circle-keyhole', 'circle-dot', 'stop', 'aperture', 'compass', 'life-buoy'].includes(id)) return 'circle'
  if (id === 'file-key') return 'page'
  if (['backspace', 'fast-forward', 'rewind', 'folder-key'].includes(id)) return 'wide'
  if (['shield-key', 'private-key', 'passkey'].includes(id)) return 'tall'
  if (id === 'command') return 'square'
  if (compact && ['one-time-code', 'timer'].includes(id)) return 'smallTimer'
  if (id.startsWith('clock-')) return 'clockState'
  if (id === 'gauge') return 'gauge'
}

const round = x => Number(x.toFixed(3))
export function geometry(d, id, compact = false, solid = false) {
  const pen = solid ? 0 : 1.6
  const gap = solid ? null : closestGap(d)
  const points = new Map()
  for (const [op, ...args] of segments(d)) {
    if (op === 'Z') continue
    const p = args.slice(-2)
    points.set(p.join(), p)
  }
  return {
    bounds: inkBounds(d, pen).map(round),
    frame: frameFor(id, compact),
    bands: clearBands(d, pen).map(({ axis, start, end }) => [axis, round(start), round(end)]),
    gap: gap && [round(gap.gap), ...gap.a.map(round), ...gap.b.map(round)],
    joints: solid ? [] : shallowJoins(d).map(j => j.point),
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
    standard: geometry(d, id), compact: small && geometry(small, id, true),
    joinNote: junctions[id], spacingNote: wideSpaces[id]?.note
  }))
  return { guides, keylines, roles, groups, items, smallLimit, sizes: review.sizes,
    aligned: current ? review.review : null, shifted: current ? weights.review : null,
    offsets: current ? weights.offsets : null }
}
