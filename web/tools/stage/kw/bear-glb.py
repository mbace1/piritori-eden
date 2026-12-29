# bear.py's field as a light glb for the fight: its own normals, its shade and grain in the points' colours.   python bear-glb.py art/v3/environment3d/bear-landmark-v02.glb   (numpy scikit-image fast-simplification)
import sys,json,struct,numpy as np;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)));import bear
from skimage import measure;import fast_simplification as fs
s=.02;ax=[np.arange(a,b,s,'f4') for a,b in((-1.1,1.1),(-.64,.64),(-.08,1.75))]
V=np.stack([bear.sdf(np.stack(np.meshgrid(x,ax[1],ax[2],indexing='ij'),-1))[0] for x in ax[0]])
v,f,_,_=measure.marching_cubes(V,0,spacing=(s,)*3);v=v+np.array([a[0] for a in ax]);f=f[:,::-1]
v,f=fs.simplify(v.astype('f4'),f.astype('i4'),target_count=int((sys.argv+[8600])[2]));v=v.astype('f4')
sd=lambda p:bear.sdf(p[None].astype('f4'))[0]
def grad(p,h=.008):
    g=np.stack([sd(p+e*h)-sd(p-e*h) for e in np.eye(3,dtype='f4')],1);return g/(np.linalg.norm(g,axis=1,keepdims=True)+1e-9)
n=grad(v)
t=v[f];fn=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0])
if (fn*n[f].mean(1)).sum()<0:f=f[:,::-1]
ao=np.clip(sum(sd(v+n*j)/j for j in(.05,.15,.3))/3,0,1);r=np.random.default_rng(3).normal(0,1,len(v))
c=np.array([[.62,.40,.34]])*(.34+.66*ao)[:,None]*(1+.07*r)[:,None];c=np.clip(c,0,1)
lin=np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4);c8=np.concatenate([np.round(lin*65535).astype('u2'),np.full((len(v),1),65535,'u2')],1)
to=lambda q:np.stack([q[:,0],q[:,2],-q[:,1]],1).astype('<f4');P,N=to(v),to(n);I=f.astype('<u2' if len(v)<65536 else '<u4')
chunks=[P.tobytes(),N.tobytes(),c8.astype('<u2').tobytes(),I.tobytes()];off=0;bv=[]
for i,b in enumerate(chunks):bv.append(dict(buffer=0,byteOffset=off,byteLength=len(b),target=34963 if i==3 else 34962));off+=len(b)+(-len(b)%4)
raw=b''.join(b+b'\0'*(-len(b)%4) for b in chunks)
g=dict(asset=dict(version='2.0',generator='web/tools/stage/kw/bear-glb.py'),scene=0,scenes=[dict(nodes=[0])],nodes=[dict(mesh=0,name='karhupuisto-bear')],materials=[dict(name='granite',pbrMetallicRoughness=dict(metallicFactor=0,roughnessFactor=.8))],
 meshes=[dict(primitives=[dict(attributes=dict(POSITION=0,NORMAL=1,COLOR_0=2),indices=3,material=0)])],bufferViews=bv,buffers=[dict(byteLength=len(raw))],
 accessors=[dict(bufferView=0,componentType=5126,count=len(v),type='VEC3',min=P.min(0).tolist(),max=P.max(0).tolist()),dict(bufferView=1,componentType=5126,count=len(v),type='VEC3'),dict(bufferView=2,componentType=5123,normalized=True,count=len(v),type='VEC4'),dict(bufferView=3,componentType=5123 if I.dtype==np.dtype('<u2') else 5125,count=I.size,type='SCALAR')])
j=json.dumps(g,separators=(',',':')).encode();j+=b' '*(-len(j)%4)
open(sys.argv[1],'wb').write(struct.pack('<III',0x46546c67,2,28+len(j)+len(raw))+struct.pack('<II',len(j),0x4e4f534a)+j+struct.pack('<II',len(raw),0x4e4942)+raw)
print(len(f),'triangles',len(v),'points',P.min(0),P.max(0))
