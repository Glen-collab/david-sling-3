# David III: start here

Last updated 2026-12-16. If you're a Claude Code session or ChatGPT, read this first.

## Where things stand
- **Approved by Glen (2026-12-16):** the eight worlds in DESIGN.md; combining the best of Parts One and Two; playing David's men for much of the fighting, with the men finding Truths and learning too; Two Fronts as the first playable section.
- **Built (2026-12-16):** the engine (copied from Part Two, its own worlds left out) and all of Two Fronts on stand-in art: the crawl, the king's hall, the road, the four-part battle, the ending, the Journal pages and the card. Run it with `Play David 3.bat`.
- **King David (Glen, 2026-12-16, "probably" the look):** crown, red cape, purple robe, lion-armed throne. Originals in `Desktop\david-sling-3-art\king_david`: throne talk/rise/walk (used in the hall, cut by `tools/cut_throne.py`), walk to the throne and sit, and standing and commanding (not used yet: that clip has a short tunic, the others a long robe).
- **King David on missions (Glen, 2026-12-16): no crown** ("why would he have it on for most missions"); the crown is for the throne and Jerusalem. His short tunic, red cape: walk, run, jump, flip, sword, crouch are cut (`tools/cut_king.py`) and he can be tried in Two Fronts with `?hero=king#9-21` (`tools/tests/king.js`). Crowned walk and run are cut for Jerusalem (`king_crown_*`). His hurt clip, kneeling and praying (`drawDavidPray` uses them when he is the hero) are in too. So are his sling (B; held, he whirls it to full power; standing, running or in the air), his sword (X), his harp (L; Q on the keyboard) and his wall climb (Up at a wall: he climbs any, no lesson needed). To call Joab as him: Up + X. The bot wins Two Fronts with his sword (`?hero=king&bot=human`) but not with the sling alone (`&sling=1`: it never holds a full whirl, and a stone hits one man at a time). Still wanted: a longer talk.
- **The map of a level (Select; Glen, 2026-12-17: "a map where to go and what we have covered so far"):** `game/levelmap.js`. Each room is a strip drawn from its own art, blank where he hasn't walked; a gold star where to go next. **Since then (Glen: "like David 1 ... but disappeared and then reveal it as we clear some") Select opens the AREA map first:** one painting under Glen's king's sheet (`tools/cut_king_sheet.py`), uncovered as he walks, all of it once the place is finished; Up / Down turns to the street strips. A new level gives it `area` (painting, trails, labels) and `mapDone()`. Jerusalem and Two Fronts have Glen's own paintings. A new level gives it `mapGoal()` and, if it has houses of its own, `mini()`. Test: `tools/tests/levelmap.js` on `#9-21` and `#9-22`.
- **Jerusalem to explore (Glen, 2026-12-16: "we could explore it ... super Mario world style but then turning down alleys"; no more art than needed):** a TEST is built, on the land map from the start (Glen 12-17 could not find it; `tools/tests/map.js`), `#9-22` (`game/city.js`, `tools/tests/city.js`): Market Street and the Street Under the Wall, joined by two alleys drawn in true perspective. Up at an alley: he turns his back and walks down it (Glen's crowned clip, `tools/cut_king_away.py`; the bareheaded one, `king_turn_away` and `king_back_walk`, is cut for missions, not used yet), the camera leaning in. Crowned, no weapons. Everything else is Parts One and Two's art. The people's words are drafts. Not on the land map yet. Waiting on: does it feel right to Glen? Then: the palace above, the gate below with the missions leaving from it as stages, doors that open as the story goes on.
- **Waiting on Glen:** playing Two Fronts; the words (every line that isn't Scripture is a draft); the art list in TWO_FRONTS_PLAN.md; the two questions at the end of GROWTH_PLAN.md; the game's own subtitle.

- **The men level up (Glen's idea, 2026-12-16):** planned in GROWTH_PLAN.md. Built so far, for Abishai: the double jump, learned at the broken wall on the road; his spear throw (R, the B key: straight ahead; Up + R: high; jars on a high ledge teach it); quick thrusts (B; Down + B low, Up + B high); his shield (hold Y / G), from the captain who runs at the end of part 3. Benaiah's jump, backflip and hurt clips are cut and wired for World 1; `?hero=benaiah#9-21` tries him in Two Fronts. Read it before planning any world.

- **What David does, and every world's map (Claude's draft, 2026-12-18):** LEVELS.md. Read it before planning or building any world; its questions at the end are Glen's to answer.

## Next steps, in order
1. Glen plays Two Fronts and says what to change.
2. Run Part Two on the Raspberry Pi and note how smoothly it plays. No record of that test was found, and this game uses the same engine.
3. The Joab the game plays using his shield. (Glen's upright walk with it is in the art folder, for quiet scenes.) (His jump, backflip and shield are in for Player 2, 2026-12-16: Y / number pad 1, earned with Abishai's after part 3; `joab_shield.js`. His sword, slash, sheathing, run and hurt clips are in, 2026-12-16: drawn for a fight, put away after. As Player 2 he also climbs the broken wall and pulls himself over. `tools/cut_joab.py`, `tools/tests/joab.js`, `climb.js`.)
4. Real art in place of the other stand-ins.
5. Only then plan the next world in detail.

## Where things are in the code
- `game/stages.js`: the list of stages. Two Fronts is `#9-21`.
- `game/twofronts.js`: the whole stage. The `TF` block at the top holds the numbers to adjust.
- `game/hero.js`: playing one of David's men as Player 1. `game/split.js`: the split screen when two players are apart.
- `game/region.js` and the rest: Part Two's engine. Some old Part One layouts are still in there, unused; prune them later. They ask for sounds and films this game doesn't have, so the browser lists missing files. That's harmless.
- Cutting Glen's clips: `tools/cutlib.py` (green or white backgrounds, anchors, sheets), used by `cut_abishai_shield.py` and `cut_benaiah.py`; match sizes by head in `world2.js` TUNE.SPRITE_SIZE. His spear and staff pictures: `cut_props.py`.
- After adding art: `python tools/make_manifest.py`.
- Tests need the server running (`python tools/serve.py 8768`):
  - `sh tools/tests/run.sh`: bots play the battle. `good`, `human` and `two` must win; `gate` (never helps Joab) and `idle` must lose. `&diff=easy` or `&diff=hard` in the address plays the other settings.
  - `tools/tests/looks.js`, `title.js`, `crawl.js`: pictures to look at, through `tools/shot.mjs`.
  - `tools/tests/leap.js`: learning the double jump, the wall, and leaping over the captain.
  - `tools/tests/shield.js`, `throw.js`, `benaiah.js`: the shield, the thrown spear, and Benaiah (`?hero=benaiah`).
  - `tools/live.mjs`: the real page with real key presses.

## Who does what
- **Glen** makes the art, music, songs and voices, locks all words, and has the final say on everything.
- **Claude** directs the project day to day: design, code, testing, and these documents.
- **ChatGPT** joins in now and then: Bible chronology, background, story ideas, and checking Claude's plans. It works through CHAT_NOTES.md.

## The folders

| | Folder | Test port | Saves start with |
|---|---|---|---|
| Part One | `Desktop\david-sling` | 8765 | `david` |
| Part Two | `Desktop\david-sling-2` | 8766 | `david2` |
| Erem | `Desktop\erem` | 8767 | `erem` |
| **Part Three** | `Desktop\david-sling-3` | **8768** | **`david3`** |

Art for this game goes in `Desktop\david-sling-3-art` (make it when the first art comes).
**Never edit, commit or push in the other games' folders from here.** Read them and copy from them, nothing else.

## Rules carried over
- US spelling. Kid-clean: parents and kids play together. No blood; beaten enemies run or fade.
- Scripture is the World English Bible, with "the LORD" where it says "Yahweh". Check every verse against the WEB before it goes in, and show chapter and verse.
- Anything the Bible doesn't say is marked as ours in the plan, and never shown to players as Scripture.
- Smooth Pixar-style characters, never pixel art. Computer or TV, never phones.
- Never tell Glen something works without running it and looking at a screenshot.
- Every bullet on a card must be possible to get. Glen fills every star.
- Glen judges by seeing and hearing: show pictures, GIFs and MP3s.
- Headless Chrome needs `--mute-audio`. Stop test servers and close test tabs afterward.
- Commit and push after each change.
- Part Two's lessons learned (its START_HERE.md, section 7) all still apply.
