"""Benaiah hurt, jumping, and his backflip (his second jump), from Glen's two clips of 2026-12-16 (david-sling-3-art/benaiah),
both on white. usage: python tools/cut_benaiah.py <frames of benaiah_hurt.mov> <frames of benaiah_jump_flip.mp4>   then: python tools/make_manifest.py"""
import sys
from cutlib import key, sheet

HU, JU = sys.argv[1:3]
for name, d, idx, how, ms, K, half in (
    ("benaiah_hurt", HU, [11, 13, 16, 19, 22, 25, 28, 31, 34, 38, 42, 48], "mass", 75, 0.40, 0),
    ("benaiah_jump", JU, [21, 29, 33, 45, 73, 77, 81], "feet", 90, 0.75, 0),
    ("benaiah_flip", JU, [87, 89, 91, 93, 95, 97, 99, 101, 103, 105, 107, 109], "spin", 45, 0.75, 112),
):
    sheet(name, [key(d, n, True) for n in idx], how, ms, False, K, "benaiah_hurt.mov" if d == HU else "benaiah_jump_flip.mp4", idx, True, half)
