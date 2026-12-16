// (Glen 11-30: "create this now more like a castlevania game") things to find in every world, not just the first ones:
//  - food (Glen's twelve-tribes provisions art): on the ground, in hiding places, and falling out of what you break
//  - arrow bundles for Jonathan's bow, along the way in every world ("I want that readily available")
//  - loose stones: a patch of wall that's a little different; a few stones (or arrows, or sword strokes) and it falls in,
//    and what was behind it is there to take (a find whose `need` is the stones' id)
//  - Goliath's sword: a dead tree, a cracked wall, a thorn hedge across the way. Up by it and he swings the big sword:
//    it's down in one blow ("he just whips out the giant sword and cuts the tree or wall down")
//  region.js calls: sxReset (buildRegion), sxUpdate (updateRegion), sxStoneHits (stoneHitsRegion), sxDraw (drawRegion),
//  sxDrawDavid (regionDrawDavid), sxUp (Up on the ground, before the climbs)
const SX = {
  // heal: health back (the meter is 40 to start, 10 a heart); the first of each kind says what it is
  FOOD: {
    raisins: { heal: 8, name: "Raisins" }, figs: { heal: 8, name: "Figs" }, dates: { heal: 8, name: "Dates" },
    grapes: { heal: 8, name: "Grapes" }, roasted_grain: { heal: 10, name: "Roasted grain" },
    cheese: { heal: 14, name: "Cheese" }, lentils: { heal: 14, name: "Lentils" },
    fig_cake: { heal: 24, name: "A cake of figs" }, bread: { heal: 30, name: "Bread" }, honey: { heal: 999, name: "Wild honey" },
  },
  FOOD_H: 34,                // a food drawn this tall
  DROP_FOOD: ["raisins", "figs", "dates", "grapes", "roasted_grain", "cheese"],   // what falls out of a jar or a basket
  ARROWS_R: 36,              // px: how near to pick up a bundle
  LOOSE: { HP: 3, TILE: 36, OVER: 24, SINK: 8 },   // (OVER: px the heap stands over the patch; SINK: px its foot goes into the floor)  // stones (a charged stone: 2), each patch a few tiles
  CUT: {
    REACH: 2.6,              // tiles from its side: Up here and he swings
    HIT: 8, K: 1.0,          // david_gsword_smash: the frame the blade lands; his size with it
    log: { art: "w3_logB", w: 811, h: 275, sink: 10, apart: 54, rows: 7, cols: 16 },   // (cols: as in Nob, its middle: the ends taper)   // (Glen's dead tree from the road to Gath)
    wall: { art: "w3_crackwall-1", open: "w3_crackwall-5", w: 210, h: 1040, rows: 0, cols: 6, hole: 5 },   // (hole: rows open at the bottom once it's down)   // (his cracked wall: floor to the top)
    thorn: { art: "w3_thorns", w: 175, h: 174, k: 0.95, rows: 5, cols: 6 },   // (his thorns, a hedge of them)
  },
  // (Glen 12-01) "test your might" at every one of them: a wall the long mash (Nob's: nobgath.js R3.MIGHT, 3-5 swings,
  //  one at gold); a tree or thorns this short one: under the gold line two swings, over it one. (Nob's trees too.)
  // (Glen 12-01: "the watercourse ... David climbing on the side walls ... in some of Adullam's taller caves": "the go back
  //  for the Adullam wall climb into a secret for a book of Truth") a stone pillar up a tall cave's side (his watercourse
  //  pillar, cols wide), a Truth on its top: too sheer the first time; the wall climb (En-Gedi's ibex) and back
  CLIMB: { art: "w8/jerusalem/shaft/pillar.png", w: 276, h: 944, cols: 3, in: 2, wide: 18, say: "A sheer stone pillar, too smooth to climb. Something's up on top of it. Not yet." },
  // (Glen 12-01: "Jonathan's bow ... I want that readily available"; "use ropes to shoot down if we need to swing")
  //  HANG: fruit up high on a stem: only an arrow (or a stone thrown up) brings it down, onto what's under it. COIL: a swing
  //  rope coiled up at its tie: shoot it loose and it drops into a swing (nobgath.js's, Left and Right to swing, A to let go)
  HANG: { STEM: 46, HIT: 42, G: 1500, FOOD_H: 36, POM_H: 40, GRAB_X: 40, GRAB_UP: 30 },   // (GRAB: px from him his hand reaches it: sideways, over his head)
  COIL: { HIT: 60, K: 0.55 },
  // (Glen 12-01: "there is no point for the harp in this game") the harp on the left shoulder ({harp}), sitting anywhere:
  //  REST: strength back, HEAL hearts every EVERY s, unless something's within SAFE px (an olive press: its own, faster);
  //  CALM: an animal within CALM_R px, after CALM_AFTER s of playing, stays still CALM s (1 Samuel 16:23: the music calmed
  //  Saul); CALL: a lost lamb within CALL_R px comes to it (high on a ledge, or caught in a thicket: Genesis 22:13)
  HARP: { EVERY: 2.2, HEAL: 1, SAFE: 420, CALM_R: 650, CALM: 8, CALM_AFTER: 0.15, CALL_R: 720, WALK: 170, HOP: 1.1, HINT_HURT: 0.6,
    CALM_KINDS: ["bat2", "rat2", "spider", "spiderw", "crow", "raven", "vulture", "eagle", "owl", "stork", "viper", "wildass", "caracal", "hornet", "bee", "locusts", "flies"] },
  MIGHT: {
    short: { TIME: 1.3, NEED: 12, GOLD: 0.6, DMG: [50, 100] },   // (seconds of mashing; presses to fill it; the gold line; a swing's damage of 100)
  },
};
// (Glen 12-07: "The sling should be able to get the sheep out. Put the sheep behind the bush so we can barely see it so it
//  is just peeking out" ... "I tried cutting it out and slinging and it didn't work. I had to do the harp") the sheep in
//  the thicket: hidden behind a big thorn bush, only its head out past the edge; a stone (HITS of them: a charged one or
//  the sword's stroke counts two) shakes it loose, as the harp still can
const SX_THICKET = { BUSH: 0.66, PEEK: 64, SHEEP_Y: 2, HITS: 2, SHAKE: 0.3 };   // PEEK: px from the bush's middle to the sheep's (its head out past the edge)
const sx = { quivers: [], loose: [], cuts: [], pillars: [], hangs: [], coils: [], lambs: [], smash: null, told: {}, ate: {}, chips: [], harpT: 0, restT: 0, stillT: 0 };
function sxReset() { for (const k of ["quivers", "loose", "cuts", "pillars", "hangs", "coils", "lambs", "chips"]) sx[k].length = 0; sx.smash = null; }
const sxNob = () => REGION.key === "nobgath";   // (Nob runs its own ropes, ladders and swings: nobgath.js; anywhere else, they run from here)
const sxTell = (k, t) => { if (sx.told[k]) return; sx.told[k] = true; toast(t); };

