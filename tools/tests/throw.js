// Abishai throws his spear: Up + R high (the jars on the ledge), R straight ahead (a man on the road, a captain's shield)
{
localStorage.clear(); sessionStorage.clear();
const say = m => TEST_ERRORS.push("INFO " + m);
const step = (ks, n = 1) => { for (const k in keys) keys[k] = false; for (const k of ks) keys[k] = true; for (let i = 0; i < n; i++) frame(last + 16.7); };
const X = k => (roomById("road").c0 + k) * T, at = k => { for (const e of tf.foes) e.st = "gone"; moveParty(X(k), GR * T); david.vx = 0; david.inv = 0; david.facing = 1; heroS.act = null; heroS.cool = 0; stones.length = 0; step([], 4); };
const high = () => region.breaks.filter(b => b.room === "road" && b.y < 300);
testRun([{ keys: [], n: 10 },
  { fn() { region.script.length = 0; dialog.t = 0; region.save.taken.length = 0; for (const id of ["tf_court_seen", "tf_court", "crawl"]) regionAdd("taken", id); regionGo(X(8), 1); step([], 80); at(19); step([], 20); say("hint: " + toastText);
    step(["ArrowUp", "KeyB"], 2); step([], 14); }, snap: true },
  { fn() { step([], 11); say("sheet " + heroSheet(david) + ", spears flying " + stones.length); step([], 8); }, snap: true },
  { fn() { const hits = []; for (let k = 15; k <= 29; k++) { for (const b of high()) b.broken = false; at(k); step(["ArrowUp", "KeyB"], 2); step([], 130); if (high().some(b => b.broken)) hits.push(k); } say("jars at 25-27: a high throw from these columns hits one: " + hits.join(" "));
    for (const b of high()) b.broken = false; at(hits[0] || 22); step(["ArrowUp", "KeyB"], 2); for (let i = 0; i < 130 && !high().some(b => b.broken); i++) step([]); step([], 5); }, snap: true },
  { fn() { let up = 0, n = 0; for (let k = 0; k < 12; k++) { region.drops.length = 0; for (const b of high()) b.broken = false; const b = high()[k % 3], o0 = olives.length; smash(b); david.x = X(8); step([], 120); for (const o of [...region.drops, ...olives.slice(o0)]) { n++; if (o.y < 560) up++; } } say("dropped " + n + ", left out of reach " + up); region.drops.length = 0; } },
  { fn() { const r = []; for (let dx = 120; dx <= 1000; dx += 80) { at(40); const e = tfFoe("road", "sy", X(40) + dx, { home: X(40) + dx, post: true, hp: 3 }); e.cool = 99; step(["KeyB"], 2); let h = 0; for (let i = 0; i < 110; i++) { e.x = X(40) + dx; e.st = "come"; step([]); if (e.hp < 3) h = 1; } if (h) r.push(dx); } say("a straight throw hits a man at: " + r.join(" ") + " px"); } },
  { fn() { at(40); const e = tfFoe("road", "am", X(40) + 560, { cap: true, post: true, hp: 8 }); e.cool = 99; let best = 8; for (let dx = 300; dx < 1000; dx += 50) { at(40); tf.foes.push(e); e.st = "come"; e.x = X(40) + dx; e.dir = -1; step(["KeyB"], 2); for (let i = 0; i < 110; i++) { e.x = X(40) + dx; e.st = "come"; step([]); } best = Math.min(best, e.hp); } say("a captain facing it keeps " + best + " of 8"); } },
  { fn() { at(40); step(["KeyB"], 2); step([], 42); const s = stones.find(q => q.p2 === "javelin"); say("straight: " + (s ? (s.x - david.x).toFixed(0) + " px out, " + (GR * T - s.y).toFixed(0) + " up" : "gone")); }, snap: true },
  { fn() { at(40); const e = tfFoe("road", "sy", X(40) + 120, { home: X(40) + 120, post: true, hp: 50 }); e.cool = 99; const t0 = performance.now(); let n = 0, hp = 50; for (let i = 0; i < 180; i++) { e.x = X(40) + 120; e.st = "come"; e.cool = 9; step(i % 8 < 4 ? ["KeyX"] : []); } say("tapping for 3 s lands " + (50 - e.hp)); step([], 30);
    let f = 0; step(["KeyX"], 1); while (heroS.act && f < 99) { step([]); f++; } say("one thrust lasts " + (f / 60).toFixed(2) + " s");
    step(["ArrowDown"], 12); const h = e.hp; step(["ArrowDown", "KeyX"], 1); for (let i = 0; i < 6; i++) { e.x = X(40) + 110; e.st = "come"; step(["ArrowDown"]); } say("low thrust: crouched " + (david.h === LOW_H) + ", " + heroSheet(david)[0] + ", hit " + (h - e.hp)); }, snap: true },
  { fn() { step([], 30); const e = tf.foes.find(q => q.room === "road" && q.hp > 9); e.x = X(40) + 100; e.st = "come"; e.cool = 9; e.hurtT = 0; const h = e.hp; step(["ArrowUp"], 3); step(["ArrowUp", "KeyX"], 1); for (let i = 0; i < 7; i++) { e.x = X(40) + 100; e.st = "come"; step(["ArrowUp"]); } say("high thrust: " + heroSheet(david) + ", hit " + (h - e.hp)); }, snap: true },
  { fn() { const e = tf.foes.find(q => q.room === "road" && q.hp > 9); e.st = "gone"; step(["ArrowDown"], 20); say("crouching still: " + heroSheet(david)); }, snap: true },
  { fn() { at(40); let n = 0, was = 0; for (let i = 0; i < 300; i++) { step(i % 4 < 2 ? ["ArrowUp", "KeyB"] : ["ArrowUp"]); const a = heroS.act && heroS.act.done ? 1 : 0; if (a && !was) n++; was = a; } say("mashing for 5 s throws " + n); step([], 40); step(["KeyX"], 2); step([], 4); say("plain B is still " + heroSheet(david)[0]); } },
]);
}
