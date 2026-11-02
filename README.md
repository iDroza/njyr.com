# NJYR & Co. website

## Live reference homepage

The current live site at https://njyr.com is the NJYR & Co. homepage, built from the reference design requested on November 2, 2026. The branding pass retains the existing figures for the next content pass, as explicitly requested. Run `npm run dev:reference` for local editing, or `npm run build:reference` to generate `dist-reference/`. Cloudflare Pages project `njyr-com` deploys that output from `main` in `iDroza/njyr.com`.

See [reference/README.md](reference/README.md) for editing and [reference/COVERAGE.md](reference/COVERAGE.md) for scope and verification. The original Astro scaffold described below remains intact in `src/`; its commands still work independently. Its older deployment instructions do not describe the currently active reference homepage.

Astro, TypeScript, and Markdown infrastructure for the pages in [TODO.md](TODO.md). All 21 requested pages have draft scaffolds, routes, metadata, and build briefs. The actual page content, quizzes, inquiry delivery, and final design are still to be built.

## Start working

Use Node 24 (or Node 22.12+).

```sh
npm ci
npm run dev
```

- Site: <http://127.0.0.1:4321/>
- Page directory and briefs: <http://127.0.0.1:4321/_dev/pages/>
- Shared component library: <http://127.0.0.1:4321/_dev/components/>

The development server reloads as you edit. The page directory shows every content file, route, template, status, and build brief. The component library demonstrates the shared styles, buttons, cards, FAQs, and calls to action.

## Build a page

For a page already on the list, edit its file in `src/content/pages/`. For a new page:

```sh
npm run page:new -- --title "Moving Checklist" --slug moving-checklist --kind article --group resources
```

The command creates a draft, validates its metadata, and refuses to overwrite an existing file. The page automatically appears at `/moving-checklist/` in development. No route file is needed. Add its task to `TODO.md` if it belongs in the project backlog.

```yaml
---
title: Moving Checklist
description: Organize your move with a practical checklist for the weeks before and after moving day.
kind: article
group: resources
status: draft
related: [buyers-guide, home-ownership]
brief:
  - Define the audience and prepare useful moving guidance.
---
```

Write Markdown below the frontmatter. Start sections with `##`; the shared layout supplies the page's H1. Article pages generate an on-page table of contents from those headings. Related cards and navigation are filtered to pages available in the current build.

| Field                  | Purpose                                                                        |
| ---------------------- | ------------------------------------------------------------------------------ |
| `title`, `description` | Page heading, metadata, and cards; validated at build time                     |
| `kind`                 | `home`, `standard`, `hub`, `article`, `quiz`, `contact`, `service`, or `legal` |
| `group`                | `main`, `resources`, or `legal`; authoring organization                        |
| `status`               | `draft` or `published`                                                         |
| `eyebrow`              | Optional label above the title                                                 |
| `related`              | Content IDs for related pages                                                  |
| `brief`                | Internal build notes, shown only in the development directory                  |

The kinds share a base layout; `article` adds a table of contents and `home` uses the homepage hero spacing. Quiz, contact, and service kinds identify planned experiences; they do not supply finished interactive features.

## Add interactive features

Put a page-specific Astro component in `src/features/` and register it by content ID in `src/features/registry.ts`:

```ts
import BuyerQuiz from './BuyerQuiz.astro';

export const pageFeatures = {
  'buyer-quiz': BuyerQuiz,
};
```

The shared content layout renders the component and passes it `page`. An Astro component can include a scoped browser script, or a framework island if a future feature justifies installing a framework integration. Keep its metadata and publishing status in the Markdown file. This avoids duplicate routes and preserves the same draft behavior.

Before building lead forms, choose the real delivery endpoint and consent requirements. Keep credentials server-side, validate submissions on the server, add spam protection, and show success only after delivery is confirmed. No database, CRM, email provider, tracking, or authentication is connected yet.

## Shared foundations

| Location                   | What to change                                                  |
| -------------------------- | --------------------------------------------------------------- |
| `src/config/site.mjs`      | Site identity, canonical origin, navigation references          |
| `src/styles/tokens.css`    | Colors, typeface, content width, spacing, radii                 |
| `src/styles/global.css`    | Responsive shared styles and content typography                 |
| `src/components/`          | Header, footer, buttons, sections, cards, FAQ, breadcrumbs, CTA |
| `src/layouts/`             | Shared document metadata and content composition                |
| `src/content/pages/`       | Page content and metadata; the page registry                    |
| `src/lib/page-schema.mjs`  | Content validation and route rules                              |
| `src/features/registry.ts` | Optional page-specific functionality                            |
| `src/pages/`               | Automatic routes, homepage fallback, 404, sitemap, robots       |
| `public/`                  | Files copied unchanged into each build                          |
| `scripts/`, `tests/`       | Authoring commands, output checks, and regression tests         |

The foundation retains the existing black, white, and purple direction. Tokens can change the visual system without editing every page. It uses system fonts, semantic landmarks, a skip link, visible focus styles, native mobile navigation/disclosures, and reduced-motion support. Ordinary content pages require no client JavaScript.

## Preview and production

| Command                  | Behavior                                                                  |
| ------------------------ | ------------------------------------------------------------------------- |
| `npm run dev`            | Live development, all drafts, and `/_dev/` tools                          |
| `npm run build:preview`  | Builds drafts and development tools to `.preview/`; every page is noindex |
| `npm run preview:drafts` | Serves `.preview/` locally after a preview build                          |
| `npm run build`          | Validates content and builds only published content to `dist/`            |
| `npm run preview`        | Serves the production `dist/` locally                                     |

Both preview servers use port 4321; run one at a time.

Set a page to `status: published` only when its content and behavior are complete. Production builds omit draft routes, draft navigation links, related draft cards, and development tools. The sitemap contains exactly the published pages. Until the homepage is published, `/` uses a small noindex holding page. Preview builds are for local review; noindex is not access control.

For a static host, use Node 24, install with `npm ci`, build with `npm run build`, and serve **`dist/`** at the domain root. Configure the host to serve clean directory URLs and use `404.html` with a 404 status. The site origin lives in `src/config/site.mjs`. Hosting and deployment have not been changed.

The original root `index.html` is retained as a legacy reference. It is **not** the Astro entry point and should not be served as the new build. Edit `src/`, never generated `dist/` or `.preview/` files.

## Verification

```sh
npm run verify
```

This checks content and TypeScript, runs schema/scaffolding/publishing tests, builds production and draft previews, then checks generated HTML, local links and anchors, assets, metadata, draft exclusion, sitemap, and robots behavior. The publishing test uses an isolated temporary fixture and leaves the page drafts unchanged.

For browser checks:

```sh
npx playwright install chromium
npm run test:browser
```

Run `npm run build:preview` first (or `npm run verify`). Tests start and stop their own preview server. They cover desktop/mobile navigation, opening drafts, keyboard FAQ operation, overflow, and the 404 path. The `PLAYWRIGHT_CHROMIUM_EXECUTABLE` environment variable can point to an existing Chromium-based browser when needed.

`npm run format` formats source; `npm run format:check` verifies formatting. GitHub Actions runs verification and browser tests when the workflow is pushed. It does not deploy.

Framework references: [Astro content collections](https://docs.astro.build/en/guides/content-collections/) and [Astro configuration](https://docs.astro.build/en/reference/configuration-reference/).
