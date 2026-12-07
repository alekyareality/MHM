// Footer reveal. Plain CSS does the motion; this only arms it and plays it once.
// Nothing is hidden unless the footer is below the fold, JS is running and motion is allowed.
const foot = document.querySelector('[data-foot]');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
if (foot && !calm.matches && 'IntersectionObserver' in window && foot.getBoundingClientRect().top > innerHeight * 0.9) {
  const mark = foot.querySelector('[data-foot-mark]');
  mark?.removeAttribute('src'); // the logo draws itself when it arrives, not before
  foot.setAttribute('data-armed', '');
  new IntersectionObserver(([e], o) => {
    if (!e.isIntersecting) return;
    o.disconnect();
    if (mark) mark.src = mark.dataset.src;
    requestAnimationFrame(() => foot.setAttribute('data-in', ''));
  }, { threshold: 0.18 }).observe(foot);
}
