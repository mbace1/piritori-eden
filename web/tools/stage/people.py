# people.py <name...> : the figures at the size the game shows them
from PIL import Image;import json,os,sys
A='../n20/film/art/v3/stages/people'
for f in sys.argv[1:]:
    H=1240;J=json.load(open(f'people/{f}/figure.json'));k=H/J['h'];os.makedirs(f'{A}/{f}',exist_ok=True);P={}
    for n,(x,y,w,h) in J['pieces'].items():
        if n=='glance':continue
        im=Image.open(f'people/{f}/{n}.png').convert('RGBA');im=im.convert('RGBa').resize((max(1,round(w*k)),max(1,round(h*k))),Image.LANCZOS).convert('RGBA');im.save(f'{A}/{f}/{n}.webp',quality=88,method=6);P[n]=[round(v*k,2) for v in(x,y,w,h)]
    json.dump(dict(w=round(J['w']*k),h=H,feet=[round(v*k,1) for v in J['feet']],top=round(J['top']*k,1),metres=J['metres'],neck=[round(v*k,1) for v in J['neck']],looks=J['looks'],pieces=P),open(f'{A}/{f}/figure.json','w'));print(f,sum(os.path.getsize(f'{A}/{f}/{q}') for q in os.listdir(f'{A}/{f}'))//1024,'KB',J['looks'])
