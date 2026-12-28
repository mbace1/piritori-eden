import os
# Karhupuisto, the bear park in Kallio, as it was about 2003, in October. Laid out from the street map in this
# repository (map/kallio-streets-v1.json, OpenStreetMap) and public photographs; shop names are ours.
# x runs along Viides linja and its trams, y into the park, as in piri.py; L(e,n) turns metres east/north into that.
from piri import *
CA,SA=math.cos(R(38.2)),math.sin(R(38.2))
def L(e,n):e-=50;n+=44;return (e*CA-n*SA,e*SA+n*CA)
BEAR=L(28,0);BED=L(55,-12);T=38.2
class Karhu(Piri):
    def turnhouse(s,e,n,ang,*a,**k):x,y=L(e,n);return s.plainhouse(x,y,ang+T,*a,**k)
    # ── the house at Agricolankatu 11: rough stone below, pale render above, bays with little roofs
    def nouveau(s,e,n,ang,W,body,name,floors=5,bows=(),tower=None):
        x,y=L(e,n);b=s.at(name,x,y,ang+T);col=s.m('n%06x'%body,body,.85,dirt=.3);st=s.m('rough',0x7d6a60,.9,scale=.9,dirt=.6);trim=s.m('ntrim',0xe2d4c4,.8,dirt=.2);ro=s.m('nroof',0x4d5a55,.55,dirt=.3);base=4.3;fh=3.45;H=base+floors*fh+.5;k=max(3,int(W/2.7));p=W/k;hs=[]
        for i in range(k):
            c=(i+.5)*p
            if any(a<c<d for a,d in bows):continue
            for f in range(floors):z=base+f*fh+.8;hs.append((c-.62,c+.62,z,z+1.95,'cross'))
        for i in range(k):
            c=(i+.5)*p;hs.append((c-.95,c+.95,.9,3.3,'wide') if i%4 else (c-.75,c+.75,.05,3.1,'slim'))
        s.wall(b,W,H,hs,lambda x,z:st if z<3.9 else col,.24,zcut=(3.9,));b.box(-.03,W+.03,-.14,0,3.85,4.1,trim);b.box(-.04,W+.04,-.3,0,H-.1,H+.12,trim)
        for x0,x1 in bows:
            z0,z1=base+.3,base+(floors-1)*fh+.2;Y=-1.05;q=.7;P=[(x0,0),(x0+q,Y),(x1-q,Y),(x1,0)]
            for (a,c),(d,g) in zip(P,P[1:]):
                l=math.hypot(d-a,g-c);bb=Build('nbow');bb.M=b.M@Matrix.Translation((a,c,z0))@Matrix.Rotation(math.atan2(g-c,d-a),4,'Z');s.wall(bb,l,z1-z0,[(l*.16,l*.84,f*fh+.55,f*fh+2.45,'slim' if l<1.5 else 'cross') for f in range(floors-1)],lambda x,z:col,.12);bb.obj()
            b.poly([(q0[0],q0[1],z1) for q0 in P]+[((x0+x1)/2,0,z1+1.7)],[(0,1,4),(1,2,4),(2,3,4)],ro);b.poly([(q0[0],q0[1],z0) for q0 in P]+[((x0+x1)/2,0,z0-.9)],[(1,0,4),(2,1,4),(3,2,4)],trim)
            m=(x0+x1)/2;hw=(x1-x0)/2+.6;b.poly([(m-hw,-.02,H),(m+hw,-.02,H),(m+hw,-.02,H+1.6),(m+hw*.55,-.02,H+2.4),(m+hw*.3,-.02,H+3.6),(m-hw*.3,-.02,H+3.6),(m-hw*.55,-.02,H+2.4),(m-hw,-.02,H+1.6)],[tuple(range(8))],col);b.box(m-.5,m+.5,-.06,0,H+.7,H+2.,s.pane())
        s.side(b,W,H,col);s.roof(b,W,H,ro,3.2)
        for i in range(int(W/6)):b.box(i*6+2.4,i*6+3.6,3.5,4.4,H+1.8,H+4.6,st)
        if tower is not None:
            b.turned([(2.3,0),(2.3,H+3.2),(2.55,H+3.3),(2.55,H+3.6),(1.9,H+5.4),(.35,H+8.2),(0,H+9.6)],(tower,1.0,0),col,16);b.turned([(2.56,H+3.55),(1.92,H+5.42),(.36,H+8.24),(0,H+9.7)],(tower,1.0,0),s.m('copper',0x5f9a86,.6,dirt=.3),16)
            for f in range(floors+1):
                for a in(-2.3,-1.57,-.85):b.box(tower+2.31*math.cos(a)-.42,tower+2.31*math.cos(a)+.42,1.0+2.31*math.sin(a)-.06,1.0+2.31*math.sin(a)+.05,base+f*fh+.7,base+f*fh+2.4,s.pane())
        b.obj()
    # ── Kallio church on its hill: grey granite, the tower to the south, its green cap
    def church(s):
        g=s.m('granite',0x8d8a86,.85,dirt=.45,scale=.35);d=s.m('granitedark',0x5d5b5a,.85,dirt=.4);cu=s.m('copper',0x5f9a86,.6,dirt=.3);x,y=L(-118,6);b=Build('church');b.M=Matrix.Translation((x,y,6.))@Matrix.Rotation(R(T),4,'Z')
        w=5.6;b.box(-w,w,-w,w,-7,40,g);b.box(-w-.4,w+.4,-w-.4,w+.4,-7,6,g);b.box(-w+.5,w-.5,-w+.5,w-.5,40,47,g);b.box(-w+.1,w-.1,-w+.1,w-.1,39.4,40.4,d);b.box(-w+1.3,w-1.3,-w+1.3,w-1.3,47,51,g);b.box(-w+.4,w-.4,-w+.4,w-.4,46.6,47.3,d)
        for a in range(4):
            q=Build('ch%d'%a);q.M=b.M@Matrix.Rotation(R(90*a),4,'Z')
            for i in range(-2,3):q.box(i*1.75-.38,i*1.75+.38,-w-.02,-w+.1,18,37,d);q.box(i*1.45-.3,i*1.45+.3,-w+.48,-w+.6,41,45.6,d)
            for i in(-2.65,-1.6,-.55,.55,1.6,2.65):q.box(i*1.6-.28,i*1.6+.28,-w-.45,-w,14,38.6,g)
            for i in(-1,0,1):q.box(i*1.9-.35,i*1.9+.35,-w+1.28,-w+1.4,47.8,50.2,d)
            q.box(-1.1,1.1,-w-.02,-w+.1,7.5,13,d);q.obj()
        b.turned([(4.1,51),(4.1,51.6),(3.9,53.2),(3.0,55.2),(1.7,56.4),(1.5,56.6),(1.5,58.2),(1.1,59.2),(.25,60.),(.12,62.6),(0,62.7)],(0,0,0),cu,20)
        b.box(-9,9,5,46,-7,15,g);b.poly([(-9.5,5,15),(9.5,5,15),(9.5,46,15),(-9.5,46,15),(0,5,23),(0,46,23)],[(0,4,5,3),(1,2,5,4),(0,1,4),(2,3,5)],cu);b.box(-14,14,18,34,-7,13,g);b.poly([(-14.5,18,13),(14.5,18,13),(14.5,34,13),(-14.5,34,13),(-14.5,26,19),(14.5,26,19)],[(0,1,5,4),(2,3,4,5),(0,4,3),(1,2,5)],cu)
        for i in range(7):b.box(8.98,9.05,9+i*5.2,10.6+i*5.2,2,12,d)
        b.obj()
    # ── the stone wall, the stairs and the firs under the church
    def wallwest(s):
        st=s.m('rough',0x7d6a60,.9,scale=.9,dirt=.6);gr=s.m('ggrass',0x55603a,.95,dirt=.4,scale=.7);b=Build('stonewall')
        P=[L(-20,60),L(-60,46),L(-65,8),L(-88,-22),L(-104,-40)]
        for (a,c),(d,e) in zip(P,P[1:]):
            l=math.hypot(d-a,e-c);q=Build('stonewall');q.M=Matrix.Translation((a,c,.1))@Matrix.Rotation(math.atan2(e-c,d-a),4,'Z');q.box(0,l,-.6,0,0,3.4,st);q.box(-.05,l+.05,-.7,.1,3.4,3.62,s.m('ntrim',0xe2d4c4))
            for i in range(int(l/1.1)):
                for j in range(6):q.box(i*1.1+(j%2)*.5+.04,i*1.1+(j%2)*.5+1.02,.0,.035+.03*s.r.random(),j*.56+.03,j*.56+.52,st)
            q.obj()
        hill=[(*P[0],3.5),(*P[1],3.5),(*P[2],3.5),(*P[3],3.5),(*P[4],3.5),(*L(-150,-20),7),(*L(-150,90),7),(*L(-20,95),6)];b.poly(hill,[tuple(range(len(hill)))[::-1]],gr);b.obj()
        fir=s.m('leaffir',0x2f4636,.9,dirt=.3);
        for e,n,h in((-72,14,11),(-78,4,13),(-86,-4,9),(-92,-14,12),(-74,22,14),(-84,10,10)):
            x,y=L(e,n);f=Build('fir');r=random.Random(int(e*7))
            for i in range(1100):
                t=r.random()**.8;a=r.random()*6.28;rr=(1-t)*h*.24*(.55+.5*r.random());c=np.array([x+math.cos(a)*rr,y+math.sin(a)*rr,3.6+t*h]);u=np.array([math.cos(a),math.sin(a),-.5])*.34;v=np.array([-math.sin(a),math.cos(a),0])*.15;f.poly([c-u*.3,c+v,c+u,c-v],[(0,1,2,3)],fir)
            f.obj()
    def street(s):
        P=s.plainhouse;TH=s.turnhouse
        # Agricolankatu, the north side of the park
        s.nouveau(12,27,3,23,0xc9998a,'agri11',bows=((3.2,7.6),(15.4,19.8)));s.nouveau(35,28.2,3,22,0xd9b46a,'agri9',bows=((8.8,13.2),));s.nouveau(57,29.4,3,25,0xc8a58c,'agri7',tower=23.2,bows=((5.,9.4),))
        b,H=TH(-61,25,-3,42,5,0xb98a72,0x4e4c49,name='aw',shops=True);g=Build('aw-gable');g.M=b.M;st=s.m('stoneb98a72',0x5c4539);w=s.m('frame',0xe4e0d6,.5,dirt=.1)
        g.box(42.0,42.06,0,11,0,3.7,st);g.box(42.0,42.1,0,11,H-.25,H,s.m('ntrim',0xe2d4c4,.8,dirt=.2))
        for f in range(5):   # the stairs' windows, one above the other, and a bricked-up one beside each
            z=4.6+f*3.3
            for y0,y1 in((2.2,3.3),(7.4,8.2)):g.box(42.0,42.05,y0-.1,y1+.1,z-.1,z+1.75,w);g.quad((42.06,y0,z),(42.06,y1,z),(42.06,y1,z+1.65),(42.06,y0,z+1.65),s.pane());g.box(42.05,42.09,(y0+y1)/2-.03,(y0+y1)/2+.03,z,z+1.65,w)
        g.pipe([(42.12,5.4,H),(42.12,5.4,.2)],.07,s.m('pipe2',0x7d7560,.6),8);g.obj()
        TH(-7,42,87.5,38,6,0xd2c39a,0x5b6468,fh=3.2,shops=True,name='kw1');TH(-5.4,80,87.5,44,5,0x9a6a50,0x4e4c49,shops=True,name='kw2')
        TH(108,30,3,40,5,0xb7a98b,0x4e4c49,name='ae')
        # Fleminginkatu, the east side
        TH(98,24,-85.5,30,6,0xcfa565,0x68777f,fh=3.2,shops=True,name='f1');TH(100.4,-6,-85.5,26,6,0x9a6a50,0x55595c,fh=3.15,shops=True,name='f2');TH(102.4,-32,-85.5,32,6,0xc9bf9f,0x4e4c49,fh=3.1,shops=True,w=1.6,h=1.5,kind='two',name='f3')
        # Viides linja, beyond the trams
        P(66,-22,180,30,6,0x7a4c3c,0x4a5a4c,fh=3.2,shops=True,name='v1');P(36,-22,180,34,6,0xc99a4e,0x4a5a4c,fh=3.2,shops=True,name='v2',rise=2.6);P(2,-22,180,26,6,0x8a5a48,0x4a4c50,fh=3.25,shops=True,name='v3');P(-24,-22,180,22,5,0xb9ab8e,0x55595c,shops=True,w=1.6,h=1.5,kind='two',name='v4');P(104,-24,178,38,6,0xb0a27e,0x4e4c49,shops=True,name='v0')
        P(-50,-31,203,26,5,0xc3b69a,0x4e4c49,name='v5');P(-150,-120,60,60,5,0xa39a86,0x4e4c49,name='far')
        for nm,x,box,tx,bg,fg,gl in(('sah',36,(3.2,9.4,3.0,3.62),'SÄHKÖLIIKE',0xe9e4d4,0x24395c,0),('bau',36,(17.4,24.4,3.0,3.62),'BAARI KULMA',0x5a1f1c,0xf2c04a,1.4),('sav',2,(4.6,10.4,3.0,3.62),'ANTIKVAARI',0x24382c,0xe9d9a4,0),('piz',2,(14.6,21.4,3.0,3.62),'PIZZA & GRILLI',0xb5271f,0xfff0d0,1.4),('kam',66,(6,13,3.0,3.62),'KAMPAAMO',0xd8d0c0,0x7a2238,0),('ruo',-24,(7,13,3.,3.62),'RUOKA',0xf0c22e,0x233a7c,1.2)):s.board('k'+nm,x,-22,180,box,tx,bg,fg,.42,gl)
        for nm,e,n,box,tx,bg,fg in(('kuk',12.,27.,(8.4,14.6,3.35,3.95),'OPTIKKO',0x24382c,0xe9d9a4),('kah',35,28.2,(14.6,20.6,3.35,3.95),'KAHVILA',0x6b3a20,0xf3e2c0)):x,y=L(e,n);s.board('k'+nm,x,y,3+T,box,tx,bg,fg,.40,0)
    def ground(s):
        # the same clinker, setts and asphalt as the square, and the park's own flagstones
        from PIL import ImageFilter
        p=HD+'tex/g_flag.png'
        if not os.path.exists(p):   # broken slabs of slate, no two alike
            r=np.random.default_rng(4);n=1024;N=120;q=r.random((N,2))*n;best=np.full((n,n),1e9);sec=best.copy();lab=np.zeros((n,n),int);yy,xx=np.mgrid[0:n,0:n]
            for i,(a,b0) in enumerate(q):
                d=np.minimum(abs(xx-a),n-abs(xx-a))**2+np.minimum(abs(yy-b0),n-abs(yy-b0))**2;u=d<best;sec=np.where(u,best,np.minimum(sec,d));lab=np.where(u,i,lab);best=np.minimum(best,d)
            gap=np.sqrt(sec)-np.sqrt(best);tone=r.normal(168,16,N)[lab];im=np.where(gap<7,92,tone).astype('f4');Image.fromarray(np.stack([im,im,im*.985],-1).clip(0,255).astype('u1')).filter(ImageFilter.GaussianBlur(1.1)).save(p)
        shutil_save=Piri.ground;keep=Build.obj
        # borrow the square's materials without its ground: build it, then take the meshes away
        n0=set(bpy.data.objects);shutil_save(s)
        for o in set(bpy.data.objects)-n0:bpy.data.objects.remove(o)
        fm=Mat('gslab2');o=fm.pos();v=fm.scaled(o,1/5.2);t=fm.tex('puddle.png',fm.scaled(o,1/21,(.37,.11,0)),True).outputs[0];im=fm.t.nodes.new('ShaderNodeTexImage');im.image=bpy.data.images.load(p,check_existing=True);fm.t.links.new(v,im.inputs[0]);t2=fm.tex('puddle.png',fm.scaled(o,1/6.1),True).outputs[0]
        wat=fm.math('ADD',fm.math('ADD',fm.math('MULTIPLY',fm.math('SUBTRACT',t,.5),2.6),fm.math('MULTIPLY',fm.math('SUBTRACT',t2,.5),1.)),-.06);wet=fm.ramp(wat,-.10,.16);damp=fm.ramp(wat,-1.1,.1);c1=fm.mul(im.outputs[0],lin(0x858a8e));ro=fm.math('SUBTRACT',.62,fm.math('ADD',fm.math('MULTIPLY',damp,.30),fm.math('MULTIPLY',wet,.28)));s.M['gflag']=fm.end(fm.bsdf(Base_Color=fm.mix(damp,c1,fm.mul(c1,(.55,.55,.58))),Roughness=ro,Specular_IOR_Level=.5,IOR=1.45))
        A,S,F2,K=s.M['gasph'],s.M['gsett'],s.M['gflag'],s.M['kerb'];ra,bk,pt=s.M['rail'],s.M['gap'],s.M['paint'];gr=s.m('ggrass',0x55603a,.95,dirt=.4,scale=.7);b=Build('ground');f=lambda x0,x1,y0,y1,z,m:b.quad((x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z),m)
        f(-260,260,-260,260,0,A)
        # the two tracks; at the west end they turn up Kaarlenkatu
        def track(off):
            c=[(260.,off),(-34.,off)];ex,ny=L(6,14);
            for i in range(1,15):t=i/14;x=(1-t)**2*-34+2*t*(1-t)*-52+t*t*(ex+off*.6);y=(1-t)**2*off+2*t*(1-t)*off+t*t*(ny+off*.6);c.append((x,y))
            c.append(L(0+off*.6,130));return c
        for off in(-3.6,-.4):
            c=np.array(track(off));d=np.gradient(c,axis=0);d/=np.linalg.norm(d,axis=1)[:,None];nn=np.stack([-d[:,1],d[:,0]],1)
            for a0,a1,z,m in((-1.05,1.05,.004,S),(-.535,-.465,.011,ra),(.465,.535,.011,ra),(-.56,-.535,.0085,bk),(.44,.465,.0085,bk)):
                q0,q1=c+nn*a0,c+nn*a1
                for i in range(len(c)-1):b.quad((*q1[i],z),(*q1[i+1],z),(*q0[i+1],z),(*q0[i],z),m)
        f(-260,260,-22.5,-18.6,.12,s.M['gslab']);b.box(-260,260,-18.6,-18.3,-.1,.12,K);f(-30,260,-7.6,-6.4,.10,S)
        # the park: a kerb, a path of flagstones, lawns
        O=[L(13.5,3.2),L(80,7.2),L(83.5,-52),L(76,-55.5),L(27,-17),L(15,-6)];area=lambda P:sum(P[i][0]*P[(i+1)%len(P)][1]-P[(i+1)%len(P)][0]*P[i][1] for i in range(len(P)));ccw=lambda P:P if area(P)>0 else P[::-1];O=ccw(O);s.outline=O
        b.poly([(x,y,.12) for x,y in O],[tuple(range(len(O)))],F2)
        for (x0,y0),(x1,y1) in zip(O,O[1:]+O[:1]):
            l=math.hypot(x1-x0,y1-y0);q=Build('kerb');q.M=Matrix.Translation((x0,y0,0))@Matrix.Rotation(math.atan2(y1-y0,x1-x0),4,'Z');q.box(-.1,l+.1,-.3,0,-.1,.125,K);q.obj()
        def lawn(P,z=.145):
            P=ccw(P);b.poly([(x,y,z) for x,y in P],[tuple(range(len(P)))],gr)
            for (x0,y0),(x1,y1) in zip(P,P[1:]+P[:1]):b.pipe([(x0,y0,.125),(x1,y1,.125)],.05,K,5)
            s.lawns.append(P)
        s.lawns=[];bx,by=BEAR
        lawn([L(23,-1.8),L(31,-5.4),L(33.4,3.2),L(24.5,3.0)] if 0 else [(bx-4.6,by-3.0),(bx+3.,by-4.4),(bx+7.4,by+2.2),(bx+1.6,by+4.0),(bx-4.,by+3.0)])
        lawn([L(42,3.4),L(78,5.6),L(78.6,-2),L(66,-.4),L(48,-.2)]);lawn([L(36,-22),L(74,-52),L(77,-46),L(60,-31),L(45,-24),L(40,-21)]);lawn([L(76,-9),L(79.4,-10),L(81,-44),L(77,-41),L(72,-20)])
        # the bed: a kerb of granite, and what October has left in it
        ux,uy=BED;a=np.linspace(0,2*np.pi,49)[:-1];ea=R(-20)
        E=lambda k,t:(ux+k*(11.5*math.cos(t)*math.cos(ea)-6.8*math.sin(t)*math.sin(ea)),uy+k*(11.5*math.cos(t)*math.sin(ea)+6.8*math.sin(t)*math.cos(ea)))
        s.E=E;b.poly([(*E(.98,t),.24) for t in a],[tuple(range(48))],s.m('soil',0x3a2c24,.95,dirt=.5));b.pipe([(*E(1,t),.17) for t in np.linspace(0,2*np.pi,61)],.13,K,6);b.obj()
        r=s.r;q=Build('plants');C=[s.m('leafbed%d'%i,c,.8,dirt=.2) for i,c in enumerate((0xa62b22,0x7c1f22,0x4e6238,0x6f7a3c,0xb5702a,0x86402f))]
        for i in range(8500):
            t=r.random()*6.283;k=math.sqrt(r.random())*.95;x,y=E(k,t);kind=[0,1] if k>.80 else [2,3,5] if k>.50 else [4,3,2,0];h=(.16 if k>.80 else .34 if k>.5 else .62)*(.5+.7*r.random());m=C[kind[int(r.random()*len(kind))]];g=r.random()*6.28;w=.05+.05*r.random();u=np.array([math.cos(g),math.sin(g),.5])*w*1.6;v=np.array([-math.sin(g),math.cos(g),.1])*w;c=np.array([x,y,.24+h]);q.poly([c-u*.6,c+v,c+u,c-v],[(0,1,2,3)],m)
        q.obj()
        z=Build('leaves')
        for i in range(9000):
            j=r.random();x,y=(r.uniform(-64,64),4.6+abs(r.gauss(0,.5))) if j<.08 else (bx+r.gauss(6,15),by+r.gauss(3,11))
            if y<4.2:continue
            zz=.17 if any(inside(P,x,y) for P in s.lawns) else .135;g=r.uniform(0,6.28);k=r.uniform(.05,.10);c,d=math.cos(g)*k,math.sin(g)*k;z.poly([(x-c*.8,y-d*.8,zz),(x-c*.95-d*.5,y-d*.95+c*.5,zz+.012),(x-c*.35-d*.85,y-d*.35+c*.85,zz+.016),(x+c*.35-d*.6,y+d*.35+c*.6,zz+.012),(x+c*1.2,y+d*1.2,zz+.004),(x+c*.35+d*.6,y+d*.35-c*.6,zz+.012),(x-c*.35+d*.85,y-d*.35-c*.85,zz+.016),(x-c*.95+d*.5,y-d*.95-c*.5,zz+.012)],[(0,4,3,2,1),(0,7,6,5,4)],s.m('leaf%d'%(i%3),[0xc08a2a,0xa86a22,0x7e5a1e][i%3],.7))
        z.obj()
    # a lime tree: a thick knotted trunk, a tall crown, half its leaves on the ground
    def lime(s,x,y,seed,h=12.,leaves=1.):
        r=random.Random(seed);b=Build('lime');bark=s.m('limebark',0x2f2823,.95,scale=1.2,dirt=.5);tips=[]
        def grow(p,d,l,rad,lev):
            n=5;path=[p];q=np.array(p,float);v=np.array(d,float)
            for i in range(n):v+=np.array([r.gauss(0,.10),r.gauss(0,.10),r.gauss(.05,.06)]);v/=np.linalg.norm(v);q=q+v*l/n;path.append(q.copy())
            rr=np.linspace(rad,rad*.62,n+1)*np.array([1.25 if lev==0 else 1.]+[1+r.gauss(0,.05) for _ in range(n)]);b.pipe(path,rr,bark,11 if lev<2 else 5 if lev<4 else 3)
            if lev>1:tips.extend(path[2:])
            if lev>=5:return
            for i in range(4 if lev==0 else 3 if lev<4 else 2):
                t=r.uniform(.5,1.) if i else 1.;k=int(t*n);a=r.uniform(0,6.28);sp=r.uniform(.35,.85);u=np.cross(v,[math.cos(a),math.sin(a),.2]);u/=np.linalg.norm(u);grow(path[k],v*math.cos(sp)+u*math.sin(sp),l*r.uniform(.64,.84),rr[k]*.68,lev+1)
        grow((x,y,.1),(0,0,1),h*.27,.27,0);M=[s.m('oaklime%d'%i,c,.8,dirt=.2) for i,c in enumerate((0xc9952e,0xa9742a,0x8a8a36,0x6c7a34))]
        for i in range(int(3600*leaves)):
            c=np.array(tips[r.randrange(len(tips))])+[r.gauss(0,.3),r.gauss(0,.3),r.gauss(0,.25)];u=np.array([r.gauss(0,1) for _ in range(3)]);u/=np.linalg.norm(u);w=np.cross(u,[r.gauss(0,1) for _ in range(3)]);w/=np.linalg.norm(w);k=r.uniform(.09,.17);n_=np.cross(u,w)*k*.22;b.poly([c-u*k*.8,c-u*k*.95+w*k*.5+n_,c-u*k*.35+w*k*.85+n_,c+u*k*.35+w*k*.6+n_,c+u*k*1.2,c+u*k*.35-w*k*.6+n_,c-u*k*.35-w*k*.85+n_,c-u*k*.95-w*k*.5+n_],[(0,4,3,2,1),(0,7,6,5,4)],M[(i*7+seed)%4])
        return b.obj()
    def bear(s):
        g=s.m('beargranite',0x7d6058,.38,dirt=.45,scale=.6);x,y=BEAR;d=np.load(HD+'kw/bear.npz');me=bpy.data.meshes.new('bear');me.from_pydata((d['v']*1.12).tolist(),[],d['f'].tolist());me.materials.append(g);me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));me.update();o=bpy.data.objects.new('bear',me);bpy.context.scene.collection.objects.link(o)
        T0=R(-90+T);o.matrix_world=Matrix.Translation((x,y,1.18))@Matrix.Rotation(T0,4,'Z');b=Build('plinth');b.M=Matrix.Translation((x,y,.14))@Matrix.Rotation(T0,4,'Z');b.box(-1.55,1.55,-1.0,1.0,0,.62,g);b.box(-1.32,1.32,-.80,.80,.62,1.05,g);b.obj(.025)
    def bench(s,x,y,turn):
        b=Build('bench');b.M=Matrix.Translation((x,y,.12))@Matrix.Rotation(R(turn),4,'Z');gn=s.m('benchgreen',0x4d6b58,.6,dirt=.3);ir=s.m('column',0x33403a,.6)
        for q in range(5):b.box(-.95,.95,-.02+q*.095,.055+q*.095,.44,.468,gn)
        for q in range(5):t=.47+q*.022;b.box(-.95,.95,t,t+.03,.54+q*.095,.605+q*.095,gn)
        for q in(-.8,.8):b.pipe([(q,-.02,0),(q,.03,.42),(q,.46,.44),(q,.60,1.02)],.026,ir,6);b.pipe([(q,.52,0),(q,.42,.42)],.026,ir,6);b.pipe([(q,-.02,.42),(q,-.02,.66),(q,.5,.68)],.018,ir,6)
        b.obj()
    def car(s,x,y,turn,c,k=0):
        b=Build('car');b.M=Matrix.Translation((x,y,0))@Matrix.Rotation(R(turn),4,'Z');L0,W=(4.25,.82) if k==0 else (4.55,.84);m=s.m('car%06x'%c,c,.22,.1,dirt=.12);gl=s.m('cargl',0x1d2429,.08);bk=s.m('tyre',0x15161a,.85)
        S0=[(-L0/2,.34),(-L0/2-.03,.62),(-L0/2+.06,.88),(-L0/2+(.22 if k else .30),.97),(-L0/2+(.40 if k else .78),1.36),(-.30,1.44),(.38,1.38),(.98,.98),(L0/2-.25,.80),(L0/2,.64),(L0/2+.02,.34)]
        n=[(1.,1.)]*3+[(.97,1.)]*1+[(.80,1.)]*3+[(.95,1.)]*4;P=[]
        for side in(-1,-.96,.96,1):P.append([(px,(W*w if abs(side)==1 else W*w*.96)*np.sign(side),pz+(.0 if abs(side)==1 else .015)) for (px,pz),(w,_) in zip(S0,n)])
        b.grid(P,m,smooth=True)
        for sg in(-1,1):
            q=[(px,W*w*sg,pz) for (px,pz),(w,_) in zip(S0,n)];b.poly(q,[tuple(range(len(q))) if sg<0 else tuple(range(len(q)))[::-1]],m)
            for g0 in([(-L0/2+(.50 if k else .86),1.30),(-.36,1.37),(-.36,.99),(-L0/2+(.36 if k else .55),.99)],[(-.27,1.37),(.34,1.31),(.80,.99),(-.27,.99)]):b.poly([(a,(W*(.80+(1.40-z)/.42*.15)+.012)*sg,z) for a,z in g0],[(0,1,2,3) if sg>0 else (3,2,1,0)],gl)
            for wx in(-L0/2+.78,L0/2-.80):b.turned([(.0,W*sg-.02*sg),(.17,W*sg+.012*sg),(.20,W*sg+.004*sg)],(wx,0,.31),s.m('hub',0x9a9d9c,.3,.8),16,'y');b.turned([(.2,W*sg+.01*sg),(.31,W*sg),(.31,W*sg-.18*sg),(.0,W*sg-.18*sg)],(wx,0,.31),bk,18,'y')
            b.box(L0/2-.05,L0/2+.03,min(sg*W*.55,sg*W*.93),max(sg*W*.55,sg*W*.93),.60,.74,s.m('lamp',0xe6e6dc,.2));b.box(-L0/2-.035,-L0/2+.05,min(sg*W*.66,sg*W*.95),max(sg*W*.66,sg*W*.95),.66,.84,s.m('tail',0x8a1512,.3))
        b.poly([(.40,-W*.74,1.385),(.40,W*.74,1.385),(.99,W*.88,.995),(.99,-W*.88,.995)],[(3,2,1,0)],gl);b.poly([(-L0/2+(.38 if k else .74),-W*.76,1.345),(-L0/2+(.38 if k else .74),W*.76,1.345),(-L0/2+(.20 if k else .28),W*.86,.985),(-L0/2+(.20 if k else .28),-W*.86,.985)],[(0,1,2,3)],gl);b.box(L0/2-.01,L0/2+.035,-.26,.26,.40,.51,s.m('plate',0xe8e8e0,.4))
        b.obj()
    def things(s):
        r=s.r;O=s.outline;b=Build('parkfence');ir=s.m('fence',0x24282b,.4,.4,dirt=.2)
        for (x0,y0),(x1,y1) in zip(O,O[1:]+O[:1]):   # knee-high posts and one rail
            l=math.hypot(x1-x0,y1-y0);n=int(l/2.4);u=((x1-x0)/l,(y1-y0)/l);nx,ny=-u[1]*.45,u[0]*.45
            for i in range(n+1):
                x,y=x0+(x1-x0)*i/n+nx,y0+(y1-y0)*i/n+ny
                if i%6 not in(2,):b.turned([(.045,0),(.045,.52),(.06,.55),(0,.6)],(x,y,.12),ir,8)
                if i<n and i%6 not in(1,2):x2,y2=x0+(x1-x0)*(i+1)/n+nx,y0+(y1-y0)*(i+1)/n+ny;b.pipe([(x,y,.55),(x2,y2,.55)],.022,ir,6)
        b.obj()
        bx,by=BEAR
        for x,y,t in s.benches:s.bench(x,y,t)
        g=Build('bins');gn=s.m('bin',0x274a3c,.6,dirt=.4)
        for x,y in s.bins:g.turned([(.30,0),(.30,.95),(.33,1.0),(.22,1.12),(0,1.14)],(x,y,.12),gn,18)
        g.obj()
        # cars at the kerb, as they always are
        C=[0x7c1f1f,0x31465c,0xb9bcbc,0x2c3a30,0x8d8f86,0x23262b,0xc9c4b2,0x5a2a3a]
        for i in range(11):
            if i in(3,8):continue
            x,y=L(16+i*5.9,8.3+i*.29);s.car(x,y,T+3+r.gauss(0,.6)+(180 if i%3==0 else 0),C[i%8],i%2)
        for i in range(12):
            if i in(2,7):continue
            s.car(58-i*6.0,-17.2+r.gauss(0,.06),180 if i%4 else 0,C[(i*3+1)%8],(i+1)%2)
    def parklamps(s):
        """By night: the lamps of the park's own paths, one by the bear and one behind it."""
        if not os.environ.get('NIGHT'):return
        bx,by=BEAR;ir=s.m('parkpost',0x23302c,.6);b=Build('parkpost')
        for x,y in((bx+3.0,by+5.6),(bx-7.5,by+.6),(bx+13.,by-6.)):
            b.turned([(.13,0),(.13,.5),(.06,.62),(.045,3.7),(.10,3.78),(.10,3.9)],(x,y,.12),ir,12);b.turned([(.30,4.36),(.05,4.56),(0,4.6)],(x,y,.12),ir,14);[b.pipe([(x+.09*math.cos(q),y+.09*math.sin(q),4.0),(x+.27*math.cos(q),y+.27*math.sin(q),4.5)],.018,ir,6) for q in(.5,2.07,3.64,5.21)];s.lights.append((x,y,4.30))
        b.obj()
    def build(s,trees=True):
        import piri
        bx,by=BEAR;s.benches=[(bx+9.2,by-6.4,205),(bx+15.4,by-5.2,186),(bx+4.,by+8.2,28),(bx-3.6,by+7.2,40)];s.bins=[(bx+11.6,by-6.6),(bx+6.4,by+8.8)]
        s.ground();s.church();s.wallwest();s.street();s.wires();s.bear();s.things();s.parklamps();s.sky()
        if trees:
            for i,(e,n) in enumerate(((20,-2.5),(37.5,2.6),(46,2.4),(55,2.4),(66,3.2),(76,3.6),(79,-8),(80.4,-20),(81.6,-33),(80,-45),(70,-46),(60,-38),(50,-30.2),(40,-22.6),(30,-14.6))):x,y=L(e,n);s.lime(x,y,300+i,11.+(i*7%5)*.7,1. if i<5 or i>10 else .8)
def inside(P,x,y):
    c=False;j=len(P)-1
    for i in range(len(P)):
        if (P[i][1]>y)!=(P[j][1]>y) and x<(P[j][0]-P[i][0])*(y-P[i][1])/(P[j][1]-P[i][1])+P[i][0]:c=not c
        j=i
    return c
