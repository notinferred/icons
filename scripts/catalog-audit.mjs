// Geometry and render inputs for every distinct drawing, including opt-in sizes.
// Aliases resolve to their canonical paths in the catalog and archive tests.
import { drawingKind, keyOf } from '../lib/changes.mjs'
import { splitInk } from '../lib/drawing.mjs'
import { clearBands, closestGap, inkBounds, shortJoins } from './geometry.mjs'
import { dotDetails } from './repetitions.mjs'

export function samples(gallery) {
  return gallery.map(item => {
    const key = keyOf(item)
    const stroke = drawingKind(item) === 'interface'
    function shape(d) {
      return {
        stroke,
        dots: stroke ? dotDetails(d).map(dot => dot.point) : [],
        paths: splitInk(d, item.accent).map(layer => layer.d)
      }
    }
    return { key, standard: shape(item.d), compact: item.small && shape(item.small) }
  })
}

// A complex logo can lose fine texture at small sizes. Keep the measurement
// there, but make the decision against its own artwork and size guidance.
export function requireMatch(key, pixels, aligned) {
  return aligned && ((key.startsWith('interface/') && pixels >= 14) ||
    (key.startsWith('ui/') && pixels >= 20))
}

// Only separate stroked paths have a pen gap. Applying that rule to an
// expanded path would measure the inside of the ink as if it were empty.
export function inspectGeometry({ stroke, paths }) {
  const d = paths.join('')
  const [x, y, right, bottom] = inkBounds(d, stroke ? 1.6 : 0)
  const margin = Math.min(x, y, 24 - right, 24 - bottom)
  const review = []
  if (stroke) {
    const gap = closestGap(d)
    if (gap && gap.gap < .8 - .001) review.push(gap.gap < 0 ? 'overlap' : 'narrow gap')
    if (shortJoins(d).some(t => t.gap < .8)) review.push('short join')
    if (clearBands(d).some(b => b.end - b.start > 3.001)) review.push('wide gap')
  }
  return { margin, review }
}

// Reference topology alone can miss a grey window or a faded eye. These
// are defining features in the aligned raster at the listed CSS widths.
// "clear" probes measure transparency, "ink" probes measure opacity.
export const details = {
  'interface/network-lock': {
    sizes: [14, 16, 18], shape: '2/4', clear: [[12, 7], [4.25, 12], [19.75, 12]]
  },
  'interface/firewall': {
    sizes: [14, 16, 18], shape: '1/6', clear: [[12, 10], [4.75, 19], [12, 19], [19.25, 19]]
  },
  'interface/logic-not': { sizes: [14, 16, 18], shape: '1/2', clear: [[18.625, 12]] },
  'interface/logic-nand': { sizes: [14, 16, 18], shape: '1/2', clear: [[18.625, 12]] },
  'interface/logic-nor': { sizes: [14, 16, 18], shape: '1/2', clear: [[18.625, 12]] },
  'interface/logic-xnor': { sizes: [14, 16, 18], shape: '1/3', clear: [[18.625, 12], [7, 12]] },
  'interface/mosfet-p': { sizes: [14, 16, 18], shape: '2/1', clear: [[6.25, 12]] },
  'interface/wire-junction': { sizes: [14, 16, 18], shape: '1/0', ink: [[12, 12]] },
  'interface/pcb-via': { sizes: [14, 16, 18], shape: '2/2', clear: [[13, 11]] },
  'interface/rocket': {
    sizes: [14, 16, 18], shape: '3/2', clear: [[14.125, 9.875]]
  },
  'ui/wheat': {
    sizes: [16, 18, 20, 24], shape: '1/5',
    clear: [[12, 4.7], [8.25, 9.125], [15.75, 9.125], [8.25, 16.75], [15.75, 16.75],
      [7.875, 12.65], [16.125, 12.65]]
  },
  'ui/theater': {
    sizes: [14, 16, 18, 20, 24], shape: '7/1',
    ink: [[5.562, 11.5], [9.812, 11.5], [17.65, 6.45]]
  },
  'ui/piggy-bank': { sizes: [16, 20, 24, 48], shape: '3/1', ink: [[15.75, 10.8]] },
  'ui/hippo': { sizes: [20, 24, 32, 48], shape: '5/2', ink: [[10, 8], [14, 8]] }
}

// The rendered path is centred inside a single pixel of padding on all sides.
export function detailPeak(data, width, [x, y], clear) {
  const scale = (width - 2) / 24
  const cx = 1 + x * scale, cy = 1 + y * scale
  let peak = 0
  // Compare the centre pixel and its neighbour when the point falls near
  // a boundary. Searching a wide area can pick up an unrelated stroke.
  for (let row = Math.ceil(cy - 1.3); row <= cy + .3; row++) {
    for (let col = Math.ceil(cx - 1.3); col <= cx + .3; col++) {
      const alpha = data[4 * (row * width + col) + 3]
      peak = Math.max(peak, clear ? 255 - alpha : alpha)
    }
  }
  return peak
}
