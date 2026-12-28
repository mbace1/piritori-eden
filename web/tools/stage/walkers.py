# walkers.py <clips folder> <out folder> [who ...] : strangers walking by, seen from the side, sixteen moments of two steps.
# The bodies and the walk are the repo's own (art-library/cast3d/*-v02-clips.glb); what they wear and carry is put on here,
# in plain colours, so nobody in the street is one of the story's people. bake: walkbake.py
import bpy,sys,math,json,os,numpy as np
from mathutils import Matrix,Vector,Quaternion
SRC,OUT=sys.argv[1:3];N=16;COLS=4;CW,CH,PX=1.5,2.5,176
def rgb(h):return tuple((c/12.92 if c<.04045 else ((c+.055)/1.055)**2.4) for c in(int(h[i:i+2],16)/255 for i in(0,2,4)))
WHO={ # body, height, colours, what they have
'umbrella':dict(body='fixer',m=1.66,coat='7d3a3c',leg='2a2c36',shoe='201e22',hair='5b4636',skin='c99a7d',skirt=1,umb=('2f4a63','28405a'),bag=None),
'hood':dict(body='driver',m=1.80,coat='4f5b4a',leg='3a4356',shoe='c9c4b6',hair='2b2622',skin='c59678',hood=1,bag='e6dfc9'),
'old':dict(body='local',m=1.62,coat='8b7f68',leg='4a4038',shoe='2a2420',hair='b9b4aa',skin='cfa78e',skirt=1,scarf='8f4038',umb=('26272c','303138'),stoop=9),
'beanie':dict(body='watcher',m=1.82,coat='34405a',leg='2f3138',shoe='241f1d',hair='a8632f',skin='c79a80',beanie=1,scarf='6b6f63',tote='6a4d38'),
'paper':dict(body='runner',m=1.76,coat='a68a4c',leg='33394a',shoe='4a3626',hair='4a3a2c',skin='c99d82',bag='b9c7cf'),
}
def mat(name,h):
    m=bpy.data.materials.new(name);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*rgb(h),1);b.inputs['Roughness'].default_value=.85;return m
def tube(a,b,r0,r1,n=8):
    d=(b-a).normalized();u=d.orthogonal().normalized();w=d.cross(u);v=[];f=[]
    for p,r in((a,r0),(b,r1)):v+=[p+(u*math.cos(k*2*math.pi/n)+w*math.sin(k*2*math.pi/n))*r for k in range(n)]
    f=[(k,(k+1)%n,n+(k+1)%n,n+k) for k in range(n)]+[tuple(range(n))[::-1],tuple(range(n,2*n))];return v,f
def aim(arm,name,d):   # point this bone that way and keep its roll
    pb=arm.pose.bones[name];M=pb.matrix.copy();y=(M.to_3x3()@Vector((0,1,0))).normalized();q=y.rotation_difference(Vector(d).normalized());R=q.to_matrix()@M.to_3x3();T=R.to_4x4();T.translation=M.translation;pb.matrix=T;bpy.context.view_layer.update()
