import * as T from 'three';
import {cobbles} from './cobbles.js?v=1';
// The ground of a night fight: wet cobbles that hold the lamps, the windows and
// the people in them. One small mirror picture, drawn from under the ground, is
// smeared toward the viewer stone by stone.
//
// The same wet lies on three grounds: `cobbles`, the `asphalt` of a road and the
// `slabs` of a park path (which keep their own painted picture).
//
// `mirror` is a layer: only what should show in the wet is on it, so the second
// picture costs a fraction of the first.
export const MIRROR=2;
const TILE=2.7;
let stones=null;
function stoneMap(size){
  if(stones?.size===size)return stones.map;
  const map=new T.DataTexture(cobbles(size),size,size,T.RGBAFormat);map.wrapS=map.wrapT=T.RepeatWrapping;map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true;map.anisotropy=8;map.needsUpdate=true;stones={size,map};return map;
}
// 4 to 6 are laid in pieces: how long and wide one is, whether every other row
// starts half a piece on, how wide the joint is, how much one differs from the next.
const KINDS={cobbles:0,asphalt:1,slabs:2,water:3,concrete:4,blocks:5,paving:6,gravel:7},LAID={4:[2.34,2.34,0,.022,.22],5:[1.17,.585,1,.026,.55],6:[.585,.585,0,.016,.34]};
export function wetFloor(renderer,world,{light=false,box=[-23,23,-25,25],surface='cobbles',map=null,sky=null,look=null}={}){
  const size=light?320:512,target=new T.WebGLRenderTarget(size,size,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,depthBuffer:true});
  const matrix=new T.Matrix4(),bias=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);
  const uniforms={wetMirror:{value:target.texture},wetMatrix:{value:matrix},wetStones:{value:stoneMap(light?512:1024)},wetAmount:{value:look?.wet??1},wetPools:{value:look?.pools??0},wetTint:{value:new T.Vector3(...(look?.tint??[1,1,1]))},wetTime:{value:0},wetRain:{value:look?Math.min(1,look.rain[0]):sky===null?1:0},wetDay:{value:sky===null?0:1},wetHole:{value:new T.Vector4(0,0,-1,-1)}};const above=sky??0x05080d;
  function wetMaterial(name,map=null){
  const kind=KINDS[name],laid=LAID[kind],material=new T.MeshStandardMaterial({color:0xffffff,roughness:.6,metalness:0,envMapIntensity:.25,map});
  material.onBeforeCompile=s=>{
    Object.assign(s.uniforms,uniforms);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 wetAt;').replace('#include <begin_vertex>','#include <begin_vertex>\nwetAt=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 wetAt;uniform sampler2D wetMirror,wetStones;uniform mat4 wetMatrix;uniform float wetAmount,wetTime,wetRain,wetDay,wetPools;uniform vec3 wetTint;uniform vec4 wetHole;
float wH(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float wN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(wH(i),wH(i+vec2(1,0)),f.x),mix(wH(i+vec2(0,1)),wH(i+vec2(1,1)),f.x),f.y);}
// Rings where drops land in the puddles.
vec2 wRing(vec2 p){vec2 o=vec2(0.);for(int k=0;k<2;k++){vec2 q=p*(1.7+float(k)*.9)+float(k)*7.3,c=floor(q),f=fract(q)-.5;float h=wH(c+float(k)*3.1),t=fract(wetTime*(.55+h*.4)+h);vec2 d=f-(vec2(wH(c+1.7),wH(c+4.2))-.5)*.5;float r=length(d),w=sin((r-t*.42)*70.)*exp(-pow((r-t*.42)*26.,2.))*(1.-t);o+=d/max(r,.001)*w;}return o;}
// Short dry strokes, the way the drawings mark a ground: one in some of the
// squares, each its own way round.
float wMark(vec2 p){vec2 c=floor(p),f=fract(p)-.5;float r=wH(c+5.7),a=r*37.;if(r<.55)return 0.;f-=(vec2(wH(c+1.9),wH(c+8.3))-.5)*.5;vec2 d=vec2(cos(a),sin(a));float l=.05+.13*wH(c+3.3),u=clamp(dot(f,d),-l,l);return 1.-smoothstep(.006,.020,length(f-d*u-vec2(-d.y,d.x)*u*u*2.));}
vec4 wS;float wPool,wJoint,wQuiet;vec3 wNormal;`)
      .replace('#include <map_fragment>',`
  // Where the ground is open (a cellar's steps, a work pit) there is none of it.
  if(abs(wetAt.x-wetHole.x)<wetHole.z&&abs(wetAt.z-wetHole.y)<wetHole.w)discard;
  wS=${kind?'vec4(.5,.5,1.,.5)':`texture2D(wetStones,wetAt.xz/${TILE.toFixed(2)})`};
  float broad=wN(wetAt.xz*${kind===1?'vec2(.20,.75)':'.42'}+3.)*.62+wN(wetAt.xz*1.35)*.28+wN(wetAt.xz*4.1)*.10;
  ${kind?'wS.rg+=(vec2(wN(wetAt.xz*31.),wN(wetAt.xz*31.+40.))-.5)*GRAIN;wS.a=wN(wetAt.xz*17.)*.16+wN(wetAt.xz*3.1)*.62+.11;wS.b=1.;'.replace('GRAIN',kind===7?'.07':kind===2?'.05':'.06'):''}
  ${laid?`vec2 lay=wetAt.xz/vec2(${laid[0].toFixed(3)},${laid[1].toFixed(3)});${laid[2]?'lay.x+=.5*mod(floor(lay.y),2.)+.13*wH(vec2(floor(lay.y),3.));':''}vec2 one=floor(lay),rim=(.5-abs(fract(lay)-.5))*vec2(${laid[0].toFixed(3)},${laid[1].toFixed(3)});float own=wH(one+.7);
  wS.b=smoothstep(0.,${laid[3].toFixed(3)},min(rim.x,rim.y)-.004*wN(wetAt.xz*23.));wS.a=clamp(wS.a+(own-.5)*${laid[4].toFixed(2)},0.,1.);wS.rg+=(vec2(wH(one+4.1),wH(one+9.3))-.5)*${kind===4?'.012':'.05'};`:''}
  // Stones show in patches, whole stones at a time; between them the ground is
  // worn smooth and quiet, so what stands on it is what is seen.
  ${kind?'wQuiet=0.;':`wQuiet=1.-smoothstep(.0,.05,wN(wetAt.xz*.47+17.)*.72+wN(wetAt.xz*1.7+5.)*.28+(wS.a-.5)*.16-.585);
  vec2 fine=(vec2(wN(wetAt.xz*29.),wN(wetAt.xz*29.+40.))-.5)*.10+.5;wS=mix(wS,vec4(fine,1.,wN(wetAt.xz*2.3)*.4+wN(wetAt.xz*19.)*.16+.22),wQuiet);`}
  wPool=${kind===3?'1.;float unused=':''}smoothstep(${kind?'.44,.60':'.50,.66'},broad+wetPools+${laid?'(1.-wS.b)*.10':kind?'0.':'(.5-wS.b)*.16'});wJoint=1.-smoothstep(.05,.42,wS.b);
  vec3 stone=mix(vec3(.020,.026,.036),vec3(.062,.066,.074),wS.a);
  stone=mix(stone,stone*vec3(1.18,.98,.78),wN(wetAt.xz*.9+9.)*.6);
  stone=mix(stone,vec3(.008,.009,.011),wJoint*.9);
  ${kind===1||kind===2||kind>3?'stone*=1.-.55*max(wMark(wetAt.xz*.95),wMark(wetAt.zx*1.3+31.));':kind?'':'stone=mix(stone,stone*1.55*(1.-.72*max(wMark(wetAt.xz*1.25),wMark(wetAt.zx*1.7+31.))),wQuiet);'}
  ${kind===3?'stone=vec3(.006,.016,.024);':''}${kind===2?`
  // The painting of the path from further off: its grit is left out, the way the drawn places leave it out.
  diffuseColor.rgb*=texture2D(map,vMapUv,3.2).rgb;
  stone=pow(diffuseColor.rgb,vec3(1.25))*vec3(.40,.42,.45);`:kind===1?'stone=stone*1.35+.012;':''}${kind===4?`
  // Where they have mended cars for forty years.
  float oil=smoothstep(.60,.70,wN(wetAt.xz*.62+21.)*.8+wN(wetAt.xz*2.6+2.)*.2);stone=mix(stone*1.55+.014,vec3(.010,.010,.012),oil*.8);wPool=max(wPool,oil*.45);`:kind===5?'\n  stone=mix(stone,vec3(dot(stone,vec3(.333))),.4)*1.35+.006;':kind===6?'\n  stone=stone*1.25+.008;':kind===7?`
  // Rolled grit, trodden pale down the middle, with the grass coming in at the sides.
  float grit=wN(wetAt.xz*31.)*.35+wN(wetAt.xz*9.)*.65,worn=wN(wetAt.xz*.55+5.)*.7+wN(wetAt.xz*1.9)*.3,lawn=smoothstep(3.9,4.7,abs(wetAt.x)+(wN(wetAt.xz*1.3)-.5)*1.5);
  stone=vec3(.062,.050,.036)*(.80+.30*grit)*(.78+.5*worn);stone=mix(stone,vec3(.020,.034,.014)*(.6+.9*wN(wetAt.xz*21.)),lawn);wPool*=1.-lawn;`:''}
  stone*=wetTint;
  // By day the same stones are damp, not black.
  stone=mix(stone,stone*2.4+vec3(.030,.028,.025),wetDay);
  // Patched asphalt is the darker of the two by daylight. Paler, it read as snow.
  stone*=1.-wetDay*${kind===1||kind===2?'.38':kind?'.16':'.62*wQuiet'};
  diffuseColor.rgb=stone*mix(1.,.55,wPool);`)
      .replace('#include <roughnessmap_fragment>',`float roughnessFactor=mix(.50,.16,wPool);roughnessFactor=mix(roughnessFactor,.85,wJoint*(1.-wPool)*.7);`)
      .replace('#include <normal_fragment_maps>',`
  vec2 lean=${kind===3?'vec2(wN(vec2(wetAt.x*.9+wetTime*.35,wetAt.z*2.6-wetTime*.5))-.5,wN(vec2(wetAt.x*1.3-wetTime*.3+7.,wetAt.z*3.4+wetTime*.6))-.5)*.34':'(wS.rg*2.-1.)*mix(1.,.26,wPool)'};
  if(wetRain>.01)lean+=wRing(wetAt.xz)*.30*wPool*wetRain;
  wNormal=normalize(vec3(lean.x,1.,lean.y));
  normal=normalize((viewMatrix*vec4(wNormal,0.)).xyz);`)
      .replace('#include <opaque_fragment>',`
  vec3 toEye=normalize(cameraPosition-wetAt);
  float facing=clamp(dot(wNormal,toEye),0.,1.);
  // Where this stone looks: its own tilt moves the mirror picture, far more
  // along the line of sight than across it, which is what draws the streak.
  vec3 along=normalize(vec3(toEye.x,0.,toEye.z)),across=vec3(-along.z,0.,along.x);
  float tiltA=dot(wNormal,along),tiltB=dot(wNormal,across);
  vec3 sum=vec3(0.);float total=0.;
  for(int i=0;i<7;i++){
    float k=(float(i)-3.)/3.,jitter=(wH(gl_FragCoord.xy+float(i)*17.)-.5)*.22;
    float reach=mix(1.7,.55,wPool);
    vec3 at=vec3(wetAt.x,0.,wetAt.z)+along*(tiltA*3.4+(k+jitter)*reach)+across*tiltB*.6;
    vec4 uv=wetMatrix*vec4(at,1.);vec2 p=uv.xy/uv.w;float w=1.-abs(k)*.62;
    if(p.x>0.&&p.x<1.&&p.y>0.&&p.y<1.){sum+=min(textureLod(wetMirror,p,mix(2.2,.6,wPool)).rgb,vec3(5.))*w;}total+=w;
  }
  vec3 mirrored=sum/total;
  float bend=.12+.95*pow(1.-facing,3.);
  float shine=bend*mix(.95,1.7,wPool)*(1.-wJoint*.72*(1.-wPool))*wetAmount;
  shine=mix(shine,min(shine,.62)*mix(.12,.72,wPool),wetDay);
  outgoingLight=outgoingLight*(1.-min(.8,shine*.7))+mirrored*shine;
#include <opaque_fragment>`);
  };
  material.customProgramCacheKey=()=>'night-floor-8-'+name;return material;}
  const material=wetMaterial(surface,map);
  const [x0,x1,z0,z1]=box,mesh=new T.Mesh(new T.PlaneGeometry(x1-x0,z1-z0),material);mesh.name='wet-floor';mesh.rotation.x=-Math.PI/2;mesh.position.set((x0+x1)/2,0,(z0+z1)/2);mesh.receiveShadow=true;
  const eye=new T.PerspectiveCamera(),up=new T.Vector3(),way=new T.Vector3(),plane=new T.Plane(),clip=new T.Vector4(),q=new T.Vector4();let frame=0;
  /** Draw the picture from under the ground for this camera. */
  function reflect(camera){
    camera.updateMatrixWorld();eye.position.copy(camera.position).setY(-camera.position.y);camera.getWorldDirection(way);way.y=-way.y;up.set(0,1,0).applyQuaternion(camera.quaternion);up.y=-up.y;eye.up.copy(up);eye.lookAt(way.add(eye.position));eye.updateMatrixWorld();
    eye.projectionMatrix.copy(camera.projectionMatrix);eye.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
    matrix.copy(bias).multiply(eye.projectionMatrix).multiply(eye.matrixWorldInverse);
    // Nothing below the ground may show in it: the near plane becomes the ground.
    plane.set(up.set(0,1,0),-.01).applyMatrix4(eye.matrixWorldInverse);clip.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant);
    const p=eye.projectionMatrix.elements;q.set((Math.sign(clip.x)+p[8])/p[0],(Math.sign(clip.y)+p[9])/p[5],-1,(1+p[10])/p[14]);clip.multiplyScalar(2/clip.dot(q));p[2]=clip.x;p[6]=clip.y;p[10]=clip.z+1;p[14]=clip.w;
    eye.layers.set(MIRROR);
    const was=renderer.getRenderTarget(),auto=renderer.shadowMap.autoUpdate,tone=renderer.toneMapping;renderer.shadowMap.autoUpdate=false;renderer.toneMapping=T.NoToneMapping;mesh.visible=false;
    const back=world.background;world.background=null;
    try{renderer.setRenderTarget(target);renderer.setClearColor(above,1);renderer.clear();renderer.render(world,eye);}finally{renderer.setRenderTarget(was);renderer.shadowMap.autoUpdate=auto;renderer.toneMapping=tone;mesh.visible=true;world.background=back;}
    frame++;
  }
  return {mesh,material,uniforms,reflect,wetMaterial,hole(x,z,half){uniforms.wetHole.value.set(x,z,half,half);},tick(dt){uniforms.wetTime.value+=dt;},metrics:()=>({method:'planar, people included',size,captures:frame}),dispose(){target.dispose();material.dispose();mesh.geometry.dispose();}};
}
