# Toko, sculpt -> clean mesh -> bake -> skin. python build.py <repo> <out>
import bpy,bmesh,sys,math,numpy as np
from mathutils import Vector
R,OUT=sys.argv[-2:]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=R+'/art-library/cast3d/toko-v02-clips.glb')
arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]
for o in list(bpy.data.objects):
    if o.type=='MESH': bpy.data.objects.remove(o)
if arm.animation_data: arm.animation_data.action=None
for b in arm.pose.bones: b.matrix_basis.identity()
arm.data.pose_position='REST'; bpy.context.view_layer.update()
J={b.name:np.array(arm.matrix_world@b.head_local) for b in arm.data.bones}
# ---- colours (sRGB 0..1) read off the drawing
def C(h): return np.array([int(h[i:i+2],16)/255 for i in(0,2,4)])
SHIRT,APRON,SKIN,TROU,SHOE,YEL,GREY,INK,CUFF=map(C,('d9cdb9','242427','b67a50','2c2c31','19181b','f0a714','737371','17151a','e3d9c6'))
# ---- noise
rng=np.random.default_rng(7); G=rng.random((32,32,32))
def noise(p):
    i=np.floor(p).astype(int); f=p-i; f=f*f*(3-2*f); o=0
    for a in(0,1):
        for b in(0,1):
            for c in(0,1):
                w=(f[:,0] if a else 1-f[:,0])*(f[:,1] if b else 1-f[:,1])*(f[:,2] if c else 1-f[:,2])
                o=o+w*G[(i[:,0]+a)%32,(i[:,1]+b)%32,(i[:,2]+c)%32]
    return o*2-1
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def ridge(t): # sharp valley, soft hill: how cloth folds
    u=np.abs((t%1)*2-1); return ss(0,1,u)**.7
def bump(x,c,w): return np.exp(-((x-c)/w)**2)
# ---- lofts: every ring the same count, so every face is a quad
def ring(c,rx,ry,n,ax='z',sq=2.0,ryb=None):
    out=[]
    for k in range(n):
        a=2*math.pi*(k+.5)/n; ca,sa=math.cos(a),math.sin(a)
        u=math.copysign(abs(ca)**(2/sq),ca)*rx; r=(ryb if ryb and sa>0 else ry); v=math.copysign(abs(sa)**(2/sq),sa)*r
        out.append((c[0]+u,c[1]+v,c[2]) if ax=='z' else (c[0],c[1]+v,c[2]+u))
    return out
def loft(bm,rings,caps=(0,0)):
    vs=[[bm.verts.new(p) for p in r] for r in rings]; n=len(vs[0])
    for a,b in zip(vs,vs[1:]):
        for k in range(n): bm.faces.new((a[k],a[(k+1)%n],b[(k+1)%n],b[k]))
    for on,r in((caps[0],vs[0]),(caps[1],vs[-1])):
        if on: cap(bm,r)
    return vs
def cap(bm,r):  # a grid, not a fan
    n=len(r); h=n//2
    for k in range(h-1): bm.faces.new((r[k],r[k+1],r[n-2-k],r[n-1-k]))
def obj(name,bm):
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces); me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o); return o
P={}
y0=.03
# 1 shirt: a torso of 24, a patch of three by three open on each side, a sleeve of 12 bridged into it
bm=bmesh.new(); T=[(.93,.156,.1,.094),(1.0,.158,.102,.094),(1.07,.163,.106,.096),(1.14,.17,.11,.1),(1.21,.178,.114,.104),(1.27,.183,.114,.106),(1.322,.183,.106,.104),(1.372,.17,.093,.099),(1.41,.118,.076,.085),(1.434,.074,.06,.066),(1.448,.062,.053,.058)]
V=loft(bm,[ring((0,y0,z),rx,ry,24,sq=2.25,ryb=rb) for z,rx,ry,rb in T])
E=J['LeftForeArm']
for side in(1,-1):
    ks=[22,23,0,1] if side==1 else [10,11,12,13]  # columns round the side
    lv=[4,5,6,7]
    quads=[f for f in bm.faces if all(any(v is V[l][k] for l in lv for k in ks) for v in f.verts)]
    loopv=[V[lv[0]][k] for k in ks]+[V[l][ks[-1]] for l in lv[1:-1]]+[V[lv[-1]][k] for k in ks[::-1]]+[V[l][ks[0]] for l in lv[1:-1][::-1]]
    bmesh.ops.delete(bm,geom=quads,context='FACES_ONLY')
    prev=loopv; n=12
    # start angle matched to the patch: walk the loop order round the arm
    ang=[math.atan2(v.co.z-1.33,v.co.y-y0) for v in loopv]
    for x,rz,ry in((.214,.07,.07),(.242,.065,.063),(.28,.06,.057),(.33,.057,.054),(.37,.056,.052),(.395,.055,.052),(.42,.055,.052),(.452,.056,.053)):
        t=(x-.214)/.236; cz=1.352+.022*min(1,max(0,t*2)); cy=y0+.02*min(1,max(0,t))
        cur=[bm.verts.new((side*x,cy+math.cos(a)*ry,cz+math.sin(a)*rz)) for a in np.linspace(ang[0],ang[0]+(2*math.pi if (ang[1]-ang[0]+math.pi)%(2*math.pi)-math.pi>0 else -2*math.pi),13)[:-1]]
        for k in range(12): bm.faces.new((prev[k],prev[(k+1)%12],cur[(k+1)%12],cur[k]))
        prev=cur
