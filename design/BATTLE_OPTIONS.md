# What a player can do in a fight: options, from games known for good ones

Status: **proposal.** Nothing here is in the game yet. Written 25 December 2026.

The owner, 25 December 2026, about Drug Wars and Dope Wars: *"Those games are just
excel sheet type games, stock trading.. you need to look at other games for battle
options"*. So those two are the model for the trade only
([MARKET.md](../MARKET.md)). This is the look at the others.

How it was read: reviews, guides and developers' own posts (listed at the end), not
played for this. Where a source did not say something, this does not either.

## What ours lets you do today

Move and act, in either order. The action is one of: hit, shoot, brace, reload,
bandage, help somebody up. Then: talk, withdraw, leave by the way out.

What it does not have, and the others do: **you cannot do anything to where a rival
stands.** You can lower his number, or not. The place (bins, crates, bikes, a tram
street, a quay) is only something to stand behind. That is why the best-looking part
of our fights, five 3D places, does not matter to how they are fought.

Our own plans already said so. COMBAT.md §9.11 (owner ruling, 23 August 2026) names
six verbs, one per fighting role: PIN, COVER, OPEN, LINE, MARK, **SHOVE**; "none of
the six is implemented". [A_C_TACTICAL_DIRECTION](A_C_TACTICAL_DIRECTION.md) (13
September: *"it's Mewgenics meets Xcom"*) names "pushes/hazards" as what comes next.

## What the others do

| Game | What makes its fights good | Worth taking | Not worth taking |
|---|---|---|---|
| **Fights in Tight Spaces** | A brawl in a small room. Where people stand is the weapon: you move them, into walls and into each other | Pushing somebody into a wall or his friend | It is played with cards |
| **Into the Breach** | Every enemy says what he will do. You win by moving him so that it goes wrong, more than by harming him | Our rivals already announce their plan and never change it. A push is all that is missing | – |
| **Midnight Suns** | Things standing about can be used once: thrown, dropped, kicked. A push into one hurts more | One-use things in the place | Cards; superheroes |
| **Like a Dragon: Infinite Wealth** | Street fights with bikes and signs. Where you hit from matters, and a friend near by joins in | The things to grab are what a street has | Pressing a button in time; big special moves |
| **Hard West 2** | A knock-out gives the turn back, so one good turn can run on | Maybe later, as something a person learns | As a rule for everybody: too strong |
| **Battle Brothers** | People lose their nerve and run. A fight ends before everybody is down | One rival can be made to leave | A hidden number for it |
| **Mewgenics** | The ground and the weather do things | Rain and wet ground that matter | Long lists of effects |

## The proposal, in the order to build it

Each one is one rule, shown before you do it, with no hidden dice.

1. **Shove.** Somebody next to you goes one step back. It never misses (a bat does,
   three times in ten). Into a wall, a car or another person it hurts: 1, and guard
   does not help. He keeps the plan he announced, from where he stands now: often he
   can no longer reach anybody.
2. **Something to throw.** Two or three loose things in each place: a bin, a crate, a
   bike. Stand by one and it goes three steps, once. It hurts a little and stops him
   where he is for that round.
3. **What the place does.** One thing each, announced a round ahead: the tram comes
   through the street; the edge of the quay; the steps down in the courtyard. A shove
   is what makes them matter.
4. **Hold him.** Neither of you moves. The next blow on him goes past his guard.
5. **Call him out.** A rival who is hurt and on his own can be told to go, and goes.
   (The rule that the last third break and run stays.)
6. **Throw the bag.** The packs you came to sell go on the ground. The nearest rival
   goes for them and not for you. It costs you the goods: the trade and the fight are
   the same evening.

Then the six roles stop being names: everybody can shove, a Courier shoves two steps;
everybody can hold, a Bruiser holds two rounds. That is where what you buy and what a
person learns (TODO 8) gets its place.

## What it must not become

- **More buttons.** Tap a rival: hit, shove, hold, each saying exactly what will
  happen. Tap a thing beside you: throw. Nothing new in the row at the bottom.
- **Team attacks for everybody.** The same author's TURF built that, measured it and
  took it out: it always helps the side with more people.
- **A long list of conditions** to read on every person.

## How we will know it works

- The test fighter (`web/tools/fight-balance.mjs`) plays every fight with and without
  each verb: how often it wins, how many rounds, how often the verb is the best move.
  A verb that is best nearly always, or nearly never, is wrong.
- A shove that breaks an announced attack must be visible: the red line goes away.
- The Godot version gets the same rules through test cases (`port/vectors/`).

## One question for the owner

How rough may the places be? Suggested: a rival shoved off the quay is in the water
and out of the fight, and climbs out behind us; nobody is ever run over, people jump
clear of the tram and lose their turn.

## Sources

- Fights in Tight Spaces: [PC Gamer review](https://www.pcgamer.com/fights-in-tight-spaces-review/), [NME review](https://www.nme.com/reviews/game-reviews/fights-in-tight-spaces-review-action-packed-card-brawler-could-be-this-years-slay-the-spire-3110628)
- Into the Breach: [Game Developer, IGF interview](https://gamedeveloper.com/game-platforms/road-to-the-igf-subset-games-i-into-the-breach-i-)
- Midnight Suns: [PlayStation Blog](https://blog.playstation.com/2022/10/26/marvels-midnight-suns-super-heroic-turn-based-combat-and-card-tactics-explained/), [Twinfinite on knockback](https://twinfinite.net/guides/the-knockback-effect-midnight-suns-explained/)
- Infinite Wealth: [PC Gamer combat tips](https://www.pcgamer.com/like-a-dragon-infinite-wealth-combat-tips), [Gematsu on the battle system](https://www.gematsu.com/2023/11/like-a-dragon-infinite-wealth-details-battle-system-job-change-system-character-exclusive-jobs-and-new-jobs)
- Hard West 2: [Gamepur, Bravado guide](https://www.gamepur.com/guides/how-bravado-works-in-hard-west-2)
- Battle Brothers: [developer blog](https://battlebrothersgame.com/?p=883)
- Mewgenics: [Game Informer review](https://www.gameinformer.com/review/mewgenics/a-tale-of-two-kitties)
- TURF's measurement: `turf/MST_PARITY.md` in Suds-Jack.
