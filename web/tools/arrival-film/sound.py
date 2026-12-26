# The film's sound, made from nothing: rain, a tram, wet shoes, a tired neon tube, and a little music.
import numpy as np,json,math,sys,os,re
from scipy import signal as G
from scipy.io import wavfile
H=os.path.dirname(os.path.abspath(__file__));sr=48000;FPS=24
LEN=eval('dict('+re.search(r'LEN=dict\((.*?)\)',open(H+'/film.py').read()).group(1)+')');ORDER=['window','comes','steps','sign','watched'];T0={};t=0
for s in ORDER:T0[s]=t;t+=LEN[s]/FPS
DUR=t;n=int((DUR+.0)*sr);tt=np.arange(n)/sr;r=np.random.default_rng(4);mix=np.zeros((n,2))
def bp(x,lo,hi,o=2):return G.sosfilt(G.butter(o,[lo,hi],'band',fs=sr,output='sos'),x,axis=0)
def lp(x,f,o=2):return G.sosfilt(G.butter(o,f,'low',fs=sr,output='sos'),x,axis=0)
def hp(x,f,o=2):return G.sosfilt(G.butter(o,f,'high',fs=sr,output='sos'),x,axis=0)
def env(pts):x,y=zip(*pts);return np.interp(tt,x,y)
def gate(s,a=.10,b=.14):return np.clip((tt-T0[s]+a)/a,0,1)*np.clip((T0[s]+LEN[s]/FPS+b-tt)/b,0,1)
def add(x,g=1.,pan=0.):
    x=np.asarray(x);x=np.stack([x*math.cos((pan+1)*math.pi/4),x*math.sin((pan+1)*math.pi/4)],1)*1.414 if x.ndim==1 else x;mix[:]+=x*(g[:,None] if np.ndim(g) else g)
def at(t,x,g=1.,pan=0.):
    i=int(t*sr);x=x[:max(0,n-i)];
    if i<0 or not len(x):return
    mix[i:i+len(x),0]+=x*g*math.cos((pan+1)*math.pi/4)*1.414;mix[i:i+len(x),1]+=x*g*math.sin((pan+1)*math.pi/4)*1.414
N2=lambda:r.standard_normal((n,2))
# ── rain
out=gate('comes')+gate('steps')+gate('sign')+gate('watched');out=np.minimum(out,1);ins=gate('window',.01,.10)
swell=1+.18*np.interp(tt,np.arange(0,DUR+1,.8),r.standard_normal(len(np.arange(0,DUR+1,.8))))
add(hp(lp(N2(),6500,1),500,1),.030*out*swell);add(bp(N2(),2500,9000,1),.013*out);add(lp(N2(),420),.055*ins*swell);add(bp(N2(),700,2200,1),.012*ins)
def drops(count,lo,hi,q,g,gt):
    for _ in range(count):
        t=r.uniform(0,DUR);k=gt[min(n-1,int(t*sr))]
        if k<.2:continue
        L=int(sr*r.uniform(.008,.03));f=r.uniform(lo,hi);w=np.arange(L)/sr;at(t,np.sin(2*np.pi*f*w*(1+r.uniform(0,3)*w))*np.exp(-w*q),g*k*r.pareto(3.)*.6,r.uniform(-.9,.9))
