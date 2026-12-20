import { collect } from '../scripts/packs.mjs'
import { taxonomy } from '../scripts/taxonomy.mjs'
import { collectionItems } from './catalog.mjs'
import { loadWeights } from './weights.mjs'

// Keep the small interface pack independent. UI names that already have
// a suitable drawing link to it. Only distinct additions carry a new path.
export function collectLibrary() {
  const { gallery, packs } = collect()
  const controls = collectionItems()
  const weights = loadWeights(controls)
  const { ui, additions } = buildUi(controls, weights)
  const categories = taxonomy(gallery)
  combine(categories, controls)
  gallery.push(...additions)
  taxonomy(gallery, categories)
  return { gallery, packs: [...packs, ui], categories, controls, weights }
}

// Pinned UI packs use the same serialization with the earlier revision’s data.
export function buildUi(controls, weights) {
  const ui = { version: 1, kind: 'ui', icons: {}, solid: [], aliases: {} }
  const additions = []
  for (const i of controls.items) {
    if (i.base) {
      ui.aliases[i.id] = i.base
      continue
    }
    const solid = weights[i.id].standard
    const d = solid ?? i.drawing.d
    if (!d) throw Error('Missing UI shape ' + i.id)
    ui.icons[i.id] = d
    if (solid) ui.solid.push(i.id)
    additions.push({
      id: i.id, name: i.label, pack: 'ui', theme: i.group,
      d, ...(solid && { solid: true })
    })
  }
  return { ui, additions }
}

const existing = {
  actions: 'editing', navigation: 'navigation', status: 'status', text: 'text',
  layout: 'layout', files: 'documents', data: 'data', dev: 'programming',
  security: 'access', people: 'people', communication: 'sharing', media: 'media',
  time: 'time', devices: 'devices', business: 'commerce'
}
const topics = {
  maps: ['map', 'travel transport driving walking traffic landscape'],
  nature: ['sun', 'environment forecast climate weather flora outdoors'],
  science: ['flask', 'medical science medicine health school learning'],
  industry: ['wrench', 'workshop facilities engineering hardware maintenance'],
  home: ['house', 'furniture appliance domestic household'],
  food: ['cake', 'drink cooking restaurant ingredients meal kitchen'],
  sports: ['trophy', 'fitness exercise skiing recreation sports games'],
  animals: ['fish', 'wildlife pets creatures animals'],
  shapes: ['circle', 'geometry math comparison symbols signs'],
  editor: ['pencil', 'cad vector design drawing illustration edit shapes']
}

const keyFor = i => i.base ? 'interface/' + i.base : 'ui/' + i.id

function combine(index, { themes, items, material }) {
  const groups = new Map(index.categories.map(c => [c.id, c]))
  const names = new Map(items.map(i => [i.id, [i.id, ...i.tags]]))
  const keys = new Map(items.map(i => [i.id, keyFor(i)]))
  for (const [name, id] of Object.entries(material)) names.get(id).push(name)
  let insert = index.categories.findLastIndex(c => c.collection === 'interface') + 1
  for (const [id, [icon, terms]] of Object.entries(topics)) {
    const c = { id: 'ui-' + id, name: themes[id], collection: 'interface', icon, terms, items: [] }
    index.categories.splice(insert++, 0, c)
    groups.set(c.id, c)
  }
  for (const i of items) {
    const key = keyFor(i)
    const category = groups.get(existing[i.group] ?? 'ui-' + i.group)
    if (!category) throw Error('Unclassified UI theme ' + i.group)
    if (!category.items.includes(key)) category.items.push(key)
    const terms = [index.keywords[key], ...names.get(i.id)].filter(Boolean)
    index.keywords[key] = [...new Set(terms)].join(' ')
    if (!i.base && index.categories.some(c => c.items.includes('interface/' + i.id))) {
      index.related.push(['interface/' + i.id, key])
    }
  }
  // Add the optional UI drawings beside their core counterparts in the gallery and ZIP.
  function extend(category, additions) {
    const group = groups.get(category)
    for (const [id, names] of Object.entries(additions)) {
      const base = 'interface/' + id
      const section = group.sections.find(s => s.items.includes(base))
      const related = names.map(name => keys.get(name))
      section.items.splice(section.items.indexOf(base) + 1, 0, ...related)
      index.related.push([base, ...related])
    }
    group.items = group.sections.flatMap(s => s.items)
  }
  extend('favorites', {
    star: ['star-filled'], 'star-half': ['star-half'], heart: ['heart-filled'],
    bookmark: ['bookmark-filled', 'bookmark-add'], 'folder-star': ['person-star']
  })
  extend('network', {
    smartphone: ['sim-card', 'cell-tower', 'plane'],
    router: ['network-switch'],
    radio: ['satellite', 'satellite-dish'],
    network: ['hub', 'graph', 'add-node', 'add-port'],
    routing: ['route', 'shuffle'],
    globe: ['travel-explore']
  })
  extend('electronics', {
    led: ['lightbulb'],
    fuse: ['breaker'],
    plug: ['power-socket'],
    usb: ['usb-cable'],
    'pin-header': ['speaker', 'fan'],
    ruler: ['fit-width', 'snap-grid'],
    'rotate-cw': ['flip-horizontal'],
    microscope: ['thermometer'],
    'sine-wave': ['square-wave']
  })
  groups.get('ui-industry').items.push('interface/bricks')
  // Bird and Fish keep their Nature entries and share their existing downloads.
  const animals = groups.get('ui-animals')
  animals.sections = [
    ['Pets & farm animals', 'cat dog rabbit horse cow pig sheep'],
    ['Wildlife', 'fox bear deer elephant lion monkey hippo'],
    ['Birds', 'bird chicken duck owl penguin'],
    ['Water & wetlands', 'fish whale octopus otter turtle frog'],
    ['Small creatures', 'butterfly bee spider snail worm']
  ].map(([name, ids]) => ({ name, items: ids.split(' ').map(id => keys.get(id)) }))
  animals.items = animals.sections.flatMap(section => section.items)
  index.related.push(...animals.sections.map(section => section.items))
  for (const family of [
    'phone call phone-incoming phone-outgoing phone-missed phone-off',
    'hand hand-pointer pan fist touchscreen',
    'helping-hand hand-wash charity handshake applause sign-language',
    'shopping-cart cart-add basket shopping-bag storefront',
    'banknote money-transfer coins money-bag piggy-bank cash-register',
    'star star-filled star-half', 'heart heart-filled heart-broken', 'checkbox checkbox-checked',
    'skiing snowboarding skating', 'bicycle motorcycle cycling',
    'api-key key two-factor', 'play play-circle pause pause-circle stop stop-circle'
  ]) {
    index.related.push(family.split(' ').map(id => keys.get(id)))
  }
}
