"""Joab with his sword out (standing, walking, running, the slash), putting it away, hurt, and his run with it on his belt, from
Glen's five clips of 2026-12-16 (david-sling-3-art/joab), all on green. The slash leaves out the frames where the blade runs off
the top of the picture. usage: python tools/cut_joab.py <frames folders of joab_sword_slash, joab_sword_walk_run,
joab_sheathe_walk, joab_run, joab_hurt, joab_climb_wall, joab_backflip, joab_walk, joab_shield_run_block,
joab_shield_walk_guard>   then: python tools/make_manifest.py"""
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

# up a wall and over its top (joab_climb_wall.mp4). The camera follows him, so each frame's anchored by hand: climbing, a spot
# HANDS (56) short of the wall; pulling over, the wall's top corner itself. Frames with a hand or a foot off the picture are left out
CL = sys.argv[6]; src = "joab_climb_wall.mp4"
idx = [58, 62, 70, 74, 78, 82, 86, 90, 98]
sheet("joab_wallclimb", [key(CL, n, shade=True) for n in idx], [(640, 650)] * len(idx), 100, True, 0.4, src, idx)
import numpy as np
EDGE = {150: (776, 4), 165: (740, 144), 170: (734, 200), 175: (720, 252), 180: (716, 310), 194: (680, 436), 198: (624, 464), 204: (552, 508)}
idx = [*EDGE, 211, 218, 225, 232]; fr = [key(CL, n, shade=True) for n in idx]; at = []
for n, im in zip(idx, fr):
    if n in EDGE: at.append(EDGE[n]); continue
    m = np.asarray(im)[..., 3] > 128; y = np.where(m.any(1))[0].max(); f = np.where(m[y - 30:y + 1].any(0))[0]; at.append(((f.min() + f.max()) / 2 - 118, y))   # (on top: his feet IN (47) from the corner)
sheet("joab_ledge", fr, at, 75, False, 0.4, src, idx)

# his jump and backflip, the walk with empty hands, and the shield (Glen, 2026-12-16, three more).
# (he walks bent low behind it; an upright walk with it, joab_shield_walk_upright.mp4, is kept for quiet scenes, not cut yet)
JF, WA, SB, SG = sys.argv[7:11]
for name, d, idx, how, ms, loop, src, half in (
    ("joab_jump", JF, [57, 61, 64, 66, 67, 123, 120, 118], "mass", 60, False, "joab_backflip.mp4", 0),
    ("joab_flip", JF, list(range(70, 112, 3)), "spin", 36, False, "joab_backflip.mp4", 112),
    ("joab_walk", WA, [86 + round(i * 46 / 14) for i in range(14)], "mean", 72, True, "joab_walk.mp4", 0),
    ("joab_shield_run", SB, list(range(54, 92, 2)), "mean", 36, True, "joab_shield_run_block.mp4", 0),
    ("joab_shield_walk", SG, [39 + round(i * 30 / 14) for i in range(14)], "mean", 72, True, "joab_shield_walk_guard.mp4", 0),
    ("joab_shield_up", SB, [124, 126, 128, 130, 133], "mean", 40, False, "joab_shield_run_block.mp4", 0),
    ("joab_shield_hit", SB, [128, 130, 133, 137], "mean", 70, False, "joab_shield_run_block.mp4", 0),
):
    sheet(name, [key(d, n, shade=True) for n in idx], how, ms, loop, 0.4, src, idx, body_foot=True, half=half)
