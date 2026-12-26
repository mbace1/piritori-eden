# Talking faces

The people in the meetings (`content/talks-v1.json`, `web/js/v3/talk.js`). One drawing each, cut into a body, a head, three open mouths and two eyelids. No face is generated or repainted here: `bake.py` only cuts what is in the drawing, closes the eyes with the skin beside them and draws the open mouths in the drawing's own ink.

- `faces.json`: where things are on each drawing, in its own pixels.
- `uv run --no-project --with opencv-python-headless --with numpy python art-src/talk/bake.py [name …]` writes `art/v3/talk/<name>/*.webp` and `art/v3/talk/talk.json`.
- `node web/test/talks.mjs` checks that every face has its pieces and every choice has an answer.

All of them are **on trial**: the owner said the drawings may be used and has not yet approved the talking faces.

## Wanted

The house style is a clean black ink outline, flat colour with a little paper grain, one soft shadow, as in `art-src/concepts/phenotypes/chosen/`.

| Who | Why | What they are |
|---|---|---|
| **Sean McCormick** | He wears `driver-proto` for now. The painted barman is a different style (owner, 25 December: *"that needs to be fixed at some point for a unified style"*). | The barman of `art/v3` in the house ink |
| **Anne** at the exchange counter | No drawing | Tired, precise, behind glass |
| **The clerk** at the bank | No drawing | |
| **Mei Lan** of the Jade Lantern | No drawing | Runs a lunch queue first, a family's business second |
| **A fixer and a local for the crew** | Leena and the dog owner wear the drawings the crew's fixer and local were made from, so those two have a double | Two new people in the house ink |
| **The hooded lady** | A drawing, not yet in a meeting (TODO 33) | |

For a drawing that talks well: from the head to the belt, facing us or a little to one side, **arms down**, mouth closed, eyes open, hair off the mouth, one flat background colour that is nowhere in the clothes, 1200 pixels tall or more. A second drawing of the same face, glad or angry, can be cut the same way.
