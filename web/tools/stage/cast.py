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
'clerk':dict(lash=1,src='clerk-2',m=1.78,looks=None,neck=(512,335),cut=[(340,322),(400,318),(438,300),(444,312),(456,326),(470,336),(490,345),(515,349),(540,345),(560,335),(576,322),(584,308),(592,298),(620,318),(700,322)],eyes=[(456,209,501,234),(526,207,572,235)],mouth=(516,290,60,0),sheet=[(456,502),(569,491),(569,687),(456,687)]),
'meilan':dict(lash=3,src='mei-lan-2',m=1.68,looks='right',neck=(495,318),cut=[(340,287),(425,287),(434,287),(441,296),(455,308),(472,319),(490,327),(505,328),(520,324),(535,312),(549,298),(556,290),(600,290),(700,290)],eyes=[(441,193,482,214),(508,192,549,213)],mouth=(493,272,50,0),cig=(520,275,44,20)),
}
SS=3;H=1240
def sheet(rgb,q):   # the clerk's magazine: his drawing holds a blank sheet, and this is what is printed on it
    from PIL import ImageDraw,ImageFont
    W,Hh=460,780;im=Image.new('RGB',(W,Hh),(233,226,206));d=ImageDraw.Draw(im);ink=(24,24,27);L=lambda p,w=9:d.line(p,fill=ink,width=w,joint='curve')
    ft=lambda n,z:ImageFont.truetype(os.environ.get('FONTS','godot/ui/fonts/')+n+'.ttf',z)
    d.rectangle((0,0,W,170),fill=(118,44,40));d.text((W/2,88),'PARATIISI',font=ft('BarlowCondensed-Bold',122),fill=(240,226,190),anchor='mm')
    d.rectangle((0,170,W,Hh),fill=(222,186,112));d.ellipse((250,215,390,355),fill=(244,226,164))
    d.polygon([(0,400),(110,290),(210,380),(330,300),(W,410),(W,520),(0,520)],fill=(112,132,132));L([(0,400),(110,290),(210,380),(330,300),(W,410)],7)
    d.rectangle((0,470,W,Hh),fill=(104,130,72));L([(0,470),(W,470)],7);d.polygon([(330,470),(400,470),(300,Hh),(170,Hh)],fill=(110,154,160))
    for x,y,r in((52,392,78),(120,430,46)):d.ellipse((x-r,y-r,x+r,y+r),fill=(72,104,62),outline=ink,width=8);d.line((x,y+r*.6,x,y+r+44),fill=ink,width=16)
    for x,h,c,k in((214,150,(170,72,52),(96,62,44)),(286,136,(84,104,140),(196,150,84)),(252,88,(206,170,80),(120,78,50))):   # a family, smiling at nothing
        y=640;d.polygon([(x-30,y),(x-22,y-h*.62),(x+22,y-h*.62),(x+30,y)],fill=c,outline=ink,width=7);z=h*.19;d.ellipse((x-z,y-h*.62-z*2,x+z,y-h*.62),fill=(222,172,140),outline=ink,width=7);d.chord((x-z,y-h*.62-z*2,x+z,y-h*.62),180,360,fill=k,outline=ink,width=6)
    d.rounded_rectangle((70,632,214,712),34,fill=(206,150,76),outline=ink,width=8);d.ellipse((24,574,132,690),fill=(142,84,44),outline=ink,width=8);d.ellipse((46,600,110,666),fill=(214,164,92),outline=ink,width=6)   # and the lion that lies down
    for x in(66,90):d.ellipse((x-5,622,x+5,632),fill=ink)
    L([(68,648),(78,654),(88,648)],6);L([(206,670),(250,690),(262,664)],10)
    a=np.asarray(im.resize((W,Hh))).astype('f4');M=cv2.getPerspectiveTransform(np.float32([(0,0),(W,0),(W,Hh),(0,Hh)]),np.float32(q));o=(rgb.shape[1],rgb.shape[0]);S2=2;M2=np.diag([S2,S2,1.])@M
    w=cv2.resize(cv2.warpPerspective(cv2.GaussianBlur(a,(0,0),.9),M2,(o[0]*S2,o[1]*S2),flags=cv2.INTER_LINEAR),o,interpolation=cv2.INTER_AREA)
    m=poly(rgb.shape,q)>0;pap=(np.abs(rgb-np.array([205,197,186.])).max(2)<26)&m;pap=cv2.morphologyEx(pap.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3)));n,lab,st,_=cv2.connectedComponentsWithStats(pap);pap=(lab==1+int(np.argmax(st[1:,4]))).astype(np.uint8);k=cv2.GaussianBlur(cv2.dilate(pap,np.ones((3,3))).astype('f4'),(0,0),.6)[...,None]
    w=w*.84+w.mean(2,keepdims=True)*.12   # print, a little tired
    return rgb*(1-k)+w*(rgb/np.array([205,197,186.])).clip(.5,1.08)*k
