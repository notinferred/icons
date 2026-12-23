import { readFileSync, writeFileSync } from 'node:fs'
import { collect } from './packs.mjs'
import { validateReferences } from './reference-check.mjs'
import { reviewSheet } from './review-sheet.mjs'

const [directory, output, ...hosts] = process.argv.slice(2)
if (!directory || !output?.endsWith('.html')) throw Error('Use npm run review -- directory sheet.html [domain...]')
const { gallery } = collect()
const references = JSON.parse(readFileSync(new URL('../references.json', import.meta.url)))
validateReferences(references, new Set(gallery.flatMap(item => item.sites ?? [])))
const html = reviewSheet(gallery, references.sites, directory, hosts)
writeFileSync(output, html, { flag: 'wx' })
console.log('Open ' + output + ' locally. Keep reference images out of published files.')
