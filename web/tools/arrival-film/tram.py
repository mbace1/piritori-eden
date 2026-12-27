# The 3. Front at x=0 looking along -x, 13.5 m long, 2.3 wide. Doors on the +y side.
FONTS=__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/../../../godot/ui/fonts/'
from kit import *
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from scipy import ndimage as N
L=13.5;W=2.3;Z0=.34;Z1=3.12;ND=1.05;PPM=170
def outline():
    """Around the body from the middle of the front: points and metres walked."""
    a=np.linspace(0,np.pi/2,40);n=2.75;hx=np.abs(np.cos(a))**(2/n);hy=np.abs(np.sin(a))**(2/n)
    front=np.stack([ND*(1-hx),W/2*hy],1);side=np.stack([np.linspace(ND,L-ND,90)[1:-1],np.full(88,W/2)],1);back=np.stack([L-front[::-1,0],front[::-1,1]],1)
    h=np.concatenate([front,side,back]);d=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(h,axis=0),axis=1))]);return h,d
H,Dm=outline();P=Dm[-1]
def inset(z):  # the sides lean in a little above the belt, and round over into the roof
    t=np.clip((z-1.35)/1.5,0,1);k=.055*t**1.6
    if z>2.72:q=min(1,(z-2.72)/(Z1-2.72));k+=.62*(1-math.sqrt(max(0,1-q*q)))
    if z<.62:k+=.035*((.62-z)/.28)**2
    return k
