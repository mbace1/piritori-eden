# The game's own people, vertex by vertex, and what they carry and wear.
from kit import *
class Person:
    def __init__(s,name,rough=.62):
        c=HERE+'/cache/'+name;j=json.load(open(c+'.json'));s.N=j['N'];s.F=j['frames'];s.pos=np.fromfile(c+'.pos','f4').reshape(s.F,s.N,3)[:,:,[0,2,1]]*[1,-1,1];s.bones={k:np.array(v).reshape(-1,4,4).transpose(0,2,1) for k,v in j['bones'].items()}
        idx=np.fromfile(c+'.idx','u4').reshape(-1,3);uv=np.fromfile(c+'.uv','f4').reshape(-1,2)
        # corners that were split for the paint are one again for the light
        _,s.first,s.inv=np.unique(np.round(s.pos[0]*20000).astype(int),axis=0,return_index=True,return_inverse=True);s.inv=s.inv.ravel();me=bpy.data.meshes.new(name);f=s.inv[idx];ok=(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2]);f=f[ok];idx=idx[ok]
        me.from_pydata(s.pos[0][s.first].tolist(),[],f.tolist());me.polygons.foreach_set('use_smooth',[True]*len(f));u=me.uv_layers.new();q=uv[idx.ravel()].copy();q[:,1]=1-q[:,1];u.data.foreach_set('uv',q.astype('f').ravel())
        import shutil;shutil.copy(c+'.png',TEX+name+'.png');m=Mat(name);t=m.tex(name+'.png',m.n('ShaderNodeTexCoord').outputs['UV']);n=m.tex('stucco_h.png',m.scaled(m.n('ShaderNodeTexCoord').outputs['UV'],9),True)
        me.materials.append(m.end(m.bsdf(Base_Color=t.outputs[0],Roughness=rough,Normal=m.bump(n.outputs[0],.002),Sheen_Weight=.25,Coat_Weight=.18,Coat_Roughness=.3)));me.update();s.o=bpy.data.objects.new(name,me);bpy.context.scene.collection.objects.link(s.o);sb=s.o.modifiers.new('s','SUBSURF');sb.levels=sb.render_levels=1;s.mat=m
    def pose(s,f,at=(0,0,0),way=0.,sub=0.):
        """f may lie between two frames. way: 0 looks at -y, -pi/2 at -x."""
        f=max(0,min(s.F-1.001,f));i=int(f);k=f-i;p=s.pos[i]*(1-k)+s.pos[i+1]*k;s.o.data.vertices.foreach_set('co',p[s.first].astype('f').ravel());s.o.data.update();s.o.matrix_world=s.M=Matrix.Translation(at)@Matrix.Rotation(way,4,'Z');s.f=f
    def bone(s,n):
        i=int(s.f);k=s.f-i;m=s.bones[n][i]*(1-k)+s.bones[n][i+1]*k;C=np.array([[1,0,0,0],[0,0,-1,0],[0,1,0,0],[0,0,0,1.]]);return s.M@Matrix((C@m@C.T).tolist())
def bag():
    cloth=plain('canvas',0x3d4230,.55,bump=('stucco_h.png',7.,.004),dirt=.4);web=plain('web',0x8a7a50,.6);dark=plain('zip',(.02,.02,.02),.4);b=Build('bag');n=36;a=np.linspace(0,2*np.pi,n,endpoint=False);P=[]
    for i,x in enumerate(np.concatenate([[-.29,-.288,-.275],np.linspace(-.25,.25,15),[.275,.288,.29]])):
        e=[.02,.82,.96][min(i,2)] if i<3 else [.02,.82,.96][min(20-i,2)] if i>17 else 1.;s=np.abs(np.cos(a))**.72*np.sign(np.cos(a));c=np.abs(np.sin(a))**.72*np.sign(np.sin(a));sag=-.018*math.cos(x*6)*(c>0.2);fold=1+.022*np.sin(3*a+x*21)+.014*np.sin(x*47+a*2);P.append(np.stack([np.full(n,x)+.006*np.sin(5*a),s*.128*e*fold,c*.135*e*fold+sag],-1))
    b.grid(P,cloth,True)
    for sd in(-1,1):
        for x in(-.13,.13):b.box(x-.016,x+.016,sd*.128-.006,sd*.128+.006,-.10,.09,web)
        b.pipe([(-.13,sd*.13,.05),(-.125,sd*.115,.15),(-.10,sd*.06,.26),(-.05,sd*.016,.315),(.05,sd*.016,.315),(.10,sd*.06,.26),(.125,sd*.115,.15),(.13,sd*.13,.05)],.0095,web,8)
    b.pipe([(x,0,.128-.014*math.cos(x*6)) for x in np.linspace(-.24,.24,12)],.006,dark,6);o=b.obj();m=o.modifiers.new('s','SUBSURF');m.levels=m.render_levels=1;return o
