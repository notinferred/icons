import { validatePath } from './drawing.mjs'

export const iconId = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/
const domain = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/

export function indexPack(pack, name, previous) {
  if (pack?.version !== 1 || pack.kind !== name || !Array.isArray(pack.icons)) {
    throw Error('Wrong pack or version')
  }
  const ids = new Set(previous?.ids)
  const sites = new Map(previous?.sites)
  for (const row of pack.icons) {
    if (!Array.isArray(row) || row.length !== 3) {
      throw Error('Invalid service record')
    }
    const [id, aliases, d] = row
    if (typeof id !== 'string' || !iconId.test(id) || ids.has(id)) throw Error('Invalid or duplicate id')
    if (!Array.isArray(aliases) || aliases.length === 0) throw Error('Missing sites for ' + id)
    validatePath(d)
    ids.add(id)
    const mark = Object.freeze({ id, d })
    for (const site of aliases) {
      if (typeof site !== 'string' || site.length > 253 || !domain.test(site) || sites.has(site)) {
        throw Error('Invalid or duplicate site for ' + id)
      }
      sites.set(site, mark)
    }
  }
  return { ids, sites }
}

async function sha256(bytes) {
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('')
}

// Supply a trusted local core and the matching extra.json descriptor from the
// same build. A lookup can neither request a pack nor pass a site to the loader.
export function createCatalog(core, extra) {
  let index = indexPack(core, 'core')
  let pending
  let installed = false
  const { bytes, sha256: expected } = extra ?? {}

  function markForSite(site) {
    if (typeof site !== 'string' || site.length > 253 || !/^[A-Za-z0-9.-]+$/.test(site)) return null
    return index.sites.get(site.toLowerCase()) ?? null
  }

  async function install(load) {
    if (!Number.isSafeInteger(bytes) || bytes <= 0 || !/^[a-f0-9]{64}$/.test(expected)) {
      throw Error('Missing local pack descriptor')
    }
    const input = await load()
    if (!(input instanceof Uint8Array) || input.byteLength !== bytes) throw Error('Wrong pack size')
    // Copy the exact slice before hashing so a reused input buffer cannot change the parsed bytes.
    const data = new Uint8Array(input)
    if (await sha256(data) !== expected) throw Error('Wrong pack digest')
    const pack = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(data))
    index = indexPack(pack, 'extra', index)
    installed = true
  }

  function installExtras(load) {
    if (installed) return Promise.resolve()
    pending ??= Promise.resolve().then(() => install(load)).finally(() => { pending = undefined })
    return pending
  }

  return Object.freeze({ markForSite, installExtras, get hasExtras() { return installed } })
}
