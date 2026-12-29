"""The book's pictures of people who also talk: their own drawn head, cut to a square.
Everybody else's comes from their fight body (build-busts.cjs).  python3 web/tools/busts-from-talk.py"""
import json
from pathlib import Path
from PIL import Image
ART = Path(__file__).resolve().parents[2] / 'art/v3'
faces = json.loads((ART / 'talk/talk.json').read_text())['faces']
for name in ('aatami', 'runner', 'muscle', 'watcher'):
    w, h = faces[name]['size']; pieces = faces[name]['pieces']; whole = Image.new('RGBA', (w, h))
    for part in ('body', 'head'):
        x, y, pw, ph = pieces[part]
        whole.alpha_composite(Image.open(ART / f'talk/{name}/{part}.webp').convert('RGBA').resize((round(pw * w), round(ph * h)), 3), (round(x * w), round(y * h)))
    x, y, pw, ph = pieces['head']; side = max(pw * w, ph * h) * 1.16; left = (x + pw / 2) * w - side / 2; top = y * h - side * .06
    whole.crop((round(left), round(top), round(left + side), round(top + side))).resize((200, 200), 3).save(ART / f'characters/busts/{name}.webp', quality=88, method=6)
