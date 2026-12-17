// Part Two: Player 2 (Glen 2026-11-02). One second player beside David, in the Part Two stages (World 9 for now).
// Who it is depends on the stage (STAGE_INFO.p2, or P2_ROSTER below); Select on Player 2's controller changes who.
//   - Jonathan: the bow (B; hold Up for the high shot) and his sword (X, or Down + B)
//   - the armor-bearer: small and quick, crawls through tunnels too low for David (hold Down), gathers olives,
//     and his lamp lights the caves
//   - Abishai: the spear (B), and crouch-walks to hide (hold Down)
//   - Benaiah: the strongest: the staff (B), the overhead smash that breaks things (Up + B, or X), pushes boulders
//   - Asahel: the fastest: sprints, long jumps, javelins (B), slides under things (Down while running)
// Player 2 never loses David a heart: a fall or getting far behind just brings him back beside David.
// Controls: a second controller; or the keyboard's number pad (8 4 5 6 = move, 0 = A, . = B, 2 = X, + = Select);
// or key P hands the one controller to Player 2 while the keyboard plays David (main.js pollInput).
// Attacks reuse the stone code: a melee swing is a short invisible "stone" (s.sword), arrows and javelins are real ones
// (s.p2), so everything that a sling stone can hit (snakes, jackals, scorpions, gourds, deadfalls...) works for them.

const P2 = {
  FAR: 0.62,          // more than this much of the screen from David, for FAR_T seconds: back beside him
  FAR_T: 1.6,
  HIT_T: 0.55,        // knocked back this long when an animal gets him
  FLIP_T: 0.5,        // the second jump: one turn over in this long
  INV_T: 1.3,         // ...and safe this long after
  KNOCK: 300,
  RUN_DELAY: 0.55,    // as David: hold a direction this long to run
  ACCEL: 2600, FRICTION: 2400,
  PUSH_T: 0.45,       // Benaiah leaning on a boulder this long moves it one tile
  ARROW_SPEED: 1150, JAVELIN_SPEED: 1000,
};

// Each character: body box (w, h, crouching h), speeds, jump, sprite sheets, and what B (act), Up+B (actUp) and X (act2) do.
// at: when in the move the arrow or javelin leaves (0-1); from-to: when a swing can hit; reach: px in front.
const P2_CHARS = {
  armorbearer: {
    name: "the armor-bearer", w: 26, h: 66, lowH: 30, walk: 250, run: 400, jump: 900, crawl: 140, lamp: 170,
    idle: "armorbearer_idle", walkA: "armorbearer_walk", runA: "armorbearer_run", jumpA: "armorbearer_jump", hit: "armorbearer_hit",
    climbA: "armorbearer_climb", ropeA: "armorbearer_rope",   // (Glen 11-07, from his videos: back view on ladders, side-on on ropes; 12-11: rock face and pull-over, one clip)
    crawlA: "armorbearer_crawl", talk: "armorbearer_talk",
    wallA: "armorbearer_wallclimb", swimA: "armorbearer_swim", treadA: "armorbearer_tread", ledgeA: "armorbearer_ledge",   // (Glen 12-11, his four videos)
    act: { sheet: "armorbearer_pickup", time: 0.75, kind: "gather" },
  },
  jonathan: {
    name: "Jonathan", w: 30, h: 100, walk: 270, run: 440, jump: 1000,
    idle: "jonathan_idle", walkA: "jonathan_walk", runA: "jonathan_run", jumpA: "jonathan_jump", hit: "jonathan_hit", talk: "jonathan_talk",
    climbA: "jonathan_climb", ropeA: "jonathan_rope", wallA: "jonathan_wallclimb", ledgeA: "jonathan_ledge",
    // (Glen 11-07, from his videos: the back-view climb on ladders; side-on, hand over hand, on ropes; 12-11: rock face and pull-over, one clip)
    act: { sheet: "jonathan_shoot", time: 0.8, at: 0.66, kind: "arrow", ang: 0 },
    actUp: { sheet: "jonathan_shoot_high", time: 0.8, at: 0.5, kind: "arrow", ang: -0.75 },
    act2: { sheet: "jonathan_sword_slash", time: 0.5, from: 0.22, to: 0.55, kind: "melee", reach: [30, 95], y: [-105, -22] },
  },
  abishai: {
    name: "Abishai", w: 30, h: 108, lowH: 64, walk: 260, run: 400, jump: 950, crawl: 130,
    idle: "abishai_idle", walkA: "abishai_walk", runA: "abishai_walk", jumpA: "abishai_jump", hit: "abishai_hurt",   // (Glen 11-08: jump and hit from his still sheet)
    climbA: "abishai_climb", ropeA: "abishai_rope", wallA: "abishai_wallclimb", swimA: "abishai_swim", treadA: "abishai_tread", ledgeA: "abishai_ledge",   // (Glen 11-08, his videos: back view on ladders; the rope frames picked by hand)
    crawlA: "abishai_sneak", talk: "abishai_talk",
    act: { sheet: "abishai_jab", seq: [4, 6, 8, 9, 7, 5], time: 0.24, from: 0.17, to: 0.75, kind: "melee", reach: [60, 140], y: [-80, -50] },   // (Glen 12-16: "speed it up by a lot, quick in and out": 0.6 before)
    lowAct: { sheet: "abishai_low", seq: [1, 3, 6, 6, 4, 2], time: 0.24, from: 0.17, to: 0.75, kind: "melee", reach: [60, 126], y: [-36, -14] },   // crouched; actUp: Up held (Glen 12-16, one clip: out low, played in reverse; and up)
    actUp: { sheet: "abishai_high", seq: [1, 3, 5, 5, 3, 1], time: 0.26, from: 0.17, to: 0.78, kind: "melee", reach: [52, 112], y: [-78, -128] }, crouchA: ["abishai_low", 2],
    // (Glen 12-16, his clips: the jab; the step and thrust; the backflip, his second jump)
    hardA: "abishai_lunge", pull: 1, flipA: "abishai_flip", throwA: { sheet: "abishai_throw", time: 0.6, at: 0.7 },
    shield: { up: "abishai_shield_up", walk: "abishai_shield_walk", run: "abishai_shield_run", hit: "abishai_shield_hit" },   // (Glen 12-16: his shield, and his hurt clip)
  },
  benaiah: {
    name: "Benaiah", w: 36, h: 118, lowH: 70, walk: 240, run: 380, jump: 900, crawl: 0, strong: true,
    idle: "benaiah_idle", walkA: "benaiah_walk", runA: "benaiah_run", jumpA: "benaiah_jump", flipA: "benaiah_flip", hit: "benaiah_hurt",   // (Part Three: Glen's clips, 12-16)
    crouch: ["benaiah_lift", 5], talk: "benaiah_talk", pushA: "benaiah_push",
    climbA: "benaiah_climb", ropeA: "benaiah_rope", wallA: "benaiah_wallclimb", swimA: "benaiah_swim", treadA: "benaiah_tread", ledgeA: "benaiah_ledge",   // (Glen 11-08, his videos: back view on ladders, the video's ladder erased; the rope frames picked by hand)
    act: { sheet: "benaiah_swing", time: 0.85, from: 0.3, to: 0.62, kind: "melee", reach: [30, 120], y: [-95, -24] },
    actUp: { sheet: "benaiah_smash", time: 0.9, from: 0.52, to: 0.66, kind: "melee", heavy: true, reach: [40, 110], y: [-60, -8] },
  },
  asahel: {
    name: "Asahel", w: 28, h: 104, lowH: 50, walk: 290, run: 520, sprint: 650, jump: 1060, crawl: 0, longJump: 1.35,
    idle: "asahel_idle", walkA: "asahel_walk", runA: "asahel_run", sprintA: "asahel_sprint", jumpA: "asahel_long_jump", hit: "asahel_hit",
    crouch: ["asahel_slide", 3], talk: "asahel_talk", slideA: "asahel_slide", skidA: "asahel_skid",
    climbA: "asahel_climb", ropeA: "asahel_rope", wallA: "asahel_wallclimb", swimA: "asahel_swim", treadA: "asahel_tread", ledgeA: "asahel_ledge",   // (Glen 11-08, his videos: back view on ladders; the rope frames picked by hand)
    act: { sheet: "asahel_throw2", time: 0.85, at: 0.72, kind: "javelin", ang: -0.12 },
    actRun: { sheet: "asahel_run_throw", time: 0.65, at: 0.55, kind: "javelin", ang: -0.08 },
  },
};
// (Part Three) Joab, on Glen's clips (12-06, and 12-16: the sword, the slash, the run, hurt). His sword's on his belt till
//  there's a fight (sword: those sheets; p2.sw, 0 to 1, is how far it's out: swordOut below)
P2_CHARS.joab = {
  name: "Joab", w: 34, h: 112, lowH: 0, walk: 265, run: 420, jump: 940, crawl: 0,
  idle: "joab_idle", walkA: "joab_walk", runA: "joab_run", jumpA: "joab_jump", flipA: "joab_flip", hit: "joab_hurt", talk: "joab_talk", wallA: "joab_wallclimb", ledgeA: "joab_ledge",
  shield: { up: "joab_shield_up", walk: "joab_shield_walk", run: "joab_shield_run", hit: "joab_shield_hit" },
  sword: { idle: "joab_sword_idle", walk: "joab_sword_walk", run: "joab_sword_run", air: ["joab_sword_run", 3], put: "joab_sheathe", DRAW: 0.35, PUT: 0.8, WAIT: 1.2 },
  act: { sheet: "joab_slash", time: 0.45, from: 0.3, to: 0.75, kind: "melee", reach: [36, 114], y: [-112, -66] },
};
// King David himself (Glen's clips, 12-16: no crown on missions; king_crown_* are for Jerusalem). Tried out with ?hero=king; he
//  climbs any wall (climbs), as young David could. His buttons are Parts One and Two's: B the sling (held: whirl it, full power), X the sword, L the harp (hero.js). king_draw, king_guard and king_point are cut and not used yet
P2_CHARS.king = {
  name: "David", w: 34, h: 110, lowH: 72, walk: 265, run: 420, jump: 960, crawl: 0,
  idle: "king_idle", walkA: "king_walk", runA: "king_run", jumpA: "king_jump", flipA: "king_flip", crouch: ["king_crouch", 3], talk: "king_point", pull: 1, hit: "king_hurt", kneelA: "king_kneel", harpOut: "king_harp_out", harpA: "king_harp", wallA: "king_wallclimb", ledgeA: "king_ledge", climbs: true,
  // at: when the stone leaves, as a share of the sheet; move: he keeps running through it
  sling: { whirl: "king_whirl", run: "king_run_whirl", throwA: { sheet: "king_sling", time: 0.36, at: 0.66, stone: true }, runThrow: { sheet: "king_run_sling", time: 0.35, at: 0.57, stone: true, move: true } },
  prayA: "king_pray",
  act: { sheet: "king_slash", seq: [1, 3, 4, 5, 6, 7, 8], time: 0.36, from: 0.4, to: 0.85, kind: "melee", reach: [36, 108], y: [-96, -70] },
};
// the king in his own city, crowned (city.js)
P2_CHARS.king_crowned = { name: "David", w: 34, h: 110, lowH: 72, walk: 265, run: 420, jump: 800, crawl: 0, calm: true,
  idle: "king_crown_idle", walkA: "king_crown_walk", runA: "king_crown_run", airFrame: ["king_crown_run", 6] };   // (calm: hero.js, nothing drawn; a stride of his run for a jump: there's no crowned one)
