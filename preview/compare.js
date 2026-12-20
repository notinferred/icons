import { keyOf, familyOf } from './lib/changes.mjs'
import { drawingAtSize } from './lib/drawing.mjs'
import { changedArea, overlap, percent } from './lib/similarity.mjs'
import { clean, controlTitles, searchText } from './names.js'
import { widths } from './sizes.js'
import { raster, showDifference } from './compare-pixels.js'

const $ = selector => document.querySelector(selector)
function make(tag, text, cls) {
  const el = document.createElement(tag)
  if (text) el.textContent = text
  if (cls) el.className = cls
  return el
}

const labels = { interface: 'Interface', ui: 'Additional UI', services: 'Website', tools: 'Tool' }
const groups = {
  interface: { all: 'All pairs', different: 'Different bases', same: 'Same base' },
  brands: { all: 'All pairs', websites: 'Websites', tools: 'Tools', cross: 'Website + tool' }
}
const library = JSON.parse($('#drawings').textContent)
$('#drawings').remove()
const byKey = new Map()
for (const icon of library) {
  icon.key = keyOf(icon)
  icon.title = icon.pack === 'interface' ? controlTitles[icon.id] ?? icon.name[0].toUpperCase() + icon.name.slice(1) : icon.name
  icon.collection = icon.base ? 'interface' : 'brands'
  icon.search = searchText(icon)
  byKey.set(icon.key, icon)
}

const format = n => n.toLocaleString('en-US')
let collection, items, size, density, shift, scope, active, worker, ready, display
let task = 0
let pending, copied

function setButtons(id, value) {
  for (const b of $(id).querySelectorAll('button')) b.setAttribute('aria-pressed', b.value === String(value))
}

function chooseCollection(name) {
  collection = name
  items = library.filter(i => i.collection === collection)
  setButtons('#collection', collection)
  scope = 'all'
  $('#scope').replaceChildren(...Object.entries(groups[name]).map(([value, text]) => {
    const button = make('button', text)
    button.value = value
    button.onclick = () => {
      scope = value
      filter()
    }
    return button
  }))
  setButtons('#scope', scope)
  $('#choices').replaceChildren(...items.map(i => new Option(i.title, i.key)))
  $('#first').placeholder = name === 'brands' ? 'Name or domain' : 'Find an icon'
  $('#first').value = $('#second').value = ''
}

function filtersFor(input) {
  const q = clean(input.value)
  if (!q) return
  const exact = items.map(i => i.key === q || i.id === q || clean(i.title) === q ||
    (i.sites ?? []).includes(q) || (i.aliases ?? []).some(a => a === q || a.replaceAll('-', ' ') === q))
  return exact.some(Boolean) ? exact : items.map(i => i.search.includes(q) || i.key.includes(q))
}

function pairHash(a, b) {
  const options = new URLSearchParams({ size, density, shift })
  return '#' + a.key + '~' + b.key + '?' + options
}

function restore() {
  const [path, query] = location.hash.slice(1).split('?')
  const params = new URLSearchParams(query)
  const [a, b] = path.split('~').map(k => byKey.get(k))
  chooseCollection(a?.collection ?? (path === 'brands' ? 'brands' : 'interface'))
  if (a && !b) $('#first').value = a.key
  size = widths.includes(+params.get('size')) ? +params.get('size') : 16
  density = params.get('density') === '2' ? 2 : 1
  shift = ['x', 'y', 'xy'].includes(params.get('shift')) ? params.get('shift') : 'aligned'
  active = a && b && a !== b && a.collection === b.collection ? [a, b] : null
  calculate()
}

function thumb(i) {
  const box = make('span', null, 'drawing')
  const caption = make('span', i.title)
  caption.append(make('small', labels[familyOf(i)]))
  box.append(display.sample(display.draw(i)), caption)
  return box
}

function renderRanking({ pairs, count }) {
  $('#ranking').replaceChildren()
  $('#ranking').inert = false
  $('#summary').textContent = count
    ? (count > pairs.length ? 'Top ' + pairs.length + ' of ' : '') + format(count) +
      (count === 1 ? ' pair' : ' pairs') + ' · ' + format(items.length) + ' drawings at ' + size + ' px · ' + density + '×'
    : 'No matching pairs. Try another name or clear a filter.'
  if (!count) {
    $('#detail').hidden = true
    return
  }
  for (const { i, j, score } of pairs) {
    const a = items[i], b = items[j]
    const row = make('li')
    const button = make('button')
    button.dataset.pair = a.key + '~' + b.key
    button.append(thumb(a), thumb(b), make('span', percent(score), 'value'))
    button.onclick = () => {
      select(a, b)
      history.replaceState(null, '', pairHash(a, b))
      if (matchMedia('(max-width: 920px), (max-height: 740px)').matches) {
        $('#detail').focus({ preventScroll: true })
        $('#detail').scrollIntoView({ block: 'start' })
      }
    }
    row.append(button)
    $('#ranking').append(row)
  }
  const first = pairs[0]
  select(...(active ?? [items[first.i], items[first.j]]))
}

