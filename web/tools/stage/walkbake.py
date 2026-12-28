# walkbake.py <exr folder> <out folder> [who ...] : the walkers drawn with the places' own pen, everybody on one sheet: walkers.webp
import sys,json,cv2,numpy as np
from PIL import Image
from style import draw
src,out=sys.argv[1:3];WHO=sys.argv[3:] or ['umbrella','hood','old','beanie','paper'];sheet=Image.new('RGBA',(704*len(WHO),1172))   # the order is stage.js's FOLK
for i,who in enumerate(WHO):
    g,D=draw(f'{src}/{who}.exr',parts=True,ex=1.25,line=1.35,mats='mats-walk');a=np.clip(D['al'],0,1);k=(a>.4).astype('u1');ed=cv2.GaussianBlur(cv2.dilate(k,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5))).astype('f4'),(0,0),.8)
    c=g*a[...,None]+np.array([.055,.06,.075])*(1-a[...,None]);o=np.concatenate([c,np.maximum(a,ed)[...,None]],-1);h,w=a.shape;im=Image.fromarray((np.clip(o,0,1)*255+.5).astype('u1')).resize((w*2//3,h*2//3),Image.LANCZOS);sheet.paste(im.crop((0,0,704,1172)),(704*i,0))
sheet.save(f'{out}/walkers.webp',quality=84,method=6)
