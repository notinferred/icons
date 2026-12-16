import { zip } from './zip.mjs'
import { readSvg } from '../lib/drawing.mjs'

const labels = {
  apricot: ['Apricot', 'Small illustration details'],
  'apricot-tint': ['Apricot tint', 'Secondary shapes'],
  paper: ['Paper', 'Editorial backgrounds'],
  accent: ['Blue', 'Primary action and wordmark stop'],
  'accent-text': ['Link', 'Links and search matches'],
  selection: ['Selection', 'Selected row on a dark ground'],
  window: ['Window', 'Base beneath the panes'],
  page: ['Page', 'Website and document ground'],
  surface: ['Surface', 'Menus, sheets and cards'],
  ink: ['Ink', 'Primary text and values'],
  secondary: ['Secondary', 'Field names and rows'],
  muted: ['Muted', 'Captions and resting icons'],
  dim: ['Dim', 'Disabled controls only in these examples'],
  agent: ['Agent', 'Agent activity and access'],
  success: ['Success', 'Completed actions'],
  warning: ['Warning', 'Missing or expiring values'],
  danger: ['Danger', 'Errors, denial and ending access']
}

function swatches(palette) {
  return Object.entries(palette).map(([name, value]) => {
    const [title, purpose] = labels[name]
    return '<button type="button" class="chip" data-copy="' + value + '" aria-label="Copy ' + title + ' ' + value + '">' +
      '<svg aria-hidden="true" width="100%" height="60"><rect width="100%" height="100%" fill="' + value + '"/></svg>' +
      '<strong>' + title + '</strong><code>' + value + '</code><span>' + purpose + '</span></button>'
  }).join('\n')
}

function declarations(values, indent = '') {
  return Object.entries(values).map(([name, value]) => indent + '  --keypaste-' + name + ': ' + value + ';\n').join('')
}

export function brand(read, files) {
  const entries = new Map()
  function asset(name, data) {
    entries.set(name, data)
    files.set('brand/' + name, data)
  }
  for (const file of ['README.md', 'iris.svg', 'app-icon.svg', 'wordmark.svg', 'colors.json']) {
    asset(file, read('brand/' + file))
  }
  const { dark, highContrast, artwork } = JSON.parse(entries.get('colors.json'))
  asset('iris-dark.svg', entries.get('iris.svg').toString().replace('currentColor', dark.window))
  asset('wordmark-dark.svg', entries.get('wordmark.svg').toString().replace(dark.ink, dark.window))
  asset('colors.css', ':root {\n' + declarations({ ...dark, ...artwork }) +
    '}\n@media (prefers-contrast: more) {\n  :root {\n' + declarations(highContrast, '  ') + '  }\n}\n')
  for (const file of ['gantari-v2.woff2', 'jetbrains-mono.woff2']) entries.set(file, read('preview/' + file))
  for (const file of ['LICENSE', 'licenses/gantari-OFL.txt', 'licenses/jetbrains-mono-OFL.txt']) entries.set(file, read(file))
  files.set('brand-states.css', '#palette[data-mode="dark"] {\n' + declarations(dark) +
    '}\n#palette[data-mode="high"] {\n' + declarations(highContrast) + '}\n')
  files.set('keypaste-brand.zip', zip(entries))
  files.set('brand/index.html', read('preview/brand.html').toString()
    .replace('<!-- key illustration -->', '<path d="' + readSvg('interface', read('icons/interface/key.svg').toString()) + '"/>')
    .replace('<!-- artwork -->', swatches(artwork))
    .replace('<!-- swatches -->', swatches(dark))
    .replace('<!-- contrast -->', swatches({ ...dark, ...highContrast })))
  for (const file of ['brand.css', 'brand.js']) files.set(file, read('preview/' + file))
}
