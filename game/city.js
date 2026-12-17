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
  WALL_H: 330,          // the alley walls' height, px
  DEEP: 900,            // how far back an alley goes, px
  SLICES: 40,
  WALK_T: 2.1, WALK_Z: 620,   // s he takes walking off down it, and how far down he gets before the dark
  LEAN: 0.5,            // how far the camera leans in after him
  ARRIVE: 0.9, ARRIVE_K: 0.22,   // s it takes to settle back in the next street, from this much nearer
  HOUSE: 1,          // the houses' size (a door a man can walk in by)
  ROW: { P: 0.62, K: 0.74, UP: 26 },   // the roofs behind: their speed, size, and how far up the street's foot stands
  WALL_P: 0.8,          // the great wall's speed, behind the upper street
};
const CITY_HOUSE = [{ w: 317, h: 228 }, { w: 394, h: 275 }, { w: 255, h: 466 }, { w: 428, h: 362 }, { w: 272, h: 486 }];   // (Glen's five, 12-17: tools/cut_houses.py)
const city = { people: [], houses: [], alleys: [], things: [], arrive: 0, drawn: 0 };
const cityAt = (id, k) => (roomById(id).c0 + k) * T;

const JERUSALEM3 = {
  key: "city", name: "Jerusalem", start: "market", strCap: 1, steps: [], entries: [], ownPage: false, cardName: "David",
  verse: ["Our feet are standing", "within your gates, Jerusalem!"], song: { title: "A Song of Ascents", ref: "Psalm 122, by David" },
  rooms: [
    { id: "market", name: "Market Street", w: 112, mx: 0, my: 2, mw: 3, far: "w8/jerusalem/zion/far", mid: "w8/jerusalem/zion/mid.png", midY: 196, midP: 0.3, floor: "gibeah/wall2_floor" },
    { id: "wall", name: "The Street Under the Wall", w: 112, mx: 0, my: 1, mw: 3, far: "w8/jerusalem/zion/far", floor: "gibeah/wall2_floor" },
  ],
  spreads: [], card: {},
  hero: () => "king_crowned",
  build: R => cityBuild(R), update: dt => { city.arrive = Math.max(0, city.arrive - dt); },
  afterMid: (r, camX) => cityRow(r, camX), afterFar: () => {},
  drawBack: camX => cityBack(camX), draw: camX => cityPeople(camX), drawFront: () => {},
  drawDavid: (d, x, y) => cityDavid(d, x, y), lens: camX => cityLens(camX),
};

