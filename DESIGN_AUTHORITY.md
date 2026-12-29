# Piritori → Eden — design authority

> **Plan of record, 2026-10-25: [ROADMAP.md](ROADMAP.md).** Owner: *"Check all documentation to see if we are going with the plans, adjust pipeline roadmap and plan accordingly. Act as a super producer focused on gameplay."* The rulings below stand; the roadmap orders the work and names the decisions still open (its §8).

## Owner ruling, 2026-12-29 — a chapter can be failed, and won in tiers

Asked whether missing the boat should end chapter 1 the way a win does: *"It depends if the boat is the chapter goal. Chapters always have a fail state and different tiers of win states. Win states unlock next chapter and better tiers also unlock more content"*.

- **Read as:** the boat is chapter 1's goal, so not making it is a failed chapter, played again. Every ruling on chapters, and where they disagree, is in [design/CHAPTER_RULES.md](design/CHAPTER_RULES.md).

## Owner direction, 2026-12-25 (night) — time is not a price; faces that talk

*"Piritori gameplay doesn't rely as much on time as a variable as Toko Moved. There can be a clock but choices shouldn't usually have time impact like Move"*, then *"Sometimes you can wait for a dealer or get delayed but it's not as time critical. So minutes on the options look weird."*, and of the pictures: *"in the fight scene, a character name is on many lines, plus the characters could use an upgrade pass. Maybe environments too. Still looking for a conversation scene where 2d faces are talking like a jrpg (this was in the design)."*

- **Read as, time:** the day and its half stay on the screen, and only the story turns them. Walking, trading, asking and answering never cost time. Built in v4.118. **This ends the 30% rule (D002, 26 October)**, the late doors' closing hour and the minutes on the road. Waiting and being late may still be told in words.
- **What holds the trade back instead:** money, room in the bag, and prices that move when you sell. Walking in circles earns nothing: the road happens once in a half-day.
- **Read as, faces:** a conversation gets its own scene, with drawn faces that talk, over the place they stand in. The November work on meetings ("Go, all 16", one person on the screen, the one who speaks) is the start of it.
- **Read as, people and places:** a pass over the fight's people first (v4.120: made from the drawings, on trial), then the places (v4.121: an ink line, things and landmarks from the drawings, on trial).

Later the same night, about pictures and plans: *"3d cam be used foramy things but sometimes 2day be needed or 2d needs to be reference for 3d you make. Regardless, these are all concepts, some approved final for testing. Read all designs and plans, make your best informed judgement to move forward"*, and *"When you see things like the barman looking very did, that needs to be fixed at some point for a unified style"*.

- **Read as, 2D and 3D:** each where it is best. People talk as drawings, fight as 3D figures, and the figure is made after the drawing. A drawing in the repo may be used for a test without asking; it stays "on trial" until the owner says it is final.
- **Read as, one style:** the measure for people who talk is Esa, Kello and the buyer in `art-src/talk/incoming/`. A picture in another style is not put beside them. How they are made is in [art-src/talk/README.md](art-src/talk/README.md). Built in v4.119.

## Owner direction, 2026-12-25 (evening) — the screen, the trade, and where to look for fights

- **The screen.** *"3d city and places can be used in a way where they can highlight a mood, but layered UI with a animated art should be the view. Map should be big with large info screens of locations. Characters only show up when you enter a location."* *"Paper cut images were original drafts for UI style."* *"But Toko Moved Night mode is currently the clarity example."* Built in v4.116.
- **Empty squares.** *"No need to show the empty squares concept art.. those were mainly meant as backgrounds if the 2d style would have worked"*. Read as: the ten paintings of places from above are not shown in the city. They stay in `art/v3/` as sources, and the flat fight board, which is 2D, may still stand on one. The films that replace them are on trial like the other 3D pictures.
- **The 3D map.** *"When you make a 3d map, it needs to be based on actual data, elevation, buildings, parks, so on"*. A rule for the 3D city from now on. Today's has the right streets and invented houses.
- **The trade.** *"There should be a small stock market type game where you know how much things are costing … as you enter a spot you get tip of someone flooding the area with cheap drug. Sometimes they are laced, etc, but that's the roguelike aspect. There are many roguelike random aspects"*, after Drug Wars (1984) and Dope Wars. Read as: three goods (pilvi, piri, koka) trade in every place, which lifts DESIGN_LOCKS §9.1 (piri only) for the web. A bad pack is only ever *"not what he says it is"*; what is in it is never said. BRIEF's rule stands: no random punishment without a warning you can read. Built in v4.117; the words and the numbers are proposed.
- **Fights.** *"Those games are just excel sheet type games, stock trading.. you need to look at other games for battle options"*. [design/BATTLE_OPTIONS.md](design/BATTLE_OPTIONS.md) is that look, and a proposal.
- **The story.** *"Plan the narrative arcs, chapters, roguelike approach. Even cinematic story telling moments."* [design/STORY_PLAN.md](design/STORY_PLAN.md) is the proposal, with three questions.

## Owner direction, 2026-12-25 — the Toko Move map, added pictures, a deal gone wrong

Three answers to three questions after the pitch film "One city":

1. Should the 3D night city replace the map screen? *"Not replace but can be used for some visuals. We still need the Toko Move map absolutely."*
2. The tram from above, from inside, or both? *"These can be tested as added visuals, since we don't have reliable 2d"*
3. Should trouble always start where you are standing? *"I mean. More like drug deal gone wrong. Card table is fun but not usual in the rain"*

- **Read as, the map:** Toko Move's map is Piritori's map. It is copied here with its source named; nothing in Toko Move is changed from this side. This replaces "no shared engine" for the map only, and overtakes the portrait map in PR #139. Not built yet.
- **Read as, pictures:** the 3D places and the 3D city may supply single pictures and short clips where a painting is missing or weak. They are a test: labelled on trial, never called approved.
- **Read as, trouble:** a fight grows out of business going bad, in the place where the business was. Built in v4.110. The outdoor card table is gone from the courtyard's opening. **The door itself, "The Card Game's Ledger", still tells of a game in a courtyard**: whether it moves indoors is a story question, and it is the owner's.

## Owner direction, 2026-12-24 — the C.19 fight is replaced, not decorated

*"C19 was meant to be replaced with better 3d, upgrades all around"*, *"Color choices can be done later, now it's about bigger progress"*, then of the first pictures: *"Looks ok. Keep working on the battle. Check previous ideas for story, structure, etc"*.

