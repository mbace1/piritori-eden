# the tram of the film, seen square from the side, for the drawn places: south side and north side, and its two ends
import sys,os,math;sys.path.insert(0,os.environ['FILM_KIT'])   # the film's kit.py and tram.py (web/tools/arrival-film)
import bpy;bpy.ops.wm.read_factory_settings(use_empty=True)
from kit import *;import tram,json
T=tram.Tram();sc=bpy.context.scene;HD=os.path.dirname(os.path.abspath(__file__))+'/'
for o in list(bpy.data.objects):
    if o.type=='LIGHT':o.data.energy*=.10 if o.data.type=='AREA' else .02
T.ceil.inputs[1].default_value=2.2
for i,m in enumerate(bpy.data.materials):m.pass_index=200+i
json.dump({m.name:m.pass_index for m in bpy.data.materials},open(HD+'px/tram-mats.json','w'))
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.55,.58,.62,1);w.node_tree.nodes['Background'].inputs[1].default_value=1.
light('SUN',(0,0,30),(1.,.95,.88),1.0,to=(4,14 if len(sys.argv)<9 else -14,0)).data.angle=.3
cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam'));sc.collection.objects.link(cam);sc.camera=cam;cam.data.type='ORTHO';cam.data.clip_end=60
sc.render.engine='CYCLES';c=sc.cycles;c.samples=16;c.use_denoising=True;c.max_bounces=5;sc.render.threads_mode='FIXED';sc.render.threads=3;sc.render.film_transparent=True;sc.view_settings.view_transform='Raw'
im=sc.render.image_settings;im.media_type='MULTI_LAYER_IMAGE';im.file_format='OPEN_EXR_MULTILAYER';im.color_depth='32';vl=bpy.context.view_layer
for q in('normal','z','diffuse_color','material_index'):setattr(vl,'use_pass_'+q,True)
bb=[o.matrix_world@Vector(v) for o in bpy.data.objects if o.type=='MESH' for v in o.bound_box];print('box',[ (round(min(b[i] for b in bb),2),round(max(b[i] for b in bb),2)) for i in range(3)])
L,Hh=14.4,4.6;K=112
for n,at,to,wd in(('n',(6.75,20,Hh/2),(6.75,0,Hh/2),L),('s',(6.75,-20,Hh/2),(6.75,0,Hh/2),L),('front',(-20,0,Hh/2),(0,0,Hh/2),2.8),('back',(33,0,Hh/2),(0,0,Hh/2),2.8)):
    cam.matrix_world=Matrix.Translation(at)@(Vector(to)-Vector(at)).to_track_quat('-Z','Y').to_matrix().to_4x4();cam.data.ortho_scale=max(wd,Hh);sc.render.resolution_x=int(wd*K);sc.render.resolution_y=int(Hh*K);sc.render.filepath=HD+f'px/tram-{n}.exr';bpy.ops.render.render(write_still=True);print('shot',n,flush=True)