// o (Player 2, or the Joab the game plays) draws his sword when there's a fight, and puts it away a moment after
function swordOut(o, fight, dt) {
  const K = P2_CHARS.joab.sword; o.calm = fight ? 0 : (o.calm || 0) + dt;
  o.sw = Math.max(0, Math.min(1, (o.sw || 0) + (o.calm < K.WAIT ? (fight ? dt / K.DRAW : 0) : -dt / K.PUT)));
}
function swordSheet(o, speed, t) {   // [sheet, frame] with it out, or on its way; null: it's on his belt
  const K = P2_CHARS.joab.sword, C = P2_CHARS.joab; if (!(o.sw > 0)) return null;
  if (speed > 15) return o.sw < 0.5 ? null : speed > (C.walk + C.run) / 2 ? [K.run, frameOf(K.run, t)] : [K.walk, frameOf(K.walk, t)];
  return o.sw < 1 ? [K.put, Math.round((1 - o.sw) * (SPR[K.put].frames - 1))] : [K.idle, frameOf(K.idle, t)];
}
P2_CHARS.benaiah.act2 = P2_CHARS.benaiah.actUp;
P2_CHARS.jonathan.actDown = P2_CHARS.jonathan.act2;
Object.assign(TUNE.SPRITE_SIZE, Object.fromEntries(Object.keys(SPR).filter(n => n.startsWith("jonathan_")).map(n => [n, 1.08])));      // a little taller than David
Object.assign(TUNE.SPRITE_SIZE, Object.fromEntries(Object.keys(SPR).filter(n => n.startsWith("armorbearer_")).map(n => [n, 0.7])));   // a young boy

// (Glen 12-11) Player 2 swims (Adullam, En-Gedi) and climbs rock faces (Gibeah's tower, the Nob road, En-Gedi, Jerusalem)
//  as David does. Where his sheets put him (sheet px, measured on his sheets 12-11):
//  WALL: hands this far right of the climb sheet's anchor, feet this far below it; TREAD: the waterline row and the feet
//  row in the treading sheet; SWIM: the swim sheet's anchor this far above his "feet" (p2.y); LEDGE: the pull-over:
//  hands on the edge this far right of the anchor and this far up from the feet in its first frame; on top by frame ON;
//  ends this far in from the edge; ms a frame. Someone without the sheets climbs on his ladder frames, swims on his jump.
const P2M = {
  armorbearer: { WALL: { HANDS: 50, FEET: 108 }, TREAD: { WL: 75, FEET: 242 }, SWIM: { UP: 100 }, LEDGE: { HANDS: 75, LIFT: 141, ON: 3, IN: 115 } },
  jonathan: { WALL: { HANDS: 40, FEET: 105 }, TREAD: null, SWIM: { UP: 0 }, LEDGE: { HANDS: 38, LIFT: 215, FROM: 3, ON: 10, IN: 70 } },   // FROM: hangs reaching till this frame
  // (12-11, Glen's clips; their pull-ups are a step up onto a block, so the edge sits lower on the sheet: LIFT)
  abishai: { WALL: { HANDS: 54, FEET: 107 }, TREAD: { WL: 99, FEET: 242 }, SWIM: { UP: 100 }, LEDGE: { HANDS: 15, LIFT: 100, ON: 8, IN: 60 } },
  benaiah: { WALL: { HANDS: 65, FEET: 106 }, TREAD: { WL: 107, FEET: 244 }, SWIM: { UP: 100 }, LEDGE: { HANDS: 45, LIFT: 195, FROM: 1, ON: 5, IN: 60 } },
  asahel: { WALL: { HANDS: 45, FEET: 103 }, TREAD: { WL: 107, FEET: 244 }, SWIM: { UP: 100 }, LEDGE: { HANDS: 15, LIFT: 115, ON: 8, IN: 60 } },
  joab: { WALL: { HANDS: 56, FEET: 0 }, TREAD: null, SWIM: { UP: 0 }, LEDGE: { EDGE: true, HANDS: 56, LIFT: 266, ON: 7, IN: 47 } },   // (Part Three, Glen 12-16) EDGE: his pull-up's sheet is anchored on the wall's top corner
  king: { WALL: { HANDS: 56, FEET: 0 }, TREAD: null, SWIM: { UP: 0 }, LEDGE: { EDGE: true, HANDS: 56, LIFT: 229, ON: 11, IN: 30 } },
  any: { WALL: { HANDS: 0, FEET: 0 }, TREAD: null, SWIM: { UP: 0 }, LEDGE: null },
};
const p2M = () => P2M[p2.who] || P2M.any;
const p2Sc = n => SCALE * (TUNE.SPRITE_SIZE[n] || 1);

