import * as T from 'three';
// The lens and the film of a night fight: smooth edges, light that spills over
// the edge of a bright thing, a soft foreground and distance, and one grade.
// All of it is drawn into its own picture first; `draw` puts the result on the
// canvas. If this device cannot do that, `ok` is false and the scene is drawn
// plainly instead.
// No light is below nothing. On an edge thinner than a pixel, smoothing asks a
// surface for its colour a little way outside itself and can get a negative one;
// the film then showed it as a bright spot with a black ring (v4.110).
const quad='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,1.,1.);}';
const DOWN=`varying vec2 vUv;uniform sampler2D map;uniform vec2 texel;uniform float first;
vec3 s(vec2 o){vec3 c=texture2D(map,vUv+o*texel).rgb;return clamp(c,0.,40.);}
float w(vec3 c){return 1./(1.+max(c.r,max(c.g,c.b))*first);}
void main(){vec3 a=s(vec2(-1.,-1.)),b=s(vec2(1.,-1.)),c=s(vec2(-1.,1.)),d=s(vec2(1.,1.)),e=s(vec2(0.));float wa=w(a),wb=w(b),wc=w(c),wd=w(d),we=w(e)*4.;gl_FragColor=vec4((a*wa+b*wb+c*wc+d*wd+e*we)/(wa+wb+wc+wd+we),1.);}`;
const UP=`varying vec2 vUv;uniform sampler2D map,add;uniform vec2 texel;uniform float mixing;
void main(){vec3 c=vec3(0.);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){float k=(x==0?2.:1.)*(y==0?2.:1.);c+=texture2D(map,vUv+vec2(float(x),float(y))*texel).rgb*k;}gl_FragColor=vec4(texture2D(add,vUv).rgb+c/16.*mixing,1.);}`;
const LAST=`varying vec2 vUv;uniform sampler2D scene,soft,softer,glow;uniform sampler2D depth;uniform vec2 range,size;uniform vec4 focus;uniform float time,flash;uniform vec3 tint;
float far(float d){return range.x*range.y/(range.y-d*(range.y-range.x));}
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 film(vec3 x){x*=.86;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){
  float z=far(texture2D(depth,vUv).r);
  float blur=clamp(max((focus.x-z)/focus.y,(z-focus.z)/focus.w),0.,1.);
  vec3 c=max(texture2D(scene,vUv).rgb,0.);
  c=mix(c,texture2D(soft,vUv).rgb,smoothstep(.02,.5,blur));c=mix(c,texture2D(softer,vUv).rgb,smoothstep(.4,1.,blur));
  c+=texture2D(glow,vUv).rgb*.16;
  c+=flash*tint;
  // Night: shadows lean blue, lamplight leans amber.
  float l=dot(c,vec3(.2126,.7152,.0722));c=mix(c*vec3(.86,1.,1.22),c*vec3(1.07,1.,.92),smoothstep(.02,.45,l));
  c=film(c*1.18);
  vec2 v=vUv-.5;v.x*=min(1.,size.x/size.y);c*=1.-smoothstep(.34,.92,length(v))*.62;
  c=pow(c,vec3(1./2.2));c+=(h(gl_FragCoord.xy+fract(time)*61.)-.5)*.022;
  gl_FragColor=vec4(c,1.);
}`;
export function createGrade(renderer,{light=false}={}){
  const gl=renderer.getContext(),half=gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'),make=(w,h,extra={})=>new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false,...extra});
  if(!half)return {ok:false};
  const main=make(4,4,{depthBuffer:true,samples:light?2:4});main.depthTexture=new T.DepthTexture(4,4,T.UnsignedIntType);
  const N=light?4:5,down=Array.from({length:N},()=>make(2,2)),up=Array.from({length:N-1},()=>make(2,2));
  const cam=new T.OrthographicCamera(-1,1,1,-1,0,1),scene=new T.Scene(),mesh=new T.Mesh(new T.PlaneGeometry(2,2));mesh.frustumCulled=false;scene.add(mesh);
  const pass=(fragmentShader,uniforms)=>new T.ShaderMaterial({vertexShader:quad,fragmentShader,uniforms,depthTest:false,depthWrite:false,toneMapped:false});
  const mDown=pass(DOWN,{map:{value:null},texel:{value:new T.Vector2()},first:{value:0}}),mUp=pass(UP,{map:{value:null},add:{value:null},texel:{value:new T.Vector2()},mixing:{value:1}});
  const mLast=pass(LAST,{scene:{value:main.texture},soft:{value:null},softer:{value:null},glow:{value:null},depth:{value:main.depthTexture},range:{value:new T.Vector2()},size:{value:new T.Vector2()},focus:{value:new T.Vector4(6,4,20,14)},time:{value:0},flash:{value:0},tint:{value:new T.Color(1,.8,.55)}});
  const blit=(m,to)=>{mesh.material=m;renderer.setRenderTarget(to);renderer.render(scene,cam);};let W=0,H=0;
  function fit(w,h){if(w===W&&h===H)return;W=w;H=h;main.setSize(w,h);down.forEach((t,i)=>t.setSize(Math.max(2,w>>i+1),Math.max(2,h>>i+1)));up.forEach((t,i)=>t.setSize(Math.max(2,w>>i+1),Math.max(2,h>>i+1)));}
  const api={ok:true,focus:mLast.uniforms.focus.value,flash:mLast.uniforms.flash,
    draw(world,camera,w,h){
      fit(w,h);const tone=renderer.toneMapping,auto=renderer.autoClear;renderer.toneMapping=T.NoToneMapping;
      try{
        renderer.setRenderTarget(main);renderer.clear();renderer.render(world,camera);
        const shadow=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false;
        let from=main;down.forEach((t,i)=>{mDown.uniforms.map.value=from.texture;mDown.uniforms.texel.value.set(1/from.width,1/from.height);mDown.uniforms.first.value=i?0:1;blit(mDown,t);from=t;});
        for(let i=N-2;i>=0;i--){const src=i===N-2?down[N-1]:up[i+1];mUp.uniforms.map.value=src.texture;mUp.uniforms.add.value=down[i].texture;mUp.uniforms.texel.value.set(1/src.width,1/src.height);mUp.uniforms.mixing.value=.85;blit(mUp,up[i]);}
        const u=mLast.uniforms;u.soft.value=down[0].texture;u.softer.value=down[1].texture;u.glow.value=up[0].texture;u.range.value.set(camera.near,camera.far);u.size.value.set(w,h);u.time.value=(u.time.value+.0137)%1;
        blit(mLast,null);renderer.shadowMap.autoUpdate=shadow;
      }finally{renderer.setRenderTarget(null);renderer.toneMapping=tone;renderer.autoClear=auto;}
    },
    dispose(){main.dispose();[...down,...up].forEach(t=>t.dispose());for(const m of [mDown,mUp,mLast])m.dispose();mesh.geometry.dispose();}};
  return api;
}