- **Read as:** one large step in place of small ones: the light, the camera, the ground, the places, the people, how they move, the effects and the controls. The rules, the places' layouts and the fights' numbers stay C.19's.
- **Built on `feat/fight-3d-02`** with the new fight as what opens. The old one stays under VIEW, *Old look*, and still plays any fight whose new bodies will not load.
- **Live since v4.108.** Asked with the preview and a film whether it should be what everybody gets, and told that this lifts 2 October (*"Stand ins should be the only characters used until others are proven to work"*) for fights, the owner answered the same day: *"Go ahead, make it live and build the way out"*. In fights on the web the new people are the characters. Everywhere else 2 October stands. Godot follows when the new fight is brought over; until then its people stay a labelled trial.
- **By the same sentence, in v4.109: the way out.** In the middle of a fight you can offer the other side a chance to walk away. How much it takes (three), that nothing is rolled, that the job pays as done and that their weapons go with them were chosen here from the fight brief and the measurements, not ruled by the owner.
- **Colour looks A to E are parked** by the second sentence.
- **From the earlier ideas, built because they were already decided:** a fight opens on the moment its choice described, a side that breaks is seen leaving, and the police are seen arriving.
- **From the earlier ideas, waiting for a yes:** a meeting that turns into the fight without leaving the place; their leader shouting; rivals who do their own job (run with the pack, guard the book); the quiet after somebody dies; a late rival called in by their watcher.

## Owner direction, 2026-12-23 — the walk is the big map; a place is a still set

*"Walk should likely be big map, not small map with character"*, *"Similar to taking tram. Locations are more stationary sets where you can choose to talk to NPCs and conduct business."*

Said of the draft in PR #139, where Aatami walked in front of moving street pictures with a small map in the corner.

- **Read as, travel:** the map fills the screen and Aatami's marker moves along the streets. No walking figure in front, no corner map while travelling.
- **Read as, places:** a place is one still picture with the people who are there now. The player picks who to talk to: story, buying, selling, gear, hiring, a bowl at Toko's. Nothing opens by itself on arrival. This follows 12 September (a place holds several things to do), 23 October (whoever speaks is a waist-up cut-in) and 8 and 9 November (9:16, the interface at most half, one person on screen).
- **Built as a preview** in `web/kallio-portrait/` on PR #139, days 1 to 4, on the shipped rules. Not merged and not in the hub game yet.
- **Closest earlier ruling:** 24 August, of Toko's bar: *"where you chat and get info, the scene and Toko are slightly animated. this is the goal reference for conversations that don't happen on a fight area"* (`STAGE_SPEC.md` §6).
- **Two changes from the game as it is, open to correction:** packs are bought and sold from the person in the place, not from the ledger's table, and new crew are met at Piritori, not hired from the ledger anywhere.
- **Not answered yet:** whether a tram trip also plays on the big map, or inside the car as in Toko Move since v3.19.

## Owner direction, 2026-12-23 — fights in good 3D

*"Can you overhaul fights with good 3d?"*, *"Do lots of research. C19 was the latest battle."*, *"But C19 looks awful"*, *"Only ask design and high level questions to guide"*.

- **Read as:** keep Night Shift's rules, places and planning view (C.19); replace how the people and the fighting look and move.
- **The 2 October ruling is not lifted.** The new people are a labelled trial behind `?people=new` (v4.105). Stand-ins stay the default in every version until the owner has seen the new ones on a phone and says yes; then the default moves in the web and Godot builds together.
- **Waiting for the owner:** are these the people; is the ink look right; who stands in for Aatami, who has no 3D body.
- **Later the same day: *"Go ahead with sound and the Godot version"*.** Read as: build the fight's sound, and bring the new people into Godot. It does not answer the three questions above, so in Godot too the new people are a labelled trial and the stand-ins stay the default.

## Owner direction, 2026-12-23 — Godot starts again

*"can you start godot version here too?"* This ends the pause of 26 October (*"No Godot until later"*).

- **The web still leads.** Godot reproduces what the web does and invents nothing (`PORTING.md`). "Here too" is read as beside the web work, not instead of it.
- **Rules cross as vectors, not as code.** Night Shift is the first: `port/night-vectors.mjs`, whole fights replayed move by move.
- **Order:** Night Shift first, then what v4.72 to v4.104 changed, then each new web release as it ships. Release notes carry a `### Port` block again.

## Owner answers, 2026-11-08 and 2026-11-09 — copied from branches on 23 December

These were given to agents and written only on unmerged branches, so later agents asked them again. The words in quotes are the owner's.

- **The finale: "A choice, odds shown."** Who goes and which route, with clean / messy / lost shown before the €400 is paid. Not a played fight. Built on `g2/shipment-night`, not live yet.
- **"Keep €400."**
- **"There are 4 chapters in Act1 and another 4 in Act1. So maybe focus on those chapter ending that setup the next chapter."** Read as four in Act I and four in Act II. A chapter's ending is judged by what it sets up; the Pasila endings belong to the act, not to chapter 1.
- **The look, 8 November: "Keep those three; replace the old UI and modular cast library."** The three are Jaska's cut-in, the selected young Aatami front/side sources and the approved paper Toko. A fixed 9:16 scene with the interface over it, at most half the screen, on desktop and landscape too. "Go, all 16" (9 November) approved building the meetings that way on `feat/meetings-scene-view`. **That branch says this is not permission to merge or deploy it.**
- **9 November:** two characters in the portrait frame are too cluttered; show the one speaking.

## Producer notes, 10 and 11 November 2026 — not yet read back by the owner

From a producer agent's paraphrase in PR #135 (`docs/producer-design`), which asks not to be merged until the owner is happy with it. Use these as the working scope; one correction from the owner replaces them.

- Act I is complete when all four chapters play in sequence, about ten day-and-night cycles each, the last about twelve. Beating chapter 4 opens Act II, in the same game and save.
- Web leads, Godot follows. This corrects `ACT1_PLAN.md`, which says the reverse.
- The route preview may show the mission goal, known dealers and unnamed "?" chances. This softens answer 6 ("surprise until we may add indicators").
- A place is defined by what you can do there. Next pass: city and mission drama.
- Piritori is a spin-off that links to Toko Move and stands alone when it is finished. Toko Move has none of Piritori's adult content, only a door (Suds-Jack PR #646, `toko-move/DESIGN.md` §9). **What is published first is the owner's own ruling, 24 October:** *"Toko Move is the thing we publish first"* (Suds-Jack `toko-move/ROADMAP.md`). The list "Toko Move, Piritori, Toko Drop, Eeri, Hyper Dagger" in PR #135 is the order the producer talks projects through with the owner, not an order of work.

## Owner answer, 2026-10-31 — blows can miss

