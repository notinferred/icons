import { drawingAtSize, validatePath } from './drawing.mjs'

// Optional metadata for interface artwork only. Slice exclusively at absolute
// moves, preserving every control point and relative command in the source.
// Each row selects [start, count, name, pivot, example pose]. Negative indices
// count from the end. A count of zero includes all remaining subpaths.
const centre = [12, 12]
const definitions = new Map()
function register(ids, start, count, name, pivot, pose) {
  for (const id of ids.split(' ')) definitions.set(id, { start, count, name, pivot, pose })
}

register('radar', 2, 1, 'sweep', centre, ['rotate', 12])
register('clock clock-alert clock-check clock-pause clock-plus clock-x', 1, 1, 'hands', centre, ['rotate', 30])
register('timer', -1, 1, 'hand', [12, 13.5], ['rotate', 45])
register('alarm-clock', 1, 1, 'hands', [12, 13], ['rotate', 30])
register('calendar-clock file-clock list-clock', -1, 1, 'hands', [17.25, 17], ['rotate', 30])
register('bell bell-ring', 0, 2, 'bell', [12, 3.5], ['rotate', 5])
register('siren', 2, 3, 'rays', [12, 13], ['fade', 0.55])
register('check-check', 1, 1, 'second-check', [17, 12], ['fade', 0.65])
register('circle-off', 0, 1, 'slash', centre, ['fade', 0.55])
register('circle-pause circle-check circle-play circle-plus circle-minus circle-x', 1, 0, 'state', centre, ['fade', 0.5])
register('archive-restore', -2, 2, 'arrow', [12, 14.5], ['translate', 0, -0.5])
register('file-search calendar-search list-search folder-search', -2, 2, 'lens', [16.5, 15], ['translate', -0.5, 0.5])
register('toggle-left', -1, 1, 'knob', [9, 12], ['translate', 6, 0])
register('toggle-right', -1, 1, 'knob', [15, 12], ['translate', -6, 0])
register('one-time-code', -6, 6, 'digits', [12, 13.5], ['fade', 0.45])
register('passkey folder-key file-key private-key', -1, 1, 'key', [16, 16], ['fade', 0.5])
register('key-plus key-minus key-check', 2, 0, 'state', [5, 5], ['fade', 0.5])
register('bell-dot bell-check bell-minus bell-plus bell-z', 2, 0, 'state', [17.75, 5.5], ['fade', 0.5])
register('copy-check copy-plus copy-x', 2, 0, 'state', [14.75, 14.75], ['fade', 0.5])
register('eye', -1, 1, 'pupil', centre, ['translate', 1, 0])
register('sun', 1, 0, 'rays', centre, ['rotate', 22.5])
register('download', 0, 1, 'arrow', [12, 8.5], ['translate', 0, 1])
register('upload', 0, 2, 'arrow', [12, 9], ['translate', 0, -1])
register('cloud-download', 1, 2, 'arrow', [12, 15.75], ['translate', 0, 0.75])
register('cloud-upload', 1, 2, 'arrow', [12, 15.75], ['translate', 0, -0.75])
register('loader loader-lines', 0, 0, 'spinner', centre, ['rotate', 90])

const whole = { start: 0, count: 0, name: 'glyph', pivot: centre, pose: ['rotate', 3] }
export function interfaceParts(item, width) {
  if (item.pack !== 'interface') throw Error('Motion parts are for interface drawings only')
  const d = drawingAtSize(item, width)
  validatePath(d)
  const { start, count, name, pivot, pose } = definitions.get(item.id) ?? whole
  const paths = d.split(/(?=M)/)
  const a = start < 0 ? paths.length + start : start
  const b = count ? a + count : paths.length
  if (a < 0 || a >= b || b > paths.length) throw Error('Check part boundaries on ' + item.id)
  const parts = []
  if (a) parts.push({ name: 'body', d: paths.slice(0, a).join('') })
  parts.push({ name, d: paths.slice(a, b).join(''), pivot: [...pivot], pose: [...pose] })
  if (b < paths.length) parts.push({ name: a ? 'detail' : 'body', d: paths.slice(b).join('') })
  return parts
}

// No timeline, styles or animation policy. The host owns time and interaction.
export function poseAt(part, progress) {
  if (!(typeof progress === 'number' && progress >= 0 && progress <= 1)) throw Error('Expected progress in [0, 1]')
  if (!part.pose || progress === 0) return {}
  const [kind, a, b] = part.pose
  const n = v => Number(v.toFixed(4))
  if (kind === 'rotate') return { transform: 'rotate(' + n(a * progress) + ' ' + part.pivot.join(' ') + ')' }
  if (kind === 'translate') return { transform: 'translate(' + n(a * progress) + ' ' + n(b * progress) + ')' }
  if (kind === 'fade') return { opacity: n(1 - progress * a) }
  throw Error('Unknown example pose')
}

export function layeredSvg(item, width) {
  const body = interfaceParts(item, width).map(part => {
    const attrs = part.pivot ? ' data-pivot="' + part.pivot.join(' ') + '"' : ''
    return '  <g data-part="' + part.name + '"' + attrs + '><path d="' + part.d + '"/></g>'
  })
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
    'stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">\n' + body.join('\n') + '\n</svg>\n'
}
