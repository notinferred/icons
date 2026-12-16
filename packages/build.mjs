import { execFile } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { drawings, packages, read, versions } from './catalog.mjs'
import { assemble } from './package.mjs'
import { fontFiles, svgFiles } from './static.mjs'
import { zip } from '../scripts/zip.mjs'
import { sha256 } from '../scripts/packs.mjs'

const run = promisify(execFile)
const dir = fileURLToPath(new URL('../.artifacts/', import.meta.url))
const output = join(dir, 'downloads')
const library = drawings()
const artifact = (name, data) => writeFileSync(join(output, name), data)
const sha512 = data => 'sha512-' + createHash('sha512').update(data).digest('base64')
const packagesOnly = process.argv[2] === '--unpacked'
if (process.argv.length !== (packagesOnly ? 3 : 2)) throw Error('Usage: node packages/build.mjs [--unpacked]')
if (!existsSync(new URL('./compiler/node_modules/@angular/compiler-cli', import.meta.url))) {
  throw Error('Run npm run setup:packages first.')
}

for (const path of [join(dir, 'packages'), output]) rmSync(path, { recursive: true, force: true })
mkdirSync(output, { recursive: true })
const assets = {
  svg: svgFiles(library),
  font: fontFiles(library.ui, versions.core, join(dir, 'font'))
}
const folders = new Map()
for (const spec of packages) {
  const folder = join(dir, 'packages', spec.base)
  const files = assemble(spec, packages, library, assets)
  for (const [path, data] of files) {
    const file = join(folder, path)
    if (file.includes('\\') && process.platform !== 'win32' || path.includes('..')) throw Error(path)
    mkdirSync(join(file, '..'), { recursive: true })
    writeFileSync(file, data, { mode: path === 'cli.js' ? 0o755 : 0o644 })
  }
  folders.set(spec.id, { folder, files })
}

async function pack(spec) {
  const { folder, files } = folders.get(spec.id)
  const { stdout } = await run('npm', [
    'pack', '--json', '--ignore-scripts', '--pack-destination', output
  ], { cwd: folder, maxBuffer: 16 * 1024 * 1024, shell: process.platform === 'win32' })
  const [built] = JSON.parse(stdout)
  const data = readFileSync(join(output, spec.file))
  if (built.name !== spec.name || built.version !== spec.version ||
      built.integrity !== sha512(data) || built.filename !== spec.file ||
      built.files.length !== files.size || !built.files.every(f => files.has(f.path))) {
    throw Error('Unexpected contents for ' + spec.name)
  }
  console.log(spec.name, spec.version, built.files.length, 'files', data.length, 'bytes')
  return {
    id: spec.id, name: spec.name, version: spec.version, file: spec.file,
    bytes: data.length, unpackedBytes: built.unpackedSize,
    sha256: sha256(data), integrity: built.integrity
  }
}

function downloads(records) {
  const license = read('LICENSE')
  const fonts = new Map(assets.font)
  fonts.set('LICENSE', license)
  const controls = new Map([...assets.svg].filter(([name]) =>
    name.startsWith('icons/') || name.startsWith('small/icons/') || ['aliases.json', 'sprite.svg'].includes(name)))
  controls.set('LICENSE', license)
  const kits = new Map(records.filter(r => r.id !== 'lab').map(r => [r.file, readFileSync(join(output, r.file))]))
  const archives = []
  for (const [kind, entries] of [['icons', controls], ['icons-font', fonts], ['icons-packages', kits]]) {
    const file = kind + '-' + versions.core + '.zip'
    const data = zip(entries)
    artifact(file, data)
    archives.push({ kind, file, bytes: data.length, sha256: sha256(data) })
  }
  const manifest = { schema: 1, versions, packages: records, archives }
  artifact('manifest.json', JSON.stringify(manifest, null, 2) + '\n')
  artifact('SHA256SUMS.txt', [...records, ...archives].map(r => r.sha256 + '  ' + r.file + '\n').join(''))
}

if (!packagesOnly) {
  const records = []
  for (let i = 0; i < packages.length; i += 3) {
    records.push(...await Promise.all(packages.slice(i, i + 3).map(pack)))
  }
  downloads(records)
  console.log('Packages ready in .artifacts/downloads')
}
