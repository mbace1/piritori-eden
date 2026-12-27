# python finish.py <indir> <outdir> [frames...]  - light in, film out: air, rain, breath, lens, print.
import sys,os,json,glob,math,numpy as np,OpenEXR
from scipy import ndimage as N
from PIL import Image,ImageDraw
from concurrent.futures import ProcessPoolExecutor
def read(p):
    ch={}
    with OpenEXR.File(p,separate_channels=True) as f:
        for q in f.parts:
            for k,v in q.channels.items():ch[k]=v.pixels
    c=[k for k in ch if '.Combined.' in k];pre=c[0].rsplit('.',1)[0];rgb=np.stack([ch[pre+'.'+q] for q in 'RGB'],-1).astype('f4');m=[k for k in ch if 'Mist' in k][0];return rgb,ch[m].astype('f4')*200
IN=np.array([[.856627153315983,.0951212405381588,.0482516061458583],[.137318972929847,.761241990602591,.101439036467562],[.11189821299995,.0767994186031903,.811302368396859]])
OUT=np.array([[1.1271005818144368,-.11060664309660323,-.016493938717834573],[-.1413297634984383,1.157823702216272,-.016493938717834257],[-.14132976349843826,-.11060664309660294,1.2519364065950405]])
def agx(c,punch=1.24,sat=1.22):
    c=np.maximum(c,1e-10)@IN.T;c=np.clip((np.log2(c)+12.47393)/(4.026069+12.47393),0,1);x2=c*c;x4=x2*x2;c=15.5*x4*x2-40.14*x4*c+31.96*x4-6.868*x2*c+.4298*x2+.1191*c-.00232
    c=np.clip(c,0,1)**punch;l=c@np.array([.2126,.7152,.0722]);c=l[...,None]+(c-l[...,None])*sat;return np.clip(c@OUT.T,0,1)        # display values
def calm(d):
    # through glass the distance is a lottery: some rays stop at the pane, some do not. There, take the common answer.
    # Some give no answer at all (nought): those take their nearest neighbour's first, or the haze has holes in it.
    lost=d<.05
    if lost.any():i=N.distance_transform_edt(lost,return_distances=False,return_indices=True);d=d[tuple(i)]
    m3=N.median_filter(d,3);noisy=N.gaussian_filter((np.abs(d-m3)>.04*m3+.05).astype('f4'),2.2)>.16
    if not noisy.any():return d
    m=N.gaussian_filter(N.median_filter(d,11),1.5);k=np.clip(N.gaussian_filter(noisy.astype('f4'),1.)*1.6,0,1);return d*(1-k)+m*k
def rays(J,w,h):
    M=np.array(J['cam']);f=J['lens']/J['sw']*w;x=(np.arange(w)+.5-w/2)/f;y=(h/2-np.arange(h)-.5)/f;d=np.stack(np.broadcast_arrays(x[None],y[:,None],np.float64(-1)),-1);n=np.linalg.norm(d,axis=-1);return M,f,(d@M[:3,:3].T)/n[...,None],n
def hull(J,D,o):
    """How far it is to the tram's near side, glass or not. Between the panes the street's haze has no business."""
    a=np.linspace(0,np.pi/2,14);e=2/2.75;q=np.stack([1.05*(1-np.cos(a)**e),1.15*np.sin(a)**e],1);q=np.concatenate([q,[[13.5-1.05,1.15]]])*[1,.93]+[J['tram']+.09,0];best=np.full(D.shape[:2],1e3)
    for u,v in zip(q[:-1],q[1:]):
        n=np.array([v[1]-u[1],u[0]-v[0]]);den=D[...,0]*n[0]+D[...,1]*n[1];t=((u-o[:2])@n)/np.where(np.abs(den)<1e-9,1e-9,den);s=((o[0]+t*D[...,0]-u[0])*(v[0]-u[0])+(o[1]+t*D[...,1]-u[1])*(v[1]-u[1]))/((v-u)@(v-u));z=o[2]+t*D[...,2]
        best=np.where((t>.05)&(s>=-1e-6)&(s<=1+1e-6)&(z>.40)&(z<2.72)&(t<best),t,best)
    return best
