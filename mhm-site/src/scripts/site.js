import './warm.js';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { change, fly } from './box.js';
gsap.registerPlugin(ScrollTrigger);
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- turntable: plates travel round an ellipse ---------- */
const table = $('[data-turntable]');
const all = $$('[data-spot]', table);
let spots = [], n = 0, at = 0, lastName = '', curCat = '';
const info = $('.chosen > div');
const desk = matchMedia('(width>=901px) and (height>520px)');
function place() {
  const W = table.clientWidth, H = table.clientHeight;
  // desktop: size the plates and the ring from the box the section leaves for them
  let rx, ry, cy, P = 0;
  if (desk.matches && H > 0) {
    const m = 6, ar = 0.74;                                   // edge margin; the tallest plate picture is about 0.72 of its width
    P = Math.min((H - 2 * m) / 0.97, W * 0.3, 640);           // front plate width: fits the height and never dominates the width
    ry = 0.2 * P;                                             // how deep the ring is (front to back)
    const used = 2 * ry + 0.75 * ar * P;                      // front plate bottom to back plate top
    cy = (H - used) / 2 + ry + 0.25 * ar * P;                 // the ring sits centred in the box
    const sideHalf = 0.38 * P;                                // half width of a plate at the left or right of the ring
    rx = Math.min(W / 2 - sideHalf - 12, (0.98 * P) / Math.sin((Math.PI * 2) / n)); // neighbours just touch; the ring never leaves the box
    table.style.setProperty('--p', P.toFixed(1) + 'px');
  } else {
    rx = W * 0.36; ry = H * 0.2; cy = H / 2;
    table.style.removeProperty('--p');
  }
  spots.forEach((s, i) => {
    const a = ((i - at) / n) * Math.PI * 2;
    const depth = (Math.cos(a) + 1) / 2; // 1 = front
    let x, y, sc, br;
    if (P) {
      x = Math.sin(a) * rx; y = cy - H / 2 + Math.cos(a) * ry;
      sc = 0.5 + 0.5 * depth ** 1.3;                          // smooth size falloff: neighbours stay close to the front plate
      br = 0.62 + 0.38 * depth;
    } else {
      x = Math.sin(a) * rx; y = Math.cos(a) * ry - ry * 0.35 + ry * 0.06 * depth ** 3;
      sc = 0.3 + 0.78 * depth ** 2.2;
      br = 0.55 + 0.45 * depth;
    }
    s.style.transform = `translate(-50%,-50%) translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${sc.toFixed(3)})`;
    s.style.filter = `brightness(${br.toFixed(3)})`;
    s.style.zIndex = Math.round(depth * 100);
    // only the front three plates are targets; the arrows, swipe and arrow keys reach the rest
    const front = depth > 0.8;
    s.style.pointerEvents = front ? '' : 'none';
    s.tabIndex = front ? 0 : -1;
  });
  const cur = spots[((at % n) + n) % n].dataset;
  if (lastName && lastName !== cur.name && !still.matches) info.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' });
  lastName = cur.name;
  $('[data-t-name]').textContent = cur.name;
  $('[data-t-kn]').textContent = cur.kn || '\u00a0';
  $('[data-t-note]').textContent = cur.note;
  spots.forEach((s) => (s.dataset === cur ? s.setAttribute('aria-current', 'true') : s.removeAttribute('aria-current')));
}
// keyboard-initiated moves do not animate
const turn = (d, instant = false) => { table.classList.toggle('instant', instant); at += d; place(); };
$('[data-prev]').onclick = (e) => turn(-1, e.detail === 0);
$('[data-next]').onclick = (e) => turn(1, e.detail === 0);
let startX = null, startT = 0, swiped = false;
table.addEventListener('pointerdown', (e) => { if (!e.isPrimary) return; startX = e.clientX; startT = e.timeStamp; swiped = false; });
addEventListener('pointerup', (e) => {
  if (startX === null || !e.isPrimary) return;
  const dx = e.clientX - startX; startX = null;
  const flick = Math.abs(dx) > 12 && Math.abs(dx) / (e.timeStamp - startT) > 0.11;
  if (Math.abs(dx) > 40 || flick) { swiped = true; turn(dx < 0 ? 1 : -1); }
});
addEventListener('pointercancel', () => (startX = null));
table.addEventListener('dragstart', (e) => e.preventDefault());
all.forEach((s) => s.addEventListener('click', (e) => {
  if (swiped) return;
  const i = spots.indexOf(s);
  let d = (((i - at) % n) + n) % n; if (d > n / 2) d -= n; turn(d, e.detail === 0);
}));
table.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight') turn(1, true);
  if (e.key === 'ArrowLeft') turn(-1, true);
});
new ResizeObserver(() => place()).observe(table);   // also catches fonts loading and the window resizing
addEventListener('resize', place);
function setCat(id) {
  curCat = id; steps = 0;
  spots = all.filter((s) => s.dataset.cat === id); n = spots.length; at = 0;
  all.forEach((s) => { s.hidden = s.dataset.cat !== id; });
  $$('[data-cat-tab]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.catTab === id)));
  table.classList.add('instant'); place();
}
$$('[data-cat-tab]').forEach((b) => b.addEventListener('click', () => { setCat(b.dataset.catTab); requestAnimationFrame(() => paintProg()); }));
let steps = 0;
setCat($$('[data-cat-tab]')[0].dataset.catTab);

/* ---------- auto-play: plates turn on their own; after one full turn the next category slides in and its tab fills as the plates go round.
   Any click, swipe or key press holds it for 9 s; hover, focus, a hidden tab or a section off screen pause it; the pause button stops it for good. ---------- */
const cats = $$('[data-cat-tab]').map((b) => b.dataset.catTab);
const tabs = $$('[data-cat-tab]');
const autoBtn = $('[data-treat-auto]');
const STEP = 2000, HOLD = 9000, SHOW = 5;   // five plates in each category, then the next category
let userStopped = false, holdUntil = 0, onView = false, near = false, swapping = false;
const paintAuto = () => {
  autoBtn.toggleAttribute('data-paused', userStopped);
  autoBtn.setAttribute('aria-label', userStopped ? 'Play auto-play' : 'Pause auto-play');
};
const paintProg = () => {
  tabs.forEach((b) => b.style.setProperty('--prog', b.dataset.catTab === curCat && !userStopped ? String(Math.min(1, (steps + 1) / Math.min(n, SHOW))) : '0'));
};
function nextCat() {
  swapping = true; table.classList.add('swap-out'); info.classList.add('swap-out');
  setTimeout(() => {
    setCat(cats[(cats.indexOf(curCat) + 1) % cats.length]);
    table.classList.remove('swap-out'); info.classList.remove('swap-out');
    table.classList.add('swap-in'); void table.offsetWidth;
    setTimeout(() => { table.classList.remove('swap-in'); swapping = false; }, 700);
    requestAnimationFrame(paintProg);
  }, 420);
}
function autoStep() {
  setTimeout(autoStep, STEP);
  if (userStopped || !onView || near || swapping || document.hidden || Date.now() < holdUntil) return;
  if (steps >= Math.min(n, SHOW) - 1) nextCat(); else { steps++; turn(1, still.matches); paintProg(); }
}
const section = $('#treats');
new IntersectionObserver(([e]) => { onView = e.isIntersecting; if (onView) paintProg(); }, { threshold: 0.45 }).observe(section);
section.addEventListener('focusin', (e) => { if (e.target.matches?.(':focus-visible')) near = true; });
$$('[data-turntable], .chosen, .shelf-end', section).forEach((el) => { el.addEventListener('pointerenter', () => (near = true)); el.addEventListener('pointerleave', () => (near = false)); });
section.addEventListener('focusout', () => (near = false));
['pointerdown', 'keydown'].forEach((t) => section.addEventListener(t, (e) => { if (!e.target.closest('[data-treat-auto]')) holdUntil = Date.now() + HOLD; }));
autoBtn.addEventListener('click', () => { userStopped = !userStopped; holdUntil = 0; paintAuto(); paintProg(); });
paintAuto(); setTimeout(autoStep, STEP);

/* ---------- add the plate in front to the box ---------- */
$('[data-add-current]').addEventListener('click', () => {
  const sp = spots[((at % n) + n) % n]; change(sp.dataset.name, 1); fly($('img', sp));
});

/* ---------- map on request ---------- */
const mapBox = $('[data-map]');
function loadMap() {
  if (mapBox.querySelector('iframe')) return;
  const f = document.createElement('iframe');
  f.src = mapBox.dataset.src; f.title = 'Map showing the shop'; f.loading = 'lazy';
  mapBox.replaceChildren(f);
}
$('[data-load-map]').onclick = loadMap;
// loads on its own as the map nears the screen; the button stays as a fallback
new IntersectionObserver(([e], o) => { if (e.isIntersecting) { loadMap(); o.disconnect(); } }, { rootMargin: '400px' }).observe(mapBox);

/* ---------- motion (content is complete without it) ---------- */
gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
  document.documentElement.classList.add('motion');

  // signature: the pin rolls across and opens up the holige behind it
  const tl = gsap.timeline({ scrollTrigger: { trigger: '.roll-stage', start: 'top 80%', end: 'center 42%', scrub: 0.5, invalidateOnRefresh: true } });
  tl.fromTo('[data-uncover]', { xPercent: 0 }, { xPercent: 100, ease: 'none' }, 0)
    .fromTo('[data-pin]', { x: () => -$('.roll-stage').clientWidth / 2 }, { x: () => $('.roll-stage').clientWidth / 2, ease: 'none' }, 0)
    .to('[data-pin]', { opacity: 0, duration: 0.08 });

  $$('main section:not(.hero)').forEach((sec) => {
    const els = $$('h2, h2 ~ p:not(.center):not(.actions), address, .filters, .tray', sec);
    if (!els.length) return;
    gsap.from(els, { y: 20, opacity: 0, duration: 0.6, stagger: 0.06, ease: 'power3.out', scrollTrigger: { trigger: sec, start: 'top 75%', once: true } });
  });
  // about photo settles in; review stars pop in one by one
  gsap.from('.about-fig img', { opacity: 0, scale: 1.06, duration: 1.1, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: '.about-fig', start: 'top 80%', once: true } });
  gsap.from('.stars svg', { scale: 0.4, opacity: 0, duration: 0.5, stagger: 0.09, ease: 'back.out(2)', clearProps: 'transform,opacity', scrollTrigger: { trigger: '.stars', start: 'top 88%', once: true } });
  return () => { document.documentElement.classList.remove('motion'); };
});

