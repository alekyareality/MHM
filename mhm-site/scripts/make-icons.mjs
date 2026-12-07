// Regenerates favicons and the 1200x630 share image from the logo and one product photo.
// Run: node scripts/make-icons.mjs
import sharp from 'sharp';
const paper = '#f5f5f4', maroon = '#512325';
const circle = (s) => Buffer.from(`<svg width="${s}" height="${s}"><circle cx="${s / 2}" cy="${s / 2}" r="${s / 2}" fill="${paper}"/></svg>`);
async function badge(size) {
  const inner = Math.round(size * 0.78);
  const logo = await sharp('src/assets/logo-maroon.png').resize(inner, inner, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).toBuffer();
  return sharp(circle(size)).composite([{ input: logo, gravity: 'center' }]).png().toBuffer();
}
for (const [name, size] of [['favicon-32.png', 32], ['apple-touch-icon.png', 180], ['icon-192.png', 192], ['icon-512.png', 512]]) {
  await sharp(await badge(size)).toFile(`public/${name}`);
}
const plate = await sharp('src/assets/food/holige-badami.png').resize(720, 540, { fit: 'inside' }).toBuffer();
const pm = await sharp(plate).metadata();
await sharp({ create: { width: 1200, height: 630, channels: 3, background: maroon } })
  .composite([{ input: await badge(260), left: 110, top: 185 }, { input: plate, left: 1200 - pm.width - 60, top: Math.round((630 - pm.height) / 2) }])
  .jpeg({ quality: 86 }).toFile('public/share.jpg');
console.log('icons and share.jpg written');