// who can be Player 2 in each stage (first = who joins); the stage can say in STAGE_INFO.p2
const P2_ROSTER = {
  "9-1": ["armorbearer", "abishai", "benaiah", "asahel"],                 // En-Gedi: Saul's men are about, so no Jonathan
  "9-2": ["armorbearer", "jonathan", "abishai", "benaiah", "asahel"],
  "9-3": ["armorbearer", "jonathan", "abishai", "benaiah", "asahel"],
  "9-4": ["jonathan", "armorbearer"],
};
// (Glen 11-06) Gibeah: the armor-bearer until the covenant, then Jonathan comes with David (region.js storyAward)
const p2Gibeah = () => LEVEL_NAME === "9-6" || LEVEL_NAME === "9-7" ? ["armorbearer"]   // (Glen 11-09: David runs from Saul alone, and Jonathan is in the story at the stone and the feast)
  : LEVEL_NAME === "9-5" && typeof regionHas === "function" ? (regionHas("taken", "g_jonathan") ? ["jonathan", "armorbearer"] : ["armorbearer"]) : null;
// (Glen 12-11) from Adullam (World 4) on, the mighty men are with David: Select picks the armor-bearer, Abishai, Benaiah or
//  Asahel. Asahel is gone once Abner kills him (Hebron's chase, 2 Samuel 2:23), and isn't Player 2 while Player 1 plays him;
//  Abishai isn't while he goes down to Saul's camp with David (Hachilah, 1 Samuel 26).
const P2_MEN_STAGES = ["9-8", "9-9", "9-10", "9-11", "9-12", "9-13", "9-14", "9-15"];
const p2AsahelDead = () => LEVEL_NAME === "9-15" || (LEVEL_NAME === "9-14" && typeof hbHas === "function" && hbHas("hb_chase"));
function p2Men() {
  if (!P2_MEN_STAGES.includes(LEVEL_NAME)) return null;
  return ["armorbearer", "abishai", "benaiah", "asahel"].filter(w =>
    !(w === "asahel" && (p2AsahelDead() || (LEVEL_NAME === "9-14" && typeof hbAsahel === "function" && hbAsahel()))) &&
    !(w === "abishai" && LEVEL_NAME === "9-13" && typeof h7 !== "undefined" && h7.abi && h7.abi.on));
}
const p2Roster = () => STAGE_INFO.p2 || p2Gibeah() || p2Men() || P2_ROSTER[LEVEL_NAME] || ["armorbearer"];

const p2 = { on: false, who: null, x: 0, y: 0, vx: 0, vy: 0, onGround: false, facing: 1, holdT: 0, t: 0, act: null, hitT: 0, inv: 0,
  low: false, slideT: 0, skidT: 0, farT: 0, pushT: 0, fell: false, toldJoin: false };
const P2C = () => P2_CHARS[p2.who];

// ---------------------------------------------------------------------------
// boulders Benaiah can push: setPiece("pushrock", c, r, { w, h }) in a layout (material 4, drawn as the half-buried
// boulders). Pushed off an edge it drops, and can fill a pit or make a step.
// ---------------------------------------------------------------------------
const pushRocks = setPieces.filter(p => p.kind === "pushrock").map(p => ({ c: p.c, r: p.r, w: p.w || 3, h: p.h || 3, told: false }));
for (const k of pushRocks) block(k.c, k.r, k.w, k.h, 4);
function rockAt(c, r) { return pushRocks.find(k => c >= k.c && c < k.c + k.w && r >= k.r && r < k.r + k.h); }
function moveRock(k, dir) {
  const nc = dir > 0 ? k.c + k.w : k.c - 1;
  for (let r = k.r; r < k.r + k.h; r++) if (isSolid(nc, r) || r < 0) return false;
  for (let r = k.r; r < k.r + k.h; r++) { solid[r][dir > 0 ? k.c : k.c + k.w - 1] = 0; solid[r][nc] = 4; }
  k.c += dir;
  // over a drop: it falls until it lands (it can fill a pit)
  for (;;) {
    const below = k.r + k.h; if (below >= ROWS) break;
    let free = true; for (let c = k.c; c < k.c + k.w; c++) if (isSolid(c, below)) free = false;
    if (!free) break;
    for (let c = k.c; c < k.c + k.w; c++) { solid[k.r][c] = 0; solid[below][c] = 4; }
    k.r++;
  }
  for (let n = 0; n < 12; n++) bits.push({ x: (k.c + (dir > 0 ? 0 : k.w)) * T, y: (k.r + k.h) * T - 4, vx: -dir * Math.random() * 160, vy: -Math.random() * 200, life: 0.5, color: "#c9a86a" });
  sfx("stone_hit", k.c * T, 0.5, 0.55);
  return true;
}

// ---------------------------------------------------------------------------
// joining, leaving, changing who
// ---------------------------------------------------------------------------
function p2Place(x, y) {   // beside David, on his ground
  Object.assign(p2, { x, y, vx: 0, vy: 0, onGround: false, act: null, ladder: null, swim: null, wall: null, leapT: 0, hitT: 0, low: false, slideT: 0, skidT: 0, farT: 0, fell: false });
  for (let k = 0; k < 14; k++) bits.push({ x, y: y - 40, vx: (Math.random() - 0.5) * 360, vy: -Math.random() * 380, life: 0.6, color: "#fff7c2" });
}
function p2BesideDavid() { p2Place(david.x - david.facing * 60, david.y); p2.inv = P2.INV_T; }
// (Glen 11-09: "I want player two for the whole game if player two jumps in") once Player 2 joins, they come along into
//  every stage after (localStorage "david3P2", per save slot), as the same one when this stage has them, else its first
const P2_KEY = "david3P2" + (typeof SLOT !== "undefined" && SLOT > 1 ? "@" + SLOT : "");
function p2Saved() { try { return localStorage.getItem(P2_KEY); } catch (e) { return null; } }
function p2Save() { try { localStorage.setItem(P2_KEY, p2.who); } catch (e) {} }
function p2Join(quiet) {
  const r = p2Roster(), was = p2Saved(); p2.on = true; p2.who = r.includes(was) ? was : r[0]; p2BesideDavid(); p2.facing = david.facing; p2Save();
  if (quiet) { toast(`Player 2 is ${P2C().name}.`); return; }
  toast(`Player 2 is ${P2C().name}!` + (r.length > 1 ? " Select changes who you play." : ""));
}
function p2Leave() {   // (the pause menu) out of this stage and the ones after, till a button on their controller brings them back
  p2.on = false; p2.rejoined = true; try { localStorage.removeItem(P2_KEY); } catch (e) {}
  for (let k = 0; k < 14; k++) bits.push({ x: p2.x, y: p2.y - 40, vx: (Math.random() - 0.5) * 300, vy: -Math.random() * 340, life: 0.55, color: "#fff7c2" });
  toast("Player 2 has gone home. Press a button on the second controller to come back.");
}
function p2Switch() {
  const r = p2Roster(); if (r.length < 2) return;
  p2.who = r[(r.indexOf(p2.who) + 1) % r.length]; p2.act = null; p2.low = false; p2.slideT = 0;
  for (let k = 0; k < 16; k++) bits.push({ x: p2.x, y: p2.y - 50, vx: (Math.random() - 0.5) * 300, vy: -Math.random() * 360, life: 0.55, color: "#ffe6a0" });
  p2Save(); toast(`Player 2 is ${P2C().name}.`);
}

