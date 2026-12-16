import type { IconData, Appearance } from './types.js'

export function geometry(icon: IconData, props?: Appearance): {
  path: string
  accent?: { d: string, fill: string }
  width: number | string
  height: number | string
  outline: boolean
  color: string
  strokeWidth: number | string
  vectorEffect?: 'non-scaling-stroke'
}
