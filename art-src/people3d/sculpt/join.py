# puts head.py's head on the baked body: one skinned mesh, two pictures (body, head)
import bpy,bmesh,sys,math,numpy as np
D,R,BODY=sys.argv[-3:];sys.path.insert(0,D);sys.path.insert(0,R+'/art-src/people3d/sculpt')
import head as H
from shot import scene,look,go
from mathutils import Matrix
bpy.ops.wm.open_mainfile(filepath=BODY)
T=bpy.data.objects['toko'];arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]
g=T.vertex_groups['Head'].index;bm=bmesh.new();bm.from_mesh(T.data);dl=bm.verts.layers.deform.active
bmesh.ops.delete(bm,geom=[v for v in bm.verts if v[dl].get(g,0)>.99],context='VERTS');bm.to_mesh(T.data);bm.free();un=T.data.uv_layers[0].name
H.atlas(R,D+'/head.png');os=H.make()
m=bpy.data.materials.new('toko_head');m.use_nodes=True;n=m.node_tree;t=n.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(D+'/head.png');t.image.pack();p=n.nodes['Principled BSDF'];p.inputs['Roughness'].default_value=.95;p.inputs['Specular IOR Level'].default_value=.1;n.links.new(t.outputs[0],p.inputs['Base Color'])
ss=lambda a,b,x:np.clip((x-a)/(b-a),0,1)
for o in os:
    o.data.materials.append(m);o.data.uv_layers[0].name=un;v=np.empty(len(o.data.vertices)*3);o.data.vertices.foreach_get('co',v);v=v.reshape(-1,3)
    h=ss(1.415,1.50,v[:,2]) if o.name=='h_skin' else np.ones(len(v));nk=ss(1.37,1.41,v[:,2])
    for k,w in(('Head',h),('neck',(1-h)*nk),('Spine',(1-h)*(1-nk))):
        G=o.vertex_groups.new(name=k)
        for i in np.nonzero(w>.004)[0]: G.add([int(i)],float(w[i]),'REPLACE')
# thin enough for a phone: flat places give their triangles away, outlines and seams keep them
def thin(o,ratio):
    bpy.context.view_layer.objects.active=o;d=o.modifiers.new('thin','DECIMATE');d.ratio=ratio;d.use_collapse_triangulate=True
    while o.modifiers[0]!=d: bpy.ops.object.modifier_move_up(modifier='thin')
    n=sum(len(f.vertices)-2 for f in o.data.polygons)
    with bpy.context.temp_override(object=o,active_object=o,selected_objects=[o]): bpy.ops.object.modifier_apply(modifier='thin')
    print('THIN',o.name,n,sum(len(f.vertices)-2 for f in o.data.polygons))
for o in os: thin(o,.36)
thin(T,.52)
bpy.ops.object.select_all(action='DESELECT');[o.select_set(True) for o in os+[T]];bpy.context.view_layer.objects.active=T;bpy.ops.object.join()
print('TRIS',sum(len(f.vertices)-2 for f in T.data.polygons),'UV',len(T.data.uv_layers),'MAT',len(T.data.materials))
bpy.ops.object.select_all(action='DESELECT');T.select_set(True);arm.select_set(True);bpy.context.view_layer.objects.active=arm
bpy.ops.export_scene.gltf(filepath=D+'/toko.glb',use_selection=True,export_image_format='WEBP',export_image_quality=88)
# ---- pictures, with the drawing's ink line
ink=bpy.data.materials.new('ink');ink.use_nodes=True;k=ink.node_tree;e=k.nodes.new('ShaderNodeEmission');e.inputs[0].default_value=(.006,.005,.006,1);tr=k.nodes.new('ShaderNodeBsdfTransparent');mx=k.nodes.new('ShaderNodeMixShader');ge=k.nodes.new('ShaderNodeNewGeometry');lp=k.nodes.new('ShaderNodeLightPath');ma=k.nodes.new('ShaderNodeMath');ma.operation='SUBTRACT';ma.use_clamp=True
for a,b in((lp.outputs['Is Camera Ray'],ma.inputs[0]),(ge.outputs['Backfacing'],ma.inputs[1]),(ma.outputs[0],mx.inputs[0]),(tr.outputs[0],mx.inputs[1]),(e.outputs[0],mx.inputs[2]),(mx.outputs[0],k.nodes['Material Output'].inputs[0])): k.links.new(a,b)
h=T.copy();h.data=T.data.copy();bpy.context.collection.objects.link(h);h.data.materials.clear();h.data.materials.append(ink);h.data.polygons.foreach_set('material_index',[0]*len(h.data.polygons));q=np.empty(len(h.data.vertices)*3);h.data.vertices.foreach_get('co',q);nn=np.empty_like(q);h.data.vertices.foreach_get('normal',nn);h.data.vertices.foreach_set('co',q+nn*.002/T.matrix_world.to_scale()[0]);h.data.flip_normals()
co=scene((520,900),20)
def rest():
    if arm.animation_data: arm.animation_data.action=None
    for b in arm.pose.bones: b.matrix_basis.identity()
    bpy.context.view_layer.update()
def turn(n,ax,deg):
    b=arm.pose.bones[n];M=arm.matrix_world@b.matrix;p=M.translation.copy();R=Matrix.Translation(p)@Matrix.Rotation(math.radians(deg),4,ax)@Matrix.Translation(-p);b.matrix=arm.matrix_world.inverted()@R@M;bpy.context.view_layer.update()
C=(0,0,.90);rest();turn('LeftArm','Y',72);turn('RightArm','Y',-72)
look(co,C,0,3.9,.05,70);go(D+'/j0.png');look(co,C,38,3.9,.3,70);go(D+'/j1.png')
turn('LeftForeArm','X',-95);turn('RightForeArm','X',-70);turn('Head','Z',22);turn('Head','X',10);look(co,(0,0,1.42),12,2.1,.12,70);go(D+'/j2.png')
rest();W=[a for a in bpy.data.actions if 'walk' in a.name][0];arm.animation_data_create();arm.animation_data.action=W
if hasattr(arm.animation_data,'action_slot') and W.slots: arm.animation_data.action_slot=W.slots[0]
bpy.context.scene.frame_set(4);look(co,C,50,3.9,.25,70);go(D+'/j3.png')