// ---- placing them (in a region's build) ----
function rFood(id, kind, c, r, need = null) { rRelic(id, "food", c, r, null, need); region.relics[region.relics.length - 1].art = kind; }
function rArrows(room, c, r = GR - 1) { sx.quivers.push({ room, x: c * T + T / 2, y: (r + 1) * T, got: false }); }
function rLoose(id, room, c, r, w = 2, h = 2) {   // loose stones from column c, row r (its top) down, w by h tiles: solid till they fall
  const o = { id, room, c, r, w, h, x0: c * T, x1: (c + w) * T, y0: r * T, y1: (r + h) * T, hp: SX.LOOSE.HP, broken: regionHas("taken", id), shake: 0, cool: 0 };
  sx.loose.push(o); if (!o.broken) { block(c, r, w, h, 6); for (let k = 0; k < w; k++) artSolid.add((c + k) + "," + r); }
  return o;
}
function rCut(id, room, c, kind = "log") {   // Goliath's sword's: a dead tree, a cracked wall or a thorn hedge from column c
  const K = SX.CUT[kind], up = roomById(room).up || 0, rows = K.rows || GR + up;
  const o = { id, room, kind, c, w: K.cols, rows, x0: c * T, x1: (c + K.cols) * T, broken: regionHas("taken", id), shake: 0, t: 0, hp: R3.MIGHT.HP };
  sx.cuts.push(o); kitImg(K.art); if (K.open) kitImg(K.open); if (kind === "log") { kitImg(K.art + "_l"); kitImg(K.art + "_r"); }
  block(c, GR - rows, K.cols, rows, 6); for (let k = 0; k < K.cols; k++) artSolid.add((c + k) + "," + (GR - rows));
  if (o.broken) sxOpen(o, rows);
  return o;
}
function rPillar(id, room, side, topRow, botRow = 0, hole = null) {   // (botRow 0: from the floor)
  botRow = botRow || GR;   // a climbable pillar at a tall room's side ("L" / "R"), rows topRow..botRow (0: from the floor; a row: it hangs, jump to it)
  const K = SX.CLIMB, rr = roomById(room), c = side === "L" ? rr.c0 + K.in : rr.c0 + rr.w - K.in - K.cols;   // (in: the camera stops short of a room's very edge)
  const b0 = side === "L" ? rr.c0 : c, bw = K.cols + K.in;   // (solid back to the room's side: nothing to fall into behind it)
  block(b0, topRow, bw, botRow - topRow, 6); for (let k = 0; k < bw; k++) artSolid.add((b0 + k) + "," + topRow);
  const o = { id, room, side, c, x0: c * T, x1: (c + K.cols) * T, top: topRow * T, bot: botRow * T }; sx.pillars.push(o); roomImg(K.art);
  if (hole && typeof r4Tunnel === "function") r4Tunnel(id + "_hole", room, (o.x0 + o.x1) / 2, o.top, hole, null, true);   // (Adullam: the crack at its top, into a hidden cave)
  const w = { room, x0: side === "L" ? rr.c0 * T : o.x0, x1: side === "L" ? o.x1 : (rr.c0 + rr.w) * T, top: o.top, need: "wallClimb", seal: id }; if (botRow < GR) w.from = o.bot + 60;   // (a hanging one: no climbing it from under it)
  region.walls.push(w);
  const z0 = side === "L" ? c + K.cols : c - 4; rSeal(id, room, side === "L" ? c + K.cols : c - 1, "wallClimb", K.say, z0, z0 + 4);
  return o;
}
// a surface under column c, from px y down: a ledge's top or the rock's (px), or the floor
function sxSurfBelow(c, y) {
  for (let q = Math.max(TOP_ROW, Math.floor(y / T)); q < GR + 1; q++) {
    if (oneway[q] && oneway[q][c]) { const t = onewayTop.get(q * COLS + c); if (t !== undefined && t > y) return t; }
    if (solid[q] && solid[q][c] && q * T > y) return q * T;
  }
  return GR * T;
}
function rHang(id, room, c, row, art) {   // fruit hanging from row (its stem's top) at column c; what it is lies where it lands
  const x = c * T + T / 2, hy = row * T, land = sxSurfBelow(c, hy + SX.HANG.STEM + 4), down = regionHas("taken", id);
  const h = { id, room, art, x, hy, y: hy + SX.HANG.STEM, land, state: down ? "down" : "hang", vy: 0 }; sx.hangs.push(h);
  const fr = land / T - 1;
  if (art === "pom") rRelic(id.replace("_hang_", "_pom_"), "pomegranate", c, fr, null, id); else rFood(id + "_f", art, c, fr, id);
  return h;
}
function rCoil(id, room, c, row, lenRows) {   // a swing rope, coiled up at its tie (column c, row): shot loose, a swing
  const o = { id, room, x: c * T + T / 2, y: row * T, len: lenRows * T, t: 0 }; sx.coils.push(o);
  if (regionHas("taken", id)) sxUncoil(o, true);
  return o;
}
function sxUncoil(o, quiet = false) {
  o.down = true; r3Swing(o.room, o.x, o.y, o.len, { a0: 0.08 });
  if (!quiet) { regionAdd("taken", o.id); sfx("sling_throw_quick", o.x, 0.6, 0.6); if (typeof chime === "function") chime(5); toast("The rope drops loose! Jump to it: Left and Right to swing, A to let go."); }
}
function sxLedge(room, c, row, size = "m") {   // a ledge of the room's own rock (Adullam's pieces), or a plain one
  const rr = roomById(room);
  if (typeof r4L === "function" && REGION.key === "adullam") return r4L(room, rr.rock || "dark", size, c * T, row * T);
  rLedge(room, c, row * T, size === "l" ? 6 : size === "s" ? 2 : 4); return { c: c + 1, y: row * T };
}
// ---- the harp ----
function rLamb(id, room, c, row, kind, ground) {   // a lost lamb at column c: up on a ledge at row ("ledge"), or caught in a thicket on the floor
  const x = c * T + T / 2, y = kind === "ledge" ? row * T : GR * T, home = regionHas("taken", id);
  if (kind === "ledge") sxLedge(room, c - 2, row, "m");
  const o = { id, room, kind, x, y, x0: x, y0: y, gx: ground * T + T / 2, state: home ? "gone" : "lost", t: Math.random() * 3, facing: -1, f0: ground * T < x ? -1 : 1 }; sx.lambs.push(o);
  return o;
}
const sxHarpBlocked = () => !!sx.smash || (typeof r3 !== "undefined" && !!r3.swing);   // (main.js: no sitting down mid-swing)
function sxHarpUpdate(dt, r) {
  const d = david, H_ = SX.HARP, playing = d.harp && d.state === "harp";
  sx.harpT = playing ? sx.harpT + dt : 0;
  // (once) hurt and standing about: say so
  sx.stillT = d.onGround && Math.abs(d.vx) < 20 && !d.harp && d.hearts < d.maxHearts * H_.HINT_HURT ? sx.stillT + dt : 0;
  if (sx.stillT > 2.5) sxTell("harprest", "Hurt? Sit and play the harp ({harp}) to rest a while: your strength comes back.");
  if (!playing) return;
  // calm what's near
  if (sx.harpT > H_.CALM_AFTER) for (const b of region.beasts) if (b.room === r.id && !b.dead && H_.CALM_KINDS.includes(b.kind) && Math.hypot(b.x - d.x, b.y - d.y) < H_.CALM_R) {
    if (!(b.calm > 0)) sxTell("harpcalm", "The harp's song calms them. “David took the harp, and played with his hand; so Saul was refreshed” (1 Samuel 16:23).");
    b.calm = H_.CALM; }
  // rest (an olive press heals its own way, faster: main.js)
  const press = fires.some(f => Math.abs(f.x - d.x) < 260 && Math.abs(f.y - d.y) < 80);
  const danger = region.beasts.some(b => b.room === r.id && !b.dead && !beastAway(b) && !(b.calm > 0) && Math.abs(b.x - d.x) < H_.SAFE && Math.abs(b.y - d.y) < 400);
  if (!press && d.hearts < d.maxHearts) {
    if (danger) sxTell("harpdanger", "Too dangerous to rest with something so close.");
    else if ((sx.restT += dt) > H_.EVERY) { sx.restT = 0; d.hearts = Math.min(d.maxHearts, d.hearts + HPU * H_.HEAL); sfx("heal", undefined, 0.3); }
  }
  // call the lost
  for (const o of sx.lambs) if (o.room === r.id && o.state === "lost" && Math.abs(o.x - d.x) < H_.CALL_R && Math.abs(o.y - d.y) < 640)
    sxLambFree(o, o.kind === "ledge" ? "The lamb hears the harp... and leaps down to you!" : "The sheep hears the harp and stops struggling... it works free of the thorns and comes to you!");
}
function sxLambFree(o, words) {   // it comes to David: the harp's call, or (a thicket's) the thorns shaken loose
  const d = david; o.state = "come"; o.t = 0;
  if (o.kind === "thicket") { o.x = o.x0 + o.f0 * SX_THICKET.PEEK; o.y = GR * T; }   // (out from where it was hidden)
  o.fx = o.x; o.fy = o.y; o.tx = d.x + (o.x > d.x ? 80 : -80); o.facing = o.x > d.x ? -1 : 1;
  if (words) toast(words);
}
const sxBushBox = o => { const img = ITEM.thorn_bush, w = (img && img.naturalWidth ? img.naturalWidth : 181) * SX_THICKET.BUSH, h = (img && img.naturalHeight ? img.naturalHeight : 170) * SX_THICKET.BUSH;
  return { x0: o.x0 - w / 2, x1: o.x0 + w / 2, y0: GR * T - h, y1: GR * T + 10 }; };
