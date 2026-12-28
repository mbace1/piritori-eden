# An inner yard in Torkkelinmäki, a wet night in October 2003.  The yard is an educated guess: rendered houses of the 1920s round it, a gateway (porttikongi) to the street, one lamp over a door.
# After our own painting, art-library/locations/era1/location-kallio-courtyard-v05.png, and design/SCENARIO_ATLAS.md: the gateway one can go out by, the lit windows, the envelope of receipts.
from piri import *
import os
from yard import Yard
GX0,GX1=2.6,6.0
def hand(q,k,im):   # the envelope from above: its flap, and what Kello wrote on it: KUITIT 10/2003 (receipts), underlined twice
    w,h=im.size;r=random.Random(4);q.rectangle((0,0,w,h),fill=(224,189,128));q.polygon([(0,0),(w,0),(w*.5,h*.46)],fill=(206,166,102));q.line([(0,0),(w*.5,h*.46),(w,0)],fill=(150,112,62),width=int(h*.012))
    S={'K':[[(0,0),(0,1)],[(.62,0),(0,.55),(.66,1)]],'U':[[(0,0),(.02,.8),(.3,1),(.58,.8),(.6,0)]],'I':[[(.1,0),(.1,1)]],'T':[[(0,.04),(.72,0)],[(.36,.02),(.34,1)]],'1':[[(0,.2),(.2,0),(.2,1)]],'0':[[(.3,0),(.02,.35),(.1,.95),(.42,.95),(.55,.4),(.3,0)]],'/':[[(.4,-.1),(0,1.1)]],'2':[[(0,.2),(.3,0),(.5,.25),(0,1),(.6,.96)]],'3':[[(0,.05),(.45,.1),(.15,.45),(.5,.75),(0,1)]],' ':[]}
    for text,x,y,z,t in(('KUITIT',.12,.50,.22,.017),('10/2003',.34,.79,.115,.011)):
        x*=w;y*=h;z*=h
        for c in text:
            for st in S[c]:
                P=[(x+(a+r.uniform(-.05,.05))*z*.86+(.5-b)*z*.16,y+(b+r.uniform(-.05,.05))*z) for a,b in st];q.line(P,fill=(34,42,74),width=int(h*t*1.6),joint='curve');[q.ellipse((u-h*t*.8,v-h*t*.8,u+h*t*.8,v+h*t*.8),fill=(34,42,74)) for u,v in(P[0],P[-1])]
            x+=z*(.42 if c in'I1' else .84)
def till(q,im,i):
    w,h=im.size;r=random.Random(i+2);q.rectangle((0,0,w,h),fill=(240,234,220));y=h*.05;q.rectangle((w*.2,y,w*.8,y+h*.03),fill=(80,78,80));y+=h*.08
    while y<h*.92:q.rectangle((w*.08,y,w*(.08+r.uniform(.2,.5)),y+h*.014),fill=(110,106,106));q.rectangle((w*.76,y,w*.92,y+h*.014),fill=(110,106,106));y+=h*r.choice((.04,.04,.07))
