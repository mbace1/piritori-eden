# The other side of a fight, ready to talk: the drawings their 3D bodies are dressed from (art-src/concepts/
# phenotypes/chosen), taken off their paper, made as tall as the rest of the cast, and their arms let down.
#   python rivals.py <chosen> <out> [who ...]
import cv2,sys,os,numpy as np
K=1536/1100;D={'heavy':'muscle-proto','lad':'runner-proto','lookout':'watcher-proto'}
# arm: the side of the picture whose arm is whole; pivot: the armpit; end: where hands stop; into: how far the hanging arm comes in over the coat; mid: the middle of the coat
ARM={'heavy':dict(side=1,pivot=(634,500),into=46,mid=436,deg=84,low=95,neck=158,rise=-34,collar=[(326,0),(326,300),(342,308),(300,386),(318,398),(418,450),(424,600),(454,600),(456,450),(556,404),(571,396),(526,308),(533,300),(533,0)],sides=(242,634)),'lad':dict(side=-1,pivot=(436,492),into=34,mid=597,deg=83,neck=124,rise=-30,low=130,collar=[(440,0),(440,270),(478,322),(476,384),(520,420),(512,565),(597,580),(630,610),(704,610),(710,440),(718,372),(718,364),(686,362),(688,310),(715,270),(715,0)],sides=(436,750)),'lookout':dict(side=-1,pivot=(478,512),into=36,mid=640,deg=85,neck=122,rise=-26,low=54,collar=[(530,0),(530,288),(566,292),(568,338),(530,391),(524,470),(536,560),(744,560),(758,470),(752,391),(722,330),(750,320),(750,0)],sides=(478,806))}
def warp(img,M,size):return cv2.warpAffine(img,M,size,flags=cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_CONSTANT)
def fold(who,big,A):
    f=ARM[who];h,w=A.shape;P=260;C=np.dstack([big.astype('f4')*A[...,None],A]).astype('f4');C=cv2.copyMakeBorder(C,0,0,P,P,cv2.BORDER_CONSTANT);W=w+2*P;px,py=f['pivot'];px+=P;yy,xx=np.mgrid[0:h,0:W].astype('f4')
    if f['side']<0:C2=C[:,::-1].copy();px2=W-1-px
    else:C2=C;px2=px
    arm=C2.copy();arm[:,:int(px2)]=0;arm[int(py+90):]=0;arm*=np.clip((np.arange(W)-px2-2)/26,0,1)[None,:,None].astype('f4')          # everything beyond the armpit
    t=np.radians(f['deg']);M=np.float32([[np.cos(t),-np.sin(t),px2-np.cos(t)*px2+np.sin(t)*py],[np.sin(t),np.cos(t),py-np.sin(t)*px2-np.cos(t)*py]])
    hang=np.dstack([warp(arm[...,i],M,(W,h)) for i in range(4)])
    # the round of the shoulder: the coat's own colour, and one ink line that comes off the collar and goes over into the sleeve
    col=C2[:,int(px2)+12:int(px2)+60];top=int(np.argmax((col[...,3]>.9).mean(1)>.5));R=py-top+f.get('fat',2);cloth=col[int(py-R*.72):int(py-R*.25)].reshape(-1,4);cloth=np.median(cloth[cloth[:,:3].max(1)>60],0)[:3]
    S4=4;cap=np.zeros((h*1,W,4),'f4');m=np.zeros((h*S4,W*S4),'u1');ln=m.copy();dy=f.get('drop',26);nx=px2-f['neck'];ny=top+f.get('rise',-14)-dy
    A0=np.radians(np.linspace(f.get('lean',24),f['deg'],40));arc=np.stack([px2+R*np.sin(A0),py-R*np.cos(A0)],1);e=np.radians(f['deg']);go=np.array([np.sin(e+np.pi/2),-np.cos(e+np.pi/2)]);edge=np.vstack([[(nx,ny)],arc,[arc[-1]+go*22]]);tail=np.array([(px2,py+34),(nx,py+34)])
    q=lambda z:np.round(np.asarray(z)*S4).astype('i4');cv2.fillPoly(m,[q(np.vstack([edge,tail]))],255,cv2.LINE_AA)
    k0=q(edge);[cv2.line(ln,tuple(k0[k]),tuple(k0[k+1]),255,int(S4*(5.2+1.3*np.sin(k*.35+1))),cv2.LINE_AA) for k in range(len(k0)-1)]
    d=lambda z:cv2.resize(z,(W,h),interpolation=cv2.INTER_AREA).astype('f4')/255;m,ln=d(m),d(ln);rng=np.random.default_rng(2);g=(cv2.GaussianBlur(rng.normal(0,1,(h,W)).astype('f4'),(0,0),1.1)*9+cv2.GaussianBlur(rng.normal(0,1,(h,W)).astype('f4'),(0,0),9)*40)[...,None]
    ca=np.maximum(m,ln)*(1-np.clip((yy-(py-40))/70,0,1)*np.clip((px2-2-xx)/30,0,1));cap=np.dstack([((cloth+g)*(1-ln[...,None])+np.array([24,22,22.])*ln[...,None])*ca[...,None],ca])
    one=hang+cap*(1-np.clip(hang[...,3:],0,1))
    out=C.copy();L,R=f['sides'];R0=R+P;out[:int(py+30),:L+P-20]=0;out[:int(py+30),R+P+20:]=0;out[int(py+30):,:L+P-34]=0;out[int(py+30):,R+P+34:]=0
    up=np.zeros((h,W),'u1');cv2.fillPoly(up,[np.round(np.vstack([edge,[(px2+500,py+30),(px2+500,0),(nx,0)]])).astype('i4')],255);up=up.astype('f4')/255
    for side,x in((1,R),(-1,L)):
        u=up if side>0 else up[:,::-1];have=px2 if side>0 else W-1-px2;out*=1-warp(u,np.float32([[1,0,x+P-side*f['into']-have],[0,1,dy]]),(W,h)).clip(0,1)[...,None]
    collar=C.copy();collar[int(py+f.get('low',40)):]=0;keep=np.zeros((h,W),'u1');cv2.fillPoly(keep,[np.array(f['collar'],'i4')+[P,0]],1);collar*=keep[...,None]
    out[:int(ny+dy+3)]=0
    def put(o,l):return l+o*(1-np.clip(l[...,3:],0,1))
    for side,x in((1,R),(-1,L)):
        a=one if side>0 else one[:,::-1];have=px2 if side>0 else W-1-px2;a=warp(a,np.float32([[1,0,x+P-side*f['into']-have],[0,1,dy]]),(W,h));out=put(out,a)
    out=put(out,collar);a=np.clip(out[...,3],0,1);c=out[...,:3]/np.maximum(a,1e-3)[...,None];x0=f['mid']+P-512;pad=max(0,-x0,x0+1024-W);return np.dstack([np.clip(c,0,255),a*255]).astype('u1')[:,x0:x0+1024]
