import type { APIRoute } from 'astro';
import { preview } from '../lib/pages';
import { site } from '../config/site.mjs';
export const GET: APIRoute = () =>
  new Response(
    preview
      ? 'User-agent: *\nDisallow: /\n'
      : `User-agent: *\nAllow: /\nSitemap: ${site.url}/sitemap.xml\n`,
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );
