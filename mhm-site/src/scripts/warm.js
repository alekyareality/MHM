// Pictures below the screen load lazily. Once the page has settled, fetch the rest, so no plate is a blank box when the page is scrolled fast, printed, or a treat category is switched.
const warm = () => document.querySelectorAll('img[loading="lazy"]').forEach((i) => { i.loading = 'eager'; });
if (document.readyState === 'complete') setTimeout(warm, 300);
else addEventListener('load', () => setTimeout(warm, 300), { once: true });
