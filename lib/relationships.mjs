// Similar topics and physical reuse answer different questions. Only explicit
// edges are reversible here. A variant doesn't automatically inherit its parent.
export function relationships({ icons, parts, slots }) {
  const entries = new Map(Object.keys(icons).map(key => [key, {
    parents: [], variants: [], sources: [], provides: [], usedBy: [], accepts: []
  }]))
  for (const [name, part] of Object.entries(parts)) {
    entries.get(part.source).provides.push(name)
  }
  for (const [key, { variantOf, inherits, modifier }] of Object.entries(icons)) {
    const record = entries.get(key)
    if (variantOf) entries.get(variantOf).variants.push(key)
    for (let base = variantOf; base; base = icons[base].variantOf) record.parents.push(base)
    for (const name of inherits ?? []) {
      const { source } = parts[name]
      record.sources.push({ name, source })
      const { usedBy } = entries.get(source)
      if (!usedBy.includes(key)) usedBy.push(key)
    }
    if (modifier) {
      const { host, position, reason } = slots[modifier.slot]
      record.attachment = { host, position, reason, symbol: modifier.symbol }
      entries.get(modifier.symbol).accepts.push(key)
    }
  }
  return entries
}
