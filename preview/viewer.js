import { toSvg } from './lib/drawing.mjs'
import { compareCatalogs, remember, restore } from './lib/changes.mjs'

const $ = selector => document.querySelector(selector)
const $$ = selector => Array.from(document.querySelectorAll(selector))
const { gallery, manifest } = JSON.parse($('#catalog').textContent)
$('#catalog').remove()
const format = n => n.toLocaleString('en-US')
const make = (tag, text, className) => {
  const el = document.createElement(tag)
  if (className) el.className = className
  if (text) el.textContent = text
  return el
}
function link(text, href, download) {
  const a = make('a', text)
  a.href = href
  if (download) {
    a.download = href
    a.className = 'button'
  }
  return a
}
const familyOf = i => i.pack === 'interface' ? 'interface' : 'services'
const keyOf = i => familyOf(i) + '/' + i.id
const label = i => i.pack === 'interface' ? i.name.charAt(0).toUpperCase() + i.name.slice(1) : i.name
const byKey = new Map(gallery.map(i => [keyOf(i), i]))
const ui = gallery.filter(i => i.pack === 'interface')
const sites = gallery.filter(i => i.pack !== 'interface')
const small = matchMedia('(max-width: 820px)')
const quantity = sites.reduce((n, i) => n + i.sites.length, 0)
const revision = manifest.catalog.sha256.slice(0, 12)
const source = 'https://github.com/notinferred/keypaste-icons/blob/main/'
const controls = 'key lock globe copy shield vault fingerprint terminal file-text database folder credit-card wifi eye link user'.split(' ')
const brands = 'keypaste github openai google claude figma vercel notion apple spotify discord reddit youtube instagram x slack bluesky twitch docker dropbox stripe netlify microsoft googlegemini'.split(' ')
const extraSearch = {
  'key': 'password login', 'file-text': 'note document', 'fingerprint': 'biometric touch', 'globe': 'web website browser login',
  'trash': 'delete remove', 'eye-off': 'hide invisible', 'eye': 'show reveal', 'terminal': 'console command cli',
  'x': 'cancel close', 'credit-card': 'payment', 'lock': 'locked', 'mail': 'email', 'plus': 'add new',
  'sliders': 'preferences controls', 'pencil': 'edit', 'shield': 'security', 'settings': 'gear preferences'
}
for (const i of gallery) {
  const aliases = i.sites ?? i.aliases
  const terms = i.pack === 'interface' ? extraSearch[i.id] : null
  i.search = [i.id, i.name, ...aliases, terms ?? ''].join(' ').toLowerCase()
}
const packs = { interface: 'Interface', core: 'Core websites', extra: 'Extra websites' }
$('#intro').textContent = format(ui.length) + ' interface icons and ' + format(sites.length) + ' marks for ' + format(quantity) + ' websites.'
$('#revision').textContent = revision
$('#current-version').textContent = 'This page shows catalog ' + revision + '.'
$('#save-snapshot').download = 'keypaste-catalog-' + revision + '.json'

let family = 'all'
let pack = 'all'
let selected = byKey.get(location.hash.slice(1)) ?? byKey.get('services/keypaste')
const pageSize = 84
let toastTimer
const query = $('#search')
const results = $('#results')
const inspector = $('#inspect')
const mobileDialog = $('#mobile-preview')

function icon(i, size = 24) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('aria-hidden', 'true')
  svg.setAttribute('width', size)
  svg.setAttribute('height', size)
  const outline = i.pack === 'interface'
  svg.setAttribute('fill', outline ? 'none' : 'currentColor')
  if (outline) {
    svg.setAttribute('stroke', 'currentColor')
    svg.setAttribute('stroke-width', '1.6')
    svg.setAttribute('stroke-linecap', 'round')
    svg.setAttribute('stroke-linejoin', 'round')
  }
  const path = document.createElementNS(svg.namespaceURI, 'path')
  path.setAttribute('d', i.d)
  svg.append(path)
  return svg
}

