"""The king's hall from Glen's painting of 2026-12-17 (david-sling-3-art/jerusalem/kings_hall.png): made just as wide as the room (44 tiles),
so nothing in it repeats; the wall meets the floor where the floor strip starts, and the floor is drawn out toward us to the screen's bottom.
usage: python tools/cut_hall.py <kings_hall.png>   -> assets/rooms/jerusalem3/hall.jpg, hall_floor.jpg"""
import os, sys
from PIL import Image
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "rooms", "jerusalem3")
W, H, FLOOR = 1584, 720, 124
im = Image.open(sys.argv[1]).convert("RGB"); h = round(im.height * W / im.width); s = im.resize((W, h), Image.LANCZOS)
wall, base = round(h * 776 / 857), round(h * 789 / 857)   # the wall's foot, and just under the pillars' feet
up = wall - (H - FLOOR + 2); out = Image.new("RGB", (W, H)); out.paste(s, (0, -up)); y = base - up
out.paste(s.crop((0, base, W, h)).resize((W, H - y), Image.BICUBIC), (0, y))
out.save(os.path.join(OUT, "hall.jpg"), quality=92); out.crop((0, H - FLOOR, W, H)).save(os.path.join(OUT, "hall_floor.jpg"), quality=92); print("cut from the top", up, "floor from", y)
