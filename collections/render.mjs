function escape(text) {
  return String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;')
}

function wrap(title, body, attrs, w = 24, h = 24) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" ${attrs}><title>${escape(title)}</title>${body}</svg>\n`
}

const path = (d, attrs = '') => d ? `<path d="${d}"${attrs ? ' ' + attrs : ''}/>` : ''
const line = pen => `fill="none" stroke="currentColor" stroke-width="${pen}" stroke-linecap="round" stroke-linejoin="round"`

export function controlSvg(icon, { weight = 1.6, instance = '' } = {}) {
  const s = icon.drawing
  const pen = weight
  if (!Number.isFinite(pen) || pen < .5 || pen > 3) throw Error('Expected a stroke between 0.5 and 3')
  let body = path(s.d) + path(s.v, 'stroke-dasharray="2 2.6"') + path(s.df, 'fill="currentColor" stroke="none"')
  if (s.knock || s.cut) {
    // Each cutout has a private ID. Use a suffix for repeated inline instances.
    const key = 'cut-' + icon.id + (instance ? '-' + instance : '') + '-standard'
    if (!/^[A-Za-z0-9-]+$/.test(key)) throw Error('Invalid mask ID')
    const erase = path(s.knock, 'fill="#000" stroke="none"') +
      path(s.cut, 'fill="none" stroke="#000" stroke-width="' + Math.max(1.8, pen) + '"')
    body = `<defs><mask id="${key}" maskUnits="userSpaceOnUse" x="-4" y="-4" width="32" height="32"><rect x="-4" y="-4" width="32" height="32" fill="#fff" stroke="none"/>${erase}</mask></defs><g mask="url(#${key})">${body}</g>`
  }
  body += path(s.b)
  if (s.m) body = `<g transform="matrix(${s.m.join(' ')})">${body}</g>`
  return wrap(icon.label, body, line(pen))
}
