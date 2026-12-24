import { page, ranges } from './page.mjs'

const headers = {
  'Cache-Control': 'private, no-store',
  'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
  'X-Robots-Tag': 'noindex'
}

const reply = (status, body, type = 'text/plain; charset=utf-8') =>
  new Response(body, { status, headers: { ...headers, 'Content-Type': type } })

const inRange = "FROM site_requests WHERE day > date('now', ?)"
// A website counts as missing only while no request for it has found an icon.
const bySite = condition => `SELECT site, SUM(requests) AS requests ${inRange}
GROUP BY site HAVING MAX(found) = ${condition} ORDER BY requests DESC, site LIMIT 100`

export async function readCounts(database, days) {
  const queries = [
    `SELECT day, SUM(requests) AS requests, SUM(requests * found) AS found ${inRange} GROUP BY day ORDER BY day`,
    `SELECT COUNT(DISTINCT site) AS sites ${inRange}`,
    bySite(1),
    bySite(0)
  ]
  const [daily, totals, found, missing] = await database.batch(
    queries.map(sql => database.prepare(sql).bind('-' + days + ' days')))
  return { days, daily: daily.results, sites: totals.results[0].sites, found: found.results, missing: missing.results }
}

export default {
  async fetch(request, env, context) {
    // Set only when Cloudflare Access has signed the visitor in.
    if (!context.access) return reply(403, 'Sign in to see this page.\n')
    if (request.method !== 'GET' && request.method !== 'HEAD') return reply(405, 'Use GET.\n')
    const url = new URL(request.url)
    if (url.pathname !== '/') return reply(404, 'Not found.\n')
    const asked = Number(url.searchParams.get('days') ?? 30)
    const days = ranges.includes(asked) ? asked : 30
    return reply(200, page(await readCounts(env.COUNTS, days), new Date()), 'text/html; charset=utf-8')
  }
}
