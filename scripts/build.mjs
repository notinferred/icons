import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { toSvg } from '../lib/drawing.mjs'
import { collect, collectInterface, compile, iconKey, family, sha256 } from './packs.mjs'
import { zip } from './zip.mjs'
import { brand } from './brand.mjs'
import { guide } from './guide.mjs'

const root = new URL('../', import.meta.url)
const read = path => readFileSync(new URL(path, root))
const json = value => JSON.stringify(value).replaceAll('<', '\\u003c')
const interfaceOnly = process.argv[2] === '--interface'
if (process.argv.length > (interfaceOnly ? 3 : 2)) throw Error('Usage: node scripts/build.mjs [--interface]')

const { gallery, packs } = interfaceOnly ? collectInterface() : collect()
const { manifest, files } = compile(packs, gallery)
const archives = {}
for (const { kind } of packs) {
  const entries = new Map()
  const members = gallery.filter(i => i.pack === kind)
  for (const i of members) {
    const file = 'icons/' + iconKey(i) + '.svg'
    const svg = toSvg(family(i), i.d)
    entries.set(i.id + '.svg', svg)
    files.set(file, svg)
  }
  entries.set('LICENSE', read('LICENSE'))
  if (kind === 'interface') {
    entries.set('aliases.json', read('interface-aliases.json'))
  } else {
    entries.set('SOURCES.md', read('SOURCES.md'))
    for (const name of ['simple-icons.md', 'simple-icons-disclaimer.md', 'lobe-icons.txt',
      'gantari-OFL.txt', 'hepta-slab-OFL.txt']) {
      entries.set('licenses/' + name, read('licenses/' + name))
    }
    const metadata = members.map(({ d, ...record }) => record)
    entries.set('services.json', JSON.stringify(metadata, null, 2) + '\n')
  }
  const archive = zip(entries)
  const name = 'keypaste-' + kind + '.zip'
  files.set(name, archive)
  archives[kind] = { path: name, bytes: archive.length, sha256: sha256(archive) }
}

if (!interfaceOnly) {
  brand(read, files)
  const path = 'keypaste-brand.zip'
  manifest.brand = { path, bytes: files.get(path).length, sha256: sha256(files.get(path)) }
}
manifest.archives = archives
files.set('manifest.json', JSON.stringify(manifest, null, 2) + '\n')

if (!interfaceOnly) {
  const ui = packs[0].icons
  const html = read('preview/index.html').toString()
    .replace(/<!-- icon ([a-z-]+) -->/g, (_, id) => toSvg('interface', ui[id])
      .replace('<svg ', '<svg aria-hidden="true" width="16" height="16" '))
    .replace('<!-- catalog -->', () => json({ gallery, manifest }))
  files.set('index.html', html)
  files.set('principles/index.html', guide(read('preview/principles.html').toString(), read('PRINCIPLES.md').toString(), gallery))
  files.set('guide.css', read('preview/guide.css'))
  for (const file of ['style.css', 'viewer.js', 'gantari-v2.woff2', 'jetbrains-mono.woff2', 'backdrop.jpg',
    '_headers', '404.html']) files.set(file, read('preview/' + file))
  for (const file of ['lib/drawing.mjs', 'lib/changes.mjs', 'SOURCES.md', 'LICENSE', 'PRINCIPLES.md',
    'services.json']) files.set(file, read(file))
}

const dist = new URL(interfaceOnly ? 'dist-interface/' : 'dist/', root)
rmSync(dist, { recursive: true, force: true })
for (const [name, data] of files) {
  const file = new URL(name, dist)
  mkdirSync(new URL('./', file), { recursive: true })
  writeFileSync(file, data)
}
if (!interfaceOnly) {
  cpSync(new URL('licenses', root), new URL('licenses', dist), { recursive: true })
}
console.table(manifest.files, ['icons', 'bytes', 'gzipBytes'])
console.log('Catalog ' + manifest.catalog.sha256.slice(0, 12) + ' in ' + (interfaceOnly ? 'dist-interface/' : 'dist/'))
