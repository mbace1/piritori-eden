# The game's own people, vertex by vertex, and what they carry and wear.
from kit import *
def hem_of_shirt():   # the drawing's white shirt shows as a chip under the back of the jacket; under a jacket like this one it would not
    from PIL import Image
    p=TEX+'aatami.png';a=np.asarray(Image.open(p).convert('RGB')).copy();q=a[462:496,488:700].astype(int);w=(q.sum(-1)>270)&(q[...,0]>q[...,2]+18);q[w]=(47,50,58);a[462:496,488:700]=q;Image.fromarray(a).save(p)
def N1(v):return np.convolve(np.pad(v,6,mode='edge'),np.ones(13)/13,'valid')
def jaw():            # and the ink round his jaw tears into a black chip when he looks away
    from PIL import Image
    p=TEX+'oldman.png';a=np.asarray(Image.open(p).convert('RGB')).astype(int)
    for y in range(138,199):
        x=int(np.interp(y,(138,155,164,176,188,199),(140,142,146,152,160,168)))
        for d in range(4 if y<168 else 15,-5,-1):k=min(1,(15-d)/6)if y>=168 else min(1,(4-d)/3+.3);a[y,x+d]=a[y,x+d]*(1-k)+np.array([197,172,158])*(1+.03*np.random.default_rng(y*99+d).normal())*k
    # the edge the patch leaves is a staircase: scarf up to a clean line, one thin stroke of ink on it, and no crumbs of old ink on the throat
    from PIL import ImageDraw
    a=a.astype(float);Z=8;x0,y0,w,h=120,130,100,80;C=[(133,154),(135,161),(138,170),(142,179),(148,188),(157,196),(167,201),(177,204)]
    t=np.linspace(0,len(C)-1,80);k=np.arange(len(C));L=np.stack([N1(np.interp(t,k,[c[i] for c in C])) for i in(0,1)],1);px=[((x-x0)*Z,(y-y0)*Z) for x,y in L]
    inn=Image.new('L',(w*Z,h*Z));ImageDraw.Draw(inn).polygon(px+[(x+17*Z,y-6*Z) for x,y in px[::-1]],fill=255);inn=np.asarray(inn.resize((w,h),Image.BOX)).astype(float)/255
    band=Image.new('L',(w*Z,h*Z));ImageDraw.Draw(band).polygon(px+[(x-7*Z,y+3*Z) for x,y in px[::-1]],fill=255);near=Image.new('L',(w*Z,h*Z));ImageDraw.Draw(near).polygon(px+[(x-5*Z,y+3.5*Z) for x,y in px[::-1]],fill=255);line=Image.new('L',(w*Z,h*Z));ImageDraw.Draw(line).line(px,fill=255,width=int(1.5*Z),joint='curve')
    band,near,line=[np.asarray(i.resize((w,h),Image.BOX)).astype(float)/255 for i in(band,near,line)];q=a[y0:y0+h,x0:x0+w];ref=np.array([197,172,158]);off=np.clip((np.abs(q-ref).sum(-1)-36)/30,0,1);m=(inn*off)[...,None];q=q*(1-m)+(ref+2.5*np.random.default_rng(9).normal(0,1,(h,w,1)))*m;dark=np.clip((112-q.mean(-1))/30,0,1);g=np.random.default_rng(4).normal(0,1,(h,w,1))
    yy=np.arange(h)[:,None];m=(np.maximum(band*dark*np.clip((yy-20)/6,0,1),near*np.clip((yy-24)/5,0,1)))[...,None];q=q*(1-m)+(np.array([150,121,84])+3*g)*m;m=(line*.86*np.clip((yy-22)/14,0,1))[...,None];q=q*(1-m)+np.array([38,27,22])*m;a[y0:y0+h,x0:x0+w]=q
    for u0,v0,u1,v1 in((183,195,209,201),(139,140,148,161)):
        q=a[v0:v1,u0:u1];m=np.clip((168-q.mean(-1))/14,0,1);m=np.maximum(m,np.maximum(np.roll(m,1,0),np.roll(m,1,1)));good=q[q.mean(-1)>172];f=(good.mean(0) if len(good) else np.array([197,172,158])) ;m=m[...,None]*(1 if v0>190 else (np.arange(u0,u1)>141)[None,:,None]);a[v0:v1,u0:u1]=q*(1-m)+(f+2.5*np.random.default_rng(5).normal(0,1,q.shape[:2]+(1,)))*m
    Image.fromarray(a.astype('uint8')).save(p)
