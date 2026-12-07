#!/usr/bin/env python3
"""Draws the vector ornament used for the old-style painted look.
Both files are single-colour tiles used as CSS masks, so the colour comes from the page.
  public/painted/rangoli.svg   repeat-x strip: rules, lotus, diamonds, dots (120 x 44)
  public/painted/scallop.svg   awning edge tile: solid top, scalloped bottom (64 x 76)
Run: python3 scripts/make-painted.py
"""
import math, pathlib
out = pathlib.Path(__file__).resolve().parent.parent / 'public' / 'painted'
out.mkdir(parents=True, exist_ok=True)

def petal(cx, cy, r_in, r_out, w, ang):
    # a teardrop petal pointing outward at angle ang (degrees)
    a = math.radians(ang)
    ux, uy = math.cos(a), math.sin(a)
    px, py = -uy, ux
    bx, by = cx + ux * r_in, cy + uy * r_in
    tx, ty = cx + ux * r_out, cy + uy * r_out
    c1 = (bx + px * w + ux * (r_out - r_in) * .25, by + py * w + uy * (r_out - r_in) * .25)
    c2 = (bx - px * w + ux * (r_out - r_in) * .25, by - py * w + uy * (r_out - r_in) * .25)
    return f'M{bx:.2f} {by:.2f}Q{c1[0]:.2f} {c1[1]:.2f} {tx:.2f} {ty:.2f}Q{c2[0]:.2f} {c2[1]:.2f} {bx:.2f} {by:.2f}Z'

W, H, cy = 120, 44, 22
parts = []
# top and bottom rules (run edge to edge so the tiles join into one line)
parts.append(f'<rect x="0" y="0" width="{W}" height="2.4"/>')
parts.append(f'<rect x="0" y="{H-2.4}" width="{W}" height="2.4"/>')
# lotus at the tile centre: 8 petals, then 8 short petals between, then a ring
cx = W / 2
d = ''.join(petal(cx, cy, 5, 17, 5.2, a) for a in range(0, 360, 45))
d += ''.join(petal(cx, cy, 5, 11, 2.6, a + 22.5) for a in range(0, 360, 45))
parts.append(f'<path d="{d}"/>')
parts.append(f'<circle cx="{cx}" cy="{cy}" r="3.2"/>')
# diamonds on the tile edge (half on each side, they join when tiled), with an inner cut-out
for x in (0, W):
    parts.append(f'<path fill-rule="evenodd" d="M{x} {cy-11}L{x+11} {cy} {x} {cy+11} {x-11} {cy}ZM{x} {cy-5.2}L{x-5.2} {cy} {x} {cy+5.2} {x+5.2} {cy}Z"/>')
# dot pairs and a small leaf between lotus and diamond
for x in (30, 90):
    parts.append(f'<circle cx="{x}" cy="{cy}" r="3.4"/>')
    parts.append(f'<circle cx="{x}" cy="{cy-11}" r="1.7"/><circle cx="{x}" cy="{cy+11}" r="1.7"/>')
    parts.append(f'<circle cx="{x-9}" cy="{cy}" r="1.5"/><circle cx="{x+9}" cy="{cy}" r="1.5"/>')
# pearl rows along both rules
for x in range(6, W, 12):
    if abs(x - cx) > 20 and abs(x) > 14 and abs(x - W) > 14:
        parts.append(f'<circle cx="{x}" cy="6.4" r="1.3"/><circle cx="{x}" cy="{H-6.4}" r="1.3"/>')
(out / 'rangoli.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}"><g fill="#000">{"".join(parts)}</g></svg>')

# awning edge: solid down to y=44, then one scallop per 64px tile
aw, ah, r = 64, 76, 32
(out / 'scallop.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {aw} {ah}" width="{aw}" height="{ah}"><path fill="#000" d="M0 0H{aw}V{ah-r}A{r} {r} 0 0 1 0 {ah-r}Z"/></svg>')
print('wrote', [p.name for p in out.iterdir()])
