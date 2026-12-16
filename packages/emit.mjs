import { compact, pascal } from './catalog.mjs'
import { drawingKind } from '../lib/changes.mjs'
import { toSvg } from '../lib/drawing.mjs'

const extra = { cplusplus: 'CPlusPlus', csharp: 'CSharp', fsharp: 'FSharp',
  github: 'GitHub', githubcopilot: 'GitHubCopilot', mcp: 'MCP', openai: 'OpenAI',
  codex: 'Codex', cronradar: 'CronRadar', spotify: 'Spotify', raspberrypi: 'RaspberryPi' }

function symbol(item, namespace) {
  if (namespace === 'icons' || namespace === 'ui') return pascal(item.id)
  const words = item.name.match(/[A-Za-z0-9]+/g) ?? []
  const name = words.map(s => s[0].toUpperCase() + s.slice(1)).join('')
  return extra[item.id] ?? (/^[A-Z]/.test(name) && name.length <= 35 ? name : pascal(item.id))
}

function definition(pkg, item, name) {
  const value = JSON.stringify(compact(item))
  if (pkg.data) return `export default ${value}\n`
  if (pkg.id === 'static') return `export default ${JSON.stringify(toSvg(drawingKind(item), item.d))}\n`
  if (pkg.id === 'svelte') {
    return `<script>
  import Icon from '../Icon.svelte'
  let { ref = $bindable(), ...props } = $props()
  const data = ${value}
</script>
<Icon {...props} bind:ref icon={data} />
`
  }
  if (pkg.id === 'astro') {
    return `---
import Icon from '../Icon.astro'
const data = ${value}
---
<Icon {...Astro.props} icon={data}><slot /></Icon>
`
  }
  const source = pkg.id.startsWith('solid') ? '#renderer' : '../renderer.js'
  return `import { createIcon } from '${source}'\nexport default /* @__PURE__ */ createIcon(${value}, '${name}')\n`
}

function definitionType(pkg, item) {
  if (pkg.data) {
    return `import type { IconData } from '../types.js'\ndeclare const data: IconData & { readonly id: '${item.id}'; readonly pack: '${item.pack}' }\nexport default data\n`
  }
  if (pkg.id === 'static') return 'declare const svg: string\nexport default svg\n'
  return "import type { IconComponent } from '../renderer.js'\ndeclare const component: IconComponent\nexport default component\n"
}

export function emitCollection(pkg, items, folder, files, exports, references = {}) {
  const components = pkg.id === 'svelte' || pkg.id === 'astro'
  const ext = components ? pkg.id : 'js'
  const imports = [], names = [], aliases = new Map(), symbols = new Map()
  const ui = folder === 'ui'
  const dynamic = ui ? 'ui/dynamic' : 'dynamic'
  const prefix = ui ? './' : './icons/'
  const addImport = (slug, path) => {
    names.push(slug)
    imports.push(`  '${slug}': () => import('${path}.${ext}')`)
  }
  const expose = (name, id) => {
    if (symbols.has(name)) {
      if (symbols.get(name) !== id) throw Error('Export name collision ' + name + ' in ' + folder)
      return
    }
    symbols.set(name, id)
  }
  for (const item of items) {
    const id = item.id
    const name = symbol(item, folder)
    files.set(`${folder}/${id}.${ext}`, definition(pkg, item, name))
    files.set(`${folder}/${id}.d.ts`, definitionType(pkg, item))
    for (const slug of [id, ...(item.aliases ?? [])]) {
      const exported = slug === id ? name : pascal(slug)
      expose(exported, id)
      if (folder === 'icons') expose(exported + 'Icon', id)
      if (slug !== id) aliases.set(slug, folder + '/' + id)
      if (folder === 'icons' || ui) addImport(slug, prefix + id)
    }
  }

  // Compatible names use the original module, even in a different collection.
  for (const [slug, id] of Object.entries(references)) {
    const path = '../icons/' + id
    expose(pascal(slug), path)
    aliases.set(slug, 'icons/' + id)
    addImport(slug, path)
  }
  const barrel = suffix => Array.from(symbols, ([name, id]) =>
    `export { default as ${name} } from '${id.startsWith('../') ? '' : './'}${id}.${suffix}'\n`).join('')
  files.set(folder + '/index.js', barrel(ext))
  files.set(folder + '/index.d.ts', barrel('js'))
  exports['./' + folder] = { types: './' + folder + '/index.d.ts', default: './' + folder + '/index.js' }
  exports['./' + folder + '/*'] = {
    types: './' + folder + '/*.d.ts',
    ...(components && { [pkg.id]: './' + folder + '/*.' + ext }),
    default: './' + folder + '/*.' + ext
  }
  for (const [alias, id] of aliases) {
    exports['./' + folder + '/' + alias] = {
      types: `./${id}.d.ts`, ...(components && { [pkg.id]: `./${id}.${ext}` }), default: `./${id}.${ext}`
    }
  }
  if (folder !== 'icons' && !ui) return

  files.set(dynamic + '.js', `export const dynamicIconImports = {
${imports.join(',\n')}
}

export function isIconName(name) {
  return typeof name === 'string' && Object.prototype.hasOwnProperty.call(dynamicIconImports, name)
}

export async function loadIcon(name) {
  if (!isIconName(name)) throw RangeError('Unknown icon: ' + String(name))
  return (await dynamicIconImports[name]()).default
}
export default dynamicIconImports
`)
  const root = ui ? '../' : './'
  const type = pkg.data ? `import('${root}types.js').IconData` : pkg.id === 'static'
    ? 'string' : `import('${root}renderer.js').IconComponent`
  files.set(dynamic + '.d.ts', `export type IconName = ${names.map(n => "'" + n + "'").join(' | ')}
type Drawing = ${type}
export const dynamicIconImports: Record<IconName, () => Promise<{ default: Drawing }>>
export function isIconName(name: unknown): name is IconName
export function loadIcon(name: IconName): Promise<Drawing>
export default dynamicIconImports
`)
  exports['./' + dynamic] = { types: './' + dynamic + '.d.ts', default: './' + dynamic + '.js' }
}
