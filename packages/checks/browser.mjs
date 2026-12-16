import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

const react = `import React from 'react'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
const root = createRoot(host)
window.resizeIcon = size => flushSync(() => root.render(React.createElement(Keyboard, { size, title: 'Keyboard' })))`

const preact = `import { h, render } from 'preact'
window.resizeIcon = size => render(h(Keyboard, { size, title: 'Keyboard' }), host)`

const vue = `import { createApp, h, ref, nextTick } from 'vue'
const width = ref(16)
createApp({ render: () => h(Keyboard, { size: width.value, title: 'Keyboard' }) }).mount(host)
window.resizeIcon = async size => { width.value = size; await nextTick() }`

const solid = version => `import { createSignal${version === 2 ? ', flush' : ''} } from 'solid-js'
import { render } from '${version === 2 ? '@solidjs/web' : 'solid-js/web'}'
const [width, set] = createSignal(16)
render(() => Keyboard({ get size() { return width() }, title: 'Keyboard' }), host)
window.resizeIcon = size => { set(size); ${version === 2 ? 'flush()' : ''} }`

export async function browserChecks(scratch) {
  const playwright = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright')
  const current = join(scratch, 'current')
  const { build } = createRequire(join(current, 'package.json'))('esbuild')
  const fixtures = [
    ['v1', 'solid', solid(1)], ['v1', 'preact', preact], ['current', 'solid2', solid(2)],
    ['current', 'preact', preact], ['current', 'react', react], ['current', 'vue', vue]
  ]
  const samples = []
  for (const [suite, id, runtime] of fixtures) {
    const contents = `import Keyboard from '@notinferred/icons-${id}/icons/keyboard'
const host = document.querySelector('main')
${runtime}`
    const { outputFiles } = await build({
      stdin: { contents, resolveDir: join(scratch, suite) }, bundle: true,
      write: false, platform: 'browser', format: 'iife', define: { 'process.env.NODE_ENV': '"production"' }
    })
    samples.push({ label: suite + '/' + id, code: outputFiles[0].text })
  }
  const { default: keyboard } = await import(pathToFileURL(join(current, 'node_modules', '@notinferred', 'icons-data', 'icons', 'keyboard.js')))
  for (const engine of ['chromium', 'webkit']) {
    const executablePath = process.env[engine.toUpperCase() + '_BIN']
    const browser = await playwright[engine].launch({ executablePath })
    try {
      for (const { label, code } of samples) {
        const page = await browser.newPage()
        const errors = []
        page.on('pageerror', error => errors.push(String(error)))
        await page.setContent('<main></main>')
        await page.addScriptTag({ content: code })
        assert.deepEqual(errors, [], engine + ' ' + label + ' ' + errors.join(', '))
        for (const size of [16, 24, 18, 19, 12, 48]) {
          const status = await page.evaluate(async n => {
            await window.resizeIcon(n)
            await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
            const svg = document.querySelector('main svg')
            return [document.querySelectorAll('svg').length, svg?.namespaceURI, svg?.getAttribute('width'),
              svg?.getAttribute('aria-label'), svg?.querySelector('path')?.getAttribute('d')]
          }, size)
          assert.deepEqual(status, [1, 'http://www.w3.org/2000/svg', String(size), 'Keyboard',
            size <= 18 ? keyboard.small : keyboard.d], engine + ' ' + label + ' at ' + size)
        }
        assert.deepEqual(errors, [])
        await page.close()
      }
      console.log(engine, samples.length, 'browser bundles switched between compact and standard paths')
    } finally { await browser.close() }
  }
}
