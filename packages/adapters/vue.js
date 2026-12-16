import { defineComponent, h, inject } from 'vue'
import { paint } from './paint.js'

export const IconContext = /* @__PURE__ */ Symbol('notinferred.icons')

export function createIcon(data, name) {
  return defineComponent({
    name: name ?? data?.id ?? 'Icon',
    inheritAttrs: false,
    setup(_, { attrs, slots }) {
      const defaults = inject(IconContext, {})
      return () => {
        const props = { ...defaults }
        for (const [key, value] of Object.entries(attrs)) {
          const prop = aliases[key] ?? key
          props[prop] = value === '' && (prop === 'absoluteStrokeWidth' || prop === 'nonScalingStroke') ? true : value
        }
        const { attrs: svg, title, path, accent } = paint(data ?? props.icon, props)
        return h('svg', svg, [title ? h('title', title) : null, h('path', path), accent ? h('path', accent) : null, slots.default?.()])
      }
    }
  })
}

const aliases = {
  'stroke-width': 'strokeWidth',
  'optical-size': 'opticalSize',
  'absolute-stroke-width': 'absoluteStrokeWidth',
  'non-scaling-stroke': 'nonScalingStroke'
}
export const Icon = /* @__PURE__ */ createIcon()
