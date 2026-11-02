import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import { load } from 'cheerio';

const root = path.resolve('dist-reference');
const files = await readdir(root, { recursive: true });
const available = new Set(files.map((file) => file.replaceAll(path.sep, '/')));
const issues = [];
let references = 0;
function checkLink(value, from, anchor = false) {
  if (!value || value.startsWith('data:')) return;
  const url = new URL(value, `https://local.test/${from}`);
  if (url.origin !== 'https://local.test') {
    issues.push(`${from}: external active reference ${value}`);
    return;
  }
  const target = decodeURIComponent(url.pathname.slice(1)) || 'index.html';
  const resolved = target.endsWith('/') ? `${target}index.html` : target;
  if (!available.has(resolved)) issues.push(`${from}: missing ${value}`);
  if (
    anchor &&
    url.hash &&
    !['#', '#search', '#contact-us', '#footnote1'].includes(url.hash)
  ) {
    const html = documents.get(resolved);
    if (
      html &&
      !html('[id]')
        .toArray()
        .some(
          (el) => html(el).attr('id') === decodeURIComponent(url.hash.slice(1)),
        )
    )
      issues.push(`${from}: missing anchor ${value}`);
  }
  references++;
}
const documents = new Map();
for (const file of files.filter((file) => file.endsWith('.html'))) {
  const relative = file.replaceAll(path.sep, '/');
  documents.set(relative, load(await readFile(path.join(root, file), 'utf8')));
}
for (const [file, $] of documents) {
  assert.equal($('h1').length, 1, `${file}: one H1`);
  assert.equal($('main').length, 1, `${file}: one main`);
  assert.equal($('meta[name=robots]').attr('content'), 'noindex,nofollow');
  assert.equal(
    $('iframe,object,embed,form[action],[formaction]').length,
    0,
    `${file}: remote integration`,
  );
  assert.equal($('script:not([src])').length, 0, `${file}: inline scripts`);
  const policy = $('meta[http-equiv="Content-Security-Policy"]').attr(
    'content',
  );
  assert.ok(
    policy.includes("connect-src 'none'") &&
      policy.includes("form-action 'none'"),
  );
  for (const el of $(
    'a[href],link[href],img[src],script[src],source[src],video[src]',
  ).toArray()) {
    checkLink($(el).attr('href') ?? $(el).attr('src'), file, $(el).is('a'));
  }
  for (const el of $('[style]').toArray()) {
    for (const match of $(el)
      .attr('style')
      .matchAll(/url\(["']?([^)'"\s]+)["']?\)/g))
      checkLink(match[1], file);
  }
  for (const el of $('*').toArray())
    for (const name of Object.keys(el.attribs || {}))
      assert.ok(!/^on/i.test(name), `${file}: event handler attribute`);
}
for (const file of files.filter((file) => file.endsWith('.css'))) {
  const css = await readFile(path.join(root, file), 'utf8');
  for (const match of css.matchAll(/url\(["']?([^)'"\s]+)["']?\)/g)) {
    if (!match[1].startsWith('#'))
      checkLink(match[1], file.replaceAll(path.sep, '/'));
  }
}
const manifest = JSON.parse(
  await readFile('reference/app/content/asset-manifest.json', 'utf8'),
);
for (const asset of manifest) checkLink(asset.file, 'index.html');
assert.equal(issues.length, 0, issues.join('\n'));
console.log(
  `Reference homepage: ${documents.size} routes, ${references} local links/assets, ${manifest.length} captured assets verified; production integrations disabled.`,
);