function enrich(i) {
  const meta = $('#meta')
  const names = make('p')
  for (const alias of i.sites ?? [i.id, ...i.aliases]) names.append(make('code', alias))
  meta.replaceChildren(names)
  const links = make('div', null, 'links')
  if (i.pack === 'interface') {
    meta.append(make('p', '24 × 24 grid · 1.6 stroke · Round caps and joins'))
    links.append(link('Design principles', '/principles/'))
  } else {
    if (i.drawing) meta.append(make('p', i.drawing))
    links.append(link('Reference', i.source))
    if (i.guidelines) links.append(link('Brand guide', i.guidelines))
    links.append(link('Credits', source + 'SOURCES.md'))
  }
  links.append(link('SVG source', source + 'icons/' + keyOf(i) + '.svg'))
  meta.append(links)
}

function select(i, updateHash = false, open = false) {
  if (!i) return
  selected = i
  const key = keyOf(i)
  if (updateHash) history.replaceState(null, '', '#' + key)
  for (const el of $$('.tile')) el.setAttribute('aria-pressed', String(el.dataset.key === key))
  $('#name').textContent = label(i)
  $('#kind').textContent = i.pack === 'interface' ? 'Interface icon' :
    (i.lettermark ? 'Lettermark' : 'Website mark') + (i.pack === 'core' ? ' · Core' : ' · Extra')
  $('#zoom-name').textContent = label(i)
  $('#magnify').replaceChildren(icon(i, 192))
  $('#enlarged').replaceChildren(icon(i, 480))
  $('#samples').replaceChildren(...[12, 14, 16, 18, 24, 32].map(size => {
    const example = make('div')
    example.append(icon(i, size), make('span', size + ' px'))
    return example
  }))
  $('#download').href = 'icons/' + key + '.svg'
  $('#download').download = i.id + '.svg'
  enrich(i)
  inspector.scrollTop = 0
  if (open && small.matches && !mobileDialog.open) {
    mobileDialog.append(inspector)
    mobileDialog.showModal()
    mobileDialog.scrollTop = 0
  }
}
mobileDialog.addEventListener('close', () => {
  if (!mobileDialog.open) $('#dock').append(inspector)
})
small.addEventListener('change', () => { if (!small.matches && mobileDialog.open) mobileDialog.close() })

function matches(i, q) {
  if (family !== 'all' && familyOf(i) !== family) return false
  if (pack !== 'all' && (pack === 'letters' ? !i.lettermark : i.pack !== pack)) return false
  return !q || i.search.includes(q)
}

function rank(i, q) {
  if (q) {
    if (i.id === q || i.name.toLowerCase() === q || (i.sites ?? i.aliases).includes(q)) return -2
    return i.name.toLowerCase().startsWith(q) || i.id.startsWith(q) ? -1 : 0
  }
  const order = i.pack === 'interface' ? controls : brands
  const at = order.indexOf(i.id)
  return at === -1 ? order.length : at
}

