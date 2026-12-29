import * as T from 'three';

// How a person is drawn in a fight: two hard steps of warm light, a broken pale
// edge on the lamp's side, and an ink line of constant thickness. The yard
// keeps its own light; these are for people only, so a dark coat still has an
// edge against dark cobbles.
//
// One set of values for everybody in the scene. `view` and `line` are set
// before each frame, because the ink line is measured in pixels.
export const personLight={
  key:{value:new T.Vector3(-.35,.75,.55).normalize()},keyColor:{value:new T.Color(1,.80,.58)},
  keyAmount:{value:.42},rimAmount:{value:.55},lift:{value:.10},
  view:{value:new T.Vector2(1,1)},line:{value:1.5},
  // 1: the pale edge is broken, like a dry brush. 0: it runs clean, as lamplight
  // on wet cloth does (the night fight).
  brush:{value:1},
  // How much of somebody shows through what hides them. Close up there is nothing to look for: the dots go.
  through:{value:1},
};
const NOISE='float pn(vec3 p){return fract(sin(dot(floor(p),vec3(12.9898,78.233,37.719)))*43758.5453);}';
const RIM={player:0xbfeee2,enemy:0xffd0b4},PALE={player:0xc4e6dc,enemy:0xf0cba6},HIDDEN={player:0x7fd0c4,enemy:0xe08a6a};
const sideOf=side=>side==='player'?'player':'enemy';

export function personMaterial(map,side,dim){
  const m=new T.MeshStandardMaterial({map,roughness:.92,metalness:0,color:0xd9d4cc}),rim=new T.Color(RIM[sideOf(side)]);
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{pKey:personLight.key,pKeyColor:personLight.keyColor,pKeyAmount:personLight.keyAmount,pRim:personLight.rimAmount,pLift:personLight.lift,pBrush:personLight.brush,pRimColor:{value:rim},pDim:dim});
    s.vertexShader=s.vertexShader
      .replace('#include <common>','#include <common>\nattribute vec4 _paint;varying vec3 pAt;varying vec4 pPaint;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\npAt=position;pPaint=vec4(pow(_paint.rgb,vec3(2.2)),_paint.a);');
    s.fragmentShader=s.fragmentShader
      .replace('#include <common>',`#include <common>\nvarying vec3 pAt;varying vec4 pPaint;uniform vec3 pKey,pKeyColor,pRimColor;uniform float pKeyAmount,pRim,pLift,pDim,pBrush;${NOISE}`)
      // Most textures are hundreds of small scraps. From across the yard they blur
      // into one another, so far away the point's own colour is drawn instead. A
      // body dressed from a drawing is one whole picture and keeps its ink (a = 0).
      .replace('#include <map_fragment>',`#include <map_fragment>
  vec2 pPx=vMapUv*vec2(textureSize(map,0));
  float pLod=.5*log2(max(1e-6,max(dot(dFdx(pPx),dFdx(pPx)),dot(dFdy(pPx),dFdy(pPx)))));
  diffuseColor.rgb=mix(diffuseColor.rgb,diffuse*pPaint.rgb,smoothstep(.1,1.4,pLod)*pPaint.a);
  diffuseColor.rgb=pow(diffuseColor.rgb,vec3(.80));`)
      .replace('#include <opaque_fragment>',`
  vec3 pN=normalize(normal),pL=normalize((viewMatrix*vec4(pKey,0.)).xyz);
  vec3 pV=isOrthographic?vec3(0.,0.,1.):normalize(vViewPosition);
  float wrap=clamp((dot(pN,pL)+.35)/1.35,0.,1.);
  float lit=.10+.38*smoothstep(.30,.34,wrap)+.52*smoothstep(.66,.70,wrap);
  // Pale cloth takes half as much, or a white coat burns out.
  lit*=mix(1.,.50,smoothstep(.30,.80,dot(diffuseColor.rgb,vec3(.2126,.7152,.0722))));
  outgoingLight=outgoingLight*.55+diffuseColor.rgb*(pKeyColor*lit*pKeyAmount*1.7+pLift*vec3(.62,.80,1.));
  // The pale edge: only on the lamp's side.
  float edge=1.-clamp(dot(pN,pV),0.,1.);
  float side=smoothstep(-.05,.45,dot(pN,normalize(vec3(pL.x>0.?.75:-.75,.62,0.))));
  float dry=mix(1.,smoothstep(.16,.24,pn(pAt*vec3(26.,15.,26.))),pBrush);
  outgoingLight+=pRimColor*smoothstep(mix(.52,.62,pBrush),mix(.88,.70,pBrush),edge)*side*dry*.62*pRim;
  // Shoes: dark, worn leather, and the sole darker still. A tan or white one in lamplight reads as a bare foot.
  outgoingLight*=mix(1.,.17,1.-smoothstep(.088,.108,pAt.y))*mix(.45,1.,smoothstep(.026,.034,pAt.y));
  outgoingLight=mix(outgoingLight,outgoingLight*.12+vec3(.004,.008,.012),pDim);
#include <opaque_fragment>`);
  };
  m.customProgramCacheKey=()=>'piritori-person-4';return m;
}

