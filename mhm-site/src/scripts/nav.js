// Header: solid after first scroll, mobile panel, current-section marker.
const bar = document.querySelector('[data-bar]');
const btn = document.querySelector('[data-menu]');
const nav = document.querySelector('[data-nav]');
if (bar) {
  const onScroll = () => bar.toggleAttribute('data-scrolled', scrollY > 24);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
}
if (btn && nav) {
  btn.hidden = false;
  const wide = matchMedia('(min-width: 901px)');
  const isOpen = () => btn.getAttribute('aria-expanded') === 'true';
  const set = (open) => {
    nav.classList.toggle('open', open);
    bar?.toggleAttribute('data-open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  };
  btn.addEventListener('click', () => set(!isOpen()));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && isOpen()) { set(false); btn.focus(); } });
  document.addEventListener('click', (e) => { if (isOpen() && !e.target.closest('.bar')) set(false); });
  wide.addEventListener('change', (e) => { if (e.matches) set(false); });
}
const links = [...document.querySelectorAll('[data-nav] a[href^="/#"]')];
if (links.length && location.pathname === '/') {
  const map = new Map(links.map((a) => [a.getAttribute('href').slice(2), a]));
  const seen = new Set();
  const io = new IntersectionObserver((es) => {
    es.forEach((e) => (e.isIntersecting ? seen.add(e.target.id) : seen.delete(e.target.id)));
    const cur = [...map.keys()].find((id) => seen.has(id));
    links.forEach((a) => (a === map.get(cur) ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current')));
    const home = document.querySelector('[data-nav] a.nh'); if (home) (cur ? home.removeAttribute('aria-current') : home.setAttribute('aria-current', 'page'));
  }, { rootMargin: '-35% 0px -55% 0px' });
  map.forEach((_, id) => { const el = document.getElementById(id); if (el) io.observe(el); });
}

// Reading-progress hairline along the bottom edge of the header.
if (bar && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const hair = document.createElement('i');
  hair.className = 'bar-prog'; hair.setAttribute('aria-hidden', 'true'); bar.appendChild(hair);
  let raf = 0;
  const draw = () => { raf = 0; const h = document.documentElement.scrollHeight - innerHeight; hair.style.transform = `scaleX(${h > 0 ? Math.min(1, scrollY / h) : 0})`; };
  addEventListener('scroll', () => { raf ||= requestAnimationFrame(draw); }, { passive: true }); draw();
}
