const definitions = {
  react: ['react', 'SVGProps<SVGSVGElement>', 'ForwardRefExoticComponent<P & RefAttributes<SVGSVGElement>>',
    'SVGProps, ForwardRefExoticComponent, RefAttributes, Context'],
  'react-native': ['react', 'SvgProps', 'ForwardRefExoticComponent<P & RefAttributes<Svg>>',
    'ForwardRefExoticComponent, RefAttributes, Context', "import type { Svg, SvgProps } from 'react-native-svg'"],
  preact: ['preact', "JSX.IntrinsicElements['svg']", 'FunctionComponent<P>', 'JSX, FunctionComponent, Context'],
  vue: ['vue', 'SVGAttributes', 'DefineComponent<P>', 'SVGAttributes, DefineComponent, InjectionKey'],
  solid: ['solid-js', "JSX.IntrinsicElements['svg']", '(props: P) => JSX.Element', 'JSX'],
  solid2: ['@solidjs/web', "JSX.IntrinsicElements['svg']", '(props: P) => JSX.Element', 'JSX'],
  hono: ['hono/jsx', "JSX.IntrinsicElements extends { svg: infer S } ? S : JSX.IntrinsicElements['span']", 'FC<P>', 'JSX, FC'],
  astro: ['astro/types', "HTMLAttributes<'svg'>", '(props: P) => unknown', 'HTMLAttributes'],
  svelte: ['svelte', 'SVGAttributes<SVGSVGElement> & { ref?: SVGSVGElement; children?: Snippet }',
    "Component<P, {}, 'ref'>", 'Component, Snippet', "import type { SVGAttributes } from 'svelte/elements'"]
}

export function declarations(id) {
  const [module, native, component, imports, extra = ''] = definitions[id]
  const context = id === 'vue' ? 'InjectionKey' : imports.includes('Context') ? 'Context' : ''
  const factory = !['svelte', 'astro'].includes(id)
  const props = id === 'react-native' ? ' & { accessibilityLabel?: string }' : ''
  return [
    "import type { IconData, Appearance } from './types.js'",
    extra,
    `import type { ${imports} } from '${module}'`,
    `export type IconProps = Omit<${native}, keyof Appearance> & Appearance${props}`,
    `export type IconComponent<P extends IconProps = IconProps> = ${component}`,
    'export const Icon: IconComponent<IconProps & { icon: IconData }>',
    context && `export const IconContext: ${context}<Appearance>`,
    factory && 'export function createIcon(icon: IconData, name?: string): IconComponent'
  ].filter(Boolean).join('\n') + '\n'
}
