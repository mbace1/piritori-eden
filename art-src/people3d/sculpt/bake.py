import bpy,sys,math,numpy as np,time
D=sys.argv[-1]; bpy.ops.wm.open_mainfile(filepath=D+'/stage1.blend'); sc=bpy.context.scene; t0=time.time()
arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]; J={b.name:np.array(arm.matrix_world@b.head_local) for b in arm.data.bones}
lo=[o for o in bpy.data.objects if o.type=='MESH' and not o.name.startswith('hi_')]
N=1024; sc.render.engine='CYCLES'; sc.cycles.samples=1; sc.render.bake.margin=6
img={k:bpy.data.images.new(k,N,N,float_buffer=False) for k in('col','nrm','ao')}
for k in('nrm','ao'): img[k].colorspace_settings.name='Non-Color'
def sel(os,a):
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in os]; bpy.context.view_layer.objects.active=a
# one atlas for all of him; the face gets more of it
for o in lo:
    o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons)); 
    if not o.data.uv_layers: o.data.uv_layers.new(name='uv')
    o.data.materials.clear(); m=bpy.data.materials.new('bk_'+o.name); m.use_nodes=True; o.data.materials.append(m)
sel(lo,lo[0]); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(62),island_margin=.004); bpy.ops.object.mode_set(mode='OBJECT')
for o in lo:
    if o.name=='mask': 
        u=o.data.uv_layers[0].data; a=np.empty(len(u)*2); u.foreach_get('uv',a); u.foreach_set('uv',a*1.9)
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(margin=.004,rotate=True); bpy.ops.object.mode_set(mode='OBJECT')
hm=bpy.data.materials.new('hm'); hm.use_nodes=True; nt=hm.node_tree; at=nt.nodes.new('ShaderNodeVertexColor'); at.layer_name='Col'; em=nt.nodes.new('ShaderNodeEmission'); nt.links.new(at.outputs[0],em.inputs[0]); nt.links.new(em.outputs[0],nt.nodes['Material Output'].inputs[0])
ext=dict(shirt=.012,cuffs=.007,collar=.006,skin=.006,apron=.014,bib=.012,trousers=.012,shoes=.006,mask=.009,face=.007,hair=.005)
allm=[o for o in bpy.data.objects if o.type=='MESH']; first=True
for o in lo:
    h=bpy.data.objects['hi_'+o.name]; h.data.materials.clear(); h.data.materials.append(hm); h.data.polygons.foreach_set('use_smooth',[True]*len(h.data.polygons))
    for x in allm: x.hide_render=x not in(o,h)
    n=o.data.materials[0].node_tree; tx=n.nodes.new('ShaderNodeTexImage'); n.nodes.active=tx; sel([h,o],o)
    for k,ty,sm in(('col','EMIT',4),('nrm','NORMAL',4),('ao','AO',24)):
        tx.image=img[k]; sc.cycles.samples=sm; bpy.ops.object.bake(type=ty,use_selected_to_active=True,cage_extrusion=ext[o.name],max_ray_distance=ext[o.name]*2.2,use_clear=first,margin=6)
    first=False
print('BAKED',round(time.time()-t0))
def px(i): a=np.empty(N*N*4,np.float32); i.pixels.foreach_get(a); return a.reshape(-1,4)
def fill(a,flat=None):  # where no ray found the sculpt: the nearest colour that did, never black
    for _ in range(60):
        bad=a[:,:,:3].sum(2)<.004
        if not bad.any(): break
        acc=np.zeros_like(a[:,:,:3]); w=np.zeros(bad.shape)
        for dy,dx in((0,1),(0,-1),(1,0),(-1,0)): q=np.roll(a,(dy,dx),(0,1)); g=np.roll(~bad,(dy,dx),(0,1)); acc+=q[:,:,:3]*g[:,:,None]; w+=g
        ok=bad&(w>0); a[ok,:3]=acc[ok]/w[ok][:,None]
    return a
nn=px(img['nrm']); nn[(nn[:,2]<.62)]=(.5,.5,1,1); img['nrm'].pixels.foreach_set(nn.ravel())
c=fill(px(img['col']).reshape(N,N,4)).reshape(-1,4); c[:,3]=1; a=px(img['ao'])[:,:1]; c[:,:3]*=.7+.3*np.clip(np.where(a<.02,1,a)*1.15,0,1); img['col'].pixels.foreach_set(c.ravel())
for k in('col','nrm'): img[k].filepath_raw=f'{D}/{k}.png'; img[k].file_format='PNG'; img[k].save()
# ---- skin
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def torso(p,W):
    z=p[:,2]; ax=np.abs(p[:,0]); cut=[('Hips',None),('Spine02',1.05),('Spine01',1.17),('Spine',1.29),('neck',1.45)]; up=[np.ones(len(p))]+[ss(c-.05,c+.05,z) if n!='neck' else ss(1.44,1.475,z) for n,c in cut[1:]]
    for i,(n,_) in enumerate(cut): W[n]=W.get(n,0)+up[i]*(1-(up[i+1] if i<4 else 0))
