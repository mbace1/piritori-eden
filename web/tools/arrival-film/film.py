# python film.py <shot> <wide|tall> <scale> <samples> <from:to:step> [outdir]   - renders light (EXR) and writes what the finish needs
import sys,time,os,json,math;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy;bpy.ops.wm.read_factory_settings(use_empty=True)
from kit import *;import town,tram,folk
shot,shape,scale,spp,rng=sys.argv[1],sys.argv[2],float(sys.argv[3]),int(sys.argv[4]),sys.argv[5];out=HERE+'/'+(sys.argv[6] if len(sys.argv)>6 else 'fr')+f'/{shot}-{shape}/';os.makedirs(out,exist_ok=True)
f0,f1,st=(list(map(int,rng.split(':')))+[1])[:3];TALL=shape=='tall';FPS=24;sc=bpy.context.scene;sc.render.fps=FPS
LEN=dict(window=104,comes=108,steps=140,sign=96,watched=156)[shot]
ease=lambda t:max(0,min(1,t))**2*(3-2*max(0,min(1,t)))
def wob(f,k,a):  # a hand holds the camera
    return a*(math.sin(f*.043*1.7+k)+.6*math.sin(f*.071*1.7+k*2.3)+.3*math.sin(f*.137*1.7+k*4.1))/1.9
T=town.Town();T.build();tr=tram.Tram()
driver=folk.Person('rider1');driver.pose(5,(1.38,-.28,.36),-math.pi/2)
lad=folk.Person('rider2');lad.pose(0,(10.4,.55,.36),2.2)
def clone(p,at,way,name):
    q=bpy.data.objects.new(name,p.o.data.copy());q.matrix_world=Matrix.Translation(at)@Matrix.Rotation(way,4,'Z');sc.collection.objects.link(q);m=q.modifiers.new('s','SUBSURF');m.levels=m.render_levels=1;return q
extra=[clone(driver,(5.1,-.45,.36),.6,'r3'),clone(lad,(9.9,-.3,.36),-2.0,'r4'),clone(driver,(11.3,.4,.36),3.0,'r5')]
for o in [driver.o,lad.o]+extra:
    m=o.matrix_world.copy();o.parent=tr.root;o.matrix_parent_inverse=Matrix.Identity(4);o.matrix_basis=m
A=folk.Person('aatami');B=folk.bag();HR=folk.Hair(A);folk.gloves(A)
O=folk.Person('oldman');H=folk.furhat()
HAT=None
def dress(p,way):       # the hat was put on once, upright, and has kept its place on the skull since
    global HAT
    rig=lambda:Matrix.LocRotScale(p.bone('Head').translation,p.bone('Head').to_quaternion(),None)
    if HAT is None:
        f,at=p.f,p.M.copy();p.f,p.M=150.,Matrix.Identity(4);HAT=rig().inverted()@Matrix.Translation((.006,-.036,1.683));p.f,p.M=f,at
    H.matrix_world=rig()@HAT
def carry(p,f,side='RightHand'):
    h=p.bone(side).translation;v=Vector((0,0,0));sw=math.sin(f/FPS*2*math.pi*.92+.6)*.10;d=(p.M.to_3x3()@Vector((0,-1,0)));B.matrix_world=Matrix.Translation((h.x,h.y,h.z-.075))@Matrix.Rotation(math.atan2(d.y,d.x),4,'Z')@Matrix.Rotation(sw,4,'Y')@Matrix.Translation((.0,0,-.315))
cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam'));sc.collection.objects.link(cam);sc.camera=cam;cd=cam.data;cd.sensor_fit='VERTICAL' if TALL else 'HORIZONTAL';cd.sensor_width=36;cd.sensor_height=36 if TALL else 20.25;cd.dof.use_dof=True;cd.dof.aperture_blades=7;cd.clip_end=400
def look(at,to,lens,focus,fst,roll=0):
    q=(Vector(to)-Vector(at)).to_track_quat('-Z','Y').to_matrix().to_4x4()@Matrix.Rotation(roll,4,'Z');return Matrix.Translation(at)@q,lens,focus,fst
