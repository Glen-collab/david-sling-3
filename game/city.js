// Jerusalem, the king's city between the missions (Glen 2026-12-16: "we could explore it ... a side scroller with parallax
// view ... super Mario world style but then turning down alleys"). A TEST so far: two streets and the alleys between them.
// David wears his crown here (Glen), walks, runs and talks; no weapons drawn in his own streets.
//   The streets are flat pictures sliding at different speeds, as everywhere else. An alley is drawn in true perspective:
//   its walls run back from the street to a point that stays in front of the camera, so the view down it turns as he
//   walks by. Up: he turns his back and walks off down it (Glen's clip), the camera leaning in after him, and he comes out
//   in the other street.
// The people's words are ours (drafts for Glen), not the Bible's.
const CITY = {
  HY: 180,              // px above the ground line: the eye's height, where the alleys' walls run to
  F: 560,               // the lens: smaller, and the alleys run back faster
  THICK: 38, BACK: 250,   // an alley wall's end: how far it stands out, and how far it runs back behind the house, px
  DEEP: 900,            // how far back an alley goes, px
  SLICES: 40,
  WALK_T: 2.1, WALK_Z: 620,   // s he takes walking off down it, and how far down he gets before the dark
  LEAN: 0.5,            // how far the camera leans in after him
  ARRIVE: 0.9, ARRIVE_K: 0.22,   // s it takes to settle back in the next street, from this much nearer
  HOUSE: 1,          // the houses' size (a door a man can walk in by)
  ROW: { P: 0.62, K: 0.74, UP: 26 },   // the roofs behind: their speed, size, and how far up the street's foot stands
  WALL_TOP: 72,         // where its battlements start, px down the screen
  WALL_P: 0.8,          // the great wall's speed, behind the upper street
  BACK_K: 0.86, BACK_UP: 12, BACK_SHADE: "brightness(0.74) saturate(0.85)",   // townspeople sat back against the houses: their size, how far up, their shade
  STAIRS: { X: 120, P: 0.55, UP: 60 },   // the stair street behind the King's Street: where it starts, its speed, and how far up its foot stands
};
const CITY_HOUSE = [{ w: 317, h: 228 }, { w: 394, h: 275 }, { w: 255, h: 466 }, { w: 428, h: 362 }, { w: 272, h: 486 }];   // (Glen's five, 12-17: tools/cut_houses.py)
// Each side of an alley: the corner house's own side (Glen's side views), running back as deep as the house is, as high as its
//  front; then one of his four walls, a thick block standing THICK px out into the alley, so its end shows like a pillar (Glen, 12-17)
const CITY_SIDE = { 1: { len: 192, h: 226 }, 2: { len: 295, h: 272 }, 3: { len: 200, h: 463 }, 4: { len: 402, h: 250 }, 5: { len: 172, h: 287 } };
const CITY_WALLS = { 1: { w: 764, h: 296 }, 2: { w: 768, h: 240 }, 3: { w: 766, h: 276 }, 4: { w: 772, h: 300 } };
const CITY_IN = [[9, 6], [6, 5], [7, 6], [3, 4], [4, 7]];   // how far in from each house picture's left and right edge its wall stands (the eaves hang over), px
const city = { people: [], houses: [], alleys: [], things: [], arrive: 0, drawn: 0 };
const cityAt = (id, k) => (roomById(id).c0 + k) * T;