for v in bm.verts:  # the neck is open: two buttons undone
    if v.co.y<y0-.01 and v.co.z>1.4: v.co.z-=.05*math.exp(-(v.co.x/.03)**2)*(v.co.z-1.4)/.048
P['shirt']=obj('shirt',bm)
# 2 rolled cuffs, collar
bm=bmesh.new()
for s in(1,-1): loft(bm,[ring((s*x,.05,1.374),rz,ry,16,'x') for x,rz,ry in((.425,.054,.051),(.424,.0625,.0595),(.45,.065,.062),(.48,.064,.061),(.484,.052,.049),(.46,.046,.043))])
P['cuffs']=obj('cuffs',bm)
bm=bmesh.new(); r=[]
for z,k,op in((1.44,1.02,.0),(1.468,.98,.0),(1.474,1.06,.0),(1.45,1.24,.012),(1.425,1.36,.02)):
    q=[]
    for a in np.linspace(-math.pi/2+.5,1.5*math.pi-.5,19): q.append((math.cos(a)*.064*k,y0-.002+math.sin(a)*.058*k-(op if math.sin(a)<-.5 else 0),z-.012-.034*max(0,-math.sin(a))**2))
    r.append([bm.verts.new(p) for p in q])
for a,b in zip(r,r[1:]):
    for k in range(18): bm.faces.new((a[k],a[k+1],b[k+1],b[k]))
P['collar']=obj('collar',bm)
# 3 skin: neck, and a forearm that runs on into the hand and its fingers
bm=bmesh.new(); loft(bm,[ring((0,y0+.004-(z-1.4)*.12,z),r,r*1.04,16) for z,r in((1.4,.075),(1.43,.056),(1.455,.05),(1.48,.048),(1.505,.048),(1.54,.05))])
for s in(1,-1):
    def sec(x,hy,hz,cy=.045,cz=1.368):  # ten round: five over, five under; flat enough to carry four fingers
        t=[-1,-.5,0,.5,1]; e=[.55,.93,1,.93,.55]
        return [bm.verts.new((s*x,cy+hy*u,cz+hz*w)) for u,w in zip(t,e)]+[bm.verts.new((s*x,cy+hy*u,cz-hz*w)) for u,w in zip(t[::-1],e)]
    prev=None
    for x,hy,hz in((.43,.041,.043),(.47,.0415,.043),(.51,.039,.038),(.555,.033,.031),(.59,.028,.025),(.612,.029,.023),(.632,.037,.02),(.66,.043,.0185),(.69,.044,.017)):
        cur=sec(x,hy,hz)
        if prev:
            for k in range(10):
                f=bm.faces.new((prev[k],prev[(k+1)%10],cur[(k+1)%10],cur[k]))
                if x==.66 and k==9: thumb=f
        prev=cur
    for i,L in enumerate((.066,.078,.074,.056)):  # finger from each of the four ends
        f=bm.faces.new((prev[i],prev[i+1],prev[8-i],prev[9-i])); cy=.045+.044*(-.75+.5*i)
        for j,(d,w) in enumerate(((.012,.84),(.02,.86),(.006,1.03),(.02,.84),(L-.058,.72))):
            g=bmesh.ops.inset_region(bm,faces=[f],thickness=0)  if 0 else bmesh.ops.extrude_discrete_faces(bm,faces=[f]); f=g['faces'][0]
            c=f.calc_center_median()
            for v in f.verts:
                v.co=Vector((v.co.x+s*d,cy+(i-1.5)*.0012*j+(v.co.y-c.y)*w,c.z-.0014*j+(v.co.z-c.z)*(w if j else .95)))
    f=thumb
    for d,w in(((.012,-.018,-.004),1.0),((.02,-.017,-.004),.8),((.022,-.01,-.003),.85),((.016,-.005,-.002),.7)):
        f=bmesh.ops.extrude_discrete_faces(bm,faces=[f])['faces'][0]; c=f.calc_center_median()
        for v in f.verts: v.co=Vector((c.x+s*d[0]+(v.co.x-c.x)*w*(.8 if d[0]==.012 else 1),c.y+d[1]+(v.co.y-c.y)*w,c.z+d[2]+(v.co.z-c.z)*w))