def paint(doors=False):
    # one picture of the whole half body: u in metres from the nose, z up. Both sides are the same but for the doors.
    w=int(P*PPM);h=int((Z1-Z0)*PPM);S=2;im=Image.new('RGB',(w*S,h*S),(203,176,112));al=Image.new('L',(w*S,h*S),255);hi=Image.new('L',(w*S,h*S),128);d,da,dh=ImageDraw.Draw(im),ImageDraw.Draw(al),ImageDraw.Draw(hi)
    X=lambda u:u*PPM*S;Y=lambda z:(Z1-z)*PPM*S
    def R(q,u0,u1,z0,z1,c,r=0,o=None,wd=0):q.rounded_rectangle((X(u0),Y(z1),X(u1),Y(z0)),X(r),fill=c,outline=o,width=int(wd))
    R(d,0,P,0,1.36,(26,74,50));R(d,0,P,Z0,.47,(18,22,22));
    for z,c,t in((1.36,(224,205,150),.030),(1.30,(150,132,80),.010),(.80,(203,176,112),.022),(2.70,(120,104,62),.016)):R(d,0,P,z,z+t,c);R(dh,0,P,z,z+t,185)
    R(d,0,P,2.76,Z1,(78,84,84))
    holes=[];NU=Dm[39]
    def win(u0,u1,z0,z1,r=.09,split=None):
        R(d,u0-.045,u1+.045,z0-.045,z1+.045,(24,24,23),r+.04);R(dh,u0-.045,u1+.045,z0-.045,z1+.045,60,r+.04);R(da,u0,u1,z0,z1,0,r)
        if split:R(da,u0,u1,split-.02,split+.02,255);R(d,u0,u1,split-.02,split+.02,(150,150,142))
    win(-.5,.93,1.52,2.56,.14);win(1.10,NU+.02,1.60,2.52,.08)   # windscreen (half), the corner light
    s0=NU+.12
    # doors: the first, and the middle; then windows between, in even bays
    cur=s0;k=0;bays=[]
    while cur+1.17<P-NU-.05:bays.append(cur);cur+=1.205
    way=(0,3,4,len(bays)-1) if doors else ()
    for i,u in enumerate(bays):
        if i not in way:win(u+.07,u+1.12,1.50,2.46,.09,2.14);continue
        # a folding door: two narrow leaves in rubber, glass almost to the floor, a step under it
        R(d,u+.02,u+1.185,Z0+.04,2.62,(16,17,17),.05);R(dh,u+.02,u+1.185,Z0+.04,2.62,70,.05)
        for k in(0,1):
            a=u+.055+k*.555;R(d,a,a+.525,.44,2.57,(28,78,53),.03);R(dh,a,a+.525,.44,2.57,150,.03);R(d,a,a+.525,1.36,1.39,(224,205,150))
            for z0,z1 in((.62,1.30),(1.46,2.46)):R(d,a+.055,a+.47,z0-.03,z1+.03,(20,21,20),.07);R(dh,a+.055,a+.47,z0-.03,z1+.03,60,.07);R(da,a+.085,a+.44,z0,z1,0,.05)
        R(d,u+.05,u+1.16,Z0+.045,Z0+.075,(196,170,60))
    for i in range(int(P/1.205)) if not doors else ():u=s0+i*1.205;R(d,u-.004,u+.004,Z0,1.36,(12,40,27));R(dh,u-.004,u+.004,Z0,1.36,40)
    win(P-.93,P+.5,1.52,2.52,.14)
    # rivets, hatches, the number on its side, the city's arms
    for i in range(int(P/.12)):
        for z in(.52,1.25):d.ellipse((X(i*.12)-2,Y(z)-2,X(i*.12)+2,Y(z)+2),fill=(14,48,32));dh.ellipse((X(i*.12)-3,Y(z)-3,X(i*.12)+3,Y(z)+3),fill=200)
    im=im.resize((w,h),Image.LANCZOS);al=al.resize((w,h),Image.LANCZOS);hi=hi.resize((w,h),Image.LANCZOS);a=np.asarray(im)/255.;g=np.random.default_rng(5);n1=N.gaussian_filter(g.standard_normal((h,w)),(70,3));n1/=n1.std();n2=N.gaussian_filter(g.standard_normal((h,w)),30);n2/=n2.std();z=np.linspace(Z1,Z0,h)[:,None]
    dirt=np.clip(.10+.07*n1+.05*n2+.55*np.clip((.95-z)/.6,0,1)**1.5,0,.85)[...,None];a=a*(1-dirt)+np.array([.045,.038,.030])*dirt
    Image.fromarray((np.dstack([np.clip(a,0,1),np.asarray(al)/255.])*255).astype('uint8')).save(TEX+('tram_d.png' if doors else 'tram_c.png'));hi.filter(ImageFilter.GaussianBlur(1.1)).save(TEX+('tram_dh.png' if doors else 'tram_h.png'))
    f=Image.fromarray((np.clip(.10+.5*dirt[...,0]+.02*n2,0,1)*255).astype('uint8'));doors or f.save(TEX+'tram_r.png');return bays
def shell(name,mats,off=0.):
    zs=np.concatenate([np.linspace(Z0,2.72,26),2.72+(Z1-2.72)*np.sin(np.linspace(0,np.pi/2,14))[1:]]);o=bpy.data.objects.new(name,None);out=[]
    for sd in(1,-1):
        G=[];U=[]
        for z in zs:
            k=inset(z)+off;c=np.array([L/2,0]);n=np.gradient(H,axis=0);n=np.stack([-n[:,1],n[:,0]],1);n/=np.maximum(1e-9,np.linalg.norm(n,axis=1))[:,None];n[0]=[1,0];n[-1]=[-1,0];s=np.sign((c-H)@np.eye(2)*n).sum(1);n=np.where((((c-H)*n).sum(1)<0)[:,None],-n,n)
            q=H+n*k;q[:,1]=np.maximum(q[:,1],0);q[0,1]=q[-1,1]=0;G.append(np.stack([q[:,0],q[:,1]*sd,np.full(len(q),z)],-1));U.append(np.stack([Dm/P,np.full(len(q),(z-Z0)/(Z1-Z0))],-1))
        b=Build(name);b.grid(np.array(G)[:,::sd*-1],mats[0 if sd>0 else 1],uv=np.array(U)[:,::sd*-1]);out.append(b.obj())
    return out
