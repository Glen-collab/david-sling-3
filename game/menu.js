// The title screen, the pause menu and Settings.
//   Title (first thing each time the game is opened): Continue (the game last played) / Choose a game / Scenes (Glen's clips,
//   once reached) / Shepherd's Trial / Settings
//   Choose a game: three saved games, each with a name (main.js SLOT). An empty one asks for a name (letters picked with the
//   D-pad, like Super Mario World) and how hard, then starts. "Erase a game" empties one.
//   Pause (Start in a stage, on a map or in the courtyard): Resume / Settings / Scenes (once one is seen) / Back to the map (or Title screen)
//   Settings: which controller (with a picture of its buttons), set up a controller, music and sound volume
// Settings are saved in localStorage "david3Settings" (SETTINGS in main.js). Up/Down choose, Left/Right change,
// A or Start picks, B goes back.

// (Glen 11-06) Part Two's own title, so it's never mistaken for the first game: his painting goes in title2.jpg; until
// then Gibeah's fields stand in. TITLE: the words on it (draft, for Glen)
const MENU_TITLE_DX = 280;   // px right of the middle: Glen's title painting (12-17) has David on the left
const MENU_TITLE_BG = "../assets/backgrounds/title3.jpg", MENU_TITLE_STANDIN = "../assets/rooms/w8/jerusalem/zion/far.jpg";   // (title3.jpg: Glen's painting)
// (the land map, landmap.js, is where Continue, a new game and a region's gate all go)
const TITLE = { name: "David", part: "PART THREE", sub: "" };   // (its own name: for Glen)
const CONTROLLERS = ["keyboard", "nes", "snes", "xbox", "playstation", "8bitdo"];   // (12-07: Xbox, PlayStation, 8BitDo, as in Part One)
const CONTROLLER_NAMES = { keyboard: "Keyboard", nes: "NES controller", snes: "SNES controller", xbox: "Xbox controller", playstation: "PlayStation controller", "8bitdo": "8BitDo controller" };

// Scenes (title screen): Glen's film clips, to watch again (or show someone) once they've been reached in the game
// intro: a world's whole opening (its film, words and scene, as the game plays it): picking one loads its stage with only
// the opening (?w4intro&scene), and when it ends the page comes back here (main.js SCENE_ONLY). src: a film on its own.
const FILM_CLIPS = [
  { label: "Bethlehem at Dawn", world: "World 1", intro: "w1intro", stage: "1-1", seen: p => !!p.w1intro },
  { label: "Into the Wilderness", world: "World 2", intro: "w2intro", stage: "2-1", seen: p => !!p.w2intro },
  { label: "The Prophet Comes", world: "World 3", intro: "w3intro", stage: "3-1", seen: p => !!p.w3intro },
  { label: "The Anointing", world: "World 3", src: "../assets/video/anointing_closeup.mp4", seen: p => !!(p["3-A"] || {}).cleared },
  { label: "The King Sends for David", world: "World 4", intro: "w4intro", stage: "4-1", seen: p => !!p.w4intro },
  { label: "Forty Days", world: "World 5", intro: "w5intro", stage: "5-1", seen: p => !!p.w5intro },
  { label: "The Army in Fear", world: "World 6", intro: "w6intro", stage: "6-1", seen: p => !!p.w6intro },
  { label: "Saul's Armor", world: "World 7", intro: "w7intro", stage: "7-1", seen: p => !!p.w7intro },
  { label: "The Stones of the Name", world: "World 7", src: "../assets/video/name_stones.mp4", seen: p => !!p.nameVision },
  { label: "Into the Valley", world: "World 8", intro: "w8intro", stage: "8-1", seen: p => !!p.w8intro },
  { label: "The Giant Falls", world: "World 8", src: "../assets/video/giant_fall.mp4", seen: p => !!(p["8-2"] || {}).cleared, fall: true },   // fall: its sounds and music, as in the game (world8.js W8.FALL_CUES)
];
// (Glen 12-07: "on the pause screen can we have where we pick the movie scene if we have opened it? Like in David 1")
//  Part Two's own films, in story order: each world's opening (seen once its crawl is: region.js REGION_FILMS) and the
//  ones in play, each open once its moment is passed in that place's save, or once it has played at all (preFilm.start
//  keeps a list: david3FilmsSeen). [place's save, flag, title, place, file]
const P2_FILMS = [
].map(([key, flag, label, world, file]) => ({ label, world, src: `../assets/video/${file}.mp4`, file, seen: () => p2FilmSeen(key, flag, file),
  get words() { return P2_WORDS[file] || (typeof REGION_FILMS !== "undefined" && REGION_FILMS[key === "w7" && flag === "crawl_ziklag" ? "ziklag" : key] || [])[1] || []; } }));
