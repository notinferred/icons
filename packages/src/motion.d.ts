import type { IconData } from './types.js'

export interface IconPart {
  name: string
  d: string
  pivot?: [number, number]
  pose?: [string, ...number[]]
}
export function interfaceParts(icon: IconData, width?: number): IconPart[]
export function poseAt(part: IconPart, progress: number): { transform?: string; opacity?: number }
export function layeredSvg(icon: IconData, width?: number): string
