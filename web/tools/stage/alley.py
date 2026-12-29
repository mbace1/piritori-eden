# Three spots on the way, where things happen between two places (content/road-events-v1.json), October 2003: under = a foot tunnel under a street, van = a van left running
# with its back doors open, vent = the steaming basement window of a sauna beside a bar that is shut. Kallio as one knows it, but no real corner: an educated guess.
# x along the street, y towards the houses: their wall is y = 0, the street lies before it.
from piri import *
from haka import Haka
from court import Court
import piri
NIGHT=piri.NIGHT;SPOT=os.environ['PLACE'];SC=.10 if NIGHT else 1.
class Alley(Haka):
    window=Piri.window
    card=Court.card
    def strip(s,o='ground'):
        for q in[q for q in bpy.data.objects if q.name.split('.')[0] in('ground','leaves')]:bpy.data.objects.remove(q)
    def litter(s,n,X,Y,z):
        q=Build('leaves');r=s.r
        for i in range(n):
            x,y=r.uniform(*X),r.gauss(*Y);a=r.uniform(0,6.28);k=r.uniform(.03,.07);c,d=math.cos(a)*k,math.sin(a)*k;q.poly([(x-c,y-d,z),(x+d*.5,y-c*.5,z+.01),(x+c,y+d,z),(x-d*.5,y+c*.5,z+.012)],[(0,1,2,3)],s.m('leaf%d'%(i%3),[0x9a5a20,0xb47a2a,0x6e4218][i%3],.7))
        q.obj()
    # ── the tunnel: tiles to the shoulder, a painted band, concrete over it, tubes in cages, and the way up at the far end
    def under(s):
        Piri.ground(s);s.strip();W=2.15;L=17.;H=2.62;b=Build('ground');M=s.M;f=lambda x0,x1,y0,y1,z,m:b.quad((x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z),m)
        f(-W,W,-8,L,.12,M['gasph']);dr=s.m('drain',0x26282a,.5,.5)
        for x in(-W+.16,W-.16):f(x-.06,x+.06,-8,L,.123,dr)
        for i in range(12):b.box(-W,W,L+i*.36,L+(i+1)*.36+.02,-.05,.12+(i+1)*.155,s.m('kerb',0x8a8478,.7,dirt=.45,scale=.4))
        f(-8,8,L+12*.36,L+40,.12+12*.155,M['gasph']);b.obj()
        def tiles(q,k,im,tags):
            A,B=im.size;r=random.Random(9);q.rectangle((0,0,A,B),fill=(120,112,98));t=.15*k
            for j in range(int(B/t)+1):
                for i in range(int(A/t)+1):
                    z=1-(j+.5)*t/B;c=(196,92,40) if .70<z<.80 else (214,206,184);v=r.gauss(1,.035)*(.80 if r.random()<.03 else 1);q.rectangle((i*t+1.5,j*t+1.5,(i+1)*t-1.5,(j+1)*t-1.5),fill=tuple(int(min(255,u*v)) for u in c))
            for i in range(46):   # some have come off
                x,y=r.random()*A,B*(1-abs(r.gauss(0,.35))%1);x-=x%t;y-=y%t;q.rectangle((x,y,x+t*r.choice((1,1,2)),y+t),fill=(96,88,78))
            for text,x,y,z,c in tags:q.text((A*x,B*y),text,font=F('BarlowCondensed-Bold',B*z),fill=c,anchor='mm',stroke_width=int(B*.006),stroke_fill=c)
        bl,rd,ba=(34,44,96),(120,28,40),(22,22,26);t=s.picm('utile',sign_tex('utile',L+8,1.95,lambda q,k,im:tiles(q,k,im,(('kurvi 03',.50,.56,.24,ba),('SORI',.63,.52,.36,rd))),150),0,.28);t2=s.picm('utile2',sign_tex('utile2',L+8,1.95,lambda q,k,im:tiles(q,k,im,(('MIRKA',.55,.54,.30,bl),('?',.40,.50,.30,rd))),150),0,.28);co=s.m('uconc',0x8f8a80,.85,dirt=.6,scale=.35);dk=s.m('udark',0x5f5a52,.85,dirt=.6,scale=.35);w=Build('tunnel')
        w.quad((-W,-8,.12),(-W,L,.12),(-W,L,2.07),(-W,-8,2.07),t);w.quad((W,L,.12),(W,-8,.12),(W,-8,2.07),(W,L,2.07),t2)
        for x,g in((-W,1),(W,-1)):w.quad((x,-8,2.07),(x,L,2.07),(x,L,H),(x,-8,H),co);w.box(min(x,x+g*.05),max(x,x+g*.05),-8,L,2.03,2.10,dk);w.box(min(x,x+g*.03),max(x,x+g*.03),-8,L,.12,.26,dk)
        w.quad((-W,-8,H),(W,-8,H),(W,L,H),(-W,L,H),co)
        for y in range(-6,17,3):w.box(-W,W,y-.13,y+.13,H-.16,H,dk)
        # at the far end the stairs, their walls, a handrail in the middle, and the houses over the edge
        for x,g in((-W,-1),(W,1)):w.poly([(x,L,.12),(x,L+4.5,.12),(x,L+4.5,2.9),(x,L,2.9)],[(0,1,2,3),(3,2,1,0)],co);w.box(min(x,x+g*.3),max(x,x+g*.3),L,L+4.6,2.86,3.0,dk)
        w.box(-9,9,L,L+.3,H,3.35,co);gm=s.m('rail2',0x3c4144,.4,.6)
        for x in(-W+.07,W-.07):w.pipe([(x,L-.4,1.02),(x,L,1.02),(x,L+4.32,2.88),(x,L+4.7,2.88)],.024,gm,8)
        for x in np.arange(-5.,5.1,.5):w.pipe([(x,L+.15,3.35),(x,L+.15,4.3)],.014,gm,5)
        w.pipe([(-9,L+.15,4.3),(9,L+.15,4.3)],.026,gm,6);w.obj()
        g=Build('tubes_')
        cage=s.m('fence',0x24282b,.4,.4);on=s.lit('tubes',0xe9f2d8,6.);off=s.m('tubeoff',0x8d9188,.4)
        for i,y in enumerate((-4.5,-1.5,1.5,4.5,7.5,10.5,13.5,16.2)):
            dead=i in(3,5);g.box(-.09,.09,y-.62,y+.62,H-.10,H-.02,s.m('shelter',0x3f474b,.4,.6));g.box(-.035,.035,y-.58,y+.58,H-.15,H-.10,off if dead else on)
            for q in np.arange(-.6,.61,.2):g.pipe([(-.12,y+q,H-.03),(-.12,y+q,H-.20),(.12,y+q,H-.20),(.12,y+q,H-.03)],.006,cage,4)
            for x in(-.12,.12):g.pipe([(x,y-.62,H-.20),(x,y+.62,H-.20)],.006,cage,4)
            if not dead:light('AREA',(0,y,H-.24),(.90,1.,.80),46,1.1,(0,y,0)).visible_glossy=False
        g.box(W-.13,W-.01,6.6,7.0,1.25,1.7,s.m('postbox',0x59666a,.4,.4,dirt=.3));g.pipe([(-W+.05,-8,2.36),(-W+.05,L,2.36)],.035,gm,6);g.obj()
        # what is left lying: a flattened box, two bottles, papers
        k=Build('drop');cb=s.m('carton',0xa07a4c,.9,dirt=.3);k.M=Matrix.Translation((-1.55,3.4,.125))@Matrix.Rotation(R(12),4,'Z');k.box(-.42,.42,-.6,.6,0,.02,cb);k.box(-.1,.5,-.3,.72,.02,.035,s.m('carton2',0x8a6638,.9,dirt=.3));k.M=Matrix.Identity(4);gr=s.m('bottle',0x2f5a34,.12)
        for x,y,up in((1.86,2.6,1),(1.72,2.85,0),(1.88,5.2,1)):
            P=[(.0,0),(.036,0),(.036,.15),(.014,.20),(.014,.25),(0,.25)]
            if up:k.turned(P,(x,y,.12),gr,12)
            else:k.turned(P,(x,y,.157),gr,12,'x')
        k.obj();s.litter(150,(-2,2),(13.,4.),.128);s.litter(30,(-2,2),(2.,2.),.128)
        P=s.plainhouse;P(-16,L+22,0,32,5,0xab9c7e,0x4b4a48,name='h1');P(16,L+22,0,30,6,0xb5a184,0x55595c,name='h2');P(-46,L+22,0,30,6,0x9aa277,0x4b4a48,name='h3')
        # two who stand where one has to pass
        c=Build('crew')
        for k_,x,y,h in((2,-.58,7.4,1.88),(1,.78,8.3,1.76)):p=HD+f'kin/crew-{k_}.png';im=Image.open(p);w_=h*im.width/im.height;c.quad((x-w_/2,y,.125),(x+w_/2,y,.125),(x+w_/2,y,.125+h),(x-w_/2,y,.125+h),s.card(f'crew{k_}',p))
        c.obj();s.lights=[(1.2,L+9.,7.2)]
    # ── a street of Kallio: setts or asphalt, a kerb, slabs, and a row of old houses with their stone feet
    def street(s):
        Piri.ground(s);s.strip();M=s.M;b=Build('ground');f=lambda x0,x1,y0,y1,z,m:b.quad((x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z),m)
        f(-120,120,-9.6,-2.6,0,M['gasph']);f(-120,120,-3.6,-2.6,.004,M['gsett']);f(-120,120,-2.4,0,.12,M['gslab']);f(-120,120,-60,-9.8,.12,M['gslab']);kb=s.m('kerb',0x8a8478,.7,dirt=.45,scale=.4)
        for i in range(120):b.box(-60+i,-59.012+i,-2.62,-2.4,-.1,.125,kb);b.box(-60+i,-59.012+i,-9.8,-9.6,-.1,.125,kb)
        b.box(1.0,1.5,-3.0,-2.64,-.02,.012,s.m('drain',0x26282a,.5,.5));b.obj();s.litter(420,(-14,30),(-2.85,.18),.012);s.litter(120,(-10,26),(-1.2,.8),.128)
    def front(s,name,x,W,color,holes,H=17.):
        b=s.at(name,x,0,0);c=s.m('f_'+name,color,.88,dirt=.45,scale=.16);st=s.m('f_stone',0x6b6358,.85,dirt=.5,scale=.3);tr=s.m('f_trim',0x9a8f7a,.8,dirt=.4);b.M=Matrix.Translation((x,0,0));p=2.9;n=int(W/p);o=(W-n*p)/2
        hs=list(holes)+[(o+(i+.5)*p-.6,o+(i+.5)*p+.6,5.3+j*3.3,7.1+j*3.3,'cross') for i in range(n) for j in range(3)];s.wall(b,W,H,hs,lambda x_,z:st if z<1.25 else c,.24,zcut=(1.25,))
        low=sorted((h[0],h[1]) for h in hs if h[2]<1.2 and h[3]>1.3);xs_=[0]+[q for h in low for q in h]+[W];[b.box(xs_[i],xs_[i+1],-.08,0,1.22,1.34,tr) for i in range(0,len(xs_),2)];b.box(0,W,-.12,0,4.45,4.68,tr);[b.box(h[0]-.08,h[1]+.08,-.10,.02,h[2]-.09,h[2],tr) for h in hs if h[4]=='cross']
        for x_ in(0,W):b.quad((x_,0,0),(x_,11,0),(x_,11,H),(x_,0,H),c)
        gm=s.m('gutter',0x6a6d6b,.5,.4,dirt=.4);b.pipe([(.35,-.12,H),(.35,-.12,.45),(.35,-.2,.24),(.35,-.36,.18)],.055,gm,10);b.obj()
    def lamps(s,xs):
        w=Build('wires_');wi=s.m('wire',0x17181a,.6)
        for x in xs:w.pipe([(x,-.1,7.6),(x,-5.6,7.1),(x,-12.5,7.7)],.012,wi,4);s.lights.append((x,-5.6,6.85))
        w.obj()
    def van(s):   # the back of it, open: ribs, a plywood floor, one rubber boot
        s.street();s.front('a',-22,20.,0xa8946a,[(4.2,5.6,1.5,3.5,'two'),(8.4,9.8,1.5,3.5,'two'),(13.2,14.6,1.5,3.5,'two')]);s.front('b',-2,21.,0x8d8272,[(2.2,3.6,1.5,3.5,'two'),(9.4,10.8,1.5,3.5,'two'),(15.6,17.,1.5,3.5,'two')]);s.front('c',19,24.,0xb0925c,[(3.0,4.4,1.5,3.5,'two'),(9,10.4,1.5,3.5,'two')]);s.front('d',43,40.,0xc9b48a,[])
        P=s.plainhouse;P(24,-12.5,180,46,5,0xb7a98b,0x4b4a48,name='o1',shops=True);P(60,-12.5,180,34,6,0x9c8f78,0x4b4a48,name='o2',shops=True);P(-24,-12.5,180,40,5,0xc08a62,0x4b4a48,name='o3');P(84,22,-90,56,6,0xab9c7e,0x55595c,name='end')
        X,Y=4.2,-4.0;v=Build('van');v.M=Matrix.Translation((X,Y,0));w=s.m('vanw',0xeeece4,.32,dirt=.35,scale=.5);inn=s.m('vaninner',0xa9a69a,.6,dirt=.4);dk=s.m('vandark',0x23272a,.6);ply=s.m('ply',0x9a7648,.85,dirt=.55,scale=.6);gl=s.m('cargl',0x1d2429,.08)
        hw=lambda z:.95*(1 if z<1.4 else 1-.045*(z-1.4))
        for sg in(-1,1):
            v.grid([[(x,sg*(hw(z)-d),z) for z in(.36,.9,1.4,1.9,2.28)] for x in(0,3.6)] if (d:=0)==0 else [],w,smooth=False);v.grid([[(x,sg*(hw(z)-.05),z) for z in(.60,.9,1.4,1.9,2.28)] for x in(.02,3.1)],inn,smooth=False)
            for x in(.5,1.15,1.8,2.45):v.pipe([(x,sg*(hw(z)-.07),z) for z in(.62,1.4,2.25)],.035,s.m('vanrib',0x8a877c,.6,dirt=.4),6)
            v.poly([(3.6,sg*.95,.36),(3.6,sg*hw(2.28),2.28),(4.0,sg*.88,2.2),(4.5,sg*.93,1.35),(5.1,sg*.92,1.1),(5.2,sg*.9,.36)],[tuple(range(6)) if sg>0 else tuple(range(6))[::-1]],w);v.poly([(3.3,sg*.957,1.42),(4.35,sg*.94,1.42),(3.95,sg*.90,2.1),(3.3,sg*.915,2.1)],[(0,1,2,3) if sg<0 else (3,2,1,0)],gl)
            for wx in(.95,4.2):v.turned([(.0,sg*.93),(.18,sg*.97),(.20,sg*.96)],(wx,0,.34),s.m('hub',0x9a9d9c,.3,.8),16,'y');v.turned([(.2,sg*.965),(.34,sg*.95),(.34,sg*.75),(0,sg*.75)],(wx,0,.34),s.m('tyre',0x15161a,.85),20,'y')
            a,c=sorted((sg*.83,sg*.94));v.box(-.03,.05,a,c,.36,2.28,w);v.box(-.05,-.02,*sorted((sg*.845,sg*.935)),.64,.92,s.lit('vantail',0xe0301e,3.2 if NIGHT else 1.4));v.box(-.05,-.02,*sorted((sg*.845,sg*.935)),.94,1.06,s.m('vanamber',0xc07a28,.4))
        v.box(0,5.0,-.92,.92,.34,.40,dk);v.box(.0,3.1,-.88,.88,.56,.60,ply);v.box(-.02,.03,-.86,.86,.36,.56,w);v.grid([[(x,q*hw(2.28),2.28+.13*(1-q*q)) for q in np.linspace(-1,1,9)] for x in(-.02,3.7)],w,smooth=True);v.box(0,3.1,-.86,.86,2.24,2.28,inn);v.box(3.1,3.14,-.9,.9,.6,2.28,inn);v.box(-.03,.04,-.86,.86,2.22,2.36,w);v.box(-.16,.0,-.9,.9,.34,.50,s.m('bumper',0x2c3033,.6,dirt=.3))
        v.box(-.18,-.16,-.27,.27,.35,.47,s.m('plate',0xe6e4da,.5));v.box(-.185,-.18,-.21,.21,.385,.435,s.m('platetext',0x2a2d30,.6));v.pipe([(.2,-.62,.27),(-.22,-.62,.25)],.032,s.m('exhaust',0x4a4c4c,.5,.6),10)
        for x in(.55,1.6):v.box(x,x+.05,-.8,.8,.60,.607,s.m('strap',0x2a2c2e,.8))
        # the lamp inside, and the boot in its light
        v.box(1.3,1.62,-.09,.09,2.19,2.235,s.lit('vanlamp',0xffe2ae,7.));bo=s.m('boot',0x2f5a3c,.18,dirt=.15);so=s.m('bootsole',0xc9b27a,.6);B=(1.02,.18,.61)
        v.M=Matrix.Translation((X+B[0],Y+B[1],B[2]))@Matrix.Rotation(R(68),4,'Z')@Matrix.Scale(1.3,4);v.grid([[(.00+q*.066*math.cos(a)*(1.0),q*.060*math.sin(a),z) for a in np.linspace(0,6.2832,21)] for z,q in((.06,1.),(.12,.98),(.24,1.05),(.35,1.14),(.352,1.02),(.20,.9))],bo);v.grid([[(.04+l*math.cos(a)+(.055 if math.cos(a)>0 else 0),.052*math.sin(a)*(1.08 if math.cos(a)>0 else 1),z) for a in np.linspace(0,6.2832,25)] for z,l in((.03,.105),(.08,.10),(.115,.07),(.13,.02))],bo);v.grid([[(.04+l*math.cos(a)+(.055 if math.cos(a)>0 else 0),.056*math.sin(a),z) for a in np.linspace(0,6.2832,25)] for z,l in((.0,.112),(.032,.112))],so)
        # two doors, wide open
        for sg,an in((1,112),(-1,104)):
            v.M=Matrix.Translation((X-.01,Y+sg*.90,0))@Matrix.Rotation(R(-90*sg+sg*(180-an) if 0 else 0),4,'Z');a=R(an);u=(-math.sin(a)*1.,-sg*math.cos(a)*1.);P=lambda t,z,o=0.:(u[0]*t-u[1]*o*1.,u[1]*t+u[0]*o*1.,z);T=.86
            for o,m_ in((.0,w),(.045,inn)):v.poly([P(0,.50,o),P(T,.50,o),P(T,2.24,o),P(0,2.24,o)],[(0,1,2,3),(3,2,1,0)],m_)
            for t0,t1,z0,z1 in((0,T,.50,.52),(0,T,2.22,2.24)):v.poly([P(t0,z0,0),P(t1,z0,0),P(t1,z0,.045),P(t0,z0,.045)],[(0,1,2,3),(3,2,1,0)],w)
            v.poly([P(T,.5,0),P(T,.5,.045),P(T,2.24,.045),P(T,2.24,0)],[(0,1,2,3),(3,2,1,0)],w)
            for o in(-.006,.051):v.poly([P(.16,1.42,o),P(.72,1.42,o),P(.72,2.02,o),P(.16,2.02,o)],[(0,1,2,3),(3,2,1,0)],gl)
            v.poly([P(.14,.66,.052),P(.74,.66,.052),P(.74,1.28,.052),P(.14,1.28,.052)],[(0,1,2,3),(3,2,1,0)],s.m('vanrib',0x8a877c,.6))
        v.obj();light('AREA',(X+1.45,Y,2.16),(1.,.84,.58),26 if NIGHT else 9,.3,(X+1.0,Y,0));light('AREA',(X-3.4,Y-2.2,4.4),(.62,.74,1.),70 if NIGHT else 0,2.2,(X,Y,1.2)).visible_glossy=False;light('POINT',(X-.35,Y,.8),(1.,.16,.08),7 if NIGHT else 1,.2)
        for x,c,k in((13.2,0x3d5a72,1),(19.4,0x7d2f28,0),(26,0x8c8a80,1),(-8.5,0x2f4a3c,0)):s.car(x,-3.75,0,c,k)
        for x,c,k in((9,0x4a4a4e,0),(17,0xb39a5a,1),(30,0x5a6672,0)):s.car(x,-8.7,180,c,k)
        s.lights=[];s.lamps((9.,27.,46.,-9.))
    def vent(s):  # low windows at the foot of the wall, one of them breathing; the bar's shutter down, its sign out, and somebody's trolley of empties
        s.street();s.front('b',-14,14.6,0xb79a62,[(2.2,3.6,1.6,3.6,'two'),(6.2,7.6,1.6,3.6,'two'),(10.4,11.8,1.6,3.6,'two')])
        s.front('v',.6,17.,0x8d8272,[(1.0,2.1,.24,.86,'open'),(3.1,4.2,.24,.86,'open'),(1.0,2.1,1.75,3.6,'two'),(3.1,4.2,1.75,3.6,'two'),(6.0,7.1,.13,2.75,'open'),(7.6,11.4,1.05,2.95,'open'),(13.4,14.5,.24,.86,'open'),(13.2,14.6,1.75,3.6,'two')]);s.front('c',17.6,24.,0x9aa277,[(3.0,4.4,1.5,3.5,'two'),(9,10.4,1.5,3.5,'two')]);s.front('d',41.6,40.,0xc9b48a,[])
        P=s.plainhouse;P(24,-12.5,180,46,5,0xb7a98b,0x4b4a48,name='o1',shops=True);P(60,-12.5,180,34,6,0x9c8f78,0x4b4a48,name='o2',shops=True);P(84,22,-90,56,6,0xab9c7e,0x55595c,name='end')
        b=Build('bar');O=.6;ir=s.m('fence',0x24282b,.4,.4,dirt=.2);gl=s.lit('saunaglow',0xffb060,2.6 if NIGHT else 1.1);dk=s.m('udark',0x4a4640,.85,dirt=.6);wet=s.m('wetstone',0x3c3833,.25,dirt=.3)
        for a,c,on in((1.0,2.1,0),(3.1,4.2,1),(13.4,14.5,0)):
            a+=O;c+=O;b.quad((a,.23,.24),(c,.23,.24),(c,.23,.86),(a,.23,.86),gl if on else s.pane())
            if on:b.quad((a,.12,.55),(c,.12,.55),(c-.1,.21,.86),(a+.1,.21,.86),s.m('frame',0xe4e0d6,.5));b.box(a-.1,c+.1,-.02,-.004,.86,1.18,wet)
            for q in np.arange(a+.09,c,.13):b.pipe([(q,.03,.24),(q,.03,.86)],.009,ir,5)
            b.box(a,c,.02,.04,.53,.55,ir)
        # its little enamel sign, a towel over the bars
        def en(q,k,im):A,B=im.size;q.rounded_rectangle((0,0,A,B),int(B*.1),fill=(28,58,104));q.rounded_rectangle((B*.06,B*.06,A-B*.06,B*.94),int(B*.08),outline=(236,232,218),width=int(B*.035));q.text((A/2,B*.40),'SAUNA',font=F('BarlowCondensed-Bold',B*.52),fill=(240,236,222),anchor='mm');q.text((A/2,B*.79),'ovi pihalla',font=F('BarlowCondensed-SemiBold',B*.22),fill=(240,236,222),anchor='mm')
        b.quad((3.75,-.03,1.42),(4.75,-.03,1.42),(4.75,-.03,1.92-.06),(3.75,-.03,1.92-.06),s.picm('v_sauna',sign_tex('v_sauna',1.0,.44,en,520),.30 if NIGHT else 0))if 0 else b.quad((4.98,-.03,1.42),(5.98,-.03,1.42),(5.98,-.03,1.86),(4.98,-.03,1.86),s.picm('v_sauna',sign_tex('v_sauna',1.0,.44,en,520),.34 if NIGHT else 0))
        # the bar: its door, a shutter with a season's paint on it, a dead neon
        wd=s.m('bardoor',0x2f4a3c,.45,dirt=.3);b.box(6.6,7.7,.10,.16,.13,2.75,wd);b.quad((6.8,.09,1.35),(7.5,.09,1.35),(7.5,.09,2.45),(6.8,.09,2.45),s.pane());b.box(7.52,7.56,.02,.09,1.0,1.5,s.m('brass',0xb08a3c,.3,.8));b.box(6.45,7.85,-.42,.0,.0,.13,s.m('f_stone',0x6b6358))
        def shut(q,k,im):
            A,B=im.size;q.rectangle((0,0,A,B),fill=(118,122,120));n=22
            for i in range(n):y=B*i/n;q.rectangle((0,y,A,y+B/n*.55),fill=(136,140,137));q.rectangle((0,y+B/n*.9,A,y+B/n),fill=(66,70,70))
            q.text((A*.30,B*.60),'SULJ.',font=F('BarlowCondensed-Bold',B*.50),fill=(38,52,110),anchor='mm');q.text((A*.70,B*.52),'ma – to',font=F('BarlowCondensed-SemiBold',B*.24),fill=(150,40,44),anchor='mm');q.rectangle((A*.88,B*.30,A*.965,B*.56),fill=(232,226,206));q.rectangle((A*.895,B*.335,A*.95,B*.36),fill=(60,60,60));[q.rectangle((A*.895,B*(.39+i*.03),A*(.93+.01*(i%3)),B*(.402+i*.03)),fill=(120,118,112)) for i in range(5)]
        b.quad((8.2,.06,1.05),(12.0,.06,1.05),(12.0,.06,2.95),(8.2,.06,2.95),s.picm('v_shut',sign_tex('v_shut',3.8,1.9,shut,300),0,.45))
        def neon(q,k,im):A,B=im.size;q.rectangle((0,0,A,B),fill=(26,24,28));q.text((A/2,B*.5),'BAARI ILTA',font=F('BarlowCondensed-Bold',B*.72),fill=(150,96,92),anchor='mm')
        b.box(8.1,12.1,-.16,.02,3.25,3.95,s.m('neonbox',0x1b1a1e,.5));b.quad((8.15,-.165,3.3),(12.05,-.165,3.3),(12.05,-.165,3.9),(8.15,-.165,3.9),s.picm('v_neon',sign_tex('v_neon',3.9,.6,neon,300),.16 if NIGHT else 0))
        b.turned([(.0,.0),(.09,.02),(.12,.10),(.09,.18),(0,.2)],(7.15,-.20,2.92),s.lit('b_lamp',0xffd48c,7. if NIGHT else .5),16);b.obj()
        if NIGHT:light('POINT',(7.15,-.5,2.75),(1.,.76,.44),42,.08)
        light('AREA',(4.25,-.10,.55),(1.,.62,.30),16 if NIGHT else 4,.7,(4.25,-3.,.0)).visible_glossy=False;light('AREA',(7.,-6.5,4.2),(.66,.76,1.),90 if NIGHT else 0,2.4,(8.,0,.8)).visible_glossy=False
        # the trolley: wire, a child's seat folded up, and what a night leaves
        t=Build('trolley');t.M=Matrix.Translation((8.75,-.85,.12))@Matrix.Rotation(R(-24),4,'Z');ch=s.m('chrome',0xa9aeae,.25,.8,dirt=.2);L,Wd=.86,.27;zb,zt=.42,.98
        C=lambda u,v,z:((-L/2+u*L)*(1. if z>zb+.01 else .86),v*Wd*(1. if z>zb+.01 else .86),z)
        for z in np.linspace(zb,zt,3):t.pipe([C(0,-1,z),C(1,-1,z),C(1,1,z),C(0,1,z),C(0,-1,z)],.006 if zb<z<zt else .011,ch,5)
        for u in np.linspace(0,1,7):
            for v in(-1,1):t.pipe([C(u,v,zb),C(u,v,zt)],.0045,ch,4)
        for v in np.linspace(-1,1,5):[t.pipe([C(u,v,zb),C(u,v,zt)],.0045,ch,4) for u in(0,1)];t.pipe([C(0,v,zb),C(1,v,zb)],.0045,ch,4)
        for v in(-1,1):t.pipe([(-L/2*.8,v*Wd*.8,.12),(L/2*.85,v*Wd*.8,.14),(L/2*.85,v*Wd*.8,.18)],.014,ch,6);t.pipe([(-L/2*.8,v*Wd*.8,.12),(-L/2,v*Wd,.98),(-L/2-.10,v*Wd,1.06)],.014,ch,6);[t.turned([(0,-.016),(.05,-.014),(.05,.014),(0,.016)],(x,v*Wd*.8,.05),s.m('tyre',0x15161a,.85),12,'y') for x in(-L/2*.8,L/2*.8)]
        t.pipe([(-L/2-.10,-Wd,1.06),(-L/2-.10,Wd,1.06)],.018,s.m('handle',0xb23a2c,.4),8);r=random.Random(3);G=[s.m('bottle',0x3f8048,.2),s.m('bottleb',0x8a5226,.2),s.m('bottlec',0xc4d4cd,.2)];can=s.m('can',0xb9b4a4,.3,.6)
        for i in range(46):
            x=r.uniform(-.34,.34);y=r.uniform(-.19,.19);z=zb+.04+r.uniform(0,.46);a=r.uniform(0,6.28);e=r.uniform(-.5,1.2);d=np.array((math.cos(a)*math.cos(e),math.sin(a)*math.cos(e),math.sin(e)))
            if i%4==3:t.pipe([np.array((x,y,z))-d*.055,np.array((x,y,z))+d*.055],.033,can,10)
            else:p=np.array((x,y,z));t.pipe([p-d*.12,p+d*.03,p+d*.07,p+d*.13],[.034,.034,.014,.014],G[i%3],10)
        for dx,dz in((-.12,.0),(.16,.02)):   # and two bags tied to its side
            t.turned([(0,-.30),(.09,-.29),(.12,-.20),(.115,-.10),(.05,.0),(.02,.10),(.035,.15),(0,.16)],(dx,-Wd-.10,.74+dz),s.m('bagy' if dx<0 else 'bagw',0xd8b23a if dx<0 else 0xcfd2cf,.35,dirt=.1),14)
        t.obj()
        for x,c,k in((17.5,0x3d5a72,1),(23.4,0x7d2f28,0),(30,0x8c8a80,1),(-6,0x2f4a3c,0)):s.car(x,-3.75,0,c,k)
        s.lights=[];s.lamps((11.,28.,46.,-8.))
    def build(s,trees=True):
        s.lights=[];getattr(s,SPOT)();Piri.sky(s)
        for o in list(bpy.data.objects):      # the square's own lamps are not here
            if o.name.startswith('parklamp') or(o.type=='LIGHT' and(abs(o.location.z-5.2)<1e-3 or abs(o.location.z-2.6)<1e-3 and abs(o.location.x-18)<1e-3)):bpy.data.objects.remove(o)
