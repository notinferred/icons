# Drawing icons

The test is a quick glance at a small icon beside a name. Can you tell what the item is, or which site it belongs to, and still read the name first?

## What to preserve

Choose what people need to recognise. Draw the fewest shapes that preserve it. Check where the ink lands at the size people use. Keep one drawing across sizes whenever it works.

| Drawing | What must survive | What can change |
| --- | --- | --- |
| Interface control | The action, the shared outline and any change of state | Spacing, a curve or a secondary detail. Keep meaningful counts, such as the six dots in a one-time code. |
| Website mark | The familiar silhouette and defining openings of the tab symbol | Simplify small texture and remove browser decoration. Check the current owner artwork. |
| Tool mark | The project's own symbol and distinctive proportions | Reduce fine detail within the project's guidance. A named tool can have its own mark without a website. |
| Lettermark | The letterforms, open spaces inside letters and spacing between letters | Use outlined lettering. Open a cramped counter or adjust spacing. Label a fallback as a lettermark. |
| Product identity | The original proportions and distinctive negative space | Change ink for contrast. Keep the master geometry and clear space. |

See [construction rules by type](https://icons.notinferred.com/research/construction/) for worked examples, the spacing experiment and corner choices.

These rules follow the drawing. A website and a tool may share a symbol. Lettermarks can identify websites or tools. Which pack delivers an icon has no bearing on its shape.

## 1. Give each shape one job

An **interface icon** describes a kind, place or action. A **service mark** identifies a website. A **tool mark** identifies a technology such as Linux or JavaScript without a site lookup. A product identity tells people which app they are using.

Keep one drawing for each identity and link it wherever it belongs. In [Containers & orchestration](https://icons.notinferred.com/#category/containers), the outlined box means a container, Docker’s symbol identifies Docker and containerd has its own tool mark. The category connects all three. Use a descriptive control for an action, even when one brand is closely associated with it.

Before adding a variant, name the choice someone needs to make. A paused monitor can resume. A disabled one must be enabled. A pending run has yet to start. Use [pause](https://icons.notinferred.com/#interface/circle-pause), [off](https://icons.notinferred.com/#interface/circle-off) and a [dashed circle](https://icons.notinferred.com/#interface/circle-dashed) so those states are distinct without colour. When two names mean the same thing, add a search term or an alias.

| Place | What belongs there |
| --- | --- |
| List and search results | Show an item’s kind beside its label. Use a product symbol when that product is the subject. |
| Item header | Identify a known website with a service mark. Fall back to the item kind when the mark is missing or unclear. |
| Browser and terminal prompts | A globe for the browser, a terminal for the terminal. A logo alone cannot identify who made a request. |
| Toolbar or launcher | The product mark, with state drawn by the host surface. |

Keep status distinct from identity. A service mark names a product. Pair a warning or a permission change with a specific control and text.

Preserve transparent cutouts. Choose light or dark ink for contrast. When a platform requires a background, apply it only to that export. If the system supplies a shape, give it the transparent glyph.

## 2. Start at the size people see

Draw on a 24 × 24 grid. Put the result in its actual place early. Zoom in to repair a curve, then zoom back out to decide whether the repair worked.

| Use | Default size | What to look for |
| --- | --- | --- |
| Chevron | 12 px | Direction is immediate. Opposite directions stay aligned. |
| Hover action | 14 px | The two sheets in Copy stay separate. |
| Interface icon | 16 px in a 30 px row | It sits comfortably beside the name. |
| Item header | 18 px in a 36 px tile | The identifying opening or edge survives. The host draws the tile. |

Compare the standard drawing at 12, 14, 16, 18, 20, 24, 32 and 48 px. Start at 16 and 18 px on both 1× and 2× displays. At 12 px prefer a simple shape. Use the name or a simpler control if a detailed mark cannot work that small.

When a defining gap closes, a stem fades or details merge, try fixing the standard drawing first. If that costs useful detail at larger sizes, draw a **small version** for 18 px and below. Preserve the silhouette and meaning. Open the gap, align the stem or remove the least important detail. Compare both drawings at exactly the same size. Record the reason alongside the small version.

Use the displayed width to choose a version. A 16 px icon still occupies 16 px on a 2× screen. The extra pixels help render the same shape. A brand's minimum size still applies.

Inspect [Keyboard](https://icons.notinferred.com/#size/interface/keyboard/16), [AccuWeather](https://icons.notinferred.com/#size/services/accuweather/16) and [Quartz.NET](https://icons.notinferred.com/#size/tools/quartznet/16) at 16 px. Switch to 24 px to see which details return. [GitHub](https://icons.notinferred.com/#size/services/github/16) keeps the same outline throughout.

## 3. Use a consistent hand for controls

Use a centred 1.6-unit stroke on the 24-unit grid, round caps and joins, and no fill. Reuse the same body in Lock and Unlock. Keep the blade on a key in the same direction wherever that action or kind appears.

Start with about two units of air between separate parts and at least one unit outside the painted edge. A circle can reach a little further than a square. A chevron can leave much more room. Try whole or half units for straight edges and use the control points a smooth curve needs.

For two strokes, 2 units of air means 3.6 units between centrelines. Start at 2.5 units of air across parallel diagonals at 16 px. Inspect fine dots separately. Test the painted gaps inside a shape as well as between shapes. Compare the [spacing trials](https://icons.notinferred.com/research/construction/#what-happened-on-the-pixel-grid) at the displayed size.

Keep a turn where a smooth outside corner belongs. Preserve points on folds, arrowheads and teeth. At a T, fork or crossing, let all branches meet at one point. A curve wrapped around the junction can introduce a pinhole or a lump. See [corners and junctions](https://icons.notinferred.com/research/construction/#corners-and-junctions).

**Check the widest space too.** A tight detail inside a stroke can distract from a large gap between parts. Start repeated panels at 2 to 2.5 units apart. Review any clear strip wider than 3 units that spans a whole control. Keep a larger space when it carries meaning, as in brackets, or sets a deliberate rhythm, as in a grip. [See Registry and the ink measurements](https://icons.notinferred.com/research/construction/#when-a-gap-is-too-wide). The review measures controls. Preserve the openings in a logo according to its own design.

These distances guide the eye. A sharp tooth, a narrow join or an off-grid curve earns its place when it improves recognition at the intended size.

**Equal details should look equal.** A row of identical dots can look like alternating heavy and light dots when it lands between pixels. Compare the [peak coverage of each dot](https://icons.notinferred.com/research/#repeated-details) at 16 px. Try a common pitch that places every centre at the same fraction of a pixel. Keep the same dot shape and check the air around it at 14, 18 and 20 px. Preserve intentional differences in braille and data symbols.

**Keep solid dots solid.** For a small stroked dot, use a short line with round caps. If two arcs return to the start and their diameter is less than the pen width, leave the caps in place. Closing that stroke with `Z` joins the ends and can leave a pinhole at high magnification. Check the centre at 144 px and the apparent weight at 16 px. Close the contours of filled shapes and keep intentional rings open in the middle.

Scale the stroke with the drawing. A 16 px icon has a stroke about 1.07 px wide. A 24 px icon has a stroke 1.6 px wide. Apply the scale once. Holding a 1.6 px pen at every size closes small gaps. See the [size and stroke trials](https://icons.notinferred.com/research/).

Use **optical sizing** for small controls. Keep the 1.6-unit pen steady through the set. Change the drawing locally when an opening needs space. Use a stable layout box with an aligned origin. Avoid half-pixel translations on the final icon when the layout allows. Compare the [nine weights](https://icons.notinferred.com/research/#optical-sizing) before introducing a weight change.

## Draw detailed subjects

A small figure, vehicle or tool can use an occasional solid detail. Keep the main contour at 1.6 units and use a solid shape when another outline would close the opening. The head in [Skiing](https://icons.notinferred.com/#ui/skiing) stays clear of the shoulder. The boot meets the ski. Test whether the pose still reads at 16 px without its name.

Connect parts that carry weight. Run the deck of [Bridge](https://icons.notinferred.com/#ui/bridge) through both towers. End the hangers exactly on the cable and deck. Keep the wheels of [Forklift](https://icons.notinferred.com/#ui/forklift) against the chassis. Save intentional gaps for separate parts.

For these UI drawings, choose Standard at the same 1.6-unit weight as the core controls. Keep a single centreline drawing for the family. Derive the optional Regular and Bold silhouettes from it with 1.5 and 2 unit pens. Check each filled export against the source strokes and cutouts. A missing corner or a pinhole can survive a check of the overall ink area.

## Choose a keyline

[Open the interactive grid](https://icons.notinferred.com/grid/#contrast) to choose a control, inspect its family, try a two-unit gap and see it at actual size. Use the guides for controls. A logo keeps its own proportions.

The white lines show where to put the centre of the stroke. Blue marks the axes at 12. The dashed gold line leaves one unit of clear space around the **painted** icon. A round cap adds 0.8 units at each end, so a line pointing towards an edge must stop at least 1.8 units from that edge.

| Shape | Starting points | Why |
| --- | --- | --- |
| Circle | Centre (12, 12), radius 9.5 | The extra half unit on each side gives a circle similar weight to a square. |
| Square | From (3, 3) to (21, 21). Start each corner turn 3 units before the corner. | A circle and square of identical width make the square look larger. |
| Landscape and portrait | Start at (2.5, 4) or (4, 2.5). Turn 2.5 units before the corner. | Keep the long edge on the circle’s outer line. Use the other dimension to show orientation. |
| Page | From (4.5, 2.5) to (19.5, 21.5). Turn 2 units before the corners. | The 6 × 6 fold starts at x = 13.5 and stops at y = 8.5. Reserve it before placing a symbol. |
| Diagonal | Use (3, 3) to (21, 21) for a full off slash. On Alarm clock off, use a 45° diameter inside the dial to preserve the bells and feet. Reverse the slope for rising marks. On Phone off, a rising slash crosses the grip and leaves both earpieces intact. On Mobile data off, it clears the two opposing arrowheads. | A constant angle and endpoints keep state changes steady. Cut the obscured strokes back from the slash. |
| Inset | From 5.5 to 18.5 on the long axis | A chevron or a grip needs room around it. Keep opposite directions the same distance from centre. |
| Axes | Begin at (12, 12) and balance the visible weight | For irregular subjects, keep the distinguishing tip or opening and let the body sit off centre when necessary. |

Use the family drawing first when it exists. These guides help start a new family. The square’s corners use a quadratic turn through the corner itself. A circular arc with the same nominal radius has a different silhouette.

The grid shows a reference for each family. For a dial or a repeated panel, use the actual shared geometry. [Alarm clock](https://icons.notinferred.com/grid/#alarm-clock-off) has a 16-unit dial centred at (12, 13). [Timer](https://icons.notinferred.com/grid/#timer) moves that centre to (12, 13.5) and shares a 17.25-unit compact dial with One-time code. A control can need a different centre to make room for an attachment. Keep the drawing centred optically as a whole.

[Download the layered SVG grid](https://icons.notinferred.com/icons-grid.svg). Keep the drawing layer and the guide you need. Hide the guides and inspect the icon in a row before export. The grid applies to interface drawings. A website or tool mark keeps its original proportions.

**Read the grid result at the intended size.** The check covers both interface collections. A failed margin, damaged registered outline or lost opening at a required size blocks release. A difference from a starting shape can be intentional. Inspect the drawing if a side departs from its keyline by more than one stroke, the painted centre moves by more than one unit, a gap drops below 0.8 units, a clear band exceeds three units or a join turns sharply back.

A reviewed drawing carries the reason for its spacing. A size warning means a small detail may merge in at least one browser. Check the actual samples, especially at 16 and 18 px. The grid cannot decide if people recognise the drawing.

## 4. Reuse established shapes

A **variant** has a base. A **part** is a named section of geometry that can be reused exactly. A **host** carries a **modifier**, such as the key in File key. Follow these relationships separately. Key square inherits the blade of Key and changes the head. A circle in a clock can reuse the outline of Circle without making every clock a circle control.

**Choose one position for each host and action family.** Try the middle of the available space first. If any member becomes hard to read at 16 px, move that whole group to the lower right. Check the other sizes before settling the opening. Star uses the lower right for plus, minus and check because a centred check runs into the points. Heart keeps the same actions inside.

File and Folder put both favorite symbols at the lower right. Their ordinary check, plus and minus stay inside. Keep a different position only for a specific reason. Key puts actions at the upper left to clear the blade. Bell uses the upper right to protect the clapper. Record the position and reason with the group.

Keep the outer case and shackle of [Lock keyhole](https://icons.notinferred.com/grid/#lock-keyhole). Its small opening needs a solid head and a flared foot. The bare Keyhole and Circle keyhole have room for outlines.

Start a variant with the existing drawing. Preserve its contour, size, position and direction. Change only the part that carries the new meaning. The API and SSH keys have the same blade and hole. One has a round head and the other a square head. Adding a plus leaves the entire key in place.

Place an inner symbol on the host’s available space. The circle check sits on the middle axes. The file check sits below the fold. For an attached search lens, reuse the circle at (16.5, 15) with radius 3.75 and a handle to (22, 20.5). For a small key, keep the tip at (21.5, 11.5). The two modifiers have different optical centres.

Reuse a modifier at the same size and position on related shapes. A file, folder, clipboard, database and person use the same lower-right padlock. Leave room behind the padlock by interrupting the host outline. Keep every visible edge on its original line. A disabled state uses the same diagonal across the family.

Switch between the two drawings at 16 px. The shared parts should stand still. If an exact copy crowds a neighbour, closes a gap or obscures the meaning, make the smallest useful adjustment. Compare both sizes and record why. The small key on a file keeps its stepped blade and drops the pinhole so the head stays open.

## 5. Make every join deliberate

**Join.** End an attached line on the centreline of the receiving stroke. A round cap adds another 0.8 units of ink. On Bug the antennae and legs meet the shell without leaving bumps inside it. For a smooth transition, align the tangents.

**Cross.** Carry a line through when the crossing is part of the idea. Calendar rings continue on both sides of the top edge. Keep the visible lengths equal across variants.

**Separate.** Measure the gap between painted edges. At the smallest intended size you should still see the dot clear of the bracket in Regex. Avoid a near miss that turns into a join on one display.

Inspect both sides of a contour enlarged, then check at actual size on light and dark. For filled marks, look for stray islands, slivers and pinched openings. Preserve a deliberate point or cut that identifies the mark.

Check **how the strokes leave a shared point**. On [Globe](https://icons.notinferred.com/grid/#globe), the longitude and outer circle must separate promptly at both poles. On [Wrench](https://icons.notinferred.com/grid/#wrench), compare the jaw opening on both sides of the handle axis. Draw shared edges once. Inspect an enlarged junction and then its weight at 16 px. Record a reason for an intentional tangent such as a note stem.

## 6. Keep the part people remember

For a website, begin with the symbol people see in the tab. Check it against the owner's small mark or vector artwork. A supplied ICO can show which details the owner kept at 16 px. Reconstruct the useful geometry with lines, arcs and curves. Leave out pixel stair-steps, baked shadows and browser backgrounds.

Compare the first drawing with the current source before recording a fingerprint. An unchanged file can coexist with an outdated drawing or a newer brand kit. If a favicon and the owner’s current symbol disagree, inspect both, link the authoritative artwork and record the reason for the choice.

Compare the silhouette and the empty spaces. A triangle needs its point. A camera needs the lens and the small dot. A bag needs its handle. Preserve a solid shape, sharp angle or asymmetry when that is how people recognise the service. Outlining every logo can erase the very difference the icon is meant to show.

Prefer an approved single-colour version. If the brand needs colour, a long name or a background to work, use the kind icon in tight spaces until there is a suitable version. Keep the source, relevant brand guidance and any drawing changes with the entry.

Respect size limits when placing a mark. [Docker](https://www.docker.com/company/newsroom/media-resources/) specifies a minimum symbol height of 24 px. Measure the painted shape inside the view box. At 18 px, use the container control and the name instead. [Spotify](https://developer.spotify.com/personal/documentation/design) calls for a minimum icon width of 21 px. The gallery includes small samples for inspection.

## 7. Match apparent weight

Compare a new mark with a globe, a folder and two neighbouring service marks. A solid disc usually wants less space than a fine outline. A triangle usually wants to sit a little high because most of its ink is at the base. Keep the aspect ratio.

Squint at the row. If one shape pulls attention away from the text, reduce its area or simplify its densest part. If it disappears, open the gaps or strengthen its main contour. Compare again in the tile. Equal bounding boxes rarely give equal weight.

## 8. Let the surface supply colour

Use `currentColor`. The host chooses muted ink at rest and the accent on selection. The same geometry must work on dark surfaces, in high contrast and on a light page when needed. Keep selection fills, tile corners, focus rings, timers and badges outside the SVG.

Use one ink for website marks by default, even if the site uses several colours. [MassOutage](https://icons.notinferred.com/#services/massoutage) keeps its dot distinct with clear space. Both rings and the dot follow the surrounding text colour.

Keep a fixed accent only when it has been explicitly chosen for the catalog. [CronRadar](https://icons.notinferred.com/#tools/cronradar) uses a blue dot where the eighth arm would go. Keep that gap visible in one ink. The dot stays in place regardless of the monitor’s state.

Keep the name visible. Hide a repeated decorative mark from assistive technology. Give an icon-only control an accessible action name such as “Copy address”. State changes need words or a change of shape as well as colour.

## 9. Recognise a site locally

A mark is a visual hint. It makes no claim about a site's ownership, permissions or safety. The caller supplies the site it has already identified. Look up the exact catalog entry. Keep the address available wherever someone makes a decision.

A missing drawing falls back immediately. Looking at a row must never request a favicon, submit a domain or trigger a pack download. A person can choose to install one common collection of extra marks. Everyone gets the same file, and each device does its own lookup.

## 10. Simplify without changing the drawing

Use a line for a straight edge, an arc for a circle and the simplest curve that holds its shape. Remove redundant points and empty moves. Preserve intentional dots, closed contours and the direction of holes in filled marks.

Keep a single path on the 24-unit grid, with at most three decimal places. For an approved brand accent only, split the final closed contour into a second path in the SVG. Joining both paths must reproduce the one-colour drawing exactly. Spend precision on a join or curve where rounding would move the ink. Compare the rendering before and after simplifying, and measure the compressed pack. Keep optional small versions separate.

The [geometry checks](https://github.com/notinferred/icons/blob/main/test/geometry.test.mjs) flag empty moves, repeated contours, zero-length lines and arcs, and stroke ends that cross a contour by less than a cap radius. In a filled mark, tracing a hole twice can fill it back in. Test a point inside each defining opening and another on the surrounding ink. Check the image too. A curve can be valid while its gap is too small to see.

After adding a modifier, check the full outline in every exported weight. A cutout that hides the shoulder in a standard drawing may leave a chip at the edge in bold. If the entire stroke is hidden, end the shared body at the last visible point and reuse that shortened body for related modifiers. See [People plus](https://icons.notinferred.com/#ui/people-plus) and [Team settings](https://icons.notinferred.com/#ui/team-settings).

## Optional motion

Give a moving part a name and a pivot in the same 24-unit space. Keep the resting path intact and the state readable without movement. Transform only the part that explains the action. The [motion anchors](https://icons.notinferred.com/motion/) describe the optional static export.

## Review a drawing

1. Put it beside the name, first at 16 px and then in the 18 px tile. Check one physical pixel per display pixel as well as a high-density screen.
2. Compare the unlabelled silhouette with the reference. Check openings, stroke endings, apparent size and centre against its neighbours.
3. Check selected, unselected, high-contrast and monochrome versions. Make sure the icon cannot be mistaken for an agent, warning or approval indicator.
4. Remove unnecessary points, metadata and backgrounds. Check the rendered result again. Record the source and the reason for any deliberate exception.
5. Compare the previous drawing and the candidate at the same scale and ink. Review every member of a changed family together, including unchanged drawings. A passing file check or an unchanged reference image cannot tell you whether the result reads well.

## References

Compare the tasks other libraries cover before drawing a family. [Lucide](https://lucide.dev/icons/calendar-clock) pairs a calendar with a time. [Tabler](https://tabler.io/icons/icon/clock-check) puts a result on a clock. [Phosphor](https://github.com/phosphor-icons/core/tree/main/assets/regular) distinguishes snoozing from silencing a bell. [Octicons](https://primer.style/octicons/) distinguishes draft and closed pull requests. Choose the states that matter here and draw each from the same base icon. For technologies, check the project name against [Devicon](https://github.com/devicons/devicon) and [Simple Icons](https://github.com/simple-icons/simple-icons), then verify the symbol with its owner.

[Lucide's design language](https://lucide.dev/contribute/icons/design-principles#icon-design-principles) informs the grid, spacing and small-size checks. See also its [specification](https://lucide.dev/contribute/icons/specification) and [code conventions](https://lucide.dev/contribute/icons/code-conventions). Its [position on logos](https://lucide.dev/brand-logo-statement) explains why service marks need different treatment. [Simple Icons](https://github.com/simple-icons/simple-icons/blob/develop/CONTRIBUTING.md#adding-or-updating-an-icon) informs source tracking and monochrome preparation. [IBM's UI icons](https://www.ibm.com/design/language/iconography/ui-icons/design/) and [Apple's icon guidance](https://developer.apple.com/design/human-interface-guidelines/icons) inform proportional sizing and optical alignment. Our size choices come from the [rendering study](https://icons.notinferred.com/research/).
