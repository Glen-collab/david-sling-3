// David, Part Three: Two Fronts (2 Samuel 10:1-14; 1 Chronicles 19:1-15). The first stage built (TWO_FRONTS_PLAN.md).
// You are Abishai. Loaded before stages.js and region.js: only data and functions here.
//   The king's hall: David hears what Hanun did to his men, and sends Joab and the mighty men (10:5-7).
//   The road: Abishai's spear, scouts to practice on, a hidden Truth (10:2).
//   The battlefield: Ammonites at the city gate on the right, Syrians in the field on the left, "before and behind" (10:9).
//     Each front has a line that's pushed back and forth. You hold the gate's side; Joab holds the field's (the game plays
//     him, or Player 2). When his horn sounds, run and help. When yours is too strong, call him (X).
//   The Syrians break first; the Ammonites see it, and run into the city (10:13-14).
// ART (Glen's own, 12-17): the Syrians, the Ammonites and their captain; still borrowed from Part Two,
// the people of Jerusalem and the road's brush.
// WORDS: the Scripture is the World English Bible ("the LORD" for Yahweh), read 2026-12-16. Every other line is a draft.

// this battle's own Easy, Medium and Hard. hit: health a spear takes; press: x how hard the enemy leans on both lines;
// tell / open: x the warning before a thrust, and the breath after it
const TF_DIFF = { easy: { hit: 6, press: 0.7, tell: 1.25, open: 1.2 }, medium: { hit: 6, press: 1, tell: 1, open: 1 }, hard: { hit: 9, press: 1.08, tell: 0.88, open: 0.85 } };
const tfDiff = () => DIFF === DIFFICULTY.easy ? TF_DIFF.easy : DIFF === DIFFICULTY.hard ? TF_DIFF.hard : TF_DIFF.medium;
const TF = {
  // ---- the two lines: each is a number 0 (driven back to the standard) to 100 (pushed to their end) ----
  START: 60, BASE: 420, PX: 7,       // a line at m stands BASE + m * PX from the standard
  PRESS: 1.4,                        // each enemy at the line pushes it back this much a second
  HOLD: 1.2, HEART: 1.5,             // your men push back this much; more with Abishai or Joab beside them (HEART_R px)
  HEART_R: 460,
  CAP_PUSH: 5,                       // a captain pushes like this many men
  ROUT: 6, CAP_ROUT: 16,             // a man routed moves the line this much
  EASE: 9,                           // nobody left against a line: it goes forward this much a second
  HORN: 46, AUTO: 28,                // a line this low: Joab blows his horn / he comes to you without being called
  // ---- their men ----
  WALK: 150, RUN: 230, FLEE: 360, EVERY: 1.5,
  SEE: 300, REACH: 138,              // a man leaves the line for you this near; his spear reaches this far
  TIP: { sy: 78, am: 92, amcap: 118 }, STEP: 80,   // how far each one's spear shows in front of him (px, a little into his man); the most he steps in
  WIND: 0.55, LUNGE: 0.42, REST: 0.8, TOKENS: 1,   // raising his spear (your warning), the thrust, the breath after; this many at you at once (a captain: one more)
  HP: 2, CAP_HP: 8, STAGGER: 1.3,
  CHEER: 4,                          // health back for each man you send running (of 40)
  // ---- Joab, when the game plays him ----
  JOAB: { RUN: 430, HIT: 1.9, REACH: 118, HELP: 18 },
  CALL_COOL: 5,
  // ---- the battle, part by part: n: how many come; max: how many at once; every: s between them (a pack: small);
  //      from: how near the line they first come in, px (a pack is on it at once); cap: their captain comes too ----
  PARTS: [
    { id: "tf_p1", am: { n: 6, max: 3 }, sy: { n: 5, max: 2 }, say: "Hold the line at the gate! B: thrust. Hold B and let go: a hard thrust." },
    { id: "tf_p2", am: { n: 3, max: 2 }, sy: { n: 13, max: 6, every: 0.35, from: 900 }, horn: true, say: "The Syrians are pressing Joab hard. When his horn sounds, run to him (left)!" },
    { id: "tf_p3", am: { n: 11, max: 6, every: 0.35, cap: true }, sy: { n: 5, max: 2 }, say: "Their captain is at the gate, and more behind him. Too strong for you? Call your brother: {x}." },
    { id: "tf_p4", am: { n: 999, max: 2 }, sy: { n: 13, max: 6, every: 0.35, from: 900, cap: true }, horn: true, last: true, say: "Both at once! Help Joab break the Syrians (left)." },
  ],
  LEAP: { AT: 70, H: 6, LOST: 1.1 },   // the wall across the road: its column, how many tiles high; a man leapt over loses sight of him for this many s
  HIGH: { AT: 25, Y: 262 },          // the ledge with the jars, over the road: its column, and its top in px
  FLAG: { MID: 40, AT: [46, 27], WAVE: 7 },   // Israel's standard (tools/cut_standard.py): its pole's middle and the banner's corner, px in the pole's picture; how far the cloth's free end swings
  FORT: { W: 1348, FOOT: 618, GATE: [771, 1018, 267], AJAR: 0.2 },   // the city's wall (Glen's, 12-17): its picture's width, where its foot stands, its doorway (left, right, top, px in the picture), and how wide an open door still looks
  K: { joab: 1, isr: 1.1, king: 1.15 },
};
const TF_HERO = (h => ["benaiah", "king"].includes(h) ? h : "abishai")(new URLSearchParams(location.search).get("hero"));   // (testing: ?hero=benaiah or ?hero=king tries him here before his own world's built; the words stay Abishai's)
// each side's sheets. wind / thrust: [sheet, first frame, last frame]
const TF_ART = {
  sy: { idle: "syrian_idle", walk: "syrian_walk", run: "syrian_run", wind: ["syrian_thrust", 0, 2], thrust: ["syrian_thrust", 3, 9], hit: null, flee: "syrian_run", k: 1 },   // (Glen's, 12-17)
  am: { idle: "ammonite_idle", walk: "ammonite_walk", run: "ammonite_run", wind: ["ammonite_thrust", 0, 2], thrust: ["ammonite_thrust", 3, 9], hit: null, flee: "ammonite_run", k: 1 },   // (Glen's, 12-17)
  amcap: { idle: "amcaptain_idle", walk: "amcaptain_walk", run: "amcaptain_run", wind: ["amcaptain_thrust", 0, 2], thrust: ["amcaptain_thrust", 3, 9], hit: null, flee: "amcaptain_run", k: 1.12 },   // (Glen's, 12-17)
};
const tf = { people: [], foes: [], men: [], line: { am: 0, sy: 0 }, sent: { am: 0, sy: 0 }, out: { am: 0, sy: 0 }, wait: { am: 0, sy: 0 }, part: -1, on: false,
  joab: { on: false, x: 0, dir: 1, t: 0, st: "stand", act: 0, cool: 0, helpT: 0, vx: 0 }, hornT: 0, callT: 0, over: 0, gate: "open", told: {}, shut: 0, ring: null };