for who in sys.argv[3:] or WHO:
    W=WHO[who];bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;bpy.ops.import_scene.gltf(filepath=f"{SRC}/{W['body']}-v02-clips.glb")
    A=[a for a in bpy.data.actions if 'walk' in a.name][0];arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0];ad=arm.animation_data_create()
    for t in list(ad.nla_tracks):ad.nla_tracks.remove(t)
    ad.action=A
    if A.slots:ad.action_slot=A.slots[0]
    body=[o for o in bpy.data.objects if o.type=='MESH' and o.name.startswith('char')][0]
    for o in list(bpy.data.objects):
        if o.type=='MESH' and o is not body:bpy.data.objects.remove(o)
    f0,f1=A.frame_range;poses=[]
    for i in range(N):
        f=f0+(f1-f0)*i/N;sc.frame_set(int(f),subframe=f-int(f));poses.append({b.name:b.matrix_basis.copy() for b in arm.pose.bones})
    ad.action=None
    # what every corner belongs to: the bone that moves it most
    me=body.data;G={g.index:g.name for g in body.vertex_groups};own=np.array([G[max(v.groups,key=lambda g:g.weight).group] if v.groups else 'Hips' for v in me.vertices])
    for b in arm.pose.bones:b.matrix_basis=Matrix()
    bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();ev=body.evaluated_get(dg);Rm=bpy.data.meshes.new_from_object(ev,depsgraph=dg);MW=body.matrix_world.copy();P=np.array([MW@v.co for v in Rm.vertices]);top,low=P[:,2].max(),P[:,2].min();K=W['m']/(top-low)
    hd=np.isin(own,['Head','head_end','headfront']);H=P[hd];hc=(H.max(0)+H.min(0))/2;hz=(P[:,2]-H[:,2].min())/np.ptp(H[:,2]);hy=(P[:,1]-hc[1])/np.ptp(H[:,1])*2;hx=np.abs(P[:,0]-hc[0])/np.ptp(H[:,0])*2
    face=hd&(hy<-.12)&(hz<.74)&(hx<.80);part=np.full(len(P),'coat',object)
    hipz=arm.matrix_world@arm.pose.bones['LeftUpLeg'].head;knee=arm.matrix_world@arm.pose.bones['LeftLeg'].head;legs=np.char.find(own.astype(str),'Leg')>=0;foot=(np.char.find(own.astype(str),'Foot')>=0)|(np.char.find(own.astype(str),'Toe')>=0)
    part[legs]='leg';part[foot]='shoe';part[np.char.find(own.astype(str),'Hand')>=0]='skin';part[hd]='hair';part[face]='skin';part[own=='neck']='scarf' if W.get('scarf') else 'skin'
    if W.get('skirt'):part[legs&(P[:,2]>knee.z-.02)]='coat'
    else:part[(P[:,2]>hipz.z-.12)&legs]='coat'
    out_=np.zeros(len(P))
    if W.get('hood'):cov=hd&~face;part[cov]='coat';out_[cov]=np.clip(.030+.045*np.clip(hy[cov]+.2,0,1)+.02*(hz[cov]>.8),0,1);part[own=='neck']='coat'
    if W.get('beanie'):cov=hd&(hz>.52-.10*hy);part[cov]='hat';out_[cov]=.022
    names=['coat','leg','shoe','skin','hair','scarf','hat','umbA','umbB','steel','bag','tote'];cols=dict(coat=W['coat'],leg=W['leg'],shoe=W['shoe'],skin=W['skin'],hair=W['hair'],scarf=W.get('scarf',W['skin']),hat='7a3b30',umbA=(W.get('umb')or('333333',)*2)[0],umbB=(W.get('umb')or('333333',)*2)[1],steel='8a8c8f',bag=W.get('bag')or'dddddd',tote=W.get('tote')or'664433')
    MT=[mat(k,cols[k]) for k in names];ix={k:i for i,k in enumerate(names)}
    for i,m in enumerate(MT):m.pass_index=i+1
    faces=[tuple(p.vertices) for p in Rm.polygons];fm=[]
    for f in faces:
        q=[part[i] for i in f];fm.append(ix[max(set(q),key=q.count)])
    rows=(N+COLS-1)//COLS;toe=[];AW=arm.matrix_world;AI=AW.to_3x3().inverted()
    for i in range(N):
        for b in arm.pose.bones:b.matrix_basis=poses[i][b.name]
        bpy.context.view_layer.update();ph=2*math.pi*i/N;dirw=lambda n:(AW.to_3x3()@(arm.pose.bones[n].matrix.to_3x3()@Vector((0,1,0)))).normalized()
        for s,sg in(('Left',1),('Right',-1)):   # arms that hang by the side, not a doll's
            for n in(s+'Arm',s+'ForeArm'):
                d=dirw(n);aim(arm,n,AI@Vector((d.x*.22,d.y*(.8 if n.endswith('ForeArm') or 1 else 1),-abs(d.z)-.25)))
        if W.get('umb'):
            aim(arm,'RightArm',AI@Vector((-.16,-.34,-1)));aim(arm,'RightForeArm',AI@Vector((.22,-.62,.80+.03*math.cos(2*ph))));aim(arm,'RightHand',AI@Vector((0,-.25,1)))
        if W.get('bag'):aim(arm,'LeftArm',AI@Vector((.12,.05+.10*math.sin(ph),-1)));aim(arm,'LeftForeArm',AI@Vector((.03,.02+.08*math.sin(ph),-1)))
        if W.get('stoop'):aim(arm,'Spine',AI@(Matrix.Rotation(math.radians(W['stoop']),3,'X')@dirw('Spine')))
        dg=bpy.context.evaluated_depsgraph_get();m2=bpy.data.meshes.new_from_object(body.evaluated_get(dg),depsgraph=dg);Q=np.array([MW@v.co for v in m2.vertices])
        if out_.any():
            c=Q[hd].mean(0);d=Q-c;Q=Q+d/np.maximum(np.linalg.norm(d,axis=1,keepdims=True),1e-6)*out_[:,None]/K
        V=[Vector(p*K-np.array([0,0,low*K])) for p in Q];F=list(faces);FM=list(fm);wp=lambda n,end='head':(AW@getattr(arm.pose.bones[n],end))*K-Vector((0,0,low*K));toe.append(wp('LeftFoot').y)
        def add(vf,k):n=len(V);V.extend(vf[0]);F.extend(tuple(j+n for j in f) for f in vf[1]);FM.extend([ix[k]]*len(vf[1]) if isinstance(k,str) else k)
        if W.get('umb'):
            h=wp('RightHand')+dirw('RightHand')*.07;hdp=wp('Head');ax=Vector((.10,-.02,1)).normalized();t=h+ax*(hdp.z+.50-h.z);add(tube(h-ax*.13,t+ax*.05,.011,.009),'steel');u=ax.orthogonal().normalized();w=ax.cross(u);R=.54;v=[t];f=[];km=[]
            for r in range(1,5):
                for k in range(16):
                    a=math.radians(17*r);rr=R*math.sin(a)/math.sin(math.radians(68));dz=-.34*(1-math.cos(a))/(1-math.cos(math.radians(68)));sc_=1 if k%2==0 else(1-.035*r*r/8);v.append(t+(u*math.cos(k*math.pi/8)+w*math.sin(k*math.pi/8))*rr*sc_+ax*(dz+(0 if k%2==0 else .012*r)))
            for k in range(16):
                f.append((0,1+k,1+(k+1)%16));km.append(ix['umbA' if (k//2)%2 else 'umbB'])
                for r in range(3):f.append((1+r*16+k,1+r*16+16+k,1+r*16+16+(k+1)%16,1+r*16+(k+1)%16));km.append(ix['umbA' if (k//2)%2 else 'umbB'])
            add((v,f),km)
        if W.get('bag'):
            h=wp('LeftHand')+dirw('LeftHand')*.09;sw=.10*math.sin(ph-.9);d=Vector((.02,sw,-1)).normalized();s=Vector((0,1,0));v=[];q=h+d*.02
            for dd,wd,th in((0,.02,.01),(.13,.10,.03),(.22,.16,.065),(.40,.155,.07),(.45,.12,.05)):
                c=q+d*dd;v+=[c+s*wd+Vector((th,0,0)),c-s*wd+Vector((th,0,0)),c-s*wd-Vector((th,0,0)),c+s*wd-Vector((th,0,0))]
            f=[(r*4+k,r*4+(k+1)%4,r*4+4+(k+1)%4,r*4+4+k) for r in range(4) for k in range(4)]+[(16,17,18,19)];add((v,f),'bag')
        if W.get('tote'):
            a=wp('RightArm');b=wp('Hips')+Vector((.20,.04,-.06));add(tube(a+Vector((.02,-.08,.05)),b,.014,.014),'tote');c=b;v=[c+Vector((x,y,z)) for x in(-.03,.07) for y in(-.17,.17) for z in(-.26,.03)];add((v,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(1,5,7,3),(0,2,6,4)]),'tote')
        nm=bpy.data.meshes.new(f'w{i}');nm.from_pydata([v+Vector((0,0,0)) for v in V],[],F);[nm.materials.append(m) for m in MT];nm.polygons.foreach_set('material_index',FM);nm.polygons.foreach_set('use_smooth',[True]*len(F));nm.validate();o=bpy.data.objects.new(f'w{i}',nm);sc.collection.objects.link(o)
        o.location=(0,(i%COLS+.5)*CW+.12,(rows-1-i//COLS)*CH+.06)
    body.hide_render=True
    # how far the foot that carries goes back in one moment: that is how far they get
    t=np.array(toe);dv=np.roll(t,-1)-t;step=float(np.sort(dv)[-6:].mean())
    sc.render.engine='CYCLES';sc.cycles.samples=24;sc.cycles.use_denoising=False;sc.render.film_transparent=True;sc.view_settings.view_transform='Raw';sc.render.threads_mode='FIXED';sc.render.threads=3
    w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.80,.88,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=.42
    l=bpy.data.lights.new('k','SUN');l.energy=1.5;l.angle=.6;lo=bpy.data.objects.new('k',l);sc.collection.objects.link(lo);lo.rotation_euler=(math.radians(-24),math.radians(38),0)
    c=bpy.data.cameras.new('c');c.type='ORTHO';wx,wz=COLS*CW,rows*CH;c.ortho_scale=max(wx,wz);co=bpy.data.objects.new('c',c);sc.collection.objects.link(co);sc.camera=co;co.location=(8,wx/2,wz/2);co.rotation_euler=(math.pi/2,0,math.pi/2);sc.render.resolution_x=int(wx*PX);sc.render.resolution_y=int(wz*PX)
    im=sc.render.image_settings
    try:im.media_type='MULTI_LAYER_IMAGE'
    except Exception:pass
    im.file_format='OPEN_EXR_MULTILAYER';im.color_depth='32';vl=bpy.context.view_layer
    for q in('normal','z','diffuse_color','material_index'):setattr(vl,'use_pass_'+q,True)
    sc.render.filepath=f'{OUT}/{who}.exr';bpy.ops.render.render(write_still=True);json.dump({k:i+1 for i,k in enumerate(names)},open(os.path.dirname(os.path.abspath(__file__))+'/px/mats-walk.json','w'));json.dump(dict(step=step,frames=N,cols=COLS,cell=[CW,CH],toe=toe),open(f'{OUT}/{who}.json','w'));print('walk',who,step,flush=True)
