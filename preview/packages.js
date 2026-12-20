import { example } from './lib/examples.mjs'

const $ = selector => document.querySelector(selector)
const $$ = selector => Array.from(document.querySelectorAll(selector))
const { names, examples, sourceOnly, revised } = JSON.parse($('#examples').textContent)
$('#examples').remove()
const query = new URLSearchParams(location.search)
const requested = query.get('icon')
const pending = sourceOnly.includes(requested)
const key = !pending && Object.hasOwn(names, requested) ? requested : 'interface/key'
const [family, id] = key.split('/')
const item = { family, id, name: names[key] }
const mark = family === 'services' || family === 'tools'
const picker = $('#picker')
const panels = $$('[data-panel]')
const choices = $$('[data-package]')
const message = $('#message')
let active

// Keep the labels, sample and copy action usable if images are unavailable.
async function preview() {
  const response = await fetch('/icons/' + key + '.svg')
  if (!response.ok) return
  const doc = new DOMParser().parseFromString(await response.text(), 'image/svg+xml')
  if (doc.documentElement.localName !== 'svg') return
  const ns = 'http://www.w3.org/2000/svg'
  const element = document.createElementNS(ns, 'svg')
  element.setAttribute('aria-hidden', 'true')
  for (const attr of ['viewBox', 'fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin']) {
    if (doc.documentElement.hasAttribute(attr)) element.setAttribute(attr, doc.documentElement.getAttribute(attr))
  }
  for (const path of doc.querySelectorAll('path')) {
    const child = document.createElementNS(ns, 'path')
    child.setAttribute('d', path.getAttribute('d'))
    if (path.hasAttribute('fill')) child.setAttribute('fill', path.getAttribute('fill'))
    element.append(child)
  }
  for (const a of $$('[data-example]')) a.prepend(element.cloneNode(true))
}

function highlight(code, source) {
  const tokens = source.split(/('[^'\n]*'|"[^"\n]*"|\b(?:import|export|from|function|class|const|let|return|await|new)\b|<\/?[a-zA-Z][a-zA-Z0-9-]*)/g)
  code.replaceChildren(...tokens.map((token, index) => {
    if (index % 2 === 0) return token
    const span = document.createElement('span')
    span.className = token.startsWith('<') ? 'tag' : /^['"]/.test(token) ? 'string' : 'keyword'
    span.textContent = token
    return span
  }))
}

function show() {
  const fragment = location.hash.slice(1)
  const current = Object.hasOwn(examples, fragment) ? fragment : active ?? 'web'
  active = current
  const pkg = examples[current]
  const withData = mark && !pkg.tooling && !['lab', 'data', 'static'].includes(current)
  picker.querySelector('b').textContent = pkg.label
  picker.setAttribute('aria-expanded', 'false')
  document.title = pkg.label + ' package · Icons'
  for (const a of choices) {
    if (a.dataset.package === current) a.setAttribute('aria-current', 'page')
    else a.removeAttribute('aria-current')
    const link = new URL(location.href)
    link.hash = a.dataset.package
    a.href = link.href
  }
  for (const panel of panels) {
    panel.hidden = panel.dataset.panel !== current
    if (panel.hidden) continue
    const command = pkg.install + (withData ? ' ' + examples.data.install.slice('npm install '.length) : '')
    panel.querySelector('.command code').textContent = command
    highlight(panel.querySelector('.example code'), example(pkg, item))
    panel.querySelector('.mark-note').hidden = !withData
  }
  message.classList.remove('quiet')
  message.textContent = pending
    ? 'This drawing is available as an SVG. The current packages lack it, so these examples use Key.'
    : revised.includes(requested) ? 'This package still contains the earlier drawing. Download the SVG for the latest version.'
    : requested && requested !== key ? 'That drawing is unavailable. The examples below use Key.' : ''
  if (fragment === 'archives') $('#archives').scrollIntoView()
}

for (const button of $$('[data-lab]')) {
  button.addEventListener('click', () => {
    for (const b of $$('[data-lab]')) b.setAttribute('aria-pressed', String(b === button))
    const draft = button.dataset.lab
    examples.lab.draft = draft
    examples.lab.title = button.textContent.trim()
    $('[data-name]').textContent = draft
    show()
  })
}

function closePicker() {
  if (picker.getAttribute('aria-expanded') === 'true') {
    picker.setAttribute('aria-expanded', 'false')
    picker.focus()
  }
}

picker.addEventListener('click', event => {
  const open = picker.getAttribute('aria-expanded') !== 'true'
  picker.setAttribute('aria-expanded', String(open))
  if (open && event.detail === 0) $('.chooser [aria-current]').focus()
})
for (const a of choices) a.addEventListener('click', closePicker)
picker.parentElement.addEventListener('keydown', event => {
  if (event.key === 'Escape') return closePicker()
  if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return
  const index = choices.indexOf(event.target)
  const next = { ArrowDown: index + 1, ArrowUp: index < 0 ? -1 : index - 1, Home: 0, End: -1 }
  if (!Object.hasOwn(next, event.key)) return
  event.preventDefault()
  if (event.target === picker) picker.setAttribute('aria-expanded', 'true')
  choices[(next[event.key] + choices.length) % choices.length].focus()
})
matchMedia('(max-width: 820px)').addEventListener('change', () => picker.setAttribute('aria-expanded', 'false'))
window.addEventListener('hashchange', show)
for (const button of $$('[data-copy]')) {
  const code = button.closest('.sample').querySelector('code')
  const status = button.querySelector('span')
  let timer
  button.addEventListener('click', async () => {
    clearTimeout(timer)
    try {
      await navigator.clipboard.writeText(code.textContent)
      status.textContent = 'Copied'
      message.textContent = button.dataset.copy === 'command' ? 'Install command copied' : 'Code copied'
      message.classList.add('quiet')
    } catch {
      const range = document.createRange()
      range.selectNodeContents(code)
      const selection = getSelection()
      selection.removeAllRanges()
      selection.addRange(range)
      status.textContent = 'Selected'
      message.classList.remove('quiet')
      message.textContent = 'Text selected. Press ⌘C or Ctrl+C to copy.'
    }
    timer = setTimeout(() => {
      status.textContent = 'Copy'
      message.textContent = ''
      message.classList.remove('quiet')
    }, 2600)
  })
}

for (const chosen of $$('[data-example]')) {
  chosen.textContent = item.name
  chosen.href = '/#' + key
}
show()
document.body.classList.add('ready')
preview().catch(() => {})