const tfHas = id => typeof region !== "undefined" && region.save && region.save.taken.includes(id);
const tfSay = (who, text) => ({ say: [who, text] });
const tfFree = () => !region.script.length && region.wait <= 0 && !region.trans && !(dialog.t > 0);
const tfX = (id, k) => (roomById(id).c0 + k) * T;
const tfTell = (k, text) => { if (!tf.told[k]) { tf.told[k] = true; toast(text); } };
const tfR = () => { const k = controllerKind(); return k === "keyboard" ? "the B key" : PAD_NAMES[k] ? padButtonName(k, "r") || "R" : "R"; };   // the throw's button, in words (keyWords in main.js doesn't know R)
const tfMid = () => tfX("field", 70);
const tfSide = f => f === "am" ? 1 : -1;                  // the gate is on the right, the open field on the left
const tfLineX = f => tfMid() + tfSide(f) * (TF.BASE + tf.line[f] * TF.PX);
const tfHome = f => f === "am" ? tfGateX() : tfX("field", 2);
const tfGateX = () => { const r = roomById("field"); return (r.c0 + r.w) * T - TF.FORT.W + (TF.FORT.GATE[0] + TF.FORT.GATE[1]) / 2; };
const tfTwo = () => typeof p2 !== "undefined" && p2.on;    // Player 2 is Joab

const TWOFRONTS = {
  key: "twofronts", name: "Two Fronts", start: "court", strCap: 1, steps: [], entries: [], ownPage: false,
  cardName: "Abishai",
  song: { title: "A Song of Ascents", ref: "Psalm 133, by David" },
  verse: ["See how good and how pleasant it is", "for brothers to live together in unity!"],
  rooms: [
    { id: "court", name: "The King's Hall, Jerusalem", w: 44, mx: 0, my: 1, mw: 1, strip: "jerusalem3/hall", floor: "jerusalem3/hall_floor",
      get right() { return tfHas("tf_court") ? "road" : null; } },
    { id: "road", name: "The Road to Ammon", w: 128, mx: 1, my: 1, mw: 4, left: "court",
      get right() { return tfHas("tf_road") ? "field" : null; },
      far: "twofronts/hills", near: "w8/hebron/chase/near.png", nearK: 0.6 },
    { id: "field", name: "Before the City Gate", w: 120, inL: 70, mx: 5, my: 1, mw: 4, get left() { return tf.on ? null : "road"; },
      far: "twofronts/hills", fort: "twofronts/city_wall.png" },
  ],
  spreads: [
    { id: "tf_david", when: "tf_end", title: "Two Fronts",
      entry: ["I meant kindness, and it was thrown back at me. I could not be at that gate myself. Joab and Abishai stood back to back, and each was ready to run to the other. The LORD did what seemed good to him.", "2 Samuel 10:2, 11–12"],
      psalm: { ref: "Psalm 133", text: "See how good and how pleasant it is for brothers to live together in unity! (133:1)" } },
    { id: "tf_abishai", when: "tf_end", title: "Abishai writes", final: true,
      entry: ["I thought being strong meant holding my line by myself. Today I needed my brother, and he needed me. Do your part. Help your brother. Leave the rest with the LORD.", "2 Samuel 10:11–12"] },
  ],
  card: {
    "Trust": [["tf_called", "His brother came when it was too strong for him"]],
    "Wisdom": [["tf_truth_kindness", "A Truth up on the rocks above the road"]],
    "Self-control": [["tf_helped", "He left his own fight to answer Joab's horn"]],
    "A steadfast heart": [["tf_truth_courage", "A Truth over the middle of the battle"], ["tf_end", "He held the gate until they ran"]],
  },
  hero: () => TF_HERO,
  heroLeap: () => tfHas("tf_leap") || tfHas("tf_road"),   // the double jump, learned at the broken wall (tf_road: a game saved before there was one)
  heroShield: () => tfHas("tf_p3") || tfHas("tf_end"),   // his shield: the one their captain leaves at the gate, when part 3 is won
  split: () => !!region.room && region.room.id === "field",
  p2Apart: () => !!region.room && region.room.id === "field",
  build: R => { for (const r of TWOFRONTS.rooms) for (const n of [r.strip, r.floor, r.far, r.near, r.fort]) roomImg(n); roomImg("twofronts/city_door_l.png"); roomImg("twofronts/city_door_r.png"); roomImg("twofronts/standard_pole.png"); roomImg("twofronts/standard_banner.png"); return tfBuild(R); }, enter: r => tfEnter(r), update: (dt, r) => tfUpdate(dt, r),
  drawDavid: (d, x, y) => heroDraw(d, x, y), drawBack: camX => tfDrawBack(camX), draw: camX => tfDraw(camX), drawHud: () => tfHud(),
  floor: (r, camX) => r.fort ? tfWall(r, camX) : false,
  stoneHits: s => tfStoneHits(s),
  area: { src: "../maps/area_twofronts.jpg", R: 150, rooms: {   // (Glen's painting, 2026-12-17: the road passes its broken wall just where the level's is)
    court: { trail: [[122, 349], [173, 320], [234, 304], [246, 339], [250, 378]], label: [173, 430] },
    road: { trail: [[253, 387], [288, 416], [358, 451], [493, 481], [576, 470], [640, 442], [717, 419], [826, 397], [896, 368], [922, 352]], label: [422, 525] },
    field: { trail: [[922, 352], [998, 307], [1088, 282], [1126, 261]], label: [1062, 365] } } },
  mapDone: () => tfHas("tf_end"), mapGoal: () => tfGoal(), mapFace: (x, y, s) => { const q = SPR.abishai_idle; if (q) ctx.drawImage(q.img, 42, 74, 78, 78, x, y, s, s); }, mini: (g, r) => { const im = r.fort && roomImg(r.fort); if (im) tfCity(g, im, r.w * T - TF.FORT.W, 0); },
  cardFace: (x, y, s) => tfFace(x, y, s),
};
// the crawl before its first play (region.js CRAWLS)
const TF_CRAWL = ["# Two Fronts", "",
  "David is king over all Israel now.", "He fights from a throne,", "and his men go where he sends them.", "",
  "Word comes that a king has died:", "Nahash, king of Ammon, who was once kind to David.", "So David says,",
  "“I will show kindness to Hanun the son of Nahash,", "as his father showed kindness to me.”", "(2 Samuel 10:2)", "",
  "He sends men to comfort the son.", "But Hanun's princes whisper that they are spies.", "Hanun shaves off half of each man's beard,", "cuts their robes short,", "and sends them home ashamed.", "(2 Samuel 10:3-4)", "",
  "Kindness can be thrown back in your face.", "It was still right to give it.", "",
  "Now Ammon is afraid of what it has done,", "and it hires the armies of Syria.", "(2 Samuel 10:6)",
  "Two armies are waiting.", "David will send two brothers."];

