> **This is the original brief, kept as ChatGPT wrote it (2026-12-16). It is history, not the plan.**
> Glen approved a changed story order the same day. Where this and [DESIGN.md](../DESIGN.md) disagree, DESIGN.md wins.

DAVID III: THE KING OF ISRAEL

Master Project Outline & Collaboration Brief

Prepared by: Glen Rogers
Project collaboration: Glen Rogers, ChatGPT (GPT-6), and Claude
Status: Initial planning and biblical story development
Goal: Create the third game in the David trilogy.

⸻

1. IMPORTANT: READ THIS FIRST, CLAUDE

Claude,

We’re working together on this project with ChatGPT (GPT-6).

Glen has asked ChatGPT to help develop the biblical storyline, historical accuracy, chronology, educational content, and overall creative direction for David III. You will be working alongside us on the game architecture, level design, technical implementation, gameplay systems, and integration with the existing games.

This is a collaborative project. Neither AI should independently redefine decisions Glen has already made. Glen is the final decision-maker.

ChatGPT has been given access to the two existing public GitHub repositories and has reviewed their design documents, handoff documents, and game structure.

Our two existing projects are:

* Part One: https://github.com/Glen-collab/david-sling
* Part Two: https://github.com/Glen-collab/david-sling-2

Start by understanding both projects before recommending an architecture for Part Three.

Do not assume that David III should simply copy Part One or Part Two. We need to understand what worked, what evolved, and what should carry forward.

⸻

2. THE TRILOGY

The three games tell the story of David’s life.

Game	Story	Biblical foundation
David I: The Shepherd’s Sling	The shepherd boy, his preparation, and Goliath	1 Samuel 16–17
David II: The Fugitive	David’s rise, persecution by Saul, wilderness years, and becoming king	1 Samuel 18–31; 2 Samuel 1–6
David III: The King of Israel	David’s reign, victories, failures, repentance, family struggles, and legacy	2 Samuel 7–24; selected material from 1 Chronicles and 1 Kings

The trilogy should feel like one continuous experience.

The player should recognize the characters, world, controls, art direction, music, and educational systems from the previous games.

The larger purpose is not simply to make a Bible-themed platform game.

We want people to play the game, become interested in the story, learn Scripture, and eventually open the Bible and read it for themselves.

⸻

3. EXISTING GAME DESIGN: WHAT WE MUST PRESERVE

Before development, review the existing projects.

Part One

Repository: david-sling

Important design elements:

* Pixar-style 3D characters.
* Classic Nintendo-inspired controls.
* Eight worlds and 32 stages.
* Boss encounters.
* Journey map and world maps.
* Shepherd’s Journal.
* Scripture scrolls and collectible learning elements.
* Two-player co-op foundations.
* Carefully designed movement physics and checkpoints.
* Kid-friendly storytelling and clean combat.

Part Two

Repository: david-sling-2

Important design elements:

* Castlevania-style interconnected regions.
* Connected rooms and exploration.
* Region maps and fast travel.
* Skills that open previously inaccessible areas.
* Hidden passages and optional discoveries.
* Player Two character system.
* Swimming, climbing, stealth, and additional movement.
* Olive presses and save points.
* Truths, Scripture, and collectible upgrades.
* Separate save data from Part One.

Technical review required

Claude should identify:

1. Which engine and architecture are currently used.
2. Which systems are shared between the projects.
3. Which systems are unique to Part Two.
4. Which systems are stable and reusable.
5. Which systems need improvement before Part Three.
6. How assets, sprites, music, maps, and character animations are organized.
7. How the existing games handle save files and progression.

Do not modify either existing repository during this review.

⸻

4. DAVID III: THE KING OF ISRAEL

The central theme

David finally becomes king, but the crown does not make him perfect.

This game should explore the responsibilities of leadership, God’s promises, loyalty, mercy, sin, repentance, family, consequences, and legacy.

David is:

* A warrior.
* A king.
* A husband and father.
* A leader of Israel.
* A man who makes serious mistakes.
* A man who must face the consequences of his actions.
* A man who turns back to God.

We should not portray David as a flawless hero.

The player should understand that being chosen by God does not mean a person will never fail.

⸻

5. PROPOSED EIGHT-WORLD STRUCTURE

