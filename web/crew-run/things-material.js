// How the things of a place take the light (things.js). One material for all
// that is solid: every corner carries its paint and its `feel`, how rough it
// is, how much like metal and how much weather shows on it. The weather is
// painted here: dirt that has run down, dust low down, scuffs that shine less.
// World space, because nothing of it moves.
const NOISE=`
 float thHash(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
 float thNoise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
  return mix(mix(mix(thHash(i),thHash(i+vec3(1,0,0)),f.x),mix(thHash(i+vec3(0,1,0)),thHash(i+vec3(1,1,0)),f.x),f.y),mix(mix(thHash(i+vec3(0,0,1)),thHash(i+vec3(1,0,1)),f.x),mix(thHash(i+vec3(0,1,1)),thHash(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
// `below`: something here goes down into the ground (a cellar, a pit) and has
// its own light on at the bottom, which lies warm on the walls of it.
export function thingsMaterial(T,posters,below=false){
  const worn=m=>{m.onBeforeCompile=s=>{
    s.vertexShader='attribute vec3 feel;varying vec3 vFeel,vThing,vUp;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vFeel=feel;vThing=(modelMatrix*vec4(transformed,1.)).xyz;vUp=normalize(mat3(modelMatrix)*normal);');
    s.fragmentShader='varying vec3 vFeel,vThing,vUp;float thRun,thSpot;\n'+NOISE+'\n'+s.fragmentShader
      .replace('#include <color_fragment>',`#include <color_fragment>
       {float side=1.-abs(vUp.y);thRun=thNoise(vThing*vec3(17.,2.3,17.))*.62+thNoise(vThing*vec3(43.,7.,43.))*.38;thSpot=thNoise(vThing*6.5);
        float dirt=smoothstep(.44,.80,thRun)*side,low=(1.-smoothstep(.0,.34,vThing.y))*(.45+.55*thSpot),grain=thNoise(vThing*vec3(64.));
        diffuseColor.rgb*=mix(1.,(.84+.30*thSpot)*(1.-.34*dirt)*(1.-.42*low)*(.93+.14*grain),vFeel.z);
        diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.06,.93,.78),dirt*.5*vFeel.z);}`)
      .replace('#include <roughnessmap_fragment>',`float roughnessFactor=clamp(vFeel.x+(thSpot-.5)*.26*(.35+vFeel.z)+smoothstep(.5,.85,thRun)*.16*vFeel.z,.05,1.);`)
      .replace('#include <metalnessmap_fragment>','float metalnessFactor=vFeel.y;');
    if(below)s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.9,1.05,.42)*(1.-smoothstep(-.75,-.06,vThing.y))*(.55+.45*max(vUp.y,0.));');};
    m.customProgramCacheKey=()=>'things-1'+(below?'-below':'');return m;};
  return {
    solid:worn(new T.MeshStandardMaterial({vertexColors:true})),
    lit:new T.MeshStandardMaterial({vertexColors:true,color:0x241408,emissive:0xffa348,emissiveIntensity:2.2,name:'things-lit'}),
    get paper(){return this.sheet??=worn(new T.MeshStandardMaterial({vertexColors:true,map:typeof document==='undefined'?null:posters(T)}));},
  };
}
