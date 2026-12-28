# The McCormicks' service yard behind their bar, by the Linjat, a wet October night in 2003. The family and the yard are invented; brick, kegs, crates, the lamp over the
# door and the way out to the street are art-library/locations/era1/location-kallio-service-yard-v01.png, corrugated doors and the work light design/CAMERA_AND_SCENES.md.
# What makes it a Helsinki yard: rendered houses round it, a gateway through one, the rack where carpets are beaten, grey bins on wheels.  The back of the bar is y = 0, the yard y < 0.
from piri import *
from karhu import Karhu
from jade import van
class Yard(Karhu):
    def window(s,b,x0,x1,z0,z1,D,kind,fr=None):
        if kind!='open':Piri.window(s,b,x0,x1,z0,z1,D,kind,fr)
    def brick(s,name,a,c,mortar):
        if name in s.M:return s.M[name]
        m=Mat(name);x=m.n('ShaderNodeSeparateXYZ',Vector=m.pos());v=m.n('ShaderNodeCombineXYZ',X=m.math('ADD',x.outputs[0],x.outputs[1]),Y=x.outputs[2],Z=0.).outputs[0]
        t=m.n('ShaderNodeTexBrick',Vector=v,Color1=lin(a),Color2=lin(c),Mortar=lin(mortar),Scale=1.,Mortar_Size=.009,Mortar_Smooth=.0,Bias=-.2,Brick_Width=.285,Row_Height=.085)
        g=m.tex('grime.png',m.scaled(m.pos(),.3),True);g.projection='BOX';g.projection_blend=.3;col=m.mix(m.math('MULTIPLY',m.math('SUBTRACT',1.,g.outputs[0]),.55),t.outputs[0],[q*.35 for q in lin(a)])
        s.M[name]=m.end(m.bsdf(Base_Color=col,Roughness=.85));return s.M[name]
    def floor(s):
        Piri.ground(s)
        for o in[o for o in bpy.data.objects if o.name.split('.')[0] in('ground','leaves')]:bpy.data.objects.remove(o)
        b=Build('ground');f=lambda x0,x1,y0,y1,z,m:b.quad((x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z),m)
        f(-3,16,-14,0,.12,s.M['gasph']);f(-3,16,-.75,0,.125,s.M['gsett']);f(7.7,11.1,-26,-14,.12,s.M['gsett']);f(-80,90,-60,-26,.10,s.M['gasph']);f(-80,90,-29,-26,.13,s.M['gslab']);f(-60,80,0,60,.10,s.M['gasph'])
        b.box(3.7,5.9,-1.15,0,.12,.27,s.m('ystep',0x86827a,.85,dirt=.5))
        b.turned([(.30,.0),(.30,.006),(0,.006)],(8.2,-6.6,.12),s.m('drain',0x26282a,.5,.5),24);b.obj()
        q=Build('leaves');r=s.r
        for i in range(120):
            x=r.uniform(-2,15);y=r.choice([r.gauss(-.6,.3),r.uniform(-13,-1),r.gauss(-13.3,.3)]);a=r.uniform(0,6.28);k=r.uniform(.03,.07);c,d=math.cos(a)*k,math.sin(a)*k;q.poly([(x-c,y-d,.130),(x+d*.5,y-c*.5,.14),(x+c,y+d,.130),(x-d*.5,y+c*.5,.142)],[(0,1,2,3)],s.m('leaf%d'%(i%3),[0x9a5a20,0xb47a2a,0x6e4218][i%3],.7))
        q.obj()
    def bar(s):
        W,H=16.4,7.6;br=s.brick('ybrick',0x745244,0x634538,0x84786a);br2=s.brick('ybrick2',0x5e4438,0x503a30,0x70675c);st=s.m('ystone',0x8d8880,.85,dirt=.5);dk=s.m('column',0x2c3236,.6);b=s.at('bar',-1.4,0,0)
        # local x = x+1.4 : barred window, door, a glass case, the wide hatch
        HO=[(1.7,3.2,1.25,2.45,'open'),(5.7,6.8,.15,2.30,'open'),(9.0,12.6,.05,2.75,'open')]+[(c-.6,c+.6,4.6,6.1,'cross') for c in(2.4,6.2,9.6,13.4)]
        s.wall(b,W,H,HO,lambda x,z:br2 if z<.9 else br,.24,zcut=(.9,));s.side(b,W,H,br2);s.roof(b,W,H,s.m('yroof',0x3a3d40,.5,.2,dirt=.3),2.4,depth=10)
        for x0,x1,z0,z1,k in HO:b.box(x0-.08,x1+.08,-.022,.02,z1+.002,z1+.22,br2);(k!='open' or x0<2) and b.box(x0-.06,x1+.06,-.10,.05,z0-.09,z0,st)
        b.box(0,W,-.05,0,3.55,3.72,br2);gm=s.m('gutter',0x6a6d6b,.5,.4,dirt=.4)
        for x in(.25,8.35,W-.3):
            b.pipe([(x,-.12,H+.2),(x,-.12,.50),(x,-.18,.32),(x,-.32,.22)],.052,gm,10)
            for z in(1.6,4.2,6.4):b.turned([(.052,0),(.07,0),(.07,.05),(.052,.05)],(x,-.12,z),gm,12)
        # steel door: two panels, a kick plate, a handle, a peephole; its frame
        dg=s.m('ydoor',0x5f6e68,.45,.2,dirt=.45,scale=.3);b.box(5.78,6.72,.06,.12,.15,2.22,dg)
        for z0,z1 in((.50,1.08),(1.26,2.06)):
            for x0,x1,q0,q1 in((5.90,6.60,z0,z0+.03),(5.90,6.60,z1-.03,z1),(5.90,5.93,z0,z1),(6.57,6.60,z0,z1)):b.box(x0,x1,.040,.0595,q0,q1,s.m('ydoorline',0x46534e,.5,.2,dirt=.3))
        b.box(5.80,6.70,.045,.06,.17,.42,s.m('kick',0x8d9190,.35,.7,dirt=.4));b.box(6.60,6.66,.0,.05,1.02,1.22,gm);b.pipe([(6.63,.04,1.16),(6.63,-.03,1.16),(6.50,-.03,1.16)],.012,gm,6)
        for a,c in((5.66,5.78),(6.72,6.84)):b.box(a,c,-.034,.12,.15,2.22,dk)
        b.box(5.66,6.84,-.034,.12,2.221,2.36,dk)
        # the bulb in its cage over the door
        b.pipe([(6.25,0,2.86),(6.25,-.22,2.92),(6.25,-.30,2.84)],.018,dk,6);b.turned([(.0,2.86),(.05,2.86),(.13,2.78),(.14,2.74),(.0,2.77)],(6.25,-.30,0),dk,18)
        # bars before the window of the back room
        for i in range(6):b.box(1.86+i*.235,1.885+i*.235,-.06,-.035,1.18,2.52,dk)
        for z in(1.40,2.28):b.box(1.62,3.28,-.055,-.035,z,z+.03,dk)
        # the wide opening: a corrugated door rolled two thirds up, rails, a rubber edge
        cor=s.m('corr',0x6f7f86,.4,.4,dirt=.45,scale=.4)
        for i in range(12):
            z=1.86+i*.075;b.poly([(9.0,.02,z),(12.6,.02,z),(12.6,-.025,z+.0375),(9.0,-.025,z+.0375),(12.6,.02,z+.075),(9.0,.02,z+.075)],[(0,1,2,3),(3,2,4,5)],cor)
        b.box(9.0,12.6,-.03,.03,1.79,1.87,s.m('yellowedge',0xb8902e,.6,dirt=.4));b.box(8.86,12.74,-.10,.10,2.75,3.12,dk)
        for a,c in((8.90,9.03),(12.57,12.70)):b.box(a,c,-.05,.06,.05,2.8,dk)
        b.obj();bulb=s.at('ybulb',4.85,-.30,0);bulb.turned([(0,2.77),(.045,2.75),(.062,2.68),(.045,2.61),(0,2.59)],(0,0,0),s.lit('ybulbm',0xffd08a,16.),16);bulb.obj();light('POINT',(4.85,-.42,2.78),(1.,.66,.32),95,.06)
        # the photograph behind glass, by the door: the whole family before the bar, 1979
        def foto(q,k,im):
            W,H=im.size;q.rectangle((0,0,W,H),fill=(228,214,184));q.rectangle((W*.07,H*.08,W*.93,H*.84),fill=(150,128,96));q.rectangle((W*.07,H*.08,W*.93,H*.40),fill=(98,76,56));q.rectangle((W*.12,H*.14,W*.88,H*.27),fill=(46,70,54));q.text((W*.5,H*.205),"McCORMICK'S",font=F('BarlowCondensed-Bold',H*.12),fill=(232,214,160),anchor='mm')
            for i,(x,h,c) in enumerate(((.16,.30,(62,56,52)),(.27,.36,(120,84,60)),(.38,.33,(70,82,92)),(.50,.40,(48,44,44)),(.62,.35,(132,60,50)),(.73,.38,(84,92,70)),(.84,.29,(150,124,84)))):
                y=H*(.86-h);X=x*W;r=W*.038;q.rounded_rectangle((X-r*1.5,y+r*1.7,X+r*1.5,H*.84),int(r*.7),fill=c);q.ellipse((X-r,y,X+r,y+r*2.2),fill=(214,176,140));q.pieslice((X-r*1.1,y-r*.2,X+r*1.1,y+r*1.8),180,360,fill=((150,64,34) if i%2 else (60,42,30)))
            q.text((W*.5,H*.92),'1979',font=F('BarlowCondensed-SemiBold',H*.09),fill=(90,70,50),anchor='mm')
        c=s.at('case',0,0,0);c.box(5.86,6.86,-.09,0,1.30,2.10,dk);c.quad((5.92,-.095,1.36),(6.80,-.095,1.36),(6.80,-.095,2.04),(5.92,-.095,2.04),s.picm('y_foto',sign_tex('y_foto',.88,.68,foto,900),.42));c.box(5.84,6.88,-.16,0,2.10,2.15,dk);c.obj()
    # what one sees in the two lit openings: painted, a little out of focus. Three relatives and one invoice; the back room with its shelf
    def rooms(s):
        from PIL import ImageFilter
        def hatch(q,k,im):
            W,H=im.size;q.rectangle((0,0,W,H),fill=(226,164,84));q.rectangle((0,H*.74,W,H),fill=(120,78,48));q.rectangle((0,H*.725,W,H*.75),fill=(80,52,34))
            for x in(.03,.80):
                for j in range(4):
                    y=H*(.20+j*.145);q.rectangle((W*x,y,W*(x+.17),y+8),fill=(80,52,34))
                    for i in range(7):q.rounded_rectangle((W*(x+.008+i*.023),y-46-(i*13%3)*7,W*(x+.024+i*.023),y),4,fill=((92,58,34),(58,84,58),(196,178,136),(140,60,44))[(i+j)%4])
            q.rectangle((W*.44,0,W*.56,H*.05),fill=(255,246,214))
            for n,x,tall,flip in(('anne-1',.27,1.60,0),('mei-lan-1',.66,1.70,1),('clerk-1',.475,1.74,0)):   # three relatives against the light; one of them has the invoice.  Drawings of ours nobody wears in the game
                p=Image.open(HD+f'kin/{n}.png').convert('RGBA');p=p.crop(p.getbbox());p=p.transpose(Image.FLIP_LEFT_RIGHT) if flip else p;h=int(H*(tall/2.8));p=p.resize((int(p.width*h/p.height),h),Image.LANCZOS);a=np.asarray(p).astype('f4');c=a[...,:3]
                g=c.mean(-1,keepdims=True)/255;d=np.array([52,30,22])+g**1.4*np.array([92,58,40])
                if n=='clerk-1':yy,xx=np.mgrid[0:a.shape[0],0:a.shape[1]];m=((c.min(-1)>150)&(yy>h*.28)&(yy<h*.46)).astype('f4')[...,None];d=d*(1-m)+np.array([255,244,214])*m
                e=Image.fromarray(np.dstack([d,a[...,3]]).clip(0,255).astype('u1'),'RGBA');im.paste(e,(int(W*x-e.width/2),int(H*.985-h)),e)
        def back(q,k,im):
            W,H=im.size;q.rectangle((0,0,W,H),fill=(214,146,70));q.rectangle((0,H*.70,W,H),fill=(104,66,42));q.rectangle((W*.08,H*.30,W*.92,H*.34),fill=(84,54,34))
            for i in range(11):q.rounded_rectangle((W*(.11+i*.073),H*(.12+(i*7%3)*.03),W*(.155+i*.073),H*.30),5,fill=((58,84,58),(120,66,36),(200,182,140))[i%3])
            q.ellipse((W*.66,H*.44,W*.82,H*.62),fill=(240,230,200),outline=(60,40,30),width=8)
        def pic_(n,w,h,fn,p):
            f=sign_tex(n,w,h,fn,330);im=Image.open(f).filter(ImageFilter.GaussianBlur(1.6));im.save(f);return s.picm(n,f,p)
        b=s.at('rooms',-1.4,0,0);b.quad((8.9,.9,.0),(12.7,.9,.0),(12.7,.9,2.8),(8.9,.9,2.8),pic_('y_hatch',3.8,2.8,hatch,.95));b.quad((1.7,.16,1.25),(3.2,.16,1.25),(3.2,.16,2.45),(1.7,.16,2.45),pic_('y_back',1.5,1.2,back,.8))
        w=s.m('yin',0x9a6a3c,.8);b.quad((9.0,.1,.04),(12.6,.1,.04),(12.6,.9,.04),(9.0,.9,.04),s.m('yfl',0x6a4a34,.6));b.quad((9.0,.1,.0),(9.0,.9,.0),(9.0,.9,2.8),(9.0,.1,2.8),w);b.quad((12.6,.1,.0),(12.6,.9,.0),(12.6,.9,2.8),(12.6,.1,2.8),w);b.obj()
        light('AREA',(9.4,-.08,1.1),(1.,.70,.36),120,1.7,(9.4,-3.5,.1)).visible_glossy=False
    def things(s):
        z=.12;st=s.m('keg',0xa8adae,.32,.75,dirt=.45,scale=.4);dk=s.m('kegd',0x4c5254,.5,.5);b=Build('kegs');r=random.Random(8)
        def keg(x,y,z0):
            b.turned([(0,.03),(.17,.03),(.19,.0),(.20,.02),(.20,.07),(.185,.09),(.198,.18),(.205,.20),(.198,.22),(.198,.37),(.205,.39),(.198,.41),(.185,.50),(.20,.52),(.20,.58),(.19,.59),(.178,.58),(.178,.53),(0,.52)],(x,y,z0),st,24);b.turned([(.04,.52),(.04,.55),(0,.55)],(x,y,z0),dk,12)
        for x,y in((12.05,-.36),(12.5,-.34),(12.95,-.38),(12.3,-.80),(12.78,-.82),(13.4,-.45)):keg(x,y,z)
        for x,y in((12.28,-.40),(12.74,-.40)):keg(x,y,z+.60)
        b.obj()
        # crates; the mended bat leans on them, with tape round its handle
        c=Build('crates');wd=[s.m('crate%d'%i,q,.8,dirt=.35,scale=.3) for i,q in enumerate((0x9a7448,0x8a673e,0xa98252))]
        def crate(x,y,z0,w,d,h,a):
            c.M=Matrix.Translation((x,y,z0))@Matrix.Rotation(a,4,'Z');c.box(.02,w-.02,.02,d-.02,.02,h-.02,wd[1])
            for sx in(0,w-.07):
                for sy in(0,d-.07):c.box(sx,sx+.07,sy,sy+.07,0,h,wd[0])
            for q in(0,h-.09):c.box(0,w,-.02,.0,q,q+.09,wd[2]);c.box(-.02,0,0,d,q,q+.09,wd[2]);c.box(w,w+.02,0,d,q,q+.09,wd[2])
            c.poly([(.07,-.018,.09),(.16,-.018,.09),(w-.07,-.018,h-.09),(w-.16,-.018,h-.09)],[(0,1,2,3)],wd[0]);c.M=Matrix.Identity(4)
        crate(2.55,-.72,z,.74,.62,.62,.04);crate(1.72,-.70,z,.70,.60,.60,-.05);crate(2.18,-.68,z+.62,.66,.56,.52,.10);c.obj()
        t=Build('bat');M=Matrix.Translation((3.52,-.62,z))@Matrix.Rotation(math.radians(-13),4,'Y')@Matrix.Rotation(math.radians(-9),4,'X');t.M=M;t.turned([(0,0),(.030,.01),(.034,.05),(.034,.30),(.026,.46),(.016,.62),(.014,.78),(.022,.80),(.022,.82),(0,.83)],(0,0,0),s.m('batwood',0xc79a58,.5,dirt=.3),18);t.turned([(.0175,.50),(.0245,.50),(.0165,.70),(.0165,.70)],(0,0,0),s.m('tape',0x1f2326,.6),16);t.obj()
        # the work light on its legs, and what it lights; bins on wheels; a skip with boards in it; the rack for beating carpets
        w=Build('worklight');wx,wy=11.6,-3.3;yl=s.m('workyellow',0xc79a2a,.5,dirt=.3)
        for a in(90,210,330):w.pipe([(wx,wy,z+.75),(wx+.42*math.cos(R(a)),wy+.42*math.sin(R(a)),z)],.014,yl,6)
        w.pipe([(wx,wy,z+.6),(wx,wy,z+1.75)],.016,yl,6);w.pipe([(wx,wy,z+.4),(wx+.1,wy-.3,z+.02),(wx+.5,wy+1.6,z+.02),(wx+.2,wy+3.2,z+.02)],.010,s.m('gap',0x141414),6);w.M=Matrix.Translation((wx,wy,z+1.85))@Matrix.Rotation(R(52),4,'Z')@Matrix.Rotation(R(-14),4,'X');w.box(-.17,.17,-.02,.10,-.12,.12,yl);w.box(-.14,.14,.10,.105,-.09,.09,s.lit('halogen',0xfff2d0,16.));w.obj()
        light('AREA',(wx-.10,wy+.14,z+1.85),(1.,.90,.70),120,.25,(wx-4.4,wy+3.0,1.0)).visible_glossy=False
        g=Build('bins');gr=s.m('bin',0x4b5552,.6,dirt=.4);gl=s.m('binlid',0x39423f,.55,dirt=.3)
        for i,x in enumerate((-.55,.12,.79)):
            y=-.55;g.poly([(x-.24,y-.26,z+.12),(x+.24,y-.26,z+.12),(x+.24,y+.24,z+.12),(x-.24,y+.24,z+.12),(x-.29,y-.33,z+.98),(x+.29,y-.33,z+.98),(x+.29,y+.28,z+.98),(x-.29,y+.28,z+.98)],[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],gr);g.box(x-.31,x+.31,y-.36,y+.31,z+.98,z+1.04,gl);g.box(x-.30,x+.30,y+.28,y+.36,z+.90,z+.96,gl)
            for q in(-.2,.2):g.turned([(0,-.03),(.10,-.03),(.10,.03),(0,.03)],(x+q,y+.24,z+.10),s.m('tyre',0x15161a,.85),14,'x')
        g.obj()
        k=Build('skip');gn=s.m('skip',0x3f5a4c,.5,.2,dirt=.5,scale=.3);X,Y=13.2,-10.6
        k.poly([(X-1.0,Y-.8,.25),(X+1.0,Y-.8,.25),(X+1.6,Y-.85,1.45),(X-1.6,Y-.85,1.45),(X-1.0,Y+.8,.25),(X+1.0,Y+.8,.25),(X+1.6,Y+.85,1.45),(X-1.6,Y+.85,1.45)],[(0,1,2,3),(5,4,7,6),(4,0,3,7),(1,5,6,2)],gn);k.box(X-1.66,X+1.66,Y-.92,Y-.84,1.40,1.50,gn);k.box(X-1.66,X+1.66,Y+.84,Y+.92,1.40,1.50,gn)
        for q in(-.6,0,.6):k.box(X+q-.04,X+q+.04,Y+.80,Y+.90,.3,1.4,gn);k.box(X+q-.04,X+q+.04,Y-.90,Y-.80,.3,1.4,gn)
        for i in range(6):a=r.uniform(-.4,.4);k.pipe([(X-1.2+i*.4,Y-.6,1.0),(X-1.0+i*.4+a,Y+.7,1.75+r.uniform(0,.4))],.045,wd[i%3],4)
        k.obj();van(s,5.5,-10.9,-90,0x9aa3a0,taped=True)
        h=Build('rack');gm=s.m('gutter',0x6a6d6b,.5,.4)
        for x in(-1.6,.4):h.pipe([(x,-6.1,z),(x,-6.1,z+1.55)],.030,gm,8);h.pipe([(x,-6.9,z),(x,-6.9,z+1.25)],.030,gm,8);h.pipe([(x,-6.1,z+1.05),(x,-6.9,z+1.05)],.022,gm,6)
        h.pipe([(-1.7,-6.1,z+1.55),(.5,-6.1,z+1.55)],.030,gm,8);h.pipe([(-1.7,-6.9,z+1.25),(.5,-6.9,z+1.25)],.030,gm,8);h.obj()
    def around(s):
        P=s.plainhouse
        P(-22,13.5,0,24,6,0xb79a62,0x4b4a48,name='n1');P(2.1,13.2,0,24,5,0xa9a294,0x55595c,name='n2')         # behind the bar, over its roof
        P(-3,-30,90,32,6,0x9a8f7c,0x4b4a48,name='w1') if 0 else None
        b=s.at('fire',-3,-14,90);b.wall_=0;fw=s.m('fwall',0x8f8674,.9,dirt=.5,scale=.2);b.quad((0,0,0),(14,0,0),(14,0,19),(0,0,19),fw);b.quad((0,0,0),(0,12,0),(0,12,19),(0,0,19),fw)
        for x in(3.0,3.42):b.pipe([(x,-.18,2.6),(x,-.18,18)],.022,s.m('gutter',0x6a6d6b,.5,.4),6)
        for i in range(50):b.pipe([(3.0,-.18,2.7+i*.30),(3.42,-.18,2.7+i*.30)],.012,s.m('gutter',0x6a6d6b,.5,.4),4)
        b.obj()
        P(16,16,-90,30,6,0xb09a70,0x55595c,name='e1')
        # the house the way out goes through
        W,H=30,19.;b=s.at('south',24.4,-14,180);col=s.m('south',0xb3925a,.85,dirt=.4);st=s.m('southst',0x6a6256,.85,dirt=.4);G0,G1=24.4-11.1,24.4-7.7;holes=[(G0,G1,0,3.55,'open')]
        for i in range(10):
            c=1.5+i*3.
            for f in range(5):holes.append((c-.68,c+.68,4.9+f*3.1,6.6+f*3.1,'cross'))
            if not G0-1<c<G1+1:holes.append((c-.6,c+.6,1.5,2.9,'cross'))
        s.wall(b,W,H,holes,lambda x,z:st if z<1.1 else col,.2,zcut=(1.1,));s.roof(b,W,H,s.m('r1',0x4b4a48,.55,dirt=.25),3.4,depth=12);b.obj()
        g=Build('gateway');v=s.m('vault',0xc8b48a,.85,dirt=.4);x0,x1=7.7,11.1
        for x in(x0,x1):g.quad((x,-14.2,.1),(x,-26,.1),(x,-26,3.67),(x,-14.2,3.67),v)
        g.quad((x0,-14.2,3.67),(x1,-14.2,3.67),(x1,-26,3.67),(x0,-26,3.67),v);g.box(x0-.02,x0+.22,-14.1,-13.9,.1,.7,st);g.box(x1-.22,x1+.02,-14.1,-13.9,.1,.7,st)
        g.turned([(0,3.62),(.16,3.62),(.17,3.50),(.10,3.42),(0,3.40)],((x0+x1)/2,-17.5,0),s.lit('vlamp',0xffdca0,9.),18);g.obj();light('POINT',((x0+x1)/2,-17.5,3.2),(1.,.72,.42),190,.12);light('POINT',((x0+x1)/2,-30,6),(1.,.58,.26),700,.2)
        P(40,-40,180,60,6,0xcfae76,0x4b4a48,shops=True,name='over');s.car(12.5,-31.6,0,0x57302c,0)
    def build(s,trees=True):
        s.floor();s.bar();s.rooms();s.around();s.things()
        w=s.m('wire',0x17181a,.6);b=Build('wires');b.pipe([(-3,-7+0*t,7.2-.5*(1-(2*t-1)**2)) if 0 else (-3+19*t,-7,7.2-.5*(1-(2*t-1)**2)) for t in np.linspace(0,1,16)],.010,w,5);b.turned([(0,.2),(.08,.2),(.12,.1),(.36,.0),(.36,-.05),(0,-.02)],(6.5,-7,6.55),s.m('lampshade',0x8c9290,.5,.4),20);b.obj()
        s.lights=[(6.5,-7,6.5)];s.sky()
