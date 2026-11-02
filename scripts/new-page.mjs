import { writeFile, access } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { stringify } from 'yaml';
import { contentDirectory } from './content.mjs';
import { pageSchema, validatePageId } from '../src/lib/page-schema.mjs';

export async function createPage(
  { title, slug, kind = 'article', group = 'resources' },
  directory = contentDirectory,
) {
  if (!title || !slug)
    throw new Error(
      'Provide --title and --slug. Example: npm run page:new -- --title "Moving Checklist" --slug moving-checklist',
    );
  const id = validatePageId(slug);
  if ((id === 'home') !== (kind === 'home'))
    throw new Error('Only --slug home can use --kind home.');
  const data = pageSchema.parse({
    title,
    description: `Explore ${title.toLowerCase()} with practical information and next steps from NJYR & Co.`,
    kind,
    group,
    status: 'draft',
    related: [],
    brief: [
      'Define the audience, content, imagery, and next step for this page.',
    ],
  });
  const target = new URL(`${id}.md`, directory);
  // A hand-built Astro route must not silently shadow a generated content page.
  if (directory.href === contentDirectory.href) {
    for (const route of [`${id}.astro`, `${id}/index.astro`]) {
      const exists = await access(
        new URL(`../src/pages/${route}`, import.meta.url),
      ).then(
        () => true,
        () => false,
      );
      if (exists) throw new Error(`An Astro route already exists for /${id}/.`);
    }
  }
  await writeFile(
    target,
    `---\n${stringify(data)}---\n\n<!-- Draft scaffold. Write approved content below using ## section headings. -->\n`,
    { encoding: 'utf8', flag: 'wx' },
  );
  return target;
}

if (
  process.argv[1] &&
  fileURLToPath(import.meta.url) === path.resolve(process.argv[1])
) {
  try {
    const { values } = parseArgs({
      options: {
        title: { type: 'string' },
        slug: { type: 'string' },
        kind: { type: 'string' },
        group: { type: 'string' },
      },
    });
    const target = await createPage(values);
    console.log(
      `Created ${fileURLToPath(target)}\nOpen /_dev/pages/ in the dev server to preview it. Add a checklist item to TODO.md when needed.`,
    );
  } catch (error) {
    console.error(
      error.code === 'EEXIST'
        ? 'That page already exists; nothing was overwritten.'
        : error.message,
    );
    process.exitCode = 1;
  }
}
