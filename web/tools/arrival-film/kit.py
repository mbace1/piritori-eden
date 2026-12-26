# Small tools for building in Blender from numbers. x along the street, y across, z up; metres.
import bpy, math, os, json, numpy as np
from mathutils import Vector, Matrix, Euler
HERE=os.path.dirname(os.path.abspath(__file__));TEX=HERE+'/tex/'
_img={}
def image(name,data=False):
    k=(name,data)
    if k not in _img:
        im=bpy.data.images.load(TEX+name,check_existing=False);im.colorspace_settings.name='Non-Color' if data else 'sRGB';_img[k]=im
    return _img[k]
def lin(h):
    if isinstance(h,int): h=[(h>>s&255)/255 for s in(16,8,0)]
    return [v/12.92 if v<=.04045 else((v+.055)/1.055)**2.4 for v in h]
class Mat:
    """A material written as nodes, with short names."""
    def __init__(s,name):
        s.m=bpy.data.materials.new(name);s.m.use_nodes=True;s.t=s.m.node_tree;s.t.nodes.clear();s.out=s.n('ShaderNodeOutputMaterial')
    def n(s,kind,**inp):
        o=s.t.nodes.new(kind);props=inp.pop('props',{})
        for k,v in props.items():setattr(o,k,v)
        for k,v in inp.items():
            i=o.inputs[int(k[1:])] if k[0]=='_' and k[1:].isdigit() else o.inputs[k.replace('_',' ')]
            if isinstance(v,bpy.types.NodeSocket):s.t.links.new(v,i)
            else:i.default_value=(list(v)+[1])[:4] if getattr(i,'type','')=='RGBA' and not isinstance(v,(int,float)) and len(v)==3 else v
        return o
    def math(s,op,a,b=0.,c=0.,clamp=False):return s.n('ShaderNodeMath',props=dict(operation=op,use_clamp=clamp),_0=a,_1=b,_2=c).outputs[0]
    def ramp(s,v,a,b,x=0.,y=1.):return s.n('ShaderNodeMapRange',props=dict(interpolation_type='SMOOTHSTEP'),Value=v,From_Min=a,From_Max=b,To_Min=x,To_Max=y).outputs[0]
    def mix(s,f,a,b):
        o=s.t.nodes.new('ShaderNodeMix');o.data_type='RGBA';I=[i for i in o.inputs if i.type=='RGBA'];F=o.inputs[0]
        for i,v in((F,f),(I[0],a),(I[1],b)):
            if isinstance(v,bpy.types.NodeSocket):s.t.links.new(v,i)
            else:i.default_value=v if isinstance(v,(int,float)) else (list(v)+[1])[:4]
        return [q for q in o.outputs if q.type=='RGBA'][0]
    def mul(s,a,b):
        o=s.t.nodes.new('ShaderNodeMix');o.data_type='RGBA';o.blend_type='MULTIPLY';o.inputs[0].default_value=1;I=[i for i in o.inputs if i.type=='RGBA']
        for i,v in((I[0],a),(I[1],b)):
            if isinstance(v,bpy.types.NodeSocket):s.t.links.new(v,i)
            else:i.default_value=(list(v)+[1])[:4]
        return [q for q in o.outputs if q.type=='RGBA'][0]
    def pos(s):return s.n('ShaderNodeNewGeometry').outputs['Position']
    def scaled(s,v,k,off=(0,0,0)):return s.n('ShaderNodeMapping',Vector=v,Scale=k if not isinstance(k,(int,float)) else (k,k,k),Location=off).outputs[0]
    def tex(s,name,vec=None,data=False,ext='REPEAT'):
        o=s.t.nodes.new('ShaderNodeTexImage');o.image=image(name,data);o.extension=ext
        if vec is not None:s.t.links.new(vec,o.inputs[0])
        return o
    def bump(s,h,dist,strength=1.,normal=None):
        k=dict(Height=h,Distance=dist,Strength=strength)
        if normal is not None:k['Normal']=normal
        return s.n('ShaderNodeBump',**k).outputs[0]
    def schlick(s,r0=.045):   # how much a pane mirrors, whichever way it faces
        g=s.n('ShaderNodeNewGeometry');d=s.n('ShaderNodeVectorMath',props=dict(operation='DOT_PRODUCT'),_0=g.outputs['Normal'],_1=g.outputs['Incoming']).outputs[1];return s.math('ADD',r0,s.math('MULTIPLY',1-r0,s.math('POWER',s.math('SUBTRACT',1.,s.math('ABSOLUTE',d)),5.)))
    def bsdf(s,**k):return s.n('ShaderNodeBsdfPrincipled',**k)
    def end(s,sh):s.t.links.new(sh.outputs[0] if hasattr(sh,'outputs') else sh,s.out.inputs[0]);return s.m
def plain(name,color,rough=.5,metal=0.,bump=None,coat=0.,dirt=0.):
    m=Mat(name);c=lin(color) if isinstance(color,int) else color;k=dict(Roughness=rough,Metallic=metal,Coat_Weight=coat,Coat_Roughness=.06)
    if dirt:
        g=m.tex('grime.png',m.scaled(m.n('ShaderNodeTexCoord').outputs['Object'],.45),True);g.projection='BOX';g.projection_blend=.3;c=m.mix(m.math('MULTIPLY',m.math('SUBTRACT',1.,g.outputs[0]),dirt),c,(.012,.010,.008))
    if bump:
        t=m.tex(bump[0],m.scaled(m.n('ShaderNodeTexCoord').outputs['Object'],bump[1]),True);t.projection='BOX';t.projection_blend=.2;k['Normal']=m.bump(t.outputs[0],bump[2])
    return m.end(m.bsdf(Base_Color=c,**k))