This is a starting outline, not a locked story. ChatGPT and Claude should review the biblical chronology together before Glen approves the final structure.

World 1: The King’s Promise

Scripture: 2 Samuel 7

David is established in Jerusalem. He wants to build a house for the LORD, but God gives David a promise concerning his house and kingdom.

Key ideas:

* David’s desire to build a temple.
* Nathan the prophet.
* God’s covenant with David.
* The promise of an enduring kingdom.

Educational focus: God’s promises, covenant, and the difference between what David wants to do for God and what God promises to do.

World 2: The Kingdom Expands

Scripture: 2 Samuel 8; selected passages from 1 Chronicles 18

David’s kingdom grows. Israel faces surrounding enemies, and David establishes his rule.

Key ideas:

* Military victories.
* Expanding territory.
* Justice and righteousness.
* David’s growing responsibility as king.

Educational focus: Leadership, responsibility, and giving God credit for victories.

World 3: A Place at the King’s Table

Scripture: 2 Samuel 9

David remembers his covenant with Jonathan and seeks someone from Saul’s family to show kindness to.

He finds Mephibosheth.

Key ideas:

* Jonathan’s friendship with David.
* Mephibosheth’s story.
* Kindness and loyalty.
* A permanent place at the king’s table.

Educational focus: Mercy, keeping promises, kindness, and treating others with dignity.

World 4: The War with Ammon

Scripture: 2 Samuel 10; 1 Chronicles 19

David’s servants are humiliated, and conflict grows between Israel and Ammon.

Key ideas:

* Hanun’s treatment of David’s messengers.
* Joab and Abishai.
* Israel’s military challenges.
* Courage and unity.

Educational focus: Loyalty, courage, and making wise decisions under pressure.

World 5: The Fall of the King

Scripture: 2 Samuel 11–12

This is one of the most important worlds in the game.

David makes a terrible decision involving Bathsheba and Uriah. Nathan confronts David, and David must face the truth.

Key ideas:

* David’s wrongdoing.
* Uriah’s faithfulness.
* Nathan’s confrontation.
* David’s confession and repentance.
* Consequences of sin.

Educational focus: Accountability, temptation, repentance, forgiveness, and consequences.

This world must be handled carefully and appropriately for children. Do not sensationalize the events or turn them into entertainment. The biblical story should remain honest.

World 6: A Kingdom Divided

Scripture: 2 Samuel 13–18

David’s family struggles become a crisis for the kingdom.

Key ideas:

* Amnon and Tamar.
* Absalom’s anger and rebellion.
* David’s grief.
* The division of the kingdom.
* Joab and the battle against Absalom’s forces.

Educational focus: Family responsibility, injustice, consequences, forgiveness, and the cost of unresolved conflict.

Handle the difficult material with age-appropriate storytelling. Do not depict sexual violence graphically.

World 7: The Return of the King

Scripture: 2 Samuel 19–20

David returns after Absalom’s rebellion.

Key ideas:

* David’s return to Jerusalem.
* His meeting with Mephibosheth.
* Joab and Amasa.
* Sheba’s rebellion.
* The restoration of order.

Educational focus: Reconciliation, loyalty, leadership, and the challenges of restoring peace.

World 8: The Last Days of David

Scripture: 2 Samuel 21–24; 1 Chronicles 21–29; 1 Kings 1–2

David’s life and reign approach their conclusion.

Key ideas:

* David’s census and its consequences.
* Araunah’s threshing floor.
* David’s preparations for the temple.
* Solomon’s appointment as successor.
* David’s final instructions.
* The transition to Solomon.

Educational focus: Legacy, humility, worship, preparation, and passing responsibility to the next generation.

Chronology warning: 2 Samuel 21–24 contains material arranged partly as an appendix rather than a simple chronological sequence. The Chronicles material overlaps the later reign. We must carefully construct the actual timeline before deciding the order of stages.

⸻

6. WORLD AND LEVEL FORMAT

Use a consistent planning template for every world.

Each world should have:

A. World introduction

* Scripture references.
* Short historical background.
* Where David is in his life.
* What is happening in Israel.
* The lesson the player should understand.

B. Opening sermon crawl

Glen previously selected a Star Wars-style opening crawl for the worlds in Part Two.

