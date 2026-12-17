// Part Two's regions (DESIGN.md "The land and its regions", Glen 2026-11-03: full Castlevania, one region per world).
// A region is one connected map of rooms, explored back and forth. It's built into the same tile grid as a stage:
// each room is its own stretch of columns with solid rock between, and walking off a room's edge (or pressing Up at a
// door, a stair or a well) fades to the room it leads to. The camera, the background and the map all follow the room
// David is standing in. Select opens the map of the rooms you've explored.
//
// Some spots are sealed until a skill from a later world (a well needs the rope, a cracked wall Goliath's sword, the
// watchtower rock the wall climb). Behind them: pomegranates (4 = one more heart, for good), oil jars, stones of
// remembrance and Truths. "?allskills" in the address opens every seal (for testing).
//
// The test region is "#9-5": Gibeah (World 1), on stand-in art (Part One's World 4 sets: the road, Gibeah's market,
// the fortress, the palace at night, and the cave layers) until Glen paints the palace.
// Loaded before main.js: only data and functions here; the layout is built when main.js calls buildRegion().

// (Glen 11-06) which region: "#9-5" Gibeah (World 1), "#9-6" World 2, The Window (ramah.js, loaded before this file)
const REGION_KEY = STAGE3 ? STAGE3.key : null;   // (Part Three: the stage list is stages.js)
const REGION_ON = !!REGION_KEY;
const REGION_UP = 130;   // (Glen 11-13: 130 for World 4's Old Well Shaft, 124 rows up; was 110)
//   // rows a tall room can reach up above the screen's top (main.js TOP_ROW; a room's own: up)
const RTUNE = {
  GAP: 6,            // columns of solid rock between rooms
  FADE: 0.22,        // seconds to fade out (and back in) when going through
  EDGE: 10,
  CLIMB_SPEED: 170,  // the rope, px/s
  WALL_SPEED: 220,   // the rock face, px/s (Glen 12-01: "making the wall climb easier": 150 before)
  BIRD_WAKE: 2.5,   // (Glen 11-19: s after he comes into a room before a perched bird can come at him)
  WALL_STRIDE: 28,   // px climbed per frame of david_wallclimb_side
  FACE_REACH: 70,    // Up this close to a rock face starts the climb (Glen 12-01, easier: 46 before)
  PUSH_OFF: { VX: 0.8, VY: 0.75, REGRAB: 0.22 },
  LOOK_UP: { PX: 280, WAIT: 14, EASE: 0.08, LOW: 50 },   // a tall room, Up held standing still WAIT frames: the view rises PX (easing in); he can sit LOW px nearer the bottom   // A on a face: off it (walk speed, jump speed), and how soon he can grab one again (s)
  ROPE_W: 7,         // (Glen 11-03: half to 5/8 of the first 12) how wide the rope is drawn (Glen's rope picture, repeated down its length)
  ROPE_IN_HANDS: 29, // where the rope is in his hands in david_climb (sheet px from the left of a frame)
  FACE_OFF: 14,      // his feet this far out from the face while he climbs (Glen 11-03: close, so his hands and knee are on the rock)
  TOP_OUT: 70,       // feet this close below the top: he's over it
  // Glen's well (11-04, tools/cut_well_climb.py): town_well (404 x 400) and his climb-out sheet david_well_climb, the
  // well in every frame, on the picture's own grid. Both are drawn at David's sprite size times WELL_K (his David in the
  // sheet is that much smaller than our sheets), so the sheet sits exactly over the well.
  WELL_K: 1.03,
  WELL_SHEET: "david_well_climb", WELL_MS: 100,
  WELL_OPEN_X: 268,  // ...in the picture: the middle of the hole (where he stands in frame 0; the well's spot is here)
  WELL_BOTTOM: 282,  // ...in the picture: the well's base
  WELL_RIM: [62, 182],   // ...where he's crouched on the rim at the end: picture px right of the hole's middle, up from the base
  WELL_HOP: 0.3,     // s: the hop from the ground up onto the rim, going in
  // (Glen 11-19: "a much better David climbing a wall and then getting on top of it ... reverse for climbing down") his
  //  climb (in place, his hands at x HANDS past its middle and his feet FEET below it, sheet px) and his pull up over the
  //  top (anchored on the top corner: it starts with his feet TOP_FEET below it and ends standing END_IN in from it)
  WALL2: { SHEET: "david_wallclimb2", STRIDE: 30, HANDS: 44, FEET: 143, TOP: "david_walltop", TOP_FEET: 316, END_IN: 72 },
  LEDGE_SHEET: "david_ledge_climb",   // Glen's climb-over clip (11-03): walk up, hands on, hop up, crouched on top
  LEDGE_FEET: -11,   // ...his feet at the start, px from the wall's edge (the sheet's anchor)
  LEDGE_TOP: 24,     // ...the middle of him crouched on top at the end, px from the edge
  WELL_SINK: 18,     // ...set this far into the ground (Glen 11-04: down into the topsoil, so the round base doesn't show)
  ROPE_TOP: 2 * 36, ROPE_HANG: 170,         // the cisterns' rope: where it hangs from, and his feet that far below it at the top          // px from a room's edge that takes you through
  CAM_TRIM: 60,      // px of each room's edge the camera keeps off screen (the rock between rooms is drawn spilling over)
  DOOR_REACH: 46,    // px from a door's middle where Up works
  RELIC_H: { pomegranate: 44, oil: 52, stone: 34, truth: 46, key: 62, food: 38 },   // how tall each find is drawn
  MAP_CELL: 78,      // the map screen: px per map cell (at most: a region with many rooms is drawn smaller, to fit)
  MAP_W: 1080,       //  (the width the rooms may take on the sheet)
  MAP_SKETCH_X: 400, MAP_SKETCH_DOWN: 70,   // the town drawing in the sheet's corner ends here (px); a room under it: the map moves down this far
  FALL_HURT: 420,    // (Glen 11-12) a fall farther than this (px, from the top of his jump) costs a heart
  FALL_COST: 0.5,    // (Glen 11-13: "jumping off the ledge really costs nothing. Let's make it cost half of his life") of his whole meter
  // health (Glen 11-03: Castlevania-style, a meter that keeps growing): one of Part One's hearts is this many here, so
  // David starts with 40, a pomegranate upgrade adds 10, and an enemy can bite off a few or a lot
  HP_PER_HEART: 10,
  // the Harp Room (1 Samuel 18:10-11): play to calm the king; he throws the spear twice; David gets up and jumps
  HARP: { CALM_TIME: 14, THROW_AT: [0.3, 0.65], SPEAR_Y: 52, SPEAR_SPEED: 820, RELEASE: 9, BACK: 0.12 },
  HIT: { default: 10, scorpion: 8, viper: 12, whip: 4, rat: 5, jackal: 10, spider: 8, spiderw: 8, bat2: 6, rat2: 5, crow: 5, raven: 6, vulture: 8, eagle: 10, phil: 10 },   // how much each thing takes off with a hit
  HEAL: { heart_small: 5, heart_big: 20 },   // what the hearts that drop out of broken things give back
  // things to break with the sling or the sword (Glen 11-03, like Castlevania's candles): they come back when you
  // leave the room and come in again. Glen's break sets (tools/cut_breakables.py): <art>, <art>_breaking, <art>_broken,
  // all one size; h: the whole thing drawn this tall; fit / gap: how much of the picture's height it fills, and the
  // space under it (the broken pieces reach lower). dark: a picture it stays as (the lamp-stands), instead of breaking away
  BREAK: {
    jar:       { art: "storage_jar", h: 70, fit: 0.993, gap: 0.007, bits: ["#c0703e", "#8a4a26"] },
    pots:      { art: "water_pitcher", h: 42, fit: 0.824, gap: 0.073, bits: ["#c0703e", "#7ab8e8"] },
    basket:    { art: "grain_sacks", h: 56, fit: 0.859, gap: 0.038, bits: ["#c9a25a", "#e6cf8a"] },
    lamp:      { art: "clay_lamp", h: 20, fit: 0.832, gap: 0.018, bits: ["#b8693a", "#ffd25a"], light: true },
    hall_lamp: { art: "hall_lamp_lit", h: 110, fit: 1, gap: 0, dark: "hall_lamp_unlit", bits: ["#d8b04a", "#ffd25a"], light: true },
  },
  BREAK_T: [0.14, 0.9, 0.5],   // breaking: the breaking picture this long, then the pieces this long, then they fade away this fast
  DROPS: [["heart_small", 50], ["olives", 30], ["heart_big", 8], ["none", 12]],   // what falls out, and how often (out of 100)
  METER_PX: 2,       // the health meter: px per point, so it grows as the cap goes up (Glen 11-13: "too long. Let's shrink that": was 4)
  POM_HP: 5,
  TALL_EXIT: 160,    // a tall room: px over its floor, under which its sides lead out (above: rock)         // (Glen 11-13: "If he dies he dies") health every 4 pomegranates add (was a heart's worth, 10)
};
const RELIC_ART = { pomegranate: "pomegranate", oil: "camp_jar_small", stone: "stone_remembrance", truth: "davids_journal" };   // (key: Glen's kit_tower/tw_key, drawn below)
const RELIC_NAME = { pomegranate: "Pomegranates", oil: "Oil jars", stone: "Stones of remembrance", truth: "Truths" };
// the skills that open seals, and how a sealed spot talks about the one it needs
const SEAL_SKILL = {
  rope: { name: "the rope", world: 2 }, heavySword: { name: "Goliath's sword", world: 3 }, wallClimb: { name: "the wall climb", world: 5 },
};

// ---- Gibeah ----
// mx, my, mw: where the room sits on the map screen (cells), and how many cells wide it is
const REGION_GIBEAH = {
  key: "gibeah", name: "Gibeah",
  // (Glen 12-01) his own pit edges for each room's floor, when he paints them (till then the cave kit's p_left / p_right)
  pitPic: "w8/jerusalem/gorge_pit.png",   // (Glen 12-01: the dark cave walls down the hole, as at the Leap of Faith)
  pitFull: { cellars: "gibeah/kit_cave/pitfull_cellars.png", deep: "gibeah/kit_cave/pitfull_deep.png" },   // (Glen's picks, 12-05: A21, A12)
  pit: Object.fromEntries(["cellars", "deep", "cisterns"].map(r => [r, ["rooms/gibeah/kit_cave", ...["pitw_left", "pitw_right", "pitback_n", "pitback_w"].map(n => `g_${r}_${n}`)]])),   // (his full pit: tools/make_pit_full.py; his end caps instead: pit_left / pit_right, no backs)
  strCap: 4,   // (Glen 11-05) strength from fighting can't go past this level in this world
  rooms: [
    { id: "fields",  name: "The Fields",       w: 84, bg: "w4_1", mx: 0, my: 2, mw: 3, left: "@road", right: "town",
      far: "gibeah/fields_far", mid: "gibeah/fields_mid.png", midY: 24 },   // (Glen 11-05: Super Mario World layers outside)   // "@road": off the left edge, out of Gibeah
    { id: "town",    name: "The Town",         w: 74, bg: "w4_3", mx: 3, my: 2, mw: 3, left: "fields", right: "walls",
      far: "gibeah/fields_far", mid: "gibeah/town_mid.png", midY: 12 },   // (Glen 11-05: his town behind, the Fields sky)
    // (Glen 11-04: rooms like Mario levels, not 5 seconds long) the Walls: his wall strip repeating, built from his kit
    // (the walkways, the gate, the stair down, the plinth); floor: the strip's own paving, over the ground
    { id: "walls",   name: "The Walls",        w: 200, bg: "w4_2", mx: 6, my: 2, mw: 6, left: "town",
      floor: "gibeah/wall2_floor", up: 60, tallWall: { base: "gibeah/wall2_base.png", tile: "gibeah/wall2_tile.jpg", top: "gibeah/wall2_top.png" } },   // (Glen 11-05: tall, the top of the wall in sight after a couple of screens; his rougher 1000 BC wall: the strip's base and paving, his tile going up, the strip's broken battlements on top)
    { id: "halls",   name: "The Palace Halls", w: 62, bg: "w4_4", mx: 6, my: 1, mw: 2, right: "harp",
      strip: "gibeah/halls_strip", floor: "gibeah/halls_floor" },
    { id: "harp",    name: "The Harp Room",    w: 40, bg: "w4_4", mx: 8, my: 1, mw: 1, left: "halls", strip: "gibeah/harp_strip", floor: "gibeah/harp_floor" },
    { id: "cellars", name: "The Cellars",      w: 64, cave: true, mx: 6, my: 3, mw: 2, strip: "gibeah/cave_strip", floor: "gibeah/cave_floor" },   // (Glen 11-05: his cave wall and kit)
    { id: "cisterns", name: "The Cisterns",    w: 42, cave: true, mx: 2, my: 4, mw: 2, right: "deep", strip: "gibeah/cave_strip", floor: "gibeah/cave_floor" },   // (Glen 11-05: from his cave kit, like the cellars)
    // (Glen 11-05: Castlevania-tall) the watchtower, off the Walls: about 2 screens wide and 6 tall (up: rows above the
    // screen's top); mh: how tall it is on the map; tower: his two wall pictures (and mirrored), laid up the tower at random;
    // inset: columns at each end that are outside the tower (open sky, the fields) and its side wall (Glen 11-05: its ends)
    { id: "tower",   name: "The Watchtower",   w: 79, up: 100, inset: 8, mx: 10, my: 0, mw: 1, mh: 2, tower: ["gibeah/tower_wall_a.png", "gibeah/tower_wall_b.png", "gibeah/tower_wall_a_m.png", "gibeah/tower_wall_b_m.png"], floor: "gibeah/yard_floor" },
    { id: "deep",    name: "The Deep Cellar",  w: 70, cave: true, mx: 4, my: 4, mw: 3, left: "cisterns", strip: "gibeah/deep_strip", floor: "gibeah/deep_floor" },   // (Glen 11-05: down the hole in the cellars' floor)
  ],
};
const REGION = STAGE3 ? STAGE3.region : REGION_GIBEAH;   // (no stage, the title: Part Two's Gibeah stands in; nothing of it is built or loaded)
(() => { let c = RTUNE.GAP; for (const r of REGION.rooms) { r.c0 = c; c += r.w + RTUNE.GAP; } REGION.cols = c; })();
const REGION_COLS = REGION.cols;
const roomById = id => REGION.rooms.find(r => r.id === id);
// a painted room (Glen 11-04: painted with GPT / Meta / Grok over a blueprint, tools/make_blueprints.py): art: its
// picture in assets/rooms/, the room's own size, drawn over the room in place of the backdrop, the rock and the ledges
// (which are still there to stand on, set to where the painting puts them)
// A long room (Glen 11-04: "the continuous tiling room, and then add onto the art we have"): strip, a picture that
// repeats along the whole room as its backdrop (tools/make_strip.py); floor, one that repeats along the ground; art, the
// painting, at artAt columns in; the game's own blocks and ledges are drawn over the strip, the painting over them.
const ROOM_ART = {};
function roomImg(name) {
  if (!name) return null;
  let im = ROOM_ART[name];
  if (!im) { im = ROOM_ART[name] = new Image(); im.src = "../assets/rooms/" + name + (/\.\w+$/.test(name) ? "" : ".jpg"); }
  return im.complete && im.naturalWidth ? im : null;
}
const roomArt = r => roomImg(r.art);
// blocks in a long room: stone the player stands on, drawn with block (a picture cut from the room's painting)
function rBlock(room, c, r, w, h) { block(c, r, w, h, 1); region.blocks.push({ room, x: c * T, y: r * T, w: w * T, h: h * T }); }
// ---- a room kit (Glen 11-04: his pieces on green screen, tools/cut_kit.py): placed anywhere in a room ----
// walk_*: a scaffold walkway's left end, middle, right end (deck: the planks' top, px from the piece's top; posts: the
// posts' middles; the pieces join post on post, and the legs are drawn on down to the ground)
const KIT = {
  walk_left: { w: 236, h: 164, deck: 56, posts: [33, 122, 212] }, walk_mid: { w: 233, h: 164, deck: 56, posts: [28, 117, 207] },
  walk_right: { w: 234, h: 164, deck: 56, posts: [23, 111, 198] }, LEG: [150, 160],
  gate: { w: 207, h: 236 }, stair_down: { w: 239, h: 279 }, plinth: { w: 147, h: 124 },
  // (Glen 11-05) the Palace Halls kit, assets/rooms/gibeah/kit_halls: a stone balcony ledge in three (its top: top px
  // from the piece's top), its cedar railing on its own (drawn in front of David), the arched door, the stair, a
  // pedestal, a cedar column
  hall_ledge_left: { w: 163, h: 72, top: 0 }, hall_ledge_mid: { w: 143, h: 67, top: 2 }, hall_ledge_right: { w: 163, h: 72, top: 0 },
  hall_rail: { w: 168, h: 79 }, hall_door: { w: 110, h: 194 }, hall_table: { w: 463, h: 184 }, hall_cushion_tan: { w: 192, h: 60 }, hall_cushion_blue: { w: 98, h: 62 }, hall_scrolls: { w: 222, h: 358 },   // (11-07: his feast table, cushions, scroll shelf)
  hall_stair: { w: 175, h: 121 },
  hall_pedestal: { w: 120, h: 117 }, hall_column: { w: 63, h: 215 },
  // (Glen 11-05) the Fields kit, assets/rooms/gibeah/kit_fields (sized for the game when cut): the terrace wall in three
  // (stone: the top of the stone, px up from the piece's bottom), a boulder, the olive tree with its branch to stand on,
  // the round watchtower, a field gate, a low wall, a fig tree; and the foreground plants (fg_*: drawn over David, sliding faster)
  f_wall_left: { w: 187, h: 164, stone: 141 }, f_wall_mid: { w: 177, h: 151, stone: 141 }, f_wall_right: { w: 176, h: 162, stone: 141 },
  w3_ywall_left: { w: 153, h: 143 }, w3_ywall_mid: { w: 142, h: 143 }, w3_ywall_right: { w: 156, h: 143 },   // (Glen 11-16: Goliath's yard, dark carved stone to match his door; tools/cut_yard_wall.py)
  f_rock: { w: 179, h: 117 }, f_ezel: { w: 211, h: 519 }, f_olive: { w: 536, h: 520 }, f_tower: { w: 281, h: 376 }, f_tower_low: { w: 281, h: 290 }, f_gate: { w: 178, h: 159 },   // (f_tower_low, 11-11: the bottom 86 px off, so it stands sunk in the ground: the Road to Nob)
  f_lowwall: { w: 202, h: 83 }, f_fig: { w: 252, h: 256 }, fg_grass: { w: 313, h: 310 }, fg_branch: { w: 218, h: 457 }, fg_thorn: { w: 317, h: 191 },
  // (Glen 11-05) the Town kit, assets/rooms/gibeah/kit_town: flat roofs in three (top: the walking top, px down from the
  // piece's top), a striped awning, a stone post with a beam, a house front, the stair (steps: each 36 px column's top),
  // a market stall, jars; and the foreground (tfg_*)
  t_roof_left: { w: 192, h: 164, top: 10 }, t_roof_mid: { w: 169, h: 83, top: 2 }, t_roof_right: { w: 189, h: 125, top: 5 },
  t_awning: { w: 186, h: 204 }, t_beam: { w: 155, h: 199 }, t_house: { w: 265, h: 204 }, t_stair: { w: 202, h: 165, steps: [116, 70, 46, 0, 0, 0] },
  t_stall: { w: 188, h: 218 }, t_jars: { w: 167, h: 137 }, tfg_palm: { w: 214, h: 454 }, tfg_cloth: { w: 311, h: 365 }, tfg_jar: { w: 267, h: 202 },
  // (Glen 11-05) the Cave kit, assets/rooms/gibeah/kit_cave (his second sheet): stone shelves in three (each a pillar
  // with its slab on top: they join slab to slab), a bench, crates and sacks, steps (rising right), jars on a bench, a
  // basin; and his cracked wall (sealed, and broken open), the broken door behind it, the ruined arch with its door
  c_shelf_left: { w: 207, h: 202 }, c_shelf_mid: { w: 208, h: 202 }, c_shelf_right: { w: 201, h: 204 }, c_beam: { w: 207, h: 98 },
  c_crates: { w: 168, h: 199 }, c_steps: { w: 188, h: 159, steps: [109, 72, 28, 0, 0] }, c_jars: { w: 191, h: 127 }, c_basin: { w: 129, h: 107 },
  // (Glen 11-05) the pit kit: the floor's edge either side of a hole, planks across one, a floor that crumbles, the
  // ring and rope in the ceiling
  p_left: { w: 242, h: 177 }, p_right: { w: 243, h: 177 }, cm_pit_left: { w: 242, h: 177 }, cm_pit_right: { w: 243, h: 177 }, h7_pit_left: { w: 242, h: 177 }, h7_pit_right: { w: 243, h: 177 }, p_crumble: { w: 205, h: 102 }, p_broken: { w: 203, h: 132 },   // (Glen 11-21: cm_ and h7_ pits are Carmel's own, blended into its soil)
  p_planks: { w: 211, h: 98 }, p_ring: { w: 86, h: 175 },
  // (Glen 11-05) the throne room kit, assets/rooms/gibeah/kit_harp
  hr_throne: { w: 238, h: 196 }, hr_banner: { w: 61, h: 309 }, hr_brazier: { w: 115, h: 124 }, hr_column: { w: 104, h: 373 },
  // the watchtower (Glen 11-05: his cream-stone tower kit; deck: the arm's top, post: where the post ends, px)
  tw_ledge_s: { w: 143, h: 153, deck: 50, post: 30 }, tw_ledge_m: { w: 184, h: 153, deck: 49, post: 31 }, tw_ledge_l: { w: 319, h: 154, deck: 49, post: 31 }, tw_walk: { w: 236, h: 69 }, tw_stair: { w: 220, h: 158 }, tw_ledge_crack: { w: 229, h: 154, deck: 51, post: 32 }, tw_beam: { w: 253, h: 154, deck: 62, post: 32 }, tw_ramp: { w: 152, h: 124 }, tw_nest: { w: 158, h: 88 }, tw_jar: { w: 144, h: 170 }, tw_lamp: { w: 154, h: 180 }, tw_parapet: { w: 252, h: 106 },
  // (Glen 11-05) rough stone steps and columns for the Walls (david-sling-2-art/rooms/gibeah/wall_steps_sheet.png, wall_columns_sheet.png)
  tw_slab: { w: 221, h: 80 }, tw_step2: { w: 200, h: 115 }, tw_blocks: { w: 287, h: 67 }, tw_corbel: { w: 188, h: 253 },
  tw_buttress: { w: 306, h: 631 }, tw_buttress_ruin: { w: 292, h: 559 }, tw_pier: { w: 241, h: 498 }, tw_pier_stub: { w: 310, h: 233 },
  tw_key: { w: 80, h: 231 }, tw_lever_up: { w: 118, h: 345 }, tw_lever_down: { w: 151, h: 221 }, tw_gate_shut: { w: 219, h: 377 }, tw_gate_open: { w: 187, h: 311 },   // (his key, lever and gate: the key at the top of the tower; the lever and gate for what it opens, to come)
  tw_door_shut: { w: 159, h: 215 }, tw_door_open: { w: 162, h: 221 }, tw_hatch: { w: 155, h: 161 }, tw_door_arch: { w: 211, h: 244 }, tw_door_plank: { w: 134, h: 226 }, tw_win_slit: { w: 94, h: 198, pad: [3, 3, 10, 45] }, tw_win: { w: 134, h: 170, pad: [3, 2, 12, 64] }, tw_win_arch: { w: 138, h: 200, pad: [3, 3, 22, 48] }, tw_win_slit_dark: { w: 95, h: 190, pad: [3, 3, 3, 0] }, tw_win_glow: { w: 170, h: 194, pad: [0, 2, 0, 0] }, tw_win_slit_moon: { w: 115, h: 227 }, tw_win_dusk: { w: 155, h: 206 }, tw_win_arch_moon: { w: 165, h: 224 }, tw_win_slit_night: { w: 114, h: 229 }, tw_win_night: { w: 181, h: 216 }, tw_win_arch_lit: { w: 165, h: 224 }, "tw_win_arch_lit-outside_wall": { w: 165, h: 224 }, "tw_win_arch_lit_with-rope": { w: 165, h: 224 }, "tw_win_arch_moon_with-rope": { w: 165, h: 224 }, tw_torch_wall: { w: 318, h: 371 }, tw_torch_stand: { w: 182, h: 629 }, tw_torch_bowl: { w: 123, h: 407 }, tw_torch_hand: { w: 173, h: 488 },   // (11-07: his night windows)   // (his tower doors and windows)
  hr_spearwall: { w: 173, h: 167 }, hr_wall0: { w: 216, h: 632 }, hr_wall1: { w: 216, h: 632 }, hr_wall2: { w: 216, h: 632 }, hr_wall3: { w: 216, h: 632 }, hr_wall4: { w: 216, h: 632 }, hr_stool: { w: 89, h: 56 }, hr_rug: { w: 323, h: 30 }, hr_rack: { w: 86, h: 173 },   // (hr_wall0-4: Glen 11-05, the plaster between the first two carved pillars, from his harp_strip_source and _strike1, 2, 4, 5)
  c_arch: { w: 179, h: 202 }, c_crackwall: { w: 235, h: 615 }, c_crackopen: { w: 293, h: 616 }, c_brokendoor: { w: 294, h: 338 }, c_ruindoor: { w: 375, h: 317 },
  // (Glen 11-05) the olive press (the save point) and a campfire, side on
  olive_press: { w: 159, h: 169 }, campfire2: { w: 155, h: 125 },
  // (Glen 11-10) World 3's pieces, assets/rooms/w3/kit (from david-sling-2-art/w3/cut, sized for the game): the holy
  // bread table (two rows of six), Goliath's sword wrapped in its cloth, the ephod on its stand, a clay lamp, Gath's gate door
  w3_holy_bread_table2: { w: 611, h: 130 }, w3_holy_bread_loaf: { w: 89, h: 40 }, w3_goliath_sword: { w: 86, h: 210 }, w3_ephod_stand: { w: 132, h: 200 }, w3_nob_stairhouse: { w: 709, h: 347 }, w3_nob_hallhouse: { w: 678, h: 433 },   // (11-11: tools/cut_nob_houses.py)
  w3_oil_lamp: { w: 60, h: 64 }, w3_gath_door: { w: 226, h: 300 }, w3_gath_door_scribbled: { w: 144, h: 300 },
  w3_throne_dais: { w: 335, h: 220 },
  w3_stall: { w: 199, h: 200 }, w3_baskets: { w: 88, h: 110 }, w3_cart: { w: 162, h: 110 }, w3_jar: { w: 105, h: 120 }, w3_clothline: { w: 223, h: 190 }, w3_crates: { w: 146, h: 170 },   // (11-10: his places to hide in Gath's streets)
  w3_crackwall: { w: 210, h: 260 }, w3_crackopen: { w: 233, h: 260 },   // (11-10: his first cracked wall, whole and smashed open; not used now)
  "w3_crackwall-1": { w: 210, h: 1040 }, "w3_crackwall-2": { w: 210, h: 1040 }, "w3_crackwall-3": { w: 210, h: 1040 },
  "w3_crackwall-4": { w: 210, h: 1040 }, "w3_crackwall-5": { w: 210, h: 1040 },
  w3_hide_alcove: { w: 134, h: 151 }, w3_hide_sacks: { w: 111, h: 165 }, w3_hide_cart: { w: 118, h: 115 },
  w3_hide_jar: { w: 125, h: 115 }, w3_hide_rug: { w: 114, h: 162 }, w3_hide_wood: { w: 118, h: 77 },   // (11-10: Glen's hiding spots for the streets of Gath)   // (11-10: Glen's five stages: whole, three hits, broken through)
};
const KIT_IMG = {};
// (Glen 11-24: "don't limit these profile views to just this level. If we need different men elsewhere so be it") his
//  stills of David's men, side on, facing right: assets/items/men_<day|night>_<sit|lie>_<old|beard|stripes|1|2>
//  (tools/cut_men_stills.py: every sitting man the same height, every lying man the same length). (x, y): his middle, the
//  ground under him; dir -1 faces him left; light: a little brighter (the night ones on a dark street) or darker
const MEN_STILL = { K: 0.15 };
const MEN_DAY = ["men_day_sit_old", "men_day_sit_beard", "men_day_sit_stripes", "men_day_lie_1", "men_day_lie_2"];
const MEN_NIGHT = ["men_night_sit_old", "men_night_sit_beard", "men_night_sit_stripes", "men_night_lie_1", "men_night_lie_2"];
function drawManStill(img, x, y, dir = 1, light = 1, k = 1) {
  const im = ITEM[img]; if (!im || !im.naturalWidth) return;
  const w = im.naturalWidth * MEN_STILL.K * k, h = im.naturalHeight * MEN_STILL.K * k;
  ctx.save(); if (light !== 1) ctx.filter = `brightness(${light})`;
  ctx.translate(Math.round(x), 0); ctx.scale(dir, 1); ctx.drawImage(im, -w / 2, y + 2 - h, w, h); ctx.restore();
}
function kitImg(n) {
  let im = KIT_IMG[n];
  if (!im) { im = KIT_IMG[n] = new Image(); im.src = n.startsWith("house_") || n.startsWith("j3_") ? "../assets/rooms/jerusalem3/kit/" + n + ".png" : n.startsWith("cm_") ? "../assets/rooms/carmel/kit/" + n + ".png" : n.startsWith("h7_") ? "../assets/rooms/w7/kit/" + n + ".png" : n.startsWith("w3_") ? "../assets/rooms/w3/kit/" + n + ".png" : n.startsWith("w4_") ? "../assets/rooms/w4/kit/" + n + ".png" : "../assets/rooms/gibeah/" + (n.startsWith("tw_") ? "kit_tower/" : n.startsWith("hall_") ? "kit_halls/" : /^fg?_/.test(n) ? "kit_fields/" : /^t(fg)?_/.test(n) ? "kit_town/" : /^[cp]_/.test(n) ? "kit_cave/" : /^hr_/.test(n) ? "kit_harp/" : "kit/") + n + ".png"; }
  return im.complete && im.naturalWidth ? im : null;
}
function rWalk(room, x, deckY, nMid) {   // a walkway from x (px), its deck's top at deckY; returns where it ends
  const parts = ["walk_left", ...Array(nMid).fill("walk_mid"), "walk_right"];
  let px = x, prev = null;
  for (const n of parts) {
    if (prev) px += KIT[prev].posts[KIT[prev].posts.length - 1] - KIT[n].posts[0];
    region.props.push({ room, n, x: px, y: deckY - KIT[n].deck }); prev = n;   // (Glen 11-04: fixed to the wall, the braces show it: no legs to the ground)
  }
  const x1 = px + KIT[prev].w, c0 = Math.ceil((x + 8) / T), c1 = Math.floor((x1 - 8) / T);
  platAt(c0, deckY, c1 - c0);
  return x1;
}
function rKitDoor(id, room, c, kind, to, n) {   // a doorway or stair from the kit, standing on the ground at column c
  rDoor(id, room, c, kind, to); const o = region.doors[region.doors.length - 1]; o.kit = n;
  region.props.push({ room, n, x: o.x - KIT[n].w / 2, y: GR * T + 4 - KIT[n].h });
}
function rLedge(room, x, topY, nMid, rail = true) {   // a balcony ledge from x (px), its top at topY; returns where it ends
  const parts = ["hall_ledge_left", ...Array(nMid).fill("hall_ledge_mid"), "hall_ledge_right"];
  let px = x; const segs = [];
  for (const n of parts) { region.props.push({ room, n, x: px, y: topY - KIT[n].top }); segs.push(px); px += KIT[n].w - 8; }   // (the mid's end caps over the joins)
  const x1 = px + 8;
  if (rail) {   // David walks behind it: railings end to end along the whole ledge, each stretched a little to fit
    const len = x1 - x - 16, n = Math.max(1, Math.round(len / KIT.hall_rail.w)), w = len / n;
    for (let i = 0; i < n; i++) region.props.push({ room, n: "hall_rail", x: x + 8 + i * w, y: topY - KIT.hall_rail.h + 5, w: w + 2, front: true });
  }
  const c0 = Math.ceil((x + 6) / T), c1 = Math.floor((x1 - 6) / T);
  platAt(c0, topY, c1 - c0);
  return x1;
}
function rPedestal(room, c) {   // solid, 3 wide
  const top = GR * T + 2 - KIT.hall_pedestal.h;
  block(c, GR - 3, 3, 3, 1); platAt(c, top + 2, 3); for (let k = 0; k < 3; k++) artSolid.add((c + k) + "," + (GR - 3));
  region.props.push({ room, n: "hall_pedestal", x: c * T + 1.5 * T - KIT.hall_pedestal.w / 2, y: top });
}
function rStair(room, c) {   // the brick stair, up to the left: a ledge on each tile, at the step under its middle
  const x = c * T, y = GR * T + 4 - KIT.hall_stair.h;
  region.props.push({ room, n: "hall_stair", x, y });
  for (let k = 0; k < 4; k++) { const mid = k * T + T / 2, st = [0, 0, 17, 35, 51, 67, 84, 101][Math.floor(mid / 24)]; platAt(c + k, y + st + 1, 1); }
}
function rColumn(room, c) { const k = KIT.hall_column; region.props.push({ room, n: "hall_column", x: c * T + T / 2 - k.w, y: GR * T + 4 - 2 * k.h, s: 2 }); }   // a cedar column, twice size   // a cedar column, twice size, behind everything
// ---- the Fields kit (Glen 11-05) ----
let FOOT = 0;   // (set in buildRegion: GR * T + 4) where a piece's bottom stands (a little into the ground)
// (Glen 11-16) David praying: he kneels (david_kneel, once), then prays (Glen's clip, david_pray, a slow loop). t: seconds
//  since he began to kneel. Use it anywhere he stops to pray
function drawDavidPray(t, x, y, facing) {
  const C = heroOn() ? P2_CHARS[heroWho()] : {}, K = C.kneelA || "david_kneel", P = C.prayA || "david_pray", k = SPR[K], p = SPR[P]; if (!k) return false;   // (Part Three: the king's own)
  const kt = k.frames * k.ms / 1000;
  if (t < kt || !p) drawSprite(K, Math.min(k.frames - 1, Math.floor(t * 1000 / k.ms)), x, y, facing);
  else drawSprite(P, frameOf(P, t - kt), x, y, facing);
  return true;
}
function rTerrace(room, c, nMid, kit = "f_wall") {   // a terrace wall from column c, solid, its stone top a ledge; returns the column after it (kit: w3_ywall in Goliath's yard)
  const parts = [kit + "_left", ...Array(nMid).fill(kit + "_mid"), kit + "_right"];
  let px = c * T;
  for (const n of parts) { region.props.push({ room, n, x: px, y: FOOT - KIT[n].h }); px += KIT[n].w - 6; }
  const c1 = Math.floor((px + 6 - 10) / T), top = FOOT - 141 + 5, r = Math.floor(top / T) + 1;
  block(c + 1, r, c1 - c - 2, GR - r, 1); platAt(c, top, c1 - c);   // (the solid part inside the art's edges: no earth showing past them)
  (region.tops ||= []).push({ x0: c * T, x1: c1 * T, top, low: r * T });   // (the block's top is lower than the stones': regionStoneTop)
  for (let k = c; k < c1; k++) artSolid.add(k + "," + r);
  return c1;
}
function rLowWall(room, c) {   // a low wall to hop onto (5 wide)
  const k = KIT.f_lowwall; region.props.push({ room, n: "f_lowwall", x: c * T + 2.5 * T - k.w / 2, y: FOOT - k.h });
  block(c, GR - 1, 5, 1, 1); platAt(c, FOOT - 72 + 4, 5); for (let i = 0; i < 5; i++) artSolid.add((c + i) + "," + (GR - 1));
  (region.tops ||= []).push({ x0: c * T, x1: (c + 5) * T, top: FOOT - 72 + 4, low: (GR - 1) * T });
}
function rBoulder(room, c) {   // a boulder on the ground: its flat top to stand on (5 wide, the top the middle 3)
  const k = KIT.f_rock; region.props.push({ room, n: "f_rock", x: c * T + 2.5 * T - k.w / 2, y: FOOT - k.h });
  block(c + 1, GR - 3, 3, 3, 1); platAt(c + 1, (GR - 3) * T, 3);   // (Glen 11-17: the top on the block's own top; 3 px lower stood him inside the stone, and he knelt till he was pushed out) for (let i = 1; i < 4; i++) artSolid.add((c + i) + "," + (GR - 3));
}
function rOliveTree(room, c) {   // the olive tree, its left edge at column c; its long branch (to the right) a ledge
  const k = KIT.f_olive, x = c * T, y = FOOT - k.h; region.props.push({ room, n: "f_olive", x, y });
  const c0 = Math.ceil((x + 384) / T), c1 = Math.floor((x + 530) / T); platAt(c0, y + 328, c1 - c0);
  return y + 328;
}
function rDeco(room, n, c, front = false, par = 1, y = null) {   // a piece standing on the ground, centred on column c (front: over David; y: its top, if not on the ground)
  const k = KIT[n]; region.props.push({ room, n, x: c * T + T / 2 - k.w / 2, y: y ?? (n === "fg_branch" ? -30 : FOOT - k.h + (front ? 40 : 0)), front, par });
}
// ---- the Town kit (Glen 11-05) ----
function rRoof(room, x, topY, nMid) {   // a flat roof's edge from x (px), its top at topY; returns where it ends (px)
  const parts = ["t_roof_left", ...Array(nMid).fill("t_roof_mid"), "t_roof_right"];
  let px = x;
  for (const n of parts) { region.props.push({ room, n, x: px, y: topY - KIT[n].top }); px += KIT[n].w - 8; }
  const x1 = px + 8, c0 = Math.ceil((x + 10) / T), c1 = Math.floor((x1 - 6) / T);
  platAt(c0, topY, c1 - c0);
  return x1;
}
function rAwning(room, c) {   // a striped awning on its poles: its taut top to stand on (5 wide)
  const k = KIT.t_awning, y = FOOT - k.h; region.props.push({ room, n: "t_awning", x: c * T + 2.5 * T - k.w / 2, y });
  platAt(c, y + 5, 5);
}
function rPost(room, c) {   // a stone post with a beam out to the right: the beam a ledge
  const k = KIT.t_beam, x = c * T, y = FOOT - k.h; region.props.push({ room, n: "t_beam", x, y });
  const c0 = Math.ceil((x + 6) / T), c1 = Math.floor((x + k.w - 4) / T); platAt(c0, y + 37, c1 - c0);
}
function rTownStair(room, c) {   // the stone stair, rising to the right: a ledge on each column at its step
  const k = KIT.t_stair, y = FOOT - k.h; region.props.push({ room, n: "t_stair", x: c * T, y });
  k.steps.forEach((st, i) => platAt(c + i, y + st + 1, 1));
}
// ---- the Cave kit (Glen 11-05) ----
function rPiece(room, n, x, bottom, plats = []) {   // any kit piece, its bottom at bottom (px); plats: [x0, x1, top] in the piece's px, ledges
  const k = KIT[n], y = bottom - k.h; region.props.push({ room, n, x, y });
  for (const [a, b, t] of plats) { const c0 = Math.round((x + a) / T), c1 = Math.max(c0 + 1, Math.round((x + b) / T)); platAt(c0, y + t, c1 - c0); }
  return y;
}
function rShelves(room, x, nMid, bottom = FOOT) {   // stone shelves from x (px), standing on bottom; returns [end x, top y]
  const parts = ["c_shelf_left", ...Array(nMid).fill("c_shelf_mid"), "c_shelf_right"];
  let px = x;
  for (const n of parts) { region.props.push({ room, n, x: px, y: bottom - KIT[n].h }); px += KIT[n].w - 6; }
  const top = bottom - 202 + 2, c0 = Math.ceil((x + 6) / T), c1 = Math.floor((px + 2) / T);
  platAt(c0, top, c1 - c0);
  return [px + 6, top];
}
// ---- holes in the floor (Glen 11-05: "pits in the ground to go down levels") ----
// a hole w wide from column c: its edges from his pit kit; to: { room, x, facing } drops him into the room below
// (no to: a plain pit, a fall costs a heart); planks: boards across it; crumble: a floor over it that gives way
// (Glen 12-01: "this sediment and pit" in Keilah) REGION.pit: [folder, left name, right name], Glen's own pit edges for
//  that region, the same size as p_left / p_right (242 x 177). Used if the pictures are there; till then, the cave kit's
const PIT_OWN = {}, PIT_ROOMS = {};
function pitOwn([dir, ln, rn, ...backs], room) {   // (REGION.pit: one [dir, l, r] for the region, or { room: [dir, l, r] } room by room)
  const mine = p => p.room === room;
  for (const [n, from] of [[ln, "p_left"], [rn, "p_right"]]) {
    if (PIT_OWN[n]) { if (PIT_OWN[n] === "ok") for (const p of region.props) if (p.n === from && mine(p)) p.n = n; continue; }
    PIT_OWN[n] = "wait"; PIT_ROOMS[n] = room; const im = new Image();
    im.onload = () => { PIT_OWN[n] = "ok"; KIT_IMG[n] = im; KIT[n] = { w: KIT[from].w, h: KIT[from].h }; for (const p of region.props) if (p.n === from && p.room === PIT_ROOMS[n]) p.n = n; };
    im.onerror = () => { PIT_OWN[n] = "none"; };
    im.src = "../assets/" + dir + "/" + n + ".png";
  }
  for (const n of backs) if (n && !KIT_IMG[n]) { const im = KIT_IMG[n] = new Image(); im.src = "../assets/" + dir + "/" + n + ".png"; }   // (his pit's backs: drawn by pitBack)
}
// (Glen 12-01: "a full pit with two different wide back depth pits") REGION.pit's [3], [4]: the far wall down the hole,
//  fading dark, narrow (holes up to PIT_BACK.NARROW tiles) and wide, stretched across it behind his walls
const PIT_BACK = { NARROW: 3, S: 0.75, UNDER: 10 };   // (S: drawn at the walls' scale; UNDER: px each side, under the walls)
function pitBack(h, x) {
  const own = REGION.pit && (Array.isArray(REGION.pit) ? REGION.pit : REGION.pit[h.room]);
  const im = own && own[3] && KIT_IMG[h.w <= PIT_BACK.NARROW ? own[3] : own[4]];
  if (!im || !im.naturalWidth) return false;
  const B = PIT_BACK, w = h.x1 - h.x0, y = GR * T - 3, ih = im.naturalHeight * B.S;
  ctx.fillStyle = "#000"; ctx.fillRect(Math.round(x), y + ih - 2, w, H - y - ih + 400);
  ctx.drawImage(im, Math.round(x - B.UNDER), y, w + 2 * B.UNDER, ih);
  return true;
}
function rHole(room, c, w, opts = {}) {
  pitFloor(c, w);
  const h = { room, c, w, x0: c * T, x1: (c + w) * T, to: opts.to || null };
  region.holes.push(h);
  const s = 0.75, L = KIT.p_left, Rr = KIT.p_right;
  { const own = REGION.pit && (Array.isArray(REGION.pit) ? REGION.pit : REGION.pit[room]); if (own) pitOwn(own, room); }   // (a region's (or a room's) own pit edges, once Glen's pictures are there)
  const full = REGION.pitFull && REGION.pitFull[room];
  if (full) { h.full = full; roomImg(full); }   // (Glen 12-05: his picked pit, whole: drawPitFull, no end caps)
  else {
    region.props.push({ room, n: "p_left", x: c * T + 22 - L.w * s, y: GR * T - 3, s });
    region.props.push({ room, n: "p_right", x: (c + w) * T - 22, y: GR * T - 3, s });
  }
  if (opts.planks) { const k = KIT.p_planks; region.props.push({ room, n: "p_planks", x: (c + w / 2) * T - k.w / 2, y: GR * T - 8 }); platAt(c, GR * T, w); }
  if (opts.crumble) { platAt(c, GR * T, w); region.crumbles.push({ room, c, w, state: "whole", t: 0 }); }
  return h;
}
// (Glen 11-12: "it should be a height thing for falling ... so the player doesn't just bail off of ledges") the highest
//  point of each time in the air; landing more than FALL_HURT below it costs a heart. Ladders, ropes, swings start it over.
//  region.fell: this frame's landing, for a region to act on (nobgath.js: back up on the treetops)
function regionFall(d) {
  region.fell = null;
  if (d.state === "climb" || d.state === "swing" || d.deadT > 0 || region.climb || region.trans) { d.fallTop = null; return; }
  if (!d.onGround) { d.fallTop = Math.min(d.fallTop ?? d.y, d.y); return; }
  if (d.fallTop != null && d.y - d.fallTop > RTUNE.FALL_HURT) {
    region.fell = { from: d.fallTop, drop: d.y - d.fallTop };
    region.fallHit = true; hurtDavid(d.x, "the fall", true); region.fallHit = false; if (!region.fellTold) { region.fellTold = true; toast("Ouch! That was a long way down. Climb down, don't jump."); }
  }
  d.fallTop = null;
}
// ---- creatures of the deep (Glen 11-05: his spider, bat and rat; they turn to dust when hit) ----
const beast = (kind, room, c, o = {}) => region.beasts.push(Object.assign({ kind, room, x: c * T + T / 2, hx: c * T + T / 2, y: GR * T, hy: GR * T,
  state: "idle", t: Math.random() * 3, facing: -1, cool: 0 }, o));
