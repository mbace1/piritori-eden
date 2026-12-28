# The front of the Jade Lantern, a lunch place in a side street by Hakaniemi, about 2003, a grey October noon. The restaurant is invented; the shop front
# is art-src/scenes/jade-lantern-front-v01.png, and over the street stands the side of the brick market hall (1914), after the photographs in art-library/references.
# x along the street (the square at the left end), y towards the shop: its wall is y = 0, the street lies in front of it (y < 0).
from piri import *
from karhu import Karhu
def cv(r,H,W):
    return np.asarray(Image.fromarray(r.standard_normal((9,13)).astype('f4')).resize((W,H),Image.BICUBIC))
def van(s,X,Y,turn,color=0xd9d6cb,taped=False):
    v=Build('van');v.M=Matrix.Translation((X,Y,0))@Matrix.Rotation(R(turn),4,'Z');w=s.m('van%06x'%color,color,.35,dirt=.25);gl=s.m('cargl',0x1d2429,.08);S0=[(-2.5,.35),(-2.55,.9),(-2.5,2.28),(-2.3,2.42),(1.1,2.42),(1.45,2.30),(1.95,1.35),(2.5,1.10),(2.62,.85),(2.62,.35)]
    v.grid([[(x,sg*.95*(1 if h<1.4 else .93),h) for x,h in S0] for sg in(-1,1)],w,smooth=False)
    for sg in(-1,1):
        v.poly([(x,sg*.95*(1 if h<1.4 else .93),h) for x,h in S0],[tuple(range(10)) if sg<0 else tuple(range(10))[::-1]],w);v.poly([(.75,sg*.93,1.40),(1.80,sg*.955,1.40),(1.38,sg*.90,2.18),(.75,sg*.90,2.18)],[(0,1,2,3) if sg<0 else (3,2,1,0)],gl)
        for wx in(-1.55,1.65):v.turned([(.0,sg*.93),(.18,sg*.97),(.20,sg*.96)],(wx,0,.34),s.m('hub',0x9a9d9c,.3,.8),16,'y');v.turned([(.2,sg*.965),(.34,sg*.95),(.34,sg*.75),(0,sg*.75)],(wx,0,.34),s.m('tyre',0x15161a,.85),20,'y')
        v.box(-2.2,.6,sg*.955-.004,sg*.955+.004,.95,1.02,s.m('vanline',0x3a6a8a,.5))
    # its back: two doors with their little windows, hinges, a handle, lamps, a plate, the bumper
    g=lambda y0,y1,z0,z1,m,q=.0:v.box(-2.575-q,-2.50,y0,y1,z0,z1,m);dk=s.m('vandark',0x23272a,.6)
    g(-.012,.012,.52,2.24,dk);g(-.86,.86,2.24,2.265,dk);g(-.95,.95,.50,.525,dk);g(-.90,.90,.34,.50,s.m('bumper',0x2c3033,.6,dirt=.3),.07)
    for sg in(-1,1):
        a,c=sorted((sg*.16,sg*.74));g(a,c,1.42,1.96,gl,.004);a,c=sorted((sg*.80,sg*.93));g(a,c,.62,.80,s.lit('vantail',0xb0281e,.55),.01);g(a,c,.82,.92,s.m('vanamber',0xc07a28,.4),.01)
        for z in(.75,1.30,2.05):a,c=sorted((sg*.84,sg*.95));g(a,c,z,z+.07,dk,.012)
    g(.04,.16,1.02,1.08,dk,.02);g(-.27,.27,.56,.69,s.m('plate',0xe6e4da,.5),.012);g(-.21,.21,.595,.655,s.m('platetext',0x2a2d30,.6),.014)
    if taped:
        for z,q in((.95,.03),(1.22,-.05),(1.52,.02)):v.poly([(-2.60,-.46,z),(-2.60,.46,z+q),(-2.60,.46,z+q+.12),(-2.60,-.46,z+.12)],[(0,1,2,3),(3,2,1,0)],s.m('duct',0xcfc7ae,.8))
    v.obj()
