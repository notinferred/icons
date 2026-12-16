import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { collectionItems } from './catalog.mjs'
import { inputs, file } from './weights.mjs'
import { validatePath } from '../lib/drawing.mjs'

const { data, sha256 } = inputs(collectionItems())
const source = fileURLToPath(new URL('outline.py', import.meta.url))
const rows = JSON.parse(execFileSync('uv', ['run', '--no-project', '--script', source],
  { input: data, maxBuffer: 32 * 1024 * 1024 }))
const lines = Object.entries(rows).map(([key, item]) => {
  for (const d of Object.values(item)) {
    try { validatePath(d) } catch (e) { throw Error(key + ' ' + e.message) }
  }
  return '    ' + JSON.stringify(key) + ': ' + JSON.stringify(item)
})
writeFileSync(file, '{\n  "sha256": "' + sha256 + '",\n  "icons": {\n' + lines.join(',\n') + '\n  }\n}\n')
console.log('Expanded', lines.length, 'controls into regular and bold paths')
