import { relationships } from './lib/relationships.mjs'
import { clean, controlTitles, searchRank, searchSections, searchText } from './names.js'
import { drawingAtSize, smallLimit, splitInk, toSvg } from './lib/drawing.mjs'
import { sameInk, sizePreview, widths } from './sizes.js'
import { compareCatalogs, remember, restore, drawingKind, familyOf, keyOf } from './lib/changes.mjs'

const $ = selector => document.querySelector(selector)
const $$ = selector => Array.from(document.querySelectorAll(selector))
const { gallery, manifest, taxonomy, redirects, sourceOnly, revised, uiAliases, shapes, sizeWarnings } = JSON.parse($('#catalog').textContent)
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
const label = i => i.pack === 'interface' ? controlTitles[i.id] ?? i.name.charAt(0).toUpperCase() + i.name.slice(1) : i.name
const byKey = new Map(gallery.map(i => [keyOf(i), i]))
const sectionOf = i => i.pack === 'ui' ? 'interface' : familyOf(i)
const ui = gallery.filter(i => sectionOf(i) === 'interface')
const relations = relationships(shapes)
const additionalNames = new Map()
for (const [name, target] of Object.entries(uiAliases)) {
  if (!additionalNames.has(target) || name === target) additionalNames.set(target, name)
}
const aliasKeys = new Map([
  ...Object.entries(uiAliases).map(([id, base]) => ['ui/' + id, 'interface/' + base]),
  ...ui.flatMap(i => (i.aliases ?? []).map(name => ['interface/' + name, keyOf(i)])),
  ...Object.entries(redirects).map(([name, id]) => ['services/' + name, 'services/' + id])
])
const findEntry = key => byKey.get(aliasKeys.get(key) ?? key)
const sites = gallery.filter(i => familyOf(i) === 'services')
const tools = gallery.filter(i => i.pack === 'tools')
const small = matchMedia('(max-width: 820px)')
const quantity = sites.reduce((n, i) => n + i.sites.length, 0)
const revision = manifest.catalog.sha256.slice(0, 12)
const source = 'https://github.com/notinferred/icons/blob/main/'
const controls = 'key lock globe copy shield vault fingerprint terminal file-text database folder credit-card wifi eye link user'.split(' ')
const brands = 'github openai google claude figma vercel notion apple spotify discord reddit youtube instagram x slack bluesky twitch docker dropbox stripe netlify microsoft googlegemini'.split(' ')
const categories = new Map(taxonomy.categories.map(c => [c.id, c]))
const collections = { interface: 'Interface', development: 'Dev tools', websites: 'Everyday sites' }
const development = new Set()
const integrationTopics = ['alert-channels', 'monitoring', 'apis']
const channels = categories.get('alert-channels')
const featured = {
  all: [...integrationTopics, 'access', 'containers'],
  interface: ['access', 'forms', 'documents', 'navigation', 'devices', 'network', 'electronics', 'editing'],
  services: ['assistants', 'social', 'shopping', 'banking', 'productivity'],
  'dev-tools': [...integrationTopics, 'containers', 'source', 'languages']
}
const toolsFirst = 'linux windows firefox edge javascript bash powershell cplusplus java html5 css csharp safari kotlin'.split(' ')
const developersFirst = 'services/docker interface/container services/kubernetes services/github services/claude tools/linux services/vscode tools/javascript services/podman services/gitlab tools/bash services/postgresql services/redis services/vercel services/cloudflare services/azure'.split(' ')
for (const i of gallery) {
  i.search = searchText(i, taxonomy.keywords[keyOf(i)])
  i.categories = []
}
for (const c of categories.values()) {
  c.search = clean(c.name + ' ' + c.terms)
  for (const key of c.items) {
    byKey.get(key).categories.push(c)
    if (c.collection === 'development') development.add(key)
  }
}
const packs = { interface: 'Interface', ui: 'Additional controls', core: 'Core websites', extra: 'Extra websites', tools: 'Tools & platforms' }
$('#intro').textContent = format(ui.length) + ' interface icons, ' + tools.length + ' tools and ' + format(sites.length) + ' marks for ' + format(quantity) + ' websites.'
$('#revision').textContent = revision
$('#current-version').textContent = 'This page shows catalog ' + revision + '.'
$('#save-snapshot').download = 'icons-catalog-' + revision + '.json'

