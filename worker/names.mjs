const wellFormed = /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]{0,61}[a-z0-9]$/

export function isDomain(text) {
  return wellFormed.test(text)
}

export function readSuffixes(text) {
  const [registries, platforms] = text.split('===BEGIN PRIVATE DOMAINS===')
  if (!platforms) throw Error('The Public Suffix List has no private section')
  const rules = section => section.split('\n').map(line => line.split(/\s/)[0]).filter(rule => rule && !rule.startsWith('//'))
  return { registries: rules(registries), platforms: rules(platforms) }
}

// The registered domain of a hostname, or null for a suffix, an unlisted top level
// and a name a platform hands out, such as someone.github.io.
export function domainFinder({ registries, platforms }) {
  const registry = new Set(registries)
  const platform = new Set(platforms)
  const covers = (rules, name) => rules.has(name) || rules.has('*.' + name)

  return host => {
    const labels = host.split('.')
    const tails = labels.map((_, n) => labels.slice(n).join('.'))
    const top = tails.at(-1)
    if (top === 'arpa' || top === 'onion' || !covers(registry, top)) return null
    if (tails.slice(1).some(tail => covers(platform, tail))) return null

    const exception = tails.findIndex(tail => registry.has('!' + tail))
    const suffix = exception >= 0 ? exception + 1 : tails.findIndex((tail, n) =>
      registry.has(tail) || (n + 1 < tails.length && registry.has('*.' + tails[n + 1])))
    return tails[(suffix < 0 ? tails.length - 1 : suffix) - 1] ?? null
  }
}
