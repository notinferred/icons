import { readFileSync } from 'node:fs'
import { collectInterface } from '../scripts/packs.mjs'
import { iconId } from '../lib/catalog.mjs'
import { validatePath, readSvg } from '../lib/drawing.mjs'
import assert from 'node:assert/strict'

const read = name => JSON.parse(readFileSync(new URL(name + '.json', import.meta.url)))
export const source = read('source')

export function collectionItems() {
  const groups = []
  const all = new Map()
  const add = (kind, id, name, rows) => {
    const group = { kind, id, name, items: [] }
    for (const item of rows) {
      const key = kind + '/' + item.id
      if (all.has(key)) throw Error('Duplicate ' + key)
      const value = { key, kind, group: id, ...item }
      group.items.push(value)
      all.set(key, value)
    }
    groups.push(group)
  }
  const { packs } = collectInterface()
  const { icons } = packs[0]
  const adjustments = read('adjustments')
  const load = id => {
    const d = icons[id]
    if (!d) throw Error('Missing established control ' + id)
    let small
    try {
      small = readSvg('interface', readFileSync(new URL('../small/interface/' + id + '.svg', import.meta.url), 'utf8'))
    } catch (e) { if (e.code !== 'ENOENT') throw e }
    return { d, ...(small && { small }) }
  }
  for (const [theme, name] of Object.entries(source.themes)) {
    const rows = read('ui/' + theme)
    for (const item of rows) {
      const change = adjustments[item.id]
      // Reuse is deliberate. A new main-library name must never capture
      // an existing independent drawing on the next build.
      assert.match(item.id, iconId)
      const base = change?.base
      assert.ok(!base || !change.drawing, 'Ambiguous drawing ' + item.id)
      if (change?.equivalent) item.equivalent = true
      if (base) {
        item.base = base
        item.standard = load(base)
      }
      if (change?.drawing) item.standard = change.drawing
      if (change?.note) item.note = change.note
      for (const layer of [item.stroke, item.standard].filter(Boolean)) {
        assert.ok(layer.d || layer.v || layer.df, 'No visible ink for ' + item.id)
        if (layer.m) {
          assert.equal(layer.m.length, 6)
          assert.ok(layer.m.every(x => Number.isFinite(x) && Math.abs(x) <= 24))
        }
        for (const k of ['d', 'df', 'b', 'v', 'knock', 'cut', 'small']) {
          if (layer[k]) validatePath(layer[k])
        }
      }
    }
    add('ui', theme, name, rows)
  }
  assert.equal(all.size, source.count)
  for (const id of Object.keys(adjustments)) assert.ok(all.has('ui/' + id), id)
  return { groups, all, material: read('ui/material') }
}
