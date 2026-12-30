# TO DO: the one list

Owner, 23 December 2026: *"check all the historical plans and make a to-do list."*

The roadmaps, plans, briefs, queues and decisions in this repository and the 23 open pull requests were read, and every item was looked up in the code, not in another plan. What is built is not here, and neither is what you later ruled out.

- **This list decides what comes next.** [ROADMAP.md](ROADMAP.md) and [design/COMPLETE_GAME_PLAN.md](design/COMPLETE_GAME_PLAN.md) say why. Every other plan is history.
- **NEW**: no current plan had it. **Yes**: you have already said yes. **?**: it waits for one of the questions at the end. The rest is proposed, and one "no" from you removes it.
- S, M and L are sizes. Tick a line only when it is live and somebody can play it.
- Found something? Add one line here. Do not start another list.

## The order now (owner, 28 December 2026)

*"I mostly aim to play the game in portrait and test later at landscape. [...] this style needs to help the rest of the game visuals but we will do rest of cinematics later, maybe 4 per act. Next stages are getting the rest of the game to this polish level and optimizing, then it's making the chapters and narrative. All meetings and conversations will be in-game graphics in chosen styles but not pretenders [pre-rendered] videos like this."*

1. **The rest of the game to the arrival film's level of polish, and fast.** Portrait on a phone is judged first; landscape has to work and is judged later.
2. **Then the chapters and the story.**
3. **The other films later,** about four per act. Meetings and conversations are always the game's own live graphics, never a filmed video.

Where a list below says otherwise, this order wins.

What was said about it since (all 28 December 2026):