drops(5200,900,5200,240,.022,out);drops(2600,240,900,130,.050,ins)
# ── the tram: rumble, motor, joints in the rail, brakes, a bell
rum=lp(r.standard_normal(n),130,3);lev=env([(0,1),(T0['comes']-.1,1),(T0['comes']+.05,.12),(T0['steps']-.6,.9),(T0['steps'],.55),(T0['steps']+.4,.30),(T0['steps']+3.2,.75),(T0['sign'],.42),(T0['sign']+.2,.16),(T0['sign']+3.4,.0)]);add(rum,.30*lev,0)
v=env([(0,5.2),(T0['comes'],5.2),(T0['comes']+.01,9.2),(T0['steps']-.05,4.6),(T0['steps'],0),(T0['steps']+.35,0),(T0['sign'],5.2),(DUR,9)]);ph=2*np.pi*np.cumsum(v*38+30)/sr;mot=np.sin(ph)+.5*np.sin(2.01*ph)+.32*np.sin(3*ph)+.22*np.sin(5.02*ph);mot=lp(mot,1100);mp=env([(0,0),(T0['comes'],.0),(T0['steps'],-.1),(T0['steps']+.1,-.55),(T0['sign'],-.35),(DUR,-.2)]);ml=env([(0,.050),(T0['comes']-.1,.05),(T0['comes']+.1,.007),(T0['steps']-.1,.046),(T0['steps'],.0),(T0['steps']+.4,.0),(T0['steps']+1.4,.040),(T0['sign']-.1,.034),(T0['sign']+.1,.010),(T0['sign']+3,0)])
add(np.stack([mot*np.cos((mp+1)*np.pi/4),mot*np.sin((mp+1)*np.pi/4)],1)*1.4,ml)
def clack(t,g,p=0):
    L=int(.12*sr);w=np.arange(L)/sr;x=(lp(r.standard_normal(L),900)*np.exp(-w*55)*2+np.sin(2*np.pi*74*w)*np.exp(-w*38));at(t,x,g,p);at(t+.13,x,g*.8,p)
for t in np.arange(.55,T0['comes'],1.32):clack(t,.20)
for i,t in enumerate(np.arange(T0['comes']+.4,T0['steps']-.3,.95)):clack(t,.03+.035*i)
sq=bp(r.standard_normal(n),2350,2480,2)+.6*bp(r.standard_normal(n),3500,3620,2);add(sq,.10*env([(0,0),(T0['steps']-1.1,0),(T0['steps']-.45,1),(T0['steps']-.02,.75),(T0['steps']+.08,0),(DUR,0)]))
def ding(t,g,p=0):
    w=np.arange(int(1.7*sr))/sr;x=sum(a*np.sin(2*np.pi*f*w+k)*np.exp(-w*d) for k,(f,a,d) in enumerate(((1318,1,3.2),(2637*1.01,.55,5),(3710,.30,8),(5230,.16,14),(660,.35,2.6))));at(t,x*np.minimum(1,w*900),g,p)
ding(T0['comes']+1.75,.050,.05);ding(T0['comes']+2.03,.060,.05)
hs=hp(r.standard_normal(int(.75*sr)),1600);w=np.arange(len(hs))/sr;at(T0['steps']+.02,hs*np.exp(-w*5)*np.minimum(1,w*60),.045,-.4);clack(T0['steps']+.42,.09,-.4)
# ── his shoes, on the frames where the heels land
B=json.load(open(H+'/cache/aatami.json'));F=B['frames'];land=[]
for side in('LeftFoot','RightFoot'):
    z=np.array(B['bones'][side]).reshape(-1,4,4)[:,3,2];pk=G.find_peaks(z,distance=14,prominence=.1)[0];land+=[(int(k)+1,side) for k in pk]
def step(t,g,p,wet):
    L=int(.34*sr);w=np.arange(L)/sr;x=np.sin(2*np.pi*(88-120*w)*w)*np.exp(-w*42)*.9+lp(r.standard_normal(L),1400)*np.exp(-w*75)*1.0;s=bp(r.standard_normal(L),1500,7000,1)*np.exp(-w*(26-12*wet))*np.minimum(1,w*130);at(t,x,g*.55,p);at(t+.012,s,g*(.16+.42*wet),p)
    for _ in range(int(3+12*wet)):
        q=r.uniform(.02,.22);k=np.arange(int(.018*sr))/sr;at(t+q,np.sin(2*np.pi*r.uniform(700,3400)*k)*np.exp(-k*220),g*.10*wet,p+r.uniform(-.3,.3))
for s,off,g,wet,p in(('steps',14,.20,.25,.05),('sign',60,.34,.9,.0)):
    for f in range(LEN[s]):
        for k,_ in land:
            if (f+off)%(F-2)==k%(F-2):step(T0[s]+f/FPS,g*(1-.55*f/LEN[s] if s=='sign' else .9),p,wet*(1-.6*f/LEN[s]) if s=='sign' else wet)
