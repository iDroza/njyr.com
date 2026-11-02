import type { APIRoute } from 'astro';
import { allPages, pagePath, preview } from '../lib/pages';
import { site } from '../config/site.mjs';
export const GET: APIRoute = async () => {
  const pages = preview
    ? []
    : (await allPages()).filter((page) => page.data.status === 'published');
  const urls = pages
    .map(
      (page) =>
        `<url><loc>${new URL(pagePath(page.id), site.url).href}</loc></url>`,
    )
    .join('');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
};
