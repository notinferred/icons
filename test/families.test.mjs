import test from 'node:test'
import assert from 'node:assert/strict'
import { collectInterface } from '../scripts/packs.mjs'
import { segments } from '../scripts/geometry.mjs'

const { icons } = collectInterface().packs[0]
const ui = Object.fromEntries(Object.entries(icons).map(([id, d]) => [id, segments(d)]))

function startsWith(shape, ...ids) {
  for (const id of ids) assert.deepEqual(ui[id].slice(0, shape.length), shape, id)
}

function endsWith(shape, ...ids) {
  for (const id of ids) assert.deepEqual(ui[id].slice(-shape.length), shape, id)
}

test('distinct controls have distinct drawings even after expanding shorthand', () => {
  const seen = new Map()
  for (const [id, parts] of Object.entries(ui)) {
    const key = JSON.stringify(parts)
    assert.ok(!seen.has(key), id + ' duplicates ' + seen.get(key))
    seen.set(key, id)
  }
})

test('adding a detail preserves the whole base shape', () => {
  const families = {
    bookmark: 'check heart star',
    calendar: 'check days minus plus range x',
    circle: 'arrow-left arrow-right arrow-down arrow-up alert check dot heart help keyhole minus pause play plus star user x',
    bell: 'ring',
    clipboard: 'check list x',
    copy: 'plus check x',
    file: 'archive chart check code diff down image json minus plus spreadsheet terminal text up warning x',
    folder: 'check git-2 minus plus',
    heart: 'check minus plus pulse',
    key: 'plus minus check',
    phone: 'call incoming outgoing',
    shield: 'alert check lock minus plus wall x',
    square: 'check minus plus terminal x'
  }
  for (const [base, variants] of Object.entries(families)) {
    startsWith(ui[base], ...variants.split(' ').map(suffix => base + '-' + suffix))
  }
  startsWith(ui.search, 'search-x', 'zoom-in', 'zoom-out')
  for (const base of ['bell', 'calendar', 'circle', 'file', 'folder', 'shield', 'square', 'user']) {
    startsWith(ui[base + '-minus'], base + '-plus')
  }
})

test('Vault backup retains the hinges, wheel radius and top spoke of Vault', () => {
  const door = ui.vault
  const backup = ui['vault-backup']
  assert.deepEqual(backup.slice(8, 12), door.slice(10, 14))
  assert.deepEqual(backup[13].slice(0, 3), door[15].slice(0, 3))
  assert.deepEqual(backup[14], door[18])
})

test('run and notification states preserve the shared body and the attachment point', () => {
  startsWith(ui['clock-alert'].slice(0, 5), 'clock-check', 'clock-pause', 'clock-plus', 'clock-x')
  startsWith(ui['bell-dot'].slice(0, 7), 'bell-check', 'bell-minus', 'bell-plus', 'bell-z')
  startsWith(ui['server-cog'].slice(0, 22), 'server-check', 'server-alert', 'server-x')
  startsWith(ui['calendar-clock'].slice(0, 15), 'calendar-search')
  startsWith(ui['file-search'].slice(0, 11), 'file-clock')
  startsWith(ui['list-clock'].slice(0, 15), 'list-search', 'list-restart')
  startsWith(ui['git-pull-request'].slice(0, 14), 'git-pull-request-closed', 'git-pull-request-draft')
  startsWith(ui['alarm-clock'].slice(0, 4), 'alarm-clock-check', 'alarm-clock-off')
  endsWith(ui['alarm-clock'].slice(-8), 'alarm-clock-check', 'alarm-clock-off')
  endsWith(ui['file-clock'].slice(-7), 'calendar-clock', 'list-clock')
  endsWith(ui['file-search'].slice(-6), 'calendar-search', 'list-search')
  endsWith(ui['database-backup'].slice(11), 'list-restart')
  startsWith(ui.cloud, 'cloud-check', 'cloud-x', 'cloud-alert')
  startsWith(ui.heart, 'heart-pulse')
  startsWith(ui.circle, 'stop')
  startsWith(ui['circle-dashed'], 'circle-dashed-check')
  endsWith(ui['circle-check'].slice(-3), 'circle-dashed-check')
})

