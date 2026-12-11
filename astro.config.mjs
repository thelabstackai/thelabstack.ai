// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// The canonical production origin. Always used for canonical URLs, Open Graph and the sitemap.
const SITE = 'https://thelabstack.ai';

// Production (Cloudflare Pages) serves the site from the domain root, so BASE_PATH is normally unset.
// It is kept as an option for hosting under a sub-path (e.g. a GitHub Pages project site):
// BASE_PATH=/some-path npm run build
const BASE = process.env.BASE_PATH || '/';

export default defineConfig({
  site: SITE,
  base: BASE,
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  integrations: [sitemap({ filter: (page) => !page.includes('/404') })],
  vite: { plugins: [tailwindcss()] },
});
