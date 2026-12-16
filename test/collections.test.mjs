import test from 'node:test'
import assert from 'node:assert/strict'
import { collectLibrary } from '../collections/library.mjs'
import { source } from '../collections/catalog.mjs'
import { controlSvg } from '../collections/render.mjs'
import { compareCatalogs, drawingKind, remember, restore } from '../lib/changes.mjs'
import { toSvg } from '../lib/drawing.mjs'
import { collect, sha256, snapshot } from '../scripts/packs.mjs'
import { filledAt, inkBounds, overhangs, segments, shortJoins } from '../scripts/geometry.mjs'

const { gallery, packs, review, weights, categories } = collectLibrary()
const core = packs.find(p => p.kind === 'interface').icons
const ui = packs.find(p => p.kind === 'ui')
const rows = new Map(review.items.map(item => [item.id, item]))
const selected = item => item.standard ?? item.stroke
const chosen = id => selected(rows.get(id))

test('every UI Awesome name resolves once, with all Material aliases and no other collections', () => {
  assert.equal(source.version, '2.0.0')
  assert.match(source.inputDigest, /^[a-f0-9]{64}$/)
  assert.equal(Object.keys(review.themes).length, 25)
  assert.equal(rows.size, 963)
  assert.equal(rows.size, review.items.length)
  assert.equal(Object.keys(review.material).length, 1128)
  assert.deepEqual(packs.map(p => p.kind), ['interface', 'core', 'extra', 'tools', 'ui'])
  assert.equal(Object.keys(ui.icons).length, 597)
  assert.equal(Object.keys(ui.aliases).length, 366)
  assert.deepEqual(new Set(Object.keys(weights)), new Set(rows.keys()))
  assert.equal(new Set(ui.solid).size, ui.solid.length)
  const lookup = id => ui.aliases[id] ? 'interface/' + ui.aliases[id] : 'ui/' + id
  for (const [alias, id] of Object.entries(review.material)) {
    assert.ok(rows.has(id), alias)
    assert.ok(categories.keywords[lookup(id)].split(' ').includes(alias), alias)
  }
  const listed = new Set(categories.categories.filter(c => c.collection === 'interface').flatMap(c => c.items))
  for (const i of review.items) {
    assert.ok(listed.has(lookup(i.id)), i.id)
    assert.ok(i.label.trim() && review.themes[i.group], i.id)
    assert.equal(Object.hasOwn(ui.icons, i.id), !i.base, i.id)
    assert.equal(ui.aliases[i.id], i.base, i.id)
    if (i.base) {
      assert.equal(i.standard.d, core[i.base])
      assert.ok(!ui.solid.includes(i.id))
    } else {
      assert.equal(ui.icons[i.id], weights[i.id].standard ?? selected(i).d)
      assert.equal(ui.solid.includes(i.id), !!weights[i.id].standard)
      if (i.changed) assert.ok(i.note?.trim(), i.id)
    }
  }
})

test('reuse the actual key, phone and truck geometry and keep different meanings distinct', () => {
  assert.equal(ui.aliases.key, 'key')
  assert.equal(chosen('key').d, core.key)
  assert.ok(chosen('api-key').d.startsWith(core.key))
  for (const name of ['call', 'phone-incoming', 'phone-outgoing', 'phone-missed']) {
    assert.ok(chosen(name).d.startsWith(core.phone), name)
  }
  for (const name of ['moving-truck', 'ambulance']) assert.ok(chosen(name).d.startsWith(core.truck))
  assert.ok(chosen('delivery-fast').d.includes(core.truck.slice(core.truck.indexOf('M14 9'))))
  assert.equal(chosen('no-smoking').b, core.ban)
  for (const name of ['box', 'radio', 'stop']) {
    assert.ok(ui.icons[name] && core[name], name)
    assert.notEqual(ui.icons[name], core[name])
  }
  for (const name of ['skiing', 'bridge', 'saw', 'gears', 'forklift', 'hand-truck', 'flatbed-cart']) {
    assert.deepEqual(shortJoins(chosen(name).d), [], name)
  }
  // The three sharp inside corners stay solid in every expanded weight.
  for (const d of [weights.saw.regular, weights.saw.bold]) {
    for (const [x, y] of [[17.75, 13.75], [16.5, 16.25], [14, 15]]) assert.ok(filledAt(d, x, y))
  }
  assert.deepEqual(review.items.filter(i => i.prior).map(i => i.base).sort(),
    ['phone', 'phone-call', 'phone-incoming', 'phone-off', 'phone-outgoing', 'smartphone', 'tablet'])
  for (const i of review.items.filter(i => i.prior)) {
    assert.ok(i.changed)
    assert.notEqual(i.prior, i.standard.d)
  }
})