def hide(o,v=True):o.hide_render=v
neon_on=1.
def flicker(f):   # a transformer that is giving up: long on, a stutter, out, back
    t=f/FPS;p=1.
    for a,b,v in((.30,.36,.25),(.42,.46,.1),(.95,1.02,.35),(1.55,1.60,.12),(1.64,1.68,.6),(1.72,2.10,.02),(2.10,2.14,.75),(2.17,2.24,.05),(2.29,2.33,.9),(2.36,2.40,.2),(3.35,3.39,.4)):
        if a<=t<b:p=v
    return p*(.94+.06*math.sin(f*2.9))
if shot=='window':
    for o in tr.parts:
        if o.type=='LIGHT':o.data.energy*=.0022 if o.data.type=='AREA' else .05
    import drops;pane=drops.setup(Mat,Build,plain,tr.root);tr.ceil.inputs[1].default_value=.30
TRAMX={'window':lambda f:27-5.2*f/FPS,'comes':lambda f:37-9.4*(f/FPS)+.5*1.0*(f/FPS)**2,'steps':lambda f:9.0-.5*.95*max(0,(f/FPS-.35))**2,'sign':lambda f:-60,'watched':lambda f:-90}[shot]
def pose(f):
    c=_pose(f);HR.wear();return c
def _pose(f):
    """Everything as it is at (perhaps fractional) frame f. Returns the camera."""
    t=f/FPS;tx=TRAMX(f)
    if shot=='window':
        A.pose(40+f*.05,(tx+7.64,.70,.36),math.pi+.30);c=(tx+7.98,-.86+.05*t,1.93);to=(tx+7.80,1.2,1.93)
        if TALL:c=(tx+7.80,-.90+.05*t,1.94);to=(tx+7.62,1.2,1.90)
        return look((c[0],c[1],c[2]+wob(f,1,.004)),(to[0],to[1],to[2]+wob(f*2.2,3,.006)),(56 if not TALL else 54),2.0,2.8)
    if shot=='comes':
        A.pose(0,(70,0,0));k=ease(t/4.7)
        c=(-.6-.35*k,2.75 if not TALL else 2.55,.62+.12*k);to=(16,.45,2.35) if not TALL else (16,.6,3.3)
        return look(c,to,32 if not TALL else 30,max(5,tx-c[0]),2.2)
    if shot=='steps':
        x=11.9-1.14*t;A.pose((f+14)%(A.F-2),(x,3.35,.15),-math.pi/2);carry(A,f)
        c=(x+3.05-.10*t,3.05+.10*t+wob(f,2,.035),1.42+wob(f,5,.018));to=(x-3.0,2.78+wob(f,7,.04),1.66+wob(f,9,.02)) if not TALL else (x-3,3.1,1.72)
        return look(c,to,30 if not TALL else 31,2.95,2.4,wob(f,11,.004))
    if shot=='sign':
        x=11.35-1.14*t;A.pose((f+60)%(A.F-2),(x,6.30,.15),-math.pi/2);carry(A,f)
        c=(12.2,6.02,.47);to=(8.2,6.10,-.55) if not TALL else (8.2,6.12,-.30)
        return look(c,to,34 if not TALL else 29,4.2,4.)
    if shot=='watched':
        O.pose(min(O.F-2,f*.92),(-4.75,5.30,.15),-.90);dress(O,-.90);A.pose(0,(70,0,0))
        k=ease(t/6.8);c=(-6.50+.26*k,3.92+.20*k,1.55);to=(-4.36,5.10,1.66) if not TALL else (-4.70,5.36,1.62)
        return look(c,to,40 if not TALL else 38,2.16-.33*k,1.8)
