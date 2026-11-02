import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { load } from 'cheerio';
import { readPages } from './content.mjs';
import { pagePath } from '../src/lib/page-schema.mjs';
import { site } from '../src/config/site.mjs';

const [directory, mode] = process.argv.slice(2);
if (!directory || !['production', 'preview'].includes(mode))
  throw new Error(
    'Usage: node scripts/check-build.mjs <directory> <production|preview>',
  );
const root = path.resolve(directory);
const preview = mode === 'preview';
const failures = [];
function check(condition, message) {
  if (!condition) failures.push(message);
}
async function filesUnder(folder) {
  const entries = await readdir(folder, { withFileTypes: true });
  return (
    await Promise.all(
      entries.map((item) =>
        item.isDirectory()
          ? filesUnder(path.join(folder, item.name))
          : path.join(folder, item.name),
      ),
    )
  ).flat();
}
const files = await filesUnder(root);
const fileSet = new Set(files);
const documents = new Map();
for (const file of files.filter((file) => file.endsWith('.html'))) {
  const relative = path.relative(root, file).replaceAll(path.sep, '/');
  const route =
    relative === 'index.html'
      ? '/'
      : relative.endsWith('/index.html')
        ? `/${relative.slice(0, -10)}`
        : `/${relative}`;
  const $ = load(await readFile(file, 'utf8'));
  documents.set(file, $);
  check(
    $('title').length === 1 && $('title').text().length > 0,
    `${route}: missing/duplicate title`,
  );
  check($('h1').length === 1, `${route}: expected one H1`);
  check($('main').length === 1, `${route}: expected one main landmark`);
  check(
    $('meta[name="description"]').attr('content')?.length >= 30,
    `${route}: missing description`,
  );
  check(
    $('link[rel="canonical"]').attr('href') === new URL(route, site.url).href,
    `${route}: wrong canonical`,
  );
  check($('html').attr('lang') === site.language, `${route}: missing language`);
  if (preview || route === '/404.html')
    check(
      $('meta[name="robots"]').attr('content') === 'noindex,nofollow',
      `${route}: expected noindex`,
    );
  const ids = $('[id]')
    .map((_, element) => $(element).attr('id'))
    .get();
  check(new Set(ids).size === ids.length, `${route}: duplicate element IDs`);
  $('script[type="application/ld+json"]').each((_, element) => {
    try {
      JSON.parse($(element).html());
    } catch {
      failures.push(`${route}: invalid JSON-LD`);
    }
  });
  if (!preview)
    check(
      !route.startsWith('/_dev/') &&
        $('.preview-bar, .draft-notice').length === 0,
      `${route}: development content leaked into production`,
    );
}
for (const [file, $] of documents) {
  const relative = path.relative(root, file).replaceAll(path.sep, '/');
  const route =
    relative === 'index.html'
      ? '/'
      : relative.endsWith('/index.html')
        ? `/${relative.slice(0, -10)}`
        : `/${relative}`;
  for (const element of $(
    'a[href], link[href], img[src], script[src], source[src]',
  ).toArray()) {
    const reference = $(element).attr('href') ?? $(element).attr('src');
    if (!reference || /^(mailto:|tel:|data:)/.test(reference)) continue;
    const url = new URL(reference, new URL(route, site.url));
    if (url.origin !== new URL(site.url).origin) continue;
    const pathname = decodeURIComponent(url.pathname);
    const target = path.resolve(
      root,
      `.${pathname.endsWith('/') ? `${pathname}index.html` : pathname}`,
    );
    check(fileSet.has(target), `${route}: missing local target ${reference}`);
    if (url.hash && documents.has(target)) {
      const anchor = decodeURIComponent(url.hash.slice(1));
      check(
        documents
          .get(target)('[id]')
          .toArray()
          .some(
            (element) => documents.get(target)(element).attr('id') === anchor,
          ),
        `${route}: missing anchor ${reference}`,
      );
    }
  }
}
const pages = await readPages();
for (const page of pages) {
  const target = path.join(
    root,
    page.id === 'home' ? 'index.html' : `${page.id}/index.html`,
  );
  check(
    fileSet.has(target) ===
      (preview || page.id === 'home' || page.data.status === 'published'),
    `${page.id}: wrong draft inclusion`,
  );
  if (documents.has(target))
    check(
      documents.get(target)('meta[name="robots"]').attr('content') ===
        (preview || page.data.status === 'draft'
          ? 'noindex,nofollow'
          : 'index,follow'),
      `${page.id}: wrong indexing policy`,
    );
}
check(
  fileSet.has(path.join(root, '_dev/pages/index.html')) === preview,
  'Page directory visibility is wrong',
);
check(
  fileSet.has(path.join(root, '_dev/components/index.html')) === preview,
  'Component library visibility is wrong',
);
const sitemap = load(await readFile(path.join(root, 'sitemap.xml'), 'utf8'), {
  xml: true,
});
const locations = sitemap('loc')
  .map((_, element) => sitemap(element).text())
  .get()
  .sort();
const expected = preview
  ? []
  : pages
      .filter((page) => page.data.status === 'published')
      .map((page) => new URL(pagePath(page.id), site.url).href)
      .sort();
check(
  JSON.stringify(locations) === JSON.stringify(expected),
  'Sitemap must contain exactly the published pages',
);
const robots = await readFile(path.join(root, 'robots.txt'), 'utf8');
check(
  preview
    ? robots.includes('Disallow: /')
    : robots.includes(`Sitemap: ${site.url}/sitemap.xml`),
  'Unexpected robots policy',
);
if (failures.length) {
  console.error(failures.join('\n'));
  process.exitCode = 1;
} else
  console.log(
    `${mode}: verified ${documents.size} HTML pages, local links/assets, metadata, draft isolation, sitemap, and robots.`,
  );
