import { drawingAtSize, splitInk } from './drawing.js'

// CSS lengths such as 1em have no fixed pixel equivalent at build or SSR time.
function pixels(value) {
  if (typeof value === 'string') {
    if (!/^(?:\d+(?:\.\d+)?|\.\d+)(?:px)?$/.test(value)) return 0
    value = Number.parseFloat(value)
  }
  return Number.isFinite(value) && value > 0 ? value : 0
}

export function geometry(icon, props = {}) {
  const { size = 24, width = size, height = size, opticalSize, color = 'currentColor',
    absoluteStrokeWidth, nonScalingStroke } = props
  const px = pixels(width)
  const drawing = drawingAtSize(icon, opticalSize == null ? px : pixels(opticalSize))
  const control = icon.pack === 'interface' || icon.pack === 'ui'
  const outline = control && !icon.solid
  const [main, accent] = splitInk(drawing, control || props.monochrome ? undefined : icon.accent)
  const pen = props.strokeWidth ?? props['stroke-width'] ?? 1.6
  const fixed = outline && (nonScalingStroke || (absoluteStrokeWidth && !px))
  const strokeWidth = absoluteStrokeWidth && px && !fixed && Number.isFinite(+pen)
    ? +(+pen * 24 / px).toFixed(4) : pen
  return { path: main.d, accent, width, height, outline, color, strokeWidth,
    vectorEffect: fixed ? 'non-scaling-stroke' : undefined }
}

export function paint(icon, props = {}, camel = false) {
  const { size, width, height, opticalSize, color, strokeWidth, 'stroke-width': pen,
    absoluteStrokeWidth, nonScalingStroke, monochrome, title, class: classValue, className, children,
    icon: ignored, ...rest } = props
  const g = geometry(icon, props)
  const attrs = {
    xmlns: 'http://www.w3.org/2000/svg', viewBox: '0 0 24 24',
    width: g.width, height: g.height,
    fill: g.outline ? 'none' : g.color
  }
  if (g.outline) {
    attrs.stroke = g.color
    attrs[camel ? 'strokeWidth' : 'stroke-width'] = g.strokeWidth
    attrs[camel ? 'strokeLinecap' : 'stroke-linecap'] = 'round'
    attrs[camel ? 'strokeLinejoin' : 'stroke-linejoin'] = 'round'
  }
  if (classValue != null || className != null) attrs[camel ? 'className' : 'class'] = classValue ?? className
  const labelled = rest['aria-label'] || rest['aria-labelledby']
  if (title || labelled) {
    attrs.role = 'img'
    if (title && !labelled) attrs['aria-label'] = title
  } else if (!rest.role && rest['aria-hidden'] == null) {
    attrs['aria-hidden'] = 'true'
  }
  const path = { d: g.path }
  if (g.vectorEffect) path[camel ? 'vectorEffect' : 'vector-effect'] = g.vectorEffect
  return { attrs: { ...attrs, ...rest }, title, path, accent: g.accent, children }
}
