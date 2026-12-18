import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { collectionItems } from '../collections/catalog.mjs'
import { buildUi } from '../collections/library.mjs'
import { collectInterface, collectTools, collectWebsites, compile, sha256 } from './packs.mjs'

const root = new URL('../', import.meta.url)
const pins = JSON.parse(readFileSync(new URL('retained-packs.json', root)))
const dist = new URL('dist/', root)

// Read only the versioned artwork and data. No old build code or network
// requests are needed, and every published path must reproduce its digest.
for (const [revision, expected] of Object.entries(pins)) {
  if (!/^[0-9a-f]{40}$/.test(revision)) throw Error('Expected a full Git revision')
  const directory = mkdtempSync(join(tmpdir(), 'icons-pack-'))
  try {
    // The first catalogs predate the independent tools pack.
    const inputs = ['icons/interface', 'icons/services', 'interface-aliases.json', 'services.json']
    if (expected['tools.json']) inputs.push('icons/tools', 'tools.json')
    if (expected['ui.json']) inputs.push('collections/ui', 'collections/themes.json', 'collections/outlines.json')
    const archive = execFileSync('git', ['archive', '--format=tar', revision, '--', ...inputs],
      { cwd: root, maxBuffer: 32 * 1024 * 1024 })
    execFileSync('tar', ['-xf', '-', '-C', directory], { input: archive })
    const base = pathToFileURL(directory + '/')
    const metadata = file => JSON.parse(readFileSync(new URL(file, base)), (k, v) =>
      k === 'art' && v === 'keypaste' ? 'original' : v)
    const packs = [...collectInterface(base).packs, ...collectWebsites(base, metadata('services.json')).packs]
    if (expected['tools.json']) packs.push(collectTools(metadata('tools.json'), base).pack)
    if (expected['ui.json']) {
      const weights = JSON.parse(readFileSync(new URL('collections/outlines.json', base))).icons
      packs.push(buildUi(collectionItems(base), weights).ui)
    }
    const { manifest, files } = compile(packs)
    for (const [name, hash] of Object.entries(expected)) {
      const file = manifest.files[name]
      if (!file || file.sha256 !== hash) throw Error('Cannot reproduce ' + name + ' from ' + revision)
      const target = new URL(file.path, dist)
      mkdirSync(new URL('.', target), { recursive: true })
      writeFileSync(target, files.get(name))
      if (sha256(readFileSync(target)) !== hash) throw Error('Invalid copy of ' + file.path)
      console.log('Retained ' + file.path)
    }
  } finally {
    rmSync(directory, { recursive: true, force: true })
  }
}