function cityBuild(R) {
  city.people.length = city.houses.length = city.alleys.length = city.things.length = 0;
  // house: which of Glen's five, its left edge in columns; alley: from column a to b
  const row = (room, list) => { const c = R(room); ground(c, c + 111); for (const [n, k] of list) city.houses.push({ room, n: "house_" + n, ...CITY_HOUSE[n - 1], x: (c + k) * T }); return c; };
  const alley = (room, a, b, to, at, say) => { const c = roomById(room).c0; city.alleys.push({ room, x0: (c + a) * T, x1: (c + b) * T }); rPath(room, c + (a + b) / 2 - 0.5, to, at, say, "none"); region.paths[region.paths.length - 1].walk = CITY.WALK_T; };
  const put = (room, n, k, s = 1) => city.things.push({ room, n, x: cityAt(room, k), s });
  let c = row("market", [[5, 0.2], [4, 8], [2, 20.1], [1, 37.1], [3, 45.9], [4, 53], [5, 64.9], [2, 72.5], [3, 89.5], [1, 96.6], [5, 105.4]]);
  alley("market", 31, 37.1, "wall", 34, "Up: turn down the alley.");
  alley("market", 83.2, 89.5, "wall", 86, null);
  put("market", "w3_stall", 16.6); put("market", "w3_baskets", 8.2, 0.7); put("market", "w3_cart", 41.6); put("market", "w3_jar", 53.6, 0.58); put("market", "w3_stall", 60.9, 1); put("market", "w3_hide_rug", 79.4); put("market", "w3_jar", 102, 0.58); put("market", "w3_jar", 103.8, 0.5);
  c = row("wall", [[5, 0.5], [4, 20], [3, 38.2], [2, 55], [1, 74], [5, 90.6]]);
  alley("wall", 31.9, 38.3, "market", 34, null); alley("wall", 82.8, 90.7, "market", 86, null);
  put("wall", "w3_clothline", 12.5); put("wall", "w3_crates", 29.5); put("wall", "w3_jar", 50, 0.58); put("wall", "w3_clothline", 67); put("wall", "w3_cart", 101);
  for (const [room, n, k, par, y] of [["market", "tfg_cloth", 28, 1.3, -130], ["market", "tfg_palm", 57, 1.3, -40], ["market", "tfg_jar", 80, 1.35, FOOT - 12], ["wall", "tfg_palm", 24, 1.3, -40], ["wall", "tfg_cloth", 62, 1.3, -130]]) rDeco(room, n, roomById(room).c0 + k, true, par, y);
  // the people
  const man = (room, spr, k, dir, lines, o = {}) => { const p = { room, spr, x: cityAt(room, k), y: FOOT, dir, t: Math.random() * 3, ...o }; city.people.push(p); if (lines) rTalker(p, lines); return p; };
  man("market", "elder_blue_idle", 15.6, -1, [["The fig seller", "Figs, my king? They were on the tree this morning."], ["The fig seller", "Peace in the streets is good for a man who sells figs."]]);
  man("market", "girl_talk", 27, -1, [["A girl", "My mother says you used to keep sheep. Did any of them bite?"], ["David", "One. I loved that one too."]]);
  man("market", "donkey_idle", 47, -1, null);
  man("market", "elder_rust_idle", 67.6, -1, [["An old man", "I remember when they said the blind and the lame could keep you out of this city."], ["An old man", "The LORD was with you, my king. That's why we stand here."]]);
  man("market", "maids", 92, -1, null, { walk: 46, a: cityAt("market", 72), b: cityAt("market", 106) });
  man("wall", "boy_talk", 22, 1, [["A boy", "I can almost throw a stone over the wall. Almost!"], ["David", "Aim past it, not at it."]]);
  man("wall", "benaiah_idle", 60, -1, [["Benaiah", "All quiet, my king. I've walked the wall twice today."], ["Benaiah", "The alleys all join up. If you lose one street, turn down the next."]], { k: 1 });
}

