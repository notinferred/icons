// Requires a package build and Playwright, independent of the installed packages.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import { drawings } from '../catalog.mjs'

const playwright = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright')
const read = file => readFileSync(new URL('../../.artifacts/packages/icons-static/' + file, import.meta.url))
const points = JSON.parse(read('font/codepoints.json'))
const input = drawings().ui.map(({ id }) => ({
  id, code: parseInt(points[id], 16), svg: read('icons/' + id + '.svg').toString()
}))

async function compare({ fonts, input }) {
  const canvas = document.createElement('canvas')
  const resolution = 384
  canvas.width = canvas.height = resolution
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  // Native font and SVG rasterizers choose different edge pixels. Count
  // disagreements only if a high-contrast pixel has no matching neighbour
  // within one physical pixel (1/16 unit) on the other contour.
  function unmatched(reference, index, alpha) {
    for (const dy of [-1, 0, 1]) {
      for (const dx of [-1, 0, 1]) {
        if (Math.abs(reference[index + 4 * (dy * resolution + dx)] - alpha) < 128) return false
      }
    }
    return true
  }
  const rows = []
  const sizes = [12, 14, 16, 18, 20, 24, 32, 48, 96, resolution]
  for (const [format, source] of Object.entries(fonts)) {
    const family = 'icons' + format
    const face = new FontFace(family, 'url(' + source + ')')
    document.fonts.add(await face.load())
    for (const { id, code, svg } of input) {
      const char = String.fromCodePoint(code)
      const img = new Image()
      img.src = 'data:image/svg+xml,' + encodeURIComponent(svg.replace('<svg ', '<svg width="' + resolution + '" height="' + resolution + '" '))
      await img.decode()
      ctx.clearRect(0, 0, resolution, resolution)
      ctx.drawImage(img, 0, 0)
      const expected = ctx.getImageData(0, 0, resolution, resolution).data
      for (const n of sizes) {
        ctx.font = n + 'px ' + family
        const width = ctx.measureText(char).width
        if (Math.abs(width - n) > 0.01) throw Error('Wrong advance ' + id + ' at ' + n + ': ' + width)
        ctx.clearRect(0, 0, resolution, resolution)
        ctx.fillText(char, 0, n * 2100 / 2400)
        const actual = ctx.getImageData(0, 0, n, n).data
        let area = 0, delta = 0, outliers = 0
        for (let i = 3; i < actual.length; i += 4) {
          area += actual[i]
          if (n === resolution) {
            const diff = Math.abs(actual[i] - expected[i])
            if (diff >= 192 && (unmatched(actual, i, expected[i]) || unmatched(expected, i, actual[i]))) outliers++
            delta += diff
          }
        }
        if (!area) throw Error('Missing glyph ' + format + ' ' + id + ' at ' + n)
        if (n === resolution) rows.push({ id, format, ratio: delta / area, outliers })
      }
    }
  }
  return rows
}

const fonts = Object.fromEntries(['ttf', 'woff', 'woff2'].map(format => [
  format, 'data:font/' + format + ';base64,' + read('font/icons.' + format).toString('base64')
]))
for (const engine of ['chromium', 'webkit']) {
  const browser = await playwright[engine].launch({ executablePath: process.env[engine.toUpperCase() + '_BIN'] })
  try {
    const page = await browser.newPage()
    const rows = await page.evaluate(compare, { fonts, input })
    const max = rows.sort((a, b) => b.ratio - a.ratio)[0]
    const worst = rows.sort((a, b) => b.outliers - a.outliers)[0]
    console.log(engine, rows.length, 'glyphs, peak alpha difference', max, 'most differing pixels', worst)
    assert.equal(rows.length, input.length * 3)
    assert.ok(max.ratio < 0.06 && worst.outliers <= 12, 'Compare font and SVG outlines')
  } finally { await browser.close() }
}
