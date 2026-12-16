# David III: design

**Approved** means Glen said yes on 2026-12-16. **Draft** is Claude's proposal, still open.

## The game in one line (draft)
David has the crown, and now the hardest battles are in his own house and his own heart; you live them as the king and as the men who stand beside him.

## Three games, one idea (draft)
- **Part One:** David trusts God and fights the giant.
- **Part Two:** David trusts God by not fighting Saul.
- **Part Three:** David is the one who is wrong, and trusts God by admitting it.

## The eight worlds (approved)

| World | Scripture | Main challenge | Who you play (draft) |
|---|---|---|---|
| 1. The Promise | 2 Samuel 7-8 | Nathan's message, then the kingdom grows | David, Benaiah |
| 2. The King's Table | 2 Samuel 9 | Finding Mephibosheth; no boss | David; the king's servant on the road |
| 3. Two Fronts | 2 Samuel 10 | Joab and Abishai, surrounded | Abishai, Joab |
| 4. You Are the Man | 2 Samuel 11-12; Psalm 51 | Uriah at Rabbah, then Nathan; no boss to beat | Uriah, then David |
| 5. The King Goes Out Weeping | 2 Samuel 13-16; Psalm 3 | Escaping Jerusalem | David |
| 6. The Forest of Ephraim | 2 Samuel 17-18 | The spies' run, then the battle; winning feels like losing | Jonathan and Ahimaaz (the priests' sons), then Abishai |
| 7. The Lamp of Israel | 2 Samuel 19-21 | The return, Sheba, then the four giants | David, then Abishai, Sibbecai, Elhanan and David's nephew Jonathan |
| 8. The Threshing Floor | 2 Samuel 24; 1 Chronicles 21-29; 1 Kings 1-2 | Araunah, the temple plans, Solomon crowned | David, then Benaiah |

## Playing the men (approved idea, draft details)
The Bible itself keeps David out of many of these fights:
- He stays in Jerusalem while the army besieges Rabbah (2 Samuel 11:1).
- The people won't let him go out to battle: "you are worth ten thousand of us" (18:3).
- His men swear he won't fight again, "so that you don't quench the lamp of Israel" (21:17).

So **David's parts** are choices, mercy, escape, grief and worship. **His men's parts** are most of the fighting.

**The men find Truths and learn (Glen's idea).**
- Each man you play has his own short page: who he is, where he is in the Bible, and what he learned.
- A Truth goes on the page of the man who found it. The two players share everything found.
- At the end of a world, the man's lesson sits beside David's in the Journal.
- What a man "learns" is our own reflection, labeled that way, and tied to a verse.

## What we take from each game (approved idea, draft list)

| From Part One | From Part Two |
|---|---|
| Clear stages that start fast and end with a goal | Connected rooms, doors, secrets, a map |
| Big boss fights | Moments won by not fighting |
| The sling | Sword, shield, spear, staff, swimming, climbing |
| A Journal and a whole song at the end | Truths, David's card, crawls, films, drills, Player 2 |

**How they fit together:** Jerusalem is the connected place you explore (Part Two's way). From its gates you go out on missions, which play as focused stages (Part One's way).

## Jerusalem, the hub (draft)
You come back to the same city in every world, and it changes: hopeful, guilty, abandoned, restored. New rooms open with the story, so it's worth exploring again each time. It also means one set of city art serves the whole game.

## The men grow (approved idea, draft details)
Glen, 2026-12-16: the men start with one jump and level up as the game goes on: a double jump, then gear like a shield or a sword. Every world's plan says what is learned or earned there. The whole plan is in GROWTH_PLAN.md.

## What opens doors (draft)
David already has his skills, so learning new ones can't drive the game. Instead, **each man opens what only he can:** Benaiah breaks and pushes, Abishai sneaks, the priests' sons slip through small places. Once a man has joined, he can be chosen in Jerusalem to reach what was missed.

## The Journal
- **Draft: Psalm 51**, after Psalm 23 and Psalm 57. Its heading ties it to Nathan coming to David. Glen would write the song.
- The psalm starts in World 4. Before that, the Journal holds God's promise (2 Samuel 7).
- **Bible library:** pages for people and places, plus a timeline of David's life, filling in as you meet them. Each page says where to read more.

## Every world has
Crawl, opening film, play, main challenge, Bible finds, Journal page, closing scene.

## Hard passages: Glen decides before each world is built

| Passage | World | Claude's suggestion |
|---|---|---|
| The treatment of captives (2 Samuel 8:2; 12:31) | 1, 4 | Leave out |
| Bathsheba and Uriah (11) | 4 | Honest and simple: David took another man's wife, and had him killed to hide it. Nothing shown |
| The death of David's baby (12:14-18) | 4 | One quiet line and David praying |
| Tamar (13) | 5 | One line: Amnon did a terrible wrong to his sister Tamar, and David was angry but the text tells of no punishment |
| Saul's descendants hanged (21:1-14) | 7 | Leave out |
| David's last orders about Joab and Shimei (1 Kings 2:5-9) | 8 | Leave out; use 2:1-4 |

## Timeline questions
- We follow the Bible's book order and don't claim exact dates.
- 2 Samuel 7:1 says David had rest from his enemies, but wars follow in chapters 8 and 10.
- Chapters 8 and 10 both cover wars with Zobah and the Syrians, and may overlap.
- Chapters 10-12 are one war with Ammon.
- Chapters 21-24 are a closing collection, not strictly in time order.
- The open research questions are in CHAT_NOTES.md.

## The engine (approved direction: built on Part Two)
**Keep:** movement, swimming, climbing, controllers, Player 2, rooms, maps, saves, Journal, crawls, films, drills, credits, test tools.

**Change:**
- One list of stages. Part Two names each region in several places in the code.
- Any man can be Player 1, through one system. Part Two handles Jonathan, Asahel and Abigail each as a special case.
- The men's moves in one shared table for both players.
- Copy only the art this game uses. Part Two's assets are about 1.2 GB.

**Watch out:** Part Two's regions still use some code from Part One's world files (dialog, campfires, size lists). Move those pieces out first, then delete the rest.

## Kept apart from the other games
- Part Two planned a secret Mephibosheth ending. No sign of it was found in the code, and his story belongs to World 2 here.
- Erem's first world also plans a siege of Rabbah. World 4 here tells Uriah's part of it.
