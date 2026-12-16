// Isolated gaps, measured separately from the whole-icon trial. The same
// geometry is drawn at 16 placements within one physical pixel.
import { createRequire } from 'node:module'

const playwright = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright')
const sizes = [12, 14, 16, 18, 20, 24, 32, 48]
const gaps = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 2.25, 2.5, 3, 3.5, 4]
const weights = [1.6]
const cutoffs = [89, 128, 166]
const phases = [0, 0.25, 0.5, 0.75]
const shapes = ['parallel', 'diagonal', 'caps', 'dot', 'wide-dot']

function measure({ sizes, gaps, phases, weights, cutoffs, shapes }) {
  // Two separate masks let us distinguish a faded stroke from two marks
  // that become connected. The diagonal also tests corner contacts.
  function masks(c, n, x, y, pen, gap, kind) {
    const half = (pen + gap) / 2
    return [-1, 1].map(sign => {
      c.resetTransform()
      c.clearRect(0, 0, n, n)
      c.translate(n / 2 + x, n / 2 + y)
      c.scale(n / 24, n / 24)
      if (kind === 'diagonal') c.rotate(Math.PI / 4)
      c.lineWidth = pen
      c.lineCap = 'round'
      c.beginPath()
      const at = sign * half
      if (kind === 'caps') {
        c.moveTo(at, 0)
        c.lineTo(sign * 9, 0)
      } else if (kind.endsWith('dot') && sign === 1) {
        const radius = kind === 'dot' ? 0.2 : 0.4
        c.arc(at + radius, 0, radius, 0, Math.PI * 2)
      } else {
        c.moveTo(at, -6)
        c.lineTo(at, 6)
      }
      c.stroke()
      return c.getImageData(0, 0, n, n).data
    })
  }
  function score([a, b], n, cut) {
    let first = false, second = false
    for (let p = 3; p < a.length; p += 4) {
      if (b[p] >= cut) second = true
      if (a[p] < cut) continue
      first = true
      for (let i = -1; i <= 1; i++) {
        for (let j = -1; j <= 1; j++) {
          const x = Math.floor(p / 4) % n + j
          if (x >= 0 && x < n && b[p + 4 * (i * n + j)] >= cut) return 'touch'
        }
      }
    }
    return first && second ? 'clear' : 'fade'
  }
  const counts = {}
  for (const n of new Set(sizes.flatMap(s => [s, 2 * s]))) {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = n
    const c = canvas.getContext('2d', { willReadFrequently: true })
    for (const kind of shapes) for (const pen of weights) for (const gap of gaps) {
      for (const x of phases) for (const y of phases) {
        const samples = masks(c, n, x, y, pen, gap, kind)
        for (const cut of cutoffs) {
          const key = [n, kind, pen, gap, cut].join('/')
          const row = counts[key] ??= { touch: 0, clear: 0, fade: 0 }
          row[score(samples, n, cut)]++
        }
      }
    }
  }
  return counts
}

const experiment = { sizes, gaps, phases, weights, cutoffs, shapes }
const rows = ['browser,version,physical_pixels,shape,stroke,gap,alpha,clear,touch,fade']
for (const engine of ['chromium', 'webkit']) {
  const executablePath = process.env[engine.toUpperCase() + '_BIN']
  const browser = await playwright[engine].launch({ executablePath })
  try {
    const page = await browser.newPage({ offline: true })
    const counts = await page.evaluate(measure, experiment)
    for (const [key, { clear, touch, fade }] of Object.entries(counts)) {
      rows.push([engine, browser.version(), ...key.split('/'), clear, touch, fade].join(','))
    }
  } finally {
    await browser.close()
  }
}
console.log(rows.join('\n'))
