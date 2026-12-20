# Contributing to Icons

Start with the [gallery](https://icons.notinferred.com/), [drawing grid](https://icons.notinferred.com/grid/) and [principles](PRINCIPLES.md). Search by action, product, domain and synonyms. A search term, compatible name or category link may cover a request with an existing drawing.

Keep issues about library drawings, behavior and distribution with Icons. File adoption decisions in the project that uses the library. Split requests that include both. Keep private briefs, review sheets and source comparisons in the ignored `.review/` directory.

## Draw on the right grid

| Subject | Where to work | What to preserve |
| --- | --- | --- |
| Core control | `icons/interface/` | 24-unit grid, 1.6-unit pen, round caps, established bases and modifiers |
| Additional UI control | `collections/ui/` | Family geometry, light and dark readability, counters at both alternate weights |
| Website | `icons/services/` and `services.json` | Recognizable silhouette, exact hosts and source credit |
| Tool or product | `icons/tools/` and `tools.json` | Its distinct product mark, source and search terms |
| Compact drawing | Matching path under `small/` | Same identity through 18 px, with the reason in `small/notes.json` |
| Experimental control | `packages/lab/` | An original, canonical control with an unused name |

Use a lowercase hyphenated ID. Keep shared contours unchanged wherever possible. Measure narrow gaps and large empty bands. Inspect joins, cap overlaps and the negative space at actual sizes. A brand can use an expanded silhouette with counters. A control inherits its color. A separate accent needs support in the source metadata, renderer, monochrome fallback and tests.

Include only the artwork you can distribute, source links and the notices required for it. Document any usage restrictions in [SOURCES.md](SOURCES.md). Keep local comparison sheets, screenshots and working selections outside the published assets.

## Check a change

```sh
npm run preview
npm run check:grid
npm run verify
```

1. Inspect related items together at 12, 14, 16, 18, 20, 24, 32 and 48 px, on light and dark surfaces. Use the grid to inspect joins and optical alignment. [Compare](https://icons.notinferred.com/compare/) the drawing with its closest matches across different bases and within its family. Check the meaning of any detail that fades. Shared parts can legitimately raise the overlap score. Check [equal dots](research/README.md#repeated-details) in the actual raster. Counting dots alone can miss one that looks faint.
2. For a core control, update the [drawing families](scripts/families.mjs), geometry tests and [measurements](research/README.md#how-to-repeat-it). Assign a new unused [font codepoint](packages/font/codepoints.json). Preserve existing names and mappings.
3. For additional UI paths, regenerate and [check the alternate weights](collections/README.md#verification). Confirm that openings and joins survive in both browser engines.
4. For a mark, verify its reference, attribution, compact version and category links. Use the [reference checks](README.md#detect-changes) to flag changes for inspection. An upstream change requires a visual decision.
5. For package behavior or public exports, run the [archive tests](packages/README.md#build-and-test). Include a small consumer example for a new API.

With Playwright, Chromium and WebKit installed, run `npm run check:catalog`. It checks all control and mark paths offline. Run `node scripts/check-catalog.mjs --json` to get the affected drawing IDs, pixel placements and individual detail measurements. See [how to interpret the results](research/README.md#checking-the-whole-catalog). Keep temporary reports out of the pull request.

## Check shapes and placement

Register variants, shared parts and modifier positions in [the shape rules](scripts/shape-rules.mjs). A part uses a half-open range of absolute path commands from the editable source. Negative endpoints count back from the end. Start at a move command. A position belongs to a host and action family. A modifier uses a command range or a separate badge or fill from the editable drawing. Document any departure from the centre. See [Rule 4](PRINCIPLES.md#4-reuse-established-shapes).

Assign a fixed keyline in the core family or [additional UI frames](scripts/ui-frames.mjs). For new additional drawings, update the size results with `node scripts/check-catalog.mjs --ui-sizes > research/ui-sizes.json` using the same two browsers. Check the rendered controls before committing the file.

Run `npm run check:grid -- file-star ui/dog` for individual results. Add `--json` to see the findings and fingerprints. Fix hard failures in the drawing. When a finding needs judgment, compare it on the grid, at actual size and next to its relatives. If the departure is intentional, describe the feature to preserve in [grid guidance](research/grid-fit.json) and record its fingerprint under that note. Use `@join` or `@spacing` only if the existing construction note explains it. A change of geometry, reference or flags invalidates the entry. Never refresh fingerprints without reviewing the new art. The verification suite blocks unreviewed findings and stale guidance.

## Send a pull request

Describe the action or product, the reason for changing it and the checks you ran. Mention compatible aliases and any changes an existing user must make. Link the public reference for new marks. Keep one family or closely related change together.

The license for original contributions is [AGPL-3.0-only](LICENSE). Third-party marks keep their own credits and terms.
