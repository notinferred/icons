import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { gzipSync } from 'node:zlib'
import { build } from 'esbuild'
import { JSDOM } from 'jsdom'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { h as preact } from 'preact'
import { render as renderPreact } from 'preact-render-to-string'
import { h } from 'vue'
import { renderToString as renderVue } from 'vue/server-renderer'
import { jsx } from 'hono/jsx'
import { renderToString as renderSolid } from '@solidjs/web'
import { Key, Keyboard, createIcons, createElement, toSvg, toDataUri } from '@notinferred/icons'
import { IconContext, Key as ReactKey, KeyIcon } from '@notinferred/icons-react'
import SingleKey from '@notinferred/icons-react/icons/key'
import KeyRound from '@notinferred/icons-react/icons/key-round'
import { isIconName, loadIcon } from '@notinferred/icons-react/dynamic'
import { ScanCheck } from '@notinferred/icons-lab'
import { markForSite } from '@notinferred/icons-data/sites'
import { siteId } from '@notinferred/icons-data/hosts'
import { interfaceParts, layeredSvg } from '@notinferred/icons-data/motion'
import { Radar } from '@notinferred/icons-data'
import { defineIcon } from '@notinferred/icons-data/build'
import { GitHub } from '@notinferred/icons-data/services'
import { CronRadar, BullMQ, NodeCron } from '@notinferred/icons-data/tools'
import { Key as UIKey, Skiing, Bridge } from '@notinferred/icons-data/ui'
import { loadIcon as loadUI } from '@notinferred/icons-data/ui/dynamic'
import { Key as DataKey } from '@notinferred/icons-data'
import { indexPack, iconId } from '@notinferred/icons-data/catalog'
import { Key as markup } from '@notinferred/icons-static'

const require = createRequire(import.meta.url)
const { document } = new JSDOM('<main><i data-icon="key" data-size="16" class="a"></i><i data-icon="other"></i></main>').window
const placeholder = document.querySelector('main')
const nodes = createIcons({ icons: { Key }, root: placeholder, className: 'b' })
assert.equal(nodes.length, 1)
assert.equal(nodes[0].getAttribute('class'), 'b a')
assert.equal(nodes[0].getAttribute('width'), '16')
assert.equal(placeholder.querySelector('i').dataset.icon, 'other')
assert.equal(createIcons({ icons: { Key }, root: placeholder }).length, 0)
assert.equal(createElement(Keyboard, { size: 16 }, document).querySelector('path').getAttribute('d'), Keyboard.small)
assert.equal(toSvg(Key), decodeURIComponent(toDataUri(Key).split(',')[1]))
assert.equal(markup, readFileSync(require.resolve('@notinferred/icons-static/icons/key.svg'), 'utf8'))
assert.equal(UIKey, DataKey)
assert.equal(await loadUI('key'), DataKey)
assert.equal(await loadUI('skiing'), Skiing)
assert.ok(iconId.test('skiing'))
assert.equal(indexPack({ version: 1, kind: 'core', icons: [] }, 'core').sites.size, 0)
assert.deepEqual(defineIcon(Skiing), Skiing)
assert.throws(() => defineIcon({ ...Skiing, accent: '#abcdef' }), /one ink/)
assert.throws(() => defineIcon({ ...DataKey, solid: true }), /solid/)
assert.match(toSvg(Skiing), /fill="currentColor"/)
assert.doesNotMatch(toSvg(Skiing), /stroke=/)
assert.match(toSvg(Bridge), /stroke-width="1.6"/)
for (const path of ['ui/key', 'ui/skiing', 'ui/bridge']) {
  const svg = (await import('@notinferred/icons-static/' + path)).default
  assert.equal(svg, readFileSync(require.resolve('@notinferred/icons-static/' + path + '.svg'), 'utf8'))
}
for (const variant of ['regular', 'bold', 'editable']) {
  assert.match(readFileSync(require.resolve('@notinferred/icons-static/ui/' + variant + '/skiing.svg'), 'utf8'), /^<svg/)
}
assert.equal(JSON.parse(readFileSync(require.resolve('@notinferred/icons-static/ui/material.json'))).VpnKey, 'key')
assert.equal(ReactKey, KeyIcon)
assert.equal(ReactKey, KeyRound)
assert.equal(ReactKey, SingleKey)
assert.equal(ReactKey, await loadIcon('key-round'))
assert.equal(isIconName('toString'), false)
await assert.rejects(loadIcon('missing'), RangeError)
assert.equal(siteId('GitHub.COM'), 'github')
assert.equal(siteId('unknown.github.com'), null)
assert.equal(siteId('github.com.'), null)
assert.equal(markForSite('github.com').d, GitHub.d)
assert.equal(CronRadar.id, 'cronradar')
assert.deepEqual(defineIcon(CronRadar), CronRadar)
assert.equal(CronRadar.accent, '#4B93FF')
assert.deepEqual([BullMQ.id, NodeCron.id], ['bullmq', 'nodecron'])
assert.ok(BullMQ.small && NodeCron.small)
assert.match(toSvg(CronRadar), / fill="#4B93FF"/)
assert.equal(markForSite('cronradar.com').accent, CronRadar.accent)
assert.equal(interfaceParts(Radar).map(p => p.d).join(''), Radar.d)
assert.match(layeredSvg(Radar), /data-part="sweep"/)
assert.deepEqual(defineIcon(Key), Key)
assert.throws(() => defineIcon({ ...Key, d: '' }))
const context = React.createElement(IconContext.Provider, { value: { size: 19 } }, React.createElement(ReactKey))
assert.match(renderToStaticMarkup(context), /width="19"/)