// ---------------------------------------------------------------------------------------------------------------------
// building the rooms
function tfPerson(room, spr, x, dir = 1, show = null, k = 1) { const p = { room, spr, x, y: FOOT, dir, show, k, t: Math.random() * 3 }; tf.people.push(p); return p; }
function tfBuild(R) {
  CRAWLS.twofronts = TF_CRAWL;
  tf.people.length = tf.foes.length = tf.men.length = 0;
  const all = () => !tfTwo();
  let c = R("court");
  ground(c, c + 43);
  tf.king = tfPerson("court", "king_throne_rest", (c + 31) * T, -1, null, TF.K.king);   // (Glen's King David, 12-16, on his throne)
  tf.servant = tfPerson("court", "elder_staff_idle", (c + 26.5) * T, 1, null, 1);
  tf.joabHall = tfPerson("court", "joab_idle", (c + 21) * T, 1, () => all(), TF.K.joab);

  // -- the road: ledges up to the Truth, two scouts, a man behind a shield, and Joab at the end of it
  c = R("road");
  ground(c, c + 127);
  campfire(c + 5, GR - 1);
  oliveRow(c + 10, 16, 5);
  rBreak("jar", "road", c + 19, 16); rBreak("pots", "road", c + 20, 16); rBreak("basket", "road", c + 22, 16);
  // jars up out of his reach: what a thrown spear's for (Glen 12-16: "throw up at high objects")
  rLedge("road", c + TF.HIGH.AT, TF.HIGH.Y, 3); for (let i = 0; i < 3; i++) rBreak(i === 1 ? "basket" : "jar", "road", c + TF.HIGH.AT + i, TF.HIGH.Y / T - 1);
  // up to the left, over the jars: easy to run straight past
  rLedge("road", c + 52, 500, 4); rLedge("road", c + 46, 400, 4); rLedge("road", c + 40, 305, 4); rLedge("road", c + 31, 250, 5);
  oliveRow(c + 47, Math.floor(400 / T) - 1, 2);
  rRelic("tf_truth_kindness", "truth", c + 32, 250 / T - 1, "“I will show kindness to Hanun the son of Nahash, as his father showed kindness to me.” (2 Samuel 10:2)");
  block(c + TF.LEAP.AT, GR - TF.LEAP.H, 3, TF.LEAP.H, 1); for (let x = 0; x < 3; x++) for (let y = 1; y <= TF.LEAP.H; y++) artSolid.add((c + TF.LEAP.AT + x) + "," + (GR - y));   // (Glen 12-16: the men level up) too high for one jump: here he learns the second
  region.walls.push({ room: "road", x0: (c + TF.LEAP.AT) * T, x1: (c + TF.LEAP.AT + 3) * T, top: (GR - TF.LEAP.H) * T, p2: true });   // (Joab, Player 2, climbs it: each man has his own way over)
  rLedge("road", c + 84, 500, 5); oliveRow(c + 85, Math.floor(500 / T) - 1, 3);
  campfire(c + 104, GR - 1);
  oliveRow(c + 96, 16, 4);
  tfFoe("road", "sy", (c + 38) * T, { home: (c + 38) * T, post: true });
  tfFoe("road", "sy", (c + 62) * T, { home: (c + 62) * T, post: true });
  tfFoe("road", "am", (c + 78) * T, { home: (c + 78) * T, post: true, cap: true, hp: 3, small: true });
  tf.joabRoad = tfPerson("road", "joab_idle", (c + 114) * T, -1, () => all(), TF.K.joab);

  // -- the battlefield: flat, the standard in the middle, two ledges over it
  c = R("field");
  ground(c, c + 119);
  rLedge("field", c + 64, 490, 4); rLedge("field", c + 71, 390, 4); rLedge("field", c + 65, 285, 4);
  rRelic("tf_truth_courage", "truth", c + 66, 285 / T - 1, "“Be courageous, and let us be strong for our people, and for the cities of our God; and may the LORD do what seems good to him.” (2 Samuel 10:12)");
  for (const f of ["am", "sy"]) for (let i = 0; i < 4; i++) tf.men.push({ f, i, x: tfMid() + tfSide(f) * (300 + i * 50), dir: tfSide(f), t: Math.random() * 3, v: 0 });
  tf.line.am = tf.line.sy = TF.START;
  if (tfHas("tf_end")) tf.gate = "shut";
}
// the map's marker (levelmap.js): the story's next step
function tfGoal() {
  if (!tfHas("tf_court")) return { room: "court", x: tfX("court", 31), text: "Go to the king. He has had news from Ammon." };
  if (!tfHas("tf_road")) return TWOFRONTS.heroLeap() || david.x > tfX("road", TF.LEAP.AT + 2) ? { room: "road", x: tfX("road", 112), text: "Meet Joab at the end of the road." } : { room: "road", x: tfX("road", TF.LEAP.AT + 1), text: "Follow the road, and find a way over the broken wall." };
  if (!tfHas("tf_end")) return { room: "field", x: tfMid() + 620, text: "Hold the line at the city gate, and help your brother." };
  const left = region.relics.filter(f => f.kind === "truth" && !regionHas("taken", f.id)).length;
  return { text: left ? `The battle is won. ${left === 1 ? "One Truth is" : left + " Truths are"} still out there: look up high.` : "The battle is won, and you found every Truth." };
}
function tfFoe(room, f, x, o = {}) {
  const e = Object.assign({ room, f, x, y: FOOT, dir: -tfSide(f), st: "come", t: 0, at: Math.random() * 3, hp: o.cap ? TF.CAP_HP : TF.HP, inv: 0, alpha: 1, slot: 0, cool: Math.random(), lunged: false }, o);
  tf.foes.push(e); return e;
}
const tfUp = e => e.st !== "flee" && e.st !== "gone";