P['skin']=obj('skin',bm)
# 4 apron: a skirt all the way round, a bib in front, straps
bm=bmesh.new(); A=[(1.035,.169,.119,.103),(1.02,.172,.124,.109),(.98,.175,.126,.115),(.9,.182,.131,.125),(.82,.189,.134,.131),(.74,.196,.137,.136),(.66,.203,.14,.141),(.58,.209,.144,.145),(.5,.215,.147,.149),(.485,.216,.148,.15),(.483,.207,.14,.142),(.53,.203,.136,.138)]
loft(bm,[ring((0,y0,z),rx,ry,32,sq=2.3,ryb=rb) for z,rx,ry,rb in A]); P['apron']=obj('apron',bm)
bm=bmesh.new(); cols=np.linspace(-1,1,11); rows=[(1.02,.152),(1.06,.152),(1.1,.151),(1.15,.148),(1.2,.143),(1.25,.136),(1.285,.13),(1.315,.125),(1.32,.124)]
def shirt_y(x,z):
    q=[t for t in T]; i=max(k for k in range(len(q)-1) if q[k][0]<=z); t=(z-q[i][0])/(q[i+1][0]-q[i][0]); rx=q[i][1]*(1-t)+q[i+1][1]*t; ry=q[i][2]*(1-t)+q[i+1][2]*t
    return y0-ry*max(0,1-min(.985,abs(x)/rx)**2.25)**(1/2.25)
F=[[bm.verts.new((u*w,shirt_y(u*w,z)-.0125+(.004 if abs(u)==1 else 0),z)) for u in cols] for z,w in rows]; Bk=[[bm.verts.new((v.co.x*.985,v.co.y+.011,v.co.z)) for v in r] for r in F]
for a in range(len(rows)-1):
    for k in range(10): bm.faces.new((F[a][k],F[a][k+1],F[a+1][k+1],F[a+1][k])); bm.faces.new((Bk[a][k+1],Bk[a][k],Bk[a+1][k],Bk[a+1][k+1]))
    for k in(0,10): bm.faces.new((F[a][k],F[a+1][k],Bk[a+1][k],Bk[a][k]))
for a in(0,len(rows)-1):
    for k in range(10): bm.faces.new((F[a][k],F[a][k+1],Bk[a][k+1],Bk[a][k]))
# straps over the shoulder and round the neck; the tie and its bow
def strap(pts,w,th,up=None):
    pts=[Vector(p) for p in pts]; prev=None
    for i,p in enumerate(pts):
        d=(pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)]).normalized(); out=Vector(up[i] if up else (p.x,p.y-y0,0)).normalized(); out=(out-d*out.dot(d)).normalized(); sd=d.cross(out)
        cur=[bm.verts.new(p+sd*w*a+out*th*b) for a,b in((-1,-1),(-1,1),(0,1.25),(1,1),(1,-1),(0,-1))]
        if prev:
            for k in range(6): bm.faces.new((prev[k],prev[(k+1)%6],cur[(k+1)%6],cur[k]))
        else: bm.faces.new(cur[:3]+[cur[5]]);bm.faces.new(cur[2:6])
        prev=cur
    bm.faces.new(prev[:3]+[prev[5]]);bm.faces.new(prev[2:6])
