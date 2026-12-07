# MHM Kuruk Thindi website (Astro)
    npm install
    npm run dev       # local
    npm run build     # static site in dist/

All shop details live in src/data/site.js.

## Before launch (client to confirm)
- Names marked `confirm: true` in site.js, and every other photo name. They were read from photos.
- Kannada spellings.
- Phone, WhatsApp number, hours (empty = hidden).
- Whether the GSTIN should be shown.
- Rights to reuse the product photos (they appear to be from a Zomato shoot).
- Prices are not shown. The price board supplied is for a JP Nagar outlet with different branding.
- Go-live switch: build with `SITE_URL=https://your-domain` (see DEPLOY.md). Without it the site stays noindex.
- Add the FSSAI licence number to `fssai` in site.js (legally required for food sellers; shows in footer and Terms).
- Privacy and Terms are drafts that match what the site does; have them read by the owner or a lawyer.
- "Show the map here" loads an embedded Google map; check it on the live domain.

## Changes in this update (2026-12-05)
- Turntable: current plate now announced to screen readers (`aria-current="true"`); back plates dim with brightness instead of opacity, so plates no longer show through each other; images load lazily.
- Logo link has an accessible name on small phones.
- Floating "Your box (n)" pill appears once something is added, and hides while the box section is on screen.
- Shelf: image boxes fixed so names and Add buttons line up across columns.

## Photo pass (2026-12-05, second update)
- All 32 product photos re-cut from the originals with one process: plate-aware mask, Zomato matchbox removed, white balance and tone matched, same crop rules. Existing cutouts replaced.
- Shelf grows from 20 to 23: added Folded sweet, Pootharekulu sheets, Sugar balls (cutouts existed, were never on the menu). Dry fruit rolls re-cut.
- Shelf grouped like the menu: Sweets (9), Undes and laddus (7), Crunchy (7).
- "Black ellu unde" is now the black sesame balls photo (a real match). The earlier dark-holige guess is gone.
- Holige turntable: 9 plates. Added Green, Classic and Orange holige. Names for these three are read from photos: client to confirm.
- Not used as photos: the four AI-styled collages (garbled logo text, invented styling). Use them only as mood reference.
- Still open: phone, WhatsApp, hours (Google Maps listing shows none), photo rights (Zomato shoot), Kannada spellings.

## QA pass (2026-12-05)
- Ran impeccable detect and the taste-skill checker (Chrome, 1440 and 390). The taste gate itself could not start Chrome as root here; the checker was run directly.
- Fixed: mobile hero now fills the first screen (next section no longer peeks in); keyboard focus ring is a two-tone ring that shows on every ground (the skip link was invisible, ghee on ghee); lone last shelf item is centred on phones.
- Left on purpose: postcode, street and coordinates in the page data (real client, verified Maps listing, needed for local search); the overlapping 3D turntable plates; the Kannada marquee; the giant clipped MHM footer word; a long shelf taller than two screens (23 items). The checker flags these against its own house rules for invented demo sites.

## Contact, address, map and reviews (2026-12-05, third update)
- WhatsApp set to 076764 72537 (wa.me/917676472537, India +91 assumed). The box now sends to it; added Order on WhatsApp in the hero and Message on WhatsApp in Visit. Phone (Call) is still empty: no separate call number was given.
- Address rewritten to match the Google Maps listing: 26th Main Rd, Putlanpalya, Jayanagara 9th Block, Jayanagar, Bengaluru, Ragigudda, Karnataka 560069. New fields `locality` and `state` in site.js; page, footer and schema.org data all read from them.
- Directions and "Open in Google Maps" use the shared listing link.
- Map loads by itself as it nears the screen (button kept as fallback). Check it on the live domain.
- New Reviews on Google section (nav link, Write a review, Read reviews). No review text or rating is shown: none is invented, and showing live reviews needs the Google Places API and a key.
- Hero actions are now Order on WhatsApp and Get directions; Choose your holige remains in the nav.
- Not checked in a browser (no Chrome here): look at 1440 and 390 before launch.

