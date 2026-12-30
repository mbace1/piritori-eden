# bake.py <exr folder> <out folder> : the drawn views of a place, ready for the live scene (web/js/v3/stage.js)
import sys,os,json,math,cv2,numpy as np
from PIL import Image
from style import draw,load,HERE
src,out=sys.argv[1:3];os.makedirs(out,exist_ok=True);cams=eval(open(HERE+'/cams2.py').read());NIGHT=bool(os.environ.get('NIGHT'));KA='karhu' in sys.argv[2];RA='toko-bar' in sys.argv[2];BK='/bank' in sys.argv[2];HE='helsinginkatu' in sys.argv[2];JA='/jade' in sys.argv[2];YA='/yard' in sys.argv[2];CO='/courtyard' in sys.argv[2];QY='/quay' in sys.argv[2];RO='/jaska' in sys.argv[2];MT='mats-ramen' if RA else 'mats-bank' if BK else 'mats-brahe' if HE else 'mats-jade' if JA else 'mats-yard' if YA else 'mats-court' if CO else 'mats-quay' if QY else ('mats-room-n' if NIGHT else 'mats-room') if RO else 'mats-n' if NIGHT else 'mats-karhu' if KA else 'mats';LV=json.load(open(HERE+f'/px/{MT}.json'));EX=3.0 if RA else 2.2 if BK else 3.2 if NIGHT else 1.9;ids=lambda *n:[i for k,i in LV.items() if k.startswith(n)]
# A place one arrives at, with nobody in it: which set, which hour, how light the drawing is, where the horizon lies on what the sheet leaves open.
ARRIVE={'hakaniemi':('haka','day',1.25,('haka','hakaw'),.80),'hakaniemi-night':('haka','night',2.5,('haka','hakaw'),.80),'suvilahti':('suvi','day',1.5,('suvi','suviw'),.86),'suvilahti-night':('suvi','night',2.5,('suvi','suviw'),.86),
  'karhupuisto-night':('karhu','night',3.2,('bear','bearw'),.70),'yard-day':('yard','day',3.6,('ydoor','yardw'),.72),'courtyard-day':('court','day',2.3,('gate','courtw'),.86),'courtyard-night':('court','night',3.2,('gate','courtw'),.86),
  'helsinginkatu-day':('brahe','day',1.5,('runner','stopw'),.62),'quay-day':('quay','day',1.6,('quay','quayw'),.84),
  'road-under':('under','night',2.2,('under','underw'),.62),'road-van':('van','night',2.8,('van','vanw'),.58),'road-van-day':('van','day',3.1,('van','vanw'),.58),'road-vent':('vent','night',2.8,('vent','ventw'),.40),'road-vent-day':('vent','day',3.8,('vent','ventw'),.40)}.get(os.path.basename(out.rstrip('/')))
if ARRIVE:MT=f'mats-{ARRIVE[0]}-{ARRIVE[1]}';LV=json.load(open(HERE+f'/px/{MT}.json'));EX=ARRIVE[2];CO=QY=False
ZN=1.2     # the nearest thing the depth picture can hold, metres
def save(a,p,q=84,lossless=False):Image.fromarray((np.clip(a,0,1)*255+.5).astype('uint8')).save(f'{out}/{p}.webp',quality=q,method=6,lossless=lossless,exact=lossless)
def pack(v,what):   # nearness in two bytes, and what it is: 1 wet ground, .5 leaves
    q=np.round(np.clip(v,0,1)*65535).astype('i4');return np.stack([(q>>8)/255.,(q&255)/255.,what],-1)
