# Sculpt, clean mesh, bake, rig: a trial with Toko (29 December 2026)

On trial. Nothing in the game loads this. It tests the standard character pipeline the owner asked about, against `art-src/concepts/people/toko-slomo-notext-v01.png` and `art-library/references/cutouts/toko-mask-v01.jpg`.

    python build.py <repo> <out>   # clean quad loops, and a sculpt of about 6 million faces over them
    python bake.py <out>           # 24,000 triangles, 1024 colour + normal map, skinned to the 24-bone skeleton
    python see2.py <out>           # hard bends and the walk clip, to look at

Needs `bpy` (Blender as a Python module) and numpy. About two minutes on four cores.

The loops come first here and the sculpt is made on them, so there is no separate retopology step.
Left: the neckline is not as open as the drawing, the loafers lack their detail, the drawing's ink lines are only in part there.

## The head, second try (30 Dec)

The owner did not accept the first head and mask. `head.py` replaces them: sizes read off
`toko-slomo-notext-v01.png`, the marks built from exact shapes after the brand guide (eyes as wide
as the smile, two nested arcs, one stroke), felt colour and stitching after the owner's mask photo.
`join.py <folder with head.py> <repo> <toko.blend from bake.py>` puts it on the body and writes `toko.glb`.
15,000 triangles, thinned from 34,000 by `join.py`; 1.1 MB. The owner accepted the head. On trial, not in the game.
