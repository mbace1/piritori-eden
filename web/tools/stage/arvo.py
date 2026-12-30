# Arvo on the evening news: the drawing the owner picked (art-src/cutins/arvo, the yellow jacket), with the pen and the paper of the drawn people, and his studio.
#   python arvo.py <repo>   -> art/v3/presenter/arvo/{studio,arvo,shut,say1,say2,say3}.webp
import sys,numpy as np,cv2
from PIL import Image,ImageDraw
R=sys.argv[1];O=R+'/art/v3/presenter/arvo/';K=2;INK=np.array([26,20,20],'f4')
import os;os.makedirs(O,exist_ok=True);rng=np.random.default_rng(4)
def noise(h,w,s):
    n=rng.standard_normal((int(h/s)+3,int(w/s)+3)).astype('f4');return cv2.resize(n,(int(n.shape[1]*s),int(n.shape[0]*s)),interpolation=cv2.INTER_CUBIC)[:h,:w]
g=np.array(Image.open(R+'/art-src/cutins/arvo/out/_figure.png').convert('RGBA')).astype('f4')
# what is left of the old grey wall behind him goes
wall=(np.abs(g[...,:3]-np.array([160,158,148])).max(-1)<26)&(g[...,:3].max(-1)-g[...,:3].min(-1)<24);edge=cv2.dilate((g[...,3]<128).astype('u1'),np.ones((25,25),'u1'));g[...,3][wall&(edge>0)&(np.arange(g.shape[0])[:,None]<330)]=0
a=(g[...,3]>127).astype('u1');n,l,st,_=cv2.connectedComponentsWithStats(a);a=(l==1+st[1:,4].argmax()).astype('f4')
rgb=cv2.inpaint(g[...,:3].astype('u1'),(cv2.erode(a,np.ones((3,3)))<.5).astype('u1'),4,cv2.INPAINT_TELEA) if 0 else g[...,:3]
H,W=[v*K for v in a.shape];big=lambda x,i=cv2.INTER_CUBIC:cv2.resize(x,(W,H),interpolation=i)
al=np.clip((cv2.GaussianBlur(big(a),(0,0),3.2)-.5)*2.2+.5,0,1)
c=np.clip(big(rgb),0,255);inside=big(cv2.erode(a,np.ones((5,5))),cv2.INTER_LINEAR);far=cv2.inpaint(c.astype('u1'),(inside<.6).astype('u1'),3,cv2.INPAINT_NS).astype('f4') if 0 else c
c=cv2.bilateralFilter(c.astype('f4'),0,16,4)
lab=cv2.cvtColor((c/255).astype('f4'),cv2.COLOR_RGB2LAB);s=cv2.GaussianBlur(lab,(0,0),1.4)
gx,gy=[cv2.Sobel(s,cv2.CV_32F,*d,ksize=3)/8 for d in((1,0),(0,1))];m=np.sqrt((gx**2+gy**2).sum(-1))
line=np.clip((m-2.6)/4.2,0,1);line=cv2.GaussianBlur(line,(0,0),.8)
# the original's sleeves end in a torn corner at each elbow, and white shows between arm and side: sewn up
for q in ([(150,1370),(74,1420),(84,1462),(116,1510),(146,1520),(200,1440)],[(1450,1370),(1528,1420),(1518,1462),(1486,1510),(1456,1520),(1400,1440)]):
    m_=np.zeros((H,W),'u1');cv2.fillPoly(m_,[np.array(q,np.int32)],1);m_=cv2.GaussianBlur(m_.astype('f4'),(0,0),6)>.5;new=m_&(al<.9);c[new]=np.median(c[1420:1470,250:330].reshape(-1,3),0);al[m_]=1
for x0,x1 in((365,412),(1190,1240)):
    b_=c[1310:1402,x0:x1];w_=(b_.max(-1)-b_.min(-1)<45)&(b_.mean(-1)>90);w_=cv2.dilate(w_.astype('u1'),np.ones((9,9),'u1'))>0;b_[w_]=np.median(c[1230:1290,385:400].reshape(-1,3),0)
