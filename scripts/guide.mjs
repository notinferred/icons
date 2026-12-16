import { toSvg } from '../lib/drawing.mjs'
import { iconKey, family } from './packs.mjs'

const examples = {
  'how-we-draw-for-keypaste': ['method', [['interface/container', 'Control'], ['services/docker', 'Website'], ['tools/containerd', 'Tool']]],
  'give-each-shape-one-job': ['roles', [['interface/key', 'A kind'], ['interface/copy', 'An action'], ['services/keypaste', 'The product']]],
  'start-at-the-size-people-see': ['scale', [12, 14, 16, 18, 24, 32].map(n => ['interface/lock', n + ' px', n])],
  'use-a-consistent-hand-for-controls': ['outlines', [['interface/lock', 'Lock'], ['interface/lock-open', 'Unlock'], ['interface/vault', 'Vault']]],
  'reuse-established-shapes': ['reuse', [
    ['interface/key', 'API key'], ['interface/key-square', 'SSH key'], ['interface/key-plus', 'Add key'],
    ['interface/file-lock-2', 'File'], ['interface/folder-lock', 'Folder'], ['interface/user-lock', 'Person']
  ]],
  'make-every-join-deliberate': ['joins', [['interface/bug', 'Join'], ['interface/calendar', 'Cross'], ['interface/regex', 'Separate']]],
  'keep-the-part-people-remember': ['shapes', [['services/vercel', 'Point'], ['services/instagram', 'Lens and dot'], ['services/ebay', 'Handle']]],
  'match-apparent-weight': ['weight', [['interface/globe', 'Globe'], ['services/spotify', 'Disc'], ['services/figma', 'Lobes']]],
  'let-the-surface-supply-colour': ['ink', ['At rest', 'Selected', 'Light page'].map(name => ['interface/fingerprint', name])]
}

// Render the small set of Markdown blocks in PRINCIPLES.md. Unexpected blocks
// fail the build so the web and source editions stay in step.
function inline(text) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\x60([^\x60]+)\x60/g, '<code>$1</code>')
    .replace(/\[([^\]]+)\]\((https:\/\/[^\s"<>]+?)\)/g, '<a href="$2">$1</a>')
}

export function guide(template, text, gallery) {
  const icons = new Map(gallery.map(i => [iconKey(i), i]))
  function illustration(section) {
    if (!Object.hasOwn(examples, section)) return ''
    const [style, cells] = examples[section]
    const row = cells.map(([key, name, size = 46]) => {
      const item = icons.get(key)
      const attrs = 'aria-hidden="true" width="' + size + '" height="' + size + '"'
      const svg = toSvg(family(item), item.d).replace('<svg ', '<svg ' + attrs + ' ')
      return '<a href="/#' + key + '"><span>' + svg + '</span><small>' + name + '</small></a>'
    })
    return '<figure class="' + style + '">' + row.join('') + '</figure>'
  }
  const toc = []
  const blocks = text.trim().split(/\n\n+/)
  const render = block => {
    if (block.startsWith('# ')) return ''
    if (block.startsWith('## ')) {
      const title = block.slice(3)
      const id = title.toLowerCase().replace(/^\d+\.\s+/, '').replaceAll(' ', '-')
      if (!/^[a-z-]+$/.test(id)) throw Error('Unexpected guide heading')
      toc.push('<a href="#' + id + '">' + inline(title) + '</a>')
      return '<h2 id="' + id + '">' + inline(title) + '</h2>' + illustration(id)
    }
    if (block.startsWith('|')) {
      const [head, divider, ...rows] = block.split('\n')
      if (!divider.startsWith('| ---')) throw Error('Malformed guide table')
      const row = (line, tag) => '<tr>' + line.split('|').slice(1, -1)
        .map(cell => '<' + tag + '>' + inline(cell.trim()) + '</' + tag + '>').join('') + '</tr>'
      return '<div class="table"><table><thead>' + row(head, 'th') + '</thead><tbody>' +
        rows.map(line => row(line, 'td')).join('') + '</tbody></table></div>'
    }
    if (block.startsWith('1. ')) {
      return '<ol>' + block.split('\n').map(line => '<li>' + inline(line.replace(/^\d+\. /, '')) + '</li>').join('') + '</ol>'
    }
    if (block.includes('\n')) throw Error('Unexpected guide block')
    return '<p>' + inline(block) + '</p>'
  }
  const html = blocks.map(render).join('\n')
  if (!Object.keys(examples).every(id => html.includes('id="' + id + '"'))) throw Error('A guide example lacks a section')
  return template.replace('<!-- principles -->', () => html).replace('<!-- contents -->', () => toc.join('\n'))
}
