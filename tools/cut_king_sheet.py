"""The king's map sheet from Glen's parchment of 2026-12-17 (david-sling-3-art/maps/king_sheet.png).
usage: python tools/cut_king_sheet.py <king_sheet.png>
 -> assets/maps/king_sheet.png (the green gone) and king_ink.png (only the seal, ribbon, leaves, border and compass, to lie over a painting)"""
import os, sys
import numpy as np
from PIL import Image
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "maps")
a = np.asarray(Image.open(sys.argv[1]).convert("RGB")).astype(float); r, g, b = a[..., 0], a[..., 1], a[..., 2]; m = np.maximum(r, b)
al = 1 - np.clip((g - m - 25) / 70, 0, 1); a[..., 1] = np.minimum(g, m * 1.0 + 4)
def save(alpha, n): Image.fromarray(np.dstack([a, alpha * 255]).clip(0, 255).astype(np.uint8)).resize((1280, 720), Image.LANCZOS).save(os.path.join(OUT, n))
save(al, "king_sheet.png")
H, W = al.shape; u = W / 2000; yy, xx = np.mgrid[0:H, 0:W] / u; lum = a @ np.array([.3, .59, .11])
ink = np.clip((200 - lum) / 70, 0, 1)                                   # the drawn lines
seal = np.hypot(xx - 289, yy - 239) < 125; purple = (b > g + 25) & (xx < 600) & (yy < 480); ink[seal | purple] = 1
save(ink * al, "king_ink.png")
