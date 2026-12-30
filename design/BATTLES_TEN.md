# Ten versions of battles: v4.145 to v4.154

The owner, 30 December 2026: *"Work on the battles and their visuals and getting them
perfect for the next 10 versions. Plan and execute"*. Nothing else ships in these ten
unless it is broken.

The rules it stands on: [BATTLE_OPTIONS.md](BATTLE_OPTIONS.md) (one rule at a time, shown
before you do it, no hidden dice, **no more buttons**), [C19_CAMPAIGN_FIGHTS.md](C19_CAMPAIGN_FIGHTS.md),
and "readability and easy to understand interaction" (29 December).

| Version | What a player notices | How we know |
|---|---|---|
| **4.145 Who is who** | Name, health and danger sit with their person and never on somebody else. Nobody is hidden behind a bench | Every place, first two rounds, phone and iPad: no tag over a face, no tag over a tag |
| **4.146 The people** | Hands, faces, hair and clothes that hold up in the close camera | A close-up of every body next to its drawing |
| **4.147 Blows** | A fist, a bat, a knife, a pipe and a shove each look and sound different, and so does being hit by one | Frame strips of each, by the page's own clock |
| **4.148 Throw it** | A crate, a bin, a bike: stand by it and throw it, once | Done: "Win it" throws in 1 action of 30, "Nobody gets hurt" in 1 of 5. A throw is heard, or it was always right |
| **4.149 The place joins in** | The tram comes through, the edge of the quay, the steps in the courtyard. Said a round ahead | Done: every place has one thing (tram, water, cellar steps, work pit, trough). Somebody is shoved into something in 65 of the thinking fighter's 480 fights and 34 of 360 for "Nobody gets hurt"; "Win it" would rather hit. Win rates hold |
| **4.150 The places** | Each of the five has its own light, weather and depth, by day and by night | Done: `night3d/looks.js`, five grounds, and a layout each (`LAY` in `ground.js`), chosen by measuring. Test fighter wins as before; drawing cost the same |
| **4.151 Hold him, tell him to go** | Two more things to do to a rival, on the same card as hit and shove | Done: `holdView`, `goView`. The card is one button per thing now. Held 3 in 100 actions, sent home 2, and the test fighter wins as before |
| **4.152 What you carry, what you know** | What you buy and learn changes the fight. (`feat/what-you-carry`, parked since the autumn) | Done: weapons already counted (v4.116); now 24 skills and all five kinds of point are rules, each with its own test. The win rate by itself is too rough to price them |
| **4.153 In and out** | How a fight starts, turns and ends: walking in, the last man running, who is hurt, the way home | Done: the opening was sound, the endings just stopped. Each of the six now has its own picture at their height, hurt people stand hurt, and the fallen are walked out by a friend. |
| **4.154 The last pass** | Speed on a phone, balance, and everything a stranger finds wrong | Done: a stranger's twelve worst things from six whole fights; ten fixed, one half fixed (who falls where among the crates), one left (people are small in the sideways overview). |

**Two calls made here so the work does not wait** (the owner can turn either round):
somebody shoved off the quay goes in the water, is out of the fight and climbs out behind us;
nobody is ever run over, people jump clear of the tram and lose their turn.

After each version: the test fighter plays all fights before and after, the frames are looked
at one by one, and what is still weak is written in VERSIONS.md.
