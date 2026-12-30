# People for the fight, made from the drawings

The house ink drawings are the reference and the paint. `dress.py` takes a rigged body the project already has, brings its outline to the drawing's (height, shoulders, coat, hem, legs, shoes, head) and lays the drawing on it. Nothing is generated: what the drawing does not show (the back, the sides of the head) is filled with the drawing's own colours, and lines are added where a coat has a seam.

- `people.json`: one entry a person, with where things are on the drawing in its own pixels. A name that starts with `_` is a recipe nobody wears in a fight.
- `uv run --no-project --with opencv-python-headless --with numpy python art-src/people3d/dress.py [name …]` writes `art/v3/cast3d/drawn-<name>-v01.glb` and its row in `art/v3/manifest.json`. `OUT=dir` writes somewhere else and registers nothing. `LOOK=dir` saves the picture that is laid on the body.
- `node web/tools/build-fight-people.mjs` then makes the small ones the fight loads (`art/v3/fight3d/`).
- A face that is blurry up close gets drawn again there: `redraw` in that script, with an SVG from `ink/` (600 units = 40 cm, from 2 cm above the crown). `mend`, `tuck` and `drop` repair paint, hems and scraps on one body.
- `NODE_PATH=$(npm root -g) node web/tools/build-door-pictures.cjs` films the doors again, because the people in them are the ones you fight.
- `node web/test/fight-people.mjs` checks the casting, the files and the register.

All of them are **on trial**. Only the owner approves a person.

| Body | Drawing | In the game |
|---|---|---|
| `aatami` | `art-src/concepts/people/aatami-young-support-06.png` | Aatami |
| `driver` `runner` `fixer` `watcher` `muscle` | `art-library/characters/concepts-3d/chosen/` | the crew, by trade |
| `heavy` `lad` `lookout` `buyer` | `art-src/concepts/phenotypes/chosen/` | the other side |
| `enforcer` | the same | Esa. He sells to Aatami, so he is not cast as a stranger |

**A drawing that dresses well** stands facing us with the feet apart and the arms out to the sides or clear of the body, one flat background colour, the whole figure in the picture, 1000 pixels tall or more. A person drawn with hands in pockets works too, but the sleeves are then painted by the script.

**Left:** `hired`, `hired-b`, `bruiser` and `raver` are still painted the old way. No stripes on clothes: `dress.py` wipes the ones in `runner` and `lad`.