for s in(1,-1): strap([(s*.112,shirt_y(.112,1.305)-.014,1.305),(s*.108,shirt_y(.108,1.35)-.011,1.35),(s*.1,-.034,1.408),(s*.095,.008,1.43),(s*.08,.05,1.432),(s*.045,.068,1.43)],.0125,.0034,[(0,-1,.2),(0,-1,.35),(s*.1,-.7,1),(s*.3,0,1),(s*.5,.5,1),(s*.4,1,.7)])
ang=np.linspace(0,2*math.pi,33)
tie=[(math.cos(a)*.178,y0+math.sin(a)*(.129 if math.sin(a)<0 else .115),1.03) for a in ang]
strap(tie,.011,.004)
bx=.098; by=shirt_y(.098,1.03)-.032
for pts in ([(0,0,0),(.03,-.012,.02),(.062,-.01,.018),(.07,-.004,.0),(.05,-.004,-.012),(0,0,0)],[(0,0,0),(-.026,-.012,.018),(-.05,-.012,.012),(-.052,-.006,-.004),(-.03,-.004,-.012),(0,0,0)],[(0,-.002,0),(.02,-.008,-.04),(.03,-.004,-.09),(.036,-.006,-.135)],[(0,-.002,0),(-.006,-.008,-.045),(-.014,-.004,-.095),(-.012,-.006,-.12)]):
    strap([(bx+a,by+b,1.03+c) for a,b,c in pts],.009,.0022,[(0,-1,.05)]*len(pts))
P['bib']=obj('bib',bm)
# 5 trousers with a turn-up, shoes
bm=bmesh.new()
hip=[[bm.verts.new(p) for p in ring((0,y0,z),rx,ry,20,ryb=rb)] for z,rx,ry,rb in((1.0,.138,.094,.09),(.93,.145,.1,.105),(.87,.15,.1,.11))]
for a,b in zip(hip,hip[1:]):
    for k in range(20): bm.faces.new((a[k],a[(k+1)%20],b[(k+1)%20],b[k]))
cr=[bm.verts.new((0,y,.835)) for y in(-.045,-.0,.045,.09)]  # the crotch, front to back
h=hip[-1]  # ring starts at +x, goes to +y(back), -x, -y(front)
L=[h[k] for k in(15,16,17,18,19,0,1,2,3,4)]+cr[::-1]; Rr=[h[k] for k in(5,6,7,8,9,10,11,12,13,14)]+cr
bm.faces.new((h[4],h[5],cr[3])) ; bm.faces.new((h[14],h[15],cr[0]))
for s,lp in((1,L),(-1,Rr)):
    n=14; c0=sum((v.co for v in lp),Vector())/n; a0=math.atan2(lp[0].co.y-c0.y,lp[0].co.x-c0.x); a1=math.atan2(lp[1].co.y-c0.y,lp[1].co.x-c0.x); d=1 if (a1-a0+math.pi)%(2*math.pi)-math.pi>0 else -1; prev=lp
    for z,r,x,y in((.78,.083,.092,.03),(.7,.078,.102,.026),(.62,.073,.112,.022),(.55,.069,.12,.02),(.505,.067,.124,.018),(.468,.066,.129,.018),(.43,.066,.131,.022),(.37,.065,.134,.028),(.29,.062,.137,.034),(.21,.06,.139,.038),(.158,.06,.14,.04),(.15,.067,.14,.04),(.12,.0685,.141,.039),(.1,.068,.141,.038),(.098,.058,.141,.038),(.125,.055,.141,.038)):
        cur=[bm.verts.new((s*x+math.cos(a0+d*2*math.pi*k/n)*r,y+math.sin(a0+d*2*math.pi*k/n)*r*1.04,z)) for k in range(n)]
        for k in range(n): bm.faces.new((prev[k],prev[(k+1)%n],cur[(k+1)%n],cur[k]))
        prev=cur
P['trousers']=obj('trousers',bm)
bm=bmesh.new()
for s in(1,-1):
    f=J['LeftFoot' if s==1 else 'RightFoot']; t=J['LeftToeBase' if s==1 else 'RightToeBase']; d=(t-f)*[1,1,0]; d/=np.linalg.norm(d); sd=np.array([-d[1],d[0],0])
    def shoe(u,w,top,bot=0): # a slice across the shoe, u along it from the ankle
        c=np.array([f[0],f[1],0])+d*u; return [tuple(c+sd*w*a+np.array([0,0,bot+(top-bot)*b])) for a,b in((-1,.0),(-1.04,.2),(-.96,.5),(-.62,.88),(0,1),(.62,.88),(.96,.5),(1.04,.2),(1,.0),(0,.0))]
    loft(bm,[shoe(u,w,h) for u,w,h in((-.068,.018,.05),(-.062,.032,.075),(-.045,.04,.1),(-.01,.043,.118),(.03,.044,.112),(.06,.046,.09),(.095,.05,.073),(.13,.0525,.064),(.165,.05,.058),(.19,.04,.05),(.203,.02,.036))],(1,1))
