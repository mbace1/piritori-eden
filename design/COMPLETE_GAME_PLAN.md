# The complete game: Piritori → Eden in all its forms

> **The working list is [TODO.md](../TODO.md)** (23 December 2026). It takes the order of the stages below and adds what no plan had found, first of all that weapons and skills never reach a fight.

**Status: proposed, 23 December 2026. The owner has not read it yet.** It widens [ROADMAP.md](../ROADMAP.md) from chapter 1 to the whole game. Where the two differ on order, ROADMAP's §6 release rules still hold, and so do its §5 fight targets, which are proposed and not signed. Nothing here approves story, a new look, a merge or a deletion.

Owner, 23 December: *"Investigate all latest progress with Piritori versions, and by association Toko Move. Plan carefully how to make the complete game in it's many forms."* And: *"It lives on Suds Jack hub for now."* Then, the same day: *"can you start godot version here too?"*

How it was made: nine agents read both repositories, every branch, every ruling, and played both games in a browser. 142 claims were checked: 110 held, 31 were corrected, 1 could not be checked. Four plans were drafted, two judges scored them, and one agent attacked the merged result. Its fixes are in this version. A second reader then checked about 66 statements against the code and the rulings; the twelve that failed are corrected here. **Nothing was tested on a real phone, and nobody is on record as having finished either game.**

## 1. Where it stands

| | |
|---|---|
| Live on the hub | Piritori Act I v4.104 (9 November), Toko Move v3.30 (12 November). Neither has moved since. 51 of the last 54 hub changes were Toko Drop 2.0. |
| Act I, as ruled | Four chapters in a row, about ten days each, the last about twelve. **One of the four exists.** |
| Honest progress | **Act I about 24%. Chapter 1 on its own about 49%.** ROADMAP's 50% counted only the ten days that exist. |
| Does it break? | No. All 20 blocks play, no page errors, 36 of 36 node suites pass. |
| Can a newcomer win? | **No.** Following only the lit button earns €0 of the €400 and misses the shipment. |
| Where is it on the hub? | **Last of the 25 active cabinets**, under its own old test build and its old Godot build. The floor sorts newest first and Piritori's row has no date. |
| Finished but not live | The shipment night you ruled on 9 November ("A choice, odds shown", "Keep €400"). It merges cleanly and passes. |

## 2. The forms

One game, one source, several doors. Everything lands on the web first; every other form follows.

