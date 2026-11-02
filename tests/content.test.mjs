import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  pageSchema,
  pagePath,
  validatePageId,
  isVisible,
} from '../src/lib/page-schema.mjs';
import { validateContent } from '../scripts/content.mjs';
import { createPage } from '../scripts/new-page.mjs';

const data = {
  title: 'Example page',
  description: 'A sufficiently detailed page description for validation.',
  kind: 'article',
  group: 'resources',
  status: 'draft',
  related: [],
  brief: [],
};
const home = { id: 'home', data: { ...data, kind: 'home' }, body: '' };

test('drafts require an explicit preview context', () => {
  assert.equal(isVisible(data, false), false);
  assert.equal(isVisible(data, true), true);
  assert.equal(isVisible({ ...data, status: 'published' }, false), true);
});
test('content schema rejects incomplete metadata and misspelled publishing states', () => {
  assert.equal(
    pageSchema.safeParse({ ...data, description: '' }).success,
    false,
  );
  assert.equal(
    pageSchema.safeParse({ ...data, status: 'publish' }).success,
    false,
  );
  assert.equal(pageSchema.safeParse({ ...data, draft: false }).success, false);
});
test('routes reject traversal and reserved names', () => {
  for (const id of [
    '../escape',
    'about/us',
    'Home',
    '404',
    'index',
    'robots',
    '_dev',
  ])
    assert.throws(() => validatePageId(id));
  assert.equal(pagePath('home'), '/');
  assert.equal(pagePath('buyers-guide'), '/buyers-guide/');
});
test('publishing an empty scaffold, broken related page, or duplicate H1 fails', () => {
  assert.throws(
    () =>
      validateContent([
        {
          ...home,
          data: { ...home.data, status: 'published' },
          body: '<!-- not real content -->',
        },
      ]),
    /real content/,
  );
  assert.throws(
    () =>
      validateContent([
        home,
        { id: 'example', data: { ...data, related: ['missing'] }, body: '' },
      ]),
    /does not exist/,
  );
  assert.throws(
    () => validateContent([home], { primary: [{ id: 'missing' }] }),
    /Navigation references/,
  );
  assert.throws(
    () => validateContent([{ ...home, body: '# Duplicate page heading' }]),
    /layout supplies/,
  );
});
test('scaffolding creates valid draft metadata and never overwrites an existing page', async () => {
  const folder = await mkdtemp(path.join(tmpdir(), 'njyr-page-'));
  const directory = pathToFileURL(`${folder}${path.sep}`);
  try {
    const args = { title: 'Moving: a checklist', slug: 'moving-checklist' };
    const file = await createPage(args, directory);
    const before = await readFile(file, 'utf8');
    assert.match(before, /status: draft/);
    assert.match(before, /kind: article/);
    await assert.rejects(createPage(args, directory), { code: 'EEXIST' });
    assert.equal(await readFile(file, 'utf8'), before);
    await assert.rejects(
      createPage({ title: 'Escape', slug: '../outside' }, directory),
      /Invalid/,
    );
  } finally {
    assert.ok(
      path.resolve(folder).startsWith(path.resolve(tmpdir()) + path.sep),
    );
    await rm(folder, { recursive: true, force: true });
  }
});