def poly(shape,p,s=1):
    m=np.zeros(shape[:2],np.uint8);cv2.fillPoly(m,[np.round(np.array(p,float)*s).astype(int)],255);return m
def cut(who):
    f=CAST[who];im=np.asarray(Image.open(f'{SRC}/{f["src"]}.png').convert('RGBA')).astype('f4');rgb,al=im[...,:3].copy(),im[...,3]/255
    solid=al>.5;ys,xs=np.where(solid);top,foot=ys.min(),ys.max();x0,x1=max(0,xs.min()-14),min(im.shape[1],xs.max()+15);y0,y1=top-14,foot+30
    if 'sheet' in f:rgb=sheet(rgb,f['sheet']).astype('f4')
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
        c=np.array([mx,my],float)+(u*w*.22 if 'cig' in f and name=='mouth3' else 0)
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
    if 'cig' in f:   # a cigarette in the corner of the mouth, a piece of its own: it wags when she talks (stage.js)
        cx,cy,l,deg2=f['cig'];big=np.zeros((al.shape[0]*SS,al.shape[1]*SS,4),np.uint8);e=np.array([np.cos(np.radians(deg2)),np.sin(np.radians(deg2))]);g=lambda t:tuple(np.round((np.array([cx,cy])+e*t)*SS).astype(int))
        for a0,a1,w,c in((-3,l,12.5,(20,20,23,255)),(0,12,6.5,(196,140,82,255)),(12,l-9,6.5,(236,231,218,255)),(l-9,l-4,6.5,(214,86,38,255)),(l-4,l-1,6.,(128,122,118,255))):cv2.line(big,g(a0),g(a1),c,int(w*SS),cv2.LINE_AA) if w>10 else cv2.fillPoly(big,[np.array([np.array(g(q))+np.array([-e[1],e[0]])*z*w*SS/2 for q,z in((a0,-1),(a1,-1),(a1,1),(a0,1))]).round().astype(np.int32)],c,cv2.LINE_AA)
        q=cv2.resize(big.astype('f4'),al.shape[::-1],interpolation=cv2.INTER_AREA);qa=q[...,3]/255;P['cig']=(q[...,:3]/np.maximum(qa,.01)[...,None],qa)
    k=H/(y1-y0);d=f'{OUT}/{who}';os.makedirs(d,exist_ok=True)
    for q in os.listdir(d):os.remove(f'{d}/{q}')
    pieces={};whole=None
    for n,(col,a) in P.items():
        a=np.clip(a,0,1);ys,xs=np.where(a>.004);bx=[max(xs.min()-2,0),max(ys.min()-2,0),min(xs.max()+3,a.shape[1]),min(ys.max()+3,a.shape[0])];c4=np.dstack([np.clip(col,0,255),a*255])[bx[1]:bx[3],bx[0]:bx[2]]
        i=Image.fromarray(c4.astype(np.uint8),'RGBA').convert('RGBa').resize((max(1,round((bx[2]-bx[0])*k)),max(1,round((bx[3]-bx[1])*k))),Image.LANCZOS).convert('RGBA');i.save(f'{d}/{n}.webp',quality=88,method=6);pieces[n]=[round(z*k,2) for z in(bx[0]-x0,bx[1]-y0,bx[2]-bx[0],bx[3]-bx[1])]
    ft=np.where(al[foot-40:foot+1]>.5)[1];J=dict(w=round((x1-x0)*k),h=H,feet=[round(((ft.min()+ft.max())/2-x0)*k,1),round((foot-6-y0)*k,1)],top=round((top-y0)*k,1),metres=f['m'],neck=[round((f['neck'][0]-x0)*k,1),round((f['neck'][1]-y0)*k,1)],looks=f['looks'],pieces=pieces)
    if 'cig' in f:cx,cy,l,deg2=f['cig'];z=np.radians(deg2);J['cig']=[round(v*k,2) for v in(cx-x0,cy-y0,cx+l*np.cos(z)-x0,cy+l*np.sin(z)-y0)]   # where she holds it, and where it burns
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
            c,J=show(w,on+(('cig',) if 'cig' in CAST[w] else ()),t);x=J['neck'][0];c=c.crop((int(x-190),0,int(x+190),360));r.append(np.asarray(c))
        rows.append(np.hstack(r))
    for k in range(0,len(rows),4):Image.fromarray(np.vstack(rows[k:k+4])).save(f's/faces{k//4}.png')
