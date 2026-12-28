# the drawing pass: a rendered place becomes a drawing that a drawn person can stand in.  python style.py in.exr out.png [line=2.2]
import sys,os,json,numpy as np,cv2,OpenEXR
HERE=os.path.dirname(os.path.abspath(__file__))
def load(p):
    ch={}
    with OpenEXR.File(p,separate_channels=True) as f:
        for q in f.parts:
            for k,v in q.channels.items():ch[k]=v.pixels
    g=lambda n,c:np.stack([ch[[k for k in ch if k.endswith(n+'.'+x)][0]] for x in c],-1).astype('f4')
    z=[k for k in ch if k.endswith('.Z') and 'Depth' in k or k.endswith('Depth.V')][0]
    return dict(c=g('Combined','RGB'),a=g('Diffuse Color','RGB') if any('Diffuse Color' in k for k in ch) else g('DiffCol','RGB'),n=g('Normal','XYZ'),z=ch[z].astype('f4'),m=ch[[k for k in ch if 'Material' in k or 'IndexMA' in k][0]].astype('f4'),al=ch[[k for k in ch if k.endswith('Combined.A')][0]].astype('f4'),keys=list(ch))
def srgb(x):return np.where(x<.0031308,x*12.92,1.055*np.clip(x,1e-6,None)**(1/2.4)-.055)
def lin(x):return np.where(x<.04045,x/12.92,((x+.055)/1.055)**2.4)
def noise(h,w,s,seed):
    r=np.random.default_rng(seed);n=r.standard_normal((int(h/s)+3,int(w/s)+3)).astype('f4');return cv2.resize(n,(int((n.shape[1])*s),int(n.shape[0]*s)),interpolation=cv2.INTER_CUBIC)[:h,:w]
def draw(p,line=1.7,ex=1.9,seed=1,parts=False,mats='mats'):
    D=load(p);LV=json.load(open(HERE+f'/px/{mats}.json'));c,z,n,a=D['c']*ex,D['z'],D['n'],D['a'];H,W=z.shape;u=W/540   # u: size of the hand relative to a phone-wide picture
    c=c/(1+np.clip(c.max(-1,keepdims=True)-.75,0,None)*.75);s=np.clip(srgb(np.clip(c,0,1)),0,1).astype('f4')
    # flat colour: smooth inside, sharp at the edges
    f=cv2.ximgproc.rollingGuidanceFilter((s*255).astype('f4'),d=-1,sigmaColor=16,sigmaSpace=2.2*u,numOfIter=3)/255
    lab=cv2.cvtColor(f.astype('f4'),cv2.COLOR_RGB2LAB);L=lab[...,0]
    st=8.;q=L/st;fr=q-np.floor(q);e=np.clip((fr-.5)/.34+.5,0,1);e=e*e*(3-2*e);L2=(np.floor(q)+e)*st;lab[...,0]=L*.35+L2*.65
    lab[...,0]=np.clip((lab[...,0]-6)*1.10+3,0,100);lab[...,1:]*=1.16;f=np.clip(cv2.cvtColor(lab,cv2.COLOR_LAB2RGB),0,1)
    # ink: where depth, facing or paint jumps
    zz=np.clip(z,.1,400);iz=1/zz
    def lap(x,d):k=cv2.copyMakeBorder(x,d,d,d,d,cv2.BORDER_REPLICATE);return np.maximum(np.abs(k[d:-d,2*d:]+k[d:-d,:-2*d]-2*x),np.abs(k[2*d:,d:-d]+k[:-2*d,d:-d]-2*x))
    def dif(x,d):
        k=cv2.copyMakeBorder(x,d,d,d,d,cv2.BORDER_REPLICATE);t=lambda y:np.sqrt(((y-x)**2).sum(-1)) if x.ndim==3 else np.abs(y-x);return np.maximum(t(k[d:-d,2*d:]),t(k[2*d:,d:-d]))
    ed=np.clip((lap(iz,1)/iz-.035)/.05,0,1);en=np.clip((dif(n,1)-.35)/.3,0,1);la=cv2.cvtColor(np.clip(srgb(a),0,1).astype('f4'),cv2.COLOR_RGB2LAB);em=(dif(D['m'],1)>.5)*np.clip((dif(la,1)-9)/14,0,1)
    sky=z>390;far=np.clip(1-(np.log(zz)-np.log(7))/(np.log(150)-np.log(7)),.0,1)
    k=np.maximum(np.maximum(ed,en*.85),em*.75).astype('f4')
    soft=np.isin(np.round(D['m']),[i for n,i in LV.items() if n.startswith(('leaf','oak')) or n in('rail','gap','wire','paint','granit1','granit2','granit3')]).astype('u1');k*=1-cv2.dilate(soft,np.ones((3,3),'u1'))*.93
    gl=np.isin(np.round(D['m']),[i for n,i in LV.items() if n in('doorglass','gbrick','gsett','gasph','gslab','gslab2')]).astype('f4')
    k*=1-gl*cv2.dilate((dif(D['m'],1)>.5).astype('u1'),np.ones((3,3),'u1')).__eq__(0)*1.0
    # thickness by distance: near things get a fat pen
    small=np.isin(np.round(D['m']),[i for n,i in LV.items() if n.startswith(('rec','card')) or n in('jbase','hallred','wirew','cardgreen','paperw')]).astype('u1')
    small|=(np.isin(np.round(D['m']),[i for n,i in LV.items() if n.startswith(('manila','envtop','till'))])&(z>1.9)).astype('u1');fine=k*small;k=k*(1-small)   # a model on a table is drawn with the thin pen
    out=np.zeros_like(k);wob=noise(H,W,26*u,seed)*.16+.94
    for w0,lo,hi in((1.5,0,.30),(2.3,.30,.62),(3.4,.62,1.01)):
        r=w0*u*line/2.2;band=((far>=lo)&(far<hi)&~sky).astype('f4');kk=k*band;R=int(np.ceil(r))+1;y,x=np.mgrid[-R:R+1,-R:R+1];ker=np.clip(r/2+.5-np.sqrt(x*x+y*y),0,1).astype('f4')
        dl=cv2.dilate(kk,(ker>.05).astype('u1')) if r<1.2 else np.clip(cv2.filter2D(kk,-1,ker/ker.max()),0,1);out=np.maximum(out,dl)
    if small.any():
        g_=np.array([[.35,.6,.35],[.6,1,.6],[.35,.6,.35]],'f4') if u>1.6 else np.array([[0,.25,0],[.25,1,.25],[0,.25,0]],'f4');near_=np.clip((2.9-zz)/1.7,.30,1.);out=np.maximum(out,np.clip(cv2.filter2D(fine,-1,g_),0,.95)*near_)
    ink=np.clip(cv2.GaussianBlur(out,(0,0),.45*u)*1.25*wob,0,1)*(.42+.58*far)
    ic=np.array([.055,.06,.075],'f4');g=f*(1-ink[...,None])+(f*.16+ic*.84)*ink[...,None]
    # air: the far end paler; then the paper
    pap=noise(H,W,1.3,7)*.007+noise(H,W,5*u,8)*.006+noise(H,W,60*u,9)*.008;g=np.clip(g*(1+pap[...,None]*1.6)+pap[...,None]*.35,0,1)
    return (g,D) if parts else g
if __name__=='__main__':
    g=draw(sys.argv[1],float(sys.argv[3]) if len(sys.argv)>3 else 1.7);cv2.imwrite(sys.argv[2],(g[...,::-1]*255+.5).astype('u1'))
