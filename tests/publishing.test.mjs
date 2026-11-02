import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cp,
  mkdtemp,
  readFile,
  writeFile,
  symlink,
  rm,
  access,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { load } from 'cheerio';
import { astroCLI } from '../scripts/astro-cli.mjs';

const exec = promisify(execFile);
const project = fileURLToPath(new URL('../', import.meta.url));
test(
  'a production build publishes finished content while excluding drafts and developer tools',
  { timeout: 120000 },
  async () => {
    const fixture = await mkdtemp(path.join(tmpdir(), 'njyr-publishing-'));
    try {
      for (const item of [
        'src',
        'public',
        'astro.config.mjs',
        'tsconfig.json',
        'package.json',
      ])
        await cp(path.join(project, item), path.join(fixture, item), {
          recursive: true,
        });
      await symlink(
        path.join(project, 'node_modules'),
        path.join(fixture, 'node_modules'),
        process.platform === 'win32' ? 'junction' : 'dir',
      );
      for (const id of ['home', 'buyers-guide']) {
        const filename = path.join(fixture, 'src/content/pages', `${id}.md`);
        const content = (await readFile(filename, 'utf8')).replace(
          'status: draft',
          'status: published',
        );
        await writeFile(
          filename,
          `${content}\n## A verified section\n\nThis is representative finished content used only by the publishing test. It checks that an approved page is emitted, linked, and indexed while other pages remain drafts.\n`,
        );
      }
      await exec(process.execPath, [astroCLI, 'build', '--root', fixture], {
        cwd: project,
        env: {
          ...process.env,
          SITE_PREVIEW: 'false',
          ASTRO_TELEMETRY_DISABLED: '1',
        },
      });
      const dist = path.join(fixture, 'dist');
      const $ = load(await readFile(path.join(dist, 'index.html'), 'utf8'));
      assert.equal($('meta[name="robots"]').attr('content'), 'index,follow');
      assert.equal($('.draft-notice, .preview-bar').length, 0);
      assert.ok($('a[href="/buyers-guide/"]').length > 0);
      assert.equal($('a[href="/seller-central/"]').length, 0);
      await access(path.join(dist, 'buyers-guide/index.html'));
      await assert.rejects(
        access(path.join(dist, 'seller-central/index.html')),
      );
      await assert.rejects(access(path.join(dist, '_dev')));
      const sitemap = load(
        await readFile(path.join(dist, 'sitemap.xml'), 'utf8'),
        { xml: true },
      );
      assert.deepEqual(
        sitemap('loc')
          .map((_, el) => sitemap(el).text())
          .get()
          .sort(),
        ['https://njyr.com/', 'https://njyr.com/buyers-guide/'],
      );
    } finally {
      // Only remove this test's newly created directory under the OS temp folder.
      assert.ok(
        path.resolve(fixture).startsWith(path.resolve(tmpdir()) + path.sep),
      );
      await rm(fixture, { recursive: true, force: true });
    }
  },
);