| Form | Today | Plan | Complete means |
|---|---|---|---|
| **Browser, phone upright** (the hub) | Live, chapter 1 of 4 | **Lead.** Every change lands here first | Four chapters in one save, four real endings, Finnish and English |
| Sideways phone, big screen, controller | Good at 1920×1080 with a mouse. Sideways the map is 172 px high. A controller works only in fights | Same build, another layout | Chapter 1 played through each way |
| The 9:16 meeting view | On a branch. 11 of 16 meetings use stand-ins, 3 lack a background, 7 of 11 checks fail | Repair, film a clip, then the owner decides | Every meeting is one scene with one speaker |
| The 2D fight board | Runs campaign fights when a phone cannot start 3D | Every fight step is tested on it too | Same fights, plainer picture |
| Night Shift card on the hub | Opens the September build, which shares the campaign's save and can mark campaign crew missing | Keep the card (ruled 13 September), today's fights, its own save | Never touches a campaign |
| Toko Move on the hub | Live, v3.30 | Its own session; published before Piritori (ruled 24 October) | The November rules hold (Suds-Jack PR #646, not merged) |
| Toko Move on itch | Package passes 15 of 15 checks. **Not uploaded, on the owner's word** (8 November: it is played on the hub cabinet) | Nothing until the owner says so | A public page |
| 45-second round in the hub's coin run | Neither game is in it | One Toko Move job. A Night Shift round only once its load is measured | Leaves no trace in any save |
| Offline on a phone | Neither game | One generated file list, with a size limit | A game day in flight mode |
| Store version, "Toko Move: Piritori" | A name and a ruled order (24 October) | After Act I is complete | Own adult rating, opens a hub save |
| Godot, desktop and TV | **Started again 23 December** (ruled). It stopped at v4.71, 33 versions back. Night Shift now plays there | Beside the web, never ahead of it: the web decides, Godot reproduces. Order in 6.3 | Same results as the web, on a controller |
| Act II, Kalle's years | Setting and cast only | Outline only until Act I is done. Same game, same save | Four more chapters |

Not forms of this game: TURF, Toko Trip, Toko Live, Radio Free Helsinki. No shared engine between Piritori and Toko Move, with one exception ruled on 25 December: *"We still need the Toko Move map absolutely."* Its map is copied into Piritori with its source named, and neither project changes the other's files.

## 3. The road

Sizes are S, M, L. **Ruled** rests on an owner answer. **Notes** rests on a producer agent's summary of what the owner said (PR #135, PR #646) that the owner has not read back. **Proposed** is ours, and one "no" undoes it. **Owner** waits for a yes.

### Stage 1. Chapter 1 is safe, clear and winnable

| # | What the player notices | Work | Done when | |
|---|---|---|---|---|
| 1.1 | **On the last night I pick who goes and which way, and see the odds before I pay.** | Release `g2/shipment-night`. Odds and RUN IT on the first phone screen (today 1146 and 1346 px down an 844 px screen). Show what the night leaves. In the same release: a date on Piritori's hub row so it stops sorting last, and the map data credit on screen. | Odds and RUN IT visible at 390×844. A real save from day 9 and day 10 loads and plays it. A test fails if €400 is ever spent without the odds. | Ruled, M |
| 1.2 | **Nobody loses a game.** Starting over asks first. | BEGIN asks, and keeps one backup in its own slot. CONTINUE is the lit button. The old Night Shift card can no longer write into a campaign, tested by opening the old link directly. Then the save-upgrade step, before any content is renamed or removed (adding fields is safe). | A save from the start, middle and end survives. After BEGIN the old game can be brought back. | Proposed, M |
| 1.3 | **My first trade, shown, and it counts.** "€X of €400 by night 10" on the map. | The lit button leads one full trip, goes quiet, and comes back only when I am behind. The scripted first sale (€68) starts to count; today it does not. TRAVEL, BUY and SELL where Aatami stands. The arrival message stops covering the buttons for 3.2 seconds. | A bot that only presses the lit button earns €400 **and holds** €400 on day 10. Tested on one exact run per play style: outside the fights every run of the ten days is identical today, so averages over many seeds prove nothing. | Proposed (the €400 is ruled), M |
| 1.4 | **I tick who goes. Badly hurt people stay home unless I insist.** | One shared rule for job, road and mission fights: ticked means only ticked. Today the code adds unticked people back. Aatami is fixed in chapter 1 (ruled). Say what happens when too few can go. Help drops from about 440 words to under 120. | The fight holds exactly the people ticked. | Proposed (Aatami is ruled), M |
| 1.5 | **Hurt people can heal.** | A small standing treatment: a place, a price, a rest. Today no wound ever heals: the one treatment in the game (day 7, €80) turns a badly hurt person into a hurt one, and there it stops. It must come before 1.7 adds fights. | A hurt crew can recover inside the ten days. | Proposed, S |
| 1.6 | **Careful fighting pays.** | One pitch with measured options, promised in ROADMAP on 8 November. Careful play is worth about 5 points today; ROADMAP proposes 15, not signed. | The owner picks the option and the number; the option reaches it. | Owner, M |
| 1.7 | **Every day has a job I may take.** | A job cannot sit beside the story today: it uses up the block and replaces the scene, so only days 8, 9 and 10 have any. First build a side job with its own record, priced like a trip (30% of a block). Then days 3 to 7. Days 1 and 2 last: Aatami is alone and a fight needs two, so that needs an earlier hire or a one-on-one fight. | On each day a job fight can be **started** with the crew the player has. Never more than two fights a day. All 17 scenes still reachable. | Ruled (jobs daily), price proposed, L |
| 1.8 | **Money I can feel.** | One line each evening: what tomorrow costs. Pay the debt any time. A missed payment changes how someone treats you; today it is only a log line. No new debt story without a greenlight. | A player who does one detour stays above €0. The bots are also run losing their fights. | Proposed, from the design document, M |
| 1.9 | **My choices answer back, and the chapter ends on a question.** | Three small releases: plain words instead of raw codes and repeated forecasts; a second way into the Thursday case, whose board stops giving its answer away at zero clues; an ending of three facts, one question, one button. Replies for the 60 choices come as one numbered pitch. | No raw code and no repeated forecast in 20 blocks. The ending fits one phone screen in all four results. | First ruled, rest proposed, M |
| 1.10 | **People play it.** | The owner plays after 1.4. Five people who have never seen it play after 1.9 and send the PLAYTEST NOTES. Someone has to find them; an agent cannot. | Proposed bar: 4 of 5 can say the goal, 3 finish, 3 want chapter 2. **If fewer than 3 want it, rework the fight and the story before chapter 2.** | Owner, S |

### Stage 2. Toko Move, in its own session, at the same time

It is published before Piritori (ruled 24 October). This lane sends briefs and never edits that folder.

| # | What the player notices | Work | |
|---|---|---|---|
| 2.1 | The parcel tells me its rule before I take it. | The "no walking" rule exists but is hidden, and the clock ignores it: 28 / 35 / 45% of those jobs (medium / hard / night) have no on-time route without a taxi. Show it, and set a fair clock. | Proposed, M |
| 2.2 | Say no, and I get home. | The rule "side tracks are the only real way to fail" is **not true today**: a courier who refuses every side job still fails about 10 to 40% of HARD and 15 to 56% of NIGHT runs. One release, never split: late parcels cost pay and not the run, a longer shift, a looser clock, and side jobs that can really lose the parcel. Simulate the whole set before promising numbers, and say what ends the Long Shift. | Notes, L |
| 2.3 | It is on itch. | **Not now** (8 November). The package is kept ready: on the day the owner says so it needs a price, one phone pass, and a native read of the Finnish or a draft label. | Owner, S |
| 2.4 | One Toko Move job in the coin run. | Saving switched off, which does not exist yet. | Proposed, M |
| 2.5 | Jobs come through a snarky app; seasons; stars unlock rules. | Three releases. The four Dispatch cards become app messages, including "one for the east". That one line is all that points to Piritori today; nothing in the game links there. The owner sees that wording. | Notes, L |
| 2.6 | I start to suspect what I am carrying. | One page to the owner first. | Owner, L |

### Stage 3. Every screen, two languages

| # | What the player notices | Work | |
|---|---|---|---|
| 3.1 | The morning news is about me. | Ten bulletins from what the save already remembers; today there is one. Toko's sounds come in (yes on 22 October). | Ruled, M |
| 3.2 | The map shows my goal, a dealer I know, and "?" for a chance. | Marks first, then the controller in the city. The owner's own answer was "surprise until we may add indicators"; the marks come from the later notes. | Notes, controller proposed, M |
| 3.3 | It works sideways. | The 8 November ruling keeps a 9:16 frame even on desktop. In that frame a sideways phone leaves the map 232 px wide. Needs one answer: does the frame also hold the map and the fights? | Owner, M |
| 3.4 | A meeting fills the screen. | The 9:16 view, repaired beside everything else. Replacing the old look is ruled (8 November). The merge still needs a yes, because it removes 414 files and swaps Arvo's face for a name badge. Until then 1.9 changes words only, not the old meeting layout. | Owner, L |
| 3.5 | The whole chapter speaks Finnish. | Text ids and buttons first, then days 1 to 5, then 6 to 10. About 7,000 words, labelled a draft until a native reads it. | Ruled, L |

### Stage 4. Chapter 2, The Route (days 11 to 20)

The chapter's shape is in the design document (§16.5): a neighbourhood seller, a first runner, Toko's information market, the McCormicks' debts. The case in it, "The Man Who Never Arrives", has waited for a yes since 30 September.

| # | What the player notices | Work | |
|---|---|---|---|
| 4.1 | *(4.1, 4.2 and 4.3 go live as one release.)* Once three of my crew can fight, Aatami is on the phone. | The shot caller. He leaves the fights in chapter 2 by your 26 October ruling, so his new role has to ship **with** day 11, not later. Three calls are suggested in `C19_SHOT_CALLER.md` and wait for a yes. | Owner, M |
| 4.2 | I wake up on day 11 with my crew and my weapons, €160 and an empty stash. | The chapter turn is written and tested but never used. It opens together with three new fight jobs and a goal that is not money, and only when days 11 to 15 are there to play. Finished saves from the three wins must open it (29 December: missing the boat fails the chapter). | Owner, L |
| 4.3 | Days 11 to 15. | Three openings, one per win. Day 15 ends the release on a scene that says more is coming. | Owner, L |
| 4.4 | Days 16 to 20: the case and the raid. | The second release. A second case board, and a chapter that can end in a fight (about 80% should, 23 August). Today only an operation can end one. | Owner, L |

### Stage 5. Chapters 3 and 4

- **5.1 One page for the rest of the story.** One line per day for chapters 3 and 4, and a four-chapter outline for Act II. It goes to the owner right after the chapter 2 answer; it needs nothing built. *Owner, S.*
- **5.2 Chapter 3, The Supplier,** in two halves, with the Jade raid. *Owner, L + M.*
- **5.3 Chapter 4, The Exit,** in two halves: a way to Pasila and about 12 new jobs, then the move and the four endings. *Owner, L + L.*
- **5.4 Go back to an earlier chapter.** Your 22 August ruling keeps people, gear and upgrades and resets money, so it is its own step and not a loaded backup. *Ruled, M.*
- **The recipe, estimated from chapter 1:** 17 scenes, 60 choices, 4 openings, 6 to 8 jobs, about 12 road events, ten bulletins, one case, one finale; about 5,000 words in each language. If chapter 3 needs new engine work, fix the recipe first.

### Stage 6. Other shelves

- **6.1 Offline on the hub:** any time after Stage 1, with a size limit (the folder is about 89 MB). *Proposed, M.*
- **6.2 The store version:** after Act I, with a "move my save" code. Whether the contract covers the name "Toko Move: Piritori" is not in any repository. *Owner, L.*
- **6.3 Godot runs beside every stage** (ruled 23 December; it used to wait for chapter 2). *Ruled, L.* In order:
  1. **Night Shift:** the rules, proved on whole fights recorded from the web; then a fight you can play with a controller, a mouse or a finger. *Under way; `VERSIONS.md` says how far.*
  2. **What the web changed between v4.72 and v4.104** and Godot does not have: wounds that last, the park as a place to fight in, the job strip, the shot camera, the playtest notes. (Trips at 30% of a block and Aatami's place in the fights have crossed.)
  3. **Every web release after that crosses in its own `### Port` block,** so the gap does not grow again.
  4. **The hub's Godot card** opens an August build (110 MB). It is replaced once the new one has been seen working on the owner's phone: that build showed a black screen there.
  - It costs time the web would have had. If the two compete, Stage 1 wins.
- **6.4 Act II.** *Owner, L.*

## 4. The percentage, re-based

The scores are a judgement. A score rises only with a number, a live link or a person's verdict. A stand-in earns at most half its row.

| Act I, four chapters | Weight | Today | Why |
|---|---|---|---|
| Chapter 1, whole and fair | 20 | 11 | All 20 blocks play; the guided path earns €0 |
| Fights | 10 | 6 | Varied, but careful play is worth 5 points; 15 is proposed |
| Saves and the turn between chapters | 10 | 2 | The turn is never called; BEGIN erases without asking |
| Chapter 2 | 14 | 0 | Pitched, not built |
| Chapter 3 | 12 | 0 | One line |
| Chapter 4 and the endings | 15 | 0 | One line |
| Finnish and English | 6 | 1 | Buttons only |
| Look and screens | 8 | 4 | Upright and 1920×1080 only |
| Played by people | 5 | 0 | No play on record |
| **Total** | **100** | **24** | |

Rough guesses for later: about 40 after Stage 1, 45 after Stage 3, 60 after Stage 4. With no answer on chapter 2 it stops near 45. Act II, Godot, stores and Toko Move are not in this number.

**Chapter 1 on its own: about 49%.** Plays through 18 of 20 · a newcomer reaches the goal 6 of 20 · fights 12 of 20 · story and ending 6 of 15 · look and screens 6 of 10 · Finnish 1 of 5 · accepted by a person 0 of 10.

## 5. What we will not do

- Bring back corners, TURF or a third fight engine. Change the €400. Rename the save (it would erase every player's game).
- Merge `g4/act1-bot`: it deletes 93 design files. Copy its report and tool instead. Merge PR #132 on its own. Merge Suds-Jack PR #629: it would put the live game back to v4.84.
- Write story before a yes: chapters 2 to 4, the Night parcels, Act II.
- Open days 11 to 20 while they are empty.
- Delete old builds or close PRs without the owner's word. Two checks and the version script still use the September fight folder.
- Ask again what is already answered. The rulings are in `DESIGN_AUTHORITY.md`; read it first.

## 6. The weakest points

1. No person is on record as having finished either game. Bots show where a player gets lost, not whether it is fun.
2. Without an answer on chapter 2's story, Act I stops near 45%.
3. Three lanes at once (web, Godot, Toko Move), while nearly all recent hub work went to Toko Drop 2.0.
4. Everything marked **Notes** comes from a producer agent's summary that the owner has not read back. Each step names what it rests on, so one "no" undoes only that step.
