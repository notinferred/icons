import { paint } from './paint.js'
import { validatePath, splitInk } from './drawing.js'

const ns = 'http://www.w3.org/2000/svg'
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;')
  .replaceAll('<', '&lt;').replaceAll('>', '&gt;')

export function defineIcon(data) {
  if (typeof data?.id !== 'string' || !/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(data.id) ||
      !['interface', 'ui', 'core', 'extra', 'tools'].includes(data.pack)) throw Error('Invalid icon')
  if (data.solid !== undefined && (data.pack !== 'ui' || data.solid !== true)) throw Error('Invalid solid control')
  validatePath(data.d)
  if (data.small !== undefined) validatePath(data.small)
  if (data.accent !== undefined) {
    if (data.pack === 'interface' || data.pack === 'ui') throw Error('Controls use one ink')
    splitInk(data.d, data.accent)
    if (data.small) splitInk(data.small, data.accent)
  }
  return { id: data.id, pack: data.pack, d: data.d, ...(data.small && { small: data.small }),
    ...(data.accent && { accent: data.accent }), ...(data.solid && { solid: true }) }
}

export function buildIcon(icon, options = {}) {
  const { attrs, path, accent, title } = paint(icon, options)
  validatePath(path.d)
  if (accent) validatePath(accent.d)
  // The DOM and XML renderers intentionally expose only static SVG attributes.
  for (const [name, value] of Object.entries(attrs)) {
    if (!/^(?:xmlns|viewBox|width|height|stroke|stroke-width|stroke-linecap|stroke-linejoin|fill|class|role|id|focusable|tabindex|(?:aria|data)-[a-z0-9-]+)$/.test(name)) {
      throw Error('Unsupported SVG attribute ' + name)
    }
    if (value == null) delete attrs[name]
    else if (/^(?:stroke|fill)$/.test(name) && /url\s*\(|\\|\/\*/i.test(String(value))) throw Error('Use a plain color')
  }
  return { attrs, path, ...(accent && { accent }), title }
}

function attributes(values) {
  return Object.entries(values).map(([key, value]) => ' ' + key + '="' + escape(value) + '"').join('')
}

export function toSvg(icon, options) {
  const { attrs, path, accent, title } = buildIcon(icon, options)
  return '<svg' + attributes(attrs) + '>' + (title ? '<title>' + escape(title) + '</title>' : '') +
    '<path' + attributes(path) + '/>' + (accent ? '<path' + attributes(accent) + '/>' : '') + '</svg>'
}

export function toDataUri(icon, options) {
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(toSvg(icon, options))
}

export function createElement(icon, options, document = globalThis.document) {
  if (!document) throw Error('Provide a document or use toSvg() for server rendering')
  const { attrs, path, accent, title } = buildIcon(icon, options)
  const node = (tag, values) => {
    const el = document.createElementNS(ns, tag)
    for (const [key, value] of Object.entries(values)) el.setAttribute(key, value)
    return el
  }
  const svg = node('svg', attrs)
  if (title) {
    const text = node('title', {})
    text.textContent = title
    svg.append(text)
  }
  svg.append(node('path', path))
  if (accent) svg.append(node('path', accent))
  return svg
}
