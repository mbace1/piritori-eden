# Toko Move's board

The map in Piritori is Toko Move's map (owner, 25 December 2026: *"We still need
the Toko Move map absolutely"*). These nine files are Toko Move's own, unchanged.
`SOURCE.json` says which version and what each file must be.

- **Never edit them here.** Toko Move is another project's work. What Piritori
  needs differently sits in `web/js/v3/city-board.js`, which extends `HopBoard`.
- **Taking a newer one:** copy the nine files from `toko-move/js/` on `gh-pages`,
  write the new version, commit and sums into `SOURCE.json`, run
  `node web/test/city-board.mjs`, and look at the map on a phone.
- What it draws is `web/data/city-board-v1.json`, made by
  `web/tools/build-city-board.mjs` from the maps in `map/`.
