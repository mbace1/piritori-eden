# Piritori through the decades, for the start screen: one camera, one square, eight times. Each time is a day that
# ends in a night, and in the dark the place changes.   eras.py <out> <spp> <scale> <frame,frame|a:b>
# What stood when: Vaasanhalli and a petrol station on the square (photograph of 1971), the metro works, the metro
# station of 1984, the renovation of 2021-23. The order is history; the details are ours.
import sys,os,math,random;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
os.environ['NIGHT']='1'
import bpy;bpy.ops.wm.read_factory_settings(use_empty=True)
import piri;from piri import *;import karhu,json,tram as tramod
out,spp,scale=sys.argv[1],int(sys.argv[2]),float(sys.argv[3]);os.makedirs(out,exist_ok=True)
FR=sum(([*range(*map(int,a.split(':')))] if ':' in a else [int(a)] for a in sys.argv[4].split(',')),[])
P=piri.Piri();EL={};sc=bpy.context.scene;N=20
def group(name,fn):
    n0=set(bpy.data.objects);fn();EL.setdefault(name,[]).extend(o for o in bpy.data.objects if o not in n0)
class Mod:   # the things that came and went
    def ground(s):
        A,B,L,S=P.M['gasph'],P.M['gbrick'],P.M['gslab'],P.M['gsett'];q=lambda b,x0,x1,y0,y1,z,m:b.quad((x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z),m)
        def old():
            b=Build('oldground');q(b,-13.4,60,9.1,66,.128,A);pt=P.M['paint']
            for i in range(9):b.box(-8+i*2.7,-7.9+i*2.7,30,34.6,.128,.131,pt);b.box(-8+i*2.7,-7.9+i*2.7,40,44.6,.128,.131,pt)
            b.obj()
        group('asphalt',old)
        def mud():
            b=Build('mud');m=P.m('mud',0x6e5238,.95,dirt=.6,scale=.35);q(b,-12.6,30,11.5,62,.129,m);b.obj()
        group('mud',mud)
        def new():
            b=Build('newground');lt=P.m('granit1',0x9a9791,.6,dirt=.2,scale=.5);dk=P.m('granit2',0x7c7a78,.6,dirt=.2,scale=.5);r=random.Random(4);q(b,-13.4,60,9.1,66,.128,lt)
            seen=set()
            for i in range(620):
                k=(r.randrange(0,50),r.randrange(0,68))
                if k in seen:continue
                seen.add(k);x=-12+k[0]*.8;y=10+k[1]*.8;q(b,x,x+.76,y,y+.38,.1295,dk if r.random()<.6 else P.m('granit3',0xb2aea6,.6,dirt=.2,scale=.5))
            b.obj()
        group('granite',new)
    def station(s):   # a petrol station of the sixties: a white box, a thin roof on two posts, two pumps, a sign on a pole
        w=P.m('stwhite',0xe8e2d2,.6,dirt=.2);red=P.m('stred',0xb8261c,.5,dirt=.15);ye=P.m('styellow',0xe9b52c,.5,dirt=.15);dk=P.m('column',0x33403a);b=Build('station');x,y=-3.5,21
        b.box(x,x+9,y,y+5,.12,3.5,w);b.box(x-.2,x+9.2,y-.2,y+5.2,3.5,3.75,red);b.box(x+.5,x+5.8,y-.03,y,.6,2.9,P.lit('in_warm',0xf2b766,1.7));b.box(x+6.4,x+7.5,y-.03,y,.12,2.6,P.pane())
        for i in range(5):b.box(x+.5+i*1.33-.03,x+.5+i*1.33+.03,y-.06,y,.6,2.9,w)
        b.box(x-1,x+10,y-7.5,y-.2,3.9,4.15,w);b.box(x-1.06,x+10.06,y-7.56,y-7.4,3.85,4.3,ye);[b.box(a-.09,a+.09,y-5.6,y-5.42,.12,3.9,dk) for a in(x+1,x+8)]
        for a in(x+2.6,x+4.6,x+6.4):b.box(a-.32,a+.32,y-5.9,y-5.3,.24,1.75,red);b.box(a-.26,a+.26,y-5.93,y-5.9,1.15,1.6,P.m('dial',0xf2ecda));b.box(a-.32,a+.32,y-5.95,y-5.25,1.75,2.05,P.lit('globe',0xffd9a0,5.))
        b.box(x+1.8,x+7.2,y-6.1,y-5.1,.12,.24,w);b.turned([(.08,0),(.06,7.2)],(x+12,y-7,.12),dk,8);b.box(x+10.9,x+13.1,y-7.1,y-6.9,5.6,7.4,ye);b.box(x+11.05,x+12.95,y-7.13,y-6.87,6.2,6.8,red);b.obj()
        P.board('bensa',x+.2,y-7.58,0,(2.6,6.6,3.86,4.3),'BENSA',0xe9b52c,0xb8261c,.34,1.2)
    def works(s):   # the metro is dug
        ye=P.m('caty',0xd9a21c,.5,dirt=.4);dk=P.m('machine',0x23262a,.7);wo=P.m('hoard',0x5f7f95,.8,dirt=.4);earth=P.m('mud',0x6e5238,.95,dirt=.6,scale=.35);pit=P.m('pit',0x2a1e16,1.);b=Build('works');r=random.Random(9)
        b.quad((5,17,.135),(19,17,.135),(19,44,.135),(5,44,.135),pit)
        for x0,x1,y0,y1 in((4.6,5,17,44),(19,19.4,17,44),(4.6,19.4,16.6,17),(4.6,19.4,44,44.4)):b.box(x0,x1,y0,y1,.1,.9,P.m('sheet',0x6a4a38,.7,.4,dirt=.6))
        for i in range(6):b.box(5,19,18.5+i*4.6,18.8+i*4.6,.1,.5,P.m('sheet',0x6a4a38))
        for x,y,h,w in((-5.5,34,2.6,4.6),(-3,41,3.2,5.5),(1.4,48,2.2,4.2),(-7,26,1.6,3.2)):
            a=np.linspace(0,6.283,15)[:-1];b.grid([[(x+math.cos(t)*w*k*(1+r.gauss(0,.05)),y+math.sin(t)*w*.8*k,.12+h*(1-k)**.9*(1+r.gauss(0,.05))) for t in a] for k in(1,.7,.4,.15,.02)],earth,True)
        for i in range(17):b.box(-11.5+i*2.05,-9.55+i*2.05,12.0,12.08,.12,2.2,wo if i%5 else ye)
        for i in range(12):b.box(-11.6,-11.5,12+i*2.6,14.45+i*2.6,.12,2.2,wo)
        for i,(x,y) in enumerate(((22.5,20),(22.5,27),(22.6,34))):b.box(x,x+2.5,y,y+6.2,.3,2.8,P.m('cabin%d'%i,[0xb8a06a,0x4a6a58,0xb8a06a][i],.7,dirt=.4));b.box(x-.03,x,y+1,y+2.6,1.4,2.3,P.pane())
        for i in range(8):b.pipe([(-1+i*.3,14+(i%2)*.1,.35+(i//4)*.28),(4.4+i*.05,14.2,.35+(i//4)*.28)],.13,P.m('pipes',0x8d8a84,.6),8)
        b.obj();s.digger=s.excavator(1.5,27,ye,dk);s.crane=s.towercrane(12,49,P.m('craney',0xe0b41e,.6,dirt=.2))
    def excavator(s,x,y,ye,dk,name='digger'):
        e=bpy.data.objects.new(name,None);sc.collection.objects.link(e);b=Build(name)
        for sg in(-1,1):b.box(-1.8,1.8,sg*1.1-.28,sg*1.1+.28,0,.75,dk)
        b.box(-1.7,1.3,-1.2,1.2,.9,1.7,ye);b.box(-.2,1.2,-1.15,-.1,1.7,2.9,ye);b.box(1.2,1.24,-1.05,-.2,1.9,2.8,P.pane());b.box(-1.9,-1.0,-1.2,1.2,1.5,2.0,dk)
        b.pipe([(1.,.5,1.5),(2.6,.5,3.9),(4.3,.5,4.1)],[.24,.27,.17],ye,6);b.pipe([(4.3,.5,4.1),(5.4,.5,1.7)],[.19,.13],ye,6);b.pipe([(1.2,.5,1.7),(3.1,.5,3.6)],.07,P.m('steel',0x9a9d9c),6);b.poly([(5.5,-.1,1.8),(5.5,1.1,1.8),(5.9,1.1,.9),(5.9,-.1,.9),(5.0,1.1,.7),(5.0,-.1,.7)],[(0,1,2,3),(3,2,4,5),(0,3,5),(1,4,2)],dk)
        o=b.obj();o.parent=e;e.location=(x,y,.14);return e
    def towercrane(s,x,y,m):
        b=Build('mast');h=34;w=.75
        for a in(-w,w):
            for c in(-w,w):b.box(a-.07,a+.07,c-.07,c+.07,0,h,m)
        for i in range(22):
            z=i*h/22;k=1 if i%2 else -1
            for c in(-w,w):b.pipe([(-w*k,c,z),(w*k,c,z+h/22)],.04,m,4);b.pipe([(c,-w*k,z),(c,w*k,z+h/22)],.04,m,4)
        b.M=Matrix.Translation((x,y,.1));b2=Build('mast');b2.v=[];o=b.obj();o.location=(x,y,.1);e=bpy.data.objects.new('jib',None);sc.collection.objects.link(e);j=Build('jib');j.box(-.9,.9,-.9,.9,0,1.9,m)
        for c in(-.55,.55):j.box(-9,30,c-.05,c+.05,1.9,2.0,m)
        j.box(-9,30,-.05,.05,3.1,3.2,m);[j.pipe([(-9+i*1.5,(.55 if i%2 else -.55),1.95),(-9+i*1.5+.75,0,3.15),(-9+i*1.5+1.5,(.55 if i%2 else -.55),1.95)],.035,m,4) for i in range(26)];j.box(-9,-6.5,-.8,.8,.7,1.9,P.m('ballast',0x77736c));j.pipe([(21,0,1.9),(21,0,-19)],.03,P.m('machine',0x23262a),4);j.box(19.4,22.6,-.5,.5,-20,-19.2,P.m('ballast',0x77736c));oo=j.obj();oo.parent=e;e.location=(x,y,h);return e
    def renew(s):   # 2021-23: up with the paving again
        og=P.m('barrier',0xd9601f,.6,dirt=.2);wh=P.m('stwhite',0xe8e2d2);b=Build('renew');sand=P.m('sand',0xb49a6c,.95,dirt=.4,scale=.4);r=random.Random(2);b.quad((-6,15,.129),(17,15,.129),(17,44,.129),(-6,44,.129),sand);b.quad((1,22,.132),(9,22,.132),(9,33,.132),(1,33,.132),P.m('pit',0x2a1e16,1.))
        for i in range(20):
            x=-10+i*1.7;b.box(x,x+1.6,12.4,12.5,.12,1.15,og if i%2 else wh)
        for i in range(13):
            for x in(-10.2,20.5):b.pipe([(x,12.5+i*2.8,.12),(x,12.5+i*2.8,2.1),(x,15.2+i*2.8,2.1),(x,15.2+i*2.8,.12)],.03,P.m('steel',0x9a9d9c),5);[b.pipe([(x,12.9+i*2.8+k*.45,.2),(x,12.9+i*2.8+k*.45,2.05)],.012,P.m('steel',0x9a9d9c),3) for k in range(6)]
        for x,y,h,w in((-3,37,1.9,3.4),(13,40,1.5,2.8)):a=np.linspace(0,6.283,15)[:-1];b.grid([[(x+math.cos(t)*w*k*(1+r.gauss(0,.05)),y+math.sin(t)*w*.8*k,.12+h*(1-k)**.9) for t in a] for k in(1,.7,.4,.15,.02)],sand,True)
        for i in range(9):x,y=11+(i%3)*1.4,18+(i//3)*1.5;b.box(x,x+1.1,y,y+1.1,.2,.95,P.m('granit1',0x9a9791))
        b.obj();s.digger2=s.excavator(11,29,P.m('orangem',0xd8701c,.5,dirt=.3),P.m('machine',0x23262a),'digger2')
    def planted(s):   # the square after it: islands of green, long seats, lamps
        ke=P.m('corten',0x7a4a30,.7,dirt=.3);wd=P.m('wood',0xa9794a,.7,dirt=.2);b=Build('islands');g=Build('greens');r=random.Random(6);G=[P.m('leafg%d'%i,c,.85,dirt=.2) for i,c in enumerate((0x5f8a3c,0x7fa24a,0x3f6e3a,0xc7b34a,0xb96a8a,0xd8d6c4))]
        s.isl=[(-3,20,4.2,2.6),(6.4,25,5.2,3.),(0,36,5.6,3.2),(12,37,4.4,2.8),(4,49,6,3.),(14,20,3.2,2.2)]
        for x,y,a0,b0 in s.isl:
            t=np.linspace(0,6.283,41)[:-1];E=lambda k,z:[(x+a0*k*math.cos(v),y+b0*k*math.sin(v),z) for v in t];b.grid([E(1.04,.12),E(1.04,.52),E(1.,.54),E(1.,.44)],ke,True);b.poly(E(1.,.44),[tuple(range(40))],P.m('soil',0x3a2c24,.95));[b.box(x-a0*.55+q*.42,x-a0*.55+q*.42+.36,y-b0*1.04-.62,y-b0*1.04-.12,.5,.57,wd) for q in range(int(a0*2.6))]
            for i in range(int(a0*b0*150)):
                v=r.random()*6.28;k=math.sqrt(r.random())*.96;px,py=x+a0*k*math.cos(v),y+b0*k*math.sin(v);h=.5+(.25+.75*r.random())*(1.15-k*.7);u=np.array([r.gauss(0,1),r.gauss(0,1),.6]);u/=np.linalg.norm(u);w=np.cross(u,[r.gauss(0,1),r.gauss(0,1),r.gauss(0,1)]);w/=np.linalg.norm(w);z=r.uniform(.09,.19);c=np.array([px,py,h]);g.poly([c-u*z,c+w*z*.6,c+u*z,c-w*z*.6],[(0,1,2,3)],G[int(r.random()**1.7*6)])
        for x,y in((1.5,15),(11,30),(-6,31),(8.5,43),(17,28)):b.turned([(.07,0),(.05,5.6)],(x,y,.12),P.m('polew',0xc9c6bd,.5),10);b.turned([(0,0),(.5,.06),(.5,.12),(0,.2)],(x,y,5.6),P.m('polew',0xc9c6bd),18);b.turned([(0,0),(.4,0),(.4,.03),(0,.03)],(x,y,5.62),P.lit('globe',0xffd9a0,5.),18)
        b.obj();g.obj()
    def stalls(s):   # tents and tables in front of the halls
        b=Build('stalls');r=random.Random(3)
        for i,(x,y) in enumerate(((-6.4,17),(-6.2,21.5),(-5.8,26),(8.5,17.5),(12.2,18.2))):
            c=P.m('tent%d'%(i%4),[0xb5271f,0xe8e2d2,0x2f6a4a,0xe0b41e][i%4],.7,dirt=.2)
            for a in(-1.4,1.4):
                for d in(-1.2,1.2):b.box(x+a-.03,x+a+.03,y+d-.03,y+d+.03,.12,2.2,P.m('steel',0x9a9d9c))
            b.poly([(x-1.6,y-1.4,2.15),(x+1.6,y-1.4,2.15),(x+1.6,y+1.4,2.15),(x-1.6,y+1.4,2.15),(x,y,3.1)],[(0,1,4),(1,2,4),(2,3,4),(3,0,4)],c);b.box(x-1.3,x+1.3,y-1.,y-.3,.85,.92,P.m('bench',0x7d5a38));[b.box(x-1.2+k*.5,x-.85+k*.5,y-.95,y-.4,.92,1.1+.1*r.random(),P.m('goods%d'%r.randrange(5),[0xc7472f,0xe0a22c,0x5f8a3c,0x3f5f8a,0xd8c8a0][r.randrange(5)],.7)) for k in range(5)]
        b.obj()
        for i,(t,bg,fg,x0,x1) in enumerate((('KEBAB 24H',0xd8261c,0xffe9a0,2,8.4),('PANTTI',0x1d4fa0,0xffffff,9.2,13.6),('PUHELIMET',0x19a05a,0xffffff,14.4,20.4),('THAI',0xb02a7a,0xffe0a0,21.4,24.6))):P.board('neon%d'%i,8+0,-20,180,(1,2,3,4),t,bg,fg,.4,2.4) if 0 else None
    def dirt(s,name,n,seed):
        b=Build(name);r=random.Random(seed);C=[P.m('trash%d'%i,c,.8) for i,c in enumerate((0xd8d2c4,0xb9b4a4,0x8a6a3a,0x5a7a9a,0xa83a2c,0xe8e4d8))]
        for i in range(n):
            cx,cy=[(-1,22),(9,27),(15,24),(2,34),(18,30),(-6,18),(6,41)][r.randrange(7)];x,y=cx+r.gauss(0,3.2),cy+r.gauss(0,3.);k=r.uniform(.08,.26);a=r.random()*6.28;c,d=math.cos(a)*k,math.sin(a)*k;h=.13+r.random()*.06;b.poly([(x-c,y-d,.13),(x+d*.7,y-c*.7,h),(x+c,y+d,.135),(x-d*.7,y+c*.7,h+.03)],[(0,1,2,3)],C[r.randrange(6)])
        for x,y in((3.2,16.4),(4.8,16.6),(17.4,20.4),(-6.9,24.),(13,24.4),(17.5,28.3)):   # bags by the bins, a trolley
            for k in range(3):b.turned([(.05,.62),(.22,.5),(.34,.22),(.28,.0),(0,0)],(x+r.gauss(0,.4),y+r.gauss(0,.35),.12),P.m('bag%d'%(k%2),[0x20242a,0xd8d6d0][k%2],.4),9)
        b.obj()
def folk(i):
    b=Build('folk%d'%i);c=[0x4a6a9a,0xa8442f,0x5f7a4a,0xb89a62,0x3a3f4a,0xc4502f,0x6a8a9f,0xd8c08a,0x7a4a7a,0xe0a83a][i%10];co=P.m('coat%d'%i,c,.8,dirt=.2);tr=P.m('trou%d'%(i%3),[0x23262b,0x3a3f4a,0x4a4038][i%3],.85);sk=P.m('skin',0xc79a7a,.7);hr=P.m('hair%d'%(i%4),[0x2a201a,0x6a4a2a,0x9a938a,0x22303c][i%4],.9);s=(1.,.96,1.04,.92,1.02)[i%5]
    for q in(-.1,.1):b.pipe([(q*1.1,.05*(1 if q>0 else -1),0),(q,0,.84*s)],[.075,.105],tr,6)
    b.turned([(0,.78*s),(.25,.76*s),(.24,1.05*s),(.27,1.34*s),(.19,1.47*s),(.07,1.52*s)],(0,0,0),co,10);[b.pipe([(q*1.0,0,1.38*s),(q*1.25,.03,1.08*s),(q*1.12,.10,.82*s)],[.075,.07,.05],co,6) for q in(-.25,.25)];b.turned([(0,1.48*s),(.07,1.5*s),(.105,1.60*s),(.1,1.70*s),(.0,1.76*s)],(0,0,0),sk,9);b.turned([(.112,1.635*s),(.115,1.70*s),(.06,1.79*s),(0,1.80*s)],(0,-.012,0),hr,9);return b.obj()
def saloon(s,k,c,van=False):   # the shape of the car says the year
    b=Build('acar');bk=s.m('tyre',0x15161a,.85);gl=s.m('cargl',0x1d2429,.08);m=s.m('car%06x'%c,c,.3,.1,dirt=.15);L0=4.2;W=.80
    S0=[(-2.1,.36),(-2.12,.84),(-1.2,.92),(-.85,1.38),(.45,1.40),(.92,.94),(2.05,.84),(2.12,.36)] if not van else [(-2.3,.36),(-2.32,1.95),(1.3,1.95),(1.85,1.15),(2.3,1.02),(2.34,.36)]
    b.grid([[(x,W*(1 if z<1. else .86)*q,z) for x,z in S0] for q in(-1,1)],m,smooth=False)
    for sg in(-1,1):q=[(x,W*(1 if z<1. else .86)*sg,z) for x,z in S0];b.poly(q,[tuple(range(len(q))) if sg<0 else tuple(range(len(q)))[::-1]],m);w=[(-1.05,.95),(-.78,1.32),(.38,1.34),(.76,.95)] if not van else [(.45,1.2),(.45,1.8),(1.25,1.8),(1.68,1.2)];b.poly([(x,W*(.99 if z<1 else .88)*sg+.012*sg,z) for x,z in w],[(0,1,2,3),(3,2,1,0)],gl)
    for wx in(-1.35,1.32):
        for sg in(-1,1):b.turned([(0,W*sg+.02*sg),(.3,W*sg+.01*sg),(.3,W*sg-.2*sg)],(wx,0,.3),bk,14,'y')
    b.poly([(.50,-.62,1.375),(.50,.62,1.375),(.92,.7,.98),(.92,-.7,.98)],[(3,2,1,0)],gl) if not van else b.poly([(1.33,-.6,1.9),(1.33,.6,1.9),(1.84,.66,1.2),(1.84,-.66,1.2)],[(3,2,1,0)],gl);b.box(2.08,2.16,-.68,-.42,.58,.74,s.m('lamp',0xe6e6dc,.2));b.box(2.08,2.16,.42,.68,.58,.74,s.m('lamp',0xe6e6dc,.2));return b.obj()
def hallroof():   # from above the two wings' roofs cross each other: one flat roof instead, with the things that stand on it
    q=[]
    for o in bpy.data.objects:
        if o.type!='MESH':continue
        ix=[i for i,m in enumerate(o.data.materials) if m and m.name=='hallroof']
        if not ix:continue
        import bmesh;bm=bmesh.new();bm.from_mesh(o.data);F_=[f for f in bm.faces if f.material_index in ix]
        for f in F_:q.append([o.matrix_world@v.co for v in f.verts])
        bmesh.ops.delete(bm,geom=F_,context='FACES');bm.to_mesh(o.data);bm.free()
    for f in q:print('ROOF',[tuple(round(c,1) for c in v) for v in f])
    z=min(v.z for f in q for v in f);b=Build('flatroof');m=P.M['hallroof']
    for i,f in enumerate(q):b.poly([(v.x,v.y,z+.004*i) for v in f],[tuple(range(len(f)))],m)
    b.obj()
# ── build once, everything that ever stood here
P.ground();P.hall();hallroof();P.tower();P.old();P.around();P.wires();P.gables()
group('metro',P.metro);group('things',P.things);group('stop',P.stop);group('fence',lambda:(P.fence(.6,33,3.3),P.fence(-13,-6.2,8.05)))
M=Mod();M.ground();group('station',M.station);group('works',M.works);group('renew',M.renew);group('planted',M.planted);group('stalls',M.stalls);group('dirt1',lambda:M.dirt('trashA',260,1));group('dirt2',lambda:M.dirt('trashB',560,2))
TR=((-6.8,20),(-5.4,29),(-3.8,38),(-2.2,47),(4.5,49),(12.6,49),(17.2,41),(20.5,33.5),(4.2,27.5));bare=P.M.get('oak0')
def trees(name,cols,h,lv,seed):
    for i,c in enumerate(cols):P.M['oak%d'%i]=P.m(f'oak{name}{i}',c,.8,dirt=.2)
    group(name,lambda:[P.tree(x,y,seed+i,h+(i%3)*.1*h,lv) for i,(x,y) in enumerate(TR)])
GREEN=(0x6f9a42,0x557f36,0x86a84e);trees('sap',GREEN,3.6,.22,70);trees('fall',(0xb07a2c,0x8f6226,0x7d7a34),7.6,.8,70);trees('bare',(0x6a4a2a,0x5a4028,0x4a3a28),7.8,.04,70);trees('big',GREEN,9.4,2.6,70)
leaves=[o for o in bpy.data.objects if o.name.startswith('leaves')]
def oldblock():P.plainhouse(36.1,41.9,-48.7,27,3,0xc7a06a,0x6a5a50,fh=3.3,base=3.6,name='oldblock')
group('oldblock',oldblock);EL['ochre']=[o for o in bpy.data.objects if o.name.startswith('ochre')]
F=[folk(i) for i in range(10)];fo=[]
for i in range(64):
    o=bpy.data.objects.new('fo',F[i%10].data);sc.collection.objects.link(o);fo.append(o)
for o in F:o.hide_render=True
CAR={'old':[0xa9c4c0,0xc4482f,0xe6ddc4,0x3f5f7a,0x8aa05a,0x23262b],'mid':[0x8a2f24,0xc9b27a,0x4a6a8a,0x7a7d80,0x2f4a3a,0xd8d4c8],'new':[0x23262b,0xc9cccc,0x7a1f24,0x3a4a5a,0xe8e8e4,0x55585c]};cars={}
for k,C in CAR.items():
    cars[k]=[]
    for i,c in enumerate(C):
        if k=='new':n0=set(bpy.data.objects);karhu.Karhu.car(P,0,0,0,c,i%2);o=[q for q in bpy.data.objects if q not in n0][0]
        else:o=saloon(P,k,c,van=(i==5))
        cars[k].append(o)
T=tramod.Tram()
TRAM=[T.root,*T.root.children_recursive];[setattr(o,'hide_render',True) for o in bpy.data.objects if o.type=='LIGHT' and o in TRAM];T.root.rotation_euler=(0,0,0)
# so few samples cannot find the tubes under the ceiling: the inside glows evenly instead
for m in bpy.data.materials:
    if m.name.startswith('ttube') or m.name.startswith('lining'):
        for n in m.node_tree.nodes:
            if n.type=='EMISSION' or (n.type=='BSDF_PRINCIPLED' and m.name.startswith('ttube')):
                q=n.inputs.get('Strength') or n.inputs.get('Emission Strength');print('tube',m.name,n.type,q.default_value);q.default_value=min(q.default_value,1.2)
LIN=[]
for m in bpy.data.materials:
    if m.name.startswith('lining'):
        t=m.node_tree;b=next(n for n in t.nodes if n.type=='BSDF_PRINCIPLED');e=t.nodes.new('ShaderNodeEmission');e.inputs[0].default_value=(.62,.50,.33,1);e.inputs[1].default_value=.22;LIN.append(e.inputs[1])
        for l in list(b.outputs[0].links):t.links.new(e.outputs[0],l.to_socket)
# snow lies on whatever faces up
SN=[]
for m in bpy.data.materials:
    if not m.use_nodes:continue
    t=m.node_tree;b=next((n for n in t.nodes if n.type=='BSDF_PRINCIPLED'),None)
    if not b or m.name.startswith(('oak','coat','skin','hair','trou')):continue
    g=t.nodes.new('ShaderNodeNewGeometry');x=t.nodes.new('ShaderNodeSeparateXYZ');t.links.new(g.outputs['Normal'],x.inputs[0]);r=t.nodes.new('ShaderNodeMapRange');r.inputs[1].default_value=.35;r.inputs[2].default_value=.7;t.links.new(x.outputs[2],r.inputs[0]);k=t.nodes.new('ShaderNodeMath');k.operation='MULTIPLY';t.links.new(r.outputs[0],k.inputs[0]);k.inputs[1].default_value=0.;mx=t.nodes.new('ShaderNodeMix');mx.data_type='RGBA';t.links.new(k.outputs[0],mx.inputs[0]);c=b.inputs['Base Color']
    if c.links:t.links.new(c.links[0].from_socket,mx.inputs[6])
    else:mx.inputs[6].default_value=c.default_value
    mx.inputs[7].default_value=(.78,.82,.90,1);t.links.new(mx.outputs[2],c);SN.append((k,.72 if m.name in('gasph','gsett','gslab') else .93))
# dry ground is paler than wet
DRY=[]
for a,col in(('gasph',(.30,.29,.28)),('gsett',(.34,.29,.26)),('gbrick',(.38,.26,.21)),('gslab',(.40,.38,.36)),('mud',(.40,.29,.20))):
    m=P.M.get(a)
    if not m:continue
    t=m.node_tree;b=next(n for n in t.nodes if n.type=='BSDF_PRINCIPLED');c=b.inputs['Base Color'];mx=t.nodes.new('ShaderNodeMix');mx.data_type='RGBA';l=c.links[0].from_socket if c.links else None
    if l:t.links.new(l,mx.inputs[6])
    mx.inputs[7].default_value=(*col,1);t.links.new(mx.outputs[2],c);DRY.append((a,b,mx))
# ── the light: a sun that crosses, a sky, the lamps
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;nt=w.node_tree;bg=nt.nodes['Background'];tc=nt.nodes.new('ShaderNodeTexCoord');sx=nt.nodes.new('ShaderNodeSeparateXYZ');nt.links.new(tc.outputs['Generated'],sx.inputs[0]);cr=nt.nodes.new('ShaderNodeValToRGB');nt.links.new(sx.outputs[2],cr.inputs[0]);nt.links.new(cr.outputs[0],bg.inputs[0]);cr.color_ramp.elements[1].position=.9;cr.color_ramp.elements[0].position=.02
sun=light('SUN',(0,0,60),(1,1,1),1.);sun.data.angle=.02;LA=[light('POINT',(x,y,z),(1.,.56,.22),0,.16) for x,y,z in P.lights];LA+=[light('POINT',(x,y,4.6),(1.,.70,.40),0,.2) for x,y in((3.2,22.),(15.,33.),(-3.,41.))];ME=light('AREA',(18.,23.,2.6),(1.,.80,.52),0,3.,to=(10,20,0));EM=[(m,n,n.inputs['Strength'].default_value) for m in bpy.data.materials if m.use_nodes for n in m.node_tree.nodes if n.type=='EMISSION']
#        name  shown                                        hidden                          cars  n  folk snow wet  clear  sky tint
ERAS=[(1968,('asphalt','station','oldblock'),('ochre',),'old',11,8,0,.0,1.,(1,1,1)),
      (1982,('mud','works','oldblock'),('ochre',),'old',4,9,0,.3,.75,(1,.97,.92)),
      (1984,('metro','things','stop','fence','sap','ochre'),(),'mid',4,34,0,.0,1.,(1,1,1)),
      (1993,('metro','things','stop','fence','fall','ochre','dirt1','leaves'),(),'mid',3,16,0,.6,.35,(.92,.95,1)),
      (2003,('metro','things','stop','fence','fall','ochre','dirt1','dirt2','leaves'),(),'mid',3,26,0,1.,.12,(.80,.86,.95)),
      (2013,('metro','things','stop','fence','bare','ochre','stalls','dirt1'),(),'new',4,24,1,.4,.4,(.95,.98,1.06)),
      (2022,('metro','stop','fence','ochre','renew','big'),(),'new',2,10,0,.1,.85,(1,.99,.95)),
      (2025,('metro','stop','ochre','granite','planted','big'),(),'new',2,40,0,.0,1.,(1.02,1,.96))]
EL['leaves']=leaves
def smooth(a,b,x):t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t)
def pose(f):
    e,i=divmod(f,N);yr,on,off,ck,nc,nf,snow,wet,clear,tint=ERAS[e%len(ERAS)];t=(i+.5)/N;r=random.Random(e*97+5)
    for k,L in EL.items():
        for o in L:o.hide_render=o.type!='LIGHT' and k not in on
    M.digger.rotation_euler=(0,0,math.sin(i*.9)*1.1-.3);M.digger2.rotation_euler=(0,0,2.6+math.sin(i*.8)*.8);M.crane.rotation_euler=(0,0,R(200+i*13))
    # day until .72, then the night in which it changes; the first two pictures are its dawn
    day=smooth(-.02,.10,t)*(1-smooth(.68,.80,t));low=1-math.sin(math.pi*min(1,max(0,(t-.0)/.76)));az=R(75-150*(t/.76));el=R(12+34*(1-low));gold=low**1.5
    sun.rotation_euler=(Vector((math.sin(az)*-math.cos(el),math.cos(az)*.45*math.cos(el)+.1,-math.sin(el)))).to_track_quat('-Z','Y').to_euler();sun.data.color=(1.,.93-.30*gold,.84-.52*gold);sun.data.energy=5.2*day*(.05+.95*clear);sun.data.angle=.02+.5*(1-clear)
    zen=np.array([.23,.36,.62])*clear+np.array([.50,.54,.60])*(1-clear);hor=np.array([.72,.76,.80])*(1-gold*.5)+np.array([1.,.62,.36])*gold*.5;nz,nh=np.array([.016,.022,.046]),np.array([.080,.056,.056]);T_=np.array(tint);cr.color_ramp.elements[1].color=(*(zen*day*T_+nz*(1-day)),1);cr.color_ramp.elements[0].color=(*(hor*day*T_+nh*(1-day)),1);bg.inputs[1].default_value=(.62+.30*(1-clear))*day+1.5*(1-day)
    nl=1-day*.999;modern=yr>=1984
    for q,l in enumerate(LA):l.data.energy=(620 if q<len(P.lights) else 420*modern)*max(0,nl-.25)
    ME.data.energy=300*modern*max(0,nl-.25)
    for m,n,s0 in EM:
        a=m.name;v=s0
        if a.startswith('night'):v=s0*(1.9*nl*(1 if (int(a[5:6] or 0)+i//2)%4 else .15)+.02)
        elif a.startswith(('bulb','globe')):v=s0*(nl*1.2+.02)
        elif a.startswith(('b_','kioski','tubes','in_','home')):v=s0*(.35+1.1*nl)*(.25 if yr==1993 and a.startswith(('kioski',)) else 1)
        n.inputs['Strength'].default_value=v
    for k,mx in SN:k.inputs[1].default_value=snow*mx
    for a,b,mx in DRY:mx.inputs[0].default_value=(1-wet)*(1-snow)*.62
    # who and what is on the square: people walk through, some stay; cars and trams jump from picture to picture
    sit=[(13.9,24.6),(14.6,24.7),(17.9,28.6),(18.8,28.7),(1.9,32.6),(2.7,32.7),(9.4,30),(10.1,30.6),(9.1,31),(21.2,22.4),(20.7,23.4),(21.4,24.6),(-5.6,17),(-4.9,17.6)] if yr in(1993,2003,2013) else [(-3,17),(6,21.4),(0,32.4),(1,32.4),(12,33.8),(4,45.6),(5,45.6)] if yr==2025 else []
    for k,o in enumerate(fo):
        o.hide_render=k>=nf or (nl>.6 and k%3>0)
        if k<len(sit) and k<nf*.6:x,y=sit[k];o.location=(x+math.sin(i*.7+k)*.12,y+math.cos(i*.5+k)*.1,.13);o.rotation_euler=(0,0,k*1.7+math.sin(i*.4+k)*.5);continue
        a=r.random();ph=(r.random()+i*.045*(1 if a<.5 else -1)*(.7+.6*r.random()))%1;kind=k%4
        if kind==0:x,y,h=-13+ph*46,9.8+r.random()*1.0,0
        elif kind==1:u=(21.5,25+r.random()*3);v=(-3+r.random()*8,9.6);x,y=u[0]+(v[0]-u[0])*ph,u[1]+(v[1]-u[1])*ph;h=2.4
        elif kind==2:x,y=-9.2+r.random()*1.4,11+ph*36;h=1.57
        else:x,y=-3.4+r.random()*2.,-9.5+ph*18;h=1.57
        o.location=(x,y,.13 if y>7.8 or y<-9.9 else .01);o.rotation_euler=(0,0,h+(0 if ph<.5 else .1)+R(90))
    for k,L in cars.items():
        for j,o in enumerate(L):
            o.hide_render=k!=ck or j>=nc
            if o.hide_render:continue
            sp=(.23,.31,.19,.27,.35,.22)[j];ph=(r.random()+i*sp)%1;right=j%2==0;o.location=(-60+ph*130 if right else 70-ph*130,-7.6 if right else 5.4,.0);o.rotation_euler=(0,0,0 if right else math.pi)
    for o in extra:o.hide_render=True
    if yr==1968:
        for j,(x,y,h) in enumerate(((-6.6,32.4,90),(-3.9,32.3,90),(1.5,32.4,90),(4.2,32.2,90),(9.6,32.4,90),(-6.6,42.4,90),(-1.2,42.2,90),(6.9,42.4,90),(-1,15.4,2),(3.4,15.5,4),(12.3,32.3,90),(15,42.2,90))):
            if (i//7+j)%5==0:continue
            o=extra[j];o.data=cars['old'][j%5].data;o.hide_render=False;o.location=(x,y,.13);o.rotation_euler=(0,0,R(h))
    ty=[-3.6,-.4][(e+i//10)%2];on_=i%10 in(1,2,3,4,5);x={1:-46,2:-22,3:2,4:2.4,5:30}.get(i%10,0);x=x if ty<-1 else 14-x
    for o in TRAM:
        if o.type=='MESH':o.hide_render=not on_
    T.root.location=(x,ty,0);return yr,wet
extra=[]
for j in range(12):o=bpy.data.objects.new('parked',cars['old'][0].data);sc.collection.objects.link(o);extra.append(o)
for o in bpy.data.objects:
    if o.type=='LIGHT' and o in TRAM:o.hide_render=True
for i,m in enumerate(bpy.data.materials):m.pass_index=i+1
json.dump({m.name:m.pass_index for m in bpy.data.materials},open(HD+'px/mats-eras.json','w'))
cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam'));sc.collection.objects.link(cam);sc.camera=cam;cd=cam.data;cd.clip_end=500;cd.sensor_fit='HORIZONTAL'
CAMS=dict(low=((9.5,-13.5,6.8),-6.5,-2,66),g=((10,-13,9),-7,-4,70),h=((9,-13.5,6.4),-6,-1,64),i=((12,-9,7.5),-12,-5,72),high=((13,-19,20),-8,-15.5,92),a=((11,-17,8.5),-7,-3.5,88),b=((9,-14.5,4.6),-6,1.5,88),c=((6,-11,2.6),-3,5,88),e=((15,-15,6.2),-17,-.5,84))
at,brg,pitch,fov=CAMS[os.environ.get("CAM","low")];d=Vector((math.sin(R(brg))*math.cos(R(pitch)),math.cos(R(brg))*math.cos(R(pitch)),math.sin(R(pitch))));cam.matrix_world=Matrix.Translation(at)@d.to_track_quat('-Z','Y').to_matrix().to_4x4();cd.angle=R(fov)
sc.render.engine='CYCLES';c=sc.cycles;c.samples=spp;c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.max_bounces=3;c.diffuse_bounces=2;sc.render.use_persistent_data=True;sc.render.threads_mode='FIXED';sc.render.threads=int(os.environ.get('THREADS','4'));sc.view_settings.view_transform='Raw';im=sc.render.image_settings;im.media_type='MULTI_LAYER_IMAGE';im.file_format='OPEN_EXR_MULTILAYER';im.color_depth='16';vl=bpy.context.view_layer
for q in('normal','z','diffuse_color','material_index'):setattr(vl,'use_pass_'+q,True)
sc.render.resolution_x,sc.render.resolution_y=int(1240*scale),int(1365*scale)
if os.environ.get('TRAMONLY'):
    pose(FR[0]+0);[setattr(o,'visible_camera',False) for o in bpy.data.objects if o.type=='MESH' and o not in TRAM]
    for o in TRAM:
        if o.type=='MESH':o.hide_render=False
    T.root.location=(float(os.environ['TRAMONLY']),-3.6,0);sc.render.film_transparent=True;cd.angle=2*math.atan(math.tan(R(fov)/2)*2.2);sc.render.resolution_x,sc.render.resolution_y=int(2728*scale),int(1365*scale)
    sc.render.filepath=out+'/tram.exr';bpy.ops.render.render(write_still=True);sys.exit()
for f in FR:
    p=f'{out}/{f:03d}.exr'
    if os.path.exists(p) or os.path.exists(f'{out}/{f:03d}.jpg') or os.path.exists('STOP-ERAS'):continue
    y,_=pose(f);sc.render.filepath=p;bpy.ops.render.render(write_still=True);print('shot',f,y,flush=True)
