import assert from 'node:assert/strict'
import test from 'node:test'
import { collectLibrary } from '../collections/library.mjs'
import { drawingKind, keyOf } from '../lib/changes.mjs'
import { drawingAtSize } from '../lib/drawing.mjs'
import { dotDetails, dotRows, peakCoverage } from '../scripts/repetitions.mjs'

const { gallery } = collectLibrary()
const get = id => gallery.find(i => keyOf(i) === id)

test('a dot narrower than the pen uses round caps at the seam', () => {
  // Z turns the two caps into a join. That can leave a hollow eye when enlarged.
  const eye = 'M15.77 11a.23 .23 0 1 0 .46 0 .23 .23 0 1 0-.46 0'
  assert.equal(dotDetails(eye + 'Z')[0].closed, true)
  assert.equal(dotDetails(eye)[0].closed, false)
  assert.deepEqual(dotDetails('M5 8a2 2 0 1 0 4 0 2 2 0 1 0-4 0Z'), [])
  for (const item of gallery) {
    if (drawingKind(item) !== 'interface') continue
    for (const d of [item.d, item.small].filter(Boolean)) {
      assert.deepEqual(dotDetails(d).filter(dot => dot.closed), [], keyOf(item))
    }
  }
})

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

test('the five dots of a die are solid, equal at 16 px and two units clear of the frame', () => {
  const { d, small } = get('interface/dice')
  assert.equal(small, undefined)
  const dots = dotDetails(d)
  assert.equal(dots.length, 5)
  assert.ok(dots.every(dot => !dot.closed))
  const points = dots.map(dot => dot.point)
  const middle = points.find(([x, y]) => x === 12 && y === 12)
  assert.ok(middle)
  for (const [x, y, r] of points) {
    assert.equal(r, middle[2])
    assert.ok(points.some(([u, v]) => u === 24 - x && v === y))
    // The inner edge of the frame is .8 units inside its centreline.
    assert.ok(Math.min(x, y, 24 - x, 24 - y) - 3.8 - (r + .8) >= 2)
    if (x !== 12) assert.ok(Math.hypot(x - 12, y - 12) - 2 * (r + .8) >= 2)
  }
  const peaks = points.map(p => peakCoverage(p, 16))
  assert.equal(new Set(peaks).size, 1)
  assert.ok(peaks[0] >= .6)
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