// ---------------------------------------------------------------------------------------------------------------------
// the story
function tfEnter(r) {
  if (r.id === "road" && tfHas("tf_court")) tfTell("road", "B: thrust your spear. Hold B, then let go: a hard thrust. It breaks through a shield.");
  if (r.id === "field") {
    region.save.at = r.c0 + 70; region.save.atRoom = "field"; region.save.atOff = 70; regionWrite();   // (come back in here, at the standard)
    checkpoint = { x: tfMid(), y: GR * T };
  }
}
const tfKing = s => ({ fn() { tf.king.spr = "king_throne_" + s; tf.king.t = 0; } });   // rest (listening), talk, rise
function tfCourt() {
  regionAdd("taken", "tf_court_seen");
  rPlay([
    tfSay("A servant", "My king, the men you sent to comfort Hanun are on the road home. He shaved off half of their beards and cut their robes short. They are ashamed to be seen."),
    tfKing("talk"),
    tfSay("King David", "“Wait at Jericho until your beards have grown, and then return.” (2 Samuel 10:5)"),
    tfKing("rest"),
    tfSay("A servant", "There is more. Ammon has hired the Syrians to fight beside them. Thousands of them. They are gathering at the city."),
    tfKing("rise"),
    tfSay("", "When David heard of it, he sent Joab, and all the army of the mighty men. (2 Samuel 10:7)"),
    tfSay("Joab", "Abishai. Bring your spear, brother."),
    { fn() { regionAdd("taken", "tf_court"); toast("You are Abishai, Joab's brother. To the road (right)."); } },
  ]);
}
function tfLeap() {   // ours, not the Bible's: how Abishai comes by his second jump
  regionAdd("taken", "tf_leap");
  rPlay([
    tfSay("Abishai", "The wall has come down across the road. One jump won't clear that."),
    tfSay("Abishai", "David used to go over higher than this, when we hid in the wilderness. He kicked off the air itself. Let me try."),
    { fn() { if (typeof chime === "function") chime(3); toast("Abishai can double jump! Jump, then press jump again in the air."); } },
  ]);
}
function tfRoadEnd() {
  regionAdd("taken", "tf_road");
  rPlay([
    tfSay("Joab", "The city is over that rise. Listen. If it goes hard with me, I'll blow my horn."),
    tfSay("Abishai", "And if it goes hard with me, I'll shout for you."),
    { fn() { toast("On to the city (right)."); } },
  ]);
}
function tfVow() {   // 10:8-12, before the battle
  regionAdd("taken", "tf_vow");
  rPlay([
    tfSay("", "The children of Ammon came out, and put the battle in array at the entrance of the gate. The Syrians were by themselves in the field. (2 Samuel 10:8)"),
    tfSay("Abishai", "They're in front of us and behind us!"),
    tfSay("Joab", "“If the Syrians are too strong for me, then you shall help me; but if the children of Ammon are too strong for you, then I will come and help you.” (2 Samuel 10:11)"),
    tfSay("Joab", "“Be courageous, and let us be strong for our people, and for the cities of our God; and may the LORD do what seems good to him.” (2 Samuel 10:12)"),
    { fn() { tfPart(tfNext()); } },
  ]);
}
const tfNext = () => { const i = TF.PARTS.findIndex(p => !tfHas(p.id)); return i < 0 ? TF.PARTS.length - 1 : i; };
function tfPart(i) {   // a part of the battle begins (or begins again)
  const P = TF.PARTS[i]; tf.part = i; tf.on = true; helpT = 0; tf.gate = "open"; tf.over = 0; tf.hornT = 0; tf.callT = 0; tf.horned = false;
  for (const e of tf.foes) if (e.room === "field" && tfUp(e)) e.st = "flee";
  for (const f of ["am", "sy"]) { tf.line[f] = TF.START; tf.sent[f] = tf.out[f] = 0; tf.wait[f] = 0.6; }
  if (tf.joab.st === "help") tf.joab.st = "front";
  if (david.deadT <= 0) david.hearts = david.maxHearts;
  toast(keyWord(P.say));
}
const keyWord = s => s.replace("{x}", SETTINGS.controller === "keyboard" ? "V" : "X");
function tfPartWon() {
  const P = TF.PARTS[tf.part]; regionAdd("taken", P.id); tf.cheerT = 2;
  if (P.last) { tfBreak(); return; }
  if (typeof chime === "function") chime(5);
  if (P.id === "tf_p3") { tfShield(); return; }
  tfPart(tf.part + 1);
}
function tfShield() {   // ours, not the Bible's: how Abishai comes by his shield. He has it for the last part, the hardest
  tf.on = false;
  rPlay([
    { wait: 0.5 },
    tfSay("Abishai", "Their captain ran and left his shield behind. It's a good one."),
    { fn() { toast(`Abishai has a shield! Hold Y to raise it. It stops a blow from the front.`); } }, { wait: 2.6 },
    ...(tfTwo() && p2.who === "joab" ? [tfSay("Joab", "They dropped more than one. I'll take this."), { fn() { toast("Player 2: Joab has a shield too! Hold Y (1 on the number pad) to raise it."); } }, { wait: 2.6 }] : []),
    { fn() { tfPart(tfNext()); } },
  ]);
}
function tfLost(f) {   // a line driven back to the standard: this part again, nothing else lost
  if (tf.over) return; tf.over = 1;
  regionGo(tfMid(), 1, () => {
    for (const e of tf.foes) if (e.room === "field") e.st = "gone";
    tf.line.am = tf.line.sy = TF.START; tf.joab.x = tfMid() - 70; tfPart(tf.part);
    toast(f === "sy" ? "Joab's line broke. He can't hold them alone: go when the horn sounds. Stand again." : "The line at the gate broke. Stand again. Call Joab if they're too strong.");
  });
}
function tfBreak() {   // 10:13-14: the Syrians run, and the Ammonites see it
  tf.on = false; tf.ending = true; const J = tf.joab;
  for (const e of tf.foes) if (e.room === "field" && e.f === "sy" && tfUp(e)) tfRun(e);
  sfx("final_stone", undefined, 0.7);
  rPlay([
    { wait: 1.2 },
    tfSay("", "So Joab and the people who were with him came near to the battle against the Syrians, and they fled before him. (2 Samuel 10:13)"),
    { fn() { regionGo(tfGateX() - 640, 1, () => { tf.line.am = 40; J.x = tfGateX() - 790; J.dir = 1; J.st = "stand"; }); } }, { wait: 0.9 },
    { fn() { for (const e of tf.foes) if (e.room === "field" && e.f === "am" && tfUp(e)) tfRun(e);
      for (let i = 0; i < 4; i++) tfRun(tfFoe("field", "am", tfLineX("am") + 90 + i * 85)); sfx("taunting_yells", undefined, 0.4); } }, { wait: 3.6 },
    { fn() { tf.gate = "shut"; tf.shut = 0.5; sfx("stone_hit", undefined, 1, 0.45); } }, { wait: 0.8 },
    tfSay("", "When the children of Ammon saw that the Syrians had fled, they likewise fled before Abishai, and entered into the city. (2 Samuel 10:14)"),
    tfSay("Abishai", "I couldn't have held them by myself."),
    tfSay("Joab", "Neither could I."),
    tfSay("Abishai", "Then it's as you said. We did our part, and the LORD did what seemed good to him."),
    { fn() { regionAdd("taken", "tf_end"); regionAdd("taken", "g_exit_open"); tf.ending = false; sfx("stage_clear", undefined, 0.6); } }, { wait: 1.6 },
    { fn() { jsceneOpen(false, "tf_david"); } }, { wait: 0.3 },
    { fn() { jsceneOpen(true, "tf_abishai"); } },
  ]);
}

