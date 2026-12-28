# The granite bear on its anthill (after Jussi Mantynen, 1931), carved as one signed-distance field.
# X forward (where the head hangs), Y its left, Z up, metres, z=0 on top of the plinth.   preview: python bear.py view out.png ; mesh: python bear.py mesh out.npz
import sys,numpy as np
A=lambda *v:np.array(v,'f4')
def ell(p,c,r,R=None):
    q=p-A(*c)
    if R is not None:q=q@R.astype('f4')
    r=A(*r);k0=np.linalg.norm(q/r,axis=-1);k1=np.linalg.norm(q/(r*r),axis=-1);return k0*(k0-1)/np.maximum(k1,1e-6)
def cone(p,a,b,ra,rb):         # a limb: round cone from a to b
    a,b=A(*a),A(*b);ba=b-a;pa=p-a;h=np.clip(pa@ba/(ba@ba),0,1);return np.linalg.norm(pa-h[...,None]*ba,axis=-1)-(ra+(rb-ra)*h)
def fcone(p,a,b,ra,rb,sq,ax):  # the same, flattened along ax by sq
    ax=A(*ax);ax/=np.linalg.norm(ax);s=lambda q:q+(q@ax)[...,None]*ax*(1/sq-1);return cone(s(p),s(A(*a)),s(A(*b)),ra,rb)*sq**.5
def box(p,c,h,R,r):
    q=np.abs((p-A(*c))@R.astype('f4'))-A(*h)+r;return np.linalg.norm(np.maximum(q,0),axis=-1)+np.minimum(q.max(-1),0)-r
def U(a,b,k):h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)
def S(a,b,k):return -U(-a,b,k)      # a without b
def I(a,b,k):return -U(-a,-b,k)
def plane(p,at,n):n=A(*n);n/=np.linalg.norm(n);return (p-A(*at))@n     # inside where negative
def rot(ax,d):
    d=np.radians(d);c,s=np.cos(d),np.sin(d);return np.array(dict(x=[[1,0,0],[0,c,-s],[0,s,c]],y=[[c,0,s],[0,1,0],[-s,0,c]],z=[[c,-s,0],[s,c,0],[0,0,1]])[ax])
def sdf(p):
    p=p.astype('f4');m=p*A(1,-1,1)
    # trunk: rump, barrel, chest under one long arch
    d=ell(p,(-.42,0,.83),(.45,.44,.50));d=U(d,ell(p,(-.10,0,1.00),(.62,.45,.47),rot('y',-20)),.10);d=U(d,ell(p,(.18,0,1.10),(.40,.44,.40)),.10)
    # hind legs, columns that widen upwards, feet
    for q,dx in((p,.0),(m,.10)):
        leg=U(cone(q,(-.52+dx,-.24,.62),(-.62+dx,-.27,.10),.31,.215),ell(q,(-.52+dx,-.29,.07),(.30,.17,.14)),.06);d=U(d,leg,.07)
    # neck and the hanging head
    n=cone(p,(.22,-.02,1.17),(.50,-.05,.93),.36,.30);d=U(d,n,.10)
    H=rot('z',-8)@rot('y',68);hc=A(.52,-.09,.78)
    skull=ell(p,hc,(.30,.255,.245),H);muz=cone(p,(.545,-.11,.66),(.50,-.13,.40),.165,.105);head=U(skull,muz,.09)
    head=U(head,ell(p,(.50,-.12,.36),(.085,.085,.07)),.05)
    d=U(d,head,.035)
    for q,e in((p,(.70,-.235,.93)),(p,(.76,.10,.95))):
        ear=S(ell(q,e,(.095,.075,.095)),ell(q,(e[0]+.125,e[1]-.02,e[2]-.03),(.06,.035,.055)),.05);d=U(d,ear,.05)
    # shoulder blades: a flat-topped block that rides above the back
    sh=box(p,(.16,-.04,1.45),(.185,.165,.13),rot('y',7),.085);d=U(d,sh,.13)
    # the near arm: shoulder, elbow cuff, forearm to the paw on the mound
    arm=fcone(p,(.12,-.30,1.12),(.16,-.36,.62),.27,.20,.80,(0,1,0));fore=fcone(p,(.20,-.33,.60),(.56,-.30,.13),.175,.125,.9,(0,1,0));paw=ell(p,(.61,-.29,.10),(.17,.15,.11),rot('y',25))
    fore=U(fore,paw,.05);d=U(d,arm,.045);d=U(d,fore,.022)
    # the far arm, straight down
    a2=U(fcone(p,(.12,.30,1.05),(.06,.30,.40),.27,.17,.85,(0,1,0)),U(cone(p,(.06,.29,.42),(.10,.27,.10),.165,.135),ell(p,(.17,.27,.07),(.20,.14,.09)),.05),.03);d=U(d,a2,.05)
    # what is cut away: the belly arch
    # anthill
    mound=ell(p,(.38,-.02,-.04),(.44,.40,.22));d=U(d,mound,.02)
    return np.maximum(d,-p[...,2]-.03)