def glow(name,color,power,tex=None,ext='EXTEND'):
    m=Mat(name);c=color
    if tex:c=m.mul(m.tex(tex,m.n('ShaderNodeTexCoord').outputs['UV'],ext=ext).outputs[0],color)
    return m.end(m.n('ShaderNodeEmission',Color=c,Strength=power))
def glass(name,tint=(.85,.9,.9),see=.86):
    # a pane: what is behind it shows, what is in front of it shows a little too
    m=Mat(name);f=m.schlick(.05);a=m.n('ShaderNodeBsdfTransparent',Color=[v*see for v in tint]).outputs[0];g=m.n('ShaderNodeBsdfGlossy',Color=(1,1,1),Roughness=.015).outputs[0]
    return m.end(m.n('ShaderNodeMixShader',_0=f,_1=a,_2=g))

class Build:
    """Gathers boxes and shapes into one mesh, a slot for each material."""
    def __init__(s,name):s.name=name;s.v=[];s.f=[];s.mi=[];s.uv=[];s.mats=[];s.sm=[];s.M=Matrix.Identity(4);s.k=0
    def slot(s,m):
        if m not in s.mats:s.mats.append(m)
        return s.mats.index(m)
    def poly(s,pts,faces,mat,uvs=None,smooth=False):
        M=np.array(s.M);p=np.asarray(pts,float);p=p@M[:3,:3].T+M[:3,3];base=s.k;s.v.append(p);s.k+=len(p);i=s.slot(mat);flip=np.linalg.det(M[:3,:3])<0
        for j,f in enumerate(faces):
            f=list(f);u=[uvs[q] if uvs is not None and len(uvs)==len(p) else (0,0) for q in f]
            if flip:f=f[::-1];u=u[::-1]
            s.f.append([base+q for q in f]);s.mi.append(i);s.sm.append(smooth);s.uv.extend(u)
    def box(s,x0,x1,y0,y1,z0,z1,mat):
        p=[(x,y,z) for z in(z0,z1) for y in(y0,y1) for x in(x0,x1)];s.poly(p,[(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)],mat)
    def quad(s,a,b,c,d,mat):s.poly([a,b,c,d],[(0,1,2,3)],mat,[(0,0),(1,0),(1,1),(0,1)])
    def grid(s,P,mat,wrap=False,uv=None,smooth=True):      # P[i][j] points
        P=np.asarray(P,float);a,b=P.shape[:2];F=[]
        for i in range(a-1):
            for j in range(b if wrap else b-1):J=(j+1)%b;F.append((i*b+j,i*b+J,(i+1)*b+J,(i+1)*b+j))
        s.poly(P.reshape(-1,3),F,mat,None if uv is None else np.asarray(uv).reshape(-1,2),smooth)
    def turned(s,prof,at,mat,seg=20,axis='z'):
        a=np.arange(seg)/seg*2*np.pi;P=[]
        for r,h in prof:
            c=np.stack([np.cos(a)*r,np.sin(a)*r,np.full(seg,h)],-1)
            if axis=='x':c=c[:,[2,0,1]]
            if axis=='y':c=c[:,[1,2,0]]
            P.append(c+np.array(at))
        s.grid(P,mat,True)
    def pipe(s,path,r,mat,seg=8):
        p=np.asarray(path,float);t=np.gradient(p,axis=0);t/=np.linalg.norm(t,axis=1)[:,None];up=np.array([0,0,1.]) if abs(t[0][2])<.9 else np.array([1.,0,0]);P=[];n=np.cross(t[0],up);n/=np.linalg.norm(n)
        a=np.arange(seg)/seg*2*np.pi;rs=np.broadcast_to(r,len(p))
        for q,d,k in zip(p,t,rs):
            n=n-d*(n@d);n/=np.linalg.norm(n);b=np.cross(d,n);P.append(q+k*(np.cos(a)[:,None]*n+np.sin(a)[:,None]*b))
        s.grid(P,mat,True)
    def obj(s,bevel=0,seg=2,link=True):
        me=bpy.data.meshes.new(s.name);v=np.concatenate(s.v);me.from_pydata(v.tolist(),[],s.f)
        for m in s.mats:me.materials.append(m)
        me.polygons.foreach_set('material_index',s.mi);me.polygons.foreach_set('use_smooth',s.sm);u=me.uv_layers.new(name='UVMap');u.data.foreach_set('uv',np.asarray(s.uv,'f').ravel());me.update()
        o=bpy.data.objects.new(s.name,me)
        if link:bpy.context.scene.collection.objects.link(o)
        if bevel:b=o.modifiers.new('b','BEVEL');b.width=bevel;b.segments=seg;b.limit_method='ANGLE';b.angle_limit=.7;b.harden_normals=False
        return o
def put(o,M):
    q=bpy.data.objects.new(o.name,o.data);q.matrix_world=M
    for m in o.modifiers:
        n=q.modifiers.new(m.name,m.type)
        if m.type=='BEVEL':n.width=m.width;n.segments=m.segments;n.limit_method=m.limit_method;n.angle_limit=m.angle_limit
    bpy.context.scene.collection.objects.link(q);return q
def light(kind,at,color,power,size=.1,to=None,**k):
    l=bpy.data.lights.new('l',kind);l.color=color;l.energy=power
    if kind=='AREA':l.size=size
    elif kind!='SUN':l.shadow_soft_size=size
    for a,b in k.items():setattr(l,a,b)
    o=bpy.data.objects.new('l',l);o.location=at
    if to is not None:o.rotation_euler=(Vector(to)-Vector(at)).to_track_quat('-Z','Y').to_euler()
    bpy.context.scene.collection.objects.link(o);return o
SODIUM=(1.,.50,.16);WARM=(1.,.70,.40);COOL=(.62,.80,1.)
