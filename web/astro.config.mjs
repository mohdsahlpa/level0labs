import { readFileSync } from 'node:fs';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

const capacity = JSON.parse(
  readFileSync(new URL('../ops/CAPACITY.json', import.meta.url), 'utf-8')
);

export default defineConfig({
  site: 'https://level0labs.dev',
  trailingSlash: 'never',
  output: 'static',
  compressHTML: true,
  build: {
    inlineStylesheets: 'always',
  },
  integrations: [
    sitemap({
      filter: (page) =>
        !page.endsWith('/404') &&
        !page.endsWith('/404/') &&
        !page.endsWith('/go') &&
        !page.endsWith('/go/') &&
        !page.endsWith('/security') &&
        !page.endsWith('/security/') &&
        !page.endsWith('/intelligence') &&
        !page.endsWith('/intelligence/'),
      changefreq: 'weekly',
      priority: 0.8,
      lastmod: new Date(capacity.updated_at),
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
    optimizeDeps: {
      include: ['lenis'],
    },
    server: {
      fs: {
        allow: ['..'],
      },
    },
  },
});
