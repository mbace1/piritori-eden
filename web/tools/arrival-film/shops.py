# Three shop windows seen from a wet street: a room with a back wall, a ceiling with tubes, a counter, and what is set out in front.
import numpy as np,os,sys
from PIL import Image,ImageDraw,ImageFilter
from scipy import ndimage as N
D=os.path.dirname(os.path.abspath(__file__))+'/tex/';W,H=2200,1120
KIND=[dict(l=(1,.74,.42),wall=(.62,.44,.27),what='general'),dict(l=(.80,.95,1.),wall=(.74,.84,.84),what='pharmacy'),dict(l=(1,.62,.30),wall=(.46,.28,.18),what='pawn')]
B0=(470,150,1730,800)          # the back wall on the glass: left, top, right, foot
def C(c,k=1.):return tuple(int(max(0,min(1,v*k))*255) for v in c)
def bottle(d,x,y,w,h,c,g,cap=(.1,.1,.1)):
    n=w*.36;s=h*.30;d.polygon([(x,y),(x,y-h+s),(x+w/2-n/2,y-h+s*.55),(x+w/2-n/2,y-h),(x+w/2+n/2,y-h),(x+w/2+n/2,y-h+s*.55),(x+w,y-h+s),(x+w,y)],fill=C(c));d.rectangle((x+w/2-n/2,y-h-2,x+w/2+n/2,y-h+h*.07),fill=C(cap));d.rectangle((x+w*.06,y-h*.46,x+w*.94,y-h*.14),fill=C((.86,.82,.70),g.uniform(.5,1)));d.line((x+w*.18,y-h*.60,x+w*.18,y-3),fill=C(c,2.4),width=max(1,int(w*.09)))
def jar(d,x,y,w,h,c,g):
    d.rounded_rectangle((x,y-h,x+w,y),radius=int(w*.16),fill=C(c));d.rectangle((x+w*.05,y-h-2,x+w*.95,y-h*.84),fill=C((.55,.5,.42),g.uniform(.4,1.2)));d.rectangle((x+w*.10,y-h*.62,x+w*.90,y-h*.22),fill=C((.88,.84,.74),g.uniform(.6,1)));d.line((x+w*.16,y-h*.78,x+w*.16,y-h*.10),fill=C(c,2.),width=max(1,int(w*.07)))
def carton(d,x,y,w,h,c,g):
    d.rectangle((x,y-h,x+w,y),fill=C(c));d.rectangle((x+w*.82,y-h,x+w,y),fill=C(c,.62));q=g.uniform(.25,.6);d.rectangle((x+w*.08,y-h*(q+.22),x+w*.74,y-h*q),fill=C((.9,.88,.82),g.uniform(.6,1)));d.rectangle((x+w*.08,y-h*q+3,x+w*.5,y-h*q+3+h*.05),fill=C(c,.4))
def shelf(d,x0,x1,y,room,what,g,k=1.):
    x=x0+4
    while x<x1-10:
        run=int(g.integers(3,9));t=g.random();u=k*room
        pal=dict(general=[(.36,.10,.07),(.10,.24,.15),(.42,.28,.08),(.12,.15,.30),(.55,.48,.34),(.20,.10,.06)],pharmacy=[(.80,.84,.82),(.62,.74,.74),(.16,.36,.34),(.70,.42,.30),(.30,.42,.60),(.86,.80,.62)],pawn=[(.24,.14,.07),(.12,.10,.10),(.45,.33,.12),(.30,.08,.06),(.16,.18,.16),(.5,.42,.30)])[what];c=np.array(pal[g.integers(6)])*g.uniform(.7,1.2)
        if t<.12:x+=u*g.uniform(.2,.7);continue
        f=bottle if t<(.45 if what=='general' else .22) else jar if t<.68 else carton;h=u*g.uniform(.50,.88);w=h*(g.uniform(.24,.34) if f is bottle else g.uniform(.55,.8) if f is jar else g.uniform(.45,1.1))
        for _ in range(run):          # a shop puts the same thing beside itself
            if x+w>x1:break
            hh=h*g.uniform(.985,1.);f(d,x+g.uniform(-1,1),y,w,hh,c*g.uniform(.92,1.08),g);x+=w*1.05+1
        x+=g.uniform(2,14)