def furhat():
    """A karvalakki: a cloth crown, and real fur - thousands of hairs - turned up in front and down over the ears. Face at -y, origin at the head bone's top."""
    cloth=plain('hatc',0x1c1a1a,.7,bump=('stucco_h.png',9.,.003));under=plain('hatu',0x2a2019,.9);b=Build('hat');a=np.linspace(0,2*np.pi,48,endpoint=False)
    ell=lambda r,z:np.stack([np.sin(a)*(.112+r),-np.cos(a)*(.139+r),np.full(48,z)],-1)
    b.grid([ell(.004,-.02),ell(.010,.03),ell(.008,.055),ell(-.004,.078),ell(-.035,.096),ell(-.075,.104),ell(-.110,.106)],cloth,True)
    r=np.random.default_rng(2);root=[];nrm=[];ln=[]
    hug=lambda z:max(0,-z)*.26
    def patch(a0,a1,lo,hi,out,l,cnt):
        n=26;G=[]
        for i in range(n+1):
            u=i/n;t=a0+(a1-a0)*u;e=min(1,min(u,1-u)*7+.25);z0,z1=lo(u),hi(u);G.append([(math.sin(t)*(.114+o*e-hug(z)),-math.cos(t)*(.141+o*e-hug(z)*.5),z) for o,z in((.006,z0),(out,z0+.008),(out*1.1,(z0+z1)/2),(out,z1-.008),(.006,z1))])
        b.grid(G,under);
        u=r.random(cnt);v=r.random(cnt);t=a0+(a1-a0)*u;e=np.minimum(1,np.minimum(u,1-u)*7+.25);z=np.array([lo(x) for x in u])*(1-v)+np.array([hi(x) for x in u])*v;hz=np.clip(-z,0,.2)*.26;root.append(np.stack([np.sin(t)*(.114+out*e-hz),-np.cos(t)*(.141+out*e-hz*.5),z],-1));k=np.stack([np.sin(t),-np.cos(t),(v-.45)*.9],-1);nrm.append(k/np.linalg.norm(k,axis=1)[:,None]);ln.append(l*r.uniform(.6,1.15,cnt))
    patch(-1.0,1.0,lambda u:.004+.006*abs(u*2-1),lambda u:.080-.012*abs(u*2-1),.026,.024,9000)
    for sd in(-1,1):patch(sd*1.10,sd*2.30,lambda u:.02-.165*math.sin(min(1,u*1.02)*math.pi)**.5,lambda u:.066,.024,.024,9000)
    patch(2.2,4.08,lambda u:.0-.115*math.sin(u*math.pi)**.35,lambda u:.066,.022,.023,12000)
    hat=b.obj();R=np.concatenate(root);Nn=np.concatenate(nrm);Ln=np.concatenate(ln);clump=np.sin(R[:,[0]]*420+3)*np.sin(R[:,[1]]*390)*np.sin(R[:,[2]]*410);d=Nn+r.normal(0,.28,R.shape)+clump*np.roll(Nn,1,1)*.5+np.array([0,0,-.30]);d/=np.linalg.norm(d,axis=1)[:,None];K=5
    pts=np.stack([R+d*(Ln*t)[:,None]+np.array([0,0,-1.])*(Ln*t*t*.28)[:,None] for t in np.linspace(0,1,K)],1);cu=bpy.data.hair_curves.new('fur');cu.add_curves([K]*len(R));cu.attributes['position'].data.foreach_set('vector',pts.astype('f').ravel());rad=cu.attributes.get('radius') or cu.attributes.new('radius','FLOAT','POINT');rad.data.foreach_set('value',np.tile(np.array([.00042,.00040,.00034,.00022,.00005],'f'),len(R)))
    m=Mat('fur');rn=m.n('ShaderNodeHairInfo');col=m.mix(rn.outputs['Intercept'],m.mix(rn.outputs['Random'],(.030,.018,.010),(.085,.052,.028)),(.24,.165,.10));h=m.n('ShaderNodeBsdfPrincipled',Base_Color=col,Roughness=.42,Sheen_Weight=.3);cu.materials.append(m.end(h));fo=bpy.data.objects.new('fur',cu);bpy.context.scene.collection.objects.link(fo);fo.parent=hat;return hat
