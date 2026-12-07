# Deploying

The site is static. `npm run build` writes everything to `dist/`.

## Go live in four steps
1. Pick a host (Vercel, Netlify or Cloudflare Pages all work; the security headers are already set for each).
2. Build command `npm run build`, output folder `dist`, Node 22.23.4 or newer.
3. Add one environment variable: `SITE_URL=https://your-domain` (no trailing slash needed).
4. Open the live site and the checks below.

`SITE_URL` is the switch. With it, the build allows search engines, writes canonical links, the share image URLs and `sitemap.xml`, and `robots.txt` allows crawling. Without it (previews, staging) every page says `noindex` and `robots.txt` blocks everything. A forgotten variable is safe; it only hides the site from Google.

## Before you announce it
- [ ] `SITE_URL` is set on the production build.
- [ ] `src/data/site.js`: add `fssai` (the FSSAI licence number; food sellers in India must show it). It then appears in the footer and Terms.
- [ ] Client confirms: GSTIN shown or not, hours, a call number, Kannada spellings, product names marked `confirm: true`.
- [ ] Client confirms the right to use the product photos (they appear to come from a Zomato shoot).
- [ ] Privacy and Terms are plain-language drafts written to match what this site does. Have the owner (and ideally a lawyer) read them once. Edit `legalUpdated` in `site.js` when you change them.
- [ ] Open `/privacy/`, `/terms/` and a made-up address (should show the 404 page).
- [ ] Share the home link in WhatsApp to see the preview image.
- [ ] Submit `https://your-domain/sitemap.xml` in Google Search Console.

## Hosting files
- `vercel.json`: headers, clean URLs, trailing slash (Vercel).
- `public/_headers`: the same headers (Netlify, Cloudflare Pages).
- The Content-Security-Policy allows only this site, plus the Google Maps frame. If you add analytics, a chat widget or a form service, add its domain to the policy or it will be blocked.

## Changing the icons or share image
`node scripts/make-icons.mjs` rebuilds `public/favicon-32.png`, the app icons and `public/share.jpg` from the logo and one photo.
