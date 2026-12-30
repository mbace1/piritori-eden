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
// How each ground is laid out (v4.150). Until then all five had the courtyard's
// seven pieces in the same squares, so a street was fought like a yard.
//   street     Barriers along both kerbs and nothing between them: whoever wants
//              to be across has to cross the rails.
//   quay       Stacks make a lane along the edge. It is the short way, and it is
//              the one where a shove ends in the water.
//   yard       A car up on blocks closes one side, pallets make the corners.
//   park       Open round the trough, with the benches facing it.
// `hard` fills a square (`as` when it is not the place's usual thing; `bare`
// when nothing loose stands on it), `low` stands on the line between two.
// Nobody starts, waits or arrives on a square of `hard`.
// A fight carries `config.lay`; one saved before this plays on the old squares.
export const LAY={
  street:{hard:[['3,2'],['5,3'],['5,6']],low:[['2,3','north'],['3,3','north'],['2,6','south'],['3,6','south']]},
  quay:{hard:[['3,3'],['3,6'],['0,5']],low:[['3,4','east'],['1,4','north'],['1,6','west'],['2,6','north']],target:'4,2'},
  yard:{hard:[['5,3',{as:'none',bare:true}],['5,4',{as:'wreck',bare:true}],['5,5',{as:'none',bare:true}],['2,6']],low:[['1,1','north'],['2,3','north'],['3,4','north']],target:'5,2'},
  park:{hard:[['0,3'],['5,3']],low:[['1,3','north'],['4,4','south'],['1,6','west'],['3,6','west']],target:'5,2'},
};
const laid=id=>new Map([...LAY[id].hard.map(([c,more])=>[c,{hardBlock:true,softBlock:false,propId:'lab-full',effect:'blocks movement and sight',...more}]),
  ...LAY[id].low.map(([c,edge])=>[c,{softBlock:true,hardBlock:false,edge,propId:'lab-partial',effect:'Facing edge: -25 percentage points gun accuracy; walk around'}])]);
/** Where a colleague lies or the lost kit is, when it is on the east side. */
export const eastOf=(id,lay)=>(lay&&LAY[id]?.target)||{street:'5,2',quay:'4,3'}[id]||'5,3';
/** What being shoved into each costs in health, and whether the next turn goes with it. */
export const FALL={water:{out:true},steps:{hp:2,lost:true},pit:{hp:2,lost:true},trough:{hp:1,lost:true}};
const xy=c=>c.split(',').map(Number);
/** The ground a battle starts with, or nothing for a fight that does not say where it is. */
export function groundOf(id,lay){const g=Object.hasOwn(GROUND,id??'')?GROUND[id]:null;return g&&(g.rails?{id,...(lay?{lay}:{}),rails:[...g.rails],leaves:g.first}:{id,...(lay?{lay}:{}),pits:{...g.pits}});}
/** The cover of this ground: the same pieces in the same order, without what a pit replaces. */
export const groundCover=(id,cover,lay)=>{const g=GROUND[id];if(lay&&LAY[id])return laid(id);return new Map([...cover].filter(([c])=>!g?.pits?.[c]).map(([c,v])=>[g?.cover?.[c]??c,v]));};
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
