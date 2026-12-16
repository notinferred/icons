import type { Plugin } from 'rollup'
import type { Input } from './helpers.js'
export type { IconData } from './types.js'
export interface Options extends Pick<Input, 'pack' | 'solid'> {
  accents?: Record<string, string>
}
export function icons(options?: Options): Plugin
export default icons
