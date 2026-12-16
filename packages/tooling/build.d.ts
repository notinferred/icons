import type { Input } from './helpers.js'
export type { IconData } from './types.js'
export interface Options extends Pick<Input, 'pack' | 'solid'> {
  small?: string
  accents?: Record<string, string>
}
export function compileIcons(directory: string, options?: Options): Promise<{
  ids: string[]
  modules: Record<string, string>
}>
export function buildIcons(directory: string, output: string, options?: Options): Promise<string[]>
