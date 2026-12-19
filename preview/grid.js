import { controlTitles } from '/names.js'
import { drawingAtSize } from '/lib/drawing.mjs'

const $ = selector => document.querySelector(selector)
const data = JSON.parse($('#data').textContent)
const { keylines, guides, roles, groups, items, smallLimit, sizes } = data
const lookup = new Map()
for (const [index, item] of items.entries()) {
  item.index = index
  for (const name of [item.id, ...item.aliases]) lookup.set(name, item)
}
for (const group of groups) {
  for (const [id, role] of group.entries) Object.assign(lookup.get(id), { group, role })
}
const titles = { 'one-time-code': 'One-time code', 'qr-code': 'QR code', 'file-json': 'File JSON', 'code-xml': 'Code XML',
  'wifi': 'Wi-Fi', 'wifi-off': 'Wi-Fi off', cpu: 'CPU', rss: 'RSS', usb: 'USB', gif: 'GIF', 'at-sign': 'At sign' }
const title = item => titles[item.id] ?? controlTitles[item.id] ?? item.id[0].toUpperCase() + item.id.slice(1).replaceAll('-', ' ')
const pretty = n => Number(n.toFixed(2))
const number = (n, precision = 2) => Number(n.toFixed(precision)).toString()
const pressed = selector => $(selector).getAttribute('aria-pressed') === 'true'
const press = (selector, on) => $(selector).setAttribute('aria-pressed', String(on))
const show = (selector, on) => $(selector).toggleAttribute('hidden', !on)
const svgNS = 'http://www.w3.org/2000/svg'
function make(tag, text) {
  const el = document.createElement(tag)
  if (text !== undefined) el.textContent = text
  return el
}
function vector(tag, attributes) {
  const el = document.createElementNS(svgNS, tag)
  for (const [key, value] of Object.entries(attributes)) el.setAttribute(key, value)
  return el
}
function icon(item, n, stroke = 1.6) {
  const el = vector('svg', {
    width: n, height: n, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
    'stroke-width': stroke, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', 'aria-hidden': true
  })
  el.append(vector('path', { d: drawingAtSize(item, n) }))
  return el
}
for (const [key, d] of Object.entries(guides)) $('#' + key).setAttribute('d', d)
for (let n = 0; n <= 24; n += 4) {
  for (const [x, y] of [[n, -0.32], [-0.58, n + 0.2]]) {
    const text = vector('text', { x, y })
    text.textContent = n
    $('#labels').append(text)
  }
}

