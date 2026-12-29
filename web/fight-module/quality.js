// How sharp a fight is drawn, found by trying. A phone starts low, goes up a
// step while it keeps its frame rate, comes back down when it does not, and
// remembers the last step that held, so the next fight starts there.
//
// Pure: a number of pixels in, a number of pixels out. main.js owns the canvas.
export const STEPS=[650000,900000,1200000,1600000,2200000,3000000];
const KEY='piritori-fight-sharpness';
const START={touch:1,tablet:3,desktop:3},TOP={touch:4,tablet:5,desktop:5};
export function createQuality({touch=false,tablet=false,storage=null}={}){
  const kind=touch?tablet?'tablet':'touch':'desktop';let step=START[kind],top=TOP[kind],good=0,bad=0;
  try{const kept=storage?.getItem(KEY),n=Number(kept);if(kept!==null&&kept!==undefined&&Number.isInteger(n))step=Math.max(0,Math.min(top,n));}catch{}
  const keep=()=>{try{storage?.setItem(KEY,String(step));}catch{}};
  return {
    get step(){return step;},get pixels(){return STEPS[step];},
    /** One reading of the frame rate. Returns the new pixel budget when it has
     *  changed, otherwise null. Two slow readings go down, and that step is not
     *  tried again this visit; three steady ones go up. */
    sample(fps,target){
      if(fps<target*.74){good=0;if(++bad<2||!step)return null;bad=0;top=step-1;step--;keep();return STEPS[step];}
      bad=0;if(fps<target*.93){good=0;return null;}
      if(++good<3||step>=top)return null;good=0;step++;keep();return STEPS[step];
    },
    /** The graphics were lost: smallest picture, and no more trying today. */
    lost(){step=top=0;good=bad=0;keep();return STEPS[0];},
  };
}
