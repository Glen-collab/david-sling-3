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
  { fn() { const seen = new Set(); for (let i = 0; i < 90 && !david.onGround; i++) { step([]); seen.add(heroSheet(david).join(",")); } say("then " + [...seen].join(" ")); step([], 20); const e = tfFoe("road", "sy", david.x + 92, { home: david.x + 92, post: true, hp: 9 }); e.cool = 99; david.facing = 1; step(["KeyV"], 1); let hit = 0; for (let i = 0; i < 14; i++) { e.st = "come"; step([]); } say("slash: " + heroSheet(david) + ", hit " + (9 - e.hp)); }, snap: true },
  { fn() { step([], 30); const e = tf.foes.find(q => q.hp > 5 && q.room === "road"); let h = e ? e.hp : 0; step(["KeyV"], 48); e.st = "come"; step([], 10); say("hard one: " + heroSheet(david) + ", hit " + (h - e.hp)); e.st = "gone"; step([], 30); step(["ArrowDown"], 12); say("crouch: " + heroSheet(david)); }, snap: true },
  { fn() { step([], 20); david.inv = 0; hurtDavid(david.x + 50); step([], 10); say("hurt: " + heroSheet(david) + ", drawn " + !!SPR[heroSheet(david)[0]]); }, snap: true },
  { fn() { step([], 25); say("recovering: " + heroSheet(david)); }, snap: true },
  { fn() { step([], 100); david.inv = 0; step(["KeyX"], 45); say("whirling: " + heroSheet(david)); }, snap: true },
  { fn() { const e = tfFoe("road", "sy", david.x + 420, { home: david.x + 420, post: true, hp: 9, cap: true }); e.dir = -1; e.cool = 99; window.E_ = e; step([], 9); say("throwing: " + heroSheet(david)); }, snap: true },
  { fn() { const e = E_; let n = 0; for (let i = 0; i < 60 && e.hp === 9; i++) { e.st = "come"; step([]); } say("full power at a captain's guard: " + (9 - e.hp) + ", " + e.st); step([], 40); e.cap = false; e.hp = 9; e.x = david.x + 300; step(["KeyX"], 3); for (let i = 0; i < 50; i++) { e.x = david.x + 300; e.st = "come"; step([]); } say("a tap: hit " + (9 - e.hp));
    const near = []; e.st = "come"; for (const hold of [3, 42]) for (const dx of [5, 20, 35, 60, 90, 140, 250, -30]) { step([], 40); e.hp = 9; e.inv = 0; e.x = david.x + dx; step(["KeyX"], hold); for (let i = 0; i < 36; i++) { e.x = david.x + dx; e.st = "come"; e.cool = 99; david.inv = 1; step([]); } near.push((hold > 3 ? "full " : "tap ") + dx + ":" + (9 - e.hp)); } david.inv = 0; say("a man this far off: " + near.join(" "));
    let k = 0; e.st = "gone"; step([], 30); const n0 = stones.length; let made = 0, seen = new Set(); for (let i = 0; i < 180; i++) { step(i % 10 < 3 ? ["KeyX"] : []); for (const s of stones) if (s.king && !seen.has(s)) { seen.add(s); made++; } } say("tapping for 3 s: " + made + " stones"); } },
  { fn() { moveParty(X(75), GR * T); step([], 30); tf.foes.length = 0; step(["ArrowRight"], 50); step(["ArrowRight", "KeyX"], 45); say("whirling on the run: " + heroSheet(david) + " at " + david.vx.toFixed(0)); }, snap: true },
  { fn() { step(["ArrowRight"], 11); say("throwing on the run: " + heroSheet(david) + " at " + david.vx.toFixed(0) + ", stones " + stones.filter(s => s.king).length); }, snap: true },
  { fn() { step([], 40); step(["KeyZ"], 10); step(["KeyX"], 4); step([], 16); say("in the air: " + heroSheet(david) + ", stones " + stones.filter(s => s.king).length); step([], 60); step(["ArrowUp", "KeyX"], 4); step(["ArrowUp"], 18); const s = stones.filter(q => q.king).pop(); say("Up: vy " + (s ? s.vy.toFixed(0) : "none")); } },
  { fn() { step([], 60); step(["KeyQ"], 3); step([], 40); say("harp: " + heroSheet(david) + " " + david.state); }, snap: true },
  { fn() { step([], 90); say("playing: " + heroSheet(david) + ", music vol " + harpVol.toFixed(2)); }, snap: true },
  { fn() { step(["ArrowRight"], 10); say("up and off: " + heroSheet(david) + ", harp " + david.harp); step([], 20); step(["KeyQ"], 30); step([], 10); hurtDavid(david.x + 50); step([], 5); say("hurt at the harp: " + heroSheet(david) + ", harp " + david.harp); } },
  { fn() { step([], 110); tf.foes.length = 0; moveParty(X(68.6), GR * T); step([], 5); david.facing = 1; step(["ArrowUp"], 16); say("climbing: " + !!region.climb + ", " + (GR * T - david.y).toFixed(0) + " up"); }, snap: true },
  { fn() { for (let i = 0; i < 90 && !(region.climb && region.climb.kind === "walltop"); i++) step(["ArrowUp"]); step([], 3); say("pulling over from " + (GR * T - david.y).toFixed(0)); }, snap: true },
  { fn() { step([], 24); }, snap: true }, { fn() { step([], 14); }, snap: true },
  { fn() { for (let i = 0; i < 90 && region.climb; i++) step([]); step([], 6); say("on top: " + ((david.x - X(0)) / T).toFixed(1) + " up " + (GR * T - david.y).toFixed(0) + ", " + heroSheet(david) + ", ground " + david.onGround); }, snap: true },
  { fn() { moveParty(X(72.6), (GR - 6) * T); step([], 5); step(["ArrowDown"], 1); let k = region.climb && region.climb.kind; for (let i = 0; i < 260 && region.climb; i++) step(["ArrowDown"]); step([], 4); say("down the other side by " + k + ": " + ((david.x - X(0)) / T).toFixed(1) + " up " + (GR * T - david.y).toFixed(0)); step(["ArrowUp"], 14); say("and from the right: " + !!region.climb + ", faces " + david.facing); step(["KeyZ"], 2); step([], 60); } },
  { fn() { step([], 90); window.PRAY_T = 0.5; REGION.drawDavid_ = REGION.drawDavid; REGION.drawDavid = (d, x, y) => drawDavidPray(PRAY_T, x, y, d.facing); step([], 2); }, snap: true },
  { fn() { PRAY_T = 4; step([], 2); }, snap: true },
  { fn() { REGION.drawDavid = REGION.drawDavid_; } },
]);
}