def plate(name):
    g,D=draw(f'{src}/{name}-far.exr',parts=True,mats=MT,ex=EX,line=.8 if name in('barw','bankw','queuew','stopw','jadew','yardw','jaskaw','courtw','quayw','hakaw','suviw','underw','vanw','ventw') else 1.2 if RA or BK or HE or JA or YA or RO or CO or QY or ARRIVE else 1.7);g=halo(g,D);H,W=D['z'].shape;save(g,name,84)
    if QY:   # the same place with the masts put out
        g2,D2=draw(f'{src}-off/{name}-far.exr',parts=True,mats='mats-quay-off',ex=EX,line=.8 if name=='quayw' else 1.2);save(halo(g2,D2),name+'-off',84)
    b=cv2.GaussianBlur(cv2.resize(g,(W//4,H//4),interpolation=cv2.INTER_AREA),(0,0),W/4*.009);save(b,name+'-soft',80)
    iz=np.where(D['z']>390,0,ZN/np.clip(D['z'],ZN,None));wet=np.isin(np.round(D['m']),ids('gbrick','gsett','gasph','gslab','gflag','rail','gap','paint')).astype('f4');leaf=np.isin(np.round(D['m']),ids('oak')).astype('f4')
    lamps=sum(np.isin(np.round(D['m']),ids('last%d'%k,'lastc%d'%k,'lastd%d'%k)).astype('f4')*k*.03 for k in range(1,7)) if CO else 0;lamps=np.where(lamps>0,lamps,cv2.dilate(lamps.astype('f4'),np.ones((5,5),'u1'))) if CO else 0   # windows that go dark, by number
    # a wire is a line on what is behind it: with a depth of its own it breaks into dots when the camera moves
    wi=np.isin(np.round(D['m']),ids('wire')).astype('u1')
    if wi.any():r=int(W/460*5)|1;k=np.ones((2*r+1,2*r+1),'u1');wi=cv2.dilate(wi,np.ones((3,3),'u1'))>0;iz=np.where(wi,cv2.erode(iz.astype('f4'),k),iz)
    # the ground and its kerbs are one soft surface; a tree is one shape and not a thousand leaves: no torn edges when the camera moves
    at,_,pi_,hf_,*_=cams[name];f_=W/2/math.tan(math.radians(hf_)/2);yy=(H/2-np.arange(H)[:,None]-.5)/f_;hgt=at[2]+D['z']*(math.sin(math.radians(pi_))+yy*math.cos(math.radians(pi_)));gm=((hgt<.42)&(D['z']<390)).astype('f4');sg=W/460*1.5
    iz=np.where(gm>0,cv2.GaussianBlur((iz*gm).astype('f4'),(0,0),sg)/np.maximum(cv2.GaussianBlur(gm,(0,0),sg),1e-3),iz)
    if leaf.any():
        r=int(W/460*4);K=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1));tm=cv2.morphologyEx(leaf,cv2.MORPH_CLOSE,K);tm=cv2.dilate(tm,K[::2,::2]);tz=cv2.dilate(np.where(leaf>0,iz,0).astype('f4'),K);tz=cv2.GaussianBlur(cv2.morphologyEx(tz,cv2.MORPH_CLOSE,K),(0,0),r/2);iz=np.where((tm>0)&(gm==0),np.maximum(iz,tz),iz)
    # depth keeps the nearer side of an edge, so that things keep their outline when the camera moves
    # and as wide as its ink: the pen draws on both sides of an edge, and a line left behind is a torn line
    iz=iz.astype('f4');u=W/540;far_=np.clip(1-(np.log(np.clip(D['z'],.1,400))-np.log(7))/(np.log(150)-np.log(7)),0,1);keepz=iz.copy()
    for w0,lo,hi in((1.5,0,.30),(2.3,.30,.62),(3.4,.62,1.01)):
        rr=max(1,int(np.ceil(w0*u*1.7/2.2/2+.6*u)));keepz=np.maximum(keepz,cv2.dilate(np.where((far_>=lo)&(far_<hi),iz,0),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*rr+1,2*rr+1))))
    iz=np.where(gm>0,np.maximum(iz,np.where(keepz>iz*1.12,keepz,0)),keepz);half=lambda q:cv2.resize(q,(W//2,H//2),interpolation=cv2.INTER_NEAREST);save(pack(half(iz),np.maximum(half(wet),half(tm if leaf.any() else leaf)*.5)+(half(lamps) if CO else 0)),name+'-data',lossless=True)
    at,brg,pitch,hf,w,h=cams[name];return dict(at=at,bearing=brg,pitch=pitch,hfov=hf,size=[W,H])
def disc(q,x,y,w,h):cv2.ellipse(q,(int(x*16),int(y*16)),(int(w*8),int(h*8)),0,0,360,1.,-1,cv2.LINE_AA,4)
def foot(o):   # the pole of the metro sign stands on something
    a=(o[...,3]>.5);ys,xs=np.where(a);y=ys.max();x=xs[ys>y-8].mean();w=o.shape[1]*.021;ink=(.055,.06,.075);q=np.zeros(o.shape[:2],'f4');sh=np.zeros_like(q);disc(sh,x,y+w*.12,w*3.4,w*1.0);sh=cv2.GaussianBlur(sh,(0,0),w*.16)*.42
    for s,c in((1.,ink),(.80,(.36,.35,.35))):
        q[:]=0;disc(q,x,y,w*2*s,w*.72*s);disc(q,x,y-w*.16,w*2*s,w*.72*s);al=q*(1-o[...,3])if s==1. else q*(1-a);
        for k in range(3):o[...,k]=o[...,k]*(1-al)+c[k]*al
        o[...,3]=np.maximum(o[...,3],al)
    f=sh*(1-o[...,3])
    for k in range(3):o[...,k]=np.where(o[...,3]+f>1e-3,(o[...,k]*o[...,3]+ink[k]*f)/np.maximum(o[...,3]+f,1e-3),o[...,k])
    o[...,3]+=f;return o
def halo(g,D):   # at night a lamp has air round it: a drawn glow, wide and weak, and only where something really shines
    if not NIGHT:return g
    W=g.shape[1];e=np.isin(np.round(D['m']),ids('bulb','globe','in_','night','kioski','tubes','b_metro','b_M','b_kiosk','b_baa','b_keb','mastlamp','cab','farwin','cabin')).astype('f4')[...,None]*g
    return np.clip(g+cv2.GaussianBlur(e,(0,0),W/460*2.2)*(1.0 if QY else .34)+cv2.GaussianBlur(e,(0,0),W/460*11)*(1.0 if QY else .55),0,1)
def cut(name,mats=MT,q=86,ex=EX,line=1.7,scale=1.):
    g,D=draw(f'{src}/{name}.exr',parts=True,ex=ex,line=line,mats=mats);lit=g.copy() if NIGHT and 'tram' in name else None
    if RO and name.endswith('-near'):g=np.clip(g,0,1)**1.32*np.array([1.,.985,.95])   # paper in window light, not lamps
    if lit is not None:g=g*np.array([.40,.38,.46])   # its paint in the dark; its windows stay lit
    g=windows(g,D,len(name)) if 'tram' in name else g;a=D['al']
    if name in('tram-back','tram-front'):a=a*(np.arange(a.shape[0])[:,None]/112>4.6-3.42)
    H,W=a.shape
    k=(a>.02).astype('u1');r=max(1,int(round(W/700)));ed=cv2.dilate(k,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))).astype('f4');ed=cv2.GaussianBlur(ed,(0,0),.7);c=g*a[...,None]/np.maximum(a[...,None],1e-3);ink=np.array([.055,.06,.075]);m=a[...,None];c=c*m+ink*(1-m)
    o=np.concatenate([c,np.maximum(a,ed)[...,None]],-1).astype('f4');o=foot(o) if name=='aat-near' else o;save(o,name,q)
    return [W,H]
