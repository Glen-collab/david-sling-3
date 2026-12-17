"""Israel's standard, four pictures of its cloth in the wind, from Glen's sheet of 2026-12-17 (david-sling-3-art/props/israel_standard_4.png,
on green), lined up on the spear point and the stones' foot: one strip, four frames (the game blends from one to the next).
Each piece of the sheet goes with the standard whose pole is nearest left of where the piece starts (the tassels hang over the even quarters).
usage: python tools/cut_standard4.py <israel_standard_4.png>   -> assets/rooms/twofronts/standard.png (prints TF.FLAG)"""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "rooms", "twofronts")
H = 300   # (its height in the game, px)
im = Image.open(sys.argv[1]).convert("RGB"); u = im.width / 2000; a = np.asarray(im).astype(float); r, g, b = a[..., 0], a[..., 1], a[..., 2]
bg = np.median(a[:30].reshape(-1, 3), axis=0); over = g - np.maximum(r, b); full = bg[1] - max(bg[0], bg[2]); al = np.clip(1 - (over - 10) / (full * 0.6 - 10), 0, 1)
c = np.where(al[..., None] < 1, (a - bg * (1 - al[..., None])) / np.maximum(al, 0.08)[..., None], a).clip(0, 255); c[..., 1] = np.minimum(c[..., 1], np.maximum(c[..., 0] * 0.9, c[..., 2] * 1.05)); al[al < 0.15] = 0
ty = np.where((al > 0.5).any(1))[0].min(); row = np.where(al[ty + round(12 * u)] > 0.5)[0]; tips = [row[0]] + [row[j + 1] for j in range(len(row) - 1) if row[j + 1] - row[j] > 50]   # (the four spear points)
assert len(tips) == 4, tips
lab, n = ndimage.label(al > 0.05); cols = np.broadcast_to(np.arange(al.shape[1])[None], al.shape); left = ndimage.minimum(cols, lab, range(1, n + 1))
owner = np.searchsorted([t - round(110 * u) for t in tips], left, side="right") - 1
cells = []
for i in range(4):
    mine = np.isin(lab, 1 + np.where(owner == i)[0]); A = al * mine; ys, xs = np.where(A > 0.5); top, bot, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max() + 1
    tip = xs[ys < top + 6].mean(); cells.append((tip, top, bot, x0, x1, np.dstack([c, A * 255])))
k = H / np.mean([q[2] - q[1] + 1 for q in cells]); L = max(q[0] - q[3] for q in cells) + 4; R = max(q[4] - q[0] for q in cells) + 4; U = max(q[2] - q[1] for q in cells) + 6
w, h = round((L + R) * k), round(U * k); sh = Image.new("RGBA", (w * 4, h))
for i, (tip, top, bot, x0, x1, p) in enumerate(cells):
    cell = Image.new("RGBA", (round(L + R), round(U))); piece = Image.fromarray(p[bot - round(U) + 1:bot + 1, x0:x1].clip(0, 255).astype(np.uint8))
    cell.paste(piece, (round(L - (tip - x0)), round(U) - piece.height)); sh.paste(cell.resize((w, h), Image.LANCZOS), (i * w, 0))
sh.save(os.path.join(OUT, "standard.png"), optimize=True); print("FLAG: frame", w, h, "pole's middle", round(L * k))
