import * as T from 'three';
import {wetFloor,MIRROR} from './floor.js?v=6';
import {lookOf} from './looks.js?v=1';
// A place at night: which lamps are on, what they do to the walls, the ground
// and the air. locations.js builds the walls and what stands in the yard; this
// lights it. The mark to hit is design/concepts/c16-stylized/03-lantern-noir.png.
const canvas=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;};
const random=seed=>()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;

/** Lamps and sky. `lamps` are [x,y,z,rotation]; rotation turns the lamp's face
 *  away from its wall. `arch` is the lit passage, or null. */
export function nightLight(world,{lamps,arch=null,archTo=null,beams=[],power=1,light=false,day=false,look=lookOf('courtyard',day)}){
  if(day)return dayLight(world,{light,look});const WARM=look.warm;
  world.background=new T.Color(look.back);world.fog=new T.FogExp2(...look.fog);
  const sky=new T.HemisphereLight(...look.sky),moon=new T.DirectionalLight(look.moon[0],look.moon[1]);moon.position.set(...look.moon[2]);world.add(sky,moon);
  const lights=[];
  for(const [i,[x,y,z,r]] of lamps.filter(l=>l[5]!=='dim').entries()){
    const out=new T.Vector3(Math.sin(r),0,Math.cos(r)),l=new T.SpotLight(WARM,(i<2?46:34)*power,14,1.12,.95,1.8);l.position.set(x+out.x*.62,y+.05,z+out.z*.62);l.target.position.set(x+out.x*3.6,0,z+out.z*3.6);
    l.castShadow=i===0&&!light;if(l.castShadow){l.shadow.mapSize.set(1024,1024);l.shadow.normalBias=.03;l.shadow.bias=-.0004;l.shadow.camera.near=.4;l.shadow.radius=3;}
    world.add(l,l.target);lights.push(l);
    // The wall it hangs on, lit from a hand's breadth away.
    const near=new T.PointLight(WARM,5.5,4.2,1.9);near.position.set(x+out.x*.75,y-.1,z+out.z*.75);world.add(near);
  }
  if(arch){
    // The passage: a lamp inside it throws the light, and everybody's shadow,
    // out across the yard toward the viewer.
    const [x,y,z]=arch,l=new T.SpotLight(0xffa24a,150,22,.60,.85,1.6);l.position.set(x,y,z);l.target.position.set(...(archTo??[x*.6,-.4,z+11]));l.castShadow=true;l.shadow.mapSize.set(light?1024:2048,light?1024:2048);l.shadow.normalBias=.025;l.shadow.bias=-.0004;l.shadow.camera.near=.3;l.shadow.radius=2.4;world.add(l,l.target);lights.push(l);
    const inside=new T.PointLight(0xffae58,16,6.5,1.7);inside.position.set(x,y-.2,z+.3);world.add(inside);
  }
  // What else throws light across the ground: a tram's headlamps, a work lamp on
  // a shed or a boat. The first of them draws shadows where no passage does.
  for(const [i,b] of beams.entries()){
    const l=new T.SpotLight(b.color,b.power,b.reach??24,b.angle??.5,b.soft??.8,b.decay??1.5);l.position.set(...b.at);l.target.position.set(...b.to);
    l.castShadow=!!b.shadow&&(!arch||!light);if(l.castShadow){l.shadow.mapSize.set(light?1024:2048,light?1024:2048);l.shadow.normalBias=.03;l.shadow.bias=-.0004;l.shadow.camera.near=.4;l.shadow.radius=2.6;}
    world.add(l,l.target);lights.push(l);
  }
  const thrown=lights.slice(lights.length-beams.length);
  // The police, before anybody sees them: their blue light, turning, from the
  // end they come in at. `level` 0 none, .3 on their way, 1 here.
  const blue=new T.SpotLight(0x2f6bff,0,26,1.15,.9,1.5);blue.position.set(0,1.9,9);blue.target.position.set(0,.6,0);world.add(blue,blue.target);let level=0,end=1,clock=0;
  return {lights,thrown,sky,moon,police(l,side){level=l;end=side;blue.position.z=side*8.6;},tick(dt){clock+=dt;const turn=clock*5.2,beat=Math.max(0,Math.sin(turn*2))**3+.5*Math.max(0,Math.sin(turn*2+1.1))**6;blue.intensity=level?level*(dt?30+230*beat:120):0;blue.target.position.set(Math.sin(turn)*5,.6,end*(dt?-1+Math.cos(turn)*1.5:0));}};
}

