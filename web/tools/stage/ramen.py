# Tokon Ramen on Vaasankatu, after the owner's own painting of the counter (art-src/scenes/toko-noodles-empty-v03.png).
# x along the counter, y into the kitchen, metres. The guests sit at y<0; the street is behind them.
from piri import *
import piri
WD=(0x5b4431,0x4d3827,0x67503a)
def kata(d,x,y,s,w,c):      # ラーメン, one under the other, in strokes
    q=lambda *p:d.line([(x+a*s,y+b*s) for a,b in p],fill=c,width=w,joint='curve')
    q((.22,.14),(.78,.14));q((.14,.40),(.84,.40),(.74,.70),(.44,.94));y+=s*1.06
    q((.5,.10),(.5,.88));y+=s*1.0
    q((.72,.08),(.52,.56),(.16,.92));q((.26,.30),(.80,.78));y+=s*1.06
    q((.16,.20),(.40,.40));q((.14,.90),(.52,.78),(.86,.32))
def bowlpic(d,x,y,s,c,w):
    d.pieslice((x-s,y-s*.95,x+s,y+s*.95),0,180,fill=c);d.rectangle((x-s*.42,y+s*.88,x+s*.42,y+s*1.08),fill=c)
    for k in(-.45,0,.45):d.line([(x+s*(k+.10*math.sin(t*1.5)),y-s*(.22+t*.22)) for t in range(5)],fill=c,width=w,joint='curve')
def nz(h,w,sy,sx,seed):   # soft noise, stretched
    q=np.random.default_rng(seed).random((int(h/sy)+3,int(w/sx)+3))*255;return np.asarray(Image.fromarray(q.astype('uint8')).resize((w,h),3),float)/255-.5
def lay(im,a):im.paste(Image.fromarray(np.clip(a,0,255).astype('uint8')))
def wood(im,base,seed,rows=1,k=300,worn=.0,cols=1):   # boards lying down, one under the other, each its own tone, with grain, gaps, nails and scuffs
    W,H=im.size;R_=random.Random(seed);a=np.zeros((H,W,3));bh=H/rows
    for i in range(rows):
        y0,y1=int(i*bh),int((i+1)*bh);x=0
        while x<W:
            e=min(W,x+int(R_.uniform(.7,1.7)*k)) if cols else W;t=R_.uniform(.78,1.14);w,h=e-x,y1-y0;sd=R_.randrange(9999);g=nz(h,w,3,k*.8,sd)*.55+nz(h,w,9,k*.5,sd+1)*.4+nz(h,w,k*.3,k*.6,sd+2)*.35
            q=np.array(base)*t*(1+g[...,None]);wr=np.clip(nz(h,w,k*.05,k*.35,sd+3)*4-1.1+worn,0,1)[...,None];q=q*(1-wr*.5)+np.array([168,136,98])*wr*.5
            q[:2]*=.35;q[-2:]*=.45;q[2:5]*=1.16;q[:,:2]*=.4;a[y0:y1,x:e]=q
            for nx in(9,w-12):
                for ny in(h*.25,h*.75):
                    if w>40:a[y0+int(ny)-2:y0+int(ny)+2,x+nx:x+nx+4]=(26,20,16)
            x=e
    lay(im,a)
def plaster(im,base,seed,k,low=.0):   # old paint: smoke at the top, hands and splashes at the bottom, a crack, a patch where the paint is gone
    W,H=im.size;a=np.ones((H,W,3))*np.array(base);a*=(1+nz(H,W,k*.5,k*.6,seed)*.34+nz(H,W,k*.12,k*.12,seed+1)*.16+nz(H,W,4,4,seed+2)*.07)[...,None];y=np.linspace(0,1,H)[:,None,None];a*=1-.42*np.clip(.34-y,0,1)/.34-.30*np.clip(y-.72,0,1)/.28
    dr=np.clip(nz(H,W,H*2,7,seed+3)*3-.75,0,1)*np.clip(1.2-y[...,0]*1.3,0,1);a*=1-.30*dr[...,None]
    ch=np.clip((nz(H,W,k*.16,k*.18,seed+4)+nz(H,W,k*.04,k*.05,seed+5)*.5)*9-3.2,0,1)[...,None];a=a*(1-ch)+np.array([150,138,112])*(.9+nz(H,W,9,9,seed+6)[...,None]*.3)*ch;lay(im,a)
    d=ImageDraw.Draw(im);R_=random.Random(seed)
    for _ in range(3):
        x,yy=R_.uniform(0,W),0 if R_.random()<.5 else R_.uniform(0,H*.6);q=[(x,yy)]
        for i in range(16):x+=R_.uniform(-.03,.035)*k;yy+=R_.uniform(.01,.05)*k;q.append((x,yy))
        d.line(q,fill=tuple(int(v*.5) for v in base),width=2)
def lacquer(im,k,seed=3):   # the counter: red paint worn through to the wood where elbows go, rings from bowls, scratches
    W,H=im.size;g=nz(H,W,5,k*1.2,seed)*.22+nz(H,W,k*.2,k*.6,seed+1)*.30;a=np.array([96,20,14])*(1+g[...,None]);y=np.linspace(0,1,H)[:,None]
    wr=np.clip((nz(H,W,k*.05,k*.22,seed+2)+nz(H,W,3,k*.12,seed+3)*.5)*5-1.45+1.9*np.clip(y-.80,0,1)/.2,0,1)[...,None];a=a*(1-wr*.75)+np.array([118,74,46])*(1+g[...,None])*wr*.75;lay(im,a);d=ImageDraw.Draw(im,'RGBA');R_=random.Random(seed)
    for _ in range(34):x,yy,q=R_.uniform(0,W),R_.uniform(H*.1,H*.9),R_.uniform(.035,.075)*k;z=R_.uniform(0,300);d.arc((x-q,yy-q,x+q,yy+q),z,z+R_.uniform(120,330),fill=(48,8,10,150) if R_.random()<.6 else (190,110,84,80),width=R_.choice((4,5,7)))
    for _ in range(170):x,yy=R_.uniform(0,W),R_.uniform(0,H);l=R_.uniform(.03,.3)*k;t=R_.uniform(-.35,.35);d.line((x,yy,x+l*math.cos(t),yy+l*math.sin(t)),fill=(224,164,130,60) if R_.random()<.5 else (44,10,10,90),width=R_.choice((1,1,2,3)))