const JERUSALEM3 = {
  key: "city", name: "Jerusalem", start: "market", strCap: 1, steps: [], entries: [], ownPage: false, cardName: "David",
  verse: ["Our feet are standing", "within your gates, Jerusalem!"], song: { title: "A Song of Ascents", ref: "Psalm 122, by David" },
  rooms: [
    { id: "market", name: "Market Street", w: 112, mx: 0, my: 2, mw: 3, far: "jerusalem3/sky", mid: "jerusalem3/town.png", midY: 0, midP: 0.2, floor: "jerusalem3/paving", right: "palace" },
    { id: "wall", name: "The Street Under the Wall", w: 112, mx: 0, my: 1, mw: 3, far: "jerusalem3/sky", floor: "jerusalem3/paving" },
    { id: "palace", name: "The King's Street", w: 100, mx: 0, my: 0, mw: 3, far: "jerusalem3/sky", floor: "jerusalem3/paving", left: "market" },   // (Glen's palace, courtyard and stair street, 12-17: up from Market Street's east end)
  ],
  spreads: [], card: {},
  hero: () => "king_crowned",
  build: R => cityBuild(R), update: dt => { city.arrive = Math.max(0, city.arrive - dt); },
  afterMid: (r, camX) => cityRow(r, camX), afterFar: () => {},
  drawBack: camX => cityBack(camX), draw: camX => cityPeople(camX), drawFront: () => {},
  area: { src: "../maps/area_city.jpg", R: 150, rooms: {   // (Glen's painting of the city, 2026-12-17)
    market: { trail: [[314, 200], [448, 248], [595, 301], [736, 336], [909, 364], [1075, 385]], label: [960, 298] },
    wall: { trail: [[307, 408], [435, 443], [576, 481], [736, 522], [896, 566], [973, 579]], label: [470, 548] },
    palace: { trail: [[1088, 352], [1062, 262], [996, 178], [884, 132], [762, 98], [640, 72]], label: [930, 60] } },   // (up the east side, to the palace by the tent)
    ways: { "market>wall": [[[573, 326], [522, 422]], [[947, 387], [890, 544]]] } },   // (down its stairs)
  mapDone: () => lmapPeople().every(lmapMet), mapGoal: () => cityGoal(), mini: (g, r, k, across) => cityMini(g, r, across), mapFace: (x, y, s) => { if (!drawPortrait("king", x, y, s, 0) && LAND_FACE.complete && LAND_FACE.naturalWidth) ctx.drawImage(LAND_FACE, x, y, s, s); },
  drawDavid: (d, x, y) => cityDavid(d, x, y), lens: camX => cityLens(camX),
};

// Glen's street things (12-17, tools/cut_street.py): their sizes, put in with the region kit's (region.js KIT)
const CITY_KIT = { j3_stall_fruit: { w: 192, h: 188 }, j3_stall_pots: { w: 182, h: 184 }, j3_cart: { w: 186, h: 121 }, j3_rug: { w: 146, h: 169 }, j3_line: { w: 180, h: 171 }, j3_jar: { w: 54, h: 73 }, j3_jars: { w: 94, h: 87 },
  j3_baskets: { w: 69, h: 73 }, j3_crates: { w: 155, h: 107 }, j3_well: { w: 143, h: 164 },
  j3_palace: { w: 995, h: 500 }, j3_court: { w: 1034, h: 400 }, j3_court_wall: { w: 1058, h: 158 }, j3_fg_cloth: { w: 205, h: 434 }, j3_fg_jar: { w: 245, h: 324 } };   // (the palace street's, tools/cut_palace_street.py)