// ---------------------------------------------------------------------------
// the update (main.js frame, beside updateLamb)
// ---------------------------------------------------------------------------
function updateP2(dt) {
  if (WORLD !== 9) return;
  updateP2Stage(dt);
  if (!p2.on) { if (["left", "right", "up", "down", "a", "b", "x"].some(pressed2)) p2Join(); else if (!p2.rejoined && p2Saved() && david.onGround) { p2.rejoined = true; p2Join(true); } return; }
  if (p2.hide) { p2.vx = 0; return; }   // (a story scene of his own: ramah.js stands him aside)
  if (pressed2("select")) p2Switch();
  { const r = p2Roster(); if (!r.includes(p2.who)) {   // (the story took him: Asahel at the chase, Abishai at Saul's camp)
    const gone = p2.who === "asahel" && p2AsahelDead(); p2.who = r[0]; p2.act = null; p2.low = false; p2.slideT = 0;
    if (gone) p2Save();
    toast(gone ? `Asahel has fallen (2 Samuel 2:23). Player 2 is ${P2C().name} now.` : `Player 2 is ${P2C().name} for now.`); } }
  if (david.deadT > 0 || inCutscene() || (typeof drill !== "undefined" && (drill.on || mash.on))) { p2.vx = 0; return; }   // (a drill: Player 2's hands are busy)
  const C = P2C(); p2.t += dt;
  const wasUp = p2.up; p2.up = false; p2.blockT = Math.max(0, (p2.blockT || 0) - dt);
  p2.inv = Math.max(0, p2.inv - dt);
  // too far from David (left behind, run off ahead, or he went into a cave): back beside him
  const inCaveD = david.x >= MAIN_COLS * T, inCaveP = p2.x >= MAIN_COLS * T;
  if (inCaveD !== inCaveP || p2.fell || p2.y > ROWS * T + 200) { p2BesideDavid(); return; }
  if (REGION_ON && REGION.p2Apart && REGION.p2Apart()) p2.farT = 0;   // (Part Three: the brothers on two fronts, half the screen each)
  else if (Math.abs(p2.x - david.x) > W * P2.FAR || Math.abs(p2.y - david.y) > H * 0.8) { p2.farT += dt; if (p2.farT > P2.FAR_T) { p2BesideDavid(); return; } } else p2.farT = 0;

  const dir = (held2("right") ? 1 : 0) - (held2("left") ? 1 : 0);
  if (p2Water(C, dir, dt) || p2Wall(C, dir, dt)) return;
  if (p2Climb(C, dir, dt)) return;
  if (p2.hitT > 0) {   // knocked back
    p2.hitT -= dt; p2.vx *= 0.92;
  } else {
    // crouch / crawl (Down on the ground); Asahel's slide is Down while running
    const wantLow = held2("down") && p2.onGround && !p2.act;
    if (C.slideA && wantLow && Math.abs(p2.vx) > C.run * 0.8 && p2.slideT <= 0) p2.slideT = 0.55;
    const stuckLow = p2.low && !p2Headroom(C.h);
    p2.low = (wantLow || stuckLow || p2.slideT > 0) && !!(C.lowH);
    if (dir !== 0 && !p2.act) { p2.facing = dir; p2.holdT += dt; } else p2.holdT = 0;
    let target = dir * (p2.holdT > P2.RUN_DELAY ? (C.sprint && p2.holdT > 1.6 ? C.sprint : C.run) : C.walk);
    if (p2.low) target = dir * (C.crawl || 0);
    if (p2.act && p2.onGround) target = 0;
    p2.up = p2HasShield() && held2("y") && !held2("b") && !pressed2("a") && !p2.act && p2.onGround && !p2.low;   // (Part Three) his shield: as Player 1's (hero.js)
    if (p2.up) { const S_ = HERO.SHIELD; p2.upT = wasUp ? p2.upT + dt : 0; if (!wasUp) sfx("sling_throw", p2.x, 0.25, 0.7); target = p2.blockT > 0 ? p2.vx * 0.9 : dir * Math.min(Math.abs(target), p2.holdT > P2.RUN_DELAY ? S_.RUN : S_.WALK); }
    if (p2.slideT > 0) { p2.slideT -= dt; target = p2.vx * 0.985; }
    const acc = p2.onGround ? (dir ? P2.ACCEL : P2.FRICTION) : P2.ACCEL * 0.6;
    if (p2.slideT > 0) p2.vx = target;
    else if (!p2.onGround && dir && Math.sign(p2.vx) === dir && Math.abs(p2.vx) > Math.abs(target)) { /* in the air: a running jump keeps its speed */ }
    else if (p2.vx < target) p2.vx = Math.min(target, p2.vx + acc * dt); else p2.vx = Math.max(target, p2.vx - acc * dt);
    // Asahel skids when he lets go at a sprint
    if (C.skidA && p2.onGround && !dir && Math.abs(p2.vx) > C.run * 0.9 && p2.skidT <= 0) p2.skidT = SPR[C.skidA].frames * 0.07;
    if (p2.skidT > 0) p2.skidT -= dt;
    // jump (A): a tap is a short hop; Asahel's running jump carries farther
    if (p2.onGround) p2.flipT = p2.flipped = 0; else if (p2.flipT > 0) p2.flipT = Math.max(0, p2.flipT - dt);
    if (pressed2("a") && !p2.onGround && !p2.flipped && !(p2.leapT > 0) && REGION_ON && REGION.heroLeap && REGION.heroLeap()) {   // (Part Three) the second jump, learned together
      p2.flipped = 1; p2.flipT = P2.FLIP_T; p2.vy = -TUNE.FLIP_SPEED; p2.act = null; sfx("jump", p2.x, 0.35, 1.4);
    } else if (pressed2("a") && p2.onGround && !p2.low) {
      p2.vy = -C.jump; p2.onGround = false; sfx("jump", p2.x, 0.35, 1.15);
      if (C.longJump && Math.abs(p2.vx) > C.run * 0.8) p2.vx *= C.longJump;
    }
    if (!held2("a") && p2.vy < -C.jump * 0.45 && !(p2.leapT > 0) && !p2.flipped) p2.vy = -C.jump * 0.45;   // (the leap out of the water is always a full one, as David's)
    p2Moves(C, dt);
  }
  p2.vy = Math.min(TUNE.MAX_FALL, p2.vy + TUNE.GRAVITY * dt);
  const h = p2.low ? C.lowH : C.h, wasPush = p2.pushing;
  p2.pushing = false;
  if (C.strong && p2.onGround && dir && !p2.act) p2TryPush(dir, dt, C);
  else p2.pushT = 0;
  if (!p2.pushing && wasPush) p2.pushT = 0;
  collideBody(p2, C.w, h, dt);
  if (!C.strong) for (const k of pushRocks) {   // only Benaiah can move them (said once)
    if (!k.told && p2.onGround && dir && rockAt(Math.floor((p2.x + dir * (C.w / 2 + 4)) / T), Math.floor((p2.y - 20) / T)) === k) { k.told = true; toast("Too heavy. Benaiah could move it."); }
  }
  p2Hurts();
  p2Gather(C);   // anyone gathers the olives he walks over
}
// (Glen 11-06) ladders (Gibeah's walls): Up in front of one to climb, Down at its top to climb down, A jumps off
function p2Climb(C, dir, dt) {
  const l0 = !p2.ladder && !p2.act && p2.hitT <= 0 && ladderAt(p2), atTop = l0 && p2.onGround && p2.y <= l0.r * T + 2;
  if (l0 && ((held2("up") && !atTop) || (pressed2("down") && atTop))) { p2.ladder = l0; p2.climbD = 0; p2.low = false; }
  const l = p2.ladder; if (!l) return false;
  const v = (held2("down") ? 1 : 0) - (held2("up") ? 1 : 0), stop = () => { p2.onGround = true; p2.ladder = null; };
  p2.vx = 0; p2.vy = 0; p2.onGround = false; p2.x += ((l.c + 1) * T - p2.x) * Math.min(1, dt * 14);
  p2.y += v * TUNE.CLIMB_SPEED * dt; p2.climbD += Math.abs(v) * TUNE.CLIMB_SPEED * dt;
  if (p2.y <= l.r * T) { p2.y = l.r * T; stop(); }   // up on the walkway at the top
  else if (v > 0 && l.bot != null && p2.y >= l.bot * T) { p2.y = l.bot * T; stop(); }   // down onto the one below
  else if (v > 0 && isSolid(Math.floor(p2.x / T), Math.floor(p2.y / T))) { p2.y = Math.floor(p2.y / T) * T; stop(); }
  else if (pressed2("a")) { if (dir) p2.facing = dir; p2.ladder = null; p2.vy = -C.jump * 0.7; p2.vx = dir * C.walk; sfx("jump", p2.x, 0.35, 1.15); }
  return true;
}
// ---- (Glen 12-11) the water: as David's (adullam.js r4Hold, engedi_w5.js g5Swim), but no breath (it never costs a heart)
function p2SwimRules() { return LEVEL_NAME === "9-11" && typeof G5 !== "undefined" ? G5.SWIM : typeof R4 !== "undefined" ? R4.SWIM : null; }
function p2Surface(C, r) {   // where his feet are, treading water at the top
  const M = p2M().TREAD, S = p2SwimRules();
  return r.water + (M && C.treadA && SPR[C.treadA] ? (M.FEET - M.WL) * p2Sc(C.treadA) : S.FLOAT * (TUNE.SPRITE_SIZE[C.idle] || 1));
}
function p2Water(C, dir, dt) {
  if (typeof REGION_ON === "undefined" || !REGION_ON || !region.room) return false;
  const r = roomAt(p2.x), S = p2SwimRules();
  if (!S || !r || !r.water || r !== region.room || region.trans) { p2.swim = null; return false; }
  const top0 = p2Surface(C, r), lid = LEVEL_NAME === "9-8" && typeof r4LidAt === "function" ? r4LidAt(r, p2.x) : null;
  const top = lid ? Math.max(top0, lid.y + R4.LID.UNDER) : top0;
  if (p2.leapT > 0 && p2.vy >= 0) p2.leapT = 0;
  if (p2.leapT > 0) { p2.leapT -= dt; return false; }   // (leaping out: not back in on the way up)
  if (!p2.swim) {
    if (p2.y < r.water + 40 || (p2.onGround && p2.y < top0)) return false;
    p2.swim = { t: 0 }; p2.vy = Math.min(p2.vy, 120); p2.ladder = null; p2.wall = null; p2.low = false; p2.act = null; p2.slideT = 0;
  }
  const sw = p2.swim, still = !(dir || held2("up") || held2("down") || pressed2("a"));
  sw.t += dt * (still ? S.TREAD : 1); sw.tt = (sw.tt || 0) + dt;
  p2.vx = dir * S.X; if (dir) p2.facing = dir;
  p2.vy += S.SINK * dt;
  if (pressed2("a")) {
    if (!lid && p2.y <= top + S.LEAP_NEAR) { p2.swim = null; p2.leapT = 0.5; p2.vy = -S.LEAP; p2.onGround = false; sfx("jump", p2.x, 0.35, 1.15); return false; }   // up out onto the bank
    p2.vy = -S.STROKE;
  }
  if (held2("up")) p2.vy -= S.PUSH * dt; if (held2("down")) p2.vy += S.PUSH * dt;
  p2.vy = Math.max(-S.MAXV, Math.min(S.MAXV, p2.vy));
  let nx = Math.max(r.c0 * T + 20, Math.min((r.c0 + r.w) * T - 20, p2.x + p2.vx * dt));
  if (LEVEL_NAME === "9-8" && typeof r4LidAt === "function") { const nl = r4LidAt(r, nx); if (nl && nl !== lid && p2.y < nl.y + R4.LID.UNDER - 2) nx = p2.x; }   // (rock down into the water: dive under it)
  p2.x = nx; p2.y += p2.vy * dt;
  if (p2.y < top) { p2.y = top; if (p2.vy < 0) p2.vy = 0; }
  if (p2.y > GR * T) { p2.y = GR * T; p2.vy = 0; }
  if (!held2("down") && p2.vy >= 0 && !lid && p2.y < top + S.FLOAT_NEAR) { p2.vy = 0; p2.y += (top - p2.y) * Math.min(1, dt * 4); }   // (near the top he floats: Down to dive)
  sw.tread = !lid && p2.y <= top + 8 && !dir;
  p2.onGround = false; p2.farT = 0;
  return true;
}

