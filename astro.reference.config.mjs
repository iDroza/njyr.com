import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://njyr.com',
  srcDir: './reference/app',
  publicDir: './reference/public',
  outDir: './dist-reference',
  output: 'static',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  server: { host: '127.0.0.1', port: 4322 },
});
