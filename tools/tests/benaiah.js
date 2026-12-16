// Benaiah tried out on the road (?hero=benaiah): his size beside Abishai's old pictures, his jump, his flip, his hurt clip, his club
{
localStorage.clear(); sessionStorage.clear();
const say = m => TEST_ERRORS.push("INFO " + m);
const step = (ks, n = 1) => { for (const k in keys) keys[k] = false; for (const k of ks) keys[k] = true; for (let i = 0; i < n; i++) frame(last + 16.7); };
const X = k => (roomById("road").c0 + k) * T, pics = []; const grab = t => { const c = document.createElement("canvas"); c.width = 240; c.height = 330; const x = Math.round(david.x - cam.x); c.getContext("2d").drawImage(canvas, x - 120, Math.max(0, 640 - 420), 240, 420, 0, 0, 240, 330); pics.push([c, t]); };
testRun([{ keys: [], n: 10 },
  { fn() { region.script.length = 0; dialog.t = 0; region.save.taken.length = 0; for (const id of ["tf_court_seen", "tf_court", "crawl", "tf_leap"]) regionAdd("taken", id); regionGo(X(8), 1); step([], 80); for (const e of tf.foes) e.st = "gone"; moveParty(X(95), GR * T); david.inv = 0; step([], 10); say("plays " + heroWho()); window.CAMX = 1; }, },
  { fn() { step([], 5); }, snap: true },
  { fn() { step(["KeyZ"], 12); say("jump: " + heroSheet(david)); }, snap: true },
  { fn() { step(["KeyZ"], 4); step([], 2); step(["KeyZ"], 14); say("second jump: " + david.state + " " + heroSheet(david)); }, snap: true },
  { fn() { for (let i = 0; i < 90 && !david.onGround; i++) step([]); step([], 10); say("down again: " + heroSheet(david)[0]); hurtDavid(david.x + 50); step([], 14); say("hurt: " + heroSheet(david)); }, snap: true },
  { fn() { step([], 30); say("recovering: " + heroSheet(david)); }, snap: true },
  { fn() { step([], 40); step(["KeyX"], 2); step([], 18); say("B: " + heroSheet(david)); step([], 60); step(["ArrowDown"], 8); say("crouch: " + heroSheet(david)); }, snap: true },
]);
}
