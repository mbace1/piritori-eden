# The cast: cut a whole drawn person into a body, a head, three open mouths and two eyelids.
#   python cast.py <folder of drawings> <art/v3/stages/people> [who ...]
# The drawings are art-src/talk/incoming/<name>.png, 1024 x 1536 with a clear background. `cut` is the line between
# head and body, left to right, in the drawing's pixels; it runs in the ink of the jaw or the collar, so a head that
# turns a degree shows ink and never a gap. Mouths and closed eyes are drawn here, in the drawings' own manner.
import cv2,json,os,sys,numpy as np
from PIL import Image
INK=np.array([20,20,23.]);CAST={
'aatami':dict(lash=2,src='aatami-a',m=1.82,looks='right',neck=(512,352),cut=[(400,285),(436,292),(447,301),(452,312),(470,343),(480,357),(505,371),(527,375),(550,370),(560,358),(556,345),(548,332),(547,318),(556,316),(575,320),(700,320)],eyes=[(490,204,527,220),(551,213,583,229)],mouth=(526,273,44,8)),
'buyer':dict(lash=2,src='buyer-a',m=1.80,looks='left',neck=(525,340),cut=[(380,270),(445,270),(450,280),(455,296),(463,310),(478,331),(500,348),(527,357),(550,351),(570,336),(585,315),(593,296),(596,280),(597,267),(700,267)],eyes=[(467,203,506,222),(541,203,583,222)],mouth=(526,289,56,0)),
'esa':dict(lash=2,src='esa-a',m=1.86,looks='right',neck=(530,335),cut=[(380,298),(430,296),(455,291),(467,296),(470,305),(478,314),(508,341),(558,341),(583,314),(590,302),(594,290),(612,294),(700,294)],eyes=[(476,212,512,230),(544,211,580,229)],mouth=(533,281,54,-9)),
'kello':dict(lash=2,src='kello-a',m=1.76,looks='right',neck=(505,372),cut=[(340,272),(398,274),(412,286),(425,290),(422,330),(430,350),(437,362),(455,373),(480,382),(500,388),(522,389),(545,385),(570,372),(590,358),(597,340),(600,310),(599,292),(612,284),(622,274),(720,272)],eyes=[(447,214,490,240),(525,214,572,240)],mouth=(512,313,66,-3),beard=1),
'watcher':dict(hat=(405,80,612,330),src='watcher-a',m=1.79,looks='right',neck=(500,290),ring=[(495,105),(470,109),(448,128),(438,165),(434,200),(436,228),(446,256),(462,278),(478,291),(500,297),(520,293),(538,278),(550,255),(556,225),(557,180),(549,145),(532,120),(512,108)],eyes=[(447,187,481,202),(509,185,542,201)],mouth=(496,249,34,0)),
'dogowner':dict(src='dogowner-a',m=1.62,looks='right',neck=(530,345),cut=[(340,300),(430,308),(455,312),(460,322),(470,330),(480,335),(500,340),(512,337),(535,348),(560,342),(572,332),(580,326),(588,313),(596,312),(700,312)],eyes=[(488,238,526,258),(554,237,588,258)],mouth=(538,302,46,0)),
'runner':dict(src='runner-a',m=1.74,looks='right',neck=(505,342),cut=[(340,300),(420,310),(438,317),(445,316),(452,322),(462,333),(480,344),(505,348),(525,346),(540,336),(556,323),(560,316),(568,317),(580,314),(600,310),(700,310)],eyes=[(447,236,487,256),(517,236,557,257)],mouth=(503,310,40,0)),
'jaska':dict(reach=.56,side=0,lash=3,src='jaska-a',m=1.80,looks='right',neck=(520,350),cut=[(360,310),(462,316),(466,326),(468,336),(480,352),(500,366),(520,375),(538,376),(553,370),(562,357),(564,343),(568,334),(575,328),(700,328)],eyes=[(505,208,544,229),(572,206,606,227)],mouth=(555,281,54,2)),
'leena':dict(src='leena-a',m=1.70,looks='right',neck=(530,325),cut=[(340,318),(455,318),(482,314),(490,320),(510,331),(540,335),(562,331),(568,321),(580,318),(600,316),(700,312)],eyes=[(505,204,544,224),(576,204,610,223)],mouth=(560,278,42,0)),
'muscle':dict(src='muscle-a',m=1.92,looks='left',neck=(510,300),cut=[(340,240),(434,242),(440,262),(443,274),(455,290),(475,303),(495,310),(512,311),(530,307),(550,296),(568,280),(580,262),(583,240),(700,240)],eyes=[(453,183,495,200),(522,183,562,200)],mouth=(506,254,56,0)),
'sean':dict(src='sean-a',m=1.88,looks='left',neck=(522,425),cut=[(300,300),(385,305),(390,380),(400,398),(412,405),(425,422),(450,435),(470,442),(500,449),(525,451),(550,448),(575,440),(600,430),(615,415),(632,405),(645,395),(655,370),(660,300),(760,300)],eyes=[(433,212,494,235),(555,212,618,235)],mouth=(522,336,70,0),beard=1),
'anne':dict(src='anne-2',m=1.66,looks='right',neck=(512,335),cut=[(340,328),(440,328),(460,326),(472,326),(485,336),(500,341),(515,342),(530,340),(545,332),(556,325),(570,328),(600,328),(700,326)],eyes=[(454,206,497,228),(526,205,569,228)],mouth=(512,297,50,0)),
'clerk':dict(src='clerk-1',m=1.83,looks='right',neck=(515,315),cut=[(340,255),(445,272),(456,284),(468,300),(482,313),(497,323),(515,325),(535,323),(550,310),(563,293),(572,280),(578,270),(700,255)],eyes=[(459,193,502,211),(524,193,567,211)],mouth=(514,268,52,0)),
'meilan':dict(src='mei-lan-1',m=1.65,looks='right',neck=(503,335),cut=[(330,330),(400,328),(425,322),(436,310),(442,306),(450,314),(465,328),(485,337),(505,343),(525,339),(540,329),(550,318),(560,312),(700,312)],eyes=[(441,203,486,223),(519,201,560,221)],mouth=(504,277,52,0)),
# the other side of a fight (rivals.py)
'heavy':dict(src='heavy-a',m=1.86,looks='right',neck=(510,350),cut=[(340,262),(425,268),(429,308),(444,340),(470,361),(510,372),(550,361),(575,336),(589,306),(594,266),(700,262)],eyes=[(457,210,485,234),(532,209,560,233)],mouth=(512,296,56,-4),beard=1),
'lad':dict(reach=.5,src='lad-a',m=1.74,looks='right',neck=(520,345),cut=[(340,312),(440,316),(462,320),(472,308),(486,327),(505,344),(530,353),(553,346),(564,326),(574,300),(588,262),(700,255)],eyes=[(480,215,512,242),(543,215,577,240)],mouth=(530,303,50,0)),
'lookout':dict(reach=.5,src='lookout-a',m=1.80,looks='right',neck=(512,350),cut=[(340,290),(430,290),(437,296),(443,322),(466,351),(495,376),(530,378),(556,361),(580,327),(587,296),(592,290),(700,290)],eyes=[(453,208,495,237),(532,208,576,237)],mouth=(522,315,58,3)),
# PR 141 (art-src/crew/incoming)
'bruiser':dict(reach=.5,src='leather-a',m=1.88,looks='left',neck=(505,262),cut=[(330,200),(412,195),(421,202),(425,215),(430,233),(442,253),(460,268),(483,277),(507,277),(527,270),(550,260),(568,245),(578,223),(580,206),(597,207),(700,205)],eyes=[(439,133,467,148),(506,133,540,149)],mouth=(486,214,63,0),beard=1),
'raver':dict(side=-1,src='raver-a',m=1.82,looks='left',neck=(500,290),cut=[(330,262),(400,262),(423,261),(428,273),(437,290),(453,307),(473,313),(493,312),(513,303),(533,290),(552,272),(560,254),(570,255),(590,253),(690,250)],eyes=[(427,188,463,207),(488,183,533,202)],mouth=(483,255,65,-9)),
}
SS=3;H=1240
def poly(shape,p,s=1):
    m=np.zeros(shape[:2],np.uint8);cv2.fillPoly(m,[np.round(np.array(p,float)*s).astype(int)],255);return m