function cityBuild(R) {
  Object.assign(KIT, CITY_KIT); for (const n in CITY_KIT) kitImg(n); for (let i = 1; i < 4; i++) kitImg("j3_cloth_" + i);
  for (const n of ["sky", "town.png", "alley_floor", "paving", "great_wall.png", "alley_1", "alley_2", "alley_3", "alley_4", "side_1", "side_2", "side_3", "side_4", "side_5", "stairs.png"]) roomImg("jerusalem3/" + n);   // (all loaded before he gets to them)
  for (let i = 1; i < 6; i++) { kitImg("house_" + i); kitImg("house_far_" + i); }
  city.people.length = city.houses.length = city.alleys.length = city.things.length = 0;
  // house: which of Glen's five, its left edge in columns; alley: from column a to b
  const row = (room, list) => { const c = R(room); ground(c, c + 111); for (const [n, k] of list) city.houses.push({ room, n: "house_" + n, ...CITY_HOUSE[n - 1], x: (c + k) * T }); return c; };
  const alley = (room, a, b, to, at, say, L, Rt) => { const c = roomById(room).c0; const n = h => +h.n.slice(-1) - 1, H_ = city.houses.filter(h => h.room === room), lh = H_.find(h => n(h) === L[0] - 1 && Math.abs(h.x + h.w - (c + a) * T) < T), rh = H_.find(h => n(h) === Rt[0] - 1 && Math.abs(h.x - (c + b) * T) < T);
    city.alleys.push({ room, x0: lh.x + lh.w - CITY_IN[n(lh)][1], x1: rh.x + CITY_IN[n(rh)][0], L, R: Rt });   // (from the houses' own walls, so no sky shows between a house and its side)
     rPath(room, c + (a + b) / 2 - 0.5, to, at, say, "none"); region.paths[region.paths.length - 1].walk = CITY.WALK_T; };
  const put = (room, n, k, s = 1) => city.things.push({ room, n, x: cityAt(room, k), s });
  let c = row("market", [[5, 0.2], [4, 8], [2, 20.1], [1, 37.1], [3, 45.9], [4, 53], [5, 64.9], [2, 72.5], [3, 89.5], [1, 96.6], [5, 105.4]]);
  alley("market", 31, 37.1, "wall", 34, "Up: turn down the alley.", [2, 3], [1, 1]);   // (its sides: [the corner house, the wall after it])
  alley("market", 83.4, 89.5, "wall", 86, null, [2, 4], [3, 2]);
  for (const [n, k] of [["baskets", 8.2], ["stall_fruit", 16.6], ["cart", 42.2], ["jar", 53.6], ["stall_pots", 60.7], ["rug", 79.2], ["well", 93.3], ["jars", 102.4]]) put("market", "j3_" + n, k);
  c = row("wall", [[5, 0.5], [4, 20], [3, 38.2], [2, 55], [1, 74], [5, 90.6]]);
  alley("wall", 31.9, 38.3, "market", 34, null, [4, 2], [3, 1]); alley("wall", 82.8, 90.7, "market", 86, null, [1, 3], [5, 4]);
  for (const [n, k] of [["line", 12.3], ["crates", 27.4], ["well", 47.4], ["jars", 51.9], ["line", 68], ["cart", 101.5]]) put("wall", "j3_" + n, k);
  // the King's Street: a house, the courtyard wall running on to the fig tree's courtyard, the palace, and a house past it
  c = R("palace"); ground(c, c + 99); const big = (n, k) => city.houses.push({ room: "palace", n, ...KIT[n], x: (c + k) * T });
  city.houses.push({ room: "palace", n: "house_5", ...CITY_HOUSE[4], x: (c + 0.5) * T }); big("j3_court_wall", 8.6); big("j3_court", 30); big("j3_palace", 60); city.houses.push({ room: "palace", n: "house_4", ...CITY_HOUSE[3], x: (c + 88) * T });
  put("palace", "j3_jars", 57.2);
  for (const [room, n, k, par, y] of [["market", "j3_fg_cloth", 28, 1.3, -230], ["market", "tfg_palm", 57, 1.3, -40], ["market", "j3_fg_jar", 80, 1.35, FOOT + 12], ["wall", "tfg_palm", 24, 1.3, -40], ["wall", "j3_fg_cloth", 64, 1.3, -230]]) rDeco(room, n, roomById(room).c0 + k, true, par, y);
  // the people
  const man = (room, spr, k, dir, lines, o = {}) => { const p = { room, spr, x: cityAt(room, k), y: FOOT, dir, t: Math.random() * 3, ...o }; city.people.push(p); if (lines) rTalker(p, lines); return p; };
  man("market", "elder_blue_idle", 15.6, -1, [["The fig seller", "Figs, my king? They were on the tree this morning."], ["The fig seller", "Peace in the streets is good for a man who sells figs."]]);
  man("market", "girl_talk", 27, -1, [["A girl", "My mother says you used to keep sheep. Did any of them bite?"], ["David", "One. I loved that one too."]]);
  man("market", "donkey_idle", 40.4, -1, null);
  man("market", "elder_rust_idle", 67.6, -1, [["An old man", "I remember when they said the blind and the lame could keep you out of this city."], ["An old man", "The LORD was with you, my king. That's why we stand here."]]);
  // (Glen 12-17: the five women apart, each going about her own day, at her own pace, up and down her own stretch of street)
  for (const [room, n, k, dir, walk, a, b] of [["market", 1, 50, 1, 40, 44, 62], ["market", 2, 96, -1, 34, 84, 108], ["palace", 4, 40, 1, 42, 32, 54],
    ["wall", 3, 34, -1, 38, 28, 50], ["wall", 5, 80, 1, 44, 70, 96]]) man(room, "woman_" + n, k, dir, null, { walk, a: cityAt(room, a), b: cityAt(room, b) });
  man("palace", "elder_staff_idle", 76, -1, [["An old man", "\u201cHiram king of Tyre sent messengers to David, with cedar trees, carpenters, and masons; and they built David a house.\u201d (2 Samuel 5:11)"], ["An old man", "Cedar from Lebanon, my king, and a roof over your head at last. The LORD has made you king, and he has not forgotten you."]]);
  // (Glen's townspeople at rest, 12-18: tools/cut_townsfolk.py; three of each, every one a little different, none in a row)
  //  back: 1 sits back against the houses, a little smaller, a little higher, and in their shade (Glen 12-18, for depth)
  for (const [room, spr, k, dir, back] of [["market", "mother_2", 23, 1, 1], ["market", "bowed_1", 47, -1, 1], ["market", "potter_1", 57.2, 1, 1], ["market", "pray_3", 74, 1], ["market", "bowed_2", 99, -1, 1],
    ["wall", "bow_1", 8, 1], ["wall", "mother_1", 46, -1, 1], ["wall", "pray_2", 58, 1, 1], ["wall", "potter_3", 76, -1, 1], ["wall", "bowed_3", 95, 1],
    ["palace", "pray_2", 20, 1], ["palace", "mother_3", 36.5, 1, 1], ["palace", "potter_1", 47, -1, 1], ["palace", "pray_1", 63, 1], ["palace", "bow_2", 69, 1], ["palace", "bowed_1", 82.5, -1], ["palace", "potter_2", 95, -1, 1],
    ["market", "elders_1", 4, 1], ["market", "lamb_1", 50, -1], ["market", "kids_1", 70.5, 1, 1], ["market", "grind_1", 107, -1, 1],   // (Glen's second picture, 12-18)
    ["wall", "rest_1", 2.5, 1, 1], ["wall", "scroll_1", 19.5, 1, 1], ["wall", "elders_1", 40, -1],
    ["palace", "lamb_1", 12, 1], ["palace", "scroll_1", 27, -1, 1], ["palace", "kids_1", 89.5, -1, 1]])
    man(room, spr, k, dir, null, back ? { still: 1, back: 1, y: FOOT - CITY.BACK_UP, k: CITY.BACK_K } : { still: 1 });
  man("wall", "boy_talk", 22, 1, [["A boy", "I can almost throw a stone over the wall. Almost!"], ["David", "Aim past it, not at it."]]);
  man("wall", "benaiah_idle", 60, -1, [["Benaiah", "All quiet, my king. I've walked the wall twice today."], ["Benaiah", "The alleys all join up. If you lose one street, turn down the next."]], { k: 1 });
}

