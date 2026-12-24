// Wet cobbles, made once when a place loads: running rows of worn stones, each
// one pillowed and tipped a little its own way. The tipping is what breaks a
// lamp's reflection into the long glittering streak a wet street has.
//
// Pure numbers in, bytes out; floor.js turns them into a texture.
const hash=(x,y,s)=>{let h=Math.imul(x*374761393+y*668265263+s*1274126177,1);h=Math.imul(h^h>>>13,1274126177);return ((h^h>>>16)>>>0)/4294967296;};
const smooth=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t);};
/** RGBA bytes for a square tile of paving: R,G the way the stone leans, B its
 *  height (0 in a joint), A its own shade. Rows and columns wrap, so it tiles. */
export function cobbles(size=1024,rows=16,cols=12){
  const height=new Float32Array(size*size),shade=new Float32Array(size*size),lean=new Float32Array(size*size*2),out=new Uint8Array(size*size*4);
  const wrap=(n,m)=>((n%m)+m)%m;
  for(let y=0;y<size;y++){
    const v=y/size*rows,row0=Math.floor(v);
    for(let x=0;x<size;x++){
      const u=x/size*cols,wob=.10*Math.sin((x/size)*Math.PI*2*3+row0*1.7),vv=v+wob*.35;let r=Math.floor(vv),fv=vv-r;r=wrap(r,rows);
      const shift=(r%2)*.5+hash(0,r,5)*.22,uu=u+shift;let c=Math.floor(uu),fu=uu-c;c=wrap(c,cols);
      // Each stone's own edges, so no two joints line up.
      const l=.05+hash(c,r,1)*.045,rt=.05+hash(c+1===cols?0:c+1,r,1)*.045,t=.055+hash(c,r,2)*.05,b=.055+hash(c,r,3)*.05;
      const dx=Math.min((fu-l)*1.33,(1-rt-fu)*1.33),dy=Math.min(fv-t,1-b-fv),corner=Math.min(dx,dy)-.055*Math.max(0,1-Math.abs(dx-dy)*7);
      const top=smooth(-.012,.13,corner),grain=(hash(x>>1,y>>1,9)-.5)*.045+(hash(x>>3,y>>3,11)-.5)*.05;
      const i=y*size+x;height[i]=top*(.80+hash(c,r,4)*.20)+grain*top;shade[i]=corner>-.004?hash(c,r,6)*(.86+.28*hash(x>>2,y>>2,12)):0;
      lean[i*2]=top*(hash(c,r,7)-.5);lean[i*2+1]=top*(hash(c,r,8)-.5);
    }
  }
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const i=y*size+x,h=(a,b)=>height[wrap(b,size)*size+wrap(a,size)];
    const nx=(h(x-1,y)-h(x+1,y))*2.1+lean[i*2]*.42,ny=(h(x,y-1)-h(x,y+1))*2.1+lean[i*2+1]*.42;
    out[i*4]=Math.max(0,Math.min(255,127.5+nx*127));out[i*4+1]=Math.max(0,Math.min(255,127.5+ny*127));out[i*4+2]=Math.max(0,Math.min(255,height[i]*255));out[i*4+3]=Math.max(1,Math.min(255,shade[i]*254+1));
  }
  return out;
}
