# Toko's head, second try: a shallow felt mask with cut felt marks, swept hair, ears, neck. All sizes are read off the drawing (crop pixels, K metres each).
import bpy,bmesh,math,sys,numpy as np
from mathutils import Vector
from PIL import Image,ImageDraw,ImageFilter
K=.000413; ZC=1.596; X=lambda px:(px-378)*K; Z=lambda py:ZC-(py-517)*K
rng=np.random.default_rng(5)
def cr(xs,ys,x):  # smooth through the points
    xs=np.array(xs,float);ys=np.array(ys,float);m=np.gradient(ys,xs);i=int(np.clip(np.searchsorted(xs,x)-1,0,len(xs)-2));h=xs[i+1]-xs[i];t=min(1,max(0,(x-xs[i])/h))
    return (2*t**3-3*t*t+1)*ys[i]+(t**3-2*t*t+t)*h*m[i]+(-2*t**3+3*t*t)*ys[i+1]+(t**3-t*t)*h*m[i+1]
PY=[228,240,265,300,350,400,470,540,600,660,705,740,768,788,802,811,815]; PW=[36,84,132,170,206,228,240,237,226,207,187,165,140,114,84,50,18]
W=lambda py:cr(PY,PW,py)
HC=np.array([0,.020,ZC+.012]);HR=np.array([.0935,.108,.143])
def broad(z): return 1-.12*max(0,-z)**1.5+.50*max(0,z)**1.2*(1-max(0,z)**4)  # a brow and temples, not an egg
def skull(d,k=1): d=np.asarray(d,float);d=d/np.linalg.norm(d);w=broad(d[2]);return HC+d*HR*k*np.array([w,1+(w-1)*(.25 if d[1]<0 else .7),1])
def onskull(x,z,k=1.06):  # the front of the head at this height and side
    t=min(.98,(z-HC[2])/(HR[2]*k));w=broad(t);q=(1-t*t)-((x-HC[0])/(HR[0]*k*w))**2;return HC[1]-HR[1]*k*(1+(w-1)*.25)*math.sqrt(max(.0,q))
def depth(x,py):  # how far forward the felt stands at this spot (y, forward is minus)
    t=(517-py)/292; w=W(py)*K; f=-.1005+(.047*max(0,t)**2.4+.012*max(0,-t)**2+.010*max(0,(py-700)/115)**2); D=.074*(w/(240*K))**1.1; u=min(1,abs(x)/w)
    y=f+D*(1-(1-u**2.25)**(1/2.25));o=onskull(x,Z(py),1.0)-.0045;h=max(0,1-abs(y-o)/.008);return min(y,o)-h*h*.002  # it lies on the brow, never inside it
class B:
    def __init__(s): s.v=[];s.f=[];s.uv=[];s.m=[]
    def add(s,vs,fs,uvs):
        o=len(s.v);s.v+=[tuple(p) for p in vs]
        for f in fs: s.f.append([o+i for i in f]); s.uv.append([uvs[i] for i in f])
    def grid(s,P,U,close=False):
        n=len(P[0]);vs=[p for r in P for p in r];us=[u for r in U for u in r];fs=[]
        for a in range(len(P)-1):
            for k in range(n if close else n-1): b=(k+1)%n;fs.append((a*n+k,a*n+b,(a+1)*n+b,(a+1)*n+k))
        s.add(vs,fs,us)
# ---- one 1024 picture for the whole head: felt at the left, hair strands at the right, plain patches under them
A=1024; FELT=(0,0,640,780); HAIR=(660,0,1024,780); PAL=dict(white=(20,800),black=(120,800),brow=(220,800),skin=(320,800),ear=(420,800),inner=(520,800))
def uvp(px,py): return (px/A,1-py/A)
def patch(n,a=.5,b=.5): x,y=PAL[n]; return uvp(x+8+64*a,y+8+64*b)
def felt(px,py): return uvp(12+(px-128)/500*616,10+(py-215)/605*760)
parts={}
# 1 the mask
b=B();rows=list(np.linspace(228,280,6))+list(np.linspace(300,760,19))+[768,780,790,798,805,811,815]; cols=np.linspace(-1,1,29);P=[];U=[]
for py in rows:
    r=[];u=[]
    for c in cols:
        w=W(py)*K;x=w*math.sin(c*math.pi/2);r.append((x,depth(x,py),Z(py)));u.append(felt(378+x/K,py))
    P.append(r);U.append(u)
