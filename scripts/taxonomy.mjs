import { readFileSync } from 'node:fs'
import { iconId } from '../lib/catalog.mjs'
import { iconKey } from './packs.mjs'

const kind = new Set(['interface', 'development', 'websites'])
const validLabel = value => typeof value === 'string' && value.trim() && !/[<>]/.test(value)

export function taxonomy(gallery, data = JSON.parse(readFileSync(new URL('../taxonomy.json', import.meta.url)))) {
  if (data?.version !== 1 || !Array.isArray(data.categories) ||
      !data.keywords || typeof data.keywords !== 'object' || Array.isArray(data.keywords)) {
    throw Error('Expected a version 1 taxonomy')
  }
  const keys = new Set(gallery.map(iconKey))
  const remaining = new Set(keys)
  const ids = new Set()
  for (const { id, name, collection, icon, terms, items, sections } of data.categories) {
    if (typeof id !== 'string' || !iconId.test(id) || ids.has(id) || !kind.has(collection) ||
        !validLabel(name) || !validLabel(terms) || !keys.has('interface/' + icon)) {
      throw Error('Invalid category ' + id)
    }
    ids.add(id)
    if (!Array.isArray(items) || !items.length || new Set(items).size !== items.length) {
      throw Error('Empty category or duplicate entry in ' + id)
    }
    if (sections !== undefined) {
      if (!Array.isArray(sections) || sections.length < 2 ||
          sections.some(s => !validLabel(s?.name) || !Array.isArray(s.items) || !s.items.length) ||
          new Set(sections.map(s => s.name)).size !== sections.length ||
          JSON.stringify(sections.flatMap(s => s.items)) !== JSON.stringify(items)) {
        throw Error('Sections must partition category in order ' + id)
      }
    }
    for (const key of items) {
      if (!keys.has(key) || (collection === 'interface' && !/^(interface|ui)\//.test(key)) ||
          (collection === 'websites' && !key.startsWith('services/'))) {
        throw Error('Invalid member ' + key + ' in ' + id)
      }
      if (collection !== 'development' || !/^(interface|ui)\//.test(key)) remaining.delete(key)
    }
  }
  if (remaining.size) throw Error('Uncategorized icons ' + [...remaining].join(', '))
  if (!Array.isArray(data.related)) throw Error('Expected related icon groups')
  for (const group of data.related) {
    if (!Array.isArray(group) || group.length < 2 || new Set(group).size !== group.length ||
        group.some(key => !keys.has(key))) throw Error('Invalid related icons')
  }
  for (const [key, words] of Object.entries(data.keywords)) {
    if (!keys.has(key) || !validLabel(words)) throw Error('Invalid search terms for ' + key)
  }
  return data
}
