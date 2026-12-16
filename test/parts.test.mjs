import assert from 'node:assert/strict'
import test from 'node:test'
import { collect } from '../scripts/packs.mjs'
import { inkBounds } from '../scripts/geometry.mjs'
import { drawingAtSize, validatePath } from '../lib/drawing.mjs'
import { interfaceParts, layeredSvg, poseAt } from '../lib/parts.mjs'

const { gallery } = collect()
const controls = gallery.filter(i => i.pack === 'interface')
const find = id => controls.find(i => i.id === id)

test('named layers are optional, lossless, static and limited to controls', () => {
  for (const item of controls) {
    for (const n of item.small ? [16, 24] : [24]) {
      const parts = interfaceParts(item, n)
      assert.equal(parts.map(p => p.d).join(''), drawingAtSize(item, n), item.id)
      assert.equal(new Set(parts.map(i => i.name)).size, parts.length)
      assert.equal(parts.filter(p => p.pivot).length, 1)
      for (const part of parts) {
        validatePath(part.d)
        assert.deepEqual(poseAt(part, 0), {})
      }
      const art = layeredSvg(item, n)
      assert.doesNotMatch(art, /<script|<animate|<style|transform=|href=/)
      assert.equal([...art.matchAll(/<path d="([^"]+)"/g)].map(m => m[1]).join(''), drawingAtSize(item, n))
    }
  }
  for (const item of gallery.filter(i => i.pack !== 'interface')) assert.throws(() => interfaceParts(item, 16))
  assert.throws(() => layeredSvg({ pack: 'interface', id: 'a', d: 'M0 0h1"/>' }, 16))
  for (const p of [-1, NaN, Infinity, 1.01]) assert.throws(() => poseAt({}, p))
})

test('monitoring controls expose the intended part and a steady body', () => {
  const names = {
    radar: 'sweep', siren: 'rays', 'bell-ring': 'bell', 'check-check': 'second-check',
    'circle-off': 'slash', 'circle-pause': 'state', 'file-search': 'lens', 'archive-restore': 'arrow'
  }
  for (const [id, expected] of Object.entries(names)) {
    const parts = interfaceParts(find(id), 16)
    assert.equal(parts.find(p => p.pose).name, expected)
    assert.ok(parts.find(p => p.name === 'body'))
    for (const p of parts.filter(p => !p.pose)) assert.deepEqual(poseAt(p, 1), {})
  }
  const sweep = interfaceParts(find('radar'), 16)[1]
  assert.deepEqual(poseAt(sweep, 0.5), { transform: 'rotate(6 12 12)' })
  assert.deepEqual(poseAt(interfaceParts(find('toggle-left'), 16)[1], 1), { transform: 'translate(6 0)' })
})

function apply(transform) {
  if (!transform) return
  const nums = transform.slice(transform.indexOf('(') + 1, -1).split(' ').map(Number)
  if (transform.startsWith('translate')) return ([x, y]) => [x + nums[0], y + nums[1]]
  const [degrees, cx, cy] = nums
  const c = Math.cos(degrees * Math.PI / 180), s = Math.sin(degrees * Math.PI / 180)
  return ([x, y]) => [cx + c * (x - cx) - s * (y - cy), cy + s * (x - cx) + c * (y - cy)]
}

test('the example poses keep the stroke inside the view box', () => {
  for (const item of controls) {
    for (const n of item.small ? [16, 24] : [24]) {
      const part = interfaceParts(item, n).find(p => p.pose)
      for (let frame = 1; frame <= 10; frame++) {
        const attrs = poseAt(part, frame / 10)
        if (attrs.opacity !== undefined) assert.ok(attrs.opacity > 0 && attrs.opacity <= 1)
        const [x, y, r, b] = inkBounds(part.d, 1.6, apply(attrs.transform))
        assert.ok(x >= 0 && y >= 0 && r <= 24 && b <= 24, item.id + ' at ' + frame)
      }
    }
  }
})
