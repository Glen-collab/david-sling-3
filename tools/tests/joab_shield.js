// Joab (Player 2): his jump and backflip, and his shield: not before it's earned; stops blows from the front only; a late raise
// throws a man off balance; B lowers it; and the scene that gives it, with a second player and without
{
localStorage.clear(); sessionStorage.clear();
const say = m => TEST_ERRORS.push("INFO " + m);
const step = (ks, n = 1) => { for (const k in keys) keys[k] = false; for (const k of ks) keys[k] = true; for (let i = 0; i < n; i++) frame(last + 16.7); };
const X = k => (roomById("road").c0 + k) * T, sh = () => p2Sheet().join(",");
const foe = (dx, o = {}) => { for (const e of tf.foes) e.st = "gone"; step([], 3); moveParty(X(80), GR * T); david.inv = 0; Object.assign(p2, { x: X(92), y: GR * T, vx: 0, inv: 0, hitT: 0, facing: 1, act: null, blockT: 0 }); step([], 5);
  const e = tfFoe("road", "sy", X(92) + dx, Object.assign({ home: X(92) + dx, post: true, hp: 8 }, o)); e.dir = dx > 0 ? -1 : 1; e.cool = 9; return e; };
const blow = (e, before) => { e.st = "wind"; e.t = 0; e.atk = p2; const land = TF.WIND * tfDiff().tell + 0.1; let t = 0;
  for (; t < 2 && !(e.lunged && e.st === "lunge"); t += 0.0167) { if (e.st === "stagger") break; step(before && t > land - before ? ["Numpad1"] : []); } return `hit ${p2.hitT > 0}, he is ${e.st}, up ${p2.up}`; };
const quiet = (ks, n = 1) => { for (let i = 0; i < n; i++) { tf.foes.length = 0; step(ks); } };   // (no foe about: his sword on his belt)
const flags = ids => { tf.on = false; tf.part = -1;   // (a save left by the last test can start this one mid-battle)
  region.script.length = 0; region.wait = 0; dialog.t = 0; region.save.taken.length = 0; for (const id of ids) regionAdd("taken", id); };
const scene = two => { flags(["tf_court_seen", "tf_court", "tf_road", "tf_vow", "tf_p1", "tf_p2", "crawl", "tf_leap"]); tf.part = -1; tf.on = false; if (two) p2Join(true); else p2Leave(); regionGo(tfMid(), 1); step([], 120);
  for (const f of ["am", "sy"]) { tf.sent[f] = 99; } for (const e of tf.foes) e.st = "gone"; const said = []; for (let i = 0; i < 1500 && tf.part < 3; i++) { if (dialog.t > 0) { if (said[said.length - 1] !== dialog.who) said.push(dialog.who); step(["KeyZ"]); } step([]); for (const e of tf.foes) if (tf.part < 3) e.st = "gone"; } return said.join(", ") + "; part " + (tf.part + 1) + ", on " + tf.on; };
testRun([{ keys: [], n: 10 },
  { fn() { flags(["tf_court_seen", "tf_court", "crawl", "tf_leap", "tf_road", "tf_vow"]); regionGo(X(80), 1); step([], 80); p2Join(true); foe(900); step(["Numpad1"], 10); say("before it's earned: " + p2.up); quiet([], 170);
    quiet(["Numpad0"], 10); say("up: " + sh()); }, snap: true },
  { fn() { quiet(["Numpad0"], 12); quiet([]); quiet(["Numpad0"], 15); say("second jump: " + sh()); }, snap: true },
  { fn() { const seen = new Set(); for (let i = 0; i < 80 && !p2.onGround; i++) { quiet(["Numpad0"]); seen.add(sh()); } say("then " + [...seen].join(" ")); quiet([], 3); say("landed: " + sh()); } },
  { fn() { quiet([], 20); quiet(["Numpad6"], 22); say("walking: " + sh()); }, snap: true },
  { fn() { regionAdd("taken", "tf_p3"); step([], 60); const e = foe(105); say("blow on it: " + blow(e, 0.6)); step(["Numpad1"], 5); say("on " + sh()); }, snap: true },
  { fn() { const e = foe(105); say("just in time: " + blow(e, 0.15)); } },
  { fn() { const e = foe(105, { cap: true }), x = p2.x; say("a captain's: " + blow(e, 0.6)); step(["Numpad1"], 25); say("shoved back " + (x - p2.x).toFixed(0) + " px"); } },
  { fn() { const e = foe(-105); say("from behind: " + blow(e, 0.6)); } },
  { fn() { const e = foe(105); say("no shield: " + blow(e, 0)); } },
  { fn() { foe(900); step(["Numpad1", "Numpad6"], 20); say("walking behind it " + p2.vx.toFixed(0) + " on " + sh()); }, snap: true },
  { fn() { step(["Numpad1", "Numpad6"], 45); say("running " + p2.vx.toFixed(0) + " on " + sh()); }, snap: true },
  { fn() { step([], 20); step(["Numpad1"], 30); say("held: " + sh()); step(["Numpad1", "NumpadDecimal"], 4); say("B: up " + p2.up + ", " + sh()); step(["Numpad1"], 50); step(["Numpad1", "Numpad0"], 8); say("jump: up " + p2.up + ", in the air " + !p2.onGround); } },
  { fn() { say("the scene, two players: " + scene(true)); say("and alone: " + scene(false)); } },
]);
}
