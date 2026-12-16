// Rebuild the source tables from a supplied UI Awesome distribution. The
// gallery and the packages build from the committed tables without that repo.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve, sep } from 'node:path'
import { validatePath } from '../lib/drawing.mjs'

if (process.argv.length !== 4) throw Error('Usage: node collections/import.mjs <input dist> <output directory>')
const input = resolve(process.argv[2])
const output = resolve(process.argv[3])
assert.notEqual(input, output)
const digest = createHash('sha256')
const seen = new Map()
function read(file) {
  const path = resolve(input, file)
  if (!path.startsWith(input + sep)) throw Error('Path outside input')
  const bytes = readFileSync(path)
  seen.set(file, createHash('sha256').update(bytes).digest('hex'))
  return bytes
}
const json = file => JSON.parse(read(file))
const catalog = dir => json(dir + '/catalog.json')
const slug = s => {
  assert.match(s, /^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  return s
}
function write(file, data) {
  const path = resolve(output, file)
  if (!path.startsWith(output + sep)) throw Error('Path outside output')
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, data)
}
const table = (file, rows) => write(file + '.json', '[\n' + rows.map(row => '  ' + JSON.stringify(row)).join(',\n') + '\n]\n')
const metadata = (file, data) => write(file + '.json', JSON.stringify(data, null, 2) + '\n')
function path(s) {
  if (typeof s !== 'string') throw Error('Missing path')
  const tokens = s.match(/[a-zA-Z]|[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g)
  assert.equal(tokens.join(''), s.replace(/[\s,]+/g, ''))
  let d = ''
  for (const token of tokens) {
    if (/^[a-zA-Z]$/.test(token)) d += token
    else {
      const value = Number(token)
      const n = Number(value.toFixed(3))
      if (!Number.isFinite(n) || Math.abs(n - value) > .00051) throw Error(token)
      if (n >= 0 && /\d$/.test(d)) d += ' '
      d += String(n).replace(/^(-?)0\./, '$1.')
    }
  }
  validatePath(d)
  return d
}

const ui = catalog('icons')
const outlines = json('icons/icons.json')
const map = json('icons/material-map.json')
assert.equal(ui.version, outlines.version)
assert.equal(ui.version, map.version)
const controls = new Set(ui.glyphs.map(i => i.id))
assert.equal(controls.size, ui.glyphs.length)
for (const id of Object.values(map.material)) assert.ok(controls.has(id), id)
metadata('ui/material', map.material)
for (const [theme] of Object.entries(ui.themes)) {
  const rows = ui.glyphs.filter(i => i.theme === theme).map(({ id, label, tags }) => {
    const original = outlines.stroke[slug(id)]
    const stroke = {}
    for (const name of ['d', 'df', 'v', 'b', 'knock']) if (original[name]) stroke[name] = path(original[name])
    if (original.m) stroke.m = original.m
    assert.equal(Boolean(original.strokeNeedsMask), !!stroke.knock)
    // Validate the two supplied weights. Both exports are rebuilt from
    // the selected centerline so edits apply consistently at every weight.
    path(outlines.icons.regular[id])
    path(outlines.icons.bold[id])
    return { id, label, tags, stroke }
  })
  table('ui/' + slug(theme), rows)
}

for (const [file, hash] of [...seen].sort(([a], [b]) => a < b ? -1 : 1)) digest.update(file + '\n' + hash + '\n')
const summary = { version: ui.version, inputDigest: digest.digest('hex'), count: controls.size, themes: ui.themes }
metadata('source', summary)
console.log(controls.size, 'UI drawings in', Object.keys(ui.themes).length, 'themes')