rim=np.clip(cv2.GaussianBlur((al>.5).astype('f4'),(0,0),1.)-cv2.erode((al>.5).astype('f4'),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9))),0,1)
wob=np.clip(.86+noise(H,W,34)*.12,.5,1.1);k=np.clip(np.maximum(line*.62,rim)*wob,0,1)
# paint: a little darker and warmer, light from the upper left, dry patches
y,x=np.mgrid[0:H,0:W].astype('f4');shade=1-.20*np.clip((x/W-.42)*1.6+(y/H-.35)*.5,-.2,1)
pap=noise(H,W,2.2)*.012+noise(H,W,11)*.014+noise(H,W,90)*.02
gl=cv2.cvtColor((c/255).astype('f4'),cv2.COLOR_RGB2HSV);gl[...,1]*=.90;c=cv2.cvtColor(gl,cv2.COLOR_HSV2RGB)*255*np.array([.93,.89,.84],'f4')
c=c*shade[...,None]*(1+pap[...,None]);body=c*(1-k[...,None])+INK*k[...,None]
def save(img,al,name,box=None):
    im=Image.fromarray(np.dstack([np.clip(img,0,255),np.clip(al,0,1)*255]).astype('u1'),'RGBA')
    im.save(O+name+'.webp',quality=86,method=6)
save(body,al,'arvo')
def layer(f):
    im=Image.new('RGBA',(W*2,H*2),(0,0,0,0));f(ImageDraw.Draw(im),lambda *p:[(q[0]*K*2,q[1]*K*2) for q in p]);return im.resize((W,H),1)

# his own skin where the closed mouth and the open eyes were: painted shut from what is round them
def bare(boxes,r):
    m=np.zeros((H,W),'u1')
    for x0,y0,x1,y1 in boxes:cv2.ellipse(m,(int((x0+x1)/2*K),int((y0+y1)/2*K)),(int((x1-x0)/2*K),int((y1-y0)/2*K)),0,0,360,1,-1)
    p=cv2.inpaint(np.clip(body,0,255).astype('u1'),m,r,cv2.INPAINT_TELEA);p=cv2.GaussianBlur(p,(0,0),2.5);A=cv2.GaussianBlur(cv2.dilate(m,np.ones((3,3),'u1')).astype('f4'),(0,0),1.5);return Image.fromarray(np.dstack([p,np.clip(A,0,1)*255]).astype('u1'),'RGBA')
dk=(34,16,16,255)
def arc(x0,x1,y,b,n=24):return [(x0+(x1-x0)*i/n,y+b*(1-(2*i/n-1)**2)) for i in range(n+1)]
for i,(w,h) in enumerate(((36,7),(30,13),(21,15))):
    def f(d,P):
        cx,cy=402,286;up,lo=arc(cx-w,cx+w,cy-1,1.5),arc(cx-w,cx+w,cy-1,h);d.polygon(P(*(up+lo[::-1])),fill=(70,26,26,255))
        d.polygon(P(*([(q[0]*.86+cx*.14,q[1]+.4) for q in up]+[(q[0]*.82+cx*.18,cy-1+(q[1]-cy+1)*.42) for q in lo][::-1])),fill=(232,224,206,255))
        d.line(P(*(up)),fill=dk,width=9,joint='curve');d.line(P(*lo),fill=(96,42,36,255),width=6,joint='curve');d.line(P(*arc(cx-w*.5,cx+w*.5,cy+h+4,2)),fill=(150,88,68,255),width=6)
        for q in(-1,1):d.line(P((cx+q*w,cy-1),(cx+q*(w+5),cy-4)),fill=dk,width=6)
    im=bare([(350,276,454,297)],6);im.alpha_composite(layer(f));im.save(O+f'say{i+1}.webp',quality=88)
def lids(d,P):
    for x,y,w,h in((340,196,42,18),(420,196,44,18)):
        d.line(P(*arc(x+3,x+w-3,y+h*.56,4)),fill=dk,width=8,joint='curve')
m=np.zeros((H,W),'u1')
for x0,x1 in((343,380),(423,462)):cv2.ellipse(m,(int((x0+x1)/2*K),int(205.5*K)),(int((x1-x0)/2*K),int(9.5*K)),0,0,360,1,-1)
sk=np.median(body[int(222*K):int(228*K),int(355*K):int(372*K)].reshape(-1,3),0)*np.array([.97,.95,.94]);im=Image.fromarray(np.dstack([np.clip(sk*(1+pap[...,None]),0,255),np.clip(cv2.GaussianBlur(m.astype('f4'),(0,0),2),0,1)*255]).astype('u1'),'RGBA');im.alpha_composite(layer(lids));im.save(O+'shut.webp',quality=86)
# the studio: a cloth wall in two blues, a drawn map of the city with its lines, a clock without a maker, a wooden desk
SW,SH=1200,1200;s=Image.new('RGB',(SW*2,SH*2),(48,74,92));d=ImageDraw.Draw(s);q=lambda *v:[a*2 for a in v]
for i in range(9):d.rectangle(q(i*140-20,0,i*140+118,840),fill=(52,80,98) if i%2 else (44,69,87));d.line(q(i*140-20,0,i*140-20,840),fill=(28,42,56),width=5)
d.rectangle(q(66,96,1134,640),fill=(28,44,60),outline=(20,20,24),width=12);d.rectangle(q(84,114,1116,622),fill=(38,60,78))
d.polygon(q(84,622,84,470,200,440,300,500,420,470,520,540,640,520,760,560,900,500,1010,520,1116,440,1116,622),fill=(70,116,134))
for p,cl in(((130,560,260,430,420,380,560,250,760,220,980,150),(222,118,70)),((300,130,360,300,470,360,560,470,700,500),(120,170,196)),((420,130,560,250,600,420,560,600),(196,176,120))):
    d.line(q(*p),fill=(22,24,28),width=26,joint='curve');d.line(q(*p),fill=cl,width=15,joint='curve')
