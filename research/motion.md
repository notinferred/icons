# Motion anchors

Open [Radar on the grid](https://icons.notinferred.com/grid/?motion=1#radar). Move the slider to inspect the sweep. The rings stay in place. Use **At rest** to restore the drawing. Select **Layered SVG** to take its named parts into a renderer.

## Choose a part

The standard download is a static path. The optional export groups the same commands in the same order. Each of the 624 core interface icons has a pivot. For 51 controls an independently movable part separates from a steady body. A simple shape can move as a unit. Website marks, tool symbols and lettermarks keep their own artwork.

| Example | Part | Anchor in the 24-unit grid |
| --- | --- | --- |
| [Radar](https://icons.notinferred.com/grid/?motion=1#radar) | Sweep | Turn around 12, 12 within the open sector |
| [Clock](https://icons.notinferred.com/grid/?motion=1#clock) | Hands | Turn around 12, 12 |
| [Timer](https://icons.notinferred.com/grid/?motion=1#timer) | Hand | Turn around 12, 13.5 |
| [Bell ring](https://icons.notinferred.com/grid/?motion=1#bell-ring) | Bell | Swing about 12, 3.5 with stationary side marks |
| [Toggle](https://icons.notinferred.com/grid/?motion=1#toggle-left) | Knob | Slide from 9, 12 to 15, 12 |
| [File search](https://icons.notinferred.com/grid/?motion=1#file-search) | Lens | Move the glass and handle together |
| [Siren](https://icons.notinferred.com/grid/?motion=1#siren) | Rays | Adjust the three rays together without flashing |
| [Check check](https://icons.notinferred.com/grid/?motion=1#check-check) | Second check | Vary opacity while keeping the first check visible |

## Keep the pivot in the drawing

Select the artwork by layout width before splitting it into parts. Keep a 24 × 24 view box and scale the completed shape once. The anchor stays in drawing units when the output grows. A six-unit slide travels four CSS pixels in a 16 px icon. Check the full movement against the canvas and nearby ink.

The exported groups carry `data-part`. The part intended for motion also carries `data-pivot` with two numbers, x then y. In an inline SVG a [rotation](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Attribute/transform) of `rotate(6 12 12)` turns the sweep six degrees around the centre. A transform on the sweep leaves the rings alone. Use local group selectors when displaying several copies.

## Let the host choose the timing

The [optional module](https://github.com/notinferred/icons/blob/main/lib/parts.mjs) accepts an interface record and a display width. `interfaceParts` returns named paths. `poseAt` maps a number from zero to one to attributes for the sample pose. Start with the rest drawing on every frame and remove previous transforms or opacity when returning to rest. `layeredSvg` returns the static export. The library starts no timers and adds no dependencies to a pack.

Use a short, user-initiated change to explain a state. Preserve the same status in text and at rest. Start with the [Carbon motion guidance](https://carbondesignsystem.com/elements/motion/overview/). Respect [reduced motion](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion) and provide a still state for nonessential changes, following the [W3C guidance on motion from interaction](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html). The grid changes pose only when you move the control.
