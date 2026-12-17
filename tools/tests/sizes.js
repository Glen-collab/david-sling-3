// Two Fronts: every kind of foe in every pose, side by side with the brothers (Glen 12-16: "the raiders are still pretty big in some sprites")
{
localStorage.clear(); sessionStorage.clear();
const step = (ks, n = 1) => { for (const k in keys) keys[k] = false; for (const k of ks) keys[k] = true; for (let i = 0; i < n; i++) frame(last + 16.7); };
const line = (f, cap) => { tf.on = false; tf.part = -1; region.script.length = 0; dialog.t = 0; toastTime = 0; helpT = 0; tf.foes.length = 0; david.x = tfX("road", 84); david.facing = 1; step([], 30);
  const st = ["come", "walk", "run", "wind", "lunge", "hit", "flee"]; st.forEach((s, i) => { const e = tfFoe("road", f, david.x + 110 + i * 130, { cap, hp: 3 }); e.dir = -1; e.cool = 99; e.pose = s; });
  REGION.update = () => {}; for (const e of tf.foes) { e.st = ["walk", "run"].includes(e.pose) ? "come" : e.pose; e.t = 0.12; e.v = e.pose === "run" ? 300 : e.pose === "walk" ? 100 : 0; e.mv = e.v; } step([], 1); };
testRun([{ keys: [], n: 10 }, { fn() { for (const id of ["tf_court_seen", "tf_court", "crawl", "tf_leap", "tf_road"]) regionAdd("taken", id); regionGo(tfX("road", 84), 1); step([], 80); line("sy", false); }, snap: true }, { fn() { line("sy", true); }, snap: true }, { fn() { line("am", false); }, snap: true }, { fn() { line("am", true); }, snap: true }]);
}
