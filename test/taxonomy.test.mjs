import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { collect, collectTools, iconKey } from '../scripts/packs.mjs'
import { taxonomy } from '../scripts/taxonomy.mjs'

const { packs, gallery } = collect()
const data = taxonomy(gallery)

test('related drawings link variants and tools without changing their collections', () => {
  const together = (...keys) => data.related.some(group => keys.every(key => group.includes(key)))
  assert.ok(together('services/massoutage', 'interface/bolt', 'interface/map-pin'))
  assert.ok(data.categories.find(c => c.id === 'utilities').items.includes('services/massoutage'))
  assert.ok(together('interface/clock', 'interface/clock-pause', 'interface/clock-check'))
  assert.ok(together('tools/cronradar', 'tools/hangfire', 'tools/quartznet', 'tools/celery', 'services/laravel'))
  assert.ok(together('tools/cronradar', 'tools/bullmq', 'tools/nodecron'))
  assert.ok(together('services/nodedotjs', 'tools/bullmq', 'tools/nodecron'))
  for (const id of ['backend', 'monitoring']) {
    const { items } = data.categories.find(c => c.id === id)
    for (const name of ['bullmq', 'nodecron']) assert.ok(items.includes('tools/' + name))
  }
  assert.ok(together('tools/codex', 'tools/githubcopilot', 'tools/claudecode'))
  for (const invalid of [[], ['interface/clock'], ['tools/curl', 'tools/curl'], ['tools/missing', 'tools/curl']]) {
    assert.throws(() => taxonomy(gallery, { ...data, related: [invalid] }), /related icons/)
  }
})

test('interface categories stand alone and cover field types', () => {
  const controls = new Set(data.categories.filter(c => c.collection === 'interface').flatMap(c => c.items))
  assert.deepEqual(controls, new Set(gallery.filter(i => i.pack === 'interface').map(iconKey)))
  for (const id of ['text', 'password', 'link', 'mail', 'calendar', 'sticky-note', 'one-time-code', 'square-check',
    'file', 'passkey', 'private-key', 'certificate', 'reference']) {
    assert.ok(controls.has('interface/' + id), id)
  }
})

test('developer categories link all three families without duplicating the website lookup', () => {
  const { items } = data.categories.find(c => c.id === 'containers')
  for (const key of ['services/docker', 'services/kubernetes', 'interface/container', 'tools/containerd']) {
    assert.ok(items.includes(key))
  }
  const { pack, gallery } = collectTools()
  assert.deepEqual(pack, packs.find(p => p.kind === 'tools'))
  assert.ok(gallery.every(i => !i.sites))
  assert.doesNotMatch(JSON.stringify(pack), /https?:|\.com|services|website|\.org/)
  const entries = JSON.parse(readFileSync(new URL('../tools.json', import.meta.url)))
  assert.throws(() => collectTools(entries.slice(1)), /Unlisted/)
  assert.throws(() => collectTools([...entries, entries[0]]), /metadata/)
  assert.throws(() => collectTools(entries.map(i => ({ ...i, sites: [] }))), /metadata/)
  assert.throws(() => collectTools(entries.map(i => ({ ...i, source: 'file:///image' }))), /HTTPS/)
})

test('missing, duplicate, empty, orphaned and mixed category entries fail validation', () => {
  const invalid = mutate => {
    const copy = structuredClone(data)
    mutate(copy, copy.categories[0])
    assert.throws(() => taxonomy(gallery, copy))
  }
  invalid((d, c) => d.categories.push(c))
  invalid((d, c) => c.items.push(c.items[0]))
  invalid((d, c) => c.items.push('tools/absent'))
  invalid((d, c) => c.items.push('services/docker'))
  invalid((d, c) => { c.items = [] })
  invalid((d, c) => { c.icon = 'absent' })
  invalid((d, c) => { c.collection = 'other' })
  invalid(d => { d.keywords['interface/missing'] = 'obsolete' })
  invalid(d => { d.keywords = true })
  invalid(d => { d.categories.find(c => c.id === 'alert-channels').sections.reverse() })
  invalid(d => { d.categories.find(c => c.id === 'alert-channels').sections[1].items.pop() })
  invalid(d => { d.categories.find(c => c.id === 'alert-channels').sections[0].name = 'Chat' })
  invalid(d => { d.categories = d.categories.filter(c => c.collection !== 'interface') })
})
