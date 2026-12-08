import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://blog.degenview.app',
  trailingSlash: 'always',
  integrations: [sitemap()],
  markdown: {
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
      // Shiki has no Pine grammar; JavaScript gets comments, strings and numbers right.
      langAlias: { pine: 'javascript' },
    },
  },
  vite: { plugins: [tailwindcss()] },
});
