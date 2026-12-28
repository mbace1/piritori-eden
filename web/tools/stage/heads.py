# The twelve crew heads, cut clean out of their one sheet: no key colour at the edge, nobody's hair cut off by the next
# square, the head in the middle and an ink line round it. python3 web/tools/stage/heads.py [out-folder]
import sys,numpy as np,cv2
from PIL import Image
im=np.array(Image.open('art-library/characters/modules/era1/head-kallio-diverse-sheet-v03.png').convert('RGB')).astype('f4');H,W=im.shape[:2]
out=sys.argv[1] if len(sys.argv)>1 else 'art/v3/characters/heads'
key=np.minimum(im[...,0],im[...,2])-im[...,1];body=(key<90).astype('u1');k,l,st,ce=cv2.connectedComponentsWithStats(body)
heads=[i for i in range(1,k) if st[i,4]>W*H*.012];assert len(heads)==12,len(heads)
rows=sorted(heads,key=lambda i:ce[i][1]);heads=[i for r in range(3) for i in sorted(rows[r*4:r*4+4],key=lambda i:ce[i][0])]
for n,i in enumerate(heads,1):
    m=(l==i).astype('u1');pad=24;ys,xs=np.where(m);y0,y1,x0,x1=max(ys.min()-pad,0),min(ys.max()+pad,H),max(xs.min()-pad,0),min(xs.max()+pad,W);m=m[y0:y1,x0:x1];c=im[y0:y1,x0:x1];p=key[y0:y1,x0:x1]
    m[(p>14)&(cv2.erode(m,np.ones((3,3)),iterations=9)==0)]=0;m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((3,3)));m=cv2.morphologyEx(m,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5)));_,q,s2,_=cv2.connectedComponentsWithStats(m);m=(q==1+np.argmax(s2[1:,4])).astype('u1');m=cv2.erode(m,np.ones((3,3)))
    s=cv2.GaussianBlur(m.astype('f4'),(0,0),1.);good=cv2.erode(m,np.ones((3,3)));fill=cv2.inpaint(c.astype('u1'),(1-good)*cv2.dilate(m,np.ones((9,9))),4,cv2.INPAINT_TELEA).astype('f4')
    line=cv2.GaussianBlur(cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7))).astype('f4'),(0,0),.8);a=np.maximum(line,s);o=np.dstack([fill*s[...,None]+np.array([22,20,24.])*(1-s[...,None]),a*255])
    ys,xs=np.where(a>.2);o=o[ys.min():ys.max()+1,xs.min():xs.max()+1];f=min(1.35,340/max(o.shape[:2]));o=cv2.resize(o,None,fx=f,fy=f,interpolation=cv2.INTER_AREA if f<1 else cv2.INTER_CUBIC);h,w=o.shape[:2]
    r=np.zeros((362,362,4),'f4');y=(362-h)//2;x=(362-w)//2;r[y:y+h,x:x+w]=o;Image.fromarray(r.clip(0,255).astype('u1')).save(f'{out}/head-kallio-{n:02d}-v03.webp',quality=86,method=6)
