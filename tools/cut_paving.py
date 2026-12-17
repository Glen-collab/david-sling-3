"""Jerusalem's paving from Glen's strip of 2026-12-17 (david-sling-3-art/jerusalem/paving.png): its two courses of stones laid flat,
small and thin far off, bigger and deeper near us, so it reads as a street and not a wall's side.
usage: python tools/cut_paving.py <paving.png>   -> assets/rooms/jerusalem3/paving.jpg"""
import os, sys
import numpy as np
from PIL import Image
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "rooms", "jerusalem3")
W, H, TOP = 2760, 120, 0
im = Image.open(sys.argv[1]).convert("RGB"); u = im.width / 2000
def course(y0, y1):   # one course of stones, its two ends joined
    c = np.asarray(im.crop((0, round(y0 * u), im.width, round(y1 * u)))).astype(float); g = c[..., 1]; c[..., 1] = np.minimum(g, np.maximum(c[..., 0], c[..., 2]) * 0.9)
    F = 10; w = np.linspace(0, 1, F)[None, :, None]; t = c[:, :-F].copy(); t[:, :F] = c[:, -F:] * (1 - w) + c[:, :F] * w; return Image.fromarray(t.clip(0, 255).astype(np.uint8))
A, B = course(502, 579), course(579, 660); out = Image.new("RGB", (W, H), (120, 84, 46)); y = TOP
for i, (n, h, src, off) in enumerate([(6, 17, A, 0), (5, 18, B, 150), (4, 24, A, 333), (3, 31, B, 90), (2, 40, A, 520)]):   # (n: how many times round: fewer, so bigger, the nearer)
    s = src.resize((W // n, h), Image.LANCZOS)
    for k in range(-1, n + 1): out.paste(s, (k * (W // n) + off, y))
    y += h
t = np.asarray(out).astype(float); l = (t @ np.array([0.3, 0.59, 0.11]))[..., None]; t = l + (t - l) * 0.55; t = t * np.array([0.98, 0.95, 0.93])   # (a little grayer than the walls)
v = np.linspace(0.82, 1.02, H)[:, None, None]; t = t * v; t[:9] *= np.linspace(0.78, 1, 9)[:, None, None]   # (a little shade along its far edge)
Image.fromarray(t.clip(0, 255).astype(np.uint8)).save(os.path.join(OUT, "paving.jpg"), quality=92); print("last row ends", y)
# the alleys' floor, the same stones seen end on (city.js lays it back strip by strip, 460 px of it across the alley)
f = Image.new("RGB", (520, 144)); rows = [A.resize((1040, 24), Image.LANCZOS), B.resize((1040, 24), Image.LANCZOS)]
for i in range(6): f.paste(rows[i % 2].crop((i * 83 % 520, 0, i * 83 % 520 + 520, 24)), (0, i * 24))
t = np.asarray(f).astype(float); l = (t @ np.array([0.3, 0.59, 0.11]))[..., None]; Image.fromarray(((l + (t - l) * 0.55) * np.array([0.98, 0.95, 0.93])).clip(0, 255).astype(np.uint8)).save(os.path.join(OUT, "alley_floor.jpg"), quality=92)
