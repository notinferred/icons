import test from 'node:test'
import assert from 'node:assert/strict'
import { clean, controlTitles, searchRank, searchSections, searchText } from '../preview/names.js'
import { collectLibrary } from '../collections/library.mjs'
import { controlSvg } from '../collections/render.mjs'
import { compareCatalogs, drawingKind, remember, restore } from '../lib/changes.mjs'
import { toSvg } from '../lib/drawing.mjs'
import { collect, sha256, snapshot } from '../scripts/packs.mjs'
import { filledAt, inkBounds, overhangs, segments, shortJoins } from '../scripts/geometry.mjs'

const { gallery, packs, controls, weights, categories } = collectLibrary()
const core = packs.find(p => p.kind === 'interface').icons
const ui = packs.find(p => p.kind === 'ui')
const rows = new Map(controls.items.map(item => [item.id, item]))
const chosen = id => rows.get(id).drawing

test('each UI name resolves once and all Material aliases still resolve', () => {
  assert.equal(controls.version, '2.0.0')
  assert.equal(Object.keys(controls.themes).length, 25)
  assert.equal(rows.size, 980)
  assert.equal(rows.size, controls.items.length)
  assert.equal(Object.keys(controls.material).length, 1128)
  assert.deepEqual(packs.map(p => p.kind), ['interface', 'core', 'extra', 'tools', 'ui'])
  assert.equal(Object.keys(ui.icons).length, 614)
  assert.equal(Object.keys(ui.aliases).length, 366)
  assert.deepEqual(new Set(Object.keys(weights)), new Set(rows.keys()))
  assert.equal(new Set(ui.solid).size, ui.solid.length)
  const lookup = id => ui.aliases[id] ? 'interface/' + ui.aliases[id] : 'ui/' + id
  for (const [alias, id] of Object.entries(controls.material)) {
    assert.ok(rows.has(id), alias)
    assert.ok(categories.keywords[lookup(id)].split(' ').includes(alias), alias)
  }
  const listed = new Set(categories.categories.filter(c => c.collection === 'interface').flatMap(c => c.items))
  for (const i of controls.items) {
    assert.ok(listed.has(lookup(i.id)), i.id)
    assert.ok(i.label.trim() && controls.themes[i.group], i.id)
    assert.equal(Object.hasOwn(ui.icons, i.id), !i.base, i.id)
    assert.equal(ui.aliases[i.id], i.base, i.id)
    if (i.base) {
      assert.equal(i.drawing.d, core[i.base])
      assert.ok(!ui.solid.includes(i.id))
    } else {
      assert.equal(ui.icons[i.id], weights[i.id].standard ?? i.drawing.d)
      assert.equal(ui.solid.includes(i.id), !!weights[i.id].standard)
    }
  }
})