## Pages, legal and deployment (2026-12-05, fourth update)
- New pages: Privacy policy (/privacy/), Terms of use (/terms/, includes food and allergy notice) and a 404 page. Shared layout in `src/layouts` (Base, Doc) and `src/components` (Header, Footer), so head tags, footer and legal links are the same everywhere.
- Mobile menu: under 900px there was no navigation at all. A Menu button now opens a panel (not a modal): Escape closes it and returns focus, tapping a link closes it, the nav closes when the window widens. Needs JS; the footer carries the same links without it.
- Footer on every page: section links, Privacy, Terms, address, WhatsApp, GSTIN, FSSAI (when set).
- Head: canonical, Open Graph and Twitter share tags with a 1200x630 share image, favicons, apple-touch icon, web manifest, schema.org url and image.
- Deployment: `SITE_URL` switch (indexing, canonical, sitemap.xml, robots.txt), security headers and a strict Content-Security-Policy for Vercel (`vercel.json`) and Netlify or Cloudflare (`public/_headers`), long cache for built assets. Guide in DEPLOY.md.
- Fixed: the back plates of the holige turntable were clickable but mostly hidden (WCAG 2.2 target size failure on phones). Only the front three plates are targets now; arrows, swipe and arrow keys are unchanged.
- Checked in Chromium at 1440 and 390 under the real CSP: no overflow, no console or CSP errors, the map still loads, axe-core WCAG 2.2 AA scan 0 violations on all four pages, mobile menu and turntable tested by script.
- Not done: no real device test; the Instagram or other third-party embeds are not part of this site.

## Session 2026-12-05 (rebuilt after a cut-off session)
- Header: fixed bar, transparent on the hero then solid on scroll, Menu / Holige / Visit / Reviews, Your box count, green "Chat on WhatsApp", burger panel under 900px.
- Logo: `public/logo-sketch.svg` starts blank, draws a pencil pass then ink, then fills in. Regenerate with `python3 scripts/make-logo-sketch.py`. Static logo under reduced motion.
- WhatsApp: floating button opens a welcome chat (typing dots, Namaskara greeting, quick replies, editable message, "Send my box"). Non-modal, Esc closes.
- New /menu/ page: search (English and Kannada), section chips that follow the scroll, rolling-pin progress, Add buttons that become steppers, allergen tags, FAQ.
- SEO: unique titles and descriptions, canonical, Open Graph, hreflang, FoodEstablishment + WebSite + Menu + BreadcrumbList + FAQPage JSON-LD, sitemap with lastmod, robots, manifest. Build with SITE_URL to go live.
- Sizes: all tap targets 44px or more, body text 16px or more.

## Update 2026-12-05 (buttons, navigation, logo)
- Buttons: one system (soft layered shadow, 2px lift on hover, press-down on tap, outlined secondary, disabled state, reduced-motion safe). Covers .btn variants, Add, filter chips, WhatsApp buttons.
- Navigation: icons are visible directly in the bar on phones too (Menu, Holige, Visit, Reviews, Your box with count badge). No burger menu to open.
- Logo: larger (80px desktop, 56px phone), drop shadow for clarity on the maroon bar, built-in animation: line-draw then solid mark (about 1.8s, was 3.7s), a settle-in on load, and a tilt on hover. Static when the visitor prefers reduced motion.

## Phase 1 (header polish)
- Desktop nav icons 24px, labels 17px, underline draws in on hover and stays on the current page. Header shrinks (92 to 72px) and the logo to 60px after the first scroll. Logo hover tilt fixed (the entrance animation no longer holds its end state).

## Phase 2 (footer)
- New footer on every page: logo mark, one-line promise, Order on WhatsApp and Get directions buttons, Explore / Find us / Good to know columns (address, WhatsApp, Privacy, Terms, GSTIN and FSSAI when set), big MHM word on the home page, copyright rule. One column on phones, 2 columns on tablets.

## Phase 3 (motion)
- Footer reveal on every page, CSS only (`src/scripts/foot.js` arms it, no GSAP on the legal pages): the logo redraws as the footer arrives, columns rise in with a short stagger, and on the home page the giant MHM letters rise one by one.
- Armed only when the footer is below the fold, JS runs and the visitor has not asked for reduced motion; otherwise everything is simply visible.
- Fixed: the GSTIN and other footer lines were indented by a specificity clash in `site.css`.
- Removed the scrubbed up-down movement of the giant word (replaced by the reveal above).
- Kept as they were: hero entrance, rolling-pin scroll moment, section reveals.