def windows(g,D,seed,mats='tram-mats'):
    # behind the panes: the lamps along the ceiling, the far side of the car, and people going somewhere
    M=json.load(open(HERE+f'/px/{mats}.json'));H,W=D['z'].shape;K=112;gl=np.isin(np.round(D['m']),[i for k,i in M.items() if 'glass' in k.lower() or 'pane' in k.lower()]).astype('f4');gl=cv2.medianBlur((gl*255).astype('u1'),5)/255.
    a=D['al'];Z=(H-np.arange(H))[:,None]/K;Y=np.broadcast_to(Z,(H,W));X=np.broadcast_to(np.arange(W)[None]/K,(H,W));hole=((a<.9)|(gl>.5))&(Y>.5)&(Y<2.62)&(X>.45)&(X<W/K-.35);hole=cv2.morphologyEx(hole.astype('u1'),cv2.MORPH_CLOSE,np.ones((3,3),'u1'));n,lab,st,_=cv2.connectedComponentsWithStats(hole)
    keep=np.zeros_like(hole)
    for i in range(1,n):
        x,y,w,h,ar=st[i]
        if ar>150:keep[lab==i]=1
    r=np.random.default_rng(seed);t=np.clip((Y-1.35)/1.2,0,1)[...,None];inn=np.array([.36,.30,.22])*(1-t)+np.array([.86,.70,.42])*t;inn=inn*np.where(Y<1.33,.62,1.)[...,None]
    bar=(np.abs(Y-2.42)<.045)[...,None];inn=np.where(bar,np.array([1.,.93,.74]),inn)
    dim=.30 if NIGHT else .78   # at night the light is behind them: shapes, not faces
    im=Image.fromarray((inn*255).astype('uint8'));from PIL import ImageDraw;q=ImageDraw.Draw(im);P=lambda x,z:(x*K,H-z*K);x=1.;T=lambda c:tuple(int(v*dim) for v in c)
    while x<W/K-1:
        if r.random()<.62:
            hd=1.62+r.uniform(-.10,.10) if r.random()<.6 else 1.95+r.uniform(-.08,.1);w=.115;c=[(58,48,44),(74,58,46),(46,52,62),(82,62,52)][r.integers(4)];c2=[(52,62,58),(70,48,44),(48,54,74),(88,78,58)][r.integers(4)]
            q.rounded_rectangle((*P(x-.25,hd-.20),*P(x+.25,.4)),18,fill=T(c2));q.rounded_rectangle((*P(x-.05,hd-.05),*P(x+.05,hd-.28)),4,fill=T((176,132,102)));q.ellipse((*P(x-w,hd+.16),*P(x+w,hd-.14)),fill=T((196,150,118)));q.pieslice((*P(x-w-.02,hd+.19),*P(x+w+.02,hd-.10)),180,360,fill=T(c))
        x+=r.uniform(.42,.95)
    inn=np.asarray(im)/255.;sh=((X*.8+Y*1.9+seed)%2.3<.34)[...,None]*.13;inn=inn*(1-sh)+sh
    k=cv2.GaussianBlur(keep.astype('f4'),(0,0),.8)[...,None]*.94;ks=(cv2.dilate((np.isin(np.round(D['m']),[i for q2,i in M.items() if 'glass' in q2.lower() or 'pane' in q2.lower()])==0).astype('u1')*(a>.9).astype('u1'),np.ones((1,1),'u1'))>0)
    g=g*(1-k)+inn*k;D['al']=np.maximum(a,k[...,0]);return g
