import assert from 'node:assert/strict'
import { writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { build } from 'esbuild'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { getDefaultConfig, mergeConfig } from '@react-native/metro-config'
import Metro from 'metro'

const require = createRequire(import.meta.url)
const source = `import React from 'react'
import Key from '@notinferred/icons-react-native/icons/key'
import Skiing from '@notinferred/icons-react-native/ui/skiing'
export default function Example() {
  return React.createElement(React.Fragment, null,
    React.createElement(Key, { size: 16, color: 'red', accessibilityLabel: 'Key' }),
    React.createElement(Skiing, { size: 20, color: 'blue', accessibilityLabel: 'Skiing' }))
}`
writeFileSync('native-entry.js', source)
writeFileSync('babel.config.cjs', "module.exports = { presets: ['module:@react-native/babel-preset'] }\n")

// Build native code with Metro's own platform and package resolver.
const config = mergeConfig(getDefaultConfig(process.cwd()), {
  watchFolders: [process.cwd()], maxWorkers: 2, reporter: { update() {} }, useWatchman: false,
  resolver: { useWatchman: false }
})
for (const platform of ['ios', 'android']) {
  const result = await Metro.runBuild(config, {
    entry: 'native-entry.js', platform, minify: false, dev: false, sourceMap: false
  })
  assert.match(result.code, /M9\.5 10\.5 17 3H21V7L19/)
  assert.doesNotMatch(result.code, /M21\.5 12a9\.5 9\.5 0 1 1-9\.5-9\.5/)
  console.log('Metro', platform, 'bundle passed')
}

// Render the same component through react-native-svg's web surface.
await build({
  entryPoints: ['native-entry.js'], outfile: 'render-native.cjs', bundle: true,
  platform: 'browser', format: 'cjs', mainFields: ['module', 'main'],
  resolveExtensions: ['.web.js', '.js', '.json'], alias: { 'react-native': 'react-native-web' },
  define: { __DEV__: 'false', 'process.env.NODE_ENV': '"production"' },
  external: ['react', 'react-dom']
})
const { default: App } = require('./render-native.cjs')
const html = renderToStaticMarkup(React.createElement(App))
assert.match(html, /<svg /)
assert.match(html, /width="16"/)
assert.match(html, /stroke="red"/)
assert.match(html, /fill="blue"/)
assert.match(html, /aria-label="Skiing"/)
assert.match(html, /aria-label="Key"/)
assert.match(html, /d="M9\.5 10\.5 17 3H21V7L19/)
console.log('React Native SVG web render passed')
