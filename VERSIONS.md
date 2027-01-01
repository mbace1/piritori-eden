## v4.158 — 2027-01-02

**Every run is another kind of week.** Owner: *"Does the battle and the dope wars and the travel part have the Roguelike influences we want?"* They did not share any. Now one rule holds for the whole ten days and is felt in all three.

| Week | Prices | On the way | In a fight |
|---|---|---|---|
| Police week | everything is dearer | more happens | police one sooner |
| Hard frost | cheap outdoors, dear indoors | quiet | police one sooner |
| Tram repairs | the far side pays more | more happens | police one later |
| Pay week | Hakaniemi, Vaasankatu and the bear park pay more | quiet | police one later |

- It stands on the map under the goal, in a few words; the Money page says all of it.
- Ten days played again are never the same week twice running.
- Measured, 120 runs each: a player who follows the map has the goal in 78 to 88% of them, 83% without a week. None is the easy one; they lead to different places.
- **Auto says what it is:** the two orders are called *Aggressive* and *Defensive*. They play as they did.

A campaign already under way gets its week at the next start.

### Port

`weeks` in `content/market-news-v1.json`; `weekOf` in `web/js/v3/trade.js`, read by `road.js` and `outing.js` (`police` in the outing moves the line in `crew-run/run.js`). Nothing in it happens without dice, so the vectors stand. **Not in Godot yet.**

## v4.157 — 2027-01-01

**Leather and the one with the spikes have faces.** Two more of GPT's drawings from PR 141, cut for talking: three mouths, two eyelids, brows that move. On trial.

- Before a fight the tough one speaks for them. When that is Leather, it is Leather you see: until now somebody else who had been drawn spoke instead.
- Everybody in a fight has now been drawn, except Green coat, who wears Esa's body and is not to be Esa.

### Port

`bruiser` and `raver` in `art/v3/stages/people/` and `art/v3/talk/talk.json`; the cuts are in `web/tools/stage/cast.py`.

## v4.156 — 2027-01-01

**Lying down, the faces stand down the left side.** The owner: *"Faces in landscape could be up and down left side, so we can zoom in a bit closer to the battle."* On trial.

- **The camera is about a fifth closer** on a phone held sideways, an iPad on its side and a big screen: the bottom edge is the fight's now.
- **On a phone held sideways the goal is in the corner** and the way back stands with the other buttons, so the top is free as well.
- **Back stands beside End round,** not over a square you could step to.

- **The crew have their own drawn faces.** GPT's pictures from PR 141: the driver, the fixer and the two hired ones are drawn by the same hand as everybody in the talks, in place of pictures of the 3D bodies.
- **You can see who is hurt.** At half their health or less all eight have a bruised face, in the fight and in the crew book. Every picture is a candidate until the owner says otherwise.

Upright the camera and the corners have not moved.

### Port

`web/fight-module/main.js` `insets()` gives the lens a left edge; `web/night3d/lens.js` `fitNight` comes closer when it has one (`room` .34, `least` 1.6 less). The rest is the last two blocks of `web/night3d/street.css`. Godot keeps its own layout. Faces: `art/v3/characters/busts/<look>.webp` and `<look>-hurt.webp`, cut by `web/tools/busts-from-drawings.py`.

## v4.155 — 2027-01-01

**What you can do stands in the street.** The owner picked it from three mock-ups: *"B on the street, and it translates better to controller and landscape. Only certain things need to be shown."* The panel under the fight is gone. Reasons and sources: `design/BATTLE_UI.md`. On trial.

- **Four round signs stand round whoever's go it is,** where the four buttons lie on a controller: Hit left, Guard above, Special right, Step under. A sign that leads nowhere is not there.
- **Special** opens what this one can do right now: shove, hold, throw, tell them to go, bandage, reload, and the way out once they would take it.
- **Your people are in the corner:** face, name, health. Tap one to change, or L1 and R1. The touchpad ends the round.
- **The blow that is coming is a red arrow,** from him to you, with its odds.
- **The answers stand beside the person they are about.** A square you choose gets a pin and a line to it.
- **The same on a phone upright or sideways, an iPad and a big screen.**
- **Heads are one size.** From 22 to 38 centimetres before, 25 to 30 now.
- **Edges are smooth.** The bodies were lumpy, the ink line followed every lump, and a phone started at half the sharpness it could manage.
- **The four hired faces** in the corner and on the crew page are pictures of the fighters themselves, until they are drawn.

**Still weak:** two rivals one behind the other still share one patch of names on a phone held sideways. The signs can stand in front of somebody when four are in a knot. No real phone, iPad or controller has been tried. Win rates are the same: no rule has changed.

### Port

New: `web/fight-module/street.js` (`findRoom`, `beside`) and `web/night3d/street.css`. Godot has the new bodies and poses (the pose vectors) and its own buttons still. Bodies: `RECIPE` 5 in `build-fight-people.mjs`, with `head` for each person.

## v4.154 — 2026-12-30

**The last pass.** The tenth of ten versions about the fights. Whole fights, frame by frame, in all five places on phone, sideways and iPad, looked at by somebody who had not seen them. On trial.

- **The goal box no longer gives the end away.** "Nobody is left to stop you" and the police lamps came up before the last punch. They wait for it now.
- **Whose blow it is, on whom.** While somebody swings, the panel says "Leather → Aatami". It used to name whoever's turn it had been.
- **Nothing is said behind the goal box.** Names and damage keep clear of it, and on a phone held sideways the pair stand between the box and the buttons.
- **A name belongs to whoever it hangs by.** With four in a knot, Aatami's name could end up over a crate and Reijo's over Aatami. Now it goes by its own head, or under its own feet if there is no room.
- **What stands in front of the two who are fighting steps aside:** the flowerpot, the warning lamp, the end of a bench. It is back when the view opens out.
- **The others are still themselves in a close view.** They went black, like strangers in masks. They are only dimmer now.
- **Broad people have their arms back.** Standing still, their shoulders blew up and their elbows stuck out. An arm hangs from its own shoulder now, and the shoulder comes down with it: nobody stands like a coat on a hanger.
- **"Not a scratch" is true.** Somebody who was hurt and bandaged it reads "Took a beating, patched up".
- **A free square is a free square.** Tapping one beside a beer crate, or under a rival's name, told you about the crate or picked the rival. Now it shows the way there.
- **A punch at the face gets to the face.**
- **The last man running is bigger:** the picture holds his first five metres, not the whole way to the corner.
- **The park loads 3 MB less.** Its ground was one unpacked picture.

**Still weak:** no police to see when they come, and three people abreast on a phone stand close. The rivals know no skills. Win rates are the same as in v4.152: no rule has changed. Speed is measured in software here, not on a phone, and sound has not been heard.

### Port

Godot has the arms (`_hangs` and `_low` in `night_person.gd`, proven by the pose vectors). New on the web only: `clearing` in `things-material.js` with a `home` for each thing, `held` and `acting` in the crew's `render`, `tall` in the close views, `.42` instead of `.12` for whoever is not in the blow.

## v4.153 — 2026-12-30

**In and out.** The ninth of ten versions about the fights. On trial.

- **A fight ends with a picture of how it went.** It opened on the people you had been talking to, at their height, and it ended on a card over an old view from above. Now it ends as it began. You won: your people stand there, the ones you put down behind them. You pulled out or lost: the ones who have the place now, and whoever you left lying. The police: nobody.
- **You see who is hurt.** A hand on the ribs, hands on the knees, or an arm over a friend's shoulder. The card says how much health they have left.
- **Nobody runs off after lying unconscious.** Whoever still stands goes back, gets them up, and the two of them walk out together. Aatami is carried out the same way when he is the one who went down.
- **The last one of theirs puts his hands up and backs off before he runs.**
- **The picture beside the card had the wrong proportions,** before a fight too, since v4.132: people were stout on an upright phone and thin on a sideways one. It is measured for the part that is free now.
- **"Could fall" is gone from over people's heads once the police are there.** The fight is over by then.
- The picture steps aside for whatever stands in the way, dips to dark for a moment between the last blow and the result, and is the same if the page is opened again.

**Still weak:** a runner is small on an upright phone, because the picture holds him and whoever stays. The place is empty when the police come: there are no police to see. Two people are seen at most of those lying there. Nobody says anything about how it went.

### Port

New: `web/night3d/endings.js` (`endingOf`, `standsHow`), read from the receipt alone, and `REST` in `body-poses.js` with `a.rest`. Rules and saves are unchanged. Godot still ends on its result page: it has the receipt it needs, and neither the picture nor the four ways of standing.

## v4.152 — 2026-12-30

**What they know.** The eighth of ten versions about the fights. On trial.

- **What somebody learns works in the fight.** People have been levelling up all along, and only Strength and Toughness did anything. The 52 skills did nothing at all. Now there are 24, two for each of the twelve kinds of person, and every one is a rule.
- **Every choice says what it does, in one line.** Shoulder: a shove from them hurts. Wall: bracing gives everybody beside them 1 guard. Quick hands: putting somebody down does not use up the action. Hold fire: the first shot does not bring the police nearer.
- **All five kinds of point work.** Strength is 1 more on every hit, Toughness 1 more health, Nerve 1 more guard to start with, Speed one more tile, Wits 5% more often. Two of one thing at most.
- **You are told.** After the third fight the map says "Reijo can learn something". It opens their page at the choice, and there is a dot on the ledger until it is made.
- **In the fight** their skills stand under their name, and when one works, its name comes up over their head.
- **The buttons know it too:** the card's "Shove" says "Back a step, and −1 health" when a shoulder does it.
- **The auto fighter bandages itself and helps people up.** It never did either.
- **If somebody of yours had learned something that is gone,** the point comes back to spend again.

**Still weak:** measured with one of three people knowing one thing, 20 fights each, most of them make a fight easier, and those about not getting hurt do the most. That is too few to say by how much. The ones for when it goes wrong (spare keys, side street, carry) hardly show in it: their rules are tested one by one instead. The rivals know nothing of their own. On the old board fight, for a device without 3D, only four of them count.

### Port

New: `knows()` and `PERK_MOST` in `tactics.js`; `know: 1` in the outing, without which nobody knows anything and an old save replays as it was; `skills`, `wits`, `reach` on units, `shrugged`, `shot` and `left` as they happen; events carry `knew: [{id, skill}]` for the picture and `quiet` for a shot nobody heard. `content/era1-slice-v1.json` `skills` is replaced. `giveBack(state)` runs on load. Godot has all 24 and the five in `night_rules.gd` and `night_fight.gd`, `give_back()` in the state, and `port/vectors/night.json` rev 12 adds 54 fights: every board the same. Its fight screen does not say the names yet. `web/test/know.mjs` holds every skill to its line.

## v4.151 — 2026-12-30

**Hold him, tell him to go.** The seventh of ten versions about the fights. On trial.

- **Hold.** Stand next to him and take a fistful of coat. No dice and no harm: he cannot step this round, neither can you, and **the next blow on him goes past his guard**. If he was on his way to somebody, he does not get there, and the card says whose danger that takes away. He can still hit whoever is in reach.
- **Tell him to go.** A rival at half his health or less with none of his beside him will listen, from up to three squares away. He puts his hands up, backs off and walks out. No dice and no noise, and it counts as one of theirs gone. He keeps what he has on him, so there is nothing to pick up. A tough one does not scare. Over his head it says "would go".
- **The card is buttons now, not paragraphs.** Everything you can do to him is one button with its name and what will happen: Hit, Shove, Hold, Throw, Tell him to go. Only what you can do right now is there.
- **One yellow button at a time.** End round steps back while the card is open.
- **You see it:** he is held at arm's length, on the board too, until the round is over or somebody breaks it.
- **The auto fighter uses both,** holds about 3 times in 100 and sends somebody home 2 in 100, and wins as often as before: 71 on "Win it", 58 on "Nobody gets hurt".
- **The heather on the refrigerator** was purple and orange spikes close up. It is September heather now.

**Still weak:** the ones holding and held stand very still for the rest of the round. The other side never holds anybody. Nobody says anything aloud when he is told to go. The plain figures only gesture.

### Port

New: `holdView`, `goView`, `loosen`, `GO` in `tactics.js`, the commands `hold` and `go`, `u.held` (who has him) and `u.sent` (left when told to; counts toward the rout, is never loot). An older save has neither command in it and replays as it was. Godot has the same rules in `night_rules.gd` and `night_fight.gd`, and `port/vectors/night.json` rev 11 adds 12 fights: every board the same. Its screen has no button for them yet. Pictures: `ACT.grab`, `ACT.held`, `ACT.yield`, `ACT.tell`, `grab()`, `tell()` and `holds()` in `blow.js`, `grab` in the sound book.

## v4.150 — 2026-12-30

**The places.** The sixth of ten versions about the fights. On trial.

- **Five places, five nights.** They used to share one amber lamp and one drizzle. The courtyard keeps those. The tram street has real rain and shop signs, red and green, in the wet. The quay is moon and mist, with one cold lamp. The yard is dry, with a green tube in the workshop and a fire in an oil drum. The park has lamps in mist and leaves coming down.
- **And five days.** White sky over the courtyard, rain on the street, fog on the water, a low sun across the yard, clear and yellow in the park.
- **Five grounds:** cobbles, paving, stone blocks, poured concrete and gravel.
- **The light reaches the people.** Faces are cold on the quay and warm by the fire.
- **Each place is fought differently.** All five had the same seven things on the same squares. Now the street has barriers along both sides of the rails and nothing between them. On the quay the stacks make a lane by the water. In the yard a car up on blocks closes one side. In the park the benches are round the trough.
- **A sign throws no coloured light at two in the afternoon.**
- **Fixed: held sideways on a phone, the job box lay over the title** when Night Shift is opened by itself.
- **As fair as before.** The auto fighter wins 68 in 100 on "Win it" and 56 on "Nobody gets hurt", the same as on the old squares, and loses a little less health. The new light costs no more to draw than the old.

**Still weak:** everything beyond the board is the same as it was, only lit differently. The leaves lie the same way in every place. By day the quay's far side is plain fog, not a harbour. No photographs to go by for the yard or the courtyard.

### Port

New: `LAY` in `web/fight-module/ground.js` and `lay: 1` beside `ground` in the outing; one without it (any older save) replays on the old squares. Cover can be `bare` (nothing loose on it). Godot has the same table in `night_ground.gd`, uses it on the quay, and `port/vectors/night.json` rev 10 adds 20 fights: every board the same. Fixed there: somebody who jumps clear of the tram says so even when the one he was after is gone. Pictures: `web/night3d/looks.js` is plain numbers per place and hour; Godot has not taken those yet.

## v4.149 — 2026-12-30

**The place joins in.** The fifth of ten versions about the fights. On trial.

- **The tram goes.** On the tram street the rails are marked and say when: at the end of round 1, then every other round. The bell rings, whoever is on the rails jumps clear and loses their next turn, yours or theirs, and it drives through. Nobody is run over: with somebody lying there it rings and waits.
- **The water is right there.** The quay ends at the last lane. Shove somebody in and he is out of the fight.
- **The cellar steps are open in the courtyard, the work pit in the yard, and the trough is full in the park.** Shoved in, he loses 2 (1 in the trough), a guard does not help, and his next turn goes on getting his breath back.
- **You are told first.** Over his head it says "shove · water", the arrow points into it, and the card says in words what it does. In the first quiet moment a line says what this place is good for.
- **No new button.** It is the same shove. Nobody walks into any of it by mistake, and a shot goes over.
- **They know it too:** they keep off the rails before the tram goes, and do not stand by the edge unless they are after somebody.
- **Fixed: a tap on a square behind somebody lying on the ground was lost.** The game still thought they stood there.
- **The auto fighter uses it.** "Nobody gets hurt" wins about 56 in 100 now, up from 49. "Win it" and "Everybody out" are where they were.

**Still weak:** "Win it" never shoves anybody into anything: a hit is worth more to it. The street's trick is about timing, and the test fighter never uses it to catch somebody. The splash is drawn thicker than the harbour water around it.

### Port

New: `web/fight-module/ground.js`, pure, one table (`GROUND`, `FALL`) and the tram. The outing carries `ground: <kit>`; one without it (any older save) replays as it was. `shoveView` answers `into` and `lost`; units can be `lost` (a turn) and `wet` (out, in the water). Godot has the same rules in `night_ground.gd`, and `port/vectors/night.json` rev 9 adds 18 fights on all five grounds: every board the same. There a fight on the quay says `ground`, since the water comes up to the last lane in its place too; the other four do not yet, because its places have no pit, trough or moving tram to show. Pictures: `place-acts.js`, `PITS` in `layouts.js`, `cellar`, `workpit` and `basin` in `things.js`, `hole()` in `night3d/floor.js`. Four new sounds, `splash`, `tumble`, `tram-bell` and `tram-roll`, are built for Godot and not played there yet.

## v4.148 — 2026-12-30

**Throw it.** The fourth of ten versions about the fights. On trial.

- **There is something loose on top of the big things:** a beer crate on the bin, a flower pot by the bandstand, papers on the tram street, a keg in the yard, a bucket on the quay. Stand beside it and it lights up.
- **You can throw it, once.** Three squares, nothing and nobody in between. No dice. It takes 1, guard first, and **he stays where he is this turn**: if he was on his way to hit somebody, he does not get there.
- **It is loud.** Every throw brings the police one step nearer, like a gunshot, and the card says so.
- **It is on the same card as Hit and Shove.** No new button at the bottom. The card says what it does before you do it, and touching the thing itself says how to use it.
- **You see it happen:** both hands, up over the head, across the yard, and it breaks where it should.
- **The auto fighter knows it, and its two orders are further apart.** "Win it" seldom throws and wins about 68 in 100. "Nobody gets hurt" throws a lot, loses a third less health than before, and wins about 49, down from 57: the police get there first.

**Still weak:** the weapon is out of sight while both hands are busy. The other side never throws. On a guard it still leaves the same blue star.

### Port

New rule: `throwView`, `looseBy`, `b.loose`, `u.halted` and the `throw` command in `tactics.js`; the outing carries `loose: true`, and one without it (any older save) replays as it was. Godot has the same rule in `night_rules.gd` and `night_fight.gd`, and `port/vectors/night.json` rev 8 adds 18 fights that throw. Its screen has no button for a shove or a throw yet. Pictures: `web/fight-module/loose.js`, `ACT.throw`, `toss()` in `blow.js`, `smash` in the sound book.

## v4.147 — 2026-12-30

**Blows.** The third of ten versions about the fights. On trial.

- **What is in your hand is how you hit.** A bat takes two hands, comes slowly and moves whoever it hits. A pipe or a baton is one hand and quick. A knife is short and close. A chain goes long. Bare hands punch high, punch low and kick.
- **Being hit looks like where it landed.** Across the head, in the face, in the ribs or in the stomach: four ways to take it, and a fall to go with each.
- **Each has its own mark:** a big star for the bat, a thin line for the knife, a round one for a fist, three small ones for the chain.
- **Each has its own sound.** Steel rings, rubber does not, a chain is never one sound, a boot is all weight. A shove is two hands on a coat now, not a punch.
- **A chain is a chain.** It hangs from the hand, lags behind it and runs out straight when it hits. It used to stand up like a stick.
- **A fist stops at the other man.** It used to go into him, and sometimes out of his back.

**Still weak:** a low punch lands nearer the chest than the stomach. On a guard, every weapon still leaves the same blue star.

### Port

New: `web/fight-module/ways.js`, one table and no drawing library, so Godot can read the same one. `ACT.hurt` and the `steel` and `chain` stances in `body-poses.js`, `hang()` in `body.js`, six new sounds in `fight-sounds.js`. The Godot fight still swings everything one way: its reference file matches as it is. No rule, no vector and no save changed.

## v4.146 — 2026-12-30

**The people.** The second of ten versions about the fights. On trial.

- **Three men had blurry faces up close: Leather, Mohawk and Red trousers.** Their faces, collars, hood and choker are drawn now, with the same pen as everybody else.
- **Beard is in one piece.** He had skin-coloured holes in his shoulders, scraps hanging off his neck and a torn hem on his coat.

**Still weak:** below the chest, the clothes of those three have fewer pen lines than the others'. The hands are big and simple. On some heads the hair has a hard step above the ear, seen from the side.

### Port

`redraw`, `mend`, `tuck` and `drop` in `web/tools/build-fight-people.mjs`, drawings in `art-src/people3d/ink/`. New files for `bruiser`, `raver`, `hired` and `heavy` in `art/v3/fight3d/`, with the same bones and the same moves; Godot reads the same four and its reference file is renewed. No rule, no vector and no save changed.

## v4.145 — 2026-12-30

**Who is who.** The first of ten versions about the fights. On trial.

- **A stranger is called by what you see of them:** Beard, Leather, Camera, Orange, Brown coat. They used to be R1 and R2, which told you nothing and are also two buttons on a controller. The same name is on the head, on the button and in the line that says who is coming at you.
- **The tag stands on its own person.** Name on top, health under it, right over the head. It used to float a man's width up and to the left.
- **What is coming at you is the top of the tag,** in red, and it never covers a face.
- **Somebody behind a bench is less of a green pattern** and more of a person.
- **On a wide screen the shade under the goal no longer greys out the names of the ones at the back.**

**Still weak:** when two of theirs stand close together, one tag still goes to the side. Everybody in cover crouches the same way.

### Port

`callRivals` and `CALLED` in `web/fight-module/people.js` (Godot can show the same names, from the same bodies), `placeLabels` in `web/fight-module/framing.js` (a face is never covered). Labels only: no rule, no vector and no save changed.

## v4.144 — 2026-12-30

**One look, second part.** The map, the small films of places and the arrival had not caught up with the drawings yet. On trial.

- **The map has a day and a night.** A grey October day, and a wet blue night with the streets lit round the places you can go to. Land and water are painted. Every street and tram line is where it was, in the same colours.
- **Every small film of a place is taken again** in the drawn look: nine places, nine deals and the walk home.
- **A place comes into focus when you open it.** Two pictures used to lie over each other for a moment, like a ghost.
- **In the arrival, Aatami stands in the light of the tram** and the man in the fur hat in the light of the street. They looked pasted on before.
- **In a fight, the squares you can walk to and the arrows out are quieter,** so the people are what you see first. The edges of the squares are clearer.
- **No yellow ring under somebody who is only talking** before a fight.

### Port

Web only. `HOURS` and `wash()` in `web/js/v3/city-board.js` (Toko Move's own files are untouched), `userData.marks` in `web/fight-module/body.js`, `tile()` in `web/fight-module/main.js`, `tone` and `rim` in `web/tools/arrival-film/drawn.cjs`. No rule and no save changed.

## v4.143 — 2026-12-30

**One look.** The talks were drawn, and the fight, the tram, the news and the opening were not. Now they all have the same pen, the same flat light and the same paper. On trial.

- **Fights are drawn while they move.** The picture is painted flat, the light falls in steps, and dark lines go round people and things. The film grain is gone.
- **The tram and the metro** are the same drawing, from a seat with the whole car in view: rain in drops on the glass, a line map on the wall, seams in the seats.
- **Arvo reads the news as the drawing you picked,** yellow jacket and all, with his arms on a real desk. He blinks, breathes, and his mouth moves for as long as his line lasts.
- **The arrival is told again with the game's own places:** the seat on the 3, the tram coming in, Aatami on the platform, Toko's bar, and the man in the fur hat, who has a drawing now.
- **Four of your crew had a blurry picture** (the driver, the fixer and the two for hire). They are drawn like the others.
- **The light in the bar goes out once in the arrival,** not five times in a second.

### Port

Web only. `web/night3d/grade.js` (the PAINT pass), `web/js/v3/newsreader.js` instead of `scene-speaker.js`, `web/tools/arrival-film/drawn.cjs`, `web/tools/stage/{arvo,furhat,crewheads}.py`. No rule and no save changed.

## v4.142 — 2026-12-30

**Toko's bar looks lived in.** The counter was flat pink, the walls were bare and the lines too thick. It is built closer to the first painting of it now. On trial.

- **Worn things.** A dark red counter with rings from bowls and wood showing at the edge, boards with grain, old paint that comes off the wall, a sign that has hung in steam.
- **More of a kitchen:** ladles and noodle baskets on a rail, a cutting board with an onion, tins and jars, a fridge of bottles, a pipe under the ceiling, the dishes on slips of wood.
- **The guests' side is a room:** curtains, a noren over the door, chairs, umbrellas, a shelf, small lamps on a string and the name in red tubes in the window.
- **The lantern says ラーメン.** Its last sign was cut off.
- **Warmer in the middle, darker at the edges,** and cold light from the street.

### Port

Web only: new pictures in `art/v3/stages/toko-bar`, made by `web/tools/stage/ramen.py` and `tfull.sh`.

## v4.141 — 2026-12-30

**A calmer map on a phone.** With a place open the map is a narrow strip, and every place still shouted its name there. On trial.

- **On the narrow strip only the places on your way keep their names.** The rest are small and faint.
- **The picture on a place's card is a little lower,** so the map above it gets more room.

### Port

Web only. `aside(p)` in `web/js/v3/city-board.js` and two rules in `web/stage.css`.

## v4.140 — 2026-12-30

**The crew costs what it says.** A crew you cannot pay drained the money without a word before the night, and there was no way to stop it. On trial.

- **The map warns you before the night:** what the crew wants, what you have, and that the rest goes on the debt. Pressing it opens your people.
- **You can let somebody go.** The People page says what each costs a night. It asks once more first. They do not work for you again in this chapter.
- **Nobody is let go badly hurt, taken or left behind.** They are still yours to bring home.
- **In a fight an amber plate lies under whoever's turn it is.** It was a thin ring like everybody else's.
- **The goal and your pocket show the same number.** The Jobs page could say one euro more.

### Port

Web only. `letCrewGo`, `canLetGo` and `nightWages` in `web/js/v3/state.js`, new saved list `leftCrew` (empty at a new chapter), and `chapterProgress` rounds money down. Godot has no way to let somebody go yet.

## v4.139 — 2026-12-29

**Every job is a scene.** The eighteen jobs were a card over an old film with another man in it. Now they are talks like the rest: at the place and hour they turn up, with the people who give them. On trial.

- **Eighteen jobs, 75 lines and an answer for each choice.** Rauno and his cart, Sean by the van, the orange jacket on the quay. Six speakers with no face yet are a voice at the place.
- **When a deal goes well it says what happened,** not again what might have.
- **Last night's bill is said in the morning:** what the crew was paid, what went on the debt, and how the debt grew.
- **What you owe stands beside what the boat still needs,** on a phone too.
- **Jobs come first on the map's sheet,** before prices and gossip.
- **The map shows the good your best tip is about,** and says which number you pay and which they pay you. Fewer labels lie on top of each other.
- **On the way it says you are on your way,** not that you are there.
- **In a fight your people have their names over their heads,** the same as in the text below.
- **Nobody shows up in pieces** on a slow connection: a person is drawn once head and body are both there. Two people who share a spot no longer fade through each other; the camera turns.
- **One press fewer:** say yes to a job and he is on his way. After something on the road he is at the place, not back on the map.
- **On an iPad held wide a place fills the screen,** and what you can do there is a card on it, as on the map.
- **Money is shown in whole euros.**
- **Money put away for Pasila** says that the boat still wants money in your pocket.

### Port

- **CONTENT:** `jobs` in `talks-v1.json`, by the job's own id; `after` on nine choices in `doors-v1.json`.
- **RULES:** none. `nightBill` in the save is only for the line that says it.

## v4.138 — 2026-12-29

**The last days count on the last night.** Days 7 and 8 were good scenes that led nowhere: whatever you told Jaska and Kello, the boat did not care. On trial.

- **Jaska's map makes the last night safer.** Leave it with him and he thinks a little better of you instead.
- **What Kello knows makes it safer too:** somebody who is not one of the families is buying.
- **Riding car 41 as its new owner** is still a pack in your bag, and the square knows your face for it: the last night is riskier.
- **Each choice says so before you press it,** and the book has a short list, *For the last night*: what speaks for you and against you, from day 1. The plan at the harbour shows the same list.

### Port

- **CONTENT:** three `ending.modifiers`; `flag:rides-car-41`; four forecasts.
- **RULES:** none on the web. Godot has no plan screen yet; its last night adds the same `modifiers` to its roll.

## v4.137 — 2026-12-29

**No two runs are the same ten days.** Seventeen of the twenty half-days were the same scene every time. Now eight are fixed, and the other twelve are a board of two or three things there is time for one of. On trial.

- **You choose who to see from the second night:** the runner or the McCormicks. The one you leave can come up again later.
- **Jobs from day 3,** not day 8, beside the story: Mei Lan's lunch queue or the van with no seats.
- **Nine scenes come up in a different order each time,** and a run cannot hold them all if you take jobs too. What a scene opens comes next: ask Mei Lan about the receipts, and the courtyard is there at the first night it can be.
- **Something that can turn into a fight is on the board every half-day from day 3,** never more than two fights a day.
- **Played again, what you have not seen comes first.**
- The bank is on the board of day 3 in a first run, while the old money can still do some good. Following the best-trade line pays for the boat in 83 of 100 test games; it was 86.
- The book's last page lists the scenes you chose, in the order you chose them.

### Port

- **CONTENT:** nine `schedule` entries are `door: true` with a `scene` (`encounter_id`, `anchor_id`, `who`, `risk`, `stakes`, `from`, `until`, `after`, `requires`, `can_fight`, `leads`); `jobs: false` on day 2's night.
- **RULES:** `scenesOf`, `openScenes`, `standAtScene` in `doors.js`; `scenesBefore` in the save. A taken scene keeps its own encounter id. In Godot: `PiritoriDoors.scenes`, `card_of`, `scenes_before`; every board, chain and whole-chapter walk is the web's.

## v4.136 — 2026-12-29

**A chapter can be failed, and won in three ways.** The owner: *"Chapters always have a fail state and different tiers of win states. Win states unlock next chapter and better tiers also unlock more content"*. On trial.

- **Missing the boat fails chapter 1.** The last night says so, and the first button plays the ten days again.
- **Your people, your gear and who knows you come with you.** Money, stock and debts start as on day 1. That is the ruling of 22 August: what you built persists, what you were granted does not.
- **Three wins:** on the boat at a price, it got away, clean. Each opens what the one below it opens and something more: chapter 2, a job with the harbour clerk, the stash house and the job that comes with it. Chapter 2 is not made yet, and the screen says so.
- **What each ending opens is written down** in the book from day 1, and again at the end. The best ending you had is remembered through a new game, and a won chapter can be played again for a better one.
- **Nobody is hired twice:** somebody who came along from the last time is with you already.
- Every ruling about chapters is on one page: `design/CHAPTER_RULES.md`.

### Port

- **CONTENT:** `chapters[].ending.results` (tier, label, opens); two doors that need `chapter-best>=N`.
- **RULES:** `chapterBest` in the save; `replayChapter`, `chapterResult`, `recordResult`; a door that needs a best ending is offered first. In Godot: `PiritoriChapter.replay_chapter`, `result`, `tiers`; wounds are healed on a replay there.

## v4.135 — 2026-12-29

**What happens on the way has a place of its own.** Everything that stopped you between two places showed the same tram stop, whatever the words said. On trial.

- **The underpass:** tiles, tubes in cages, and two men standing where you have to pass.
- **The van with its engine running:** back doors open, the light on inside, one rubber boot.
- **Steam from the basement,** by the sauna's window next to a bar that is shut. The bottle collector's trolley stands there too.
- All three are live 3D places in the drawing of the rest, tall and wide; the two streets by day and by night.
- **In a fight, nothing to press while a blow lands:** the row of grey buttons goes, and comes back with your turn. The floor's exit arrows no longer shine through what the panel says.
- **A new release reaches a browser that had the last one.** Fifty files, the main one among them, kept their old number for up to three releases. `web/tools/cache-numbers.py` now compares with every version since v4.131.

### Port

- **CONTENT:** four events in `content/road-events-v1.json` name their spot: `scene` is `under`, `van` or `vent`. An unknown `scene` is the street, as before.
- **PRESENTATION:** `art/v3/stages/road-{under,van,van-day,vent,vent-day}/`, made by `web/tools/stage/alley.py`; `plume` in a stage says how wide its steam is.

## v4.134 — 2026-12-29

**How the boat gets paid for.** Played from the first screen by somebody who only presses what is lit, the ten days never said how to make the money. Now they do. On trial.

- **The best trade you know of, in one line** under the goal: where it is cheap, who pays more, and both prices. Press it to see the place. It only uses prices you have seen, so new places are still worth a look. Following it pays for the boat in 56 of 60 test games; the story alone in none.
- **Broke is not the end of it:** with nothing to sell and nothing to buy with, the same line says what the street seller would give for your gear, or that a job pays.
- **The way to a place is always on the screen.** Piritori has so much on its card that the button to go there lay below the edge.
- **A job can be taken where it is.** Standing at its place, it was a line of text you could not press. And opening one no longer pushes Take it below the screen.
- **The end counts what the ten days counted.** The bar says how much of €400 is in his pocket; the last screen spoke of something else.
- **Names on the map no longer pile up** while it moves.

- **Two McCormicks wait by the bear.** The words said two; one stood there. The second is the one who keeps looking up the road.
- **The bear in the fight is the bear in the talk:** the statue from the park, head down, on its two steps of red granite. It was another animal on a brick box.
- **Coats have backs.** You see your own crew from behind most of the time, and nine coats had one straight slash there. Now a seam runs from armhole to armhole and the cloth folds.
- **Auto gives the fight back on the one in danger,** and one press on Carry on goes on the same way. It left you on whoever moved last, and asked everything again.
- **The one whose turn it is shows through whoever stands in front of him,** in the same printed dots as behind furniture. So does the one you aim at.
- **A name tag stands beside its man,** never on the face of the one behind him.

### Port

- **RULES:** `bestTrade` in `web/js/v3/board.js`: held goods first, then the widest known gap; a range counts at its worse end; at least €4 a pack.
- **CONTENT:** in `content/talks-v1.json` a talk can have `beside` (faces who only stand there) and a beat `by` (which of them does it).
- **PRESENTATION:** `heavy` has a mark in `art/v3/stages/karhupuisto/stage.json`; `art/v3/environment3d/bear-landmark-v02.glb`; eleven bodies in `art/v3/fight3d/` are dressed again (`art-src/people3d/dress.py`).

## v4.133 — 2026-12-29

**Read at a glance.** A fresh pair of eyes went through 46 pictures of the game; these are the faults that were real. On trial.

- **What a choice costs is amber, what it pays is mint.** A cost used to be green, like a gain.
- **A choice that can end in a fight has an orange edge.** Two real ones had none, and one that avoids a fight had it.
- **No rulebook words in a choice.** "Start the 3v3" is "A fight, three against three".
- **The way out is an arrow.** The exit squares had the colour of the squares you can walk to.
- **The book shows the faces you talk to.** Aatami had a stranger's picture there.
- **A lamp's pool at night** no longer burns out whoever stands in it.

### Port

- **CONTENT:** seven `forecast` lines in `content/era1-slice-v1.json`, one line in `content/talks-v1.json`.
- **PRESENTATION:** `art/v3/characters/busts/{aatami,runner,muscle,watcher}.webp` come from the talk drawings (`web/tools/busts-from-talk.py`).

## v4.132 — 2026-12-29

**One chapter made whole: directed talks, fights that belong to them, auto battle, and the iPad.** Owner: *"Focus on one genuinely polished, playable story chapter before expanding"*, *"readability and easy to understand interaction"*, *"Start optimizing for ipad and dualsense"*. On trial, not approved final art. No real iPad, phone or controller has been tried.

- **The talks are directed line by line.** Faces have moods and change them in the middle of a line, somebody listens while another speaks, and the camera goes near when it matters.
- **A talk and its fight are one scene.** The same hour, the same people, one cut from the last line to the ground they stand on; the last words are said over that ground.
- **What you want is always on the screen:** €400 for the boat, and how much of it he has. The last night is a plan: who goes and which way, with the odds in sight before anything is paid.
- **What somebody holds matters.** A bat hits hard and blocks, a knife goes past a guard, a chain reaches over whoever is in front. The book says so.
- **A fight says what is coming.** One plain line says who is coming at whom and what it could cost. A square where they can hit you is red and crossed. A tap on a rival out of reach offers to step up and hit.
- **Auto battle,** with two orders: *Win it*, or *Nobody gets hurt*. It gives the turn back when the police come, when they would leave if you let them, or when somebody could fall.
- **The iPad.** The map has the whole screen, letters and buttons are bigger, more so with a controller in hand, and held upright it is laid out as a tall screen. It can be put on the home screen. Auto battle is on R3, because an iPad keeps Create for itself. Safari starts sound only at a touch, so the game asks for one.
- **Smoother.** No black picture when the fight changes how sharp it is drawn; a tablet's fight goes at sixty while it can; places remember how sharp this machine can draw them. A tree over the fight thins out instead of hiding it.
- **Night light keeps its colour.** A lamp's pool on the ground is amber where it burned white, and a face under it is skin.
- **By day a fight is clear from above.** The haze lies behind the people, not over them, and patched asphalt is darker than the stones where it looked like snow.
- **The close view finds a clear side.** Asked to show somebody, it no longer stands behind the kegs, the crates or the table: it swings round or climbs until it sees them.
- **Nobody stands about in a fight.** A rival stuck behind a friend walks round. In 288 measured fights the standing still went from 122 times to none; auto battle wins 66% where it won 72%.
- **Fixed:** going back with the browser's own button could put an old save over the result of a fight.

### Port

- **RULES:** `RULES.accuracy` and `WEAPONS` in `web/fight-module/tactics.js` (what is held); `web/fight-module/brain.js` (`ORDERS`, `best`, `next`, `stepUp`, `coming`) is auto battle and the hints, pure. Three choices in chapter 1 are always open.
  `walking` in `tactics.js` is how far a rival thinks it is (a friend in the way counts as three steps). Godot has all of this now: the nine weapons, their chances and `walking`, 89 fights the same after every command (`port/vectors/night.json` rev 6). A money chapter asks what is in his pocket in both. **Not in Godot yet:** auto battle, the hints, the plan for the last night; pipe, chain, baton and tire iron are drawn as a bat there.
- **DATA:** `content/talks-v1.json`: `mood`, `shot`, `does`, `on` and `hears` on a line, `fights` for the talk before a fight. `port/vectors/night.json`.
- **PRESENTATION:** `web/js/cut.js`, `web/js/v3/moods.js`, `web/js/v3/arms.js`, `web/js/pad-sound.js`, `web/app.webmanifest`; `--u` in `web/pad.css` is the one number all letters and buttons follow.

## v4.131 — 2026-12-29

**The whole game on a controller, DualSense first.** Owner: *"No dual sense support, can you add"*. Tried with a pretend controller only.

- **The story had none at all.** Now the left stick or the arrows move a highlight to whatever lies that way, ✕ presses it, ○ goes back, △ is the book, □ the television when it is on, L1 and R1 walk the places on the map and turn the pages of the book, the right stick moves the map and L2 and R2 take it further off or nearer. Options pauses. Held, Options is still the arcade's way home.
- **The fight has a marker on the ground.** The left stick walks it a square at a time, the way the camera looks. ✕ asks what a finger there would ask, and ✕ again does it. □ goes round the rivals, nearest first, △ braces, L1 and R1 change who acts, the arrows walk the buttons, the right stick looks round.
- **It says which button is which,** with PlayStation's signs on a PlayStation controller and letters on others, only while one is being used. A finger, a mouse or a key takes them away again. The pause menu lists them all.
- **Pressing on through a talk never picks an answer.** A choice has to have been seen lit first.
- **You feel a blow land.** Vibration, with a switch in the pause menu.
- A square too far to walk to, and somebody who has already moved, now say so.

### Port

- **RULES:** nothing.
- **DATA:** nothing.
- **PRESENTATION:** `web/js/pad.js` reads the controller, `web/js/v3/pad-story.js` drives the story and `web/fight-module/fight-pad.js` the fight; `web/pad.css`. Godot has its own controller; the button layout above is the one to match.

## v4.130 — 2026-12-29

**The person in the book is the person in the fight, and the fight wears the game's own clothes.** On trial, not approved final art.

- **One face each.** The book showed a dark-haired woman and the fight a bald man under the same name. Everybody with you is now drawn from the body they fight in, in the book, in the hiring list and on the result, and has a name that can be theirs. People hired off the street never look like somebody you already have, and their looks say nothing about their trade.
- **The fight has the game's buttons, sheets and lettering,** upright, on its side and on a desktop. The brief says the sides, the way out and when the police come, on one card.
- **The result shows people.** A picture of everyone who was there: not a scratch, hurt, went down, left behind or taken.
- **Plain words.** What a choice costs reads "you owe the McCormicks" and "more police at Torkkelinmäki", not the names of the counters behind it.
- **The people page** is in three parts: with you, looking for work today, and people you know of.

### Port

- **RULES:** `people/looks.mjs`: a look for everybody (`LOOKS`, `STREET`), and `nameFrom` rolls again until the name fits it. `hiringPool` takes who is already with you, so that no two look alike. No price, stat or fight rule reads a look.
- **DATA:** names in `port/vectors/night.json` follow (`node port/night-vectors.mjs`); the same 85 fights.
- **PRESENTATION:** `art/v3/characters/busts/*.webp`, drawn by `web/tools/build-busts.cjs` from the fight's bodies; `look` on a projected person and in `castFight`; `web/night3d/night.css`.

## v4.129 — 2026-12-29

**The ten days end in a place, and then on the last page of the book.** On trial, not approved final art.

- **People in the streets.** Piritori, Karhupuisto, Hakaniemi and the tram stop had nobody in them. Now strangers go by, by day and by night: an umbrella over the zebra crossing, somebody with a carrier bag along the shops, somebody behind the grill. They pass behind what stands before them, the wet ground shows them, and nobody steps in front of a tram. They are drawn by the places' own pen and are nobody from the story.
- **First the night.** The end of a chapter was a table under a still picture, the same whether the shipment got away or sailed without you. Now it is one line in the live place where it ended: the quay at Sörnäinen, or Piritori in the rain if Aatami was not on the boat.
- **Then the last page.** What you chose, day by day; what comes with you into chapter 2 and what stays behind, crossed out; and where the road points.

- **What happens on the way happens where it says.** The underpass opened on the inside of a tram, and the tram's inspectors came on in the metro. An event now says whether it is on board; on foot it is the street at Kurvi, live. After a choice, the paper says what came of it, not the question again.

### Port

- **RULES:** nothing.
- **DATA:** `scene` on four events in `content/road-events-v1.json`: `tram` (only ever on a tram) or `ride` (on whatever he took). Without it he is on foot.
- **PRESENTATION:** `walk` and `folk` in `art/v3/stages/*/stage.json` (who, from where to where, in the place's metres) and `art/v3/stages/people/walkers.webp` (five people, sixteen moments each); `walk()` and `folk()` in `web/js/v3/stage.js`. `renderRoad`, `rideFilm`, `renderChapterClose`, `renderLastPage`, `tenDays` and `renderChapterTurn` in `web/js/v3/app.js`. The rules of the chapter turn (`chapter_turn`) are only shown, as before.

## v4.128 — 2026-12-28

**Every place you arrive at is the same live 3D place as its meeting, by day and by night, and Aatami's book is a book.** On trial, not approved final art.

- **You stand in the place.** Going to a place used to show a short blurred film of the square, whichever place it was nearest to. Now all eleven open places are the live 3D places of the meetings with nobody in them, at the hour it is: rain, trams and drifting camera included. At Toko's counter it is Toko who stands there. The same picture is behind the trade, the street seller, an unfinished fight and the Thursday case.
- **Two new places.** *Hakaniemi*: the market square with the red-brick hall of 1914 and its sign, the stalls (bare frames at night), the grill kiosk, and Siltasaarenkatu climbing to Kallio church. *Suvilahti*: the gasworks yard, with the steel ring holder, the round brick one, the power plant and the chimneys of Hanasaari behind. The hall is built after photographs of 2008; the gasworks after its written history, as no photograph could be had.
- **The other half of the day.** The bear park and the courtyard have their nights; the McCormicks' yard, the courtyard, the stop on Helsinginkatu and the quay have their days.
- **The book is a squared exercise book.** Tabs of paper, sums written down the page, the debt underlined in red. The price list is a third as long: a place he has never been to is one line. The things you can buy lie on a light ground, so that you can see what they are.
- **Your people have their names in the book, and a face each.** The heads had a pink edge and a slice of the next one's hair, and a man of 23 could be drawn as an old woman. All twelve heads of the sheet are cut again and used: the face fits the name and the age, and no two people on a page share one. The price list says which of the three goods it is about.
- **Nothing leaves a second edge behind.** When the camera drifts, the strip that opens behind a pole or a post showed the edge of the pole again, as a white scrap with a thin line. It is filled with what stands beside it now, in every place.
- **The map's card shows the whole place,** by day and by night, and the park has its lamps after dark.
- **The television fills the place it has** (it kept the height of whatever screen came before it), and nothing hangs in front of it. The street seller's things lie on a light ground too.
- **The two prices on the lit yellow label of the map can be read.** They were blue and green on yellow.

### Port

- **RULES:** nothing.
- **DATA:** nothing.
- **PRESENTATION:** `SCENES` in `web/js/v3/app.js` says which live place each anchor is, by day and by night; `KEEPERS` who always stands there. New in `art/v3/stages/`: `hakaniemi`, `hakaniemi-night`, `suvilahti`, `suvilahti-night`, `karhupuisto-night`, `yard-day`, `courtyard-day`, `courtyard-night`, `helsinginkatu-day`, `quay-day`; each has one tall and one wide view and no marks for people. `shots.whole.horizon` says how far down the open part of the screen the horizon lies. `headOf` there picks a head for a generated person; `portrait_asset_id` is as it was. The heads come out of `web/tools/stage/heads.py`.

## v4.127 — 2026-12-28

**Every meeting is a live place now, and before a fight you see the ground from above while the two sides talk.** On trial, not approved final art.

- **Faces over the ground** (owner, 2026-12-26: *"Also battles you should see the isometric view of the arena while the 2d faves talk"*). When a job goes wrong the picture stays the fight's own, from above, with everybody on it in sight, and one of theirs and Aatami say two or three lines before the first turn. The one who talks is somebody standing there, drawn as his body on the ground is dressed, with a mark over his head. They speak again when they take the way out. A tap goes on, *Skip* ends it, and it goes on by itself. Three people who were only bodies until now have faces: the one with the beard, the lad and the one with the camera.

- **Jaska's room** (days 2 and 7, and when you visit him at work). On an old door over trestles stands Kallio, cut out of receipts and cardboard: 2,187 houses round 145 blocks, on the real streets, with the sea, the railway yard, the church and the market hall where they are. On day 2 half of it is still pencil lines and offcuts, and the envelope lies under the corner. On day 7 all of it stands, the wheel is up, and where Pasila should be there is a blank piece of card. Both talks begin close to that corner.
- **The courtyard in Torkkelinmäki** (day 6, night). It begins on the envelope of receipts, wet on the stones in front of somebody's boots; then three strangers against the light in the gateway, and the warm windows go dark one by one while you talk.
- **The container quay at Sörnäinen** (day 10, night). A ship, one crane, one box in the air and a lorry under it; the masts go out a row at a time, the far ones first. Behind Aatami are Kallio on its hill and the church. The port as it stood in 2003 is an educated guess; it left for Vuosaari in 2008.
- **A fight is there sooner.** What it downloads went from 22 MB to 9 MB in the biggest one, and it looks the same: the scenery and the people are packed and the browser unpacks them, the two painted surfaces are pictures instead of originals. On an ordinary phone connection that was a wait of 7 seconds and is 3.5, and while you read a meeting that can go wrong the heaviest files are already on their way.
- **Nobody fights barefoot, and the one with the beard has one.** Tan and white shoes read as feet under a street lamp, so everybody's are dark leather now; his grey beard was as light as his face.
- **The camera moves closer when somebody without a name speaks.**
- **The turn from one to the other is one sweep.** It ran past the edge of the picture into black; and when the next picture was still on its way, whoever stood there vanished. Now the old view stays as it is until the new one has come.

### Port

- **RULES:** nothing.
- **DATA:** `content/talks-v1.json`: `fights`: what is said before a fight and at the way out, by door, road event or meeting, with `any` for the rest; `want` is the drawing that should say it if he is there; stages `jaska`, `jaska-night`, `courtyard`, `quay`; a line may be `close` (the camera is on the thing it is about). Every meeting must have a stage.
- **PRESENTATION:** `web/crew-run/face-talk.js` is the talk over the ground: who talks (`whoTalks`), the frame (everybody above the words) and the order; `art/v3/talk/heavy/`, `lad/` and `lookout/`, also as figures. `stage.json` may have `opens` (a picture of a thing to begin with, and for how many `seconds`), `dark` (first, every, how many: windows numbered in the data picture go out), `out` with `rows` in a view (first, every; beyond that distance the `-off` picture is shown) `others` in a view (where strangers stand who are part of the picture), `sway` in a view (how much the camera drifts), and `wet` (a floor that holds people's reflection without rain). The web's packed files (`*.glb.gz`, `painted-*.webp`, `web/fight-module/packed.js`, `web/js/v3/warm.js`, made by `web/tools/pack-fight.mjs`) are for the browser only: Godot reads the originals beside them. `web/fight-module/person-look.js`: everything below 10 cm on a standing body is drawn at about a sixth of its light, the lowest 3 cm darker still; `fight3d/heavy.glb` has a darker beard.

## v4.126 — 2026-12-28

**Four new places to talk in: the bank, a tram stop, the McCormicks' yard and the front of the Jade Lantern.** On trial, not approved final art.

- **Pitkäsillan pankki.** Three meetings play in it: Leena by the rope in the evening (day 1), Anne at the exchange counter (day 3) and the clerk with his ledger (day 7). It has its lockers, its two clocks, a red ticket machine, the queue number, and *1 € = 5,94573 markkaa* on the wall. Built after the game's own painting of the counter; the bank is invented.
- **The tram stop on Helsinginkatu** (day 2, night). The runner waits between a lit poster and the timetable; behind them the Brahe field, the sports house and the wheel of the amusement park, over the street a long row of shops, and the tram that comes when it says. Streets from the map; the houses are a careful guess.
- **A tram that comes towards you has a face now**: two lamps, *3B KALLIO* on the blind and a driver. Until today it came backwards, in every place that has a tram.
- **The McCormicks' yard** (days 4 and 9, night). A lamp over the back door, the family of 1979 behind glass, kegs, the mended bat, a van with its back doors taped shut, and three relatives against the light with one invoice. The way out goes through the house opposite.
- **The Jade Lantern** (day 6, noon). One plain lantern, a steamed window with the lunch queue behind it, crates by the door, and across the street the brick side of Hakaniemi market hall. The restaurant is invented and looks like our own painting of it.
- **The clerk is a Jehovah's Witness with something to sell** (owner, 2026-12-28: *"I think he should also be a Jehovah's witness, sleazy guy"*). He holds up one paradise and takes a deposit on the other. The sleaze is his own. What his choices cost and do has not changed.
- **A hundred marks is 16,82 euros,** as the rate on the wall says; the game was a cent short.
- **Mei Lan flirts, smokes and spits** (owner, 2026-12-28: *"She is an gressive flirt. Spits and smokes"*). The cigarette goes up and down with her words, the smoke rises, and she spits past his shoe. Her choices cost and do what they did.

### Port

- **RULES:** nothing.
- **DATA:** `content/talks-v1.json`: stages `bank`, `bank-evening`, `helsinginkatu`, `yard` and `jade`; 100 mk is €16.82 (also in `content/era1-slice-v1.json`); new lines in `enc-pasila-ledger` and `enc-jade-window`; a step may say what somebody `does` (`spit`).
- **PRESENTATION:** `art/v3/stages/bank/`, `bank-evening/`, `helsinginkatu/` (with a tram), `yard/` and `jade/`; `tram-front.webp` in every place that has a tram; whoever listens on a wide screen is only a little darker; the clerk and Mei Lan are new drawings. A person may have a piece `cig`, and in `figure.json` a `cig` line from the lips to the ember: it turns about the lips by how far the mouth is open, and smoke rises from the ember.
- **THE HUB:** the copy for the arcade rewrites every path now, in any kind of quote, and `web/test/hub-cabinet.mjs` follows them all.

## v4.125 — 2026-12-28

**One cast, one hand**, and Toko's bar is a live place. On trial, not approved final art.

- **Everybody you meet is drawn in one style** (owner, 2026-12-28: *"Have a unified style as much as possible"*). Fourteen people, whole, with hands that work: Aatami, Esa, Kello, the buyer, the watcher, the dog owner, the runner, Jaska, Leena, the man by the door and Sean McCormick, who is himself at last. **Anne, the clerk and Mei Lan have faces** for the first time. They all talk and blink the same way. The drawings were made to our order in PR 140.
- **Toko is Toko again, and his bar is a room** (owner, 2026-12-28: *"Redraw Toko, but as close to original as possible"*). He is made from his first drawing: the same mask, hair, shirt and apron, with his arms folded round a bowl and a cloth. Tokon Ramen is built after the painting of it: the red counter, the lantern, the noren, the bowls, the till, the radio, and Vaasankatu at night through the window. Soup steams on the stove. A felt mask cannot open its mouth, so his brows do the talking, and he nods when you pay. His own screen, with the bowl and the gear, is the same room.
- **What you can do comes first.** Ways that are not open to you fold into one line under the ones that are; tap it to see them and why.
- **People stay sharp on a slow phone.** When a telephone cannot keep up, only the place behind them is drawn softer.
- **Smaller things:** the metro sign at Piritori stands on a foot; the snow on the start screen is snow and not white paper; the year is readable in any weather and the line under it says when the story is; the watcher in Karhupuisto is no longer said to sit on a bench.

### Port

- **RULES:** nothing.
- **DATA:** `content/talks-v1.json`: Toko's two talks name the stage `toko-bar`; the watcher's name; faces for Anne, the clerk and Mei Lan.
- **PRESENTATION:** `art/v3/stages/people/` and `art/v3/talk/` are new pictures of everybody, same files, same pieces; a face may have a `hat`, the box that counts as its head (the watcher's hood). A stage may have `steam` (where, how high), a `near` layer (a counter in front of the person) and no `tram`; a person with `brows` speaks with them. The cut-card Toko (`scene-toko-rig-v01`) is no longer used on the web. Two or more closed choices fold under the open ones.

## v4.124 — 2026-12-28

**Meetings happen in a place** (owner, 2026-12-26: *"2D faces in the 3D place, places and conversations first"*). Five meetings now play in a live drawing of the real place: the rain falls, trams go by with people in them, and the camera moves to whoever speaks. They are **on trial**, not approved final art.

- **Piritori by day and by night, Kello's bench on it, and Karhupuisto with the bear.** Built in 3D from the street map and from photographs, then drawn in the same ink as the people. The shops' names are invented.
- **Held upright, you see one person at a time** and the camera swings to the other. On a wide screen both stand there, and the one who listens is darker.
- **People talk, blink and turn their heads.** They come close when it matters and stand back in the place when it does not.
- **The start screen is Piritori through the decades** (owner, 2026-12-28: *"Things changing and getting built. Turning into a cesspool, trying to be made nice again"*). Eight times from 1968 to 2025: the petrol station, the metro works, the new station, the bad years, the renovation, the planted square. Night falls and in the dark the square changes; a tram goes by now and then. The year stands under the name of the game. It runs live in the game: there is no film in it.
- **The game has its logo.** PIRITORI in tall blocks, TO and EDEN beside it.
- With *reduce motion* on, the places and the start screen stand still. Where a phone cannot draw a live place you get the scene as it was.

### Port

- **RULES:** nothing.
- **DATA:** `content/talks-v1.json`: a meeting may name its `stage`.
- **PRESENTATION:** `art/v3/stages/<place>/` has a picture, how near everything in it is, and `stage.json` with the cameras, where people stand and the tram; `web/js/v3/stage.js` draws it (WebGL2, no library). `art/v3/stages/people/<who>/` are people in pieces. `web/js/v3/title.js` is the start screen: `art/v3/story/decades-<year>.webp` and `decades-tram.webp`, which rolls along the points in `RAILS`. How they are made: `web/tools/stage/README.md`.

## v4.123 — 2026-12-26

**The arrival is a film** (owner, 2026-12-26: *"I want this to be at the level of quality where someone who does this for a living would be impressed"*). Twenty-five seconds in five shots, made for this and nothing else: a street in Kallio, the tram, the rain and the people, modelled, lit and filmed. It takes the place of v4.122's pictures. It is **on trial**, not approved final art.

- **The five shots:** Aatami at the tram window as the bar and the pharmacy go by behind the drops; the 3 comes in; he walks off with his bag, and somebody is already standing by the phone box; his foot breaks the sign in the puddle, the sign goes out, and comes back whole; the man in the fur hat, who sees you.
- **It rains in all of it.** The street is wet the way a street is: puddles that hold the sign and the windows, rings where he steps, drops that run on the glass. The people are the game's own drawn bodies with their recorded walk.
- **It has its own sound,** played live and in time with the picture: rain on the roof, the tram, his steps, the sign's hum when it gives up, a few notes. If your sound is off, it is off.
- **The lines run with the film.** Any tap or key skips all of it, as before.
- **Made both ways up,** for a phone held upright and for everything else. With *reduce motion* or *save data* on, or where the film cannot play, you get stills with the same lines.

### Port

- **PRESENTATION:** `art/v3/story/arrival-wide.mp4` and `arrival-tall.mp4` (H.264, silent, 24 frames a second) and six stills; `story.json` names them. The lines and their times are `playArrival` in `web/js/v3/app.js`. The sound is `web/js/v3/arrival-sound.js`; its `CUTS`, `HEELS` and `FLICKER` say when things happen. Godot can play the same film, but not H.264 as it is: it needs an Ogg Theora copy.
- **RULES, DATA:** nothing.

## v4.122 — 2026-12-26

**The arrival is in 3D** (owner, 2026-12-26, of the flat drawing it opened on: *"No more these. Can be done with 3d"*). Begin used to play a street made of rectangles. Now it is seven pictures taken in the game's own 3D places, with a slow camera, the sounds and the lines you know. It is **on trial**, not approved final art. There is no video in it.

- **The arrival:** rain on the tram window; the 3 comes in with its lamps on; Aatami walks off with his bag; the Tokon Ramen sign; the man in the fur hat looks up the street, and then at you. Then it closes on Aatami's own mark on the map, and you are there.
- **It never holds you up.** Any tap or key skips it, from the first moment. It never touches your save. It plays once, for a new campaign.
- **See it again** from the book: *What has happened* → *Watch the arrival again*.
- **Made both ways up,** for a phone held upright and for everything else, under a megabyte each. With *reduce motion* on, the pictures stand still.
- **The other flat drawing is gone too.** Where something happened that had no picture of its own, a moon, blocks and a paper tram stood in. Now you see the nearest of our 3D places.
- **The bag is a bag.** The sports bag in the deal scenes was a capsule with rings. It has canvas, webbing, a zip and two handles now, and it is the bag Aatami arrives with.

### Port

- **PRESENTATION:** `web/js/v3/cinema.js` shows a list of shots (`picture`, `seconds`, `line`, `keep`, `push`, `at`, `sound`). The arrival's list is `playArrival` in `web/js/v3/app.js`; the money and the interest in its second line are read from the campaign. The pictures are in `art/v3/story/` (`story.json`); Godot can show the same ones. `NEAR` in `app.js` says which 3D place stands in for a site without a picture.
- **RULES, DATA:** nothing.

## v4.121 — 2026-12-26

**Every fight place is a place** (owner, 2026-12-25: *"the characters could use an upgrade pass. Maybe environments too"*, *"2d needs to be reference for 3d you make"*). The people became drawings in v4.120; now what they stand in is drawn too. The places are **on trial**, not approved final art.

- **Everything has an ink line round it.** Walls, windows, bikes and bins are outlined like the people. The ground is quieter: worn, with stones only in patches, so people stand out from it.
- **You hide behind what would be there.** It used to be the same green bin and the same low wall everywhere. Now: beer kegs, wooden crates and pallets in the service yard; a cable drum, crates and railway sleepers on the quay; brick blocks and benches in the park; a switch box full of posters, a sack of road sand and red-and-white barriers on the street; a dumped fridge with a television and a stack of firewood in the courtyard. They come from the project's own drawings of these places (`art/v3/scenes/`).
- **Every place has something to know it by.** On the street a kiosk that is open when nothing else is, a phone box, and a tram that has come close. In the yard the repair shop has its shutter up and a car on the lift. On the quay the tug ONNI lies with its lights on and somebody in the wheelhouse, the water comes round the corner behind you, and the power station blinks on the far shore. The bear keeps the park.
- **The things hold up close, in the wet.** The first set was cut too coarse for lamps and puddles (owner, 2026-12-26: *"Please don't make too low poly assets that down grade the style"*, *"They are almost there"*). The things and their places stayed; each one is finished now. Edges are worn, kegs and tyres are round, crates are planks and rubbish sacks are tied and folded. The posters can be read. Old wood stays dull, a wet sack and a car shine, and dirt has run down everything.
- **The 3 is a tram.** It was a two-metre-high box. Now it is the size of one, green and cream, with its lamps on, its number and KALLIO over the glass and people in the windows. One waits on the street, one stands behind the bear in the park.
- **Most of the films are filmed again:** all nine places, the walk home at night and five of the nine doors. The other four still show the places as they were; filming is on hold (owner, 2026-12-26).

**What it costs:** a picture of a fight takes about 7% longer to draw than in v4.120 (measured without a graphics card, both versions side by side). Most of the time still goes to the people and the wet ground, as before. One test gave a move 30 seconds on CI's machines, which draw without a graphics card; the slower ones already needed 27. It gives 60 now, and still fails if a move never ends.

**Changed words:** the fight says *cover* where it said *wall*, because it seldom is one.

### Port

- **RULES:** words only. A shove goes *against something hard*, not *into the wall* (`tactics.js`, `night_fight.gd`; rules revision 4). Where cover stands is as it was.
- **DATA:** `web/crew-run/layouts.js` says what stands where: `COVER` (what cover is made of in each place), `things`, and for the quay `back`, `side` and `floorMore`. Godot's `night-places.json` is made from it, so Godot's quay has the same corner of water and a plain version of the tug.
- **PRESENTATION, not in Godot yet:** `web/crew-run/things.js` (22 things made of the parts in `shapes.js`; every corner carries its paint and its `feel`: how rough, how much like metal, how much weather. They can be written to a `.glb`), `things-material.js` (how that takes the light), `web/crew-run/painted.js` (the workshop, the far shore, the posters), and the ink line and the quiet ground in `web/night3d/grade.js` and `floor.js`. Godot still has the bin and the low wall.

## v4.120 — 2026-12-26

**The people you talk to are the people you fight** (owner, 2026-12-25: *"the characters could use an upgrade pass"*, *"2d needs to be reference for 3d you make"*). The bodies are **on trial**, not approved final art.

- **Eleven of the fight's people are now made from the drawings.** The ink drawing itself is laid on the body: front, back, sides and sleeves, with its lines, its folds and its face. Before, they were painted in several styles, and at a distance they were flat colours.
- **Aatami is himself.** He has a body from the owner's own drawing of him: the green jacket and the striped shirt. Until now a bearded man in a vest stood in for him, in the fights and in the films at the doors.
- **Your crew look like the ones you met.** The young one at the stop, the one on the bench and the one by the door have the same drawing when they talk and when they fight.
- **The other side is five new people,** from the street drawings that already talk in the meetings. Esa sells to you, so he is never one of the strangers.
- **The nine films at the doors are filmed again** with the same people.

*Not in this style yet:* the man in the vest, the one with the headband, and two of the rivals.

### Port

- **RULES, DATA:** nothing.
- **PRESENTATION, not in Godot yet:** `art/v3/cast3d/drawn-*-v01.glb` are ordinary rigged bodies on the same skeleton as the others, so Godot can load them as they are. `art-src/people3d/` is how they are made. Who is played by whom is `web/fight-module/people.js`.

## v4.119 — 2026-12-26

**A meeting is a conversation** (owner, 2026-12-25: *"Still looking for a conversation scene where 2d faces are talking like a jrpg (this was in the design)"*). After the November meetings (`feat/meetings-scene-view`), on today's screens. The faces are **on trial**.

- **You see the place, then the person in it, and then they talk.** One line at a time on cream paper, with the mouth moving, a blink now and then, and a low murmur for a voice. Press NEXT or the picture; press while somebody is speaking and the line is finished at once. SKIP goes to the choices.
- **You answer, and they answer you.** Aatami says your choice in his own words, they say something back, and only then does the game tell you what it came to. All 17 meetings of the chapter and both of the visits that matter have their own lines, 188 in all.
- **On a phone whoever speaks has the picture.** On a wide screen the two stand on either side, and the one who listens steps back into the dark. The map is one small button and the words take a quarter of the screen.
- **Eleven faces, all from the drawings the owner already has** (`art-src/concepts/`), cut so that mouth and eyes move: Esa, Leena, Kello, Jaska, Aatami, the dog's owner, the young one at the stop, the woman in the car, the one by the door, the McCormicks' buyer, and Sean. Toko stays in paper at his counter, and nobody stands in front of him on a phone.
- **Who has no drawing has a name and no face:** Anne, the clerk at the bank, Mei Lan. Sean wears another man's drawing until the painted barman is redrawn in the house ink (owner: *"that needs to be fixed at some point for a unified style"*; [art-src/talk/README.md](art-src/talk/README.md)).

**Fixed:** a choice you cannot take now says why in words. It used to say things like "only if thursday cut". Three choices still said they cost time, and they do not.

### Port

- **RULES:** nothing. The choice is the same button with the same price; the talk is only how it is shown and is never saved.
- **DATA:** `content/talks-v1.json` is new: who is in the talks (`people`) and, for each meeting, its steps and the answer to every choice. A step may have `needs`, in the same words as a choice's `requirements`. Three `forecast` texts changed in `content/era1-slice-v1.json`.
- **PRESENTATION, not in Godot yet:** `web/js/v3/talk.js` (faces) and `web/js/v3/locks.js` (why a choice is closed). `art/v3/talk/talk.json` gives every piece's place on its figure in parts of 0 to 1, so a Godot scene can put the same faces together.

## v4.118 — 2026-12-26

**A clock, and no price in time** (owner, 2026-12-25: *"There can be a clock but choices shouldn't usually have time impact like Move"*, *"minutes on the options look weird"*).

- **Nothing you choose costs minutes.** Walk, buy, sell and ask as much as you like: the day turns when the story does. The top bar shows the day, the sun or the moon, and your money.
- **A choice says what it costs in euros,** at its right edge, or nothing. Asking around is a coffee, €5.
- **Late doors stay open all night.**
- **It does not pay to walk in circles.** Something can happen on the road once in a half-day. In test games the players who trade still reach the €400 (all 20 of 20; the careful one 18), and following the story alone still earns €23.

**Shove him** (web, from [design/BATTLE_OPTIONS.md](design/BATTLE_OPTIONS.md)). Stand next to somebody and shove him two steps. Into a wall it hurts, into another man it hurts them both, and it takes his cover away. The button says which it will be before you press it. In test fights the crew wins 5 to 10 more in a hundred. Rivals do not shove yet.

**Fixed:** in a fight a name is one line, on every phone, however long it is.

### Port

- **RULES:** no time costs, in both builds. `actionsLeft`, `tradeBlocker`, `clockLabel` and their kin are gone from `web/js/v3/state.js` and `road.js`, and from `godot/autoload/game_state.gd` and `scripts/city/road.gd`. `road.firedAt` is the half-day of the last event. Old saves load; what they say about time is ignored. The shove is in Godot's rules and holds to the web's fights (rules revision 3).
- **DATA:** `content/road-events-v1.json` has no `minutes` and no `block_start_minutes`; `content/doors-v1.json` has no `late_closes_at_minutes`.
- **PRESENTATION, not in Godot yet:** the shove's button and movement.

## v4.117 — 2026-12-26

**The trade is a game** (owner, 2026-12-25: *"what about the Dope Warz aspect?"*, and then *"There should be a small stock market type game where you know how much things are costing … as you enter a spot you get tip of someone flooding the area with cheap drug. Sometimes they are laced, etc, but that's the roguelike aspect"*).

- **Buy low, sell high, in every place.** All eleven places buy and sell pilvi, piri and koka at their own price, and the price moves with the day, the news and what you have just sold there. The price on the button is the price you pay.
- **The map is the price board.** Press what you carry and the map shows what it costs and brings where you have been. A price gets old after two half-days: then you know about what it is, then only cheap or dear. Somebody you know rings you with it.
- **Something is going on.** Walk in and there may be a cheap flood, a place that has run dry, somebody who wants five at once, a bag somebody dropped, or a coat with better pockets. People tell you about other places: somebody you know is right, a stranger three times in four, and it says who is talking.
- **Some of it is not what he says it is.** The words give you a reason to doubt it. Asking around first takes one of your three trips and tells you for sure. Sell a bad one and six buyers in ten notice: they do not pay, and you pay them off, walk away with your name spoiled, or fight it out where you stand.
- **It fills the €400.** A line shows how much of the chapter's money is made: a pack's price less what it cost you. Following the story alone still earns next to nothing; test players who trade reach it 92 to 100 times in a hundred, and the one who asks and thinks makes more than twice what the careful one does.
- **Room is money.** You start with room for two packs. A coat and two bags give more, so the first profit has somewhere to go.

**Fixed:** two parts of the game loaded their own copies of the rules and the prices, so one could forget what the other knew. A test now holds every file to one copy.

### Port

- **RULES:** `web/js/v3/trade.js` and `web/js/v3/street.js` are the source, with `market/model.mjs`. The draws are the campaign's own dice (`fnv1a` over the seed, the half-day and the place), so a Godot copy can be held to the same answers.
- **DATA:** `content/street-events-v1.json` and `content/market-news-v1.json` are new; `road-bad-pack` in `content/road-events-v1.json` has `"trigger": "trade"` and never happens by itself. The effect `stock:any:-2` takes whatever is carried.
- **PRESENTATION, not in Godot yet:** all of it. Godot still sells by the old fixed sums.

## v4.116 — 2026-12-26

**One picture** (owner, 2026-12-25: *"layered UI with a animated art should be the view. Map should be big with large info screens of locations. Characters only show up when you enter a location"*, *"Toko Moved Night mode is currently the clarity example"*).

- **The map is the whole screen.** One bar at the top, one sheet over the map, and a round button for the book. Tap a place and its card comes up large, with what is there and the way to it.
- **A place is the whole screen too,** by night, moving, with the people who are in it. You meet nobody on the map.
- **The places are filmed in their own 3D sets.** Nine short loops from where somebody would stand: the bear, the bar door, the kebab window, the harbour under the moon. **The paintings of empty squares seen from above are gone** (owner: *"No need to show the empty squares concept art"*). The painted rooms, seen at eye level, stay: Toko's counter, the bank, the club.
- **The book** holds money, people, gear and jobs on four pages in place of one long list.
- **Cream paper is for what people say.** Everything you press is dark with light words.
- **Smaller things:** a message lies on the picture and not on what you are reading; the sun or the moon stands beside the day; on a phone held sideways the button that takes you there is always in view; two pins close together open the one you meant.

### Port

- **RULES, DATA:** nothing.
- **PRESENTATION, not in Godot yet:** the screens (`web/stage.css`, `web/js/v3/scenery.js`, `web/js/v3/icons.js`) and the loops in `art/v3/places/`.

## v4.115 — 2026-12-25

**Nobody loses a game** (TODO 5). BEGIN and Start over used to throw away the campaign you had, up to ten days of it, without a word.

- **It is kept.** Begin again, and the title screen says BRING BACK DAY 9 · NIGHT. Bring it back, and the one you were playing takes its place on the shelf.
- **The shelf holds one.** If a third campaign would push one off, the game says which day stays and which goes, and NO changes nothing.
- **What you were doing comes first.** With a campaign under way the lit button is RESUME DAY 7 · DAY, not BEGIN.
- **The playtest links** use the same shelf and can no longer push your own campaign off it.

### Port

- **RULES, DATA:** nothing.
- **PRESENTATION, not in Godot yet:** `web/js/v3/shelf.js` and the title's buttons. Godot has no save to lose until TODO 14.

## v4.114 — 2026-12-25

**What he sees on foot** (owner, 2026-12-25, on 3D views of the ride and the walk: *"These can be tested as added visuals, since we don't have reliable 2d"*). **On trial.**

- **On foot at night** the lower part of the map shows the street he is on: lit windows, signs, wet stone, at his own eye height and walking pace. It is the fight's own tram street with the bins taken away, filmed by the game itself.
- **Not every time.** The first walk of a visit is long enough to look about. After that a short way is only the map, and by day it is always only the map.
- **The view from the tram and the metro** is as it was.

### Port

- **RULES, DATA:** nothing.
- **PRESENTATION, not in Godot yet:** which trips have a view (`trip.sees` in `web/js/v3/city-board.js`) and `art/v3/rides/walk-night.mp4`.

## v4.113 — 2026-12-25

**From the map into the place, as one movement** (owner, 2026-12-24: *"Smooth movements from art to map and in map movement."*).

- **Going in,** the camera pushes in on Aatami and the place comes up out of him: round at first, then the picture at the top of the screen, and the words after it.
- **Coming out,** the picture goes back into him while the map pulls out to its usual view.
- **It holds nobody up.** Half a second, and the choices under it can be tapped from the first moment. The ledger, the news and the battle tab are not places, so they simply open. With less motion asked for, there is none of it.

### Port

- **RULES, DATA:** nothing.
- **PRESENTATION, not in Godot yet:** `web/js/v3/passage.js`.

## v4.112 — 2026-12-25

**What he sees from his seat** (owner, 2026-12-25, on 3D views of a tram ride: *"These can be tested as added visuals, since we don't have reliable 2d"*). **On trial.**

- **While he rides, the view from the window lies under the map:** wet streets and lit windows by night, a grey city by day, a tunnel with its lamps on the metro. The map goes on above it.
- **It never holds you up.** The first ride on each line takes nearly three seconds so there is something to see, after that under two. A tap ends it.
- **Nobody is in the picture.** The only 3D Aatami there is, is a stand-in, and his painted face is on the map beside it.
- **Kept small:** three loops, 570 KB together, fetched only when a trip that needs one is planned; none when the phone saves data or less motion is asked for. If one is late, there is simply no view.

**Not in it:** a walk has no view of its own yet. The houses outside are the right size on the right streets, and otherwise invented.

### Port

- **RULES, DATA:** nothing.
- **PRESENTATION, not in Godot yet:** the loops (`art/v3/rides/`, made by `web/tools/build-ride-pictures.cjs` from `art-src/ride/`).

## v4.111 — 2026-12-25

**The map is Toko Move's map** (owner, 2026-12-25: *"We still need the Toko Move map absolutely"*). Its night board, with real streets, water and rails, and Piritori's fifteen places on it.

- **The map is the screen.** On a phone it was a square picture; it takes the height there is now. It opens on the places that matter to you, and ALL KALLIO shows every one.
- **You see the trip.** Press TRAVEL and Aatami goes: on the metro or the tram with its number on, or on foot along real streets with their names. The camera goes with him. It takes two to five seconds, a tap ends it, and with less motion asked for there is none. He is there the moment you press; only the picture takes time.
- **Trouble meets you on the way.** When something happens on a trip, he gets half way and then it speaks. It used to come up before he had moved.
- **Tap a place and the button at the bottom takes you there.** It only ever offered the story's place; any other had to be found further down.
- **It is 2003.** Only the metro and the trams 1, 3B and 6 run, on the rails they have today. Kalasatama is not written on the map, because it was not there.
- **His own face marks where he is,** from the painted Aatami the talks already use.

**Also:** a journey's preview says how each part is gone: 3B, METRO, ON FOOT. The words said he "walks" even on the metro; he "goes".

**Not judged yet:** nobody has used it on a phone. The map does not yet open into the place in one movement.

### Port

- **RULES:** nothing. A journey costs and does what it did.
- **DATA:** `web/data/city-board-v1.json` (`web/tools/build-city-board.mjs`), from the maps in `map/`. `godot/tools/build-map-geometry.mjs` makes Godot's file only, and it is byte for byte the same.
- **PRESENTATION, not in Godot yet:** the board, the trip, trouble half way, the button for a tapped place. Two texts are changed in both.

## v4.110 — 2026-12-25

**A deal gone wrong** (owner, 2026-12-25: *"More like drug deal gone wrong. Card table is fun but not usual in the rain"*).

- **The deals really can go bad now.** Nine choices say they might. Six of them never did, for anybody: every campaign threw the same dice. Now each campaign has its own, and all nine go bad as often as they say.
- **It goes bad where you made it.** You hand over the pack, he counts the notes, and his friends step out from behind the bear. Everybody falls back, round the crates and the benches, and the fight starts, with no cut in between. A pickup opens on the bag, a debt on two people talking. Tap to hurry it.
- **You see who you are dealing with before you choose.** Nine meetings have a moving picture of the people in the place itself, in place of the painted plate. It is the same person you fight if it turns. On trial, and still whenever less motion is asked for.
- **No more card game in the rain.** The players in the Torkkelinmäki courtyard stand up like everybody else.

**Also:** in a getaway the opening was filmed from the wrong side, on the hub since v4.108. The word POLICE no longer breaks into three lines on a phone. The people at a door keep their faces from day to day. A small bright spot with a black ring on the shed wall is gone: light there came out below zero.

**Three rulings written down** (`DESIGN_AUTHORITY.md`): the Toko Move map is Piritori's map; the 3D city may give single pictures; trouble grows out of a deal.

**Not judged yet:** nobody has seen the pictures on a phone. Aatami is still played by a stand-in.

### Port

- **RULES:** the campaign has `dice` (a whole number, thrown once when it begins or when an older save is opened), and the roll reads `"dice|" + contentId|block|label`. With no dice it rolls as before, so every vector holds. In Godot too: `throw_dice` in `game_state.gd`, saved with the game, proved by 15 of the web's rolls.
- **DATA:** an outing carries `turned`, the door's kind when a deal went bad, else null.
- **PRESENTATION, not in Godot yet:** the opening (`night3d/scenes.js` `turned`) and the pictures (`art/v3/doors/`, made by `web/tools/build-door-pictures.cjs`).

## v4.109 — 2026-12-24

**The way out** (owner, 2026-12-24: *"Go ahead, make it live and build the way out"*). In the middle of a fight you can offer them a chance to walk away. The fight plans have asked for it from the start (`FIGHT_BRIEF.md` §5, stand down).

- **A button that is there every round.** Whoever is chosen can make the offer; it costs their action.
- **Nothing is hidden and nothing is rolled.** Press it and it says whether they would, and if not, what is missing. Asking is free, and a refusal cannot happen by surprise.
- **They take it when they have had enough.** Each of theirs on the ground counts one, a tough one two; being fewer than you counts one; hearing the police on the way counts one. Each of yours on the ground takes one away. Three is enough. Once the police are there, nobody bargains.
- **You see it before you read it:** their hands come down, and the button starts to glow.
- **Then it is a scene.** Yours says it, they stand down, whoever is on the ground gets up, and they walk out. Nobody runs.
- **The job is done and pays as done.** In a getaway they let everybody through. What they carried goes with them, so there are no weapons to take: that is the price of not finishing it.

**What it does to the fights** (every door, road and mission fight, 20 dice each, `web/tools/fight-balance.mjs`, the `+offer` columns): a careful player wins 76 of 100 fights instead of 67, a careless one 77 instead of 64, and fights with somebody of yours down fall from 42 to 32 and from 35 to 23. Three was chosen between two (too easy) and four (it does nothing for a getaway).

**Small things on the way:** a health mark no longer lies over the goal at the top. The playtest notes know this ending, and name the version being played (they had said v4.106 since then); a test holds that.

**v4.108 and this one reach players together.** One of v4.108's browser checks ran out of its 30 seconds on the build server; it has time now, and is three checks side by side.

**Also:** `design/MAP_EXCHANGE.md`, what Piritori's walking map and Toko Move's map each have, and what is worth sharing.

### Port

- **RULES:** `wayOut` and the action `offer` (`crew-run/run.js`). In Godot: `way_out()` and `"offer"` in `night_fight.gd`, proved by 12 new fights and by a line in what is shown before every command (`port/vectors/night.json`, rev 2).
- **DATA:** nothing.
- **PRESENTATION, not in Godot yet:** the button, its words, the lowered hands and the scene (`night3d/scenes.js` `offer`).

## v4.108 — 2026-12-24

**The fight is a new picture** (owner, 2026-12-24: *"C19 was meant to be replaced with better 3d, upgrades all around"*). One large step instead of small ones. The rules, the places' layouts and every number are the same: a fight played with the same moves ends the same way.

**What you see**

- **A real lens.** The planning view looks across the ground from about head height and a half, with walls and lit windows above it, instead of straight down on a tray.
- **Night, made of lights.** Lamps throw pools on the ground, a tram's headlamps lie along the street, a boat's cold lamp crosses the quay, the bar's sign colours the paving under it. What no light reaches is dark.
- **Wet ground.** Cobbles, asphalt or slabs, each with its puddles; people, windows and lamps are mirrored in them. It rains through the light.
- **All five places:** courtyard, tram street, quay, workshop yard, bear park.
- **People move like people.** Swings, stabs, punches, falls, running and standing up are recorded human movement (Quaternius, CC0), one small file for all ten bodies (`art/v3/fight3d/moves.json`). They were written by hand before.
- **A blow is a shot of its own:** the camera comes down beside the two of them, whoever stands in the way steps out of the picture, the swing leaves a trail, and whoever goes down falls to open ground.
- **The controls lie over the picture** instead of taking a third of it. Health and guard are marks over heads. They drop when the blow lands, not when it is decided.

**What happens**

- **A fight opens on its moment.** The card players look up, stand, and turn. The choice's own words say it: *"The players stand up."* Nothing new was written.
- **A side that breaks is seen leaving**, through the arch or round the corner, and your own crew walks back out the way it came.
- **The police are lamps that go on**, then blue light across the ground when they are there.
- **When the police end it, everybody runs, and whoever they take is the one left in the blue light:** lying where they fell, or standing there because they helped somebody else away. The answers and what they cost are the same as before.

**How you touch it**

- Squares and people are chosen on the board itself. Where people stand close together, a tap goes to the one it lands nearest. Over a square you can walk to, only a body takes the tap, never a health mark that hangs there.
- For a keyboard or a screen reader the list of squares and rivals is still there; it shows when it is used.

**The old look stays:** VIEW, *Old look*, and *New look* to come back. It also plays any fight whose new bodies will not load.

**It is the fight everybody gets** (owner, 2026-12-24, after the preview: *"Go ahead, make it live"*). The people of v4.105 leave their trial with it.

- **Speed on a real phone is not known yet.** It sharpens or softens itself to keep up; measured here only on a machine without a graphics card.
- **Aatami has no 3D body**, so somebody else's stands in, as in v4.105.
- **Found by the tests on the way:** a sound level with the camera or behind it was placed nowhere at all. It has a side now.
- **The first card no longer stands on the people.** Under them on an upright phone, beside them on a phone held sideways, and everybody is a good deal bigger in a sideways fight.
- **Also found:** on a phone held upright the police's question ran off the left edge of the new controls. It fits now, and a test holds it there.
- **Gates:** the browser fights are played by touching the board (`on-the-board.cjs`), so a square or a person that cannot be reached is a failure.

### Port

- **RULES:** nothing.
- **DATA:** an outing's `opening` is filled from the choice's own words (`openingLine` in `outing.js`).
- **PRESENTATION, not in Godot yet:** all of the above. The planning camera's rules, the lamp lists and the recorded moves are data or small functions made to be carried over (`night3d/`, `layouts.js`, `moves.json`).

## v4.107 — 2026-12-23

**The game says only true things** (owner, 2026-12-23: *"Go ahead with fixing the untrue texts"*; TODO.md item 3). Every sentence on every screen was read against the rule behind it. Where the words were wrong they are plain facts now, and in a few places the rule was made to do what the words had always promised. No new story was written.

**Promises the rules now keep**

- **The €10 hire comes.** "Offer €10 and future work" took no money and nobody ever fought for you. It costs €10, that person is first in line for your next fight, and leaves after it.
- **Toko's bowl names a buyer.** €6 used to name prices nobody pays, sometimes at a place that does not buy. Now he names the best-paying buyer you do not know, and you can sell there from then on.
- **Paying the families settles what you owe.** It changed nothing before.
- **A mission that was fought has a result.** Its card said OPEN for good.
- **A pack from the paper book is a first purchase**, so the scenes that ask for one open.
- **The fence pays the price on the button.** The worn one's button used to sell the good one.
- **Nothing on the road costs money you do not have** (six small prices were never checked). Losing the fight over Kello's cut ends the cut; Kello does not turn up after he has been sold.

**Words that were wrong**

- Ten days, not seven. A walk takes one of the block's three trips. Jaska lives where Jaska lives.
- **About fifty choices** said what might be nice instead of what happens. They say the money, the heat and who thinks more or less of you.
- **The debt** was "due on day 4", and nobody ever came. It says what it does: €5 more every night. (Somebody coming for it is TODO.md item 11.)
- **The €400:** only selling counts, and the panel says what does not.
- **Missions** show what a fight pays, only for missions that can become one, and only while they are open.
- **"CAN GO BAD"** says when it cannot (two fights already today), and what it costs if there are too few of you to stand there.
- **The shipment** says who or what was lost only when somebody or something was.
- **The board's prices** are named as the street's. Yours are beside them.
- **The fight's help page** described another mode. An Act I fight has its own short one now.
- The button after a scene says it ends the block. A message no longer covers the lit button, and taking a job where you already stand says so instead of "travel to".
- Six meetings have their paintings instead of grey shapes, and the map credits OpenStreetMap and HSL.

**Balance did not move:** the bot reaches €400 on day 3 trading hard, day 7 lean and day 5 saving, as before.

- **Gates:** `true-texts.mjs` (new): 296 checks that turn each of these sentences round, so words and rule cannot drift apart again. `toko.mjs` rewritten.
- **Cache:** app v74, state v17, startup v41, ui v41, run v29. The label is v4.107.
- **Owner played: pending.**

### Port

- **RULES, done in Godot the same day.** Vectors in `web-reference.json`:
  - one-job hires, their place in the line-up, and leaving at the chapter's turn;
  - Toko's tips; an offer quoted as a range costs its middle (three of the four buyers paid €0 there);
  - `obligations:settled` and `no-flag:<id>`; the first purchase; the fence by piece;
  - **Toko's wager and the fixer** are rolled as the web rolls them. In Godot both choices did nothing;
  - **the night's bill.** Godot charged no wages at all, and took the interest a block early.
- **PRESENTATION, done:** the same sentences in English, Finnish and Japanese; 17 letters added to the Japanese font.
- **Still open there:** three of the four faults in TODO.md item 15.

## v4.106 — 2026-12-23

**A Night Shift fight can be heard** (owner, 2026-12-23: *"Go ahead with sound and the Godot version"*). In every fight, with the stand-ins as well as with the people on trial. The rules are untouched.

- **What you hear** (`fight-module/fight-sounds.js`): the air a swing moves, the blow itself (bat, fists, knife and bullet are four different sounds), a guard that holds, a bullet on brick with the grit after it, a miss, the gun and the yard answering it, a reload, a body on the paving, footsteps, a coat, a bandage, and sirens two streets away when the police are called and nearer when they come.
- **Each one hangs on the moment it is seen.** A swing is loudest as it arrives; the fall is heard when the body meets the ground, not when it starts to go; a foot is heard once a stride.
- **Made, never recorded** (the house rule since v4.59). A sound is a few lines of numbers, worked out in the browser in a few milliseconds (`synth.js`). No files to fetch.
- **Built for a phone's speaker:** the weight of a blow sits where a phone can play it. The order of loudness is a gate: the gun, then a hit, then a guard, then a swing, and steps under all of it.
- **One switch.** VIEW, Sound: on or off. It is the same one as in Act I's pause menu and it is remembered. The city's rain and far tram go on over a fight.
- **A page nobody is looking at is quiet**, in Act I too. Until now the rain went on playing in a hidden tab.
- **A hurried turn** keeps its blows and shots and lets the footwork go by.
- **The people on trial have their ink line now.** v4.105 said they had one; it was drawn inside the body, where nobody could see it (a sign the wrong way round in `person-look.js`). Found while bringing them to Godot. There is a check for it now.
- **Nobody has listened to it on a phone yet.** It is measured, not heard. If something sounds wrong, say which.
- **Gates:** `fight-sound.mjs` (loudness order, no clipping, no clicks, every sound asked for exists and the other way round) and `fight-sound-browser.cjs` (four rounds with each kind of body: one sound a blow, on the blow; the switch).
- **Cache:** main v65, startup v40, blow v4, body v3, people v2, person-look v2, `sound.js` v2, app v73. The label is v4.106.
- **Owner played: pending.**

### Port

- **RULES:** nothing.
- **PRESENTATION, done in Godot the same day** (the owner asked for it: *"Go ahead with sound and the Godot version"*):
  - **The same sounds** from the same table, played out beforehand by the web's own synth (`godot/tools/build-night-sounds.mjs`). `test_night_sound` measures them as they come out of the mixer.
  - **The people of v4.105 with their close views, on trial there too.** Stand-ins stay the default in both builds until the owner says these are the people. `?people=new` turns them on, *Back to stand-ins* under VIEW turns them off. V on a keyboard or the right stick opens VIEW.
  - Same bodies, same poses (every joint within 0.01 mm of the web's), same cameras, same staging of a blow. A whole fight ends exactly as it does with stand-ins; `test_night_people` plays one with each and compares.
  - `sync-data.mjs` no longer copies the web's packed bodies, which Godot cannot open.
  - **Known in both builds:** in cover their shoes sink up to 10 cm into the paving, and somebody lying down up to 22 cm.
  - **Not in Godot:** the round holes in walls for the pair in a close view. The camera goes round the wall instead.

## v4.105 — 2026-12-23

**Fights with real people in them, on trial** (owner, 2026-12-23: *"Can you overhaul fights with good 3d? … C19 was the latest battle … C19 looks awful"*). The rules, the places and the turn order of Night Shift are untouched. What changed is who you see and how a blow is shown.

**Nothing changes for anybody who does not ask for it.** The ruling of 2 October stands (*"Stand ins should be the only characters used until others are proven to work"*): stand-ins stay the default. `crew-run/?people=new` turns the new people on for that browser, in Act I's fights too; the menu button then says VIEW · TRIAL, and *Back to stand-ins* in it turns them off.

- **Ten bodies** (`art/v3/fight3d/`), built from the `cast3d` masters by `web/tools/build-fight-people.mjs`: metres, feet on the floor, fingers closed round what they hold, no seams of pale ground, 360–930 KB each. The masters are not changed.
  - Who looks like whom follows the **first aptitude**, as in Act I (`people.js`). Nobody shares a body while there is one left, and a crew member keeps theirs whoever they go out with.
  - **Aatami has no 3D body.** The `hired` body only holds his place. An owner question, not a decision.
  - The old lady is not in fights.
- **How they are drawn** (`person-look.js`): two hard steps of warm light, a broken pale edge on the lamp's side, an ink line of one thickness, after the battle pictures. Whoever is hidden shows through as printed dots.
- **How they move** (`body-poses.js`, `body.js`): our own keyframes on one shared 24-joint skeleton, feet planted, hands reaching the thing they hold. No bought clips.
- **How a blow is shown** (`blow.js`, `blow-camera.js`):
  - A swing: face each other, a close view, a step in, contact held for a moment, the shove, the fall.
  - A shot is two pictures: who fires, then who it was fired at. One picture of both was two dots on a phone.
  - The close view swings up to 50° to see past a bin, a wall or a bystander. A sign in front of it is not drawn.
  - The damage is said over the head, never in the panel, which would have resized the picture on the frame it lands.
- **The planning view frames the people**, not the whole car park, and follows them. While a move is being chosen it also holds every tile that can be reached. Oblique and Overhead still show the whole board.
- **Pace: 1×, 1.5× or 2×** in VIEW, remembered. A tap on the board while a turn plays hurries it. FOCUS OFF turns the close views off.
- **Sharp where the device can hold it** (`quality.js`): a phone starts low, steps up while it keeps 30 frames a second, steps down when it does not, and remembers. No shadow maps on a phone. Edges are smoothed by the canvas itself.
- **If one body cannot be loaded, stand-ins play that fight.** Reduced motion: no shake, no held beat, cuts instead of moves.
- **Reviewed before release, seven faults fixed.** The worst: when a swing felled somebody, the attacker turned to the next person standing and hit the air. `fight-blow.mjs` now plays every weapon, hit and fall and checks who is being faced.
- **Gates:** `fight-people.mjs` (the switch, the casting, sharpness, 960 poses, the files against their masters and the register, one token a module) and `fight-people-browser.cjs` (off unless asked; a missing body; a round by hand on a phone; graphics lost and back; the park with reduced motion).
- **Not there yet:** sound, bodies in Finnish winter coats, a face for Aatami, and the Godot side.
- **Cache:** main v63, startup v38, ui v40, locations v12, portraits v3, park v13, development-look v7, framing v4, render-profile v4, actors, assets and presentation up by one; app v72. The label is v4.105.
- **Owner played: pending.** The question for the phone: *are these the people?*

### Port

- **RULES:** nothing.
- **PRESENTATION:** not to be ported yet. When the owner says yes, the default moves in both builds together; the poses are plain numbers so they can cross as data.

## v4.104 · Godot catches up, part 1 — 2026-12-23

**Night Shift is playable in the Godot build, with a controller** (owner, 2026-12-23: *"can you start godot version here too?"*, which ends the pause of 26 October). The web game has not changed in this entry; its label stays v4.104.

- **Two faults that were already there, both fixed:**
  - **Every Godot fight since 6 September showed no battlefield.** The board was laid out at zero height, so there were buttons and an empty screen. No test looked; one does now.
  - **A controller's A and B did nothing** in the whole Godot build. Godot's own "accept" and "cancel" are keyboard keys unless the project says otherwise.
- **The fight:** door, road and mission fights open Night Shift, as they do on the web. The old formation board is only the training fight.
  - **The rules are the web's, proved and not just copied.** `port/night-vectors.mjs` records 61 whole fights from the web (979 commands, refused ones included); Godot replays them and must have the same board after every command.
  - **The people:** the web's stand-in figures, 117 poses within half a millimetre.
  - **The places:** courtyard, yard, tram street and quay are built from the web's own `layouts.js`, so a wall that moves there moves here. **The park is not built yet:** a fight in Karhupuisto is staged in the courtyard.
  - **One cursor is the whole preview.** Point at a place or a person and the screen says what the main button would do, the odds, and who plans to hit you there. Nothing is committed until the button.
  - **Controller** (Xbox and PlayStation pictures on the buttons), **keys, mouse and finger** all do everything. English, Finnish and Japanese.
  - **The fight has the whole screen.** Held upright, held sideways, or on a TV. The first build of today could not start a fight on a phone: the opening question was a 96-pixel strip with its button below the screen. The test ran the fight on its own; it now also opens it inside the game, at four screen sizes.
  - **What a fight does to the campaign:** hurt, carried, arrested and missing people, what is picked up, and what the place remembers.
- **Rules Godot was missing:**
  - **Aatami fights all of chapter 1** (answer 26). Godot still sent him home at three hired.
  - **A trip or a trade takes 30% of a block** (v4.98). Three fit; the dots beside the clock show what is left.
  - **Selling at the market now counts towards the €400.** In Godot it never did: only the fence counted, so trading could not reach the goal.
- **Not there yet:** the park, wounds that last after a fight, the job strip, the shot camera, the playtest notes, and rivals' and places' names in Finnish or Japanese.
- **Gates:** `test_night`, `test_night_actor`, `test_night_ui` (106 checks, two whole fights on a pad, all 27 door fights set up as the web sets them up). `web-reference --check` no longer has an exception for Aatami.
- **Owner played: pending.** The hub's Godot card still opens the August build; this one is on the repository's own page.

### Port

- **DATA:** `godot/data/night-places.json` and `godot/data/night/`, made by `godot/tools/build-night-places.mjs`.
- **RULES:** `night` rev 1 (new).
- **PRESENTATION:** Night Shift's dock, tags and panels are Godot's own. A change to the web's `ui.js` does not cross.

## v4.104 — 2026-11-09

**Playtest notes now cover the fights** (owner, 2026-11-09: *"Continue"*). v4.103's notes went blind at the door of every fight: Night Shift is its own page, so the core of the game showed up only as a gap between leaving Kallio and coming back.

- **Night Shift writes into the same play log** (`web/crew-run/fight-log.js`), on the same device, and only for a campaign outing (one Act I sent). The standalone Night Shift cabinet is a test bench, not a playthrough, and writes nothing.
  - It works from the outside: it reads the snapshots the fight already publishes (`crewRun`, `fightModule`), the turn line, and the taps. Nothing in the fight's own files changed; `startup.js` loads it, and if it cannot load, nothing else notices.
  - **Screens:** the brief, each round once it is the player's turn (so a round's first tap is a measured wait, not the enemy's moves), the police question, and the result.
  - **Taps**, named by the control and never by a person: `fight:brace`, `fight:help` (not "Help Aatami"), `fight:end`, `fight:police-back-off`… One tap is one entry, though the fight's buttons answer three events.
  - **Fight verbs reach "Offered, never used":** Brace, the bandage, Reload, helping a fallen friend up, the field kit, Sprint, Extract, Withdraw, the fight camera.
  - **One fight entry per outing** once its receipt is written: how it ended (won, the police, withdrew, lost) and after how many rounds. A reload of the result page does not count it twice.
- **The notes gain a line:** *"Fights: 3 (2 won, 1 ended by the police), 4.3 rounds on average."*
- **A session is a sitting now, not a page load.** Every fight is two page loads, so v4.103 would have said "7 sessions" about one evening. A sitting starts with the first event and after each gap over five minutes. A page loading or a hidden tab is not play time.
- **Two pages share one log, so each reads it again before writing** when it comes back into view (`reload`). A page restored by Back from the browser's memory still held the log as it was left, and its next write would have dropped the fight.
- **Gates:**
  - `playlog.mjs`: a fight driven through the watcher with fake snapshots (the brief, a resolving round that is not yet the player's, two rounds, the result, a second watcher on a reload, the cabinet that writes nothing), and sittings across page loads.
  - `outing-browser.cjs`: after each real door fight (phone and desktop win, phone police), the notes say *Fights: 1* and how it ended, a round's first tap is among the slowest moments, and every tap is named by its control, once.
  - `playtest-browser.cjs`: a reload a moment later is the same sitting.
- **Cache:** playlog v2, app v71, startup v36, fight-log v2 (new, and bumped once by the cascade as its import moved). The label is v4.104.
- **How to playtest:** unchanged. Play on the Pixel; pause → PLAYTEST NOTES → SEND or COPY. Fights are in it now.
- **Owner played: pending.** Godot paused.

## v4.103 — 2026-11-09

**Playtest notes: what a real playthrough did, kept on the device** (owner, 2026-11-09: *"Go ahead"*, on reading a real playthrough before choosing the next UX step). Every UX number this game has came from a bot, and a bot never hesitates, never misses a button and never closes the tab.

- **The play log** (`web/js/v3/playlog.js`) records on this device only:
  - each screen as it appears;
  - each tap and each nav-bar move;
  - each message the game shows;
  - the controls on screen in each block;
  - the tab hidden and shown, and any error.
- **The summary** is pure and reads four things a bot cannot:
  - **where the player hesitated:** time on a screen before the first tap, the five longest with where they were;
  - **what was offered and never used:** Toko's bowl, a route, the fence, a visit…, kept apart from what never came up at all;
  - **what the game said most**, refusals included;
  - **where they stopped.**
- **Pause menu → PLAYTEST NOTES** shows it as plain text, with three buttons:
  - **SEND** goes through the arcade's own feedback, as kind `playtest`, kept on the device first as every arcade note is;
  - **COPY** puts it on the clipboard to paste anywhere, or selects it if the clipboard is refused;
  - **CLEAR** starts a fresh log.
- **Nothing leaves the browser unless SEND is pressed.**
- **Not covered yet:** a fight in Night Shift is another page. Its time shows as the gap between leaving Kallio and coming back.
- **Also in this release:** v4.102 (three rough edges: Toko's line, a family's demand on a busy night, a renamed road event). It was not shipped to the hub on its own.
- **Gates:**
  - `playlog.mjs` (bare node): a log made by hand, as a phone would make it. It found that a new session on the same screen did not measure its first wait; fixed.
  - `playtest-browser.cjs` (10): play a little, read the notes, SEND (the arcade's feedback stubbed at its own URL), COPY, reload (a second session), CLEAR.
  - Both are in `gates.yml`.
  - `m1-inspection` and `m2-journey` promise that looking changes nothing a save keeps. They compared every key in the browser's storage, and the play log is a key that changes on every tap by design. They now compare everything but the play log (72 and 47 again).
- **Cache:** pause v6, playlog v1, app v70. The label is v4.103 (now `APP_VERSION` in app.js, which the pause menu and every note read).
- **How to playtest:** play on the Pixel as you would. Then pause → PLAYTEST NOTES → SEND, or COPY and paste it into our chat.
- **Owner played: pending.** Godot paused.

## v4.102 — 2026-11-09

**Three rough edges a player could hit** (owner, 2026-11-09: *"Go ahead"*, on the plan to fix what a player can see and then read a real playthrough). Each was found by the state-machine audit (`design/STATE_MACHINES.md`). Each now has a test that fails on v4.101.

- **Toko's line goes with its own block** (M24).
  - What he said over a bowl lived in a page variable, never reset. After one empty bowl he said *"Nothing new tonight. Eat."* on every later visit, in any block, until the next bowl, and a reload forgot whatever he had just told you.
  - It is now the save's, per block (`toko.js` `tokoSaid`).
- **A family's demand is no longer lost on a busy night** (M4, part).
  - A night has one road-event slot. When Kello's cut was found out the same night, it took the slot, but the family's restitution demand was booked as made all the same. It never came while the family stayed Insulted, and a due retaliation dropped back to a warning.
  - Now the demand or retaliation waits for the next free night (`standing.js` `settleStanding`, `slotFree`).
- **A road event the content no longer has cannot lock the road** (M10).
  - A save waiting on an event that was renamed or cut held the road screen for good, because nothing can answer it. It is dropped as the save loads; if the events fail to load, nothing is dropped (`road.js` `settleRoad`).
- **Gates:** `toko.mjs` (31), `standing.mjs` (79), `road.mjs` (365). The chapter bot reads the same on every policy.
- **Cache:** standing v2, toko v12, road v13, doors v11, app v69. The label is v4.102.
- **Owner played: pending.** Godot paused.

## v4.101 — 2026-11-09

**Crew status is one explicit state machine** (M3, `design/STATE_MACHINES.md`; owner, 2026-11-09: *"Go ahead"*).

A person's standing (on the roster, missing, arrested, retired) and how hurt they are (wounded, critical) were one `status` string, a `critical` flag and three lists. Three writers kept them three different ways: the board's consequences, Night Shift's receipt and the effects. They disagreed, and the chapter's ending reads them.

- **The table** (`state.js` `CREW`): `available`, `wounded`, `critical`, `missing`, `arrested`, `retired`, `dead`, and 17 allowed moves.
  - `crewState` reads the stored fields as one state; the lists win, so `missing` means arrested only on the arrested list.
  - `moveCrew` is the one way to move it and writes every field it touches. `battleCrew` is the board's fight consequences.
  - The storage is unchanged, so every save loads.
- **Fixed:**
  - **A critical person hurt again read "wounded"** (on the board). The card said WOUNDED while the ending counted them dead. They stay critical, as Night Shift already had it.
  - **An arrested person stayed critical** (on the board), so the ending counted them among the dead. An arrest clears it, as Night Shift's receipt already did.
  - **Arrested and retired at once.** Someone the police took in what would have been their last fight was also retired. Bail then brought back a person still counted as retired, who never aged again. Now the arrested neither age for that fight nor retire.
  - **Retirement waits while someone is critical or missing.** The fight counts, and they retire after their next one, so a critical wound stays treatable and the missing stay findable. Before, someone could retire while critical, missing or arrested.
- **Old saves:** a save holding any of these mixed states is put back on a row of the table as it loads.
- **Godot:** this parts from Godot's `age_crew` on purpose. Godot is paused, and the port takes it when it resumes.
- **Gate:** `machines.mjs` adds crew status: each fault above as a case, the table checked against the doc, refusals that change nothing, and an old save repaired. It fails on v4.100.
- **Unchanged:** the chapter bot's ten days read the same on every policy.
- **Cache:** state v16 and everything that imports it, app v68, campaign-adapter v18. The label is v4.101.
- **Owner played: pending.** Godot paused.

## v4.100 — 2026-11-09

**The app's state machines, found and two of them made explicit.** Owner, 2026-11-09: *"Find all of the implicit state machines in my app. Make the best decision that will elevate all three: the user experience (UX), developer experience (DX), and agent experience (AX) always, without breaking anything."*

Three read-only audits (the city, Night Shift and the outing, the fight engine) found 30. `design/STATE_MACHINES.md` is the map: every machine, where it lives, what can go wrong, and a ranked queue. **The decision is to convert one machine at a time, starting where a bug costs the player their campaign.** A rewrite would break things, and it would collide with Codex's open PR #132 in `app.js`, the fight module and Night Shift's UI. The fight engine's police and outcome logic (M5 to M7) wait for that PR, because changing them moves balance.

- **One primitive, `web/js/v3/machine.js`.** `machine(name, table)` declares the states and moves (a table naming an undeclared state fails when it loads). `step()` answers with a reason and never mutates. `describe()` prints the moves. Every explicit machine is found with `grep machine(`.
- **M1, the outing, across both apps** (`outing.js` `OUTING`, `moveOuting`). The moves are open → settled → paid, or open → fought on the board, and nothing else. All five writers in Act I and Night Shift now go through it.
  - **Fixed: a fight paid twice.** Begin it in Night Shift, press Back, fight it on the board, press Forward. Night Shift resumed its saved fight without asking the campaign, and its receipt hurt and aged the crew a second time.
  - Now Night Shift resumes a fight only while the campaign still has it open; "No fight here. That fight is already settled."
  - A receipt lands only on its own open outing.
  - When Back or Forward restores the city page from memory, it reads the save again instead of writing its old copy over Night Shift's.
- **M2, the city's screen** (`screens.js`). The screens are declared, and the rules that hold whatever screen was asked for move out of `render()` into `settleScreen`. The nav bar goes through `enterScreen`.
  - **Fixed: travel locked for good.** Leaving a visit by the nav bar kept it open, and every journey was refused for the rest of the campaign. A save already locked is repaired when it loads.
  - **Fixed: a blank map after a road fight.** The screen stayed on the road with nothing on it.
  - **Guarded:** a finished fight's result stays until it is finished. The audit reported that leaving it turned a block twice. A player could not reach that: the nav bar is hidden over a fight. But the rule lived only in a stylesheet, and now it lives in the state too.
- **Gates:**
  - `c19-outing.mjs` plays the double payment end to end and fails on v4.99 at each guard separately.
  - New `machines.mjs` (bare node) holds the primitive and the screen rules, and fails if a table and the doc disagree.
  - New `screens-browser.cjs` (11) taps through the visit, the repaired save, the fight screen and a restored page, and fails on v4.99 at the visit.
  - Both are added to `gates.yml`.
- **Behaviour otherwise unchanged:** the storage shape is the same, so old saves load; only illegal moves are refused.
- **Cache:** outing v8, app v67, run v27, campaign-adapter v17, screens v2, machine v1, and what imports them. The label is v4.100.
- **Owner played: pending.** Godot paused.

## v4.99 — 2026-11-07

**A route holds its count for the block (ROADMAP G4 step 2).** The chapter bot (`web/tools/chapter-bot.mjs`, `design/G4_CHAPTER_BOT.md`) found a hole in v4.98's time rule. A pack sent down a route costs Aatami no time, and the route's capacity is what ordinary traffic leaves free. But re-pinning a route emptied its count. So one Piritori visit could buy, send, re-pin and repeat: €3,400 counted toward the €400 inside one block, using 30% of it. v4.98's notes said a route "has its own capacity per block"; until now that was not true.

- **The rule** (`state.js`):
  - The hidden loads sent down a route are counted for the block.
  - Re-pinning, or pinning another path, keeps the count.
  - When the block turns, the route frees and its ordinary traffic is rolled for the new block.
  - So a route carries 1 to 3 packs a block. A save from before v4.99 starts its next send with the route free.
- **What the bot measured** (on v4.99; the note has the table):
  - Every one of the 20 blocks plays on every policy, and none was forced into a fight.
  - The story alone counts €0 toward the €400.
  - A trader who uses routes meets the goal on day 3.
  - For a trader, the shipment is decided by the crew, not the money.
  - The €400's size is the owner's question (ROADMAP §8 item 7).
- **Gate:** `v3-state.mjs` re-pins ten times in one block and sends only what is free, keeps the count across a new path, frees the route when the block turns, and reads an old save. It fails on v4.98's rules (20 packs sent where 2 were free).
- **Cache:** state v15 and everything that imports it, app v66. The label is v4.99.
- **Owner played: pending.** Godot paused.

## v4.98 — 2026-11-07

**A trip or a trade takes time (D002, ROADMAP G4 step 1).** Owner, 2026-10-26: *"30%."* Read as: a trip, or a visit to a seller however much changes hands, uses 30% of a block, so three fit. It was answered and never built. So far travel and trading cost no time, so three buy-walk-sell loops cleared the shipment's €400 inside one block (ROADMAP §8 item 7).

- **The rule** (`state.js` `TIME`):
  - **Trips always go.** Each arrival uses 30% of the block. A block's scene may be at the far end, and refusing a walk could strand Aatami away from the story.
  - **A visit to a seller uses 30%:** every trade at one place between two trips, however much changes hands. That covers the market, the fence and the street seller on Piritori.
  - **Once three are used, trading waits** until the block turns on its scene, a door or nightfall. The refusal says so and changes nothing.
  - **Not charged:**
    - a pack sent down a route, which has its own capacity per block;
    - Toko's counter, which keeps its own rule (one bowl a block, and buying from him earns nothing);
    - road events, which keep their own minutes on top.
- **On screen:** the block label in the header ends in three pips, the trips or trades left ("DAY 3 · NIGHT · ●●○"). The label's spoken text says it in words.
- **What it does to the €400:** trading alone, the goal now takes three blocks (one buy-walk-sell-walk loop a block, two packs each), not one. A real chapter spends some of those blocks walking to the story.
- **One reading to check:** *"three fit, the fourth turns it"* is built as "the fourth waits for the block to turn", not "the fourth ends the block and skips its scene". Skipping would let a trade loop cost the story a scene.
- **Gates:**
  - `v3-state.mjs`: each step of the rule, a refused trade changing nothing, the reset at the next block, the route send not charged, and that the €400 takes at least three blocks.
  - `m1-inspection` (72) changes one rule. Since M2, its contract said a journey changes nothing but presence; now it also spends exactly 30% of the block, and nothing else.
  - The other browser suites that walk and trade pass unchanged: header fit 62, journeys 47, next step 57, road 42, opening 56.
- **Cache:** state v14 and everything that imports it, journey v3, app v65. The label is v4.98.
- **Owner played: pending.** Godot paused.

## v4.97 — 2026-11-07

**The chapter's goal tells the truth.** The chapter panel told the player *"Earned by fencing loot at Piritori; market sales and mission payouts do not count."* The code has always counted market sales and packs sent down a route, and `v3-state.mjs` asserts it ("chapter income must include the main market loop, not only fenced weapons"). In a game that promises full information, the panel was stating the opposite of the rule.

- **The panel now says:** *"Earned by selling: packs at the market or down a route, and loot at the fence on Piritori. Mission payouts do not count."*
- **The comment beside the fence** described Godot's build (which counts only the fence) as if it were this one. It now names the three ways that count.
- **A correction to v4.93 and to the v4.95 receipt.** Both said fence money was the only money the goal counts, and that the shipment had been out of reach since v4.74. Neither is true. Codex's review (draft PR #124) found the mismatch. The ROADMAP's finale question no longer rests on it.
- **Gate:** `v3-state.mjs` now also holds the panel's wording to the rule it checks, so the two cannot drift apart again.
- **Cache:** state v13 and everything that imports it, app v64. The label is v4.97.
- **Owner played: pending.** Godot paused.

## v4.96 — 2026-11-06

**The UI diet, step 2: the brief and the fight (ROADMAP milestone 4).** Owner, 2026-10-26: *"Analyze current UI and elements like character names in general. These aren't needed, so we need to optimize."* `design/UI_DIET.md` set the order: the meeting (v4.85), then the brief and the fight. This is the second step, in Act I's fights only. Night Shift's own rescue nights and the arena lab keep their screens.

- **The brief** keeps the job, the odds, the way out, the police and Fight.
  - Cut: the date and place header, the story paragraph, and "Saved on this browser".
  - The six names become one line: **Sides 3 vs 3**. In a getaway the carrier is still named, because who carries it decides where everyone stands.
- **The fight:**
  - Cut: the "Night Shift" title, the second "3 standing", the grid codes ("A1–F1", "help Reijo at D6"), the selected fighter's name and face, and the "1 action" / "1 move" labels. A spent action still says USED.
  - **The rivals' plans are on the board, not in a list of names.** The board already drew who aims at whom. Now each fighter a plan will hit carries a red badge on their own tag: the odds and the damage of one swing ("70% −2"), or how many and how much ("2× −4"), and MAY FALL when it could put them down. The written list ("R1 → Reijo · 70% · 2 HP / 2 guard") is gone.
  - The selected fighter's line keeps the risk where they stand, and after a previewed move, without the name: "Up to 2 HP / 2 guard at risk after this move".
- **The picture:** `design/UI_DIET_FIGHT.jpg`, the brief and the fight on a phone, before and after.
- **Gates:** `outing-browser` checks the brief has no names, date, place or story; the fight has no name, face, action cost, grid code or written plans; and every threatened fighter's tag carries the odds. The other suites are unchanged.
- **Also measured, not shipped (G1 row 5):** Ready, where a braced fighter hits back when a telegraphed swing lands, and harder blows (rivals +2 and +3). Neither moved careful play past +6 points; ROADMAP §5 says why.
- **Cache:** ui v34, style v9, startup v30, fight main v56, readability v5, tactical-ui v15, app v63. The label is v4.96.
- **Owner played: pending.** Godot paused.

## v4.95 — 2026-11-01

**The yard is not the edge of the city (visuals, ROADMAP milestone 3).** The open item from v4.91 was "the yard is dark from the front". Measured first: the yard's board is as bright as the courtyard's (27.4 against 28.3 in the middle of the frame from the front). What reads as dark is outside it. Past the new yard wall, on the left and in front of the gate, there was nothing but unlit ground, where the courtyard has buildings on every side.

- **Across a lane on the left,** the next block faces the yard: six bays, with the building behind them and a wall lamp lighting the lane. From the yard's opening camera, the left of the frame is lit windows where it was black.
- **Cost:** 66k triangles (a façade bay is 10,966, counted from the kit) and three draw calls (152 to 155; the bays are instanced). The yard's buildings go from about 125k to about 191k (counted the same way), below the courtyard (~209k) and the street (~232k).
- **Tried and cut:** a row across the street in front of the gate. From the usual camera the cutaway lifts it, and its plinths fall below the frame, so it bought one corner of the reversed view for another 55k triangles.
- **Still dark:** the ground in front of the gate, from the usual camera. It is the near edge of the frame, and the courtyard and the street have the same edge.
- **The picture:** `design/YARD_LANE.jpg`, before and after at the same camera angles.
- **Gates:**
  - `level-layout`: 1797 checks (was 1693). The row is continuous, stands on its own, and is off the board, out of the props and out of the yard.
  - `night-places-browser`: a lifted wall leaves its plinth, in every place at every camera preset.
- **Cache:** layouts v7, locations v11, ui v33, startup v29, fight main v55, app v62. The label is v4.95.
- **Owner played: pending.** Godot paused.

## v4.94 — 2026-11-01

**A place at its hottest is a round from the police (combat, ROADMAP G1 row 9).** Owner: *"Continue"*, on the pitch to make fights longer and reward careful play. Measured first: no existing number does that without breaking another row, so this version moves the one row that has a clean lever and leaves the others to a design change.

- **The rule:** a fight's pressure starts where Act I's place already is (0, 1 or 2). **A place at 3, its hottest, now starts the fight at 5 of 6** (`RULES.heatStart`), not 3. The police are one step away: standing still for a round brings them, and the brief says so ("Here it starts at 5").
- **Measured,** `web/tools/fight-balance.mjs`, Act I's 15 fights × 12 seeds:
  - the police come in **53%** of fights at a heat-3 place (was 32%; target over 50%);
  - rows 1–8 are **identical**, because they are measured at heat 0 and 2, which do not move;
  - starting a hot place at 4 instead moved the police to 35%, so 5 it is;
  - the table `[0, 1, 2, 3]` reproduces the old numbers exactly, which is the control.
- **Tried and not shipped:**

  | Lever | Rounds | Careless wins | Careful vs careless | Police, heat 3 |
  |---|---|---|---|---|
  | today | 2.8 | 75% | +5 | 32% |
  | they break at 3/4 | 3.5 | 54% | **−7** | 73% |
  | rivals +1 HP | 2.8 | 75% | +5 | 32% |
  | rivals +2 HP | 2.9 | 66% | 0 | 30% |
  | rivals +2 HP, blows −1 | 3.0 | 74% | +1 | 30% |

  - +1 HP changes nothing: a rival needs two hits at 4 HP and still two at 5.
  - Longer fights hurt careful play more than careless play: careful play spends rounds, and rounds bring the police.
  - So row 5 (careful play paying) needs something a careful player can do that a careless one cannot. A number will not do it.
- **Gates:**
  - `c19-outing`: heat 0–2 start where they are, and heat 3 starts at 5, one step from the police.
  - `outing-browser`'s police scenario is the hot place. It now starts at 5, and two rounds of standing there bring the police with the muscle down, so the two-answer question still shows. The route was found in bare node on the browser's own outing id.
- **Cache:** Night Shift run v23, ui v32, startup v28, fight main v54, app v61. The label is v4.94.
- **Owner played: pending.** Godot paused.

## v4.93 — 2026-11-01

**A won fight takes the fallen's weapons (story, ROADMAP G2).** Owner: *"Continue"*, on the pitch that put this first. Since fights moved to Night Shift (v4.74), a fight paid its stakes and nothing else. The old board's rule (COMBAT.md §8) is back: gear is carried by a person, so it comes off a rival who went down.

- **What you take:** the weapon of every rival you put down, in a fight you win.
  - Whoever broke and ran keeps theirs, and a phone is not a weapon.
  - Pulling out, the police or losing takes nothing.
  - At the fence: the courtyard's three carry a tire iron (€18), a phone and a baton (€15); the park's two a pipe and a baton (€25 together); the boiler hall's a lifted handgun and a chain (€100) and a phone. A fight job won by making them break always puts the tough one down.
- **Where it goes:** into the stash. The fence on Piritori buys it, and the strip after the fight says so ("Took a tire iron off them. The fence on Piritori buys.").
- **Why it matters:** the chapter's goal is €400 earned by selling, by day 10, or the boat sails without you. A won fight now adds €25–100 of it.
  - **Corrected in v4.97.** This entry first said fence money was the only money the goal counts, and so that the shipment had been out of reach since v4.74. That was wrong. Market sales and packs sent down a route count too, and `v3-state.mjs` has asserted it all along. The claim came from a stale comment and from the chapter panel, which told the player the same wrong rule. Codex's review (draft PR #124) found it.
  - Whether €400 is the right gate is part of the finale question (ROADMAP §10).
- **How:** each rival on an outing keeps their own Act I weapon (`carries`) beside Night Shift's stand-in; Night Shift's receipt names who went down (`down`); Act I takes their weapons with the board's own `takeLoot` (`outingSpoils` in `outing.js`).
  - An outing opened before v4.93 has nothing to take.
- **Not done:** losing your own kit when someone goes down. Your crew's weapons are their own and not in the stash, so the board's version of that rule never removed anything either.
- **Gates:**
  - `c19-outing`: a win takes the tough one's tire iron but not the phone or the runner's baton; a withdrawal, a loss and an old outing take nothing.
  - `outing-browser`: after a win the tire iron is in the stash and on the strip; after the police, nothing.
- **Cache:** outing v7, Night Shift run v22, campaign-adapter v13, app v60, and everything that imports them. The label is v4.93.
- **Owner played: pending.** Godot paused.

## v4.92 — 2026-10-31

**A way home (story, ROADMAP G2).** Until now, anyone left on the ground was missing for good, and anyone the police took was gone from the roster for good. Every Withdraw and every *Back off* cost a person permanently, and nothing in Act I could bring them back.

- **Two new favour doors:**
  - **"Still Out There"** (Törkkelinmäki backyards), while someone is missing. Go and get them, and they come home hurt. Or get them and leave the woman who hid them €15, which the stairwell remembers. Or not tonight.
  - **"Bail Money"** (Piritori), while someone is arrested. Pay €120 in cash, the money meant for getting out to Pasila. Or ask Jaska to vouch for them, which costs him two. Or leave them inside.
- **Always there while someone is lost:**
  - both doors are *urgent*, so they are on every door board while someone is lost;
  - they come **on top of** the day's two or three doors, never instead of them;
  - they are *repeatable*, so the next one lost gets the door again.
- **Each brings back the first one lost** and leaves a memory: `memory:found:<id>` or `memory:bailed:<id>`.
- **Rules:** two counts (`missing-crew`, `arrested-crew`) and two effects (`rescue:missing`, `bail:arrested`) in `state.js`; an urgent pick in `doors.js`.
- **Gates:**
  - `doors`: 745 checks. Over 40 seeds × the three door blocks:
    - with nobody lost, neither door ever shows;
    - with someone lost, the way home is on every board, beside the fight door and two other doors;
    - with one missing and one arrested, both ways home show.
  - Without the urgent pick the rescue showed on 20 of 120 boards, so the check can fail.
  - The Godot web reference still reads 90 door boards, because it is computed with nobody lost.
- **The paused Godot build learns the two words and nothing else.** Its playthrough fails on any door effect it cannot apply, and the first push of v4.92 went red there (gates run 1109, deploy run 234).
  - `bail:arrested` works there: Godot already keeps the people the police took.
  - Godot keeps nobody missing, so `missing-crew` reads 0 and the rescue door never opens there.
  - Three new playthrough checks: no bail door before an arrest, one after, and bail puts them back on the roster.
- **Owner played: pending.** Godot paused.

## v4.91 — 2026-10-31

**Every place keeps its edges (the visuals pass, ROADMAP milestone 3).** Owner: *"Yes, visuals pass and story elements."* Rendered from all eight camera angles first: from half of them the yard, the tram street and the quay stood on a black void, because the cutaway lifts the near walls whole and nothing stood behind them.

- **Plinths** (V1 of the 2026-10-30 pitch). A lifted wall now leaves its footprint: the wall and the building behind it, cut to a 0.9 m plinth in the building's plaster with a dark cut on top. Seen from behind, a place keeps its outline, like a cut-open model.
  - It is one instanced box for every plinth in a place, switched by the same cutaway that lifts the walls, so it costs two draws.
- **The yard and the quay get a brick yard wall** (the kit's `low_wall`, two courses, 1.5 m) on their open land sides. The front wall has a **gate over the way out**, so the exit row is the yard gate.
  - A wall that low never needs lifting (`low`), so the cutaway leaves it standing.
- **The tram street has two sides.** Across the tracks a row of six bays faces the board, with its building behind it. From the usual camera it faces away and shows only its plinth; turned round, the view no longer ends in black.
  - It adds about 66k triangles, which keeps the street (~232k) near the courtyard (~209k).
- **The picture:** `design/PLACES_PASS.jpg`, before and after at the same six camera angles.
- **Not changed:** the park, which already read well from every side; how dark the yard is from the front; and the courtyard.
- **Gates:**
  - `level-layout`: 1693 checks, was 1144. Every new wall is continuous, stands on its own, is off the board, out of the props and out of the water.
  - `night-places-browser`: a lifted wall leaves its plinth, in every place at every camera preset.
- **Owner played: pending.** Godot paused.

## v4.90 — 2026-10-31

**Blows can miss.** Owner, asked whether a fight should have chance in it: *"Blows can miss, of course."*

- **In an Act I fight, a bat or a knife lands 70%** (`RULES.accuracy`). The handgun keeps its 90%, and the lab its own numbers.
  - The table rides on the battle (`b.accuracy`), and `forecast()` reads it. The number the board quotes ("R1 → Lan · 70%") is the number rolled.
- **Each outing's dice are its own,** seeded from its id. A reload replays the same rolls, and no two outings roll the same fight. Until now every fight started from the same dice.
- **Before and after**, Act I's 15 fights × 12 seeds (rows 1–7 at heat 0 and 2):

| # | Measure | v4.89 | v4.90 | Target |
|---|---|---|---|---|
| 1 | Fight jobs, careless: won | 100% | **75%** ✓ | 60–75% |
| 2 | … rounds | 2.4 | 2.8 | 4–6 |
| 3 | … crew HP lost | 2.9 | **3.8** ✓ | 2–4 |
| 4 | … someone goes down | 27% | 37% | 20–30% |
| 5 | Careful over careless | +0 pts | +5 pts | +15 pts |
| 6 | Getaways, straight out | 88% | 76% | under 50% |
| 7 | Getaways, escort | 100% | **100%** ✓ | 70%+ |
| 8 | Police arrive, heat 0 | 0% | **9%** ✓ | under 20% |
| 9 | Police arrive, heat 3 | 40% | 32% | over 50% |

- **Reading:**
  - **A fight is no longer the same fight every time.** 19 of the 22 fight-and-heat combinations now end differently on different seeds; before, every one was won by every seed or by none.
  - **Heat bites:** the boiler hall is won 50% at heat 0 and 25% at heat 2; the courtyard's last call 83% and 50%.
  - **Careless play loses a quarter of its fights**, and someone goes down in a bit more than one fight in three, a little over the target.
- **Tried and cut:** a brace that also made the fighter harder to hit (−20 and −30 points).
  - With careful play bracing when the plans would leave a fighter on 2 HP or less, careful play lost about 20 points against careless play, and the dodge won back 3.
  - Bracing spends a round, and rounds bring the police.
- **Gates:**
  - `c19-outing`:
    - a bat swing in an outing is quoted at `RULES.accuracy`, below the lab's 100;
    - two outings do not share their dice, and neither uses the lab's fixed seed.
  - `outing-browser`:
    - pins the clock for the tap that writes the outing, because the outing id carries the clock and the dice now follow the id;
    - its win is a line recorded in bare node with that very id. Aatami's first swing misses, and the tough one takes a third.
- **Owner played: pending.** Godot paused.

## v4.89 — 2026-10-31

**A getaway is out *with* something (G1, roadmap milestone 2, lever 4).** Getaways were won by every crew walking straight to the exit, 100% of the time. The design's job for them is *"get out with what you came for"*, and nothing was being carried.

- **One of the crew carries the take,** and carrying slows them: **3 tiles a move**, the others 4 (`RULES.carryReach`). It is always the first of the crew who is not the protagonist, so Aatami never carries it.
  - It is one field on the unit (`reach`), read by `routes()`. The move tiles, the move preview and the rivals' plans all see the same number.
- **The game says so:**
  - the brief has a **Carrying** line, e.g. *"Reijo Virtanen carries it: 3 tiles a move, the others 4. Keep them off Reijo Virtanen."*;
  - the status line reads *"0/3 OUT · REIJO CARRIES IT"*;
  - the crew card adds *"CARRIES IT (3)"*.
- **The measuring tool has a fourth way of playing: escort.** The carrier goes first, by the cells the plans hurt least, and the others go for whichever rival's plan still hits the carrier.
- **Before and after**, the 4 getaways × 12 seeds:

| | v4.88 | v4.89 |
|---|---|---|
| Walk straight out, heat 0–2 | 100% | 88% |
| Walk straight out, all heats | 100% | **75%** (the yard van at heat 2–3 and the quay at heat 3 fall to the police) |
| Escort the carrier, all heats | 100% | **100%**, nobody hurt |
| The fight jobs | — | identical, the control |
| Police arrive, heat 3 | 5 of 15 | 6 of 15 |

- **Reading:**
  - **Thinking pays in a getaway now.** Screening the carrier beats walking out by 25 points across the heats, at no cost in HP.
  - **ROADMAP §5 row 6 (walking out under 50%) is still missed.** Two tried and measured variants did not ship:
    - **The carrier at reach 2:** walking out falls to 63%, but escort falls with it and the yard van is lost at every heat.
    - **Rival lanes moved over the crew's own columns:** walking out falls to 75% and costs the carrier 2 HP. But no way of playing wins the quay, and a getaway nobody can win is a bug.
  - The fish stall and the back door are still a two-round walk: two rivals, and both stand on the side away from the carrier.
- **Gates:**
  - `c19-outing`: exactly one of the crew carries it in a getaway, the first who is not Aatami; the carrier moves `carryReach` tiles and the others 4; nobody carries anything in a fight job. The check fails with the rule set back to 4.
  - The getaway brief and board were looked at on a phone through the `?play=g0-getaway` link.
- **Owner played: pending.** Godot paused.

## v4.88 — 2026-10-31

**Fights cost something (G1, roadmap milestone 2, levers 2 and 3).** The roadmap's headline (§2) was that a careless player won every fight in two rounds for a tenth of a point of HP.

- **The fight's numbers live in one place** (`RULES` in `crew-run/run.js`), so the measuring tool can try a lever without editing the rules:
  - **they break at two-thirds of their weight down**, not half (`rout`). Putting the tough one down is no longer the whole fight;
  - **each rival hits one harder** (`rivalHarm` 1, was 0);
  - **the police come at pressure 6**, not 5 (`policeAt`). With the later rout, police at 5 ended almost every heat-2 fight before anyone could win it;
  - `rivalHp` stays 0; it is there to be measured.
- The brief and the pressure line read the new threshold.
- **The measuring tool** (`web/tools/fight-balance.mjs`) takes `RULES='{…}'` and has two more ways of playing: **careful** (steps out of a telegraphed hit, braces when one cannot be dodged) and **focused** (the tough one first, no bracing).
- **Before and after**, 15 fights × 12 seeds (rows 1–7 at heat 0 and 2, as ROADMAP §5 was measured):

| # | Measure | v4.87 | v4.88 | Target |
|---|---|---|---|---|
| 1 | Fight jobs, careless: won | 95% | 100% | 60–75% |
| 2 | … rounds | 2.1 | 2.4 | 4–6 |
| 3 | … crew HP lost | 1.1 | **2.9** | 2–4 ✓ |
| 4 | … someone goes down | 0% | **27%** | 20–30% ✓ |
| 5 | Careful over careless | +5 pts | +0 pts | +15 pts, 1 HP less |
| 6 | Getaways, straight out: won | 88% | 100% | under 50% |
| 7 | Getaways, careful | 100% | 100% | 70%+ at a cost |
| 8 | Police arrive, heat 0 | 0% | 0% | under 20% ✓ |
| 9 | Police arrive, heat 3 | 3 of 15 | 5 of 15 | over 50% |

- **Reading:** a fight now costs the crew about three points of HP and puts someone down about one fight in four (rows 3–4 on target). It is still always won when played without thought, still short, and thinking still does not pay:
  - **every fight is deterministic.** Melee lands every time and the rivals' plans are fixed, so a fight is won by every seed or by none, and a win rate moves only by whole fights;
  - **careful play is slower, and time is pressure.** Bracing spends a round, a round adds pressure, and the police end fights. So careful and focused play are no better than careless play;
  - **a getaway is still a walk to the exit** (row 6); lever 4, rivals between the crew and the way out, is next.
- **Gates:**
  - `c19-outing`'s police checks read `RULES.policeAt`, and the runner who waits for the police is stood up sturdy, so the test is about the rule and not the swing. Under the new rules the runner went down before the sirens and the check failed;
  - `outing-browser`'s win is a newly recorded line of play: three rounds, the tough one and one more down before the rest run, and the runner falls on the way;
  - waiting for the police now takes four rounds and costs two of the crew, so the browser sees the two-answer question;
  - `doors-browser` gives a navigation two minutes, because leaving the relief map's WebGL takes over 30 s under SwiftShader (the v4.87 site check).
- **Owner played: pending.** Godot paused.

## v4.87 — 2026-10-30

**Kallio's own lights, and a place that remembers (V3 and V4 of the 2026-10-30 pitch).** Owner, on the pitch: *"V3-6, others after."*

- **Every Night Shift place has its own neon** (`layouts.js` `signs`):
  - the courtyard has BAARI over the passage and a KAHVILA blade sign on the wing;
  - the tram street has PANTTI, TOKON RAMEN (Toko's own), KEBAB PIZZA and PELIT;
  - the yard has KORJAAMO and the quay has VARASTO 7, both hung from a shed's awning, which covers the wall above the door.
  - Each sign is a lit box or a blade sign readable from both sides, with a glow and its colour spilled on the paving. There are no new lights (each would cost every material a pass), and each sign is lifted with its wall.
  - One sign per place flickers; under reduced motion it holds still.
  - The text is redrawn once the house face loads, so a slow font cannot leave the fallback baked in.
- **The place remembers** (`outing.js` `placeMarks`, `layouts.js` `aftermath`). Night Shift's fight history now keeps the set, how the fight ended and how many came home hurt, missing or taken. The next outing in that set carries this, and Night Shift dresses the set with it, always off the board:
  - **police tape across a way in** if the police ended a fight there: blue and white, POLIISI · POLIS, as Finnish police tape is;
  - **a stain** if someone was hurt;
  - **broken glass and a bottle** for every earlier fight (one patch, then two).
  - It is keyed by the set rather than the address, because the set is what a player recognises. Fights recorded before v4.87 carry no set, so an older save starts clean. `?aftermath=all` shows all three marks, for a picture or a check.
- **Gates:**
  - `level-layout` 1144 (was 917): every sign hangs on a wall that exists, in front of its face by no more than a blade's or an awning's reach, along it, above head height and off the board. Nothing an earlier fight left is on the board, inside a building or under a prop. The first draft of the courtyard's stain sat inside the wing's corner pier, and the gate caught it.
  - `c19-outing`: the history keeps the set, the ending and who was hurt (shown to fail without the set), `placeMarks` counts only Night Shift fights in that set, and an outing carries the marks.
- **Mock-ups before shipping:** `design/V3_V5_MOCKS.jpg` shows the four places with every mark forced on.
- Cache: `layouts.js?v=5`, `locations.js?v=9`, `campaign-adapter.js?v=11`, `outing.js?v=6`, fight `main.js?v=48`, crew `run.js?v=17`, `startup.js?v=22`, `app.js?v=55`.
- **Also in this commit, not part of the game:** `web/tools/trailer.cjs`, the trailer kit (ROADMAP §7). Its first cut is 19 s at 1080p, recorded from this build.
- **Owner played: pending.** Godot paused.
## v4.86 — 2026-10-29

**The courtyard holds together (ROADMAP milestone 3, the first place).** Owner, 2026-10-27: *"Arenas need polish: the current 3D blocks do not always fit together."* The audit is in ROADMAP.md (the courtyard, four faults); the picture is `design/COURTYARD_PASS.jpg`, before on the left, after on the right, at the same cameras. Everything below reuses the kit; nothing new was modelled.

- **The blank end has a face.** The left building ended in 8 m of bare plaster facing the camera. It now turns the corner: three bays of street front and a stone pier on the corner, like the wing's.
- **The pale caps are gone.** The kit's cornice top (6.44 m) stood above every roof's eave (6.3 m), so from above each wall wore a white stripe. A zinc coping now sits over every façade module in every place (the street, the yard and the quay rows too). From the front it is a thin dark line on the cornice.
- **The back is one roof.** Its right block and the bridge over the passage turned their ridges 90° against the left block's; all three now run along the building.
- **Nothing stands alone.** A run can be `with` another building's run. It shares that run's cutaway, so the corner bay goes with the wing and the new street front goes with the left building. Seen from behind, the one-bay return used to stay standing on its own.
- **Three buildings, three plasters** (`tint`): ochre at the back, pale green on the left, salmon on the wing. A per-instance colour on the kit's plaster and a vertex colour on the boxes behind; the windows, stone and cornices keep their own.
- **Not fixed:** from behind, every wall is lifted and the board stands on bare paving. That is the cutaway rule, not a broken join, and it is the next arena question.
- **Gates:** `level-layout` 917 (was 870). A run `with` another must name a building's own run, and its ends may rest on that building. Rendered before and after at desktop, wide and phone sizes and in all eight rotations, with no page errors.
- **Cache:** `layouts.js?v=4`, `locations.js?v=8`, crew `ui.js?v=25`, fight `main.js?v=47`, `startup.js?v=21`; `app.js?v=54` for the label.
- **Owner played: pending.** Godot paused.
## v4.85 — 2026-10-27

**The UI diet, step 1: the meeting's decision is on the first screen.** Owner, 2026-10-26: *"Analyze current UI and elements like character names in general. These aren't needed, so we need to optimize."* Then, on the analysis (`design/UI_DIET.md`): *"Go, start with the meeting."*

- **The place is named once,** in the label line. The caption over the painting is gone. A source label shows only when a scene cites real events; the GDD asks for source status only *"if it references real events"*.
- **A door's step list and stakes sentence are now two tags** drawn from its data: CAN TURN INTO A FIGHT and GONE AFTER 22:00.
- **LOOK AROUND** folds the things to look at into one button, below the choices, together with what you saw.
- **A choice you cannot take yet is one line:** its label and why.
- **On phones the painting is a strip** (a quarter of the screen). Toko's counter keeps its stage.
- **The header loses EN and reset.** LANGUAGE and START OVER are in the pause menu.
- **Measured at 412 × 915**, the first open choice ends on the first screen in all five meetings checked: door 842, getaway 725, Bear Path 881, Toko 666, first purchase 709 (it was up to 1111). The picture is `design/UI_DIET_MEETING.jpg`.
- Cache: `app.js?v=53`, `v3.css?v=13`, `pause.js?v=5`. Gates: `play-card.cjs` checks the first open choice is on the first screen; `doors-browser` checks a door plays as a scene with no step list.
- **Owner played: pending.** Godot paused.
## v4.84 — 2026-10-27 (a candidate then; on the hub inside v4.85, 2026-10-29)

Enemy routes stop at the first obstruction; rivals move along the unblocked
portion and attack their original target only when that target remains in
range and sight. Preview and resolution use the same route; there is no
retargeting. C.19 test build, not deployed; owner device acceptance pending.
Godot paused. Cache: tactics v9, fight resolver v9, session v20, run v16,
crew UI v24, tactical UI v12, fight main v46, startup v20, Act I app v52;
campaign state v11, battle v15, Toko v6, campaign adapter v10.

`fight-balance.mjs`, 12 seeds, 15 fights at heat 0 and 2, with Aatami in
Chapter 1: careless fight wins 100% → 95.45%, rounds 2.00 → 2.09, HP lost
0 → 1.09, downed 0 → 0. Straight-out getaways win 87.5% → 87.5%, rounds
2.25 → 2.25, HP lost 0 → 0.5. A single lever; the fights remain too easy.

## v4.83 — 2026-10-27 (a candidate then; on the hub inside v4.85, 2026-10-29)

Chapter 1 now always includes Aatami in campaign fights, even with three crew;
older Chapter 1 saves clear an invalid early step-back flag. After Chapter 1
the existing three-available-crew withdrawal and permanent memory remain.
This is a rule correction, not combat tuning. Owner Pixel playtest and 3D
visual acceptance are pending. Godot paused. Cache: app v50; state v11;
doors v5; road and visits v7; story v6.

`fight-balance.mjs`, 12 seeds, 15 fights, heat 0 and 2: the careless fight
policy changes from 95.45% wins, 2.09 rounds and 0.09 HP lost to 100%, 2.00
rounds and 0 HP; straightforward getaways change from 100% wins, 2.00 rounds,
0.25 HP lost to 87.5%, 2.25 rounds and 0 HP. These are simulation averages,
not human acceptance; combat is still too easy and needs G1 tuning.

## v4.82 — 2026-10-27 (a candidate then; on the hub inside v4.85, 2026-10-29)

City memory shows encounter choices without internal `enc-` identifiers, including entries already in saved games. Campaign data and rules are unchanged. Cache: `app.js?v=49`. Owner device playtest and deployment are pending; this entry does not assert a release. Godot paused.

# C.19 — Night Shift battlefield clarity

Focused fighter labels, full statistics in VIEW, selected/target rings, labelled south exit, and honest rescue guidance. Enemy plans, action costs, rules, campaign settlement and procedural characters remain unchanged. Physical Pixel/iPad and owner visual acceptance remain pending. Source and tested head `69b23168`; live on the hub as `piritori-c17/web/crew-run/?campaign=1&release=19` (its `release.json` holds the file hashes). This entry was written into the source log at the C.19 → main merge (2026-09-23): until then only the generated copy inside the deployed package said C.19, and this file stopped at C.18. See design/C19_READABILITY.md and design/C19_ACCEPTANCE.md.

### Port

Godot: reproduce focused/full label inspection without state changes; selected/target rings, rescue state and south-edge extraction cue. Invalidate projected labels after text, camera or viewport changes. Preserve all existing mission/result vectors. This release does not implement the Godot presentation port.

# C.18 — Unified interface / direct rendering

One crew stylesheet and command ribbon; restored procedural portrait; combined mission/turn strip; Menu-based withdrawal. Costs, enemy intent, crew history and equipment remain. Crew rendering bypasses framebuffer-copy FXAA, restores the canvas target and exposes a safe reflection-bypass option. Physical phone retest remains required. See design/C18_UNIFIED_UI.md.

### Port

Reproduce the simplified hierarchy while retaining C.17 rules and vectors. The browser renderer mitigation is not a claim about Godot rendering.

# C.14 — After the Rain / gun aiming

Concept 02 selected as the light/material target. Wet paving and fixed practical
glints; lighter paper identity; Attack → target → Aim view → confirm → overview.
Foliage clears the shot corridor. Actual forecasts, crew saves and rules stay
intact. Read design/C14_AFTER_THE_RAIN.md for reproduction and verification.
Publication and physical-device acceptance require separate release evidence.

### Port

Godot reproduces shoulder-side framing, presentation-only pose, foliage corridor,
wet surfaces and camera interruption. Existing C.12 vectors are unchanged.

# C.13 — Night Shift art and UI

Owner-requested pass against the Art Bible, UX specification and actual visual targets.
Crew ledger and equipment cards; selected-person command console; real stand-in
portraits; visible costs and contextual actions; practical night light and dashed
intent paths. C.12 rules/save retained. See design/C13_ART_AND_UI.md.

### Port

Godot: reproduce C.13 presentation and framing; retain C.12 action vectors.
Physical device and final character-art acceptance remain open.

# Piritori → Eden — versions

> **Numbers are `vMAJOR.MINOR` from v4.** The integer is a milestone, the
> decimal an increment on it — the scheme `eeri/` already uses, adopted because
> burning a whole integer on ordinary work is what makes version collisions
> easy. `?v=` module tokens stay INTEGERS; they are cache-busters tracking
> module churn, not releases, and the two numbers are deliberately different.
>
> **Every entry carries a `### Port` block.** A version is a port unit now
> (`PORTING.md` §2): the block names what the Godot side must re-port, so it
> never has to read a diff to find out.

## C.12 connected crew pilot — 2026-09-13

Night Shift links crew/loadout preparation to rescue and individual extraction,
announced rival arrivals, persistent wounds/missing colleagues, and repeat outings.
See `design/C12_NIGHT_SHIFT.md`. Existing authored campaign and Bear Path remain
separate; no character acceptance or full campaign parity is claimed.

### Port

Port `web/crew-run/run.js`, `web/test/crew-run.mjs` and its legal rescue route.
Rules c12-v1 / separate crew save v1. Apply settlement once; retain Move + Act,
entry warning, equipment permissions, wound availability and reload replay checks.

## C.11 laboratory — 2026-09-13

Directional low-wall cover and flanking, route detours, grounded crouch/rise/fire/return,
barrel-aligned shots and distinct HP/guard/wall/miss feedback. Separate lab release;
the authored campaign version and production character gates do not advance.
See `design/C11_COMBAT_PASS.md` for scope, evidence and remaining device gates.

### Port

Port `cover-edges.js`, `directional-cover.mjs` and `design/C11_PORT_VECTORS.json`.
New lab checkpoint version 4 / rules c11-v1; preserve campaign and Bear Path rules.
Use resolved impact classifications for presentation; never reapply damage on recovery.

## v4.81 — 2026-10-25

**The playtest (ROADMAP.md G0): three links, each one tap from a fight.** Owner, 2026-10-25: *"Go, make the play card."* ("Card" was only the name for a one-page sheet of links; in the game it is called the playtest.) G0 is the owner playing one door fight, one getaway and the Bear Path on the Pixel. It takes about twenty minutes and ends in two answers: did any fight make you decide something, and did anything break on the device?

- **Three links, from a cold start:**
  - `?play=g0-door`: *The Card Game's Ledger* in the Torkkelinmäki courtyard, day 8 night, three crew, so Aatami has stepped back. *"Take it off the table, with the crew"* goes straight into Night Shift. The job is a fight.
  - `?play=g0-getaway`: *The Quay Shift*, day 8 night, with two packs on you. *"Sell two, and stay a minute too long"* goes bad on that block by the door's own roll (0.06 against 40%), so it becomes the getaway on the quay.
  - `?play=g0-bear`: the Bear Path, day 5, two crew, so Aatami still fights. *"Hold the path"* is fought in the park.
- **The same three lead THINGS TO TEST** in the pause menu, one line each: what to tap. Owner, 2026-10-26: *"Too much text on those cards, simple UI is better."* The two questions are on the picture, `design/G0_PLAYTEST.jpg`. Approving one removes it, so the list is the playtest's checklist.
- **Your campaign is kept.** A Night Shift fight hands over through the save, so a playtest plays a fresh campaign that saves. The campaign you had is set aside first, once, and never a playtest's own. **RESTORE YOUR CAMPAIGN** on the title screen puts it back.
- **A new jump, and nothing about the fights changed.** A door is offered and taken through `doors.js` exactly as the board does it, at a named block. Any jump can bring the crew its fight needs and the stock its deal needs.
- Cache: `app.js?v=48`, `pause.js?v=5`, `testlist.js?v=4`. Gates: `play-card.cjs` (new, 26 checks, in the Act I browser job). Each link lands on its encounter with its fight open, hands over to Night Shift at the right place with the right job, and RESTORE gives your campaign back. `v3-contract` and `scene-content` follow the tokens.
- **Owner played: pending.** This is the playtest for it.

### Port

Godot paused. Owner, 2026-10-26: *"No Godot until later."*

## v4.80 — 2026-10-25

**Characters talk as waist-up cut-ins.** Owner, 2026-10-23: NPCs *"zoomed from waist up layered over with a text bubble and talk options"*, the level behind them, and *"the player character profile can be shown when he talks"*. They *"don't need to be 3d"*. The rulings are in DESIGN_AUTHORITY.md, 2026-10-23/24.

- **The cut-in player** (`web/js/v3/cutin-stage.js`, new). An approved painting is cut into paper pieces and acted the way Toko is (v4.70): head on a neck pivot, the torso breathing, eyelids that blink, poses held at 10 fps, the rest pose under reduced motion.
  - A location speaker stands waist-up, bottom left, over the scene's own plate, dimmed. The bubble sits above him, and its short tail has one side square to the bubble and points toward his mouth.
  - The words and the buttons are HTML laid over the canvas, so they wrap and scale. Buttons keep the 44 px floor.
- **Four rigs, about 150 KB together** (`art/v3/cutins/`, made by `art-src/cutins/cut.py` and `publish.py`, both offline):
  - Jaska, from concept v03. Owner-approved.
  - Aatami, front: study 06 from PR #108, looking near the camera.
  - Aatami, side: the young final, kept for a later layout with both speakers on one screen.
  - Arvo, from the approved v05, with a jaw so he can read aloud.
- **Jaska's encounters and his visit open as his cut-in.** The opening is in his bubble and the choices are the talk options, with the same requirements and reasons as the cards. LOOK AROUND sets it aside for the ordinary screen.
  - A choice goes through the very handler the choice cards use: applied, saved and rendered exactly as before.
  - Aatami's profile then says it, and Jaska nods or shakes his head by the choice's relationship effect and gives the outcome. CONTINUE does what the outcome card does.
  - The 3D Jaska under the overlay is disposed while it is open.
- **The slice has no spoken lines yet.** Jaska's bubble carries the encounter's opening, and Aatami's carries the choice label (QUEUE).
- **Phone debug entries.** `?encounter=<id>` stands a fresh campaign at that encounter with saving off for the session (`debugSession`). `?cutin=jaska|aatami|arvo` previews a speaker; Arvo reads the day-3 markka bulletin one source-status card at a time.
- Cache: `app.js?v=47`, `cutin-stage.js?v=4`, `v3.css?v=12`. Gates: `scene-content` checks every cut-in is a registered rig with its pieces and that `?cutin=` exists. `act1-scenes` waits for Jaska's cut-in and answers his visit in it. `v3-contract` follows the tokens.

### Port

Godot still shows the 3D Jaska. Porting means drawing each `cutin-rig` asset's pieces (manifest `members[]` with `x`, `y`, and `rig.pivots` / `rig.lids`) with the clip table in `cutin-stage.js` (PERSON for Jaska and Aatami; Arvo's own). The conversation flow is the `openTalk()` block in `app.js`, and the bubble and options boxes are `CUTINS[who].bubble` on a 1080×1920 frame. Landscape framing is Godot's own call, since web leads and Godot follows.
## v4.79 — 2026-10-25

**The two mission battles are fought in Night Shift** (`C19_CAMPAIGN_FIGHTS.md` §6.4 step 5), and a board battle survives a reload.

- **Mission battles.** The Bear Path (*Hold the path*, Karhupuisto) and the courtyard receipts (*Take positions*, Torkkelinmäki) used to open the formation board. They now go straight to Night Shift, the way a door's or a road's fight does:
  - `missionOuting` is the door's record made from the story encounter. Its job is to make them back off.
  - It is fought by the battle's own authored people (Rinne and Leko; Kettunen, Peltola and Haddad) at the battle's own place: the park and a courtyard.
  - It pays the **mission's** stakes, read as the board reads them (`missionStakes`): a win is the mission's success, pulling out (Withdraw or the police) its partial, a loss its failure. The block turns, as it did on the board.
  - The courtyard receipts keep their authored cost: whoever comes home hurt is **critical**, Aatami excepted. The rule lives in the receipt (`campaign-adapter.js`) and only for that mission, since door fights borrow the same battle template.
  - The peaceful choices (*Name the empty van*, *Send the fixer*, *Withdraw*; *Trade a favour*, *Leave the receipts*) are untouched.
  - The board fallback (`?outing=board`) plays the same battle **for the same mission**: its `missionId` is kept, so the board pays it as it always has.
- **A board battle survives a reload.** Found by the new browser gate. It reproduces on v4.78's main, so it is live. A board battle keeps its cover in a `Map` and the round's hits in a `Set`. The save's plain JSON flattened both to `{}`, so a reload mid-battle showed *LOAD FAILURE · cover.has is not a function*, and so did every load after it: the save was locked.
  - `saveState` now carries Maps and Sets tagged, and `loadState` turns them back.
  - A save already flattened loads its battle without its cover, rather than locking.
- **Gates:**
  - `c19-outing.mjs` builds both mission outings: the record, the place, the authored people, the three stakes. It plays a Withdraw in Night Shift with someone hurt and settles once: critical in the courtyard, wounded at the bear. It was shown to fail without the courtyard rule.
  - `v3-state.mjs` round-trips a battle's Map and Set and loads a flattened save. It was shown to fail with plain JSON.
  - **`mission-browser.cjs`** (new, in CI's Act I job) takes both choices for real on desktop and phone. They reach Night Shift as mission battles at their own place against their own people. The board fallback keeps the mission, and the save with that board battle in it loads: 32 checks.
- Cache: `state.js` changed, so the cascade reaches most of Act I and the fight module:
  - `outing.js?v=5`, `app.js?v=46`, `state.js?v=10`, `battle.js?v=14`, `road.js?v=6`, `story.js?v=5`, `doors.js?v=4`, `visits.js?v=6`, `toko.js?v=5`
  - `crew-run/campaign-adapter.js?v=9`, `run.js?v=14`, `ui.js?v=22`, `startup.js?v=18`
  - `fight-module/resolver.js?v=8`, `session.js?v=18`, `main.js?v=44`

### Port

When C is ported:

- `missionOuting` and `missionStakes`;
- the courtyard receipts' critical rule on the receipt;
- the save's Maps and Sets, which a Godot save carries natively.

## v4.78 — 2026-10-25

**The quay, and no question when there is nothing to choose.** The level pass's last place (`C19_LEVEL_PASS.md` layer 7), duplicated again: the yard, cut off at the water.

- **The quay.** The Sörnäinen quay was the last of Act I's eleven fight places still staged in the courtyard. It now has `crew-run`'s **Sörnäinen · quay**, after the docks plate:
  - the yard's sheds, side shed and warehouse row, each ending at the quay edge;
  - the ground and the wet paving stop at the edge, a stone quay wall drops to the harbour, and bollards stand along the coping;
  - a boat is tied up beside the board, with two lines to the bollards, and the far pier lies across the water;
  - a lamp post at the back of the quay lays its light on the water, and a railway crosses the front.
  - **The plate's cranes were built and cut.** Under the orthographic camera, anything that tall stands up through the frame: a 10 m crane's jib crossed the shed roofs beside the board. Two lamp posts were cut back to one for the same reason: the front one stood over the exit row.
  - `outing.js` `C_PLACES` gains `quay`. **Every Act I fight place now has a set of its own.**
- **The police question** (`C19_CAMPAIGN_FIGHTS.md` §6.4 step 1, the open item). With nobody on the ground, both answers cost the same, so it is no longer a question. The bar says *Nobody is down: clear out*, and the one answer is **Clear out · taken: nobody**. With someone down, it is Act I's two answers as before.
- **Gates:**
  - `level-layout.mjs` holds the quay (870 checks across the four places). It requires that:
    - every wall, building, prop, piece of litter and lamp post stands on the ground;
    - the ground stops at the edge, and the board is a metre from the water;
    - the boat is moored outside the quay, and no lamp post stands in a prop.
    Each new check was shown to fail: on a container in the water, the boat inside the quay, a building past the edge, a ground plane that runs on, and a container on the lamp post.
  - Renders: three presets at 1280 and 1920 wide, and the eight-angle audit.
  - `c19-outing.mjs` maps the quay to the quay.
  - `night-places-browser.cjs` walks the quay.
  - `outing-browser.cjs` expects the one answer when nobody is down.
- Cache:
  - `crew-run/locations.js?v=7`, `layouts.js?v=3`, `ui.js?v=21`, `run.js?v=13`, `style.css?v=8`, `startup.js?v=17`
  - `fight-module/readability.js?v=4`, `main.js?v=43`
  - `outing.js?v=4`, `app.js?v=45`

### Port

When C is ported:

- the quay layout in `layouts.js`, with its `floor` and `quay` (edge, bollards, rails, posts, boat, pier);
- the police answer: with nobody down (`policeOutcome(b,'BACK_OFF').taken` empty), one answer, *Clear out*.

## v4.77 — 2026-10-24

**A street of its own, and road fights in Night Shift.** Owner, 2026-10-24:

> "Find easy ways to get further in development, if something works, duplicate"

Two things that worked were duplicated:

- the park's street became a place of its own;
- the door path became the road path.

- **The street** (`C19_LEVEL_PASS.md` layer 6). Four of Act I's eleven fight places are streets: Vaasanpuistikko, behind the market hall, under Mäkelänsilta and the Siltasaari shore. Until now they fell back to the courtyard. They now have `crew-run`'s **Kallio · tram street**, built from v4.76's runs and buildings plus the park's street dressing:
  - one tenement row of fifteen bays with a porttikongi on the far pavement;
  - the board standing on the asphalt between two kerbs, with the tram track across it;
  - a tram waiting on the track beside the board, wall lamps, bins and bicycles.
  - The near side lifts away like every set. The passage's mist follows the passage.
  - `outing.js` `C_PLACES` gains `street`. Only the quay still falls back to the courtyard.
- **Road fights** (`C19_CAMPAIGN_FIGHTS.md` §6.4 step 2). The underpass, Kello's cut found out and both families' retaliations used to open the formation board. They now go straight to Night Shift, the way a door's fight does:
  - `roadOuting` is the door's record made from the road event, and a road fight's job is always to make them back off;
  - it is staged where it happened, against the side that came for you;
  - it returns through the same receipt and pays the event's own stakes once (the retaliations' win and lose);
  - it does not turn the block;
  - the board fallback plays the same road fight.
- **Gates:**
  - `level-layout.mjs` holds the street too (670 checks), plus a new check that the tram stands clear of the board. The first run found a planter of mine 10 cm into the street's façade.
  - `c19-outing.mjs` builds the McCormick retaliation as a road outing, plays a Withdraw in Night Shift and settles it once.
  - `road-browser.cjs` expects the underpass to go to Night Shift, staged on the road and by the locals, then plays it on the board fallback.
  - `night-places-browser.cjs` walks the street with the other three places.
- Cache:
  - `crew-run/locations.js?v=6`, `layouts.js?v=2`, `ui.js?v=19`, `startup.js?v=15`
  - `fight-module/main.js?v=41`
  - `outing.js?v=3`, `app.js?v=44`

### Port

When C is ported:

- the street layout in `layouts.js` with its `road`, `rails` and `tram`;
- `roadOuting`;
- the road branch of `settleReturnedOuting`: the event's `fight.win` and `fight.lose`, and no block turn.

## v4.76 — 2026-10-24

**The level pass: walls that join, buildings behind them, and near walls that lift away.** Owner, 2026-10-24, on v4.75's courtyard:

> "Lots of layers to fix here. Plan it out, then execute. Level art is bad sometimes. Walls don't connect right etc"

and then:

> "Find easy ways to get further in development, if something works, duplicate"

The plan is `design/C19_LEVEL_PASS.md`. This release is its layers 1, 2, 5 and 8 for the courtyard and the yard.

- **The audit.** Every place was rendered from eight camera angles. The kit was measured in the browser: a façade bay is a 3.12 × 6.44 × **1.03 m slab**, the archway is 3.28 m wide, and every material is double-sided. That explained the owner's report:
  - the archway's neighbours stood 1.4 m clear of it on both sides;
  - the left wing stopped 0.93 m short of the back wall;
  - v4.75's own wing had a notch at its corner and ran into the back wall;
  - every wall was a card with void behind it;
  - turning the camera put the back of the set between it and the board.
- **Runs (joins by construction).** A wall is a run of modules end to end at their measured widths (`crew-run/layouts.js`, `lay`). A join can no longer open or overlap.
  - The courtyard is rebuilt as four runs: the back wall with its passage at x 0, the left wing butting into it, and a return stepping forward into the right-hand wing. Each run starts where another's face stops.
  - The yard's sheds and its tenement row are runs too.
- **Buildings behind the walls.** This duplicates the park's street blocks, the part of the sets that already worked. Every run gets the building it belongs to:
  - a plaster box from the slab's back, with a zinc roof and chimneys;
  - the passage left open under a bridge;
  - a filler behind the inner corner and a stone pier on the outer one.
  The kit's materials read per-vertex colour, so the new boxes carry white, or they render black.
- **The cutaway, instead of limiting the camera.** Each run is its own group, with its building, balconies, lamps and chimneys. A run whose face turns away from the camera is hidden, the way tactics games lift the near walls.
  - In the Oblique preset the left wing lifts and the whole board shows, with no x-ray discs.
  - From behind, the back wall lifts.
  - The presets and free rotation are unchanged.
- **Props stand clear.** One planter stood 0.4 m inside the left wing and another stood in the back wall. A bicycle leaned 5 cm into the wall; the new gate found that one.
- **The data is the place.** `locations.js` builds exactly what `layouts.js` says: the walls, buildings, lamps and props. `metrics()` reports `runs` and `hiddenRuns`.
- **The park stays as it is.** Its audit holds from every angle; it is the reference the courtyard was rebuilt towards.
- **Next:** a **street** set duplicated from the park's street (the four street fights stop falling back to the courtyard), then the quay.
- Cache:
  - `crew-run/locations.js?v=5`, `layouts.js?v=1` (new), `ui.js?v=18`, `startup.js?v=14`
  - `fight-module/main.js?v=40`
  - `app.js?v=43` (the version label)
- Gates:
  - `level-layout.mjs` (new, bare node, 507 checks): every run is continuous, every declared join sits on the other run's face, no wall ends in the air, and nothing stands in a wall, in a building or on the board.
  - The gate was shown to fail on three broken layouts: the wing pulled off its corner, the v4.74 free-standing bay, and a back wall that stops short.
  - The audit renderer (eight angles, three presets, three widths) is the picture an art change ends in. The gate cannot see how a place looks.
  - `scene-content.mjs` pinned `fight-module/main.js?v=37` in two places. v4.75's courtyard commit (`4258b2a`) moved the token and left the test red in CI; the site deploy was made from that commit. The test now asserts the pages share one token rather than a literal.
  - The kit stays in one batch per material: hidden runs' instances are zeroed rather than split per run. A batch per run cost 37% more draw calls (209 against v4.75's 152) and timed the outing gate out under software WebGL. Now 160.

### Port

When C's places are ported: `layouts.js` is the contract.

- Runs at measured widths, the declared joins, the buildings behind the façades.
- The cutaway rule: hide a run when its face normal · the camera's horizontal view direction > 0.1, which is when it faces away.
- `level-layout.mjs`'s vectors.

## v4.75 — 2026-10-24

**A fight has a job, the police can come, and it is three stops.** Owner, 2026-10-24, correcting v4.74: *"Please read all designs / No, fighting 75%, escape 25% / Also police can arrive etc. It's all in the docs / Simplify UX, plan better"*. The reading was confirmed the same day ("Yes, as read") and this build was approved ("Yes, build it"). Both answers are in `DESIGN_AUTHORITY.md`. This is step 1 of the replanned `design/C19_CAMPAIGN_FIGHTS.md` §6.

- **A job per fight** (`content/doors-v1.json` `fight.goal`, `outing.js`).
  - **fight**: make them back off. Five doors.
  - **getaway**: get out with it. Four doors: the fish stall and yard-van pickups, the quay-shift sale and the back-door watch.
  - Road fights and missions carry the rest of the 75/25 when they come over (§6).
- **Make them back off** (`crew-run/run.js` `makeOuting`).
  - The crew start at the exit end and the door's people stand up the board in their own formation.
  - Won when none of them is still standing. **They break and run** once half their weight is down; a tough one weighs two.
  - There are no arrivals; the police are the escalation now.
  - The rout threshold is proposed, not measured. A played opening is won in 2 rounds with pressure at 3.
- **The getaway** is v4.74's, with the formation turned to face the way out.
- **Withdraw is in every fight** at the job's losing price. Everyone still standing gets out; anyone down is missing, or taken if the police are already on the way.
- **The police** (COMBAT §9.5, Act I `battle.js`):
  - Pressure starts from the place's heat (0–3). A round adds 1, a gunshot 1, a body 2.
  - At 5 they are announced at one end. Two to four cells are marked blue and the bar says when they come.
  - They walk in after the next enemy turn. The fight stops on Act I's two postures, **Back off** or **Help your friends**, each button naming who that answer gets taken. ENGAGE is not offered.
  - Anyone taken is arrested through `arrestCrew`. Aatami is never taken or left behind: down, he is carried out.
- **Three stops instead of six** (UX_SPEC; GDD 2026-09-12):
  1. **The choice opens the fight.** IT IS A FIGHT is no longer a stop, and the choice navigates straight to Night Shift.
  2. **A brief card over the scene**: the job, who is on each side, the way out, when the police come, and one **Fight** button. No crew page, nothing to pick.
  3. **One result card**: the title, a line per person, **Back to Kallio**. The aftermath grid is gone for outings.
  4. **The map** says what changed in a strip at the top of the side panel: the place, the outcome, who was hurt, missing or arrested, and the stakes in words. It stays until the block turns again.
  - The waiting screen is now only the way back into an unfinished fight, plus the board fallback for a device without 3D.
  - While the police question is open it takes the whole command strip, so on a phone both answers are full-size.
- **The courtyard looked broken** (owner, 2026-10-24: *"The level looks broken"*). `crew-run/locations.js` built a fragment of `courtyard-prototype-v05`:
  - one facade bay stood free three metres in front of the back wall, with its balcony;
  - the back wall stopped at x 9.1 and the left wing at z 2.9.
  The camera fits the board, not the set, so a wide desktop frame (about 27 m across) and a tall phone frame showed every end in the air. Night Shift's own gallery frame happened to crop them, which is why C.19 never showed it.
  - The courtyard is now closed: the back wall steps forward on the right into a four-bay wing with a return closing the jog, and the left wing runs one bay further.
  - The left wing stops at z 5.95 so the Oblique preset still sees the exit row.
  - The yard gets one more shed so its row runs past a 1920-wide frame.
  - Rendered at 412, 1280 and 1920 wide in Tactical, Oblique and Overhead. This is the same set C.19's own outings use, so it changes there too.
- The brief's eyebrow names only the place: the clock is already on the line above it.
- **Known:**
  - The question is asked even when nobody is down, and then both answers cost nothing.
  - The getaway is still untuned (v4.74's finding stands).
  - Nobody has fought a rout or a police arrival on a device.
- Cache:
  - `app.js?v=42`, `outing.js?v=2`
  - `crew-run/run.js?v=12`, `campaign-adapter.js?v=8`, `ui.js?v=17`, `startup.js?v=13`, `style.css?v=7`, `locations.js?v=4`
  - `fight-module/tactics.js?v=8`, `readability.js?v=3`, `main.js?v=39`, `tactical-ui.js?v=11`, `session.js?v=17`
  - `99f9a0a` had already published `ui.js?v=15`, `startup.js?v=11` and `main.js?v=37` through this repo's own deploy, so the changes after it took new numbers rather than reuse those.
- Gates:
  - `c19-outing.mjs` covers in bare node, on real content:
    - every door's job;
    - the fight formation, the rout and a played win;
    - Withdraw, and the police announced, arriving and answered both ways;
    - the arrests, Aatami carried, and the receipt once.
  - `outing-browser.cjs` runs three scenarios (66 checks): a phone win, a desktop win, and a phone police arrival. It covers:
    - the choice straight into the brief;
    - a reload mid-fight;
    - the question naming its cost;
    - the result card;
    - the map strip clear of the bar;
    - the stakes paid once.
  - `doors-browser` and `aatami-browser` reach the map through Resume. Night Shift is stubbed there because they test Act I.
  - The police answer is a free command in `tactics.js` (`free`): it is answered without spending anyone's Action, and `c19-outing.mjs` checks it.

### Port

Godot still plays door fights on the formation board (CAMPAIGN G8), and the board already has the postures. When C is ported, port:
- `outing.js`'s goal and heat;
- `makeOuting` (zero-based rows: fight crew y 1, rivals 4/5/6; getaway crew y 5, rivals 3/2/1);
- `policeOutcome`;
- the adapter's `arrested`, which goes through `arrestCrew`;
- `settleReturnedOuting` and `lastFight`;
- `c19-outing.mjs`'s vectors;
- the courtyard's placements in `crew-run/locations.js`, when C's places are ported (closed set, no free-standing bay).

The new `goal` field in `doors-v1.json` is synced and ignored until then.

## v4.74 — 2026-10-24

**A door fight is fought in Night Shift.** Owner, 2026-10-24: *"You should be looking at C19"*, and every campaign fight is **get away** (Q1). This is step 1 of `design/C19_CAMPAIGN_FIGHTS.md`. A door that becomes a fight no longer opens the formation board. It becomes an **outing**: Night Shift (C.19) plays it in its 3D place, and the result comes back to the map once.

- **Act I raises it** (`outing.js`, `app.js`). Taking a door's fight, or a deal that goes bad, writes `state.outing` into the campaign save. It holds:
  - the fighters (`fighters()`: Aatami while he still fights, then the crew);
  - the place, its way out, and its C kit (`places-v1.json`). Street and quay fall back to the courtyard until they are built;
  - the door's people by name, with their weapons mapped to C's three: blunt is a bat, either handgun is the handgun, and a knife or a phone is a knife;
  - the Act I clock.
  The fight counts toward the day's two when it starts.
- **The city waits.** While an outing is open, Act I shows one screen, **IT IS A FIGHT**, with the place, who is in it, the job (get everyone out) and **GO TO THE FIGHT**. Nothing else opens past it, and the block does not pass.
  - A quiet **NO 3D HERE · FIGHT ON THE BOARD** plays the same fight on the formation board. It is counted once, so a phone without WebGL2 cannot soft-lock the campaign.
- **Night Shift plays it** (`crew-run/run.js`, `campaign-adapter.js`, `ui.js`). The outing runs under its own save key, so the ordinary Night Shift roster is never touched and a reload resumes the same fight.
  - Nobody is chosen: the people are Act I's. Aatami projects into C.
  - The crew stand where it went bad, on row 6. The door's people stand between them and the south edge, in the door battle's own formation. Two more arrive under pressure, as in every C outing.
  - The win is **everyone extracted**. Withdraw and auto are not offered: the way out is the exit. Beating anyone is never needed.
  - The header reads Act I's clock, and its link goes back to Kallio.
- **The way home.** The aftermath says who came home and offers **Back to Kallio**.
  - Night Shift's receipt applies once (C.17's rule). Wounds land, and anyone left behind is **missing**.
  - **Aatami is never left behind** (owner, 2026-10-24): down at the end, he is carried out, hurt.
  - Act I then pays the door's own `win` or `lose` stakes once, behind `memory:outing-settled:<id>`. It turns the block and says how it went.
- **Measured, not tuned:** the getaway is easy. The opening is won in four rounds with **zero attacks and zero hits taken**. C's plans are visible, and a broken plan cancels, so a straight run past the door's people dodges every blow. Pressure never reached the arrivals. Whether that is the right difficulty is a playtest question, not a number to guess (see the design doc).
- Cache:
  - `app.js?v=41`
  - `outing.js?v=1` (new)
  - `crew-run/run.js?v=11`, `campaign-adapter.js?v=7`, `ui.js?v=14`, `startup.js?v=10`
  - `fight-module/readability.js?v=2`, `main.js?v=36`
- Gates:
  - `c19-outing.mjs` (bare node, real content): the outing, the getaway built and won with no attack, the receipt exactly once, Aatami carried, the rest missing, and a settled fight that cannot reopen.
  - `outing-browser.cjs`: the whole loop on a phone and a desktop, from the door to Night Shift's courtyard, then the getaway, a reload mid-fight, the aftermath, and back to the map, paid once (46 checks).
  - `doors-browser` and `aatami-browser` now expect the outing, and test the board fallback.

### Port

Nothing into the formation board. Godot has no C engine yet (CAMPAIGN G8), so its door fights stay on the board until P5. When C is ported, port:
- `outing.js` (pure);
- the getaway branch of `makeMission` (zero-based: the crew at y 5; the formation's front at y 3, middle 2, back 1; lanes 1/2/3 at x 1/2/4);
- the outing branch of `applyCampaignReceipt` (`carried` is a wound, never missing);
- Act I's `settleReturnedOuting`;
- `c19-outing.mjs`'s vectors.

## v4.73 — 2026-10-24

**The paper fight is withdrawn.** Owner, on v4.72's cut-paper fight: *"This is awful and wrong. You should be looking at C19."* Everything v4.72 added for it is gone: the FIGHTS switch, `paper-fight.js`, `paper-motion.js`, the beats record in `battle.js`, the THINGS TO TEST entry and both of its gates.

- **Kept:** v4.72's one fix that was not about paper. `.battle-stage` is its own stacking context, so the fighters' depth z-index can no longer rise above the pause menu and take its taps. `doors-browser` checks it now, on a door fight.
- **Fights are 3D again, and only 3D,** as they were in v4.71. C.19 (Night Shift) is the reference for what comes next.
- Cache: `app.js?v=40`, `v3.css?v=11`. `battle.js` (13), `pause.js` (4) and `testlist.js` (3) are back to their v4.71 bytes, so they keep their v4.71 tokens.

### Port

Nothing. v4.72 was never ported.

## v4.72 — 2026-10-24 (withdrawn in v4.73)

**Fights in cut paper, as a switch.** Owner, 2026-10-23: *"3d might not be the future. Recent steps are using motion graphics."* Then: *"Plan your approach and then execute."* The fight can now be drawn the way Toko is drawn at his counter (v4.70): flat cut-card figures on hidden pivots, acting over the place's plate (v4.71). The board, the rules and the plates are unchanged; only the drawing changes. The 3D stand-ins remain the default.

- **Paper stand-ins** (`paper-fight.js`). Each fighter is cut from card in code: legs, coat, arms, head, weapon. They are neutral and procedural, seeded from the unit with the same palette as the 3D stand-ins, so the 2026-10-02 rule holds.
  - The look is AD1 "A, restrained": a clean cut, a pale edge where the card's core shows on the lit side, faint grain, and a hard shadow where the card stands off the ground.
  - Cover is a kraft card lying flat on its cell, so it never stands in front of the person using it.
- **The fight is acted out.** `battle.js` records **beats**: who struck whom and what it did (`guard` torn, `hurt`, `down`), and who hopped, braced, marked or used an item. No rule reads them; the last 24 are kept.
  - `paper-motion.js` plays the beats one after another, posed twelve times a second.
  - A striker leans away, commits under half a step, holds the release and settles. The struck card bends back at the impact. A torn guard is a smaller flinch with the arms up. A fall topples about the feet and lies there.
  - Each figure turns to whoever its beat is about. A long reposition hops for longer and higher.
  - The enemy turn plays out one blow at a time. A reload never replays old blows.
  - Reduced motion: no breath and no wind-up. Each beat shows its end pose, briefly.
- **The switch:** FIGHTS · 3D / PAPER in the pause menu, or `?fight=paper|3d` on a link. It is remembered. It is a comparison, not a decision.
- **THINGS TO TEST** has a new entry, **A fight in cut paper — Hakaniemi**. It jumps to a paper fight behind the market hall.
- **Fixed (pre-existing): the pause menu under a fight.** Fighters' depth z-index (up to ~440, `nameplates.js`) rose above the pause veil (60), so a tap meant for the menu could land on a fighter. `.battle-stage` is now its own stacking context.
- Cache: `app.js?v=39`, `battle.js?v=14`, `pause.js?v=5`, `testlist.js?v=4`, `v3.css?v=11`, `paper-fight.js?v=1`, `paper-motion.js?v=1`.
- Gates:
  - `paper-fight.mjs`: 47 checks of the motion vocabulary and the beats.
  - `paper-fight-browser.cjs`: 27 checks. Every standing fighter is painted where its token is; a turn is acted out to the end; the switch works both ways and is remembered; the THINGS TO TEST jump works; reduced motion; a phone; and the pause menu sits above the fighters.

### Port

None yet, deliberately. Paper is a comparison until the owner picks a look; Godot ports the one that is chosen. If paper is chosen, the port needs `paper-motion.js` (pure, a direct translation) and a 2D figure drawer over the plate. The beats would be recorded in `FightManager`'s resolution, which already emits `event_resolved`.

## v4.71 — 2026-10-23

**A fight happens where it starts.** Owner, 2026-10-23: *"start on map locations, battles, etc"*. Until now the nine door fights and four road fights borrowed one of three mission arenas and its named people. A crate skimmed at the Hakaniemi market was fought "at the bear" against the Karhupuisto pair, and a sale gone bad on the Sörnäinen quay was fought in the Suvilahti boiler hall.

- **One fight place per active anchor** (`content/places-v1.json`, eleven places). Each has the plate it is fought on, cover markers on the board's cells (STAGE_SPEC 4.5: a marker, never snapped to the art), the way out, and the 3D kit Night Shift would stage there (CAMPAIGN.md P4, PR #102).
- **Every plate holds the board** (STAGE_SPEC 5.2), checked with `stage-contact.mjs`. Piritori and Brahenkenttä are new to fights and pass.
  - `karhupuisto-v01` ("not a battle floor") and `sornainen-docks-v02` (a perspective plate) are refused by the gate.
  - Suvilahti fights on the service yard as a marked stand-in.
  - Mäkelänsilta and Siltasaari have no plate that holds the board. They fight on a bare stage, and each names the plate it wants.
- **Where.** A door fight is fought at the door. A road fight is fought where it happens: arriving, the place arrived at; in transit, the place just left (the first of the two that has a place). Mission battles keep their authored arenas.
- **Who.** Each door and road fight names a side: the McCormicks' people, the Jade Lantern's people, or the locals.
  - The people are generated (COMBAT.md §7.1) from the fight's own key. A reload shows the same faces, and the next retaliation brings new ones.
  - A board shows first names, so no first name appears twice: not between two rivals, and not between a rival and your own crew.
- **What does not move:** the shape. Format, roles, cells, weapons, negotiation, casualties and the day's two fights stay the battle the door names. Only the place, the people, the objective ("Behind the market hall. Make the Jade Lantern's people back off, or leave on a tram from the stop.") and the withdrawal cost change.
- **Copy follows the place.** The fish stall, the yard van and the quay shift no longer name somewhere else. The McCormicks' retaliation says "Two of them", which is what the board shows.
- **Deploy lists.** `build-hub-cabinet.mjs` and `deploy.yml` now ship the story, doors, road, families and places JSON. Before this, a cabinet built by the tool booted without them, quietly.
- Cache: `app.js?v=37`, `places.js?v=1`, `v3.css?v=10`. Gates: `places.mjs` 183 (new, in gates.yml). `doors-browser` and `road-browser` now check where each fight is fought and by whom.

### Port

Ported in the same version. `PiritoriPlaces` (`godot/scripts/city/places.gd`) mirrors `places.js`. `ContentRegistry` loads and verifies `places-v1.json`. `BattleBuilder.build`, `entry_forecast` and `opponent_intents` and `FightManager.begin_canonical` take the staged definition. `app_shell._show_battle` stages door and road fights. Names come from the port's own `CrewGenerator`, as every generated name there does, so they differ from the web's; place, side and shape match. `test_story` +36. Godot's 3D fight stage does not draw a plate yet (ACT1_PLAN G13), so in Godot the place shows in the objective and forecast, not in the picture.

## v4.70 — 2026-10-21

**Toko Slomo acts, in cut card, behind his own counter.** Owner, 2026-10-21: *"Approved, put it in the game"*, and asked where, the paper Toko in the empty bar in place of the 3D speaker. That sets aside the 2026-08-24 3D-layer ruling for the counter scenes; Jaska and Arvo stay 3D.

- **The approved v02 Toko, cut and rigged** (`scene-toko-rig-v01`, about 60 KB). Hood, brows, eyelids, torso and both forearms turn on hidden pivots (ART_BIBLE §14.2) at a 10 fps pose rhythm, over `scene-toko-noodles-empty-v01`. The counter in front of his waist is cut from the empty bar itself, which shares v02's counter line. Anything his pieces uncover is the painted room, not a fill.
- **He acts on what you choose.** On arrival he dries the cloth round his fist, breathes, looks about and blinks, and 2.5 s later leans in and lowers his voice.
  - BUY INFO: he slides the note across and the till rings €120.
  - RISK SABOTAGE: he looks hard at the window and shakes his head.
  - EAT AND LISTEN: he talks.
  - LEAVE: he bows and waves the cloth.
- **The same stage serves Tokon Ramen and the after-service visit.** A bowl passes the note across with €6 on the till, and a weapon is a tap, a ring and a nod.
- **The room breathes:** steam off the pot, rain in the window, the street lamp and the tram's headlights. These are additive, STAGE_SPEC tier 0.
- **Reduced motion** draws the rest pose, which is the painting as approved, and nothing loops. The stage draws at most 12 times a second and stops when its canvas leaves the page. If the rig fails to load, the empty bar shows as before.
- Cache: `app.js?v=36`, `toko-stage.js?v=1`. Gates: `scene-content` checks the rig is registered, mounted and drawn over the empty bar, and `act1-scenes` waits for the Toko stage instead of the 3D speaker. `v3-playthrough`'s two Toko checks fail exactly as they did on main (QUEUE.md, scene_asset_id drift).

### Port

Godot still shows the 3D Toko at the counter. Porting means drawing the rig's eleven pieces (manifest `members[]`, with `x`, `y` and the `rig.pivots`) and the clip table in `web/js/v3/toko-stage.js` over the same plate. It is web-only for now.

## v4.69 — 2026-10-11

**Fight fixes: moving with purpose, shields that face the right way, and grief that stops.** Battle and movement fixes from #96–#99 and one new one. Stand-ins and the shared fight animation set are unchanged.

- **A fighter who steps, steps somewhere useful (#96).** Every possible step used to score the same, so a fighter who had decided to move picked a direction at random. It now prefers a cell it can attack from, otherwise one that closes the gap to the enemy.
- **An anchor shields the people behind them (#97).** The cover sat one cell toward the enemy instead of on the anchor's own back rank. Fixed in Godot, the Fight Module and Act I.
- **The whole board is open for a move (#98).** Godot's list of free cells still stopped at the old three rows, so the fight screen never offered the neutral strip or the far colour.
- **A step into the neutral strip can be queued (#99).** The fight offered that step and then refused it; the queue now asks the board whether the cell exists.
- **A fall is felt once (new).** Seeing a lane-mate go down costs one nerve. The morale check charged it again every round the body stayed on the ground, so one fall could slowly rout a whole lane. Each fall now costs its witnesses once, and a saved fight remembers which falls were already felt.
- Cache: `app.js?v=35`. Gates: `test_battle` 324 (one new check: a fall is witnessed once).

### Port

Godot only: the web fight has no witness morale, so the new fix has nothing to port. #97 landed in both builds; #96, #98 and #99 are Godot fixes (#98 also tidied the web scan).

## v4.68 — 2026-10-02

**Stand-ins are the only playable cast.** Owner: "Stand ins should be the only characters used until others are proven to work. Make this to all versions."

- Act I, Fight Module, Bear Path, Arena Laboratory and Night Shift now instantiate deterministic procedural bodies only. The old 2D battle dolls stay hidden while the 3D stand-ins mount, so no legacy character flashes between renders.
- The shared fight runtime no longer fetches F01/F02. Their meshes remain registered for inspection but are isolated on a page labelled **CANDIDATE REVIEW · NOT IN GAME**, which is no longer linked from the campaign entry.
- Godot builds the same kind of neutral procedural bodies directly. Its imported role registry remains review evidence, and `USE_APPROVED_CHARACTER_MODELS` is hard-off until a later, explicit production promotion.
- Cache: `render3d.js?v=12`, `app.js?v=34`, `v3.css?v=9`, shared `fight-module/main.js?v=35`, Night Shift `startup.js?v=9`.

### Port

Landed in both builds in this version. Character promotion is now a deliberate two-build change: a candidate must pass visual, rig, animation and in-game QA before either runtime may replace the stand-ins.

## v4.67 — 2026-09-30

**The families' standing (H5).** The Long Game H5, greenlit 2026-09-29. Owner answer 27 (2026-09-30), "Let's forget postin people on the corner, that seems to advanced at this point": corners (H4) are shelved, and standing is built on its own.

- **A ladder you can read.** `content/families-v1.json` holds six rungs: Friendly (≥ 2), Neutral, Wary (−1), Insulted (−2), Retaliating (−3), Vendetta (below that). The four lower rungs are GDD §16.8's. The rung is read off `relationships.mccormick_family` and `relationships.jade_lantern_network`, which choices, doors and fights already move. The ledger shows a card per family: its rung, the number, what that rung does, and its ground. The police are not a family.
- **Doors follow standing.** A Wary-or-worse family's doors are never on the board. A Friendly family's work is always on it. With both families neutral, the board rolls exactly as v4.65 did (gated).
- **The night settles it.** `standing.js` `settleStanding`:
  - Insulted raises a restitution demand, once per fall. Pay €80, pay in a name, work it off for the Jade Lantern, or refuse and slip lower.
  - Retaliating warns you one night, in the city memory and on the card, then comes the next night. Pay €120, stand with the crew in a fight (it needs `fighters>=2` and `fights-today<2`; win it and they think better of you, lose it and they take your stock and add debt), or let them take it.
  - Vendetta comes every night.
  - One event a night; a second family waits its turn.
- **Repeatable triggered events.** A road event with `repeatable` can be raised again by `forceRoad`; everything else is still seen once. A road fight can carry its own stakes (`fight.win` / `fight.lose`), applied when the fight ends.
- `road.js` v5, `doors.js` v3, `standing.js` v1, `app.js` v33, `lantern.css` v10. Gates: `standing.mjs` 74 (new), `standing-browser.cjs` 22 (new: desktop and phone, a bill after the night you insult them, paying it, a warning, then the retaliation), `road.mjs` 360 (the four new events).

### Port

Godot: `families-v1.json` (synced), `standing.gd`, doors filtered and favoured by standing, the night settlement, `repeatable` in `force`, road-fight stakes, and the family cards in the ledger.

**Status: landed in Godot 2026-09-30** (branch `godot/h5-port`). `families-v1.json` is synced and verified by `ContentRegistry` (each family is a kept relationship, stands on real anchors and names repeatable road events). `PiritoriStanding` (`scripts/city/standing.gd`) is `standing.js`: `rung_of`, `standing_of`, `standings`, `door_allowed`, `door_favoured` and `settle`, families walked in canon order, the bookkeeping saved under the web's `standing` key. Doors drop a Wary-or-worse family's templates and roll `door:favoured` only when a Friendly one exists. `GameState.advance_block` settles standing after Kello's cut when a night ends and raises the event with `PiritoriRoad.force`, which now lets a `repeatable` event come again; `PiritoriRoad.fight_effects` pays a road fight's own `fight.win`/`fight.lose` when it ends. The warning shows on the rail the morning it arrives and on the family's card while it stands; the port has no city-memory log, so it is not written to one. MISSIONS carries the family board (rung, number, effect, ground, warning, the police line; UI words in en/fi/ja within the committed glyph subset, canon text in English). `tools/web-reference.mjs` adds the ladder, 420 door boards under standing and three runs of nights, and walks the chapter with the families loaded, as the game does; test_story (359) and test_shell (365) hold the port to them.

## v4.66 — 2026-09-29

**Aatami fights first, then the crew does (H6.1).** Owner answer 24: "Aatami fights in first fights and then has minions do fighting" (COMBAT.md §9.9.1). Owner: "continue the build."

- **Aatami is in canon.** `content.protagonist` gives him a fighter record: named, so he has no career ceiling. He has a condition like anyone who fights. He is never left critical, because the story is about who he sends.
- **He fights while he cannot field a crew of three.** `fighters()` puts him on the board first, then the crew. With one hire he makes the second fighter; alone he cannot take a two-a-side fight, and the card says "needs 2 who can fight".
- **He steps back for good.** The first fight after he has three crew, he stays at the edge of the board: a one-time beat in the fight log and a toast (`memory:aatami-stepped-back`). After that he stays out, even short-handed. The threshold is `steps_back_at_crew` (3), provisional until owner question 26 is answered.
- **`fighters>=N` is a new requirement:** who can take the board. Every fight choice uses it: two mission battles, two road fights and four doors. `deployed-crew` keeps meaning crew with you, so the Brahenkenttä watch still needs someone else to watch the vans. Door escalation counts fighters too.
- The 3D fight shows him as the generic hired-hand figure, because he has no model or head art yet.
- `state.js` v9, `doors.js` v2, cascaded. Gates: `aatami.mjs` 18 (new), `aatami-browser.cjs` 16 (new: desktop and phone, Aatami in front with one hire, a closed fight alone, the step-back beat with three).

### Port

Godot: `protagonist`, `aatami_fights`, `step_back_if_ready`, `fighters`, the `fighters>=N` requirement, the fight lineup and the step-back beat, no critical for Aatami, and escalation counting fighters.

**Status: landed in Godot 2026-09-29** (branch `godot/h6-port`). Canon is re-synced (the eight fight choices now read `fighters>=N`). `ContentRegistry.protagonist()` is `content.protagonist`, and `crew_member`/`has_crew` resolve `aatami` to it as `crewRecord` does, so he is named, has no career ceiling and keeps his authored name. `GameState` gains `aatami_fights` (the roster holds nobody the police took, so its size is the web's recruited-not-missing count), `step_back_if_ready` (remembers `memory:aatami-stepped-back` and returns the canon beat) and `fighters`, and the `fighters>=N` requirement. The shell steps him back before the lineup of any real fight, fields `fighters()`, and opens the fight's log with the beat (a line under the round through the first round); a refusal reads *needs N who can fight* (en/fi/ja, within the committed glyph subset). Door escalation counts fighters. On the board he is the generic fallback: the runner standee in 2D, the hired hand in 3D, with no portrait asked for. Not ported, because the port has no per-person campaign condition: the web's `crewStatus` entry and the courtyard's critical status, which the Godot fight never sets on anyone. `tools/web-reference.mjs` adds seven lineups and a one-hire escalation case, and test_story holds the port to them.

## v4.65 — 2026-09-29

**A ten-day chapter of spine and doors (H1 + H2 of The Long Game).** Owner, 2026-09-29: "Go ahead" on design/H1_H2_PLAN.md, and answer 23: "Fights everyday, depending on the mission. Maybe 2 per day."

- **H1, ten days.**
  - Chapter 1 runs days 1–10: 20 blocks, 17 encounters. Days 1–7 are unchanged. Days 8–10 add three spine beats:
    - *The Man Who Stayed*, day 8 at Piritori. Kello's reckoning, read from how the Thursday Tram was answered.
    - *The Families Keep Books*, day 9 night at Linjat. A family calls in what it thinks you owe, read from standing.
    - *The Shipment*, day 10 night at the new Sörnäinen quay site.
  - The other three blocks of days 8–10 are doors.
  - The debt payments stay on days 4 and 7.
- **The shipment is on the schedule.** It is no longer a button in the ledger. Once the chapter goal is met, run it for its €400 stake, and it goes clean, messy or lost as before. If you can't run it, the boat leaves without you (the new outcome `missed`). You can also sell your slot to the McCormicks. Either way the chapter closes.
- **Pasila is a look ahead (H8).**
  - Day 7's four choices at Jaska's no longer end the game: `forecast-ending:best-match` records `memory:pasila-forecast:<id>` and the run goes on.
  - After day 10 the game shows *Chapter 1 closes — to be continued*: the operation's outcome, H7's *Into chapter 2* list, and *Where this road points*, the Pasila ending the run is heading for (`forecastEnding`, pure).
  - "Start a new ten days" replaces seven.
- **H2, doors.** `content/doors-v1.json` holds 14 templates across six kinds (gig, pickup, sale, favour, watch, hit). Each has who offers it, where, a risk, a briefing with three steps and the stakes, things to look at, and choices in the ordinary grammar. `doors.js` is new and pure:
  - A free block offers 2–3 doors, rolled once from the save and kept, so a reload shows the same board. No kind repeats before every kind has had a turn.
  - Each door is pinned on the map. Taking one makes it the block's encounter at its anchor, with that anchor's scene. You walk there, do it, and it costs the block.
  - A door is taken once a chapter.
  - A *late* door opens only at night and closes when the block clock passes 22:00.
- **Answer 23: fights every day, at most two.**
  - Four doors can become a fight: two hits, a pickup and a sale. A fight depends on the job, not only on "hit".
  - While fewer than two fights have happened today, every door block offers at least one of them.
  - A fight choice needs a crew and `fights-today<2`. Every real fight counts toward the day (`recordFight`), so a road fight counts too.
  - A door fight has no mission behind it; win or lose pays the door's own stakes (`fight.win` / `fight.lose`).
  - Days 1–7 keep their authored rhythm until H6.
- **Answers 24 and 25: fights are central, and bad deals escalate.**
  - Nine doors now carry a fight. Ten choices are bad deals with `escalates` (skimming, looking inside, staying too long, a false name, selling what you saw), each at 20–50%, printed on the card as *can go bad · N%*.
  - On a bad roll (deterministic, `escalation()` in doors.js) the door's own fight starts if the crew is there. If it is not, the door's losing stakes are paid.
  - Nothing escalates past two fights a day, and every door keeps a safe way out.
  - Answer 24, "Aatami fights in first fights and then has minions do fighting" (COMBAT.md §9.9.1), is recorded. City battles do not yet put him on the board; that is H6's first item.
- `state.js` v8, cascaded: `currentSchedule` resolves a taken door, and the new requirements `fights-today` and `chapter-goal-met` exist. The effects `forecast-ending`, `chapter-ending:attempt` and `chapter-ending:missed` are added.
- Gates: `doors.mjs` 692 (new: canon, offers, the late rule, taking, two fights a day, escalation, the beats, the look-ahead ending, a whole ten-day chapter), `doors-browser.cjs` 36 (new: desktop and phone, a door taken, walked to and done, a door fight, and a bad deal going bad with and without a crew). `chapter-browser.cjs` is now 20: the shipment is a real tap on day 10's night, and the chapter-close screen is checked. `v3-state` walks the authored week and no longer expects an ending. `validate-slice` expects 10 days, 20 blocks and 17 encounters.

### Port

Godot:
- `doors-v1.json` (synced), `doors.gd`, days 8–10 and the three beats.
- The shipment on the schedule, with the `missed` outcome.
- `forecast-ending`, and the chapter-close screen with *Into chapter 2* and *Where this road points*.
- `fights-today` and the daily count.
- A door fight paying the door's own stakes.
- Escalation (`escalates`, rolled with the label `escalate:<door>:<choice>`), and the *can go bad* tag.

**Status: landed in Godot 2026-09-29** (branch `godot/h1h2-port`). `doors-v1.json` is synced (and `--check`ed). `scripts/city/doors.gd` is `doors.js`: the same `door:` roll labels in the same order, offers kept in `GameState.doors` under the web's key and shape, a taken door registered as the block's encounter (re-registered after a load) and standing at its own anchor. `GameState` gains `current_schedule`, `current_day`, `fights_today`/`record_fight` (`fightsByDay`), the `fights-today` and `chapter-goal-met` requirements, and `forecast-ending`, `chapter-ending:attempt` and `chapter-ending:missed`, with `forecast_ending` in the web's order. On screen: a door board heads the city rail on a free block (kind · from · where, title, premise, three steps, risk/fight/late tags, stakes, TAKE), each door pinned on the map, CHOOSE A DOOR as the lit step, the door briefed in its scene, a door fight recorded as such (no mission, the door's stakes on the result), and answer 25's bad deals: *can go bad · N%* on the choice, the `escalate:<door>:<choice>` roll taken before the block turns, the door's fight with a crew or its losing stakes alone. The ledger no longer carries the shipment button; after day 10 the city shows CHAPTER 1 CLOSES · TO BE CONTINUED with INTO CHAPTER 2, WHERE THIS ROAD POINTS and START A NEW TEN DAYS. `tools/web-reference.mjs` now records 90 door boards, five chains of takes, 540 bad-deal rolls and a whole ten-day walk, and test_story holds the Godot build to all of it.

## v4.64 — 2026-09-29

**The chapter turn (H7 of The Long Game).** Owner, 2026-09-29: "good to go in your order", with H7 first. Answer 21: time keeps the web rule, so the block turns only on a story beat, a door or nightfall, never on a trip or a trade. Answer 22: weapons carry; cash and produce need not, and each chapter opens on a standard stake. "Let's test these."

- **`chapter_turn` in canon** (`content/era1-slice-v1.json`) gives one word per thing:
  - `stake`: cash opens at €160.
  - `reset`: stock, and mission unlocks, which are re-earned.
  - `carry`: gear, crew, standing, contacts, built upgrades, debt, favours owed, markka, the exit fund and memories.
  - It is the GDD persistence table of 2026-08-22 made data: what you built persists, what you were granted does not. Temporary help is dropped.
- **`chapter.js` (new, pure).** `turnPlan` reads the save and changes nothing; `turnChapter` applies the rules and is the only writer. `turnChapter` opens the next chapter's goal and resets the chapter's own count, so the threshold counts this chapter only. It leaves `memory:chapter-turned:N`. Flipping a rule in the data flips the turn; the gate checks both directions.
- **On screen.** After the Sörnäinen shipment, the chapter panel lists *Into chapter 2*: each row's value now → next, and whether it carries, resets or goes to the stake. It is shown, not applied: chapter 2 is not authored yet (H1+H2 is next), and the panel says so.
- Gates: `chapter.mjs` 41 (new) and `chapter-browser.cjs` 16 (new: the shipment is a real tap, desktop and phone). The existing node gates are unchanged and green.

### Port

Godot: the same `chapter_turn` rules and turn (plan reads, turn writes, `memory:chapter-turned:N`), the *Into chapter 2* list after the operation, and answer 21: a ledger trade no longer spends a block.

**Status: landed in Godot 2026-09-29** (branch `godot/h7-port`). `scripts/city/chapter.gd` is `chapter.js`: `turn_plan` reads the save against `chapter_turn` in canon and changes nothing; `turn_chapter` is the only writer (carry/reset/stake, the next chapter's goal, progress counters to zero, temporary crew dropped, `memory:chapter-turned:N` in the memories, which `has_flag` reads as the web's flag). It replaces Godot's older `begin_next_chapter`, whose ledger (cash to zero, flags cleared, gear decayed, day jumped) predated answer 22, and the chapter is no longer derived from the day, so a turn cannot be undone by the next block. After the shipment the market rail lists INTO CHAPTER 2 (label, now → next, carries / resets / standard stake) and says chapter 2 opens in a later build; there is no way on until chapter 2 is authored. Answer 21: `execute_offer` no longer calls `advance_block`, and the trade button no longer says it costs a block. Tests: test_story mirrors `chapter.mjs` (including a flipped copy of the rules), test_spine's ledger runs the real ending and turn, test_shell presses the shipment and reads the list, and both spine and shell assert a trade turns no block.

## v4.63 — 2026-09-28

**Kello's cut pays, and the network carries the Thursday Load.** Owner, 2026-09-28: "1-4 go ahead". Item 2: the cut pays weekly, with the growing risk the pitch promised. Item 3: more road events tied to the Thursday Load through the network of odd Kallio people.

- **The cut.** "Take a cut and keep quiet" pays €60 now and €30 at every night's settlement after, counted on the square. The seven-day slice compresses Kello's Thursdays into nights. From the second payment, each payment risks the McCormicks finding out. The roll is deterministic from the save, and the chance is 35% × the number of risky payments so far. When they find out, the story raises a road event, *They know about Thursdays*. Pay them off (€100, which needs the cash), give them Kello (McCormick +1), or stand with the crew (a road fight, which needs two crew; winning keeps the cut). Paying and giving end the cut. `story.js` `settleCut` holds the rule, and `app.js` `advanceAndSettle` runs it after every block that ends a night.
- **Story-triggered road events.** An event with `trigger` is never rolled on the road; `road.js` `forceRoad` raises it. `road.js` is now v2.
- **Five network events** (25 in all), each gated on a Thursday Load flag so they arrive in story order:
  - The bottle collector: the pram is at Kurvi at 20:40 every Thursday (new clue).
  - Kello asks the time: his watch runs five minutes fast, on purpose (new clue).
  - A McCormick cousin paying for names.
  - The busker changes key before a police sweep.
  - The man from table two: "somebody has bought you" (the Case File 03 hook).
- The case board has 10 clues now: two new, non-key.
- Gates: `story.mjs` 63 (the cut pays, is deterministic, is found out sooner or later, and paying or giving ends it; a triggered event never rolls), `road.mjs` 292, `story-browser.cjs` 30 (10 clues). The rest are unchanged and green: readability 86, opening 56, next-step 57, M1 71, M2 47, header 62, road 38.

### Port

Godot: the cut (`thursday-cut` / `cut-ended`, `state.cut.payments`, €30 per night, discovery 35% × n from payment 2, the same FNV roll labelled `kello-cut:<n>`), the story-triggered road event (never rolled), and the five network events plus two clues (data).

**Status: landed in Godot 2026-09-29** (branch `godot/h7-port`). `PiritoriStory.settle_cut` is `settleCut`, saved as `cut: {payments}` under the web's key; `GameState.advance_block` settles it once a night block has ended (the web's `advanceAndSettle`), and a found-out cut raises the event through `PiritoriRoad.force` (`forceRoad`), which the road guard opens on the next screen. The city rail says "Kello's cut, counted on the square" for the block it landed in (en/fi/ja). `tools/web-reference.mjs` now walks the web's cut night by night and test_story holds every payment, roll and discovery to it (found out at block 4 on the reference save). The five network events and two clues arrived through sync earlier.

## v4.62 — 2026-09-27

**The Thursday Load.** Owner, 2026-09-27: "Go ahead" on the greenlight list G1–G7 (design/STORY_PITCHES.md, pitch page *The Thursday Load*). Somebody on Piritori is selling the same Thursday load to both families. The vans are theatre; the load rides the 3.

- **G1, the ground.** The Jade Lantern front moves from the McCormick yard's anchor (Linjat) to Hakaniemi, so the families no longer share a doorway. Mei Lan's lunch is at Hakaniemi, and pushing her back door heats Hakaniemi. The McCormicks stay at Siltanen / Linjat, Toko on Vaasankatu, and Piritori belongs to nobody.
- **G2.** On day 1, "Ask who keeps watching" names the man who stays through two trams: Kello (`flag:kello-named`).
- **G3.** A new visit, *Brahenkenttä, Thursday*, opens at Harju after Toko's night. Count the vans, as Toko does, or send someone after the vans and watch the tram yourself: the load goes onto the 3 in a pram full of radios, car 41 (`memory:saw-the-tram`, which needs one crew member with you). It follows the visit rule and records only memories.
- **G4.** The two men at the bear are McCormick buyers who paid for a Thursday load. Naming the empty van tells them they were sold air (`flag:mccormicks-know-skim`).
- **G5.** Mei Lan's invoice is the same invoice twice (`flag:duplicate-invoice`). The courtyard envelope is in Kello's handwriting, and settling the account, even partly, keeps it (`flag:kello-receipts`).
- **G6, the Thursday Tram.** It opens at Piritori once 2 of the 3 key clues are found (the tram, sold air, Kello's receipts) and is answered once. Sell Kello to the McCormicks (+€250, McCormick +2, Jade −2). Take a cut (+€60 and an obligation to Kello). Take the tram route (+2 packs). Or give it to Toko (Toko +2, intel +2). It never turns the block.
- **G7, briefings and the board.** The ledger's one-line mission memory becomes **What the week asks**: every mission as a briefing with its premise, its real steps (verb, place, the other way), its stakes in words (clean / partly / lost, read from the mission's own effects), whether it can become a fight, and what it plants. A mission is briefed once its opening scene is next, revealed or played; until then it is a title. The **case board** lists all 8 clues: found ones on paper, missing ones as a "?" with a hint, the key ones marked, and where the case is waiting.
- `content/act1-story-v1.json` holds the woven words. `web/js/v3/story.js` is pure: a clue is found when its flag is in the save, so the board can never claim what the player did not do.
- Gates: new `web/test/story.mjs` (49: every clue is earned by some real effect, every mission has a briefing with its real steps, and a play-through earns the clues through real choices and resolves each ending once without turning the block) and `web/test/story-browser.cjs` (30: briefings, the board, the Harju visit, the case at Piritori unlit, selling Kello). Readability 86 (the case screen too). M1 71, M2 47, next-step 57, header 62, road 38, opening 56. Godot spine 264, locale 21, shell 149, playthrough 72.

### Port

Godot: the canon moves on its own (the Jade front at Hakaniemi, the new visit, the new flags). Web-only for now: load `content/act1-story-v1.json`; mission briefings and the case board in the ledger (clue = flag in the save); the Thursday Tram at Piritori, answered once, with no block advance.

**Status: landed in Godot 2026-09-28** (branch `godot/road-sound-story`). `content/act1-story-v1.json` is synced; `scripts/city/story.gd` is `story.js` (a clue is its flag in the save; `memory:` flags read the memories). MISSIONS opens the week's ledger (`scenes/story_ledger.gd`): every mission as a briefing with its premise, real steps (verb, place, the other way), stakes in words read from its own effects, whether it can become a fight, and its plant; beside it the case board, all 8 clues (found on paper, missing as "?" with the hint, KEY marked) and where the case waits. The Thursday Tram is an unlit CASE button at Piritori once 2 key clues are found, answered once, never turning the block. Two gaps had to close for the canon to "move on its own": the port had no optional visits (now `scripts/city/visits.gd`, so the Brahenkenttä visit earns `memory:saw-the-tram`), and its battles never applied their mission's effects (now `GameState.settle_mission_battle`, once per mission, so the courtyard earns `flag:kello-receipts`). The requirement grammar fix under v4.58 makes Name the empty van (`flag:mccormicks-know-skim`) takeable. Briefing and clue words are content and read in English, like all prose; the ledger's own words are en/fi/ja.

## v4.61 — 2026-09-27

**Toko Slomo per the GDD, on Vaasankatu.** Owner, 2026-09-27: answer 13, "Toko Slomo at the restaurant? Check the GDD for him"; answer 16, "Vaasankatu".

- **Tokon Ramen is on Vaasankatu again** (DESIGN_LOCKS §9.2). The map site, Toko's day 3 schedule entry and the scenario atlas all moved back, and the Godot map puts the noodle bowl on Vaasankatu again. It is still open from day one, one stop from Piritori.
- **The counter sells information, not gear** (GDD §14.3: "insider fragments, introductions and uncertain sabotage wagers"; §7.4: "Toko Slomo unlocks price ranges and information purchases"). A bowl (€6, one per block) buys a price range for the best place to sell that you have no range or quote for. It shows on the board as "Toko, N blocks ago". It is a range, never a quote. It ages like anything you saw yourself, and it never counts as having been there, so it fades to nothing after 12 blocks. Toko says it aloud with the band. `web/js/v3/toko.js` is pure; the board (`board.js` v3) learned "heard".
- **The Piritori street seller keeps the gear and the fence** (GDD §10.2), now with a face: STREET SELLER · GEAR opens the square's own screen. Neither button is ever lit, so the next step stays the one lit thing.
- **Toko also sells early weapons** (owner, 2026-09-27: "Slo-mo can sell early weapons as well"). The bat, baton, pipe and folding knife are sold under his counter at the street price. The first handgun stays with the street seller and his day 5 scene.
- The arrival now reads "steps off the 3 at Piritori … Up Vaasankatu the Tokon Ramen sign flickers."
- **Locked-progression note:** GDD §7.4 orders Toko's ranges after the first recruit mission. The owner's newer direction ("Toko can be the first shop area") opens the bowl on day one. The first stock and first weapon still come from the Piritori street seller.
- Gates: new `web/test/toko.mjs` (25). `opening.cjs` 56 (the street seller on day one, travel to Vaasankatu, a bowl, the board marks it). `readability.cjs` 74 (the street seller and the counter before and after a bowl). M1 71 (the Toko visit is back at Vaasankatu). Next-step 57, M2 47, header 62, road 38. Godot spine 264, shell 149, playthrough 72.

### Port

Godot: Tokon Ramen at Vaasankatu (from canon). A bowl buys a range: save `heard[anchor] = block` and `tokoBowlAt`, show "heard" on the board at RANGE with the same decay (visited floor rules), and never mark the place seen. The street seller at Piritori keeps gear and fence.

**Status: landed in Godot 2026-09-28.** The port had no board, so it got one: `scripts/city/market_model.gd` is `market/model.mjs`'s offer, decay and present (xmur3 + mulberry32 in unsigned 32-bit, so prices match the web to the cent) and `scripts/city/board.gd` is `board.js` v3 with "heard"; `seen` is recorded on a journey, an encounter and a trade, and `footprint` on a trade. The board is in the market ledger (MISSIONS → THE BOARD · WHAT YOU KNOW): a heard row reads RANGE, "Toko, N blocks ago", ages like a sighting and is never a visit. `scripts/city/toko.gd`: a bowl is €6, one a block, and buys the best sell price you have no range or quote for (Mäkelänsilta on day one, as on the web), saved as `heard[anchor]` and `tokoBowlAt`; the early weapons (bat, baton, pipe, folding knife, signal flare) sell at the street price, never a gun. The counter is an unlit TOKON RAMEN door on Vaasankatu with Toko behind it; the Piritori STREET SELLER · GEAR screen keeps the shop and the fence. BACK TO THE STREET is the one lit action on both.

## v4.60 — 2026-09-27

**Tokon Ramen, a noir arrival, and more of the road.** Owner, 2026-09-27: answer 11, "Yes keep making more" (road events); answer 12, "Kallio Noir mystery and need to make some profits. Dirty and dingy setting with some weird NPCs" (the arrival); and "Make the Tokon Ramen shop appear at the Piritori area or a similar spot near. Toko can be the first shop area."

- **Tokon Ramen is the first shop, at Piritori, open from day one.** Toko's shop moved from Vaasankatu to the Piritori anchor, the Vaasanpuistikko corner of Vaasankatu. It is renamed Tokon Ramen and opens at the start. His day 3 night beat and his after-service visit happen there now. Piritori's gear shop and fence were already there with no face; now they are Toko's counter. The counter shows the scene with Toko behind it, one line from him per block, gear under the counter, what he buys from you, and BACK TO THE STREET. The TOKON RAMEN · GEAR & GOSSIP button at Piritori is never lit, so the next step stays the one lit thing. This is canon: the map site, the schedule entry and the scenario atlas all moved together.
- **The arrival is Kallio noir.** The street is grimier: a sodium-brown sky, a grime film, a bin bag at the stop, and a puddle holding the tram's light. The TOKON RAMEN sign flickers across the square. The man in the fur hat waits at the stop, rimmed in the sign's red so he reads. The lines are "It has rained for a week and the gutters have given up.", then the money, the debt and the first payment (€75 on day 4, read from the settlement rather than typed), then the man at the stop. A full-screen `mix-blend-mode` grime layer was tried and removed: under a software renderer it made every frame so slow that the SKIP button never read as stable.
- **Ten more road events (19 in all), in the same register.** Tier 0: the pram full of radios, the man in the fur hat on the tram ("Forty-one."), the bottle collector, steam from a basement sauna, and a kiosk that never pays out. Tier 1: a van idling with nobody in it (Toko counts vans; now so do you), four bars on an accordion (a lookout), someone asking for Aatami in markka, a buyer in a good coat paying a €30 deposit (an obligation), and the last night bus. None repeat. The pool is topped up as the story grows.
- Gates: `road.mjs` 214 (it now also understands `obligation:`), `opening.cjs` 46 (the noir lines, and Tokon Ramen open on day one, unlit, buying costs money, back to the street), `readability.cjs` 68 (the ramen screen is judged too), M1 71 (the Toko visit is reached by travelling to Piritori), visits (the "elsewhere" check uses Siltasaari), playthrough (Toko's night is at Piritori). Next-step 57, M2 47, header 62 and road-browser 38 are unchanged.

### Port

Godot: the canon moves on its own (the site and schedule anchor are `piritori`), but `map_style.gd` still gives Vaasankatu the NOODLES icon; move it to Piritori. Add a Tokon Ramen counter at Piritori (the shop and fence Godot already has there) with Toko's per-block line (`TOKO_LINES` in app.js). Rewrite the arrival lines and add the sign and the man in the fur hat. Road events: 19 now, and the grammar gains `obligation:`.

**Status: landed in Godot 2026-09-28**, as v4.61 left it: the bowl is on Vaasankatu again. Toko says one line a block (`toko.line_0`-`9`, en/fi/ja); the arrival has the sign, the man in the fur hat, the bin bag and the puddle; all 19 road events load and `obligation:` is understood.

## v4.59 — 2026-09-27

**Sound, and the arrival.** Owner, 2026-09-27: answer 7, "yes" to sound (a tram bell, the till, street rain); answer 8, "sure, setting up" for an arrival when a run begins.

- `web/js/v3/sound.js`. Everything is synthesised; there are no audio files. Every voice goes through one master gain. The bed is rain and the city's low hum, with a distant tram bell every 22–48 s. There are four sounds on top of it: the till when cash moves (a bright ring when money comes in, a lower one when it goes out), footsteps on a journey, a low sting when the road stops Aatami, and brakes then the bell for the arrival. Sound wakes on Begin or Resume; nothing plays before a tap. The pause menu has a **SOUND · ON/OFF** switch. It is remembered, and OFF closes the whole audio graph rather than turning it down. A browser without WebAudio gets silence, never an error.
- **The arrival.** A new run opens on the 3 tram pulling into Piritori in the rain, drawn in CSS with no image. The doors open and Aatami steps off, lit by the tram windows on one side with a cold rim on the other. Three lines read "Kallio, 2003. Night, and raining." / "The 3 comes down Helsinginkatu and stops at Piritori." / "Aatami steps off with €160, 300 mk and a debt of €350" (read from the save). SKIP, any tap or any key ends it at once, and it ends by itself after about 8 s. It plays neither on Resume nor with `?skip` (Eeri's convention, which the gates use). Under reduced motion it is one still frame. It never changes the save. Afterwards the next step is lit.
- **Landscape phones no longer scroll sideways.** The header was 920 px wide at 844×390 and 915×412: v3.css's 220 px and 300 px column floors, the day card and four 44 px buttons did not fit, so a phone zoomed the whole page out. Between 761 and 980 px the floors are gone and the wordmark and cards shrink instead. The header-fit gate now covers 844 and 915 (62 checks).
- Gates: new `web/test/opening.cjs` (34 checks). It covers desktop and phone, button, tap and key skips, ending by itself, Resume and `?skip`, the save unchanged, one lit step afterwards, sound on through the master gain, OFF stops everything and is remembered, and the reduced-motion still. Every other browser gate now loads `?skip`.

### Port

Godot: an arrival scene on New Game (not Continue), skippable by any input, ending by itself, with the same three lines built from the save. Add a synthesised or bus-routed ambient bed plus the till, steps, sting and bell cues on the same triggers, a single master bus, and a persisted SOUND switch in the pause menu.

**Status: landed in Godot 2026-09-28.** `autoload/sound.gd`: every sound is computed into an in-memory `AudioStreamWAV` (seeded noise, no audio files) and plays on the Master bus: the rain-and-hum bed with a far bell every 22-48 s, the till (bright in, low out) when the header's cash moves, steps on a journey, a sting when the road stops Aatami, brakes then the bell for the arrival. SOUND · ON/OFF is in the ≡ menu, remembered in `user://piritori-settings.cfg`; OFF frees every player and mutes the bus. The arrival (`scenes/arrival.gd`, the street drawn in code by `scenes/kallio_street.gd`) lies over the city on a new campaign only (`GameState.arrival_due`, never saved, cleared by a load; a debug deep link skips it): SKIP, a tap, a click or a key end it, it ends by itself after 9.5 s (6 s held still under `?still`), the money, markka, debt and first payment are read from the save and content, it never touches the save, and afterwards the next step is lit. The port has no Continue yet, so every launch is a new game. The landscape-phone header fix is web CSS and has no Godot counterpart.

## v4.58 — 2026-09-27

**The road.** Owner, 2026-09-27 (DESIGN_AUTHORITY answers 2, 4, 6, 9, 10): travel should feel natural; things happen in transit and on arriving; about every third or fourth journey; a surprise for now; each costs a bit of time; the first ones are Aatami meeting dealers and doing low-end gigs, and bigger contacts and money come later.

- `content/road-events-v1.json` holds nine events. Tier 0 is low-end hustle: a kid selling badly on Hämeentie, a €15 bag carried three stops, a ticket inspection, the kiosk regular, another seller on the corner. Tier 1 opens with a recruit or at story block 6: a torn pocket, an old classmate behind a bar, a €40 McCormick job, and the underpass. The underpass can become a fight.
- `web/js/v3/road.js` holds the rules, and they are pure. Nothing fires before story block 2. Then the third journey since the last event fires on a coin flip and the fourth always does. The roll is deterministic from the save, so a reload replays the same road. Each event is seen once, and higher tiers come first once they open.
- **A surprise:** the journey preview says nothing about the road. Its copy now promises only what still holds: the walk costs no money and does not turn the block.
- **A bit of time:** every choice shows its minutes (+10 MIN … +60 MIN, or NO TIME). The day card's clock reads later (DAY 2 · NIGHT · 21:00). D002 is still open, so minutes never turn a block; a new block starts on the hour.
- **Refused, never hidden:** a choice you cannot take is shown and says why ("needs 2 crew with you", "needs a pack on you"). Every event has an open way out.
- **A road fight** is the ordinary battle marked `road`. It reports to no mission and does not turn the block. Injuries, arrests, loot and careers apply as in any fight. For now it borrows the Karhupuisto 2v2 scene; the underpass needs its own art.
- A pending event survives a reload and blocks nothing but itself: the ledger waits until it is answered.
- Gates: new `web/test/road.mjs` (119 checks, bare node: content grammar, gaps of 3 or 4 with a mean between 3 and 4, determinism, no repeats, tiers, requirements, pay, minutes, reload, the fight) and `web/test/road-browser.cjs` (38 checks, desktop and phone, real taps). The readability gate also judges the road screen now (56 checks). M1 now expects the journey counter and no event on day one (71 checks); M2's copy check follows the new preview line.

### Port

Godot: load `content/road-events-v1.json` and apply the same rules: gap of 3 or 4 after story block 2; a deterministic roll from contentId|block|journey count (FNV-1a, the same as `deterministicRoll`); once each; highest open tier first. The rolled phase is `transit` or `arrival`, and `any` fits either. Show a road screen with each choice's minutes and any refusal reason. Add minutes to the current block's clock only; they never turn the block. A road fight has no mission and no block advance. Save `road: {journeys, since, seen, pending, minutes, minutesBlock, last}`.

**Status: landed in Godot 2026-09-28.** `scripts/city/road.gd` is `road.js`; the roll is `GameState.deterministic_roll`, FNV-1a over contentId|block|label bit for bit, and the road is saved under `road` in the web's shape. The road screen stands the event on the drawn street (the 3 at the stop on the way, the place's own stop on arriving) with ON THE WAY · A → B or ARRIVING · B; each choice states +N MIN or NO TIME, and a choice you cannot take is shown, disabled, with the reason in words ("needs 2 crew with you", "needs a pack on you"). Answered, it says what it cost and NOW HH:MM with one lit CONTINUE, and the header reads DAY 02 · DAY · 10:10. A waiting event is the only thing that opens (every command and END DAY route to it) and survives a reload. A road fight is the ordinary battle marked as a road fight: no mission, no block. The requirement grammar had to grow for it: `flag:`, `relationship:`, `obligation:`, `deployed-crew`, `crew-role:` and `crew-critical` were all read as unmet or zero, so several authored slice choices could never be taken in Godot. Gate: `tests/test_story.tscn` replays 34 journeys against `tests/fixtures/web-reference.json`, which `tools/web-reference.mjs` writes by running the web modules themselves (CI re-runs it with `--check`). Godot gates: spine 264, locale 21, shell 237, battle 292, battle UI 29, playthrough 72, story 136.

## v4.57 — 2026-09-27

**The first two minutes always offer one next step.** The owner delegated the target ("You tell me and let's see how far we are"). It is written and measured in `design/FIRST_TWO_MINUTES.md`.

- **Measured on v4.56:** 3 of 11 opening steps on desktop and 5 on a phone had no lit action in view. Every time the story moved the lead, the copy said "go to the newly highlighted anchor" and offered no button.
- **The next-step bar** is pinned above the command bar on the route screen and holds exactly one lit action derived from the state: ENTER the encounter at the lead, TRAVEL TO the lead when away (this plans the journey), TRAVEL when a journey is planned. It only routes to the ordinary actions (`nextStep()` in `app.js`), and a stale step does nothing. The side panel's own buttons stay, unlit. The opening is one step shorter.
- **A new screen starts at its top.** Coming back to the map used to land mid-page. The phone encounter's scene takes a third of the screen, not half, so the choice arrives by the first scroll. The phone header is lighter.
- **Money moves:** the cash card counts to the new value, pulses, and names the change (+€68 / −€45). It shows a still value under reduced motion. This is presentation only; the value shown at rest is always `state.cash`. The pill sits over the "€" label on a phone, so the label steps aside while it is up and the pill removes itself when it ends (the readability gate caught the overlap in CI, where the pill was still up when the ledger was measured).
- **Plain words:** "Travel to Siltasaari"; "PUBLIC ANCHOR" is gone from the panel.
- New gate `web/test/next-step.cjs` (57 checks, in CI) at phone, landscape phone and desktop:
  - exactly one lit action in view at every route step, and it is the next step;
  - planning through the bar changes nothing;
  - arriving is free (D002);
  - €183 and "+€68" at the sale.
- Cache: `app.js?v=20`, `lantern.css?v=2`.

### Port

Godot: a presentation handoff. Its rail should end with one lit action derived the same way: ENTER at the lead, TRAVEL TO the lead when away, TRAVEL when a journey is planned. Plus a cash change readout. No rule changes.

**Status: landed in Godot 2026-09-27.** The city rail ends with one lit action from `_next_step()` in `app_shell.gd`, the same rule as `nextStep()`: ENTER at the lead while its encounter is available, TRAVEL TO the lead when away (it looks at the lead and plans through `_plan_journey`), TRAVEL when a journey is planned (it commits through `_commit_journey`). It only routes to the rail's ordinary actions, and a stale step does nothing. It is pinned in a foot below the rail's scroll, so a planned journey's path and cost cannot push it below the fold; the rail's own ▶ entry and TRAVEL stay, unlit. The header's cash chip counts to the new value and names the change (+€68 / −€45), held still under `?still`; a new campaign or a load bumps `GameState.campaign_epoch` (never saved) and reports no change. en/fi/ja strings, the Japanese inside the shipped font subset. Gates: `test_shell` presses buy → TRAVEL TO SILTASAARI → TRAVEL · SILTASAARI (twice) → ENTER and asserts exactly one lit, lantern-painted, last rail button at each step, then −€45, +€68 and €183 at rest (149; drawing the step unlit fails 2 checks, lighting the rail's own TRAVEL fails 3). `test_spine` 264, `test_locale` 21, `test_battle` 292, `test_battle_ui` 29, `test_playthrough` 72; data, map-geometry, locale and font-subset checks pass.

## v4.56 — 2026-09-26

**Lantern Noir: the city interface, lit.** The owner asked for a leap in art and readability. The direction is the owner's own shortlist of the C.16 stylized studies, 03 Lantern Noir first and 06 Ink After Dark second (`design/concepts/c16-stylized`), applied to the city interface: a dark, quiet ground, warm light only where the eye should go, one cool accent for what is yours, and large plain type. See `design/UI_LANTERN_NOIR.md`.

- **Type** follows ART_BIBLE §5.1's three roles, now bundled (OFL, `web/fonts/`, 332 KB): Barlow Condensed for display, Barlow for labels, prices and body (tabular numerals), and IBM Plex Mono only for the ledger voice (dialogue, quotes, observations, battle log). Before, 65% of all text was a system monospace; the display face fell back to a thin generic sans; the narration was a default serif.
- **Chrome** follows §5.3: panels become quiet dark backing (the torn frames are gone from them); paper faces stay on what you read and act on (choices, the day slip, tags); primary actions are lit lantern-amber. LOOK hotspots are readable objects rather than purple monospace in ornate boxes; news sources are real 44px links.
- **Colour:** cyan means *you* (presence, your journey, focus); amber means *the way forward* (the lead, the primary action).
- **Measured across 20 screen captures (desktop + phone):** text under 12px 329 → **0**; monospace 699 → 4 (all dialogue); mean text size 14.6 → 16.2px. The fight's name labels went from 7–9px to 12px.
- **A phone held sideways could not reach the command bar.** `.game-shell { min-height: 540px }` is taller than a landscape phone, and with `body { overflow: hidden }` the bottom of the page, the command bar included, was cut off. Short screens now drop the floor. `header-fit.cjs` checks 844×390 and 915×412 (48 checks).
- **New gate `web/test/readability.cjs`** (50 checks, in CI): a 12px floor; monospace only in the ledger voice; WCAG AA for every enabled text, **measured against the pixels behind it**. The page is shot again with all text transparent, because panels are gradients and paper textures and a computed background colour is a guess. The first cut read transparent ancestors as the background and reported cream paper as 1.1:1: the ruler, not the page. The control `READABILITY_QUERY=?look=classic` fails 37 checks.
- **`?look=classic`** turns the new layer off for a side-by-side comparison. It is URL-only and never stored. `v3.css` is untouched underneath; everything new is in `web/lantern.css`.
- Cache: `lantern.css?v=1` (new), `app.js?v=19`.

### Port

Godot: a presentation handoff, not a rule. Its chrome is `PiritoriChrome`, and the same moves apply: quiet panels with paper faces only on actionable things, a lit primary, cyan for presence, amber for the lead, a 12px floor, and mono only for dialogue. The fonts are already OFL and can be bundled the same way (JA keeps Noto Sans JP).

**Status: landed in Godot 2026-09-27.** The chrome moved in one place. `PiritoriChrome.panel()`, `bar()` and `button()` are now quiet flat backing with a hairline edge; the torn-card painter only makes the paper `plate*()` faces (choices, narration, tabs). `lit()` is the lantern-amber primary with `#1b1207` ink, and `PiritoriChrome.theme()` carries all of it, plus the type variations `LitButton`, `TitleLabel` and `LedgerLabel`. `PiritoriPalette` gains the Lantern tokens (`YOU #62d4df`, `LANTERN #f2a44c` and the rest), and `PiritoriChrome.readable()` lifts any accent to AA on the panel. On the map, presence and a planned journey are cyan; the lead's pulse and the line to it are amber. Type is bundled TTF under `godot/ui/fonts/`: Barlow 400–700, Barlow Condensed 600/700 and IBM Plex Mono 400/500. They are the upstream Google Fonts files from the `@expo-google-fonts/*` npm packages (fontsource ships only woff/woff2), with `OFL-Barlow.txt` and `OFL-IBMPlexMono.txt`. Every face falls back to the Noto Sans JP subset for CJK, and Barlow runs with `tnum`. Condensed is for titles and places; Plex Mono is only for an encounter's observation and the bulletin quote. There is a 12px floor (`PiritoriFonts.FLOOR_PX`) in the shell, map, battle and news text, and `test_shell` checks for no visible text under 12px on the map, the encounter and the ledger. Not ported: `?look=classic` (the port has no comparison switch), and the port has no separate battle log to set in mono.

## v4.55 — 2026-09-26

**The header fits, from a 320px phone to a desktop.** Three faults found by filming v4.54, none of which any gate could see:

- The arcade shell's floating HUB button sat on "2003 · AATAMI · ERA I" at every width. The header already has its own ⌂ link to the hub (46×44), so the floating one is hidden on this page only (`html body .arcade-home`, which outranks the shell's single-class rule that is injected after this sheet). Other games keep theirs.
- On phones the resource cards could not shrink below their text: INTEL read "INTE" at 390px, and at 360px every value was cut ("16" for 160). The cards get `min-width: 0` and no tracking. At ≤430px the strip takes its own full-width row, with the wordmark spanning the two rows beside the day card and the buttons.
- At 320px the wordmark ran under the day card; the four buttons fold 2×2 there, each still 44px.
- New gate `web/test/header-fit.cjs` (42 checks, in CI's Act I job) at 320/360/390/430/760/1280px, with a stand-in for the shell's button injected the way the real one arrives. It fails 18 checks on v4.54's stylesheet.
- Cache: `v3.css?v=8`, `app.js?v=18`.

### Port

Godot: nothing to port. Its header is its own `PiritoriChrome` bar, and the hub shell does not run there.

## v4.54 — 2026-09-25

**Saving during a fight no longer crashes.**

- `createBattleState` gave the battle an enumerable `growth: {state, data}` link to the live campaign while the battle itself lives in the campaign (`state.battle`), so every save during a fight threw *Converting circular structure to JSON*. The link is now non-enumerable (`attachGrowth` in `battle.js` and its `fight-module/resolver.js` twin): it is never saved, and the app re-attaches it to the restored campaign on load and on `debug.setState`, so perk, skill and aptitude hooks survive a reload mid-fight.
- `v3-battle.mjs` holds the round trip: the save no longer throws, `growth` is neither saved nor enumerable, a restore re-attaches to the restored campaign, and the round trip is byte-identical. `v3-playthrough.cjs` now reaches its AUTO-battle, news and portrait checks (28 pass). The only failures left are the two Toko-viewport checks from `QUEUE.md`.
- Cache: `battle.js?v=11`, `resolver.js?v=5`, `app.js?v=17`, and their importers.

### Port

Godot: nothing to port. Its battle state holds no reference back to the campaign.

## v4.53 — 2026-09-24

**M2: Paper Bag travel — the story moves the lead, not Aatami.**

- `advanceSchedule` no longer puts Aatami at the next lead. After the first purchase the lead is Siltasaari while he stays at Piritori, and the panel says both.
- Moving is a **journey** (`web/js/v3/journey.js`): inspect an active area, **TRAVEL HERE** draws the connected public path (a thin dashed line, distinct from a pinned delivery route) and states the cost; **TRAVEL** commits, **CANCEL** throws it away. A preview is local data: making it, cancelling it or reloading before commit changes nothing in the campaign or the save.
- Commit revalidates the origin, the block, the destination and the path, then applies arrival once: presence, one observation of the destination, one log line. A replayed or stale plan (a double tap, the clock moving, the cursor moving) is refused and moves nobody.
- **Time:** D002 is unresolved, so a journey costs no extra block, fare or complication, and the preview says so in words. The story clock still advances only when a story beat ends. Money has one owner: the opening still reads €160 → €115 → €183, one €23 profit.
- **USE AREA is gone**; TRAVEL replaces it. Sealed, teaser and landmark areas can be looked at, never travelled to. Personal travel never touches `state.route`; pinning or sending a delivery route never moves Aatami.
- Boot no longer re-stamps every past schedule anchor as freshly seen (that also rewrote the age of old observations). It records presence only if it has never been seen; old saves keep their `seen` exactly.
- Cache: `state.js?v=7`, `app.js?v=16`, `v3.css?v=7`, `journey.js?v=1`, and the importers of `state.js` in `battle`, `visits`, `fight-module` and `crew-run`, one token per module. Gates: new `web/test/m2-journey.cjs` (47 checks) in CI's Act I job; `m1-inspection.cjs` now travels (70); `v3-state.mjs` walks the full played route with an explicit journey to every lead and holds the journey contract; `v3-playthrough.cjs` travels to Siltasaari.

### Port

Godot: stop `advance_schedule` relocating `selected_anchor`. Add a journey preview (pure: origin, destination, block, shortest path; refusal reasons unknown/sealed/already-here/campaign-over/in-battle/in-visit/disconnected) and a commit that revalidates origin, block and path, then sets presence and marks the destination seen once. No extra block or fare (D002). Replace Use area with Travel here → Travel / Cancel. No save-format change.

**Status: landed in Godot 2026-09-25.** Godot's `advance_block` never relocated Aatami, but its map tap did, so M1 was the half it lacked. `GameState.preview_journey`/`commit_journey`/`story_lead_id`/`shortest_path` hold the same contract; the rail offers TRAVEL HERE, then TRAVEL / CANCEL with the cost line; the map draws the path dashed. Gates: `test_spine` holds the journey contract (264), `test_shell` presses plan → cancel → plan → a double TRAVEL (117; restoring the old `select()` fails 4 checks), and `test_playthrough` walks all 14 blocks with 13 explicit journeys (72). The Japanese strings were written within the shipped font subset, because its source font cannot be downloaded from this environment.

## v4.52 — 2026-09-24

**M1: looking is not being there.**

- Tapping, clicking or keyboard-activating a map area now only INSPECTS it. The cursor is local, never saved, and resets on a new campaign, Resume, a reload, a schedule change or a debug jump. Inspecting an active, locked or landmark area leaves the whole campaign and the persisted save byte-identical (it used to move Aatami there and record its prices, even for a sealed area).
- **USE AREA** is the one deliberate move: it validates an active area, changes presence, records that one observation, spends no time and says so. **SHOW LEAD** points the cursor at the story lead without changing anything.
- The side panel and every map node say which is which in words (`AATAMI · …`, `STORY LEAD · …`, `inspecting`); presence is a dashed diamond, the lead the orange pulse, inspection the cyan ring.
- The story encounter, visits, ledger trades, fencing and the chapter operation answer only where Aatami stands. The ENCOUNTER tab from elsewhere shows where the lead is and offers no choice, LOOK or quote — it used to let the Piritori purchase be bought from Hakaniemi. Ledger rows elsewhere read `AT <place>` (MARKET.md §5/§8: you trade where you stand).
- Unchanged on purpose: the schedule still moves Aatami to the next lead after a story beat (M2 separates that), boot still seeds past schedule observations (M2's audit), route preview/pin/send, the isolated Hermanni training fixture, PR #92's fighter repair.
- Cache: `app.js?v=15`, `v3.css?v=6`. New gate `web/test/m1-inspection.cjs` (63 checks), run in CI's Act I job.

### Port

Godot: keep a non-persisted inspection cursor separate from `selected_anchor`; map input moves only the cursor; add Use area / Show lead; gate the encounter entry, choices, visits, trades and fencing on presence at the lead. No save-format change. Schedule relocation stays until M2.

**Status: landed in Godot 2026-09-25.** Map input only inspects: `city_map.select()` no longer writes `GameState.current_anchor_id`. The rail says YOU ARE HERE / INSPECTING with `AATAMI · … STORY LEAD · …`; presence is a dashed diamond. Encounters and the market are offered only where Aatami stands, and ledger trades are refused elsewhere (`at_offer`). SHOW LEAD was not ported: the lead already pulses on the map. Godot has no `seen` observations, so there is nothing to gate there.

## v4.51 — 2026-09-21

**Fight cast: restore the existing six role bodies at runtime.**

- Keep stripping the unused embedded Meshy clip, but stop calling
  `Skeleton.pose()` after import. Those GLBs carry a 100× armature/unit
  conversion; resetting the skeleton collapsed each roughly 1.7 m fighter to
  about 1 cm while still reporting the 3D stage ready.
- Verified Driver, Fixer, Local, Muscle, Runner and Watcher together in a real
  3v3 browser battle, including the 390 px phone layout.
- Cache: `render3d.js?v=10`, `app.js?v=12`.

Numbered v4.48 on `main` when it shipped; renumbered at the C.19 → main merge (2026-09-23) because the C line had already used v4.48 (F01/F02 fighter test, 2026-09-11, the build live in the hub's `piritori/` cabinet), v4.49 (C.07 Bear Path) and v4.50; v4.51 is the first number no branch holds. Cache: `render3d.js?v=11`, `app.js?v=14` after the merge, since both lines had moved `render3d.js` to v10 with different bytes.

### Port

Web presentation only. The Godot runtime does not call Three.js
`Skeleton.pose()` and needs no matching change.

## v4.50 — 2026-09-13

**C.08: two approved Bear Path art directions in one playable scene.**

- D009 records the owner's choice of v04 columns 2 **Ink & Stone** and 3 **Cold Street** as two alternatives. The art button switches materials, foliage palette, surface treatment and lighting while preserving camera, turn and story. `?look=ink` / `?look=cold` share a specific look; the last choice is remembered separately from the encounter save.
- Replaces the primitive bear with an 8,610-triangle locally sculpted Blender derivative, adds a generated gravel surface with controlled contrast, and improves municipal benches, planting edges, lamp bases, package, drain, worn materials and street context. Both environments are prototypes, not final concept parity.
- Loads environment assets by ID, byte length and SHA-256; uploads the ground at no more than 1024². Environment downloads add 3,785,540 bytes. Missing or corrupt assets show a clear loading error. Switching reuses existing scene assets.
- Checks cover four viewport shapes, both looks, stable camera/turn/reload, input locking, repeated switches, real context recovery and existing encounter/legacy training regressions. Physical Pixel 10 Pro/iPad M2 acceptance remains pending.
- F01/F02 remain the registered v05 prototypes with rejected rig/motion acceptance. Private v06 characters and Blender masters are not shipped. No Meshy work, campaign rule changes or asset-lifecycle promotion.

### Port

Browser milestone only. Port the shared-layout art profiles, explicit look selection and independent preference persistence, environment integrity checks and bounded surface upload. Preserve the existing encounter and recovery contracts. The static GLB is Y-up, long axis X, scaled by its bounds to 1.72 m length in this park. Read `design/BEAR_PATH_C08_VERIFICATION.md` and D009 before treating either style as final.

## v4.49 — 2026-09-13

**C.07: Bear Path, a connected 3D encounter.**

- Stages the authored Karhupuisto handover from approach and free inspection through face-cut-in dialogue, peaceful resolution, same-scene 2v2 or withdrawal, then a remembered return.
- Uses the approved wide-scene panel 03 for warm practical light, cold street depth, bear/plinth and bench cover, open escape space and foliage framing. Geometry remains a prototype, not claimed concept parity.
- Applies canonical Bear Path opponents, condition, cover and choice/mission effects to an isolated local preview ledger. Reload replays actions and settles the outcome once. The full campaign save is untouched.
- Adds a reduced-motion-aware battle pullback, explicit police-posture responses for extended fights, and recovery during movement, negotiation and camera transitions. Mobile FXAA stays within the existing 650,000-pixel budget.
- Keeps the earlier courtyard training route. Registered v05 fighters remain provisional; private v06 GLBs are not included. No Meshy generation or new character approval.
- Automated Chromium/WebGL tests cover four viewport shapes and both police choices. Physical Pixel 10 Pro/iPad M2 playtesting, final rigs, bespoke package-taking AI and campaign casualty integration remain pending.

### Port

Browser milestone only. Port the authored encounter state/history contract, single time/settlement boundary, canonical battle request/result mapping, dialogue-over-scene composition, phase pullback and recovery behavior. Do not copy the standalone preview ledger into campaign saves or interpret the prototype cast as final named-character models. See `design/BEAR_PATH_DIRECTOR_PACKET.md` and `web/bear-path/README.md`.

## v4.48 — 2026-09-11

**Provisional F01/F02 locomotion test.**

- Adds the two owner-approved-source fighter candidates as runtime test derivatives after removing Meshy's helper Icosphere.
- A dedicated touch-first screen stages both fighters together and plays each fighter's own Alert idle and Casual Walk clips through the production Three.js GLTFLoader.
- The runtime neutralises Meshy's duplicated full-strength emissive atlas so skin and clothing display their accepted base colours instead of washing out white.
- The screen labels the candidates provisional and names the unavailable attack, damage, finger/grip and final-polish work instead of implying those states exist.
- Current arm proportions remain part of the provisional pilot meshes and are explicitly left for the later body/rig correction pass.
- The test is linked from the cold-start splash and can also be opened directly on the hub.

### Port

The test page is browser-only. The registered GLBs must still pass Godot's real importer during the shared asset sync, but no Godot scene or gameplay behavior is added in this provisional test release.

## v4.47 — 2026-09-11

**Act I people, places and optional return conversations.**

- Jaska stands in Scene Club, Slomo behind his noodle counter, and Arvo inside the television using the registered models. Restrained breathing/glances respect reduced motion; scene resources are released on navigation.
- Two optional return visits become available at their locations after the introductions. Choices record a memory once, survive reload, and do not advance a story block or grant repeatable rewards.
- People and Places tracks authored Chapter 1 appearances. Jaska's two scheduled visits now agree with his existing Mäkelänsilta site.
- Successful market sales and delivery receipts count toward the chapter goal. The shipment still requires its location, stake and explicit action.
- Choice headings use dark ink against their actual cream face. Rebuilt the Japanese font subsets for the current interface strings.

### Port

Port the optional visit availability/open/choice/return flow and People and Places panel to Godot using the shared content and existing choices/memory state. Browser scene composition and the choice-heading ink correction require a Godot visual comparison; its existing presenter is retained. Font coverage and chapter receipt accounting are shared/fixed in this release. Later chapters and chapter transitions are not included.

## v4.46 — 2026-09-07

**Plate mode: stop blacking out the fight board.**

- No ACES tone-mapping when arenas are parked (ACES + alpha made the clear opaque black).
- Opaque ground slab → `ShadowMaterial` only in plate mode.
- Fog off in plate mode.

### Port
Web presentation.

## v4.45 — 2026-09-07

**Fight board: keep plate + 2D until cast is real.**

- `setClearColor(0, 0)` so the WebGL canvas does not paint out the scene plate.
- Drop `stage3d-pending` (it hid dolls before meshes landed → empty board).
- `stage3d-ready` only when `placed.length > 0`.

### Port
Web presentation.

## v4.44 — 2026-09-07

**Fight cast: no 2D flash, frozen stance.**

- Hide 2D unit sprites as soon as 3D mounts (`stage3d-pending`).
- Strip baked Meshy `clip0` and reset bind pose on load.
- Freeze procedural fight stance (no looping idle/attack) until Meshy migrate.
- Selected unit no longer plays looping attack.

### Port
Web presentation. Godot shared clips already off post-Eeri restore.

## v4.43 — 2026-09-07

**Fight readability — plate through canvas, brighter night, portrait objective.**

- **Plate:** when `USE_STAGE3D_ARENAS` is false, `scene.background = null`
  (renderer alpha kept) so CSS `.scene-image` shows through the WebGL canvas.
  Fog density cut toward Godot's night fog so it does not grey-out plate/cast.
- **Lights:** `mountBattleStage3D` night defaults lifted (ambient 1.75, key 3.4,
  rim 1.45, exposure 1.15); team Fresnel `rimGain` raised so cast is not
  silhouette-only. Cold-ambient / warm-key mood kept. `setBattleLights`
  default comment updated.
- **Portrait:** `.battle-objective` compacted on narrow viewports; hide
  `.battle-entry-forecast` on the board (console Round-1 log still has the
  full forecast) so the same objective is not stacked three times.
- Cache: `render3d.js?v=6`, `v3.css?v=3`, `app.js?v=6`. Arenas stay parked;
  no Meshy / shared clips.

### Port
Web-only presentation. Godot already composites cast over plate with parked
arenas; no Godot lighting/export change required for this unit. Hub inherits
later.

## v4.42 — 2026-09-07

**Phase D growth-loop on web — levels, perks, skills, train (catch-up).**

- **State:** `crewPerks` / `crewSkills` / `crewPerkPoints` / `crewAptitudes` /
  `trainedCrew` persist through fresh/load/save. `levelOf`, `grantLevel`,
  `grantGlory`, `spendPerk`, `skillOffer`, `learnSkill`,
  `spendPerkPointOnSkill`, `aptitudesOf`, `train`. `ageCrew` grants a level
  on every 3-fight boundary. `train()` bumps +2 fights and does **not** call
  `grantLevel` (Godot-exact, even though odd). Hires roll aptitudes
  (`people/hiring.mjs`) and `hireFromPool` stores them.
- **UI:** Ledger crew cards show level, unspent points, perk spend buttons,
  skill offer (pick one → learn + spend point), train when a veteran exists.
  Locale en/fi/ja mirrored from `godot/locale/ui.csv`.
- **Battle:** toughness → hp/maxHp; wits → `crewReadBonus`; Anchor
  `take-it` / `wall` via `anchorCoverCells` / `coverAt`; Spotter
  `markDuration` (`call-it` / `watch-the-hands`). No invented skill effects.
- **Gates:** `web/test/v3-state.mjs` growth section; `v3-battle.mjs` combat
  hooks. Cache: `app.js?v=5`, `state.js?v=3`, `battle.js?v=6`.

### Port
Godot already; web catch-up. Hub inherits later.

## v4.41 — 2026-09-06

**Restore Piritori muscle after Eeri overwrite.**

- Owner identified the untextured 22-joint/`Head1` `muscle-v01` + fight clips
  from `cd64cd2` as **Eeri** assets.
- Restored pre-overwrite Piritori `muscle-v01` (24-joint textured bomber) and
  the prior four `clips/muscle-*-v01.glb`.
- Shared clip playback off again (Godot `_animate` no-op; web
  `SHARED_CLIP_*` empty). `MESHY_CAST_MIGRATE.md` corrected.

### Port
Mirrored in this version (assets + both players). Hub inherits later.

## v4.40 — 2026-09-06

**Phase B — desync + taken-only tier + equipment shop.**

- **Desync (COMBAT.md §9.13 / MST):** `tough` on Fighter and opposition content; after the first SYNC hit on a tough target each round, further sync allies are skipped. Forecast via `_sync_allies_for` / `syncAlliesFor` goes empty once desynced. Primary attack still lands. Muscles + training anchor marked tough.
- **Taken-only tier:** `tire-iron` (pipe-v03 art) and `lifted-handgun` (handgun-v03 art); equipped on opposition across battles.
- **Equipment shop:** Piritori only (`can_shop_here` / `canShopHere`). `buy_eur` on market gear (~2.5–3× resale, DESIGN_LOCKS §13 provisional). `GameState.buy_equipment` / web `buyEquipment`; Godot `_add_shop()` next to fence; web ledger shop panel.

### Port
Mirrored in this version (web + Godot). Hub inherits later.

## v4.32 — 2026-09-06

**Fight nameplates (QUEUE item 3).**

- **Web:** `web/js/v3/nameplates.js` resolves screen-space overlaps after
  `positionBattleDOM()`. 2v2 centre-lane stacks split vertically; adjacent-lane
  3v3 splits sideways. Gate: `web/test/v3-nameplates.mjs`. Godot has no
  on-board nameplates.
- Arena diorama park is a separate change (owner override / PR #40) — not
  this version.

### Port
Web-only presentation. Hub inherits later.

## v4.39 — 2026-09-06

**Cover decision copy on web + fence unbuyable tag.**

- Web: standing "behind the …" on the active unit; COVER READ in attack mode.
- Web fence chip notes taken-only gear. QUEUE: struck stale "nothing sells loot".

### Port
Web catch-up to Godot. Hub inherits later.

## v4.38 — 2026-09-06

**Battle-entry forecast (Phase A leftover — list cleared).**

- Compose a cost read from authored battle fields (format, objective,
  withdrawal `known_cost`, casualty telegraph, death eligibility). Optional
  `forecast` on the battle overrides.
- Web: `entryForecast` on battle state, consequence strip on the board,
  opening log. Godot: intent-panel header via `BattleBuilder.entry_forecast`.

### Port
Mirrored in this version (web + Godot). Hub inherits later.

## v4.37 — 2026-09-06

**Intel explanation on telegraph fog (Phase A leftover).**

- When any opposition telegraph is aim-unclear, the intent panel footnotes
  how to raise the read: bring a watcher (`intent-reading`) / spotter, or
  MARK if one is already deployed.
- Locale: `battle.intel_hint_bring` / `battle.intel_hint_raise` (en/fi/ja).

### Port
Godot presentation. Web has no live intent strip yet — port with that panel.

## v4.36 — 2026-09-06

**Telegraph harm numbers (Phase A leftover).**

- `IntentRecord` carries `harm_min`/`harm_max` from the held weapon.
- Godot `_telegraph_line` appends `harm N-M` (+ lethal) so colour is never
  the only carrier. Gate extended in `test_battle.gd`.

### Port
Godot presentation. Web has no live intent strip yet — port with that panel.

## v4.35 — 2026-09-06

**Cover markers on the 3D board (Phase A leftover).**

- Soft cover was named in copy and drawn on the 2D board; cast3d fights
  showed empty cells. Web `render3d.js` and Godot `battle_stage_3d.gd` now
  place ochre geometric markers on `battle.cover` / `cover_props()` cells
  (taller / wider by prop id). Marker only — no Meshy.
- Cache: `render3d.js?v=4`.

### Port
Mirrored in this version (web + Godot). Hub inherits later.

## v4.34 — 2026-09-06

**Art verdict: cast3d on 2D plates.** QUEUE item 4. Stage3d dioramas stay
parked; fight path is plates + cast + night lights. Motion debt remains
Meshy clip re-export; arena fill-out after that.

### Port
Docs/QUEUE. Behaviour already matches `#42` park flag.

## v4.33 — 2026-09-06

**Battle light mood knobs + park note.**

- `setBattleLights` on web (`debug.setBattleLights`) for ambient/key/rim /
  colours / exposure / fog — art-review mood passes without rebuilding.
- Stage3d arenas remain parked (`USE_STAGE3D_ARENAS`); see QUEUE.

### Port
Web presentation. Godot already has `_build_night()` energies; mood API is
web-first for JS landscape reviews.

## v4.31 — 2026-09-05

**Fight framing: arena-fitted board on web + still Godot bodies.**

- Web ports Godot `_fit_board()` via live `CELL_M` (`fitBoardToArena`); camera
  and unit slots rebuild after the arena mesh reports half-extents.
- **2026-09-06:** shared fight clips re-exported vs muscle rest; Godot plays them on `muscle-v01` only; other roles pending re-rig (`port/rig-vectors.mjs`).
- **2026-09-06:** web plays shared GLB fight clips on muscle only; other roles keep fight-motion; Meshy one-off re-rigs do not unlock shared rests (~110° measured).
- Web stage id map matches Godot fallback (Kallio backyard when a fight's
  plate has no diorama).
- Godot turns off broken shared fight clips until Meshy re-export (web already
  on `fight-motion.js`). Hub inherits later.

### Port
Godot clip stub is in `_animate`; web fit is the behaviour definition for
framing. Hub/Suds-Jack picks this up in a later inherit pass.

## v4.30 — 2026-09-05

**Fight-screen legibility pass (QUEUE: 96% black).** Measured on main at a
411px Pixel viewport: fighter:ground contrast was **1.32:1** because the
night plate was darkened twice in CSS and the fighters sat under a dim cold
ambient. This is not a 3D-vs-2D problem — the same stack would crush sprites.

- **`web/v3.css`:** `.battle-stage > .scene-image` filter `brightness(.66)` →
  `1.12` (and softer saturate/contrast); `::after` side/bottom veils reduced
  so they grade the night instead of blacking it out.
- **`web/js/v3/render3d.js`:** ambient / key / rim energies lifted
  (`AmbientLight` 1.45, key 2.8, rim 1.15).
- **`godot/scenes/battle_stage_3d.gd` `_build_night()`:** ambient, moon and
  lamp energies raised in lockstep so the Godot stage does not stay darker
  than the web port.
- **Gate re-measured** on phone WebGL (SwiftShader) after waiting for
  `.stage3d-ready`: fighter:ground ≈ **3.0:1**, panel `<28` ≈ **85%** (was
  1.32:1 / 96%). `web/tools/capture.mjs` now uses SwiftShader + waits for 3D
  so headless shots stop lying about the 2D fallback. Framing / nameplates
  still next. Hub JS inherits this fight advance later.

### Port
Already applied in Godot `_build_night()` in this same version. Re-measure
with `web/tools/capture.mjs` (and Godot `tools/capture_battle.tscn`) before
calling the QUEUE gate closed — target fighter:ground **>= 3:1**.

## v4.29 — 2026-08-31

**The grid tiles themselves were still the wrong shape after v4.28** —
reported immediately as "now the grid looks like it's standing up."
v4.28 fixed WHERE each `.formation-cell` sits (its centre, via real
camera projection) but left its SHAPE alone: the CSS class still drew
every tile with a constant `skewY(-20deg)`, a fixed-angle guess from
before any of this was measured against a real camera. Moving a tile to
its true centre while keeping the old constant angle is exactly why it
read as tilted upright rather than lying flat — the real orthographic
projection's parallelogram is a different angle/proportion than a flat
20° guess.

- **`positionBattleDOM()` now projects all four of a cell's world
  corners** (`lane ± 0.5, depth ± 0.5`, via the new
  `worldForLaneDepth(lane, depth)` — `worldFor()`'s fractional-input
  sibling) individually, rather than only its centre, and draws the
  result with `clip-path: polygon(...)` in real pixels. This is exact at
  any camera angle or container aspect, rather than another constant to
  eventually be wrong again.
- **The 44px control floor stays honoured**: `CLAUDE.md`'s house rule
  (checked by `v3-contract.mjs`'s CSS-text assertion) is about the
  TAPPABLE box, not the drawn shape, and an orthographic cell's true
  footprint can measure under 44px on a small viewport. The bounding box
  (not the polygon) is padded symmetrically up to 44px per side when
  that happens — a bigger invisible tap area around a small visual mark,
  the same pattern any small icon gets.

**Verified**: all four real battles by screenshot — every tile now reads
as a flat diamond lying on the ground, matching the arena floor under it
(kattilahalli/hermanni) or the flat fallback ground (karhupuisto/
courtyard). `v3-battle.mjs`/`v3-contract.mjs`/`v3-state.mjs` unchanged
and green.

### Port
- **rules:** N/A — no game-state change.
- **data/vectors/meshes:** unchanged.
- **presentation:** `web/`-only, same reasoning as v4.28.
- **status:** grid tile shape now matches the real camera at any
  aspect. Row-label reprojection and animation clips remain the named
  open items.

## v4.28 — 2026-08-31

**The DOM grid/labels now agree with the 3D camera, closing the gap
v4.27 named as open.** Reported directly after v4.27 shipped: "grids look
very broken and all characters are in t-pose." The second half is a
pre-existing, unrelated limitation named in this file since v4.14 (no
`cast3d/clips/*` animation is ported yet) — not a regression from
anything in this session. The first half was real: v4.27's orthographic
camera made the 3D cast legible enough that the pre-existing drift
between the DOM grid (`app.js`'s `cellPosition()`, a static CSS
`skewY(-20deg)` approximation with no relation to any camera) and the 3D
canvas (a real projection) became obvious rather than a minor blur.

- **`web/js/v3/stage-camera.js` (new module)** is now the one place
  `worldFor()`, the board-span math and the orthographic camera
  construction live — `render3d.js` builds its real WebGL camera through
  it (`buildStageCamera(aspect)`), and `app.js` uses the same function
  (`positionBattleDOM()`) to project every `.formation-cell` and
  `.unit-token`'s true screen position through an IDENTICAL camera, then
  overwrites `cellPosition()`'s static guess with it. Ground level
  (`y = 0`) is used for both — a `.unit-token`'s `translate(-50%, -86%)`
  anchors near the feet, matching where `render3d.js` roots a unit's
  model, so the DOM anchor and the 3D model's own origin now agree in
  height as well as lane/depth, not just lane/depth alone.
- **`cellPosition()` itself is untouched** — a browser with no WebGL, or
  one where the network never delivers a mesh, still gets the same
  complete, if approximate, static 2D grid it always had.
  `positionBattleDOM()` is a correction pass that only runs once
  `mountBattleStage3D()`'s container is actually measurable, called right
  after it in `app.js`'s `render()` (both read the same just-attached
  container, so there is nothing to keep in sync between them beyond
  calling them back to back).
- **Row labels (`FRONT`/`FRONT`/`BACK`) are NOT reprojected** — they are
  margin markers, not grid-anchored to a lane, and were left as they
  were. Named rather than silently included in "fixed."

**Verified**: a new diagnostic (`positionBattleDOM`'s effect measured via
`getBoundingClientRect()` on real `.unit-token`/`.formation-cell`
elements after a real battle mount) confirmed unit labels now sit on or
immediately beside their actual 3D bodies rather than off in an unrelated
grid cell, on all four real battles, by screenshot. `v3-battle.mjs`/
`v3-contract.mjs`/`v3-state.mjs` unchanged and still green.

**Not attempted here**: idle/attack/behit/dead animation clips (the
T-pose half of the report) — `cast3d/clips/*` exist per `ART_BIBLE.md`
§9.7 and Godot's own `_clips()`/`_animate()`, but wiring an AnimationMixer
into `render3d.js` is a separate, sizeable piece of work, not folded into
this fix; label collision at tight depth spacing (two labels touching
when their real 3D units stand close together) is a small cosmetic
remainder, not the reported "broken."

### Port
- **rules:** N/A — no game-state change.
- **data/vectors/meshes:** unchanged.
- **presentation:** `web/`-only — Godot's own 3D board never had a
  parallel 2D DOM layer to drift from in the first place.
- **status:** DOM/3D registration fixed. Animation clips remain the
  largest named gap toward `battle_stage_3d.gd` parity.

## v4.27 — 2026-08-31

**`render3d.js` closes most of its stylistic gap with `battle_stage_3d.gd`,
in the order the owner asked for after v4.26's deep-analysis pass: camera,
material/shader, ground-fill, shadows, palette.** v4.26 fixed the near-
black rendering bug; this version is the follow-up — bringing the pipeline
itself toward parity rather than just making it visible. Every change below
was screenshotted against the same four real battles
(karhupuisto/courtyard/kattilahalli/hermanni-training) before and after,
this project's own standing discipline.

- **Orthographic camera**, replacing the perspective one. A perspective
  camera makes the board's far edge read smaller than its near edge, which
  `STAGE_SPEC.md` §2.4 rules out by name ("true 2:1 isometric… there is no
  vanishing point"); it is also the likely cause of the 2D-label/3D-body
  drift noticed testing v4.26's fix, since the DOM grid approximates
  isometric with CSS while a perspective camera draws a genuinely
  different projection under it. Frustum size and camera distance are
  both derived from the board's own span (`Math.max(LANES, totalRows())`),
  matching `_build_camera()`'s `board_span` reasoning, and the camera sits
  on the player's own side (negative X/Z) — Godot's own bugfix comment
  ("your own people belong in the foreground") ported along with the
  position formula itself. **Not settled**: exact DOM/3D pixel registration
  remains open — the two are still two different rendering systems reading
  the same slot, not one shared projection.
- **The recolour/rim shader**, ported from `RECOLOUR`'s exact GLSL
  (`pt_rgb2hsv`/`pt_hsv2rgb` are copied, not re-derived) onto the real
  loaded material via `onBeforeCompile` rather than a bespoke
  `ShaderMaterial`, so three.js's own PBR lighting integration against
  this scene's real lights survives. Three gaps close together because
  they were one shader in Godot: **team identity now reads off the 3D
  body itself** (a side-tinted Fresnel rim — cyan/red/`SIDE_THIRD`, Godot's
  own hex values, not this build's UI `--cyan`/`--danger`), which is
  `ART_BIBLE.md` §12.2's team/intent rule applied to the model, not just
  the DOM label floating above it; **one rigged mesh reads as many
  people** (jacket/trouser hue shift seeded off the fighter's own id, skin
  and dark boots protected); and **black cloth is never pure black** (the
  same lift term). `mat.roughness = 0.9` forced everywhere, matching
  `ART_BIBLE.md` rule 4 ("not a switch to polished fantasy rendering").
  The selected unit's rim reads brighter than the rest of the field — the
  nearest equivalent this build has to Godot's `is_active()` dim, which
  distinguishes downed-but-still-rendered fighters, a state this build's
  `alive`-filtered unit list never reaches.
- **A permanent ground-fill slab under every loaded arena**
  (`groundFillMesh()`, `GROUND_MARGIN = 1.22` ported verbatim from
  `_build_ground_fill()`), replacing outright removal of the fallback
  plane. Godot's own comment names kattilahalli directly as "a hall with
  open sides and simply has no floor beyond its own footprint" — v4.26's
  camera angle happened not to catch a gap, but a different one would, and
  this is the cheap insurance against it existing at all.
- **Real shadows**: `renderer.shadowMap.enabled`, the key light casts
  (shadow camera frustum sized off the board span), units and the arena
  both cast and receive, the ground-fill slab receives only — it is a gap
  filler sitting fractionally below the real floor, and a slab shadowing
  the arena from underneath would darken the very holes it exists to hide,
  Godot's own reasoning for `cast_shadow = OFF` on the same slab. Godot's
  comment was taken at face value rather than re-argued: *"a stylised
  figure and a photoreal yard stop arguing the moment the figure casts a
  real shadow onto the ground, which no amount of palette matching
  achieves."*
- **Palette carried over from `_build_night()`**: background `#0b0e13`,
  ambient `#3c5570` at 0.55, `FogExp2`, `ACESFilmicToneMapping` (three.js's
  closest named equivalent to Godot's `TONE_MAPPER_FILMIC`), and the key
  light recoloured warm (`#ffcf8f`) to stand in for Godot's practical
  lamp — "cold ambient, one warm practical, and shadows" is `_build_night()`'s
  own summary of the pattern it authors.

**Not attempted here**: bloom/glow (Godot's `env.glow_enabled` — three.js
has no bundled `EffectComposer`/`UnrealBloomPass` in this repo's `vendor/`,
so adding it means vendoring new files, deliberately left for its own
pass rather than folded in here); idle/attack/behit/dead animation clips;
the ART_BIBLE presenter posterize treatment (distinct from the recolour
shader — that is a screen-space pass on the presenter framing, not a
per-material one); and the DOM/3D registration gap named above.

**Verified**: `v3-battle.mjs`/`v3-contract.mjs`/`v3-state.mjs` unaffected
(`render3d.js` outside their import graph). All four real battles
screenshotted via Playwright/SwiftShader — no shader compile errors, no
new console errors, rim colour visibly correct by side on every unit,
visible ground-contact shadows, true parallel (non-converging) floor
edges on every arena and the flat-ground fallback alike.

### Port
- **rules:** N/A — no game-state change, same as v4.26.
- **data/vectors/meshes:** unchanged.
- **presentation:** `web/`-only; this version is closing the gap the other
  direction (JS toward what Godot's `battle_stage_3d.gd` already does), so
  there is nothing for Godot to re-port.
- **status:** camera, shader, ground-fill and shadows now port
  `battle_stage_3d.gd`'s core look. Bloom, animation clips, the presenter
  posterize treatment and DOM/3D pixel registration remain open — see
  `QUEUE.md`/the session record for the full next-steps list.

## v4.26 — 2026-08-31

**`render3d.js`'s cast and arenas were rendering near-black — a material
bug, not a lighting or positioning one.** Owner ask: "let's try to get
the 2d arena and 3d characters to work in the battle scenarios... we
should prototype and test how the elements we already have work." Every
registered `cast3d-*`/`stage3d-*` `.glb` ships `metalness: 1` (Blender's
untouched PBR-metallic-roughness export default). Under an environment
map/IBL that is fine; `mountBattleStage3D()` never sets `scene.
environment`, so with only the scene's two direct lights a metalness-1
surface has no diffuse term left to catch them — a dark garment or the
kattilahalli tank's dark paint reads as a near-solid silhouette, worst on
already-dark base-color textures. Confirmed empirically (scratch
`inspect-material-fix.cjs`) with a three-way side-by-side render of
`cast3d-muscle-v01` under the real in-game lights: unmodified (near-
black), `metalness` forced to `0` (restores the base-color texture in
full), `emissiveMap`/`emissive` cleared (barely changes anything) — ruling
out the emissive channel as a red herring before touching the source.

- **`neutralizeMetalness(model)`** (`render3d.js`) traverses every mesh's
  material(s) and zeroes `metalness`, called once inside `loadUnitModel()`
  right as each GLTF resolves. `loadStageModel()` already calls
  `loadUnitModel()` internally to fetch the arena mesh, so the one call
  site fixes cast AND arenas with no duplicated logic and no second code
  path to drift from the first.
- **Verified by screenshot**, this project's own standing discipline: the
  real 4-battle capture (scratch `capture-3d-battles.cjs`) re-run against
  the actual game — karhupuisto 2v2, courtyard 3v3, kattilahalli 3v3,
  hermanni-training 3v3 — all four now show legible clothing/skin detail
  instead of black silhouettes; the kattilahalli tank/building and
  hermanni skatepark arenas read with proper material tone rather than
  dark blobs blending into the void background. `v3-battle.mjs`/
  `v3-contract.mjs`/`v3-state.mjs` unaffected (`render3d.js` is outside
  their import graph, as documented — additive rendering only).
- A separately noticed, **not yet fixed**, systematic offset between each
  unit's 2D DOM nameplate/status label and its 3D body's on-screen
  position across all four battles — not root-caused this pass (candidate
  cause: the DOM label follows `cellPosition()`'s 2D layout while the 3D
  body follows `worldFor()` through the camera's own perspective
  projection, two different projection systems that were never made to
  agree).

**Not attempted here:** idle/attack/behit/dead animation clips, the
ART_BIBLE presenter posterize treatment, an actual environment map/IBL
(zeroing metalness is the honest minimal fix for a pipeline that doesn't
otherwise need one), or the label/body alignment issue above.

### Port
- **rules:** N/A — no game-state change.
- **data/vectors/meshes:** unchanged; the `.glb` exports themselves are
  untouched, only how `web/` interprets their materials at render time.
- **presentation:** `web/`-only. Godot's `battle_stage_3d.gd` builds a
  real `WorldEnvironment`/`Environment` with `ambient_light_source =
  AMBIENT_SOURCE_COLOR` (lines ~277-290) — Godot's ambient already lights
  a metalness-1 surface the way this fix's zeroed metalness does in
  Three.js, by a different mechanism. Godot is not known to exhibit this
  bug and needs no equivalent change.
- **status:** cast + arena materials read correctly now. Label/body
  screen-position alignment is open; see the deep-analysis note this
  version's commit references for the fuller next-steps list.

## v4.25 — 2026-08-29

**Chapters — the operation ending, ported from `attempt_chapter_ending()`/
`chapter_goal_met()`.** Third slice of the sixth audited item, and the
one that gives `content/era1-slice-v1.json`'s `chapter-1-piritori` entry
— read as far back as v4.21 but never reachable — a real path. Godot's
`record_chapter_income()` has exactly one call site, `sell_loot()`
(v4.24, last version), so this was the cheapest remaining piece of
"campaign progression" the moment loot/fencing landed.

- **`state.chapter`/`chapterGoal`/`chapterThreshold`/`chapterEarned`/
  `chapterLootTaken`/`chapterFightsWon`/`chapterCleared`/
  `lastEndingOutcome`/`upgrades`** — `new_campaign()`'s own reset shape,
  synced from content at creation (`chapterDef()`/
  `syncChapterFromContent()` port `chapter_def()`/
  `_sync_chapter_from_content()`; the slice's `goal.threshold: 400`
  overrides Godot's `600` default, same as Godot's own sync would do).
  `CHAPTER_DAYS = 10` is carried over as the same PLACEHOLDER Godot's
  own comment calls it, against this slice's real 7.
- **`chapterProgress`/`chapterGoalMet`** port `chapter_progress()`/
  `chapter_goal_met()` exactly — the threshold buys ENTRY to the climax,
  not the climax itself.
- **`attemptChapterEnding(state, data)`** ports `attempt_chapter_ending()`:
  refuses if the goal isn't met or the chapter is already cleared
  (`'not-available'`), if cash can't cover the stake (`'cannot-afford'`),
  or if not standing at the ending's `anchor_id`, Sörnäinen Harbour
  (`'wrong-place'`) — otherwise charges the stake, resolves the operation,
  and marks the chapter cleared. **`resolveOperation()`** ports
  `_resolve_operation()`'s exact formula (hands-on-the-job margin against
  `OPERATION_IDEAL_CREW = 3`, minus 0.15 per arrested crew member, plus a
  seeded roll in `[-0.35, 0.35]`) and its three outcomes: `clean` (≥1.0,
  grants the chapter's upgrade), `messy` (≥0.5, the LAST equipment
  instance is lost — not the worst one, matching `equipment.remove_at
  (size() - 1)` exactly, a different rule than `removeOne()`'s
  worst-first), `lost` (a non-named crew member is arrested). Deterministic
  from the seed and the chapter, like gear decay — reloading to reroll a
  shipment is playing a different game.
- **`arrestCrew(state, data, id)`** is new infrastructure the `lost`
  outcome needed — `arrest()`'s real behaviour, not the status-only
  stand-in `state.crewStatus[id].status = 'missing'` has been since
  v4.19. `state.arrestedCrew` is Godot's own `arrested_crew`, deliberately
  a different list from `retiredCrew` (a veteran who got out is a
  different fact from somebody carried off). **Retrofitted into the
  existing police-taken flow in `recordBattleConsequences()`**, which is
  the same `arrest()` call Godot's `app_shell.gd` makes for a
  police-taken crew member — the app.js comment on that code has said
  "they are gone" since v4.19 without the removal ever actually
  happening; this closes that specific gap as a direct consequence of
  building the same function chapters needed, not as an unrelated
  change bundled in. The retrofit would have quietly regressed
  `renderCrewCard()` — an arrested veteran, no longer in
  `state.recruited`, would have fallen through to the same
  `'NOT RECRUITED'` label as someone never hired — so the card now
  checks `state.arrestedCrew`/`retiredCrew` first.
- **UI**: a CHAPTER panel in the ledger shows the goal type and progress
  against the threshold; once met, an ATTEMPT button (disabled at the
  wrong anchor or without the stake, with a note saying which) names the
  ending and its cost; once cleared, the panel shows the outcome and its
  consequence in plain language instead of the button.

**Verified**: all bare-node gates green, `port/vectors.mjs --check`
green. A scratch bare-node script confirmed the goal syncs from content
at creation (400, not Godot's 600 default), that only fencing moves
`chapterEarned` (a plain cash grant does not), the full refusal ladder
(`wrong-place`/`cannot-afford`/`not-available` after clearing), that the
stake is always charged regardless of outcome, that the same seed/chapter
resolves the operation identically across two independent states, and
`arrestCrew`'s real removal + idempotency. A 30-seed sweep at full crew
margin confirmed `clean` and `messy` are both reachable (not just the
one outcome the deterministic test happened to land on). A real
Playwright run drove the whole thing through the live ledger UI: no
button before the goal, a disabled button at the wrong anchor with a
"go here" note, a real click charging the stake and recording a real
outcome, and the panel switching from progress to outcome once cleared.
`v3-playthrough.cjs` unchanged at 23/28 (same pre-existing failures).

**Not attempted:** `begin_next_chapter()` — the content only authors one
chapter (`ERA_CHAPTERS = 4` in Godot, one in this slice), so there is
nowhere for it to transition TO; building it now would ship a function
with no reachable second chapter to verify against. `decay_equipment()`
is the same situation (its only call site is `begin_next_chapter()`) and
stays unported for the same reason. `day_of_chapter()` is not ported —
nothing reads it yet, since there is only one chapter for a day to be
"of." No UI distinguishes "cannot be bought" loot the way
`_add_spoils_lines()` does (same gap v4.24 already named).

### Port
- **rules:** ported — `attempt_chapter_ending()`/`_resolve_operation()`/
  `chapter_goal_met()`/`arrest()` and the scoring constants are the
  canonical copy; nothing to re-port.
- **data/vectors/meshes:** unchanged.
- **presentation:** the CHAPTER panel is `web/`-only UI.
- **status:** the operation ending lands. `begin_next_chapter()`/
  `decay_equipment()` stay queued pending a second authored chapter.
  Leveling/perks/skills (`battle.js` combat-math changes) and `train()`
  remain unstarted — see `QUEUE.md`.

## v4.24 — 2026-08-29

**Equipment as condition-tracked instances, loot, and fencing —
`take_loot()`/`sell_loot()`/`decay_equipment()`'s `Condition` half.**
Second slice of the sixth audited item. `state.equipment` was a flat
array of type-id strings (a de-duplicated set, via `addUnique`); Godot's
`equipment` is `Array[Dictionary]` — real instances, each with its own
`cond` — and nothing in `web/js/v3` could put anything IN it except
narrative effects, since there was no loot-from-battle path at all.

Read `_crew_to_unit()`/`_best_unlocked_weapon()` in `battle_builder.gd`
before writing anything, because it settles a question that shapes the
whole port: **a battle unit's weapon comes from the crew record's own
authored `initial_equipment`, never from `GameState.equipment`.** The
owned/looted stash and a fighter's loadout are two unconnected systems
in Godot — there is no equipment-purchase function anywhere in
`game_state.gd` either, despite `acquisition: 'market'` sitting in
content for several items. So this version does not wire loot into
what crew can wield (there is nothing in Godot to port that would do
that), and does not add a "buy a weapon" screen (Godot doesn't have
one). It is a self-contained fencing economy: loot comes off downed
opponents, decays with wear, and converts down into cash — never back
into capability.

- **`state.equipment` is now `{id, cond}[]`.** `CONDITION` (NEW/USED/
  FAULTY/BROKEN, 0-3) and `CONDITION_RESALE` (1.0/0.7/0.4/0.15) are
  `game_state.gd`'s own enum and table. `addEquipment`/`countOf`/
  `removeOne`/`conditionWord` port `add_equipment`/`count_of`/
  `remove_one`/`condition_word` — `removeOne` takes the WORST instance
  first, matching the comment on why (a wrecked one and a good one in
  the same stash means the wrecked one was in use).
- **Found and fixed a real bug this structural change would have hit
  anyway**: the `equipment:+` narrative-effect handler used `addUnique`,
  silently deduping owned gear — Godot's own effect-application switch
  calls `add_equipment(eq)` with an explicit comment, "Authored grants
  may repeat: a second pipe is a second pipe." Fixed to match.
- **`isPurchasable`/`resaleOf`/`resaleAt`** port the read side of §8's
  asymmetry (loot converts down into money freely; the best gear —
  `acquisition: 'taken'`, `chain` and `sawn-off` in this slice's content
  — cannot be bought at any price, though nothing buys anything yet on
  either build).
- **`droppedKit(battle, data, side)`** ports `dropped_kit()`: only a
  downed unit's real WEAPON drops, never the feature-phone — checked
  here off the equipment content's own `kind`, since this build's
  single-slot `unit.equipment` field doesn't carry Godot's separate
  `weapon_ids`/`item_ids` split on the unit object itself. `'police'`
  stays excluded by construction (only `'player'`/`'enemy'` are valid
  sides, matching the comment on why asking about police here would
  have the player looting them).
- **`takeLoot`/`loseKitOf`** port `take_loot`/`lose_kit_of`, wired into
  `recordBattleConsequences()` in `app.js` ahead of the mission-effects
  call, matching `_settle_loot()`'s position at the top of
  `app_shell.gd`'s `battle_finished` handler. `loseKitOf` (the player's
  own downed crew) fires on every non-training result; `takeLoot`
  (the losing side's dead) only on `battle.result === 'win'` — the
  closest this build's simpler win/loss model has to Godot's
  `VICTORY_ROUT`/`VICTORY_BREAK` gate. **Ported a quiet Godot behaviour
  rather than "fixing" it**: because a unit's weapon is read off its own
  authored kit, not off `state.equipment`, `loseKitOf`'s attempted
  removal usually finds nothing to remove and is a silent no-op — this
  is exactly how `lose_kit_of()` behaves too, not a JS-side gap.
- **Fencing**: `canFenceHere`/`sellLoot` port `can_fence_here`/
  `sell_loot` — Piritori only (§9.7), sells the BEST instance of a
  type (lowest `cond`), pays `resaleAt`, one-way. A FENCE button now
  sits on every EQUIPMENT chip when standing at Piritori, showing the
  live resale price for that specific instance; the panel names why
  it's absent everywhere else. A battle's spoils toast names what was
  taken.
- **`board.js`'s `exposureHere()`** read `state.equipment` as a flat
  array of strings for its "armed" exposure signal
  (`/firearm|pistol|knife/.test(id)`) — fixed to read `item.id` now
  that the array holds instances. Left the regex itself untouched: it
  is JS-original (no Godot equivalent exists to check it against) and
  already only ever matches `folding-knife` against this slice's actual
  weapon ids (`first-handgun`/`sawn-off` don't contain "firearm" or
  "pistol" as substrings) — a pre-existing, narrower-than-it-reads
  heuristic this version didn't touch beyond the type fix.

**Verified**: all bare-node gates green, `port/vectors.mjs --check`
green. A scratch bare-node script covered the instance model end to
end: no-dedup on `addEquipment`, worst-first `removeOne`, purchasable/
resale reads including the `taken`-only gate, fencing paying the
condition-scaled price and picking the BEST instance of a type,
`droppedKit` against a real `createBattleState()` 2v2 (nothing drops
before anyone is down, a downed armed opponent drops their weapon, a
downed feature-phone-only unit drops nothing), and both loot wrappers
including the faithful no-op case. A real Playwright run forced a real
2v2 to a win with a marked-down armed opponent, finished it through the
actual `finish-battle` control, confirmed the real weapon landed in
`state.equipment` at NEW condition, then fenced it through the live
EQUIPMENT panel at Piritori and confirmed the cash payout, the
instance leaving the stash, and the FENCE button disappearing once
nothing of that type remained. `v3-playthrough.cjs` unchanged at
23/28 (same pre-existing failures).

**Not attempted:** `decay_equipment()` itself — its only call site in
Godot is `begin_next_chapter()`, which doesn't exist in this build yet
(chapters, still queued), so porting it now would ship a function with
no caller. `record_chapter_loot()` is not called from `takeLoot()`
either, for the same reason — chapters isn't wired up to record
anything yet. No equipment-purchase UI (Godot has none to port). No
UI distinguishes "cannot be bought" loot from ordinary loot the way
`_add_spoils_lines()`'s tag does — `isPurchasable()` exists and is
tested but nothing calls it from `app.js` yet.

### Port
- **rules:** ported — `add_equipment`/`remove_one`/`take_loot`/
  `sell_loot`/`dropped_kit`/`condition_word`/the `Condition` enum and
  `CONDITION_RESALE` table are the canonical copy; nothing to re-port.
- **data/vectors/meshes:** unchanged.
- **presentation:** the FENCE button and condition display are
  `web/`-only UI.
- **status:** loot/fencing lands. `decay_equipment()` and chapters are
  the two remaining, coupled pieces of "campaign progression" — see
  `QUEUE.md`. Leveling/perks/skills (combat-math changes to `battle.js`)
  and `train()` remain unstarted and independent of this entry.

## v4.23 — 2026-08-29

**Career length and retirement, ported from `age_crew()`/`retire()`.**
First slice of the sixth audited item, "campaign progression" — which
turned out, on reading `game_state.gd` in full, to not be one item.
It is at least six: career length/retirement (this entry), leveling
(`level_of`/`grant_level`, fights-per-level), perks and glory
(`crew_perks`/`grant_glory`, and both are read by `fight_manager.gd`'s
combat math — `perk_value(cid, 'wits')` and specific learned skills
change what a unit can do mid-fight), skills (`skill_offer`/
`learn_skill`, gated by a 12-class/52-skill aptitude system this build's
`battle.js` does not currently read at all), equipment as
condition-tracked instances plus loot and fencing (`Condition` enum,
`take_loot`/`sell_loot`, `state.equipment` would need to stop being a
flat array of type-ids), and chapters (goal tracking, the operation
ending, `decay_equipment()` at the chapter boundary) — the last of
which depends on loot/fencing to mean anything, since Godot's own
`record_chapter_income` is wired to exactly one source: fencing loot,
not market sales or mission payouts, despite its comment claiming
otherwise (the same class of overpromising-comment gap this port has
now met twice — see v4.20's item-use entry). Leveling/perks/skills touch
`fight_manager.gd`'s actual damage and cover resolution, not just data —
porting them properly means changing `battle.js`'s combat math, which
was judged too large and too risky to fold into the same pass as
anything else. See `QUEUE.md` for the full breakdown.

Career length and retirement was the one piece of the six with no
dependency on any of the others, so it goes first:

- **`state.crewFights`** (persisted, id → fight count) and
  **`state.retiredCrew`** (persisted array) — `crew_fights`/
  `retired_crew`'s exact shapes. **`CAREER_FIGHTS = 10`,
  `CAREER_WARN_AT = 7`** — `game_state.gd`'s own constants.
- **`isNamed(state, data, id)`** reads the SAME `named` field
  `crewRecord()` already resolves across both `data.crew` (the six,
  `named: true`) and `state.hiredCrew` (`people/hiring.mjs` candidates,
  `named: false`) — `is_named()`'s exact check, and no new field needed
  since v4.21 already carries it. A named crew member has no ceiling —
  never ages, never retires.
- **`fightsOf`/`careerLeft`/`careerIsVisible`** port `fights_of`/
  `career_left`/`career_is_visible` exactly, including the "nothing
  until they are close, then the game tells you" design: the warning
  only becomes visible at 7 fights, never before.
- **`ageCrew(state, data, deployedIds)`** ports `age_crew()`, wired into
  `recordBattleConsequences()` in `app.js` — after the police-taken loop
  (mirroring `_settle_loot()`/`arrest()`-before-`age_crew()` in
  `app_shell.gd`), inside the same `!battle.training` guard everything
  else in that function already uses (Godot has no training-battle
  concept to compare against; this follows the guard's own established
  spirit rather than inventing a second rule). **Kept a Godot quirk
  faithfully**: `age_crew()` does not check whether a deployed id was
  just taken by police this same fight — it still ages them, and can
  still force them into `retiredCrew` on top of already being gone. Not
  special-cased here either.
- **A real, if obscure, second Godot quirk surfaced and was matched
  rather than closed**: `hire()`'s dedup is `roster.has(id)` ALONE, not
  "have I ever generated this id before." Once retirement exists, that
  is weaker than it reads — a retired candidate is off `state.recruited`,
  so the exact same person can resurface in a later pool read and be
  re-hired, and because `state.retiredCrew` is never cleared,
  `ageCrew()` then skips them forever: a re-hired "retired" veteran
  becomes immortal. **v4.21's `hireFromPool` had accidentally been
  stricter than Godot** (an extra `state.hiredCrew[candidateId]` check
  that was redundant before retirement existed and became a real
  divergence once it did) — removed here to match `roster.has(id)`
  exactly, discovered by the scratch test below failing against the
  original, stricter guard.
- **UI**: `renderCrewCard()` shows a `N FIGHTS LEFT` warning tag once
  `careerIsVisible()` is true, for a hired-and-active crew member only.
  A battle's aftermath toasts `"<name> retires after this one."` for
  each id `ageCrew()` returns.

**Verified**: all bare-node gates green, `port/vectors.mjs --check`
green. A scratch bare-node script drove `ageCrew`/`careerLeft`/
`careerIsVisible` directly: a named crew member never ages across 20
forced calls; a hired candidate's ceiling counts down from 10, the
warning stays hidden through fight 6 and turns visible at 7, retirement
fires exactly on fight 10 and not before, a retired id is idempotent
against further aging, the missing-crew-still-ages quirk, and the
re-hire-after-retirement immortality quirk. A real Playwright run hired
a candidate through the live UI, deployed them into the real 2v2, forced
four battles to a win through the actual `finish-battle` control, and
confirmed the fight count climbing, the warning tag appearing at the
right moment, and real retirement (off `state.recruited`, into
`state.retiredCrew`) at fight 10. `v3-playthrough.cjs` unchanged at
23/28 (same pre-existing failures).

**Not attempted:** leveling, perks, skills, glory, equipment-as-
instances/loot/fencing/decay, and chapters — see `QUEUE.md` for the
full scope of each; none of career/retirement's code touches or assumes
any of them. `train()` (a retired veteran giving a rookie a head start)
is not ported — it reads `retired_crew`, which now exists and is
populated, but the training-contact interaction itself is a separate,
unattempted piece. No UI lists who has retired, only who is close to it.

### Port
- **rules:** ported — `age_crew()`/`retire()`/`career_left()`/
  `career_is_visible()`/`is_named()` and the two constants are the
  canonical copy; nothing to re-port. The `hire()` dedup fix is also a
  match to the canonical behaviour, not a new rule.
- **data/vectors/meshes:** unchanged.
- **presentation:** the warning tag and the retirement toast are
  `web/`-only UI.
- **status:** career/retirement lands. The remaining five pieces of
  "campaign progression" are unstarted and unordered among themselves —
  see `QUEUE.md` for the dependency notes (skills/perks need
  `battle.js` combat-math changes; chapters need loot/fencing first).

## v4.22 — 2026-08-29

**`roster.mjs`'s name-pairing bug, fixed.** Fifth item on the audited
"continue in order" list, and the one that turned up while porting the
fourth (v4.21): `people/roster.mjs`'s own comment claimed first and
family names came "from the one pool" (DESIGN_LOCKS §9.2's rule,
mirroring `crew_generator.gd`'s `_name_from()`), but `FIRST` and `LAST`
were two FLAT lists drawn independently. `LAST` held nothing but Finnish
surnames — so anyone whose first name landed non-Finnish (`Ahmed`,
`Nadia`, `Goran`…) got a Finnish family name **every single time**, not
"eventually" the way `crew_generator.gd`'s own warning describes
("the randomiser would quietly turn the neighbourhood Finnish over a
long campaign"). It wasn't quiet or gradual here; it was 100% of the
time from the first roll, on both the six authored crew slots
(`nameFrom()`, keyed off crew id) and every hireling `roster()` /
`hireling()` ever produced — which also means every hire v4.21 offered
through the pool up to now.

- **`GIVEN`/`FAMILY`**, `crew_generator.gd`'s exact origin-keyed tables
  (fi/so/vi/yu/ee/ru, diacritics intact), replace the flat `FIRST`/`LAST`
  pools. `GIVEN` is exported for the test suite; `FAMILY` stays private.
- **`pairedName(...seed)`** rolls one origin, then a given and a family
  name from THAT origin's pool — `_name_from()`'s own shape — and both
  `nameFrom(seed)` (the six authored crew slots) and `hireling()`'s
  `name` field now call it instead of drawing the two halves apart.
  Nothing else in `hireling()` changed: aptitudes, traits, career stage,
  and the nickname roll all use the same seeds and code as before.
- **`people/test/roster.mjs`'s DESIGN_LOCKS §9.2 test** used a hand-kept
  set of "the non-Finnish first names" to split the roster for the
  statistical-independence check — the exact kind of drift-prone list
  the fix above replaces elsewhere, so it would have silently stopped
  testing anything the moment the pool changed. Rewritten to read origin
  back off `GIVEN` itself.
- **`port/vectors.mjs`'s `people@1` fixture went stale** the moment the
  output changed (rows compare unequal — that's the mechanism, not a
  bug) and was regenerated to **`people@2`** (`node port/vectors.mjs`,
  24 rows, same seeds/indices as before — only the generated names and
  nicks differ, e.g. `port:0` was `"Tero Nurmi"` before and is now
  `"Sergei Ivanov"`).

**Verified**: `node people/test/roster.mjs` — 23/23, including the
rewritten origin-independence check. All bare-node project gates green.
`port/vectors.mjs --check` clean at `people@2` (was correctly STALE
before regenerating — confirmed the mechanism caught the change rather
than silently passing). The v4.21 hiring scratch script and the real
Playwright hiring-UI run were both re-run against the new names and stayed
green (hire flow, cash, roster membership, pool exclusion, deployability,
wage collection — none of that logic reads a specific name, so nothing
there was expected to move, and nothing did). `v3-playthrough.cjs`
unchanged at 23/28 (same pre-existing failures, confirmed against a
stashed `main`).

**Not attempted:** the pools themselves are still small (`GIVEN`/`FAMILY`
are `crew_generator.gd`'s own tables, and that file already calls its own
pools a first guess) — widening them is a content task, not a bug; this
version only fixes how the two halves are drawn relative to each other.
The six authored crew's displayed names change with this fix (a
consequence of the pool swap, not a separate decision) — nothing pins a
specific authored-crew name anywhere in `web/js/v3` or its tests, so this
was not treated as a compatibility break.

### Port
- **rules:** ported — `crew_generator.gd`'s `GIVEN`/`FAMILY` tables and
  `_name_from()`'s same-origin discipline are the canonical copy; nothing
  to re-port.
- **data/vectors/meshes:** `port/vectors/people.json` moved to **rev 2** —
  name it as such in any Godot-side changelog that tracks vector revs.
- **presentation:** none — no UI changed shape, only the names it shows.
- **status:** the name-pairing bug is closed. Next in order: campaign
  progression (leveling, chapters, equipment decay, career lifecycle),
  then `ja` localization for the battle UI, then the hardcoded
  `bulletin[0]` in news — see `QUEUE.md`.

## v4.21 — 2026-08-29

**The hiring pool, ported.** Third item on the audited "continue in order"
list: `crew_generator.gd` — the disposable half of the roster
(COMBAT.md §7, decision 2b) — had nothing in `web/js/v3` at all. Walking
into a fight with only the six authored crew, forever, was the whole
gap.

Two generators already existed in this codebase and neither alone could
drive a hire: `crew_generator.gd` rolls a battle-deployable person (one
of the six art-backed roles, condition/nerve/tempo, a wage, real
portrait/torso/legs ids) but names them from a flat, un-paired pool and
gives them no traits worth reading; `people/roster.mjs`'s `hireling()`
rolls a genuinely interesting person (paired first/family names from ONE
origin — the exact discipline DESIGN_LOCKS §9.2 asks for — real traits,
a career stage) but has no wage, no combat stats, and no art ids. Asked
which to build on, the owner chose **combine both**.

- **New `people/hiring.mjs`.** `hireCandidate(seed, i)` calls `hireling()`
  for the name and the flavour, then rolls a role and battle stats the
  same way `CrewGenerator.generate()` does — same `ROLES`, `ROLE_BASE`,
  `ROLE_COMPETENCIES`, `PORTRAITS`, and `SPREAD` tables, read off
  `crew_generator.gd` rather than invented. Seeded through this
  codebase's one hash convention (`market/model.mjs`'s `rand01`) instead
  of Godot's own `RandomNumberGenerator` — `PORTING.md` §4: rules travel
  as (input, output) pairs and a fixed data shape, not a shared RNG
  implementation. `roster.mjs` itself is untouched, so `port/vectors.mjs`'s
  existing `people@1` fixture (24 rows) stays valid.
- **`state.js` gains `state.hiredCrew`** (persisted, keyed by id) — a
  second crew-record source alongside the static `data.crew` Map, since a
  hired-off-the-street candidate does not exist in content loaded at
  boot. **`crewRecord(state, data, id)`** checks both and every existing
  call site that assumed `data.crew.get(id)` was the only source now
  goes through it — `deployedCrew()`, the critical-wound log line in
  `chooseEnding()`, and (a real, previously-latent bug) `settleNight()`'s
  wage sum, which used `content.crew.find(...)` and would never have
  matched a generated id, so a hired crew member's wage would silently
  never have been collected.
- **`hiringPoolFor(state, data)`** wraps `hiringPool(seed, day)`, derived
  from the campaign seed (`state.seed`, defaulted to `GameState.gd`'s own
  constant `20030101` — a fixed date-shaped seed, not a random roll) and
  the current day, so the offer is stable across renders and cannot drift
  out of sync with the day — walking away and back does not reroll the
  board. Ported `GameState.gd`'s `hiring_pool()` exactly: candidates
  already on `state.recruited` are filtered out of the pool, so a hired
  person stops being offered next to themselves.
- **`hireFromPool(state, data, candidateId)`** ports `GameState.gd`'s
  `hire()`, signing-fee included: the fee is the candidate's own wage,
  charged once up front, and the hire fails outright if cash can't cover
  it — the owner's own comment there calls this a PLACEHOLDER, "never
  playtested," and this port carries that caveat forward rather than
  smoothing it into something that reads as settled design.
- **UI**: a new "HIRE / TODAY'S CANDIDATES" panel in the ledger
  (`app.js`) lists the day's three offers (name, role, age, one trait
  line, the fee) each with a HIRE button, disabled and labelled CANNOT
  AFFORD when short on cash. The existing CREW panel's grid now includes
  hired-off-the-street crew alongside the authored six;
  `renderCrewCard()` falls back to a hire candidate's first trait line
  where an authored member would show `member.strength` (a field a
  generated person never has).

**Verified**: all bare-node gates green, `port/vectors.mjs --check`
green (`people@1` unaffected). A scratch bare-node script exercised
`hiringPoolFor`/`hireFromPool`/`crewRecord`/`settleNight` directly:
determinism across repeated calls on the same day, the signing fee
charged exactly once, insufficient cash refused, a hired candidate
dropped from the next pool read, deployability alongside authored crew,
and wage collection on night settlement for a hired-off-the-street
person specifically (not just the authored six). A real Playwright run
against the live UI hired a candidate through the actual HIRE button and
confirmed the cash drop, the roster/hiredCrew update, the candidate's
disappearance from the pool, and their appearance in the CREW grid, with
no new console errors. `v3-playthrough.cjs` unchanged at 23/28 (the 5
failures are pre-existing on `main`, confirmed by re-running it stashed).

**Not attempted:** no way to fire or release a hired crew member (Godot
has none either — `state.crewStatus`'s `'missing'` status already has
nowhere further to go, per `QUEUE.md`'s v4.19 note, and this is the same
gap surfacing a second way); no UI to view a hired candidate's full
trait list, only the first one; the six recycled portraits are exactly
as flagged a placeholder in `crew_generator.gd`'s own comment, not
expanded; `ja` locale strings for the new panel — the panel follows the
existing precedent that most non-battle panel labels in `app.js` are
English-only text, not run through `tr()`, so this does not widen the
localization gap `VERSIONS.md`'s ordered list already tracks as its own
item.

### Port
- **rules:** ported — `crew_generator.gd`'s tables and the signing-fee
  behaviour are the canonical copy; nothing to re-port.
- **data/vectors/meshes:** unchanged. `people/roster.mjs` and its
  `people@1` vector fixture are untouched.
- **presentation:** the HIRE panel is `web/`-only UI.
- **status:** hiring pool lands. Next in order: `roster.mjs`'s
  name-pairing bug (its `FIRST`/`LAST` pools are flat and drawn
  independently, unlike `_name_from()`'s same-origin discipline this
  version just leaned on for `hireling()`), then campaign progression —
  see `QUEUE.md`.

## v4.20 — 2026-08-28

**In-combat item use, ported.** Second item on the audited "continue in
order" list: `fight_manager.gd`'s `Command.Type.ITEM` — a fighter using a
carried consumable mid-fight — had no reference anywhere in `web/js/v3`.

- **`equipment.js` gains `itemsFrom()`** — `EquipmentRules.items()`
  ported exactly: every `content.equipment` entry with `kind: 'support'`
  gets the same generic `{effectType:'signal', magnitude:1, target:
  'ally', singleUse:false}` shape. Today that is exactly one entry
  (feature-phone) — the slice's only support item.
- **`battle.js` gains `useItem()`**, ported from `_resolve_item()`'s
  effect-type match. Honest about what it found: Godot's own match has no
  `'signal'` branch, so using the slice's one registered item is a legal
  command on BOTH builds that logs and spends the action without changing
  a single stat — not a gap this port introduced, a gap it faithfully
  reproduced rather than quietly "fixed" by inventing an effect Godot
  itself doesn't have. `restore_condition` and `restore_nerve` — the two
  effect types this build actually has a stat for — are real and would
  fire the moment content registers an item that uses them.
- **`item_ids` follows `battle_builder.gd`'s exact rule**: a crew
  member's `initial_equipment` filtered to `feature-phone` specifically
  — other carried equipment is a held WEAPON, not a usable item — and
  opponents never get any (`_opponent_to_unit()` sets none either).
- **A "USE · Feature-phone" button** appears in the battle console only
  for a unit that actually carries one, one click like brace (no target
  picker — Godot's `target: 'ally'` implies one, building it for an item
  with no observable effect on either build is not attempted here).

**Verified**: all bare-node gates green, `port/vectors.mjs --check`
green, `v3-playthrough.cjs` unchanged at 23/28. A real Playwright run
used the item through the actual UI and confirmed the log line, the
spent action, and no stat change (the honest, faithful result).

**Not attempted:** wiring item use into `autoCommand()`'s AI scoring —
Godot's own comment on its flat `0.5` score ("extend per item type")
already marks it a placeholder, and risking the tested, previously-
regressed auto-play scorer for a currently-inert command was judged not
worth it this pass. An ally-target picker, per the note above.

### Port
- **rules:** ported — nothing to re-port, Godot has the canonical copy.
- **data/vectors/meshes:** unchanged. **presentation:** the button is
  `web/`-only UI.
- **status:** item use lands. Next in order: the hiring pool
  (`crew_generator.gd`), then `roster.mjs`'s name-pairing bug — see
  `QUEUE.md`.

## v4.19 — 2026-08-28

**Police and heat (COMBAT.md §9.5), ported.** Owner: "continue in order" —
the first item on the audited list of Godot mechanics with no web
counterpart: `fight_manager.gd`'s heat/police intervention (spawn on a
threshold, the player's posture choice, arrest-vs-rescue), previously not
referenced anywhere in `web/js/v3`. Ported into `battle.js` as a real
third combat side rather than a stand-in.

- **Heat accrues per round** (`+1`), **per downed body either side**
  (`+2.5`), and **once**, the first round any fighter who acted was
  holding a lethal-held weapon (`+4` — `equipment.js`'s `lethal` flag,
  already covering blades as well as firearms, not a separate check
  invented for this). At `HEAT_THRESHOLD` (12) the police arrive — 2 to 5
  of them, scaled to how far past the threshold heat climbed, filling
  lanes from the centre outward at whichever end the side still standing
  in greater numbers is NOT behind (§9.5.1: "the ones who look like they
  are winning are the ones who look like they started it"). Skipped
  entirely for a training battle — "no cost, this is a test area" (v4.18)
  now covers heat too, not just injury and the campaign clock.
- **Police are a real third side** (`battle.police`, `side: 'police'`),
  occupying the shared grid like anyone else — they block movement and
  stop a non-piercing shot exactly like a body from either crew — but
  `attackTargets()` now explicitly excludes `'police'` from ever becoming
  a valid target for either side, matching `Fighter.Side.THIRD_PARTY` /
  `Disposition.REACTIVE`: on the board, not yet anybody's enemy, starting
  nothing. They never act — this build's simple deterministic AI has no
  concept of a third side taking a turn, and neither does Godot's (`"noth-
  ing gives them a turn yet — that is the next piece"`).
- **The posture choice outranks every other command** (§9.5.2) while
  awaiting an answer: `attack`/`brace`/`move`/`end-turn`/`withdraw`/
  `negotiate`/`autoCommand` all refuse to act, and the battle console
  replaces its whole action panel with the two available postures —
  matching `formation_battle.gd`'s own framing exactly. ENGAGE (fighting
  the police) is refused, not faked: neither build has a real third
  combat side to run that fight on.
- **`resolvePoliceOutcome()`** ports `_resolve_police_outcome()` exactly:
  BACK_OFF loses every downed player to the police; HELP_FRIENDS spends
  standing crew to pull the fallen out, nearest the entry point first (the
  ones actually in danger), and a rescue close enough that the helper
  "walks into it" (within `RESCUE_DANGER_DEPTH`) costs the helper too — a
  body on its feet for a body on the ground, usually a bad trade and meant
  to be. Verified against a hand-placed scenario (near/far fallen, one
  standing helper) matching Godot's own function line for line.
- **The consequence lands in `recordBattleConsequences()`** (app.js): a
  taken player's status becomes `'missing'` — reusing the status value
  `deployedCrew()` already excludes on, not a new vocabulary half the
  codebase wouldn't recognise — instead of the ordinary wounded/critical
  path; a STANDING helper taken during a rescue gets the same outcome
  despite never being wounded in the fight itself, which is the whole
  point of the trade being real.

**Verified**: all bare-node gates green, `port/vectors.mjs --check` green,
`v3-playthrough.cjs` unchanged at the established 23/28 baseline. A real
Playwright run drove the police panel directly: forced heat to threshold,
confirmed the action panel is replaced by the posture choice, confirmed
two blue-bordered police tokens render on the board (a new `.unit-token
.police` treatment, `--police` added to the palette), clicked BACK OFF,
confirmed the panel reverts and the correct crew member is recorded taken.
`web/test/v3-battle.mjs`'s existing 100+-round auto-play regression test
now also doubles as heat-clock coverage — the fight runs long enough to
cross the threshold on its own, and the harness answers the posture the
same way a player would (HELP_FRIENDS, the branch with real logic to
exercise) rather than getting stuck, which it now correctly would without
an answer.

**Not attempted here:**

- **`Command.Type.ITEM`** (in-combat item use) — next on the audited list,
  a separate mechanic from police/heat and not touched by this version.
- **Police taking a real turn.** Both builds currently have them stand and
  be seen; Godot's own comment names this as future work, not a gap this
  version was expected to close.
- **A 3D-specific police body pose/animation.** `render3d.js` loads the
  same registered `cast3d-enforcer-v01` Godot's own `UNIT_BY_ROLE` uses for
  police (the generic non-player fallback already resolved to it
  correctly, needing no new mapping) — no clip wiring, matching the
  existing "no animation" disclaimer standing since v4.14.

### Port
- **vectors:** unchanged.
- **data:** unchanged.
- **rules:** THIS is the port — `battle.js`'s heat/police block mirrors
  `fight_manager.gd`'s constants and control flow directly; nothing to
  re-port from web to Godot, since Godot already has the canonical copy.
- **meshes:** none new — uses the enforcer body already registered.
- **presentation:** the police-choice panel and unit-token treatment are
  `web/`-only UI, patterned after `formation_battle.gd`'s own framing but
  not a pixel port of it.
- **status:** heat/police lands. Item use, the hiring pool, `roster.mjs`'s
  name-pairing bug, campaign progression (leveling/chapters/equipment
  decay/career), `ja` localization for the battle UI, and the news-bulletin
  lookup are next in the audited order — see `QUEUE.md`.

## v4.18 — 2026-08-28

**The Hermanni skate park is a real, playable test area for battle
training.** Owner ruling, directly: "add the Hermanni spot as a test area
for battle training in Era1. keep putting parity there." `stage3d-hermanni-
skatepark-v01` had been registered art since it arrived — a real, textured
concrete skate park glb — and QUEUE.md's own "The skate park arena — a
canon decision nobody has made" recorded it as "placed nowhere," reachable
only through `?stage=` on the Godot side and not renderable as an arena on
`web/` at all (`render3d.js` only ever loaded the cast, never a stage —
named explicitly in v4.14's "not attempted" list). This closes both gaps
at once: the arena gets a real place in the game, and `render3d.js` gains
its second capability.

- **`hermanni_skatepark` (new anchor, `map/kallio-era1-2003-v1.json`,
  15th anchor)** — `sliceState: 'training'`, a value that exists nowhere
  else on purpose: it keeps the anchor out of the 11 `active` anchors
  `board.js`'s market participates in (a training ground has no market
  offers, no schedule slot, no travel-time economy) while still rendering
  and being selectable like any other anchor. Its wgs84 is nudged to sit
  just inside the locked production boundary and marked `representative-
  inside-production-boundary` — the exact compromise `suvilahti`'s anchor
  already uses for the same reason (the real district sits just past the
  boundary; QUEUE.md's skate-park entry names this precisely). No edge
  connects it to the route graph: reaching a practice ground isn't a
  smuggling run, and inventing a tram/street connection with no research
  behind it would be exactly the "invent first" TRANSIT_LAYERS.md's own
  ruling #3 forbids.
- **`battle-hermanni-training` (new battle, 4th authored battle — the
  pinned count in both `content/validate-slice.mjs` and `v3-contract.mjs`
  moves 3→4 deliberately, matching the existing convention for
  intentional battle additions)** — a repeatable, no-stakes 3v3 against a
  fixed training set (`hold-position` intent, one of each: baseball-bat/
  front-adjacent reach, folding-knife/front-only, first-handgun/all-rows) —
  chosen to exercise the full reach-pattern and cover system the grid
  rebuild (v4.15) shipped, in one sparring session. `scene_asset_id` is
  the real registered manifest id (`stage3d-hermanni-skatepark-v01`)
  directly, the same convention `battle-kattilahalli-3v3` already uses.
- **A training battle costs nothing, by construction, not by a special
  case scattered through the code.** `battle.js`'s `missionId` derivation
  — previously a two-way ternary that could not correctly support a third
  battle, let alone a fourth — becomes a real `BATTLE_MISSION` lookup;
  anything absent from it (any new battle) gets `missionId: null`, and
  `resultEffects()` already treated a missing mission as "no effects."
  `recordBattleConsequences()` (app.js) now also skips the permanent
  crew-condition damage and the campaign-clock advance specifically when
  `battle.training` is true — verified end-to-end with a real Playwright
  run: fight, withdraw, finish, and the campaign day and every crew
  member's condition are bit-for-bit unchanged after.
- **`render3d.js` renders the real arena now, not just the cast.**
  `loadStageModel()` loads whichever asset a battle's `scene_asset_id`
  names IF it is itself a registered `mesh-3d` asset (which is exactly
  how `battle-kattilahalli-3v3` and the new training battle both already
  author it) — battles with real 2D scene art (karhupuisto, courtyard)
  have no such entry and render exactly as before. The arena is scaled by
  the same fixed 5.4 `battle_stage_3d.gd`'s `_build_stage()` uses, then
  centred on its own bounding box and dropped so its lowest point sits at
  y=0 — NOT a port of Godot's real auto-fit (vertex-sampling the open
  middle of the mesh to find the true walkable surface, then deriving the
  board's own cell size from the measured footprint); this build's board
  is already a fixed size, so the arena only needs to look right under
  it, and that gap is named rather than silently simplified away. A new
  `stage3d-arena` class (parallel to `stage3d-ready`) only appears once
  the real arena mesh has actually loaded, and only then does CSS hide
  the flat 2D scene image underneath — this quietly fixes
  `battle-kattilahalli-3v3` too, which had been pointing its 2D
  `<img>` at an unloadable `.glb` URL with nothing behind it since v4.14.
- **`battle_stage_3d.gd` gets a one-line fix**, the only Godot-side edit
  this version makes: `STAGE_BY_SCENE` had no entry for the real
  registered id (`stage3d-hermanni-skatepark-v01`), only for the `scene-`
  alias — a battle authored with the real id (as `battle-kattilahalli-
  3v3` already established the convention for) would have silently
  fallen through to the default backyard on Godot's side while `web/`
  showed the correct arena. Added, mirroring the exact pattern the
  kattilahalli entry already uses two lines above it.
- **The stale "CANON NOTE" on the registered asset itself
  (`art/v3/manifest.json`) is updated** — it had said "NOT placed at any
  anchor... until someone rules." Someone has.

**Verified**: `map/validate-map.mjs`, `content/validate-slice.mjs`,
`v3-contract.mjs` (pinned counts moved deliberately), `v3-battle.mjs`,
`missions`/`market` model suites, `port/vectors.mjs --check` all green;
`v3-playthrough.cjs` unchanged at the established 23/28 baseline. A real
Playwright run (SwiftShader) drove the actual UI: selected the anchor,
started training, confirmed `stage3d-arena stage3d-ready` on the stage,
screenshotted the real arena with six character models standing in it,
withdrew, finished, and confirmed the campaign day and crew condition
were untouched. No new console errors beyond the same pre-existing,
unrelated `hub/shell.js?v=` 404 every prior version this session has
disclaimed.

**Not attempted here:**

- **The auto-fit arena system** (vertex-sampled ground height, board size
  derived from the measured arena) — named above; this build's fixed
  board and a bounding-box ground estimate are the honest substitute.
- **A second or third training battle.** "Test area" implied one
  repeatable session is enough to start; more sparring configurations
  (different weapon sets, different formats) are additional content, not
  required by this version.
- **`battle-kattilahalli-3v3`'s pre-existing mission-sharing with
  `battle-courtyard-3v3`** — noticed while building the new
  `BATTLE_MISSION` table, preserved exactly as it was rather than
  silently "corrected," since whether that sharing is intentional is a
  separate question this version does not resolve.

### Port
- **vectors:** unchanged.
- **data:** `content/era1-slice-v1.json` (`battle-hermanni-training`) and
  `map/kallio-era1-2003-v1.json` (`hermanni_skatepark`) are the shared
  source both builds read — Godot needed no content change.
- **rules:** the training-battle no-consequence behaviour
  (`missionId: null` → no effects, `battle.training` → no injury/clock
  cost) is `web/`-only bookkeeping around content flags Godot already
  reads the same way (an absent mission link, an explicit `training`
  field) — nothing to re-port.
- **meshes:** none new — uses the arena already registered.
- **presentation:** `render3d.js`'s arena loading is `web/`-only, closing
  a gap named since v4.14; the one Godot edit (`STAGE_BY_SCENE`) is a
  missing-key fix, not new presentation.
- **status:** the Hermanni arena is placed and playable on both sides.
  MARK, anchor cover, persistent injuries, tempo/initiative, L3/L4
  transit, the wait mechanic, and the corridors underlay remain open —
  see `QUEUE.md`.

## v4.17 — 2026-08-28

**The fake straight-line edges are gone from the route map.** Owner,
directly, minutes after v4.16 shipped the real transit network: "the
direct map lines from location to the next don't make sense so let's
remove those. you only use trams, metro, or go by foot on bigger actual
streets." Every anchor pair in `data.map.edges` had been drawn as a
straight schematic segment (`.map-edge`, tinted by mode) regardless of
what actually lay between the two points — and once the real curved HSL
geometry was drawn right next to it in v4.16, a diagonal line cutting
through blocks a real tram or a real street would never cross read as
straightforwardly wrong rather than as a stylised abstraction.

- **`renderRoute()`'s `edgeSvg` (the always-on web of every connection)
  is removed**, along with the now-dead `.map-edge`/`.map-edge.tram`/
  `.map-edge.metro` CSS. `data.map.edges` itself is untouched — it is
  still the graph `shortestPath()` plans a route over, and it still
  carries a real `corridor` id per edge (`e.g. "hameentie"`,
  `"fleminginkatu"`) that was never fictional to begin with. Only the
  ALWAYS-VISIBLE straight-line rendering of every possible connection is
  gone; the DATA a route is planned over is unchanged.
- **What stayed, and why**: the player's own actively-chosen route
  (`.map-route`, drawn only once a route is drafted or pinned) is left
  as a straight highlighted line between its stops. It is not what the
  owner's "direct map lines from location to the next" describes (that
  read as the persistent all-pairs web, always on, not the one path a
  player picked); it is also the one line this build has no real street
  geometry to replace yet — same honest gap `QUEUE.md`'s v4.16 entry
  already named. `ordinaryFlowSvg()`'s ambient drifting dots are also
  untouched — they render as points, not lines, and were not the thing
  reported.
- **Verified by screenshot**: the route map now shows only the real
  transit network and the fourteen anchor dots at rest; drafting a route
  via `debug.setState({ route: {...} })` still draws `.map-route`
  correctly. No new console errors.

### Port
- **vectors/data/rules/meshes:** unchanged.
- **presentation:** `web/`-only visual cleanup; nothing for Godot to
  re-port (`city_map.gd` never drew this schematic edge web — it draws
  the real corridor-and-street data directly, per `TRANSIT_LAYERS.md`
  §10.8's `map/kallio-corridors-v1.json` underlay, which `web/` still
  does not load).
- **status:** the straight-route highlight and the ambient flow dots are
  the two remaining places this build still draws a straight line
  standing in for a real path — see `QUEUE.md`.

## v4.16 — 2026-08-28

**The real transit network reaches `web/`'s map — L2, ported.** Owner
picked "map / economy" as the next Godot→web gap after the grid rebuild
(`QUEUE.md`'s "Sync fire was designed in the wrong build" entry had flagged
`TRANSIT_LAYERS.md` and `MARKET.md` as substantial, owner-ruled systems
never engaged with this session). Audited both against the current build:
`MARKET.md`'s economy is NOT a Godot-ahead gap — `web/js/v3/board.js` /
`market/model.mjs` already exceed Godot's simple `market_ledger.gd` (see
v4.13/earlier audit) — but the map is: `city_map.gd`'s L2 (real HSL tram
and metro geometry, `TRANSIT_LAYERS.md` §3, live on the Godot board since
2026-08-27) had no counterpart here at all — `web/`'s route screen drew
twelve schematic anchor dots, straight-line edges, and one hand-sketched
dashed rail path with no relation to a real network.

- **`map/tools/transit-layer.mjs` (new)** — `buildTransitLines()` moved out
  of `godot/tools/build-map-geometry.mjs` verbatim (confirmed byte-identical
  output before/after), so it is now a SHARED module rather than something
  only Godot's build could call: real GTFS geometry for the seven services
  that actually serve Kallio (`TRANSIT_LAYERS.md` §10.5), real per-line
  colours, the same corridor-fanning algorithm `map/tools/master-plate.mjs`'s
  offline plates use, projected into the shared board coordinate space.
  `godot/tools/build-map-geometry.mjs` now imports it instead of defining
  it locally — one algorithm, not two copies that can drift.
- **`map/tools/build-transit-layer.mjs` (new)** — calls the same function
  and commits the result as `map/kallio-transit-layer-v1.json` (63 KB, 9
  services), matching the naming and `--check`-gated convention of its
  sibling committed extracts (`kallio-rail-v1.json`, `kallio-corridors-
  v1.json`). `web/` has no build step (`CLAUDE.md`), so the derived layer
  has to already exist as a file a plain `fetch()` can read — this is DATA
  (`PORTING.md` §1), generated once from committed sources and shared, not
  ported or reimplemented per side.
- **`web/js/v3/content.js`** loads it alongside the existing map/content
  fetches; **`web/js/v3/app.js`**'s route screen draws it as a new
  `transitLayerSvg()` layer, between the paper board background and the
  existing schematic anchor graph — hard dark keyline under each line's
  real HSL-derived colour (`§9.3`'s Era I "printed" register: flat colour,
  no glow, since this build has no live layer for a glow to distinguish
  from), a rounded paper-chip badge with the line's own number where it
  crosses the visible board, ink colour picked by the SAME relative-
  luminance formula Godot's `Color.get_luminance()` uses so a chip's text
  contrast rule isn't invented twice. The old single hand-drawn `.map-rail`
  dashed path — the exact leftover `build-map-geometry.mjs`'s own comment
  names as replaced on the Godot side — is removed rather than left drawn
  underneath the real thing.
- **The schematic anchor graph (`data.map.edges`, `.map-edge`) is
  untouched and stays** — `shortestPath()` still routes over it, and it
  is not the same graph as the real transit geometry (it has no per-stop
  structure to route over). The new layer is the real network a Kallio
  player recognises; the schematic graph is still what "pin a route"
  clicks against. Two data shapes doing two different jobs, not a
  duplication to resolve.
- **Verified by screenshot** (`PHASING.md` standing rule 4), not by "no
  console errors": nine lines, fourteen chips, distinct real colours,
  running the correct corridors past the correct anchors (the metro through
  Hakaniemi, tram 7 and tram 3 sharing Hämeentie fanned apart rather than
  overdrawing one line). No new console errors beyond the same pre-existing
  unrelated `hub/shell.js?v=` 404 v4.15 already disclaimed.

**Not attempted here:**

- **L3 (live vehicles) and L4 (pressure/congestion)** are explicitly
  "proposal and phase-gated" per `TRANSIT_LAYERS.md`'s own status line —
  nothing exists on the Godot side to port yet, so building either here
  would be new cross-build design work, not a port.
- **The waiting-for-a-real-tram mechanic (`TRANSIT_LAYERS.md` §4)** —
  Story/Timetable/Live rate modes, the service model's `nextDepartures()`,
  the wait screen — is design proposal only, not canon, and not built on
  either side.
- **`MARKET.md`'s own §8 spec gaps** (factor-breakdown bars, map-integrated
  info-state marks, no drinking/condition UI) are real but are NOT a
  Godot-ahead gap — `web/`'s economy already leads Godot's — so they are
  out of scope for a Godot→web port pass and belong to `web/`'s own
  backlog instead.
- **No route-planner integration.** Clicking a route still plans over
  `data.map.edges`; the real transit layer is not yet consulted to prefer
  or narrate a route along an actual tram line.

### Port
- **vectors:** unchanged.
- **data:** `map/kallio-transit-layer-v1.json` is new, committed, shared —
  `map/tools/build-transit-layer.mjs --check` is the gate (wired into
  `web/tools/check-project.mjs`); regenerate with
  `node map/tools/build-transit-layer.mjs` whenever `map/kallio-rail-v1.json`
  changes.
- **rules:** none — this is a presentation/data slice, no combat or
  economy rule moved either direction.
- **meshes:** none.
- **presentation:** `web/`'s own printed-register rendering of the shared
  layer; Godot's `city_map.gd` is untouched (confirmed via a byte-identical
  `data/map-geometry.json` before/after the `transit-layer.mjs` extraction).
- **status:** L2 landed on `web/`. L3/L4 and the wait mechanic remain
  proposal-only on both sides — see `QUEUE.md`.

## v4.15 — 2026-08-28

**The grid rebuild: `battle.js`'s board IS `board.gd` now, not a JS
invention of its own.** Owner ruling, this same day: "the grid structure
was already set and much bigger. please check Godot repo for actual
details" — followed by "use all the Godot info, never revert to the JS
version. do this until all Godot features are in the JS version." v4.14's
`render3d.js` had positioned real meshes correctly onto `battle.js`'s OWN
small mirrored 3-lane board, which was never a port of anything: two
private per-side grids, adjacency-limited reposition, and role-based reach
shortcuts (`role === 'watcher' || role === 'fixer'`, a hardcoded
`first-handgun` special case) hand-invented for this build and never
checked against Godot's real combat code. This version replaces that board
and its reach/movement rules wholesale with a faithful port of
`godot/scripts/fight/board.gd`, `battle_builder.gd`, and
`equipment_rules.gd`.

- **`web/js/v3/grid.js` (new)** — `FightBoard`, ported: 6 lanes, ONE unified
  depth axis shared by both sides (`totalRows() = 8`: 3 player rows + 2 real,
  occupiable neutral rows + 3 opposition rows), front nearest the midline
  for both sides, `depthOf`/`rowOf`/`bandOf` as the exact inverse pair
  `board.gd` defines. Authored content ("front-2") is centred onto the wider
  canon board via `AUTHORED_LANES`/`authoredLaneOffset()`
  (`battle_builder.gd`'s `_authored_lane_offset()`), and `deployOrder()` /
  `defaultPlayerSlot()` port `_deploy_order()` / `_default_player_slot()`
  exactly — front rank first, each row read from the lane centre outward,
  two-fighter crews holding the centre lane at two depths instead of
  spreading wide.
- **`web/js/v3/equipment.js` (new)** — `EquipmentRules.weapons()`, ported:
  the five `reach_pattern`s (`front-same-lane`, `front-same-or-adjacent-
  lane`, `clear-same-lane-through-front`, `front-same-lane-through`,
  `front-wide-short`) and the `HOLD_TUNING` harm/nerve table, read straight
  off each item's own `hold`/`reach_pattern` in `content.equipment` — not a
  hand-kept catalogue in `battle.js`.
- **Reach is equipment-only now — nothing reads `role`.** The old
  `role === 'watcher' || role === 'fixer'` lane-only exception and the
  `first-handgun` special case are both gone; `attackTargets()` (ported from
  `FightManager._get_attack_targets()`) walks the shared depth axis outward
  from the attacker per lane, checking cover then occupancy, non-piercing
  stopping at the first body or soft cover, piercing continuing to hard
  cover. A fighter who has advanced out of their own band counts as FRONT
  by definition (`row_of()` returning -1 falls back to `ROW_FRONT`) — a
  normal position on this board, not an edge case, and now vectored
  (`sync@2`'s `advanced-past-own-band-still-counts-as-front`).
- **Cover is real now.** `battle.cover` (built from each battle's own
  `cover` field via the same `parseCell()` opponent cells use) blocks a
  non-piercing walk at the exact depth it sits on — including the depth a
  body is standing on, since Godot's own cover check runs before the
  occupancy check at each step. `battle-courtyard-3v3`'s "stone-bin" at
  the opposition's front-1 is a genuine no-shot cell now; the sync-fire
  vectors were moved off it on purpose, not by accident (see below).
- **Reposition is a placement anywhere free, not a step.** `free_slots_for()`
  (ported as `validMoveCells()`) has no adjacency check in Godot at all —
  the old build's Manhattan-distance-1 rule was never a port either. Godot's
  own version loops `range(3)` rather than `FightBoard.total_rows()`, which
  — per `board.gd`'s own docstring, "a `range(3)` in the intent scan" was
  one of four places a leftover three-row assumption hid, three of which
  were already found and fixed there — reads as an unported leftover: it
  would silently cap every fighter, opposition included, at depths 0-2 (the
  PLAYER's home band), contradicting both the function's own comment
  ("free cells on this unit's own half-board") and the owner's board.gd
  ruling ("crews start in their colour areas and can move to ALL coloured
  areas"; the neutral rows are explicitly "ground a unit can be pushed or
  repositioned into"). This port uses the documented-correct wide range
  rather than replicating what reads as a bug — flagged in `battle.js`'s
  own doc comment rather than silently diverging, for whoever ports
  `free_slots_for()` next to weigh.
- **The 2D formation board (`app.js`) and the 3D stage (`render3d.js`) both
  read the SAME `grid.js` slot** a unit's `cell` now carries (a `slotKey`
  — `"lane,depth"` — not the authored "front-2" text, which cannot name the
  neutral cells a unit can now stand in). `cellPosition()` lays depth out
  vertically (player's own back row at the bottom, the opposition's at the
  top) across one continuous 48-cell board instead of two mirrored 3×3
  halves; `worldFor()` maps the same slot into 3D space, with the camera
  and ground plane resized for a board that is now deeper than it is wide.
  `describeSlot()` (grid.js) extends Godot's own `cell_name()` — which is
  only ever called on a side's own band — to label the real neutral cells
  too, for logs and aria-labels.
- **`web/test/v3-battle.mjs`, `port/vectors.mjs`'s sync-fire vectors, and
  `web/test/v3-playthrough.cjs` all updated for the real board**: cells are
  set via `parseCellFor()` rather than assigned as raw authored strings
  (which are no longer what `unit.cell` holds); the sync-fire vectors'
  `watcher-and-fixer-reach-by-lane-alone-ignoring-row` scenario — testing a
  rule that no longer exists — is replaced with
  `advanced-past-own-band-still-counts-as-front`, a real ported rule worth
  protecting; the formation-cell count assertion moves from 18 (two mirrored
  3×3 halves) to 48 (one 6×8 board). The 2v2 smoke battle's auto-play safety
  cap moves from 60 to 150 rounds: the ported deployment for a 2-fighter
  crew no longer happens to land lane-for-lane with this battle's authored
  opponent positions the way the old board's hand-picked opening cells
  coincidentally did, so `HOLD_THE_LINE`'s real GUARD-over-REPOSITION
  weighting (`stance.js`, ported from `fight_manager.gd`) makes an
  out-of-reach crew brace far more often than it drifts into range before
  the fight resolves — a real consequence of the port, not a bug in it.

**Verified**: `map/validate-map.mjs`, `content/validate-slice.mjs`,
`v3-contract.mjs`, `v3-state.mjs`, `v3-battle.mjs`, `missions/test/
model.mjs`, `market/test/model.mjs`, `port/vectors.mjs --check` (`sync`
moved `1 -> 2`, four other vector files unchanged) all green.
`v3-playthrough.cjs` (real Chromium) passes the same 23/28 it passed before
this version, including the two checks this version touches directly
("2v2 renders four modular combatants", "the shared formation board
renders every lane and depth" — 48, not 18); the 5 pre-existing failures
(a stale `hub/shell.js?v=` reference this repo has never carried a real
`hub/` for, a map-anchor-count assertion, and two `.toko` viewport checks
tracked in `QUEUE.md`) reproduce identically on `main` before this change
and are untouched by it — confirmed by running the same gate against a
stash of this version's diff. The v4.14 3D stage was also re-verified by
screenshot against the new coordinates (real Playwright + SwiftShader,
not "no console errors"): four distinct meshes at four distinct depths on
the wider ground plane, no new errors beyond that same pre-existing
`hub/shell.js` 404.

**Not attempted here — comprehensive parity is a direction, not one
version's scope, and this is the grid/reach/cover/deployment slice of it:**

- **MARK** (`fight_manager.gd`'s real Spotter verb — a duration-tracked
  intent-priority command, `Command.Type.MARK`, `_resolve_mark()`,
  `MARK_ROUNDS_BASE`/`MARK_ROUNDS_CALL_IT`/`MARK_WHOLE_FIGHT`) is a
  separate, larger system than reach and is NOT ported; `battle.js` keeps
  its own much simpler watcher/feature-phone guard-and-nerve shortcut,
  unchanged, now gated by the same universal reach test as every other
  attack rather than a role exception.
- **Anchor cover** (`fight_manager.gd`'s `anchor_cover_at()` — a standing
  fighter as cover, gated by a `GameState.skills_of()` perk) depends on a
  skills system this build does not have; only prop cover from each
  battle's own `cover` field is ported.
- **Persistent injuries, tempo/initiative ordering, and the full
  condition/nerve/guard numeric model** (`fight_manager.gd`'s `_roll_range`,
  `_apply_perks_to`, the tempo queue) are untouched — `battle.js` still
  uses its own simpler hp=3/guard=1-3 model from before this version.
- **`?rows=&lanes=` live board-size overrides** (`board.gd`'s own debug
  query) are not plumbed through `web/` — `grid.js`'s `ROWS`/`LANES` are
  the canon default only.

### Port
- **vectors:** `sync@2` — five rows, all cross-checked against the new
  equipment-driven reach and the real board; `advanced-past-own-band-
  still-counts-as-front` is new.
- **data:** unchanged — `content.equipment`'s `hold`/`reach_pattern`/
  `unlock` fields are read directly, same as `equipment_rules.gd` reads
  them.
- **rules:** THIS is the port, running Godot -> web for the first time
  under the 2026-08-28 addendum (`DESIGN_AUTHORITY.md`) — `board.gd`,
  the grid half of `battle_builder.gd`, and `equipment_rules.gd` are now
  canonical on the Godot side and mirrored here; sync fire (`sync@2`)
  remains web-designed-first per PORTING.md §3.2 and is unaffected by
  which side owns the board under it.
- **meshes:** none new.
- **presentation:** `render3d.js`'s `worldFor()` and `app.js`'s
  `cellPosition()` both moved to the new board; no art or camera pass.
- **status:** the grid/reach/cover/deployment slice landed. MARK, anchor
  cover, persistent injuries, tempo/initiative, and the map/economy gaps
  named in the 2026-08-28 audit remain open — see `QUEUE.md`.

## v4.14 — 2026-08-28

**The first slice of 3D parity: real `.glb` cast rendering live in the
browser.** `DESIGN_AUTHORITY.md`'s addendum this same day — "that ruling
only starts AFTER js has feature and asset parity with Godot" — named this
as the single biggest gap: `web/` rendered battles as flat DOM images;
Godot's `battle_stage_3d.gd` renders the real registered meshes.

- **`web/vendor/`** gains a local Three.js r167 (`three.module.min.js` +
  `jsm/loaders/GLTFLoader.js` + its `BufferGeometryUtils.js` dependency),
  copied from the same MIT-licensed vendored copy this repo's sibling
  projects already use (`eeri/vendor/`) rather than a CDN — no new build
  step, matching this project's own "no new dependencies without asking"
  rule; flagged rather than silently added.
- **`web/js/v3/render3d.js`** loads and positions the SAME registered
  assets every other screen resolves through `assetUrl()` — `art/v3/
  manifest.json`'s `cast3d-<role>-v01` ids, one id convention shared with
  Godot's `UNIT_BY_ROLE`, not a second path table. Deliberately NOT
  cached/cloned per unit: Three.js's default `Object3D.clone()` does not
  correctly share a `SkinnedMesh`'s bone bindings, so two units of the same
  role would move together if the same loaded template were reused. A
  fresh load per unit is correct at this battle's scale (≤6 bodies);
  `SkeletonUtils.clone()` is the real fix once animation makes sharing
  worth it.
- **Additive, verified by screenshot, not by "no console errors."** The
  existing flat 2D unit sprites stay in the DOM underneath the 3D canvas
  and only hide (`.stage3d-ready`, CSS) once EVERY unit's mesh has actually
  loaded — a partial failure (one 404) leaves the 2D fallback showing for
  the whole battle rather than mixing a rendered body with a blank one. A
  browser with no WebGL, or a network that drops a mesh, still gets the
  complete screen it always had.
- **A real bug caught before it shipped**: the first cut only vendored
  `three.module.min.js` and `GLTFLoader.js`; GLTFLoader's own static import
  of `BufferGeometryUtils.js` 404'd, which — because it's a module-graph
  failure, not a runtime one — broke the ENTIRE app's boot, not just the 3D
  feature. Found by an actual Playwright capture (headless Chromium +
  `--use-gl=swiftshader`) timing out on the app's own boot check, not by
  reading the diff.
- **`WebGLRenderer` is disposed and recreated on every render**, not
  reused: `root.innerHTML = view()` destroys the `<canvas>` on every single
  battle-mode re-render (any action), so a renderer that does not release
  its old context leaks one per click — browsers cap live WebGL contexts
  (commonly 8–16), so a battle would go dark a few actions in without this.

**Not attempted here, and this is one slice of a much larger gap, not the
whole of it:**

- **No animation.** `cast3d/clips/*` (idle/attack/behit/dead) is not wired;
  every model renders in its bind pose.
- **The stage itself is still the flat 2D scene image**, not the registered
  `stage3d/*.glb` arenas — the 3D canvas currently only replaces the CAST,
  sitting over the same background this build already had.
- **No `ART_BIBLE` §13.2 stylisation** (the posterize/CRT treatment the
  presenter gets) — this is a plain lit render, unstylised on purpose, to
  prove the pipeline before spending effort on a look.
- **Camera, lighting and ground plane are first-honest-look numbers**, not
  measured — `PHASING.md` standing rule 4 (an art change ends in a picture)
  applies to whatever comes next here too.
- **No mobile/perf budget check.** `JS_BUILD_CATCHUP.md` §4 already found a
  Pixel 10 black-screens on Godot's own web export under an uncompressed
  182 MB texture load; this build now carries the same textured meshes and
  has not been measured on a real device at all.

### Port
- **vectors:** unchanged.
- **data:** unchanged.
- **meshes:** none new — uses the meshes already registered.
- **presentation:** `web/`-only; this is closing a `web/` gap against
  Godot, not something for Godot to re-port.
- **status:** first slice landed. Animation, the 3D stage background, and
  the art pass are open — see `QUEUE.md`.

## v4.13 — 2026-08-28

**Sync fire reconciled to the correct build.** v4.11 designed and shipped it
directly in `fight_manager.gd` — backwards, per `DESIGN_AUTHORITY.md`'s
2026-08-25 ruling (reaffirmed 2026-08-28, the same day): `web/` is the
primary build, new rules are designed there first, and Godot reproduces
them. `DESIGN_AUTHORITY.md` went unread this session despite being #2 in
`CLAUDE.md` rule 5's authority order — the actual failure, not the mechanic
itself, which was already correct.

- **`web/js/v3/battle.js`** gains `syncAlliesFor()`/`triggerSyncFire()`,
  wired into `playerAttack()` and `enemyPhase()` (symmetric, same as the
  Godot side): every OTHER active ally on the attacking side who can also
  reach the target via the same `attackableInBattle()` reach test fires
  free, one hop only, and a target downed mid-chain stops the rest of the
  chain.
- **`port/vectors/sync.json`** (`rev 1`) — five hand-placed formations
  proving the rule: an adjacent-lane front-row ally syncs, a same-lane
  non-front-row ordinary role does not, two lanes out is past reach, no
  ally in reach syncs nobody, and `watcher`/`fixer` roles reach by lane
  alone regardless of row (their own pre-existing special case in
  `attackable()`, which very nearly produced a wrong scenario name before
  the actual rule was traced through).
- **Honestly scoped, not silently overclaimed**: this is NOT a literal
  cross-build vector replay the way `stance.json`/`chrome.json` are. Those
  two work because `stance_weight()` is a pure lookup table with no board
  geometry in it at all. Sync fire inherently depends on board shape, and
  the two builds do not share one — `web/` is 3 lanes, mirrored
  front/middle/back per side; Godot is 6 lanes on one unified depth axis
  (`COMBAT.md` §3.05). Inventing a coordinate translation between them is a
  real job and not this reconciliation's. `port/vectors/sync.json` pins
  this build's own rule objectively; Godot's existing implementation
  already satisfies the same rule description (`COMBAT.md` §9.13,
  corrected in place rather than rewritten) and needed no code change here.
- **A pre-existing gap, found while in this exact code, not fixed here**:
  `port/vectors/market.json`, `missions.json` and `people.json` have existed
  since before this session and nothing on the Godot side actually reads
  any of them — there is no GDScript test consuming `port/vectors/*.json`
  at all except the two reversed-direction dumps (`stance-dump.gd`,
  `chrome-dump.gd`). The "Godot reproduces the vectors" half of `PORTING.md`
  §4 is unbuilt for every model, not just this one. `QUEUE.md`.

### Port
- **vectors:** `sync@1` — new. `market`/`missions`/`people` unchanged.
- **data:** unchanged.
- **meshes:** none.
- **presentation:** none — `battle.js`'s change is rules, not layout.
- **status:** landed on the `web/` side, which is now canonical. Godot's
  `fight_manager.gd` needs no change — its existing v4.11 implementation
  already satisfies the rule vectored here — but is retroactively
  reclassified as the port rather than the origin.

## v4.12 — 2026-08-28

**The sync-fire purple-tile overlay** — v4.11's first recorded follow-up,
closed the same day. Every cell a valid attack target occupies now paints
on the board BEFORE the target is committed, not just named in the
after-the-fact flash and the text forecast: green when picking it would
chain an ally in, dim red when it would not. One question
(`_would_sync(source_id, target_id)`) answers the tile fill, the tile
outline, the standee ring, AND the forecast line — it just asks
`get_command_forecast()`, the same function the mechanic itself resolves
through, so nothing here can show the player a promise the actual attack
would break.

Caught in review before it shipped: the first cut asked the sync question
for `_hovered_target` unconditionally, but `_hovered_target` is also set
while targeting MARK (COMBAT.md §9.11's Spotter verb) — MARK has no sync
question to answer, and would have tinted its target ring by asking a
hypothetical ATTACK's sync eligibility instead. Gated on
`Command.Type.ATTACK` specifically in both places it appears.

**Not verified by eye.** `capture_battle.gd` hung on every attempt this
session, in this sandbox specifically — the same failure the portrait
console reflow hit earlier, and not something either change caused (a
capture with zero code changes hung identically). Shipped on code review
plus the passing gates rather than a render; `QUEUE.md` names it as worth an
actual look once a capture succeeds again.

### Port
- **vectors:** unchanged.
- **data:** unchanged.
- **meshes:** none.
- **presentation:** Godot-only board painting; no `web/` counterpart (sync
  fire itself isn't ported there yet — see v4.11's Port block).
- **status:** landed, Godot-only.

## v4.11 — 2026-08-28

**Sync fire** (COMBAT.md §9.13) — the one Metal Slug Tactics mechanic
`PHASING.md`'s reference table credited MST for but never actually took. Any
attack that lands now pulls in every ally who could also reach the target:
they fire their held weapon too, for free, using the SAME reach test
(`_get_attack_targets()`) a normal attack already uses, so there is no second
targeting model to keep in sync with the first.

- **`FightManager._resolve_attack()`** now calls `_trigger_sync_attacks()`
  after a hit lands. The harm/nerve roll-and-apply core was pulled out into
  `_apply_attack_harm()`, shared by a normal hit and a sync hit so the two
  can never drift apart. `_sync_allies_for()` is the one function that
  decides who's in range — called both by the trigger (after the fact) and
  by `get_command_forecast()` (before commitment), so the forecast IS the
  list sync will actually use, not a second guess at it.
- **One hop, not a cascade**: a sync shot can down a target, absorb guard,
  earn Glory — but never triggers a second wave of sync off its own hit.
- **A downed target stops the chain mid-resolution**, not just before it —
  proved with a three-ally setup where the SECOND sync shot is what actually
  downs the target (this game's roster takes two condition-zero hits to go
  down, so the first hit alone never does) and the third ally is skipped.
  Verified failing first: temporarily disabling the trigger call failed all
  four of the mechanic's new assertions with the exact wrong numbers, then
  passed clean again restored.
- **Symmetric**, like cover and reach already are — an ally for sync purposes
  is `other.side == attacker.side`, nothing softer, so the opposition earns
  it the same way the player does.
- Surfaced in play as a flash over the syncing ally (`battle.sync` — SYNC /
  SYNKRONI / 連携, same pattern Glory's flash already uses) and, before
  commitment, as a forecast line next to harm and risk.
- **Not built**: MST's Desync (tough enemies immune to further sync after
  the first hit each round) — this content has no "tough" flag yet, and
  inventing one to gate a brand-new mechanic in the same pass is exactly the
  unrequested infrastructure `CLAUDE.md` rule 1 exists to stop. Also not
  built: the purple-tile range overlay showing sync BEFORE you pick a
  target, not just confirming it after — real UI work on top of a forecast
  field that already carries the data. Both recorded in `QUEUE.md`.

271 of `test_battle`'s checks pass (was 260); the other five gates
(`test_battle_ui`, `test_shell`, `test_spine`, `test_locale`,
`test_playthrough`) plus `map/validate-map.mjs`, `content/validate-slice.mjs`
and `tools/sync-data.mjs --check` all still pass.

### Port
- **vectors:** unchanged.
- **data:** unchanged.
- **meshes:** none.
- **presentation:** none — the flash/forecast additions are Godot-only UI.
- **status:** landed, Godot-only. `web/`'s battle system has no sync
  equivalent yet; not ported here, and not silently assumed away — `web/`'s
  own combat model would need its own pass to decide whether and how it
  applies (`PORTING.md` §3.3's chrome/stance exception is the precedent for
  Godot-canonical systems the other build re-derives, not this).

## v4.10 — 2026-08-28

**`v3-playthrough.cjs` runs to completion again**, and found two more real
drifts in the process. `QUEUE.md`'s "found running it, not fixed here" list
named the mode-nav loop's crash as the reason AUTO-battle/news/portrait
checks never ran at all; that crash is fixed (the loop now withdraws through
`battle`'s real `go-route` button — the same one a player would use — before
continuing, and tests `encounter` last since the only real way out of it is
choosing and advancing, not something this loop should do). The whole test
runs now: 23 passed, 5 failed, up from 11 checks even reached before.

Fixing the crash uncovered two more drifts, both genuinely pre-existing and
unrelated to this fix: `battle-karhupuisto-2v2`'s test setup used two
pre-pool crew ids that crashed on `undefined.status` (`content.crew` moved
to generated `crew-slot-*` ids a while back) — fixed, trivially, by using
real current ids. The Toko scene is a different animal: `web/`'s `isToko`
check still hardcodes the retired prototype art id, and even pointing it at
the current one wouldn't help — that asset is Godot's live-3D-presenter
background plate with no Toko drawn into it, and `web/` has no compositing
system to put him there. Recorded in `QUEUE.md`, not fixed — it's a real
system gap, not a one-line id swap. The test now soft-fails that section
instead of throwing, so one content gap can't blind the gate to everything
after it again.

### Port
- **vectors:** unchanged.
- **data:** unchanged.
- **meshes:** none.
- **presentation:** none — `web/`-only test fixes, no app behavior change.
- **status:** landed. The mode-nav-loop and crew-id items in `QUEUE.md`'s
  `v3-playthrough.cjs` section are closed; the Toko compositing gap is
  intentionally left open there.

## v4.9 — 2026-08-28

**The portrait battle console reflows the automation column below the verb
cards.** `QUEUE.md`'s "still worth doing, not attempted" note from v4.4's
1.3-ceiling pass, picked back up.

- **`CONSOLE_H` is a `var` now, not a `const`**, set once in `_build()` off
  the same `vp.x < vp.y` test `_text_scale()` already uses. Portrait stacks
  `top_row` (crew card + verb cards) above `_auto_col`, which now spans the
  console's full width instead of a fixed 210px third; landscape reassigns
  nothing and stays the original single `HBoxContainer` row.
- **The added height was measured, not guessed once and left**: `+110` still
  clipped the stance buttons off the bottom of a real 1079×2047 capture with
  AUTO toggled on (the tallest state — three stance buttons only render in
  automation mode, and nothing before this stress-tested that state). `+300`
  confirmed generous. `+210 * _text_scale()` is the value that landed: a
  cropped capture shows verb cards, AUTOMATION / AUTO ON, the STANCE row and
  SKIP TO RESULT / WITHDRAW all present with margin to spare.
- **The stance row lays out horizontally in portrait** (`_build_auto_column()`,
  gated on the new `_console_portrait` flag) — three buttons stacked
  vertically inside the reflowed column were tall enough on their own to blow
  the height budget a second time, so the fix spends the width the reflow
  bought back instead of inflating the height estimate again. Landscape keeps
  the original vertical stack.
- **`capture_battle.gd`** gained `PIRITORI_SHOT_SIZE=phone` (1079×2047, the
  same shape v4.4 added to the browser-side capture tool but this tool never
  had) and an AUTO-ON toggle step after the existing attack-open step, so the
  tallest automation-column state is reachable by the capture tool itself.

### Port
- **vectors:** unchanged.
- **data:** unchanged.
- **meshes:** none.
- **presentation:** Godot-only layout fix; no `web/` counterpart (the v3
  battle UI's stance row is already a CSS grid, not a stacked column).
- **status:** landed. `QUEUE.md`'s "still worth doing" note for this is
  closed.

## v4.8 — 2026-08-28

**The cast3d registration gap closed as a gate, not a rewrite.** `QUEUE.md`'s
"3D units" section had one item left unresolved from v4.6's pass: models are
registered in `art/v3/manifest.json` with real ids, but `battle_stage_3d.gd`
resolves them through hardcoded `res://` paths and never reads the
registration — decorative, not load-bearing.

- **Considered and set aside**: making `UNIT_BY_ROLE` resolve through
  `ContentRegistry.art` at runtime. GDScript `const` must be a compile-time
  literal, so this meant converting to `static var` plus static
  initialization that depends on an autoload being ready — real timing
  risk to `test_battle.gd`'s 258 passing checks, for a change whose
  rendered output is identical either way (the hardcoded paths already
  matched what's registered).
- **Done instead**: `_test_battle_stage_matches_manifest()`, new in
  `test_battle.gd` — the same discipline `godot/tools/sync-data.mjs
  --check` and the `port/vectors/` files already use elsewhere in this
  repo, applied to this one spot. Asserts `UNIT_BY_ROLE`/`UNIT_VARIANTS`
  agree with the manifest's registered `mesh-3d` roles. Verified both
  directions before trusting it: passes clean, and fails precisely when a
  hardcoded path is pointed at a real, existing file the manifest does NOT
  say for that role (the actual failure mode worth catching — a plain
  file-exists check passes on a wrong-but-real file and would have missed
  it).

### Port
- **vectors:** unchanged.
- **data:** unchanged.
- **meshes:** none.
- **presentation:** none — Godot-only, a test addition. No behavior change
  on either build.
- **status:** landed. `QUEUE.md`'s "3D units" line for this is closed.

## v4.7 — 2026-08-28

**Stances land in `web/` — the first rule ported the reverse direction, and
it found a real bug in the process.** Scoped as "stances + a minimal
scorer" after the owner picked it over a smaller, less useful proof case.

- **`web/js/v3/stance.js`** ports `FightManager.stance_weight()`
  (`fight_manager.gd:1554`) line for line, verified against a Godot-dumped
  fixture (`godot/tools/stance-dump.gd` → `port/vectors/stance.json` →
  `port/stance-vectors.mjs --check`, same reversed pattern as chrome — all
  24 (stance, command-type) pairs byte-identical).
- **`battle.js`'s `autoCommand`** now scores ATTACK/GUARD/REPOSITION instead
  of always attacking when legal. ATTACK and GUARD's base formulas are
  ported faithfully from `_score_base()` (same fractions, same constants);
  the per-role `behaviour_package` multiplier layer is deliberately NOT
  ported — player crew's `behaviour_package` there is literally their
  `role`, but three of six crew roles (driver/local/muscle) don't appear in
  that match statement at all, and reconciling the two vocabularies is its
  own investigation.
- **A real bug, found by the port and fixed by the port**: the first cut
  always took the single top-scored command. A unit whose own nerve had
  dropped (from being hit) could get permanently GUARD-locked — nerve
  falling raises GUARD's score with no ceiling on ATTACK's side, so once
  GUARD overtook ATTACK it never gave it back. A 2v2 sat at round 60 with
  neither enemy having taken real damage. Fixed by porting the OTHER half
  of `_ai_select_command()` too — weighted-random selection across the top
  3 scored commands, not the flat top pick, seeded through the house
  `rand01()` (`market/model.mjs`) rather than a second hash. `web/test/
  v3-battle.mjs`'s safety-valve cap moved 12 → 60 accordingly: the old
  number was tuned to a heuristic that always attacked by construction, and
  real stance-weighted play (default HOLD_THE_LINE, deliberately cautious)
  takes longer to resolve, not never.
- **A stance picker landed in the battle screen** — three buttons in the
  active-unit panel, wired to `selectStance()`, labelled with Godot's own
  `battle.stance_*` strings so the vocabulary matches across both builds.
  Was previously unreachable in the model with no UI at all.
- **Two unrelated, pre-existing bugs fixed along the way**, found only
  because verifying this needed the browser gate to actually run:
  `web/tools/check-project.mjs` pointed at a repo shape
  (`piritori/`/`flow-core/` as siblings) that was never built — fixed to
  the shape that shipped, and the "999 lines" a stale note already claimed
  turned out to be exactly right once mapped correctly. `web/test/
  v3-playthrough.cjs` had been dead since the 2026-08-25 `web/` promotion
  (still navigated to `/piritori/`) AND was missing `.mjs` in its MIME map,
  which would have silently broken on the very import this port needed —
  a browser refuses to execute a module served as
  `application/octet-stream`, with no error a Node-only test could ever
  have caught.

### Port
- **vectors:** new — `stance@1`, reverse direction (Godot canonical). See
  `PORTING.md` §4 for the general vector discipline; this is the first
  reverse one after chrome's.
- **data:** unchanged
- **meshes:** none
- **presentation:** the stance picker's placement/labels are `web/`'s own;
  Godot's own stance UI (`app_shell.gd` `_auto_col`) is untouched and was
  the reference the labels were read from, not rewritten to match.
- **status:** landed on `web/`. Nothing for Godot to do — it already had
  this; the port caught up to it. If `fight_manager.gd`'s
  `stance_weight()` ever changes, re-run `godot/tools/stance-dump.gd` and
  re-commit the fixture.

## v4.6 — 2026-08-28

**Every 3D battle stage was always the Kallio backyard fallback — found from
owner feedback, not a report.** Owner, looking at a battle capture: *"the 3d
level looks bad an is pointing the wrong way... characters look like they
are weird."* Chasing that down (not assuming it was a taste question) found
a real ordering bug: `formation_battle.gd`'s `_build()` mounts `_stage3d`
from `_ready()`, which fires the instant the scene enters the tree —
**before `begin()` has ever run `_load_stage()`**, so `scene_asset_id` was
always still `""` at the moment `battle_stage_3d.gd` picked its model in its
own `_ready()`. Nothing afterward ever told it the id had changed. Confirmed
by capturing two DIFFERENT battles (`battle-courtyard-3v3`,
`battle-kattilahalli-3v3`) and finding the render pixel-identical both
times — every fight in the game, regardless of what it names, has only ever
shown the same generic yard.

- **Fixed**: `_stage3d` construction moved out of `_build()` into a new
  `_mount_stage3d()`, called from `begin()` *after* `_load_stage(id)` sets
  the real id. Re-captured both battles: courtyard still (correctly) shows
  the fallback, since `scene-courtyard-prototype-v05` is a flat 2D webp with
  no 3D stage of its own — but kattilahalli now shows its own registered
  hall (tank/silo, rust pillars, checkered floor), genuinely different from
  the backyard for the first time.
- **A second, smaller bug found alongside it**: `_load_stage()` (the 2D
  loader, kept live for `use_3d = false`) tried to load every
  `scene_asset_id` as a `Texture2D`, including ones that are now `mesh-3d`
  assets — throwing a script error on every 3D battle
  (`res://scenes/formation_battle.gd:200`). Fixed by skipping any asset
  whose `kind` ends `-3d` before the `load()` call.
- **What the fix did NOT resolve, and the owner's complaint may still stand
  on**: the correctly-matched kattilahalli render is still rough —
  `art/v3/manifest.json`'s own note on that asset already says *"some
  textures are mirrored across opposite sides... owner's read is that
  colour and lighting hide it; not attempted here"*, and a fresh capture at
  the render's own resolution suggests they don't hide it completely. And
  **"characters look weird" has a confirmed, separate cause**, already
  named in `QUEUE.md`'s "3D cast" section and now seen directly in a
  close-crop capture: all six units share the muscle rig's fight clips
  regardless of their own proportions, so a 3v3 currently reads as six
  bodies frozen in one borrowed lunge, several of them clipping into each
  other at battle distance. Neither is a one-line fix. Brought back to the
  owner as a live question rather than picked unilaterally — this reopens
  `PHASING.md` §1.055 (2D vs 3D), which is a ruling this file does not get
  to make a second time on its own.

### Port
- **vectors:** unchanged.
- **data:** unchanged.
- **meshes:** none added; existing `stage3d`/`cast3d` assets unchanged.
- **presentation:** Godot-only — `formation_battle.gd`, `battle_stage_3d.gd`
  loading order. Nothing for `web/` to port; the 2D `web/` build never had
  this bug (no equivalent stage-fallback lookup exists there).
- **status:** landed. The two remaining issues named above are open
  questions for the owner, not follow-up work assigned to either build yet.

## v4.5 — 2026-08-28

**`web/` wears the same chrome as Godot — the actual algorithm, not a
lookalike.** Owner, asked whether `web/` should adopt `godot/ui/chrome.gd`'s
torn-carton material: *"absolutely, no doubt."* Asked whether that should be
a lighter CSS approximation instead of the same system: *"why not the
same?"* — an explicit, current instruction to port the algorithm, not the
look. `PORTING.md` §3.3 gets a named exception for it.

- **`web/js/v3/chrome.js`** is a line-for-line port of `chrome.gd`'s `_hash`,
  `_bite` and `_pixel`/`_paint` — same constants, same seed — reached through
  CSS `border-image` (`border-image-slice: 18 fill` maps to Godot's fixed
  nine-patch margin; `border-image-repeat: repeat` maps to
  `AXIS_STRETCH_MODE_TILE`). Verified byte-for-byte, not "looks close": a
  headless Godot script dumps `PiritoriChrome._paint()` pixel-for-pixel for
  all five box kinds (`panel`/`btn`/`bar`/`plate`/`plateBtn`) at their full
  64×64, and a matching pure-JS harness diffs the two. All five are
  identical, every channel, every pixel, after fixing three real porting
  bugs this same verification caught:
  1. **The hash used 32-bit JS bitwise ops** (`|0`/`Math.imul`/`>>>`) — the
     pattern `market/model.mjs` and `people/roster.mjs`'s own hashes use.
     GDScript's `int` is a true 64-bit signed integer; every value was
     silently wrong, no crash, just a different noise field. Fixed with
     `BigInt` and an explicit 64-bit two's-complement wrap.
  2. **Colour ops rounded to an 8-bit hex string after every step**
     (lighten/darken/lerp each quantised). Godot's `Color` stays in float
     0..1 space through all of that and quantises once, at final write.
     Rounding four times instead of once put pixels ±1 off. Fixed by
     rewriting the colour helpers to operate on `[r,g,b]` float triples
     throughout, one quantisation at the very end.
  3. **The final byte write ROUNDED; `Image.set_pixel` TRUNCATES** (a
     `uint8_t` cast with no `+0.5`). Fixed the same way it was found — this
     one hid behind the float-space fix above and only showed up as a
     stubborn ±1 on 5 of 8 sample pixels until the actual `Image.set_pixel`
     round-trip was isolated from the `ImageTexture`/GPU path (which is NOT
     where the drift was; that was a dead end worth recording so it isn't
     re-chased) and traced to this one cast.
- **Wired into `v3.css`**: `.paper-panel`, `.splash-card`, `.pause-card`,
  `.topbar` (`bar(false)`, torn bottom — the world's edge), `.mode-nav`
  (`bar(true)`, torn top), `.paper-button` + variants, `.choice-card` (now
  `plate_button(ACCENT_ACT)` — cream carton, torn bottom only, per
  `location_stage.gd`'s own words on why: "reads as something taken off a
  pad"). The old clip-path "cut corner" polygons are gone on every one of
  these — the baked texture already carries its own torn/broken edge, and
  layering the two read as two different worn-paper languages fighting.
  `.inspect-button` takes `ACCENT_LOOK` (violet); `.paper-button.danger`
  (WITHDRAW) takes `ACCENT_LEAVE`, not its old red, because withdrawing IS
  "leave, back out" — chrome.gd has no fourth accent for danger.
  `.primary`/`.cyan` keep their own mustard/cyan hex as the `button()`
  accent rather than collapsing into ACT, matching how Godot's own battle
  screen gives each verb its own accent color rather than reusing the
  three icon-button accents everywhere.
- Verified in a real browser (Playwright + the pre-installed Chromium), not
  just the pixel-diff harness: splash, main shell (topbar/rail/mode-nav),
  an encounter (inspect-buttons + choice-cards), and the pause menu all
  render the material correctly with no layout breakage and no console
  errors beyond an unrelated stray favicon 404.
- **Godot's UI is still WIP, so this is a port of a snapshot, not a frozen
  spec.** `chrome.gd` had already moved three times in three commits before
  this entry (worn card → carton choice cards → phone-fit sizing), and
  nothing stops a fourth. A byte-exact verification that only ever runs once
  is exactly the kind of promise this repo has already watched rot silently
  (`market@N`/`missions@N` vectors exist for the same reason). So the
  verification is now a standing gate, not a one-off scratch script:
  `port/chrome-vectors.mjs` (bare node) diffs `chrome.js`'s new exported
  `paintPixels()` against a committed fixture, `port/vectors/chrome.json`,
  generated by `godot/tools/chrome-dump.gd` (also committed). **When
  `chrome.gd` changes, re-run the `.gd` dump and re-commit the fixture** —
  the node gate only catches `chrome.js` drifting from whatever the fixture
  currently says; it cannot know the Godot side moved without a fresh dump.

### Port
- **vectors:** unchanged for market/missions/people/exposure — no rule
  moved. **New:** `chrome@1` — `port/vectors/chrome.json`, the reverse
  direction (Godot is canonical, `web/` is the port); `port/chrome-vectors.mjs
  --check` is the gate.
- **data:** unchanged
- **meshes:** none
- **presentation:** the chrome MATERIAL, which is the one presentation thing
  that did cross — see the `PORTING.md` §3.3 exception this entry adds.
  Nothing else about either build's layout, input or camera moved.
- **status:** landed on `web/`; nothing for Godot to do, it already had this.
  Godot's own UI direction is still moving, so treat this as synced-as-of-now,
  not settled — re-check `port/chrome-vectors.mjs --check` after any
  `chrome.gd` change lands.

## v4.4 — 2026-08-27

> **RETRACTION, added 2026-08-28.** This entry claimed the dock-hiding change
> "matches what the Godot battle screen already does." That was read off a
> document, not checked against a render, and `PORTING.md` §10 exists because
> of exactly this mistake. A capture taken 28 Aug shows the Godot battle screen
> still carrying its full dock, END DAY button and resource icons. Whether the
> two builds should match is still an open question (§10) — they did not match
> when this was written, and the claim is struck rather than quietly edited.

**Committed context: Location and Battle contract the shell.**

- **The planning dock hides, and the resource strip drops to time block and
  cash only**, per `UX_SPEC.md` §3.2/§3.4 — ~~matching what the Godot battle
  screen already does~~ (see the retraction above). The dock was the previous, unintended way out of a
  scene mid-way; the actual exits (`RETURN TO MAP`, `WITHDRAW`) already
  existed in the mode's own content and needed nothing new. Verified in a
  browser: the dock is gone (not disabled), no gap opens where it sat — a real
  CSS Grid row dropping out, not padding hacked to zero — and both exits still
  work, restoring the dock on return.
- **Bug found while verifying it, not caused by it:** the battle screen
  crashed (`unit.name.split` on `undefined`) because `crew-slot-*` records
  lost their authored `name` field when crew names moved to generation
  (2026-08-27, on `main`) and nothing had generated one since. Fixed at the
  content adapter — `content.js` backfills a name from `people/roster.mjs`'s
  own pools, exported as `nameFrom()`, the same FIRST/LAST lists the hiring
  pool uses rather than a third naming scheme. A THINGS TO TEST jump into a
  battle also crashed the same way on a fresh campaign, for a second reason:
  `startBattle` requires `player_deployed` crew and nobody is recruited yet.
  The jump now recruits enough to actually reach the screen.

### Port
- **vectors:** `people@1` unchanged — `nameFrom()` reuses the existing pools
  and rev tracks vector *outputs*, which this did not add any of.
- **data:** unchanged
- **meshes:** none
- **presentation:** `web/`-only (CSS + the mode-nav visibility rule). The
  Godot battle screen already contracts; nothing to port.
- **status:** handed off

## v4.3 — 2026-08-27

**Missions are beats now, not errands — and the texture budget, measured.**

- **All four authored missions carry steps.** `content/era1-slice-v1.json`:
  each mission is now `TAKE`/`MOVE`/`FIND`/`MEET`/`HOLD`/`HURT` across two
  places with alternatives at every step, per `MISSIONS.md` §3. All four
  validate cleanly and none are thin. `mission-bear-path`'s `FIND` step is the
  same act as its `battle_avoidance.choice` ("name-the-empty-van"), and its
  alternative spends the flag `mission-three-vans` can hand you — two missions
  that used to only share a flag in the effects table now share it in the beat.
  `mission-courtyard-receipts` got `HURT` rather than the predicted `LOSE`:
  its `battle_avoidance` is `null` in the data, which is the mission saying it
  has no side door, and a `LOSE` step would have quietly invented one.
  **Not yet wired into the runtime** — `web/` still only shows a mission's
  status line; there is no screen that walks a step. That is the next real
  gap, and it is a mode to build, not more content to write.
- **The texture budget, measured rather than repeated.** `PORTING.md` §9: a
  real `GLTFLoader` measured every registered GLB and image. The full
  catalogue is **234.9MB** uncompressed, worse than `JS_BUILD_CATCHUP.md`'s
  182MB because that figure predates `stage3d/`, `jaska-v01` and `equipment/`.
  But neither engine eager-loads meshes — a realistic single battle (one
  diorama, four bodies, the inset presenter) measures **36MB**, comfortably
  inside budget. The Pixel 10 black screen is still unexplained; ordinary play
  does not approach the number that reportedly broke it.
- **Branch hygiene on the Suds-Jack side:** `claude/piritori-eden-game-8ptx2o`
  had a merged PR (#305, squashed as `83934c8d`) but kept accumulating commits
  on the pre-merge base — 52 behind `main`. Restarted from fresh `main`,
  cherry-picked forward the one genuinely unmerged commit (the two Piritori
  hub cabinets), verified 166/166 hub checks, force-with-lease pushed.

### Port
- **vectors:** `missions@2` — the four missions now carry steps, which the
  vectored `fire()` cases already exercised; `market@2`, `exposure@2`,
  `people@1` unchanged.
- **data:** `content/era1-slice-v1.json` changed; run `sync-data.mjs`
- **meshes:** none
- **presentation:** none
- **status:** handed off

## v4.2 — 2026-08-27

**A pause menu with THINGS TO TEST, and the market model finally on a screen.**

- **Pause menu** (Esc or ⏸) with a **THINGS TO TEST** submenu: twelve screens
  that are hard to reach by playing, each with a jump straight to it and a note
  saying what to look for. Approving one removes it. Approval stamps the item's
  **`rev`**, not a tick — bump the rev when the screen changes and it returns
  marked CHANGED, because a look signed off six versions ago is not a look at
  this build. Godot items carry no jump and say why (§3.3: presentation is
  deliberately different, so only the port can answer them).
- **THE BOARD** in the ledger: `market/model.mjs` rendered for the first time
  since it was written. Every active anchor, priced live, with the model's own
  stated cause — and shown only to the level you have earned. A place you have
  never stood in shows nothing, which is the reason to go there. Additive: the
  authored offers still work, and are still the leads.
- Trading now leaves a **footprint**, which is what saturation prices; standing
  somewhere **marks it seen**, which is what decays.
- **Exposure** is on the ledger, reading the same `exposure()` a mission trigger
  reads, so the two can never disagree about whether you are conspicuous.
- **Bug, mine, from the `legacy/` → `web/` move:** asset URLs resolve against
  the PAGE, not the module, so they needed one more step out of `web/` than the
  JSON fetches did. I fixed the three fetches and left the three asset paths,
  and the only symptom was about forty silent 404s — every unit drew its
  fallback and nothing threw. `v3-contract` now asserts the prefix.

### Port
- **vectors:** unchanged — `market@2`, `exposure@2`, `missions@1`, `people@1`.
  The board renders the model; it does not alter it.
- **data:** unchanged
- **meshes:** none
- **presentation:** the pause menu and the board are `web/` UI. The port wants
  its own pause and its own board — and the three Godot items in THINGS TO TEST
  are the list it should work from.
- **status:** handed off

## v4.1 — 2026-08-27

**Caught up with `main`.** This branch was 74 commits behind and one thing in
v4.0 rested on a premise that had already been overturned.

- Merged `origin/main`. Conflict surface was one file — the rest of v4.0 is
  additive — but the content it brought is not small: the real-data map
  (`kallio-water/streets/railway-v1.json`, no invented geometry), generated crew
  names, the committed-context UI work, the carton chrome, and
  `JS_BUILD_CATCHUP.md`.
- **`PHASING.md` §1.055 (2026-08-22): THE GAME IS 3D.** It landed the day after
  the browser build was parked, which is why that build has none in it.
  `PORTING.md` §1 has been corrected: promoting a `getContext('2d')` build to
  primary tester is not the same as it being the shape the game is now.
- **`STAGE_SPEC.md` §6.3's brief is FULFILLED** —
  `art/v3/scenes/toko-slomo-noodles-empty-v01.webp` exists, built through four
  drafts in `art-src/scenes/`, and `bank-counter-v01.webp` was built the same
  way. Marked done rather than left standing as an ask.
- The map gained `makelansilta`: 14 anchors, 11 active. `QUEUE.md`'s
  document-versus-data question widened rather than closed.

### Port
- **vectors:** `market@2`, `exposure@2` — the new anchor changes both surfaces.
  `missions@1` and `people@1` unchanged, so nothing to re-port there.
- **data:** the map files changed; run `godot/tools/sync-data.mjs`
- **meshes:** `cast3d-jaska-v01` arrived on main
- **presentation:** main added a `COUNTER` framing to `presenter_3d.gd` on top
  of v4.0's fixes — Godot side already
- **status:** handed off

## v4.0 — 2026-08-25

**JS becomes the build; Godot becomes the port.** Owner ruling, recorded in
`DESIGN_AUTHORITY.md` and superseding 2026-08-21's "Godot is the
implementation".

- The browser build moves out of `legacy/` to **`web/`** and runs again from a
  clean checkout. Three fixes: every path to `content/`, `map/` and `art/` was
  one `../` short; `index.html` loaded the old monorepo's `hub/shell.js` with a
  hard `<script>` tag, now an optional dynamic import; and its contract gate
  had not run since the build was parked. What stayed in `legacy/` is the dead
  flow prototype, which still imports a `flow-core/` from another repository.
- **`PORTING.md`** is the working document for the new shape — what each build
  owns, what a version is, and the three kinds of thing that cross between them.
- **`port/vectors.mjs`** emits (input, expected output) rows from every model,
  so "ported" has an objective pass condition instead of a code review. 604
  rows across market, exposure, missions and people. `--check` is the gate.
- **`MISSIONS.md`** and `missions/model.mjs`: the beat, the clock and triggers
  that fire rather than fill. 34 checks.
- The market's clock is corrected to canon — Day / Evening / Night, with the
  slice's two named separately. It had invented a fourth block.
- Unparking the browser gate immediately found canon drift it had been carrying:
  13 anchors where it asserted 12, 10 active where it asserted 8, a third
  authored battle, and a courtyard scene three versions on. Recorded in
  `QUEUE.md`; not silently reconciled.

### Port
- **vectors:** `market@1`, `exposure@1`, `missions@1`, `people@1` — all new, all
  to port
- **data:** unchanged; run `godot/tools/sync-data.mjs`
- **meshes:** none this version
- **presentation:** `presenter_3d.gd` gained `own_world_3d`, derived LOCATION and
  INSET framing, and a `transparent` mode — Godot-side already, no port needed
- **status:** handed off

## v3.1 source pack — 2026-08-21

- Promotes the corrected Toko Slomo screen to the active v02 source and runtime
  derivative. The eye openings now sit inside the white mask arches while a
  visible white rim remains.
- Adds a self-contained `START_HERE.md`, one-command project checks and a local
  no-build file server so a new contributor can run the slice from a clean
  checkout without reconstructing the handoff from chat history.
- Keeps v01 for provenance; only v02 is registered by the active runtime-art
  manifest.

## v3 alpha — 2026-08-20

**The approved design becomes one playable, saved campaign state.**

- **Five modes, one state.** Route, location encounter, ledger, formation
  battle and sourced news are reachable from the same responsive shell. Cash,
  old markka, debt, stock, intel, crew, wounds, relationships and decisions
  persist locally instead of resetting between prototypes.
- **The authored seven days run as data.** The runtime consumes the validated
  fourteen-block Era I package rather than inventing a second story in code.
  Refusing the first purchase or first firearm does not soft-lock progress.
- **The classic loop is the opening.** The full Kallio map appears first with
  Piritori highlighted. Buying there immediately reveals the €68 Siltasaari
  demand lead after the €45 purchase, before the first family detour. The map
  then names the growth ladder from street buyer to emerging supplier.
- **The real graph replaces the old board.** Twelve north-up public anchors,
  eight active slice anchors, attached fictional sites and twenty-two public
  edges drive the one-screen relief map. Ordinary residents and hidden loads
  visibly share route capacity.
- **Approved art enters the runtime.** Toko's flattened narrative-instance
  prototype is cropped above its baked controls and receives live copy and
  choices. Karhupuisto foliage, dog and weather remain separate layers.
  Modular heads, torsos, legs and held props assemble the battle and ledger
  cast. The courtyard remains explicitly semi-approved prototype art.
- **Formation fights are positional.** The authored 2v2 and 3v3 use mirrored
  front, middle and back rows with mostly hidden cells, reposition, brace,
  readable intent, auto-command, negotiation and withdrawal. A critical wound
  is labelled before it can become a final-settlement death.
- **The complete-run contract is recorded.** A full Aatami-to-Kalle campaign
  targets 5–10 hours, with a larger Kallio–Pasila map in its second half.
  Bigger abstract loads raise forecast robbery risk and preparation needs;
  robbing the Jade Lantern Network can accelerate profit while starting a
  persistent, character-specific vengeance chain.
- **Era I media stays period-specific.** Market work lives in a paper ledger;
  calls and SMS belong to feature phones; the markka bulletin arrives through
  a CRT television. The UI has a Finnish-label alpha toggle while the authored
  narrative copy remains transparently labelled English pending translation.

This is the first v3 **alpha**, not an Art Bible completion claim. The active
design documents and art register remain authority over the runtime.

## v2 — 2026-08-19

**The art arrives, and the money stops leaking.**

- **Rooms you stand in.** Each of the four contacts has an interior you walk
  into from the map: full-bleed art, his line spoken over the foot of the
  picture, and two or three things to do about him laid side by side. The
  portrait is CUT OUT OF THAT SAME PICTURE (`face: [cx, cy, r]` per contact)
  rather than drawn beside it — a silhouette next to finished art does not read
  as a placeholder, it reads as a broken image.
- **The appraisal.** You cannot ask the man selling you a bag whether the bag
  is real; you can pay somebody else to look. A contact you have burned takes
  the money and tells you nothing, which is its own information about them.
- **The fight has people in it.** The board drew a rounded rectangle with a
  circle on top since the fight existed. Now: a bomber jacket from behind for
  your side, a dark work coat from the front for theirs, a body on the floor
  for either, five cover props that are real objects, and a lit courtyard,
  harbour, park or yard under all of it. A man who goes down stays down on the
  ground instead of vanishing.
- **Money could be posted into a hole.** A consignment sent to a district no
  drawn line reaches took the goods, planned no trip, arrived nowhere and said
  nothing — in one tap, for as much cash as you were holding. flow-core gained
  `reaches()` and the game asks before it takes.
- **2.6 MB of art, not 16.** The generator's plates are a build directory and
  are not deployed; what ships is cut, trimmed and WebP under `piritori/art/`.

Balance, measured rather than asserted: worked properly the seven nights take
400 € to about 7,400 € against a 3,000 € debt. Played naively — buy at the
square, ship to one fixed stop — it is roughly +8 € a day against six percent
compounding, which is a loss. That gap is the game.

## v1 — 2026-08-18

The first slice on the hub. The night map over real WGS84 Kallio, drawn lines
carrying consignments at the city's own capacity, six named goods on three
tiers, the bargain (and the cut bag), rank fights with guns, nerve, terrain
cover and three exits, seven nights, and an Eden that is never a node.