PLACE=dict(rain=.55 if NIGHT else 1,**({'tone':[.80,.76,.84]} if NIGHT else {}),wide='wide',tall=dict(first='esa',esa='esa',aatami='aat'),tram=dict(side=.95,stands=-1.,waits=1.8,every=24),
  shots=dict(whole=dict(horizon=.60),pair=dict(z=.14,lens=1.16,blur=.42,air=.12),talk=dict(z=.26,lens=1.76,blur=.62,air=.13),listen=dict(z=.14,lens=1.16,blur=.4,air=.10)))
MARKS=dict(esa=dict(esa=[5.3,2.4,.17]),aat=dict(aatami=[10.45,8.8,0]),wide=dict(esa=[7.98,1.86,.17],aatami=[7.56,3.38,0,'left',1]),
  bench=dict(kello=[13.75,24.15,0]),kaat=dict(aatami=[13.2,20.1,0]),benchw=dict(kello=[12.7,23.3,0],aatami=[15.2,22.7,0,'left']),
  bear=dict(buyer=[-39.47,26.3,0]),pink=dict(watcher=[-34.37,23.8,0],dogowner=[-34.37,23.8,0]),linja=dict(aatami=[-35.63,25.67,0]),bearw=dict(**{k:[-37.33,24.13,0] for k in('buyer','watcher','dogowner')},aatami=[-38.84,26.37,0,'left']))