b.grid(P,U)
# its back, a little smaller, so that it has an edge
Q=[[(x*.985,y+.0045,z) for x,y,z in r] for r in P];b.grid([r[::-1] for r in Q],[u[::-1] for u in U])
ed=[P[i][0] for i in range(len(P))]+P[-1][1:]+[P[i][-1] for i in range(len(P)-2,-1,-1)]+P[0][-2:0:-1]
eq=[Q[i][0] for i in range(len(P))]+Q[-1][1:]+[Q[i][-1] for i in range(len(P)-2,-1,-1)]+Q[0][-2:0:-1]
eu=[felt(378+p[0]/K*.97,517-(p[2]-ZC)/K) for p in ed]; b.grid([ed,eq],[eu,eu],True); parts['mask']=b
# 2 the marks: strips of felt, cut with scissors and laid on
def strip(b,A1,A2,h,pal,base=.0,m=4,edge=.0009):
    n=len(A1);f=[];
    for i in range(n):
        p,q=np.array(A1[i],float),np.array(A2[i],float);L=np.linalg.norm(q-p)*K+1e-9;e=min(.45,edge/L);row=[]
        for t,hh in [(0,base),(0,h-edge*.6),(e,h)]+[(j/m,h) for j in range(1,m)]+[(1-e,h),(1,h-edge*.6),(1,base)]:
            c=p+(q-p)*t;x=X(c[0]);row.append((x,depth(x,c[1])-hh,Z(c[1])))
        f.append(row)
    k=len(f[0]);b.grid(f,[[patch(pal,.1+.8*j/(k-1),(i/7)%1) for j in range(k)] for i in range(n)])
    for r,rv in((f[0],1),(f[-1],0)): # the cut ends
        o=[r[j] for j in range(k)];o=o if rv else o[::-1];b.add(o,[tuple(range(k))],[patch(pal)]*k)
def arch(cx,cy,ri,ro,bot,step=16):
    a1=[];a2=[]
    for y in np.linspace(bot,cy,6)[:-1]: a1.append((cx-ro,y));a2.append((cx-ri,y))
    for a in np.linspace(math.pi,0,step+1): a1.append((cx+ro*math.cos(a),cy-ro*math.sin(a)));a2.append((cx+ri*math.cos(a),cy-ri*math.sin(a)))
    for y in np.linspace(cy,bot,6)[1:]: a1.append((cx+ro,y));a2.append((cx+ri,y))
    return a1,a2
def smile(cx,cy,R,s,a0,n):  # round ends
    a1=[];a2=[];h=s/2;ext=h/R
    for q in np.linspace(-1,0,6)[:-1]: w=h*math.sqrt(max(.002,1-q*q));a=a0+ext*q;a1.append((R+w,a));a2.append((R-w,a))
    for a in np.linspace(a0,math.pi-a0,n): a1.append((R+h,a));a2.append((R-h,a))
    for q in np.linspace(0,1,6)[1:]: w=h*math.sqrt(max(.002,1-q*q));a=math.pi-a0+ext*q;a1.append((R+w,a));a2.append((R-w,a))
    f=lambda p:(cx+p[0]*math.cos(p[1]),cy+p[0]*math.sin(p[1]));return [f(p) for p in a1],[f(p) for p in a2]
b=B();dx,ro=106.5,67
for s in(-1,1):
    strip(b,*arch(378+s*dx,472,20,ro,548),.0017,'white'); strip(b,*arch(378+s*dx,472,29,51.5,538),.0030,'black',.0012,2)
OUT=dx+ro  # the brand: the eyes are exactly as wide as the smile
strip(b,*smile(378,579,OUT-17,34,.02,33),.0019,'white'); strip(b,*smile(378,579,56,34,.04,17),.0019,'white')
for s in(-1,1): # brows: thick, torn along the lower edge and at the outer end
    t=np.linspace(0,1,41);up=[];lo=[]
    for i,u in enumerate(t):
        x=336-148*u; top=392-58*math.sin(math.pi*min(1,.10+.72*u))**.8+22*u**3; bt=394-6*math.sin(math.pi*u)+15*u**2.2; j=(rng.uniform(3,6) if i%4==0 else rng.uniform(0,3) if i%4==1 else rng.uniform(-1,1))*(1 if 0<i<40 else 0); k=(rng.uniform(-4,-1) if i%5==1 else 0)*(1 if 0<i<40 else 0)
        if i==40: top=bt=407
        x=x if s==-1 else 756-x; up.append((x+(-s)*-3*(i%3==0),top+k)); lo.append((x+s*5*(i%3==0),bt+j))
    strip(b,up,lo,.0034,'brow',0,3,.0011)