class Person:
    def __init__(s,name,rough=.62):
        FK=.0048 if name=='oldman' else .0085;DT=1.2 if name=='oldman' else 2.5
        c=HERE+'/cache/'+name;j=json.load(open(c+'.json'));s.N=j['N'];s.F=j['frames'];s.pos=np.fromfile(c+'.pos','f4').reshape(s.F,s.N,3)[:,:,[0,2,1]]*[1,-1,1];s.bones={k:np.array(v).reshape(-1,4,4).transpose(0,2,1) for k,v in j['bones'].items()}
        idx=np.fromfile(c+'.idx','u4').reshape(-1,3);uv=np.fromfile(c+'.uv','f4').reshape(-1,2)
        # corners that were split for the paint are one again for the light
        _,s.first,s.inv=np.unique(np.round(s.pos[0]*20000).astype(int),axis=0,return_index=True,return_inverse=True);s.inv=s.inv.ravel();me=bpy.data.meshes.new(name);f=s.inv[idx];ok=(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2]);f=f[ok];idx=idx[ok]
        me.from_pydata(s.pos[0][s.first].tolist(),[],f.tolist());me.polygons.foreach_set('use_smooth',[True]*len(f));u=me.uv_layers.new();q=uv[idx.ravel()].copy();q[:,1]=1-q[:,1];u.data.foreach_set('uv',q.astype('f').ravel())
        import shutil;shutil.copy(c+'.png',TEX+name+'.png');name=='aatami' and hem_of_shirt();name=='oldman' and jaw();m=Mat(name);t=m.tex(name+'.png',m.n('ShaderNodeTexCoord').outputs['UV']);n=m.tex('stucco_h.png',m.scaled(m.n('ShaderNodeTexCoord').outputs['UV'],9),True)
        # cloth: it creases where it hangs and bends, and the rain has got into the shoulders. Measured on him standing still, so it goes where he goes.
        re=me.attributes.new('rest','FLOAT_VECTOR','POINT');re.data.foreach_set('vector',s.pos[0][s.first].astype('f').ravel());P=m.n('ShaderNodeAttribute',props=dict(attribute_name='rest')).outputs['Vector'];X=m.n('ShaderNodeSeparateXYZ',Vector=P).outputs;below=m.ramp(X[2],1.47,1.40);arm=m.ramp(m.math('ABSOLUTE',X[0]),.17,.23)
        def ridge(k,d,off):
            q=m.n('ShaderNodeTexNoise',Vector=m.scaled(P,k,off),Scale=1.,Detail=DT,Roughness=.45,Distortion=d*(.35 if name=='oldman' else 1)).outputs[0];return m.math('POWER',m.math('SUBTRACT',1.,m.math('MULTIPLY',m.math('ABSOLUTE',m.math('SUBTRACT',q,.5)),3.4),clamp=True),1.5)
        if name=='oldman':dk=m.ramp(X[2],.105,.075)
        body=ridge((6.5,5.,13.),.9,(3,1,2));sleeve=ridge((5.,5.,24.),.7,(7,2,5));fold=m.math('MULTIPLY',m.math('ADD',m.math('MULTIPLY',body,m.math('SUBTRACT',1.,arm)),m.math('MULTIPLY',sleeve,arm)),below)
        weave=m.bump(n.outputs[0],.0016);wet=m.math('MULTIPLY',m.math('MULTIPLY',m.ramp(X[2],1.16,1.40),below),m.ramp(m.n('ShaderNodeTexNoise',Vector=m.scaled(P,(9,9,5)),Scale=1.,Detail=4.).outputs[0],.36,.56))
        col=m.mix(m.math('MULTIPLY',wet,.62),t.outputs[0],m.mul(t.outputs[0],(.34,.35,.38)));col=m.mix(m.math('MULTIPLY',m.ramp(X[2],.62,.30),.55 if name=='aatami' else 0.),col,m.mul(col,(.46,.48,.52)));col=m.mix(dk,col,(.012,.010,.009)) if name=='oldman' else col;col=m.mix(m.math('MULTIPLY',fold,.22),col,m.mul(col,(1.5,1.5,1.5)))
        me.materials.append(m.end(m.bsdf(Base_Color=col,Roughness=m.math('SUBTRACT',rough+.06,m.math('MULTIPLY',wet,.30)),Normal=m.bump(fold,FK,1.,weave),Sheen_Weight=.15,Coat_Weight=m.math('MULTIPLY',wet,.35),Coat_Roughness=.24)));me.update();s.o=bpy.data.objects.new(name,me);bpy.context.scene.collection.objects.link(s.o);sb=s.o.modifiers.new('s','SUBSURF');sb.levels=sb.render_levels=1;s.mat=m
    nod=0.
    def tip(s):   # the head drops a little, from the neck
        B=s.bones['Head'][int(s.f)];C=np.array([[1,0,0,0],[0,0,-1,0],[0,1,0,0],[0,0,0,1.]]);H=C@B@C.T;pv=Vector(H[:3,3]);ax=Vector(H[:3,0]);ax.z=0;return Matrix.Translation(pv)@Matrix.Rotation(s.nod,4,ax.normalized())@Matrix.Translation(-pv),pv.z
    def pose(s,f,at=(0,0,0),way=0.,sub=0.):
        """f may lie between two frames. way: 0 looks at -y, -pi/2 at -x."""
        f=max(0,min(s.F-1.001,f));i=int(f);k=f-i;p=s.pos[i]*(1-k)+s.pos[i+1]*k;s.f=f
        if s.nod:R,z=s.tip();R=np.array(R);w=np.clip((p[:,2]-z+.03)/.09,0,1);w=(w*w*(3-2*w))[:,None];p=p*(1-w)+(p@R[:3,:3].T+R[:3,3])*w
        s.o.data.vertices.foreach_set('co',p[s.first].astype('f').ravel());s.o.data.update();s.o.matrix_world=s.M=Matrix.Translation(at)@Matrix.Rotation(way,4,'Z');s.f=f
    def bone(s,n):
        i=int(s.f);k=s.f-i;m=s.bones[n][i]*(1-k)+s.bones[n][i+1]*k;C=np.array([[1,0,0,0],[0,0,-1,0],[0,1,0,0],[0,0,0,1.]]);H=Matrix((C@m@C.T).tolist());return s.M@(s.tip()[0]@H if s.nod and n=='Head' else H)