function sxLambUpdate(dt, r) {
  const d = david, H_ = SX.HARP;
  for (const o of sx.lambs) {
    if (o.room !== r.id) continue; o.t += dt; o.shake = Math.max(0, (o.shake || 0) - dt); o.cool = Math.max(0, (o.cool || 0) - dt);
    if (o.state === "lost") {
      if (Math.abs(o.x - d.x) < 300 && Math.abs(o.y - d.y) < 400) sxTell("lamb_" + o.kind, o.kind === "ledge" ? "A lost lamb, stranded up on the rock, bleating. It can't get down, and you can't get up to it."
        : "Something in the thorn bush... a sheep, caught fast in the thicket! Shake the thorns with your sling or your sword, or calm it with the harp.");
      continue; }
    if (o.state !== "come") continue;
    if (o.kind === "ledge") {   // one leap down to beside him
      const k = Math.min(1, o.t / H_.HOP); o.x = o.fx + (o.tx - o.fx) * k; o.y = o.fy + (GR * T - o.fy) * k - Math.sin(k * Math.PI) * 160;
      if (k >= 1) sxLambHome(o);
    } else {
      o.x += o.facing * H_.WALK * dt;
      if ((o.facing > 0 && o.x >= o.tx) || (o.facing < 0 && o.x <= o.tx)) sxLambHome(o);
    }
  }
}
function sxLambHome(o) {   // with David: what it was keeping lies at its feet
  o.state = "home"; o.y = GR * T; o.t = 0; regionAdd("taken", o.id);
  for (const f of region.relics) if (f.need === o.id) { f.x = o.x + o.facing * 50; f.y = GR * T; f.readyT = 0.3; }
  if (typeof chime === "function") { chime(4); setTimeout(() => chime(7), 160); }
}
function sxLambDraw(camX) {
  const r = region.room; if (!r) return;
  for (const o of sx.lambs) {
    if (o.room !== r.id || o.state === "gone") continue;
    const x = o.x - camX; if (x < -200 || x > W + 200) continue;
    if (o.kind === "thicket") {   // (Glen 12-01: "the same ... sheep from David one") Part One's: his sheep tangled in the thorns, his bush behind and a little one in front (main.js drawSheepOne)
      // (12-07) the sheep behind, only its head out past the edge; the bush in front of it, shaking when it's hit
      const bx = o.x0 - camX, f = o.f0, K = SX_THICKET, sh = o.shake > 0 ? Math.sin(o.t * 70) * 6 * (o.shake / K.SHAKE) : 0;
      if (o.state === "lost") { if (SPR.sheep_thorns) drawSprite("sheep_thorns", frameOf("sheep_thorns", o.t), bx + f * K.PEEK, GR * T + K.SHEEP_Y, f); }
      drawItem("thorn_bush", bx + sh, GR * T + 10, K.BUSH);
      if (o.state !== "lost") { const n = o.state === "come" ? "sheep_walk" : "sheep_graze"; if (SPR[n]) drawSprite(n, frameOf(n, o.t), x, o.y, o.facing); }
      continue;
    }
    const n = o.state === "lost" ? "lamb_stand" : o.state === "come" ? "lamb_leap" : "lamb_graze";
    const nm = SPR[n] ? n : "lamb_stand"; if (!SPR[nm]) continue;
    const fr = o.state === "come" ? Math.min(SPR[nm].frames - 1, Math.floor(o.t / SX.HARP.HOP * SPR[nm].frames)) : frameOf(nm, o.t);
    drawSprite(nm, fr, x, o.y, o.facing);
  }
  // notes over what the harp's calmed
  const now = performance.now() / 1000;
  for (const b of region.beasts) if (b.room === r.id && b.calm > 0 && !b.dead) {
    ctx.save(); ctx.globalAlpha = Math.min(1, b.calm) * 0.85; ctx.fillStyle = "#fff4c0"; ctx.font = "bold 26px Georgia, serif"; ctx.textAlign = "center";
    ctx.fillText("\u266A", b.x - camX + Math.sin(now * 2 + b.x) * 8, b.y - 90 - (now * 20 + b.x) % 30); ctx.restore(); }
}
function sxOpen(o, rows) {   // (a cracked wall: the hole at its bottom; the rest of it stays)
  const hole = o.kind === "wall" ? SX.CUT.wall.hole : rows, y0 = o.r ?? GR - hole;
  for (let x = o.c; x < o.c + o.w; x++) for (let y = y0; y < y0 + (o.r !== undefined ? rows : hole); y++) if (solid[y]) solid[y][x] = 0;
}

