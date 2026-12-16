import { readdirSync } from 'node:fs'
import { repo, origin, root, read, compact } from './catalog.mjs'
import { compileAngular, compileSolid } from './compile.mjs'
import { declarations } from './types.mjs'
import { readme } from './guides.mjs'
import { emitCollection } from './emit.mjs'

function file(name) {
  return { types: './' + name + '.d.ts', default: './' + name + '.js' }
}

function metadata(pkg, exports, imports) {
  return {
    name: pkg.name,
    version: pkg.version,
    description: pkg.description + ' from Icons by notinferred.',
    type: 'module',
    license: 'AGPL-3.0-only',
    author: 'notinferred',
    homepage: origin + '/packages/#' + pkg.id,
    repository: { type: 'git', url: 'git+' + repo + '.git', directory: 'packages' },
    bugs: { url: repo + '/issues' },
    keywords: ['icons', 'svg', 'notinferred', 'interface', 'typescript', pkg.id],
    publishConfig: { access: 'public' },
    sideEffects: pkg.id === 'static' ? ['**/*.css'] : false,
    main: exports['.'].default,
    ...(pkg.id === 'build' && { bin: { 'icons-build': './cli.js' } }),
    ...(pkg.tooling && pkg.id !== 'helpers' && { engines: { node: '>=22.2' } }),
    module: exports['.'].default,
    types: './index.d.ts',
    ...(pkg.id === 'svelte' && { svelte: './components.ts' }),
    ...(pkg.id === 'react-native' && { 'react-native': './index.js' }),
    ...(imports && { imports }),
    exports,
    ...(Object.keys(pkg.peers).length && { peerDependencies: pkg.peers })
  }
}

function addSiteLookup(services, files) {
  // Registering the complete lookup is an explicit entry point. The base data
  // index does not import this table or any product artwork.
  const keys = Object.fromEntries(services.flatMap(s => s.sites.map(host => [host, s.id])))
  files.set('hosts.js', `const hosts = ${JSON.stringify(keys)}
export function siteId(hostname) {
  if (typeof hostname !== 'string' || !/^[A-Za-z0-9.-]{1,253}$/.test(hostname)) return null
  const key = hostname.toLowerCase()
  return Object.hasOwn(hosts, key) ? hosts[key] : null
}
`)
  files.set('hosts.d.ts', `export type SiteId = ${services.map(s => "'" + s.id + "'").join(' | ')}
export function siteId(hostname: string): SiteId | null
`)
  const byId = Object.fromEntries(services.map(s => [s.id, compact(s)]))
  files.set('sites.js', `import { siteId } from './hosts.js'
const byId = ${JSON.stringify(byId)}
export function markForSite(hostname) {
  const id = siteId(hostname)
  return id ? byId[id] : null
}
export { siteId }
`)
  files.set('sites.d.ts', `export { siteId, type SiteId } from './hosts.js'
export function markForSite(hostname: string): import('./types.js').IconData | null
`)
}

function includeNotices(files) {
  for (const name of ['SOURCES.md', 'services.json', 'tools.json']) files.set(name, read(name))
  for (const name of readdirSync(new URL('licenses/', root))) files.set('licenses/' + name, read('licenses/' + name))
}