- **"Blows can miss, of course."** Asked after v4.88 measured every Act I fight as
  the same fight every time. Shipped in v4.90: a bat or a knife lands 70% in an
  Act I fight, and each outing's dice are seeded from its id. ROADMAP §10.

## Owner answers, 2026-10-26 — Godot waits; simple UI

- **"No Godot until later."** ROADMAP §6 option (a): no Godot ports until the web
  build has earned them. Port notes stop; releases say "Godot paused". (Ended 2026-12-23, above.)
- **"Too much text on those cards, simple UI is better."** Said of the playtest
  (v4.81). A test card says what to tap and nothing more.

## Owner rulings, 2026-10-23/24 — characters talk as waist-up cut-ins

Shipped in v4.80 (PR #107). In the owner's words:

- **No 3D needed for characters.** *"They don't need to be 3d. It was just when
  I thought it was the easier means of animation."* Speakers are approved
  paintings cut into paper pieces and acted in code, the way Toko is (v4.70).
- **The layout.** *"Characters like hooded lady can be NPCs that give info etc
  while the level and characters are in the background and she is zoomed from
  waist up layered over with a text bubble and talk options. Similarly the
  player character profile can be shown when he talks."*
- **Who is who.** *"Jaska is reoccurring location npc and hooded lady is random
  location NPC."* Jaska's place is the Scene Club. Arvo *"is the most important
  and different from others since he is always on the news tab. Therefore
  variety of looks and animations adds depth."* That supersedes the "idle
  motion is minimal" line in ART_BIBLE §13.2 (the Arvo 3D exception) wherever
  the two disagree.
- **Aatami** comes from the owner's selection made with GPT (PR #108): the young
  Aatami in an olive cardigan, and an older Aatami. *"You can use supporting art
  when it makes sense. If he talks to Jaska. It makes sense they both look near
  the camera, unless shown on the same screen at opposite sides."* So a
  one-at-a-time conversation uses study 06 (looking near the camera), and the
  sideways final is kept for a layout with both speakers on one screen.
- **The speech bubble.** Its tail comes from the bubble's bottom, short, with one
  side square to the bubble, and points toward the speaker's mouth without
  touching the face (owner steering, 2026-10-23/24).
- **Jaska's cut-in is approved** (*"already approved"*, 2026-10-24). Arvo's and
  Aatami's rigs are semi-approved until the owner reviews them.
- PR #102's "3D is the future" is superseded on characters by these rulings and
  by the 2026-10-23 note above.
- **Under ROADMAP.md §3 (no new art pipelines until G1 closes)**, the rest of the
  cut-in work waits: Arvo on the news tab, the hooded lady, a two-speaker
  layout and the Godot port. The cut-ins shipped here are the faces that
  ROADMAP G5's "meeting in the place" will use.

## Owner answers, 2026-10-26 — the roadmap's decisions

Asked the six open decisions of ROADMAP §8. Owner: *"1. What specifically 2. Please suggest 3. Pause 4. You suggest 5. Sure and after chapter 1 6. 30%"*. ROADMAP §9 records each one and what it moves.

- **Godot is paused** ("Pause"; the same answer as *"No Godot until later"*, PR #110). (Ended 2026-12-23, above.)
- **Answer 26: Aatami steps back after chapter 1** ("Sure and after chapter 1").
  - He fights every chapter 1 fight.
  - After chapter 1 he steps back, at the first fight where three of his own can fight (`steps_back_at_crew`).
  - Chapter 1 is the "first phase of act1" of the 2026-10-24 ruling.
  - The shot caller is chapter 2 work.
- **D002: a trip or a trade costs 30% of a block** ("30%"). (Ended 2026-12-25, above.) **Built in v4.98:** trips always go; once three trips or seller visits are used, trading waits for the block to turn.
  - This replaces answer 21's "never a block".
  - The reading (a trade is one visit to a seller) is stated in ROADMAP §9 for the owner to correct.
- **Still waiting for a yes:**
  - the G1 targets, now specific (ROADMAP §5);
  - the shot caller's suggested answers (`design/C19_SHOT_CALLER.md`);
  - the twelve PRs to close (ROADMAP §9).

## Owner note, 2026-10-23 — 3D might not be the future

Asked whether to freeze the formation board so every fight moves to Night
Shift's 3D tactics (CAMPAIGN.md §7, PR #102, which records "3D is the
future" from 2026-10-17): **"3d might not be the future. Recent steps are
using motion graphics."**

- The recent steps are the cut-paper rigs: Toko at the counter (v4.70), the
  waist-up NPC cut-ins (PR #107: "the characters don't need to be 3D"), the
  paper kit (AD1) and the Radio Free papercut technique behind them.
- Stand-ins only (2026-10-02) and web leads, Godot follows, are unchanged.

**Follow-up, 2026-10-24.** Told "plan your approach and then execute", Claude
read the note as a cue to put fights into cut paper and shipped it behind a
switch (v4.72). Owner: **"This is awful and wrong. You should be looking at
C19."** It was withdrawn in v4.73. The motion-graphics note is about the
non-battle screens (the counter, the cut-ins). For fights, **C.19 Night Shift
is the reference**, as PR #102's CAMPAIGN.md already says. The formation
board is not to be re-skinned.

**Aatami in fights (2026-10-24):** *"Aatami is in the first phase of act1 in
all fights and then for rest of act1 he is the shot caller but not a fighter."*
This confirms answer 24 and COMBAT.md §9.9. It is binding on the C.19 mapping
(`design/C19_CAMPAIGN_FIGHTS.md`): C needs a shot-caller seat.

**What a campaign fight is for (2026-10-24), asked with three options (depends
on the job / get away / beat them): "Get away".** *Corrected the same day,
below: this answer was read too narrowly and shipped as "every fight is only a
getaway" (v4.74).*

**Correction, 2026-10-24, after v4.74:** *"Please read all designs. No,
fighting 75%, escape 25%. Also police can arrive etc. It's all in the docs.
Simplify UX, plan better."*

- A campaign fight is mostly a fight. Escape is the smaller share, and an
  option in every fight rather than the only way to win one. GDD §13.10
  already lists the ways a fight ends (they withdraw or break, negotiation,
  the objective, you withdraw, one side cannot go on). FIGHT_BRIEF §5 makes
  routing them a first-class win. DESIGN_NOTES 2026-09-13 makes escape a
  first-class strategy with a cost.
- The police are part of a fight (COMBAT §9.5). Heat from a long, loud
  fight brings them, and the downed are taken. Act I's board and Bear Path
  already have this; v4.74's Night Shift fights did not.
- The UX of v4.74 was too many screens. The meeting is the arena (GDD
  2026-09-12, NEGOTIATION §1), and a consequence is a strip in the place you
  return to, not a separate screen (UX_SPEC §4).
- The plan that answers this is `design/C19_CAMPAIGN_FIGHTS.md` §6.

**Answered the same day:**
- **The 75/25 reading: "Yes, as read."** About three in four campaign fights
  are won by beating them (down them or make them run). About one in four are
  jobs where getting out is the win. In every fight you can still choose to
  run, at the job's losing price. Each fight carries its job in the data.
- **§6 greenlit as planned: "Yes, build it."** v4.75 first, then road fights.

## Owner ruling, 2026-10-21 — Toko at the counter is the paper rig

The owner approved the cut-card Toko Slomo loops ("Approved, put it in the
game") and chose **"Paper Toko in empty bar"** for how. At the counter, Toko is
now `scene-toko-rig-v01`: the approved `toko-slomo-noodles-v02` painting cut
into eleven pieces that turn on hidden pivots. It is drawn over
`scene-toko-noodles-empty-v01` and replaces the 3D speaker (`cast3d-toko-v01`)
in every Toko scene: the Three Vans encounter, the after-service visit and
Tokon Ramen.

- **This supersedes ruling 2 of 2026-08-24 ("Toko is a 3D LAYER") for the
  counter.** The empty bar that ruling asked for is still the plate. Only the
  figure in front of it changes. The paper rig is cut from a painting made in
  front of that same counter, so the two line up at the counter's back edge,
  which is the "framing must match the plate" point solved by construction.
- **It is the deliberate promotion that the 2026-10-02 rule asks for**, for this
  one figure in the web build. The owner approved the concept and the renders,
  and the in-game readability check was done at phone and desktop width.
- **Jaska and Arvo stay 3D.** Nothing here touches them.
- **Godot still shows the 3D Toko** until the rig is ported. The handoff is the
  Port section of `VERSIONS.md` v4.70.
- **He acts with his head, brows, hands and eyelids, never the mask.** The gold
  mask is canon and fixed (`ART_BIBLE.md` §8.3). Clips map to the scene's own
  states: idle, a lean while his line is on screen, `BUY INFO`, `RISK
  SABOTAGE` and `LEAVE`. Under `prefers-reduced-motion` the rest pose is drawn
  still.

Provenance and the cutting method are in
`art-library/rigs/toko-slomo-paper-v01/README.md`.

## Owner continuation, 2026-10-02 — stand-ins only until proven

"Stand ins should be the only characters used until others are proven to work.
Make this to all versions." Every playable browser route and the Godot port must
use neutral procedural stand-ins. Imported models, old character art and new
Meshy candidates may appear only in explicitly labelled review tooling. A
candidate does not enter a game because it exists, is rigged or loads: it must
pass visual proportions/materials, rig deformation, required animation and an
in-game readability check, then be promoted deliberately in both builds.

## Owner answers, 2026-09-27 — the city look, travel time and travel events

Asked as numbered questions after the Lantern Noir interface (Act I v4.56):

1. **The look:** "looks good for now." Lantern Noir stays as the city interface. This is a preference, not final art acceptance.
2. **Travel time (D002, partly answered):** "Not sure but should feel natural, and random events can happen during transit and when arriving at a location." The exact cost model (per trip, per stop, by distance or by line) is still open. The direction is that it should feel natural, not arithmetic the player has to do.
3. **Release:** "Yes and continue to polish the high level experience." v4.56 ships; polishing the overall experience continues.
4. **Travel events:** "yes to all and every 3rd or 4th travel can have some." Police, a rival crew, a chance meeting, a lost pack and a tip-off are all in scope, and one can become a fight. The frequency target is roughly one journey in three or four, both in transit and on arrival.

Implementation stays web-first, then a Port block, as always. Events must stay readable before commitment (the full-intent rule) and deterministic from the campaign seed.

**Follow-up, same day.**

5. **The first two minutes:** "You tell me and let's see how far we are." The target is delegated. It is written and measured in `design/FIRST_TWO_MINUTES.md`.
6. **Travel-event warnings:** "Surprise until we may add indicators." Events are **not** forecast on the journey preview. This supersedes the "readable before commitment" line above for travel events only; a fight that follows still shows full intent once it starts. Indicators may come later.
7. **Sound:** "yes". The city gets ambient sound and small effects on buying, selling and travel.
8. **Opening:** "sure, setting up". A short arrival moment on Begin that sets up the place before the map.
9. **Event time:** "a bit of time". A travel event costs some time, not a whole block.
10. **The first events:** "Aatami meets dealers, does first gigs. Very low end hustling. Then eventually meet others and gain money." The first things met on the road are dealers and small gigs for small money; wider contacts and bigger money come later.

Owner: "1–4 yes go ahead". Ship v4.57; build travel events; add sound and the arrival opening; bring the Godot port up to the new look and the next-step bar.

11. **When the road runs out:** "Yes keep making more." Road events are written continuously as the story grows. None repeat; the pool is topped up.
12. **What the arrival must say:** "Kallio Noir mystery and need to make some profits. Dirty and dingy setting with some weird NPCs." The opening sells a mystery and money pressure in a grimy Kallio, with odd people in it. The road's writing follows the same register.

Owner, same message: "Make the Tokon Ramen shop appear at the Piritori area or a similar spot near. Toko can be the first shop area." Toko's shop is Tokon Ramen. It stands at Piritori (the Vaasanpuistikko corner of Vaasankatu, which the Piritori anchor already covers), is open from day one, and is where Aatami first buys gear and hears things. Toko's day 3 story beat happens there.

13. **Toko at the counter:** "Toko Slomo at the restaurant? Check the GDD for him." Yes. Per GDD §14.3 and §7.4, Toko sells information (a bowl buys a price range), introductions and uncertain wagers. He is a contact, not a gear shop. The gear and the fence stay with the Piritori street seller (GDD §10.2).
14. **The case files:** "Good looking side quests. We also need similar details in missions." The missions get the same depth: premise, steps, people, pay, risk and art.
15. **Writing the story:** "McCormicks are in Siltanen and Jade Mob a bit further. They can still go to Piritori if it makes sense but just weave the narrative and ask me to greenlight rather than write the stories." Claude weaves the narrative and brings it for a greenlight; the owner does not pick culprits or write plots.
16. **Where Tokon Ramen stands:** "Vaasankatu." This keeps the DESIGN_LOCKS §9.2 lock. It stays open from day one.
17. **Toko's stock:** "Slo-mo can sell early weapons as well." Toko sells melee gear (bat, baton, pipe, knife) as well as information. The first handgun stays at Piritori.
18. **The Thursday Load:** "Go ahead" on the greenlight list G1–G7 (design/STORY_PITCHES.md). The Jade front moves to Hakaniemi. Kello, the Piritori watcher, sells the Thursday load to both families. The four missions carry the thread, the Thursday Tram settles it, and the game gets mission briefings and a case board.
19. **"1-4 go ahead" (2026-09-28):** (1) the Godot catch-up of v4.58–v4.62; (2) Kello's cut pays weekly, with growing risk; (3) more road events tied to the Thursday Load through the network; (4) the next pitch, at a higher level. Owner: "Pitch me higher level designs."
20. **The Long Game, greenlit (2026-09-29):** Owner: "Looks good, just shortly ask me about the contradictions. Otherwise good to go in your order." H1-H8 of design/STORY_PITCHES.md are approved, built in the order H7, H1+H2, H4+H5, H3, H6. The recommendations there stand until the contradiction questions are answered.
21. **Time keeps the web rule (2026-09-29):** "yes, web". The block turns only on a story beat, a door or nightfall; trips and trades cost minutes, never a block. Godot, which spends a block per ledger trade, follows. *Superseded by D002, 2026-10-26: a trip or a trade costs 30% of a block.*
22. **What crosses a chapter (2026-09-29):** "let's test these. I thought GDD would say weapons carry over. But cash and produce might not, although you need some cash, it could be set as a standard for each chapter beginning." Weapons and what you built carry; cash opens on a standard stake; stock resets. It is data (`chapter_turn`) so it can be tested and changed.
23. **Fight rhythm (2026-09-29):** "Fights everyday, depending on the mission. Maybe 2 per day." This replaces the pitch's one-every-2-3-days. Every day offers at least one job that can become a fight, and a day holds at most two fights. Whether a job becomes a fight depends on the job, and it is always briefed. Days 8-10 (doors) follow this now; the authored days 1-7 are re-paced in H6.
24. **Aatami fights first, then the crew does (2026-09-29):** "Aatami fights in first fights and then has minions do fighting.. these are all in the documentation." COMBAT.md §9.9.1 stands as written: he fights the first battles because he cannot afford crew, then stops, and the withdrawal is the arc. The city battles do not yet put him on the board; that is H6's first item.
25. **Fights are central and escalate (2026-09-29):** "Fights are central and can escalate easily from bad deals or if you want to play agressive." A bad deal (skimming, lying, staying too long, selling what you saw) can turn into a fight by a roll the forecast warns about. Playing aggressive is always a choice where a fight is on the table.
26. **When Aatami steps back (2026-10-26):** "Sure and after chapter 1." He fights all of chapter 1, then steps back once three of his own can fight. See the 2026-10-26 answers above.
27. **No corners for now (2026-09-30):** "Let's forget postin people on the corner, that seems to advanced at this point." H4 (holding corners with crew) is shelved, not cut: no posting, no corner pay. H5 (the families' standing) goes ahead on its own, moved by choices, doors and fights.

## Owner continuation, 2026-09-13 — art first

“Let's start finalizing the art pass. Mechanics and gameplay pass next.” Finish
the environment/material/light/camera pass toward concept 02 before changing
combat rules. Continue repository and hub delivery with explicit art/device
acceptance gaps. Temporary fighters remain until their existing gates pass.

## Owner continuation, 2026-09-13 — concept 02 and gun inspection

“2 looks great, let's aim for that. Camera angles can be used for aiming guns
like zero company.” Concept 02 / After the Rain is the selected implementation
target for environmental light, material and atmosphere. It does not promote
character assets or certify runtime parity. An optional temporary gun-inspection
angle may show shooter/target/cover before committing, returning to the full
planning overview afterward. This explicitly qualifies the GDD full-board
composition while inspecting a gun action. Keep real forecasts, resource costs,
manual override and reduced-motion support. See design/C14_AFTER_THE_RAIN.md.


## Owner continuation, 2026-09-13 — Mewgenics meets XCOM across A and C

The owner explicitly applies the supplied TURF design/pipeline summary to A
(2D Turf) and C (the active 3D track), then clarifies: "it's Mewgenics meets Xcom."
Use [the shared direction](design/A_C_TACTICAL_DIRECTION.md) before resuming
combat work. Persistent people/builds and deliberate squad tactics are the
central references; MST informs action/readability and Zero Company camera
presentation. Move + Act in either order, full intent by default and distinct
cover classes are the A/C target. The earlier formation-only/single-action
paragraphs describe the previous target and must not silently constrain this
track. Preserve existing authored campaign/save behavior until a tested
migration. Variable encounter size, Kallio 2003, narrative/city consequences,
the approved asset pipeline and current art/device gates remain. This is a
direction update, not a claim that C.09.1 implements the new combat contract.


## Owner continuation, 2026-09-13 — delivery includes the live hub

The owner explicitly authorizes Astra to merge and publish tested changes:
"You are the merger so go ahead and merge" and "So always publish so it's on
the hub as well." Each playable slice batch must reach both the Piritori source
repository and a verified public Suds Jack route. A PR or source merge alone is
incomplete delivery. Labs retain separate labelled cards; they do not replace
the authored campaign entry. Keep recording testing, remaining gates and exact
release provenance. Document-only updates do not invent a playable release.

## Owner continuation, 2026-09-13 — placeholders and shared source

The owner authorizes temporary placeholder characters until the approved models fit and look good, to minimize defects while the vertical slice develops. Neutral stand-ins are development equipment, not newly approved roster designs. F01/F02 retain their existing production gates. Each reviewable slice batch must be pushed to the Piritori GitHub repository with tests and handoff so other PCs/agents can continue directly. A source push is not a live deployment.

## Owner continuation, 2026-09-13 — active design and production memory

Read [ACTIVE_CONTEXT.md](ACTIVE_CONTEXT.md) before resuming. It links the existing Meshy handoff, completed paid pilot, pipeline and current manifest rather than replacing them. Preserve the Art Bible while pursuing substantial Dream Loop lighting/material/depth improvements. Wear is roughly 3–4/10; the world should still be beautiful. Encounter framing supports 2 to 10+ participants, not a four-person game limit. Use separate numbered, materially different arena screen targets with attainable character fidelity; park UI and other scene exploration separately. The next Option C slice must prove a reproducible Meshy/Blender production route as well as visual quality. A/C are battle alternatives; B is a separate map/run axis. See [the slice design](design/OPTION_C_VERTICAL_SLICE.md). These are owner directions and a design brief, not a new live-build or production-readiness claim.

## Owner clarification, 2026-09-13 — preference is not approval

The owner clarified the v04 comparison: "And remember I'm not approving necessarily but choosing out of options what is better. There in that art i had very little variation to choose from".

Treat "middle and right" for v04 as relative preference among limited options. The earlier D009 interpretation overstated this as approved art direction; it is corrected. Ink & Stone and Cold Street remain useful reference candidates and implemented C.08 comparison prototypes, not a locked art direction or accepted asset quality. Broader visual exploration is requested. Compare shape construction, edge language, materials, character readability and spatial staging, not just colour grading.

Record comparative preference, explicit concept acceptance and engine/device acceptance separately. A ranking does not close the exploration or authorize promotion of a production asset. Preserve earlier explicit approvals within their actual scope; this correction does not silently revoke or broaden them.


## Owner ruling, 2026-09-12 — shared meeting and battle locations

The GDD's new "places, shared markets and continuous encounters" ruling binds
location work: multiple nearby sites around tram-stop areas and central Kallio
anchors; broadly similar local merchandise prices; tram travel for meaningful
market differences; mission and narrative value at the nearby sites.

A meeting can escalate into combat in the same isometric scene with the same
actors. Dialogue uses matching face close-up cut-ins while the scene and facing
characters remain visible. Hostility is authored, preserving Jaska/Slomo/Arvo's
established roles. Use existing 2D backgrounds to guide 3D mood and practical
lighting. These are owner decisions; implementation status remains separate.
See GAME_DESIGN_DOCUMENT.md's 2026-09-12 ruling and UX_SPEC.md's shared-scene
presentation addendum. This does not authorize a new disconnected market per
background or turn narrative-only people into generic combatants.

Owner follow-up: Jaska, Slomo, Arvo and other key narrative characters also have
their own nearby locations. A lit entrance usually indicates availability and
allows entry. Door light and entry UI share authored schedule/chapter/access
state; leaving returns to the approach site. Preserve existing location
assignments and explicitly author missing ones. See the GDD's named-locations
and lit-entrances subsection; this rule is not yet implemented by C.04.

Status: **ACTIVE**  
Authority reset: 2026-08-19  
Latest owner rulings: 2026-09-12
Owner: Mikael Haveri  

This file defines which documents and assets control future work. It exists
because the playable prototype, several older briefs, an earlier Art Bible and
the newer approved design library currently disagree. Future implementation
must follow this hierarchy rather than selecting whichever file is convenient.

## Owner ruling, 2026-08-25 — JS is the build, Godot is the port

> "we develop on js and the version control and documentation assumes that each
> version will be ported to Godot for landscape and controller testing. Only
> meshes will be given to you via PR, but you control the primary tester build
> and hand off each version to the godot side."

**This SUPERSEDES the 2026-08-21 ruling that "Godot is the implementation."**
Recorded as a reversal rather than applied quietly, because that ruling is still
written below and would otherwise be read as current.

- **`web/` is the primary tester build**, and it is where behaviour is defined.
  The browser build has moved out of `legacy/` — a directory named `legacy`
  holding the primary build is a lie. What stayed behind is the genuinely dead
  flow prototype.
- **`godot/` is the port**, and it exists to answer a question the browser
  cannot: whether this plays in **landscape, on a controller**. It reproduces
  behaviour; it never invents it.
- **Every version is a port unit.** `VERSIONS.md` entries carry a `### Port`
  block naming what the Godot side must re-port. Numbers are `vMAJOR.MINOR`,
  the decimal scheme `eeri/` already uses; `?v=` tokens stay integers.
- **Rules cross as VECTORS, not as code.** GDScript cannot run the models, so
  `port/vectors.mjs` emits (input, expected output) rows and the port has one
  test that must reproduce them. That gives "ported" an objective pass
  condition instead of a code review.
- **Only meshes arrive here by PR.** This side does not make art; it receives,
  registers and checks meshes against `PORTING.md` §6.

`PORTING.md` is the working document and is ACTIVE. It sits directly under this
file in the authority order.

### Addendum, 2026-08-28 — the rename landed, and a stale claim corrected

Two facts, checked directly rather than assumed, from a session that reached
this same ruling independently before finding it already recorded above.

**The rename is done, as of this merge.** A plain `git mv legacy js` was
refused by that session's own tooling permission gate — recorded here because
the block is real and specific to that class of operation, not because the
rename itself was ever in doubt. It landed as `web/`, not `js/`, on the branch
that is now merged in.

**The 2026-08-21 ruling below claims the page "does not run in this
repository by construction," attributing it to the `../hub/shell.js` import.**
Corrected: the real cause was three separate stale relative paths in
`content.js`'s own content/map/art fetch and its `assetUrl()` image paths,
left over from the 2026-08-21 split, fixed the same day this addendum was
written. `../hub/shell.js` was checked directly against its real source in
Suds-Jack and left alone — it is correct once deployed and only 404s
harmlessly in local dev; it was never the reason the build failed to load.

### Addendum, 2026-09-02 — the start line has been crossed. The ruling is live.

The 2026-08-28 addendum below gated the 2026-08-25 ruling on parity. **Parity
now holds**, measured rather than felt: `PORTING.md` §1.06 read the four gaps
out of the code, and `4d3acc9` closed the last one by drawing the real OSM
geometry in `web/` from the same generator that feeds Godot.

**So the ruling above is in force from today, and the flow reverses.** `web/`
is where behaviour is designed; `godot/` reproduces it. A `### Port` block now
names what GODOT must re-port — which is the job §2 of `PORTING.md` always
gave it, and which the last several versions could only answer "nothing" to
because they were catch-up work.

**Written down because it was nearly missed.** Parity arrived and no document
said so, so a full day of work went into an additive rendering layer that
cannot, by its own design, change whether the game runs, while the build's
real gap — a campaign whose crew never improve — went untouched. **A phase
that ends without being declared does not end**, and this file is where the
declaration belongs.

**Owner ruling the same day, on scope:** the art is "just the assets you have
for now as far as the fights and arenas go" — so no new mesh or clip spend
while the growth loop is built. The known-broken fight clips stay worked
around rather than re-authored, and the fights and arenas ship on what is
already registered.

**And on lanes:** this session holds the art lane and may raise requests to
Meshy when one is genuinely needed. `CLAUDE.md` carries the table.

**And on TURF:** `turf/` on Suds-Jack's `gh-pages` is a sibling battle tester
— same genre, sprite art where this build uses 3D — and work here "should use
anything from TURF that it can". It has already shipped the growth loop this
build lacks. `PORTING.md` §1.08 records what crosses and the one thing that
does not.

### Addendum, 2026-08-28 — the ruling has a start line, not just a direction

**Owner: "That ruling only starts AFTER js has feature and asset parity with
Godot!"**

Asked directly rather than assumed, after a session read "web/ is the primary
build" and took it as license to keep designing new mechanics there while
`web/` was still visibly behind `godot/` on things Godot already has — real
3D presentation, the transit-layer map, and depth in the economy screens.
That is not what the ruling above says, and this addendum is the correction,
recorded rather than applied quietly, same as every other one in this file.

**The direction is not reversed. The starting line moved.** `web/` is still
where NEW rules get designed once this holds; it is not yet where the game's
existing shape lives. Until parity, the flow is Godot → web, not web → Godot,
for anything Godot already has built that `web/` does not:

- **The 3D fighters and stages** — `art/v3/cast3d/*.glb`, `stage3d/*.glb`,
  the presenter. Not "meshes only" as the original ruling's mesh-intake
  language implied; the browser needs to actually RENDER them, which is a
  real WebGL/Three.js pipeline this build does not have yet (§1.0 already
  flagged this: "web/ is where behaviour is defined, and it is not yet the
  game's shape... choosing [2D] is a decision to write down, not a default to
  inherit").
- **The transit-layer map** — `TRANSIT_LAYERS.md`'s L0–L5 stack, live on
  Godot's board as of 2026-08-27 (real HSL GTFS lines, stops, the printed/
  live era distinction). `web/`'s map is data-parity only (it reads the same
  `map/*.json`) — it does not yet DRAW the layer stack Godot draws.
- **Economy depth** — `market/model.mjs` is genuinely JS-canonical (Godot
  re-implements the model), so this is narrower: check `MARKET.md`'s full
  ruleset (saturation, information-as-resource, the risk/exposure loop,
  §7e's drinking-as-investment) against what `web/`'s screens actually
  expose, and close whatever gap is presentation rather than model.
- **Anything else Godot has that `web/` does not**, found by comparison, not
  assumed from a list written in one sitting.

`VERSIONS.md` should keep naming Port blocks as it already does; a version
that closes a parity gap says so there. Once `web/` is not visibly behind —
judged the way this whole project judges a look, on a screen, not a
checklist — the original 2026-08-25 ruling governs everything that comes
after, exactly as written above.

## Owner rulings, 2026-08-24 — the counter

Two decisions about conversations that do not happen on a fight board. Detail
and consequences in `STAGE_SPEC.md` §6; the venue rule in `NEGOTIATION.md` §1.1.

**1. The Toko Slomo's Noodles plate is the goal reference, not a prototype that
missed.** It is the noodle bar, where you chat and buy information, and the
scene and Toko are slightly animated. It sets the target for **every
conversation staged off the board**, and partly for how Arvo Linde works on the
daily bulletins. It is not a level and must not be judged against §2's arena
rules.

**2. Toko is a 3D LAYER.** Not a cut-out, not a sprite, not a painted figure in
the plate. This settles the layer-separation question in the only direction that
works: the shipped plate has no alpha and nothing behind him, so he cannot be
lifted out of it — the room must be **regenerated empty** and the live 3D model
composited into the gap through `presenter_3d.gd` at `Framing.LOCATION`.

Everything that follows from ruling 2 is a consequence, not a preference:

- **The empty room is a required asset**, not an optimisation. `STAGE_SPEC.md`
  §6.3 is the brief for it.
- **Toko needs speaking clips.** Nothing in `cast3d/clips/` covers talking; the
  eight that shipped are walk, run, block and a bicep curl. This is the same gap
  `UX_SPEC.md` §18 already names.
- **The mask is part of the 3D character**, not a separate 2D pass. The manifest
  listed it as its own layer; that list predates this ruling.
- **The framing must match the plate.** The 3D Toko has to stand where the
  painted one stood, at the same size behind the same counter, or the
  composite reads as a cut-out — which is the exact failure the ruling avoids.

## Owner rulings, 2026-08-21

Three decisions, recorded here rather than applied silently.

**1. Godot is the implementation.** *(SUPERSEDED 2026-08-25 — see the ruling at
the top of this file. Kept because a reversed decision that is deleted looks
like it was never made, and the reasoning below is still why the two builds
share their canon.)* The browser prototype is superseded and
parked at `legacy/`. It is kept as evidence, not as code to extend; it does not
run in this repository by construction (its page loads the arcade's
`../hub/shell.js`, which lived in the old monorepo). The canon it read —
`content/`, `map/`, `art/` and the documents — did not move and is shared with
the Godot build through `godot/tools/sync-data.mjs`.

**2. This project is its own repository.** Split out of Suds-Jack with history
intact. It carries real art, a real engine and a documents-first process, which
is a different kind of project from the arcade cabinets and was taxing every
unrelated clone of that repo. The deployed build still ships as a folder on the
Suds-Jack `gh-pages` site, so the arcade links to it exactly as before.

**3. Shipping art is normal here.** See § Assets — the “exception” framing is
withdrawn.

## Authority order

From highest to lowest:

1. Direct owner decisions recorded after this reset.
2. `DESIGN_AUTHORITY.md`.
3. `PORTING.md`, for anything about which build owns what, versions and the
   handoff to Godot.
4. `DESIGN_LOCKS.md`.
5. `GAME_DESIGN_DOCUMENT.md`.
6. `ART_BIBLE.md` for visual and asset-production decisions.
7. `UX_SPEC.md` for interaction, navigation and responsive layout.
8. `MAP.md` and `map/kallio-era1-2003-v1.json` for Era I geography,
   public anchors, sites, corridors, projection and map-layer separation.
9. `content/era1-slice-v1.json` for the finite authored vertical-slice data,
   where it implements rather than contradicts the documents above.
10. `art/v3/manifest.json` for registered prototype runtime-art ids and status.
11. `NARRATIVE.md` and `SCREEN_AND_COMBAT_BASELINE.md`.
12. `art-library/APPROVALS.md`, `art-library/CATALOG.md` and the system contracts
   linked from them.
13. `FIGHT_BRIEF.md` and `DECISIONS.md`, but only where they do not
   conflict with the documents above.
14. The current runtime, tests and legacy design documents. These are evidence
   and prototypes, not permission to change the design.

When two sources at the same level disagree, stop and record a decision. Do not
silently average them together.

`DESIGN_LOCKS.md` closes the structural choices required for Art Bible and UX
work. Values explicitly marked as playtest gates may change only after the test
and reason are recorded; they are not open placeholders in the meantime.

Where visual appearance and interaction layout meet, `ART_BIBLE.md` owns the
material, colour, asset and motion treatment; `UX_SPEC.md` owns hierarchy,
input, state transition and responsive reflow.

Where the City screen meets real geography, `MAP.md` owns public topology and
anchor identity, `ART_BIBLE.md` owns material treatment, and `UX_SPEC.md`
owns camera, focus and input behaviour.

## Locked product direction

- Piritori → Eden is a narrative strategy game combining a visible city-flow
  simulation, location-based market management, authored encounters and rare
  isometric formation battles.
- Era I, Kallio in 2003, is the production focus. Era II, Pasila in 2024–2025,
  remains canon but phase-gated until the Era I slice works end to end.
- A complete run spans both eras and targets five to ten hours, centred near
  six to eight. Era I teaches the street-to-supplier climb on Kallio; Era II
  hands the inherited network to Kalle on a larger Kallio–Pasila board.
- The later board keeps Kallio central and is bounded by Pasila in the north,
  Kalasatama in the east, Downtown in the south and Töölö in the west. It does
  not extend north of Pasila or east of Kalasatama.
- The family structure deliberately adapts *East of Eden* character functions:
  Aatami carries the Adam role, Kalle the Cal/Cain role and Aaro the Aron/Abel
  role. Aaro's 2025 death is inevitable; choices alter responsibility,
  closeness, guilt and aftermath, never whether he survives.
- Kati is the boys' intermittently present mother: a roaming, unstable family
  figure, not a Cathy/Kate replica or a stable household anchor. Aida carries
  the outside-witness function and sees both brothers without existing to
  redeem either one. Aaro's death triggers Aatami's stroke and final reckoning.
- The first slice begins with Aatami's small purchase at Piritori and expands
  through recurring people and places rather than opening a complete market
  table immediately.
- Combat supports variable XvX encounters. The first slice concentrates on 2v2
  and 3v3 using front, middle and back rows on mostly invisible 3x3 or 3x4
  formation spaces.
- Toko Move shares the neutral flow engine, not Piritori's adult content,
  factions, economy or narrative data.
- Real Helsinki geography grounds the fiction. Criminal operations, exact
  routes, named groups and actionable methods remain fictional or abstract.
- Era I uses the twelve-anchor graph in `map/kallio-era1-2003-v1.json`, with
  eight active slice anchors and fictional services attached as sites.
- The first playable content package is the validated seven-day spine in
  `content/era1-slice-v1.json`: fourteen blocks and encounters, four mission
  families, six crew, five offers, one 2v2, one 3v3 and one sourced bulletin.
- Larger loads create forecast robbery risk and require greater crew,
  equipment, information or faction protection. Robbing a rival network can
  accelerate profit but creates persistent grievance and authored vengeance;
  it is never a consequence-free optimal loop.

## Active visual baseline

`ART_BIBLE.md` is the active visual production authority. It converts the
approved categorized `art-library/` into medium, character, environment,
motion, responsive-layout and export rules. Neither the rejected earlier Bible
nor the current prototype's code-drawn placeholders remain visual authority.

- Broad, low-detail cut-cardstock shapes establish silhouette and volume.
- Torn fibres, imperfect cuts, physical overlaps and shallow layer shadows make
  the construction readable.
- Sparse marker and ink details define faces, joints, folds and highlights.
  Lines should visibly wobble, skip, overshoot or vary in pressure.
- Characters, animals, weapons, foliage, locations and UI belong to the same
  handmade material family.
- The approved hand-ink `v03` character and equipment sets are the main
  baseline. The clean-cardstock `v02` set is the simplification fallback.
- Darkest Dungeon informs contrast, tactical readability, consequence and UI
  weight. It does not create a separate rendered-ink art register, and its
  characters, layouts and assets are not copied.
- Finnish Kallio specificity comes through geography, architecture, practical
  clothing, weather, trams, signs and ordinary residents—not caricature.

The older claim that the map/interiors must be PAPER while fights become a
separate polished INK style is superseded. Battles may be darker and more
dramatic, but they retain the same cut-paper and hand-marker construction.

## Active art status

`art-library/APPROVALS.md` is the approval register.

- **Approved:** modular v03 characters and equipment, v02 fallback, foliage,
  Karhupuisto, formation geometry, responsive command geometry and the Toko
  Slomo narrative-instance baseline.
- **Semi-approved:** Sörnäinen docks, Kallio courtyard v02, props, weather and
  current battle-screen layouts.
- **Inactive:** everything under `art-library/archive/needs-rework/`.

Approval establishes direction; it does not mean every review sheet is already
split, compressed, registered or animation-ready.

The first registered runtime derivative pack is `art/v3/manifest.json`. It is
prototype art, not a blanket final-art approval. Its courtyard and weather
entries remain visibly semi-approved, and its flattened Toko screen keeps an
explicit baked-copy/UI exception until production separation.

## Legacy material

These files are retained only as production history and reference:

- `ART_BRIEF_CONCEPT.md`
- `ART_PROMPTS.md`
- `ART_REQUEST.md`
- `ASSETS.md`
- `CLAUDE_HANDOFF.md`
- `CONTENT_HANDOVER.md`

Their still-useful facts have been migrated where appropriate. Their visual
rules do not override the active Art Bible, library or hierarchy above.

## Assets

Owner ruling, 2026-08-21: **this project ships real art, and that is a normal
decision rather than an exception granted to it.**

Earlier wording here called Piritori “an explicit exception to the repository's
old global 'no image assets' convention”. That framing was wrong twice over.
There was no repository-wide rule to be excepted from — the Suds-Jack arcade
draws its hub marquees in code, and several cabinets there are deliberately
image-free, but those are choices about those projects. And describing a settled
design decision as an exception makes it sound like a debt some later cleanup
should pay off, which invites exactly the wrong edit.

What remains true, and is about pipeline hygiene rather than permission:

- Approved raster and vector assets are source material under `art-library/`.
- Optimized runtime derivatives ship under `art/v3/` and are registered in
  `art/v3/manifest.json`. Runtime code resolves stable ids from that manifest;
  it does not guess filenames or load review sheets directly.
- Generated review sheets and archived comparisons are not automatically
  deployed. `art-library/archive/needs-rework/` is provenance only and may never
  become a runtime dependency.

## Direct publishing workflow

There is one owner and one active design agent. Work does not wait for a PR
merge.

1. Make one coherent, reviewable milestone.
2. Validate its documents, manifests, links and relevant runtime gates.
3. Commit approved source directly to `main` with a narrow message.
4. Do not update the playable version for document-only work.
5. For a playable milestone, bump the visible project version and changelog,
   deploy the exact tested files to `gh-pages`, update the hub metadata, and
   verify the live hashes.

The current published prototype is v2. The next playable milestone is v3; Art
Bible and design commits before it remain source milestones rather than false
playable releases.
