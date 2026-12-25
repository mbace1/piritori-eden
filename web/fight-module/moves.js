// Recorded human motion for a fight, as whole-body poses (body-poses.js). One
// small file moves every body: art/v3/fight3d/moves.json, built from CC0 clips
// by web/tools/build-fight-moves.mjs. No drawing library here, so Godot can
// read the same file the same way.
import {mix} from './body-poses.js?v=3';
let table=null;
export const moves=()=>table;
export function useMoves(file){
  table={};for(const [name,m] of Object.entries(file.moves)){
    table[name]={fps:m.fps,seconds:(m.frames.length-1)/m.fps,poses:m.frames.map(list=>{const o={two:0,lie:0,hr:[0,0,0],c:[0,0,0],n:[0,0,0]};let i=0;for(const [k,n] of file.order){o[k]=list.slice(i,i+n);i+=n;}o.lf.push(0,0);o.rf.push(0,0);return o;})};
  }
  return table;
}
export async function loadMoves(url){if(table)return table;const r=await fetch(url);if(!r.ok)throw Error('Moves '+r.status);return useMoves(await r.json());}
/** The pose `seconds` into a move; `loop` goes round, otherwise it stops at the end. */
export function moveAt(name,seconds,loop=false){
  const m=table?.[name];if(!m)return null;const last=m.poses.length-1;let f=seconds*m.fps;
  f=loop?((f%last)+last)%last:Math.max(0,Math.min(last,f));const i=Math.min(last,Math.floor(f)),j=Math.min(last,i+1);return i===j?m.poses[i]:mix(m.poses[i],m.poses[j],f-i);
}

// ── What each action in a fight is played with ──────────────────────────────
// Pairs of [how far into the action, seconds into the recording]. The third
// from the left is the frame it lands on (blow.js LANDS), so whichever swing is
// played, it touches at the same moment.
const STRIKES={
  bat:[['bat-over',[[0,.02],[.17,.25],[.31,.31],[.44,.46],[.62,.62],[1,1.02]]],['bat-side',[[0,0],[.18,.17],[.31,.23],[.44,.35],[.62,.52],[1,1]]]],
  knife:[['stab',[[0,0],[.18,.15],[.31,.21],[.44,.32],[.62,.43],[1,.76]]],['stab-lunge',[[0,0],[.18,.36],[.31,.56],[.44,.74],[.62,.92],[1,1.25]]]],
  fists:[['punch',[[0,.04],[.18,.24],[.31,.36],[.44,.50],[.62,.62],[1,.82]]],['kick',[[0,0],[.18,.18],[.31,.30],[.44,.46],[.62,.60],[1,.91]]],['punch-low',[[0,0],[.18,.17],[.31,.28],[.44,.46],[.62,.60],[1,.92]]]],
};
const FALLS=['fall','fall-hard','fall-slow'],RUNS=2.62,WALKS=1.14;
const along=(line,t)=>{let i=0;while(i<line.length-2&&t>=line[i+1][0])i++;const [a,x]=line[i],[b,y]=line[i+1];return x+(y-x)*Math.max(0,Math.min(1,(t-a)/(b-a)));};
const add=(a,b,k)=>a.map((v,i)=>v+b[i]*k);
/** The recorded pose for what this actor is doing, or null when this action is
 *  a written one (body-poses.js) or the recordings never arrived. */
export function recorded(a){
  if(!table)return null;const t=Math.min(1,a.elapsed/a.duration),take=a.take??0;
  if(a.mode==='walk'){const runs=a.walkSpeed>1.75;return moveAt(runs?'run':'walk',a.elapsed*a.walkSpeed/(runs?RUNS:WALKS),true);}
  if(a.mode==='down'){const name=FALLS[take%FALLS.length];return moveAt(name,t*table[name].seconds);}
  if(a.mode==='stand')return moveAt('stand',t*table.stand.seconds);
  if(a.mode==='rise')return moveAt('rise',t*table.rise.seconds);
  if(a.mode==='idle'&&a.calm&&a.calm!=='easy'&&!(a.coverBlend>.001))return moveAt('idle',a.time,true);
  if(a.mode==='strike'){
    const list=STRIKES[a.kind]??STRIKES.fists,[name,line]=list[take%list.length],p=moveAt(name,along(line,t));if(a.kind!=='bat')return p;
    // The recordings swing with one hand. The other one goes on the bat too.
    return {...p,l:add(p.r,p.w,-.12),le:[.55,-.8,.1],two:1};
  }
  return null;
}