def cut(who):
    f=CAST[who];im=np.asarray(Image.open(f'{SRC}/{f["src"]}.png').convert('RGBA')).astype('f4');rgb,al=im[...,:3].copy(),im[...,3]/255
    solid=al>.5;ys,xs=np.where(solid);top,foot=ys.min(),ys.max();x0,x1=max(0,xs.min()-14),min(im.shape[1],xs.max()+15);y0,y1=top-14,foot+30
    # colour under the soft edge is ink, whatever the picture tool left there
    thin=(al<.98);near=cv2.inpaint(rgb.astype(np.uint8),((al<.6)&(cv2.dilate(solid.astype(np.uint8),np.ones((5,5)))>0)).astype(np.uint8),2,cv2.INPAINT_TELEA);rgb=np.where((thin&(al>.02))[...,None],near,rgb)
    h=(poly(al.shape,f['ring'],1) if 'ring' in f else poly(al.shape,[(f['cut'][0][0],0)]+f['cut']+[(f['cut'][-1][0],0)]))/255.;h=cv2.GaussianBlur(h.astype('f4'),(0,0),.7)
    under=(cv2.erode((h>.5).astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25)))==0)&(h>.5)      # ink behind the edge of the head
    body_a=al*(1-h);body=rgb.copy();lift=cv2.dilate(((h<.5)&(al>.9)).astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25)))>0
    if 'ring' in f:lift|=True
    put=under&lift&(cv2.erode((al>.9).astype(np.uint8),np.ones((5,5)))>0);seam=(h>.02)&(al>.9)&lift;body[(h>.5)]=INK;body=np.where(((h>.02)&(h<=.5))[...,None],rgb*(1-h[...,None])+INK*h[...,None],body);body_a=np.where(put|(seam&(h<=.5)),al,body_a)
    P={'body':(body,body_a),'head':(rgb,al*h)};b8=rgb.astype(np.uint8);lum=rgb.max(2);rng=np.random.default_rng(3)
    # closed eyes: skin over the eye, and the lid a full dark curve
    for i,(ax,ay,bx,by) in enumerate(f['eyes']):
        r=np.zeros(al.shape,np.uint8);g=f.get('lash',5);r[ay-g:by+5,ax-f.get('side',9):bx+f.get('side',9)+1]=1;white=(rgb.min(2)>196);dark=lum<105;m=((white|dark)&(r>0)).astype(np.uint8);core=np.zeros_like(r);cv2.ellipse(core,((ax+bx)//2,(ay+by)//2),((bx-ax)//2-2,(by-ay)//2-1),0,0,360,1,-1)
        n,lab=cv2.connectedComponents(m);keep=np.isin(lab,[k for k in np.unique(lab[core>0]) if k])|(core>0);keep=cv2.dilate(keep.astype(np.uint8),np.ones((5,5)));keep[:ay-g-1]=0
        ringm=(cv2.dilate(keep,np.ones((9,9)))>0)&(keep==0);px=rgb[ringm];px=px[(px.max(1)>150)&(px[:,0]-px[:,2]>12)];skin=np.median(px,0) if len(px)>20 else rgb[by+8,(ax+bx)//2];lay=np.zeros_like(rgb);lay[:]=skin*.985;lay+=cv2.GaussianBlur(rng.normal(0,5,al.shape).astype('f4'),(0,0),.8)[...,None]
        big=np.zeros((al.shape[0]*SS,al.shape[1]*SS),np.uint8);w=bx-ax;t=np.linspace(-1,1,31);cx,cy=(ax+bx)/2,ay+(by-ay)*.36;pts=np.stack([cx+t*w*.5,cy+(1-t*t)*(by-ay)*.40],1)
        for k in range(30):cv2.line(big,tuple(np.round(pts[k]*SS).astype(int)),tuple(np.round(pts[k+1]*SS).astype(int)),255,int(round(SS*(2.2+2.6*(1-t[k]**2)))),cv2.LINE_AA)
        ln=cv2.resize(big,al.shape[::-1],interpolation=cv2.INTER_AREA)[...,None]/255.;P[f'lid{i}']=(lay*(1-ln)+INK*ln,np.maximum(cv2.GaussianBlur(keep.astype('f4'),(0,0),1.),ln[...,0]))
    # mouths: the drawn line is painted out and an open one put in its place
    mx,my,w,deg=f['mouth'];a=np.radians(deg);u=np.array([np.cos(a),np.sin(a)]);v=np.array([-u[1],u[0]]);c=np.array([mx,my],float)
    band=poly(al.shape,[c+u*w*f.get('reach',.70)*p+v*w*q for p,q in((-1,-.26),(1,-.26),(1,.42),(-1,.42))])>0;med=cv2.medianBlur(b8,25).max(2).astype(int);line=((lum<med-22)&band).astype(np.uint8);line=cv2.dilate(line,np.ones((5,5),np.uint8));clean=rgb if f.get('beard') else cv2.inpaint(b8,line,5,cv2.INPAINT_TELEA).astype('f4')
    for name,wide,deep,drop in(('mouth1',.70,.22,-.02),('mouth2',.78,.46,-.05),('mouth3',.46,.40,-.04)):
        t=np.linspace(-1,1,41);W=w*wide/2;D=w*deep;rnd=2.6 if name!='mouth3' else 2.
        up=[c+u*W*s+v*(w*drop+D*.16*(1-(1-abs(s)**rnd)**(1/rnd))) for s in t] if name!='mouth3' else [c+u*W*np.cos(q)+v*(w*drop+D/2-D/2*np.sin(q)) for q in np.linspace(np.pi,0,41)]
        lo=[c+u*W*s+v*(w*drop+D*.16+D*.84*(1-abs(s)**rnd)**(1/rnd)) for s in t[::-1]] if name!='mouth3' else [c+u*W*np.cos(q)+v*(w*drop+D/2+D/2*np.sin(q)) for q in np.linspace(0,np.pi,41)]
        q=np.round(np.array(up+lo)*SS).astype(np.int32);sz=(al.shape[0]*SS,al.shape[1]*SS);hole=np.zeros(sz,np.uint8);cv2.fillPoly(hole,[q],255,cv2.LINE_AA);col=np.zeros(sz+(3,),np.uint8);col[:]=(58,24,28)
        tc=(c+v*(w*drop+D*1.02))*SS;cv2.ellipse(col,(int(tc[0]),int(tc[1])),(int(W*.72*SS),int(D*.42*SS)),deg,0,360,(196,98,100),-1,cv2.LINE_AA)
        if name=='mouth2':cv2.fillPoly(col,[np.round(np.array(up+[p+v*D*.20 for p in up[::-1]])*SS).astype(np.int32)],(240,236,226),cv2.LINE_AA)
        ring=np.zeros(sz,np.uint8);cv2.polylines(ring,[q],True,255,int(SS*3.4),cv2.LINE_AA);d=lambda z:cv2.resize(z,al.shape[::-1],interpolation=cv2.INTER_AREA).astype('f4');ho,ri,co=d(hole)[...,None]/255,d(ring)[...,None]/255,d(col)
        lay=clean*(1-ho)+co*ho;lay=lay*(1-ri)+INK*ri;patch=np.maximum(ho[...,0],ri[...,0]);patch=np.maximum(patch,cv2.GaussianBlur(cv2.dilate((patch>.05).astype(np.uint8),np.ones((3,3),np.uint8)).astype('f4'),(0,0),.8))
        if not f.get('beard'):patch=np.maximum(patch,cv2.GaussianBlur(cv2.dilate(line,np.ones((3,3),np.uint8)).astype('f4'),(0,0),1.))
        P[name]=(lay,patch)
    k=H/(y1-y0);d=f'{OUT}/{who}';os.makedirs(d,exist_ok=True)
    for q in os.listdir(d):os.remove(f'{d}/{q}')
    pieces={};whole=None
    for n,(col,a) in P.items():
        a=np.clip(a,0,1);ys,xs=np.where(a>.004);bx=[max(xs.min()-2,0),max(ys.min()-2,0),min(xs.max()+3,a.shape[1]),min(ys.max()+3,a.shape[0])];c4=np.dstack([np.clip(col,0,255),a*255])[bx[1]:bx[3],bx[0]:bx[2]]
        i=Image.fromarray(c4.astype(np.uint8),'RGBA').convert('RGBa').resize((max(1,round((bx[2]-bx[0])*k)),max(1,round((bx[3]-bx[1])*k))),Image.LANCZOS).convert('RGBA');i.save(f'{d}/{n}.webp',quality=88,method=6);pieces[n]=[round(z*k,2) for z in(bx[0]-x0,bx[1]-y0,bx[2]-bx[0],bx[3]-bx[1])]
    ft=np.where(al[foot-40:foot+1]>.5)[1];J=dict(w=round((x1-x0)*k),h=H,feet=[round(((ft.min()+ft.max())/2-x0)*k,1),round((foot-6-y0)*k,1)],top=round((top-y0)*k,1),metres=f['m'],neck=[round((f['neck'][0]-x0)*k,1),round((f['neck'][1]-y0)*k,1)],looks=f['looks'],pieces=pieces)
    if 'hat' in f:a,b,c2,e=f['hat'];J['hat']=[round(z*k,2) for z in(a-x0,b-y0,c2-a,e-b)]   # as much of the head as the hood shows
    json.dump(J,open(f'{d}/figure.json','w'));print(who,J['w'],sum(os.path.getsize(f'{d}/{q}') for q in os.listdir(d))//1024,'KB')
def flat(who):   # the same person from the waist up, for a telephone that cannot draw a live place (talk.js lays these over one another)
    T=os.path.join(OUT,'..','..','talk');F=json.load(open(f'{OUT}/{who}/figure.json'));W,B=F['w'],620;d=f'{T}/{who}';os.makedirs(d,exist_ok=True);box={}
    for q in os.listdir(d):os.remove(f'{d}/{q}')
    for n,(x,y,w,h) in F['pieces'].items():
        i=Image.open(f'{OUT}/{who}/{n}.webp').convert('RGBA');i=i.crop((0,0,i.width,round(B-y))) if n=='body' else i;i.save(f'{d}/{n}.webp',quality=86,method=6);box[n]=[round(x/W,4),round(y/B,4),round(i.width/W,4),round(i.height/B,4)]
    J=json.load(open(T+'/talk.json'));f=CAST[who];lids=[F['pieces']['lid0'],F['pieces']['lid1']];e=dict(size=[W,B],neck=[round(F['neck'][0]/W,4),round(F['neck'][1]/B,4)],eyes=[round((lids[0][0]+lids[1][0]+lids[1][2])/2/W,4),round((lids[0][1]+lids[0][3]/2)/B,4)],source=f'art-src/talk/incoming/{f["src"]}.png',pieces=box)
    if 'hat' in F:x,y,w,h=F['hat'];e['hat']=[round(x/W,4),round(y/B,4),round(w/W,4),round(h/B,4)]
    J['faces'][who]=e;json.dump(J,open(T+'/talk.json','w'),indent=1)
def show(who,on=(),turn=0):   # put together again, as the game does
    d=f'{OUT}/{who}';J=json.load(open(d+'/figure.json'));C=Image.new('RGBA',(J['w'],J['h']),(150,160,165,255))
    def put(n,rot=0):
        l=Image.new('RGBA',C.size);x,y,w,h=J['pieces'][n];l.paste(Image.open(f'{d}/{n}.webp').convert('RGBA').resize((round(w),round(h))),(round(x),round(y)));C.alpha_composite(l.rotate(rot,center=tuple(J['neck']),resample=Image.BICUBIC) if rot else l)
    put('body')
    for n in('head',)+tuple(on):put(n,turn)
    return C.convert('RGB'),J
if __name__=='__main__':
    SRC,OUT=sys.argv[1:3];who=sys.argv[3:] or list(CAST)
    for w in who:cut(w);os.path.isdir(os.path.join(OUT,'..','..','talk')) and flat(w)
    rows=[]
    for w in who:
        r=[]
        for on,t in(((),0),(('mouth1',),1.4),(('mouth2',),-1.4),(('mouth3','lid0','lid1'),0)):
            c,J=show(w,on,t);x=J['neck'][0];c=c.crop((int(x-190),0,int(x+190),360));r.append(np.asarray(c))
        rows.append(np.hstack(r))
    for k in range(0,len(rows),4):Image.fromarray(np.vstack(rows[k:k+4])).save(f's/faces{k//4}.png')
