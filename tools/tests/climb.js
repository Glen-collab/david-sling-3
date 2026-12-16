// Joab (Player 2) climbs the broken wall and pulls himself over its top, both faces; Abishai can't climb it
{
localStorage.clear(); sessionStorage.clear();
const say = m => TEST_ERRORS.push("INFO " + m);
const step = (ks, n = 1) => { for (const k in keys) keys[k] = false; for (const k of ks) keys[k] = true; for (let i = 0; i < n; i++) frame(last + 16.7); };
const X = k => (roomById("road").c0 + k) * T, where = () => ((p2.x / T) - roomById("road").c0).toFixed(1) + " up " + (GR * T - p2.y).toFixed(0);
testRun([{ keys: [], n: 10 },
  { fn() { region.script.length = 0; dialog.t = 0; region.save.taken.length = 0; for (const id of ["tf_court_seen", "tf_court", "crawl", "tf_leap", "tf_road"]) regionAdd("taken", id); regionGo(X(66), 1); step([], 80); for (const e of tf.foes) e.st = "gone"; p2Join(true); p2.x = X(68.6); p2.y = GR * T; p2.facing = 1; step([], 30); step([], 150); say("hint: " + toastText); const seen = []; for (let i = 0; i < 1; i++) seen.push(tf.told.climb); say("told " + seen);
    step(["ArrowUp"], 10); moveParty(X(69), GR * T); step(["ArrowUp"], 20); say("Abishai climbing: " + !!region.climb); moveParty(X(66), GR * T); p2.x = X(68.6); p2.y = GR * T; p2.inv = 0;
    step(["Numpad8"], 12); say("climbing " + !!p2.wall + ", at " + where()); }, snap: true },
  { fn() { for (let i = 0; i < 80 && !(p2.wall && p2.wall.over); i++) step(["Numpad8"]); step(["Numpad8"], 2); say("pulling over, at " + where()); }, snap: true },
  { fn() { step([], 20); }, snap: true }, { fn() { step([], 14); }, snap: true },
  { fn() { for (let i = 0; i < 80 && p2.wall; i++) step([]); step([], 3); say("on top: " + where() + ", on " + p2Sheet()[0]); }, snap: true },
  { fn() { step(["Numpad6"], 8); step([], 10); say("right side: " + where()); step(["Numpad5"], 3); for (let i = 0; i < 200 && p2.wall; i++) step(["Numpad5"]); step([], 10); say("back down: " + where()); step(["Numpad8"], 25); }, snap: true },
  { fn() { p2.wall = null; p2.x = X(74.3); p2.y = GR * T; p2.onGround = true; step([], 3); step(["Numpad8"], 12); say("from the right: climbing " + !!p2.wall + ", faces " + p2.facing); for (let i = 0; i < 80 && !(p2.wall && p2.wall.over); i++) step(["Numpad8"]); step([], 34); }, snap: true },
  { fn() { for (let i = 0; i < 80 && p2.wall; i++) step([]); step([], 3); say("on top from the right: " + where()); } },
]);
}