test('Animals lists every animal once and shares Bird and Fish with Nature', () => {
  const category = id => categories.categories.find(c => c.id === id)
  const animals = category('ui-animals')
  const nature = category('ui-nature')
  const shared = ['ui/bird', 'interface/fish']
  const own = controls.items.filter(i => i.group === 'animals').map(i => 'ui/' + i.id)
  assert.equal(animals.items.length, 30)
  assert.deepEqual(new Set(animals.items), new Set([...own, ...shared]))
  assert.deepEqual(animals.sections.flatMap(s => s.items), animals.items)
  for (const key of shared) assert.ok(nature.items.includes(key))
  for (const [id, term] of Object.entries({ rabbit: 'bunny', chicken: 'hen', deer: 'stag', bee: 'pollinator' })) {
    assert.ok(categories.keywords['ui/' + id].split(' ').includes(term), term)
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
})

test('attachments preserve the common body and use the same control geometry', () => {
  const cog = core['user-round-cog']
  const cut = cog.indexOf('M14.75 18')
  assert.ok(cut > 0)
  const secondHead = core.users.slice(core.users.indexOf('M15.5 3.5'), core.users.indexOf('M16.5 14.5'))
  assert.ok(secondHead)
  const people = cog.slice(0, cut) + secondHead
  assert.ok(chosen('people-plus').d.startsWith(people))
  assert.equal(chosen('team-settings').d, people + cog.slice(cut))
  assert.ok(chosen('file-pdf').d.startsWith(core.file))
  // The exposed parts of Globe end before the clock or magnifier. Both
  // meridians follow the same cubic up to the edge of the clear space.
  const globe = chosen('timezone').d.split('M12.25 17a')[0]
  assert.match(globe, /A9\.5 9\.5/)
  assert.ok(chosen('travel-explore').d.startsWith(globe))
  for (const name of ['chess-bishop', 'chess-king', 'hippo', 'satellite-dish', 'skating', 'handyman']) {
    assert.deepEqual(shortJoins(chosen(name).d), [], name)
  }
})

test('expanded weights keep important openings and leave no fragments behind modifiers', () => {
  const contours = {
    wheat: 6, theater: 8, gears: 5, 'piggy-bank': 4, tags: 5, hippo: 7,
    'people-plus': 5, 'team-settings': 6, 'delete-sweep': 6, highlighter: 4, 'file-pdf': 5
  }
  for (const [id, count] of Object.entries(contours)) {
    for (const [style, path] of Object.entries(weights[id])) {
      assert.equal(path.split('M').length - 1, count, id + ' ' + style)
    }
  }
  for (const path of Object.values(weights['piggy-bank'])) assert.ok(filledAt(path, 15.75, 10.8))
  for (const id of ['people-plus', 'team-settings']) {
    for (const path of Object.values(weights[id])) assert.ok(!filledAt(path, 22.23, 20.87), id)
  }
})

test('check edges and joins on each painted layer, then check the expanded weights', () => {
  function check(d, pen, margin, name, transform) {
    const [x, y, right, bottom] = inkBounds(d, pen, transform)
    assert.ok(Math.min(x, y, 24 - right, 24 - bottom) >= margin - .001, name)
  }
  for (const i of controls.items) {
    const drawing = i.drawing
    const [a, b, c, e, x, y] = drawing.m ?? [1, 0, 0, 1, 0, 0]
    // Only uniform optical scaling and translation are used in this set.
    assert.ok(a === e && a > 0 && b === 0 && c === 0, i.id)
    const transform = ([u, v]) => [a * u + x, e * v + y]
    for (const key of ['d', 'b', 'df', 'v']) {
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

function searchTerms(key) {
  const drawing = gallery.find(i => i.pack + '/' + i.id === key)
  return searchText(drawing, categories.keywords[key])
}

test('networking joins the core and UI collections under searchable tasks', () => {
  const { items, sections } = categories.categories.find(c => c.id === 'network')
  assert.deepEqual(sections.flatMap(s => s.items), items)
  const terms = {
    'wifi-lock': 'wi-fi', 'signal-low': 'cellular', 'arrow-up-down': 'mobile data',
    'mobile-data-off': 'mobile data off', hotspot: 'tethering', 'globe-shield': 'vpn', 'shield-key': 'credentials',
    router: 'access point', 'ui/network-switch': 'switching', 'ui/sim-card': 'mobile data',
    'ui/cell-tower': 'cellular', 'ui/plane': 'airplane mode', 'ui/hub': 'star topology',
    'ethernet-port': 'rj45', 'ui/travel-explore': 'dns lookup', waypoints: 'traceroute',
    gateway: 'gateway', vlan: 'virtual lan', 'port-forwarding': 'port forwarding',
    latency: 'round trip', 'packet-loss': 'packet loss', gauge: 'bandwidth'
  }
  for (const [id, term] of Object.entries(terms)) {
    const key = id.includes('/') ? id : 'interface/' + id
    assert.ok(items.includes(key), key)
    assert.ok(searchTerms(key).includes(term), term)
  }
  assert.ok(!searchTerms('interface/shield-key').includes('vpn'))
  const globe = chosen('travel-explore').d.split('M13.25 16.5a')[0]
  assert.ok(core['globe-lock'].startsWith(globe))
})

test('search distinguishes masonry, network firewalls and the two keyhole drawings', () => {
  for (const [phrase, id] of [['wall', 'bricks'], ['brick wall', 'bricks'], ['key hole', 'keyhole'],
    ['shield wall', 'shield-wall'], ['circle keyhole', 'circle-keyhole']]) {
    const hits = gallery.filter(i => i.pack === 'interface')
      .map(i => ({ ...i, search: searchTerms('interface/' + i.id) }))
      .filter(i => i.search.includes(phrase))
      .sort((a, b) => searchRank(a, phrase) - searchRank(b, phrase))
    assert.equal(hits[0].id, id, phrase)
  }
})

test('network controls match complete phrases for connection states and management', () => {
  const phrases = {
    wifi: ['Wi-Fi wireless network', 'Wi-Fi full'],
    'wifi-off': ['Wi-Fi off', 'Wi-Fi disabled'],
    'wifi-lock': ['Wi-Fi lock', 'secure Wi-Fi'],
    'wifi-check': ['Wi-Fi connected', 'wifi connected'],
    'wifi-alert': ['Wi-Fi alert', 'Wi-Fi limited'],
    'wifi-x': ['Wi-Fi unavailable', 'Wi-Fi disconnected'],
    'wifi-low': ['Wi-Fi low', 'weak Wi-Fi'],
    'wifi-medium': ['Wi-Fi medium'],
    'hotspot-off': ['mobile hotspot off', 'personal hotspot off'],
    signal: ['four bars', '4 bars'],
    'signal-high': ['cellular signal high', 'cellular high', '3 bars'],
    'signal-medium': ['cellular signal medium', 'cellular medium', '2 bars'],
    'signal-low': ['cellular signal low', 'weak cellular signal', '1 bar'],
    'signal-off': ['cellular signal off', 'cellular off'],
    'signal-x': ['no cellular signal', 'no service'],
    'arrow-up-down': ['cellular data on', 'mobile data on'],
    'mobile-data-off': ['cellular data off', 'mobile data off'],
    'ethernet-port-off': ['Ethernet off', 'Ethernet port disabled'],
    'globe-shield': ['VPN connection', 'virtual private network', 'secure tunnel', 'world shield'],
    firewall: ['firewall rules', 'network firewall'],
    'network-link-x': ['network link down'],
    'network-search': ['network scan', 'network discovery'],
    'network-cog': ['network management', 'network settings']
  }
  for (const [id, terms] of Object.entries(phrases)) {
    const words = searchTerms('interface/' + id)
    for (const term of terms) assert.ok(words.includes(term.toLowerCase()), term + ' → ' + id)
  }
})

test('electronics collects components, embedded systems, PCB layout and bench instruments', () => {
  const { items, sections } = categories.categories.find(c => c.id === 'electronics')
  assert.deepEqual(sections.flatMap(s => s.items), items)
  for (const [id, title] of Object.entries(controlTitles)) {
    assert.ok(searchTerms('interface/' + id).includes(clean(title)), title)
  }
  const phrases = {
    potentiometer: 'variable resistor', 'capacitor-polarized': 'electrolytic capacitor',
    led: 'light emitting diode', 'op-amp': 'operational amplifier', 'ui/breaker': 'circuit breaker',
    'transistor-npn': 'npn transistor', 'transistor-pnp': 'pnp transistor',
    'mosfet-n': 'n-channel mosfet', 'mosfet-p': 'p-channel mosfet',
    'wire-junction': 'connected wires', 'wire-crossing': 'crossing wires',
    cpu: 'microcontroller', 'chip-write': 'flash firmware', 'chip-read': 'read firmware',
    'integrated-circuit': 'ic chip', 'pin-header': 'gpio pins', 'data-bus': 'data bus',
    pcb: 'printed circuit board', 'pcb-pad': 'smd pad', 'pcb-via': 'place via',
    'pcb-trace': 'route tracks', 'pcb-airwire': 'ratsnest', 'pcb-footprint': 'place footprint',
    'copper-pour': 'copper pour', layers: 'pcb layers', 'ui/snap-grid': 'snap to grid',
    'ui/square-wave': 'square wave', oscilloscope: 'scope', multimeter: 'dmm',
    'logic-analyzer': 'logic analyser', 'bench-supply': 'dc supply',
    'test-probe': 'test probe', 'soldering-iron': 'soldering iron'
  }
  for (const [id, phrase] of Object.entries(phrases)) {
    const key = id.includes('/') ? id : 'interface/' + id
    assert.ok(items.includes(key), key)
    assert.ok(searchTerms(key).includes(phrase), phrase)
  }
})

test('gate phrases and transistor types outrank partial matches', () => {
  const indexed = gallery.map(i => ({ ...i, search: searchText(i, categories.keywords[i.pack + '/' + i.id]) }))
  const gates = ['and', 'nand', 'nor', 'or', 'xor', 'xnor', 'not', 'buffer']
  const expected = gates.map(gate => 'logic-' + gate).sort()
  const { sections } = categories.categories.find(c => c.id === 'electronics')
  for (const phrase of ['logic gate', 'logic gates']) {
    assert.deepEqual(indexed.filter(i => i.search.includes(phrase)).map(i => i.id).sort(), expected)
  }
  for (const gate of gates) {
    for (const q of [gate, clean(gate + '  GATE')]) {
      const matches = indexed.filter(i => i.search.includes(q)).sort((a, b) => searchRank(a, q) - searchRank(b, q))
      assert.equal(matches[0].id, 'logic-' + gate, q)
      const key = 'interface/' + matches[0].id
      const order = searchSections(sections, key, searchRank(matches[0], q))
      assert.ok(order[0].items.includes(key), q)
      assert.ok(matches.slice(1).every(i => searchRank(i, q) > searchRank(matches[0], q)), q)
    }
  }
  for (const type of ['npn', 'pnp']) {
    const matches = indexed.filter(i => i.search.includes(type)).sort((a, b) => searchRank(a, type) - searchRank(b, type))
    assert.equal(matches[0].id, 'transistor-' + type)
  }
  const or = indexed.find(i => i.id === 'logic-or')
  assert.ok(searchRank(or, 'or-gate') < searchRank(or, 'or gate'))
  assert.ok(searchRank(or, 'or gate') < searchRank(or, 'or'))
  assert.equal(searchSections(sections, 'interface/logic-or', searchRank(or, 'log')), sections)
  assert.equal(sections[0].name, 'Components')
  for (const [q, id] of [['or', 'oracle'], ['and', 'android'], ['not', 'not-equal']]) {
    assert.ok(indexed.some(i => i.id === id && i.search.includes(q)), id)
  }
  const github = indexed.find(i => i.sites?.includes('github.com'))
  assert.equal(searchRank(github, 'github.com'), searchRank(or, 'logic-or'))
})