// ---- the map (levelmap.js): someone he hasn't met yet, nearest first; then off to the next place on the land map ----
function cityGoal() {
  const left = lmapPeople().filter(o => !lmapMet(o)), here = region.room && region.room.id;
  if (left.length) { left.sort((a, b) => (a.p.room !== here) - (b.p.room !== here) || Math.abs(a.p.x - david.x) - Math.abs(b.p.x - david.x)); const p = left[0].p; return { room: p.room, x: p.x, text: p.room === here ? "Walk your city. Someone here would like a word." : p.room === "palace" ? (here === "market" ? "Walk east to the end of Market Street, and climb up to the palace." : "Go up to Market Street, then east, up to the palace.") : here === "palace" ? "Walk back west, down to Market Street: there are people to meet below." : "Turn down an alley: there are people to meet on the other street." }; }
  return { text: landDone("twofronts") ? "You have met everyone. The city is at peace." : "You have met everyone. Next: Two Fronts, on the land map." };
}
function cityMini(g, r, across) {
  const sky = roomImg(r.far); if (sky) g.drawImage(sky, 0, 0, r.w * T, H);   // (the sky once, stretched: repeated, it shows a seam)
  if (r.id === "wall") { const im = roomImg("jerusalem3/great_wall.png"); if (im) across(im, CITY.WALL_TOP, im.naturalHeight); }
  else { const im = roomImg("jerusalem3/town.png"); if (im) g.drawImage(im, 0, 60, r.w * T, im.naturalHeight * 1.1); }
  const X = x => x - r.c0 * T;
  for (const a of city.alleys) if (a.room === r.id) { g.fillStyle = "#6b4a2a"; g.fillRect(X(a.x0), FOOT - 235, a.x1 - a.x0, 235); g.fillStyle = "#2e1d10"; g.beginPath(); g.moveTo(X(a.x0), FOOT); g.lineTo(X(a.x1), FOOT); g.lineTo(X((a.x0 + a.x1) / 2) + 30, FOOT - 200); g.lineTo(X((a.x0 + a.x1) / 2) - 30, FOOT - 200); g.fill(); }
  for (const h of city.houses) if (h.room === r.id) { const im = kitImg(h.n); if (im) g.drawImage(im, X(h.x), FOOT + 4 - h.h, h.w, h.h); }
  for (const o of city.things) if (o.room === r.id) { const K = KIT[o.n], im = kitImg(o.n); if (im) g.drawImage(im, X(o.x), FOOT + 3 - K.h, K.w, K.h); }
}

