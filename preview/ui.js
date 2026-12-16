import { controlSvg } from './render.mjs'
const $ = selector => document.querySelector(selector)
const dialog = $('#zoom')
const selectors = [...document.querySelectorAll('[data-show]')]
const { items, themes, material, guides, advice } = await fetch('/ui/review.json').then(r => {
  if (!r.ok) throw Error('Could not load the UI comparison')
  return r.json()
})
const rows = new Map(items.map(item => [item.id, item]))
const status = item => item.prior ? 'updated' : item.base ? 'kept' : item.changed ? 'refined' : 'added'
const names = { updated: 'Updated', kept: 'Kept ours', refined: 'Refined', added: 'Added' }
const clean = s => s.toLowerCase().replace(/[^a-z0-9]/g, '')
const matches = (i, filter) => filter === 'all' || status(i) === filter
for (const i of items) i.terms = [i.id, i.label, i.base ?? '', ...i.tags].map(clean)
for (const [key, id] of Object.entries(material)) rows.get(id).terms.push(clean(key))
for (const [key, value] of Object.entries(themes)) $('#theme').add(new Option(value, key))
const query = new URLSearchParams(location.search)
const filters = selectors.map(b => b.dataset.show)
let filter = filters.includes(query.get('show')) ? query.get('show') : 'all'
let grid = query.has('grid')
let shown = []
let active
let copyText
let pending
const style = $('#ui-weight')
if ([...style.options].some(o => o.value === query.get('style'))) style.value = query.get('style')
$('#changes').checked = query.has('changes')
$('#ui-search').value = query.get('q') || ''
if (query.get('theme') in themes) $('#theme').value = query.get('theme')
const additions = items.filter(i => !i.base).length
const updates = items.filter(i => i.prior).length
$('#lede').textContent = `${additions} new drawings, ${updates} updates and ${items.length - additions - updates} existing matches.`
function svg(i, before, size, instance, selected = 'standard') {
  const variant = before && !i.prior ? 'stroke' : 'standard'
  if (before && i.prior) i = { ...i, standard: { d: i.prior } }
  const weight = before ? undefined : { regular: 1.5, bold: 2 }[selected]
  const width = before || selected === 'standard' ? size : 24
  return controlSvg(i, { variant, width, weight, instance }).replace('width="24" height="24"', `aria-hidden="true" width="${size}" height="${size}"`)
}
function address(hash = active?.id) {
  const url = new URL(location.pathname, location.href)
  if (filter !== 'all') url.searchParams.set('show', filter)
  if ($('#changes').checked) url.searchParams.set('changes', '1')
  if ($('#theme').value) url.searchParams.set('theme', $('#theme').value)
  if ($('#ui-search').value) url.searchParams.set('q', $('#ui-search').value)
  if (hash) {
    url.hash = hash
    if (grid) url.searchParams.set('grid', '1')
    if (style.value !== 'standard') url.searchParams.set('style', style.value)
  }
  if (location.href !== url.href) history.replaceState(null, '', url)
}
function render() {
  const term = clean($('#ui-search').value)
  const group = $('#theme').value
  const size = parseInt($('#size').value)
  const available = items.filter(i => (!group || i.group === group) && (!$('#changes').checked || i.changed)
    && (['hands', 'phones', 'shopping', 'money'].includes(term)
      ? i.tags.includes(term)
      : i.terms.some(word => word.includes(term))))
  for (const button of selectors) {
    button.setAttribute('aria-pressed', button.dataset.show === filter)
    button.querySelector('span').textContent = available.filter(i => matches(i, button.dataset.show)).length
  }
  shown = available.filter(i => matches(i, filter))
  $('#count').textContent = shown.length + (shown.length === 1 ? ' icon' : ' icons')
  $('#reset').hidden = shown.length > 0
  const sheets = []
  for (const [key, value] of Object.entries(themes)) {
    const list = shown.filter(i => i.group === key)
    if (!list.length) continue
    const sheet = document.createElement('section')
    sheet.className = 'sheet'
    const title = document.createElement('h2')
    title.textContent = value + ' '
    title.appendChild(document.createElement('span')).textContent = list.length
    const swatches = document.createElement('div')
    swatches.className = 'swatches'
    for (const i of list) {
      const swatch = document.createElement('button')
      swatch.className = 'swatch'
      swatch.dataset.icon = i.id
      swatch.title = i.note || i.id
      const before = i.changed ? svg(i, true, size, 'before') + '<i aria-hidden="true">→</i>' : ''
      swatch.innerHTML = `<span class="faces">${before}${svg(i, false, size, 'after')}</span>
        <span class="tagline"><b></b><small class="${status(i)}">${names[status(i)]}</small></span>`
      swatch.querySelector('b').textContent = i.label
      swatches.append(swatch)
    }
    sheet.append(title, swatches)
    sheets.push(sheet)
  }
  $('#sheets').replaceChildren(...sheets)
}
function show(i) {
  if (!i) return
  active = i
  $('#name').textContent = i.label
  $('#context').textContent = [themes[i.group], 'ui/' + i.id, names[status(i)]].join(' · ')
  $('#result').textContent = ''
  const proof = $('#studies')
  proof.classList.toggle('pair', i.changed)
  function sample(before) {
    const title = before ? i.prior ? 'Previous library' : 'UI Awesome'
      : style.value === 'standard' ? 'Library' : style.selectedOptions[0].textContent
    return `<section><b>${title}</b>${svg(i, before, 144, 'main', style.value)}<div class="sizes">${
      [12, 16, 18, 24, 32].map(n => `<span>${svg(i, before, n, 'sample' + n, style.value)}${n}</span>`).join('')
    }</div></section>`
  }
  proof.innerHTML = (i.changed ? sample(true) : '') + sample(false)
  $('#note').textContent = i.note || (i.base ? 'Reuse the existing ' + i.base + ' drawing. ' : '') + advice[i.group]
  drawGuides()
  if (i.standard?.small && style.value === 'standard') {
    $('#note').textContent += ' The library uses a small variant through 18 px.'
  }
  $('#existing').href = i.base ? '/#interface/' + i.base : '/#ui/' + i.id
  loadDownload(i, style.value)
  const idx = shown.indexOf(i)
  $('#previous').disabled = idx <= 0
  $('#next').disabled = idx < 0 || idx === shown.length - 1
  if (!dialog.open) dialog.showModal()
  dialog.scrollTop = 0
  address()
}

