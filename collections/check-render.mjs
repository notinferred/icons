// Optional browser test. Run after a full build. No browser dependency ships.
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { collectionItems } from './catalog.mjs'
import { controlSvg } from './render.mjs'

const playwright = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright')
const read = path => readFileSync(new URL('../dist/' + path, import.meta.url), 'utf8')
const { items } = collectionItems()
const sizes = [12, 14, 16, 18, 20, 24, 32, 48]
const weights = { standard: 1.6, regular: 1.5, bold: 2, editable: 1.6 }
const rows = []
for (const item of items) {
  for (const [style, weight] of Object.entries(weights)) {
    const path = (style === 'standard' ? 'icons/ui/' : 'ui/' + style + '/') + item.id + '.svg'
    const svg = read(path)
    const expected = style !== 'editable' && svg.includes('viewBox="0 0 24 24" fill="currentColor"')
      ? controlSvg(item, { weight }) : undefined
    rows.push({ path, svg, expected })
  }
}

// Browser code. Use actual image decoding, including SVG masks and transforms.
// At 48 px and above the keyline should leave a fully transparent border.
// At smaller sizes the first pixel can contain antialiasing.
async function paint({ drawings, sizes }) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 96
  const context = canvas.getContext('2d', { willReadFrequently: true })
  const decode = async svg => {
    const image = new Image()
    const data = svg.replace(' width="24" height="24"', '').replace('<svg ', '<svg width="96" height="96" ')
    image.src = 'data:image/svg+xml,' + encodeURIComponent(data)
    await image.decode()
    return image
  }
  const sample = (image, pixels) => {
    context.clearRect(0, 0, 96, 96)
    context.drawImage(image, 0, 0, pixels, pixels)
    return context.getImageData(0, 0, pixels, pixels).data
  }
  const failures = []
  let comparisons = 0
  for (const { path, svg, expected } of drawings) {
    try {
      const image = await decode(svg)
      for (const pixels of sizes) {
        const data = sample(image, pixels)
        let ink = 0
        let edge = 0
        for (let i = 3, j = 0; i < data.length; i += 4, j++) {
          ink += data[i]
          if (pixels >= 48 && (j < pixels || j >= pixels * (pixels - 1) ||
            j % pixels === 0 || j % pixels === pixels - 1)) edge += data[i]
        }
        if (ink < 255 || edge > 0) failures.push({ path, pixels, ink, edge })
      }
      if (!expected) continue
      // A small area of missing ink can be invisible to an average. Check
      // individual pixels too, e.g. pinholes between the teeth of a saw.
      const target = sample(await decode(expected), 96)
      const actual = sample(image, 96)
      let difference = 0, area = 0, outliers = 0
      for (let j = 3; j < target.length; j += 4) {
        const delta = Math.abs(actual[j] - target[j])
        difference += delta
        area += target[j]
        if (delta > 124) outliers++
      }
      if (outliers > 12 || difference > .06 * area) failures.push({ path, outliers, ratio: difference / area })
      comparisons++
    } catch (err) { failures.push({ path, error: String(err) }) }
  }
  return { failures, comparisons }
}

for (const engine of ['chromium', 'webkit']) {
  const executablePath = process.env[engine.toUpperCase() + '_BIN']
  const browser = await playwright[engine].launch({ executablePath })
  const errors = []
  let comparisons = 0
  try {
    const page = await browser.newPage()
    // The SVG exports scale continuously. Shared physical sizes only need one
    // decode at a given pixel count (16 px at 2× equals 32 px at 1× here).
    const pixels = [...new Set([...sizes, ...sizes.map(n => 2 * n)])]
    for (let i = 0; i < rows.length; i += 80) {
      const result = await page.evaluate(paint, { drawings: rows.slice(i, i + 80), sizes: pixels })
      errors.push(...result.failures)
      comparisons += result.comparisons
    }
    console.log(engine, rows.length, 'exports at', pixels.length, 'physical sizes,', comparisons, 'outline comparisons')
  } finally { await browser.close() }
  assert.equal(comparisons, rows.filter(row => row.expected).length)
  assert.equal(errors.length, 0, JSON.stringify(errors.slice(0, 20)))
}
