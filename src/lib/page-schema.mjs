import { z } from 'astro/zod';

export const pageKinds = [
  'home',
  'standard',
  'hub',
  'article',
  'quiz',
  'contact',
  'service',
  'legal',
];
export const pageGroups = ['main', 'resources', 'legal'];
export const pageSchema = z
  .object({
    title: z.string().trim().min(1).max(80),
    description: z.string().trim().min(30).max(160),
    kind: z.enum(pageKinds),
    group: z.enum(pageGroups),
    status: z.enum(['draft', 'published']).default('draft'),
    eyebrow: z.string().trim().max(60).optional(),
    related: z
      .array(z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/))
      .default([]),
    brief: z.array(z.string().min(1)).default([]),
  })
  .strict();

export const reservedIds = new Set([
  'index',
  '404',
  'robots',
  'sitemap',
  'assets',
  'api',
]);
export function validatePageId(id) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || reservedIds.has(id)) {
    throw new Error(
      `Invalid or reserved page ID: ${id}. Use a lowercase hyphenated name.`,
    );
  }
  return id;
}

export function pagePath(id) {
  validatePageId(id);
  return id === 'home' ? '/' : `/${id}/`;
}

export function isVisible(data, preview) {
  return preview || data.status === 'published';
}
