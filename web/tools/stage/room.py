# Jaska's one room on Torkkelinmäki, after art-src/scenes/jaska-studio-A/B-v01.png: bare boards, tired plaster, two tall
# windows, a bulb on a flex, a heater, canvases with their faces to the wall; and the work, on a door laid over trestles:
# Kallio in cardboard and receipts, cut after the real map (city.py), north at the near edge, with a hole where Pasila goes.
# x along the window wall, y towards it, metres.  He stands at the windows, the guest at the door.  Day 2 by day, day 7 by night.
from karhu import *
import piri
TX,TY,TZ=1.55,0.,.76;SC=1/915.;LIFT=.019     # the table's near left corner; one metre of town is about a millimetre
class Room(Karhu):
    def city(s):
        before=set(bpy.data.objects);o=s.town();W,H=o[:2]      # one corner of the town is propped up, and all of it leans a little
        for q in set(bpy.data.objects)-before:
            bpy.context.view_layer.update();M=q.matrix_world
            for v in q.data.vertices:p=M@v.co;v.co.z+=LIFT*max(0,1-.72*(p.x-TX)/W-.42*(p.y-TY)/H)
        return o
    def town(s):
        z=np.load(HD+'px/city.npz');W,H=z['size']*SC;r=random.Random(11);night=NIGHT
        # receipts, tickets and brown board: what the houses are covered with
        def rec(q,k,im,c=(231,223,202),ink=(92,86,80),seed=1,red=False):
            r=random.Random(seed);w,h=im.size;q.rectangle((0,0,w,h),fill=c);y=h*.05
            if red:q.rectangle((0,0,w,h*.13),fill=(178,74,58));y=h*.17
            while y<h*.95:
                a=r.uniform(.06,.16);q.rectangle((w*a,y,w*(a+r.uniform(.2,.5)),y+h*.022),fill=ink);q.rectangle((w*.78,y,w*.93,y+h*.022),fill=ink);y+=h*r.choice((.05,.05,.05,.10))
        P=[s.picm('rec%d'%i,sign_tex('j_rec%d'%i,.5,.5,lambda q,k,im,i=i:rec(q,k,im,*(((231,223,202),),((216,200,168),),((226,206,196),(120,70,66)),((203,212,206),(70,84,92)),((238,234,222),))[i],seed=i+3,red=i==4),700),0.,.85) for i in range(5)]
        B=[s.m('card%d'%i,c,.9,dirt=.25,scale=1.2) for i,c in enumerate((0xa9805a,0x997048,0xb8916a,0x8c6844))];paint=s.m('cardgreen',0x6f7a4c,.95,dirt=.3,scale=1.)
        # the base: the ground of the town drawn on cardboard in pencil and paint
        g=z['ground'];h_,w_=g.shape;im=np.zeros((h_,w_,3),'f4');bc=np.random.default_rng(3).normal(0,1,(h_//6+1,w_//6+1));bc=np.kron(bc,np.ones((6,6)))[:h_,:w_,None]
        C={150:(190,154,112),90:(116,140,152),205:(222,206,176),120:(146,120,92),0:(60,48,38)}
        for k,c in C.items():im[g==k]=c
        im+=bc*2.2;im[:, ::9]*=.985
        import PIL.ImageFilter as IF
        ed=np.zeros(g.shape,bool);ed[1:]|=g[1:]!=g[:-1];ed[:,1:]|=g[:,1:]!=g[:,:-1];im[ed]*=.55
        p=HD+'tex/j_base.png';Image.fromarray(im.clip(0,255).astype('u1')[::-1]).resize((w_*2,h_*2),Image.LANCZOS).save(p)
        b=Build('city');b.M=Matrix.Translation((TX+.06,TY+.05,TZ+.012));t=.012;pas=z['pas']*SC;base=s.picm('jbase',p,0.,.9);edge=s.m('cardedge',0x8a6644,.95)
        # the plate itself, with the corner cut out of it: a strip at a time along x, so that the hole is a real hole
        n=120;inside=lambda x,y:_in(pas,x,y)
        for i in range(n):
            x0,x1=W*i/n,W*(i+1)/n;xm=(x0+x1)/2;y0=0.
            ys=[y for y in np.linspace(0,H,200) if inside(xm,y)]
            if ys:y0=max(ys)+.004
            b.poly([(x0,y0,t),(x1,y0,t),(x1,H,t),(x0,H,t)],[(0,1,2,3)],base,[(x0/W,y0/H),(x1/W,y0/H),(x1/W,1),(x0/W,1)]);b.quad((x0,y0,-.012),(x1,y0,-.012),(x1,y0,t),(x0,y0,t),edge)
        b.quad((0,H,-.012),(0,0,-.012),(0,0,t),(0,H,t),edge);b.quad((W,H*.13,-.012),(W,H,-.012),(W,H,t),(W,H*.13,t),edge);b.quad((W,H,-.012),(0,H,-.012),(0,H,t),(W,H,t),edge)
        # what he could not make: the piece itself, cut to its shape and blank
        if night:
            bl=s.m('blankc',0xe9e4d6,.95,dirt=.06);G=.010
            for i in range(n):
                x0,x1=W*i/n,W*(i+1)/n;ys=[y for y in np.linspace(0,H,200) if inside((x0+x1)/2,y)]
                if ys and max(ys)>.03:b.quad((x0,-.012,t-.004),(x1,-.012,t-.004),(x1,max(ys)-G,t-.004),(x0,max(ys)-G,t-.004),bl)
        # the houses.  By day 2 the east side stands and the rest is still pencil; by day 7 he has set them all
        for x,y,tx,ty,l,d,hh,q in z['houses']:
            x,y,l,d=x*SC,y*SC,l*SC,d*SC;hh=hh*SC*1.75*r.uniform(.94,1.08)
            if not night and r.random()<np.clip((x/W-.40)*2.6+(.35-y/H)*.5,0,1):continue
            a=math.atan2(ty,tx)+r.uniform(-.05,.05)*(1 if night else 1.8);c,e=math.cos(a),math.sin(a);co=[(-l/2,-d/2),(l/2,-d/2),(l/2,d/2),(-l/2,d/2)];Q=[(x+u*c-v*e,y+u*e+v*c) for u,v in co]
            side=P[int(q*997)%5] if q<.62 else B[int(q*991)%4];top=B[int(q*983)%4] if q<.62 or q>.8 else P[int(q*977)%5];u=r.random()*.5;v=r.random()*.4
            for i in range(4):
                (ax,ay),(bx,by)=Q[i],Q[(i+1)%4];L=math.hypot(bx-ax,by-ay)*9;b.poly([(ax,ay,t),(bx,by,t),(bx,by,t+hh),(ax,ay,t+hh)],[(0,1,2,3)],side,[(u,v),(u+L,v),(u+L,v+hh*9),(u,v+hh*9)])
            b.poly([(*k,t+hh) for k in Q],[(0,1,2,3)],top,[(u,v),(u+.3,v),(u+.3,v+.16),(u,v+.16)])
        # the church on its hill, out of a kitchen roll and a carton; the market hall; the big wheel out of wire
        cx,cy=z['church']*SC;b2=Build('church_');b2.M=Matrix.Translation((TX+.06+cx,TY+.05+cy,TZ+.024))@Matrix.Rotation(R(24),4,'Z')
        b2.box(-.030,.030,-.008,.055,0,.052,B[2]);b2.poly([(-.030,-.008,.052),(.030,-.008,.052),(.030,.055,.052),(-.030,.055,.052),(0,-.008,.080),(0,.055,.080)],[(0,1,4),(2,3,5),(1,2,5,4),(3,0,4,5)],B[1])
        b2.box(-.020,.020,-.046,-.008,0,.115,B[0]);b2.box(-.016,.016,-.043,-.011,.115,.150,P[0]);b2.turned([(.017,.150),(.013,.166),(.006,.180),(.002,.205),(0,.206)],(0,-.027,0),B[3],14);b2.obj()
        cx,cy=z['hall']*SC;b3=Build('hall_');b3.M=Matrix.Translation((TX+.06+cx,TY+.05+cy,TZ+.024));b3.box(-.028,.028,-.045,.045,0,.034,s.m('hallred',0x9c5a3c,.9));b3.box(-.018,.018,-.045,.045,.034,.050,B[1]);b3.obj()
        cx,cy=z['wheel']*SC;b4=Build('wheel_');b4.M=Matrix.Translation((TX+.06+cx,TY+.05+cy,TZ+.024));wi=s.m('wirew',0x8c8a84,.5,.5);c_=np.array((0,0,.072))
        if night:
            q=lambda a,k:c_+np.array((math.cos(a),.25*math.cos(a),math.sin(a)))*k
            b4.pipe([q(a,.055) for a in np.linspace(0,6.2832,29)],.0016,wi,6)
            for i in range(8):b4.pipe([c_,q(i*.7854,.055)],.0010,wi,4)
            for e in(-.03,.03):b4.pipe([c_,(e,0,0)],.0016,wi,5)
            b4.obj()
        for k in('karhu','piri'):          # trees: twigs, and a cork for the bear
            cx,cy=z[k]*SC
            for i in range(7):
                a=i*.9+1;x,y=TX+.06+cx+math.cos(a)*.022*(1+i%2),TY+.05+cy+math.sin(a)*.018*(1+i%2);b.M=Matrix.Translation((x,y,TZ+.024));b.turned([(.0012,0),(.0012,.018)],(0,0,0),B[3],5);b.turned([(0,.014),(.0085,.020),(.0075,.030),(0,.036)],(0,0,0),paint,8)
        b.obj()
        return W,H,P,B
    def table(s,W,H,P,B):
        b=Build('table');w=s.m('door',0x8f9a8c,.75,dirt=.5,scale=.4);w2=s.m('trestle',0x9a7048,.8,dirt=.4,scale=.5);dk=s.m('dkm',0x2c2a28,.6);x0,x1,y0,y1=TX,TX+W+.12,TY,TY+H+.10
        b.box(x0,x1,y0,y1,TZ-.038,TZ,w)                                                    # an old door
        for e in(x0+.35,x1-.35):
            b.box(e-.05,e+.05,y0+.1,y1-.1,TZ-.12,TZ-.038,w2)
            for y in(y0+.18,y1-.18):
                for k in(-1,1):b.pipe([(e,y,TZ-.1),(e+k*.22,y,0)],.024,w2,4)
            b.box(e-.14,e+.14,y0+.16,y0+.20,.22,.27,w2);b.box(e-.14,e+.14,y1-.20,y1-.16,.22,.27,w2)
        b.obj();o=Build('tools');z=TZ+.001;r=random.Random(3)
        # drifts of offcuts, the paste, the knife, scissors, a pencil: in the hole where Pasila goes there is nothing at all
        paper=s.m('paperw',0xe8e0ca,.9,dirt=.2)
        def scrap(x,y,zz,k,m,a):
            c,e=math.cos(a)*k,math.sin(a)*k;o.poly([(x-c+e*.4,y-e-c*.4,zz),(x+c+e*.4,y+e-c*.4,zz+.004),(x+c-e*.4,y+e+c*.4,zz+.002),(x-c-e*.4,y-e+c*.4,zz+.005)],[(0,1,2,3),(3,2,1,0)],m,[(0,0),(.6,0),(.6,.3),(0,.3)])
        if not NIGHT:   # by day most of the west is a heap
            for i in range(46):scrap(TX+W*.80+r.gauss(0,.20),TY+H*.52+r.gauss(0,.16),z+.036+i*.0012,r.uniform(.034,.060),r.choice(P+[paper]*3),r.random()*6.3)
        for i in range(16):scrap(TX-.10-r.random()*.55,TY+.35+r.random()*1.1,.012,.028,r.choice(P),r.random()*6.3)
        def pot(x,y,q,h,m,lid=None):
            o.turned([(q*.94,0),(q,.006),(q,h),(q*.94,h+.002),(q*.9,h-.01),(0,h-.012)],(x,y,TZ+.026),m,20)
        pot(TX+W*.66,TY+H*.965,.034,.075,s.m('jarg',0xb8c0b4,.2));pot(TX+W*.30,TY+H*.985,.030,.09,s.m('jarb',0x4a6a7a,.4))
        for i in range(6):
            a=i*1.05;o.pipe([(TX+W*.30,TY+H*.985,TZ+.05),(TX+W*.30+math.cos(a)*.035,TY+H*.985+math.sin(a)*.03,TZ+.21+.012*(i%3))],.004,w2,5);o.turned([(.0,0),(.007,.004),(.005,.024),(0,.03)],(TX+W*.30+math.cos(a)*.035,TY+H*.985+math.sin(a)*.03,TZ+.205+.012*(i%3)),dk,8)
        # the corner it all rests on: the envelope by day; by night something of the same height
        if not NIGHT:
            e=s.m('envel',0xe2cfa4,.85,dirt=.18,scale=.8);o.M=Matrix.Translation((TX+.075,TY+.045,TZ+.001))@Matrix.Rotation(R(-14),4,'Z');o.box(-.115,.115,-.060,.055,0,LIFT-.004,e);z1=LIFT-.0035;o.pipe([(-.113,-.059,z1),(0,-.006,z1+.001),(.113,-.059,z1)],.0009,s.m('envline',0x8a7850,.8),4);o.turned([(.011,0),(.011,.0025),(0,.0035)],(0,-.012,z1),s.m('seal',0x9a2f28,.5),16);o.M=Matrix.Identity(4)
        else:
            for i,c in enumerate((0x7a2f2c,0x2f4a5c)):o.box(TX-.05+i*.01,TX+.13,TY-.04+i*.006,TY+.16,TZ+.001+i*.0135,TZ+.014+i*.0135,s.m('book%d'%i,c,.8,dirt=.3))
        o.obj()
    def shell(s):
        X0,X1,Y0,Y1,H=-.55,6.6,-3.0,4.05,3.05;b=Build('room');r=random.Random(8);night=NIGHT
        bl=[s.m('board%d'%i,c,.55,dirt=.5,scale=.4,spec=.3) for i,c in enumerate((0x8b6440,0x7c5836,0x96704a))];w=s.m('plaster',0x8fa3a6 if not night else 0x8698a0,.95,dirt=.55,scale=.16);w2=s.m('plaster2',0xb4ab99 if not night else 0xa39c8e,.95,dirt=.35,scale=.2);pn=s.m('panel',0x8a7350,.7,dirt=.45,scale=.4);pn2=s.m('panel2',0x7b6646,.7,dirt=.45,scale=.4);wh=s.m('sash',0xd5cdb6,.6,dirt=.4,scale=.6);ra=s.m('radiator',0xded8c8,.5,dirt=.2,scale=.6);dk=s.m('dkm',0x2c2a28,.6);jt=s.m('gap',0x4a3524,.8)
        for i in range(int((Y1-Y0)/.17)+1):
            y=Y0+i*.17;o=r.random()*2
            cut=[X0,X0+1.2+o,X0+3.6+o*.8,X1]
            for x,e in zip(cut,cut[1:]):b.box(x,e,y,y+.17,-.03,0,bl[r.randrange(3)]);b.box(x,e,y,y+.007,0,.0006,jt);b.box(x,x+.007,y,y+.17,0,.0006,jt)
        b.box(X0,X1,Y0,Y1,-.06,-.032,dk);b.quad((X0,Y0,H),(X0,Y1,H),(X1,Y1,H),(X1,Y0,H),s.m('ceilj',0xb0a78f,.95,dirt=.5))
        WN=((.35,1.50),(3.35,4.50));z0,z1=.88,2.72                                            # the window wall
        xs=[X0,WN[0][0],WN[0][1],WN[1][0],WN[1][1],X1]
        for i in range(5):
            if i%2:b.box(xs[i],xs[i+1],Y1,Y1+.38,0,z0,w);b.box(xs[i],xs[i+1],Y1,Y1+.38,z1,H,w)
            else:b.box(xs[i],xs[i+1],Y1,Y1+.38,0,H,w)
        for a,c in WN:
            b.box(a-.06,c+.06,Y1-.16,Y1+.22,z0-.045,z0,wh)                                     # the sill
            for e,f in((a,a+.07),(c-.07,c)):b.box(e,f,Y1+.18,Y1+.26,z0,z1,wh)
            b.box(a+.07,c-.07,Y1+.18,Y1+.26,z0,z0+.07,wh);b.box(a+.07,c-.07,Y1+.18,Y1+.26,z1-.07,z1,wh);m=(a+c)/2;b.box(m-.045,m+.045,Y1+.17,Y1+.265,z0+.07,z1-.07,wh)
            for e,f in((a+.07,m-.045),(m+.045,c-.07)):b.box(e,f,Y1+.185,Y1+.25,z1-.62,z1-.55,wh)
            for i in range(13):q=a+.10+i*(c-a-.2)/12;b.turned([(0,.12),(.024,.125),(.033,.16),(.033,.72),(.024,.755),(0,.76)],(q,Y1-.075,0),ra,10)
            b.box(a+.05,c-.05,Y1-.095,Y1-.05,.20,.25,ra);b.box(a+.05,c-.05,Y1-.095,Y1-.05,.66,.71,ra)
        b.pipe([(1.62,Y1-.05,0),(1.62,Y1-.05,H)],.017,ra,8);b.pipe([(3.23,Y1-.05,0),(3.23,Y1-.05,H)],.017,ra,8)
        # the other walls: plaster above, boards below on the long ones
        for x,sg in((X0,-1),(X1,1)):
            b.box(*sorted((x,x+sg*.12)),Y0,Y1,0,H,w)
            for i in range(int((Y1-Y0)/.14)):
                y=Y0+i*.14;b.box(*sorted((x,x-sg*.018)),y,y+.14,.10,1.08,pn if i%3 else pn2);b.box(*sorted((x-sg*.018,x-sg*.0186)),y,y+.007,.10,1.08,jt)
            b.box(*sorted((x,x-sg*.035)),Y0,Y1,1.08,1.13,pn2);b.box(*sorted((x,x-sg*.03)),Y0,Y1,0,.10,pn2)
        dx0,dx1=2.55,3.45;b.box(X0,dx0-.10,Y0-.12,Y0,0,H,w);b.box(dx1+.10,X1,Y0-.12,Y0,0,H,w);b.box(dx0-.10,dx1+.10,Y0-.12,Y0,2.16,H,w)
        for i in range(int((X1-X0)/.14)):
            x=X0+i*.14
            if dx0-.24<x<dx1+.10:continue
            b.box(x,x+.14,Y0,Y0+.018,.10,1.08,pn if i%3 else pn2);b.box(x,x+.007,Y0+.018,Y0+.0186,.10,1.08,jt)
        for a,c in((X0,dx0-.10),(dx1+.10,X1)):b.box(a,c,Y0,Y0+.035,1.08,1.13,pn2);b.box(a,c,Y0,Y0+.03,0,.10,pn2);b.box(a,c,Y1-.02,Y1,0,.001,pn2)
        b.box(X0,X1,Y1-.018,Y1,0,.10,pn2)
        dr=s.m('doorin',0x7f8a7c,.6,dirt=.45,scale=.4);dr2=s.m('doorin2',0x707b6e,.6,dirt=.45,scale=.4)                     # the way in
        for a,c in((dx0-.10,dx0),(dx1,dx1+.10)):b.box(a,c,Y0-.10,Y0+.03,0,2.16,wh)
        b.box(dx0,dx1,Y0-.10,Y0+.03,2.06,2.158,wh);b.box(dx0,dx1,Y0-.09,Y0-.05,0,2.06,dr)
        for a,c in((.10,.40),(.50,.80)):
            for e,f in((.16,.86),(1.02,1.92)):b.box(dx0+a,dx0+c,Y0-.05,Y0-.035,e,f,dr2)
        b.box(dx0+.03,dx0+.07,Y0-.05,Y0-.02,.98,1.14,dk);b.pipe([(dx0+.05,Y0-.03,1.08),(dx0+.05,Y0+.02,1.08),(dx0+.17,Y0+.02,1.075)],.009,dk,6)
        # bare brick where the plaster has come away
        for x,z,k in((2.0,2.15,1),(5.35,1.9,2),(2.75,.55,3)):
            q=random.Random(k);n=26;f1,f2=q.random()*6,q.random()*6;rr=lambda a:.19*(1+.32*math.sin(2*a+f1)+.20*math.sin(5*a+f2)+q.uniform(-.06,.06));pts=[(x+math.cos(i*6.283/n)*rr(i*6.283/n)*1.2,Y1-.003,z+math.sin(i*6.283/n)*rr(i*6.283/n)) for i in range(n)];b.poly([(x,Y1-.004,z),*[(e,Y1-.004,g) for e,_,g in pts]],[(0,i+1,(i+1)%n+1) for i in range(n)],w2)
        b.obj()
    def things(s,P,B):
        Y0,Y1,X0,X1=-3.0,4.05,-.55,6.6;o=Build('things');dk=s.m('dkm',0x2c2a28,.6);wd=s.m('wdj',0x8d6844,.7,dirt=.4,scale=.6);st=s.m('steelj',0x9aa0a4,.3,.9);cv=s.m('canvasb',0xcbbd9b,.95,dirt=.3,scale=.6);sb=s.m('stretch',0xa98458,.8,dirt=.3,scale=.6);bk=s.m('blackj',0x26282a,.5)
        def canvas(x,y,w,h,lean,turn):      # its face to the wall: one sees the cross of the stretcher
            o.M=Matrix.Translation((x,y,0))@Matrix.Rotation(R(turn),4,'Z')@Matrix.Rotation(R(-lean),4,'X');o.box(0,w,.02,.035,0,h,cv)
            for a in(0,w-.05):o.box(a,a+.05,-.006,.02,0,h,sb)
            o.box(.05,w-.05,-.004,.02,0,.05,sb);o.box(.05,w-.05,-.004,.02,h-.05,h,sb);o.box(.05,w-.05,-.002,.02,h/2-.025,h/2+.025,sb);o.M=Matrix.Identity(4)
        for i,(w,h) in enumerate(((1.05,1.45),(.95,1.2),(.8,1.0),(.62,.8))):canvas(4.95+i*.09,Y1-.42-i*.09,w,h,11,0)
        for i,(w,h) in enumerate(((1.0,1.3),(.8,1.05),(.62,.78))):canvas(1.95-i*.16,Y0+.42+i*.09,w,h,11,180)
        # the heater, and the little table with the kettle by the window
        hx,hy=2.45,3.62;o.box(hx-.19,hx+.19,hy-.09,hy+.12,.06,.62,s.m('heater',0xb9b6a6,.5,dirt=.4));o.box(hx-.15,hx+.15,hy-.10,hy-.088,.14,.54,s.lit('heat',0xff7a30,2.6 if NIGHT else 1.4))
        for i in range(7):o.box(hx-.15+i*.05-.004,hx-.15+i*.05+.004,hy-.115,hy-.100,.12,.56,dk)
        for i in range(4):o.box(hx-.16,hx+.16,hy-.117,hy-.112,.17+i*.11,.178+i*.11,dk)
        for a in(-.15,.15):o.box(hx+a-.02,hx+a+.02,hy-.07,hy+.1,0,.06,dk)
        tx,ty=5.55,2.55;o.box(tx-.36,tx+.36,ty-.27,ty+.27,.68,.71,s.m('ttop',0xc9c1a8,.5,dirt=.35))
        for a in(-.32,.32):
            for c in(-.23,.23):o.box(tx+a-.02,tx+a+.02,ty+c-.02,ty+c+.02,0,.68,wd)
        o.turned([(.085,0),(.09,.01),(.092,.10),(.07,.16),(.03,.178),(.012,.19),(.012,.205),(0,.207)],(tx-.12,ty+.02,.71),st,24);o.pipe([(tx-.19,ty+.02,.87),(tx-.16,ty+.02,.96),(tx-.08,ty+.02,.96),(tx-.05,ty+.02,.87)],.008,dk,6);o.pipe([(tx-.04,ty+.02,.76),(tx+.02,ty+.02,.82),(tx+.035,ty+.02,.86)],.012,st,8)
        for x,y,c in((tx+.16,ty-.06,0xd9d2bd),(tx+.22,ty+.12,0x3d6a80)):o.turned([(.034,0),(.038,.006),(.038,.085),(.034,.085),(.033,.02),(0,.018)],(x,y,.71),s.m('mug%d'%(c%97),c,.4),16)
        o.turned([(.05,0),(.055,.02),(.046,.02),(.04,.006),(0,.006)],(tx-.28,ty-.17,.71),s.m('ash',0x6a5a3a,.3),16)
        # the family, 1976, on the sill of the one; jars and brushes on the other; books
        def fam(q,k,im):
            w,h=im.size;q.rectangle((0,0,w,h),fill=(206,196,170));q.rectangle((w*.08,h*.08,w*.92,h*.92),fill=(150,138,112))
            for x,y,r,c in((.34,.42,.095,(96,84,66)),(.62,.38,.10,(70,62,52)),(.42,.64,.075,(120,104,78)),(.60,.66,.07,(88,76,60))):
                q.ellipse((w*(x-r*1.7),h*(y+r*.7),w*(x+r*1.7),h*(y+r*5)),fill=c);q.ellipse((w*(x-r*.8),h*(y-r),w*(x+r*.8),h*(y+r*.95)),fill=(204,180,150))
            q.rectangle((w*.08,h*.90,w*.92,h),fill=(206,196,170))
        fx,fy=.72,Y1-.02;o.M=Matrix.Translation((fx,fy,.885))@Matrix.Rotation(R(14),4,'Z')@Matrix.Rotation(R(-10),4,'X');o.box(-.10,.10,0,.015,0,.25,dk);o.quad((-.085,-.002,.015),(.085,-.002,.015),(.085,-.002,.235),(-.085,-.002,.235),s.picm('fam',sign_tex('j_fam',.17,.22,fam,1800),.0,.6));o.M=Matrix.Identity(4)
        for x,c in((3.58,0xb8c0b4),(3.74,0x7a5a3a),(4.26,0x9ab0ac)):
            o.turned([(.036,0),(.038,.09),(.034,.09),(.032,.01),(0,.01)],(x,Y1-.03,.885),s.m('jar%d'%(c%89),c,.3),14)
            for i in range(5):a=i*1.3+x;o.pipe([(x,Y1-.03,.90),(x+math.cos(a)*.035,Y1-.03+math.sin(a)*.02,1.09+.02*(i%3))],.004,wd,5)
        x=1.0
        for i,(w,h,c) in enumerate(((.03,.20,0x7a2f2c),(.022,.18,0x2f4a5c),(.035,.21,0x8a7a4a),(.025,.17,0x3f5a40),(.03,.19,0x5a3a52))):o.box(x,x+w-.002,Y1-.10,Y1+.04,.885,.885+h,s.m('bk%d'%i,c,.8,dirt=.3));x+=w
        # the bulb on its flex, over the work
        lx,ly=2.55,1.15;o.pipe([(lx,ly,3.05),(lx+.004,ly,2.6),(lx,ly,2.17)],.005,dk,6);o.turned([(.018,0),(.018,-.05),(.022,-.06),(0,-.062)],(lx,ly,2.19),bk,12);o.turned([(0,-.125),(.022,-.118),(.031,-.095),(.026,-.07),(.013,-.045),(.012,-.03)],(lx,ly,2.16),s.lit('bulbj',0xffe2a6,9.) if NIGHT else s.m('bulbo',0xd9d6c6,.1),18)
        # the bicycle at the wall by the door, a coat on a nail, the mattress in the corner
        def wheel(x,y,z,r):
            o.pipe([(x+math.cos(a)*r,y,z+math.sin(a)*r) for a in np.linspace(0,6.2832,33)],.013,bk,6)
            for i in range(9):o.pipe([(x,y,z),(x+math.cos(i*.698)*r,y,z+math.sin(i*.698)*r)],.0018,st,4)
        yb=Y0+.16;bx=4.05;gr=s.m('bikeg',0x3f6a5c,.4,.3);wheel(bx,yb,.34,.33);wheel(bx+1.04,yb,.34,.33)
        for q in(((bx,.34),(bx+.36,.32),(bx+.24,.86)),((bx,.34),(bx+.26,.76)),((bx+.36,.32),(bx+.86,.82)),((bx+.26,.76),(bx+.85,.88)),((bx+1.04,.34),(bx+.90,.70),(bx+.83,.98))):o.pipe([(x,yb,z) for x,z in q],.015,gr,8)
        o.pipe([(bx+.24,yb,.86),(bx+.22,yb,.95)],.012,st,6);o.box(bx+.10,bx+.34,yb-.06,yb+.06,.95,.985,dk);o.pipe([(bx+.74,yb+.24,1.02),(bx+.83,yb+.16,1.04),(bx+.83,yb-.10,1.04)],.012,st,6);o.turned([(.055,-.006),(.055,.006),(0,.006)],(bx+.36,yb-.03,.32),dk,18,'y')
        ct=s.m('coatj',0x4c4a3a,.95,dirt=.3,scale=1.);cx=1.55
        o.poly([(cx+.02,Y0+.05,1.82),(cx-.17,Y0+.10,1.72),(cx-.24,Y0+.13,1.0),(cx-.10,Y0+.17,.90),(cx+.10,Y0+.17,.88),(cx+.24,Y0+.12,.96),(cx+.19,Y0+.10,1.70)],[(0,1,2,3),(0,3,4),(0,4,5,6),(3,2,1,0),(4,3,0),(6,5,4,0)],ct);o.box(cx-.02,cx+.05,Y0,Y0+.07,1.82,1.845,dk)
        mt=s.m('mattr',0xc4bda6,.95,dirt=.45,scale=.6);o.box(-.45,.50,-2.85,-.95,.0,.17,mt);o.box(-.38,.40,-2.80,-2.40,.17,.27,s.m('pillow',0xd8d2be,.95,dirt=.3,scale=.8));bl=s.m('blanketj',0x6e4a3a,.95,dirt=.35,scale=1.)
        G=[[(-.47+i*.125,-2.05+j*.14,.185+.045*math.sin(i*1.7+j*.9)*math.sin(j*1.3)+.02) for j in range(9)] for i in range(9)];o.grid(G,bl)
        # what he tried first, taped to the wall: the same town, flat
        def mp(q,k,im):
            w,h=im.size;q.rectangle((0,0,w,h),fill=(214,200,168));r=random.Random(2)
            for i in range(150):
                x,y,a=r.random()*w,r.random()*h,r.uniform(-.7,.7);l,t=r.uniform(26,64),r.uniform(14,26);c=r.choice(((236,228,206),(222,206,176),(226,206,196),(203,212,206),(190,160,120)));co,si=math.cos(a),math.sin(a);Q=[(x+u*co-v*si,y+u*si+v*co) for u,v in((-l,-t),(l,-t),(l,t),(-l,t))];q.polygon(Q,fill=c,outline=(110,96,76))
                for j in(-.5,0,.5):q.line([(x-l*.7*co-t*j*-si*-1,y-l*.7*si+t*j*co),(x+l*.5*co-t*j*si,y+l*.5*si+t*j*co)],fill=(130,120,104),width=2)
        o.quad((5.30,Y0+.024,1.25),(5.30+1.05,Y0+.024,1.28),(5.30+1.04,Y0+.024,2.12),(5.31,Y0+.024,2.08),s.picm('wallmap2',sign_tex('j_wall',1.05,.84,mp,620),0.,.9))
        o.poly([(5.35,Y0+.024,1.25),(6.40,Y0+.024,1.28),(6.39,Y0+.024,2.12),(5.36,Y0+.024,2.08)],[(3,2,1,0)],s.picm('wallmap2','',0.,.9),[(1,0),(0,0),(0,1),(1,1)])
        # a chair with paint on it
        kx,ky=5.75,1.55
        for a in(-.18,.18):
            for c in(-.18,.18):o.box(kx+a-.018,kx+a+.018,ky+c-.018,ky+c+.018,0,.45 if a<0 else .92,wd)
        o.box(kx-.21,kx+.21,ky-.21,ky+.21,.45,.485,wd);o.box(kx+.165,kx+.195,ky-.16,ky+.16,.66,.90,wd);o.obj()
    def build(s,trees=True):
        W,H,P,B=s.city();s.table(W,H,P,B);s.shell();s.things(P,B)
        before=set(bpy.data.objects)      # what one sees out: the houses over the street, three floors down to it
        s.plainhouse(-9,17,0,20,6,0x8d7f5e if not NIGHT else 0xa9a38f,0x4e4c49,w=1.25,h=1.75,name='o1');s.plainhouse(11.3,17,0,22,6,0x7f8a6c if not NIGHT else 0x9aa58a,0x5d4a42,w=1.25,h=1.75,name='o2');s.tree(1.6,11.5,77,9.5,.10);s.tree(5.2,12.5,91,9.8,.06)
        for o in set(bpy.data.objects)-before:o.location.z-=8.2
        s.lights=[];w=bpy.data.worlds.new('wj');bpy.context.scene.world=w;w.use_nodes=True;bg=w.node_tree.nodes['Background'];bg.inputs[0].default_value=(*[(.045,.070,.150),(.62,.68,.74)][not NIGHT],1);bg.inputs[1].default_value=[1.,1.35][not NIGHT]
        lx,ly=2.55,1.15
        if NIGHT:
            light('POINT',(lx,ly,2.02),(1.,.76,.46),62,.045);light('AREA',(2.45,3.40,.36),(1.,.42,.14),14,.3,(2.45,1.4,.1));light('POINT',(1.0,14.2,-3.4),(1.,.60,.28),260,.2)      # the bulb, the heater, a street lamp below
        else:
            for a,c in((.35,1.50),(3.35,4.50)):q=light('AREA',((a+c)/2,4.35,1.95),(.90,.95,1.),150,1.3,to=((a+c)/2,0,.7));q.visible_camera=False;q.visible_glossy=False
            light('AREA',(2.45,3.40,.36),(1.,.42,.14),6,.3,(2.45,1.4,.1));light('AREA',(3.0,-1.2,2.9),(.95,.93,.88),40,2.6,to=(3.0,-1.0,0)).visible_glossy=False;light('SUN',(0,0,30),(.92,.95,1.),.8,to=(6,14,0)).data.angle=R(30)
def _in(P,x,y):
    c=False;j=len(P)-1
    for i in range(len(P)):
        if (P[i][1]>y)!=(P[j][1]>y) and x<(P[j][0]-P[i][0])*(y-P[i][1])/(P[j][1]-P[i][1])+P[i][0]:c=not c
        j=i
    return c
