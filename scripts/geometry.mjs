// The loader has already validated the paths. Compare absolute segments so a
// change of shorthand, spacing or relative coordinates doesn't move a shape.
export function segments(path) {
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

// Inspection only. Sample the original curves without rewriting any artwork.
const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
const minus = (a, b) => [a[0] - b[0], a[1] - b[1]]
const cross = (a, b) => a[0] * b[1] - a[1] * b[0]

export function arc(start, [rx, ry, rotation, large, sweep, x, y]) {
  // Convert endpoint notation to the unit circle, then undo the transform.
  // https://www.w3.org/TR/SVG2/implnote.html#ArcImplementationNotes
  const angle = rotation * Math.PI / 180
  const c = Math.cos(angle), s = Math.sin(angle)
  const dx = (start[0] - x) / 2, dy = (start[1] - y) / 2
  const a = (dx * c + dy * s) / rx, b = (dy * c - dx * s) / ry
  const factor = Math.max(1, Math.hypot(a, b))
  const offset = (large === sweep ? -1 : 1) * Math.sqrt(Math.max(0, 1 / (a * a + b * b) - 1))
  const u = b * offset, v = -a * offset
  const from = Math.atan2(b - v, a - u)
  let turn = Math.atan2(-b - v, -a - u) - from
  if (sweep && turn < 0) turn += 2 * Math.PI
  if (!sweep && turn > 0) turn -= 2 * Math.PI
  return t => {
    const p = rx * (u + factor * Math.cos(from + turn * t))
    const q = ry * (v + factor * Math.sin(from + turn * t))
    return [x + dx + c * p - s * q, y + dy + s * p + c * q]
  }
}

function subpaths(d, knots) {
  const paths = []
  let path, last = '', handle
  for (const [op, ...args] of segments(d)) {
    if (op === 'M') {
      path = [args]
      paths.push(path)
    } else {
      const start = path.at(-1)
      const end = op === 'Z' ? path[0] : args.slice(-2)
      const reflect = family => family.includes(last) ? minus(start, minus(handle, start)) : start
      let point
      if (op === 'A' && args[0] && args[1] && distance(start, end)) {
        point = arc(start, args)
      } else if (op === 'Q' || op === 'T') {
        handle = op === 'T' ? reflect('QT') : args
        point = t => start.map((v, i) => v * (1 - t) ** 2 + 2 * handle[i] * t * (1 - t) + end[i] * t ** 2)
      } else if (op === 'C' || op === 'S') {
        const first = op === 'S' ? reflect('CS') : args
        handle = args.slice(-4, -2)
        point = t => start.map((v, i) => v * (1 - t) ** 3 + 3 * first[i] * t * (1 - t) ** 2 +
          3 * handle[i] * t ** 2 * (1 - t) + end[i] * t ** 3)
      }
      if (point) for (let i = 1; i < 96; i++) path.push(point(i / 96))
      path.push(end)
    }
    if (knots) knots.push({ path, index: path.length - 1 })
    last = op
  }
  return paths
}

// SVG uses nonzero winding. Trace a horizontal ray through a known opening,
// counting crossings of each contour, including the implicit closing edge.
export function filledAt(d, x, y) {
  let winding = 0
  for (const path of subpaths(d)) {
    let a = path.at(-1)
    for (const b of path) {
      if ((a[1] > y) !== (b[1] > y)) {
        const at = a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1])
        if (at > x) winding += b[1] > a[1] ? 1 : -1
      }
      a = b
    }
  }
  return winding !== 0
}

