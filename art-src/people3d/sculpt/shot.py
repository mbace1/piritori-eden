import bpy,sys,math
from mathutils import Vector
def scene(res=(560,900),samples=24):
    sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.samples=samples; sc.cycles.use_denoising=False; sc.render.resolution_x,sc.render.resolution_y=res; sc.view_settings.view_transform='Standard'; sc.cycles.max_bounces=2
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.42,.44,.5,1); w.node_tree.nodes['Background'].inputs[1].default_value=.75
    l=bpy.data.lights.new('k','SUN'); l.energy=3; l.angle=.08; o=bpy.data.objects.new('k',l); o.rotation_euler=(math.radians(52),0,math.radians(-38)); sc.collection.objects.link(o)
    c=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',c); sc.collection.objects.link(co); sc.camera=co; return co
def look(co,at,ang,dist,h=0,lens=85):
    at=Vector(at); p=at+Vector((math.sin(math.radians(ang))*dist,-math.cos(math.radians(ang))*dist,h)); co.location=p; co.rotation_euler=(at-p).to_track_quat('-Z','Y').to_euler(); co.data.lens=lens
def go(f): bpy.context.scene.render.filepath=f; bpy.ops.render.render(write_still=True)
