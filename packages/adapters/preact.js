import { createContext, h } from 'preact'
import { forwardRef } from 'preact/compat'
import { useContext } from 'preact/hooks'
import { paint } from './paint.js'

export const IconContext = /* @__PURE__ */ createContext({})

export function createIcon(data, name) {
  const component = forwardRef(function Drawing(props, ref) {
    const { attrs, title, path, accent, children } = paint(data ?? props.icon, { ...useContext(IconContext), ...props })
    return h('svg', { ...attrs, ref }, title ? h('title', null, title) : null, h('path', path), accent ? h('path', accent) : null, children)
  })
  component.displayName = name ?? data?.id ?? 'Icon'
  return component
}

export const Icon = /* @__PURE__ */ createIcon()
