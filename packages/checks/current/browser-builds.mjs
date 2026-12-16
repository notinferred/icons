import assert from 'node:assert/strict'
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs'
import { build as buildAstro } from 'astro'
import { build } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import { render } from 'svelte/server'
import { Keyboard } from '@notinferred/icons-data'
import GitHub from '@notinferred/icons-data/services/github'

import { Skiing, Bridge } from '@notinferred/icons-data/ui'

function check(markup) {
  assert.ok(markup.includes(Skiing.d), 'Svelte/Astro solid UI drawing')
  assert.ok(markup.includes(Bridge.d), 'Svelte/Astro outline UI drawing')
  assert.ok(markup.includes(Keyboard.small), 'Svelte/Astro compact drawing')
  assert.ok(markup.includes(GitHub.d), 'Svelte/Astro mark')
  assert.match(markup, /fill="#4B93FF"/)
  assert.match(markup, /width="16"/)
  assert.match(markup, /aria-label="Keyboard"/)
  assert.match(markup, /aria-hidden="true"/)
  assert.match(markup, /<title[^>]*>Keyboard<\/title>/)
  assert.match(markup, /stroke-width="1.6"/)
}

writeFileSync('example.svelte', `<script>
  import Keyboard from '@notinferred/icons-svelte/icons/keyboard'
  import Skiing from '@notinferred/icons-svelte/ui/skiing'
  import { Bridge } from '@notinferred/icons-svelte/ui'
  import { Icon } from '@notinferred/icons-svelte'
  import mark from '@notinferred/icons-data/services/github'
  import cron from '@notinferred/icons-data/tools/cronradar'
</script>
<Keyboard size={16} title="Keyboard" />
<Icon icon={mark} />
<Icon icon={cron} />
<Skiing />
<Bridge />`)
await build({
  plugins: [svelte()], configFile: false, logLevel: 'error',
  build: {
    ssr: 'example.svelte', outDir: 'svelte-dist',
    rolldownOptions: { output: { entryFileNames: 'example.js' } }
  }
})
const { default: Component } = await import('./svelte-dist/example.js')
check(render(Component).body)
console.log('Svelte server build passed')

mkdirSync('src/pages', { recursive: true })
writeFileSync('src/pages/index.astro', `---
import Keyboard from '@notinferred/icons-astro/icons/keyboard'
import Skiing from '@notinferred/icons-astro/ui/skiing'
import { Bridge } from '@notinferred/icons-astro/ui'
import { Icon } from '@notinferred/icons-astro'
import mark from '@notinferred/icons-data/services/github'
import cron from '@notinferred/icons-data/tools/cronradar'
---
<Keyboard size={16} title="Keyboard" />
<Icon icon={mark} />
<Icon icon={cron} />
<Skiing />
<Bridge />`)
await buildAstro({ logLevel: 'error', outDir: './astro-dist', devToolbar: { enabled: false } })
const html = readFileSync('astro-dist/index.html', 'utf8')
check(html)
assert.doesNotMatch(html, /<script/)
console.log('Astro static build passed')
