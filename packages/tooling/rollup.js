import { readFile } from 'node:fs/promises'
import { basename, dirname, isAbsolute, resolve } from 'node:path'
import { fromSvg, iconModule } from './helpers.js'

const prefix = '\0notinferred:icons:'
const suffix = '.svg?icon'

// Keep ordinary SVG imports on the normal asset pipeline. Only an explicit
// ?icon request compiles a drawing as data, with no runtime filesystem code.
export function icons(options = {}) {
  return {
    name: 'notinferred-icons',
    enforce: 'pre',
    resolveId(source, importer) {
      if (!source.endsWith(suffix) || !importer) return null
      const file = source.slice(0, -5)
      if (!file.startsWith('./') && !file.startsWith('../') && !isAbsolute(file)) return null
      return prefix + resolve(dirname(importer.split('?')[0]), file)
    },
    async load(id) {
      if (!id.startsWith(prefix)) return null
      const file = id.slice(prefix.length)
      this.addWatchFile(file)
      const svg = await readFile(file, 'utf8')
      const name = basename(file, '.svg')
      const { pack, solid, accents = {} } = options
      const accent = Object.hasOwn(accents, name) ? accents[name] : undefined
      return { code: iconModule(fromSvg(name, svg, { pack, solid, accent })), moduleSideEffects: false, map: null }
    }
  }
}
export default icons
