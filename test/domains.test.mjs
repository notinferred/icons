import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8')

test('only the former hostname redirects, retaining the entire asset path', () => {
  const current = JSON.parse(read('wrangler.jsonc'))
  const former = JSON.parse(read('redirect/wrangler.jsonc'))
  assert.notEqual(current.name, former.name)
  assert.deepEqual(current.routes, [{ pattern: 'icons.notinferred.com', custom_domain: true }])
  assert.deepEqual(former.routes, [{ pattern: 'icons.keypaste.com', custom_domain: true }])
  assert.equal(current.assets.directory, './dist')
  assert.equal(former.assets.directory, './assets')
  assert.equal(read('redirect/assets/_redirects').trim(), '/* https://' + current.routes[0].pattern + '/:splat 308')
  for (const file of ['README.md', 'PRINCIPLES.md', 'SOURCES.md', 'preview/viewer.js',
    'preview/index.html', 'preview/packages.html', 'preview/principles.html', 'research/README.md', 'research/construction.md', 'research/motion.md']) {
    assert.doesNotMatch(read(file), /icons\.keypaste\.com|notinferred\/keypaste-icons/, file)
  }
})
