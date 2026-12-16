import { createMemo } from 'solid-js'
import { paint } from './paint.js'

// Build for both the DOM and server renderer. Read through the reactive props
// object on every change, including changes to the requested layout width.
export function createIcon(data) {
  return function Drawing(props) {
    const model = createMemo(() => paint(data ?? props.icon, props))
    return (
      <svg {...model().attrs}>
        {model().title && <title>{model().title}</title>}
        <path {...model().path} />
        {model().accent && <path {...model().accent} />}
        {props.children}
      </svg>
    )
  }
}

export const Icon = /* @__PURE__ */ createIcon()