// ---- every frame ----
function sxUpdate(dt, r) {
  const d = david;
  for (const q of sx.quivers) if (q.room === r.id && !q.got && hasSkill("bow") && Math.abs(d.x - q.x) < SX.ARROWS_R && Math.abs(d.y - q.y) < 60) {
    if (arrowCount() >= BOW_ARROWS.MAX) { sxTell("fullq", "Arrows here, but your quiver's full."); continue; }
    q.got = true; arrowSet(arrowCount() + BOW_ARROWS.BUNDLE); if (typeof chime === "function") chime(3); toast(`Arrows! (${arrowCount()})`);
  }
  for (const o of sx.loose) { o.shake = Math.max(0, o.shake - dt); o.cool = Math.max(0, o.cool - dt); }
  for (const o of sx.cuts) { o.shake = Math.max(0, o.shake - dt); if (o.broken) o.t += dt; }
  for (const q of sx.chips) { q.t += dt; q.vy += 1400 * dt; q.x += q.vx * dt; q.y += q.vy * dt; }
  // (Glen 12-01: "I can reach it but it does nothing") his hand (a jump's top, or the leap) reaching the fruit knocks it down
  for (const h of sx.hangs) if (h.room === r.id && h.state === "hang") { const [fx, fy] = sxHangAt(h);
    if (Math.abs(d.x - fx) < SX.HANG.GRAB_X && fy > d.y - (d.h || 120) - SX.HANG.GRAB_UP && fy < d.y) { h.state = "fall"; h.vy = 0; sfx("stone_hit", h.x, 0.25, 1.4); } }
  for (const h of sx.hangs) if (h.room === r.id && h.state === "fall") {   // (down onto what's under it: there, what it was)
    h.vy += SX.HANG.G * dt; h.y += h.vy * dt;
    if (h.y >= h.land) { h.y = h.land; h.state = "down"; regionAdd("taken", h.id); sfx("stone_hit", h.x, 0.25, 0.7); for (const f of region.relics) if (f.need === h.id) f.readyT = 0; }
  }
  if (!sxNob() && typeof r3 !== "undefined") {   // (Nob's ropes and ladders, anywhere: nobgath.js)
    r3.t += dt; r3PropsUpdate(dt); r3SwingUpdate(dt); for (const q of r3.swings) if (q.room === r.id) r3RopeChain(q, dt);
    for (const o of sx.coils) if (o.room === r.id && !o.down && hasSkill("bow") && Math.abs(d.x - o.x) < 420 && Math.abs(d.y - o.y) < 700) sxTell("coil", "A rope, coiled and tied up high. Shoot it loose: hold Up and shoot the bow.");
  }
  for (const o of sx.loose) if (o.room === r.id && !o.broken && Math.abs(d.x - (o.x0 + o.x1) / 2) < 300 && Math.abs(d.y - o.y1) < 150)   // (Glen 12-01: "mini rock gates here for some reason")
    sxTell("looseNear", "A little pile of loose stones, not like the rock around it. Something's in it: knock it down with stones (or the sword).");
  for (const h of sx.hangs) if (h.room === r.id && h.state === "hang" && Math.abs(d.x - h.x) < 380 && d.y > h.y) sxTell("hang", "Something's hanging up high. Jump up and grab it, or knock it down with an arrow, or a stone thrown up.");
  for (let i = sx.chips.length - 1; i >= 0; i--) if (sx.chips[i].t > sx.chips[i].life) sx.chips.splice(i, 1);
  // by one of Goliath's sword's: say so (once), or show the Up arrow
  sxHarpUpdate(dt, r); sxLambUpdate(dt, r);
  const c = sxCutNear(d);
  if (c && !hasSkill("heavySword")) sxTell("cut_" + c.kind, c.kind === "log" ? "A dead tree across the way. Something heavy could split it." : c.kind === "thorn" ? "A hedge of thorns, too thick to push through. Something heavy could cut it down." : "Cracked stone. Something heavy could break it.");
  const m = sx.smash; if (!m) return;
  const M = m.M; m.t += dt; m.flash = Math.max(0, m.flash - dt); region.wait = Math.max(region.wait, 0.05); d.vx = 0; d.facing = m.dir;
  if (m.phase === "mash") {   // (as Nob's: A and B fill the bar, it drains on its own; time up, he swings)
    for (const b of ["a", "b"]) { const n = (pressed(b) ? 1 : 0) + (typeof p2 !== "undefined" && p2.on && pressed2(b) ? 1 : 0); if (n) { m.level += n / M.NEED; m.flash = 0.1; } }
    m.level = Math.max(0, Math.min(1, m.level - M.DRAIN * dt));
    if (m.t >= M.TIME) { m.phase = "smash"; m.t = 0; m.power = m.level; m.gold = m.level >= M.GOLD; }
    return;
  }
  if (m.phase === "rest") { if (m.t >= M.REST) { sx.smash = null; region.wait = 0; } return; }
  const S = SPR.david_gsword_smash, f = Math.floor(m.t * 1000 / S.ms);
  if (f >= SX.CUT.HIT && !m.hit) {
    m.hit = true; const o = m.o, per = M.DMG[0] + (M.DMG[1] - M.DMG[0]) * m.power;
    o.hp -= m.gold ? o.hp : per; o.shake = 0.35; sfx("stone_hit", o.x0, 1, m.gold ? 0.5 : 0.75);
    const down = o.hp <= 0.5, cx = m.dir > 0 ? o.x0 : o.x1, col = o.kind === "wall" ? "#e3d3b0" : o.kind === "thorn" ? "#6f7d3a" : "#8a6a44";
    for (let i = 0; i < (down ? 26 : 10); i++) sx.chips.push({ x: cx, y: GR * T - 40 - Math.random() * 140, vx: m.dir * (60 + Math.random() * 300) * (Math.random() < 0.3 ? -1 : 1), vy: -150 - Math.random() * 450, t: 0, life: 0.9 + Math.random() * 0.5, r: 4 + Math.random() * 8, col });
    if (down) {
      o.broken = true; regionAdd("taken", o.id); sxOpen(o, o.rows); sfx("thunder", o.x0, 0.5, 1.4); if (typeof chime === "function") chime(m.gold ? 7 : 5);
      toast((m.gold ? "GOLD STANDARD! " : "Goliath's sword! ") + (o.kind === "log" ? "The tree splits in two." : o.kind === "thorn" ? "The thorns are cut down." : "The wall gives way."));
    } else { const n = Math.max(1, Math.ceil(o.hp / per)); toast(`${o.kind === "wall" ? "Crack!" : o.kind === "thorn" ? "Slash!" : "Chop!"} ${n} more like that... or mash harder for gold.`); }
  }
  if (m.t * 1000 >= S.ms * S.frames) { m.phase = "rest"; m.t = 0; }
}
function sxCutNear(d) {
  const r = region.room; if (!r || !d.onGround) return null;
  for (const o of sx.cuts) if (o.room === r.id && !o.broken && (Math.abs(d.x - o.x0) < SX.CUT.REACH * T || Math.abs(d.x - o.x1) < SX.CUT.REACH * T) && d.y > GR * T - 20) return o;
  return null;
}
function sxUp(d) {   // region.js: Up on the ground. True if it's Goliath's sword's
  if (sx.smash || !hasSkill("heavySword") || !SPR.david_gsword_smash) return false;
  const o = sxCutNear(d); if (!o) return false;
  const dir = d.x < (o.x0 + o.x1) / 2 ? 1 : -1;
  const M = o.kind === "wall" ? R3.MIGHT : { ...R3.MIGHT, ...SX.MIGHT.short };
  sx.smash = { o, M, dir, phase: "mash", t: 0, level: 0, flash: 0, gold: false, hit: false }; d.vx = 0; d.facing = dir; sfx("sling_charge", d.x, 0.6, 0.7);
  return true;
}
// ---- stones, arrows and the sword's edge on loose stones ----
function sxSegDist(s, px, py) {   // how near this frame's stretch of flight passed (an arrow skips 36 px a frame)
  const ax = s.x - (s.vx || 0) / 60, ay = s.y - (s.vy || 0) / 60, dx = s.x - ax, dy = s.y - ay, L = dx * dx + dy * dy || 1;
  const u = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L));
  return Math.hypot(ax + u * dx - px, ay + u * dy - py);
}
const sxHangAt = h => [h.x, h.y - (h.art === "pom" ? SX.HANG.POM_H : SX.HANG.FOOD_H) / 2];
const sxCoilAt = o => [o.x, o.y + 40];
function sxStoneHits(s) {
  const r = region.room; if (!r) return false;
  if (!s.sword) {
    for (const h of sx.hangs) if (h.room === r.id && h.state === "hang" && sxSegDist(s, ...sxHangAt(h)) < SX.HANG.HIT) {
      h.state = "fall"; h.vy = 0; s.life = 0; sfx("stone_hit", h.x, 0.35, 1.6);
      for (let i = 0; i < 6; i++) sx.chips.push({ x: h.x, y: h.y - 20, vx: (Math.random() - 0.5) * 160, vy: -Math.random() * 120, t: 0, life: 0.7, r: 3 + Math.random() * 3, col: i % 2 ? "#5d7a3a" : "#8a6a3c" });
      return true;
    }
    for (const o of sx.coils) if (o.room === r.id && !o.down && sxSegDist(s, ...sxCoilAt(o)) < SX.COIL.HIT) { s.life = 0; sxUncoil(o); return true; }
  }
  if (!sxNob() && typeof r3PropsHit === "function" && r3PropsHit(s)) return true;   // (a rope ladder's knot)
  for (const o of sx.lambs) {   // the thicket: the thorns shaken, then the sheep loose
    if (o.kind !== "thicket" || o.room !== r.id || o.state !== "lost") continue;
    const B = sxBushBox(o); if (s.x < B.x0 || s.x > B.x1 || s.y < B.y0 || s.y > B.y1) continue;
    s.life = 0; if (s.sword && o.cool > 0) return true;   // (one sword stroke, one hit; every stone counts)
    if (s.sword) o.cool = 0.3; o.hits = (o.hits || 0) + (s.charged || s.sword ? 2 : 1); o.shake = SX_THICKET.SHAKE;
    sfx("stone_hit", o.x0, 0.35, 1.4);
    for (let i = 0; i < 10; i++) sx.chips.push({ x: s.x, y: s.y, vx: (Math.random() - 0.5) * 260, vy: -80 - Math.random() * 200, t: 0, life: 0.7, r: 2 + Math.random() * 4, col: i % 3 ? "#5d7a3a" : "#8a6a3c" });
    if (o.hits >= SX_THICKET.HITS) sxLambFree(o, s.sword ? "You cut the thorns away... the sheep breaks free and comes to you!" : "The stones shake the thorns loose... the sheep breaks free and comes to you!");
    else sxTell("thicket_hit", "The thorns shake! The sheep bleats. Again!");
    return true;
  }
  for (const o of sx.loose) {
    if (o.broken || o.room !== r.id || s.x < o.x0 - 6 || s.x > o.x1 + 6 || s.y < o.y0 - 6 || s.y > o.y1 + 6) continue;
    if (o.cool > 0) return true;   // (one sword stroke, one hit)
    o.cool = s.sword ? 0.3 : 0.05; o.hp -= s.charged ? 2 : 1; o.shake = 0.3;
    if (typeof stoneHit === "function" && !s.sword) stoneHit(s, 0.4);
    sfx("stone_hit", o.x0, 0.8, 0.9);
    for (let i = 0; i < 6; i++) sx.chips.push({ x: s.x, y: s.y, vx: (Math.random() - 0.5) * 300, vy: -100 - Math.random() * 250, t: 0, life: 0.6, r: 3 + Math.random() * 5, col: "#cbb894" });
    if (o.hp <= 0) {
      o.broken = true; regionAdd("taken", o.id); sxOpen(o, o.h); if (typeof chime === "function") { chime(4); setTimeout(() => chime(7), 140); }
      for (let i = 0; i < 22; i++) sx.chips.push({ x: o.x0 + Math.random() * (o.x1 - o.x0), y: o.y0 + Math.random() * (o.y1 - o.y0), vx: (Math.random() - 0.5) * 360, vy: -100 - Math.random() * 320, t: 0, life: 0.9, r: 4 + Math.random() * 8, col: i % 2 ? "#cbb894" : "#9c8a6a" });
      for (const f of region.relics) if (f.need === o.id) f.readyT = 0.4;   // (what was behind: see it first)
      toast("The stones fall in! Something was hidden behind them.");
    } else sxTell("loose", "Loose stones! Keep hitting them.");
    return true;
  }
  return false;
}
// ---- aiming up (ramah.js r2LooseArrow, main.js's sling): straight for a knot, a coil or fruit overhead ----
function sxTargets() {
  const r = region.room; if (!r) return [];
  const t = [];
  for (const h of sx.hangs) if (h.room === r.id && h.state === "hang") t.push(sxHangAt(h));
  for (const o of sx.coils) if (o.room === r.id && !o.down) t.push(sxCoilAt(o));
  if (!sxNob() && typeof r3 !== "undefined") for (const o of r3.ladders) if (o.room === r.id && o.state === "up" && !o.kick) t.push(r3Knot(o));
  return t;
}
function sxBowAim(d, dir) {
  let best = null, bd = 1000;
  for (const [tx, ty] of sxTargets()) {
    const sx0 = d.x + dir * R2.ARROW.UP_DX, dx = (tx - sx0) * dir, dy = d.y - R2.ARROW.UP_DY - ty, dd = Math.hypot(dx, dy);
    if (dy > 40 && dx > -80 && dd < bd) { bd = dd; best = Math.max(0.25, Math.min(Math.PI - 0.25, Math.atan2(dy + dd * 0.04, dx))); }
  }
  return best;
}
function sxSlingAim(x, y) {
  let best = null, bd = 900;
  for (const [tx, ty] of sxTargets()) { const dy = y - ty, dd = Math.hypot(tx - x, dy); if (dy > 40 && dd < bd) { bd = dd; best = [tx, ty]; } }
  return best;
}
function sxHold(d, dt) { return !sxNob() && typeof r3SwingHold === "function" && r3SwingHold(d, dt); }   // (region.js regionClimbHold: on a swing rope)

