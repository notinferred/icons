import { zip } from './zip.mjs'
import { guide } from './guide.mjs'

// The media downloads have their own names and archives, outside the icon packs.
export function projectLogos(read, files) {
  const standard = read('identity/logos/standard.md')
  const all = new Map([['standard.md', standard]])
  const choices = []
  const projects = {
    notinferred: 'notInferred', keypaste: 'keypaste', cronradar: 'CronRadar',
    massoutage: 'MassOutage', icons: 'notinferred and Icons'
  }
  for (const [id, name] of Object.entries(projects)) {
    const bundle = new Map([['standard.md', standard]])
    const forms = id === 'icons' ? ['combined'] : ['combined', 'symbol', 'wordmark']
    for (const form of forms) {
      for (const mode of ['light', 'dark', 'black', 'white']) {
        for (const ext of ['svg', 'png']) {
          const filename = id + '-' + form + '-' + mode + '.' + ext
          const bytes = read('identity/logos/' + id + '/' + filename)
          const path = ext.toUpperCase() + '/' + filename
          files.set('identity/' + filename, bytes)
          bundle.set(path, bytes)
          all.set(id + '/' + path, bytes)
        }
      }
    }
    if (id === 'keypaste') {
      const notice = read('LICENSE')
      bundle.set('Iris-LICENSE.txt', notice)
      all.set('keypaste/Iris-LICENSE.txt', notice)
    }
    files.set('logos/' + id + '-logos.zip', zip(bundle))
    choices.push('<label><input type="radio" name="project" value="' + id + '"' + (id === 'notinferred' ? ' checked' : '') + '>' +
      '<img src="/identity/' + id + '-combined-dark.svg" alt="' + name + '" height="34"></label>')
  }

  files.set('logos/all-logos.zip', zip(all))
  files.set('logos/standard.md', standard)
  files.set('logos/logos.css', read('preview/logos.css'))
  files.set('logos/logos.js', read('preview/logos.js'))
  const page = read('preview/logos.html').toString().replace('<!-- projects -->', () => choices.join('\n'))
  files.set('logos/index.html', guide(page, standard.toString(), [], {}))
}
