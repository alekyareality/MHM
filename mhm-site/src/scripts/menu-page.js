import './warm.js';
// Menu page: live search, section chips that follow the scroll, rolling-pin progress.
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const norm = (t) => t.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').trim();
const input = $('[data-q]'), status = $('[data-status-q]'), none = $('[data-none]');
const items = $$('[data-item]'), secs = $$('[data-sec]'), total = items.length;
function filter() {
  const words = norm(input.value).split(/\s+/).filter(Boolean);
  let shown = 0;
  items.forEach((li) => { const hit = words.every((w) => norm(li.dataset.find).includes(w)); li.hidden = !hit; if (hit) shown++; });
  secs.forEach((s) => {
    const n = $$('[data-item]:not([hidden])', s).length; s.hidden = n === 0;
    const c = $(`[data-chip-count="${s.dataset.sec}"]`); if (c) c.textContent = n;
    const chip = $(`[data-chip="${s.dataset.sec}"]`); if (chip) chip.closest('li').hidden = n === 0;
  });
  none.hidden = shown !== 0;
  if (!none.hidden) $('[data-none-link]').href = `https://wa.me/${document.body.dataset.whatsapp}?text=${encodeURIComponent(`Hi, do you have "${input.value.trim()}"?`)}`;
  status.textContent = words.length ? (shown ? `${shown} of ${total} items` : 'No items found') : `${total} items`;
}
input.addEventListener('input', filter);
$('[data-reset]').addEventListener('click', () => { input.value = ''; filter(); input.focus(); });
filter();
const chips = $$('[data-chip]'), seen = new Set();
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const io = new IntersectionObserver((es) => {
  es.forEach((e) => (e.isIntersecting ? seen.add(e.target.dataset.sec) : seen.delete(e.target.dataset.sec)));
  const cur = secs.map((s) => s.dataset.sec).find((id) => seen.has(id));
  chips.forEach((c) => {
    const on = c.dataset.chip === cur;
    on ? c.setAttribute('aria-current', 'location') : c.removeAttribute('aria-current');
    const row = c.closest('ul');
    if (on && row.scrollWidth > row.clientWidth) row.scrollTo({ left: c.offsetLeft - 24, behavior: calm.matches ? 'auto' : 'smooth' });
  });
}, { rootMargin: '-30% 0px -60% 0px' });
secs.forEach((s) => io.observe(s));
const nav = $('[data-mnav]'), first = secs[0], last = secs[secs.length - 1];
let tick = false;
function roll() {
  tick = false;
  const a = first.offsetTop, b = last.offsetTop + last.offsetHeight - innerHeight;
  nav.style.setProperty('--p', Math.min(1, Math.max(0, (scrollY - a) / Math.max(1, b - a))).toFixed(4));
}
addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(roll); } }, { passive: true });
addEventListener('resize', roll); roll();

// Motion. Content is visible by default: only cards still below the fold get the `pre` state, and a reveal fades them in as they arrive, staggered per batch.
if (!calm.matches) {
  const below = items.filter((li) => li.getBoundingClientRect().top > innerHeight);
  below.forEach((li) => li.classList.add('pre'));
  const rv = new IntersectionObserver((es) => {
    let k = 0;
    es.filter((e) => e.isIntersecting).forEach((e) => {
      const li = e.target; rv.unobserve(li);
      li.style.setProperty('--d', `${Math.min(k++, 5) * 60}ms`);
      li.classList.remove('pre');
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  below.forEach((li) => rv.observe(li));
}
// Section rule draws once when the section first comes into view.
const ro = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('seen'); ro.unobserve(e.target); } }), { threshold: 0.25 });
secs.forEach((s) => ro.observe(s));
// Add feedback: the picture gives a short nudge when something goes in the box.
$$('.m-grid .add').forEach((b) => b.addEventListener('click', () => {
  if (calm.matches) return;
  const pic = b.closest('li').querySelector('.m-pic');
  pic.classList.remove('nudge'); void pic.offsetWidth; pic.classList.add('nudge');
  pic.addEventListener('animationend', () => pic.classList.remove('nudge'), { once: true });
}));