// ---- the depth ----
const cityS = z => CITY.F / (CITY.F + z), cityHY = () => GR * T - CITY.HY;
const cityPX = (x, z, camX) => W / 2 + (x - camX - W / 2) * cityS(z), cityPY = (up, z) => cityHY() + (FOOT - up - cityHY()) * cityS(z);   // (up: px above the street)
const cityHaze = (x, y, w, h, a) => { ctx.fillStyle = `rgba(255,214,170,${a})`; ctx.fillRect(x, y, w, h); };
function cityRow(r, camX) {   // the next street's roofs, over the near ones; or the great wall
  const R_ = CITY.ROW, rel = camX - r.c0 * T;
  if (r.id === "wall") {
    const im = roomImg("jerusalem3/great_wall.png"); if (!im) return;
    const w = im.naturalWidth, o = -((rel * CITY.WALL_P) % w + w) % w; for (let x = o; x < W; x += w - 1) ctx.drawImage(im, Math.round(x), -4); return;
  }
  const L = [1, 4, 3, 2, 5, 1, 3], gap = 34; let x = -rel * R_.P - 220;
  for (let i = 0; x < W; i++) { const n = L[i % L.length], s = CITY_HOUSE[n - 1], w = s.w * R_.K, h = s.h * R_.K, im = kitImg("house_far_" + n);
    if (im && x + w > 0) ctx.drawImage(im, Math.round(x), Math.round(FOOT - R_.UP - h), w, h); x += w + gap; }
}
function cityAlley(a, camX) {
  const x0 = a.x0 - camX, x1 = a.x1 - camX; if (x1 < 0 || x0 > W) return;
  const tex = roomImg("jerusalem3/alley_wall.png"), fl = roomImg("gibeah/wall2_floor"), N = CITY.SLICES, hy = cityHY();
  ctx.save();   // (nothing here is trimmed at the sides: the houses stand in front of it, and over a low roof you see what's behind)
  // what's at the far end: the other street, small and bright
  const e = CITY.DEEP, s = cityS(e + 120), im = kitImg("house_4"), hw = 428 * s, hh = 362 * s, mx = cityPX((a.x0 + a.x1) / 2, e + 120, camX);
  const past = a.room === "wall" ? 8 : 240;   // (how far past its sides the far end may show, over a low roof: not out on the great wall)
  if (im) { ctx.save(); ctx.beginPath(); ctx.rect(x0 - past, -200, x1 - x0 + 2 * past, H + 400); ctx.clip(); for (const k of [-1, 0, 1]) ctx.drawImage(im, mx - hw / 2 + k * hw * 0.98, cityPY(0, e + 120) - hh, hw, hh); ctx.restore(); }
  // its paving, strip by strip
  ctx.save(); ctx.beginPath(); ctx.rect(x0, hy, x1 - x0, H); ctx.clip();
  if (fl) for (let i = N - 1; i >= 0; i--) { const z0 = CITY.DEEP * (i / N) ** 1.6, z1 = CITY.DEEP * ((i + 1) / N) ** 1.6, y0 = cityPY(0, z0), y1 = cityPY(0, z1), l = cityPX(a.x0, z0, camX), r = cityPX(a.x1, z0, camX), v = z0 * 0.5 % 96;
    ctx.drawImage(fl, 60, 12 + v, 460, Math.max(2, Math.min(108 - v, (z1 - z0) * 0.5)), l, y1 - 0.5, r - l, y0 - y1 + 1.5); ctx.fillStyle = `rgba(54,32,10,${0.34 - 0.16 * i / N})`; ctx.fillRect(l, y1 - 0.5, r - l, y0 - y1 + 1.5); }
  ctx.restore();
  // its two walls (only a side the camera can see), far end first
  for (const [X, dir, dark] of [[a.x0, 1, 0.16], [a.x1, -1, 0.36]]) {
    if (!tex || (cityPX(X, CITY.DEEP, camX) - cityPX(X, 0, camX)) * dir <= 0) continue;
    const xf = cityPX(X, CITY.DEEP, camX), xn = cityPX(X, 0, camX); ctx.save(); ctx.beginPath(); ctx.moveTo(xn, cityPY(CITY.WALL_H, 0)); ctx.lineTo(xf, cityPY(CITY.WALL_H, CITY.DEEP)); ctx.lineTo(xf, cityPY(0, CITY.DEEP)); ctx.lineTo(xn, cityPY(0, 0)); ctx.closePath(); ctx.clip();   // (straight edges)
    for (let i = N - 1; i >= 0; i--) { const z0 = CITY.DEEP * (i / N) ** 1.6, z1 = CITY.DEEP * ((i + 1) / N) ** 1.6, xa = cityPX(X, z0, camX), xb = cityPX(X, z1, camX), l = Math.min(xa, xb), w = Math.abs(xb - xa) + 1, zm = z0, y = cityPY(CITY.WALL_H, zm), h = cityPY(0, zm) - y + 1;
      ctx.drawImage(tex, 70 + z0 * 0.8, 175, Math.max(1, (z1 - z0) * 0.8), 420, l, y, w, h); ctx.fillStyle = `rgba(64,34,26,${dark + 0.2 * (1 - i / N)})`; ctx.fillRect(l, y, w, h); if (i > N * 0.5) cityHaze(l, y, w, h, 0.22 * (i / N - 0.5)); }
    ctx.restore();
  }
  // things along it: jars, baskets, washing on a line from wall to wall
  for (const [n, z, u, k, up] of [["w3_jar", 560, 0.2, 0.55, 0], ["w3_baskets", 380, 0.86, 0.65, 0], ["w3_jar", 170, 0.12, 0.6, 0]]) { const K = KIT[n], q = kitImg(n), sc = cityS(z) * k; if (q) ctx.drawImage(q, cityPX(a.x0 + (a.x1 - a.x0) * u, z, camX) - K.w * sc / 2, cityPY(up, z) - K.h * sc, K.w * sc, K.h * sc); }
  for (const [z, up, cols] of [[620, 270, ["#b5483a", "#e8d9b8", "#3f6a94"]], [260, 300, ["#e8d9b8", "#7a4a8c", "#c98b3a"]]]) {
    const l = cityPX(a.x0, z, camX), r = cityPX(a.x1, z, camX), y = cityPY(up, z), sc = cityS(z), now = last / 1000; ctx.strokeStyle = "#4a3020"; ctx.lineWidth = Math.max(1, 2.5 * sc); ctx.beginPath(); ctx.moveTo(l, y); ctx.quadraticCurveTo((l + r) / 2, y + 26 * sc, r, y); ctx.stroke();
    cols.forEach((cl, i) => { const u = 0.2 + i * 0.27, cx = l + (r - l) * u, cy = y + 52 * sc * u * (1 - u), w = 44 * sc, h = (54 + i * 9) * sc, sw = Math.sin(now * 1.3 + i + z) * 4 * sc;
      ctx.fillStyle = cl; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + w, cy + 2 * sc); ctx.lineTo(cx + w + sw, cy + h); ctx.lineTo(cx + sw, cy + h + 3 * sc); ctx.closePath(); ctx.fill(); ctx.fillStyle = "rgba(30,14,24,0.18)"; ctx.fillRect(cx + w * 0.6, cy + 2, w * 0.12, h * 0.9); });
  }
  ctx.restore();
}
function cityBack(camX) {
  const r = region.room; if (!r) return;
  for (const a of city.alleys) if (a.room === r.id) cityAlley(a, camX);
  for (const h of city.houses) { if (h.room !== r.id) continue; const im = kitImg(h.n), w = h.w * CITY.HOUSE, x = h.x - camX; if (im && x < W && x + w > 0) ctx.drawImage(im, Math.round(x), Math.round(FOOT + 4 - h.h * CITY.HOUSE), w, h.h * CITY.HOUSE); }
  for (const o of city.things) { if (o.room !== r.id) continue; const K = KIT[o.n], im = kitImg(o.n), x = o.x - camX; if (im && x < W && x + K.w > -50) ctx.drawImage(im, Math.round(x), Math.round(FOOT + 3 - K.h * o.s), K.w * o.s, K.h * o.s); }
}
function cityPeople(camX) {
  const r = region.room; if (!r) return; const dt = Math.max(0, Math.min(0.1, (last - city.drawn) / 1000)); city.drawn = last;
  for (const p of city.people) {
    p.t += dt; if (p.room !== r.id) continue;
    if (p.walk) { p.x += p.dir * p.walk * dt; if (p.x < p.a) p.dir = 1; if (p.x > p.b) p.dir = -1; }
    const x = p.x - camX; if (x < -260 || x > W + 260) continue;
    const near = !p.walk && p.spr !== "donkey_idle" && Math.abs(david.x - p.x) < 220 && Math.abs(david.x - p.x) > 20; if (near) p.dir = Math.sign(david.x - p.x);   // (they turn to their king)
    drawSprite(p.spr, frameOf(p.spr, p.t), x, p.y, p.dir, p.k || 1);
  }
}
function cityDavid(d, x, y) {
  const w = region.pathWalk; if (!w) return heroDraw(d, x, y);
  const n = SPR.king_crown_turn_away.frames, u = Math.min(1, Math.max(0, (w.t - PATH.TURN) / CITY.WALK_T)), z = CITY.WALK_Z * u, cx = w.p.x, px = w.x + (cx - w.x) * Math.min(1, (w.t / (PATH.TURN + 0.5)));
  const camX_ = d.x - x, sx = cityPX(px, z, camX_), sy = cityPY(0, z);   // (d.x - x: the camera)
  if (w.t < PATH.TURN + 0.25) drawSprite("king_crown_turn_away", Math.min(n - 1, Math.floor(w.t / (PATH.TURN + 0.25) * n)), sx, sy, d.facing, cityS(z));
  else drawSprite("king_crown_back_walk", frameOf("king_crown_back_walk", w.t), sx, sy, 1, cityS(z));
  return true;
}
function cityLens(camX) {   // main.js drawWorldView: the camera leans in after him, and settles back in the next street
  const w = region.pathWalk, ease = u => u * u * (3 - 2 * u); let k = 1, fx = david.x - camX;
  if (w && !(region.trans && region.trans.moved)) { k = 1 + CITY.LEAN * ease(Math.min(1, w.t / (PATH.TURN + CITY.WALK_T))); fx = w.p.x - camX; city.arrive = CITY.ARRIVE; }
  else if (city.arrive > 0) k = 1 + CITY.ARRIVE_K * ease(city.arrive / CITY.ARRIVE);
  if (k === 1) return; const fy = cityHY() + 60; ctx.translate(fx, fy); ctx.scale(k, k); ctx.translate(-fx, -fy);
}
