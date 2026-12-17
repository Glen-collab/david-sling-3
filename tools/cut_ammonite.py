"""The Ammonite soldier from Glen's one clip of 2026-12-17 (david-sling-3-art/ammonite/ammonite_walk_run.mp4, on green): standing, walking,
running, and the spear thrust (the spear leveled and drawn back; then the thrust, ending on his feet).
usage: python tools/cut_ammonite.py <folder of the clip's frames, 001.png on>   then: python tools/make_manifest.py"""
import sys
import numpy as np
from PIL import Image
from cutlib import key, sheet, tip
d, src = sys.argv[1], "ammonite_walk_run.mp4"
def tone(im):   # (his skin a little less orange, nearer the brothers')
    a = np.asarray(im).astype(float); l = (a[..., :3] @ np.array([0.3, 0.59, 0.11]))[..., None]; a[..., :3] = l + (a[..., :3] - l) * 0.8; return Image.fromarray(a.clip(0, 255).astype(np.uint8))
def cut(name, idx, ms, loop): sheet(name, [tone(tip(key(d, n, shade=True, keep=0.01))) for n in idx], "mean", ms, loop, 0.4, src, idx, body_foot=True)
cut("ammonite_idle", [2], 100, True)
cut("ammonite_walk", [51 + round(i * 29 / 12) for i in range(12)], 100, True)
cut("ammonite_run", [153 + round(i * 29 / 14) for i in range(14)], 50, True)
cut("ammonite_thrust", [201, 208, 209, 211, 212, 213, 215, 217, 227, 229], 70, False)   # (0-2 the windup, 3-9 the thrust)