test('the keys share a stepped blade, a hole and one small modifier', () => {
  const blade = ui.key.slice(0, 8)
  const hole = ui.key.slice(-3)
  startsWith(blade, 'key-square')
  endsWith(hole, 'key-square')
  // The slash interrupts the shaft but the hole and tip stay in place.
  assert.deepEqual(ui['key-off'].slice(4, 7), hole)
  assert.deepEqual(ui['key-off'].slice(8, 13), blade.slice(1, 6))
  const small = ui['file-key'].slice(-10)
  endsWith(small, 'passkey', 'private-key', 'folder-key', 'shield-key')
  assert.deepEqual(ui['private-key'].slice(6, 10), ui.lock.slice(10, 14))
})

test('related controls use the same hosts and lower-right modifiers', () => {
  startsWith(ui['file-input'].slice(0, 13), 'file-output')
  startsWith(ui['folder-input'].slice(0, 11), 'folder-output')
  startsWith(ui['folder-lock'].slice(0, 9), 'folder-user', 'folder-search', 'folder-heart', 'folder-star')
  startsWith(ui['file-lock-2'].slice(0, 11), 'file-heart', 'file-star')
  endsWith(ui['file-heart'].slice(11), 'folder-heart')
  endsWith(ui['file-star'].slice(11), 'folder-star')
  startsWith(ui['star-plus'].slice(0, 9), 'star-check', 'star-minus')
  startsWith(ui.circle, 'target', 'aperture', 'contrast')
  startsWith(ui['key-minus'], 'key-plus')
  startsWith(ui.lock.slice(0, 10), 'lock-open')
  startsWith(ui.lock.slice(0, 14), 'lock-check', 'lock-keyhole')
  startsWith(ui['user-plus'].slice(0, 9), 'user-check', 'user-minus', 'user-x')
  startsWith(ui['user-lock'].slice(0, 8), 'passkey', 'user-round-cog')
  startsWith(ui['database-lock'].slice(0, 11), 'database-backup', 'database-plus', 'database-zap')
  startsWith(ui.server.slice(0, 13), 'server-cog')
  startsWith(ui.server.slice(0, 10), 'registry')
  assert.deepEqual(ui.registry.slice(10, 20), ui.server.slice(13, 23))
  startsWith(ui.cloud.slice(0, -1), 'cloud-download', 'cloud-upload')
  startsWith(ui.archive.slice(0, -2), 'archive-restore')
  startsWith(ui['file-lock-2'].slice(0, 10), 'file-search')
  endsWith(ui['folder-search'].slice(-6), 'file-search')
  startsWith(ui['rotate-ccw'], 'history', 'restore')
  startsWith(ui['app-window'].slice(0, 10), 'app-code', 'browser')
  endsWith(ui['user-lock'].slice(8), 'file-lock-2', 'folder-lock', 'clipboard-lock', 'database-lock')
  endsWith(ui['user-round-cog'].slice(8), 'server-cog')
  endsWith(ui['database-backup'].slice(11), 'vault-backup')
})

test('off strokes cross the subject on a fixed diagonal or the exact diameter of a framed dial', () => {
  for (const [id, path] of Object.entries(ui)) {
    if (!id.endsWith('-off')) continue
    if (id === 'phone-off') {
      // A descending slash would hide both ends of the diagonal receiver.
      startsWith([['M', 3, 21], ['L', 21, 3]], id)
      assert.deepEqual(path.slice(5, 10), ui.phone.slice(1, 6))
      assert.deepEqual(path.slice(-7, -1), ui.phone.slice(-9, -3))
    } else if (id === 'mobile-data-off') {
      // A descending slash cuts through both tips of the data arrows.
      startsWith([['M', 3, 21], ['L', 21, 3]], id)
      const base = ui['arrow-up-down']
      assert.deepEqual(path.slice(3, 7), base.slice(1, 5))
      assert.deepEqual(path.slice(8), base.slice(6))
      assert.deepEqual([path[2], path[7]], [['M', 16.5, 12], ['M', 7.5, 12]])
    } else if (id === 'alarm-clock-off') {
      // The clock has an interior state slot. Covering the whole canvas
      // would run through one bell and almost parallel with a foot.
      const dial = ui['alarm-clock'].slice(0, 4)
      const bellsAndFeet = ui['alarm-clock'].slice(-8)
      const slash = [['M', 6.343, 7.343], ['L', 17.657, 18.657]]
      assert.deepEqual(path, [...dial, ...slash, ...bellsAndFeet])
      assert.deepEqual(slash[1].slice(1), bellsAndFeet.at(-2).slice(1))
      for (const [, x, y] of slash) assert.ok(Math.abs(Math.hypot(x - 12, y - 13) - 8) < 0.001)
    } else {
      startsWith([['M', 3, 3], ['L', 21, 21]], id)
    }
  }
})

