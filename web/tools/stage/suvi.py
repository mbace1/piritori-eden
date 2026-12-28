# Suvilahti, October 2003: the old gasworks, still a yard of the energy company, between the closed harbour and the power station. Two gas holders: one a round house of
# brick, one a bell inside a tall ring of steel; the pale hall of the first power plant (1909); far behind, the chimney of Hanasaari. The place, the two holders, brick and
# steel, and the plant are fact; their sizes are a careful guess (no photograph was at hand). x east, y north; NIGHT=1 for the night.
from piri import *
from haka import Haka
from jade import van
import piri
NIGHT=piri.NIGHT
class Suvi(Haka):
    def floor(s):
        Piri.ground(s)
        for o in[o for o in bpy.data.objects if o.name.split('.')[0] in('ground','leaves')]:bpy.data.objects.remove(o)
        b=Build('ground');f=lambda x0,x1,y0,y1,z,m:b.quad((x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z),m);M=s.M
        f(-200,200,-90,44,.10,M['gasph']);f(-9.5,9.5,-90,44,.121,M['gsett']);f(-300,300,44,700,.09,M['gasph'])
        ra=s.m('rail',0x7a5a48,.6,.5,dirt=.4,scale=.8);gap=s.m('gap',0x141414,.8)       # the siding: nobody has moved a wagon here for years
        cv=lambda y:-3.0+max(0,y-16)**2*.006
        for q in(-.76,.76):
            for e,w,m,z in((0,.035,ra,.138),(.07,.035,gap,.1235)):b.grid([[(cv(y)+q+e-w,y,z),(cv(y)+q+e+w,y,z)] for y in np.linspace(-20,60,60)],m)
        b.turned([(.34,.0),(.34,.006),(0,.006)],(2.6,7.4,.122),s.m('drain',0x26282a,.5,.5),24);b.obj()
        q=Build('leaves');r=s.r;gr=[s.m('leafweed%d'%i,c,.9) for i,c in enumerate((0x6f6a3a,0x8a7a44,0x5a5f34))]
        for i in range(900):            # yellow grass between the setts, along the rails and at the edges
            k=r.random();y=r.uniform(2.,44);x=cv(y)+r.choice((-.76,.76))+r.gauss(0,.12) if k<.45 else r.choice((-9.5,9.5))+r.gauss(0,.4) if k<.8 else r.uniform(-9,9);h=r.uniform(.05,.26)*(1. if k<.8 else .5)
            for j in range(4):a=r.uniform(0,6.28);d=r.uniform(.01,.07);q.poly([(x+.008*math.sin(a),y-.008*math.cos(a),.12),(x-.008*math.sin(a),y+.008*math.cos(a),.12),(x+d*math.cos(a),y+d*math.sin(a),.12+h)],[(0,1,2)],gr[i%3])
        q.obj()
    # ── the holder of brick: twenty flat sides, a tall blind window in each, piers between, a low iron roof with a lantern
    def brickholder(s,X,Y):
        N,Rr,H=20,17.5,19.5;w=2*Rr*math.tan(math.pi/N);br=s.brick('gbrk',0xa4553f,0x8b4634,0x94867a);b2=s.brick('gbrk2',0x87432f,0x733a2b,0x857769);st=s.m('hstone',0x9d9890,.8,dirt=.45,scale=.4);ir=s.m('giron',0x3f4a48,.55,.2,dirt=.4);b=None
        for i in range(N):
            a=i*2*math.pi/N;b=Build('brickholder');b.M=Matrix.Translation((X,Y,.1))@Matrix.Rotation(a,4,'Z')@Matrix.Translation((-w/2,-Rr,0));c=w/2
            hs=[(c-1.05,c+1.05,3.6,12.4+1.05,'open'),(c-.9,c+.9,15.6,17.0,'open')];s.wall(b,w,H,hs,lambda x,z:st if z<1.2 else br,.35,zcut=(1.2,));s.arch(b,c,2.1,3.6,12.4,.35,br,b2,s.pane() if i%2 else b2,4,rw=.30)
            b.quad((c-.9,.35,15.6),(c+.9,.35,15.6),(c+.9,.35,17.),(c-.9,.35,17.),s.pane());b.box(c-.03,c+.03,.27,.34,15.6,17.,s.m('hbar',0xb9c0bb,.5))
            b.box(-.55,.55,-.30,.1,0,H-1.2,b2);b.box(-.65,.65,-.42,.1,0,1.3,st);b.box(-.7,.7,-.42,.1,H-1.6,H-1.2,st);b.box(-.1,w+.1,-.36,.1,H-1.2,H-.7,b2);b.box(-.15,w+.15,-.55,.3,H-.7,H-.3,st);b.box(-.18,w+.18,-.62,.3,H-.3,H,ir);b.box(0,w,-.14,.0,14.5,14.85,b2);b.obj()
        b=Build('ghroof');b.turned([(Rr+.6,H),(Rr-2,H+1.3),(Rr*.6,H+4.0),(3.0,H+5.7)],(X,Y,.1),ir,40);b.turned([(2.6,H+5.4),(2.6,H+7.6),(3.1,H+7.65),(3.1,H+7.9),(.3,H+9.4),(.12,H+11.4),(0,H+11.5)],(X,Y,.1),ir,24)
        for i in range(20):a=(i+.5)*2*math.pi/20;b.pipe([(X+q*math.cos(a),Y+q*math.sin(a),z+.12) for q,z in((Rr+.4,H+.12),(Rr-2,H+1.4),(Rr*.6,H+4.1),(3.,H+5.8))],.07,ir,4)
        b.obj()
    # ── the holder of steel: a riveted tank, the bell half sunk in it, sixteen lattice posts and three rings that once led it up
    def steelholder(s,X,Y):
        N,Rr,H=16,18.,33.;st=s.m('gsteel',0x5f7a78,.5,.35,dirt=.55,scale=.35);tk=s.m('gtank',0x55696a,.55,.3,dirt=.6,scale=.25);rs=s.m('grust',0x7a4a34,.85,dirt=.5);b=Build('steelholder')
        P=lambda a,q,z:(X+q*math.cos(a),Y+q*math.sin(a),z)
        b.turned([(16.4,.1),(16.4,9.6),(16.9,9.65),(16.9,9.9),(15.6,9.95),(15.6,10.1)],(X,Y,0),tk,64);b.turned([(15.4,9.),(15.4,15.2),(15.0,15.6),(9.,17.1),(0,17.8)],(X,Y,0),s.m('gbell',0x6a7f7c,.5,.3,dirt=.6,scale=.3),64)
        for z in(1.9,3.8,5.7,7.6):b.turned([(16.41,z-.05),(16.5,z-.05),(16.5,z+.05),(16.41,z+.05)],(X,Y,0),rs,64)
        for z in(11.2,13.2):b.turned([(15.41,z-.05),(15.5,z-.05),(15.5,z+.05),(15.41,z+.05)],(X,Y,0),rs,64)
        for i in range(48):a=i*math.pi/24;b.pipe([P(a,16.45,.1),P(a,16.45,9.6)],.05,tk,4)
        A=[i*2*math.pi/N+.07 for i in range(N)];T=(10.,17.7,25.3,H)
        for a in A:
            t=(-math.sin(a),math.cos(a));c=[lambda z,u,v,a=a,t=t:(X+(Rr+v)*math.cos(a)+t[0]*u,Y+(Rr+v)*math.sin(a)+t[1]*u,z)][0]
            for u in(-.42,.42):b.pipe([c(.1,u,0),c(H,u*.7,0)],.085,st,5)
            b.pipe([c(.1,0,.75),c(H,0,.45)],.085,st,5);n=22
            for k in range(n):z0,z1=.1+(H-.1)*k/n,.1+(H-.1)*(k+1)/n;sg=1 if k%2 else -1;b.pipe([c(z0,.42*sg,0),c(z1,-.42*sg,0)],.034,st,4);b.pipe([c(z0,.42*sg,0),c(z1,0,.7)],.028,st,4)
            b.turned([(0,0),(.32,.05),(.32,.3),(0,.7)],P(a,Rr+.2,H),st,8)
        for z in T[1:]:
            for dz in(0,.9):b.pipe([P(q,Rr+.15,z-dz) for q in np.linspace(0,2*math.pi,97)],.085,st,5)
            for i in range(96):q,e=i*math.pi/48,(i+1)*math.pi/48;b.pipe([P(q,Rr+.15,z-(.9 if i%2 else 0)),P(e,Rr+.15,z-(0 if i%2 else .9))],.032,st,4)
        for i,a in enumerate(A):       # the thin crossed ties of every field
            e=A[(i+1)%N]
            for z0,z1 in zip(T,T[1:]):b.pipe([P(a,Rr+.1,z0),P(e,Rr+.1,z1-.9)],.03,st,4);b.pipe([P(e,Rr+.1,z0),P(a,Rr+.1,z1-.9)],.03,st,4)
        # the walk round the tank, its rail, and the stair that winds up to it
        for z in(10.5,11.0):b.pipe([P(q,16.85,z) for q in np.linspace(0,2*math.pi,97)],.03,st,4)
        for i in range(64):q=i*math.pi/32;b.pipe([P(q,16.85,9.9),P(q,16.85,11.)],.025,st,4)
        n=46;a0,a1=-2.35,-1.62
        for i in range(n):q=a0+(a1-a0)*i/n;e=a0+(a1-a0)*(i+1)/n;z=.3+9.4*i/n;b.poly([P(q,16.5,z),P(q,17.4,z),P(e,17.4,z),P(e,16.5,z)],[(0,1,2,3),(3,2,1,0)],st)
        for q0 in(0,1.):b.pipe([P(a0+(a1-a0)*t,17.4,.3+9.4*t+q0) for t in np.linspace(0,1,24)],.035,st,5)
        for i in range(0,n+1,4):q=a0+(a1-a0)*i/n;b.pipe([P(q,17.4,.3+9.4*i/n),P(q,17.4,1.3+9.4*i/n)],.025,st,4)
        b.obj()
        if NIGHT:
            light('AREA',(X+3,Y-34,3.),(1.,.66,.36),2600,4.,(X,Y,14.));light('AREA',(X+30,Y-46,3.),(1.,.62,.32),1500,3.,(X+37,Y-11,12.))
            c=Build('redlights');m=s.lit('redlamp',0xff3a24,14.)
            for a in A[::4]:p=P(a,Rr+.2,H+.8);c.turned([(0,-.22),(.24,0),(0,.26)],p,m,10)
            c.obj()
    # ── the first power plant: pale plaster on concrete, a row of great arches, a taller block at its end
    def plant(s,X,Y,T0):
        pl=s.m('plaster',0xc3b9a2,.85,dirt=.5,scale=.25);dk=s.m('plaster2',0xa89d87,.85,dirt=.5,scale=.25);cu=s.m('giron',0x3f4a48,.55,.2,dirt=.4);s.m('hstone',0x9d9890,.8,dirt=.45,scale=.4);b=s.at('plant',X,Y,T0);W,H=58.,16.;C=[5.6+i*7.8 for i in range(7)];aw=5.0;sp=8.6
        s.wall(b,W,H,[(c-aw/2,c+aw/2,2.2,sp+aw/2,'open') for c in C],lambda x,z:dk if z<1.4 else pl,.5,zcut=(1.4,))
        for i,c in enumerate(C):s.arch(b,c,aw,2.2,sp,.5,pl,dk,s.lit('in_plant',0xd9b878,.30 if NIGHT else .22) if i in(1,2,5) else s.pane(),7,rw=.40)
        for i in range(8):x=1.7+i*7.8;b.box(x-.55,x+.55,-.32,0,0,H-.9,pl);b.box(x-.65,x+.65,-.42,.0,H-1.7,H-.9,dk)
        b.box(-.2,W+.2,-.6,.2,H-.9,H-.3,dk);b.box(-.25,W+.25,-.7,.4,H-.3,H+.1,cu);s.side(b,W,H,pl,depth=24);b.poly([(0,0,H),(W,0,H),(W,12,H+4.5),(0,12,H+4.5),(0,24,H),(W,24,H)],[(0,1,2,3),(3,2,5,4)],cu)
        b.box(8,50,9.5,14.5,H+3.6,H+6.2,dk);[b.box(9+i*2,10.5+i*2,9.45,9.5,H+4.2,H+5.8,s.pane()) for i in range(20)];b.obj()
        q=Build('gable');q.M=b.M@Matrix.Translation((W,-1.2,0));s.wall(q,15,22,[(5.,10.,3.,14.5,'open')]+[(x,x+1.,16.4,19.6,'open') for x in(3.6,5.6,8.4,10.4)],lambda x,z:dk if z<1.4 else pl,.5,zcut=(1.4,));s.arch(q,7.5,5.,3.,12.,.5,pl,dk,s.pane(),7,rw=.45);[q.quad((x,.5,16.4),(x+1.,.5,16.4),(x+1.,.5,19.6),(x,.5,19.6),s.pane()) for x in(3.6,5.6,8.4,10.4)]
        s.side(q,15,22,pl,depth=26);q.box(-.3,15.3,-.6,.3,21.6,22.2,cu);q.quad((0,0,22.1),(15,0,22.1),(15,26,22.1),(0,26,22.1),cu);q.obj()
    def far(s):
        # the station at Hanasaari: a dark box, its chimney, the heap of coal and the belt up to the boilers
        b=Build('hanasaari');bx=s.m('hbox',0x6a5a52,.8,dirt=.3,scale=.05);co=s.m('chimney',0xa8a49c,.85,dirt=.35,scale=.06);dk=s.m('hbox2',0x4c4642,.8,dirt=.3,scale=.05);X,Y=29.,430.
        b.box(X+20,X+110,Y,Y+50,0,46,bx);b.box(X+34,X+84,Y+4,Y+44,46,66,dk);b.box(X+110,X+170,Y,Y+44,0,24,bx);b.turned([(6.4,0),(4.6,148),(4.9,148.2),(4.9,150),(3.8,150)],(X,Y+20,0),co,28)
        for z in(142,146):b.turned([(4.7,z),(4.98,z),(4.98,z+1.6),(4.7,z+1.6)],(X,Y+20,0),s.m('band',0x9a4032,.8),28)
        for i in range(9):
            for j in range(3):(i*3+j)%4==0 and b.quad((X+26+i*9,Y-.2,12+j*10),(X+29+i*9,Y-.2,12+j*10),(X+29+i*9,Y-.2,14+j*10),(X+26+i*9,Y-.2,14+j*10),s.lit('in_station',0xf0d9a0,.9))
        b.poly([(X-90,Y-60,1),(X-86,Y-60,1),(X+30,Y+2,42),(X+30,Y+2,38)],[(0,1,2,3),(3,2,1,0)],dk);b.obj()
        k=Build('coal');k.turned([(60,0),(44,10),(18,19),(0,22)],(-70,370,0),s.m('coal',0x1f2022,.95),26);k.turned([(50,0),(30,11),(0,17)],(-130,360,0),s.m('coal',0x1f2022,.95),26);k.obj()
        if NIGHT:
            c=Build('redlights2');m=s.lit('redlamp',0xff3a24,14.)
            for z in(75,150):
                for a in(-1.2,-1.9):c.turned([(0,-1.1),(1.1,0),(0,1.1)],(X+5.6*math.cos(a),Y+20+6.6*math.sin(a),z),m,10)
            c.obj()
        P=s.plainhouse;P(-190,-130,180-0,60,6,0xa3a59a,0x4b4a48,fh=3.2,name='z0');P(-40,-130,180,70,6,0xb7a98b,0x4b4a48,fh=3.2,name='z1');P(60,-130,180,70,6,0xb97a55,0x4b4a48,fh=3.2,name='z2')
    def drum(s,x,y,turn,r=1.05,w=.9,cable=True,lie=False):       # a wooden drum for ground cable
        b=Build('drum');M=Matrix.Translation((x,y,.12))@Matrix.Rotation(R(turn),4,'Z');wd=s.m('drumwood',0x9a7a50,.85,dirt=.5,scale=.8);w2=s.m('drumwood2',0x7a5e3c,.85,dirt=.5,scale=.8);b.M=M@(Matrix.Translation((0,0,w/2)) if lie else Matrix.Translation((0,0,r))@Matrix.Rotation(R(90),4,'X'))
        for sg in(-1,1):b.turned([(0,sg*w/2),(r,sg*w/2),(r,sg*(w/2-.08)),(0,sg*(w/2-.08))][::1 if sg<0 else -1],(0,0,0),wd,28);[b.box(-r*.95,r*.95,-.05+q*r*.4,.0+q*r*.4,min(sg*(w/2+.001),sg*(w/2+.012)),max(sg*(w/2+.001),sg*(w/2+.012)),w2) for q in(-2,-1,0,1,2) if abs(q)<2 or 1] if 0 else None
        for sg in(-1,1):
            for q in(-.6,-.2,.2,.6):l=math.sqrt(1-q*q)*r*.98;b.box(-l,l,q*r-.012,q*r+.012,min(sg*w/2,sg*(w/2+.006)),max(sg*w/2,sg*(w/2+.006)),s.m('drumgap',0x3a2c1c,.9))
            b.turned([(0,sg*(w/2+.02)),(.10,sg*(w/2+.02)),(.10,sg*w/2)],(0,0,0),s.m('grust',0x7a4a34,.85,dirt=.5),14)
        c=s.m('cable',0x1c1d20,.45);R0=r*.76 if cable else r*.42;n=int((w-.16)/.075)
        if cable:[b.grid([[(R0+.0375*math.sin(e),0,0) for e in(0,)]]*2,c) if 0 else b.turned([(R0-.04,-w/2+.08+i*.075),(R0+.012,-w/2+.10+i*.075),(R0+.012,-w/2+.135+i*.075),(R0-.04,-w/2+.155+i*.075)],(0,0,0),c,28) for i in range(n)]
        else:b.turned([(R0,-w/2+.08),(R0,w/2-.08)],(0,0,0),w2,24)
        b.obj()
    def yard_(s):
        s.drum(-5.9,12.6,28,1.15,1.0);s.drum(-7.6,14.6,-14,1.15,1.0,False);s.drum(-4.6,15.6,70,.85,.8);s.drum(-8.9,11.2,0,.95,.8,True,True)
        # a wooden post with an enamel lamp, its wire, and a stack of pipes
        b=Build('post');wd=s.m('postwood',0x5a4a3a,.9,dirt=.5,scale=.6);dk=s.m('column',0x2c3236,.6);en=s.m('enamel',0x3f5e50,.4,dirt=.3);G=s.lit('bulb',0xffb45e,14. if NIGHT else .6)
        for x,y,t in((5.4,17.,-1),(-10.8,31.,1),(10.6,43.,-1)):
            b.turned([(.13,0),(.10,8.2),(0,8.25)],(x,y,.12),wd,10);b.pipe([(x,y,7.6),(x+t*.5,y-.1,7.95),(x+t*1.2,y-.2,7.8)],.03,dk,6);b.turned([(0,.12),(.08,.10),(.10,.0),(.33,-.13),(.34,-.17),(0,-.08)],(x+t*1.2,y-.2,7.7),en,18);b.turned([(.12,-.10),(.10,-.22),(0,-.26)],(x+t*1.2,y-.2,7.7),G,12)
            if NIGHT:light('POINT',(x+t*1.2,y-.3,7.2),(1.,.60,.27),620,.15)
        w=s.m('wire',0x17181a,.6);line=lambda p,q,sag:b.pipe([tuple(p[i]+(q[i]-p[i])*t-(sag*4*t*(1-t) if i==2 else 0) for i in range(3)) for t in np.linspace(0,1,18)],.014,w,4)
        line((5.4,17,8.1),(-10.8,31,8.1),.5);line((5.4,17,8.1),(9,-20,8.4),.8);line((-10.8,31,8.1),(10.6,43,8.1),.5)
        pi=s.m('pipes',0x3f4448,.55,.3,dirt=.4)
        for j,k in((0,4),(1,3),(2,2)):
            for i in range(k):z=.12+.17+j*.29;u=6.9+i*.34+j*.17;b.pipe([(u,9.6,z),(u+.5,14.6,z)],.165,pi,14);b.turned([(.15,0),(.0,.0)],(u,9.59,z),s.m('gap',0x141414,.8),14,'y')
        b.obj()
        # the fence of the inner yard, a gate that stands open, a notice nobody reads
        f=Build('fence2');gm=s.m('alu',0x9aa09f,.4,.6,dirt=.4);y=40.
        for a,e in((-60,-5.2),(5.6,60)):
            n=int((e-a)/3);[f.pipe([(a+(e-a)*i/n,y,.1),(a+(e-a)*i/n,y,2.5)],.035,gm,6) for i in range(n+1)]
            for z in(.2,1.3,2.45):f.pipe([(a,y,z),(e,y,z)],.018,gm,5)
            for z in np.arange(.4,2.4,.28):f.pipe([(a,y,z),(e,y,z)],.005,w,4)
            for z in(2.6,2.72):f.pipe([(a,y-.1,z),(e,y-.1,z)],.007,w,4)
        for x,t in((-5.2,-1.),(5.6,1.)):
            f.pipe([(x,y,.1),(x,y,2.8)],.07,gm,8);p=lambda u,z:(x+t*u*.34,y-u*.94,z);[f.pipe([p(0,z),p(4.6,z)],.03,gm,6) for z in(.3,1.35,2.4)];f.pipe([p(4.6,.3),p(4.6,2.4)],.03,gm,6);[f.pipe([p(u,.3),p(u,2.4)],.008,gm,4) for u in np.arange(.25,4.6,.25)]
        f.obj()
        def d(q,k,im):A,B=im.size;q.rectangle((0,0,A,B),fill=(236,190,46));q.rectangle((A*.03,B*.05,A*.97,B*.95),outline=(28,28,28),width=int(B*.03));q.text((A/2,B*.33),'KAASULAITOS',font=F('BarlowCondensed-Bold',B*.30),fill=(28,28,28),anchor='mm');q.text((A/2,B*.70),'Pääsy kielletty',font=F('BarlowCondensed-SemiBold',B*.24),fill=(28,28,28),anchor='mm')
        g=Build('notice');g.quad((6.4,y-.06,1.2),(8.2,y-.06,1.2),(8.2,y-.06,2.1),(6.4,y-.06,2.1),s.picm('k_no',sign_tex('k_no',1.8,.9,d,420),.10 if NIGHT else .4));g.obj()
        s.car(-14.,23.,64,0x31465c,1);van(s,12.5,35.,250,0xb9a13a)
        # two old wagons' worth of nothing: a shed of corrugated iron against the brick holder
        h=Build('shed');co=s.m('corr',0x6f7f86,.4,.4,dirt=.6,scale=.4);h.box(17,29,44,49,.1,3.6,co);[h.box(17+i*.3,17.12+i*.3,43.95,44.,.1,3.6,s.m('corrd',0x55636a,.5,.3,dirt=.6)) for i in range(40)];h.box(16.8,29.2,43.7,49.2,3.6,3.8,s.m('grust',0x7a4a34,.85,dirt=.5));h.obj()
    def build(s,trees=True):
        s.lights=[(-63.,y,8.4) for y in(-60,-20)];s.floor();s.steelholder(-14.,86.);s.brickholder(24.,75.);s.plant(-92.,66.,38);s.far();s.yard_();Piri.sky(s)
        for o in list(bpy.data.objects):
            if o.name.startswith('parklamp') or(o.type=='LIGHT' and(abs(o.location.z-5.2)<1e-3 or(abs(o.location.x-18)<1e-3 and abs(o.location.y-23)<1e-3))):bpy.data.objects.remove(o)
        for i,(x,y) in enumerate(((15.,45.),(-19,47),(33,52),(-29,49))):s.tree(x,y,600+i,5.6+i*.5,.5)
        for x,y,z,t,k in((-1.4,9.,.12,40,1.2),(1.0,11.2,.12,200,1.2)):s.gull(x,y,z,t,k)
        if not NIGHT:
            for x,y,z,t in((-4,40,19.,30),(6.,60,34.,200)):s.gull(x,y,z,t,1.4,True)
