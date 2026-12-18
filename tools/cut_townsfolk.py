"""Glen's townspeople at rest (2026-12-18): three pictures on green, five people each, standing still, so one frame apiece:
a man kneeling in prayer, an old woman bowed to the ground, a man standing with his head bowed, a mother on a stone with her baby,
a potter at his jar. Each picture's five come out the same size as each other, scaled so its standing man is a man's height.
usage: python tools/cut_townsfolk.py a.png b.png c.png   -> assets/sprites/pray_1..3, bow_1..3, bowed_1..3, mother_1..3, potter_1..3   then make_manifest.py
   or:  python tools/cut_townsfolk.py --set scroll,elders:2*,kids,grind,rest,lamb d.png   (12-18: each name takes that many pieces, left to
        right, as one picture: the two elders talking; * marks the standing man the sizes go by)  -> scroll_1.png, elders_1.png ..."""
import json, os, sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from cutlib import key_green, OUT
NAMES = ["pray", "bow", "bowed", "mother", "potter"]; MAN = 236   # px: the standing man's height in the game's sprites (the elders' 246 frame)
args = sys.argv[1:]; SET = None
if args[0] == "--set": SET = [(e.split(":")[0], int(e.split(":")[1].rstrip("*")) if ":" in e else 1, e.endswith("*")) for e in args[1].split(",")]; args = args[2:]
for v, path in enumerate(args, 1):
    a = np.asarray(Image.open(path).convert("RGB")).astype(float).copy(); al = key_green(a)
    lab, k = ndimage.label(al > 0.3); size = ndimage.sum(al > 0.3, lab, range(1, k + 1)); sl = ndimage.find_objects(lab)
    big = sorted([i for i in range(k) if size[i] > 0.15 * size.max()], key=lambda i: sl[i][1].start)
    groups = [(n, 1, j == 2) for j, n in enumerate(NAMES)] if not SET else SET; assert len(big) == sum(g[1] for g in groups), (path, len(big))
    gid, o = [], 0
    for j, g in enumerate(groups): gid += [j] * g[1]; o += g[1]
    owner = np.zeros(k + 1, int)
    for i in range(k):   # (the clay lumps and bowl go to the nearest of the five; specks go)
        if size[i] < 150: continue
        cx = (sl[i][1].start + sl[i][1].stop) / 2; owner[i + 1] = 1 + gid[min(range(len(big)), key=lambda j: max(0, sl[big[j]][1].start - cx, cx - sl[big[j]][1].stop))]
    man = sl[big[gid.index(next(j for j, g in enumerate(groups) if g[2]))]]; s = MAN / (man[0].stop - man[0].start)
    rgba = np.dstack([a.clip(0, 255), al * 255]).astype(np.uint8)
    for j in range(len(groups)):
        m = owner[lab] == j + 1; ys, xs = np.where(m); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        c = rgba[y0:y1, x0:x1].copy(); c[..., 3] = np.where(m[y0:y1, x0:x1], c[..., 3], 0)
        im = Image.fromarray(c); im = im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS)
        im.putalpha(im.getchannel("A").filter(ImageFilter.GaussianBlur(0.4))); n = f"{groups[j][0]}_{v}"
        im.save(os.path.join(OUT, n + ".png"), optimize=True)
        json.dump({"frames": 1, "frame_w": im.width, "frame_h": im.height, "ms_per_frame": 1000, "loop": True, "align": "feet", "anchor_x": im.width // 2, "anchor_y": im.height - 2,
                   "source": os.path.basename(path) + " (tools/cut_townsfolk.py)"}, open(os.path.join(OUT, n + ".json"), "w"), indent=2); print(n, im.size)
