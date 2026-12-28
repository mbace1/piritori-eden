# Talking people

The people in the meetings (`content/talks-v1.json`). One whole drawing each, made after the order in
`design/art-orders/meeting-people-2026-12/` (PR 140), so that they look drawn by one hand.

- `incoming/<name>.png`: the drawing the game uses, 1024 × 1536, clear background, with its prompt beside it.
- `python web/tools/stage/cast.py art-src/talk/incoming art/v3/stages/people [name …]` cuts a body, a head, three open
  mouths and two eyelids, and writes the waist-up copy in `art/v3/talk/` for telephones that cannot draw a live place.
  The mouths and the closed eyes are drawn there, in the drawings' own manner. The numbers are in `CAST`.
- Toko is made from his own first drawing by `web/tools/stage/toko.py` and `tface.py`.
- `node web/test/talks.mjs` checks that every face has its pieces and every choice has an answer.

Anne is `anne-2` (owner, 2026-12-28: *"Keep the grey-haired Anne"*). The clerk is `clerk-2` (owner,
2026-12-28: *"2. I think he should also be a Jehovah's witness, sleazy guy"*): his blank sheet is printed by `sheet()` in
`cast.py` with a magazine of our own, PARATIISI. The sleaze is his and not his faith's. Mei Lan is `mei-lan-2` (owner,
2026-12-28: *"2. She is an gressive flirt. Spits and smokes"*): her cigarette is a piece of its own (`cig` in `cast.py`),
its smoke and the spit are drawn by `stage.js` (`"does": "spit"` on a step). The others are **on trial**.
