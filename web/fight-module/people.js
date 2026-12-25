// Who is played by which body in a fight, and whether the new bodies are used
// at all. No drawing here: startup.js reads the switch before there is a
// canvas, and the tests read the casting in plain node.

/** Every body in art/v3/fight3d and how tall it stands, in metres
 *  (web/tools/build-fight-people.mjs builds them; web/test/fight-people.mjs
 *  holds the two lists together). */
export const BODIES={'hired-b':1.80,hired:1.78,driver:1.80,runner:1.72,fixer:1.70,watcher:1.74,muscle:1.90,enforcer:1.92,bruiser:1.88,raver:1.82};
export const heightOf=name=>BODIES[name]??1.8;

// ── The switch ──────────────────────────────────────────────────────────────
// Owner, 2026-10-02: "Stand ins should be the only characters used until others
// are proven to work." Owner, 2026-12-24: "C19 was meant to be replaced with
// better 3d, upgrades all around." So the new fight is what opens, and the old
// one stays for that browser with ?people=old (the VIEW panel has the button);
// ?people=new comes back. A fight whose bodies will not load is still played by
// the stand-ins (main.js).
export const PEOPLE_KEY='piritori-people';
export function newPeople(search=globalThis.location?.search??'',storage=storageOf()){
  const asked=new URLSearchParams(search).get('people');
  if(asked==='new'||asked==='old'){try{storage?.setItem(PEOPLE_KEY,asked);}catch{}return asked==='new';}
  try{return storage?.getItem(PEOPLE_KEY)!=='old';}catch{return true;}
}
function storageOf(){try{return globalThis.localStorage??null;}catch{return null;}}

// ── The casting ─────────────────────────────────────────────────────────────
// Appearance follows the FIRST aptitude (COMBAT.md §9.12), the same rule Act I
// draws its people by. Names, stats and gear never choose a body.
const LOOK={runner:'runner',watcher:'watcher',fixer:'fixer',driver:'driver',muscle:'muscle',local:'hired',
  courier:'runner',spotter:'watcher',shooter:'fixer',anchor:'driver',bruiser:'muscle',blade:'hired-b'};
const CREW=['hired','driver','runner','watcher','fixer','muscle','hired-b'],HEAVY=['bruiser','enforcer','muscle'],LIGHT=['raver','hired-b','hired'];
// Aatami has no 3D body of his own yet. This one only stands in for him.
const LEAD='hired';
// A door's people keep their faces whatever block the door is on, so the one
// you meet is the one you fight: opp-door-15-sale-park-bench-2 is the same man
// on block 18.
const hash=text=>[...String(text).replace(/^opp-door-\d+-/,'opp-door-')].reduce((h,c)=>Math.imul(h^c.charCodeAt(0),16777619)>>>0,2166136261);
const turned=(list,seed)=>list.map((_,i)=>list[(i+seed)%list.length]);
/** A body for everybody in the fight: `{crew, rivals, lead}` → Map(id → body).
 *  Nobody shares a body while there is one left, and a crew member keeps theirs
 *  whoever they are sent out with, because the whole crew is cast, not the trio. */
export function castFight({crew=[],rivals=[],lead=null}){
  const cast=new Map(),taken=new Set();
  const give=(id,wants)=>{const body=wants.find(b=>!taken.has(b))??wants[0];cast.set(id,body);taken.add(body);};
  const first=[...crew].sort((a,b)=>(b.id===lead)-(a.id===lead)),later=[];
  for(const p of first){const want=p.id===lead?LEAD:LOOK[p.aptitudes?.[0]]??LOOK[p.role];if(want&&!taken.has(want))give(p.id,[want]);else later.push(p);}
  for(const p of later)give(p.id,turned(CREW,hash(p.id)));
  const heavy=r=>r.tough||['muscle','enforcer'].includes(r.role);
  // The heavies choose first, so a boss is never left with the last thin coat.
  for(const r of [...rivals].sort((a,b)=>heavy(b)-heavy(a)))give(r.id,heavy(r)?[...turned(HEAVY.slice(0,2),hash(r.id)),...HEAVY.slice(2),...LIGHT]:[...turned(LIGHT.slice(0,2),hash(r.id)),...LIGHT.slice(2),...HEAVY,...CREW]);
  return cast;
}
// What somebody has in their hand, from the kit's name.
export const heldKind=equipment=>{const e=equipment||'';return e.includes('handgun')?'gun':e==='folding-knife'?'knife':!e||/fist|unarmed|none/.test(e)?'fists':'bat';};
