# Piritori: Vaasankatu's end and the square. Track along x at y=0; the stop's side is +y, the square is -y.
FONTS=__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/../../../godot/ui/fonts/'
from kit import *
import random
def materials():
    M={}
    # ── the ground: stones or asphalt, wet, with water standing where it is low
    def ground(name,col,hgt,scale,dep,level,dry,flow=1.):
        m=Mat(name);p=m.pos();v=m.scaled(p,1/scale);h=m.tex(hgt,v,True).outputs[0];c=m.tex(col,v).outputs[0]
        pu=m.tex('puddle.png',m.scaled(p,1/32,(.37,.11,0)),True).outputs[0];pu2=m.tex('puddle.png',m.scaled(p,1/7.3),True).outputs[0]
        water=m.math('ADD',m.math('MULTIPLY',m.math('SUBTRACT',pu,.5),2.6),m.math('MULTIPLY',m.math('SUBTRACT',pu2,.5),1.1))
        sp=m.n('ShaderNodeVectorMath',props=dict(operation='DISTANCE'),_0=m.n('ShaderNodeVectorMath',props=dict(operation='MULTIPLY'),_0=p,_1=(.55,1.,1.)).outputs[0],_1=(11.42*.55,6.2,.15)).outputs[1];lev=m.math('ADD',m.math('ADD',water,level),m.ramp(sp,.50,1.15,1.5 if name=='slab' else 0.,0.));wet=m.ramp(m.math('SUBTRACT',lev,m.math('MULTIPLY',h,.55)),-.05,.05)
        rip=m.tex('rip/r00.png',m.scaled(p,1/1.6),True);rip.name='ripples';rip2=m.tex('rip/r00.png',m.scaled(p,1/2.27,(.4,.7,0)),True);rip2.name='ripples2'
        rh=m.math('ADD',rip.outputs[0],m.math('MULTIPLY',rip2.outputs[0],.6))
        if name=='slab':      # and the rings that go out from under a shoe
            for i in range(4):
                rc=m.n('ShaderNodeCombineXYZ',_0=0.,_1=-99.,_2=.15);rc.name=f'ringat{i}';fr=m.n('ShaderNodeValue');fr.name=f'ringr{i}';am=m.n('ShaderNodeValue');am.name=f'ringh{i}';fr.outputs[0].default_value=0;am.outputs[0].default_value=0
                d=m.math('SUBTRACT',m.n('ShaderNodeVectorMath',props=dict(operation='DISTANCE'),_0=p,_1=rc.outputs[0]).outputs[1],fr.outputs[0]);env=m.math('POWER',2.718,m.math('MULTIPLY',m.math('MULTIPLY',d,d),-190.));rh=m.math('ADD',rh,m.math('MULTIPLY',m.math('MULTIPLY',m.math('SINE',m.math('MULTIPLY',d,135.)),env),am.outputs[0]))
        nw=m.bump(rh,.0014*flow);ns=m.bump(h,dep)
        nm=m.n('ShaderNodeMix',props=dict(data_type='VECTOR'));V=[i for i in nm.inputs if i.type=='VECTOR'];m.t.links.new(wet,nm.inputs[0]);m.t.links.new(ns,V[-2]);m.t.links.new(nw,V[-1]);N=[o for o in nm.outputs if o.type=='VECTOR'][0]
        damp=m.ramp(water,-.9,.5);rough=m.math('ADD',m.math('MULTIPLY',m.math('SUBTRACT',1.,damp),dry),m.math('MULTIPLY',m.math('SUBTRACT',1.,h),.12));rough=m.math('MAXIMUM',m.math('ADD',rough,.07),.07)
        ro=m.n('ShaderNodeMix',_0=wet);F=[i for i in ro.inputs if i.type=='VALUE'];m.t.links.new(rough,F[1]);F[2].default_value=.018
        return m.end(m.bsdf(Base_Color=m.mix(wet,m.mul(c,(.62,.60,.60)),m.mul(c,(.34,.35,.37))),Roughness=ro.outputs[0],Normal=N,IOR=1.4,Coat_Weight=.55,Coat_Roughness=.09,Coat_IOR=1.33,Coat_Normal=N))
    M['sett']=ground('sett','sett_c.png','sett_h.png',2.56,.011,.04,.11)
    M['asph']=ground('asph','asph_c.png','asph_h.png',2.0,.0025,.0,.10)
    M['slab']=ground('slab','slab_c.png','slab_h.png',3.0,.0022,-.16,.10)
    M['kerb']=plain('kerb',(.19,.175,.165),.26,bump=('stucco_h.png',.9,.006),coat=.4)
    M['rail']=plain('rail',(.50,.48,.45),.16,1.)
    def wall(name,c,b='stucco_h.png',sc=.5,d=.010):
        m=Mat(name);o=m.pos();h=m.tex(b,m.scaled(o,sc),True);h.projection='BOX';h.projection_blend=.15;g=m.tex('grime.png',m.scaled(o,.085),True);g.projection='BOX';g.projection_blend=.2
        z=m.n('ShaderNodeSeparateXYZ',Vector=o).outputs[2];foot=m.ramp(z,0.,2.6,.45,1.);k=m.math('MULTIPLY',m.math('ADD',.34,m.math('MULTIPLY',g.outputs[0],.72)),foot)
        return m.end(m.bsdf(Base_Color=m.mix(k,(.010,.009,.008),lin(c)),Roughness=m.ramp(z,.0,3.,.36,.72),Normal=m.bump(h.outputs[0],d)))
    for n,c in dict(ochre=0xb58a4e,rose=0xa8705c,grey=0x8d8b84,cream=0xb9a985,green=0x7d8a74,brick=0x7a3d2c,tan=0x9c7650).items():M[n]=wall(n,c)
    M['granite']=wall('granite',0x6d625b,'ashlar_h.png',1/2.2,.06);M['trim']=wall('trim',0xa79c86,d=.004)
    M['wood']=plain('wood',0x3a2a1c,.45,bump=('stucco_h.png',.8,.004));M['white']=plain('white',0x9b9688,.42,dirt=.5);M['iron']=plain('iron',0x14171a,.35,.6);M['cover']=plain('cover',(.075,.070,.066),.32,0,coat=.9,dirt=.3);M['zinc']=plain('zinc',0x4d5559,.30,.9,dirt=.4);M['roof']=plain('roof',0x23211f,.38,.5,dirt=.3)
    M['pane']=glass('pane');M['dark']=plain('dark',(.004,.005,.008),.08);M['black']=plain('black',(.006,.006,.007),.5)
    M['bark']=plain('bark',0x2b221b,.42,bump=('stucco_h.png',2.,.02));M['wire']=plain('wire',(.01,.01,.012),.4,.5)
    M['kgreen']=plain('kgreen',0x1f3f33,.26,0,coat=.5,dirt=.6);M['blue']=plain('blue',0x223a58,.28,0,coat=.4,dirt=.7);M['cream2']=plain('cream2',0xc6b68e,.3,dirt=.6);M['redp']=plain('redp',0x7d2016,.25,coat=.5,dirt=.5)
    M['posters']=(lambda m:m.end(m.bsdf(Base_Color=m.tex('posters.png',m.n('ShaderNodeTexCoord').outputs['UV']).outputs[0],Roughness=.3)))(Mat('posters'))
    M['leaf']=[plain(f'leaf{i}',c,.3) for i,c in enumerate([0x8a4a14,0x9c6a1c,0x5a3212])]
    return M