let category
let family = 'all'
let pack = 'all'
let selected = findEntry(location.hash.slice(1)) ?? byKey.get('interface/key')
const pageSize = 84
let toastTimer
const query = $('#search')
const results = $('#results')
const inspector = $('#inspect')
const mobileDialog = $('#mobile-preview')
const compareSize = sizePreview({ icon, label, copy })
$('#compare-size').onclick = () => compareSize(selected, 16)

function icon(i, size = 24) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('aria-hidden', 'true')
  svg.setAttribute('width', size)
  svg.setAttribute('height', size)
  const outline = drawingKind(i) === 'interface'
  svg.setAttribute('fill', outline ? 'none' : 'currentColor')
  if (outline) {
    svg.setAttribute('stroke', 'currentColor')
    svg.setAttribute('stroke-width', '1.6')
    svg.setAttribute('stroke-linecap', 'round')
    svg.setAttribute('stroke-linejoin', 'round')
  }
  for (const { d, fill } of splitInk(drawingAtSize(i, size), i.accent)) {
    const path = document.createElementNS(svg.namespaceURI, 'path')
    path.setAttribute('d', d)
    if (fill) path.setAttribute('fill', fill)
    svg.append(path)
  }
  return svg
}

function construction(meta, relation) {
  if (!relation) return
  const { parents, variants, attachment, sources, provides, usedBy, accepts } = relation
  const reference = (key, name) => link(name ?? label(byKey.get(key)), '#' + key)
  const row = (text, references) => {
    if (!references.length) return
    const line = make('p', text + ' ')
    for (const [index, a] of references.entries()) {
      if (index) line.append(' · ')
      line.append(a)
    }
    meta.append(line)
  }
  row('Variant of', parents.map(key => reference(key)))
  if (attachment) {
    const placement = attachment.position === 'inside' ? 'inside' : 'at the ' + attachment.position.replace('-', ' ')
    const line = make('p')
    line.append(reference(attachment.symbol), ' ' + placement)
    if (attachment.reason) line.append('. ' + attachment.reason)
    meta.append(line)
  }
  row('Reuses', sources.map(({ name, source }) => reference(source, name.replaceAll('-', ' '))))
  if (provides.length) meta.append(make('p', 'Shared parts · ' + provides.map(p => p.replaceAll('-', ' ')).join(', ')))
  for (const [name, ids] of [['Variants', variants], ['Shares geometry with', usedBy], ['Used as a symbol in', accepts]]) {
    if (!ids.length) continue
    const details = make('details', null, 'relations')
    const items = make('div')
    for (const key of ids) {
      const other = byKey.get(key)
      const a = reference(key, '')
      a.append(icon(other, 16), label(other))
      if (other.pack === 'ui') a.append(make('small', 'UI'))
      items.append(a)
    }
    details.append(make('summary', name + ' · ' + ids.length), items)
    meta.append(details)
  }
}

