# The real Piritori (Vaasanpuistikko, Helsinki), built from the street map and public photographs. x east, y north, metres; (0,0) is 60.18765 N 24.9606 E.
import os,sys;sys.path.insert(0,os.environ['FILM_KIT'])   # the film's kit.py and tram.py (web/tools/arrival-film)
from kit import *;import kit,random
from PIL import Image,ImageDraw,ImageFont
HD=os.path.dirname(os.path.abspath(__file__))+'/';FONT=os.path.dirname(os.path.abspath(__file__))+'/../../../godot/ui/fonts/'
def pic(path,ext='EXTEND'):
    im=bpy.data.images.load(path,check_existing=True);return im
def sign_tex(name,w,h,draw,k=220):
    p=HD+'tex/'+name+'.png';im=Image.new('RGB',(int(w*k),int(h*k)));draw(ImageDraw.Draw(im),k,im);im.save(p);return p
def F(n,s):return ImageFont.truetype(FONT+n+'.ttf',int(s))
R=math.radians;NIGHT=bool(__import__('os').environ.get('NIGHT'))
class Piri:
    def __init__(s):
        s.r=random.Random(5);s.M={};s.ids={};s.lights=[];s.wins={};s.near=[]
    # a flat paint with a little weather in it; the drawing hand comes after
    def m(s,name,c,rough=.7,metal=0.,dirt=.35,scale=.12,spec=.4):
        if name in s.M:return s.M[name]
        m=Mat(name);o=m.pos();g=m.tex('grime.png',m.scaled(o,scale),True);g.projection='BOX';g.projection_blend=.3
        col=m.mix(m.math('MULTIPLY',m.math('SUBTRACT',1.,g.outputs[0]),dirt),lin(c),[v*.42 for v in lin(c)])
        s.M[name]=m.end(m.bsdf(Base_Color=col,Roughness=rough,Metallic=metal,Specular_IOR_Level=spec));return s.M[name]
    def lit(s,name,c,p):
        if name not in s.M:s.M[name]=glow(name,lin(c),p)
        return s.M[name]
    def picm(s,name,path,p=0.,rough=.5):
        if name not in s.M:
            m=Mat(name);t=m.t.nodes.new('ShaderNodeTexImage');t.image=pic(path);t.extension='EXTEND';m.t.links.new(m.n('ShaderNodeTexCoord').outputs['UV'],t.inputs[0])
            s.M[name]=m.end(m.n('ShaderNodeEmission',Color=t.outputs[0],Strength=p) if p else m.bsdf(Base_Color=t.outputs[0],Roughness=rough))
        return s.M[name]
    def pane(s):
        if 'pane' not in s.M:
            m=Mat('pane');g=m.n('ShaderNodeBsdfGlossy',Color=(1,1,1),Roughness=.03).outputs[0];d=m.n('ShaderNodeBsdfDiffuse',Color=lin(0x2b3440)).outputs[0];s.M['pane']=m.end(m.n('ShaderNodeMixShader',_0=m.math('ADD',.10,m.schlick(.05)),_1=d,_2=g))
        return s.M['pane']
    # a wall with holes in it. xs/zs: windows as (x0,x1,z0,z1,kind); tone(xc,zc) -> material
    def wall(s,b,W,H,holes,tone,D=.22,xcut=(),zcut=()):
        xs=sorted({0,W,*xcut,*[h[0] for h in holes],*[h[1] for h in holes]});zs=sorted({0,H,*zcut,*[h[2] for h in holes],*[h[3] for h in holes]})
        def hole(x,z):return any(h[0]<x<h[1] and h[2]<z<h[3] for h in holes)
        for i in range(len(xs)-1):
            j=0
            while j<len(zs)-1:
                x=(xs[i]+xs[i+1])/2;z=(zs[j]+zs[j+1])/2
                if hole(x,z):j+=1;continue
                t=tone(x,z);k=j+1
                while k<len(zs)-1 and not hole(x,(zs[k]+zs[k+1])/2) and tone(x,(zs[k]+zs[k+1])/2) is t:k+=1
                b.quad((xs[i],0,zs[j]),(xs[i+1],0,zs[j]),(xs[i+1],0,zs[k]),(xs[i],0,zs[k]),t);j=k
        for x0,x1,z0,z1,*k in holes:
            t=tone(x0-.05,(z0+z1)/2)
            for x in(x0,x1):b.quad((x,0,z0),(x,D,z0),(x,D,z1),(x,0,z1),t)
            for z in(z0,z1):b.quad((x0,0,z),(x1,0,z),(x1,D,z),(x0,D,z),t)
            s.window(b,x0,x1,z0,z1,D,*(k or ['cross']))
    def window(s,b,x0,x1,z0,z1,D,kind,fr=None):
        r=s.r;w=x1-x0;h=z1-z0;white=s.m('frame',0xe4e0d6,.5,dirt=.1);red=s.m('framered',0x6b3026,.5,dirt=.1);f=fr or (red if kind in('hall','brown') else white);y=D-.06;t=.06
        def bar(a,c,d,e,q=0.):b.box(a,c,y-q,D,d,e,f)
        bar(x0,x0+t,z0,z1);bar(x1-t,x1,z0,z1);bar(x0,x1,z0,z0+t);bar(x0,x1,z1-t,z1)
        if kind=='cross':
            bar(x0,x1,z0+h*.66,z0+h*.66+.07);bar((x0+x1)/2-.035,(x0+x1)/2+.035,z0,z1)
            if w>1.7:
                for q in(.25,.75):bar(x0+w*q-.02,x0+w*q+.02,z0+h*.66,z1)
        elif kind=='two':bar(x0+w*.62,x0+w*.62+.07,z0,z1)
        elif kind=='hall':
            for q in(.26,.74):bar(x0+w*q-.04,x0+w*q+.04,z0,z1)
        elif kind=='slim':bar(x0,x1,z0+h*.68,z0+h*.68+.06)
        elif kind=='wide':
            for q in(.33,.66):bar(x0+w*q-.03,x0+w*q+.03,z0,z1)
        b.quad((x0,D,z0),(x1,D,z0),(x1,D,z1),(x0,D,z1),s.pane())
        # what one sees of a home by day: a curtain, a lamp now and then
        q=r.random();nl=NIGHT and math.modf(abs(x0*7.13+z0*3.71+w*5.3)*1.618)[0]<.30
        if nl and kind not in('hall',) and h<3:   # at night: the same houses, and who is awake
            k=int(abs(x0*3.1+z0*5.7)*10)%3;b.quad((x0+t,D-.008,z0+t),(x1-t,D-.008,z0+t),(x1-t,D-.008,z1-t),(x0+t,D-.008,z1-t),s.lit('night%d'%k,[0xf0b45c,0xe59a4a,0xe8d3a0][k],[.62,.42,.50][k]))
        if kind not in('hall',) and h<3:
            y2=D-.012
            if q<.42:
                c=s.m('curtain%d'%r.randrange(3),[0xb9b2a2,0xa3a79f,0xb8a184][r.randrange(3)],.9)
                if r.random()<.6:
                    for a,c2 in((x0+t,x0+w*.24),(x1-w*.24,x1-t)):b.quad((a,y2,z0+t),(c2,y2,z0+t),(c2,y2,z1-t),(a,y2,z1-t),c)
                else:b.quad((x0+t,y2,z1-h*r.uniform(.25,.55)),(x1-t,y2,z1-h*.0-t-.01) if 0 else (x1-t,y2,z1-h*.4),(x1-t,y2,z1-t),(x0+t,y2,z1-t),c)
            elif q<.49:b.quad((x0+t,y2,z0+t),(x1-t,y2,z0+t),(x1-t,y2,z1-t),(x0+t,y2,z1-t),s.lit('home%d'%(s.r.randrange(2)),[0xf0b45c,0xe59a4a][s.r.randrange(2)],1.5))
    def at(s,name,x,y,turn):
        b=Build(name);b.M=Matrix.Translation((x,y,.12))@Matrix.Rotation(R(turn),4,'Z');return b
    def roof(s,b,W,H,mat,rise=3.,over=.35,depth=11,edge=None):
        b.box(-over*.3,W+over*.3,-over,.1,H,H+.28,edge or mat);b.poly([(0,-over,H+.28),(W,-over,H+.28),(W,depth*.45,H+rise),(0,depth*.45,H+rise),(0,depth,H+.28),(W,depth,H+.28)],[(0,1,2,3),(3,2,5,4)],mat)
        for x in(0,W):b.poly([(x,0,H),(x,depth*.45,H+rise),(x,depth,H)],[(0,1,2)],mat)
    def side(s,b,W,H,mat,depth=11):
        for x in(0,W):b.quad((x,0,0),(x,depth,0),(x,depth,H),(x,0,H),mat)
        b.quad((0,depth,0),(W,depth,0),(W,depth,H),(0,depth,H),mat)
    # ── Vaasanhalli: the low row along the west side
    def hall(s):
        grey=s.m('hallgrey',0xb9b6ae,.8,dirt=.5);pink=s.m('hallpink',0x9a7062,.85,dirt=.4);base=s.m('hallbase',0x4a4744,.7);dark=s.m('halldark',0x3a3a3c,.6);edge=s.m('halledge',0x2e2d2e,.6);steel=s.m('steel2',0x55585a,.4,.5)
        def run(b,W,shops,seed):
            n=round(W/3.05);p=W/n;H=9.7;holes=[]
            for i in range(n):
                a,c=i*p+.28,(i+1)*p-.28
                holes+=[(a,c,5.55,7.15,'hall'),(a,c,7.65,9.15,'hall')]
            def tone(x,z):
                near=abs((x+p/2)%p-p/2)<.29
                if z<4.5:return grey if near and z>.7 else base
                if near:return grey
                return pink if 4.75<z<5.5 else grey
            for i in range(n):
                a,c=i*p+.28,(i+1)*p-.28;holes.append((a,c,.7 if shops[i%len(shops)]!='door' else .05,3.7,'shop'))
            s.wall(b,W,H,[h for h in holes if h[4]!='shop'],tone,.16,xcut=[i*p+q for i in range(n) for q in(.29,p-.29)],zcut=(.7,4.5,4.75,5.5)) if 0 else None
            # the wall in pieces: the shop line is open glass
            up=[h for h in holes if h[4]!='shop'];sh=[h for h in holes if h[4]=='shop'];xc=[x for i in range(n) for x in(i*p+.28,(i+1)*p-.28)]
            s.wall(b,W,H,[*up,*[(h[0],h[1],h[2],h[3],'skip') for h in sh]],tone,.16,xcut=xc,zcut=(.7,3.7,4.5,4.75,5.5))
            for i,h in enumerate(sh):
                k=shops[i%len(shops)];a,c,z0,z1=h[:4];fr=dark
                b.box(a,c,.10,.18,z1-.08,z1,fr);b.box((a+c)/2-.04,(a+c)/2+.04,.10,.18,z0,z1,fr);b.box(a,c,.10,.18,z0,z0+.1,fr)
                if k!='dark':
                    b.quad((a,.95,z0),(c,.95,z0),(c,.95,z1),(a,.95,z1),s.lit('in_'+k,dict(warm=0xf2b766,cool=0xcfe0d8,door=0xe6a95c)[k],1.7))
                    for q in range(5):       # goods on shelves, seen dark against the light
                        zz=z0+.25+q*.52
                        b.box(a+.05,c-.05,.80,.9,zz,zz+.04,dark)
                        x=a+.1
                        while x<c-.25:
                            w=s.r.uniform(.08,.26);hh=s.r.uniform(.12,.4);b.box(x,x+w,.78,.88,zz+.04,zz+.04+hh,s.m('goods%d'%s.r.randrange(5),[0x8a4a34,0x39594c,0xa98a4a,0x3d4d66,0x9b9484][s.r.randrange(5)],.8));x+=w+s.r.uniform(.01,.08)
            b.box(-.1,W+.1,-.42,.05,H,H+.22,edge);b.quad((0,-.42,H+.22),(W,-.42,H+.22),(W,12,H+1.2),(0,12,H+1.2),s.m('hallroof',0x4b5054,.6))
            b.box(0,W,-.16,.0,4.42,4.56,grey);b.box(0,W,-.10,.0,7.28,7.5,grey);b.quad((0,12,0),(W,12,0),(W,12,H),(0,12,H),grey)
            for x in(.0,W):b.quad((x,0,0),(x,12,0),(x,12,H),(x,0,H),grey)
            return p
        b=s.at('hall-east',-14,9,84.4);p=run(b,41.2,['cool','cool','door','warm','warm','warm','door','dark','cool','dark'],1)
        b.pipe([(9.15,-.16,9.6),(9.15,-.16,.2)],.07,s.m('pipe',0x5a2f26,.6),10)
        # awnings and a sign: a pawnbroker at the corner, as there was
        aw=s.m('awning',0x24407a,.75,dirt=.25)
        for i in(0,1,3,4,5):
            a,c=i*p+.2,(i+1)*p-.2;b.poly([(a,-.02,3.75),(c,-.02,3.75),(c,-1.25,2.95),(a,-1.25,2.95),(a,-1.25,2.70),(c,-1.25,2.70)],[(0,1,2,3),(3,2,5,4)],aw);b.poly([(a,-.02,3.75),(a,-1.25,2.95),(a,-.02,2.95)],[(0,1,2)],aw);b.poly([(c,-.02,3.75),(c,-1.25,2.95),(c,-.02,2.95)],[(0,1,2)],aw)
        b.obj(.0)
        s.board('pantti',-14,9,84.4,(.35,5.85,4.62,5.42),'PANTTILAINAAMO',0x1d3a72,0xf0ead8,.62,glowp=0)
        s.letters('VAASANHALLI',-14,9,84.4,10.3,-.44,9.98,.62,0xd9d4c6)
        s.board('halli',-14,9,84.4,(18.6,24.0,4.62,5.42),'KAUPPAHALLI',0x8b2a20,0xf6e9c9,.60,glowp=1.6)
        c=s.at('hall-south',-60,2.9,7.55);run(c,46.4,['warm','dark','cool','cool','warm','warm','door'],2);c.obj()
        s.board('pantti2',-60,2.9,7.55,(37.4,46.0,4.62,5.42),'PANTTI · OSTAA · LAINAA',0x1d3a72,0xf0ead8,.55,glowp=0)
    def board(s,name,x,y,turn,box,text,bg,fg,size,glowp=0.,font='BarlowCondensed-SemiBold'):
        x0,x1,z0,z1=box;h=z1-z0
        def d(q,k,im):q.rectangle((0,0,*im.size),fill=tuple(bg>>i&255 for i in(16,8,0)));q.text((im.size[0]/2,im.size[1]/2),text,font=F(font,size*k),fill=tuple(fg>>i&255 for i in(16,8,0)),anchor='mm')
        p=sign_tex('b_'+name,x1-x0,h,d);b=s.at('board',x,y,turn);b.box(x0,x1,-.20,-.02,z0,z1,s.m('steel2',0x55585a));b.quad((x0+.04,-.205,z0+.04),(x1-.04,-.205,z0+.04),(x1-.04,-.205,z1-.04),(x0+.04,-.205,z1-.04),s.picm('b_'+name,p,glowp));b.obj()
    def letters(s,text,x,y,turn,u,v,z,size,color):
        cu=bpy.data.curves.new(text,'FONT');cu.body=text;cu.font=bpy.data.fonts.load(FONT+'Barlow-SemiBold.ttf',check_existing=True);cu.size=size;cu.extrude=.05;cu.space_character=1.25;cu.materials.append(s.m('letters',color,.6,dirt=.15));o=bpy.data.objects.new(text,cu);bpy.context.scene.collection.objects.link(o)
        o.matrix_world=Matrix.Translation((x,y,.12))@Matrix.Rotation(R(turn),4,'Z')@Matrix.Translation((u,v,z))@Matrix.Rotation(R(90),4,'X')
    # ── the yellow brick tower behind it
    def tower(s):
        br=s.m('brickyellow',0xc69a5e,.85,dirt=.3,scale=.3);wh=s.m('cladding',0xc9c9c4,.7,dirt=.25);cap=s.m('cap',0x39332f,.6);rail=s.m('balcony',0x6f7274,.6,.2);gr=s.m('towerbase',0x5f564e,.7);fh=3.05;n=8;H=1.2+n*fh+.7
        b=s.at('tower-s',-27.5,50.4,5);W=18.5;holes=[]
        for f in range(1,n):
            z=1.2+f*fh
            holes+=[(9.3,10.5,z+.75,z+2.1,'two'),(13.4,15.2,z+.6,z+2.1,'plain')]
            if f>1:holes.append((5.0,7.2,z+.05,z+2.2,'wide'))
        s.wall(b,W,H,holes,lambda x,z:wh if x<4.4 else br,.14,xcut=(4.4,));b.box(0,4.4,-.35,0,0,H+2.2,wh);b.box(4.4,W+.15,-.2,.1,H,H+.3,cap)
        for f in range(2,n):
            z=1.2+f*fh;b.box(4.45,8.3,-1.35,0,z-.12,z+.02,rail)
            for q in range(16):b.box(4.5+q*.25,4.62+q*.25,-1.35,-1.31,z+.05,z+1.0,rail)
            b.box(4.45,8.3,-1.37,-1.29,z+1.0,z+1.06,rail)
            for x in(4.45,8.25):b.box(x,x+.05,-1.35,0,z+.05,z+1.0,rail)
        b.box(4.2,8.6,-1.5,0,H-.9,H-.75,cap);b.obj()
        e=s.at('tower-e',-9.07,52.0,86);W=15;holes=[]
        for f in range(1,n):
            z=1.2+f*fh;holes+=[(1.2,2.8,z+.6,z+2.1,'two'),(4.6,6.2,z+.6,z+2.1,'plain'),(8.2,9.8,z+.6,z+2.1,'two'),(11.6,13.6,z+.4,z+2.1,'two')]
        holes.append((1.0,5.6,.6,3.2,'wide'));s.wall(e,W,H,holes,lambda x,z:gr if z<3.6 else br,.14,zcut=(3.6,));e.box(-.1,W,-.2,.1,H,H+.3,cap)
        for f in range(3,n,1):
            z=1.2+f*fh;e.box(11.2,14.6,-1.1,0,z-.12,z+.02,cap)
            for q in range(14):e.box(11.25+q*.25,11.31+q*.25,-1.1,-1.06,z,z+1.0,cap)
            e.box(11.2,14.6,-1.12,-1.05,z+1.,z+1.05,cap)
        e.quad((0,0,H+.3),(W,0,H+.3),(W,16,H+.3),(0,16,H+.3),cap);e.obj()
        # the white block behind Vaasanhalli
        c=s.at('behind',-66,40,6);W=39;H=19;holes=[]
        for f in range(6):
            for i in range(9):holes.append((i*4.3+.6,i*4.3+3.9,1+f*3+.7,1+f*3+2.4,'wide'))
        s.wall(c,W,H,holes,lambda x,z:wh,.5);c.box(0,W,-.3,.2,H,H+.3,cap);s.side(c,W,H,wh,10);c.obj()
    # ── the old house with the red roof, along Vaasanpolku
    def old(s):
        ye=s.m('oldyellow',0xd9a95c,.85,dirt=.32);wh=s.m('oldwhite',0xe3dbc8,.85,dirt=.3);red=s.m('oldred',0x8c2f26,.6,dirt=.3);st=s.m('oldstone',0x6a5a4e,.85,scale=.4);trim=s.m('oldtrim',0xefe6d2,.8,dirt=.2)
        base=4.6;fh=3.55;H=base+4*fh+.4
        def front(b,W,cols,bows=(),stone=True):
            holes=[]
            for f in range(4):
                z=base+f*fh+.75;hh=2.05 if f<3 else 1.85
                for x,w in cols:holes.append((x-w/2,x+w/2,z,z+hh,'cross' if w>1.1 else 'slim'))
            for x,w in cols:
                if w>1.1:holes.append((x-.75,x+.75,1.5,3.6,'cross'))
            def tone(x,z):
                if z<1.1:return st
                if z>base+3*fh+.35:return wh
                f=int((z-base)/fh)
                if f in(1,2) and z>base:
                    for c,w in cols:
                        if abs(x-c)<w/2+.55:return wh
                return ye
            xc=[c+q*(w/2+.55) for c,w in cols for q in(-1,1)];s.wall(b,W,H,holes,tone,.2,xcut=[x for x in xc if 0<x<W],zcut=(1.1,base,base+fh,base+3*fh,base+3*fh+.35))
            for f in range(4):
                z=base+f*fh+.75
                for x,w in cols:b.box(x-w/2-.08,x+w/2+.08,-.1,.05,z-.09,z,red)
            b.box(-.02,W+.02,-.16,0,base-.05,base+.12,trim);z=base+3*fh+.1;b.box(-.05,W+.05,-.42,0,z+.18,z+.32,red);b.box(-.04,W+.04,-.34,0,z+.04,z+.18,trim)
            for i in range(int(W/.7)):b.box(i*.7+.2,i*.7+.42,-.28,0,z-.24,z+.04,trim)
            b.box(-.05,W+.05,-.4,0,H,H+.22,red)
            for x0,x1 in bows:        # a bay window, three sides of it
                z0,z1=base+fh*.0+.1,base+3*fh-.1;y=-.95;q=.75;P=[(x0,0),(x0+q,y),(x1-q,y),(x1,0)]
                for (a,c),(d,e) in zip(P,P[1:]):
                    L=math.hypot(d-a,e-c);bb=Build('bow');bb.M=b.M@Matrix.Translation((a,c,z0))@Matrix.Rotation(math.atan2(e-c,d-a),4,'Z');hs=[]
                    for f in range(3):hs.append((L*.16,L*.84,f*fh+.65,f*fh+2.7,'slim' if L<1.5 else 'cross'))
                    s.wall(bb,L,z1-z0,hs,lambda x,z:wh if z>fh else ye,.12,zcut=(fh,));bb.obj()
                b.poly([(p[0],p[1]-.0,z1) for p in P]+[((x0+x1)/2,0,z1+1.5)],[(0,1,4),(1,2,4),(2,3,4)],red);b.poly([(p[0],p[1],z0) for p in P]+[((x0+x1)/2,0,z0-.9)],[(1,0,4),(2,1,4),(3,2,4)],trim)
                b.box(x0+.2,x1-.2,-.1,2,H,H+2.2,ye);b.box(x0,x1,-.25,2,H+2.2,H+2.45,red)
            # the roof: red sheet, a steep skirt, chimneys along it
            b.poly([(0,-.3,H+.2),(W,-.3,H+.2),(W,1.3,H+2.5),(0,1.3,H+2.5),(0,6,H+4.4),(W,6,H+4.4)],[(0,1,2,3),(3,2,5,4)],red)
        a=(15,66);t=-48.7;b=s.at('old-sw',*a,t);cols=[(2.2,1.9),(10.2,1.7),(14.2,1.7),(18.2,1.7),(22.2,1.7),(29.8,1.7)];front(b,32,[*cols,(7.0,.8) if 0 else (31.0,.0001)][:6],bows=[(4.4,8.6),(24.2,28.2)])
        for x,w in((1.,2.4),(8.8,1.4),(13.4,2.),(18.8,1.3),(23.,1.8),(28.8,1.5),(31.2,.7)):b.box(x,x+w,1.6,2.8,H+1.2,H+4.4+s.r.uniform(-.3,.5),red);b.box(x-.08,x+w+.08,1.5,2.9,H+4.4,H+4.6,red)
        b.obj()
        # its corner, cut off, and the side that goes up the hill
        X=Matrix.Rotation(R(t),4,'Z');p1=Vector(a);d=-3.6;c=s.at('old-corner',a[0]-3.2,a[1]+4.0,-51-0) if 0 else None
        k=s.at('old-corner',12.6,71.0,-64.5);front(k,5.55,[(2.77,1.9)]);
        for i in range(7):k.box(.3+i*.75,.75+i*.75,-.3,.3,H+.2,H+1.0,red)
        k.obj()
        n=s.at('old-nw',26,90,-125.2);front(n,23.3,[(3,1.7),(7.5,1.7),(12,1.7),(16.5,1.7),(21,1.7)]);n.obj()
        # the eighties next to it
        oc=s.m('ochrebrick',0xb98a35,.85,dirt=.28,scale=.3);wb=s.m('whitebalc',0xd8d6cf,.7);gl=s.m('glazing',0x9fb0b2,.3);ang=R(t);o=(15+32*math.cos(ang),66+32*math.sin(ang));W=27;H2=20.;holes=[];g=s.at('ochre',*o,t)
        for f in range(1,6):
            z=.9+f*3.05
            for x,w in((2.2,2.6),(11.6,2.6),(15.4,2.6)):holes.append((x-w/2,x+w/2,z+.95,z+(2.1 if f<5 else 1.75),'wide'))
            for x in(6.6,20.6):holes.append((x-2.6,x+2.6,z+.1,z+2.4,'wide'))
        s.wall(g,W,H2,holes+[(1,25,.5,3.2,'wide')],lambda x,z:oc,.35)
        for f in range(1,5):
            for x in(6.6,20.6):z=.9+f*3.05;g.box(x-2.75,x+2.75,-1.0,.1,z-.1,z+1.1,wb);g.box(x-2.75,x+2.75,-1.0,-.95,z+1.12,z+2.3,gl) if f>2 else None
        g.box(-.05,W+.1,-.18,.2,H2,H2+.3,s.m('cap',0x39332f));g.quad((0,0,H2+.3),(W,0,H2+.3),(W,14,H2+.3),(0,14,H2+.3),s.m('cap',0x39332f));g.obj()
        e=s.at('ochre-e',o[0]+W*math.cos(ang),o[1]+W*math.sin(ang),24);holes=[(x-1.2,x+1.2,.9+f*3.05+.9,.9+f*3.05+2.1,'wide') for f in range(1,6) for x in(2.5,7.5,12.5,17.5,22.5)];s.wall(e,26,H2,holes,lambda x,z:oc,.25);e.box(0,26,-.18,.2,H2,H2+.3,s.m('cap',0x39332f));e.obj()
    # ── plain neighbours: one wall, rows of windows, a roof
    def plainhouse(s,x,y,turn,W,floors,color,roofc,fh=3.3,base=4.,kind='cross',pitch=2.9,rise=3.4,w=1.35,h=1.75,shops=False,name='house'):
        b=s.at(name,x,y,turn);H=base+floors*fh+.3;n=max(2,int(W/pitch));p=W/n;holes=[]
        for i in range(n):
            c=(i+.5)*p
            for f in range(floors):holes.append((c-w/2,c+w/2,base+f*fh+.8,base+f*fh+.8+h,kind))
            holes.append((c-p*.38,c+p*.38,.6,3.2,'wide') if shops else (c-.6,c+.6,1.4,2.9,'cross'))
        c=s.m('h%06x'%color,color,.85,dirt=.35);st=s.m('stone%06x'%color,int('%02x%02x%02x'%tuple(int((color>>i&255)*.5) for i in(16,8,0)),16),.8)
        s.wall(b,W,H,holes,lambda x,z:st if z<(3.7 if shops else 1.1) else c,.2,zcut=(3.7 if shops else 1.1,));b.box(0,W,-.1,0,base-.1,base+.08,c);s.side(b,W,H,c);s.roof(b,W,H,s.m('r%06x'%roofc,roofc,.55,dirt=.25),rise);b.obj();return b,H
    def around(s):
        P=s.plainhouse
        # up Kinaporinkatu, north of Vaasankatu
        P(-33,81,-5,30,4,0xcfa565,0x68777f,w=1.4,name='n1');P(-3,78.4,46,20,4,0xcfa565,0x68777f,name='n2');b,H=P(10.9,92.8,46,14,5,0x97553a,0x55595c,fh=3.2,name='n3');P(20.6,102.9,46,18,5,0x9aa277,0x4e4c49,fh=3.1,name='n4');P(33,116,46,30,5,0xb7a98b,0x4e4c49,name='n5')
        P(-70,86,-5,36,5,0xc3b69a,0x4e4c49,name='n0')
        P(31,97,-126,16,5,0xb8a07a,0x4e4c49,name='n6') if 0 else None
        # the far side of Helsinginkatu, seen when one turns round (facing north: turn 180)
        P(-32,-17,184,26,6,0xd7bf7f,0x4b4a48,fh=3.1,shops=True,w=1.5,h=1.5,kind='two',name='s1');P(-60,-19,185,30,6,0x8fa488,0x4b4a48,shops=True,name='s2')
        # Pengerkatu goes south at x -28; then the long pale block with its raised end, and the grey one
        P(8,-20,180,30,7,0xd9c58c,0x6a675f,fh=3.05,shops=True,w=1.5,h=1.45,kind='two',rise=1.2,name='s3');P(27,-20,180,19,7,0xa3a59a,0x6a675f,fh=3.05,shops=True,w=1.5,h=1.45,kind='two',rise=1.2,name='s4')
        b=s.at('s5',40.5,-20,180);tw=s.m('hd9c58c',0xd9c58c);hs=[(1.2+i*1.75,2.5+i*1.75,3.7+f*3.05+.8,3.7+f*3.05+2.2,'two') for f in range(8) for i in range(7)];s.wall(b,13.5,28.6,hs+[(.8,12.6,.6,3.2,'wide')],lambda x,z:s.m('stoned9c58c',0x6c6246) if z<3.7 else tw,.18,zcut=(3.7,));s.side(b,13.5,28.6,tw,14);b.box(-1.1,14.6,-1.1,15,28.6,28.9,s.m('cap',0x39332f));b.obj()
        P(95,-24,176,34,7,0xd8a27a,0x7b8a90,fh=3.1,shops=True,name='s6');P(150,-6,200,50,7,0xb7a98b,0x4e4c49,shops=True,name='s7')
        P(108,60,-140,40,8,0xb0a04c,0x4e4c49,fh=3.2,base=1,w=1.9,h=1.8,pitch=2.4,kind='two',rise=.6,name='e1')
        P(-110,-2,12,48,5,0xcfa565,0x4e4c49,shops=True,name='w1');P(-94,-22,186,44,5,0xb7a98b,0x4e4c49,shops=True,name='w2')
    # ── the metro: steel, glass and a red band that is lit day and night
    def metro(s):
        st=s.m('steel',0x9a9d9c,.32,.85,dirt=.35);dk=s.m('metrodark',0x3b3f42,.5,.3);tile=s.m('tile',0xb7a78a,.5,dirt=.2);lt=s.lit('tubes',0xfff0d2,4.);rail=s.m('esc',0x23262a,.5)
        def d(q,k,im):
            W,H=im.size;red=(214,44,34);q.rectangle((0,0,W,H),fill=(246,226,182));q.rectangle((0,0,W,H*.47),fill=red);f=F('Barlow-SemiBold',H*.36);g=F('Barlow-Medium',H*.20)
            for i,t in enumerate(('Sörnäinen','Sörnäs')):
                x=W*(.015+i*.335);q.rectangle((x,H*.07,x+H*.36,H*.42),fill=(250,240,214));q.text((x+H*.18,H*.245),'M',font=F('Barlow-SemiBold',H*.34),fill=red,anchor='mm');q.text((x+H*.46,H*.235),t,font=f,fill=(250,240,214),anchor='lm')
            q.text((W*.075,H*.60),'Avoinna  Ma–La  Må–Lö     5.15 – 23.30',font=g,fill=(30,28,26),anchor='lm');q.text((W*.075,H*.83),'Öppen      Su         Sö            6.15 – 23.30',font=g,fill=(30,28,26),anchor='lm')
            for x in(.336,.668):q.rectangle((W*x-2,0,W*x+2,H),fill=(60,60,60))
        p=sign_tex('b_metro',7.2,.86,d)
        t=-88;b=s.at('metro-front',22.4,27.2,t);W=8.6;H=3.95
        b.box(0,W,0,.12,3.05,H,st);b.box(-.12,W+.12,-.12,.2,H,H+.24,st)
        for x in(0,W-.5):b.box(x,x+.5,-.02,.3,0,3.1,st)
        b.box(.5,W-.5,-.16,.02,2.32,3.2,st);b.quad((.6,-.165,2.35),(W-.6,-.165,2.35),(W-.6,-.165,3.17),(.6,-.165,3.17),s.picm('b_metro',p,2.1))
        n=6;q=(W-1.0)/n
        for i in range(n+1):b.box(.5+i*q-.05,.5+i*q+.05,-.02,.10,0,2.32,st)
        for z in(.02,.95,2.22):b.box(.5,W-.5,-.02,.10,z,z+.10,st)
        b.quad((.5,.04,0),(W-.5,.04,0),(W-.5,.04,2.3),(.5,.04,2.3),s.see('doorglass'))
        # inside: a tiled hall, tubes, the heads of the escalators
        b.quad((0,7,0),(W,7,0),(W,7,3),(0,7,3),tile);b.quad((0,0,3),(W,0,3),(W,9,3),(0,9,3),dk);b.quad((0,0,.01),(W,0,.01),(W,9,.01),(0,9,.01),s.m('hallfloor',0x6b665c,.35))
        for x in(1.6,4.3,7.0):b.box(x-.08,x+.08,.6,6.6,2.86,2.92,lt)
        for x in(2.0,3.5,5.0,6.5):b.box(x-.08,x+.08,3.2,7,0,1.0,rail)
        b.obj(.0)
        ang=R(t);cx,cy=22.4+W*math.cos(ang),27.2+W*math.sin(ang);c=s.at('metro-side',cx,cy,2);W2=24;holes=[(1.0+i*2.35,1.0+i*2.35+2.15,.95,3.0,'wide') for i in range(9)];s.wall(c,W2,H,holes,lambda x,z:s.m('metrobrick',0x4b4a4a,.7) if z<.95 else dk,.12,zcut=(.95,));c.box(-.12,W2,-.12,.2,H,H+.24,st);c.quad((0,0,H+.2),(W2,0,H+.2),(W2,9,H+.2),(0,9,H+.2),dk)
        for i in range(4):c.quad((1.05+i*2.35,.11,1.0),(3.1+i*2.35,.11,1.0),(3.1+i*2.35,.11,2.95),(1.05+i*2.35,.11,2.95),s.lit('kioski',0xffd27e,2.3))
        c.obj();s.board('kioski',cx,cy,2,(1.0,5.6,3.06,3.86),'KIOSKI',0xf3c23a,0x233a7c,.72,1.9)
        v=Build('vents');v.M=Matrix.Translation((cx+4.4,cy+5.5,0))
        for i in range(4):v.turned([(.42,3.8),(.42,7.2),(.36,7.2),(.36,3.8)],(i*.95,0,0),st,24)
        v.obj()
        # the pole with the M
        m=Build('M-pole');m.turned([(.06,0),(.06,4.1)],(9.6,14.5,.12),st,12);m.box(9.2,10.0,14.36,14.64,3.7,4.7,s.m('Mred',0xc9281f,.4,dirt=.1));g=sign_tex('b_M',.8,1.,lambda q,k,im:(q.rectangle((0,0,*im.size),fill=(205,38,30)),q.text((im.size[0]/2,im.size[1]*.36),'M',font=F('Barlow-SemiBold',.72*k),fill=(250,244,232),anchor='mm'),q.line((im.size[0]*.3,im.size[1]*.9,im.size[0]*.7,im.size[1]*.68),fill=(250,244,232),width=int(k*.05))))
        for a,c1,y in((9.2,10.0,14.355),(10.0,9.2,14.645)):m.quad((a,y,3.7),(c1,y,3.7),(c1,y,4.7),(a,y,4.7),s.picm('b_M',g,1.3))
        m.obj();
    def see(s,name):
        if name not in s.M:s.M[name]=glass(name,(.86,.90,.90),.8)
        return s.M[name]
    # ── the ground
    def ground(s):
        def gr(name,path,scale,c,level,k=1.):
            m=Mat(name);p=m.pos();v=m.scaled(p,1/scale);im=lambda f,d=False:(lambda o:(setattr(o,'image',bpy.data.images.load(f,check_existing=True)),setattr(o.image.colorspace_settings,'name','Non-Color' if d else 'sRGB'),m.t.links.new(v,o.inputs[0]),o.outputs[0])[-1])(m.t.nodes.new('ShaderNodeTexImage'))
            col=im(path);pu=m.tex('puddle.png',m.scaled(p,1/21,(.37,.11,0)),True).outputs[0];pu2=m.tex('puddle.png',m.scaled(p,1/6.1),True).outputs[0]
            wat=m.math('ADD',m.math('ADD',m.math('MULTIPLY',m.math('SUBTRACT',pu,.5),2.6),m.math('MULTIPLY',m.math('SUBTRACT',pu2,.5),1.0)),level);wet=m.ramp(wat,-.10,.16);damp=m.ramp(wat,-1.1,.1)
            c1=m.mul(col,lin(c));ro=m.math('SUBTRACT',.62,m.math('ADD',m.math('MULTIPLY',damp,.30),m.math('MULTIPLY',wet,.28)))
            s.M[name]=m.end(m.bsdf(Base_Color=m.mix(damp,c1,m.mul(c1,(.55,.55,.58))),Roughness=ro,Specular_IOR_Level=.5,IOR=1.45));return s.M[name]
        def paint(name,fn,n=1024):
            p=HD+'tex/g_'+name+'.png'
            if not os.path.exists(p):im=Image.new('RGB',(n,n),(150,150,150));fn(ImageDraw.Draw(im),n,random.Random(3));im.save(p)
            return p
        def bricks(q,n,r):           # herring rows of clinker, 21 x 10.5 cm, in 3.36 m
            q.rectangle((0,0,n,n),fill=(86,84,82));a=n/16;h=n/32
            for j in range(32):
                for i in range(-1,17):
                    x=(i+(j%2)*.5)*a;c=int(176+r.gauss(0,13));q.rectangle((x+1.5,j*h+1.5,x+a-1.5,j*h+h-1.5),fill=(c,c-5,c-9))
        def setts(q,n,r):
            q.rectangle((0,0,n,n),fill=(70,69,68));h=n/20
            for j in range(20):
                x=-r.random()*h
                while x<n:
                    w=h*r.uniform(1.,1.6);c=int(160+r.gauss(0,18));q.rounded_rectangle((x+2.5,j*h+2.5,x+w-2.5,j*h+h-2.5),9,fill=(c,c-3,c-5));x+=w
        def flat(q,n,r):
            q.rectangle((0,0,n,n),fill=(165,165,165))
            for i in range(9000):x,y=r.random()*n,r.random()*n;c=int(165+r.gauss(0,14));q.point((x,y),fill=(c,c,c))
        def slabs(q,n,r):
            q.rectangle((0,0,n,n),fill=(80,80,80));h=n/8
            for j in range(8):
                for i in range(-1,5):x=(i+(j%2)*.5)*n/4;c=int(178+r.gauss(0,8));q.rectangle((x+2,j*h+2,x+n/4-2,j*h+h-2),fill=(c,c,c-2))
        B=gr('gbrick',paint('brick',bricks),3.36,0x8d7a70,-.05);S=gr('gsett',paint('sett',setts),2.4,0x86817c,.0);A=gr('gasph',paint('flat',flat),4.,0x5d5f62,.05);L=gr('gslab',paint('slab',slabs),2.8,0x97928a,-.1);kerb=s.m('kerb',0x9c9791,.6,dirt=.3);ra=s.m('rail',0x8d8f90,.25,.9,dirt=.1);bk=s.m('gap',0x141414,.8);pt=s.m('paint',0xd2cfc6,.6,dirt=.55,scale=.6)
        b=Build('ground');f=lambda x0,x1,y0,y1,z,m:b.quad((x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z),m)
        f(-170,170,-9.6,7.5,0,A)
        for t in(-3.6,-.4):
            for q0,q1 in((-.9,-.56),(-.50,.50),(.56,.9)):pass
            f(-170,170,t-1.05,t+1.05,.004,S)
            for q in(-.5,.5):b.box(-170,170,t+q-.035,t+q+.035,.0,.011,ra);b.box(-170,170,t+q+.035,t+q+.06,.0,.0085,bk)
        # the crossing
        for i in range(17):
            y=-9.2+i*1.0
            if abs(y+3.6)<1.35 or abs(y+.4)<1.35:pass
            f(-5.6,-1.4,y,y+.5,.0125,pt)
        f(-170,-6.5,3.5,3.62,.006,pt);f(-.4,170,3.5,3.62,.006,pt)
        b.box(-170,170,7.5,7.8,-.1,.12,kerb);f(-170,170,7.8,9.1,.12,L);f(-14,60,9.1,11.0,.121,S);f(-170,170,11.0,140,.118,A);f(-13,60,11.0,64,.122,B);[f(-13,60,y,y+.35,.1235,S) for y in range(15,64,5)];[f(x,x+.35,11.0,64,.1236,S) for x in range(-10,60,5)];f(-170,-14,9.1,11.,.12,L)
        b.box(-170,170,-9.9,-9.6,-.1,.12,kerb);f(-170,170,-30,-9.9,.12,L);f(-170,170,-140,-30,.1,A)
        for x in range(-170,170):b.box(x,x+.015,7.49,7.81,0,.1215,bk);b.box(x,x+.015,-9.91,-9.59,0,.1215,bk)
        b.obj()
        # leaves of the oaks
        r=s.r;q=Build('leaves')
        for i in range(2600):
            x=r.gauss(3,14);y=r.choice([r.gauss(7.35,.12),r.uniform(8,42),r.uniform(8,24)]);z=.128 if y>7.8 else .008
            if 7.48<y<7.82:continue
            a=r.uniform(0,6.28);k=r.uniform(.05,.09);c,d=math.cos(a)*k,math.sin(a)*k;q.poly([(x-c,y-d,z),(x+d*.5,y-c*.5,z+.01),(x+c,y+d,z),(x-d*.5,y+c*.5,z+.012)],[(0,1,2,3)],s.m('leaf%d'%(i%3),[0x9a5a20,0xb47a2a,0x6e4218][i%3],.7))
        q.obj()
    def tree(s,x,y,seed,h=8.5,leaves=1.,layer=None):
        r=random.Random(seed);b=Build('tree');bark=s.m('bark',0x3c322a,.9,scale=.8);tips=[]
        def grow(p,d,l,rad,lev):
            n=5;path=[p];q=np.array(p,float);v=np.array(d,float)
            for i in range(n):v+=np.array([r.gauss(0,.12),r.gauss(0,.12),r.gauss(.03,.07)]);v/=np.linalg.norm(v);q=q+v*l/n;path.append(q.copy())
            rr=np.linspace(rad,rad*.64,n+1);b.pipe(path,rr,bark,9 if lev<2 else 5 if lev<4 else 3)
            if lev>2:tips.extend(path[1:])
            if lev>=5:return
            for i in range(3 if lev<4 else 2):
                t=r.uniform(.45,1.) if i else 1.;k=int(t*n);a=r.uniform(0,6.28);sp=r.uniform(.5,1.0);u=np.cross(v,[math.cos(a),math.sin(a),.2]);u/=np.linalg.norm(u);grow(path[k],v*math.cos(sp)+u*math.sin(sp),l*r.uniform(.62,.82),rr[k]*.72,lev+1)
        grow((x,y,.1),(0,0,1),h*.30,.17,0)
        L=[s.m('oak%d'%i,c,.8,dirt=.2) for i,c in enumerate([0xb07a2c,0x8f6226,0x7d7a34])]
        for i in range(int(1500*leaves)):
            c=np.array(tips[r.randrange(len(tips))])+[r.gauss(0,.22),r.gauss(0,.22),r.gauss(0,.18)];u=np.array([r.gauss(0,1) for _ in range(3)]);u/=np.linalg.norm(u);w=np.cross(u,[r.gauss(0,1) for _ in range(3)]);w/=np.linalg.norm(w);k=r.uniform(.07,.13);b.poly([c-u*k,c+w*k*.55,c+u*k,c-w*k*.55],[(0,1,2,3)],L[i%3])
        g=s.m('grate',0x3a3a3a,.6,.4);b.box(x-.75,x+.75,y-.75,y+.75,.12,.135,g)
        for a in(0,2.1,4.2):b.pipe([(x+.5*math.cos(a),y+.5*math.sin(a),.12),(x+.28*math.cos(a),y+.28*math.sin(a),1.1)],.03,s.m('stake',0x4f6055,.7),6)
        o=b.obj();return o
    def fence(s,x0,x1,y,layer='near'):
        b=Build('fence');m=s.m('fence',0x24282b,.4,.4,dirt=.2);n=max(1,round((x1-x0)/1.7))
        for i in range(n+1):x=x0+(x1-x0)*i/n;b.turned([(.03,0),(.03,1.02),(0,1.05)],(x,y,.12),m,12);b.turned([(.06,0),(.06,.03),(0,.03)],(x,y,.12),m,12)
        for z in(1.12,.62):b.pipe([(x0,y,z),((x0+x1)/2,y,z),(x1,y,z)],.026,m,10)
        o=b.obj();s.near.append(o);return o
    def wires(s):
        w=s.m('wire',0x17181a,.6);b=Build('wires')
        for y in(-3.6,-.4):b.pipe([(x,y+.1*math.sin(x*.16),5.6) for x in np.linspace(-170,170,120)],.019,w,5)
        lampm=s.m('lampshade',0x8c9290,.5,.4)
        for x in(-52,-26,1.5,28,54,80):
            sag=lambda t:8.7-1.1*(1-(2*t-1)**2);ya,yb=9.5 if x<-14 else 12.,-19;P=[(x,ya+(yb-ya)*t,sag(t)) for t in np.linspace(0,1,24)];b.pipe(P,.012,w,5)
            for y in(-3.6,-.4):b.pipe([(x,y,sag((ya-y)/(ya-yb))),(x,y+.05,5.6)],.008,w,4)
            if x>-14:b.turned([(.11,0),(.09,1.),(.075,9.)],(x,ya,.12),s.m('pole',0x6d7274,.5,.4),12)
            t=(ya+1.6)/(ya-yb);z=sag(t)-.3;b.turned([(0,.2),(.08,.2),(.12,.1),(.36,.0),(.36,-.05),(0,-.02)],(x,-1.6,z),lampm,20)
            for q in(-1.6,):s.lights.append((x,q,z-.05))
        b.obj()
    def things(s):
        ora=s.m('orange',0xd9701f,.55,dirt=.25);gn=s.m('bin',0x1f5a45,.55,dirt=.3);dk=s.m('column',0x33403a,.6);b=Build('things');z=.12
        for x in(3.6,4.25):b.box(x-.28,x+.28,16.7,17.2,z+.15,z+1.25,ora);b.box(x-.25,x+.25,16.75,17.15,z,z+.15,dk);b.box(x-.18,x+.18,16.69,16.7,z+.95,z+1.02,dk)
        for x,y in((6.6,12.4),(17.6,21.),(-6.5,24.5)):b.turned([(.27,.16),(.30,.2),(.31,.95),(.33,1.0),(.20,1.16),(0,1.18)],(x,y,z),gn,20);b.turned([(.05,0),(.05,.2)],(x,y,z),dk,8)
        # the round concrete lift head in the middle of the square
        con=s.m('concrete',0x8f8b84,.85,dirt=.6,scale=.35);b.turned([(2.6,0),(2.6,2.7),(2.75,2.7),(2.75,2.95),(0,2.95)],(6.2,37,z),con,40)
        for i in range(26):
            a=i/26*6.283;cx,cy=6.2+2.63*math.cos(a),37+2.63*math.sin(a)
            for q in(.55,.95,1.35,1.75):b.obj if 0 else b.box(cx-.04,cx+.04,cy-.04,cy+.04,z+q,z+q+.22,dk)
        # benches of planks, and the people's own seat: a low wall round the trees
        for x,y,w in((13.2,25,2.2),(17.4,29,2.2),(1.2,33,2.2)):
            for q in range(3):b.box(x,x+w,y+q*.15,y+q*.15+.12,z+.42,z+.47,s.m('bench',0x7d5a38,.7))
            for q in(.2,w-.3):b.box(x+q,x+q+.1,y,y+.42,z,z+.42,dk)
        # notice cases
        for i,x in enumerate((-1.6,.4)):b.box(x-.9,x+.9,19.0,19.2,z+.5,z+2.1,dk);b.box(x-.82,x+.82,18.98,19.0,z+.6,z+2.0,s.m('notice%d'%i,[0xd9b64a,0xb9c0bd][i],.6,dirt=.3))
        # bicycles leaning at the hall
        for i in range(7):
            x,y=-10.6+i*.09,13+i*.62;a=1.45
            for q in(-.5,.5):
                P=[(x+.33*math.cos(t)*math.cos(a)*0+.0+q*.0+.33*math.cos(t)*1.,y+q*.0,z+.34+.33*math.sin(t)) for t in np.linspace(0,6.283,17)];P=[(p[0]+q*1.0,p[1],p[2]) for p in P];b.pipe(P,.018,dk,5)
            b.pipe([(x-.5,y,z+.34),(x-.2,y,z+.8),(x+.35,y,z+.82),(x+.5,y,z+.34)],.018,[ora,gn,s.m('awning',0x24407a),dk][i%4],5);b.pipe([(x-.2,y,z+.8),(x-.02,y,z+.34),(x+.35,y,z+.82)],.018,[ora,gn,s.M['awning'],dk][i%4],5);b.box(x-.32,x-.08,y-.07,y+.07,z+.9,z+.96,dk);b.pipe([(x+.35,y,z+.82),(x+.32,y,z+1.02),(x+.32,y-.25,z+1.05)],.014,dk,5)
        b.obj()
        # the poster pillar
        c=Build('pillar');c.turned([(.75,0),(.75,.35),(.66,.4)],(-5.6,13.8,z),con,36);a=np.linspace(0,2*np.pi,37);m=Mat('posters');m.end(m.bsdf(Base_Color=m.tex('posters.png',m.n('ShaderNodeTexCoord').outputs['UV']).outputs[0],Roughness=.6));c.grid([np.stack([-5.6+np.cos(a)*.65,13.8+np.sin(a)*.65,np.full(37,zz)],-1) for zz in(.5,3.0)],m.m,uv=[[(k/36*2,v) for k in range(37)] for v in(0,1)]);c.turned([(.66,2.9),(.80,2.95),(.80,3.12),(.55,3.3),(0,3.36)],(-5.6,13.8,z),dk,36);c.obj()
        # signs on poles
        def tri(q,k,im):W,H=im.size;q.rectangle((0,0,W,H),fill=(32,84,158));q.polygon([(W*.5,H*.12),(W*.1,H*.85),(W*.9,H*.85)],fill=(238,236,228));q.line([(W*.5,H*.4),(W*.5,H*.62),(W*.36,H*.8)],fill=(20,20,20),width=int(W*.07));q.line([(W*.5,H*.62),(W*.62,H*.8)],fill=(20,20,20),width=int(W*.07));q.ellipse((W*.45,H*.28,W*.55,H*.38),fill=(20,20,20))
        p=sign_tex('b_cross',.6,.6,tri);d=Build('crossing-sign')
        for x,y,f in((-.7,8.1,-1),(-6.3,-10.2,1)):
            d.turned([(.03,0),(.03,3.0)],(x,y,z),s.m('pole',0x6d7274),10)
            for sd in(-1,1):a,e=(x-.3,x+.3) if sd<0 else (x+.3,x-.3);d.quad((a,y+sd*.04,2.45),(e,y+sd*.04,2.45),(e,y+sd*.04,3.05),(a,y+sd*.04,3.05),s.picm('b_cross',p))
        d.obj()
    def stop(s):
        kerb=s.M['kerb'];b=Build('stop');b.box(-1,34,1.0,3.45,-.1,.17,kerb);b.quad((-1,1.28,.172),(34,1.28,.172),(34,3.2,.172),(-1,3.2,.172),s.M['gslab']);b.quad((-1,1.12,.1725),(34,1.12,.1725),(34,1.3,.1725),(-1,1.3,.1725),s.m('edgeline',0xd8d2c0,.6,dirt=.4,scale=.6));b.obj()
        st=s.m('shelter',0x4a5256,.4,.6,dirt=.2);g=Build('shelter');x0,x1=17.2,21.4
        for x in(x0,(x0+x1)/2,x1):g.box(x-.04,x+.04,2.95,3.03,.17,2.55,st)
        for x in(x0,x1):g.box(x-.04,x+.04,1.95,2.03,.17,2.5,st)
        g.box(x0-.25,x1+.25,1.55,3.2,2.52,2.62,st);g.box(x0,x1,2.96,3.02,.45,.5,st);g.box(x0,x1,2.5,2.9,.6,.65,s.m('bench',0x7d5a38,.7));g.quad((x0,2.99,.5),(x1,2.99,.5),(x1,2.99,2.5),(x0,2.99,2.5),s.see('doorglass'));g.box(x0-.05,x0+.05,1.95,2.95,.4,2.3,s.lit('adbox',0xf4ead2,1.2));g.obj()
        def d(q,k,im):
            W,H=im.size;q.rectangle((0,0,W,H),fill=(236,190,46));q.rectangle((0,H*.62,W,H),fill=(244,240,228));q.rounded_rectangle((W*.28,H*.07,W*.72,H*.36),18,fill=(24,24,24));q.rectangle((W*.34,H*.13,W*.66,H*.23),fill=(236,190,46));q.line((W*.5,H*.07,W*.62,H*.01),fill=(24,24,24),width=8);q.text((W/2,H*.50),'Sörnäinen (M)',font=F('Barlow-SemiBold',H*.105),fill=(20,20,20),anchor='mm');q.text((W/2,H*.81),'1   3   8',font=F('Barlow-SemiBold',H*.26),fill=(20,20,20),anchor='mm')
        p=sign_tex('b_stop',.62,.62,d,420);m=Build('stopsign');m.turned([(.035,0),(.035,3.2)],(1.9,2.95,.17),s.m('pole',0x6d7274),12)
        for a,c,y in((1.6,2.22,2.90),(2.22,1.6,3.0)):m.quad((a,y,2.6),(c,y,2.6),(c,y,3.22),(a,y,3.22),s.picm('b_stop',p))
        m.obj()
        for nm,x,y,t,box,tx,bg,fg,gl in(('kir',8,-20,180,(3,9,2.85,3.55),'KIRPPUTORI',0x7a1f2a,0xf3e6c4,0),('par',8,-20,180,(12,16,2.85,3.55),'PARTURI',0xe9e4d4,0x24395c,0),('baa',27,-20,180,(4,8.4,2.85,3.55),'BAARI 8',0x16324a,0xf2c04a,1.4),('keb',27,-20,180,(12,17,2.85,3.55),'GRILLI · KEBAB',0xb5271f,0xfff0d0,1.4),('lei',-32,-17,184,(2,8,2.75,3.45),'LEIPOMO',0xe8dcc0,0x6b3a20,0),('kuk',-32,-17,184,(13,17,2.75,3.45),'KUKAT',0x2a6a44,0xf4ecd4,1.2)):s.board(nm,x,y,t,box,tx,bg,fg,.5,gl)
    def gables(s):   # end walls of Helsinki: bare, patched, with an old painted advertisement
        def d(q,k,im):
            W,H=im.size;q.rectangle((0,0,W,H),fill=(196,170,104));r=random.Random(4);q.rectangle((W*.10,H*.08,W*.90,H*.62),fill=(150,56,44));q.rectangle((W*.13,H*.10,W*.87,H*.60),outline=(236,214,168),width=int(k*.10));f=F('BarlowCondensed-Bold',H*.115)
            for t,y in(('KAHVI',.20),('LEIPÄ',.32),('MAITO',.44)):q.text((W/2,H*y),t,font=f,fill=(238,220,178),anchor='mm')
            q.text((W/2,H*.545),'Helsinginkatu 14',font=F('Barlow-SemiBold',H*.030),fill=(236,214,168),anchor='mm')
            for i in range(2600):
                x,y=r.random()*W,H*(.06+.6*r.random());a=r.uniform(2,k*.16);q.ellipse((x,y,x+a,y+a*r.uniform(.4,1.6)),fill=(196+r.randrange(-8,8),170,104)) if r.random()<.55 else None
            for i in range(9):x=r.random()*W;w=r.uniform(.5,2)*k;y=r.random()*H;q.rectangle((x,y,x+w,y+w*r.uniform(.5,2)),fill=(188+r.randrange(-10,8),163,100))
        p=sign_tex('b_gable',10.4,19.,d,60);b=s.at('gable',-32,-17,184);b.quad((-.02,11,4.2),(-.02,.6,4.2),(-.02,.6,23.),(-.02,11,23.),s.picm('b_gable',p,rough=.85));
        for z in(8.,14.5,20.6):b.quad((-.05,10.2,z),(-.05,9.3,z),(-.05,9.3,z+1.5),(-.05,10.2,z+1.5),s.pane())
        b.obj()
        # down-pipes, balconies and a cornice on the long pale block, so that it is a house and not a wall
        c=s.at('s3x',8,-20,180);rail=s.m('balcony',0x6f7274,.6,.2);pp=s.m('pipe2',0x7d7560,.6)
        for x in(.35,10.1,19.9,29.6):c.pipe([(x,-.12,25.4),(x,-.12,.3)],.07,pp,8)
        for f in range(1,7):
            z=4+f*3.05+.55
            for x in(6.9,16.9,26.9):
                c.box(x-1.5,x+1.5,-1.15,0,z-.1,z+.05,rail);c.box(x-1.5,x+1.5,-1.17,-1.10,z+.95,z+1.02,rail);c.quad((x-1.5,-1.14,z+.08),(x+1.5,-1.14,z+.08),(x+1.5,-1.14,z+.92),(x-1.5,-1.14,z+.92),s.m('balcfront%d'%((f+int(x))%3),[0xd8cfae,0xc9b478,0x8f9c86][(f+int(x))%3],.7))
        c.obj()
    def sky(s,day=True):
        if NIGHT:   # sodium lamps on the wires, a town's glow low in the cloud, and nothing else
            w=bpy.data.worlds.new('w');bpy.context.scene.world=w;w.use_nodes=True;t=w.node_tree;bg=t.nodes['Background'];tc=t.nodes.new('ShaderNodeTexCoord');sx=t.nodes.new('ShaderNodeSeparateXYZ');t.links.new(tc.outputs['Generated'],sx.inputs[0]);cr=t.nodes.new('ShaderNodeValToRGB');t.links.new(sx.outputs[2],cr.inputs[0]);e=cr.color_ramp.elements;e[0].position=.0;e[0].color=(.085,.062,.058,1);e[1].position=.6;e[1].color=(.020,.028,.052,1);t.links.new(cr.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=1.
            for x,y,z in s.lights:light('POINT',(x,y,z),(1.,.56,.22),900,.16)
            b=Build('bulbs');bm=s.lit('bulb',0xffb45e,14.)
            for x,y,z in s.lights:b.turned([(0,0),(.17,.0),(.13,-.09),(0,-.13)],(x,y,z+.03),bm,16)
            b.obj()
            for x,y in((3.2,22.),(15.,33.),(-3.,41.)):   # the square's own lamps, taller than a man
                b=Build('parklamp');b.turned([(.07,0),(.05,4.3)],(x,y,.12),s.m('pole',0x6d7274,.5,.4),10);b.turned([(0,0),(.20,.05),(.24,.34),(0,.5)],(x,y,4.4),s.lit('globe',0xffd9a0,5.),18);b.obj();light('POINT',(x,y,5.2),(1.,.70,.40),260,.22)
            light('AREA',(18.,23.,2.6),(1.,.80,.52),190,3.,to=(10,20,0)).visible_glossy=False;return
        w=bpy.data.worlds.new('w');bpy.context.scene.world=w;w.use_nodes=True;t=w.node_tree;bg=t.nodes['Background'];tc=t.nodes.new('ShaderNodeTexCoord');sx=t.nodes.new('ShaderNodeSeparateXYZ');t.links.new(tc.outputs['Generated'],sx.inputs[0]);cr=t.nodes.new('ShaderNodeValToRGB');t.links.new(sx.outputs[2],cr.inputs[0]);e=cr.color_ramp.elements;e[0].position=.0;e[0].color=(.62,.63,.62,1);e[1].position=.7;e[1].color=(.40,.45,.52,1);t.links.new(cr.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=1.0
        light('SUN',(0,0,30),(1.,.93,.82),1.1,to=(14,24,0)).data.angle=R(16)
    def build(s,trees=True):
        s.ground();s.hall();s.tower();s.old();s.around();s.metro();s.wires();s.things();s.stop();s.gables();s.sky()
        s.fence(.6,33,3.3);s.fence(-13,-6.2,8.05)
        if trees:
            for i,(x,y) in enumerate(((-6.8,20),(-5.4,29),(-3.8,38),(-2.2,47),(4.5,49),(12.6,49),(17.2,41),(20.5,33.5),(4.2,27.5))):s.tree(x,y,70+i,7.6+(i%3)*.7,.8)
