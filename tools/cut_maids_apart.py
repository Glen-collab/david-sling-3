"""The five women of the maids sheet (one clip, walking in a row) cut apart, each her own walking sheet (Glen 12-17: "separate them
out and just have regular people around Jerusalem"). Each is cut between the gaps beside her, frame by frame, and kept on her own
middle over the whole walk, so she walks in place as the group did.
usage: python tools/cut_maids_apart.py   (reads assets/sprites/maids.png)   -> assets/sprites/woman_1..5.png   then: python tools/make_manifest.py"""
import json, os
import numpy as np
from PIL import Image
from scipy import ndimage
SP = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "sprites")
j = json.load(open(os.path.join(SP, "maids.json"))); im = np.asarray(Image.open(os.path.join(SP, "maids.png"))); w, h, n = j["frame_w"], j["frame_h"], j["frames"]
cuts = []   # per frame: the five women's column spans
for f in range(n):
    a = im[:, f * w:(f + 1) * w, 3] > 40; c = a[40:200].sum(0); runs, s = [], None
    for x in range(w):
        if c[x] > 0 and s is None: s = x
        if c[x] == 0 and s is not None: runs.append((s, x)); s = None
    if s is not None: runs.append((s, w))
    assert len(runs) == 5, (f, runs)
    mids = [0] + [(runs[i][1] + runs[i + 1][0]) // 2 for i in range(4)] + [w]; cuts.append((mids, runs))
CW = 130
for i in range(5):
    cx = np.mean([(r[i][0] + r[i][1]) / 2 for _, r in cuts]); sh = np.zeros((h, CW * n, 4), np.uint8)
    for f, (mids, _) in enumerate(cuts):
        cell = np.zeros((h, w, 4), np.uint8); cell[:, mids[i]:mids[i + 1]] = im[:, f * w + mids[i]:f * w + mids[i + 1]]
        lab, k = ndimage.label(cell[..., 3] > 10); big = 1 + np.argmax(ndimage.sum(np.ones_like(lab), lab, range(1, k + 1))); cell[lab != big] = 0   # (a neighbor's heel)
        x0 = round(cx - CW / 2); src = cell[:, max(0, x0):x0 + CW]; sh[:, f * CW + max(0, -x0):f * CW + max(0, -x0) + src.shape[1]] = src
    Image.fromarray(sh).save(os.path.join(SP, f"woman_{i + 1}.png"), optimize=True)
    json.dump({**j, "frame_w": CW, "anchor_x": round(CW / 2), "source": j["source"] + f" (woman {i + 1} of 5, tools/cut_maids_apart.py)"}, open(os.path.join(SP, f"woman_{i + 1}.json"), "w"), indent=2)
    print(f"woman_{i + 1}", round(cx))