def gloves(p):
    m=plain('glove',(.012,.011,.011),.42,coat=.25,bump=('stucco_h.png',12.,.002));me=p.o.data;me.materials.append(m);v=p.pos[0][p.first];C=np.array([[1,0,0,0],[0,0,-1,0],[0,1,0,0],[0,0,0,1.]]);near=np.zeros(len(v),bool)
    for side in('Right','Left'):
        h=(C@p.bones[side+'Hand'][0]@C.T)[:3,3];f=(C@p.bones[side+'ForeArm'][0]@C.T)[:3,3];d=(h-f)/np.linalg.norm(h-f);q=v-h;near|=(q@d>-.012)&(np.linalg.norm(q,axis=1)<.24)
    for f in me.polygons:
        if all(near[i] for i in f.vertices):f.material_index=1
class Hair:
    """Aatami's own hair, wet, and the collar he has turned up. Made on him at one moment, then it rides on his head."""
    def __init__(s,p,f=40):
        fr,at=getattr(p,'f',f),p.o.matrix_world.copy();p.pose(f);r=np.random.default_rng(6);C=np.array([.036,.024,1.618]);R=np.array([.108,.124,.118]);n=11000;az=r.uniform(-2.55,2.55,n)  # 0 = straight back
        el=np.arcsin(r.uniform(-.55,.12,n));K=10;T=np.linspace(0,1,K);cl0=az*13+np.floor(el*5)*37.3+1.4*np.sin(az*3+el*2);k=np.round(cl0);g=np.random.default_rng(3);u=lambda q:g.random(400)[(k+200).astype(int)%400];clump=az+(k-cl0)/13;cr=u(0)-.5;ce=u(1);cs=u(2)-.5;cw=u(3)*6.28;end=1.472+.085*ce+r.uniform(-.012,.016,n);fly=(r.random(n)<.035)[:,None];wv=r.normal(0,1,(n,3))
        P=[];ln=r.uniform(.45,.80,n)*(1+.25*cr);lift=r.uniform(.004,.013,n)+.010*np.maximum(0,cr)
        for t in T:      # each lock from its own root, laid over the ones below it
            e=np.maximum(el-ln*t,-.92-.10*ce);a=az*(1-t*.75)+clump*t*.75+(cs*.55+.06*np.sin(t*4+cw))*t*t;c=np.cos(e);k=1.02+(lift/.115)*np.sin(t*2.2)+.03*t*cr;q=np.stack([np.sin(a)*c*R[0]*k,np.cos(a)*c*R[1]*k,np.sin(e)*R[2]*k],1)+C;q=q+fly*wv*(.013*t*t)*[1,1,.6]+wv*.0012*t;P.append(q)
        P=np.stack(P,1)+r.normal(0,.0011,(n,1,3));cu=bpy.data.hair_curves.new('hair');cu.add_curves([K]*n);cu.attributes['position'].data.foreach_set('vector',P.astype('f').ravel());rad=cu.attributes.get('radius') or cu.attributes.new('radius','FLOAT','POINT');rad.data.foreach_set('value',np.tile(np.linspace(.00085,.00030,K).astype('f'),n))
        m=Mat('wethair');rn=m.n('ShaderNodeHairInfo');cu.materials.append(m.end(m.bsdf(Base_Color=m.mix(rn.outputs['Random'],(.050,.026,.013),(.150,.088,.045)),Roughness=.30,Specular_IOR_Level=.7)));s.o=bpy.data.objects.new('hair',cu);bpy.context.scene.collection.objects.link(s.o)
        # wool: a rib is a rib, not a picture of one
        S=720;a=np.linspace(0,2*np.pi,S,endpoint=False);wool=plain('wool',0x20242c,.85,bump=('stucco_h.png',26.,.0022));w=Build('beanie');w.uv=[]
        def ring(rx,ry,z,ribs,dep,row,tilt=0,cx=C[0],cy=C[1]):
            rr=dep*(np.abs(np.sin(a*ribs/2))**.6)*(1+.30*np.sin(row*2.1+np.abs(np.sin(a*ribs/2))*2.6));return np.stack([cx+np.sin(a)*(rx+rr),cy+np.cos(a)*(ry+rr),z-tilt*np.cos(a)+.0012*np.sin(a*3+1)],-1)
        zs=[];rows=46
        for i in range(rows):
            t=i/(rows-1);e=t*np.pi/2*.985;sl=1+.05*math.sin(t*3.1);zs.append(ring((R[0]+.009)*np.cos(e)**.80*sl,(R[1]+.010)*np.cos(e)**.80*sl,1.622+(R[2]+.012)*np.sin(e)+.004*math.sin(t*9),92,.0042*np.cos(e)**.4,i,.030*(1-t)))
        w.grid(zs,wool,True);cf=[]
        for i in range(20):
            t=i/19;q=.0155*math.sin(min(1,t*1.12)*math.pi)**.45 if 0<t<1 else 0;cf.append(ring(R[0]+.004+q,R[1]+.005+q,1.598+.058*t,92,.0046 if 0<t<1 else 0,i,.031))
        w.grid(cf,wool,True);s.b=w.obj()
        zz=np.concatenate([np.concatenate(zs[:-6]),np.concatenate(cf[2:-1])]);k=r.integers(0,len(zz),9000);out_=zz[k]-C;out_/=np.linalg.norm(out_,axis=1)[:,None];dr=out_+r.normal(0,.7,(9000,3));pp=np.stack([zz[k]+dr*t*.0050*r.uniform(.4,1.3,(9000,1)) for t in(0,.5,1.)],1);fz=bpy.data.hair_curves.new('fuzz');fz.add_curves([3]*9000);fz.attributes['position'].data.foreach_set('vector',pp.astype('f').ravel());ra=fz.attributes.get('radius') or fz.attributes.new('radius','FLOAT','POINT');ra.data.foreach_set('value',np.full(27000,.00011,'f'));fz.materials.append(plain('fuzzm',0x3c424c,.9));s.z=bpy.data.objects.new('fuzz',fz);bpy.context.scene.collection.objects.link(s.z);s.z.parent=s.b
        cl=plain('collar',0x3a3c2a,.8,bump=('stucco_h.png',22.,.002));b=Build('collar');b.grid([ring(.083+q,.084+q,z,84,.0036 if 0<i<8 else 0,i,.012,.030,.030) for i,(q,z) in enumerate(((.020,1.430),(.022,1.45),(.020,1.468),(.018,1.486),(.018,1.500),(.017,1.510),(.012,1.515),(.006,1.510),(.004,1.47)))],cl,True);s.c=b.obj()
        rig=s.rig(p);s.K=rig.inverted();s.neck=s.body(p).inverted();s.p=p;p.pose(fr);p.o.matrix_world=p.M=at
    rig=staticmethod(lambda p:Matrix.LocRotScale(p.bone('Head').translation,p.bone('Head').to_quaternion(),None))
    @staticmethod
    def body(p):   # the neck follows the head's place and half of its turning
        q=p.M.to_quaternion().slerp(p.bone('Head').to_quaternion(),.35);return Matrix.LocRotScale(p.bone('Head').translation,q,None)
    def wear(s):s.o.matrix_world=s.b.matrix_world=s.rig(s.p)@s.K;s.c.matrix_world=s.body(s.p)@s.neck
    def hide(s,v=True):s.o.hide_render=s.c.hide_render=s.b.hide_render=s.z.hide_render=v