def plain(im):   # no stripes on clothes
    low=np.zeros(im.shape[:2],'u1');low[610:960]=1;m=((im.min(2)>150)&(im.max(2).astype(int)-im.min(2)<70)&(low>0)).astype('u1');return cv2.inpaint(im,cv2.dilate(m,np.ones((5,5),'u1')),7,cv2.INPAINT_TELEA)
def key(im):
    b,g,r=[im[...,i].astype('f4') for i in range(3)];mag=np.minimum(r,b)-g      # magenta has no green
    return mag
def clear(who,im):
    m=key(im);bg=(m>70)
    if who=='heavy':   # cut from paper: a pale border runs outside his ink
        h=cv2.cvtColor(im,cv2.COLOR_BGR2HSV);pale=(im.min(2)>120)&(im[...,2]>185)|((m>25));ff=np.zeros(im.shape[:2],'u1');ff[bg]=1
        for _ in range(16):ff=np.where(cv2.dilate(ff,np.ones((3,3),'u1'))&(pale|bg).astype('u1'),1,ff).astype('u1')
        bg=ff>0
    fg=(~bg).astype('u1');n,lab,st,_=cv2.connectedComponentsWithStats(fg);k=1+np.argmax(st[1:,4]);fg=(lab==k).astype('u1')
    a=cv2.GaussianBlur(cv2.erode(fg,np.ones((3,3),'u1'),iterations=2 if who=='lookout' else 1).astype('f4'),(0,0),.8);return a
if __name__=='__main__':
    for who in sys.argv[3:] or D:
        im=cv2.imread(f'{sys.argv[1]}/{D[who]}.png');im=plain(im) if who=='lad' else im;a=clear(who,im);h,w=im.shape[:2]
        near=cv2.inpaint(im,((a<.95)&(a>.0)).astype('u1'),3,cv2.INPAINT_TELEA) if 0 else im
        W,HH=int(w*K),1536;big=cv2.resize(near,(W,HH),interpolation=cv2.INTER_LANCZOS4);A=np.clip(cv2.resize(a,(W,HH),interpolation=cv2.INTER_CUBIC),0,1);cv2.imwrite(f'{sys.argv[2]}/{who}-a.png',fold(who,big,A))
