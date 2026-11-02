# NJYR & Co. homepage

This is the homepage-only phase requested for NJYR. The November 2 branding pass replaces visible Blackstone branding with NJYR & Co. and removes the reference footer. At the user's explicit direction, the existing figures and other content remain for the following pass; they are not verified NJYR company facts. The user confirmed permission to reuse the source material.

## Run locally

From `C:\Users\guerr\Documents\njyr.com`, use Node 24:

```sh
npm ci
npm run dev:reference
```

Open http://127.0.0.1:4322. To check a static build:

```sh
npm run build:reference
npm run test:reference
npm run preview:reference
```

## Edit

- `app/content/home.html`: editable homepage sections.
- `app/content/header.html` and `footer.html`: shared navigation and footer.
- `app/layouts/ReferenceLayout.astro`: document shell, local dialogs, metadata and security policy.
- `public/brand/`: editable NJYR SVG artwork and favicon.
- `public/reference.js` and `reference.css`: local interaction behavior and CSS adjustments.
- `public/blackstone/`: 25 captured images, fonts and stylesheets; source URLs are recorded in `app/content/asset-manifest.json`.
- `app/content/links.json`: 78 source destinations rewritten to filler pages.
- `app/pages/preview.astro`: shared filler page; `?page=` supplies its heading.
- `astro.reference.config.mjs`: separate application/build configuration.

The original work in `src/`, `public/`, and the legacy root `index.html` is preserved. Do not switch the hosting output back to `dist/` until intentionally replacing the reference homepage with the original app.

`scripts/import-reference-home.mjs` is an archival importer for the locally captured source. Do not rerun it over the branded fragments: it restores the original reference content. The capture is intentionally excluded from Git. Normal editing and builds use the committed sanitized fragments and assets, with no dependency on Blackstone or the capture folder.

## Hosting

GitHub: https://github.com/iDroza/njyr.com

Cloudflare Pages: existing `njyr-com` project, production branch `main`, root repository directory, build command `npm run build:reference`, output `dist-reference`, Node 24. Git pushes trigger its connected build. GitHub Actions additionally checks the original scaffold and reference build.

All runtime assets are served locally. Search searches the filler-page directory. The subscription form validates locally and reports that nothing was sent. No login, production form, tracking or third-party embed is connected. `noindex` and robots exclusions are set for this reference phase; these are not access controls.

The pre-change backup is outside the repository at `C:\Users\guerr\Documents\Codex\2026-11-02\build-a-complete-working-local-clone\work\njyr-backup-20261102`, including Git history and the existing uncommitted source. Reproducible dependency/build directories were excluded.