P['shoes']=obj('shoes',bm)
# 6 mask and hair
HC=np.array([0,.022,1.553]); HR=np.array([.09,.104,.121])
def head(d,k=1):
    d=np.asarray(d,float); d=d/np.linalg.norm(d); p=d*HR*k; t=p[2]/HR[2]; w=1-.2*ss(.0,-1,t); return HC+np.array([p[0]*w,p[1]*w-(.012*ss(0,-1,t) if p[1]<0 else 0),p[2]])
bm=bmesh.new(); bmesh.ops.create_cube(bm,size=2); bmesh.ops.subdivide_edges(bm,edges=bm.edges,cuts=3,use_grid_fill=True)
for v in bm.verts: v.co=head(v.co)
for sd in(1,-1):  # an ear: an oval dish, turned a little forward
    c=np.array([sd*.092,.03,1.545]); rr=[]
    for k,o in((.55,-.01),(.8,.004),(1,.013),(.86,.02),(.55,.014),(.2,.01)):
        rr.append([bm.verts.new(c+np.array([sd*(o+.004*math.cos(a)),math.cos(a)*.017*k+.35*o,math.sin(a)*.031*k*(1 if math.sin(a)>0 else .92)])) for a in np.linspace(0,2*math.pi,11)[:-1]])
    for a,b in zip(rr,rr[1:]):
        for k in range(10): bm.faces.new((a[k],a[(k+1)%10],b[(k+1)%10],b[k]))
    cap(bm,rr[-1])
P['face']=obj('face',bm)
MR=(.0905,.117); MC=np.array([0,0,1.541])  # half its width and height, off the drawing
def mpt(e,a,off=0):
    x=math.sin(e)*math.cos(a)*(MR[0]+off); z=math.sin(e)*math.sin(a)*(MR[1]+off); w=1-.13*ss(.02,-1,z/MR[1]); return MC+np.array([x*w,-.088-off+.088*(1-math.cos(e))*1.05,z])
bm=bmesh.new(); rr=[]
for e,o in((.16,.006),(.4,.006),(.65,.006),(.9,.006),(1.15,.006),(1.36,.006),(1.52,.006),(1.56,.003),(1.5,.0),(1.2,-.001)): rr.append([bm.verts.new(mpt(e,2*math.pi*(k+.5)/28,o)) for k in range(28)])
for a,b in zip(rr,rr[1:]):
    for k in range(28): bm.faces.new((a[k],a[(k+1)%28],b[(k+1)%28],b[k]))
cap(bm,rr[0]); P['mask']=obj('mask',bm)
bm=bmesh.new(); rows=[]
for th in np.linspace(.07,1.0,7):
    q=[]
    for a in np.linspace(0,2*math.pi,25)[:-1]:
        sn=math.sin(a); lim=math.radians(50+22*ss(-.75,-.35,sn)+40*ss(.05,.55,sn)); e=th*lim; d=np.array([math.sin(e)*math.cos(a),math.sin(e)*sn,math.cos(e)]); q.append(bm.verts.new(head(d,1.075-.02*math.sin(e)-(.055 if th==1 else 0))))
    rows.append(q)
for a,b in zip(rows,rows[1:]):
    for k in range(24): bm.faces.new((a[k],a[(k+1)%24],b[(k+1)%24],b[k]))
cap(bm,rows[0])
def lock(x,y,L,w,out,up,sw,b0=1.02):  # rooted at a place on the crown, thrown up and over to his left
    e=math.hypot(x,y); a=math.atan2(y,x); d=np.array([math.sin(e)*math.cos(a),math.sin(e)*math.sin(a),math.cos(e)]); b=head(d,b0); nrm=d/HR; nrm/=np.linalg.norm(nrm); g=nrm*out+np.array([0,0,up]); g/=np.linalg.norm(g); sd=np.cross(g,[0,1.,0]); sd/=np.linalg.norm(sd)+1e-6; fr=np.cross(g,sd); pr=None
    for t,k in((0,1),(.3,1.08),(.6,.8),(.85,.42),(1,.08)):
        c=b+g*L*t+np.array([sw,.25,-.25*(1-up)])*L*t*t; cur=[bm.verts.new(c+sd*w*k*u+fr*w*.55*k*v) for u,v in((-1,0),(-.3,-1),(.6,-.8),(1,0),(.3,1),(-.6,.8))]
        if pr:
            for j in range(6): bm.faces.new((pr[j],pr[(j+1)%6],cur[(j+1)%6],cur[j]))
        pr=cur
    cap(bm,pr)