## Phase 4 (old-style painted look)
All vector, no AI images, no new photos. The real food photos stay the main visuals. Regenerate the tiles with `python3 scripts/make-painted.py`.
- Sweet-shop awning: striped cream and brick fabric with a scalloped edge hangs from the top of the shelf (`public/painted/scallop.svg`, used as a CSS mask).
- Rangoli band: lotus, diamond and dot strip along the top edge of the footer on every page (`public/painted/rangoli.svg`, one colour, follows the palette).
- Painted sign-board: the "Find us in 9th Block" heading sits on a maroon board with a double ghee border, with ಹೋಳಿಗೆ ಮನೆ above it. The lettering has a sign-painter shadow and slightly uneven brush edges (SVG filter `#brush`, in `Base.astro`).
- Painted shadows on the Kannada marquee and the giant MHM word. No filters on moving layers.
- This is a drawn imitation. Genuine hand-painted art would have to come from the shop or an artist.

## Phase 5 (audit, in progress)
- axe-core WCAG 2.2 AA: 0 violations on home, menu, privacy, terms and 404 at 1440 and 390.
- Reduced motion: nothing hidden, no transforms. No JavaScript: everything visible. All internal links and anchors resolve.
- Found: the shelf reveal animation stutters on a first scroll under a 4x CPU slowdown (same as the earlier stage, not new). Fix pending.
- Reveals now run on the compositor: shelf plates rise with a CSS transition (IntersectionObserver adds `.in`), and the rolling-pin moment slides a paper cover (`.uncover`) instead of animating `clip-path`. Slow frames under a 4x CPU slowdown fell from 43 to about 32 of ~235; the rest are first-load image paint on the shelf. Check on a real mid-range phone.
- Standalone single file: `npm run build && python3 scripts/make-standalone.py` writes `standalone_website.html` (all pages, CSS, JS, images and fonts inside one file).

## Stages 11-14 ported into source (2026-12-05)
- Pick-your-holige and roll sections fit one screen; landscape-phone layout; spacing rhythm (`--gap` follows screen height).
- Shelf capped (8 desktop, 6 phone, 4 at 360px and under) with a Show all / Show fewer button; all items stay in the HTML.
- Touch targets 44px, tap behaviour, WhatsApp button clearance.
- Fly-to-box uses the Web Animations API (no GSAP dynamic import).
- Shorter footer: 0.83 screens at 1440x900, 1.12 at 390x844.
- Files touched: `src/styles/site.css`, `src/scripts/site.js`, `src/scripts/box.js`, `src/pages/index.astro`.

## Category rotations (2026-12-05)
- Home page: the Holige turntable and the capped shelf grid are replaced by one "Pick your treat" section. Tabs Holige (9), Sweets (9), Undes (7), Crunchy (7) each open their own mixed rotation; all 32 photos reachable, Add to your box works per plate.
- Nav and footer link to `/#treats`. The full item grid with prices-free Add buttons stays on `/menu/`.
- Data: `categories` in `src/data/site.js` (built from `holige` and `shelf`). Script: `setCat()` in `src/scripts/site.js`.

## Hero (2026-12-05)
- Home hero no longer shows one holige. It shows four plates, one per category (Badami holige, Mysore pak, Ellu unde, Chakli). Markup in `src/pages/index.astro`, styles `.hero-art` at the end of `src/styles/site.css`, entrance and parallax in `src/scripts/site.js`.

## Treats section, desktop (2026-12-05)
- On desktop (900px and wider) the turntable scales as one piece again (height and plate size together), so the ring keeps its natural oval. The earlier forced one-screen height flattened it. Phones and landscape keep the one-screen layout.

## Turntable depth (2026-12-05)
- Same oval. Plate size now follows depth more steeply (front plate about 1.08x) and the front plate drops slightly toward the viewer with a heavier shadow. Only transform and filter change (compositor). See `place()` in `src/scripts/site.js`.

## Hero image repairs
`src/assets/hero-ref.webp` is generated from `src/assets/original/hero-ref.orig.webp` by `python3 scripts/repair-hero.py`
(removes the baked hairline and dark top band, rebuilds wood grain where the old button was smoothed out).
Re-run it if the original image is replaced.