function drawGuides() {
  const button = $('#show-guides')
  const text = $('#dimensions')
  const studies = $('#studies')
  const ns = 'http://www.w3.org/2000/svg'
  button.setAttribute('aria-pressed', grid)
  text.hidden = !grid
  studies.querySelectorAll('.guide').forEach(el => el.remove())
  if (!grid) return
  const styleName = style.value === 'editable' ? 'standard' : style.value
  const [w, h, edge] = active.bounds[styleName]
  text.textContent = 'Library ink on 24 × 24 · ' + w + ' × ' + h + ' · Minimum edge ' + edge + ' units'
  for (const sample of studies.querySelectorAll('section > svg')) {
    const layer = document.createElementNS(ns, 'g')
    layer.setAttribute('class', 'guide')
    for (const [key, d] of Object.entries(guides)) {
      const line = document.createElementNS(ns, 'path')
      line.setAttribute('class', key)
      line.setAttribute('d', d)
      layer.append(line)
    }
    sample.prepend(layer)
  }
}

$('#show-guides').onclick = () => {
  grid = !grid
  drawGuides()
  address()
}

function update() {
  const reset = $('.controls').getBoundingClientRect().top < 1
  render()
  address()
  if (reset) window.scrollTo(0, $('#sheets').offsetTop - $('.controls').offsetHeight)
}
function tone() {
  const light = document.body.classList.toggle('light')
  $('#tone').setAttribute('aria-pressed', light)
  $('#tone').textContent = $('#switch').textContent = light ? 'Dark' : 'Light'
}
for (const b of selectors) b.onclick = () => { filter = b.dataset.show; update() }
for (const id of ['#changes', '#theme', '#size']) $(id).onchange = update
$('#ui-search').oninput = update
$('#tone').onclick = $('#switch').onclick = tone
$('#reset').onclick = () => {
  filter = 'all'
  $('#changes').checked = false
  $('#theme').value = $('#ui-search').value = ''
  update()
}
$('#sheets').onclick = e => show(rows.get(e.target.closest('[data-icon]')?.dataset.icon))
$('#ui-close').onclick = () => dialog.close()
dialog.onclose = () => { active = undefined; pending?.abort(); address() }
style.onchange = () => show(active)
$('#previous').onclick = () => show(shown[shown.indexOf(active) - 1])
$('#next').onclick = () => show(shown[shown.indexOf(active) + 1])
async function loadDownload(i, selected) {
  pending?.abort()
  pending = new AbortController()
  const { signal } = pending
  const link = $('#ui-download')
  const prefix = selected === 'standard' ? '/icons/ui/' : '/ui/' + selected + '/'
  link.href = prefix + i.id + '.svg'
  link.download = i.id + (selected === 'standard' ? '' : '-' + selected) + '.svg'
  $('#ui-copy').disabled = true
  try {
    const response = await fetch(link.href, { signal })
    if (!response.ok) throw Error('Missing SVG')
    const text = await response.text()
    if (signal.aborted) return
    // Use the actual expanded path in the enlarged study. Never insert
    // response markup or external references into the document.
    if (text.includes('viewBox="0 0 24 24" fill="currentColor"')) {
      const d = text.match(/<path d="([MmLlHhVvCcSsQqTtAaZz0-9., -]+)"\/>/)?.[1]
      if (!d) throw Error('Expected expanded outline')
      for (const svg of document.querySelectorAll('#studies section:last-child svg')) {
        const path = document.createElementNS(svg.namespaceURI, 'path')
        path.setAttribute('d', d)
        path.setAttribute('fill', 'currentColor')
        path.setAttribute('stroke', 'none')
        const guides = svg.querySelector('.guide')
        svg.replaceChildren(path)
        if (guides) svg.prepend(guides)
      }
    }
    copyText = text
    $('#ui-copy').disabled = false
  } catch {
    if (!signal.aborted) $('#result').textContent = 'Unable to load this SVG. Try the full ZIP.'
  }
}
async function copy(data, label) {
  try {
    await navigator.clipboard.writeText(data)
    $('#result').textContent = label + ' copied.'
  } catch { $('#result').textContent = 'Clipboard unavailable. Use the download or copy the address from your browser.' }
}
$('#ui-copy').onclick = () => copy(copyText, 'SVG')
$('#ui-share').onclick = () => {
  const url = new URL('#' + active.id, location.origin + location.pathname)
  if (style.value !== 'standard') url.searchParams.set('style', style.value)
  if (grid) url.searchParams.set('grid', '1')
  copy(url.href, 'Link')
}
document.addEventListener('keydown', e => {
  if (e.altKey || e.ctrlKey || e.metaKey) return
  if (dialog.open) {
    if (e.target === style) return
    if (e.key === 'ArrowLeft') $('#previous').click()
    if (e.key === 'ArrowRight') $('#next').click()
  } else if (e.key === '/' && e.target !== $('#ui-search')) {
    e.preventDefault()
    $('#ui-search').focus()
  }
})
function readHash() {
  const item = rows.get(location.hash.slice(1))
  if (item) show(item)
  else if (dialog.open) dialog.close()
}
render()
readHash()
window.addEventListener('hashchange', readHash)