function select(a, b) {
  active = [a, b]
  const selected = [a.key + '~' + b.key, b.key + '~' + a.key]
  for (const row of document.querySelectorAll('#ranking button')) {
    row.setAttribute('aria-current', selected.includes(row.dataset.pair))
  }
  $('#detail').hidden = false
  clearTimeout(copied)
  $('#share').textContent = 'Copy link'
  const left = display.draw(a), right = display.draw(b)
  $('#score').textContent = percent(overlap(left, right)) + ' overlap'
  const area = changedArea(left, right)
  const amount = area < 0.05 ? 'less than 0.1' : area.toFixed(1)
  $('#area').textContent = area === 0 ? 'The two drawings produce identical pixels at this setting.'
    : 'The difference adds up to ' + amount + ' solid pixels at ' + density + '×.'
  const relation = a.base ? (a.base === b.base ? 'Shared base · ' + byKey.get(a.base).title : 'Different bases')
    : labels[familyOf(a)] + ' + ' + labels[familyOf(b)]
  $('#relationship').textContent = relation + ' · ' + size + ' px · ' + density + '× · ' + $('#shift [aria-pressed=true]').textContent
  for (const [id, icon, mask] of [['#left', a, left], ['#right', b, right]]) {
    const link = make('a', icon.title)
    link.href = '/#' + icon.key
    $(id).replaceChildren(display.sample(mask, true), link)
  }
  const paint = () => showDifference($('#overlay'), left, right, $('#unique').checked)
  $('#unique').onchange = paint
  paint()
  for (const button of $('#range').children) {
    const width = +button.value
    const { draw, sample } = raster(width, density, shift)
    const x = draw(a), y = draw(b)
    const duo = make('span', null, 'duo')
    duo.append(sample(x), sample(y))
    button.replaceChildren(make('span', width + ' px'), duo, make('span', percent(overlap(x, y)), 'value'))
  }
  setButtons('#range', size)
  const compact = active.filter(i => drawingAtSize(i, size) !== i.d)
  $('#note').textContent = compact.length ? 'Using the small drawing for ' + compact.map(i => i.title).join(' and ') + '.'
    : 'Select a size to rank the pairs again. Open a name to see its gallery entry.'
}

function requestRanking(batch) {
  const filters = { left: filtersFor($('#first')), right: filtersFor($('#second')), group: scope }
  $('#summary').textContent = 'Comparing ' + format(items.length) + ' drawings…'
  worker.postMessage({ id: ++task, batch, filters }, batch ? [batch.masks.buffer] : [])
}

function failed() {
  $('#ranking').replaceChildren()
  $('#detail').hidden = true
  $('#summary').textContent = 'Unable to measure these drawings. Reload the page to try again.'
}

async function calculate() {
  clearTimeout(pending)
  const id = ++task
  ready = false
  worker?.terminate()
  if (!active) $('#detail').hidden = true
  setButtons('#shift', shift)
  setButtons('#sizes', size)
  setButtons('#density', density)
  $('#ranking').inert = true
  $('#summary').textContent = 'Measuring ' + format(items.length) + ' drawings…'
  try {
    const next = new Worker('/compare-worker.js', { type: 'module' })
    worker = next
    worker.onerror = () => { if (worker === next) failed() }
    worker.onmessage = ({ data }) => {
      if (data.id === task) renderRanking(data)
    }
    display = raster(size, density, shift)
    const { draw, side } = display
    const area = side * side
    const masks = new Uint8Array(items.length * area)
    let start = performance.now()
    for (let i = 0; i < items.length; i++) {
      draw(items[i], masks.subarray(i * area, (i + 1) * area))
      if (performance.now() - start > 12) {
        await new Promise(requestAnimationFrame)
        if (id !== task) return
        start = performance.now()
      }
    }
    ready = true
    requestRanking({ items: items.map(i => ({ base: i.base, pack: familyOf(i) })), masks, side })
  } catch (error) {
    failed()
    console.error(error)
  }
}

function filter() {
  clearTimeout(pending)
  active = null
  setButtons('#scope', scope)
  history.replaceState(null, '', '#' + collection)
  if (ready) {
    $('#ranking').inert = true
    $('#summary').textContent = 'Filtering pairs…'
    task++
    pending = setTimeout(() => requestRanking(), 100)
  }
}

function settings() {
  if (active) history.replaceState(null, '', pairHash(...active))
  calculate()
}

for (const width of widths) {
  for (const group of ['#sizes', '#range']) {
    const b = make('button', String(width))
    b.value = width
    b.onclick = () => {
      size = width
      settings()
    }
    $(group).append(b)
  }
}
$('#sizes').append(make('span', 'px'))
for (const b of $('#density').children) b.onclick = () => {
  density = Number(b.value)
  settings()
}
for (const b of $('#collection').children) b.onclick = () => {
  chooseCollection(b.value)
  active = null
  history.replaceState(null, '', '#' + collection)
  calculate()
}
for (const b of $('#shift').children) b.onclick = () => {
  shift = b.value
  settings()
}
$('#first').oninput = $('#second').oninput = filter
$('#reset').onclick = () => {
  $('#first').value = $('#second').value = ''
  scope = 'all'
  filter()
}
$('#share').onclick = async () => {
  const url = new URL(pairHash(...active), location.href)
  history.replaceState(null, '', url)
  try {
    await navigator.clipboard.writeText(url.href)
    $('#share').textContent = 'Link copied'
  } catch {
    $('#share').textContent = 'Copy from address bar'
  }
  clearTimeout(copied)
  copied = setTimeout(() => { $('#share').textContent = 'Copy link' }, 2500)
}
$('#back').onclick = () => {
  const row = $('#ranking [aria-current=true]') ?? $('#ranking button')
  row.focus()
  row.scrollIntoView({ block: 'center' })
}
window.addEventListener('hashchange', restore)
restore()
