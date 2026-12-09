// JSON-LD builders. Everything here describes things that are visible on the page.
import { shop, holige, shelf, extra } from '../data/site.js';
const u = (site, p) => (site ? new URL(p, site).href : undefined);
const clean = (o) => JSON.parse(JSON.stringify(o));
export const ids = (site) => ({ biz: u(site, '/#shop'), web: u(site, '/#website') });

export function business(site) {
  const { biz, web } = ids(site);
  return clean({
    '@context': 'https://schema.org', '@type': 'FoodEstablishment', '@id': biz,
    name: shop.fullName, alternateName: shop.name,
    description: `Holige, sweets and kuruk thindi (crunchy snacks) in Jayanagar 9th Block, ${shop.city}.`,
    url: u(site, '/'), logo: u(site, '/icon-512.png'), image: [u(site, '/share.jpg')],
    servesCuisine: ['South Indian', 'Karnataka sweets', 'Indian snacks'],
    knowsAbout: ['Holige', 'Obbattu', 'Mysore pak', 'Chakli', 'Karnataka sweets and snacks'],
    address: { '@type': 'PostalAddress', streetAddress: `${shop.street}, ${shop.area}`, addressLocality: shop.city, addressRegion: shop.state, postalCode: shop.pin, addressCountry: 'IN' },
    geo: { '@type': 'GeoCoordinates', latitude: shop.lat, longitude: shop.lng },
    hasMap: shop.maps, areaServed: { '@type': 'Place', name: `Jayanagar, ${shop.city}` }, sameAs: [shop.reviews],
    telephone: shop.phone || undefined,
    contactPoint: [{ '@type': 'ContactPoint', contactType: 'customer service', url: `https://wa.me/${shop.whatsapp}`, availableLanguage: ['en', 'kn'] }],
    openingHours: shop.hours || undefined, hasMenu: u(site, '/menu/'),
    isPartOf: web ? { '@id': web } : undefined,
  });
}
export function website(site) {
  const { biz, web } = ids(site);
  return clean({ '@context': 'https://schema.org', '@type': 'WebSite', '@id': web, url: u(site, '/'), name: shop.name, alternateName: shop.fullName, inLanguage: 'en-IN', publisher: biz ? { '@id': biz } : undefined });
}
export function breadcrumbs(site, crumbs) {
  const all = [['Home', '/'], ...crumbs];
  return clean({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: all.map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: u(site, p) })) });
}
export function faq(list) {
  return { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: list.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) };
}
export function menu(site, photo) {
  const { biz } = ids(site);
  const item = (i) => clean({ '@type': 'MenuItem', name: i.name, description: i.about || i.note || undefined, image: photo ? photo(i.id) : undefined, ...(i.kn && { alternateName: i.kn }) });
  const sec = (name, desc, items) => ({ '@type': 'MenuSection', name, description: desc, hasMenuItem: items.map(item) });
  return clean({
    '@context': 'https://schema.org', '@type': 'Menu', '@id': u(site, '/menu/#menu'), name: `${shop.name} menu`, inLanguage: 'en-IN', url: u(site, '/menu/'),
    provider: biz ? { '@id': biz } : undefined,
    hasMenuSection: [
      sec('Holige', 'Stuffed flatbread sweets, made in many fillings.', holige),
      sec('Sweets', 'Mysore pak, badusha, karjikai and more.', [...shelf.filter((s) => s.type === 'sweet'), ...extra.filter((e) => e.type === 'sweet')]),
      sec('Undes and laddus', 'Rolled sweet balls of sesame, peanut, gram and puffed rice, plus boondi laddu.', [...shelf.filter((s) => s.type === 'unde'), ...extra.filter((e) => e.type === 'unde')]),
      sec('Crunchy kuruk thindi', 'Chakli, mixture, chips and sandige.', shelf.filter((s) => s.type === 'savoury')),
      sec('Chips and fried snacks', 'Banana chips, nippattu, kodubale, sev and vade.', extra.filter((e) => e.type === 'snack')),
      sec('Mixtures and roasted', 'Chivda, mandakki, boondi mixture, roasted chana and peanuts.', extra.filter((e) => e.type === 'mix')),
      sec('Pickles, podis and ghee', 'Pickles, thokku, chutney and bath powders, and desi ghee.', extra.filter((e) => e.type === 'pickle')),
      sec('Papads and sandige', 'Rice, sabudana and hurli papad, and sandige.', extra.filter((e) => e.type === 'papad')),
      sec('Rotti and ready to cook', 'Sajje and jolad rotti, and ottu shavige.', extra.filter((e) => e.type === 'rotti')),
    ],
  });
}
