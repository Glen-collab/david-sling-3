// Part Three: one of David's men as Player 1 (Glen 2026-12-16: "david is king so the trials and tribulations should come
// from his men"). A stage says who with REGION.hero: () => "abishai"; everything about him (sheets, speeds, his thrust) is
// his row in P2_CHARS (player2.js), so a man plays the same as Player 1 or Player 2. main.js updateDavid still does the
// walking, jumping, ledges and getting hurt; the harp, the sling, the roll and the flip are David's, and stay off.
//   B: his weapon.  Hold B, then let go: a hard one (it steps in, and it breaks a guard).  Down: crouch.
//   Down + B: a low thrust.  Up + B: a high one.  R: he throws his spear straight ahead (P2_CHARS throwA); Up + R: high.
//   King David (P2_CHARS sling): B his sling, as in Parts One and Two (held: he whirls it, and at full power it breaks a guard; Up: high;
//   Down in the air: low), X his sword, L his harp.
//   Y, held: his shield, once he's earned it (REGION.heroShield).
const HERO = {
  CHARGE: 0.35,        // s of holding B before the hard thrust is ready
  HARD: { time: 0.34, from: 0.15, to: 0.7, reach: [50, 185], y: [-84, -30], step: 620 },   // (step: px/s he drives forward)
  RUN_ANIM: 1.5,       // a man with no run sheet: his walk, this much faster
  // the shield: how fast he goes behind it; PARRY: raised this short a time before the blow lands, it throws the man off balance;
  //  BLOCK: how long a blow on it holds him; PUSH / CAP_PUSH: how hard it shoves him back, px/s (a captain's)
  SHIELD: { WALK: 170, RUN: 330, PARRY: 0.28, BLOCK: 0.3, PUSH: 130, CAP_PUSH: 420 },
  THROW: { HIGH: 1.1, FLAT: 0.04, SPEED: 1000, GRAV: 0.75, FLAT_GRAV: 0.28, COOL: 0.6 },   // the angles (radians over level), px/s, how fast it drops, and s before he can throw again
  HURT_T: 0.9,         // s of his hurt clip: knocked back, then getting his feet under him (he can move before it's over)
  PULL: 3,             // the frame of his thrust he holds while he draws it back
};
const heroS = { act: null, hold: 0, t: 0, who: null, up: false, upT: 0, blockT: 0, cool: 0, again: false, sl: null, harpT: 0 };   // (sl: whirling his sling, for sl.t s)   // (up: his shield's raised, for upT s; blockT: a blow just landed on it)
const heroWho = () => REGION_ON && REGION.hero ? REGION.hero() : null;
const heroOn = () => !!heroWho();
const heroLeaps = () => !!(REGION.heroLeap && REGION.heroLeap());   // the double jump, once he's learned it (GROWTH_PLAN.md)
const heroFlipDone = d => { const C = P2_CHARS[heroWho()]; return !C || !C.flipA || animDone(C.flipA, d.t); };
const heroShield = () => !!(REGION.heroShield && REGION.heroShield()) && !!P2_CHARS[heroWho()].shield;   // he has one
const heroSpeed = (d, dir, target) => heroS.blockT > 0 ? d.vx * 0.9 : heroS.up ? dir * Math.min(Math.abs(target), d.holdDirT > TUNE.RUN_DELAY ? HERO.SHIELD.RUN : HERO.SHIELD.WALK) : target;
// a blow from fromX: true if his shield took it. "parry": he raised it just in time
function heroBlock(d, fromX, cap) {
  const H_ = heroS; if (!heroOn() || !H_.up || (fromX - d.x) * d.facing <= 0) return false;
  const parry = H_.upT < HERO.SHIELD.PARRY; H_.blockT = HERO.SHIELD.BLOCK; d.vx = -d.facing * (parry ? 0 : cap ? HERO.SHIELD.CAP_PUSH : HERO.SHIELD.PUSH);
  shieldRing(d, parry); return parry ? "parry" : true;
}
function shieldRing(d, parry) {   // a blow rings on a shield (Player 2's too)
  sfx("stone_hit", d.x, parry ? 0.7 : 0.5, parry ? 1.9 : 1.4);
  for (let k = 0; k < (parry ? 16 : 7); k++) bits.push({ x: d.x + d.facing * 44, y: d.y - 74, vx: d.facing * Math.random() * 320, vy: (Math.random() - 0.7) * 340, life: 0.35, color: parry ? "#ffe27a" : "#fff0b0" });
}
function shieldSheet(C, sp, t, upT, blockT) {   // [sheet, frame] behind it: either player
  const S_ = C.shield; if (blockT > 0) return [S_.hit, Math.min(SPR[S_.hit].frames - 1, Math.floor((1 - blockT / HERO.SHIELD.BLOCK) * SPR[S_.hit].frames))];
  if (sp > (HERO.SHIELD.WALK + HERO.SHIELD.RUN) / 2) return [S_.run, frameOf(S_.run, t)];
  if (sp > 15) return [S_.walk, frameOf(S_.walk, t)];
  return [S_.up, Math.min(SPR[S_.up].frames - 1, Math.floor(upT * 1000 / SPR[S_.up].ms))];
}
const heroStill = () => (!!heroS.act && !heroS.act.m.move) || david.harp;
const heroDrop = () => { heroS.act = null; heroS.hold = 0; heroS.sl = null; heroS.up = false; };   // a scene, or a blow: he lowers whatever he's doing
const heroLunge = d => heroS.act && heroS.act.hard && heroS.act.t < heroS.act.m.time * 0.6 ? d.facing * HERO.HARD.step : 0;
function heroSpeeds() {   // his own pace
  const w = heroWho(); if (w === heroS.who) return; heroS.who = w; const C = P2_CHARS[w]; if (!C) return;
  TUNE.WALK_SPEED = C.walk; TUNE.RUN_SPEED = C.run; TUNE.JUMP_SPEED = C.jump; if (C.crawl) TUNE.CRAWL_SPEED = C.crawl;
}
// King David's sling: main.js's throw (its speeds, its aim), on the hero's sheets
function heroSling(d, dt, C) {
  const H_ = heroS, S_ = C.sling, high = d.h !== LOW_H;
  if (d.inv > 0 && TUNE.HURT_INVINCIBLE * DIFF.inv - d.inv < 0.1) H_.sl = null;   // (just hurt: it drops)
  if (!H_.sl && !H_.act && high && (pressed("b") || H_.again)) { H_.sl = { t: 0 }; H_.again = false; }
  else if (H_.act && H_.act.m.stone && pressed("b")) H_.again = true;
  if (!H_.sl) return;
  H_.sl.t += dt; if (held("b")) return;
  const run = !d.onGround || Math.abs(d.vx) > TUNE.RUN_THROW_SPEED;
  H_.act = { m: run ? S_.runThrow : S_.throwA, t: 0, full: H_.sl.t >= TUNE.CHARGE_TIME }; H_.sl = null;
}
function heroStone(d, a) {   // it leaves his hand
  const up = held("up"), side = held("left") || held("right"), down = held("down") && !d.onGround, over = up && !side;
  const ang = up ? (over ? -Math.PI / 2 + 0.04 : -Math.PI / 4) : down ? Math.PI / 4 : -0.12, sp = a.full ? TUNE.STONE_SPEED_CHARGED : TUNE.STONE_SPEED;
  const st = { x: d.x + d.facing * (over ? 6 : 34), y: d.y - (over ? 118 : 92), vx: Math.cos(ang) * sp * d.facing + d.vx * (over ? 0 : 0.3), vy: Math.sin(ang) * sp, charged: a.full, life: 2.5, king: true, px: d.x, by: "p1" };
  const tg = up && ((REGION.slingAim && REGION.slingAim(st.x, st.y)) || sxSlingAim(st.x, st.y));   // (fruit or a knot overhead: straight at it)
  if (tg) { const dx = tg[0] - st.x, dy = tg[1] - st.y, l = Math.hypot(dx, dy) || 1; st.vx = dx / l * sp; st.vy = dy / l * sp; st.grav = 0.1; }
  stones.push(st); sfx("sling_throw", undefined, a.full ? 0.95 : 0.8, 0.95 + Math.random() * 0.1);
}
function heroHarp(d, dt, C) {   // L: he sits and plays (main.js's harp music follows d.harp and its state); any other button, and he's up. True while he plays
  const go = ["left", "right", "up", "down", "a", "b", "x", "l"].some(pressed);
  if (d.harp && (go || d.state !== "harp" || !d.onGround || d.deadT > 0)) { d.harp = d.harpAuto = false; if (d.state === "harp") setState("idle"); return false; }
  if (!d.harp && pressed("l") && d.onGround && d.h !== LOW_H && !heroS.act && !heroS.sl && Math.abs(d.vx) < 30) { d.harp = d.harpAuto = true; heroS.harpT = 0; setState("harp"); }   // (harpAuto: main.js leaves putting it away to this)
  if (d.harp) heroS.harpT += dt; return d.harp;
}
function heroStart(d, m, hard) {
  heroS.act = { m: hard ? { ...HERO.HARD, sheet: P2_CHARS[heroWho()].hardA || m.sheet, frames: P2_CHARS[heroWho()].hardA ? null : m.frames } : m, t: 0, hard }; heroS.hold = 0; heroS.again = false;
  sfx("sling_throw", d.x, hard ? 0.6 : 0.4, hard ? 0.65 : 0.9);
}
function heroMoves(d, dt) {   // main.js updateDavid, in place of the sling
  heroSpeeds(); const C = P2_CHARS[heroWho()], H_ = heroS; H_.t += dt; H_.blockT = Math.max(0, H_.blockT - dt); if (C.calm) return;   // (calm: no weapons, city.js)
  H_.cool -= dt;
  const up = heroShield() && held("y") && !H_.act && !held("b") && d.onGround && d.h !== LOW_H && d.deadT <= 0;   // (B lowers it: he can't thrust from behind it)
  if (up) { H_.upT = H_.up ? H_.upT + dt : 0; if (!H_.up) sfx("sling_throw", d.x, 0.25, 0.7); } H_.up = up;
  if (C.harpA && heroHarp(d, dt, C)) return;
  if (C.sling) heroSling(d, dt, C);
  const B = C.sling ? "x" : "b";   // (his blade's button)
  if (H_.sl) { H_.hold = 0; return; }
  if (!H_.act && d.h !== LOW_H) {
    if (C.throwA && pressed("r")) {
      if (H_.cool <= 0) { const T_ = HERO.THROW; H_.act = { m: C.throwA, t: 0, high: held("up") }; H_.hold = 0; H_.cool = C.throwA.time + T_.COOL; }
    } else if (pressed(B) || (H_.again && !C.sling)) heroStart(d, held("up") && C.actUp ? C.actUp : C.act, false);
    else if (held(B)) H_.hold += dt;
    else { if (H_.hold >= HERO.CHARGE) heroStart(d, C.act, true); H_.hold = 0; }
  } else if (d.h === LOW_H) { H_.hold = 0; if (!H_.act && C.lowAct && (pressed(B) || H_.again)) heroStart(d, C.lowAct, false); }
  else if (H_.act && !C.sling && pressed(B)) H_.again = true;   // (pressed before the last one's back: the next goes straight after it)
  const a = H_.act; if (!a) return;
  a.t += dt; const m = a.m, u = a.t / m.time;
  if (m.stone) { if (!a.done && u >= m.at) { a.done = true; heroStone(d, a); } }
  else if (m === C.throwA) {
    if (!a.done && u >= m.at) { const T_ = HERO.THROW; a.done = true; sfx("sling_throw", d.x, 0.6, 0.7);
      const ang = a.high ? T_.HIGH : T_.FLAT;
      stones.push({ x: d.x + d.facing * 34, y: d.y - (a.high ? 102 : 88), vx: Math.cos(ang) * T_.SPEED * d.facing, vy: -Math.sin(ang) * T_.SPEED, life: 2, p2: "javelin", by: "p1", grav: a.high ? T_.GRAV : T_.FLAT_GRAV }); }
  } else if (u >= m.from && u <= m.to) {
    const k = (u - m.from) / (m.to - m.from), reach = m.reach[0] + (m.reach[1] - m.reach[0]) * Math.min(1, k * 1.6);
    stones.push({ x: d.x + d.facing * reach, y: d.y + m.y[0] + (m.y[1] - m.y[0]) * k, vx: d.facing, vy: 0, life: 0.034, sword: true, p2: "melee", by: "p1", charged: a.hard });
  }
  if (a.t >= m.time) H_.act = null;
}
function heroSheet(d) {   // [sheet, frame]
  const C = P2_CHARS[heroWho()], H_ = heroS, sp = Math.abs(d.vx);
  if (d.harp && C.harpA) { const n = SPR[C.harpOut].frames, i = Math.floor(H_.harpT * 1000 / SPR[C.harpOut].ms); return i < n ? [C.harpOut, i] : [C.harpA, frameOf(C.harpA, H_.harpT)]; }
  if (H_.sl) { const S_ = C.sling, t = H_.sl.t; return !d.onGround ? [S_.run, frameOf(S_.run, t)] : sp > 15 ? [S_.run, frameOf(S_.run, t * Math.max(0.6, Math.min(1, sp / C.run)))] : [S_.whirl, frameOf(S_.whirl, t)]; }
  if (H_.act && H_.act.m.seq) { const m = H_.act.m; return [m.sheet, m.seq[Math.min(m.seq.length - 1, Math.floor(H_.act.t / m.time * m.seq.length))]]; }
  if (H_.act) { const m = H_.act.m, [f0, f1] = m.frames || [0, SPR[m.sheet].frames - 1]; return [m.sheet, Math.min(f1, f0 + Math.floor(H_.act.t / m.time * (f1 - f0 + 1)))]; }
  if (C.hit) {   // knocked back; a man with a longer clip gets his feet under him again, unless he's already off and running
    const n = SPR[C.hit].frames, u = TUNE.HURT_INVINCIBLE * DIFF.inv - d.inv;
    if (d.inv > 0 && u >= 0 && (u < 0.45 || (n > 1 && u < HERO.HURT_T && sp < 40 && d.onGround && !H_.up && H_.hold <= 0))) return [C.hit, Math.min(n - 1, Math.floor(u / HERO.HURT_T * n))];
  }
  if (H_.up && C.shield) return shieldSheet(C, sp, H_.t, H_.upT, H_.blockT);
  if (d.state === "flip" && C.flipA) return [C.flipA, Math.min(SPR[C.flipA].frames - 1, Math.floor(d.t * 1000 / SPR[C.flipA].ms))];
  if (!d.onGround) { if (!C.jumpA) return C.airFrame; const n = SPR[C.jumpA].frames; return [C.jumpA, Math.max(1, Math.min(n - 2, Math.round((n - 1) / 2 + d.vy / 1000 * (n / 3))))]; }
  if (d.h === LOW_H && !C.crawlA && C.crouch) return C.crouch;
  if (d.h === LOW_H && C.crouchA && sp <= 10) return C.crouchA;
  if (d.h === LOW_H && C.crawlA) return [C.crawlA, sp > 10 ? frameOf(C.crawlA, H_.t) : 0];
  if (H_.hold > 0.12 && sp < 40) return [C.act.sheet, C.pull ?? HERO.PULL];
  if (sp > (C.walk + C.run) / 2) return [C.runA, frameOf(C.runA, H_.t * (C.runA === C.walkA ? HERO.RUN_ANIM : 1))];
  if (sp > 15) return [C.walkA, frameOf(C.walkA, H_.t * Math.max(0.6, sp / C.walk))];
  return [C.idle, frameOf(C.idle, d.t + H_.t * 0)];
}
function heroDraw(d, x, y) {   // a stage's drawDavid hook
  if (!heroOn()) return false;
  if (region.climb && drawRegionClimb(d, x, y)) return true;   // (on a wall: region.js)
  const [nm, i] = heroSheet(d); if (!SPR[nm]) return false;
  const pull = heroS.sl ? heroS.sl.t : heroS.hold;
  if (pull > 0.12) {   // drawing back: a light gathers, gold once the hard thrust is ready
    const k = Math.min(1, pull / (heroS.sl ? TUNE.CHARGE_TIME : HERO.CHARGE)), ready = k >= 1, gx = x + d.facing * (heroS.sl ? 12 : 40), gy = y - (heroS.sl ? 134 : 78), r = 20 + 34 * k;
    const g = ctx.createRadialGradient(gx, gy, 2, gx, gy, r); g.addColorStop(0, ready ? "rgba(255,215,90,0.85)" : "rgba(255,255,255,0.45)"); g.addColorStop(1, "rgba(255,200,80,0)");
    ctx.fillStyle = g; ctx.fillRect(gx - r, gy - r, r * 2, r * 2);
  }
  drawSprite(nm, i, x, y, d.facing); return true;
}
const heroHelp = () => P2_CHARS[heroWho()].calm ? ["Arrows: move (hold to run)   Z / Space = A: jump   Up by someone: talk   Up at an alley: turn down it", "M: set up a controller   H: hide this"] : [...(heroLeaps() ? ["Z / Space again in the air: a second jump, over a wall or over a man's head"] : []),   // main.js drawHelpText (H)
  "Arrows: move (hold to run)   Z / Space = A: jump   Down: crouch   Down + A on a ledge: drop down",
  ...(P2_CHARS[heroWho()].throwA ? ["B = R: throw the spear straight ahead. Up held too: high"] : []),
  ...(P2_CHARS[heroWho()].sling ? ["X = B: the sling. Hold it to whirl, then let go: full power. Up: high   V or F = X: the sword   Q = L: the harp"] : [`X = B: ${P2_CHARS[heroWho()].name}'s weapon. Hold it, then let go: a hard thrust that breaks a guard. Down or Up held: low or high`]),
  ...(heroShield() ? ["G = Y, held: raise the shield. It stops a blow from the front. Raise it just in time and he's thrown off balance"] : []),
  `${P2_CHARS[heroWho()].sling ? "Up + V" : "V or F = X"}: call your brother   Up by someone: talk   Shift = Select: the map, the card and the Journal`,
  "Player 2 (Joab): a second controller, or the number pad (8 4 5 6 move, 0 = A, . = B, 1 = Y, 3 = X)",
  "M: set up a controller   H: hide this",
];
