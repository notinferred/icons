import { domainFinder, isDomain } from './names.mjs'

export const countRequest = `INSERT INTO site_requests (day, site, found, requests) VALUES (?, ?, ?, 1)
ON CONFLICT (day, site, found) DO UPDATE SET requests = requests + 1`

function reply(status, body, headers) {
  return new Response(body, {
    status,
    headers: {
      'Content-Type': 'text/plain',
      // Every request has to reach the Worker to be counted.
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...headers
    }
  })
}

// One person usually holds a whole IPv6 /64.
export function visitor(address) {
  if (!address?.includes(':')) return address ?? 'unknown'
  const [head, tail = []] = address.split('::').map(part => part ? part.split(':') : [])
  const zeros = Array(Math.max(0, 8 - head.length - tail.length)).fill('0')
  return [...head, ...zeros, ...tail].slice(0, 4).join(':')
}

async function withinLimit(limiter, key) {
  try {
    return (await limiter.limit({ key })).success
  } catch {
    return true
  }
}

async function count(database, site, found) {
  try {
    await database.prepare(countRequest).bind(new Date().toISOString().slice(0, 10), site, Number(found)).run()
  } catch {
    // An answer matters more than its count.
  }
}

export function siteIcons({ answers, suffixes }) {
  const registeredDomain = domainFinder(suffixes)

  return async function fetch(request, env, context) {
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return reply(405, 'Use GET.\n', { Allow: 'GET, HEAD' })
    }
    const allowed = await withinLimit(env.RATE_LIMIT, visitor(request.headers.get('CF-Connecting-IP')))
    if (!allowed) return reply(429, 'Too many requests. Try again in a minute.\n', { 'Retry-After': '60' })

    const site = new URL(request.url).pathname.slice('/v1/'.length)
    // An app may take any other status as a failure of the whole library.
    if (!isDomain(site) || registeredDomain(site) !== site) {
      return reply(404, 'Not a registered domain in lowercase ASCII, such as github.com.\n')
    }

    const found = Object.hasOwn(answers, site)
    if (request.method === 'GET') context.waitUntil(count(env.COUNTS, site, found))
    return found ? reply(200, answers[site]) : reply(404, 'No icon for this website.\n')
  }
}