function enrich(i) {
  const meta = $('#meta')
  const names = make('p')
  for (const alias of i.sites ?? [i.id, ...i.aliases ?? []]) names.append(make('code', alias))
  meta.replaceChildren(names)
  const links = make('div', null, 'links')
  const pending = sourceOnly.includes(keyOf(i))
  const current = keyOf(i)
  const relation = relations.get(current)
  if (revised.includes(current)) meta.append(make('p', 'The current packages contain an earlier drawing. Download the SVG for this version.'))
  if (pending) meta.append(make('p', 'Available as an SVG. The current package downloads do not include this drawing yet.'))
  else links.append(link('Use in code', '/packages/?icon=' + keyOf(i)))
  links.append(link('Find lookalikes', '/compare/#' + current))
  if (i.pack === 'interface') {
    meta.append(make('p', '24 × 24 grid · 1.6 stroke · Round caps and joins'))
    links.append(link('Drawing guide', '/grid/#' + i.id), link('Design principles', '/principles/'))
  } else if (i.pack === 'ui') {
    meta.append(make('p', '24 × 24 grid · ' + (i.solid ? 'Expanded outline' : '1.6 stroke · Round caps and joins')))
    links.append(link('Drawing guide', '/grid/#' + current), link('Design principles', '/principles/'))
    if (sizeWarnings[current]) meta.append(make('p', 'Prefer 20 px at 1×. Check the detail at ' + sizeWarnings[current].join(' and ') + ' px.'))
  } else {
    if (i.drawing) meta.append(make('p', i.drawing))
    links.append(link('Reference', i.source))
    if (i.guidelines) links.append(link('Brand guide', i.guidelines))
    links.append(link('Credits', source + 'SOURCES.md'))
    const tool = i.pack === 'tools'
    const peer = (tool ? 'services/' : 'tools/') + i.id
    if (byKey.has(peer)) links.append(link(tool ? 'Website entry' : 'Tool entry', '#' + peer))
  }
  const name = i.pack === 'ui' ? i.id : i.pack === 'interface' ? additionalNames.get(i.id) : undefined
  if (name) {
    for (const variant of ['Regular', 'Bold', 'Editable']) {
      links.append(link(variant + ' SVG', 'ui/' + variant.toLowerCase() + '/' + name + '.svg', true))
    }
  }
  if (i.pack === 'ui') links.append(link('Drawing source', source + 'collections/ui/' + i.theme + '.json'))
  else if (!pending) links.append(link('SVG source', source + 'icons/' + keyOf(i) + '.svg'))
  if (i.small) {
    meta.append(make('p', 'Small version through ' + smallLimit + ' px. ' + i.smallReason))
    links.append(link('Small SVG', 'small/' + keyOf(i) + '.svg', true))
  }
  else if (sectionOf(i) !== 'interface') {
    const section = i.lettermark ? 'lettermarks' : i.pack === 'tools' ? 'tool-marks' : 'website-marks'
    links.append(link('Drawing rules', '/research/construction/#' + section))
  }
  if (i.categories.includes(channels)) {
    links.append(link('Alert channels ZIP', manifest.channels.path, true))
  }
  meta.append(links)
  const topics = make('div', null, 'topics')
  for (const c of i.categories) topics.append(categoryLink(c))
  meta.append(topics)
  construction(meta, relation)
  const related = make('div', null, 'related')
  const ids = new Set()
  // Start with the closest variants, then fill unused places from the topic.
  const add = key => {
    if (key && key !== current && ids.size < 5) ids.add(key)
  }
  if (relation) {
    add(relation.parents[0])
    add(relation.attachment?.symbol)
    relation.variants.forEach(add)
    if (relation.parents.length) relations.get(relation.parents[0]).variants.forEach(add)
    relation.sources.forEach(part => add(part.source))
  }
  for (const group of taxonomy.related ?? []) {
    if (group.includes(current)) group.forEach(add)
  }
  const primary = i.categories.find(c => c.collection === 'development') ?? i.categories[0]
  const others = primary.items.filter(key => key !== current)
  add(others.find(key => byKey.get(key).id === i.id))
  for (const prefix of ['interface/', 'ui/', 'services/', 'tools/']) {
    add(others.find(k => k.startsWith(prefix)))
  }
  others.forEach(add)
  for (const key of ids) {
    const other = byKey.get(key)
    const a = link('', '#' + key)
    a.setAttribute('aria-label', 'Related icon, ' + label(other))
    a.title = label(other)
    a.append(icon(other, 18))
    related.append(a)
  }
  if (ids.size) meta.append(make('p', 'Related icons', 'related-label'), related)
}

function select(i, updateHash = false, open = false) {
  if (!i) return
  selected = i
  const key = keyOf(i)
  if (updateHash) history.replaceState(null, '', '#' + key)
  for (const el of $$('.tile')) el.setAttribute('aria-pressed', String(el.dataset.key === key))
  $('#name').textContent = label(i)
  $('#kind').textContent = i.pack === 'ui' ? 'Interface icon · Additional controls' : i.pack === 'interface' ? 'Interface icon' : i.pack === 'tools' ? (i.lettermark ? 'Tool lettermark' : 'Tool or platform') :
    (i.lettermark ? 'Lettermark' : 'Website mark') + (i.pack === 'core' ? ' · Core' : ' · Extra')
  $('#zoom-name').textContent = label(i)
  $('#magnify').replaceChildren(icon(i, 192))
  $('#enlarged').replaceChildren(icon(i, 480))
  $('#samples').replaceChildren(...widths.filter(size => size !== 20 && size !== 48).map(size => {
    const example = make('button')
    example.setAttribute('aria-label', 'Inspect ' + size + ' px')
    example.onclick = () => compareSize(i, size)
    example.append(icon(i, size), make('span', size + ' px'))
    return example
  }))
  $('#download').href = 'icons/' + key + '.svg'
  $('#download').download = i.id + '.svg'
  enrich(i)
  inspector.scrollTop = 0
  // A deep link can arrive before WebKit dispatches the media query change.
  if (open && !mobileDialog.open && matchMedia(small.media).matches) {
    mobileDialog.append(inspector)
    mobileDialog.showModal()
    $('#name').focus({ preventScroll: true })
    mobileDialog.scrollTop = 0
  }
}
mobileDialog.addEventListener('close', () => {
  if (!mobileDialog.open) $('#dock').append(inspector)
})
small.addEventListener('change', () => { if (!small.matches && mobileDialog.open) mobileDialog.close() })