- **People are 2D, places are 3D.** *"2D faces in the 3D place, places and conversations first."* *"Lights aren't expected to work with 2d assets. Look and style need to fit."*
- **Upright, one person at a time is fine; sideways, two of them, as in a JRPG.** Moving from one to the other may be animated. *"Faces don't need to be that zoomed in always. Sometimes they can have foreground and background like Toko at the Ramen shop."*
- **A talk before a fight shows the fight's own ground, from the fight's own angle, behind the faces.**
- **The arenas are concepts, not final. The 3D is final.** Real places are built from map data and public photographs, best from about 2003; otherwise an educated guess.
- *"Have a unified style as much as possible."* The people are ordered whole, in one hand, from GPT: [PR 140](https://github.com/mbace1/piritori-eden/pull/140).
- **The logo is the first draft,** TO on the left above EDEN.
- **The start screen shows Piritori through the decades:** built, run down, and *"tryin to be made nice again"*.
- He plays on a **Pixel 10 Pro**.

- [x] **0a. Every meeting is a live place** (web, v4.125). In: Piritori by day and by night (Esa, Kello), Karhupuisto (days 4 and 5), Toko's bar with Toko redrawn from his first drawing, the bank (days 1, 3 and 7), the tram stop on Helsinginkatu (day 2), the McCormicks' yard (days 4 and 9) and the Jade Lantern's front (day 6), v4.126; Jaska's room (day 2, day 7 and the visit), the courtyard (day 6) and the harbour (day 10), v4.127. `web/test/talks.mjs` keeps it so. The ground of the fight seen from above behind the talk before it is in, v4.127 (`web/crew-run/face-talk.js`); *left:* a face for the one body that has none (`bruiser`), and words for the end of a fight.
- [ ] **0b. The people, whole and in one hand.** Ordered in PR 140. Until they come, the shots keep the hands we drew out of the picture.
- [ ] **0c. The start screen's decades.**
- [x] **0d. The ground of the fight behind the talk before it.** v4.127, see 0a.
- [x] **0e. Every place you arrive at is a live place, and the book is a book.** v4.128. Still to do: nobody walks about in them; no photographs of the time for Suvilahti, the yard, the quay; the roof sign of the market hall is hard to read.

## Just finished

- [x] **1. Fights have sound** (web, v4.106). Live on the hub since 23 December. Nobody has listened to it on a phone yet (question B). *Yes, S*
- [x] **2. Godot: the same sound, and the new 3D people on trial** (`?people=new`). Published on its own page since 23 December. Stand-ins stay the default in both builds until question A is answered. *Yes, S*
- [x] **3. The game says only true things** (v4.107, web and Godot). Live on the hub since 23 December. About fifty choices, the job cards, Toko's tips and the fight's help page now say what happens, and 296 checks keep it so. *Mostly NEW, S*
  - Left over, small: tram 3 is drawn through Piritori, where it does not run; LOOK AROUND says the same stock sentences in many places.

- [x] **3b. The new fight** (web, v4.108): C.19 replaced by real 3D, in all five places, for everybody. *Yes (24 December), L*
  - Left over: how fast it is on a phone; a body of Aatami's own; bringing it to Godot (*L*).
- [ ] **3c. A deal gone wrong** (web, v4.110): deals go bad as often as they say, in the place you made them, and the choice shows a moving picture of who you are dealing with. *Yes (25 December), M*
  - Left over: the staged deal and the pictures in Godot (*M*); the other meetings keep their painted plates until you say the moving ones are better.

## Next: the map

- [ ] **3d. The Toko Move map is Piritori's map** (web, v4.111). Toko Move's own board, at night, with Piritori's places on it. You tap a place, watch the trip by tram, metro or on foot, and arrive; trouble meets you half way. The map opens into the place and back as one movement (v4.113). *Left:* the Godot map. *Yes (25 December), L*
- [ ] **3e. Tram and walk views from the 3D city,** short and skippable, tried as extra pictures on a trip. The tram by day and by night and the metro are in (web, v4.112), and a street on foot at night (v4.114), all on trial. *Left:* you say whether they stay. *To test: Yes (25 December), M*

- [ ] **3f. One picture** (web, v4.116). The map and every place fill the screen, with one sheet over them; the places are filmed in their own 3D sets and the empty squares are gone. *Left:* you look at it on your phone. *Yes (25 December), L*

## Next: the money and the fights (owner, 25 December)

- [ ] **11a. The trade is a game** (web, v4.117), after Drug Wars and Dope Wars: every place has its own prices, the map shows them, floods, tips, bad packs and finds. It also settles 6 below. *Left:* Godot; four more goods; the debt and the evening line of 11. *Yes (25 December), L*
- [ ] **8a. More to do in a fight.** The shove is in (web, v4.118). *Left:* throw what is lying about, what the place itself does, hold somebody, tell him to go, throw the bag. [design/BATTLE_OPTIONS.md](design/BATTLE_OPTIONS.md) *Asked for (25 December); one question in it, L*
- [ ] **8c. A conversation is a scene** (web, v4.119): drawn faces that talk, line by line, over the place they stand in. It settles 42 and most of 36. Everybody is drawn, in one style, since v4.125. Anne, the clerk and Mei Lan are chosen (28 December, [art-src/talk/README.md](art-src/talk/README.md)). *Left:* moods (glad, angry); the same talk in Godot (*M*). *Yes (25 December), L*
- [ ] **8d. The fight's people, a second pass** (web, v4.120): eleven of them are made from the drawings, Aatami is himself ([art-src/people3d/README.md](art-src/people3d/README.md)). *Left:* you look at them on your phone; the last four (`hired`, `hired-b`, `bruiser`, `raver`); the crew cards, which still show the old paper heads. *Yes (25 December), L*
- [ ] **8e. The fight's places in the same hand** (web, v4.121): an ink line, things to hide behind that belong there, a landmark in each. *Left:* you look at them on your phone; the same things in Godot (`web/crew-run/things.js` written to a `.glb`, then the ink line). *Yes (25 December), L*
- [x] **8b. The first story scene:** Aatami arrives, in a short 3D film (web, v4.123, on trial). The next scenes are listed in the story plan. [design/STORY_PLAN.md](design/STORY_PLAN.md) *Asked for (25 December); three questions in it, M*

## Next: chapter 1 is fair, clear and winnable (web, in this order)

- [ ] **4. Shipment night: pick who goes and which way, and see the odds before you pay.** Built on `g2/shipment-night`, never released. *Yes (9 November), M*
- [ ] **5. Nobody loses a game.** Begin again and the campaign you had is kept; the title screen brings it back (web, v4.115). *Left:* the old "Night Shift C.19" card on the hub, which can mark your crew missing in the same save. *M*
- [x] **6. The first trade counts.** The first sale puts €23 on the €400, and the trade does the rest (web, v4.117). Following only the lit button still ends there: the money is the trade's. *M*
- [ ] **7. You choose who goes, and hurt people heal.** Today the first three you hired always go, no wound ever heals, and a hurt person fights as well as a fresh one. *M*
- [x] **8. What you buy and learn matters in a fight.** Done in v4.116 (weapons) and v4.152 (24 skills, all five points). The biggest thing the plans had missed. A knife, a bat or a gun you buy or take can only be sold again. The skills you pick when somebody levels up do nothing in a real fight, nor do three of the five perks. *NEW, L*
- [ ] **9. Careful fighting pays.** Thinking wins about 5 points more than rushing in. One page with measured options; you pick. *?, M*
- [ ] **10. A fight on offer every day.** Today jobs come only on days 8, 9 and 10. *Yes (29 September), L*
- [ ] **11. Money you can feel.** Prices move where you trade (done, 11a). A missed debt payment has a consequence. One line each evening says what tomorrow costs. Later, a better fence you earn. *Prices NEW, M*
- [ ] **12. Your choices answer back.** 69 of the 89 things the game remembers are never read again: the family you side with on day 9 changes nothing on day 10. The chapter ends on three facts and a question. *M*
- [ ] **13. People play it.** You after 7, five strangers after 12. No finished playthrough by anybody is on record. *Needs you, S*

## Next: Godot, beside it

- [ ] **14. It remembers your game.** It writes a save and never loads it, so every start is a new campaign. *NEW, M*
- [ ] **15. Three faults the web has already fixed.** A family's demand can get lost, a removed road event stops all the others, and an arrested person can retire. (It explains the €400 rightly since v4.107.) *NEW, S*
- [ ] **16. Wounds last after a fight.** *M*
- [ ] **17. The park as a place to fight in.** *M*
- [ ] **18. Supply routes.** The web's best way to earn the €400 is missing. *NEW, L*
- [ ] **19. The job strip, the aim view, the playtest notes, and who you have met.** *M*
- [ ] **20. Talking faces, and Toko in paper at his counter.** *M*
- [ ] **21. Rivals and places named in Finnish and Japanese.** *M*
- [ ] **22. The hub's Godot card opens the new build.** Today it opens one from August that was a black screen on your phone. *?, S*

## After that, chapter 1 grows

Fights:

- [x] **23. The way out:** offer them a chance to walk away in the middle of a fight. *Yes (24 December), in v4.109; Godot has the rule, not the button*
- [ ] **24. Rivals who arrive late,** a watcher who uses the phone in their hand, and a boss who shouts from the corner. *M*
- [ ] **25. More to do than hit:** push somebody, throw a bottle, break cover, more weapons that play differently, fights that are bigger or smaller than three a side. *Sizes: Yes (13 September), L*
- [ ] **26. A quick way through a fight** for people who are here for the story. *M*
- [ ] **27. The practice fight** is still on the old 2D board. *S*
- [ ] **28. What happens to people lasts.** People can die in a fight; you ruled that on 22 August, and today only an untreated wound at the very end can kill. Also scars, friendships, glory for a narrow escape, and retired people who still help. *Death: Yes, L*
- [ ] **29. A crew worth choosing.** Hires are nearly the same, share six faces, never run out, and cannot be let go. *M*

City and story:

- [ ] **30. The morning news is about you,** read by Arvo in paper, in several moods. Today there is one bulletin in the whole game. *Yes (23 October), ?, M*
- [ ] **31. Phone messages.** The phone is in the bag and never rings. *M*
- [ ] **32. Missions are journeys** with a decision at each stop. Today their steps and risks are only text. *L*
- [ ] **33. The hooded lady,** met in random places. Drawn, not in the game. *Yes (23 October), ?, M*
- [ ] **34. Ways through the city that differ,** doors with hours, an address for Arvo, and something to do in the places that are empty today. *L*
- [ ] **35. Doing well gets you noticed:** robberies, warnings, new offers. How you look (armed, drunk, in a crowd) counts. The stash house you win does something. *L*

Look and sound:

- [ ] **36. Faces and lines of their own.** In the meetings, yes (8c). *Left:* the people you hire, Arvo, and whoever stops you on the road. *M*
- [ ] **37. Toko's own sounds.** Built on PR #106, never put in. *Yes (22 October), S*
- [ ] **38. City sounds:** a message, a shop closing, the news starting. *S*
- [ ] **39. Weather, day and night.** The dog, the tree and the grass in the park already have movement nobody uses. *M*
- [ ] **40. Fight places:** the dark way out of the yard, courtyard and street; two fights with no scenery; feet that sink into the paving. *M*

Screens:

- [ ] **41. Fewer words on the talk, the map and the header.** Meetings and fights are done. *Yes (26 October), M*
- [x] **42. A meeting fills the screen.** Done another way (8c), on today's screens. `feat/meetings-scene-view` stays as the record.
- [ ] **43. The map shows your goal, a dealer you know, and "?" for a chance.** Each place opens on its people, goods and jobs. *?, M*
- [ ] **44. It works sideways, and with a controller in the city too.** *?, M*
- [ ] **45. Finnish.** The buttons are; the story and the web's fights are English only. Somebody whose language it is has to read all of it. *Yes, L*
- [ ] **46. Bigger text, stronger contrast, the map as a list.** *M*

Under the hood:

- [ ] **47. Measure a fight on a real phone:** speed, download, recovery. *Needs you, S*
- [ ] **48. The block turn and the end of a fight as explicit state machines** (M4 to M9 in [design/STATE_MACHINES.md](design/STATE_MACHINES.md)), one per release. *Yes (9 November), L*
- [ ] **49. Godot is held to the web for prices, heat, missions and people,** as it already is for fights. *M*
- [ ] **50. Old papers marked as history.** The worst are the locked-direction part of `DESIGN_AUTHORITY.md`, `DESIGN_LOCKS.md` §4 and `art-library/APPROVALS.md`: they outrank newer papers and describe the August game. First copy to main what only exists on pull requests (your art words of 17 October, the nine Aatami pictures). *S*

## Later

- [ ] **51. Chapter 2** (days 11 to 20), with the shot caller. The turn into it is written and never used. *?, L*
- [ ] **52. Chapters 3 and 4,** the Jade raid and the four Pasila endings. *?, L*
- [ ] **53. Go back to an earlier chapter.** *Yes (22 August), M*
- [ ] **54. Offline on a phone.** About 24 MB of pictures and models that nothing shows make it harder. *M*
- [ ] **55. The store version.** *?, L*
- [ ] **56. Act II,** Kalle in Pasila. Not before Act I is done. *L*
- [ ] **57. Far away:** five more goods, trams that run on time, factions you grow with, a harder mode. *L*

Toko Move has its own session and its own list. Its map comes here as a copy (3d); nothing there is changed from this side. One more thing there touches this game: its papers say it carries "nothing of Piritori", ours say it holds "a door". You see that wording before anything is built.

## Waiting for you

These hold something up. One word each is enough.

| | Question | Holds up |
|---|---|---|
| **A** | Aatami now has a fight body made from your own drawing of him (v4.120, on trial). Is that him? | the same body in Godot |
| **B** | Fight sound: does anything sound wrong? Say which. | 1 |
| **C** | Does the Godot fight open on your Pixel, and is it fun? | 22, 47 |
| **D** | Chapter 2: the man in the camel coat who buys Kallio's debts. Yes or no? With it, the four suggested answers in [design/C19_SHOT_CALLER.md](design/C19_SHOT_CALLER.md). | 51, 52 |
| **F** | Arvo is answered (28 December): *"All Arvos look ok. Yellow jacket is the best"*. He wears the yellow jacket; the other four are for special bulletins. Still open: is the hooded lady's standing pose all right? | 33 |
| **G** | Trips: a surprise, as you said on 27 September, or marks on the map that hint at one? | 43 |
| **H** | How much better should careful fighting do? 15 points is proposed. | 9 |
| **J** | May I close the 16 old pull requests that are done or overtaken? I copy out what only they hold first. | 50 |

These can wait. Until you say otherwise the game stays as it is:

- **Rules:** choices do not cost time; the story turns the day (25 December, v4.118). No haggling. The police cannot be fought. A lost fight, deal or job moves the story on; a chapter's own goal missed fails the chapter, and it is played again (29 December, `design/CHAPTER_RULES.md`). Gear never wears out. A hire costs one night's wage. Aatami steps back once three others can fight.
- **Story:** what "Eden" finally means. What "chapter 1 is finished" means. Whether traits change and nicknames matter.
- **Pictures:** most paintings of places were never approved, nor Aatami's two talking pictures. I can put them on one sheet for a single answer.
- **House:** whether the Toko Move contract covers a game called "Toko Move: Piritori". Whether files nothing uses may be deleted. Whether the hub keeps two cards.

## Where this comes from

- **Checked on** 23 December 2026 against `336ac60`. 1 to 13 follow stage 1 of [design/COMPLETE_GAME_PLAN.md](design/COMPLETE_GAME_PLAN.md), with what was NEW put where a player would feel it.
- **The big ones were read twice**, by a reader and then by hand: 3, 5 to 8, 11, 14 to 16.
- **Not checked by playing:** this was a reading of code and papers. Nothing was judged on a real phone.
- **The rows behind each line**, with file and line number, are in [design/TODO_SOURCES.md](design/TODO_SOURCES.md).
