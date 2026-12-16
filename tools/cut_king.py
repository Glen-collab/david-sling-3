"""King David on his feet, from Glen's ten clips of 2026-12-16 (david-sling-3-art/king_david), on green: no crown, for missions
("why would he have it on for most missions"), and the walk and run with it (king_crown_*), for Jerusalem. His jump clip turns
over twice; one turn is used. The slash leaves out the frames where the clip's gold sparks touch the blade.
usage: python tools/cut_king.py <frames folders of king_jump_flip, king_sword, king_walk_run, king_crown_walk_run, king_hurt_pray,
king_sling_whirl, king_sling_throw, king_sling_run_throw, king_harp, king_climb_wall>   then: python tools/make_manifest.py"""
import sys
from cutlib import key, sheet

JF, SW, WR, CR, HP, WH, ST, SR, HA = sys.argv[1:10]
SRC = {JF: "king_jump_flip.mp4", SW: "king_sword.mp4", WR: "king_walk_run.mp4", CR: "king_crown_walk_run.mp4", HP: "king_hurt_pray.mp4",
       WH: "king_sling_whirl.mp4", ST: "king_sling_throw.mp4", SR: "king_sling_run_throw.mp4", HA: "king_harp.mp4"}
SEAT = (610, 612)
PRAY = (560, 646)   # (kneeling and praying, pinned to one spot: the one runs into the other)
loop = lambda a, n, k: [a + round(i * n / k) for i in range(k)]
for name, d, idx, how, ms, lp, half in (
    ("king_idle", JF, [213, 219, 225, 231, 237, 231, 225, 219], "mean", 200, True, 0),
    ("king_walk", WR, loop(43, 28, 14), "mean", 72, True, 0),
    ("king_run", WR, loop(205, 14, 14), "mean", 44, True, 0),
    ("king_jump", JF, [147, 151, 153, 157, 185, 187, 189], "mass", 60, False, 0),
    ("king_flip", JF, [159, 161, 163, 165, 167, 168, 169, 170, 171, 173], "spin", 48, False, 112),
    ("king_crouch", JF, [65, 73, 81, 89], "mean", 50, False, 0),
    ("king_point", JF, [33, 29, 25, 21, 17, 9, 17, 21, 25, 29], "mean", 110, False, 0),
    ("king_draw", SW, [17, 25, 33, 37, 41, 45, 49, 51, 53], "mean", 70, False, 0),
    ("king_slash", SW, [121, 125, 129, 131, 133, 135, 144, 147, 150], "mean", 50, False, 0),
    ("king_guard", SW, [225, 229, 233, 237, 241, 237, 233, 229], "mean", 160, True, 0),
    ("king_hurt", HP, [30, 32, 34, 37, 41, 47, 56, 68, 80, 90], "mass", 80, False, 0),
    ("king_kneel", HP, [91, 95, 99, 103, 107, 111, 116, 121, 126, 133], [PRAY] * 10, 110, False, 0),
    ("king_pray", HP, [140, 152, 164, 176, 188, 200, 212, 224, 236, 224, 212, 200, 188, 176, 164, 152], [PRAY] * 16, 260, True, 0),
    ("king_whirl", WH, list(range(164, 175)), "mean", 40, True, 0),
    ("king_sling", ST, [160, 165, 169, 172, 175, 177, 180, 183, 190], "mean", 40, False, 0),   # (the stone leaves at frame 6)
    ("king_run_whirl", SR, list(range(90, 114)), "mean", 42, True, 0),
    ("king_run_sling", SR, [231, 233, 234, 235, 239, 240, 241], "mean", 50, False, 0),   # (the stone leaves at frame 4; 236-238, where the cord runs off in a blur, are left out)
    ("king_harp_out", HA, [19, 27, 33, 43, 52, 58, 63, 67, 71, 75, 79, 85, 91, 97, 105, 115], [SEAT] * 16, 75, False, 0),
    ("king_harp", HA, list(range(125, 145, 2)), [SEAT] * 10, 84, True, 0),
    ("king_crown_idle", CR, [30], "mean", 200, True, 0),
    ("king_crown_walk", CR, loop(68, 30, 14), "mean", 72, True, 0),
    ("king_crown_run", CR, loop(200, 25, 25), "mean", 46, True, 0),
):
    sheet(name, [key(d, n, shade=True, keep=0.01 if d in (WH, ST, SR) else 0.3) for n in idx], how, ms, lp, 0.4, SRC[d], idx, body_foot=True, half=half)

# up a wall and over its top (king_climb_wall.mp4). The clip's own green wall never moves sideways: its face is at EDGE, and its
# top is read off each frame. Climbing: anchored HANDS (56) short of the face. Pulling over: on the top corner; standing up, he's
# eased IN (30) from the edge, for his wall's only a post
import os
import numpy as np
from PIL import Image
CL = sys.argv[10]; EDGE = 675; src = "king_climb_wall.mp4"; K = 0.4
def top(n):
    g = np.asarray(Image.open(os.path.join(CL, f"{n:03d}.png")).convert("RGB"))[:, 745, 1]; y = 703
    while y > 0 and g[y] <= 228: y -= 1
    return y + 1
idx = [105 + 3 * i for i in range(11)]
sheet("king_wallclimb", [key(CL, n, shade=True, keep=0.3) for n in idx], [(EDGE - 56 / K, 600)] * len(idx), 100, True, K, src, idx)
idx = [151, 157, 163, 168, 172, 175, 178, 181, 184, 187, 190, 193, 198, 204, 210, 214, 219, 226]
sheet("king_ledge", [key(CL, n, shade=True, keep=0.3) for n in idx], [(EDGE - 50 * max(0, (n - 204) / 22), top(n)) for n in idx], 62, False, K, src, idx)
