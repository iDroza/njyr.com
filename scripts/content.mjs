import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { parse } from 'yaml';
import { pageSchema, validatePageId } from '../src/lib/page-schema.mjs';

export const contentDirectory = new URL(
  '../src/content/pages/',
  import.meta.url,
);
export async function readPages(directory = contentDirectory) {
  const files = (await readdir(directory))
    .filter((name) => name.endsWith('.md'))
    .sort();
  return Promise.all(
    files.map(async (file) => {
      const id = validatePageId(path.basename(file, '.md'));
      const source = await readFile(new URL(file, directory), 'utf8');
      const match = source.match(
        /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)([\s\S]*)$/,
      );
      if (!match) throw new Error(`${file}: missing YAML frontmatter.`);
      const result = pageSchema.safeParse(parse(match[1]));
      if (!result.success) throw new Error(`${file}: ${result.error.message}`);
      return { id, data: result.data, body: match[2] };
    }),
  );
}

export function validateContent(
  pages,
  navigation = { primary: [], footer: [] },
) {
  const errors = [];
  const ids = new Set(pages.map((page) => page.id));
  if (ids.size !== pages.length) errors.push('Duplicate page IDs.');
  if (!ids.has('home')) errors.push('The home page is required.');
  for (const page of pages) {
    if ((page.id === 'home') !== (page.data.kind === 'home'))
      errors.push(`${page.id}: only the home page can use kind: home.`);
    for (const id of page.data.related) {
      if (!ids.has(id))
        errors.push(`${page.id}: related page ${id} does not exist.`);
      if (id === page.id)
        errors.push(`${page.id}: a page cannot relate to itself.`);
    }
    if (new Set(page.data.related).size !== page.data.related.length)
      errors.push(`${page.id}: duplicate related page IDs.`);
    const body = page.body.replace(/<!--[\s\S]*?-->/g, '').trim();
    if (page.data.status === 'published' && body.length < 80)
      errors.push(
        `${page.id}: published pages need real content; this page is still empty or too short.`,
      );
    if (/^#\s+/m.test(body))
      errors.push(
        `${page.id}: start section headings at ##; the layout supplies the H1.`,
      );
  }
  for (const item of Object.values(navigation).flat()) {
    if (!ids.has(item.id))
      errors.push(`Navigation references missing page: ${item.id}.`);
  }
  if (errors.length) throw new Error(errors.join('\n'));
  return pages;
}
