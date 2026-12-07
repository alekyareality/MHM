"""Repair the AI-generated hero reference so nothing looks painted out.
  1. top: remove the baked gold hairline and blend the darker band above it into the picture
  2. wood: the area under the tagline was smoothed flat where the original button sat;
     rebuild real grain there (keep the local lighting, borrow detail from clean wood nearby)
Reads src/assets/original/hero-ref.orig.webp, writes src/assets/hero-ref.webp.
Run: python3 scripts/repair-hero.py"""
import numpy as np, cv2
from PIL import Image
SRC, OUT = 'src/assets/original/hero-ref.orig.webp', 'src/assets/hero-ref.webp'
a = np.array(Image.open(SRC).convert('RGB'))
H, W = a.shape[:2]

# ---- 1. top hairline + band ----
L = a.astype(np.float32).mean(2)
row = int(np.argmax(L[90:106, :1400].mean(1))) + 90
m = np.zeros((H, W), np.uint8); m[row-2:row+3, :1530] = 255
a = cv2.cvtColor(cv2.inpaint(cv2.cvtColor(a, cv2.COLOR_RGB2BGR), m, 4, cv2.INPAINT_TELEA), cv2.COLOR_BGR2RGB).astype(np.float32)
Lf = a.mean(2)
g = np.clip((Lf[row+6:row+10].mean(0) + 1) / (Lf[row-8:row-4].mean(0) + 1), 1.0, 2.6)
g = cv2.GaussianBlur(g.reshape(1, -1), (0, 0), 40).reshape(-1)
y = np.arange(row - 4, dtype=np.float32) / (row - 5)
a[:row-4] *= (1 + (g[None, :] - 1) * (y * y * (3 - 2 * y))[:, None])[..., None]
for k, yy in enumerate(range(row-4, row+6)):
    t = (k + 1) / 11.0; a[yy] = a[row-5] * (1 - t) + a[row+6] * t

# ---- 1b. erase the baked tagline (TRADITIONAL / HEALTHY / DELICIOUS) - it is set as live text now ----
u = np.clip(a, 0, 255).astype(np.uint8)
gray = cv2.cvtColor(u, cv2.COLOR_RGB2GRAY)
bx0, by0, bx1, by1 = 30, 541, 612, 590
reg = gray[by0:by1, bx0:bx1]
med = cv2.medianBlur(reg, 25)
tm = ((reg.astype(np.int16) - med.astype(np.int16)) > 14).astype(np.uint8) * 255
tm = cv2.dilate(tm, np.ones((5, 5), np.uint8), iterations=2)
mfull = np.zeros((H, W), np.uint8); mfull[by0:by1, bx0:bx1] = tm
u = cv2.inpaint(cv2.cvtColor(u, cv2.COLOR_RGB2BGR), mfull, 6, cv2.INPAINT_TELEA)
a = cv2.cvtColor(u, cv2.COLOR_BGR2RGB).astype(np.float32)

# ---- 2. wood grain under the tagline ----
# The zone was smoothed flat. Keep its lighting, add anisotropic grain (streaks along x) whose contrast
# is measured from clean wood nearby, faded in with a wide feather so no edge is visible.
Y0, Y1, X1 = 574, 698, 535
sig = 7
rng = np.random.default_rng(22)
DX0, DX1, DY0, DY1 = 190, 300, 716, 840            # clean wood donor, crack-free
d = a[DY0:DY1, DX0:DX1]
dr = d / (cv2.GaussianBlur(d, (0, 0), sig) + 1.0)
target_std = float(np.clip(dr, .5, 1.6).std())
def layer(sx, sy, w):
    n = rng.standard_normal((H, W)).astype(np.float32)
    n = cv2.GaussianBlur(n, (0, 0), sigmaX=sx, sigmaY=sy)
    return w * n / (n[Y0:Y1, :X1].std() + 1e-6)
tex = layer(28, 1.1, .55) + layer(70, 3.0, .35) + layer(1.0, 1.0, .35) + layer(8, .8, .45)
tex = tex / (tex[Y0:Y1, :X1].std() + 1e-6) * target_std
print('grain std', round(target_std, 3))
mask = np.zeros((H, W), np.float32)
mask[Y0-6:Y1+6, 100:X1] = 1
mask[Y0-6:645, 0:100] = 1                           # keep the real leaf at bottom-left
mask[538:Y0, 30:605] = 1                            # regrain where the tagline was erased
mask = cv2.GaussianBlur(mask, (0, 0), 22)
lum = a.mean(2, keepdims=True)
light = np.clip(lum / 90.0, .35, 1.0)               # dark areas get less grain, like the rest of the photo
a = a * (1 + tex[..., None] * mask[..., None] * light)
Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).save(OUT, quality=92, method=6)
print('wrote', OUT)
