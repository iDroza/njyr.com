import { getCollection, type CollectionEntry } from 'astro:content';
import { isVisible, pagePath } from './page-schema.mjs';

export type Page = CollectionEntry<'pages'>;
export const preview =
  import.meta.env.DEV || import.meta.env.SITE_PREVIEW === 'true';
export { pagePath };

export async function allPages() {
  return (await getCollection('pages')).sort((a, b) =>
    a.data.title.localeCompare(b.data.title),
  );
}

export async function visiblePages() {
  return (await allPages()).filter((page) => isVisible(page.data, preview));
}

export async function navigationLinks(items: { id: string; label: string }[]) {
  const ids = new Set((await visiblePages()).map((page) => page.id));
  return items
    .filter((item) => ids.has(item.id))
    .map((item) => ({ ...item, href: pagePath(item.id) }));
}
