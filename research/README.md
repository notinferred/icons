# How small can an icon go?

Keep 16 px for ordinary controls and 18 px for an item header. Use 14 px for simple hover actions. Reserve 12 px for direction cues. A thicker stroke helps some small marks and closes openings in others.

Read [The space inside an icon](https://icons.notinferred.com/research/construction/) for the construction study, measured gaps, corners and separate rules for website and tool marks.

The first study measured 439 drawings. We used those findings to redraw families and fill coverage gaps. The [follow-up](https://icons.notinferred.com/research/#optical-sizing) measures all 624 current controls. [Inspect any control on the grid](https://icons.notinferred.com/grid/#passkey).

## What we tested

On 16 December 2026 we rendered [439 interface drawings](https://github.com/notinferred/icons/tree/1c58cf0332be9ebb54b94aeaca492991fa062f0c/icons/interface) at eight sizes, four stroke weights and two pixel densities in Chromium and WebKit. These are **drawing checks**. They measure whether pieces and openings survive rasterisation. A person still has to judge the meaning.

A 1.6-unit stroke on a 24-unit grid is 0.80 CSS px at 12 px, 0.93 at 14 px, 1.07 at 16 px and 1.20 at 18 px. At 2× those widths cover twice as many device pixels. The apparent size on the page stays the same.

## Stroke experiment

Each cell counts drawings that need a closer look on a 1× display. Lower is better for this test. The **1.6** column uses the default stroke. All four columns use the same paths, including the small drawing through 18 px where one existed.

| Size | 1.4 | 1.6 | 1.8 | 2.0 |
| --- | --- | --- | --- | --- |
| 12 px | 150 | 141 | 139 | 140 |
| 14 px | 75 | 75 | 64 | 63 |
| 16 px | 61 | 44 | 47 | 49 |
| 18 px | 18 | 17 | 17 | 19 |
| 20 px | 6 | 8 | 14 | 20 |
| 24 px | 4 | 4 | 11 | 23 |
| 32 px | 2 | 3 | 7 | 13 |
| 48 px | 1 | 3 | 4 | 6 |

At 14 px, 2-unit strokes reduced the count by 12. At 24 px they added 19. At the primary 16 px size the current stroke had the fewest flags. At 12 px every weight left more than 130 drawings to inspect. All nine chevrons passed at 12 px with 1.6. Changing the whole set to suit a few dense controls would sacrifice the detail those controls need.

## Size and placement

The first two columns after size use the shipped drawing at 1.6. **Full** uses the full drawing even where a compact one existed. **Offset** moves the shipped drawing half a device pixel in both directions. **Fixed** simulates a pen that stays 1.6 CSS px thick as the icon shrinks. The last three trials run at 1×.

| Size | 1× | 2× | Full | Offset | Fixed |
| --- | --- | --- | --- | --- | --- |
| 12 px | 141 | 4 | 147 | 151 | 216 |
| 14 px | 75 | 7 | 83 | 86 | 177 |
| 16 px | 44 | 3 | 48 | 26 | 86 |
| 18 px | 17 | 5 | 18 | 12 | 25 |
| 20 px | 8 | 5 | 8 | 9 | 18 |
| 24 px | 4 | 3 | 4 | 4 | 4 |
| 32 px | 3 | 4 | 3 | 3 | 1 |
| 48 px | 3 | 1 | 3 | 5 | 0 |

At 16 px the existing compact alternates reduced the count from 48 to 44. A half-pixel shift helped in aggregate at 16 px and made things worse at 14 px. Keep the icon box centred and stable. Test the host at both placements before moving any individual line. A control that merely shifts position when toggled can look like a different object.

A fixed-width pen at 16 px almost doubled the flags, from 44 to 86. In a native renderer, scale the 1.6-unit pen together with the path. If the graphics API takes the pen in display pixels, set its width to `1.6 × displayed size / 24`. Apply the scale once. A 16 px icon should have a stroke about 1.07 px wide.

## Optical sizing

The current set uses a **1.6-unit stroke**. It scales with the icon. Twenty-one controls also have a compact drawing through 18 px. For example, the [six-dot timer](https://icons.notinferred.com/grid/#one-time-code) gains a little space between the marks. The [key attachment](https://icons.notinferred.com/grid/#file-key) keeps its steps and gives the host more room.

We tested nine weights between 1.4 and 2.0 on all 624 controls. Each cell below shows the count at a pixel-aligned origin followed by the count across four positions. The latter includes the aligned origin and a half device pixel shift horizontally, vertically and in both directions. Each icon counts once per cell even if several positions fail. Results are for 1×.

| Size | 1.55 | 1.6 | 1.65 | 1.7 | 1.8 | 2 |
| --- | --- | --- | --- | --- | --- | --- |
| 12 px | 185 / 326 | 163 / 307 | 175 / 322 | 179 / 326 | 163 / 309 | 168 / 313 |
| 14 px | 6 / 118 | 0 / 107 | 13 / 118 | 18 / 114 | 34 / 133 | 31 / 140 |
| 16 px | 5 / 24 | 0 / 25 | 2 / 24 | 1 / 25 | 8 / 32 | 11 / 42 |
| 18 px | 0 / 4 | 0 / 4 | 0 / 4 | 0 / 3 | 0 / 4 | 1 / 17 |
| 20 px | 0 / 4 | 0 / 3 | 1 / 2 | 1 / 2 | 1 / 4 | 4 / 14 |
| 24 px | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 4 / 5 | 8 / 11 |
| 32 px | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 2 |
| 48 px | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |

At 16 px, a 1.55-unit pen flagged 5 aligned controls and 24 across positions. The 1.6-unit pen flagged 0 and 25 respectively. At 12 px, the aligned counts were 163 for 1.6 and 163 for 1.8. These results give little reason for a universal size curve. A constant 1.6 **screen-pixel** stroke flagged 63 at 16 px. Apply the scale to the pen exactly once.

Try [Globe at 16 px](https://icons.notinferred.com/grid/#globe). Choose **Half-pixel offset** at 1×. The horizontal and vertical placements each passed alone. Moving both axes together changed the count. At this size 8 controls flagged on the horizontal shift, 12 on the vertical shift and 8 on both axes together. Some appear more than once, leaving 25 distinct controls to check. Align the origin of the icon box first.

At 2× the 1.6-unit path passed this count test at every sampled position and size. For 1×, centre 16 px artwork in a 30 px row with seven whole pixels on either side. Prefer 16 or 18 px when a detail matters. At 12 px even well-aligned artwork can lose lines. The control’s label and hit area need their own space.

[Alarm clock off](https://icons.notinferred.com/grid/#alarm-clock-off) keeps the dial, bells and feet in place. Its diagonal runs through the dial, replacing the hands. A full-canvas slash had obscured a bell and a foot. The [server family](https://icons.notinferred.com/grid/#registry) uses the same two trays across states. These controls retained their stroke and opening counts at all four placements from 14 px up. Check their silhouettes separately at 12 px.

The updated [phone family](https://icons.notinferred.com/#search/phone) uses a 16-unit outer radius and a 14-unit inner radius. A wider grip keeps the opening connected on the test grid. The rising slash crosses the narrow grip on Phone off, preserving both ends.

## Repeated details

Three dots can all survive and still look uneven. At 16 px and 1×, [Keyboard](https://icons.notinferred.com/#size/interface/keyboard/16) places the centres of its compact keys three screen pixels apart. Moving the same shape by a whole pixel preserves how its ink falls across the pixel grid. At 14 and 18 px those positions change, so compare the neighbouring sizes too.

For a row of three or more equal round details, estimate the coverage of the darkest pixel of each dot at 16 px. Review a dot below 40% coverage or a difference over 12.5 percentage points within the row. These are library review thresholds for an aligned origin. They do not measure human perception. Compare the actual raster in both browsers and inspect the space around the row. Different-sized dots that encode different values need a separate check.

## After the redraw

The first two columns use the same 439 IDs on a 1× display with aligned origins. The third shows the 185 additions, including 39 networking and 56 electronics controls. The last compares all 624 using the standard drawing alone. A flag means that one or both browsers could not reproduce the number of pieces and openings at any of nine thresholds.

| Size | Before | Revised | Added | Standard alone |
| --- | --- | --- | --- | --- |
| 12 px | 141 | 113 | 50 | 170 |
| 14 px | 75 | 0 | 0 | 17 |
| 16 px | 44 | 0 | 0 | 6 |
| 18 px | 17 | 0 | 0 | 2 |
| 20 px | 8 | 0 | 0 | 0 |
| 24 px | 4 | 0 | 0 | 0 |
| 32 px | 3 | 0 | 0 | 0 |
| 48 px | 3 | 0 | 0 | 0 |

These are the sizes we used during design. The aligned results are sensitive to that choice. At 16 px, 25 icons still flag at some half-pixel placement. A single 50% cutoff is stricter. See the [nine-weight results](https://icons.notinferred.com/research/weights.json) for that count, the [current review](https://icons.notinferred.com/research/review.json) for the aligned cases and the [original study](https://icons.notinferred.com/research/baseline.json) for the initial paths’ results. A passing count can still hide an uneven junction or an unclear metaphor.

## Guidelines by size

| Display | Use and check |
| --- | --- |
| 12 px | Disclosure and direction. Keep the point clear and both arms equal. Leave room around a chevron. |
| 14 px | Hover actions such as Copy. Check that the front sheet stays distinct from the back sheet. Keep the full button as the target. |
| 16 px | Default in a 30 px row beside 13 px Gantari. Check dots, counters and modifiers at 1× before enlarging. |
| 18 px | A kind in a 36 px header tile. Keep its proportions. Check that a key tooth or clock hand still reads. |
| 20 and 24 px | Inspect the normal drawing where there is more room. At 24 px a grid unit maps to one CSS pixel. |
| 32 and 48 px | Inspect curves, joins and repeated parts. Return to the working size before deciding. |

## What we learned

[Lucide](https://lucide.dev/contribute/icons/design-principles#icon-design-principles) gives a useful construction grid, a one-unit outside margin and a two-unit gap to try between parts. We keep those starting points. The weight trial above supports retaining the lighter line at the primary row size.

[IBM](https://www.ibm.com/design/language/iconography/ui-icons/design/) draws on a larger source grid and allows optical corrections. [Atlassian](https://atlassian.design/foundations/iconography/) uses reference shapes to balance broad, round and narrow objects. A circle can extend farther than a square with the same apparent weight. The actual circle, square, file and window provide the guides.

[Carbon](https://carbondesignsystem.com/elements/icons/usage/) pairs icon and text sizes. [Fluent](https://fluent2.microsoft.design/iconography) uses predictable modifier placement. We check the shape in its row, preserve the base and reuse the same lower-right key, search lens or clock when space permits.

[Material Symbols](https://developers.google.com/fonts/docs/material_symbols) treats optical size and weight as different controls. Here, a separate compact path can fix a closing gap while the stroke stays constant. [W3C’s guidance on non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) explains why fine edges can look faint even with high contrast colours. Inspect both backgrounds at actual size.

## Coverage gaps

We compared the six interface collections below. After lowercasing names and collapsing double hyphens, **173 names** appeared in four or more collections. Of these, 22 were common to all six, 46 to five and 105 to four. The initial 439 drawings covered 124 of the 173 by exact name.

| Decision | Why |
| --- | --- |
| Draw 40 | Gift and Trophy appeared in all six. Other missing shapes included Barcode, Devices, Headset and the incoming and outgoing phone pair. |
| Reuse eight | Home finds House, Person finds User and Microphone finds Mic. Cube, Chart Scatter, Maximize, Minimize and Sparkle also map to existing controls. |
| Reserve one | A diamond is reserved for agent activity and access. A general diagram glyph must not imply that permission. |

The [173-name comparison](https://icons.notinferred.com/research/coverage.csv) records the sources and the decision for each name. A second review grouped equivalent actions with different names. For example, all six have a way to show approval with a thumb, with four different spellings. The [33 additional controls](https://icons.notinferred.com/research/actions.csv) also cover specific workflows, including copying successfully, removing a key and moving a file out. An empty row of source matches means we selected the action for its use here. The comparison checks names and purpose. All interface paths are drawn from shared shapes.

## Catalogs compared

| Collection | Selection | Names |
| --- | --- | --- |
| [Lucide](https://github.com/lucide-icons/lucide/tree/be85796d945d8cdbda1a65a811d5ed3fb1dc423f/icons) | All SVG names | 2,198 |
| [Tabler](https://github.com/tabler/tabler-icons/tree/e38c1c2c9bce814509e68e0da4c02e1438d9231c/icons/outline) | Outline | 5,618 |
| [Phosphor](https://github.com/phosphor-icons/core/tree/2b75f3ad12b420c9504ef05df8d2564a28f8500e/assets/regular) | Regular | 1,512 |
| [Octicons](https://github.com/primer/octicons/tree/3f36397ea8dc694ec2e5f10440a8a1baa19acaa7/icons) | One name across sizes | 406 |
| [Heroicons](https://github.com/tailwindlabs/heroicons/tree/616b7a4dbbf3d011760af8066262cd5c6b3868f3/src/24/outline) | 24 px outline | 324 |
| [Carbon](https://github.com/carbon-design-system/carbon/tree/c7999bc3aef6181325a117f1c84b63fcdc239e69/packages/icons/src/svg/32) | 32 px SVGs | 2,779 |
| [Devicon](https://github.com/devicons/devicon/tree/32fe1d3b3f36ad11f90ab94f7db59738139c2bf6/icons) | One directory per project | 657 |
| [Simple Icons](https://github.com/simple-icons/simple-icons/tree/e435c5fbddb13e490f4746281cda378a3c9e7001/icons) | Project slugs | 3,478 |

We checked tool marks separately. Among 402 names common to Devicon and Simple Icons, 197 matched a website or tool ID or name in the starting catalog after removing punctuation and spaces. All 402 now resolve to artwork. We added the 205 missing names and separated two misleading matches. Polygon Network has its own mark apart from the publication. Traefik Proxy has its own entry apart from the vendor. Seven more marks complete the [alert channel selection](https://icons.notinferred.com/#category/alert-channels) alongside four existing services. A website entry can serve the same identity where its artwork matches. See [the project comparison](https://icons.notinferred.com/research/tools.csv). An upstream entry alone is insufficient to publish a logo. Check the owner’s current artwork, attribution and permitted size.

## How to repeat it

The [measurement script](https://github.com/notinferred/icons/blob/main/scripts/measure.mjs) uses the local browser engines through Playwright. The gallery and packs have no Playwright dependency. With Playwright and its browsers installed, run `node scripts/measure.mjs` in the icon repository. Append the full Git revision in the [baseline results](https://github.com/notinferred/icons/blob/main/research/baseline.json) to repeat the initial trial. The script reads only SVGs and aliases from that revision.

For an updated set, save the standard run to `node scripts/measure.mjs > research/review.json` and the second run to `node scripts/measure.mjs --weights > research/weights.json`. The verification suite matches the path digest and the overlapping counts. Update the tables with the new measurements. Regenerate the separate spacing samples with `node scripts/spacing.mjs > research/spacing.csv`.

1. Render each centred path with round caps and joins using Canvas Path2D. Compare it with the same path at 144 px, 1.6 stroke and 50% opacity threshold.
2. Count separate pieces of ink and enclosed openings. Treat diagonally touching ink pixels as connected. Empty pixels must share an edge to connect. Ignore exterior space.
3. Repeat at nine opacity thresholds from 30% through 70% in five-point steps. Flag the icon if either engine cannot reproduce both counts at any threshold. Count it only once per trial.
4. Run `node collections/check-render.mjs` after a full build to check repeated dots in the browser alongside the exported UI files. The ordinary test suite also samples the same rows without a browser.
5. Inspect flagged icons and their relatives at actual size. A tiny antialiasing artefact can trigger a flag. A misplaced arrow can pass. Matching counts cannot establish recognition, physical contrast or a comfortable button size.

The baseline used Chromium 149.0.7827.55 and WebKit 26.5 on macOS. Browser versions, rasterisers, pixel alignment and zoom can affect results. The 1× and 2× trials set the number of pixels explicitly. They do not measure individual screens.

## Interface grid checks

Run `npm run check:grid` for all interface drawings or `npm run check:grid -- ui/dog lock-keyhole` for individual controls. The [grid results](https://icons.notinferred.com/grid/checks.json) separate hard failures, findings that need visual review, reviewed spacing and small-size limits. The check uses a fixed keyline and the painted bounds. The grid also compares standard and compact paths with registered parts and placement groups.

The [additional UI measurements](https://icons.notinferred.com/research/ui-sizes.json) use the same raster trials as the whole catalog. An entry at 16 or 18 px with an aligned 1× origin calls for inspection and a size note. Start those drawings at 20 px. At 12 and 14 px, check the sample before choosing a detailed drawing. A change to the paths invalidates earlier measurements.

## Checking the whole catalog

Run `npm run check:catalog` with Playwright and its Chromium and WebKit browsers available. The check works offline. It draws each distinct control, website and tool symbol at 12, 14, 16, 18, 20, 24, 32 and 48 CSS px. Each width gets a 1× and a 2× raster, first at the pixel origin and then displaced by half a device pixel horizontally, vertically and on both axes. Each compact path has its own 144 px reference. A separate accent paints as a second layer.

| Result | How to read it |
| --- | --- |
| Missing ink or clipped drawing | Check the path and the view box. Every drawing must have a visible raster and fit its artboard. |
| Changed shape in a control | At an aligned origin, a core control must retain its pieces and openings from 14 device pixels. The additional UI collection has the same check from 20 device pixels. One of nine thresholds must match both counts. |
| Lost detail | Inspect the expected ink or clear space at a specific point. For example, Rocket needs a clear window even if a faint ring already passes the count. At the tested widths the strongest local sample must reach 60% coverage or transparency. Small stroked dots also need solid centres at 144 px. |
| Review suggestion | Look at offset placements, smaller rasters and detailed logos beside a label. A flag can be antialiasing, an intentional overlap or a detail that needs more space. Confirm it visually. |

For an item list, run `node scripts/check-catalog.mjs --json`. The `geometry` section flags overlapping strokes, gaps below 0.8 units, short joins and open bands wider than three units. Those spacing checks apply to controls drawn with a pen. Filled outlines and marks get bounds and raster checks. Under each browser, `review` groups differences by CSS width, density and placement. For example, `16/1/x` means 16 CSS px at 1× with a half-pixel horizontal shift. The `peaks` values are alpha or transparency on a 0 to 255 scale.

The aligned thresholds are regression checks. Choose the display size by the task. At 16 px, prefer a simpler control or a visible label if small details carry meaning. A logo follows its owner's size guidance.