const adapters = {
  react: (C, props) => renderToStaticMarkup(React.createElement(C, props)),
  vue: (C, props) => renderVue(h(C, props)),
  preact: (C, props) => renderPreact(preact(C, props)),
  hono: (C, props) => String(jsx(C, props)),
  solid2: (C, props) => renderSolid(() => C(props))
}

function svg(markup) {
  const root = document.createElement('div')
  root.innerHTML = markup
  assert.equal(root.querySelectorAll('svg').length, 1)
  return root.querySelector('svg')
}
for (const [id, render] of Object.entries(adapters)) {
  const pkg = '@notinferred/icons-' + id
  const adapter = await import(pkg)
  const keyboard = adapter.Keyboard
  const ui = await import(pkg + '/ui')
  assert.equal(ui.Key, adapter.Key)
  assert.equal(ui.Key, (await import(pkg + '/ui/key')).default)
  assert.equal(ui.Bridge, (await import(pkg + '/ui/bridge')).default)
  assert.equal(ui.Skiing, await (await import(pkg + '/ui/dynamic')).loadIcon('skiing'))
  const sport = svg(await render(ui.Skiing, { size: 18 }))
  assert.equal(sport.querySelector('path').getAttribute('d'), Skiing.d, id)
  assert.equal(sport.getAttribute('fill'), 'currentColor', id)
  assert.equal(sport.getAttribute('stroke'), null, id)
  const bridge = svg(await render(ui.Bridge, { size: 24 }))
  assert.equal(bridge.getAttribute('stroke-width'), '1.6', id)
  assert.equal(keyboard, adapter.KeyboardIcon)
  assert.equal((await import(pkg + '/icons/keyboard')).default, keyboard)
  const props = { size: 16, color: '#257de0', title: 'Small & large', class: 'sample' }
  const small = svg(await render(keyboard, props))
  assert.equal(small.getAttribute('aria-label'), props.title, id)
  assert.equal(small.querySelector('title').textContent, props.title, id)
  assert.equal(small.getAttribute('width'), '16', id)
  assert.equal(small.getAttribute('stroke-width'), '1.6', id)
  assert.equal(small.getAttribute('stroke'), props.color, id)
  assert.equal(small.getAttribute('class'), 'sample', id)
  assert.equal(small.querySelector('path').getAttribute('d'), Keyboard.small, id)
  const large = svg(await render(keyboard, { size: 32, absoluteStrokeWidth: true }))
  assert.equal(large.querySelector('path').getAttribute('d'), Keyboard.d, id)
  assert.equal(large.getAttribute('stroke-width'), '1.2', id)
  assert.equal(large.getAttribute('aria-hidden'), 'true', id)
  const host = svg(await render(adapter.Icon, { icon: GitHub }))
  assert.equal(host.querySelector('path').getAttribute('d'), GitHub.d)
  assert.equal(host.getAttribute('fill'), 'currentColor')
  assert.equal(host.getAttribute('stroke'), null)
  const brand = svg(await render(adapter.Icon, { icon: CronRadar }))
  assert.equal(brand.querySelector('path:last-of-type').getAttribute('fill'), '#4B93FF', id)
  assert.equal([...brand.querySelectorAll('path')].map(path => path.getAttribute('d')).join(''), CronRadar.d)
  const mono = svg(await render(adapter.Icon, { icon: CronRadar, monochrome: true }))
  assert.equal(mono.querySelector('path').getAttribute('d'), CronRadar.d)
  assert.equal(mono.getAttribute('monochrome'), null)
  const lab = svg(await render(adapter.Icon, { icon: ScanCheck }))
  assert.equal(lab.querySelector('path').getAttribute('d'), ScanCheck.d)
  console.log(id, 'server, size, labels, marks and Lab passed')
}

// Measure a production named import independently from the host framework.
const metric = {}
for (const suffix of ['', '-react', '-preact', '-vue', '-data', '-hono', '-solid2', '-static']) {
  const pkg = '@notinferred/icons' + suffix
  const input = suffix === '' ? `import { Key, toSvg } from '${pkg}'; console.log(toSvg(Key))` :
    `import { Key } from '${pkg}'; console.log(Key)`
  const result = await build({
    stdin: { contents: input, resolveDir: process.cwd() }, bundle: true, minify: true,
    treeShaking: true, platform: 'browser', format: 'esm', write: false, metafile: true,
    external: ['react', 'vue', 'preact', 'hono', 'solid-js', '@solidjs/web']
  })
  const bytes = result.outputFiles[0].contents
  const text = Buffer.from(bytes).toString()
  assert.ok(text.includes(Key.d), pkg)
  assert.ok(!text.includes(Keyboard.d) && !text.includes(GitHub.d) && !text.includes(Skiing.d), pkg)
  const modules = Object.entries(Object.values(result.metafile.outputs)[0].inputs)
    .filter(([name, info]) => /\/icons\/[^/]+\.js$/.test(name) && info.bytesInOutput > 0)
    .map(([name]) => name).filter(name => name.includes('/icons/icons/') || !name.includes('/@notinferred/icons/'))
  assert.deepEqual(modules.map(path => path.split('/').pop()), ['key.js'], pkg)
  metric[pkg] = { bytes: bytes.length, gzip: gzipSync(bytes, { level: 9 }).length }
}
console.log('Named import bytes, excluding peers', JSON.stringify(metric))
