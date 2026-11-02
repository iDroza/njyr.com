import fs from 'node:fs/promises';
import path from 'node:path';
import { load } from 'cheerio';

const root = path.resolve('reference/blackstone');
const destination = path.resolve('reference/app/content');
const assetDirectory = path.resolve('reference/public/blackstone');
await fs.mkdir(destination, { recursive: true });
await fs.mkdir(assetDirectory, { recursive: true });
const capture = JSON.parse(
  await fs.readFile(path.join(root, 'capture.json'), 'utf8'),
);
const source = load(
  await fs.readFile(path.join(root, 'pages/home.html'), 'utf8'),
);
const content = JSON.parse(
  await fs.readFile(path.join(root, 'home-content.json'), 'utf8'),
).content.rendered;
const assets = capture.assets;
const used = new Map();
const unresolved = new Set();
const links = new Map();
const originalOrigin = 'https://www.blackstone.com/';
function findAsset(value, base = originalOrigin) {
  if (!value || /^(data:|#)/.test(value)) return value;
  let url;
  try {
    url = new URL(value, base);
  } catch {
    return '';
  }
  const asset =
    assets.find((a) => a.url === url.href) ||
    assets.find((a) => new URL(a.url).pathname === url.pathname);
  if (!asset) {
    unresolved.add(url.href);
    return '';
  }
  used.set(asset.url, asset);
  return '/blackstone/' + path.basename(asset.path);
}
function filler(href, label) {
  const url = new URL(href, originalOrigin);
  if (
    url.origin === new URL(originalOrigin).origin &&
    url.pathname === '/' &&
    !url.search
  )
    return url.hash || '/';
  let title = label.trim().replace(/\s+/g, ' ');
  if (!title || /^(Learn More|View All|Overview)$/i.test(title))
    title =
      url.pathname.split('/').filter(Boolean).at(-1)?.replaceAll('-', ' ') ||
      url.hostname;
  title =
    title === 'pws'
      ? 'Financial Advisors'
      : title.replace(/\b\w/g, (letter) => letter.toUpperCase());
  if (!links.has(url.href))
    links.set(url.href, {
      title,
      source: url.href,
      href: '/preview/?page=' + encodeURIComponent(title),
    });
  return links.get(url.href).href;
}
function sanitize(html) {
  const $ = load(html, null, false);
  $(
    'script,iframe,noscript,.tns-slide-cloned,.bx-promo-carousel__footer--fake,[id^=codex-]',
  ).remove();
  $('*').each((_, e) => {
    for (const key of Object.keys(e.attribs || {})) {
      if (
        /^on/i.test(key) ||
        /^data-(gtm|pardot|endpoint|nonce|tracking)/.test(key)
      )
        $(e).removeAttr(key);
    }
    const style = $(e).attr('style');
    if (style)
      $(e).attr(
        'style',
        style.replace(
          /(?:opacity|visibility|transform|translate|clip-path|position|inset|left|right|top|bottom):[^;]+;?/g,
          '',
        ),
      );
  });
  $('img,source').each((_, e) => {
    const node = $(e);
    const src = node.attr('src') || node.attr('data-src');
    if (src) node.attr('src', findAsset(src));
    node
      .removeAttr('srcset')
      .removeAttr('data-src')
      .removeAttr('data-srcset')
      .removeAttr('sizes');
    if (node.is('img')) {
      node.attr('loading', 'lazy');
      node.attr('decoding', 'async');
    }
  });
  $('[style]').each((_, e) => {
    $(e).attr(
      'style',
      $(e)
        .attr('style')
        .replace(
          /url\(["']?([^)'"\s]+)["']?\)/g,
          (_, value) => `url("${findAsset(value)}")`,
        ),
    );
  });
  $('a[href]').each((_, e) => {
    const a = $(e),
      href = a.attr('href');
    if (href.startsWith('#')) return;
    if (!/^(https?:|\/)/.test(href)) {
      a.attr('href', '/preview/?page=Contact');
      return;
    }
    if (href.includes('?s')) {
      a.attr('href', '#search').attr('data-local-search', '');
      return;
    }
    a.attr(
      'href',
      filler(href, a.text() || a.attr('aria-label') || ''),
    ).removeAttr('target');
  });
  $('form')
    .removeAttr('action')
    .removeAttr('novalidate')
    .attr('data-reference-form', '');
  $('#pardot_extra_field').parent().remove();
  $('.bx-email-capture__success-state').remove();
  $('button,input').removeAttr('formaction');
  $('[role=combobox]').each((_, e) => {
    const node = $(e);
    const options = JSON.parse(node.attr('data-options') || '[]');
    const select = $(
      '<select class="bx-form-input bx-form-input__select reference-country" name="country" aria-label="Country" required><option value="">Country *</option></select>',
    );
    for (const option of options)
      select.append(
        $('<option>').attr('value', option.value).text(option.label),
      );
    node.parent().find('input[type=hidden], [role=listbox]').remove();
    node.replaceWith(select);
  });
  $('.intl-only').remove();
  $('.bx-modal-section-bottom-spacing').remove();
  $('.bx-promo-carousel__item').removeAttr('style');
  $('.bx-promo-carousel-item__media img').attr('loading', 'eager');
  $('.site-header__container')
    .removeClass('site-header__container--fixed site-header__container--hidden')
    .addClass('bx-default-header__padding');
  $('.site__header').addClass('is-color-theme-dark');
  $('.primary-nav__list-item-link[aria-expanded]').attr(
    'aria-expanded',
    'false',
  );
  $('.primary-nav__lvl-2-wrap').attr('aria-hidden', 'true');
  $('.primary-nav__toggle').attr('aria-expanded', 'false');
  $('.primary-nav__inner').attr('aria-hidden', 'false');
  $('.bx-email-capture-form_error-text').attr('hidden', '');
  $('form').append(
    '<p class="reference-form-note">Reference form only. No information is sent or stored.</p><p class="reference-form-status" role="status"></p>',
  );
  return $.html();
}
await fs.writeFile(
  path.join(destination, 'header.html'),
  sanitize(source('header').first().prop('outerHTML')),
);
await fs.writeFile(
  path.join(destination, 'footer.html'),
  sanitize(source('footer').first().prop('outerHTML')),
);
await fs.writeFile(path.join(destination, 'home.html'), sanitize(content));
findAsset(
  'https://www.blackstone.com/wp-content/themes/blackstone-v2/dist/images/icon-192.png',
);
const stylesheets = source('head link[rel=stylesheet]')
  .toArray()
  .map((e) => ({
    href: findAsset(source(e).attr('href')),
    media: source(e).attr('media') || 'all',
  }))
  .filter((a) => a.href);
// Original CSS contains font files for other pages. Drop unused remote-only faces;
// copied fonts and their original family/weight declarations remain unchanged.
for (const asset of [...used.values()]) {
  if (asset.kind !== 'stylesheet') continue;
  let css = await fs.readFile(path.join(root, asset.path), 'utf8');
  css = css.replace(/@font-face\s*\{[^}]*\}/g, (face) => {
    const urls = [...face.matchAll(/url\(["']?([^)'"\s]+)["']?\)/g)].map(
      (m) => m[1],
    );
    if (urls.every((u) => u.startsWith('data:'))) return face;
    const local = urls
      .filter((u) => !u.startsWith('data:'))
      .map((u) => findAsset(u, asset.url))
      .filter(Boolean);
    if (!local.length)
      return urls.some((u) => u.startsWith('data:')) ? face : '';
    const declarations =
      face.match(
        /(?:font-family|font-style|font-weight|font-display|font-stretch|unicode-range)\s*:[^;}]+/g,
      ) || [];
    return `@font-face{${declarations.join(';')};src:url("${local[0]}") format("woff2");}`;
  });
  css = css.replace(/url\(["']?([^)'"\s]+)["']?\)/g, (match, value) => {
    if (
      value.startsWith('data:') ||
      value.startsWith('#') ||
      value.startsWith('/blackstone/')
    )
      return match;
    return `url("${findAsset(value, asset.url) || 'data:,'}")`;
  });
  await fs.writeFile(path.join(assetDirectory, path.basename(asset.path)), css);
}
for (const asset of used.values()) {
  if (asset.kind !== 'stylesheet')
    await fs.copyFile(
      path.join(root, asset.path),
      path.join(assetDirectory, path.basename(asset.path)),
    );
}
await fs.writeFile(
  path.join(destination, 'stylesheets.json'),
  JSON.stringify(stylesheets, null, 2),
);
await fs.writeFile(
  path.join(destination, 'links.json'),
  JSON.stringify([...links.values()], null, 2),
);
await fs.writeFile(
  path.join(destination, 'asset-manifest.json'),
  JSON.stringify(
    [...used.values()].map(({ url, path: assetPath, kind }) => ({
      url,
      file: '/blackstone/' + path.basename(assetPath),
      kind,
    })),
    null,
    2,
  ),
);
await fs.writeFile(
  path.join(root, 'home-unresolved-assets.json'),
  JSON.stringify([...unresolved], null, 2),
);
console.log(
  `Imported homepage, ${links.size} filler destinations, and ${used.size} local assets.`,
);