// ---- the depth ----
const cityS = z => CITY.F / (CITY.F + z), cityHY = () => GR * T - CITY.HY;
const cityPX = (x, z, camX) => W / 2 + (x - camX - W / 2) * cityS(z), cityPY = (up, z) => cityHY() + (FOOT - up - cityHY()) * cityS(z);   // (up: px above the street)
const cityHaze = (x, y, w, h, a) => { ctx.fillStyle = `rgba(255,214,170,${a})`; ctx.fillRect(x, y, w, h); };
function cityRow(r, camX) {   // the next street's roofs, over the near ones; or the great wall
  const R_ = CITY.ROW, rel = camX - r.c0 * T;
  if (r.id === "wall") {
    const im = roomImg("jerusalem3/great_wall.png"); if (!im) return;
    const w = im.naturalWidth, o = -((rel * CITY.WALL_P) % w + w) % w; for (let x = o; x < W; x += w - 1) ctx.drawImage(im, Math.round(x), CITY.WALL_TOP); return;
  }
  const L = [1, 4, 3, 2, 5, 1, 3], gap = 34; let x = -rel * R_.P - 220;
  for (let i = 0; x < W; i++) { const n = L[i % L.length], s = CITY_HOUSE[n - 1], w = s.w * R_.K, h = s.h * R_.K, im = kitImg("house_far_" + n);
    if (im && x + w > 0) ctx.drawImage(im, Math.round(x), Math.round(FOOT - R_.UP - h), w, h); x += w + gap; }
  if (r.id === "palace") { const im = roomImg("jerusalem3/stairs.png"); if (im) ctx.drawImage(im, Math.round(CITY.STAIRS.X - rel * CITY.STAIRS.P), FOOT - CITY.STAIRS.UP - im.naturalHeight); }   // (Glen's stair street, climbing up behind)
}
// a flat picture running straight back from z0 to z1 along the line x = X, h px high; dir 1: an alley's left side, -1: its right
function cityFace(im, X, z0, z1, h, dir, dark, camX) {
  const xn = cityPX(X, z0, camX), xf = cityPX(X, z1, camX); if (!im || (xf - xn) * dir <= 0.5) return;   // (only a side the camera can see)
  const s0 = cityS(z0), s1 = cityS(z1), n = Math.max(6, Math.min(150, Math.ceil(Math.abs(xf - xn) / 2))), iw = im.naturalWidth, ih = im.naturalHeight, x0 = Math.min(xn, xf), y0 = Math.min(cityPY(h, z0), cityPY(h, z1));
  ctx.save(); ctx.beginPath(); ctx.moveTo(xn, cityPY(h, z0)); ctx.lineTo(xf, cityPY(h, z1)); ctx.lineTo(xf, cityPY(0, z1)); ctx.lineTo(xn, cityPY(0, z0)); ctx.closePath(); ctx.clip();   // (straight edges)
  for (let i = 0; i < n; i++) {   // (strips of one width on the screen)
    const za = CITY.F / (s0 + (s1 - s0) * i / n) - CITY.F, zb = CITY.F / (s0 + (s1 - s0) * (i + 1) / n) - CITY.F, ua = (za - z0) / (z1 - z0) * iw, ub = (zb - z0) / (z1 - z0) * iw, xa = xn + (xf - xn) * i / n, xb = xn + (xf - xn) * (i + 1) / n, zm = (za + zb) / 2, y = cityPY(h, zm);
    ctx.drawImage(im, dir > 0 ? ua : iw - ub, 0, Math.max(0.5, ub - ua), ih, Math.min(xa, xb), y, Math.abs(xb - xa) + 0.7, cityPY(0, zm) - y + 0.5);
  }
  const g = ctx.createLinearGradient(xn, 0, xf, 0), d = z => `rgba(64,34,26,${dark + 0.2 * (1 - z / CITY.DEEP)})`; g.addColorStop(0, d(z0)); g.addColorStop(1, d(z1)); ctx.fillStyle = g; ctx.fillRect(x0, y0, Math.abs(xf - xn), H);
  ctx.restore();
}
function cityAlley(a, camX) {
  const x0 = a.x0 - camX, x1 = a.x1 - camX; if (x1 < -260 || x0 > W + 260) return;
  const fl = roomImg("jerusalem3/alley_floor"), N = CITY.SLICES, hy = cityHY();
  ctx.save(); ctx.beginPath(); ctx.rect(x0 - CITY_HOUSE[a.L[0] - 1].w + 12, -300, x1 - x0 + CITY_HOUSE[a.L[0] - 1].w + CITY_HOUSE[a.R[0] - 1].w - 24, H + 600); ctx.clip();   // (no wider than its two corner houses: past them it would show through the open street)
  // what's at the far end: the other street, small and bright
  const e = CITY.DEEP, s = cityS(e + 120), im = kitImg("house_4"), hw = 428 * s, hh = 362 * s, mx = cityPX((a.x0 + a.x1) / 2, e + 120, camX);
  const past = a.room === "wall" ? 8 : 240;   // (how far past its sides the far end may show, over a low roof: not out on the great wall)
  if (im) { ctx.save(); ctx.beginPath(); ctx.rect(x0 - past, -200, x1 - x0 + 2 * past, H + 400); ctx.clip(); for (const k of [-1, 0, 1]) ctx.drawImage(im, mx - hw / 2 + k * hw * 0.98, cityPY(0, e + 120) - hh, hw, hh); ctx.restore(); }
  // its paving, strip by strip
  ctx.save(); ctx.beginPath(); ctx.rect(x0, hy, x1 - x0, H); ctx.clip();
  if (fl) for (let i = N - 1; i >= 0; i--) { const z0 = CITY.DEEP * (i / N) ** 1.6, z1 = CITY.DEEP * ((i + 1) / N) ** 1.6, y0 = cityPY(0, z0), y1 = cityPY(0, z1), l = cityPX(a.x0, z0, camX), r = cityPX(a.x1, z0, camX), v = z0 * 0.5 % 96;
    ctx.drawImage(fl, 60, v, 460, Math.max(2, Math.min(108 - v, (z1 - z0) * 0.5)), l, y1 - 0.5, r - l, y0 - y1 + 1.5); ctx.fillStyle = `rgba(54,32,10,${0.34 - 0.16 * i / N})`; ctx.fillRect(l, y1 - 0.5, r - l, y0 - y1 + 1.5); }
  ctx.restore();
  // its two sides, the far block first, then the corner house
  for (const [X, dir, [hs, wl], dark] of [[a.x0, 1, a.L, 0.1], [a.x1, -1, a.R, 0.3]]) {
    const A = CITY_SIDE[hs], B = CITY_WALLS[wl], im_ = roomImg("jerusalem3/alley_" + wl), z = A.len, X_ = X + dir * CITY.THICK, sc = cityS(z);
    cityFace(im_, X_, z, CITY.DEEP, B.h, dir, dark, camX);
    if (im_) {   // the block's end, square to us: its own stone, from the corner with nothing on it
      const l = cityPX(X - dir * CITY.BACK, z, camX), q = cityPX(X_, z, camX), x = Math.min(l, q), w = Math.abs(q - l), y = cityPY(B.h, z), h = cityPY(0, z) - y, k = im_.naturalHeight / h, sw = Math.min(im_.naturalWidth * 0.28, CITY.THICK * sc * k * 1.2), tw = sw / k;
      for (let t = 0; t < w; t += tw) { const d = Math.min(tw, w - t), o = dir > 0 ? q - t - d : q + t; ctx.drawImage(im_, 6, 0, sw * d / tw, im_.naturalHeight, o, y, d + 0.6, h); }
      ctx.fillStyle = `rgba(64,34,26,${dir > 0 ? 0.2 : 0.12})`; ctx.fillRect(x, y, w, h);
      const e = cityPX(X_, z, camX); ctx.fillStyle = "rgba(255,226,170,0.35)"; ctx.fillRect(e - (dir > 0 ? 2 : 0), y, 2, h);   // (light on its corner)
      const g0 = cityPX(X, z, camX), g = ctx.createLinearGradient(g0, 0, g0 + dir * 16, 0); g.addColorStop(0, "rgba(40,18,10,0.45)"); g.addColorStop(1, "rgba(40,18,10,0)"); ctx.fillStyle = g; ctx.fillRect(Math.min(g0, g0 + dir * 16), y, 16, h);   // (and dark where it meets the house)
    }
    cityFace(roomImg("jerusalem3/side_" + hs), X, 0, A.len, A.h, dir, dark + 0.05, camX);
  }
  // things along it: jars, baskets, washing on a line from wall to wall
  for (const [n, z, u, k, up] of [["j3_jars", 600, 0.36, 0.9, 0], ["j3_baskets", 470, 0.68, 0.95, 0], ["j3_jar", 120, 0.17, 1, 0]]) { const K = KIT[n], q = kitImg(n), sc = cityS(z) * k; if (!q) continue; const jx = cityPX(a.x0 + (a.x1 - a.x0) * u, z, camX); ctx.fillStyle = "rgba(30,14,6,0.4)"; ctx.beginPath(); ctx.ellipse(jx, cityPY(0, z) - 2 * sc, K.w * sc * 0.5, 8 * sc, 0, 0, 7); ctx.fill(); ctx.drawImage(q, jx - K.w * sc / 2, cityPY(up, z) - K.h * sc, K.w * sc, K.h * sc); }
  const top = Math.min(CITY_WALLS[a.L[1]].h, CITY_WALLS[a.R[1]].h) - 14;
  for (const [z, up, cols] of [[720, top - 8, [3, 1, 2]], [450, top, [1, 2, 3]]]) {
    const l = cityPX(a.x0 + CITY.THICK, z, camX), r = cityPX(a.x1 - CITY.THICK, z, camX), y = cityPY(up, z), sc = cityS(z), now = last / 1000; ctx.strokeStyle = "#4a3020"; ctx.lineWidth = Math.max(1, 2.5 * sc); ctx.beginPath(); ctx.moveTo(l, y); ctx.quadraticCurveTo((l + r) / 2, y + 26 * sc, r, y); ctx.stroke();
    cols.forEach((n, i) => { const im = kitImg("j3_cloth_" + n), u = 0.2 + i * 0.3, cx = l + (r - l) * u, cy = y + 52 * sc * u * (1 - u); if (!im) return;   // (Glen's cloths, stirring a little)
      const w = 40 * sc, h = w * im.naturalHeight / im.naturalWidth; ctx.save(); ctx.translate(cx, cy); ctx.transform(1, 0, Math.sin(now * 1.3 + i + z) * 0.06, 1, 0, 0); ctx.drawImage(im, -w / 2, -2 * sc, w, h); ctx.restore(); });
  }
  ctx.restore();
}
function cityBack(camX) {
  const r = region.room; if (!r) return;
  for (const a of city.alleys) if (a.room === r.id) cityAlley(a, camX);
  for (const h of city.houses) { if (h.room !== r.id) continue; const im = kitImg(h.n), w = h.w * CITY.HOUSE, x = h.x - camX; if (im && x < W && x + w > 0) ctx.drawImage(im, Math.round(x), Math.round(FOOT + 4 - h.h * CITY.HOUSE), w, h.h * CITY.HOUSE); }
  for (const o of city.things) { if (o.room !== r.id) continue; const K = KIT[o.n], im = kitImg(o.n), x = o.x - camX; if (im && x < W && x + K.w > -50) ctx.drawImage(im, Math.round(x), Math.round(FOOT + 3 - K.h * o.s), K.w * o.s, K.h * o.s); }
}
function cityPeople(camX) {   // (Glen 12-17: while he walks off down an alley, the street's people are drawn after him, so he passes behind them: cityDavid)
  if (region.pathWalk) { city.peopleCam = camX; return; } cityPeopleNow(camX);
}
function cityPeopleNow(camX) {
  const r = region.room; if (!r) return; const dt = Math.max(0, Math.min(0.1, (last - city.drawn) / 1000)); city.drawn = last;
  for (const p of city.people) p.t += dt;
  for (const p of [...city.people.filter(p => p.back), ...city.people.filter(p => !p.back)]) {   // (those sat back first, behind the rest)
    if (p.room !== r.id) continue;
    if (p.walk) {   // (the women's picture faces left, the rest of them right)
    p.x += p.dir * p.walk * dt; if (p.x < p.a) p.dir = 1; if (p.x > p.b) p.dir = -1; }
    const x = p.x - camX; if (x < -260 || x > W + 260) continue;
    const near = !p.walk && !p.still && p.spr !== "donkey_idle" && Math.abs(david.x - p.x) < 220 && Math.abs(david.x - p.x) > 20; if (near) p.dir = Math.sign(david.x - p.x);   // (they turn to their king)
    if (p.back) { ctx.save(); ctx.filter = CITY.BACK_SHADE; }
    drawSprite(p.spr, frameOf(p.spr, p.t), x, p.y, p.spr === "maids" || p.spr.startsWith("woman_") ? -p.dir : p.dir, p.k || 1);
    if (p.back) ctx.restore();
  }
}
function cityDavid(d, x, y) {
  const w = region.pathWalk; if (!w) return heroDraw(d, x, y);
  const n = SPR.king_crown_turn_away.frames, u = Math.min(1, Math.max(0, (w.t - PATH.TURN) / CITY.WALK_T)), z = CITY.WALK_Z * u, cx = w.p.x, px = w.x + (cx - w.x) * Math.min(1, (w.t / (PATH.TURN + 0.5)));
  const camX_ = d.x - x, sx = cityPX(px, z, camX_), sy = cityPY(0, z);   // (d.x - x: the camera)
  if (w.t < PATH.TURN + 0.25) drawSprite("king_crown_turn_away", Math.min(n - 1, Math.floor(w.t / (PATH.TURN + 0.25) * n)), sx, sy, d.facing, cityS(z));
  else drawSprite("king_crown_back_walk", frameOf("king_crown_back_walk", w.t), sx, sy, 1, cityS(z));
  cityPeopleNow(city.peopleCam ?? camX_);   // (the people in front of him)
  return true;
}
function cityLens(camX) {   // main.js drawWorldView: the camera leans in after him, and settles back in the next street
  const w = region.pathWalk, ease = u => u * u * (3 - 2 * u); let k = 1, fx = david.x - camX;
  if (w && !(region.trans && region.trans.moved)) { k = 1 + CITY.LEAN * ease(Math.min(1, w.t / (PATH.TURN + CITY.WALK_T))); fx = w.p.x - camX; city.arrive = CITY.ARRIVE; }
  else if (city.arrive > 0) k = 1 + CITY.ARRIVE_K * ease(city.arrive / CITY.ARRIVE);
  if (k === 1) return; const fy = cityHY() + 60; ctx.translate(fx, fy); ctx.scale(k, k); ctx.translate(-fx, -fy);
}
