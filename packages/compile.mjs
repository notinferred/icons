import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { read } from './catalog.mjs'

const tools = new URL('./compiler/', import.meta.url)

export function compileAngular() {
  // Compile just the shared, standalone component in portable partial-Ivy format.
  // Angular's linker finishes it in the consumer's own Angular version.
  const dir = mkdtempSync(fileURLToPath(new URL('node_modules/.icons-', tools)))
  const copy = (input, name) => writeFileSync(join(dir, name), read('packages/' + input))
  try {
    copy('src/types.d.ts', 'types.d.ts')
    copy('src/paint.d.ts', 'paint.d.ts')
    copy('adapters/angular.ts', 'renderer.ts')
    const config = {
      files: ['renderer.ts'],
      compilerOptions: {
        target: 'ES2022', module: 'ES2022', moduleResolution: 'node',
        declaration: true, experimentalDecorators: true, strict: true, types: [],
        useDefineForClassFields: false, noEmitOnError: true
      },
      angularCompilerOptions: { compilationMode: 'partial', strictTemplates: true }
    }
    writeFileSync(join(dir, 'tsconfig.json'), JSON.stringify(config))
    const cli = fileURLToPath(new URL('node_modules/@angular/compiler-cli/bundles/src/bin/ngc.js', tools))
    execFileSync(process.execPath, [cli, '-p', 'tsconfig.json'], { cwd: dir, stdio: 'inherit' })
    const js = readFileSync(join(dir, 'renderer.js'), 'utf8')
    if (!js.includes('ɵɵngDeclareComponent')) throw Error('Missing Angular partial compilation')
    return { js, types: readFileSync(join(dir, 'renderer.d.ts'), 'utf8') }
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

export function compileSolid(id, generate) {
  const require = createRequire(new URL(id === 'solid' ? 'package.json' : 'solid2/package.json', tools))
  return require('@babel/core').transformSync(read('packages/adapters/solid.jsx').toString(), {
    presets: [[require('babel-preset-solid'), { generate, hydratable: true }]],
    babelrc: false, configFile: false, sourceMaps: false
  }).code + '\n'
}