function tile(i) {
  const name = label(i)
  const b = make('button', null, 'tile')
  b.dataset.key = keyOf(i)
  b.title = name
  b.setAttribute('aria-pressed', String(selected === i))
  b.setAttribute('aria-label', name)
  b.append(icon(i), make('span', name.split(' · ')[0]))
  b.addEventListener('click', () => select(i, true, true))
  return b
}
function group(title, kind, members, amount) {
  if (!members.length) return
  const section = make('section')
  const head = make('div', null, 'section-head')
  const name = make('h2', title)
  name.id = 'heading-' + kind
  section.setAttribute('aria-labelledby', name.id)
  head.append(name, make('span', format(members.length)))
  if (family === 'all' && members.length > amount) {
    const all = make('button', 'View all')
    all.setAttribute('aria-label', 'View all ' + title.toLowerCase())
    all.append(icon(byKey.get('interface/arrow-right'), 14))
    all.onclick = () => switchFamily(kind, true)
    head.append(all)
  }
  const grid = make('div', null, 'tiles')
  section.append(head, grid)
  const more = make('button', '', 'more')
  let shown = 0
  const append = () => {
    const additions = members.slice(shown, shown + amount).map(tile)
    grid.append(...additions)
    shown += additions.length
    more.textContent = 'Show ' + Math.min(amount, members.length - shown) + ' more'
    more.hidden = shown === members.length
    return additions[0]
  }
  append()
  if (family !== 'all' || query.value.trim()) {
    more.onclick = () => append()?.focus({ preventScroll: true })
    section.append(more)
  }
  results.append(section)
}
function press(group, value) {
  for (const el of $$('[data-' + group + ']')) {
    if (el.matches('button')) el.setAttribute('aria-pressed', String(value === el.dataset[group]))
  }
}
function render() {
  const q = query.value.trim().toLowerCase()
  const exact = q.includes('.') && gallery.find(i => i.sites?.includes(q))
  const filtered = (exact ? [exact] : gallery).filter(i => matches(i, q))
    .sort((a, b) => rank(a, q) - rank(b, q) || a.name.localeCompare(b.name, 'en'))
  const first = filtered.filter(i => i.pack === 'interface')
  const second = filtered.filter(i => i.pack !== 'interface')
  const overview = family === 'all' && !q
  const columns = Math.floor((results.clientWidth + 6) / (innerWidth <= 540 ? 81 : innerWidth <= 1040 ? 90 : 97))
  results.replaceChildren()
  group('Interface', 'interface', first, overview ? Math.max(columns, 3) * 2 : pageSize)
  group('Websites', 'services', second, overview ? Math.max(columns, 3) * 4 : pageSize)
  if (filtered.length && !filtered.includes(selected)) select(filtered[0])
  $('#empty').hidden = Boolean(filtered.length)
  $('#dock').hidden = !filtered.length
  $('#narrow').hidden = family !== 'services'
  $('#result-count').textContent = format(filtered.length) + (filtered.length === 1 ? ' match' : ' matches')
  press('family', family)
  press('pack', pack)
}
function switchFamily(value, scroll = false) {
  family = value
  pack = 'all'
  render()
  if (scroll) {
    $('.toolbar').scrollIntoView({ block: 'start' })
    $('[data-family="' + family + '"]').focus({ preventScroll: true })
  }
}
for (const el of $$('button[data-family]')) el.onclick = () => switchFamily(el.dataset.family)
for (const el of $$('button[data-pack]')) el.onclick = () => { pack = el.dataset.pack; render() }
for (const el of $$('button[data-size]')) el.onclick = () => {
  results.dataset.size = el.dataset.size
  press('size', el.dataset.size)
}
query.oninput = render
$('#reset').onclick = () => { query.value = ''; switchFamily('all'); query.focus() }
document.addEventListener('keydown', event => {
  if (event.key === '/' && !event.metaKey && !event.ctrlKey && !event.altKey && !$('dialog[open]') &&
      document.activeElement !== query) {
    event.preventDefault()
    query.focus()
    query.select()
  }
})
function notify(message) {
  clearTimeout(toastTimer)
  const toast = $('#toast')
  const host = $('dialog[open]') ?? document.body
  host.append(toast)
  toast.textContent = message
  toast.hidden = false
  toastTimer = setTimeout(() => { toast.hidden = true }, 2200)
}

async function copy(text, message) {
  try {
    await navigator.clipboard.writeText(text)
    notify(message)
  } catch {
    const input = $('#manual textarea')
    input.value = text
    $('#manual').showModal()
    input.select()
  }
}
$('#copy').onclick = () => copy(toSvg(familyOf(selected), selected.d), 'SVG copied')
$('#permalink').onclick = () => copy(location.origin + location.pathname + '#' + keyOf(selected), 'Link copied')
function openDialog(id) {
  if ($('#menu').open) $('#menu').close()
  const target = document.getElementById(id)
  if (target.id === 'changes') showRemembered()
  target.showModal()
}
for (const b of $$('[data-open]')) b.onclick = () => openDialog(b.dataset.open)
for (const dialog of [$('#changes'), $('#packs')]) {
  dialog.addEventListener('close', () => {
    if (location.hash === '#' + dialog.id) history.replaceState(null, '', location.pathname)
  })
}
for (const b of $$('[data-close]')) b.onclick = () => b.closest('dialog').close()
for (const dialog of $$('dialog')) {
  dialog.addEventListener('click', e => {
    const r = dialog.getBoundingClientRect()
    if (e.target === dialog && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) {
      dialog.close()
    }
  })
}
for (const b of $$('.tone')) b.onclick = () => {
  const white = document.body.classList.toggle('light-sample')
  for (const el of $$('.tone')) el.setAttribute('aria-pressed', String(white))
}
for (const b of $$('.guides')) b.onclick = () => {
  const visible = !document.body.classList.toggle('no-guides')
  for (const el of $$('.guides')) el.setAttribute('aria-pressed', String(visible))
}