// (Glen 11-05) the tower's birds, Part One's art: crows (raven_fly2, smaller), ravens (raven_fly), eagles (eagle_fly). They
// perch on a ledge pecking until David comes near, fly at him, swoop past and back, then go home to their ledge
const bird = (kind, room, x, y) => region.beasts.push({ kind, room, x, hx: x, y, hy: y, state: "perch", t: Math.random() * 3, facing: -1, cool: 0 });
// (Glen 11-05) the Philistine raids (1 Samuel 18:27, 30): Part One's skirmisher (phil_run, phil_charge, phil_drop,
// phil_flee). He paces his post behind his shield; when David comes near he charges, and after a hit backs off and comes
// again. Three stones (or one charged, or three sword strokes) and he throws down his shield and runs, fading out.
// Nobody dies. He keeps to his own floor or ledge (never off its end). y: the floor he stands on (px); range: his post, tiles
const rPhil = (room, c, y = GR * T, range = 6) => beast("phil", room, c, { y, hy: y, range: range * T, state: "wait", hp: PHIL.HP, alpha: 1 });
const PHIL_SK = { wait: "phil_run", charge: "phil_charge", run: "phil_run", drop: "phil_drop", flee: "phil_flee" };
const PHIL = { HP: 3, PACE: 1.5, PACE_SPEED: 70, NEAR: 9, SPEED: 210, BACK: 0.9, BACK_SPEED: 230, REST: 0.5, FLEE_SPEED: 320, FADE: 2.5, DROP_MS: 150,
  // (Glen 11-06) walls, rocks and the tower stop him: up to HOP tiles high he jumps up onto it (and drops off the far side);
  // taller (the watchtower) he holds there, pacing behind it with his shield up, until there's a way to David again
  HOP: 4, GRAV: 2200, HOLD_PACE: 1.2,
  GEAR_K: 1.25 };   // (his dropped shield and spear: Glen's picture's size)   // (Glen 11-16: 3 got him only to the block under a terrace's stones; its stones are 131 px up)
const BIRD = {
  crow:  { fly: "raven_fly2", perch: "raven_peck", size: 1.7, speed: 230, near: 320, chase: 6 },
  raven: { fly: "raven_fly",  perch: "raven_peck", size: 2.2, speed: 260, near: 360, chase: 7 },
  vulture: { fly: "vulture_fly", perch: "vulture_stand", size: 0.62, speed: 190, near: 300, chase: 5 },   // (Glen 11-19: "vultures here and there", World 1's sheets)
  eagle: { fly: "eagle_fly",  perch: "eagle_peck", size: 2.6, speed: 300, near: 420, chase: 8, reachY: 600, CYCLE: 3.2, DIVE: 1.1, HIGH: 330, dive: "eagle_dive", diveK: 2.3 },   // (eagles dive: a cycle (s), the last part of it the dive; how high over him between)
  // (Glen 11-12, his clips: wildlife.js's cutter) the stork on the road to Gath, guarding its patch (Jeremiah 8:7); the
  //  owl in the ruins of Goliath's yard (Psalm 102:6)
  stork: { fly: "stork_fly",  perch: "stork_peck", size: 0.8, speed: 250, near: 300, chase: 5 },
  owl:   { fly: "owl_fly",    perch: "owl_perch",  size: 0.9, speed: 280, near: 340, chase: 6, flyLeft: true },   // (Glen 12-01: "flys backward": its fly sheet faces left)
};
const rSpider = (room, c, hangY = 200) => beast("spider", room, c, { y: hangY, hy: hangY, state: "hang" });   // hangs on its thread; drops when he's under
const rCrawler = (room, c, range = 4) => beast("spiderw", room, c, { range: range * T, state: "walk" });     // a spider walking the floor
const rRat = (room, c, range = 4) => beast("rat2", room, c, { range: range * T, state: "walk" });
const rBat = (room, c, y = 110) => beast("bat2", room, c, { y, hy: y, state: "hang" });
function rPlinth(room, c) {   // the kit's stone plinth: solid, its top a ledge where the stones' tops are
  block(c, GR - 3, 4, 3, 1); platAt(c, GR * T - KIT.plinth.h + 6, 4); for (let k = 0; k < 4; k++) artSolid.add((c + k) + "," + (GR - 3));
  region.props.push({ room, n: "plinth", x: c * T + 2 * T - KIT.plinth.w / 2, y: GR * T + 2 - KIT.plinth.h });
}
function rStone(room, c, n = "tw_step2", flip = false) {   // (Glen 11-05) his rough stone step or slab, standing on the ground from column c: solid underneath, its tops ledges
  const k = KIT[n], top = FOOT - k.h, wc = n === "tw_slab" ? 6 : 5;
  block(c + 1, GR - 1, wc - 2, 1, 1); for (let x = c + 1; x < c + wc - 1; x++) artSolid.add(x + "," + (GR - 1));   // (a stub inside the stones: its tile edges stay hidden behind them)
  if (n === "tw_slab") platAt(c, top + 6, wc);
  else { const hi = flip ? c + 2 : c, lo = flip ? c : c + 3; platAt(hi, top + 6, 3); platAt(lo, top + 26, 2); }   // (the high step, and the lower one beside it)
  region.props.push({ room, n, x: c * T + (wc * T - k.w) / 2, y: top, flip });
}
function rButtress(room, n, c, flip = false) {   // (Glen 11-05) a buttress or pier against the wall, centred on column c; behind David. A pier's cap is a ledge
  const k = KIT[n]; region.props.push({ room, n, x: c * T + T / 2 - k.w / 2, y: FOOT - k.h, flip });
  if (n === "tw_pier") platAt(c - 2, FOOT - k.h + 8, 5);
}
// (Glen 11-06) ladders between walkways (Part One's town_ladder): Up / Down to climb (main.js: ladders with a bottom, bot)
function rLadder(room, x, topY, botY) {
  const c = Math.round(x / T) - 1;
  const l = { c, r: topY / T, bot: botY / T, rungs: [], top: { dir: 0, y: topY }, room, x: (c + 1) * T, topY, botY };
  ladders.push(l); region.ladders.push({ room, x: l.x, top: topY, bot: botY });
}
function drawRegionLadders(camX) {
  const img = typeof ITEM !== "undefined" && ITEM.town_ladder; if (!img || !img.naturalWidth) return;
  const w = 2 * T - 4, sc = w / img.naturalWidth, segH = img.naturalHeight * sc * 0.86;   // (tiled: the picture repeats down a long one)
  for (const l of region.ladders) {
    const x = l.x - camX - w / 2; if (x > W || x + w < 0) continue;
    if (l.rope) { drawRope(l.x - camX, l.top - 30, l.bot + 2); continue; }   // (World 2: a rope between two walkways, climbed like a ladder)
    const top = l.top - 26, bot = l.bot + 4;
    ctx.save(); ctx.beginPath(); ctx.rect(x - 4, top, w + 8, bot - top); ctx.clip();
    for (let y = top; y < bot; y += segH) ctx.drawImage(img, x, y, w, img.naturalHeight * sc);
    ctx.restore();
  }
}
function drawProps(camX) {
  for (const p of region.props) {
    if (p.front) continue;   // (drawRegionFront: over David)
    if (p.draw && p.draw(p, camX)) continue;   // (a prop that draws itself, e.g. Michal in her window, ramah.js; false: the picture)
    const k = KIT[p.n], im = kitImg(p.n), x = Math.round(p.x - camX), s = p.s || 1; if (!im || x > W || x + k.w * s < 0) continue;
    if (p.y > camY + H + 50 || p.y + k.h * s < camY - 120) continue;   // (a tall room: off above or below)
    if (p.filter) { ctx.save(); ctx.filter = p.filter; }   // (e.g. a window at night)
    if (k.pad) { const [l, t, r, b] = k.pad; ctx.drawImage(im, x - l * s, Math.round(p.y - t * s), (k.w + l + r) * s, (k.h + t + b) * s); }   // (pad: the picture runs past the piece's box, its light spilling out: w, h are the frame)
    else if (p.flip) { ctx.save(); ctx.translate(x + k.w * s, 0); ctx.scale(-1, 1); ctx.drawImage(im, 0, Math.round(p.y), k.w * s, k.h * s); ctx.restore(); }   // (mirrored)
    else ctx.drawImage(im, x, Math.round(p.y), k.w * s, k.h * s);
    if (p.filter) ctx.restore();
    if (p.legs) {   // the legs on down to the ground: the band of rows that's only legs, again and again
      const [a, b] = KIT.LEG, bh = b - a;
      for (let y = p.y + b; y < GR * T + 6; y += bh) ctx.drawImage(im, 0, a, k.w, bh, x, Math.round(y), k.w, bh);
    }
  }
}

// ---- the save: which rooms you've been in, what you've found, which seals you've seen, where you last saved ----
const region = { room: null, fade: 0, trans: null, mapOpen: false, mapT: 0, inited: false, sealNear: null,
  doors: [], relics: [], ladders: [], seals: [], walls: [], blocks: [], props: [], holes: [], crumbles: [], beasts: [], talkers: [], paths: [], ledges: [], climb: null, breaks: [], drops: [], save: { at: null, explored: [], taken: [], seen: [], sealsSeen: [] } };
function regionSaveKey() { return slotKey("david3Region") + "_" + REGION.key; }   // (read in buildRegion: slotKey is main.js's)
function regionCamY() {   // main.js: how far up the camera is (0 but in a tall room: keep David about 60% down the screen)
  if (!REGION_ON) return 0;
  const r = region.room || roomAt(david.x); if (!r || !r.up) return 0;
  // (Glen 11-06) steady, like a platformer: a jump doesn't move it; it settles on the height he lands at (or stands on a
  // ladder at), and only follows him in the air if he gets near the top or bottom of the screen
  const d = david, footed = d.onGround || d.state === "climb" || region.climb || d.deadT > 0;
  if (footed || region.camFootY == null) region.camFootY = d.y;
  // (Glen 12-01: things up high for Jonathan's bow) holding Up, standing still a moment (aiming up): the view rises
  const L = RTUNE.LOOK_UP, want = d.onGround && held("up") && Math.abs(d.vx) < 30 && !region.climb ? 1 : 0;
  region.lookHold = want ? (region.lookHold || 0) + 1 : 0;
  region.look = (region.look || 0) + ((region.lookHold > L.WAIT ? 1 : 0) - (region.look || 0)) * L.EASE;
  let y = region.camFootY - H * 0.6 - region.look * L.PX;
  y = Math.min(y, d.y - 170); y = Math.max(y, d.y - H + 90 - region.look * L.LOW);   // (never lose him off the top or bottom)
  return Math.max(-r.up * T, Math.min(0, y));
}
function regionWrite() { try { localStorage.setItem(regionSaveKey(), JSON.stringify(region.save)); } catch (e) {} }
const regionHas = (list, id) => region.save[list].includes(id);
const everHas = id => regionHas("taken", id) || (region.carried || []).some(c => (c.taken || []).includes(id));   // (this region, or one before it)
function regionAdd(list, id) { if (!regionHas(list, id)) { region.save[list].push(id); regionWrite(); } }
// where David starts: the olive press he last saved at, or the start of the fields
function regionStartCol() {   // the olive press you last saved at
  const s = region.save, home = roomById(REGION.start || "fields").c0 + 3;
  // (11-11) picked from the land map (a place that's one part of a stage: Gath in World 3): start in its room, unless
  //  the olive press he last saved at is already in or past it
  let pick = null; try { pick = sessionStorage.getItem("david3StartRoom"); sessionStorage.removeItem("david3StartRoom"); } catch (e) {}
  if (pick && REGION.rooms.some(r => r.id === pick)) {
    const at = s.atRoom && REGION.rooms.some(r => r.id === s.atRoom) ? REGION.rooms.findIndex(r => r.id === s.atRoom) : -1;
    if (at < REGION.rooms.findIndex(r => r.id === pick)) return roomById(pick).c0 + 3;
  }
  if (s.at == null) return home;
  // (11-07: saved by room + offset, so adding rooms doesn't move it. An old save (a bare column): the nearest press to it,
  //  and only if it's close; otherwise the region's start.)
  if (s.atRoom && REGION.rooms.some(r => r.id === s.atRoom)) return roomById(s.atRoom).c0 + s.atOff;
  let best = null; for (const f of fires) { const c = Math.round((f.x - 30) / T); if (best == null || Math.abs(c - s.at) < Math.abs(best - s.at)) best = c; }
  return best != null && Math.abs(best - s.at) <= 2 ? best : home;
}

// ---- building (called by main.js's layout, so its helpers exist by then) ----
// a door: kind "door" (a doorway), "stairs" (a stair going down / up), "well" (down a well), "rope" (a rope up out of
// the well); to: the door id it leads to; need: the skill that unseals it
function rTowerLedge(room, x, deckY, n, flip = false) {   // one of his post-and-arm ledges: deck at deckY; flip: the post on the right
  const k = KIT[n], a0 = flip ? x : x + k.post, a1 = flip ? x + k.w - k.post : x + k.w;
  const c0 = Math.ceil(a0 / T), c1 = Math.floor(a1 / T); platAt(c0, deckY, Math.max(1, c1 - c0));
  region.props.push({ room, n, x, y: deckY - k.deck, flip });
  return [a0, a1];
}
function rLedge(room, c, y, w) { platAt(c, y, w); region.ledges.push({ room, c, w, y }); }   // a plain stone ledge (Part One's art) to stand on
function rDoor(id, room, c, kind, to, need = null) { region.doors.push({ id, room, c, x: c * T + T / 2, kind, to, need }); }
function rRelic(id, kind, c, r, text = null, need = null) { region.relics.push({ id, kind, c, r, x: c * T + T / 2, y: (r + 1) * T, text, need, t: Math.random() * 6 }); }   // (need: hidden until that's in "taken")
const relicHidden = f => f.need && !regionHas("taken", f.need);
function rSeal(id, room, c, need, say, x0, x1) { region.seals.push({ id, room, need, say, x: c * T + T / 2, x0: x0 * T, x1: x1 * T }); }
const sealOpen = s => hasSkill(s.need);
const onTop = y => y / T - 1;   // the row to give rBreak / rRelic for something sitting on a ledge whose top is y px (platAt)
function rBreak(kind, room, c, r) { region.breaks.push({ kind, room, x: c * T + T / 2, y: (r + 1) * T, broken: false, fade: 0 }); }

function buildRegion() {
  FOOT = GR * T + 4; sxReset(); region.talkers.length = 0; region.paths.length = 0; region.pathWalk = null;
  try { Object.assign(region.save, JSON.parse(localStorage.getItem(regionSaveKey()) || "{}")); } catch (e) {}
  { const f = new URLSearchParams(location.search).get("forget");   // (testing: "?forget=a,b" takes those out of the save, to see them again)
    if (f) { const ids = f.split(","); for (const k in region.save) if (Array.isArray(region.save[k])) region.save[k] = region.save[k].filter(id => !ids.includes(id)); regionWrite(); } }
  // rock between rooms (and before the first)
  for (const r of REGION.rooms) rock(r.c0 - RTUNE.GAP, TOP_ROW, RTUNE.GAP, ROWS - TOP_ROW);
  const last = REGION.rooms[REGION.rooms.length - 1]; rock(last.c0 + last.w, 0, RTUNE.GAP, ROWS);
  const R = id => roomById(id).c0;
  if (REGION.build) { REGION.build(R); return; }   // (another region's own rooms: ramah.js)

  // -- The Fields: Philistine raids come later; for now the wild things, a ledge climb to a stone, and the watchtower rock
  let c = R("fields");
  ground(c, c + 83);
  // (Glen 11-05: built from his Fields kit, orthographic, on his sky and hills; a few plants pass close in front)
  campfire(c + 4, GR - 1);   // an olive press: the save point (drawn as Glen's press: drawRegionFire)
  oliveRow(c + 9, 16, 5);
  rBreak("jar", "fields", c + 14, 16); rBreak("jar", "fields", c + 15, 16);
  rDeco("fields", "fg_grass", c + 12, true, 1.35);
  rLowWall("fields", c + 18);
  { const c1 = rTerrace("fields", c + 24, 1); oliveRow(c + 25, onTop(FOOT - 136) - 0.4, c1 - c - 26); }
  { const by = rOliveTree("fields", c + 33); rRelic("g_stone_fields", "stone", c + 46, onTop(by)); oliveRow(c + 44, onTop(by) - 0.4, 1); }
  rDeco("fields", "fg_branch", c + 30, true, 1.3);
  snake("viper", c + 40); critter("scorpion", c + 48);
  rBreak("basket", "fields", c + 47, 16);
  rDeco("fields", "fg_thorn", c + 44, true, 1.35);
  // the watchtower: too sheer to climb without the wall climb (Up at either face, then Up / Down; it tops out onto the
  // top). (Glen 11-04: all the way down to the ground: the wall climb is the way over.) (11-05: his round tower)
  { const k = KIT.f_tower, top = FOOT - k.h + 6;
    rock(c + 52, 7, 6, 10); for (let i = 0; i < 6; i++) artSolid.add((c + 52 + i) + ",7");   // (the rock inside the tower's walls)
    region.props.push({ room: "fields", n: "f_tower", x: (c + 55) * T - k.w / 2, y: FOOT - k.h });
    platAt(c + 52, top, 6);
    region.walls.push({ room: "fields", x0: (c + 52) * T, x1: (c + 58) * T, top: 7 * T, need: "wallClimb", seal: "g_seal_tower" });
    rSeal("g_seal_tower", "fields", c + 50, "wallClimb", "The watchtower is too sheer to climb. Not yet.", c + 46, c + 52);
    rRelic("g_pom_tower", "pomegranate", c + 55, onTop(top)); }
  rDeco("fields", "f_fig", c + 63);
  rPhil("fields", c + 71, GR * T, 5); rPhil("fields", c + 79, GR * T, 4);   // (Glen 11-05) a Philistine raiding party in the fields (18:30)
  oliveArc(c + 62, 16, 6); rBoulder("fields", c + 66);
  deco("olive_tree", c + 72, 16, 1.05, "back", "golden_olive");
  rDeco("fields", "fg_grass", c + 68, true, 1.35);
  snake("whip", c + 76);
  rDeco("fields", "f_gate", c + 80);
  rDeco("fields", "fg_branch", c + 78, true, 1.3);

  // -- The Town: the market, rooftops, and the old well (down into the cisterns: needs the rope)
  c = R("town");
  ground(c, c + 73);
  // (Glen 11-05: built from his Town kit on his town and the Fields sky, Super Mario World style: up the stair and over
  // the roofs, the awning, the high roof with the Truth; washing and a palm pass close in front)
  { const X = k => (c + k) * T;
    rDeco("town", "t_house", c + 3); rDeco("town", "t_house", c + 29); rDeco("town", "t_house", c + 70);
    rBreak("pots", "town", c + 7, 16);
    rDeco("town", "t_stall", c + 9); oliveRow(c + 8, 16, 3);
    rTownStair("town", c + 12);
    rRoof("town", X(18), 420, 2); oliveRow(c + 21, onTop(420) - 0.4, 5);
    rDeco("town", "tfg_cloth", c + 25, true, 1.3, -120);
    rAwning("town", c + 38);
    rRoof("town", X(43), 330, 0); rBreak("jar", "town", c + 47, onTop(330));
    campfire(c + 46, GR - 1);   // an olive press (the save point)
    rRoof("town", X(52), 230, 1); rBreak("lamp", "town", c + 55, onTop(230));
    rRelic("g_truth_song", "truth", c + 59, onTop(230),
      "David went out wherever Saul sent him, and behaved himself wisely; and Saul set him over the men of war. It was good in the sight of all the people, and also in the sight of Saul's servants. (1 Samuel 18:5)");   // (the song itself is the town's story scene: updateStory)
    rDeco("town", "tfg_jar", c + 50, true, 1.35, FOOT - KIT.tfg_jar.h + 190);   // (Glen 11-05: low, only the rim over the path; its cut-off bottom well under the screen)
    rDoor("d_well", "town", c + 56, "well", "d_wellrope", "rope");
    rSeal("g_seal_well", "town", c + 56, "rope", "An old well, deep and dark. You'd need a rope to get down there.", c + 53, c + 59);
    rBreak("jar", "town", c + 51, 16); rBreak("basket", "town", c + 64, 16); oliveRow(c + 61, 16, 6);
    rPost("town", c + 66);
    rDeco("town", "t_jars", c + 68);
    rDeco("town", "tfg_palm", c + 64, true, 1.3, -40); }

  // -- The Walls: the fortress yard, the gate into the palace, the stair down to the cellars. (Glen 11-04: a long room,
  // built from his kit on his repeating wall: walkways at different heights, plinths, the gate and the stair down)
  c = R("walls"); const X = k => (c + k) * T;
  ground(c, c + 199);
  for (let k = c; k <= c + 199; k++) for (let rr = GR; rr < ROWS; rr++) artSolid.add(k + "," + rr);   // (his wall picture's own paving is the ground: no tiles drawn over it)
  const walks = [], W_ = (x, y, n) => { const x1 = rWalk("walls", x, y, n); walks.push({ x0: x, x1, y, n }); return x1; };   // (every walkway's span: the ladders, birds, Philistines and pillars use them)
  oliveRow(c + 5, 16, 4);
  rStone("walls", c + 9);
  W_(X(15), 400, 1);
  W_(X(34), 270, 0); oliveRow(c + 35, onTop(270) - 0.4, 5); rBreak("jar", "walls", c + 42, onTop(270));
  critter("scorpion", c + 48);
  rKitDoor("d_gate", "walls", c + 55, "door", "d_hallsgate", "tw_door_arch");   // (Glen 11-05: his stone doors match his rougher wall)
  rStone("walls", c + 61, "tw_slab");
  W_(X(67), 420, 2); oliveRow(c + 72, onTop(420) - 0.4, 6);
  W_(X(90), 290, 0); rBreak("jar", "walls", c + 96, onTop(290));
  W_(X(104), 160, 0);
  rRelic("g_stone_walls", "stone", c + 110, onTop(160));
  snake("viper", c + 100);
  rKitDoor("d_down", "walls", c + 125, "stairs", "d_cellarup", "tw_door_open");
  W_(X(132), 430, 3); oliveRow(c + 138, onTop(430) - 0.4, 8);
  rBreak("basket", "walls", c + 145, 16);
  rKitDoor("d_tower", "walls", c + 153, "door", "d_towerdown", "tw_door_open");   // (Glen 11-05) up into the watchtower
  W_(X(161), 300, 0); rBreak("lamp", "walls", c + 166, onTop(300));
  rPhil("walls", c + 22, GR * T, 4); rPhil("walls", c + 108, GR * T, 5);   // (Glen 11-05) and in the yard
  rStone("walls", c + 177, "tw_step2", true); critter("hedgehog", c + 186); oliveRow(c + 188, 16, 4);
  // (Glen 11-05) the way out: a gate at the far end of the Walls, locked; the bronze key from the top of the watchtower
  // opens it, and David slips out of Gibeah (19:12: "he went, fled, and escaped"). Next region's road starts here, later.
  // (Glen 11-06) the Walls' upper levels: eight rows of his walkways, staggered like brickwork (not stacked), ladders
  // between a row and the next where they overlap, crows and ravens on them, Philistines walking the wider ones; a plank
  // walk along the top of the wall, end to end. ROWS_UP: each row's deck (px) and its walkways [column, middle pieces]
  { const wr = roomById("walls"), deck = wallTopY(wr) + TALL_WALL.DECK, lower = walks.slice();
    rock(c, TOP_ROW, wr.w, -wr.up - TOP_ROW);   // (above the sky: the ceiling)
    // brickwork: each row starts 14 or 4 / 18 columns over from the one below, a walkway every 32 columns, the widths
    // varying (middle pieces 1, 2, 1, 0); each overlaps one below by 3-8 columns, where its ladder goes
    const ROWS_UP = [-60, -270, -480, -690, -900, -1110, -1320, -1530].map((y, k) => {
      const row = []; let col = 3 + [0, 14, 4, 18][k % 4];
      for (let i = 0; ; i++, col += 32) { const n = [1, 2, 1, 0][(i + k) % 4]; if (col + 6 + 5 * n > 190) break; row.push([col, n]); }
      return [y, row];
    });
    let below = lower, k = 0;
    for (const [y, row] of ROWS_UP) {
      const here = row.map(([col, n]) => { W_(X(col), y, n); return walks[walks.length - 1]; });
      for (const u of here) {   // a ladder down to the row below, where they overlap most
        let best = null, ov = 0;
        for (const l of below) { const o = Math.min(u.x1, l.x1) - Math.max(u.x0, l.x0); if (o > ov) { ov = o; best = l; } }
        if (best && ov >= 2.5 * T) rLadder("walls", (Math.max(u.x0, best.x0) + Math.min(u.x1, best.x1)) / 2, y, best.y);
      }
      here.forEach((u, i) => {
        const mid = Math.round((u.x0 + u.x1) / 2 / T);
        if ((i + k) % 3 === 0) oliveRow(mid - 2, y / T - 1.4, 4);
        if ((i + k) % 4 === 2) rBreak("jar", "walls", mid + 2, onTop(y));
        if ((i + k) % 2 === 1) bird(k < 4 ? "crow" : "raven", "walls", (u.x0 + u.x1) / 2 + 40, y);   // (Glen 11-06: more crows)
        if (u.n >= 1 && (i + k) % 3 === 1) rPhil("walls", mid, y, Math.max(3, Math.round((u.x1 - u.x0) / T / 2) - 2));   // (Glen 11-06: Philistines on the ledges too)
      });
      below = here; k++;
    }
    for (const i of [0, 2, 4]) { const u = below[i]; rLadder("walls", u.x0 + (u.x1 - u.x0) * 0.3, deck, u.y); }   // up onto the top of the wall
    // the top of the wall: a plank walk end to end, so he runs on boards, not on the broken battlements
    for (let px = X(1); px < X(wr.w - 1); px += KIT.tw_walk.w - 4) region.props.push({ room: "walls", n: "tw_walk", x: px, y: deck - 6 });
    platAt(c + 1, deck, wr.w - 2);
    oliveRow(c + 20, deck / T - 1.4, 10); oliveRow(c + 140, deck / T - 1.4, 10);
    rRelic("g_pom_walltop", "pomegranate", c + 92, deck / T - 1);
    bird("crow", "walls", X(70), deck); bird("crow", "walls", X(150), deck); bird("raven", "walls", X(110), deck);
    rPhil("walls", c + 45, deck, 10); rPhil("walls", c + 120, deck, 10); rPhil("walls", c + 175, deck, 8);   // (Glen 11-05) Philistines up on the wall: a raid (18:30)
    // (Glen 11-06) his buttresses and piers: only where no walkway, ladder, door or stone stands in front of them; behind everything
    const box = p => ({ x0: p.x - 30, x1: p.x + KIT[p.n].w + 30, y0: p.y - 30, y1: p.y + KIT[p.n].h });
    const taken = region.props.filter(p => p.room === "walls").map(box).concat(region.ladders.filter(l => l.room === "walls").map(l => ({ x0: l.x - 70, x1: l.x + 70, y0: l.top, y1: l.bot })));
    const PIL = ["tw_buttress", "tw_pier", "tw_buttress_ruin", "tw_pier_stub"];
    const before = region.props.length; let last = -99, j = 0;
    for (let col = 4; col < wr.w - 6; col++) {
      if (col - last < 12) continue;
      for (let t = 0; t < PIL.length; t++) {   // the tallest that fits here (a stub where a walkway's above)
        const n = PIL[(j + t) % PIL.length], q = { room: "walls", n, x: X(col) + T / 2 - KIT[n].w / 2, y: FOOT - KIT[n].h, flip: j % 2 === 1 }, b = box(q);
        if (taken.some(t => b.x0 < t.x1 && b.x1 > t.x0 && b.y0 < t.y1 && b.y1 > t.y0)) continue;
        region.props.push(q); taken.push(b); last = col; j++; break;
      }
    }
    const pillars = region.props.splice(before);
    const first = region.props.findIndex(p => p.room === "walls"); region.props.splice(first, 0, ...pillars);   // (drawn first: behind the walkways)
  }
  rDoor("d_exit", "walls", c + 196, "exit", null); Object.assign(region.doors[region.doors.length - 1], { key: "g_tower_key" });

  // -- The Watchtower (Glen 11-05): Castlevania-tall, a climb of ledges zig-zagging up six screens to the lookout.
  // (A first build to try the up-and-down camera: his tower art, the birds, the key or lever to come.)
  { const tc = R("tower"), tw = roomById("tower");
    ground(tc, tc + tw.w - 1);
    rock(tc, TOP_ROW, tw.w, -tw.up - TOP_ROW);   // the roof
    rock(tc, TOP_ROW, tw.inset, ROWS - TOP_ROW); rock(tc + tw.w - tw.inset, TOP_ROW, tw.inset, ROWS - TOP_ROW);   // its side walls (and the air outside them: drawn by drawTowerEnds)
    const ic = tc + tw.inset;   // the first column inside
    rKitDoor("d_towerdown", "tower", ic + 4, "door", "d_tower", "tw_door_open");
    // (Glen 11-05: nothing in front of a door or a window) every piece's box, so the next one can keep clear of it
    const boxes = [], boxOf = p => ({ x0: p.x - 12, x1: p.x + KIT[p.n].w + 12, y0: p.y - 12, y1: p.y + KIT[p.n].h + 12 });
    const hits = q => boxes.some(b => q.x0 < b.x1 && q.x1 > b.x0 && q.y0 < b.y1 && q.y1 > b.y0);
    boxes.push(boxOf(region.props[region.props.length - 1]));   // the door
    const put = p => { const q = boxOf(p); if (hits(q)) return false; boxes.push(q); region.props.push(p); return true; };
    // his ledges, zig-zagging across both screens and back, 3 rows a step; olives, jars, nests and lamps along the way
    const X0 = (tc + tw.inset) * T, X1 = (tc + tw.w - tw.inset) * T, STEP = 3, ACROSS = 250, pieces = ["tw_ledge_l", "tw_ledge_m", "tw_ledge_l", "tw_ledge_crack", "tw_ledge_l", "tw_beam"];
    const perches = [];
    let x = X0 + 330, dir = 1, i = 0;   // (the first one starts past the door)
    for (let r = GR - STEP; r > -tw.up + 11; r -= STEP, i++) {
      const n = pieces[i % pieces.length], k = KIT[n];
      if (dir > 0 && x + k.w > X1 - 20) { dir = -1; x = X1 - 20 - k.w; }
      if (dir < 0 && x < X0 + 20) { dir = 1; x = X0 + 20; }
      const [a0, a1] = rTowerLedge("tower", x, r * T, n, dir < 0);
      boxes.push(boxOf(region.props[region.props.length - 1]));
      const mid = Math.round((a0 + a1) / 2 / T);
      if (i % 3 === 1) oliveRow(mid - 1, r - 1.4, 3);
      if (i % 5 === 3) rBreak("jar", "tower", mid, r - 1);
      if (i % 7 === 5) put({ room: "tower", n: "tw_nest", x: a1 - 120, y: r * T - KIT.tw_nest.h + 8 });
      if (i % 4 === 2) perches.push({ x: (a0 + a1) / 2, y: r * T });
      x += dir * ACROSS;
    }
    // his windows and lamps up the walls, only where no ledge, nest or door is in front of them; the big bright one at the lookout
    const WINS = ["tw_win_slit", "tw_win", "tw_win_arch", "tw_win_slit_dark", "tw_win", "tw_hatch", "tw_win_arch", "tw_win_slit"];
    const XS = [0.12, 0.6, 0.33, 0.85, 0.2, 0.5, 0.72, 0.04, 0.92, 0.42];
    for (let k = 0, y = GR * T - 300; y > -tw.up * T + 600; y -= 300, k++) {
      const n = WINS[k % WINS.length];
      for (let j = 0; j < XS.length; j++) if (put({ room: "tower", n, x: X0 + XS[(k + j) % XS.length] * (X1 - X0 - KIT[n].w), y: y - KIT[n].h, back: true })) break;
      if (k % 3 === 1) for (let j = 0; j < XS.length; j++) if (put({ room: "tower", n: "tw_lamp", x: X0 + XS[(k + j + 4) % XS.length] * (X1 - X0 - KIT.tw_lamp.w), y: y - 120, back: true })) break;
    }
    // (the windows and lamps go behind everything else in the tower)
    const back = region.props.filter(p => p.back), rest = region.props.filter(p => !p.back);
    region.props.length = 0; region.props.push(...back, ...rest);
    // the birds (Glen 11-05: Part One's ravens and eagles): crows low down, ravens in the middle, eagles near the top
    for (const p of perches) bird(p.y > -1100 ? "crow" : p.y > -2300 ? "raven" : "eagle", "tower", p.x, p.y);
    const topR = -tw.up + 8;   // the lookout: a plank floor right across, the battlements at each end

    for (let px = X0; px < X1; px += KIT.tw_walk.w - 4) region.props.push({ room: "tower", n: "tw_walk", x: px, y: topR * T - 6 });
    platAt(tc + tw.inset, topR * T, tw.w - 2 * tw.inset);
    region.props.push({ room: "tower", n: "tw_parapet", x: X0 + 10, y: topR * T - KIT.tw_parapet.h + 4 });
    region.props.push({ room: "tower", n: "tw_parapet", x: X1 - 10 - KIT.tw_parapet.w, y: topR * T - KIT.tw_parapet.h + 4, flip: true });
    oliveRow(ic + 12, topR - 1.4, 10); rRelic("g_stone_tower", "stone", ic + 40, topR - 1);
    rRelic("g_tower_key", "key", ic + 52, topR - 1);   // (Glen 11-05) the reward for the climb: what it opens comes later
  }

  // -- The Palace Halls (up through the gate)
  c = R("halls");
  ground(c, c + 61);
  // (Glen 11-05: built from his Palace Halls kit: cedar columns behind, the stair, the balconies with their railings in
  // front of David, a pedestal, the arched door back out to the walls)
  { const X = k => (c + k) * T;
    for (const k of [2, 12, 22, 32, 42, 52, 60]) rColumn("halls", c + k);
    rKitDoor("d_hallsgate", "halls", c + 5, "door", "d_gate", "hall_door");
    rBreak("hall_lamp", "halls", c + 14, 16);
    rStair("halls", c + 10);
    rLedge("halls", X(16), 400, 1); oliveRow(c + 19, onTop(400) - 0.4, 5);
    rLedge("halls", X(30), 280, 0); rRelic("g_stone_halls", "stone", c + 34, onTop(280));
    rBreak("hall_lamp", "halls", c + 34, 16);
    rPedestal("halls", c + 40);
    campfire(c + 46, GR - 1);   // an olive press (the save point). (Glen 11-06: it was a campfire here; every save is an olive press)
    rLedge("halls", X(49), 430, 0); oliveRow(c + 51, onTop(430) - 0.4, 3);
    rBreak("hall_lamp", "halls", c + 56, 16); }

  // -- The Harp Room: the boss (1 Samuel 18:10-11). (Glen 11-05: his throne room kit and wall.) David sits on the stool
  // and plays; the king, tormented, takes up his spear and throws it, twice; David gets up and jumps; the music calms him
  c = R("harp");
  ground(c, c + 39);
  { rDeco("harp", "hr_column", c + 2); rDeco("harp", "hr_banner", c + 7, false, 1, 150); rDeco("harp", "hr_brazier", c + 10);
    rDeco("harp", "hr_rug", c + 15, false, 1, GR * T - 14);   // (David sits on the rug to play)
    rDeco("harp", "hr_banner", c + 22, false, 1, 150); rDeco("harp", "hr_brazier", c + 25); rDeco("harp", "hr_rack", c + 28);
    rDeco("harp", "hr_throne", c + 35); rDeco("harp", "hr_column", c + 38);
    rRelic("g_truth_spears", "truth", c + 5, 16,
      "My soul is among lions. I lie among those who are set on fire, even the sons of men, whose teeth are spears and arrows, and their tongue a sharp sword. (Psalm 57:4)", "g_harp_wall");
    Object.assign(region.relics[region.relics.length - 1], { x: c * T + HARP_WALL.BOOK_X, y: HARP_WALL.BOOK_Y });   // (in the hole)
    region.harp = { c, crackX: c * T + HARP_WALL.X, dust: [], empty: regionHas("taken", "g_harp_done"), wallHits: 0, stoolX: (c + 15) * T + T / 2, saulX: (c + 31) * T + T / 2, wallX: (c + 1) * T + 10, phase: "wait", calm: 0, escapes: 0, t: 0, spear: null, stuck: [], told: false }; }

  // -- The Cellars (down the stair): storerooms; a cracked wall (Goliath's sword) hides an oil jar
  c = R("cellars");
  ground(c, c + 63);
  // (Glen 11-05: built from his Cave kit on his cave wall: the ruined arch up to the walls, shelves with a bench and
  // crates stacked on them up to the stone, and his cracked wall, broken open once David has Goliath's sword)
  { const X = k => (c + k) * T;
    rKitDoor("d_cellarup", "cellars", c + 4, "stairs", "d_down", "c_ruindoor");
    region.props[region.props.length - 1].x -= 24;   // (the doorway is right of the piece's middle)
    oliveRow(c + 8, 16, 4); rBreak("jar", "cellars", c + 13, 16);
    rPiece("cellars", "c_beam", X(14), FOOT, [[8, 200, 2]]);                                   // a bench: a step up
    const [x1, top] = rShelves("cellars", X(19), 2);                                            // shelves along the wall
    rBreak("lamp", "cellars", c + 20, onTop(top)); oliveRow(c + 21, onTop(top) - 0.4, 3);
    const by = rPiece("cellars", "c_beam", X(25), top, [[8, 200, 2]]);                         // a bench up on the shelves
    const cy = rPiece("cellars", "c_crates", X(30), top, [[84, 150, 4]]);                      // crates and sacks on them
    rRelic("g_stone_cellar", "stone", c + 33, onTop(cy + 4));
    rPiece("cellars", "c_jars", X(36), FOOT);
    // (Glen 11-05) a hole in the floor: down into the deep cellar
    rHole("cellars", c + 38, 3, { to: { room: "deep", c: 62, facing: -1 } });
    rDoor("d_hole", "cellars", c + 39, "hole", "d_deeprope");
    critter("scorpion", c + 33); rBreak("pots", "cellars", c + 41, 16);
    rPiece("cellars", "c_steps", X(42), FOOT, KIT.c_steps.steps.map((t, i) => [i * 36 + 4, i * 36 + 34, t + 1]));
    const [x2, top2] = rShelves("cellars", X(47), 0); rBreak("jar", "cellars", c + 49, onTop(top2));
    rPiece("cellars", "c_basin", X(52), FOOT);
    // the cracked wall: floor to ceiling across the passage (his art), until Goliath's sword breaks it
    if (!hasSkill("heavySword")) { block(c + 55, 0, 6, 17, 1); for (let i = 0; i < 6; i++) artSolid.add((c + 55 + i) + ",0"); }   // (solid, drawn only as his wall)
    rSeal("g_seal_crack", "cellars", c + 55, "heavySword", "Cracked stone, with a draft coming through. Something heavy could break it.", c + 51, c + 56);
    region.crack = { c: c + 55, r: 0, w: 6, h: 17 };
    rPiece("cellars", "c_brokendoor", X(60) - 60, FOOT);                                        // the old storeroom behind it
    rRelic("g_oil_cellar", "oil", c + 61, 16);
    oliveRow(c + 62, 16, 2); }

  // -- The Deep Cellar (down the hole in the cellars' floor; Glen 11-05): webs and roots, spiders on their threads, a
  // bat, rats; planks over one pit, a floor that gives way over another; the rope back up; the way on to the cisterns
  c = R("deep");
  ground(c, c + 69);
  { const X = k => (c + k) * T;
    rDoor("d_deeprope", "deep", c + 65, "rope", "d_hole");
    oliveRow(c + 56, 16, 4); rRat("deep", c + 54, 4);
    rSpider("deep", c + 49, 210);
    rHole("deep", c + 42, 4, { planks: true });
    rBat("deep", c + 37, 100); rBreak("jar", "deep", c + 35, 16);
    rHole("deep", c + 28, 4, { crumble: true });
    rSpider("deep", c + 24, 180); rRat("deep", c + 20, 3);
    rHole("deep", c + 15, 3);
    oliveRow(c + 13, 16, 2);
    const [, top] = rShelves("deep", X(3), 0);
    const cy = rPiece("deep", "c_crates", X(5), top, [[84, 150, 4]]);
    rRelic("g_stone_deep", "stone", c + 8, onTop(cy + 4));
    rCrawler("deep", c + 9, 2); }

  // -- The Cisterns (down the well, with the rope): a pomegranate and a Truth
  c = R("cisterns");
  ground(c, c + 41);
  rDoor("d_wellrope", "cisterns", c + 4, "rope", "d_well");
  // (Glen 11-05: built from his cave kit on his cave wall: the basin by the well's rope, a pit to jump, a bench up onto
  // the long shelves, a bench and crates stacked on them up to the Truth; a spider over the shelves, a rat below)
  { const X = k => (c + k) * T;
    rBreak("jar", "cisterns", c + 7, 16); rPiece("cisterns", "c_basin", X(8), FOOT);
    rHole("cisterns", c + 11, 3);
    rPiece("cisterns", "c_beam", X(15), FOOT, [[8, 200, 2]]);
    const [, top] = rShelves("cisterns", X(20), 1);
    rBreak("lamp", "cisterns", c + 21, onTop(top));
    const by = rPiece("cisterns", "c_beam", X(25), top, [[8, 200, 2]]);
    rRelic("g_pom_cistern", "pomegranate", c + 27, onTop(by + 2));
    const cy = rPiece("cisterns", "c_crates", X(32), top, [[84, 150, 4]]);
    rSpider("cisterns", c + 29, 170); rRat("cisterns", c + 37, 3);
    rPiece("cisterns", "c_jars", X(38), FOOT);
    rRelic("g_truth_covenant", "truth", c + 35, onTop(cy + 4),
    "Then the princes of the Philistines went out; and as often as they went out, David behaved himself more wisely than all the servants of Saul, so that his name was highly esteemed. (1 Samuel 18:30)"); }   // (the covenant itself is Jonathan's scene in the halls; the id stays for old saves)
  storyBuild(R);
}

