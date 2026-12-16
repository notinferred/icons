const arity = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 }
const token = /[MmLlHhVvCcSsQqTtAaZz]|-?(?:\d+(?:\.\d{1,3})?|\.\d{1,3})/y

// A single path is the interchange format. Only the subset used by the
// drawings is accepted. Coordinates are decimals with up to three places.
export function validatePath(d) {
  if (typeof d !== 'string' || !d.startsWith('M') || d.length > 16384) {
    throw Error('Expected a bounded path starting with M')
  }
  let command
  let count = 0
  let hasEdge = false
  function endCommand() {
    const n = arity[command]
    if (n && (!count || count % n)) throw Error('Incomplete ' + command)
    if (command === 'M' ? count > 2 : n) hasEdge = true
  }

  for (let at = 0; at < d.length;) {
    if (d[at] === ' ') { at++; continue }
    token.lastIndex = at
    const match = token.exec(d)
    if (!match) throw Error('Invalid path at ' + at)
    const value = match[0]
    if (Object.hasOwn(arity, value.toUpperCase())) {
      endCommand()
      command = value.toUpperCase()
      count = 0
    } else {
      if (command === 'Z' || Math.abs(Number(value)) > 1024 ||
          (/\d/.test(d[at - 1]) && !value.startsWith('-'))) {
        throw Error('Invalid coordinate at ' + at)
      }
      if (command === 'A') {
        const index = count % 7
        if (index < 2 && Number(value) < 0) throw Error('Invalid radius')
        if ((index === 3 || index === 4) && !/^[01]$/.test(value)) throw Error('Invalid arc flag')
      }
      count++
    }
    at = token.lastIndex
  }
  endCommand()
  if (!hasEdge) throw Error('Empty path')
}

const prefix = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" '
const outline = 'fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"'

// Width is the layout size, independent of the device pixel ratio.
export const smallLimit = 18
export function drawingAtSize({ d, small }, width) {
  return small && width > 0 && width <= smallLimit ? small : d
}

export function toSvg(family, d) {
  validatePath(d)
  if (!['interface', 'services', 'tools'].includes(family)) throw Error('Unknown family')
  return prefix + (family === 'interface' ? outline : 'fill="currentColor"') +
    '>\n  <path d="' + d + '"/>\n</svg>\n'
}

export function readSvg(family, source) {
  const d = source.match(/<path d="([^"]+)"/)?.[1]
  if (!d || source !== toSvg(family, d)) throw Error('Expected one canonical path')
  return d
}