// A short overrun after a crossing leaves the round end visible on the far side.
// Longer crossings (e.g. calendar rings) and open gaps need visual judgement.
export function overhangs(d) {
  const paths = subpaths(d)
  const tips = []
  const radius = 0.8, tolerance = 0.01
  for (const path of paths) {
    if (distance(path[0], path.at(-1)) < tolerance) continue
    for (const points of [path, path.toReversed()]) {
      let walked = 0
      check: for (let i = 1; i < points.length && walked < 2 * radius; i++) {
        const a = points[i - 1], b = points[i], ab = minus(b, a)
        const length = distance(a, b)
        for (const other of paths) {
          const here = points === path ? i : path.length - i
          for (let j = 1; j < other.length; j++) {
            if (other === path && Math.abs(j - here) <= 1) continue
            const c = other[j - 1], cd = minus(other[j], c)
            const determinant = cross(ab, cd)
            // Nearly tangent strokes can touch several sampled chords.
            if (Math.abs(determinant) <= 0.02 * length * distance(c, other[j])) continue
            const ac = minus(c, a)
            const t = cross(ac, cd) / determinant, u = cross(ac, ab) / determinant
            if (t < 0 || t > 1 || u < 0 || u > 1) continue
            // An oblique crossing can travel more than a cap radius while
            // still barely protruding from the receiving contour.
            const depth = Math.abs(cross(minus(points[0], c), cd)) / distance(c, other[j])
            if (walked + length * t < 2 * radius && depth > tolerance && depth < radius) {
              tips.push(points[0])
              break check
            }
          }
        }
        walked += length
      }
    }
  }
  return tips
}

// With round joins and caps, stroke bounds are the centreline bounds plus
// half a pen in every direction. Keep extra precision until display time.
export function inkBounds(d, pen = 1.6, transform) {
  const raw = subpaths(d).flat()
  const points = transform ? raw.map(transform) : raw
  const x = points.map(p => p[0]), y = points.map(p => p[1])
  const half = pen / 2
  return [Math.min(...x) - half, Math.min(...y) - half, Math.max(...x) + half, Math.max(...y) + half]
}

// Detect a rounded endpoint relying on the thickness of another stroke
// to complete a join. A shared centreline or an intentional crossing wins
// over other nearby samples of the same curved path.
export function shortJoins(d) {
  const paths = subpaths(d)
  const tips = []
  for (const part of paths) {
    if (distance(part[0], part.at(-1)) < 0.01) continue
    for (const tip of [part[0], part.at(-1)]) {
      for (const host of paths) {
        if (part === host) continue
        let gap = Infinity
        for (let i = 1; i < host.length; i++) {
          const a = host[i - 1], [x, y] = minus(host[i], a)
          const [tx, ty] = minus(tip, a)
          const t = Math.min(1, Math.max(0, (x * tx + y * ty) / (x * x + y * y) || 0))
          gap = Math.min(gap, Math.hypot(tx - t * x, ty - t * y))
        }
        if (gap > 0.012 && gap < 1.599) tips.push({ tip, gap: Number(gap.toFixed(3)) })
      }
    }
  }
  return tips
}

// Return the shortest connector of two polylines, including proper crossings.
// For disjoint line segments a nearest pair always contains an endpoint.
function connector(left, right) {
  let pointA, pointB, best = Infinity
  function consider(p, a, b, reverse) {
    const x = b[0] - a[0], y = b[1] - a[1]
    const t = Math.min(1, Math.max(0, ((p[0] - a[0]) * x + (p[1] - a[1]) * y) / (x * x + y * y) || 0))
    const u = a[0] + t * x, v = a[1] + t * y
    const d = (p[0] - u) ** 2 + (p[1] - v) ** 2
    if (d >= best) return
    best = d
    pointA = reverse ? [u, v] : p
    pointB = reverse ? p : [u, v]
  }
  for (let i = 1; i < left.length; i++) {
    const a = left[i - 1], b = left[i]
    const x = b[0] - a[0], y = b[1] - a[1]
    for (let j = 1; j < right.length; j++) {
      const c = right[j - 1], d = right[j]
      const u = d[0] - c[0], v = d[1] - c[1]
      const det = x * v - y * u
      if (det) {
        const dx = c[0] - a[0], dy = c[1] - a[1]
        const t = (dx * v - dy * u) / det, s = (dx * y - dy * x) / det
        if (s >= 0 && s <= 1 && t >= 0 && t <= 1) return { length: 0 }
      }
      consider(a, c, d, false)
      consider(b, c, d, false)
      consider(c, a, b, true)
      consider(d, a, b, true)
    }
  }
  return { length: Math.sqrt(best), a: pointA, b: pointB }
}