export function assemble(pkg, all, library, assets) {
  const { ui, extended, aliases, tools, services, lab } = library
  const files = new Map()
  const exports = { '.': file('index'), './package.json': './package.json' }
  let imports
  let index = "export * from './icons/index.js'\n"
  let types = ''
  const js = (name, path = 'src/' + name + '.js') => files.set(name + '.js', read('packages/' + path))
  const dts = name => files.set(name + '.d.ts', read('packages/src/' + name + '.d.ts'))
  const fromLib = (name, source) => files.set(name + '.js',
    read('lib/' + source + '.mjs').toString().replaceAll('./drawing.mjs', './drawing.js'))

  if (pkg.id !== 'static') {
    dts('types')
    types += "export type { IconData, Appearance } from './types.js'\n"
  }
  if (pkg.tooling) {
    fromLib('drawing', 'drawing')
    for (const ext of ['js', 'd.ts']) {
      if (pkg.id !== 'helpers') files.set('helpers.' + ext, read('packages/tooling/helpers.' + ext))
      files.set('index.' + ext, read('packages/tooling/' + pkg.id + '.' + ext))
    }
    if (pkg.id === 'build') files.set('cli.js', read('packages/tooling/cli.js'))
    if (pkg.id === 'rollup') {
      files.set('client.d.ts', read('packages/tooling/client.d.ts'))
      exports['./client'] = { types: './client.d.ts' }
    }
    return finish()
  }
  if (!['static', 'lab'].includes(pkg.id)) {
    js('paint')
    fromLib('drawing', 'drawing')
  }
  if (['data', 'static'].includes(pkg.id)) includeNotices(files)
  emitCollection(pkg, pkg.id === 'lab' ? lab : ui, 'icons', files, exports)
  if (pkg.id !== 'lab') {
    emitCollection(pkg, extended, 'ui', files, exports, aliases)
    files.set('ui/README.md', read('collections/README.md'))
    files.set('ui/material.json', read('collections/ui/material.json'))
    exports['./ui/material.json'] = './ui/material.json'
  }
  if (pkg.id === 'web' || pkg.id === 'data') {
    js('build')
    dts('build')
    exports['./build'] = file('build')
    index += "export * from './build.js'\n"
    if (pkg.id === 'web') {
      js('web')
      dts('web')
      index += "export * from './web.js'\n"
    }
  }
  if (pkg.id === 'data') {
    emitCollection(pkg, services, 'services', files, exports)
    emitCollection(pkg, tools, 'tools', files, exports)
    addSiteLookup(services, files)
    for (const [name, source] of [['motion', 'parts'], ['catalog', 'catalog']]) {
      fromLib(name, source)
      dts(name)
    }
    for (const entry of ['sites', 'hosts', 'motion', 'catalog']) exports['./' + entry] = file(entry)
  } else if (pkg.id === 'static') {
    for (const [name, bytes] of assets.svg) files.set(name, bytes)
    for (const [name, bytes] of assets.font) files.set('font/' + name, bytes)
    for (const pattern of ['icons/*.svg', 'ui/*.svg', 'services/*.svg', 'tools/*.svg', 'small/*', 'sprite.svg', 'aliases.json', 'font/*']) {
      exports['./' + pattern] = './' + pattern
    }
  } else if (pkg.id === 'angular') {
    const ng = compileAngular()
    files.set('renderer.js', ng.js)
    files.set('renderer.d.ts', ng.types)
    dts('paint')
    index += "export { Icon } from './renderer.js'\n"
    types += "export type { Appearance as IconProps } from './types.js'\n"
  } else if (pkg.component) {
    files.set('renderer.d.ts', declarations(pkg.id))
    if (['astro', 'svelte'].includes(pkg.id)) {
      const filename = 'Icon.' + pkg.id
      files.set(filename, read('packages/adapters/' + filename))
      exports['.'] = { types: './index.d.ts', [pkg.id]: './index.js', default: './index.js' }
    } else if (pkg.id.startsWith('solid')) {
      files.set('server.js', compileSolid(pkg.id, 'ssr'))
      files.set('browser.js', compileSolid(pkg.id, 'dom'))
      imports = { '#renderer': { browser: './browser.js', default: './server.js' } }
      files.set('renderer.js', "export * from '#renderer'\n")
    } else {
      js('renderer', 'adapters/' + pkg.id + '.js')
    }
    index += "export * from './renderer.js'\n"
  }
  if (pkg.id === 'astro' || pkg.id === 'svelte') {
    // A source entry keeps Vite from handing uncompiled templates to Node.
    // Consumers can render on the server with the normal framework plugin.
    const icons = files.get('icons/index.js')
    files.set('icons/components.ts', icons)
    files.set('ui/components.ts', files.get('ui/index.js'))
    files.delete('ui/index.js')
    files.set('ui/load.ts', files.get('ui/dynamic.js'))
    files.delete('ui/dynamic.js')
    exports['./ui'].default = './ui/components.ts'
    exports['./ui/dynamic'].default = './ui/load.ts'
    files.set('components.ts', "export { default as Icon } from './Icon." + pkg.id + "'\n" +
      icons.replaceAll("from './", "from './icons/"))
    files.delete('icons/index.js')
    files.set('load.ts', files.get('dynamic.js'))
    files.delete('dynamic.js')
    exports['.'][pkg.id] = exports['.'].default = './components.ts'
    exports['./icons'].default = './icons/components.ts'
    exports['./dynamic'].default = './load.ts'
  } else files.set('index.js', index)
  files.set('index.d.ts', types + index)
  return finish()

  function finish() {
    checkUIContents(files, pkg, library)
    files.set('package.json', JSON.stringify(metadata(pkg, exports, imports), null, 2) + '\n')
    files.set('README.md', readme(pkg, all))
    files.set('LICENSE', read('LICENSE'))
    return files
  }
}

// Ship only drawings, runtime modules, compatibility data and user documentation.
export function checkUIContents(files, pkg, { controls, extended }) {
  const permitted = new Set()
  if (!pkg.tooling && pkg.id !== 'lab') {
    const templates = ['svelte', 'astro'].includes(pkg.id)
    const ext = templates ? pkg.id : 'js'
    for (const path of ['material.json', 'README.md', 'index.d.ts', 'dynamic.d.ts',
      templates ? 'components.ts' : 'index.js', templates ? 'load.ts' : 'dynamic.js']) {
      permitted.add('ui/' + path)
    }
    for (const { id } of extended) {
      permitted.add('ui/' + id + '.' + ext)
      permitted.add('ui/' + id + '.d.ts')
    }
    if (pkg.id === 'static') {
      for (const { id } of controls.items) {
        for (const style of ['', 'regular/', 'bold/', 'editable/']) permitted.add('ui/' + style + id + '.svg')
      }
    }
  }
  for (const path of files.keys()) {
    if (path.startsWith('ui/') && !permitted.delete(path)) throw Error('Unexpected UI package file ' + path)
  }
  if (permitted.size) throw Error('Missing UI package file ' + permitted.values().next().value)
}
