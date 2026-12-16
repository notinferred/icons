import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { iconId, indexPack } from '../lib/catalog.mjs'
import { drawingKind, describe, familyOf as family, keyOf as iconKey } from '../lib/changes.mjs'
import { readSvg, toSvg } from '../lib/drawing.mjs'

const root = new URL('../', import.meta.url)
const keys = new Set(['id', 'name', 'sites', 'pack', 'source', 'guidelines', 'drawing', 'art', 'lettermark', 'accent'])

function checkSource(url) {
  const parsed = typeof url === 'string' && URL.canParse(url) && new URL(url)
  if (!parsed || parsed.protocol !== 'https:' || parsed.username || parsed.password) {
    throw Error('Expected an HTTPS source')
  }
}

function drawings(family, base = root, folder = 'icons', metadata = []) {
  const accents = new Map()
  for (const { id, art, accent } of metadata) {
    if (accent === undefined) continue
    if (art !== 'owner') throw Error('A brand accent requires owner artwork for ' + id)
    accents.set(id, accent)
  }
  const directory = new URL(folder + '/' + family + '/', base)
  const files = readdirSync(directory, { withFileTypes: true })
  const result = new Map()
  for (const entry of files) {
    const id = entry.name.replace(/\.svg$/, '')
    if (!entry.isFile() || !iconId.test(id) || entry.name !== id + '.svg') throw Error(entry.name)
    try {
      result.set(id, readSvg(family, readFileSync(new URL(entry.name, directory), 'utf8'), accents.get(id)))
    } catch (error) {
      throw Error(family + '/' + entry.name + ' — ' + error.message)
    }
  }
  return new Map([...result].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)))
}

export function collectInterface(base = root) {
  const ui = drawings('interface', base)
  const aliases = JSON.parse(readFileSync(new URL('interface-aliases.json', base), 'utf8'))
  const byDrawing = new Map()
  for (const [alias, id] of Object.entries(aliases)) {
    if (ui.has(alias) || !iconId.test(alias) || !ui.has(id)) throw Error('Invalid interface alias ' + alias)
    byDrawing.set(id, [...byDrawing.get(id) ?? [], alias])
  }
  const gallery = [...ui].map(([id, d]) => ({
    id, d, pack: 'interface', name: id.replaceAll('-', ' '), aliases: byDrawing.get(id) ?? []
  }))
  return { packs: [{ version: 1, kind: 'interface', icons: Object.fromEntries(ui), aliases }], gallery }
}

export function collectTools(entries, base = root) {
  if (entries === undefined) entries = JSON.parse(readFileSync(new URL('tools.json', base)))
  const icons = drawings('tools', base, 'icons', entries)
  const allowed = new Set(['id', 'name', 'source', 'guidelines', 'art', 'drawing', 'lettermark', 'accent'])
  const gallery = []
  let previous = ''
  for (const entry of entries) {
    const { id, name, source, guidelines, art, drawing } = entry
    if ('lettermark' in entry && (art !== 'original' || entry.lettermark !== true)) {
      throw Error('Check tool lettermark for ' + id)
    }
    if (!icons.has(id) || id <= previous || Object.keys(entry).some(k => !allowed.has(k)) ||
        typeof name !== 'string' || !name.trim() ||
        ('art' in entry && !['original', 'owner', 'simple-icons-8', 'lobe-icons/codex'].includes(art)) ||
        (('art' in entry || 'drawing' in entry) && (typeof drawing !== 'string' || !drawing.trim()))) {
      throw Error('Invalid tool metadata for ' + id)
    }
    checkSource(source)
    if ('guidelines' in entry) checkSource(guidelines)
    gallery.push({ ...entry, pack: 'tools', d: icons.get(id) })
    previous = id
  }
  if (gallery.length !== icons.size) throw Error('Unlisted tool')
  return { pack: { version: 1, kind: 'tools', icons: Object.fromEntries(icons) }, gallery }
}

