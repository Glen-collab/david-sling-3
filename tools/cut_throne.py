"""King David on his throne, from one clip (king_throne_talk_rise_walk.mp4, in david-sling-3-art/king_david):
rest, talk and rise, all in one scale, with every frame lined up on the THRONE (the clip's camera drifts as he rises).
usage: python tools/cut_throne.py <folder of the clip's frames, 001.png...>   then: python tools/make_manifest.py"""
import json, os, sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

SRC = sys.argv[1]; OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "sprites")
K = 250 / 655          # his standing height, crown and all, is 250 px in the sheet
AX = 640               # the sprite's middle, as a video x
BOX = (400, -60, 880, 660)
CUTS = {"king_throne_rest": (23, 39, 9, True, True), "king_throne_talk": (43, 190, 62, True, False), "king_throne_rise": (190, 262, 37, False, False)}

def key(n):
    a = np.asarray(Image.open(os.path.join(SRC, f"{n:03d}.png")).convert("RGB")).astype(float); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    al = np.clip(1 - (g - np.maximum(r, b) - 15) / 45, 0, 1)
    al[((g > r + 30) & (g > b + 30)) | ((g > 50) & (g > r * 1.25) & (g > b * 1.25))] = 0
    lab, k = ndimage.label(al > 0.3)
    if k > 1: size = ndimage.sum(al > 0.3, lab, range(1, k + 1)); al[(lab > 0) & (lab != 1 + int(np.argmax(size)))] = 0
    a[..., 1] = np.minimum(g, np.maximum(r, b) + 6)
    im = Image.fromarray(a.clip(0, 255).astype(np.uint8)).convert("RGBA")
    im.putalpha(Image.fromarray((al * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6))); return im

def throne(im):        # the post at the back of the throne: its left edge, its tip, its foot
    m = np.asarray(im)[..., 3] > 128; x = np.where(m[300:640].sum(0) > 150)[0].min(); col = np.where(m[:, x + 4:x + 16].any(1))[0]
    return x, col.min(), col.max()

x0, t0, f0 = throne(key(30))
for name, (a, b, N, loop, pp) in CUTS.items():
    idx = [round(a + i * (b - a) / (N - (0 if loop and not pp else 1))) for i in range(N)]; fr = []
    for n in idx:
        im = key(n); x, t, f = throne(im); z = (f0 - t0) / (f - t)
        if name == "king_throne_rise" and n % 8 == 0 or n == 262: print(name, n, "throne", x, t, f, "zoom %.3f" % z)
        # one move: video -> steady video -> sheet
        w, h = round((BOX[2] - BOX[0]) * K), round((BOX[3] - BOX[1]) * K); s = 1 / (K * z)
        mid = im.resize((round(im.width * K * z), round(im.height * K * z)), Image.LANCZOS)
        c = Image.new("RGBA", (w, h)); c.paste(mid, (round((x0 - x * z - BOX[0]) * K), round((f0 - f * z - BOX[1]) * K))); fr.append(c)
    sh = Image.new("RGBA", (w * N, h)); [sh.paste(c, (i * w, 0)) for i, c in enumerate(fr)]
    sh.save(os.path.join(OUT, name + ".webp"), quality=90, method=6)
    json.dump({"frames": N, "frame_w": w, "frame_h": h, "ms_per_frame": 130 if pp else round((b - a) / 24 * 1000 / N), "loop": loop, "pingpong": pp, "align": "feet",
               "anchor_x": round((AX - BOX[0]) * K), "anchor_y": round((648 - BOX[1]) * K), "source": "king_throne_talk_rise_walk.mp4", "video_frames": idx}, open(os.path.join(OUT, name + ".json"), "w"), indent=2)
    print(name, N, w, h)
