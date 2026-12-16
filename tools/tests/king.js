// King David tried out on the road (?hero=king): walk, run, jump, flip, sword, crouch; a blow with no hurt clip yet
{
localStorage.clear(); sessionStorage.clear();
const say = m => TEST_ERRORS.push("INFO " + m);
const step = (ks, n = 1) => { for (const k in keys) keys[k] = false; for (const k of ks) keys[k] = true; for (let i = 0; i < n; i++) frame(last + 16.7); };
const X = k => (roomById("road").c0 + k) * T, pics = []; const grab = t => { const c = document.createElement("canvas"); c.width = 240; c.height = 330; const x = Math.round(david.x - cam.x); c.getContext("2d").drawImage(canvas, x - 120, Math.max(0, 640 - 420), 240, 420, 0, 0, 240, 330); pics.push([c, t]); };
testRun([{ keys: [], n: 10 },
  { fn() { region.script.length = 0; dialog.t = 0; region.save.taken.length = 0; for (const id of ["tf_court_seen", "tf_court", "crawl", "tf_leap"]) regionAdd("taken", id); regionGo(X(8), 1); step([], 80); for (const e of tf.foes) e.st = "gone"; moveParty(X(95), GR * T); david.inv = 0; step([], 10); say("plays " + heroWho()); window.CAMX = 1; }, },
  { fn() { for (const e of tf.foes) e.st = "gone"; step([], 5); say("stands: " + heroSheet(david)); step(["ArrowRight"], 18); say("walks: " + heroSheet(david)); }, snap: true },
  { fn() { step(["ArrowRight"], 45); say("runs: " + heroSheet(david) + " at " + david.vx.toFixed(0)); }, snap: true },
  { fn() { step([], 20); step(["KeyZ"], 12); say("jump: " + heroSheet(david)); }, snap: true },
  { fn() { step(["KeyZ"], 4); step([], 2); step(["KeyZ"], 14); say("second jump: " + david.state + " " + heroSheet(david)); }, snap: true },
  { fn() { const seen = new Set(); for (let i = 0; i < 90 && !david.onGround; i++) { step([]); seen.add(heroSheet(david).join(",")); } say("then " + [...seen].join(" ")); step([], 20); const e = tfFoe("road", "sy", david.x + 92, { home: david.x + 92, post: true, hp: 9 }); e.cool = 99; david.facing = 1; step(["KeyX"], 1); let hit = 0; for (let i = 0; i < 14; i++) { e.st = "come"; step([]); } say("slash: " + heroSheet(david) + ", hit " + (9 - e.hp)); }, snap: true },
  { fn() { step([], 30); const e = tf.foes.find(q => q.hp > 5 && q.room === "road"); let h = e ? e.hp : 0; step(["KeyX"], 48); e.st = "come"; step([], 10); say("hard one: " + heroSheet(david) + ", hit " + (h - e.hp)); e.st = "gone"; step([], 30); step(["ArrowDown"], 12); say("crouch: " + heroSheet(david)); }, snap: true },
  { fn() { step([], 20); david.inv = 0; hurtDavid(david.x + 50); step([], 10); say("hurt: " + heroSheet(david) + ", drawn " + !!SPR[heroSheet(david)[0]]); }, snap: true },
  { fn() { step([], 25); say("recovering: " + heroSheet(david)); }, snap: true },
  { fn() { step([], 90); window.PRAY_T = 0.5; REGION.drawDavid_ = REGION.drawDavid; REGION.drawDavid = (d, x, y) => drawDavidPray(PRAY_T, x, y, d.facing); step([], 2); }, snap: true },
  { fn() { PRAY_T = 4; step([], 2); }, snap: true },
  { fn() { REGION.drawDavid = REGION.drawDavid_; } },
]);
}