// (Glen 12-07: "add the words") the words each film has in the game (an opening's are region.js REGION_FILMS'), and for
//  the ones with few or none there, the verse said right after them. [from s, to s, big, small]
const P2_WORDS = {
  film_ramah: [[0.8, 4.4, "Ramah"], [5.0, 9.4, "", "“David fled, and escaped, and came to Samuel to Ramah.” (1 Samuel 19:18)"]],
  film_hebron: [[1.0, 6.0, "King over Judah", "2 Samuel 2:4"]],
  leap_film: [[0.8, 4.4, "The Leap of Faith"], [5.0, 9.4, "", "“For we walk by faith, not by sight.” (2 Corinthians 5:7)"]],
  leap_end: [[1.0, 6.0, "", "“You have enlarged my steps under me, my feet have not slipped.” (Psalm 18:36)"]],
  film_rephaim_valley: [[0.8, 4.4, "The Valley of Rephaim"], [4.8, 9.6, "", "“The Philistines had come and spread themselves in the valley of Rephaim.” (2 Samuel 5:18)"]],
  film_rephaim_ask: [[0.8, 5.4, "", "“Wait for the LORD. Be strong, and let your heart take courage.” (Psalm 27:14)"]],
  ark_enter: [[0.6, 5.4, "The ark comes to Jerusalem", "“…with shouting and with the sound of the trumpet.” (2 Samuel 6:15)"]],
  ark_dance: [[1.0, 6.0, "“David danced before the LORD with all his might.”", "2 Samuel 6:14"]],
};
function p2FilmSeen(key, flag, file) {
  let seen = [], taken = [];
  try { seen = JSON.parse(localStorage.getItem(slotKey("david3FilmsSeen")) || "[]"); } catch (e) {}
  try { taken = (JSON.parse(localStorage.getItem(slotKey("david3Region") + "_" + key) || "{}").taken) || []; } catch (e) {}
  if (typeof REGION_ON !== "undefined" && REGION_ON && REGION.key === key && typeof region !== "undefined" && region.save) taken = region.save.taken || taken;   // (this place: what's in hand now)
  return seen.includes(file) || taken.includes(flag);
}
// the list this game's Scenes shows: Part Two's films (Part One's openings are Part One's: FILM_CLIPS, above)
const sceneList = () => P2_FILMS;
// (Glen, 2026-10-22) every scene open while he added and checked them; off again 2026-10-26 for his level-by-level
// play-through, so each one unlocks when it's reached. true also opens the Shepherd's Trial (every boss) and Gera's range.
const SCENES_ALL_OPEN = false;
const MENU_ROWS = 12;   // (a longer list scrolls: Part Two's Scenes)
// the Shepherd's Trial (trial.js): once the game is beaten; each boss once its stage is cleared
const trialOpen = p => SCENES_ALL_OPEN || !!(p["8-2"] || {}).cleared;
const trialBossOpen = (b, p) => SCENES_ALL_OPEN || !!(p[b.stage] || {}).cleared;
const sceneOpen = (c, p) => SCENES_ALL_OPEN || c.seen(p);
function forgetRegions(n) {   // a game's region saves ("david3Region..._gibeah"): gone with the game
  try { const pre = slotKey("david3Region", n) + "_"; Object.keys(localStorage).filter(k => k.startsWith(pre)).forEach(k => localStorage.removeItem(k)); } catch (e) {}
}
function slotProgress(n) { try { return JSON.parse(localStorage.getItem(slotKey("david3Progress", n)) || "{}"); } catch (e) { return {}; } }
function hasSave(n = SLOT) {
  const p = slotProgress(n); if (Object.keys(p).some(k => /^\d-\d$/.test(k)) || !!p.skills || !!p.olives) return true;
  try { const pre = slotKey("david3Region", n) + "_"; return Object.keys(localStorage).some(k => k.startsWith(pre)); } catch (e) { return false; }   // (Gibeah played)
}
const slotTaken = n => hasSave(n) || !!slotNames()[n];
const slotName = n => slotNames()[n] || `Game ${n}`;
function slotSummary(n) {   // for the Choose a game list: where they are, how far, the sheep, how hard
  const p = slotProgress(n), done = BUILT_STAGES.filter(id => (p[id] || {}).cleared);
  let d = null; try { d = localStorage.getItem(slotKey("david3Difficulty", n)); } catch (e) {}
  const diff = (DIFFICULTY[d] || DIFFICULTY.medium).name;
  if (!done.length) return `Just starting  ·  ${diff}`;
  const top = Math.max(...done.map(id => +id[0])), w = (p[top + "-4"] || {}).cleared ? Math.min(8, top + 1) : top;
  const sheep = done.reduce((s, id) => s + (p[id].sheep || 0), 0);
  return `${(p["8-2"] || {}).cleared ? "The giant is down" : "World " + w}  ·  ${done.length}/32 stages  ·  ${sheep} sheep  ·  ${diff}`;
}
const NAME_MAX = 10;
const NAME_GRID = [[..."ABCDEFGHI"], [..."JKLMNOPQR"], [..."STUVWXYZ", " "], ["back", "done"]];   // the letters on the name screen

