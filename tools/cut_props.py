"""Glen's spear and Benaiah's staff (2026-12-16, on magenta), keyed out and laid level, tip to the right, into assets/items.
usage: python tools/cut_props.py <folder with spear.jpg and benaiah_staff.jpg>   then: python tools/make_manifest.py"""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "items")
for n in ("spear", "benaiah_staff"):
    a = np.asarray(Image.open(os.path.join(sys.argv[1], n + ".jpg")).convert("RGB")).astype(float).copy(); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    al = np.clip(1 - (np.minimum(r, b) - g - 25) / 60, 0, 1)
    lab, k = ndimage.label(al > 0.3); size = ndimage.sum(al > 0.3, lab, range(1, k + 1)); al[lab != 1 + int(np.argmax(size))] = 0
    b[:] = np.minimum(b, np.maximum(g, r * 0.0) + 14)   # (the magenta on its outline)
    r[:] = np.where(ndimage.binary_dilation(al < 0.5, iterations=2), np.minimum(r, g + 60), r)
    im = Image.fromarray(a.clip(0, 255).astype(np.uint8)).convert("RGBA"); im.putalpha(Image.fromarray((al * 255).astype(np.uint8)))
    x0, y0, x1, y1 = im.getbbox(); im = im.crop((x0 - 2, y0 - 2, x1 + 2, y1 + 2)).rotate(-90, expand=True)
    im = im.resize((520, round(im.height * 520 / im.width)), Image.LANCZOS); im.save(os.path.join(OUT, n + ".png"), optimize=True); print(n, im.size)