function matches(i, q) {
  if (category && !i.categories.includes(category)) return false
  if (family === 'dev-tools' ? !development.has(keyOf(i)) : family !== 'all' && sectionOf(i) !== family) return false
  if (pack !== 'all' && (pack === 'letters' ? !i.lettermark : i.pack !== pack)) return false
  return !q || i.search.includes(q) || (q.length >= 3 && i.categories.some(c => c.search.includes(q)))
}

function rank(i, q) {
  if (q) return searchRank(i, q)
  if (category) return category.items.indexOf(keyOf(i))
  if (family === 'dev-tools') {
    const pos = developersFirst.indexOf(keyOf(i))
    return pos === -1 ? developersFirst.length : pos
  }
  const order = sectionOf(i) === 'interface' ? controls : i.pack === 'tools' ? toolsFirst : brands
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
  b.append(icon(i, +results.dataset.size), make('span', name.split(' · ')[0]))
  b.addEventListener('click', () => select(i, true, true))
  return b
}
function group(title, kind, members, amount, sections) {
  if (!members.length) return
  const section = make('section')
  const head = make('div', null, 'section-head')
  const name = make('h2', title)
  name.id = 'heading-' + kind
  section.setAttribute('aria-labelledby', name.id)
  head.append(name, make('span', format(members.length)))
  if (family === 'all' && !category && members.length > amount) {
    const all = make('button', 'View all')
    all.setAttribute('aria-label', 'View all ' + title.toLowerCase())
    all.append(icon(byKey.get('interface/arrow-right'), 14))
    all.onclick = () => switchFamily(kind, true)
    head.append(all)
  }
  const grid = make('div', null, 'tiles')
  section.append(head, grid)
  if (sections) {
    grid.classList.add('sections')
    for (const { name, items } of sections) {
      const entries = members.filter(i => items.includes(keyOf(i)))
      if (!entries.length) continue
      const tiles = make('div', null, 'tiles')
      const caption = make('h3', name)
      caption.append(make('small', format(entries.length)))
      tiles.append(...entries.map(tile))
      grid.append(caption, tiles)
    }
    results.append(section)
    return
  }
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
  if (family !== 'all' || category || query.value.trim()) {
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
const categorySearch = $('#category-search')
const picker = $('#categories')
function categoryLink(c, detail = false) {
  const a = link('', '#category/' + c.id)
  a.append(icon(byKey.get('interface/' + c.icon), 15), make('span', c.name))
  if (detail) a.append(make('small', format(c.items.length)))
  a.onclick = event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    if (picker.open) picker.close()
    if ($('#packs').open) $('#packs').close()
    if (mobileDialog.open) mobileDialog.close()
    history.pushState(null, '', a.href)
    showCategory(c)
    $('#clear-category').focus({ preventScroll: true })
    $('.toolbar').scrollIntoView({ block: 'nearest' })
  }
  return a
}

function categoryList() {
  const q = clean(categorySearch.value)
  const list = $('#category-list')
  list.replaceChildren()
  for (const [id, name] of Object.entries({ integrations: 'Integrations', ...collections })) {
    const source = id === 'integrations' ? integrationTopics.map(key => categories.get(key)) :
      [...categories.values()].filter(c => c.collection === id && !integrationTopics.includes(c.id))
    const items = source.filter(c =>
      !q || c.search.includes(q) || c.items.some(key => byKey.get(key).search.includes(q)))
    if (!items.length) continue
    const group = make('div', null, 'category-grid')
    group.append(...items.map(c => categoryLink(c, true)))
    list.append(make('h3', name), group)
  }
  $('#no-categories').hidden = list.childElementCount > 0
}
categorySearch.oninput = categoryList

function showCategory(c) {
  query.value = ''
  family = 'all'
  pack = 'all'
  category = c
  $('#clear-category span').textContent = c.name
  $('#clear-category').setAttribute('aria-label', 'Clear category, ' + c.name)
  $('#category-download').textContent = c === channels ? 'Download all ' + channels.items.length + ' SVGs' : 'Download category ZIP'
  $('#category-download').href = manifest.categories[c.id].path
  $('#category-download').download = 'icons-' + c.id + '.zip'
  render()
  select(byKey.get(c.items[0]))
}

function render() {
  const q = clean(query.value)
  const exact = q.includes('.') && gallery.find(i => i.sites?.includes(q))
  const filtered = (exact ? [exact] : gallery).filter(i => matches(i, q))
    .sort((a, b) => rank(a, q) - rank(b, q) || a.name.localeCompare(b.name, 'en'))
  const overview = family === 'all' && !category && !q
  const columns = Math.max(3, Math.floor((results.clientWidth + 6) / (innerWidth <= 540 ? 81 : innerWidth <= 1040 ? 90 : 97)))
  results.replaceChildren()
  if (family === 'dev-tools') group('Dev tools', 'dev-tools', filtered, pageSize)
  else if (category) {
    const sections = q && filtered.length
      ? searchSections(category.sections, keyOf(filtered[0]), rank(filtered[0], q))
      : category.sections
    group(category.name, 'category', filtered, pageSize, sections)
  } else {
    const rows = [
      ['Interface', 'interface', 2],
      ['Websites', 'services', 4],
      ['Tools & platforms', 'tools', 2]
    ]
    if (q && filtered.length) {
      const first = sectionOf(filtered[0])
      rows.sort((a, b) => Number(b[1] === first) - Number(a[1] === first))
    }
    for (const [title, kind, count] of rows) {
      group(title, kind, filtered.filter(i => sectionOf(i) === kind), overview ? columns * count : pageSize)
    }
  }
  const first = filtered[0]
  if (first && (!filtered.includes(selected) || (q && rank(first, q) < rank(selected, q)))) select(first)
  $('#category-links').hidden = Boolean(category || q)
  $('#chosen-category').hidden = !category
  if (!category && !q) {
    const topics = (featured[family] ?? featured['dev-tools']).map(id => categoryLink(categories.get(id)))
    if (family === 'tools') topics.splice(0, topics.length, link('All developer tools →', '#dev-tools'))
    if (family === 'dev-tools') topics.push(link('Standalone marks →', '#tools'))
    $('#category-links').replaceChildren(...topics)
  }
  $('#empty').hidden = Boolean(filtered.length)
  $('#dock').hidden = !filtered.length
  $('#narrow').hidden = family !== 'services'
  $('#result-count').textContent = format(filtered.length) + (filtered.length === 1 ? ' match' : ' matches')
  press('family', category ? '' : family === 'tools' ? 'dev-tools' : family)
  press('pack', pack)
}

function switchFamily(value, scroll = false, update = true) {
  family = value
  category = undefined
  pack = 'all'
  if (update) history.replaceState(null, '', family === 'all' ? location.pathname : '#' + family)
  render()
  if (scroll) {
    $('.toolbar').scrollIntoView({ block: 'start' })
    $('[data-family="' + (family === 'tools' ? 'dev-tools' : family) + '"]').focus({ preventScroll: true })
  }
}
$('#clear-category').onclick = () => { switchFamily('all'); $('#browse-categories').focus() }
for (const el of $$('button[data-family]')) el.onclick = () => switchFamily(el.dataset.family)
for (const el of $$('button[data-pack]')) el.onclick = () => { pack = el.dataset.pack; render() }
for (const el of $$('button[data-size]')) el.onclick = () => {
  results.dataset.size = el.dataset.size
  for (const tile of $$('.tile')) {
    const item = byKey.get(tile.dataset.key)
    tile.querySelector('svg').replaceWith(icon(item, +el.dataset.size))
  }
  press('size', el.dataset.size)
}
query.oninput = () => {
  if (location.hash.startsWith('#search/')) history.replaceState(null, '', location.pathname)
  render()
}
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
$('#copy').onclick = () => copy(toSvg(drawingKind(selected), selected.d, selected.accent), 'SVG copied')
$('#permalink').onclick = () => copy(location.origin + location.pathname + '#' + keyOf(selected), 'Link copied')
function openDialog(id) {
  const target = document.getElementById(id)
  if (target.id === 'changes') showRemembered()
  if (target === picker) {
    categorySearch.value = ''
    categoryList()
  }
  target.showModal()
}
for (const b of $$('[data-open]')) b.onclick = () => openDialog(b.dataset.open)
for (const dialog of [$('#changes'), $('#packs'), picker]) {
  dialog.addEventListener('close', () => {
    if (location.hash !== '#' + dialog.id) return
    history.replaceState(null, '', location.pathname)
    // A bookmarked dialog has no opener for the browser to restore.
    const controls = $$('[data-open="' + dialog.id + '"]:not(footer *)')
    const opener = controls.find(button => button.checkVisibility()) ?? $('.site-menu > summary')
    opener.focus()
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
$('#ui-downloads').append('Complete UI packs · ' + manifest.ui.styles.standard.icons + ' names · ')
for (const [style, archive] of Object.entries(manifest.ui.styles)) {
  if (style !== 'standard') $('#ui-downloads').append(' · ')
  $('#ui-downloads').append(link(style[0].toUpperCase() + style.slice(1), archive.path, true))
}
$('#channel-download').append(categoryLink(channels), ' · ', link('All ' + channels.items.length + ' SVGs', manifest.channels.path, true))
$('#small-download').append(manifest.small.icons + ' optional small versions through ' + smallLimit + ' px. ',
  link('SVG ZIP', manifest.small.archive.path, true), ' · ', link('JSON', manifest.small.path, true))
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

const storageKey = 'icons.version.1'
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
  for (const el of $$('[data-open="changes"]:not(#revision), .site-menu > summary')) {
    const name = el.matches('summary') ? 'Menu' : 'Changes'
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
  for (const change of edits) {
    const item = byKey.get(change.key)
    const previous = before?.get(change.key)
    const visible = change.changes.filter(kind => {
      if (!previous?.d || !item || (kind !== 'redrawn' && kind !== 'small version')) return true
      const size = kind === 'redrawn' ? 56 : 16
      return !sameInk(icon(previous, size), icon(item, size))
    })
    if (!visible.length) continue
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
    row.append(make('span', visible.join(', ')))
    if (previous && item && change.changes.includes('renamed')) {
      row.append(make('small', previous.name + ' → ' + item.name))
    }
    if (previous && item && change.changes.includes('moved')) {
      row.append(make('small', packs[previous.pack] + ' → ' + packs[item.pack]))
    }
    if (previous?.d && item && visible.some(c => c === 'redrawn' || c === 'small version')) {
      const compact = !visible.includes('redrawn')
      const pair = make('div', null, 'pair')
      for (const [entry, title] of [[previous, 'Before'], [item, 'Now']]) {
        const figure = make('figure')
        const art = icon(entry, compact ? 16 : 56)
        art.setAttribute('width', 56)
        art.setAttribute('height', 56)
        figure.append(art, make('figcaption', compact ? title + ' · small' : title))
        pair.append(figure)
      }
      row.append(pair)
    }
    if (change.added?.length) row.append(make('small', 'Added ' + change.added.join(', ')))
    if (change.removed?.length) row.append(make('small', 'Removed ' + change.removed.join(', ')))
    list.append(row)
  }
  const count = list.childElementCount
  summary.textContent = count ? format(count) + (count === 1 ? ' changed entry' : ' changed entries') : 'No drawing, name, pack or alias changes.'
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
  switchFamily(sectionOf(i))
  select(i, true, true)
  query.scrollIntoView({ block: 'nearest' })
}
function followLink(initial = false) {
  const hash = location.hash.slice(1)
  for (const dialog of $$('dialog[open]')) dialog.close()
  const proof = hash.match(/^size\/(.+)\/(\d+)$/)
  if (proof && findEntry(proof[1]) && widths.includes(+proof[2])) {
    const entry = findEntry(proof[1])
    select(entry, false, true)
    compareSize(entry, +proof[2])
    return
  }
  if (hash.startsWith('search/')) {
    try { query.value = decodeURIComponent(hash.slice(7)).slice(0, 120) } catch { query.value = '' }
    switchFamily('all', false, false)
    return
  }
  const item = findEntry(hash)
  if (item) {
    if (keyOf(item) !== hash) history.replaceState(null, '', '#' + keyOf(item))
    if (initial) select(item, false, true)
    else reveal(item)
    return
  }
  if (initial) select(selected)
  if (['changes', 'packs', 'categories'].includes(hash)) { openDialog(hash); return }
  const c = ['integrations', 'alert-channels'].includes(hash) ? channels :
    hash.startsWith('category/') && categories.get(hash.slice(9))
  if (c) { showCategory(c); return }
  query.value = ''
  if (['interface', 'services', 'tools', 'dev-tools'].includes(hash)) switchFamily(hash, false, false)
  else if (!initial) switchFamily('all', false, false)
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