def bag():
    cloth=plain('canvas',0x3d4230,.55,bump=('stucco_h.png',7.,.004),dirt=.4);web=plain('web',0x37332a,.6,bump=('stucco_h.png',30.,.0015));dark=plain('zip',(.02,.02,.02),.4);b=Build('bag');n=36;a=np.linspace(0,2*np.pi,n,endpoint=False);P=[]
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
    hug=lambda z:max(0,-z)*.40
    def patch(a0,a1,lo,hi,out,l,cnt):
        n=26;G=[]
        for i in range(n+1):
            u=i/n;t=a0+(a1-a0)*u;e=min(1,min(u,1-u)*7+.25);z0,z1=lo(u),hi(u);G.append([(math.sin(t)*(.114+o*e-hug(z)),-math.cos(t)*(.141+o*e-hug(z)*.5),z) for o,z in((.006,z0),(out,z0+.008),(out*1.1,(z0+z1)/2),(out,z1-.008),(.006,z1))])
        b.grid(G,under);
        u=r.random(cnt);v=r.random(cnt);t=a0+(a1-a0)*u;e=np.minimum(1,np.minimum(u,1-u)*7+.25);z=np.array([lo(x) for x in u])*(1-v)+np.array([hi(x) for x in u])*v;hz=np.clip(-z,0,.2)*.40;root.append(np.stack([np.sin(t)*(.114+out*e-hz),-np.cos(t)*(.141+out*e-hz*.5),z],-1));k=np.stack([np.sin(t),-np.cos(t),(v-.45)*.9],-1);nrm.append(k/np.linalg.norm(k,axis=1)[:,None]);ln.append(l*r.uniform(.6,1.15,cnt))
    patch(-1.0,1.0,lambda u:.004+.006*abs(u*2-1),lambda u:.080-.012*abs(u*2-1),.026,.024,9000)
    for sd in(-1,1):patch(sd*.98,sd*2.30,lambda u:.02-.165*math.sin(min(1,u*1.02)*math.pi)**.5,lambda u:.066,.024,.024,9000)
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
class Feet:
    """His shoes and the ends of his trousers. The drawing has one foot turned sideways, so both are made here: canvas boots that
    come down heel first, stay where they are put, and roll off over the ball. Local: +x to the toe, the ankle over x=0, z=0 the ground."""
    BALL=.135;HEEL=-.070
    def __init__(s,p):
        import bmesh
        s.p=p;s.C=np.array([[1,0,0,0],[0,0,-1,0],[0,1,0,0],[0,0,0,1.]]);v=p.pos[:,p.first];gone=np.zeros(v.shape[1],bool);s.band={};s.rad={}
        for side,f,sg in(('Left',24,1),('Right',8,-1)):
            b=s.bone(side,f);q=v[f];near=(q[:,0]*sg>.004)&(np.abs(q[:,1]-b[1])<.36);near2=(q[:,0]*sg>-.02)&(np.abs(q[:,1]-b[1])<.40);gone|=near2&(q[:,2]<b[2]+.095);k=near&(q[:,2]>b[2]+.12)&(q[:,2]<b[2]+.18)&(np.abs(q[:,1]-b[1])<.16);s.band[side]=np.where(k)[0];c=q[k].mean(0);s.rad[side]=float(np.linalg.norm((q[k]-c)[:,:2],axis=1).mean())
        s.sew={};E=np.empty(len(p.o.data.polygons)*3,'i');p.o.data.polygons.foreach_get('vertices',E);E=E.reshape(-1,3);out=gone[E].any(1);edge=np.intersect1d(E[out],E[~out]);edge=edge[~gone[edge]]
        for side,f,sg in(('Left',24,1),('Right',8,-1)):b=s.bone(side,f);q=v[f][edge];s.sew[side]=np.where((v[f][:,0]*sg>-.01)&(np.abs(v[f][:,1]-b[1])<.22)&(v[f][:,2]<b[2]+.34)&(v[f][:,2]>b[2]+.030))[0]
        me=p.o.data;bm=bmesh.new();bm.from_mesh(me);bm.verts.ensure_lookup_table();bmesh.ops.delete(bm,geom=[f for f in bm.faces if any(gone[w.index] for w in f.verts)],context='FACES_ONLY');bm.to_mesh(me);bm.free();me.update()
        s.shoe={k:s.make(k) for k in('Left','Right')};s.hem={k:s.cuff(k) for k in('Left','Right')}
    def bone(s,side,f):
        f=max(0,min(s.p.F-1.001,f));i=int(f);k=f-i;B=s.p.bones[side+'Foot'];m=B[i]*(1-k)+B[i+1]*k;return (s.C@m@s.C.T)[:3,3]
    @staticmethod
    def outline(z,n=44):
        """The shoe cut at height z: from round the foot to round the ankle."""
        Z=[.0,.028,.040,.052,.062,.074,.090,.110,.132,.155];fr=np.interp(z,Z,[.212,.216,.212,.198,.168,.132,.098,.074,.060,.056]);bk=np.interp(z,Z,[-.074,-.078,-.076,-.074,-.071,-.067,-.063,-.062,-.063,-.066]);w=np.interp(z,Z,[.046,.048,.047,.045,.042,.040,.038,.037,.038,.040])
        a=np.linspace(0,2*np.pi,n,endpoint=False);c,q=np.cos(a),np.sin(a);u=(c+1)/2;x=bk+(fr-bk)*u;t=(x+.078)/.294;wid=np.interp(t,[0,.12,.35,.62,.80,1.],[.70,.76,.76,1.,.97,.80]) if z<.07 else 1.
        return x,np.sign(q)*np.abs(q)**(.72 if z<.07 else .9)*w*wid,t
    def make(s,side):
        sg=1 if side=='Left' else -1;m=Mat('canvas'+side);o=m.n('ShaderNodeTexCoord').outputs['Object'];X=m.n('ShaderNodeSeparateXYZ',Vector=o).outputs;wv=m.tex('stucco_h.png',m.scaled(o,14.),True);wv.projection='BOX';g=m.tex('grime.png',m.scaled(o,2.6),True);g.projection='BOX'
        cap=m.ramp(m.math('ADD',X[0],m.math('MULTIPLY',X[2],.35)),.1690,.1715);wet=m.ramp(X[2],.10,.035);dirt=m.math('MULTIPLY',m.ramp(X[2],.085,.03),m.ramp(g.outputs[0],.75,.35),clamp=True)
        stitch=m.math('MULTIPLY',m.ramp(m.math('ABSOLUTE',m.math('ADD',X[0],.052)),.0016,.0006),m.ramp(X[2],.03,.04));col=m.mix(stitch,(.020,.026,.040),(.16,.15,.12));col=m.mix(cap,m.mul(col,m.mix(wet,(1,1,1),(.42,.44,.50))),(.36,.31,.22));col=m.mix(m.math('MULTIPLY',dirt,.75),col,(.020,.015,.010))
        up=m.end(m.bsdf(Base_Color=col,Roughness=m.math('SUBTRACT',.82,m.math('MULTIPLY',wet,.40)),Normal=m.bump(wv.outputs[0],.0011),Coat_Weight=m.math('MULTIPLY',wet,.5),Coat_Roughness=.16))
        r=Mat('foxing'+side);o=r.n('ShaderNodeTexCoord').outputs['Object'];z=r.n('ShaderNodeSeparateXYZ',Vector=o).outputs[2];g=r.tex('grime.png',r.scaled(o,3.1),True);g.projection='BOX';line=r.ramp(r.math('ABSOLUTE',r.math('SUBTRACT',z,.0255)),.0022,.0012);c=r.mix(line,(.38,.33,.24),(.018,.020,.030));c=r.mix(r.math('MULTIPLY',r.ramp(g.outputs[0],.80,.30),.80),c,(.030,.022,.014));fox=r.end(r.bsdf(Base_Color=c,Roughness=.34,Coat_Weight=.5,Coat_Roughness=.12))
        gum=plain('gum'+side,(.050,.030,.016),.38,coat=.5,dirt=.6);lace=plain('lace'+side,(.30,.27,.21),.7);b=Build('shoe'+side);b.M=Matrix.Scale(1,4)
        spring=lambda x:.010*np.clip((x-.12)/.10,0,1)**2
        def ring(z,off=0.,zz=None):
            x,y,t=s.outline(z);k=np.hypot(x-.05,y)+1e-9;x=x+(x-.05)/k*off;y=y+y/k*off;y=y+.010*np.clip((x-.02)/.19,0,1)**1.5*-sg*1.;return np.stack([x,y,np.full(len(x),z if zz is None else zz)+spring(x)],-1)
        b.grid([ring(.004,-.004,.004),ring(.004,.0015,.0055),ring(.012,.003),ring(.030,.0032),ring(.0335,.001),ring(.034,-.004,.033)],fox,True)
        R=[ring(z,-.0005) for z in np.concatenate([np.linspace(.030,.074,12),np.linspace(.082,.155,9)])]
        for i,q in enumerate(R):          # canvas gives: it wrinkles over the toes and sags at the ankle
            q[:,2]+=.0016*np.sin(q[:,0]*95+q[:,1]*20)*np.clip((q[:,0]-.06)/.05,0,1)*np.clip((.165-q[:,0])/.02,0,1);q[:,0]+=.0018*np.sin(q[:,2]*170)*(q[:,2]>.09)
        b.grid(R,up,True);top=R[-1];b.grid([top,top*[.93,.90,1]+[0,0,.002],top*[.90,.86,1]-[0,0,.03]],up,True)
        b.poly(np.concatenate([[[.05,0,.0045]],ring(.004,-.004,.0045)]),[(0,1+(i+1)%44,1+i) for i in range(44)],gum)
        for i in range(34):               # the tread, bar by bar
            x=-.068+i*.0082;xx,yy,_=s.outline(0.);w=np.interp(x,xx[:23][::-1],np.abs(yy[:23][::-1]))-.006
            if w>.01 and not .035<x<.062:
                y0=.010*max(0,(x-.02)/.19)**1.5*-sg
                for k in range(-3,4):
                    c=k*.0135+(.0067 if i%2 else 0)
                    if abs(c)<w-.004:b.box(x,x+.0055,y0+c-.0055,y0+c+.0055,-.0005+spring(x),.006+spring(x),gum)
        for i in range(6):                # laces
            t=i/5;x=.128-.066*t;z=.0745+.036*t;w=.026-.006*t;b.pipe([(x,-w,z-.006),(x+.003,-w*.4,z+.0055),(x-.002,w*.4,z+.0060),(x-.006,w,z-.005)],.0024,lace,6)
        b.poly([(-.0785,-.008,.034),(-.0785,.008,.034),(-.0675,.007,.115),(-.0675,-.007,.115)],[(0,1,2,3)],plain('tab'+side,(.10,.095,.08),.7));o=b.obj();return o
    def cuff(s,side):
        n,k=64,25;m=Mat('denim'+side);uv=m.n('ShaderNodeTexCoord').outputs['UV'];U=m.n('ShaderNodeSeparateXYZ',Vector=uv).outputs;w=m.tex('stucco_h.png',m.scaled(uv,(4,2.4,1)),True);wet=m.ramp(m.math('ADD',U[1],m.math('MULTIPLY',w.outputs[0],.35)),.42,.95);seam=m.ramp(m.math('ABSOLUTE',m.math('SUBTRACT',U[0],.02)),.010,.004)
        c=m.mix(wet,(.035,.041,.058),(.024,.028,.038));c=m.mix(m.math('MULTIPLY',seam,.5),c,(.014,.016,.022));mt=m.end(m.bsdf(Base_Color=c,Roughness=m.math('SUBTRACT',.86,m.math('MULTIPLY',wet,.26)),Normal=m.bump(w.outputs[0],.0030),Coat_Weight=m.math('MULTIPLY',wet,.14),Coat_Roughness=.30))
        b=Build('hem'+side);P=np.zeros((k,n,3));b.grid(P,mt,True,uv=[[(j/n,i/(k-1)) for j in range(n)] for i in range(k)]);o=b.obj();o.modifiers.new('s','SUBSURF').render_levels=1;return o
    # ── where the feet go
    def plan(s,walk,f0,f1):
        """walk(f) gives the clip's frame, the place and the heading. From that: where each foot is put down, and for how long."""
        s.T={};s.falls=[];F=list(range(f0-34,f1+36))
        for side,sg in(('Left',1),('Right',-1)):
            W=[];up=[]
            for f in F:
                q,at,way=walk(f);M=np.array(Matrix.Translation(at)@Matrix.Rotation(way,4,'Z'));b=s.bone(side,q);W.append((M[:3,:3]@b+M[:3,3])[:2]);up.append(b[2])
            W=np.array(W);up=np.array(up);sp=np.linalg.norm(np.gradient(W,axis=0),axis=1);down=(sp<.021)&(up<.150);runs=[];i=0
            while i<len(F):
                if down[i]:
                    j=i
                    while j+1<len(F) and (down[j+1] or (j+2<len(F) and down[j+2])):j+=1
                    if j-i>=5:runs.append((i,j))
                    i=j
                i+=1
            q,at,way=walk(f0);yaw=way-math.pi/2+sg*.10;d=np.array([math.cos(yaw),math.sin(yaw)]);g=at[2];tr=[None]*len(F)
            tau=np.linspace(0,1.12,60);hi=.10*np.cos(tau)+s.BALL*np.sin(tau);put=[]
            for a,b in runs:
                m=(a+b)//2;e=m
                while e<b and up[e+1]<.124:e+=1          # flat until his own heel lifts
                put.append((a,e,W[a+1:e+1].mean(0)-d*.004))
            for k,(a,b,P) in enumerate(put):
                s.falls.append((F[a],side,(P[0]+d[0]*.07,P[1]+d[1]*.07)))
                for i in range(a,b+1):              # heel, then flat
                    t=.27*(1-min(1,(i-a)/2.6))**1.3;tr[i]=(*(P+d*(s.HEEL*(1-math.cos(t)))),g-s.HEEL*math.sin(t),t)
                if k+1<len(put):
                    a2,_,P2=put[k+1];ball=P+d*s.BALL;i=b+1;T=0.
                    while i<a2-6:                   # over the ball: as high as his ankle is, for as long as the leg has not gone on
                        if up[i]>.166 and T>.25:break
                        T=max(T,min(T+.26,float(np.interp(up[i]-.004,hi[:50],tau[:50]))));ank=ball-d*(s.BALL*math.cos(T)-.10*math.sin(T))
                        if (W[i]-ank)@d>.035 and T>.5:break
                        tr[i]=(*(ball-d*s.BALL*math.cos(T)),g+s.BALL*math.sin(T),-T);i+=1
                    ankle=lambda O,t:np.array([*(O[:2]-d*(.10*math.sin(t))),O[2]+.10*math.cos(t)]);clip=lambda i:np.array([*W[i],g+up[i]]);O1=np.array(tr[i-1][:3]);t1=tr[i-1][3];r1=ankle(O1,t1)-clip(i-1);O2=np.array([*(P2+d*s.HEEL*(1-math.cos(.27))),g-s.HEEL*math.sin(.27)]);r2=ankle(O2,.27)-clip(a2);n=a2-i+1
                    for j in range(i,a2):           # through the air: his ankle, my shoe on it
                        v=(j-i+1)/n;t=t1+(.27-t1)*(1-(1-v)**1.6)-.95*math.sin(math.pi*min(1,v*1.25))*(1-v)**1.5;A_=clip(j)+r1*(1-v)**2.5+r2*v**3;O=np.array([*(A_[:2]+d*(.10*math.sin(t))),A_[2]-.10*math.cos(t)]);low=min(O[2]-g+x_*math.sin(t) for x_ in(s.HEEL,.20));O[2]+=max(0,.010*math.sin(math.pi*v)-low);tr[j]=(*O,t)
            ok=[i for i in range(len(F)) if tr[i]];s.T[side]=(np.array([F[i] for i in ok],float),np.array([tr[i] for i in ok]),yaw)
        s.falls.sort()
    def wear(s,f):
        s.f=f
        for side in('Left','Right'):
            fr,tr,yaw=s.T[side];x,y,z,t=[np.interp(f,fr,tr[:,c]) for c in range(4)];M=Matrix.Translation((x,y,z))@Matrix.Rotation(yaw,4,'Z')@Matrix.Rotation(-t,4,'Y');s.shoe[side].matrix_world=M
            # the trouser leg: from the drawing's own leg down over the ankle, stacked and wet at the end
            co=np.empty(len(s.p.o.data.vertices)*3,'f');s.p.o.data.vertices.foreach_get('co',co);A=np.array(s.p.M);c=co.reshape(-1,3)[s.band[side]].mean(0)@A[:3,:3].T+A[:3,3];foot=np.array(M@Vector((-.006,0,.118)));end=np.array(M@Vector((-.020,0,.040)));sh=np.array(M@Vector((-.004,0,.082)))
            n,k=64,25;a=np.linspace(0,2*np.pi,n,endpoint=False);r0=s.rad[side];ex=np.array(M.to_3x3()@Vector((1,0,0)));ex0=np.array([math.cos(yaw),math.sin(yaw),0]);G=[]
            X=co.reshape(-1,3)[s.sew[side]]@A[:3,:3].T+A[:3,3];sh0=c+(c-foot)*.55
            for i in range(k):
                u=i/(k-1);ax=(foot-c)/np.linalg.norm(foot-c)
                if u<.60:p=sh0+(foot-sh0)*(u/.60)
                else:w_=(u-.60)/.40;p=foot+(end-foot)*w_;e=(end-foot)/np.linalg.norm(end-foot);ax=ax*(1-w_*.6)+e*w_*.6;ax/=np.linalg.norm(ax)
                fw=ex0-ax*(ex0@ax);fw/=np.linalg.norm(fw);sd=np.cross(ax,fw);q=X-p;al=q@ax;m_=(np.abs(al)<.026)&(np.hypot(q@fw,q@sd)<.108);F_,S_=q[m_]@fw,q[m_]@sd;th=np.arctan2(S_,F_);rad=np.hypot(F_,S_)
                bell=np.interp(u,[.0,.60,.8,1.],[.052,.058,.067,.072])*(1+.06*np.cos(2*a))+(.010*np.cos(a)*(np.cos(a)>0)*max(0,(u-.6)/.4))
                if len(rad)>12:env=(rad[None]-.10*(np.angle(np.exp(1j*(a[:,None]-th[None])))**2)-.25*(al[m_][None]**2)/.026).max(1);env=np.maximum(env,.045);w1=min(1,(len(rad)-12)/30);env=env*w1+bell*(1-w1)
                else:env=bell
                g=max(0,min(1,(u-.42)/.34));g=g*g*(3-2*g);rr=np.maximum(env*(1-g)+bell*g,0)+.0022;fold=(.0030*np.sin(2*a+u*9+.6)*math.sin(u*7)+.0022*np.sin(3*a-u*14)+.0012*np.sin(7*a+u*23))*g;rr=rr+fold-(.006 if i==0 else 0);lift=np.where(np.cos(a)>0,np.cos(a),0)*.030*max(0,(u-.6)/.4)
                G.append(p+np.outer(np.cos(a)*rr,fw)+np.outer(np.sin(a)*rr,sd)-np.outer(lift,ax))
            me=s.hem[side].data;me.vertices.foreach_set('co',np.concatenate(G).astype('f').ravel());me.update()
    def hide(s,v=True):
        for d in(s.shoe,s.hem):
            for o in d.values():o.hide_render=v
