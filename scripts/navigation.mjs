const repository = 'https://github.com/notinferred/icons'
const tools = [['/', 'Gallery'], ['/grid/', 'Drawing grid'], ['/compare/', 'Compare']]
const downloads = [['/packages/', 'Packages'], ['/logos/', 'Project logos'], ['/#packs', 'Download packs']]
const guides = [
  ['/guides/', 'All guides'],
  ['/principles/', 'Design principles', 'PRINCIPLES.md'],
  ['/research/', 'Size study', 'research/README.md'],
  ['/research/construction/', 'The space inside an icon', 'research/construction.md'],
  ['/motion/', 'Motion anchors', 'research/motion.md']
]
const github = '<a href="' + repository + '">GitHub</a>'
const sources = '<a href="' + repository + '/blob/main/SOURCES.md">Sources and licenses</a>'
const brand = `<a href="/" class="brand" aria-label="notinferred Icons home">
  <img src="/identity/icons-combined-dark.svg" width="222" height="34" alt="">
</a>`

function header(path, icon) {
  const source = guides.find(([url]) => path === url)?.[2]
  const pageAction = path === '/' ? '<button data-open="changes">Changes</button>' :
    source ? `<a href="${repository}/blob/main/${source}">View source</a>` : ''
  const links = entries => entries.map(([href, label]) =>
    path === '/' && href === '/#packs' ? '<button data-open="packs">Download packs</button>' :
    `<a href="${href}"${path === href ? ' aria-current="page"' : ''}>${label}</a>`).join('\n')
  const section = (label, entries) => `<details name="site-navigation">
    <summary>${label}${icon('chevron-down')}</summary>
    <div class="site-panel">${links(entries)}</div>
  </details>`
  return `<header class="top">
    <div class="wrap site-bar">
      ${brand}
      <nav class="site-links" aria-label="Primary">
        <div class="site-tools" role="group" aria-label="Tools">${links(tools)}</div>
        ${section('Downloads', downloads)}
        ${section('Guides', guides)}
        ${pageAction}
      </nav>
      ${path === '/' ? `<button class="primary" data-open="packs" aria-label="Download packs">${icon('download')}<span>Download packs</span></button>` : ''}
      <details class="site-menu" name="site-navigation">
        <summary aria-label="Menu">${icon('menu')}<span>Menu</span></summary>
        <nav class="site-panel" aria-label="Primary">
          <div><strong>Tools</strong>${links(tools)}</div>
          <div><strong>Downloads</strong>${links(downloads)}</div>
          <div><strong>Guides</strong>${links(guides)}</div>
          <div>${pageAction}${github}${sources}</div>
        </nav>
      </details>
    </div>
  </header>`
}

function footer(path) {
  return `<footer class="site-footer">
    <div class="wrap">
      <div>${brand}<a href="https://notinferred.com" class="publisher">by notinferred</a></div>
      <nav aria-label="Resources">
        <a href="/logos/">Project logos</a>
        <a href="/research/">Size study</a>
        ${sources}
        <a href="${repository}/blob/main/CONTRIBUTING.md">Contribute</a>
        ${github}
        <a href="/manifest.json">Manifest</a>
        ${path === '/' ? '<button data-open="changes">Changes</button><button data-open="changes" id="revision" title="Compare catalogs"></button>' :
          '<a href="/#changes">Changes</a>'}
      </nav>
    </div>
  </footer>`
}

export function navigation(files, read) {
  files.set('navigation.css', read('preview/navigation.css'))
  files.set('navigation.js', read('preview/navigation.js'))
  const icon = id => read('icons/interface/' + id + '.svg').toString()
    .replace('<svg ', '<svg aria-hidden="true" width="18" height="18" ')
  for (const [name, html] of files) {
    if (!name.endsWith('index.html')) continue
    const path = '/' + name.slice(0, -'index.html'.length)
    files.set(name, html.toString()
      .replace('</head>', '  <link rel="stylesheet" href="/navigation.css">\n  <script defer src="/navigation.js"></script>\n</head>')
      .replace(/<!--\s*header\s*-->/, () => header(path, icon))
      .replace(/<!--\s*footer\s*-->/, () => footer(path)))
  }
}
