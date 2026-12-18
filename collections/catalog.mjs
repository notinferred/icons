import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { iconId } from '../lib/catalog.mjs'
import { validatePath } from '../lib/drawing.mjs'
import { collectInterface } from '../scripts/packs.mjs'

const fields = ['d', 'df', 'b', 'v', 'knock', 'cut']

// Each UI name has exactly one source of geometry. Explicit links to core
// controls cannot be captured by an unrelated ID on a later build.
export function collectionItems(root = new URL('../', import.meta.url)) {
  const dir = new URL('collections/', root)
  const read = name => JSON.parse(readFileSync(new URL(name + '.json', dir)))
  const { version, count, themes } = read('themes')
  const paths = readdirSync(new URL('ui/', dir)).filter(name => !name.startsWith('.'))
  assert.deepEqual(paths.sort(), [...Object.keys(themes), 'material'].map(id => id + '.json').sort(),
    'Expected one file per UI theme and the name mapping')
  const { icons } = collectInterface(root).packs[0]
  const items = []
  const names = new Set()
  for (const group of Object.keys(themes)) {
    for (const item of read('ui/' + group)) {
      const { id, label, tags, base } = item
      assert.match(id, iconId)
      assert.ok(!names.has(id), 'Duplicate UI drawing ' + id)
      names.add(id)
      assert.ok(label.trim() && Array.isArray(tags) && tags.every(t => typeof t === 'string'), id)
      assert.deepEqual(Object.keys(item).sort(), [base ? 'base' : 'drawing', 'id', 'label', 'tags'], id)
      const drawing = base ? { d: icons[base] } : item.drawing
      assert.ok(drawing?.d || drawing?.v || drawing?.df, 'Missing UI drawing ' + id)
      for (const [key, value] of Object.entries(drawing)) {
        if (key === 'm') {
          assert.equal(value.length, 6)
          assert.ok(value.every(x => Number.isFinite(x) && Math.abs(x) <= 24), id)
        } else {
          assert.ok(fields.includes(key), id + ' ' + key)
          validatePath(value)
        }
      }
      items.push({ ...item, group, drawing })
    }
  }
  assert.equal(items.length, count)
  const material = read('ui/material')
  for (const id of Object.values(material)) assert.ok(names.has(id), id)
  return { version, themes, items, material }
}