if shot in('window','comes'):hide(B)
if shot in('comes','watched'):hide(A.o);hide(B);HR.hide()
if shot!='watched':hide(O.o);hide(H);[hide(c) for c in H.children]
if shot!='window' and shot!='steps' and shot!='comes':
    for o in tr.parts|{driver.o,lad.o,*extra}:hide(o)
if shot=='watched':    # a little light that belongs to the booth, on his face and on the fur
    light('AREA',(-6.3,5.75,2.45),(1,.70,.40),62,.45,to=(-4.8,5.3,1.7));light('AREA',(-3.5,5.9,2.5),(1,.80,.52),26,.5,to=(-4.7,5.3,1.75));light('AREA',(-4.2,3.0,3.2),(.50,.68,1.),16,.8,to=(-4.7,5.3,1.6))
if shot=='comes':
    q=light('AREA',(-5.5,3.6,4.6),(1,.74,.46),260,1.4,to=(0,0,1.7));q.parent=tr.root;q=light('AREA',(-1.5,3.4,3.8),(1,.70,.42),110,1.6,to=(4,1,1.6));q.parent=tr.root
for o in bpy.data.objects:
    if o.type=='LIGHT':o.visible_glossy=False      # lamps one can see are things; these only help
if shot=='window':      # nobody can see the square from this side
    for o in list(bpy.data.objects):
        if o.name.startswith(('tree','grate','post','bulb','metro','M','column','bollards','leaves','wires','lamp','joints')) and o not in tr.parts:o.hide_render=True
        elif o.type in('MESH','LIGHT') and o not in tr.parts and o.parent is None and o.type=='LIGHT' and o.location.y<-2:o.hide_render=True
        elif o.type=='MESH' and o.data.name.startswith('win') and o.matrix_world.translation.y<-2:o.hide_render=True
        elif o.name.startswith('house') and max(v[1] for v in o.bound_box)<-2:o.hide_render=True
