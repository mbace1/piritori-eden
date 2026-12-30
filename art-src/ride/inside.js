// Inside car 3: a seat by the window, the same city going past in the wet.
import * as T from 'three';
import {loadBodies,makeBody} from '../../web/fight-module/body.js?v=4';
import {personLight} from '../../web/fight-module/person-look.js?v=3';
import {mix} from '../../web/fight-module/body-poses.js?v=2';
export {mix};
const GLASS=`uniform sampler2D outside;uniform vec2 res;uniform float time;uniform float wet;varying vec3 vL;varying vec4 vC;
vec3 N13(float p){vec3 p3=fract(vec3(p)*vec3(.1031,.11369,.13787));p3+=dot(p3,p3.yzx+19.19);return fract(vec3((p3.x+p3.y)*p3.z,(p3.x+p3.z)*p3.y,(p3.y+p3.z)*p3.x));}
float N(float t){return fract(sin(t*12345.564)*7658.76);}float Saw(float b,float t){return smoothstep(0.,b,t)*smoothstep(1.,b,t);}
vec2 Drop(vec2 uv,float t){vec2 UV=uv;uv.y+=t*.75;vec2 a=vec2(6.,1.);vec2 grid=a*2.;vec2 id=floor(uv*grid);float cs=N(id.x);uv.y+=cs;id=floor(uv*grid);vec3 n=N13(id.x*35.2+id.y*2376.1);vec2 st=fract(uv*grid)-vec2(.5,0.);float x=n.x-.5;float y=UV.y*20.;float w=sin(y+sin(y));x+=w*(.5-abs(x))*(n.z-.5);x*=.7;float ti=fract(t+n.z);y=(Saw(.85,ti)-.5)*.9+.5;vec2 p=vec2(x,y);float d=length((st-p)*a.yx);float m=smoothstep(.4,.0,d);float r=sqrt(smoothstep(1.,y,st.y));float cd=abs(st.x-x);float tr=smoothstep(.23*r,.15*r*r,cd);float tf=smoothstep(-.02,.02,st.y-y);tr*=tf*r*r;y=UV.y;float t2=smoothstep(.2*r,.0,cd);float dr=max(0.,(sin(y*(1.-y)*120.)-st.y))*t2*tf*n.z;y=fract(y*10.)+(st.y-.5);float dd=length(st-vec2(x,y));dr=smoothstep(.3,0.,dd);float mm=m+dr*r*tf;return vec2(mm,tr);}
float Still(vec2 uv,float t){uv*=40.;vec2 id=floor(uv);uv=fract(uv)-.5;vec3 n=N13(id.x*107.45+id.y*3543.654);vec2 p=(n.xy-.5)*.7;float d=length(uv-p);float f=Saw(.025,fract(t+n.z));return smoothstep(.3,0.,d)*fract(n.z*10.)*f;}
vec2 Drops(vec2 uv,float t){float s=Still(uv,t);vec2 a=Drop(uv,t),b=Drop(uv*1.85+3.1,t);float c=smoothstep(.3,1.,s+a.x+b.x);return vec2(c,max(a.y,b.y));}
float lum(vec2 q){return dot(sqrt(min(textureLod(outside,q,1.2).rgb,vec3(1.5))),vec3(.3,.5,.2));}
// drops as a pen would put them there: a pale shape, a dark lower edge, one spot of light. Nothing bends.
vec3 drop(vec2 uv,float t){float ink=0.,pale=0.,spot=0.;for(int k=0;k<2;k++){float sc=k==0?3.4:7.;vec2 g=uv*sc+float(k)*5.3;float col=floor(g.x);vec3 a=N13(col*13.7+float(k)*31.);float run=k==0?fract(t*.16+a.z)*1.:0.;g.y+=a.y*3.+(k==0?t*.42*(.4+a.z):0.);vec2 id=floor(g);vec3 n=N13(id.x*35.2+id.y*237.1+float(k)*77.);if(n.z>(k==0?.60:.55))continue;vec2 st=fract(g)-.5-(n.xy-.5)*.5;float r=(k==0?.085:.10)*(.7+.6*n.y);vec2 q=st;q.y*=q.y>0.?.62:1.;float d=length(q)-r,w=fwidth(d)+.0001;
  pale=max(pale,1.-smoothstep(-w,w,d));ink=max(ink,(1.-smoothstep(-w,w,abs(d+.004)-.012*(1.2-q.y/r)))*step(q.y,r*.35));spot=max(spot,1.-smoothstep(-w,w,length(st-vec2(-.30,.35)*r)-r*.20));
  if(k==0){float tail=(1.-smoothstep(-w,w,abs(st.x+.012*sin(st.y*18.+n.x*6.))-r*.34))*step(0.,st.y)*smoothstep(.62,.05,st.y);pale=max(pale,tail*.5);}}return vec3(pale,ink,spot);}
void main(){vec2 s=vC.xy/vC.w*.5+.5;vec3 k=drop(vL.xy*vec2(1.,1.),time)*wet;vec2 e=1.6/vec2(960.,576.);vec3 col=min(textureLod(outside,clamp(s,.002,.998),.45).rgb,vec3(5.));
 float L=lum(s-vec2(e.x,0.)),R=lum(s+vec2(e.x,0.)),U=lum(s+vec2(0.,e.y)),D=lum(s-vec2(0.,e.y));float edge=length(vec2(R-L,U-D));col*=1.-.62*smoothstep(.05,.16,edge)*wet;
 vec3 up=min(textureLod(outside,vec2(s.x,.86),5.).rgb,vec3(1.5));col=mix(col,col*1.25+up*.16+vec3(.010,.012,.015),k.x*.75);col*=1.-.72*k.y;col+=(up*.8+vec3(.10,.11,.12))*k.z*.9;col=col*.94+vec3(.010,.011,.013);gl_FragColor=vec4(col,1.);}`;
