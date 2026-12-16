import type { IconData, Appearance } from './types.js'

export type IconOptions = Appearance & {
  class?: string
  className?: string
  id?: string
  role?: string
  focusable?: boolean
  tabindex?: number
  [key: `aria-${string}`]: string | boolean | undefined
  [key: `data-${string}`]: string | number | undefined
}
export function defineIcon(icon: IconData): IconData
export function buildIcon(icon: IconData, options?: IconOptions): {
  attrs: Record<string, string | number | boolean>
  path: { d: string, 'vector-effect'?: string }
  accent?: { d: string, fill: string }
  title?: string
}
export function toSvg(icon: IconData, options?: IconOptions): string
export function toDataUri(icon: IconData, options?: IconOptions): string
export function createElement(icon: IconData, options?: IconOptions, document?: Document): SVGSVGElement
