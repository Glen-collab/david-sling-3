"""King David turning his back and walking away (Glen, 2026-12-16): bareheaded for missions (king_turn_away.mp4), crowned for
Jerusalem's alleys (king_crown_turn_away.mp4). The clips have him shrink as he goes; here he's kept one size (city.js does
the shrinking).
usage: python tools/cut_king_away.py <frames of king_turn_away> <frames of king_crown_turn_away>   then: python tools/make_manifest.py"""
import sys
import numpy as np
from PIL import Image
from cutlib import key, sheet
def box(im): m = np.asarray(im)[..., 3] > 128; r = np.where(m.sum(1) > 3)[0]; return m, r[0], r[-1]
def head(im, rows): m, t, _ = box(im); c = np.where(m[t + 10:t + rows].any(0))[0]; return (c.min() + c.max()) / 2   # his head's middle
# (turn, walk: the sheets' names; n0: where he starts to turn; back: his back's fully to us; tall: his height before he turns, px)
for d, src, turn, walk, n0, back, tall, deg in ((sys.argv[1], "king_turn_away.mp4", "king_turn_away", "king_back_walk", 145, 187, 571, 3), (sys.argv[2], "king_crown_turn_away.mp4", "king_crown_turn_away", "king_crown_back_walk", 133, 175, 583, 4)):
    ns = list(range(n0, 242)); fr = {n: key(d, n, shade=True, keep=0.3) for n in ns}
    hs = np.polyfit(ns, [box(fr[n])[2] - box(fr[n])[1] for n in ns], deg); ft = np.polyfit(ns, [box(fr[n])[2] for n in ns], deg)
    def even(n):   # one size, his feet's ground at y 650, his head's middle at x 640
        f = tall / np.polyval(hs, n); im = fr[n]; cx = head(im, int(60 / f) + 12); w = im.resize((round(im.width * f), round(im.height * f)), Image.LANCZOS)
        c = Image.new("RGBA", (1280, 704)); c.paste(w, (round(640 - cx * f), round(650 - np.polyval(ft, n) * f))); return c
    ev = {n: even(n) for n in ns}; small = lambda n: np.asarray(ev[n].resize((160, 88)))[..., 3].astype(float)
    best = min((np.mean([abs(small(s + i) - small(s + L + i)).mean() for i in range(3)]), s, L) for s in range(back, back + 18) for L in range(22, 34) if s + L + 2 <= 241)
    _, s, L = best; a = list(range(n0, s, 4)); b = [s + round(i * L / 12) for i in range(12)]; print("loop", best, [round(tall / np.polyval(hs, n), 2) for n in (n0, s, s + L)])
    sheet(turn, [ev[n] for n in a], [(640, 650)] * len(a), 90, False, 0.4, src, a); sheet(walk, [ev[n] for n in b], [(640, 650)] * 12, round(L / 24 / 12 * 1000), True, 0.4, src, b)
