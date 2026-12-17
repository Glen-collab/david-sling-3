"""The hills behind Two Fronts from Glen's painting of 2026-12-17 (david-sling-3-art/props/ammon_hills.png): as wide as the whole road needs
(128 columns slide 3328 px, the sky 0.12 of that), so it never repeats; a little evening haze on the land, so the people in front stand out.
usage: python tools/cut_ammon_hills.py <ammon_hills.png>   -> assets/rooms/twofronts/hills.jpg"""
import os, sys
import numpy as np
from PIL import Image
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "rooms", "twofronts")
W, H = 1280 + round(3328 * 0.12) + 14, 720
im = Image.open(sys.argv[1]).convert("RGB"); im = im.resize((W, round(im.height * W / im.width)), Image.LANCZOS).crop((0, 0, W, H))
a = np.asarray(im).astype(float); y = np.arange(H)
hz = (np.clip((y - 335) / 60, 0, 1) * 0.2)[:, None, None]   # (from the skyline down)
a = a * (1 - hz) + np.array([250, 212, 165]) * hz
Image.fromarray(a.clip(0, 255).astype(np.uint8)).save(os.path.join(OUT, "hills.jpg"), quality=92); print(W, H)
