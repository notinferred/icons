# Sources and credits

The [source repository](https://github.com/notinferred/icons) contains the drawings, design principles, pack format and gallery code. The license for the library’s original work is [AGPL-3.0-only](LICENSE). The third-party notices below travel with archives that include marks. Names and marks belong to their respective owners. Identifying a website does not imply affiliation, endorsement or permission to use its brand in another context.

## Interface

The core controls are original drawings. They share a 24-unit grid, round joins and a 1.6-unit stroke. See the [drawing principles](https://github.com/notinferred/icons/blob/main/PRINCIPLES.md) for the design references. Search aliases identify the same geometry.

The [additional controls](https://github.com/notinferred/icons/tree/main/collections) incorporate artwork and Material lookup names from UI Awesome 2.0.0, distributed with permission under AGPL-3.0-only.

## Websites

[services.json](services.json) lists each service’s domains, pack and public reference. A source can be an owner’s brand page, website or tab image, or a vector source. A drawing note describes a deliberate change. An entry marked `lettermark` uses a compact typographic interpretation. The collection does not distribute downloaded ICO or tab images.

| Entry in `services.json` | Drawing reference |
| --- | --- |
| No `art` field | [Simple Icons 16.41.0](https://github.com/simple-icons/simple-icons/tree/708f8d0e4e09029cd553a6158a8d5620b3696fad/icons), using the entry ID as the slug. Includes size, alignment, precision and small-size redraws. See the [CC0 text](licenses/simple-icons.md), [disclaimer](licenses/simple-icons-disclaimer.md) and individual source and brand links. |
| `lobe-icons/<slug>` | [LobeHub icons](https://github.com/lobehub/lobe-icons/tree/979a584b5e04a0354532c3ec296092ce57d9a9c9), from `@lobehub/icons-static-svg` 1.107.0. The monochrome contours are combined, optically sized and simplified. See the [MIT notice](licenses/lobe-icons.txt). |
| `original` | A library drawing or lettermark based on the linked reference. Interpretations may differ from the current owner’s artwork. |
| `owner` | The owner’s artwork fitted to this grid. The JSON preserves its silhouette in one ink. SVGs can retain a separate brand accent. The reference is the corresponding symbol or tab image. The drawing note records the identifying detail. |

Owner artwork includes the [Apache oak leaf](https://www.apache.org/foundation/press/kit/), [Docker’s Moby](https://www.docker.com/company/newsroom/media-resources/), [LangChain](https://www.langchain.com/brand-assets), [n8n](https://blog.n8n.io/n8n-brand-refresh-2026/), [OpenRouter](https://openrouter.ai/blog/announcements/brand-refresh/), [Spotify](https://newsroom.spotify.com/media-kit/logo-and-brand-assets/) and the [Stack Overflow network](https://meta.stackexchange.com/questions/419259/how-we-talk-about-ourselves-and-to-you). The Docker mark belongs to Docker, Inc. Several references use the equivalent tab image to track changes to symbols shown in a brand guide or site header.

The [MassOutage](https://massoutage.com/) website drawing uses the silhouette of its [adaptive tab icon](https://massoutage.com/icon.svg). Both rings and the centre dot share one colour and transparent gaps.

For the following marks, the tab image identifies the site. The linked artwork supplies the curves used in the SVG.

| Mark | Artwork and placement |
| --- | --- |
| Bitbucket | Atlassian’s [product symbol](https://dam-cdn.atl.orangelogic.com/AssetLink/np0j8d765ebc4a778s3tdr6bc7avc301/fl_keep_metadata/logo-light_Bitbucket_mark-tile_inverse_RGB.svg) without the tile. |
| Datadog | The purple icon in [Datadog’s logo kit](https://www.datadoghq.com/about/resources/) uses the white background for the dog. The kit provides a separate white dog for dark backgrounds. |
| Grafana | The [Grafana project SVG](https://github.com/grafana/grafana/blob/main/public/img/grafana_icon.svg) supplies the flame and spiral. Follow the [Grafana Labs trademark policy](https://grafana.com/trademark-policy/) for brand use. |
| Mailchimp | The Freddie symbol in Intuit’s [Mailchimp icon](https://digitalasset.intuit.com/render/content/dam/intuit/mc-fe/en_us/images/dotcom/oneintuit2026-logos-mc-dotcom-inapp/iconLeading_mailchimp.svg). Use the [complete Mailchimp artwork](https://mailchimp.com/about/brand-assets/) for the company logo. |
| Okta | The circular symbol from [Okta’s site header](https://www.okta.com/content/dam/okta---digital/en_us/images/header/logos/okta.svg). |
| PostgreSQL | The [single-colour elephant](https://wiki.postgresql.org/wiki/Logo) uses filled contours for the original strokes. PostgreSQL and the elephant logo are trademarks of the PostgreSQL Community Association of Canada. See the [trademark policy](https://www.postgresql.org/about/policies/trademarks/). |
| Signal | The black symbol from the [Signal logo kit](https://signal.org/brand/). See the minimum size and clear space in the [Signal entry](services.json). |
| Slack | The drops and bars follow [Slack’s symbol](https://a.slack-edge.com/1f40066/marketing/img/nav/logo.svg). The [media kit](https://slack.com/media-kit) provides the colour versions. |

## Tools and platforms

[Tool entries](https://github.com/notinferred/icons/blob/main/tools.json) follow the same source and drawing conventions. Entries without an `art` field use Simple Icons 16.41.0 as above. Microsoft Edge uses [Simple Icons 8.15.0](https://github.com/simple-icons/simple-icons/blob/8.15.0/icons/microsoftedge.svg) under the [CC0 dedication](licenses/simple-icons.md). Entries marked `original` are small-size interpretations. A category archive carries its member records in `category.json`.

[OpenAI Codex](https://openai.com/codex/) uses the LobeHub Codex drawing under the MIT notice above. The [CronRadar](https://cronradar.com/) tool and website share the owner’s [asterisk and blue dot](https://cronradar.com/icon.svg), fitted together on the 24-unit grid. [Hangfire](https://www.hangfire.io/logo.svg) and [Quartz.NET](https://www.quartz-scheduler.net/favicon.svg) use the projects’ own symbols as references. For Node.js jobs, [BullMQ](https://bullmq.io/images/bullmq-logo.png) uses the charging bull from the project header. [node-cron](https://nodecron.com/node-cron.png) uses the loop and hexagon from the project site. Both have a separate compact drawing. The optional [small drawings](https://github.com/notinferred/icons/blob/main/small/notes.json) follow their standard entries’ credits.

Grunt uses the same Simple Icons outline at every size. Keep a label beside this detailed symbol at small sizes. For brand use, follow the [Grunt brand guide](https://gruntjs.com/grunt-brand-guide) and use the [original artwork](https://github.com/gruntjs/gruntjs.com/tree/main/src/media) with its colours, proportions and clear space intact.

[Google Antigravity](https://antigravity.google/), [OpenCode](https://opencode.ai/brand) and [Temporal](https://temporal.io/brand) use monochrome reductions of the owners’ artwork. Additional credits for the tools follow.

- [Apache Airflow](https://airflow.apache.org/), [Apache Kafka](https://kafka.apache.org/) and their logos are trademarks of the [Apache Software Foundation](https://www.apache.org/). The pinwheel has open seams between blades and the connected rings use simplified circles. See the [Apache License 2.0](licenses/apache-2.0.txt) and [trademark policy](https://www.apache.org/foundation/marks/).
- The [OpenTelemetry icon](https://github.com/cncf/artwork/blob/main/projects/opentelemetry/icon/black/opentelemetry-icon-black.svg) from the Cloud Native Computing Foundation artwork collection is scaled and rounded for this grid. See [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) and the [Linux Foundation trademark guidelines](https://www.linuxfoundation.org/legal/trademark-usage).
- The [Sidekiq circle](https://sidekiq.org/assets/2018/circle.svg) by [Sidekiq](https://sidekiq.org/about/) comes via Simple Icons. The resized and simplified drawing remains under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

The Linux drawing is a small interpretation of [Tux](https://github.com/torvalds/linux/blob/master/Documentation/images/logo.gif) by Larry Ewing, created with the GIMP. The classic Linode cubes use the [earlier Linode mark](https://github.com/simple-icons/simple-icons/blob/8.15.0/icons/linode.svg) as a reference. The current website uses the Akamai symbol.

The catalog is a recognition aid. Check the current brand guidelines with the owner when using a mark. For corrections, include the ID and a public reference in a [repository issue](https://github.com/notinferred/icons/issues).

## Lettering and gallery

- [Gantari v2.000](https://github.com/Lafontype/Gantari/releases/tag/v2.000) by Lafontype supplies the upright variable font, wordmark outlines and most lettermarks. The gallery serves the WOFF2 locally. [SIL Open Font License](licenses/gantari-OFL.txt).
- [Hepta Slab](https://github.com/mjlagattuta/Hepta-Slab), from `@fontsource-variable/hepta-slab` 5.3.0, supplies slab-serif outlines in selected lettermarks. [SIL Open Font License](licenses/hepta-slab-OFL.txt).
- [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono) is used for technical labels on the gallery. [SIL Open Font License](https://github.com/notinferred/icons/blob/main/licenses/jetbrains-mono-OFL.txt).
- The [notinferred](https://notinferred.com) wordmark, symbol and adaptive favicon identify the publisher. They come from the supplied Nested terms media kit and are separate from the icon collections.

Only vector path data, names and lookup keys appear in the compact icon packs.

## Additional tool credits

The tool comparison uses public project slugs as a research index. Artwork for entries without an `art` field comes from the pinned Simple Icons edition listed above. Each project’s source and available guidance appear in `tools.json`. Normalisation includes uniform scaling, optical placement, curve simplification, precision changes and, where noted, a compact alternative. These changes do not transfer ownership. Project-specific notices apply to the individual SVGs.

The Jira, Jira Service Management, Opsgenie and Confluence product glyphs come from [@atlaskit/logo 23.4.1](https://www.npmjs.com/package/@atlaskit/logo/v/23.4.1), copyright 2019 Atlassian Pty Ltd, under the [Apache License 2.0](licenses/apache-2.0.txt). The standalone glyphs omit the launcher plates and have been rescaled and rounded. The Google Chat drawing uses the [Google Workspace](https://workspace.google.com/products/chat/) 2026 speech bubble, with an open smile and a separate upper band.

The Gantari initials for Mercurial, Quasar, Ren’Py, Sass, Tauri and Weblate are typographic fallbacks. They include no project artwork. The R tool reuses the existing R Project lettermark. The standard Gulp logotype comes via Simple Icons. Its compact cup is a separate drawing.

| Project and source | Credit | Terms for this drawing |
| --- | --- | --- |
| [Apache Spark](https://apache.org/logos) | Apache Software Foundation | [Apache 2.0](licenses/apache-2.0.txt) |
| [Forgejo](https://codeberg.org/forgejo/meta/raw/branch/readme/branding/logo/forgejo-monochrome.svg) | Forgejo contributors | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [Gentoo](https://wiki.gentoo.org/wiki/Project:Artwork/Artwork#Variations_of_the_.22g.22_logo) | Gentoo Foundation | [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/) |
| [GIMP](https://gitlab.gnome.org/GNOME/gimp-data/-/blob/e62f1905dcef7ec831ea6c052bb035eb37eaa69e/images/logo/gimp-logo-unicolor.svg) | GIMP contributors | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [Gleam](https://gleam.run) | Gleam project | [Apache 2.0](licenses/apache-2.0.txt) |
| [Harbor](https://github.com/cncf/artwork/blob/ff2b2b5216e22f001ddd444ca580c484dd10302e/projects/harbor/icon/black/harbor-icon-black.svg) | Harbor project, CNCF | [Linux Foundation trademark guidance](https://www.linuxfoundation.org/legal/trademark-usage) |
| [Inkscape](https://inkscape.org/gallery/=inkscape-branding/inkscape-brand-assets/) | Inkscape project | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| [Jekyll](https://github.com/jekyll/brand/blob/8302ad3ecf045054a095020729a8d2cc7005faf8/jekyll-logo-black.svg) | Jekyll project | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| [JHipster](https://github.com/jhipster/jhipster-artwork/blob/1085d85ab6d819b9ef7f6cc710ec8a4977b95e90/logos/JHipster%20bowtie.svg) | JHipster project | [Apache 2.0](licenses/apache-2.0.txt) |
| [NgRx](https://ngrx.io) | NgRx contributors | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| [NixOS](https://brand.nixos.org/logos/nixos-logomark-black-flat-minimal.svg) | NixOS contributors | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| [OCaml](https://ocaml.org/logo) | OCaml project | [Unlicense](licenses/Unlicense.txt) |
| [PureScript](https://github.com/purescript/logo/tree/1e7a57affdaeaf88ff594c08bd2b5a78fe2ed13c) | PureScript contributors | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| [RocksDB](https://github.com/facebook/rocksdb/blob/9ed96703d11a1cf4af0e1c1db0e4a6057a8e5d42/docs/static/logo.svg) | RocksDB contributors | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| [Rocky Linux](https://github.com/rocky-linux/branding/blob/94e97dd30b87d909cc4f6a6838a2926f77f9ac47/logo/src/icon-black.svg) | Rocky Enterprise Software Foundation | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [Solidity](https://docs.soliditylang.org/en/v0.8.6/brand-guide.html) | Solidity contributors | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| [Storybook](https://github.com/storybookjs/brand/tree/6f4d67f65f8275c53c310a73a8da6c6e96c8488c) | Storybooks | [MIT](licenses/tool-notices.txt) |
| [TypeORM](https://github.com/typeorm/typeorm/blob/e7649d2746f907ff36b1efb600402dedd5f5a499/resources/logo_big.png) | TypeORM | [MIT](licenses/tool-notices.txt) |
| [Vala](https://commons.wikimedia.org/wiki/File:Vala_Logo.svg) | Daniel Foré and Samuel Hewitt | [X11](licenses/tool-notices.txt) |
| [Vuetify](https://vuetifyjs.com/resources/brand-kit) | Vuetify, LLC | [MIT](licenses/tool-notices.txt) |
| [WebGPU](https://www.w3.org/2023/02/webgpu-logos.html) | W3C WebGPU community | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| [Zig](https://github.com/ziglang/logo/blob/6446ba8e37a0651da720d8869e1ce9264fa0c0b9/zig-mark.svg) | Zig project | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |

Each adapted share-alike drawing retains its listed license, including its compact alternative. The copyright notices and permission texts for the MIT and X11 drawings accompany the downloadable files. Check the owner’s guidance for the intended use and minimum size.
