export type SitePack = {
  version: 1
  kind: 'core' | 'extra'
  icons: [id: string, hosts: string[], d: string][]
}
export const iconId: RegExp
export type SiteIndex = {
  ids: Set<string>
  sites: Map<string, Readonly<{ id: string; d: string }>>
}
export function indexPack(pack: SitePack, name: SitePack['kind'], previous?: SiteIndex): SiteIndex
export interface SiteCatalog {
  markForSite(site: string): Readonly<{ id: string; d: string }> | null
  installExtras(load: () => Uint8Array | Promise<Uint8Array>): Promise<void>
  readonly hasExtras: boolean
}
export function createCatalog(core: SitePack, extra?: { bytes: number; sha256: string }): SiteCatalog