let current, comparison, relative
let size = 16, density = 1, pen = 1.6
const space = $('#plot')
const gridPosition = [12, 12]
function position(x, y) {
  const clamp = value => Math.max(1, Math.min(23, Math.round(value * 4) / 4))
  gridPosition[0] = clamp(x)
  gridPosition[1] = clamp(y)
  $('#probe').setAttribute('transform', 'translate(' + gridPosition.join(' ') + ')')
  space.setAttribute('aria-label', title(current) + ' on a 24-unit grid' +
    (pressed('#grid-ruler') ? '. Two-unit gauge at ' + gridPosition.join(', ') : ''))
}
function aim(event) {
  if (!space.hasAttribute('data-measure') || (event.pointerType === 'touch' && !event.buttons)) return
  const matrix = space.getScreenCTM()
  if (!matrix) return
  const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse())
  position(p.x, p.y)
}
space.onpointermove = space.onpointerdown = aim
space.onkeydown = event => {
  if (!space.hasAttribute('data-measure')) return
  const delta = { ArrowDown: [0, 1], ArrowUp: [0, -1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[event.key]
  if (!delta) return
  event.preventDefault()
  position(...delta.map((v, i) => gridPosition[i] + v * (event.shiftKey ? 1 : 0.25)))
}
// Covered area is a useful comparison within a family. Supersample once
// per path and pen so the value stays stable as the grid is resized.
const coverageCanvas = make('canvas')
coverageCanvas.width = coverageCanvas.height = 384
let lastInk
function coverage() {
  const d = $('#ink').getAttribute('d')
  if (!d || lastInk === pen + d) return
  lastInk = pen + d
  const ctx = coverageCanvas.getContext('2d', { willReadFrequently: true })
  ctx.setTransform(16, 0, 0, 16, 0, 0)
  ctx.clearRect(0, 0, 24, 24)
  ctx.lineWidth = pen
  ctx.lineCap = ctx.lineJoin = 'round'
  ctx.stroke(new Path2D(d))
  const pixels = ctx.getImageData(0, 0, 384, 384).data
  let total = 0
  for (let i = 3; i < pixels.length; i += 4) total += pixels[i]
  $('#ink-coverage').textContent = 'Ink covers ' + number(total * 100 / (255 * 384 * 384), 1) +
    '% of the canvas. Compare within this family.'
}
function layers() {
  const gridOn = pressed('#grid-layer')
  const measuring = pressed('#grid-ruler')
  show('#lattice', gridOn)
  show('#keyline', pressed('#frame-layer'))
  show('#nodes', pressed('#point-layer'))
  show('#measurements', measuring)
  show('#probe-note', measuring)
  show('#comparison', Boolean(comparison) && pressed('#overlay'))
  $('#paper').classList.toggle('light', pressed('#tone'))
  space.toggleAttribute('data-measure', measuring)
  if (measuring) {
    space.setAttribute('tabindex', '0')
    coverage()
  } else space.removeAttribute('tabindex')
  position(...gridPosition)
}
for (const selector of ['#grid-layer', '#frame-layer', '#point-layer', '#grid-ruler', '#tone', '#overlay']) {
  $(selector).onclick = () => {
    press(selector, !pressed(selector))
    if (['#grid-ruler', '#point-layer'].includes(selector) && pressed(selector)) $('#pose').value = '0'
    layers()
    renderMotion()
    if (selector === '#overlay') family()
    if (selector === '#grid-ruler' && pressed(selector)) space.focus({ preventScroll: true })
  }
}

// The reported dimensions are for the authored paths at the canonical pen.
// Changing the trial pen updates the artwork and visible edge connector.
function drawGrid() {
  const compact = Boolean(current.small) && size <= smallLimit
  const shape = compact ? current.compact : current.standard
  const d = drawingAtSize(current, size)
  const [label, dimension, path] = keylines[shape.frame || current.group.frame]
  $('#frame-label').textContent = label + ' · ' + dimension
  $('#keyline').setAttribute('d', path)
  $('#ink').setAttribute('d', d)
  $('#art').setAttribute('stroke-width', pen)
  $('#edition').textContent = compact ? 'Compact' : 'Standard'
  $('#nodes').replaceChildren(vector('path', { d }), ...shape.points.map(([cx, cy]) => vector('circle', { cx, cy, r: 0.18 })))
  const [x, y, right, bottom] = shape.bounds
  const adjust = pen - 1.6
  $('#bounds').textContent = pretty(right - x + adjust) + ' × ' + pretty(bottom - y + adjust)
  $('#edge').textContent = pretty(Math.min(x, y, 24 - right, 24 - bottom) - adjust / 2) + ' units'
  if (shape.gap) {
    const [gap, x1, y1, x2, y2] = shape.gap
    const dx = (x2 - x1) / gap, dy = (y2 - y1) / gap
    const p = [x1 + dx * adjust / 2, y1 + dy * adjust / 2]
    const q = [x2 - dx * adjust / 2, y2 - dy * adjust / 2]
    $('#clearance').setAttribute('d', 'M' + p.join(' ') + 'L' + q.join(' '))
    $('#gap').textContent = pretty(gap - adjust) + ' units'
    $('#gap-note').textContent = 'Gap between separate parts. ' +
      (gap - adjust < 1.998 ? 'Below the 2-unit starting point. Inspect the smaller samples.' : 'Use Measure to check openings inside a single outline.')
  } else {
    $('#clearance').removeAttribute('d')
    $('#gap').textContent = 'One shape'
    $('#gap-note').textContent = 'The strokes connect. Use Measure to inspect openings within the outline.'
  }
  const strips = shape.bands.map(([axis, low, high]) => {
    const start = low + adjust / 2
    const width = high - low - adjust
    return { axis, start, width }
  }).filter(band => band.width > 0.005)
  $('#clear-bands').replaceChildren(...strips.map(({ axis, start, width }) =>
    vector('rect', axis === 'y' ? { x, y: start, width: right - x, height: width } :
      { x: start, y, width, height: bottom - y })))
  const distinct = [...new Set(strips.map(({ axis, width }) =>
    number(width) + (axis === 'y' ? ' units between rows' : ' units between columns')))]
  $('#band-note').textContent = distinct.length ? 'Clear space · ' + distinct.join(' · ') : ''
  $('#space-note').textContent = strips.some(b => b.width > 3.001) ?
    current.spacingNote || 'Wide opening. Check that these parts still read as a group.' : ''
  $('#exception').textContent = [current.joinNote, compact && current.smallReason].filter(Boolean).join(' ')
  if (comparison) $('#comparison').setAttribute('d', drawingAtSize(comparison, size))
  $('#comparison').setAttribute('stroke-width', pen)
  const link = $('#drawing-download')
  link.href = '/' + (compact ? 'small' : 'icons') + '/interface/' + current.id + '.svg'
  link.download = current.id + (compact ? '-small' : '') + '.svg'
  link.textContent = compact ? 'Compact SVG' : 'Download SVG'
  layers()
  renderMotion()
}

const directions = { x: 'horizontal', y: 'vertical', xy: 'both axes' }
let direction = 'xy'
function paint(n, light) {
  const canvas = make('canvas')
  const side = n * density
  canvas.width = canvas.height = side
  canvas.style.width = canvas.style.height = n + 'px'
  const c = canvas.getContext('2d')
  const axis = pressed('#offset') ? direction : ''
  c.setTransform(side / 24, 0, 0, side / 24, axis.includes('x') ? 0.5 : 0, axis.includes('y') ? 0.5 : 0)
  c.strokeStyle = light ? '#111624' : '#e6ebf3'
  c.lineCap = c.lineJoin = 'round'
  c.lineWidth = pen
  c.stroke(new Path2D(drawingAtSize(current, n)))
  const swatch = make('span')
  swatch.append(canvas)
  return swatch
}

function samples() {
  for (const [i, button] of Array.from($('#sample-grid').children).entries()) {
    const n = sizes[i]
    button.setAttribute('aria-pressed', String(n === size))
    button.replaceChildren(make('b', n), paint(n, false), paint(n, true))
  }
  $('#selection').textContent = size + ' px · ' + size * density + ' device pixels'
  const key = [size, density, 1.6].join('/')
  const aligned = data.aligned?.[key]?.includes(current.id)
  const flagged = Object.keys(directions).filter(axis => data.offsets?.[key]?.[axis].includes(current.id))
  const labels = flagged.map(axis => directions[axis]).join(', ')
  const offset = pressed('#offset')
  const mismatch = offset ? flagged.includes(direction) : aligned
  $('#result').textContent = pen !== 1.6 ? 'Trial weight. The published measurements and downloads use 1.6 units.' :
    !data.aligned ? 'This drawing set has changed since the last measurement.' :
    !aligned && !flagged.length ? 'Stroke and opening counts matched at all four tested positions in Chromium and WebKit.' :
    (mismatch ? 'Check this placement. At least one browser changed the stroke or opening count.' :
      'Counts matched at this placement.') +
    (aligned ? ' Consider a larger size.' : ' Prefer a whole-pixel origin.') +
    (labels ? ' Recheck ' + labels + '.' : '')
  $('#weight').textContent = number(pen) + ' units · ' + number(size * pen / 24) + ' px'
  $('#row-trial').replaceChildren(...[1.6, pen].map((weight, j) => {
    const row = make('div')
    row.append(icon(current, size, weight), make('span', title(current)), make('small', j ? 'Trial' : 'Default'))
    return row
  }))
  $('#optics').textContent = roles[current.role][1] + ' Both labels use Gantari at 13 px.'
}

function refresh() {
  drawGrid()
  updateExport()
  samples()
}
for (const n of sizes) {
  const button = make('button')
  button.setAttribute('aria-label', n + ' pixels')
  button.onclick = () => { size = n; refresh() }
  $('#sample-grid').append(button)
}
for (const n of [1, 2]) {
  $('#d' + n).onclick = () => {
    density = n
    for (const j of [1, 2]) press('#d' + j, n === j)
    samples()
  }
}
$('#offset').onclick = () => {
  const on = !pressed('#offset')
  press('#offset', on)
  $('#offset').setAttribute('aria-expanded', String(on))
  show('#axes', on)
  samples()
}
for (const axis of Object.keys(directions)) {
  $('#shift-' + axis).onclick = () => {
    direction = axis
    for (const key of Object.keys(directions)) press('#shift-' + key, key === axis)
    samples()
  }
}
$('#stroke').oninput = () => { pen = Number($('#stroke').value); refresh() }
$('#reset').onclick = () => { pen = 1.6; $('#stroke').value = pen; refresh() }

function family() {
  const { group } = current
  const links = group.entries.map(([id]) => {
    const el = make('a')
    el.href = '#' + id
    el.onclick = event => {
      if (!event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey && current.id !== id) relative = id
    }
    el.append(icon(lookup.get(id), 24), title(lookup.get(id)))
    if (id === current.id) el.setAttribute('aria-current', 'true')
    if (id === comparison?.id && pressed('#overlay')) el.setAttribute('data-reference', '')
    return el
  })
  $('#relatives').replaceChildren(...links)
  show('#family-area', group.entries.length > 1)
  if (comparison) {
    $('#overlay').textContent = 'Overlay ' + title(comparison)
    $('#related-note').textContent = pressed('#overlay') ?
      'Blue shows ' + title(comparison) + ' behind this drawing. Choose another family member to compare it with this one.' :
      'Select a relative to compare the two outlines in place.'
  }
}

const input = $('#lookup')
const options = $('#suggestions')
let index = -1, filtered = []
function dismiss() {
  options.hidden = true
  index = -1
  input.setAttribute('aria-expanded', 'false')
  input.removeAttribute('aria-activedescendant')
}
function choose() {
  dismiss()
  input.value = ''
  const id = location.hash.slice(1) || 'globe'
  const item = lookup.get(id)
  show('#unknown', !item)
  if (!item) $('#unknown').textContent = 'Unknown interface icon. Showing Globe. Try searching by name.'
  const previous = current
  current = item ?? lookup.get('globe')
  $('#pose').value = '0'
  const group = current.group
  const same = previous && current !== previous && group === previous.group
  comparison = same ? previous : lookup.get(group.entries.find(([key]) => key !== current.id)?.[0])
  // Ordinary paging and search should always show the clean drawing.
  press('#overlay', Boolean(same && relative === current.id))
  relative = undefined
  document.title = title(current) + ' · Drawing grid · Icons'
  $('#current').textContent = title(current)
  $('#position').textContent = (current.index + 1) + ' of ' + items.length
  $('#prev').href = '#' + items[(current.index + items.length - 1) % items.length].id
  $('#next').href = '#' + items[(current.index + 1) % items.length].id
  $('#group-label').textContent = group.name === title(current) ? 'Construction' : group.name
  $('#role-label').textContent = roles[current.role][0]
  $('#advice').textContent = group.advice
  $('#gallery').href = '/#interface/' + current.id
  family()
  refresh()
}
function highlight() {
  for (const [i, option] of Array.from(options.children).entries()) {
    option.setAttribute('aria-selected', String(i === index))
  }
  if (index < 0) return input.removeAttribute('aria-activedescendant')
  input.setAttribute('aria-activedescendant', options.children[index].id)
  options.children[index].scrollIntoView({ block: 'nearest' })
}
function go(item) {
  if (!item) return
  dismiss()
  input.value = ''
  location.hash = item.id
}
function suggest() {
  const query = input.value.toLowerCase().trim().replace(/[\s_]+/g, '-')
  const score = item => {
    if (lookup.get(query) === item) return 0
    if (item.id.startsWith(query)) return 1
    if (item.id.includes(query) || item.aliases.some(alias => alias.includes(query))) return 2
    return item.group.name.toLowerCase().replaceAll(' ', '-').includes(query) ? 3 : 4
  }
  filtered = items.filter(i => score(i) < 4).sort((a, b) => score(a) - score(b)).slice(0, 32)
  index = filtered.length ? 0 : -1
  options.replaceChildren(...filtered.map((item, i) => {
    const option = make('div')
    option.setAttribute('role', 'option')
    option.id = 'option-' + i
    option.append(icon(item, 18), title(item))
    option.onmousedown = event => event.preventDefault()
    option.onclick = () => go(item)
    return option
  }))
  if (!filtered.length) options.append(make('p', 'No matching control'))
  options.hidden = false
  options.scrollTop = 0
  input.setAttribute('aria-expanded', 'true')
  highlight()
}
input.oninput = input.onclick = suggest
input.onkeydown = event => {
  if (event.key === 'Escape') return dismiss()
  if (event.key === 'Tab') return dismiss()
  if (event.key === 'Enter' && !options.hidden) return go(filtered[index])
  if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return
  event.preventDefault()
  if (options.hidden) return suggest()
  if (!filtered.length) return
  index = (index + (event.key === 'ArrowDown' ? 1 : -1) + filtered.length) % filtered.length
  highlight()
}
document.addEventListener('pointerdown', event => {
  if (!event.target.closest('.picker')) dismiss()
})
window.addEventListener('hashchange', () => {
  const familyClick = relative === location.hash.slice(1)
  choose()
  if (familyClick) $('#paper').scrollIntoView({ block: 'nearest' })
})

// Optional, user-controlled poses. Keep the original one-path artwork at
// rest and keep all reference samples static during an inspection.
let motion, fileURL
function renderMotion() {
  const visible = pressed('#anchors') && Boolean(motion)
  const progress = Number($('#pose').value) / 100
  const preview = visible && progress > 0
  show('#ink', !preview)
  show('#parts', preview)
  show('#pivot', visible)
  show('#motion', visible)
  if (preview) {
    show('#nodes', false)
    show('#measurements', false)
    show('#probe-note', false)
    space.removeAttribute('data-measure')
    space.removeAttribute('tabindex')
  }
  if (!visible) return
  const record = { ...current, pack: 'interface' }
  const parts = motion.interfaceParts(record, size)
  const active = parts.find(i => i.pose)
  const [kind, a, b] = active.pose
  const currentValue = n => number(n * progress)
  $('#part-name').textContent = active.name.replaceAll('-', ' ') + ' · pivot ' + active.pivot.join(', ')
  $('#pivot').setAttribute('transform', 'translate(' + active.pivot.join(' ') + ')')
  $('#pose-label').textContent = { rotate: 'Rotation', translate: 'Travel', fade: 'Opacity' }[kind]
  $('#pose-value').textContent = kind === 'rotate' ? currentValue(a) + '°' : kind === 'translate' ?
    [currentValue(a), currentValue(b)].join(', ') + ' units' : number(100 - a * progress * 100) + '%'
  $('#parts').replaceChildren(...parts.map(part =>
    vector('path', { d: part.d, 'data-part': part.name, ...motion.poseAt(part, progress) })))
  $('#part-note').textContent = (parts.length === 1 ? 'One movable shape.' : 'Layers include ' +
    parts.map(p => p.name.replaceAll('-', ' ')).join(', ') + '.') +
    ' Drag to inspect the pose. Measurements and exports stay at rest.'
}
function updateExport() {
  if (fileURL) URL.revokeObjectURL(fileURL)
  fileURL = null
  if (!pressed('#anchors') || !motion) return
  const text = motion.layeredSvg({ ...current, pack: 'interface' }, size)
  const link = $('#parts-link')
  fileURL = URL.createObjectURL(new Blob([text], { type: 'image/svg+xml' }))
  link.href = fileURL
  link.download = current.id + (current.small && size <= smallLimit ? '-small' : '') + '-layers.svg'
}
$('#anchors').onclick = async () => {
  const on = !pressed('#anchors')
  press('#anchors', on)
  $('#anchors').setAttribute('aria-expanded', String(on))
  if (on) motion ??= await import('/lib/parts.mjs')
  $('#pose').value = '0'
  layers()
  renderMotion()
  updateExport()
}
$('#pose').oninput = () => { layers(); renderMotion() }
$('#at-rest').onclick = () => { $('#pose').value = '0'; layers(); renderMotion() }
choose()
if (new URLSearchParams(location.search).get('motion') === '1') $('#anchors').click()
