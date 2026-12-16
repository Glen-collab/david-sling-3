// the double jump: one jump can't clear the wall, he learns the second and clears it, then leaps the captain and strikes his back;
// Player 2 (Joab) does it too; a game saved before the wall was there already has the jump. ?p=N picks nothing: pictures in order
{
localStorage.clear(); sessionStorage.clear();
const say = m => TEST_ERRORS.push("INFO " + m);
const step = (ks, n = 1) => { for (const k in keys) keys[k] = false; for (const k of ks) keys[k] = true; for (let i = 0; i < n; i++) frame(last + 16.7); };
const talkOn = (max = 90) => { for (let i = 0; i < max && (dialog.t > 0 || region.script.length || region.wait > 0 || region.trans); i++) { if (dialog.t > 0) { step(["KeyZ"]); step([]); } else step([], 8); } };
const clear = () => { for (const e of tf.foes) if (e.room === "road" && !e.cap) e.st = "gone"; step([], 4); david.hearts = david.maxHearts; };
const c = () => roomById("road").c0, at = () => (david.x / T - c()).toFixed(1);
// run right and jump; two: again near the top
const over = (two, snapAt = 99) => { let top = 1e9, again = false; step(["ArrowRight"], 2); step(["ArrowRight", "KeyZ"], 1);
  for (let i = 0; i < 75; i++) { const k = ["ArrowRight"]; if (!again && two && david.vy > -120) { again = true; step(["ArrowRight"]); } k.push("KeyZ"); step(k); top = Math.min(top, david.y); if (again && i === snapAt) return top; if (david.onGround && i > 8) break; } step([], 4); return top; };
testRun([{ keys: [], n: 10 },
  { fn() { region.save.taken.length = 0; for (const id of ["tf_court_seen", "tf_court", "crawl"]) regionAdd("taken", id);
    regionGo((c() + 60) * T, 1); step([], 80); talkOn(); clear();
    say("knows it at the start: " + heroLeaps()); moveParty((c() + 64.5) * T, GR * T); step([], 6); over(true); say("before learning, two presses: at " + at() + " (wall 70-73)"); },  },
  { fn() { for (let i = 0; i < 200 && !tfHas("tf_leap"); i++) step(["ArrowRight"]); step([], 30); say("learning at " + at() + ", says: " + dialog.who); }, snap: true },
  { fn() { talkOn(); step([], 6); say("knows it now: " + heroLeaps()); moveParty((c() + 68) * T, GR * T); step([], 5); const t = over(false); say("one jump: rises " + (GR * T - t).toFixed(0) + " px of " + TF.LEAP.H * T + ", at " + at()); } },
  { fn() { moveParty((c() + 67.6) * T, GR * T); step([], 5); over(true, 34); say("state " + david.state); }, snap: true },
  { fn() { for (let i = 0; i < 60 && !david.onGround; i++) step(["ArrowRight"]); step([], 5); say("two jumps: at " + at() + ", height " + (GR * T - david.y).toFixed(0)); for (let i = 0; i < 80 && david.x < (c() + 74) * T; i++) step(["ArrowRight"]); step([], 25); say("over it, at " + at()); } },
  { fn() { const e = tf.foes.find(q => q.room === "road" && q.cap); e.x = (c() + 80) * T; e.cool = 9; e.st = "come"; e.lost = 0; moveParty(e.x - 110, GR * T); david.inv = 9; step([], 6); window.E_ = e; say("captain faces him: " + (e.dir === -1) + ", hp " + e.hp);
    over(true, 30); }, snap: true },
  { fn() { const e = E_; for (let i = 0; i < 60 && !david.onGround; i++) step([]); say("landed " + (david.x - e.x).toFixed(0) + " px past him; his back open " + (e.dir === -1 && david.x > e.x)); step(["ArrowLeft"], 2); step(["KeyX"], 1); let hp = e.hp; for (let i = 0; i < 30 && e.hp === hp; i++) step([]); say("a light jab from behind: hp " + hp + " -> " + e.hp); }, snap: true },
  { fn() { E_.st = "gone"; moveParty((c() + 90) * T, GR * T); step([], 10); david.inv = 0; step(["KeyX"], 75); step([], 18); say("hard " + !!(heroS.act && heroS.act.hard)); }, snap: true },
  { fn() { p2Join(true); moveParty((c() + 67.2) * T, GR * T); p2.x = (c() + 67.6) * T; p2.y = GR * T; step([], 5); let top = 1e9; step(["Numpad6"], 2); step(["Numpad6", "Numpad0"], 18); step(["Numpad6"], 1);
    for (let i = 0; i < 12; i++) { step(["Numpad6", "Numpad0"]); top = Math.min(top, p2.y); } }, snap: true },
  { fn() { for (let i = 0; i < 70 && !p2.onGround; i++) step(["Numpad6", "Numpad0"]); say("Player 2 (" + p2.who + ") stands at " + (p2.x / T - c()).toFixed(1) + ", height " + (GR * T - p2.y).toFixed(0));
    region.save.taken.splice(region.save.taken.indexOf("tf_leap"), 1); say("without the flag: " + heroLeaps()); regionAdd("taken", "tf_road"); say("an older save past the road: " + heroLeaps()); } },
]);
}