test('one-time code keeps the timer body and six separate dots', () => {
  const timer = ui.timer.slice(0, -2)
  startsWith(timer, 'one-time-code')
  const dots = ui['one-time-code'].slice(timer.length)
  const mark = ui['grip-horizontal'].slice(0, 3)
  assert.equal(dots.length, 6 * mark.length)
  const centres = new Set(), columns = new Set(), rows = new Set()
  for (let i = 0; i < dots.length; i += mark.length) {
    const [[move, x, y], ...arcs] = dots.slice(i, i + mark.length)
    assert.equal(move, 'M')
    centres.add(x + ',' + y)
    columns.add(x)
    rows.add(y)
    for (const [j, arc] of arcs.entries()) {
      const ref = mark[j + 1]
      assert.deepEqual(arc.slice(0, -2), ref.slice(0, -2))
      assert.equal(arc.at(-1), y)
      assert.equal((arc.at(-2) - x).toFixed(3), (ref.at(-2) - mark[0][1]).toFixed(3))
    }
  }
  assert.equal(centres.size, 6)
  assert.equal(columns.size, 3)
  assert.equal(rows.size, 2)
})

test('reception levels keep the active bands and bars in place', () => {
  endsWith(ui.wifi.slice(4), 'wifi-low')
  endsWith(ui.wifi.slice(2), 'wifi-medium')
  for (const [i, level] of ['low', 'medium', 'high'].entries()) {
    const active = ui.signal.slice(0, 2 * (i + 1))
    const inactive = [9, 14, 19].slice(i).flatMap((x, j) =>
      Array.from({ length: i + j + 2 }, (_, k) =>
        [['M', x, 20 - 5 * k], ['L', x, 18.5 - 5 * k]]).flat())
    assert.deepEqual(ui['signal-' + level], [...active, ...inactive])
  }
  startsWith(ui.signal, 'signal-x')
  assert.deepEqual(ui['signal-off'].slice(2, 4), ui.signal.slice(0, 2))
  startsWith(ui.wifi.slice(0, 2), 'wifi-lock')
  startsWith(ui['wifi-lock'].slice(0, 9), 'wifi-alert', 'wifi-check', 'wifi-x')
  endsWith(ui['user-lock'].slice(8), 'wifi-lock', 'globe-lock')
  endsWith(ui['server-alert'].slice(22), 'wifi-alert')
  endsWith(ui['server-check'].slice(22), 'wifi-check')
  endsWith(ui['server-x'].slice(22), 'wifi-x')
})

test('Globe shield keeps the globe curves and scales the existing shield around its tip', () => {
  const globe = ui['globe-shield']
  const lock = ui['globe-lock']
  assert.deepEqual(globe.slice(0, 3), lock.slice(0, 3))
  assert.deepEqual(globe[3], ['L', 8.438, 12])
  assert.deepEqual(globe.slice(4, 8), lock.slice(4, 8))
  const badge = ui.shield.map(([command, ...points]) => [
    command,
    ...points.map((value, i) => Number((i % 2
      ? 11.5 + (value - 2.5) * .55
      : 17.25 + (value - 12) * .55).toFixed(3)))
  ])
  assert.deepEqual(globe.slice(8), badge)
})

test('links, topology and management controls keep their nodes and modifiers', () => {
  startsWith(ui['network-link'].slice(0, 8), 'gateway', 'network-link-x')
  assert.deepEqual(ui['network-link-off'].slice(2, 10), ui['network-link'].slice(0, 8))
  startsWith(ui['network-ring'], 'network-mesh')
  startsWith(ui['network-ring'].slice(0, 20), 'vlan')
  startsWith(ui.network.slice(0, 20), 'network-cog')
  startsWith(ui['network-cog'].slice(0, 23), 'network-search')
  endsWith(ui['user-round-cog'].slice(8), 'network-cog')
  endsWith(ui['file-search'].slice(-6), 'network-search')
  startsWith(ui.monitor, 'network-monitor')
  startsWith(ui['network-receive'].slice(0, 10), 'network-transmit')
  const head = id => ui[id].slice(-3).map(([, x, y]) => [x, y])
  assert.deepEqual(head('network-receive'), head('network-transmit').map(([x, y]) => [x, 16.5 - y]))
})