parts['marks']=b
# 3 the skull, ears and neck
b=B();P=[];U=[]
for th in np.linspace(.02,math.pi-.35,16):
    P.append([skull((math.sin(th)*math.cos(a),math.sin(th)*math.sin(a),math.cos(th))) for a in np.linspace(0,2*math.pi,29)[:-1]]);U.append([patch('skin')]*28)
b.grid([r[::-1] for r in P],U,True)
P=[]
for z,r,y in((1.375,.058,.024),(1.405,.0555,.026),(1.43,.0555,.027),(1.46,.0555,.030),(1.49,.056,.036),(1.52,.058,.042),(1.545,.058,.046)): P.append([(r*math.cos(a),y+r*(1.04-.16*min(1,max(0,(z-1.43)/.06)))*math.sin(a),z) for a in np.linspace(0,2*math.pi,25)[:-1]])
b.grid(P,[[patch('skin')]*24]*7,True)
def ear(b,s): # a rim that curls in, a hollow, a lobe; the back edge stands out from the head
    c=np.array([s*.0935,.020,Z(533)]);O=[]
    for a in np.linspace(0,2*math.pi,25)[:-1]:
        u,v=math.cos(a),math.sin(a);O.append((u*(.0165+.0045*max(0,v)),v*(.0375 if v>0 else .036)))
    def ringat(k,o,du=0,dv=0,sq=1): return [tuple(c+np.array([s*(o+.62*(q[0]*k*sq+.012)+.10*q[1]*k),q[0]*k*sq*.92+du,q[1]*k+dv])) for q in O]
    R=[ringat(.70,-.014),ringat(.94,-.005),ringat(1.02,.002),ringat(1.0,.0068),ringat(.91,.0078,-.0006),ringat(.83,.0052,-.0016,.0008),ringat(.75,.0022,-.0026,.0016),ringat(.60,.0042,-.0036,.0010),ringat(.48,.0036,-.0046,-.0010,.9),ringat(.36,-.0030,-.0056,-.0030,.85),ringat(.05,-.0065,-.0062,-.0034)]
    dark=(0,0,0,0,0,.45,.55,.1,.15,.9,1)
    def tone(k,q): # the groove runs over the top and down the back only; the hollow opens to the front
        a=2*math.pi*q/24;d=dark[k]*(max(0,min(1,.55+.8*math.sin(a)+.35*math.cos(a))) if k in(5,6) else 1);return uvp(328+224*d,840)
    us=[[tone(k,q) for q in range(24)] for k in range(11)]
    b.grid([r[::s] for r in R],us,True)
ear(b,1);ear(b,-1);parts['skin']=b
# 4 hair. A close cap at the sides and back; on top, big locks thrown up from the brow and over to his left
b=B();P=[];U=[]
def lim(a):  # how far down the hair comes: high at the brow, to the ear at the side, to the nape behind
    s=math.sin(a);c=abs(math.cos(a)); front=max(0,-s)
    return math.radians(np.interp(s,[-1,-.9,-.76,-.6,-.42,-.27,-.14,.08,.24,.42,1],[41,41,43,46,58,82,92,82,92,117,126]))
na=48
for th in np.linspace(.03,1,13):
    r=[];u=[]
    for i,a in enumerate(np.linspace(0,2*math.pi,na+1)):
        e=lim(a)*th;j=(.035*(1 if i%2 else -1) if th==1 else 0);e+=j;k=1.085-(.0 if th<.9 else .06*(th-.9)/.1); k+= .02*math.sin(e)*(th<.95)
        r.append(tuple(skull((math.sin(e)*math.cos(a),math.sin(e)*math.sin(a),math.cos(e)),k))); u.append(uvp(HAIR[0]+8+((i*3.5)%340)*1.0,20+720*th) if True else 0)
    P.append(r);U.append(u)
# strands run from the crown down: one wide tile per side, no seam jumps
U=[[uvp(HAIR[0]+10+340*abs(((i/na*4)%2)-1),20+720*th) for i in range(na+1)] for th in np.linspace(.03,1,13)]
b.grid(P,U)
def lock(p0,p1,p2,p3,w,thick=.4,n=9,twist=0,lane=None):
    p=[np.array(q,float) for q in(p0,p1,p2,p3)];R=[];U=[];lane=rng.uniform(0,.62) if lane is None else lane
    for i in range(n):
        t=i/(n-1);q=1-t;c=q**3*p[0]+3*q*q*t*p[1]+3*q*t*t*p[2]+t**3*p[3];d=3*q*q*(p[1]-p[0])+6*q*t*(p[2]-p[1])+3*t*t*(p[3]-p[2]);d/=np.linalg.norm(d)+1e-9
        o=c-HC;o/=np.linalg.norm(o);sd=np.cross(d,o);sd/=np.linalg.norm(sd)+1e-9;o=np.cross(sd,d)
        ww=w*(.42+.3*min(1,t*4)+.5*math.sin(math.pi*min(1,t*1.25+.12)))*(1-t**2.6)+.0004;hh=ww*thick
        R.append([tuple(c+sd*ww*a+o*hh*k) for a,k in((-1,-.15),(-.55,.62),(0,1),(.55,.62),(1,-.15),(0,-.7))]);U.append([uvp(HAIR[0]+10+340*(lane+.36*s),24+700*t) for s in(0,.28,.5,.72,1,.5)])
    b.grid([r[::-1] for r in R],[u[::-1] for u in U],True)
