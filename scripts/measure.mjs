// Optional research tool. Neither the build nor the gallery needs Playwright.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { collectInterface, sha256 } from './packs.mjs'
import { readSvg, smallLimit } from '../lib/drawing.mjs'

const [arg, extra] = process.argv.slice(2)
const weights = arg === '--weights'
const revision = weights ? undefined : arg
if (extra || (revision && !/^[a-f0-9]{40}$/.test(revision))) {
  throw Error('Usage: node scripts/measure.mjs [full Git commit ID | --weights]')
}
const playwright = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright')
const root = new URL('../', import.meta.url)
function readDrawings(dir) {
  return collectInterface(dir).gallery.map(({ id, d }) => {
    const path = new URL('small/interface/' + id + '.svg', dir)
    const small = existsSync(path) ? readSvg('interface', readFileSync(path, 'utf8')) : null
    return { id, d, small }
  })
}
function input() {
  if (!revision) return readDrawings(root)
  const dir = mkdtempSync(join(tmpdir(), 'keypaste-study-'))
  try {
    const bytes = execFileSync('git', ['archive', revision, '--', 'icons/interface', 'small/interface',
      'interface-aliases.json'], { cwd: root })
    execFileSync('tar', ['-xf', '-', '-C', dir], { input: bytes })
    return readDrawings(pathToFileURL(dir + '/'))
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

// Count connected ink and counters. Diagonal pixels touch for ink. Background
// pixels must share an edge so a diagonal stroke can close a counter.
function study({ drawings, sizes, strokes, limits, smallLimit, weights }) {
  function count(data, width, limit) {
    const seen = new Uint8Array(width * width)
    const queue = new Int32Array(seen.length)
    let parts = 0, holes = 0
    for (let i = 0; i < seen.length; i++) {
      if (seen[i]) continue
      const ink = data[4 * i + 3] >= limit
      let head = 0, end = 1, edge = false
      seen[i] = 1
      queue[0] = i
      while (head < end) {
        const p = queue[head++], x = p % width
        if (!x || x === width - 1 || p < width || p >= seen.length - width) edge = true
        for (let y = -1; y <= 1; y++) {
          for (let dx = -1; dx <= 1; dx++) {
            if ((!dx && !y) || (!ink && dx && y) || x + dx < 0 || x + dx >= width) continue
            const next = p + y * width + dx
            if (next < 0 || next >= seen.length || seen[next]) continue
            if ((data[4 * next + 3] >= limit) !== ink) continue
            queue[end++] = next
            seen[next] = 1
          }
        }
      }
      if (ink) parts++
      else if (!edge) holes++
    }
    return parts + '/' + holes
  }

  const canvases = new Map()
  function paint(path, n, stroke, offset, y = offset) {
    // One blank pixel around the artboard for the half-pixel placement trial.
    const width = n + 2
    if (!canvases.has(n)) {
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = width
      const c = canvas.getContext('2d', { willReadFrequently: true })
      c.lineCap = c.lineJoin = 'round'
      canvases.set(n, c)
    }
    const c = canvases.get(n)
    c.resetTransform()
    c.clearRect(0, 0, width, width)
    c.setTransform(n / 24, 0, 0, n / 24, 1 + offset, 1 + y)
    c.lineWidth = stroke
    c.stroke(path)
    return c.getImageData(0, 0, width, width).data
  }
  const trials = {}
  for (const { id, d, small } of drawings) {
    function drawing(data) {
      const path = new Path2D(data)
      return { path, ref: count(paint(path, 144, 1.6, 0), 146, 128) }
    }
    const standard = drawing(d)
    const compact = small ? drawing(small) : standard
    for (const size of sizes) {
      const selected = size <= smallLimit ? compact : standard
      // Hold the outline steady and vary only the pen. Use device-pixel
      // phases to distinguish an optical effect from lucky placement.
      if (weights) {
        for (const scale of [1, 2]) {
          const n = size * scale
          for (const stroke of strokes) {
            const key = [size, scale, stroke].join('/')
            const cell = trials[key] ??= { aligned: [], anyPhase: [], midpoint: [], x: [], y: [], xy: [] }
            let mismatch = false, shifted = false
            for (const [x, y] of [[0, 0], [0.5, 0], [0, 0.5], [0.5, 0.5]]) {
              const data = paint(selected.path, n, stroke, x, y)
              if (count(data, n + 2, limits[0]) === selected.ref) continue
              mismatch = true
              if (limits.slice(1).some(t => count(data, n + 2, t) === selected.ref)) continue
              shifted = true
              if (!x && !y) cell.aligned.push(id)
              else if (stroke === 1.6) cell[x && y ? 'xy' : x ? 'x' : 'y'].push(id)
            }
            if (mismatch) cell.midpoint.push(id)
            if (shifted) cell.anyPhase.push(id)
          }
        }
        continue
      }
      function check(label, shape, scale, stroke, offset = 0) {
        const key = [size, scale, label].join('/')
        const flagged = trials[key] ??= []
        const n = size * scale
        const data = paint(shape.path, n, stroke, offset)
        if (!limits.some(cut => count(data, n + 2, cut) === shape.ref)) flagged.push(id)
      }
      for (const scale of [1, 2]) {
        for (const stroke of strokes) check(stroke, selected, scale, stroke)
      }
      check('standard', standard, 1, 1.6)
      check('offset', selected, 1, 1.6, 0.5)
      check('fixed', selected, 1, 1.6 * 24 / size)
    }
  }
  return trials
}

const drawings = input()
const sizes = [12, 14, 16, 18, 20, 24, 32, 48]
const strokes = weights ? [1.4, 1.5, 1.55, 1.6, 1.65, 1.7, 1.75, 1.8, 2] : [1.4, 1.6, 1.8, 2]
const limits = [128, 115, 140, 102, 153, 89, 166, 77, 179]
const engines = {}, results = []
for (const name of ['chromium', 'webkit']) {
  const executablePath = process.env[name.toUpperCase() + '_BIN']
  const browser = await playwright[name].launch({ executablePath })
  try {
    const page = await browser.newPage({ offline: true })
    engines[name] = browser.version()
    results.push(await page.evaluate(study, { drawings, sizes, strokes, limits, smallLimit, weights }))
  } finally {
    await browser.close()
  }
}
const counts = {}, review = {}, offsets = {}
for (const key of Object.keys(results[0])) {
  if (weights) {
    const cell = {}
    for (const metric of ['aligned', 'anyPhase', 'midpoint']) {
      const ids = [...new Set(results.flatMap(r => r[key][metric]))].sort()
      cell[metric] = ids.length
      if (metric === 'anyPhase' && key.endsWith('/1.6')) review[key] = ids
    }
    if (key.endsWith('/1.6')) {
      offsets[key] = {}
      for (const axis of ['x', 'y', 'xy']) {
        offsets[key][axis] = [...new Set(results.flatMap(r => r[key][axis]))].sort()
      }
    }
    counts[key] = cell
    continue
  }
  const ids = [...new Set(results.flatMap(r => r[key]))].sort()
  counts[key] = ids.length
  if (key.endsWith('/1.6')) review[key] = ids
}
console.log(JSON.stringify({
  revision, sha256: sha256(JSON.stringify(drawings)), icons: drawings.length,
  engines, sizes, strokes, limits, smallLimit, counts, review, offsets: weights ? offsets : undefined
}, null, 2))
