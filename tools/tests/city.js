// the king's city (?x=1#9-22): walk the street, look past an alley, turn down it, come out in the other, talk, and back
{
localStorage.clear(); sessionStorage.clear();
const say = m => TEST_ERRORS.push("INFO " + m);
const step = (ks, n = 1) => { for (const k in keys) keys[k] = false; for (const k of ks) keys[k] = true; for (let i = 0; i < n; i++) frame(last + 16.7); };
const at = () => region.room.id + " " + ((david.x - region.room.c0 * T) / T).toFixed(1);
const go = (id, k, f = 1) => { regionGo(cityAt(id, k), f); step([], 90); };
testRun([
  { keys: [], n: 30 }, { fn() { step([], 60); say("starts: " + at() + " " + heroSheet(david)); }, snap: true },
  { fn() { step(["ArrowRight"], 120); say("running: " + at() + " " + heroSheet(david)); }, snap: true },
  { fn() { go("market", 28); }, snap: true }, { fn() { go("market", 34); say("path here: " + !!pathNear(region.room)); }, snap: true }, { fn() { go("market", 40); }, snap: true },
  { fn() { go("market", 33); step(["ArrowUp"], 2); step([], 20); say("turning: " + !!region.pathWalk); }, snap: true },
  { fn() { step([], 50); }, snap: true }, { fn() { step([], 55); }, snap: true },
  { fn() { for (let i = 0; i < 200 && (region.pathWalk || region.trans); i++) step([]); say("came out: " + at()); }, snap: true },
  { fn() { step([], 80); go("wall", 20); step(["ArrowUp"], 2); step([], 30); say("talks: " + dialog.who); }, snap: true },
  { fn() { for (let i = 0; i < 12; i++) { step(["KeyZ"], 2); step([], 20); } go("wall", 58); }, snap: true },
  { fn() { go("wall", 86); step(["ArrowUp"], 2); step([], 2); for (let i = 0; i < 300 && (region.pathWalk || region.trans); i++) step([]); step([], 60); say("the other alley: " + at()); }, snap: true },
  { fn() { step(["KeyX"], 3); step([], 5); step(["KeyV"], 3); step([], 10); say("weapons stay put: " + heroSheet(david)); step(["KeyZ"], 8); say("jump: " + heroSheet(david)); step([], 60); step(["ArrowRight"], 400); say("the end of the street: " + at()); }, snap: true },
]);
}