// ---- drawing ----
function sxDraw(camX) {
  const r = region.room; if (!r) return;
  const now = performance.now() / 1000;
  for (const o of sx.loose) {   // his dry-stone wall, a shade off from the rock around it, cracks in it
    if (o.room !== r.id || o.broken) continue;
    const x = o.x0 - camX + (o.shake > 0 ? Math.sin(now * 90) * 4 * o.shake / 0.3 : 0), w = o.x1 - o.x0, h = o.y1 - o.y0;
    if (x > W || x + w < 0) continue;
    // (Glen 12-01: "mini rock gates", two of his dry-stone walls stacked) one heap of his loose stones instead, a bit wider
    //  than the patch, its top at the patch's top
    const im = ITEM.rubble_stones, L = SX.LOOSE;
    if (im && im.naturalWidth) { const th = h + L.OVER, tw = th * im.naturalWidth / im.naturalHeight; ctx.drawImage(im, x + w / 2 - tw / 2, o.y1 + L.SINK - th, tw, th); }
    else { ctx.fillStyle = "#b9a682"; ctx.fillRect(x, o.y0, w, h); }
  }
  if (!sxNob() && typeof r3 !== "undefined") { r3PropsDraw(camX); r3SwingDraw(camX); }
  for (const o of sx.coils) {   // his coiled rope, tied up high
    if (o.room !== r.id || o.down) continue; const im = kitImg("w3_rope_1"), k = KIT.w3_rope_1; if (!im || !k) continue;
    const s = SX.COIL.K, sw = Math.sin(now * 1.3 + o.x) * 0.04;
    { const g = ctx.createRadialGradient(o.x - camX, o.y + 50, 4, o.x - camX, o.y + 50, 80); g.addColorStop(0, "rgba(255,240,170,0.4)"); g.addColorStop(1, "rgba(255,230,150,0)"); ctx.fillStyle = g; ctx.fillRect(o.x - camX - 82, o.y - 32, 164, 164); }
    ctx.save(); ctx.translate(o.x - camX, o.y); ctx.rotate(sw); ctx.drawImage(im, -k.w * s / 2, -10, k.w * s, k.h * s); ctx.restore();
  }
  for (const h of sx.hangs) {   // fruit on its stem, swaying; falling
    if (h.room !== r.id || h.state === "down") continue;
    const x = h.x - camX; if (x < -60 || x > W + 60) continue;
    const sw = h.state === "hang" ? Math.sin(now * 1.7 + h.x) * 4 : 0;
    if (h.state === "hang") { ctx.strokeStyle = "#5a4326"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x, h.hy); ctx.quadraticCurveTo(x + sw, h.hy + 20, x + sw, h.y - 30); ctx.stroke(); }
    const im = h.art === "pom" ? ITEM.pomegranate : ITEM[h.art], hh = h.art === "pom" ? SX.HANG.POM_H : SX.HANG.FOOD_H;
    if (h.state === "hang") { const g = ctx.createRadialGradient(x + sw, h.y - hh / 2, 2, x + sw, h.y - hh / 2, 44); g.addColorStop(0, "rgba(255,240,170,0.5)"); g.addColorStop(1, "rgba(255,230,150,0)"); ctx.fillStyle = g; ctx.fillRect(x + sw - 46, h.y - hh / 2 - 46, 92, 92); }   // (a glow: seen in a dark cave)
    if (im && im.naturalWidth) ctx.drawImage(im, x + sw - im.naturalWidth * hh / im.naturalHeight / 2, h.y - hh, im.naturalWidth * hh / im.naturalHeight, hh);
  }
  sxLambDraw(camX);
  for (const o of sx.pillars) {   // his watercourse pillar, stacked up from its foot, cut off flat at its top
    if (o.room !== r.id) continue; const K = SX.CLIMB, im = roomImg(K.art); if (!im) continue;
    const ww = o.x1 - o.x0 + K.wide, ph = K.h * ww / K.w, x = o.x0 - camX - K.wide / 2, bot = o.bot >= GR * T ? FOOT : o.bot;
    ctx.save(); ctx.beginPath(); ctx.rect(x - 4, o.top, ww + 8, bot - o.top + 4); ctx.clip();
    for (let y = bot - ph; y > o.top - ph; y -= ph - 4) if (y + ph > camY - 20 && y < camY + H + 20) ctx.drawImage(im, x, y, ww, ph);
    ctx.restore();
    ctx.fillStyle = "rgba(40,30,20,0.55)"; ctx.fillRect(x + 4, o.top, ww - 8, 5);   // (its top edge)
    if (o.bot < GR * T) { ctx.fillStyle = "rgba(30,22,14,0.5)"; ctx.fillRect(x + 4, bot - 5, ww - 8, 5); }
  }
  for (const o of sx.cuts) {
    if (o.room !== r.id) continue;
    const K = SX.CUT[o.kind], sh = o.shake > 0 ? Math.sin(now * 90) * 6 * o.shake / 0.35 : 0, mid = (o.x0 + o.x1) / 2 - camX;
    if (mid < -600 || mid > W + 600) continue;
    if (o.kind === "log") {
      const x = mid - K.w / 2, y = FOOT - K.h + K.sink;
      if (!o.broken) { const im = kitImg(K.art); if (im) ctx.drawImage(im, x + sh, y, K.w, K.h); continue; }
      for (const [s, dir] of [["_l", -1], ["_r", 1]]) { const im = kitImg(K.art + s); if (!im) continue;
        ctx.save(); ctx.translate(x + K.w / 2 + dir * K.apart, y + K.h); ctx.rotate(dir * 0.04); ctx.drawImage(im, -K.w / 2, -K.h, K.w, K.h); ctx.restore(); }
    } else if (o.kind === "wall") {
      const im = kitImg(o.broken ? K.open : K.art) || kitImg(K.art), top = kitImg(K.art); if (!im) continue;
      const ww = o.w * T, s = ww / K.w, ph = K.h * s, x = o.x0 - camX + sh; let y = FOOT - ph;
      ctx.drawImage(im, x, y, ww, ph);
      if (top) for (y -= ph - 6; y > camY - ph; y -= ph - 6) ctx.drawImage(top, x, y, ww, ph);   // (the wall goes on up)
    } else if (o.kind === "thorn") {   // a hedge of his thorns; cut: they lie flat and fade
      const im = kitImg(K.art); if (!im) continue;
      const a = o.broken ? Math.max(0, 1 - o.t / 0.8) : 1; if (a <= 0) continue;
      const bw = K.w * K.k, bh = K.h * K.k, n = Math.max(4, Math.round((o.x1 - o.x0) / (bw * 0.4)));
      ctx.save(); ctx.globalAlpha = a;
      for (let i = 0; i < n; i++) { const bx = o.x0 - camX + (i / (n - 1)) * (o.x1 - o.x0 - bw) + sh, big = i % 2 ? 1.08 : 1.22;
        if (o.broken) { ctx.save(); ctx.translate(bx + bw / 2, FOOT); ctx.scale(1, 0.35); ctx.drawImage(im, -bw / 2, -bh, bw, bh); ctx.restore(); }
        else ctx.drawImage(im, bx, FOOT - bh * big, bw, bh * big); }
      ctx.restore();
    }
  }
  for (const q of sx.quivers) {   // three arrows, fanned, lying on the ground
    if (q.room !== r.id || q.got || !hasSkill("bow")) continue;
    const im = ITEM.arrow, x = q.x - camX; if (!im || !im.naturalWidth || x < -60 || x > W + 60) continue;
    const g = ctx.createRadialGradient(x, q.y - 14, 2, x, q.y - 14, 46); g.addColorStop(0, "rgba(255,240,170,0.45)"); g.addColorStop(1, "rgba(255,230,150,0)");
    ctx.fillStyle = g; ctx.fillRect(x - 50, q.y - 60, 100, 100);
    const w = 62, h = w * im.naturalHeight / im.naturalWidth;
    for (const a of [-0.35, -0.05, 0.25]) { ctx.save(); ctx.translate(x, q.y - 6); ctx.rotate(a - Math.PI / 2 + 1.2); ctx.drawImage(im, -w / 2, -h / 2, w, h); ctx.restore(); }
  }
  for (const q of sx.chips) { ctx.globalAlpha = Math.max(0, 1 - q.t / q.life); ctx.fillStyle = q.col; ctx.fillRect(q.x - camX - q.r / 2, q.y - q.r / 2, q.r, q.r); }
  ctx.globalAlpha = 1;
  // the Up arrow at one of Goliath's sword's, once he has it
  const o = !sx.smash && hasSkill("heavySword") && sxCutNear(david);
  if (o) upHint((o.x0 + o.x1) / 2 - camX, GR * T - 300);
}
function sxDrawDavid(d, x, y) {   // Goliath's sword (as Nob's): lifted while you mash, straining; the smash; the blade on the ground
  if (!sxNob() && typeof r3 !== "undefined" && r3.swing) return r3DrawDavid(d, x, y);   // (on a swing rope: nobgath.js's)
  const m = sx.smash; if (!m) return false;
  const n = m.phase === "mash" ? "david_gsword_hold" : m.phase === "smash" ? "david_gsword_smash" : "david_gsword_rest", S = SPR[n] || SPR.david_gsword_smash;
  const nm = SPR[n] ? n : "david_gsword_smash";
  const fr = m.phase === "smash" ? Math.min(S.frames - 1, Math.floor(m.t * 1000 / S.ms)) : m.phase === "rest" && !SPR[n] ? S.frames - 1 : frameOf(nm, m.t * (m.phase === "mash" ? 0.6 + m.level * 1.6 : 1));
  const sh = m.phase === "mash" ? (Math.random() - 0.5) * 4 * m.level : 0;
  drawSprite(nm, fr, x + sh, y, m.dir, SX.CUT.K); return true;
}
function sxDrawOver() { if (sx.smash) mightBar(sx.smash, sx.smash.M); }   // (region.js drawRegionOver: the bar, over everything)
// ---- eating ----
function sxEat(kind, small = false) {
  const F = SX.FOOD[kind] || SX.FOOD.figs, d = david, heal = small ? Math.ceil(F.heal / 2) : F.heal;
  d.hearts = Math.min(d.maxHearts, d.hearts + heal); sfx("heal", undefined, 0.7);
  for (let i = 0; i < 8; i++) bits.push({ x: d.x, y: d.y - 50, vx: (Math.random() - 0.5) * 260, vy: -Math.random() * 320, life: 0.5, color: "#ffd27a" });
  if (!sx.ate[kind]) { sx.ate[kind] = true; toast(kind === "honey" ? "Wild honey! All your strength back." : `${F.name}! Your health comes back.`); }
}
// what falls out of a broken jar or basket now and then: food, or (with Jonathan's bow) a few arrows
function sxDropRoll(cx, cy) {
  const roll = Math.random();
  if (roll < 0.16) { region.drops.push({ kind: "food", art: SX.DROP_FOOD[Math.floor(Math.random() * SX.DROP_FOOD.length)], x: cx, y: cy, vx: (Math.random() - 0.5) * 80, vy: -300, falling: true, t: 0 }); return true; }
  if (roll < 0.26 && hasSkill("bow") && arrowCount() < BOW_ARROWS.MAX) { region.drops.push({ kind: "arrows", x: cx, y: cy, vx: (Math.random() - 0.5) * 80, vy: -300, falling: true, t: 0 }); return true; }
  return false;
}