// ---- (Glen 12-11) rock faces (region.walls, as regionClimbStart / Grab / Down): Up at a face, or pushing into it in the
//  air; Up and Down climb; at the top his pull-over (his ledge clip); Down at a top edge climbs back down; A pushes off
function p2WallFace(w, x, reach, slack) {
  return Math.abs(x - w.x0) < reach && x < w.x0 + slack ? { x: w.x0, f: 1 } : Math.abs(x - w.x1) < reach && x > w.x1 - slack ? { x: w.x1, f: -1 } : null;
}
function p2LedgeTime(C) { return SPR[C.ledgeA].frames * SPR[C.ledgeA].ms / 1000; }
function p2Over(C, c = p2.wall, M = p2M()) {   // the pull-over's frame, and where it's drawn: frame 0 his hands on the edge; on top by frame ON, then in
  const L = M.LEDGE, n = SPR[C.ledgeA].frames, k = p2Sc(C.ledgeA);
  const u = Math.min(1, c.t / p2LedgeTime(C)), fi = Math.min(n - 1, Math.floor((c.over > 0 ? u : 1 - u) * n)), F = L.FROM || 0, on = Math.max(0, Math.min(1, (fi - F) / (L.ON - F)));
  const x = c.fx + c.f * (-L.HANDS + (L.HANDS + L.IN) * (fi <= L.ON ? on * 0.9 : 0.9 + 0.1 * (fi - L.ON) / Math.max(1, n - 1 - L.ON))) * k;
  return { fi, x, y: c.w.top + L.LIFT * k * (1 - on) };
}
function p2Wall(C, dir, dt) {
  if (typeof REGION_ON === "undefined" || !REGION_ON || !region.walls || !region.walls.length) return false;
  const M = p2M();
  if (!p2.wall) {
    if (p2.act || p2.hitT > 0 || p2.swim || p2.ladder || region.trans) return false;
    const r = roomAt(p2.x); if (!r) return false;
    for (const w of region.walls) {
      if (w.room !== r.id || (w.need && !hasSkill(w.need))) continue;
      if (p2.onGround && pressed2("down") && Math.abs(p2.y - w.top) < 8) {   // on top, at its edge: back down over it
        const f = p2.x >= w.x0 - 4 && p2.x - w.x0 < RTUNE.FACE_REACH ? { x: w.x0, f: 1 } : p2.x <= w.x1 + 4 && w.x1 - p2.x < RTUNE.FACE_REACH ? { x: w.x1, f: -1 } : null;
        if (!f) continue;
        p2.wall = { w, fx: f.x, f: f.f, dist: 0, over: C.ledgeA && SPR[C.ledgeA] && M.LEDGE ? -1 : 0, t: 0 }; p2.facing = f.f;
        if (!p2.wall.over) p2.y = w.top + RTUNE.TOP_OUT + 6;
        break;
      }
      if (p2.y <= w.top + 10 || p2.y >= GR * T + 2 || (w.from !== undefined && p2.y > w.from + 8)) continue;
      const f = p2.onGround ? (held2("up") ? p2WallFace(w, p2.x, RTUNE.FACE_REACH, 4) : null)
              : p2WallFace(w, p2.x, RTUNE.FACE_REACH + 14, 10);
      if (!f || !(held2("up") || (dir === f.f && !w.p2))) continue;   // (w.p2: Joab's wall. Only with Up held, or it would catch him out of his double jump)
      if (p2.onGround && p2.y < w.top + 10) continue;
      p2.wall = { w, fx: f.x, f: f.f, dist: 0, over: 0, t: 0 }; p2.facing = f.f;
      break;
    }
    if (!p2.wall) return false;
    p2.low = false; p2.slideT = 0;
  }
  const c = p2.wall, w = c.w; p2.vx = 0; p2.vy = 0; p2.onGround = false; p2.farT = 0;
  const off = M.WALL.HANDS ? M.WALL.HANDS * p2Sc(C.wallA) : C.w / 2 + 4;
  if (c.over) {   // the pull-over: up (1), or back down (-1), on his ledge clip
    const L = M.LEDGE, k = p2Sc(C.ledgeA), dur = p2LedgeTime(C);
    c.t += dt; const u = Math.min(1, c.t / dur);
    if (u >= 1) {
      if (c.over > 0) { p2.wall = null; p2.y = w.top; p2.x = c.fx + c.f * L.IN * k; p2.onGround = true; return true; }
      c.over = 0; c.t = 0; p2.y = w.top + L.LIFT * k + 4;
    } else { const o = p2Over(C); p2.x = o.x; p2.y = o.y; return true; }   // (so the "2" and the camera go with him)
  }
  const v = (held2("down") ? 1 : 0) - (held2("up") ? 1 : 0);
  p2.x = c.fx - c.f * off; p2.y += v * RTUNE.WALL_SPEED * dt; c.dist += Math.abs(v) * RTUNE.WALL_SPEED * dt;
  if (v > 0 && (p2.y >= GR * T || isSolid(Math.floor((c.fx - c.f * (C.w / 2 + 6)) / T), Math.floor(p2.y / T)))) {   // down on the ground
    p2.y = Math.min(p2.y, GR * T); if (p2.y < GR * T) p2.y = Math.floor(p2.y / T) * T;
    p2.wall = null; p2.onGround = true; p2.x = c.fx - c.f * (C.w / 2 + 6); return true;
  }
  const lift = C.ledgeA && SPR[C.ledgeA] && M.LEDGE ? M.LEDGE.LIFT * p2Sc(C.ledgeA) : RTUNE.TOP_OUT;
  if (p2.y <= w.top + lift) {
    if (C.ledgeA && SPR[C.ledgeA] && M.LEDGE) { c.over = 1; c.t = 0; p2.y = w.top + lift; return true; }
    p2.wall = null; p2.y = w.top; p2.x = c.fx + c.f * (C.w / 2 + 10); p2.onGround = true; return true;   // over the top
  }
  if (pressed2("a")) {   // push off
    p2.wall = null; p2.vx = -c.f * C.walk; p2.vy = -C.jump * 0.7; p2.facing = -c.f; sfx("jump", p2.x, 0.35, 1.15);
  }
  return true;
}
// his swimming and climbing pictures (their own anchors): true if drawn
function p2DrawMove(C, x, alpha) {
  const M = p2M();
  if (p2.swim) {
    if (p2.swim.tread && C.treadA && SPR[C.treadA]) { const s = SPR[C.treadA]; drawSprite(C.treadA, frameOf(C.treadA, p2.swim.tt), x, p2.y - (M.TREAD.FEET - s.ay) * p2Sc(C.treadA), p2.facing, 1, alpha); return true; }
    if (C.swimA && SPR[C.swimA]) { drawSprite(C.swimA, frameOf(C.swimA, p2.swim.t), x, p2.y - M.SWIM.UP * p2Sc(C.swimA), p2.facing, 1, alpha); return true; }
    const [n, i] = C.jumpA ? [C.jumpA, Math.floor(SPR[C.jumpA].frames / 2)] : C.airFrame; drawSprite(n, i, x, p2.y, p2.facing, 1, alpha); return true;
  }
  const c = p2.wall; if (!c) return false;
  if (c.over) {   // the pull-over: frame 0 his hands on the edge; on top by frame ON, then in from the edge
    const o = p2Over(C), E = M.LEDGE.EDGE; drawSprite(C.ledgeA, o.fi, E ? c.fx - p2.x + x : x, E ? c.w.top : o.y, c.f, 1, alpha); return true;
  }
  if (C.wallA && SPR[C.wallA]) { const s = SPR[C.wallA]; drawSprite(C.wallA, Math.floor(c.dist / RTUNE.WALL_STRIDE) % s.frames, x, p2.y - M.WALL.FEET * p2Sc(C.wallA), c.f, 1, alpha); return true; }
  const a = C.climbA && SPR[C.climbA] ? C.climbA : C.walkA; drawSprite(a, Math.floor(c.dist / 14) % SPR[a].frames, x, p2.y, c.f, 1, alpha); return true;
}
function p2Headroom(h) {
  const C = P2C(), c0 = Math.floor((p2.x - C.w / 2 + 2) / T), c1 = Math.floor((p2.x + C.w / 2 - 2) / T);
  for (let c = c0; c <= c1; c++) for (let r = Math.floor((p2.y - h) / T); r <= Math.floor((p2.y - 1) / T); r++) if (isSolid(c, r)) return false;
  return true;
}
function p2TryPush(dir, dt, C) {
  const c = Math.floor((p2.x + dir * (C.w / 2 + 3)) / T), r = Math.floor((p2.y - 20) / T), k = rockAt(c, r);
  if (!k) { p2.pushT = 0; return; }
  p2.pushing = true; p2.pushT += dt;
  if (p2.pushT >= P2.PUSH_T) { p2.pushT = 0; if (!moveRock(k, dir) && !k.stuckTold) { k.stuckTold = true; } }
}

