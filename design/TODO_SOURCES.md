# Where the to-do list comes from

**This is evidence, not a second list.** What to do is [TODO.md](../TODO.md). Do not add work here and do not tick anything here; it is a picture of 23 December 2026 at `336ac60` and will age.

Five parts were read. Four readers wrote the tables below, each working alone, so the same thing can appear in two of them. The first part was read by the producer. Everything was read only: nobody ran, played or listened to anything for it. `<hub>` is the site's checkout.

## Part 1: the roadmaps and build plans

Read: ROADMAP, design/COMPLETE_GAME_PLAN, design/STATE_MACHINES, design/G4_CHAPTER_BOT, design/UI_DIET, STORY_PITCHES, the H1 to H5 papers, CLAUDE_MAP_MISSION_NEXT_STEPS, POST_C18, OPTION_C, FIRST_TWO_MINUTES, the playtest audit, the M1 and M2 plans, HUB_RELEASE, UI_LANTERN_NOIR, PHASING, JS_BUILD_CATCHUP, BRIEF, and the release notes from v4.90 on.

| Line in TODO | What the plans say | Looked up in |
|---|---|---|
| 3 | Not in any plan: the title says "Seven days" | `web/index.html`, `web/js/v3/app.js:368` |
| 3 | Not in any plan: "Offer €10 and future work" puts the person on `temporaryCrew`, which `deployedCrew()` never reads, and takes nothing | `web/js/v3/state.js` |
| 4 | COMPLETE_GAME_PLAN 1.1; owner, 9 November: "A choice, odds shown", "Keep €400" | branch `g2/shipment-night` |
| 5 | COMPLETE_GAME_PLAN 1.2; STATE_MACHINES M25 (a version mismatch silently starts a new game), M13 (one battle can overwrite another) | `web/js/v3/app.js:2548` |
| 6 | COMPLETE_GAME_PLAN 1.3; the chapter bot | `design/G4_CHAPTER_BOT.md` |
| 7 | COMPLETE_GAME_PLAN 1.4 and 1.5 | `web/js/v3/app.js:306`, `state.js:269` |
| 8 | Not in any current plan | `web/crew-run/campaign-adapter.js:26`, `run.js:22-36` |
| 9 | ROADMAP §5 (rounds 2.8 against a target of 4 to 6; somebody down 37% against 20 to 30%; walk-out getaways 76% against under 50%), COMPLETE_GAME_PLAN 1.6 | not measured again |
| 10 | COMPLETE_GAME_PLAN 1.7; the chapter bot can finish without one fight | `content/` |
| 11 | COMPLETE_GAME_PLAN 1.8; that prices never move is not in any plan | `web/js/v3/state.js` (`transactOffer`, `offerPrice`) |
| 12 | COMPLETE_GAME_PLAN 1.9 | see part 2 |
| 13 | COMPLETE_GAME_PLAN 1.10; every release since v4.81 says "owner played: pending" | release receipts |
| 14, 15 | Not in any current plan: `load_game` is only called by a test; the goal text is wrong in three languages | `godot/`, `godot/locale/ui.csv:390` |
| 41 | UI_DIET step 3 | `design/UI_DIET.md` |
| 48 | STATE_MACHINES M4 next, M5 to M9 after it, M10 to M28 ranked; small leftovers in M1 (no retry when a save cannot be read), M2 (about 45 direct writes of the mode), M12 (time at Toko's counter is never charged), M19 (a pinned route cannot be unpinned) | `design/STATE_MACHINES.md` |
| 51 to 55 | COMPLETE_GAME_PLAN stages 4 to 6 | |

Dropped or held by a ruling: corners (30 September), The Empty Van and Case Files (never greenlit as builds), Dead Money (held for a later chapter), Ink After Dark (only if asked for).

## Part 2: design and story

## Part: design documents

Checked against this repository (main; v4.106 was committed while this was written), 23 December 2026. Read only.
Documents: DESIGN_AUTHORITY, DESIGN_LOCKS, DESIGN_NOTES_2026-09-13, GAME_DESIGN_DOCUMENT (GDD), UX_SPEC, MARKET, NEGOTIATION, MISSIONS, PEOPLE, NARRATIVE, ACT_I_NARRATIVE, CONTENT_HANDOVER, NEWS_SOURCE_LEDGER, MAP, TRANSIT_LAYERS, STAGE_SPEC, content/README, content/ERA1_VERTICAL_SLICE.

"Plan 1.5" and the like mean the row in `design/COMPLETE_GAME_PLAN.md` that already covers the item, so the merge can join them. **NEW** means that plan does not have it.
Nothing was run: every finding is from reading code and data. Code paths are inside `web/js/v3/` unless they say otherwise.

### The table

| status | item | why it matters | source | evidence | size | area |
|---|---|---|---|---|---|---|
| OPEN | **NEW.** A weapon you buy or win never arms anyone. Bats, knives and the handgun go in the stash and can only be sold again. | The shop sells something that does nothing. "Toko can sell early weapons" was the owner's own ask. | DESIGN_AUTHORITY.md:234; DESIGN_NOTES_2026-09-13.md:29 ("gear up") | `web/crew-run/campaign-adapter.js:64,73`: a fighter's weapon is read from the authored person record. `state.js:511-519` says the stash is for fencing. `run.js:22` refuses a weapon change in a campaign | M | fights |
| OPEN | **NEW.** The skills, traits and aptitudes a person has do nothing in a fight. Only two perks work: harder hits and more health. | The player picks skills at every level-up and never feels one. | UX_SPEC.md:1056 ("A level is FELT"); PEOPLE.md:69 ("Every trait is a behaviour"); GDD:1162-1194 | `web/fight-module/tactics.js` reads `harmBonus` only; `web/crew-run/run.js:35-36` adds health. The skill rules live in `resolver.js`, the old board | L | fights |
| OPEN | **NEW.** "Offer €10 and future work" (day 2, night) hires nobody and takes no €10. | The card then shows him as hired. A promise the game breaks on the second night. | GDD:179-191 (choices change play) | content choice `hire-cheap` in `enc-runner-at-tram-stop`: effects are `recruit-temporary` and a relationship change, no cash. `deployedCrew()` reads `state.recruited` only (`state.js:263-273, 1136`) | S | story |
| PART | **NEW.** Prices never move where you trade. Each place pays one fixed sum. The price table that changes daily, fills up when you sell a lot, and gets better when you know people is only a picture. | The market is half of the game's promise. | MARKET.md:39, 182, 414; GDD:2010-2048 | `state.js:1276-1309` pays the five fixed offers (45 to buy; 68, 74, 78, 85 to sell). The live model is only drawn (`app.js:1220`); your sales are noted (`app.js:2382`) and only change the picture | M | city |
| PART | **NEW.** Toko's €6 price tip does not match what you are paid, and can name a place that has no buyer. | The player pays for information that is wrong. Goes away when the row above is fixed. | DESIGN_AUTHORITY.md:230; GDD:616 | `toko.js:34-42` takes the best row of the live table; only four places have a buyer | S | city |
| PART | **NEW.** Only 20 of the 89 things the game remembers about your choices are ever read again. The day 9 alliance with a family changes nothing on shipment night. | "The city remembers" is a pillar. The owner ruled that the days before the end buy your odds in it. | GDD:214, 2306-2317, 2339-2341 | search of all effects and requirements in `content/` and all of `web/js/v3`; the shipment reads crew count, arrests and a roll (`state.js:875-885`) | L | story |
| PART | **NEW.** The four missions are briefings, not journeys with steps. The named risks (smell, bulk, being known, a dry street) never happen. | A mission is meant to be several places with a decision at each. | MISSIONS.md:94, 119, 160; GDD:2292-2304 | `missions/model.mjs` is imported nowhere in `web/js/v3`; `app.js:1548` prints the steps as text | L | story |
| PART | Shipment night: choose who goes and which way, with clean, messy and lost odds shown before you pay the €400. | The ending of chapter 1. Today it is one button with no odds. | DESIGN_AUTHORITY.md:26-27 | main: one run/let go/sell slot choice. Built on `origin/g2/shipment-night` (9 November), not merged. Plan 1.1 | M | story |
| PART | The first scripted sale (€68) does not count toward the €400, so following the lit button earns €0 of the goal. | A new player who does as told cannot win. | GDD:706-755 | the `cash:+68` effect does not call `recordChapterIncome`. Plan 1.3 | M | story |
| OPEN | Wounds never heal. | Every fight makes the crew worse for good, and more fights are planned. | GDD:1048-1056 | the crew table has no recovery step (`state.js:779`). Plan 1.5 | S | fights |
| PART | A fight on offer every day, at most two a day. Today jobs are only on day 8 night, day 9 and day 10. | Fights are the best part and arrive in the last third. | DESIGN_AUTHORITY.md:240; GDD:2284-2304 | three `door` entries in the schedule, 16 job templates. Plan 1.7 | L | fights |
| PART | People you did not tick are sent to the fight anyway. | The player's choice is ignored, and hurt people get hurt again. | UX_SPEC.md:581; GDD:987 | `deployedCrew()` puts unticked people back (`state.js:269`). Plan 1.4 | S | fights |
| PART | The €75 (day 4) and €150 (day 7) debt payments only write a log line. The debt can be paid down once, by one choice on day 7. | The opening tells the player to fear these dates. | GDD:648-656; UX_SPEC.md:593 | `settleNight`, `state.js:1257`; opening text `app.js:394`. Plan 1.8 | M | city |
| OPEN | BEGIN erases your saved game without asking. | One tap on the title screen can lose ten days. | UX_SPEC.md:894 | `app.js`, begin button; only the pause menu's "start over" asks. Plan 1.2 | S | UI |
| PART | Chapter 2 and the turn into it. The turn (crew and weapons stay, €160, empty stash) is written and never used. Most chapters should end in a fight, and only a shipment-type ending exists. | The story stops at day 10 with "opens in a later build". | DESIGN_AUTHORITY.md:239, 28; ACT_I_NARRATIVE.md:27; GDD:2096-2342 | `turnChapter` is imported nowhere (`app.js:30`); content has one chapter. Plan 4.2 to 4.4 | L | story |
| OPEN | The shot caller: from chapter 2 Aatami directs by phone and three of his people fight. | Ruled for chapter 2, so it must ship with it. His suggested rules wait for a yes. | DESIGN_AUTHORITY.md:95-99, 128 | no caller seat in `web/crew-run`; `design/C19_SHOT_CALLER.md` is a proposal. Plan 4.1 | M | fights |
| OPEN | News every day, about what you did yesterday. | There is one bulletin in the whole game. | GDD:2242-2280; UX_SPEC.md:721-797; NEWS_SOURCE_LEDGER.md | `content.news` has length 1. Plan 3.1 | M | story |
| OPEN | Phone messages and calls, a place to get online, and an unread mark. | A 2003 phone is in the bag and never rings; clues have no way to find you. | GDD:446-459; UX_SPEC.md:132-141, 728 | no message screen or badge in `app.js`; "SMS" appears only as text in content | M | story |
| OPEN | Arvo reads the news as his paper cut-in, with several looks and movements. | The owner calls him the most important speaker. He still appears as the old 3D figure. | DESIGN_AUTHORITY.md:66-70, 85-89 | his cut-in opens only with `?cutin=arvo` (`app.js`, `CUTIN_SCRIPT`). See conflict 3 | M | art |
| OPEN | The hooded lady: a stranger who turns up in random places with information. | Named by the owner; a face the city does not have. | DESIGN_AUTHORITY.md:61-67 | no art id in `art/v3/manifest.json`, no scene in content | M | story |
| PART | Meetings fill a tall 9:16 scene with the words over it. All 16 are built, not merged. | The owner approved building it, and the branch says that is not a yes to merging. | DESIGN_AUTHORITY.md:29 | `origin/feat/meetings-scene-view` (9 November). Plan 3.4 | L | UI |
| PART | Six story scenes show plain shapes instead of a picture. Three pictures that fit are already in the game's files (bank counter, Harju pitch, Jade front). | The first sale, the bank and the Jade window look unfinished. | DESIGN_AUTHORITY.md:641-647; content/ERA1_VERTICAL_SLICE.md:63 | no `scene_asset_id` on `enc-first-sale`, `enc-runner-at-tram-stop`, `enc-bank-counter`, `enc-jade-window`, `enc-courtyard-last-call`, `enc-pasila-ledger`; plates are in the manifest | S | art |
| PART | Two fight places have no scenery (Mäkelänsilta, Siltasaari) and Suvilahti borrows a stand-in. | Fights there happen on a bare stage. | STAGE_SPEC.md:50; GDD:1082 | `content/places-v1.json` | M | art |
| OPEN | **NEW.** The title card says "Seven days", and a late message says "The seven days are over". The chapter is ten days. | The first sentence of the game is wrong. | GDD:2134; DESIGN_LOCKS.md:352 | `web/index.html:59`; `app.js:368` | S | UI |
| OPEN | **NEW.** Old or missing place texts: Jaska is described at the wrong place, Sörnäinen harbour is called "a distant teaser" though the ending is there, two places have no text, one scene has a fallback title. | The map lies about where people are. | ACT_I_NARRATIVE.md:25; DESIGN_AUTHORITY.md:235 | `app.js:966-982, 1078`; `board.js:103-107` also gives Jaska's discount at his old address; the Jade plate still says Linjat | S | UI |
| PART | **NEW.** The journey card says a walk costs no money and does not turn the block, and never says it uses one of your three trips. | Written before the 30% ruling. The rule is shown only as three dots in the top bar. | DESIGN_AUTHORITY.md:100-102 | `app.js:948` against `state.js:571-583` and `app.js:488-493` | S | UI |
| OPEN | Credit for the tram and street data on screen (HSL, OpenStreetMap). | A licence condition, and the game is public. | TRANSIT_LAYERS.md:282, 883 | no credit found in `index.html`, `app.js`, `pause.js` or the styles. Plan 1.1 | S | release |
| PART | Finnish. About 35 button labels are Finnish; all story is English. | Finnish and English were locked as complete languages. | DESIGN_LOCKS.md:327; UX_SPEC.md:874 | `app.js:60-127`; the game itself says "UI FI / TARINA EN (ALFA)". Plan 3.5 | L | story |
| PART | Night Shift in Godot. Missing there: the park, wounds that last, the job strip, the shot camera, playtest notes, rivals' and places' names in Finnish and Japanese. | Godot reproduces the web; it stopped 33 versions back. | DESIGN_AUTHORITY.md:13-20 | `VERSIONS.md` v4.104 "not there yet". Plan 6.3 | L | godot |
| OPEN | Paper Toko and the talking cut-ins in Godot. | Godot still shows the old 3D Toko. | DESIGN_AUTHORITY.md:182, 87 | in `godot/` they appear only in the copied art list, in no script | M | godot |
| PART | Doing well draws attention: a robbery, the police, a rival looking for you, a friend's warning, a new job. | "The bigger the score, the louder the possible echo." Today only Kello's weekly cut and the families react. | DESIGN_NOTES_2026-09-13.md:35-55; GDD:554-576, 1474-1534 | pressure only sets a fight's starting heat (`outing.js:106`) and route traffic | L | city |
| OPEN | Ways through the city that differ: a tram that is slow and safe, a night crossing that is fast and seen, busy stops, closed lines. | Every trip costs the same, so the map has no decision in it. | MAP.md:401-480; UX_SPEC.md:771 | every trip is 3 of 10 (`state.js` `TIME`); no closures or stop character in the code. See owner question on MARKET 5 | L | city |
| PART | Being drunk, stoned, armed or in a crowd changes how you are seen. | Computed and shown as one line; it never does anything. | MARKET.md:308-412 | `state.condition` is never set (read in `board.js` around line 125) | M | city |
| PART | A door that is lit when the person is in, with opening hours, and a place of his own for Arvo. | The city is a list of places that are always open. | DESIGN_AUTHORITY.md:324-329; GDD:54-80, 833-875; MAP.md:16-25 | `visits.js:3` opens a visit by story step only; no hours in content; Arvo has no site in `map/kallio-era1-2003-v1.json` | M | city |
| OPEN | Harm to the city: far away in chapter 1, with a face later. | A stated spine of the story. The number is set once and never changes. | GDD:2052-2092, 674 | `cityHarm` at `state.js:59`, never read or written again | M | story |
| OPEN | **NEW.** The stash house you win with a clean shipment does nothing. | "Big purchases are goals too." | GDD:2165-2169 | put in `state.upgrades` (`state.js:885`); only the unused chapter turn reads it | S | city |
| PART | Talking your way out of a fight, and a crew member speaking for you with options of their own. | Only the old board could negotiate; a Night Shift fight ends by force or by leaving. | NEGOTIATION.md:85-250; GDD:1196-1208 | no talk action in `web/crew-run` or `tactics.js`; scenes can require a role but not pick a speaker. The day 6 trade offer just starts the fight | L | fights |
| OPEN | The rival boss shouting from a corner as a fight opens. | Ruled in August; gives rivals a face. Comes naturally with the shot caller. | UX_SPEC.md:1019 | no such panel in `web/crew-run` | M | fights |
| OPEN | Dangerous fights with a reward of their own: a unique weapon, a person, a way in. | A won fight pays ordinary weapons to sell. | DESIGN_NOTES_2026-09-13.md:57-61 | `outingSpoils` in `outing.js` takes what the fallen carried | M | fights |
| OPEN | Lasting marks on people: shaken, scarred, close to someone, dead. A person hurt in Night Shift is only hurt, missing or arrested. | Attachment to a crew was the point of having names. | GDD:1031-1060 | no bond, shaken or scar state in `state.js`; the fight receipt has no death (`campaign-adapter.js`). Whether Night Shift should kill is not written anywhere | M | fights |
| OPEN | Growing with a faction, team or area: unlocks you build up. | The long reason to pick a side. | DESIGN_NOTES_2026-09-13.md:65-78 | standing has rungs from Friendly to Vendetta (`standing.js`) and unlocks nothing | L | city |
| OPEN | The map shows your goal, dealers you know and "?" for a chance. | Tells the player where to go and why. | DESIGN_AUTHORITY.md:38 | no such marks in the map code. See conflict 1. Plan 3.2 | M | UI |
| OPEN | Map panel for a place with three tabs (people, goods, jobs), prices in markka on a tap, a legend with the active jobs, and a fit/layers button. | The owner's own spec of 24 August. | UX_SPEC.md:334-390, 282-304 | none of these in `app.js`; place panel is one card. Codex owns this screen | M | UI |
| PART | A phone held sideways, and a sound layout on tablets. | The map is about 172 px wide on a sideways phone. | UX_SPEC.md:82, 260; DESIGN_LOCKS.md:347 | number from the current plan, not measured here. Plan 3.3 | M | UI |
| OPEN | Controller in the city. | Works in fights only. | UX_SPEC.md:854; GDD:1700 | `getGamepads` only in `web/fight-module/main.js`. Plan 3.2 | M | UI |
| OPEN | Bigger text, high contrast, the map as a readable list, less rain. | Locked accessibility list. | UX_SPEC.md:874-892; GDD:1695-1706 | no setting for any of these; reduced motion and keyboard do work | M | UI |
| PART | Sounds for a message arriving, the news starting, a shop opening or closing, something running out, a person gone. | The city has six sounds and none of these. | GDD:1675-1691 | `sound.js`: bed, bell, till, steps, sting, arrival. Toko's sounds are plan 3.1 | S | sound |
| PART | Toko also makes introductions and takes uncertain bets. | He sells a bowl and a bat; the bet exists once, on day 3. | DESIGN_AUTHORITY.md:230; GDD:1250 | `toko.js` has the bowl and the weapons only | S | city |
| OPEN | Nobody has played it for the record: the 12 questions for playtests, and the screen-by-screen acceptance table. | The design says no production work before these are answered. | GDD:1880-1899; UX_SPEC.md:957-984 | no recorded result found. Plan 1.10 | M | tests/tools |
| UNSURE | Looking and using things in a scene (marked objects, a USE verb). | LOOK AROUND exists, objects to touch do not. | DESIGN_LOCKS.md:57; UX_SPEC.md:441-465; GDD:777-828 | settled by the answer on the 9:16 meetings: does that view replace objects you touch? | M | UI |
| OPEN | Three greys and three map colours differ between the art bible and the Godot palette. | Small drift; the document calls it low priority. | DESIGN_LOCKS.md:447-456 | not re-measured | S | art |
| OPEN | Mark the old documents as history (list below). | Two of them outrank the current plan and describe another game. | DESIGN_AUTHORITY.md:523-546, 563-602 | read in full | S | docs |
| OWNER | Are the new fight people right? | The stand-ins stay until this is answered. | DESIGN_AUTHORITY.md:11 | question 1 below | S | art |
| OWNER | Arvo's and Aatami's paper figures. | Semi-approved; Aatami's is already used in talks. | DESIGN_AUTHORITY.md:81-82 | question 2 | S | art |
| OWNER | Approve the pictures marked "semi-approved". | Docks, courtyard, bank, Harju, Jade front, weather, props. | DESIGN_AUTHORITY.md:637-647 | question 3; `art/v3/manifest.json` | S | art |
| OWNER | Read back the producer notes of 10 and 11 November. | The plan leans on them (four chapters, map marks, place identity). | DESIGN_AUTHORITY.md:32-40 | question 4 | S | docs |
| OWNER | The answers still waiting from 26 October. | Chapter 2 cannot start without them. | DESIGN_AUTHORITY.md:102-106 | question 5 | S | release |
| OWNER | Rewrite "chapter finished" list with the owner. | The gate for Act II still describes the August game. | DESIGN_LOCKS.md:336-353 | question 6 | S | docs |
| OWNER | Nine market questions. | Some decide what the market fix has to do. | MARKET.md:602-623 | question 7; two more in that list were answered on 24 August | S | city |
| OWNER | Three mission questions. | Needed before missions get steps. | MISSIONS.md:242-256 | question 8 | S | story |
| OWNER | Two people questions. | Do people change; does a nickname matter. | PEOPLE.md:118-127 | question 9; the third is answered in code: three new people a day | S | story |
| OWNER | What crosses a chapter besides people and weapons. | Needed for the turn into chapter 2. | GDD:2227-2230 | question 10 | S | story |
| OPEN | **Later: chapters 3 and 4 of Act I**, with the Jade raid and its payback, the final return of Jaska, Toko and Arvo, and the four Pasila endings (today only a forecast). | One line each exists. | DESIGN_AUTHORITY.md:28; ACT_I_NARRATIVE.md:36; GDD:963-981, 1510, 1601 | no content. Plan 5.1 to 5.3 | L | story |
| OPEN | **Later: go back and replay an earlier chapter.** | Ruled 22 August; keeps people and gear, resets money. | GDD:2115-2123; DESIGN_NOTES_2026-09-13.md:17 | no code. Plan 5.4 | M | story |
| OPEN | **Later: Era I goods beyond piri** (five more). | One good is in the game. | DESIGN_LOCKS.md:260; MARKET.md:622 | one entry in `products` | M | city |
| OPEN | **Later: Act II, Kalle in Pasila, 2024 to 2025**: its people, map, goods, news and endings. | Locked until Act I is complete. | DESIGN_LOCKS.md:240, 336; NARRATIVE.md:74; GDD:258, 1536-1555, 1615; MAP.md:378; TRANSIT_LAYERS.md:806 | setting and data only. Plan 6.4 | L | story |
| OPEN | **Later: live trams**: moving vehicles, waiting for the tram, crowding, story/timetable/live speeds, your real position. | Aspiration in the documents themselves. | TRANSIT_LAYERS.md:50, 122-190, 288-304; UX_SPEC.md:1096 | the web draws the real lines and their numbers and nothing that moves on time | L | city |
| CONFLICT | 1. Does the map warn about what may happen on a trip? | Decides the map marks. | DESIGN_AUTHORITY.md:217 and :38 | quoted below | S | UI |
| CONFLICT | 2. Is the tall 9:16 frame for meetings only, or for the whole game? | Decides sideways phones and desktop. | DESIGN_AUTHORITY.md:29 and UX_SPEC.md:262, 279 | quoted below | S | UI |
| CONFLICT | 3. Arvo: many looks, or a name badge? | The waiting merge removes his face. | DESIGN_AUTHORITY.md:66-70 and COMPLETE_GAME_PLAN 3.4 | quoted below | S | art |
| CONFLICT | 4. Does a meeting that can turn into a fight happen in the fight's place? | Today it is a painting, then another page. | DESIGN_AUTHORITY.md:315, :151 and :29 | quoted below | S | UI |
| CONFLICT | 5. Does failing mean starting again? | Decides what a lost shipment does. | DESIGN_NOTES_2026-09-13.md:17 and GDD:952 | quoted below | S | story |
| CONFLICT | 6. What does a mission cost: a whole block, or 30% of one? | Five visits do not fit in a block of three trips. | MISSIONS.md:63, GDD:2298 and DESIGN_AUTHORITY.md:100 | quoted below | S | story |
| CONFLICT | 7. Is there haggling? | Decides the trade screen. | MARKET.md:544 and DESIGN_NOTES_2026-09-13.md:29, 37 | quoted below | S | city |
| CONFLICT | 8. "The Man Who Never Arrives" is two things. | Already a day 4 scene title, and the proposed name of the chapter 2 case. | `app.js:1082` (day 4 scene) and design/STORY_PITCHES.md:39 | quoted below | S | story |
| CONFLICT | 9. Shared engine with Toko Move? **Answered 25 December: Toko Move's map is copied into Piritori, nothing else is shared (DESIGN_AUTHORITY.md, 2026-12-25).** | An old rule still stands in the top document. | DESIGN_AUTHORITY.md:590, GDD:1720-1734 and COMPLETE_GAME_PLAN:40 | quoted below | S | docs |

### Owner questions, word for word

1. DESIGN_AUTHORITY.md:11: "are these the people; is the ink look right; who stands in for Aatami, who has no 3D body."
2. DESIGN_AUTHORITY.md:81-82: "Arvo's and Aatami's rigs are semi-approved until the owner reviews them." (On 8 November the owner said "Keep those three", which names the young Aatami. It may already answer his half.)
3. DESIGN_AUTHORITY.md:637-638: "**Semi-approved:** Sörnäinen docks, Kallio courtyard v02, props, weather and current battle-screen layouts." The game's art list adds the bank counter, Harju and the Jade front.
4. DESIGN_AUTHORITY.md:32: "Producer notes, 10 and 11 November 2026 — not yet read back by the owner". Among them: ten days a chapter, "the last about twelve".
5. DESIGN_AUTHORITY.md:102-106: "The reading (a trade is one visit to a seller) is stated in ROADMAP §9 for the owner to correct." and "**Still waiting for a yes:** the G1 targets, now specific (ROADMAP §5); the shot caller's suggested answers (`design/C19_SHOT_CALLER.md`); the twelve PRs to close (ROADMAP §9)."
6. DESIGN_LOCKS.md:352: "ROADMAP.md G4 rewrites this list for Chapter 1 as built, with the owner; until then it stands as written."
7. MARKET.md:609-623:
   - "**Can money buy a remote quote,** or only a range?" (the game sells a range at Toko's)
   - "**Can a runner check a price for you?**"
   - "**Does travel time vary by route,** or is a trip a trip on a 2 km board?" (built as: a trip is a trip)
   - "**Does missing a tram cost a block** in Timetable and Live modes?" (later)
   - "**Does selling volume feed §6.6 pressure** directly from the market?"
   - "**Saturation memory** — a node currently forgets about a third of your footprint per day, so roughly five days to clear."
   - "**Stock across days** — is holding free and only carrying risky?"
   - "**Era I goods rollout** — all five extra names at once, or in tiers?"
   - "**Alpha-PVP** — model it now, or wait for the Era II gate and its harm loop?" (later)
8. MISSIONS.md:244-256: "**Can a mission be abandoned mid-beat, and what does it cost?**" "**Do triggers fire on the way home?**" "**How many missions are live at once?**"
9. PEOPLE.md:120-125: "**Do traits ever change?**" "**Does a nickname mean anything?**"
10. GDD:2229: "Which **assets** carry, and whether territory does."
11. From the current plan, because these documents lead to it: 3.3 "does the frame also hold the map and the fights?"; 3.4 "The merge still needs a yes, because it removes 414 files and swaps Arvo's face for a name badge."

### Conflicts, both sides quoted

1. **Map warnings.** DESIGN_AUTHORITY.md:217 (27 September, the owner): "Surprise until we may add indicators." DESIGN_AUTHORITY.md:38 (10 to 11 November, producer notes the owner has not read back): "The route preview may show the mission goal, known dealers and unnamed "?" chances."
2. **The frame.** DESIGN_AUTHORITY.md:29 (8 November): "A fixed 9:16 scene with the interface over it, at most half the screen, on desktop and landscape too." UX_SPEC.md:262 (August): "Full-height relief map occupies roughly 72–78 percent of width."
3. **Arvo.** DESIGN_AUTHORITY.md:67-69 (23 October): he "is the most important and different from others since he is always on the news tab. Therefore variety of looks and animations adds depth." COMPLETE_GAME_PLAN 3.4: the 9:16 merge "swaps Arvo's face for a name badge".
4. **The room.** DESIGN_AUTHORITY.md:315 (12 September): "A meeting can escalate into combat in the same isometric scene with the same actors." and :151 (24 October): "The meeting is the arena". DESIGN_AUTHORITY.md:29 (8 November): meetings are a fixed 9:16 scene; "Go, all 16". The newest wins for the look, but nobody wrote down what happens at the moment a meeting turns into a fight.
5. **Failure.** DESIGN_NOTES_2026-09-13.md:17: "Failure means starting again." GDD:952: "Mission failure moves the campaign forward." The game follows the GDD; no way to lose the campaign exists, and GDD:1591 lists four only as proposed.
6. **Mission time.** MISSIONS.md:63: "A mission costs one block because it is one commitment." GDD:2298: "Visit five locations". DESIGN_AUTHORITY.md:100 (26 October): "a trip or a trade costs 30% of a block". COMPLETE_GAME_PLAN 1.7 proposes a side job at 30%.
7. **Haggling.** MARKET.md:544 (24 August, the owner): "No haggling, except where a mission's narrative demands it." DESIGN_NOTES_2026-09-13.md:29: "travel → haggle/trade" and :37 "Aggressive haggling can itself escalate into conflict." The game has no haggling.
8. **The name.** The day 4 park scene is on screen today as "THE MAN WHO NEVER ARRIVES". design/STORY_PITCHES.md:39: "The Man Who Never Arrives (2026-09-30), chapter 2's case". It may be meant as a seed; then the scene needs another title.
9. **The engine.** DESIGN_AUTHORITY.md:590: "Toko Move shares the neutral flow engine". COMPLETE_GAME_PLAN:40: "No shared engine between Piritori and Toko Move: ideas travel, code does not." **Answered 25 December: Toko Move's map is copied into Piritori, nothing else is shared (DESIGN_AUTHORITY.md, 2026-12-25).**

### DROPPED (17), and what dropped them

- Formation battles on a 3x3 or 3x4 board, no walking tile by tile (DESIGN_LOCKS §4, GDD §13, UX_SPEC §9, STAGE_SPEC §1): C.19 Night Shift is the fight, 24 October.
- "Rare" battles (GDD §13.12, DESIGN_AUTHORITY.md:565): "Fights everyday… Maybe 2 per day", 29 September.
- Aatami is never a fighter (UX_SPEC §8.8): he fights all of chapter 1, 26 October.
- Seven-day chapter, 21-day Era I, six chapters (DESIGN_LOCKS §1, GDD §16.5, ERA1_VERTICAL_SLICE): ten days, 22 August; four chapters, 8 November.
- Three chapters in Act I (ACT_I_NARRATIVE): four, 8 November.
- One block per trip (DESIGN_LOCKS §1.1): 30%, 26 October. "Never a block" (answer 21, 29 September) went the same day.
- Chapter 1 ends in a played fight: "A choice, odds shown", 8 November. The 80% rule stays for later chapters.
- Toko as a 3D figure, his speaking clips and layer work (STAGE_SPEC §6, UX_SPEC §18): paper Toko, 21 October.
- Speakers need 3D models (UX_SPEC §18): "They don't need to be 3d", 23 October.
- Arvo's movement is minimal (ART_BIBLE §13.2): 23 October.
- Portrait medallions, one per character or per role, and the counter's own inset (NEGOTIATION §10): waist-up cut-ins, 23 October.
- Two speakers in one portrait frame: "too cluttered; show the one speaking", 9 November.
- Talks staged in the isometric fight view (NEGOTIATION §1, MARKET §12.12): meetings as 9:16 scenes, 8 November (see conflict 4).
- Holding street corners with crew (Long Game H4): shelved, not cut, 30 September.
- The modular v03 character library as the look (DESIGN_AUTHORITY.md:618, 634): "replace the old UI and modular cast library", 8 November.
- Godot as the main build (21 August): web leads, 25 August. The Godot pause (26 October): ended 23 December.
- No new art for fights, broken clips stay (DESIGN_AUTHORITY.md:412): "Can you overhaul fights with good 3d?", 23 December.

### DONE

54 rulings and rules found carried out. The notable ones: the travel events (29, one trip in three or four, none repeats), the arrival opening and city sound, Tokon Ramen on Vaasankatu from day one, the Thursday Load with its case board and Kello's weekly cut, trips and trades at 30%, Aatami fighting in chapter 1, blows that miss, fights that are mostly fights with the police coming, a way home for the missing and the arrested, taken weapons to the stash and the fence, the families' standing, bad deals that can turn into fights with the chance shown, paper Toko, Jaska's and Aatami's cut-ins in talks, daily hiring and ten-fight careers, the markka at the bank counter, the real tram and metro lines on the map, and the adult notice before play.

### Documents that mislead and should be marked as history

- **DESIGN_AUTHORITY.md, two parts:** lines 563-602 ("Locked product direction": rare formation battles, 2v2 and 3v3 rows, seven-day spine, shared engine) and 699-701 ("The current published prototype is v2"). Also 604-647 on the cut-card character library. This file outranks everything, so it matters most.
- **DESIGN_LOCKS.md:** §1.1, §1.2, §4.1, §4.2 and the list in §12.1. It is fourth in the order and describes the August game.
- **GAME_DESIGN_DOCUMENT.md:** §13 (formation), §13.12, §16.5 (six chapters), §21 and §23.3 (Toko Move engine).
- **UX_SPEC.md:** §9 (formation battle), §18 (3D speakers), §8.8 (Aatami never fights).
- **STAGE_SPEC.md:** all of it. The arena is the old board and §6 is 3D Toko.
- **NEGOTIATION.md:** §1, §1.1, §4 and §10. The ideas on options and failure still stand.
- **MARKET.md:** §13 items 1 and 2, answered in §12 items 5 and 6.
- **MISSIONS.md:** §2, written before trips cost 30%.
- **MAP.md:** §3.2 puts Jaska at Torkkelinmäki and the Jade front at Linjat; the map data and the 28 September ruling say Scene Club and Hakaniemi.
- **ACT_I_NARRATIVE.md:** its three-chapter grouping, "the week", and "not yet ported or deployed".
- **CONTENT_HANDOVER.md:** all of it; already listed as legacy in DESIGN_AUTHORITY.md:658.
- **content/README.md and content/ERA1_VERTICAL_SLICE.md:** seven days, 3x3 battles, old paths. The data file's own id still says "seven-day-slice"; leave the id, saves may depend on it.

## Part 3: fights and Godot

## Part: fights-godot

Checked at `piritori-eden` main `29cd416` (v4.106, 23 December 2026) and the site checkout (v4.105). By reading and grep only: nothing was run. "NS" is Night Shift, the 3D fight. Paths without a folder are at the repo root; `CGP` = `design/COMPLETE_GAME_PLAN.md`.

| status | item, in plain words a player or the owner would understand | why it matters, one short line | source file:line | evidence (what you looked at) | size S/M/L | area |
|---|---|---|---|---|---|---|
| OPEN | The weapon you buy or take never reaches a fight. All of your crew swing a bat, whatever is in the stash | Buying a knife or taking a gun changes nothing you can feel | design/C12_NIGHT_SHIFT.md:90; design/C17_CREW_MATTERS.md:63; design/A_C_TACTICAL_DIRECTION.md:24 | `crew-run/campaign-adapter.js` `weaponRead` reads only the person's authored kit, else a bat. Content: no crew member has a knife or a gun; hires have `initial_equipment: []` (`people/hiring.mjs:128`). `state.js:512-522` says the stash "is a fencing economy, not a loadout". Same in Godot (`night_outing.gd:33`) | M | fights |
| OPEN | Skills you pick when somebody levels up do nothing in a real fight, and three of the five perks (speed, wits, nerve) do nothing either | The game sells you a choice with a text that is not true | design/C17_CREW_MATTERS.md:66-71, :157; COMBAT.md:785-804 | `crew-run/run.js:34-37` uses only toughness and strength; no use of `skills` or `aptitudes` in `tactics.js`/`run.js` but looks. The crew page still offers them with their notes (`app.js:1349-1350`) | M | fights |
| OPEN | A hurt person fights as well as a fresh one | Wounds have no price in the next fight | design/C17_CREW_MATTERS.md (receipt); CGP:54 | `run.js` `tacticalPerson`: HP is always 5 + toughness; `campaignCondition` is carried and never read | S | fights |
| OPEN | Wounds never heal. The one treatment (day 7, €80) turns "critical" into "wounded", and there it stops | A bad night cannot be repaired | CGP:54; FIGHT_BRIEF.md:180-185 (the church, Jaska's bench and Toko's counter ease a bad fight) | `state.js:779-790`: no move from wounded to available | S | city |
| OPEN | You cannot choose who goes to a fight; badly hurt people are sent | You lose somebody you meant to rest | CGP:53 | `state.js` `deployedCrew` adds unticked people back and leaves out only the missing | M | fights |
| PART | Careful play should pay. Today it wins about 5 points more than careless play | A fight where thinking is worth nothing is not a tactics fight | ROADMAP.md:185-186; CGP:55 | ROADMAP's v4.94 table; nothing newer touches the rules (v4.95-v4.106 read). Targets also missed: rounds 2.8 (4-6), someone goes down 37% (20-30%), walking straight out of a getaway 76% (under 50%) | M | fights |
| OPEN | Nobody on the other side can call for help: a watcher with a phone just swings a knife | One rival type is a costume | design/C19_CAMPAIGN_FIGHTS.md:82 | `web/js/v3/outing.js` `cWeapon`: "a watcher carries a knife until C has a spotter rule" | M | fights |
| OPEN | You cannot talk your way out in the middle of a fight; Act I's NEGOTIATE has no counterpart | The merciful way out is a pillar of the design | design/C19_CAMPAIGN_FIGHTS.md:91; FIGHT_BRIEF.md:146 (STAND DOWN) | `run.js` `makeOuting`: `reject: t => ['auto','talk']` | M | fights |
| OPEN | Rivals arriving mid-fight (a retaliation, a crew that wants the bag) | Fights lose their second act | design/C19_CAMPAIGN_FIGHTS.md:174; COMBAT.md:541 | Only the old standalone mission has arrivals. VERSIONS.md:860: "There are no arrivals; the police are the escalation now" | M | fights |
| OPEN | Glory: surviving at the edge or a double knock-out should pay two perk points | A great fight feels like any other | COMBAT.md:793; ROADMAP.md:138 | `grantGlory` (`state.js:375`) is called by no game code on the web. In Godot only the old board pays it (`godot/scripts/fight/fight_manager.gd:1364`), not NS | S | fights |
| OPEN | Losing your own kit when somebody goes down | Losing should cost something you own | ROADMAP.md:138; VERSIONS.md:332 | VERSIONS v4.93: "Not done". Waits for the first row: there is no kit to lose | S | fights |
| OPEN | Fights that let you push people, use hazards, break cover, or do something other than "beat them" or "get out" | More than two kinds of fight | design/C17_CREW_MATTERS.md:157; design/A_C_TACTICAL_DIRECTION.md:60; COMBAT.md:763-783 (the six verbs PIN, COVER, OPEN, LINE, MARK, SHOVE) | `tactics.js` commands: move, attack, brace, item, reload, end, withdraw, plus help, extract, sprint, aid, police. None of the six verbs is in NS | L | fights |
| OPEN | More weapons that play differently: close burst (sawn-off), blank gun that only frightens, crowbar for barriers | Every rival weapon becomes one of three | design/A_C_TACTICAL_DIRECTION.md:24; FIGHT_BRIEF.md:152-178 | `tactics.js` `WEAPONS` has bat, knife, handgun; pipe, chain, baton and sawn-off are mapped to these | M | fights |
| OPEN | Let a fight play itself with a stance, or skip to the result, for people who are here for the story | The campaign has no easy way through a fight | COMBAT.md:266-319 | `reject` refuses `auto` in campaign fights; no skip. No ruling found that cancels it | M | fights |
| OPEN | The shot caller: once three of the crew can fight, Aatami calls from the phone | Without it he vanishes from chapter 2 fights | design/C19_SHOT_CALLER.md:3; COMBAT.md:648; CGP:90 | No such code in `web/` or `godot/`. Chapter 2 work (owner, 2026-10-26); waits for a yes | M | fights |
| OPEN | The meeting happens in the 3D place, with faces, and turns into the fight without changing page | A deal that goes bad should feel like one scene | design/C19_CAMPAIGN_FIGHTS.md:222; ROADMAP.md:141 | `outing.js` still opens `crew-run/` as another page; the talk is `openTalk` in `app.js` | L | fights |
| PART | Retired people stay in the city. Today they can train one rookie | Leaving the crew alive was meant to matter | COMBAT.md:371-382, :612-645 | `train()` exists. `memory:retired:<id>` is written (`state.js:313`) and read by nothing: no bar contact, no news line, no help in a mission | M | story |
| OPEN | A better fence you have to earn | One flat price for loot for the whole chapter | COMBAT.md:605 | Only the Piritori seller buys loot (`canFenceHere`) | S | city |
| OPEN | The practice fight is still on the old 2D board | You practise a game you will not play | design/C19_CAMPAIGN_FIGHTS.md:77; ROADMAP.md:102 | `app.js:2293` starts `battle-hermanni-training` in `battle.js` | S | fights |
| OPEN | The hub's old "Night Shift C.19" card opens a September build that writes into the campaign's save | It can mark campaign crew missing | CGP:31, :51 | Live `<hub>/hub/games.js:32` path `piritori-c17/web/crew-run/?campaign=1`; it uses the same key `piritori-to-eden:v3` | S | release |
| OPEN | The fight is English only on the web | A Finnish player reads the story's biggest scenes in English | design/C13_ART_AND_UI.md:79; CGP:82 | No Finnish or Japanese strings in `web/crew-run` or `web/fight-module`; Godot's fight has both | M | UI |
| OPEN | Jaska's and Aatami's talking pictures have no lines of their own yet | The bubble repeats the scene's opening | VERSIONS.md:683 | v4.80: "The slice has no spoken lines yet"; no newer entry changes it | M | story |
| PART | The new 3D people: no face for Aatami, no Finnish winter coats, and people still sink into the paving (in cover up to 10 cm, lying down up to 22 cm) | Aatami is in every chapter 1 fight | VERSIONS.md:26, :37, :52 | v4.105-v4.106 "Known in both builds". On trial, so listed only as what the trial itself leaves out | M | art |
| OPEN | The gate end of the yard, the courtyard and the street is too dark to read | It is the way out | VERSIONS.md:281 | v4.95: "Still dark". Nothing later touches it | S | art |
| PART | The places look finished: deeper windows, more wear, real Helsinki park furniture, more kinds of tree, lit house fronts around the park | The settings carry the city | design/C14_AFTER_THE_RAIN.md:97-138; design/C15_NIGHT_PLACES.md:67; design/C16_ART_FINISH.md:94 | v4.86, v4.87 and v4.91 did edges, tint, neon and marks. The park still builds its benches in code (`bear-path/park.js:114`); no bin, bollard or bike rack from the art library | L | art |
| OPEN | Try soft contact shadows under people and walls, side by side on a phone | Figures look as if they float | design/C15_GITHUB_RESOURCES.md:12, :21-25, :35-55 | No GTAO, SSAO or N8AO in `web/` | M | art |
| OPEN | Measure what a fight costs: draw calls, first download, frame rate on the phone, and the stutter after the graphics come back | Nobody knows if it runs well on the owner's phone | design/COURTYARD_VISUAL_AUDIT_2026-10-27.md:36; design/C16_ART_FINISH.md:115 | `quality.js` adapts for the trial people; no recorded numbers from a device | S | tests/tools |
| PART | Check by machine that walls fill the picture at every camera angle; audit the park the same way | Black gaps at the edge of the set came back once | design/C19_LEVEL_PASS.md:79, :82 | `web/test/level-layout.mjs` has no coverage check and no park | S | tests/tools |
| OPEN | Mission places with no address: Arvo has nowhere you can visit; the courtyard fight is filed under Jaska's studio | A player cannot meet Arvo; a wrong place name can show | design/SCENARIO_ATLAS.md:367 (D004, D005) | Content: `enc-courtyard-last-call` has `site_id: jaska_studio` with an override to Torkkelinmäki; no Arvo site in the map file | S | story |
| OPEN | Bear Path's thief should go for the package, and the police there are blue markers | Only in the standalone test encounter; the campaign version is an ordinary NS fight | design/BEAR_PATH_DIRECTOR_PACKET.md:26, :36 | `web/bear-path/encounter.js` (`campaign_applied: false`), `web/bear-path/presentation.js`. Worth doing only if it becomes a campaign objective | M | fights |
| OPEN | A harder mode with partial information, and fights with more than three a side | Later design, named twice | design/A_C_TACTICAL_DIRECTION.md:20, :34 | NS: 2-3 crew, at most 3 rivals (`run.js` `slice(0,3)`) | L | fights |
| PART | Dying in a fight: each weapon with its own odds of killing, and veterans who are harder to kill | Death is a real risk in the design and almost impossible in the game | COMBAT.md:695, :743-749 | Two kinds of cover are in NS. Death: only a critical wound left untreated at the final settlement (`state.js:1064-1079`). See CONFLICT 5 | M | fights |
| OPEN | **Godot forgets your game.** Every launch is a new campaign; nothing ever loads the save it writes | A ten-day campaign cannot be played over two evenings | VERSIONS.md:1260; godot/README.md:101; GODOT_HANDOFF.md §9 | `SaveService.load_game()` is called only by `tests/test_spine.gd:278`. A fight in progress is not kept either | M | godot |
| OPEN | Godot tells the player the opposite of the rule: "market sales and mission payouts do not count" towards the €400. Market sales do count | The one goal of the chapter is explained wrong, in three languages | VERSIONS.md:79 (v4.104), :246 (v4.97 fixed it on the web) | `godot/locale/ui.csv:390` `chapter.short`, shown at `app_shell.gd:1805`; rule at `game_state.gd:2104` | S | godot |
| OPEN | In Godot a wound in a fight disappears when the fight ends, so the courtyard mission's critical wound cannot happen either | Fights cost nothing there | VERSIONS.md:80; :713 (v4.79 Port); CGP:109 | `night_outing.gd:154-163` acts on arrested and missing only | M | godot |
| OPEN | Godot: somebody arrested or missing after a fight still gets one fight older and can be retired at the same time | Bail then brings back a person who is also "retired" | VERSIONS.md:158 (v4.101: "the port takes it when it resumes") | `night_outing.gd:163` ages every id; `age_crew` (`game_state.gd:1894`) checks only named and retired | S | godot |
| OPEN | Godot: a family's demand can be lost on a busy night | A promised consequence never comes | VERSIONS.md:142 (v4.102) | `scripts/city/standing.gd:120-122` marks it as made even when the night's slot is taken | S | godot |
| PART | Godot: a road event that content no longer has stops all further road events | Trips go quiet for good | VERSIONS.md:142 (v4.102) | `scripts/city/road.gd:165, :213` wait on `pending_event()`; the screen itself does not lock | S | godot |
| OPEN | Godot: Toko repeats the last bowl's line in later blocks | He says "Nothing new" for ever | VERSIONS.md:142 (v4.102) | `_toko_told` is a page variable (`app_shell.gd:107, :2530, :2584`) | S | godot |
| OPEN | Godot has no supply routes: you cannot send packs down a line, nor the cap of v4.99 | A whole way of earning the €400 is missing | VERSIONS.md:205 (no Port block names it) | Web `state.js` `commitRoute`/`sendOnRoute`; no match in `godot/autoload` or `scripts/city` | L | godot |
| OPEN | Godot: the park as a place to fight in | Karhupuisto fights are staged in the courtyard | VERSIONS.md:71; CGP:109 | `godot/data/night-places.json` holds courtyard, street, yard, quay | M | godot |
| OPEN | Godot: Toko in paper at his counter | The approved look is web only | VERSIONS.md:1038 (v4.70 Port); DESIGN_AUTHORITY.md:182 | No Toko rig in `godot/`; the 3D presenter is used | M | godot |
| OPEN | Godot: Jaska, Aatami and Arvo as talking pictures | Same | VERSIONS.md:687 (v4.80 Port) | No cut-in code in `godot/`. DESIGN_AUTHORITY:87 let it wait for G1 | M | godot |
| OPEN | Godot: the job strip, the aim view before a shot, and the playtest notes (with the fights in them) | Harder to read a fight; nothing comes back from a playtest | VERSIONS.md:80, :594 (C.14 Port); CGP:109 | No play log or job strip in `godot/`; close views exist only for the people on trial | M | godot |
| OPEN | Godot: rivals' and places' names in Finnish and Japanese; story text is English only; both interface translations need a native reader | Mixed languages on one screen | VERSIONS.md:80; godot/README.md:185, :189 | `Loc.CONTENT_LANGUAGE`; `night_ui` uses names from content | M | godot |
| OPEN | Godot: "People and Places" (who you have met and where) and the city memory list | Nowhere to look back | VERSIONS.md:1456 (v4.47 Port); :1088 (v4.67) | Web `chapter-narrative.js:28`; no such panel or text key in `godot/`. The optional visits themselves are ported | M | godot |
| OPEN | Godot: in a close view the camera goes round a wall instead of opening a hole in it | Small difference while the people are on trial | VERSIONS.md:27 | v4.106 says so | S | godot |
| PART | Godot is held to the web by recorded results for fights only. Prices, heat, missions, people, chain hits and rigs have recordings that no Godot test reads | The two games can drift without anybody noticing | PORTING.md:493 and §4 | `godot/tests` reads only `port/vectors/night.json`; the market is covered through `web-reference.json`. CI does run the web-side `--check`s and the Godot tests | M | tests/tools |
| OPEN | Godot: the land relief on the map and the Piritori place picture are placeholders | They say so on screen | godot/README.md:339 | `scenes/city_map.gd:157` `_draw_placeholder_note` | M | godot |
| OPEN | The hub's Godot card still opens the August build (110 MB), which was a black screen on the owner's phone | A visitor meets the worst version first | CGP:111; VERSIONS.md:82 | Live `<hub>/hub/games.js:719`; `versions.json` says v4, 2026-08-25; the card still promises "the same seven days" | S | release |
| OPEN | Mark old fight and Godot papers as history (list below) | Three documents still forbid the movement the fights are built on | ROADMAP.md:120-123, :226 | Only `C19_ACCEPTANCE.md` in this set has a banner; `FIGHTER_ANIMATION_CONTINUITY.md` has a partial one | S | docs |
| OPEN | DESIGN_AUTHORITY still says "twelve-anchor graph" with "eight active" places | The highest document is wrong about the map | DESIGN_AUTHORITY.md:594; PORTING.md:375 | The map file has 15 places, 11 of them active; godot/README.md:96 also says twelve | S | docs |
| OWNER | "are these the people; is the ink look right; who stands in for Aatami, who has no 3D body" | Decides whether the stand-ins go, in both builds | DESIGN_AUTHORITY.md:11; VERSIONS.md:54 | Trial is live (`?people=new`), default unchanged | S | art |
| OWNER | "Nobody has listened to it on a phone yet. It is measured, not heard. If something sounds wrong, say which." | Sound ships unheard | VERSIONS.md:13 | v4.106 | S | sound |
| OWNER | Play three fights on the phone: "Did any fight make you decide something? Did anything break on the device?" | Every version from v4.81 to v4.106 says "Owner played: pending". No fight has been accepted on the Pixel or iPad since C.09 (12 documents repeat it) | ROADMAP.md:136-137; design/C19_ACCEPTANCE.md:23; VERSIONS.md:16 | Nothing in the repo records a play | S | tests/tools |
| OWNER | "Targets to sign (G1). Proposed; the owner moves any number" ("It waits for a yes.") | Tuning has no agreed finish | ROADMAP.md:164, :293; DESIGN_AUTHORITY.md:104 | Table of nine numbers, four not met | S | fights |
| OWNER | Careful fighting: "The owner picks the option and the number" | Blocks the largest open fight job | CGP:55 | The pitch with options has not been written yet either | S | fights |
| OWNER | The shot caller, four questions with suggested answers: "Waiting for a yes." | Chapter 2 cannot ship without it | design/C19_SHOT_CALLER.md:66-88 | Full wording in the report | S | fights |
| OWNER | "Proposed tags for the 15 fights that exist (owner can move any of them)": 4 getaways, 11 fights | Which doors are fights and which are escapes | design/C19_CAMPAIGN_FIGHTS.md:154 | Built as proposed | S | fights |
| OWNER | "does the frame also hold the map and the fights?" (the fixed 9:16 frame) | Decides landscape for the fights | CGP:80 | NS has its own landscape layout today | S | UI |
| OWNER | "three fit, the fourth turns it" is built as "the fourth waits for the block to turn": is that right? And "if '30%' meant something else ... this reading is wrong" | The time rule of both builds | VERSIONS.md:238; ROADMAP.md:319 | Web `actionsLeft`, Godot the same | S | city |
| OWNER | What does a `faulty` weapon do, and is a `broken` one "kept, discarded, or sold for scrap"? | Needed once weapons reach the fight | COMBAT.md:470-472 | Condition changes only the resale price (`state.js` `CONDITION_RESALE`) | S | fights |
| OWNER | Leaders and free fights: "does *every* fight get a face-off screen", "Where does free roam get its fights?", "What does a leader buff look like" | Old, still unanswered | COMBAT.md:971-987, :686-689 | The second is part answered: doors, road and missions give the fights | S | fights |
| OWNER | "What happens when the port finds a rule WRONG?", "Does `web/` still owe a portrait layout?", "Does anything actually reproduce on the Pixel 10?" | Rules for two builds side by side | PORTING.md:495-504 | The second is answered in practice: phone upright leads (CGP). The other two are open | S | godot |
| OWNER | GSAP, an animation library for the talking pictures, the map and Toko: "Adding it needs the owner's yes" | Smoother pictures outside the fights | ROADMAP.md:262 | Not in `web/` | S | art |
| OWNER | Hub reconcile: "Either do one reconcile PR or drop the rule. Owner's call." Twelve old PRs: "Nothing is closed until the owner says 'close'." | Housekeeping that has waited since October | ROADMAP.md:215, :218, :309 | #63, #64, #65, #67, #68 and #93 are fight or Godot PRs | S | release |

### CONFLICT

| status | item | why it matters | source file:line | evidence | size | area |
|---|---|---|---|---|---|---|
| CONFLICT 1 | One movement engine for two games? "Toko Move shares the neutral flow engine, not Piritori's adult content" against "No shared engine between Piritori and Toko Move: ideas travel, code does not." **Answered 25 December: Toko Move's map is copied into Piritori, nothing else is shared (DESIGN_AUTHORITY.md, 2026-12-25).** | Decides whether one session may depend on the other's code | DESIGN_AUTHORITY.md:590 (and SHARED_ENGINE.md) / design/COMPLETE_GAME_PLAN.md:40 | The plan is newer but "The owner has not read it yet"; no shared code exists today | S | docs |
| CONFLICT 2 | How a turn works. "One speed queue holds every unit on both sides", "there is no free walking" and "not walking a unit tile by tile" against "One Move and one Action per unit, either order" | An agent who follows the first breaks the game | COMBAT.md:59, :75, :199 (status ACTIVE), DESIGN_LOCKS.md:120-122, GODOT_HANDOFF.md:49 / design/A_C_TACTICAL_DIRECTION.md:19, DESIGN_AUTHORITY.md:272 | Code follows the second. Only the documents need fixing | S | docs |
| CONFLICT 3 | The old 2D board: "Retire the formation board" against "Same fights, plainer picture ... Every fight step is tested on it too" | Every fight feature is built once or twice | design/C19_CAMPAIGN_FIGHTS.md:77, :227; ROADMAP.md:141 / design/COMPLETE_GAME_PLAN.md:30 | Board is the training fight and the no-3D fallback; it lacks misses, carrier and jobs | S | fights |
| CONFLICT 4 | Fighting the police: "**engage** — treat them as an enemy ... they become a third hostile side" against "Fighting the police is not offered (GDD §14.6; Act I refuses it too)" | A door the design leaves open and closes | COMBAT.md:516, :529 / design/C19_CAMPAIGN_FIGHTS.md:172 | Code offers Back off and Help your friends only | S | fights |
| CONFLICT 5 | Death: "**People die.** Not authored per battle, not gated behind a flag on a fight" against "Death has exactly one authored path" | The stakes of the whole game | COMBAT.md:695 / godot/README.md:266, design/C19_CAMPAIGN_FIGHTS.md:35 | Code follows the second in both builds | M | fights |
| CONFLICT 6 | Bear Path's two looks: "D009 records both as approved directions" against "relative preference among limited options" | A look nobody approved can be treated as settled | web/bear-path/README.md:30 / DESIGN_AUTHORITY.md:303 | The authority wins; the README needs correcting | S | docs |
| CONFLICT 7 | Godot saving: "save, quit, reload, resume: **done**" against "The port has no Continue yet, so every launch is a new game" | A false "done" hides the biggest Godot fault | godot/README.md:101 / VERSIONS.md:1260 | Code agrees with the second | S | docs |

### DROPPED

| Dropped | By |
|---|---|
| Speed queue, no free walking, bigger formation boards, a fourth row, deployment caps (COMBAT §3-§4, FIGHT_BRIEF 3x3 or 3x4) | Owner 2026-09-13 ("Mewgenics meets Xcom") and 2026-10-24 ("You should be looking at C19") |
| Every fight is a getaway (C19_CAMPAIGN_FIGHTS first answer) | Owner 2026-10-24: "No, fighting 75%, escape 25%" |
| Paper-cut fighters (v4.72) | Withdrawn in v4.73, owner 2026-10-24 |
| F01/F02 promotion, one-off re-rigs, the "Meshy cast migrate" of GODOT_PICKUP, bought clips (C.09-C.16, FIGHTER_MOTION_REVIEW, FIGHTER_ANIMATION_CONTINUITY, CHARACTER_SPEC gates) | Owner 2026-10-02 (stand-ins only), then the 2026-12-23 trial with its own bodies and keyframes |
| Aatami is not a combat unit (SCREEN_AND_COMBAT_BASELINE:39) and COMBAT §10 question 3 | Owner 2026-10-24 and 2026-10-26: he fights all of chapter 1 |
| Shot caller in chapter 1 | Owner 2026-10-26: "Sure and after chapter 1" |
| Trips and trades never cost a block (D002) | Owner 2026-10-26: "30%", built in v4.98 |
| No Godot until later | Owner 2026-12-23: "can you start godot version here too?" |
| Web: a live plan strip for the old board (v4.36, v4.37 Port); sync-fire range tiles on the board (COMBAT:961) | Night Shift shows every plan (2026-10-24); the board gets no new features |
| Porting the standalone Bear Path and the look comparison to Godot (v4.49, v4.50 Port) | My reading of 2026-10-24: Bear Path is fought in Night Shift since v4.79. No ruling names it |
| Bracing that also dodges, harder blows, rivals moved over the exit | Measured and cut (ROADMAP:160, :285) |
| Choosing between 03 Lantern Noir and 06 Ink After Dark ("final ordering remains unresolved", C16_ART_HANDOFF:46) | City: "looks good for now" for Lantern Noir (DESIGN_AUTHORITY:207). For fights it is now the ink question of 2026-12-23 |
| 30-day campaign, roster and board questions in FIGHT_BRIEF §9 | Four chapters of about ten days (2026-11-09) |

### DONE

Count: **120**. 80 of the 91 `### Port` blocks owe nothing any more (landed in Godot, nothing to port, overtaken, or on trial: v4.105); nine still owe something and are in the table; two are the Bear Path ones above. The other 40 come from the fight documents, small steps grouped:

Move and Act in either order; rivals' full plans; one set of numbers for forecast and result; two kinds of cover; total threat and lethal marks; aim view; optional close focus; walls that open for the camera; reduced motion; recovery after graphics loss; the outing and its once-only receipt; door, road and mission fights in 3D; police with two answers that name the cost; rivals who break; Withdraw in every fight; a hot place that starts closer to the police; the short flow with one brief; the result strip on the map; five places with their own sets; the layout gate; the courtyard's four faults; plinths and yard walls; marks left by earlier fights; blows that miss; the slower carrier; loot off the fallen; a rescue door and bail; Aatami in every chapter 1 fight and always carried out; blocked rivals who press on; the balance tool with a careful player; playtest links; playtest notes with the fights; selected and target rings and a labelled exit; toughness and strength perks; ten-fight careers with a late counter; a veteran training a rookie; two or three traits; the Piritori fence; gear condition per item and its price; and fight sound (v4.106).

Notable in Godot: Night Shift replays 61 recorded web fights move for move; four of five places; controller, keys, mouse and touch; three interface languages; 30% of a block; market sales counting; Aatami in chapter 1.

### Documents that now mislead

- **Mark as history:** `FIGHT_BRIEF.md`, `SCREEN_AND_COMBAT_BASELINE.md`, `SHARED_ENGINE.md` (after CONFLICT 1), `GODOT_PICKUP.md` (v4.42, September), `GODOT_HANDOFF.md` (seven days, twelve places, mirrored formations, no tile movement), `design/CAMERA_AND_SCENES.md`, `design/C09*` to `C18*`, `design/C19_READABILITY.md`, `design/BEAR_PATH_*`, `assets/FIGHTER_MOTION_REVIEW.md`, `assets/CHARACTER_SPEC.md`, `FIGHTER_ANIMATION_CONTINUITY.md`, `web/fight-module/README.md`, `web/bear-path/README.md`.
- **Needs a banner, still partly canon:** `COMBAT.md` (§3-§6 describe the old board; §7-§9 on people, gear, police and death still count), `DESIGN_LOCKS.md` §4, `design/SCENARIO_ATLAS.md` (says D002 is open and counts 14 encounters; content has 17), `PORTING.md` §1.05, §9 and §11 (old measurements).
- **Needs a correction:** `godot/README.md` (saving "done" at :101; "twelve anchors"; Arvo's model "is git-ignored" at :293, though he is registered), `DESIGN_AUTHORITY.md:594`.

## Part 4: art and the open pull requests

## Part `art-prs`: the art documents and the 23 open pull requests

Read 2026-12-23 against `piritori-eden` main at `336ac60` (v4.106) and the site checkout. Read only. Checks were grep, `git show` and reading; nothing was run, played or listened to.
Paths are inside this repository unless they start with `/`. "app.js" is `web/js/v3/app.js`. "PR n" was read through `gh api` (GET only) or from its branch on `origin`.

### 1. The table

| status | item | why it matters | source | evidence | size | area |
|---|---|---|---|---|---|---|
| PART | Six of the seventeen story meetings show a grey drawn stand-in (moon, blocks, a tram, a figure) instead of a painting: first sale (day 1 night), the runner at Harju (day 2 night), the bank counter (day 3 day), Jade Lantern's window (day 6 day), the courtyard (day 6 night), the ledger at the bank (day 7 day). The paintings are already made and in the game's files. | A player meets the first one on the first night. It is the cheapest visible repair here. | JS_BUILD_CATCHUP.md:276-277; QUEUE.md:1959-1962 | `content/era1-slice-v1.json`: these six have no `scene_asset_id`; app.js:1023 and 1034 fall to `genericScene()`. Registered and ready: `scene-bank-counter-v01`, `scene-harju-pitch-v01`, `scene-jade-lantern-front-v01`, `scene-kallio-backyard-v01`. Godot finds them by place (`godot/scenes/location_stage.gd:241`), so the port is ahead of the web here. | S | city |
| OPEN | The journey card says a walk "costs no money and does not turn the block" and leaves out that it uses one of the three trips in the block. | The player spends time without being told. The rule is the owner's own ("30%"). | PR 132 `design/SCENE_CLUB_HARJU_NAV_PLAN.md`; DESIGN_AUTHORITY.md:100 | app.js:949 has the text; the only sign is the three dots in the header (app.js:488-491). | S | UI |
| PART | Speaking faces. Only Jaska (with Aatami opposite) talks as a waist-up cut-in in the campaign, and Toko has his own stage. Esa, Leena, Anne at the bank, Mei Lan, Sean McCormick and his relatives, Kello, the bank clerk, the runner, the watcher and the muscle have no face. | Most talks are a picture with text under it. | DESIGN_AUTHORITY.md:55-88; ART_BIBLE.md §9 | `talkSpeaker` in app.js:234; `web/js/v3/cutin-stage.js` holds jaska, aatami, aatami-side, arvo only. | L | art |
| PART | Nobody says anything in their own words: Jaska's bubble holds the narration and Aatami's holds the label of the choice. | A face that recites the narrator is not yet a character. | QUEUE.md:55-59 | `content/era1-slice-v1.json` has `opening` and choice labels, no lines per speaker. | M | story |
| OPEN | Arvo reads the news as paper, in several looks and moods. Today the news tab still shows the old 3D presenter and always the same single bulletin. | The owner called him "the most important". He is the daily voice of the game. | DESIGN_AUTHORITY.md:66-70, 85-87; QUEUE.md:60-62 | app.js:1965 (`news[0]`), 1976 (`presenter-arvo-linde-v05`); paper Arvo only at `?cutin=arvo` (app.js:163-177). | M | art |
| OWNER | Which Arvo: look A navy, B tweed, C sombre, D shirtsleeves; and is his cut-in good enough? *"It waits on the owner's pick of looks A–D … and a review of his rig."* | Blocks the item above. | QUEUE.md:60-62; art-library/APPROVALS.md:40 | `art-src/cutins/renders/arvo-looks-sheet.jpg`, `arvo-review.mp4` exist; no pick recorded anywhere on main. | S | art |
| OPEN | The hooded lady: a stranger met in random places who tells you something, waist-up, with talk options. | An owner wish from 23 October that has a drawing and no code. | DESIGN_AUTHORITY.md:62-67, 86 | Concepts v01-v03 in `art-src/concepts/people/`; nothing in `web/`, `godot/` or `content/`. | M | story |
| OWNER | The hooded lady's pose: *"waits on the owner's OK of her standing pose v03"*. | Blocks the item above. | QUEUE.md:63-64 | `art-src/cutins/renders/hooded-sheet.jpg`. Her role is settled by 23 October ("random location NPC"), so `art-library/cast3d/README.md:24` ("undecided") is old. | S | art |
| OWNER | Aatami's two cut-ins are in the live game and have never been approved: *"The rigs await owner review (PR #107)."* PR 134 asks further: *"are the Aatami+Jaska and Aatami+Toko current front/side compositions acceptable as direction only, or do they need layout revisions?"* | The main character's face. | art-library/APPROVALS.md:41; PR 134 `AATAMI_OWNER_REVIEW_GATE_2026-11-10.md` | Manifest: `cutin-aatami-*` semi-approved. The picture evidence on PRs 133, 134 and 136 has expired (15, 17 and 19 November); `aatami-review.mp4` is still in the repository. | S | art |
| OWNER | Aatami's mouth does not move when he speaks; Arvo's does. *"May a review-only mouth/viseme prototype be cut from the approved young front/side sources (no live change)?"* | He is the one speaking most. | PR 134 `AATAMI_OWNER_REVIEW_GATE_2026-11-10.md` | `art-src/cutins/arvo/rig.src.json:9` has a jaw; the rig files of aatami, aatami-front and jaska have none. | S | art |
| PART | The older Aatami. The owner chose the picture; it is only on PR 108, with six more chosen studies and the brief. No cut-in is made from it. | Needed for Act II and for any look forward. Lost if the branch goes. | DESIGN_AUTHORITY.md:71-74; PR 108 `art-src/concepts/people/AATAMI_BRIEF.md` | Main holds two of the nine (`aatami-young-final-v01`, `aatami-young-support-06`). | S | art |
| OWNER | The new people in fights: *"are these the people; is the ink look right; who stands in for Aatami, who has no 3D body."* | Until a yes, every player sees stand-ins. | DESIGN_AUTHORITY.md:11 | `web/fight-module/people.js:29` (Aatami borrows the `hired` body) and the trial switch `?people=new`. One of the ten, the bruiser, is built from the F01 body whose earlier rig got *"The rigs suck"* (`assets/asset_manifest.json:89-91`; `web/tools/build-fight-people.mjs:49`). It has a new skeleton now, but the owner should look at that one. | S | fights |
| OPEN | A 3D body for Aatami, winter coats, and feet that stay on the ground (shoes sink up to 10 cm in cover, a lying body up to 22 cm). | The hero has no body of his own, in a Helsinki November nobody is dressed for. | VERSIONS.md:26, 52 | Said by the release notes themselves; `web/fight-module/people.js:29`. Only worth doing after the yes above. | M | fights |
| OWNER | The 9:16 meeting view: *"The merge still needs a yes, because it removes 414 files and swaps Arvo's face for a name badge."* | It decides the look of every meeting, and what happens to PR 132 and the old modular people. | design/COMPLETE_GAME_PLAN.md 3.4; PR 132 | Branch `feat/meetings-scene-view` contains all of PR 132 plus three newer commits; nothing of it is on main. PR 132 must not be merged on its own. | L | UI |
| OWNER | Does the cut-paper pick for the screens around the fights still hold? On 17 October the owner said *"All non-battle graphics need to be over hauled"* and picked **"A, restrained."** On 8 November the owner ruled for a 9:16 scene and "replace the old UI". PRs 103 and 104 are built on A. | Decides whether two finished PRs are used or closed, and whether the map, ledger and shop get a paper look. | PR 102 `design/ART_DIRECTION_NON_BATTLE.md` §5; PRs 103, 104 | "restrained" as a pick is on no document on main; ROADMAP.md:219 and 307 still say PR 103 waits for the owner's pick. | S | UI |
| OWNER | Three questions from the art direction plan: *"Does the city map stay 2D?"*; *"Backdrops: painted from the approved plates, or rendered from the 3D kits so meetings and fights share one place?"*; *"Lantern Noir: keep its lighting logic and type, and replace its surfaces?"* | They set the look of the city for the rest of the game. | PR 102 body and `design/ART_DIRECTION_NON_BATTLE.md` §7 | No answer found on main. | S | art |
| UNSURE | On a phone held sideways, Toko's counter shows only his head. A fix is ready on PR 104, together with a direct link to the counter for testing. | A shop you cannot see. | PR 104 | None of PR 104 is on main; `web/scene-speaker.css` has not changed since 11 September, so the fault is probably still there. One look at a sideways phone settles it. | S | UI |
| PART | Toko's own sounds (felt piano, music box, a sigh from the bass). The owner said "Yes" on 22 October; it is built on PR 106 and not in the game. | A yes that never shipped. | PR 106; design/COMPLETE_GAME_PLAN.md 3.1 | `web/js/v3/toko-voice.js` is missing on main; `toko-stage.js` makes no sound. PR 106 is 121 commits behind and must be redone on today's `sound.js`. Nobody has listened to it on a phone. | S | sound |
| OPEN | City sounds the design asks for and nobody has made: an offer running out, a shop opening or closing, a text message, the news starting, somebody becoming unavailable. | They tell the player something changed without reading. | GAME_DESIGN_DOCUMENT.md:1675-1688; PR 101 step 7 | `web/js/v3/sound.js` has the bed, bell, till, steps, sting and arrival only. (Fight sound shipped in v4.106 and is not counted here.) | M | sound |
| PART | Weather. One fine rain in two park meetings, and nothing elsewhere. Six kinds were planned: drizzle, hard rain, wet snow, dry snow, cold clear, autumn wind. | The same city every day; no season. | ART_BIBLE.md:1011-1027; ART_BIBLE.md:550-560 | `ambientLayers`, app.js:1005-1012. `weather-cloud-band`, `weather-rain-near` and `weather-wind-debris` are registered and used by nothing. | M | art |
| PART | The dog, the lime tree and the grass in the park are still pictures, though their movement frames are in the game. | Two meetings could breathe for almost no work. | ART_BIBLE.md:792-812 | app.js:1010-1012 uses only `:calm` and `:idle`; the other frames are never named. | S | art |
| OPEN | Places do not change with day and night or with the story (open or closed sign, warm or dark window, snow on the ground), and there is no daytime colour scheme. | Half the game is daytime and looks like night. | ART_BIBLE.md:474-477, 548-560 | One painting per place in `art/v3/manifest.json`; no day or state variants. | L | art |
| OPEN | A drawn mark for each place on the city map; Sörnäinen's is ruled to be a closed door with a sign on it (24 August). | Every place is the same dot with a name. | ART_BIBLE.md:276-290 | `anchorSvg`, app.js:659-679: circle, label, arrow, and a plain door rectangle for any door. | M | city |
| OPEN | People moving on the city map: small, different cut-out figures. | The map has no inhabitants. | ART_BIBLE.md:378, 814-818 | No figures in `renderRoute` or `map-relief.js`. Check with whoever owns the map first; the 8 November ruling may change the map's look. | M | city |
| PART | Every place has a painting, but only Karhupuisto is approved. Thirteen scene paintings say semi-approved, and the bear and gravel on Bear Path say "unreviewed-prototype" while the page is live. | "Approved pictures" is still a condition for calling Act I finished. | art-library/APPROVALS.md:28-41; DESIGN_LOCKS.md:348 | `approval_status` in `art/v3/manifest.json` (lines 2217 and following for the two unreviewed ones). One contact sheet and one answer would settle all of it. | S | art |
| OPEN | A picture for the game's name, `PIRITORI → EDEN`: title screen, shared links, store page. | A shared link shows no picture; the title is plain text. | ART_REQUEST.md:181; ART_PROMPTS.md:240; ASSETS.md:79 | No such file; `web/index.html` has no `og:image`; the splash is CSS shapes (app.js:412). The request is in a document marked legacy, but nothing newer replaced it. The arcade cabinet has its own marquee. | M | art |
| PART | Godot's meetings are a painting and text: no cut-in faces, no paper Toko. | The TV version has nobody to look at while they talk. | QUEUE.md:67; VERSIONS.md v4.80 Port | No `cutin`, `toko-stage` or `scene-toko-rig` in any `godot/*.gd`. | M | godot |
| OPEN | Files the game carries and never shows: 30 of 87 registered pictures and models, about 24 MB, mostly old 3D people. The folder `art/v3/cast3d` is 64 MB. | Slower downloads, and it stands in the way of playing offline (that plan names an 89 MB folder). | art/v3/README.md; design/COMPLETE_GAME_PLAN.md 6.1 | Grep of every id in `art/v3/manifest.json` over `web`, `godot`, `content`, `map`, `port`: no hit for the modular heads, torsos and legs, the six `cast-*` sets, F01/F02 v01, hired-b, street-raver, suited-man, parka-man, 3D Toko, the command consoles, three weather layers and Jade Lantern's front. Keep the last four for the items above. Nothing may be deleted without the owner's word. | M | release |
| OPEN | Six old screenshots (2.2 MB) in the top folder of the repository, used by nothing. | Clutter only. | `act1-arvo-*.png`, `act1-jaska-*.png`, `act1-toko-*.png` | No reference found. | S | docs |
| OPEN | A guard against the wrong character ending up in the game. On 6 September a character from Eeri was Piritori's muscle for two days and every test passed. Asked for: a picture sheet of all bodies at every art change, and a check that each body has a texture. | It has happened once. | PR 63 (its QUEUE entry of 6 September); QUEUE.md:41 | v4.105's `fight-people.mjs` checks the ten new bodies against their masters and the register. The older bodies have no such check, and nobody makes the sheet. | S | tests/tools |
| OPEN | The automatic 3D character service (build, resume, job log, spending ceiling) and the copy of the private models kept on another computer. | Only if new 3D people are ordered; the originals exist on one machine. | 3D_PIPELINE.md:89-131, 146-148; BLENDER_REPAIR_CHECKPOINT_V04.md:41 | `tools/meshy/character.py:163` has `status`, `check` and `validate` only; `private_archive_off_pc` is not passed in `assets/asset_manifest.json:85, 185`. | L | tests/tools |
| UNSURE | The six "new4" characters: none is approved, none was ever generated. Are they still wanted now that ten bodies are on trial? | Avoids paying twice for the same people. | NEW4_HANDOFF.md:13-17; art-src/meshy-input/new4/README.md:3 | `approved-manifest.json` is empty. The owner's answer on the ten bodies settles it. | S | art |
| OWNER | One corner of Kallio at night was drawn twice, in ink and in paint: *"One of these is a duplicate in a second register, and that is the thing to decide."* | Small: which picture is the place. | art-library/references/README.md:177-185 | Both files are reference pictures; neither is in the game. | S | art |
| OWNER | Close twelve old pull requests: *"Nothing is closed until the owner says 'close'."* | Twenty-three open requests hide the five that matter. | ROADMAP.md:297-309 | See section 5. Before closing, copy out what section 6 lists. PRs 118, 119, 133, 134 and 136 could be added to the same question. | S | release |
| OWNER | The producer's design paper: *"Please do not merge until you are happy with the docs."* | Later plans already build on it (Act I is four chapters; hints on a trip; detours cost time). | PR 135; DESIGN_AUTHORITY.md:32-40 | Main carries a paraphrase marked "not yet read back by the owner". Section 6 says what is still missing from it. | S | docs |
| OWNER | *"That the contract's approval of Toko Move covers a spin-off of this kind under that name"*, and a neutral web address from the first day. | Without it Piritori has no store page. | <hub>/toko-move/ROADMAP.md:195-199 | COMPLETE_GAME_PLAN.md 6.2 says no repository holds the answer. | S | release |
| CONFLICT | What Toko Move may say about Piritori. Toko Move: *"It carries nothing of Piritori: no characters, art, name, door or code."* Piritori: *"Toko Move has none of Piritori's adult content, only a door."* | One of the two builds will be wrong. | <hub>/toko-move/ROADMAP.md:187 and VERSIONS.md:1715; DESIGN_AUTHORITY.md:40 | Today there is no door in Toko Move. COMPLETE_GAME_PLAN 2.5 plans one line, "one for the east", which the owner sees first. | S | release |
| CONFLICT | Whether pictures must be approved before Act I counts as finished. DESIGN_LOCKS: *"the approved art pipeline produces registered runtime assets"*. The owner, 2 October: *"Stand ins should be the only characters used until others are proven to work."* | As written, Act I can never be finished. | DESIGN_LOCKS.md:348 and its note of 2026-10-25; DESIGN_AUTHORITY.md:193 | PR 101 asks it as question 3: *"The art rule in the 'feature complete' list."* ROADMAP G4 is to rewrite the list with the owner. | S | docs |
| CONFLICT | Which character art is the approved one. DESIGN_AUTHORITY and APPROVALS still list *"modular v03 characters and equipment"* as approved; the 8 November ruling says *"replace the old UI and modular cast library."* | An artist who starts at the register builds the thing that was thrown out. | DESIGN_AUTHORITY.md:29 against 634; art-library/APPROVALS.md:11-14 | The replacement text exists only on PR 132's branch. | S | docs |
| CONFLICT | What a fight should look like. The "active visual baseline" and ART_BIBLE say fights keep *"the same cut-paper and hand-marker construction"*; on 23 December the owner asked for *"good 3d"* and v4.73 fixed Night Shift as the reference. | Same risk as above. | DESIGN_AUTHORITY.md:604-627 against 5-12; ART_BIBLE.md §12 | v4.105 follows the newer word (3D people with an ink line). | S | docs |
| CONFLICT | ART_BIBLE rule 2 against itself. Line 50: *"Two material families, split by layer — owner ruling, 2026-08-24."* Line 410: *"Until it is ruled on, rule 2 stands as written."* | Small; a reader stops halfway. | ART_BIBLE.md:50, 410 | The ruling is the newer word; line 410 was not updated. The same book still calls Arvo's idle "minimal" (line 957), which DESIGN_AUTHORITY.md:69 overruled. | S | docs |
| CONFLICT | Does Godot's pause stand? ROADMAP §9: *"Godot: 'Pause.' … No ports before G4."* DESIGN_AUTHORITY: *"Godot starts again."* | ROADMAP also uses the pause as its reason to close PRs 63 and 64. | ROADMAP.md:297-302 against 214; DESIGN_AUTHORITY.md:14 | 23 December wins. The two PRs are still overtaken, but because Godot's fights are Night Shift now. | S | docs |
| CONFLICT | *"nothing plays over the labelled placeholder any more"* against the web build, where six meetings do. | It is why nobody has fixed the first row of this table. | QUEUE.md:1959-1962 against app.js:1034 | True in Godot, false on the web. `web/js/v3/testlist.js:153-168` still says the two paintings do not exist. | S | docs |

### 2. Counts

43 rows: OPEN 13, OWNER 12, PART 9, CONFLICT 7, UNSURE 2.

**DONE: 27 requests found built** (eleven of them paintings of places), not listed above. The notable ones: a painting made for every place the campaign visits; Toko cut into eleven pieces and acting at his counter; Jaska's and Aatami's cut-ins with the speech bubble the owner steered; Arvo rigged, with a jaw; licensed fonts that work in Finnish and are served from the game itself; the map drawn from real 2003 Kallio geography; F01 and F02 remeshed, textured, rigged, given fingers and corrected arms (v05); one skeleton and one set of movements for every fighter (v4.105, which ends the shared-clip problem of September); the Bear Path bear and gravel, and its two comparison looks; the character register with its `status`, `check` and `validate` commands. Of the pull requests, 67 and 91 are done in this sense, and 68 nearly so.

### 3. DROPPED, and what dropped it

| What was asked for | Dropped by |
|---|---|
| ART_REQUEST, ART_PROMPTS, ART_BRIEF_CONCEPT and ASSETS as a shopping list: night and day map plates, nine pin glyphs, four heat states, five breakable cover props, four arenas, fighter poses in five states, eleven weapons in the risograph style | Each file's own "LEGACY PRODUCTION HISTORY" banner; the map became live geometry; fights are Night Shift (24 October: *"You should be looking at C19"*). Key art is the one line still worth keeping (in the table). |
| The modular cast: split heads, hair, torsos, legs, grips and sockets; light and heavy frames; ART_BIBLE §20 steps 1-4 | 8 November: *"Keep those three; replace the old UI and modular cast library."* |
| Paper fighters, more runner in-betweens, re-skinning the formation board, the alley battle layouts, the choice between battle pictures v01 and v02 | 24 October: *"This is awful and wrong. You should be looking at C19."* Withdrawn in v4.73. |
| Toko as a 3D layer over the counter | 21 October: *"Approved, put it in the game"* (the paper Toko). |
| Two speakers side by side on one screen (QUEUE.md:65; PR 133) | 9 November: too cluttered, show the one speaking. |
| One bought set of fight clips for the whole cast; re-rigging the other twelve bodies (MESHY_CAST_MIGRATE, PRs 63 and 93, QUEUE.md:3260) | v4.105: own movements on one shared skeleton. |
| Repairing F02's hands, "keep F01's bulky hands?", hand quality for close-ups (BLENDER_REPAIR_CHECKPOINT_V04.md:34) | v05 replaced v04 on 12 September; v4.105 closes every fist round what it holds. F02 is not among the ten bodies. |
| Bear Path's own 3D faults: trees that hide a fighter, bodies 16-18 cm in the ground, floating feet (PR 68) | The park's fight is fought in Night Shift now, with its own camera. The sinking has a smaller successor in the table. |
| Arena dioramas (Hermanni, Kattilahalli and the rest) as the stage for fights | Parked in September ("awful", they bury the fighters); Night Shift builds its own places. |
| Kallio courtyard v02 "user review still required" (APPROVALS.md:35) | The game uses v05 and the backyard painting. The approval question itself lives on in the table. |
| The three Aatami outfits: cardigan, parka, corduroy (first version of PR 108) | The owner chose nine other pictures on 24 October. |
| "Can a crew member die in Act 1?" (PR 101, question 9) | COMBAT.md:693, owner, 22 August: *"People die."* |
| "Freeze the formation board now?" (PR 102, question 1) | 24 October, and v4.73 onwards. |

### 4. Documents that now mislead and should be marked as history

- `art-library/APPROVALS.md`: says 42 registered ids (87 today), lists the modular cast as approved, does not know most of the paintings in use. The most important one to correct, because every art task starts there.
- `DESIGN_AUTHORITY.md` "Active visual baseline" and "Active art status" (604-650): modular v03 as the main baseline, fights in cut paper.
- `ROADMAP.md` §9 (297-309): Godot paused; PR 103 waiting for a pick already made; reasons to close PRs 63, 64 and 68 that no longer hold.
- `design/COMPLETE_GAME_PLAN.md` 1.1: "release `g2/shipment-night` as v4.105". That number went to the new people in fights.
- `QUEUE.md`:1950-1966 (placeholders gone) and 3260 (one Meshy clip set); `web/js/v3/testlist.js`:153-168 ("no scene art exists"); `JS_BUILD_CATCHUP.md`:276 (same).
- `design/C19_CAMPAIGN_FIGHTS.md`:11 links to `../CAMPAIGN.md`, which is only on PR 102. The link is broken on main.
- `art-library/cast3d/README.md` ("the thirteen bodies"; the hooded woman "undecided"), `art-src/SHEETS.md`:64 and 104 ("NOT REGISTERED"; both are), `art/v3/README.md` and `art/v3/QA.md` (52 files, August).
- `MESHY_PILOT_RESULTS.md`, `MESHY_AGENT_HANDOFF.md`, `BLENDER_REPAIR_CHECKPOINT_V04.md`, `FIGHTER_ANIMATION_CONTINUITY.md`, `art-src/meshy-input/MESHY_CAST_MIGRATE.md`: September's 3D work, ended by v4.105. `art-src/meshy-input/new3/README.md` describes characters that failed. `3D_PIPELINE.md` is half current (the register and its checks) and half a plan for a service nobody has asked for since.
- `art-library/MODULAR_CHARACTER_SYSTEM.md`, `art-library/CATALOG.md`, `art-library/README.md`, `art-library/characters/concepts-3d/README.md` ("awaiting selection"), `art-src/NANO_BANANA.md` (paths from the old repository).

### 5. The 23 open pull requests

| PR | What it wanted | Is it on main? | Verdict |
|---|---|---|---|
| 39 (5 Sep) | A note: Godot sideways, web upright; the Hermanni stage hides the fighters | Not the note; the stage is parked | overtaken |
| 63 (6-7 Sep) | Thirteen sets of fight movements so Godot's people move, made free in Blender | No. v4.105 does it another way | overtaken. Copy out the "wrong character" lesson first |
| 64 (7-11 Sep) | Godot fighters choose where to step instead of at random; and the long-term scope "one project, options A, B, C" | The code no; A and C were settled by C.19; B (a branching map) is mentioned in `PIRITORI_CHAPTER_EXECUTION.md`:12, 36 | overtaken |
| 65 (9 Sep, draft) | Real strength numbers in the old board fights | No; that board is only training now | overtaken |
| 67 (11-12 Sep) | Handoff papers for the two 3D pilot fighters | Yes, in a newer version | already on main |
| 68 (11-17 Sep) | Bear Path's two looks, F01 and F02, and the plans around them | Yes, all but a small check of the old map and missions (`design/M0_MAP_MISSION_AUDIT.md`, its tool and its workflow) | already on main |
| 72 (13 Sep) | A production note: one beautiful playable fight first, stand-ins until people are good enough | Not the file; its ideas are in later rulings | overtaken |
| 75 (13 Sep) | A register of five more 3D characters: four failed on their hands; the owner called the fifth, the Street Worker, *"Perfect."* | No | overtaken. It is the only record of that yes and of the order numbers |
| 91 (17 Sep) | Looking at a place on the map without going there | Yes, rebuilt in v4.52 | already on main |
| 93 (2 Oct) | The muscle's body moves again | No; v4.105 replaced it | overtaken |
| 101 (11 Oct) | What Act I needs to be complete, 13 steps, 10 questions | Folded into ROADMAP; corrected copy on PR 135 | overtaken |
| 102 (17-18 Oct) | C.19 as the reference for fights, and an art plan for everything around them | Fights yes; the art plan no | overtaken as a whole, but it holds owner decisions (section 6). Copy, then close |
| 103 (18-22 Oct) | A kit for drawing cut paper in code, with sample boards | No | owner must choose (the owner picked A on 17 October; the 8 November ruling came later) |
| 104 (19-22 Oct) | Toko's counter in that paper; all of it visible on a sideways phone; a test link | No | keep the sideways fix and the test link; the paper look goes with 103 |
| 106 (22 Oct) | Toko's sounds | No | keep: redo on today's code, then the owner listens |
| 108 (24 Oct-18 Nov) | The owner's nine Aatami pictures, brief and checks | Two of nine | keep: the source pictures can go to main without approving anything for the game |
| 118 (30 Oct, draft) | The review page can also show the sideways Aatami | No | keep only if 108 goes on; otherwise overtaken |
| 119 (7 Nov, draft) | Lessons from Toko Move for one meeting; a report on fight tactics | No | overtaken by 132 |
| 132 (8 Nov, draft) | Meetings as a 9:16 scene with real saves; removes 414 old files | No; fully contained in `feat/meetings-scene-view`, which is newer | owner must choose, through that branch and never on its own |
| 133 (8 Nov, draft) | Aatami and Jaska together on screen | No | overtaken (9 November, one speaker at a time) |
| 134 (9-11 Nov, draft) | Aatami with Toko, and a list of what the owner must decide about Aatami | No | overtaken as code; its two questions are still open (in the table) |
| 135 (11 Nov) | The producer's design paper and a corrected Act I plan | In paraphrase only | owner must choose |
| 136 (12 Nov, draft) | Aatami beside Arvo | No | overtaken; one question left: should Arvo look cleaner and more graphic than Aatami in the news? |

In short: keep 104 (in part), 106, 108, and 118 with it. Owner must choose: 103, 132, 135. Already on main: 67, 68, 91. Overtaken: 39, 63, 64, 65, 72, 75, 93, 101, 102, 119, 133, 134, 136.

### 6. Plans and decisions that exist only on a pull request

Copy these to main before anything is closed.

- **102**: the owner's words of 17 October (*"All non-battle graphics need to be over hauled, see recent paper cut graphics in Radio Free and the motion graphics side."*; *"You have not been given command to copy the style exactly, your command is to look at the tech and compare to original concepts and references"*), the pick **"A, restrained."**, and the six-step art plan (paper kit, Toko's counter, the city map as a relief, places, ledger and news, Godot).
- **135**: what a good evening of play should feel like (*"strategic elation"* from selling, fighting and getting through the streets as an up-and-coming hustler; the producer's paraphrase); the kinds of thing a place can offer (seller, shop, information, hiring, story, mission) with Piritori square having two or more; detours cost time and maybe money; Act II with modern technology, alpha-PVP, Pasila and Töölö on the map, the police larger, a finale of about twelve days.
- **101**: the list of what is still missing for Act I. Not taken up elsewhere as far as I could find: the city sounds, the wording of the art condition, the screen-size and accessibility pass on real devices. It also holds two art rules said by the owner in conversation and written nowhere on main: hands without separate fingers are fine, and a flat drawing of every new character is shown to the owner before any 3D is ordered. (`art-src/meshy-input/new3/README.md`:33 and `MESHY_CANDIDATE_GATE.md`:78 still reject hands without fingers.)
- **108**: which nine pictures of Aatami the owner chose, the direction ("Think of Kurt Cobain in the Piritori style"), and the older Aatami.
- **132**: three scene plans (`SCENE_CLUB_HARJU_NAV_PLAN.md`, `SCENE_OVERLAY_NEXT_PLANS.md`, `SCENE_CLUB_CAMPAIGN_INTEGRATION.md`) and a cleaned-up approval register that would settle two of the conflicts above. It also notes that `enc-courtyard-last-call` is filed under Jaska's Scene Club (`jaska_studio`) while it plays in Torkkelinmäki. The player sees the right name; the data is wrong.
- **134**: the owner's review list for Aatami (mouth, layout).
- **64**: the long-term scope with a common request and result for every fight engine, and the owner's *"These all are a part of Piritori the project."*
- **75** and **93**: order numbers, costs (100 and 77 credits) and file hashes of 3D characters, needed only to avoid paying twice; and the yes to the Street Worker.
- **72** and **119**: nothing that later rulings do not cover, apart from 119's small report tool for fight tactics.

### 7. Toko Move's papers, only what touches Piritori

- **The order is ruled** (24 October, `<hub>/toko-move/ROADMAP.md`:173-201): Toko Move first on itch.io, then "Toko Move: Piritori" as its own page with its own adult rating, later renamed "Piritori". `piritori-eden` records the order and the name, but not the reason: only Toko Move is approved in the owner's contract.
- Nothing has been uploaded, on the owner's word of 8 November (COMPLETE_GAME_PLAN.md §2).
- The door between the games is a conflict (in the table). `ACT1.md`:221 calls it *"a phrase, nothing more"*; `FEATURES.md`:56 forbids "Piritori content of any kind".
- The map packs both games use came from Piritori's map work (`TRANSIT_LAYERS.md`:38, `VERSIONS.md`:3810). A correction to that geography belongs in both.

### 8. What I could not settle

- Whether PR 104's sideways fault still shows: needs a look at a phone.
- Whether "new4" is still wanted: the owner's answer on the ten bodies.
- Two statements rest on somebody else's reading and not on mine: that the 9:16 branch fails 7 of 11 checks and lacks three backgrounds (COMPLETE_GAME_PLAN.md §2), and that no contract text is in any repository (6.2).

## Part 5: the queue, the decisions and the handoffs

## Part `queue`: QUEUE.md, DECISIONS.md, the handoffs and the agent files

Checked against `main` at `336ac60` (v4.106), 23 December 2026. Read only. No tests, browser or Godot were run.

- `QUEUE.md` has no `Q-0xx` ids. Its entries are traced here by line, as `QUEUE:123`. Other ids kept: `D00x` (scenario atlas), `§` and `G` numbers (ROADMAP), `1.1`-`6.4` (COMPLETE_GAME_PLAN, "CGP").
- `<Suds-Jack>/QUEUE.md` has **no** Piritori or Toko Move entry (searched, 0 hits).
- `DA` = DESIGN_AUTHORITY.md, `RM` = ROADMAP.md.
- "Night Shift" is the fight players meet. The old board (`battle.js`) is now only the training fight and the fallback without 3D. A rule that lives only in `battle.js` does nothing in a real fight.
- Fight sound (v4.106) and the trial 3D people in Godot are left out, as asked.

| status | item, in plain words a player or the owner would understand | why it matters, one short line | source file:line | evidence (what you looked at) | size S/M/L | area |
|---|---|---|---|---|---|---|
| OPEN | Skills your crew learn do nothing in a real fight | The crew card sells 52 skills; the player spends points for nothing | QUEUE:1593-1814 | `web/crew-run/run.js:36` copies `skills`; nothing in `web/crew-run` or `web/fight-module` reads them. Only `battle.js`/`resolver.js` use four of them | L | fights |
| OPEN | Three of the five perks (speed, wits, nerve) do nothing in a fight | A level-up choice with three empty answers | QUEUE:1603 | `run.js:35-36` reads only `toughness` and `strength` | M | fights |
| OPEN | Weapons you buy or take never reach a fight | Shops and loot sell something the player can never use | QUEUE:2085-2092 | `campaign-adapter.js:26-29` reads only the person's authored weapon, else a bat; `run.js:22` refuses a change of weapon in the campaign; hires start with `[]` (`people/hiring.mjs`); street seller and Toko sell weapons (`app.js`, `toko.js`) | M | fights |
| OPEN | A hurt person fights at full strength, even one who is critical | Wounds are shown but cost nothing in the next fight | QUEUE:1-32 (triage), CGP 1.5 | `run.js:35` sets `hp:maxHp`; `campaignCondition` and `campaignCritical` are written in `campaign-adapter.js:87-88` and never read; `deployedCrew` (`state.js:269`) skips only the missing | M | fights |
| OPEN | No wound ever heals | A hurt crew stays hurt for all ten days | CGP 1.5; RM:9 | The one treatment (`state.js:1187`) turns a critical wound into an ordinary one; no rest or doctor exists | S | city |
| OPEN | You cannot pick who goes to a fight | The first three hired always go | CGP 1.4; RM:9 | `state.js:269-274` takes the first three; `app.js:306` fills `deployed` the same way; no screen changes it | M | UI |
| OPEN | Glory (a near-death or double-kill reward) is never given | A promised reward that cannot happen | QUEUE:1601 | `grantGlory` (`state.js:375`) is called only from a test | S | fights |
| OPEN | Personality traits are only words | The code says every trait is a behaviour; none is | QUEUE:1593-1814; `people/roster.mjs` | Trait ids appear only in `people/roster.mjs`; no rule reads them | M | fights |
| OPEN | The crew card shows only one trait of several | The player cannot see who they hire | QUEUE:99-102 | `app.js` `renderCrewCard` and `renderHireCandidate` use `traits?.[0]` | S | UI |
| PART | Fights stay small: two or three crew against three rivals. Missing: bigger fights, and Aatami alone | Ruled as 2 to 10+ people a fight on 13 September | ACTIVE_CONTEXT:195 | `run.js:25` "Choose two or three ready crew"; at most three rivals | L | fights |
| OPEN | Careful fighting barely pays (about 5 points better than rushing) | Planning should win; the target is 15 points or more | RM §5; CGP 1.6 | RM §5 table: rounds 2.8 (target 4-6), someone down 37% (20-30%), straight-out getaways won 76% (under 50%). Not re-measured here | M | fights |
| OPEN | More rivals arriving during a fight | Adds pressure late in a fight | QUEUE:1018 | Exists only in the stand-alone cabinet (`run.js` around 180), not in campaign outings | M | fights |
| PART | Police: they arrive and you choose an answer. Missing: they never act on the board, cannot turn hostile, the rivals get no choice, and the side they enter from is a guess | Police are scenery after one choice | QUEUE:203, 1224-1297 | `run.js:160-168`; `POSTURES` has two answers | M | fights |
| OPEN | Talking your way out during a fight | A non-violent way out | QUEUE:960-1050; RM §4 | `run.js:112` refuses it in campaign outings | M | fights |
| OPEN | Bottle and rock as things to throw | Owner: "2 b add bottle and rock" | DECISIONS:149-168 | No throw code in `web/crew-run` or `web/fight-module` | M | fights |
| OPEN | Fight and career numbers never judged in play: resale prices, a career of 10 fights, training as two fights, police and skill tiers | All are first guesses | QUEUE:542, 701, 1668 | Constants still carry "placeholder" notes; no playtest record in the repo | S | fights |
| OPEN | No way to let a hired person go | Wages run every night with no exit | QUEUE:89 | No release action in `app.js` or `state.js`; only retirement, arrest or loss | S | city |
| OPEN | A retired hire can come back and then never ages | Breaks the ten-fight career | QUEUE:89-95 | Comment above `hireFromPool` (`state.js:942-948`) describes it; `ageCrew` skips anyone in `retiredCrew` (`:334`) | S | city |
| OPEN | Hires are nearly identical and never run out | Hiring is not a decision | QUEUE:765-768 | `people/hiring.mjs`: three new people a day, stats differ by one point | M | city |
| OPEN | Six reused faces for every hired person | The same face with different names | QUEUE:106, 758 | `PORTRAITS` in `people/hiring.mjs` has six | M | art |
| PART | People on the street and in fights are mostly one gender per role | The cast looks the same | QUEUE:919, 958 | Role bodies in the manifest; the ten trial people of v4.105 add variety but are not the default | M | art |
| OPEN | Small name lists: no female forms of Russian family names, no names by age | "Galina Smirnov" is wrong | QUEUE:188, 756, 2623 | `GIVEN`/`FAMILY` in `people/roster.mjs` | S | story |
| PART | The finale: choose who goes and which way, with the odds shown. Built on a branch, not in the game | Today the end of the chapter is one hidden roll | QUEUE:12, 1568; CGP 1.1; RM:9 | `resolveOperation` (`state.js` ~867) on main is one roll; branch `origin/g2/shipment-night` (5 commits) is not merged | M | story |
| OPEN | The stash house you win from a clean shipment does nothing | The best ending pays an empty prize | QUEUE:1547-1550 | Written at `state.js:885`; only `chapter.js:24` reads it, to count it | M | story |
| PART | Chapters 2 to 4 do not exist. The turn to the next chapter is written but never used | The game ends on day 10 | QUEUE:127-160; CGP 4.1-4.4 | `turnChapter` (`chapter.js:57`) has no caller in the game; content has one chapter | L | story |
| PART | A job every day. Missing: jobs share no block with story; days 8 to 10 have thin blocks | Quiet days feel empty | CGP 1.7; RM:9 | 20 blocks, 17 scenes in `era1-slice-v1.json`; day 8 night, day 9 day and day 10 day have no scene | L | story |
| OPEN | Six story scenes show a drawn stand-in instead of the finished picture (Siltasaari bank three times, Harju pitch, Jade Lantern, courtyard) | The art is finished and shipped; the player never sees it in those scenes | found in the check, not in any plan read here | `scene_asset_id` is empty on `enc-first-sale`, `enc-runner-at-tram-stop`, `enc-bank-counter`, `enc-jade-window`, `enc-courtyard-last-call`, `enc-pasila-ledger`; `app.js:1034` then draws `genericScene()`; all four pictures are in `art/v3/scenes/`. Godot finds pictures by place, so it differs. Whether the bank picture fits all three scenes needs a look | S | art |
| OPEN | D005: the courtyard showdown is filed at Jaska's studio | The scene's own data names the wrong place; the web shows the right name only because of an override | SCENARIO_ATLAS:367; `design/scenario-atlas.json:1438` | `enc-courtyard-last-call` has `site_id: jaska_studio`, `anchor_override_id: torkkelinmaki`; `app.js:1021` uses the override for the name | S | story |
| OPEN | D004: Arvo has no place you can visit | He is only on the news tab | `design/scenario-atlas.json:1432` | Status "unassigned"; no Arvo site in the content | M | story |
| PART | Some places on the map lead nowhere special: Kattilahalli has a job but no story; Suvilahti yard, Hakaniemi market and Sörnäinen metro have no scene | Empty places | QUEUE:936, 1398 | No scene uses those sites; `pickup-boiler-hall` in `doors-v1.json` is the only Kattilahalli job | M | story |
| OPEN | Chains of small missions, and a late raid on the Jade Lantern that the player starts | Written down as allowed; nothing built | DECISIONS:46-50 | No "raid" in `content/` | L | story |
| OPEN | One news bulletin in the whole act | The news tab is empty after day 3 | QUEUE:1057; CGP 3.1 | Only `news-markka-afterlife` in the content | M | story |
| OPEN | Only one good to trade; six named goods and fakes are decided but not built | Trade is one number | DECISIONS:199-237 | Only `piri` in the market | L | city |
| OPEN | Weather never changes a price | The market model has it; the game never sets it | QUEUE:261-265 | `board.js:124` reads `state.condition ?? 'clear'`; nothing sets it | S | city |
| PART | Market screen: price and reason are there. Missing: bars for each factor and marks for how sure you are | The player cannot learn the market | QUEUE:261 | `board.js`, `renderMarket` in `app.js` | M | UI |
| PART | Real trams are drawn but not used: no waiting, no live vehicles, no crowding | Travel is a straight line | QUEUE:234-265 (L3 at 247) | `map/kallio-corridors-v1.json` is not loaded by the web | L | city |
| OPEN | The fence always pays the same rate; no better fence to earn | No reason to build trust | QUEUE:1088-1091 | `resaleAt` (`state.js:565`) uses one rate | M | city |
| OPEN | Every place on the map is the same circle; no icon for shop, job or person | The map is hard to read | QUEUE:1414, 1851 | `anchorSvg` (`app.js` ~660) draws one circle and, at most, a story or door mark | M | art |
| PART | Map marks: story lead, open door and "you are here" work. Missing: goal progress, known dealers and "?" chances | The player must open the Ledger to know the goal | CGP 3.2; DA:32-40 | `app.js:659-679`; goal only in the Ledger (`app.js:1176-1198`) | M | UI |
| PART | The Ledger as one place for market, crew, weapons and debts. Missing: a weapons screen; debts are only small tags | Part of the plan for fewer screens | QUEUE:2085-2092 | No Loadout screen in either build; debts at `app.js:1316` | M | UI |
| OPEN | Travel text says a walk "does not turn the block", but a trip costs 30% of one | Tells the player something incomplete | found in the check (v4.98 changed the rule) | `app.js:948` | S | UI |
| OPEN | Screen readers hear "Twelve accurate public anchors"; there are 15 | Wrong for blind players | found in the check | `app.js:858`; 15 in `map/kallio-era1-2003-v1.json` | S | UI |
| PART | Talk scenes with Jaska are live, but he has no spoken lines yet | The bubble shows narration | QUEUE:56 | `app.js:166` "The slice has no spoken lines for Jaska yet" | M | story |
| OPEN | Aatami's face does not answer Toko in talk scenes | Half a conversation | QUEUE:68-69 | `talkSpeaker` handles only people with a cut-in (`app.js:234`) | S | art |
| OPEN | No face for the McCormicks, Sean on the web, or the rival shot caller | Main people without a portrait | QUEUE:1123-1125 | No cut-in for them; Godot `presenter_3d.gd:51` `PLACEHOLDER_SPEAKERS := ["shot-caller"]` | M | art |
| PART | Trial people: missing Finnish winter coats and a body for Aatami; shoes sink up to 10 cm in cover, a lying body up to 22 cm | Visible faults in the web trial | VERSIONS v4.105, v4.106 | Release notes; not looked at on a screen | M | art |
| PART | Languages: the web is English with some Finnish, no Japanese, and fights are English only. Godot has all three, never read by a native speaker | The game is set in Helsinki | QUEUE:109, 503; CGP 3.5 | `app.js:2701` switches en/fi only; 32 lines use `tr('`; `godot/locale/ui.csv` has fi/en/ja | L | UI |
| OPEN | Going up a level is silent on the web | No reward moment | QUEUE:1811 | No level-up sound in `web/js/v3/sound.js` | S | sound |
| OPEN | Godot: talk scenes with the paper cut-ins are not ported | The two builds talk differently | QUEUE:67 | No cut-in code in `godot/` | M | godot |
| OPEN | Godot: the park is not built, so the bear path fight happens in the courtyard | Wrong place for a story fight | VERSIONS v4.104-v4.106 | `night_outing.gd:12` names it; `build-night-places.mjs` `PLACES` has four places, no park | M | godot |
| OPEN | Godot: a wound does not last after a fight | Less at stake than on the web | VERSIONS v4.104-v4.106 | `night_outing.gd:124` works out "hurt"; nothing writes it back | S | godot |
| OPEN | Godot: no strip of open jobs, no playtest notes, and names of rivals and places are English only | Behind the web | VERSIONS v4.106 (what is left) | No such code in `godot/` | M | godot |
| OPEN | Godot: walls do not open up when they block a close view | The fight can be hidden | VERSIONS v4.106 "Port" | Named as missing in the release note | S | godot |
| OPEN | Godot: every choice has the same "risk" picture | The picture says nothing | QUEUE:2060 | `app_shell.gd:1695-1696, 2365, 2651, 2710` all pass `Kind.RISK` | S | godot |
| OPEN | Godot: some flat old boxes remain in the ledger and story screens | Looks unfinished | QUEUE:1868 | `market_ledger.gd:168`, several in `story_ledger.gd` | S | godot |
| OPEN | Godot: the download is heavy; 55 of 142 registered art files (21.36 MB) are used by nothing | Slow first load on a phone | QUEUE:724-737, 797-813 | `export_presets.cfg:9` `all_resources`; `find-orphan-art.py` report. Some of the 55 are web-only, so the list needs a look | M | godot |
| OPEN | Godot has no test that reads the shared market, mission, people and sync answers | The two builds can drift unseen | QUEUE:333-341 | Only `night.json` is read from `port/vectors/` in `godot/tests` | M | tests/tools |
| OPEN | The Godot card on the hub opens a build from August | A visitor sees an old game | CGP 6.3 | `sj-pages/piritori-godot/`, `hub/versions.json:122` | S | release |
| OPEN | The full-run test looks for Toko's old screen, and no workflow runs it | A test that cannot protect anything | QUEUE:430 | `web/test/v3-playthrough.cjs:188,191,206` look for `.scene-viewport.toko`; `app.js` writes `speaker-stage`; not in `gates.yml` | S | tests/tools |
| OPEN | The map and mission audit tool never reached main | The takeover note tells agents to use it | CLAUDE_TAKEOVER:78 | Only on `origin/docs/m0-map-mission-audit` | S | tests/tools |
| OPEN | Godot's debug panel shows that it is slow but not why | Slower fixing | QUEUE:472 | Panel shows frame time only | S | tests/tools |
| OPEN | Three hidden map layers are still generated and never drawn | Wasted work | QUEUE:2474 | `build-map-geometry.mjs:80-82` | S | tests/tools |
| OPEN | Colours in the game and in the art bible differ (three map colours unnamed, two shades different) | The art bible is meant to be the rule | QUEUE:1928-1939 | `godot/ui/palette.gd:27-29`; ART_BIBLE:187, 192 | S | docs |
| OPEN | The big map plates cannot be read on a phone | They were drawn for a desk | QUEUE:1898 | `ux/kallio-master.svg`, `ux/helsinki-era2-master.svg`; reference sheets, not in the game | S | docs |
| OPEN | Some *East of Eden* roles still have nobody; Aida's relationship "remains open" | Needed for later chapters | DECISIONS:39, 77 | Text only; nothing in content | M | story |
| UNSURE | Godot: the city map may be slightly wider than the screen after a resize | Would cut the map edge | QUEUE:2133 | Not reproducible by reading. One phone capture after turning the screen settles it | S | godot |
| UNSURE | Map: side streets may be too heavy, the metro line runs past the land, and land would look blocky if zoom is added | Map looks | QUEUE:2175, 2273, 2408 | Needs a look at a phone picture of the map | S | art |
| OWNER | "are these the people; is the ink look right; who stands in for Aatami, who has no 3D body" | Decides if the trial people become the game's people | DA:11; VERSIONS v4.105 | No later answer in DA | S | art |
| OWNER | "the G1 targets, now specific (ROADMAP §5)" | Opens the work on careful fighting | DA:103-104 | Listed under "Still waiting for a yes" | S | fights |
| OWNER | "the shot caller's suggested answers (`design/C19_SHOT_CALLER.md`)": calls or stances, which three, one or two each, does Aatami appear | Aatami's job in chapter 2 | DA:105 | Four questions with suggested answers, no reply recorded | S | fights |
| OWNER | "the twelve PRs to close (ROADMAP §9)": #39, #63, #64, #65, #67, #68, #72, #75, #91, #93, #101, #102 | Clears old work; 137 remote branches | DA:106 | "Nothing is closed until the owner says "close"." | S | release |
| OWNER | Does "30%" mean what was built? "if "30%" meant something else, for example how often a journey has an event, this reading is wrong" | The cost of every trip | RM §9 item 6; VERSIONS v4.98 (D002) | Built as three trips a block; no confirmation found | S | city |
| OWNER | Arvo "waits on the owner's pick of looks A-D" | His talk scene stays in preview | QUEUE:60-62 | `art-src/cutins/renders/arvo-looks-sheet.jpg` exists; live only with `?cutin=arvo` | S | art |
| OWNER | The hooded lady "waits on the owner's OK of her standing pose v03" | A new street character | QUEUE:63-64 | `art-src/cutins/renders/hooded-sheet.jpg` exists; not in the game | S | art |
| OWNER | D007: "More interiors/personal spaces, public spaces, or industrial spaces?" | Decides the next pictures and places | `design/scenario-atlas.json:1444` | Status still "asked" | S | art |
| OWNER | "should the locked-direction paragraph move to 14 and 11, or should anchors come out of the map?" (now 15 places, 11 active) | The rule and the map disagree | QUEUE:491; DA:594 | Counted in the map file | S | docs |
| OWNER | Many copies of one item are listed separately: "not something to guess at without the owner's read on it" | Long lists late in the game | QUEUE:178-182 | `app.js:1301, 1518` draw one row per item | S | UI |
| OWNER | Gear never wears out in play. "`faulty` has no mechanical meaning beyond a lower price"; "`broken` is still usable"; "Nothing repairs" | Condition is shown and means nothing | QUEUE:1485-1492 | `addEquipment` always gives new; the Godot wear function (`game_state.gd:613`) is called only by a test | M | city |
| OWNER | "The signing fee is the wage, and that is a guess" | Hiring may be too cheap | QUEUE:103, 761 | `hireFromPool` takes one night's wage (`state.js:954`) | S | city |
| OWNER | White suit as Enforcer: "Either the brief updates or the model is re-designated" | Which body plays which role | QUEUE:950 | The brief and the model still differ | S | art |
| OWNER | Unused art: "Someone who knows the intent should rule on these." | Needed before anything is deleted | QUEUE:805 | Now 55 files, was 19 | S | art |
| OWNER | "What "feature complete in 2000s Kallio" means is not yet written down, and it is the next thing worth an owner sentence" | It decides when the next era may start | DECISIONS:193 | No definition found in DA or RM | S | docs |
| OWNER | "Eden's final meaning." | The title's meaning steers the ending | CLAUDE_HANDOFF:58 | No answer found in DA or DECISIONS | S | story |
| OWNER | "whether the Suds-Jack arcade hub is supposed to carry both a Godot build and a separate lighter JS version side by side" | Two cards or one | QUEUE:2227 | Both are on the hub today | S | release |
| OWNER | Hub rule: "Either do one reconcile PR or drop the rule. Owner's call." | An unused rule slows releases | RM §6 | Not done, not dropped | S | release |
| OWNER | Two outside tools: GSAP ("Adding it needs the owner's yes") and `playwright` ("needs either a proper declared `devDependency`" or a written recipe) | Rule 2 says ask before adding one | RM §7; QUEUE:2832 | `web/package.json` has no dependencies; CI installs playwright by itself | S | tests/tools |
| OWNER | "what makes Aatami step back. Three crew is provisional." | When he stops fighting himself | RM §8 item 5 | `aatamiFights` uses three; the number was never confirmed | S | story |
| OWNER | Play it on a real phone and tablet | Every release says "Owner played: pending" | ACTIVE_CONTEXT:15; RM §2 | No device note found since C.19 | S | release |
| CONFLICT | Which document wins: CLAUDE.md puts "2. `PHASING.md`" before "3. `DESIGN_AUTHORITY.md`"; DESIGN_AUTHORITY puts itself second and does not list PHASING | Agents follow different orders | CLAUDE.md:155-157; DA:525-546 | Both read | S | docs |
| CONFLICT | Fight size: "three-person deployed crew" and "four deployed units per side" against "2 to 10+ participants" | The lock is older than the ruling | DESIGN_LOCKS:105-107; ACTIVE_CONTEXT:195 | Both read; the ruling is newer (13 September) | S | docs |
| CONFLICT | Moving in a fight: "unit tile by tile. Repositioning is an action" against Night Shift's free movement on tiles | Same | DESIGN_LOCKS:121; `web/crew-run` | Lock read against the fight code | S | docs |
| CONFLICT | 3D people: "only the moving presenter inside the TV uses 3D" against the same book's pipeline for "Every 3D character" and the December trial | Art agents read the wrong rule | ART_BIBLE:952; ART_BIBLE:657 onward | Both read | S | docs |
| CONFLICT | Size of the game: "twelve-anchor graph ... eight active" and a "seven-day spine ... fourteen blocks" against 15 places, 11 active, 10 days, 20 blocks and 17 scenes | The ruling book describes an older game | DA:594-598; content and map files | Counted in the files | S | docs |
| CONFLICT | The next step: "G0/G1 ... v4.79" against "the shipment night goes live; nobody loses a game; ..." | New agents start on the wrong work | CLAUDE.md:5, AGENTS.md:5; RM:9 | Both read; RM is newer (23 December) | S | docs |

### DROPPED, with the ruling

| item | source | ruling |
|---|---|---|
| Old fight board: grid, stances, MARK, intent ladder, `read_penalty`, sync fire, six lanes, cap of 4, "fourth row", grid always visible | QUEUE:269-374, 515-557, 960-1050, 1702 | C.19 is the fight; the board is not re-skinned (owner, 23/24 October); 2 to 10+ people (13 September) |
| Old Godot battle stage, Meshy fight clips, retargeting, dioramas, backdrops | QUEUE:559-690, 857-923, 2846-3266 | The same C.19 ruling; stand-ins only (2 October); own movements for the trial people (23 December) |
| 3D bodies and talking animation for speakers | QUEUE:1100-1197 | Paper cut-ins; talkers need no 3D (23/24 October) |
| Two speakers on one upright screen | QUEUE:65-66 | "too cluttered"; show the one speaking (9 November) |
| H4 territory corners | QUEUE triage | Shelved, 30 September |
| NEW4, six characters | NEW4_HANDOFF.md | Parked by the stand-ins ruling (2 October); overtaken by v4.105. The branch holds an empty list |
| "Piritori has no combat layer" and its first PR sequence | CLAUDE_HANDOFF:49 | Written before C.19; fights are in the game |
| Choice of fight base A/B/C, and look 03 against 06 | ACTIVE_CONTEXT:75, 212 | C.19 chosen, 24 October; "looks good for now", 27 September |
| Rename `legacy/` to be the web build | START_HERE.md | The web build is `web/`; `legacy/` is only an archive |
| Hermanni as an open story question | QUEUE; ACTIVE_CONTEXT | Training area, 28 August |

### DONE: 45

1. Trips and trades cost 30% of a block in both builds (D002, v4.98). 2. Missing and arrested crew can come home (v4.92). 3. Fallen rivals' weapons go to the stash and the fence (v4.93). 4. Blows can miss (v4.90). 5. Rivals press on. 6. Later rout. 7. Police clock (v4.84, v4.88, v4.94). 8. Nightly wages. 9. Career and retirement. 10. Training. 11. Named crew flagged. 12. Names paired by origin. 13. Street weapon seller. 14. Tag for goods you can only take. 15. Hard cover in Night Shift. 16. Cost shown before the police answer. 17. Ten days and 20 blocks. 18. 17 scenes. 19. Shipment night playable on day 10. 20. Jobs at Sörnäinen. 21. Jobs at Suvilahti. 22. Real streets on the map. 23. Real water. 24. Real rail. 25. Real tram lines drawn. 26. Map legend. 27. M1 inspect a place. 28. M2 travel. 29. Opening scene. 30. Toko at his counter (v4.70). 31. Jaska's talk scene (v4.80). 32. Pictures for the four placeholder places (files made; see the row on six scenes). 33. Playtest notes (v4.103, v4.104). 34. Header fits. 35. Web phone captures. 36. Godot phone captures. 37. Shared check of screen frames in both builds. 38. Test time limits. 39. Text baked into pictures is now marked and read. 40. Parka man out of the fight pool. 41. Mistakes check at the end of a session. 42. Godot Night Shift. 43. Godot fight controls for a gamepad. 44. Godot full-screen fights. 45. Shared answers for the fight rules (`night.json`).

### Documents that now mislead and should be marked as history

- `QUEUE.md`: about half is the old fight board. Its triage (25 October) is older than v4.80 to v4.106, and says a fight gives no loot, which is no longer true. It has no ids.
- `START_HERE.md`: Godot first, seven days, fourteen scenes. It has a one-line banner, but the body still gives orders.
- `CLAUDE_HANDOFF.md`: "no combat layer".
- `CLAUDE_TAKEOVER.md`: says M1 and M2 are not started; both are done.
- `NEW4_HANDOFF.md`: no history banner.
- `ACTIVE_CONTEXT.md`: describes C.18/C.19 on the old `piritori-c17` branch.
- `CLAUDE.md`: line 5 (v4.79, G0/G1), 15-16 (v4.40), 65-69 and 191-193 (no address options or debug panel), 166 (seven days), 254 (215 checks). `AGENTS.md`: lines 5-10 and 53-55.
- `DESIGN_AUTHORITY.md:594-598` and `DESIGN_LOCKS.md:105-121`: older numbers, see CONFLICT.
- `design/scenario-atlas.json:1425`: still lists D002 as "asked"; v4.98 answered it.
- `mistakes.md` and `DECISIONS.md` are current.

### Old questions in these files that no longer need an answer

- QUEUE:517-519 "Deployment is still capped at 4 a side" and QUEUE:552-557 "Should the full grid be permanently visible?": old board.
- QUEUE:156-160, no hint that Sörnäinen is the goal: the Ledger now names the shipment, day 10 and the harbour from the start (`app.js` ~1195-1206).
- CLAUDE_HANDOFF:56-62, except Eden's meaning: Aatami is the lead, four chapters of ten days, the goods are named.