def air(rgb,dist,J,D,o,dens):
    """Each lamp lights the air between us and what we see: the integral has an exact answer."""
    s=max(1,rgb.shape[1]//640);Ds=D[::s,::s];L=np.minimum(dist[::s,::s],160);add=np.zeros(Ds.shape,'f4')
    for l in J['lamps']:
        p=np.array(l['p'])-o;b=Ds@p;h=np.sqrt(np.maximum(p@p-b*b,.05**2+0*b));a=(np.arctan((L-b)/h)+np.arctan(b/h))/h;add+=(a*l['k'])[...,None]*np.array(l['c'],'f4')
    add*=dens*.25;h_,w_=rgb.shape[:2];add=np.stack([N.zoom(add[...,c],(h_/add.shape[0],w_/add.shape[1]),order=1) for c in range(3)],-1) if s>1 else add
    t=np.exp(-dist[...,None]*np.array([.0125,.0118,.0108])*.46);amb=np.array([.0046,.0086,.0165]);return rgb*t+amb*(1-t)+add
def splat(img,x,y,c):
    h,w=img.shape[:2];xi=np.floor(x-.5).astype(int);yi=np.floor(y-.5).astype(int);fx=x-.5-xi;fy=y-.5-yi
    for dx,dy,k in((0,0,(1-fx)*(1-fy)),(1,0,fx*(1-fy)),(0,1,(1-fx)*fy),(1,1,fx*fy)):
        X,Y=xi+dx,yi+dy;ok=(X>=0)&(Y>=0)&(X<w)&(Y<h);i=Y[ok]*w+X[ok]
        for q in range(3):img[...,q]+=np.bincount(i,(c[:,q]*k)[ok],minlength=w*h).reshape(h,w)
def lit(P,J,o,back=True):
    e=np.zeros((len(P),3));v=P-o;v/=np.linalg.norm(v,axis=1)[:,None]
    for l in J['lamps']:
        q=np.array(l['p'])-P;r2=(q*q).sum(1)+.25;u=q/np.sqrt(r2)[:,None];g=(u*v).sum(1);ph=.35+2.6*np.clip(g,0,1)**3 if back else 1.
        if l.get('head'):ph=ph*np.clip(-u[:,0]*-1,0,1)**0*np.where(u[:,0]>0,np.clip(u[:,0],0,1)**6*3,.05)
        e+=(l['k']*ph/r2)[:,None]*np.array(l['c'])
    return e
def rain(rgb,dist,J,M,f,fr,seed,amount,inside=False):
    """Drops fall 8 m/s through the light. Each is a line as long as the shutter was open."""
    h,w=rgb.shape[:2];o=M[:3,3];R=M[:3,:3];g=np.random.default_rng(seed);V=np.array([-1.1,-.35,-8.2]);t=fr/24;near=[];layer=np.zeros_like(rgb);lay2=np.zeros_like(rgb)
    for box,n,wid in((np.array([7.,7.,7.]),2600,1.),(np.array([26.,26.,13.]),15000,.55),(np.array([64.,64.,22.]),26000,.3)):
        n=int(n*amount);p0=g.uniform(0,1,(n,3))*box;sp=g.uniform(.86,1.14,n)[:,None];dv=g.normal(0,[.20,.20,.0],(n,3));wt=np.exp(g.normal(-.12,.5,n))[:,None];p=p0+(V*sp+dv)*t;c=o+R@np.array([0,0,-1.])*box[0]*.42;c[2]=box[2]/2-.0;P=(p-c+box/2)%box+c-box/2;ok=P[:,2]>.05;P=P[ok];sp=sp[ok];dv=dv[ok];wt=wt[ok]
        L=1/24*.42;a=P;b=P+(V*sp+dv)*L;q=(a-o)@R;q2=(b-o)@R;ok=(q[:,2]<-.35)&(q2[:,2]<-.35);q,q2,a,wt=q[ok],q2[ok],a[ok],wt[ok];X=lambda q:(w/2+f*q[:,0]/-q[:,2],h/2-f*q[:,1]/-q[:,2]);x0,y0=X(q);x1,y1=X(q2);on=(np.maximum(x0,x1)>-20)&(np.minimum(x0,x1)<w+20)&(np.maximum(y0,y1)>-20)&(np.minimum(y0,y1)<h+20);x0,y0,x1,y1,q,a,wt=x0[on],y0[on],x1[on],y1[on],q[on],a[on],wt[on];z=np.linalg.norm(q,axis=1)
        mx,my=np.clip(((x0+x1)/2).astype(int),0,w-1),np.clip(((y0+y1)/2).astype(int),0,h-1);vis=z<dist[my,mx];x0,y0,x1,y1,z,a,wt=x0[vis],y0[vis],x1[vis],y1[vis],z[vis],a[vis],wt[vis]
        E=(lit(a,J,o)+.004)*wt;ln=np.hypot(x1-x0,y1-y0);flux=.0021*f/z*.5;br=E*(np.minimum(flux,3.)[:,None]*(h/720 if h<w else w/720)**0)*1.0;coc=abs(1/z-1/J['focus'])*(J['lens']/1000)/J['fst']*J['lens']/J['sw']*w/1000*1000/1000*.5*J['focus']/max(.2,J['focus']-J['lens']/1000)*1.
        soft=coc>2.2;far=ln<40;mid=(ln>=40)&(ln<130)
        for sel,im in((~soft&far,layer),(~soft&mid,layer),(~soft&~far&~mid&(ln<900),layer),(soft&(ln<900),lay2)):
            if not sel.any():continue
            k=int(max(3,ln[sel].max()/.7))
            for s in np.linspace(0,1,k):splat(im,x0[sel]+(x1-x0)[sel]*s,y0[sel]+(y1-y0)[sel]*s,br[sel]*math.sin(math.pi*(.12+.76*s))*1.3/max(1,1)*np.minimum(1,ln[sel]/k)[:,None]*(1/np.maximum(1,ln[sel]/k*1.))[:,None])
    return rgb+N.gaussian_filter(layer,(.45,.45,0))+N.gaussian_filter(lay2,(4.2*h/720 if h<w else 4.2*w/720,)*2+(0,))*.8
def splashes(rgb,dist,J,M,f,fr,seed,amount):
    """Where a drop lands: a few beads thrown up, for a tenth of a second."""
    h,w=rgb.shape[:2];o=M[:3,3];R=M[:3,:3];fw=R@np.array([0,0,-1.]);n=int(2600*amount);lay=np.zeros_like(rgb)
    for age in range(4):
        g=np.random.default_rng(seed*7919+fr-age);u=g.uniform(-1,1,n)*.62;r=np.sqrt(g.uniform(.6**2,15**2,n));a=math.atan2(fw[1],fw[0])+u;P=np.stack([o[0]+np.cos(a)*r,o[1]+np.sin(a)*r,np.where((o[1]+np.sin(a)*r)>1.85,.152,.002)],1);t=(age+.5)/24
        for j in range(5):
            th=g.uniform(0,6.28,n);sp=g.uniform(.25,.75,n);up=g.uniform(.7,1.5,n);q=P+np.stack([np.cos(th)*sp*t,np.sin(th)*sp*t,np.maximum(0,up*t-4.9*t*t)],1);c=(q-o)@R;ok=c[:,2]<-.4;c=c[ok];z=np.linalg.norm(c,axis=1);x=w/2+f*c[:,0]/-c[:,2];y=h/2-f*c[:,1]/-c[:,2];on=(x>1)&(y>1)&(x<w-2)&(y<h-2);x,y,z=x[on],y[on],z[on];Q=q[ok][on];v=z<dist[y.astype(int),x.astype(int)]+.10;E=lit(Q[v],J,o)+.004;splat(lay,x[v],y[v],E*np.minimum((.0030*f/z[v])**2*.6,2.2)[:,None]*(1-age/4.5)*1.5)
    return rgb+N.gaussian_filter(lay,(.5,.5,0))
def thrown(rgb,dist,J,M,f,fr):
    """A foot put down in a puddle: a low skirt of water, a few beads that go higher. Streaks as long as the shutter was open."""
    h,w=rgb.shape[:2];o=M[:3,3];R=M[:3,:3];lay=np.zeros_like(rgb)
    for i,(f0,x,y) in enumerate(J.get('falls') or []):
        n=900;g=np.random.default_rng(71+i);a=g.uniform(0,6.283,n);hi=g.random(n)<.22;up=np.where(hi,g.uniform(.9,2.0,n),g.uniform(.25,.95,n));go=np.where(hi,g.uniform(.15,.7,n),g.uniform(.7,1.7,n));p0=np.stack([x-.05+np.cos(a)*.155*g.uniform(.85,1.1,n),y+np.sin(a)*.075*g.uniform(.85,1.1,n),np.full(n,.153)],1);v=np.stack([np.cos(a)*go-.25,np.sin(a)*go,up],1);t0=f0+1.+g.uniform(0,2.2,n);size=np.exp(g.normal(-.35,.6,n))
        P=lambda t:p0+v*t[:,None]+np.array([0,0,-4.9])*(t*t)[:,None]
        t1=(fr-.085-t0)/24;t2=(fr+.085-t0)/24;A,B=P(np.maximum(t1,0)),P(np.maximum(t2,1e-4));ok=(t2>0)&(B[:,2]>.152)&(A[:,2]>.151);A,B,z_=A[ok],B[ok],size[ok]
        if not len(A):continue
        q,r=(A-o)@R,(B-o)@R;z=-q[:,2];ok=(z>.3)&(r[:,2]<-.3);q,r,A,z,z_=q[ok],r[ok],A[ok],z[ok],z_[ok];X0,Y0=w/2-f*q[:,0]/q[:,2],h/2+f*q[:,1]/q[:,2];X1,Y1=w/2-f*r[:,0]/r[:,2],h/2+f*r[:,1]/r[:,2]
        on=(np.minimum(X0,X1)>1)&(np.maximum(X0,X1)<w-2)&(np.minimum(Y0,Y1)>1)&(np.maximum(Y0,Y1)<h-2);X0,X1,Y0,Y1,A,z,z_=[k[on] for k in(X0,X1,Y0,Y1,A,z,z_)]
        if not len(X0):continue
        ok=np.linalg.norm(A-o,axis=1)<dist[Y0.astype(int),X0.astype(int)]+.05;X0,X1,Y0,Y1,A,z,z_=[k[ok] for k in(X0,X1,Y0,Y1,A,z,z_)]
        if not len(X0):continue
        E=lit(A,J,o);E=(E.mean(1)[:,None]*np.array([.80,.92,1.12])*.75+E*.25)*2.6+np.array([.010,.013,.018]);E=E*z_[:,None]**2*np.minimum((.0060*f/z)**2,26)[:,None];m=10
        for s in np.linspace(0,1,m):splat(lay,X0+(X1-X0)*s,Y0+(Y1-Y0)*s,E/m)
    return rgb+N.gaussian_filter(lay,(1.15*w/1280 if w>h else 1.25,)*2+(0,))
_n=None
def vnoise(x,y,z):
    global _n
    if _n is None:_n=N.gaussian_filter(np.random.default_rng(1).standard_normal((48,48,48)),1.1,mode='wrap');_n/=_n.std()
    return N.map_coordinates(_n,[np.mod(z,48)+0*x,np.mod(y,48),np.mod(x,48)],order=1,mode='grid-wrap')
def breath(rgb,dist,J,M,f,fr,jb):
    if not J.get('mouth'):return rgb
    h,w=rgb.shape[:2];o=M[:3,3];R=M[:3,:3];out=rgb;walks=len(jb)>2 and abs(jb[-1][0]-jb[0][0])>1;near=-((np.array(jb[min(len(jb)-1,fr)][:3])-o)@R)[2] if walks else 0;yy,xx=np.mgrid[0:h,0:w].astype('f4');per=74;S0=w/1280 if w>h else h/1280
    for b in range(-1,5):
        s0=b*per+16
        for e in range(0,20,2):
            age=(fr-(s0+e))/24
            if age<0 or age>2.3:continue
            i=max(0,min(len(jb)-1,s0+e));m=np.array(jb[i]);go=np.array([-1.14,0,0])*(1-math.exp(-age*1.1))/1.1*.95 if walks else 0;p=m[:3]+go+m[3:]*(.05+.42*(1-math.exp(-age*2.0)))+np.array([-.05*age,.0,.055*age+.02*age*age]);c=(p-o)@R
            if c[2]>-.2:continue
            x=w/2+f*c[0]/-c[2];y=h/2-f*c[1]/-c[2];r=(.028+.13*(1-math.exp(-age*1.5)))*f/-c[2];a=min(1,age*9)*math.exp(-age*2.0)*.17*min(1,max(0,(-c[2]-near)/.12))**(1 if walks else 0)*math.sin(math.pi*(e+2)/23)
            k=int(r*2.6);X0,X1,Y0,Y1=max(0,int(x)-k),min(w,int(x)+k),max(0,int(y)-k),min(h,int(y)+k)
            if X1<=X0 or Y1<=Y0:continue
            X,Y=xx[Y0:Y1,X0:X1],yy[Y0:Y1,X0:X1];n=vnoise((X-x)/r*2.2+b*9+e,(Y-y)/r*2.2,np.float32(age*2.2+e))+.6*vnoise((X-x)/r*5+b*9,(Y-y)/r*5+e,np.float32(age*3));d=np.exp(-(((X-x)/r)**2+((Y-y)/r)**2)*1.1)*np.clip(.55+.42*n,0,1.6)*a;d=d*(dist[Y0:Y1,X0:X1]>-c[2]-.05);E=lit(p[None],J,o)[0]*1.1+np.array([.16,.105,.062]);out[Y0:Y1,X0:X1]=out[Y0:Y1,X0:X1]*(1-d[...,None]*.7)+d[...,None]*E
    return out
LOOK=dict(window=dict(ex=2.0,dens=.020,rain=0,spl=0),comes=dict(ex=1.55,dens=.034,rain=1.,spl=1.),steps=dict(ex=1.5,dens=.030,rain=.9,spl=1.),sign=dict(ex=2.0,dens=.028,rain=1.,spl=.35),watched=dict(ex=1.25,dens=.022,rain=.9,spl=0))
def bloom(c,w):
    s=w/1280;hot=np.minimum(np.maximum(c-.9,0),30);o=c*1.
    for sg,k in((2.2,.10),(7,.05),(22,.026),(64,.016)):
        q=max(1,int(sg*s/3));z=hot[::1]
        if q>1:hh,ww=hot.shape[:2];H2,W2=hh//q*q,ww//q*q;z=hot[:H2,:W2].reshape(H2//q,q,W2//q,q,3).mean((1,3))
        b=N.gaussian_filter(z,(sg*s/q,sg*s/q,0),truncate=3.5)
        if q>1:b=np.stack([N.zoom(b[...,i],(hot.shape[0]/b.shape[0],hot.shape[1]/b.shape[1]),order=1) for i in range(3)],-1)
        o+=b*k*np.array([1.06,1.,.94])
    return o
def one(a):
    p,out,shot,jb=a;fr=int(os.path.basename(p)[:4]);J=json.load(open(p[:-4]+'.json'));rgb,mist=read(p);h,w=rgb.shape[:2];M,f,D,nn=rays(J,w,h);o=M[:3,3];K=LOOK[shot];S={'window':1,'comes':2,'steps':3,'sign':4,'watched':5}[shot];mist=np.minimum(calm(mist),hull(J,D,o)) if shot=='steps' else calm(mist);dist=np.where(mist>=197,400.,mist)*1.
    if shot=='window':      # between his jaw and his collar a little cheek is lit, one bright crumb in a dark shape: take it down
        P=np.array([33.291-fr*13/60,.628,np.interp(fr,[0,24,102],[1.866,1.873,1.849])]);q=(P-o)@M[:3,:3];px,py=w/2-q[0]/q[2]*f,h/2+q[1]/q[2]*f;r=.016/-q[2]*f
        Y,X=np.mgrid[:h,:w];k=np.exp(-(((X-px)**2+(Y-py)**2)/r**2)**2)*(dist<2.2);ring=(np.hypot(X-px,Y-py)<r*2)&(dist<2.2)
        if ring.any():rgb=rgb+(np.minimum(rgb,np.median(rgb[ring],0)*1.3)-rgb)*N.gaussian_filter(k,1.)[...,None]
    if shot=='comes' and w>h:   # the arms that hold the mirror on the far side: the model's was too thin to be seen, so the mirror hung in the air
        def at(q):
            q=(np.array(q)+[J['tram'],0,0]-o)@M[:3,:3];return w/2-q[0]/q[2]*f,h/2+q[1]/q[2]*f,-q[2]
        sg=1 if at((.35,1.27,2.2))[0]>at((.35,-1.27,2.2))[0] else -1;im=Image.new('L',(w*4,h*4));dr=ImageDraw.Draw(im)
        for line in([(.62,1.06,2.46),(.42,1.17,2.445),(.32,1.27,2.38),(.31,1.27,2.30)],[(.62,1.07,2.05),(.42,1.16,2.03),(.32,1.24,2.03)]):
            u=[at((x,y*sg,z)) for x,y,z in line];dr.line([(a*4,b*4) for a,b,_ in u],fill=255,width=max(2,round(4*.03*f/u[1][2])),joint='curve')
        k=N.gaussian_filter(np.asarray(im.resize((w,h),Image.BOX),'f4')/255,.6)[...,None];rgb=rgb*(1-k)+np.array([.0045,.0042,.004])*k;dist=dist*(1-k[...,0])+at((.4,1.1*sg,2.2))[2]*k[...,0]
    c=air(rgb,dist,J,D,o,K['dens'])
    if K['rain']:c=rain(c,dist,J,M,f,fr,S,K['rain'])
    if K['spl']:c=splashes(c,dist,J,M,f,fr,S,K['spl'])
    if shot=='sign':c=thrown(c,dist,J,M,f,fr)
    c=breath(c,dist,J,M,f,fr,jb);c=bloom(c*K['ex'],max(w,h))
    yy,xx=np.mgrid[-1:1:h*1j,-1:1:w*1j];r2=xx**2*(1 if w>h else .5)+yy**2*(.5 if w>h else 1);c=c*(1-.30*np.clip(r2/1.5,0,1)**1.3)[...,None]
    # a hair of colour at the lens's edge
    d=agx(c);l=d@np.array([.2126,.7152,.0722]);sh=np.clip(1-l*2.4,0,1)[...,None];d=d*(1+(np.array([.84,.985,1.20])-1)*sh)+np.array([.0035,.006,.0105])*sh
    g=np.random.default_rng(fr*13+S);gr=N.gaussian_filter(g.standard_normal((h,w)),.62)*1.9;gc=N.gaussian_filter(g.standard_normal((h,w,3)),(.8,.8,0))*1.2;d=d+(gr[...,None]*.0085+gc*.003)*(.45+1.5*np.clip(l,0,1)*(1-np.clip(l,0,1))*2)[...,None]
    Image.fromarray((np.clip(d,0,1)*255+np.random.default_rng(fr).uniform(0,1,d.shape)).clip(0,255).astype('uint8')).save(f'{out}/{fr:04d}.png',compress_level=2);return fr
def run(ind,out,frames=None,n=4):
    os.makedirs(out,exist_ok=True);fs=sorted(glob.glob(ind+'/*.exr'));shot=os.path.basename(ind.rstrip('/')).split('-')[0]
    if frames:fs=[p for p in fs if int(os.path.basename(p)[:4]) in frames]
    js=sorted(glob.glob(ind+'/*.json'));m={int(os.path.basename(p)[:4]):json.load(open(p)).get('mouth') for p in js};jb=None
    if any(m.values()):
        k=[q for q in sorted(m) if m[q]];mx=max(k);jb=[np.array([np.interp(i,k,[m[q][c] for q in k]) for c in range(6)]).tolist() for i in range(mx+1)]
    with ProcessPoolExecutor(n) as ex:return list(ex.map(one,[(p,out,shot,jb) for p in fs]))
if __name__=='__main__':print(len(run(sys.argv[1],sys.argv[2],set(map(int,sys.argv[3:])) or None)))
