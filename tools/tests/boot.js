// the king's hall and the road: shots of each, and what state the game's in
{
localStorage.clear();
window.RES = [];
const skipTalk = { keys: ["KeyZ"], n: 2 }, rest = { keys: [], n: 3 };
const talk = n => Array.from({ length: n }, () => [skipTalk, rest, { keys: [], n: 4 }]).flat();
testRun([
  { keys: [], n: 20, snap: true },
  { keys: ["ArrowRight"], n: 45 }, { keys: [], n: 8, snap: true },
  ...talk(14),
  { fn() { console.log("court", tfHas("tf_court"), region.script.length, david.x / T); TEST_ERRORS.push("INFO court=" + tfHas("tf_court")); } },
  { keys: ["ArrowRight"], n: 130 },
  { fn() { TEST_ERRORS.push("INFO room=" + region.room.id + " x=" + (david.x / T - region.room.c0).toFixed(1)); }, snap: true },
  { keys: ["ArrowRight"], n: 60 }, { keys: ["ArrowRight", "KeyX"], n: 4 }, { keys: [], n: 3, snap: true },
]);
}
