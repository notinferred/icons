# Icons packages

[Install a package](https://icons.notinferred.com/packages/) · [Find a drawing](https://icons.notinferred.com/) · [Download archives](https://icons.notinferred.com/packages/#archives) · [Release notes](../CHANGELOG.md)

Use the install command on the package page. These previews install with npm from a versioned HTTPS tarball. Your source code imports the package by its `@notinferred` name. The install URL belongs in your dependency manifest or install command.

## Choose a package

| Import | Provides |
| --- | --- |
| [`@notinferred/icons`](https://icons.notinferred.com/packages/#web) | Typed icons, SVG strings, DOM elements and placeholder replacement |
| [`@notinferred/icons-react`](https://icons.notinferred.com/packages/#react) | React components, refs and context |
| [`@notinferred/icons-preact`](https://icons.notinferred.com/packages/#preact) | Preact components, refs and context |
| [`@notinferred/icons-react-native`](https://icons.notinferred.com/packages/#react-native) | Native components using `react-native-svg` |
| [`@notinferred/icons-vue`](https://icons.notinferred.com/packages/#vue) | Vue 3 components and injectable defaults |
| [`@notinferred/icons-angular`](https://icons.notinferred.com/packages/#angular) | Standalone `<ni-icon>` component and typed data |
| [`@notinferred/icons-solid`](https://icons.notinferred.com/packages/#solid) | Solid 1 client and server components |
| [`@notinferred/icons-solid2`](https://icons.notinferred.com/packages/#solid2) | Solid 2 components for `@solidjs/web` |
| [`@notinferred/icons-svelte`](https://icons.notinferred.com/packages/#svelte) | Svelte 5 components with a bindable SVG ref |
| [`@notinferred/icons-astro`](https://icons.notinferred.com/packages/#astro) | Astro components with no client script |
| [`@notinferred/icons-hono`](https://icons.notinferred.com/packages/#hono) | Hono JSX server components |
| [`@notinferred/icons-data`](https://icons.notinferred.com/packages/#data) | Paths, marks, website lookup, motion parts and SVG rendering |
| [`@notinferred/icons-static`](https://icons.notinferred.com/packages/#static) | SVG assets, strings, a sprite, CSS and three font formats |
| [`@notinferred/icons-lab`](https://icons.notinferred.com/packages/#lab) | Experimental paths, versioned separately |
| [`@notinferred/icons-helpers`](https://icons.notinferred.com/packages/#helpers) | Canonical drawing parser, serializer, path and name helpers |
| [`@notinferred/icons-build`](https://icons.notinferred.com/packages/#build) | Folder compiler and `icons-build` command |
| [`@notinferred/icons-rollup`](https://icons.notinferred.com/packages/#rollup) | A Rollup plugin for explicit `.svg?icon` imports |

## Import paths

Use named imports for the common controls. A single-file default import also works with bundlers that eagerly open every file in an index. Svelte and Astro use their respective compilers. Angular uses a shared renderer. Lab exports data you can pass to the renderer of your choice.

```js
import { Key, KeyIcon, toSvg } from '@notinferred/icons'
import Skiing from '@notinferred/icons/ui/skiing'
import Bridge from '@notinferred/icons/ui/bridge'

console.log(Key === KeyIcon)
const icon = toSvg(Bridge, { size: 16, title: 'Bridge' })
const sport = toSvg(Skiing, { size: 24, color: 'navy' })
```

The `0.1.0-next.1` core index has 512 controls. Local builds include the networking and electronics additions listed in the [changelog](../CHANGELOG.md). The separate `/ui` entry has 963 compatible names for 597 additional controls and 366 links to core modules. Importing `/ui/key` returns the same object or component as `/icons/key`. Material lookup names are in `/ui/material.json`. A standard UI drawing can be a stroked path or an expanded silhouette with transparent cutouts. Use the rendering helpers to preserve that distinction.

```js
import { isIconName, loadIcon } from '@notinferred/icons-react/ui/dynamic'

export async function selectControl(name) {
  if (isIconName(name)) return loadIcon(name)
}
```

The dynamic entry is a finite table of imports that bundlers can split. The root `/dynamic` table covers the core set. Only import a table if the drawing is chosen at runtime.

## Marks and app size

```tsx
import { Icon } from '@notinferred/icons-react'
import CronRadar from '@notinferred/icons-data/tools/cronradar'
import GitHub from '@notinferred/icons-data/services/github'

export function Accounts() {
  return (
    <div>
      <Icon icon={CronRadar} size={20} title="CronRadar" />
      <Icon icon={GitHub} size={20} title="GitHub" />
    </div>
  )
}
```

A tool is addressed by ID. A website can have several exact hostnames. `@notinferred/icons-data/hosts` maps a hostname to an ID without loading artwork. `/sites` includes the complete lookup table and every website drawing. For a smaller starting bundle, use `/catalog` with the [core and extra packs](../README.md#keep-lookups-local). All lookups are local. The host application controls any download.

## Size, color and accessibility

The default size is 24. A numeric width through 18 px selects compact artwork when available. For `1em` or percentage sizing, set `opticalSize` to the layout width in pixels. A centerline uses `strokeWidth` in 24-unit coordinates. `absoluteStrokeWidth` keeps a requested pixel weight at a numeric width. `nonScalingStroke` applies the SVG vector effect. See the [measured grid](https://icons.notinferred.com/grid/) before increasing weight on small controls.

Marks use filled paths. `monochrome` suppresses a separate accent. Controls inherit the surrounding color. On a native surface, supply an explicit `color`. Use `title` or the platform accessibility label for meaningful standalone artwork. Give a button an accessible action name and leave its repeated icon decorative.

## Static assets

The static package contains `icons/`, `ui/`, `services/`, `tools/` and `small/` SVG files. `ui/regular/`, `ui/bold/` and `ui/editable/` provide alternate formats. The core symbol sprite is `sprite.svg`. For CSS, serve the `font/` directory together and load `font/icons.css`.

```html
<button type="button">
  <i class="ni ni-key" aria-hidden="true"></i>
  Unlock
</button>
```

The font contains only core controls in their standard form. For optical variants and individual stroke weights use SVG. The [codepoint table](font/codepoints.json) is stable across additions.

## Custom drawings

Use the [canonical Key SVG](https://icons.notinferred.com/icons/interface/key.svg) as a format example. Put your own canonical 24-unit controls in `drawings/`. The builder checks all inputs before writing a new output directory.

```sh
npx icons-build ./drawings
npx icons-build ./drawings ./generated
```

Use the helper package’s `fromSvg` to read a drawing from a string. The Rollup plugin handles a deliberate `import sketch from './sketch.svg?icon'` and leaves normal SVG imports alone. Add `@notinferred/icons-rollup/client` to your TypeScript `types` list for the ambient declaration. Pass `pack` and any explicit `accents` to the builder or plugin for brand artwork. Compact variants and mixed weights are described in the [format notes](../collections/README.md).

## Build and test

Use Node 24 with npm, [uv](https://docs.astral.sh/uv/) and Python 3.11–3.14 for the full package checks. The compiler and consumer fixtures use separate lockfiles. The first setup downloads tools. No framework or compiler is needed to build the gallery.

```sh
npm run setup:packages
npm run build:packages
npm run check:packages
```

The builder writes packages into `.artifacts/packages/`. It runs `npm pack` and verifies the archive members and integrity. `.artifacts/downloads/` contains the installable tarballs, SHA-256 checksums, a manifest and ZIPs for the core controls, font and main packages.

The tests install the packed files in temporary projects and compare the installed bytes. They check TypeScript, rendering, alternate names, dynamic loading, bundling, the SVG utilities and the native Metro builds. React Native's SVG output is checked through its web renderer. Use a simulator or device for platform-specific visual changes.

With Playwright and its Chromium and WebKit browsers installed, run `npm run check:font` after building. `PLAYWRIGHT` can point to a local Playwright module. `CHROMIUM_BIN` and `WEBKIT_BIN` can select the executables. The test loads every glyph in all three formats at ten sizes and compares the contours against the standard SVG at 384 px.

Use `npm run check:packages -- --browsers` to include real browser tests. They resize the same component across the 18 px boundary in React, Preact 10 and 11, Vue, Solid 1 and Solid 2. The checks verify the accessible label, SVG namespace, width and path on each update.

See [Releasing](../RELEASING.md) for checks on hosted archives.
