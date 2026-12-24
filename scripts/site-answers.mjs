import { readFileSync } from 'node:fs'
import { domainFinder, readSuffixes } from '../worker/names.mjs'
import { arc, segments } from './geometry.mjs'

// The most a reader of /v1/<site> accepts. Changing one changes the published format.
const limits = { bytes: 64 * 1024, lines: 64, path: 8192, steps: 2000, lowest: -24, highest: 48 }

// The steps and points a reader has once arcs are cubic curves and shorthand is written out.
function outline(d) {
  const points = []
  let steps = 0, at, start, handle, last
  const pairs = values => Array.from({ length: values.length / 2 }, (_, n) => values.slice(2 * n, 2 * n + 2))
  for (const [op, ...args] of segments(d)) {
    // Drawing on after a close starts a new figure.
    if (last === 'Z' && op !== 'M') steps++
    steps += op === 'A' ? 4 : 1
    const end = op === 'Z' ? start : args.slice(-2)
    if (op === 'A') {
      points.push(end)
      if (args[0] && args[1] && (at[0] !== end[0] || at[1] !== end[1])) points.push(...arcHandles(arc(at, args)))
    } else {
      points.push(...pairs(args))
      const family = 'CS'.includes(op) ? 'CS' : 'QT'.includes(op) ? 'QT' : ''
      const mirrored = family.includes(last) && handle ? at.map((v, i) => 2 * v - handle[i]) : at
      if (op === 'S' || op === 'T') points.push(mirrored)
      handle = op === 'T' ? mirrored : family ? args.slice(-4, -2) : undefined
    }
    if (op === 'M') start = end
    at = end
    last = op
  }
  return { steps, points }
}

// Control points of the four curves that replace an arc. A quarter turn, the most
// one curve covers, has the longest handles: 0.352 of its length in time.
function arcHandles(point) {
  const h = 1e-4, reach = 0.352 / 4
  const along = (t, by) => point(t).map((v, i) => v + by * (point(t + h)[i] - point(t - h)[i]) / (2 * h))
  return [0, 1, 2, 3].flatMap(n => [along(n / 4, reach), along((n + 1) / 4, -reach), point((n + 1) / 4)])
}

function checkPath(d) {
  if (!/^[Mm][ -~]*$/.test(d)) throw Error('expected ASCII path data starting with a move')
  if (d.length > limits.path) throw Error('path is too long')
  if (/\d[eE]/.test(d)) throw Error('exponent in a number')
  const { steps, points } = outline(d)
  if (points.flat().some(n => !(n >= limits.lowest && n <= limits.highest))) throw Error('point is too far outside the grid')
  if (steps > limits.steps) throw Error('path has too many steps')
}

export function siteAnswers(packs, suffixes) {
  const registeredDomain = domainFinder(suffixes)
  const sites = new Map()
  for (const { kind, icons } of packs) {
    if (kind !== 'core' && kind !== 'extra') continue
    for (const [, hosts, d] of icons) {
      for (const host of hosts) {
        const site = registeredDomain(host)
        // A suffix such as gov.uk has no registered domain. A platform's tenant,
        // such as redux.js.org, is not the platform's product.
        if (!site) continue
        try { checkPath(d) } catch (error) { throw Error(host + ': ' + error.message) }
        sites.set(site, [...sites.get(site) ?? [], [host, d]])
      }
    }
  }
  const answers = {}
  for (const [site, lines] of [...sites].sort(([a], [b]) => a < b ? -1 : 1)) {
    lines.sort(([a], [b]) => a === site ? -1 : b === site ? 1 : a < b ? -1 : 1)
    const answer = lines.map(([host, d]) => host + ' ' + d + '\n').join('')
    if (lines.length > limits.lines || answer.length > limits.bytes) throw Error(site + ': answer is too large')
    answers[site] = answer
  }
  return answers
}

export function siteData(packs) {
  const suffixes = readSuffixes(readFileSync(new URL('../worker/publicsuffix/public_suffix_list.dat', import.meta.url), 'utf8'))
  return { answers: siteAnswers(packs, suffixes), suffixes }
}
