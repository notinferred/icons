import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { createHash } from 'node:crypto'
import { navigation } from '../scripts/navigation.mjs'
import { collect, compile } from '../scripts/packs.mjs'
import { referenceURL } from '../scripts/reference-check.mjs'
import { readSvg, toSvg, validatePath } from '../lib/drawing.mjs'

const source = JSON.parse(readFileSync(new URL('../services.json', import.meta.url), 'utf8'))
const { packs, gallery } = collect()

test('the library uses the combined Icons logo, publisher symbol and adaptive favicon', () => {
  const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8')
  for (const asset of ['symbol', 'symbol-reverse', 'notinferred', 'notinferred-reverse', 'logos/icons/icons-combined-dark']) {
    const mark = read('identity/' + asset + '.svg')
    assert.doesNotMatch(mark, /<rect/)
    assert.match(mark, /rotate\(-26 50 50\)/)
    assert.match(mark, /<ellipse /)
    const ink = asset.endsWith('-reverse') || asset.endsWith('-dark') ? '#FBFAF7' : '#1D1D1C'
    assert.deepEqual([...new Set(mark.match(/#[\dA-F]{6}/gi))], [ink])
  }
  const favicon = read('identity/favicon.svg')
  assert.match(favicon, /prefers-color-scheme:dark/)
  assert.match(favicon, /<ellipse [^>]*fill="currentColor"/)
  const missing = read('preview/404.html')
  assert.match(missing, /src="\/identity\/icons-combined-dark\.svg"/)
  assert.match(missing, /width="222" height="34"/)
  assert.match(missing, /alt="notinferred and Icons"/)
  assert.match(missing, /href="\/identity\/favicon.svg"/)
})

test('every public page has the project logo, shared navigation and its own current link', () => {
  const read = name => readFileSync(new URL('../' + name, import.meta.url), 'utf8')
  const pages = ['', 'principles/', 'grid/', 'compare/', 'packages/', 'guides/', 'logos/', 'research/', 'research/construction/', 'motion/']
  const files = new Map(pages.map(path => {
    const template = ['research/', 'research/construction/', 'motion/'].includes(path) ? 'principles' : path.slice(0, -1) || 'index'
    return [path + 'index.html', read('preview/' + template + '.html')]
  }))
  navigation(files, read)
  for (const path of pages) {
    const html = files.get(path + 'index.html')
    assert.match(html, /rel="icon"[^>]+href="\/identity\/favicon.svg"/)
    const header = html.match(/<header[^>]*>[\s\S]*?<\/header>/)[0]
    const footer = html.match(/<footer[^>]*>[\s\S]*?<\/footer>/)[0]
    for (const section of [header, footer]) {
      assert.match(section, /aria-label="notinferred Icons home">\s*<img src="\/identity\/icons-combined-dark\.svg" width="222" height="34" alt="">/)
      assert.ok(section.includes('href="/logos/"'))
      assert.doesNotMatch(section, /<span>icons<\/span>/i)
    }
    for (const nav of header.match(/<nav[^>]*>[\s\S]*?<\/nav>/g)) {
      assert.ok(nav.includes('href="/' + path + '" aria-current="page"'), path)
      assert.ok(nav.includes(path ? 'href="/#packs"' : 'data-open="packs"'))
      for (const target of pages) assert.ok(nav.includes('href="/' + target + '"'), path + ' to ' + target)
    }
    assert.doesNotMatch(html, /\/brand\/|keypaste\.com|Iris/)
  }
})

test('owner symbols track the reviewed source and link any separate brand guidance', () => {
  const { sites } = JSON.parse(readFileSync(new URL('../references.json', import.meta.url), 'utf8'))
  assert.equal(source.find(i => i.id === 'docker').art, 'owner')
  for (const entry of source.filter(i => i.art === 'owner')) {
    if (!['cronradar', 'massoutage'].includes(entry.id)) assert.ok(entry.guidelines && entry.source !== entry.guidelines)
    assert.ok(entry.sites.some(host => sites[host] && referenceURL(host, sites[host]) === entry.source), entry.id)
  }
})

test('every kind and host has a single-colour outline', () => {
  for (const id of ['globe', 'file-text', 'key', 'database', 'server', 'credit-card', 'id-card',
    'key-square', 'wifi', 'braces', 'lock', 'laptop', 'ethernet-port', 'house', 'vault']) {
    assert.ok(packs[0].icons[id], id)
  }
})

test('every SVG round-trips to one interchange path and its approved ink', () => {
  for (const { pack, d, id, accent } of gallery) {
    const family = ['interface', 'tools'].includes(pack) ? pack : 'services'
    const svg = toSvg(family, d, accent)
    assert.equal(svg, readFileSync(new URL('../icons/' + family + '/' + id + '.svg', import.meta.url), 'utf8'))
    assert.equal(readSvg(family, svg, accent), d)
    assert.match(svg, /viewBox="0 0 24 24"/)
    if (family === 'interface') assert.match(svg, /stroke-width="1.6"/)
  }
})

test('brand accents preserve a complete path and accept only a separate approved contour', () => {
  const { manifest } = compile(packs, gallery)
  assert.deepEqual(manifest.accents, {
    'services/cronradar': '#4B93FF', 'tools/cronradar': '#4B93FF'
  })
  const { d, accent } = gallery.find(i => i.id === 'cronradar')
  const svg = toSvg('tools', d, accent)
  assert.match(svg, / fill="#4B93FF"/)
  assert.equal(readSvg('tools', svg, accent), d)
  assert.equal(readSvg('tools', toSvg('tools', d)), d)
  assert.throws(() => readSvg('tools', svg))
  assert.throws(() => readSvg('tools', svg, '#000000'))
  assert.throws(() => toSvg('interface', d, accent))
  for (const colour of ['red', 'url(#a)', null, '#123', '#000000"', '#00ff00', ['#000000']]) {
    assert.throws(() => toSvg('tools', d, colour))
  }
  for (const path of ['M1 1h3Z', 'M1 1h3M5 6v8Z', 'M1 1h3ZM5 6v8']) {
    assert.throws(() => toSvg('tools', path, accent))
  }
})

test('the MassOutage rings and dot always take the surrounding text colour', () => {
  const mark = gallery.find(i => i.id === 'massoutage')
  assert.equal(mark.accent, undefined)
  const svg = toSvg('services', mark.d)
  assert.match(svg, /fill="currentColor"/)
  assert.doesNotMatch(svg, /#[0-9a-f]{3,8}|<rect/i)
  assert.equal((svg.match(/<path /g) ?? []).length, 1)
})

test('reject non-path markup, missing commands and invalid path operands', () => {
  for (const d of ['', 'M1', 'M1 2', 'M1 2Z', 'M1 2 3', 'M1 2Z1', 'M1 2L3 4.5678',
    'M1 2L3 4e100', 'M0 0A1 1 0 2 0 3 4', 'M0 0a-1 1 0 0 0 2 2',
    ' M1 2h3', 'M1 2h4"', 'M0 0<script>', 'M0 0h' + '2'.repeat(17000)]) {
    assert.throws(() => validatePath(d), d.slice(0, 32))
  }
  const good = toSvg('services', 'M2 2H22V22Z')
  for (const changed of [good.replace('currentColor', 'red'), good.replace('/>', '/><path/>'),
    good.replace('<path', '<g/><path'), good.replace('24 24', '8 8')]) {
    assert.throws(() => readSvg('services', changed))
  }
})

test('missing, extra, unordered and unsourced drawings fail the build', () => {
  const [first, ...rest] = source
  assert.throws(() => collect(rest), /Unlisted/)
  assert.throws(() => collect([first, ...source]), /duplicate/)
  assert.throws(() => collect([...source].reverse()), /unsorted/)
  assert.throws(() => collect([{ ...first, source: 'file:///test' }, ...rest]), /HTTPS/)
  assert.throws(() => collect([{ ...first, pack: 'other' }, ...rest]), /pack/)
  assert.throws(() => collect([{ ...first, other: true }, ...rest]), /metadata/)
})

test('repeated builds agree and each descriptor pins the decoded JSON bytes', () => {
  const { files, manifest } = compile(packs)
  assert.deepEqual(compile(collect().packs).files, files)
  for (const [name, stats] of Object.entries(manifest.files)) {
    const data = files.get(name)
    const gz = files.get(name + '.gz')
    assert.equal(stats.bytes, data.length)
    assert.equal(stats.gzipBytes, gz.length)
    assert.equal(stats.sha256, createHash('sha256').update(data).digest('hex'))
    assert.deepEqual(gunzipSync(gz), data)
    assert.doesNotMatch(data.toString(), /https?:|woff2|<svg|guidelines/)
  }
})
