"""Jerusalem's great wall from Glen's picture of 2026-12-17 (david-sling-3-art/jerusalem/great_wall.png, on green), made to repeat:
fifteen battlements wide, joined along the stones where the two ends differ least.
usage: python tools/cut_great_wall.py <great_wall.png>   -> assets/rooms/jerusalem3/great_wall.png (its top is the battlements' top)"""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "rooms", "jerusalem3")
SAT, HAZE, AMT, K = 0.56, np.array([250, 222, 190.]), 0.2, 0.8   # (paler than the houses in front of it; K: its size in the game)
im = Image.open(sys.argv[1]).convert("RGB"); a = np.asarray(im).astype(float); u = im.width / 2000; r, g, b = a[..., 0], a[..., 1], a[..., 2]
bg = np.median(a[:60].reshape(-1, 3), axis=0); over = g - np.maximum(r, b); full = bg[1] - max(bg[0], bg[2]); al = np.clip(1 - (over - 10) / (full * 0.6 - 10), 0, 1)
c = np.where(al[..., None] < 1, (a - bg * (1 - al[..., None])) / np.maximum(al, 0.08)[..., None], a).clip(0, 255); c[..., 1] = np.minimum(c[..., 1], np.maximum(c[..., 0] * 0.84, c[..., 2])); al[al < 0.2] = 0
top = int(np.where((al > 0.5).sum(1) > 200)[0][0]); x = np.dstack([c, al * 255])[top:top + round(690 * u)]
col = (x[10:40, :, 3] > 128).mean(0) > 0.5; st = np.where(np.diff(col.astype(int)) == 1)[0]; P = int(st[-1] - st[0]); F = x.shape[1] - P; print("starts", len(st), "period", P, "overlap", F)
A, B = x[:, P:P + F], x[:, :F]; cost = ((A - B) ** 2).sum(2); cost = ndimage.gaussian_filter(cost, 1.5); D = cost.copy()
for y in range(1, D.shape[0]): q = np.pad(D[y - 1], 2, constant_values=1e18); D[y] += np.min([q[i:i + F] for i in range(5)], axis=0)
seam = np.zeros(D.shape[0], int); seam[-1] = D[-1, 8:-8].argmin() + 8
for y in range(D.shape[0] - 2, -1, -1): lo = max(8, seam[y + 1] - 2); hi = min(F - 8, seam[y + 1] + 3); seam[y] = lo + D[y, lo:hi].argmin()
w = np.clip((np.arange(F)[None] - seam[:, None]) / 6 + 0.5, 0, 1)[..., None]; t = x[:, :P].copy(); t[:, :F] = A * (1 - w) + B * w
l = (t[..., :3] @ np.array([0.3, 0.59, 0.11]))[..., None]; t[..., :3] = (l + (t[..., :3] - l) * SAT) * (1 - AMT) + HAZE * AMT
o = Image.fromarray(t.clip(0, 255).astype(np.uint8)).resize((round(P * K / u), round(t.shape[0] * K / u)), Image.LANCZOS); o.save(os.path.join(OUT, "great_wall.png"), optimize=True); print(o.size)
