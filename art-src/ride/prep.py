# The real streets → rows of houses, lamps and a ground picture. Metres, x east, z south, origin on Vaasankatu's south side.
import json, math, random, numpy as np
from PIL import Image, ImageDraw, ImageFilter
R='../../map/'; random.seed(7)
O=(60.1855,24.9555); P=lambda c:((c[1]-O[1])*55340, -(c[0]-O[0])*111320)
H=1100; N=4096; K=N/(2*H); px=lambda p:((p[0]+H)*K,(p[1]+H)*K)
roads=json.load(open(R+'kallio-streets-v1.json'))['roads']; water=json.load(open(R+'kallio-water-v1.json')); rail=json.load(open(R+'kallio-rail-v1.json')); railway=json.load(open(R+'kallio-railway-v1.json'))
W={'primary':21,'secondary':17,'tertiary':15,'residential':12.5,'unclassified':10,'living_street':9,'service':4.5,'pedestrian':5,'track':3}
def img(): return Image.new('L',(N,N),0)
def line(d,pts,w,v=255):
    q=[px(p) for p in pts]; d.line(q,fill=v,width=max(1,round(w*K)),joint='curve')
    r=w*K/2
    if r>1.5:
        for x,y in q: d.ellipse((x-r,y-r,x+r,y+r),fill=v)
road=img(); dr=ImageDraw.Draw(road); small=img(); ds=ImageDraw.Draw(small); pave=img(); dp=ImageDraw.Draw(pave)
for r in roads:
    pts=[P(c) for c in r['shape']]; w=W[r['class']]
    if r['class'] in('service','pedestrian','track'): line(ds,pts,w)
    else: line(dr,pts,w); line(dp,pts,w+7)
# the sea: everything the coastline shuts out, from a seed in the harbour
m=Image.new('L',(1024,1024),0); d=ImageDraw.Draw(m); k=1024/(2*H)
for e in water['edges']: d.line([((x+H)*k,(z+H)*k) for x,z in map(P,e['shape'])],fill=128,width=2)
for seed in [(60.1795,24.9685),(60.1772,24.9560),(60.1775,24.9445)]:
    x,z=P(seed); q=(int((x+H)*k),int((z+H)*k))
    if 0<=q[0]<1024 and 0<=q[1]<1024 and m.getpixel(q)==0: ImageDraw.floodfill(m,q,255); print(seed,'sea',(np.array(m)==255).mean().round(3))
for a in water['areas']: d.polygon([((x+H)*k,(z+H)*k) for x,z in map(P,a['shape'])],fill=255)
sea=m.point(lambda v:255 if v==255 else 0).resize((N,N),Image.BILINEAR).filter(ImageFilter.GaussianBlur(2))
A=np.array(road)>0; B=np.array(sea)>90; occ=np.zeros((N,N),bool); S=np.array(small)>0
for l in railway['lines']:
    if l['tier']=='main':
        t=img(); line(ImageDraw.Draw(t),[P(c) for c in l['shape']],16); occ|=np.array(t)>0
open_=[(60.18385,24.9525,46),(60.1877,24.9497,75),(60.18738,24.9592,34),(60.1793,24.9512,62),(60.18425,24.9492,52),(60.1868,24.9560,0)]
yy,xx=np.mgrid[0:N,0:N]
for la,lo,r in open_:
    if r: x,z=px(P((la,lo))); occ|=(xx-x)**2+(yy-z)**2<(r*K)**2
t=img(); line(ImageDraw.Draw(t),json.load(open('walk.json')),11); occ|=np.array(t)>0
houses=[]; lamps=[]
def rect(cx,cz,ux,uz,w,dep,grow=0):
    n=max(3,int(w*K)+1); mm=max(3,int(dep*K)+1); a=np.linspace(-w/2-grow,w/2+grow,n); b=np.linspace(-dep/2-grow,dep/2+grow,mm); a,b=np.meshgrid(a,b)
    X=((cx+a*ux-b*uz+H)*K).astype(int); Z=((cz+a*uz+b*ux+H)*K).astype(int); return X,Z
def fits(X,Z): return X.min()>=0 and Z.min()>=0 and X.max()<N and Z.max()<N and not (A[Z,X].any() or B[Z,X].any() or occ[Z,X].any())
order=sorted([r for r in roads if r['class'] not in('service','pedestrian','track')],key=lambda r:{'residential':0,'tertiary':1,'secondary':2,'primary':3}.get(r['class'],4))
for r in order:
    pts=[P(c) for c in r['shape']]; hw=W[r['class']]/2
    L=sum(math.dist(pts[i],pts[i+1]) for i in range(len(pts)-1))
    def at(s):
        for i in range(len(pts)-1):
            q=math.dist(pts[i],pts[i+1])
            if s<=q or i==len(pts)-2:
                f=min(1,s/q) if q else 0; ux,uz=((pts[i+1][0]-pts[i][0])/q,(pts[i+1][1]-pts[i][1])/q) if q else (1,0); return pts[i][0]+(pts[i+1][0]-pts[i][0])*f,pts[i][1]+(pts[i+1][1]-pts[i][1])*f,ux,uz
            s-=q
    if L<8: continue
    for side in(-1,1):
        s=2
        while s<L-2:
            done=False
            for w in(random.choice([22,26,19]),15,10):
                x,z,ux,uz=at(min(L,s+w/2)); dep=12.5; off=hw+3.4+dep/2; cx,cz=x-uz*side*off,z+ux*side*off
                if abs(cx)>H-20 or abs(cz)>H-20: continue
                X,Z=rect(cx,cz,ux,uz,w-.4,dep-.4)
                if fits(X,Z):
                    X,Z=rect(cx,cz,ux,uz,w,dep); X=X.clip(0,N-1); Z=Z.clip(0,N-1); occ[Z,X]=True
                    far=math.hypot(cx+60,cz-30); fl=random.choice([5,6,6,7]) if far<650 else random.choice([3,4,5,5])
                    houses.append([round(cx,1),round(cz,1),round(math.atan2(uz,ux),3),w,dep,round(fl*3.25+1.6,1),side,random.randrange(1000)]); s+=w; done=True; break
            if not done: s+=6
    s=10
    while s<L or L<20 and s==10:
        x,z,ux,uz=at(min(L,s)); side=1 if len(lamps)%2 else -1; lamps.append([round(x-uz*side*(hw-1),1),round(z+ux*side*(hw-1),1)]); s+=30
        if L<20: break