for y,n,L in((-.72,7,.046),(-.45,7,.055),(-.12,7,.052),(.25,7,.044),(.6,6,.036)):
    for k in range(n): x=(k+.5+rng.uniform(-.2,.2))/n*2-1; lock(x*.72,y+.2*x*x+rng.uniform(-.06,.06),L*rng.uniform(.8,1.25)*(1-.3*abs(x)),.021,.9,.8,.45+.3*x+rng.uniform(-.2,.2))
for e,n in((1.0,8),(1.3,8),(1.58,7)):
    for k in range(n): a=math.pi*(.14+.72*(k+.5+rng.uniform(-.3,.3))/n); q=e+rng.uniform(-.13,.13); lock(q*math.cos(a),q*math.sin(a),.038*rng.uniform(.8,1.2),.021,.42,-1,.0,1.0)
P['hair']=obj('hair',bm)
# ---- the sculpt: what cloth, felt and skin do, on millions of points; paint goes with it
im=bpy.data.images.load(R+'/art-library/references/cutouts/toko-mask-v01.jpg'); W,H=im.size; px=np.empty(W*H*4,np.float32); im.pixels.foreach_get(px); px=px.reshape(H,W,4)[::-1,:,:3]
def samp(u,v):
    x=np.clip(u*W-.5,0,W-1.01); y=np.clip(v*H-.5,0,H-1.01); i=x.astype(int); j=y.astype(int); fx=(x-i)[:,None]; fy=(y-j)[:,None]
    return (px[j,i]*(1-fx)+px[j,i+1]*fx)*(1-fy)+(px[j+1,i]*(1-fx)+px[j+1,i+1]*fx)*fy
def cloth(p,k=1):
    q=p+np.stack([noise(p*9),noise(p*9+7),noise(p*9+13)],1)*.022; return q
def fshirt(p,n):
    q=cloth(p); ax=np.abs(p[:,0]); a=ss(.17,.23,ax); d=np.zeros(len(p))
    z=p[:,2]; tuck=ss(1.2,1.04,z)*(1-a); th=np.arctan2(p[:,1]-y0,p[:,0])
    d-=.0075*tuck*(1-ridge(th*3.2+q[:,2]*5+noise(p*6)*.7))
    pit=np.exp(-((ax-.185)**2/.004+(z-1.29)**2/.005)); d-=.008*pit*(1-ridge((q[:,2]*.75+np.abs(q[:,0])*.75)*32))
    v=np.arctan2(z-1.372,p[:,1]-.045); s1=np.sign(p[:,0])
    for x0,tilt,wd,vc,dp in((.215,.55,.0075,-1.3,.8),(.25,-.5,.0085,-.4,.6),(.285,.7,.0085,2.6,.55),(.325,-.35,.009,.9,.5),(.352,.55,.0075,-1.9,.8),(.374,-.2,.0065,-1.2,1.1),(.388,.35,.006,-1.7,1.2),(.402,-.3,.0065,-2.2,.95),(.34,-.6,.009,2.4,.5)):
        dv=(v-vc+math.pi)%(2*math.pi)-math.pi; x=x0+.012*(noise(p*15+x0*40)); l=x+tilt*.03*np.sin(dv); fall=np.exp(-(dv/1.05)**2)
        t=(ax-l)/wd; d-=.0072*dp*a*fall*np.exp(-t*t); d+=.0034*dp*a*fall*np.exp(-((t-1.9)/1.1)**2)
    d+=.004*a*noise(p*np.array([10,22,22]))
    d+=.0035*noise(p*14); col=np.tile(SHIRT,(len(p),1)); fr=(p[:,1]<y0)&(np.abs(p[:,0])<.011)&(z>1.3)&(z<1.4); d+=.0022*fr; seam=bump(ax,.178,.0016)*(z>1.2)
    return d-.0014*seam,col,seam*.8+fr*(np.abs(np.abs(p[:,0])-.0105)<.0013)*.8
