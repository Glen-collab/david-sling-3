// pictures to look at: the horn, the captain at the gate, two players apart, the ending, the Journal, the card; and both Truths, climbed to
{
localStorage.clear(); sessionStorage.clear();
const say = m => TEST_ERRORS.push("INFO " + m);
const step = (ks, n = 1) => { for (const k in keys) keys[k] = false; for (const k of ks) keys[k] = true; for (let i = 0; i < n; i++) frame(last + 33.4); };
const talkOn = (max = 60) => { for (let i = 0; i < max && (dialog.t > 0 || region.script.length || region.wait > 0 || region.trans); i++) { if (dialog.t > 0) { step(["KeyZ"]); step([]); } else step([], 5); } };
// jump from where he stands to column c (a ledge at y): true if he gets there
const hop = (c, y) => { const x = c * T, dir = x > david.x ? "ArrowRight" : "ArrowLeft"; 
  { const l = region.ledges.find(q => Math.abs(q.y - david.y) < 8 && david.x > q.c * T - 20 && david.x < (q.c + q.w) * T + 20);   // (run to the edge of the ledge he's on, then jump)
    if (l) { const back = dir === "ArrowRight" ? l.c * T + 16 : (l.c + l.w) * T - 16, edge = dir === "ArrowRight" ? (l.c + l.w) * T - 12 : l.c * T + 12;
      for (let i = 0; i < 60 && Math.abs(david.x - back) > 14; i++) step([back > david.x ? "ArrowRight" : "ArrowLeft"]);
      for (let i = 0; i < 60 && (dir === "ArrowRight" ? david.x < edge : david.x > edge); i++) step([dir]); } else step([dir], 2); }
  step([dir, "KeyZ"], 1);
  for (let i = 0; i < 60; i++) { const k = ["KeyZ"]; if (Math.abs(x - david.x) > 14) k.push(x > david.x ? "ArrowRight" : "ArrowLeft"); step(k); if (david.onGround && i > 4) break; } step([], 6);
  const ok = Math.abs(david.y - y) < 6; say(`hop to ${(c - region.room.c0).toFixed(0)},${y}: ${ok ? "there" : "MISSED at " + ((david.x / T) - region.room.c0).toFixed(1) + "," + david.y.toFixed(0)}`); return ok; };
const climb = (room, from, hops) => { const c = roomById(room).c0; regionGo((c + from) * T, 1); step([], 40); talkOn(); for (const e of tf.foes) if (e.room === room) e.st = "gone"; for (const [k, y] of hops) hop(c + k, y); };
testRun([{ keys: [], n: 10 },
  { fn() { region.save.taken.length = 0; for (const id of ["tf_court_seen", "tf_court", "tf_road", "tf_vow", "crawl"]) regionAdd("taken", id);
    climb("road", 57.5, [[54, 500], [48, 400], [42, 305], [33, 250]]); step(["ArrowLeft"], 8); say("truth 1 " + tfHas("tf_truth_kindness")); }, snap: true },
  { fn() { climb("road", 73, []); tfFoe("road", "am", david.x + 260, { home: david.x + 260, post: true, cap: true, hp: 3, small: true }); step([], 30); step(["KeyX"], 16); }, snap: true },
  { fn() { climb("field", 62, []); tf.on = false; tf.ending = true; const c = roomById("field").c0; hop(c + 66, 490); hop(c + 73, 390); hop(c + 67, 285); step(["ArrowLeft"], 3); say("truth 2 " + tfHas("tf_truth_courage")); tf.ending = false; } },
  { fn() { regionAdd("taken", "tf_p1"); tfPart(1); moveParty(tfLineX("sy") + 120, GR * T); for (let i = 0; i < 400 && !(tf.joab.hornT > 0.4 && tf.joab.hornT < 0.9); i++) { if (dialog.t > 0) step(["KeyZ"]); moveParty(tfMid() + 380, GR * T); step([]); } moveParty(tfLineX("sy") + 190, GR * T); step([]); }, snap: true },
  { fn() { regionAdd("taken", "tf_p2"); tfPart(2); moveParty(tfLineX("am") - 60, GR * T); step([], 290); david.hearts = 40; david.deadT = 0; step(["KeyV"], 2); david.inv = 9; step([], 120); david.inv = 0; }, snap: true },
  { fn() { p2Join(true); moveParty(tfLineX("am") - 60, GR * T); p2.x = tfLineX("sy") + 120; p2.y = GR * T; step(["Numpad4"], 30); step(["NumpadDecimal", "KeyX"], 5); }, snap: true },
  { fn() { p2Leave(); for (const p of TF.PARTS) regionAdd("taken", p.id); tfPart(3); tfBreak(); for (let i = 0; i < 90 && !(dialog.t > 0); i++) step([]); step(["KeyZ"]); step([], 85); }, snap: true },
  { fn() { for (let i = 0; i < 200 && !(dialog.t > 0 && dialog.who === "Joab"); i++) { if (dialog.t > 0) step(["KeyZ"]); step([]); } step([], 3); }, snap: true },
  { fn() { for (let i = 0; i < 400 && !region.jscene; i++) { if (dialog.t > 0) step(["KeyZ"]); step([]); } step([], 30); step(["KeyZ"]); step([], 10); }, snap: true },
  { fn() { step(["KeyZ"]); step([], 60); step(["KeyZ"]); step([], 10); }, snap: true },
  { fn() { step(["KeyZ"]); step([], 30); say("card open " + region.mapOpen + " page " + region.page); }, snap: true },
  { fn() { bookClose(); region.trans = null; region.fade = 0; region.mapOpen = true; region.page = 0; region.mapT = 1; step([]); }, snap: true },
]);
}
