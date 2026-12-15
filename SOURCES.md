# Sources and credits

The [source repository](https://github.com/notinferred/keypaste-icons) contains the drawings, review notes, pack format and gallery code. The license for keypaste’s original work is [AGPL-3.0-only](LICENSE). The third-party notices below travel with the website collections. Names and marks belong to their respective owners. Identifying a website does not imply affiliation, endorsement or permission to use its brand in another context.

## Interface

The controls are separate keypaste drawings. They share a 24-unit grid, round joins and a 1.6-unit stroke. See the [drawing principles](https://github.com/notinferred/keypaste-icons/blob/main/PRINCIPLES.md) for the design references. Search aliases identify the same geometry.

## Websites

[services.json](services.json) lists each service’s domains, pack and public reference. A source can be an owner’s brand page, website or tab image, or a vector source. A drawing note describes a deliberate change. An entry marked `lettermark` uses a compact typographic interpretation. The collection does not distribute downloaded ICO or tab images.

| Entry in `services.json` | Drawing reference |
| --- | --- |
| No `art` field | [Simple Icons 16.36.0](https://github.com/simple-icons/simple-icons/tree/27a47e6540abf45107f0bfe50fd0d1f8e6395263/icons), using the entry ID as the slug. Includes size, alignment, precision and small-size redraws. See the [CC0 text](licenses/simple-icons.md), [disclaimer](licenses/simple-icons-disclaimer.md) and individual source and brand links. |
| `lobe-icons/<slug>` | [LobeHub icons](https://github.com/lobehub/lobe-icons/tree/979a584b5e04a0354532c3ec296092ce57d9a9c9), from `@lobehub/icons-static-svg` 1.107.0. The monochrome contours are combined, optically sized and simplified. See the [MIT notice](licenses/lobe-icons.txt). |
| `keypaste` | A keypaste drawing or lettermark based on the linked reference. Includes the open Iris product mark. Interpretations may differ from the current owner’s artwork. |
| `owner` | Artwork from the owner’s linked symbol, proportionally fitted to the view box. See [Docker’s brand guide](https://www.docker.com/company/newsroom/media-resources/) and [November 2026 update](https://www.docker.com/blog/meet-the-new-docker-built-to-run-on-trust/). The Docker mark belongs to Docker, Inc. |

The catalog is a recognition aid. Check the current brand guidelines with the owner when using a mark. For corrections, include the ID and a public reference in a [repository issue](https://github.com/notinferred/keypaste-icons/issues).

## Lettering and gallery

- [Gantari v2.000](https://github.com/Lafontype/Gantari/releases/tag/v2.000) by Lafontype supplies the upright variable font, wordmark outlines and most lettermarks. The gallery serves the WOFF2 locally. [SIL Open Font License](licenses/gantari-OFL.txt).
- [Hepta Slab](https://github.com/mjlagattuta/Hepta-Slab), from `@fontsource-variable/hepta-slab` 5.3.0, supplies slab-serif outlines in selected lettermarks. [SIL Open Font License](licenses/hepta-slab-OFL.txt).
- [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono) is used for technical labels on the gallery. [SIL Open Font License](https://github.com/notinferred/keypaste-icons/blob/main/licenses/jetbrains-mono-OFL.txt).
- The gallery uses the [keypaste backdrop](https://github.com/notinferred/keypaste/blob/d87d39a9ad573e57d0a0fb85666418612e447796/src/Keypaste.Desktop/Assets/backdrop.jpg).

Only vector path data, names and lookup keys appear in the compact icon packs.
