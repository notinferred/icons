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

function arc(start, [rx, ry, rotation, large, sweep, x, y]) {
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

function subpaths(d) {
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
