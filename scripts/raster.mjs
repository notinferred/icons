// Count connected ink and counters. Diagonal pixels touch for ink. Background
// pixels must share an edge so a diagonal stroke can close a counter.
export function countShapes(data, width, limit) {
  const seen = new Uint8Array(width * width)
  const queue = new Int32Array(seen.length)
  let parts = 0, holes = 0
  for (let i = 0; i < seen.length; i++) {
    if (seen[i]) continue
    const ink = data[4 * i + 3] >= limit
    let head = 0, end = 1, edge = false
    seen[i] = 1
    queue[0] = i
    while (head < end) {
      const p = queue[head++], x = p % width
      if (!x || x === width - 1 || p < width || p >= seen.length - width) edge = true
      for (let y = -1; y <= 1; y++) {
        for (let dx = -1; dx <= 1; dx++) {
          if ((!dx && !y) || (!ink && dx && y) || x + dx < 0 || x + dx >= width) continue
          const next = p + y * width + dx
          if (next < 0 || next >= seen.length || seen[next]) continue
          if ((data[4 * next + 3] >= limit) !== ink) continue
          queue[end++] = next
          seen[next] = 1
        }
      }
    }
    if (ink) parts++
    else if (!edge) holes++
  }
  return parts + '/' + holes
}