// ---- running it ----
const roomAt = x => REGION.rooms.find(r => x >= (r.c0 - RTUNE.GAP) * T && x < (r.c0 + r.w) * T) || REGION.rooms[0];
function regionCam() {
  if (!REGION_ON) return null;
  const r = roomAt(david.x), a = r.c0 * T + RTUNE.CAM_TRIM, b = (r.c0 + r.w) * T - W - RTUNE.CAM_TRIM;
  return a > b ? [(a + b) / 2, (a + b) / 2] : [a, b];
}
function regionInit() {
  region.inited = true;
  sxPlace();   // (secrets.js: food, arrows, loose stones, Goliath's sword's, from its table)
  roomImg(MAP_SHEET.img); kitImg("olive_press");   // (the save point's picture: ready before the first one comes on screen)
  if (REGION.area) for (const n of [REGION.area.src, LMAP.SHEET, LMAP.LINES]) roomImg(n);   // (the map's pictures, ready before he opens it)
  for (const r of REGION.rooms) { for (const k of ["strip", "floor", "art", "block", "far", "mid", "near"]) roomImg(r[k]); (r.tower || []).forEach(roomImg); if (r.tower) { Object.values(TOWER.END).forEach(e => roomImg(e.img)); TOWER_TOP.pieces.forEach(p => roomImg(p.img)); } if (r.tallWall) Object.values(r.tallWall).forEach(roomImg); if (r.tower || r.tallWall) { roomImg("gibeah/sky_clouds"); roomImg("gibeah/sky_strip.jpg"); } }
     // (the tower's kit, ready before he climbs)   // load them all now (no old backdrop flashing first)
  // (Part Three: kit pictures load when a room first asks for one)
  // (Glen 11-06) a later region keeps what David earned before (REGION.carry: the regions before it): pomegranates,
  // Jonathan's robe, stones of remembrance, strength
  region.carried = (REGION.carry || []).map(k => { try { return JSON.parse(localStorage.getItem(slotKey("david3Region") + "_" + k) || "{}"); } catch (e) { return {}; } });
  for (const c of region.carried) region.save.str = Math.max(region.save.str || 0, c.str || 0);
  const allTaken = [region.save, ...region.carried].flatMap(c => c.taken || []);
  const poms = allTaken.filter(id => /^[a-z0-9]+_pom/.test(id)).length;
  const extra = Math.floor(poms / 4) * RTUNE.POM_HP + (everHas("g_jonathan") ? RTUNE.HP_PER_HEART : 0); david.maxHearts += extra; david.hearts += extra;   // (+ Jonathan's robe)   // every 4 pomegranates: the meter grows by a heart's worth, for good
  david.specialStones += allTaken.filter(id => /^[a-z0-9]+_stone/.test(id)).length;
  { const up = (strLevel() - 1) * STR.HP; david.maxHearts += up; david.hearts += up; }   // (strength: health for each level)
}
function regionGo(x, facing, after = null) {   // fade out, move, fade in (after: what happens once he's moved, e.g. onto a rope)
  region.trans = { t: 0, x, facing, moved: false, after };
}
// (Glen 11-07: "he ran along the bottom of the top of the bricks") a wall's solid block can only start on a tile line,
// below its stone top (the ledge): a little hop that cleared the block but not the ledge landed him on the block, down
// in the stones. Standing there, he's lifted onto the stones' top
function regionStoneTop(d) {
  if (!region.tops || !d.onGround || d.ladder) return;
  for (const t of region.tops) if (d.x > t.x0 && d.x < t.x1 && Math.abs(d.y - t.low) < 3) { d.y = t.top; if (d.vy > 0) d.vy = 0; return; }
}
function updateRegion(dt) {
  if (!REGION_ON) return;
  if (!region.inited) regionInit();
  const d = david; regionStoneTop(d);
  // the room he's in: the camera, the background and the map follow it
  const r = roomAt(d.x);
  lmapWalk(r);   // (levelmap.js: what he's covered)
  if (r !== region.room) {
    region.room = r;
    if (!regionHas("explored", r.id)) { regionAdd("explored", r.id); toast(region.save.explored.length === 2 ? r.name + ".  Press Select for the map." : r.name); }
    for (const b of region.breaks) if (b.room === r.id) { b.broken = false; b.t = 0; }   // come back in: they're whole again
    for (const b of region.beasts) if (b.room === r.id) Object.assign(b, b.ly != null ? { hy: b.ly } : {}, { x: b.hx, y: b.ly != null ? b.ly : b.hy, state: b.kind === "spider" || b.kind === "bat2" ? "hang" : BIRD[b.kind] ? "perch" : b.kind === "phil" ? "wait" : WILD[b.kind] ? "idle" : "walk", t: Math.random() * 3, dead: false, cool: BIRD[b.kind] ? RTUNE.BIRD_WAKE : 0, hp: WILD[b.kind] ? WILD[b.kind].hp || 1 : PHIL.HP, alpha: 1, dropX: undefined, strTaken: false, air: false, vy: 0, gone: false, flash: 0, down: false });   // (wildlife.js: the road animals)
    for (const k of region.crumbles) if (k.room === r.id && k.state !== "whole") { k.state = "whole"; k.t = 0; platAt(k.c, GR * T, k.w); }
    region.drops.length = 0; for (const q of sx.quivers) if (q.room === r.id) q.got = false;   // (secrets.js: the arrow bundles come back too)
    if (REGION.enter) REGION.enter(r);
  }
  regionFall(d);
  updateBreaks(dt); sxUpdate(dt, r); updateBeasts(dt, r); strWatch(); updateFloorCrumbles(dt, r); updateHarpRoom(dt, r); updateRegionScript(dt); updateStory(dt, r); journalWatch();
  if (REGION.update) REGION.update(dt, r);   // (another region's own: ramah.js)
  updateTalkers(r);
  bgWorld = r.bg || bgWorld;
  // going through: fade out, move him (and the party), fade back in
  const tr = region.trans;
  if (tr) {
    tr.t += dt;
    if (tr.hole && !tr.moved) { d.vy = 0; d.y = Math.min(d.y, GR * T + 90); }   // (down the hole: held there while it fades)
    if (tr.leave) {   // out of Gibeah: for now, back to the game's map (the travel map of the land comes later)
      region.fade = Math.min(1, tr.t / (RTUNE.FADE * 2));

      if (tr.t > RTUNE.FADE * 2 + 0.2 && !tr.gone) { tr.gone = true; try { sessionStorage.setItem("david3TitleSeen", "1"); } catch (e) {} location.href = "index.html"; }   // (Glen 11-06: the land map, the next stop revealed)
      return;
    }
    if (!tr.moved) {
      region.fade = Math.min(1, tr.t / RTUNE.FADE);
      if (tr.t >= RTUNE.FADE) { tr.moved = true; tr.t0 = tr.t; d.facing = tr.facing; moveParty(tr.x, GR * T); if (typeof p2 !== "undefined" && p2.on) { p2.x = tr.x - tr.facing * 60; p2.y = GR * T; p2.vx = p2.vy = 0; } if (tr.after) tr.after(); }
    } else {
      region.fade = Math.max(0, 1 - (tr.t - tr.t0) / RTUNE.FADE);
      if (region.fade <= 0) region.trans = null;
    }
    return;
  }
  if (d.deadT > 0) return;
  for (const h of region.holes) if (h.to && h.room === r.id && d.x > h.x0 && d.x < h.x1 && d.y > GR * T + 40) {   // down the hole, into the room below
    const n = roomById(h.to.room);
    region.trans = { t: 0, x: (n.c0 + h.to.c) * T, facing: h.to.facing || 1, moved: false, hole: true, after: () => { d.y = -30; d.vy = 0; d.onGround = false; setState("jump"); snapCamera(); } };
    return;
  }
  // off the edge of the room, into the next
  const left = r.c0 * T, right = (r.c0 + r.w) * T;
  // (Glen 11-13: "any time I jump to the left I end up in four tunnels") up a tall room, its sides are rock: out only at the bottom
  const low = !r.up || d.y > GR * T - RTUNE.TALL_EXIT;
  if (!low) d.x = Math.max(left + RTUNE.EDGE + BODY_W / 2 + 1, Math.min(right - RTUNE.EDGE - BODY_W / 2 - 1, d.x));
  if (r.left === "@road" && d.x < left + RTUNE.EDGE + BODY_W / 2 && held("left")) { region.trans = { t: 0, leave: true }; return; }   // the road out (Glen 11-03)
  if (low && r.leftDoor && d.x < left + RTUNE.EDGE + BODY_W / 2 && held("left")) {   // (Glen 11-12: "I always try to walk off screen") the edge goes where that door goes
    const to = region.doors.find(o => o.id === (region.doors.find(q => q.id === r.leftDoor) || {}).to); if (to) { regionGo(to.x - 30, -1); return; } }
  // (Glen 11-17) a side path's ends lead back out: outL / outR = [room, column]
  if (low && r.outL && d.x < left + RTUNE.EDGE + BODY_W / 2 && held("left")) { const n = roomById(r.outL[0]); regionGo((n.c0 + r.outL[1]) * T, -1); return; }
  if (low && r.outR && d.x > right - RTUNE.EDGE - BODY_W / 2 && held("right")) { const n = roomById(r.outR[0]); regionGo((n.c0 + r.outR[1]) * T, 1); return; }
  if (low && r.left && r.left !== "@road" && d.x < left + RTUNE.EDGE + BODY_W / 2 && held("left")) { const n = roomById(r.left); regionGo((n.c0 + n.w - 2) * T, -1); return; }
  if (low && r.right && d.x > right - RTUNE.EDGE - BODY_W / 2 && held("right")) { const n = roomById(r.right); regionGo((n.c0 + (n.inL || 2)) * T, 1); return; }   // (inL: a room whose left end isn't floor: the watercourse's pillar)
  // (Glen 11-17) a path into the picture: Up, he turns his back and walks off along it
  if (region.pathWalk) { const w = region.pathWalk; w.t += dt;
    if (!w.gone && w.t >= PATH.TURN + (w.p.walk || PATH.WALK)) { w.gone = true; const n = roomById(w.p.to); regionGo((n.c0 + w.p.at) * T, 1, () => { region.pathWalk = null; }); }
    return; }
  if (pressed("up") && d.onGround && !region.script.length && !(dialog.t > 0)) {
    const p = pathNear(r); if (p) { region.pathWalk = { p, t: 0, x: d.x }; d.vx = 0; d.charging = false; return; } }
  // a door, a stair, a well: Up
  if (region.climb) return;   // on the rope or the rock face (regionClimbHold)
  if (pressed("up") && d.onGround && (sxUp(d) || regionClimbStart(d))) return;   // (secrets.js: Goliath's sword at a tree, a wall, thorns)
  if (!d.onGround && regionClimbGrab(d)) return;   // (Glen 11-19: "when I jump to it I should stick like Spiderman when I press up"; 12-01, easier: or just pushing toward it)
  if (pressed("down") && d.onGround && regionClimbDown(d)) return;   // (Glen 11-19: like the well, Down at the edge of a rock face's top)
  if (pressed("up") && d.onGround) {
    const door = region.doors.find(o => o.kind !== "hole" && !o.shut && Math.abs(d.x - o.x) < RTUNE.DOOR_REACH && Math.abs(d.y - (o.y ?? GR * T)) < 30);
    if (door && door.kind === "exit") {   // the locked gate out
      const left = STORY_STEPS.find(id => !regionHas("taken", id));   // (Glen 11-06) not before the story's done, key or no key
      if (left) sayLine("David", GATE_NOT_YET[left]);
      else if (!regionHas("taken", door.key)) sayLine("David", "I need a key for this.");
      else { regionAdd("taken", "g_exit_open"); toast("The key fits. David slips out through the gate..."); jsceneOpen(true); }   // (Glen 11-05: the Journal and the card first, then the road)
      return;
    }
    if (door) {
      const seal = door.need && region.seals.find(s => s.need === door.need && Math.abs(s.x - door.x) < 3 * T);
      if (door.need && !hasSkill(door.need)) { if (seal) sealSay(seal); }
      else { const to = region.doors.find(o => o.id === door.to); regionGo(to.x + 30, 1, to.y != null ? () => { david.y = to.y; david.vy = 0; if (typeof p2 !== "undefined" && p2.on) p2.y = to.y; region.camFootY = to.y; snapCamera(); if (to.land) to.land(); } : null); }
      return;
    }
  }
  // seals: say what's wrong when he comes up to one (once per visit), and put it on the map
  const s = region.seals.find(q => q.room === r.id && !sealOpen(q) && d.x > q.x0 && d.x < q.x1);
  if (s && region.sealNear !== s) sealSay(s);
  region.sealNear = s || null;
  // finds: pick them up
  for (const f of region.relics) {
    if (regionHas("taken", f.id) || relicHidden(f)) continue;
    f.t += dt; if (f.readyT > 0) { f.readyT -= dt; continue; }   // (just revealed: see it first)
    if (Math.abs(f.x - d.x) < W * 0.6 && roomAt(f.x) === r) regionAdd("seen", f.id);
    if (Math.abs(f.x - d.x) < 34 && d.y > f.y - 70 && d.y - d.h < f.y + 10) takeRelic(f);
  }
}
// ---- climbing (Glen 11-03): the rope down the well and back up (david_climb, his back to us), and the watchtower's
//      face (david_wallclimb_side). region.climb while he's on one: { kind: "rope" | "wellhop" | "well" | "wall" | "ledge", ... }
// (Part Three) Player 1 is one of the men: his own climb and pull-over, if he has them; climbs: he needs no lesson for it
function heroWall() { const w = heroWho(), C = w && P2_CHARS[w], M = w && P2M[w]; return C && M && M.LEDGE && SPR[C.wallA] && SPR[C.ledgeA] ? { C, M } : null; }
const heroClimbs = () => !!heroWho() && !!P2_CHARS[heroWho()].climbs;
const faceOpen = w => heroClimbs() || (!w.p2 && hasSkill(w.need));   // (w.p2: only Joab as Player 2, or a man who climbs anything)
function regionClimbStart(d) {   // Up on the ground: by the well, the rope in the cisterns, or a rock face
  const r = roomAt(d.x);
  for (const o of region.doors) {
    if (Math.abs(d.x - o.x) > RTUNE.DOOR_REACH) continue;
    if (o.kind === "well" && hasSkill("rope")) {   // a hop up onto the rim, then down inside (Glen's sheet backwards)
      region.climb = { kind: "wellhop", o, x0: d.x, t: 0 };
      d.vx = d.vy = 0; d.facing = wellRim(o).x >= d.x ? 1 : -1;
      return true;
    }
    if (o.kind === "rope") { region.climb = { kind: "rope", x: o.x, dist: 0, o }; d.x = o.x; d.vx = d.vy = 0; return true; }
  }
  for (const w of region.walls) {
    if (w.room !== r.id || (w.p2 && !heroClimbs()) || (w.from !== undefined && d.y > w.from + 8)) continue;   // (from: no lower than this does a climb start: the watercourse)
    const face = Math.abs(d.x - w.x0) < RTUNE.FACE_REACH && d.x < w.x0 + 4 ? { x: w.x0, f: 1 }
               : Math.abs(d.x - w.x1) < RTUNE.FACE_REACH && d.x > w.x1 - 4 ? { x: w.x1, f: -1 } : null;
    if (!face) continue;
    if (!faceOpen(w)) { const s = region.seals.find(q => q.id === w.seal); if (s) sealSay(s); return true; }
    region.climb = { kind: "wall", wall: w, fx: face.x, f: face.f, dist: 0 }; d.facing = face.f; d.vx = d.vy = 0; d.x = face.x - face.f * RTUNE.FACE_OFF;
    return true;
  }
  return false;
}
// in the air by a rock face he can climb, holding Up: he grabs it and hangs on, wherever on the face he is
function regionClimbGrab(d) {
  if ((region.grabT || 0) > performance.now() / 1000) return false;   // (just pushed off: not straight back on)
  const r = roomAt(d.x); if (!r) return false;
  for (const w of region.walls) {
    if (w.room !== r.id || (w.p2 && !held("up")) || !faceOpen(w) || d.y <= w.top + 10 || d.y >= GR * T - 4 || (w.from !== undefined && d.y > w.from + 8)) continue;
    const reach = RTUNE.FACE_REACH + 14;
    const face = Math.abs(d.x - w.x0) < reach && d.x < w.x0 + 10 ? { x: w.x0, f: 1 }
               : Math.abs(d.x - w.x1) < reach && d.x > w.x1 - 10 ? { x: w.x1, f: -1 } : null;
    if (!face || !(held("up") || held(face.f > 0 ? "right" : "left"))) continue;   // (Up, or pushing toward the face)
    region.climb = { kind: "wall", wall: w, fx: face.x, f: face.f, dist: 0 }; d.facing = face.f; d.vx = d.vy = 0; d.x = face.x - face.f * RTUNE.FACE_OFF;
    setState("idle");
    return true;
  }
  return false;
}
function regionClimbDown(d) {   // on top of a rock face, by its edge: over the edge and onto the face, going down
  const r = roomAt(d.x);
  for (const w of region.walls) {
    if (w.room !== r.id || !faceOpen(w) || Math.abs(d.y - w.top) > 6) continue;
    const face = d.x >= w.x0 - 4 && d.x - w.x0 < RTUNE.FACE_REACH ? { x: w.x0, f: 1 }
               : d.x <= w.x1 + 4 && w.x1 - d.x < RTUNE.FACE_REACH ? { x: w.x1, f: -1 } : null;
    if (!face) continue;
    d.facing = face.f; d.vx = d.vy = 0; d.onGround = false;
    if (SPR[RTUNE.WALL2.TOP] || heroWall()) { region.climb = { kind: "walltop", wall: w, fx: face.x, f: face.f, dir: -1, t: 0 }; return true; }   // (his pull-over backwards)
    region.climb = { kind: "wall", wall: w, fx: face.x, f: face.f, dist: 0 };
    d.x = face.x - face.f * RTUNE.FACE_OFF; d.y = w.top + RTUNE.TOP_OUT + 6;
    return true;
  }
  return false;
}
function regionClimbHold(d, dt) {   // main.js updateDavid: true while he's climbing (no gravity, no walking)
  if (REGION_ON && region.pathWalk) { d.vx = 0; d.vy = 0; d.charging = false; d.swordT = -1; return true; }   // (walking off along a path)
  if (REGION_ON && REGION.holdDavid && REGION.holdDavid(d, dt)) return true;   // (a region's own: nobgath.js's swinging ropes)
  if (REGION_ON && sxHold(d, dt)) return true;   // (secrets.js: a swing rope shot loose, anywhere but Nob)
  const c = REGION_ON && region.climb; if (!c) return false;
  d.vx = 0; d.vy = 0; d.onGround = false; d.swordT = -1; d.shield = false; d.charging = false; d.throwT = -1;
  if (d.state !== "idle") setState("idle");
  if (region.trans) return true;   // fading between rooms: hold still
  const v = (held("down") ? 1 : 0) - (held("up") ? 1 : 0);
  if (c.kind === "wellhop") {   // up onto the rim
    const r = wellRim(c.o), k = Math.min(1, (c.t += dt) / RTUNE.WELL_HOP);
    d.x = c.x0 + (r.x - c.x0) * k; d.y = GR * T + (r.y - GR * T) * k - Math.sin(k * Math.PI) * 40;
    if (k >= 1) { region.climb = { kind: "well", o: c.o, dir: -1, t: 0 }; d.x = c.o.x; d.y = GR * T; }
    return true;
  }
  if (c.kind === "well") {   // Glen's climb-out sheet: forwards (out) or backwards (in); he's drawn by it, well and all
    const sh = SPR[RTUNE.WELL_SHEET];
    c.t += dt; d.x = c.o.x; d.y = GR * T;
    if ((!sh || c.t >= sh.frames * RTUNE.WELL_MS / 1000) && !c.done) {
      c.done = true;
      if (c.dir < 0) wellDown(c.o);
      else {   // crouched on the rim: he hops down off it, out to the right
        const r = wellRim(c.o); region.climb = null;
        d.x = r.x; d.y = r.y; d.facing = 1; d.onGround = false;
        d.vx = TUNE.WALK_SPEED * 0.55; d.vy = -TUNE.JUMP_SPEED * 0.3; setState("jump");
      }
    }
    return true;
  }
  if (c.kind === "ledge") {   // one go of the climb-over clip, forwards (up) or backwards (down)
    const sh = SPR[RTUNE.LEDGE_SHEET];
    c.t += dt; d.x = c.ax; d.y = GR * T;
    if ((!sh || c.t >= sh.frames * sh.ms / 1000) && !c.done) { c.done = true; c.then(); }   // (it holds the last frame after)
    return true;
  }
  const HW = heroWall();
  if (c.kind === "walltop" && HW) {   // (Part Three) one of the men, on his own clips (player2.js p2Over)
    const L = HW.M.LEDGE, k = p2Sc(HW.C.ledgeA), w = c.wall; c.t += dt;
    if (c.t < p2LedgeTime(HW.C)) { const o = p2Over(HW.C, { ...c, w, over: c.dir }, HW.M); d.x = o.x; d.y = o.y; return true; }
    if (c.dir > 0) { d.x = c.fx + c.f * L.IN * k; d.y = w.top; d.onGround = true; region.climb = null; }
    else { region.climb = { kind: "wall", wall: w, fx: c.fx, f: c.f, dist: 0 }; d.x = c.fx - c.f * RTUNE.FACE_OFF; d.y = w.top + L.LIFT * k + 4; }
    return true;
  }
  if (c.kind === "walltop") {   // up over the top (dir 1) or back down over the edge onto the face (dir -1)
    const W2 = RTUNE.WALL2, sh = SPR[W2.TOP], k2 = SCALE * (TUNE.SPRITE_SIZE[W2.TOP] || 1), w = c.wall;
    c.t += dt; const u = Math.min(1, c.t / (sh.frames * sh.ms / 1000)), p = c.dir > 0 ? u : 1 - u;
    d.x = c.fx - c.f * RTUNE.FACE_OFF + (W2.END_IN * k2 + RTUNE.FACE_OFF) * c.f * p; d.y = w.top + W2.TOP_FEET * k2 * (1 - p);   // (the camera follows him)
    if (u >= 1) {
      if (c.dir > 0) { d.x = c.fx + c.f * W2.END_IN * k2; d.y = w.top; d.onGround = true; region.climb = null; }
      else { region.climb = { kind: "wall", wall: w, fx: c.fx, f: c.f, dist: 0 }; d.x = c.fx - c.f * RTUNE.FACE_OFF; d.y = w.top + W2.TOP_FEET * k2 + 4; }
    }
    return true;
  }
  if (c.kind === "rope") {
    d.x = c.x; d.y += v * RTUNE.CLIMB_SPEED * dt; c.dist += Math.abs(v) * RTUNE.CLIMB_SPEED * dt;
    if (d.y >= GR * T) { d.y = GR * T; d.onGround = true; region.climb = null; return true; }   // down on the floor
    if (d.y <= ropeTop(c.o) + RTUNE.ROPE_HANG - 10 && !c.gone) {   // up into the well shaft: out into the town
      c.gone = true; const w = region.doors.find(o => o.id === ((c.o && c.o.to) || "d_well"));
      if (w.kind === "well") regionGo(w.x, 1, () => { wellOut(w); snapCamera(); });
      else regionGo(w.x + 3 * T, 1, () => { region.climb = null; d.onGround = true; setState("idle"); snapCamera(); });   // (up out of the hole: onto the floor beside it)
    }
    if (pressed("a") && !c.gone) { region.climb = null; setState("jump"); }   // let go
    return true;
  }
  if (c.kind === "wall") {
    const w = c.wall;
    d.x = c.fx - c.f * RTUNE.FACE_OFF; d.y += v * RTUNE.WALL_SPEED * dt; c.dist += Math.abs(v) * RTUNE.WALL_SPEED * dt;
    if (d.y >= GR * T) { d.y = GR * T; d.onGround = true; region.climb = null; d.x = c.fx - c.f * (BODY_W / 2 + 3); return true; }   // (off the face: clear of the rock, or it lifts him onto its top)
    const W2 = RTUNE.WALL2, k2 = SCALE * (TUNE.SPRITE_SIZE[W2.TOP] || 1);
    if (HW && d.y <= w.top + HW.M.LEDGE.LIFT * p2Sc(HW.C.ledgeA)) { region.climb = { kind: "walltop", wall: w, fx: c.fx, f: c.f, dir: 1, t: 0 }; return true; }
    if (SPR[W2.TOP] && d.y <= w.top + W2.TOP_FEET * k2) { region.climb = { kind: "walltop", wall: w, fx: c.fx, f: c.f, dir: 1, t: 0 }; return true; }   // (his pull up over it)
    if (d.y <= w.top + RTUNE.TOP_OUT) { d.y = w.top; d.x = c.fx + c.f * 30; d.onGround = true; region.climb = null; return true; }   // over the top
    if (pressed("a")) { const P = RTUNE.PUSH_OFF; region.climb = null; region.grabT = performance.now() / 1000 + P.REGRAB; d.vx = -c.f * TUNE.WALK_SPEED * P.VX; d.vy = -TUNE.JUMP_SPEED * P.VY; d.facing = -c.f; setState("jump"); }   // push off (Glen 12-01: further and higher, to make the ledge)
    return true;
  }
  return true;
}
const ropeTop = o => o && o.top != null ? o.top : RTUNE.ROPE_TOP;   // (a tall room's well mouth is higher up: o.top, World 2's Secu)
function wellDown(o) {   // crouched on the rim: the fade, and he's on the rope in the cisterns
  const to = region.doors.find(q => q.id === ((o && o.to) || "d_wellrope"));
  regionGo(to.x, 1, () => {
    region.climb = { kind: "rope", x: to.x, dist: 0, o: to }; david.x = to.x; david.y = ropeTop(to) + RTUNE.ROPE_HANG; region.camFootY = david.y; snapCamera();
    if (!region.ropeTold) { region.ropeTold = true; toast("Down the rope: hold Down. Up climbs back out. A lets go."); }
  });
}
function wellOut(o) {   // out of the well: Glen's climb-out sheet, then he hops down off the rim
  region.climb = { kind: "well", o, dir: 1, t: 0 };
  david.x = o.x; david.y = GR * T;
}
const wellK = () => SCALE * RTUNE.WELL_K;   // game px per px of Glen's well picture
const wellRim = o => ({ x: o.x + RTUNE.WELL_RIM[0] * wellK(), y: GR * T + RTUNE.WELL_SINK - RTUNE.WELL_RIM[1] * wellK() });
function drawRegionClimb(d, x, y) {   // main.js drawDavid: true if it drew him
  if (REGION_ON && region.pathWalk) {   // (Glen 11-17) his back to us, then walking off up the path: smaller, fading
    const w = region.pathWalk, P = PATH;
    if (w.t < P.TURN) { const n = SPR.david_back_turn ? "david_back_turn" : "david_turn_away"; drawSprite(n, Math.min(SPR[n].frames - 1, Math.floor(w.t / P.TURN * SPR[n].frames)), x, y, d.facing); }
    else { const u = Math.min(1, (w.t - P.TURN) / P.WALK); drawSprite("david_back_walk", frameOf("david_back_walk", w.t), x, y - u * P.RISE, 1, 1 - u * P.SHRINK, 1 - u * 0.85); }
    return true; }
  const c = REGION_ON && region.climb; if (!c) return false;
  if (c.kind === "wellhop") { drawSprite("david_jump_air", 4, x, y - d.h / 2 - 6, d.facing); return true; }
  if (c.kind === "well") {   // the sheet's anchor is the hole's middle at the well's base, so it lands on the well
    const sh = SPR[RTUNE.WELL_SHEET]; if (!sh) return false;
    const k = Math.min(sh.frames - 1, Math.floor(c.t * 1000 / RTUNE.WELL_MS)), i = c.dir > 0 ? k : sh.frames - 1 - k;
    drawSprite(RTUNE.WELL_SHEET, i, x, y + RTUNE.WELL_SINK, 1, RTUNE.WELL_K); return true;
  }
  if (c.kind === "ledge") {
    const sh = SPR[RTUNE.LEDGE_SHEET]; if (!sh) return false;
    const k = Math.min(sh.frames - 1, Math.floor(c.t * 1000 / sh.ms)), i = c.dir > 0 ? k : sh.frames - 1 - k;
    drawSprite(RTUNE.LEDGE_SHEET, i, x, y, 1); return true;
  }
  const HW = heroWall();
  if (HW && c.kind === "walltop") { const o = p2Over(HW.C, { ...c, w: c.wall, over: c.dir }, HW.M), E = HW.M.LEDGE.EDGE; drawSprite(HW.C.ledgeA, o.fi, x + ((E ? c.fx : o.x) - d.x), y + ((E ? c.wall.top : o.y) - d.y), c.f); return true; }
  if (HW && c.kind === "wall") { const n = HW.C.wallA, k = p2Sc(n); drawSprite(n, Math.floor(c.dist / RTUNE.WALL_STRIDE) % SPR[n].frames, x + (c.fx - d.x) - c.f * HW.M.WALL.HANDS * k, y - HW.M.WALL.FEET * k, c.f); return true; }
  if (c.kind === "walltop") {   // anchored on the top corner of the face
    const W2 = RTUNE.WALL2, sh = SPR[W2.TOP], k = Math.min(sh.frames - 1, Math.floor(c.t * 1000 / sh.ms)), i = c.dir > 0 ? k : sh.frames - 1 - k;
    drawSprite(W2.TOP, i, x + (c.fx - d.x), y + (c.wall.top - d.y), c.f); return true;
  }
  if (c.kind === "wall" && SPR[RTUNE.WALL2.SHEET]) {   // (Glen 11-19) his new climb: his hands on the face, his feet at y
    const W2 = RTUNE.WALL2, n = W2.SHEET, s = SPR[n], k2 = SCALE * (TUNE.SPRITE_SIZE[n] || 1);
    drawSprite(n, Math.floor(c.dist / W2.STRIDE) % s.frames, x + (c.fx - d.x) - c.f * W2.HANDS * k2, y - W2.FEET * k2, c.f); return true;
  }
  if (c.kind === "wall") {
    // (Glen 11-03: he climbed too low) the sheet's anchor is its middle, not his feet: lift it so his feet are at y
    const n = "david_wallclimb_side", s = SPR[n], up = (s.h - 6 - s.ay) * SCALE * (TUNE.SPRITE_SIZE[n] || 1);
    drawSprite(n, Math.floor(c.dist / RTUNE.WALL_STRIDE) % s.frames, x, y - up, c.f); return true;
  }
  // (Glen 11-03: he was off the rope) the rope in his hands is at x 29 of the sheet's 130, left of its anchor: move him
  // over so his hands are on our rope
  const n = "david_climb", i = Math.floor(c.dist / TUNE.CLIMB_STRIDE) % SPR[n].frames;
  const hx = x + (SPR[n].ax - RTUNE.ROPE_IN_HANDS) * SCALE * (TUNE.SPRITE_SIZE[n] || 1);
  drawSprite(n, i, hx, y, 1); return true;
}
function sealSay(s) {
  regionAdd("sealsSeen", s.id);
  const k = SEAL_SKILL[s.need];
  toast(s.say + (k ? ` (Come back with ${k.name}: World ${k.world}.)` : ""));
}
function takeRelic(f) {
  regionAdd("taken", f.id);
  if (typeof chime === "function") { chime(4); setTimeout(() => chime(7), 140); }
  if (f.kind === "truth") { sayLine("A Truth", f.text); return; }
  if (f.kind === "food") { sxEat(f.art); return; }   // (secrets.js)
  if (f.kind === "stone") { david.specialStones++; toast("A stone of remembrance! Keep it, or A + B for a Power Sling."); return; }
  if (f.kind === "key") { toast(f.text || "A bronze key from the top of the watchtower! It must open something..."); return; }
  if (f.kind === "oil") { david.lampOil += 20; toast("An oil jar! Your lamp will burn longer."); return; }
  if (f.kind === "pomegranate") {
    const n = region.save.taken.filter(id => id.startsWith("g_pom")).length;
    if (n % 4 === 0) { david.maxHearts += RTUNE.POM_HP; david.hearts = david.maxHearts; toast("A pomegranate! Four of them: your hearts go up for good."); }
    else { david.hearts = Math.min(david.maxHearts, david.hearts + RTUNE.HP_PER_HEART); toast(`A pomegranate! (${n % 4} of 4 to raise your hearts)`); }
  }
}
function drawRegionFire(f, camX) {   // main.js drawFires: true if it drew it (Glen's olive press, or his campfire)
  if (!REGION_ON) return false;
  const n = f.look === "fire" ? "campfire2" : "olive_press", k = KIT[n], im = kitImg(n); if (!im) return true;
  const fl = n === "campfire2" ? 1 + Math.sin(performance.now() / 110) * 0.025 : 1, h = k.h * fl;   // the flames flicker
  ctx.drawImage(im, Math.round(f.x - camX - k.w / 2), Math.round(f.y + 6 - h), k.w, h);
  if (f.lit && n === "olive_press") {   // saved: a soft gold glow on the stone
    ctx.save(); ctx.globalCompositeOperation = "lighter"; const x = f.x - camX, y = f.y - 60;
    const g = ctx.createRadialGradient(x, y, 4, x, y, 80); g.addColorStop(0, "rgba(255,220,120,0.22)"); g.addColorStop(1, "rgba(255,200,80,0)");
    ctx.fillStyle = g; ctx.fillRect(x - 80, y - 80, 160, 160); ctx.restore(); return true;
  }
  return n === "olive_press";
}
function regionFireLit(f) {   // an olive press (a campfire, for now): save here
  if (!REGION_ON) return;
  const c = Math.round((f.x - 30) / T), r = REGION.rooms.find(q => c >= q.c0 && c < q.c0 + q.w);
  region.save.at = c; if (r) { region.save.atRoom = r.id; region.save.atOff = c - r.c0; } regionWrite();
}