sc.render.engine='CYCLES';c=sc.cycles;c.samples=spp;c.use_adaptive_sampling=True;c.adaptive_threshold=.05;c.adaptive_min_samples=max(4,spp//4);c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.denoising_input_passes='RGB_ALBEDO_NORMAL';c.denoising_prefilter='ACCURATE';c.max_bounces=6;c.diffuse_bounces=2;c.glossy_bounces=3;c.transparent_max_bounces=16;c.transmission_bounces=4;c.sample_clamp_indirect=3;c.sample_clamp_direct=40;c.caustics_reflective=c.caustics_refractive=False;c.blur_glossy=.6;c.use_light_tree=True
W,Hh=(720,1280) if TALL else (1280,720);sc.render.resolution_x,sc.render.resolution_y=int(W*scale)//2*2,int(Hh*scale)//2*2;sc.render.use_persistent_data=True;sc.render.use_motion_blur=shot in('comes','steps');sc.render.motion_blur_shutter=.45
vl=bpy.context.view_layer;vl.use_pass_mist=True;sc.world.mist_settings.start=0;sc.world.mist_settings.depth=200;sc.world.mist_settings.falloff='LINEAR'
im=sc.render.image_settings;im.media_type='MULTI_LAYER_IMAGE' if hasattr(im,'media_type') else im.media_type;im.file_format='OPEN_EXR_MULTILAYER';im.color_depth='16';im.exr_codec='DWAA' if 0 else 'ZIP'
def key(o,f,M):
    l,q,_=M.decompose();o.rotation_mode='QUATERNION';o.location=l
    if key.q.get(o.name) is not None and key.q[o.name].dot(q)<0:q.negate()
    key.q[o.name]=q.copy();o.rotation_quaternion=q;o.keyframe_insert('location',frame=f);o.keyframe_insert('rotation_quaternion',frame=f)
key.q={}
def linear(o):
    ad=o.animation_data
    if not ad or not ad.action:return
    a=ad.action;cur=a.fcurves if hasattr(a,'fcurves') else [c for l in a.layers for s in l.strips for b in s.channelbags for c in b.fcurves]
    for c in cur:
        for k in c.keyframe_points:k.interpolation='LINEAR'
def velocity(p,f):
    a0=[np.array(p.o.matrix_world.inverted())];pose(f+.5);M1=np.array(p.o.matrix_world);n=len(p.o.data.vertices);b=np.empty(n*3,'f');p.o.data.vertices.foreach_get('co',b);b=b.reshape(-1,3)@M1[:3,:3].T+M1[:3,3];pose(f-.5);M0=np.array(p.o.matrix_world);a=np.empty(n*3,'f');p.o.data.vertices.foreach_get('co',a);a=a.reshape(-1,3)@M0[:3,:3].T+M0[:3,3];pose(f);R=np.array(p.o.matrix_world)[:3,:3];v=(b-a)@R*FPS
    at=p.o.data.attributes.get('velocity') or p.o.data.attributes.new('velocity','FLOAT_VECTOR','POINT');at.data.foreach_set('vector',v.astype('f').ravel())
info={}
for f in range(f0,min(f1,LEN),st):
    t0=time.time()
    for g in(f-1,f+1,f):
        M,lens,foc,fst=pose(g);key(cam,g,M);tr.root.location=(TRAMX(g),0,0);tr.root.keyframe_insert('location',frame=g)
    linear(cam);linear(tr.root)
    if shot in('steps',):velocity(A,f);pose(f)
    cd.lens=lens;cd.dof.focus_distance=foc;cd.dof.aperture_fstop=fst
    p=flicker(f) if shot=='sign' else (.35 if shot=='steps' and 60<f<63 else 1.)
    T.neonpow.default_value=34*p+.15;T.neon2pow.default_value=14*(.35+.65*p)
    for l in T.neonl:l.data.energy=62*p
    for a,b in(('r',0),('s',17)):
        pass
    for m in(T.M['sett'],T.M['asph'],T.M['slab']):
        for n,o in(('ripples',0),('ripples2',19)):
            nd=m.node_tree.nodes[n];nd.image=image(f'rip/r{(f+o)%48:02d}.png',True)
    if shot=='window':drops.frame(pane,f,TRAMX(f))
    sc.frame_set(f);t1=time.time();sc.render.filepath=out+f'{f:04d}.exr';bpy.ops.render.render(write_still=True)
    lamps=[dict(p=l[:3],c=l[3],k=l[4]) for l in T.lamps]
    if shot in('comes','steps'):
        lamps+=[dict(p=(TRAMX(f)+q[0]-.05,q[1],q[2]),c=(1,.93,.78),k=1.1 if shot=='comes' else .5,head=1) for q in tr.lamps]
    nx,ny,nz=T.neonat;lamps+=[dict(p=(nx,ny-1.35,nz),c=(1,.06,.15),k=.5*p),dict(p=(-3.4,6.9,2.2),c=(1,.8,.5),k=.14),dict(p=(-7.6,6.2,2.4),c=(1,.8,.5),k=.2),dict(p=(-1.05,-15.8,3.8),c=(1,.12,.06),k=.12)]
    cm=np.array(cam.matrix_world);mouth=None
    if shot=='watched':m=H.matrix_world;fw=(m.to_3x3()@Vector((0,-1,-.12))).normalized();mouth=[*(m@Vector((0,-.150,-.112))),*fw]
    if shot=='steps':m=HR.o.matrix_world;fw=(m.to_3x3()@Vector((0,-1,-.1))).normalized();mouth=[*(m@Vector((.03,-.10,1.535))),*fw]
    json.dump(dict(cam=cm.tolist(),lens=lens,sw=36*(9/16 if TALL else 1),focus=foc,fst=fst,lamps=lamps,mouth=mouth,neon=p,tram=TRAMX(f)),open(out+f'{f:04d}.json','w'),default=float)
    print(shot,shape,f,round(t1-t0,1),round(time.time()-t0,1),flush=True)