JP='/usr/share/fonts/opentype/ipafont-gothic/ipag.ttf'   # the game's own Japanese font is a subset without the names of dishes
class Ramen(Piri):
    def sheet(s,b,x0,x1,z0,z1,y,mat,face=1,W=None,H=None,ox=0,oz=0):   # a painted face; W,H: how much wall the picture holds
        W=W or x1-x0;H=H or z1-z0;u=lambda x:(x-ox)/W if W!=x1-x0 else (x-x0)/W;v=lambda z:(z-oz)/H if H!=z1-z0 else (z-z0)/H;p=[(x0,y,z0),(x1,y,z0),(x1,y,z1),(x0,y,z1)];t=[(u(x),v(z)) for x,_,z in p]
        b.poly(p if face>0 else p[::-1],[(0,1,2,3)],mat,t if face>0 else t[::-1])
    def pt(s,name,path,p=0.,rough=.7):return s.picm(name,path,p,rough)
    def bowls(s,b,x,y,z,r,cols,seg=28):
        for i,c in enumerate(cols):
            m=s.m('bowl%d'%c,c,.4,dirt=.12);h=r*.62;q=z+i*r*.24;b.turned([(r*.42,q),(r*.44,q+.02),(r*.80,q+h*.45),(r,q+h),(r*.95,q+h-.004),(r*.72,q+h*.42),(0,q+.04)],(x,y,0),m,seg)
    def build(s,**k):
        M=s.m;w0,w1,w2=[M('wood%d'%i,c,.62,dirt=.55,scale=.5) for i,c in enumerate(WD)];dark=M('dwood',0x33281f,.7,dirt=.5,scale=.4);red=M('ctop',0x5c1a14,.6,dirt=.55,scale=.7,spec=.35);wallg=M('wallg',0x4b4a34,.85,dirt=.45,scale=.3);wallb=M('wallb',0x35414c,.85,dirt=.45,scale=.3);steel=M('steelk',0x8b908c,.30,.55,dirt=.4,scale=.6);black=M('blackk',0x23231f,.45,dirt=.3);plast=M('till',0xc3b79a,.5,dirt=.3,scale=.6);r=random.Random(4)
        W0,W1,YB,YF,H=-.6,6.3,2.25,-3.4,2.75
        b=Build('room')
        # floor boards, ceiling, the back wall: green behind the shelves, tiles behind the stove
        for i in range(int((W1-W0)/.34)+1):
            x=W0+i*.34;b.box(x+.004,x+.336,YF-.1,YB,-.04,0,[w1,w2,w0][r.randrange(3)])
        b.box(W0,W1,YF,YB,-.08,-.03,dark);b.quad((W0,YF,H),(W0,YB,H),(W1,YB,H),(W1,YF,H),M('ceil',0x4a4436,.9,dirt=.4))
        for y in(-2.6,-1.5,-.35,.85):b.box(W0,W1,y,y+.12,H-.16,H,dark)
        s.wall(b,1,1,(),lambda x,z:wallg) if 0 else None
        s.sheet(b,W0,4.72,.88,H,YB-.006,s.pt('plg',sign_tex('ram_plg',5.32,1.87,lambda d,k,im:plaster(im,(78,80,56),11,k),300),0,.9))
        wd=s.pt('wains',sign_tex('ram_wains',7.0,.9,lambda d,k,im:(wood(im,(70,50,36),21,1,k),[d.rectangle((i*k*.12,0,i*k*.12+3,im.height),fill=(30,22,17)) for i in range(60)],[d.rectangle((i*k*.12+4,0,i*k*.12+6,im.height),fill=(94,70,50)) for i in range(60)]),260),0,.7)
        b.box(W0,4.72,YB,YB+.1,0,H,wallg);b.box(W0-.1,W0,YF,YB,0,H,wallb);b.box(W1,W1+.1,YF,YB,0,H,wallb)
        # the kitchen window at the right, and the street in it
        b.box(4.72,W1,YB,YB+.1,0,1.10,wallb);b.box(4.72,W1,YB,YB+.1,2.36,H,wallb);b.box(4.72,4.92,YB-.03,YB+.1,1.0,2.45,w1);b.box(W1-.2,W1,YB-.03,YB+.1,1.0,2.45,w1);b.box(4.72,W1,YB-.06,YB+.1,1.06,1.13,w1);b.box(4.70,W1,YB-.045,YB+.1,2.33,2.47,w1);b.box(5.48,5.53,YB,YB+.06,1.1,2.36,w1)
        b.quad((5.5,YB+3.2,-.05),(9.0,YB+3.2,-.05),(9.0,YB+3.2,4.31),(5.5,YB+3.2,4.31),s.pt('street',HD+'tex/ram_out1.png',.42))
        def ti(d,k,im):      # the tiles are drawn: a line of this size is thinner than the pen
            d.rectangle((0,0,9e3,9e3),fill=(142,134,112));q=k*.1475
            for a in range(18):
                for e in range(6):c=[(176,169,143),(164,157,132),(187,180,154),(171,164,138)][(a*7+e*5+(a*e)%3)%4];d.rounded_rectangle((a*q+2.5,e*q+2.5,(a+1)*q-2.5,(e+1)*q-2.5),4,fill=c);d.line((a*q+9,e*q+9,a*q+q*.45,e*q+9),fill=tuple(v+16 for v in c),width=3)
        b.quad((.9,YB-.012,.895),(3.52,YB-.012,.895),(3.52,YB-.012,1.78),(.9,YB-.012,1.78),s.pt('tiles',sign_tex('ram_tiles',2.62,.885,ti,400),0,.3))
        # the sign over it, on its beam; the noren under it
        def sg(d,k,im):
            d.rectangle((0,0,9e3,9e3),fill=(206,184,140))
            wood(im,(178,146,98),31,2,k*4,.15,0);d=ImageDraw.Draw(im)
            f=F('Barlow-SemiBold',k*.245);d.text((im.width/2,im.height*.38),'TOKON RAMEN',font=f,fill=(40,27,22),anchor='mm');d.text((im.width/2,im.height*.82),'VAASANKATU  ·  2003',font=F('Barlow-SemiBold',k*.075),fill=(136,36,26),anchor='mm');a=np.asarray(im).astype(float);w=np.clip(nz(im.height,im.width,5,40,8)*4-1.35,0,1)[...,None];lay(im,a*(1-w*.45)+np.array([184,152,104])*w*.45);d=ImageDraw.Draw(im);[d.rectangle((q,q,im.width-1-q,im.height-1-q),outline=(66,42,30)) for q in range(7)]
        b.box(.75,3.80,YB-.09,YB-.02,2.40,2.46,w1);p=sign_tex('ram_sign',2.0,.38,sg,400);b.quad((1.72,YB-.115,2.24),(3.72,YB-.115,2.24),(3.72,YB-.115,2.62),(1.72,YB-.115,2.62),s.pt('sign',p));b.box(1.72,3.72,YB-.11,YB-.09,2.24,2.62,w2)
        b.box(.85,3.65,YB-.20,YB-.16,2.12,2.16,w0)
        def nr(d,k,im):
            x=np.linspace(0,1,im.width)[None,:,None];y=np.linspace(0,1,im.height)[:,None,None];a=np.array([124,30,30])*(1+.20*np.sin(x*17+y*1.5)+.10*np.sin(x*41))*(1.05-.30*y)*(1+nz(im.height,im.width,2,2,3)[...,None]*.16+nz(im.height,im.width,k*.12,k*.1,4)[...,None]*.25);lay(im,a);d.rectangle((0,im.height-int(k*.035),im.width,im.height-int(k*.03)),fill=(84,20,22))
        def nr2(d,k,im):nr(d,k,im);bowlpic(d,im.width/2,im.height*.55,k*.115,(214,192,150),int(k*.022))
        pa,pb=sign_tex('ram_noren',.5,.46,nr),sign_tex('ram_noren2',.5,.46,nr2)
        for i in range(5):
            x=1.0+i*.505;n=9;P=[];U=[]
            for a in range(n):
                t=a/(n-1);P.append([(x+t*.475,YB-.18-.022*math.sin(t*9+i*2),2.12),(x+t*.475+.006*math.sin(i),YB-.19-.034*math.sin(t*9+i*2),1.68)]);U.append([(t,1),(t,0)])
            b.grid(P,s.pt('noren2' if i==2 else 'noren',pb if i==2 else pa,0,.9),uv=U)
        # the back counter: stove with the stock pot, a sink, a griddle
        b.box(.6,4.6,1.62,YB,.84,.90,steel);b.box(.6,4.6,1.68,YB,0,.84,black)
        for x in(1.0,1.75,2.5,3.25,4.0):b.box(x,x+.012,1.665,1.68,.05,.80,steel)
        def pot(x,y,q,h,lid=True):
            b.turned([(q*.96,.90),(q,.92),(q,.90+h),(q*1.04,.905+h),(q*1.04,.925+h),(q*.98,.93+h)],(x,y,0),steel,36)
            if lid:b.turned([(q*1.0,.93+h),(q*.7,.965+h),(q*.12,.985+h),(q*.12,1.02+h),(0,1.025+h)],(x,y,0),steel,36)
            for g in(-1,1):b.pipe([(x+g*q,y-.06,.90+h*.78),(x+g*(q+.05),y-.05,.90+h*.80),(x+g*(q+.05),y+.05,.90+h*.80),(x+g*q,y+.06,.90+h*.78)],.011,steel)
        pot(1.42,1.90,.23,.36);pot(2.02,1.95,.13,.16,False);b.pipe([(2.10,1.86,1.04),(2.22,1.72,1.09),(2.30,1.62,1.13)],.012,black)
        b.box(2.32,2.82,1.72,2.12,.895,.905,black);b.pipe([(2.57,2.18,.9),(2.57,2.18,1.16),(2.57,2.14,1.21),(2.57,2.02,1.21),(2.57,1.97,1.17)],.018,steel);b.box(2.47,2.67,2.14,2.2,.95,.98,steel)
        for x in(3.05,3.35):b.turned([(.12,.905),(.12,.92),(0,.921)],(x,1.92,0),black,28)
        # shelves with the bowls, the tickets over them
        for z,x0,x1 in((1.52,3.62,4.66),(1.16,3.70,4.60)):
            b.box(x0,x1,YB-.27,YB,z,z+.035,w0)
            for x in(x0+.08,x1-.12):b.box(x,x+.035,YB-.20,YB,z-.10,z,w1)
        RED,CR,BL=0x9c3f2c,0xc9b68c,0x44566a
        s.bowls(b,3.82,YB-.15,1.555,.115,(RED,RED,CR,RED));s.bowls(b,4.12,YB-.15,1.555,.115,(CR,CR,RED,CR));s.bowls(b,4.44,YB-.15,1.555,.115,(BL,BL,BL,BL));s.bowls(b,3.90,YB-.15,1.195,.10,(BL,CR,BL));s.bowls(b,4.18,YB-.15,1.195,.10,(CR,CR,CR,CR))
        # more of the same in the left, for the wide look
        b.box(-.5,.7,YB-.27,YB,1.52,1.555,w0);s.bowls(b,-.25,YB-.15,1.555,.115,(CR,RED,CR));s.bowls(b,.10,YB-.15,1.555,.115,(BL,BL));
        for i in range(4):b.turned([(.04,1.555),(.042,1.70),(.018,1.76),(.018,1.80),(0,1.80)],(.33+i*.10,YB-.13,0),M('soy',0x2c1a14,.2,dirt=.1),16);b.turned([(.022,1.79),(.022,1.83),(0,1.83)],(.33+i*.10,YB-.13,0),M('redcap',0xa8331f,.4,dirt=.1),12)
        def tick(kind,price):
            def f(d,k,im):
                d.rectangle((0,0,9e3,9e3),fill=(208,188,146));x=im.width/2;c=(52,42,36);u=k*.055
                if kind==0:bowlpic(d,x,im.height*.38,u*1.1,c,5)
                if kind==1:d.ellipse((x-u,im.height*.40-u,x+u,im.height*.40+u),outline=c,width=6);[d.line((x-u*.7+q*u*.35,im.height*.16,x-u*.5+q*u*.3,im.height*.42),fill=c,width=4) for q in range(4)]
                if kind==2:d.ellipse((x-u*.8,im.height*.38-u*1.1,x+u*.8,im.height*.38+u*1.1),outline=c,width=6);d.ellipse((x-u*.35,im.height*.40-u*.3,x+u*.35,im.height*.40+u*.4),fill=c)
                if kind==3:d.rectangle((x-u*.45,im.height*.28,x+u*.45,im.height*.52),fill=c);d.rectangle((x-u*.18,im.height*.17,x+u*.18,im.height*.3),fill=c)
                if kind==4:[d.ellipse((x+u*.7*math.cos(a)-u*.35,im.height*.38+u*.7*math.sin(a)-u*.35,x+u*.7*math.cos(a)+u*.35,im.height*.38+u*.7*math.sin(a)+u*.35),fill=c) for a in np.arange(6)*1.047]
                d.text((x,im.height*.80),price,font=F('Barlow-SemiBold',k*.085),fill=c,anchor='mm')
            return sign_tex('ram_t%d'%kind,.17,.36,f,420)
        for i,pr in enumerate(('6 €','7 €','1 €','3 €','2 €')):
            x=3.86+i*.168;z=2.10+.012*math.sin(i*3);b.quad((x,YB-.03,z),(x+.15,YB-.03,z),(x+.15,YB-.03,z+.36),(x,YB-.03,z+.36),s.pt('t%d'%i,tick(i,pr)));b.box(x+.065,x+.085,YB-.05,YB-.028,z+.335,z+.355,M('pinr',0xa8331f,.4))
        # the poster of the hill, a coat on its hook
        def po(d,k,im):
            d.rectangle((0,0,9e3,9e3),fill=(190,176,142));m=int(k*.03);d.rectangle((m,m,im.width-m,im.height-m),fill=(116,134,138));d.ellipse((im.width*.3,im.height*.25,im.width*.75,im.height*.55),fill=(170,178,170));c=(44,48,52);d.rectangle((m,im.height*.62,im.width-m,im.height-m),fill=c);d.rectangle((im.width*.25,im.height*.40,im.width*.37,im.height*.7),fill=c);d.polygon([(im.width*.24,im.height*.41),(im.width*.31,im.height*.22),(im.width*.38,im.height*.41)],fill=c);d.rectangle((im.width*.66,im.height*.44,im.width*.69,im.height*.66),fill=c);d.ellipse((im.width*.58,im.height*.34,im.width*.77,im.height*.48),fill=c);d.text((im.width/2,im.height*.13),'KALLIO',font=F('Barlow-SemiBold',k*.085),fill=(58,46,38),anchor='mm')
        p=sign_tex('ram_post',.42,.58,po,420);b.quad((-.45,YB-.02,1.82+.05),(-.03,YB-.02,1.82+.05),(-.03,YB-.02,2.45),(-.45,YB-.02,2.45),s.pt('poster',p))
        # a rail with what he cooks with, hung where he can reach it
        b.pipe([(2.30,YB-.10,1.60),(3.50,YB-.10,1.60)],.009,steel)
        for x in(2.34,3.46):b.pipe([(x,YB-.10,1.60),(x,YB,1.60)],.007,steel)
        for i,x in enumerate((2.45,2.60,2.78,2.98,3.14,3.30)):
            y=YB-.115;b.pipe([(x,y,1.61),(x,y,1.595),(x,y+.002,1.40)],.0065,steel,6)
            if i in(0,3):b.turned([(0,1.31),(.035,1.32),(.05,1.355),(.052,1.385),(.047,1.385),(0,1.35)],(x,y,0),steel,18)
            elif i in(1,2):   # the baskets the noodles are drained in
                b.turned([(0,1.20),(.045,1.215),(.062,1.27),(.066,1.36),(.062,1.36),(.05,1.25),(0,1.22)],(x,y-.03,0),M('mesh',0x6d6f68,.5,.4,dirt=.6,scale=.9),18);b.pipe([(x+math.cos(a)*.066,y-.03+math.sin(a)*.066,1.36) for a in np.linspace(0,2*np.pi,17)],.005,steel,6)
            elif i==4:b.box(x-.035,x+.035,y-.004,y+.004,1.28,1.41,steel)
            else:b.pipe([(x-.03,y,1.27),(x-.012,y,1.36),(x,y,1.41),(x+.012,y,1.36),(x+.03,y,1.27)],.006,steel,6)
        # the board: a knife, an onion cut fine, eggs waiting
        b.box(3.60,4.10,1.70,2.02,.90,.93,M('cboard',0xb08a58,.6,dirt=.5,scale=.8));b.box(3.66,3.90,1.74,1.78,.932,.936,steel);b.box(3.90,4.02,1.745,1.775,.93,.95,black)
        for i in range(46):x,y=3.70+r.gauss(0,.045),1.90+r.gauss(0,.03);b.turned([(.012,.932),(.010,.942),(0,.941)],(x,y,0),M('cardspring',0x5f8a3c,.5,dirt=.05),7)
        for i in range(5):b.pipe([(3.84+i*.016,1.84,.945),(3.95+i*.014,1.95,.95),(4.08+i*.01,2.0,.95)],.007,M('cardleek',0x8fb060 if i%2 else 0xd8dcb8,.5,dirt=.1),6)
        for i in range(6):b.turned([(0,.905),(.017,.912),(.023,.93),(.018,.952),(0,.963)],(4.22+(i%3)*.052,1.80+(i//3)*.055,0),M('egg',0xd8b48a if i%4 else 0xeee2cc,.5,dirt=.08),12)
        for i,(x,c_) in enumerate(((3.03,0xa8331f),(3.13,0x4f6a4a),(3.23,0xb08a3a))):b.turned([(.042,.90),(.044,.905),(.044,1.03),(.04,1.04),(.04,1.06),(0,1.062)],(x,2.14,0),M('cardtin%d'%i,c_,.45,dirt=.4,scale=.8),18)
        # the shelf under the sign: tins, jars, a small plant that has got long
        for i in range(9):
            x=3.70+i*.105;hh=(.13,.10,.15,.09)[i%4];b.turned([(.040,1.75),(.042,1.755),(.042,1.75+hh),(.036,1.76+hh),(0,1.762+hh)],(x,YB-.14,0),M('cardjar%d'%(i%5),(0xb0894a,0x8c3324,0x59654a,0xc4b48c,0x3f4c5c)[i%5],.4,dirt=.35,scale=.8),16)
        b.box(3.62,4.66,YB-.24,YB,1.715,1.75,w0)
        def plant(x,y,z,n,sd,fall=.34):
            q=random.Random(sd);b.turned([(.045,z),(.062,z+.10),(.066,z+.10),(.05,z+.085),(0,z+.085)],(x,y,0),M('clay',0x93543a,.8,dirt=.4),16);G=[M('cardleaf%d'%i,c,.6,dirt=.2) for i,c in enumerate((0x4c6b38,0x3a5630,0x69843f))]
            for i in range(n):
                a=q.uniform(0,6.28);l=q.uniform(.4,1.)*fall;P=[np.array([x+math.cos(a)*(.05+.10*t),y-abs(math.sin(a))*(.05+.06*t),z+.10+.07*math.sin(t*2.2)-l*t*t*1.3]) for t in np.linspace(0,1,9)];b.pipe(P,.0028,G[1],5)
                for t in range(1,9):
                    c=P[t];e=q.uniform(0,6.28);u=q.uniform(.020,.034);A=np.array([math.cos(e)*u,-.006,math.sin(e)*u]);B=np.array([-math.sin(e)*u*.55,-.004,math.cos(e)*u*.55]);b.poly([c,c+A*.5+B,c+A,c+A*.5-B],[(0,1,2,3)],G[q.randrange(3)])
        plant(4.60,YB-.14,1.755,9,3)
        # a case of cold bottles at the left, lit from inside
        fx0,fx1,fy=-.52,.30,1.72;b.box(fx0,fx1,fy+.03,YB-.02,0,1.46,M('fridge',0x9a2c20,.45,dirt=.45,scale=.6));b.box(fx0+.05,fx1-.05,fy+.012,fy+.03,.30,1.28,s.lit('tubesf',0xcfe6e0,.50));b.box(fx0+.04,fx1-.04,fy+.005,fy+.03,1.33,1.43,M('cardfr',0xe2d8bc,.5,dirt=.3))
        for z in(.62,.94):
            b.box(fx0+.05,fx1-.05,fy-.05,fy+.02,z-.012,z,steel)
            for i in range(8):b.turned([(.030,z),(.031,z+.12),(.013,z+.18),(.013,z+.215),(0,z+.216)],(fx0+.11+i*.086,fy-.02,0),M('cardb%d'%(i*5%3),(0x2f5a34,0x5a3218,0x7a8a4a)[i*5%3],.2,dirt=.1),12);b.box(fx0+.11+i*.086-.02,fx0+.11+i*.086+.02,fy-.054,fy-.050,z+.04,z+.10,M('cardlb%d'%(i%2),(0xd8c890,0xb8402c)[i%2],.5,dirt=.2))
        for x in(fx0,fx1-.05):b.box(x,x+.05,fy-.07,fy+.03,.25,1.33,M('fridge',0x9a2c20,.45,dirt=.45,scale=.6))
        b.box(fx0,fx1,fy-.07,fy+.03,1.28,1.33,M('fridge',0x9a2c20,.45,dirt=.45,scale=.6))
        # what there is, on slips of wood
        def slip(t,i):
            def f(d,k,im):
                wood(im,(186,152,104),60+i,1,k*3,.2,0);d=ImageDraw.Draw(im);n=len(t);u=min(im.width*.70,im.height*.86/n)
                for q,ch in enumerate(t):
                    if ch=='ー':d.line((im.width/2,im.height*.07+(q+.18)*u,im.width/2,im.height*.07+(q+.86)*u),fill=(38,24,20),width=int(u*.10))
                    else:d.text((im.width/2,im.height*.07+(q+.5)*u),ch,font=ImageFont.truetype(JP,int(u*.92)),fill=(38,24,20),anchor='mm',stroke_width=max(1,int(u*.03)),stroke_fill=(38,24,20))
            return sign_tex('ram_s%d'%i,.13,.44,f,460)
        for i,t in enumerate(('味噌','醤油','塩','餃子','ビール')):
            x=.02+i*.150;z=1.92+.008*math.sin(i*5);b.box(x,x+.125,YB-.035,YB-.018,z,z+.40,M('cardslip',0x6b4c30,.7));s.sheet(b,x,x+.125,z,z+.40,YB-.036,s.pt('cardsl%d'%i,slip(t,i)));b.pipe([(x+.062,YB-.03,z+.40),(x+.062,YB-.03,z+.45)],.003,black,5)
        b.box(-.02,.78,YB-.05,YB-.02,2.365,2.39,w1)
        # snapshots and postcards round the shelf, taped
        for i,(x,z,w_,h_,c_) in enumerate(((4.36,2.0,.09,.11,0x8fa0a8),(4.50,1.96,.12,.085,0xb98a5a),(3.62,1.93,.10,.13,0x7a8a6a),(.84,1.72,.10,.13,0xa86a4a),(.82,1.52,.12,.09,0x7d8c9c))):
            b.box(x-.008,x+w_+.008,YB-.016,YB-.008,z-.02,z+h_+.008,M('cardpol',0xe6dcc6,.6,dirt=.15));b.box(x,x+w_,YB-.018,YB-.015,z,z+h_,M('cardpic%d'%i,c_,.4,dirt=.6,scale=2.));b.box(x+w_*.2,x+w_*.7,YB-.0195,YB-.0175,z,z+h_*.55,M('cardpid%d'%i,0x3a3430,.5))
        # a duct under the ceiling that takes the steam out; a cable to the lamps
        b.pipe([(W0,1.30,2.60),(4.45,1.30,2.60),(4.60,1.34,2.60),(4.68,1.5,2.60),(4.68,YB,2.60)],.115,M('duct',0x77766c,.5,.5,dirt=.7,scale=.7),18)
        for x in(.1,1.1,2.1,3.1,4.1):b.pipe([(x,1.30,2.60),(x+.03,1.30,2.60)],.122,steel,18)
        b.pipe([(x,.22+.02*math.sin(x*3),2.735-.02*abs(math.sin(x*2.2))) for x in np.linspace(W0,W1,40)],.006,black,6)
        # the clock over the kitchen window
        b.turned([(.115,0),(.12,.015),(.105,.03),(.10,.022),(0,.022)],(5.05,YB-.05,2.585),black,30,'y') if 0 else None
        # the front: the door and two windows on Vaasankatu, a noren over the door seen from behind
        fr=M('framew',0x4a3527,.6,dirt=.4,scale=.5)
        def front(x0,x1,z0,z1):b.box(x0,x1,YF-.1,YF,z0,z1,wallb)
        front(W0,W1,2.30,H);front(W0,.35,0,2.3);front(2.35,2.55,0,2.3);front(3.6,3.8,0,2.3);front(5.9,W1,0,2.3);front(.35,2.35,0,.82);front(3.8,5.9,0,.82)
        for x0,x1,z0 in((.35,2.35,.82),(3.8,5.9,.82),(2.55,3.6,.05)):
            for a,c in((x0,x0+.07),(x1-.07,x1)):b.box(a,c,YF-.08,YF+.03,z0,2.3,fr)
            b.box(x0-.01,x1+.01,YF-.085,YF+.04,2.24,2.325,fr);b.box(x0,x1,YF-.08,YF+.05,z0-.04,z0+.05,fr)
            if z0>.5:b.box((x0+x1)/2-.03,(x0+x1)/2+.03,YF-.07,YF+.02,z0,2.3,fr);b.box(x0,x1,YF-.07,YF+.02,1.86,1.91,fr)
            else:b.box(x0,x1,YF-.07,YF+.02,.05,.78,fr);b.box(x0,x1,YF-.07,YF+.02,1.0,1.05,fr);b.pipe([(x1-.13,YF+.07,.92),(x1-.13,YF+.07,1.22)],.014,steel)
        b.quad((8.2,YF-9,-1.2),(-3.4,YF-9,-1.2),(-3.4,YF-9,5.3),(8.2,YF-9,5.3),s.pt('street2',HD+'tex/ram_out2.png',.55))
        pb_=s.pt('plb',sign_tex('ram_plb',6.9,1.95,lambda d,k,im:plaster(im,(56,66,72),17,k),260),0,.9)
        for x0,x1,z0,z1 in((W0,W1,2.325,H),(W0,.34,.80,2.33),(2.36,2.54,.80,2.33),(3.61,3.79,.80,2.33),(5.91,W1,.80,2.33)):s.sheet(b,x0,x1,z0,z1,YF+.004,pb_,-1,6.9,1.95,W0,.80)
        for x0,x1 in((W0,2.54),(3.61,W1)):s.sheet(b,x0,x1,0,.775,YF+.006,wd,-1,7.0,.9,W0,0);b.box(x0,x1,YF,YF+.035,.775,.80,w1)
        # half a noren over the door, seen from behind; short curtains on a rod
        for i in range(3):
            x=2.62+i*.31;P=[];U=[]
            for a in range(9):t=a/8;P.append([(x+t*.29,YF+.09+.015*math.sin(t*9+i),2.20),(x+t*.29,YF+.09+.030*math.sin(t*9+i),1.86)]);U.append([(1-t,1),(1-t,0)])
            b.grid(P,s.pt('noren',pa,0,.9),uv=U)
        b.pipe([(2.56,YF+.09,2.205),(3.59,YF+.09,2.205)],.011,w0)
        cu=M('curt',0x9c8a62,.9,dirt=.45,scale=.6)
        for x0,x1 in((.42,2.28),(3.87,5.83)):
            b.pipe([(x0,YF+.06,1.36),(x1,YF+.06,1.36)],.008,M('brass',0x8a6a35,.35,.7,dirt=.4),8)
            for q0,q1 in((x0,x0+.62),(x1-.62,x1)):t=np.linspace(0,1,40);b.grid([[(q0+(q1-q0)*a,YF+.06+.022*math.sin(a*34),1.365),(q0+(q1-q0)*a,YF+.06+.030*math.sin(a*34+.4),.90)] for a in t],cu)
        # the name in tubes in the window: it reads from the street ('leaf': the pen leaves a light alone)
        ne=s.lit('leafneon',0xff4a2c,2.2);G_=dict(R=[[(0,0),(0,1),(.5,1),(.62,.86),(.62,.66),(.5,.52),(0,.52)],[(.28,.52),(.64,0)]],A=[[(0,0),(.32,1),(.64,0)],[(.12,.36),(.52,.36)]],M=[[(0,0),(0,1),(.35,.42),(.70,1),(.70,0)]],E=[[(.58,0),(0,0),(0,1),(.58,1)],[(0,.52),(.48,.52)]],N=[[(0,0),(0,1),(.60,0),(.60,1)]])
        for bx0 in(.92,):
            x=bx0
            for ch in'RAMEN':
                for st_ in G_[ch]:
                    q=[]
                    for (a,c_),(e,f_) in zip(st_,st_[1:]):q+=[(x+(a+(e-a)*t)*.19,YF+.055,1.50+(c_+(f_-c_)*t)*.19) for t in np.linspace(0,.92,5)]
                    q.append((x+st_[-1][0]*.19,YF+.055,1.50+st_[-1][1]*.19));b.pipe(q,.013,ne,8)
                x+=.165
            light('AREA',(bx0+.4,YF+.25,1.6),(1.,.30,.14),3.5,.5,(bx0+.4,YF+1.5,1.2))
        # a shelf over the windows with what will not fit elsewhere
        b.box(.5,5.8,YF,YF+.24,2.385,2.41,w1)
        for i in range(30):
            x=.60+i*.175+r.uniform(-.02,.02);k_=r.randrange(4)
            if k_==0:b.box(x,x+.15,YF+.03,YF+.20,2.41,2.41+r.uniform(.10,.20),M('cardbx%d'%(i%3),(0x9a7a4e,0x7e5a3a,0x8c3a2a)[i%3],.8,dirt=.5,scale=.8))
            elif k_==1:b.turned([(.055,2.41),(.057,2.60),(.02,2.66),(.02,2.69),(0,2.69)],(x+.06,YF+.12,0),M('cardbo%d'%(i%2),(0x39503c,0x4c2c1c)[i%2],.25,dirt=.3),14)
            elif k_==2:s.bowls(b,x+.07,YF+.12,2.41,.075,(CR,RED,BL)[:1+i%3],14)
            else:b.turned([(.05,2.41),(.052,2.53),(0,2.535)],(x+.06,YF+.12,0),M('cardtn%d'%(i%3),(0xb0402a,0xc4a860,0x55705a)[i%3],.4,dirt=.35),14)
        # small lamps on a string
        t=np.linspace(0,1,60);sg_=lambda x:2.30-.05*abs(math.sin(x*1.9));b.pipe([(x,YF+.62,sg_(x)) for x in np.linspace(W0,W1,80)],.003,black,5)
        for i in range(12):x=-.3+i*.55;b.turned([(.012,-.125),(.036,-.105),(.052,-.06),(.036,-.015),(.012,0)],(x,YF+.62,sg_(x)-.01),s.lit('globes%d'%(i%2),(0xd84a26,0xe8b070)[i%2],.42),14)
        for x in(1.4,4.6):light('POINT',(x,YF+.75,2.15),(1.,.52,.26),3.2,.2)
        # the radiator, wet umbrellas by the door, a mat, chairs
        for x0 in(.75,4.35):
            for i in range(14):b.box(x0+i*.075,x0+.058+i*.075,YF+.05,YF+.15,.12,.68,M('radi',0x9a9482,.5,dirt=.45,scale=.6))
        b.turned([(.12,0),(.125,.42),(.115,.42),(.11,.03),(0,.03)],(3.74,YF+.24,0),steel,20)
        for i,c_ in enumerate((0x23262c,0x8c2f24,0x35506a)):a=i*2.1;b.pipe([(3.74+math.cos(a)*.03,YF+.24+math.sin(a)*.03,.05),(3.74+math.cos(a)*.07,YF+.24+math.sin(a)*.05,.75)],[.030,.018],M('cardum%d'%i,c_,.6,dirt=.2),8);b.pipe([(3.74+math.cos(a)*.07,YF+.24+math.sin(a)*.05,.75),(3.74+math.cos(a)*.08,YF+.24+math.sin(a)*.055,.88),(3.74+math.cos(a)*.11,YF+.24+math.sin(a)*.06,.90)],.009,w0,6)
        b.box(2.6,3.55,YF+.15,YF+.75,0,.015,M('mat',0x3a3026,.95,dirt=.6))
        def chair(x,y,t):
            q=Build('chair');q.M=Matrix.Translation((x,y,0))@Matrix.Rotation(R(t),4,'Z');q.box(-.19,.19,-.19,.19,.43,.46,w0)
            for a in(-.17,.15):
                for c_ in(-.17,.15):q.box(a,a+.03,c_,c_+.03,0,.43 if c_<0 else .86,w1)
            for z in(.60,.76):q.box(-.17,.18,.155,.175,z,z+.06,w0)
            q.obj(.004)
        chair(1.62,YF+.62,-90);chair(.55,YF+.62,90);chair(4.38,YF+.62,90);chair(5.42,YF+.62,-90)
        # a coat somebody left on the chair by the window
        # a small table by the window with two chairs
        for tx in(1.1,4.9):
            b.box(tx-.35,tx+.35,YF+.25,YF+.95,.70,.74,w0);b.box(tx-.03,tx+.03,YF+.57,YF+.63,0,.70,dark);b.turned([(.035,.74),(.036,.86),(.02,.92),(0,.92)],(tx+.1,YF+.5,0),M('soy',0x2c1a14,.2),14);s.bowls(b,tx-.12,YF+.6,.74,.085,(CR,))
        b.obj()
        # what stands between us and him: the counter with its things, the stools
        c=Build('counter');T=1.03;x0,x1=-.05,4.75
        c.box(x0,x1,-.02,.60,T-.07,T,red);c.box(x0+.08,x1-.05,.10,.16,0,T-.07,dark)
        c.box(x0+.08,x1-.05,.075,.10,.02,T-.07,dark);s.sheet(c,x0+.08,x1-.05,.02,T-.07,.07,s.pt('cfront',sign_tex('ram_front',4.67,.94,lambda d,k,im:wood(im,(84,58,40),41,5,k,.25),330),0,.75))
        top=s.pt('ctopp',sign_tex('ram_top',4.80,.62,lambda d,k,im:lacquer(im,k),330),0,.80);c.poly([(x0,-.021,T+.0006),(x1,-.021,T+.0006),(x1,.60,T+.0006),(x0,.60,T+.0006)],[(0,1,2,3)],top,[(0,0),(1,0),(1,1),(0,1)])
        edge=s.pt('cedgep',sign_tex('ram_edge',4.8,.07,lambda d,k,im:wood(im,(104,40,28),43,1,k,.55,0),330),0,.5);s.sheet(c,x0,x1,T-.07,T,-.0212,edge);s.sheet(c,x0,x1,T-.07,T,.6006,edge,-1)
        c.pipe([(x0+.2,-.12,.22),(x1-.2,-.12,.22)],.022,M('brass',0x8a6a35,.35,.7,dirt=.4),12)
        for x in(.4,1.7,3.,4.3):c.pipe([(x,-.12,.22),(x,-.02,.24),(x,.08,.24)],.014,M('brass',0x8a6a35,.35,.7,dirt=.4),8)
        for x in(x0+.04,x1-.16):c.box(x,x+.13,.04,.18,0,T-.07,w1)
        # on it: chopsticks, soy, spices, the till, the radio
        def sticks(x,y):
            for a,q,e,f in((-.055,.055,-.055,-.045),(-.055,.055,.045,.055),(-.055,-.045,-.055,.055),(.045,.055,-.055,.055)):c.box(x+a,x+q,y+e,y+f,T,T+.15,w0)
            for i in range(14):a,q=r.uniform(-.036,.036),r.uniform(-.036,.036);c.pipe([(x+a,y+q,T+.01),(x+a*1.7,y+q*1.4,T+.25+r.uniform(-.012,.012))],.0042,M('cardstick',0xc9a873,.6,dirt=.1),5)
        def soy(x,y):c.turned([(.036,T),(.038,T+.01),(.038,T+.12),(.016,T+.17),(.016,T+.19)],(x,y,0),M('soy',0x2c1a14,.2,dirt=.1),18);c.turned([(.021,T+.185),(.021,T+.225),(0,T+.225)],(x,y,0),M('redcap',0xa8331f,.4,dirt=.1),14)
        def jar(x,y,col,lid):c.turned([(.034,T),(.036,T+.005),(.036,T+.075),(.03,T+.08)],(x,y,0),M('jar%d'%col,col,.35,dirt=.15),16);c.turned([(.037,T+.08),(.037,T+.108),(0,T+.11)],(x,y,0),M('lid%d'%lid,lid,.4,dirt=.1),16)
        sticks(1.62,.40);soy(1.80,.42);jar(1.95,.40,0xb99a62,0xb0402a);jar(2.06,.44,0xc9b68c,0x55524a);sticks(3.62,.44);soy(3.45,.46);sticks(.35,.4);soy(.5,.42);jar(.62,.42,0xb99a62,0xb0402a)
        # a bowl for whoever sits down: broth, noodles, half an egg, two sticks laid across
        bx,by=2.36,.21;s.bowls(c,bx,by,T,.112,(0xd8cba6,),40);zz=T+.055;c.turned([(.094,zz),(0,zz+.001)],(bx,by,0),M('cardbroth',0xc07a34,.18,dirt=.05,spec=.7),40)
        for i in range(26):
            a0=r.uniform(0,6.28);t=np.linspace(0,1,9);R0=r.uniform(.02,.062);c.pipe([(bx-.02+math.cos(a0+q*2.6)*R0*(1-.25*q),by+.01+math.sin(a0+q*2.6)*R0*(1-.25*q),zz+.004+.007*math.sin(q*3.1)) for q in t],.0036,M('cardnood',0xecd28c,.5,dirt=.05),5)
        c.turned([(.030,zz+.002),(.029,zz+.014),(.0,zz+.017)],(bx+.045,by-.03,0),M('cardeggw',0xf1e8d6,.4,dirt=.05),20);c.turned([(.017,zz+.0165),(.0,zz+.021)],(bx+.045,by-.03,0),M('cardyolk',0xe28a2a,.35,dirt=.05),16)
        for i in range(9):a0,q0=r.uniform(0,6.28),r.uniform(.03,.07);c.turned([(.007,zz+.010),(.0045,zz+.013),(0,zz+.012)],(bx-.03+math.cos(a0)*q0*.6,by+.02+math.sin(a0)*q0*.6,0),M('cardspring',0x5f8a3c,.5,dirt=.05),10)
        for q in(-.008,.010):c.pipe([(bx-.15,by-.055+q,T+.082),(bx+.13,by-.02+q*2.2,T+.082)],.0036,M('cardstickr',0x7a2c1f,.45,dirt=.1),6)
        # a glass of water, the evening paper, an ashtray, spoons, paper napkins
        gl=M('cardgl',0x4d5a58,.10,dirt=.05,spec=.9)
        for x,y in((2.60,.13),(1.15,.30)):c.turned([(.028,T),(.029,T+.004),(.036,T+.10),(.033,T+.10),(.028,T+.012),(0,T+.012)],(x,y,0),gl,20);c.turned([(.032,T+.075),(0,T+.076)],(x,y,0),M('cardwa',0xb4c8c6,.05,spec=.9,dirt=.0),20)
        def news(d,k,im):
            d.rectangle((0,0,9e3,9e3),fill=(196,186,162));d.text((im.width*.06,im.height*.04),'KALLION ILTA',font=F('BarlowCondensed-Bold',k*.050),fill=(36,30,28));d.line((im.width*.05,im.height*.19,im.width*.95,im.height*.19),fill=(60,52,46),width=2);d.rectangle((im.width*.06,im.height*.25,im.width*.52,im.height*.62),fill=(110,104,94));d.rectangle((im.width*.14,im.height*.36,im.width*.30,im.height*.62),fill=(60,56,52))
            for q in range(17):d.line((im.width*.58,im.height*(.26+q*.04),im.width*(.94 if q%4 else .84),im.height*(.26+q*.04)),fill=(110,102,90),width=2)
            for q in range(6):d.line((im.width*.06,im.height*(.70+q*.045),im.width*.52,im.height*(.70+q*.045)),fill=(110,102,90),width=2)
        cq=Build('counter');cq.M=Matrix.Translation((3.02,.17,T))@Matrix.Rotation(R(11),4,'Z');cq.box(-.13,.13,-.09,.09,.001,.012,M('cardpn',0xb8ae98,.8));cq.poly([(-.13,-.09,.0126),(.13,-.09,.0126),(.13,.09,.0126),(-.13,.09,.0126)],[(0,1,2,3)],s.pt('cardnews',sign_tex('ram_news',.26,.18,news,1500),0,.9),[(0,0),(1,0),(1,1),(0,1)]);cq.obj()
        c.turned([(.045,T),(.05,T+.004),(.056,T+.024),(.050,T+.024),(.044,T+.010),(0,T+.010)],(1.98,.17,0),M('cardash',0x77695a,.35,dirt=.3),20);c.pipe([(1.97,.17,T+.016),(2.035,.155,T+.027)],.0042,M('cardpol',0xe6dcc6,.6,dirt=.15),6)
        c.box(1.24,1.42,.36,.50,T,T+.085,w0);c.box(1.255,1.405,.375,.485,T+.085,T+.10,M('cardpol',0xe6dcc6,.6,dirt=.15))
        s.bowls(c,2.98,.47,T,.085,(CR,CR,CR));s.bowls(c,3.20,.48,T,.075,(BL,BL))
        c.box(3.86,4.24,.16,.52,T,T+.09,plast);c.poly([(3.88,.17,T+.09),(4.22,.17,T+.09),(4.22,.44,T+.20),(3.88,.44,T+.20),(3.88,.50,T+.09),(4.22,.50,T+.09)],[(0,1,2,3),(3,2,5,4),(0,3,4),(1,5,2)],plast)
        for i in range(5):
            for j in range(4):a=3.91+i*.042;y=.19+j*.05;z=T+.095+(y-.17)*.407;c.box(a,a+.032,y,y+.035,z,z+.012,M('key',0x8d7b63 if (i+j)%5 else 0x9c3f2c,.5))
        c.box(3.92,4.18,.44,.50,T+.18,T+.30,plast);c.box(3.95,4.15,.436,.44,T+.20,T+.28,s.lit('tubesd',0x7fae9a,.25))
        c.box(4.36,4.66,.22,.36,T,T+.18,M('radio',0x8a7558,.5,dirt=.3));c.turned([(.055,0),(.055,.008),(0,.009)],(4.57,.22,T+.09),black,20,'y');c.box(4.39,4.49,.214,.22,T+.10,T+.15,s.lit('tubesr',0xe8b45c,.35));c.pipe([(4.63,.32,T+.18),(4.74,.33,T+.42)],.004,steel)
        c.obj(.004)
        st=Build('counter')
        for x in(.55,1.62,2.72,3.82):
            st.turned([(.0,.70),(.165,.70),(.172,.715),(.172,.755),(.160,.77),(0,.772)],(x,-.46,0),red,36)
            for a in(.785,2.356,3.927,5.498):st.pipe([(x+math.cos(a)*.11,-.46+math.sin(a)*.11,.70),(x+math.cos(a)*.185,-.46+math.sin(a)*.185,0)],.017,w1,6)
            t=np.linspace(0,2*np.pi,33);st.pipe([(x+math.cos(a)*.165,-.46+math.sin(a)*.165,.24) for a in t],.012,w0,6)
        st.obj()
        # the lantern, the lamps
        def lan(d,k,im):
            y=np.linspace(-1,1,im.height)[:,None,None];a=np.array([214,70,30])*(1.12-.62*np.abs(y)**2.2)+np.array([40,46,18])*np.exp(-(y/.45)**2);a=a*(1+nz(im.height,im.width,k*.05,k*.05,5)[...,None]*.20+nz(im.height,im.width,k*.3,k*.3,6)[...,None]*.25);a=np.broadcast_to(a,(im.height,im.width,3)).copy();lay(im,a)
            for f in(.09,.58,.91):d.polygon([(im.width*f,im.height*.3),(im.width*f+k*.06,im.height*.33),(im.width*f+k*.04,im.height*.40),(im.width*f-k*.01,im.height*.37)],fill=(236,150,84))
            for q in range(0,im.height,int(im.height/13)):d.rectangle((0,q,im.width,q+5),fill=(142,40,22))
            for f in(.25,.75):kata(d,im.width*f-k*.095,im.height*.09,k*.168,int(k*.026),(40,20,18))
        p=sign_tex('ram_lan',1.6,.86,lan,360);n=33;P=[];U=[]
        for i in range(n):
            a=i/(n-1)*2*math.pi;P.append([(math.cos(a)*q,math.sin(a)*q,z) for q,z in [(.10+.115*math.sin(math.pi*(.12+.76*t))**.6+.0035*math.cos(t*13*2*math.pi),t*.62) for t in np.linspace(0,1,53)]]);U.append([(i/(n-1),t) for t in np.linspace(0,1,53)])
        for lx,ly in((1.80,.78),(5.05,.55),(3.36,-2.72),(1.62,-3.0)):
            l=Build('lamp');l.M=Matrix.Translation((lx,ly,1.92))@Matrix.Rotation(math.radians(-6),4,'Z');l.grid(P,s.pt('globel',p,.34),uv=U);l.turned([(0,-.05),(.09,-.05),(.09,.0),(.115,.02)],(0,0,0),black,20);l.turned([(.115,.60),(.09,.62),(.09,.67),(0,.67)],(0,0,0),black,20);l.pipe([(0,0,.67),(0,0,.83)],.006,black);l.obj();light('POINT',(lx,ly-.35,2.2),(1.,.42,.17),13,.12)
        for x in(.55,3.52,5.6):
            l=Build('lamp');l.turned([(.0,2.32),(.03,2.32),(.05,2.28),(.17,2.17),(.175,2.16),(.15,2.17)],(x,.22,0),M('shade',0x2f4a40,.4,dirt=.2),28);l.turned([(0,2.155),(.04,2.16),(.05,2.19),(.04,2.22)],(x,.22,0),s.lit('bulb',0xffd9a0,3.2),16);l.pipe([(x,.22,2.32),(x,.22,2.75)],.006,black);l.obj()
            light('SPOT',(x,.22,2.13),(1.,.70,.38),40,.05,(x,.25,0),spot_size=2.3,spot_blend=.6)
        l=Build('lamp');l.box(1.0,3.5,YB-.10,YB-.06,1.80,1.83,s.lit('tubes',0xfff0d0,1.6));l.box(3.7,4.6,YB-.24,YB-.21,1.49,1.51,s.lit('tubes',0xfff0d0,1.6));l.obj()
        light('AREA',(5.5,YB-.05,1.75),(.40,.58,1.),10,.9,(4.6,.4,1.0));light('AREA',(2.25,YB-.22,1.79),(1.,.82,.58),13,1.6,(2.25,YB-.10,.9));light('AREA',(4.12,YB-.55,2.55),(1.,.80,.58),7,.7,(4.1,YB,1.5));light('AREA',(.1,YB-.6,2.55),(1.,.80,.58),7,.7,(.1,YB,1.5));light('AREA',(2.6,-1.3,2.68),(1.,.66,.40),13,2.6,(2.6,-1.0,0));light('AREA',(2.6,.9,2.66),(1.,.72,.46),13,2.4,(2.6,1.4,0));light('AREA',(2.6,-2.3,2.55),(1.,.68,.42),15,2.6,(2.6,YF,1.));light('AREA',(3.,YF-.5,1.9),(.46,.60,1.),9,2.4,(3.,0,.8))
        w=bpy.data.worlds.new('w');bpy.context.scene.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.040,.048,.075,1)
P0=None
