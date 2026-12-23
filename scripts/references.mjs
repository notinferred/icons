import { readFileSync, readdirSync } from 'node:fs'
import { compareMarks } from './mark-references.mjs'
import { collect } from './packs.mjs'
import { checkOnline, compareImage, localImage, summarizeReferences, validateReferences, visualReview } from './reference-check.mjs'

const data = file => JSON.parse(readFileSync(new URL('../' + file, import.meta.url), 'utf8'))
const services = data('services.json')
const [mode, ...args] = process.argv.slice(2)
const gallery = mode === '--marks' ? services : collect(services).gallery
const bySite = new Map(gallery.flatMap(item => (item.sites ?? []).map(site => [site, item])))
const sites = new Set(bySite.keys())
const baseline = data('references.json')
validateReferences(baseline, sites)
const records = baseline.sites
const visual = site => visualReview(site, records[site], bySite.get(site)).status

if (!mode) {
  const missing = [...sites].filter(site => !records[site]).sort()
  const reviews = { reviewed: 0, unreviewed: 0, stale: 0 }
  const staleReviews = []
  for (const site of Object.keys(records)) {
    const status = visual(site)
    reviews[status]++
    if (status === 'stale') staleReviews.push(site)
  }
  console.log(JSON.stringify({
    domains: sites.size,
    tracked: sites.size - missing.length,
    marksWithReference: services.filter(i => i.sites.some(s => records[s])).length,
    reviews,
    staleReviews,
    missing
  }, null, 2))
} else if (mode === '--marks') {
  if (args.length !== 2) throw Error('Use --marks baseline-directory candidate-directory')
  const entries = ['services', 'tools'].flatMap(pack => data(pack + '.json')
    .map(i => ({ id: i.id, art: i.art, key: pack + '/' + i.id })))
  console.log(JSON.stringify(compareMarks(...args, entries), null, 2))
} else {
  let select
  let inspect
  if (mode === '--local' && args.length === 1) {
    select = readdirSync(args[0]).filter(site => sites.has(site))
    inspect = site => compareImage(records[site], localImage(args[0], site))
  } else if (mode === '--online' && args.length) {
    select = args.length === 1 && args[0] === '--all' ? [...sites] : [...new Set(args)]
    for (const site of select) if (!sites.has(site)) throw Error('Unknown catalog site')
    inspect = site => checkOnline(site, records[site])
  } else throw Error('Use --local directory or --online domain... or --online --all')
  if (!select.length) throw Error('No matching catalog sites')
  const queue = select.sort().values()
  const reports = []
  await Promise.all(Array.from({ length: 3 }, async () => {
    for (const site of queue) reports.push({ site, ...await inspect(site) })
  }))
  reports.sort((a, b) => a.site.localeCompare(b.site, 'en'))
  for (const row of reports) {
    if (row.status === 'unchanged') row.visual = visual(row.site)
  }
  console.log(JSON.stringify(summarizeReferences(reports), null, 2))
}
