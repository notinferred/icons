import test from 'node:test'
import assert from 'node:assert/strict'
import { collectInterface } from '../scripts/packs.mjs'

// The loader has already validated the paths. Compare absolute segments so a
// change of shorthand, spacing or relative coordinates doesn't move a shape.
function segments(path) {
  const size = { M: 2, L: 2, H: 1, V: 1, Q: 4, T: 2, C: 6, S: 4, A: 7, Z: 0 }
  const result = []
  let x = 0, y = 0, start
  for (const [, command, data] of path.matchAll(/([a-z])([^a-z]*)/gi)) {
    let op = command.toUpperCase()
    if (op === 'Z') {
      [x, y] = start
      result.push(['Z'])
      continue
    }
    const values = data.match(/-?(?:\d*\.)?\d+/g).map(Number)
    for (let i = 0; i < values.length; i += size[op]) {
      const args = values.slice(i, i + size[op])
      if (command === command.toLowerCase()) {
        // An arc's radii, rotation and flags do not depend on the cursor.
        const from = op === 'A' ? 5 : 0
        for (let j = from; j < args.length; j++) {
          const origin = op === 'V' || (j - from) % 2 ? y : x
          args[j] = Number((args[j] + origin).toFixed(3))
        }
      }
      if (op === 'H') args.push(y)
      if (op === 'V') args.unshift(x)
      x = args.at(-2)
      y = args.at(-1)
      result.push([op === 'H' || op === 'V' ? 'L' : op, ...args])
      if (op === 'M') {
        start = [x, y]
        op = 'L'
      }
    }
  }
  return result
}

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
    bookmark: 'check',
    calendar: 'check days plus range',
    circle: 'alert check dot help minus play plus user x',
    clipboard: 'check list x',
    copy: 'plus',
    file: 'archive chart check code down image json minus plus spreadsheet terminal text up x',
    folder: 'check git-2 heart minus plus',
    key: 'plus',
    shield: 'alert check minus plus x',
    square: 'check minus plus terminal x'
  }
  for (const [base, variants] of Object.entries(families)) {
    startsWith(ui[base], ...variants.split(' ').map(suffix => base + '-' + suffix))
  }
  startsWith(ui.search, 'search-x', 'zoom-in', 'zoom-out')
  for (const base of ['circle', 'file', 'folder', 'shield', 'square', 'user']) {
    startsWith(ui[base + '-minus'], base + '-plus')
  }
})

test('the keys share a stepped blade, a hole and one small modifier', () => {
  const blade = ui.key.slice(0, 8)
  const hole = ui.key.slice(-2)
  startsWith(blade, 'key-square')
  endsWith(hole, 'key-square')
  // The slash interrupts the shaft but the hole and tip stay in place.
  assert.deepEqual(ui['key-off'].slice(4, 6), hole)
  assert.deepEqual(ui['key-off'].slice(7, 12), blade.slice(1, 6))
  const small = ui['file-key'].slice(-10)
  endsWith(small, 'passkey', 'private-key')
  assert.deepEqual(ui['private-key'].slice(6, 10), ui.lock.slice(10, 14))
})

test('related controls use the same hosts and lower-right modifiers', () => {
  startsWith(ui.lock.slice(0, 10), 'lock-open')
  startsWith(ui.lock.slice(0, 14), 'lock-check', 'lock-keyhole')
  startsWith(ui['user-plus'].slice(0, 9), 'user-check', 'user-minus', 'user-x')
  startsWith(ui['user-lock'].slice(0, 8), 'passkey', 'user-round-cog')
  startsWith(ui['database-lock'].slice(0, 11), 'database-backup', 'database-plus', 'database-zap')
  startsWith(ui.server.slice(0, 12), 'server-cog')
  startsWith(ui.server.slice(0, 10), 'registry')
  assert.deepEqual(ui.registry.slice(10, 20), ui.server.slice(12, 22))
  startsWith(ui['cloud-download'].slice(0, 7), 'cloud-upload')
  startsWith(ui['app-window'].slice(0, 10), 'app-code', 'browser')
  endsWith(ui['user-lock'].slice(8), 'file-lock-2', 'folder-lock', 'clipboard-lock', 'database-lock')
  endsWith(ui['user-round-cog'].slice(8), 'server-cog')
  endsWith(ui['database-backup'].slice(11), 'vault-backup')
  startsWith([['M', 3, 3], ['L', 21, 21]], ...Object.keys(ui).filter(id => id.endsWith('-off')))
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
