import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { smallLimit, toSvg } from '../lib/drawing.mjs'
import { collectInterface, compile, iconKey, family, sha256 } from './packs.mjs'
import { relationships } from '../lib/relationships.mjs'
import { drawingKind } from '../lib/changes.mjs'
import { collectLibrary } from '../collections/library.mjs'
import { packageSite } from '../packages/site.mjs'
import { uiDownloads } from '../collections/downloads.mjs'
import { zip } from './zip.mjs'
import { projectLogos } from './logos.mjs'
import { navigation } from './navigation.mjs'
import { siteData } from './site-answers.mjs'
import { gridReport } from './grid-report.mjs'
import { template } from './grid.mjs'
import { guide, guideIndex, research, construction, motion } from './guide.mjs'

const root = new URL('../', import.meta.url)
const read = path => readFileSync(new URL(path, root))
const json = value => JSON.stringify(value).replaceAll('<', '\\u003c')
const interfaceOnly = process.argv[2] === '--interface'
const deploy = process.argv[2] === '--site'
if (process.argv.length > (interfaceOnly || deploy ? 3 : 2)) {
  throw Error('Usage: node scripts/build.mjs [--interface | --site]')
}

const library = interfaceOnly ? collectInterface() : collectLibrary()
const { gallery, packs, categories } = library
const { manifest, files } = compile(packs, gallery)
const archives = {}

function addCredits(entries, marks) {
  entries.set('LICENSE', read('LICENSE'))
  if (!marks) return
  entries.set('SOURCES.md', read('SOURCES.md'))
  for (const name of ['simple-icons.md', 'simple-icons-disclaimer.md', 'lobe-icons.txt', 'apache-2.0.txt',
    'gantari-OFL.txt', 'hepta-slab-OFL.txt', 'tool-notices.txt', 'Unlicense.txt']) {
    entries.set('licenses/' + name, read('licenses/' + name))
  }
}

for (const { kind } of packs) {
  const entries = new Map()
  const members = gallery.filter(i => i.pack === kind)
  for (const i of members) {
    const file = 'icons/' + iconKey(i) + '.svg'
    const svg = toSvg(drawingKind(i), i.d, i.accent)
    entries.set(i.id + '.svg', svg)
    files.set(file, svg)
  }
  addCredits(entries, !['ui', 'interface'].includes(kind))
  if (kind === 'interface') entries.set('aliases.json', read('interface-aliases.json'))
  else if (kind === 'ui') {
    entries.set('SOURCES.md', read('collections/README.md'))
    entries.set('aliases.json', json(packs.find(p => p.kind === 'ui').aliases) + '\n')
  } else {
    const metadata = members.map(({ d, small, smallReason, ...record }) => record)
    entries.set(family(members[0]) + '.json', JSON.stringify(metadata, null, 2) + '\n')
  }
  const archive = zip(entries)
  const name = 'icons-' + kind + '.zip'
  files.set(name, archive)
  archives[kind] = { path: name, bytes: archive.length, sha256: sha256(archive) }
}

