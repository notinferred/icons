// Show the part name in the gallery and the drawing grid without changing its public ID.
export const controlTitles = {
  'capacitor-polarized': 'Polarized capacitor', led: 'LED', 'op-amp': 'Op amp',
  'transistor-npn': 'NPN transistor', 'transistor-pnp': 'PNP transistor',
  'mosfet-n': 'N-channel MOSFET', 'mosfet-p': 'P-channel MOSFET', 'ac-source': 'AC source',
  'switch-open': 'Open switch', 'switch-closed': 'Closed switch',
  'logic-buffer': 'Buffer gate', 'logic-not': 'NOT gate', 'logic-and': 'AND gate', 'logic-nand': 'NAND gate',
  'logic-or': 'OR gate', 'logic-nor': 'NOR gate', 'logic-xor': 'XOR gate', 'logic-xnor': 'XNOR gate',
  'flip-flop': 'Flip-flop', 'chip-read': 'Read chip', 'chip-write': 'Write chip',
  pcb: 'PCB', 'pcb-airwire': 'PCB airwire', 'pcb-trace': 'PCB trace', 'pcb-pad': 'PCB pad',
  'pcb-via': 'PCB via', 'pcb-footprint': 'PCB footprint', 'pcb-keepout': 'PCB keepout'
}

export const clean = s => s.toLowerCase().trim().replace(/\s+/g, ' ')

const controlTitle = i => i.pack === 'interface' ? controlTitles[i.id]?.toLowerCase() : undefined
const words = alias => alias.replaceAll('-', ' ')

export function searchText(i, terms = '') {
  const aliases = i.sites ?? i.aliases ?? []
  return clean([i.id, i.name, ...aliases, terms, ...(i.aliases ?? []).map(words), controlTitle(i)].join(' '))
}

const titleMatch = -2

export function searchRank(i, q) {
  const name = i.name.toLowerCase()
  if (i.id === q || name === q || (i.sites ?? i.aliases ?? []).includes(q)) return -4
  // An exact phrase such as “or gate” also occurs inside “nor gate”.
  if (i.aliases?.some(alias => words(alias) === q)) return -3
  const title = controlTitle(i)
  if (title === q || title?.startsWith(q + ' ')) return titleMatch
  return name.startsWith(q) || i.id.startsWith(q) ? -1 : i.search.includes(q) ? 0 : 1
}

// Keep the best named result visible even when an earlier section has a partial match.
export function searchSections(sections, key, rank) {
  if (!sections || rank > titleMatch) return sections
  const first = sections.find(section => section.items.includes(key))
  return first ? [first, ...sections.filter(section => section !== first)] : sections
}