// ---- health, and things to break (Glen 11-03: Castlevania-style) ----
const regionHit = fromX => {   // what a hit takes off: by whatever's nearest where it came from
  if (region.fallHit) return Math.ceil(david.maxHearts * RTUNE.FALL_COST / DIFF.hit);   // (a long fall: half his meter)
  let best = null, bd = 90;
  const near = (k, kind) => { const dd = Math.abs((k.x || 0) - fromX); if (dd < bd) { bd = dd; best = kind; } };
  if (typeof critters !== "undefined") for (const k of critters) near(k, k.kind);
  if (typeof snakes !== "undefined") for (const s of snakes) near(s, s.kind);
  for (const b of region.beasts) if (!b.dead && !beastAway(b)) near(b, b.kind);
  return RTUNE.HIT[best] ?? RTUNE.HIT.default;
};
const breakScale = (k, img) => k.h / (img.naturalHeight * k.fit);   // picture px to game px
function breakBox(b) {   // the whole thing (about two thirds of its picture's width: Glen's sets leave room for the flying bits)
  const k = RTUNE.BREAK[b.kind], img = ITEM[k.art], w = img && img.naturalHeight ? img.naturalWidth * breakScale(k, img) * (k.dark ? 1 : 0.68) : k.h;
  return { x0: b.x - w / 2, x1: b.x + w / 2, y0: b.y - k.h, y1: b.y };
}
function stoneHitsRegion(s) {   // main.js's stone loop (the sling, and the sword's edge): true if it broke something
  if (!REGION_ON) return false;
  if (REGION.stoneHits && REGION.stoneHits(s)) return true;   // (another region's own: ramah.js)
  if (sxStoneHits(s)) return true;   // (secrets.js: loose stones)
  const hr = region.harp;
  if (hr && hr.empty && !regionHas("taken", "g_harp_wall") && s.x < hr.crackX + HARP_WALL.W - 10 && s.x > hr.crackX + 10 && s.y > HARP_WALL.HIT_Y && s.y < GR * T) {
    if (hr.hitCool > 0) return true;   // (one swing, one hit)
    hr.hitCool = 0.25; hr.wallHits++;   // (Glen 11-05) where the spears struck, the plaster's cracked: strike it and it gives way
    const cx = hr.crackX - HARP_WALL.X + HARP_WALL.BOOK_X, cy = HARP_WALL.HOLE_Y;
    for (let i = 0; i < HARP_WALL.DUST; i++) hr.dust.push({ x: cx + (Math.random() - 0.5) * 40, y: cy + (Math.random() - 0.5) * 30, vx: (Math.random() - 0.5) * 70 + 25, vy: -Math.random() * 40, r: 16 + Math.random() * 16, t: 0, life: 1.0 + Math.random() * 0.7 });
    for (let i = 0; i < 6; i++) bits.push({ x: cx, y: cy, vx: Math.random() * 260 - 60, vy: -Math.random() * 260, life: 0.6, color: i % 2 ? "#d8c4a0" : "#9c8566" });   // chips of plaster
    if (typeof stoneHit === "function") stoneHit(s, 0.6);
    if (hr.wallHits >= HARP_WALL.HITS) { regionAdd("taken", "g_harp_wall"); region.relics.find(f => f.id === "g_truth_spears").readyT = HARP_WALL.SEE; if (typeof chime === "function") chime(4); toast("The cracked wall gave way. Something's hidden inside!"); }
    return true;
  }
  if (hr && !hr.empty && Math.abs(s.x - hr.saulX) < 40 && s.y > GR * T - 160 && s.y < GR * T) {   // (David never strikes the king)
    if (!hr.noStrike) { hr.noStrike = true; toast("David will not strike the LORD's anointed."); }
    return true;
  }
  for (const b of region.beasts) {
    if (b.dead || beastAway(b)) continue;
    if (b.kind === "phil") { if (philHit(b, s)) return true; continue; }
    if (WILD[b.kind]) { if (wildHit(b, s)) return true; continue; }   // (wildlife.js)
    const q = beastBox(b);
    if (s.x > q.x0 - 8 && s.x < q.x1 + 8 && s.y > q.y0 - 8 && s.y < q.y1 + 8) { b.dead = true; b.state = "dust"; b.t = 0;
      if (BIRD[b.kind]) for (let i = 0; i < 10; i++) bits.push({ x: b.x, y: b.y - 25, vx: (Math.random() - 0.5) * 240, vy: -Math.random() * 200, life: 1.1, color: b.kind === "eagle" ? (i % 2 ? "#6b4a2b" : "#d9cbb0") : (i % 2 ? "#1d1b22" : "#3a3644") });   // (feathers)
      if (typeof stoneHit === "function") stoneHit(s, 0.6); return true; }
  }
  for (const b of region.breaks) {
    if (b.broken) continue;
    const q = breakBox(b);
    if (s.x > q.x0 - 6 && s.x < q.x1 + 6 && s.y > q.y0 - 6 && s.y < q.y1) { smash(b); if (typeof stoneHit === "function") stoneHit(s, 0.6); return true; }
  }
  return false;
}
function smash(b) {
  const k = RTUNE.BREAK[b.kind]; b.broken = true; b.t = 0;
  const q = breakBox(b), cx = b.x, cy = (q.y0 + q.y1) / 2;
  for (let i = 0; i < 8; i++) bits.push({ x: cx + (Math.random() - 0.5) * (q.x1 - q.x0) * 0.6, y: cy, vx: (Math.random() - 0.5) * 420, vy: -Math.random() * 460, life: 0.8, color: k.bits[i % 2] });
  if (sxDropRoll(cx, cy)) return;   // (secrets.js: now and then food, or arrows)
  let roll = Math.random() * 100, what = "none";
  for (const [name, n] of RTUNE.DROPS) { if (roll < n) { what = name; break; } roll -= n; }
  if (what === "olives") { for (let i = 0; i < 3; i++) olives.push({ x: cx + (i - 1) * 16, y: cy, vx: (i - 1) * 90, vy: -260 - Math.random() * 120, falling: true, kind: i % 2 ? "purple" : "green", taken: false, t: 0, placed: false }); }
  else if (what !== "none") region.drops.push({ kind: what, x: cx, y: cy, vx: (Math.random() - 0.5) * 80, vy: -300, falling: true, t: 0 });
}
function updateBreaks(dt) {
  const d = david;
  for (const b of region.breaks) if (b.broken) b.t += dt;
  for (const o of region.drops) {
    if (o.taken) continue;
    fall(o, dt); o.t += dt;
    if (o.t > 12) { o.taken = true; continue; }   // gone if you leave it (it blinks first)
    if (Math.abs(o.x - d.x) < 34 && d.y > o.y - 70 && d.y - d.h < o.y + 10 && d.deadT <= 0) {
      o.taken = true;
      if (o.kind === "food") { sxEat(o.art, true); continue; }
      if (o.kind === "arrows") { arrowSet(arrowCount() + BOW_ARROWS.BUNDLE); if (typeof chime === "function") chime(3); toast(`Arrows! (${arrowCount()})`); continue; }
      d.hearts = Math.min(d.maxHearts, d.hearts + RTUNE.HEAL[o.kind]); sfx("heal", undefined, 0.6);
      for (let i = 0; i < 8; i++) bits.push({ x: o.x, y: o.y - 14, vx: (Math.random() - 0.5) * 260, vy: -Math.random() * 320, life: 0.5, color: "#ff8a8a" });
    }
  }
  for (let i = region.drops.length - 1; i >= 0; i--) if (region.drops[i].taken) region.drops.splice(i, 1);
}
function drawBreaks(camX) {
  const now = performance.now() / 1000;
  for (const b of region.breaks) {
    const k = RTUNE.BREAK[b.kind], x = b.x - camX; if (x < -150 || x > W + 150) continue;
    if (k.light && !b.broken) {   // a flame's glow
      const fy = b.y - k.h * 0.85, r = k.h * 0.9 + Math.sin(now * 7 + b.x) * 3;
      const g = ctx.createRadialGradient(x, fy, 2, x, fy, r); g.addColorStop(0, "rgba(255,210,120,0.45)"); g.addColorStop(1, "rgba(255,190,90,0)");
      ctx.fillStyle = g; ctx.fillRect(x - r, fy - r, r * 2, r * 2);
    }
    const [t1, t2, t3] = RTUNE.BREAK_T;
    let art = k.art, alpha = 1;
    if (b.broken && k.dark) art = k.dark;
    else if (b.broken) {   // Glen's breaking picture, then the pieces, then they fade away
      if (b.t > t1 + t2 + t3) continue;
      art = b.t < t1 ? k.art + "_breaking" : k.art + "_broken";
      alpha = b.t < t1 + t2 ? 1 : 1 - (b.t - t1 - t2) / t3;
    }
    const img = ITEM[art]; if (!img || !img.naturalHeight) continue;
    const sc = breakScale(k, img);
    drawItem(art, x, b.y + img.naturalHeight * k.gap * sc, sc, alpha);
  }
  for (const o of region.drops) {
    const big = o.kind === "heart_big", h = big ? 34 : 20, img = HUD.heart_full;
    if (o.t > 9 && Math.floor(o.t * 8) % 2) continue;   // blinking: about to go
    if (o.kind === "food" || o.kind === "arrows") { const a = ITEM[o.kind === "food" ? o.art : "arrow"], bob = o.falling ? 0 : 2 + Math.sin(o.t * 4) * 2;   // (secrets.js)
      if (a && a.naturalWidth) { const fh = o.kind === "food" ? 30 : 14, w = a.naturalWidth * fh / a.naturalHeight; ctx.drawImage(a, o.x - camX - w / 2, o.y - fh - bob, w, fh); }
      continue; }
    if (img && img.naturalWidth) { const w = img.naturalWidth * h / img.naturalHeight; ctx.drawImage(img, o.x - camX - w / 2, o.y - h - (o.falling ? 0 : 2 + Math.sin(o.t * 4) * 2), w, h); }
  }
}
function drawRegionHealth() {   // main.js drawHearts: the health meter instead of a row of hearts
  const d = david, px = RTUNE.METER_PX, bw = d.maxHearts * px, bh = 16, x1 = W - 20, x0 = x1 - bw, y = 22;
  const f = Math.max(0, Math.min(1, d.hearts / d.maxHearts));
  ctx.save();
  ctx.fillStyle = "rgba(0,0,0,0.55)"; ctx.fillRect(x0 - 3, y - 3, bw + 6, bh + 6);
  ctx.fillStyle = "#4a1414"; ctx.fillRect(x0, y, bw, bh);
  const g = ctx.createLinearGradient(0, y, 0, y + bh); g.addColorStop(0, "#ff6b5a"); g.addColorStop(1, "#b81d1d");
  ctx.fillStyle = g; ctx.fillRect(x0, y, bw * f, bh);
  ctx.strokeStyle = "rgba(255,255,255,0.18)"; ctx.lineWidth = 1;   // a tick every heart's worth (10)
  for (let v = RTUNE.HP_PER_HEART; v < d.maxHearts; v += RTUNE.HP_PER_HEART) { ctx.beginPath(); ctx.moveTo(x0 + v * px + 0.5, y); ctx.lineTo(x0 + v * px + 0.5, y + bh); ctx.stroke(); }
  ctx.restore();
  const iw = hudIcon("heart_full", x0 - 42, y - 8, 32);
  ctx.textAlign = "right"; hudText(`${Math.ceil(Math.max(0, d.hearts))} / ${d.maxHearts}`, x1, y + bh + 24, 18); ctx.textAlign = "left";
  if (REGION.strCap < 2) { const g = REGION.goal && REGION.goal(); if (g) { ctx.textAlign = "center"; hudText(g, W / 2, 64, 20); ctx.textAlign = "left"; } return; }   // (Part Three: a stage with no strength to gain)
  // strength (from fighting): a thin gold bar, its level beside it
  const lv = strLevel(), full = lv >= REGION.strCap, a = STR.NEED[lv - 1], b = STR.NEED[lv], sf = full ? 1 : (strXP() - a) / (b - a);
  const sw = 150, sh = 8, sx1 = x1, sx0 = sx1 - sw, sy = y + bh + 36;
  region.strFlash = Math.max(0, (region.strFlash || 0) - 1 / 60 * 1.5);
  ctx.save();
  ctx.fillStyle = "rgba(0,0,0,0.55)"; ctx.fillRect(sx0 - 3, sy - 3, sw + 6, sh + 6);
  ctx.fillStyle = "#3a2c10"; ctx.fillRect(sx0, sy, sw, sh);
  const sg = ctx.createLinearGradient(0, sy, 0, sy + sh); sg.addColorStop(0, "#ffe08a"); sg.addColorStop(1, "#c8901e");
  ctx.fillStyle = sg; ctx.fillRect(sx0, sy, sw * sf, sh);
  if (region.strFlash > 0) { ctx.fillStyle = `rgba(255,255,220,${region.strFlash * 0.7})`; ctx.fillRect(sx0, sy, sw * sf, sh); }
  ctx.restore();
  ctx.textAlign = "right"; hudText(`Strength ${lv}${full ? " (max here)" : ""}`, sx0 - 10, sy + 9, 16); ctx.textAlign = "left";
  // (Glen 12-01: "we should have a head count so I know how many I found. Then we know the goal") a region's goal, top middle
  const goal = REGION.goal && REGION.goal(); if (goal) { ctx.textAlign = "center"; hudText(goal, W / 2, 64, 20); ctx.textAlign = "left"; }
}

// ---- drawing ----
function drawRegionBackdrop(camX) {   // true if it drew the room's backdrop
  if (!REGION_ON) return false;
  const r = region.room || roomAt(david.x);
  if (REGION.backdrop && REGION.backdrop(r, camX)) return true;   // (a region's own: adullam.js's tall pictures)
  const far = roomImg(r.far);
  if (far) {   // (Glen 11-05) outside: Super Mario World layers, the sky far off barely moving, the hills at half speed
    const rel = camX - r.c0 * T, mid = roomImg(r.mid);
    const tile = (im, p, y, h, ox = 0) => { const w = im.naturalWidth * h / im.naturalHeight, o = -((rel * p - ox) % w + w) % w;
      for (let x = o; x < W; x += w) ctx.drawImage(im, Math.round(x), y, Math.ceil(w) + 1, h); };
    // (Glen 11-12: up a tall tree on a road, the camera goes up) the far sky rises with the camera (a little slower: a sense
    //  of climbing), and above it, its own top edge stretched up: no unpainted sky
    const fy = camY < 0 ? Math.round(camY * 0.85) : 0;
    if (camY < 0) ctx.drawImage(far, 0, 0, far.naturalWidth, 3, 0, camY - 2, W, fy - camY + 6);
    tile(far, 0.12, fy, H);
    if (REGION.afterFar) { const w = far.naturalWidth * H / far.naturalHeight;   // (a region's own, on the far picture: En-Gedi's ibex)
      REGION.afterFar(r, -((rel * 0.12) % w + w) % w, w, H / far.naturalHeight, fy); }
    if (mid) tile(mid, r.midP ?? 0.45, r.midY || 0, mid.naturalHeight, r.midX || 0);   // (r.midX: px the picture starts in from the room's left: Gath's painted gate on its door)   // (r.midP: a town's own wall, nearly with the room: World 3)
    if (REGION.afterMid) REGION.afterMid(r, camX);   // (Glen 11-24) a region's own, between the mid and near pictures: Aphek's marching army
    const near = roomImg(r.near);   // (Glen 11-10: "far, mid and near ground", as Part One) a third layer, nearer and faster, its bottom at nearY (default: the ground line)
    if (near) { const nh = near.naturalHeight * (r.nearK || 1);   // (r.nearK: the strip smaller, Glen 11-18: En-Gedi's camp pots and mats were as tall as David)
      tile(near, 0.75, (r.nearY ?? GR * T + 20) - nh, nh); }
    return true;
  }
  if (r.tower) { drawTowerWall(r, camX); return true; }
  if (r.tallWall) { drawTallWall(r, camX); return true; }
  const strip = roomImg(r.strip);
  if (strip) {   // a long room's backdrop, repeating (it scrolls with the room)
    const x0 = r.c0 * T - camX, sw = strip.naturalWidth * H / strip.naturalHeight;
    for (let x = x0 + Math.floor(-x0 / sw) * sw; x < W; x += sw) ctx.drawImage(strip, Math.round(x), 0, Math.ceil(sw) + 1, H);
    if (r.up) {   // (r.band: [top, height] of the storey that repeats, as fractions of the strip's height; Glen's Naioth, 11-10) (a tall room, World 2: the wall's middle band, without its floor and ceiling, repeated on up over the ceiling)
      const f0 = r.band ? r.band[0] : r.cave ? 0.12 : 0.095, b0 = strip.naturalHeight * f0, bh = strip.naturalHeight * (r.band ? r.band[1] : r.cave ? 0.62 : 0.69), dh = bh * H / strip.naturalHeight;   // (Glen 11-07, the halls: a whole storey, from the beam over the hangings down to the wall above the floor, so each repeat is a full floor: no hangings cut in half)
      for (let y = f0 * H - dh; y > camY - dh; y -= dh) for (let x = x0 + Math.floor(-x0 / sw) * sw; x < W; x += sw) ctx.drawImage(strip, 0, b0, strip.naturalWidth, bh, Math.round(x), Math.round(y), Math.ceil(sw) + 1, Math.ceil(dh) + 1);
    }
    if (r.id === "harp") drawHarpWall(camX);   // (part of the wall: under everything else)
    return true;
  }
  if (roomArt(r)) { ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H); return true; }   // a painted room: drawRegion paints it
  if (r.cave) {   // Part One's cave layers, lit (the lamp comes in World 4)
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#2a1f15"); g.addColorStop(1, "#120c08");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const rel = camX - r.c0 * T, far = CAVE_BG.far;
    if (far.naturalWidth) { const w = far.naturalWidth * H / far.naturalHeight; ctx.save(); ctx.globalAlpha = 0.75; ctx.drawImage(far, -rel * 0.08 - 40, 0, w, H); ctx.restore(); }
    drawLayerRepeating(CAVE_BG.mid, rel, 0.35, H, H, true);
    drawLayerRepeating(CAVE_BG.near, rel, 0.65, GR * T + 40, 260, true);
    return true;
  }
  drawBackground(camX - r.c0 * T);
  return true;
}
const TOWER = { TILE_W: 640, TILE_H: 1138, OV: 90, OPEN: 40, END_STEP: 851, END_UP: 60,
  END: { left: { img: "gibeah/tower_end_left.png", inner: 111 }, right: { img: "gibeah/tower_end_right.png", inner: 53 } } };
