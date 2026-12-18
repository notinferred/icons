import assert from 'node:assert/strict'
import test from 'node:test'
import { collectLibrary } from '../collections/library.mjs'
import { drawingKind, keyOf } from '../lib/changes.mjs'
import { drawingAtSize } from '../lib/drawing.mjs'
import { dotRows, peakCoverage } from '../scripts/repetitions.mjs'

const { gallery } = collectLibrary()
const get = id => gallery.find(i => keyOf(i) === id)

test('separate dots can still have unequal visual weight', () => {
  const dots = dotRows('M6.4 9a.35 .35 0 1 0 .7 0 .35 .35 0 1 0-.7 0' +
    'M11.65 9a.35 .35 0 1 0 .7 0 .35 .35 0 1 0-.7 0' +
    'M16.9 9a.35 .35 0 1 0 .7 0 .35 .35 0 1 0-.7 0')
  const [left, middle, right] = dots[0].map(p => peakCoverage(p, 16))
  assert.equal(left, right)
  assert.ok(left - middle > .2)
  assert.equal(dotRows('M8 11h.01M12 11h.01M16 11h.01').length, 1)
  assert.deepEqual(dotRows('M8 11h.01M12 11h.01M12 17h.01'), [])
})

test('the standard keyboard has two matching rows, the compact one has three equal keys', () => {
  const item = get('interface/keyboard')
  const [first, second] = dotRows(item.d)
  assert.equal(first.length, 4)
  assert.deepEqual(first.map(([x, , r]) => [x, r]), second.map(([x, , r]) => [x, r]))
  const [keys] = dotRows(drawingAtSize(item, 16))
  assert.equal(keys.length, 3)
  assert.equal(keys[1][0], 12)
  assert.equal(keys[0][0] + keys[2][0], 24)
  assert.equal(new Set(keys.map(p => peakCoverage(p, 16))).size, 1)
  for (const size of [14, 16, 18]) {
    const peaks = keys.map(p => peakCoverage(p, size))
    assert.ok(Math.min(...peaks) > .6)
  }
})

test('equal dots in a line stay visible and even at the primary control size', () => {
  for (const item of gallery) {
    if (drawingKind(item) !== 'interface') continue
    const path = drawingAtSize(item, 16)
    for (const group of dotRows(path)) {
      const peaks = group.map(p => peakCoverage(p, 16))
      const min = Math.min(...peaks)
      const label = keyOf(item) + ' ' + JSON.stringify(group)
      assert.ok(min >= .4, label + ' has a faint dot')
      assert.ok(Math.max(...peaks) - min <= .125, label + ' has uneven dots')
    }
  }
})
