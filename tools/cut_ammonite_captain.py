"""The Ammonite captain from Glen's one clip of 2026-12-17 (david-sling-3-art/ammonite/captain_shield.mp4, on green): standing behind his shield,
walking, running, and the thrust (the shield raised and the spear drawn back; then the spear over the shield, held out).
usage: python tools/cut_ammonite_captain.py <folder of the clip's frames, 001.png on>   then: python tools/make_manifest.py"""
import sys
from cutlib import key, sheet, tip
d, src = sys.argv[1], "captain_shield.mp4"
def cut(name, idx, ms, loop): sheet(name, [tip(key(d, n, shade=True, keep=0.01)) for n in idx], "mean", ms, loop, 0.4, src, idx, body_foot=True)
cut("amcaptain_idle", [1], 100, True)
cut("amcaptain_walk", [62 + i * 3 for i in range(12)], 120, True)
cut("amcaptain_run", list(range(162, 176)), 46, True)
cut("amcaptain_thrust", [184, 186, 188, 191, 192, 193, 194, 197, 201, 208], 70, False)   # (0-2 the windup, 3-9 the thrust)
