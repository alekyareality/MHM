"""Trace src/assets/logo-maroon-clean.png into public/logo-sketch.svg.
Starts blank, draws a rough ghee pencil pass, then a clean paper ink pass, then fills in the real logo.
Pure CSS inside the SVG, works as <img>. Run: python3 scripts/make-logo-sketch.py"""
import math, random
import numpy as np, cv2
from PIL import Image
SRC, OUT = 'src/assets/logo-maroon-clean.png', 'public/logo-sketch.svg'
alpha = np.array(Image.open(SRC))[..., 3]
H, W = alpha.shape
mask = (alpha > 127).astype(np.uint8) * 255
cnts, _ = cv2.findContours(mask, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
shapes = []
for c in cnts:
    if cv2.contourArea(c) < 6: continue
    a = cv2.approxPolyDP(c, 0.9, True)[:, 0, :].astype(float)
    if len(a) >= 3: shapes.append(a)
def key(a):
    area = abs(cv2.contourArea(a.astype(np.float32)))
    return (-(area > 1500), -area if area > 1500 else a[:, 0].min())
shapes.sort(key=key)
def per(a):
    d = np.diff(np.vstack([a, a[:1]]), axis=0); return float(np.hypot(d[:, 0], d[:, 1]).sum())
def d_path(a, close=True):
    s = 'M' + ' '.join(f'{x:.1f} {y:.1f}' for x, y in a[:1]) + 'L' + ' '.join(f'{x:.1f} {y:.1f}' for x, y in a[1:])
    return s + ('Z' if close else '')
def wobble(a, seed):
    rnd = random.Random(seed)
    p1, p2, f1, f2 = rnd.uniform(0, 6.28), rnd.uniform(0, 6.28), rnd.uniform(.035, .06), rnd.uniform(.11, .17)
    out, t = [], 0.0
    pts = np.vstack([a, a[:1]])
    for i in range(len(pts) - 1):
        seg = pts[i + 1] - pts[i]; n = max(1, int(np.hypot(*seg) // 14))
        for k in range(n):
            out.append((pts[i] + seg * k / n, t)); t += np.hypot(*seg) / n
    res = []
    for q, t in out:
        amp = 1.5 * math.sin(t * f1 + p1) + 0.8 * math.sin(t * f2 + p2)
        res.append([q[0] + amp * .8 + rnd.uniform(-.25, .25), q[1] + amp * .6 + rnd.uniform(-.25, .25)])
    res = np.array(res); return np.vstack([res, res[:2]])
pmax = max(per(a) for a in shapes)
rough, ink, fill, t0 = [], [], [], 0.0
for i, a in enumerate(shapes):
    p = per(a); dur = 0.22 + 0.7 * math.sqrt(p / pmax)
    rough.append(f'<path pathLength="1" style="--d:{t0:.2f}s;--t:{dur:.2f}s" d="{d_path(wobble(a, i), False)}"/>')
    ink.append(f'<path pathLength="1" style="--d:{t0 + .18:.2f}s;--t:{dur:.2f}s" d="{d_path(a)}"/>')
    fill.append(d_path(a)); t0 += dur * (0.4 if p > 300 else 0.1)
END = t0 + 1.0
svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" role="img" aria-label="MHM Kuruk Thindi logo">
<style>
.pencil path,.ink path{{fill:none;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1;stroke-dashoffset:1;opacity:0;animation:draw var(--t) cubic-bezier(.45,.05,.3,1) var(--d) forwards}}
.pencil path{{stroke:#f4b63f;stroke-width:3.4}}
.ink path{{stroke:#f5f5f4;stroke-width:4.6}}
.disc{{fill:#f5f5f4;opacity:0;animation:in .7s ease {END - .75:.2f}s forwards}}
.solid{{fill:#512325;fill-rule:evenodd;opacity:0;animation:in .7s ease {END - .7:.2f}s forwards}}
.pencil{{animation:out .5s ease {END - .55:.2f}s forwards}}
.ink{{animation:out .5s ease {END - .45:.2f}s forwards}}
@keyframes draw{{0%{{stroke-dashoffset:1;opacity:1}}100%{{stroke-dashoffset:0;opacity:1}}}}
@keyframes in{{to{{opacity:1}}}}
@keyframes out{{to{{opacity:0}}}}
@media (prefers-reduced-motion:reduce){{.pencil,.ink{{display:none}}.disc,.solid{{animation:none;opacity:1}}}}
</style>
<circle class="disc" cx="{W/2}" cy="{H/2}" r="{W/2}"/>
<path class="solid" d="{''.join(fill)}"/>
<g class="pencil">{''.join(rough)}</g>
<g class="ink">{''.join(ink)}</g>
</svg>'''
open(OUT, 'w').write(svg); print(f'{len(shapes)} outlines, {len(svg)/1024:.1f} KB, finishes at {END:.1f}s')
