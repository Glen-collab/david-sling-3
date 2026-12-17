// Part Three's stages, in story order (DESIGN.md: the eight worlds). One row each, and nothing else to change:
//   hash: its address ("index.html#9-21"; the 9- keeps Part Two's rules on: Player 2, no lamb); key: its save and its music
//   (music2.js); region: its rooms and hooks (its own file, loaded before this one); info: STAGE_INFO extras (p2: who
//   Player 2 can be); place: its spot on the land map (after: the stage that opens it; done: what marks it finished).
const STAGES3 = [
  { hash: "9-21", key: "twofronts", name: "Two Fronts", region: TWOFRONTS, info: { p2: ["joab"] },
    place: { id: "twofronts", name: "Two Fronts", world: "2 Samuel 10", x: 1052, y: 214, stage: "9-21", done: ["tf_end"], after: null } },
  // a test (Glen 12-16): the king's city between the missions, two streets and their alleys. No spot on the land map yet
  { hash: "9-22", key: "city", name: "Jerusalem", region: JERUSALEM3, info: { p2: [] } },
];
const STAGE3 = STAGES3.find(s => location.hash === "#" + s.hash) || null;