def fapron(p,n):
    th=np.arctan2(p[:,1]-y0,p[:,0]); q=cloth(p); z=p[:,2]; g=ss(1.0,.55,z)
    d=-.013*(.25+g)*(1-ridge(th*1.75+noise(np.stack([th*1.2,z*2,z*0+3],1))*.6))*ss(1.02,.94,z); d-=.0035*ss(.93,1.01,z)*(1-ridge(th*3.1+noise(p*7)*.9))
    d*=ss(.487,.55,z)*(((p[:,0]*n[:,0]+(p[:,1]-y0)*n[:,1])>0)|(z>.6)); d+=.002*noise(p*12); hem=bump(z,.505,.0014); pk=0*z+9 if 1 else np.maximum(np.abs(np.abs(p[:,0])-.1)/.062,np.abs(z-.83)/.07); edge=(np.abs(pk-1)<.022)&(p[:,1]<y0)
    d+=.0016*((pk<1)&(p[:,1]<y0)); return d-.0012*hem,np.tile(APRON,(len(p),1)),(hem*.7+edge*.8)
def fbib(p,n):
    z=p[:,2]; d=-.005*(1-ridge(p[:,0]*8+z*5+noise(p*7)*.8))*ss(1.2,1.05,z)*(p[:,1]<-.05)+.0012*noise(p*16); return d,np.tile(APRON,(len(p),1))*1.12,bump(z,1.305,.0012)*.7*(p[:,1]<-.05)
def ftr(p,n):
    q=cloth(p); z=p[:,2]; k=bump(z,.47,.06)+bump(z,.18,.045)+.12; d=-.0075*k*(1-ridge(q[:,2]*15+noise(p*9)*.7+np.sign(p[:,0])*p[:,0]*6+(p[:,1]-.03)*8))+.003*noise(p*12); return d*(z>.152),np.tile(TROU,(len(p),1)),bump(z,.157,.002)*.8+bump(z,.103,.0012)*.5
def fcuff(p,n): d=-.0028*(1-ridge(np.arctan2(p[:,2]-1.374,p[:,1]-.05)*.8+np.abs(p[:,0])*14+noise(p*16)*.8))+.0015*noise(p*20); return d,np.tile(CUFF,(len(p),1)),bump(np.abs(p[:,0]),.476,.0012)*.6
def fcol(p,n): return .0012*noise(p*18),np.tile(CUFF,(len(p),1)),np.zeros(len(p))
def fskin(p,n):
    ax=np.abs(p[:,0]); d=np.zeros(len(p)); kn=bump(ax,.693,.007)*(n[:,2]>.3); d+=.0025*kn; ten=(ax>.63)&(ax<.7)&(n[:,2]>.4); d-=.0016*ten*(1-ridge((p[:,1]-.045)/.022+.5)); d+=.0025*bump(ax,.5,.04)*np.sign(p[:,1]-.045)+.0006*noise(p*30)
    for x in(.722,.728,.75): d-=.0006*bump(ax,x,.0012)*(n[:,2]>0)
    z=p[:,2]; d-=.004*(ax<.03)*(p[:,1]<0)*bump(ax,.0,.008)*(z>1.37)
    c=np.tile(SKIN,(len(p),1)); c=c*(1-.1*kn[:,None]*np.array([0,1,1])); return d,c,np.zeros(len(p))
def fshoe(p,n):
    z=p[:,2]; w=bump(z,.0155,.0018); d=.003*(z<.0155)-.0018*w; toe=0; ink=w; c=np.tile(SHOE,(len(p),1))
    for nm,s in(('Left',1),('Right',-1)):
        f=J[nm+'Foot'];t=J[nm+'ToeBase']; e=(t-f)*[1,1,0]; e/=np.linalg.norm(e); m=p[:,0]*s>0; u=(p-f)@e; v=(p-f)@np.array([-e[1],e[0],0]); cp=bump(u,.128-6*v*v,.0018)*m*(z>.02); d-=.0022*cp; ink=ink+cp*.9
        l=(np.abs(u-.072)<.0105)*m*(z>.034); d+=.0026*l; ink=ink+m*(z>.034)*(np.abs(np.abs(u-.072)-.0108)<.0011)*.9; hl=(u<-.012)*(z<.028)*m; d+=.0015*hl; c=np.where((m&(cp<.2)&(u>.09)&(z>.05))[:,None],c*1.35,c)
    return d,c,ink
