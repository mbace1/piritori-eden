// How each thing in a hand hits, as numbers: how long the swing is, how near you
// have to stand, what the other one does about it, and what it sounds like. A bat
// and a pipe used to be one weapon in two shapes. Nothing here is a rule: the
// rules (tactics.js) have already said who was hit and for how much. No drawing
// library, so Godot can read the same table.
//
// `takes` are the swings of one weapon, played in turn: [recording, pairs of (how
// far into the action, seconds into the recording), where it lands, its own
// sound, its own distance]. The pair at .44 is the frame it touches (blow.js LANDS).
const OVER=[[0,.02],[.17,.25],[.31,.31],[.44,.46],[.62,.62],[1,1.02]],SIDE=[[0,0],[.18,.17],[.31,.23],[.44,.35],[.62,.52],[1,1]];
const STAB=[[0,0],[.18,.15],[.31,.21],[.44,.32],[.62,.43],[1,.76]],LUNGE=[[0,0],[.18,.36],[.31,.56],[.44,.74],[.62,.92],[1,1.25]];
const PUNCH=[[0,.04],[.18,.24],[.31,.36],[.44,.50],[.62,.62],[1,.82]],KICK=[[0,0],[.18,.18],[.31,.30],[.44,.46],[.62,.60],[1,.91]],LOW=[[0,0],[.18,.17],[.31,.28],[.44,.46],[.62,.60],[1,.92]];

export const WAYS={
  // Two hands, slow, and it moves whoever it hits.
  bat:{swing:1.08,reach:1.12,two:1,held:.17,shoved:.30,jolt:.85,mark:'big',size:.34,air:'swing-bat',hit:'hit-bat',takes:[['bat-over',OVER,'head'],['bat-side',SIDE,'side']]},
  // One hand, quicker, and steel rings.
  steel:{swing:.86,reach:1.02,held:.11,shoved:.16,jolt:.55,mark:'star',size:.25,air:'swing-stick',hit:'hit-steel',takes:[['bat-side',SIDE,'side'],['bat-over',OVER,'head']]},
  baton:{swing:.80,reach:1.00,held:.09,shoved:.14,jolt:.5,mark:'star',size:.23,air:'swing-stick',hit:'hit-baton',takes:[['bat-over',OVER,'head'],['bat-side',SIDE,'side']]},
  // Goes round whoever is in front: long, loose, and it is never one sound.
  chain:{swing:1.02,reach:1.62,held:.08,shoved:.12,jolt:.5,mark:'lash',size:.27,air:'swing-chain',hit:'hit-chain',takes:[['bat-side',SIDE,'side'],['bat-over',OVER,'head']]},
  // Short and close. Hardly a pause, hardly a push: a line, and he folds.
  knife:{swing:.70,reach:.96,held:.06,shoved:.05,jolt:.3,mark:'cut',size:.30,air:'swing-knife',hit:'hit-knife',takes:[['stab',STAB,'gut'],['stab-lunge',LUNGE,'gut']]},
  fists:{swing:.78,reach:1.00,held:.09,shoved:.14,jolt:.45,mark:'thump',size:.22,air:'swing-fists',hit:'hit-fists',takes:[['punch',PUNCH,'face',null,.86],['kick',KICK,'gut','hit-kick',1.10],['punch-low',LOW,'gut',null,1.16]]},
};
const OF={'baseball-bat':'bat',pipe:'steel','tire-iron':'steel',baton:'baton',chain:'chain','folding-knife':'knife'};
export const wayName=(equipment,kind)=>OF[equipment]??(kind==='bat'||kind==='knife'?kind:'fists');
export const wayOf=a=>WAYS[wayName(a?.unit?.equipment,a?.kind)];
/** The swing an actor is in the middle of. */
export const takeOf=a=>{const w=wayOf(a),[clip,line,where,sound,reach]=w.takes[(a.take??0)%w.takes.length];return {clip,line,where,hit:sound??w.hit,reach:reach??w.reach};};
/** The one they will start next: body.js counts up as a swing begins. */
export const nextTake=a=>takeOf({unit:a.unit,kind:a.kind,take:(a.take??0)+1});
// How high up a body each of them lands, and which recorded fall goes with it.
export const HEIGHT={head:.86,face:.89,side:.68,gut:.60};
export const FALL={head:'fall-hard',face:'fall',side:'fall',gut:'fall-slow'};