// ---------------------------------------------------------------------------------------------------------------------
// every frame
function tfUpdate(dt, r) {
  const d = david, free = tfFree(), J = tf.joab;
  heroSpeeds();
  if (!free) heroDrop();   // (a scene: he lowers his spear)
  if (tf.shut > 0) tf.shut -= dt;
  swordOut(J, tf.on || J.act > 0, dt);   // (Joab's sword: out for a fight, then back on his belt)
  if (tfTwo() && p2.who === "joab") swordOut(p2, tf.on || !!p2.act || tf.foes.some(e => e.room === r.id && tfUp(e) && Math.abs(e.x - p2.x) < 520), dt);
  if (r.id === "road") { const x0 = tfX("road", TF.HIGH.AT) - 14, x1 = x0 + 3 * T + 28;   // (what falls out of the high jars comes down to him, off the near side of the ledge)
    for (const o of [...region.drops, ...olives]) if (!o.taken && o.falling && o.x > x0 && o.x < x1 && o.y < TF.HIGH.Y + 6) { o.vx = 0; o.x -= 330 * dt; o.y = Math.min(o.y, TF.HIGH.Y - 12); } }
  if (tf.ring) { tf.ring.t += dt; if (tf.ring.t > 1.2) tf.ring = null; }
  if (r.id === "court" && !tfHas("tf_court") && free && d.onGround && d.x > tfX("court", 12)) tfCourt();
  if (r.id === "road" && free && d.x > tfX("road", TF.HIGH.AT - 9) && d.x < tfX("road", TF.HIGH.AT + 4)) tfTell("throw", `Jars, up high. Hold Up and press ${tfR()}: Abishai throws his spear.`);
  if (r.id === "road" && free && d.x > tfX("road", 43) && d.x < tfX("road", 54)) tfTell("flat", `Just ${tfR()}: throw your spear straight ahead. With ${onKeyboard() ? "X" : "B"}, hold Down for a low thrust, Up for a high one.`);
  if (r.id === "road" && tfTwo() && p2.who === "joab" && free && Math.abs(p2.x - tfX("road", TF.LEAP.AT)) < 150) tfTell("climb", "Player 2: hold Up at the wall, and Joab climbs it.");
  if (r.id === "road" && !TWOFRONTS.heroLeap() && free && d.onGround && Math.abs(d.x - tfX("road", TF.LEAP.AT)) < 170) tfLeap();
  if (r.id === "road" && !tfHas("tf_road") && free && d.onGround && d.x > tfX("road", 108)) tfRoadEnd();
  if (r.id === "field") {
    J.on = !tfTwo();
    if (!J.x) J.x = tfMid() - 80;
    if (!tf.on && !tf.ending && !tfHas("tf_end") && free && d.onGround) { if (!tfHas("tf_vow")) tfVow(); else tfPart(tfNext()); }
    if (tf.on && !region.trans && d.deadT <= 0) tfBattle(dt);
    if (tf.on && d.deadT > 0) tf.fell = true;
    if (tf.on && tf.fell && d.deadT <= 0) {   // (down: no life lost here; this part again, from the standard)
      tf.fell = false; tf.falls = (tf.falls || 0) + 1; d.lives++; for (const e of tf.foes) if (e.room === "field") e.st = "gone"; tf.line.am = tf.line.sy = TF.START; tfPart(tf.part); toast("On your feet, Abishai. Stand again.");
    }
    tfMen(dt); tfJoab(dt);
  }
  const fighting = tf.on || r.id === "road";
  for (const e of tf.foes) if (e.room === r.id) tfFoeUpdate(e, dt, fighting && d.deadT <= 0 && !region.trans);
  for (let i = tf.foes.length - 1; i >= 0; i--) if (tf.foes[i].st === "gone") tf.foes.splice(i, 1);
}
function tfBattle(dt) {
  const P = TF.PARTS[tf.part];
  for (const f of ["am", "sy"]) {
    const W_ = P[f], L = tf.foes.filter(e => e.room === "field" && e.f === f && tfUp(e));
    // they come
    tf.wait[f] -= dt;
    if (tf.sent[f] < W_.n && L.length < W_.max && tf.wait[f] <= 0) {
      const cap = W_.cap && tf.sent[f] === 2; tf.sent[f]++; tf.wait[f] = W_.every || TF.EVERY;
      tfFoe("field", f, W_.from ? tfLineX(f) + tfSide(f) * W_.from : tfHome(f), cap ? { cap: true } : {});
      if (cap && f === "am") toast(keyWord("Their captain! His shield stops a light thrust. Hard thrusts, or a brother behind him. Call: {x}."));
    }
    L.sort((a, b) => Math.abs(a.x - tfMid()) - Math.abs(b.x - tfMid())).forEach((e, i) => { e.slot = i; });
    // the push
    const at = L.filter(e => Math.abs(e.x - tfLineX(f)) < 420).reduce((n, e) => n + (e.cap ? TF.CAP_PUSH - (tfTwo() ? 2.5 : 0) : 1), 0), lead = tfLeaders().filter(o => tfAt(o, f)).length;
    if (!L.length && tf.sent[f] >= W_.n) tf.line[f] = Math.min(100, tf.line[f] + TF.EASE * dt);
    else if (at) tf.line[f] += (TF.HOLD + lead * TF.HEART - TF.PRESS * tfDiff().press * at) * dt;
    tf.line[f] = Math.min(100, tf.line[f]);
    if (tf.line[f] <= 0) { tf.line[f] = 0; tfLost(f); return; }
  }
  // Joab's horn
  tf.hornT -= dt; tf.callT -= dt;
  if (tf.line.sy < TF.HORN && tf.hornT <= 0 && !tfAt(david, "sy")) { tf.hornT = 9; tfHorn(); }
  if (tf.part >= 1 && tfAt(david, "sy") && david.x < tfMid() - 300 && tf.foes.some(e => e.f === "sy" && tfUp(e))) regionAdd("taken", "tf_helped");
  // calling him
  if (pressed("x") && (!P2_CHARS[TF_HERO].sling || held("up")) && tf.callT <= 0) { tf.callT = TF.CALL_COOL; tf.ring = { x: david.x, y: david.y - 80, t: 0 }; sfx("taunting_yells", david.x, 0.35, 1.3);
    if (tfTwo()) { toast("Abishai calls for Joab!"); regionAdd("taken", "tf_called"); } else if (tf.joab.st !== "help") { tf.joab.st = "help"; tf.joab.helpT = TF.JOAB.HELP; toast("“I'm coming, brother!”"); } }
  if (tf.line.am < TF.AUTO && !tfTwo() && tf.joab.st !== "help" && tf.line.sy > 35) { tf.joab.st = "help"; tf.joab.helpT = TF.JOAB.HELP; toast("Joab sees your line bending. He's coming!"); }
  if (tfTwo() && pressed2("x") && tf.hornT <= 4) { tf.hornT = 9; tfHorn(); }
  // won: everyone this part sent is gone (the last part: the Syrians)
  const clear = f => tf.sent[f] >= P[f].n && !tf.foes.some(e => e.room === "field" && e.f === f && tfUp(e));
  if (clear("sy") && (P.last || clear("am"))) tfPartWon();
}
function tfHorn() {
  const J = tf.joab; J.hornT = 1.6; tf.ring = { x: tfTwo() ? p2.x : J.x, y: FOOT - 200, t: 0 }; sfx("war_horn", undefined, 0.6);
  toast("Joab's horn! The Syrians are too strong for him. Run to him (left)!");
}
const tfLeaders = () => [david, ...(tfTwo() ? [p2] : tf.joab.on ? [tf.joab] : [])];
const tfAt = (o, f) => Math.abs(o.x - tfLineX(f)) < TF.HEART_R;

// ---- Israel's men: they keep to the line ----
function tfMen(dt) {
  tf.cheerT = Math.max(0, (tf.cheerT || 0) - dt);
  for (const m of tf.men) {
    m.t += dt; const want = tfLineX(m.f) - tfSide(m.f) * (40 + m.i * 52), dx = want - m.x, v = Math.sign(dx) * Math.min(190, Math.abs(dx) * 3);
    m.v = Math.abs(dx) > 6 && !(tf.cheerT > 0) ? v : 0;   // (cheering: they stay where they stood)
    m.x += m.v * dt; m.dir = Math.abs(m.v) > 60 ? Math.sign(m.v) : tfSide(m.f);
  }
}
// ---- Joab, when the game plays him ----
function tfJoab(dt) {
  const J = tf.joab, K = TF.JOAB; if (!J.on) { J.x = p2.x; return; }
  J.t += dt; J.cool -= dt; J.act = Math.max(0, J.act - dt); J.hornT = Math.max(0, (J.hornT || 0) - dt); J.vx = 0;
  if (!tf.on) { if (tf.ending || tfHas("tf_end")) return; J.dir = 1; return; }
  if (J.st === "stand") J.st = "front";
  if (J.hornT > 0) return;   // (he stands to blow it)
  const f = J.st === "help" ? "am" : "sy", side = tfSide(f);
  if (J.st === "help") { J.helpT -= dt; if (tfAt(J, "am")) regionAdd("taken", "tf_called");
    const n = tf.foes.filter(e => e.room === "field" && e.f === "am" && tfUp(e)).length;
    if (J.helpT <= 0 || !n || tf.line.sy < 22) { J.st = "front"; toast("Joab runs back to the Syrians."); } }
  let foe = null; for (const e of tf.foes) if (e.room === "field" && e.f === f && tfUp(e) && Math.abs(e.x - tfLineX(f)) < 420 && (!foe || Math.abs(e.x - J.x) < Math.abs(foe.x - J.x))) foe = e;
  // beside you, he takes the captain from the far side
  const cap = J.st === "help" && tf.foes.find(e => e.room === "field" && e.f === "am" && e.cap && tfUp(e)); if (cap) foe = cap;
  const want = foe ? foe.x - side * (cap ? -90 : 92) : tfLineX(f) - side * 70, dx = want - J.x;
  if (J.act > 0) return;
  if (Math.abs(dx) > 14) { J.vx = Math.sign(dx) * Math.min(K.RUN, Math.max(90, Math.abs(dx) * 4)); J.x += J.vx * dt; J.dir = Math.sign(dx); }
  if (foe && Math.abs(foe.x - J.x) < K.REACH) { J.dir = Math.sign(foe.x - J.x) || J.dir; if (J.cool <= 0) { J.cool = K.HIT; J.act = 0.45; sfx("sling_throw", J.x, 0.3, 0.8); tfHurt(foe, 1, J.x, false); } }
}