class Splash:
    """Water thrown up where a foot comes down: beads, each on its own arc."""
    def __init__(s,falls,ground,n=300,seed=3):
        r=np.random.default_rng(seed);s.fps=24;s.ev=[];a,b=6,9;th=np.linspace(0,np.pi,a);ph=np.linspace(0,2*np.pi,b,endpoint=False);s.ball=np.stack([np.outer(np.sin(th),np.cos(ph)),np.outer(np.sin(th),np.sin(ph)),np.outer(np.cos(th),np.ones(b))],-1).reshape(-1,3)
        for f,side,(x,y) in falls:
            w=r.uniform(0,6.283,n);up=np.abs(r.normal(0,1,n))*.78+.30;out=r.uniform(.25,1.15,n)*np.where(r.random(n)<.5,1.,.6);p=np.stack([x+np.cos(w)*.115*r.uniform(.8,1.1,n),y+np.sin(w)*.055*r.uniform(.8,1.1,n),np.full(n,ground+.002)],1);v=np.stack([np.cos(w)*out-.25,np.sin(w)*out,up],1);R=.0010+.0044*r.random(n)**2.6;t0=f+1.2+r.uniform(0,2.4,n);s.ev.append((p,v,R,t0))
        s.p,s.v,s.R,s.t0=[np.concatenate(q) for q in zip(*s.ev)];N_=len(s.R);F=[]
        for i in range(a-1):
            for j in range(b):J=(j+1)%b;F.append((i*b+j,i*b+J,(i+1)*b+J,(i+1)*b+j))
        F=np.array(F);nb=len(s.ball);m=Mat('bead');mt=m.end(m.n('ShaderNodeMixShader',_0=m.math('ADD',m.schlick(.04),.10),_1=m.n('ShaderNodeBsdfTransparent',Color=(.82,.86,.90)).outputs[0],_2=m.n('ShaderNodeBsdfGlossy',Color=(1,1,1),Roughness=.03).outputs[0]));me=bpy.data.meshes.new('splash');me.from_pydata(np.zeros((N_*nb,3)).tolist(),[],(F[None]+np.arange(N_)[:,None,None]*nb).reshape(-1,4).tolist());me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));me.materials.append(mt);s.o=bpy.data.objects.new('splash',me);bpy.context.scene.collection.objects.link(s.o);s.g=ground
    def at(s,f):
        t=(f-s.t0)/s.fps;P=s.p+s.v*t[:,None]+np.array([0,0,-4.9])*(t*t)[:,None];alive=(t>0)&(P[:,2]>s.g);V=s.v+np.array([0,0,-9.8])*t[:,None];q=np.linalg.norm(V,axis=1)+1e-6;d=V/q[:,None];R=s.R*alive;B=s.ball[None]*R[:,None,None];al=(s.ball[None]@d[...,None])[...,0]*(R*(np.minimum(q*.55,1.6)))[:,None];X=P[:,None]*1.+B+al[...,None]*d[:,None];X[~alive]=[0,0,-5];s.o.data.vertices.foreach_set('co',X.astype('f').ravel());s.o.data.update()

