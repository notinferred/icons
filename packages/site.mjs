import { readdirSync } from 'node:fs'
import { keyOf } from '../lib/changes.mjs'
import { toSvg, readSvg } from '../lib/drawing.mjs'
import { packages, pascal, read } from './catalog.mjs'
import { guide } from './guides.mjs'
import { addDownloads } from './archives.mjs'

const escape = input => input.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const size = bytes => bytes >= 1000000 ? (bytes / 1000000).toFixed(1) + ' MB' : Math.ceil(bytes / 1000) + ' KB'
function labChooser() {
  const names = readdirSync(new URL('./lab/', import.meta.url)).sort()
  const buttons = names.map(filename => {
    const d = readSvg('interface', read('packages/lab/' + filename).toString())
    const name = pascal(filename.slice(0, -4))
    const label = name.replace(/([a-z])([A-Z])/g, '$1 $2')
    const svg = toSvg('interface', d).replace('<svg ', '<svg aria-hidden="true" width="32" height="32" ')
    return `<button data-lab="${name}" aria-pressed="${name === 'ScanCheck'}">${svg}${label}</button>`
  })
  return `<div class="lab-row" role="group" aria-label="Experimental icons">${buttons.join('')}</div>`
}

const collections = [
  ['Web', ['web']], ['Frameworks', packages.slice(1, 11).map(p => p.id)],
  ['Assets and data', ['data', 'static', 'lab']],
  ['Developer tools', packages.filter(p => p.tooling).map(p => p.id)]
]
const archiveNames = {
  icons: ['Interface SVGs', 'Core icons, aliases and sprite'],
  'icons-font': ['Icon font', 'WOFF2, WOFF, TTF and CSS'],
  'icons-packages': ['Main packages and tools', (packages.length - 1) + ' tarballs, excluding Lab']
}

export async function packageSite(files, { gallery, packs }, deploy = false) {
  const { current, url } = await addDownloads(files, deploy)
  const icons = packs.find(p => p.kind === 'interface').icons
  // The preview ends at U+E1FF. Additional UI drawings have no font assignments.
  const points = JSON.parse(read('packages/font/codepoints.json'))
  // These names already ship, but their SVGs have changed since the tagged preview.
  const revised = current.versions.core === '0.1.0-next.1' ? [
    'interface/folder-heart', 'interface/keyhole', 'interface/lock-keyhole', 'interface/signal',
    'interface/vault-backup', 'interface/vault',
    'services/amazon', 'services/auth0', 'services/bitbucket', 'services/datadog', 'services/epicgames',
    'services/grafana', 'services/keypaste', 'services/mailchimp', 'services/okta', 'services/postgresql',
    'services/signal', 'services/slack'
  ] : []
  const previewAnimals = new Set('cat butterfly turtle hippo worm dog horse spider cow frog otter'.split(' '))
  const sourceOnly = current.versions.core === '0.1.0-next.1' ? gallery.filter(i => {
    if (i.pack === 'interface') return parseInt(points[i.id], 16) > 0xe1ff
    return i.pack === 'ui' && i.theme === 'animals' && !previewAnimals.has(i.id)
  }).map(keyOf) : []
  const icon = id => toSvg('interface', icons[id]).replace('<svg ', '<svg aria-hidden="true" width="16" height="16" ')
  const byId = new Map(packages.map(p => [p.id, p]))
  const controls = collections.map(([label, ids]) => {
    const links = ids.map(id => `<a href="#${id}" data-package="${id}">${byId.get(id).label}${icon('chevron-right')}</a>`)
    return `<h3>${label}</h3>\n${links.join('\n')}`
  }).join('\n')
  const block = (label, kind, value) => `<div class="sample ${kind}">
    <div class="sample-title"><span>${label}</span>
      <button type="button" data-copy="${kind}" aria-label="Copy ${kind}">${icon('copy')}<span>Copy</span></button>
    </div>
    <pre tabindex="0"><code>${escape(value)}</code></pre>
  </div>`
  const examples = {}
  const panels = packages.map(p => {
    const item = current.packages.find(i => i.id === p.id)
    if (item?.file !== p.file) throw Error('Update the package download manifest for ' + p.name)
    const { name, install, code, note, lang } = guide(p, packages)
    examples[p.id] = { name, id: p.id, label: p.label, install, tooling: p.tooling }
    const peers = Object.entries(p.peers).map(([name, version]) => name + ' ' + version).join(', ')
    const display = { js: 'JavaScript', ts: 'TypeScript', tsx: 'TSX', vue: 'Vue', astro: 'Astro', svelte: 'Svelte' }
    return `<article data-panel="${p.id}" aria-label="${p.label}"><noscript><span id="${p.id}"></span></noscript>
      <div class="package-head">
        <div><h2>${name}</h2><p>${p.description}</p></div>
        <a class="button tarball" href="${url(p.file)}" download>${icon('download')} .tgz · ${size(item.bytes)}</a>
      </div>
      <div class="requires"><span>${p.version}</span>${peers ? 'Requires ' + escape(peers) : 'No peer dependencies'}</div>
      ${block('Install', 'command', install)}
      ${p.id === 'lab' ? labChooser() : ''}
      <div class="chosen"><span>Example</span>${p.tooling ? 'Custom SVG' : p.id === 'lab' ? '<b data-name>ScanCheck</b>' : '<a href="/#interface/key" data-example>Key</a>'}</div>
      ${block(display[lang], 'example', code)}
      <p class="note">${escape(note)}</p>
      <p class="mark-note" hidden>The command also installs the data package for this mark. Pass <code>monochrome</code> to use a single color.</p>
    </article>`
  }).join('\n')
  const archives = current.archives.map(({ kind, file, bytes }) => {
    const [name, info] = archiveNames[kind]
    return `<a href="${url(file)}" download><div><h3>${name}</h3><p>${info}</p></div>
      <span>${size(bytes)} ${icon('download')}</span></a>`
  }).join('')
  const names = Object.fromEntries(gallery.map(i => [keyOf(i), i.pack === 'interface'
    ? i.name[0].toUpperCase() + i.name.slice(1) : i.name]))
  const template = read('preview/packages.html').toString()
  const data = JSON.stringify({ names, examples, sourceOnly, revised }).replaceAll('<', '\\u003c')
  const values = { choices: controls, arrow: icon('chevron-down'), packages: panels, archives, examples: data }
  files.set('packages/index.html', template.replace(/<!-- (\w+) -->/g, (_, key) => values[key]))
  files.set('packages.css', read('preview/packages.css'))
  files.set('packages.js', read('preview/packages.js'))
  files.set('lib/examples.mjs', read('packages/examples.mjs'))
  return { sourceOnly, revised }
}
