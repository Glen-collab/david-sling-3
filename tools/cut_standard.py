"""Israel's standard from Glen's picture of 2026-12-17 (david-sling-3-art/props/israel_standard.png, on green): the pole (with its
stones) and the banner apart, so the game can ripple the cloth.
usage: python tools/cut_standard.py <israel_standard.png>   -> assets/rooms/twofronts/standard_pole.png, standard_banner.png (prints TF.FLAG)"""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "rooms", "twofronts")
H = 300   # (its height in the game, px: a little over the men)
im = Image.open(sys.argv[1]).convert("RGB"); u = im.width / 2000; a = np.asarray(im).astype(float); r, g, b = a[..., 0], a[..., 1], a[..., 2]
bg = np.median(a[:40].reshape(-1, 3), axis=0); over = g - np.maximum(r, b); full = bg[1] - max(bg[0], bg[2]); al = np.clip(1 - (over - 10) / (full * 0.6 - 10), 0, 1)
c = np.where(al[..., None] < 1, (a - bg * (1 - al[..., None])) / np.maximum(al, 0.08)[..., None], a).clip(0, 255); c[..., 1] = np.minimum(c[..., 1], np.maximum(c[..., 0] * 0.9, c[..., 2] * 1.05)); al[al < 0.15] = 0
ys, xs = np.where(al > 0.5); top, bot = ys.min(), ys.max(); k = H / (bot - top + 1)
CUT = round(912 * u)   # (between the pole's crossbar end and the banner's loop)
cb = np.where((al[:, :CUT] > 0.5).any(0))[0]; x0 = cb.min(); xb = np.where((al[:, CUT:] > 0.5).any(0))[0].max() + CUT + 1
pole = Image.fromarray(np.dstack([c, al * 255])[top:bot + 1, x0:CUT].clip(0, 255).astype(np.uint8)); ban = np.dstack([c, al * 255])[top:bot + 1, CUT - round(14 * u):xb].copy()
ban[:, :, 3][:, :round(14 * u)] *= 0 if False else 1
by = np.where((ban[..., 3] > 128).any(1))[0]; ban = ban[by.min():by.max() + 1]
pole = pole.resize((round(pole.width * k), H), Image.LANCZOS); bi = Image.fromarray(ban.clip(0, 255).astype(np.uint8)); bi = bi.resize((round(bi.width * k), round(bi.height * k)), Image.LANCZOS)
pole.save(os.path.join(OUT, "standard_pole.png"), optimize=True); bi.save(os.path.join(OUT, "standard_banner.png"), optimize=True)
px = (np.where((al[round(600 * u), :CUT] > 0.5))[0].mean() - x0) * k
print("FLAG: pole", pole.size, "its middle", round(px), "banner", bi.size, "at", round((CUT - round(14 * u) - x0) * k), round(by.min() * k))