// ---- where they all are (Glen 11-30), world by world: [kind, room, column in the room, ...]. Placed on clear floor
//  (tools/tests/sxprobe.js lists each room's). "food": its picture; "truth": its words; "arrows": a bundle of three;
//  "loose": a little pile of loose stones with a find in it ([find kind, art or words]); "cut": Goliath's sword's (log,
//  thorn, wall), with a find at a column past it if there's one
const SX_PLACE = {};   // (Part Two's finds taken out; a stage's own go here by its key)
function sxPlace() {   // region.js regionInit: this region's, from the table
  const key = REGION.key, list = SX_PLACE[key] || [];
  if (!sxNob() && typeof R3_KIT !== "undefined" && list.some(e => ["coil", "ladder", "rope"].includes(e[0]))) { Object.assign(KIT, R3_KIT); for (let i = 1; i <= 4; i++) { kitImg("w3_rope_" + i); kitImg("w3_ladder_" + i); } }
  const id = (k, room, col) => `sx${key}_${k}_${room}${col}`;   // (by where it is, so the save keeps it; a pomegranate's "<region>_pom...": what the meter counts)
  const find = (f, room, col, need, row = GR - 1) => {   // a find: [kind, art or words] (row: what it sits on, less one)
    const [kind, v] = f, c = roomById(room).c0 + col;
    if (kind === "food") rFood(id("food", room, col), v, c, row, need);
    else if (kind === "pom") rRelic(`sx${key}_pom_${room}${col}`, "pomegranate", c, row, null, need);
    else if (kind === "truth") rRelic(id("truth", room, col), "truth", c, row, v, need);
  };
  for (const e of list) {
    const [kind, room] = e; if (!roomById(room)) continue;
    const c0 = roomById(room).c0, col = e[2];
    if (kind === "food") find(["food", e[3]], room, col, null);
    else if (kind === "truth") find(["truth", e[3]], room, col, null);
    else if (kind === "arrows") rArrows(room, c0 + col);
    else if (kind === "loose") { const lid = id("loose", room, col); rLoose(lid, room, c0 + col, GR - 2, 2, 2); if (e[3]) find(e[3], room, col + 1, lid); }
    else if (kind === "lamb") { const o = rLamb(id("lamb", room, col), room, c0 + col, e[3], e[4], c0 + e[6]); if (e[5]) find(e[5], room, e[6], o.id); }   // [lamb, room, column, its ledge's row, "ledge"/"thicket", find, a floor column for the find]
    else if (kind === "hang") rHang(id("hang", room, col), room, c0 + col, e[3], e[4]);
    else if (kind === "ledge") { const l = sxLedge(room, c0 + col, e[3], e[4] || "m"); if (e[5]) find(e[5], room, l.c - c0, null, l.y / T - 1); }
    else if (kind === "coil") rCoil(id("coil", room, col), room, c0 + col, e[3], e[4]);
    else if (kind === "ladder" || kind === "rope") {   // [kind, room, column, its top row (a ledge's), kick: it drops when he's up there]
      if (typeof r3RopeLadder !== "function" || sxNob()) continue;
      const top = sxSurfBelow(c0 + col - 1, (e[3] - 1) * T); r3RopeLadder(id(kind, room, col), room, (c0 + col) * T, top, kind);
      if (e[4]) r3.ladders[r3.ladders.length - 1].kick = true; }
    else if (kind === "pillar") { const [, , side, top, f, bot, hole] = e, o = rPillar(id("pillar", room, side), room, side, top, bot, hole); if (f) find(f, room, o.c - c0 + 1, null, top - 1); }
    else if (kind === "cut") { const cid = id("cut", room, col); rCut(cid, room, c0 + col, e[3]); if (e[4]) find(e[4], room, e[5], cid); }
  }
}
