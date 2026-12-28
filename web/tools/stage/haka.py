# Hakaniemi square, October 2003: the market hall of 1914 (red brick, granite, green copper, its name on the roof) at the edge of the setts, the red stalls, a grill
# kiosk, and up Siltasaarenkatu the tower of Kallio church. Laid out from the anchors and streets of map/ and from photographs of 2008 (REFERENCES.txt).
# x east, y north; (0,0) is where one stands, in the middle of the square. NIGHT=1: the stalls are bare frames and only the kiosk is awake.
from piri import *
from yard import Yard
from karhu import Karhu
from jade import van
import piri
NIGHT=piri.NIGHT
class Haka(Yard):
    # bricks laid along the wall whichever way it faces: the run is measured along the face, not along the map
    def brick(s,name,a,c,mortar):
        if name in s.M:return s.M[name]
        m=Mat(name);x=m.n('ShaderNodeSeparateXYZ',Vector=m.pos()).outputs;k=m.n('ShaderNodeSeparateXYZ',Vector=m.n('ShaderNodeNewGeometry').outputs['True Normal']).outputs
        run=m.math('SUBTRACT',m.math('MULTIPLY',x[1],k[0]),m.math('MULTIPLY',x[0],k[1]));v=m.n('ShaderNodeCombineXYZ',X=run,Y=x[2],Z=0.).outputs[0]
        t=m.n('ShaderNodeTexBrick',Vector=v,Color1=lin(a),Color2=lin(c),Mortar=lin(mortar),Scale=1.,Mortar_Size=.009,Mortar_Smooth=.0,Bias=-.2,Brick_Width=.285,Row_Height=.085)
        g=m.tex('grime.png',m.scaled(m.pos(),.3),True);g.projection='BOX';g.projection_blend=.3;col=m.mix(m.math('MULTIPLY',m.math('SUBTRACT',1.,g.outputs[0]),.55),t.outputs[0],[q*.35 for q in lin(a)])
        s.M[name]=m.end(m.bsdf(Base_Color=col,Roughness=.85));return s.M[name]
    # ── an opening with a round head: glass and bars behind, bricks on edge round it, a stone at its foot
    def arch(s,b,c,w,z0,spring,D,wall,ring,glass=None,bars=5,sill=True,rw=.34):
        r=w/2;x0,x1=c-r,c+r;zt=spring+r;n=20;A=[(c+r*math.cos(a),spring+r*math.sin(a)) for a in np.linspace(math.pi,0,n+1)]
        for lo,hi,cx in((0,n//2,x0),(n//2,n,x1)):
            for i in range(lo,hi):p,q=A[i],A[i+1];b.poly([(cx,0,zt),(p[0],0,p[1]),(q[0],0,q[1])],[(0,1,2)],wall)
        b.grid([[(x,0,z),(x,D,z)] for x,z in A],wall,smooth=False)
        O=[(c+(r+rw)*math.cos(a),spring+(r+rw)*math.sin(a)) for a in np.linspace(math.pi,0,n+1)]
        for i in range(n):
            p,q,u,v=A[i],A[i+1],O[i],O[i+1];b.poly([(p[0],-.05,p[1]),(q[0],-.05,q[1]),(v[0],-.05,v[1]),(u[0],-.05,u[1]),(u[0],0,u[1]),(v[0],0,v[1])],[(0,3,2,1),(3,4,5,2)],ring)
        if sill:b.box(x0-.15,x1+.15,-.12,.05,z0-.22,z0,s.M['hstone'])
        if glass is None:return
        g=[(x0,z0),(x1,z0)]+A[::-1];b.poly([(x,D,z) for x,z in g],[tuple(range(len(g)))],glass);f=s.m('hbar',0xb9c0bb,.5,dirt=.2)
        for i in range(1,bars):x=x0+w*i/bars;top=spring+math.sqrt(max(0,r*r-(x-c)**2));b.box(x-.03,x+.03,D-.07,D-.01,z0,top,f)
        for z in np.arange(z0+.75,spring+r*.6,.75):q=r if z<spring else math.sqrt(r*r-(z-spring)**2);b.box(c-q,c+q,D-.06,D-.012,z-.025,z+.025,f)
        b.pipe([(x*.985+c*.015,D-.03,z) for x,z in A],.05,f,6)
    # one face of the hall: tall arches below, a row of small windows between brick piers under the eaves
    def face(s,name,x,y,turn,W,H,arches,slits,aw=2.9,base=1.25,slot=(7.1,8.9),end=False):
        b=s.at(name,x,y,turn);br=s.brick('hbrick',0xb0573c,0x974a35,0x9a8b7d);st=s.m('hstone',0x9d9890,.8,dirt=.45,scale=.4);cu=s.m('hcopper',0x5b8f74,.55,dirt=.35);ring=s.brick('hring',0x9a4a34,0x80402e,0x857769);g=s.pane()
        sp=4.25;hs=[(c-aw/2,c+aw/2,2.0,sp+aw/2,'open') for c in arches]+[(c-.30,c+.30,slot[0],slot[1],'open') for c in slits]
        s.wall(b,W,H,hs,lambda q,z:st if z<base else br,.30,zcut=(base,))
        lit=NIGHT and s.lit('in_hall',0xd8b070,.16)
        for i,c in enumerate(arches):s.arch(b,c,aw,2.0,sp,.30,br,ring,lit if lit and i%3==1 else g)
        for c in slits:b.quad((c-.3,.30,slot[0]),(c+.3,.30,slot[0]),(c+.3,.30,slot[1]),(c-.3,.30,slot[1]),g);b.box(c-.3,c+.3,.22,.29,(slot[0]+slot[1])/2-.03,(slot[0]+slot[1])/2+.03,s.m('hbar',0xb9c0bb,.5))
        for a in slits:
            for q in(-.52,.52):b.box(a+q-.10,a+q+.10,-.07,0,slot[0]-.1,slot[1]+.15,ring)
        if slits:b.box(min(slits)-.9,max(slits)+.9,-.13,0,slot[0]-.34,slot[0]-.12,st)
        b.box(-.02,W+.02,-.09,0,base-.12,base+.05,st);b.box(-.05,W+.05,-.16,.0,H-1.05,H-.88,ring);b.box(-.1,W+.1,-.34,.0,H-.30,H-.06,ring);b.box(-.16,W+.16,-.46,.6,H-.06,H+.34,cu)
        return b,br,st,cu,ring
    def hall_(s):
        X,Y,T0=6.5,41.,32.;ux,uy=math.cos(R(T0)),math.sin(R(T0));at=lambda a,d:(X+ux*a-uy*d,Y+uy*a+ux*d)
        W,H=16.5,13.2;pm=s.m('gutter',0x6a6d6b,.5,.4,dirt=.4)
        # the corner block: the door on this side
        c=W/2;b,br,st,cu,ring=s.face('hall',*at(0,0),T0,W,H,[],[],end=False)
        b.obj();b=s.at('hallb',*at(0,0),T0)                      # its own front, cut again with door and windows
        for o in[o for o in bpy.data.objects if o.name.split('.')[0]=='hall']:bpy.data.objects.remove(o)
        hs=[(c-1.9,c+1.9,.05,5.0,'open')]+[(c+q-.32,c+q+.32,7.1,10.9,'open') for q in(-3.0,-1.8,-.6,.6,1.8,3.0)]+[(q-.45,q+.45,2.6,5.4,'open') for q in(1.7,W-1.7)]
        s.wall(b,W,H,hs,lambda x,z:st if z<1.25 else br,.42,zcut=(1.25,));g=s.pane();bar=s.m('hbar',0xb9c0bb,.5)
        for x0,x1,z0,z1,_ in hs[1:]:
            b.quad((x0,.42,z0),(x1,.42,z0),(x1,.42,z1),(x0,.42,z1),g);b.box(x0-.12,x1+.12,-.12,.05,z0-.22,z0,st);b.box(x0-.1,x1+.1,-.08,0,z1,z1+.3,st)
            for z in np.arange(z0+.7,z1,.75):b.box(x0,x1,.34,.41,z-.025,z+.025,bar)
        s.arch(b,c,3.8,.05,3.1,.42,br,st,None,sill=False,rw=.85)
        # the porch: dark inside, two leaves with glass, a lamp under the vault
        dk=s.m('hdoor',0x33463c,.5,dirt=.3);b.quad((c-1.9,1.7,.05),(c+1.9,1.7,.05),(c+1.9,1.7,5.),(c-1.9,1.7,5.),br)
        for x in(c-1.9,c+1.9):b.quad((x,.4,.05),(x,1.7,.05),(x,1.7,5.),(x,.4,5.),br)
        b.quad((c-1.9,.4,.06),(c+1.9,.4,.06),(c+1.9,1.7,.06),(c-1.9,1.7,.06),st)
        for q in(-1.45,.05):
            b.box(c+q,c+q+1.4,1.56,1.69,.08,2.95,dk);b.quad((c+q+.2,1.55,1.05),(c+q+1.2,1.55,1.05),(c+q+1.2,1.55,2.7),(c+q+.2,1.55,2.7),s.lit('in_porch',0xf2c987,.35 if NIGHT else .5))
        s.letters('KAUPPAHALLI',*at(0,0),T0,c-1.86,-.12,5.62,.46,0xd9d2c0)
        # over the door the eaves step up, with a stone shield
        for x0,x1,z1 in((0,W,H-.0),(c-4.2,c+4.2,H+1.35)):b.box(x0-.02,x1+.02,-.10,.5,H-.05,z1,br);b.box(x0-.16,x1+.16,-.46,.7,z1,z1+.36,cu)
        b.box(c-.62,c+.62,-.24,-.08,H-1.0,H+.75,st);b.box(-.05,W+.05,-.16,0,H-1.4,H-1.2,ring);b.box(-.02,W+.02,-.09,0,1.13,1.3,st)
        b.poly([(0,.4,H+.3),(W,.4,H+.3),(W,28,H+.3),(0,28,H+.3)],[(0,1,2,3)],s.m('hroof',0x4c5a52,.6,dirt=.3))
        for x in(.35,W-.35):b.pipe([(x,-.16,H-.2),(x,-.16,.5),(x,-.3,.3)],.07,pm,10)
        b.obj();q=at(c,-2.2);light('AREA',(*q,4.6),(1.,.74,.42),150 if NIGHT else 20,1.6,(*at(c,0),2.0));NIGHT and [light('AREA',(*at(u,-1.2),1.0),(1.,.66,.36),120,1.2,(*at(u,0),9.)) for u in(1.7,W-1.7)]
        # the long wing after it, a step back
        wx,wy=at(W,2.4);WW=46.;b,*_=s.face('wing',wx,wy,T0,WW,9.6,[4+i*4.55 for i in range(9)],[2.4+i*1.02 for i in range(41)],slot=(6.95,8.35))
        b.poly([(0,.4,9.9),(WW,.4,9.9),(WW,26,9.9),(0,26,9.9)],[(0,1,2,3)],cu);b.box(1,WW-1,5,20,9.9,11.6,cu);[b.box(2+i*1.6,3.1+i*1.6,4.93,5.0,10.2,11.3,s.pane()) for i in range(26)];b.quad((0,0,0),(0,-2.4,0),(0,-2.4,9.6),(0,0,9.6),br);b.obj()
        # the end wall round the corner, five arches, over it the letters on their scaffold
        L=29.;ex,ey=at(0,L);b,*_=s.face('end',ex,ey,T0-90,L,H,[4.6+i*4.95 for i in range(5)],[3.2+i*1.04 for i in range(23)],slot=(8.2,10.4));b.obj()
        q=s.at('roofsign',ex,ey,T0-90);ir=s.m('column',0x2c3236,.6);n=13;x0,x1=2.2,L-1.2
        for i in range(n+1):
            x=x0+(x1-x0)*i/n;q.pipe([(x,1.2,H-1.),(x,1.2,H+3.2)],.045,ir,5);q.pipe([(x,1.2,H+3.),(x,3.2,H-1.)],.03,ir,4)
            if i<n:q.pipe([(x,1.2,H-.6),(x+(x1-x0)/n,1.2,H+1.1)],.022,ir,4)
        for z in(H-.6,H+1.1,H+2.9):q.pipe([(x0,1.2,z),(x1,1.2,z)],.04,ir,5)
        q.obj()
        def big(text,x,y,turn,u,v,z,size):
            cu_=bpy.data.curves.new(text,'FONT');cu_.body=text;cu_.font=bpy.data.fonts.load(FONT+'BarlowCondensed-Bold.ttf',check_existing=True);cu_.size=size;cu_.extrude=.09;cu_.space_character=1.12;cu_.materials.append(s.lit('hneon',0xffc04a,4.2) if NIGHT else s.m('hyellow',0xd8a530,.5,dirt=.15));o=bpy.data.objects.new('hallname',cu_);bpy.context.scene.collection.objects.link(o);o.matrix_world=Matrix.Translation((x,y,.12))@Matrix.Rotation(R(turn),4,'Z')@Matrix.Translation((u,v,z))@Matrix.Rotation(R(90),4,'X')
        big('HAKANIEMEN KAUPPAHALLI',ex,ey,T0-90,2.6,1.1,H+1.16,2.55)
    # ── round about: the row north of the square, Siltasaarenkatu climbing between houses to the church, and the round office block of 1968
    def around(s):
        P=s.plainhouse
        for i,(x,W,c,f,rf) in enumerate(((-122,30,0xc9b48a,6,0x4e4c49),(-91,30,0xb7a98b,6,0x3f4448),(-6,26,0xc79a86,5,0x33373a),(21,28,0xcfb98a,6,0x4e4c49),(50,30,0xb97a55,6,0x33373a),(81,34,0xa3a59a,6,0x4e4c49))):P(x,112,0,W,f,c,rf,fh=3.25,shops=True,w=1.35,h=1.8,rise=3.8,name='n%d'%i)
        ang=351.;d=(math.sin(R(ang)),math.cos(R(ang)));o=(-18.,112.);s.climb=lambda t:max(0.,(t-60)*.066)
        r=random.Random(9);C=(0xb7a98b,0xcfa565,0xa3a59a,0xc08a62,0xc9b48a,0x9aa277)
        for i in range(9):      # both sides of the street; it runs almost north, the fronts face it
            t=8+i*42;z=s.climb(t)
            for sg in(-1,1):
                w0=38;px,py=o[0]+d[0]*(t+(w0 if sg>0 else 0))+sg*d[1]*11.5,o[1]+d[1]*(t+(w0 if sg>0 else 0))-sg*d[0]*11.5
                n0=set(bpy.data.objects);P(px,py,(90 if sg<0 else -90)+(360-ang),w0,6 if i%3 else 5,C[(i*2+(sg>0))%6],0x4b4a48,fh=3.2,name='s%d%d'%(i,sg>0),rise=3.)
                for ob in set(bpy.data.objects)-n0:ob.location.z+=z
        b=Build('ground');ws=11.5;pts=[]
        for t in range(0,420,20):cx,cy=o[0]+d[0]*t,o[1]+d[1]*t;pts.append([(cx-d[1]*ws,cy+d[0]*ws,.13+s.climb(t)),(cx+d[1]*ws,cy-d[0]*ws,.13+s.climb(t))])
        b.grid(pts,s.M['gasph']);b.obj()
        n0=set(bpy.data.objects);s.church();new=set(bpy.data.objects)-n0;import karhu;x,y=karhu.L(-118,6);cx,cy=o[0]+d[0]*486,o[1]+d[1]*486
        M=Matrix.Translation((cx,cy,28))@Matrix.Rotation(R(9-karhu.T),4,'Z')@Matrix.Translation((-x,-y,-6))
        for ob in new:ob.matrix_world=M@ob.matrix_world
        h=Build('hill');h.turned([(95,-3),(70,14),(40,24),(0,26)],(cx,cy+20,0),s.m('lhill',0x3a3d2f if not NIGHT else 0x23281f,.95),32);h.obj()
        # the round house: eight belts of dark glass between pale rings
        b=Build('round');X0,Y0,Rr=-104.,150.,36.;ring=s.m('roundring',0x8f8c84,.8,dirt=.3);gl=s.pane();li=s.lit('in_office',0xe8d9a8,.55);f=lambda a,q,z:(X0+q*math.cos(a),Y0+q*math.sin(a),z);N=72
        for k in range(8):
            z=4.4+k*3.5;b.grid([[f(i/N*6.2832,Rr+.35,z-1.0),f(i/N*6.2832,Rr+.35,z+.35)] for i in range(N+1)],ring,smooth=False)
            for i in range(N):
                a,e=i/N*6.2832,(i+1)/N*6.2832;b.poly([f(a,Rr,z+.35),f(e,Rr,z+.35),f(e,Rr,z+2.5),f(a,Rr,z+2.5)],[(0,1,2,3)],li if r.random()<(.16 if NIGHT else .07) else gl);b.pipe([f(a,Rr+.12,z+.35),f(a,Rr+.12,z+2.5)],.07,ring,4)
        b.turned([(Rr+.4,31.4),(Rr+.4,32.3),(Rr-8,32.4),(Rr-8,35.2),(0,35.3)],(X0,Y0,0),ring,N);b.turned([(Rr-3,0),(Rr-3,3.4)],(X0,Y0,0),s.m('column',0x2c3236,.6),N);b.obj()
        # far behind us and to the sides, for the glass and the puddles to mirror
        P(-60,-62,180,44,7,0xa3a59a,0x4b4a48,fh=3.2,shops=True,name='z0');P(0,-62,180,50,7,0xb7a98b,0x4b4a48,fh=3.2,shops=True,name='z1');P(62,-62,180,52,7,0xb97a55,0x4b4a48,fh=3.2,shops=True,name='z2');P(-86,60,90,60,6,0xb7a98b,0x4e4c49,fh=3.2,shops=True,name='w0');P(-86,-10,90,52,7,0xc9b48a,0x4e4c49,fh=3.2,shops=True,name='w1')
    def floor(s):
        Piri.ground(s)
        for o in[o for o in bpy.data.objects if o.name.split('.')[0] in('ground','leaves')]:bpy.data.objects.remove(o)
        b=Build('ground');f=lambda x0,x1,y0,y1,z,m:b.quad((x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z),m);M=s.M
        f(-52,130,-48,94,.12,M['gsett']);f(-260,260,94,112,.02,M['gasph']);f(-86,-52,-60,300,.02,M['gasph']);f(-260,260,-62,-48,.02,M['gasph']);f(-260,-86,-200,300,.05,M['gasph']);f(-260,260,112,300,.05,M['gasph']);f(-260,260,-200,-62,.05,M['gasph'])
        b.box(-52,130,93.6,94,-.1,.17,M['kerb']);b.box(-52.4,-52,-48,94,-.1,.17,M['kerb']);f(-86,130,108.4,112,.13,M['gslab'])
        for x in(-61.4,-64.6):      # the rails of Siltasaarenkatu
            for q in(-.5,.5):b.box(x+q-.035,x+q+.035,-60,112,.02,.034,s.m('rail',0x8d8f90,.25,.9))
        f(-6,30,64,68.,.124,M['gslab'])
        b.turned([(.32,.0),(.32,.006),(0,.006)],(-1.2,8.6,.12),s.m('drain',0x26282a,.5,.5),24);b.obj()
        q=Build('leaves');r=s.r
        for i in range(150):
            x=r.uniform(-14,18);y=r.uniform(3,40);a=r.uniform(0,6.28);k=r.uniform(.05,.09);c,d=math.cos(a)*k,math.sin(a)*k;q.poly([(x-c,y-d,.130),(x+d*.5,y-c*.5,.14),(x+c,y+d,.130),(x-d*.5,y+c*.5,.142)],[(0,1,2,3)],s.m('leaf%d'%(i%3),[0x9a5a20,0xb47a2a,0x6e4218][i%3],.7) if i%4 else s.m('cabbage',0x6f8a52,.7))
        q.obj()
    # ── a stall: a trailer with a red roof that hangs down in front, boxes of roots and apples on the slope
    def stall(s,x,y,turn,W=5.2,color=0xb23a2c,seed=1,shut=False):
        b=Build('stall');b.M=Matrix.Translation((x,y,.12))@Matrix.Rotation(R(turn),4,'Z');r=random.Random(seed);al=s.m('alu',0x9aa09f,.4,.6,dirt=.3);cl=s.m('cloth%06x'%color,color,.75,dirt=.25,scale=.5);D=2.3
        for px in(.05,W/2,W-.05):b.pipe([(px,.0,0),(px,.0,2.35)],.025,al,6);b.pipe([(px,D,0),(px,D,2.75)],.025,al,6);b.pipe([(px,.0,2.35),(px,D/2,2.98),(px,D,2.75)],.022,al,6)
        for q,z in((0,2.35),(D/2,2.98),(D,2.75)):b.pipe([(0,q,z),(W,q,z)],.022,al,6)
        if shut:
            b.pipe([(.1,D/2,2.93),(W-.1,D/2,2.93)],.10,cl,8)
            for i in range(5):cx=.6+i*.62;h=.0;[b.box(cx-.27,cx+.27,.9,1.3,h+j*.27+.01,h+j*.27+.26,s.m('crate%d'%((i+j)%2),[0x8a6a42,0x6f5636][(i+j)%2],.85,dirt=.5,scale=.7)) for j in range(1+(i*7+seed)%4)]
            b.obj();return
        n=14;row=lambda yy,z:[(W*i/n,yy,z-.05*abs(math.sin(i*1.571/ (n/6)))) for i in range(n+1)];b.grid([row(-.25,2.36),row(D/2,3.03),row(D+.1,2.78)],cl,smooth=False)
        for i in range(n):a,e=W*i/n,W*(i+1)/n;b.poly([(a,-.26,2.36),(e,-.26,2.36),(e,-.27,2.10),((a+e)/2,-.27,2.02),(a,-.27,2.10)],[(0,4,3,2,1)],cl)
        b.quad((0,D,.7),(W,D,.7),(W,D,2.7),(0,D,2.7),s.m('clothback',0xc9c2b0,.8,dirt=.35))
        b.box(.05,W-.05,.02,.06,.05,.82,s.m('skirt',0x6f7674,.7,dirt=.4));b.poly([(.05,.02,.82),(W-.05,.02,.82),(W-.05,1.25,1.16),(.05,1.25,1.16)],[(0,1,2,3)],s.m('crate0',0x8a6a42,.85,dirt=.5,scale=.7))
        K=[0x4f7a3a,0xb0402a,0xd08a34,0xc9b27a,0x7a2f4a,0xd9c89a,0x8fa24a,0xc45a28];k=int(W/.62)
        for i in range(k):
            for j in range(2):
                X0=.14+i*(W-.2)/k;Y0=.06+j*.60;z=.84+j*.17;cw=(W-.2)/k-.06;b.box(X0,X0+cw,Y0,Y0+.03,z,z+.17,s.m('crate1',0x6f5636,.85,dirt=.5,scale=.7));c=K[r.randrange(8)];m=s.m('veg%06x'%c,c,.55,dirt=.3,scale=.9)
                for a in range(4):
                    for e in range(3):q=.082+.012*r.random();b.turned([(0,-q),(q*.75,-q*.66),(q,0),(q*.75,q*.66),(0,q)],(X0+.08+a*(cw-.14)/3,Y0+.12+e*.17,z+.15+.045*e+r.random()*.03),m,8)
        for i in range(3):X0=.5+i*W/3;b.box(X0,X0+.34,-.02,.0,.98,1.2,s.m('pricecard',0xe6ddc2,.6))
        b.pipe([(.2,D/2,2.7),(W-.2,D/2,2.7)],.012,s.m('wire',0x17181a),4);[b.turned([(0,-.05),(.04,-.03),(.05,.02),(.02,.07),(0,.08)],(W*(i+.5)/3,D/2,2.6),s.lit('stallbulb',0xffd9a0,6.),10) for i in range(3)];b.obj()
    # ── the kiosk that never shuts
    def kiosk(s,x,y,turn):
        b=Build('kiosk');b.M=Matrix.Translation((x,y,.12))@Matrix.Rotation(R(turn),4,'Z');g=s.m('kgreen',0x3f5e50,.5,.1,dirt=.35,scale=.4);w=s.m('kcream',0xcabf9f,.6,dirt=.35,scale=.4);dk=s.m('column',0x2c3236,.6);al=s.m('alu',0x9aa09f,.4,.6);W,D,H=3.4,2.3,2.65;p=1.25 if NIGHT else .75;inn=s.lit('in_kiosk',0xffd591,p)
        b.box(0,W,0,D,.12,.98,g);b.box(0,W,.0,D,2.05,H,w);b.box(-.12,W+.12,-.14,D+.12,H,H+.16,g)
        for a,c,d,e in((0,.12,0,.12),(W-.12,W,0,.12),(0,.12,D-.12,D),(W-.12,W,D-.12,D)):b.box(a,c,d,e,.98,2.05,g)
        b.quad((.1,D-.15,.98),(W-.1,D-.15,.98),(W-.1,D-.15,2.05),(.1,D-.15,2.05),inn);b.box(.12,W-.12,D-.9,D-.2,.98,1.32,s.m('kshelf',0x8b8f8c,.4,.5))
        for i in range(9):X0=.3+i*.33;c=[0xb0402a,0xd8a530,0x3f6a8a,0xe0d6b8][i%4];b.box(X0,X0+.17,D-.42,D-.24,1.32,1.32+.16+.10*(i%3),s.m('pack%d'%(i%4),c,.6))
        for z in(1.62,1.86):b.box(.14,W-.14,D-.35,D-.17,z-.03,z,s.m('kshelf',0x8b8f8c,.4,.5));[b.turned([(.035,0),(.035,.13),(.015,.17),(0,.17)],(.3+i*.21,D-.27,z),s.m('jar%d'%(i%3),[0xb03a2a,0xd8a530,0x6f8a52][i%3],.3),8) for i in range(14)]
        for X0 in(1.12,2.28):b.box(X0-.025,X0+.025,.02,.06,.98,2.05,al)
        b.box(-.05,W+.05,-.32,.02,.96,1.01,al)
        for i,c in enumerate((0xb03a2a,0xd8a530)):b.turned([(.035,0),(.035,.15),(.012,.2),(.0,.23)],(.35+i*.12,-.18,1.01),s.m('sauce%d'%i,c,.3),10)
        n=10
        for i in range(n):a,e=-.1+(W+.2)*i/n,-.1+(W+.2)*(i+1)/n;b.poly([(a,0,2.36),(e,0,2.36),(e,-.95,2.06),(a,-.95,2.06),(e,-.96,1.90),(a,-.96,1.90)],[(0,1,2,3),(3,2,4,5)],s.m('awr',0xa5352a,.75,dirt=.25) if i%2 else s.m('aww',0xd9d0ba,.75,dirt=.3))
        def menu(q,k,im):
            A,B=im.size;q.rectangle((0,0,A,B),fill=(242,226,186));q.rectangle((0,0,A,B*.2),fill=(165,53,42));q.text((A/2,B*.1),'GRILLI',font=F('BarlowCondensed-Bold',B*.16),fill=(246,236,206),anchor='mm')
            for i,(t,c) in enumerate((('Makkaraperunat','3,50'),('Lihapiirakka','2,80'),('Hampurilainen','3,20'),('Hot dog','2,20'),('Kahvi','1,20'))):y=B*(.30+i*.145);q.text((A*.07,y),t,font=F('BarlowCondensed-SemiBold',B*.095),fill=(52,34,26),anchor='lm');q.text((A*.94,y),c,font=F('BarlowCondensed-SemiBold',B*.095),fill=(150,40,30),anchor='rm')
        b.quad((W+.01,.35,1.05),(W+.01,D-.35,1.05),(W+.01,D-.35,2.2),(W+.01,.35,2.2),s.picm('k_menu',sign_tex('k_menu',1.6,1.15,menu,420),.9 if NIGHT else .55))
        def top(q,k,im):A,B=im.size;q.rectangle((0,0,A,B),fill=(165,53,42));q.text((A/2,B/2),'HAKAN GRILLI',font=F('BarlowCondensed-Bold',B*.78),fill=(250,232,180),anchor='mm')
        b.box(.3,W-.3,.02,.14,H+.16,H+.70,dk);b.quad((.34,.01,H+.20),(W-.34,.01,H+.20),(W-.34,.01,H+.66),(.34,.01,H+.66),s.picm('k_top',sign_tex('k_top',2.72,.46,top,500),1.7 if NIGHT else .8));b.obj()
        w2=lambda u,v,z:tuple(b.M@Vector((u,v,z)));light('AREA',w2(W/2,-.25,1.85),(1.,.78,.46),70 if NIGHT else 14,1.8,w2(W/2,-3.,0));light('AREA',w2(W+.5,D/2,1.7),(1.,.80,.5),26 if NIGHT else 5,1.,w2(W+3,D/2,0))
        t=Build('tables')
        for u,v in((4.7,-1.5),(-.9,-1.9)):X0,Y0,_=w2(u,v,0);t.turned([(.26,0),(.26,.03),(.04,.06),(.03,1.02),(.33,1.04),(.33,1.08),(0,1.08)],(X0,Y0,.12),al,20);t.turned([(.035,0),(.045,.10),(.04,.10),(0,.02)],(X0+.1,Y0,1.2),s.m('cup',0xe6e2d6,.5),10)
        X0,Y0,_=w2(3.95,.1,0);t.turned([(.20,0),(.22,.72),(.23,.75),(.16,.80),(0,.80)],(X0,Y0,.12),s.m('bin',0x274a3c,.6,dirt=.4),18);t.obj()
    # ── gulls: a body, a tail, two legs, a yellow bill; some stand on one spot, one is on the roof of the kiosk
    def gull(s,x,y,z,turn,k=1.,fly=False):
        b=Build('gull');b.M=Matrix.Translation((x,y,z))@Matrix.Rotation(R(turn),4,'Z')@Matrix.Scale(k,4);wh=s.m('gwhite',0xe9e6dc,.7,dirt=.1);gr=s.m('ggrey',0xaab1b3,.7,dirt=.1);bk=s.m('gblack',0x24262a,.7);ye=s.m('gyellow',0xd8a02c,.5);n=12
        def tube(P,m,sq=.82):b.grid([[(px+0.,q*math.cos(a),pz+q*sq*math.sin(a)) for a in np.linspace(0,6.2832,n+1)] for px,pz,q in P],m)
        tube([(-.20,.27,.0),(-.15,.265,.05),(-.04,.255,.088),(.07,.27,.082),(.14,.315,.055),(.175,.36,.042),(.20,.385,.045),(.235,.385,.030),(.255,.38,.0)],wh);b.pipe([(.245,.38,0),(.30,.372,0)],.010,ye,6)
        if fly:
            for sg in(-1,1):b.poly([(.08,sg*.05,.30),(.12,sg*.32,.42),(.02,sg*.70,.36),(-.05,sg*.68,.355),(-.05,sg*.30,.40),(-.08,sg*.05,.30)],[(0,1,4,5),(1,2,3,4)],gr);b.poly([(.02,sg*.70,.361),(-.10,sg*.82,.33),(-.05,sg*.68,.356)],[(0,1,2)],bk)
        else:
            for sg in(-1,1):
                b.grid([[(px,sg*(q+.012),pz+.03),(px,sg*(q+.018),pz-.03)] for px,pz,q in((.09,.285,.07),(.0,.275,.088),(-.12,.265,.070),(-.22,.262,.028))],gr);b.pipe([(-.20,sg*.03,.268),(-.30,sg*.014,.258)],.016,bk,6);b.pipe([(.01,sg*.035,.20),(.01,sg*.035,.012),(.06,sg*.045,.008)],.007,ye,5)
        b.obj()
    def things_(s):
        if NIGHT:
            for i,(x,y,t,w) in enumerate(((-15.4,25,3,5.2),(-3.4,30.6,-3,5.2),(-22,33,2,5.2))):s.stall(x,y,t,w,[0xb23a2c,0xc4622a,0xb23a2c][i],i+3,True)
            van(s,5.2,33.,200,0xb8b4a8)
        else:
            for i,(x,y,t,w,c) in enumerate(((-15.4,24.5,4,5.6,0xb23a2c),(-3.6,30.5,-4,5.4,0xc4622a),(2.7,30.8,3,5.4,0xb23a2c),(-22.4,27.5,3,5.6,0xb23a2c),(-10.,37,2,5.4,0xb23a2c),(-24,41,3,5.4,0xc4622a))):s.stall(x,y,t,w,c,i+3)
            van(s,11.6,33.5,24,0xd9d6cb)
        s.kiosk(-6.4,18.6,16)
        for x,y,z,t,k in((-1.0,7.0,.12,150,1.25),(.35,8.6,.12,20,1.2),(1.9,9.4,.12,200,1.25),(3.0,13.2,.12,60,1.2),(-4.6,19.9,3.05,235,1.25),(6.2,17.,.12,320,1.2)):s.gull(x,y,z,t,k)
        if not NIGHT:
            for x,y,z,t in((-7,22,8.5,30),(6.,30,14.,200),(-2.,44,19.,160)):s.gull(x,y,z,t,1.3,True)
        m=s.m('pole',0x6d7274,.5,.4);b=Build('masts')
        for x,y,h in((-10.6,31,11.),(-27,24,11.),(17,25,11.),(-28,64,11.),(-3.,74,11.)):
            b.turned([(.11,0),(.075,h),(0,h)],(x,y,.12),m,12);b.box(x-.95,x+.95,y-.03,y+.03,h+.02,h+.10,m);G=s.lit('bulb',0xffb45e,14. if NIGHT else .55)
            for q in(-.9,.9):b.turned([(0,.12),(.16,.10),(.34,.0),(.34,-.05),(0,-.03)],(x+q,y,h+.05),s.m('lampshade',0x8c9290,.5,.4),18);b.turned([(.20,-.05),(.14,-.13),(0,-.16)],(x+q,y,h+.05),G,14)
            if NIGHT:light('POINT',(x,y,h-.5),(1.,.58,.25),1100,.3)
        w=s.m('wire',0x17181a,.6)
        for (x0,y0,z0),(x1,y1,z1),sag in(((-90,60,14),(9,41,12.3),1.6),((-52,20,9),(-10.6,31,10.4),.9),((-10.6,31,10.4),(17,25,10.4),.6),((-86,96,10),(60,98,10),1.4)):b.pipe([(x0+(x1-x0)*t,y0+(y1-y0)*t,z0+(z1-z0)*t-sag*4*t*(1-t)) for t in np.linspace(0,1,22)],.016,w,5)
        for x in(-61.4,-64.6):b.pipe([(x,y,5.7) for y in(-60,20,112)],.02,w,5)
        b.obj()
        for i,(x,y,t,c,k) in enumerate(((-40,97,0,0x31465c,0),(-24,102,180,0x7c1f1f,1),(8,97.5,0,0xb9bcbc,1),(24,103,180,0x2c3a30,0),(40,98,0,0x8d8f86,0))):s.car(x,y,t,c,k)
    def build(s,trees=True):
        s.lights=[(-63.,y,8.4) for y in(-20,25,70)];s.floor();s.hall_();s.around();s.things_();Piri.sky(s)
        for o in list(bpy.data.objects):
            if o.name.startswith('parklamp') or(o.type=='LIGHT' and(abs(o.location.z-5.2)<1e-3 or(abs(o.location.x-18)<1e-3 and abs(o.location.y-23)<1e-3))):bpy.data.objects.remove(o)
        for i,(x,y) in enumerate(((-34,86),(-10,88),(6,89))):s.tree(x,y,500+i,7.5,.7)
