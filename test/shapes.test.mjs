import test from 'node:test'
import assert from 'node:assert/strict'
import { collectLibrary } from '../collections/library.mjs'
import { relationships } from '../lib/relationships.mjs'
import { shapeIndex } from '../scripts/shapes.mjs'
import { segments } from '../scripts/geometry.mjs'
import { assess, checkItem, gridReport, inspectDrawing } from '../scripts/grid-report.mjs'
import { geometry } from '../scripts/fit.mjs'
import { uiHash } from '../scripts/ui-sizes.mjs'

const library = collectLibrary()
const { fit, checks, index, stale } = gridReport(library)
const { icons, slots } = index
const lookup = id => fit.items.find(i => i.id === id)
const key = item => item.pack + '/' + item.id

test('each interface drawing is inspected once and brand marks keep separate rules', () => {
  const controls = library.gallery.filter(i => i.pack === 'interface' || i.pack === 'ui')
  assert.deepEqual(new Set(Object.keys(icons)), new Set(controls.map(key)))
  assert.deepEqual(Object.keys(icons), Object.keys(checks))
  assert.equal(fit.items.length, controls.length)
  assert.deepEqual(stale, [], 'Remove or recheck stale grid guidance')
  for (const [id, check] of Object.entries(checks)) {
    assert.deepEqual(check.errors, [], id)
    assert.ok(['pass', 'reviewed', 'size-limit'].includes(check.status), 'Inspect ' + id + ' with npm run check:grid')
    if (check.flags.length) assert.ok(check.note?.trim(), id)
  }
  const aliases = fit.items.flatMap(i => [i.id, ...i.aliases])
  assert.equal(new Set(aliases).size, aliases.length)
  for (const { id, base } of library.controls.items) {
    if (base) assert.ok(lookup(base).aliases.includes('ui/' + id), id)
    else assert.ok(lookup('ui/' + id), id)
  }
  assert.ok(lookup('ui/star-half').solid)
  assert.notEqual(lookup('ui/star-half').d, lookup('star-half').d)
})

test('a semantic variant, a shared contour and a symbol are distinct edges in both directions', () => {
  const graph = relationships(index)
  const square = graph.get('interface/key-square')
  assert.deepEqual(square.parents, ['interface/key'])
  assert.ok(square.sources.some(p => p.name === 'key-blade'))
  assert.ok(graph.get('interface/key').usedBy.includes('interface/key-square'))
  assert.ok(graph.get('interface/key').variants.includes('interface/key-square'))
  assert.ok(graph.get('interface/key').accepts.includes('interface/passkey'))
  assert.deepEqual(graph.get('interface/logic-xnor').parents, ['interface/logic-xor', 'interface/logic-or'])
  assert.deepEqual(graph.get('interface/clock').parents, [])
  assert.ok(graph.get('interface/clock').sources.some(p => p.name === 'round-frame'))
  const sidebar = graph.get('interface/panel-left')
  for (const name of ['sidebar-collapse', 'sidebar-expand', 'ui/sidebar-left']) {
    const key = name.includes('/') ? name : 'interface/' + name
    assert.ok(sidebar.variants.includes(key))
    assert.ok(icons[key].inherits.includes('left-panel'))
  }
  assert.equal(icons['interface/sidebar-collapse'].modifier.slot, 'sidebar-actions')
  assert.equal(icons['interface/sidebar-expand'].modifier.slot, 'sidebar-actions')
  assert.ok(icons['interface/columns'].inherits.includes('left-panel'))
  assert.ok(!sidebar.variants.includes('interface/columns'))
  assert.deepEqual(icons['interface/lock-keyhole'].inherits, ['lock-case', 'closed-shackle'])
  assert.equal(graph.get('interface/lock-keyhole').attachment.symbol, 'interface/keyhole')
  assert.equal(graph.get('interface/circle-keyhole').attachment.host, 'interface/circle')
})