test('check edges and joins on each painted layer, then check the expanded weights', () => {
  function check(d, pen, margin, name, transform) {
    const [x, y, right, bottom] = inkBounds(d, pen, transform)
    assert.ok(Math.min(x, y, 24 - right, 24 - bottom) >= margin - .001, name)
  }
  for (const i of review.items) {
    const drawing = selected(i)
    const [a, b, c, e, x, y] = drawing.m ?? [1, 0, 0, 1, 0, 0]
    // Only uniform optical scaling and translation are used in this set.
    assert.ok(a === e && a > 0 && b === 0 && c === 0, i.id)
    const transform = ([u, v]) => [a * u + x, e * v + y]
    for (const key of ['d', 'small', 'b', 'df', 'v']) {
      const d = drawing[key]
      if (!d) continue
      const name = i.id + ' ' + key
      check(d, key === 'df' ? 0 : 1.6 * a, 1, name, transform)
      if (key !== 'df') assert.deepEqual(overhangs(d), [], name)
      let point
      for (const [op, ...args] of segments(d)) {
        const next = args.slice(-2)
        if (op === 'L' || op === 'A') assert.notDeepEqual(point, next, name)
        point = next
      }
    }
    for (const [style, d] of Object.entries(weights[i.id])) {
      // A two-unit pen adds up to .2 units on each side of Standard.
      check(d, 0, style === 'bold' ? .8 : 1, i.id + ' ' + style)
      for (const contour of d.split('M').slice(1)) {
        assert.ok(contour.endsWith('Z'), i.id + ' ' + style)
      }
    }
  }
})

test('single-ink exports need no masks and repeated editable instances get distinct cutouts', () => {
  for (const i of gallery.filter(i => i.pack === 'ui')) {
    assert.equal(i.accent, undefined)
    const svg = toSvg(drawingKind(i), i.d)
    assert.doesNotMatch(svg, /<mask|url\(|#[0-9a-f]/i)
    assert.equal(svg.includes('stroke-width="1.6"'), !i.solid)
    assert.ok(svg.includes('currentColor'))
  }
  assert.throws(() => toSvg('ui', weights.saw.bold, '#4B93FF'))
  const item = rows.get('no-smoking')
  const pair = ['left', 'right'].map(instance => controlSvg(item, { instance })).join('')
  for (const name of ['left', 'right']) {
    const id = 'cut-no-smoking-' + name + '-standard'
    assert.ok(pair.includes('id="' + id + '"') && pair.includes('url(#' + id + ')'))
  }
  assert.throws(() => controlSvg(item, { instance: '" onload="' }))
  assert.throws(() => controlSvg(item, { weight: NaN }))
})

test('catalog comparison adds only distinct UI drawings and round trips both ink modes', async () => {
  const first = collect()
  assert.deepEqual(first.packs, packs.slice(0, 4))
  const current = snapshot(gallery)
  const added = compareCatalogs(snapshot(first.gallery), current)
  assert.equal(added.length, Object.keys(ui.icons).length)
  for (const item of added) {
    assert.match(item.key, /^ui\//)
    assert.deepEqual(item.changes, ['added'])
  }
  const copy = remember(gallery, sha256(JSON.stringify(current) + '\n'))
  assert.deepEqual(await restore(copy), current)
  copy.icons.find(i => i.pack === 'ui' && i.solid).solid = false
  await assert.rejects(restore(copy), /ink mode/)
})