MARKS.update(bar=dict(toko=[2.9,1.05,0]),guest=dict(aatami=[2.6,-.5,0]),barw=dict(toko=[3.2,1.05,0],aatami=[1.98,-.22,0,'right',1]))   # Toko behind his counter, the guest in front of it
MARKS.update(teller={k:[2.9,1.0,0] for k in('anne','clerk')},client=dict(aatami=[2.7,-.6,0]),bankw=dict(anne=[3.0,1.0,.09],clerk=[3.0,1.0,.11],aatami=[2.02,-.18,0,'right',1]),queue=dict(leena=[1.75,-2.2,0]),hall=dict(aatami=[1.6,-1.7,0]),queuew=dict(leena=[2.2,-2.3,0],aatami=[3.86,-1.50,0,'left']))
MARKS.update(runner=dict(runner=[8.6,2.4,.17]),rail=dict(aatami=[9.0,2.0,.17]),stopw=dict(runner=[8.7,1.40,.17],aatami=[9.2,3.0,.17,'left',1]))   # on the platform
MARKS.update(mei=dict(meilan=[6.7,-1.,.12]),curb=dict(aatami=[6.3,-2.3,.12]),jadew=dict(meilan=[7.9,-1.7,.12,'left'],aatami=[7.55,-3.9,0,'right',1]))   # she under her lantern, he by the gutter
MARKS.update(ydoor=dict(sean=[5.6,-2.2,.12]),yhatch=dict(muscle=[8.8,-2.4,.12]),ygate=dict(aatami=[5.6,-5.5,.12]),yardw=dict(sean=[6.5,-2.85,.12,'left'],muscle=[8.3,-3.9,.12,'left'],aatami=[5.2,-4.05,.12,'right',1]))
MARKS.update(jwin=dict(jaska=[2.95,2.5,0]),jdoor=dict(aatami=[3.0,-.45,0]),jaskaw=dict(jaska=[2.35,2.5,0,'right'],aatami=[4.35,.35,0,'left',1]))
MARKS.update(gate={},yarda=dict(aatami=[4.1,-4.1,.12]),courtw=dict(aatami=[1.75,-9.6,.12,'right',1]))
MARKS.update(jcorner={},jcornerw={},jpas={},jpasw={},env={},envw={})
MARKS.update(quay={},quaya=dict(aatami=[1.4,0,.10]),quayw=dict(aatami=[2.65,-4.6,.10,'left',1]))
SETS={'quay':('quay','quaya','quayw'),'courtyard':('gate','yarda','courtw','env','envw'),'jaska':('jwin','jdoor','jaskaw','jcorner','jcornerw'),'jaska-night':('jwin','jdoor','jaskaw','jpas','jpasw'),'yard':('ydoor','yhatch','ygate','yardw'),'jade':('mei','curb','jadew'),'helsinginkatu':('runner','rail','stopw'),'bank':('teller','client','bankw'),'bank-evening':('queue','hall','queuew'),'toko-bar':('bar','guest','barw'),'piritori':('esa','aat','wide'),'piritori-night':('esa','aat','wide'),'piritori-bench':('bench','kaat','benchw'),'karhupuisto':('bear','pink','linja','bearw')};PLNAME=os.path.basename(out.rstrip('/'));VIEWS=ARRIVE[3] if ARRIVE else SETS[PLNAME]
if PLNAME in('piritori-bench','karhupuisto'):PLACE['shots']['pair'].update(z=.05,slide=.3)   # a tree close by: the camera hardly steps
if PLNAME=='piritori-bench':   # Kello stays by his bench, and the trams he counts go by behind Aatami
    PLACE.update(wide='benchw',tall=dict(first='bench',kello='bench',aatami='kaat'));PLACE['tram'].update(stands=26.,waits=0.,every=15,v=6.5)
