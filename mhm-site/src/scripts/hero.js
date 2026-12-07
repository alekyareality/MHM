// Hero: the picture opens full size, then eases into a full-height left panel while two short films play one after the other on the right.
// Phones never shrink: the films sit under the button. Short wide screens get no film panel.
const hero = document.querySelector('[data-hero]');
if (hero) {
  const stage = hero.querySelector('[data-stage]');
  const panel = hero.querySelector('[data-vid]');
  const vids = [...panel.querySelectorAll('[data-v]')];
  const bars = [...panel.querySelectorAll('[data-prog]')];
  const toggle = panel.querySelector('[data-vid-toggle]');
  const snd = panel.querySelector('[data-snd]');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const wide = matchMedia('(min-width: 901px) and (min-height: 521px)');
  const shortWide = matchMedia('(min-width: 901px) and (max-height: 520px)');
  const FADE = 0.5;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  let soundOn = false, cur = 0, playing = false, userPaused = false, fading = false, raf = 0, started = false, onScreen = true;

  // single-file preview: films arrive as data: addresses, which Safari will not stream, so hand it blobs
  vids.forEach((v) => {
    const s = v.getAttribute('src');
    if (s && s.startsWith('data:')) fetch(s).then((r) => r.blob()).then((b) => { v.src = URL.createObjectURL(b); });
  });

  const load = (v) => { if (v.preload !== 'auto') { v.preload = 'auto'; v.load(); } };
  const setBtn = (paused) => {
    toggle.toggleAttribute('data-paused', paused);
    toggle.setAttribute('aria-label', paused ? 'Play video' : 'Pause video');
  };
  // Sound: films start muted (browsers block sound before a tap). One tap on the speaker turns sound on for both films.
  function setSound(on) {
    soundOn = on;
    vids.forEach((v, k) => { v.muted = !on; v.volume = on && k !== cur && fading ? v.volume : 1; });
    snd.setAttribute('aria-pressed', on ? 'true' : 'false');
    snd.setAttribute('aria-label', on ? 'Turn sound off' : 'Turn sound on');
    snd.title = on ? 'Sound on' : 'Sound off';
  }
  function ramp(from, to, ms) {
    if (!soundOn) return;
    const t0 = performance.now(); from.volume = 1; to.volume = 0;
    const step = () => {
      const k = Math.min(1, (performance.now() - t0) / ms);
      try { from.volume = 1 - k; to.volume = k; } catch (e) {}
      if (k < 1) requestAnimationFrame(step); else from.volume = 1;
    };
    requestAnimationFrame(step);
  }
  const paint = () => vids.forEach((v, k) => {
    bars[k].style.transform = `scaleX(${k < cur ? 1 : k > cur ? 0 : v.duration ? Math.min(1, v.currentTime / v.duration) : 0})`;
  });
  const away = () => document.hidden || !onScreen;

  function tick() {
    raf = 0;
    if (!playing) return;
    const v = vids[cur];
    paint();
    if (!fading && v.duration && v.duration - v.currentTime <= FADE) startNext();
    raf = requestAnimationFrame(tick);
  }
  function startNext() {
    fading = true;
    const old = vids[cur], k = (cur + 1) % vids.length, nv = vids[k];
    nv.currentTime = 0;
    const go = () => {
      if (soundOn) nv.volume = 0;
      nv.play().catch(() => {});
      ramp(old, nv, FADE * 1000);
      vids.forEach((x, i) => x.classList.toggle('on', i === k));
      setTimeout(() => { old.pause(); cur = k; fading = false; paint(); }, FADE * 1000 + 60);
    };
    if (nv.readyState >= 3) go(); else { load(nv); nv.addEventListener('canplay', go, { once: true }); }
  }
  vids.forEach((v, k) => v.addEventListener('ended', () => { if (playing && !fading && k === cur) startNext(); }));

  function play() {
    if (playing) return;
    playing = true; setBtn(false);
    const v = vids[cur]; load(v);
    v.play().catch(() => {
      if (soundOn) { setSound(false); v.play().catch(() => { playing = false; setBtn(true); }); }   // sound refused: carry on muted
      else { playing = false; setBtn(true); }                                                     // autoplay refused: leave poster and play button
    });
    if (!raf) raf = requestAnimationFrame(tick);
    load(vids[(cur + 1) % vids.length]);
  }
  function pause() {
    playing = false;
    vids.forEach((v) => v.pause());
    cancelAnimationFrame(raf); raf = 0;
  }
  const sync = () => { if (!started) return; if (away()) { if (playing) pause(); } else if (!userPaused && !reduce.matches && !playing) play(); };
  toggle.addEventListener('click', () => {
    if (playing) { userPaused = true; pause(); setBtn(true); } else { userPaused = false; play(); }
  });
  snd.addEventListener('click', () => {
    setSound(!soundOn);
    if (soundOn && !playing) { userPaused = false; play(); }   // a tap on the speaker also starts the film
  });
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; sync(); }, { threshold: 0.2 }).observe(panel);
  document.addEventListener('visibilitychange', sync);

  // The picture, stage and columns ease to the split by CSS transitions (no scaling, so nothing distorts); JS only flips the class.
  async function split() {
    const bar = document.querySelector('[data-bar]');
    hero.classList.add('is-leaving'); await sleep(240);
    bar?.removeAttribute('data-overlay');
    hero.classList.remove('is-leaving'); hero.classList.add('is-split');
    await sleep(980);
  }
  function splitNow() {
    document.querySelector('[data-bar]')?.removeAttribute('data-overlay');
    hero.classList.add('snap', 'is-split');
    void hero.offsetWidth;
    requestAnimationFrame(() => hero.classList.remove('snap'));
  }

  (async () => {
    if (shortWide.matches) return;
    if (document.readyState !== 'complete') await new Promise((r) => addEventListener('load', r, { once: true }));
    const t = performance.now();
    load(vids[0]);
    await Promise.race([new Promise((r) => (vids[0].readyState >= 3 ? r() : vids[0].addEventListener('canplay', r, { once: true }))), sleep(4500)]);
    if (wide.matches) {
      if (reduce.matches || scrollY > 40) splitNow();
      else { await sleep(Math.max(0, 2200 - (performance.now() - t))); if (scrollY > 40) splitNow(); else await split(); }
    } else await sleep(600);
    started = true;
    if (reduce.matches) { setBtn(true); return; }
    if (!away()) play();
  })();
}