// ---- their men ----
function tfTarget(e) {   // who he'd go for: the nearest of the brothers in reach of him
  let best = null;
  for (const o of e.room === "road" ? [david, ...(tfTwo() ? [p2] : [])] : tfLeaders()) {
    if (e.room === "road" && (o.x < tfX("road", TF.LEAP.AT + 1.5)) !== (e.x < tfX("road", TF.LEAP.AT + 1.5))) continue;   // (the wall is between them)
    if (o === tf.joab) continue;   // (Joab, played by the game, trades blows at the line instead)
    const dx = Math.abs(o.x - e.x); if (dx < TF.SEE && Math.abs(o.y - e.y) < 110 && (!best || dx < Math.abs(best.x - e.x))) best = o;
  }
  return best;
}
function tfFoeUpdate(e, dt, live) {
  e.t += dt; e.at += dt; e.inv -= dt; e.cool -= dt; e.v = 0; e.flash = Math.max(0, (e.flash || 0) - dt);
  const go = (x, sp, stop = 10) => { const dx = x - e.x; if (Math.abs(dx) <= stop) return true; e.v = Math.sign(dx) * sp; e.x += Math.sign(dx) * Math.min(Math.abs(dx), sp * dt); e.dir = Math.sign(dx); return false; };
  if (e.st === "flee") {
    const home = e.room === "road" ? e.x + (e.run0 || (e.run0 = Math.sign(e.x - david.x) || 1)) * 500 : tfHome(e.f);
    go(home, TF.FLEE, 4); if (e.room === "road" ? e.t > 1.4 : Math.abs(e.x - home) < 70) { e.alpha -= dt * 2.4; if (e.alpha <= 0) e.st = "gone"; } return;
  }
  if (e.st === "hit" || e.st === "stagger") { if (e.kv) { e.x += e.kv * dt; e.kv *= 0.9; } if (e.t > (e.st === "hit" ? 0.32 : TF.STAGGER)) { e.st = "come"; e.t = 0; } return; }
  if (!live) return;
  const tg = tfTarget(e), near = tg ? Math.abs(tg.x - e.x) : 1e9;
  if (e.st === "wind") { if (e.atk === "line") e.dir = -tfSide(e.f); if (e.t >= TF.WIND * tfDiff().tell) { e.st = "lunge"; e.t = 0; e.lunged = false; e.lx = e.x; } return; }
  if (e.st === "lunge") {
    if (e.atk !== "line" && e.t < 0.16) { const o = e.atk, gap = (o.x - e.x) * e.dir - TF.TIP[e.cap && e.f === "am" ? "amcap" : e.f]; if (gap > 0 && gap < TF.STEP) e.x += e.dir * Math.min(gap, TF.STEP / 0.12 * dt); }   // (he steps in till the point of his spear is on him)
    if (!e.lunged && e.t > 0.1) { e.lunged = true; if (e.atk !== "line") tfStrike(e); else if (Math.random() < 0.5) sfx("stone_hit", e.x, 0.18, 1.5); }
    if (e.t >= TF.LUNGE) { e.st = "rest"; e.t = 0; } return;
  }
  if (e.st === "rest") { if (e.t >= TF.REST * tfDiff().open) { e.st = "come"; e.t = 0; e.cool = 0.3 + Math.random() * 0.7; } return; }
  // a brother turning over in the air above him: he loses sight of him, and stands looking the old way a moment, his back open
  // (a plain jump over him: he watches it go by, and turns as the man lands)
  for (const o of [david, ...(tfTwo() ? [p2] : [])]) { const dx = Math.abs(o.x - e.x); if (o.onGround || e.y - o.y < 70) continue;
    if ((o === david ? david.flipUsed : p2.flipped) && dx < 260) e.lost = TF.LEAP.LOST; else if (dx < 200) return; }
  if (e.lost > 0) { e.lost -= dt; return; }
  // go for a brother, if there's room around him
  const busy = tf.foes.filter(o => o !== e && o.room === e.room && o.atk === tg && ["wind", "lunge"].includes(o.st)).length;
  if (tg && (near < TF.REACH + 40 || e.post || e.slot < 2)) {
    e.dir = Math.sign(tg.x - e.x) || e.dir;
    const gap = TF.REACH - 20 - (e.slot % 2) * 46;   // (two at him don't stand in each other)
    if (near > gap + 4) { go(tg.x, e.cap ? TF.WALK : TF.RUN, gap); return; }
    if (near < gap - 30) { e.x -= e.dir * 80 * dt; }
    if (e.cool <= 0 && busy < TF.TOKENS + (e.cap ? 1 : 0)) { e.st = "wind"; e.t = 0; e.atk = tg; }
    return;
  }
  if (e.post) { if (Math.abs(e.x - e.home) > 12) go(e.home, TF.WALK); return; }
  // or push at the line
  const want = tfLineX(e.f) + tfSide(e.f) * (70 + e.slot * 62);
  if (go(want, Math.abs(want - e.x) > 260 ? TF.RUN : TF.WALK, 16)) { e.dir = -tfSide(e.f); if (e.slot < 2 && e.cool <= 0) { e.st = "wind"; e.t = 0; e.atk = "line"; } }
}
function tfStrike(e) {   // his spear, at one of the brothers
  for (const o of [david, ...(tfTwo() ? [p2] : [])]) {
    const dx = (o.x - (e.lx ?? e.x)) * e.dir; if (dx < -10 || dx > TF.REACH + 14 || Math.abs(o.y - e.y) > 70) continue;
    if (o === david) { const b = david.inv <= 0 && heroBlock(david, e.x, e.cap);
      if (b) { if (b === "parry") { e.st = "stagger"; e.t = 0; e.kv = -e.dir * 160; tfTell("parry", "Just in time! He's off balance. Strike now!"); } continue; }
      if (david.inv <= 0) { const back = RTUNE.HIT.default; RTUNE.HIT.default = tfDiff().hit / DIFF.hit; hurtDavid(e.x); RTUNE.HIT.default = back; } }
    else { const b = p2.inv <= 0 && p2Block(e.x, e.cap); if (b) { if (b === "parry") { e.st = "stagger"; e.t = 0; e.kv = -e.dir * 160; } continue; } }
    if (o === p2 && p2.inv <= 0) { p2.hitT = P2.HIT_T; p2.inv = P2.INV_T; p2.act = null; p2.vx = e.dir * P2.KNOCK; p2.vy = -420; p2.onGround = false; sfx("stone_hit", p2.x, 0.4, 0.7);
      if (tf.on) tf.line[e.f] = Math.max(1, tf.line[e.f] - 4); }   // (Joab has no hearts to lose: his line gives a little)
  }
}
function tfStoneHits(s) {   // a thrust (or Joab's blade, Player 2) lands
  if (!s.sword && s.p2 !== "javelin" && !s.king) return false;   // (Abishai's spear, thrown; a stone from the king's sling)
  const from = s.by === "p1" ? david : p2, p0 = s.king ? s.px : s.x; s.px = s.x;   // (a slung stone is fast: its whole way since the last look, from his body on)
  for (const e of tf.foes) {
    if (!tfUp(e) || e.inv > 0 || !region.room || e.room !== region.room.id) continue;
    const past = (p0 - e.x) * Math.sign(s.x - p0);   // (how far it was past him already)
    if (e.x < Math.min(p0, s.x) - 44 || e.x > Math.max(p0, s.x) + 44 || past > (s.king ? 12 : 44) || s.y < e.y - 125 || s.y > e.y) continue;
    tfHurt(e, s.charged ? 2 : 1, from.x, !!s.charged); return true;
  }
  return false;
}
function tfHurt(e, dmg, fromX, hard) {
  if (e.inv > 0 || !tfUp(e)) return;
  const front = Math.sign(fromX - e.x) === e.dir, guard = e.cap && front && !["lunge", "rest", "stagger"].includes(e.st);
  e.inv = 0.3;
  const spark = (n, col) => { for (let k = 0; k < n; k++) bits.push({ x: e.x + e.dir * 24, y: e.y - 80, vx: (Math.random() - 0.5) * 360, vy: -Math.random() * 300, life: 0.4, color: col }); };
  if (guard && !hard) { spark(8, "#fff0b0"); sfx("stone_hit", e.x, 0.5, 1.7); tfTell("guard", "His shield turned it. Hold B for a hard thrust, or leap over him and strike from behind."); return; }
  e.hp -= guard ? 1 : dmg; spark(7, "#e8c890"); sfx("stone_hit", e.x, 0.55, 0.95); e.flash = 0.12;
  if (e.hp <= 0) { if (fromX === david.x && david.deadT <= 0) david.hearts = Math.min(david.maxHearts, david.hearts + TF.CHEER); tfRun(e); return; }
  e.kv = Math.sign(e.x - fromX) * (hard ? 420 : 200); e.t = 0; e.st = guard ? "stagger" : "hit";
  if (e.cap && e.st === "hit" && !hard) { e.st = "come"; e.kv = 0; }   // (a light blow doesn't stop the captain)
}
function tfRun(e) {   // routed: he drops back and runs for home. Nobody dies
  e.st = "flee"; e.t = 0; e.run0 = 0; e.atk = null;
  if (e.room === "field" && tf.on) { tf.out[e.f]++; tf.line[e.f] = Math.min(100, tf.line[e.f] + (e.cap ? TF.CAP_ROUT : TF.ROUT)); }
}

