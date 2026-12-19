import { repo, origin, installCommand } from './catalog.mjs'
import { example } from './examples.mjs'

export const notes = {
  helpers: 'Supply a canonical 24-unit SVG string as svgText. Use fromSvg to parse the path and canonicalSvg to serialize it again. The parser expects the exact export format of the library.',
  build: 'Run npx icons-build ./drawings to validate a folder. Add ./generated as a second argument to write a new ESM directory with typed individual files. The input folder must contain canonical SVGs.',
  rollup: 'Add icons() to your Rollup plugins. Import ./sample.svg?icon to use the file as typed data. Ordinary SVG imports keep their usual behavior. TypeScript users can add @notinferred/icons-rollup/client to compilerOptions.types.',
  web: 'Pass the document, a shadow root or a subtree to createIcons({ icons: { Key }, root }) to replace matching data-icon placeholders. Unknown names stay in place. Use toSvg for HTML on the server.',
  react: 'Forward a ref to the SVG or provide appearance defaults with IconContext.Provider. Use the Icon component for data from Lab or the website and tool collections.',
  'react-native': 'Use the Svg and Path implementation from react-native-svg. Pass an explicit color when the native surface has no inherited ink. Refs target the native Svg.',
  preact: 'Use Preact JSX. Supply defaults with IconContext.Provider or pass a ref to the SVG.',
  solid: 'Use this adapter with Solid 1. The browser export stays reactive. Server rendering uses the server entry point.',
  solid2: 'Use this adapter with Solid 2 and @solidjs/web. Match the two peer versions. The browser and server exports use the corresponding renderer.',
  vue: 'Use a local component in a single-file component. Pass props individually or provide appearance defaults with provide(IconContext, options).',
  angular: 'Register the standalone Icon component in imports and pass a drawing through its icon input. The package contains partial-Ivy declarations for the Angular linker.',
  svelte: 'Use a Svelte-aware bundler. You can bind the ref prop to the rendered SVG. Import one drawing directly to keep development compilation small.',
  astro: 'Import the component in the frontmatter of an Astro page. The generated HTML is ordinary inline SVG. No hydration directive is needed.',
  hono: 'Render the component with Hono JSX. A title supplies an accessible name. A decorative SVG stays hidden from assistive technology.',
  data: 'Controls live at the root. Import a mark directly from /services/github or /tools/cronradar. The optional /sites entry includes the complete local lookup table. Nothing here requests a favicon.',
  static: 'The icons directory holds standard control SVGs. Additional files live in small, services and tools. Use the sprite for many repeated controls or import font/icons.css for a CSS-only site.',
  lab: 'Experimental paths have an independent version and may change between previews. Pass a drawing to Icon in any component adapter, or use the JavaScript renderer shown here.'
}

export function guide(pkg, all) {
  const lang = { helpers: 'js', build: 'js', rollup: 'js', astro: 'astro', vue: 'vue', svelte: 'svelte', angular: 'ts', web: 'js', static: 'js', data: 'js', lab: 'js' }[pkg.id] ?? 'tsx'
  const base = all.find(p => p.id === 'web')
  const install = installCommand(pkg) + (pkg.id === 'lab' ? ' ' + installCommand(base).slice(12) : '')
  return { name: pkg.name, install, lang, code: example(pkg), note: notes[pkg.id] }
}

export function readme(pkg, all) {
  const { name, install, lang, code, note } = guide(pkg, all)
  const peers = Object.entries(pkg.peers).map(([name, v]) => '`' + name + '@' + v + '`').join(', ')
  const links = `[Gallery](${origin}/) · [Packages](${origin}/packages/#${pkg.id}) · [Source](${repo}) · [License](${repo}/blob/main/LICENSE)`
  const text = [
    `# ${name}`, links, `${pkg.description}. Part of **Icons** by notinferred.`,
    '## Install',
    `Preview ${pkg.version} is available as an npm tarball from the project site. Install it with the URL below.`,
    peers && 'Peer requirements include ' + peers + '.',
    '```sh\n' + install + '\n```', '## Use', '```' + lang + '\n' + code + '\n```', note,
    ...(pkg.tooling ? [
      '## Input files',
      'Start with a [canonical Key drawing](' + origin + '/icons/interface/key.svg) as `sample.svg`. The default input is a single interface path on the 24-unit grid. Provide the matching pack for a filled mark. Raw SVG documents from other editors need to be redrawn or normalized first.',
      pkg.id === 'build' && 'Use `compileIcons(source, options)` to receive modules in memory or `buildIcons(source, destination, options)` to write them. You can pass a directory of compact drawings in `options.small`.',
      pkg.id === 'helpers' && 'Use `iconName(id)` for the exported name, `drawingAtSize(icon, width)` for the path, and `iconModule(icon)` for a typed-data-compatible ESM default export.'
    ] : [
    '## Imports',
    pkg.id === 'lab'
      ? 'The first four paths are `CalendarPause`, `CloudPause`, `FolderClock` and `ScanCheck`.'
      : 'Use a named import such as `Key` or `KeyIcon`, or the default export from `' + name + '/icons/key`. Aliases share their canonical drawing. For run-time names, import `isIconName` and `loadIcon` from `' + name + '/dynamic`.',
    pkg.id !== 'lab' && 'The separate `' + name + '/ui` collection provides additional controls and compatible names. For example, `' + name + '/ui/skiing` has a default export and `' + name + '/ui/key` reuses the main Key. The `/ui/dynamic` and `/ui/material.json` paths provide on-demand imports and Material names.',
    pkg.id === 'static' && 'Find the alternate control files under `ui/regular/`, `ui/bold/` and `ui/editable/`. Use `ui/skiing.svg` for the default weight.',
    pkg.id === 'static' ? '```html\n<svg aria-hidden="true" width="24" height="24"><use href="/sprite.svg#key"></use></svg>\n<i class="ni ni-key" aria-hidden="true"></i>\n```\n\nCopy the sprite to your public directory or adjust the URL. For the font example import `' + name + '/font/icons.css` and keep the font files alongside it.' :
      'Controls use a 24-unit view box and a 1.6-unit pen. Numeric sizes through 18 px select compact artwork when available. For a CSS length such as `1em` pass `opticalSize` in layout pixels. Controls inherit `currentColor`. A website or tool mark keeps its filled silhouette.',
    (pkg.component || ['angular', 'web'].includes(pkg.id)) && 'For a website or tool, install [the data package](' + origin + '/packages/#data) and pass a drawing to the renderer.',
    'A control with only an icon needs an accessible action name. Keep repeated decorative artwork hidden from assistive technology.',
    ]),
    '## Contributing',
    `Read the [drawing rules](${origin}/principles/) and [contribution guide](${repo}/blob/main/CONTRIBUTING.md).`,
    'Original code and artwork use AGPL-3.0-only. Names and marks belong to their owners. See [sources and notices](' + repo + '/blob/main/SOURCES.md).'
  ]
  return text.filter(Boolean).join('\n\n') + '\n'
}
