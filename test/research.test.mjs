import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { collect, iconKey } from '../scripts/packs.mjs'
import { drawingGuides, drawingHash, junctions, wideSpaces } from '../scripts/fit.mjs'
import { clearBands, closestGap, shallowJoins, shortJoins, segments } from '../scripts/geometry.mjs'
import { taxonomy } from '../scripts/taxonomy.mjs'

const { gallery, packs } = collect()
const byKey = new Map(gallery.map(i => [iconKey(i), i]))
const ui = gallery.filter(i => i.pack === 'interface')
const read = name => readFileSync(new URL('../research/' + name, import.meta.url), 'utf8')
const review = JSON.parse(read('review.json'))
const weights = JSON.parse(read('weights.json'))
const guides = drawingGuides(gallery, review, weights)

function table(name) {
  const [heading, ...rows] = read(name + '.csv').trimEnd().split(/\r?\n/)
  const keys = heading.split(',')
  return rows.map(row => {
    const values = row.split(',')
    assert.equal(values.length, keys.length, row)
    return Object.fromEntries(keys.map((k, j) => [k, values[j]]))
  })
}

test('each published comparison resolves to a real drawing or the reserved agent indicator', () => {
  const controls = table('coverage'), actions = table('actions'), tools = table('tools')
  assert.deepEqual([controls.length, actions.length, tools.length], [173, 33, 402])
  const { aliases, icons } = packs[0]
  const count = {}
  const drawn = new Set()
  for (const { name, decision, canonical } of controls) {
    count[decision] = (count[decision] ?? 0) + 1
    if (decision === 'reserved') {
      assert.equal(name, 'diamond')
      assert.equal(icons[name] ?? aliases[name], undefined)
      continue
    }
    if (decision === 'alias') assert.equal(aliases[name], canonical)
    else assert.equal(name, canonical)
    assert.ok(icons[canonical], name)
    if (decision === 'draw') drawn.add(name)
  }
  assert.deepEqual(count, { existing: 124, alias: 8, draw: 40, reserved: 1 })
  for (const { name } of actions) {
    assert.ok(icons[name], name)
    drawn.add(name)
  }
  assert.equal(drawn.size, 73)
  assert.equal(new Set(tools.map(i => i.normalized_name)).size, tools.length)
  for (const { entry } of tools) {
    assert.match(entry, /^(tools|services)\//)
    assert.ok(byKey.has(entry), entry)
  }
})

test('the alert channel download contains precisely the 11 integrations', () => {
  const selection = Object.entries(taxonomy(gallery).keywords)
    .filter(([, s]) => s.includes('alert channels')).map(([k]) => k).sort()
  assert.deepEqual(selection, [
    'services/discord', 'services/pagerduty', 'services/slack', 'services/telegram',
    'tools/datadogoncall', 'tools/googlechat', 'tools/jiraservicemanagement', 'tools/lark',
    'tools/microsoftteams', 'tools/opsgenie', 'tools/splunkoncall'
  ])
  assert.equal(new Set(selection.map(k => byKey.get(k).d)).size, selection.length)
  const group = taxonomy(gallery).categories.find(c => c.id === 'alert-channels')
  assert.deepEqual([...group.items].sort(), selection)
  assert.deepEqual(group.sections.map(s => [s.name, s.items.length]), [['On-call', 5], ['Chat', 6]])
  assert.deepEqual(group.sections.flatMap(s => s.items), group.items)
})

test('each control has construction guidance and current aligned and offset measurements', () => {
  assert.equal(ui.length, guides.items.length)
  assert.equal(guides.groups.flatMap(g => g.entries).length, ui.length)
  assert.equal(review.sha256, drawingHash(ui), 'Run node scripts/measure.mjs > research/review.json after drawing changes')
  assert.equal(weights.sha256, review.sha256, 'Repeat node scripts/measure.mjs --weights > research/weights.json')
  for (const n of review.sizes) {
    for (const scale of [1, 2]) {
      const key = [n, scale, 1.6].join('/')
      const measured = weights.counts[key]
      assert.equal(guides.aligned[key].length, measured.aligned)
      assert.equal(guides.shifted[key].length, measured.anyPhase)
      assert.ok(measured.midpoint >= measured.anyPhase)
      const phases = guides.offsets[key]
      assert.deepEqual(Object.keys(phases), ['x', 'y', 'xy'])
      const flagged = new Set([...guides.aligned[key], ...phases.x, ...phases.y, ...phases.xy])
      assert.deepEqual([...flagged].sort(), guides.shifted[key], key)
      for (const id of guides.aligned[key]) assert.ok(guides.shifted[key].includes(id), key + ' ' + id)
      for (const id of guides.shifted[key]) assert.ok(byKey.has('interface/' + id))
      for (const w of review.strokes) {
        const check = [n, scale, w].join('/')
        assert.equal(weights.counts[check].aligned, review.counts[check])
      }
    }
  }
})

test('the published stroke table matches all eight sizes at 1×', () => {
  const article = read('README.md')
  for (const n of review.sizes) {
    const values = [1.55, 1.6, 1.65, 1.7, 1.8, 2].map(pen => {
      const row = weights.counts[[n, 1, pen].join('/')]
      return row.aligned + ' / ' + row.anyPhase
    })
    assert.ok(article.includes('| ' + n + ' px | ' + values.join(' | ') + ' |'), n + ' px')
  }
})

test('measure clear strips separately from the tightest space inside each component', () => {
  const previous = 'M5 2.75H19V9H5ZM5 15H19V21.25H5ZM7 5.75h4'
  const wide = clearBands(previous)
  assert.equal(wide.length, 1)
  assert.equal((wide[0].end - wide[0].start).toFixed(1), '4.4')
  assert.ok(closestGap(previous).gap < 1.5)
  assert.deepEqual(clearBands('M2 2H22V22H2ZM7 7H17V17H7Z'), [])
  assert.deepEqual(clearBands('M2 2v20M22 2v20'), [{ axis: 'x', start: 2.8, end: 21.2 }])
  assert.deepEqual(clearBands(previous + 'M12 9v6'), [])
  const seen = new Set()
  for (const { id, standard, compact } of guides.items) {
    for (const drawing of [standard, compact].filter(Boolean)) {
      for (const [, low, high] of drawing.bands) {
        if (high - low <= 3.001) continue
        seen.add(id)
        assert.ok(wideSpaces[id]?.note, 'Review the opening on ' + id)
        assert.ok(high - low <= wideSpaces[id].limit + 0.001, 'Opening grew on ' + id)
      }
    }
  }
  assert.deepEqual(seen, new Set(Object.keys(wideSpaces)))
})

test('the composite guides fit the dials and both server trays', () => {
  const forId = id => guides.items.find(i => i.id === id)
  const frame = (id, small) => {
    const item = forId(id)
    const family = guides.groups.find(g => g.entries.some(([name]) => name === id))
    return guides.keylines[(small ? item.compact : item.standard).frame || family.frame][2]
  }
  for (const i of ui) {
    for (const compact of [false, true]) {
      if (compact && !i.small) continue
      const d = compact ? i.small : i.d
      if (/^(alarm-clock|clock-)/.test(i.id) || ['timer', 'one-time-code', 'gauge'].includes(i.id)) {
        assert.ok(d.startsWith(frame(i.id, compact)), i.id)
      }
    }
    if (/^(alarm-clock|server|registry)/.test(i.id)) {
      for (const size of [14, 16, 18, 20, 24, 32, 48]) {
        for (const density of [1, 2]) assert.ok(!guides.shifted[[size, density, 1.6].join('/')].includes(i.id), i.id)
      }
    }
  }
  const tray = frame('registry')
  assert.equal(tray, frame('server'))
  assert.ok(forId('registry').d.startsWith(tray))
  for (const id of ['server', 'registry', 'server-check', 'server-alert', 'server-cog', 'server-x']) {
    assert.deepEqual(forId(id).standard.bands, [['y', 10.8, 13.2]], id)
    assert.ok(closestGap(forId(id).d).gap >= 2, id)
  }
})

test('the ruler measures ink edges and ignores strokes joined through a third part', () => {
  assert.equal(closestGap('M2 3h10M5 6.6h7').gap.toFixed(3), '2.000')
  assert.equal(closestGap('M1 3h6M9 3h6M6 3h4'), null)
  assert.equal(closestGap('M3 3 21 21M21 3 3 21'), null)
  assert.equal(closestGap('M3 3h10M4 4h2').gap.toFixed(1), '-0.6')
  assert.equal(closestGap('M4 5a3 3 0 1 0 6 0 3 3 0 1 0-6 0ZM4 12h8').gap.toFixed(2), '2.40')
})

test('review tips and nearly tangent branches even when the anchor is exact', () => {
  const globe = byKey.get('interface/globe').d
  const pole = globe.slice(0, globe.indexOf('M12 2.5')) + 'M12 2.5c-6.75 .5-6.75 18.5 0 19 6.75-.5 6.75-18.5 0-19Z'
  assert.equal(shallowJoins(pole).length, 2)
  assert.deepEqual(shallowJoins(globe), [])
  const observed = new Set()
  for (const { id, d, small } of ui) {
    for (const path of [d, small].filter(Boolean)) {
      assert.deepEqual(shortJoins(path).filter(i => i.gap < 0.8), [], id)
      const gap = closestGap(path)
      assert.ok(!gap || gap.gap >= 0.8, id)
      for (const j of shallowJoins(path)) {
        assert.ok(j.spread > 0 && junctions[id], id + ' review ' + j.point)
        observed.add(id)
      }
    }
  }
  assert.deepEqual(observed, new Set(Object.keys(junctions)))
})

test('the compact timer and lower-right keys share the same outlines', () => {
  const compact = id => segments(byKey.get('interface/' + id).small)
  for (const id of ['passkey', 'private-key', 'folder-key', 'shield-key']) {
    assert.deepEqual(compact(id).slice(-10), compact('file-key').slice(-10))
  }
  const body = compact('timer').slice(0, -2)
  const otp = compact('one-time-code')
  assert.deepEqual(otp.slice(0, body.length), body)
  assert.equal(otp.slice(body.length).filter(([op]) => op === 'M').length, 6)
  const wrench = segments(byKey.get('interface/wrench').d)
  const pts = wrench.filter(s => s[0] !== 'Z').map(s => s.slice(-2))
  for (const [x, y] of pts) {
    assert.ok(pts.some(([a, b]) => Math.abs(x + b - 24) < 0.002 && Math.abs(y + a - 24) < 0.002),
      'unpaired wrench point ' + [x, y])
  }
})
