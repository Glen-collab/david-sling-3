// Joab's sword: on his belt, drawn near a foe, the slash lands, hurt, put away after; and the Joab the game plays, in the battle and after
{
localStorage.clear(); sessionStorage.clear();
const say = m => TEST_ERRORS.push("INFO " + m);
const step = (ks, n = 1) => { for (const k in keys) keys[k] = false; for (const k of ks) keys[k] = true; for (let i = 0; i < n; i++) frame(last + 16.7); };
const X = k => (roomById("road").c0 + k) * T, sh = () => p2Sheet().join(",");
testRun([{ keys: [], n: 10 },
  { fn() { region.script.length = 0; dialog.t = 0; region.save.taken.length = 0; for (const id of ["tf_court_seen", "tf_court", "crawl", "tf_leap", "tf_road", "tf_vow"]) regionAdd("taken", id); regionGo(X(92), 1); step([], 80); for (const e of tf.foes) e.st = "gone"; p2Join(true); p2.x = david.x + 130; p2.y = GR * T; p2.facing = 1; david.inv = 9; step([], 20); say("quiet: " + sh()); }, snap: true },
  { fn() { step(["Numpad6"], 40); say("running, quiet: " + sh()); p2.x = X(96); step([], 30); window.E_ = tfFoe("road", "sy", p2.x + 300, { home: p2.x + 300, post: true, hp: 4 }); E_.cool = 99; step([], 8); say("a foe near: " + sh()); }, snap: true },
  { fn() { step([], 30); say("drawn: " + sh()); step(["Numpad6"], 12); say("walking: " + sh()); step(["Numpad6"], 8); step([], 10); E_.x = p2.x + 95; E_.st = "come"; p2.facing = 1; const h = E_.hp; step(["NumpadDecimal"], 1); step([], 15); say("slash: " + sh() + ", foe " + h + " -> " + E_.hp); }, snap: true },
  { fn() { step([], 40); E_.x = p2.x + 100; E_.dir = -1; E_.st = "lunge"; E_.t = 0; E_.lunged = false; E_.atk = p2; step([], 22); say("hurt: " + sh()); }, snap: true },
  { fn() { step([], 60); E_.st = "gone"; step([], 85); say("foe gone: " + sh()); }, snap: true },
  { fn() { step([], 70); say("after: " + sh()); p2Leave(); regionGo(tfMid(), 1); step([], 90); say("battle " + tf.on + ", Joab's sword " + tf.joab.sw); let best = 0; for (let i = 0; i < 900 && !(tf.joab.act > 0 && tf.joab.act < 0.22); i++) { moveParty(tf.joab.x + 150, GR * T); david.inv = 9; step([]); } say("Joab strikes: " + tf.joab.act.toFixed(2)); }, snap: true },
]);
}
