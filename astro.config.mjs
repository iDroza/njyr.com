import { defineConfig } from 'astro/config';
import { site } from './src/config/site.mjs';

export default defineConfig({
  site: site.url,
  output: 'static',
  trailingSlash: 'always',
  outDir: process.env.SITE_PREVIEW === 'true' ? './.preview' : './dist',
  devToolbar: { enabled: false },
  server: { host: '127.0.0.1', port: 4321 },
});