We should consider carrying this into Part Three.

The crawl should:

* Explain the biblical setting.
* Establish the conflict.
* Introduce the lesson.
* Include Scripture references.
* Be short enough that children will follow it.

Glen must approve all final sermon text.

C. Opening cutscene

A cinematic introduction that shows the story.

D. Gameplay

Each world should be broken into individual areas, rooms, or stages depending on the final engine design.

E. Major challenge

A boss, major obstacle, stealth encounter, puzzle, or story challenge.

Not every biblical story needs a traditional enemy boss.

F. Bible learning

* Scripture scrolls.
* Historical facts.
* Character information.
* Bible questions.
* Optional discoveries.
* Journal entries.

G. World conclusion

A story scene that reinforces what happened and what the player learned.

⸻

7. THE BIBLE LEARNING SYSTEM

This is one of the most important parts of the entire trilogy.

We are not just putting Bible verses into a game. We want the player to understand the story and learn how to find it in Scripture.

The learning system should include:

1. Scripture references attached to each story event.
2. Short Bible explanations written for children and adults.
3. Optional Bible questions.
4. Hidden scrolls and discoveries.
5. A Journal that records what the player has learned.
6. A Bible library that grows as the player advances.
7. Character biographies.
8. A timeline of David’s life.
9. Connections to earlier events in David I and David II.

A player should be able to discover a character such as Nathan, Mephibosheth, Joab, or Absalom and open a page explaining who that person was and where they appear in the Bible.

Every factual biblical claim must have a Scripture reference.

Do not invent dialogue or events and present them as biblical fact. Fictional dialogue may be used when clearly appropriate, but it must not change the meaning of Scripture.

⸻

8. BIBLICAL ACCURACY RULES

These rules apply to all three games.

* Use the World English Bible (WEB) for Scripture quotations unless Glen approves otherwise.
* Use US spelling.
* Use the wording “the LORD” where the game uses the WEB’s “Yahweh” wording, consistent with the existing project decisions.
* Check every quotation against the WEB.
* Cite chapter and verse.
* Keep events in a defensible biblical chronology.
* Do not invent historical details.
* Distinguish biblical characters from fictional characters.
* Treat difficult passages honestly and with age-appropriate presentation.
* Do not change the meaning of a passage to make a game mechanic work.

ChatGPT should help check the biblical references, chronology, and historical interpretation.

Claude should flag any story or gameplay proposal that appears to conflict with the biblical account.

Glen makes the final decision.

⸻

9. ART AND VISUAL DIRECTION

The third game must look like it belongs with the first two.

Visual requirements:

* Pixar-style 3D characters.
* Smooth character animation.
* Side-scrolling platform gameplay.
* Rich environments and cinematic backgrounds.
* Consistent proportions and character appearances.
* Nintendo-inspired controls and accessibility.
* No switch to pixel-art characters.
* Consistent lighting and visual quality.

Before creating new David character artwork, inspect the existing David references and determine how his appearance changes as he ages.

David must look older in Part Three than he did in Part One and Part Two.

Other returning characters should retain recognizable appearances.

Glen creates and approves the artwork, music, and voice elements. Claude should provide specific asset lists and technical requirements before assets are produced.

⸻

10. GAMEPLAY AND TECHNICAL DESIGN

The game should build on the existing browser-based JavaScript game architecture unless a technical review identifies a compelling reason to change it.

The existing projects use:

* HTML and JavaScript.
* Browser-based gameplay.
* Keyboard and game-controller support.
* NES-style controller layout.
* Raspberry Pi-compatible hardware.
* Local save data.
* Custom sprites and animations.
* Separate game progress storage.

The final platform should continue to support Glen’s custom Raspberry Pi gaming setup.

Review the existing projects for:

* Movement and physics.
* Character animation.
* Controller handling.
* Two-player support.
* Save and load systems.
* Map navigation.
* Audio and music.
* Sprite rendering.
* Collision detection.
* Checkpoints.
* Journal and menu systems.

Do not assume that every Part Two feature should be carried into Part Three. Make recommendations and explain the benefits and drawbacks.

Keep Part Three’s saved-game data separate from both previous games.

⸻

11. HOW CHATGPT AND CLAUDE SHOULD WORK TOGETHER