for x,y in((260,430),(560,250),(980,150),(470,360),(600,420),(760,220)):d.ellipse(q(x-13,y-13,x+13,y+13),fill=(236,226,200),outline=(22,24,28),width=8)
d.ellipse(q(1010,6,1100,96),fill=(232,224,200),outline=(20,20,24),width=12);d.line(q(1055,51,1055,20),fill=(20,20,24),width=10);d.line(q(1055,51,1034,64),fill=(20,20,24),width=12)
d.rectangle(q(0,840,1200,1200),fill=(112,72,44));d.rectangle(q(0,840,1200,866),fill=(150,100,60));d.line(q(0,840,1200,840),fill=(20,20,24),width=12);d.line(q(0,868,1200,868),fill=(40,24,16),width=7)
for i in range(1,5):d.line(q(i*240,868,i*240,1200),fill=(60,36,22),width=7)
s=np.array(s.resize((SW,SH),1)).astype('f4');y,x=np.mgrid[0:SH,0:SW].astype('f4');warm=np.exp(-(((x-600)/520)**2+((y-520)/520)**2));s*=(.62+.55*warm)[...,None]
s=s*(1+(noise(SH,SW,2)*.02+noise(SH,SW,14)*.03+noise(SH,SW,120)*.05)[...,None]);step=s.mean(-1,keepdims=True);s=s*((np.round(step/14)*14*.4+step*.6+2)/(step+2))
Image.fromarray(np.clip(s,0,255).astype('u1')).save(O+'studio.webp',quality=82,method=6)
# the front of the desk he leans on: it stands before him, so his arms rest on something
DW,DH=1200,420;s=Image.new('RGB',(DW*2,DH*2),(104,64,38));d=ImageDraw.Draw(s)
for i in range(6):d.rectangle(q(i*200,58,i*200+200,DH),fill=((104,64,38),(97,59,35))[i%2]);d.line(q(i*200,58,i*200,DH),fill=(46,27,17),width=9)
d.rectangle(q(0,0,DW,58),fill=(158,104,62));d.line(q(0,5,DW,5),fill=(20,20,24),width=14);d.line(q(0,58,DW,58),fill=(20,20,24),width=11)
for i in range(26):x=(i*173)%1200;d.line(q(x,20+i*7%30,x+60+i*11%90,21+i*7%30),fill=(126,78,45),width=4)
s=np.array(s.resize((DW,DH),1)).astype('f4');y,x=np.mgrid[0:DH,0:DW].astype('f4');s*=(.55+.42*np.exp(-((x-600)/560)**2)-.12*np.clip(y/DH,0,1))[...,None];s*=(1+(noise(DH,DW,2)*.02+noise(DH,DW,16)*.035+noise(DH,DW,110)*.05)[...,None])
Image.fromarray(np.clip(s,0,255).astype('u1')).save(O+'desk.webp',quality=82,method=6)
st=Image.open(O+'studio.webp').convert('RGBA');fr=[]
for e in((),('say1',),('say2',),('say3','shut')):
    b=st.copy();m=Image.open(O+'arvo.webp').convert('RGBA')
    for n_ in e:m.alpha_composite(Image.open(O+n_+'.webp').convert('RGBA'))
    m=m.resize((980,1004),1);b.alpha_composite(m,(110,-0+110));fr.append(b.crop((100,60,1100,1160)).convert('RGB'))
o=Image.new('RGB',(2000,1100));o.paste(fr[0],(0,0));[o.paste(z.crop((330,60,680,480)).resize((458,550)),(1010+(i%2)*470,i//2*550)) for i,z in enumerate(fr)];o.save(sys.argv[2] if len(sys.argv)>2 else '/tmp/arvo.jpg')
print({n_:os.path.getsize(O+n_)//1024 for n_ in os.listdir(O)})
