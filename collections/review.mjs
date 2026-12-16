import previous from './previous.json' with { type: 'json' }
import { collectionItems, source } from './catalog.mjs'

// Only the comparison page needs the input centerlines. The main search
// index and the existing interface pack do not carry this data.
const topics = {
  hands: 'hand hand-pointer pan fist helping-hand handshake sign-language applause hand-wash charity touchscreen thumbs-up thumbs-down',
  phones: 'phone call phone-incoming phone-outgoing phone-missed phone-off voicemail mobile tablet',
  money: 'banknote bank cash-register cheque charity coins credit-card discount donate invoice money-bag money-transfer piggy-bank profit receipt vault wallet',
  shopping: 'basket shopping-cart shopping-bag cart-add delete box'
}
export function reviewData(collection = collectionItems()) {
  const items = [...collection.all.values()].map(({ id, label, group, tags, stroke, standard, note, base, equivalent }) => {
    const changed = !!standard && !equivalent &&
      Object.keys({ ...stroke, ...standard }).some(field => field !== 'small' && String(stroke[field]) !== String(standard[field]))
    const related = Object.keys(topics).filter(key => topics[key].split(' ').includes(id))
    const prior = base && previous[base]
    return { id, label, group, tags: [...tags, ...related], stroke, standard, note, base, changed, prior }
  })
  return { version: source.version, themes: source.themes, items, material: collection.material }
}

// Stable, source-name keyed report. "Cleaned" means a geometry encoding
// repair with no visible change. It belongs in Added on the comparison page.
export function coverageCsv({ items, material }) {
  const names = new Map(items.map(i => [i.id, []]))
  for (const [name, id] of Object.entries(material)) names.get(id).push(name)
  const rows = [['source_id', 'theme', 'selection', 'library_key', 'visible_difference', 'material_names', 'comparison']]
  for (const i of items) {
    const status = i.prior ? 'updated' : i.base ? 'kept' : i.changed ? 'refined' : i.standard ? 'cleaned' : 'added'
    const key = i.base ? 'interface/' + i.base : 'ui/' + i.id
    rows.push([i.id, i.group, status, key, i.changed ? 'yes' : 'no', names.get(i.id).join(' '),
      'https://icons.notinferred.com/ui/#' + i.id])
  }
  return rows.map(row => row.map(field => {
    if (!/^(?:[A-Za-z][A-Za-z0-9._:/# -]*)?$/.test(field)) throw Error('Unexpected report field')
    return field
  }).join(',')).join('\r\n') + '\r\n'
}
