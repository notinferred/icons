import test from 'node:test'
import assert from 'node:assert/strict'
import { compareCatalogs, remember, restore } from '../lib/changes.mjs'
import { collect, collectInterface, compile, sha256, snapshot } from '../scripts/packs.mjs'

const { packs, gallery } = collect()
const catalog = snapshot(gallery)

test('the independent interface build matches the gallery and carries only interface names', () => {
  const { packs: separate } = collectInterface()
  assert.deepEqual(separate, [packs[0]])
  const { icons, aliases } = separate[0]
  assert.deepEqual(aliases, {
    'random': 'dice', 'roll': 'dice',
    'brick-wall': 'bricks', 'key-hole': 'keyhole', 'wall': 'bricks',
    'and-gate': 'logic-and', 'bench-power-supply': 'bench-supply',
    'buffer-gate': 'logic-buffer', 'ic': 'integrated-circuit',
    'light-emitting-diode': 'led', 'logic-inverter': 'logic-not',
    'mux': 'multiplexer', 'nand-gate': 'logic-nand',
    'npn': 'transistor-npn', 'pnp': 'transistor-pnp',
    'nmos': 'mosfet-n', 'nor-gate': 'logic-nor',
    'not-gate': 'logic-not', 'npn-transistor': 'transistor-npn',
    'operational-amplifier': 'op-amp', 'or-gate': 'logic-or',
    'pmos': 'mosfet-p', 'pnp-transistor': 'transistor-pnp',
    'polarized-capacitor': 'capacitor-polarized', 'printed-circuit-board': 'pcb',
    'xnor-gate': 'logic-xnor', 'xor-gate': 'logic-xor',
    'arrow-circle-down': 'circle-arrow-down', 'arrow-circle-left': 'circle-arrow-left',
    'arrow-circle-right': 'circle-arrow-right', 'arrow-circle-up': 'circle-arrow-up',
    'arrow-down-circle': 'circle-arrow-down', 'arrow-left-circle': 'circle-arrow-left',
    'arrow-right-circle': 'circle-arrow-right', 'arrow-up-circle': 'circle-arrow-up',
    'bell-ringing': 'bell-ring', 'bell-slash': 'bell-off', 'bell-snooze': 'bell-z',
    'calendar-time': 'calendar-clock', 'cellular': 'signal', 'cellular-off': 'signal-off',
    'chart-scatter': 'scatter-chart', 'check-circle': 'circle-check',
    'checks': 'check-check', 'circle-stop': 'stop', 'cube': 'box', 'dashboard': 'layout-dashboard',
    'device-mobile': 'smartphone', 'device-tablet': 'tablet', 'ellipsis-horizontal': 'ellipsis',
    'eye-slash': 'eye-off', 'file-lock': 'file-lock-2', 'file-zip': 'file-archive',
    'folder-shared': 'folder-user', 'funnel': 'filter', 'gear': 'settings', 'home': 'house',
    'key-round': 'key', 'layout-grid': 'grid', 'life-ring': 'life-buoy', 'lifebuoy': 'life-buoy',
    'lock-closed': 'lock', 'maximize': 'window-maximize', 'microphone': 'mic',
    'microphone-off': 'mic-off', 'microphone-slash': 'mic-off', 'minimize': 'window-minimize',
    'minus-circle': 'circle-minus', 'mobile-data': 'arrow-up-down', 'more-horizontal': 'ellipsis',
    'person': 'user', 'personal-hotspot': 'hotspot', 'rj45': 'ethernet-port', 'speedometer': 'gauge',
    'plus-circle': 'circle-plus', 'refresh': 'refresh-cw', 'sparkle': 'sparkles', 'sync': 'refresh-cw',
    'text-align-center': 'align-center', 'text-align-justify': 'align-justify',
    'text-align-left': 'align-left', 'text-align-right': 'align-right', 'thumb-down': 'thumbs-down',
    'thumb-up': 'thumbs-up', 'traceroute': 'waypoints',
    'trash-2': 'trash', 'trash-can': 'trash', 'triangle-alert': 'alert-triangle',
    'unlock': 'lock-open', 'user-circle': 'circle-user', 'video-camera-slash': 'video-off',
    'vpn': 'globe-shield', 'wifi-secure': 'wifi-lock', 'x-circle': 'circle-x'
  })
  for (const [id, target] of Object.entries(aliases)) {
    assert.ok(icons[target])
    assert.equal(icons[id], undefined)
  }
  assert.doesNotMatch(JSON.stringify(separate), /https?:|\.com|services|website|\.org/)
})

