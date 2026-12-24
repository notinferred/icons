import { execFileSync } from 'node:child_process'

const [scope = 'all', days = '30', ...rest] = process.argv.slice(2)
if (!['all', 'found', 'missing'].includes(scope) || !/^[1-9]\d{0,3}$/.test(days) || rest.length) {
  throw Error('Usage: npm run counts -- [all | found | missing] [days]')
}
const filter = { all: '', found: 'AND found = 1', missing: 'AND found = 0' }[scope]
const query = `SELECT site, CASE found WHEN 1 THEN 'yes' ELSE 'no' END AS icon, SUM(requests) AS requests
FROM site_requests WHERE day > date('now', '-${days} days') ${filter}
GROUP BY site, found ORDER BY requests DESC, site LIMIT 200`
const output = execFileSync('npx', ['--yes', 'wrangler@4', 'd1', 'execute', 'notinferred-icons-counts',
  '--remote', '--json', '--command', query],
{ cwd: new URL('../', import.meta.url), encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] })
console.table(JSON.parse(output)[0].results)