for (const [kind, title] of Object.entries(packs)) {
  const row = make('div', null, 'row')
  const packFile = kind + '.json'
  const file = manifest.files[packFile]
  const desc = make('div')
  desc.append(make('strong', title), make('span', file.icons + ' icons · ' + (file.gzipBytes / 1000).toFixed(1) + ' KB gzip'))
  row.append(desc, link('SVG ZIP', manifest.archives[kind].path, true), link('JSON', packFile, true))
  $('#downloads').append(row)
}
$('#check').onclick = async () => {
  const latest = $('#latest')
  latest.textContent = 'Checking…'
  $('#check').disabled = true
  try {
    const response = await fetch('manifest.json', { cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' })
    if (!response.ok) throw Error('Unavailable')
    const next = await response.json()
    if (next.version !== 1 || !next.catalog?.sha256) throw Error('Unknown catalog')
    if (manifest.catalog.sha256 === next.catalog.sha256) latest.textContent = 'You have the latest catalog.'
    else {
      latest.textContent = 'A new catalog is available. '
      latest.append(link('Reload icons', './'))
    }
  } catch {
    latest.textContent = 'Couldn’t check for updates. Try again when you’re online.'
  } finally { $('#check').disabled = false }
}

const storageKey = 'keypaste-icons.version.1'
const memory = $('#memory')
const note = memory.textContent
const summary = $('#summary')
const list = $('#diff')
const rememberButton = $('#remember')
const forgetButton = $('#forget')
let comparison = 0
let stored
let current
const browserCopy = () => remember(gallery, manifest.catalog.sha256)
const currentCatalog = () => current ??= restore(browserCopy())

function refreshMemory() {
  let unreadable = false
  stored = null
  try {
    const raw = localStorage.getItem(storageKey)
    if (raw) {
      unreadable = true
      const saved = JSON.parse(raw)
      if (saved.version === 1 && typeof saved.sha256 === 'string' && /^[a-f0-9]{64}$/.test(saved.sha256)) {
        stored = saved
        unreadable = false
      }
    }
  } catch { /* File comparison also works when storage is disabled. */ }
  const different = stored && stored.sha256 !== manifest.catalog.sha256
  memory.textContent = unreadable ? 'This browser copy is unreadable. Forget it or remember the current version.' :
    !stored ? note : different ? 'Comparing with ' + stored.sha256.slice(0, 12) + ' saved in this browser.' :
    'This browser remembers the current version. We’ll flag changes on your next visit.'
  rememberButton.hidden = Boolean(stored && !different)
  forgetButton.hidden = !stored && !unreadable
  for (const el of $$('[data-open="changes"]:not(#revision), [data-open="menu"]')) {
    const name = el.dataset.open === 'menu' ? 'Menu' : 'Changes'
    el.classList.toggle('has-updates', Boolean(different))
    el.setAttribute('aria-label', different ? name + ', catalog updated' : name)
  }
}
function clearResults() {
  comparison++
  list.replaceChildren()
  summary.textContent = ''
  return comparison
}
function showEdits(edits, before) {
  summary.textContent = edits.length ? format(edits.length) + (edits.length === 1 ? ' changed entry' : ' changed entries') : 'No drawing, name, pack or alias changes.'
  for (const change of edits) {
    const item = byKey.get(change.key)
    const previous = before?.get(change.key)
    const row = make('div', null, 'row')
    if (item) {
      const a = link(label(item), '#' + change.key)
      a.onclick = event => {
        event.preventDefault()
        $('#changes').close()
        reveal(item)
      }
      row.append(icon(item, 18), a)
    } else {
      if (previous?.d) row.append(icon(previous, 18))
      row.append(make('span', change.key))
    }
    row.append(make('span', change.changes.join(', ')))
    if (previous && item && change.changes.includes('renamed')) {
      row.append(make('small', previous.name + ' → ' + item.name))
    }
    if (previous && item && change.changes.includes('moved')) {
      row.append(make('small', packs[previous.pack] + ' → ' + packs[item.pack]))
    }
    if (previous?.d && item && change.changes.includes('redrawn')) {
      const pair = make('div', null, 'pair')
      for (const [entry, title] of [[previous, 'Before'], [item, 'Now']]) {
        const figure = make('figure')
        figure.append(icon(entry, 56), make('figcaption', title))
        pair.append(figure)
      }
      row.append(pair)
    }
    if (change.added?.length) row.append(make('small', 'Added ' + change.added.join(', ')))
    if (change.removed?.length) row.append(make('small', 'Removed ' + change.removed.join(', ')))
    list.append(row)
  }
}
async function showRemembered() {
  const request = clearResults()
  if (!stored || stored.sha256 === manifest.catalog.sha256) return
  $('#changes hr:last-of-type').before(summary, list)
  summary.textContent = 'Comparing…'
  try {
    const [previous, now] = await Promise.all([restore(stored), currentCatalog()])
    if (request !== comparison) return
    showEdits(compareCatalogs(previous, now), new Map(stored.icons.map(i => [i.key, i])))
  } catch {
    if (request === comparison) summary.textContent = 'Couldn’t read this saved version. Forget it or remember the current version.'
  }
}

rememberButton.onclick = () => {
  try {
    localStorage.setItem(storageKey, JSON.stringify(browserCopy()))
    refreshMemory()
    clearResults()
    forgetButton.focus()
  } catch {
    memory.textContent = 'This browser couldn’t save the catalog. You can still save a file below.'
  }
}
forgetButton.onclick = () => {
  try {
    localStorage.removeItem(storageKey)
    refreshMemory()
    clearResults()
    rememberButton.focus()
  } catch {
    memory.textContent = 'Couldn’t remove this version. Check this browser’s site storage settings.'
  }
}
refreshMemory()
window.addEventListener('storage', event => {
  if (event.key !== storageKey && event.key !== null) return
  refreshMemory()
  if ($('#changes').open) showRemembered()
})
$('#choose').onclick = () => $('#previous').click()
$('#previous').onchange = async event => {
  const file = event.target.files[0]
  if (!file) return
  event.target.value = ''
  const request = clearResults()
  $('#changes').append(summary, list)
  summary.textContent = 'Comparing…'
  try {
    if (file.size > 4_000_000) throw Error('Too large')
    const previous = JSON.parse(await file.text())
    const edits = compareCatalogs(previous, await currentCatalog())
    const names = new Map(previous.icons.map(({ key, name, pack }) => [key, { name, pack }]))
    if (request === comparison) showEdits(edits, names)
  } catch {
    if (request === comparison) summary.textContent = 'Couldn’t compare this file. Open a saved catalog.json.'
  }
}

function reveal(i) {
  query.value = i.id
  switchFamily(familyOf(i))
  select(i, true, true)
  query.scrollIntoView({ block: 'nearest' })
}
function followLink(initial = false) {
  const hash = location.hash.slice(1)
  for (const dialog of $$('dialog[open]')) dialog.close()
  const item = byKey.get(hash)
  if (initial) select(selected, false, Boolean(item))
  else if (item) reveal(item)
  if (hash === 'changes' || hash === 'packs') openDialog(hash)
}
window.addEventListener('hashchange', () => followLink())
render()
followLink(true)
let priorWidth = results.clientWidth
new ResizeObserver(() => {
  if (priorWidth === results.clientWidth) return
  priorWidth = results.clientWidth
  requestAnimationFrame(() => {
    if (family === 'all' && !query.value.trim()) render()
  })
}).observe(results)
