"""The HUD's round portraits from Glen's pictures (2026-12-18, on green, 1600 square): the green keyed out, a square around the head
(SQ: left, top, size, in the picture), 256 px.  usage: python tools/cut_portraits.py <folder with king.png, abishai.png, joab.png, benaiah.png>
  -> assets/items/portrait_<name>.png   (drawn in a round gold frame by main.js drawHeroFace)"""
import os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from cutlib import key_green
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "items")
SQ = {"king": (360, 200, 1040), "abishai": (360, 260, 920), "joab": (420, 110, 940), "benaiah": (470, 220, 900)}
for n, (x, y, s) in SQ.items():
    a = np.asarray(Image.open(os.path.join(sys.argv[1], n + ".png")).convert("RGB")).astype(float).copy(); al = key_green(a)
    im = Image.fromarray(np.dstack([a.clip(0, 255), al * 255]).astype(np.uint8)).crop((x, y, x + s, y + s)).resize((256, 256), Image.LANCZOS)
    im.save(os.path.join(OUT, f"portrait_{n}.png"), optimize=True); print(n)
