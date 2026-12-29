import bpy,sys,math; D=sys.argv[-1]; sys.path.insert(0,D); bpy.ops.wm.open_mainfile(filepath=D+'/toko.blend'); from shot import *
from mathutils import Matrix,Vector
arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]; co=scene((460,700),10); W=[a for a in bpy.data.actions if 'walk' in a.name][0]
def rest():
    if arm.animation_data: arm.animation_data.action=None
    for b in arm.pose.bones: b.matrix_basis.identity()
    bpy.context.view_layer.update()
def turn(n,ax,deg): # about a world axis, at the joint
    b=arm.pose.bones[n]; M=arm.matrix_world@b.matrix; p=M.translation.copy(); R=Matrix.Translation(p)@Matrix.Rotation(math.radians(deg),4,ax)@Matrix.Translation(-p); b.matrix=arm.matrix_world.inverted()@R@M; bpy.context.view_layer.update()
i=0
def s(at=(0,0,.86),a=20,d=3.4,h=.2,l=60):
    global i; look(co,at,a,d,h,l); go(f'{D}/b{i}.png'); i+=1
rest(); s(); s((0,0,1.5),25,1.7,.1,75)
for n,sg in(('LeftArm',1),('RightArm',-1)): turn(n,'Y',72*sg)
turn('LeftForeArm','X',-95); turn('RightForeArm','X',-60); turn('Head','Z',20); s(); s((.12,0,1.3),35,1.8,.2,75)
rest(); turn('LeftArm','Z',-80); turn('RightArm','Y',-55); turn('RightForeArm','Z',120); turn('Spine01','Z',-20); turn('LeftUpLeg','X',55); turn('LeftLeg','X',-80); s((0,0,.86),30); s((0,0,1.3),150,2.2,.4,75)
rest(); arm.animation_data_create(); arm.animation_data.action=W
if hasattr(arm.animation_data,'action_slot') and W.slots: arm.animation_data.action_slot=W.slots[0]
for f in(4,14): bpy.context.scene.frame_set(f); s((0,0,.86),55)
rest(); [turn(n,'Y',72*g) for n,g in(('LeftArm',1),('RightArm',-1))]; bpy.data.worlds['w'].node_tree.nodes['Background'].inputs[1].default_value=1; co.data.sensor_fit='AUTO'
bpy.context.scene.cycles.samples=48; bpy.context.scene.render.resolution_x=700; bpy.context.scene.render.resolution_y=1100; s((0,0,.86),0,3.6,.05,70); s((0,0,.86),35,3.6,.3,70); s((0,0,.86),160,3.6,.3,70)
