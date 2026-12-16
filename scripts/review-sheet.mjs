import { lstatSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { toSvg } from '../lib/drawing.mjs'
import { compareImage, imageType } from './reference-check.mjs'
import { sha256 } from './packs.mjs'

const esc = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const labels = { changed: 'Image changed', new: 'No baseline', unchanged: 'Same bytes', unavailable: 'Image unavailable' }

function localImage(directory, site) {
  const file = join(directory, site)
  const stat = lstatSync(file, { throwIfNoEntry: false })
  if (stat?.isFile() && stat.size <= 1_000_000) return readFileSync(file)
}

// Keep downloaded artwork in a local, script-free sheet. Only repository
// drawings pass through toSvg. External bytes always stay inside an image.
export function reviewSheet(gallery, records, directory, hosts) {
  const entries = new Map()
  for (const item of gallery) for (const site of item.sites ?? []) entries.set(site, item)
  const selected = hosts.length ? [...new Set(hosts)] : [...entries.keys()]
  if (selected.some(host => !entries.has(host))) throw Error('Unknown catalog site')
  const shared = new Map()
  const rows = []
  for (const site of selected.sort()) {
    const item = entries.get(site)
    const image = localImage(directory, site)
    if (!image && !hosts.length) continue
    const { status } = compareImage(records[site], image)
    const type = imageType(image)
    const digest = type && sha256(image)
    if (digest) {
      if (!shared.has(digest)) shared.set(digest, new Set())
      shared.get(digest).add(item.id)
    }
    rows.push({ item, site, image, type, status, digest })
  }
  if (!rows.length) throw Error('No matching local images')

  const cards = rows.map(({ item, site, image, type, status, digest }) => {
    const picture = type ? '<img alt="Local reference" src="data:image/' + type + ';base64,' +
      image.toString('base64') + '">' : '<span>Missing</span>'
    const drawing = toSvg('services', item.d, item.accent)
    const duplicate = shared.get(digest)?.size > 1
    const note = duplicate ? ' · Shared by ' + shared.get(digest).size + ' drawings' : ''
    const link = (href, name) => '<a rel="noreferrer" href="' + esc(href) + '">' + name + '</a>'
    const guide = item.guidelines ? link(item.guidelines, 'Brand guide') : ''
    return '<article><strong>' + esc(item.name) + '</strong><small>' + site + '</small><section>' +
      '<figure>' + picture + '<figcaption>Reference</figcaption></figure>' +
      '<figure>' + drawing + '<figcaption>Drawing</figcaption></figure>' +
      '<figure class="small">' + drawing + '<figcaption>18 px</figcaption></figure></section>' +
      '<p' + (duplicate || status !== 'unchanged' ? ' class="flag"' : '') + '>' + labels[status] + note +
      '</p><footer>' + link(item.source, 'Source') + guide + '</footer></article>'
  })
  return '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data:; style-src \'unsafe-inline\'; base-uri \'none\'">' +
    '<title>Website mark review</title><style>' +
    '*{box-sizing:border-box}body{background:#03060c;color:#f2f2f0;font:14px/1.45 system-ui;margin:24px}' +
    'h1{font-size:20px;margin:0}p,small,figcaption{color:#a8afbd}small{display:block;overflow-wrap:anywhere}' +
    'main{display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(min(100%,285px),1fr))}' +
    'article{background:#10141b;border:1px solid #242933;border-radius:12px;padding:16px;break-inside:avoid}' +
    'section{display:flex;margin:14px 0}figure{margin:0;flex:1;display:grid;grid-template-rows:74px 20px;place-items:center}' +
    'img,svg{width:62px;height:62px;object-fit:contain}img{background:#e4e7eb}.small svg{width:18px;height:18px}' +
    'figcaption,footer,p{font-size:12px}a{color:#8fb8ff;margin-right:16px}.flag{color:#ffd997}' +
    '@media(prefers-color-scheme:light){body,article{background:white;color:#03060c}small,figcaption,p{color:#464d5e}a{color:#2454ae}.flag{color:#914706}}' +
    '</style><h1>Website mark review · ' + rows.length + '</h1>' +
    '<p>Compare the silhouette with the current owner artwork. Matching bytes only confirm the file has stayed the same.</p>' +
    '<main>' + cards.join('\n') + '</main></html>\n'
}
