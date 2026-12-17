// Two Fronts: when a foe's blow lands, his spear's point is on the man he struck (from near, middling and as far as it reaches)
{
localStorage.clear(); sessionStorage.clear();
const step = (ks, n = 1) => { for (const k in keys) keys[k] = false; for (const k of ks) keys[k] = true; for (let i = 0; i < n; i++) frame(last + 16.7); };
const one = (f, cap, gap) => ({ fn() { tf.on = false; tf.part = -1; region.script.length = 0; dialog.t = 0; toastTime = 0; helpT = 0; tf.foes.length = 0; david.inv = 0; david.x = tfX("road", 84); david.vx = 0; david.facing = 1; david.hearts = david.maxHearts; step([], 20);
  const e = tfFoe("road", f, david.x + gap, { cap }); e.dir = -1; e.atk = david; e.st = "lunge"; e.t = 0; e.lx = e.x; e.lunged = false; const h = david.hearts; for (let i = 0; i < 10; i++) step([]);
  TEST_ERRORS.push(`INFO ${f}${cap ? " captain" : ""} from ${gap}: hurt ${h - david.hearts}, now ${Math.round(e.x - david.x)} away`); }, snap: true });
testRun([{ keys: [], n: 10 }, { fn() { for (const id of ["tf_court_seen", "tf_court", "crawl", "tf_leap", "tf_road"]) regionAdd("taken", id); regionGo(tfX("road", 84), 1); step([], 80); } },
  one("sy", false, 70), one("sy", false, 145), one("sy", true, 145), one("am", false, 145), one("am", true, 145), one("sy", false, 165)]);
}
