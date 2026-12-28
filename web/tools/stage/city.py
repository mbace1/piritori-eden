# Jaska's city: Kallio as he would cut it from cardboard.  Reads the map (streets, water, rails), finds the blocks between
# the streets and sets houses round each of them.  Writes px/city.npz.   py.sh city.py <repo>/map
# North is at the near edge of the table: x runs west (0 = east edge), y runs south, both in metres of the real town.
import sys,json,math,random,numpy as np,cv2
D=sys.argv[1]+'/';LA0,LA1,LO0,LO1=60.1770,60.1931,24.9335,24.9755;KX=111320*math.cos(math.radians(60.185));KY=111320.
W,H=(LO1-LO0)*KX,(LA1-LA0)*KY;PX=2.;w,h=int(W/PX),int(H/PX);print('metres',W,H,'grid',w,h)
P=lambda s:np.array([((LO1-b)*KX,(LA1-a)*KY) for a,b in s])
I=lambda s:np.round(P(s)/PX).astype(np.int32)
st=json.load(open(D+'kallio-streets-v1.json'))['roads'];wa=json.load(open(D+'kallio-water-v1.json'));ra=json.load(open(D+'kallio-railway-v1.json'))['lines']
from collections import Counter;print(Counter(r['class'] for r in st).most_common())
wat=np.zeros((h,w),'u1')
for a in wa['areas']:cv2.fillPoly(wat,[I(a['shape'])],255)
print('water',(wat>0).mean())
WID=dict(primary=19,secondary=17,tertiary=15,residential=13,unclassified=12,living_street=11,trunk=20,motorway=20)
road=np.zeros((h,w),'u1')
for r in st:
    k=WID.get(r['class'].replace('_link',''))
    if k:cv2.polylines(road,[I(r['shape'])],False,255,int(k/PX)+1)
rail=np.zeros((h,w),'u1')
for r in ra:cv2.polylines(rail,[I(r['shape'])],False,255,4)
coast=np.zeros((h+2,w+2),'u1')
for e in wa['edges']:cv2.polylines(coast,[I(e['shape'])+1],False,1,1)
f=np.zeros((h,w),'u1');mask=coast.copy()
for la,lo in((60.1786,24.9430),(60.1792,24.9455),(60.1772,24.9615),(60.1785,24.9735)):
    x,y=np.round(P([(la,lo)])[0]/PX).astype(int);print('sea',x,y,cv2.floodFill(f,mask,(int(x),int(y)),255)[0])
wat=cv2.morphologyEx(np.maximum(wat,f),cv2.MORPH_CLOSE,np.ones((3,3)))
# the corner he left out: Pasila and the yards behind it, from the railway to the edge
lab_in=lambda la,lo:tuple(np.round(P([(la,lo)])[0]/PX).astype(int))
pas=np.zeros((h,w),'u1');q=np.array([lab_in(60.1935,24.9415),lab_in(60.1916,24.9408),lab_in(60.1903,24.9392),lab_in(60.1893,24.9366),lab_in(60.1884,24.9330),(w+9,-9),(w-300,-9)]);cv2.fillPoly(pas,[q.astype(np.int32)],255)
free=((road==0)&(wat==0)&(rail==0)&(pas==0)).astype('u1');free=cv2.erode(free,np.ones((3,3)))
n,L,stt,cen=cv2.connectedComponentsWithStats(free,connectivity=4);r=random.Random(7);HS=[];parks=[];blocks=[]
KARHU=lab_in(60.1859,24.9560);PIRI=lab_in(60.18745,24.9604)
for k in range(1,n):
    x,y,bw,bh,A=stt[k];A*=PX*PX;m=(L==k).astype('u1')
    if A<260:continue
    C,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);c=max(C,key=cv2.contourArea);ap=cv2.approxPolyDP(c,2.6,True)[:,0].astype(float)*PX
    blocks.append(ap);big=A>52000
    if m[min(h-1,KARHU[1]),min(w-1,KARHU[0])] or A>105000:parks.append(ap)
    dist=cv2.distanceTransform(m,cv2.DIST_L2,5)
    if len(ap)<3:continue
    area=cv2.contourArea(ap.astype(np.float32),True);sg=1 if area>0 else -1;fl=r.choice((5,6,6,7));grey=0
    if m[KARHU[1],KARHU[0]] :continue
    for i in range(len(ap)):
        a,b=ap[i],ap[(i+1)%len(ap)];l=np.linalg.norm(b-a)
        if l<14:continue
        t=(b-a)/l;nn=np.array([-t[1],t[0]])*sg;mid=(a+b)/2+nn*8
        qx,qy=(mid/PX).astype(int)
        if not(0<=qx<w and 0<=qy<h and m[qy,qx]):nn=-nn
        k_=max(1,int(round(l/r.uniform(19,27))));d=12.5
        if big and r.random()<.35:continue          # yards, parks and works have gaps in their fronts
        for j in range(k_):
            u0,u1=l*j/k_+.7,l*(j+1)/k_-.7
            if big and r.random()<.30:continue
            c0=(a+t*(u0+u1)/2)+nn*(d/2+1.5);qx,qy=(c0/PX).astype(int)
            if not(0<=qx<w and 0<=qy<h) or dist[qy,qx]<1.6:continue
            if any(abs(c0[0]-e[0])<11 and abs(c0[1]-e[1])<11 for e in HS[-400:]):continue
            if min(c0[0],c0[1],W-c0[0],H-c0[1])<9:continue
            HS.append((c0[0],c0[1],t[0],t[1],u1-u0,d,(fl+r.choice((-1,0,0,0,1)))*3.2+2,r.random()))
HS=np.array(HS);print('houses',len(HS),'blocks',len(blocks),'parks',len(parks))
def poly(mask,eps,least):
    C,_=cv2.findContours(mask,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);return [cv2.approxPolyDP(c,eps,True)[:,0]*PX for c in C if cv2.contourArea(c)>least]
g=np.zeros((h,w),'u1')+150;g[wat>0]=90;g[road>0]=205;g[pas>0]=0;g[rail>0]=120
np.savez('px/city.npz',size=(W,H),houses=HS,ground=g,pas=np.array(poly(pas,1.5,50)[0]),church=np.array(P([(60.1842,24.9490)])[0]),wheel=np.array(P([(60.1884,24.9408)])[0]),karhu=np.array(KARHU)*PX,piri=np.array(PIRI)*PX,hall=np.array(P([(60.1788,24.9515)])[0]))
o=np.zeros((h,w,3),'u1')+190;o[wat>0]=(200,150,90);o[road>0]=(120,120,120);o[rail>0]=(40,40,160);o[pas>0]=(20,20,20)
for e in HS:
    t=np.array(e[2:4]);nn=np.array([-t[1],t[0]]);c=np.array(e[:2]);cv2.fillPoly(o,[np.round(np.array([c+t*e[4]/2+nn*e[5]/2,c-t*e[4]/2+nn*e[5]/2,c-t*e[4]/2-nn*e[5]/2,c+t*e[4]/2-nn*e[5]/2])/PX).astype(np.int32)],(70,120,170))
cv2.imwrite('s/n.png',o)
