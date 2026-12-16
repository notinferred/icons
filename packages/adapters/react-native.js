import { createContext, createElement as h, forwardRef, useContext } from 'react'
import { Platform } from 'react-native'
import { Svg, Path } from 'react-native-svg'
import { geometry } from './paint.js'

export const IconContext = /* @__PURE__ */ createContext({})

export function createIcon(data, name) {
  const component = forwardRef(function Drawing(props, ref) {
    const options = { ...useContext(IconContext), ...props }
    const { icon, size, width, height, color, opticalSize, strokeWidth, absoluteStrokeWidth,
      nonScalingStroke, monochrome, title, accessibilityLabel = title, children, ...rest } = options
    const g = geometry(data ?? icon, options)
    return h(Svg, {
      ref, viewBox: '0 0 24 24', width: g.width, height: g.height,
      color: g.color, fill: g.outline ? 'none' : g.color,
      ...(g.outline && { stroke: g.color, strokeWidth: g.strokeWidth, strokeLinecap: 'round', strokeLinejoin: 'round' }),
      ...(Platform.OS === 'web' ? { 'aria-hidden': accessibilityLabel ? undefined : true }
        : { accessible: !!accessibilityLabel }),
      accessibilityRole: 'image', accessibilityLabel,
      ...rest
    }, h(Path, { d: g.path, vectorEffect: g.vectorEffect }), g.accent ? h(Path, g.accent) : null, children)
  })
  component.displayName = name ?? data?.id ?? 'Icon'
  return component
}

export const Icon = /* @__PURE__ */ createIcon()