if KA:PLACE.update(rain=.4,wide='bearw',tall=dict(first='bear',buyer='bear',watcher='pink',dogowner='pink',aatami='linja'));PLACE['tram'].update(stands=26.,waits=0.,every=19,v=6.5)
if RA:   # indoors: no rain and no tram, the steam of the pot, and the people in the light of the lamps
    PLACE.update(rain=0,tone=[.96,.90,.82],wide='barw',tall=dict(first='bar',toko='bar',aatami='guest'),steam=[1.42,1.9,1.30,.95]);PLACE.pop('tram');PLACE['shots']['pair'].update(z=.05,slide=.4)
if HE:PLACE['shots']['pair'].update(z=.02,slide=.12,lens=1.2)   # a pole and a bin close by
if HE:PLACE.update(wide='stopw',tall=dict(first='runner',runner='runner',aatami='rail'));PLACE['tram'].update(stands=70.,waits=0.,every=16,v=7.)
if RO:   # indoors; the table with the town on it stands in front of him
    PLACE.update(rain=0,tone=[.98,.90,.80] if NIGHT else [.95,.95,.94],wide='jaskaw',tall=dict(first='jwin',jaska='jwin',aatami='jdoor'),opens=dict(tall='jpas',wide='jpasw') if NIGHT else dict(tall='jcorner',wide='jcornerw'));PLACE.pop('tram');PLACE['shots']['pair'].update(z=.05,slide=.35)
if QY:PLACE.update(rain=0,wet=True,wide='quayw',tall=dict(first='quay',aatami='quaya'),out=[2.6,1.4]);PLACE.pop('tram')
if CO:   # who speaks here has no face: three strangers who belong to the picture
    PLACE['others']=dict(gate=dict(at=[4.4,-.4,.12],metres=1.9))
if CO:PLACE.update(rain=.45,tone=[.68,.66,.76],wide='courtw',tall=dict(first='gate',aatami='yarda'),dark=[6.4,3.0,5],opens=dict(tall='env',wide='envw',seconds=3.4));PLACE.pop('tram')
if YA:PLACE.update(rain=.6,wide='yardw',tall=dict(first='ydoor',sean='ydoor',muscle='yhatch',aatami='ygate'));PLACE.pop('tram')
if JA:PLACE.update(rain=.35,wide='jadew',tall=dict(first='mei',meilan='mei',aatami='curb'));PLACE.pop('tram')
if BK:   # indoors as well: no rain, no tram, the light of the tubes
    PLACE.update(rain=0,tone=[.95,.92,.84]);PLACE.pop('tram');PLACE['shots']['pair'].update(z=.05,slide=.35)
    PLACE.update(dict(wide='queuew',tall=dict(first='queue',leena='queue',aatami='hall')) if 'evening' in out else dict(wide='bankw',tall=dict(first='teller',anne='teller',clerk='teller',aatami='client')))
