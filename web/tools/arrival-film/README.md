# The arrival, as a film

The opening is modelled, lit and animated in code, rendered in Blender (Cycles), and finished in `finish.py`.
The people are the game's own fight bodies with their recorded walk. Nothing here is needed to run or build the game.

1. `export.cjs` writes the people and their movement out of the game (a browser, no Blender).
2. `python tex.py`, `python shops.py`, `python drops.py`: every surface, in that order.
3. `./look.sh out 1 16 window,wide,0:104 comes,wide,0:108 steps,wide,0:140 sign,wide,0:96 watched,wide,0:156`: render and finish; the same again with `tall`.
4. `python cut.py out wide ../../../art/v3/story`: the film, its stills and `story.json`.

Offline only: Python 3.13 with `bpy` 5.3, `numpy`, `scipy`, `pillow`, `OpenEXR`, and `ffmpeg`. None is a dependency of the project.
The film has no sound of its own: `web/js/v3/arrival-sound.js` plays it live. When a cut, a footfall or the sign's flicker moves in `film.py`,
move it there too; `web/test/story-pictures.mjs` fails if they disagree.
