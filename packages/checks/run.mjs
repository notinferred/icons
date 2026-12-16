import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import { packages, origin } from '../catalog.mjs'

const options = process.argv.slice(2)
if (options.some(option => !['--hosted', '--browsers'].includes(option))) {
  throw Error('Usage: node packages/checks/run.mjs [--hosted] [--browsers]')
}
const hosted = options.includes('--hosted')
const dist = fileURLToPath(new URL('../../.artifacts/', import.meta.url))
const downloads = join(dist, 'downloads')
const manifest = JSON.parse(readFileSync(join(downloads, 'manifest.json')))
const checksum = data => createHash('sha256').update(data).digest('hex')
const scratch = mkdtempSync(join(tmpdir(), 'icons-consumers-'))
const env = { ...process.env, ASTRO_TELEMETRY_DISABLED: '1', NG_CLI_ANALYTICS: 'false' }

function compareInstall(cwd, pkg) {
  const installed = join(cwd, 'node_modules', pkg.name)
  const expected = join(dist, 'packages', pkg.base)
  for (const file of readdirSync(expected, { recursive: true, withFileTypes: true })) {
    if (!file.isFile()) continue
    const relative = join(file.parentPath.slice(expected.length), file.name)
    const actual = readFileSync(join(installed, relative))
    assert.ok(actual.equals(readFileSync(join(expected, relative))), pkg.name + '/' + relative)
  }
}

function run(suite) {
  const cwd = join(scratch, suite)
  cpSync(new URL(suite + '/', import.meta.url), cwd, { recursive: true, filter: p => !p.includes('node_modules') })
  const npm = (...args) => execFileSync('npm', [
    ...args, '--ignore-scripts', '--no-audit', '--no-fund'
  ], { cwd, env, stdio: 'inherit', shell: process.platform === 'win32' })
  const node = (...args) => execFileSync(process.execPath, args, { cwd, env, stdio: 'inherit' })
  const current = suite === 'current'
  const selected = packages.filter(p => current ? p.id !== 'solid' : ['solid', 'preact', 'hono'].includes(p.id))
  const paths = selected.map(pkg => {
    const source = join(downloads, pkg.file)
    const info = manifest.packages.find(p => p.file === pkg.file)
    assert.equal(checksum(readFileSync(source)), info.sha256, pkg.file)
    return hosted ? origin + '/packages/' + pkg.file : source
  })
  console.log('Checking ' + suite + ' against ' + (hosted ? origin : 'local packages'))
  npm('ci', '--prefer-offline')
  npm('install', '--no-save', hosted ? '--prefer-online' : '--offline', ...paths)
  for (const pkg of selected) compareInstall(cwd, pkg)
  node('node_modules/typescript/bin/tsc', '--noEmit', '--strict', '--module', 'nodenext',
    '--target', 'es2022', '--jsx', 'react-jsx', ...(current ? ['--skipLibCheck'] : []),
    current ? 'consumer.tsx' : 'consumer.ts')
  if (current) node('declarations.mjs')
  node('runtime.mjs')
  if (current) {
    node('tools.mjs')
    node('angular.mjs')
    node('browser-builds.mjs')
    node('native.mjs')
  }
}

try {
  run('v1')
  run('current')
  if (options.includes('--browsers')) {
    const { browserChecks } = await import('./browser.mjs')
    await browserChecks(scratch)
  }
  console.log('Verified all ' + packages.length + ' package archives')
} finally {
  rmSync(scratch, { recursive: true, force: true, maxRetries: 3 })
}