export function collectWebsites(base = root, entries = JSON.parse(readFileSync(new URL('services.json', base), 'utf8'))) {
  const gallery = []
  const services = drawings('services', base, 'icons', entries)
  const core = { version: 1, kind: 'core', icons: [] }
  const extra = { version: 1, kind: 'extra', icons: [] }
  let previous = ''
  for (const entry of entries) {
    const { id, pack, sites, source, guidelines } = entry
    if (!services.has(id) || id <= previous) throw Error('Missing, duplicate or unsorted drawing — ' + id)
    if (!['core', 'extra'].includes(pack)) throw Error('Unknown pack for ' + id)
    if (Object.keys(entry).some(k => !keys.has(k)) || typeof entry.name !== 'string' || !entry.name.trim()) {
      throw Error('Check metadata for ' + id)
    }
    if ('drawing' in entry && (typeof entry.drawing !== 'string' || !entry.drawing.trim())) {
      throw Error('Missing drawing note for ' + id)
    }
    if ('art' in entry && (!entry.drawing || typeof entry.art !== 'string' ||
        !/^(original|owner|lobe-icons\/[a-z0-9-]+)$/.test(entry.art))) throw Error('Check art for ' + id)
    if ('lettermark' in entry && (entry.art !== 'original' || entry.lettermark !== true)) {
      throw Error('Check lettermark for ' + id)
    }
    if (!Array.isArray(sites) || sites.some((s, n) => n && sites[n - 1] >= s)) {
      throw Error('Sites must be sorted for ' + id)
    }
    checkSource(source)
    if ('guidelines' in entry) checkSource(guidelines)
    const d = services.get(id)
    const output = pack === 'core' ? core : extra
    output.icons.push([id, sites, d])
    gallery.push({ ...entry, d })
    services.delete(id)
    previous = id
  }
  if (services.size) throw Error('Unlisted drawing — ' + [...services.keys()].join(', '))
  const bundled = indexPack(core, 'core')
  indexPack(extra, 'extra', bundled)
  return { packs: [core, extra], gallery }
}

export function collect(entries) {
  const ui = collectInterface()
  const sites = collectWebsites(root, entries)
  const tools = collectTools()
  const gallery = [...ui.gallery, ...sites.gallery, ...tools.gallery]
  // The gallery can preview optical sizes. Standard packs still have one path per ID.
  const byKey = new Map(gallery.map(i => [iconKey(i), i]))
  const notes = JSON.parse(readFileSync(new URL('small/notes.json', root)))
  for (const family of ['interface', 'services', 'tools']) {
    for (const [id, path] of drawings(family, root, 'small')) {
      const key = family + '/' + id
      const item = byKey.get(key)
      if (!item || item.accent || item.d === path || key === 'services/keypaste' ||
          typeof notes[key] !== 'string' || !notes[key].trim()) throw Error('Check small drawing for ' + key)
      item.small = path
      item.smallReason = notes[key]
      delete notes[key]
    }
  }
  if (Object.keys(notes).length) throw Error('Missing small drawing for ' + Object.keys(notes).join(', '))
  return { packs: [...ui.packs, ...sites.packs, tools.pack], gallery }
}

export function sha256(data) {
  return createHash('sha256').update(data).digest('hex')
}

export { family, iconKey }

export function snapshot(gallery) {
  return {
    version: 1,
    icons: gallery.map(i => ({
      ...describe(i), sha256: sha256(toSvg(drawingKind(i), i.d, i.accent)),
      ...(i.small && { smallSha256: sha256(toSvg(drawingKind(i), i.small)) })
    }))
  }
}

export function compile(packs, gallery) {
  const files = new Map()
  const manifest = { version: 1, files: {} }
  for (const pack of packs) {
    const name = pack.kind + '.json'
    const data = Buffer.from(JSON.stringify(pack) + '\n')
    const gzip = gzipSync(data, { level: 9 })
    files.set(name, data)
    files.set(name + '.gz', gzip)
    const hash = sha256(data)
    const path = 'packs/' + hash + '/' + name
    files.set(path, data)
    manifest.files[name] = {
      icons: Object.keys(pack.icons).length,
      bytes: data.length,
      gzipBytes: gzip.length,
      sha256: hash, path
    }
  }
  if (gallery) {
    const accents = gallery.filter(i => i.accent)
    if (accents.length) manifest.accents = Object.fromEntries(accents.map(i => [iconKey(i), i.accent]))
    const data = Buffer.from(JSON.stringify(snapshot(gallery)) + '\n')
    files.set('catalog.json', data)
    manifest.catalog = { sha256: sha256(data), bytes: data.length }
  }
  files.set('manifest.json', Buffer.from(JSON.stringify(manifest, null, 2) + '\n'))
  return { files, manifest }
}