// B, Up + B, Down + B, X: the moves
function p2Moves(C, dt) {
  if (!p2.act && !p2.low) {
    let m = null;
    if (pressed2("x") && C.act2) m = C.act2;
    else if (pressed2("b")) m = held2("up") && C.actUp ? C.actUp : held2("down") && C.actDown ? C.actDown : Math.abs(p2.vx) > C.run * 0.7 && C.actRun ? C.actRun : C.act;
    if (m) { p2.act = { m, t: 0, done: false }; if (m.kind === "melee") sfx("sling_throw", p2.x, 0.4, m.heavy ? 0.6 : 0.9); }
  }
  if (!p2.act) return;
  const a = p2.act, m = a.m; a.t += dt;
  const u = a.t / m.time;
  if ((m.kind === "arrow" || m.kind === "javelin") && !a.done && u >= m.at) {
    a.done = true;
    // aimed ahead (not the high shot) with something small on the ground in front (a snake, a scorpion): it flies low and
    // level, as a kid would want
    const low = (m.ang || 0) > -0.3 && p2LowTarget(), ang = low ? 0 : m.ang || 0, y0 = low ? p2.y - 34 : p2.y - (m.kind === "arrow" ? 78 : 86);
    const sp = m.kind === "arrow" ? P2.ARROW_SPEED : P2.JAVELIN_SPEED;
    stones.push({ x: p2.x + p2.facing * 40, y: y0, vx: Math.cos(ang) * sp * p2.facing + p2.vx * 0.3, vy: Math.sin(ang) * sp,
      life: 1.6, p2: m.kind, grav: m.kind === "arrow" ? 0.35 : 0.6 });
    sfx(m.kind === "arrow" ? "arrow_single" : "sling_throw", p2.x, 0.5, m.kind === "arrow" ? 1 : 0.7);
  }
  if (m.kind === "melee" && u >= m.from && u <= m.to) {
    const k = (u - m.from) / (m.to - m.from), reach = m.reach[0] + (m.reach[1] - m.reach[0]) * Math.min(1, k * 1.6);
    const ex = p2.x + p2.facing * reach, ey = p2.y + m.y[0] + (m.y[1] - m.y[0]) * k;
    stones.push({ x: ex, y: ey, vx: p2.facing, vy: 0, life: 0.034, sword: true, p2: "melee", charged: !!m.heavy });
    if (m.heavy && !a.dust && k > 0.6) { a.dust = true; for (let n = 0; n < 14; n++) bits.push({ x: ex, y: p2.y - 4, vx: (Math.random() - 0.5) * 420, vy: -Math.random() * 380, life: 0.6, color: "#c9a86a" }); sfx("stone_hit", ex, 0.6, 0.5); }
    if (typeof patrols !== "undefined") for (const p of patrols) if (!p2.toldSpare && Math.abs(ex - p.x) < 50 && ey > p.y - 130 && ey < p.y) {
      p2.toldSpare = true; toast("We don't strike Saul's men. Hide from them instead.");
    }
  }
  if (m.kind === "gather" && !a.done && u > 0.4) { a.done = true; p2Gather(C, 70); }
  if (a.t >= m.time) p2.act = null;
}

