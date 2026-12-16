import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { drawingKind } from '../lib/changes.mjs'
import { controlSvg } from '../collections/render.mjs'
import { family } from '../scripts/packs.mjs'
import { toSvg } from '../lib/drawing.mjs'
import { read, root } from './catalog.mjs'

// The committed mapping survives insertions and renames. Never recycle a slot.
export function fontInput(ui, version) {
  const codepoints = JSON.parse(read('packages/font/codepoints.json'))
  const taken = new Set()
  for (const code of Object.values(codepoints)) {
    const n = parseInt(code, 16)
    if (!/^[a-f0-9]{4}$/.test(code) || n < 0xe000 || n > 0xf8ff || taken.has(code)) {
      throw Error('Expected a unique private-use character code ' + code)
    }
    taken.add(code)
  }
  const icons = ui.map(({ id, d }) => {
    if (!Object.hasOwn(codepoints, id)) throw Error('Assign a new codepoint for ' + id)
    return [id, parseInt(codepoints[id], 16), d]
  })
  return { version, icons }
}

export function fontFiles(ui, version, dir) {
  const data = fontInput(ui, version)
  mkdirSync(dir, { recursive: true })
  execFileSync('uv', ['run', '--no-project', '--script', 'packages/font/build.py', dir], {
    cwd: fileURLToPath(root), input: JSON.stringify(data), stdio: ['pipe', 'inherit', 'inherit']
  })
  const files = new Map()
  for (const file of ['icons.ttf', 'icons.woff', 'icons.woff2']) files.set(file, readFileSync(join(dir, file)))
  const header = `@font-face {
  font-family: "notinferred Icons";
  src: url("./icons.woff2") format("woff2"), url("./icons.woff") format("woff"), url("./icons.ttf") format("truetype");
  font-weight: normal;
  font-style: normal;
  font-display: block;
}
.ni {
  display: inline-block;
  font: normal 1em/1 "notinferred Icons";
  speak: never;
  vertical-align: -.125em;
  text-transform: none;
  letter-spacing: normal;
}
`
  const points = JSON.parse(read('packages/font/codepoints.json'))
  let css = header
  for (const { id, aliases } of ui) {
    css += [id, ...aliases].map(name => '.ni-' + name + '::before').join(', ') +
      ' { content: "\\' + points[id] + '"; }\n'
  }
  files.set('icons.css', css)
  files.set('codepoints.json', JSON.stringify(Object.fromEntries(ui.map(({ id }) => [id, points[id]])), null, 2) + '\n')
  return files
}

export function svgFiles({ ui, gallery, controls, weights }) {
  const files = new Map()
  const symbols = []
  for (const item of gallery) {
    const folder = family(item)
    const path = (folder === 'interface' ? 'icons' : folder) + '/' + item.id + '.svg'
    const svg = toSvg(drawingKind(item), item.d, item.accent)
    files.set(path, svg)
    if (item.small) files.set('small/' + path, toSvg(folder, item.small))
    if (folder === 'interface') {
      for (const alias of item.aliases) {
        files.set('icons/' + alias + '.svg', svg)
        if (item.small) files.set('small/icons/' + alias + '.svg', toSvg(folder, item.small))
      }
      symbols.push(svg.replace('<svg xmlns="http://www.w3.org/2000/svg"', '<symbol id="' + item.id + '"')
        .replace('</svg>', '</symbol>'))
    }
  }
  for (const i of controls.items) {
    if (i.base) files.set('ui/' + i.id + '.svg', files.get('icons/' + i.base + '.svg'))
    for (const style of ['regular', 'bold']) files.set('ui/' + style + '/' + i.id + '.svg', toSvg('ui', weights[i.id][style]))
    files.set('ui/editable/' + i.id + '.svg', controlSvg(i))
  }
  if (symbols.length !== ui.length) throw Error('Incomplete sprite')
  files.set('sprite.svg', '<svg xmlns="http://www.w3.org/2000/svg">\n' + symbols.join('') + '</svg>\n')
  files.set('aliases.json', read('interface-aliases.json'))
  return files
}
