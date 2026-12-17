"""Abishai's run, his spear on his back (abishai_run.mp4, on white), and his run behind the shield (abishai_shield_run2.mp4, on
green; it takes the place of the first one). Glen, 2026-12-16. One whole stride of each, both feet.
usage: python tools/cut_abishai_run.py <frames of abishai_run> <frames of abishai_shield_run2>   then: python tools/make_manifest.py"""
import sys
import numpy as np
from PIL import Image
from cutlib import key, sheet, OUT
UP = 30   # (room over the picture's top)
def tip(im):   # the white clip cuts the point off his spear: the last of it, drawn on to a point over the edge
    a = np.asarray(im).copy(); c = np.zeros((a.shape[0] + UP, a.shape[1], 4), np.uint8); c[UP:] = a; xs = np.where(a[2, :, 3] > 128)[0]
    if len(xs) < 3: return Image.fromarray(c)
    w, mid, row = len(xs), xs.mean(), a[3, xs].copy(); row[:, 3] = 255; h = round(w * 1.7)
    for i in range(-2, h):
        half = w / 2 * (1 - max(0, i) / h); y = UP - 1 - i
        for x in range(int(mid - half), int(mid + half) + 1): c[y, x] = [*row[min(w - 1, max(0, round((x - mid + half) / max(1, 2 * half) * (w - 1))))][:3], round(255 * min(1, max(0.25, half + 0.5 - abs(x - mid))))]
    return Image.fromarray(c)
def tunic(im):   # the green clip's tunic, down to his own dark olive (abishai_run's)
    a = np.asarray(im).astype(float); r, g, b = a[..., 0], a[..., 1], a[..., 2]; m = np.clip((g - np.maximum(r, b) * 1.06) / 12, 0, 1); l = (r + g + b) / 3
    for k, v in ((0, 1.02), (1, 1.2), (2, 0.78)): a[..., k] = a[..., k] * (1 - m) + l * v * 0.94 * m
    return Image.fromarray(a.clip(0, 255).astype(np.uint8))
for d, src, name, white, s, L in ((sys.argv[1], "abishai_run.mp4", "abishai_run", True, 86, 28), (sys.argv[2], "abishai_shield_run2.mp4", "abishai_shield_run", False, 113, 29)):
    idx = [s + round(i * L / 14) for i in range(14)]; fr = [(tip if white else tunic)(key(d, n, white=white, keep=0.01)) for n in idx]
    sheet(name, fr, "mean", 46, True, 0.4, src, idx, body_foot=True)
