export const ranges = [7, 30, 90]

const escape = text => String(text).replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';')
const number = value => Number(value).toLocaleString('en-US')
const plural = (count, word) => number(count) + ' ' + word + (count === 1 ? '' : 's')
const shortDay = day => new Date(day + 'T00:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })

// The next 1, 2 or 5 times a power of ten.
function roundUp(value) {
  const unit = 10 ** Math.floor(Math.log10(Math.max(1, value)))
  return [1, 2, 5, 10].map(n => n * unit).find(n => n >= value)
}

function everyDay({ daily, days }, now) {
  const known = new Map(daily.map(row => [row.day, row]))
  return Array.from({ length: days }, (_, n) => {
    const day = new Date(now - (days - 1 - n) * 864e5).toISOString().slice(0, 10)
    return known.get(day) ?? { day, requests: 0, found: 0 }
  })
}

function chart(rows) {
  const top = roundUp(Math.max(...rows.map(row => row.requests)))
  const bars = rows.map(({ day, requests }, n) => {
    const side = n < rows.length / 3 ? 'start' : n > rows.length * 2 / 3 ? 'end' : 'middle'
    return `<li tabindex="0" class="${side}"><i style="height:${(100 * requests / top).toFixed(2)}%"></i>` +
      `<span><b>${plural(requests, 'request')}</b> ${shortDay(day)}</span></li>`
  }).join('')
  const labels = [rows[0], rows[rows.length >> 1], rows.at(-1)].map(row => `<span>${shortDay(row.day)}</span>`).join('')
  return `<div class="chart"><div class="scale" aria-hidden="true"><span>${number(top)}</span><span>0</span></div>
<ol class="bars" aria-label="Requests by day">${bars}</ol><div class="days" aria-hidden="true">${labels}</div></div>
<details><summary>Show as a table</summary><table><thead><tr><th>Day (UTC)</th><th>Requests</th><th>Icon found</th><th>No icon</th></tr></thead><tbody>
${rows.toReversed().map(row => `<tr><td>${row.day}</td><td>${number(row.requests)}</td><td>${number(row.found)}</td><td>${number(row.requests - row.found)}</td></tr>`).join('\n')}
</tbody></table></details>`
}

function list(title, note, rows, empty) {
  const most = rows[0]?.requests
  const body = rows.length
    ? `<table><thead><tr><th>Website</th><th>Requests</th></tr></thead><tbody>${rows.map(({ site, requests }) =>
      `<tr><td><i style="width:${(100 * requests / most).toFixed(1)}%"></i><span>${escape(site)}</span></td><td>${number(requests)}</td></tr>`).join('\n')}</tbody></table>`
    : `<p class="empty">${empty}</p>`
  return `<section class="list"><h2>${title}</h2><p>${note}</p>${body}</section>`
}

const tile = (label, value) => `<div><dt>${label}</dt><dd>${value}</dd></div>`

export function page(counts, now) {
  const { days, sites, found, missing } = counts
  const rows = everyDay(counts, now)
  const total = rows.reduce((sum, row) => sum + row.requests, 0)
  const hits = rows.reduce((sum, row) => sum + row.found, 0)
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#121212"><title>Icon counts · notinferred</title><style>${style}</style></head>
<body><main><header><h1>Icon counts</h1>
<nav aria-label="Period">${ranges.map(n => `<a href="/?days=${n}"${n === days ? ' aria-current="page"' : ''}>${n} days</a>`).join('')}</nav></header>
<dl>${tile('Requests', number(total))}${tile('Websites asked for', number(sites))}${tile('Requests with an icon', total ? Math.round(100 * hits / total) + '%' : '–')}</dl>
<section><h2>Requests by day</h2>${chart(rows)}</section>
<div class="lists">${list('No icon yet', 'Websites to draw next, most requested first.', missing, total ? 'Every website asked for has an icon.' : 'No requests in this period.')}
${list('Most requested', 'Websites that have an icon.', found, 'No requests in this period.')}</div>
<footer>Counts are requests, not people. An app can ask again each time it is unlocked. Days are in UTC. Each list shows up to 100 websites.</footer>
</main></body></html>
`
}

const style = `
:root{color-scheme:dark;--ink:#fbfaf7;--text:#d2d3ce;--muted:#a0a29b;--page:#121212;--surface:#212220;--accent:#58a6ff;--line:rgb(255 255 255/9%);font:15px/1.45 system-ui,sans-serif;color:var(--text);background:var(--page)}
*{box-sizing:border-box}body,h1,h2,p,dl,dd,ol{margin:0;padding:0}
main{max-width:1040px;margin:auto;padding:40px 20px 64px;display:grid;gap:36px}
main>*,.list{min-width:0}
header{display:flex;flex-wrap:wrap;gap:16px;align-items:center;justify-content:space-between}
h1{font-size:30px;line-height:1.15;letter-spacing:-.02em;color:var(--ink)}h2{font-size:18px;color:var(--ink)}
nav{display:flex;gap:4px}nav a{color:var(--text);text-decoration:none;padding:9px 14px;border-radius:7px}
nav a:hover{background:var(--surface)}nav a[aria-current]{background:var(--surface);color:var(--ink);font-weight:600}
:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
dl{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}dt,.list p,footer,.scale,.days,th{color:var(--muted);font-size:13px}
dd{font-size:32px;line-height:1.2;font-weight:600;color:var(--ink)}
.chart{display:grid;grid-template-columns:auto 1fr;gap:6px 10px;margin:16px 0 10px}
.scale{display:flex;flex-direction:column;justify-content:space-between;text-align:right;margin:-9px 0}
.bars{list-style:none;height:180px;display:flex;border:solid var(--line);border-width:1px 0}
.bars li{flex:1;display:flex;align-items:flex-end;justify-content:center;position:relative;min-width:0;outline-offset:0}
.bars i{width:calc(100% - 2px);max-width:24px;background:var(--accent);border-radius:4px 4px 0 0}
.bars li:hover i,.bars li:focus i{background:#91c6ff}
.bars span{display:none;position:absolute;bottom:calc(100% + 6px);white-space:nowrap;background:var(--surface);border:1px solid var(--line);border-radius:7px;padding:5px 9px;font-size:13px;z-index:1;pointer-events:none}
.bars b{color:var(--ink)}.bars li:hover span,.bars li:focus span{display:block}
.bars .start span{left:0}.bars .end span{right:0}
.days{grid-column:2;display:flex;justify-content:space-between}
summary{cursor:pointer;width:max-content;color:var(--muted);font-size:13px;padding:6px 0}
table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}
th{font-weight:400;text-align:left}th,td{padding:7px 0;border-bottom:1px solid var(--line)}th:not(:first-child),td:not(:first-child){text-align:right;padding-left:14px}
.lists{display:grid;grid-template-columns:1fr 1fr;gap:36px}.list p{margin:2px 0 12px}.list table{table-layout:fixed}.list th:last-child{width:90px}
.list td:first-child{position:relative}.list td i{position:absolute;left:0;bottom:-1px;height:2px;background:var(--accent)}
.list td span{overflow-wrap:anywhere;color:var(--ink)}.list .empty{font-size:15px;color:var(--text)}
@media(max-width:700px){.lists{grid-template-columns:1fr}dl{gap:12px}dd{font-size:24px}main{padding-top:24px}}
@media(forced-colors:active){.bars i,.list td i{forced-color-adjust:none}}
`
