// WhatsApp welcome chat: a non-modal panel (the page stays usable behind it).
import { text as boxText, total, onBox } from './box.js';
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)');
const coarse = matchMedia('(pointer: coarse)');
const panel = $('[data-chat]'), fab = $('.fab');
if (panel && fab) {
  const opens = $$('[data-wa-open]');
  const msg = $('[data-msg]'), quick = $('[data-quick]'), typing = $('[data-typing]');
  const hello = $$('[data-hello]'), boxReply = $('[data-box-reply]');
  let greeted = false;
  const isOpen = () => !panel.hidden;
  const scrollEnd = () => { const b = $('[data-chat-body]'); b.scrollTop = b.scrollHeight; };
  function greet() {
    if (greeted) return; greeted = true;
    if (still.matches) { hello.forEach((m) => (m.hidden = false)); typing.hidden = true; quick.hidden = false; return; }
    typing.hidden = false;
    setTimeout(() => { hello[0].hidden = false; }, 650);
    setTimeout(() => { hello[1].hidden = false; typing.hidden = true; quick.hidden = false; scrollEnd(); }, 1350);
  }
  function open() {
    panel.hidden = false; panel.dataset.open = '';
    opens.forEach((b) => b.setAttribute('aria-expanded', 'true'));
    greet();
    (coarse.matches ? panel : msg).focus({ preventScroll: true });
  }
  function close(refocus = true) {
    panel.hidden = true; delete panel.dataset.open;
    opens.forEach((b) => b.setAttribute('aria-expanded', 'false'));
    if (refocus) fab.focus();
  }
  opens.forEach((b) => b.addEventListener('click', () => (isOpen() ? close() : open())));
  $('[data-wa-close]').addEventListener('click', () => close());
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && isOpen()) close(); });
  if (location.hash === '#chat') open();
  quick.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b === boxReply) { go(boxText()); return; }
    msg.value = b.dataset.q;
    $$('button', quick).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    if (!coarse.matches) msg.focus();
  });
  msg.addEventListener('input', () => $$('button', quick).forEach((x) => x.removeAttribute('aria-pressed')));
  function go(t) {
    const body = (t || '').trim() || 'Hi, I would like to order from MHM Kuruk Thindi.';
    window.open(`https://wa.me/${panel.dataset.number}?text=${encodeURIComponent(body)}`, '_blank', 'noopener');
  }
  $('[data-go]').addEventListener('click', () => go(msg.value));
  msg.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) go(msg.value); });
  onBox(() => {
    const n = total();
    boxReply.hidden = n === 0;
    boxReply.textContent = `Send my box (${n} ${n === 1 ? 'item' : 'items'})`;
  });
}
