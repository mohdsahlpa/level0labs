import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://level0labs.com',
  trailingSlash: 'never',
  output: 'static',
  compressHTML: true,
  build: {
    inlineStylesheets: 'auto',
  },
  integrations: [
    sitemap({
      changefreq: 'weekly',
      priority: 0.8,
      lastmod: new Date('2026-12-09'),
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
    server: {
      fs: {
        // Allow importing ops/CAPACITY.json and tokens/ from monolith root cleanly
        allow: ['..'],
      },
    },
  },
});
