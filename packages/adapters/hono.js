import { jsx } from 'hono/jsx'
import { paint } from './paint.js'

export function createIcon(data) {
  return function Drawing(props = {}) {
    const { attrs, title, path, accent, children } = paint(data ?? props.icon, props)
    return jsx('svg', attrs, title ? jsx('title', {}, title) : null, jsx('path', path), accent ? jsx('path', accent) : null, children)
  }
}

export const Icon = /* @__PURE__ */ createIcon()
