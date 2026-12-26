# Rain on a tram window: beads that sit, beads that run and leave a track. A height map a frame.
from kit import *
from scipy import ndimage as N
import os
W0,Hh=1.05,.98;PX=1000
def make(n=116):
    r=np.random.default_rng(8);w,h=int(W0*PX),int(Hh*PX);yy,xx=np.mgrid[0:h,0:w].astype('f');os.makedirs(TEX+'drop',exist_ok=True)
    def bead(H,x,y,R,sq=1.,hh=1.):
        k=int(R*1.9)+3;x0,x1,y0,y1=max(0,int(x)-k),min(w,int(x)+k),max(0,int(y)-k),min(h,int(y)+k)
        if x1<=x0 or y1<=y0:return
        X=xx[y0:y1,x0:x1]-x;Y=yy[y0:y1,x0:x1]-y;a=np.arctan2(Y,X);rr=R*(1+.10*np.sin(a*2+x)+.07*np.sin(a*3+y));Y=np.where(Y<0,Y/(1.35*sq),Y);d=np.hypot(X,Y)/rr;H[y0:y1,x0:x1]=np.maximum(H[y0:y1,x0:x1],np.sqrt(np.clip(1-d*d,0,1))*R*.55*hh)
    still=np.zeros((h,w),'f')
    for R,c in((1.5,2300),(2.5,900),(4.2,420),(6.8,170),(10.5,52)):
        for _ in range(c):bead(still,r.uniform(0,w),r.uniform(0,h),R*r.uniform(.7,1.3))
    runs=[];
    for i in range(17):
        x=r.uniform(0,w);R=r.uniform(5.5,9);t0=r.uniform(-110,100);y=-20 if t0>0 else r.uniform(-20,h*.4);p=[];v=0;vx=0
        for f in range(-110,n+1):
            if f>=t0:
                if r.random()<.05:v*=.15
                v=min(v+r.uniform(0,1.3),r.uniform(6,15));vx=.8*vx+r.normal(.25,.55);y+=v;x+=vx*min(1,v/5)
            p.append((x,y))
        runs.append((R,np.array(p)))
    track=np.zeros((h,w),'f');cur=still.copy();wetl=np.zeros((h,w),'f')
    for f in range(-110,n):
        j=f+110
        for R,p in runs:
            (xa,ya),(xb,yb)=p[max(0,j-1)],p[j];s=max(1,int(yb-ya))
            for q in range(s):
                x=xa+(xb-xa)*q/s;y=ya+(yb-ya)*q/s;yi=int(y)
                if 0<=yi<h:
                    a,b=max(0,int(x-R*.95)),min(w,int(x+R*.95));cur[yi,a:b]*=.12;wetl[yi,a:b]=np.maximum(wetl[yi,a:b],.9*np.sqrt(np.clip(1-((xx[yi,a:b]-x)/(R*.8))**2,0,1)))
                    if r.random()<.035:bead(cur,x+r.normal(0,1.),y,r.uniform(1.4,3.2),1.4)
        wetl*=.965
        if j%2==0:
            for _ in range(2):bead(cur,r.uniform(0,w),r.uniform(0,h),r.uniform(1.3,3.6))
        if f>=0:
            H=cur+N.gaussian_filter1d(wetl,11,axis=0)*.55
            for R,p in runs:bead(H,*p[j],R,1.7)
            H=N.gaussian_filter(H,.75);save=np.clip(H/7.,0,1);from PIL import Image;Image.fromarray((save*65535).astype('uint16')).save(TEX+f'drop/d{f:03d}.png')
def setup(Mat,Build,plain,root):
    if not os.path.exists(TEX+'drop/d115.png'):make()
    m=Mat('drops');uv=m.n('ShaderNodeTexCoord').outputs['UV'];t=m.tex('drop/d000.png',uv,True,'EXTEND');t.name='drops';h=t.outputs[0];nrm=m.bump(h,.0085,1.);mask=m.ramp(h,.012,.05)
    fog=m.n('ShaderNodeBsdfDiffuse',Color=(.35,.35,.35));wet=m.n('ShaderNodeBsdfRefraction',Color=(1,1,1),Roughness=0.,IOR=1.30,Normal=nrm);sp=m.n('ShaderNodeBsdfGlossy',Color=(1,1,1),Roughness=.03,Normal=nrm);fr=m.n('ShaderNodeFresnel',IOR=1.33,Normal=nrm)
    drop=m.n('ShaderNodeMixShader',_0=fr.outputs[0],_1=wet.outputs[0],_2=sp.outputs[0]);clear=m.n('ShaderNodeMixShader',_0=.02,_1=m.n('ShaderNodeBsdfTransparent',Color=(.93,.95,.95)).outputs[0],_2=fog.outputs[0]);mat=m.end(m.n('ShaderNodeMixShader',_0=mask,_1=clear.outputs[0],_2=drop.outputs[0]))
    objs=[]
    b=Build('pane');b.quad((0,0,0),(W0,0,0),(W0,0,Hh),(0,0,Hh),mat);o=b.obj();o.parent=root;o.location=(1.05+.12+5*1.205+.07,1.112,1.49);objs.append((o,m,t));return objs
def frame(objs,f,tx):
    o,m,t=objs[0];t.image=image(f'drop/d{min(115,f):03d}.png',True);u=None