def fmask(p,n):
    u=.5+(p[:,0]/MR[0])*.375; v=1-((p[:,2]-MC[2])/MR[1]*.5+.5); v=.145+v*.815  # the felt face, laid on as cut pieces
    f=((p[:,0]/MR[0])**2+((p[:,2]-MC[2])/MR[1])**2<.84)&(p[:,1]<-.03)&(n[:,1]<.1)&(p[:,2]<MC[2]+MR[1]*.8); q=samp(u,v); mx=q.max(1); mn=q.min(1); sat=(mx-mn)/(mx+1e-4)
    piece=f*np.clip((.62-sat)/.14,0,1); c=np.where(piece[:,None]>.5,q,YEL*(1+.05*noise(p*70)[:,None])); d=.0032*ss(.15,.85,piece)+.0005*noise(p*90); edge=bump(piece,.5,.22)*f; return d,c,np.clip(edge*.8,0,1)
def fface(p,n):
    d=.0008*noise(p*22); z=p[:,2]; ax=np.abs(p[:,0]); e=(ax>.099); dish=e*np.exp(-(((p[:,1]-.036)/.009)**2+((z-1.546)/.019)**2)); d-=.004*dish; jaw=.004*bump(z,1.475,.02)*(p[:,1]>-.02); d+=jaw
    return d,np.tile(SKIN,(len(p),1))*(1-.28*dish[:,None]),np.zeros(len(p))
def fhair(p,n):
    a=np.arctan2(p[:,1]-HC[1],p[:,0]); st=ridge(a*6+p[:,2]*20+noise(p*np.array([45,45,14]))*1.2); sh=ss(1.56,1.64,p[:,2]); return -.0013*(1-st),GREY*(.62+.3*sh+.22*st)[:,None],(st<.04)*.45
fs=dict(shirt=fshirt,cuffs=fcuff,collar=fcol,skin=fskin,apron=fapron,bib=fbib,trousers=ftr,shoes=fshoe,mask=fmask,face=fface,hair=fhair)
lev=dict(shirt=6,cuffs=5,collar=5,skin=5,apron=6,bib=5,trousers=5,shoes=5,mask=6,face=5,hair=4)
def sel(*o):
    bpy.ops.object.select_all(action='DESELECT'); [x.select_set(True) for x in o]; bpy.context.view_layer.objects.active=o[-1]
def sub(o,k):
    m=o.modifiers.new('s','SUBSURF'); m.levels=m.render_levels=k; sel(o); bpy.ops.object.modifier_apply(modifier='s')
def arr(o):
    n=len(o.data.vertices); p=np.empty(n*3); o.data.vertices.foreach_get('co',p); q=np.empty(n*3); o.data.vertices.foreach_get('normal',q); return p.reshape(-1,3),q.reshape(-1,3)
lows=[];highs=[];tot=0
for k,o in P.items():
    if k=='collar':
        m=o.modifiers.new('t','SOLIDIFY'); m.thickness=.004; m.offset=0; sel(o); bpy.ops.object.modifier_apply(modifier='t')
    h=o.copy(); h.data=o.data.copy(); bpy.context.collection.objects.link(h); h.name='hi_'+k; sub(h,lev[k])
    p,n=arr(h); d,c,ink=fs[k](p,n); h.data.vertices.foreach_set('co',(p+n*d[:,None]).ravel()); c=np.clip(c*(1-np.clip(ink,0,1)[:,None])+INK*np.clip(ink,0,1)[:,None],0,1)
    at=h.data.color_attributes.new('Col','FLOAT_COLOR','POINT'); lin=np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4); at.data.foreach_set('color',np.c_[lin,np.ones(len(p))].ravel().astype(np.float32)); tot+=len(h.data.polygons)
    # the clean mesh: one step of the same loops, moved to where the sculpt went
    if k not in('hair','bib','cuffs','collar'): sub(o,1)
    elif k!='hair':
        b=o.copy(); b.data=o.data.copy(); bpy.context.collection.objects.link(b); sub(b,3); m=o.modifiers.new('w','SHRINKWRAP'); m.target=b; sel(o); bpy.ops.object.modifier_apply(modifier='w'); bpy.data.objects.remove(b)
    p,n=arr(o); d,_,_=fs[k](p,n); o.data.vertices.foreach_set('co',(p+n*(d*(.0 if k in('mask','shoes') else .8))[:,None]).ravel()); o.data.update(); h.data.update(); lows.append(o); highs.append(h)
print('SCULPT faces',tot)
bpy.ops.wm.save_as_mainfile(filepath=OUT+'/stage1.blend')
print('LOW tris',sum(len(f.vertices)-2 for o in lows for f in o.data.polygons),{o.name:sum(len(f.vertices)-2 for f in o.data.polygons) for o in lows})
