// Single source of truth. Fill these in once the client confirms them.
export const shop = {
  preview: !import.meta.env.SITE, // no SITE_URL at build = noindex preview. A build with SITE_URL is live.
  name: 'MHM Kuruk Thindi',
  fullName: 'Madhu Holige Mane Kuruk Thindi',
  street: '26th Main Rd',
  area: 'Putlanpalya, Jayanagara 9th Block, Jayanagar',
  city: 'Bengaluru', locality: 'Ragigudda', state: 'Karnataka', pin: '560069',
  lat: 12.9173123, lng: 77.5932378,
  maps: 'https://maps.app.goo.gl/2DCyvTz6sdM7WvAf8',      // the shop's Google Maps listing (directions)
  reviews: 'https://maps.app.goo.gl/2DCyvTz6sdM7WvAf8',   // same listing: Reviews tab and "Rate and review"
  fssai: '',                   // FSSAI licence number. Indian food sellers must display it: add it and it shows in the footer and Terms.
  legalUpdated: '5 December 2026', // shown on Privacy and Terms; change it whenever you edit them
  updated: '2026-12-08',       // ISO date for sitemap lastmod. Change when page content changes.
  gstin: '29CVDPM4315G1ZL',    // from the client's screenshot. Confirm it should be shown.
  phone: '',                   // e.g. '+919800000000'  -> shows Call
  whatsapp: '917676472537',    // digits only, with country code -> box is sent to this number
  whatsappShow: '076764 72537', // as printed on the page
  swiggy: 'https://www.swiggy.com/menu/1023384?source=sharing',                  // paste the shop's Swiggy page link here (https://www.swiggy.com/...) -> shows an Order on Swiggy button in the header and Visit section
  hours: '',                   // e.g. '9 am to 9:30 pm, every day'
};

// confirm: true = name was read from the photo, client must check it.
export const holige = [
  { id: 'holige-badami', tags: ['Nuts'], name: 'Badami holige', kn: 'ಬಾದಾಮಿ ಹೋಳಿಗೆ', note: 'Almond' },
  { id: 'holige-dry-fruit', tags: ['Nuts'], name: 'Dry fruit holige', kn: 'ಡ್ರೈ ಫ್ರೂಟ್ ಹೋಳಿಗೆ', note: 'Nuts, raisins and dates' },
  { id: 'holige-karjur', name: 'Karjur holige', kn: 'ಖರ್ಜೂರ ಹೋಳಿಗೆ', note: 'Dates' },
  { id: 'holige-carrot', name: 'Carrot holige', kn: 'ಕ್ಯಾರೆಟ್ ಹೋಳಿಗೆ', note: 'Carrot', confirm: true },
  { id: 'holige-chocolate', name: 'Chocolate holige', kn: 'ಚಾಕೊಲೇಟ್ ಹೋಳಿಗೆ', note: 'Chocolate', confirm: true },
  { id: 'holige-bili', name: 'Bili holige', kn: 'ಬಿಳಿ ಹೋಳಿಗೆ', note: 'The plain white one', confirm: true },
  { id: 'holige-green', name: 'Green holige', kn: 'ಗ್ರೀನ್ ಹೋಳಿಗೆ', note: 'Green', confirm: true },
  { id: 'holige-classic', name: 'Classic holige', kn: 'ಕ್ಲಾಸಿಕ್ ಹೋಳಿಗೆ', note: 'Golden, from the pan', confirm: true },
  { id: 'holige-orange', name: 'Orange holige', kn: 'ಆರೆಂಜ್ ಹೋಳಿಗೆ', note: 'Orange', confirm: true },
];

// groups follow the menu: sweets, undes and laddus, crunchy
export const groups = [
  { id: 'all', label: 'Everything' },
  { id: 'sweet', label: 'Sweets' },
  { id: 'unde', label: 'Undes and laddus' },
  { id: 'savoury', label: 'Crunchy' },
];

