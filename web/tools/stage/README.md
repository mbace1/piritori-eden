# The live places and the start screen

A meeting happens in a real place: modelled in 3D from the street map and from photographs, drawn in the game's ink,
and looked at by a camera that moves. The people are 2D drawings that stand in it.

1. **Model.** `piri.py` is Piritori (Vaasanpuistikko) as it was about 2003; `karhu.py` is Karhupuisto, with the bear.
   Streets and buildings stand where `map/kallio-streets-v1.json` puts them (© OpenStreetMap contributors). The bear is
   `kw/bear.py`, which writes `kw/bear.npz`: run it first. Shop names are invented.
   `ramen.py` is Toko's bar, after `art-src/scenes/toko-noodles-empty-v03.png` (`tfull.sh`; the names of dishes need the IPA Gothic font); `toko.py <drawing> <folder>` makes Toko out of
   his first drawing (`art-src/concepts/people/toko-slomo-notext-v01.png`) and `tface.py` the copy for phones without WebGL.
   `bank.py` is the bank by Pitkäsilta, after `art-src/scenes/bank-counter-v01.png` (an invented bank; no photograph of the real
   hall was found), by day (`DAY=1`) and in the evening: `bfull.sh`.
   `brahe.py` is the tram stop on Helsinginkatu by the Brahe field (streets from the map, houses an educated guess): `hfull.sh`.
   `jade.py` is the front of the Jade Lantern, after `art-src/scenes/jade-lantern-front-v01.png`, with the side of Hakaniemi market
   hall over the street: `jfull.sh`. `yard.py` is the McCormicks' yard, after `art-library/locations/era1/location-kallio-service-yard-v01.png` and
   `design/CAMERA_AND_SCENES.md`: `yfull.sh`; the three relatives in it are drawings from PR 140 nobody wears (`kin/`). `nose.py <place folder> <BarlowCondensed-Bold.ttf>` lights the tram's front; run it once after every bake.
   `room.py` is Jaska's room, after `art-src/scenes/jaska-studio-A-v01.png` and `-B-v01.png`: run `city.py map` first, which writes the town on his table
   from the repo's own map data (`px/city.npz`), then `rfull.sh` (day and night, with the table as a card in front). `court.py` is the courtyard, after
   `art-library/locations/era1/location-kallio-courtyard-v05.png`: `crew.py` makes the three shapes in the gateway out of three PR 140 drawings, then
   `cfull.sh`; windows called `last1` to `last6` can be put out by the game. `quay.py` is the harbour, after `location-sornainen-docks-v01.png`: `qfull.sh`
   takes it twice, with the masts lit and with them out (`OFF=1`).
   `alley.py` is three spots on the way (`PLACE=under|van|vent`), for what happens between two places; no real corner, an educated guess: `afull.sh`.
   `haka.py` is Hakaniemi square and `suvi.py` the gasworks yard: places one only arrives at. `pfull.sh a|b` takes them, and the half of the
   day the meetings' own sets lacked, with nobody in them (`EMPTY=1`; `DIM` turns the lamps down by day, `SKY` the sky up); `bakeall.sh` draws them.
2. **Take the pictures.** `nfull.sh` runs `plate.py` (Blender's `bpy`, Cycles on the CPU) for every camera in `cams2.py`.
   `PLACE=karhu` is the park, `NIGHT=1` the square at night, `PLACE=ramen` the bar
   (`CARD=counter`: once with `PART=far` and once with `PART=near`). `FILM_KIT` is the folder with the film's `kit.py` and `tram.py`
   (`web/tools/arrival-film`).
3. **Draw them.** `bake.py <pictures> art/v3/stages/<place>` makes the drawing (`style.py`) and beside it a picture of how
   near everything is. `web/js/v3/stage.js` looks into the two of them together, so the camera can move, a tram can go
   by behind things and the rain can fall in front. `cast.py` cuts a drawn person into a head, a mouth, eyelids and a body (`art-src/talk/README.md`); `rivals.py` first lets down the arms of the drawings the fight's bodies are dressed from.
   `film.cjs <place> <person> <whose mark> <frames> <seconds> [talk|spit]` steps a person through a place frame by frame and
   `sheet.py` lays the frames side by side: look at movement there before calling it done.
   **Who goes by**: `walkers.py <art-library/cast3d> <folder>` dresses the repo's own walking bodies as strangers (umbrella, hood, carrier bag) and
   takes sixteen moments of their walk from the side; `walkbake.py <folder> art/v3/stages/people` draws them on one sheet. `walks.py` says who takes
   which line across which place (run it alone after a change); `passers.cjs <place> <lead> <frames> <seconds> [w h]` steps them through it.
4. **The start screen.** `eras.py` is the same square eight times, 1968 to 2025: one picture each, and
   the tram by itself (`TRAMONLY=2.4`). `years.py` draws them into `art/v3/story/decades-*.webp`; `trampath.py` says how the
   tram moves along its rails. The game puts them together live (`web/js/v3/title.js`): no film.

`REFERENCES.txt` lists the photographs that were looked at for the park. None of them is used as a picture in the game.
What stood on the square and when follows a photograph of 1971 in the Helsinki City Museum's collection (the market hall
and the petrol station), the metro station's opening in 1984 and the city's own pages on the renovation. The rest is a
careful guess.