// ---------------------------------------------------------------------------------------------------------------------
// drawing
const tfOff = (x, m = 260) => x < -m || x > W + m;
function tfDrawFoe(e, camX) {
  const x = e.x - camX; if (tfOff(x)) return;
  const A = e.cap && e.f === "am" ? TF_ART.amcap : TF_ART[e.f], k = (e.cap && e.f === "sy" ? 1.06 : 1) * (e.small ? 0.85 : 1) * A.k;
  const part = ([s, a, b], u) => [s, Math.min(b, a + Math.floor(u * (b - a + 1)))];
  let s = A.idle, i = 0;
  if (e.st === "flee") { s = A.flee; i = frameOf(s, e.at * 1.3); }
  else if (e.st === "wind") [s, i] = part(A.wind, e.t / (TF.WIND * tfDiff().tell));
  else if (e.st === "lunge") [s, i] = part(A.thrust, e.t / TF.LUNGE);
  else if (e.st === "rest") [s, i] = [A.thrust[0], A.thrust[2]];
  else if ((e.st === "hit" || e.st === "stagger") && A.hit) [s, i] = [A.hit, Math.min(3, Math.floor(e.t * 12))];
  else if (Math.abs(e.v || 0) > TF.WALK + 10) { s = A.run; i = frameOf(s, e.at); }
  else if (Math.abs(e.v || 0) > 5) { s = A.walk; i = frameOf(s, e.at); }
  else if (!A.still) i = frameOf(s, e.at);
  if (!SPR[s]) return;
  i = Math.min(i, SPR[s].frames - 1);
  drawSprite(s, i, x + (e.st === "stagger" ? Math.sin(e.t * 40) * 3 : 0), e.y, e.dir, k, Math.max(0, e.alpha) * (e.flash > 0 ? 0.55 : 1));
  if (e.st === "wind" && e.atk !== "line") {   // the warning: a glint over him
    const a = Math.min(1, e.t / 0.2), y = e.y - 150 * k; ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = "#ffdf6b"; ctx.strokeStyle = "#5a2a08"; ctx.lineWidth = 4; ctx.font = "bold 34px Georgia, serif"; ctx.textAlign = "center"; ctx.strokeText("!", x, y); ctx.fillText("!", x, y); ctx.restore();
  }
  if (e.cap && tfUp(e)) { const w = 74, f = Math.max(0, e.hp / (e.small ? 3 : TF.CAP_HP)), y = e.y - 142 * k; ctx.fillStyle = "rgba(0,0,0,0.55)"; ctx.fillRect(x - w / 2 - 2, y - 2, w + 4, 10); ctx.fillStyle = "#d9482e"; ctx.fillRect(x - w / 2, y, w * f, 6); }
}
function tfDrawJoab(camX) {
  const J = tf.joab; if (!J.on) return; const x = J.x - camX; if (tfOff(x)) return;
  let s = "joab_idle", i; const sw = swordSheet(J, Math.abs(J.vx), J.t);
  if (J.act > 0) { s = "joab_slash"; i = Math.min(SPR[s].frames - 1, Math.floor((0.45 - J.act) / 0.45 * SPR[s].frames)); }
  else if (J.hornT > 0) { s = "joab_horn"; i = Math.min(SPR.joab_horn.frames - 1, Math.floor((1.6 - J.hornT) / 1.6 * SPR.joab_horn.frames)); }
  else if (sw) [s, i] = sw;
  else if (Math.abs(J.vx) > 260) { s = "joab_run"; i = frameOf(s, J.t); }
  else if (Math.abs(J.vx) > 10) { s = "joab_walk"; i = frameOf(s, J.t); }
  else i = frameOf(s, J.t);
  drawSprite(s, i, x, FOOT, J.dir);
}
function tfCity(g, im, x, open) {   // the city's wall, its doorway, and its two doors: shut (0) to wide open (1)
  const F = TF.FORT, [a, b, top] = F.GATE, y = F.FOOT - im.naturalHeight, w = (b - a) / 2, h = im.naturalHeight - top;
  if (open > 0) { const d = g.createLinearGradient(0, y + top, 0, F.FOOT); d.addColorStop(0, "#0d0906"); d.addColorStop(1, "#2a1d12"); g.fillStyle = d; g.fillRect(x + a - 3, y + top - 3, 2 * w + 6, h + 3); }   // (the dark inside)
  const k = 1 - open * (1 - F.AJAR), l = roomImg("twofronts/city_door_l.png"), r = roomImg("twofronts/city_door_r.png");
  if (l && r) { g.drawImage(l, x + a, y + top, w * k + 1, h); g.drawImage(r, x + b - w * k, y + top, w * k, h);
    if (open > 0) { g.fillStyle = `rgba(16,9,4,${0.45 * open})`; g.fillRect(x + a, y + top, w * k + 1, h); g.fillRect(x + b - w * k, y + top, w * k, h); } }   // (swung in, out of the sun)
  g.drawImage(im, x, y);
}
function tfWall(r, camX) {   // the city: its wall along the right of the field
  const im = roomImg(r.fort); if (!im) return false;
  const x = Math.round((r.c0 + r.w) * T - TF.FORT.W - camX); if (x > W) return false;
  tfCity(ctx, im, x, tf.shut > 0 ? tf.shut / 0.5 : tf.gate === "open" ? 1 : 0);
  const sh = ctx.createLinearGradient(0, TF.FORT.FOOT - 10, 0, TF.FORT.FOOT + 10); sh.addColorStop(0, "rgba(40,22,10,0)"); sh.addColorStop(0.5, "rgba(40,22,10,0.5)"); sh.addColorStop(1, "rgba(40,22,10,0)"); ctx.fillStyle = sh; ctx.fillRect(x + 18, TF.FORT.FOOT - 10, TF.FORT.W, 20);   // (it sits in the earth)
  return false;   // (the room's ground is still the earth tiles)
}
let tfWallPic = null;
function tfBrokenWall(camX) {   // the wall across the road: the city wall's own stones, its top broken off, a few blocks at its foot
  const x = tfX("road", TF.LEAP.AT) - camX, w = 3 * T, h = TF.LEAP.H * T;
  if (!tfWallPic) {
    const im = roomImg("twofronts/city_wall.png"); if (!im || !im.naturalWidth) return;
    const M = 70, c = tfWallPic = document.createElement("canvas"); c.width = w + M * 2; c.height = h + 40; const g = c.getContext("2d"), y0 = 24;
    const stones = (pts, sx, sy, dx, dy, dw, dh) => { g.save(); g.beginPath(); pts.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.closePath(); g.save(); g.clip(); g.drawImage(im, sx, sy, dw, dh, dx, dy, dw, dh); g.restore(); g.strokeStyle = "rgba(60,36,16,0.55)"; g.lineWidth = 3; g.lineJoin = "round"; g.stroke(); g.restore(); };
    stones([[M, y0 + h], [M - 5, y0 + 130], [M, y0 + 60], [M + 2, y0 + 2], [M + 26, y0 - 4], [M + 30, y0 + 3], [M + 58, y0], [M + 62, y0 - 14], [M + 84, y0 - 12], [M + 88, y0 + 2], [M + w, y0 + 3], [M + w + 4, y0 + 70], [M + w, y0 + 140], [M + w + 5, y0 + h]], 444, 205, M - 8, y0 - 16, w + 16, h + 18);
    const s = g.createLinearGradient(M, 0, M + w, 0); s.addColorStop(0, "rgba(214,150,80,0.20)"); s.addColorStop(0.55, "rgba(170,105,50,0.26)"); s.addColorStop(1, "rgba(80,44,18,0.5)"); g.globalCompositeOperation = "source-atop"; g.fillStyle = s; g.fillRect(0, 0, c.width, c.height);
    g.globalCompositeOperation = "source-over";
    const f = y0 + h; stones([[6, f + 2], [4, f - 24], [12, f - 32], [44, f - 30], [50, f - 20], [49, f + 2]], 444, 290, 0, f - 34, 56, 40); stones([[M + w + 12, f + 2], [M + w + 10, f - 20], [M + w + 40, f - 27], [M + w + 54, f - 16], [M + w + 54, f + 2]], 500, 330, M + w + 6, f - 30, 56, 40);
  }
  if (!tfOff(x)) ctx.drawImage(tfWallPic, Math.round(x - 70), GR * T - h - 24);
}
function tfDrawBack(camX) {
  if (region.room && region.room.id === "road") tfBrokenWall(camX); else roomImg("twofronts/city_wall.png"); roomImg("twofronts/city_door_l.png"); roomImg("twofronts/city_door_r.png");   // (its picture loading before he gets there)
  if (!region.room || region.room.id !== "field") return;
  // Israel's standard, in the middle: where a line breaks if it's pushed this far (Glen's, 12-17; its cloth ripples, more toward its free end)
  const pole = roomImg("twofronts/standard_pole.png"), ban = roomImg("twofronts/standard_banner.png"), F = TF.FLAG; if (!pole || !ban) return;
  const x = Math.round(tfMid() - camX - F.MID), y = FOOT + 6 - pole.naturalHeight; if (tfOff(x)) return;
  ctx.drawImage(pole, x, y); const t = performance.now() / 1000, bw = ban.naturalWidth, bh = ban.naturalHeight;
  for (let k = 0; k < bw; k += 3) { const f = k / bw, dy = Math.sin(t * 3.2 - f * 7) * F.WAVE * f; ctx.drawImage(ban, k, 0, 3, bh, x + F.AT[0] + k, y + F.AT[1] + dy, 3.6, bh); }
}
function tfDraw(camX) {
  const r = region.room; if (!r) return;
  const dt = Math.max(0, Math.min(0.1, (last - (tf.drawn || 0)) / 1000)); tf.drawn = last;   // (their own clock: they keep moving while a talk box holds the stage)
  for (const p of tf.people) {
    p.t += dt;
    if (p.room !== r.id || (p.show && !p.show())) continue; const x = p.x - camX; if (tfOff(x)) continue;
    drawSprite(p.spr, frameOf(p.spr, p.t), x, p.y, p.dir, p.k);
  }
  if (r.id === "field") {
    for (const m of tf.men) { const x = m.x - camX; if (tfOff(x)) continue; const v = Math.abs(m.v), s = v > 120 ? "israel_run" : v > 20 ? "israel_walk" : tf.cheerT > 0 ? "israel_cheer" : tf.on && m.i < 2 ? "israel_jab" : "israel_idle";   // (Glen's, 12-17: the front two jab; all cheer when a part is won)
      drawSprite(s, frameOf(s, m.t), x, FOOT - 2, m.dir); }
  }
  for (const e of tf.foes) if (e.room === r.id) tfDrawFoe(e, camX);
  if (r.id === "field") tfDrawJoab(camX);
  if (tf.ring) { const R = tf.ring, x = R.x - camX; ctx.save(); ctx.strokeStyle = `rgba(255,224,130,${Math.max(0, 1 - R.t / 1.2)})`; ctx.lineWidth = 5; for (let k = 0; k < 3; k++) { const q = R.t * 260 - k * 34; if (q > 0) { ctx.beginPath(); ctx.arc(x, R.y, q, 0, Math.PI * 2); ctx.stroke(); } } ctx.restore(); }
}
function tfHud() {   // the two lines, top middle: the field on the left, the gate on the right, as they lie on the ground
  if (!tf.on || !region.room || region.room.id !== "field") return;
  const y = 24, w = 210, gap = 26, P = TF.PARTS[tf.part], pulse = 0.5 + 0.5 * Math.sin(performance.now() / 130);
  const bar = (f, x, name) => {
    const m = tf.line[f] / 100, low = tf.line[f] < TF.HORN; ctx.save();
    ctx.fillStyle = "rgba(20,12,6,0.72)"; ctx.beginPath(); ctx.roundRect(x - 8, y - 20, w + 16, 58, 8); ctx.fill();
    if (low) { ctx.strokeStyle = `rgba(255,90,60,${pulse})`; ctx.lineWidth = 4; ctx.stroke(); }
    ctx.fillStyle = "#6b2318"; ctx.fillRect(x, y + 4, w, 14); ctx.fillStyle = low ? "#f0a030" : "#4f8fd8"; const fw = w * m; ctx.fillRect(f === "am" ? x : x + w - fw, y + 4, fw, 14);
    ctx.fillStyle = "#fff4d6"; ctx.font = "bold 14px Georgia, serif"; ctx.textAlign = "center"; ctx.fillText(name, x + w / 2, y - 3);
    const left = P[f].n > 100 ? "they keep coming" : `${Math.max(0, P[f].n - tf.out[f])} left`; ctx.font = "12px sans-serif"; ctx.fillStyle = "#e0cfa8"; ctx.fillText(left, x + w / 2, y + 32); ctx.restore();
  };
  bar("sy", W / 2 - gap / 2 - w, "◀ Joab: the Syrians"); bar("am", W / 2 + gap / 2, "Abishai: the gate ▶");
  // trouble off the screen: an arrow to it
  if (!splitS.on) for (const f of ["am", "sy"]) if (tf.line[f] < TF.HORN && !tfAt(david, f)) { const x = f === "am" ? W - 46 : 46, s = tfSide(f), q = pulse * 10; ctx.save(); ctx.translate(x + s * q, H / 2); ctx.scale(s, 1); ctx.fillStyle = "#ffb13b"; ctx.strokeStyle = "#4a1c08"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-24, -30); ctx.lineTo(26, 0); ctx.lineTo(-24, 30); ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.restore(); }
}
function tfFace(x, y, s) {   // (stand-in) his portrait on the card: the head of his idle
  const q = SPR.abishai_idle; if (!q) return; ctx.save(); ctx.beginPath(); ctx.rect(x, y, s, s); ctx.clip(); ctx.drawImage(q.img, 0, 28, q.w, q.w, x - s * 0.1, y, s * 1.2, s * 1.2); ctx.restore();
}
