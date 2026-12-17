"""Israel's foot soldier from Glen's two clips of 2026-12-17 (david-sling-3-art/israel/israel_a.mp4: walk, run, thrust;
israel_b.mp4: standing at the ready, and the cheer, his fist up), on green.
usage: python tools/cut_israel.py <frames of israel_a> <frames of israel_b>   then: python tools/make_manifest.py"""
import sys
from cutlib import key, sheet, tip
A, B = sys.argv[1], sys.argv[2]
def cut(name, d, src, idx, ms, loop): sheet(name, [tip(key(d, n, shade=True, keep=0.01)) for n in idx], "mean", ms, loop, 0.6, src, idx, body_foot=True)
cut("israel_idle", B, "israel_b.mp4", [1, 5, 9, 13, 17, 21, 25, 21, 17, 13, 9, 5], 140, True)   # (he breathes: there and back)
cut("israel_walk", A, "israel_a.mp4", [52 + round(i * 31 / 12) for i in range(12)], 100, True)
cut("israel_run", A, "israel_a.mp4", [162 + 2 * i for i in range(14)], 46, True)
cut("israel_jab", A, "israel_a.mp4", [208, 210, 212, 214, 216, 214, 212, 210], 80, True)   # (the front men, the spear out and back, behind the shield)
cut("israel_cheer", B, "israel_b.mp4", list(range(224, 242)), 70, True)
