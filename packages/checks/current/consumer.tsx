/// <reference types="@notinferred/icons-rollup/client" />
import { compileIcons } from '@notinferred/icons-build'
import { canonicalSvg, fromSvg } from '@notinferred/icons-helpers'
import icons from '@notinferred/icons-rollup'
import custom from './local.svg?icon'
import { createRef } from 'react'
import { h } from 'preact'
import { h as vue } from 'vue'
import type { ComponentProps } from 'svelte'
import { createElement, createIcons, Key, Keyboard, toSvg, type IconData } from '@notinferred/icons'
import { CronRadar, BullMQ, NodeCron } from '@notinferred/icons-data/tools'
import Site from '@notinferred/icons-data/services/github'
import { markForSite } from '@notinferred/icons-data/sites'
import Skiing from '@notinferred/icons-react/ui/skiing'
import { Bridge, Key as UIKey } from '@notinferred/icons-react/ui'
import { loadIcon as loadUI } from '@notinferred/icons-data/ui/dynamic'
import { iconId, indexPack, createCatalog } from '@notinferred/icons-data/catalog'
import { layeredSvg } from '@notinferred/icons-data/motion'
import { Key as ReactKey, Icon, IconContext } from '@notinferred/icons-react'
import Alias from '@notinferred/icons-react/icons/key-round'
import { loadIcon, isIconName } from '@notinferred/icons-react/dynamic'
import { Key as NativeKey } from '@notinferred/icons-react-native'
import { Key as PreactKey } from '@notinferred/icons-preact'
import { Key as VueKey } from '@notinferred/icons-vue'
import { Keyboard as SolidKeyboard } from '@notinferred/icons-solid2'
import { Key as HonoKey } from '@notinferred/icons-hono'
import { Icon as SvelteIcon } from '@notinferred/icons-svelte'
import AstroKey from '@notinferred/icons-astro/icons/key'
import { Key as AngularKey, Icon as AngularIcon } from '@notinferred/icons-angular'
import { ScanCheck } from '@notinferred/icons-lab'
import { Key as RawKey } from '@notinferred/icons-static'

const plugin = icons({ pack: 'interface' })
const project: IconData = fromSvg('project', canonicalSvg(custom))
const built = await compileIcons('input')
const drawings: Record<string, IconData> = { Key, Keyboard, Site, ScanCheck, CronRadar, NodeCron, BullMQ }
createIcons({ icons: drawings, size: 16, root: document.body })
const example: SVGSVGElement = createElement(CronRadar, { monochrome: true })
const root = <IconContext.Provider value={{ size: 16 }}>
  <Skiing size={18} />
  <Bridge strokeWidth={1.6} />
  <UIKey title="Key" />
  <ReactKey ref={createRef<SVGSVGElement>()} className="example" />
  <Alias color="navy" title="Key" nonScalingStroke />
  <Icon icon={ScanCheck} opticalSize={16} />
  <Icon icon={CronRadar} monochrome />
</IconContext.Provider>
const compact = <NativeKey size={16} color="blue" accessibilityLabel="Key" />
const site: IconData | null = markForSite('example.org')
const panel = vue(VueKey, { title: 'Key', size: 16 })
const mini = h(PreactKey, { size: 16, title: 'Key' })
const svelte: ComponentProps<typeof SvelteIcon> = { icon: CronRadar, size: 22 }
const astro = AstroKey({ size: '1em', opticalSize: 18 })
const jsx = HonoKey({ size: 18 })
const control = SolidKeyboard({ title: 'Keyboard', size: 16, color: 'blue' })
const angular: AngularIcon['icon'] = AngularKey
const lines: string[] = [RawKey, toSvg(Key), layeredSvg(Keyboard)]
const uiIcon: IconData = await loadUI('skiing')
iconId.test(uiIcon.id)
indexPack({ version: 1, kind: 'core', icons: [] }, 'core')
// @ts-expect-error No unknown UI icon names.
loadUI('missing-icon')
const local = createCatalog({ version: 1, kind: 'core', icons: [] })
const name: string = 'key'
if (isIconName(name)) {
  const Dynamic = await loadIcon(name)
  const rendered = <Dynamic size={18} />
}
// @ts-expect-error Invalid names must fail at compile time.
loadIcon('not-an-icon')
// @ts-expect-error The generic renderer requires data.
const wrong = <Icon />
// @ts-expect-error The renderer expects an icon, never a raw SVG string.
const invalid = <Icon icon={RawKey} />