// The ink line: the same body drawn once more, turned inside out and pushed out
// by a fixed number of pixels, so it is as heavy near as far.
export function inkMaterial(side,dim){
  const m=new T.MeshBasicMaterial({color:0x05070a,side:T.BackSide}),pale=new T.Color(PALE[sideOf(side)]);
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{pView:personLight.view,pLine:personLight.line,pKey:personLight.key,pRim:personLight.rimAmount,pBrush:personLight.brush,pPale:{value:pale},pDim:dim});
    s.vertexShader=s.vertexShader
      .replace('#include <common>','#include <common>\nuniform vec2 pView;uniform float pLine;uniform vec3 pKey;varying vec3 pAt;varying vec2 pOut;')
      .replace('#include <project_vertex>',`#include <project_vertex>
  // Turned inside out, so three has already turned the normal inwards: minus.
  vec2 pDir=-transformedNormal.xy;pDir/=max(1e-4,length(pDir));pAt=position;
  pOut=vec2(pDir.x*sign((viewMatrix*vec4(pKey,0.)).x+.0001),pDir.y);
  gl_Position.xy+=pDir*pLine*2./pView*gl_Position.w;gl_Position.z+=.0006*gl_Position.w;`);
    s.fragmentShader=s.fragmentShader
      .replace('#include <common>',`#include <common>\nvarying vec3 pAt;varying vec2 pOut;uniform vec3 pPale;uniform float pRim,pDim,pBrush;${NOISE}`)
      .replace('#include <opaque_fragment>',`float way=smoothstep(.15,.55,dot(pOut,normalize(vec2(.45,.9))));
  float gap=mix(1.,smoothstep(.20,.28,pn(pAt*vec3(17.,11.,17.))),pBrush);
  outgoingLight=mix(outgoingLight,pPale,way*gap*pRim*(1.-.85*pDim));
#include <opaque_fragment>`);
  };
  m.customProgramCacheKey=()=>'piritori-ink-3';return m;
}

// Whatever hides a person, the hidden part still shows: printed dots in their
// side's colour. Drawn after the scenery and before any person.
export function hiddenMaterial(side){
  const m=new T.MeshBasicMaterial({color:HIDDEN[sideOf(side)],depthFunc:T.GreaterDepth,depthWrite:false});
  m.onBeforeCompile=s=>{
    s.uniforms.pLine=personLight.line;s.uniforms.pThrough=personLight.through;
    s.vertexShader=s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\ngl_Position.z-=.0028*gl_Position.w;');
    s.fragmentShader=s.fragmentShader
      .replace('#include <common>','#include <common>\nuniform float pLine,pThrough;')
      .replace('#include <opaque_fragment>','if(pThrough<.5)discard;float cell=max(3.,pLine*2.4);vec2 at=gl_FragCoord.xy/cell;at.x+=mod(floor(at.y),2.)*.5;if(length(fract(at)-.5)>.36)discard;outgoingLight*=.62;\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey=()=>'piritori-hidden-2';return m;
}