export const shelf = [
  { id: 'mysore-pak', kn: 'ಮೈಸೂರು ಪಾಕ್', about: 'The classic Mysuru sweet of gram flour, ghee and sugar.', name: 'Mysore pak', type: 'sweet' },
  { id: 'badusha', kn: 'ಬಾದುಷಾ', about: 'Flaky fried dough soaked in sugar syrup.', name: 'Badusha', type: 'sweet' },
  { id: 'karjikai', kn: 'ಕರ್ಜಿಕಾಯಿ', about: 'Crisp fried pastry parcel with a sweet filling.', name: 'Karjikai', type: 'sweet' },
  { id: 'kajjaya', kn: 'ಕಜ್ಜಾಯ', about: 'Fried rice and jaggery sweet.', name: 'Kajjaya', type: 'sweet' },
  { id: 'jaggery-burfi', name: 'Jaggery burfi', type: 'sweet', confirm: true },
  { id: 'milk-sweet', name: 'Milk sweet', type: 'sweet', confirm: true },
  { id: 'folded-sweet', name: 'Folded sweet', type: 'sweet', confirm: true },
  { id: 'pootharekulu', tags: ['Nuts'], name: 'Dry fruit rolls', type: 'sweet', confirm: true },
  { id: 'sheets', name: 'Pootharekulu sheets', type: 'sweet', confirm: true },
  { id: 'ellu-unde', kn: 'ಎಳ್ಳುಂಡೆ', about: 'Sesame and jaggery ball.', tags: ['Sesame'], name: 'Ellu unde', type: 'unde' },
  { id: 'ellu-unde-black', kn: 'ಕಪ್ಪು ಎಳ್ಳುಂಡೆ', about: 'Made with black sesame.', tags: ['Sesame'], name: 'Black ellu unde', type: 'unde' },
  { id: 'peanut-unde', kn: 'ಕಡಲೆಕಾಯಿ ಉಂಡೆ', about: 'Roasted peanut and jaggery ball.', tags: ['Peanuts'], name: 'Kadlekai unde', type: 'unde' },
  { id: 'gram-unde', name: 'Hurigadale unde', type: 'unde', confirm: true },
  { id: 'puri-unde', kn: 'ಪುರಿ ಉಂಡೆ', about: 'Puffed rice and jaggery ball.', name: 'Puri unde', type: 'unde' },
  { id: 'boondi-laddu', kn: 'ಬೂಂದಿ ಲಡ್ಡು', about: 'Tiny fried gram flour pearls bound in sugar syrup.', name: 'Boondi laddu', type: 'unde' },
  { id: 'sugar-balls', name: 'Sugar balls', type: 'unde', confirm: true },
  { id: 'chakli', kn: 'ಚಕ್ಕುಲಿ', about: 'Spiral snack, fried until crisp.', name: 'Chakli', type: 'savoury' },
  { id: 'chakli-masala', name: 'Masala chakli', type: 'savoury', confirm: true },
  { id: 'chakli-green', name: 'Green chakli', type: 'savoury', confirm: true },
  { id: 'mixture', kn: 'ಮಿಕ್ಸ್ಚರ್', about: 'A crunchy savoury mix.', name: 'Mixture', type: 'savoury' },
  { id: 'jackfruit-chips', kn: 'ಹಲಸಿನ ಚಿಪ್ಸ್', about: 'Thin jackfruit slices fried crisp.', name: 'Jackfruit chips', type: 'savoury' },
  { id: 'karela-chips', name: 'Bitter gourd chips', type: 'savoury', confirm: true },
  { id: 'sandige', name: 'Sandige', type: 'savoury', confirm: true },
];

// Questions shown on the page and written into FAQPage data. Only facts the shop has confirmed.
export const faqHome = [
  { q: 'Where is MHM Kuruk Thindi?', a: `We are at ${shop.street}, ${shop.area}, ${shop.city} ${shop.pin}, in Jayanagar 9th Block. Use Get directions to open the shop on Google Maps.` },
  { q: 'Which holige do you make?', a: `Our holige include ${holige.map((h) => h.name).join(', ')}. See the full list on the menu page.` },
  { q: 'How do I order?', a: `Build your box on this site, then send it to us on WhatsApp (${shop.whatsappShow}). Nothing is ordered or paid for on the website; we confirm everything with you on WhatsApp.` },
];
export const faqMenu = [
  { q: 'What are the prices?', a: 'Prices are not listed on the website. Add what you want to your box and send it on WhatsApp, or message us, and we will reply with prices.' },
  { q: 'Do any items contain nuts or other allergens?', a: 'Some do. Badami and dry fruit holige and the dry fruit rolls contain nuts, the kadlekai unde contains peanuts and the ellu undes contain sesame. Please tell us about any allergy before you order. Our Terms have the full food and allergy notice.' },
  { q: 'How does the box work?', a: 'Tap Add on anything you like and it goes into your box. When you are ready, send the box to us on WhatsApp. Nothing is ordered or paid for until we confirm with you.' },
];

// One rotation per category on the home page: holige, sweets, undes and laddus, crunchy (all 32 photos)
const fallbackNote = { sweet: 'Sweet', unde: 'Unde and laddu', savoury: 'Crunchy snack' };
export const categories = [
  { id: 'holige', label: 'Holige', full: 'Holige', items: holige.map((h) => ({ id: h.id, name: h.name, kn: h.kn, note: h.note })) },
  ...[['sweet', 'Sweets', 'Sweets'], ['unde', 'Undes', 'Undes and laddus'], ['savoury', 'Crunchy', 'Crunchy']].map(([id, label, full]) => ({
    id, label, full,
    items: shelf.filter((s) => s.type === id).map((s) => ({ id: s.id, name: s.name, kn: s.kn || '', note: s.about || fallbackNote[id] })),
  })),
];
