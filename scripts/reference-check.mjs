import { lstatSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { sha256 } from './packs.mjs'
import { smallLimit } from '../lib/drawing.mjs'

const maxBytes = 1_000_000
const digest = /^[a-f0-9]{64}$/
const imageHeaders = new Map([['00000100', 'x-icon'], ['89504e47', 'png'], ['47494638', 'gif']])

function validURL(value) {
  if (typeof value !== 'string' || !URL.canParse(value)) return false
  const url = new URL(value)
  return url.protocol === 'https:' && !url.port && !url.username && !url.password &&
    !url.hash && !url.search && /^[a-z0-9.-]+\.[a-z]{2,63}$/.test(url.hostname)
}

export function validateReferences(references, sites) {
  const entries = references?.sites
  if (references?.version !== 1 || !entries || typeof entries !== 'object' || Array.isArray(entries)) {
    throw Error('Expected a version 1 reference list')
  }
  for (const [site, ref] of Object.entries(entries)) {
    if (!sites.has(site) || !ref || typeof ref.sha256 !== 'string' || !digest.test(ref.sha256) ||
        ('reviewed' in ref && (typeof ref.reviewed !== 'string' || !digest.test(ref.reviewed))) ||
        ('url' in ref && !validURL(ref.url)) || ('linked' in ref && (ref.linked !== true || !ref.url)) ||
        ('www' in ref && (ref.www !== true || !ref.linked)) ||
        ('alternates' in ref && (!ref.linked || !Array.isArray(ref.alternates) ||
          ref.alternates.some(url => !validURL(url) || url === ref.url) ||
          new Set(ref.alternates).size !== ref.alternates.length)) ||
        Object.keys(ref).some(key => !['url', 'linked', 'www', 'sha256', 'alternates', 'reviewed'].includes(key))) {
      throw Error('Invalid reference for ' + site)
    }
  }
}

export function referenceURL(site, ref) {
  return ref?.url ?? 'https://' + site + '/favicon.ico'
}

export function localImage(directory, site) {
  const file = join(directory, site)
  const stat = lstatSync(file, { throwIfNoEntry: false })
  if (stat?.isFile() && stat.size <= maxBytes) return readFileSync(file)
}

// Bind a visual decision to the exact source and the drawings a visitor can see.
export function visualReview(site, ref, item) {
  if (!ref) return { status: 'unreviewed' }
  const fingerprint = sha256(JSON.stringify([
    site, referenceURL(site, ref), ref.sha256, ref.linked, ref.www, ref.alternates?.toSorted(),
    item.id, item.art, item.source, item.guidelines, item.d, item.accent,
    item.small, item.small && smallLimit
  ]))
  const status = !ref.reviewed ? 'unreviewed' : ref.reviewed === fingerprint ? 'reviewed' : 'stale'
  return { status, fingerprint }
}

export function summarizeReferences(reports) {
  const counts = {}
  const review = []
  for (const row of reports) {
    counts[row.status] = (counts[row.status] ?? 0) + 1
    if (row.status !== 'unchanged' || row.link === 'unknown' || row.visual !== 'reviewed') review.push(row)
  }
  return { counts, review }
}

export function imageType(input) {
  if (!input || input.byteLength > maxBytes || input.byteLength < 8) return
  const bytes = Buffer.from(input)
  const magic = bytes.subarray(0, 4).toString('hex')
  if (magic.startsWith('ffd8')) return 'jpeg'
  if (magic === '52494646' && bytes.toString('ascii', 8, 12) === 'WEBP') return 'webp'
  const svg = /^(?:<\?xml[^>]+>\s*)?(?:<!doctype\s+svg\s+[^<>]+>\s*)?<svg\b/i
  if (svg.test(bytes.toString('utf8', 0, 512).trim())) return 'svg+xml'
  return imageHeaders.get(magic)
}

export function compareImage(ref, input) {
  if (!imageType(input)) return { status: 'unavailable' }
  const hash = sha256(Buffer.from(input))
  if (!ref) return { status: 'new', sha256: hash }
  return hash === ref.sha256 ? { status: 'unchanged' } : { status: 'changed', sha256: hash }
}

// A renamed hashed icon can leave the old file available indefinitely. Compare
// advertised paths as well as bytes. Never request a URL discovered in HTML.
export function inspectLinks(html, home, expected, alternates) {
  const found = new Set()
  for (const [tag] of html.matchAll(/<link\b[^>]{1,4096}>/gi)) {
    const attr = name => {
      const expression = new RegExp('\\s' + name + '\\s*=\\s*(?:"([^"]*)"|\\x27([^\\x27]*)\\x27|([^\\s>]+))', 'i')
      const match = tag.match(expression)
      return match?.[1] ?? match?.[2] ?? match?.[3] ?? ''
    }
    if (!/^(shortcut icon|icon|apple-touch-icon(?:-precomposed)?|mask-icon)$/i.test(attr('rel'))) continue
    const href = attr('href')
    if (!href || !URL.canParse(href, home)) continue
    const url = new URL(href, home)
    url.search = ''
    url.hash = ''
    if (!validURL(url.href)) continue
    found.add(url.href)
  }
  if (!found.size) return 'unknown'
  if (!found.has(expected)) return 'changed'
  // When the whole set is recorded, detect a new SVG alongside an old ICO.
  if (alternates && (found.size !== alternates.length + 1 || alternates.some(url => !found.has(url)))) {
    return 'changed'
  }
  return 'same'
}

async function read(url, request, html = false) {
  const signal = AbortSignal.timeout(12000)
  const first = new URL(url)
  let current = first
  for (let redirects = 0; redirects <= 3; redirects++) {
    const response = await request(current, { credentials: 'omit', redirect: 'manual', signal })
    if (!response.ok) {
      await response.body?.cancel()
      if (![301, 302, 303, 307, 308].includes(response.status)) throw Error('Unavailable')
      const location = response.headers.get('location')
      if (!location) throw Error('No location')
      current = new URL(location, current)
      if (!validURL(current.href) ||
          current.hostname.replace(/^www\./, '') !== first.hostname.replace(/^www\./, '')) {
        throw Error('Review redirect')
      }
      continue
    }
    const chunks = []
    let size = 0
    for await (const chunk of response.body) {
      size += chunk.length
      if (size > maxBytes) {
        if (html) break
        throw Error('Image too large')
      }
      chunks.push(chunk)
      if (html && Buffer.from(chunk).includes('</head>')) break
    }
    return { bytes: Buffer.concat(chunks), url: current.href }
  }
  throw Error('Too many redirects')
}

export async function checkOnline(site, ref, request = fetch) {
  const image = referenceURL(site, ref)
  let link
  if (ref?.linked) {
    const home = 'https://' + (ref.www ? 'www.' : '') + site + '/'
    try {
      const page = await read(home, request, true)
      link = inspectLinks(page.bytes.toString('utf8'), page.url, ref.url, ref.alternates)
      if (link === 'changed') return { status: 'link-changed' }
    } catch { link = 'unknown' }
  }
  try {
    const { bytes } = await read(image, request)
    const result = compareImage(ref, bytes)
    if (link === 'unknown') result.link = link
    return result
  } catch {
    return { status: 'unavailable' }
  }
}
