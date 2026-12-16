// Part Three: one of David's men as Player 1 (Glen 2026-12-16: "david is king so the trials and tribulations should come
// from his men"). A stage says who with REGION.hero: () => "abishai"; everything about him (sheets, speeds, his thrust) is
// his row in P2_CHARS (player2.js), so a man plays the same as Player 1 or Player 2. main.js updateDavid still does the
// walking, jumping, ledges and getting hurt; the harp, the sling, the roll and the flip are David's, and stay off.
//   B: his weapon.  Hold B, then let go: a hard one (it steps in, and it breaks a guard).  Down: crouch.
const HERO = {
  CHARGE: 0.45,        // s of holding B before the hard thrust is ready
  HARD: { time: 0.5, from: 0.15, to: 0.7, reach: [50, 185], y: [-84, -30], step: 430 },   // (step: px/s he drives forward)
  RUN_ANIM: 1.5,       // a man with no run sheet: his walk, this much faster
  PULL: 3,             // the frame of his thrust he holds while he draws it back
};
const heroS = { act: null, hold: 0, t: 0, who: null };
const heroWho = () => REGION_ON && REGION.hero ? REGION.hero() : null;
const heroOn = () => !!heroWho();
const heroLeaps = () => !!(REGION.heroLeap && REGION.heroLeap());   // the double jump, once he's learned it (GROWTH_PLAN.md)
const heroFlipDone = d => { const C = P2_CHARS[heroWho()]; return !C || !C.flipA || animDone(C.flipA, d.t); };
const heroStill = () => !!heroS.act;
const heroLunge = d => heroS.act && heroS.act.hard && heroS.act.t < heroS.act.m.time * 0.6 ? d.facing * HERO.HARD.step : 0;
function heroSpeeds() {   // his own pace
  const w = heroWho(); if (w === heroS.who) return; heroS.who = w; const C = P2_CHARS[w]; if (!C) return;
  TUNE.WALK_SPEED = C.walk; TUNE.RUN_SPEED = C.run; TUNE.JUMP_SPEED = C.jump; if (C.crawl) TUNE.CRAWL_SPEED = C.crawl;
}
function heroStart(d, m, hard) {
  heroS.act = { m: hard ? { ...HERO.HARD, sheet: P2_CHARS[heroWho()].hardA || m.sheet, frames: P2_CHARS[heroWho()].hardA ? null : m.frames } : m, t: 0, hard }; heroS.hold = 0;
  sfx("sling_throw", d.x, hard ? 0.6 : 0.4, hard ? 0.65 : 0.9);
}
function heroMoves(d, dt) {   // main.js updateDavid, in place of the sling
  heroSpeeds(); const C = P2_CHARS[heroWho()], H_ = heroS; H_.t += dt;
  if (!H_.act && d.h !== LOW_H) {
    if (pressed("b")) heroStart(d, C.act, false);
    else if (held("b")) H_.hold += dt;
    else { if (H_.hold >= HERO.CHARGE) heroStart(d, C.act, true); H_.hold = 0; }
  } else if (d.h === LOW_H) H_.hold = 0;
  const a = H_.act; if (!a) return;
  a.t += dt; const m = a.m, u = a.t / m.time;
  if (u >= m.from && u <= m.to) {
    const k = (u - m.from) / (m.to - m.from), reach = m.reach[0] + (m.reach[1] - m.reach[0]) * Math.min(1, k * 1.6);
    stones.push({ x: d.x + d.facing * reach, y: d.y + m.y[0] + (m.y[1] - m.y[0]) * k, vx: d.facing, vy: 0, life: 0.034, sword: true, p2: "melee", by: "p1", charged: a.hard });
  }
  if (a.t >= m.time) H_.act = null;
}
function heroSheet(d) {   // [sheet, frame]
  const C = P2_CHARS[heroWho()], H_ = heroS, sp = Math.abs(d.vx);
  if (H_.act) { const m = H_.act.m, [f0, f1] = m.frames || [0, SPR[m.sheet].frames - 1]; return [m.sheet, Math.min(f1, f0 + Math.floor(H_.act.t / m.time * (f1 - f0 + 1)))]; }
  if (d.inv > TUNE.HURT_INVINCIBLE * DIFF.inv - 0.45 && C.hit) return [C.hit, 0];
  if (d.state === "flip" && C.flipA) return [C.flipA, Math.min(SPR[C.flipA].frames - 1, Math.floor(d.t * 1000 / SPR[C.flipA].ms))];
  if (!d.onGround) { if (!C.jumpA) return C.airFrame; const n = SPR[C.jumpA].frames; return [C.jumpA, Math.max(1, Math.min(n - 2, Math.round((n - 1) / 2 + d.vy / 1000 * (n / 3))))]; }
  if (d.h === LOW_H && C.crawlA) return [C.crawlA, sp > 10 ? frameOf(C.crawlA, H_.t) : 0];
  if (H_.hold > 0.12 && sp < 40) return [C.act.sheet, C.pull ?? HERO.PULL];
  if (sp > (C.walk + C.run) / 2) return [C.runA, frameOf(C.runA, H_.t * (C.runA === C.walkA ? HERO.RUN_ANIM : 1))];
  if (sp > 15) return [C.walkA, frameOf(C.walkA, H_.t * Math.max(0.6, sp / C.walk))];
  return [C.idle, frameOf(C.idle, d.t + H_.t * 0)];
}
function heroDraw(d, x, y) {   // a stage's drawDavid hook
  if (!heroOn()) return false;
  const [nm, i] = heroSheet(d); if (!SPR[nm]) return false;
  if (heroS.hold > 0.12) {   // drawing back: a light gathers, gold once the hard thrust is ready
    const k = Math.min(1, heroS.hold / HERO.CHARGE), ready = k >= 1, gx = x + d.facing * 40, gy = y - 78, r = 20 + 34 * k;
    const g = ctx.createRadialGradient(gx, gy, 2, gx, gy, r); g.addColorStop(0, ready ? "rgba(255,215,90,0.85)" : "rgba(255,255,255,0.45)"); g.addColorStop(1, "rgba(255,200,80,0)");
    ctx.fillStyle = g; ctx.fillRect(gx - r, gy - r, r * 2, r * 2);
  }
  drawSprite(nm, i, x, y, d.facing); return true;
}
const heroHelp = () => [...(heroLeaps() ? ["Z / Space again in the air: a second jump, over a wall or over a man's head"] : []),   // main.js drawHelpText (H)
  "Arrows: move (hold to run)   Z / Space = A: jump   Down: crouch   Down + A on a ledge: drop down",
  `X = B: ${P2_CHARS[heroWho()].name}'s weapon. Hold it, then let go: a hard thrust that breaks a guard`,
  "V or F = X: call your brother   Up by someone: talk   Shift = Select: the map, the card and the Journal",
  "Player 2 (Joab): a second controller, or the number pad (8 4 5 6 move, 0 = A, . = B, 2 = X)",
  "M: set up a controller   H: hide this",
];
