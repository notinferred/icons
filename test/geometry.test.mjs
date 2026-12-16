import assert from 'node:assert/strict'
import test from 'node:test'
import { drawingAtSize, smallLimit } from '../lib/drawing.mjs'
import { collect, iconKey } from '../scripts/packs.mjs'
import { overhangs, segments } from '../scripts/geometry.mjs'

const { gallery, packs } = collect()
const byKey = new Map(gallery.map(item => [iconKey(item), item]))

test('joins stop on the contour, including oblique, curved and same-path joins', () => {
  assert.deepEqual(overhangs('M2 8h20M7 3v5.5'), [[7, 8.5]])
  assert.deepEqual(overhangs('M3 3 21 21M5 13q2.5-2.5 6.5-2.5'), [[11.5, 10.5]])
  assert.deepEqual(overhangs('M2.5 4h3l2.5 11h10l3-8H6'), [[6, 7]])
  assert.deepEqual(overhangs('M12 6q6 0 6 6v3q0 6-6 6T6 15v-3q0-6 6-6ZM7 9Q3 9 3 6'), [[7, 9]])
  assert.deepEqual(overhangs('M2 8h20M7 3v5M12 3v7M16 3v2'), [])
  assert.deepEqual(overhangs('M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0ZM12 1v1.5'), [[12, 2.5]])
})

test('check every interface outline for a cap protruding past a crossing', () => {
  for (const item of gallery.filter(i => i.pack === 'interface')) {
    assert.deepEqual(overhangs(item.d), [], item.id)
    if (item.small) assert.deepEqual(overhangs(item.small), [], 'small ' + item.id)
  }
})

test('keep path data free of empty moves, straight segments and arcs', () => {
  for (const item of gallery) {
    for (const d of [item.d, item.small].filter(Boolean)) {
      const parts = segments(d)
      let cursor, start
      for (const [i, [op, ...args]] of parts.entries()) {
        const point = op === 'Z' ? start : args.slice(-2)
        if (op === 'M') {
          start = point
          assert.ok(parts[i + 1] && !['M', 'Z'].includes(parts[i + 1][0]), item.id)
        }
        if (op === 'L' || op === 'A') assert.notDeepEqual(point, cursor, item.id)
        if (op === 'A') assert.ok(args[0] > 0 && args[1] > 0, item.id)
        cursor = point
      }
    }
  }
})

test('small drawings are opt-in and never replace the standard pack entry', () => {
  assert.equal(smallLimit, 18)
  const iris = byKey.get('services/keypaste')
  assert.equal(iris.small, undefined)
  for (const item of gallery) {
    assert.equal(drawingAtSize(item, 16), item.small ?? item.d)
    assert.equal(drawingAtSize(item, 18), item.small ?? item.d)
    assert.equal(drawingAtSize(item, 19), item.d)
    assert.equal(drawingAtSize(item, 48), item.d)
    if (!item.small) continue
    assert.ok(item.smallReason)
    assert.notEqual(item.d, item.small)
    const { icons } = packs.find(p => p.kind === item.pack)
    const standard = Array.isArray(icons) ? icons.find(([id]) => id === item.id)[2] : icons[item.id]
    assert.equal(standard, item.d)
  }
})

test('the live CronRadar mark stays in sync across packs and distinct tools keep their symbols', () => {
  const site = byKey.get('services/cronradar')
  assert.deepEqual(site.sites, ['cronradar.com'])
  assert.equal(site.d, byKey.get('tools/cronradar').d)
  for (const [tool, website] of [['codex', 'openai'], ['githubcopilot', 'copilot'], ['curl', 'curlconverter']]) {
    assert.notEqual(byKey.get('tools/' + tool).d, byKey.get('services/' + website).d)
  }
})
