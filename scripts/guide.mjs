import { constructionFigure, specimens } from './grid.mjs'
import { drawingAtSize, toSvg } from '../lib/drawing.mjs'
import { iconKey } from './packs.mjs'
import { drawingKind } from '../lib/changes.mjs'

const examples = {
  'what-to-preserve': ['method', [['interface/container', 'Control'], ['services/docker', 'Website'], ['tools/containerd', 'Tool']]],
  'give-each-shape-one-job': ['roles', [['interface/key', 'A kind'], ['interface/copy', 'An action'], ['services/github', 'The product']]],
  'start-at-the-size-people-see': ['scale', [12, 14, 16, 18, 24, 32].map(n => ['interface/lock', n + ' px', n])],
  'use-a-consistent-hand-for-controls': ['outlines', [['interface/lock', 'Lock'], ['interface/lock-open', 'Unlock'], ['interface/vault', 'Vault']]],
  'draw-detailed-subjects': ['outlines', [['ui/skiing', 'Skiing'], ['ui/bridge', 'Bridge'], ['ui/forklift', 'Forklift']]],
  'reuse-established-shapes': ['reuse', [
    ['interface/key', 'API key'], ['interface/key-square', 'SSH key'], ['interface/key-plus', 'Add key'],
    ['interface/file-lock-2', 'File'], ['interface/folder-lock', 'Folder'], ['interface/user-lock', 'Person'],
    ['interface/heart-check', 'Inside'], ['interface/star-check', 'Lower right'], ['interface/bell-check', 'Upper right']
  ]],
  'make-every-join-deliberate': ['joins', [['interface/bug', 'Join'], ['interface/calendar', 'Cross'], ['interface/regex', 'Separate']]],
  'keep-the-part-people-remember': ['shapes', [['services/vercel', 'Point'], ['services/instagram', 'Lens and dot'], ['services/ebay', 'Handle']]],
  'match-apparent-weight': ['weight', [['interface/globe', 'Globe'], ['services/spotify', 'Disc'], ['services/figma', 'Lobes']]],
  'let-the-surface-supply-colour': ['ink', ['At rest', 'Selected', 'Light page'].map(name => ['interface/fingerprint', name])]
}

export function guideIndex(template, gallery) {
  const drawings = new Map(gallery.filter(item => item.pack === 'interface').map(item => [item.id, item]))
  return template.replace(/<!-- specimen ([a-z-]+) (\d+) -->/g, (_, id, size) => {
    const item = drawings.get(id)
    return toSvg('interface', drawingAtSize(item, Number(size)))
      .replace('<svg ', '<svg width="' + size + '" height="' + size + '" ')
  })
}

// Render the small set of Markdown blocks in PRINCIPLES.md. Unexpected blocks
// fail the build so the web and source editions stay in step.
function inline(text) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\x60([^\x60]+)\x60/g, '<code>$1</code>')
    .replace(/\[([^\]]+)\]\((https:\/\/[^\s"<>]+?)\)/g, '<a href="$2">$1</a>')
}

export function guide(template, text, gallery, illustrations = examples) {
  const icons = new Map(gallery.map(i => [iconKey(i), i]))
  function illustration(section) {
    if (section === 'choose-a-keyline') return specimens()
    if (!Object.hasOwn(illustrations, section)) return constructionFigure(section)
    const [style, cells] = illustrations[section]
    const row = cells.map(([key, name, size = 46, weight = 1.6]) => {
      const item = icons.get(key)
      const attrs = 'aria-hidden="true" width="' + size + '" height="' + size + '"'
      const svg = toSvg(drawingKind(item), drawingAtSize(item, size), item.accent).replace('<svg ', '<svg ' + attrs + ' ')
        .replace('stroke-width="1.6"', 'stroke-width="' + weight + '"')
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
  if (!Object.keys(illustrations).every(id => html.includes('id="' + id + '"'))) throw Error('A guide example lacks a section')
  const contents = toc.join('\n')
  return template.replace('<!-- principles -->', () => html.replaceAll('href="https://icons.notinferred.com/', 'href="/')
    .replaceAll('href="https://icons.notinferred.com/research/', 'href="/research/')).replace('<!-- contents -->', () => contents)
    .replace('<!-- compact contents -->', () => contents)
}

export function research(template, text, gallery) {
  const page = template.replaceAll('Design principles', 'How small can an icon go?')
    .replace('How to draw small interface icons, product symbols, website marks and letterforms.',
      'Compare stroke widths, pixel densities and optical sizes across the interface collection.')
    .replace('class="wrap guide"', 'class="wrap guide research"')
  return guide(page, text, gallery, {
    'optical-sizing': ['weights', ['globe', 'wrench', 'contrast', 'one-time-code'].map(id => ['interface/' + id, id.replaceAll('-', ' '), 48])],
    'stroke-experiment': ['weights', [1.4, 1.6, 1.8, 2].map(w => ['interface/lock', w.toFixed(1) + ' units', 32, w])],
    'guidelines-by-size': ['scale', [12, 14, 16, 18, 24, 32].map(n => ['interface/copy', n + ' px', n])],
    'what-we-learned': ['weights', ['circle', 'square', 'file', 'app-window'].map(id => ['interface/' + id, id, 44])]
  }).replaceAll('href="https://icons.notinferred.com/research/', 'href="/research/')
}

export function construction(template, text, gallery) {
  const page = template.replaceAll('Design principles', 'The space inside an icon')
    .replace('How to draw small interface icons, product symbols, website marks and letterforms.',
      'Measured gaps, corners, detail and separate construction rules for controls, website symbols, tools and lettermarks.')
    .replace('class="wrap guide"', 'class="wrap guide construction"')
  return guide(page, text, gallery, {
    'choose-the-drawing-first': ['method', [['interface/key', 'Control'], ['services/raspberrypi', 'Website'], ['tools/codex', 'Tool']]],
    controls: ['method', [['interface/one-time-code', 'Keep the count'], ['interface/key', 'Keep the step'], ['interface/rocket', 'Keep the window']]],
    'website-marks': ['method', [['services/docker', 'Docker'], ['services/spotify', 'Spotify'], ['services/raspberrypi', 'Raspberry Pi']]],
    'tool-marks': ['weights', [['tools/githubcopilot', 'GitHub Copilot'], ['services/copilot', 'Microsoft Copilot'], ['tools/codex', 'Codex'], ['services/openai', 'OpenAI']]],
    lettermarks: ['method', [['services/bookingdotcom', 'Booking.com'], ['services/bbc', 'BBC'], ['services/aol', 'AOL']]],
    'product-identities': ['weights', [16, 24, 32, 48].map(n => ['services/spotify', n + ' px', n])]
  })
}

export function motion(template, text, gallery) {
  const page = template.replaceAll('Design principles', 'Motion anchors')
    .replace('How to draw small interface icons, product symbols, website marks and letterforms.',
      'Named SVG parts, grid pivots and static exports for optional motion.')
    .replace('class="wrap guide"', 'class="wrap guide research"')
  return guide(page, text, gallery, {
    'choose-a-part': ['weights', ['radar', 'clock', 'toggle-left', 'file-search'].map(id =>
      ['interface/' + id, id.replaceAll('-', ' '), 44])]
  })
}