if (!interfaceOnly) {
  uiDownloads(files, manifest, library, read)
  const small = { version: 1, maxSize: smallLimit, icons: {} }
  const drawings = new Map()
  for (const item of gallery.filter(i => i.small)) {
    const key = iconKey(item)
    const svg = toSvg(family(item), item.small)
    small.icons[key] = item.small
    drawings.set(key + '.svg', svg)
    files.set('small/' + key + '.svg', svg)
  }
  addCredits(drawings, true)
  drawings.set('notes.json', read('small/notes.json'))
  const data = Buffer.from(json(small) + '\n')
  const archive = zip(drawings)
  files.set('small.json', data)
  files.set('icons-small.zip', archive)
  manifest.small = {
    icons: Object.keys(small.icons).length, maxSize: smallLimit,
    path: 'small.json', bytes: data.length, sha256: sha256(data),
    archive: { path: 'icons-small.zip', bytes: archive.length, sha256: sha256(archive) }
  }
  const index = json(categories) + '\n'
  files.set('taxonomy.json', index)
  manifest.taxonomy = { path: 'taxonomy.json', bytes: Buffer.byteLength(index), sha256: sha256(index) }
  const byKey = new Map(gallery.map(i => [iconKey(i), i]))
  manifest.categories = {}
  for (const { id, name, items, sections } of categories.categories) {
    const entries = new Map()
    const metadata = []
    for (const key of items) {
      const { d, small, smallReason, ...record } = byKey.get(key)
      metadata.push({ key, ...record })
      entries.set(key + '.svg', files.get('icons/' + key + '.svg'))
    }
    entries.set('category.json', JSON.stringify({ id, name, sections, items: metadata }, null, 2) + '\n')
    addCredits(entries, metadata.some(i => i.pack !== 'interface'))
    const path = 'categories/' + id + '.zip'
    const archive = zip(entries)
    files.set(path, archive)
    manifest.categories[id] = { path, bytes: archive.length, sha256: sha256(archive) }
  }
  // Keep the original download URL and its compact files. Both downloads
  // follow the same reviewed provider list, independent of search terms.
  const channels = new Map()
  const selection = []
  for (const key of categories.categories.find(c => c.id === 'alert-channels').items) {
    const { d, small, ...record } = byKey.get(key)
    selection.push({ key, ...record })
    channels.set(key + '.svg', files.get('icons/' + key + '.svg'))
    if (small) channels.set('small/' + key + '.svg', files.get('small/' + key + '.svg'))
  }
  channels.set('channels.json', JSON.stringify({ smallLimit, items: selection }, null, 2) + '\n')
  addCredits(channels, true)
  const dataZip = zip(channels)
  const channelPath = 'icons-alert-channels.zip'
  files.set(channelPath, dataZip)
  manifest.channels = { path: channelPath, icons: selection.length, bytes: dataZip.length, sha256: sha256(dataZip) }
}
const grid = !interfaceOnly && gridReport(library)
if (grid) {
  for (const [name, path, object] of [
    ['shapes', 'shapes.json', grid.index],
    ['grid', 'grid/checks.json', { version: 1, descriptions: grid.fit.descriptions, checks: grid.checks }]
  ]) {
    const content = json(object) + '\n'
    files.set(path, content)
    manifest[name] = { path, bytes: Buffer.byteLength(content), sha256: sha256(content) }
  }
}
manifest.archives = archives
files.set('manifest.json', JSON.stringify(manifest, null, 2) + '\n')

