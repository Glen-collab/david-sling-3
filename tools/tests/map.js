// the land map: both places show, a new game starts on Two Fronts, left goes to Jerusalem, A goes there; once Two Fronts is done David's home
{
localStorage.clear(); sessionStorage.clear();
const say = m => TEST_ERRORS.push("INFO " + m);
const step = (ks, n = 1) => { for (const k in keys) keys[k] = false; for (const k of ks) keys[k] = true; for (let i = 0; i < n; i++) frame(last + 33.4); };
const real = startStage; let went = null; startStage = s => { went = s; };
testRun([
  { fn() { Menu.boot(); step([], 60); } },
  { fn() { Menu.active = false; LandMap.open(); step([], 30); say("places: " + LandMap.places.map(p => p.name).join(", ") + "; on: " + LandMap.places[LandMap.sel].name); }, snap: true },
  { fn() { step(["ArrowLeft"], 2); step([], 10); say("left: " + LandMap.places[LandMap.sel].name); }, snap: true },
  { fn() { step(["KeyZ"], 2); step([], 3); say("A goes to: " + went); went = null; } },
  { fn() { localStorage.setItem(slotKey("david3Region") + "_twofronts", JSON.stringify({ taken: ["tf_end"] })); LandMap.open(); step([], 30); say("after Two Fronts, on: " + LandMap.places[LandMap.sel].name); }, snap: true },
]);
}
