# UI drawings

UI Awesome 2.0.0 was supplied by its rights holder for publication under AGPL-3.0-only. This selection contains the 963 interface controls in 25 themes. The material names are lookup aliases. There is no external font or service requirement.

[Compare every drawing](https://icons.notinferred.com/ui/) or [browse the library](https://icons.notinferred.com/#interface). A pair compares the input and the chosen drawing. Updated controls compare the previous library version against its replacement. A single drawing keeps its original shape.

## Using the files

- **Standard** uses the library's 1.6-unit rounded strokes. Solid details and cutouts use one expanded path. All drawings use `currentColor`.
- **Regular** and **Bold** use filled outlines expanded from the chosen centerlines at 1.5 and 2 units. Use nonzero winding and no stroke.
- **Editable** keeps the 1.6-unit centerlines, fills and cutouts. Use a separate image for each SVG or make inline mask IDs unique for repeated instances. The standard collection needs no masks.

`/icons/ui/NAME.svg` works for every input name. `/ui/regular/NAME.svg`, `/ui/bold/NAME.svg` and `/ui/editable/NAME.svg` select the other formats.

`ui.json` contains only the additional drawings. Use `icons[id]` as a centerline unless `solid` includes the ID. For a name in `aliases`, look up its target in `interface.json`. Use `material.json` from a complete ZIP to translate legacy identifiers.

## How the selection is built

`source.json` records the version, count, themes and digest of the supplied inputs. Regenerate `ui/` from a distribution with `node collections/import.mjs /path/to/dist /path/to/staging` and compare it with the committed tables. The build works offline from these tables. Imports are scoped to the UI distribution.

`adjustments.json` records explicit reuse, revised drawings and the reason for each intervention. An equivalent result suppresses redundant pairs after geometric cleanup. `previous.json` preserves the previous library paths for existing controls that changed during this review.

Rebuild the expanded weights with `node collections/prepare.mjs`. This optional contributor step needs uv. The script pins its Python dependencies and records a digest of the selected paths and expansion code. Run `npm run verify` before committing. Verify the small-size samples in a browser on light and dark surfaces as well.

With Playwright and its Chromium and WebKit binaries installed, run `node collections/check-render.mjs` after the full build. It decodes all four SVG styles across the physical sizes used by 12, 14, 16, 18, 20, 24, 32 and 48 px layouts at 1× and 2×. It checks for empty or clipped drawings and compares expanded paths against the same editable controls at the matching pen width. The 96 px comparison flags both a large overall change and concentrated errors such as pinholes at a join. Passing this test does not establish that someone will recognise a subject. Compare the silhouettes at actual size.

[Source and license](https://github.com/notinferred/icons)