test('each inverted gate replaces only the output lead and every exclusive gate adds one input arc', () => {
  const inversion = segments('M15 12h1.25M16.25 12a2.375 2.375 0 1 0 4.75 0 2.375 2.375 0 1 0-4.75 0ZM21 12h1')
  for (const [plain, inverted] of [['buffer', 'not'], ['and', 'nand'], ['or', 'nor'], ['xor', 'xnor']]) {
    const body = ui['logic-' + plain].slice(0, -2)
    endsWith(segments('M15 12h7'), 'logic-' + plain)
    assert.deepEqual(ui['logic-' + inverted], [...body, ...inversion])
  }
  const or = ui['logic-or'].slice(0, -2)
  startsWith([...or, ...segments('M3 5.5q4 6.5 0 13')], 'logic-xor', 'logic-xnor')
})

test('the emitter arrow reverses on its lead and only the P-channel gate has a bubble', () => {
  const base = ui['transistor-npn'].slice(0, -3)
  startsWith(base, 'transistor-pnp')
  const [[, x, y], [, endX, endY]] = base.slice(-3)
  for (const type of ['npn', 'pnp']) {
    const [[, left], [, px, py], [, right]] = ui['transistor-' + type].slice(-3)
    assert.equal((px - x) * (endY - y), (py - y) * (endX - x))
    assert.ok(type === 'npn' ? px > Math.max(left, right) : px < Math.min(left, right))
  }
  endsWith(ui['mosfet-n'].slice(2), 'mosfet-p')
  assert.equal(ui['mosfet-n'].filter(([op]) => op === 'A').length, 0)
  assert.equal(ui['mosfet-p'].filter(([op]) => op === 'A').length, 2)
})

test('the wiper tip and shaft meet the middle peak of the translated resistor', () => {
  const body = ui.resistor.map(([op, x, y]) => [op, x, y + 3.5])
  startsWith(body, 'potentiometer')
  const peak = body[Math.floor(body.length / 2)]
  const [, shaft, , tip] = ui.potentiometer.slice(body.length)
  assert.deepEqual(shaft, peak)
  assert.deepEqual(tip, peak)
})

test('the LED preserves the diode leads and joins while clearing the light rays', () => {
  const body = ui.diode.map(([op, x, y]) =>
    op === 'Z' ? [op] : [op, x, y + 3.5 - Math.sign(y - 12) * .5])
  startsWith(body, 'led')
  for (const id of ['diode', 'led']) {
    const [, lead, top, tip, bottom, , cathodeTop, cathodeBottom, output] = ui[id]
    assert.deepEqual(lead.slice(1), [top[1], (top[2] + bottom[2]) / 2])
    assert.deepEqual(tip.slice(1), [cathodeTop[1], (cathodeTop[2] + cathodeBottom[2]) / 2])
    assert.deepEqual(output.slice(1), tip.slice(1))
  }
  const rays = ui.led.slice(body.length)
  for (const start of [0, 5]) {
    const [tail, shaft, , tip] = rays.slice(start)
    assert.deepEqual(shaft, tip)
    assert.ok(tip[1] > tail[1] && tip[2] < tail[2])
  }
})

test('read and write keep the case and all six pins, removing only the top notch', () => {
  const chip = ui['integrated-circuit']
  const plain = [chip[0], ...chip.slice(3)]
  startsWith(plain, 'chip-read', 'chip-write')
  const pins = plain.slice(plain.findIndex(([op]) => op === 'Z') + 1)
  const rows = [7.5, 12, 16.5]
  assert.deepEqual(pins, [
    ...rows.flatMap(y => [['M', 2, y], ['L', 6, y]]),
    ...rows.flatMap(y => [['M', 18, y], ['L', 22, y]])
  ])
  const read = ui['chip-read'].slice(plain.length)
  assert.deepEqual(read[1], read[3])
  assert.deepEqual(ui['chip-write'].slice(plain.length), read.map(([op, x, y]) => [op, x, 24 - y]))
})

test('circuit states keep their contacts, terminals and enclosures', () => {
  startsWith(ui['switch-closed'].slice(0, -2), 'switch-open')
  startsWith(ui['voltage-source'].slice(0, 8), 'current-source', 'ac-source')
  startsWith(ui.oscilloscope.slice(0, -3), 'logic-analyzer')
  startsWith(ui['copper-pour'].slice(0, -6), 'pcb-keepout')
  startsWith(ui['pcb-trace'].slice(0, 4), 'pcb-airwire')
  endsWith(ui['pcb-trace'].slice(-4), 'pcb-airwire')
})
