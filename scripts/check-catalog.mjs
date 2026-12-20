// Optional offline check. No rasteriser or browser code ships in a package.
import { createRequire } from 'node:module'
import { collectLibrary } from '../collections/library.mjs'
import { smallLimit } from '../lib/drawing.mjs'
import { details, detailPeak, inspectGeometry, requireMatch, samples } from './catalog-audit.mjs'
import { countShapes } from './raster.mjs'

import { uiSizes } from './ui-sizes.mjs'

const uiOnly = process.argv[2] === '--ui-sizes'
const json = uiOnly || process.argv[2] === '--json'
if (process.argv.length !== (json ? 3 : 2)) throw Error('Usage: node scripts/check-catalog.mjs [--json|--ui-sizes]')
const playwright = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright')
const { gallery } = collectLibrary()
const rows = samples(uiOnly ? gallery.filter(i => i.pack === 'ui') : gallery)
const sizes = [12, 14, 16, 18, 20, 24, 32, 48]
const limits = [128, 115, 140, 102, 153, 89, 166, 77, 179]
const placements = [[0, 0], [.5, 0], [0, .5], [.5, .5]]
const geometry = {}
for (const { key, standard, compact } of rows) {
  for (const shape of [standard, compact].filter(Boolean)) {
    const { review, margin } = inspectGeometry(shape)
    if (!(margin >= 0)) throw Error(key + ' extends outside the artboard')
    if (review.length) geometry[key + (shape === standard ? '' : '/small')] = review
  }
}

// Browser side. Compare each optical version with itself. Painting the accent
// separately keeps winding and overlaps consistent with the exported SVG.
function check({ rows, sizes, smallLimit, placements, limits, details }) {
  const contexts = new Map()
  const failures = [], review = {}, peaks = {}
  let renders = 0, dots = 0
  function paint(shape, n, x, y) {
    const width = n + 2
    if (!contexts.has(n)) {
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = width
      const ctx = canvas.getContext('2d', { willReadFrequently: true })
      ctx.lineJoin = ctx.lineCap = 'round'
      ctx.lineWidth = 1.6
      contexts.set(n, ctx)
    }
    const ctx = contexts.get(n)
    ctx.resetTransform()
    ctx.clearRect(0, 0, width, width)
    ctx.setTransform(n / 24, 0, 0, n / 24, 1 + x, 1 + y)
    for (const path of shape.paths) {
      if (shape.stroke) ctx.stroke(path)
      else ctx.fill(path)
    }
    return ctx.getImageData(0, 0, width, width).data
  }
  for (const { key, standard, compact } of rows) {
    for (const shape of [standard, compact].filter(Boolean)) {
      shape.paths = shape.paths.map(d => new Path2D(d))
      const reference = paint(shape, 144, 0, 0)
      shape.ref = countShapes(reference, 146, 128)
      if (shape.ref.startsWith('0/')) failures.push({ key, problem: 'empty reference' })
      for (const pt of shape.dots) {
        dots++
        if (detailPeak(reference, 146, pt, false) < 230) {
          failures.push({ key, pt, problem: 'hollow dot at 144 px' })
        }
      }
    }
    for (const size of sizes) {
      const shape = compact && size <= smallLimit ? compact : standard
      for (const density of [1, 2]) {
        const n = size * density
        const cell = size + '/' + density
        for (const [x, y] of placements) {
          const data = paint(shape, n, x, y)
          renders++
          let ink = 0
          for (let i = 3; i < data.length; i += 4) ink += data[i]
          if (ink < 255) failures.push({ key, cell, x, y, problem: 'insufficient ink' })
          const aligned = x === 0 && y === 0
          const match = limits.some(limit => countShapes(data, n + 2, limit) === shape.ref)
          if (!match) {
            const phase = aligned ? 'aligned' : x && y ? 'xy' : x ? 'x' : 'y'
            const slot = cell + '/' + phase
            const entries = review[slot] ??= []
            entries.push(key)
            if (requireMatch(key, n, aligned)) {
              failures.push({ key, cell, problem: 'control shape changed at an aligned origin' })
            }
          }
          const detail = details[key]
          if (!aligned || !detail?.sizes.includes(size)) continue
          const values = []
          for (const mode of ['ink', 'clear']) {
            for (const pt of detail[mode] ?? []) values.push(detailPeak(data, n + 2, pt, mode === 'clear'))
          }
          peaks[key + '/' + cell] = values
          if (shape.ref !== detail.shape || !match || Math.min(...values) < 153) {
            failures.push({ key, cell, expected: detail.shape, reference: shape.ref, match, values })
          }
        }
      }
    }
  }
  return { failures, review, peaks, renders, dots }
}

const results = {}
for (const name of ['chromium', 'webkit']) {
  const executablePath = process.env[name.toUpperCase() + '_BIN']
  const browser = await playwright[name].launch({ executablePath })
  try {
    const page = await browser.newPage({ offline: true })
    await page.addScriptTag({ content: [countShapes, detailPeak, requireMatch].join('\n') })
    const result = await page.evaluate(check, { rows, sizes, smallLimit, placements, limits, details })
    results[name] = { version: browser.version(), ...result }
    const message = [name, rows.length, 'drawings,', result.renders, 'samples,',
      result.dots, 'dot centres,', result.failures.length, 'failures'].join(' ')
    if (json) console.error(message)
    else console.log(message)
    if (result.failures.length) {
      console.error(result.failures.slice(0, 20))
      process.exitCode = 1
    }
  } finally {
    await browser.close()
  }
}
if (uiOnly) {
  console.log(JSON.stringify(uiSizes(gallery, { sizes, results }), null, 2))
} else if (json) {
  console.log(JSON.stringify({ sizes, limits, placements, smallLimit, geometry, results }))
} else {
  console.log(Object.keys(geometry).length, 'outlines to inspect for gaps or joins')
  console.log('Review suggestions at 1× with aligned origins. Look up the IDs with --json.')
  console.table(sizes.map(size => {
    const found = new Set(Object.values(results).flatMap(r => r.review[size + '/1/aligned'] ?? []))
    const row = { size }
    for (const kind of ['interface', 'ui', 'services', 'tools']) {
      row[kind] = [...found].filter(key => key.startsWith(kind + '/')).length
    }
    return row
  }))
}