// The same place at two in the afternoon in October: most often a white sky that
// lights everything a little, and a sun behind it that only just throws a shadow.
// A fight that began as a meeting by daylight is fought in it (v4.132).
function dayLight(world,{light,look}){
  world.background=new T.Color(look.back);world.fog=new T.FogExp2(...look.fog);
  const sky=new T.HemisphereLight(...look.sky),sun=new T.DirectionalLight(look.sun[0],look.sun[1]);sun.position.set(...look.sun[2]);
  sun.castShadow=true;sun.shadow.mapSize.set(light?1024:2048,light?1024:2048);sun.shadow.normalBias=.035;sun.shadow.bias=-.0005;sun.shadow.radius=5;Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:32});
  world.add(sky,sun,sun.target);
  const blue=new T.SpotLight(0x2f6bff,0,26,1.15,.9,1.5);blue.position.set(0,1.9,9);blue.target.position.set(0,.6,0);world.add(blue,blue.target);let level=0,end=1,clock=0;
  return {lights:[sun],sky,moon:sun,police(l,side){level=l;end=side;blue.position.z=side*8.6;},tick(dt){clock+=dt;const turn=clock*5.2,beat=Math.max(0,Math.sin(turn*2))**3;blue.intensity=level?level*(dt?20+260*beat:120):0;blue.target.position.set(Math.sin(turn)*5,.6,end*(dt?-1+Math.cos(turn)*1.5:0));}};
}
/** Give the kit's own materials their day: nobody has a light on. */
export function dayMaterials(mats){
  const set=(name,o)=>{const m=mats[name];if(!m)return;for(const [k,v] of Object.entries(o))m[k]?.setHex?m[k].setHex(v):m[k]=v;m.envMapIntensity=.2;};
  set('window_lit',{color:0x35434b,roughness:.22,emissive:0x26343c,emissiveIntensity:.5});set('lit',{color:0xb8b3a4,emissive:0x000000,emissiveIntensity:0});
  set('room',{color:0x2c2f31,emissive:0x000000,emissiveIntensity:0});set('curtain',{color:0x8f8a7c,emissive:0x000000,emissiveIntensity:0});
  set('pane',{color:0x35434b,emissive:0x26343c,emissiveIntensity:.5});set('plaster',{roughness:.93});set('stone',{roughness:.88});set('brick',{roughness:.86});set('cream',{roughness:.8});set('wood',{roughness:.7});
  set('iron',{color:0x2a3035,roughness:.5,metalness:.4});set('green',{roughness:.45,metalness:.15,color:0x3d6f5d});set('glass',{roughness:.08,metalness:0,opacity:.12,transparent:true});
}

/** Give the kit's own materials their night. */
export function nightMaterials(mats){
  const set=(name,o)=>{const m=mats[name];if(!m)return;for(const [k,v] of Object.entries(o))m[k]?.setHex?m[k].setHex(v):m[k]=v;m.envMapIntensity=.12;};
  set('plaster',{roughness:.93});set('stone',{roughness:.88});set('brick',{roughness:.86});set('cream',{roughness:.8,color:0x9d9484});
  set('window_lit',{color:0x2a1a0c,emissive:0xff9136,emissiveIntensity:1.7});roomGlow(mats.window_lit);set('lit',{color:0x33200e,emissive:0xffb45c,emissiveIntensity:9});
  set('room',{color:0x5a3b1c,emissive:0x7a3f10,emissiveIntensity:.55});set('curtain',{color:0x8a5a2a,emissive:0xc06a20,emissiveIntensity:.55});
  set('wood',{roughness:.7});set('iron',{color:0x15181c,roughness:.42,metalness:.55});set('green',{roughness:.38,metalness:.25,color:0x2f5a4c});
  set('pane',{color:0x2e1c0c,emissive:0xffa348,emissiveIntensity:2.6});
  set('glass',{roughness:.08,metalness:0,opacity:.10,transparent:true});
}

