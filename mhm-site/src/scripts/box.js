// The order box. One state, shared by every page through localStorage.
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)');
const KEY = 'mhm-box';
let items = {};
try { items = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch {}
for (const k of Object.keys(items)) if (!Number.isInteger(items[k]) || items[k] < 1) delete items[k];

const listeners = new Set();
export const total = () => Object.values(items).reduce((t, q) => t + q, 0);
export const text = () => ['My MHM box:', ...Object.entries(items).map(([k, q]) => `${q} x ${k}`)].join('\n');
export const onBox = (fn) => { listeners.add(fn); fn(); };
export function change(name, d) {
  items[name] = (items[name] || 0) + d;
  if (items[name] <= 0) delete items[name];
  const st = $('[data-status]'); if (st) st.textContent = '';
  draw();
}
export function clear() { items = {}; draw(); }

let inBox = false;
const dock = $('[data-dock]');
function draw() {
  const rows = Object.entries(items), n = total();
  $$('[data-count]').forEach((el) => (el.textContent = n));
  const dc = $('[data-count-dock]'); if (dc) dc.textContent = n;
  if (dock) dock.hidden = n === 0 || inBox;
  $$('[data-fab-count]').forEach((el) => { el.textContent = n; el.hidden = n === 0; });
  $$('[data-buy]').forEach((w) => {
    const q = items[w.dataset.buy] || 0;
    $('.add', w).hidden = q > 0; $('.step', w).hidden = q === 0; $('output', w).textContent = q;
  });
  const list = $('[data-list]');
  if (list) {
    $('[data-empty]').hidden = rows.length > 0;
    $('[data-box-actions]').hidden = rows.length === 0;
    list.replaceChildren(...rows.map(([name, q]) => {
      const li = document.createElement('li');
      const label = document.createElement('span'); label.textContent = name;
      const qty = document.createElement('span'); qty.className = 'qty';
      const btn = (t, d, aria) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.setAttribute('aria-label', `${aria} ${name}`); b.onclick = () => change(name, d); return b; };
      const num = document.createElement('span'); num.textContent = q;
      qty.append(btn('−', -1, 'One less'), num, btn('+', 1, 'One more'));
      li.append(label, qty); return li;
    }));
  }
  try { localStorage.setItem(KEY, JSON.stringify(items)); } catch {}
  listeners.forEach((fn) => fn());
}
export async function fly(img) {
  if (still.matches || !img) return;
  const target = dock && !dock.hidden ? $('[data-count-dock]') : $('[data-count]');
  if (!target) return;
  const a = img.getBoundingClientRect(), b = target.getBoundingClientRect();
  const c = img.cloneNode(); c.className = 'fly'; c.removeAttribute('srcset'); c.removeAttribute('loading'); c.src = img.currentSrc || img.src; c.alt = '';
  Object.assign(c.style, { left: `${a.left + a.width / 2 - 60}px`, top: `${a.top + a.height / 3}px` });
  document.body.append(c);
  const aim = b.bottom > 0 && b.top < innerHeight && b.width ? { x: b.left - 60, y: b.top - 30 } : { x: innerWidth - 100, y: -90 };
  c.animate([{ transform: 'translate(0px,0px) scale(1)', opacity: 1 }, { transform: `translate(${aim.x - parseFloat(c.style.left)}px,${aim.y - parseFloat(c.style.top)}px) scale(.3)`, opacity: 0.4 }], { duration: 500, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'forwards' }).onfinish = () => c.remove();
}
document.addEventListener('click', (e) => {
  const w = e.target.closest('[data-buy]'); if (!w) return;
  const name = w.dataset.buy;
  if (e.target.closest('.add')) { change(name, 1); fly($('img', w.closest('li, article'))); }
  else if (e.target.closest('[data-plus]')) change(name, 1);
  else if (e.target.closest('[data-minus]')) change(name, -1);
});
const clearBtn = $('[data-clear]'); if (clearBtn) clearBtn.onclick = clear;
const sendBtn = $('[data-send]');
if (sendBtn) sendBtn.onclick = async () => {
  const wa = document.body.dataset.whatsapp;
  if (wa) return void window.open(`https://wa.me/${wa}?text=${encodeURIComponent(text())}`, '_blank', 'noopener');
  try { await navigator.clipboard.writeText(text()); $('[data-status]').textContent = 'Copied. Show it at the counter.'; }
  catch { $('[data-status]').textContent = text(); }
};
addEventListener('storage', (e) => {
  if (e.key !== KEY) return;
  try { items = JSON.parse(e.newValue || '{}'); } catch { items = {}; }
  draw();
});
const boxSection = $('#box');
if (boxSection && dock) new IntersectionObserver(([e]) => { inBox = e.isIntersecting; draw(); }, { threshold: 0.15 }).observe(boxSection);
draw();
