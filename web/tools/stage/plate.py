# plate.py out spp scale name... : colour, paint, normal, depth and material of one view, for the drawing pass (style.py)
import sys,os,math;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy;bpy.ops.wm.read_factory_settings(use_empty=True)
from piri import *
WHERE=os.environ.get('PLACE','piri')
if WHERE=='karhu':from karhu import *
if WHERE=='ramen':from ramen import *
if WHERE=='bank':from bank import *
if WHERE=='brahe':from brahe import *
if WHERE=='jade':from jade import *
if WHERE=='yard':from yard import *
if WHERE=='room':from room import *
if WHERE=='court':from court import *
if WHERE=='quay':from quay import *
if WHERE=='haka':from haka import *
if WHERE=='suvi':from suvi import *
if WHERE in('under','van','vent'):from alley import *
NEARONLY={'all':None,'far':0,'near':1}[os.environ.get('PART','all')]
out,spp,scale,names=sys.argv[1],int(sys.argv[2]),float(sys.argv[3]),sys.argv[4:]
P=Karhu() if WHERE=='karhu' else Ramen() if WHERE=='ramen' else Bank() if WHERE=='bank' else Brahe() if WHERE=='brahe' else Jade() if WHERE=='jade' else Yard() if WHERE=='yard' else Room() if WHERE=='room' else Court() if WHERE=='court' else Quay() if WHERE=='quay' else Haka() if WHERE=='haka' else Suvi() if WHERE=='suvi' else Alley() if WHERE in('under','van','vent') else Piri();P.build();sc=bpy.context.scene;cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam'));sc.collection.objects.link(cam);sc.camera=cam;cd=cam.data;cd.clip_end=1200;cd.sensor_fit='HORIZONTAL'
if os.environ.get('DIM'):      # a set lit for the night, seen by day: its lamps and windows hardly count
    k=float(os.environ['DIM'])
    for m in bpy.data.materials:
        for n in(m.node_tree.nodes if m.node_tree else ()):
            if n.type=='EMISSION':n.inputs['Strength'].default_value*=k
    bg=bpy.context.scene.world.node_tree.nodes['Background'].inputs['Strength'];bg.default_value*=float(os.environ.get('SKY','1'))
    for o in bpy.data.objects:
        if o.type=='LIGHT' and o.data.type!='SUN' and o.data.color[0]>o.data.color[2]:o.data.energy*=k
for i,m in enumerate(bpy.data.materials):m.pass_index=i+1
import json;json.dump({m.name:m.pass_index for m in bpy.data.materials},open(HD+('px/mats-n.json' if NIGHT and WHERE=='piri' else 'px/mats.json' if WHERE=='piri' else f'px/mats-{WHERE}{"-n" if NIGHT and WHERE=="room" else "-off" if os.environ.get("OFF") else ""}.json'),'w'));sc.render.engine='CYCLES';c=sc.cycles;c.samples=spp;c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.max_bounces=4;c.diffuse_bounces=2;sc.render.use_persistent_data=True;sc.render.threads_mode='FIXED';sc.render.threads=int(os.environ.get('THREADS','3'))
sc.view_settings.view_transform='Raw';im=sc.render.image_settings
try:im.media_type='MULTI_LAYER_IMAGE'
except Exception as e:print(e)
im.file_format='OPEN_EXR_MULTILAYER';im.color_depth='32'
vl=bpy.context.view_layer
for q in('normal','z','diffuse_color','material_index'):setattr(vl,'use_pass_'+q,True)
near=lambda o:o.name.split('.')[0] in os.environ.get('CARD','fence').split(',') if NEARONLY is not None else False
C=eval(open(HD+'cams2.py').read());NEAR=[o.name for o in bpy.data.objects if o.name.split('.')[0] in('fence','stopsign','stop')]
if NEARONLY is not None:
    for o in bpy.data.objects:
        if o.type=='MESH' and near(o)!=bool(NEARONLY):setattr(o,*(('hide_render',True) if NEARONLY else ('visible_camera',False)))
    if NEARONLY:sc.render.film_transparent=True
suf={None:'',0:'-far',1:'-near'}[NEARONLY]
for n in names:
    at,brg,pitch,hfov,w,h=C[n];d=Vector((math.sin(R(brg))*math.cos(R(pitch)),math.cos(R(brg))*math.cos(R(pitch)),math.sin(R(pitch))))
    cam.matrix_world=Matrix.Translation(at)@d.to_track_quat('-Z','Y').to_matrix().to_4x4();cd.angle=R(hfov);sc.render.resolution_x,sc.render.resolution_y=int(w*scale),int(h*scale);sc.render.filepath=f'{out}/{n}{suf}.exr';bpy.ops.render.render(write_still=True);print('shot',n,flush=True)
