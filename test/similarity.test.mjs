import assert from 'node:assert/strict'
import test from 'node:test'
import { changedArea, indexMasks, overlap, percent, rank } from '../lib/similarity.mjs'

test('partial coverage counts, background does not, and only identical ink gets 100%', () => {
  assert.equal(overlap([0, 30, 10, 0], [5, 15, 20, 0]), 50 / 80)
  assert.equal(changedArea([0, 100, 255], [10, 90, 20]), 1)
  assert.equal(changedArea([9, 0], [9, 0]), 0)
  assert.equal(overlap([4, 0], [0, 4]), 0)
  assert.equal(overlap([1, 255], [1, 255]), 1)
  assert.equal(percent(1), '100%')
  assert.equal(percent(0.999999), '>99.9%')
  assert.equal(percent(0.4937), '49.4%')
  assert.throws(() => overlap([0], [0]))
  assert.throws(() => overlap([1], [1, 0]))
  assert.throws(() => indexMasks([{}], new Uint8Array(4), 2))
})

test('the bounded ranking agrees exactly with every pixel comparison, including ties', () => {
  let seed = 928
  const random = () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) >>> 24
  for (const side of [12, 16, 19, 48, 96]) {
    const items = Array.from({ length: 32 }, (_, i) => ({ base: i % 3 }))
    const samples = Uint8Array.from({ length: items.length * side * side }, (_, i) =>
      random() > (i % 71) ? random() : 0)
    for (const i of [3, 6, 15, 23]) samples.copyWithin(i * side * side, 0, side * side)
    const index = indexMasks(items, samples, side)
    const all = []
    for (let i = 0; i < index.length; i++) {
      for (let j = i + 1; j < index.length; j++) {
        all.push({ i, j, score: overlap(index[i].ink, index[j].ink) })
      }
    }
    all.sort((a, b) => b.score - a.score)
    for (const limit of [1, 5, 50, 500]) {
      assert.deepEqual(rank(index, { limit }), { count: all.length, pairs: all.slice(0, limit) })
    }
  }
})

test('two filters work in either order and never include self matches or repeated pairs', () => {
  const index = indexMasks(['a', 'a', 'b', 'c'].map((base, i) =>
    ({ base, pack: i < 2 ? 'tools' : 'services' })), Uint8Array.of(20, 20, 20, 20), 1)
  const left = [0, 0, 1, 1], right = [1, 0, 1, 0]
  assert.deepEqual(rank(index, { left, right }).pairs.map(({ i, j }) => [i, j]), [[2, 0], [3, 0], [3, 2]])
  assert.equal(rank(index, { left }).count, 5)
  assert.equal(rank(index, { right }).count, 5)
  assert.equal(rank(index, { group: 'different' }).count, 5)
  assert.equal(rank(index, { group: 'same' }).count, 1)
  assert.equal(rank(index, { group: 'cross' }).count, 4)
  assert.equal(rank(index, { group: 'websites' }).count, 1)
  assert.equal(rank(index, { group: 'tools' }).count, 1)
  assert.equal(rank(index, { left: [], right: [] }).count, 0)
})