if (!interfaceOnly) {
  const { sourceOnly, revised } = await packageSite(files, library, deploy)
  const ui = packs[0].icons
  for (const [alias, id] of Object.entries(packs[0].aliases)) {
    files.set('icons/interface/' + alias + '.svg', files.get('icons/interface/' + id + '.svg'))
  }
  const redirects = JSON.parse(read('service-aliases.json'))
  for (const [old, id] of Object.entries(redirects)) {
    const name = 'icons/services/' + old + '.svg'
    const target = files.get('icons/services/' + id + '.svg')
    if (!/^[a-z][a-z0-9-]*$/.test(old) || files.has(name) || !target) throw Error('Invalid website alias ' + old)
    files.set(name, target)
  }
  // Existing direct links still resolve after retiring the alternate face.
  // Keep it out of the compact catalog so renderers use one outline at any size.
  files.set('small/tools/grunt.svg', files.get('icons/tools/grunt.svg'))
  const sizeWarnings = Object.fromEntries(Object.entries(grid.checks)
    .filter(([, check]) => check.sizes.length).map(([key, check]) => [key, check.sizes]))
  const html = read('preview/index.html').toString()
    .replace(/<!-- icon ([a-z-]+) -->/g, (_, id) => toSvg('interface', ui[id])
      .replace('<svg ', '<svg aria-hidden="true" width="16" height="16" '))
    .replace('<!-- catalog -->', () => json({ gallery, manifest, shapes: grid.index, sizeWarnings, taxonomy: categories, redirects, sourceOnly, revised, uiAliases: packs.find(p => p.kind === 'ui').aliases }))
  files.set('index.html', html)
  const familyLinks = relationships(grid.index)
  const comparison = gallery.map(({ id, pack, name, d, solid, small, accent, sites, aliases }) => {
    const key = iconKey({ id, pack })
    const parents = familyLinks.get(key)?.parents
    return { id, pack, name, d, solid, small, accent, sites, aliases, base: parents && (parents.at(-1) ?? key) }
  })
  files.set('compare/index.html', read('preview/compare.html').toString()
    .replace('<!-- comparison -->', () => json(comparison)))
  files.set('guides/index.html', guideIndex(read('preview/guides.html').toString(), gallery))
  const article = read('preview/principles.html').toString()
  files.set('icons-grid.svg', template())
  files.set('grid/index.html', read('preview/grid.html').toString()
    .replace('<!-- drawing-guides -->', () => json({ ...grid.fit, shapes: grid.index })))
  files.set('principles/index.html', guide(article, read('PRINCIPLES.md').toString(), gallery))
  files.set('motion/index.html', motion(article, read('research/motion.md').toString(), gallery))
  files.set('research/index.html', research(article, read('research/README.md').toString(), gallery))
  files.set('research/construction/index.html', construction(article, read('research/construction.md').toString(), gallery))
  for (const file of ['spacing.csv', 'coverage.csv', 'actions.csv', 'tools.csv', 'baseline.json', 'review.json', 'weights.json', 'ui-sizes.json']) {
    files.set('research/' + file, read('research/' + file))
  }
  projectLogos(read, files)
  navigation(files, read)
  files.set('guide.css', read('preview/guide.css'))
  for (const file of ['style.css', 'grid.css', 'grid.js', 'compare.css', 'compare.js', 'compare-worker.js',
    'compare-pixels.js', 'viewer.js', 'names.js', 'sizes.js', 'gantari-v2.woff2', 'jetbrains-mono.woff2',
    '_headers', '404.html']) files.set(file, read('preview/' + file))
  for (const file of ['lib/drawing.mjs', 'lib/parts.mjs', 'lib/changes.mjs', 'lib/relationships.mjs', 'lib/similarity.mjs',
    'SOURCES.md', 'LICENSE', 'PRINCIPLES.md',
    'services.json', 'identity/notinferred.svg', 'identity/notinferred-reverse.svg',
    'identity/symbol.svg', 'identity/symbol-reverse.svg', 'identity/favicon.svg']) files.set(file, read(file))

  // Published downloads keep their former URLs. New links and the manifest use the library name.
  for (const file of ['interface.zip', 'core.zip', 'extra.zip', 'tools.zip', 'small.zip', 'alert-channels.zip', 'grid.svg']) {
    files.set('keypaste-' + file, files.get('icons-' + file))
  }
}

const dist = new URL(interfaceOnly ? 'dist-interface/' : 'dist/', root)
rmSync(dist, { recursive: true, force: true })
for (const [name, data] of files) {
  const file = new URL(name, dist)
  mkdirSync(new URL('./', file), { recursive: true })
  writeFileSync(file, data)
}
if (!interfaceOnly) {
  // Read by the Worker, which is not a public file.
  const worker = new URL('dist-worker/', root)
  mkdirSync(worker, { recursive: true })
  writeFileSync(new URL('sites.json', worker), JSON.stringify(siteData(packs)) + '\n')
  cpSync(new URL('licenses', root), new URL('licenses', dist), { recursive: true })
}
console.table(manifest.files, ['icons', 'bytes', 'gzipBytes'])
console.log('Catalog ' + manifest.catalog.sha256.slice(0, 12) + ' in ' + (interfaceOnly ? 'dist-interface/' : 'dist/'))