class Court(Yard):
    LAST={(4.3,7.9):1,(2.65,4.8):2,(7.6,7.9):3,(-.65,4.8):4,(5.95,4.8):5,(1.0,7.9):6}   # the one an upright phone sees best goes last
    def window(s,b,x0,x1,z0,z1,D,kind,fr=None):
        if kind=='open':return
        k=s.LAST.get((round((x0+x1)/2-9,2),z0)) if b.name=='north' else None
        if not k:
            r=s.r.random();Yard.window(s,b,x0,x1,z0,z1,D,kind,fr);return
        # a window that will go dark: k is told to the game through the name of its paint
        w=x1-x0;h=z1-z0;f=s.m('frame',0xe4e0d6,.5,dirt=.1);t=.06;y=D-.06
        for a,c,d,e in((x0,x0+t,z0,z1),(x1-t,x1,z0,z1),(x0,x1,z0,z0+t),(x0,x1,z1-t,z1),(x0,x1,z0+h*.66,z0+h*.66+.07),((x0+x1)/2-.035,(x0+x1)/2+.035,z0,z1)):b.box(a,c,y,D,d,e,f)
        A=[0xf2bd66,0xe8a050,0xf0cf94][k%3];C=[0xb87434,0xa86a3c,0xc48a4c][k%3];b.quad((x0,D,z0),(x1,D,z0),(x1,D,z1),(x0,D,z1),s.lit(f'last{k}',A,[.95,.8,.7][k%3]))
        cu=s.lit(f'lastc{k}',C,.55);dk=s.lit(f'lastd{k}',0x5a3a24,.35);y-=0;yy=D-.012
        if k in(1,5):[b.quad((a,yy,z0+t),(c,yy,z0+t),(c,yy,z1-t),(a,yy,z1-t),cu) for a,c in((x0+t,x0+w*.27),(x1-w*.27,x1-t))]
        if k in(2,6):b.quad((x0+t,yy,z0+h*.55),(x1-t,yy,z0+h*.55),(x1-t,yy,z1-t),(x0+t,yy,z1-t),cu);b.turned([(0,0),(.09,0),(.11,.16),(0,.16)],(x0+w*.3,D-.13,z0+.02),dk,12);[b.pipe([(x0+w*.3,D-.13,z0+.16),(x0+w*.3+a,D-.13,z0+.42+abs(a))],.022,dk,5) for a in(-.13,-.04,.07,.14)]
        if k in(3,4):b.quad((x0+t,yy,z0+t),(x1-t,yy,z0+t),(x1-t,yy,z0+h*.42),(x0+t,yy,z0+h*.42),cu);b.turned([(0,.12),(.17,.12),(.09,.0),(0,.0)],((x0+x1)/2+.18,D-.02,z1-h*.42),dk,16)
    def card(s,name,path):   # a cut-out: a picture with nothing round it
        m=Mat(name);t=m.t.nodes.new('ShaderNodeTexImage');t.image=pic(path);t.extension='CLIP';m.t.links.new(m.n('ShaderNodeTexCoord').outputs['UV'],t.inputs[0]);s.M[name]=m.end(m.n('ShaderNodeMixShader',_0=m.math('GREATER_THAN',t.outputs[1],.5),_1=m.n('ShaderNodeBsdfTransparent',Color=(1,1,1)).outputs[0],_2=m.n('ShaderNodeEmission',Color=t.outputs[0],Strength=.5).outputs[0]));return s.M[name]
    def floor(s):
        Piri.ground(s)
        for o in[o for o in bpy.data.objects if o.name.split('.')[0] in('ground','leaves')]:bpy.data.objects.remove(o)
        b=Build('ground');f=lambda x0,x1,y0,y1,z,m:b.quad((x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z),m)
        f(-9,15,-20,0,.12,s.M['gsett']);f(-9,15,-1.0,0,.13,s.M['gslab']);kb=s.m('kerb',0x8a8478,.7,dirt=.45,scale=.4);[b.box(-9+i*1.0,-8.012+i*1.0,-1.16,-1.0,.05,.165,kb) for i in range(24)];f(-9,-7.9,-20,-1.1,.13,s.M['gslab']);f(13.9,15,-20,-1.1,.13,s.M['gslab']);f(GX0,GX1,0,12,.125,s.M['gsett']);f(-60,70,14.4,60,.10,s.M['gasph']);f(-60,70,12,14.4,.14,s.M['gslab'])
        b.turned([(.32,.0),(.32,.006),(0,.006)],(1.2,-5.4,.12),s.m('drain',0x26282a,.5,.5),24);b.obj()
        q=Build('leaves');r=s.r
        for i in range(150):
            x=r.uniform(-8,14);y=r.choice([r.gauss(-1.0,.35),r.uniform(-15,-1),r.gauss(-1.4,.5)]);a=r.uniform(0,6.28);k=r.uniform(.03,.07);c,d=math.cos(a)*k,math.sin(a)*k;q.poly([(x-c,y-d,.134),(x+d*.5,y-c*.5,.144),(x+c,y+d,.134),(x-d*.5,y+c*.5,.146)],[(0,1,2,3)],s.m('leaf%d'%(i%3),[0x9a5a20,0xb47a2a,0x6e4218][i%3],.7))
        q.obj()
    def wing(s,name,x,y,turn,W,color,extra=(),H=11.4,skip=lambda c,f:False):
        col=s.m('c_'+name,color,.88,dirt=.45,scale=.16);st=s.m('c_base',0x5f5a52,.85,dirt=.5);tr=s.m('c_trim',0x8f8674,.8,dirt=.4);b=s.at(name,x,y,turn);n=int(W/3.3);p=3.3;o=(W-n*p)/2+p/2;holes=list(extra)
        if name=='north':o=.1
        for i in range(n+1):
            c=o+i*p if name!='north' else 10.0-3.3*3+i*3.3
            if c<.9 or c>W-.9:continue
            for f in range(3):
                q=c+(1.65 if name=='north' and f==1 else 0)
                if q>W-.9:continue
                if not skip(q,f):holes.append((q-.58,q+.58,1.7+f*3.1,3.3+f*3.1,'cross'))
            if not skip(c,-1):holes.append((c-.4,c+.4,.34,.80,'slim'))
        s.wall(b,W,H,holes,lambda x,z:st if z<1.05 else col,.2,zcut=(1.05,));s.back(b,W,H,col,name);[b.box(a,c,-.11,0,.98,1.12,tr) for a,c in(((-.02,GX0+8.74),(GX1+9.26,17.8),(18.8,W)) if name=='north' else ((-.02,W+.02),))];b.box(0,W,-.10,0,H-.55,H-.42,tr);s.roof(b,W,H,s.m('c_roof',0x3f4144,.5,.25,dirt=.3),3.0,depth=12)
        for a,c,z0,z1,k in holes:k=='cross' and b.box(a-.07,c+.07,-.09,.04,z0-.08,z0,tr)
        gm=s.m('gutter',0x6a6d6b,.5,.4,dirt=.4)
        for x in(.4,W-.4):b.pipe([(x,-.12,H+.1),(x,-.12,.45),(x,-.2,.26),(x,-.34,.2)],.055,gm,10)
        r=random.Random(len(name)+int(W))
        for i in range(int(W/5)):
            c=2+i*5+r.uniform(-.6,.6);b.box(c-.45,c+.45,3.4,4.1,H+1.7,H+3.5,s.m('c_chim',0x74503e,.9,dirt=.5));b.box(c-.52,c+.52,3.33,4.17,H+3.5,H+3.62,st)
        return b
    def back(s,b,W,H,mat,name):   # the far side of a wing; the gateway goes through one of them
        for x in(0,W):b.quad((x,0,0),(x,12,0),(x,12,H),(x,0,H),mat)
        A=((0,GX0+9,0,H),(GX1+9,W,0,H),(GX0+9,GX1+9,3.45,H)) if name=='north' else ((0,W,0,H),)
        for x0,x1,z0,z1 in A:b.quad((x0,12,z0),(x1,12,z0),(x1,12,z1),(x0,12,z1),mat)
    def houses(s):
        l=lambda x:x+9
        skip=lambda c,f:(f<=0 and l(GX0)-.9<c<l(GX1)+.9) or (f<=0 and abs(c-l(9.3))<1.4)
        b=s.wing('north',-9,0,0,24,0x9c8f78,((l(GX0),l(GX1),0.,3.45,'open'),(l(8.8),l(9.8),.42,2.66,'open')),skip=skip);tr=s.m('c_trim',0x8f8674);dk=s.m('column',0x2c3236,.6);st=s.m('c_base',0x5f5a52)
        for a,c in((GX0-.26,GX0),(GX1,GX1+.26)):b.box(l(a),l(c),-.09,.05,0,3.45,tr)
        b.box(l(GX0)-.30,l(GX1)+.30,-.12,.05,3.45,3.74,tr)
        # the door of stair B, two steps, its lamp
        wd=s.m('c_door',0x6e4a2c,.5,dirt=.3);b.box(l(8.86),l(9.74),.08,.15,.42,2.60,wd);b.quad((l(9.0),.07,1.5),(l(9.6),.07,1.5),(l(9.6),.07,2.4),(l(9.0),.07,2.4),s.lit('stairs',0xf0c078,.8))
        for a in(9.19,9.39):b.box(l(a),l(a)+.03,.05,.075,1.5,2.4,wd)
        b.box(l(8.4),l(10.2),-.95,.0,0,.21,st);b.box(l(8.6),l(10.0),-.55,.0,.21,.42,st);gm=s.m('gutter',0x6a6d6b,.5,.4)
        for x in(8.45,10.15):b.pipe([(l(x),-.9,.21),(l(x),-.9,1.12),(l(x),0,1.36)],.022,gm,8)
        b.box(l(8.7),l(9.9),-.30,.02,2.86,2.92,dk);b.turned([(0,.0),(.09,.02),(.12,.10),(.09,.18),(0,.2)],(l(9.3),-.18,2.64),s.lit('b_lamp',0xffd48c,9.),18)
        b.quad((l(10.02),-.012,1.86),(l(10.34),-.012,1.86),(l(10.34),-.012,2.18),(l(10.02),-.012,2.18),s.picm('c_B',sign_tex('c_B',.32,.32,lambda q,k,im:(q.rectangle((0,0)+im.size,fill=(38,58,96)),q.text((im.width/2,im.height*.52),'B',font=F('BarlowCondensed-Bold',im.height*.86),fill=(236,232,216),anchor='mm')),700),.42));b.obj();light('POINT',(9.3,-.42,2.80),(1.,.66,.32),75,.08)
        s.wing('west',-9,-20,90,20,0x8f8a7c).obj();s.wing('east',15,0,-90,20,0xa08a64).obj()
        s.wing('south',15,-20,180,24,0x8c8678).obj()
        # the gateway, its lamp, the street behind it
        g=Build('gateway');v=s.m('vault',0xb9a684,.85,dirt=.5);x0,x1=GX0,GX1
        for x in(x0,x1):g.quad((x,.1,.1),(x,12,.1),(x,12,3.57),(x,.1,3.57),v)
        g.quad((x0,.1,3.57),(x1,.1,3.57),(x1,12,3.57),(x0,12,3.57),v);lo=s.m('vlow',0x5c5346,.85,dirt=.5)
        for a,c in((x0,x0+.03),(x1-.03,x1)):g.box(a,c,.1,12,.1,1.15,lo)
        for a,c in((x0,x0+.26),(x1-.26,x1)):g.turned([(0,.0),(.20,.0),(.17,.30),(.08,.46),(0,.5)],((a+c)/2,.10,.12),s.m('c_guard',0x3a3c3e,.6,.4,dirt=.4),14)
        for z in(5.,):g.box(x0,x1,z-.14,z+.14,3.30,3.57,v)
        g.box(x1-.28,x1-.02,2.3,3.4,1.25,2.35,s.m('postbox',0x59666a,.4,.4,dirt=.3))
        for i in range(4):
            for j in range(3):g.box(x1-.295,x1-.28,2.36+j*.34,2.66+j*.34,1.30+i*.26,1.52+i*.26,s.m('postdoor',0x7c898c,.4,.4,dirt=.3))
        g.turned([(0,3.55),(.16,3.55),(.17,3.44),(.10,3.36),(0,3.34)],((x0+x1)/2,6.6,0),s.lit('vlamp',0xffdca0,8.),18);g.obj();light('POINT',((x0+x1)/2,6.6,3.1),(1.,.70,.40),150,.12)
        P=s.plainhouse;P(-34,27,0,30,6,0xb79a62,0x4b4a48,shops=True,name='o1');P(-4,27,0,26,6,0xb5a184,0x55595c,shops=True,name='o2');P(22,27,0,30,6,0x9aa277,0x4b4a48,shops=True,name='o3');s.car(5.6,24.8,0,0x57302c,0) if 0 else None
        light('POINT',(3.6,17.5,5.6),(1.,.62,.28),1500,.18)
    def meeting(s):
        # the three, and what lies between us
        c=Build('crew')
        for k,(x,y,h,e) in enumerate(((3.40,-.45,1.80,.0),(5.20,-.20,1.74,.0),(4.42,1.9,1.90,.0))):
            p=HD+f'kin/crew-{k}.png';im=Image.open(p);w=h*im.width/im.height;c.quad((x-w/2,y,.125),(x+w/2,y,.125),(x+w/2,y,.125+h),(x-w/2,y,.125+h),s.card(f'crew{k}',p))
        c.obj()
        e=Build('envelope');pa=s.m('manila',0xe0bd80,.7,dirt=.12);wh=s.m('receipt',0xf2ecdc,.7,dirt=.08);EX,EY=4.03,.30;e.M=Matrix.Translation((EX,EY,.128))@Matrix.Rotation(R(-9),4,'Z')@Matrix.Translation((0,-.135,0))@Matrix.Rotation(R(31),4,'X')@Matrix.Translation((0,.135,0));e.box(-.19,.19,-.135,.135,0,.035,pa);e.poly([(-.19,.135,.036),(.19,.135,.036),(0,-.01,.040)],[(0,1,2)],s.m('manila2',0xc89a58,.7,dirt=.1));e.quad((-.19,-.135,.0366),(.19,-.135,.0366),(.19,.135,.0366),(-.19,.135,.0366),s.picm('envtop',sign_tex('c_env',.38,.27,hand,3200),0.,.8))
        e.M=Matrix.Translation((EX+.02,EY+.10,.125))@Matrix.Rotation(R(-14),4,'Z');e.box(-.125,.125,-.055,.055,0,.072,s.m('brick_',0x8a4a34,.9,dirt=.5));e.box(-.12,.13,-.05,.06,.072,.140,s.m('brick_',0x8a4a34,.9,dirt=.5))
        for i,(x,y,a) in enumerate(((.27,.02,15),(.34,-.14,-34),(.22,.20,8))):e.M=Matrix.Translation((EX+x,EY+y,.140))@Matrix.Rotation(R(a),4,'Z');e.box(-.04,.04,-.10,.10,0,.005,wh);e.quad((-.04,-.10,.0056),(.04,-.10,.0056),(.04,.10,.0056),(-.04,.10,.0056),s.picm('till%d'%i,sign_tex('c_till%d'%i,.08,.20,lambda q,k,im,i=i:till(q,im,i),5000),0.,.8))
        e.obj()
    def things(s):
        os.environ.get('EMPTY') or s.meeting()     # EMPTY=1: the same yard on any other evening
        z=.12;h=Build('rack');gm=s.m('gutter',0x6a6d6b,.5,.4)
        for x in(.2,2.4):h.pipe([(x,-4.1,z),(x,-4.1,z+1.65)],.032,gm,8);h.pipe([(x,-4.9,z),(x,-4.9,z+1.35)],.032,gm,8);h.pipe([(x,-4.1,z+1.1),(x,-4.9,z+1.1)],.024,gm,6)
        h.pipe([(.1,-4.1,z+1.65),(2.5,-4.1,z+1.65)],.032,gm,8);h.pipe([(.1,-4.9,z+1.35),(2.5,-4.9,z+1.35)],.032,gm,8);h.obj().location=(6.6,-5.6,0)
        g=Build('bins');gr=s.m('bin',0x4b5552,.6,dirt=.4);gl=s.m('binlid',0x39423f,.55,dirt=.3)
        for x,y in((-1.9,-.62),(-1.2,-.60),(-.5,-.64),(8.3,-18.9),(9.0,-18.9)):
            q=1 if y>-5 else -1;g.poly([(x-.24,y-.26,z+.12),(x+.24,y-.26,z+.12),(x+.24,y+.24,z+.12),(x-.24,y+.24,z+.12),(x-.29,y-.33,z+.98),(x+.29,y-.33,z+.98),(x+.29,y+.28,z+.98),(x-.29,y+.28,z+.98)],[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],gr);g.box(x-.31,x+.31,y-.36,y+.31,z+.98,z+1.04,gl)
        g.obj()
        # three bicycles would be nice; one, against the wall by the door, without its saddle
        t=Build('oak_none');t.obj() if 0 else None
        w=Build('bench');wd=s.m('c_bench',0x7a5a3a,.8,dirt=.4)
        for y in(-15.2,-15.0,-14.8):w.box(5.0,7.2,y,y+.14,z+.42,z+.47,wd)
        for x in(5.2,6.9):w.box(x,x+.10,-15.2,-14.7,z,z+.42,s.m('c_iron',0x2c3032,.5,.5))
        w.obj()
    def build(s,trees=True):
        s.floor();s.houses();s.things();s.lights=[(4.3,17.5,6.2)];s.sky();light('AREA',(4.3,-.4,3.2),(1.,.88,.66),26,.4,(4.03,.30,0)).visible_glossy=False;light('AREA',(4.3,-9,9),(.45,.58,1.),260,6.,(4.3,-3,0)).visible_glossy=False
