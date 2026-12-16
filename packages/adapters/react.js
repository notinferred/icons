import { createContext, createElement as h, forwardRef, useContext } from 'react'
import { paint } from './paint.js'

export const IconContext = /* @__PURE__ */ createContext({})

function draw(icon, props, ref) {
  const { attrs, title, path, accent, children } = paint(icon, props, true)
  return h('svg', { ...attrs, ref }, title ? h('title', null, title) : null, h('path', path), accent ? h('path', accent) : null, children)
}

export function createIcon(data, name) {
  const component = forwardRef(function Drawing(props, ref) {
    return draw(data ?? props.icon, { ...useContext(IconContext), ...props }, ref)
  })
  component.displayName = name ?? data?.id ?? 'Icon'
  return component
}

export const Icon = /* @__PURE__ */ createIcon()
