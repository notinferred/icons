import { readFileSync, readdirSync } from 'node:fs'
import { family } from '../scripts/packs.mjs'
import { collectLibrary } from '../collections/library.mjs'
import { iconId } from '../lib/catalog.mjs'
import { readSvg } from '../lib/drawing.mjs'

export const repo = 'https://github.com/notinferred/icons'
export const origin = 'https://icons.notinferred.com'
export const root = new URL('../', import.meta.url)
export const read = file => readFileSync(new URL(file, root))
export const versions = JSON.parse(read('packages/versions.json'))

const react = '^18 || ^19'
const rows = [
  ['web', 'JavaScript', 'Native DOM and server-rendered SVG', {}],
  ['react', 'React', 'React components with forwarded refs', { react }],
  ['vue', 'Vue', 'Vue 3 components and injection defaults', { vue: '^3' }],
  ['svelte', 'Svelte', 'Svelte 5 components with bindable SVG refs', { svelte: '^5' }],
  ['angular', 'Angular', 'Standalone Angular component and typed icon inputs', { '@angular/core': '>=17' }],
  ['solid', 'Solid 1', 'Solid 1 components for browsers and SSR', { 'solid-js': '^1.9' }],
  ['solid2', 'Solid 2', 'Solid 2 components for browsers and SSR', { 'solid-js': '^2', '@solidjs/web': '^2' }],
  ['preact', 'Preact', 'Preact components with forwarded refs', { preact: '^10.27 || ^11' }],
  ['react-native', 'React Native', 'Native components for react-native-svg',
    { react, 'react-native': '>=0.72', 'react-native-svg': '^14 || ^15' }],
  ['astro', 'Astro', 'Astro components with no client runtime', { astro: '^4 || ^5 || ^6 || ^7' }],
  ['hono', 'Hono', 'Hono JSX components for server rendering', { hono: '^4 || ^5' }],
  ['data', 'Icon data', 'Typed paths, site lookup, SVG and motion helpers', {}],
  ['static', 'Static assets', 'SVG files, strings, sprite and icon font', {}],
  ['lab', 'Lab', 'Experimental drawings for use with any adapter', {}],
  ['helpers', 'SVG helpers', 'Parse and validate canonical SVG drawings', {}],
  ['build', 'Icon builder', 'Compile a folder of SVGs into typed modules', {}],
  ['rollup', 'Rollup', 'Import individual SVGs as icon data in Rollup', { rollup: '^4' }]
]

export const packages = rows.map(([id, label, description, peers]) => {
  const base = id === 'web' ? 'icons' : 'icons-' + id
  const track = id === 'lab' ? 'lab' : 'core'
  const name = '@notinferred/' + base
  const version = versions[track]
  return {
    id, name, base, label, description, peers, track, version,
    file: 'notinferred-' + base + '-' + version + '.tgz',
    tooling: ['helpers', 'build', 'rollup'].includes(id),
    data: ['web', 'data', 'lab', 'angular'].includes(id),
    component: !['web', 'data', 'lab', 'angular', 'static', 'helpers', 'build', 'rollup'].includes(id)
  }
})

export function drawings() {
  const { gallery, packs, controls, weights } = collectLibrary()
  const by = kind => gallery.filter(i => family(i) === kind)
  const ui = by('interface')
  const extended = by('ui')
  const aliases = packs.find(p => p.kind === 'ui').aliases
  const occupied = new Set([...ui.flatMap(({ id, aliases }) => [id, ...aliases]), ...controls.items.map(i => i.id)])
  const lab = readdirSync(new URL('./lab/', import.meta.url)).sort().map(file => {
    const id = file.replace(/\.svg$/, '')
    if (!iconId.test(id) || file !== id + '.svg' || occupied.has(id)) throw Error('Invalid Lab name ' + file)
    const d = readSvg('interface', read('packages/lab/' + file).toString())
    if ([...ui, ...extended].some(i => i.d === d)) throw Error('Lab duplicates a stable drawing ' + id)
    return { id, pack: 'interface', d, aliases: [] }
  })
  return { ui, extended, aliases, controls, weights, lab, services: by('services'), tools: by('tools'), gallery, packs }
}

export function pascal(id) {
  return id.split('-').map(s => s[0].toUpperCase() + s.slice(1)).join('')
}

export function compact({ id, pack, d, small, accent, solid }) {
  return { id, pack, d, ...(small && { small }), ...(accent && { accent }), ...(solid && { solid }) }
}

export function installCommand(pkg) {
  return (pkg.tooling ? 'npm install --save-dev ' : 'npm install ') + origin + '/packages/' + pkg.file
}
