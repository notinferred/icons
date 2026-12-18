import assert from 'node:assert/strict'
import test from 'node:test'
import { collectLibrary } from '../collections/library.mjs'
import { keyOf } from '../lib/changes.mjs'
import { countShapes } from '../scripts/raster.mjs'
import { detailPeak, details, inspectGeometry, requireMatch, samples } from '../scripts/catalog-audit.mjs'

function image(rows) {
  const width = rows.length
  const data = new Uint8ClampedArray(4 * width * width)
  for (const [y, row] of rows.entries()) {
    assert.equal(row.length, width)
    for (let x = 0; x < width; x++) {
      data[4 * (width * y + x) + 3] = { '#': 255, '+': 120, '.': 0 }[row[x]]
    }
  }
  return data
}

test('ink connects diagonally, counters close diagonally and open edges stay exterior', () => {
  assert.equal(countShapes(image(['.#.', '#.#', '.#.']), 3, 128), '1/1')
  assert.equal(countShapes(image(['...', '#.#', '.#.']), 3, 128), '1/0')
  assert.equal(countShapes(image(['..#', '#..', '...']), 3, 128), '2/0')
  assert.equal(countShapes(image(['...', '...', '...']), 3, 128), '0/0')
  const bridge = image(['...', '#+#', '...'])
  assert.equal(countShapes(bridge, 3, 128), '2/0')
  assert.equal(countShapes(bridge, 3, 115), '1/0')
})

test('a local probe distinguishes a faint opening from clear space one pixel away', () => {
  const data = image(['.....', '.###.', '.#+..', '.###.', '.....'])
  assert.equal(detailPeak(data, 5, [12, 12], true), 135)
  assert.equal(detailPeak(data, 5, [12, 12], false), 120)
  assert.equal(detailPeak(data, 5, [16, 12], true), 255)
  assert.equal(detailPeak(data, 5, [8, 12], false), 255)
})

test('inspect both extremes of spacing without reporting a shared join or a filled outline', () => {
  const check = (other, stroke = true) => inspectGeometry({ paths: ['M2 4h19' + other], stroke }).review
  assert.deepEqual(check('M2 6h19'), ['narrow gap'])
  assert.deepEqual(check('M2 8h19'), [])
  assert.deepEqual(check('M2 10h19'), ['wide gap'])
  assert.deepEqual(check('M12 5v10'), ['overlap'])
  assert.deepEqual(check('M12 4.25v10'), ['overlap', 'short join'])
  assert.deepEqual(check('M12 4v10'), [])
  assert.deepEqual(check('M12 2v10'), [])
  assert.deepEqual(check('M2 10h19', false), [])
})

test('check alignment in physical pixels, independently of the optical drawing', () => {
  assert.equal(requireMatch('interface/copy', 12, true), false)
  assert.equal(requireMatch('interface/copy', 14, true), true)
  assert.equal(requireMatch('ui/wheat', 18, true), false)
  assert.equal(requireMatch('ui/wheat', 20, true), true)
  assert.equal(requireMatch('ui/wheat', 24, false), false)
  assert.equal(requireMatch('tools/grunt', 24, true), false)
  assert.equal(requireMatch('services/github', 24, true), false)
})

test('inspect every public drawing and size variant with its own ink model', () => {
  const { gallery } = collectLibrary()
  const rows = new Map(samples(gallery).map(row => [row.key, row]))
  assert.equal(rows.size, gallery.length)
  for (const key of Object.keys(details)) assert.ok(rows.has(key), key)
  for (const item of gallery) {
    const key = keyOf(item)
    const { standard, compact } = rows.get(key)
    const control = ['ui', 'interface'].includes(item.pack)
    assert.equal(!!compact, !!item.small, key)
    for (const shape of [standard, compact].filter(Boolean)) {
      assert.equal(shape.paths.join(''), shape === compact ? item.small : item.d, key)
      assert.equal(shape.paths.length, item.accent ? 2 : 1, key)
      assert.equal(shape.stroke, control && !item.solid, key)
      const { margin } = inspectGeometry(shape)
      assert.ok(margin >= (control ? .999 : 0), key + ' margin ' + margin)
    }
  }
  assert.equal(rows.get('ui/piggy-bank').standard.dots.length, 1)
  assert.equal(rows.get('interface/keyboard').compact.dots.length, 3)
})
