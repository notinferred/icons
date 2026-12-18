// A dot can survive the component test yet look faint next to its neighbours.
// Inspect equal-sized dots in straight rows. Different sizes may encode data.
import { segments } from './geometry.mjs'

const near = (a, b) => Math.abs(a - b) < .001

export function dotDetails(path) {
  const parts = segments(path)
  const dots = []
  for (const [i, [op, x, y]] of parts.entries()) {
    if (op !== 'M') continue
    const a = parts[i + 1], b = parts[i + 2]
    if (a?.[0] === 'L' && Math.hypot(a[1] - x, a[2] - y) < .05 && (!b || b[0] === 'M')) {
      dots.push({ point: [(x + a[1]) / 2, (y + a[2]) / 2, 0], closed: false })
    } else if (a?.[0] === 'A' && b?.[0] === 'A' && a[1] < .8 && a[5] === b[5] &&
      (!parts[i + 3] || ['M', 'Z'].includes(parts[i + 3][0])) &&
      near(a[1], a[2]) && near(a[1], b[1]) && near(a[1], b[2]) &&
      near(b[6], x) && near(b[7], y) && near(Math.hypot(x - a[6], y - a[7]), a[1] * 2)) {
      dots.push({ point: [(x + a[6]) / 2, (y + a[7]) / 2, a[1]], closed: parts[i + 3]?.[0] === 'Z' })
    }
  }
  return dots
}

export function dotRows(path) {
  const dots = dotDetails(path).map(dot => dot.point)
  const rows = []
  for (const axis of [0, 1]) {
    const groups = []
    for (const p of dots) {
      const group = groups.find(([q]) => near(p[axis], q[axis]) && near(p[2], q[2]))
      if (group) group.push(p)
      else groups.push([p])
    }
    for (const group of groups) {
      if (group.length >= 3) rows.push(group.sort((p, q) => p[1 - axis] - q[1 - axis]))
    }
  }
  return rows
}

// At an integer origin, the darkest pixel of a circle is the one containing
// its centre. Sample that unit square uniformly. This cheap preflight has no
// browser dependency. Always check the actual raster when editing a row.
export function peakCoverage([x, y, radius], size) {
  const scale = size / 24
  const r = (radius + .8) * scale
  const dx = x * scale % 1, dy = y * scale % 1
  const n = 32
  let ink = 0
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      if (((i + .5) / n - dx) ** 2 + ((j + .5) / n - dy) ** 2 <= r * r) ink++
    }
  }
  return ink / (n * n)
}
