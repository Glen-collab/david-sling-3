"""Joab with his sword out (standing, walking, running, the slash), putting it away, hurt, and his run with it on his belt, from
Glen's five clips of 2026-12-16 (david-sling-3-art/joab), all on green. The slash leaves out the frames where the blade runs off
the top of the picture. usage: python tools/cut_joab.py <frames folders of joab_sword_slash, joab_sword_walk_run,
joab_sheathe_walk, joab_run, joab_hurt>   then: python tools/make_manifest.py"""
import sys
from cutlib import key, sheet

SL, SW, SH, RU, HU = sys.argv[1:6]
for name, d, idx, how, ms, loop, src in (
    ("joab_sword_idle", SW, [1, 4, 7, 10, 7, 4], "mean", 220, True, "joab_sword_walk_run.mp4"),
    ("joab_sword_walk", SW, list(range(110, 136, 2)), "mean", 75, True, "joab_sword_walk_run.mp4"),
    ("joab_sword_run", SW, [211, 213, 215, 217, 219, 222, 224, 226], "mean", 72, True, "joab_sword_walk_run.mp4"),
    ("joab_slash", SL, [15, 16, 17, 18, 19, 20, 21, 30], "mean", 50, False, "joab_sword_slash.mov"),
    ("joab_sheathe", SH, [9, 13, 16, 19, 23, 27, 49, 52, 55, 58, 61], "mean", 70, False, "joab_sheathe_walk.mov"),
    ("joab_run", RU, list(range(66, 94, 2)), "mean", 46, True, "joab_run.mov"),
    ("joab_hurt", HU, [1, 3, 5, 7, 10, 14, 20, 30], "mass", 70, False, "joab_hurt.mov"),
):
    sheet(name, [key(d, n) for n in idx], how, ms, loop, 0.4, src, idx, body_foot=True)
