// Turns a written sound into samples. Pure: a recipe in, numbers out, the same
// numbers every time, so a gate can measure a sound in bare node and the Godot
// build can be given exactly what the browser plays (`godot/tools/
// build-night-sounds.mjs`). Nothing here is recorded or downloaded.
//
// A sound is a list of layers added together:
//   at      seconds from the start         for    seconds to die away (-60 dB)
//   level   how loud, 0 to 1               rise   seconds to get there
//   tone    [from, to] Hz, gliding         glide  seconds the glide takes
//   wave    'sine' or 'triangle'
//   noise   [low, high] Hz                 to     the band it moves to by `for`
// and round them: `drive` squashes the whole (weight, and no clipping), `room`
// is the walls it is heard between: [seconds late, how loud, how dull in Hz].
export const RATE=32000;

/** Noise that is the same noise every time (xorshift32, as the city's rain). */
export function noiseFrom(seed){let x=(seed>>>0)||0x9e3779b9;return ()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return ((x>>>0)/4294967296)*2-1;};}
const seedOf=text=>{let h=2166136261;for(const c of text)h=Math.imul(h^c.codePointAt(0),16777619);return h>>>0;};

// A second-order low- or high-pass. Re-aimed as a band moves.
function filter(kind){
  let b0=0,b1=0,b2=0,a1=0,a2=0,x1=0,x2=0,y1=0,y2=0;
  return {
    aim(hz){const w=2*Math.PI*Math.min(hz,RATE*.46)/RATE,c=Math.cos(w),s=Math.sin(w)/1.41421356,n=1+s,k=kind==='low'?(1-c)/2:(1+c)/2;b0=b2=k/n;b1=(kind==='low'?1-c:-(1+c))/n;a1=-2*c/n;a2=(1-s)/n;},
    pass(x){const y=b0*x+b1*x1+b2*x2-a1*y1-a2*y2;x2=x1;x1=x;y2=y1;y1=y;return y;},
  };
}
function layerInto(out,layer,seed){
  const start=Math.round((layer.at||0)*RATE),rise=Math.max(1,(layer.rise??.0015)*RATE),fall=layer.for*RATE,n=Math.min(out.length-start,Math.ceil(rise+fall*1.15));
  const loud=i=>i<rise?i/rise:Math.exp(-6.9078*(i-rise)/fall);
  if(layer.tone){
    const [from,to=from]=layer.tone,glide=(layer.glide??layer.for)*RATE;let turn=0;
    for(let i=0;i<n;i++){const s=layer.wave==='triangle'?1-4*Math.abs(((turn+.25)%1)-.5):Math.sin(2*Math.PI*turn);out[start+i]+=s*loud(i)*layer.level;turn=(turn+from*Math.pow(to/from,Math.min(1,i/glide))/RATE)%1;}
    return;
  }
  const next=noiseFrom(seed),high=filter('high'),low=filter('low'),[a,b]=layer.noise,[c,d]=layer.to||layer.noise;
  for(let i=0;i<n;i++){
    if(i%32===0){const k=Math.min(1,i/(rise+fall*.5));high.aim(a*Math.pow(c/a,k));low.aim(b*Math.pow(d/b,k));}
    out[start+i]+=low.pass(high.pass(next()))*loud(i)*layer.level;
  }
}
/** The samples of one sound, -1 to 1. `take` is another throw of the same dice:
 *  a second footstep, not the first one again. */
export function render(name,recipe,take=0){
  const room=recipe.room||[],tail=Math.max(0,...room.map(([late])=>late)),dry=Math.max(...recipe.layers.map(l=>(l.at||0)+(l.rise??.0015)+l.for*1.15));
  let out=new Float32Array(Math.ceil((dry+tail)*RATE)+1);
  recipe.layers.forEach((l,i)=>layerInto(out,l,seedOf(`${name}/${i}/${take}`)));
  if(room.length){const direct=out.slice();for(const [late,loud,dull] of room){const f=filter('low'),d=Math.round(late*RATE);f.aim(dull);for(let i=0;i+d<out.length;i++)out[i+d]+=f.pass(direct[i])*loud;}}
  const drive=recipe.drive||1,level=recipe.level??1;
  for(let i=0;i<out.length;i++)out[i]=Math.tanh(out[i]*drive)*level;
  // The last few milliseconds go to nothing, so no sound ends in a click.
  const fade=Math.min(out.length,Math.round(.006*RATE));for(let i=0;i<fade;i++)out[out.length-1-i]*=i/fade;
  return out;
}
