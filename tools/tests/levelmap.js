// the map of a level (Select): the city, just come in; walked a way with two met; everything met. Run on #9-22 and on #9-21
{
localStorage.clear(); sessionStorage.clear(); Object.assign(region.save, { explored: [], taken: [], seen: [] }); region.room = null;   // (the last run's save was read already)
const say = m => TEST_ERRORS.push("INFO " + m), city_ = STAGE3.key === "city";
const step = (ks, n = 1) => { for (const k in keys) keys[k] = false; for (const k of ks) keys[k] = true; for (let i = 0; i < n; i++) frame(last + 16.7); };
const map = on => { step(["KeyC"], 2); step([], 8); for (const r of REGION.rooms) for (let i = 0; i < lmapChunks(r); i++) if (lmapSeen(r, i)) areaS.a[r.id + i] = 1; step([], 4); if (REGION.mapDone()) areaS.all = 1; step([], 2); say("map open: " + region.mapOpen + "; walked " + lmapShare() + "%; goal: " + (REGION.mapGoal() || {}).text); };
const go = (id, k) => { regionGo((roomById(id).c0 + k) * T, 1); step([], 70); };
const shut = () => { step(["KeyC"], 2); step([], 20); say("shut: " + !region.mapOpen); };
const C = [{ keys: [], n: 60 }];
if (city_) {
  C.push({ fn() { map(); }, snap: true }, { fn() { shut(); step(["ArrowRight"], 560); step([], 20); go("market", 16); step(["ArrowUp"], 2); step([], 10); say("talks: " + dialog.who); for (let i = 0; i < 4; i++) { step(["KeyZ"], 2); step([], 30); } map(); }, snap: true },
    { fn() { shut(); go("wall", 20); step(["ArrowRight"], 500); step([], 10); go("palace", 2); step(["ArrowRight"], 420); step([], 10); for (const o of lmapPeople()) regionAdd("seen", "@met:" + region.talkers.indexOf(o)); map(); }, snap: true });
} else {
  C.push({ fn() { go("court", 3); region.save.explored = ["court"]; region.save.seen = []; region.script.length = 0; dialog.t = 0; step([], 10); region.script.length = 0; dialog.t = 0; map(); }, snap: true },
    { fn() { shut(); region.script.length = 0; dialog.t = 0; tf.on = false; regionAdd("taken", "tf_court"); go("road", 4); tf.foes.length = 0; for (let k = 4; k < 66; k += 4) { go("road", k); region.script.length = 0; dialog.t = 0; } regionAdd("taken", "tf_truth_kindness"); map(); }, snap: true },
    { fn() { shut(); for (const id of ["tf_leap", "tf_road", "tf_end", "tf_p1", "tf_p2", "tf_p3", "tf_p4"]) regionAdd("taken", id); tf.gate = "shut"; for (let k = 70; k < 127; k += 5) { go("road", k); region.script.length = 0; dialog.t = 0; } for (let k = 4; k < 110; k += 5) { go("field", k); region.script.length = 0; dialog.t = 0; tf.on = false; tf.part = -1; } map(); }, snap: true });
}
testRun(C);
}
