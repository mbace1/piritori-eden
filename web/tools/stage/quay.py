# The container quay of Sörnäinen, a dry cold night in October 2003 (the port left for Vuosaari in 2008).  An educated guess built from what is known to have stood here: one gantry crane on rails,
# a small feeder ship, stacks along the quay, light masts in rows, over the water the Hanasaari power station with its tall chimney, and behind one's back Kallio on its hill with the church.
# Ship, lines and boxes carry invented names.  y runs along the quay away from the camera, the water is on the left (x < -4).  OFF=1 renders the same place with the masts put out.
from piri import *
from yard import Yard
OFF=bool(os.environ.get('OFF'))
ROWS=(9.,24.,39.,54.,69.,84.)
class Quay(Yard):
    def ribbed(s,b,x0,x1,y0,y1,z0,z1,m,fr,step=.42,deep=.045):   # a container: posts, rails and pressed steel
        t=.13
        for x in(x0,x1-t):
            for y in(y0,y1-t):b.box(x,x+t,y,y+t,z0,z1,fr)
        for z in(z0,z1-t):b.box(x0,x1,y0,y0+t,z,z+t,fr);b.box(x0,x1,y1-t,y1,z,z+t,fr);b.box(x0,x0+t,y0,y1,z,z+t,fr);b.box(x1-t,x1,y0,y1,z,z+t,fr)
        b.quad((x0,y0,z1-.02),(x1,y0,z1-.02),(x1,y1,z1-.02),(x0,y1,z1-.02),m);b.quad((x0,y0,z0+.02),(x1,y0,z0+.02),(x1,y1,z0+.02),(x0,y1,z0+.02),fr)
        def run(L,put):
            n=max(2,int(L/step));w=L/n
            for i in range(n):
                a=i*w;P=[(a,0),(a+w*.32,0),(a+w*.5,deep),(a+w*.82,deep),(a+w,0)]
                for (u0,d0),(u1,d1) in zip(P,P[1:]):b.quad(put(u0,d0,z0+t),put(u1,d1,z0+t),put(u1,d1,z1-t),put(u0,d0,z1-t),m)
        run(x1-x0-2*t,lambda u,d,z:(x0+t+u,y0+.02+d,z));run(x1-x0-2*t,lambda u,d,z:(x0+t+u,y1-.02-d,z));run(y1-y0-2*t,lambda u,d,z:(x0+.02+d,y0+t+u,z));run(y1-y0-2*t,lambda u,d,z:(x1-.02-d,y0+t+u,z))
    def doors(s,b,x0,x1,y,z0,z1,m,fr):   # the end with the doors, toward the camera
        b.box(x0+.12,x1-.12,y-.02,y+.02,z0+.12,z1-.12,m);xm=(x0+x1)/2;b.box(xm-.02,xm+.02,y-.03,y,z0+.12,z1-.12,fr)
        for x in(xm-.75,xm-.28,xm+.28,xm+.75):b.pipe([(x,y-.06,z0+.14),(x,y-.06,z1-.14)],.022,s.m('rod',0x9aa0a0,.4,.6,dirt=.3),6);b.box(x-.02,x+.20,y-.09,y-.05,z0+1.05,z0+1.10,s.m('rod',0x9aa0a0))
        for z in(z0+.6,z1-.6):b.box(x0+.12,x1-.12,y-.035,y-.02,z,z+.05,fr)
    def name(s,n,w,h,text,ink,back,font='BarlowCondensed-Bold'):
        return s.picm(n,sign_tex(n,w,h,lambda q,k,im:(q.rectangle((0,0)+im.size,fill=back),q.text((im.width/2,im.height*.53),text,font=F(font,im.height*.92),fill=ink,anchor='mm')),260),0.,.6)
    def ground_(s):
        Piri.ground(s)
        for o in[o for o in bpy.data.objects if o.name.split('.')[0] in('ground','leaves')]:bpy.data.objects.remove(o)
        b=Build('ground');f=lambda x0,x1,y0,y1,z,m:b.quad((x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z),m);co=s.m('coping',0x8f8c84,.8,dirt=.5,scale=.2);ye=s.m('paint',0xb8922e,.7,dirt=.55,scale=.3)
        f(-3.2,60,-60,150,.10,s.M['gasph']);b.box(-4.0,-3.2,-60,150,-2.6,.16,co);f(-2.9,-2.72,-60,150,.106,ye);f(6.6,6.75,-60,150,.106,ye)
        for y in np.arange(-58,150,4.):b.box(-4.0,-3.2,y,y+.03,.10,.166,s.m('gap',0x141414))
        rl=s.m('rail',0x9a9c98,.25,.9,dirt=.3)
        for x in(-1.7,5.7):f(x-.16,x+.16,-60,150,.107,s.m('gap',0x141414));b.box(x-.04,x+.04,-60,150,.10,.125,rl)
        w=s.m('gflag',0x0b1620,.06,0.,dirt=.1,spec=.6) if 0 else s.M['gslab2'] if 'gslab2' in s.M else s.m('water',0x0c1822,.08,0.,dirt=.1,spec=.7)
        wm=Mat('water');nz=wm.n('ShaderNodeTexNoise',Vector=wm.scaled(wm.pos(),.55),Scale=2.2,Detail=2.).outputs[0];bp=wm.n('ShaderNodeBump',Height=nz,Strength=.42,Distance=.5).outputs[0];s.M['water']=wm.end(wm.bsdf(Base_Color=lin(0x0c1a26),Roughness=.09,Normal=bp,Specular_IOR_Level=.8))
        f(-400,-4.0,-200,700,-1.6,s.M['water']);f(-400,400,150,700,-1.6,s.M['water']);b.obj()
        q=Build('bollards');ir=s.m('c_iron',0x2c3032,.5,.5,dirt=.4)
        for y in(3.6,17,31,45,59):q.turned([(0,.0),(.24,.0),(.20,.10),(.17,.34),(.25,.44),(.25,.54),(.12,.60),(0,.60)],(-3.55,y,.16),ir,18)
        # two lines from her bow, each through an iron ring in the rail strake and on over the deck
        for y0,y1 in((3.6,14.5),(17,12.2)):
            t=(y1-8)/16;hx=-10.9+6.2*math.sin(t*math.pi/2)**.72+.07;hz=4.9+1.6*max(0,1-(y1-8)/14)**1.5-.02;ro=s.m('rope',0xa8977a,.9)
            q.pipe([(-3.55+(hx+3.55)*t_,y0+(y1-y0)*t_,.55+(hz-.55)*t_-.5*math.sin(math.pi*t_)) for t_ in np.linspace(0,1,14)]+[(hx-.5,y1+.1,hz+.06)],.035,ro,7)
            q.pipe([(hx,y1+.24*math.cos(a),hz+.24*math.sin(a)) for a in np.linspace(0,2*math.pi,17)],.07,ir,8)
            for k in(0,.09,.18):q.turned([(.20,k),(.235,k+.045),(.20,k+.09)],(-3.55,y0,.42),ro,14)
        for y in range(-10,90,6):q.turned([(.34,-.16),(.46,-.16),(.52,0),(.46,.16),(.34,.16),(.28,0),(.34,-.16)],(-4.2,y,-.7),s.m('tyre',0x15161a,.85),14,'x')
        q.obj()
    def ship(s):
        b=Build('ship');hu=s.m('hull',0x23364a,.5,.1,dirt=.5,scale=.14);rd=s.m('hullred',0x7a2f28,.6,dirt=.5,scale=.14);wh=s.m('shipwhite',0xcfccc0,.6,dirt=.4,scale=.2);dk=s.m('column',0x2c3236)
        def half(y):   # how wide the ship is, from her middle; bow toward the camera
            t=(y-8)/16;return 6.2*(1 if t>=1 else max(0.,math.sin(max(0,t)*math.pi/2))**.72)
        ys=[8,8.4,9.2,10.5,12,14,16.5,19.5,24]+list(range(30,98,8));cx=-10.9
        for y0,y1 in zip(ys,ys[1:]):
            for sg in(1,-1):
                f=lambda y:4.9+1.6*max(0,1-(y-8)/14)**1.5;g=lambda y:half(y)*(.62 if y<9.5 else .78+.22*min(1,(y-9.5)/12));A,B=half(y0),half(y1);a,b_=g(y0),g(y1);X=lambda h:cx+sg*h
                b.quad((X(a),y0+.9*(1-min(1,(y0-8)/8)),-1.7),(X(b_),y1+.9*(1-min(1,(y1-8)/8)),-1.7),(X(b_*.4+B*.6 if 0 else b_),y1,.1),(X(a),y0,.1),rd);b.quad((X(a),y0,.1),(X(b_),y1,.1),(X(B),y1,f(y1)),(X(A),y0,f(y0)),hu)
                b.quad((X(A)+sg*.05,y0,f(y0)-.16),(X(B)+sg*.05,y1,f(y1)-.16),(X(B)+sg*.05,y1,f(y1)),(X(A)+sg*.05,y0,f(y0)),wh)
                for h in(.45,.9):b.pipe([(X(A),y0,f(y0)+h),(X(B),y1,f(y1)+h)],.022,wh,5)
                b.pipe([(X(A),y0,f(y0)),(X(A),y0,f(y0)+.9)],.022,wh,5)
            b.quad((cx-half(y0),y0,4.6),(cx+half(y0),y0,4.6),(cx+half(y1),y1,4.6),(cx-half(y1),y1,4.6),s.m('deck',0x5a4034,.8,dirt=.4))
        b.quad((cx+6.24,27,2.2),(cx+6.24,41,2.2),(cx+6.24,41,3.7),(cx+6.24,27,3.7),s.name('q_name',14,1.5,'M/S AAVA','#d8d4c4',(35,54,74)))
        b.pipe([(cx,9,6.3),(cx,9,12.5)],.09,wh,8);b.pipe([(cx,9,12),(cx,24,5.5)],.02,dk,5)
        # boxes on deck, then the house of the ship with its lit windows, the bridge on top, a funnel
        r=random.Random(4);col=[s.m('box%d'%i,c,.6,.1,dirt=.45,scale=.2) for i,c in enumerate((0x8c4a30,0x2f5a62,0x5a6a4a,0x9a7a3a,0x6e2f34,0x4a5a72))]
        s.col=col;s.fr=[s.m('boxf%d'%i,c,.6,.1,dirt=.4) for i,c in enumerate((0x5e3222,0x1f3e44,0x3c4832,0x6a5428,0x4a2024,0x32404f))]
        for j,y in enumerate((20.5,33.2,45.9,58.6)):
            for i in range(5):
                for k in range((2,3,1,2)[j]-(1 if i==4 and j<2 else 0)):
                    n=r.randrange(6);s.ribbed(b,cx-6.1+i*2.46,cx-6.1+i*2.46+2.42,y,y+12.2,4.7+k*2.6,4.7+k*2.6+2.58,col[n],s.fr[n],step=.9)
        b.box(cx-6,cx+6,74,86,4.6,17.5,wh);b.box(cx-6.8,cx+6.8,73.5,80,17.5,20.4,wh);b.quad((cx-6.6,73.45,18.4),(cx+6.6,73.45,18.4),(cx+6.6,73.45,19.8),(cx-6.6,73.45,19.8),s.lit('bridge',0x9ab890,.55))
        for k in range(4):
            for i in range(6):
                if r.random()<.62:b.quad((cx-5.1+i*1.9,73.96,6.2+k*2.9),(cx-4.2+i*1.9,73.96,6.2+k*2.9),(cx-4.2+i*1.9,73.96,7.2+k*2.9),(cx-5.1+i*1.9,73.96,7.2+k*2.9),s.lit('cabin',0xf0c478,1.5))
        for y in(76,79,82):
            for k in range(4):b.quad((cx+6.03,y,6.2+k*2.9),(cx+6.03,y+1,6.2+k*2.9),(cx+6.03,y+1,7.2+k*2.9),(cx+6.03,y,7.2+k*2.9),s.lit('cabin',0xf0c478,1.5))
        b.box(cx-1.6,cx+1.6,82,86,17.5,24,s.m('funnel',0xa04a2c,.6,dirt=.4));b.pipe([(cx,77,20.4),(cx,77,29)],.12,wh,8);b.obj()
    def crane(s):
        b=Build('crane');c=s.m('crane',0x7f8f86,.55,.2,dirt=.5,scale=.12);d=s.m('crane2',0x5e6c66,.55,.2,dirt=.4);Y0,Y1=26.,36.;Z=26.
        for y in(Y0,Y1):
            for x in(-1.7,5.7):b.box(x-.45,x+.45,y-.45,y+.45,.9,Z,c);b.box(x-.6,x+.6,y-1.3,y+1.3,.35,1.0,d);[b.turned([(0,-.12),(.30,-.12),(.30,.12),(0,.12)],(x,y+q,.42),s.m('tyre',0x15161a),14,'x') for q in(-.9,-.3,.3,.9)]
            b.box(-1.7,5.7,y-.35,y+.35,13.2,14.1,c);b.box(-1.7,5.7,y-.4,y+.4,Z-1.2,Z,c);b.pipe([(-1.6,y,14),(5.6,y,Z-1.2)],.16,d,8)
        for x in(-1.7,5.7):b.box(x-.35,x+.35,Y0,Y1,6.5,7.3,c);b.box(x-.35,x+.35,Y0,Y1,Z-1.2,Z,c);b.pipe([(x,Y0+.4,7.3),(x,Y1-.4,13.2)],.13,d,8);b.pipe([(x,Y1-.4,14),(x,Y0+.4,Z-1.2)],.13,d,8)
        for y in(29.4,32.6):   # the boom over the ship, a lattice
            b.box(-24,14,y-.22,y+.22,Z,Z+.55,c);b.box(-24,14,y-.16,y+.16,Z+2.1,Z+2.4,c)
            for i in range(19):b.pipe([(-24+i*2,y,Z+.5),(-23+i*2,y,Z+2.2)],.07,d,5);b.pipe([(-23+i*2,y,Z+2.2),(-22+i*2,y,Z+.5)],.07,d,5)
        b.box(-1.2,.2,30,32,Z+2.4,Z+11,c);b.pipe([(-.5,31,Z+11),(-22,29.4,Z+2.4)],.09,d,6);b.pipe([(-.5,31,Z+11),(13,29.4,Z+2.4)],.09,d,6);b.box(8,13.5,29,33,Z+.5,Z+4,d)
        b.box(.9,3.5,29.3,32.7,Z-3.0,Z-.4,c);b.quad((.95,29.27,Z-2.5),(3.45,29.27,Z-2.5),(3.45,29.27,Z-1.1),(.95,29.27,Z-1.1),s.lit('cab',0xf0d08a,1.4))
        n=0.
        for i in range(24):b.box(4.7,5.2,Y0-.95-.0,Y0-.5,1.2+i*.5,1.24+i*.5,d)
        b.pipe([(4.7,Y0-.95,1),(4.7,Y0-.95,14)],.03,d,5);b.pipe([(5.2,Y0-.95,1),(5.2,Y0-.95,14)],.03,d,5)
        for x in(-1.7,5.7):b.turned([(0,.0),(.16,.0),(.16,.3),(0,.34)],(x,Y0,Z+.0),s.lit('redlamp',0xff3a22,5.),10)
        b.obj()
        # what it is all about: one box in the air, on four ropes
        h=Build('hanging');s.ribbed(h,-1.05+2.0,-1.05+2.0+2.44,24.9,37.1,8.2,10.8,s.col[0],s.fr[0],step=.62);s.doors(h,.95,3.39,24.88,8.2,10.8,s.col[0],s.fr[0]);h.box(1.2,3.1,26,36,11.2,11.5,s.m('spreader',0xb8922e,.6,dirt=.4))
        for x in(1.2,3.1):
            for y in(26.2,35.8):h.pipe([(x,y,11.4),(2.2+(x-2.2)*.6,31+(y-31)*.2,Z-.6)],.03,s.m('wire',0x17181a,.6),5);h.box(x-.08,x+.08,y-.1,y+.1,10.7,11.3,s.m('spreader',0xb8922e))
        h.obj()
        # the lorry under it, waiting with its lamps on
        t=Build('lorry');tk=s.m('truck',0x3e5a50,.5,.1,dirt=.4);ty=s.m('tyre',0x15161a);t.box(1.0,3.4,25.6,37.4,1.15,1.35,s.m('c_iron',0x2c3032));t.box(.98,3.42,38.2,40.6,.9,3.7,tk)
        for y in(26.8,28.1,29.4,36.4,39.6):
            for x in(1.15,3.25):t.turned([(0,-.16),(.50,-.16),(.50,.16),(0,.16)],(x,y,.62),ty,18,'x')
        for x in(1.12,3.0):t.quad((x,25.58,.98),(x+.28,25.58,.98),(x+.28,25.58,1.14),(x,25.58,1.14),s.lit('tail',0xff2c18,6.))
        t.box(1.0,3.4,25.5,25.58,.80,.96,s.m('c_iron',0x2c3032));t.obj()
    def stacks(s):
        b=Build('stacks');r=random.Random(9)
        for j,(x,y,k) in enumerate(((8.2,12.,2),(8.2,24.6,3),(8.2,37.2,3),(8.2,49.8,2),(8.2,62.4,3),(8.2,75,2),(10.8,12.,3),(10.8,24.6,3),(10.8,37.2,4),(10.8,49.8,3),(13.4,12,3),(13.4,24.6,4),(13.4,37.2,4))):
            for q in range(k):
                n=(j*2+q*3+(j//3))%6;d=r.uniform(-.05,.05);s.ribbed(b,x+d,x+d+2.44,y,y+12.2,.1+q*2.6,.1+q*2.6+2.58,s.col[n],s.fr[n],step=.62 if j in(0,6) else .9)
                if y==12.:s.doors(b,x+d,x+d+2.44,y,.1+q*2.6,.1+q*2.6+2.58,s.col[n],s.fr[n])
        b.quad((8.13,14.2,3.2),(8.13,21.8,3.2),(8.13,21.8,4.7),(8.13,14.2,4.7),s.name('q_line',7.6,1.5,'MERIVAKKA','#e2dac2',(110,47,52) if 0 else (47,90,98))) if 0 else None
        # behind one's back: the ones Aatami stands in front of
        for (x,y,k) in((7.6,-20,3),(10.2,-20,2),(5.0,-33,2)):
            for q in range(k):n=(int(x)+q*2)%6;s.ribbed(b,x,x+2.44,y,y+12.2,.1+q*2.6,.1+q*2.6+2.58,s.col[n],s.fr[n],step=.5)
        b.obj()
    def masts(s):
        b=Build('masts');gm=s.m('mast',0x7c8482,.5,.4,dirt=.4)
        for i,y in enumerate(ROWS+(-12.,-26.)):
            for x in(-2.35,7.35):
                b.box(x-.22,x+.22,y-.22,y+.22,.1,.55,s.m('coping',0x8f8c84));b.pipe([(x,y,.5),(x,y,9.0)],.075,gm,10);sg=1 if x<0 else -1;b.pipe([(x,y,9.0),(x+sg*.5,y,9.35),(x+sg*1.5,y,9.42)],.05,gm,8)
                b.box(min(x+sg*1.2,x+sg*2.0),max(x+sg*1.2,x+sg*2.0),y-.16,y+.16,9.36,9.52,gm);on=not OFF
                X=x+sg*1.6;b.quad((X-.34,y-.13,9.355),(X-.34,y+.13,9.355),(X+.34,y+.13,9.355),(X+.34,y-.13,9.355),s.lit('mastlamp',0xffc878,14.) if on else s.m('lampoff',0x5a5f60,.4));
                b.turned([(0,9.20),(.12,9.24),(.20,9.35),(0,9.36)],(X,y,0),s.lit('mastlamp',0xffc878,14.) if on else s.m('lampoff',0x5a5f60,.4),12)
                if on:light('SPOT',(X,y,9.25),(1.,.60,.26),13000 if y>0 else 9000,.12,(X,y,0))
        b.obj()
        for o in bpy.data.lights:
            if o.type=='SPOT':o.spot_size=R(118);o.spot_blend=.7
    def far(s):
        # Hanasaari over the water: the turbine hall and boiler house, the chimney of 150 metres, the older station beside it, coal under nets, and the town behind
        b=Build('hana');br=s.lit('hana1',0x4a3238,.42);b2=s.lit('hana2',0x34323e,.42);ch=s.m('hana3',0x8c8780,.9,dirt=.4,scale=.03);X,Y=52,330
        b.box(X-42,X+46,Y,Y+60,-1,42,br);b.box(X-6,X+30,Y+10,Y+60,42,66,b2);b.box(X-70,X-42,Y+10,Y+50,-1,24,b2);b.turned([(5.6,0),(4.2,60),(3.4,150),(0,150)],(X+44,Y+40,0),ch,20);b.turned([(3.6,0),(2.6,92),(0,92)],(X-56,Y+34,0),ch,16);b.turned([(3.6,0),(2.6,92),(0,92)],(X-76,Y+34,0),ch,16)
        for z in(60,104,148):[b.turned([(0,-.9),(.9,0),(0,.9)],(X+44+dx*(3.2+(150-z)*.012),Y+36,z),s.lit('redlamp',0xff3a22,9.),8) for dx in(-1,1)]
        for i in range(17):
            if i%4!=2:b.quad((X-38+i*5,Y-.2,16),(X-35.4+i*5,Y-.2,16),(X-35.4+i*5,Y-.2,30),(X-38+i*5,Y-.2,30),s.lit('hanawin',0xd89a4c,.42))
        b.poly([(X-140,Y-20,-1),(X-90,Y-20,-1),(X-112,Y,16),(X-126,Y,15)],[(0,1,2,3)],s.m('coal',0x16171a,.95));r=random.Random(3)
        for i in range(46):
            x=-330+i*15+r.uniform(-3,3);h=r.uniform(12,30);y=470+r.uniform(-20,40);b.box(x,x+13,y,y+14,-1,h,b2)
            for k in range(4):
                if r.random()<.7:a=x+r.uniform(1,11);z=r.uniform(3,h-2);b.quad((a,y-.3,z),(a+1.3,y-.3,z),(a+1.3,y-.3,z+1.5),(a,y-.3,z+1.5),s.lit('farwin',0xf0b45c,1.1))
        b.obj()
        # Kallio behind one's back: houses up the hill and the church above them, lit from below
        k=Build('kallio');st=[s.lit('kh%d'%i,c,.40) for i,c in enumerate((0x2e2c3a,0x3b3745,0x4a4452))];sb=[s.lit('kj%d'%i,c,.40) for i,c in enumerate((0x282734,0x34313e,0x433e4c))];gr=s.m('church',0x7c7468,.9,dirt=.5,scale=.05);cp=s.m('copper',0x3f584e,.8)
        for row,(y,z0,n) in enumerate(((-210,4,40),(-250,12,38),(-292,21,34))):
            for i in range(n):
                x=-200+i*10.4+r.uniform(-2,2);h=z0+r.uniform(13,20);k.box(x,x+9.6,y-14,y,-1,h,(st if (i+row)%2 else sb)[row])
                for f in range(6):
                    for c in range(3):
                        if r.random()<.24:a=x+1+c*2.9;z=h-2.8-f*3;k.quad((a+1.2,y+.2,z),(a,y+.2,z),(a,y+.2,z+1.6),(a+1.2,y+.2,z+1.6),s.lit('farwin',0xf0b45c,1.1))
        cx,cy=34,-300;k.box(cx-8,cx+8,cy-40,cy-12,20,48,gr);k.box(cx-7,cx+7,cy-13,cy,20,66,gr);k.box(cx-5.6,cx+5.6,cy-11.6,cy-1.4,66,74,gr);k.turned([(5.4,74),(5.2,79),(3.6,84),(2.0,88),(1.0,93),(0,97)],(cx,cy-6,0),cp,14)
        for a in(-2.6,0,2.6):k.box(cx+a-.6,cx+a+.6,cy-.1,cy+.15,54,63,s.m('kh3',0x2a2c30,.9))
        k.obj();light('SPOT',(cx,cy+60,26),(1.,.72,.44),110000,2.,(cx,cy,62))
    def dim(s,k):   # past midnight the sky gives less
        bg=bpy.context.scene.world.node_tree.nodes['Background'];bg.inputs[1].default_value*=k
    def build(s,trees=True):
        s.ground_();s.ship();s.crane();s.stacks();s.masts();s.far();s.lights=[(400,900,20)];s.sky();s.dim(.50);[bpy.data.objects.remove(o) for o in list(bpy.data.objects) if o.name.startswith('parklamp') or (o.type=='LIGHT' and any(abs(o.location.x-x)<.05 and abs(o.location.y-y)<.05 for x,y in((3.2,22),(15,33),(-3,41))))];light('AREA',(-10,-30,40),(.42,.56,1.),3000,30.,(0,20,0)).visible_glossy=False
        light('SPOT',(2.2,31,24.5),(1.,.86,.62),2600,.2,(2.2,30,8))
