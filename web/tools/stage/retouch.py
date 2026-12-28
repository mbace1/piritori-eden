# Three small things put right in finished pictures (their sets are put right too, for the next time they are rendered):
# the lamps on the far chimney sat beside it, and two stray ink strokes stood over the yard door.
import cv2,numpy as np
from PIL import Image
A='art/v3/stages/'
def go(f,do):a=np.array(Image.open(A+f).convert('RGB')).astype('f4');do(a);Image.fromarray(a.clip(0,255).astype('u1')).save(A+f,quality=86,method=6)
def patch(a,x0,y0,x1,y1,dx,dy):
    m=np.zeros(a.shape[:2],'f4');m[y0:y1,x0:x1]=1;m=cv2.GaussianBlur(m,(0,0),1.6)[...,None];s=np.roll(a,(-dy,-dx),(0,1));a[:]=a*(1-m)+s*m
def chimney(a):
    for x,y in((1043,821),(1052,974)):d=a[y-5:y+6,x-5:x+6].copy();patch(a,x-6,y-6,x+7,y+7,14,0);k=np.clip((d[...,0]-d[...,1]-40)/60,0,1)[...,None];r=a[y-5:y+6,x-12:x-1];r[:]=r*(1-k)+d*k
def door(a):patch(a,938,896,958,975,76,-11);patch(a,606,940,618,1006,-78,12)
go('quay-day/quay.webp',chimney);go('yard-day/ydoor.webp',door)
