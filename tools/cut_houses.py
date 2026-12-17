"""Jerusalem's five houses from Glen's one picture (david-sling-3-art/jerusalem/houses5.png, on bright green, 2026-12-17).
usage: python tools/cut_houses.py <the picture>   -> assets/rooms/jerusalem3/kit/house_1..5.png, and their sizes for city.js"""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "rooms", "jerusalem3", "kit"); os.makedirs(OUT, exist_ok=True)
SIZE = 1   # (times the picture's own size, 2000 wide)
im = Image.open(sys.argv[1]).convert("RGB"); a = np.asarray(im).astype(float); r, g, b = a[..., 0], a[..., 1], a[..., 2]
bg = np.median(a[:40].reshape(-1, 3), axis=0); print(im.size, "green", bg)
over = g - np.maximum(r, b); full = bg[1] - max(bg[0], bg[2])
al = np.clip(1 - (over - 14) / (full * 0.75 - 14), 0, 1)
al = np.where(over > full * 0.75, 0, al); inv = np.maximum(al, 0.05)[..., None]
c = np.where(al[..., None] < 1, (a - bg * (1 - al[..., None])) / inv, a)
rim = ndimage.binary_dilation(al < 0.5, iterations=4); cap = np.maximum(c[..., 0], c[..., 2]) * 0.86; c[..., 1] = np.where(rim & (c[..., 1] > cap) & (c[..., 0] > c[..., 2]), np.minimum(c[..., 1], np.maximum(cap, c[..., 0] * 0.8)), c[..., 1])   # (no green on the edges; the plants inside keep theirs)
al = np.minimum(al, ndimage.grey_erosion(al, size=3) * 0.75 + al * 0.25); al[al < 0.12] = 0
m = ndimage.binary_dilation(al > 0.3, iterations=6); lab, n = ndimage.label(m); sizes = ndimage.sum(m, lab, range(1, n + 1)); big = [i + 1 for i in range(n) if sizes[i] > 20000]
boxes = sorted(((ndimage.find_objects(lab)[i - 1][1].start, i) for i in big))
k = 2000 / im.width * SIZE
SAT, LIFT, HAZE, FAR = 0.74, 1.03, (238, 205, 190), 0.3   # (a little less orange, to the title painting's honey stone; the far row fades into the sky)
lum = c @ np.array([0.3, 0.59, 0.11]); c = (lum[..., None] + (c - lum[..., None]) * SAT) * LIFT
for j, (_, i) in enumerate(boxes):
    A = np.where(lab == i, al, 0); ys, xs = np.where(A > 0.3); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    o = Image.fromarray(np.dstack([c, A * 255])[y0:y1, x0:x1].clip(0, 255).astype(np.uint8)); o = o.resize((round(o.width * k), round(o.height * k)), Image.LANCZOS); o.save(os.path.join(OUT, f"house_{j + 1}.png"), optimize=True); print(j + 1, o.size, "foot", y1)
    f = np.asarray(o).astype(float); f[..., :3] = f[..., :3] * (1 - FAR) + np.array(HAZE) * FAR; Image.fromarray(f.clip(0, 255).astype(np.uint8)).save(os.path.join(OUT, f"house_far_{j + 1}.png"), optimize=True)
# the old gray wall picture, warmed to the houses' stone: the alleys' walls, and (less) the great wall, till Glen has a new one
R = os.path.dirname(os.path.dirname(OUT)); w = np.asarray(Image.open(os.path.join(R, "w8/jerusalem/jvalley/tileable_wall.png")).convert("RGBA")).astype(float); wa = w[..., 3:]; w = w[..., :3]   # (the sky shows over its battlements)
h = np.asarray(Image.open(os.path.join(OUT, "house_4.png"))).astype(float); h = h[h[..., 3] > 250][:, :3]; h = np.percentile(h, 62, axis=0)
for name, q in (("alley_wall", 0.8), ("great_wall", 0.45)):
    t = h / w[wa[..., 0] > 250].mean(0); Image.fromarray(np.dstack([w * (1 - q) + w * t * q, wa]).clip(0, 255).astype(np.uint8)).save(os.path.join(R, "jerusalem3", name + ".png"), optimize=True)