const Menu = {
  active: false,
  // first thing when the game opens: the title once per sitting (a stage cleared reloads the page, and that goes straight to the map)
  boot() {
    let seen = false; try { seen = sessionStorage.getItem("david3TitleSeen"); } catch (e) {}
    let back = false; try { back = sessionStorage.getItem("david3ScenesBack"); sessionStorage.removeItem("david3ScenesBack"); } catch (e) {}
    if (back && back !== "1") { location.replace(back); return; }   // an opening watched from a stage's pause menu: back into the stage
    if (back) { this.open("title"); this.go("scenes"); return; }   // back from an opening played from Scenes
    let tback = false; try { tback = sessionStorage.getItem("david3TrialBack"); sessionStorage.removeItem("david3TrialBack"); } catch (e) {}
    if (tback) { this.open("title"); this.go("trial"); return; }   // back from a boss in the Shepherd's Trial
    // (Glen 11-06) Part Two never goes to the first game's journey map: always its own title; Continue goes into Gibeah.
    // Back from Gibeah's gate: the title says so
    // (Glen 11-06) after the title (or out through a region's gate, or "Back to the map"): the land map, landmap.js
    LandMap.load(); if (seen || LAND_ALL) LandMap.open(); else this.open("title");
  },
  open(screen, fromStage = false) {
    this.fromStage = fromStage; this.active = true; this.t = 0; this.msg = null;
    if (screen === "title") {
      if (!this.bg) { this.bg = new Image(); this.bg.onerror = () => { this.bg.onerror = null; this.bg.src = MENU_TITLE_STANDIN; }; this.bg.src = MENU_TITLE_BG + "?v=" + (window.BUILD || 0); }
      this.snap = null;
    } else {   // keep a picture of what's underneath (the game is paused behind the menu)
      this.snap = document.createElement("canvas"); this.snap.width = W; this.snap.height = H;
      this.snap.getContext("2d").drawImage(canvas, 0, 0);
      this.under = typeof LandMap !== "undefined" && LandMap.active ? "landmap" : WorldMap.active ? "map" : Courtyard.active ? "courtyard" : "stage";   // (Glen 11-17: on the land map, no stage is under it: "Start the stage again" there went into Part One)
      WorldMap.active = false; Courtyard.active = false;   // paused; they come back on Resume
      toastTime = 0;   // (a stage's message would sit on top of the menu)
      themeMusic.pause(); mapAmbience.pause();   // paused means quiet: the theme and the hills stop (they fade back in on Resume)
    }
    this.home = screen; this.go(screen);
  },
  go(screen) {
    this.screen = screen; this.sel = screen === "files" ? SLOT - 1 : screen === "newdiff" ? 1 : 0;   // (the game being played; Medium)
    const it = this.items(); while (it[this.sel] && it[this.sel].off) this.sel++;
  },
  close() {
    this.active = false;
    if (this.under === "stage" && typeof resumeMedia === "function") resumeMedia();   // (12-07) what the pause stopped (main.js pauseAllMedia)
    if (this.under === "map") WorldMap.active = true;
    if (this.under === "courtyard") Courtyard.active = true;
    this.under = null;
  },
  leaveTitle(fn) { try { sessionStorage.setItem("david3TitleSeen", "1"); } catch (e) {} this.active = false; this.under = null; fn(); },
  items() {
    const S = SETTINGS;
    if (this.screen === "title") return [
      { label: hasSave() ? `Continue: ${slotName(SLOT)}` : "Continue", off: !hasSave(), act: () => this.pickFile(SLOT) },
      { label: [1, 2, 3].some(slotTaken) ? "Choose a game" : "New game", act: () => this.go("files") },
      { label: "Scenes", off: !sceneList().some(c => sceneOpen(c, loadProgress())), act: () => this.go("scenes") },
      ...(trialOpen(loadProgress()) ? [{ label: "Shepherd's Trial", act: () => this.go("trial") }] : []),
      { label: "Settings", act: () => this.go("settings") },
    ];
    if (this.screen === "files" || this.screen === "erase") {   // the three saved games
      const er = this.screen === "erase", any = [1, 2, 3].some(slotTaken);
      return [...[1, 2, 3].map(n => { const t = slotTaken(n);
                return { label: `${n}   ${t ? slotName(n) : "Empty"}`, value: t ? slotSummary(n) : er ? "" : "New game", off: er && !t,
                         act: er ? () => { this.eraseN = n; this.go("confirm"); } : t ? () => this.pickFile(n) : () => this.startName(n, "new") }; }),
              ...(!er && any ? [{ label: "Erase a game", act: () => this.go("erase") }] : []),
              { label: "Back", act: () => this.go(er ? "files" : "title") }];
    }
    if (this.screen === "newdiff") {   // a new game: how hard (it can be changed later in Settings)
      const desc = { easy: "more hearts and lives, slower bosses", medium: "the game as it was made", hard: "two hearts a hit, tougher bosses" };
      return [...Object.keys(DIFFICULTY).map(k => ({ label: DIFFICULTY[k].name, value: desc[k], act: () => this.startFile(this.nameFor, k) })),
              { label: "Back", act: () => this.go("name") }];
    }
    if (this.screen === "trial") {   // every boss again, no counsel, best times (on this difficulty)
      const p = loadProgress(), best = trialBest(), k = S.difficulty in DIFFICULTY ? S.difficulty : "medium";
      return [...TRIAL_BOSSES.map(b => !trialBossOpen(b, p) ? { label: "Not beaten yet", value: "World " + b.stage[0], off: true }
                                   : { label: b.name, value: (best[b.stage] || {})[k] ? "best " + trialTime(best[b.stage][k]) : "World " + b.stage[0],
                                       act: () => { location.href = `index.html?trial&at=${b.at}#${b.stage}`; } }),
              { label: "Difficulty", value: "◀  " + DIFFICULTY[k].name + "  ▶", lr: d => this.setDifficulty(d), act: () => this.setDifficulty(1) },
              { label: "Back", act: () => this.go(this.home) }];
    }
    if (this.screen === "scenes") {
      const p = loadProgress();
      return [...sceneList().map(c => !sceneOpen(c, p) ? { label: "Not reached yet", value: c.world, off: true }
                                 : { label: c.label, value: c.world, act: () => this.playScene(c) }),
              { label: "Back", act: () => this.go(this.home) }];   // (to the title, or back to Paused)
    }
    if (this.screen === "pause") return [
      { label: "Resume", act: () => this.close() },
      { label: "Settings", act: () => this.go("settings") },
      ...(sceneList().some(c => sceneOpen(c, loadProgress())) ? [{ label: "Scenes", act: () => this.go("scenes") }] : []),   // (Glen) watch a scene again without leaving the stage
      ...(this.under === "stage" && REGION_ON ? [{ label: "Back to your last olive press", act: () => startStage(LEVEL_NAME) },
                                                 { label: `Start ${REGION.name} over`, act: () => this.go("fresh") }]   // (Glen 11-06) a clean run, nothing found
        : this.under === "stage" ? [{ label: "Start the stage again", act: () => startStage(LEVEL_NAME) }] : []),   // stuck somewhere? start over (sheep and olives from this try are lost)
      ...(this.under === "stage" && typeof p2 !== "undefined" && p2.on ? [{ label: "Player 2 leaves", act: () => { p2Leave(); this.close(); } }] : []),   // (Glen 11-09: Player 2 stays for the whole game once in; this lets them out)
      this.under === "stage" && TRIAL ? { label: "Leave the Trial", act: () => { try { sessionStorage.setItem("david3TrialBack", "1"); } catch (e) {} location.href = "index.html"; } }
      : this.under === "stage" && REGION_ON ? { label: "Back to the map", act: () => { try { sessionStorage.setItem("david3TitleSeen", "1"); } catch (e) {} location.href = "index.html"; } }   // (Glen 11-06: Part Two's land map, never the first game's)
      : this.under === "stage" ? { label: "Back to the map", act: () => backToMap() }
                             : { label: "Title screen", act: () => { this.under = null; this.open("title"); } },
    ];
    if (this.screen === "settings") {
      const cyc = d => { S.controller = CONTROLLERS[(CONTROLLERS.indexOf(S.controller) + d + CONTROLLERS.length) % CONTROLLERS.length]; saveSettings(); };
      const vol = (k, d) => { S[k] = Math.max(0, Math.min(10, S[k] + d)); saveSettings(); if (k === "sfx") chime(S.sfx % 8); };
      return [
        { label: "Controller", value: "◀  " + CONTROLLER_NAMES[S.controller] + "  ▶", lr: cyc, act: () => this.go("controls") },
        { label: "Show the buttons", act: () => this.go("controls") },
        { label: "Set up a controller", act: () => { if (readPad()) startSetup(); else this.msg = "Press a button on the controller first, so the browser can see it."; } },
        { label: "Difficulty", value: "◀  " + DIFFICULTY[S.difficulty in DIFFICULTY ? S.difficulty : "medium"].name + "  ▶", lr: d => this.setDifficulty(d), act: () => this.setDifficulty(1) },
        { label: "Music", bar: S.music, lr: d => vol("music", d) },
        { label: "Sounds", bar: S.sfx, lr: d => vol("sfx", d) },
        { label: "Back", act: () => this.go(this.home) },
      ];
    }
    if (this.screen === "fresh") return [   // the region from the very start: its save (rooms, finds, strength, Journal) is emptied
      { label: "No, keep playing", act: () => this.go("pause") },
      { label: "Yes, start over", act: () => { try { localStorage.removeItem(regionSaveKey()); } catch (e) {} startStage(LEVEL_NAME); } },
    ];
    if (this.screen === "confirm") return [   // erase a game
      { label: "No, keep it", act: () => this.go("files") },
      { label: "Yes, erase it", act: () => this.eraseFile(this.eraseN) },
    ];
    return [{ label: "Back", act: () => this.go("settings") }];   // controls
  },
  setDifficulty(d) {   // Easy / Medium / Hard (main.js DIFFICULTY); it takes hold at the next stage
    const ks = Object.keys(DIFFICULTY), i = Math.max(0, ks.indexOf(SETTINGS.difficulty));
    SETTINGS.difficulty = ks[(i + d + ks.length) % ks.length]; saveSettings();
    this.msg = { easy: "Easy: more hearts and lives, and the bosses give you longer to read them.", medium: "Medium: the game as it was made to be played.",
                 hard: "Hard: every hit costs two hearts, fewer lives, and the bosses are quicker and tougher." }[SETTINGS.difficulty]
      + (this.under === "stage" ? " (From the next stage.)" : "");
  },
  playScene(c) {   // full screen, start to finish; A, B or Start stops it
    if (c.intro) {   // an opening is played by the game itself, so it leaves the page; from a stage, it asks first
      let back = "1";
      if (this.under === "stage") {
        if (this.armed !== c || !this.msg) { this.armed = c; this.msg = "This one leaves the stage. You'll come back at your last campfire. Press A again to watch it."; return; }
        const u = new URLSearchParams(location.search); u.set("at", Math.max(3, Math.floor(checkpoint.x / T)));
        back = `index.html?${u}${location.hash}`;   // (when it ends: back into the stage, at the campfire)
      }
      try { sessionStorage.setItem("david3ScenesBack", back); } catch (e) {}
      location.href = `index.html?${c.intro}&scene#${c.stage}`; return;
    }
    if (!this.clip) this.clip = Object.assign(document.createElement("video"), { muted: true, playsInline: true, preload: "auto" });
    this.clip.src = c.src + "?v=" + (window.BUILD || 0); this.clip.currentTime = 0; this.clip.play().catch(() => {});
    themeMusic.pause(); this.playing = c; this.playT = 0; this.cue = 0;
    if (c.fall && typeof FALL_MUSIC !== "undefined") {   // the giant's fall: the clip is silent, so its music comes in with it
      FALL_MUSIC.currentTime = 0; FALL_MUSIC.volume = fallMusicVol(0);
      if (FALL_MUSIC.fallback) { FALL_MUSIC.playbackRate = W8.FALL_MUSIC_RATE; FALL_MUSIC.preservesPitch = false; }
      FALL_MUSIC.play().catch(() => {});
    }
  },
  stopScene() {
    if (this.clip) this.clip.pause();
    if (this.playing && this.playing.fall) {   // (Glen) its music, and the slowed thunder still ringing after the clip ends
      if (typeof FALL_MUSIC !== "undefined") FALL_MUSIC.pause();
      for (const a of sfxAll) if (!a.paused) a.pause();
    }
    this.playing = null;
  },
  // ---- the three saved games ----
  pickFile(n) {   // play a saved game (one saved before games had names asks for one first)
    if (!slotNames()[n]) { this.startName(n, "play"); return; }
    if (n === SLOT) { this.leaveTitle(() => LandMap.open()); return; }   // (Glen 11-06: Part Two's land map, never the first game's)
    this.switchTo(n);
  },
  switchTo(n) {   // every game's numbers are read when the page loads, so another game is a fresh page (straight to its map)
    try { localStorage.setItem("david3Slot", n); sessionStorage.setItem("david3TitleSeen", "1"); } catch (e) {}
    this.active = false; location.href = "index.html";
  },
  startFile(n, diff) {   // a new game in an empty file: its name, how hard, and off to the journey map
    for (const k of SLOT_KEYS) try { localStorage.removeItem(slotKey(k, n)); } catch (e) {}
    forgetRegions(n);
    setSlotName(n, this.name);
    try { localStorage.setItem(slotKey("david3Difficulty", n), diff); } catch (e) {}
    this.switchTo(n);   // (to the land map: Gibeah lit)
  },
  eraseFile(n) {
    const who = slotName(n);
    for (const k of SLOT_KEYS) try { localStorage.removeItem(slotKey(k, n)); } catch (e) {}
    forgetRegions(n);
    setSlotName(n, null);
    this.go("files"); this.msg = `${who}'s game is erased.`;
  },
  startName(n, then) { this.nameFor = n; this.nameThen = then; this.name = ""; this.gx = 0; this.gy = 0; this.go("name"); },
  nameDone() {
    this.name = this.name.trim();
    if (!this.name) { this.msg = "Pick at least one letter."; return; }
    if (this.nameThen === "play") { setSlotName(this.nameFor, this.name); this.pickFile(this.nameFor); }
    else this.go("newdiff");
  },
  nameUpdate() {   // the D-pad picks a letter, A adds it, B takes one back, Start is done
    const G = NAME_GRID, row = () => G[this.gy];
    const lr = d => { this.gx = (this.gx + d + row().length) % row().length; chime(1); };
    const ud = d => {
      const fx = (this.gx + 0.5) / row().length;   // keep to the same side of the grid
      this.gy = (this.gy + d + G.length) % G.length; this.gx = Math.min(row().length - 1, Math.floor(fx * row().length)); chime(1);
    };
    if (pressed("left")) lr(-1);
    if (pressed("right")) lr(1);
    if (pressed("up")) ud(-1);
    if (pressed("down")) ud(1);
    const back = () => { if (this.name) { this.name = this.name.slice(0, -1); chime(2); } else this.go("files"); };
    if (pressed("start")) { chime(4); this.nameDone(); return; }
    if (pressed("b")) { back(); return; }
    if (pressed("a")) {
      const c = row()[this.gx]; this.msg = null;
      if (c === "back") { back(); return; }
      if (c === "done") { chime(4); this.nameDone(); return; }
      if (this.name.length >= NAME_MAX) { this.msg = `${NAME_MAX} letters at most.`; return; }
      if (c === " " && (!this.name || this.name.endsWith(" "))) return;   // (no space first, or two together)
      this.name += !this.name || this.name.endsWith(" ") ? c : c.toLowerCase(); chime(4);   // Glen, not GLEN
    }
  },
  drawName() {
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffe08a"; ctx.font = "bold 44px Georgia, serif"; ctx.fillText("What's your name?", W / 2, 130);
    ctx.fillStyle = "#e9dcc4"; ctx.font = "18px sans-serif"; ctx.fillText(`Game ${this.nameFor}`, W / 2, 162);
    ctx.fillStyle = "rgba(25,14,6,0.72)"; ctx.beginPath(); ctx.roundRect(W / 2 - 330, 186, 660, 80, 14); ctx.fill();
    ctx.fillStyle = "#fff6e2"; ctx.font = "bold 48px Georgia, serif";
    const nw = ctx.measureText(this.name).width; ctx.fillText(this.name, W / 2, 244);
    if (this.name.length < NAME_MAX && Math.floor(this.t * 2) % 2 === 0) { ctx.fillStyle = "#ffd166"; ctx.fillRect(W / 2 + nw / 2 + 4, 250, 28, 4); }
    const cell = 72, gx0 = W / 2 - 4 * cell, gy0 = 340;
    ctx.fillStyle = "rgba(25,14,6,0.72)"; ctx.beginPath(); ctx.roundRect(W / 2 - 360, gy0 - 56, 720, 4 * cell + 34, 16); ctx.fill();
    keyWordsOff = true;   // (these are letters to pick, not buttons: main.js keyWords must leave "A" an A)
    NAME_GRID.forEach((r, y) => r.forEach((c, x) => {
      const on = y === this.gy && x === this.gx, wide = r.length === 2;
      const cx = wide ? W / 2 + (x ? 140 : -140) : gx0 + x * cell, cy = gy0 + y * cell, bw = wide ? 240 : 60;
      if (on) { ctx.fillStyle = "rgba(255,210,110,0.25)"; ctx.beginPath(); ctx.roundRect(cx - bw / 2, cy - 40, bw, 54, 10); ctx.fill(); }
      ctx.fillStyle = on ? "#ffe08a" : "#f3ead8"; ctx.font = `${on ? "bold " : ""}${wide || c === " " ? 23 : 32}px sans-serif`;
      ctx.fillText(c === "back" ? "◀ Take one back" : c === "done" ? "Done ✓" : c === " " ? "space" : c, cx, cy);
    }));
    keyWordsOff = false;
    if (this.msg) { ctx.fillStyle = "#ffd166"; ctx.font = "17px sans-serif"; ctx.fillText(this.msg, W / 2, gy0 + 4 * cell + 8); }
  },
  update(dt) {
    this.t += dt;
    if (setup.active) return;
    if (this.playing) {
      this.playT += dt;
      if (this.playing.fall && typeof W8 !== "undefined") {   // the sounds on the giant's fall, at their times in the clip
        const vt = this.clip.currentTime;
        FALL_MUSIC.volume = fallMusicVol(vt); if (FALL_MUSIC.volume === 0 && vt > W8.FALL_MUSIC_ENV[W8.FALL_MUSIC_ENV.length - 1][0]) FALL_MUSIC.pause();
        while (this.cue < W8.FALL_CUES.length && W8.FALL_CUES[this.cue][0] <= vt) { const [, name, vol, rate] = W8.FALL_CUES[this.cue++]; sfx(name, undefined, vol, rate); }
      }
      if ((this.playT > 0.4 && (pressed("a") || pressed("b") || pressed("start"))) || (this.clip.ended && this.playT > 1.5)) this.stopScene();
      return;
    }
    if (this.screen === "name") { this.nameUpdate(); return; }
    const it = this.items();
    const move = d => { let i = this.sel; do { i = (i + d + it.length) % it.length; } while (it[i].off && i !== this.sel); this.sel = i; this.msg = null; chime(1); };
    if (pressed("down")) move(1);
    if (pressed("up")) move(-1);
    const cur = it[this.sel];
    if (cur && cur.lr && pressed("left")) cur.lr(-1);
    if (cur && cur.lr && pressed("right")) cur.lr(1);
    if ((pressed("a") || pressed("start")) && cur && !cur.off && cur.act) { chime(4); cur.act(); return; }
    if (this.screen === "controls" && (pressed("left") || pressed("right"))) {
      SETTINGS.controller = CONTROLLERS[(CONTROLLERS.indexOf(SETTINGS.controller) + (pressed("right") ? 1 : -1) + CONTROLLERS.length) % CONTROLLERS.length]; saveSettings();
    }
    if (pressed("b")) {
      if (this.screen === "controls") this.go("settings");
      else if (this.screen === "confirm" || this.screen === "erase") this.go("files");
      else if (this.screen === "fresh") this.go("pause");
      else if (this.screen === "newdiff") this.go("name");
      else if (this.screen === "settings" || this.screen === "files" || this.screen === "scenes" || this.screen === "trial") this.go(this.home);
      else if (this.screen === "pause") this.close();
    }
  },
  // ---- drawing ----
  draw() {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
    ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H);
    if (this.playing) {
      const v = this.clip;
      if (v.videoWidth && v.readyState >= 2) { const s = Math.min(W / v.videoWidth, H / v.videoHeight); ctx.drawImage(v, (W - v.videoWidth * s) / 2, (H - v.videoHeight * s) / 2, v.videoWidth * s, v.videoHeight * s); }
      const w = this.playing.words;
      if (w && w.length && typeof drawFilmWords === "function") {   // (12-07) its words, as in the game; the hint up out of their way
        drawFilmWords(w, v.currentTime);
        const a = Math.max(0, 1 - Math.max(0, this.playT - 2.5));
        if (a > 0) { ctx.globalAlpha = a; ctx.textAlign = "right"; ctx.font = "15px sans-serif"; ctx.fillStyle = "#fff4d6"; ctx.fillText(keyText("A: stop"), W - 16, 26); ctx.globalAlpha = 1; }
        ctx.restore(); return;
      }
      const a = Math.max(0, 1 - Math.max(0, this.playT - 2.5));   // the name and the hint, then out of the way
      if (a > 0) { ctx.globalAlpha = a; ctx.textAlign = "center"; ctx.font = "italic 24px Georgia, serif"; ctx.fillStyle = "#fff4d6"; ctx.fillText(this.playing.label, W / 2, H - 40); ctx.font = "15px sans-serif"; ctx.fillText(keyText("A: stop"), W / 2, H - 16); ctx.globalAlpha = 1; }
      ctx.restore(); return;
    }
    if (this.snap) { ctx.drawImage(this.snap, 0, 0); ctx.fillStyle = "rgba(10,6,2,0.62)"; ctx.fillRect(0, 0, W, H); }
    else if (this.bg && this.bg.naturalWidth) {
      // a very slow push in, like a film opening
      const img = this.bg, s = Math.max(W / img.naturalWidth, H / img.naturalHeight) * (1.02 + 0.03 * Math.min(1, this.t / 40));
      ctx.drawImage(img, (W - img.naturalWidth * s) / 2, (H - img.naturalHeight * s) / 2, img.naturalWidth * s, img.naturalHeight * s);
      if (this.screen !== "title") { ctx.fillStyle = "rgba(10,6,2,0.45)"; ctx.fillRect(0, 0, W, H); }   // settings over it: dimmer
      const g = ctx.createLinearGradient(0, H * 0.75, 0, H); g.addColorStop(0, "rgba(10,6,2,0)"); g.addColorStop(1, "rgba(10,6,2,0.5)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
    ctx.textAlign = "center";
    if (this.screen === "controls") { keyWordsOff = true; try { this.drawControls(); } finally { keyWordsOff = false; } ctx.restore(); return; }   // (written for each controller already)
    if (this.screen === "name") { this.drawName(); this.drawHint(); ctx.restore(); return; }
    const title = this.screen === "title" || (this.screen === "confirm");
    ctx.save(); if (this.screen === "title") ctx.translate(MENU_TITLE_DX, 0);   // (the name and the list stand to the right of David)
    if (title) {
      // gold letters with a dark outline and a soft glow, so they read against the bright sunset sky
      ctx.lineJoin = "round"; ctx.shadowColor = "rgba(60,30,5,0.6)"; ctx.shadowBlur = 18;
      ctx.font = "bold 96px Georgia, serif"; ctx.lineWidth = 10; ctx.strokeStyle = "#4a2a10"; ctx.strokeText(TITLE.name, W / 2, 130);
      ctx.shadowBlur = 0; ctx.fillStyle = "#ffd76a"; ctx.fillText(TITLE.name, W / 2, 130);
      // PART TWO: spaced capitals between two gold rules, then the subtitle
      ctx.font = "bold 26px Georgia, serif"; if ("letterSpacing" in ctx) ctx.letterSpacing = "8px";
      ctx.lineWidth = 6; ctx.strokeText(TITLE.part, W / 2, 172); ctx.fillStyle = "#ffd76a"; ctx.fillText(TITLE.part, W / 2, 172);
      const pw = ctx.measureText(TITLE.part).width; if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
      ctx.strokeStyle = "#4a2a10"; ctx.lineWidth = 6; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.moveTo(W / 2 + sx * (pw / 2 + 16), 163); ctx.lineTo(W / 2 + sx * (pw / 2 + 110), 163); ctx.stroke(); }
      ctx.strokeStyle = "#ffd76a"; ctx.lineWidth = 2.5; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.moveTo(W / 2 + sx * (pw / 2 + 16), 163); ctx.lineTo(W / 2 + sx * (pw / 2 + 110), 163); ctx.stroke(); }
      ctx.strokeStyle = "#4a2a10"; ctx.font = "italic bold 36px Georgia, serif"; ctx.lineWidth = 7; ctx.strokeText(TITLE.sub, W / 2, 218);
      ctx.fillStyle = "#fff4d6"; ctx.fillText(TITLE.sub, W / 2, 218);
    } else {
      ctx.fillStyle = "#ffe08a"; ctx.font = "bold 44px Georgia, serif"; ctx.fillText(this.screen === "pause" ? "Paused" : this.screen === "fresh" ? `Start ${REGION.name} over?` : this.screen === "scenes" ? "Scenes" : this.screen === "trial" ? "The Shepherd's Trial"
                 : this.screen === "files" ? "Choose a game" : this.screen === "erase" ? "Erase which game?" : this.screen === "newdiff" ? `How hard, ${this.name}?` : "Settings", W / 2, 150);
      if (this.screen === "newdiff") { ctx.fillStyle = "#e9dcc4"; ctx.font = "18px sans-serif"; ctx.fillText("You can change it later in Settings.", W / 2, 182); }
      if (this.screen === "trial") { ctx.fillStyle = "#e9dcc4"; ctx.font = "18px sans-serif"; ctx.fillText("Every fight again. No counsel, no help. How fast can you do it?", W / 2, 182); }
    }
    if (this.screen === "fresh") {
      ctx.fillStyle = "#fff"; ctx.font = "22px sans-serif";
      ctx.fillText(`Start ${REGION.name} over from the fields? Everything found, the rooms explored, strength and the Journal start again.`, W / 2, 320);
    }
    if (this.screen === "confirm") {
      ctx.fillStyle = "#fff"; ctx.font = "22px sans-serif";
      ctx.fillText(`Erase ${slotName(this.eraseN)}'s game? Stages, sheep, olives, skills and Trial times will all be gone.`, W / 2, 320);
    }
    // the list
    const sc = ["scenes", "trial", "files", "erase", "newdiff"].includes(this.screen), it = this.items(), rowH = this.screen === "trial" ? 40 : this.screen === "scenes" ? 35 : sc ? 44 : 54, top = this.screen === "confirm" || this.screen === "fresh" ? 380 : title ? 330 : this.screen === "trial" ? 234 : ["files", "erase", "newdiff"].includes(this.screen) ? 250 : this.screen === "scenes" ? 206 : sc ? 200 : 220;
    const bw = this.screen === "files" || this.screen === "erase" ? 820 : this.screen === "settings" || sc ? 620 : 420;
    ctx.fillStyle = "rgba(25,14,6,0.72)"; ctx.beginPath(); ctx.roundRect(W / 2 - bw / 2, top - 40, bw, (sc && it.length > MENU_ROWS ? MENU_ROWS : it.length) * rowH + 30, 16); ctx.fill();
    const rows = sc && it.length > MENU_ROWS ? MENU_ROWS : it.length, off = rows < it.length ? Math.max(0, Math.min(it.length - rows, this.sel - Math.floor(rows / 2))) : 0;   // (12-07: Part Two's long list scrolls)
    ctx.fillStyle = "#e9dcc4"; ctx.font = "18px sans-serif"; ctx.textAlign = "left";   // (beside the list: more above, more below)
    if (off > 0) ctx.fillText("▲ more", W / 2 + bw / 2 + 14, top);
    if (off + rows < it.length) ctx.fillText("▼ more", W / 2 + bw / 2 + 14, top + (rows - 1) * rowH);
    ctx.textAlign = "center";
    it.forEach((m, i) => {
      if (i < off || i >= off + rows) return;
      const y = top + (i - off) * rowH, on = i === this.sel;
      if (on) { ctx.fillStyle = "rgba(255,210,110,0.18)"; ctx.beginPath(); ctx.roundRect(W / 2 - bw / 2 + 12, y - (sc ? 28 : 30), bw - 24, sc ? 38 : 44, 10); ctx.fill(); }
      ctx.fillStyle = m.off ? "rgba(255,255,255,0.3)" : on ? "#ffe08a" : "#f3ead8";
      ctx.font = `${on ? "bold " : ""}${sc ? 23 : 26}px sans-serif`;
      const twoCol = this.screen === "settings" || sc;
      ctx.textAlign = twoCol ? "left" : "center";
      ctx.fillText((on ? "▸ " : "") + m.label, twoCol ? W / 2 - bw / 2 + 36 : W / 2, y);
      if (m.value) { ctx.textAlign = "right"; ctx.font = "22px sans-serif"; ctx.fillText(m.value, W / 2 + bw / 2 - 30, y); }
      if (m.bar !== undefined) {   // ten little stones for the volume
        for (let k = 0; k < 10; k++) {
          ctx.fillStyle = k < m.bar ? (on ? "#ffd166" : "#e9dcc4") : "rgba(255,255,255,0.15)";
          ctx.beginPath(); ctx.ellipse(W / 2 + 40 + k * 24, y - 8, 9, 7, 0, 0, Math.PI * 2); ctx.fill();
        }
        if (on) { ctx.fillStyle = "#ffe08a"; ctx.textAlign = "left"; ctx.font = "20px sans-serif"; ctx.fillText("◀", W / 2 + 4, y - 1); ctx.fillText("▶", W / 2 + 280, y - 1); }
      }
      ctx.textAlign = "center";
    });
    ctx.restore();
    // under the list
    ctx.font = "17px sans-serif"; ctx.fillStyle = "#e9dcc4";
    let y = top + (sc && it.length > MENU_ROWS ? MENU_ROWS : it.length) * rowH + 30;
    if (this.screen === "settings") {
      const p = readPad();
      ctx.fillText(p ? `A controller is plugged in${mapFor(p) ? " and set up ✓" : ": choose \"Set up a controller\""}` : "No controller seen yet (press a button on it so the browser sees it).", W / 2, y); y += 26;
    }
    if (this.msg) { const mw = ctx.measureText(this.msg).width + 40; ctx.fillStyle = "rgba(25,14,6,0.78)"; ctx.beginPath(); ctx.roundRect(W / 2 - mw / 2, y - 22, mw, 32, 10); ctx.fill();   // (readable over the painting)
      ctx.fillStyle = "#ffd166"; ctx.fillText(this.msg, W / 2, y); }
    if (!audioUnlocked && this.screen === "title") { ctx.fillStyle = "#ffe08a"; ctx.fillText("Click the game once to turn on sound", W / 2, H - 56); }
    this.drawHint();
    ctx.restore();
  },
  drawHint() {
    ctx.textAlign = "center"; ctx.fillStyle = "rgba(10,6,2,0.9)"; ctx.fillRect(0, H - 46, W, 46);
    ctx.fillStyle = "rgba(255,240,215,0.8)"; ctx.font = "15px sans-serif";
    keyWordsOff = true; ctx.fillText(this.hint(), W / 2, H - 18); keyWordsOff = false;   // (the hint has its own keyboard words)
  },
  hint() {
    const k = controllerKind() === "keyboard";
    if (this.screen === "name") return k ? "Arrows: choose a letter    Z: add it    X: take one back    Enter: done" : "D-pad: choose a letter    A: add it    B: take one back    Start: done";
    return k ? "Arrows: choose    Left / Right: change    Z or Enter: OK    X: back" : "D-pad: choose    Left / Right: change    A: OK    B: back";
  },
  // a picture of the chosen controller and what each button does
  drawControls() {
    const c = SETTINGS.controller;
    // (12-07) Part Two's buttons: the sword, the shield, the harp and the bow have their own; Select is the map and card
    const rows = c === "keyboard" ? [
      ["Arrows (or W A S D)", "Walk. Keep holding to run"],
      ["Z or Space", "Jump (A). Down + Z: roll"],
      ["X", "Throw a stone (B). Up + X throws up"],
      ["V", "The sword (X), once David has one"],
      ["G", "The shield (Y): hold it"],
      ["Q", "Sit and play the harp (L)"],
      ["B", "The bow (R). Up + B shoots high"],
      ["Shift", "The map and David's card (Select)"],
      ["Enter or Esc", "Pause and settings (Start)"],
    ] : PAD_NAMES[c] ? this.modernRows(c) : [
      ["D-pad", "Walk. Keep holding to run"],
      ["A", "Jump. Down + A: roll"],
      ["B", "Throw a stone. Up + B throws up"],
      [c === "snes" ? "X" : "(no X)", "The sword, once David has one"],
      [c === "snes" ? "Y" : "(no Y)", "The shield: hold it"],
      ["L", "Sit and play the harp"],
      ["R", "The bow. Up + R shoots high"],
      ["Select", "The map and David's card"],
      ["Start", "Pause and settings"],
    ];
    ctx.fillStyle = "rgba(10,6,2,0.55)"; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "rgba(25,14,6,0.8)"; ctx.beginPath(); ctx.roundRect(636, 150, 610, 20 + rows.length * 46, 16); ctx.fill();
    ctx.fillStyle = "#ffe08a"; ctx.font = "bold 40px Georgia, serif"; ctx.fillText("◀  " + CONTROLLER_NAMES[c] + "  ▶", W / 2, 90);
    if (c === "nes") this.drawNES(330, 300); else if (c === "snes") this.drawSNES(330, 300); else if (PAD_NAMES[c]) this.drawModern(330, 300, c); else this.drawKeys(330, 300);
    if (PAD_NAMES[c]) {   // (any button can do any move)
      ctx.fillStyle = "rgba(255,240,215,0.85)"; ctx.font = "17px sans-serif"; ctx.textAlign = "center";
      ctx.fillText("Want other buttons? Settings, then \"Set up a controller\":", 330, 470);
      ctx.fillText("press the button you want for each move.", 330, 494);
    }
    ctx.textAlign = "left";
    rows.forEach(([b, what], i) => {
      const y = 182 + i * 46;
      ctx.fillStyle = "#ffe08a"; ctx.font = "bold 21px sans-serif"; ctx.fillText(b, 660, y);
      ctx.fillStyle = "#f3ead8"; ctx.font = "19px sans-serif"; ctx.fillText(what, 660, y + 22);
    });
    ctx.textAlign = "center"; ctx.fillStyle = "rgba(255,240,215,0.75)"; ctx.font = "15px sans-serif";
    ctx.fillText("Left / Right: another controller    A or B: back", W / 2, H - 22);
  },
  // (12-07, Part One's 11-23) Xbox / PlayStation / 8BitDo: the rows name the buttons as this controller is set up (or the defaults)
  modernRows(c) {
    const p = readPad(), pad = p && padFamily(p) === c ? p : null;   // (its own setup only if that kind of pad is the one plugged in)
    const n = a => padButtonName(c, a, pad) || "(none)";
    const b2 = !pad || !mapFor(pad) ? PAD_DEFAULTS[c].b2 : undefined;
    return [
      ["D-pad or left stick", "Walk. Keep holding to run"],
      [n("a"), `Jump. Down + ${n("a")}: roll`],
      [n("b") + (b2 !== undefined ? `  (or ${PAD_NAMES[c][b2]})` : ""), "Throw a stone. Up + throw aims up"],
      [n("x"), "The sword, once David has one"],
      [n("y"), "The shield: hold it"],
      [n("l"), "Sit and play the harp"],
      [n("r"), "The bow. Up + bow shoots high"],
      [n("select"), "The map and David's card"],
      [n("start"), "Pause and settings"],
    ];
  },
  drawModern(cx, cy, c) {
    const ps = c === "playstation", eb = c === "8bitdo";
    ctx.fillStyle = ps ? "#2b2d33" : eb ? "#b9b6c8" : "#e6e6e3";   // the body: two grips and a bar
    ctx.beginPath(); ctx.arc(cx - 150, cy + 30, 95, 0, Math.PI * 2); ctx.arc(cx + 150, cy + 30, 95, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.roundRect(cx - 170, cy - 70, 340, 170, 40); ctx.fill();
    ctx.fillStyle = ps ? "#1d1e22" : eb ? "#8f8ba3" : "#cfcfcb";   // shoulder buttons
    ctx.beginPath(); ctx.roundRect(cx - 230, cy - 98, 120, 22, 9); ctx.roundRect(cx + 110, cy - 98, 120, 22, 9); ctx.fill();
    const N = PAD_NAMES[c], lab = ps ? "#c9cbd2" : "#555";
    this.label(N[4], cx - 170, cy - 82, lab, 13); this.label(N[5], cx + 170, cy - 82, lab, 13);
    const stick = (x, y) => { ctx.fillStyle = "#111"; ctx.beginPath(); ctx.arc(x, y, 30, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#333"; ctx.beginPath(); ctx.arc(x, y, 20, 0, Math.PI * 2); ctx.fill(); };
    if (ps || eb) { this.dpad(cx - 150, cy, 28); stick(cx - 70, cy + 70); stick(cx + 70, cy + 70); }
    else { stick(cx - 150, cy - 5); this.dpad(cx - 70, cy + 65, 24); stick(cx + 70, cy + 70); }
    for (const [dx, t] of [[-45, N[8]], [45, N[9]]]) {
      ctx.fillStyle = "#555"; ctx.beginPath(); ctx.roundRect(cx + dx - 12, cy - 30, 24, 14, 6); ctx.fill();
      this.label(t, cx + dx, cy - 40, lab, 12);
    }
    // the four face buttons: top 3, left 2, right 1, bottom 0 (the standard numbering)
    const col = ps ? ["#7fa8ff", "#ff6b6b", "#f29ad8", "#5fd6a4"] : eb ? ["#6c5fa8", "#6c5fa8", "#9a90c9", "#9a90c9"] : ["#5bb84a", "#d9453b", "#3a7bd5", "#e8c22a"];
    const fx = cx + 150, fy = ps || eb ? cy : cy - 5;
    for (const [i, dx, dy] of [[3, 0, -40], [2, -40, 0], [1, 40, 0], [0, 0, 40]]) {
      ctx.fillStyle = ps ? "#16171a" : col[i]; ctx.beginPath(); ctx.arc(fx + dx, fy + dy, 19, 0, Math.PI * 2); ctx.fill();
      this.label(N[i], fx + dx, fy + dy + 7, ps ? col[i] : "#fff", ps ? 20 : 18);
    }
  },
  dpad(x, y, s) {
    ctx.fillStyle = "#1c1c1c"; ctx.fillRect(x - s * 1.5, y - s / 2, s * 3, s); ctx.fillRect(x - s / 2, y - s * 1.5, s, s * 3);
  },
  label(t, x, y, col = "#fff", size = 16) { ctx.fillStyle = col; ctx.font = `bold ${size}px sans-serif`; ctx.textAlign = "center"; ctx.fillText(t, x, y); },
  drawNES(cx, cy) {
    ctx.fillStyle = "#c9c6c0"; ctx.beginPath(); ctx.roundRect(cx - 250, cy - 100, 500, 200, 12); ctx.fill();
    ctx.fillStyle = "#2a2a2a"; ctx.beginPath(); ctx.roundRect(cx - 232, cy - 70, 464, 150, 8); ctx.fill();
    this.dpad(cx - 160, cy + 10, 34);
    ctx.fillStyle = "#9a958e"; ctx.beginPath(); ctx.roundRect(cx - 60, cy - 40, 120, 100, 6); ctx.fill();
    for (const [dx, t] of [[-28, "SELECT"], [28, "START"]]) { ctx.fillStyle = "#1c1c1c"; ctx.beginPath(); ctx.roundRect(cx + dx - 20, cy + 22, 40, 12, 6); ctx.fill(); this.label(t, cx + dx, cy + 12, "#b5302a", 11); }
    for (const [dx, t] of [[110, "B"], [180, "A"]]) {
      ctx.fillStyle = "#b5302a"; ctx.beginPath(); ctx.arc(cx + dx, cy + 20, 26, 0, Math.PI * 2); ctx.fill();
      this.label(t, cx + dx + 22, cy + 70, "#b5302a", 18);
    }
  },
  drawSNES(cx, cy) {
    ctx.fillStyle = "#cfcbd8";
    ctx.beginPath(); ctx.arc(cx - 160, cy + 10, 110, 0, Math.PI * 2); ctx.arc(cx + 160, cy + 10, 110, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(cx - 160, cy - 80, 320, 160);
    ctx.fillStyle = "#b9b5c4"; ctx.beginPath(); ctx.roundRect(cx - 240, cy - 108, 120, 20, 8); ctx.roundRect(cx + 120, cy - 108, 120, 20, 8); ctx.fill();
    this.label("L", cx - 180, cy - 92, "#555", 14); this.label("R", cx + 180, cy - 92, "#555", 14);
    this.dpad(cx - 160, cy + 10, 30);
    for (const [dx, t] of [[-30, "SELECT"], [30, "START"]]) {
      ctx.save(); ctx.translate(cx + dx, cy + 20); ctx.rotate(-0.5); ctx.fillStyle = "#555"; ctx.beginPath(); ctx.roundRect(-20, -6, 40, 12, 6); ctx.fill(); ctx.restore();
      this.label(t, cx + dx, cy + 52, "#555", 11);
    }
    const B = [["X", 0, -46, "#3a62c4"], ["Y", -46, 0, "#3f9a4a"], ["A", 46, 0, "#c4373a"], ["B", 0, 46, "#e0b43a"]];
    for (const [t, dx, dy, col] of B) {
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(cx + 160 + dx, cy + 10 + dy, 22, 0, Math.PI * 2); ctx.fill();
      this.label(t, cx + 160 + dx, cy + 17 + dy, "#fff", 18);
    }
  },
  drawKeys(cx, cy) {
    const key = (x, y, w, t) => { ctx.fillStyle = "#e9e4da"; ctx.beginPath(); ctx.roundRect(x, y, w, 44, 6); ctx.fill(); ctx.fillStyle = "#b5ad9e"; ctx.fillRect(x, y + 38, w, 6); this.label(t, x + w / 2, y + 28, "#333", 15); };
    key(cx - 250, cy - 40, 60, "Shift"); key(cx - 180, cy - 40, 50, "Z"); key(cx - 120, cy - 40, 50, "X"); key(cx - 60, cy - 40, 50, "C"); key(cx, cy - 40, 50, "V");
    key(cx - 200, cy + 20, 240, "Space");
    key(cx + 140, cy - 100, 70, "Enter");
    key(cx + 150, cy - 30, 50, "↑"); key(cx + 95, cy + 20, 50, "←"); key(cx + 150, cy + 20, 50, "↓"); key(cx + 205, cy + 20, 50, "→");
  },
};

// the chosen difficulty scales every boss once all the worlds' tables exist (main.js applyDifficulty)
applyDifficulty();
