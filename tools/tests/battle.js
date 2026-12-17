// a bot plays the battle (?bot=good | human | proud | gate | idle | two): how each part goes, how long, and what the two lines do
{
if (region.save.taken.length && !sessionStorage.getItem("fresh")) { localStorage.clear(); sessionStorage.clear(); sessionStorage.setItem("fresh", "1"); region.save.taken.length = 0; location.reload(); throw new Error("loading again with no save"); }   // (a battle won in the last run was still under way in this one)
localStorage.clear(); sessionStorage.clear();
{ const d = new URLSearchParams(location.search).get("diff");   // &diff=easy | hard (read as the game loads, so: set it, and load again)
  if (d && DIFF !== DIFFICULTY[d]) { localStorage.setItem(slotKey("david3Difficulty"), d); location.reload(); throw new Error("loading again for " + d); }
  TEST_ERRORS.push("INFO a spear takes " + tfDiff().hit + " of " + david.maxHearts + ", lives " + DIFF.lives); }
const BOT = new URLSearchParams(location.search).get("bot") || "good", MAXT = +(new URLSearchParams(location.search).get("max") || 420);
const say = m => TEST_ERRORS.push("INFO " + m);
if (new URLSearchParams(location.search).has("noauto")) TF.AUTO = -1;   // (Joab never comes unasked)
let clock = 0;
const step = (ks, n = 1) => { for (const k in keys) keys[k] = false; for (const k of ks) keys[k] = true; for (let i = 0; i < n; i++) { frame(last + 33.4); clock += 1 / 30; } };
// walk into a fight, strike at what's near, hard thrusts at a guard
const SLOW = BOT === "human" || BOT === "two" || BOT === "proud", HELPS = BOT !== "gate", CALLS = BOT === "good" || BOT === "human";   // (human: a thrust every 0.8 s, and late to the "!"; proud: the same, and never calls)
const KING = P2_CHARS[TF_HERO].sling, SLING = KING && new URLSearchParams(location.search).has("sling"), HIT = KING && !SLING ? "KeyV" : "KeyX", HOLD = SLING ? 20 : 17;   // (?hero=king: his sword; &sling: his sling, whirled to full power at a captain)
let bT = 0, hurt = 0, lastH = 40;
function fight(f, d, side) {
  let e = null; for (const q of tf.foes) if (q.room === region.room.id && q.f === f && tfUp(q) && (!e || Math.abs(q.x - d.x) < Math.abs(e.x - d.x))) e = q;
  const w = tf.foes.find(q => q.atk === d && q.st === "wind" && q.t > (SLOW ? 0.4 : 0.2) && Math.abs(q.x - d.x) < 175);   // (the "!": step back, unless one more thrust stops him)
  if (w && BOT !== "idle" && (w.cap || w.hp > 1)) return [w.x > d.x ? "ArrowLeft" : "ArrowRight"];
  const want = e && Math.abs(e.x - tfLineX(f)) < 420 ? e.x - side * 115 : tfLineX(f) - side * 20, dx = want - d.x, ks = [];
  if (Math.abs(dx) > 26) ks.push(dx > 0 ? "ArrowRight" : "ArrowLeft");
  else if (e) { const dir = Math.sign(e.x - d.x); if (d.facing !== dir) ks.push(dir > 0 ? "ArrowRight" : "ArrowLeft");
    else { bT++; if (e.cap) { if (bT % (SLOW ? 36 : 22) < HOLD) ks.push(HIT); } else if (SLOW ? bT % 24 < 3 : bT % 8 < 3) ks.push(HIT); } }
  return ks;
}
const good = () => { const P = TF.PARTS[tf.part], sy = tf.foes.some(e => e.f === "sy" && tfUp(e)), am = tf.foes.some(e => e.f === "am" && tfUp(e));
  if (P && P.last) return fight("sy", david, -1);
  if (HELPS && sy && tf.line.sy < (tfAt(david, "sy") ? 70 : 42) && tf.line.am > 25) return fight("sy", david, -1);
  const ks = fight("am", david, 1); if (CALLS && tf.line.am < 48 && tf.callT <= 0) { if (P2_CHARS[TF_HERO].sling) return ["ArrowUp", "KeyV"]; ks.push("KeyV"); } return ks; };
// Player 2, Joab: the same man on the number pad, at the field; over to the gate when Abishai's line is the lower
const NP = { ArrowLeft: "Numpad4", ArrowRight: "Numpad6", KeyX: "NumpadDecimal" };
const joabBot = () => { const keep = bT; bT = joabBot.t = (joabBot.t || 0) + 1; const go = tf.line.am < 40 && tf.line.sy > 45, f = go ? "am" : "sy"; const k = fight(f, p2, tfSide(f)).map(q => NP[q]); bT = keep; return k; };
testRun([{ keys: [], n: 10 }, { fn() {
  region.save.taken.length = 0;   // (the save was read before this ran)
  for (const id of ["tf_court_seen", "tf_court", "tf_road", "crawl"]) regionAdd("taken", id);
  regionGo(tfMid(), 1); step([], 40);
  if (BOT === "two") { p2Join(true); step([], 5); }
  let part = -2, t0 = 0, n = 0, low = { am: 99, sy: 99 }, losses = 0, over = 0;
  while (clock < MAXT && !tfHas("tf_end")) {
    if (dialog.t > 0) { step(["KeyZ"]); step([]); continue; }
    if (tf.part !== part) { if (part >= 0) say(`part ${part + 1} took ${(clock - t0).toFixed(0)}s  lowest gate ${low.am.toFixed(0)} field ${low.sy.toFixed(0)}  hurt ${hurt} falls ${tf.falls || 0}`); part = tf.part; t0 = clock; low = { am: 99, sy: 99 }; hurt = 0; }
    if (tf.over && !over) { losses++; say(`  a line broke in part ${part + 1} at ${(clock - t0).toFixed(0)}s (gate ${tf.line.am.toFixed(0)}, field ${tf.line.sy.toFixed(0)})`); } over = tf.over;
    if (tf.on) for (const f of ["am", "sy"]) low[f] = Math.min(low[f], tf.line[f]);
    if (david.hearts < lastH) hurt += lastH - david.hearts; lastH = david.hearts;
    step(!tf.on ? [] : BOT === "idle" ? [] : BOT === "two" ? [...fight(TF.PARTS[tf.part].last && tf.line.am > 45 ? "sy" : "am", david, TF.PARTS[tf.part].last && tf.line.am > 45 ? -1 : 1), ...joabBot()] : good());
    if (losses + (tf.falls || 0) > 5) break;
  }
  if (!tfHas("tf_end")) say(`  stuck? on ${tf.on} sent ${JSON.stringify(tf.sent)} out ${JSON.stringify(tf.out)} script ${region.script.length} wait ${region.wait} trans ${!!region.trans} dlg ${dialog.t} david ${((david.x - tfMid()) / T).toFixed(0)} hp ${david.hearts} foes ${tf.foes.map(e => e.f + (e.cap ? "C" : "") + ":" + e.st + ":" + e.hp + "@" + ((e.x - tfMid()) / T).toFixed(0)).join(" ")} lines ${JSON.stringify(tf.line)}`);
  say(`bot ${BOT}: ${tfHas("tf_end") ? "WON" : "not finished"} at ${clock.toFixed(0)}s, part ${tf.part + 1}, lines broken ${losses}, falls ${tf.falls || 0}, called ${tfHas("tf_called")}, helped ${tfHas("tf_helped")}`);
}, snap: true }]);
}
