import {SOUNDS} from './fight-sounds.js?v=1';
import {render,RATE} from './synth.js?v=1';
import {output,wake,soundOn,setSound} from '../js/v3/sound.js?v=3';

// The fight's voice. It plays through the city's own output, so one switch
// (remembered, the same one as in Act I) silences both, and the rain and the far
// tram carry on over a fight as they do over the street.
//
// Sound is never the reason a fight does not start: with no audio, or before the
// first touch (browsers allow none earlier), every call here does nothing.
export function createFightSound(){
  const buffers=new Map(),next=new Map(),wait=[],heard=[];let made=null;
  // A sound is worked out once, a few milliseconds each, one at a time between
  // frames; whatever is asked for before its turn is worked out there and then.
  function buffer(ctx,name,take){
    if(made!==ctx){buffers.clear();made=ctx;}const key=`${name}/${take}`;if(buffers.has(key))return buffers.get(key);
    const data=render(name,SOUNDS[name],take),b=ctx.createBuffer(1,data.length,RATE);b.copyToChannel(data,0);buffers.set(key,b);return b;
  }
  function prepare(){const job=wait.shift(),out=output();if(!job||!out)return;buffer(out.ctx,...job);setTimeout(prepare,24);}
  function start(){
    if(!soundOn())return;const first=made;wake();const out=output();
    if(out&&first!==out.ctx&&!wait.length){for(const [name,s] of Object.entries(SOUNDS))for(let i=0;i<(s.takes||1);i++)wait.push([name,i]);prepare();}
  }
  return {
    wake:start,
    get on(){return soundOn();},
    /** What was played, newest last: a gate has no ears. */
    get heard(){return heard;},
    toggle(){const on=setSound(!soundOn());if(on)start();return on;},
    /** `across` is where on the screen, -1 to 1; `level` a share of the usual. */
    play(name,{across=0,level=1}={}){
      const s=SOUNDS[name],out=output();if(!s||!out||out.ctx.state!=='running')return false;
      const n=next.get(name)||0,takes=s.takes||1;next.set(name,n+1);
      const {ctx,master}=out,from=ctx.createBufferSource(),gain=ctx.createGain();from.buffer=buffer(ctx,name,n%takes);
      // The same throw comes round again a little higher or lower.
      from.playbackRate.value=takes>1?1+((n*5)%7-3)*.018:1;gain.gain.value=level;from.connect(gain);
      if(ctx.createStereoPanner){const pan=ctx.createStereoPanner();pan.pan.value=Math.max(-1,Math.min(1,across))*.45;gain.connect(pan).connect(master);}else gain.connect(master);
      from.start();heard.push({name,across,level,at:performance.now()});if(heard.length>200)heard.shift();return true;
    },
  };
}
