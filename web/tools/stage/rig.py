# Where the brows, the eyes and the mouth of every drawn person are, so that stage.js can bend them (moods.js).
#   python web/tools/stage/rig.py art/v3/stages/people [who ...]      after cast.py; writes `rig` into figure.json
# rig: E the distance between the eyes; eyes, brows [x, y, x, y] and mouth [x, y, half its width], in the figure's own pixels.
import json,glob,os,sys,numpy as np,cv2
P=sys.argv[1];BY_HAND={'toko':dict(eyes=[178,72,251,72],brows=[176,48,250,48],mouth=[214.5,96,46]),'sean':dict(brows=[215,99,311,99])}
for f in sorted(glob.glob(P+'/*/figure.json')):
    who=os.path.basename(os.path.dirname(f))
    if sys.argv[2:] and who not in sys.argv[2:]:continue
    F=json.load(open(f));p=F['pieces'];r=dict(BY_HAND.get(who,{}))
    if 'eyes' not in r:r['eyes']=[round(v,1) for l in('lid0','lid1') for v in(p[l][0]+p[l][2]/2,p[l][1]+p[l][3]/2)]
    x0,y0,x1,y1=r['eyes'];E=r['E']=round(x1-x0,1)
    if 'brows' not in r:   # the darkest rows over the eye
        h=cv2.imread(os.path.dirname(f)+'/head.webp',cv2.IMREAD_UNCHANGED).astype('f4');g=h[...,:3].max(2)*h[...,3]/255+255-h[...,3];r['brows']=[]
        for x,y in((x0,y0),(x1,y1)):
            hx,hy=p['head'][:2];t=max(0,int(y-hy-E*.46));q=g[t:int(y-hy-E*.13),max(0,int(x-hx-E*.3)):int(x-hx+E*.3)];m=cv2.GaussianBlur(q,(0,0),1.5)<np.percentile(q,60)*.62;s=m.sum(1);r['brows']+=[x,round(float((s*np.arange(len(s))).sum()/s.sum()+t+hy),1) if s.sum()>20 else round(y-E*.3,1)]
    if 'mouth' not in r:m=p['mouth1'];r['mouth']=[round(m[0]+m[2]/2,1),round(m[1]+m[3]*.42,1),round(m[2]*.5,1)]
    F['rig']=r;json.dump(F,open(f,'w'));print(who,r)
