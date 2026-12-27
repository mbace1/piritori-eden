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
A=folk.Person('aatami');B=folk.bag();HR=folk.Hair(A);folk.gloves(A);FT=folk.Feet(A)
O=folk.Person('oldman');H=folk.furhat()
HAT=None
def dress(p,way):       # the hat was put on once, upright, and has kept its place on the skull since
    global HAT
    rig=lambda:Matrix.LocRotScale(p.bone('Head').translation,p.bone('Head').to_quaternion(),None)
    if HAT is None:
        f,at,nod=p.f,p.M.copy(),p.nod;p.f,p.M,p.nod=150.,Matrix.Identity(4),0.;HAT=rig().inverted()@Matrix.Translation((.006,-.036,1.683));p.f,p.M,p.nod=f,at,nod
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
    for a,b,v in((2.21,2.25,.3),(2.38,2.42,.12),(2.46,2.50,.6),(2.58,3.04,.02),(3.04,3.08,.75),(3.12,3.21,.05),(3.25,3.29,.9),(3.33,3.37,.2),(3.71,3.75,.45)):
        if a<=t<b:p=v
    return p*(.94+.06*math.sin(f*2.9))
if shot=='window':
    for o in tr.parts:
        if o.type=='LIGHT':o.data.energy*=.0022 if o.data.type=='AREA' else .05
    import drops;pane=drops.setup(Mat,Build,plain,tr.root);tr.ceil.inputs[1].default_value=.34;RIM=np.array(json.load(open(HERE+'/cache/rim.json')))[::-1];rims=[light('AREA',(0,0,0),(1,1,1),1,.55),light('AREA',(0,0,0),(1,1,1),1,.55)]
    him=bpy.data.collections.new('him');him.objects.link(A.o);him.objects.link(HR.o)
    for o in bpy.data.objects:
        if o.parent in(HR.o,A.o):him.objects.link(o)
    for l in rims:l.light_linking.receiver_collection=him;l.visible_transmission=False
WALK=dict(steps=lambda f:((f+14)%(A.F-2),(18.6-1.14*f/FPS,3.35,.15),-math.pi/2),sign=lambda f:(f+SF,(SX-1.14*math.cos(WY)*f/FPS,SY-1.14*math.sin(WY)*f/FPS,.15),-math.pi/2+WY),window=lambda f:(40+f*.05,(70,0,0),0.)).get(shot)
WY=.54;SF,SX,SY=48,12.50,6.72
if shot in('steps','sign'):FT.plan(WALK,0,LEN)
else:FT.hide()
SP=folk.Splash(FT.falls,.15) if shot=='sign' else None
TRAMX={'window':lambda f:25.6-5.2*f/FPS,'comes':lambda f:37-9.4*(f/FPS)+.5*1.0*(f/FPS)**2,'steps':lambda f:15.7-.5*.95*max(0,(f/FPS-.35))**2,'sign':lambda f:-60,'watched':lambda f:-90}[shot]
def pose(f):
    c=_pose(f);HR.wear();shot in('steps','sign') and FT.wear(f);SP and SP.at(f);return c
def _pose(f):
    """Everything as it is at (perhaps fractional) frame f. Returns the camera."""
    t=f/FPS;tx=TRAMX(f)
    if shot=='window':
        A.pose(40+f*.05,(tx+7.64,.70,.36),math.pi+.30);c=(tx+7.98,-.86+.05*t,1.86);to=(tx+7.80,1.2,2.03)
        if TALL:c=(tx+7.80,-.90+.05*t,1.87);to=(tx+7.62,1.2,1.84)
        return look((c[0],c[1],c[2]+wob(f,1,.004)),(to[0],to[1],to[2]+wob(f*2.2,3,.006)),(56 if not TALL else 54),2.0,2.8)
    if shot=='comes':
        A.pose(0,(70,0,0));k=ease(t/4.7)
        c=(-.6-.35*k,2.75 if not TALL else 2.55,.62+.12*k);to=(16,.45,2.35) if not TALL else (16,.6,3.3)
        return look(c,to,32 if not TALL else 30,max(5,tx-c[0]),2.2)
    if shot=='steps':
        A.pose(*WALK(f));x=A.M.translation.x;carry(A,f)
        c=(x+3.05-.10*t,3.05+.10*t+wob(f,2,.035),1.42+wob(f,5,.018));to=(x-3.0,2.78+wob(f,7,.04),1.66+wob(f,9,.02)) if not TALL else (x-3,3.1,1.72)
        return look(c,to,30 if not TALL else 31,2.95,2.4,wob(f,11,.004))
    if shot=='sign':
        A.pose(*WALK(f));carry(A,f)
        c=(12.2,6.02,.47);to=(8.2,6.10,-.55) if not TALL else (8.2,6.12,-.74)
        return look(c,to,34 if not TALL else 29,4.2,4.)
    if shot=='watched':
        O.nod=.10*ease((t-3.9)/1.7);O.pose(min(O.F-2,f*.92),(-4.75,5.30,.15),-.90);dress(O,-.90);A.pose(0,(70,0,0))
        k=ease(t/6.8);c=(-6.50+.26*k,3.92+.20*k,1.55);to=(-4.36,5.10,1.66) if not TALL else (-4.70,5.36,1.66)
        return look(c,to,40 if not TALL else 57,2.16-.33*k,1.8)