test('snapshots cover drawings in all namespaces and match the published checksums', () => {
  const { files, manifest } = compile(packs, gallery)
  const data = files.get('catalog.json')
  assert.equal(sha256(data), manifest.catalog.sha256)
  assert.equal(data.length, manifest.catalog.bytes)
  assert.deepEqual(compareCatalogs(catalog, JSON.parse(data)), [])
  assert.equal(catalog.icons.length, gallery.length)
  for (const [name, stats] of Object.entries(manifest.files)) {
    assert.equal(stats.path, 'packs/' + stats.sha256 + '/' + name)
    assert.deepEqual(files.get(stats.path), files.get(name))
  }
})

test('a diff separates new, removed, redrawn, renamed, moved and remapped icons', () => {
  const before = structuredClone(catalog)
  const key = before.icons.find(i => i.key === 'interface/key')
  const github = before.icons.find(i => i.key === 'services/github')
  const added = before.icons.pop()
  key.sha256 = 'a'.repeat(64)
  github.pack = 'extra'
  github.name = 'Octocat'
  github.aliases = ['previous.example']
  before.icons.push({ ...key, key: 'interface/former' })
  assert.deepEqual(compareCatalogs(before, catalog), [
    { key: 'interface/former', changes: ['removed'] },
    { key: 'interface/key', changes: ['redrawn'] },
    { key: 'services/github', changes: ['renamed', 'moved', 'aliases'], added: ['github.com'], removed: ['previous.example'] },
    { key: added.key, changes: ['added'] }
  ])
})

test('malformed catalogs and conflicting icon keys cannot be compared', () => {
  const current = catalog.icons[0]
  for (const bad of [null, { version: 2 }, { version: 1, icons: [current, current] },
    ...[{ key: '../item' }, { sha256: 'x' }, { pack: 'core' }, { aliases: {} }].map(edit =>
      ({ version: 1, icons: [{ ...current, ...edit }] }))]) {
    assert.throws(() => compareCatalogs(bad, catalog))
  }
})

test('browser copies reproduce the downloadable snapshot using only public fields', async () => {
  const copy = remember(gallery.map(i => ({ ...i, search: 'private search', selected: true })),
    sha256(JSON.stringify(catalog) + '\n'))
  assert.deepEqual(Object.keys(copy), ['version', 'sha256', 'icons'])
  for (const item of copy.icons) {
    assert.deepEqual(Object.keys(item), ['key', 'name', 'pack', 'aliases', 'd', ...(item.accent ? ['accent'] : []), ...(item.small ? ['small'] : [])])
  }
  const saved = JSON.parse(JSON.stringify(copy))
  assert.deepEqual(await restore(saved), catalog)
  const old = gallery.slice(0, 2).map(i => ({ ...i }))
  old[0].d = 'M1 1L2 3'
  const previous = remember(old, sha256(JSON.stringify(snapshot(old)) + '\n'))
  const edits = compareCatalogs(await restore(previous), snapshot(gallery.slice(0, 2)))
  assert.deepEqual(edits, [{ key: catalog.icons[0].key, changes: ['redrawn'] }])
})

test('old snapshots compare with optional small versions and both paths are checked', async () => {
  const entry = gallery.find(i => i.small)
  const normal = snapshot([{ ...entry, small: undefined }])
  const both = snapshot([entry])
  assert.deepEqual(compareCatalogs(normal, both), [{ key: normal.icons[0].key, changes: ['small version'] }])
  const copy = remember([entry], sha256(JSON.stringify(both) + '\n'))
  copy.icons[0].small = entry.d
  await assert.rejects(restore(copy), /mismatch/)
  copy.icons[0].small = 'M0 0L1 2<>'
  await assert.rejects(restore(copy), /Invalid path/)
  both.icons[0].smallSha256 = 'broken'
  assert.throws(() => compareCatalogs(normal, both), /Invalid catalog/)
})

test('stored drawings require valid paths and a matching digest before display', async () => {
  const drawing = gallery.slice(0, 1)
  const stored = remember(drawing, sha256(JSON.stringify(snapshot(drawing)) + '\n'))
  for (const bad of [null, {}, { ...stored, version: 2 }, { ...stored, sha256: '0'.repeat(64) }]) {
    await assert.rejects(restore(bad))
  }
  stored.icons[0].d = 'M0 0L1 2'
  await assert.rejects(restore(stored), /mismatch/)
  stored.icons[0].d = 'M0 0L1 2<>'
  await assert.rejects(restore(stored), /Invalid path/)
  const file = structuredClone(catalog)
  file.icons[0].d = '<text>file input</text>'
  assert.deepEqual(compareCatalogs(file, catalog), [])
})