_eyes={}
def look_with(p,shift,lid):
    """His drawn eyes, moved: the pupils to one side (-1..1, his right to his left), the lids down (0..1). Same white, same ink."""
    from PIL import Image,ImageDraw
    k=(round(shift*8),round(lid*5))
    if k not in _eyes:
        src=Image.open(TEX+'oldman.png').convert('RGB');Z=8;x0,y0,x1,y1=144,78,250,124;q=src.crop((x0,y0,x1,y1)).resize(((x1-x0)*Z,(y1-y0)*Z),Image.LANCZOS);f=Z/12
        for poly,c,skin in(([(165,287),(250,250),(350,238),(440,235),(425,275),(380,320),(300,341),(220,326)],(305,252),(236,186,170)),([(775,245),(860,240),(960,245),(1050,272),(1000,320),(910,343),(840,320),(790,275)],(903,250),(238,188,172))):
            P=[(a*f,b*f) for a,b in poly];mask=Image.new('L',q.size);ImageDraw.Draw(mask).polygon(P,fill=255);e=Image.new('RGB',q.size,(236,237,236));d=ImageDraw.Draw(e);d.polygon([(a,b-14*f) for a,b in P[:4]]+[(P[3][0],P[3][1]+16*f),(P[0][0],P[0][1]+4*f)],fill=(206,208,212));cx,cy=(c[0]+k[0]/8*78)*f,(c[1]+abs(k[0]/8)*7)*f;r=44*f;d.ellipse((cx-r,cy-r,cx+r,cy+r),fill=(16,14,16))
            L=k[1]/5
            if L:
                top=min(b for a,b in P);low=max(b for a,b in P);n=24;xs=np.linspace(P[0][0]-6,max(a for a,b in P)+6,n);u=np.linspace(-1,1,n);up=np.interp(xs,[a for a,b in P[:4]],[b for a,b in P[:4]]);dn=low-(low-top)*.62*u*u;line=up+(dn-up)*L;d.polygon([(a,top-20) for a in xs]+[(a,b) for a,b in zip(xs[::-1],line[::-1])],fill=skin);d.line(list(zip(xs,line)),fill=(30,16,14),width=int(13*f))
            q.paste(e,(0,0),mask)
        full=src.resize((2048,2048),Image.LANCZOS);full.paste(q.resize(((x1-x0)*2,(y1-y0)*2),Image.LANCZOS),(x0*2,y0*2));n=f'om_{k[0]}_{k[1]}.png';full.save(TEX+n);_eyes[k]=bpy.data.images.load(TEX+n)
    for nd in p.mat.t.nodes:
        if nd.type=='TEX_IMAGE' and (nd.image.name.startswith('oldman') or nd.image.name.startswith('om_')):nd.image=_eyes[k]