# a yard with walls all round, near the end of the walk
solid=np.zeros((N,N),bool)
for x,z,an,w,dep,h,side,seed in houses:
    X,Z=rect(x,z,math.cos(an),math.sin(an),w,dep); solid[Z.clip(0,N-1),X.clip(0,N-1)]=True
Pv=np.array(pave)>0; tx,tz=P((60.1857,24.9562)); best=(-1,)
for gx in range(-110,111,4):
    for gz in range(-110,111,4):
        x,z=tx+gx,tz+gz; hit=0; near=99
        for a in range(16):
            for dist in range(1,34):
                i,j=int((x+math.cos(a*math.pi/8)*dist+H)*K),int((z+math.sin(a*math.pi/8)*dist+H)*K)
                if solid[j,i]: hit+=1; near=min(near,dist); break
                if A[j,i]: near=min(near,dist); break
        q=hit+min(near,9)*.7-math.hypot(gx,gz)*.03
        if near>=6 and q>best[0]: best=(q,x,z,hit,near)
print('yard',best); yard=best[1:3]; lamps+=[[yard[0]-5,yard[1]-6],[yard[0]+6,yard[1]-4]]
lamps=[l for i,l in enumerate(lamps) if abs(l[0])<H and abs(l[1])<H and (i>=len(lamps)-2 or all(math.dist(l,q)>17 for q in lamps[max(0,i-400):i]))]
print(len(houses),'houses',len(lamps),'lamps')
# light on the ground, in its own picture (what a lamp gives, 0..1)
n=2048; kk=n/(2*H); light=np.zeros((n+80,n+80),np.float32); r0=30; g=np.exp(-((np.mgrid[-r0:r0+1,-r0:r0+1]**2).sum(0))/(2*(8.5*kk)**2)).astype(np.float32)
for x,z in lamps:
    i,j=int((x+H)*kk)+40,int((z+H)*kk)+40
    if r0<=i<n+80-r0 and r0<=j<n+80-r0: light[j-r0:j+r0+1,i-r0:i+r0+1]+=g
light=np.clip(light[40:40+n,40:40+n]*.8,0,1)
tram=img(); dt=ImageDraw.Draw(tram); lines={}
for l in rail['lines']:
    if l['mode']=='tram' and l['direction']==0:
        pts=[P(c) for c in l['shape']]; lines[l['service']]=[[round(x,1),round(z,1)] for x,z in pts]
        if l['service'] in('3','6','8','7'):
            for o in(-2.2,-.8,.8,2.2):
                q=[]
                for i,p in enumerate(pts):
                    a,b=pts[max(0,i-1)],pts[min(len(pts)-1,i+1)]; e=math.dist(a,b) or 1; q.append((p[0]-(b[1]-a[1])/e*o,p[1]+(b[0]-a[0])/e*o))
                dt.line([px(p) for p in q],fill=255,width=1)
G=Image.merge('RGBA',(road.filter(ImageFilter.GaussianBlur(1.6)),Image.fromarray((np.maximum(np.array(pave),np.array(small))).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.6)),tram,Image.new('L',(N,N),255)))
G.save('ground.webp',lossless=True); Image.merge('RGB',(Image.fromarray((light*255).astype(np.uint8)),sea.resize((n,n)),Image.new('L',(n,n),0))).save('light.webp',lossless=True)
places={'siltasaari':(60.1778,24.9501),'hakaniemi':(60.1789,24.9511),'linjat':(60.1838,24.9595),'kirkko':(60.18427,24.94936),'karhupuisto':(60.183889,24.952222),'torkkelinmaki':(60.1857,24.9562),'harju':(60.18752,24.94965),'vaasankatu':(60.1881,24.9552),'piritori':(60.18735,24.959),'makelansilta':(60.1905,24.9525),'suvilahti':(60.1868,24.9722),'vallila':(60.1927,24.9572)}
json.dump({'H':H,'houses':houses,'lamps':lamps,'lines':lines,'yard':[round(v,1) for v in yard],'places':{k:[round(c,1) for c in P(v)] for k,v in places.items()}},open('city.json','w'),separators=(',',':'))
