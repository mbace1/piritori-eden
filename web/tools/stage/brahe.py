# The tram stop Urheilutalo on Helsinginkatu, by the Brahe field in Harju, about 2003, a night in October. The same street as piri.py, 600 m west:
# x along the street, y north; the field lies on its north edge, the sports house (1962) west of it. The street map gives the lengths; the houses are a careful guess.
from piri import *
from karhu import Karhu
import piri
class Brahe(Karhu):
    def around(s):
        P=s.plainhouse
        # behind the field, up the slope: the long rows of the twenties
        for i,(x,W,c,f) in enumerate(((-92,30,0xcfa565,5),(-61,26,0xb97a55,5),(-34,28,0xc9b48a,5),(-5,24,0x9aa58a,5),(20,30,0xcfa565,5),(51,26,0xa3a59a,6),(78,34,0xb7a98b,6))):P(x,118+(i%2)*.4,0,W,f,c,0x5d4a42 if i%2 else 0x55595c,w=1.25,h=1.75,name='n%d'%i)
        # and westwards: the street goes on, and so does the town
        for i,(x,W,c,f) in enumerate(((-204,36,0xb7a98b,6),(-166,34,0xc08a62,6),(-130,36,0xa3a59a,6))):P(x,120,0,W,f,c,0x4e4c49,w=1.25,h=1.75,name='nw%d'%i)
        for i,(x,W,c,f) in enumerate(((-70,30,0xc9b48a,6),(-102,32,0xb97a55,6),(-136,34,0xb7a98b,7),(-172,36,0xcfa565,6))):P(x,-20,180,W,f,c,0x4b4a48,fh=3.1,shops=True,w=1.45,h=1.55,rise=2.0,name='sw%d'%i)
        for i,(y,W,c,f) in enumerate(((-62,38,0xa3a59a,7),(13,36,0xc9b48a,6),(50,34,0xb97a55,7),(85,34,0x9aa58a,6))):P(-214,y,90,W,f,c,0x4e4c49,w=1.35,h=1.75,name='ww%d'%i)
        # the east side of the field, end walls to it
        P(72,24,-90,34,6,0xb7a98b,0x4e4c49,fh=3.1,name='e1');P(72,62,-90,40,6,0xc08a62,0x4e4c49,fh=3.1,name='e2')
        # over the street, seen when one turns round (they face north: turn 180)
        for i,(x,W,c,f,k,rf) in enumerate(((-38,30,0xb7a98b,6,'cross',0x4b4a48),(-7,26,0xcfa565,6,'two',0x4b4a48),(20,24,0xa5553c,6,'cross',0x4e4c49),(45,22,0x9aa277,6,'two',0x6a675f),(72,30,0xd9c58c,7,'two',0x6a675f),(108,40,0xa3a59a,7,'two',0x4b4a48),(150,44,0xb7a98b,7,'cross',0x4b4a48))):P(x,-20,180,W,f,c,rf,fh=3.1,shops=True,w=1.45,h=1.55,kind=k,rise=2.0,name='s%d'%i)
        for nm,x,box,tx,bg,fg,gl in(('kuk2',20,(2.4,7.6,2.85,3.5),'KUKKA JA KRANSSI',0x2d4a3a,0xe8dcb4,0),('piz2',20,(13,18.6,2.85,3.55),'PIZZERIA ROMA',0x6a1f22,0xf2d48a,1.3),('suu2',45,(3,8.4,2.85,3.5),'SUUTARI',0x24395c,0xe9e4d4,0),('kah2',45,(13.,18.,2.85,3.55),'KAHVILA',0x3a2a20,0xf2c04a,1.5),('len2',72,(5,11.4,2.85,3.5),'LEMMIKKITARVIKE',0xd8cfa8,0x7a1f2a,0),('gri2',72,(18,23.5,2.85,3.55),'GRILLI 24',0x7a1f1a,0xf6e2a8,1.6)):s.board(nm,x,-20,180,box,tx,bg,fg,.40,gl)
    # ── the sports house: a long pale box of the sixties, bands of glass, its name in letters on the roof
    def sports(s):
        b=s.at('sports',-150,16,0);W,D,H=68,46,11.5;pl=s.m('spale',0xb9b19c,.85,dirt=.35,scale=.3);dk=s.m('sdark',0x4a4d4c,.7,dirt=.3);cu=s.m('scap',0x55685f,.6,dirt=.3);li=s.lit('in_sport',0xffd998,1.15);l2=s.lit('in_pool',0xb8dccb,.8)
        b.box(0,W,0,D,0,H,pl);b.box(-.3,W+.3,-.3,D+.3,H,H+.55,cu)
        b.quad((2,-.03,.6),(W-6,-.03,.6),(W-6,-.03,3.4),(2,-.03,3.4),li);b.quad((W+.03,4,5.2),(W+.03,D-3,5.2),(W+.03,D-3,8.6),(W+.03,4,8.6),li);b.quad((2,-.03,5.6),(W-2,-.03,5.6),(W-2,-.03,8.2),(2,-.03,8.2),l2);b.quad((W+.03,8,.7),(W+.03,D-10,.7),(W+.03,D-10,3.0),(W+.03,8,3.0),l2)
        for i in range(33):x=2+i*(W-4)/32;b.box(x-.07,x+.07,-.09,-.02,.6,8.3,dk)
        for i in range(20):y=4+i*(D-7)/19;b.box(W+.02,W+.09,y-.07,y+.07,.6,8.7,dk)
        for z in(.55,3.4,5.15,8.6):b.box(0,W,-.1,-.02,z,z+.12,dk);b.box(W+.02,W+.1,2,D-2,z,z+.12,dk)
        b.box(W-1,W+3,D-9,D-6.6,3.1,3.3,cu);b.obj();s.letters('URHEILUTALO',-82-.2,22,90,0,0,H+.75,2.0,0xe0c69a)
    # ── over its roof, on its own hill, the wheel of the amusement park, lit for the last weekend of the season
    def wheel(s):
        b=Build('wheel');c=np.array((-430.,92.,86.));r=15.;st=s.m('pole',0x6d7274,.5,.4);L=[s.lit('bulbw%d'%i,q,p) for i,(q,p) in enumerate(((0xffd27a,5.),(0xff6a4a,4.),(0x7fd0ff,3.)))];d=np.array((-.18,1.,0));d/=np.linalg.norm(d);u=np.array((0,0,1.));P=lambda a,q:c+(d*math.cos(a)+u*math.sin(a))*q
        for q in(r,r-1.3):b.pipe([P(a,q) for a in np.linspace(0,6.2832,49)],.22,st,6)
        for i in range(20):
            a=i*6.2832/20+.1;b.pipe([c,P(a,r)],.10,st,4);p=P(a,r);b.turned([(0,-2.4),(1.1,-2.1),(1.1,-1.0),(0,-.3)],tuple(p),L[1] if i%2 else L[0],10)
            for t in(.35,.6,.85):b.turned([(0,-.32),(.32,0),(0,.32)],tuple(P(a,r*t)),L[(i+int(t*10))%3],6)
        for q in(-7,7):b.pipe([c,c+d*q-u*(c[2]-30)],.5,st,6)
        b.obj();h=Build('hill');g=s.m('lhill',0x23281f,.95);h.turned([(190,0),(150,14),(80,26),(0,30)],(-470,120,-1),g,40);h.obj()
    # ── the field: wet sand, its lines, two goals, the masts with their lamps, and the fence along the street
    def field(s):
        X0,X1,Y0,Y1=-76,66,12.6,110;b=Build('ground');b.quad((X0,Y0,.126),(X1,Y0,.126),(X1,Y1,.126),(X0,Y1,.126),s.M['gbrick']);ln=s.m('paint',0xd2cfc6,.6);z=.132
        f=lambda x0,x1,y0,y1:b.quad((x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z),ln)
        for x in(-66,56,-5.05):f(x,x+.12,22,100)
        for y in(22,99.9):f(-66,56,y,y+.12)
        b.obj();g=Build('goals');w=s.m('goal',0xdedacb,.5)
        for x,k in((-65.9,-1),(56,1)):
            for y in(57.3,64.6):g.pipe([(x,y,.12),(x,y,2.56)],.06,w,8);g.pipe([(x,y,2.56),(x+k*1.0,y,2.45),(x+k*1.9,y,.14)],.03,w,6)
            g.pipe([(x,57.3,2.56),(x,64.6,2.56)],.06,w,8)
        # a small goal pushed up against the fence for the winter, and the hut of the ice people
        for y in(15.6,):g.pipe([(-13,y,.12),(-13,y,2.1),(-8,y,2.1),(-8,y,.12)],.05,w,8);g.pipe([(-13,y,2.1),(-13,y+1.2,.12),(-8,y+1.2,.12),(-8,y,2.1)],.03,w,6)
        h=s.m('hut',0x7a3a2c,.8,dirt=.4);g.box(20,28,96,101,.1,3.1,h);g.box(19.6,28.4,95.6,101.4,3.1,3.35,s.m('hutroof',0x3a3d3d,.7));g.box(21,23,95.9,96,.9,2.3,s.lit('in_hut',0xffcf86,1.1));g.obj()
        m=s.m('pole',0x6d7274,.5,.4);bl=s.lit('bulbf',0xfff0d2,16.)
        for x,y,a in((-52,17,0),(-5,17,0),(42,17,0),(-52,105,180),(-5,105,180),(42,105,180)):
            c=Build('mast');c.M=Matrix.Translation((x,y,.12))@Matrix.Rotation(R(a),4,'Z');c.turned([(.17,0),(.10,14.5),(0,14.5)],(0,0,0),m,12);c.box(-1.7,1.7,-.06,.06,14.2,14.34,m);c.box(-1.7,1.7,-.06,.06,14.95,15.09,m)
            for i in range(4):
                for zz in(14.1,14.9):q=-1.35+i*.9;c.poly([(q-.28,.10,zz+.36),(q+.28,.10,zz+.36),(q+.28,.36,zz-.02),(q-.28,.36,zz-.02)],[(0,1,2,3),(3,2,1,0)],bl);c.box(q-.30,q+.30,-.05,.09,zz-.05,zz+.40,s.m('lamphead',0x3a3d3d,.6))
            c.obj();light('SPOT',(x,y+(.9 if a==0 else -.9),14.6),(1.,.90,.72),30000,.5,(x*.8,60,0),spot_size=1.9,spot_blend=.8)
        n=Build('fence2');gm=s.m('fencegreen',0x3a4d42,.5,.3,dirt=.3);wi=s.m('wire',0x17181a,.6);y=11.6
        for i in range(48):
            x=X0+i*3.02
            if -2.2<x<.6:continue
            n.turned([(.035,0),(.035,3.05),(0,3.08)],(x,y,.12),gm,8)
        for a,e in((X0,-2.3),(1.0,X1)):
            for zz in(3.1,.25,1.65):n.pipe([(a,y,zz),(e,y,zz)],.022,gm,6)
            for zz in np.arange(.55,3.0,.31):n.pipe([(a,y,zz),(e,y,zz)],.0055,wi,4)
        for x in(-2.3,-.65,1.0):n.turned([(.045,0),(.045,2.5),(0,2.54)],(x,y,.12),gm,10)   # the gate, shut for the night
        for a,e in((-2.25,-.70),(-.60,.95)):
            for zz in(.30,1.35,2.50):n.pipe([(a,y,zz),(e,y,zz)],.022,gm,6)
            for zz in np.arange(.55,2.45,.31):n.pipe([(a,y,zz),(e,y,zz)],.0055,wi,4)
        n.box(-.80,-.52,y-.05,y+.05,1.18,1.42,gm);n.pipe([(-2.3,y,3.1),(1.0,y,3.1)],.022,gm,6)
        # a board with the field's name at its gate
        n.obj();s.board('brahe',1.0,11.52,0,(.3,3.5,1.35,2.2),'BRAHENKENTTÄ',0x2c4b63,0xe6ddc2,.42)
    def island(s):   # the stop: a long narrow platform between the rails and the cars, its shelter, its timetable, a bin
        kerb=s.M['kerb'];b=Build('stop');b.box(-6,40,1.0,3.5,-.1,.17,kerb);b.quad((-6,1.28,.172),(40,1.28,.172),(40,3.3,.172),(-6,3.3,.172),s.M['gslab']);b.quad((-6,1.12,.1725),(40,1.12,.1725),(40,1.3,.1725),(-6,1.3,.1725),s.m('edgeline',0xd8d2c0,.6,dirt=.4,scale=.6));b.obj()
        st=s.m('shelter',0x3f474b,.4,.6,dirt=.2);g=Build('shelter');x0,x1=1.7,5.9;y0,y1=1.75,3.1
        for x in(x0,(x0+x1)/2,x1):g.box(x-.045,x+.045,y1-.05,y1+.04,.17,2.55,st)
        for x in(x0,x1):g.box(x-.045,x+.045,y0,y0+.09,.17,2.55,st)
        g.box(x0-.25,x1+.25,y0-.25,y1+.18,2.53,2.66,st);g.box(x0,x1,y1-.02,y1+.02,.42,.48,st);g.box(x0,x1,y1-.02,y1+.02,1.42,1.46,st)
        for i in range(3):g.box(x0+1.0,x1-.2,y1-.52+i*.15,y1-.40+i*.15,.60,.64,s.m('bench',0x7d5a38,.7))
        for x in(x0+1.2,x1-.45):g.box(x,x+.05,y1-.5,y1-.1,.17,.60,st)
        g.box(x0+.3,x1-.3,(y0+y1)/2-.06,(y0+y1)/2+.06,2.48,2.53,s.lit('tubes',0xffeccb,3.2))
        # the end wall: a poster in a lit case, turned to whoever comes along the platform
        def ad(q,k,im):
            W,H=im.size;q.rectangle((0,0,W,H),fill=(44,72,92));q.ellipse((W*.2,H*.13,W*.8,H*.13+W*.6),fill=(232,186,92))
            for i in range(9):y=H*(.50+i*.035);q.line([(W*(.05+.1*t),y+math.sin(t*1.7+i)*H*.008) for t in range(10)],fill=(94,134,150),width=int(W*.018))
            q.polygon([(W*.30,H*.50),(W*.72,H*.50),(W*.64,H*.57),(W*.38,H*.57)],fill=(236,228,206));q.polygon([(W*.50,H*.24),(W*.50,H*.49),(W*.70,H*.49)],fill=(236,228,206));q.text((W/2,H*.88),'SAARISTOON',font=F('BarlowCondensed-Bold',H*.085),fill=(236,228,206),anchor='mm')
        g.box(x1-.07,x1+.07,y0+.12,y1-.10,.45,2.30,st);yy0,yy1=y0+.19,y1-.17;g.quad((x1+.075,yy0,.55),(x1+.075,yy1,.55),(x1+.075,yy1,2.22),(x1+.075,yy0,2.22),s.picm('b_ad',sign_tex('b_ad',1.0,1.67,ad,420),.95));g.obj()
        # the yellow sign on its pole, the timetable under it
        def d(q,k,im):
            W,H=im.size;q.rectangle((0,0,W,H),fill=(236,190,46));q.rectangle((0,H*.62,W,H),fill=(244,240,228));q.rounded_rectangle((W*.28,H*.07,W*.72,H*.36),18,fill=(24,24,24));q.rectangle((W*.34,H*.13,W*.66,H*.23),fill=(236,190,46));q.line((W*.36,H*.42,W*.64,H*.42),fill=(24,24,24),width=int(W*.03));q.text((W*.5,H*.53),'Urheilutalo',font=F('Barlow-SemiBold',H*.10),fill=(24,24,24),anchor='mm')
            for i,(t,c) in enumerate((('3B',(24,24,24)),('8',(24,24,24)))):q.text((W*(.3+.4*i),H*.81),t,font=F('Barlow-SemiBold',H*.26),fill=c,anchor='mm')
        def tt(q,k,im):
            W,H=im.size;q.rectangle((0,0,W,H),fill=(238,234,220));q.rectangle((0,0,W,H*.16),fill=(236,190,46));q.text((W*.5,H*.08),'3B    8',font=F('Barlow-SemiBold',H*.11),fill=(24,24,24),anchor='mm');r=random.Random(5)
            for i in range(17):
                y=H*(.20+i*.045);q.rectangle((W*.06,y,W*.13,y+H*.022),fill=(40,40,40))
                for j in range(r.randrange(4,9)):q.rectangle((W*(.18+j*.09),y,W*(.235+j*.09),y+H*.018),fill=(120,118,112))
        m=Build('stopsign');px,py=7.1,2.95;m.turned([(.035,0),(.035,2.86)],(px,py,.17),s.m('pole',0x6d7274),12)
        for sg in(1,-1):
            a,c=(px-.02-.62,px-.02) if sg>0 else (px-.02,px-.02-.62);m.quad((a,py-sg*.03,2.10),(c,py-sg*.03,2.10),(c,py-sg*.03,2.76),(a,py-sg*.03,2.76),s.picm('b_stop2',sign_tex('b_stop2',.62,.66,d,620),.35))
        m.box(px-.23,px+.23,py-.05,py+.03,1.12,1.86,s.m('shelter',0x3f474b));m.quad((px-.20,py-.055,1.16),(px+.20,py-.055,1.16),(px+.20,py-.055,1.82),(px-.20,py-.055,1.82),s.picm('b_tt',sign_tex('b_tt',.40,.66,tt,900),.35));m.box(px-.23,px+.23,py-.09,py+.03,1.86,1.90,s.m('shelter',0x3f474b))
        for sg in(1,):m.quad((px+.24,py-.045,1.16),(px+.24,py+.025,1.16),(px+.24,py+.025,1.82),(px+.24,py-.045,1.82),s.m('shelter',0x3f474b))
        m.turned([(.17,.45),(.20,.47),(.20,1.0),(.21,1.02),(.14,1.10),(0,1.12)],(px+.55,py,.17),s.m('bin',0x1f5a45,.55,dirt=.3),20);m.turned([(.03,0),(.03,.46)],(px+.55,py,.17),s.m('column',0x33403a,.6),8);m.obj();light('AREA',((x0+x1)/2,(y0+y1)/2,2.46),(1.,.88,.66),60,1.6,((x0+x1)/2,(y0+y1)/2,0));light('AREA',(x1+.14,(y0+y1)/2,1.4),(.75,.86,1.),9,.9,(x1+3,(y0+y1)/2,1.2))
    def build(s,trees=True):
        s.ground_=Piri.ground;Piri.ground(s);s.field();s.around();s.sports();s.wheel();Piri.wires(s);s.island()
        for i,(x,c,k) in enumerate(((-21,0x7d2f28,0),(-14.6,0xb9b7ac,1),(12.4,0x3d5a72,1),(18.6,0x8c8a80,0),(24.9,0x2f4a3c,0),(33,0xb39a5a,1),(-34,0x4a4a4e,0))):s.car(x,6.55,180,c,k)
        for i,(x,c,k) in enumerate(((-9,0x5a6672,1),(4,0x8a3a2a,0),(26,0xc2bfae,1),(33,0x2c3d52,0),(52,0x6d6a5e,0))):s.car(x,-8.7,0,c,k)
        # rowans and birches at the edge of the field
        for i,(x,y) in enumerate(((-30,10.3),(-19,10.3),(8.6,10.3),(20.4,10.3),(31.5,10.3),(43,10.3))):s.tree(x,y,170+i,6.6+(i%3)*.6,.75)
        s.sky()
        for o in list(bpy.data.objects):      # the square's own lamps are not here
            if o.name.startswith('parklamp') or (o.type=='LIGHT' and (abs(o.location.z-5.2)<1e-3 or (abs(o.location.x-18)<1e-3 and abs(o.location.y-23)<1e-3))):bpy.data.objects.remove(o)