# ── the sign: a transformer giving up
src=open(H+'/film.py').read();ns={'math':math,'FPS':FPS};exec(src[src.index('def flicker'):src.index("if shot=='window':\n    for o")] if "if shot=='window':\n    for o" in src else '',ns);fl=np.array([ns['flicker'](f) for f in range(LEN['sign'])])
a=np.zeros(n);i0=int(T0['sign']*sr);seg=np.repeat(fl,sr//FPS);a[i0:i0+len(seg)]=seg[:n-i0];a=lp(a,300);bz=sum(np.sign(np.sin(2*np.pi*100*k*tt))*g for k,g in((1,.5),(3,.35),(7,.18)));bz=bp(bz,180,3600,1);add(bz,.017*a,.15);add(bz,.004*(gate('steps',.1,.05)+gate('watched')),.3)
for f in range(1,len(fl)):
    if abs(fl[f]-fl[f-1])>.18:L=int(.03*sr);at(T0['sign']+f/FPS,hp(r.standard_normal(L),2200)*np.exp(-np.arange(L)/sr*170),.10*abs(fl[f]-fl[f-1]),.15)
# ── a few notes
def pad(f,a,b,g,p):
    e=np.clip((tt-a)/1.6,0,1)*np.clip((b-tt)/1.8,0,1);x=sum(G.sawtooth(2*np.pi*f*d*tt+k) for k,d in enumerate((.997,1.,1.0035)));add(lp(x,f*2.6+90),g*e,p)
def key(t,f,g,p=0):
    w=np.arange(int(3.2*sr))/sr;x=(np.sin(2*np.pi*f*w+1.1*np.exp(-w*3)*np.sin(2*np.pi*f*w))+.18*np.sin(2*np.pi*f*7.01*w)*np.exp(-w*22))*np.exp(-w*1.25)*np.minimum(1,w*260)*(1+.12*np.sin(2*np.pi*4.6*w));at(t,x,g,p);at(t+.38,x,g*.24,-p)
D2=73.42;hz=lambda k:D2*2**(k/12)
for k,p in((0,0),(7,-.4),(15,.4)):pad(hz(k),.0,T0['steps']+1.2,.0075,p)
for k,p in((-4,0),(8,-.4),(15,.4)):pad(hz(k),T0['steps']-.4,T0['sign']+1.0,.0075,p)
for k,p in((-7,0),(8,-.4),(12,.4)):pad(hz(k),T0['sign']-.4,T0['watched']+1.,.0075,p)
for k,p in((-12,0),(0,-.4),(3,.4)):pad(hz(k),T0['watched']-.4,DUR+1.2,.0095,p)
turn=T0['watched']+57/FPS
for t,k,g in((1.2,24,.030),(1.62,31,.024),(2.7,27,.022),(T0['steps']+.9,24,.030),(T0['steps']+1.35,32,.024),(T0['steps']+2.5,31,.022),(T0['steps']+4.1,27,.022),(T0['sign']+1.75,20,.026),(turn+.35,13,.050),(turn+.35,1,.055),(turn+2.0,12,.028)):key(t,hz(k),g,r.uniform(-.35,.35))
# ── one room for all of it
L=int(1.5*sr);w=np.arange(L)/sr;ir=np.stack([lp(r.standard_normal(L),3600)*np.exp(-w*4.6) for _ in(0,1)],1);ir/=np.sqrt((ir**2).sum(0));wetm=np.stack([G.fftconvolve(mix[:,c],ir[:,c])[:n] for c in(0,1)],1);mix=mix+.16*wetm
mix=hp(mix,28);mix*=(np.clip(tt/.25,0,1)*np.clip((DUR-tt)/.7,0,1))[:,None];pk=np.percentile(np.abs(mix),99.97);mix=np.tanh(mix/pk*.82)*.80
wavfile.write(H+'/sound.wav',sr,(mix*32767).astype('int16'));json.dump(dict(T0=T0,DUR=DUR,land=len(land)),open(H+'/times.json','w'))
rms=lambda a,b:20*np.log10(np.sqrt((mix[int(a*sr):int(b*sr)]**2).mean())+1e-9);print({s:round(rms(T0[s],T0[s]+LEN[s]/FPS),1) for s in ORDER},'peak',np.abs(mix).max().round(3),'heels',sorted(k for k,_ in land)[:6],round(DUR,2))
