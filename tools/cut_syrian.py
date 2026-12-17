"""The Syrian (Aramean) soldier from Glen's one clip of 2026-12-17 (david-sling-3-art/syrian/syrian.mp4, on green): standing, walking,
running, and the thrust (the spear raised over his head in both hands; then driven out, ending on his feet).
usage: python tools/cut_syrian.py <folder of the clip's frames, 001.png on>   then: python tools/make_manifest.py"""
import sys
from cutlib import key, sheet, tip
d, src = sys.argv[1], "syrian.mp4"
def cut(name, idx, ms, loop): sheet(name, [tip(key(d, n, shade=True, keep=0.01)) for n in idx], "mean", ms, loop, 0.4, src, idx, body_foot=True)
cut("syrian_idle", [1], 100, True)
cut("syrian_walk", [62 + round(i * 34 / 12) for i in range(12)], 110, True)
cut("syrian_run", [163 + i for i in range(14)], 46, True)
cut("syrian_thrust", [199, 203, 207, 211, 213, 215, 217, 221, 227, 233], 70, False)   # (0-2 the windup, 3-9 the thrust)
