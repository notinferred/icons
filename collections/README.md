# UI drawings

These [additional controls](https://icons.notinferred.com/#interface) use the same 24-unit grid as the core library. The UI drawings incorporate artwork and Material lookup names from UI Awesome 2.0.0, distributed with permission under AGPL-3.0-only.

The Animals category also includes original drawings. Bird and Fish appear in both Animals and Nature with the same IDs.

## Using the files

- **Standard** uses 1.6-unit rounded strokes. A drawing with solid details or transparent cutouts uses one expanded path. Each SVG inherits `currentColor`.
- **Regular** and **Bold** use filled outlines expanded from the same centreline at 1.5 and 2 units. Use nonzero winding and no stroke.
- **Editable** keeps the 1.6-unit centrelines, fills and cutouts. Use a separate image for each SVG or make inline mask IDs unique for repeated instances. The standard collection needs no masks.

`/icons/ui/NAME.svg` serves the standard drawing. `/ui/regular/NAME.svg`, `/ui/bold/NAME.svg` and `/ui/editable/NAME.svg` select the other formats.

`ui.json` contains the additional drawings. Use `icons[id]` as a centreline unless `solid` includes the ID. For a name in `aliases`, look up its target in `interface.json`. Use `material.json` from a complete ZIP to translate older names.

## Editing

The theme tables in `collections/ui/` are the editable sources. Each entry has a `base` linking to a core interface icon or a `drawing`. Use `d` for strokes and `df` for fills. An optional `knock` silhouette or `cut` centreline clears space behind the modifier in `b`. A matrix `m` positions the complete drawing.

Rebuild the expanded paths with `node collections/prepare.mjs`. This contributor step uses uv and pinned Python dependencies. The everyday build checks the digest of the paths and expansion code and needs no Python tooling.

## Verification

Run `npm run verify`. With Playwright and its Chromium and WebKit binaries installed, follow it with `node collections/check-render.mjs`. It decodes all four SVG styles across the physical sizes used by 12, 14, 16, 18, 20, 24, 32 and 48 px layouts at 1× and 2×. The same check compares the peak opacity of repeated dots in both control collections at 16 px and both densities. The 96 px comparison detects both large differences and concentrated errors such as pinholes. Check recognition at actual size on both light and dark surfaces.

[Source and license](https://github.com/notinferred/icons)
