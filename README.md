<p align="center">
  <a href="https://icons.notinferred.com/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="identity/notinferred-reverse.svg">
      <img alt="Icons by notinferred" src="identity/notinferred.svg" width="220" height="40">
    </picture>
  </a>
</p>

# Icons

[Gallery](https://icons.notinferred.com/) · [Download](https://icons.notinferred.com/#packs) · [Drawing grid](https://icons.notinferred.com/grid/) · [Design principles](https://icons.notinferred.com/principles/) · [Credits](SOURCES.md)

**2,344 SVGs for interfaces, websites and developer tools.** Pick a control, look up a site by domain or find a product by name. Every drawing uses a 24 × 24 view box and inherits `currentColor`. The library includes 45 alternate drawings for small sizes.

| Collection | Drawings | Gzipped JSON | Downloads |
| --- | ---: | ---: | --- |
| [Interface](https://icons.notinferred.com/#interface) | 512 | 16.7 KB | [SVG ZIP](https://icons.notinferred.com/icons-interface.zip) · [JSON](https://icons.notinferred.com/interface.json) |
| [Additional controls](https://icons.notinferred.com/ui/) | 597 | 136.6 KB | [SVG ZIP](https://icons.notinferred.com/icons-ui.zip) · [JSON](https://icons.notinferred.com/ui.json) |
| [Core websites](https://icons.notinferred.com/#services) | 100 | 23.0 KB | [SVG ZIP](https://icons.notinferred.com/icons-core.zip) · [JSON](https://icons.notinferred.com/core.json) |
| Extra websites | 834 | 168.1 KB | [SVG ZIP](https://icons.notinferred.com/icons-extra.zip) · [JSON](https://icons.notinferred.com/extra.json) |
| [Tools and platforms](https://icons.notinferred.com/#tools) | 301 | 85.5 KB | [SVG ZIP](https://icons.notinferred.com/icons-tools.zip) · [JSON](https://icons.notinferred.com/tools.json) |

The two website collections cover 1,006 exact hostnames. Related sites can share one drawing. A named product such as `gemini.google.com` can have its own. Some services use compact lettermarks. The [manifest](https://icons.notinferred.com/manifest.json) gives the current counts, byte sizes and SHA-256 digests.

[Open the drawing grid](https://icons.notinferred.com/grid/#globe) or [download the SVG template](https://icons.notinferred.com/icons-grid.svg). Each of the 512 core controls has a keyline, family notes, measured spacing and results at eight sizes. The [size study](research/README.md) compares nine stroke weights. The [construction study](research/construction.md) covers junctions and separate rules for controls, websites, tools, lettering and product identities.

## Additional UI drawings

[Compare 963 UI Awesome names](https://icons.notinferred.com/ui/) in 25 themes. The optional pack adds 597 drawings to the 512 core controls. The other 366 names reuse core drawings, including [Key](https://icons.notinferred.com/ui/#key). [Updated](https://icons.notinferred.com/ui/?show=updated) shows seven changes to existing controls. [Refined](https://icons.notinferred.com/ui/?show=refined) shows the new drawings with visible edits. Use **Grid** to inspect the edges of [Skiing](https://icons.notinferred.com/ui/?grid=1#skiing) or [Bridge](https://icons.notinferred.com/ui/?grid=1#bridge).

The [coverage CSV](https://icons.notinferred.com/ui/coverage.csv) lists every source ID, theme, decision, destination and Material alias. Of the 453 drawings in Added, 440 keep the supplied geometry and 13 have encoding corrections without visible changes.

For all 963 names in one ZIP, choose [Standard](https://icons.notinferred.com/icons-ui-standard.zip), [Regular](https://icons.notinferred.com/icons-ui-regular.zip), [Bold](https://icons.notinferred.com/icons-ui-bold.zip) or [Editable](https://icons.notinferred.com/icons-ui-editable.zip). Each includes the same 1,128 Material name mappings. See the [format and source notes](collections/README.md) for paths, aliases and stroke settings.

## Find related drawings

[Alert channels](https://icons.notinferred.com/#category/alert-channels) groups five on-call services and six chat platforms. Open **Categories → Integrations** to find this set alongside Monitoring and APIs. The [11-mark ZIP](https://icons.notinferred.com/icons-alert-channels.zip) includes the source notes and credits. The search spans existing categories.

[Browse 95 categories](https://icons.notinferred.com/#categories) across interface, development and everyday sites. Search by subject, action, tool, name or exact hostname. Each drawing links to its categories and related icons. Each category has a direct link and its own ZIP.

For a scheduled job, start with [Calendar clock](https://icons.notinferred.com/#interface/calendar-clock) in [Dates & time](https://icons.notinferred.com/#category/time). Follow [Monitoring & analytics](https://icons.notinferred.com/#category/monitoring) to check a heartbeat, inspect a run or pause a monitor. [CronRadar](https://icons.notinferred.com/#tools/cronradar) links directly to the radar control and job runners including [BullMQ](https://icons.notinferred.com/#tools/bullmq) and [node-cron](https://icons.notinferred.com/#tools/nodecron).

**Related icons** shows close variants first. A product can link to a different symbol for its parent service, as [Claude Code](https://icons.notinferred.com/#tools/claudecode) does for Claude. Two names for the same shape share a drawing. For instance, [circle-stop](https://icons.notinferred.com/#interface/circle-stop) opens [stop](https://icons.notinferred.com/#interface/stop). Either name works in the gallery, the size comparison and the individual SVG URL.

[Dev tools](https://icons.notinferred.com/#dev-tools) brings together related entries across the core collections. For example, [Containers & orchestration](https://icons.notinferred.com/#category/containers) links Docker and Kubernetes to containerd and the generic container, cluster and registry controls. A category refers to each drawing by its existing key. The [ZIP](https://icons.notinferred.com/categories/containers.zip) preserves those folders so identical names in different families stay distinct.

The [published category index](https://icons.notinferred.com/taxonomy.json) groups drawings for browsing. The runtime packs stay independent of it. Use [the tool metadata](tools.json) for references and drawing notes. The hosted `tools.json` contains only the compiled path map, version and kind.

## Use an SVG

Find a drawing by name, alias or hostname. Open its preview to check it at 12–48 px, enlarge it on a grid, then choose **Copy SVG**. Inline the result and set the surrounding text colour. An SVG loaded through an image element has its own colour context.

- [Interface example](icons/interface/key.svg) uses a 1.6-unit stroke, round caps and joins, and no fill.
- [Website example](icons/services/spotify.svg) uses a solid path with transparent openings.
- [CronRadar](icons/tools/cronradar.svg) uses the owner’s blue dot. The tool and website JSON each keep the complete shape in one ink. To restore the accent with [the SVG helper](lib/drawing.mjs), pass `toSvg('tools', d, manifest.accents?.['tools/cronradar'])`.
- [MassOutage](https://icons.notinferred.com/#services/massoutage) keeps two tilted rings and a centre dot in [one ink](https://icons.notinferred.com/icons/services/massoutage.svg). Set the surrounding text colour to change all three together.
- Hide decorative repeats with `aria-hidden="true"`. Give a button that only shows an icon an accessible name for its action.

## Optional motion anchors

[Try a pose](https://icons.notinferred.com/grid/?motion=1#radar) or download a layered SVG from the grid. The [optional helper](lib/parts.mjs) works on the same paths used by the static packs. [Motion anchors](research/motion.md) describes the part names and coordinates.

```js
import { interfaceParts, poseAt } from './lib/parts.mjs'

// ui is the decoded interface.json pack.
const parts = interfaceParts({ pack: 'interface', id: 'radar', d: ui.icons.radar }, 16)
const sweep = parts.find(p => p.name === 'sweep')
poseAt(sweep, 0.5) // { transform: 'rotate(6 12 12)' }
```

## Inspect small sizes

Select a sample or **Compare sizes** in the gallery. The top row shows actual layout sizes. Pick 1× or 2× to inspect the pixel grid. [Keyboard at 16 px](https://icons.notinferred.com/#size/interface/keyboard/16) compares both drawings. [GitHub at 16 px](https://icons.notinferred.com/#size/services/github/16) compares its single vector with its rasterisation. A preview at small sizes is for inspection. Follow the owner's minimum size for placement.

The four core packs work on their own. The optional [small drawings](https://icons.notinferred.com/small.json) and [SVG ZIP](https://icons.notinferred.com/icons-small.zip) contain only the exceptions. The [notes](small/notes.json) explain each change. Use the same version of the catalog and the small drawings. For a local build, pass the standard path and optional path to the selector.

```js
import { readFile } from 'node:fs/promises'
import { drawingAtSize } from './lib/drawing.mjs'

const controls = JSON.parse(await readFile('dist/interface.json'))
const smallPack = JSON.parse(await readFile('dist/small.json'))
const path = drawingAtSize({
  d: controls.icons.keyboard,
  small: smallPack.icons['interface/keyboard']
}, 16)
```

Use the displayed width in CSS pixels, independent of screen density. At 19 px and above, or if there is no small drawing, the selector returns the standard path. The main **Copy SVG** and **Download** actions always give the standard drawing. The size comparison downloads the version in use.

## Build locally

Use Node.js 22.2 or later. Building and testing are offline and need no package install.

```sh
npm run build:interface
npm run build
npm run preview
```

The first command reads only the interface sources and writes `dist-interface/`. The second builds the full gallery, SVG archives, packs, manifest and comparison snapshot in `dist/`. The preview command builds and serves a live local copy at the loopback address it prints. Set `PORT` to select a port. Stop it with Ctrl+C.

Interface JSON holds an `icons` map from ID to path and a separate `aliases` map from older names to IDs. Website JSON contains a version, a pack kind and rows of `[id, hostnames, path]`. Titles, notes, source links, upstream fingerprints and fonts stay out of these runtime files. [Former website IDs](service-aliases.json) keep gallery links and direct SVG downloads working after a consolidation.

## Keep lookups local

Bundle the interface and core packs. Offer the entire extra collection on an explicit action. A lookup never initiates a request, and the loader receives no site name. Use the kind or a neutral fallback for a miss. Keep the origin visible and use the host application's existing origin rules for all access decisions.

The following example runs from the repository root after a build, in a Node ES module. The local files stand in for an app's bundled resources and optional download.

```js
import { readFile } from 'node:fs/promises'
import { createCatalog } from './lib/catalog.mjs'
import { toSvg } from './lib/drawing.mjs'

const local = name => readFile(new URL('./dist/' + name, import.meta.url))
const json = async name => JSON.parse(await local(name))
const pin = (await json('manifest.json')).files['extra.json']
const catalog = createCatalog(await json('core.json'), pin)

const mark = catalog.markForSite('github.com')
console.log(toSvg('services', mark.d))

// Run when the person chooses the extra collection.
await catalog.installExtras(() => local(pin.path))
console.log(catalog.markForSite('pypi.org').id)
```

- Pass a canonical ASCII hostname, without a port or URL. Matching is case-insensitive and exact. Try the exact host first. If appropriate, let the caller pass its independently determined registrable site as a second lookup. Never guess a site by removing labels.
- Pin the descriptor alongside the trusted core at build time. Fetch the same `pin.path` for everyone from the distribution origin without credentials, site parameters or referrer. Limit the decoded transfer to `pin.bytes`. The loader checks length, SHA-256, schema, paths and duplicate names before installing. Cache only verified bytes by digest. A failed install leaves the core intact and can be retried.
- `manifest.json` is a change signal. A remote checksum alone cannot establish trust. Refresh the pinned descriptor when adopting a reviewed catalog. The site serves the current packs and [retained versions](retained-packs.json) by digest. Keep the previous verified cache if a pinned path is unavailable.
- Browsing the gallery and searching its catalog happen locally after the page loads. A direct SVG download requests that specific asset. Use shared packs for private in-app lookups.

## Detect changes

Open [**Changes**](https://icons.notinferred.com/#changes) and choose **Remember this version**. On a later visit, a dot on Changes or the mobile menu signals a different catalog. Open Changes to see additions, removals, redraws, renames, pack moves and alias edits. The browser shows visible redraws side by side. It skips path cleanups with identical ink at 16, 24 and 144 px. The browser keeps one public catalog and its drawings on this device. It saves no search text or selections. Choose **Forget version** to remove it, or remember the current version to move the comparison forward.

**Check for updates** checks the live manifest from an open tab. **Save catalog** and **Open previous catalog** compare versions across devices. These files contain names, aliases, packs and checksums. File comparisons stay in the browser and use the checksums to flag redraws. The same comparison works from the command line against the current tree or another snapshot.

```sh
npm run changes -- previous/catalog.json
npm run changes -- previous/catalog.json dist/catalog.json
```

For the 663 website and tool marks following Simple Icons, unpack the [current reference release](https://www.npmjs.com/package/simple-icons/v/16.41.0) and the proposed release into local directories. Run `npm run references -- --marks ./baseline/package ./candidate/package`. It reads SVGs, attribution, metadata and notices. Review changed artwork against the owner’s symbol. A missing entry can indicate a rename. The comparison leaves all drawings untouched. Marks with other sources still need an owner check.

The upstream image check is a separate maintainer tool. With no arguments it only reports coverage. Offline checks read one file named exactly like its hostname from the chosen directory. Online checks explicitly contact the listed public sites. They never run as part of building, testing or using the gallery.

```sh
npm run references
npm run references -- --local ./tab-images
npm run review -- ./tab-images ./review.html docker.com github.com
npm run references -- --online cronradar.com docker.com
npm run references -- --online --all
```

[references.json](references.json) stores SHA-256 baselines and optional public source paths. A missing baseline is distinct from an unchanged image. Byte changes can reflect re-encoding. A changed link can indicate a new filename even while the former image still exists. A blocked request or unreadable response is inconclusive. Review the tab image and the owner’s current artwork before editing a drawing or accepting a new digest. No check replaces an SVG or writes a baseline.

For a site with a recorded set of tab links, `alternates` lists the other expected image paths. An empty list means the primary reference is the only one expected. A newly advertised SVG alongside an existing ICO also triggers review. For [CronRadar](https://icons.notinferred.com/#tools/cronradar), compare the public tab icon and the live header before updating the tool and website drawings together.

Open the local review sheet to compare the supplied file with the current drawing at 62 and 18 px. Omit the hostnames to include every matching local file. Shared references across different drawings are flagged. The sheet embeds the local images and must stay out of the published site and repository. Use a new filename each time.

## Contribute and verify

1. Read [PRINCIPLES.md](PRINCIPLES.md). Use a lowercase, hyphenated ID and one canonical drawing under `icons/interface/`, `icons/services/` or `icons/tools/`. Add a public reference in [services.json](services.json) or [tools.json](tools.json) for each mark. Keep entries sorted, explain redraws and assign every drawing to a category.
2. Check the entire family at actual sizes on dark and light grounds. Compare unchanged parts of the base and its variants in place. Add a shared shape to the [family tests](test/families.test.mjs) when introducing a new modifier. Use the larger grid to inspect paths and gaps.
3. For an optional small version, add the same relative filename under `small/` and a reason in [small/notes.json](small/notes.json). Keep all defining parts of the standard drawing.
4. For a new core interface control add it to [a drawing family](scripts/families.mjs). When an interface path changes, follow the [measurement instructions](research/README.md#how-to-repeat-it) and refresh both results. Compare the drawings and review the placement flags before committing.
5. Run `npm run verify`. It checks the drawings, metadata, lookup behaviour, change reports, builds and downloads. For the additional controls, [check the UI outlines in both browser engines](collections/README.md#how-the-selection-is-built).

The [Cloudflare configuration](wrangler.jsonc) builds and serves only `dist/` on icons.notinferred.com. Before changing a supported pack, record its previous revision and SHA-256 in [retained-packs.json](retained-packs.json). Run `npm run build:site` with Git, tar and the listed revisions available locally. It reproduces the previous pack bytes from those source files and stops if a digest differs. Preview a deployment with `wrangler deploy --dry-run`. Deploy the main site first. The [old hostname](redirect/wrangler.jsonc) serves an independent static 308 redirect. Verify the new domain and TLS before deploying that configuration. The old domain preserves paths and query strings. Browsers carry over fragments.

Original code and artwork use [AGPL-3.0-only](LICENSE). Third-party assets and marks have their own [credits and notices](SOURCES.md).
