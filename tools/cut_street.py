"""Jerusalem's street things from Glen's sheet of 2026-12-17 (david-sling-3-art/jerusalem/street_things.png): ten of them, each at its
size in the game, and two to hang or stand close in front of the camera (dark and soft).
usage: python tools/cut_street.py <street_things.png>   -> assets/rooms/jerusalem3/kit/j3_*.png; prints the sizes city.js wants (CITY_KIT)"""
import os, sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "rooms", "jerusalem3", "kit")
BOX = {   # on a picture 2000 wide: left, top, right, bottom; its size in the game
    "stall_fruit": (30, 235, 392, 595, 0.56), "stall_pots": (436, 235, 778, 595, 0.56), "cart": (780, 295, 1216, 595, 0.44), "rug": (1230, 225, 1536, 580, 0.5), "line": (1588, 232, 1955, 580, 0.52),
    "jar": (112, 650, 300, 900, 0.32), "jars": (472, 655, 736, 905, 0.38), "baskets": (872, 648, 1112, 905, 0.31), "crates": (1208, 662, 1552, 905, 0.48), "well": (1632, 594, 1926, 925, 0.52),
    "cloth_1": (1628, 296, 1724, 485, 0.5), "cloth_2": (1727, 300, 1820, 512, 0.5), "cloth_3": (1823, 291, 1914, 495, 0.5),   # (the alleys' washing)
    "fg_cloth": (1822, 291, 1914, 495, 2.1), "fg_jar": (112, 650, 300, 900, 1.35) }
SAT, LIFT = 0.8, 1.02
im = Image.open(sys.argv[1]).convert("RGB"); k = im.width / 2000; sizes = []
for name, (x0, y0, x1, y1, s) in BOX.items():
    a = np.asarray(im.crop([round(v * k) for v in (x0, y0, x1, y1)])).astype(float); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    bg = np.array([88, 239, 3.]); over = g - np.maximum(r, b); full = 151.; al = np.clip(1 - (over - 14) / (full * 0.62 - 14), 0, 1)
    c = np.where(al[..., None] < 1, (a - bg * (1 - al[..., None])) / np.maximum(al, 0.08)[..., None], a).clip(0, 255)
    rim = ndimage.binary_dilation(al < 0.5, iterations=4); c[..., 1] = np.where(rim, np.minimum(c[..., 1], np.maximum(c[..., 0] * 0.82, c[..., 2])), c[..., 1]); al[al < 0.2] = 0
    al = np.minimum(al, ndimage.grey_erosion(al, size=3) * 0.7 + al * 0.3)
    lab, n = ndimage.label(al > 0.2); sz = ndimage.sum(al > 0.2, lab, range(1, n + 1)); al[(lab > 0) & ~np.isin(lab, 1 + np.where(sz > 120)[0])] = 0
    m = np.maximum(c[..., 0], c[..., 2]); c[..., 1] = np.where(c[..., 1] > m * 1.06, m * 0.92, c[..., 1])   # (green showing through fringes and under the stalls)
    l = (c @ np.array([0.3, 0.59, 0.11]))[..., None]; c = (l + (c - l) * SAT) * LIFT
    if name.startswith("fg_"): c *= 0.55
    o = Image.fromarray(np.dstack([c, al * 255]).clip(0, 255).astype(np.uint8)); o = o.crop(o.getchannel("A").point(lambda v: 255 * (v > 60)).getbbox())
    o = o.resize((round(o.width * s / k), round(o.height * s / k)), Image.LANCZOS)
    if name.startswith("fg_"): p = Image.new("RGBA", (o.width + 16, o.height + 16), (60, 30, 20, 0)); p.paste(o, (8, 8)); o = p.filter(ImageFilter.GaussianBlur(2.2))
    o.save(os.path.join(OUT, f"j3_{name}.png"), optimize=True); sizes.append(f"j3_{name}: {{ w: {o.width}, h: {o.height} }}")
print(", ".join(sizes))
