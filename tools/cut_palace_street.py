"""The palace street's pictures from Glen's four of 2026-12-17 (david-sling-3-art/jerusalem, on green): the palace's front, the stair
street climbing to it (seen behind the street), the courtyard with its fig tree and well, and the courtyard wall that runs on beside it.
usage: python tools/cut_palace_street.py <palace.png> <stair_street.png> <courtyard.png> <courtyard_wall.png>
  -> assets/rooms/jerusalem3/kit/j3_palace.png, j3_court.png, j3_court_wall.png; assets/rooms/jerusalem3/stairs.png (prints their sizes for CITY_KIT)"""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage
ROOT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "rooms", "jerusalem3")
def keyed(path):
    im = Image.open(path).convert("RGB"); a = np.asarray(im).astype(float); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    bg = np.median(a[:30].reshape(-1, 3), axis=0); over = g - np.maximum(r, b); full = bg[1] - max(bg[0], bg[2]); al = np.clip(1 - (over - 12) / (full * 0.6 - 12), 0, 1)
    c = np.where(al[..., None] < 1, (a - bg * (1 - al[..., None])) / np.maximum(al, 0.08)[..., None], a).clip(0, 255)
    rim = ndimage.binary_dilation(al < 0.6, iterations=3); c[..., 1] = np.where(rim, np.minimum(c[..., 1], np.maximum(c[..., 0] * 0.9, c[..., 2] * 1.05)), c[..., 1])   # (the screen's green on the edges; the leaves keep theirs)
    al[al < 0.15] = 0; lab, n = ndimage.label(al > 0.3); size = ndimage.sum(al > 0.3, lab, range(1, n + 1)); al[(lab > 0) & ~np.isin(lab, 1 + np.where(size > 0.002 * size.max())[0])] = 0   # (specks)
    out = Image.fromarray(np.dstack([c, al * 255]).clip(0, 255).astype(np.uint8)); return out.crop(out.getbbox())
def save(im, h, name, folder="kit"):
    im = im.resize((round(im.width * h / im.height), h), Image.LANCZOS); im.save(os.path.join(ROOT, folder, name) if folder else os.path.join(ROOT, name), optimize=True); print(name, im.size); return im
save(keyed(sys.argv[1]), 500, "j3_palace.png")   # (a little taller than the tallest house)
save(keyed(sys.argv[2]), 330, "stairs.png", None)
court = keyed(sys.argv[3]); k = 400 / court.height; save(court, 400, "j3_court.png")
wall = keyed(sys.argv[4]); save(wall, round(wall.height * k * court.width / court.width), "j3_court_wall.png")   # (the same scale as the courtyard's own wall)
