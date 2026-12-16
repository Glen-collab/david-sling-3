# David III: start here

Last updated 2026-12-16. If you're a Claude Code session or ChatGPT, read this first.

## Where things stand
- **Approved by Glen (2026-12-16):** the eight worlds in DESIGN.md; combining the best of Parts One and Two; playing David's men for much of the fighting, with the men finding Truths and learning too; Two Fronts as the first playable section.
- **Built:** nothing. This repo holds the plan only.
- **Waiting on Glen:** TWO_FRONTS_PLAN.md (the design and its art list).

## Next steps, in order
1. Glen reads TWO_FRONTS_PLAN.md and says yes or what to change.
2. Run Part Two on the Raspberry Pi and note how smoothly it plays. No record of that test was found, and this game uses the same engine.
3. Set up the engine here: copy Part Two's, without Part One's stages, unused art or Part Two's own worlds.
4. Build Two Fronts on stand-in art. Glen plays it.
5. Only then plan the next world in detail.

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
