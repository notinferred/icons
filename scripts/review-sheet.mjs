import { drawingAtSize, toSvg } from '../lib/drawing.mjs'
import { compareImage, imageType, localImage, referenceURL, visualReview } from './reference-check.mjs'
import { sha256 } from './packs.mjs'

const esc = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const labels = { changed: 'Image changed', new: 'No baseline', unchanged: 'Same bytes', unavailable: 'Image unavailable' }
const reviewLabels = { reviewed: 'Pair reviewed', unreviewed: 'No visual review recorded', stale: 'Review out of date' }

function sizes(item) {
  const sample = (n, path, label) => '<figure><div style="width:' + n + 'px">' +
    toSvg('services', path, item.accent) + '</div><figcaption>' + n + ' px' + label + '</figcaption></figure>'
  const samples = [16, 18, 24].map(n => {
    const path = drawingAtSize(item, n)
    return sample(n, path, path === item.small ? ' compact' : '')
  })
  if (item.small) samples.unshift(sample(16, item.d, ' standard'))
  return '<section class="sizes">' + samples.join('') + '</section>'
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
    const compact = item.small ? '<figure>' + toSvg('services', item.small) +
      '<figcaption>Compact</figcaption></figure>' : ''
    const visual = status === 'unchanged' ? visualReview(site, records[site], item) : null
    const decision = visual ? ' · ' + reviewLabels[visual.status] : ''
    const record = visual && visual.status !== 'reviewed'
      ? '<details><summary>Record after visual review</summary><code>"reviewed": "' +
        visual.fingerprint + '"</code></details>' : ''
    const duplicate = shared.get(digest)?.size > 1
    const note = duplicate ? ' · Shared by ' + shared.get(digest).size + ' drawings' : ''
    const link = (href, name) => '<a rel="noreferrer" href="' + esc(href) + '">' + name + '</a>'
    const guide = item.guidelines ? link(item.guidelines, 'Brand guide') : ''
    const url = referenceURL(site, records[site])
    const tab = records[site] && url !== item.source ? link(url, 'Tab image') : ''
    const notes = [item.drawing, item.smallReason].filter(Boolean).map(text => '<p>' + esc(text) + '</p>').join('')
    return '<article><strong>' + esc(item.name) + '</strong><small>' + site + '</small><section>' +
      '<figure>' + picture + '<figcaption>Reference</figcaption></figure>' +
      '<figure>' + drawing + '<figcaption>Standard</figcaption></figure>' + compact + '</section>' +
      sizes(item) + '<p' + (duplicate || visual?.status !== 'reviewed' ? ' class="flag"' : '') + '>' +
      labels[status] + decision + note + '</p>' + notes + '<footer>' + link(item.source, 'Source') + tab + guide +
      '</footer>' + record + '</article>'
  })
  return '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data:; style-src \'unsafe-inline\'; base-uri \'none\'">' +
    '<title>Website mark review</title><style>' +
    '*{box-sizing:border-box}body{background:#03060c;color:#f2f2f0;font:14px/1.45 system-ui;margin:24px}' +
    'h1{font-size:20px;margin:0}p,small,figcaption{color:#a8afbd}small{display:block;overflow-wrap:anywhere}' +
    'main{display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(min(100%,285px),1fr))}' +
    'article{background:#10141b;border:1px solid #242933;border-radius:12px;padding:16px;break-inside:avoid}' +
    'section{display:flex;margin:14px 0}figure{margin:0;flex:1;display:grid;grid-template-rows:74px 20px;place-items:center}' +
    'img,svg{display:block;width:62px;height:62px;object-fit:contain}img{background:#89939f}' +
    '.sizes figure{grid-template-rows:32px auto;text-align:center}.sizes svg{width:100%;height:auto}' +
    'details{margin-top:12px;font-size:12px}summary{cursor:pointer}code{overflow-wrap:anywhere}' +
    'figcaption,footer,p{font-size:12px}a{color:#8fb8ff;margin-right:16px}.flag{color:#ffd997}' +
    '@media(prefers-color-scheme:light){body,article{background:white;color:#03060c}small,figcaption,p{color:#464d5e}a{color:#2454ae}.flag{color:#914706}}' +
    '</style><h1>Website mark review · ' + rows.length + '</h1>' +
    '<p>Compare the silhouette and gaps with the owner’s current artwork. Matching bytes only confirm the file has stayed the same.</p>' +
    '<p>After inspecting each size, copy the review field into that host’s entry in references.json. Leave unresolved pairs open.</p>' +
    '<main>' + cards.join('\n') + '</main></html>\n'
}
