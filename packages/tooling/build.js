import { readdir, mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fromSvg, iconName, iconModule } from './helpers.js'

export async function compileIcons(directory, { pack = 'interface', solid, accents = {}, small } = {}) {
  async function names(path) {
    const entries = await readdir(path, { withFileTypes: true })
    return entries.filter(f => f.isFile() && f.name.endsWith('.svg')).map(f => f.name.slice(0, -4)).sort()
  }
  const ids = await names(directory)
  if (!ids.length) throw Error('No SVGs in ' + directory)
  const compact = new Set(small ? await names(small) : [])
  for (const id of [...compact, ...Object.keys(accents)]) {
    if (!ids.includes(id)) throw Error('Reference to unknown icon ' + id)
  }
  const exports = new Set(), modules = {}, index = []
  for (const id of ids) {
    const name = iconName(id)
    if (exports.has(name)) throw Error('Duplicate export name ' + name)
    exports.add(name)
    const source = await readFile(join(directory, id + '.svg'), 'utf8')
    const alternate = compact.has(id) ? await readFile(join(small, id + '.svg'), 'utf8') : undefined
    try {
      const accent = Object.hasOwn(accents, id) ? accents[id] : undefined
      const data = fromSvg(id, source, { pack, solid, accent, small: alternate })
      modules['icons/' + id + '.js'] = iconModule(data)
      const fields = Object.keys(data).map(k => {
        const type = ['id', 'pack', 'solid'].includes(k) ? JSON.stringify(data[k]) : 'string'
        return 'readonly ' + k + ': ' + type
      })
      modules['icons/' + id + '.d.ts'] = 'declare const icon: { ' + fields.join('; ') + ' }\nexport default icon\n'
    } catch (error) {
      throw Error(id + '.svg: ' + error.message, { cause: error })
    }
    const line = "export { default as " + name + " } from './icons/" + id + ".js'\n"
    index.push(line)
  }
  modules['index.js'] = index.join('')
  modules['index.d.ts'] = modules['index.js']
  modules['package.json'] = JSON.stringify({ private: true, type: 'module', sideEffects: false }, null, 2) + '\n'
  return { ids, modules }
}

// Validate all files before writing anything. The output is a new, private
// ESM folder so generation never replaces hand-drawn SVGs or previous output.
export async function buildIcons(directory, output, options) {
  const { ids, modules } = await compileIcons(directory, options)
  await mkdir(output)
  await mkdir(join(output, 'icons'))
  for (const [file, text] of Object.entries(modules)) {
    await writeFile(join(output, file), text, { flag: 'wx' })
  }
  return ids
}
