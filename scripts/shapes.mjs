// The public index refers to drawings. SVGs and the runtime packs stay flat.
import { inkBounds, segments } from './geometry.mjs'
import { shapeRules } from './shape-rules.mjs'

const key = id => id.startsWith('ui/') ? id : 'interface/' + id
const ids = names => names.split(' ').filter(Boolean)
const encode = ops => ops.map(([op, ...values]) => op + values.join(' ')).join('')
const positions = {
  inside: (x, y) => Math.abs(x - 12) <= 4 && Math.abs(y - 12) <= 4,
  'lower-right': (x, y) => x > 15 && y > 15,
  'upper-left': (x, y) => x < 9 && y < 9,
  'upper-right': (x, y) => x > 15 && y < 9,
  right: (x, y) => x > 15 && Math.abs(y - 12) <= 3
}
const equal = (a, b) => a?.length === b.length && b.every((v, i) => a[i] === v)

function match(path, shape) {
  return path.findIndex((op, i) => equal(op, shape[0]) &&
    shape.every((command, j) => equal(path[i + j], command)))
}

// Check the actual ink of a complete symbol. In particular a tall head and
// the tail of a tick have different anchor points but must use the same slot.
export function placement(path, [x, y], tolerance = 1) {
  const [l, t, r, b] = inkBounds(path, 0)
  return Math.abs((l + r) / 2 - x) <= tolerance && Math.abs((t + b) / 2 - y) <= tolerance
}

export function shapeIndex({ gallery, controls }, declare = shapeRules) {
  const parts = {}, icons = {}, layers = {}, slots = {}
  const positionsByFamily = new Map()
  const sources = new Map()
  const drawings = new Map(controls.items.filter(i => !i.base).map(i => [i.id, i.drawing]))
  for (const item of gallery) {
    if (!['interface', 'ui'].includes(item.pack)) continue
    const id = item.pack + '/' + item.id
    icons[id] = {}
    const drawing = item.pack === 'ui' && drawings.get(item.id)
    // Expanded UI silhouettes retain their original construction in the editable source.
    const d = drawing ? drawing.d : item.d
    sources.set(id, { ops: d && segments(d), small: item.small && segments(item.small),
      badge: drawing?.b && segments(drawing.b), fill: drawing?.df && segments(drawing.df),
      transform: drawing?.m, solid: item.solid })
  }
  function get(id) {
    const item = sources.get(key(id))
    if (!item) throw Error('Unknown interface drawing ' + id)
    return item
  }
  function variants(base, names) {
    get(base)
    for (const id of ids(names)) {
      get(id)
      const record = icons[key(id)]
      if (record.variantOf) throw Error('Second variant parent for ' + id)
      record.variantOf = key(base)
    }
  }
  function layer(id, name, path, small = false, fill = false) {
    if (!path || get(id).transform) return
    const drawing = layers[key(id)] ??= {}
    const field = small ? 'compact' : 'standard'
    const fields = drawing[field] ??= {}
    fields[name] = encode(path)
    if (fill) drawing.filled = name
  }
  function part(name, source, members, begin = 0, end) {
    if (parts[name]) throw Error('Duplicate part ' + name)
    const model = get(source)
    const outline = model.ops?.slice(begin, end)
    if (!outline || outline.length < 2 || outline[0][0] !== 'M' || model.transform) {
      throw Error('Invalid part ' + name + ' in ' + source)
    }
    const compact = model.small?.slice(begin, end)
    parts[name] = { source: key(source), range: [begin, end ?? null] }
    layer(source, name, outline)
    layer(source, name, compact, true)
    for (const id of ids(members)) {
      const target = get(id)
      if (target.transform || !target.ops || match(target.ops, outline) < 0) {
        throw Error(id + ' must reuse ' + name + ' from ' + source)
      }
      const drawing = icons[key(id)]
      const inherits = drawing.inherits ??= []
      inherits.push(name)
      layer(id, name, outline)
      if (target.small) {
        const small = compact ?? outline
        if (match(target.small, small) < 0) throw Error(id + ' needs the compact ' + name)
        layer(id, name, small, true)
      }
    }
  }
  function slot(name, host, anchor, position, members, reason) {
    if (slots[name]) throw Error('Duplicate placement group ' + name)
    if (!Object.hasOwn(positions, position) || !positions[position](...anchor)) {
      throw Error('Invalid placement of ' + name)
    }
    if (position !== 'inside' && !reason) throw Error('Explain placement of ' + name)
    get(host)
    slots[name] = { host: key(host), position, anchor, reason }
    for (const [id, [symbol, start, end, attachment]] of Object.entries(members)) {
      const target = get(id)
      get(symbol)
      const drawing = icons[key(id)]
      if (drawing.modifier || target.transform || drawing.variantOf !== key(host)) {
        throw Error('Check modifier of ' + id)
      }
      const family = ['plus', 'minus', 'check', 'x'].includes(symbol) ? 'actions' :
        ['heart', 'star'].includes(symbol) ? 'favorites' : null
      if (family) {
        const group = host + '/' + family
        const prior = positionsByFamily.get(group)
        const placement = JSON.stringify([position, anchor])
        // The older Bookmark add is the one documented mismatch in this group.
        if (prior && prior !== placement && id !== 'ui/bookmark-add') {
          throw Error('Inconsistent placement in ' + group)
        }
        if (id !== 'ui/bookmark-add') positionsByFamily.set(group, placement)
      }
      const separate = start === 'badge' || start === 'fill'
      if (!separate && !Number.isInteger(start)) throw Error('Missing modifier range for ' + id)
      if (attachment && !drawing.inherits?.includes(attachment)) {
        throw Error('Missing registered attachment for ' + id)
      }
      drawing.modifier = { symbol: key(symbol), slot: name, start, end, attachment }
      for (const [field, ops] of [['standard', separate ? target[start] : target.ops], ['compact', target.small]]) {
        if (field === 'compact' && !ops) continue
        const path = ops?.slice(separate ? 0 : start, end)
        if (!path?.length || path[0][0] !== 'M') throw Error('Missing modifier of ' + id)
        const d = encode(path)
        if (attachment) {
          // An asymmetric attachment can sit off centre only at its exact registered geometry.
          const [l, t, r, b] = inkBounds(d, 0)
          if (!reason || !positions[position]((l + r) / 2, (t + b) / 2) ||
              d !== layers[key(id)]?.[field]?.[attachment]) throw Error('Invalid attachment of ' + id)
        } else if (!placement(d, anchor)) {
          throw Error(id + ' ' + field + ' modifier moved out of ' + name)
        }
        layer(id, symbol, path, field === 'compact', start === 'fill')
      }
    }
  }
  declare({ variants, part, slot })
  for (const id of Object.keys(icons)) {
    const pair = id.match(/^(.+)-(plus|minus|check|x|heart|star|add|key|keyhole|lock|search|clock)$/)
    const base = pair && (icons[pair[1]] || icons[pair[1].replace('ui/', 'interface/')])
    // Doubled ticks and arithmetic signs are indivisible. API key is a key with framing.
    if (base && !icons[id].modifier && !['interface/check-check', 'ui/plus-minus', 'ui/api-key'].includes(id)) {
      throw Error('Declare a placement family for ' + id)
    }
    const seen = new Set()
    for (let ancestor = id; ancestor; ancestor = icons[ancestor].variantOf) {
      if (seen.has(ancestor)) throw Error('Variant cycle at ' + id)
      seen.add(ancestor)
    }
  }
  return { index: { version: 1, icons, parts, slots }, layers }
}
