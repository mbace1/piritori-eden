# three strangers against the light: bodies of ours nobody would know, one with his hood up, one in a long coat and a flat cap, one broad with a beanie -> kin/crew-N.png
import os;from PIL import Image,ImageDraw,ImageFilter;import numpy as np
D=os.path.dirname(os.path.abspath(__file__))+'/';SRC=os.environ.get('SRC',D+'../pr140/');G=lambda im,r:im.filter(ImageFilter.GaussianBlur(r))
for k,(n,neck,kind,flip) in enumerate((('buyer-a',.182,'cap',0),('watcher-a',0,'hood',1),('muscle-a',.150,'beanie',0))):
    p=Image.open(SRC+n+'.png').convert('RGBA');p=p.crop(p.getbbox());p=p.resize((int(p.width*1400/p.height),1400),Image.LANCZOS);W,H=p.size;a=np.asarray(p).astype('f4').copy();al=a[...,3]/255;c=a[...,:3];Y,X=np.mgrid[0:H,0:W]
    if kind=='cap':   # without what he carries
        fold=(X<W*.265)&(Y>H*.555)&(Y<H*.745);al[fold]=0;e=(X-W*.165)**2/(W*.085)**2+(Y-H*.56)**2/(H*.045)**2<1;al[e]=1;c[e]=60
    m=Image.new('L',(W,H),0);q=ImageDraw.Draw(m);f=Image.new('L',(W,H),0);qf=ImageDraw.Draw(f);r=H*.066
    if kind=='hood':qf.ellipse((W*.36,H*.045,W*.61,H*.20),fill=255)
    else:
        row=np.where(al[int(H*.10)]>.5)[0];cx=float(row.mean());b=H*neck;top=b-r*1.95;al[(Y<b)&(abs(X-cx)<r*1.12)]=0;al[Y<H*(.138 if kind=='cap' else .128)]=0
        q.ellipse((cx-r*.80,top,cx+r*.80,top+r*2.1),fill=255);q.polygon([(cx-r*.50,top+r*1.5),(cx+r*.50,top+r*1.5),(cx+r*.62,b+r*.45),(cx-r*.62,b+r*.45)],fill=255);q.ellipse((cx-r*.95,top+r*.95,cx-r*.70,top+r*1.45),fill=255);q.ellipse((cx+r*.70,top+r*.95,cx+r*.95,top+r*1.45),fill=255);qf.ellipse((cx-r*.62,top+r*.75,cx+r*.62,top+r*2.0),fill=255)
        if kind=='cap':q.pieslice((cx-r*1.02,top-r*.02,cx+r*.98,top+r*1.35),180,360,fill=255);q.polygon([(cx-r*1.02,top+r*.64),(cx-r*1.32,top+r*.84),(cx-r*1.12,top+r*.90),(cx+r*.4,top+r*.82),(cx+r*.98,top+r*.66)],fill=255)
        else:q.pieslice((cx-r*.90,top-r*.22,cx+r*.90,top+r*1.6),180,360,fill=255);q.rounded_rectangle((cx-r*.95,top+r*.48,cx+r*.95,top+r*.84),int(r*.14),fill=255)
    h=np.asarray(G(m,1.2)).astype('f4')/255;face=np.asarray(G(f,5)).astype('f4')[...,None]/255
    g=c.mean(-1,keepdims=True)/255;g=np.where(h[...,None]>al[...,None],.16,g);A=np.maximum(al,h);col=np.array([11,12,18])+np.clip(g,.08,.42)*np.array([40,38,46]);col=col*(1-face*.6)
    e=np.asarray(G(Image.fromarray((A*255).astype('u1')).filter(ImageFilter.MinFilter(11)),2.)).astype('f4')/255;up=np.linspace(1,.35,H)[:,None,None];rim=np.clip(A-e,0,1)[...,None]*up;col=col*(1-rim*.8)+np.array([232,150,78])*rim*.8
    o=Image.fromarray(np.dstack([col,A*255]).clip(0,255).astype('u1'),'RGBA');o=o.transpose(Image.FLIP_LEFT_RIGHT) if flip else o;o=o.crop(o.getbbox());o.save(D+f'kin/crew-{k}.png');print(n,o.size)
