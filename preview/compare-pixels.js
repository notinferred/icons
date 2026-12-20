import { drawingKind } from './lib/changes.mjs'
import { drawingAtSize, splitInk } from './lib/drawing.mjs'

// Keep one physical pixel of padding on each side, as in the catalog checks.
// A half-pixel shift must not discard ink near an edge.
export function raster(size, density, shift) {
  const n = size * density
  const side = n + 2
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = side
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  ctx.lineWidth = 1.6
  ctx.lineJoin = ctx.lineCap = 'round'
  const x = shift.includes('x') ? 1.5 : 1
  const y = shift.includes('y') ? 1.5 : 1

  function draw(item, mask = new Uint8Array(side * side)) {
    ctx.resetTransform()
    ctx.clearRect(0, 0, side, side)
    ctx.setTransform(n / 24, 0, 0, n / 24, x, y)
    for (const { d } of splitInk(drawingAtSize(item, size), item.accent)) {
      const path = new Path2D(d)
      if (drawingKind(item) === 'interface') ctx.stroke(path)
      else ctx.fill(path)
    }
    const rgba = ctx.getImageData(0, 0, side, side).data
    for (let i = 0; i < mask.length; i++) mask[i] = rgba[4 * i + 3]
    return mask
  }

  function sample(mask, zoom = false) {
    const out = document.createElement('canvas')
    out.setAttribute('aria-hidden', 'true')
    out.width = out.height = side
    if (!zoom) out.style.width = out.style.height = side / density + 'px'
    const context = out.getContext('2d')
    const image = context.createImageData(side, side)
    for (let i = 0; i < mask.length; i++) {
      image.data[4 * i] = image.data[4 * i + 1] = image.data[4 * i + 2] = 250
      image.data[4 * i + 3] = mask[i]
    }
    context.putImageData(image, 0, 0)
    return out
  }

  return { draw, side, sample }
}

export function showDifference(canvas, a, b, hideShared) {
  const n = Math.sqrt(a.length)
  canvas.width = canvas.height = n
  const ctx = canvas.getContext('2d')
  const image = ctx.createImageData(n, n)
  for (let p = 0; p < a.length; p++) {
    const shared = hideShared ? 0 : Math.min(a[p], b[p])
    const extra = Math.abs(a[p] - b[p])
    const alpha = shared + extra
    if (!alpha) continue
    const tint = a[p] > b[p] ? [117, 190, 255] : [255, 190, 112]
    for (let c = 0; c < 3; c++) image.data[4 * p + c] = (shared * 250 + extra * tint[c]) / alpha
    image.data[4 * p + 3] = alpha
  }
  ctx.putImageData(image, 0, 0)
}