// Merge centreline-connected paths first. A dot and its host are independent,
// while both sleeves joined to a shirt belong to a single contour group.
// Internal apertures in a continuous silhouette still need a raster check.
export function closestGap(d, pen = 1.6) {
  const paths = subpaths(d)
  const groups = paths.map((_, i) => i)
  const pairs = []
  for (let a = 0; a < paths.length; a++) {
    for (let b = a + 1; b < paths.length; b++) {
      if (groups[a] === groups[b]) continue
      const pair = connector(paths[a], paths[b])
      if (pair.length <= 0.012) {
        const group = groups[b]
        for (let i = 0; i < paths.length; i++) if (groups[i] === group) groups[i] = groups[a]
      } else {
        pairs.push({ first: a, second: b, ...pair })
      }
    }
  }
  const closest = pairs.filter(p => groups[p.first] !== groups[p.second])
    .sort((a, b) => a.length - b.length)[0]
  if (!closest) return null
  const { a, b, length } = closest
  const edge = (p, q) => p.map((n, j) => n + pen * (q[j] - n) / (2 * length))
  return { gap: length - pen, a: edge(a, b), b: edge(b, a) }
}

// Project each continuous stroke onto both axes. A gap between the merged
// spans crosses the whole drawing. Counters and a channel between two
// trays have different jobs, even when a small detail sits inside each tray.
export function clearBands(d, pen = 1.6) {
  const paths = subpaths(d)
  const gaps = []
  for (const axis of [0, 1]) {
    const spans = paths.map(path => {
      const coords = path.map(p => p[axis])
      return [Math.min(...coords) - pen / 2, Math.max(...coords) + pen / 2]
    }).sort((a, b) => a[0] - b[0])
    let end = spans[0][1]
    for (const [start, last] of spans.slice(1)) {
      if (start - end > 0.001) gaps.push({ axis: axis ? 'y' : 'x', start: end, end: start })
      end = Math.max(end, last)
    }
  }
  return gaps
}

// Measure how quickly branches leave a shared point. The gap between paths
// is zero by design at a joint. Following both branches by one pen reveals
// a nearly parallel departure (for example, longitude at a pole).
function rays(path, origin, index, span) {
  const end = path.length - 1
  const closed = distance(path[0], path[end]) < 0.012
  const result = []
  for (const sign of [-1, 1]) {
    let p = origin, len = 0
    for (let i = 0; i <= end; i++) {
      let j = (sign === 1 ? Math.floor(index) : Math.ceil(index)) + (i + 1) * sign
      if (closed) j = (j % end + end) % end
      if (!path[j]) break
      const d = distance(p, path[j])
      if (len + d >= span) {
        result.push(p.map((n, k) => n + (span - len) * (path[j][k] - n) / d))
        break
      }
      len += d
      p = path[j]
    }
  }
  return result
}

export function shallowJoins(d, pen = 1.6) {
  const knots = []
  const paths = subpaths(d, knots)
  const joints = new Map()
  for (const { path, index } of knots) {
    const point = path[index]
    for (const other of paths) {
      if (path === other) continue
      for (let i = 0; i < other.length - 1; i++) {
        const a = other[i], b = other[i + 1]
        const [x, y] = minus(b, a)
        const [u, v] = minus(point, a)
        const t = Math.min(1, Math.max(0, (x * u + y * v) / (x * x + y * y) || 0))
        if (Math.hypot(u - x * t, v - y * t) > 0.012) continue
        const first = rays(path, point, index, pen)
        const second = rays(other, point, i + t, pen)
        for (const from of first) {
          for (const to of second) {
            const spread = distance(from, to)
            const key = point.join(',')
            if (spread < pen / 2 && spread < (joints.get(key)?.spread ?? Infinity)) {
              joints.set(key, { point, spread: Number(spread.toFixed(3)) })
            }
          }
        }
      }
    }
  }
  return [...joints.values()]
}
