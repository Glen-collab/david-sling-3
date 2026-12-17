"""Jerusalem's alleys, from Glen's sheets of 2026-12-17 (david-sling-3-art/jerusalem): the four flat walls, and the five houses seen
from the side (each house's side runs back into the alley beside it). city.js draws them in perspective, so they're cut square.
usage: python tools/cut_alley.py <alley_walls_flat.png> <houses5_side.png>   -> assets/rooms/jerusalem3/alley_1..4.jpg, side_1..5.jpg"""
import os, sys
import numpy as np
from PIL import Image
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "rooms", "jerusalem3")
SAT, LIFT = 0.74, 1.03   # (as cut_houses.py)
WALLS = [(158, 182, 922, 503), (1074, 182, 1842, 503), (154, 640, 920, 1002), (1074, 636, 1846, 1003)]   # on a picture 2000 wide
SIDES = [(60, 592, 246, 802), (494, 541, 780, 802), (937, 349, 1128, 802), (1238, 563, 1628, 802), (1758, 524, 1923, 802)]
for src, boxes, name in ((sys.argv[1], WALLS, "alley"), (sys.argv[2], SIDES, "side")):
    im = Image.open(src).convert("RGB"); k = im.width / 2000
    for i, b in enumerate(boxes):
        c = np.asarray(im.crop([round(v * k) for v in b])).astype(float); r, g, bl = c[..., 0], c[..., 1], c[..., 2]
        bad = (g > r * 1.02) & (g > 90); print(name, i + 1, "green left:", int(bad.sum())); c[..., 1] = np.minimum(g, np.where(g > r * 0.95, r * 0.8, g))
        if bad.any(): c[bad] = np.median(c[~bad], axis=0) * 0.8
        l = (c @ np.array([0.3, 0.59, 0.11]))[..., None]; c = (l + (c - l) * SAT) * LIFT
        o = Image.fromarray(c.clip(0, 255).astype(np.uint8)).resize((b[2] - b[0], b[3] - b[1]), Image.LANCZOS); o.save(os.path.join(OUT, f"{name}_{i + 1}.jpg"), quality=92)
