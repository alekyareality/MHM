import { shop } from '../data/site.js';
const pages = [
  { path: '/', priority: '1.0', changefreq: 'weekly' },
  { path: '/menu/', priority: '0.9', changefreq: 'weekly' },
  { path: '/privacy/', priority: '0.2', changefreq: 'yearly' },
  { path: '/terms/', priority: '0.2', changefreq: 'yearly' },
];
export const GET = ({ site }) => {
  const urls = shop.preview ? '' : pages.map((p) => `  <url>\n    <loc>${new URL(p.path, site).href}</loc>\n    <lastmod>${shop.updated}</lastmod>\n    <changefreq>${p.changefreq}</changefreq>\n    <priority>${p.priority}</priority>\n  </url>`).join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
