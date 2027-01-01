"""The crew's faces from their drawings (PR 141), calm and hurt, each head alike in its square.
python3 web/tools/busts-from-drawings.py <folder with driver-a.png, driver-hurt.png ...>"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
OUT = Path(__file__).resolve().parents[2] / 'art/v3/characters/busts'; SRC = Path(sys.argv[1])
# The hurt ones are busts already: middle and side of the square, as parts of the picture.
HURT = {'aatami': (.54, .69), 'driver': (.50, .70), 'fixer': (.52, .72), 'hired': (.47, .72), 'hired-b': (.49, .74), 'muscle': (.50, .70), 'runner': (.48, .70), 'watcher': (.50, .67)}
def save(im, cx, top, side, name):
    box = (round(cx - side / 2), round(top - side * .04)); out = Image.new('RGBA', (round(side),) * 2)
    out.alpha_composite(im.crop((box[0], box[1], box[0] + round(side), box[1] + round(side)))); out.resize((200, 200), 3).save(OUT / f'{name}.webp', quality=90, method=6)
for who, (cx, side) in HURT.items():
    im = Image.open(SRC / f'{who}-hurt.png').convert('RGBA'); a = np.asarray(im)[..., 3] > 128; top = np.flatnonzero(a.any(1))[0]
    save(im, cx * im.width, top, side * im.width, f'{who}-hurt')
for who, part in {'driver': .205, 'fixer': .215, 'hired': .215, 'hired-b': .225}.items():
    im = Image.open(SRC / f'{who}-a.png').convert('RGBA'); a = np.asarray(im)[..., 3] > 128; rows = np.flatnonzero(a.any(1)); top, tall = rows[0], rows[-1] - rows[0]
    xs = np.flatnonzero(a[top + int(tall * .05):top + int(tall * .11)].any(0)); save(im, (xs[0] + xs[-1]) / 2, top, tall * part, who)
