import { toSvg } from '../lib/drawing.mjs'
import { sha256 } from '../scripts/packs.mjs'
import { zip } from '../scripts/zip.mjs'
import { controlSvg } from './render.mjs'

export function uiDownloads(files, manifest, { review, weights }, read) {
  // Every original UI name resolves. Matched SVGs are byte-identical to
  // their regular library counterpart, including the approved key.
  for (const i of review.items) {
    if (i.base) files.set('icons/ui/' + i.id + '.svg', files.get('icons/interface/' + i.base + '.svg'))
  }
  const styles = {}
  for (const variant of ['standard', 'regular', 'bold', 'editable']) {
    const entries = new Map()
    entries.set('LICENSE', read('LICENSE'))
    entries.set('SOURCES.md', read('collections/README.md'))
    entries.set('material.json', read('collections/ui/material.json'))
    for (const i of review.items) {
      const name = i.id + '.svg'
      const svg = variant === 'standard' ? files.get('icons/ui/' + name)
        : variant === 'editable' ? controlSvg(i)
        : toSvg('ui', weights[i.id][variant])
      if (!svg) throw Error('Missing download ' + variant + '/' + name)
      entries.set(name, svg)
      if (variant !== 'standard') files.set('ui/' + variant + '/' + name, svg)
    }
    const bytes = zip(entries)
    const path = 'icons-ui-' + variant + '.zip'
    files.set(path, bytes)
    styles[variant] = { path, icons: review.items.length, bytes: bytes.length, sha256: sha256(bytes) }
  }
  manifest.ui = { source: review.version, styles }
}
