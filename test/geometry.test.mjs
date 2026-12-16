import assert from 'node:assert/strict'
import test from 'node:test'
import { drawingAtSize, smallLimit } from '../lib/drawing.mjs'
import { collect, iconKey } from '../scripts/packs.mjs'
import { filledAt, overhangs, segments } from '../scripts/geometry.mjs'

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

test('reject empty moves, repeated contours and zero-length lines and arcs', () => {
  for (const item of gallery) {
    for (const d of [item.d, item.small].filter(Boolean)) {
      const parts = segments(d)
      let cursor, start, first
      const contours = new Set()
      for (const [i, [op, ...args]] of parts.entries()) {
        const point = op === 'Z' ? start : args.slice(-2)
        if (op === 'M') {
          first = i
          start = point
          assert.ok(parts[i + 1] && !['M', 'Z'].includes(parts[i + 1][0]), item.id)
        }
        if (op === 'Z') assert.notEqual(parts[i - 1][0], 'Z', item.id)
        if (!parts[i + 1] || parts[i + 1][0] === 'M') {
          const shape = JSON.stringify(parts.slice(first, i + 1))
          assert.ok(!contours.has(shape), item.id + ' repeats a contour')
          contours.add(shape)
        }
        if (op === 'L' || op === 'A') assert.notDeepEqual(point, cursor, item.id)
        if (op === 'A') assert.ok(args[0] > 0 && args[1] > 0, item.id)
        cursor = point
      }
    }
  }
})

test('filled artwork preserves the openings and ink that identify the mark', () => {
  // Repeating an inner path fills a hole again under SVG's nonzero rule.
  const box = 'M2 2H22V22H2Z'
  const hole = 'M7 7V17H17V7Z'
  assert.equal(filledAt(box + hole, 12, 12), false)
  assert.equal(filledAt(box + hole + hole, 12, 12), true)
  function inspect(key, gaps, ink) {
    const item = byKey.get(key)
    for (const d of [item.d, item.small].filter(Boolean)) {
      for (const [x, y] of gaps) assert.equal(filledAt(d, x, y), false, key + ' gap at ' + [x, y])
      for (const [x, y] of ink) assert.equal(filledAt(d, x, y), true, key + ' ink at ' + [x, y])
    }
  }
  inspect('services/massoutage', [[4, 12], [8, 12], [16, 12], [20, 12]],
    [[2, 12], [6, 12], [12, 12], [18, 12], [22, 12]])
  inspect('services/keypaste', [[12, 12], [12, 17], [12, 20]], [[12, 6]])
  inspect('services/spotify', [[12, 9], [12, 12], [12, 14.4]], [[12, 6], [12, 10.5], [12, 13.3], [12, 16]])
  inspect('services/accuweather', [[12, 6], [12, 18], [6, 12], [18, 12]], [[12, 12], [12, 4]])
  inspect('services/raspberrypi', [
    [7.5, 4], [16.5, 4], [7.5, 9], [12, 8.5], [16.5, 9], [5, 13.5], [9, 12.5],
    [15, 12.5], [19, 13.5], [7.5, 18], [12, 17], [16.5, 18], [12, 21]
  ], [[12, 6], [12, 12], [9.5, 18]])
  inspect('tools/apachekafka', [[9.2, 4.1], [16, 8], [9.2, 12], [16, 16], [9.2, 19.9]], [[9.2, 7], [9.2, 17]])
  inspect('tools/claudecode', [[7.6, 10], [16.4, 10]], [[12, 10]])
  inspect('tools/opentelemetry', [[13.9, 14.8]], [[15.5, 14.8]])
  inspect('tools/bullmq', [[4.4, 11.4], [5.6, 16], [11, 16.5], [14.5, 13.9]],
    [[2, 16], [9.4, 16.5], [14.5, 15.4], [13, 10], [17, 9], [20, 12]])
  inspect('tools/nodecron', [[8.4, 12], [15.6, 12], [4.6, 12], [19.4, 12], [12, 7], [12, 17]],
    [[3, 12], [12, 12], [21, 12]])
  inspect('tools/temporal', [[12, 5], [5, 12], [12, 12]], [[12, 2], [12, 8.5]])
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
  const tool = byKey.get('tools/cronradar')
  assert.equal(site.d, tool.d)
  for (const item of [site, tool]) {
    assert.equal(item.accent, '#4B93FF')
    assert.equal(item.source, 'https://cronradar.com/icon.svg')
    for (let i = 0; i < 8; i++) {
      const angle = i * Math.PI / 4
      const check = radius => filledAt(item.d, 12 + radius * Math.cos(angle), 12 + radius * Math.sin(angle))
      assert.equal(check(8), true, 'Seven arms and a dot')
      assert.equal(check(5), i !== 7, 'The dot is separate')
    }
    assert.equal(filledAt(item.d, 12, 12), true)
  }
  for (const [tool, website] of [['codex', 'openai'], ['githubcopilot', 'copilot'], ['curl', 'curlconverter']]) {
    assert.notEqual(byKey.get('tools/' + tool).d, byKey.get('services/' + website).d)
  }
})