function p2LowTarget() {
  const ahead = x => (x - p2.x) * p2.facing > 0 && Math.abs(x - p2.x) < 11 * T;
  for (const sn of snakes) if (!sn.gone && sn.kind !== "whip" && ahead(snakeMid(sn)) && Math.abs(sn.y - p2.y) < 40) return true;
  if (typeof critters !== "undefined") for (const k of critters) if (!k.gone && (k.kind === "scorpion" || k.kind === "rat" || k.kind === "hedgehog") && ahead(k.x) && Math.abs(k.y - p2.y) < 40) return true;
  return false;
}
// olives: anyone gathers what he walks over; the armor-bearer bending down (B) reaches farther
function p2Gather(C, reach = 26) {
  for (const o of olives) if (!o.taken && Math.abs(o.x - p2.x) < reach && o.y > p2.y - C.h - 10 && o.y < p2.y + 8) {
    o.taken = true;
    if (o.kind === "golden") { david.lives++; sfx("extra_life"); toast("A golden olive! +1 life"); }
    else { david.olives++; david.gathered++; sfx("olive_pickup", o.x, 0.45, 1.05); if (david.olives >= TUNE.OLIVES_PER_LIFE) { david.olives -= TUNE.OLIVES_PER_LIFE; david.lives++; sfx("extra_life"); } }
    for (let k = 0; k < 4; k++) bits.push({ x: o.x, y: o.y, vx: (Math.random() - 0.5) * 160, vy: -Math.random() * 220, life: 0.35, color: o.kind === "golden" ? "#ffd84a" : "#d7e6a0" });
  }
}

// animals that bite: a knock back, no heart lost
const p2HasShield = () => !!(REGION_ON && REGION.heroShield && REGION.heroShield() && P2C().shield);
// a blow from fromX: true if his shield took it; "parry": raised just in time (hero.js heroBlock, for Player 2)
function p2Block(fromX, cap) {
  if (!p2.up || (fromX - p2.x) * p2.facing <= 0) return false;
  const S_ = HERO.SHIELD, parry = p2.upT < S_.PARRY; p2.blockT = S_.BLOCK; p2.vx = -p2.facing * (parry ? 0 : cap ? S_.CAP_PUSH : S_.PUSH); shieldRing(p2, parry);
  return parry ? "parry" : true;
}
function p2Hurts() {
  if (p2.inv > 0 || p2.hitT > 0 || (region.trans && REGION_ON)) return;
  const C = P2C(), x0 = p2.x - C.w / 2, x1 = p2.x + C.w / 2, y0 = p2.y - (p2.low ? C.lowH : C.h), y1 = p2.y;
  const hit = from => { p2.hitT = P2.HIT_T; p2.inv = P2.INV_T; p2.act = null; p2.vx = Math.sign(p2.x - from || -p2.facing) * P2.KNOCK; p2.vy = -420; p2.onGround = false; sfx("stone_hit", p2.x, 0.4, 0.7); };
  if (typeof critters !== "undefined") for (const k of critters) {
    if (k.gone || !CHASERS.has(k.kind)) continue;
    const b = critterBox(k);
    if (x1 > b.x0 && x0 < b.x1 && y1 > b.y0 && y0 < b.y1) { hit(k.x); return; }
  }
  for (const s of snakes) if (!s.gone && s.kind !== "whip" && Math.abs(snakeMid(s) - p2.x) < 34 && Math.abs(s.y - p2.y) < 30) { hit(snakeMid(s)); return; }
  if (typeof critters !== "undefined") for (const k of critters) if (!k.gone && k.kind === "scorpion") {
    const b = critterBox(k); if (x1 > b.x0 && x0 < b.x1 && y1 > b.y0 && y0 < b.y1) { hit(k.x); return; }
  }
}

// En-Gedi (engedi.js): Saul's men see Player 2 as they see David; crouched behind a rock hides him
function p2SeenBy(p) {
  if (!p2.on || WORLD !== 9 || cave.room || typeof w9 === "undefined" || w9.caughtT > 0) return false;
  const dx = p2.x - p.x; if (Math.sign(dx) !== p.facing || Math.abs(p2.y - p.y) > 90) return false;
  if (p2.low && hides.some(hx => Math.abs(hx - p2.x) < W9.HIDE_NEAR)) return false;
  return Math.abs(dx) < (p2.low ? W9.SIGHT_LOW : W9.SIGHT);
}
// caves.js: the armor-bearer's lamp
function p2CaveLights() { return p2.on && P2C().lamp ? [[p2.x, p2.y - 50, P2C().lamp]] : []; }