// OPEN: how far above the lookout floor the tower's open to the sky; END: Glen's corner-stone ends (inner: where the
// corner stones meet the inside, px in the picture: that's at the tower's edge, inset columns in); END_STEP: stacked
// this far apart (each fades in over the one above); END_UP: they rise this far over the open top   // (Glen 11-05) his tower wall pictures, as laid up the tower (px); OV: each fades in over its left and top neighbors this far (no seams)
const towerTopY = r => (-r.up + 8) * T - TOWER.OPEN;   // (the lookout: open above this)
// (Glen 11-05) his battlements along the top of the tower (david-sling-2-art/rooms/gibeah/tower_wall_a_source_top-of-wall-2.png,
// tower_wall_b_source_top-wall.png -> tower_top_a/b.png, at the tower's scale, fading out at the bottom into the stone):
// solid: px from the picture's top to where the wall is whole (under the gaps between the merlons); DROP: that line, px over the lookout floor
const TOWER_TOP = { pieces: [{ img: "gibeah/tower_top_b.png", solid: 50 }, { img: "gibeah/tower_top_a.png", solid: 135 }], DROP: 70 };
const towerWallTopY = r => (-r.up + 8) * T - TOWER_TOP.DROP;   // (where his tower stone stops: the battlements' whole wall from here up)
function cloudSky(r, camX, fallback) {   // (Glen 11-05) his sky of clouds, repeating, drifting slowly behind (the color till it's loaded)
  // (Glen 11-06) his softer, more lifelike sky: one strip, deep blue up top to pale at the horizon, filling the screen
  // (it's far off: it doesn't climb with the camera), sliding slowly sideways
  const st = roomImg("gibeah/sky_strip.jpg");
  if (st) {
    const sw = st.naturalWidth * H / st.naturalHeight, ox = -((((camX - r.c0 * T) * 0.12) % sw) + sw) % sw;
    for (let x = ox; x < W; x += sw) ctx.drawImage(st, Math.round(x), camY, Math.ceil(sw) + 1, H);
    return;
  }
  const im = roomImg("gibeah/sky_clouds");
  if (!im) { ctx.fillStyle = fallback; ctx.fillRect(0, camY, W, H); return; }
  const tw = im.naturalWidth, th = im.naturalHeight, ox = -((((camX - r.c0 * T) * 0.12) % tw) + tw) % tw, oy = camY - (((camY * 0.25) % th) + th) % th;
  for (let x = ox; x < W; x += tw) for (let y = oy; y < camY + H; y += th) ctx.drawImage(im, Math.round(x), Math.round(y), tw + 1, th + 1);
}
function towerSky(r, camX) {   // outside: the sky, and the fields far off at the bottom
  cloudSky(r, camX, "#9cc9ec");
  const far = roomImg("gibeah/fields_far");
  if (far && camY + H > 0) { const fw = far.naturalWidth * H / far.naturalHeight, o = -(((camX - r.c0 * T) * 0.12) % fw + fw) % fw; for (let x = o; x < W; x += fw) ctx.drawImage(far, Math.round(x), 0, Math.ceil(fw) + 1, H); }
}
function drawTowerWall(r, camX) {   // his two walls, tile by tile, picked at random (the same every time), inside the tower; sky above the lookout
  const ims = r.tower.map(roomImg);
  towerSky(r, camX);
  if (ims.some(im => !im)) return;
  const L = (r.c0 + r.inset) * T - 60 - camX, R = (r.c0 + r.w - r.inset) * T + 40 - camX;   // (under the ends' corner stones)
  const wt = towerWallTopY(r) + 30;   // (the tiles stop under the battlements' whole wall)
  ctx.save(); ctx.beginPath(); ctx.rect(L, wt, R - L, H - wt + 2000); ctx.clip();
  const { TILE_W: tw, TILE_H: th, OV: ov } = TOWER, x0 = r.c0 * T, top = -r.up * T;
  for (let ix = Math.floor((camX - x0) / tw); ix * tw + x0 < camX + W; ix++)
    for (let iy = Math.floor((camY - top) / th); iy * th + top < camY + H; iy++) {
      const rnd = Math.abs(Math.sin(ix * 12.9898 + iy * 78.233) * 43758.5453) % 1, im = ims[Math.floor(rnd * ims.length)];
      const x = Math.round(x0 + ix * tw - camX - ov), y = Math.round(top + iy * th - ov), w = tw + ov, h = th + ov;
      ctx.drawImage(im, x, y, w, h);   // (the mirrored ones are their own pictures: the soft edges stay on the left and top)
    }
  ctx.restore();
  // his battlements across the top, the pieces side by side (the corner stones cover their ends)
  const base = towerWallTopY(r); if (base + 400 < camY) return;
  ctx.save(); ctx.beginPath(); ctx.rect(L, camY, R - L, H); ctx.clip();
  for (let x = L, i = 0; x < R; i++) {
    const p = TOWER_TOP.pieces[i % TOWER_TOP.pieces.length], im = roomImg(p.img); if (!im) break;
    ctx.drawImage(im, Math.round(x), Math.round(base - p.solid)); x += im.naturalWidth - 2;
  }
  ctx.restore();
}
function drawTowerEnds(camX) {   // (Glen 11-05) the tower's two ends: his corner stones against the sky, the fields far off
  const r = region.room; if (!r || !r.tower) return;
  const bl = (r.c0 + r.inset) * T - camX, br = (r.c0 + r.w - r.inset) * T - camX, top = towerTopY(r) - TOWER.END_UP;
  ctx.save(); ctx.beginPath(); ctx.rect(-10, camY, bl - 100 + 10, H); ctx.rect(br + 90, camY, W - br, H); ctx.clip(); towerSky(r, camX); ctx.restore();   // (the open air: over the rock that keeps him in)
  for (const [side, x] of [["left", bl], ["right", br]]) {
    const e = TOWER.END[side], im = roomImg(e.img); if (!im) continue;
    const x0 = Math.round(x - e.inner); if (x0 > W || x0 + im.naturalWidth < 0) continue;
    for (let y = top + Math.max(0, Math.floor((camY - top) / TOWER.END_STEP) - 1) * TOWER.END_STEP; y < camY + H; y += TOWER.END_STEP) ctx.drawImage(im, x0, Math.round(y));
  }
}
// (Glen 11-05) the Walls, tall, from his rougher wall (david-sling-2-art/rooms/gibeah/wall2_*_source.png, scaled so the
// wall meets the paving at the ground line, its ends blended so it repeats): its base and paving at the bottom (fading
// up into the tile), his tile stacked up the middle, its broken battlements at the top (the white sky taken out, fading
// down into the tile), open sky above. Px in the world:
const TALL_WALL = { BASE_Y: 8, SKY: 360, DECK: 96, SKY_RGB: "#a9d4ef" };   // BASE_Y: the base picture's top; SKY: open sky over the battlements; DECK: the walk on top, from the battlements picture's top
const wallTopY = r => -r.up * T + TALL_WALL.SKY;
function drawTallWall(r, camX) {
  const base = roomImg(r.tallWall.base), tile = roomImg(r.tallWall.tile), topI = roomImg(r.tallWall.top);
  cloudSky(r, camX, TALL_WALL.SKY_RGB);
  if (!base || !tile || !topI) return;
  const x0 = r.c0 * T - camX, top = wallTopY(r);
  // the tile, from under the battlements down to the base
  const tw = tile.naturalWidth, th = tile.naturalHeight, y0 = top + 120, y1 = TALL_WALL.BASE_Y + 120;
  ctx.save(); ctx.beginPath(); ctx.rect(0, y0, W, y1 - y0); ctx.clip();   // (only the wall: not the sky over it)
  for (let x = x0 + Math.floor(-x0 / tw) * tw; x < W; x += tw)
    for (let y = y1 - th * Math.ceil((y1 - Math.max(y0, camY)) / th); y < Math.min(y1, camY + H); y += th) ctx.drawImage(tile, Math.round(x), Math.round(y), tw + 1, th + 1);
  ctx.restore();
  const bw = base.naturalWidth;
  for (let x = x0 + Math.floor(-x0 / bw) * bw; x < W; x += bw) {
    if (top + topI.naturalHeight > camY && top < camY + H) ctx.drawImage(topI, Math.round(x), Math.round(top), bw + 1, topI.naturalHeight);
    if (TALL_WALL.BASE_Y + base.naturalHeight > camY && TALL_WALL.BASE_Y < camY + H) ctx.drawImage(base, Math.round(x), TALL_WALL.BASE_Y, bw + 1, base.naturalHeight);
  }
}
function drawLedges(camX) {
  ctx.save(); ctx.translate(-Math.round(camX), 0);
  if (region.room && region.room.ledgeDark) ctx.filter = `brightness(${region.room.ledgeDark})`;   // (Glen 11-19: a dark cave's ledges, darker)
  for (const l of region.ledges) { const x0 = l.c * T, x1 = (l.c + l.w) * T; if (x1 < camX - 50 || x0 > camX + W + 50 || l.y < camY - 100 || l.y > camY + H + 100) continue; drawLedgeRun(x0, x1, l.y - 4); }
  ctx.restore();
}
// (Glen 11-27: his dark gorge picture down a pit, not a black box) the piece of it the pit's width, its top at the
//  ground line: a wide pit takes its middle (his lit far rocks), a narrow one a piece from along it (each pit its own)
const PIT_FADE = 44;   // (px: Glen 11-27 "it is squared off": its top fades in, so what's behind melts down into the dark)
const pitFaded = new Map();
function drawPitPic(im, h, x) {
  if (!im || !im.naturalWidth) return false;
  if (!pitFaded.has(im)) { const c = document.createElement("canvas"); c.width = im.naturalWidth; c.height = im.naturalHeight; const g = c.getContext("2d");
    g.drawImage(im, 0, 0); g.globalCompositeOperation = "destination-in"; const f = g.createLinearGradient(0, 0, 0, PIT_FADE);
    f.addColorStop(0, "rgba(0,0,0,0)"); f.addColorStop(1, "rgba(0,0,0,1)"); g.fillStyle = f; g.fillRect(0, 0, c.width, c.height); pitFaded.set(im, c); }
  const src = im; im = pitFaded.get(src); im.naturalWidth = src.naturalWidth; im.naturalHeight = src.naturalHeight;
  const p = h.pad || 0; x -= p;   // (h.pad: px wider each side, its ends under a stage's own cliffs: the gorge, Glen 11-27)
  const w = h.x1 - h.x0 + 2 * p, iw = im.naturalWidth, ih = im.naturalHeight, y = GR * T - 2;
  ctx.fillStyle = "#000"; ctx.fillRect(Math.round(x), y + ih - 1, w, Math.max(0, H + 400 - ih));
  if (w >= iw) { for (let o = 0; o < w; o += iw) ctx.drawImage(im, 0, 0, Math.min(iw, w - o), ih, Math.round(x + o), y, Math.min(iw, w - o), ih); return true; }
  const sx = w > iw * 0.3 ? (iw - w) / 2 : ((h.c * 157) % (iw - w));
  ctx.drawImage(im, Math.round(sx), 0, w, ih, Math.round(x), y, w, ih);
  return true;
}
// (Glen 12-05: the pits he picked from the mock-ups, one per room: tools/cut_pit_picks.py) as the mock-ups drew them:
//  three slices, his left wall, the back stretched across the hole, his right wall, DEPTH px tall, its rim LIP px above
//  the ground line, each wall INSIDE px inside the hole (the rest of it out over the ground)
const PIT_FULL = { WALL: 0.27, DEPTH: 128, LIP: 8, INSIDE: 12 };
function drawPitFull(h, x) {
  const im = roomImg(h.full); if (!im) return false;
  const P = PIT_FULL, iw = im.naturalWidth, ih = im.naturalHeight, s = P.DEPTH / ih;
  const wl = Math.round(iw * P.WALL), ww = Math.max(1, Math.round(wl * s)), top = GR * T - P.LIP;
  const x0 = Math.round(x), x1 = Math.round(x + h.x1 - h.x0), mid = Math.max(1, x1 - x0 - 2 * P.INSIDE);
  ctx.fillStyle = "#000"; ctx.fillRect(x0 + P.INSIDE, top + P.DEPTH - 2, mid, H + 400);   // (below his picture, if it ends on screen)
  ctx.drawImage(im, wl, 0, iw - 2 * wl, ih, x0 + P.INSIDE, top, mid, P.DEPTH);
  ctx.drawImage(im, 0, 0, wl, ih, x0 + P.INSIDE - ww, top, ww, P.DEPTH);
  ctx.drawImage(im, iw - wl, 0, wl, ih, x1 - P.INSIDE, top, ww, P.DEPTH);
  return true;
}
function drawRegion(camX) {
  if (!REGION_ON) return;
  const d = david, now = performance.now() / 1000;
  for (const r of REGION.rooms) {   // a painted room, over the tiles and ledges drawn for it
    const rx = r.c0 * T - camX, rw = r.w * T; if (rx > W || rx + rw < 0) continue;
    if (REGION.floor && REGION.floor(r, camX)) continue;   // (a region's own floor: adullam.js, Glen's cave floors)
    const fl = roomImg(r.floor);
    if (fl) {   // a long room's ground, repeating
      const fw = fl.naturalWidth, a = Math.max(rx, 0), b = Math.min(rx + rw, W);
      for (let x = rx + Math.floor((a - rx) / fw) * fw; x < b; x += fw) {
        const sx = Math.max(0, a - x), ex = Math.min(fw, b - x);
        if (ex > sx) ctx.drawImage(fl, sx, 0, ex - sx, fl.naturalHeight, Math.round(x + sx), H - fl.naturalHeight, ex - sx, fl.naturalHeight);   // (from a little above the ground line: covers the ground tiles' tufts)
      }
    }
    const bl = roomImg(r.block);
    if (bl) for (const b of region.blocks) if (b.room === r.id) {
      const x = b.x - camX; if (x > W || x + b.w < 0) continue;
      ctx.drawImage(bl, Math.round(x), b.y, b.w, b.h);
    }
    const im = roomArt(r); if (!im) continue;
    const x = rx + (r.artAt || 0) * T, w = Math.min(im.naturalWidth, rw - (r.artAt || 0) * T);
    if (x > W || x + w < 0) continue;
    if (!r.strip) { ctx.drawImage(im, 0, 0, w, H, Math.round(x), 0, w, H); continue; }
    // in a long room the painting's ends fade into the strip (Glen 11-04), in thin slices
    const F = 160, S = 8;
    ctx.drawImage(im, F, 0, w - 2 * F, H, Math.round(x + F), 0, w - 2 * F, H);
    ctx.save();
    for (let k = 0; k < F; k += S) {
      ctx.globalAlpha = (k + S / 2) / F;
      ctx.drawImage(im, k, 0, S, H, Math.round(x + k), 0, S, H);
      ctx.drawImage(im, w - k - S, 0, S, H, Math.round(x + w - k - S), 0, S, H);
    }
    ctx.restore();
  }
  if (!REGION.softHoles) for (const h of region.holes) {   // the dark down a hole (softHoles: the region draws its own, adullam.js)
    const x = h.x0 - camX; if (x > W || x + (h.x1 - h.x0) < 0) continue;
    if (h.full && drawPitFull(h, x)) continue;
    if (pitBack(h, x)) continue;
    if (REGION.pitPic && drawPitPic(roomImg(REGION.pitPic), h, x)) continue;
    const g = ctx.createLinearGradient(0, GR * T, 0, H); g.addColorStop(0, "#1a120c"); g.addColorStop(0.35, "#050302"); g.addColorStop(1, "#000");
    ctx.fillStyle = g; ctx.fillRect(Math.round(x), GR * T - 2, h.x1 - h.x0, H - GR * T + 2);
  }
  if (REGION.drawBack) REGION.drawBack(camX);   // (a region's own backdrop pieces, behind the props: ramah.js)
  drawTowerEnds(camX); drawProps(camX); drawRegionLadders(camX); drawLedges(camX);
  drawFloorCrumbles(camX);
  drawBreaks(camX); sxDraw(camX);
  drawPathTrails(camX);   // (behind the animals and David)
  drawBeasts(camX);
  drawHarpRoom(camX);
  drawStory(camX);
  if (REGION.draw) REGION.draw(camX);
  for (const o of region.doors) {
    const x = o.x - camX; if (x < -200 || x > W + 200) continue;
    if (!o.kit && !o.noArt && o.y == null && !(roomArt(roomAt(o.x)) && (o.kind === "door" || o.kind === "stairs"))) drawDoorArt(o, x);
    if (o.kind !== "hole" && !o.shut && Math.abs(d.x - o.x) < 140 && Math.abs(d.y - (o.y ?? GR * T)) < 60 && !region.trans) upHint(x, (o.y ?? GR * T) - 200);
  }
  // the cracked wall in the cellars, until it's broken
  if (region.crack) {   // (Glen 11-05: his cracked wall; split open once it's broken)
    const k = region.crack, n = hasSkill("heavySword") ? "c_crackopen" : "c_crackwall", im = kitImg(n), kk = KIT[n];
    const x = (k.c + k.w / 2) * T - kk.w / 2 - camX;
    if (im && x > -kk.w && x < W) ctx.drawImage(im, Math.round(x), FOOT - kk.h + 2, kk.w, kk.h);
  }
  if (region.crack && !hasSkill("heavySword") && !kitImg("c_crackwall")) {   // (until his art loads)
    const k = region.crack, x = k.c * T - camX;
    if (x > -100 && x < W + 100) {
      ctx.save();
      const top = k.r * T, h = k.h * T, w = k.w * T;   // a wall of dressed stone, cracked top to bottom
      ctx.fillStyle = "#8d7d66"; ctx.fillRect(x, top, w, h);
      ctx.strokeStyle = "#5a4c3c"; ctx.lineWidth = 2;
      for (let y = top, row = 0; y < top + h; y += 30, row++) for (let bx = x - (row % 2) * 18; bx < x + w; bx += 36) ctx.strokeRect(Math.max(x, bx), y, Math.min(36, x + w - Math.max(x, bx)), 30);
      ctx.strokeStyle = "rgba(20,12,6,0.85)"; ctx.lineWidth = 3; ctx.beginPath();
      for (let y = k.r * T + 30; y < (k.r + k.h) * T; y += 70) { ctx.moveTo(x + 10, y); ctx.lineTo(x + 40, y + 25); ctx.lineTo(x + 24, y + 50); ctx.lineTo(x + 60, y + 70); }
      ctx.stroke(); ctx.restore();
    }
  }
  for (const f of region.relics) {
    if (regionHas("taken", f.id) || relicHidden(f)) continue;
    const x = f.x - camX; if (x < -80 || x > W + 80) continue;
    const art = f.art || RELIC_ART[f.kind], img = f.kind === "key" ? kitImg("tw_key") : ITEM[art], h = RTUNE.RELIC_H[f.kind];
    const glow = ctx.createRadialGradient(x, f.y - h / 2, 2, x, f.y - h / 2, h * 1.2);
    glow.addColorStop(0, "rgba(255,240,170,0.55)"); glow.addColorStop(1, "rgba(255,230,150,0)");
    ctx.fillStyle = glow; ctx.fillRect(x - h * 1.3, f.y - h / 2 - h * 1.3, h * 2.6, h * 2.6);
    const by = f.y - 4 + Math.sin(now * 2.4 + f.t) * 4;
    if (f.kind === "key") { if (img) { const w = img.naturalWidth * h / img.naturalHeight; ctx.drawImage(img, Math.round(x - w / 2), Math.round(by - h), w, h); } }
    else if (img && img.naturalHeight) drawItem(art, x, by, h / img.naturalHeight);
  }
}
// a hanging rope from Glen's picture (assets/items/rope_tile.png: three twists, cut to repeat seamlessly), top to bottom
function drawRope(x, y0, y1) {
  const img = ITEM.rope_tile;
  if (!img || !img.naturalWidth) { ctx.strokeStyle = "#a88a5a"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y1); ctx.stroke(); return; }
  const w = RTUNE.ROPE_W, sc = w / img.naturalWidth, h = img.naturalHeight * sc;
  ctx.save(); ctx.beginPath(); ctx.rect(x - w, y0, w * 2, y1 - y0); ctx.clip();
  for (let y = y0; y < y1; y += h) ctx.drawImage(img, x - w / 2, y, w, h);
  ctx.restore();
}
// (Glen 11-05) the way out: his iron-banded stone door, shut; his open one once the key has opened it
function drawDoorArt(o, x) {   // stand-ins until Glen paints them
  const y = GR * T;
  if (o.kind === "exit") {
    const n = regionHas("taken", "g_exit_open") ? "tw_door_open" : "tw_door_shut", k = KIT[n], im = kitImg(n);
    if (im) ctx.drawImage(im, Math.round(x - k.w / 2), y + 4 - k.h, k.w, k.h);
    return;
  }
  ctx.save();
  if (o.kind === "door") {   // a stone doorway, dark inside
    ctx.fillStyle = "#5e5040"; ctx.beginPath(); ctx.roundRect(x - 46, y - 170, 92, 170, [46, 46, 0, 0]); ctx.fill();
    ctx.fillStyle = "#1a120c"; ctx.beginPath(); ctx.roundRect(x - 34, y - 156, 68, 156, [34, 34, 0, 0]); ctx.fill();
  } else if (o.kind === "stairs") {   // a dark stairway in the floor (down) or a lit one (up, from below)
    const up = roomAt(o.x).cave;
    ctx.fillStyle = up ? "rgba(255,226,160,0.35)" : "#1a120c"; ctx.beginPath(); ctx.roundRect(x - 40, y - 130, 80, 130, [10, 10, 0, 0]); ctx.fill();
    ctx.fillStyle = up ? "#8a7458" : "#4a3c2e";
    for (let k = 0; k < 5; k++) ctx.fillRect(x - 36 + k * 6, y - 22 - k * 22, 72 - k * 12, 8);
  } else if (o.kind === "well" && ITEM.town_well && ITEM.town_well.naturalWidth) {   // Glen's well (11-03): the lid slid half
    // off, the rope already tied on; drawn so its open side is over the well's spot (David goes down there)
    // (before he has the rope: Glen's same well with no rope on it, town_well_no_rope, cut to the same frame)
    const nr = ITEM.town_well_no_rope, img = !hasSkill("rope") && nr && nr.naturalWidth ? nr : ITEM.town_well;
    const k = wellK();
    ctx.drawImage(img, x - RTUNE.WELL_OPEN_X * k, y + RTUNE.WELL_SINK - RTUNE.WELL_BOTTOM * k, img.naturalWidth * k, img.naturalHeight * k);
  } else if (o.kind === "well") {   // a ring of stones (and with the rope: a beam over it and the rope tied on, hanging in)
    if (hasSkill("rope")) {
      ctx.fillStyle = "#6b4f33"; ctx.fillRect(x - 50, y - 190, 8, 140); ctx.fillRect(x + 42, y - 190, 8, 140); ctx.fillRect(x - 56, y - 196, 112, 10);
      drawRope(x, y - 190, y - 52);
    }
    ctx.fillStyle = "#1a120c"; ctx.beginPath(); ctx.ellipse(x, y - 52, 42, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#7a6a55"; ctx.fillRect(x - 46, y - 52, 92, 52);
    ctx.strokeStyle = "#4e4234"; ctx.lineWidth = 2;
    for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) ctx.strokeRect(x - 46 + k * 23 + (r % 2) * 11, y - 52 + r * 17, 23, 17);
  } else if (o.kind === "hole") {   // (the hole's own edges are drawn: rHole)
  } else if (o.kind === "rope" && (region.doors.find(q => q.id === o.to) || {}).kind !== "well") {   // (Glen 11-05) his iron ring in the rock, the rope hanging from it
    const k = KIT.p_ring, im = kitImg("p_ring");
    if (im) ctx.drawImage(im, Math.round(x - k.w / 2), 0, k.w, k.h);
    drawRope(x, k.h - 40, y - 24);
  } else if (o.kind === "rope") {   // a rope hanging down out of the well's mouth, and a little daylight
    const ty = ropeTop(o);
    if (o.top != null) {   // (Glen 11-07: a tall shaft: the well's mouth up top, sky in it, and a shaft of daylight down the rope)
      const bm = ctx.createLinearGradient(0, ty, 0, ty + 620);
      bm.addColorStop(0, "rgba(255,240,200,0.55)"); bm.addColorStop(1, "rgba(255,240,200,0)");
      ctx.fillStyle = bm; ctx.beginPath(); ctx.moveTo(x - 70, ty); ctx.lineTo(x + 70, ty); ctx.lineTo(x + 170, ty + 620); ctx.lineTo(x - 170, ty + 620); ctx.fill();
      ctx.fillStyle = "#3a2c22"; ctx.beginPath(); ctx.ellipse(x, ty - 6, 96, 30, 0, 0, Math.PI * 2); ctx.fill();   // the rock lip
      const sk = ctx.createRadialGradient(x, ty - 10, 6, x, ty - 10, 84);
      sk.addColorStop(0, "#fffbe8"); sk.addColorStop(0.6, "#cfe8f7"); sk.addColorStop(1, "#8fbad6");
      ctx.fillStyle = sk; ctx.beginPath(); ctx.ellipse(x, ty - 8, 82, 22, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#6b4a2e"; ctx.fillRect(x - 100, ty - 12, 200, 9);   // the beam the rope is tied to
    }
    const lg = ctx.createRadialGradient(x, ty, 4, x, ty, 160);
    lg.addColorStop(0, "rgba(255,236,190,0.7)"); lg.addColorStop(1, "rgba(255,220,150,0)");
    ctx.fillStyle = lg; ctx.fillRect(x - 160, ty - 2 * T, 320, 260);
    drawRope(x, ty, y - 24);
  }
  ctx.restore();
}
// ---- the creatures: spiders on threads and on the floor, bats, rats ----
const BEAST = { stork: { w: 34, h: 74 }, owl: { w: 34, h: 46 }, phil: { w: 28, h: 120 }, crow: { w: 34, h: 54 }, raven: { w: 42, h: 66 }, vulture: { w: 56, h: 84 }, eagle: { w: 60, h: 80 }, spider: { w: 34, h: 60 }, spiderw: { w: 44, h: 50 }, bat2: { w: 34, h: 50 }, rat2: { w: 38, h: 40 } };
function beastBox(b) {
  const k = BEAST[b.kind];
  if (BIRD[b.kind] && b.state !== "perch") { const cy = b.y + 20; return { x0: b.x - k.w * 1.25, x1: b.x + k.w * 1.25, y0: cy - k.h * 0.7, y1: cy + k.h * 0.7 }; }   // (Glen 11-06) flying: drawn centred at y + 20, so the box is too (it sat above the bird)
  return { x0: b.x - k.w, x1: b.x + k.w, y0: b.y - k.h, y1: b.y };
}
// a Philistine (above): can he stand at x? (his own floor or ledge goes on there)
const philFloor = (b, x) => { const c = Math.floor(x / T), rr = Math.floor(b.hy / T); return Math.abs(x - b.hx) < b.range + 8 * T && (isSolid(c, rr) || isOneway(c, rr)); };
// where his feet go at x: his floor, or the top of whatever solid stands on it (null: no floor there, the end of his post)
function philSurf(b, x) {
  const c = Math.floor(x / T), rr = Math.floor(b.hy / T);
  if (!philFloor(b, x)) return null;
  let k = 0; while (k < 12 && isSolid(c, rr - 1 - k)) k++;
  if (!k) return b.hy;
  // (Glen 11-16: "jump all the way up on the wall") a terrace's or low wall's block stops a little under its stones: he
  //  stands on the stones, as David does (region.tops), not on the block's top
  const y = (rr - k) * T, t = (region.tops || []).find(t => x >= t.x0 && x < t.x1 && Math.abs(t.low - y) < 2);
  return t ? t.top : y;   // (Glen 11-06: his own floor at its real height, a walkway's planks, not the tile row's top: he stood on the railing)
}
function philHit(b, s) {
  if (!(b.state === "wait" || b.state === "run" || b.state === "back" || b.state === "hold")) return false;
  if (!(Math.abs(s.x - b.x) < 30 && s.y > b.y - 125 && s.y < b.y + 4)) return false;
  if (b.cool > 0) return true;   // (one sword stroke, one hit)
  b.cool = s.sword ? 0.3 : 0.05; b.flash = 0.25;
  b.hp -= s.charged || s.power ? PHIL.HP : strDamage();
  if (typeof stoneHit === "function" && !s.sword) stoneHit(s);
  if (b.state === "wait") { b.state = "run"; b.t = 0; }   // (struck from afar: he comes for you)
  if (b.hp <= 0) {
    b.state = SPR.phil_drop ? "drop" : "flee"; b.t = 0; b.dropX = b.x; b.dropY = b.y; b.fleeDir = Math.sign(b.x - david.x) || 1; b.strTaken = true; strGain("phil");
    sfx("lion_hit", b.x, 0.4, 1.6); setTimeout(() => sfx("phil_nusu_1", b.x, 0.7), 500);   // "Nusu!" (Run!)
    if (!region.philFled) { region.philFled = true; toast("He throws down his shield and runs. (1 Samuel 18:30)"); }
  }
  return true;
}
function updatePhil(b, dt) {
  const d = david, P = PHIL; b.flash = Math.max(0, (b.flash || 0) - dt);
  // a step: on flat ground he walks; a wall up to HOP tiles he jumps (only when he's after David); taller, he's blocked
  const step = (v, hop = false) => {
    const nx = b.x + v * dt, s = philSurf(b, nx + Math.sign(v) * 14); if (s == null) return false;
    if (b.air) { if (s >= b.y - 2) { b.x = nx; return true; } return false; }   // in the air: on over it if he's high enough
    const rise = b.y - s;
    if (rise <= 4) { b.x = nx; return true; }
    if (hop && rise <= P.HOP * T + 4) { b.air = true; b.vy = -Math.sqrt(2 * P.GRAV * (rise + 30)); return false; }
    return false;
  };
  const canGo = dir => { const s = philSurf(b, b.x + dir * (T * 0.5 + 14)); return s != null && b.y - s <= P.HOP * T + 4; };   // not the tower, not the end of his post
  if (b.state === "wait") {   // pacing his post
    b.pdir = b.pdir || -1;
    if (Math.abs(b.x - b.hx) > P.PACE * T + T) { b.pdir = Math.sign(b.hx - b.x); step(b.pdir * P.PACE_SPEED * 1.6, true); }   // away from his post: back to it (over what's in the way)
    else { if (!step(b.pdir * P.PACE_SPEED)) b.pdir = -b.pdir;   // (a wall at his post: turn)
      if (Math.abs(b.x - b.hx) > P.PACE * T && Math.sign(b.x - b.hx) === b.pdir) b.pdir = -b.pdir; }
    b.facing = b.pdir;
    // (Glen 12-07: "philistines attacking from different ledges and heights") one on a ledge (ly: rephaim.js) leaps down at
    //  David as he comes under it: his floor is the ground from then on
    const leap = b.ly != null && b.hy === b.ly && d.y > b.y + 40;
    if (leap ? Math.abs(d.x - b.x) < (b.leapNear || 6) * T && d.deadT <= 0 : Math.abs(d.x - b.x) < P.NEAR * T && Math.abs(d.y - b.y) < 140 && d.deadT <= 0) {
      if (leap) { b.hy = GR * T; b.air = true; b.vy = -560; }
      b.state = "run"; b.t = 0; if (!b.sk) sfxOne(["phil_hedad", "phil_hedad_2"], b.x, 0.75);   // "Hedad!", his battle cry
      if (!b.sk && !region.philTold) { region.philTold = true; toast("Philistines! Three stones (or one charged) and he'll drop his shield and run."); }
      if (b.sk && b.sk.tell && !region.philTold2) { region.philTold2 = true; toast(b.sk.tell); }
    }
  } else if (b.state === "run") {
    const dir = Math.sign(d.x - b.x) || -1; b.facing = dir;
    if (d.deadT <= 0 && Math.abs(d.x - b.x) > 24) step(dir * P.SPEED, true);   // (Glen 11-06: right under or over him: he stands, no shaking back and forth)
    if (Math.abs(d.y - b.y) > 200 && !b.air) { b.state = "wait"; b.t = 0; }   // David up or down on another walkway: back to pacing his own
    if (!b.air && !canGo(dir) && Math.abs(d.x - b.x) > 40) { b.state = "hold"; b.t = 0; b.ax = b.x; b.pdir = -dir; }   // the tower (or as far as he goes): he can't get to David
    if (Math.abs(d.x - b.x) < 30 && d.y > b.y - 100 && d.y < b.y + 40 && d.deadT <= 0) { hurtDavid(b.x); b.state = "back"; b.t = 0; }
    if (Math.abs(d.y - b.y) > 260 || Math.abs(d.x - b.x) > (P.NEAR + 6) * T) { b.state = "wait"; b.t = 0; }   // he's lost him: back to his post
  } else if (b.state === "hold") {   // stopped at the tower: pacing behind it, shield up, watching for a way round
    b.facing = Math.sign(d.x - b.x) || b.facing;
    if (!step(b.pdir * P.PACE_SPEED * 1.4) || (Math.abs(b.x - b.ax) > P.HOLD_PACE * T && Math.sign(b.x - b.ax) === b.pdir)) b.pdir = -b.pdir;
    if (b.t > 0.6 && !b.air && canGo(Math.sign(d.x - b.x) || -1) && Math.abs(b.x - b.ax) < T) { b.state = "run"; b.t = 0; }   // a way to David again: after him
    if (Math.abs(d.y - b.y) > 260 || Math.abs(d.x - b.x) > (P.NEAR + 6) * T) { b.state = "wait"; b.t = 0; }
  } else if (b.state === "back") {   // shield up, backing off; a breath, and he comes again
    if (Math.abs(d.x - b.x) > 20) b.facing = Math.sign(d.x - b.x) || -1;
    if (b.t < P.BACK) step(-b.facing * P.BACK_SPEED * (1 - b.t / P.BACK * 0.5));
    else if (b.t > P.BACK + P.REST) { b.state = "run"; b.t = 0; }
  } else if (b.state === "drop") {
    if (b.t * 1000 >= P.DROP_MS * SPR[(b.sk || PHIL_SK).drop].frames) { b.state = "flee"; b.t = 0; }
  } else if (b.state === "flee") {   // away from David, fading as he goes
    if (!step(b.fleeDir * P.FLEE_SPEED, true) && !b.air) b.x += b.fleeDir * P.FLEE_SPEED * dt * 0.5;   // (fading anyway: a wall doesn't hold him long)
    b.alpha = Math.max(0, 1 - b.t / P.FADE);
    if (b.alpha <= 0) b.dead = true;
  }
  const ground = philSurf(b, b.x);
  if (ground != null && (b.air || b.y < ground - 1)) {   // in the air, or he's walked off the top of something
    b.air = true; b.vy = (b.vy || 0) + P.GRAV * dt; b.y += b.vy * dt;
    if (b.vy > 0 && b.y >= ground) { b.y = ground; b.vy = 0; b.air = false; }
  }
}
function drawPhil(b, x) {
  const now = performance.now() / 1000, fl = b.flash > 0 ? "brightness(2)" : "", near = Math.abs(david.x - b.x) < 5 * T;
  if ((b.state === "flee" || b.state === "drop") && b.dropX !== undefined && !(b.sk && b.sk.noGear)) {   // his shield and spear, left lying where he dropped them
    const gx = b.dropX - (b.x - x), gy = b.dropY ?? b.hy; ctx.save(); ctx.globalAlpha = b.state === "flee" ? b.alpha : 1;
    if (ITEM.phil_gear_drop && ITEM.phil_gear_drop.naturalWidth) { ctx.restore(); drawItem("phil_gear_drop", gx - 5, gy + 3, PHIL.GEAR_K * SCALE, b.state === "flee" ? b.alpha : 1); }   // (Glen 12-07: his shield and spear, philistine_weapon_drop)
    else { ctx.strokeStyle = "#5a3e20"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(gx - 50, gy - 3); ctx.lineTo(gx + 40, gy - 4); ctx.stroke();
    ctx.fillStyle = "#9a7440"; ctx.strokeStyle = "#5a3e20"; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(gx - 22, gy - 5, 26, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore(); }
  }
  // (b.sk: another man's sheets, the same ways: zk7.js's Amalekite raiders, 11-23. wait / far: pacing, and further off;
  //  dropFace: which way his drop sheet faces)
  const S = b.sk || PHIL_SK, k = b.k || 1, far = S.far && Math.abs(david.x - b.x) > (PHIL.NEAR + 3) * T;
  if (b.state === "wait") { const nm = far ? S.far : S.wait; drawSprite(nm, frameOf(nm, (now + b.hx) * (nm === "phil_run" ? 0.45 : 1)), x, b.y, b.facing, k, 1, fl); }   // pacing: his run, slowed to a walk
  else if (b.state === "back" || b.state === "hold") drawSprite(S.charge, frameOf(S.charge, now * 0.6), x, b.y, b.facing, k, 1, fl);
  else if (b.state === "run") { const nm = near ? S.charge : S.run; drawSprite(nm, frameOf(nm, now + b.hx), x, b.y, b.facing, k, 1, fl); }
  else if (b.state === "drop") drawSprite(S.drop, frameOf(S.drop, b.t, PHIL.DROP_MS), x, b.y, (S.dropFace || -1) * (b.facing || -1), k, 1, fl);   // (the sheet starts facing left)
  else drawSprite(S.flee, frameOf(S.flee, now + b.hx), x, b.y, b.fleeDir, k, b.alpha);
}
// (Glen 11-12: the shield blocks the animals) a bird, a bat or a spider coming at him from in front while he holds it:
//  turned away, nothing lost (wildlife.js does the same for the road animals)
function beastHurt(b) {
  const d = david;
  if (d.shield && Math.sign(b.x - d.x) === d.facing) {
    if (b.cool > 0) return;
    b.cool = 1; if (BIRD[b.kind]) { b.state = "home"; b.t = 0; } else { b.facing *= -1; b.x += Math.sign(b.x - d.x) * 30; }
    if (typeof sfx === "function") sfx("stone_hit", b.x, 0.4, 0.8);
    return;
  }
  hurtDavid(b.x);
}
// (Glen 11-17) a beast with need: only there once that's been done (the mountain's animals come out after Saul's men go)
const beastAway = b => !!b.need && !regionHas("taken", b.need);
function updateBeasts(dt, r) {
  const d = david;
  for (const b of region.beasts) {
    if (b.room !== r.id || beastAway(b)) continue;
    b.t += dt; b.cool = Math.max(0, b.cool - dt);
    if (b.dead) continue;
    if (b.calm > 0) { b.calm -= dt; continue; }   // (secrets.js: calmed by the harp, it stays where it is and does nothing)
    if (b.kind === "phil") { updatePhil(b, dt); continue; }
    if (WILD[b.kind]) { updateWild(b, dt, r); continue; }   // (wildlife.js)
    const dx = d.x - b.x;
    if (b.kind === "spider") {   // waits up on its thread; drops on him when he's under it, waits, climbs back
      if (b.state === "hang") { b.y = b.hy + Math.sin(b.t * 2) * 4; if (!b.cool && Math.abs(dx) < 90 && d.y > b.y) { b.state = "drop"; b.t = 0; } }
      else if (b.state === "drop") { b.y = Math.min(GR * T - 30, b.y + 560 * dt); if (b.y >= GR * T - 30) { b.state = "wait"; b.t = 0; } }
      else if (b.state === "wait") { if (b.t > 0.9) { b.state = "climb"; b.t = 0; } }
      else if (b.state === "climb") { b.y -= 110 * dt; if (b.y <= b.hy) { b.y = b.hy; b.state = "hang"; b.cool = 1.6; } }
    } else if (b.kind === "spiderw" || b.kind === "rat2") {   // back and forth along the floor; the rat stops to sniff
      if (b.state === "sniff") { if (b.t > 1.1) { b.state = "walk"; b.t = 0; } }
      else {
        b.x += b.facing * (b.kind === "rat2" ? 150 : 90) * dt;
        if (b.x < b.hx - b.range) { b.x = b.hx - b.range; b.facing = 1; } else if (b.x > b.hx + b.range) { b.x = b.hx + b.range; b.facing = -1; }
        // (Glen 11-14: "The spider is walking on the pit") they turn at the edge of a hole
        for (const h of region.holes) if (h.room === b.room && b.x > h.x0 - 22 && b.x < h.x1 + 22) { b.facing = b.x < (h.x0 + h.x1) / 2 ? -1 : 1; b.x = b.facing < 0 ? h.x0 - 22 : h.x1 + 22; }
        if (b.kind === "rat2" && b.t > 2.5 + (b.hx % 3)) { b.state = "sniff"; b.t = 0; }
      }
    } else if (BIRD[b.kind]) {
      const B = BIRD[b.kind], top = -(r.up || 0) * T + 60;
      if (b.state === "perch") { if (!b.cool && Math.abs(dx) < B.near && Math.abs(d.y - b.y) < (B.reachY || 280)) { b.state = "fly"; b.t = 0; b.facing = Math.sign(dx) || 1; } }
      else if (b.state === "fly") {
        b.x += b.facing * B.speed * dt;
        // (an eagle, Glen 11-19: "it should go up high and then swoop down") up high over him, then folds and drops at
        //  him, and up again
        const ph = b.kind === "eagle" ? b.t % B.CYCLE : 0, dive = b.kind === "eagle" && ph > B.CYCLE - B.DIVE;
        const want = b.kind === "eagle" ? (dive ? d.y - 30 : d.y - B.HIGH) + Math.sin(b.t * 2) * 18 : d.y - 90 + Math.sin(b.t * 4) * 22;
        b.y += (want - b.y) * Math.min(1, dt * (dive ? 4.5 : 1.4)); b.dive = dive;
        b.y = Math.max(top, Math.min(GR * T - 30, b.y));
        if ((b.facing > 0 && b.x > d.x + 300) || (b.facing < 0 && b.x < d.x - 300)) b.facing *= -1;
        const ins = (r.inset || 0) * T; b.x = Math.max(r.c0 * T + ins + 40, Math.min((r.c0 + r.w) * T - ins - 40, b.x));
        if (b.t > B.chase) { b.state = "home"; b.t = 0; }
      } else if (b.state === "home") {   // back to its ledge
        const hx = b.hx - b.x, hy = b.hy - b.y, dd = Math.hypot(hx, hy);
        if (dd < 8) { b.x = b.hx; b.y = b.hy; b.state = "perch"; b.cool = 2.5; }
        else { b.x += hx / dd * B.speed * dt; b.y += hy / dd * B.speed * dt; b.facing = Math.sign(hx) || b.facing; }
      }
      if (b.state !== "perch") { const q = beastBox(b); if (touchesDavid(q)) beastHurt(b); }
      continue;
    } else if (b.kind === "bat2") {   // asleep upside down until he comes near; then swoops at him, out past him, and back
      if (b.state === "hang") { if (Math.abs(dx) < 260 && d.y > b.y && d.y - b.y < 400) { b.state = "fly"; b.t = 0; b.facing = Math.sign(dx) || 1; } }
      else {
        b.x += b.facing * 210 * dt;
        const want = d.y - 70 + Math.sin(b.t * 5) * 30;
        b.y += (want - b.y) * Math.min(1, dt * 1.8);
        b.y = Math.max(-(r.up || 0) * T + 60, Math.min((r.water ? r.water - 90 : GR * T) - 40, b.y));   // (adullam.js: a room's water: bats keep over it; Glen 11-14: a tall room's top, not the ground floor's: they jumped down out of sight)
        if ((b.facing > 0 && b.x > d.x + 320) || (b.facing < 0 && b.x < d.x - 320)) b.facing *= -1;
        b.x = Math.max(r.c0 * T + 40, Math.min((r.c0 + r.w) * T - 40, b.x));
      }
    }
    const under = r.water && d.y > r.water + 40;   // (in the water: the bats and spiders can't reach him)
    if ((b.state !== "hang" || b.kind === "spider") && !under) { const q = beastBox(b); if (touchesDavid(q)) beastHurt(b); }
  }
}
function drawBeasts(camX) {
  for (const b of region.beasts) {
    const x = b.x - camX; if (x < -200 || x > W + 200 || roomAt(b.x) !== region.room || beastAway(b)) continue;
    if (b.kind === "phil") { if (!b.dead) drawPhil(b, x); continue; }
    if (WILD[b.kind]) { drawWild(b, x); continue; }   // (wildlife.js)
    if (b.dead) {   // a puff of dust, once
      const n = b.kind === "spider" || b.kind === "spiderw" ? "spider_dust" : b.kind + "_dust", sh = SPR[n];
      if (sh && b.t * 1000 < sh.frames * sh.ms) drawSprite(n, frameOf(n, b.t), x, b.y + (b.kind === "spider" ? 0 : 0), b.facing);
      continue;
    }
    if (b.kind === "spider") {
      ctx.save(); ctx.strokeStyle = "rgba(230,225,215,0.7)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(Math.round(x) + 0.5, 0); ctx.lineTo(Math.round(x) + 0.5, b.y - 70); ctx.stroke(); ctx.restore();
      const n = b.state === "drop" || b.state === "wait" ? "spider_drop" : "spider_hang";
      drawSprite(n, frameOf(n, b.t), x, b.y, 1);
    } else if (b.kind === "spiderw") drawSprite("spider_walk", frameOf("spider_walk", b.t), x, b.y, b.facing);
    else if (b.kind === "rat2") { const n = b.state === "sniff" ? "rat2_sniff" : "rat2_run"; drawSprite(n, frameOf(n, b.t), x, b.y, b.facing); }
    else if (BIRD[b.kind]) {
      const B = BIRD[b.kind], fl = B.fly;
      if (b.state === "perch") drawSprite(B.perch, frameOf(B.perch, b.t), x, b.y, b.facing, B.size);
      else if (b.dive && b.state === "fly" && B.dive && SPR[B.dive]) drawSprite(B.dive, frameOf(B.dive, b.t), x, b.y + 20, b.facing, B.diveK);   // (Glen 11-19: talons out)
      else drawSprite(fl, frameOf(fl, b.t), x, b.y + 20, fl.startsWith("raven") || B.flyLeft ? -b.facing : b.facing, B.size);   // (the raven sheets face left, and the owl's)
    }
    else if (b.kind === "bat2") {
      if (b.state === "hang") drawSprite("bat2_hang", frameOf("bat2_hang", b.t), x, b.y + 50, 1);
      else drawSprite("bat2_fly", frameOf("bat2_fly", b.t), x, b.y + 25, b.facing);
    }
  }
}
// ---- a floor that crumbles: he steps on, it shakes, it gives way (and comes back when he comes in again) ----
function updateFloorCrumbles(dt, r) {
  const d = david;
  for (const k of region.crumbles) {
    if (k.room !== r.id) continue;
    const on = d.onGround && Math.abs(d.y - GR * T) < 2 && d.x > k.c * T - 10 && d.x < (k.c + k.w) * T + 10;
    if (k.state === "whole" && on) { k.state = "shake"; k.t = 0; }
    else if (k.state === "shake") { k.t += dt; if (k.t > 0.55) {
      k.state = "gone"; k.t = 0;
      for (let x = k.c; x < k.c + k.w; x++) { oneway[GR][x] = false; onewayTop.delete(GR * COLS + x); }
      for (let i = 0; i < 10; i++) bits.push({ x: (k.c + Math.random() * k.w) * T, y: GR * T, vx: (Math.random() - 0.5) * 200, vy: -Math.random() * 200, life: 0.9, color: i % 2 ? "#7b6a55" : "#a08a6c" });
    } } else if (k.state === "gone") k.t += dt;
  }
}
function drawFloorCrumbles(camX) {
  for (const k of region.crumbles) {
    const x = (k.c + k.w / 2) * T - camX; if (x < -200 || x > W + 200) continue;
    if (k.state === "gone") { if (k.t < 0.6) { const kk = KIT.p_broken, im = kitImg("p_broken"); if (im) { ctx.save(); ctx.globalAlpha = 1 - k.t / 0.6; ctx.drawImage(im, Math.round(x - kk.w / 2), GR * T - 12 + k.t * 300, kk.w, kk.h); ctx.restore(); } } continue; }
    const kk = KIT.p_crumble, im = kitImg("p_crumble"); if (!im) continue;
    const j = k.state === "shake" ? (Math.random() - 0.5) * 5 : 0;
    ctx.drawImage(im, Math.round(x - kk.w / 2 + j), GR * T - 8 + (REGION.crumbleDY || 0), kk.w, kk.h);   // (crumbleDY: a region's own nudge, adullam.js)
  }
}
// ---- the Harp Room (1 Samuel 18:10-11) ----
// (Glen 11-06) Saul's dark music (Part One's saul_dark) while the king is troubled: low while David plays, gone once he's calm
const SAUL_MUSIC = { VOL: 0.55, UNDER_HARP: 0.1, FADE: 0.8, LEAVE_AT: 3, LEAVE_TIME: 1.5 };   // LEAVE_AT: s after the verse closes, he gets up and goes
let saulDarkSong = null, saulDarkVol = 0;
function updateSaulMusic(dt, r) {
  const M = SAUL_MUSIC, troubled = !regionHas("taken", "g_harp_done");
  const want = r && r.id === "harp" && troubled && !regionHushed() && david.deadT <= 0 ? (david.harp ? M.UNDER_HARP : M.VOL) : 0;
  if (!saulDarkSong && want > 0) saulDarkSong = Object.assign(new Audio(`../assets/audio/saul_dark.mp3?v=${window.BUILD || 0}`), { loop: true, volume: 0, _music: true });
  if (!saulDarkSong) return;
  saulDarkVol = fadeLoop(saulDarkSong, saulDarkVol, want, dt, M.FADE);
}
const regionStageQuiet = () => REGION_ON && ((region.room || {}).id === "harp" && !regionHas("taken", "g_harp_done") || !!(REGION.quiet && REGION.quiet()));   // (a region's own: nobgath.js's empty Nob)   // main.js: no fields music under the king's
function updateHarpRoom(dt, r) {
  const hr = region.harp, d = david, H_ = RTUNE.HARP; if (!hr) return;
  updateSaulMusic(dt, r);
  if (regionHas("taken", "g_harp_done")) {   // (Glen 11-05) won: once David has left, the room is empty; the spears stay in the wall
    hr.phase = "calm"; if (r.id !== "harp") hr.empty = true; hr.hitCool = Math.max(0, (hr.hitCool || 0) - dt);
    if (r.id === "harp" && !hr.empty) {   // (Glen 11-06) the king, calm now, gets up and goes: the hidden wall can be struck right away
      hr.t += dt; if (!(dialog.t > 0) && !region.jscene) hr.goT = (hr.goT || 0) + dt;   // (after the verse, and the Journal if it opens)
      if (hr.goT > SAUL_MUSIC.LEAVE_AT + SAUL_MUSIC.LEAVE_TIME) hr.empty = true;
    }
    for (const p of hr.dust) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy -= 10 * dt; p.r += 14 * dt; }
    hr.dust = hr.dust.filter(p => p.t < p.life);
    if (!hr.stuck.length) hr.stuck.push(GR * T - H_.SPEAR_Y, GR * T - H_.SPEAR_Y - 34);
    return;
  }
  if (r.id !== "harp") { if (hr.phase !== "wait") Object.assign(hr, { phase: "wait", calm: 0, escapes: 0, spear: null, t: 0 }); return; }   // (left: it starts over)
  hr.t += dt;
  const atStool = Math.abs(d.x - hr.stoolX) < 50 && d.onGround;
  if (!d.harp && atStool && pressed("up") && hr.phase !== "calm") { d.harp = true; d.facing = 1; d.vx = 0; setState("kneel"); if (hr.phase === "wait") { hr.phase = "play"; toast("Play for the king. When he lifts the spear: get up and jump!"); } }
  if (d.harp && (pressed("left") || pressed("right") || pressed("a") || pressed("down"))) { d.harp = false; setState("standup"); }
  if (d.harp && (d.state === "harp" || d.state === "kneel") && hr.phase === "play") hr.calm = Math.min(1, hr.calm + dt / H_.CALM_TIME);
  if (hr.phase === "play" && !hr.spear && hr.escapes < 2 && hr.calm >= H_.THROW_AT[hr.escapes]) { hr.phase = "throw"; hr.t = 0; }
  if (hr.phase === "throw") {
    const f = Math.floor(hr.t * 1000 / SPR.saul_throw.ms);
    if (f >= H_.RELEASE && !hr.thrown) { hr.thrown = true; hr.spear = { x: hr.saulX - 70, y: GR * T - H_.SPEAR_Y, hit: false }; }
    if (f >= SPR.saul_throw.frames) { hr.phase = "play"; hr.thrown = false; }
  }
  const sp = hr.spear;
  if (sp) {
    sp.x -= H_.SPEAR_SPEED * dt;
    if (!sp.hit && sp.x < d.x + BODY_W / 2 && sp.x > d.x - BODY_W / 2 - 160 && sp.y > d.y - d.h && sp.y < d.y) {
      sp.hit = true; d.harp = false; hurtDavid(sp.x);
    }
    if (sp.x <= hr.wallX) {   // into the wall
      hr.stuck.push(sp.y); hr.spear = null;
      if (sp.hit) { hr.calm = Math.max(0, hr.calm - H_.BACK); toast("Get up and jump when the king lifts the spear!"); }
      else { hr.escapes++; toast(hr.escapes === 1 ? "David escaped! The king is still troubled. Keep playing." : "David escaped again!"); }
    }
  }
  if (hr.escapes >= 2 && hr.calm >= 1 && hr.phase === "play") {
    hr.phase = "calm"; hr.t = 0; regionAdd("taken", "g_harp_done"); if (d.harp) { d.harp = false; setState("standup"); }
    if (typeof chime === "function") { chime(4); setTimeout(() => chime(7), 160); }
    sayLine("1 Samuel 18:11-12", "Saul threw the spear, for he said, \"I will pin David to the wall!\" David escaped from his presence twice. Saul was afraid of David, because the LORD was with him.");
  }
}
const SAUL_BIG = 1.3;
const HARP_WALL = { X: 132, Y: -26, W: 216, H: 632, HITS: 4, HIT_Y: 440, BOOK_X: 225, BOOK_Y: 557, HOLE_Y: 530, DUST: 7, SEE: 0.9 };
// (Glen 11-05) the hidden wall: the plaster under the first drape, between the carved pillars. X, Y, W, H: where his
// pictures of it go over the strip's first repeat (px from the room's left and the top; his 2048-wide source x 0.625,
// 26 px up); HITS: one picture each (strike 1, 2, 4, 5 in his files); HIT_Y: strikes count below this (px from the
// top); BOOK_X/Y: the Truth in the hole (its bottom); HOLE_Y: the hole's middle (the dust); DUST: puffs a hit; SEE: s
// before the Truth can be picked up
function drawHarpWall(camX) {   // the hidden wall (no clue, like Castlevania's): just the strip until it's struck; then his patches
  const hr = region.harp; if (!hr) return;   // (his plain wall even before: the same plaster as his strike pictures)
  const n = !hr.empty ? 0 : regionHas("taken", "g_harp_wall") ? HARP_WALL.HITS : Math.min(HARP_WALL.HITS - 1, hr.wallHits), im = kitImg("hr_wall" + n);
  if (im) ctx.drawImage(im, Math.round(hr.crackX - camX), HARP_WALL.Y, HARP_WALL.W, HARP_WALL.H);
}
function drawHarpRoom(camX) {
  const hr = region.harp; if (!hr || roomAt(david.x).id !== "harp") return;
  const x = hr.saulX - camX;
  if (hr.empty) {   // the dust off the hidden wall (the wall itself: drawHarpWall)
    for (const p of hr.dust) {
      const a = 0.75 * (1 - p.t / p.life), x = p.x - camX;
      const g = ctx.createRadialGradient(x, p.y, 1, x, p.y, p.r); g.addColorStop(0, `rgba(222,204,172,${a})`); g.addColorStop(1, "rgba(222,204,172,0)");
      ctx.fillStyle = g; ctx.fillRect(x - p.r, p.y - p.r, p.r * 2, p.r * 2);
    }
  }
  for (const y of hr.stuck) { const k = KIT.hr_spearwall, im = kitImg("hr_spearwall"); if (im) ctx.drawImage(im, Math.round(hr.wallX - 30 - camX), Math.round(y - k.h / 2), k.w * 0.8, k.h * 0.8); }
  if (hr.empty) {}   // (gone)
  else if (hr.phase === "calm") drawSprite("saul_sit", Math.min(SPR.saul_sit.frames - 1, Math.floor(hr.t * 1000 / SPR.saul_sit.ms)), x, GR * T, -1, SAUL_BIG,
                                          Math.max(0, Math.min(1, 1 - ((hr.goT || 0) - SAUL_MUSIC.LEAVE_AT) / SAUL_MUSIC.LEAVE_TIME)));   // (fading: he goes)   // (Glen's purple Saul throughout: he sinks down, quiet)
  else if (hr.phase === "throw") drawSprite("saul_throw", Math.min(SPR.saul_throw.frames - 1, Math.floor(hr.t * 1000 / SPR.saul_throw.ms)), x, GR * T, -1, SAUL_BIG);
  else { const n = SPR.saul_look_back.frames, k = Math.floor(hr.t * 1000 / 140) % (2 * n - 2); drawSprite("saul_look_back", k < n ? k : 2 * n - 2 - k, x, GR * T, -1, SAUL_BIG); }   // troubled, the spear in his hand
  if (hr.phase === "throw" && !hr.thrown) {   // the warning: the spear is up
    ctx.save(); ctx.globalAlpha = 0.6 + Math.sin(hr.t * 18) * 0.4; ctx.fillStyle = "#ffdf6b"; ctx.font = "bold 46px sans-serif"; ctx.textAlign = "center";
    ctx.fillText("!", x, GR * T - 200); ctx.restore();
  }
  const sp = hr.spear;
  if (sp) {   // the spear in flight, point first
    const sx = sp.x - camX;
    ctx.save(); ctx.strokeStyle = "#6b4626"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(sx + 8, sp.y); ctx.lineTo(sx + 170, sp.y); ctx.stroke();
    ctx.fillStyle = "#b9c0c8"; ctx.beginPath(); ctx.moveTo(sx - 18, sp.y); ctx.lineTo(sx + 10, sp.y - 7); ctx.lineTo(sx + 10, sp.y + 7); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  if (Math.abs(david.x - hr.stoolX) < 140 && !david.harp && hr.phase !== "calm" && david.onGround) upHint(hr.stoolX - camX, GR * T - 170);
  if (hr.phase === "play" || hr.phase === "throw") {   // the king's heart: from troubled to calm
    const bx = W / 2 - 160, by = 190;
    ctx.save(); ctx.fillStyle = "rgba(20,14,10,0.6)"; ctx.fillRect(bx - 6, by - 26, 332, 46);
    ctx.fillStyle = "#e8dcc4"; ctx.font = "bold 16px sans-serif"; ctx.textAlign = "center"; ctx.fillText("The king's spirit", W / 2, by - 8);
    ctx.fillStyle = "#3a2a3a"; ctx.fillRect(bx, by, 320, 12); ctx.fillStyle = "#7fc4e8"; ctx.fillRect(bx, by, 320 * hr.calm, 12); ctx.restore();
  }
}
// ---- the story (Glen 11-05): the women's song in the town (1 Samuel 18:7-9), Jonathan's covenant in the halls
//      (18:1, 3-4), Michal in the halls once the harp room is done (18:28-29). Each plays once (saved in "taken").
//      A scene is a list of steps run one after another ({ fn, say: [who, words], wait: s }); David waits while it plays.
//      Scripture: WEB, checked on ebible.org 2026-11-05, "the LORD" for "Yahweh". ----
const STORY = {
  JON_AT: 24,          // Jonathan's column in the halls (he gives his robe and sword when David reaches him)
  GIFTS_MS: 260,       // jonathan_gifts' frame time here (his sheet says 418: slower than a scene wants)
  GIVE_MS: 330,        // the two-shot (jonathan_gives_david), Jonathan handing David the robe
  GIVE_DAVID: 160,     // sheet px from Jonathan's feet to David's in the two-shot (x SCALE on screen; flipped: David on the left)
  SAUL_AT: 24,         // the king's column in the town, and where David stops (cols before him)
  SONG_STOP: 6,
  WOMEN: [["villager_woman", 10], ["villager_girl", 13], ["villager_braidgirl", 15]],   // who, and the column she runs to
  WOMAN_SPEED: 330,    // px a second as they run in (from off the left edge of the screen)
  BOB: 7,              // px the women bob as they sing (dancing)
  MICHAL_AT: 50,       // Michal's column in the halls, after the harp room
  TALK_REACH: 110,     // px: close enough to Jonathan or Michal to press Up and hear them
  WALK_OFF: 140,       // px a second, Saul walking off
  SAUL_FADE: 1.6,      // s: (Glen 12-01) he turns, takes a few steps and fades out, instead of walking off the street
};
region.script = []; region.wait = 0; region.pose = null; region.story = null;
// (Glen 11-17: "we can go down 'paths' that lead us different forest ways ... use the David back towards us to walk down
//  different paths or ravines ... they can all lead back or out to the same place") a path into the picture at column c
//  of room: Up there and he turns his back and walks off along it, into room `to` at column `at`. The side room's own
//  ends (outL / outR on its room) bring him back out. say: told once, the first time he's near it
const PATH = { REACH: 70, TURN: 0.5, WALK: 0.7, RISE: 70, SHRINK: 0.45 };
function rPath(room, c, to, at, say = null, trail = "w4_trail") { region.paths.push({ room, x: c * T + T / 2, to, at, say, trail }); }   // (trail: which of Glen's trail pictures)
function pathNear(r) {
  const d = david; if (!r || !d.onGround || region.trans) return null;
  return region.paths.find(p => p.room === r.id && Math.abs(d.x - p.x) < PATH.REACH && Math.abs(d.y - FOOT) < 40) || null;
}
// (Glen's trail, 11-17: "a path we can use and fill with vegetation to create the illusion") behind David, where it goes
//  off into the picture; a pale track if the picture isn't there
const TRAIL = { SINK: 34,   // (each picture's size; SINK: px its foot goes into the ground)
  w4_trail: { w: 440, h: 188 }, w4_trail_rocks: { w: 460, h: 280 }, w4_trail_dry: { w: 440, h: 167 },
  w4_trail_goat: { w: 420, h: 315 } };   // (Glen 12-07: "a better path that matches the surround", the goat path up the hill)
function drawPathTrails(camX) {
  const r = region.room; if (!r) return;
  for (const p of region.paths) {
    if (p.room !== r.id || p.trail === "none") continue;   // (none: the picture has its own way in, Glen's hidden cave mouth)
    const x = p.x - camX; if (x < -300 || x > W + 300) continue;
    const im = kitImg(p.trail), k = TRAIL[p.trail];
    if (im && k) { ctx.drawImage(im, x - k.w / 2, FOOT - k.h + TRAIL.SINK, k.w, k.h); continue; }
    ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = "#e8d3a8";
    ctx.beginPath(); ctx.moveTo(x - 46, FOOT - 2); ctx.quadraticCurveTo(x - 10, FOOT - 40, x - 6, FOOT - 80); ctx.lineTo(x + 6, FOOT - 80); ctx.quadraticCurveTo(x + 14, FOOT - 40, x + 46, FOOT - 2); ctx.closePath(); ctx.fill(); ctx.restore();
  }
}
function drawPaths(camX) {
  const r = region.room; if (!r || region.pathWalk || region.cutIn) return;   // (cutIn: a region's clip is playing)
  const n = pathNear(r);
  if (n && !region.script.length && !(dialog.t > 0)) { upHint(n.x - camX, FOOT - 250); if (n.say && !regionHas("seen", "path_" + n.to + n.x)) { regionAdd("seen", "path_" + n.to + n.x); toast(n.say); } }
}
// (Glen 11-17: "everyone we have talked to or have seen can say something instead of just standing there") anyone
//  standing about: Up beside them and they say their next line. p: their own object (room, x, y); lines: a list of
//  [who, line], or a function giving one (null: nothing to say right now). Up is the world's first (its rocks, doors,
//  scenes): this only answers when nothing else did
const TALK = { NEAR: 95, HIGH: 90 };
// (Glen 12-11) a mighty man standing in a scene steps out while Player 2 is playing him (not seen, not talked to)
function npcShow(spr, show) {
  if (typeof spr !== "string" || !/^(abishai|benaiah|asahel)_/.test(spr)) return show;
  return () => (!show || show()) && !(typeof p2 !== "undefined" && p2.on && p2.who && spr.startsWith(p2.who + "_"));
}
function rTalker(p, lines) { region.talkers.push({ p, lines, i: -1 }); return p; }
function talkerNear(r) {
  const d = david;
  if (!r || region.script.length || region.wait > 0 || region.trans || (dialog.t > 0) || !d.onGround || d.deadT > 0) return null;
  let best = null;   // (the nearest one: two people a few steps apart)
  for (const o of region.talkers) {
    const p = o.p; if (p.room !== r.id || (p.show && !p.show()) || p.gone) continue;
    const dx = Math.abs(d.x - p.x); if (dx > TALK.NEAR || Math.abs(d.y - (p.y ?? FOOT)) > TALK.HIGH || (best && dx >= best.dx)) continue;
    const L = typeof o.lines === "function" ? o.lines() : o.lines; if (L && L.length) best = { o, L, dx };
  }
  return best;
}
function updateTalkers(r) {
  if (!pressed("up")) return;
  const n = talkerNear(r); if (!n) return;
  const { o, L } = n; o.i = (o.i + 1) % L.length;
  david.facing = Math.sign(o.p.x - david.x) || david.facing; david.vx = 0;
  regionAdd("seen", "@met:" + region.talkers.indexOf(o));   // (the map: who he's met)
  rPlay([{ say: L[o.i] }]);
}
function drawTalkers(camX) {
  const n = talkerNear(region.room); if (!n) return;
  upHint(n.o.p.x - camX, (n.o.p.y ?? FOOT) - (n.o.p.hintH || 190));
}
function rPlay(steps) { region.script.push(...steps); }
function updateRegionScript(dt) {
  if (dialog.t > 0 && dialog.hold) return;
  if (region.wait > 0) { region.wait -= dt; return; }
  const s = region.script.shift(); if (!s) return;
  if (s.fn) s.fn();
  if (s.say) sayLine(s.say[0], s.say[1]);
  if (s.wait) region.wait = s.wait;
}
function regionHoldDavid(d, dt) {   // main.js updateDavid: while a scene plays he stands where he is
  if (!REGION_ON || (!region.script.length && region.wait <= 0)) return false;
  d.vx = 0; d.swordT = -1; d.shield = false; d.charging = false; d.throwT = -1; d.harp = false;
  d.vy = Math.min(TUNE.MAX_FALL, d.vy + TUNE.GRAVITY * dt); collideBody(d, BODY_W, d.h, dt);
  if (d.state !== "idle" && !region.pose) setState("idle");
  return true;
}
function regionDrawDavid(d, x, y) {   // main.js drawDavid: hidden while he's in a two-shot
  if (REGION_ON && region.pose && region.pose.hide) return true;   // (Glen 11-12: "now I have two Davids": first, before World 3's own drawing of him)
  if (REGION_ON && sxDrawDavid(d, x, y)) return true;   // (secrets.js: Goliath's sword's swing)
  if (REGION_ON && typeof regionBowPose === "function" && regionBowPose(d, x, y)) return true;   // (his bow: ramah.js)
  if (REGION_ON && REGION.drawDavid && REGION.drawDavid(d, x, y)) return true;
  return REGION_ON && !!region.pose && !!region.pose.hide;
}
const regionSword = () => !REGION_ON || ALL_SKILLS || (REGION.sword ? REGION.sword() : everHas("g_jonathan"));   // Jonathan's sword (18:4): X in Gibeah only once he's given it
function storyBuild(R) {   // buildRegion: where everyone stands
  const done = id => regionHas("taken", id);
  const t = R("town"), h = R("halls");
  region.story = {
    saul: { x: (t + STORY.SAUL_AT) * T, mode: done("g_song") ? "gone" : "stand", t: 0 },
    women: STORY.WOMEN.map(([n, c]) => ({ n, x: done("g_song") ? (t + c) * T : -1, to: (t + c) * T, mode: done("g_song") ? "stand" : "off", t: Math.random() * 3 })),
    songAt: (t + STORY.SAUL_AT - STORY.SONG_STOP) * T,
    jon: { x: (h + STORY.JON_AT) * T, mode: done("g_jonathan") ? "after" : "idle", t: 0 },
    michal: { x: (h + STORY.MICHAL_AT) * T, mode: done("g_michal") ? "idle" : "away", t: 0 },
  };
}
function storyAward() {   // Jonathan's robe (one heart more, for good) and his sword
  const d = david; d.maxHearts += RTUNE.HP_PER_HEART; d.hearts = d.maxHearts;
  if (typeof chime === "function") { chime(4); setTimeout(() => chime(7), 150); }
  toast("Jonathan's robe: one more heart, for good. His sword: press {sword} to swing it.");
  // (Glen 11-06) with a Player 2, Jonathan comes along from here: he leaves his spot in the halls and walks beside David
}
function jonJoins() {
  if (typeof p2 === "undefined" || !p2.on || p2.who === "jonathan") return;
  p2.who = "jonathan"; p2Place(region.story.jon.x, GR * T); p2.facing = -1;
  toast("Jonathan comes with David! Player 2 is Jonathan now: B shoots his bow, X his sword. (Select: the armor-bearer)");
}
const jonWithDavid = () => typeof p2 !== "undefined" && p2.on && p2.who === "jonathan";   // (then he isn't standing in the halls too)
function updateStory(dt, r) {
  const S = region.story, d = david; if (!S) return;
  for (const w of S.women) {
    w.t += dt;
    if (w.mode === "run") { w.x = Math.min(w.to, w.x + STORY.WOMAN_SPEED * dt); if (w.x >= w.to) { w.mode = "stand"; w.t = 0; } }
  }
  S.saul.t += dt; S.jon.t += dt; S.michal.t += dt;
  if (S.saul.mode === "walk") { S.saul.x += STORY.WALK_OFF * dt; if (S.saul.t > STORY.SAUL_FADE || S.saul.x > (roomById("town").c0 + roomById("town").w + 2) * T) S.saul.mode = "gone"; }
  if (region.script.length || region.wait > 0 || region.trans || d.deadT > 0 || region.climb) return;
  // the women's song: David comes up the street toward the king
  if (r.id === "town" && S.saul.mode === "stand" && d.x > S.songAt && d.x < S.saul.x && d.onGround) {
    regionAdd("taken", "g_song");
    rPlay([
      { fn() { d.facing = 1; const left = camX - 60; S.women.forEach((w, i) => { w.mode = "run"; w.x = left - i * 150; }); }, wait: 2.6 },
      { fn() { S.women.forEach(w => { w.mode = "sing"; w.t = 0; }); },
        say: ["1 Samuel 18:7", "The women sang to one another as they played, and said, “Saul has slain his thousands, and David his ten thousands.”"] },
      { fn() { S.saul.mode = "look"; S.saul.t = 0; }, wait: 1.2 },
      { say: ["1 Samuel 18:8-9", "Saul was very angry, and this saying displeased him. He said, “They have credited David with ten thousands, and they have only credited me with thousands. What can he have more but the kingdom?” Saul watched David from that day and forward."] },
      { fn() { S.saul.mode = "walk"; S.saul.t = 0; S.women.forEach(w => { w.mode = "stand"; }); }, wait: 0.4 },
    ]);
    return;
  }
  // Jonathan's covenant: David reaches him in the halls
  const J = S.jon;
  if (r.id === "halls" && J.mode === "idle" && d.x > J.x - STORY.GIVE_DAVID * SCALE - 40 && d.onGround) {
    regionAdd("taken", "g_jonathan");
    rPlay([
      { fn() { d.facing = 1; d.x = J.x - STORY.GIVE_DAVID * SCALE; J.mode = "talk"; },
        say: ["1 Samuel 18:1", "The soul of Jonathan was knit with the soul of David, and Jonathan loved him as his own soul."] },
      { fn() { J.mode = "gifts"; J.t = 0; }, wait: SPR.jonathan_gifts.frames * STORY.GIFTS_MS / 1000 },
      { fn() { J.mode = "give"; J.t = 0; region.pose = { hide: true }; }, wait: SPR.jonathan_gives_david.frames * STORY.GIVE_MS / 1000 },
      { say: ["1 Samuel 18:3-4", "Then Jonathan and David made a covenant, because he loved him as his own soul. Jonathan stripped himself of the robe that was on him and gave it to David with his clothing, even including his sword, his bow, and his sash."] },
      { fn() { region.pose = null; J.mode = "after"; storyAward(); }, wait: 2.4 },
      { fn() { jonJoins(); } },
    ]);
    return;
  }
  // Michal: waiting in the halls when David comes out of the harp room
  const M = S.michal;
  if (r.id === "halls" && M.mode === "away" && regionHas("taken", "g_harp_done")) { M.mode = "wait"; }
  if (r.id === "halls" && M.mode === "wait" && Math.abs(d.x - M.x) < 4 * T && d.onGround) {
    regionAdd("taken", "g_michal");
    rPlay([
      { fn() { d.facing = d.x > M.x ? -1 : 1; M.mode = "talk"; M.t = 0; },
        say: ["1 Samuel 18:28", "Saul saw and knew that the LORD was with David; and Michal, Saul's daughter, loved him."] },
      { fn() { M.mode = "idle"; }, say: ["1 Samuel 18:29", "Saul was even more afraid of David; and Saul was David's enemy continually."] },
      { say: ["Michal", STORY_TALK.michal()] },
    ]);
    return;
  }
  // (Glen 11-05) after the harp room Jonathan speaks up once as David passes; any time after, Up by either one: hear them
  if (r.id === "halls" && J.mode === "after" && regionHas("taken", "g_harp_done") && !regionHas("taken", "g_jon_warn") &&
      Math.abs(d.x - J.x) < 4 * T && d.onGround) {
    regionAdd("taken", "g_jon_warn"); d.facing = d.x > J.x ? -1 : 1;
    rPlay([{ fn() { J.mode = "talk"; J.t = 0; }, say: ["Jonathan", STORY_TALK.jon()] }, { fn() { J.mode = "after"; } }]);
    return;
  }
  if (r.id === "town" && pressed("up") && d.onGround && !(dialog.t > 0)) {   // (Glen 11-05) the townswomen talk too
    const w = storyNear();
    if (w) { d.facing = d.x > w.x ? -1 : 1; const L = STORY_TALK.women[w.n]; rPlay([{ say: [w.n === "villager_woman" ? "A woman of Gibeah" : "A girl of Gibeah", L[(w.said = ((w.said ?? -1) + 1)) % L.length]] }]); }
  }
  if (r.id === "halls" && pressed("up") && d.onGround && !(dialog.t > 0)) {
    const who = storyNear();
    if (who) { d.facing = d.x > who.x ? -1 : 1; who.mode = "talk"; who.t = 0; const m = who === J ? "after" : "idle";
      rPlay([{ say: [who === J ? "Jonathan" : "Michal", (who === J ? STORY_TALK.jon : STORY_TALK.michal)()] }, { fn() { who.mode = m; } }]); }
  }
}
// what Jonathan and Michal say after their scenes (Glen 11-05: not just standing there). Their own words, not quoted
// Scripture: Jonathan's warning and help look ahead to 19:2 and 20:4; Michal's to 18:28 and 19:11.
const STORY_TALK = {
  jon: () => regionHas("taken", "g_harp_done")
    ? "My father threw his spear at you? Stay out of his sight, David. Whatever you need, tell me and I'll do it. The LORD be with you."
    : "The harp room is at the end of the hall. My father's spirit is troubled again. Play for him, but watch his hands.",
  women: {   // each says the next one every time (Up by her); everyday Gibeah, and a hint or two
    villager_woman: ["The giant fell, and the whole army went home singing! I'll be telling my grandchildren.",
      "The king hasn't smiled since we sang that song. Some say it was the ten thousands that did it.",
      "Need a rest? The olive press by the roofs: stop there, and you'll start there again."],
    villager_girl: ["Is it true you used to fight lions and bears with your bare hands? With the LORD's help? Wow.",
      "The old well has been dry and dark for years. Nobody's been down there since the rope rotted away."],
    villager_braidgirl: ["Up on the high roofs you can see the whole town! Mother says not to jump on the awnings. I do anyway.",
      "Can you teach me to use a sling? My brother says girls can't. The LORD made girls' arms too, you know."],
  },
  michal: () => "The LORD is with you, David. Everyone can see it, and that's what frightens my father. Be careful, and keep away from him.",
};
function storyNear() {   // Jonathan or Michal, if David's close enough to talk (after their scenes)
  const S = region.story, d = david; if (!S) return null;
  const room = roomAt(d.x).id;
  if (room === "town") { let best = null; for (const w of S.women) if (w.mode === "stand" && Math.abs(d.x - w.x) < STORY.TALK_REACH && (!best || Math.abs(d.x - w.x) < Math.abs(d.x - best.x))) best = w; return best; }   // (the nearest one)
  if (room !== "halls") return null;
  if (S.jon.mode === "after" && !jonWithDavid() && Math.abs(d.x - S.jon.x) < STORY.TALK_REACH) return S.jon;
  if (S.michal.mode === "idle" && Math.abs(d.x - S.michal.x) < STORY.TALK_REACH) return S.michal;
  return null;
}
const loopFrame = (n, t, ms) => Math.floor(t * 1000 / ms) % n;
const onceFrame = (n, t, ms) => Math.min(n - 1, Math.floor(t * 1000 / ms));
function drawStory(camX) {
  const S = region.story; if (!S) return;
  const gy = GR * T, on = x => x - camX > -300 && x - camX < W + 300;
  const s = S.saul;
  if (s.mode !== "gone" && on(s.x)) {   // Glen's purple Saul, a head taller (SAUL_BIG), facing David (left)
    if (s.mode === "walk") { ctx.save(); ctx.globalAlpha = Math.max(0, 1 - s.t / STORY.SAUL_FADE); drawSprite("saul_walk", frameOf("saul_walk", s.t), s.x - camX, gy, 1, SAUL_BIG); ctx.restore(); }   // (off to the right, the way his walk sheet faces)
    else if (s.mode === "look") { const n = SPR.saul_look_back.frames; drawSprite("saul_look_back", onceFrame(n, s.t, 160), s.x - camX, gy, -1, SAUL_BIG); }
    else drawSprite("saul_look_back", 0, s.x - camX, gy, -1, SAUL_BIG);
  }
  for (const w of S.women) {
    if (w.mode === "off" || !on(w.x)) continue;
    if (w.mode === "run") drawSprite(w.n + "_run", frameOf(w.n + "_run", w.t), w.x - camX, gy, 1);
    else drawSprite(w.n + "_stand", 0, w.x - camX, gy - (w.mode === "sing" ? Math.abs(Math.sin(w.t * 5)) * STORY.BOB : 0), 1);
  }
  const J = S.jon;
  if (on(J.x) && !(jonWithDavid() && (J.mode === "after" || J.mode === "talk") && regionHas("taken", "g_jonathan"))) {   // (his sheets face right; David comes from the left, so they're flipped)
    if (J.mode === "gifts") drawSprite("jonathan_gifts", onceFrame(SPR.jonathan_gifts.frames, J.t, STORY.GIFTS_MS), J.x - camX, gy, -1);
    else if (J.mode === "give") drawSprite("jonathan_gives_david", onceFrame(SPR.jonathan_gives_david.frames, J.t, STORY.GIVE_MS), J.x - camX, gy, -1);
    else if (J.mode === "talk") drawSprite("jonathan_talk", frameOf("jonathan_talk", J.t), J.x - camX, gy, -1);
    else drawSprite("jonathan_idle", frameOf("jonathan_idle", J.t), J.x - camX, gy, -1);
  }
  const M = S.michal;
  if (M.mode !== "away" && on(M.x)) {   // (her sheets face right: toward the harp room, where David comes from)
    const n = M.mode === "talk" ? "michal_talk" : "michal_idle";
    drawSprite(n, frameOf(n, M.t), M.x - camX, gy, david.x < M.x - 20 ? -1 : 1);   // (Glen 11-05: she turns to David)
  }
}
function drawRegionFront(camX) {   // main.js, after David: the railings he walks behind
  if (!REGION_ON) return;
  for (const p of region.props) {
    if (!p.front) continue;
    const k = KIT[p.n], im = kitImg(p.n), w = p.w || k.w, par = p.par || 1;
    const x = Math.round(W / 2 + (p.x + w / 2 - camX - W / 2) * par - w / 2);   // (par > 1: close to the camera, sliding by faster)
    if (!im || x > W || x + w < 0) continue;
    ctx.drawImage(im, x, Math.round(p.y), w, p.h || k.h);   // (p.h with p.w: a piece drawn smaller)
  }
  if (REGION.drawFront) REGION.drawFront(camX);
  drawPaths(camX); drawTalkers(camX);
  const near = region.story && !region.script.length && !(dialog.t > 0) && david.onGround && storyNear();
  if (near) upHint(near.x - camX, GR * T - 175);   // Up: hear them (over the railings: Glen 11-05)
}
function drawRegionOver() {
  if (!REGION_ON) return;
  if (REGION.drawOver) REGION.drawOver(camX);   // (the night, the lamps: ramah.js)
  sxDrawOver();   // (secrets.js: "test your might" at one of Goliath's sword's)
  if (region.fade > 0) { ctx.fillStyle = `rgba(0,0,0,${region.fade})`; ctx.fillRect(0, 0, W, H); }
}

// ---- the crawl (Glen 11-12 and 11-15: "telling David's story for each part of the game so the player who doesn't
//      know is informed"): before each region's first play, a short sermon rising up the screen and away, like Part
//      One's (world1.js W1_CRAWL). Once per save (the "crawl" flag); A skips. Words: SERMONS_DRAFT.md (WEB, checked on
//      ebible.org 11-15, "the LORD" for Yahweh). "#" a heading line; "(" a reference, smaller and paler ----
const CRAWL = { BACK: 2.5, FAST: 3, SPEED: 46, SPACE: 42, TAIL: 4, PX: 32, REF_PX: 22, GOLD: "#ffe08a", REF: "#c9b27a" };
const CRAWLS = {
  gibeah: ["# World 1: Gibeah", "",
    "Years ago, the prophet Samuel anointed", "a shepherd boy named David", "to be the next king of Israel.",
    "But Saul is still the king.", "",
    "David killed the giant Goliath", "with a sling and a stone.", "Now he lives in King Saul's house.",
    "Saul's son Jonathan loves him like a brother,", "and gives him his own robe, sword and bow.", "",
    "When the army comes home, the women sing,", "\u201cSaul has slain his thousands,", "and David his ten thousands.\u201d", "(1 Samuel 18:7)",
    "That song turns the king's heart green.", "\u201cSaul was afraid of David, because the LORD", "was with him, and had departed from Saul.\u201d", "(1 Samuel 18:12)", "",
    "Jealousy is a fire. It starts small,", "and then it burns everything it touches.", "But David will not fight the king.",
    "God chose Saul first, and David will wait", "for God to make things right.", "",
    "So when the spear comes, David does", "the hardest thing a brave man can do:", "he gets out of the way, and trusts the LORD."],
  ramah: ["# World 2: The Window", "",
    "King Saul has thrown his spear at David.", "Now he sends soldiers to David's house", "to kill him in the morning.",
    "David's wife Michal, the king's daughter,", "lets him down through a window in the dark.", "From this night on, David is a man on the run.", "",
    "He runs to old Samuel the prophet at Ramah.", "Three times Saul sends men to take him,", "and each time God's Spirit comes on them,", "and they cannot lay a hand on him.", "",
    "Then David goes to his best friend, Jonathan.", "\u201cThere is but a step between me and death,\u201d", "he tells him.", "(1 Samuel 20:3)",
    "Jonathan will shoot arrows in a field.", "If they fly past the boy, David must flee.", "",
    "The arrows fly past. The two friends weep and part.", "David has lost his home and his place at court,", "but not his God. He sang,",
    "\u201cYou have been my high tower,", "a refuge in the day of my distress.\u201d", "(Psalm 59:16)"],
  nobgath: ["# World 3: Nob and Gath", "",
    "Alone, hungry, and with no sword,", "David comes to the priests at Nob.", "He is afraid, and he doesn't tell them", "the whole truth about why he is alone.", "Even heroes get afraid.",
    "Still Ahimelech the priest gives him the holy bread,", "and the sword of Goliath,", "wrapped in a cloth behind the ephod.", "",
    "Then David runs to Gath, Goliath's own city,", "to hide among his enemies. But they know him:", "\u201cIsn't this David the king of the land?\u201d", "(1 Samuel 21:11)",
    "Trapped, he pretends to be mad,", "scribbling on the doors of the gate,", "and the king of Gath sends him away.", "",
    "David wrote songs about these days.", "\u201cWhen I am afraid, I will put my trust in you.\u201d", "(Psalm 56:3)",
    "\u201cI sought the LORD, and he answered me,", "and delivered me from all my fears.\u201d", "(Psalm 34:4)",
    "Being afraid is not the end of faith.", "It is where faith begins."],
  adullam: ["# World 4: The Cave of Adullam", "",
    "Out of Gath, David runs to a great cave", "in the hills of Judah: the cave of Adullam.", "There, alone in the dark, he prays:",
    "\u201cYou are my refuge,", "my portion in the land of the living.\u201d", "(Psalm 142:5)", "",
    "And God sends him people.", "His brothers and all his father's house", "come down to him there. Then others come:",
    "\u201cEveryone who was in distress, everyone", "who was in debt, and everyone who was discontented", "gathered themselves to him;", "and he became captain over them.\u201d", "(1 Samuel 22:2)",
    "About four hundred men.", "",
    "A king in a cave, with an army of the broken.", "This is how God builds His kingdom:", "not with the strong and the proud,", "but with the ones who come to Him in trouble.",
    "David wrote Psalm 57 \u201cin the cave,\u201d fleeing from Saul:", "\u201cIn the shadow of your wings, I will take refuge,", "until disaster has passed.\u201d", "(Psalm 57:1)"],
  keilah: ["# World 4: Keilah", "",
    "The prophet Gad tells David,", "\u201cDon't stay in the stronghold.\u201d", "So David and his men go out", "into the forest of Hereth.", "(1 Samuel 22:5)",
    "Then news comes: the Philistines are robbing", "the threshing floors of Keilah,", "a little town of Judah.", "",
    "David is a hunted man.", "Saving Keilah could get him caught.", "So before he moves, he asks the LORD.",
    "\u201cGo strike the Philistines, and save Keilah.\u201d", "(1 Samuel 23:2)",
    "His men are afraid, so he asks again.", "\u201cArise, go down to Keilah;", "for I will deliver the Philistines into your hand.\u201d", "(1 Samuel 23:4)", "",
    "David saves the town. But Saul hears where he is,", "and the people David saved would hand him over.", "The LORD tells him the truth in time,", "and David slips away in the night.", "",
    // (Glen 11-24: "for sure mention why the ephod is important ... as part of the crawl that is like the sermon")
    "How does David hear from God?", "When Saul killed the priests of Nob,", "one young priest, Abiathar, escaped",
    "and ran to David.", "“He came down with an ephod in his hand.”", "(1 Samuel 23:6)", "",
    "The ephod was the high priest's linen vest.", "In it were the Urim and Thummim,", "lots God used to answer yes or no.",
    "With the ephod, David could ask God,", "and God would answer.", "",
    "King Saul has a palace and an army,", "but he has lost that.", "The hunted man in the hills has the one thing", "that matters most: the LORD still speaks to him.", "",
    "Ask the LORD first, every time,", "even when the answer is hard to hear."],
  ziph: ["# World 5: Ziph", "",
    "David hides in the wilderness of Ziph,", "in the dry hills and the strongholds.",
    "“Saul sought him every day, but God", "didn't deliver him into his hand.”", "(1 Samuel 23:14)", "",
    "In the woods, his friend Jonathan finds him,", "and “strengthened his hand in God.”",
    "“Don't be afraid,” he says,", "“you will be king over Israel,", "and I will be next to you.”", "(1 Samuel 23:16-17)",
    "It is the last time the two friends meet.", "",
    "Then the people of Ziph go to Saul", "and offer to hand David over.", "Saul comes hunting, and in the wilderness of Maon", "he surrounds David on a mountain.",
    "There is nowhere left to run.", "",
    "“Behold, God is my helper.", "The Lord is the one who sustains my soul.”", "(Psalm 54:4)"],
  engedi: ["# World 5: En-Gedi", "",   // (draft, 11-18: SERMONS_DRAFT.md's World 5)
    "David and his men hide in the strongholds", "of En-Gedi, in the caves above the Salt Sea.", "(1 Samuel 23:29)", "",
    "Six hundred men, and nothing to eat.", "Someone has to go out for food,", "and Saul is coming.", "",
    "“Saul took three thousand chosen men", "out of all Israel, and went to seek David", "and his men on the rocks of the wild goats.”", "(1 Samuel 24:2)", "",
    "And then the king walks into the very cave", "where David is hiding. Alone.", "",
    "David's men whisper: this is the day.", "But David will not lift his hand", "against the LORD's anointed.", "",
    "Mercy is stronger than a sword."],
  w7: ["# World 7: The Hill of Hachilah", "",   // (draft, 11-21: SERMONS_DRAFT.md's World 7)
    "The Ziphites tell Saul where David is hiding", "a second time, and the king comes", "with three thousand men.", "(1 Samuel 26:2)", "",
    "By night, David and Abishai", "creep into Saul's camp.", "",
    "The king lies asleep,", "his spear stuck in the ground at his head.", "David could end it with one blow.", "",
    "“The LORD forbid that I should stretch out", "my hand against the LORD's anointed.”", "(1 Samuel 26:11)", "",
    "He takes only the spear and the jar of water,", "and goes."],
  hebron: ["# World 8: Hebron", "",   // (draft, 11-24: Glen, "crawl + cut scene"; 1 Samuel 31 off-screen, gently)
    "While David was bringing the families of Ziklag home,", "the Philistines fought against Israel", "on Mount Gilboa.", "",
    "“So Saul died with his three sons,", "his armor bearer, and all his men", "that same day together.”", "(1 Samuel 31:6)", "",
    "Jonathan, David's best friend, is gone.", "And Saul, the king who hunted him for years,", "the LORD's anointed, is gone too.", "",
    "Many men would cheer.", "The throne is empty at last.", "David does not cheer. He weeps.", "",
    // (Glen 11-27: Hebron starts in Hebron now: Ziklag's cut scene told here)
    "Three days after the battle,", "a man runs into Ziklag", "with his clothes torn and earth on his head.", "He brings Saul's crown.", "",
    "David tears his clothes.", "He and his men weep and fast until evening,", "and David sings a lament", "for Saul and for Jonathan:", "",
    "“How the mighty have fallen!”", "(2 Samuel 1:19)", "",
    "Before that last battle, Saul asked the LORD,", "but heard nothing.", "“The LORD didn't answer him", "by dreams, by Urim, or by prophets.”", "(1 Samuel 28:6)", "",
    "After all the years of running,", "before he takes a single step,", "David still asks the LORD first,", "with Abiathar the priest and the ephod.", "And the LORD answers.", "",
    "“Shall I go up into any of the cities of Judah?”", "“Go up.”", "“Where shall I go up?”", "“To Hebron.”", "(2 Samuel 2:1)", "",
    "So David goes up to Hebron,", "with his wives and his men,", "every man with his household."],
  jerusalem: ["# World 9: Jerusalem", "",   // (draft, 11-25: Glen, "why won't jerusalem let david in? they don't trust him yet?")
    "David is king over all Israel now.", "", "In the middle of the land, on a high ridge,", "stands a city that has never belonged to Israel:",
    "Jebus, the city of the Jebusites.", "", "Four hundred years before,", "when Joshua brought Israel into the land,", "the Jebusites held on to their fortress.", "",
    "“As for the Jebusites,", "the inhabitants of Jerusalem,", "the children of Judah couldn’t drive them out.”", "(Joshua 15:63)", "",
    "So it isn't that they don't trust David.", "They are not his people,", "and he is not their king.", "They are a nation of their own,", "behind walls no one has ever broken.", "",
    "But the city sits on the border", "between Judah in the south", "and the tribes of the north.", "A city no tribe owns", "could belong to all of them:", "a capital for all Israel.", "",
    "So the new king marches his men to its gate.", "The Jebusites look down and laugh.", "Their walls are so strong, they say,", "even the blind and the lame could keep David out.", "",
    "But under the city runs a secret:", "the watercourse, the shaft", "that brings the spring's water up into the city.", "",
    "The way in is hidden.", "It is found one step at a time."],
  ziklag: ["# World 7: Ziklag", "",   // (draft, 11-23: Glen, "i want the whole story so lets include aphek ... in the crawl and as the cut scene")
    "David is tired of running.", "", "“I will now perish one day by the hand of Saul.", "There is nothing better for me than that I should",
    "escape into the land of the Philistines.”", "(1 Samuel 27:1)", "",
    "So he goes over to the enemy:", "to Achish, the king of Gath, Goliath's own city,", "with six hundred men and all their families.",
    "And Saul stops looking for him.", "Achish gives David a town of his own: Ziklag.", "",
    "For a year and four months, David lives a double life.", "He raids Israel's old enemies in the desert,", "and tells Achish he has been raiding Judah.",
    "Achish believes every word:", "“He has made his people Israel", "utterly to abhor him.", "Therefore he will be my servant forever.”", "(1 Samuel 27:12)", "",
    "Then the Philistines gather their armies", "to fight against Israel, against King Saul.", "Achish says to David,",
    "“Know assuredly that you will go out with me", "in the army, you and your men.”", "(1 Samuel 28:1)", "",
    "The lie has caught up with him.", "Will David march against his own people?", "Against Saul, the LORD's anointed?", "Against his friend Jonathan?", "",
    "The armies gather at Aphek,", "and David and his men march at the back,", "beside the king of Gath.", "",
    "He has walked into a trap", "he cannot get himself out of.", "", "But the LORD can."],
  carmel: ["# World 6: Carmel", "",   // (draft, 11-20: SERMONS_DRAFT.md's World 6)
    "Samuel is dead, and all Israel mourns him.", "David goes down into the wilderness.", "(1 Samuel 25:1)", "",
    "Out in the fields of Carmel, David and his men", "keep a rich man's shepherds safe,", "by night and by day.", "",
    "Now it is shearing time, a feast day,", "and David asks Nabal for a little food.", "",
    "“Who is David?", "Who is the son of Jesse?”", "(1 Samuel 25:10)", "",
    "David is furious.", "“Every man put on his sword!”", "(1 Samuel 25:13)", "",
    "The man who would not strike the king", "is about to strike a fool.", "",
    "But Nabal's wife Abigail is wise.", "", "Even a good man needs someone to stop him."],
};
// (Glen 11-23) a second stop on the same stage (Ziklag, on Hachilah's): REGION.crawlKey() names its crawl, seen once too
// (Glen 12-06) a world's film plays after its crawl, before play (TO_PAINT/FILM_REELS.md): [src, words as preFilm's]
const REGION_FILMS = {
  gibeah: ["../assets/video/film_opening.mp4", [[0.8, 4.4, "Gibeah"], [4.8, 9.2, "", "“Saul has slain his thousands, and David his ten thousands.” (1 Samuel 18:7)"], [11.0, 17.6, "", "“Saul watched David from that day and forward.” (1 Samuel 18:9)"]]],   // (12-06: opens the game: the song, then the harp)
  ramah: ["../assets/video/film_gibeah.mp4", [[1.0, 5.0, "Gibeah, by night"], [7.0, 13.6, "Through the window", "“So Michal let David down through the window. He went away, fled, and escaped.” (1 Samuel 19:12)"]]],   // (World 2, The Window, opens on it)
  nobgath: ["../assets/video/film_nobgath.mp4", [[0.8, 4.6, "Nob, the city of the priests"], [5.0, 9.2, "Goliath's sword", "“The sword of Goliath the Philistine, whom you killed in the valley of Elah, behold, it is here wrapped in a cloth.” (1 Samuel 21:9)"],
    [10.4, 14.4, "Gath"], [14.6, 19.0, "The giant's city", "“David arose, and fled that day for fear of Saul, and went to Achish the king of Gath.” (1 Samuel 21:10)"]]],
  adullam: ["../assets/video/film_adullam.mp4", [[0.8, 4.2, "The cave of Adullam"], [4.8, 9.6, "Four hundred men", "“Everyone who was in distress, everyone who was in debt, and everyone who was discontented gathered themselves to him.” (1 Samuel 22:2)"]]],
  keilah: ["../assets/video/film_keilah.mp4", [[0.8, 4.4, "Keilah"], [4.8, 9.2, "The threshing floors", "“Behold, the Philistines are fighting against Keilah, and are robbing the threshing floors.” (1 Samuel 23:1)"],
    [10.6, 14.4, "Go"], [14.6, 19.0, "Save Keilah", "“Go, and strike the Philistines, and save Keilah.” (1 Samuel 23:2)"]]],
  ziph: ["../assets/video/film_ziph.mp4", [[0.8, 4.4, "The wilderness of Ziph"], [4.8, 9.6, "Hunted", "“Saul sought him every day, but God didn't deliver him into his hand.” (1 Samuel 23:14)"]]],
  engedi: ["../assets/video/film_engedi.mp4", [[0.8, 4.4, "En-Gedi"], [4.8, 9.6, "The strongholds", "“David went up from there, and lived in the strongholds of En Gedi.” (1 Samuel 23:29)"]]],
  carmel: ["../assets/video/film_carmel.mp4", [[0.8, 4.4, "Carmel"], [4.8, 9.6, "Shearing time", "“He had three thousand sheep and a thousand goats; and he was shearing his sheep in Carmel.” (1 Samuel 25:2)"]]],
  w7: ["../assets/video/film_w7.mp4", [[0.8, 4.4, "The hill of Hachilah"], [4.8, 9.6, "Saul's camp, by night", "“Saul lay sleeping within the place of the wagons, with his spear stuck in the ground at his head.” (1 Samuel 26:7)"]]],
  ziklag: ["../assets/video/film_ziklag.mp4", [[0.8, 4.4, "Ziklag"], [4.8, 9.4, "Burned", "“When David and his men came to the city, behold, it was burned with fire.” (1 Samuel 30:3)"],
    [11.0, 18.8, "", "“Then David and the people who were with him lifted up their voice and wept, until they had no more power to weep.” (1 Samuel 30:4)"]]],
  jerusalem: ["../assets/video/film_jerusalem.mp4", [[0.8, 4.4, "Jebus"], [4.8, 9.6, "The stronghold", "“The blind and the lame will keep you out of here.” (2 Samuel 5:6)"]]],
};
// after the crawl: the region's scene of its own (REGION.scenes[key]: a frame function, false when done), then its film;
//  the room's name waits for them
function regionAfterCrawl(key) {
  const held = [toastText, toastTime], back = () => { if (held[1] > 0) { toastText = held[0]; toastTime = held[1]; } }; toastTime = 0;
  const film = () => { const f = REGION_FILMS[key]; if (f && typeof preFilm !== "undefined") preFilm.start({ src: f[0], words: f[1] }, back); else back(); };
  const sc = REGION.scenes && REGION.scenes[key];
  if (sc) { region.cine = sc(); region.cineThen = film; } else film();
}
const regionCrawlStart = (key = REGION.key) => { region.crawl = { t: 0, key, flag: key === REGION.key ? "crawl" : "crawl_" + key }; };
function regionCrawlFrame(dt) {   // regionMapFrame: true while the crawl has the screen
  const C = region.crawl, L = CRAWLS[C.key || REGION.key] || [];
  // (Glen 11-24: "if readers can't read that fast, let me control it by pausing or going back up with the d pad")
  //  Up: back up the page; Down: faster; Left or Right: pause, and go on again. A still skips the rest
  C.age = (C.age || 0) + dt;
  if (typeof music2Crawl === "function") music2Crawl(true);   // (Glen 12-07) a steady harp under it (music2.js)
  if (pressed("left") || pressed("right")) C.paused = !C.paused;
  const up = !!input.now.up, down = !!input.now.down;
  const rate = up ? -CRAWL.BACK : down ? CRAWL.FAST : C.paused ? 0 : 1;
  if (up || down) C.paused = false;
  C.t = Math.max(0, C.t + dt * rate);
  const end = L.length * CRAWL.SPACE / CRAWL.SPEED + CRAWL.TAIL;
  if ((C.t > end && rate > 0) || (C.age > 1.5 && (pressed("a") || pressed("start")))) { region.crawl = null; if (typeof music2Crawl === "function") music2Crawl(false); regionAdd("taken", C.flag || "crawl"); regionAfterCrawl(C.key || REGION.key); return; }
  ctx.fillStyle = `rgba(8,5,2,${Math.min(0.94, 0.75 + C.age * 0.2)})`; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.textAlign = "center";
  const top = H * 0.1;
  L.forEach((l, i) => {
    const y = H + 30 + i * CRAWL.SPACE - C.t * CRAWL.SPEED; if (!l || y > H + 40 || y < top - 20) return;
    const k = Math.max(0.45, Math.min(1, (y - top) / (H - top) * 0.7 + 0.45));   // smaller as it goes up and away
    ctx.globalAlpha = Math.max(0, Math.min(1, (y - top) / 120, (H + 40 - y) / 60));
    const head = l[0] === "#", ref = l[0] === "(", text = head ? l.slice(2) : l;
    ctx.fillStyle = ref ? CRAWL.REF : CRAWL.GOLD;
    ctx.font = `${head ? "bold " : ref ? "italic " : ""}${Math.round((head ? CRAWL.PX * 1.25 : ref ? CRAWL.REF_PX : CRAWL.PX) * k)}px Georgia, serif`;
    ctx.save(); ctx.translate(W / 2, y); ctx.scale(1, 0.92); ctx.fillText(text, 0, 0); ctx.restore();
  });
  ctx.restore();
  if (C.age > 1.5) { const g = ctx.createLinearGradient(0, H - 70, 0, H); g.addColorStop(0, "rgba(8,5,2,0)"); g.addColorStop(0.3, "rgba(8,5,2,0.97)"); ctx.fillStyle = g; ctx.fillRect(0, H - 70, W, 70); }   // (the words go under the hint)
  if (C.age > 1.5 && typeof caption === "function") caption(C.paused ? "Paused.   Left / Right: go on      Up: back      Down: faster      A: skip" : "Up: back      Down: faster      Left / Right: pause      A: skip", 0.6, true);
}

// ---- the map screen (Select): the rooms you've been in, where you are, the seals you've seen, the finds you've
//      seen but not picked up, and the olive presses ----
function regionMapFrame(dt) {   // true while the map (or the card, or the Journal) has the screen
  if (!REGION_ON) return false;
  // (11-15) the crawl, once, before the region's first play (not in the tests' copy, simgame/: a test can start one)
  if (!region.crawlChecked && region.save && !setup.active) { region.crawlChecked = true;
    const ck = (REGION.crawlKey && REGION.crawlKey()) || REGION.key, flag = ck === REGION.key ? "crawl" : "crawl_" + ck;
    if (CRAWLS[ck] && !regionHas("taken", flag) && !/simgame/.test(location.pathname)) regionCrawlStart(ck); }
  if (region.crawl) { regionCrawlFrame(dt); return true; }
  if (region.cine) { if (region.cine(dt)) return true; region.cine = null; const f = region.cineThen; region.cineThen = null; if (f) f(); }
  if (region.jscene) { jsceneFrame(dt); return true; }
  if (!region.mapOpen) {
    if (pressed("select") && !region.trans && david.deadT <= 0) bookOpen(0);
    else return false;
  } else if (region.mapT > 0.15) {
    const back = pressed("select") || pressed("b") || pressed("start") || (region.page === 0 && pressed("a"));
    if (!region.bookLeave && (pressed("left") || pressed("right"))) { region.page = 1 - region.page; region.mapT = 0.15; if (typeof sfxPageTurn === "function") sfxPageTurn(); }
    else if (region.page === 1 && pressed("a") && SONG_ON) songToggle();
    else if (region.page === 1 && pressed("a") && !region.bookLeave && jSpreads().length) { bookClose(); jsceneOpen(false, null, true); return true; }   // (Glen 11-23: flip through them all)
    else if (back) { bookClose(); return true; }
  }
  region.mapT += dt;
  if (region.page === 0 && REGION.area && (pressed("up") || pressed("down"))) { lmap.streets = !lmap.streets; if (typeof sfxPageTurn === "function") sfxPageTurn(); }
  if (region.page === 1) drawCardSpread(); else if (REGION.area && !lmap.streets) drawAreaMap(dt); else drawLevelMap();   // (Part Three's own: levelmap.js)
  return true;
}

// ---- strength (Glen 11-05, DESIGN.md "Growth"): fighting fills a bar; each level hits a little harder and adds a
//      little health. Capped per world (REGION.strCap): farming makes you comfortable, but can't carry you past the story ----
const STR = {
  NEED: [0, 8, 20, 36, 56, 80, 110, 145, 185],   // strength to reach each level (level 1 at 0)
  HP: 2,          // health each level adds (Glen 11-13: was 5)
  DMG: 0.25,      // each level: a stone (or a sword stroke) takes this much more off a Philistine (one is 1)
  // what driving each one off is worth (not the harmless ones: the whip snake, the hedgehog)
  XP: { scorpion: 1, viper: 2, rat: 1, rat2: 1, spider: 1, spiderw: 1, bat2: 1, crow: 1, raven: 1, vulture: 2, eagle: 3, jackal: 2, phil: 4, wolf: 3 },
};
const strXP = () => region.save.str || 0;
const strLevel = (xp = strXP()) => { let l = 1; while (l < STR.NEED.length && xp >= STR.NEED[l]) l++; return Math.min(l, REGION.strCap); };
const strDamage = () => 1 + (strLevel() - 1) * STR.DMG;
function strGain(kind) {
  const n = STR.XP[kind], cap = STR.NEED[REGION.strCap - 1]; if (!n || strXP() >= cap) return;
  const was = strLevel(); region.save.str = Math.min(cap, strXP() + n); regionWrite(); region.strFlash = 1;
  const now = strLevel(); if (now <= was) return;
  david.maxHearts += STR.HP * (now - was); david.hearts = david.maxHearts;
  if (typeof chime === "function") { chime(5); setTimeout(() => chime(8), 140); }
  toast(now >= REGION.strCap ? `Strength ${now}! That's as strong as David gets in ${REGION.name}. More comes in later worlds.`
                             : `Strength ${now}! Your stones${regionSword() ? " and sword" : ""} hit a little harder, and your health is up.`);
}
function strWatch() {   // updateRegion: whatever was driven off this frame (critters and snakes are main.js's and world*.js's)
  if (typeof critters !== "undefined") for (const k of critters) if (k.gone && !k.strTaken) { k.strTaken = true; strGain(k.kind); }
  if (typeof snakes !== "undefined") for (const q of snakes) if (q.gone && !q.strTaken) { q.strTaken = true; strGain(q.kind); }
  for (const b of region.beasts) if (b.dead && !b.strTaken) { b.strTaken = true; strGain(b.kind); }
}

// ---- David's card and the Journal (Glen 11-05, DESIGN.md "Growth"): a spread in the book, Right from the map. The card
//      grows from Truths, story moments and choices, never from fighting. from: [save id, what it was] in this world ----
const CARD = [
  { name: "Trust", verse: "for my soul takes refuge in you.", ref: "Psalm 57:1",
    from: [["g_jonathan", "Jonathan's covenant"], ["g_truth_spears", "A Truth behind the cracked wall"]] },
  { name: "Wisdom", verse: "David behaved himself wisely in all his ways; and the LORD was with him.", ref: "1 Samuel 18:14",
    from: [["g_truth_song", "A Truth up on the rooftops"], ["g_truth_covenant", "A Truth down in the cisterns"], ["g_harp_wall", "Striking where the spears had cracked the wall"]] },
  { name: "Self-control", verse: "The LORD forbid that I should do this thing to my lord, the LORD's anointed.", ref: "1 Samuel 24:6",
    from: [["g_harp_done", "In the harp room, he never threw the spear back"]] },
  { name: "A steadfast heart", verse: "My heart is steadfast, God. My heart is steadfast.", ref: "Psalm 57:7",
    from: [["g_tower_key", "The long climb to the top of the watchtower"], ["g_exit_open", "Gibeah, all the way through"]] },
];
// (12-07, Glen: "I'm the type of player who if I don't get all my stars filled in ... I will go back and find it") each
//  place's own list: its story moments (the way through) and its hidden finds (Truths, lost lambs: secrets.js ids,
//  sx<key>_truth_<room><column>), so filling the card means looking everywhere. CARD_MAP.md maps them all; the test
//  tools/tests/card_all.js checks every one is in the place to be found. Gibeah's is CARD's own (above). Words: drafts
const CARD_BY_KEY = {
  ramah: {
    "Trust": [["r2_window", "Down the rope from Michal's window"], ["r2_truth_naioth", "A Truth at Naioth"]],
    "Wisdom": [["r2_truth_house", "A Truth in Michal's house"], ["r2_truth_roof", "A Truth on the rooftops"], ["r2_truth_shaft", "A Truth down the well at Secu"]],
    "Self-control": [["r2_arrows", "Going when Jonathan's arrows said go"]],
    "A steadfast heart": [["r2_samuel", "All the way to Samuel at Ramah"], ["g_exit_open", "The Window, all the way through"]] },
  nobgath: {
    "Trust": [["r3_bread", "The holy bread at Nob"], ["r3_truth_tribes", "A Truth among the tribes' stones"]],
    "Wisdom": [["r3_mad", "Getting out of Gath alive"], ["r3_truth_streets", "A Truth in the streets of Gath"], ["r3_truth_court", "A Truth in the king's court"]],
    "Self-control": [["r3_truth_crack", "A Truth behind the cracked wall"], ["r3_truth_goliath", "A Truth in Goliath's old yard"]],
    "A steadfast heart": [["r3_sword", "Goliath's sword, wrapped behind the ephod"], ["r3_truth_tree", "A Truth up the tree"], ["g_exit_open", "Nob and Gath, all the way through"]] },
  adullam: {
    "Trust": [["r4_lamp", "The lamp: a light for his path"], ["r4_truth_flooded", "A Truth in the flooded cave"]],
    "Wisdom": [["r4_truth_nook", "A Truth in a hidden nook"], ["r4_stone_fallen", "The stone of remembrance"]],
    "Self-control": [],
    "A steadfast heart": [["r4_truth_wellhigh", "The climb up the well, to the cave at its top"], ["r4_truth_climbhigh", "The Long Climb, to the cave at its top"],
      ["r4_truth_roosthigh", "The climb up the Roost, to the cave at its top"], ["g_exit_open", "The cave of Adullam, all the way through"]] },
  keilah: {
    "Trust": [["k4_ask1", "Asking the LORD before saving Keilah"], ["k4_asked", "Asking again when his men were afraid"]],
    "Wisdom": [["k4_truth_floors", "A Truth on the threshing floors"], ["k4_ephod", "Asking with the ephod: will Saul come?"]],
    "Self-control": [["k4_escaped", "Leaving Keilah rather than fight Saul there"]],
    "A steadfast heart": [["k4_floors", "The threshing floors saved"], ["g_exit_open", "Keilah, all the way through"]] },
  ziph: {
    "Trust": [["z5_jonathan", "Jonathan in the wood: strengthened in God"], ["z5_rescued", "Saved when Saul turned back"]],
    "Wisdom": [["z5_truth_horesh", "A Truth in the wood of Horesh"], ["z5_truth_maon", "A Truth in the wilderness of Maon"], ["z5_truth_wadi", "A Truth in the wadi"]],
    "Self-control": [["z5_truth_thicket", "A Truth in the thicket"]],
    "A steadfast heart": [["sxziph_truth_hills118", "Calling down the lost lamb with the harp"], ["g_exit_open", "Ziph, all the way through"]] },
  engedi: {
    "Trust": [["g5_called", "Calling after Saul: the LORD judge between us"], ["sxengedi_truth_pens13", "The lost lamb in the thicket"]],
    "Wisdom": [["g5_truth_falls", "A Truth by the falls"]],
    "Self-control": [["g5_cut", "Only the corner of Saul's robe"], ["sxengedi_truth_camp45", "A Truth under the loose stones in the camp"]],
    "A steadfast heart": [["g_exit_open", "En-Gedi, all the way through"]] },
  carmel: {
    "Trust": [["c6_end", "Leaving it to the LORD: Nabal's end"]],
    "Wisdom": [["sxcarmel_truth_camp10", "A Truth in the camp"]],
    "Self-control": [["c6_meeting", "Listening to Abigail, and turning back"], ["sxcarmel_truth_valley53", "A Truth past the thorns in the valley"]],
    "A steadfast heart": [["c6_night", "A wall to Nabal's shepherds, night and day"], ["g_exit_open", "Carmel, all the way through"]] },
  w7: {
    "Trust": [["z7_stones", "Strengthened in the LORD, when they spoke of stoning him"], ["sxw7_truth_ziklag67", "A Truth under the loose stones of Ziklag"]],
    "Wisdom": [["z7_pursue", "Asking the LORD: pursue?"], ["z7_egypt", "Kindness to the Egyptian in the field"]],
    "Self-control": [["h7_taken", "Only the spear and the jar, not the king"], ["sxw7_truth_fire20", "A Truth by the fire"]],
    "A steadfast heart": [["sxw7_truth_besor56", "The lost lamb by the brook Besor"], ["sxw7_truth_camp113", "A Truth in the camp: share alike"], ["z7_won", "All of it brought back"]] },
  hebron: {
    "Trust": [["hb_ask", "Asking the LORD: shall I go up?"], ["sxhebron_truth_hebron81", "A Truth under the loose stones of Hebron"]],
    "Wisdom": [["sxhebron_truth_feast100", "A Truth at the feast"]],
    "Self-control": [["hb_lament", "Mourning Saul and Jonathan"], ["hb_grave", "Weeping at Abner's grave"]],
    "A steadfast heart": [["hb_judah", "Anointed king over Judah"], ["g_exit_open", "Hebron, all the way through"]] },
  jerusalem: {
    "Trust": [["jr_leap", "Stepping out onto a bridge he couldn't see"], ["jr_ask1", "Asking the LORD before he went up"], ["sxjerusalem_truth_gorge71", "A Truth under the loose stones of the gorge"]],
    "Wisdom": [["jr_course", "Finding another way in: the watercourse"], ["jr_ask2", "Asking again, though going up had worked before"]],
    "Self-control": [["jr_marched", "Waiting under the mulberry trees till the LORD went first"], ["sxjerusalem_truth_grove7", "A Truth among the mulberry trees"]],
    "A steadfast heart": [["jr_end", "Up the watercourse and through the stronghold's gate"], ["jr_rephaim", "The last battle, fought the LORD's way"], ["sxjerusalem_truth_citadel5", "A Truth at the stronghold's gate"]] },
};
if (!REGION.card && CARD_BY_KEY[REGION.key]) REGION.card = CARD_BY_KEY[REGION.key];
// (Glen 12-07: "His journal is filling out the psalms used in his real life ... our main song is psalm 57") the psalms
//  the Bible's own headings put at these very days, on each place's song page under Glen's song. Psalm 57 itself, the
//  song, is "when he fled from Saul, in the cave": Adullam, En-Gedi. (WEB headings, shortened; none for Gibeah, Carmel)
const WROTE_BY_KEY = {
  ramah: "David wrote Psalm 59 when Saul sent men to watch his house, to kill him (1 Samuel 19:11).",
  nobgath: "David wrote Psalm 56 when the Philistines seized him in Gath, and Psalm 34 when he pretended to be insane before the king (1 Samuel 21).",
  adullam: "David wrote Psalm 142 and Psalm 57, this song, in the cave (1 Samuel 22:1).",
  keilah: "David wrote Psalm 52 when Doeg the Edomite told Saul, and the priests of Nob were killed (1 Samuel 22:9-19).",
  ziph: "David wrote Psalm 54 when the Ziphites told Saul, “Isn't David hiding himself among us?” (1 Samuel 23:19), and Psalm 63 in the wilderness of Judah.",
  engedi: "David wrote Psalm 57, this song, when he fled from Saul in the cave (1 Samuel 24:3).",
  w7: "Psalm 54 is the Ziphites' psalm: they told Saul where David hid (1 Samuel 23:19), and here they told him again (26:1).",
  hebron: "David sang the Song of the Bow for Saul and Jonathan, “How the mighty have fallen!” (2 Samuel 1:17-27).",
  jerusalem: "David wrote Psalm 18 on the day the LORD delivered him from all his enemies, and from Saul (2 Samuel 22:1).",
};
const SONG_TITLE = REGION.song ? REGION.song.title : "My Heart Is Steadfast", SONG_REF = REGION.song ? REGION.song.ref : "Psalm 57";
// the Journal page: Glen's song (SONG_PSALM57.md, Verse 1 for Gibeah, his words exactly). David writes two lines after
// each of the story's moments (STORY_STEPS); all of it once he's through the gate
const JOURNAL_VERSE = REGION.verse || ["Be merciful to me, O God", "Be merciful to me", "My soul takes refuge in You", "My shelter, Lord, are Your wings",
  "Until the storm has passed away", "Until the danger disappears", "Beneath the shadow of Your wings", "I will find refuge here"];
const STORY_STEPS = REGION.steps || ["g_song", "g_jonathan", "g_harp_done", "g_michal"];
// (Glen 11-06, draft words) the gate out, before the story's done: what's still waiting (the first one missed)
const GATE_NOT_YET = {
  g_song: "Not yet. The army is coming home, and the whole town is going out to meet it.",
  g_jonathan: "Not yet. Jonathan is waiting for me in the palace halls.",
  g_harp_done: "Not yet. The king's spirit is troubled again. He has sent for me to play the harp.",
  g_michal: "Not yet. Michal asked to see me in the palace halls.",
};
let CARD_SONG = null;
// (Glen 11-06) like his first game: David's song isn't played until the very end of the game. The Journal pages (the gate's
// last one too) have only the journal harp while he writes. SONG_ON: true brings back "A: play the song" on the card
const SONG_ON = false;
const CARD_FACE = Object.assign(new Image(), { src: "../assets/items/david_portrait.png?v=" + (window.BUILD || 0) });   // (Glen 11-05: his portrait, cut from green)   // Glen's whole song, played from the Journal page (A)
function bookOpen(page, leave = false) {
  region.mapOpen = true; region.mapT = 0; region.page = page; region.bookLeave = leave;
  if (leave && SONG_ON && !(CARD_SONG && !CARD_SONG.paused)) songToggle(true);
}
function bookClose() {
  region.mapOpen = false;
  if (CARD_SONG && !CARD_SONG.paused) CARD_SONG.pause();   // (the stage's music picks up again by itself: updateMusic)
  if (typeof journalMusic !== "undefined" && !journalMusic.paused) journalMusic.pause();   // (the gate's page: the harp carried on into the card)
  if (region.bookLeave) { region.bookLeave = false; region.trans = { t: 0, leave: true }; }
}
function songToggle(on = !(CARD_SONG && !CARD_SONG.paused)) {
  if (!CARD_SONG) { CARD_SONG = new Audio(`../assets/audio/my_heart_is_steadfast_full.mp3?v=${window.BUILD || 0}`); CARD_SONG._music = true; }
  if (!on) { CARD_SONG.pause(); return; }
  hushStage();
  if (CARD_SONG.ended) CARD_SONG.currentTime = 0;
  CARD_SONG.volume = 0.9; CARD_SONG.play().catch(() => {});
}
// ---- the Journal scene (Glen 11-06): over David's shoulder, the book open in his hands (assets/journal/david_journal_ots.png,
//      cut from his green-screen picture). After each story moment he writes: on the left page what he learned and what
//      he's found, on the right two more lines of Glen's song. At the gate, all of it, with the song playing ----
const JSCENE = {
  K: 1632,                      // the picture's width as drawn (it's saved at this size), and where it sits on screen
  AT: [-357, -255],
  // the pages' writing areas on the picture (px): top-left, top-right (along a line of writing), bottom-right, bottom-left
  LEFT:  [[797, 351], [1030, 436], [893, 852], [627, 746]],
  RIGHT: [[1107, 446], [1352, 446], [1236, 829], [937, 848]],
  PAGE: { left: [300, 520], right: [345, 610] },   // each page laid out flat at this size, then bent onto the picture
  CHAR: 0.035, GAP: 0.35, FADE: 0.45, RES: 2,
  INK: "rgba(40,24,12,0.92)", INK_REF: "rgba(92,62,36,0.85)",
  TITLE_INK: "rgba(120,62,8,0.95)", TITLE_WAIT: 1.2, GLOW: 0.32,   // (the gate: the song's title in deep gold, after a breath, and a warm light on the page)
  // (draft words, for Glen to change) what David writes after each story moment (STORY_STEPS, in order), and at the gate
  ENTRIES: REGION.entries || [
    ["The women sang about me, and the king grew angry. The glory belongs to the LORD, not to me.", "1 Samuel 18:7–9"],
    ["Jonathan gave me his robe, his sword, his bow and his sash. He loves me as his own soul.", "1 Samuel 18:1–4"],
    ["I played for the king, and he threw his spear at me twice. I did not throw it back. The LORD kept me safe.", "1 Samuel 18:10–11"],
    ["Michal loves me. Saul is afraid of me, because he sees that the LORD is with me.", "1 Samuel 18:28–29"],
  ],
  END: REGION.end || ["Tonight I leave Gibeah. Wherever I go, the LORD my God is with me.", "Joshua 1:9"],
};
const JS_IMG = Object.assign(new Image(), { src: "../assets/journal/david_journal_ots.png?v=" + (window.BUILD || 0) });
const storyDone = () => STORY_STEPS.filter(id => regionHas("taken", id)).length;
// (Glen 11-06) what he's found, kept at the bottom of the left page the whole time: a line for each kind once he's found
// the first one, more added as he finds them (written in the next time he writes); "of N" only on the gate's last page.
// JFIRST: the kinds whose first one sits him down to write straight away
const JFOUND = [["truth", "Truths"], ["stone", "Stones of remembrance"], ["pomegranate", "Pomegranates"], ["oil", "Oil jars"]], JFIRST = ["truth"];   // (Glen 11-11: not the stones)
const jFound = k => region.relics.filter(f => f.kind === k && regionHas("taken", f.id)).length;
const jAll = k => region.relics.filter(f => f.kind === k).length;
// (Glen 11-11: "too much") as in Part One, the Journal opens by itself only at the end of the region (jsceneOpen(true));
// along the way it's there when you want it (Select: the map, then David's card and the Journal). true: the old way,
// a page after every story moment and the first truth
const JOURNAL_MIDWAY = false;
function journalWatch() {   // updateRegion: a story moment just finished? he sits down and writes
  if (!JOURNAL_MIDWAY) return;
  const d = david;
  if (region.jscene || region.mapOpen || region.script.length || region.wait > 0 || region.trans || region.climb || (dialog && dialog.t > 0) || !d.onGround || d.deadT > 0) return;
  const jW = region.save.jW || {}, first = (region.save.jAt || 0) < 9 && JFIRST.some(k => jFound(k) > 0 && !jW[k]);   // (jAt 9: the tests, no Journal)
  if (storyDone() > (region.save.jAt || 0) || first) jsceneOpen(false);
}
// (Glen 11-23: "after each room or two, david can write in his journal and just build on that until the end for his last
// entry. then the user can flip through them all") a stop told over many rooms writes as it goes: REGION.spreads, each
// { id, when (the story moment that sits him down), title, entry: [text, ref], psalm: { ref, text } }, the last one final
// (his last page: the entry, a line of a psalm, what he's found, and the whole song). Left / Right turns through them all
const jSpreads = () => (REGION.spreads || []).filter(s => regionHas("taken", s.when));
function jsceneOpen(final, sp = null, browse = false) {
  const prev = region.save.jAt || 0, n = storyDone();
  region.save.jAt = Math.max(prev, n); regionWrite();
  const snap = document.createElement("canvas"); snap.width = W; snap.height = H; snap.getContext("2d").drawImage(ctx.canvas, 0, 0);   // the game behind, blurred
  const own = !sp && !browse;   // (the region's own page is the one being written)
  region.jscene = { t: 0, prev: own ? (final ? Math.min(prev, n) : prev) : n, n, final, wasFinal: own ? final && regionHas("taken", "g_jfinal") : true, snap, out: 0, jW: Object.assign({}, region.save.jW || {}) };
  const J = region.jscene;
  J.ownFinal = regionHas("taken", "g_jfinal");
  if (!own) J.jW = Object.fromEntries(JFOUND.map(([k]) => [k, jFound(k)]));
  region.save.jW = Object.fromEntries(JFOUND.map(([k]) => [k, jFound(k)])); regionWrite();   // (what's written now: next time only what's new is)
  if (final && own) regionAdd("taken", "g_jfinal");
  const A = REGION.aside; if (A && regionHas("taken", A.when)) { J.aside = A.text; J.asideNew = own && !region.save.jAside; region.save.jAside = true; regionWrite(); }
  // the pages: the region's own, then each one he's written since
  J.pages = REGION.ownPage === false && jSpreads().length ? jSpreads() : [null, ...jSpreads()];   // (ownPage false: Hebron, pages only)
  const was = region.save.jSp || [];
  J.view = sp ? Math.max(0, J.pages.findIndex(p => p && p.id === sp)) : browse ? J.pages.length - 1 : 0;
  J.writing = browse || (sp && was.includes(sp)) ? -1 : J.view;   // (a page already written isn't written again)
  if (sp && !was.includes(sp)) { region.save.jSp = [...was, sp]; regionWrite(); }
  hushStage();
  if (final && SONG_ON) songToggle(true);
  else if (CARD_SONG && !CARD_SONG.paused) {}   // (the end of the game: his song, already playing under the ark's films, carries on)
  else if (typeof journalMusic !== "undefined") { journalMusic.currentTime = 0; journalMusic.volume = typeof JTUNE !== "undefined" ? JTUNE.MUSIC_VOLUME : 0.5; journalMusic.play().catch(() => {}); }
  jsceneLayout(J);
}
const regionHushed = () => REGION_ON && (!!region.crawl || !!region.jscene || region.mapOpen || (typeof CARD_SONG !== "undefined" && CARD_SONG && !CARD_SONG.paused));   // main.js updateMusic: the stage's music stays out   // (Glen 11-09: and the map and card pages are silent too, birds and all)
function hushStage() {   // the stage's music stops (updateMusic brings it back afterward)
  if (typeof hushLoops === "function") hushLoops();
  for (const a of [typeof dayMusic !== "undefined" && dayMusic, typeof nightMusic !== "undefined" && nightMusic, typeof caveMusic !== "undefined" && caveMusic,
                   typeof stageTheme !== "undefined" && stageTheme, typeof bossMusic !== "undefined" && bossMusic]) if (a && !a.paused) a.pause();
}
const jsFont = (px, ref) => typeof caveatReady !== "undefined" && caveatReady ? `${px}px Caveat, Georgia, serif` : `italic ${Math.round(px * 0.72)}px Georgia, serif`;
function jsceneLayout(J) {   // the words on each flat page: { text, x, y, px, color, center, isNew }, and when each new one is written
  const page = J.pages ? J.pages[J.view] : null, still = J.pages && J.writing !== J.view;   // (still: turned to, as it stands)
  if (page) jsSpreadLayout(J, page);
  else if (still) { const B = Object.assign({}, J, { prev: J.n, final: J.ownFinal, wasFinal: true, asideNew: false }); jsOwnLayout(B); J.left = B.left; J.right = B.right; }
  else jsOwnLayout(J);
  let t = 0.8;   // the writing: the new words, one after another (left page first)
  J.titleAt = 0;
  const all = [...J.left, ...J.right], order = [...all.filter(it => !it.last), ...all.filter(it => it.last)];
  for (const it of order) {
    if (!it.isNew || still) { it.at = -1; continue; }
    if (it.title) { t += JSCENE.TITLE_WAIT; J.titleAt = t; }   // (the breath before it)
    it.at = t; it.dur = it.text.length * JSCENE.CHAR * (it.title ? 2.2 : 1); t += it.dur + JSCENE.GAP * 0.3;
  }
  J.done = still ? 0 : t;
  J.flat = { left: document.createElement("canvas"), right: document.createElement("canvas") };
  for (const side of ["left", "right"]) { const [w, h] = JSCENE.PAGE[side]; J.flat[side].width = w * JSCENE.RES; J.flat[side].height = h * JSCENE.RES; }
}
const jsWrapper = () => { const m = document.createElement("canvas").getContext("2d");
  return (t, px, w) => { m.font = jsFont(px); const out = []; let line = ""; for (const word of t.split(" ")) { const nn = line ? line + " " + word : word; if (line && m.measureText(nn).width > w) { out.push(line); line = word; } else line = nn; } if (line) out.push(line); return out; }; };
const jsFit = (side, build) => { for (let k = 1; k > 0.55; k -= 0.06) { const r = build(k); if (r.bottom <= JSCENE.PAGE[side][1] - 8) return r.items; } return build(0.55).items; };
function jsSpreadLayout(J, P) {   // one of the pages he writes as he goes (REGION.spreads)
  const wrap = jsWrapper(), [LW] = JSCENE.PAGE.left, [RW_] = JSCENE.PAGE.right;
  J.left = jsFit("left", k => {
    const items = []; let y = 40 * k;
    items.push({ text: P.title, x: LW / 2, y, px: 34 * k, center: true, isNew: true });
    y += 16 * k;
    const [text, ref] = P.entry;
    for (const l of wrap(text, 23 * k, LW - 24)) { y += 25 * k; items.push({ text: l, x: 12, y, px: 23 * k, isNew: true }); }
    y += 19 * k; items.push({ text: "— " + ref, x: 30, y, px: 17 * k, color: JSCENE.INK_REF, isNew: true });
    if (P.final && P.psalm) {   // (his last page: a line of a psalm under it)
      y += 16 * k;
      for (const l of wrap("“" + P.psalm.text + "”", 21 * k, LW - 40)) { y += 23 * k; items.push({ text: l, x: 22, y, px: 21 * k, isNew: true }); }
      y += 18 * k; items.push({ text: "— " + P.psalm.ref, x: 34, y, px: 17 * k, color: JSCENE.INK_REF, isNew: true });
    }
    y += 8 * k;
    if (P.final) {   // then what he's found, all of it ("of N")
      const list = [];
      for (const [kind, name] of JFOUND) { const n = jFound(kind); if (n) list.push(`${name}: ${n} of ${jAll(kind)}`); }
      if (list.length) {
        const lines = []; for (const t of list) lines.push(...wrap(t, 18 * k, LW - 24));
        const H_ = JSCENE.PAGE.left[1], top = H_ - 12 - lines.length * 20 * k - 24 * k;
        if (top < y + 12 * k) y = H_ + 100;   // (no room: fit() tries smaller)
        else { let ly = top; items.push({ text: `Found in ${REGION.name}:`, x: 12, y: ly, px: 19 * k, isNew: true });
          for (const l of lines) { ly += 20 * k; items.push({ text: l, x: 20, y: ly, px: 18 * k, color: JSCENE.INK_REF, isNew: true }); } y = ly; }
      }
    }
    return { items, bottom: y };
  });
  J.right = jsFit("right", k => {
    const items = []; let y;
    if (P.final) {   // (the last page: Glen's song, all of it)
      y = 70 * k;
      items.push({ text: SONG_TITLE, x: RW_ / 2, y: 40 * k, px: 40 * k, center: true, color: JSCENE.TITLE_INK, isNew: true, last: true });
      items.push({ text: SONG_REF, x: RW_ / 2, y: 64 * k, px: 21 * k, center: true, color: JSCENE.INK_REF, isNew: true, last: true });
      for (let i = 0; i < JOURNAL_VERSE.length; i++) {
        const ind = i % 2 ? 16 : 0;
        wrap(JOURNAL_VERSE[i], 27 * k, RW_ - 24 - ind).forEach((l, j) => { y += 29 * k; items.push({ text: l, x: 8 + ind + (j ? 18 : 0), y, px: 27 * k, isNew: true, last: true }); });
        if (i === 3) y += 14 * k;
      }
      return { items, bottom: y };
    }
    y = 40 * k;   // a psalm for what he's living through
    items.push({ text: P.psalm.ref, x: RW_ / 2, y, px: 30 * k, center: true, color: JSCENE.TITLE_INK, isNew: true, last: true });
    y += 12 * k;
    for (const para of [].concat(P.psalm.text)) {
      for (const l of wrap(para, 25 * k, RW_ - 28)) { y += 28 * k; items.push({ text: l, x: 12, y, px: 25 * k, isNew: true, last: true }); }
      y += 12 * k;
    }
    return { items, bottom: y };
  });
}
function jsOwnLayout(J) {   // the region's own page (as it always was)
  const m = document.createElement("canvas").getContext("2d");
  const fit = (side, build) => { for (let k = 1; k > 0.55; k -= 0.06) { const r = build(k); if (r.bottom <= JSCENE.PAGE[side][1] - 8) return r.items; } return build(0.55).items; };
  const wrap = (t, px, w) => { m.font = jsFont(px); const out = []; let line = ""; for (const word of t.split(" ")) { const nn = line ? line + " " + word : word; if (line && m.measureText(nn).width > w) { out.push(line); line = word; } else line = nn; } if (line) out.push(line); return out; };
  // the left page: Gibeah, an entry per story moment (and the gate), then what he's found
  const [LW] = JSCENE.PAGE.left;
  J.left = fit("left", k => {
    const items = []; let y = 40 * k;
    items.push({ text: REGION.name, x: LW / 2, y, px: 34 * k, center: true, isNew: J.prev === 0 && J.n > 0 });
    y += 16 * k;
    const ents = JSCENE.ENTRIES.slice(0, J.n).map((e, i) => [e, i >= J.prev]);
    if (J.final) ents.push([JSCENE.END, !J.wasFinal]);
    for (const [[text, ref], isNew] of ents) {
      for (const l of wrap(text, 23 * k, LW - 24)) { y += 25 * k; items.push({ text: l, x: 12, y, px: 23 * k, isNew }); }
      y += 19 * k; items.push({ text: "— " + ref, x: 30, y, px: 17 * k, color: JSCENE.INK_REF, isNew });
      y += 8 * k;
    }
    // (Glen 11-16) a line in the margin, not an entry (REGION.aside: Ziph's stranger): smaller, in the paler ink
    if (J.aside) { y += 6 * k; for (const l of wrap(J.aside, 19 * k, LW - 44)) { y += 21 * k; items.push({ text: l, x: 28, y, px: 19 * k, color: JSCENE.INK_REF, isNew: J.asideNew }); } y += 6 * k; }
    // what he's found: at the bottom of the page, a line for each kind found so far (new ones, or new counts, written now)
    const list = [];
    for (const [kind, name] of JFOUND) {
      const n = jFound(kind); if (!n) continue;
      let t = J.final ? `${name}: ${n} of ${jAll(kind)}` : `${name}: ${n}`;
      if (kind === "truth") { const refs = region.relics.filter(f => f.kind === "truth" && regionHas("taken", f.id)).map(f => (f.text.match(/\(([^()]+)\)\s*$/) || [])[1]).filter(Boolean); if (refs.length) t += ` (${refs.join("; ")})`; }
      list.push([t, J.final ? !J.wasFinal : n !== (J.jW[kind] || 0)]);
    }
    if (list.length) {
      const lines = []; for (const [t, isNew] of list) for (const l of wrap(t, 18 * k, LW - 24)) lines.push([l, isNew]);
      const H_ = JSCENE.PAGE.left[1], top = H_ - 12 - lines.length * 20 * k - 24 * k;
      if (top < y + 12 * k) y = H_ + 100;   // (no room: fit() tries smaller)
      else {
        let ly = top;
        items.push({ text: `Found in ${REGION.name}:`, x: 12, y: ly, px: 19 * k, isNew: !Object.values(J.jW).some(Boolean) });
        for (const [l, isNew] of lines) { ly += 20 * k; items.push({ text: l, x: 20, y: ly, px: 18 * k, color: JSCENE.INK_REF, isNew }); }
        y = ly;
      }
    }
    return { items, bottom: y };
  });
  // the right page: Glen's song, two lines a story moment, all of it at the gate
  const [RW_] = JSCENE.PAGE.right, lines = (J.final ? JOURNAL_VERSE.length : Math.min(JOURNAL_VERSE.length, J.n * 2)), was = J.final && J.wasFinal ? lines : Math.min(JOURNAL_VERSE.length, J.prev * 2);
  // (Glen 11-06) only the words until the gate; there, once every line is down, a breath, and then the title, big, last
  J.right = fit("right", k => {
    const titled = J.final || REGION.key !== "gibeah", newTitle = J.final && !J.wasFinal && REGION.key === "gibeah";   // (after Gibeah the song has its title: written there, at the end)
    const items = []; let y = titled ? 70 * k : 4 * k;
    if (titled) {
      items.push({ text: SONG_TITLE, x: RW_ / 2, y: 40 * k, px: 40 * k, center: true, color: JSCENE.TITLE_INK, isNew: newTitle, last: true, title: newTitle });
      items.push({ text: SONG_REF, x: RW_ / 2, y: 64 * k, px: 21 * k, center: true, color: JSCENE.INK_REF, isNew: newTitle, last: true });
    }
    for (let i = 0; i < lines; i++) {
      const ind = i % 2 ? 16 : 0;
      wrap(JOURNAL_VERSE[i], 27 * k, RW_ - 24 - ind).forEach((l, j) => { y += 29 * k; items.push({ text: l, x: 8 + ind + (j ? 18 : 0), y, px: 27 * k, isNew: i >= was }); });
      if (i === 3) y += 14 * k;
    }
    return { items, bottom: y };
  });
}
function jsceneFrame(dt) {
  const J = region.jscene; J.t += dt;
  const skip = pressed("a") || pressed("b") || pressed("select") || pressed("start");
  if (!J.out && skip && J.t > 0.5) { if (J.t < J.done) J.t = J.done; else J.out = 0.001; }
  if (!J.out && J.pages && J.pages.length > 1 && J.t >= J.done && J.t > 0.5 && (pressed("left") || pressed("right"))) {   // (Glen 11-23) turn the page
    const v = Math.max(0, Math.min(J.pages.length - 1, J.view + (pressed("left") ? -1 : 1)));
    if (v !== J.view) { J.view = v; jsceneLayout(J); J.t = Math.max(J.t, 0.6); if (typeof sfxPageTurn === "function") sfxPageTurn(); }
  }
  if (!J.out) for (const it of [...J.left, ...J.right]) if (it.at >= 0 && !it.pen && J.t >= it.at) {
    it.pen = true; if (typeof penScratch === "function") penScratch(Math.min(1.2, it.dur), 0.8);
    if (it.title && typeof chime === "function") { chime(4); setTimeout(() => chime(7), 220); setTimeout(() => chime(11), 480); }   // (this is it)
  }
  if (J.out) {
    J.out += dt;
    if (J.out >= JSCENE.FADE) {
      region.jscene = null;
      if (!J.final && typeof journalMusic !== "undefined" && !journalMusic.paused) journalMusic.pause();   // (the gate's: on under the card)
      if (J.final) bookOpen(1, true);   // then the card, the song still playing; B: on to the road
      return;
    }
  }
  drawJscene(J);
}
function drawJscene(J) {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H);
  ctx.filter = "blur(10px) brightness(0.55)"; ctx.drawImage(J.snap, -20, -20, W + 40, H + 40); ctx.filter = "none";   // the stage behind, out of focus
  const [ax, ay] = JSCENE.AT, sc = JS_IMG.naturalWidth ? JSCENE.K / JS_IMG.naturalWidth : 1;
  if (JS_IMG.complete && JS_IMG.naturalWidth) ctx.drawImage(JS_IMG, ax, ay, JS_IMG.naturalWidth * sc, JS_IMG.naturalHeight * sc);
  for (const side of ["left", "right"]) {
    const c = J.flat[side], g = c.getContext("2d"), R = JSCENE.RES;
    g.setTransform(R, 0, 0, R, 0, 0); g.clearRect(0, 0, c.width, c.height); g.textBaseline = "alphabetic";
    for (const it of J[side]) {
      let text = it.text;
      if (it.at >= 0) { if (J.t < it.at) continue; text = text.slice(0, Math.ceil((J.t - it.at) / (JSCENE.CHAR * (it.title ? 2.2 : 1)))); }
      g.font = jsFont(it.px); g.fillStyle = it.color || JSCENE.INK; g.textAlign = it.center ? "center" : "left";
      g.fillText(text, it.x, it.y);
    }
    const q = JSCENE[side === "left" ? "LEFT" : "RIGHT"].map(([x, y]) => [x + ax, y + ay]);
    ctx.globalCompositeOperation = "multiply"; drawQuad(c, q, 8); ctx.globalCompositeOperation = "source-over";   // (multiply: the ink takes the page's light and shade)
  }
  if (J.titleAt && J.t >= J.titleAt) {   // the gate: a warm light comes up over the song as its title is written
    const k = Math.min(1, (J.t - J.titleAt) / 1.2), pulse = 0.85 + 0.15 * Math.sin((J.t - J.titleAt) * 2.4);
    const q = JSCENE.RIGHT, cx = (q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4 + ax, cy = (q[0][1] + q[1][1]) / 2 + ay + 40;
    ctx.globalCompositeOperation = "lighter";
    const gl = ctx.createRadialGradient(cx, cy, 10, cx, cy, 330); gl.addColorStop(0, `rgba(255,200,110,${JSCENE.GLOW * k * pulse})`); gl.addColorStop(1, "rgba(255,170,60,0)");
    ctx.fillStyle = gl; ctx.fillRect(cx - 340, cy - 340, 680, 680); ctx.globalCompositeOperation = "source-over";
  }
  // the hint, and the fades
  const fin = J.t >= J.done;
  ctx.textAlign = "center"; ctx.font = "17px Georgia, serif"; ctx.fillStyle = "rgba(255,240,215,0.8)";
  const turn = fin && J.pages && J.pages.length > 1 ? `Left / Right: turn the page (${J.view + 1} of ${J.pages.length})      ` : "";
  ctx.fillText(fin ? turn + (J.final ? `A: on to ${REGION.cardName || "David"}'s card` : "A: back to the game") : "A: finish writing", W / 2, H - 16);
  const a = Math.max(J.t < JSCENE.FADE ? 1 - J.t / JSCENE.FADE : 0, J.out ? J.out / JSCENE.FADE : 0);
  if (a > 0) { ctx.fillStyle = `rgba(0,0,0,${a})`; ctx.fillRect(0, 0, W, H); }
  ctx.restore();
}
function drawQuad(img, q, N) {   // img stretched onto a four-cornered shape (TL, TR, BR, BL), a grid of small triangles
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const P = (u, v) => lerp(lerp(q[0], q[1], u), lerp(q[3], q[2], u), v);
  const w = img.width, h = img.height;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const u0 = i / N, u1 = (i + 1) / N, v0 = j / N, v1 = (j + 1) / N;
    const a = P(u0, v0), b = P(u1, v0), c = P(u1, v1), d = P(u0, v1);
    quadTri(img, [u0 * w, v0 * h, u1 * w, v0 * h, u0 * w, v1 * h], [a, b, d]);
    quadTri(img, [u1 * w, v0 * h, u1 * w, v1 * h, u0 * w, v1 * h], [b, c, d]);
  }
}
function quadTri(img, s, d) {   // one triangle of the picture onto one on screen
  const [x0, y0, x1, y1, x2, y2] = s, [[u0, v0], [u1, v1], [u2, v2]] = d;
  const den = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0); if (!den) return;
  const a = ((u1 - u0) * (y2 - y0) - (u2 - u0) * (y1 - y0)) / den, b = ((v1 - v0) * (y2 - y0) - (v2 - v0) * (y1 - y0)) / den;
  const c = ((x1 - x0) * (u2 - u0) - (x2 - x0) * (u1 - u0)) / den, dd = ((x1 - x0) * (v2 - v0) - (x2 - x0) * (v1 - v0)) / den;
  const cx = (u0 + u1 + u2) / 3, cy = (v0 + v1 + v2) / 3, grow = p => [p[0] + Math.sign(p[0] - cx) * 0.7, p[1] + Math.sign(p[1] - cy) * 0.7];   // (a hair bigger: no seams)
  ctx.save(); ctx.beginPath(); for (const [k, p] of d.map(grow).entries()) k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); ctx.closePath(); ctx.clip();
  ctx.transform(a, b, c, dd, u0 - a * x0 - c * y0, v0 - b * x0 - dd * y0); ctx.drawImage(img, 0, 0); ctx.restore();
}
function wrapLines(t, maxW) {   // words into lines no wider than maxW (ctx's font)
  const out = []; let line = "";
  for (const w of t.split(" ")) { const n = line ? line + " " + w : w; if (line && ctx.measureText(n).width > maxW) { out.push(line); line = w; } else line = n; }
  if (line) out.push(line); return out;
}
function drawCardSpread() {
  const INK = "#2e2418", FAINT = "rgba(46,36,24,0.42)", GOLD = "#b07a14";
  const hand = typeof caveatReady !== "undefined" && caveatReady ? "Caveat, Georgia, serif" : "italic Georgia, serif";
  const handFont = px => typeof caveatReady !== "undefined" && caveatReady ? `${px}px Caveat, Georgia, serif` : `italic ${Math.round(px * 0.72)}px Georgia, serif`;
  ctx.save();
  ctx.fillStyle = "#1c140d"; ctx.fillRect(0, 0, W, H);
  const L = { x: 46, y: 30, w: 590, h: 630 }, R = { x: 644, y: 30, w: 590, h: 630 };
  for (const p of [L, R]) {
    ctx.fillStyle = "#e9dcc0"; ctx.fillRect(p.x, p.y, p.w, p.h);
    ctx.fillStyle = "rgba(120,90,50,0.10)"; for (let k = 0; k < 24; k++) ctx.fillRect(p.x + (k * 337) % (p.w - 120), p.y + (k * 211) % p.h, 120, 2);
  }
  const sp = ctx.createLinearGradient(L.x + L.w - 30, 0, R.x + 30, 0);   // the binding's shadow
  sp.addColorStop(0, "rgba(60,40,20,0)"); sp.addColorStop(0.5, "rgba(60,40,20,0.35)"); sp.addColorStop(1, "rgba(60,40,20,0)");
  ctx.fillStyle = sp; ctx.fillRect(L.x + L.w - 30, L.y, R.x - L.x - L.w + 60, L.h);

  // -- the left page: David's card
  const lx = L.x + 40, lw = L.w - 80;
  // (Glen 11-05) his portrait of David, in a frame at the top
  const PS = 136, pxx = lx, pyy = L.y + 22;
  ctx.fillStyle = "#cdb98f"; ctx.fillRect(pxx, pyy, PS, PS);
  if (REGION.cardFace) REGION.cardFace(pxx, pyy, PS); else if (CARD_FACE.complete && CARD_FACE.naturalWidth) ctx.drawImage(CARD_FACE, 0, 0, CARD_FACE.naturalWidth, CARD_FACE.naturalHeight, pxx, pyy, PS, PS);
  ctx.strokeStyle = "#5c4630"; ctx.lineWidth = 3; ctx.strokeRect(pxx, pyy, PS, PS);
  const tx = lx + PS + 24;
  ctx.textAlign = "left"; ctx.fillStyle = INK; ctx.font = "bold 34px Georgia, serif"; ctx.fillText(REGION.cardName || "David", tx, L.y + 58);
  ctx.font = "italic 17px Georgia, serif"; ctx.fillText(`What has grown in ${REGION.name}`, tx, L.y + 84);
  // strength
  let y = L.y + 128;
  const lv = strLevel(), full = lv >= REGION.strCap, a = STR.NEED[lv - 1], b = STR.NEED[lv], sf = full ? 1 : (strXP() - a) / (b - a);
  if (REGION.strCap > 1) {
  ctx.font = "bold 20px Georgia, serif"; ctx.fillText(`Strength ${lv}`, tx, y);
  const bx = tx + 118, bw = lx + lw - bx; ctx.fillStyle = "#cdb98f"; ctx.fillRect(bx, y - 14, bw, 12); ctx.fillStyle = GOLD; ctx.fillRect(bx, y - 14, bw * sf, 12);
  ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.strokeRect(bx, y - 14, bw, 12);
  ctx.fillStyle = FAINT; ctx.font = "15px Georgia, serif";
  for (const l of wrapLines(full ? `From fighting. That's as strong as he gets in ${REGION.name}.` : `From fighting. In ${REGION.name} it can reach ${REGION.strCap}.`, lx + lw - tx)) { y += 19; ctx.fillText(l, tx, y); }
  }
  y = L.y + 22 + PS + 14;
  ctx.strokeStyle = "rgba(46,36,24,0.25)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(lx, y); ctx.lineTo(lx + lw, y); ctx.stroke();
  // the four traits
  y += 34;
  // (12-07: every world grew the card from Gibeah's list, so in Jerusalem it never filled) REGION.card: this world's own
  //  [save id, what it was] for each trait; a world without one keeps Gibeah's
  for (const tr of CARD) {
    const from = REGION.card ? REGION.card[tr.name] || [] : tr.from;
    const got = from.filter(([id]) => everHas(id)), left = from.length - got.length;
    ctx.fillStyle = INK; ctx.font = "bold 22px Georgia, serif"; ctx.fillText(tr.name, lx, y);
    for (let i = 0; i < from.length; i++) {   // a mark for each, filled once it's grown
      const px = lx + lw - (from.length - 1 - i) * 22 - 8;
      ctx.beginPath(); ctx.arc(px, y - 7, 7, 0, Math.PI * 2);
      if (i < got.length) { ctx.fillStyle = GOLD; ctx.fill(); } ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke();
    }
    y += 21; ctx.font = "italic 15px Georgia, serif"; ctx.fillStyle = "#5c4630";
    const vl = wrapLines(`“${tr.verse}” (${tr.ref})`, lw);
    for (const l of vl) { ctx.fillText(l, lx, y); y += 18; }
    ctx.font = "15px Georgia, serif";
    for (const [, what] of got.length ? from.filter(([id]) => everHas(id)) : []) { ctx.fillStyle = INK; ctx.fillText("✓ " + what, lx + 10, y); y += 18; }
    if (!from.length) { ctx.fillStyle = FAINT; ctx.fillText(`Nothing grows it in ${REGION.name}.`, lx + 10, y); y += 18; }   // (a place without it: nothing to miss)
    if (left) { ctx.fillStyle = FAINT; ctx.fillText(got.length ? `…and ${left} more to find in ${REGION.name}` : `Not yet. ${left === 1 ? "Something" : left + " things"} in ${REGION.name} will grow it.`, lx + 10, y); y += 18; }
    y += 18;
  }

  // -- the right page: the Journal, Glen's song
  const rx = R.x + 50, done = regionHas("taken", "g_exit_open");
  const n = done ? JOURNAL_VERSE.length : Math.min(JOURNAL_VERSE.length, STORY_STEPS.filter(id => regionHas("taken", id)).length * 2);
  ctx.textAlign = "center"; ctx.fillStyle = INK; ctx.font = handFont(46); ctx.fillText(SONG_TITLE, R.x + R.w / 2, R.y + 58);
  ctx.font = "italic 17px Georgia, serif"; ctx.fillStyle = "#5c4630"; ctx.fillText(`${REGION.name}  ·  from ${SONG_REF}`, R.x + R.w / 2, R.y + 86);
  ctx.textAlign = "left";
  let jy = R.y + 150;
  if (!n) { ctx.fillStyle = FAINT; ctx.font = "italic 18px Georgia, serif"; for (const l of wrapLines("The page is still empty. David will write here as the story goes on.", R.w - 100)) { ctx.fillText(l, rx, jy); jy += 26; } }
  ctx.fillStyle = "rgba(40,24,12,0.92)"; ctx.font = handFont(38);
  for (let i = 0; i < n; i++) {   // (a long line: smaller, to fit the page)
    const lx2 = rx + (i % 2 ? 30 : 0), room = R.x + R.w - 30 - lx2; let fs = 38; ctx.font = handFont(fs);
    while (ctx.measureText(JOURNAL_VERSE[i]).width > room && fs > 26) ctx.font = handFont(--fs);
    ctx.fillText(JOURNAL_VERSE[i], lx2, jy); jy += i === 3 ? 66 : 44; }
  if (n && n < JOURNAL_VERSE.length) { ctx.fillStyle = FAINT; ctx.font = "italic 16px Georgia, serif"; ctx.fillText("(more as the story goes on)", rx, jy + 6); }
  // the song: A (only once it's played: SONG_ON)
  const playing = CARD_SONG && !CARD_SONG.paused, sy = R.y + R.h - 64;
  const wrote = WROTE_BY_KEY[REGION.key];
  if (wrote && n) { ctx.fillStyle = "#5c4630"; ctx.font = "italic 15px Georgia, serif"; const wl = wrapLines(wrote, R.w - 100); let wy = sy - 30 - (wl.length - 1) * 19; for (const l of wl) { ctx.fillText(l, rx, wy); wy += 19; } }
  if (SONG_ON) {
  ctx.fillStyle = INK; ctx.font = "18px Georgia, serif";
  ctx.fillText(playing ? "A: stop the song" : "A: play the song", rx, sy);
  if (CARD_SONG && CARD_SONG.duration) {
    const f = CARD_SONG.currentTime / CARD_SONG.duration, bw2 = R.w - 100;
    ctx.fillStyle = "#cdb98f"; ctx.fillRect(rx, sy + 14, bw2, 6); ctx.fillStyle = GOLD; ctx.fillRect(rx, sy + 14, bw2 * f, 6);
  } }

  // the footer
  ctx.textAlign = "center"; ctx.fillStyle = "#e9dcc0"; ctx.font = "17px Georgia, serif";
  ctx.fillText(region.bookLeave ? (SONG_ON ? "A: the song      B: on to the road" : "B: on to the road") : SONG_ON ? "Left / Right: the map      A: the song      Select or B: back to the game" : jSpreads().length ? "Left / Right: the map      A: read the Journal      Select or B: back to the game" : "Left / Right: the map      Select or B: back to the game", W / 2, H - 22);
  ctx.restore();
}
// (Glen 11-06) his old map sheet (torn parchment, a leather border, Gibeah's hill top-left, a compass bottom-right),
// the rooms drawn on it in ink. MAP_SHEET: where it sits on screen (it's saved at this size)
const MAP_SHEET = { img: "gibeah/map_sheet.png", x: 35, y: 12, INK: "#3b2a18", WASH: "rgba(150,105,55,0.20)", CAVE: "rgba(70,50,30,0.32)", PAPER: "#e2d0a8" };
function drawRegionMap() {
  const cols = Math.max(...REGION.rooms.map(r => r.mx + r.mw)), rows = Math.max(...REGION.rooms.map(r => r.my + (r.mh || 1)));
  const C = Math.min(RTUNE.MAP_CELL, Math.floor(RTUNE.MAP_W / cols)), cs = C / RTUNE.MAP_CELL;   // (Glen 11-12: World 3 ran off the sheet)
  const ox = (W - cols * C) / 2, M = MAP_SHEET, sheet = roomImg(M.img);
  // (Glen 11-12: Michal's House sat on the town drawing in the corner) a top-row room under the drawing: the map moves down
  const oy = 135 + (REGION.rooms.some(r => r.my === 0 && ox + r.mx * C < RTUNE.MAP_SKETCH_X) ? RTUNE.MAP_SKETCH_DOWN : 0);
  const hand = px => typeof caveatReady !== "undefined" && caveatReady ? `${px}px Caveat, Georgia, serif` : `italic ${Math.round(px * 0.75)}px Georgia, serif`;
  ctx.fillStyle = "#1c140d"; ctx.fillRect(0, 0, W, H);
  if (sheet) ctx.drawImage(sheet, M.x, M.y);
  else { ctx.fillStyle = "#e9dcc0"; ctx.fillRect(M.x, M.y, 1210, 660); }
  ctx.textAlign = "center"; ctx.fillStyle = M.INK; ctx.font = hand(54);
  ctx.fillText(REGION.name, W / 2, 82);
  ctx.font = "16px Georgia, serif"; ctx.fillStyle = "#e9dcc0"; ctx.fillText("Left / Right: the card and Journal      Select, A or B: back to the game", W / 2, H - 8);
  const blink = Math.floor(performance.now() / 300) % 2;
  const cur = region.room || roomAt(david.x);
  for (const r of REGION.rooms) {
    const been = regionHas("explored", r.id);
    if (!been) continue;
    const x = ox + r.mx * C, y = oy + r.my * C, mh = (r.mh || 1) * C;   // (mh: a tall room)
    ctx.fillStyle = r.cave ? M.CAVE : M.WASH; ctx.fillRect(x + 3, y + 3, r.mw * C - 6, mh - 6);
    ctx.strokeStyle = M.INK; ctx.lineWidth = 2.5; ctx.strokeRect(x + 3, y + 3, r.mw * C - 6, mh - 6);
    { const nm = r.name.replace(/^The /, ""), room = r.mw * C - 16; let px = Math.round(22 * Math.max(0.8, cs)); ctx.font = hand(px);   // (Glen 11-09: a long name in a narrow room shrinks to fit, not into its neighbor)
      while (px > 12 && ctx.measureText(nm).width > room) ctx.font = hand(--px);
      ctx.fillStyle = M.INK;
      const words = nm.split(" ");
      // (Glen 11-13: "maybe above each other") still too long: a word a line, from the bottom up. (Glen 11-19: "same font
      //  as hidden cave mouth": a name that had to shrink to fit on one line stacks instead, if that keeps it bigger)
      let wp = Math.round(22 * Math.max(0.8, cs)); ctx.font = hand(wp);
      if (words.length > 1) while (wp > 11 && Math.max(...words.map(w => ctx.measureText(w).width)) > room + 6) ctx.font = hand(--wp);
      ctx.font = hand(px);
      if (words.length > 1 && (ctx.measureText(nm).width > room || (words.length <= 3 && wp > px + 2))) {   // (a short name only: a long one stays on its line)
        ctx.font = hand(wp);
        words.forEach((w, i) => ctx.fillText(w, x + r.mw * C / 2, y + mh - 11 - (words.length - 1 - i) * (wp + 2)));
      } else ctx.fillText(nm, x + r.mw * C / 2, y + mh - 11); }
    // the edges you can walk through: a gap in the ink line
    ctx.fillStyle = M.PAPER;
    const gy = y + ((r.up ? (r.mh || 1) : 1) - 1) * C + C / 2;   // (a tall room is walked into at its bottom: the gap in its bottom cell; Glen 11-13)
    if (r.right) ctx.fillRect(x + r.mw * C - 5, gy - 10, 10, 20);
    if (r.left) ctx.fillRect(x - 5, gy - 10, 10, 20);
    const fx = cx => x + 3 + (cx / T - r.c0) / r.w * (r.mw * C - 6);   // a column in this room, on the map
    for (const o of region.doors) if (roomAt(o.x) === r && !(o.need && !hasSkill(o.need))) { ctx.fillStyle = "#2e2418"; ctx.fillRect(fx(o.x) - 4, y + 12, 8, 14); }
    for (const f of fires) if (roomAt(f.x) === r) { ctx.fillStyle = "#6b8e23"; ctx.beginPath(); ctx.arc(fx(f.x), y + 36 * cs, 7 * cs, 0, Math.PI * 2); ctx.fill(); }
    for (const f of region.relics) if (roomAt(f.x) === r && regionHas("seen", f.id) && !regionHas("taken", f.id)) { ctx.fillStyle = "#b03a2e"; ctx.beginPath(); ctx.arc(fx(f.x), y + 36 * cs, 5 * cs, 0, Math.PI * 2); ctx.fill(); }
    for (const s of region.seals) if (roomAt(s.x) === r && regionHas("sealsSeen", s.id) && !sealOpen(s)) {
      ctx.strokeStyle = "#7a1f14"; ctx.lineWidth = 3; const sx = fx(s.x);
      ctx.beginPath(); ctx.moveTo(sx - 7, y + 16); ctx.lineTo(sx + 7, y + 30); ctx.moveTo(sx + 7, y + 16); ctx.lineTo(sx - 7, y + 30); ctx.stroke();
    }
    const dy = r.up ? y + 10 + (1 - (GR * T - david.y) / ((r.up + GR) * T)) * (mh - 30) : y + C / 2 + 4;   // (a tall room: how high he is)
    if (r === cur && blink) { ctx.fillStyle = "#1f5fa8"; ctx.beginPath(); ctx.arc(fx(david.x), dy, 8, 0, Math.PI * 2); ctx.fill(); }
  }
  // the key, and the tally
  const ky = oy + rows * C + 32;
  ctx.textAlign = "left"; ctx.font = "17px Georgia, serif"; ctx.fillStyle = M.INK;
  const keyItems = [["#1f5fa8", "You"], ["#6b8e23", "Olive press (save)"], ["#b03a2e", "Something you saw but didn't get"], ["#7a1f14", "X  Sealed: come back later"]];
  let kx = W / 2 - 470;
  for (const [col, t] of keyItems) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(kx, ky - 6, 7, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = M.INK; ctx.fillText(t, kx + 14, ky); kx += ctx.measureText(t).width + 44; }
  const count = k => [region.relics.filter(f => f.kind === k && regionHas("taken", f.id)).length, region.relics.filter(f => f.kind === k).length];
  ctx.textAlign = "center"; ctx.font = "19px Georgia, serif";
  const tally = ["pomegranate", "oil", "stone", "truth"].filter(k => count(k)[1]).map(k => { const [a, b] = count(k); return `${RELIC_NAME[k]} ${a} of ${b}`; }).join("     ");
  ctx.fillText(tally, W / 2, ky + 32);
  ctx.fillText(`Rooms explored: ${region.save.explored.length} of ${REGION.rooms.length}`, W / 2, ky + 58);
}
