"""Shared by the cut_*.py tools: a frame of one of Glen's clips (on green or on white paper) keyed out, and frames made into
a sprite sheet. Sizes are matched by HEAD afterward, in world2.js TUNE.SPRITE_SIZE."""
import json, os
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "sprites")

def key_green(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    al = np.clip(1 - (g - np.maximum(r, b) - 15) / 45, 0, 1)
    al[(g > 120) & (g > r * 1.6) & (g > b * 1.6)] = 0   # (his tunic is dark green: only the bright screen goes)
    rim = ndimage.binary_dilation(al < 0.5, iterations=3)   # (the screen's green on his outline)
    a[..., 1] = np.where(rim, np.minimum(g, np.maximum(r, b)), np.minimum(g, np.maximum(r, b) + 12)); return al
def key_white(a):
    lo, hi = a.min(-1), a.max(-1); pale = (lo > 150) & (hi - lo < 22)   # (the paper, and the soft gray shadow at his feet)
    lab, k = ndimage.label(pale); size = ndimage.sum(pale, lab, range(1, k + 1)); white = ndimage.maximum(lo, lab, range(1, k + 1)); edge = set(np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]])) - {0}
    bg = np.isin(lab, [i + 1 for i in range(k) if size[i] > 400 or (size[i] > 12 and white[i] > 244) or i + 1 in edge])   # (gaps between his arm and his side too; his eyes are duller than the paper: they stay)
    al = np.where(bg, 0.0, 1.0); near = ndimage.binary_dilation(bg, iterations=2) & ~bg; al[near] = np.clip((250 - lo[near]) / 110, 0, 1)
    k = np.maximum(al, 0.15)[..., None]; a[:] = np.where(near[..., None], (a - 255 * (1 - k)) / k, a); return al
def key(d, n, white=False, keep=0.02, shade=False):   # keep: a loose piece smaller than this share of the biggest goes (specks; a spear in the air)
    a = np.asarray(Image.open(os.path.join(d, f"{n:03d}.png")).convert("RGB")).astype(float).copy()
    al = key_white(a) if white else key_green(a)
    if shade: r, g, b = a[..., 0], a[..., 1], a[..., 2]; al[(g > 45) & (g > r * 1.3) & (g > b * 1.3)] = 0; a[..., 1] = np.minimum(g, 0.75 * r + 0.25 * b)   # (shadows on the green, and its tint on blurred edges; only for a man with no green on him)
    lab, k = ndimage.label(al > 0.3); size = ndimage.sum(al > 0.3, lab, range(1, k + 1))
    al[(lab > 0) & ~np.isin(lab, 1 + np.where(size > keep * size.max())[0])] = 0
    im = Image.fromarray(a.clip(0, 255).astype(np.uint8)).convert("RGBA")
    im.putalpha(Image.fromarray((al * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.5))); return im
UP = 30   # (room over the picture's top)
def tip(im):   # the picture's top cuts the point off his spear: the last of it, drawn on to a point over the edge
    a = np.asarray(im).copy(); c = np.zeros((a.shape[0] + UP, a.shape[1], 4), np.uint8); c[UP:] = a; xs = np.where(a[2, :, 3] > 128)[0]
    if len(xs) < 3: return Image.fromarray(c)
    w, mid, row = len(xs), xs.mean(), a[3, xs].copy(); row[:, 3] = 255; h = round(w * 1.7)
    for i in range(-2, h):
        half = w / 2 * (1 - max(0, i) / h); y = UP - 1 - i
        for x in range(int(mid - half), int(mid + half) + 1): c[y, x] = [*row[min(w - 1, max(0, round((x - mid + half) / max(1, 2 * half) * (w - 1))))][:3], round(255 * min(1, max(0.25, half + 0.5 - abs(x - mid))))]
    return Image.fromarray(c)

def sheet(name, frames, how, ms, loop, K, source, video_frames, body_foot=False, half=0):
    """how he's anchored: "mean" (one spot for the whole loop), "feet" (between his feet, each frame), "mass" (his middle, each
    frame), a list of (x, y) in the video, one a frame, "spin" (his middle both ways, `half` over his feet: a flip). body_foot: his own lowest point, not his staff's."""
    fr = []
    for q, im in enumerate(frames):
        if isinstance(how, list): fr.append([im, *how[q]]); continue
        m = np.asarray(im)[..., 3] > 128; thick = ndimage.binary_opening(m, iterations=max(3, round(2.7 / K)))
        ys, xs = np.where(thick); foot = ys.max() if body_foot else np.where(m.any(1))[0].max(); f = np.where(m[ys.max() - round(14 / K):ys.max() + 1].any(0))[0]
        if how == "spin": foot = (ys.min() + ys.max()) / 2
        fr.append([im, (f.min() + f.max()) / 2 if how == "feet" else (xs.min() + xs.max()) / 2 if how == "spin" else xs.mean(), foot])
    if how == "mean": mx = np.mean([f[1] for f in fr]); my = max(f[2] for f in fr); fr = [[f[0], mx, my] for f in fr]
    fr = [(im.resize((round(im.width * K), round(im.height * K)), Image.LANCZOS), cx * K, cy * K) for im, cx, cy in fr]
    L = R = U = D = 0
    for im, cx, cy in fr: x0, y0, x1, y1 = im.getbbox(); L, R, U, D = max(L, cx - x0), max(R, x1 - cx), max(U, cy - y0), max(D, y1 - cy)
    L, R, U, D = (int(v) + 4 for v in (L, R, U, D)); w, h = L + R, U + D; sh = Image.new("RGBA", (w * len(fr), h))
    for i, (im, cx, cy) in enumerate(fr): c = Image.new("RGBA", (w, h)); c.paste(im, (round(L - cx), round(U - cy))); sh.paste(c, (i * w, 0))
    sh.save(os.path.join(OUT, name + ".png"), optimize=True)
    json.dump({"frames": len(fr), "frame_w": w, "frame_h": h, "ms_per_frame": ms, "loop": loop, "align": "center" if half else "feet", "anchor_x": L, "anchor_y": U + half,
               "source": source, "video_frames": video_frames}, open(os.path.join(OUT, name + ".json"), "w"), indent=2)
    print(name, len(fr), w, h)