// ---------------------------------------------------------------------------
// drawing (main.js, beside drawLamb)
// ---------------------------------------------------------------------------
function p2Sheet() {   // [sheet, frame]
  const C = P2C(), now = p2.t;
  if (p2.ladder) { const a = p2.ladder.rope && C.ropeA && SPR[C.ropeA] ? C.ropeA : C.climbA && SPR[C.climbA] ? C.climbA : C.walkA; return [a, Math.floor((p2.climbD || 0) / (a === C.ropeA ? 10 : a === C.climbA ? 14 : 26)) % SPR[a].frames]; }   // (on a ladder: his climb sheet, or stepping up it on his walk frames)
  if (p2.act && p2.act.m.frames) { const m = p2.act.m, [f0, f1] = m.frames; return [m.sheet, Math.min(f1, f0 + Math.floor(p2.act.t / m.time * (f1 - f0 + 1)))]; }   // (a few frames of a sheet)
  if (p2.act && p2.act.m.seq) { const m = p2.act.m; return [m.sheet, m.seq[Math.min(m.seq.length - 1, Math.floor(p2.act.t / m.time * m.seq.length))]]; }
  if (p2.act) { const m = p2.act.m, n = SPR[m.sheet].frames; return [m.sheet, Math.min(n - 1, Math.floor(p2.act.t / m.time * n))]; }
  if (p2.hitT > 0 && C.hit) { const n = SPR[C.hit].frames; return [C.hit, Math.min(n - 1, Math.floor((1 - p2.hitT / P2.HIT_T) * n))]; }
  if (p2.up) return shieldSheet(C, Math.abs(p2.vx), now, p2.upT, p2.blockT);
  if (p2.flipT > 0 && !p2.onGround && C.flipA) { const n = SPR[C.flipA].frames; return [C.flipA, Math.min(n - 1, Math.floor((1 - p2.flipT / P2.FLIP_T) * n))]; }
  if (p2.slideT > 0) return [C.slideA, p2.slideT > 0.45 ? 1 : p2.slideT > 0.12 ? 3 : 4];
  if (!p2.onGround) {
    if (C.sword && p2.sw > 0.5) return C.sword.air;
    if (C.jumpA) { const n = SPR[C.jumpA].frames; return [C.jumpA, Math.max(1, Math.min(n - 2, Math.round((n - 1) / 2 + p2.vy / 1000 * (n / 3))))]; }
    return C.airFrame;
  }
  if (p2.low) {
    if (C.crawlA) return [C.crawlA, Math.abs(p2.vx) > 10 ? frameOf(C.crawlA, now) : 0];
    return C.crouch;
  }
  if (p2.pushing && C.pushA) return [C.pushA, frameOf(C.pushA, now)];
  if (p2.skidT > 0 && C.skidA) { const n = SPR[C.skidA].frames; return [C.skidA, Math.min(n - 1, Math.floor((1 - p2.skidT / (n * 0.07)) * n))]; }
  const sp = Math.abs(p2.vx), sw = C.sword ? swordSheet(p2, sp, now) : null; if (sw) return sw;
  if (sp > (C.sprint ? C.run + 40 : 1e9) && C.sprintA) return [C.sprintA, frameOf(C.sprintA, now)];
  if (sp > (C.walk + C.run) / 2) return [C.runA, frameOf(C.runA, now)];
  if (sp > 15) return [C.walkA, frameOf(C.walkA, now * Math.max(0.6, sp / C.walk))];
  return [C.idle, frameOf(C.idle, now)];
}
function drawP2(camX) {
  if (!p2.on || WORLD !== 9 || p2.hide) return;
  const [nm, i] = p2Sheet(); if (!SPR[nm]) return;
  const blink = p2.inv > 0 && Math.floor(performance.now() / 80) % 2;
  if (p2.flipT > 0 && !p2.onGround && !p2.act && !P2C().flipA) {   // (a man with no flip clip: his picture in the air, turned over)
    const y0 = p2.y - P2C().h * 0.5; ctx.save(); ctx.translate(Math.round(p2.x - camX), Math.round(y0)); ctx.rotate(-p2.facing * (1 - p2.flipT / P2.FLIP_T) * Math.PI * 2); drawSprite(nm, i, 0, P2C().h * 0.5, p2.facing, 1, blink ? 0.45 : 1); ctx.restore();
  } else if (!p2DrawMove(P2C(), p2.x - camX, blink ? 0.45 : 1)) drawSprite(nm, i, p2.x - camX, p2.y, p2.facing, 1, blink ? 0.45 : 1);
  // a little "2" over his head, so a young player can find himself
  const C = P2C(), hx = p2.x - camX, hy = p2.y - (p2.low ? C.lowH : C.h) - 30;
  ctx.save(); ctx.fillStyle = "rgba(255,215,90,0.92)"; ctx.beginPath(); ctx.moveTo(hx - 9, hy); ctx.lineTo(hx + 9, hy); ctx.lineTo(hx, hy + 10); ctx.closePath(); ctx.fill();
  ctx.font = "bold 15px sans-serif"; ctx.textAlign = "center"; ctx.fillStyle = "#3a2a10"; ctx.fillText("2", hx, hy - 3); ctx.restore();
}
// arrows and javelins in flight (drawStones skips them: s.p2)
function drawP2Shots(camX) {
  for (const s of stones) {
    if (s.p2 !== "arrow" && s.p2 !== "javelin") continue;
    const ang = Math.atan2(s.vy, s.vx), x = s.x - camX;
    ctx.save(); ctx.translate(x, s.y);
    if (s.p2 === "arrow" && ITEM.jonathan_arrow && ITEM.jonathan_arrow.naturalWidth) {
      // Glen's arrow is drawn tilted up about 14 degrees, tip on the right: turned level, then along its flight
      const img = ITEM.jonathan_arrow, w = 92, h = img.naturalHeight * w / img.naturalWidth;
      if (s.vx < 0) { ctx.scale(-1, 1); ctx.rotate(Math.atan2(s.vy, -s.vx) + 0.244); } else ctx.rotate(ang + 0.244);
      ctx.drawImage(img, -w * 0.8, -h / 2, w, h);
    } else if (ITEM.spear && ITEM.spear.naturalWidth) {   // (Part Three) Glen's spear, 12-16: tip to the right in his picture
      ctx.rotate(ang); if (s.vx < 0) ctx.scale(1, -1); const w = 128, h = ITEM.spear.naturalHeight * w / ITEM.spear.naturalWidth; ctx.drawImage(ITEM.spear, 24 - w, -h / 2, w, h);
    } else {   // the javelin: a light shaft and an iron head
      ctx.rotate(ang);
      ctx.strokeStyle = "#3a2410"; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-96, 0); ctx.lineTo(20, 0); ctx.stroke();   // outline, so it reads small
      ctx.strokeStyle = "#a8743e"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-95, 0); ctx.lineTo(20, 0); ctx.stroke();
      ctx.fillStyle = "#3a2410"; ctx.beginPath(); ctx.moveTo(16, -8); ctx.lineTo(44, 0); ctx.lineTo(16, 8); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#c9ccd2"; ctx.beginPath(); ctx.moveTo(18, -6); ctx.lineTo(40, 0); ctx.lineTo(18, 6); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
}

// key P: the one controller plays Player 2, the keyboard plays David (main.js pollInput reads p2Swap)
addEventListener("keydown", e => {
  if (e.code !== "KeyP" || WORLD !== 9 || e.repeat) return;
  p2Swap = !p2Swap;
  toast(p2Swap ? "The controller is Player 2 now. The keyboard plays David. (P to switch back)" : "The controller plays David again.");
});

// ---------------------------------------------------------------------------
// 9-3, the Training Ground: a word at each station (only while there's a Player 2), and the end card
// ---------------------------------------------------------------------------
const P2_STATIONS = LEVEL_NAME !== "9-3" ? [] : [
  [14, "A little tunnel! The armor-bearer can crawl in: hold Down."],
  [36, "Benaiah can push the boulder: walk into it. Under the high ledge, it makes a step."],
  [60, "Dead branches across the nook. Benaiah's smash (Up + B) breaks them."],
  [88, "Animals ahead! Abishai's spear, Jonathan's bow or Asahel's javelins (B) drive them off."],
  [116, "Asahel's running jump carries far."],
  [141, "Jonathan's high shot (Up + B) reaches the gourds."],
].map(([c, say]) => ({ x: c * T, say, done: false }));
const p2End = { x: (setPieces.find(p => p.kind === "p2end") || {}).x, card: null, told: false };
function updateP2Stage(dt) {
  if (LEVEL_NAME !== "9-3") return;
  if (!p2.on && !p2End.told && david.x > 3 * T) { p2End.told = true; toast("Player 2: press a button on the second controller (or the number pad). P hands this controller to Player 2."); }
  if (p2.on) for (const s of P2_STATIONS) if (!s.done && Math.max(david.x, p2.x) > s.x) { s.done = true; toast(s.say); }
  if (p2End.card) p2End.card.t += dt;
  else if (p2End.x && david.x > p2End.x) { p2End.card = { t: 0 }; sfx("stage_clear", undefined, 0.6); }
}
function p2HoldDavid(d, dt) {
  if (!p2End.card) return false;
  d.vx = 0; d.charging = false; d.throwT = -1;
  d.vy = Math.min(TUNE.MAX_FALL, d.vy + TUNE.GRAVITY * dt); collideBody(d, BODY_W, d.h, dt);
  if (d.state !== "idle") setState("idle");
  if (p2End.card.t > 2 && (pressed("a") || pressed2("a"))) location.reload();
  return true;
}
function drawP2Over() {
  const e = p2End.card; if (!e) return;
  const a = Math.min(1, e.t / 1.2);
  ctx.save(); ctx.globalAlpha = a * 0.88; ctx.fillStyle = "#0d0a08"; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = a;
  ctx.textAlign = "center"; ctx.fillStyle = "#f3e6c8";
  ctx.font = "bold 46px Georgia, serif"; ctx.fillText("The Training Ground", W / 2, 230);
  ctx.font = "22px sans-serif"; ctx.fillText("David, Part Two: the Player 2 test. Thanks for playing!", W / 2, 330);
  ctx.font = "20px sans-serif"; ctx.fillStyle = "#cdb98f";
  ctx.fillText(`Olives gathered: ${david.gathered || 0}`, W / 2, 380);
  if (e.t > 2) { ctx.font = "22px sans-serif"; ctx.fillStyle = "#ffd76a"; ctx.fillText("A: play again", W / 2, 520); }
  ctx.restore();
}
