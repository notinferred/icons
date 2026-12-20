import { collectLibrary } from '../collections/library.mjs'
import { gridReport } from './grid-report.mjs'

const args = process.argv.slice(2)
const json = args.includes('--json')
const ids = args.filter(name => name !== '--json')
if (ids.some(name => name.startsWith('-'))) throw Error('Usage: npm run check:grid -- [--json] [name ...]')

const { checks, fit, stale } = gridReport(collectLibrary())
const lookup = new Map()
for (const { id, aliases } of fit.items) {
  const key = id.startsWith('ui/') ? id : 'interface/' + id
  for (const name of [id, ...aliases]) {
    lookup.set(name, key)
    if (!name.includes('/')) lookup.set('interface/' + name, key)
  }
}
const selected = ids.length ? [...new Set(ids.map(name => {
  if (!lookup.has(name)) throw Error('Unknown interface drawing ' + name)
  return lookup.get(name)
}))] : Object.keys(checks)
const outdated = stale.filter(k => !ids.length || selected.includes(k))
const counts = {}
for (const key of selected) {
  const { status, flags, errors, note, sizes } = checks[key]
  counts[status] = (counts[status] ?? 0) + 1
  const blocked = status === 'fail' || status === 'review'
  if (blocked) process.exitCode = 1
  if (json || (!ids.length && !blocked)) continue
  console.log(key, status, sizes.length ? '· check ' + sizes.join(' and ') + ' px' : '')
  for (const name of [...errors, ...flags]) console.log('  ' + fit.descriptions[name])
  if (note) console.log('  ' + note)
}
if (outdated.length) process.exitCode = 1
if (json) {
  console.log(JSON.stringify({ counts, stale: outdated, descriptions: fit.descriptions,
    checks: Object.fromEntries(selected.map(k => [k, checks[k]])) }, null, 2))
} else {
  if (outdated.length) console.error('Outdated guidance for', outdated.join(', '))
  console.log(selected.length + ' drawings · ' + Object.entries(counts).map(([k, n]) => n + ' ' + k).join(' · '))
}
