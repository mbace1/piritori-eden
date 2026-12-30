// What the place does (v4.149, design/BATTLE_OPTIONS.md 3). One thing each, and
// always said before it happens. Pure: no pictures, no page.
//   street     The tram stands at the stop and goes at the end of round 1, then
//              every other round. Whoever is on the rails jumps clear and loses
//              their next turn, ours or theirs. Nobody is run over: with somebody
//              lying on the rails it rings and waits.
//   quay       The water comes up to the board. Shoved in, he is out of the
//              fight and climbs out behind us.
//   courtyard  The cellar steps. Shoved down them it is 2, past any guard, and
//              his next turn goes on climbing back up.
//   yard       The pit they stand in to mend cars. The same as the steps.
//   park       The old horse trough. It is 1, past any guard, and his next
//              turn goes on getting out of it.
// Nobody walks into any of them, and a shot goes over. They are where fights
// really stand (measured with tools/fight-balance.mjs: a quarter to a third of
// all turns have a rival who could be shoved in), not out at the edges.
// A fight carries the name of its ground (`config.ground`). One saved before
// this has none and plays as it did.
export const GROUND={
  // The tram is two squares wide, so the full cover that stood in its way stands one nearer.
  street:{rails:[4,5],first:1,every:2,cover:{'5,4':'5,3'}},
  quay:{pits:Object.fromEntries([0,1,2,3,4,5,6,7].map(y=>[`5,${y}`,'water']))},
  courtyard:{pits:{'2,6':'steps'}},
  yard:{pits:{'0,3':'pit'}},
  park:{pits:{'2,6':'trough'}},
};
/** What being shoved into each costs in health, and whether the next turn goes with it. */
export const FALL={water:{out:true},steps:{hp:2,lost:true},pit:{hp:2,lost:true},trough:{hp:1,lost:true}};
const xy=c=>c.split(',').map(Number);
/** The ground a battle starts with, or nothing for a fight that does not say where it is. */
export function groundOf(id){const g=Object.hasOwn(GROUND,id??'')?GROUND[id]:null;return g&&(g.rails?{id,rails:[...g.rails],leaves:g.first}:{id,pits:{...g.pits}});}
/** The cover of this ground: the same pieces in the same order, without what a pit replaces. */
export const groundCover=(id,cover)=>{const g=GROUND[id];return new Map([...cover].filter(([c])=>!g?.pits?.[c]).map(([c,v])=>[g?.cover?.[c]??c,v]));};
/** What there is to fall into on this square, or nothing. */
export const pitAt=(b,cell)=>b.place?.pits?.[cell]??null;
/** Can nobody stand here? */
export const shut=(b,cell)=>!!(b.cover?.get(cell)?.hardBlock||pitAt(b,cell));
/** Is there something to fall into right beside this square? */
export const byPit=(b,cell)=>{if(!b.place?.pits)return false;const [x,y]=xy(cell);return [[0,1],[1,0],[-1,0],[0,-1]].some(([dx,dy])=>pitAt(b,`${x+dx},${y+dy}`));};
/** The far end of the way out along the near row: F, or E where the water starts. */
export const lastExit=b=>'ABCDEF'[[5,4,3,2,1,0].find(x=>!shut(b,`${x},0`))];
export const onRails=(b,cell)=>!!b.place?.rails?.includes(xy(cell)[1]);
/** Does it go when this round ends? */
export const tramNow=b=>!!b.place?.rails&&b.round===b.place.leaves;
/** Whoever lies on the rails keeps it standing. */
export const lying=b=>b.place?.rails?b.players.concat(b.enemies).find(u=>!u.alive&&!u.evacuated&&!u.fled&&!u.waiting&&onRails(b,u.cell))??null:null;
/** The tram goes through: who jumps, and where to. It changes the battle it is given. */
export function sweep(b){
  const wait=lying(b);if(wait){b.place.leaves+=1;return {waits:wait.id,jumps:[]};}
  const all=b.players.concat(b.enemies).filter(u=>u.alive),jumps=[];
  for(const u of all.filter(u=>onRails(b,u.cell))){
    const [x,y]=xy(u.cell),taken=new Set(all.filter(v=>v!==u).map(v=>v.cell));let to=null,far=Infinity;
    for(let r=0;r<8;r++)for(let l=0;l<6;l++){const c=`${l},${r}`,d=Math.abs(l-x)+Math.abs(r-y);if(d>=far||onRails(b,c)||taken.has(c)||shut(b,c))continue;to=c;far=d;}
    jumps.push({id:u.id,from:u.cell,to});u.cell=to;u.lost='tram';
  }
  b.place.leaves+=GROUND[b.place.id].every;return {waits:null,jumps};
}