def yat(px,back): # where the crown is, from front (0) to back (1)
    return -.066+.150*back
# front view: root, bend, tip in drawing pixels
top=[((322,222),(300,150),(292,95),(303,58),.021),((352,222),(330,130),(345,75),(392,42),.024),((392,222),(385,130),(430,72),(503,66),.026),((425,222),(440,140),(510,95),(594,138),.026),((455,228),(490,165),(570,150),(648,222),.025),((300,226),(262,170),(232,150),(214,104),.018),((280,232),(230,190),(180,170),(143,178),.020),((262,246),(200,215),(150,205),(112,214),.019),((482,238),(540,200),(600,230),(656,318),.022)]
for row,(bk,up,sc) in enumerate(((0,0,1),(.24,-6,1.04),(.5,6,1.02),(.78,30,.94))):
    for r,m1,m2,tp,w in top:
        jx,jz=(rng.uniform(-13,13),rng.uniform(-10,10)) if row else (0,0);y0=yat(0,bk);q=[]
        for i,(px,py) in enumerate((r,m1,m2,tp)):
            z=py+up+(jz if i>1 else 0)+(-46 if i==0 and row else 0);xx=X(378+(px-378)*sc+(jx if i else jx*.5))
            if row==0: g=onskull(X(r[0]),Z(r[1]-6),1.04);yy=g+(0,-.006,.010,.030)[i]
            else: yy=y0+.011*i
            q.append((xx,yy,Z(z-(6 if row==0 and i==0 else 0))))
        lock(*q,w*(1.0 if row<2 else 1.08),.42)
# the sides: short, combed back and down past the ear, tips breaking the outline
for s in(-1,1):
    for i,(a,e0,e1) in enumerate(((-.34,34,76),(-.14,38,82),(.08,44,82),(.34,48,98),(.55,48,106),(-.36,58,92),(.36,70,106),(.42,78,114))):
        def at(e,k,da=0): a2=a+da;return skull((s*math.sin(math.radians(e))*math.cos(a2),math.sin(math.radians(e))*math.sin(a2),math.cos(math.radians(e))),k)
        lock(at(e0,1.07),at(e0+(e1-e0)*.35,1.12,.06),at(e0+(e1-e0)*.75,1.13,.14),at(e1,1.135+.02*(i%3),.2),.0165,.3,7)
for ring,(e0,e1,n) in enumerate(((22,68,7),(50,92,8),(78,124,8))): # the back, three rows falling to the nape
    for i in range(n):
        a=math.pi*(.10+.80*(i+.5+rng.uniform(-.2,.2))/n);sw=.10
        def at(e,k,da=0): return skull((math.sin(math.radians(e))*math.cos(a-da),math.sin(math.radians(e))*math.sin(a-da),math.cos(math.radians(e))),k)
        lock(at(e0,1.07),at(e0+(e1-e0)*.35,1.13,sw*.3),at(e0+(e1-e0)*.75,1.12,sw*.7),at(e1+rng.uniform(-4,4),1.09,sw),.023,.32,7)