class Jade(Karhu):
    def window(s,b,x0,x1,z0,z1,D,kind,fr=None):
        if kind!='open':Piri.window(s,b,x0,x1,z0,z1,D,kind,fr)
    def street(s):
        Piri.ground(s)
        for o in[o for o in bpy.data.objects if o.name.split('.')[0] in('ground','leaves')]:bpy.data.objects.remove(o)
        b=Build('ground');f=lambda x0,x1,y0,y1,z,m:b.quad((x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z),m);K=s.M['kerb'];bk=s.M['gap'];X0,X1=-42,90
        f(X0,X1,-9.6,-3.0,0,s.M['gasph']);f(X0,X1,-3.42,-3.0,.004,s.M['gsett']);f(X0,X1,-9.6,-9.2,.004,s.M['gsett'])
        b.box(X0,X1,-3.0,-2.72,-.1,.12,K);f(X0,X1,-2.72,-.0,.12,s.M['gslab']);b.box(X0,X1,-9.9,-9.6,-.1,.12,K);f(X0,X1,-13.4,-9.9,.12,s.M['gsett']);f(X0,X1,0,40,.05,s.M['gasph'])
        for x in np.arange(X0,X1,1.):b.box(x,x+.015,-3.01,-2.71,0,.1215,bk);b.box(x,x+.015,-9.91,-9.59,0,.1215,bk)
        f(-170,X0,-90,60,.0,s.M['gsett']);f(X1,190,-90,60,0,s.M['gasph']);f(X0,X1,-60,-13.4,.05,s.M['gasph'])
        for x in(-6.2,14.2,33.):b.turned([(.30,0),(.30,.006),(0,.006)],(x,-3.6,.0),s.m('drain',0x26282a,.5,.5),24)
        b.obj()
        q=Build('leaves');r=s.r
        for i in range(260):
            x=r.uniform(-20,30);y=r.choice([r.gauss(-3.2,.12),r.uniform(-9,-.3),r.gauss(-9.4,.14)]);z=.128 if y>-2.72 or y<-9.9 else .012;a=r.uniform(0,6.28);k=r.uniform(.04,.08);c,d=math.cos(a)*k,math.sin(a)*k;q.poly([(x-c,y-d,z),(x+d*.5,y-c*.5,z+.01),(x+c,y+d,z),(x-d*.5,y+c*.5,z+.012)],[(0,1,2,3)],s.m('leaf%d'%(i%3),[0x9a5a20,0xb47a2a,0x6e4218][i%3],.7))
        q.obj()
    # ── the house with the restaurant in it: brown brick, a band over the shops, plain windows of the thirties
    def shop(s):
        W,H=17.4,16.6;b=s.at('shop',0,0,0);br=s.m('jbrick',0x9d927c,.88,dirt=.45,scale=.3);br2=s.m('jbrick2',0x8b806c,.88,dirt=.45,scale=.3);st=s.m('jplinth',0x8d8880,.85,dirt=.45);bd=s.m('jband',0xbdb6a6,.8,dirt=.35);tim=s.m('jtimber',0x6d4a34,.55,dirt=.3,scale=.3);tim2=s.m('jtimber2',0x7d573d,.55,dirt=.3,scale=.3);dk=s.m('column',0x33403a,.6)
        holes=[(1.5,4.55,.80,2.95,'open'),(4.72,5.72,.16,2.95,'open'),(8.5,10.2,1.25,2.85,'hall'),(12.7,14.4,1.25,2.85,'hall')]
        for f in range(4):holes+=[(c-.85,c+.85,3.75+f*3.1+.95,3.75+f*3.1+2.55,'two') for c in(2.9,6.6,9.6,13.6)]
        s.wall(b,W,H,holes,lambda x,z:st if z<.62 else br2 if z<3.5 else br,.20,zcut=(.62,3.5));b.box(-.02,W+.02,-.12,0,3.46,3.72,bd);b.box(0,4.70,-.07,0,.0,.62,st);b.box(5.74,W,-.07,0,.0,.62,st);s.side(b,W,H,br);s.roof(b,W,H,s.m('jroof',0x4e4c49,.55,dirt=.25),3.)
        # the shop window: a timber frame, a sill, glass with the steam of the kitchen on it
        for x0,x1,z0,z1 in((1.5,4.55,.80,2.95),(4.72,5.72,.16,2.95)):
            for a,c in((x0,x0+.09),(x1-.09,x1)):b.box(a,c,-.03,.14,z0,z1,tim)
            b.box(x0+.09,x1-.09,-.024,.13,z1-.10,z1-.002,tim)
        b.box(1.42,4.63,-.12,.145,.72,.812,tim);b.box(4.55,4.72,-.034,.2,.165,2.945,tim);b.box(1.42,5.80,-.05,.02,2.951,3.06,tim)
        b.box(4.81,5.63,.0,.10,2.42,2.52,tim);b.box(4.93,5.51,.05,.09,.17,.98,tim2);b.box(4.81,4.93,.03,.10,.16,2.42,tim2);b.box(5.51,5.63,.03,.10,.16,2.42,tim2);b.box(4.93,5.51,.034,.097,.98,1.10,tim2);b.box(4.93,5.51,.034,.097,2.31,2.415,tim2);b.box(4.93,5.51,.034,.097,.165,.27,tim2)
        for i in range(5):b.box(4.95+i*.112,4.955+i*.112,.045,.05,.22,.96,dk)
        b.pipe([(4.87,.03,1.0),(4.87,-.05,1.02),(4.87,-.05,1.32),(4.87,.03,1.34)],.013,s.m('brass',0xa88a4c,.3,.7),6);b.box(4.60,5.84,-.62,.0,.0,.15,st)
        for i in range(5):b.box(5.2,5.62,.06,.10,2.56+i*.06,2.59+i*.06,dk)
        for i in range(5):b.box(2.6,3.3,-.012,.0,.20+i*.05,.225+i*.05,dk)
        # the bracket and the one plain lantern
        b.pipe([(6.18,.0,2.98),(6.18,-.46,2.98)],.014,dk,6);b.pipe([(6.18,.0,2.62),(6.18,-.34,2.96)],.010,dk,6);b.pipe([(6.18,-.42,2.97),(6.18,-.42,2.62)],.005,dk,4);b.obj()
        l=s.at('lantern',6.18,-.42,0);l.turned([(.0,2.62),(.075,2.62),(.075,2.58),(.13,2.54),(.165,2.44),(.17,2.33),(.165,2.22),(.13,2.12),(.075,2.08),(.075,2.05),(0,2.05)],(0,0,0),s.lit('jlamp',0xf2dfb0,1.7),28)
        for z in(2.18,2.26,2.34,2.42,2.50):l.turned([(.170,z-.004),(.176,z),(.170,z+.004)],(0,0,0),s.m('jrib',0xa98d58,.8),28)
        l.turned([(.08,2.57),(.085,2.62),(.0,2.63)],(0,0,0),dk,20);l.turned([(.08,2.09),(.085,2.04),(0,2.03)],(0,0,0),dk,20);l.obj().visible_shadow=False
        # gutters come down at both ends
        g=Build('pipes');gm=s.m('gutter',0x7a7d7b,.5,.4,dirt=.35)
        for x in(-.12,W+.1):
            g.pipe([(x,-.14,16.4),(x,-.14,.55),(x,-.20,.36),(x,-.36,.28)],.055,gm,10)
            for z in(2.,4.6,7.6):g.turned([(.055,0),(.075,0),(.075,.05),(.055,.05)],(x,-.14,z),gm,12)
        g.obj()
    def glasses(s):
        # what one sees through the window: a warm room, the hatch to the kitchen, the lunch queue with its back to us; steam on the pane, and the name on it
        K=560;W,H=int(2.87*K),int(2.04*K);from PIL import ImageFilter
        im=Image.new('RGB',(W,H),(214,164,92));q=ImageDraw.Draw(im);q.rectangle((0,H*.60,W,H),fill=(138,86,50));q.rectangle((0,H*.585,W,H*.61),fill=(92,56,36))
        x0,x1,y0,y1=W*.36,W*.66,H*.40,H*.60;q.rectangle((x0-16,y0-16,x1+16,y1+16),fill=(92,56,36));q.rectangle((x0,y0,x1,y1),fill=(255,236,186));q.rectangle((x0,y0,x1,y0+18),fill=(168,174,170))
        for i in range(6):xx=x0+34+i*(x1-x0-68)/5;q.line((xx,y0+18,xx,y0+40),fill=(76,80,80),width=6);q.ellipse((xx-15,y0+36,xx+15,y0+68),fill=(112,120,120))
        for i in range(6):
            for j in range(2+i%3):xx=x0+22+i*76;q.rounded_rectangle((xx,y1-16-j*15,xx+56,y1-4-j*15),5,fill=(240,240,230),outline=(120,110,96),width=2)
        for i,x in enumerate((W*.06,W*.18)):
            q.rectangle((x,H*.36,x+W*.10,H*.56),fill=(38,60,50))
            for j in range(6):y=H*.385+j*H*.028;q.line((x+16,y,x+W*(.045+.016*((j*7+i)%3)),y),fill=(226,218,188),width=7);q.line((x+W*.078,y,x+W*.092,y),fill=(236,200,110),width=7)
        q.ellipse((W*.80-40,H*.40-40,W*.80+40,H*.40+40),fill=(240,234,216),outline=(80,52,36),width=9);q.line((W*.80,H*.40,W*.80,H*.40-26),fill=(40,36,32),width=6);q.line((W*.80,H*.40,W*.80+17,H*.40+5),fill=(40,36,32),width=7)
        for x in(W*.20,W*.52,W*.84):q.line((x,0,x,H*.05),fill=(60,44,34),width=5);q.pieslice((x-74,H*.02,x+74,H*.02+130),180,360,fill=(255,226,150))
        dr=im.filter(ImageFilter.GaussianBlur(9)).crop((int(W*.05),int(H*.20),int(W*.05)+int(H*.48),H));im=im.filter(ImageFilter.GaussianBlur(3.2));pe=Image.new('RGBA',(W,H),(0,0,0,0));q=ImageDraw.Draw(pe);I=(40,30,26,255)
        def man(x,top,k,coat,hair,hat=None,scarf=None):   # a coat and the back of a head
            X=lambda v:x+v*k;Y=lambda v:top+v*k
            q.polygon([(X(-.29),Y(1.9)),(X(-.31),Y(.86)),(X(-.27),Y(.50)),(X(-.15),Y(.385)),(X(.15),Y(.385)),(X(.27),Y(.50)),(X(.31),Y(.86)),(X(.29),Y(1.9))],fill=coat,outline=I,width=7);q.line((X(-.19),Y(.62),X(-.20),Y(1.4)),fill=I,width=5);q.line((X(.19),Y(.62),X(.20),Y(1.4)),fill=I,width=5);q.line((X(0),Y(.44),X(0),Y(1.6)),fill=tuple(int(c*.7) for c in coat[:3])+(255,),width=5)
            q.rectangle((X(-.06),Y(.27),X(.06),Y(.42)),fill=(178,128,96,255),outline=I,width=5);q.ellipse((X(-.135),Y(.0),X(.135),Y(.335)),fill=hair,outline=I,width=7)
            for sg in(-1,1):q.ellipse((X(sg*.135)-.03*k,Y(.15),X(sg*.135)+.03*k,Y(.23)),fill=(190,138,104,255),outline=I,width=4)
            if hat:q.pieslice((X(-.15),Y(-.03),X(.15),Y(.31)),180,360,fill=hat,outline=I,width=7);q.rectangle((X(-.155),Y(.12),X(.155),Y(.18)),fill=tuple(int(c*.8) for c in hat[:3])+(255,),outline=I,width=5)
            if scarf:q.rounded_rectangle((X(-.13),Y(.33),X(.13),Y(.43)),12,fill=scarf,outline=I,width=5)
        man(W*.62,H*.52,470,(92,84,70,255),(120,112,104,255));man(W*.40,H*.50,520,(70,84,104,255),(60,44,34,255));man(W*.20,H*.56,560,(138,70,54,255),(182,148,92,255),scarf=(214,190,130,255));man(W*.80,H*.475,600,(78,90,68,255),(110,100,90,255),hat=(46,58,80,255))
        pe=pe.filter(ImageFilter.GaussianBlur(1.6));im.paste(pe,(0,0),pe)
        # steam: thick at the edges, running down in the middle, wiped once by a sleeve
        r=np.random.default_rng(3);yy,xx=np.mgrid[0:H,0:W].astype('f4');n=cv(r,H,W);e=np.minimum(np.minimum(xx,W-xx)/W*3.0,np.minimum(yy*1.4,(H-yy)*1.1)/H*2.6);a=np.clip(.80-e*1.25+n*.16,0,.80)
        for i in range(60):
            x=r.uniform(0,W);h0=r.uniform(.10,.46)*H;w=r.uniform(4,15);y=yy if r.random()<.62 else H-yy;a=np.maximum(a,np.clip(1.4-np.abs(xx-x-5*np.sin(yy/70+i))/w,0,1)*np.clip(1.15-y/h0,0,1)*.80)
        a=np.round(a*7)/7*.96;im=np.asarray(im).astype('f4');im=im*(1-a[...,None])+np.array([252,240,208],'f4')*a[...,None];im=Image.fromarray(im.clip(0,255).astype('u1'));q=ImageDraw.Draw(im)
        def word(t,y,s_,c,o):
            f=F('BarlowCondensed-Bold',s_);q.text((W*.47,y),t,font=f,fill=c,anchor='mm',stroke_width=o,stroke_fill=(24,48,38))
        word('JADE LANTERN',H*.165,int(H*.205),(128,190,142),9);word('LOUNASRAVINTOLA',H*.305,int(H*.085),(240,230,196),6);p=HD+'tex/j_pane.png';im.save(p)
        w_,h_=dr.size;yy,xx=np.mgrid[0:h_,0:w_].astype('f4');e=np.minimum(np.minimum(xx,w_-xx)/w_*1.8,np.minimum(yy*1.3,h_-yy)/h_*1.7);a=np.round(np.clip(.86-e*.9,.20,.86)*7)/7*.95
        dr=np.asarray(dr).astype('f4')*(1-a[...,None])+np.array([252,240,208],'f4')*a[...,None];pd=HD+'tex/j_door.png';Image.fromarray(dr.clip(0,255).astype('u1')).save(pd)
        b=s.at('shopglass',0,0,0);m=s.picm('jpane',p,.60);b.quad((1.59,.06,.81),(4.46,.06,.81),(4.46,.06,2.85),(1.59,.06,2.85),m);b.poly([(4.93,.07,1.10),(5.51,.07,1.10),(5.51,.07,2.31),(4.93,.07,2.31)],[(0,1,2,3)],s.picm('jdoor',pd,.60),[(0,0),(1,0),(1,1),(0,1)]);b.box(4.72,5.72,.14,.16,2.5,2.9,s.lit('jtop',0xe0a860,.7));b.obj()
        def lunch(d,k,im):
            W,H=im.size;d.rectangle((0,0,W,H),fill=(228,222,204));d.line((W*.5,0,W*.5,H),fill=(196,188,168),width=4);d.line((0,H*.5,W,H*.5),fill=(196,188,168),width=4);d.text((W/2,H*.26),'LOUNAS',font=F('BarlowCondensed-Bold',H*.30),fill=(140,48,36),anchor='mm');d.text((W/2,H*.52),'10.30–14',font=F('BarlowCondensed-Bold',H*.22),fill=(44,40,36),anchor='mm');d.text((W/2,H*.78),'6,80 €',font=F('BarlowCondensed-Bold',H*.30),fill=(44,40,36),anchor='mm')
        c=s.at('lunchsign',0,0,0);c.quad((3.80,.045,.96),(4.36,.045,.96),(4.36,.045,1.52),(3.80,.045,1.52),s.picm('j_lunch',sign_tex('j_lunch',.58,.58,lunch,900)));c.obj()
        light('AREA',(3.0,-.04,1.9),(1.,.78,.48),46,2.2,(3.0,-3,0)).visible_glossy=False
    def things(s):
        b=Build('things');wd=[s.m('crate%d'%i,c,.8,dirt=.35,scale=.3) for i,c in enumerate((0xb08a58,0xa07a4a,0xbd9866))];dk=s.m('column',0x33403a,.6);z=.12
        # one slatted crate with bottles by the door, and what came for the kitchen this morning
        def crate(x,y,w,d,h,a=0.,full=True):
            b.M=Matrix.Translation((x,y,z))@Matrix.Rotation(a,4,'Z')
            for sx in(0,w-.05):
                for sy in(0,d-.05):b.box(sx,sx+.05,sy,sy+.05,0,h,wd[1])
            for i in range(3):q=.02+i*(h-.10)/2;b.box(0,w,-.015,0,q,q+.09,wd[i%3]);b.box(0,w,d,d+.015,q,q+.09,wd[i%3]);b.box(-.015,0,0,d,q,q+.09,wd[(i+1)%3]);b.box(w,w+.015,0,d,q,q+.09,wd[(i+1)%3])
            b.box(0,w,0,d,.02,.04,wd[1])
            if full:
                for i in range(int(w/.10)-1):
                    for j in range(3):b.turned([(.032,.05),(.032,h-.16),(.012,h-.08),(.012,h-.01),(0,h)],(.09+i*.10,.09+j*.115,0),s.m('bottle%d'%((i+j)%2),(0x3f5a3a,0x6a4a24)[(i+j)%2],.2),10)
            b.M=Matrix.Identity(4)
        crate(6.62,-.52,.74,.42,.44)
        for i,(x,y,h,a) in enumerate(((7.46,-.50,.30,.06),(7.49,-.47,.26,-.05))):   # cardboard boxes, one on the other
            zz=z+(.302 if i else 0);b.M=Matrix.Translation((x,y,zz))@Matrix.Rotation(a,4,'Z');b.box(0,.46,0,.38,0,h,s.m('carton%d'%i,(0xa9825a,0xb58f64)[i],.9,dirt=.3));b.box(.20,.26,-.003,.383,0,h+.003,s.m('tape',0xc7ab7c,.5));b.M=Matrix.Identity(4)
        b.obj()
        k=Build('bicycle');fr=s.m('bikered',0x7a3a34,.4,.2,dirt=.2);ty=s.m('tyre',0x15161a,.85);sp=s.m('spoke',0x8d9092,.4,.6);X,Y=10.6,-.34;L=lambda x,h,y=0.:(X+x,Y+y+h*.16,z+h)
        for cx in(-.54,.54):
            k.pipe([L(cx+.34*math.cos(t),.35+.34*math.sin(t)) for t in np.linspace(0,2*math.pi,33)],.017,ty,8);k.pipe([L(cx+.32*math.cos(t),.35+.32*math.sin(t)) for t in np.linspace(0,2*math.pi,33)],.008,sp,5)
            for t in np.linspace(0,math.pi,8)[:-1]:k.pipe([L(cx+.32*math.cos(t),.35+.32*math.sin(t)),L(cx-.32*math.cos(t),.35-.32*math.sin(t))],.0025,sp,4)
            k.pipe([L(cx+.375*math.cos(t),.35+.375*math.sin(t)) for t in np.linspace(.5 if cx>0 else .2,2.9 if cx>0 else 2.5,14)],.016,fr,6)
        for P in([(-.54,.35),(-.46,.72),(-.42,.90)],[(-.44,.80),(-.02,.36),(.16,.82)],[(-.45,.72),(-.10,.50),(.14,.68)],[(-.02,.33),(.54,.35),(.15,.74)]):k.pipe([L(*p) for p in P],.017,fr,8)
        k.pipe([L(-.42,.90),L(-.40,1.02),L(-.34,1.06,-.24)],.013,sp,6);k.pipe([L(-.40,1.02),L(-.34,1.06,.24)],.013,sp,6);k.pipe([L(.16,.82),L(.18,.92)],.013,sp,6);k.turned([(.0,0),(.11,.01),(.12,.05),(.06,.08),(0,.08)],L(.20,.92),ty,16);k.box(X+.36,X+.86,Y+.02,Y+.18,z+.78,z+.80,dk);k.turned([(.0,-.05),(.07,-.02),(.07,.02),(0,.05)],L(-.02,.33),sp,14,'y')
        k.obj()
        # a van that brings fish to the hall, with its back doors shut; cars along the kerb
        van(s,14.6,-8.6,0);s.board('van',14.6,-7.62,180,(-.5,2.1,1.35,1.95),'KALA',0xd9d6cb,0x2f5a7a,.46)
        for x,c,q in((-8.5,0x6a2f2a,0),(-14.2,0x8f938e,1),(20.6,0x3d5a72,0),(26.4,0xa39a7a,1),(33.,0x2f4a3c,0)):s.car(x,-8.62,0,c,q)
        for x,c,q in((-10.,0x4a5a6a,1),(20.4,0x7a7468,0),(26.,0x57302c,1)):s.car(x,-4.05,180,c,q)
        # a no-parking sign on its pole, a bin
        g=Build('pole2');px,py=-1.6,-2.35;g.turned([(.03,0),(.03,2.75)],(px,py,z),s.m('pole',0x6d7274,.5,.4),10);g.turned([(0,-.032),(.24,-.032),(.24,-.012),(0,-.012)],(px,py,z+2.5),s.m('signred',0xb0392e,.5,dirt=.2),28,'y');g.turned([(0,-.036),(.18,-.036),(.18,-.03)],(px,py,z+2.5),s.m('signblue',0x2f5688,.5,dirt=.2),28,'y');g.pipe([(px-.15,py-.04,z+2.65),(px+.15,py-.04,z+2.35)],.022,s.M['signred'],6);g.obj()
    # ── the market hall: red brick, round-arched windows, a gable over the middle, its long dark roof
    def markethall(s):
        W=46;b=s.at('hallside',35,-13.4,180);H=7.0;r1=s.m('hbrick',0x87503c,.88,dirt=.45,scale=.3);r2=s.m('hbrick2',0x6f4030,.88,dirt=.4,scale=.3);st=s.m('hstone',0xa29a8c,.8,dirt=.4);fr=s.m('framegreen',0x3c4d42,.5,dirt=.2);rf=s.m('hroof',0x3c4044,.5,.2,dirt=.3)
        b.box(0,W,0,.4,0,H,r1);b.box(-.05,W+.05,-.07,0,0,.75,st);b.box(-.08,W+.08,-.13,.0,H-.55,H-.35,r2);b.box(-.1,W+.1,-.18,.2,H-.12,H+.10,rf)
        for i in range(int(W/.36)):b.box(i*.36,i*.36+.18,-.11,0,H-.80,H-.55,r2)
        def arch(c,w,z0,zs,D=0.):    # window or gate: glass, bars, and a ring of darker brick
            R_=w/2;P=[(c-R_,z0)]+[(c-R_*math.cos(t),zs+R_*math.sin(t)) for t in np.linspace(0,math.pi,17)]+[(c+R_,z0)];O=[(c-R_-.22,z0)]+[(c-(R_+.22)*math.cos(t),zs+(R_+.22)*math.sin(t)) for t in np.linspace(0,math.pi,17)]+[(c+R_+.22,z0)];n=len(P);y=-.02-D
            b.poly([(x,y,z) for x,z in P],[tuple(range(n))[::-1]],s.pane())
            for i in range(n-1):
                b.poly([(P[i][0],y-.10,P[i][1]),(P[i+1][0],y-.10,P[i+1][1]),(O[i+1][0],y-.10,O[i+1][1]),(O[i][0],y-.10,O[i][1])],[(0,1,2,3),(3,2,1,0)],r2);b.poly([(P[i][0],y,P[i][1]),(P[i+1][0],y,P[i+1][1]),(P[i+1][0],y-.10,P[i+1][1]),(P[i][0],y-.10,P[i][1])],[(0,1,2,3),(3,2,1,0)],r2);b.poly([(O[i][0],.0,O[i][1]),(O[i+1][0],.0,O[i+1][1]),(O[i+1][0],y-.10,O[i+1][1]),(O[i][0],y-.10,O[i][1])],[(0,1,2,3),(3,2,1,0)],r1)
            for q in(-.25,0,.25):b.box(c+w*q-.03,c+w*q+.03,y-.04,y,z0,zs+R_*math.sqrt(1-(2*q)**2),fr)
            b.box(c-R_,c+R_,y-.05,y,zs-.05,zs+.05,fr);b.box(c-R_,c+R_,y-.04,y,(z0+zs)/2-.03,(z0+zs)/2+.03,fr);b.box(c-R_-.25,c+R_+.25,y-.16,0,z0-.16,z0,st)
        MID=W/2
        for c in(2.7,5.9,9.1,12.3,15.5,30.5,33.7,36.9,40.1,43.3):arch(c,1.55,1.35,3.5)
        for c in(1.1,4.3,7.5,10.7,13.9,17.1,28.9,32.1,35.3,38.5,41.7,44.9):b.box(c-.22,c+.22,-.16,0,0,H+.1,r1);b.box(c-.26,c+.26,-.20,.2,H+.1,H+.75,r2);b.turned([(.34,0),(.34,.05),(0,.42)],(c,-.0,H+.75),rf,4)
        # the middle: it steps forward, two stairs of brick up to a point, a round window over the gate
        for k,(x0,x1,h) in enumerate(((18.0,28.0,H+1.2),(19.3,26.7,H+2.3),(20.6,25.4,H+3.3),(21.9,24.1,H+4.2))):b.box(x0,x1,-.45,.5-k*.01,(0,H+1.36,H+2.46,H+3.46)[k],h,r1);b.box(x0-.10,x1+.10,-.53,.55,h,h+.16,st)
        b.box(17.95,28.05,-.52,-.4,0,.75,st);arch(MID,3.1,.12,3.1,.45);arch(20.0,1.2,1.35,3.5,.45);arch(26.0,1.2,1.35,3.5,.45)
        for q in(-1.45,0,1.45):arch(MID+q,.95,5.6,7.3,.45)
        b.turned([(0,-.47),(.55,-.47),(.55,-.55),(.42,-.55),(.42,-.50),(0,-.50)],(MID,0,H+2.75),st,28,'y')
        b.poly([(0,.2,H),(W,.2,H),(W-3,8,H+4.4),(3,8,H+4.4)],[(0,1,2,3)],rf);b.poly([(3,8,H+4.4),(W-3,8,H+4.4),(W-3,8.4,H+6.1),(3,8.4,H+6.1)],[(0,1,2,3)],s.m('hglass',0x55626a,.3));b.poly([(2.6,8,H+6.1),(W-2.6,8,H+6.1),(W-3.4,14,H+8.6),(3.4,14,H+8.6)],[(0,1,2,3)],rf)
        for x in np.arange(1.6,W-1,1.15):t=lambda y:(H+.02+(y-.2)/7.8*4.4+.02);b.box(x,x+.03,.3,7.6,0,.01,rf) if 0 else b.pipe([(x+(3*(1-x/(W/2)) if x<W/2 else -3*(x/(W/2)-1))*0,.2,H+.05),(x+(W/2-x)*.13,8,H+4.45)],.022,rf,4)
        for x0 in(0,W):b.poly([(x0,.0,0),(x0,26,0),(x0,26,H),(x0,0,H)],[(0,1,2,3),(3,2,1,0)],r1)
        for i,x in enumerate((8.4,34.6)):b.box(x-.6,x+.6,2.0,4.6,H+1.,H+2.9,rf);b.box(x-.45,x+.45,1.94,2.0,H+1.5,H+2.5,s.m('frame',0xe4e0d6));b.poly([(x-.8,1.8,H+2.85),(x,1.8,H+3.6),(x+.8,1.8,H+2.85),(x-.8,5.4,H+2.85),(x,5.4,H+3.6),(x+.8,5.4,H+2.85)],[(0,1,2),(0,3,4,1),(1,4,5,2)],rf)
        b.obj()
    def around(s):
        P=s.plainhouse
        P(17.5,0,0,22,5,0xcfae76,0x5a4d44,shops=True,w=1.35,h=1.75,name='e1');P(39.6,.1,0,26,6,0xb7a98b,0x4e4c49,shops=True,fh=3.1,kind='two',name='e2');P(65.7,0,0,24,5,0xa5654a,0x55595c,name='e3')
        P(-16.4,.05,0,16.2,5,0xc3b69a,0x5a4d44,shops=True,name='w1',w=1.35,h=1.7);P(-39,0,0,22.5,6,0xd2ae66,0x4b4a48,shops=True,name='w2')
        # over the square, far off; and what closes the street at its other end
        P(-104,-34,90,40,6,0xd9c79a,0x4b4a48,shops=True,name='f1');P(-104,8,90,44,6,0xd2ae66,0x55595c,shops=True,name='f2');P(-104,-80,90,44,7,0xd8d6cc,0x55595c,shops=True,kind='two',name='f3')
        P(118,20,-90,40,6,0xb97a55,0x4e4c49,shops=True,name='g1');P(118,-22,-90,40,7,0xcfa565,0x4b4a48,name='g2')
        for nm,x,box,tx,bg,fg in(('kam',17.5,(1.0,6.2,3.25,3.85),'KAMPAAMO',0x5a3a4c,0xe8dcc4),('rau',17.5,(12.4,19.8,3.25,3.85),'RAUTA JA MAALI',0x274a3c,0xe8dcb4),('ompelu',-16.4,(4.2,9.6,3.25,3.85),'OMPELIMO',0x24395c,0xe9e4d4),('kir2',-39,(6,13,3.25,3.85),'ANTIKVARIAATTI',0x4a2a1e,0xe6cf94)):s.board(nm,x,0,0,box,tx,bg,fg,.44)
    def build(s,trees=True):
        s.street();s.shop();s.glasses();s.markethall();s.around();s.things()
        w=s.m('wire',0x17181a,.6);b=Build('wires')
        for x in(-13,12.2,38):b.pipe([(x,.0+(-13.4)*t,7.6-.55*(1-(2*t-1)**2)) for t in np.linspace(0,1,16)],.011,w,5);b.turned([(0,.2),(.08,.2),(.12,.1),(.36,.0),(.36,-.05),(0,-.02)],(x,-6.4,6.75),s.m('lampshade',0x8c9290,.5,.4),20)
        b.obj()
        for i,(x,y) in enumerate(((-30,-24),(-46,-18),(-52,-30),(-60,-12))):s.tree(x,y,220+i,7.2,.35)
        s.sky()