def plain_tex(n,r):
    im=Image.new('RGB',(250,200),(26,74,50));ImageDraw.Draw(im).text((125,96),'14',font=ImageFont.truetype(FONTS+'Barlow-SemiBold.ttf',170),fill=(222,200,132),anchor='mm');im.save(TEX+n+'.png');m=Mat(n);return m.end(m.bsdf(Base_Color=m.tex(n+'.png',m.n('ShaderNodeTexCoord').outputs['UV'],ext='EXTEND').outputs[0],Roughness=r,Coat_Weight=.6))
class Tram:
    def __init__(s,riders=True):
        paint();paint(True);s.root=bpy.data.objects.new('tram',None);bpy.context.scene.collection.objects.link(s.root);before=set(bpy.data.objects)
        skins=[];linings=[]
        for sf,cn,hn in(('d','tram_d.png','tram_dh.png'),('','tram_c.png','tram_h.png')):
         m=Mat('tramskin'+sf);uv=m.n('ShaderNodeTexCoord').outputs['UV'];c=m.tex(cn,uv,ext='EXTEND');h=m.tex(hn,uv,True,'EXTEND');r=m.tex('tram_r.png',uv,True,'EXTEND')
         b=m.bsdf(Base_Color=c.outputs[0],Roughness=m.math('MULTIPLY',r.outputs[0],.9),Normal=m.bump(h.outputs[0],.012),Coat_Weight=.9,Coat_Roughness=.05,Coat_IOR=1.45)
         pane=m.n('ShaderNodeMixShader',_0=m.schlick(.035),_1=m.n('ShaderNodeBsdfTransparent',Color=(.88,.92,.90)).outputs[0],_2=m.n('ShaderNodeBsdfGlossy',Color=(1,1,1),Roughness=.012).outputs[0])
         skins.append(m.end(m.n('ShaderNodeMixShader',_0=c.outputs[1],_1=pane.outputs[0],_2=b.outputs[0])))
         i=Mat('lining'+sf);u2=i.n('ShaderNodeTexCoord').outputs['UV'];cc=i.tex(cn,u2,ext='EXTEND');linings.append(i.end(i.n('ShaderNodeMixShader',_0=cc.outputs[1],_1=i.n('ShaderNodeBsdfTransparent').outputs[0],_2=i.bsdf(Base_Color=lin(0xc9bb94),Roughness=.45).outputs[0])))
        shell('skin',skins);shell('lining',linings,.05)
        dark=plain('under',(.010,.011,.012),.45,.3);steel=plain('steel',0x6c7274,.28,.9,dirt=.5);chrome=plain('chrome',(.75,.75,.72),.10,1.);rub=plain('rubber',(.012,.012,.013),.5);green=plain('tg',0x1a4a32,.2,coat=.8,dirt=.5);red=plain('seat',0x4c1712,.42);wood=plain('floorw',0x3a2b20,.4);cream=plain('tcream',0xcbb070,.22,coat=.8,dirt=.4);roofm=plain('troof',0x3c4242,.34,.3,dirt=.6)
        b=Build('body');b.box(.9,L-.9,-1.02,1.02,Z0+.01,Z0+.05,wood);b.box(.7,L-.7,-.95,.95,.20,.36,dark)
        for x in(2.6,4.3,9.2,10.9):       # wheels in their bogies
            for y in(-.57,.57):b.turned([(0,-.05),(.33,-.05),(.33,.03),(.36,.05),(.36,.07),(0,.07)],(x,y,.335),steel,28,'y')
            b.box(x-.12,x+.12,-.9,.9,.27,.40,dark)
        for x in(3.45,10.05):b.box(x-1.35,x+1.35,-.80,-.70,.26,.46,dark);b.box(x-1.35,x+1.35,.70,.80,.26,.46,dark)
        # what keeps a tram on the ground to the eye: an apron under the nose, nearly down to the rails, and skirts along the sides
        ap=[(p[0]+.07,p[1]*.94) for p in H[:36]];ar=[(x,-y) for x,y in ap[::-1]]+ap[1:];b.grid([[(x+o,y,z) for x,y in ar] for z,o in((.36,.0),(.20,.02),(.115,.06),(.11,.10))],dark)
        for sd in(-1,1):
            for x0,x1 in((1.10,1.95),(4.95,8.55),(11.55,L-1.1)):b.box(x0,x1,sd*1.04-.012,sd*1.04+.012,.15,.36,dark)
        # the bumper follows the nose
        q=[(p[0]-.05,p[1]*.985) for p in H[:36]];ring=[(x,-y) for x,y in q[::-1]]+q[1:]
        G=[]
        for z,o in((.46,.0),(.475,.05),(.56,.06),(.575,.0)):G.append([(x-o*(1-min(1,abs(y)/1.15)**4)-.005,y*(1+o*.35),z) for x,y in ring])
        b.grid(G,rub);b.box(-.32,.35,-.055,.055,.36,.46,dark);b.turned([(0,0),(.09,0),(.09,.05),(0,.05)],(-.34,0,.41),dark,16,'x')
        # lamps
        def nose(y,z):
            y=abs(y);x=np.interp(y,H[:40,1],H[:40,0]);return x+inset(z)
        s.lamps=[]
        for y in(-.62,.62):
            x=nose(y,.98);b.turned([(.155,-.03),(.155,.05),(.135,.075),(.12,.06),(.115,.02)][::-1],(x-.055,y,.98),chrome,32,'x')
            b.turned([(0,.012),(.115,.03)],(x-.060,y,.98),glow('head',(1.,.93,.78),55),28,'x');s.lamps.append((x-.10,y,.98))
            x2=nose(y*1.32,.98);b.turned([(0,-.03),(.045,-.02),(.05,.02)],(x2-.02,y*1.32,.98),glow('turn',(1,.35,.04),1.2),16,'x')
        x=nose(0,1.12);b.quad((x-.012,.10,1.05),(x-.012,-.10,1.05),(x-.012,-.10,1.21),(x-.012,.10,1.21),plain_tex('no14',.3))
        # the blind over the windscreen
        x=nose(0,2.72)+.02;b.box(x-.16,x+.5,-.60,.60,2.64,2.98,green);b.quad((x-.163,.56,2.67),(x-.163,-.56,2.67),(x-.163,-.56,2.95),(x-.163,.56,2.95),glow('blind',(1,.80,.42),4.6,'blind.png'))
        b.box(nose(0,2)-.012,nose(0,2)+.05,-.022,.022,1.52,2.56,rub)
        for y,a in((-.42,.5),(.46,.42)):           # wipers
            x=nose(y,1.6);tip=(nose(y+a*.62,2.2)-.028,y+a*.62,2.22);el=(nose(y+a*.28,1.8)-.05,y+a*.28,1.80);b.turned([(0,-.05),(.022,-.05),(.022,.02),(0,.02)],(x-.02,y,1.485),rub,12,'x');b.pipe([(x-.05,y,1.485),el,tip],[.0085,.007,.005],steel,6);l0,l1=np.array([y+a*.36,1.72]),np.array([y+a*.78,2.38]);b.pipe([(nose(q[0],q[1])-.016,*q) for q in(l0+(l1-l0)*t for t in np.linspace(0,1,7))],.0062,rub,6)
        for y in(-1,1):                              # mirrors
            b.pipe([(.62,y*1.0,2.47),(.42,y*1.17,2.445),(.32,y*1.27,2.38),(.31,y*1.27,2.30)],.015,rub,8);b.pipe([(.62,y*1.0,2.05),(.42,y*1.16,2.03),(.32,y*1.24,2.03)],.015,rub,8);b.box(.28,.34,y*1.27-.075,y*1.27+.075,1.98,2.36,rub);b.quad((.345,y*1.27-.06,2.0),(.345,y*1.27+.06,2.0),(.345,y*1.27+.06,2.34),(.345,y*1.27-.06,2.34),plain('mirror',(.10,.11,.12),.04,1.))
        # the roof: boards, boxes, the pantograph
        b.grid([[(x,y*(W/2-.60),Z1-.004+.05*(1-y*y)) for y in np.linspace(-1,1,9)] for x in np.linspace(.62,L-.62,8)],roofm)
        for x0,x1 in((2.,3.4),(8.6,11.4)):b.box(x0,x1,-.42,.42,3.14,3.36,roofm)
        for y in(-.5,.5):
            b.pipe([(6.9,y*.9,3.2),(5.7,y,4.25),(6.5,y,5.40)],.018,steel,8);b.pipe([(5.2,y*.9,3.2),(6.4,y,4.25),(5.95,y,5.40)],.018,steel,8)
        b.pipe([(6.2,yy,5.40+.10*(1-abs(yy)**4*1.4)) for yy in np.linspace(-.95,.95,15)],.02,steel,8);b.box(5.1,7.1,-.55,.55,3.14,3.22,dark)
        # inside: seats, poles, the light
        for sd in(-1,1):
            for i in range(9):
                x=2.7+i*1.02
                if sd>0 and i in(3,4):continue
                b.box(x,x+.42,sd*.98-(.42 if sd>0 else -.0),sd*.98+(0 if sd>0 else .42),.72,.80,red);b.box(x+.40,x+.46,sd*.98-(.42 if sd>0 else 0),sd*.98+(0 if sd>0 else .42),.76,1.32,red);b.pipe([(x+.43,sd*.98-(.44 if sd>0 else -.44),1.02),(x+.43,sd*.98-(.44 if sd>0 else -.44),1.38),(x+.43,sd*.98,1.38)],.016,chrome,8)
        for x in(2.2,5.6,6.9,9.6):
            for y in(-.36,.36):b.pipe([(x,y,.36),(x,y,2.8)],.017,chrome,10)
        for y in(-.45,.45):b.pipe([(1.9,y,2.20),(L-1.6,y,2.20)],.015,chrome,8);b.quad((1.8,y-.09,2.80),(L-1.6,y-.09,2.80),(L-1.6,y+.09,2.80),(1.8,y+.09,2.80),s.tube())
        cw=plain('cabw',0x8f8566,.45);cg=glass('cabg',(.80,.78,.70),.75);b.box(1.62,1.66,-1.02,.52,.36,1.42,cw);b.box(1.62,1.66,-1.02,.52,2.66,2.78,cw)
        for y0,y1 in((-1.02,-.94),(-.24,-.17),(.45,.52)):b.box(1.61,1.67,y0,y1,1.42,2.66,cw)
        b.quad((1.64,-.94,1.42),(1.64,.45,1.42),(1.64,.45,2.66),(1.64,-.94,2.66),cg);b.box(1.600,1.612,-.86,-.52,1.02,1.34,plain('note',0xb9b09a,.6));b.box(1.05,1.30,-.50,-.06,.36,.86,dark);b.box(1.28,1.36,-.50,-.06,.80,1.52,dark);b.box(.75,1.0,-.85,.85,.36,1.42,dark)     # the driver's desk and the wall behind
        b.obj(.004)
        # what stands on the wheels moves with it
        for z,p in((2.62,150),):light('AREA',(4.4,0,z),(1,.80,.50),p,1.2,to=(4.4,0,0));light('AREA',(9.4,0,z),(1,.80,.50),p,1.2,to=(9.4,0,0))
        light('POINT',(.75,.55,2.45),(1,.78,.46),4,.35)
        for x,y,z in s.lamps:light('SPOT',(x-.12,y,z),(1,.93,.78),620,.09,to=(x-9,y*1.2,.0),spot_size=.95,spot_blend=.9)
        s.parts=set(bpy.data.objects)-before
        for o in s.parts:o.parent=s.root
    def tube(s):
        if hasattr(s,'_tube'):return s._tube
        m=s._tube=glow('ttube',(1,.86,.60),13.);s.ceil=[n for n in m.node_tree.nodes if n.type=='EMISSION'][0];return m
    def at(s,x):s.root.location=(x,0,0)