parts['hair']=b
# ---- the picture
def atlas(repo,out):
    n=lambda s,sm:np.array(Image.fromarray((np.random.default_rng(s).random((A//sm+2,A//sm+2))*255).astype(np.uint8)).resize((A,A),3),float)/255-.5
    im=np.zeros((A,A,3));yy,xx=np.mgrid[0:A,0:A].astype(float)
    y=np.array([246,176,26.]);px=128+(xx-12)/616*500;py=215+(yy-10)/760*605
    ph=np.asarray(Image.open(repo+'/art-library/references/cutouts/toko-mask-v01.jpg').convert('L').crop((480,232,640,332)),float);ph=ph-np.asarray(Image.fromarray(ph.astype(np.uint8)).filter(ImageFilter.GaussianBlur(9)),float) # the real felt's own fibres
    t=np.vstack([np.hstack([ph,ph[:,::-1]]),np.hstack([ph,ph[:,::-1]])[::-1]]);t=np.tile(t,(A//t.shape[0]+1,A//t.shape[1]+1))[:A,:A]
    w=np.vectorize(lambda v:W(min(815,max(228,v))))(np.linspace(215,820,200));wv=np.interp(py[:,0],np.linspace(215,820,200),w)[:,None]
    e=np.abs(px-378)/wv;sh=1-.20*np.clip((e-.72)/.28,0,1)**1.6-.10*np.clip((py-600)/200,0,1)-.05*(n(1,90))*2-.05*n(2,22)
    c=y*sh[...,None]+t[...,None]*1.1; warm=np.clip((e-.7)/.3,0,1)[...,None]*np.array([4,-10,-6]);c+=warm
    seam=np.exp(-((px-378-1.5*n(3,60)*4)/1.5)**2)*.42*(.6+.8*(n(4,30)+.5));side=np.exp(-((e-.955)/.010)**2)*.45;band=0*py
    st=(np.exp(-((e-.915)/.007)**2)*(np.sin(py*.55)>.1)*.28);c*=(1-np.clip(seam+side+band+st,0,.75))[...,None]*1+0
    im[:]=c
    # shade the felt under each piece, as the drawing does
    # hair: long strokes, dark to light, drawn not smooth
    h=np.zeros((780,364));hx=np.arange(364)
    r=np.random.default_rng(9);base=np.interp(hx,np.arange(0,372,7),r.uniform(-.5,.5,54)[:len(np.arange(0,372,7))]);
    for v in range(780): h[v]=np.interp(hx+3*math.sin(v/130),hx,base)
    d=Image.new('L',(364*2,780*2),0);dr=ImageDraw.Draw(d)
    for _ in range(150):
        x0=r.uniform(0,728);v0=r.uniform(-100,900);L=r.uniform(260,1200);dxx=r.uniform(-14,14);dr.line([(x0+dxx*q*q,v0+L*q) for q in np.linspace(0,1,14)],fill=int(r.uniform(90,230)),width=int(r.choice([1,2,2,3])))
    li=Image.new('L',(728,1560),0);dl=ImageDraw.Draw(li)
    for _ in range(120):
        x0=r.uniform(0,728);v0=r.uniform(100,1100);L=r.uniform(200,700);dxx=r.uniform(-14,14);dl.line([(x0+dxx*q*q,v0+L*q) for q in np.linspace(0,1,14)],fill=int(r.uniform(60,170)),width=int(r.choice([1,2,3])))
    d=np.asarray(d.resize((364,780),1),float)/255;li=np.asarray(li.resize((364,780),1),float)/255;v=np.linspace(0,1,780)[:,None]
    g=112+34*h+20*np.sin(np.clip(v*1.2,0,1)*math.pi)-26*(1-np.clip(v/.18,0,1));g=g*(1-.62*d)+58*li;im[0:780,660:1024]=np.clip(g,20,205)[...,None]*np.array([1,.995,.985])
    for k,col in dict(white=(243,240,232),black=(27,22,20),brow=(92,90,86),skin=(196,132,88),ear=(166,106,70),inner=(112,66,45)).items():
        x,yv=PAL[k];im[yv:yv+80,x:x+80]=np.array(col)+t[yv:yv+80,x:x+80,None]*(.9 if k in('white','brow') else 0)
    g=np.array([[np.interp(q,[400,420,500,520],[c0,c1,c1,c2]) for c0,c1,c2 in((196,170,118),(132,110,70),(88,73,48))] for q in range(320,600)]);im[796:884,316:600]=np.vstack([g[:4],g])[None]  # one ramp, so nothing between the patches shows
    for q in range(14): # the brow's felt has a grain
        x,yv=PAL['brow'];im[yv:yv+80,x+int(q*5.8)]*=.93
    Image.fromarray(np.clip(im,0,255).astype(np.uint8)).save(out)
def make():
    os=[]
    for k,b in parts.items():
        me=bpy.data.meshes.new('h_'+k);me.from_pydata(b.v,[],b.f);u=me.uv_layers.new(name='uv');u.data.foreach_set('uv',[c for f in b.uv for p in f for c in p]);o=bpy.data.objects.new('h_'+k,me);bpy.context.collection.objects.link(o)
        bm=bmesh.new();bm.from_mesh(me);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.00004);bmesh.ops.dissolve_degenerate(bm,edges=bm.edges,dist=.00002);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free();me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));os.append(o)
    return os
