"""The Ammonite city's wall from Glen's picture of 2026-12-17 (david-sling-3-art/props/ammon_wall.png, on green): the wall with its doorway cut
out, and the two doors by themselves, so the game can swing them.
usage: python tools/cut_ammon_wall.py <ammon_wall.png>   -> assets/rooms/twofronts/city_wall.png, city_door_l.png, city_door_r.png
(prints what TF.FORT in game/twofronts.js needs)"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "rooms", "twofronts")
K, RIGHT = 0.736, 454   # (its size in the game; from the gate's middle to the wall's right end, px)
GX, GY, GR = 1275, 581, 168   # (the doorway, in a picture 2000 wide: its middle, where its arch starts, and half its width)
im = Image.open(sys.argv[1]).convert("RGB"); u = im.width / 2000; a = np.asarray(im).astype(float); r, g, b = a[..., 0], a[..., 1], a[..., 2]
bg = np.median(a[:40].reshape(-1, 3), axis=0); over = g - np.maximum(r, b); full = bg[1] - max(bg[0], bg[2]); al = np.clip(1 - (over - 8) / (full * 0.6 - 8), 0, 1)
c = np.where(al[..., None] < 1, (a - bg * (1 - al[..., None])) / np.maximum(al, 0.08)[..., None], a).clip(0, 255); c[..., 1] = np.minimum(c[..., 1], np.maximum(c[..., 0] * 0.86, c[..., 2])); al[al < 0.2] = 0
c = (c / 255) ** 0.8 * 255 * np.array([1.05, 1.0, 0.94]); c = c * 0.9 + np.array([250, 212, 165]) * 0.1   # (the evening sun and haze on it, so dark men show in front)
m = Image.new("L", im.size); d = ImageDraw.Draw(m); X, Y, R = GX * u, GY * u, GR * u; d.ellipse([X - R, Y - R, X + R, Y + R], fill=255); d.rectangle([X - R, Y, X + R, im.height], fill=255); hole = np.asarray(m).astype(float) / 255
pic = lambda al: Image.fromarray(np.dstack([c, al * 255]).clip(0, 255).astype(np.uint8))
def out(p, box, name):
    p = p.crop([round(v) for v in box]); s = K / u; p = p.resize((round(p.width * s), round(p.height * s)), Image.LANCZOS); p.save(os.path.join(OUT, name), optimize=True); return p.size
x0, y0 = 60 * u, 50 * u; x1 = X + RIGHT / K * u
print("wall", out(pic(al * (1 - hole)), (x0, y0, x1, im.height), "city_wall.png"))
print("doors", out(pic(hole), (X - R, Y - R, X, im.height), "city_door_l.png"), out(pic(hole), (X, Y - R, X + R, im.height), "city_door_r.png"))
print("gate: left", round((X - R - x0) / u * K), "right", round((X + R - x0) / u * K), "top", round((Y - R - y0) / u * K))
