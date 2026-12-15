import { readFileSync, writeFileSync } from 'node:fs'
import { collect } from './packs.mjs'
import { reviewSheet } from './review-sheet.mjs'

const [directory, output, ...hosts] = process.argv.slice(2)
if (!directory || !output?.endsWith('.html')) throw Error('Use npm run review -- directory sheet.html [domain...]')
const { gallery } = collect()
const { sites } = JSON.parse(readFileSync(new URL('../references.json', import.meta.url)))
const html = reviewSheet(gallery, sites, directory, hosts)
writeFileSync(output, html, { flag: 'wx' })
console.log('Open ' + output + ' locally. Keep reference images out of published files.')
