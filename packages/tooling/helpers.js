import { readSvg, toSvg } from './drawing.js'

export { validatePath, splitInk, drawingAtSize, smallLimit } from './drawing.js'

export function iconName(id) {
  if (typeof id !== 'string' || !/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(id)) {
    throw Error('Expected a lowercase hyphenated icon ID')
  }
  return id.split('-').map(part => part[0].toUpperCase() + part.slice(1)).join('')
}

function kind({ pack, solid, accent }) {
  if (solid !== undefined && (pack !== 'ui' || solid !== true)) throw Error('Only UI controls can be solid')
  if (accent !== undefined && (pack === 'ui' || pack === 'interface')) throw Error('Controls use one ink')
  if (pack === 'core' || pack === 'extra') return 'services'
  if (pack === 'ui' && !solid) return 'interface'
  if (pack === 'interface' || pack === 'tools' || pack === 'ui') return pack
  throw Error('Unknown drawing pack')
}

export function fromSvg(id, svg, { pack = 'interface', solid, accent, small } = {}) {
  iconName(id)
  const family = kind({ pack, solid, accent })
  const read = text => readSvg(family, text.replaceAll('\r\n', '\n'), accent)
  const data = { id, pack, d: read(svg) }
  if (small !== undefined) data.small = read(small)
  if (solid) data.solid = true
  if (accent) data.accent = accent
  return data
}

export function canonicalSvg(icon, compact = false) {
  iconName(icon.id)
  return toSvg(kind(icon), compact && icon.small !== undefined ? icon.small : icon.d, icon.accent)
}

export function iconModule(icon) {
  const primary = canonicalSvg(icon)
  const small = icon.small === undefined ? undefined : canonicalSvg(icon, true)
  const drawing = fromSvg(icon.id, primary, { ...icon, small })
  return 'export default ' + JSON.stringify(drawing) + '\n'
}
