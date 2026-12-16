import type { IconData } from './types.js'
import type { IconOptions } from './build.js'
export function createIcons(options: IconOptions & {
  icons: Readonly<Record<string, IconData>>
  root?: ParentNode
}): SVGSVGElement[]