class Town:
    def __init__(s):
        s.M=materials();s.rnd=random.Random(12);s.win={};s.flick=[];s.lamps=[]
    # ── one window with its room, as an object that is used again and again
    def window(s,w,h,lit,style):
        k=(w,h,lit,style)
        if k in s.win:return s.win[k]
        M=s.M;b=Build('win');fr=M['white'] if style else M['wood'];t=.055;y=.0
        def bar(x0,x1,z0,z1,d=.05):b.box(x0,x1,y,y+d,z0,z1,fr)
        W=w/2;tr=h*.70
        bar(-W,-W+t,0,h);bar(W-t,W,0,h);bar(-W,W,0,t+.02);bar(-W,W,h-t,h);bar(-W,W,tr-.035,tr+.035,.065);bar(-.032,.032,0,tr,.065)
        if w>1.35:bar(-W/2-.02,-W/2+.02,tr,h);bar(W/2-.02,W/2+.02,tr,h)
        b.quad((-W,.028,0),(W,.028,0),(W,.028,h),(-W,.028,h),M['pane'])
        if lit is None:b.quad((-W,.10,0),(W,.10,0),(W,.10,h),(-W,.10,h),M['dark'])
        else:
            g=s.room(lit);b.quad((-W,.55,-.05),(W,.55,-.05),(W,.55,h),(-W,.55,h),g)
            for x in(-W,W):b.quad((x,.05,0),(x,.55,0),(x,.55,h),(x,.05,h),M['cream2'])
        o=b.obj(link=False);s.win[k]=o;return o
    def room(s,i):
        n=f'room{i}'
        if n not in s.M:s.M[n]=glow(n,(1,1,1),[2.2,1.5,2.6,.9,1.8,.55,2.0,1.2][i],n+'.png')
        return s.M[n]
    def shopglow(s,i,p=2.2):
        n=f'shop{i}{p}'
        if n not in s.M:s.M[n]=glow(n,(1,1,1),p,f'shop{i}.png')
        return s.M[n]
    # ── a house front: u along it, v into it, standing on z=0
    def house(s,at,turn,width,floors,wall,seed,shops=(),signs=(),base=4.1,fh=3.45,detail=True,lit=.24,door=None):
        r=random.Random(seed);M=s.M;X=Matrix.Translation(at)@Matrix.Rotation(turn,4,'Z');b=Build('house');b.M=X;W=M[wall];T=M['trim'];G=M['granite'];n=max(3,round(width/2.75));bay=width/n;ww=1.18 if n%2 else 1.45;wh=1.98;sill=.88;top=base+floors*fh;D=.24
        def wal(x0,x1,z0,z1,m,y=0):b.quad((x0,y,z0),(x1,y,z0),(x1,y,z1),(x0,y,z1),m)
        bays=[None]*n
        if r.random()<.55 and n>=5:
            for i in(1,n-2):bays[i]='bow'
        for f in range(floors):
            z=base+f*fh;h=wh-(.25 if f==floors-1 else 0)
            for i in range(n):
                c=(i+.5)*bay;x0,x1=c-ww/2,c+ww/2;y=-.62 if bays[i] and f<floors-1 else 0
                if y:
                    a,e=c-bay*.46,c+bay*.46
                    for q0,q1,yy0,yy1 in((a,a+.35,0,y),(e-.35,e,y,0)):b.quad((q0,yy0,z),(q1,yy1,z),(q1,yy1,z+fh),(q0,yy0,z+fh),W)
                    if f==0:b.poly([(a,0,z),(a+.35,y,z),(e-.35,y,z),(e,0,z),(c,0,z-.7)],[(1,0,4),(2,1,4),(3,2,4)],T)
                    if f==floors-2:b.poly([(a-.06,0,z+fh),(a+.3,y-.08,z+fh),(e-.3,y-.08,z+fh),(e+.06,0,z+fh),(c,0,z+fh+.5)],[(0,1,4),(1,2,4),(2,3,4)],M['roof'])
                    wal(a+.35,x0,z,z+fh,W,y);wal(x1,e-.35,z,z+fh,W,y);wal(i*bay,a,z,z+fh,W);wal(e,(i+1)*bay,z,z+fh,W)
                else:wal(i*bay,x0,z,z+fh,W);wal(x1,(i+1)*bay,z,z+fh,W)
                wal(x0,x1,z,z+sill,W,y);wal(x0,x1,z+sill+h,z+fh,W,y)
                for x in(x0,x1):b.quad((x,y,z+sill),(x,y+D,z+sill),(x,y+D,z+sill+h),(x,y,z+sill+h),W)
                b.quad((x0,y,z+sill+h),(x1,y,z+sill+h),(x1,y+D,z+sill+h),(x0,y+D,z+sill+h),W)
                b.box(x0-.07,x1+.07,y-.11,y+D,z+sill-.055,z+sill,M['zinc'])
                if detail:
                    for x in(x0-.13,x1):b.box(x,x+.13,y-.035,y,z+sill,z+sill+h+.13,T)
                    b.box(x0-.13,x1+.13,y-.035,y,z+sill+h,z+sill+h+.13,T)
                    if f in(0,1):b.box(x0-.22,x1+.22,y-.13,y,z+sill+h+.22,z+sill+h+.30,T)
                L=r.random()<lit;o=s.window(ww,h,r.choice([0,1,1,2,3,4,4,5,6,7]) if L else None,seed%2)
                put(o,X@Matrix.Translation((c,y+D-.05,z+sill)))
        for z,o,h in[(base-.02,.16,.26),(top,.42,.34),(top+.34,.55,.10)]+([(base+fh-.1,.07,.12)] if detail else []):b.box(-.0,width,-o,.05,z,z+h,T)
        if detail:
            for i in range(int(width/.62)):b.box(i*.62+.2,i*.62+.36,-.36,0,top-.20,top,T)
        b.poly([(0,-.5,top+.44),(width,-.5,top+.44),(width,4.5,top+3.6),(0,4.5,top+3.6)],[(0,1,2,3)],M['roof'])
        for i in range(int(width/7)+1):x=min(width-1.4,2+i*7+r.random()*2);b.box(x,x+1.1,2.2,3.,top+1.4,top+4.3,M['brick'])
        for x in(0,width):b.quad((x,0,0),(x,9,0),(x,9,top+.4),(x,0,top+.4),M['brick'])
        # the ground floor
        sh={i:k for i,k in shops};i=0
        while i<n:
            x0,x1=i*bay,(i+1)*bay
            if i in sh:
                k=sh[i];p=.30;z0,z1=.55,3.05;wal(x0,x0+p,0,base,G);wal(x1-p,x1,0,base,G);wal(x0+p,x1-p,0,z0,G);wal(x0+p,x1-p,z1,base,G)
                for x in(x0+p,x1-p):b.quad((x,0,z0),(x,D,z0),(x,D,z1),(x,0,z1),G)
                b.box(x0+p,x1-p,D-.03,D+.05,z0,z0+.08,M['iron']);b.box(x0+p,x1-p,D-.03,D+.05,z1-.08,z1,M['iron']);
                for x in(x0+p,(x0+x1)/2-.03,x1-p-.06):b.box(x,x+.06,D-.03,D+.05,z0,z1,M['iron'])
                b.quad((x0+p,D,z0),(x1-p,D,z0),(x1-p,D,z1),(x0+p,D,z1),M['pane'])
                if k is None:b.quad((x0+p,D+.2,z0),(x1-p,D+.2,z0),(x1-p,D+.2,z1),(x0+p,D+.2,z1),M['dark'])
                else:b.quad((x0+p,D+.75,z0-.1),(x1-p,D+.75,z0-.1),(x1-p,D+.75,z1+.1),(x0+p,D+.75,z1+.1),s.shopglow(k));b.box(x0+p,x1-p,D+.1,D+.75,z0,z0+.05,M['cream2'])
            elif i==door:
                c=(x0+x1)/2;R=.95;seg=12;wal(x0,c-R,0,base,G);wal(c+R,x1,0,base,G);a=[math.pi*k/seg for k in range(seg+1)];zc=2.35
                for k in range(seg):
                    p0,p1=(c-R*math.cos(a[k]),zc+R*.8*math.sin(a[k])),(c-R*math.cos(a[k+1]),zc+R*.8*math.sin(a[k+1]))
                    b.quad((p0[0],0,p0[1]),(p1[0],0,p1[1]),(p1[0],0,base),(p0[0],0,base),G);b.quad((p0[0],.6,p0[1]),(p1[0],.6,p1[1]),(p1[0],0,p1[1]),(p0[0],0,p0[1]),G)
                    q0,q1=[(c-(R+.24)*math.cos(t),zc+(R*.8+.24)*math.sin(t)) for t in(a[k],a[k+1])];b.poly([(p0[0],-.07,p0[1]),(p1[0],-.07,p1[1]),(q1[0],-.07,q1[1]),(q0[0],-.07,q0[1]),(q0[0],0,q0[1]),(q1[0],0,q1[1]),(p0[0],0,p0[1]),(p1[0],0,p1[1])],[(0,1,2,3),(3,2,5,4),(1,0,6,7)],T)
                for x in(c-R,c+R):b.quad((x,0,0),(x,.6,0),(x,.6,zc),(x,0,zc),G)
                b.quad((c-R,.6,0),(c+R,.6,0),(c+R,.6,3.2),(c-R,.6,3.2),M['wood'])
                for x in(-.78,.10):b.box(c+x,c+x+.68,.55,.6,.25,1.0,M['wood']);b.box(c+x,c+x+.68,.55,.6,1.15,2.15,M['wood'])
                b.quad((c-.7,.545,2.45),(c+.7,.545,2.45),(c+.55,.545,2.95),(c-.55,.545,2.95),s.room(0))
            else:
                c=(x0+x1)/2;w2=.62;wal(x0,c-w2,0,base,G);wal(c+w2,x1,0,base,G);wal(c-w2,c+w2,0,1.35,G);wal(c-w2,c+w2,2.95,base,G)
                for x in(c-w2,c+w2):b.quad((x,0,1.35),(x,D,1.35),(x,D,2.95),(x,0,2.95),G)
                put(s.window(1.24,1.6,r.choice([None,None,1,4]),seed%2),X@Matrix.Translation((c,D-.05,1.35)))
            i+=1
        if detail:
            for x in(.22,width-.3):
                b.pipe([(x,-.34,top+.05),(x,-.30,top-.25),(x,-.09,top-.6),(x,-.09,base+.5),(x,-.24,base+.2),(x,-.24,base-.2),(x,-.10,base-.5),(x,-.10,.28),(x,-.22,.16)],.052,M['zinc'],10)
        o=b.obj()
        for i,(x,z,w,h,name,color,power) in enumerate(signs):
            q=Build('sign');q.M=X;q.box(x-w/2-.04,x+w/2+.04,-.30,-.06,z-h/2-.04,z+h/2+.04,M['iron']);q.quad((x-w/2,-.305,z-h/2),(x+w/2,-.305,z-h/2),(x+w/2,-.305,z+h/2),(x-w/2,-.305,z+h/2),glow(name,(1,1,1),power,name+'.png'));q.obj()
            p=X@Vector((x,-.75,z));light('AREA',p,color,power*w*5,.8,to=X@Vector((x,-2.5,z-1.6)))
        for i,k in shops:
            if k is not None:
                c=(i+.5)*bay;p=X@Vector((c,-.05,1.9));light('AREA',p,[WARM,COOL,SODIUM][k],34,1.9,to=X@Vector((c,-3,.6)))
        return o
    def ground(s):
        M=s.M;b=Build('ground');X0,X1=-190,130
        def flat(x0,x1,y0,y1,z,m):b.quad((x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z),m)
        # rails lie in setts; the lanes beside them are asphalt
        for a,c in((-.89,-.60),(-.54,.54),(.60,1.55)):flat(X0,X1,a,c,0,M['sett'])
        for t in(-3.1,):
            flat(X0,X1,t+.60,-.89,0,M['sett']);flat(X0,X1,t-.54,t+.54,0,M['sett']);flat(X0,X1,-4.1,t-.60,0,M['sett'])
        flat(X0,X1,-7.2,-4.1,-.0,M['asph'])
        for t in(0,-3.1):
            for q in(-.57,.57):
                b.box(X0,X1,t+q-.030,t+q+.0,-.05,.0015,M['rail']);b.box(X0,X1,t+q-.0,t+q+.03,-.05,-.028,M['black'])
        b.box(X0,X1,1.55,1.85,-.1,.15,M['kerb']);flat(X0,X1,1.85,8.2,.15,M['slab']);b.box(X0,X1,-7.5,-7.2,-.1,.13,M['kerb']);flat(X0,X1,-42,-7.5,.13,M['sett']);b.obj()
        # joints in the kerb
        k=Build('joints')
        for i in range(200):k.box(X0+i,X0+i+.012,1.546,1.86,-.05,.1515,M['black']);k.box(X0+i,X0+i+.012,-7.51,-7.196,-.05,.1315,M['black'])
        k.obj()
        # a drain, a cover
        for x,y in((2.6,1.32),(-9.,1.32),(14.,1.32)):
            g=Build('drain');g.box(x-.28,x+.28,y-.2,y+.2,-.02,.004,M['cover'])
            for i in range(9):g.box(x-.24+i*.055,x-.215+i*.055,y-.16,y+.16,.003,.0055,M['black'])
            g.obj(.003)
        c=Build('cover');c.turned([(.34,0),(.34,.004),(.31,.006),(.30,.003),(0,.003)],(5.2,3.4,.15),M['cover'],40)
        for i in range(-5,6):
            for j in range(-5,6):
                if i*i+j*j<26:c.box(5.2+i*.05-.016,5.2+i*.05+.016,3.4+j*.05-.007,3.4+j*.05+.007,.1525,.1555,M['cover']) if (i+j)%2 else c.box(5.2+i*.05-.007,5.2+i*.05+.007,3.4+j*.05-.016,3.4+j*.05+.016,.1525,.1555,M['cover'])
        c.obj()
        # leaves, where the water left them
        r=s.rnd;L=Build('leaves')
        for i in range(3400):
            near=r.random()<.6;x=r.uniform(-14,34);y=r.gauss(1.42,.12) if near else r.uniform(-7,7.8)
            if near and y>1.54:y=1.5
            z=.152 if y>1.85 else .003
            if 1.54<y<1.86:continue
            a=r.uniform(0,6.28);q=r.uniform(.025,.055);c,d=math.cos(a)*q,math.sin(a)*q;lift=[r.uniform(0,.012) for _ in range(4)]
            L.poly([(x-c,y-d,z+lift[0]),(x-d*.5,y+c*.5,z+lift[1]),(x+c*.2-d*.62,y+d*.2+c*.62,z+lift[2]),(x+c,y+d,z+lift[3]),(x+c*.2+d*.6,y+d*.2-c*.6,z+lift[1]),(x+d*.5,y-c*.5,z+lift[0])],[(0,5,4,3,2,1)],M['leaf'][i%3])
        L.obj()
    def wires(s):
        M=s.M;b=Build('wires')
        for y in(0,-3.1):b.pipe([(x,y+.12*math.sin(x*.16),5.55) for x in np.linspace(-190,130,190)],.0065,M['wire'],5)
        for k,x in enumerate(range(-146,130,16)):
            sag=lambda t:8.4-1.3*(1-(2*t-1)**2);P=[(x,7.9+(-7.9-9.6)*t,sag(t)) for t in np.linspace(0,1,24)];b.pipe(P,.007,M['wire'],5)
            for y in(0,-3.1):b.pipe([(x,y,sag((7.9-y)/17.5)),(x,y+.1,5.6)],.005,M['wire'],4)
            b.box(x-.10,x+.10,-9.75,-9.6,0,8.5,M['iron'])
            # the lamp that hangs over the middle of the street
            y=-1.5;z=sag((7.9-y)/17.5)-.28;l=Build('lamp');l.turned([(0,.22),(.05,.22),(.07,.12),(.27,.02),(.30,-.03),(.28,-.03),(.06,.09),(0,.09)],(x,y,z),M['zinc'],28);l.turned([(0,-.09),(.06,-.08),(.10,-.03),(.10,.03),(0,.05)],(x,y,z),glow('sodium',SODIUM,90 if x!=14 else 60),16);l.obj()
            b.pipe([(x,y,z+.2),(x,y,z+.3)],.01,M['wire'],5)
            light('SPOT',(x,y,z-.12),SODIUM,1000,.12,to=(x,y,0),spot_size=2.5,spot_blend=.9);s.lamps.append((x,y,z-.05,SODIUM,.72))
        b.obj()
    def tree(s,x,y,seed,h=8.):
        r=random.Random(seed);b=Build('tree');bark=s.M['bark']
        def grow(p,d,l,rad,lev):
            n=5;path=[p];q=np.array(p,float);v=np.array(d,float)
            for i in range(n):
                v+=np.array([r.gauss(0,.13),r.gauss(0,.13),r.gauss(.05,.09)]);v/=np.linalg.norm(v);q=q+v*l/n;path.append(q.copy())
            rr=np.linspace(rad,rad*(.62 if lev<5 else .3),n+1);b.pipe(path,rr,bark,10 if lev<2 else 5 if lev<4 else 3)
            if lev>=6:return
            for i in range(3 if lev<4 else 2 if lev<5 else 3):
                t=r.uniform(.45,1.) if i else 1.;k=int(t*n);a=r.uniform(0,6.28);sp=r.uniform(.45,.95);u=np.cross(v,[math.cos(a),math.sin(a),.2]);u/=np.linalg.norm(u);grow(path[k],v*math.cos(sp)+u*math.sin(sp),l*r.uniform(.62,.82),rr[k]*.72,lev+1)
        grow((x,y,.1),(0,0,1),h*.30,.15,0);b.obj()
        g=Build('grate');g.box(x-.8,x+.8,y-.8,y+.8,.12,.14,s.M['iron']);g.obj(.004)
    def lamp_post(s,x,y):
        M=s.M;b=Build('post');b.turned([(.12,0),(.12,.3),(.075,.42),(.055,.9),(.042,3.4),(.06,3.45),(.05,3.55)],(x,y,.13),M['iron'],16);b.turned([(.10,3.55),(.17,3.62),(.19,3.98),(.05,4.12),(.02,4.2),(0,4.2)],(x,y,.13),M['iron'],6);b.obj();g=Build('bulb');g.turned([(.0,3.60),(.165,3.63),(.182,3.95),(0,3.97)],(x,y,.13),glow('post',WARM,16),6);g.obj()
        light('POINT',(x,y,3.6),WARM,210,.14);s.lamps.append((x,y,3.9,WARM,.45))
    def metro(s,x,y):
        M=s.M;b=Build('metro');b.box(x-2.4,x+2.4,y-1.6,y+1.6,2.65,2.95,M['iron']);
        for a in(-2.3,2.2):
            for c in(-1.5,1.4):b.box(x+a,x+a+.1,y+c,y+c+.1,.1,2.7,M['iron'])
        b.quad((x-2.3,y-1.45,.2),(x+2.3,y-1.45,.2),(x+2.3,y-1.45,2.6),(x-2.3,y-1.45,2.6),M['pane']);b.box(x-2.3,x+2.3,y-1.6,y-1.5,.1,.9,M['kerb']);b.quad((x-2.2,y-1.2,2.60),(x+2.2,y-1.2,2.60),(x+2.2,y-1.,2.60),(x-2.2,y-1.,2.60),glow('tube',(1,.93,.80),26));b.quad((x-2.2,y+1.,2.60),(x+2.2,y+1.,2.60),(x+2.2,y+1.2,2.60),(x-2.2,y+1.2,2.60),s.M.setdefault('tube2',glow('tube2',(1,.93,.80),26)))
        b.box(x+2.9,x+3.0,y+1.2,y+1.3,0,3.6,M['iron']);b.obj(.01)
        q=Build('M');q.box(x+2.52,x+3.38,y+1.1,y+1.4,3.4,4.26,M['iron']);g=glow('metro',(1,1,1),5.,'metro.png');q.quad((x+2.55,y+1.42,3.43),(x+3.35,y+1.42,3.43),(x+3.35,y+1.42,4.23),(x+2.55,y+1.42,4.23),g);q.quad((x+3.35,y+1.08,3.43),(x+2.55,y+1.08,3.43),(x+2.55,y+1.08,4.23),(x+3.35,y+1.08,4.23),g)
        q.quad((x+2.50,y+1.1,3.43),(x+2.50,y+1.4,3.43),(x+2.50,y+1.4,4.23),(x+2.50,y+1.1,4.23),g);q.quad((x+3.40,y+1.4,3.43),(x+3.40,y+1.1,3.43),(x+3.40,y+1.1,4.23),(x+3.40,y+1.4,4.23),g);q.obj()
        light('AREA',(x,y,2.55),(1,.93,.8),120,2.6,to=(x,y,0));light('POINT',(x+2.95,y+1.9,3.8),(1,.12,.05),45,.4)
    def column(s,x,y):
        b=Build('column');M=s.M;R=.62;b.turned([(R+.10,0),(R+.10,.22),(R,.30)],(x,y,.13),M['kerb'],36);a=np.linspace(0,2*np.pi,37);b.grid([np.stack([x+np.cos(a)*R,y+np.sin(a)*R,np.full(37,z)],-1) for z in(.43,2.75)],M['posters'],uv=[[(k/36*2,v) for k in range(37)] for v in(0,1)]);b.turned([(R,2.62),(R+.16,2.68),(R+.16,2.80),(R*.8,3.0),(R*.35,3.35),(.06,3.45),(.05,3.7),(0,3.72)],(x,y,.13),M['kgreen'],36);b.obj()
    def bollards(s,pts):
        b=Build('bollards')
        for x,y in pts:b.turned([(.095,0),(.095,.05),(.075,.08),(.062,.62),(.085,.65),(.085,.70),(.055,.73),(.082,.79),(.086,.83),(.07,.89),(0,.92)],(x,y,.15 if y>1.5 else .13),s.M['iron'],24)
        b.obj()
    def booth(s,x,y,turn=0):
        M=s.M;b=Build('booth');b.M=Matrix.Translation((x,y,.15))@Matrix.Rotation(turn,4,'Z');G=M['kgreen'];w=.46
        for a in(-w,w-.07):
            for c in(-w,w-.07):b.box(a,a+.07,c,c+.07,0,2.30,G)
        b.box(-w-.03,w+.03,-w-.03,w+.03,2.24,2.36,G);b.box(-w+.04,w-.04,-w+.04,w-.04,2.36,2.42,G);b.box(-w,w,-w,w,0,.06,M['kerb'])
        for z in(.10,.62,1.42,2.18):
            for q in(-w+.005,w-.045):b.box(-w,w,q,q+.04,z,z+.05,G);b.box(q,q+.04,-w,w,z,z+.05,G)
        for q in(-w+.02,w-.02):b.quad((-w,q,.66),(w,q,.66),(w,q,2.2),(-w,q,2.2),M['pane']);b.quad((q,-w,.66),(q,w,.66),(q,w,2.2),(q,-w,2.2),M['pane'])
        b.box(-w+.04,w-.04,-w+.015,-w+.03,.12,.62,G);b.box(w-.03,w-.015,-w,w,.12,.62,G);b.box(-w+.015,-w+.03,-w,w,.12,.62,G)
        b.box(-.19,.19,.24,.42,1.00,1.62,plain('phone',0x7b868a,.32,.5));b.box(-.19,.19,.235,.241,1.56,1.62,plain('phonetop',0xc99a1c,.4));b.box(-.13,.13,.22,.24,1.30,1.50,M['zinc'])
        for i in range(12):b.box(-.055+(i%3)*.042,-.025+(i%3)*.042,.225,.24,1.20-(i//3)*.036,1.225-(i//3)*.036,M['zinc'])
        b.pipe([(-.21,.27,1.14),(-.22,.25,1.18),(-.22,.25,1.38),(-.21,.27,1.42)],[.03,.018,.018,.03],M['black'],10);b.pipe([(-.21,.27,1.12),(-.23,.2,.95),(-.12,.18,.86),(-.02,.24,1.0)],.007,M['zinc'],6);b.box(-.34,.34,.16,.41,.92,.95,M['zinc'])
        b.obj(.006);bl=Build('booth-lamp');bl.M=b.M;bl.quad((-w+.08,-w+.08,2.235),(-w+.08,w-.08,2.235),(w-.08,w-.08,2.235),(w-.08,-w+.08,2.235),glow('booth',(1,.80,.50),13));bo=bl.obj(0);bo.visible_diffuse=False;P=b.M@Vector((0,0,2.15));light('AREA',P,(1,.80,.50),42,.7,to=P-Vector((0,0,1)))
    def kiosk(s,x,y):
        # a grill: a light box in the rain
        M=s.M;b=Build('kiosk');b.M=Matrix.Translation((x,y,.15));w,d=1.55,.95;B=M['blue'];n=22
        for i in range(n):
            a=-w+i*2*w/n;b.box(a+.006,a+2*w/n-.006,-d-.02,-d+.02,.12,1.02,B)
        for i in range(13):a=-d+i*2*d/13;b.box(-w-.02,-w+.02,a+.006,a+2*d/13-.006,.12,2.55,B);b.box(w-.02,w+.02,a+.006,a+2*d/13-.006,.12,2.55,B)
        b.box(-w,w,-d,d,.0,.12,M['iron']);b.box(-w,w,d-.04,d,.1,2.6,B);b.box(-w,w,-d-.0,d,2.55,2.68,M['iron'])
        for a in(-w,-.52,.45,w-.08):b.box(a,a+.08,-d-.02,-d+.06,1.02,2.55,M['white'])
        b.box(-w-.05,w+.05,-d-.34,-d+.02,1.00,1.055,M['zinc'])
        for a in(-1.3,0,1.3):b.pipe([(a,-d-.02,.72),(a,-d-.14,.80),(a,-d-.28,.98)],.012,M['iron'],6)
        b.quad((-w+.05,d-.10,.9),(w-.05,d-.10,.9),(w-.05,d-.10,2.5),(-w+.05,d-.10,2.5),s.shopglow(2,1.7));b.quad((-w+.1,-.5,2.52),(-w+.1,.5,2.52),(w-.1,.5,2.52),(w-.1,-.5,2.52),glow('ktube',(1,.84,.58),9))
        b.box(-w+.1,w-.1,-.35,.25,.9,.98,M['zinc'])
        r=random.Random(4)
        for i in range(9):
            a=-1.35+i*.33+r.uniform(-.05,.05);hh=r.uniform(.2,.3);b.turned([(.035,0),(.037,hh*.55),(.014,hh*.8),(.014,hh),(0,hh)],(a,-d+.13,1.055),M['redp' if i%4==0 else 'kgreen'],12)
        # an awning with rain on it, and the sign along it
        b.poly([(-w-.25,-d-.95,2.36),(w+.25,-d-.95,2.36),(w+.25,-d+.1,2.72),(-w-.25,-d+.1,2.72)],[(0,1,2,3)],M['redp']);b.box(-w-.25,w+.25,-d-.97,-d-.94,2.22,2.38,M['redp']);b.box(-w-.12,w+.12,-d-.5,-d-.42,2.62,2.98,M['iron']);b.poly([(-w-.15,-d-.1,2.70),(w+.15,-d-.1,2.70),(w+.15,d+.15,2.86),(-w-.15,d+.15,2.86)],[(0,1,2,3)],M['zinc']);b.obj(.005)
        q=Build('ksign');q.M=b.M;q.quad((-w-.05,-d-.505,2.65),(w+.05,-d-.505,2.65),(w+.05,-d-.505,2.95),(-w-.05,-d-.505,2.95),glow('grilli',(1,1,1),3.,'grilli.png'));q.obj()
        light('AREA',(x,y-.1,2.6),(1,.80,.52),95,1.6,to=(x,y-1.4,.9))
    def neon(s,x,y,z):
        """TOKON RAMEN: real tubes, on a box that hangs out over the pavement (readable along the street)."""
        M=s.M;s.neonmat=Mat('neon');e=s.neonmat.n('ShaderNodeEmission',Color=(1.,.05,.13),Strength=34.);s.neonmat.end(e);s.neonpow=e.inputs[1];w2=Mat('neon2');e2=w2.n('ShaderNodeEmission',Color=(.10,.85,1.),Strength=14.);w2.end(e2);s.neon2pow=e2.inputs[1]
        s.neonat=(x,y,z)
        b=Build('neonbox');L=2.7;b.box(x-.11,x+.11,y-L,y,z-.52,z+.52,M['iron']);b.pipe([(x,y,z+.42),(x,y+.5,z+.42)],.03,M['iron']);b.pipe([(x,y,z-.42),(x,y+.5,z-.42)],.03,M['iron']);b.pipe([(x,y-L+.3,z+.5),(x,y+.45,z+1.7)],.008,M['wire'],5);b.obj(.012)
        font=bpy.data.fonts.load(FONTS+'BarlowCondensed-SemiBold.ttf')
        for side in(-1,1):
            for txt,dz,size in(('TOKON',.20,.46),('RAMEN',-.24,.46)):
                # single-stroke letters: a tube is bent, not printed
                strokes(txt,Matrix.Translation((x+side*.150,y-L/2,z+dz))@Matrix.Rotation(math.pi/2 if side>0 else -math.pi/2,4,'Z'),size*.80,.0145,s.neonmat.m,M)
            fr=[(y-L+.10,z-.44),(y-L+.10,z+.44),(y-.10,z+.44),(y-.10,z-.44)];P=[]
            for i in range(4):
                a,c=np.array(fr[i]),np.array(fr[(i+1)%4]);d=(c-a)/np.linalg.norm(c-a);P+= [(x+side*.15,*(a+d*.05)),(x+side*.15,*((a+c)/2)),(x+side*.15,*(c-d*.05))]
            t=Build('frame');t.pipe(P+[P[0]],.009,w2.m,8);t.obj()
        s.neonl=[light('AREA',(x+sd*.35,y-L/2,z-.1),(1,.07,.16),62,1.3,to=(x+sd*3,y-L/2-.5,z-2.6)) for sd in(-1,1)]
    def build(s):
        P=math.pi;s.ground();s.wires()
        # the stop's side, houses facing -y
        s.house((-31,8.2,.15),0,17,5,'grey',3,shops=[(1,None),(2,0)],door=4)
        s.house((-14,8.2,.15),0,16.5,5,'ochre',8,shops=[(2,2),(3,2),(4,None)],signs=[(9.6,3.52,3.0,.56,'pantti',(1,.72,.25),4.)],door=1)
        s.house((2.5,8.2,.15),0,19.5,6,'rose',5,shops=[(0,0),(1,None),(4,1),(5,1)],signs=[(13.4,3.55,3.6,.6,'apteekki',(.3,1,.6),3.2)],door=3)
        s.house((22,8.2,.15),0,17,5,'cream',10,shops=[(1,2),(2,2)],signs=[(5.7,3.5,2.6,.56,'baari',(1,.4,.12),3.4)],door=4)
        s.house((39,8.2,.15),0,21,6,'green',13,shops=[(2,0),(5,1)],door=0);s.house((60,8.2,.15),0,24,5,'tan',14,detail=False,shops=[(3,2)]);s.house((84,8.2,.15),0,30,6,'grey',15,detail=False)
        # over the crossing the street goes on between two rows
        for x,w,f,c,k in((44,18,5,'rose',21),(62,20,6,'ochre',22),(82,26,5,'cream',23)):s.house((x+w,-9.6,.13),P,w,f,c,k,shops=[(1,0),(3,2)] if x<60 else [(2,1)],detail=x<60)
        # round the square
        for x,w,f,c,k in((-46,20,6,'cream',31),(-26,17,5,'brick',32),(-9,19,6,'grey',33),(10,18,5,'rose',34),(28,18,6,'tan',35)):s.house((x+w,-42,.13),P,w,f,c,k,shops=[(1,0),(2,1),(4,2)],lit=.32)
        for y,w,f,c,k in((-42,16,5,'green',41),(-25.8,16,6,'ochre',42)):s.house((-52,y,.13),P/2,w,f,c,k,shops=[(1,0),(3,1)],lit=.32)
        # the street itself runs on west, down to the hill
        for x,w,f,c,k in((-48,17,6,'tan',45),(-66,18,5,'rose',46),(-86,20,6,'grey',47),(-108,22,5,'ochre',48),(-132,24,6,'brick',49)):s.house((x,8.2,.15),0,w,f,c,k,shops=[(1,2),(3,0)] if x>-90 else [(2,2)],detail=x>-60,lit=.17)
        for x,w,f,c,k in((-69,16.6,6,'cream',55),(-90,20,5,'brick',56),(-114,24,6,'green',57),(-138,24,5,'tan',58)):s.house((x+w,-9.6,.13),P,w,f,c,k,shops=[(1,1),(4,2)] if x>-80 else [(2,0)],detail=x>-75,lit=.17)
        s.house((44,-10,.13),-P/2,16,5,'brick',51,shops=[(1,0),(2,0),(4,1)]);s.house((44,-26,.13),-P/2,16,6,'cream',52,shops=[(2,2)])
        # the street bends: a house closes it
        s.house((122,-16,.13),-P/2+P,1,1,'grey',70,detail=False) if 0 else s.house((118,14,.13),-P/2,30,6,'cream',71,shops=[(3,0),(5,1)],detail=False,lit=.34)
        for i,(x,y) in enumerate(((-14,-12),(-2,-12.6),(10,-12),(-20,-26),(22,-13),(4,-28),(18,-29))):s.tree(x,y,60+i,7.5+(i%3))
        for x,y in((-8,-11),(4,-11),(16,-11),(-15,-20),(0,-21),(14,-22),(-6,-33),(9,-34),(28,-20),(-28,-14)):s.lamp_post(x,y)
        s.metro(-4,-17);s.column(9.5,-9.3);s.bollards([(x,-8.1) for x in range(-20,36,2)]+[(x,2.15) for x in(-8.5,-7,-5.5)])
        s.booth(-3.4,6.9,0);s.kiosk(-7.6,6.6);s.neon(3.6,7.7,3.75)
        # the night itself: a low cloud the city lights from below
        w=bpy.data.worlds.new('w');bpy.context.scene.world=w;w.use_nodes=True;t=w.node_tree;bg=t.nodes['Background'];tc=t.nodes.new('ShaderNodeTexCoord');sx=t.nodes.new('ShaderNodeSeparateXYZ');t.links.new(tc.outputs['Generated'],sx.inputs[0]);cr=t.nodes.new('ShaderNodeValToRGB');t.links.new(sx.outputs[2],cr.inputs[0]);e=cr.color_ramp.elements;e[0].position=.0;e[0].color=(.034,.034,.046,1);e[1].position=.55;e[1].color=(.005,.012,.030,1);q=cr.color_ramp.elements.new(.18);q.color=(.014,.023,.045,1);t.links.new(cr.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=1.05
# letters as bent tubes: strokes on a 0..1 grid
ST={'T':[[(0,1),(1,1)],[(.5,1),(.5,0)]],'O':[[(.5+.5*math.sin(a)*.98,.5+.5*math.cos(a)) for a in np.linspace(.12,6.16,22)]],'K':[[(0,1),(0,0)],[(1,1),(.06,.46),(1,0)]],'N':[[(0,0),(0,1),(1,0),(1,1)]],'R':[[(0,0),(0,1),(.62,1),(.92,.90),(.98,.75),(.92,.60),(.62,.50),(.1,.50)],[(.52,.44),(1,0)]],'A':[[(0,0),(.5,1),(1,0)],[(.2,.34),(.8,.34)]],'M':[[(0,0),(0,1),(.5,.30),(1,1),(1,0)]],'E':[[(1,1),(0,1),(0,0),(1,0)],[(.1,.5),(.8,.5)]]}
def strokes(text,X,size,r,mat,M,w=.56,gap=.26):
    b=Build('tube');b.M=X;n=len(text);W=n*w*size+(n-1)*gap*size;h=Build('holders');h.M=X
    for i,c in enumerate(text):
        x0=-W/2+i*(w+gap)*size;k=1.12 if c=='M' else 1.
        for s in ST[c]:
            p=np.array([(x0+x*w*size*k,0,(z-.5)*size) for x,z in s]);Q=[]
            for j in range(len(p)):       # round the bends
                if j in(0,len(p)-1) or len(p)>12:Q.append(p[j]);continue
                a,d=p[j-1]-p[j],p[j+1]-p[j];a*=min(.3,.035/np.linalg.norm(a)*1.);d*=min(.3,.035/np.linalg.norm(d));Q+=[p[j]+a,p[j]+(a+d)*.27,p[j]+d]
            b.pipe(Q,r,mat,8)
            for e in(Q[0],Q[-1]):h.pipe([e,e+np.array([0,.06,0])],r*1.15,M['black'],6)
    b.obj();h.obj()
