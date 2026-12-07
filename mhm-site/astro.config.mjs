import { defineConfig } from 'astro/config';

// Live domain: build with SITE_URL=https://your-domain npm run build
//   with it    -> search engines may index; canonical, sitemap and share image URLs are written
//   without it -> a noindex preview (safe default for staging and preview links)
const site = process.env.SITE_URL ? process.env.SITE_URL.replace(/\/+$/, '') : undefined;

export default defineConfig({
  site,
  trailingSlash: 'always',
  build: { inlineStylesheets: 'always' },
  devToolbar: { enabled: false },
  // scripts stay external files so the Content-Security-Policy can forbid inline script
  vite: { build: { assetsInlineLimit: 0 } },
});
