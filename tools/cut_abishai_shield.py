"""Abishai with his shield (walk, run, raising it, taking a blow on it), his hurt-and-recover, his spear throw and his low and high thrusts,
from Glen's five clips of 2026-12-16 (david-sling-3-art/abishai). The hurt and throw clips are on white, the others on green. Sizes are matched by HEAD, in
world2.js TUNE.SPRITE_SIZE. usage: python tools/cut_abishai_shield.py <frames of abishai_shield_walk.mp4>
<frames of abishai_shield_run_block.mp4> <frames of abishai_hurt_recover.mp4> <frames of abishai_spear_throw.mp4>
<frames of abishai_low_high_thrust.mp4>   then: python tools/make_manifest.py"""
import sys
from cutlib import key, sheet

WK, RN, HU, TH, LH = sys.argv[1:6]
# frames; how he's anchored: "mean" (one spot for the whole loop), "feet" (between his feet, each frame), "mass"; ms; loop; scale
CUTS = {
    "abishai_shield_walk": (WK, list(range(117, 143, 2)), "mean", 70, True, 0.66),
    "abishai_shield_run": (RN, list(range(39, 57, 2)), "mean", 62, True, 0.40),
    "abishai_shield_up": (RN, [92, 94, 96, 99, 104], "feet", 40, False, 0.40),
    "abishai_shield_hit": (RN, [114, 116, 118, 120, 122, 124, 126, 128], "feet", 55, False, 0.40),
    "abishai_hurt": (HU, [34, 35, 40, 42, 44, 47, 50, 53, 56, 60, 66], "mass", 80, False, 0.36),
    "abishai_throw": (TH, [109, 117, 122, 126, 133, 136, 137, 142, 143, 145], "mean", 60, False, 0.36),   # (the spear's out of his hand from 142: the game draws it flying)
    "abishai_low": (LH, [57, 53, 51, 49, 47, 45, 41], "mean", 40, False, 0.7),   # (Glen: played in reverse: drawn back, then out low)
    "abishai_high": (LH, [99, 101, 102, 103, 104, 106], "mean", 40, False, 0.7),
}
SRC = {WK: "abishai_shield_walk.mp4", RN: "abishai_shield_run_block.mp4", HU: "abishai_hurt_recover.mp4", TH: "abishai_spear_throw.mp4", LH: "abishai_low_high_thrust.mp4"}

for name, (d, idx, how, ms, loop, K) in CUTS.items():
    white = d in (HU, TH, LH)   # (on white, a loose spear in the air isn't his)
    sheet(name, [key(d, n, white, 0.5 if white else 0.02) for n in idx], how, ms, loop, K, SRC[d], idx, body_foot=white)
