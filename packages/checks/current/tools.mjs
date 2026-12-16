import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { rollup } from 'rollup'
import { build } from 'vite'
import { iconName, fromSvg, canonicalSvg, iconModule, drawingAtSize } from '@notinferred/icons-helpers'
import { buildIcons, compileIcons } from '@notinferred/icons-build'
import icons from '@notinferred/icons-rollup'
import { Keyboard, Key } from '@notinferred/icons-data'
import { dynamicIconImports as ui } from '@notinferred/icons-data/ui/dynamic'

const require = createRequire(import.meta.url)
const root = dirname(require.resolve('@notinferred/icons-static/package.json'))
const read = path => readFileSync(join(root, path), 'utf8')
const rows = new Set()
function check(icon, path) {
  const svg = read(path + '.svg')
  const small = icon.small ? read('small/' + path + '.svg') : undefined
  const data = fromSvg(icon.id, svg, { ...icon, small })
  assert.deepEqual(data, icon)
  assert.equal(canonicalSvg(data), svg)
  assert.equal(drawingAtSize(data, 16), icon.small ?? icon.d)
  if (small) assert.equal(canonicalSvg(data, true), small)
  assert.equal(iconModule(data), 'export default ' + JSON.stringify(data) + '\n')
  rows.add(icon.pack + '/' + icon.id)
}

const compiled = await compileIcons(join(root, 'icons'), { small: join(root, 'small/icons') })
for (const id of compiled.ids) {
  const icon = (await import('@notinferred/icons-data/icons/' + id)).default
  check(icon, 'icons/' + id)
}
for (const [name, load] of Object.entries(ui)) {
  const icon = (await load()).default
  if (icon.pack === 'ui') check(icon, 'ui/' + name)
  else assert.equal(read('ui/' + name + '.svg'), read('icons/' + icon.id + '.svg'))
}
for (const kind of ['tools', 'services']) {
  for (const { id } of JSON.parse(read(kind + '.json'))) {
    const icon = (await import('@notinferred/icons-data/' + kind + '/' + id)).default
    check(icon, kind + '/' + id)
  }
}
const uniqueUI = Object.values(await import('@notinferred/icons-data/ui')).filter(i => i.pack === 'ui')
const expected = compiled.ids.length - Object.keys(JSON.parse(read('aliases.json'))).length + uniqueUI.length +
  JSON.parse(read('tools.json')).length + JSON.parse(read('services.json')).length
assert.equal(rows.size, expected)
assert.equal(iconName('folder-check'), 'FolderCheck')
assert.throws(() => iconName('../folder'))
assert.throws(() => fromSvg('sample', '<svg/>'))
assert.throws(() => fromSvg('sample', read('icons/key.svg').replace('currentColor', 'red')))
assert.throws(() => fromSvg('sample', read('tools/cronradar.svg'), { pack: 'tools' }))

mkdirSync('drawings')
copyFileSync(join(root, 'icons/keyboard.svg'), 'drawings/keyboard.svg')
copyFileSync(join(root, 'icons/key.svg'), 'drawings/key.svg')
await buildIcons('./drawings', 'generated')
assert.deepEqual((await import('./generated/index.js')).Key, Key)
assert.ok(!('small' in (await import('./generated/index.js')).Keyboard))
await assert.rejects(buildIcons('./drawings', 'generated'), /EEXIST/)
const bin = join(dirname(require.resolve('@notinferred/icons-build/package.json')), 'cli.js')
assert.match(execFileSync(process.execPath, [bin, 'drawings'], { encoding: 'utf8' }), /Checked 2 icons/)
assert.match(execFileSync(process.execPath, [bin, 'drawings', 'other'], { encoding: 'utf8' }), /Built 2 icons/)

const plugin = icons()
assert.equal(plugin.resolveId('./art.svg', '/main.js'), null)
writeFileSync('plugin-entry.js', "export { default } from './drawings/keyboard.svg?icon'\n")
const app = await rollup({ input: 'plugin-entry.js', plugins: [plugin] })
const { output } = await app.generate({ format: 'es' })
await app.close()
assert.ok(output[0].code.includes(Keyboard.d) && !output[0].code.includes(Key.d))
const vite = await build({ plugins: [icons()], configFile: false, logLevel: 'error', build: {
  write: false, lib: { entry: 'plugin-entry.js', formats: ['es'], fileName: 'entry' }
} })
const [result] = Array.isArray(vite) ? vite : [vite]
assert.ok(result.output[0].code.includes(Keyboard.d))
console.log('Validated', rows.size, 'distinct drawings, generated files, CLI, Rollup and Vite')
