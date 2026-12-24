# Releasing Icons

This is a manual process. Building archives, deploying the gallery, publishing to npm and creating a GitHub release are separate operations. The current preview uses download URLs on the project site.

## Prepare a version

1. Choose a semantic version in [packages/versions.json](packages/versions.json). The main packages and developer tools move together. Lab has its own version. Keep existing font codepoints, public import paths and aliases working.
2. Update [CHANGELOG.md](CHANGELOG.md) with additions, changed drawings, fixes, breaking changes, contributor credits, relevant pull requests and a comparison link to the previous tag where available. Include the control SVG and font ZIPs. Keep prerelease status explicit.
3. Update the install example in [README.md](README.md). Use the [package guide](packages/README.md#build-and-test) for prerequisites. Run from the root on a clean, reviewed branch.

```sh
npm run setup:packages
npm run build:packages
npm run check:packages -- --browsers
npm run check:font
```

The archive builder verifies every package’s member list, version and SHA-512 integrity. Inspect the generated READMEs and license notices. The static package includes the SVGs and fonts. Main adapters need only the supported peer framework. Lab and the developer tools stay separate from consumer imports.

## Pin the downloads

```sh
node packages/pin.mjs
npm run verify
node collections/check-render.mjs
npm run check:catalog
npm run build:site
```

The pin command appends versioned filenames and digests to [packages/downloads.json](packages/downloads.json). Reusing a published URL for different bytes fails. If a shared file changed, check every affected track, including Lab. Record any change under a new version.

A gallery build uses the matching archives from `.artifacts/downloads/` when present. With a clean checkout the offline gallery links to the hosted archives. The deployment build restores any absent historical archives from the site and checks their SHA-256 digests. Supply the locally built files for a new version before its first deployment. The deployment build also reproduces [retained website packs](retained-packs.json) from their Git revisions.

## Set up website requests

The [website address](README.md#ask-for-one-website) needs a D1 database for its counts. Create it once, before the first deployment that includes the Worker:

1. Run `npx wrangler@4 d1 create notinferred-icons-counts`.
2. Add the `database_id` it prints to the `COUNTS` entry in [wrangler.jsonc](wrangler.jsonc).
3. Run `npx wrangler@4 d1 migrations apply notinferred-icons-counts --remote`. Repeat this step whenever `worker/migrations/` gains a file.

If the database or its table is missing, icons are still served and nothing is counted. After the first deployment, ask for a website and run `npm run counts` to confirm that it arrived.

Logs stay off in [wrangler.jsonc](wrangler.jsonc). An entry can carry the time and address of a request, which the README promises not to keep.

## Deploy the counts page

The [counts page](counts/wrangler.jsonc) is a separate Worker that reads the same database. Its hostname needs a Cloudflare Access application that allows only the owner. Create that first. The page answers 403 to any request that Access has not signed in.

Deploy it with `npx wrangler@4 deploy --config counts/wrangler.jsonc`, then confirm that a signed-out request to its hostname redirects to the sign-in page.

## Verify the site

Run a dry deployment and review the asset list. After deploying the site, check the manifest, ask for `/v1/github.com` and `/v1/example.com`, and test the actual hosted install commands against the same local build.

```sh
npm run check:packages -- --hosted --browsers
```

Check [the package selector](https://icons.notinferred.com/packages/), its direct links, ZIP downloads and [checksums](https://icons.notinferred.com/packages/SHA256SUMS.txt). Confirm the framework examples match the selected drawing. Keep previous version URLs available for lockfiles and existing projects.

## Registry and GitHub releases

For an approved registry release, verify the npm account and scope access first. Use the exact tested tarballs with public access. Keep prereleases on `next`, experimental Lab versions on `alpha` and stable releases on `latest`. Verify the registry versions and integrity values against the tested manifest before advertising an install by package name.

Create the corresponding tag at the tested revision. Use **Version X.Y.Z** as the main release title and **Lab X.Y.Z** for the independent experimental track. Mark previews as prereleases. Attach the versioned icon ZIP, font ZIP, package ZIP and checksum file to the main release. Include contributor credits, the list of changes and the full comparison link. Confirm that a clean installation from the advertised channel works.

If a regression appears, document it and ship a corrected version. Never replace the bytes of a published archive.
