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
class Ramen(Piri):
    def pt(s,name,path,p=0.,rough=.7):return s.picm(name,path,p,rough)
    def bowls(s,b,x,y,z,r,cols,seg=28):
        for i,c in enumerate(cols):
            m=s.m('bowl%d'%c,c,.4,dirt=.12);h=r*.62;q=z+i*r*.24;b.turned([(r*.42,q),(r*.44,q+.02),(r*.80,q+h*.45),(r,q+h),(r*.95,q+h-.004),(r*.72,q+h*.42),(0,q+.04)],(x,y,0),m,seg)
    def build(s,**k):
        M=s.m;w0,w1,w2=[M('wood%d'%i,c,.62,dirt=.55,scale=.5) for i,c in enumerate(WD)];dark=M('dwood',0x33281f,.7,dirt=.5,scale=.4);red=M('ctop',0x92331f if __import__('os').environ.get('DIM') else 0xa03a28,.46 if __import__('os').environ.get('DIM') else .30,dirt=.35,scale=.5,spec=.25 if __import__('os').environ.get('DIM') else .6);wallg=M('wallg',0x4b4a34,.85,dirt=.45,scale=.3);wallb=M('wallb',0x35414c,.85,dirt=.45,scale=.3);steel=M('steelk',0x8b908c,.30,.55,dirt=.4,scale=.6);black=M('blackk',0x23231f,.45,dirt=.3);plast=M('till',0xc3b79a,.5,dirt=.3,scale=.6);r=random.Random(4)
        W0,W1,YB,YF,H=-.6,6.3,2.25,-3.4,2.75
        b=Build('room')
        # floor boards, ceiling, the back wall: green behind the shelves, tiles behind the stove
        for i in range(int((W1-W0)/.34)+1):
            x=W0+i*.34;b.box(x+.004,x+.336,YF-.1,YB,-.04,0,[w1,w2,w0][r.randrange(3)])
        b.box(W0,W1,YF,YB,-.08,-.03,dark);b.quad((W0,YF,H),(W0,YB,H),(W1,YB,H),(W1,YF,H),M('ceil',0x4a4436,.9,dirt=.4))
        for y in(-2.6,-1.5,-.35,.85):b.box(W0,W1,y,y+.12,H-.16,H,dark)
        s.wall(b,1,1,(),lambda x,z:wallg) if 0 else None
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
            for q in range(260):x,y=r.random()*im.width,r.random()*im.height;d.ellipse((x,y,x+r.random()*9,y+r.random()*5),fill=(188,164,120))
            f=F('Barlow-SemiBold',k*.245);d.text((im.width/2,im.height*.38),'TOKON RAMEN',font=f,fill=(58,46,38),anchor='mm');d.text((im.width/2,im.height*.82),'VAASANKATU  ·  2003',font=F('Barlow-SemiBold',k*.075),fill=(150,52,36),anchor='mm')
        b.box(.75,3.80,YB-.09,YB-.02,2.40,2.46,w1);p=sign_tex('ram_sign',2.0,.38,sg,400);b.quad((1.72,YB-.115,2.24),(3.72,YB-.115,2.24),(3.72,YB-.115,2.62),(1.72,YB-.115,2.62),s.pt('sign',p));b.box(1.72,3.72,YB-.11,YB-.09,2.24,2.62,w2)
        b.box(.85,3.65,YB-.20,YB-.16,2.12,2.16,w0)
        def nr(d,k,im):
            d.rectangle((0,0,9e3,9e3),fill=(128,40,38));
            for q in range(6):d.line((q*k*.09,0,q*k*.09+9,im.height),fill=(112,34,34),width=5)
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
        # a small table by the window with two chairs
        for tx in(1.1,4.9):
            b.box(tx-.35,tx+.35,YF+.25,YF+.95,.70,.74,w0);b.box(tx-.03,tx+.03,YF+.57,YF+.63,0,.70,dark);b.turned([(.035,.74),(.036,.86),(.02,.92),(0,.92)],(tx+.1,YF+.5,0),M('soy',0x2c1a14,.2),14);s.bowls(b,tx-.12,YF+.6,.74,.085,(CR,))
        b.obj()
        # what stands between us and him: the counter with its things, the stools
        c=Build('counter');T=1.03;x0,x1=-.05,4.75
        c.box(x0,x1,-.02,.60,T-.07,T,red);c.box(x0+.0,x1,-.025,-.018,T-.055,T-.045,M('cedge',0x7a2c1f,.4));c.box(x0+.08,x1-.05,.10,.16,0,T-.07,dark)
        for i in range(5):
            z=.02+i*.19;x=x0+.08
            while x<x1-.1:l=r.uniform(.5,1.1);e=min(x+l,x1-.05);c.box(x+.004,e-.004,.07,.10,z,z+.182,[w0,w1,w2][r.randrange(3)]);x=e
        for x in(x0+.04,x1-.16):c.box(x,x+.13,.04,.18,0,T-.07,w1)
        # on it: chopsticks, soy, spices, the till, the radio
        def sticks(x,y):
            for a,q,e,f in((-.055,.055,-.055,-.045),(-.055,.055,.045,.055),(-.055,-.045,-.055,.055),(.045,.055,-.055,.055)):c.box(x+a,x+q,y+e,y+f,T,T+.15,w0)
            for i in range(14):a,q=r.uniform(-.036,.036),r.uniform(-.036,.036);c.pipe([(x+a,y+q,T+.01),(x+a*1.7,y+q*1.4,T+.25+r.uniform(-.012,.012))],.0042,M('stick',0xc9a873,.6,dirt=.1),5)
        def soy(x,y):c.turned([(.036,T),(.038,T+.01),(.038,T+.12),(.016,T+.17),(.016,T+.19)],(x,y,0),M('soy',0x2c1a14,.2,dirt=.1),18);c.turned([(.021,T+.185),(.021,T+.225),(0,T+.225)],(x,y,0),M('redcap',0xa8331f,.4,dirt=.1),14)
        def jar(x,y,col,lid):c.turned([(.034,T),(.036,T+.005),(.036,T+.075),(.03,T+.08)],(x,y,0),M('jar%d'%col,col,.35,dirt=.15),16);c.turned([(.037,T+.08),(.037,T+.108),(0,T+.11)],(x,y,0),M('lid%d'%lid,lid,.4,dirt=.1),16)
        sticks(1.62,.40);soy(1.80,.42);jar(1.95,.40,0xb99a62,0xb0402a);jar(2.06,.44,0xc9b68c,0x55524a);sticks(3.62,.44);soy(3.45,.46);sticks(.35,.4);soy(.5,.42);jar(.62,.42,0xb99a62,0xb0402a)
        # a bowl for whoever sits down: broth, noodles, half an egg, two sticks laid across
        bx,by=2.36,.21;s.bowls(c,bx,by,T,.112,(0xd8cba6,),40);zz=T+.055;c.turned([(.094,zz),(0,zz+.001)],(bx,by,0),M('broth',0xc07a34,.18,dirt=.05,spec=.7),40)
        for i in range(26):
            a0=r.uniform(0,6.28);t=np.linspace(0,1,9);R0=r.uniform(.02,.062);c.pipe([(bx-.02+math.cos(a0+q*2.6)*R0*(1-.25*q),by+.01+math.sin(a0+q*2.6)*R0*(1-.25*q),zz+.004+.007*math.sin(q*3.1)) for q in t],.0036,M('nood',0xecd28c,.5,dirt=.05),5)
        c.turned([(.030,zz+.002),(.029,zz+.014),(.0,zz+.017)],(bx+.045,by-.03,0),M('eggw',0xf1e8d6,.4,dirt=.05),20);c.turned([(.017,zz+.0165),(.0,zz+.021)],(bx+.045,by-.03,0),M('yolk',0xe28a2a,.35,dirt=.05),16)
        for i in range(9):a0,q0=r.uniform(0,6.28),r.uniform(.03,.07);c.turned([(.007,zz+.010),(.0045,zz+.013),(0,zz+.012)],(bx-.03+math.cos(a0)*q0*.6,by+.02+math.sin(a0)*q0*.6,0),M('spring',0x5f8a3c,.5,dirt=.05),10)
        for q in(-.008,.010):c.pipe([(bx-.15,by-.055+q,T+.082),(bx+.13,by-.02+q*2.2,T+.082)],.0036,M('stickr',0x7a2c1f,.45,dirt=.1),6)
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
            d.rectangle((0,0,9e3,9e3),fill=(226,86,40))
            for q in range(0,im.height,int(im.height/13)):d.rectangle((0,q,im.width,q+5),fill=(170,52,26))
            for f in(.25,.75):kata(d,im.width*f-k*.13,im.height*.10,k*.115*2,int(k*.030),(46,26,22))
        p=sign_tex('ram_lan',1.6,.86,lan,360);n=33;P=[];U=[]
        for i in range(n):
            a=i/(n-1)*2*math.pi;P.append([(math.cos(a)*q,math.sin(a)*q,z) for q,z in [(.10+.115*math.sin(math.pi*(.12+.76*t))**.6,t*.62) for t in np.linspace(0,1,14)]]);U.append([(i/(n-1),t) for t in np.linspace(0,1,14)])
        for lx,ly in((1.80,.78),(5.05,.55),(4.35,-2.7)):
            l=Build('lamp');l.M=Matrix.Translation((lx,ly,1.92))@Matrix.Rotation(math.radians(-6),4,'Z');l.grid(P,s.pt('globel',p,.34),uv=U);l.turned([(0,-.05),(.09,-.05),(.09,.0),(.115,.02)],(0,0,0),black,20);l.turned([(.115,.60),(.09,.62),(.09,.67),(0,.67)],(0,0,0),black,20);l.pipe([(0,0,.67),(0,0,.83)],.006,black);l.obj();light('POINT',(lx,ly-.35,2.2),(1.,.45,.20),7,.12)
        for x in(.55,3.52,5.6):
            l=Build('lamp');l.turned([(.0,2.32),(.03,2.32),(.05,2.28),(.17,2.17),(.175,2.16),(.15,2.17)],(x,.22,0),M('shade',0x2f4a40,.4,dirt=.2),28);l.turned([(0,2.155),(.04,2.16),(.05,2.19),(.04,2.22)],(x,.22,0),s.lit('bulb',0xffd9a0,3.2),16);l.pipe([(x,.22,2.32),(x,.22,2.75)],.006,black);l.obj()
            light('SPOT',(x,.22,2.13),(1.,.74,.44),58,.05,(x,.25,0),spot_size=2.3,spot_blend=.6)
        l=Build('lamp');l.box(1.0,3.5,YB-.10,YB-.06,1.80,1.83,s.lit('tubes',0xfff0d0,1.6));l.box(3.7,4.6,YB-.24,YB-.21,1.49,1.51,s.lit('tubes',0xfff0d0,1.6));l.obj()
        light('AREA',(2.25,YB-.22,1.79),(1.,.84,.62),16,1.6,(2.25,YB-.10,.9));light('AREA',(4.12,YB-.55,2.55),(1.,.80,.58),7,.7,(4.1,YB,1.5));light('AREA',(.1,YB-.6,2.55),(1.,.80,.58),7,.7,(.1,YB,1.5));light('AREA',(2.6,-1.3,2.68),(1.,.72,.46),34,2.6,(2.6,-1.0,0));light('AREA',(2.6,.9,2.66),(1.,.76,.50),24,2.4,(2.6,1.4,0));light('AREA',(2.6,-2.3,2.55),(1.,.74,.48),30,2.6,(2.6,YF,1.));light('AREA',(3.,YF-.5,1.9),(.45,.62,1.),18,2.4,(3.,0,.8))
        w=bpy.data.worlds.new('w');bpy.context.scene.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.05,.055,.075,1)
P0=None