if shot in('window','comes'):hide(B)
if shot in('comes','watched'):hide(A.o);hide(B);HR.hide()
if shot=='steps':O.pose(0,(-4.55,5.95,.15),1.15);dress(O,1.15);H.matrix_world=H.matrix_world@Matrix.Scale(1.14,4);light('AREA',(-3.2,4.6,3.1),(1,.84,.60),26,.35,to=(-4.55,5.95,1.72));light('AREA',(-5.6,7.2,2.6),(1,.80,.50),34,.5,to=(-4.55,5.95,1.4))
if shot not in('watched','steps'):hide(O.o);hide(H);[hide(c) for c in H.children]
if shot!='window' and shot!='steps' and shot!='comes':
    for o in tr.parts|{driver.o,lad.o,*extra}:hide(o)
if shot=='watched':    # a little light that belongs to the booth, on his face and on the fur
    light('SPOT',(-6.35,5.25,2.35),(1,.72,.42),620,.17,to=(-4.8,5.3,1.62),spot_size=1.0,spot_blend=.8);light('AREA',(-3.6,6.0,2.6),(1,.22,.30),46,.45,to=(-4.7,5.3,1.65));light('AREA',(-4.2,3.0,3.2),(.50,.68,1.),12,.8,to=(-4.7,5.3,1.6))
if shot=='steps':       # the lamps in front of the tram, on the road and the rails
    for y in(-.62,.62):q=light('SPOT',(-.2,y,.98),(1,.93,.78),2600,.09,to=(-11,y*1.3,.1),spot_size=.85,spot_blend=.9);q.parent=tr.root
if shot=='sign':        # one sign in the water is the picture; a second one in a shop window is an accident
    for mm in(T.M['pane'],):
        for nd in mm.node_tree.nodes:
            if nd.type=='MIX_SHADER':
                for l in list(nd.inputs[0].links):mm.node_tree.links.remove(l)
                nd.inputs[0].default_value=.02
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
W,Hh=(720,1280) if TALL else (1280,720);sc.render.resolution_x,sc.render.resolution_y=int(W*scale)//2*2,int(Hh*scale)//2*2;sc.render.use_persistent_data=True;sc.render.use_motion_blur=shot in('comes','steps','sign');sc.render.motion_blur_shutter=.45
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
def velocity(obs,f):
    def world(o):n=len(o.data.vertices);b=np.empty(n*3,'f');o.data.vertices.foreach_get('co',b);M=np.array(o.matrix_world);return b.reshape(-1,3)@M[:3,:3].T+M[:3,3]
    pose(f+.5);b=[world(o) for o in obs];pose(f-.5);a=[world(o) for o in obs];pose(f)
    for o,p,q in zip(obs,a,b):
        v=(q-p)@np.array(o.matrix_world)[:3,:3]*FPS;v[np.linalg.norm(v,axis=1)>12]=0
        at=o.data.attributes.get('velocity') or o.data.attributes.new('velocity','FLOAT_VECTOR','POINT');at.data.foreach_set('vector',v.astype('f').ravel())