ChatGPT (GPT-6): Biblical and creative development

Primary responsibilities:

* Biblical chronology.
* Scripture research and cross-references.
* Biblical character histories.
* Historical context.
* Story structure.
* Educational content.
* Bible questions and answers.
* Journal and Bible library concepts.
* Continuity across all three games.
* Reviewing story proposals for biblical accuracy.

Claude: Game architecture and implementation

Primary responsibilities:

* Review the existing code.
* Game architecture.
* World and region design.
* Level layouts.
* Gameplay mechanics.
* Character and enemy systems.
* Asset requirements.
* Programming.
* Testing and debugging.
* Raspberry Pi compatibility.
* Maintaining technical documentation.

Glen: Project owner and final creative director

Glen:

* Approves the story.
* Approves the wording.
* Creates and approves artwork.
* Creates music and audio.
* Determines the final gameplay experience.
* Makes all final project decisions.

Collaboration rule

When Claude develops a world or proposes a major gameplay mechanic, provide the proposal to ChatGPT for review when biblical accuracy, chronology, or educational content is involved.

When ChatGPT proposes a story event or learning mechanic, Claude should review whether it can be implemented effectively in the existing engine.

Do not let either system make major changes to the agreed design without Glen’s approval.

⸻

12. DEVELOPMENT PROCESS

We should build this in stages rather than immediately coding eight worlds.

Phase 1: Understand the trilogy

* Review both repositories.
* Identify reusable systems.
* Identify technical differences.
* Review existing character art and animations.
* Establish the Part Three technical foundation.

Phase 2: Lock the biblical timeline

* Build a complete timeline from 2 Samuel, 1 Chronicles, and 1 Kings.
* Identify overlapping events.
* Identify events that are not strictly chronological.
* Establish the eight-world structure.
* Have Glen approve the story.

Phase 3: Design the worlds

For each world, produce:

* Story summary.
* Scripture references.
* Characters.
* Locations.
* Stages or connected rooms.
* Enemies and challenges.
* Major story encounter.
* Learning objectives.
* Collectibles.
* Cutscenes.
* Required artwork.

Phase 4: Build a vertical slice

Do not build all eight worlds immediately.

Select one representative world and build:

* Its map.
* One playable area.
* A complete story introduction.
* A gameplay challenge.
* A Bible learning element.
* A Journal entry.
* A conclusion.

Let Glen play it and approve the direction.

Phase 5: Build the full game

Once the vertical slice is approved:

* Build the remaining worlds.
* Add characters and animations.
* Add music and audio.
* Add Bible learning content.
* Add maps and secrets.
* Test controller support.
* Test on the Raspberry Pi.

Phase 6: Final testing

* Biblical accuracy review.
* Gameplay testing.
* Controller testing.
* Save-data testing.
* Visual inspection.
* Audio inspection.
* Raspberry Pi performance testing.

Never tell Glen something works without actually testing it.

⸻

13. FIRST ASSIGNMENT FOR CLAUDE

Before writing code, please complete these tasks:

1. Review both GitHub repositories, especially START_HERE.md, DESIGN.md, and HANDOFF.md.
2. Explain the architectural differences between Part One and Part Two.
3. Identify the best foundation for Part Three.
4. List systems that should be reused.
5. List systems that should be redesigned or improved.
6. Identify any technical risks.
7. Review the proposed eight-world story outline.
8. Flag biblical chronology issues or story events that need further research.
9. Recommend a development plan for the first playable section.

Do not edit, commit, or push changes to either existing repository.

Do not start coding David III until Glen approves the architecture, timeline, and first-world design.

⸻

14. THE BIGGER PURPOSE

The goal is to create something that families can play together.

A child should be able to enjoy the adventure without feeling like they are sitting through a lesson. At the same time, a parent should be able to recognize the biblical story and learn something new alongside their child.

We want the games to create curiosity.

A player might finish a level about Mephibosheth and ask, “Who was Jonathan?”

They might finish the story of Nathan and David and ask, “Where can I read that?”

That is exactly what we want.

The game is the doorway. Scripture is where we want people to go.

Glen, ChatGPT, and Claude are working together to make that happen.

Let’s build the third chapter of David’s story with the same care, creativity, and attention to detail as the first two.

End of project brief.