def make(i):
    K=KIND[i];g=np.random.default_rng(420+i);l=np.array(K['l']);wall=np.array(K['wall']);im=Image.new('RGB',(W,H));d=ImageDraw.Draw(im);x0,y0,x1,y1=B0
    d.polygon([(0,0),(W,0),(x1,y0),(x0,y0)],fill=C(wall*1.05));d.polygon([(0,H),(W,H),(x1,y1),(x0,y1)],fill=C(wall*.42));d.polygon([(0,0),(x0,y0),(x0,y1),(0,H)],fill=C(wall*.78));d.polygon([(W,0),(x1,y0),(x1,y1),(W,H)],fill=C(wall*.72));d.rectangle(B0,fill=C(wall*.95))
    for k in range(1,9):         # floor tiles, running away
        u=k/9;d.line((W*u,H,x0+(x1-x0)*u,y1),fill=C(wall*.34),width=3);v=y1+(H-y1)*u*u;d.line((x0-(x0)*u*u,v,x1+(W-x1)*u*u,v),fill=C(wall*.34),width=3)
    lin_=lambda a,b,t:a+(b-a)*t
    for s in range(5):           # the back wall's shelves
        y=y0+92+s*126;d.rectangle((x0+30,y,x1-30,y+9),fill=C(wall*.45));shelf(d,x0+36,x1-36,y,98,K['what'],g)
        for q in range(5):xx=x0+30+(x1-x0-60)*q/4;d.rectangle((xx-4,y-104,xx+4,y),fill=C(wall*.5))
    for sd in(0,1):              # and the side walls', in perspective, drawn as columns of goods
        for s in range(5):
            for q in range(26):
                t=(q/26)**1.35;X=lin_(x0,-40,t) if not sd else lin_(x1,W+40,t);yb=lin_(y0+92+s*126,40+s*236,t);r=lin_(92,190,t)
                if g.random()<.16:continue
                w=lin_(9,58,t);h=r*g.uniform(.45,.85);c=np.array([(.36,.12,.08),(.14,.22,.18),(.5,.38,.18),(.16,.18,.30),(.62,.58,.48)][g.integers(5)])*(1 if i!=1 else 1.35)*g.uniform(.6,1.1);d.polygon([(X-w/2,yb),(X-w/2,yb-h),(X+w/2,yb-h*1.02),(X+w/2,yb+2)],fill=C(c));d.rectangle((X-w*.36,yb-h*.6,X+w*.3,yb-h*.3),fill=C((.85,.82,.72),g.uniform(.5,.9)))
            a,b=((x0,y0+92+s*126),(-40,40+s*236)) if not sd else ((x1,y0+92+s*126),(W+40,40+s*236));d.line((*a,*b),fill=C(wall*.42),width=10)
    im=im.filter(ImageFilter.GaussianBlur(3.2));d=ImageDraw.Draw(im)
    # the counter, a till and a lamp over it
    cx=[1180,880,1240][i];d.polygon([(cx-420,800),(cx+430,800),(cx+500,1010),(cx-490,1010)],fill=C(wall*.40));d.polygon([(cx-440,770),(cx+450,770),(cx+470,806),(cx-460,806)],fill=C(wall*1.15));d.rectangle((cx+140,690,cx+270,772),fill=C((.12,.12,.12)));d.polygon([(cx+150,690),(cx+262,690),(cx+250,650),(cx+168,650)],fill=C((.2,.2,.2)));d.rectangle((cx+176,658,cx+242,676),fill=C((.35,.9,.5)))
    if i==0:                     # somebody behind it, reading
        px=cx-120;d.ellipse((px-34,560,px+34,646),fill=C((.55,.36,.25)));d.pieslice((px-40,548,px+40,640),180,360,fill=C((.10,.07,.05)));d.polygon([(px-92,772),(px-70,668),(px-22,644),(px+22,644),(px+70,668),(px+92,772)],fill=C((.18,.22,.28)));d.polygon([(px-70,742),(px-4,752),(px+62,742),(px+58,700),(px-4,712),(px-66,700)],fill=C((.80,.78,.70)))
    im=im.filter(ImageFilter.GaussianBlur(1.6));d=ImageDraw.Draw(im)
    # set out in the window, on a step with cloth, dark against the light
    d.rectangle((0,965,W,H),fill=C(wall*.30));d.rectangle((0,955,W,972),fill=C(wall*.8))
    if i==0:
        for x in range(120,W-200,215):
            h=g.uniform(90,190)
            for q in range(int(g.integers(3,6))):(bottle if x%430<215 else jar)(d,x+q*34,957-q%2*4,30,h,np.array([(.10,.20,.10),(.30,.12,.05),(.35,.27,.10)][x//215%3]),g)
            d.rectangle((x+8,972,x+96,1016),fill=C((.95,.92,.80)))
    if i==1:
        for x in(210,760,1310,1800):
            for r in range(3):
                for q in range(4-r):carton(d,x+q*66+r*33,957-r*66,62,62,np.array([(.80,.84,.82),(.22,.46,.40),(.72,.40,.30),(.36,.48,.66)][x//400%4]),g)
        d.rectangle((1580,560,1596,957),fill=C((.6,.66,.66)));d.rectangle((1500,520,1676,700),fill=C((.10,.42,.26)));d.rectangle((1570,540,1606,680),fill=C((.92,1,.95)));d.rectangle((1518,592,1658,628),fill=C((.92,1,.95)))
    if i==2:
        for x,s in((190,1.),(420,.92)):          # guitars on stands
            b=C((.42,.20,.08));d.ellipse((x-74*s,760,x+74*s,957),fill=b);d.ellipse((x-54*s,660,x+54*s,800),fill=b);d.ellipse((x-24,768,x+24,816),fill=C((.05,.03,.02)));d.rectangle((x-10,400,x+10,780),fill=C((.12,.07,.04)));d.rectangle((x-17,350,x+17,410),fill=C((.10,.06,.03)));d.line((x-4,400,x-4,900),fill=C((.8,.7,.5)),width=2);d.line((x+4,400,x+4,900),fill=C((.8,.7,.5)),width=2)
        d.rounded_rectangle((640,770,930,957),16,fill=C((.10,.09,.09)));d.rounded_rectangle((662,790,860,936),20,fill=C((.22,.30,.32)));[d.ellipse((880,y,910,y+30),fill=C((.4,.36,.3))) for y in(800,846)]
        for x,r in((1060,58),(1190,44),(1310,66)):d.ellipse((x-r,957-2*r,x+r,957),fill=C((.62,.46,.18)));d.ellipse((x-r*.8,957-1.8*r,x+r*.8,957-.2*r),fill=C((.94,.90,.78)));d.line((x,957-r,x,957-r*1.6),fill=C((.05,.05,.05)),width=4);d.line((x,957-r,x+r*.4,957-r*.8),fill=C((.05,.05,.05)),width=5)
        for q in range(7):d.rectangle((1480+q*84,900-q%2*22,1546+q*84,957),fill=C((.18,.05,.05)));d.ellipse((1500+q*84,884-q%2*22,1526+q*84,910-q%2*22),outline=C((1,.82,.4)),width=5)
        d.pieslice((1560,560,1960,880),180,300,fill=C((.30,.32,.34)))
    a=np.asarray(im).astype('f4')/255;a=a**1.5;yy,xx=np.mgrid[0:H,0:W]/np.array([H,W])[:,None,None]
    light=.30+.75*np.exp(-((yy-.10)**2)*3.2);glow=np.zeros((H,W))
    for k in(.30,.70) if i!=2 else (.34,.62):         # tubes on the ceiling, or bulbs
        t=Image.new('L',(W,H));q=ImageDraw.Draw(t)
        if i!=2:q.polygon([(W*k-150+(W*k-W/2)*.25,26),(W*k+150+(W*k-W/2)*.25,26),(W*k+74,132),(W*k-74,132)],fill=255)
        else:q.ellipse((W*k-44,210,W*k+44,298),fill=255);q.line((W*k,0,W*k,210),fill=90,width=6)
        t=np.asarray(t).astype('f4')/255;glow+=N.gaussian_filter(t,3)*1.0;s=N.zoom(N.gaussian_filter(N.zoom(t,.125,order=1),14),8,order=1)[:H,:W];s=np.pad(s,((0,H-s.shape[0]),(0,W-s.shape[1])),'edge');light+=s*2.2;glow+=s*.35
    a=a*light[...,None]*l*1.75+glow[...,None]*(l*.5+.5)*1.1;a=a*(1-.35*np.clip(np.abs(xx-.5)*2-.7,0,1)[...,None]);a=np.clip(1-np.exp(-a*1.5),0,1)**(1/1.6)
    Image.fromarray((a*255).astype('uint8')).resize((W*3//4,H*3//4),Image.LANCZOS).save(D+f'shop{i}.png')
for i in range(3):make(i)
