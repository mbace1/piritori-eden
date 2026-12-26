# Every surface of the film, made here: heights and colours in metres.
import numpy as np, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from scipy import ndimage as N
D=os.path.dirname(os.path.abspath(__file__))+'/tex/'
F=__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/../../../godot/ui/fonts/'
r=np.random.default_rng(3)
def save(n,a,g=False):
    a=np.clip(a,0,1); Image.fromarray((a*255+.5).astype('uint8')).save(D+n)
def save16(n,a): Image.fromarray((np.clip(a,0,1)*65535).astype('uint16')).save(D+n)
def noise(n,beta,seed=0,lo=1):      # tileable 1/f noise 0..1
    g=np.random.default_rng(seed);f=np.fft.rfft2(g.standard_normal((n,n)));ky=np.fft.fftfreq(n)[:,None]*n;kx=np.fft.rfftfreq(n)[None]*n
    k=np.hypot(kx,ky);k[0,0]=1;a=np.fft.irfft2(f*np.where(k>=lo,k**(-beta/2),0),(n,n));a=(a-a.mean())/a.std();return np.clip(a*.18+.5,0,1)
# ── granite setts, 2.56 m tile: rows of 11 cm, stones 11-19 cm long
n=2048;m=2.56;px=n/m;rows=22;rh=n/rows;H=np.zeros((n,n));I=np.zeros((n,n));yy,xx=np.mgrid[0:n,0:n].astype(float)
wx=(noise(n,3,11)-.5)*22;wy=(noise(n,3,12)-.5)*26;Y=(yy+wy)%n;X=(xx+wx)%n;row=(Y//rh).astype(int)%rows;fy=(Y%rh)/rh
edge=np.zeros((n,n));idn=0
for R in range(rows):
    w=r.uniform(.105,.19,40);w=w[:np.searchsorted(np.cumsum(w),m-.06)+1];w=w/w.sum()*n;c=np.concatenate([[0],np.cumsum(w)]);off=r.uniform(0,n);M=row==R;q=(X[M]+off)%n;i=np.clip(np.searchsorted(c,q,side='right')-1,0,len(w)-1)
    fx=np.minimum(q-c[i],c[i+1]-q);fyy=np.minimum(fy[M],1-fy[M])*rh;corner=14;dx=np.maximum(corner-fx,0);dy=np.maximum(corner-fyy,0);d=corner-np.hypot(dx,dy)
    d=np.where((dx==0)|(dy==0),np.minimum(fx,fyy),d);d=np.minimum(d,np.minimum(fx,fyy));edge[M]=d;tilt=r.normal(0,1,(len(w),2))*.10;lev=r.normal(0,.09,len(w));u=(q-(c[i]+c[i+1])/2)/(c[i+1]-c[i])*2;v=fy[M]*2-1
    H[M]=lev[i]+tilt[i,0]*u+tilt[i,1]*v-.16*(u**2+v**2)*.5;I[M]=idn+i;idn+=len(w)
gap=1/(1+np.exp(-(edge-7.5)/1.9));fine=noise(n,1.6,5);stone=.62+H*.45+(fine-.5)*.22;hgt=gap*stone+(1-gap)*(.10+.12*noise(n,1.4,8));save16('sett_h.png',hgt)
tone=r.uniform(.72,1.18,idn+1)[I.astype(int)];hue=r.uniform(-1,1,idn+1)[I.astype(int)];sp=noise(n,.4,9)
base=np.stack([.30+.035*hue,.285+.005*hue,.275-.03*hue],-1)*tone[...,None]*(.72+.56*sp)[...,None];dirt=np.array([.07,.06,.05]);save('sett_c.png',(base*gap[...,None]+dirt*(1-gap[...,None]))**(1/2.2))
# ── asphalt, 2 m
a=noise(1024,.5,20);b=noise(1024,2.2,21);save16('asph_h.png',.5+(a-.5)*.75+(b-.5)*.3);g=(.055+.05*(a-.3)+.03*(b-.5));save('asph_c.png',np.clip(np.stack([g*1.02,g,g*.99],-1),.004,1)**(1/2.2))
# ── sidewalk slabs of granite and concrete, 3 m
n=1536;yy,xx=np.mgrid[0:n,0:n];px=n/3.;cw=px*.5;ro=(yy//cw).astype(int);xs=(xx+(ro%2)*cw*.5)%n;e=np.minimum.reduce([yy%cw,cw-yy%cw,xs%cw,cw-xs%cw]);gp=1/(1+np.exp(-(e-3.2)/1.1));t=r.uniform(.8,1.12,(8,8))[ro%8,(xs//cw).astype(int)%8]
save16('slab_h.png',gp*(.6+(noise(n,1.2,30)-.5)*.2+(t-1)*.25)+.0);save('slab_c.png',(np.array([.21,.205,.195])*(t*(.7+.6*noise(n,1.6,31))*(.25+.75*gp))[...,None])**(1/2.2))
# ── stucco and rough granite, plaster streaks
save16('stucco_h.png',noise(1024,1.3,40));save('grime.png',np.clip((noise(1024,2.6,41)-.5)*1.5+.62+(N.gaussian_filter(r.standard_normal((1024,1024)),(90,2.2),mode='wrap')*9)*.05,0,1))
z=np.zeros((1024,1024));rr=r.uniform(-1,1,(8,8));yy,xx=np.mgrid[0:1024,0:1024];R=yy//170;xx2=(xx+(R%2)*150)%1024;e=np.minimum.reduce([yy%170,170-yy%170,xx2%341,341-xx2%341]);save16('ashlar_h.png',np.clip(np.minimum(e/26.,1)**.5*(.45+.6*(noise(1024,2.0,43)-.5)+.35),0,1))
# ── where the water stands: 32 m tile
save16('puddle.png',noise(1024,3.1,51,2)*.75+noise(1024,1.9,52)*.25)
# ── ripples: 48-frame loop of rings on standing water, 1.6 m tile
n=640;L=48;drops=[(r.uniform(0,n),r.uniform(0,n),r.uniform(0,L),r.uniform(.5,1)) for _ in range(330)];yy,xx=np.mgrid[0:n,0:n].astype(np.float32)
for f in range(L):
    h=np.zeros((n,n),np.float32)
    for x,y,t0,s in drops:
        t=((f-t0)%L)/24.
        if t>.62: continue
        R=t*.30/1.6*n+2;k=int(R+26);xi=np.arange(int(x)-k,int(x)+k+1);yi=np.arange(int(y)-k,int(y)+k+1);d=np.hypot(xi[None]-x,yi[:,None]-y)
        w=np.sin((d-R)/n*1.6/.0125)*np.exp(-((d-R)/(5+9*t))**2)*s*np.exp(-t*4.4)*np.minimum(1,t*30);h[np.ix_(yi%n,xi%n)]+=w
    save16(f'rip/r{f:02d}.png',.5+h*.30)
# ── signs
def f(n,s): return ImageFont.truetype(F+n,s)
def sign(name,w,h,draw,blur=0):
    im=Image.new('RGB',(w,h));draw(ImageDraw.Draw(im),im);im.save(D+name)
def ctext(d,t,font,xy,fill,track=0):
    if not track: d.text(xy,t,font=font,fill=fill,anchor='mm');return
    W=sum(font.getlength(c)+track for c in t)-track;x=xy[0]-W/2
    for c in t: d.text((x,xy[1]),c,font=font,fill=fill,anchor='lm');x+=font.getlength(c)+track
B='BarlowCondensed-Bold.ttf';SB='BarlowCondensed-SemiBold.ttf'
def blind(d,im):
    ctext(d,'3',f(B,205),(120,130),(255,255,255));ctext(d,'KALLIO',f(SB,170),(560,132),(255,255,255),10)
sign('blind.png',960,256,blind)
sign('no3.png',256,256,lambda d,i:(d.ellipse((8,8,248,248),fill=(235,225,195)),ctext(d,'3',f(B,210),(128,124),(20,20,20))))
sign('metro.png',256,256,lambda d,i:(d.rectangle((0,0,256,256),fill=(214,30,18)),ctext(d,'M',f('Barlow-Bold.ttf',220),(128,122),(255,250,240))))
for n_,t,bg,fg,w in [('pantti','PANTTI',(14,16,10),(255,214,110),760),('apteekki','APTEEKKI',(4,20,14),(120,255,190),1000),('baari','BAARI',(20,8,4),(255,150,70),620),('kirja','ANTIKVARIAATTI',(16,18,24),(225,225,210),1500),('grilli','GRILLI  KAHVI',(120,20,14),(255,240,205),1300),('r','R-KIOSKI'.replace('R-',''),(20,50,110),(255,240,120),760),('parturi','PARTURI',(10,14,20),(170,205,255),860)]:
    sign(n_+'.png',w,200,lambda d,i,t=t,bg=bg,fg=fg,w=w:(d.rectangle((0,0,w,200),fill=bg),ctext(d,t,f(SB,150),(w/2,98),fg,9)))
# posters for the column
im=Image.new('RGB',(2048,1024),(150,140,118));d=ImageDraw.Draw(im);cols=[(178,44,30),(214,196,150),(30,54,80),(212,150,40),(40,40,38),(120,140,120)]
for i in range(26):
    w=int(r.uniform(190,330));h=int(w*r.uniform(1.3,1.5));x=int(r.uniform(0,2048-w));y=int(r.uniform(0,1024-h));c=cols[r.integers(6)];d.rectangle((x,y,x+w,y+h),fill=c);k=(240,230,205) if sum(c)<420 else (30,26,22)
    ctext(d,['KLUBI','TANSSIT','ROCK','LA 25.10.','KEIKKA','ILTAMAT','ELOKUVA'][r.integers(7)],f(B,int(w*.27)),(x+w/2,y+h*.2),k)
    if r.random()<.5:d.ellipse((x+w*.2,y+h*.35,x+w*.8,y+h*.35+w*.6),fill=cols[r.integers(6)])
    else:
        for j in range(5):d.rectangle((x+w*.14,y+h*(.4+j*.06),x+w*r.uniform(.5,.86),y+h*(.42+j*.06)),fill=k)
im=np.asarray(im)/255.;im=im*(.62+.5*noise(2048,1.8,60)[:1024,:,None]);save('posters.png',im)
# ── what is behind lit windows: 6 rooms with curtains, lamps and plants
for i in range(8):
    g=np.random.default_rng(70+i);w,h=360,480;im=np.ones((h,w,3));yy,xx=np.mgrid[0:h,0:w]/np.array([h,w])[:,None,None];wc=[(1,.62,.28),(1,.72,.40),(1,.55,.22),(.95,.80,.58),(1,.66,.32),(.55,.70,1.),(1,.70,.36),(1,.50,.20)][i]
    lx,ly=g.uniform(.3,.7),g.uniform(.10,.3);gl=.24+.9*np.exp(-((xx-lx)**2*5+(yy-ly)**2*4));gl*=np.where(yy>.72,.55,1);im=gl[...,None]*np.array(wc)
    I2=Image.fromarray((np.clip(im,0,1)*255).astype('uint8'));d=ImageDraw.Draw(I2)
    if i%3==0:d.rectangle((w*.62,h*.35,w*.86,h*.75),fill=tuple(int(v*70) for v in wc))
    if i%2: # a plant on the sill
        x0=g.uniform(.2,.8)*w
        for _ in range(60):
            a=g.uniform(-2.6,-.5);l=g.uniform(40,150);d.line((x0,h*.95,x0+np.cos(a)*l,h*.95+np.sin(a)*l),fill=(24,30,14),width=int(g.uniform(3,9)))
        d.rectangle((x0-26,h*.92,x0+26,h),fill=(40,22,14))
    if i in(2,5,6):d.line((lx*w,0,lx*w,ly*h),fill=(20,14,8),width=3);d.ellipse((lx*w-34,ly*h-20,lx*w+34,ly*h+24),fill=(255,244,214))
    a=np.asarray(I2)/255.;k=g.uniform(.12,.3);cur=(np.abs(xx-.5)>.5-k).astype(float);cur=N.gaussian_filter(cur,3);fold=.62+.38*np.sin(xx*w*.16+np.sin(yy*3)*1.2);a=a*(1-cur[...,None])+cur[...,None]*(np.array(wc)*.42*fold[...,None]*(.6+.6*gl[...,None]));save(f'room{i}.png',N.gaussian_filter(a,(1,1,0)))
# ── shop windows, three: shelves and goods, backlit
for i in range(3):
    g=np.random.default_rng(90+i);w,h=1100,560;wc=[(1,.70,.36),(.78,.95,1.),(1,.58,.26)][i];yy,xx=np.mgrid[0:h,0:w]/np.array([h,w])[:,None,None];gl=.45+.6*np.exp(-((yy-.05)**2*5));I2=Image.fromarray((np.clip(gl[...,None]*np.array(wc),0,1)*255).astype('uint8'));d=ImageDraw.Draw(I2)
    for s in range(4):
        y=int(h*(.30+s*.2));x=20
        while x<w-40:
            ww=int(g.uniform(14,54));hh=int(g.uniform(22,84));k=g.uniform(.1,.75);c=np.array(cols[g.integers(6)])/255.;d.rectangle((x,y-hh,x+ww,y),fill=tuple(int(255*v*k) for v in c*np.array(wc)));x+=ww+int(g.uniform(2,22))
        d.rectangle((0,y,w,y+8),fill=tuple(int(v*60) for v in wc))
    I2.filter(ImageFilter.GaussianBlur(1.2)).save(D+f'shop{i}.png')
# ── the tram's skin: 40 px a... metres round the body x height, see tram.py