def shade(view,W=520,HH=560,az=None):
    az,el,dist,f,tx,tz=dict(plate=(-76,2,7.,2.35,.0,.8),left=(90,2,7.,2.35,.0,.8),front=(8,4,7,2.35,0,.8),back=(180,4,7,2.35,0,.8),q1=(-35,6,7,2.35,0,.8),q2=(40,6,7,2.35,0,.8),q3=(130,6,7,2.35,0,.8),q4=(-130,6,7,2.35,0,.8),head=(-60,4,7,5.5,.35,.75))[view]
    a,e=np.radians(az),np.radians(el);fw=-A(np.cos(a)*np.cos(e),np.sin(a)*np.cos(e),np.sin(e));o=A(tx,0,tz)-fw*dist;r=np.cross(fw,[0,0,1]);r/=np.linalg.norm(r);u=np.cross(r,fw)
    y,x=np.mgrid[0:HH,0:W];x=(x-W/2)/W;y=(HH/2-y)/W;D=fw*f+x[...,None]*r+y[...,None]*u;D=(D/np.linalg.norm(D,axis=-1,keepdims=True)).astype('f4').reshape(-1,3);t=np.full(len(D),dist-1.7,'f4');live=np.arange(len(D))
    for i in range(70):
        s=sdf(o+D[live]*t[live][:,None]);t[live]+=s*.8;live=live[(s>.0012)&(t[live]<dist+2)]
        if not len(live):break
    hit=t<dist+1.9;P=(o+D*t[:,None])[hit];N=np.zeros_like(P);h=.004
    for k in range(3):q=np.zeros(3,'f4');q[k]=h;N[:,k]=sdf(P+q)-sdf(P-q)
    N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9;ao=np.clip(sum(sdf(P+N*j)/j for j in(.05,.15,.3))/3,0,1);L=A(-.3,-.5,1.);L/=np.linalg.norm(L)
    v=(.25+.55*(N[:,2]*.5+.5)+.35*np.clip(N@L,0,1))*(.35+.65*ao);im=np.full((HH*W,3),225.);im[hit]=np.clip(v,0,1)[:,None]*A(205,175,165);return im.reshape(HH,W,3).astype('u1')
if __name__=='__main__':
    import cv2
    if sys.argv[1]=='mesh':
        from skimage import measure
        s=.0115;ax=[np.arange(a,b,s,'f4') for a,b in((-1.05,1.05),(-.62,.62),(-.06,1.75))];V=np.stack([sdf(np.stack(np.meshgrid(x,ax[1],ax[2],indexing='ij'),-1))[0] for x in ax[0]])
        v,f,n,_=measure.marching_cubes(V,0,spacing=(s,)*3);v+=[a[0] for a in ax];np.savez_compressed(sys.argv[2],v=v.astype('f4'),f=f[:,::-1].astype('i4'));print(v.shape,f.shape,v.min(0),v.max(0))
    else:cv2.imwrite(sys.argv[2],np.concatenate([shade(v) for v in sys.argv[1].split(',')],1)[...,::-1])
