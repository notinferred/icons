# The space inside an icon

Two strokes can be the same distance apart on paper and behave differently on a display. We drew the same gaps in four directions and arrangements, then moved each pair across a pixel. The result changes how we draw diagonals, dots and junctions.

## Choose the drawing first

Start with what a person must recognise. A control has to belong to the other controls. A mark has to look like its owner. An open space can carry just as much information as a line.

| Drawing | Preserve | Adjust first |
| --- | --- | --- |
| [Interface control](https://icons.notinferred.com/research/construction/#controls) | Shared body, action, direction and state | Spacing, attachment and placement on the control grid |
| [Website mark](https://icons.notinferred.com/research/construction/#website-marks) | The tab symbol, outline, aspect ratio and negative spaces | Remove browser decoration and choose the owner’s appropriate variant |
| [Tool mark](https://icons.notinferred.com/research/construction/#tool-marks) | The product symbol, including differences from the parent brand | Confirm the product and the source before simplifying |
| [Lettermark](https://icons.notinferred.com/research/construction/#lettermarks) | Letter construction, spacing and counters | Use fewer letters if it is a fallback |
| [Product identities](https://icons.notinferred.com/research/construction/#product-identities) | Approved master and transparent space | Ink and external clear space only |

## Controls

Use the [24-unit drawing guides](https://icons.notinferred.com/principles/#choose-a-keyline). Choose a base, one identifying feature and, when needed, a state. Repeat a detail only when the count or sequence carries meaning. Three teeth on a key add little. Its step, bow and hole carry the idea. Six dots in a one-time code tell you something specific.

| Role | Keep | At the smallest useful size |
| --- | --- | --- |
| Direction or simple action | The point, shaft and direction | Try 12 px for disclosure and 14 px for a familiar action. Compare opposite directions. |
| Object | The frame and its identifying feature | Start at 16 px. Keep the fold of a file and the tab of a folder. |
| State or action on an object | Base geometry plus the modifier | Start at 16 px. Clear the host behind the attachment. Compare the resting state and the changed state in place. |
| Detailed object | The feature that distinguishes it from its nearest neighbour | Test 16 and 18 px. A rocket can keep the window while opening its fins. At 20 px and above the enclosed fins and flame can return. |

Use 1.6-unit round strokes for all four roles. Give detail its own space first. Thin strokes used to squeeze in extra detail can disappear at the exact moment someone needs them.

## What other systems do

| Source | Construction decision | Our decision |
| --- | --- | --- |
| [Lucide](https://lucide.dev/contribute/icons/design-principles#_7-use-consistent-corner-radii) | A 24-unit canvas, two stroke units, one or two units of rounding by size, and a two-unit gap. Multiway intersections keep their points. | Start with the shared grid. Choose the corner from the object and the gap from the size and direction. |
| [GitHub Octicons](https://primer.style/octicons/design-guidelines/) | 16 and 24 px icons use 1.5 px strokes. Gaps for an overlap and a modifier differ. | Give a modifier a distinct opening. Measure it independently of the outer margin. |
| [IBM](https://www.ibm.com/design/language/iconography/ui-icons/design/) | A 32-unit grid, regular corner sizes, a preference for 45° diagonals and room for optical adjustments. | Keep the common angles and match adjacent silhouettes. A projection on a key takes priority over the angle grid. |
| [Atlassian](https://atlassian.design/foundations/iconography/) | A 16 px reference size, keylines, softened outside edges, sharp inner detail and flat terminals. | Keep crisp teeth and folds. Our stroke retains round caps, so allow for 0.8 units beyond a tip. |
| [GitLab Pajamas](https://design.gitlab.com/product-foundations/iconography/) | A 1.5 px pen, deliberate cap and join choices, and a 15° rhythm for angles. | Prefer 30°, 45°, 60° and right angles for constructed subjects. Use the exact tangent where a line meets a curve. |
| [Fluent](https://fluent2.microsoft.design/iconography) | A consistent lower-right home for a modifier and a filled treatment. | Keep a common attachment site within each family. Use the existing outline pen. On a bell the free space is at the upper right. |
| [Spectrum](https://spectrum.adobe.com/page/iconography/) | Use simple metaphors and add information where it helps explain a tool. | Preserve an informative feature even if a smaller stroke count is possible. Test the result beside its closest relative. |

## Measuring a gap

The gap runs from **ink to ink**, perpendicular to the closest edges. With a 1.6-unit pen, two parallel centrelines 3.6 units apart have 2 units of air. For two different stroke widths subtract half of each width. A tip extends another half stroke along the direction of the line. For a dot, include both the radius of the path and the half stroke.

| Display | Ordinary opening | Narrow diagonal or interrupted host | Inspect |
| --- | --- | --- | --- |
| 12 px | 2.5 units where needed | 3 units | Use simple silhouettes. Check the line itself is visible. |
| 14 px | 2 units | 2.5 to 3 units | Check terminal dots and short strokes at different offsets. |
| 16 px | 2 units | 2.5 units | Inspect opposing slants, especially a slash crossing a body. |
| 18 px | 2 units | 2.25 units | Compare the icon with its 16 px neighbour. |
| 20–48 px | 2 units | 2 units | Keep the same spacing rhythm when detail returns. |

These are **starting gaps in the 24-unit drawing**, measured after adding the stroke. Protect the primary opening first. A continuous cut, a small inside turn or a deliberate overlap may need less. Judge an exception with the actual neighbours and the size tests. Enlarging every small opening can destroy the shape or the alignment of a family.

## What happened on the pixel grid

We put two vertical lines, two 45° lines, opposed round tips and a dot beside a line through the same test. Each row below counts **touches out of 128** at half opacity. There are 16 positions, two browsers and four arrangements. The final column separates out parts that faded completely at the two-unit gap. A trial with a faded part cannot count as a touch.

| Physical pixels | 1 unit | 1.5 | 2 | 2.25 | 2.5 | 3 | Faded at 2 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 12 | 44 | 36 | 16 | 9 | 5 | 0 | 40 |
| 14 | 48 | 28 | 4 | 4 | 1 | 0 | 23 |
| 16 | 49 | 32 | 8 | 0 | 0 | 0 | 4 |
| 18 | 41 | 17 | 0 | 0 | 0 | 0 | 2 |
| 20 | 35 | 8 | 0 | 0 | 0 | 0 | 0 |
| 24 | 32 | 0 | 0 | 0 | 0 | 0 | 0 |
| 32 | 8 | 0 | 0 | 0 | 0 | 0 | 0 |
| 48 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |

**All eight contacts at 16 px came from the diagonals.** At a two-unit gap, the vertical lines stayed apart in all 32 placements. Moving the diagonals to 2.25 units removed the eight contacts. Counting fainter edge pixels at 35% opacity still produced nine contacts at 2.25 units and none at 2.5. That is why we start a vulnerable diagonal at 2.5.

**Dots need a separate check.** Beside a line at a two-unit gap, increasing painted dot diameter from 2 to 2.4 units improved visibility at 14 px from 21 to 31 of 32 placements. At 12 px the larger dot still faded in ten placements. Leave enough room for that extra ink. Do not thicken the whole icon to rescue one point.

The [test script](https://github.com/notinferred/icons/blob/main/scripts/spacing.mjs) draws each part on a separate transparent canvas at quarter-pixel offsets on both axes in Chromium and WebKit. Pixels in the two masks that coincide or touch along an edge or corner count as contact. If either mask has no pixel above the cutoff we record a fade. These are controlled samples of rasterisation. They do not measure recognition or establish a universal visibility threshold.

[Download the results](https://icons.notinferred.com/research/spacing.csv) for all gaps, sizes, browsers, dot diameters and three opacity cutoffs. Run `node scripts/spacing.mjs` with the same [browser setup](https://icons.notinferred.com/research/#how-to-repeat-it). A 16 px icon at 2× uses the 32 physical pixel trial and still selects the small drawing.

## When a gap is too wide

The nearest two edges can be inside the same component. Check the spaces between components separately. In [Registry](https://icons.notinferred.com/grid/#registry), the earlier drawing had a 1.2-unit gap inside a tray and **4.4 units** between trays. The two panels looked unrelated. Increasing the stroke would close the smaller opening first.

Keep the 1.6-unit pen. The revised trays reach from y = 2.25 to 10 and y = 14 to 21.75 on their centrelines. This gives 2.4 units of clear space between them, or 1.6 CSS px at 16 px. The tightest internal gap is now about 2.08 units. The status lights sit on the horizontal midline of each tray. Compare [Server](https://icons.notinferred.com/grid/#server) and [Server cog](https://icons.notinferred.com/grid/#server-cog).

| Registry | Pen | Clear strip | Ink on the 24-unit canvas |
| --- | --- | --- | --- |
| [Previous drawing](https://github.com/notinferred/icons/blob/aeb0241261ae98584a35650e98c0a82c4cd3222f/icons/interface/registry.svg) | 1.6 | 4.4 | 29% |
| Revised geometry | 1.6 | 2.4 | 32% |
| Previous drawing with a heavier pen | 3.6 | 2.4 | 67% |

Choose **Measure** to see clear strips and the approximate share of the whole canvas covered by ink. We drew each control on transparent 384 × 384 canvases in Chromium and WebKit and averaged the opacity of all pixels. Round to the nearest percent for this comparison. The 3.6-unit trial illustrates what happens if stroke alone absorbs the two-unit difference. It loses detail inside the panels. Compare the balance of related drawings without setting a universal percentage for a letter, line or filled symbol.

**Review above 3 units.** Project every continuous stroke, including its caps, onto the horizontal and vertical axes. Merge overlapping spans and inspect the spaces between them. A clear strip across the full drawing catches rows or columns that drift apart. It excludes the outer margin and enclosed openings. A diagonal or an overlapping part can hide a strip. Inspect those separately on the grid.

This is a review threshold for interface drawings. Start repeated panels around 2 to 2.5 units. The first pass flagged 51 standard or compact drawings out of 530. The revised set retains 47 intentional cases across 42 controls, including the space for content between [Brackets](https://icons.notinferred.com/grid/#brackets) and the equal intervals on a [Grip](https://icons.notinferred.com/grid/#grip-vertical). Each retained case has [a reason and a limit](https://github.com/notinferred/icons/blob/main/scripts/fit.mjs). A change beyond that limit prompts review. For filled marks, compare the counters, silhouette and clear space with the owner’s artwork.

## Corners and junctions

A round SVG join softens the outside of a point. A rounded turn in the path changes the shape itself. See the [SVG stroke model](https://www.w3.org/TR/SVG2/painting.html#StrokeProperties) and [path construction](https://www.w3.org/TR/SVG2/paths.html). Use the smallest turn that belongs to the object.

| Feature | Construction on the 24-unit grid |
| --- | --- |
| Repeated square shell | Start the turn 3 units before the corner. Use the shared quadratic square. |
| Device or window | Use the 2.5-unit turn from the portrait or landscape shell. |
| Page, folder or inner panel | Begin with 2 units. Keep the fold at 45°. |
| Small inset or modifier | Try 1 to 1.5 units when there is a straight run left on both sides. If the curve eats the straight run, simplify the detail. |
| Tooth, arrow point, check or fold | Keep the point that gives it meaning. Let the round join finish the paint. |
| T, Y, cross or three-way fork | Share one exact centreline point. Omit the extra radius at the junction. Keep the parent edge continuous. |
| Intentional crossing | Continue visibly through the meeting. Keep the crossing the same length across states. |
| Occlusion | Stop both ends with visible air. Use one continuous front stroke and omit the hidden part. |

A **turn** here measures how far to step back on the straight edge before drawing a quadratic through the corner. A circular **radius** describes a real arc. Both can start at the same point and still produce different silhouettes. Use the family path exactly. For a true circular bend, offset concentric inner and outer edges by the thickness of the band. For a 45° diagonal meeting another diagonal at a right angle, calculate tangency from the adjoining segments. Copying one radius into every rotated object changes its footprint.

## How strokes meet

At a shared point, follow both strokes for one pen width. If their centrelines are still less than half a pen apart, inspect the resulting patch. This is a review trigger. A music note can join its stem smoothly. Longitude needs to leave the rim of a [globe](https://icons.notinferred.com/grid/#globe) quickly so that both sides remain light. The [wrench](https://icons.notinferred.com/grid/#wrench) uses mirrored jaws about the handle axis. A correct intersection alone cannot tell you if the two sides feel balanced.

The [geometry check](https://github.com/notinferred/icons/blob/main/scripts/geometry.mjs) tests separate paths at shared anchors. It also measures the closest gap between disconnected components. It cannot measure every opening in a single outline. Trace those by hand with the two-unit gauge in the [drawing grid](https://icons.notinferred.com/grid/#contrast). Closely spaced details that survive at the target size can earn an exception.

## Curves and alignment

Use arcs for circles and lines for straight edges. At a smooth join, keep the incoming and outgoing handles on one line. A corner or a key tooth needs a change of direction. A smooth shoulder does not. Fewer points help when each point has a job.

Align long straight runs before control handles. Preserve a centred box and scale the pen with the path. Pixel alignment depends on the scale, the pen width and the device. For example, a vertical stroke at x = 6.75 lands at x = 4.5 at 16 px on a 1× display. The same position at 24 px is fractional. Check both before moving the entire family. The [whole-icon trials](https://icons.notinferred.com/research/) include a half-pixel offset test.

## Website marks

Check the owner’s current tab mark against its published symbol. Use the approved single-colour form where available. Keep distinctive proportions, negative spaces, asymmetry and intentional points. A disc belonging to a logo can stay. A browser tile or screenshot background can go. Never stretch the mark to a control keyline, round an owner’s corners by default, or add a 1.6-unit outline.

Check the size of the **painted symbol** and external clear space against the owner’s guidance. [Docker](https://www.docker.com/company/newsroom/media-resources/) specifies a minimum height of 24 px for its symbol. A 24 px canvas can still be too small. Use a label or the container control in that context. The three waves in [Spotify](https://icons.notinferred.com/#services/spotify) and the leaf openings in [Raspberry Pi](https://icons.notinferred.com/#services/raspberrypi) are useful tests for lost negative space. A small preview is a diagnostic, never permission to use the asset below a brand minimum.

## Tool marks

Verify the product name, source version and symbol. A supplier, its developer tool and its chat product can have different marks. Compare GitHub Copilot with Microsoft Copilot and Codex with ChatGPT. A shared mark can carry several search names. Give separate artwork to products with a distinct published identity.

Keep supplied proportions and deliberate overlaps. Use a product’s simplified edition when available. A detailed mark may need an alternate for small displays where the source allows it. If critical details cannot be kept, use its name and a neutral control. Check the recorded source and brand guidance before distribution.

## Lettermarks

Letters are filled outlines. Preserve the baseline, stem contrast, apertures, spaces inside letters and the rhythm between neighbours. An O may extend slightly above a flat-topped letter. Test an outlined B at a glance. Its two counters must remain open. Keep a fallback visibly distinct from an owner-supplied wordmark and label it as a fallback.

## Product identities

Keep an approved master for each use. Look for an owner-supplied compact version before simplifying a logo. Preserve the defining angles, the relative size of the parts and the spaces between them. Inspect the gaps at the smallest permitted size on a light and a dark ground. A background required by a platform belongs only to that export.

For example, Spotify’s three curves share a direction. Their thickness and clearances change together. Uniform outlines would erase both the taper and the spacing that distinguish the mark.
