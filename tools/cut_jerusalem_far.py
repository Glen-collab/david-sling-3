"""Behind Jerusalem's streets, from Glen's two pictures of 2026-12-17 (david-sling-3-art/jerusalem): the sky and hills, and the town with
the palace and the tent, off its green. Each is cut wide enough for the whole street at its own speed, so neither repeats
(a 112-column street slides 2752 px; the sky 0.12 of that, the town 0.2).
usage: python tools/cut_jerusalem_far.py <sky.png> <town.png>   -> assets/rooms/jerusalem3/sky.jpg, town.png"""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "rooms", "jerusalem3")
W, H, SLIDE = 1280, 720, 2752
sw = round(W + SLIDE * 0.12) + 14; sky = Image.open(sys.argv[1]).convert("RGB").resize((sw, 790), Image.LANCZOS)
TOP = 250; out = Image.new("RGB", (sw, H)); out.paste(sky.crop((0, TOP, sw, 790)), (0, 0)); out.paste(sky.crop((0, 760, sw, 790)).resize((sw, H - 790 + TOP)), (0, 790 - TOP)); out.save(os.path.join(OUT, "sky.jpg"), quality=92)   # (the hills just over the roofs; under them, hidden)
tw = round(W + SLIDE * 0.2) + 14; im = Image.open(sys.argv[2]).convert("RGB"); a = np.asarray(im).astype(float); r, g, b = a[..., 0], a[..., 1], a[..., 2]
bg = np.median(a[:40].reshape(-1, 3), axis=0); over = g - np.maximum(r, b); full = bg[1] - max(bg[0], bg[2]); al = np.clip(1 - (over - 18) / (full * 0.6 - 18), 0, 1)
c = np.where(al[..., None] < 1, (a - bg * (1 - al[..., None])) / np.maximum(al, 0.08)[..., None], a).clip(0, 255)
rim = ndimage.binary_dilation(al < 0.6, iterations=5); c[..., 1] = np.where(rim, np.minimum(c[..., 1], np.maximum(c[..., 0], c[..., 2]) * 0.92), c[..., 1]); al[al < 0.15] = 0; al = np.minimum(al, ndimage.grey_erosion(al, size=3) * 0.6 + al * 0.4)
m = np.maximum(c[..., 0], c[..., 2]); c[..., 1] = np.where(c[..., 1] > m * 1.12, m * 1.0, c[..., 1])   # (the green still showing through the trees)
hz = np.linspace(0.3, 0.16, a.shape[0])[:, None, None]; c = c * (1 - hz) + np.array([250, 205, 175]) * hz   # (far off: the evening's haze, thicker toward the top)
t = Image.fromarray(np.dstack([c, al * 255]).clip(0, 255).astype(np.uint8)); th = round(im.height * tw / im.width); t = t.resize((tw, th), Image.LANCZOS)
LEVEL, UP = 60, 330   # (the hill falls away to the right: brought up this much at that end; and how much of the top is empty)
t = t.transform((tw, th), Image.AFFINE, (1, 0, 0, LEVEL / tw, 1, 0), Image.BICUBIC); t = t.crop((0, UP, tw, min(th - LEVEL, UP + 640))); t.save(os.path.join(OUT, "town.png"), optimize=True); print("sky", out.size, "town", t.size)