// No two rooms are lit alike: brighter where the lamp hangs, dimmer in the
// corners, one or two of them blue from a television.
function roomGlow(m){if(!m)return;
  const was=m.onBeforeCompile,key=m.customProgramCacheKey();m.onBeforeCompile=(s,r)=>{was.call(m,s,r);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 rAt;varying vec2 rIn;').replace('#include <project_vertex>','#include <project_vertex>\nvec4 rW=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nrW=instanceMatrix*rW;rIn=instanceMatrix[3].xz;\n#endif\nrAt=(modelMatrix*rW).xyz;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 rAt;varying vec2 rIn;float rH(vec2 p){return fract(sin(dot(p,vec2(41.7,289.1)))*45758.5453);}').replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
      vec2 cell=vec2(floor((rAt.x+rAt.z)/1.25),floor(rAt.y/2.6));float r=rH(cell+rIn),up=fract(rAt.y/2.6);
      float lampy=mix(.42,1.25,smoothstep(.1,.85,up))*mix(.72,1.2,rH(cell.yx+3.));
      totalEmissiveRadiance*=lampy;if(r>.90)totalEmissiveRadiance=totalEmissiveRadiance.bgr*vec3(.9,1.,.55)*.8;`);};
  m.customProgramCacheKey=()=>key+'-room';m.needsUpdate=true;}

/** Everything in the air and lying about: haloes, shafts, mist, rain, leaves. */
export function nightAir(world,group,{lamps,arch,beams=[],shafts=true,light=false,still=false,seed=7,board=[4.2,5.2],day=false,look=lookOf('courtyard',day),fire=null}){const WARM=look.warm;
  if(day){lamps=[];arch=null;beams=[];}
  const rnd=random(seed*7919),halo=canvas(128,128,(x,w)=>{const g=x.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);for(let k=0;k<=16;k++){const r=k/16;g.addColorStop(r,`rgba(255,255,255,${((1-r)**3.4*.72+(1-r)**14*.28).toFixed(4)})`);}x.fillStyle=g;x.fillRect(0,0,w,w);});
  const glow=(x,y,z,size,color,opacity)=>{const s=new T.Sprite(new T.SpriteMaterial({map:halo,color:new T.Color(color).multiplyScalar(2.2),blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity,fog:false}));s.position.set(x,y,z);s.scale.setScalar(size);s.layers.enable(MIRROR);s.raycast=()=>{};group.add(s);return s;};
  for(const [x,y,z,r] of lamps)glow(x+Math.sin(r)*.42,y-.1,z+Math.cos(r)*.42,3.1,WARM,.55);
  // A lamp's light in wet air: two crossed sheets that fade downward.
  const shaft=canvas(64,128,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(255,255,255,.75)');g.addColorStop(.35,'rgba(255,255,255,.20)');g.addColorStop(1,'rgba(255,255,255,0)');for(let i=0;i<w;i++){const k=i/(w-1)*2-1;x.globalAlpha=Math.pow(1-Math.abs(k),1.6);x.fillStyle=g;x.fillRect(i,0,1,h);}});
  const cone=(x,y,z,bottom,height,opacity)=>{const g=new T.CylinderGeometry(.07,bottom,height,20,1,true);g.translate(0,-height/2,0);const m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{color:{value:new T.Color(WARM)},power:{value:opacity},high:{value:height}},
    vertexShader:'varying float d;varying vec3 n,v;uniform float high;void main(){d=-position.y/high;vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
    fragmentShader:'varying float d;varying vec3 n,v;uniform vec3 color;uniform float power;void main(){float e=pow(abs(dot(n,v)),1.7);gl_FragColor=vec4(color*e*pow(1.-d,2.2)*power,1.);}'}));m.position.set(x,y,z);m.raycast=()=>{};group.add(m);};
  const haloes=beams.map(b=>b.halo?glow(...b.at,b.halo,b.color,b.haze??.5):null);
  if(shafts)for(const [x,y,z,r] of lamps)cone(x+Math.sin(r)*.5,y+.02,z+Math.cos(r)*.5,1.35,y+.1,.34);
  if(arch)glow(arch[0],arch[1]-.35,arch[2]+.6,4.6,0xff9c40,.40);
  // Leaves off a tree nobody can see, thickest along the walls.
  const leaf=new T.Shape();leaf.moveTo(0,-.5);leaf.quadraticCurveTo(.42,-.1,0,.55);leaf.quadraticCurveTo(-.42,-.1,0,-.5);
  const count=Math.round((light?170:340)*look.leaves),leaves=new T.InstancedMesh(new T.ShapeGeometry(leaf,3),new T.MeshStandardMaterial({color:0xffffff,roughness:.55,side:T.DoubleSide}),count),d=new T.Object3D(),paint=new T.Color(),shades=[0x9a5a14,0xb87a1c,0x6e3f12,0x8a6a20,0x54401c];
  for(let i=0;i<count;i++){const edge=rnd()<.78,a=rnd()*Math.PI*2,x=edge?Math.cos(a)*(board[0]+.5+rnd()*1.6):(rnd()-.5)*board[0]*2,z=edge?Math.sin(a)*(board[1]+.6+rnd()*1.9):(rnd()-.5)*board[1]*2,s=.055+rnd()*.075;d.position.set(x,.012+rnd()*.012,z);d.rotation.set(-Math.PI/2+(rnd()-.5)*.5,(rnd()-.5)*.5,rnd()*Math.PI*2);d.scale.set(s,s*1.5,s);d.updateMatrix();leaves.setMatrixAt(i,d.matrix);leaves.setColorAt(i,paint.setHex(shades[i%5]).multiplyScalar(.7+rnd()*.7));}
  leaves.receiveShadow=true;leaves.raycast=()=>{};group.add(leaves);
  // Drizzle: lines that fall for ever inside a box round the board.
  const [wetness,slant,speed]=look.rain,drops=Math.round((light?260:620)*Math.max(.05,Math.min(1.6,wetness))),p=new Float32Array(drops*6),o=new Float32Array(drops*4);for(let i=0;i<drops;i++){const x=(rnd()-.5)*22,z=(rnd()-.5)*24,y=rnd()*9,k=.75+rnd()*.5;p.set([x,0,z,x,1,z],i*6);o.set([y,k,y,k],i*4);}
  const rainG=new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(p,3)).setAttribute('fall',new T.BufferAttribute(o,2)),rainM=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{time:{value:0},power:{value:(day?.75:1)*Math.min(1.5,.6+wetness*.45)},slant:{value:slant},speed:{value:speed}},
    vertexShader:'attribute vec2 fall;uniform float time,slant,speed;varying float a;void main(){float y=mod(fall.x-time*speed*fall.y,9.);vec3 p=vec3(position.x+(y+position.y*.34)*slant,y+position.y*.04*speed,position.z);a=(1.-position.y*.8)*(.35+.65*fract(fall.x*7.));gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
    fragmentShader:'varying float a;uniform float power;void main(){gl_FragColor=vec4(vec3(.42,.52,.66)*a*.20*power,1.);}'}),rain=new T.LineSegments(rainG,rainM);rain.frustumCulled=false;rain.raycast=()=>{};rain.visible=!still&&wetness>0;group.add(rain);
  // Mist that lies along the ground and drifts.
  const wisps=[];for(let i=0;i<(look.mist[0]?light?5:9:0);i++){const m=new T.SpriteMaterial({map:halo,color:look.mist[1],transparent:true,opacity:.07,depthWrite:false,fog:false}),s=new T.Sprite(m);s.userData={x:(rnd()-.5)*13,z:-7+rnd()*9,k:rnd()*9,go:slant*2.2};s.position.set(s.userData.x,.35,s.userData.z);s.scale.set(5+rnd()*4,1.3+rnd(),1);s.raycast=()=>{};group.add(s);wisps.push(s);}
  // Leaves on their way down, each turning its own way.
  const coming=look.falling&&!still?Math.round((light?26:44)*look.falling):0;let flutter=null;
  if(coming){const g=new T.InstancedBufferGeometry().copy(new T.ShapeGeometry(leaf,3)),at=new Float32Array(coming*4),hue=new Float32Array(coming*3);for(let i=0;i<coming;i++){at.set([(rnd()-.5)*15,rnd()*7,(rnd()-.5)*15,rnd()*6.28],i*4);paint.setHex([0xd08a26,0xe0a83a,0xa8641e,0xc9b04a][i%4]).multiplyScalar(day?.95:.42).toArray(hue,i*3);}
    g.setAttribute('at',new T.InstancedBufferAttribute(at,4));g.setAttribute('hue',new T.InstancedBufferAttribute(hue,3));g.instanceCount=coming;
    flutter=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{time:{value:0}},
      vertexShader:'attribute vec4 at;attribute vec3 hue;uniform float time;varying vec3 h;void main(){float k=at.w,t=time*(.55+.25*fract(k*3.7)),y=mod(at.y-t,7.);float a=t*2.3+k,b=t*1.7+k*2.;vec3 q=position*vec3(.12,.17,1.);q=vec3(q.x*cos(a)-q.y*sin(a),q.x*sin(a)+q.y*cos(a),0.);q=vec3(q.x,q.y*cos(b),q.y*sin(b));h=hue*(.75+.35*abs(cos(b)));vec3 p=q+vec3(at.x+sin(t*1.9+k)*.55+(7.-y)*.12,y,at.z+cos(t*1.3+k*1.7)*.4);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
      fragmentShader:'varying vec3 h;void main(){gl_FragColor=vec4(h,1.);}'});const m=new T.Mesh(g,flutter);m.frustumCulled=false;m.raycast=()=>{};m.name='falling';group.add(m);}
  // A fire in an oil drum: tongues that never repeat, sparks, and its own light.
  let burn=null;
  if(fire){const [x,y,z]=fire,lick=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{time:{value:0},power:{value:day?.55:1}},
      vertexShader:'varying vec2 u;void main(){u=uv;vec4 c=modelViewMatrix*vec4(0.,position.y,0.,1.);c.x+=position.x;gl_Position=projectionMatrix*c;}',
      fragmentShader:'varying vec2 u;uniform float time,power;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){float w=(n(vec2(u.x*3.,u.y*2.6-time*2.4))-.5)*.9*u.y;float x=abs(u.x-.5+w)*2.;float s=n(vec2(u.x*5.+3.,u.y*3.-time*3.1));float f=1.-x-pow(u.y,.8)*(.55+.75*s);vec3 c=f>.42?vec3(2.6,1.75,.55):f>.20?vec3(1.9,.72,.10):vec3(.95,.17,.02);if(f<.05)discard;gl_FragColor=vec4(c*power,1.);}'}),
      flame=new T.Mesh(new T.PlaneGeometry(.66,1.15).translate(0,.44,0),lick);flame.position.set(x,y,z);flame.frustumCulled=false;flame.raycast=()=>{};flame.layers.enable(MIRROR);group.add(flame);
    const S=light?22:40,p=new Float32Array(S*3),k=new Float32Array(S);for(let i=0;i<S;i++){p.set([(rnd()-.5)*.4,0,(rnd()-.5)*.4],i*3);k[i]=rnd()*9;}
    const sg=new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(p,3)).setAttribute('k',new T.BufferAttribute(k,1)),sm=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{time:lick.uniforms.time,size:{value:light?4.2:3.2}},
      vertexShader:'attribute float k;uniform float time,size;varying float a;void main(){float t=fract(time*(.22+.1*fract(k*7.))+k);vec3 q=position+vec3(sin(k*5.+t*7.)*.35*t+t*t*.5,t*3.1,cos(k*3.+t*5.)*.3*t);a=(1.-t)*step(.25,fract(k*3.3+floor(time*.22+k)*.37));vec4 v=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*v;gl_PointSize=size*(1.-t*.5);}',
      fragmentShader:'varying float a;void main(){vec2 p=gl_PointCoord-.5;gl_FragColor=vec4(vec3(2.6,1.1,.3)*a*smoothstep(.5,.2,length(p)),1.);}'}),sparks=new T.Points(sg,sm);sparks.position.set(x,y+.2,z);sparks.frustumCulled=false;sparks.raycast=()=>{};sparks.visible=!still;group.add(sparks);
    const l=new T.PointLight(0xff7a2a,day?3:26,9,1.6);l.position.set(x,y+.55,z);world.add(l);if(!day)glow(x,y+.35,z,2.6,0xff6a20,.20);
    burn=t=>{lick.uniforms.time.value=still?1:t;if(!day&&!still)l.intensity=26*(.80+.14*Math.sin(t*9.1)+.10*Math.sin(t*15.7+1.3)+.08*Math.sin(t*4.3));};burn(1);}
  let clock=0;
  return {rain,haloes,tick(dt){clock+=dt;burn?.(clock);if(flutter)flutter.uniforms.time.value=clock;rainM.uniforms.time.value=clock;for(const s of wisps){const u=s.userData;s.position.x=u.go>.2?(u.x+8+clock*u.go)%16-8:u.x+Math.sin(clock*.11+u.k)*1.2;s.material.opacity=(.045+.03*Math.sin(clock*.23+u.k*2))*look.mist[0]*(u.go>.2?Math.min(1,(8-Math.abs(s.position.x))/3):1);}}};
}
/** What shows in the wet ground: lit things, walls and people, not litter. */
export const inMirror=o=>o.traverse?.(n=>n.layers.enable(MIRROR));
export {wetFloor,MIRROR,lookOf};
