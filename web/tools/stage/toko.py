# Toko Slomo for the live places: the approved drawing itself (art-src/concepts/people/toko-slomo-notext-v01.png), taken
# apart. Nothing of him is drawn anew: his arms are bent along a curve out of the T they were drawn in.
import cv2,numpy as np,sys
SRC=sys.argv[1] if len(sys.argv)>1 else '../n20/film/art-src/concepts/people/toko-slomo-notext-v01.png'
I=cv2.imread(SRC).astype('f4');H0,W0=I.shape[:2]
# what is him: everything the grey ground does not reach
diff=np.abs(I-cv2.GaussianBlur(I,(0,0),1)*0-I[5:8].mean((0,1))).max(-1)
g=(diff<17).astype('u1');k,l,s,_=cv2.connectedComponentsWithStats(g,connectivity=4);bg=np.zeros_like(g)
for c in range(1,k):
    if s[c,4]>900 and (c==l[4,4] or s[c,4]>6000):bg|=(l==c).astype('u1')
A=1-bg;k,l,s,_=cv2.connectedComponentsWithStats(A);A=(l==1+s[1:,4].argmax()).astype('f4')
A=cv2.GaussianBlur(cv2.erode(A,np.ones((3,3)),iterations=2),(0,0),.8)
# the ground's light must not cling to his edge
solid=(cv2.erode((A>.99).astype('u1'),np.ones((3,3)))>0);_,near=cv2.distanceTransformWithLabels((~solid).astype('u1'),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
ys,xs=np.where(solid);idx=np.zeros(near.max()+1,'i4');idx[near[solid]]=np.arange(len(ys));C=I.copy();e=~solid;C[e]=I[ys[idx[near[e]]],xs[idx[near[e]]]]
P=np.dstack([C,A*255])     # him, in one piece
k0=1/ (1699/1958);F=lambda x,y:((x-900)*k0+(29+2009)/2,(y-50)*k0+38)      # from the 1800 sheet I measure on
def arm(right,bend1,bend2,squeeze,short=.8,start=0):
    Q=P[:,::-1] if right else P;c=lambda x,y:F(x,y)
    cx=lambda q:(W0-1-2*0-q);sh=np.array([(728,476),(705,478),(620,484),(460,492),(385,495),(240,500),(150,497),(45,490)],'f4');pts=np.array([c(*q) for q in sh])
    if right:pts=np.array([[W0-1-((2009+29)/2+(900-x)*k0),(y-50)*k0+38] for x,y in sh])
    seg=np.r_[0,np.cumsum(np.hypot(*np.diff(pts,axis=0).T))];L=seg[-1]+14;ds=.4;S=np.arange(0,L,ds);sx,sy=np.interp(S,seg,pts[:,0]),np.interp(S,seg,pts[:,1]);
    sx[S>seg[-1]]=pts[-1,0]-(S[S>seg[-1]]-seg[-1]);t0=np.arctan2(np.gradient(sy),np.gradient(sx));t0=cv2.GaussianBlur(np.unwrap(t0)[None].astype('f4'),(0,0),60/ds*.4)[0]
    n0=np.stack([-np.sin(t0),np.cos(t0)],-1);sm=lambda a,b:np.clip((S-a)/(b-a),0,1)**2*(3-2*np.clip((S-a)/(b-a),0,1))
    el=seg[3];th=t0-np.radians(bend1)*sm(-20,125)+np.radians(-bend2)*sm(el-70,el+75);step=(1+(short-1)*sm(60,150)*(1-sm(el-90,el-20))+(squeeze-1)*sm(el+60,el+90))*ds
    x=pts[0,0]+np.cumsum(np.cos(th)*step);y=pts[0,1]+np.cumsum(np.sin(th)*step);n1=np.stack([-np.sin(th),np.cos(th)],-1)
    out=np.zeros((H0,W0,4),'f4')
    ws=np.arange(-104,104,.4)
    # a half at a time, later pieces over earlier ones: the forearm lies over the sleeve
    for a in range(0,len(S),40):
        q=slice(a,min(a+42,len(S)));U=sx[q,None]+n0[q,None,0]*ws;V=sy[q,None]+n0[q,None,1]*ws;c4=cv2.remap(Q,U.astype('f4'),V.astype('f4'),cv2.INTER_CUBIC,borderValue=(0,0,0,0));c4=np.clip(c4,0,255)
        X=np.round(x[q,None]+n1[q,None,0]*ws).astype(int);Y=np.round(y[q,None]+n1[q,None,1]*ws).astype(int);ok=(c4[...,3]>110)&(X>=0)&(X<W0)&(Y>=0)&(Y<H0);out[Y[ok],X[ok]]=c4[ok]
    a4=(out[...,3]>0).astype('u1');a4=cv2.morphologyEx(a4,cv2.MORPH_CLOSE,np.ones((3,3)));hole=(a4>0)&(out[...,3]==0);
    if hole.any():out[hole]=cv2.inpaint(np.clip(out[...,:3],0,255).astype('u1'),hole.astype('u1'),3,cv2.INPAINT_TELEA)[hole][:, :1].repeat(4,1)*0+np.dstack([cv2.inpaint(np.clip(out[...,:3],0,255).astype('u1'),hole.astype('u1'),3,cv2.INPAINT_TELEA).astype('f4'),np.full((H0,W0),255,'f4')])[hole]
    out[...,3]=cv2.GaussianBlur(a4.astype('f4'),(0,0),.9)*255
    # where it is sewn on there is no edge: the shirt goes on
    y9,x9=int(pts[0,1]),int(pts[0,0]);J=np.zeros((H0,W0),'u1');J[y9-86:y9+86,x9-16:x9+60]=1
    return (ink(out[:,::-1],join=J[:,::-1]) if right else ink(out,join=J)),(x,y)
INK=np.array([24,20,19],'f4')
def ink(L,w=3.6,join=None):      # one even line of ink round a piece, as the other people have
    a=(L[...,3]>127).astype('u1');own=a
    if join is not None:a=np.maximum(a,join)
    d=cv2.distanceTransform(a,cv2.DIST_L2,5);o=cv2.distanceTransform(1-a,cv2.DIST_L2,5);wob=cv2.GaussianBlur(np.random.default_rng(3).normal(size=L.shape[:2]).astype('f4'),(0,0),26);wob=wob/wob.std()*.6
    line=np.clip(w+wob-(d-1.2)+.5,0,1)*(a>0)+np.clip(1.8-o+.5,0,1)*(a==0);L=L.copy();L[...,:3]=np.where((a>0)[...,None],L[...,:3],INK);L[...,:3]=L[...,:3]*(1-line[...,None])+INK*line[...,None];L[...,3]=np.maximum(np.clip(1.8-o+.5,0,1)*(a==0),a)*255
    if join is not None:L[(cv2.dilate(join,np.ones((9,9)))>0)&(own==0)]=0
    return L
def over(d,s):a=s[...,3:]/255;b=d[...,3:]/255;o=a+b*(1-a);d[...,:3]=np.where(o>0,(s[...,:3]*a+d[...,:3]*b*(1-a))/np.maximum(o,1e-4),0);d[...,3:]=o*255
def m2(T,l,r):      # no line down the seam where the sleeve goes on: the shirt runs on under it
    yy,xx=np.mgrid[:H0,:W0];z=(yy<F(0,556)[1])&(yy>F(0,406)[1])&(((xx>l-13)&(xx<l+9))|((xx<r+13)&(xx>r-9)));T[z]=np.r_[SHIRT,255];return T
SHIRT=np.median(I[int(F(0,460)[1]):int(F(0,470)[1]),int(F(730,0)[0]):int(F(745,0)[0])].reshape(-1,3),0)
def torso():
    T=P.copy();yy,xx=np.mgrid[:H0,:W0];l=F(706,0)[0];r=2*(29+2009)/2-l;m=(yy<F(0,556)[1])&(yy>F(0,340)[1])&((xx<l)|(xx>r));T[m]=0;T=ink(T);u=m2(T,l,r);return u
SS=3
def shape(pts,fill,w=7,smooth=True,closed=True,lines=()):      # a drawn thing: a flat colour, one line round it, a few inside
    def cur(p,c):
        p=np.array(p,'f4')
        if not smooth or len(p)<3:return p
        n=len(p);t=np.linspace(0,1,24,endpoint=False)[:,None];g=lambda k:p[k%n] if c else p[min(max(k,0),n-1)];o=[]
        for k in range(n if c else n-1):a,b,d,e=g(k-1),g(k),g(k+1),g(k+2);o.append(.5*(2*b+(d-a)*t+(2*a-5*b+4*d-e)*t*t+(3*b-a-3*d+e)*t**3))
        return np.vstack(o+[p[:1] if c else p[-1:]])
    G=np.zeros((H0*SS//2,W0*SS//2,4),'u1');z=lambda p:(p*(SS/2)*16).round().astype('i4');b=cur(pts,closed)
    cv2.fillPoly(G,[z(b)],(*fill,255),cv2.LINE_AA,4);return G,b,cur,z
def paint(T,G):over(T,cv2.resize(G,(W0,H0),interpolation=cv2.INTER_AREA).astype('f4'))
def stroke(G,z,p,w,c=(19,20,24),closed=False):cv2.polylines(G,[z(p)],closed,(*c,255),max(1,int(w*SS/2)),cv2.LINE_AA,4)
def bowl(T,cx,cy,r=100):
    ry=r*.20;a=np.linspace(0,np.pi,60);side=np.stack([cx+r*np.cos(a),cy+np.sin(a)**.72*r*.78],-1);rim=np.linspace(0,2*np.pi,120);top=np.stack([cx+r*np.cos(rim),cy+ry*np.sin(rim)],-1)
    foot=[(cx-r*.40,cy+r*.72),(cx+r*.40,cy+r*.72),(cx+r*.36,cy+r*.90),(cx-r*.36,cy+r*.90)]
    G,b,cur,z=shape(foot,(150,178,196),smooth=False);stroke(G,z,b,6,closed=True);paint(T,G)
    G,b,_,_=shape(side,(178,206,222),smooth=False);M=G[...,3].copy()
    sh=side.copy();sh[:,0]=cx-r*.12+(sh[:,0]-cx)*.86;sh[:,1]-=r*.06;cv2.fillPoly(G,[z(sh)],(203,227,238,255),cv2.LINE_AA,4)
    for h,w,c in((.17,17,(43,52,150)),(.34,4,(43,52,150))):
        q=np.stack([cx+r*1.02*np.cos(a)*(1-h*.10),cy+r*h+ry*np.sin(a)],-1);stroke(G,z,q,w,c)
    G[...,3]=M;G[...,:3][M==0]=0;stroke(G,z,side,7);paint(T,G)
    G,b,_,_=shape(top,(120,146,164),smooth=False);inn=top.copy();inn[:,0]=cx+(inn[:,0]-cx)*.93;inn[:,1]=cy+3+(inn[:,1]-cy)*.80;cv2.fillPoly(G,[z(inn)],(84,104,120,255),cv2.LINE_AA,4);stroke(G,z,b,6,closed=True);stroke(G,z,inn,2.5,(40,48,56),closed=True);paint(T,G)
def cloth(T,x,y):
    P0=[(-120,-14),(-96,-34),(-50,-30),(-10,-44),(34,-30),(62,-6),(74,50),(70,120),(82,186),(52,176),(22,196),(0,170),(-8,110),(-22,52),(-58,30),(-98,22)];p=[(x+u,y+v) for u,v in P0]
    G,b,cur,z=shape(p,(214,224,230));M=G[...,3].copy()
    dark=[(34,-28),(62,-6),(74,50),(70,120),(82,186),(52,176),(56,110),(48,40)];cv2.fillPoly(G,[z(cur([(x+u,y+v) for u,v in dark],True))],(176,188,196,255),cv2.LINE_AA,4)
    for q,w,c in(([(74,150),(48,146),(20,162),(2,146)],6,(60,64,168)),([(76,163),(50,159),(20,175),(1,158)],3,(60,64,168)),([(-10,-42),(0,10),(8,60),(4,150)],3.4,(19,20,24)),([(30,-26),(40,30),(36,96),(46,168)],3.4,(19,20,24)),([(-52,-28),(-40,-4),(-18,14)],3,(19,20,24)),([(-94,-30),(-80,-6),(-60,8)],3,(19,20,24))):stroke(G,z,cur([(x+u,y+v) for u,v in q],False),w,c)
    G[...,3]=M;G[...,:3][M==0]=0;stroke(G,z,b,7,closed=True);paint(T,G)
def head(T):      # his head by itself, and brows that go up: a felt mask cannot open its mouth, so they do the talking
    cx=1019;yy,xx=np.mgrid[:H0,:W0];z=(yy<330)|((((xx-cx)/118.)**2+((yy-262)/126.)**2)<1);z&=T[...,3]>0;z=cv2.morphologyEx(z.astype('u1'),cv2.MORPH_OPEN,np.ones((3,3)))
    h=T.copy();h[...,3]*=cv2.GaussianBlur(z.astype('f4'),(0,0),.7);b=T.copy();w=(yy<388)&(z>0);nk=(abs(xx-cx)<62)&(yy>300);b[w&~nk]=0;b[w&nk]=np.r_[np.array([44,70,104],'f4'),255]
    return h,b
def brows(h,up):
    x0,x1,y0,y1=920,1120,150,216;p=h[y0:y1,x0:x1,:3].copy();c=p.astype('u1');hsv=cv2.cvtColor(c,cv2.COLOR_BGR2HSV);m=((hsv[...,1]<120)&(np.arange(y0,y1)[:,None]<207)).astype('u1');k,l,s,ce=cv2.connectedComponentsWithStats(m);m=np.isin(l,[q for q in range(1,k) if s[q,4]>300]).astype('u1')
    wide=cv2.dilate(m,np.ones((7,7)));clean=cv2.GaussianBlur(cv2.inpaint(c,wide,5,cv2.INPAINT_TELEA),(0,0),2.).astype('f4');clean=np.where(wide[...,None]>0,clean+np.random.default_rng(1).normal(size=c.shape[:2])[...,None]*2.2,p);sh=np.float32([[1,0,0],[0,1,-up]])
    a=cv2.GaussianBlur(cv2.warpAffine(cv2.dilate(m,np.ones((3,3))).astype('f4'),sh,(x1-x0,y1-y0)),(0,0),.7)[...,None];q=clean*(1-a)+cv2.warpAffine(p,sh,(x1-x0,y1-y0),borderMode=cv2.BORDER_REPLICATE)*a;return np.dstack([q,np.full(q.shape[:2],255,'f4')]),(x0,y0)
def make():
    T=torso();L,_=arm(False,80,104,.9);R,_=arm(True,83,96,.9);over(T,L);bowl(T,1000,672);cloth(T,1120,664);over(T,R);return T
if __name__=='__main__':
    import json,os
    T=make();h,b=head(T);k=.62;ys,xs=np.where(T[...,3]>8);X0,X1,Y0,Y1=xs.min()-6,xs.max()+7,ys.min()-6,ys.max()+7;out=sys.argv[2] if len(sys.argv)>2 else None;box={}
    def put(name,G,x,y):
        a=G[...,3:]/255;q=cv2.resize(np.dstack([G[...,:3]*a,G[...,3]]),None,fx=k,fy=k,interpolation=cv2.INTER_AREA);al=q[...,3:]/255;q[...,:3]=np.where(al>0,q[...,:3]/np.maximum(al,1e-3),INK);box[name]=[round((x-X0)*k,2),round((y-Y0)*k,2),q.shape[1],q.shape[0]]
        if out:os.makedirs(out,exist_ok=True);cv2.imwrite(f'{out}/{name}.webp',np.clip(q,0,255).astype('u1'),[cv2.IMWRITE_WEBP_QUALITY,90])
    put('body',b[Y0:Y1,X0:X1],X0,Y0);hy,hx=np.where(h[...,3]>8);put('head',h[hy.min()-3:hy.max()+4,hx.min()-3:hx.max()+4],hx.min()-3,hy.min()-3)
    for n,up in((1,4),(2,9),(3,6)):p,(x,y)=brows(h,up);put(f'mouth{n}',p,x,y)
    f=dict(w=box['body'][2],h=box['body'][3],feet=[round((1019-X0)*k,1),round((1980-Y0)*k,1)],top=round((ys.min()-Y0)*k,1),metres=1.78,neck=[round((1019-X0)*k,1),round((392-Y0)*k,1)],looks='right',pieces=box);print(f)
    if out:json.dump(f,open(out+'/figure.json','w'))
    v=[]
    for up in(0,9):
        V=np.full((H0,W0,3),190,'f4')
        for g in(b,h):a=g[...,3:]/255;V=V*(1-a)+g[...,:3]*a
        if up:p,(x,y)=brows(h,up);V[y:y+p.shape[0],x:x+p.shape[1]]=p[...,:3]
        v.append(V[0:1000,560:1480])
    cv2.imwrite('s/n.png',np.hstack(v).astype('u1'))
