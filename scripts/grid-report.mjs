import { readFileSync } from 'node:fs'
import { drawingGuides, geometry } from './fit.mjs'
import { shapeIndex } from './shapes.mjs'
import { sha256 } from './packs.mjs'
import { uiFrames } from './ui-frames.mjs'
import { uiHash } from './ui-sizes.mjs'
import { frames } from './grid.mjs'
import { clearBands, inkBounds, overhangs, shortJoins } from './geometry.mjs'

const read = name => JSON.parse(readFileSync(new URL('../research/' + name + '.json', import.meta.url)))
const qualified = id => id.startsWith('ui/') ? id : 'interface/' + id
const descriptions = {
  margin: 'Paint crosses the one-unit margin.',
  overhang: 'A branch extends beyond its junction.',
  registration: 'The construction no longer matches its registered frame.',
  centre: 'The painted centre is more than one unit off axis.',
  reach: 'An edge differs from its keyline by more than one stroke.',
  open: 'A clear strip wider than three units separates parts.',
  narrow: 'Separate strokes leave less than 0.8 units of air.',
  join: 'A short tip approaches a stroke within 0.8 units.',
  tangent: 'Branches meet at a shallow angle.',
  size: 'Fine detail can merge at small sizes.'
}

// A keyline guides optical balance. Only registered composite outlines are exact.
export function inspectDrawing(d, shape, frame, reference, solid = false) {
  const [l, t, r, b] = shape.bounds
  const errors = [], flags = []
  if (Math.min(l, t, 24 - r, 24 - b) < 1) errors.push('margin')
  if (!solid && overhangs(d).length) errors.push('overhang')
  if (frame === 'rack') {
    // An off slash crosses the space between otherwise identical tray edges.
    const trays = d.replace(/^M3 3 21 21(?=M)/, '')
    if (!clearBands(trays).some(({ axis, start, end }) => axis === 'y' && start === 10.8 && end === 13.2)) {
      errors.push('registration')
    }
  } else if (Object.hasOwn(frames, frame)) {
    if (!d.startsWith(reference)) errors.push('registration')
  } else if (frame !== 'axis' && frame !== 'diagonal') {
    const bounds = inkBounds(reference)
    if (bounds.some((p, i) => Math.abs(shape.bounds[i] - p) > 1.601)) flags.push('reach')
  }
  if (Math.abs(l + r - 24) > 2.001 || Math.abs(t + b - 24) > 2.001) flags.push('centre')
  if (shape.bands.some(([, low, high]) => high - low > 3.001)) flags.push('open')
  if (shape.gap && shape.gap[0] < .799) flags.push('narrow')
  if (!solid && shortJoins(d).some(point => point.gap < .8)) flags.push('join')
  if (shape.joints.length) flags.push('tangent')
  return { errors, flags }
}

function addControls(fit, { controls, gallery }, ui, index) {
  const byId = new Map(fit.items.map(item => [item.id, item]))
  for (const { id, base } of controls.items) {
    if (base) byId.get(base).aliases.push('ui/' + id)
  }
  const extra = gallery.filter(i => i.pack === 'ui')
  if (extra.length !== Object.keys(uiFrames).length) throw Error('Update the additional UI keylines')
  fit.roles = { ...fit.roles, additional: ['Additional UI', 'Start at 20 px. Inspect any smaller size in its actual row.'] }
  fit.ui = ui.sha256 === uiHash(gallery) ? ui.review : null
  const groups = new Map()
  for (const { id, name, d, solid, theme } of extra) {
    const key = 'ui/' + id
    const frame = uiFrames[id]
    if (!fit.keylines[frame]) throw Error('Missing keyline for ' + key)
    const standard = geometry(d, key, false, solid)
    standard.frame = frame
    fit.items.push({ id: key, name, aliases: [], d, solid, standard })
    const base = index.icons[key].variantOf
    const group = base ?? theme + '/' + frame
    if (!groups.has(group)) {
      groups.set(group, {
        name: controls.themes[theme] + ' · ' + fit.keylines[frame][0],
        frame, entries: [], advice: base
          ? 'Compare the base and its variants. Keep the visible parts of the host steady.'
          : 'Use the reference to compare the spread of the ink and the space on opposite sides.'
      })
    }
    groups.get(group).entries.push([key, 'additional'])
  }
  fit.groups.push(...groups.values())
}

export function checkItem(item, frame, fit) {
  const { id, d, small, solid, standard, compact } = item
  const errors = new Set(), flags = new Set()
  const versions = [[d, standard]]
  if (small) versions.push([small, compact])
  const references = []
  for (const [path, shape] of versions) {
    const name = shape.frame ?? frame
    const reference = fit.keylines[name][2]
    references.push([name, reference])
    const result = inspectDrawing(path, shape, name, reference, solid)
    for (const key of result.errors) errors.add(key)
    for (const key of result.flags) flags.add(key)
  }
  const extra = id.startsWith('ui/')
  const sizes = []
  const evidence = extra ? fit.ui : fit.aligned
  if (!evidence) errors.add('unmeasured')
  else for (const n of fit.sizes) {
    for (const density of [1, 2]) {
      const cell = [n, density, extra ? 'aligned' : 1.6].join('/')
      if (!evidence[cell]?.includes(id)) continue
      if (n * density >= (extra ? 20 : 14)) errors.add('raster')
      else if (n >= 16) sizes.push(n)
    }
  }
  if (sizes.length) flags.add('size')
  const inspection = { frame: standard.frame ?? frame, errors: [...errors], flags: [...flags], sizes }
  if (flags.size) {
    inspection.fingerprint = sha256(JSON.stringify([id, d, small, !!solid, references, inspection])).slice(0, 16)
  }
  return inspection
}

export function assess(check, record, item) {
  const note = record?.text === '@join' ? item.joinNote :
    record?.text === '@spacing' ? item.spacingNote : record?.text
  const examined = note?.trim() && check.fingerprint && check.fingerprint === record.fingerprint
  const status = check.errors.length ? 'fail' : !check.flags.length ? 'pass' :
    !examined ? 'review' : check.sizes.length ? 'size-limit' : 'reviewed'
  return { ...check, status, note: examined ? note : undefined }
}

export function gridReport(library, guidance = read('grid-fit')) {
  const records = new Map()
  for (const [text, drawings] of Object.entries(guidance)) {
    for (const [id, fingerprint] of Object.entries(drawings)) {
      if (records.has(id)) throw Error('Duplicate grid guidance for ' + id)
      records.set(id, { text, fingerprint })
    }
  }
  const { index, layers } = shapeIndex(library)
  const fit = drawingGuides(library.gallery, read('review'), read('weights'))
  addControls(fit, library, read('ui-sizes'), index)
  const byId = new Map(fit.groups.flatMap(g => g.entries.map(([id]) => [id, g.frame])))
  const checks = {}
  fit.descriptions = { ...descriptions, unmeasured: 'Measurements are out of date.', raster: 'A required size has lost detail.' }
  for (const item of fit.items) {
    const id = qualified(item.id)
    const check = assess(checkItem(item, byId.get(item.id), fit), records.get(id), item)
    if (check.note) records.delete(id)
    checks[id] = check
    item.check = check
    item.layers = layers[id]
  }
  return { fit, index, checks, stale: [...records.keys()] }
}
