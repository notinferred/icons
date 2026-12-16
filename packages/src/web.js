import { createElement } from './build.js'

// Callers pass only the drawings in use. Unknown names remain intact.
export function createIcons({ icons, root = globalThis.document, ...options }) {
  const byName = new Map()
  for (const [name, icon] of Object.entries(icons)) {
    byName.set(icon.id, icon)
    byName.set(name, icon)
    byName.set(name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase(), icon)
  }
  const rendered = []
  for (const el of root.querySelectorAll('[data-icon]:not(svg)')) {
    const icon = byName.get(el.getAttribute('data-icon'))
    if (!icon) continue
    const attrs = { ...options }
    for (const { name, value } of el.attributes) {
      if (name === 'class') attrs.className = [options.className ?? options.class, value].filter(Boolean).join(' ')
      else if (name === 'data-size') attrs.size = value
      else if (name === 'data-color') attrs.color = value
      else if (/^(?:aria-|data-|role$|id$|title$|width$|height$)/.test(name)) attrs[name] = value
    }
    delete attrs.class
    if (options.class && attrs.className == null) attrs.className = options.class
    const svg = createElement(icon, attrs, el.ownerDocument)
    el.replaceWith(svg)
    rendered.push(svg)
  }
  return rendered
}