if ARRIVE:
    for k in('opens','others','dark','out'):PLACE.pop(k,None)
    PLACE.update(tone=[1,1,1],wide=ARRIVE[3][1],tall=dict(first=ARRIVE[3][0]),shots=dict(whole=dict(horizon=ARRIVE[4])))
    if ARRIVE[0]in('haka','suvi','quay','court','yard','under','van','vent'):PLACE.pop('tram',None)
    PLACE['rain']=dict(haka=.35,suvi=.3,quay=0,court=.4,yard=.4,under=0,van=.4,vent=.4).get(ARRIVE[0],PLACE['rain']);PLACE['wet']=True;MARKS.update({v:{} for v in VIEWS})
    if ARRIVE[0]=='vent':PLACE.update(steam=[4.25,-.40,.45,2.9],plume=.42)
    if ARRIVE[0]=='van':PLACE['steam']=[3.98,-4.62,.3,1.1]
S=dict(near=ZN,**PLACE,views={},sprites={})
ONLY=os.environ.get('ONLY','').split(',') if os.environ.get('ONLY') else None
VW=[v for v in VIEWS if not ONLY or v in ONLY]
for n in VW:S['views'][n]=plate(n);S['views'][n]['marks']=MARKS[n];n in PLACE.get('others',{}) and S['views'][n].update(others=PLACE['others'][n],shots=dict(whole=dict(horizon=.66),others=dict(z=.12,lens=1.5,blur=.16,air=.30)));n in('jcorner','jpas','jcornerw','jpasw') and S['views'][n].update(shots=dict(whole=dict(horizon=dict(jcornerw=-.12,jpasw=.30,jpas=.34).get(n,.16))));not ARRIVE and n=='jaskaw' and S['views'][n].update(shots=dict(whole=dict(horizon=.36)));QY and S['views'][n].update(rows=dict(quay=[86,71,56,41,26,.4],quayw=[86,71,56,41,26,.4],quaya=[90,60,50,40,22,.4])[n]);QY and n=='quay' and S['views'][n].update(shots=dict(whole=dict(horizon=.70)));CO and n=='courtw' and S['views'][n].update(shots=dict(whole=dict(horizon=.62)));n in('env','envw') and S['views'][n].update(shots=dict(whole=dict(horizon=.18 if n=='env' else -.20)));QY and n=='quayw' and S['views'][n].update(shots=dict(whole=dict(horizon=.80)));n=='quaya' and S['views'][n].update(shots=dict(talk=dict(z=.10,lens=1.34,blur=.5,air=.15),listen=dict(z=.06,lens=1.16,blur=.4,air=.12)))
if ARRIVE:S['views'][ARRIVE[3][1]]['shots']=dict(whole=dict(horizon=.40 if ARRIVE[0]=='vent' else .64))
for n in VW:   # a close look at a thing is held stiller than a look round a place
    if n in('env','envw','jcorner','jcornerw','jpas','jpasw'):S['views'][n]['sway']=.35
    if n in('runner','stopw'):S['views'][n]['sway']=.6   # a pole at arm's length
for n in[n for n in VW if os.path.exists(f'{src}/{n}-near.exr')]:cut(n+'-near',line=.8 if n in('barw','bankw','jaskaw') else 1.2 if RA or BK or RO else 1.7);S['views'][n]['near']=[1.0,0,.1] if RO else [.3,0,.1] if RA or n in('teller','client','bankw') else [-2.65,0,.05] if n=='hall' else [14.36,1] if n in('aat','kaat') else [3.3,0]   # the railing: a wall of air along y = 3.3
src=HERE+'/px'
for n in() if RA or BK or JA or YA or RO or CO or QY or(ARRIVE and 'tram' not in PLACE) else('tram-n','tram-front','tram-back'):S['sprites'][n]=dict(size=cut(n,'tram-mats',ex=1.25,line=1.5),px=112,x0=-.45,z0=0)
__import__('walks').add(os.path.basename(out.rstrip('/')),S);ONLY or json.dump(S,open(out+'/stage.json','w'),indent=1);ONLY or ARRIVE or __import__('shots').stand(out);print({f:os.path.getsize(out+'/'+f)//1024 for f in sorted(os.listdir(out))})