export async function buildInside(renderer,{who='hired',others=[],metro=false}={}){
  const bodies=await loadBodies([who,...others]),scene=new T.Scene();scene.background=new T.Color(0x020306);
  const m=(color,roughness=.7,metalness=0,o={})=>new T.MeshStandardMaterial({color,roughness,metalness,...o});
  const mats={cream:m(0x8d8058,.6),green:m(0x1d3f30,.55),dark:m(0x15181a,.8),floor:m(0x23262a,.55,.1),seat:m(0x5a2a22,.6),seam:m(0x47201b,.7),pole:m(0xd9a21f,.35,.1),steel:m(0x9aa0a4,.3,.7),wood:m(0x6b4a2c,.55),ceil:m(0x8f8a78,.8)};
  if(metro)Object.assign(mats,{seam:m(0x7e4222,.6),cream:m(0xb9b6aa,.5),green:m(0x9c988c,.55),seat:m(0x9c5226,.55),wood:m(0x4a4c4e,.5),pole:m(0xa8acb0,.25,.7),floor:m(0x2c2a28,.6)});
  const F=.9,add=(g,mat,x,y,z,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(g,mat);o.position.set(x,F+y,z);o.rotation.set(rx,ry,rz);o.castShadow=o.receiveShadow=true;scene.add(o);return o;},box=(w,h,d,mat,x,y,z,r=0)=>add(new T.BoxGeometry(w,h,d),mat,x,y,z,0,0,r),tube=(a,b,rad,mat)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),o=new T.Mesh(new T.CylinderGeometry(rad,rad,A.distanceTo(B),12),mat);o.position.copy(A).add(B).multiplyScalar(.5);o.position.y+=F;o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.clone().sub(A).normalize());o.castShadow=true;scene.add(o);return o;};
  const L=12,Z=-1.2,W=1.72;                       // the window side
  box(L,.05,2.4,mats.floor,0,-.025,0);box(L,.72,.06,mats.green,0,.36,Z);box(L,.035,.10,mats.wood,0,.735,Z+.03);box(L,.55,.06,mats.cream,0,1.98,Z);box(L,.06,2.4,mats.ceil,0,2.28,0);box(L,.34,.05,mats.cream,0,2.12,Z+.14,0);
  for(let i=-3;i<=3;i++){box(.13,1.06,.09,mats.cream,i*W,1.24,Z+.005);box(W-.13,.05,.05,mats.steel,i*W+W/2,1.42,Z+.02);}
  const glass=new T.Mesh(new T.PlaneGeometry(L,1.0),new T.ShaderMaterial({uniforms:{outside:{value:null},res:{value:new T.Vector2()},time:{value:0},wet:{value:1}},vertexShader:`varying vec3 vL;varying vec4 vC;void main(){vL=position;vC=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=vC;}`,fragmentShader:GLASS}));glass.position.set(0,F+1.24,Z-.01);scene.add(glass);
  // the far end of the car: a wall, a door with a window in it, a lamp-lit corridor of green and cream
  {const X=5.1;box(.06,.95,2.4,mats.green,X,.47,0);box(.06,1.4,2.4,mats.cream,X,1.62,0);box(.05,1.95,.78,mats.wood,X-.04,.98,-.05);box(.03,.80,.52,mats.dark,X-.075,1.42,-.05);box(.02,.70,.43,m(0x26364a,.3,0,{emissive:0x31465e,emissiveIntensity:.8}),X-.095,1.42,-.05);box(.04,.03,.16,mats.pole,X-.10,.98,.24);
   box(.03,.46,.40,mats.steel,X-.05,1.52,-.82);{const cv=document.createElement('canvas');cv.width=256;cv.height=300;const x=cv.getContext('2d');x.fillStyle='#d9cfae';x.fillRect(0,0,256,300);x.lineWidth=9;x.lineCap=x.lineJoin='round';for(const [c,p] of [['#2f6f4a',[30,250,80,190,80,90,150,40]],['#b5402c',[20,120,110,130,170,190,236,200]],['#2c4f7c',[60,280,130,220,150,130,230,70]]]){x.strokeStyle=c;x.beginPath();x.moveTo(p[0],p[1]);for(let i=2;i<8;i+=2)x.lineTo(p[i],p[i+1]);x.stroke();}x.fillStyle='#f4eeda';x.strokeStyle='#1a1614';x.lineWidth=4;for(const [a,b] of [[80,90],[80,190],[110,130],[170,190],[150,130],[130,220]]){x.beginPath();x.arc(a,b,9,0,7);x.fill();x.stroke();}x.fillStyle='#3a322a';x.fillRect(20,14,120,12);const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;box(.02,.40,.34,new T.MeshStandardMaterial({map:t,roughness:.8}),X-.07,1.52,-.82);}
   // scuffed kick plates and a strip of ribbed floor
   box(.02,.22,.74,mats.steel,X-.07,.14,-.05);for(let i=-9;i<=9;i++)box(.012,.004,1.1,mats.dark,i*.5,.004,.45);box(.03,.26,.62,mats.dark,X-.05,2.10,-.05);box(.012,.14,.46,m(0x2a1a08,.6,0,{emissive:0xe08a2a,emissiveIntensity:.9}),X-.075,2.10,-.05);
   box(L,2.3,.05,mats.cream,0,1.15,1.2);}
  // rows of seats, two and two, all facing the way we go
  const round=(w,h,d,r)=>{const s=new T.Shape(),a=w/2,b=h/2;s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:3,curveSegments:6});g.translate(0,0,-d/2);return g;};
  const pad=round(.31,.34,.012,.06),back=round(.43,.50,.045,.09),base=round(.43,.42,.05,.07);
  for(let i=-3;i<=3;i++)for(const z of [-.93,-.47]){const x=i*.86;add(base,mats.seat,x,.42,z,Math.PI/2,0,Math.PI/2);add(back,mats.seat,x-.245,.76,z,0,Math.PI/2,0).rotation.set(0,Math.PI/2,0);{const p=add(pad,mats.seam,x-.275,.75,z,0,Math.PI/2,0);p.rotation.set(0,Math.PI/2,0);}box(.05,.40,.05,mats.steel,x,.20,z);if(z>-.6){tube([x-.27,.55,z+.23],[x-.27,1.08,z+.23],.014,mats.pole);tube([x-.27,1.08,z+.23],[x-.27,1.08,z-.7],.014,mats.pole);}}
  for(const x of [-1.72,0.86,3.44])tube([x-.3,0,-.18],[x-.3,2.25,-.18],.017,mats.pole);tube([-6,1.92,-.18],[6,1.92,-.18],.016,mats.pole);
  const straps=[];if(!metro)for(let i=-7;i<=7;i++){const g=new T.Group();g.position.set(i*.62+.2,F+1.92,-.18);const s=new T.Mesh(new T.BoxGeometry(.022,.2,.006),mats.dark);s.position.y=-.1;const h=new T.Mesh(new T.TorusGeometry(.055,.010,8,20),mats.cream);h.position.y=-.25;g.add(s,h);scene.add(g);straps.push(g);}
  const tubeLight=new T.MeshBasicMaterial({color:new T.Color(1.25,1.05,.72)});for(let i=-2;i<=2;i++){const o=new T.Mesh(new T.BoxGeometry(1.3,.03,.12),tubeLight);o.position.set(i*2.1,F+2.24,.15);scene.add(o);}
  scene.add(new T.HemisphereLight(0xffe9c4,0x1a2030,.22));for(const x of [-2.6,.4,3.2]){const p=new T.PointLight(0xffd79a,2.3,6,1.7);p.position.set(x,F+2.1,.25);scene.add(p);}
  const pass=new T.SpotLight(0xffa24a,0,9,.9,.9,1.2);pass.position.set(0,F+3.2,-4.6);pass.target.position.set(0,F+.7,.2);scene.add(pass,pass.target);
  const seat=[.86,-.88],me=makeBody(bodies.get(who),{id:'p',side:'player',equipment:'fists',appearanceSeed:3},scene);me.group.position.set(seat[0]-.03,F,seat[1]);me.group.rotation.y=Math.PI/2;me.ring.visible=me.shadow.visible=me.prop.visible=false;
  scene.traverse(o=>{if(o.isMesh&&o.renderOrder===1&&o.isSkinnedMesh)o.visible=false;});
  const S={h:[0,.50,.02],hr:[0,-8,0],c:[0,2,0],n:[0,4,0],l:[.17,.60,.36],r:[-.15,.60,.38],le:[.7,-.5,-.5],re:[-.7,-.5,-.5],lf:[.11,0,.46,6,0],rf:[-.12,0,.40,-8,0],lk:[.06,1,.4],rk:[-.06,1,.4],w:[0,1,.2],two:0,lie:0};
  const POSE={sit:S,out:{...S,h:[.01,.50,.0],c:[22,0,3],n:[58,2,0],l:[.20,.66,.30],r:[-.12,.60,.38]},down:{...S,c:[2,9,0],n:[4,24,0],l:[.08,.70,.28],r:[-.07,.70,.29]}};
  Object.assign(personLight.key.value.set(.25,.9,.45).normalize());personLight.keyAmount.value=.25;personLight.lift.value=.025;personLight.rimAmount.value=.5;personLight.brush.value=0;
  return {mats,scene,glass,me,POSE,F,seat,pass,straps,personLight,bodies,makeBody};
}
