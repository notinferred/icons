import type { IconData } from './types.js'

export type { IconData } from './types.js'
export interface Input {
  pack?: IconData['pack']
  solid?: true
  accent?: string
  /** A second canonical SVG for compact displays. */
  small?: string
}

export const smallLimit: number
export function drawingAtSize(icon: Pick<IconData, 'd' | 'small'>, width: number): string
export function validatePath(path: string): void
export function splitInk(path: string, accent?: string): [{ d: string }, { d: string; fill: string }?]
export function iconName(id: string): string
export function fromSvg(id: string, svg: string, options?: Input): IconData
export function canonicalSvg(icon: IconData, compact?: boolean): string
export function iconModule(icon: IconData): string
