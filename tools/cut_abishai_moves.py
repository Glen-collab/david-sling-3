"""Abishai's standing, talking, walking and jump from Glen's clip of 2026-12-17 (david-sling-3-art/abishai/abishai_moves_a.mp4, on green),
in place of Part Two's. (The clip's jabs and lunge: his own from 12-16 are kept, as Glen tuned their speed.)
usage: python tools/cut_abishai_moves.py <folder of the clip's frames, 001.png on>   then: python tools/make_manifest.py"""
import sys
from cutlib import key, sheet, tip
d, src = sys.argv[1], "abishai_moves_a.mp4"
def cut(name, idx, ms, loop, how="mean"): sheet(name, [tip(key(d, n, keep=0.01)) for n in idx], how, ms, loop, 0.6, src, idx, body_foot=True)
cut("abishai_idle", [1, 4, 7, 10, 13, 16, 19, 16, 13, 10, 7, 4], 160, True)   # (he breathes: there and back)
cut("abishai_talk", [33 + 4 * i for i in range(12)], 120, True)
cut("abishai_walk", [130 + round(i * 40 / 12) for i in range(12)], 100, True)
cut("abishai_jump", [184, 188, 202, 194], 120, False)   # (the game shows 1 going up and 2 coming down)
