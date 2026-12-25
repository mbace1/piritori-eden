# Two maps of Kallio: Piritori and Toko Move

25 December 2026. The owner asked the two projects to share their latest map
work. This is what each has, so neither builds it twice. Piritori's side was
written from its own code; Toko Move's was read from `mbace1/Suds-Jack` `main`
(v4.0) and the live v4.1, not told by that project, so correct it where it is wrong.

**Ruled the same day** (owner, 25 December, on whether a 3D night city should
replace the map screen): *"Not replace but can be used for some visuals. We still
need the Toko Move map absolutely."* So Piritori's map becomes Toko Move's board,
copied and drawn at night with Piritori's places on it. The portrait map in
PR #139 is overtaken; its `streets.js` stays useful for walks that follow streets.

## They already line up

Both draw from the same files: Toko Move's `cities/ground/helsinki-streets.json`
is Piritori's `map/kallio-streets-v1.json`, byte for byte. Anything placed by
latitude and longitude lands in the same spot on both.

- Piritori, one unit is 2.35 m: `x = 60 + (lon - 24.934) * 55340 / 2.35`,
  `y = 920 - (lat - 60.176) * 111320 / 2.35` (`streets.js` `project`).
- Toko Move, one unit is 100 m from the north-west corner of its own stops
  (`js/city-build.js` `projectLatLon`). That corner moves if the stops change,
  so go through latitude and longitude, never from board to board.

## What Piritori has (draft, PR #139, `web/kallio-portrait/`)

Kallio at night fills the phone. Tap a place and Aatami's face travels there
along real streets, with their names; drag, pinch, arrow keys. Not live. If it
replaces the map screen in the game is the owner's decision. (It does not: see above.)

- `streets.js`: the street file as a graph, and the walk through it. Pure, no
  page needed. Roads in the file often cross without sharing a point; it cuts
  them where they meet. `test.mjs` walks 110 routes.
- `board.js`: the ground is drawn once into one picture; a frame is that picture,
  the route, the names and the marker.
- `map/tools/`: the import scripts for streets, water, rail and districts.

## What Toko Move has (v4.1, live)

- **New in v4.1, and the piece worth the most to Piritori: the map has a camera**
  (`HopBoard.camera`, `prepare` and `hold` in `js/hopboard.js`). The map opens out
  of the small corner map and goes back into it, follows the courier on a walk,
  pushes in on the stop, and the stop's picture comes up through it. The ground is
  drawn once for a whole move, over everywhere the camera will look, and slid
  under it.
- Also v4.1: a stop is a painting cut into layers that move (`js/street.js`,
  `tools/cut_street.py`), and the text panel never covers it. It answers the
  owner's notes on their v4.0 film: *"Beginning has too much text and not as good
  UI. Text area sometimes blocks images. We need more animations. Smooth
  movements from art to map and in map movement."*

- The map you play on is `js/hopboard.js` with `ground.js`, `sea.js`,
  `landmarks.js` and `vignettes.js`. `camera.js`, `walkpath.js` and `trails.js`
  belong to the old game behind `?classic`.
- A ride happens inside the tram: the city passes the window, slower at each
  stop, the sign names the next one, and a small map in the corner follows
  (`js/play.js`, the ride's `tick`). The owner on it, at v3.19: *"The traveling
  on a tram visual is a great one and should be used more."*
- A walk is a dash straight between two stops on the full map.
- Something can happen on the way: a card stops the walk half way, with a picture
  beside the marker.
- `cities/helsinki.json`: stops and lines from HSL, fetched 23 December 2026.
- `js/shiftline.js`: the whole shift as one line on the map, at the end.

What the owner has said about that map: too many fast things on it (v2.19); a
grey night map with dark blue water (v2.20); less of the old map with visible
trams (v3.0); the top view needs polish (v3.8); Toko's face was hidden behind
the small map (v3.22).

## What Piritori has taken (v4.111)

The owner on 25 December 2026: *"We still need the Toko Move map absolutely."* So
the web build's map IS Toko Move's board now, v4.3, copied whole and unchanged
into `web/vendor/toko-move/` (its README says how to take a newer one). It is at
night, with Piritori's fifteen places on it and the four lines that ran in 2003.
From the list below: 1 (trouble meets you half way), 4 (church, shoreline,
district names), and the street names from PR #139's `streets.js`. PR #139's own
screen is not used by this and stays a draft.

## What Piritori would take, in this order

0. One movement from the map into the place and back, as in v4.1. In Piritori the
   place is a still set where you talk and do business.
1. Something happening half way. A walk in Piritori has no events on the big map
   yet, and its road events are waiting for a place.
2. Slowing at each place passed, and naming the next. Today the walk goes at one
   speed.
3. Pinching round the fingers, not round the middle (`camera.js`).
4. The church, the shoreline and district names, so it reads as Kallio. The
   church and the other landmarks are symbols Toko Move placed by hand, right to
   about a block, not surveyed.
5. The day as one line, for the end of a day.

## What Toko Move could take

`streets.js` as it is, if walks should follow streets with their names; and
`board.js`'s one-picture ground, if the map should follow the marker without
drawing itself again.

Neither project changes the other's files. A piece that is taken is copied, and
the copy says where it came from.
