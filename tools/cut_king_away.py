"""King David turning his back and walking away (king_turn_away.mp4, 2026-12-16), for Jerusalem's alleys. The clip has him
shrink as he goes; here he's kept one size (city.js does the shrinking), and he wears the crown from his crowned walk.
usage: python tools/cut_king_away.py <frames of king_turn_away> <frames of king_crown_walk_run>   then: python tools/make_manifest.py"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage
from cutlib import key, sheet
TA, CR = sys.argv[1:3]; SRC = "king_turn_away.mp4"; TALL = 571   # (his height in the clip before he turns, px)
def box(im): m = np.asarray(im)[..., 3] > 128; r = np.where(m.sum(1) > 3)[0]; return m, r[0], r[-1]
def hair(im, rows=34):   # the top of his head: its middle, its top, its width a little way down
    m, t, _ = box(im); c = np.where(m[t + 10:t + rows].any(0))[0]; return (c.min() + c.max()) / 2, t, c.max() - c.min()
# the crown: the gold on his head, off the crowned walk
cw = key(CR, 68, shade=True, keep=0.3); a = np.asarray(cw).astype(int); m, t, _ = box(cw)
gold = (a[..., 0] > 120) & (a[..., 1] > 0.55 * a[..., 0]) & (a[..., 2] < 0.75 * a[..., 1]) & (a[..., 3] > 60); gold[t + 46:] = False
lab, k = ndimage.label(ndimage.binary_closing(gold, iterations=3)); size = ndimage.sum(gold, lab, range(1, k + 1)); band = ndimage.binary_fill_holes(lab == 1 + int(np.argmax(size)))   # (with its dark jewels)
ys, xs = np.where(band); CROWN = (xs.min() - 12, ys.min() - 12, xs.max() + 13, ys.max() + 13)
cr = np.asarray(cw).copy(); cr[..., 3] = np.minimum(cr[..., 3], ndimage.gaussian_filter(band * 255.0, 0.6).astype(np.uint8)); crown = Image.fromarray(cr).crop(CROWN)
TILT, SINK = 13, 13   # (it sits tipped back in that clip: levelled as his back comes round, over the frames 145-181; how far its middle is under the top of his hair)
lev = crown.rotate(-TILT, Image.BICUBIC, expand=True); bx = lev.getbbox(); lev = lev.crop(bx); half = lev.crop((round(lev.width * 0.46), 0, lev.width, lev.height))   # (from behind: its clean half, and that mirrored)
BACK = Image.new("RGBA", (half.width * 2, half.height)); BACK.paste(half.transpose(Image.FLIP_LEFT_RIGHT), (0, 0)); BACK.paste(half, (half.width, 0)); BACK = BACK.resize((84, round(half.height * 84 / BACK.width)), Image.LANCZOS)
def crowned(im, n):
    u = min(1, max(0, (n - 145) / 36)); c = BACK if n >= 157 else crown.rotate(-TILT * u, Image.BICUBIC, expand=True); cx, top, _ = hair(im, 60); out = im.copy()
    out.alpha_composite(c, (round(cx - c.width / 2 + 4 * (1 - u)), round(top + SINK - c.height / 2))); return out
if __name__ == "__main__":
    ns = list(range(145, 242)); fr = {n: key(TA, n, shade=True, keep=0.3) for n in ns}
    hs = np.polyfit(ns, [box(fr[n])[2] - box(fr[n])[1] for n in ns], 3); ft = np.polyfit(ns, [box(fr[n])[2] for n in ns], 3)
    def even(n):   # one size, his feet's ground at y 650, his head's middle at x 640
        f = TALL / np.polyval(hs, n); im = fr[n]; cx = hair(im, int(60 / f) + 12)[0]; w = im.resize((round(im.width * f), round(im.height * f)), Image.LANCZOS)
        c = Image.new("RGBA", (1280, 704)); c.paste(w, (round(640 - cx * f), round(650 - np.polyval(ft, n) * f))); return c
    ev = {n: crowned(even(n), n) for n in ns}
    small = lambda n: np.asarray(ev[n].resize((160, 88)))[..., 3].astype(float)
    best = min((np.mean([abs(small(s + i) - small(s + L + i)).mean() for i in range(3)]), s, L) for s in range(187, 205) for L in range(22, 34) if s + L + 2 <= 241); print("loop", best)
    _, s, L = best; turn = list(range(145, s, 4)); walk = [s + round(i * L / 12) for i in range(12)]
    sheet("king_turn_away", [ev[n] for n in turn], [(640, 650)] * len(turn), 90, False, 0.4, SRC, turn)
    sheet("king_back_walk", [ev[n] for n in walk], [(640, 650)] * 12, round(L / 24 / 12 * 1000), True, 0.4, SRC, walk)
