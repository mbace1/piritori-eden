# The man in the fur hat (v4.143): the drawn man of the old film, and a karvalakki drawn with the cast's own pen.
#   python furhat.py <repo> [look.jpg]  -> art/v3/stages/people/furhat/
import sys,json,shutil,math,random
from PIL import Image,ImageDraw,ImageFilter
R=sys.argv[1]+'/art/v3/stages/people/';A,B=R+'buyer/',R+'furhat/'
shutil.copytree(A,B,dirs_exist_ok=True);f=json.load(open(A+'figure.json'));h=Image.open(A+'head.webp').convert('RGBA');x,y,w,hh=f['pieces']['head'];k=h.width/w
UP,SIDE=int(.30*h.height),int(.13*h.width);W,H=h.width+2*SIDE,h.height+UP;S=3;rnd=random.Random(41)
im=Image.new('RGBA',(W*S,H*S),(0,0,0,0));d=ImageDraw.Draw(im);INK=(26,19,18,255);cx=W/2;P=lambda q:[(a*S,b*S) for a,b in q]
def fur(pts,deep,every=9):   # a closed outline that ends in tufts, all lying the way the hair lies
    o=[];n=len(pts)
    for i in range(n):
        (ax,ay),(bx,by)=pts[i],pts[(i+1)%n];L=math.hypot(bx-ax,by-ay);m=max(1,round(L/every));nx,ny=(by-ay)/max(L,1e-6),-(bx-ax)/max(L,1e-6)
        for j in range(m):
            t=j/m;q=deep*rnd.choice((.25,.4,.6,1.0,1.25));lie=rnd.uniform(.62,.95);at=lambda v,e:(ax+(bx-ax)*v+nx*e,ay+(by-ay)*v+ny*e);o+=[at(t,0),at(t+.3/m,q*.55),at(t+lie/m,q),at(t+(lie+.06)/m,q*.35)]
    return o
def shape(pts,fill,line):d.polygon(P(pts),fill=fill);d.line(P(pts+pts[:2]),fill=INK,width=int(line*S),joint='curve')
def arc(x0,x1,y0,rise,n=20,p=1):return [(x0+(x1-x0)*i/n,y0-rise*math.sin(math.pi*i/n)**p) for i in range(n+1)]
u=h.width/100;L=max(3.2,u*2.1);top=UP;brow=top+h.height*.27
def tufts(pts,cols,n,long,wide):
    from PIL import ImageDraw as I
    m=Image.new('L',im.size,0);I.Draw(m).polygon(P(pts),fill=255);x0,x1=min(p[0] for p in pts),max(p[0] for p in pts);y0,y1=min(p[1] for p in pts),max(p[1] for p in pts);t=Image.new('RGBA',im.size,(0,0,0,0));e=I.Draw(t)
    for _ in range(n):
        a,b=rnd.uniform(x0,x1),rnd.uniform(y0,y1);l=long*rnd.uniform(.6,1.3);s=(a-cx)/W*1.1+rnd.uniform(-.12,.12);e.line(P([(a,b),(a+s*l*.5,b+l*.55),(a+s*l*1.1,b+l)]),fill=rnd.choice(cols),width=int(wide*S),joint='curve')
    t.putalpha(Image.composite(t.getchannel('A'),Image.new('L',im.size,0),m));im.alpha_composite(t)
FUR,DK,LT=(104,74,50,255),(70,48,34,255),(142,106,74,255)
# the cloth crown behind, the two flaps over the ears, and the turned-up front over it all
crown=arc(cx-43*u,cx+43*u,brow-6*u,24*u+UP*.62,40,.42)+[(cx+42*u,brow),(cx-42*u,brow)];shape(crown,(58,54,58,255),L)
for q in(-9,14):d.line(P([(cx+q*u,brow-30*u),(cx+q*1.3*u,brow-22*u-UP*.35),(cx+q*.8*u,brow-34*u-UP*.5)]),fill=(36,32,36,255),width=int(L*.6*S),joint='curve')
for s in(-1,1):
    flap=[(cx+s*38*u,brow-4*u),(cx+s*54*u,brow+2*u),(cx+s*57*u,brow+30*u),(cx+s*50*u,brow+50*u),(cx+s*41*u,brow+46*u),(cx+s*40*u,brow+22*u)];flap=flap if s<0 else flap[::-1];flap=flap[::-1]
    shape(fur(flap,3.6*u,9*u),FUR,L);tufts(flap,[DK,LT,DK],60,11*u,1.0*u)
band=arc(cx-54*u,cx+54*u,brow-15*u,22*u,16)+arc(cx-55*u,cx+55*u,brow+7*u,9*u,16)[::-1];shape(fur(band,3.8*u,10*u),FUR,L);tufts(band,[DK,LT,DK,LT],190,12*u,1.0*u)
im=im.resize((W,H),1);o=Image.new('RGBA',(W,H),(0,0,0,0));o.alpha_composite(h,(SIDE,UP));sh=Image.new('RGBA',(W,H),(0,0,0,0));sh.putalpha(im.getchannel('A').point(lambda v:v*.34));sh=sh.transform(sh.size,0,(1,0,0,0,1,-3.2*u));face=o.getchannel('A');sh.putalpha(Image.composite(sh.getchannel('A'),Image.new('L',(W,H),0),face));o.alpha_composite(sh);o.alpha_composite(im)
o.save(B+'head.webp',quality=90,method=6);f['pieces']['head']=[round(v,2) for v in(x-SIDE/k,y-UP/k,W/k,H/k)];f['top']=round(f['top']-UP/k*.8,2);json.dump(f,open(B+'figure.json','w'))
if len(sys.argv)>2:
    g=Image.new('RGB',(900,900),(120,120,120));z=o.copy();z.thumbnail((520,880));g.paste(z,(10,10),z);q=Image.new('RGBA',(int(f['w']+80),int(f['h']+120)),(0,0,0,0))
    for n in('body','head'):
        b=f['pieces'][n];i=Image.open(B+n+'.webp').convert('RGBA').resize((int(b[2]),int(b[3])));q.alpha_composite(i,(int(b[0]+40),int(b[1]+110)))
    q.thumbnail((340,880));g.paste(q,(540,10),q);g.save(sys.argv[2])
