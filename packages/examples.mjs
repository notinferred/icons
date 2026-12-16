// Shared by each package README and the gallery's copyable examples.
// Only the IDs and labels from the built catalog reach this function.
export function example(pkg, item = { id: 'key', family: 'interface', name: 'Key' }) {
  const name = pkg.name
  const { id, family } = item
  if (!/^[a-z][a-z0-9-]*$/.test(id) || !['interface', 'ui', 'services', 'tools'].includes(family)) {
    throw Error('Unexpected example name')
  }
  const mark = family === 'services' || family === 'tools'
  const title = item.name.replace(/[<>&'"\x00-\x1f\\{}]/g, '').trim() || id
  const path = (family === 'interface' ? 'icons' : family) + '/' + id
  const direct = id.split('-').map(word => word[0].toUpperCase() + word.slice(1)).join('')
  const symbol = mark ? 'Icon' : direct
  const attrs = mark ? ' icon={mark}' : ''
  const jsx = `<${symbol}${attrs} size={16} title="${title}" />`
  const reactData = mark ? `\nimport mark from '@notinferred/icons-data/${path}'` : ''
  const primary = family === 'interface'
  const head = primary || mark ? `import { ${symbol} } from '${name}'${reactData}` : `import ${symbol} from '${name}/${path}'`
  const component = mark ? head : `import ${symbol} from '${name}/${path}'`
  const file = mark && ['web', 'angular'].includes(pkg.id) ? '@notinferred/icons-data' : name
  const data = mark ? 'mark' : symbol
  const helper = method => primary
    ? `import { ${symbol}, ${method} } from '${name}'`
    : `import { ${method} } from '${name}'\nimport ${data} from '${file}/${path}'`
  switch (pkg.id) {
    case 'helpers': return `import { fromSvg, canonicalSvg } from '${name}'

const icon = fromSvg('sample', svgText)
const svg = canonicalSvg(icon)`
    case 'build': return `import { buildIcons } from '${name}'

await buildIcons('./drawings', './generated')`
    case 'rollup': return `// rollup.config.js
import icons from '${name}'

export default {
  input: 'src/main.js',
  plugins: [icons()]
}

// In src/main.js
// import sample from './sample.svg?icon'`
    case 'web': return `${helper('createElement')}

const icon = createElement(${data}, { size: 16, title: '${title}' })
document.body.append(icon)`
    case 'angular': return `import { Component } from '@angular/core'
${helper('Icon')}

@Component({
  standalone: true,
  selector: 'app-example',
  imports: [Icon],
  template: '<ni-icon [icon]="drawing" [size]="16" label="${title}" />'
})
export class Example {
  drawing = ${data}
}`
    case 'vue': return `<script setup>
${head}
</script>

<template>
  <${symbol}${mark ? ' :icon="mark"' : ''} :size="16" title="${title}" />
</template>`
    case 'svelte': return `<script>
  ${component.replaceAll('\n', '\n  ')}
</script>

${jsx}`
    case 'astro': return `---
${component}
---
${jsx}`
    case 'data': return `${helper('toSvg')}

const markup = toSvg(${data}, { size: 16, title: '${title}' })`
    case 'static': return mark
      ? `import { readFile } from 'node:fs/promises'

const file = import.meta.resolve('${name}/${path}.svg')
const markup = await readFile(new URL(file), 'utf8')`
      : `${head}

// The SVG markup is a string. The file is also available
// at ${name}/${path}.svg.
console.log(${symbol})`
    case 'lab': {
      const draft = pkg.draft ?? 'ScanCheck'
      return `import { ${draft} } from '${name}'
import { toSvg } from '@notinferred/icons'

const markup = toSvg(${draft}, { size: 16, title: '${pkg.title ?? 'Scan complete'}' })`
    }
    case 'hono': return `/** @jsxImportSource hono/jsx */
${head}

export function Example() {
  return ${jsx}
}`
    case 'react-native': return `${head}

export function Example() {
  return <${symbol}${attrs} size={20} color="#257DE0" accessibilityLabel="${title}" />
}`
    default: return `${head}

export function Example() {
  return ${jsx}
}`
  }
}