info={}
for f in range(f0,min(f1,LEN),st):
    t0=time.time()
    for g in(f-1,f+1,f):
        M,lens,foc,fst=pose(g);key(cam,g,M);tr.root.location=(TRAMX(g),0,0);tr.root.keyframe_insert('location',frame=g)
    linear(cam);linear(tr.root)
    if shot in('steps','sign'):
        velocity([A.o,*FT.hem.values()]+([SP.o] if SP else []),f)
        for g in(f-1,f+1,f):
            pose(g)
            for o in(*FT.shoe.values(),B):key(o,g,o.matrix_world.copy())
        for o in(*FT.shoe.values(),B):linear(o)
    cd.lens=lens;cd.dof.focus_distance=foc;cd.dof.aperture_fstop=fst
    p=flicker(f) if shot=='sign' else (.35 if shot=='steps' and 60<f<63 else 1.)
    dead=shot=='sign' and p<.1;T.neonpow.default_value=.22 if dead else 34*p+.15;T.neon2pow.default_value=.10 if dead else 14*(.35+.65*p)
    for l in T.neonl:l.data.energy=62*p
    for a,b in(('r',0),('s',17)):
        pass
    for m in(T.M['sett'],T.M['asph'],T.M['slab']):
        for n,o in(('ripples',0),('ripples2',19)):
            nd=m.node_tree.nodes[n];nd.image=image(f'rip/r{(f+o)%48:02d}.png',True)
    if shot=='watched':     # the eyes first, then the head; a blink on the way, and one more, slowly, when he has seen us
        sh=np.interp(f,[42,46,54,74],[0,-1,-1,0]);lid=max(np.interp(f,[53,55,56,59],[0,1,1,0]),np.interp(f,[110,114,117,123],[0,1,1,0]));folk.look_with(O,float(sh),float(lid))
    if shot=='sign':
        for i,(g,_,(x,y)) in enumerate([q for q in FT.falls if q[0]>-20][:4]):
            nd=T.M['slab'].node_tree.nodes;age=(f-g-1.5)/FPS;nd[f'ringat{i}'].inputs[0].default_value=x;nd[f'ringat{i}'].inputs[1].default_value=y;nd[f'ringr{i}'].outputs[0].default_value=.06+.42*max(0,age);nd[f'ringh{i}'].outputs[0].default_value=0 if age<0 else 1.7*min(1,age*8)*math.exp(-age*1.7)
    if shot=='window':      # what the shops throw on him as they go by, first the one side and then the other
        drops.frame(pane,f,TRAMX(f));tx=TRAMX(f)
        for l,k,sx in((rims[0],1,-.62),(rims[1],4,.70)):
            v=np.array([np.interp(tx,RIM[:,0],RIM[:,k+i]) for i in range(3)])+1e-4;e=v.max();hx=tx+(7.64 if not TALL else 7.62);l.location=(hx+sx,1.02,2.10);l.rotation_euler=(Vector((hx,.62,1.86))-l.location).to_track_quat('-Z','Y').to_euler();l.data.color=(v/e).tolist();l.data.energy=float(e)*24
    sc.frame_set(f);t1=time.time();sc.render.filepath=out+f'{f:04d}.exr';bpy.ops.render.render(write_still=True)
    lamps=[dict(p=l[:3],c=l[3],k=l[4]) for l in T.lamps]
    if shot in('comes','steps'):
        if shot=='steps':lamps+=[dict(p=(TRAMX(f)-d,q[1],.98-.055*d),c=(1,.93,.78),k=.16/(1+d*.22)) for q in tr.lamps for d in(.6,1.4,2.5,4,6)]
        lamps+=[dict(p=(TRAMX(f)+q[0]-.05,q[1],q[2]),c=(1,.93,.78),k=1.1 if shot=='comes' else .5,head=1) for q in tr.lamps]
    nx,ny,nz=T.neonat;lamps+=[dict(p=(nx,ny-1.35,nz),c=(1,.06,.15),k=.5*p),dict(p=(-3.4,6.9,2.2),c=(1,.8,.5),k=.14),dict(p=(-7.6,6.2,2.4),c=(1,.8,.5),k=.2),dict(p=(-1.05,-15.8,3.8),c=(1,.12,.06),k=.12)]
    cm=np.array(cam.matrix_world);mouth=None
    if shot=='watched':m=H.matrix_world;fw=(m.to_3x3()@Vector((0,-1,-.12))).normalized();mouth=[*(m@Vector((0,-.150,-.112))),*fw]
    if shot=='steps':m=HR.o.matrix_world;fw=(m.to_3x3()@Vector((0,-1,-.1))).normalized();mouth=[*(m@Vector((.03,-.10,1.535))),*fw]
    json.dump(dict(cam=cm.tolist(),lens=lens,sw=36*(9/16 if TALL else 1),focus=foc,fst=fst,lamps=lamps,mouth=mouth,neon=p,tram=TRAMX(f),falls=[[float(a),*map(float,b)] for a,_,b in FT.falls] if shot=='sign' else []),open(out+f'{f:04d}.json','w'),default=float)
    print(shot,shape,f,round(t1-t0,1),round(time.time()-t0,1),flush=True)
