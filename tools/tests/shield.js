// Abishai's shield: not his till their captain runs (part 3); then it stops blows from the front only, a late raise throws a man
// off balance, a captain shoves him back, B lowers it; the hurt clip; and the scene that gives it, into part 4
{
localStorage.clear(); sessionStorage.clear();
const say = m => TEST_ERRORS.push("INFO " + m);
const step = (ks, n = 1) => { for (const k in keys) keys[k] = false; for (const k of ks) keys[k] = true; for (let i = 0; i < n; i++) frame(last + 16.7); };
const talkOn = (max = 200) => { for (let i = 0; i < max && (dialog.t > 0 || region.script.length || region.wait > 0 || region.trans); i++) { if (dialog.t > 0) { step(["KeyZ"]); step([]); } else step([], 4); } };
const X0 = () => (roomById("road").c0 + 92) * T;
const foe = (dx, o = {}) => { for (const e of tf.foes) e.st = "gone"; step([], 3); moveParty(X0(), GR * T); david.vx = 0; david.inv = 0; david.hearts = david.maxHearts; heroS.blockT = 0; david.facing = 1; step([], 5);
  const e = tfFoe("road", "sy", X0() + dx, Object.assign({ home: X0() + dx, post: true, hp: 8 }, o)); e.dir = dx > 0 ? -1 : 1; e.cool = 9; return e; };
// he thrusts now; the shield's raised `before` s ahead of the blow (0: never)
const blow = (e, before, ks = ["KeyG"]) => { e.st = "wind"; e.t = 0; e.atk = david; const land = TF.WIND * tfDiff().tell + 0.1; let t = 0; const x = david.x, h = david.hearts;
  for (; t < 2 && !(e.lunged && e.st === "lunge"); t += 0.0167) { if (e.st === "stagger") break; step(before && t > land - before ? ks : []); } return { lost: h - david.hearts, st: e.st, up: heroS.up }; };
testRun([{ keys: [], n: 10 },
  { fn() { region.save.taken.length = 0; for (const id of ["tf_court_seen", "tf_court", "crawl", "tf_leap", "tf_road"]) regionAdd("taken", id); regionGo(X0(), 1); step([], 80); talkOn();
    foe(400); step(["KeyG"], 20); say("before he's earned it, G raises: " + heroS.up); regionAdd("taken", "tf_p3"); step([], 3); step(["KeyG"], 25); say("after: " + heroS.up); }, snap: true },
  { fn() { const e = foe(105); const r = blow(e, 0.6); say("blow on the shield: lost " + r.lost + ", he is " + r.st); step(["KeyG"], 5); }, snap: true },
  { fn() { const e = foe(105), r = blow(e, 0.15); say("raised just in time: lost " + r.lost + ", he is " + r.st); step(["KeyG"], 3); }, snap: true },
  { fn() { const e = foe(105, { cap: true }), x = david.x, r = blow(e, 0.6); step(["KeyG"], 25); say("a captain's blow: lost " + r.lost + ", shoved back " + (x - david.x).toFixed(0) + " px");
    const e2 = foe(105), x2 = david.x; blow(e2, 0.6); step(["KeyG"], 25); say("a plain man's: shoved back " + (x2 - david.x).toFixed(0) + " px"); } },
  { fn() { const e = foe(-105); const r = blow(e, 0.6); say("from behind, shield up: lost " + r.lost); step([], 8); }, snap: true },
  { fn() { step([], 24); }, snap: true },
  { fn() { const e = foe(105), r = blow(e, 0); say("no shield: lost " + r.lost); step([], 55); say("sheet after 0.9 s: " + heroSheet(david)[0]); } },
  { fn() { foe(900); step(["KeyG", "ArrowRight"], 12); say("behind it, walking " + david.vx.toFixed(0) + " on " + heroSheet(david)[0]); }, snap: true },
  { fn() { step(["KeyG", "ArrowRight"], 45); say("running " + david.vx.toFixed(0) + " on " + heroSheet(david)[0]); }, snap: true },
  { fn() { step([], 30); step(["KeyG"], 10); step(["KeyG", "KeyX"], 4); say("B while it's up: up " + heroS.up + ", on " + heroSheet(david)[0]); step(["KeyG"], 60); say("then up again: " + heroS.up); step(["KeyG", "KeyZ"], 8); say("jumping: up " + heroS.up + ", in the air " + !david.onGround); step([], 60); } },
  { fn() { region.save.taken.length = 0; for (const id of ["tf_court_seen", "tf_court", "tf_road", "tf_vow", "tf_p1", "tf_p2", "crawl"]) regionAdd("taken", id);
    region.script.length = 0; region.wait = 0; dialog.t = 0; tf.part = -1; tf.on = false; regionGo(tfMid(), 1); step([], 120); say("part " + (tf.part + 1) + ", has it: " + heroShield()); for (const f of ["am", "sy"]) { tf.sent[f] = 99; for (const e of tf.foes) e.st = "gone"; } for (let i = 0; i < 90 && !(dialog.t > 0); i++) step([]); step([], 20); say("says: " + dialog.who); }, snap: true },
  { fn() { talkOn(8); step(["KeyG"], 40); }, snap: true },
  { fn() { talkOn(); step([], 10); say("now part " + (tf.part + 1) + ", battle on " + tf.on + ", has it: " + heroShield()); } },
]);
}
