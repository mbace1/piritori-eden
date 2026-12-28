# the eight pictures of the start screen and its tram:  python years.py <story dir>
import sys,cv2,numpy as np,OpenEXR
from style import draw
out=sys.argv[1];ERA=[1968,1982,1984,1993,2003,2013,2022,2025]
SNOW=(2013,)
def calm(g):   # snow under a grey sky is light grey and a little blue, not white paper
    x=g/255.;l=x.max(2,keepdims=True);t=np.clip((l-.55)/.45,0,1);t=t*t*(3-2*t);return (np.clip(x*(1-t*np.array([.13,.18,.23])),0,1)*255+.5).astype('u1')
for k,y in enumerate(ERA):
    g=(draw(f'yr/{k*20+8:03d}.exr',mats='mats-eras',ex=1.9,line=1.05)[...,::-1]*255+.5).astype('u1');g=calm(g) if y in SNOW else g;cv2.imwrite(f'yr/{y}.png',g);cv2.imwrite(f'{out}/decades-{y}.webp',g,[cv2.IMWRITE_WEBP_QUALITY,80])
with OpenEXR.File('yr/tram.exr',separate_channels=True) as f:
    ch={k:v.pixels for p in f.parts for k,v in p.channels.items()}
a=next(v for k,v in ch.items() if k.endswith('Combined.A')).astype('f4');g=(draw('yr/tram.exr',mats='mats-eras',ex=1.9,line=1.05)[...,::-1]*255+.5).astype('u1')
a=np.clip(cv2.dilate(cv2.resize(a,(g.shape[1],g.shape[0])),np.ones((3,3))),0,1)*255
k,l,st,_=cv2.connectedComponentsWithStats((a>8).astype('u1'));a=a*(l==1+st[1:,4].argmax());g=(np.clip((g/255.)**.80*1.12,0,1)*255).astype('u1')   # one piece only; the tram stands in daylight
cv2.imwrite('yr/tram.png',np.dstack([g,a.astype('u1')]));cv2.imwrite(f'{out}/decades-tram.webp',np.dstack([g,a.astype('u1')]),[cv2.IMWRITE_WEBP_QUALITY,82]);print(g.shape)
