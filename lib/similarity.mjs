// Each sample is an alpha value. Empty space contributes nothing to either side.
export function overlap(a, b) {
  if (a.length !== b.length) throw Error('Compare equal pixel grids')
  let total = 0, shared = 0
  for (let p = 0; p < a.length; p++) {
    total += a[p] + b[p]
    shared += Math.min(a[p], b[p])
  }
  if (!total) throw Error('Cannot compare two empty drawings')
  return 2 * shared / total
}

export function percent(score) {
  if (score === 1) return '100%'
  if (score === 0) return '0%'
  if (score >= 0.9995) return '>99.9%'
  if (score < 0.0005) return '<0.1%'
  return (score * 100).toFixed(1) + '%'
}

// Summing before taking an absolute difference gives a lower bound on the
// pixel difference. Keep the full mask for pairs that might make the list.
export function indexMasks(items, masks, side) {
  const area = side * side
  if (masks.length !== items.length * area || !Number.isInteger(side) || side <= 0) throw Error('Invalid mask grid')
  const cells = Uint8Array.from({ length: area }, (_, p) =>
    4 * Math.floor(Math.floor(p / side) * 4 / side) + Math.floor((p % side) * 4 / side))
  return items.map(({ base, pack }, i) => {
    const ink = masks.subarray(i * area, (i + 1) * area)
    const blocks = new Uint32Array(16)
    let mass = 0
    for (let p = 0; p < area; p++) {
      blocks[cells[p]] += ink[p]
      mass += ink[p]
    }
    if (!mass) throw Error('Empty drawing at index ' + i)
    return { base, pack, ink, blocks, mass }
  })
}

function include(group, a, b) {
  switch (group) {
    case 'all': return true
    case 'same': return a.base === b.base
    case 'different': return a.base !== b.base
    case 'websites': return a.pack === 'services' && b.pack === 'services'
    case 'tools': return a.pack === 'tools' && b.pack === 'tools'
    case 'cross': return a.pack !== b.pack
    default: throw Error('Unknown comparison group')
  }
}

function difference(a, b) {
  let delta = 0
  for (let i = 0; i < a.length; i++) delta += Math.abs(a[i] - b[i])
  return delta
}

// An area in physical pixels gives context to a high relative score.
export function changedArea(a, b) {
  if (a.length !== b.length) throw Error('Compare equal pixel grids')
  return difference(a, b) / 255
}

// Enumeration order breaks ties. A bound can discard a tie only once the
// list is full. Compare integer products so rounding cannot discard a winner.
export function rank(index, { left, right, group = 'all', limit = 50 } = {}) {
  if (!Number.isInteger(limit) || limit < 1) throw Error('Invalid result count')
  const best = []
  let count = 0
  for (let i = 0; i < index.length; i++) {
    const a = index[i]
    if (left && right && !left[i] && !right[i]) continue
    for (let j = i + 1; j < index.length; j++) {
      const b = index[j]
      const forward = (!left || left[i]) && (!right || right[j])
      if (!forward && ((left && !left[j]) || (right && !right[i]))) continue
      if (!include(group, a, b)) continue
      count++
      const sum = a.mass + b.mass
      const cutoff = best[limit - 1]
      if (cutoff && (Math.abs(a.mass - b.mass) * cutoff.sum >= cutoff.delta * sum ||
          difference(a.blocks, b.blocks) * cutoff.sum >= cutoff.delta * sum)) continue
      const delta = difference(a.ink, b.ink)
      if (cutoff && delta * cutoff.sum >= cutoff.delta * sum) continue
      let k = best.length
      while (k && delta * best[k - 1].sum < best[k - 1].delta * sum) k--
      best.splice(k, 0, { i: forward ? i : j, j: forward ? j : i, delta, sum })
      if (best.length > limit) best.pop()
    }
  }
  return { count, pairs: best.map(({ i, j, delta, sum }) => ({ i, j, score: (sum - delta) / sum })) }
}