def arms(p,W):
    ax=np.abs(p[:,0]); z=p[:,2]
    inn=1-ss(.11,.225,ax)*ss(1.2,1.3,z); cl=ss(.04,.13,ax)*ss(1.27,1.36,z)*.8*inn  # the shoulder blade lifts with the arm
    for k in list(W): W[k]=W[k]*(inn-cl)
    el=ss(.355,.445,ax); wr=ss(.59,.64,ax)
    for sd,s in(('Left',1),('Right',-1)):
        m=(p[:,0]*s>0); W[sd+'Shoulder']=cl*m; o=(1-inn)*m; W[sd+'Arm']=o*(1-el); W[sd+'ForeArm']=o*el*(1-wr); W[sd+'Hand']=o*wr
def side(p): return ss(-.05,.05,p[:,0])
def legs(p,W,skirt):
    z=p[:,2]; l=side(p) if skirt else (p[:,0]>0)*1.; hp=ss(.97,.62,z)*.72 if skirt else ss(.93,.8,z); kn=0*z if skirt else ss(.52,.415,z)
    if not skirt: l=np.where(z>.8,ss(-.03,.03,p[:,0]),l)
    W['Hips']=1-hp
    for sd,k in(('Left',l),('Right',1-l)): W[sd+'UpLeg']=hp*k*(1-kn); W[sd+'Leg']=hp*k*kn
mw=arm.matrix_world
for o in lo:
    n=len(o.data.vertices); p=np.empty(n*3); o.data.vertices.foreach_get('co',p); p=p.reshape(-1,3); W={}
    if o.name in('shirt','cuffs','collar','bib','skin'): torso(p,W); arms(p,W)
    if o.name=='bib': 
        b=ss(1.05,1.0,p[:,2]); W={k:v*(1-b) for k,v in W.items()}; W['Hips']=W.get('Hips',0)+b
    if o.name=='apron': legs(p,W,True)
    if o.name=='trousers': legs(p,W,False)
    if o.name in('mask','hair','face'): W={'Head':np.ones(n)}
    if o.name=='shoes':
        for sd,s in(('Left',1),('Right',-1)):
            f,t=J[sd+'Foot'],J[sd+'ToeBase']; e=(t-f)*[1,1,0]; L=np.linalg.norm(e); u=(p-f)@(e/L); m=p[:,0]*s>0; k=ss(L-.02,L+.03,u); W[sd+'Foot']=m*(1-k); W[sd+'ToeBase']=m*k*1.
    M=np.stack(list(W.values()),1); idx=np.argsort(-M,1)[:,:4]; keep=np.zeros_like(M); np.put_along_axis(keep,idx,np.take_along_axis(M,idx,1),1); keep/=keep.sum(1,keepdims=True)
    for j,k in enumerate(W):
        g=o.vertex_groups.new(name=k)
        for v in np.nonzero(keep[:,j]>.004)[0]: g.add([int(v)],float(keep[v,j]),'REPLACE')
for x in list(bpy.data.objects):
    if x.name.startswith('hi_'): bpy.data.objects.remove(x)
for o in lo: o.hide_render=False
sel(lo,[o for o in lo if o.name=='shirt'][0]); bpy.ops.object.join(); T=bpy.context.active_object; T.name='toko'
m=bpy.data.materials.new('toko'); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=.85
c=nt.nodes.new('ShaderNodeTexImage'); c.image=img['col']; nt.links.new(c.outputs[0],b.inputs['Base Color']); x=nt.nodes.new('ShaderNodeTexImage'); x.image=img['nrm']; q=nt.nodes.new('ShaderNodeNormalMap'); nt.links.new(x.outputs[0],q.inputs['Color']); nt.links.new(q.outputs[0],b.inputs['Normal'])
T.data.materials.clear(); T.data.materials.append(m); T.data.polygons.foreach_set('material_index',[0]*len(T.data.polygons))
k=T.matrix_world.copy(); T.parent=arm; T.matrix_parent_inverse=arm.matrix_world.inverted(); mod=T.modifiers.new('rig','ARMATURE'); mod.object=arm; arm.data.pose_position='POSE'
for i in img.values(): 
    if i.name!='ao': i.pack()
bpy.ops.wm.save_as_mainfile(filepath=D+'/toko.blend')
sel([T,arm],arm); bpy.ops.export_scene.gltf(filepath=D+'/toko.glb',use_selection=True,export_image_format='WEBP',export_image_quality=88)
print('TRIS',sum(len(f.vertices)-2 for f in T.data.polygons),'VERTS',len(T.data.vertices),round(time.time()-t0))
