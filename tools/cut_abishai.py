"""Abishai's backflip (the double jump), his jab (B) and his step-and-thrust (the hard one), from Glen's two clips of
2026-12-16 (david-sling-3-art/abishai), all at one scale: his standing height in the video matched to abishai_idle.
usage: python tools/cut_abishai.py <frames of abishai_backflip.mp4> <frames of abishai_thrust_step.mp4>   then: python tools/make_manifest.py"""
import json, os, sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

FL, TH = sys.argv[1:3]; OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "sprites")
STAND = 210            # his height in abishai_idle, head to heel
HALF = 96              # (the flip spins round his middle, this far over his feet)
CUTS = {   # frames; where he's anchored: his middle (None), or a video x
    "abishai_flip": (FL, [84, 87, 90, 93, 96, 99, 102, 105, 108, 111, 114, 117, 120, 123, 126, 129, 132], None, 35),
    "abishai_jab": (TH, [116, 120, 124, 126, 128, 130, 132, 135, 138, 138], 440, 60),
    "abishai_lunge": (TH, [59, 65, 71, 77, 83, 88, 91, 94, 97, 100, 103], 440, 45),
}

def key(d, n):
    a = np.asarray(Image.open(os.path.join(d, f"{n:03d}.png")).convert("RGB")).astype(float); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    al = np.clip(1 - (g - np.maximum(r, b) - 15) / 45, 0, 1)
    al[(g > 120) & (g > r * 1.6) & (g > b * 1.6)] = 0   # (his tunic is dark green: only the bright screen goes)
    lab, k = ndimage.label(al > 0.3)
    if k > 1: size = ndimage.sum(al > 0.3, lab, range(1, k + 1)); al[(lab > 0) & ~np.isin(lab, 1 + np.where(size > 60)[0])] = 0
    a[..., 1] = np.minimum(g, np.maximum(r, b) + 12)
    im = Image.fromarray(a.clip(0, 255).astype(np.uint8)).convert("RGBA")
    im.putalpha(Image.fromarray((al * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6))); return im

def body(im):          # the man without his spear: (middle x, middle y), top, foot
    m = ndimage.binary_opening(np.asarray(im)[..., 3] > 128, iterations=9); ys, xs = np.where(m)
    return ((xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2), ys.min(), ys.max()

_, t, f = body(key(FL, 4)); K = STAND / (f - t); foot = body(key(TH, 137))[2]; print("standing", t, f, "scale %.4f" % K, "thrust foot", foot)
for name, (d, idx, ax, ms) in CUTS.items():
    fr = []
    for n in idx:
        im = key(d, n); (mx, my), _, _ = body(im); cx, cy = (mx, my) if ax is None else (ax, foot)
        fr.append((im.resize((round(im.width * K), round(im.height * K)), Image.LANCZOS), cx * K, cy * K))
    L = R = U = D = 0
    for im, cx, cy in fr:
        x0, y0, x1, y1 = im.getbbox(); L, R, U, D = max(L, cx - x0), max(R, x1 - cx), max(U, cy - y0), max(D, y1 - cy)
    L, R, U, D = (int(v) + 4 for v in (L, R, U, D)); w, h = L + R, U + D; sh = Image.new("RGBA", (w * len(fr), h))
    for i, (im, cx, cy) in enumerate(fr): c = Image.new("RGBA", (w, h)); c.paste(im, (round(L - cx), round(U - cy))); sh.paste(c, (i * w, 0))
    sh.save(os.path.join(OUT, name + ".png"), optimize=True)
    json.dump({"frames": len(fr), "frame_w": w, "frame_h": h, "ms_per_frame": ms, "loop": False, "align": "center" if ax is None else "feet",
               "anchor_x": L, "anchor_y": U + (HALF if ax is None else 0), "source": "abishai_backflip.mp4" if d == FL else "abishai_thrust_step.mp4", "video_frames": idx}, open(os.path.join(OUT, name + ".json"), "w"), indent=2)
    print(name, len(fr), w, h)
