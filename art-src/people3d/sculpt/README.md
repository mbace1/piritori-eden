# Sculpt, clean mesh, bake, rig: a trial with Toko (29 December 2026)

On trial. Nothing in the game loads this. It tests the standard character pipeline the owner asked about, against `art-src/concepts/people/toko-slomo-notext-v01.png` and `art-library/references/cutouts/toko-mask-v01.jpg`.

    python build.py <repo> <out>   # clean quad loops, and a sculpt of about 6 million faces over them
    python bake.py <out>           # 24,000 triangles, 1024 colour + normal map, skinned to the 24-bone skeleton
    python see2.py <out>           # hard bends and the walk clip, to look at

Needs `bpy` (Blender as a Python module) and numpy. About two minutes on four cores.

The loops come first here and the sculpt is made on them, so there is no separate retopology step.
Left: the neckline is not as open as the drawing, the loafers lack their detail, the drawing's ink lines are only in part there.
