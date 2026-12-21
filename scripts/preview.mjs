import { execFileSync } from 'node:child_process'
import { readFileSync, readdirSync, watch } from 'node:fs'
import { createServer } from 'node:http'
import { extname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const types = {
  '.html': 'text/html; charset=utf-8', '.svg': 'image/svg+xml', '.json': 'application/json',
  '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.jpg': 'image/jpeg', '.png': 'image/png',
  '.woff2': 'font/woff2', '.md': 'text/plain', '.txt': 'text/plain', '.zip': 'application/zip', '.gz': 'application/gzip',
  '.csv': 'text/csv;charset=utf-8', '.tgz': 'application/gzip'
}

const clients = new Set()
let files
let build = 0
function rebuild() {
  execFileSync(process.execPath, ['scripts/build.mjs'], { cwd: root, stdio: 'inherit' })
  const next = new Map()
  for (const name of readdirSync(root + 'dist', { recursive: true })) {
    const ext = extname(name)
    if (ext in types || name === 'LICENSE') next.set('/' + name.replaceAll('\\', '/'), readFileSync(root + 'dist/' + name))
  }
  const version = ++build
  const reload = '<script>const stream = new EventSource("/live");stream.onmessage=e=>{if(+e.data!==' +
    version + ')location.reload()}</script>'
  for (const [path, bytes] of next) {
    if (path.endsWith('/index.html')) next.set(path, bytes.toString().replace('</body>', reload + '</body>'))
  }
  files = next
  for (const client of clients) client.write('data: ' + version + '\n\n')
}
rebuild()
const server = createServer((req, res) => {
  const path = req.url.split('?')[0].replace(/\/$/, '/index.html')
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('Referrer-Policy', 'no-referrer')
  if (path === '/live') {
    res.setHeader('Content-Type', 'text/event-stream')
    clients.add(res)
    req.on('close', () => clients.delete(res))
    res.write('data: ' + build + '\n\n')
    return
  }
  const file = files.has(path) ? path : '/404.html'
  res.writeHead(file === path ? 200 : 404, { 'Content-Type': types[extname(file)] ?? 'text/plain' })
  res.end(files.get(file))
})
server.listen(Number(process.env.PORT || 0), '127.0.0.1', () => {
  console.log('Local gallery with live reload at http://127.0.0.1:' + server.address().port + '/')
})

let timer
function schedule() {
  clearTimeout(timer)
  timer = setTimeout(() => {
    try { rebuild() } catch { console.warn('Build failed. Keeping the last working preview.') }
  }, 180)
}
// Editors can replace a file on save. Watching its directory survives a rename.
const inputs = new Set(['services.json', 'tools.json', 'taxonomy.json', 'service-aliases.json',
  'interface-aliases.json', 'PRINCIPLES.md', 'SOURCES.md', 'LICENSE'])
watch(root, (_event, name) => {
  if (inputs.has(name)) schedule()
})
watch(root + 'packages', (_event, name) => {
  if (name?.endsWith('.mjs') || name?.endsWith('.json')) schedule()
})
for (const path of ['icons', 'small', 'collections', 'preview', 'identity', 'lib', 'licenses', 'scripts', 'research']) {
  watch(root + path, { recursive: true }, schedule)
}
