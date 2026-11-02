# NJYR & Co. project guide

- This is an Astro static site. Read `README.md` for commands and structure.
- `src/content/pages/*.md` is the page registry. Add content with `npm run page:new -- --title "Title" --slug page-name`; don't duplicate URLs and metadata in separate registries.
- The original root `index.html` is a legacy reference. The new application lives in `src/`, and production output is `dist/`.
- Edit shared components, layouts, and CSS tokens before duplicating markup or styles.
- Page-specific interactive components belong in `src/features/`, registered by page ID in `registry.ts`.
- Keep unfinished pages in `status: draft`. Development and `.preview/` include drafts; production excludes them. Build briefs belong in frontmatter, not public copy.
- A scaffold is not a completed page. Leave the corresponding `TODO.md` item unchecked until its content and functionality are finished.
- Use verified company facts and contact information. Do not invent team biographies, licensing details, listings, testimonials, service claims, or legal policy behavior.
- Run `npm run verify` after infrastructure/routing/content-schema changes. Run the browser tests after changing navigation, responsive layouts, or interactions.
- Never hand-edit generated `dist/`, `.preview/`, `.astro/`, or `node_modules/` output. Do not store secrets in source or public assets.