test('related actions occupy one position, even when they use different symbols', () => {
  for (const family of ['file', 'folder', 'circle', 'bookmark']) {
    for (const symbol of ['heart', 'star']) {
      const item = icons['interface/' + family + '-' + symbol]
      const expected = ['file', 'folder'].includes(family) ? 'lower-right' : 'inside'
      assert.equal(slots[item.modifier.slot].position, expected)
      assert.equal(item.modifier.slot, family + '-favorites')
    }
  }
  for (const symbol of ['plus', 'minus', 'check']) {
    for (const [host, position] of [['star', 'lower-right'], ['heart', 'inside'], ['bell', 'upper-right'], ['key', 'upper-left']]) {
      const { slot } = icons['interface/' + host + '-' + symbol].modifier
      assert.equal(slot, host + '-actions')
      assert.equal(slots[slot].position, position)
      if (position !== 'inside') assert.ok(slots[slot].reason)
    }
  }
  assert.deepEqual(slots['file-favorites'].anchor, slots['folder-favorites'].anchor)
  const lock = lookup('lock-keyhole')
  assert.deepEqual(segments(lock.layers.standard.keyhole), segments(lock.d).slice(14))
  assert.deepEqual(segments(lock.layers.standard.keyhole), segments(
    'M11.25 14a.75 .75 0 1 0 1.5 0 .75 .75 0 1 0-1.5 0M12 14.5l-1 3.25h2Z'))
})

test('reject moved geometry, unknown families, unregistered actions and cycles', () => {
  const change = (id, edit) => ({ ...library, gallery: library.gallery.map(i =>
    key(i) === id ? { ...i, d: edit(i.d) } : i) })
  assert.throws(() => shapeIndex(change('interface/key-square', d => d.replace('9.5', '9.25'))), /reuse key-blade/)
  assert.throws(() => shapeIndex(change('interface/heart-plus', d =>
    d.replace('M9.25 12h5.5M12 9.25', 'M14 18h5.5M16.75 15.25'))), /moved out/)
  const extra = { id: 'vault-star', pack: 'interface', d: 'M3 5h12' }
  assert.throws(() => shapeIndex({ ...library, gallery: [...library.gallery, extra] }), /placement family/)
  const simple = { controls: { items: [] }, gallery: ['heart', 'star'].map(id =>
    ({ id, pack: 'interface', d: 'M3 5h12' })) }
  assert.throws(() => shapeIndex(simple, api => api.variants('heart', 'missing')), /Unknown/)
  assert.throws(() => shapeIndex(simple, api => {
    api.variants('heart', 'star')
    api.variants('star', 'heart')
  }), /cycle/)
  assert.throws(() => shapeIndex(simple, api => api.slot('test', 'heart', [12, 12], 'lower-right', {})), /Invalid/)
})

test('the grid distinguishes hard errors, optical review and fixed filled artwork', () => {
  const inspect = (path, solid = false) =>
    inspectDrawing(path, geometry(path, 'trial', false, solid), 'square', fit.keylines.square[2], solid)
  assert.ok(inspect('M1 4h20').errors.includes('margin'))
  assert.ok(inspect('M2 8h20M7 3v5.5').errors.includes('overhang'))
  assert.ok(inspect('M5 3h13M5 20h13').flags.includes('open'))
  assert.ok(inspect('M5 3h13M5 5h13').flags.includes('narrow'))
  assert.ok(inspect('M3 3h5v5H3Z').flags.includes('centre'))
  assert.ok(inspect('M8 8h8v8H8Z').flags.includes('reach'))
  assert.deepEqual(inspect('M1 1H23V23H1Z', true).errors, [])
  assert.equal(geometry(lookup('ui/dog').d, 'ui/dog', false, true).gap, null)
  const alarm = lookup('alarm-clock')
  const wrong = alarm.d.replace('M4 13', 'M4 12')
  assert.ok(inspectDrawing(wrong, geometry(wrong, alarm.id), 'alarm', fit.keylines.alarm[2]).errors.includes('registration'))
  assert.ok(checks['ui/dog'].sizes.includes(16))
})

test('old measurements and old inspection notes cannot approve a changed drawing', () => {
  const item = lookup('file-star')
  const original = checkItem(item, 'page', fit)
  const note = { text: 'Preserve the corner.', fingerprint: original.fingerprint }
  assert.equal(assess(original, note, item).status, 'reviewed')
  const changed = checkItem({ ...item, d: item.d + 'M6 14h3' }, 'page', fit)
  assert.equal(assess(changed, note, item).status, 'review')
  assert.equal(assess(original, undefined, item).status, 'review')
  assert.equal(assess({ ...original, errors: ['margin'] }, note, item).status, 'fail')
  assert.ok(checkItem(item, 'page', { ...fit, aligned: null }).errors.includes('unmeasured'))
  const old = uiHash(library.gallery)
  assert.notEqual(old, uiHash(library.gallery.map(i => i.pack === 'ui' ? { ...i, solid: !i.solid } : i)))
})
