# the face of the tram, as one sees it coming at night: its two lamps lit, the number and the place on the blind, the driver behind the glass.  py.sh nose.py stages/<place>
import sys,numpy as np,cv2
from PIL import Image,ImageDraw,ImageFont
d=sys.argv[1]+'/';A=Image.open(d+'tram-front.webp').convert('RGBA');B=Image.open(d+'tram-back.webp').convert('RGBA');K=4;W,H=A.size
a=np.asarray(A).astype('f4').copy();b=np.asarray(B).astype('f4')
# he stands at the back of it already: the same dark figure, moved to where one drives
x0,x1,y0,y1=142,210,262,346;g=b[y0:y1,x0:x1,:3];m=(g.sum(-1)<250).astype('f4')
m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((7,7)));m=cv2.GaussianBlur(m,(0,0),.8)[...,None];t=78;a[y0:y1,t:t+x1-x0,:3]=a[y0:y1,t:t+x1-x0,:3]*(1-m)+g*m
S=Image.new('RGBA',(134*K,38*K),(12,13,15,255));q=ImageDraw.Draw(S);f=ImageFont.truetype(sys.argv[2],28*K)
q.text((10*K,19*K),'3B',font=f,fill=(255,226,150,255),anchor='lm');q.text((82*K,19*K),'KALLIO',font=f,fill=(255,226,150,255),anchor='mm');S=np.asarray(S.resize((126,31),Image.LANCZOS)).astype('f4');a[185:216,93:219,:3]=S[...,:3]
yy,xx=np.mgrid[0:H,0:W]
for cx in(87,227):
    r=np.hypot(xx-cx,yy-405);l=np.clip(13.5-r,0,1)[...,None];a[...,:3]=a[...,:3]*(1-l)+np.array([255,246,214])*l;k=(np.exp(-(r/30)**2)*.75+np.exp(-(r/11)**2)*.2)[...,None]*(1-l);a[...,:3]+=(np.array([255,226,160])-a[...,:3]).clip(0)*k;a[...,3:]=np.maximum(a[...,3:],k*200)
def under(a):   # under the skirt it is dark, down to the rails
    k=((yy>478)&(xx>30)&(xx<284))[...,None]*np.clip((H+16-yy)/22,0,1)[...,None]*np.clip(np.minimum(xx-30,284-xx)/16,0,1)[...,None]*.95;a[...,:3]=a[...,:3]*(1-k)+np.array([13,14,16])*k;a[...,3:]=np.maximum(a[...,3:],k*255);return a
a=under(a);b=under(b.copy())
for cx in(52,262):   # and at the back of it two red lamps
    dx=np.abs(xx-cx);dy=np.abs(yy-420);l=(np.clip(8.5-dx,0,1)*np.clip(12.5-dy,0,1))[...,None];b[...,:3]=b[...,:3]*(1-l)+np.array([206,44,30])*l;k=(np.exp(-((xx-cx)**2+(yy-420)**2)/18**2)*.45)[...,None]*(1-l);b[...,:3]+=(np.array([214,60,40])-b[...,:3]).clip(0)*k
Image.fromarray(b.clip(0,255).astype('u1')).save(d+'tram-back.webp',quality=88,method=6)
Image.fromarray(a.clip(0,255).astype('u1')).save(d+'tram-front.webp',quality=88,method=6);Image.alpha_composite(Image.new('RGBA',A.size,(60,60,64,255)),Image.fromarray(a.clip(0,255).astype('u1'))).save('s/n.png')
