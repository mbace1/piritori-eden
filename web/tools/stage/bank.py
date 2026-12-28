# The bank at Siltasaari that still changes old money, 2003, after the project's own painting of the counter (art-src/scenes/bank-counter-v01.png).
# x along the counter, y into the staff's side, metres. The hall is at y<0, the street behind it. DAY=1 by day, otherwise a dark evening. All names are invented.
from piri import *
import os
DAY=bool(os.environ.get('DAY'));W0,W1,YB,YF,H=-1.6,6.6,2.7,-4.8,3.05;T=1.06
class Bank(Piri):
    def pt(s,name,path,p=0.,rough=.7):return s.picm(name,path,p,rough)
    def build(s,**k):
        M=s.m;r=random.Random(7)
        wall=M('bwall',0x94805a,.9,dirt=.45,scale=.25);wall2=M('bwall2',0x786a4d,.9,dirt=.45,scale=.25);dado=M('dado',0x6d5b40,.8,dirt=.4,scale=.3);w0,w1,w2=[M('bwood%d'%i,c,.45,dirt=.5,scale=.35,spec=.5) for i,c in enumerate((0x7c4c2c,0x6a3f25,0x8a5733))]
        top=M('btop',0x8f846c,.35,dirt=.25,scale=.4,spec=.55);edge=M('bedge',0x4b3624,.5,dirt=.3);steel=M('bsteel',0x8f938f,.3,.5,dirt=.3,scale=.6);frame=M('bframe',0x4a433d,.45,.2,dirt=.3);dark=M('bdark',0x2b2925,.6,dirt=.3);grey=M('bgrey',0x8b8f86,.55,dirt=.35,scale=.5);greyd=M('bgreyd',0x757a72,.55,dirt=.35,scale=.5);plast=M('bplast',0xa79e88,.5,dirt=.3,scale=.6);paper=M('bpaper',0xc9c0a8,.8,dirt=.12);red=M('brope',0x9c3427,.7,dirt=.25);white=M('bwhite',0xd6d0c0,.7,dirt=.2)
        b=Build('room')
        # the floor: green linoleum laid in big squares, worn paler where people walk; the ceiling of tiles with its lamps
        L=[M('lino%d'%i,c,.38,dirt=.45,scale=.3,spec=.5) for i,c in enumerate((0x5d6b58,0x556350,0x65735e))]
        q=.9;nx=int((W1-W0)/q)+1;ny=int((YB-YF)/q)+1
        for i in range(nx):
            for j in range(ny):x,y=W0+i*q,YF+j*q;b.box(x+.007,min(x+q-.007,W1),y+.007,min(y+q-.007,YB),-.04,0,L[(i+j)%2 if r.random()<.9 else 2])
        q=.6;nx=int((W1-W0)/q)+1;ny=int((YB-YF)/q)+1
        b.box(W0,W1,YF,YB,-.08,-.03,dark);ce=M('bceil',0x857d69,.95,dirt=.3,scale=.3);lam=s.lit('tubes',0xfff0d0,1.1 if DAY else 1.4)
        for i in range(nx):
            for j in range(ny):
                x,y=W0+i*q,YF+j*q;on=(i%3==1 and j%3==2);b.box(x+.012,min(x+q-.012,W1),y+.012,min(y+q-.012,YB),H,H+.03,lam if on else ce)
                if on:
                    for g in range(1,4):b.box(x+.012,x+q-.012,y+g*.15-.007,y+g*.15+.007,H-.006,H,white)
        b.box(W0,W1,YF,YB,H+.012,H+.05,frame)
        # walls: paint above, a wooden rail, darker below
        def wl(ax,at,a0,a1):
            for z0,z1,m in((0,.10,edge),(.10,1.02,dado),(1.02,1.08,w1),(1.08,H,wall)):
                e=.012 if m in(edge,w1) else 0
                b.box(*((a0,a1,at-e,at+.1) if ax=='y' else (at-.1,at+e,a0,a1)),z0,z1,m)
        wl('y',YB,W0,3.42);wl('y',YB,4.42,W1);b.box(3.42,4.42,YB,YB+.1,2.16,H,wall);wl('x',W0,YF,YB);b.box(W1,W1+.1,YF,YB,0,1.02,dado);b.box(W1-.012,W1+.1,YF,YB,1.02,1.08,w1);b.box(W1,W1+.1,YF,YB,1.08,H,wall)
        # the door to the back: frosted glass with a lamp behind it
        for x in(3.40,4.36):b.box(x,x+.08,YB-.03,YB+.1,0,2.20,w1)
        b.box(3.39,4.45,YB-.036,YB+.1,2.12,2.22,w1);b.box(3.48,4.36,YB+.03,YB+.07,0,.95,w0);b.box(3.48,3.60,YB+.03,YB+.07,.95,2.12,w0);b.box(4.24,4.36,YB+.03,YB+.07,.95,2.12,w0);b.box(3.6,4.24,YB+.03,YB+.07,2.0,2.12,w0)
        b.box(3.60,4.24,YB+.055,YB+.065,.95,2.0,s.lit('frost',0xd8b06a,.42));b.pipe([(3.56,YB+.02,1.02),(3.56,YB-.03,1.02),(3.66,YB-.03,1.02)],.012,steel)
        # the lockers: a steel cabinet of small doors, each with its number and its key
        LX,LY=1.18,YB-.42
        b.box(LX,LX+2.0,LY,YB,0,2.14,greyd);b.box(LX-.02,LX+2.02,LY-.02,YB,2.14,2.19,grey)
        b.box(LX+.02,LX+1.98,LY-.006,LY,.765,2.12,dark)
        for i in range(8):
            for j in range(6):
                x=LX+.03+i*.2435;z=.78+j*.222;b.box(x,x+.232,LY-.016,LY,z,z+.21,[grey,greyd][(i*3+j*5)%7==0]);b.turned([(.014,0),(.014,.012),(0,.013)],(x+.19,LY-.029,z+.105),dark,10,'y');b.box(x+.05,x+.13,LY-.019,LY-.016,z+.135,z+.17,paper)
        for i in range(3):x=LX+.03+i*.65;b.box(x,x+.635,LY-.016,LY,.06,.74,grey);b.pipe([(x+.56,LY-.02,.36),(x+.56,LY-.05,.38),(x+.56,LY-.05,.48),(x+.56,LY-.02,.50)],.008,steel)
        for i,(x,w,h,c) in enumerate(((1.3,.34,.10,w2),(1.72,.30,.17,plast),(2.6,.42,.12,dark))):b.box(x,x+w,LY+.06,LY+.34,2.19,2.19+h,c)
        # files at the left, binders on them
        for i in(0,1):
            x=.12+i*.50;b.box(x,x+.48,YB-.55,YB,0,1.36,greyd)
            for j in range(4):z=.05+j*.325;b.box(x+.015,x+.465,YB-.57,YB-.55,z,z+.305,grey);b.pipe([(x+.17,YB-.57,z+.2),(x+.17,YB-.60,z+.2),(x+.31,YB-.60,z+.2),(x+.31,YB-.57,z+.2)],.007,steel);b.box(x+.18,x+.30,YB-.575,YB-.57,z+.235,z+.275,paper)
        x=.16
        while x<1.02:
            w=r.uniform(.05,.075);h=.31;b.box(x,x+w-.004,YB-.36,YB-.08,1.36,1.36+h,M('bind%d'%(k0:=r.randrange(4)),(0x3c4a5c,0x7d3a2c,0x4c5a42,0x35322e)[k0],.6,dirt=.3));b.box(x+.012,x+w-.016,YB-.363,YB-.36,1.50,1.60,paper);x+=w
        # what hangs on the wall: the bank's name, what a mark is worth, the clock, the number whose turn it is
        def nm(d,k,im):d.rectangle((0,0,9e3,9e3),fill=(52,70,78));d.text((im.width/2,im.height*.5),'PITKÄSILLAN PANKKI',font=F('Barlow-SemiBold',k*.135),fill=(226,206,158),anchor='mm')
        b.quad((1.74,YB-.03,2.47),(3.18,YB-.03,2.47),(3.18,YB-.03,2.70),(1.74,YB-.03,2.70),s.pt('bname',sign_tex('bk_name',1.44,.23,nm,560)));b.box(1.72,3.20,YB-.028,YB,2.44,2.74,frame)
        def rate(d,k,im):
            d.rectangle((0,0,9e3,9e3),fill=(222,212,186));m=k*.022;d.rectangle((m,m,im.width-m,im.height-m),outline=(60,56,50),width=5);c=(48,44,40);X=im.width/2
            d.text((X,im.height*.15),'VAIHTO',font=F('Barlow-SemiBold',k*.10),fill=(150,48,34),anchor='mm');d.text((X,im.height*.38),'1 €  =',font=F('Barlow-SemiBold',k*.13),fill=c,anchor='mm');d.text((X,im.height*.62),'5,94573',font=F('Barlow-SemiBold',k*.17),fill=c,anchor='mm');d.text((X,im.height*.84),'MARKKAA',font=F('Barlow-SemiBold',k*.09),fill=c,anchor='mm')
        p=sign_tex('bk_rate',.66,.62,rate,420);b.quad((1.90,YB-.445,1.45),(2.38,YB-.445,1.45),(2.38,YB-.445,1.93),(1.90,YB-.445,1.93),s.pt('brate',p))
        def clk(d,k,im):
            d.rectangle((0,0,9e3,9e3),fill=(224,216,196));c=im.width/2;I=(44,42,40)
            for i in range(12):a=i*math.pi/6;d.line((c+math.sin(a)*c*.72,c-math.cos(a)*c*.72,c+math.sin(a)*c*.88,c-math.cos(a)*c*.88),fill=I,width=12 if i%3==0 else 7)
            for a,l,w in((2*math.pi*(4+40/60)/12,.46,15),(2*math.pi*40/60,.70,10)):d.line((c,c,c+math.sin(a)*c*l,c-math.cos(a)*c*l),fill=I,width=w)
            d.ellipse((c-14,c-14,c+14,c+14),fill=(150,48,34))
        p=sign_tex('bk_clock',.4,.4,clk,900)
        def clock(at,ax,q):      # a round face; the picture lies on its disc
            a=np.arange(41)/40*2*np.pi;P=[[(0,0,0)]*41,[(math.cos(t)*q,0,math.sin(t)*q) for t in a]];U=[[(.5,.5)]*41,[(.5+math.cos(t)*.5,.5+math.sin(t)*.5) for t in a]];b.M=Matrix.Translation(at)@Matrix.Rotation(ax,4,'Z');b.grid(P,s.pt('bclock',p),uv=U,smooth=False);b.turned([(q,.02),(q*1.10,.02),(q*1.10,-.025),(q,-.025),(q,-.004)],(0,0,0),dark,40,'y');b.M=Matrix.Identity(4)
        clock((5.86,YB-.03,2.30),0,.17)
        def num(d,k,im):
            d.rectangle((0,0,9e3,9e3),fill=(30,26,24));d.text((im.width*.27,im.height*.5),'VUORO',font=F('Barlow-SemiBold',k*.085),fill=(196,184,156),anchor='mm');seg={'4':'fgbc','7':'abc'};X=im.width*.60;w,h=im.height*.30,im.height*.34;R_=(255,78,40)
            for c in '47':
                y0=im.height*.16;E={'a':(0,0,w,0),'b':(w,0,w,h),'c':(w,h,w,2*h),'d':(0,2*h,w,2*h),'e':(0,h,0,2*h),'f':(0,0,0,h),'g':(0,h,w,h)}
                for q_ in seg[c]:x0,a0,x1,a1=E[q_];d.line((X+x0,y0+a0,X+x1,y0+a1),fill=R_,width=int(k*.018))
                X+=w*1.55
        b.quad((4.72,YB-.09,2.14),(5.42,YB-.09,2.14),(5.42,YB-.09,2.42),(4.72,YB-.09,2.42),s.pt('bulbnum',sign_tex('bk_num',.70,.28,num,520),.85));b.box(4.70,5.44,YB-.088,YB,2.12,2.44,dark)
        # shelves at the right with forms; the safe under them
        b.box(4.75,6.4,YB-.30,YB,1.50,1.535,w0);b.box(4.75,6.4,YB-.62,YB,0,.86,w0);b.box(4.73,6.42,YB-.64,YB,.86,.90,top)
        x=4.8
        while x<6.3:
            w=r.uniform(.08,.26)
            if r.random()<.6:
                for i in range(r.randrange(2,6)):b.box(x,x+w-.02,YB-.27,YB-.05,1.535+i*.022,1.555+i*.022,[paper,white][i%2])
            else:b.box(x,x+w-.02,YB-.26,YB-.04,1.535,1.82,M('bind%d'%(i:=r.randrange(4)),0x3c4a5c,.6))
            x+=w
        b.box(5.0,5.62,YB-.52,YB-.06,.90,1.32,M('safe',0x46544c,.45,dirt=.4));b.turned([(.07,0),(.07,.02),(.02,.05),(0,.05)],(5.42,YB-.575,1.12),steel,24,'y')
        # the chairs the staff sit on, pushed back
        def chair(x,y,a,c):
            b.M=Matrix.Translation((x,y,0))@Matrix.Rotation(a,4,'Z');n=9;P=[]
            for i in range(n):u=i/(n-1)*2-1;P.append([(u*.23*(1-.12*abs(2*t-1)**3),.05+.05*(1-u*u)*(-1)+.02*t,.78+.42*t) for t in np.linspace(0,1,7)])
            b.grid(P,c);b.grid([[(p_[0],p_[1]+.05,p_[2]) for p_ in q_] for q_ in P][::-1],c);b.turned([(0,.50),(.23,.51),(.24,.54),(.22,.58),(0,.585)],(0,-.2,0),c,24);b.pipe([(0,.08,.86),(0,.10,.60),(0,-.1,.50)],.018,dark);b.pipe([(0,-.2,.5),(0,-.2,.12)],.025,steel)
            for i in range(5):e=i*1.2566;b.pipe([(0,-.2,.13),(math.cos(e)*.26,-.2+math.sin(e)*.26,.05)],.018,dark,6)
            b.M=Matrix.Identity(4)
        chair(1.05,1.55,.5,M('chair0',0x8a6f55,.8,dirt=.3));chair(4.35,1.45,-.7,M('chair1',0x4d5a54,.8,dirt=.3))
        # the front of the hall: two wide windows with blinds, the door between them
        def fr(x0,x1,z0,z1,m=wall2):b.box(x0,x1,YF-.25,YF,z0,z1,m)
        WIN=((-1.15,1.75),(3.55,6.25));fr(W0,W1,2.55,H);fr(W0,-1.15,0,2.55);fr(1.75,2.05,0,2.55);fr(3.25,3.55,0,2.55);fr(6.25,W1,0,2.55)
        for x0,x1 in WIN:
            fr(x0,x1,0,.70,dado);b.box(x0-.04,x1+.04,YF-.2,YF+.10,.70,.74,top);n=3
            for i in range(n+1):x=x0+(x1-x0)*i/n;b.box(x-.03,x+.03,YF-.16,YF-.08,.74,2.55,frame)
            for z in(.74,2.05,2.49):b.box(x0,x1,YF-.15,YF-.09,z,z+.05,frame)
            # the blinds hang in strips, some of them turned
            x=x0+.05;j=0;bl=[M('blind%d'%i,c,.9,dirt=.2) for i,c in enumerate((0x9c927a,0x8f866f))]
            while x<x1-.06:
                o=(x-x0)/(x1-x0);a=.35+.9*(.5+.5*math.sin(o*9+x0)) if .22<o<.80 else .12;l=.146;dx,dy=math.cos(a)*l/2,math.sin(a)*l/2;zb=.86+(.02*math.sin(j*2.2));b.poly([(x-dx,YF+.02-dy,zb),(x+dx,YF+.02+dy,zb),(x+dx,YF+.02+dy,2.5),(x-dx,YF+.02-dy,2.5)],[(0,1,2,3)],bl[(j//2)%2]);x+=.150;j+=1
            b.box(x0,x1,YF-.01,YF+.06,2.49,2.55,frame)
            # a radiator under each window
            for i in range(12):x=(x0+x1)/2-.72+i*.12;b.box(x,x+.105,YF+.02,YF+.09,.14,.60,white)
        for x in(2.05,3.17):b.box(x,x+.08,YF-.16,YF+.02,0,2.55,w1)
        b.box(2.13,3.17,YF-.16,YF+.018,2.12,2.20,w1);b.box(2.13,3.17,YF-.16,YF+.018,2.49,2.55,w1);b.box(2.13,3.17,YF-.10,YF-.05,0,.26,w0);b.box(2.13,2.25,YF-.10,YF-.05,.26,2.12,w0);b.box(3.05,3.17,YF-.10,YF-.05,.26,2.12,w0);b.box(2.25,3.05,YF-.10,YF-.05,2.0,2.12,w0);b.box(2.25,3.05,YF-.10,YF-.05,1.0,1.06,w0);b.pipe([(3.10,YF-.05,.92),(3.10,YF+.03,.92),(3.10,YF+.03,1.24),(3.10,YF-.05,1.24)],.014,steel)
        b.quad((12,YF-7,-3.0),(-7,YF-7,-3.0),(-7,YF-7,7.64),(12,YF-7,7.64),s.pt('street',HD+('tex/bk_day.png' if DAY else 'tex/bk_night.png'),.95 if DAY else .50))
        # the hall: a desk with pens on chains, the machine that gives numbers, a rack of brochures, a bench and a rubber plant
        b.box(5.35,6.3,-3.2,-2.65,1.0,1.045,top)
        for x in(5.40,6.21):b.box(x,x+.05,-3.15,-2.70,0,1.0,w1)
        b.box(5.42,6.24,-2.73,-2.70,.45,1.0,w0);b.turned([(.04,1.045),(.042,1.15),(.035,1.15)],(5.55,-2.95,0),dark,16);b.box(5.75,5.98,-3.08,-2.78,1.045,1.055,paper)
        for i in range(4):b.pipe([(5.55+.01*i-.015,-2.95,1.06),(5.55+.03*i-.045,-2.95+.01*i,1.23)],.004,dark,5)
        def bench(x0,x1,y):
            for z,y0,y1 in((.44,y,y+.13),(.44,y+.15,y+.28),(.44,y+.30,y+.43),(.62,y-.03,y),(.78,y-.04,y-.01)):b.box(x0,x1,y0,y1,z,z+(.035 if z<.5 else .12),w2)
            for x in(x0+.12,x1-.17):b.box(x,x+.05,y,y+.42,0,.44,dark);b.box(x,x+.05,y-.05,y-.03,.3,.92,dark)
        bench(-.75,1.05,YF+.36)
        # a rubber plant in its pot
        def plant(x,y,h):
            b.turned([(0,.0),(.15,.0),(.19,.34),(.20,.36),(.17,.36),(.16,.32),(0,.32)],(x,y,0),M('pot',0x8d5a3c,.7,dirt=.4),24);g=[M('pleaf%d'%i,c,.4,dirt=.2,spec=.6) for i,c in enumerate((0x3c5a35,0x33502f,0x4a6a3e))];rr=random.Random(int(x*10)+3)
            for st in range(3):
                a0=st*2.1;P=[(x+math.cos(a0)*.05*t*2,y+math.sin(a0)*.05*t*2,.3+h*(.75+.12*st)*t) for t in np.linspace(0,1,6)];b.pipe(P,.012,edge,6)
                for i in range(11):
                    t=.25+.075*i;a=a0+i*2.4;bx,by,bz=[np.interp(t,np.linspace(0,1,6),[p_[e] for p_ in P]) for e in range(3)];l=rr.uniform(.20,.30);G=[]
                    for u in np.linspace(0,1,7):
                        w=.062*math.sin(math.pi*min(1,u*.96+.04))**.7;cx,cy=bx+math.cos(a)*l*u,by+math.sin(a)*l*u;cz=bz+.10*u-.16*u*u;G.append([(cx-math.sin(a)*w*e,cy+math.cos(a)*w*e,cz+.014*abs(e)) for e in(-1,0,1)])
                    b.grid(G,g[rr.randrange(3)])
        plant(-1.15,-4.25,1.35);plant(5.95,-4.3,1.15)
        # brochures: a wire rack on the wall; the clean flat in Pasila is on the poster over it
        def pas(d,k,im):
            W,Hh=im.size;d.rectangle((0,0,W,Hh),fill=(172,196,200));d.ellipse((W*.62,Hh*.08,W*.86,Hh*.08+W*.24),fill=(236,222,176));I=(58,66,72)
            for i,(x,w,h,c) in enumerate(((.05,.26,.42,(206,200,184)),(.30,.24,.52,(222,216,200)),(.52,.28,.38,(196,190,176)),(.76,.2,.47,(214,208,192)))):
                x0,y0,x1,y1=W*x,Hh*(.72-h),W*(x+w),Hh*.72;d.rectangle((x0,y0,x1,y1),fill=c,outline=I,width=5)
                for a in range(4):
                    for e in range(int(h*16)):xx=x0+(x1-x0)*(.12+a*.21);yy=y0+Hh*.035+e*Hh*.055;d.rectangle((xx,yy,xx+(x1-x0)*.13,yy+Hh*.026),fill=(104,132,142))
            d.rectangle((0,Hh*.72,W,Hh),fill=(120,146,104));d.rectangle((0,Hh*.82,W,Hh),fill=(228,220,200));d.text((W/2,Hh*.91),'OMA KOTI PASILASTA',font=F('Barlow-SemiBold',k*.075),fill=(52,70,78),anchor='mm')
        pp=sign_tex('bk_pasila',.80,1.0,pas,520);
        def rack(x,y,a):      # against a wall: local x along it, -y out into the room
            b.M=Matrix.Translation((x,y,0))@Matrix.Rotation(a,4,'Z');b.box(-.42,.42,-.02,0,1.62,2.66,frame);b.quad((-.40,-.025,1.64),(.40,-.025,1.64),(.40,-.025,2.64),(-.40,-.025,2.64),s.pt('bpas',pp));C=((0x8c3b2e),(0x47647a),(0x66804e),(0xc09a48),(0x6b5578),(0xd3c8ac))
            for j in range(3):
                z=.72+j*.28;b.pipe([(-.34,-.02,z),(-.34,-.10,z),(.34,-.10,z),(.34,-.02,z)],.006,dark,6);b.pipe([(-.34,-.02,z+.10),(-.34,-.11,z+.10),(.34,-.11,z+.10),(.34,-.02,z+.10)],.006,dark,6)
                for i in range(4):x0=-.31+i*.16;c=(i*5+j*3)%6;b.poly([(x0,-.09,z+.01),(x0+.12,-.09,z+.01),(x0+.12,-.035,z+.235),(x0,-.035,z+.235)],[(0,1,2,3)],M('leaflet%d'%c,C[c],.6,dirt=.1));b.poly([(x0+.015,-.0765,z+.075),(x0+.105,-.0765,z+.075),(x0+.105,-.0625,z+.13),(x0+.015,-.0625,z+.13)],[(0,1,2,3)],paper)
            b.M=Matrix.Identity(4)
        rack(W0+.01,-1.9,-math.pi/2+math.pi);rack(1.9,YF+.01,math.pi) if 0 else None
        def ticket(x,y):
            b.turned([(.19,0),(.19,.02),(.04,.04),(.03,.06)],(x,y,0),dark,28);b.pipe([(x,y,.05),(x,y,1.02)],.028,steel);b.box(x-.14,x+.14,y-.10,y+.10,1.02,1.40,M('tick',0x9c3427,.4,dirt=.25));b.box(x-.10,x+.10,y+.10,y+.106,1.24,1.36,paper);b.box(x-.05,x+.05,y+.09,y+.13,1.08,1.14,dark);b.poly([(x-.035,y+.125,1.105),(x+.035,y+.125,1.105),(x+.035,y+.165,1.02),(x-.035,y+.165,1.02)],[(0,1,2,3)],paper)
        ticket(3.80,-4.25)
        b.obj()
        # the queue: posts and a red rope between them
        c=Build('ropes');PO=[(-.55,-1.0),(-.55,-2.55),(1.0,-2.75),(1.0,-1.25)]
        for x,y in PO:c.turned([(0,0),(.155,0),(.155,.018),(.10,.035),(.028,.05),(.024,.06),(.024,.90),(.036,.91),(.036,.95),(.030,.965),(.030,.985),(0,1.0)],(x,y,0),steel,28)
        for a,e in((0,1),(1,2),(2,3)):
            (x0,y0),(x1,y1)=PO[a],PO[e];c.pipe([(x0+(x1-x0)*t,y0+(y1-y0)*t,.89-.26*(1-(2*t-1)**2)) for t in np.linspace(.03,.97,15)],.019,red,10)
            for t0 in(.03,.97):c.pipe([(x0+(x1-x0)*t,y0+(y1-y0)*t,.89-.26*(1-(2*t-1)**2)) for t in np.linspace(max(0,t0-.03),min(1,t0+.03),4)],.025,steel,10)
        c.obj()
        # what is between them and us: the counter, the frame over it, what lies on it
        c=Build('counter');x0,x1=-.35,5.55
        c.box(x0,x1,-.10,.62,T-.045,T,top);c.box(x0-.004,x1+.004,-.106,-.098,T-.047,T+.001,edge);c.box(x0+.06,x1-.06,.05,.09,.10,T-.045,w0);c.box(x0+.08,x1-.08,.09,.14,0,.10,dark)
        for i in range(8):x=x0+.06+i*(x1-x0-.12)/7;c.box(x-.012,x+.012,.038,.05,.10,T-.045,w1)
        for x in(x0+.06,x1-.10):c.box(x,x+.04,.05,.60,0,T-.045,w1)
        PX=(-.28,1.55,3.72,5.44)
        for x in PX:c.box(x,x+.05,.02,.07,T,2.215,frame);c.turned([(.05,T),(.05,T+.012),(0,T+.013)],(x+.025,.045,0),steel,16)
        c.box(PX[0],PX[-1]+.05,.022,.068,2.185,2.22,frame)
        # the paper clock: a card somebody cut round, hands drawn on, hung from the rail with string
        def pc(d,k,im):
            c_=im.width/2;d.rectangle((0,0,9e3,9e3),fill=(236,228,206));I=(52,48,46);J=(150,48,34);rr=random.Random(3)
            for i in range(12):a=i*math.pi/6+rr.uniform(-.03,.03);d.text((c_+math.sin(a)*c_*.76,c_-math.cos(a)*c_*.76),str(i or 12),font=F('Barlow-SemiBold',k*.045),fill=I,anchor='mm')
            for a,l,w in((2*math.pi*(3+.02)/12,.42,17),(2*math.pi*1.5/60,.60,12)):
                X,Y=c_+math.sin(a)*c_*l,c_-math.cos(a)*c_*l;d.line((c_,c_,X,Y),fill=J,width=w)
                for e in(2.6,-2.6):d.line((X,Y,X+math.sin(a+e)*c_*.12,Y-math.cos(a+e)*c_*.12),fill=J,width=w)
            d.ellipse((c_-16,c_-16,c_+16,c_+16),fill=J)
        q_=.165;at=(1.30,.03,1.80);a=np.arange(33)/32*2*np.pi;rr=random.Random(9);W_=[1+rr.uniform(-.018,.018) for _ in range(32)];W_.append(W_[0]);c.M=Matrix.Translation(at)@Matrix.Rotation(.06,4,'Y')
        c.grid([[(0,0,0)]*33,[(math.cos(t)*q_*w,0,math.sin(t)*q_*w) for t,w in zip(a,W_)]],s.pt('paperclock',sign_tex('bk_paper',.33,.33,pc,1300)),uv=[[(.5,.5)]*33,[(.5+math.cos(t)*.5,.5+math.sin(t)*.5) for t in a]],smooth=False);c.pipe([(-.05,0,q_*.95),(0,0,.39),(.05,0,q_*.95)],.0035,edge,5);c.M=Matrix.Identity(4)
        # her side: a screen turned half away with its keyboard, stamps, the cash drawer; ours: a dish for coins, a pen on a chain, the notes
        c.M=Matrix.Translation((1.84,.42,T))@Matrix.Rotation(-2.45,4,'Z');c.box(-.19,.19,-.17,.17,0,.09,plast);c.box(-.17,.17,.172,.176,.02,.07,dark);c.box(-.06,.06,-.06,.06,.09,.13,plast);c.box(-.185,.185,.02,.19,.13,.46,plast);c.box(-.15,.15,.19,.196,.17,.42,s.lit('bulbscr',0x7fa58c,.32));c.poly([(-.185,.02,.13),(.185,.02,.13),(.185,.02,.46),(-.185,.02,.46),(-.12,-.18,.17),(.12,-.18,.17),(.12,-.18,.40),(-.12,-.18,.40)],[(4,5,6,7)[::-1],(0,1,5,4)[::-1],(1,2,6,5)[::-1],(2,3,7,6)[::-1],(3,0,4,7)[::-1]],plast);c.M=Matrix.Identity(4)
        def stamp(x,y,col):c.turned([(.030,T),(.030,T+.02),(.012,T+.03),(.010,T+.06),(.020,T+.085),(.018,T+.105),(0,T+.11)],(x,y,0),col,18)
        stamp(3.28,.34,M('stamp0',0x7a3b22,.35,dirt=.2,spec=.6));stamp(3.38,.38,dark);c.box(3.20,3.29,.16,.24,T,T+.018,dark);c.box(3.21,3.28,.17,.23,T+.018,T+.021,M('inkpad',0x3d4a78,.8))
        c.turned([(.0,T+.001),(.07,T+.002),(.11,T+.014),(.115,T+.012),(.10,T+.0)],(2.72,.09,0),M('dish',0x8f877a,.35,dirt=.1),32)
        for i,(x,y) in enumerate(((2.70,.09),(2.745,.075),(2.73,.12))):c.turned([(.017,T+.005+i*.002),(.017,T+.010+i*.002),(0,T+.0105+i*.002)],(x,y,0),M('coin%d'%(i%2),(0xe0b65a,0xd2d4cf)[i%2],.3,.6),18)
        def notes(x,y,a,n,col):
            c.M=Matrix.Translation((x,y,T))@Matrix.Rotation(a,4,'Z')
            n=max(3,n);c.box(-.078,.078,-.038,.038,0,n*.011,col[0]);[r.uniform(0,1) for _ in range(n)]
            c.box(-.017,.017,-.0385,.0385,-.001,n*.011+.0008,M('band',0xd9b45a,.7));c.M=Matrix.Identity(4)
        N0=(M('mk0',0xd3dcc4,.8,dirt=.15),M('mk1',0x98a48e,.8,dirt=.15));N1=(M('mk2',0xe6cfae,.8,dirt=.15),M('mk3',0xae9274,.8,dirt=.15))
        notes(2.42,.30,.3,5,N0);notes(2.50,.38,-.2,3,N1);notes(4.15,.34,.2,6,N1);notes(4.36,.30,-.25,4,N0);notes(4.27,.42,.05,3,N0)
        # the sign with who is serving, the pen, the counted-out forms, a small rack of folded brochures
        def who(d,k,im):d.rectangle((0,0,9e3,9e3),fill=(52,70,78));d.text((im.width/2,im.height/2),'VAIHTO  3',font=F('Barlow-SemiBold',k*.058),fill=(226,206,158),anchor='mm')
        c.poly([(3.02,-.02,T),(3.30,-.02,T),(3.30,.02,T+.085),(3.02,.02,T+.085)],[(0,1,2,3)],s.pt('bwho',sign_tex('bk_who',.28,.094,who,1200)),[(0,0),(1,0),(1,1),(0,1)]);c.poly([(3.02,.06,T),(3.30,.06,T),(3.30,.02,T+.085),(3.02,.02,T+.085)],[(0,1,2,3)],frame)
        c.box(1.78,1.99,-.03,.12,T,T+.006,paper);c.box(1.80,2.01,-.02,.13,T+.006,T+.010,white);c.pipe([(1.82,.0,T+.016),(1.95,.06,T+.018)],.005,M('pen',0x2f4a78,.4),6);c.turned([(.03,T),(.03,T+.02),(.012,T+.035),(0,T+.036)],(1.68,.05,0),dark,16);c.pipe([(1.68+.14*t,.05-.05*t+.012*math.sin(t*20),T+.012) for t in np.linspace(0,1,22)],.003,steel,5)
        for i in range(4):x=4.62+i*.115;c.poly([(x,.02,T+.01),(x+.10,.02,T+.01),(x+.10,.075,T+.21),(x,.075,T+.21)],[(0,1,2,3)],M('leaflet%d'%((i*5)%6),0x8c3b2e,.6,dirt=.1));c.box(x+.015,x+.085,.045,.05,T+.13,T+.165,paper)
        c.box(4.59,5.10,.0,.02,T,T+.07,frame);c.box(4.59,5.10,.0,.10,T,T+.012,frame);c.box(.35,.78,.16,.46,T,T+.10,plast);c.poly([(.37,.17,T+.10),(.76,.17,T+.10),(.76,.44,T+.19),(.37,.44,T+.19),(.37,.46,T+.10),(.76,.46,T+.10)],[(0,1,2,3),(3,2,5,4),(0,3,4),(1,5,2)],plast)
        c.obj(.003)
        # light: the tubes of the ceiling, warmer over the counter; the street's own
        for i in range(nx):
            for j in range(ny):
                if i%3==1 and j%3==2:light('AREA',(W0+i*q+.3,YF+j*q+.3,H-.05),(1.,.90,.72),9 if DAY else 11,.55,(W0+i*q+.3,YF+j*q+.3,0))
        for x in(.7,2.62,4.55):light('SPOT',(x,.35,2.75),(1.,.78,.48),30,.06,(x,.55,0),spot_size=2.2,spot_blend=.7)
        light('AREA',(2.1,1.5,2.95),(1.,.80,.50),16,1.5,(2.1,YB,1.4));light('AREA',(3.92,YB-.10,1.5),(1.,.76,.42),4,.6,(3.9,1.2,.6))
        for x0,x1 in WIN:light('AREA',((x0+x1)/2,YF-.6,1.75),(.80,.89,1.) if DAY else (.40,.52,.85),120 if DAY else 22,2.2,((x0+x1)/2,-1.,.3))
        w=bpy.data.worlds.new('w');bpy.context.scene.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.10,.105,.11,1) if DAY else (.05,.052,.07,1)
