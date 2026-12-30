// Night Shift places as data (design/C19_LEVEL_PASS.md): the runs of wall,
// the buildings behind them, what hangs on them and what stands in the open.
// Pure, with no three.js, so test/level-layout.mjs can hold every join in bare
// node; locations.js builds exactly this and nothing else.

// Measured off kallio-kit-v02.glb in the browser, 2026-10-24. A façade bay is
// a 1.03 m slab: its face is 0.66 in front of its origin and its back 0.37
// behind. Modules in a run overlap by 4 cm, which hides the seam.
export const WIDTH={facade_bay:3.12,facade_bay_b:3.12,archway:3.28,service_bay:4,low_wall:1.2};
export const FACE=.66,BACK=.37,OVERLAP=.04;
// Ground footprints [x0,x1,z0,z1] in each motif's own frame: what stands
// below 2 m, measured the same way (a shed's awning is overhead, not ground). A service bay is a whole shed, not a slab, so its run's ends
// need no building behind them.
export const FOOT={facade_bay:[-1.56,1.56,-.37,.66],facade_bay_b:[-1.56,1.56,-.37,.66],archway:[-1.64,1.64,-3.73,.9],service_bay:[-2,2,-.32,.58],
  planter:[-1.02,1.19,-1.04,1],low_wall:[-.6,.6,-.13,.13],container:[-.5,.5,-.5,.53],pallets:[-.54,.54,-.45,.45],bicycle:[-.87,.87,-.18,.18],drain:[-.43,.43,-.25,.25]};
// A low wall stands on its own like a shed (v4.91: a yard's boundary wall).
export const VOLUME=new Set(['service_bay','low_wall']);
/** A motif's footprint on the ground, as an axis-aligned box in the world. */
export function footprint(name,x,z,rotation=0){
  const [x0,x1,z0,z1]=FOOT[name],c=Math.cos(rotation),s=Math.sin(rotation),xs=[],zs=[];
  for(const lx of [x0,x1])for(const lz of [z0,z1]){xs.push(x+lx*c+lz*s);zs.push(z-lx*s+lz*c);}
  return [Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs)];
}

// A run's direction is its rotation's local +x and its face is local +z.
export const axis=rotation=>[Math.cos(rotation),-Math.sin(rotation)];
export const facing=rotation=>[Math.sin(rotation),Math.cos(rotation)];

/** Where each module of a run stands, and where the run ends. */
export function lay(run){
  const [ax,az]=axis(run.rotation);let s=0;const placed=[];
  for(const name of run.modules){const w=WIDTH[name];placed.push({name,x:run.x+ax*(s+w/2),z:run.z+az*(s+w/2),rotation:run.rotation,from:s,to:s+w});s+=w-OVERLAP;}
  const length=s+OVERLAP;
  return {placed,length,end:[run.x+ax*length,run.z+az*length]};
}

// What every place shares: litter, bicycles, the drain and the planters,
// none of them standing in a wall or on the board.
const COMMON={
  planters:[[-4.7,4.3,Math.PI/2],[5.2,4.0,Math.PI/2],[3.0,-5.8,0]],
  litter:[[-5.7,4.9],[-5.5,1],[-5.4,-2.9],[5.7,3.8],[4.0,-6.4],[-2.5,-6.8]],
  common:[['bicycle',-4.8,0,-6.25,.14],['bicycle',-3.7,0,-6.35,-.08],['drain',4.2,0,2.9,0]],
};

// What people hide behind, place by place (v4.121): `hard` fills a square and
// stops a shot, `low` stands on the line between two. The rules say where cover
// is; this only says what it is there. `bin` and `wall` are the kit's own, the
// rest are things.js, after the drawings of the same places.
export const COVER={
  courtyard:{hard:['bin','fridge'],low:['logs','wall']},
  street:{hard:['cabinet','sandbag'],low:['barrier']},
  yard:{hard:['kegs','crates'],low:['pallet']},
  quay:{hard:['crates','spool'],low:['sleepers']},
  park:{hard:['podium','cabinet'],low:['seat']},
};
// What there is to fall into, by what the rules call it (fight-module/ground.js,
// v4.149). The water has no thing of its own: it is where the quay stops.
export const PITS={steps:'cellar',pit:'workpit',trough:'basin'};
// What stands loose on top of the full cover, in the order the cover comes
// (v4.148). The rules only know that something is there.
export const LOOSE={courtyard:['beercase','pot','bucket'],street:['bundle','beercase','bucket'],yard:['beercase','bucket','keg'],quay:['bucket','beercase','keg'],park:['pot','bundle','beercase']};
export const LOOSE_NAME={beercase:'beer crate',pot:'flower pot',bucket:'paint bucket',bundle:'bundle of papers',keg:'keg'};
/** Which loose thing belongs on which square of full cover: Map(cell → kind). */
export const looseThings=(place,cover)=>{const kinds=LOOSE[place]??LOOSE.courtyard;return new Map([...cover].filter(([,v])=>v.hardBlock&&!v.bare).map(([cell],i)=>[cell,kinds[i%kinds.length]]));};
/** Which thing stands for each piece of cover: [name,cell,edge|null], taking
 *  turns so that no two the same stand next to each other. */
export function dress(place,cover){
  const kinds=COVER[place]??COVER.courtyard,turn={hard:0,low:0};
  return [...cover].filter(([,v])=>v.as!=='none').map(([cell,v])=>{if(v.as)return [v.as,cell,null];const k=v.hardBlock?'hard':'low',names=kinds[k];return [names[turn[k]++%names.length],cell,v.hardBlock?null:v.edge];});
}

const bays=n=>Array.from({length:n},(_,i)=>i%2?'facade_bay_b':'facade_bay');

// Every place's own lights (v4.87, V3): `signs` are [text, run, x, y, z,
// rotation, colour, width, blade, flicker], each on a wall of `run` (a shed's
// hangs from its awning's edge, which covers the wall above the door) and
// lifted with it. Fictional 2003 Kallio businesses; Tokon Ramen is Toko's own.
// `aftermath` (V4) is where earlier fights leave their marks, all off the
// board: `tape` [run, x0, z0, x1, z1, y] across a way in, `glass` patches and
// a `stain` (outing.js `placeMarks` says which).
export const LAYOUTS={
  // A closed courtyard (courtyard-prototype-v05): the back wall with its
  // passage at x 0, the left wing butting into it, and on the right a return
  // stepping forward into a wing. Each run starts where another's face stops.
  // Three buildings, three plasters (`tint`, a multiplier on the kit's own):
  // one colour for every wall read as one building cut into modules.
  courtyard:{
    runs:[
      {id:'back',x:-13.96,z:-7.7,rotation:0,modules:[...bays(4),'archway','facade_bay_b'],tint:[1.22,.98,.58],
        hangs:[['balcony',-6.24,3.7,-7.2,0],['balcony',3.16,3.7,-7.2,0],['bike_rack',-4.5,0,-6.5,0]]},
      {id:'left',x:-6.4,z:5.32,rotation:Math.PI/2,modules:['facade_bay_b','facade_bay','facade_bay_b','facade_bay'],tint:[.76,1.02,.88],
        hangs:[['vent',-5.9,1.3,-3,Math.PI/2]]},
      // The left building's street front: its end faced the camera as 8 m of
      // blank plaster. `with` makes it part of the left building, so the
      // cutaway lifts the two together and neither is left standing alone.
      {id:'left_end',x:-15.02,z:5.69,rotation:0,modules:bays(3),with:'left'},
      {id:'wing',x:4.72,z:-4.58,rotation:0,modules:bays(5),tint:[1.2,.74,.64],
        hangs:[['balcony',9.36,3.7,-4.08,0],['balcony',15.52,3.7,-4.08,0]]},
      // One bay of the wing's building: seen from behind it stood alone once
      // the wing was lifted, so it goes with the wing.
      {id:'return',x:5.38,z:-7.04,rotation:-Math.PI/2,modules:['facade_bay_b'],with:'wing'},
    ],
    // Where two runs meet: `a`'s end (or start) sits on `b`'s face plane.
    joins:[
      {run:'left',at:'end',onto:'back'},
      {run:'left_end',at:'end',onto:'left'},
      {run:'return',at:'start',onto:'back',plane:'face'},
      {run:'back',at:'end',onto:'return'},
      {run:'wing',at:'start',onto:'return'},
    ],
    // The buildings behind the façades: [x0,x1,z0,z1,y0,y1], a roof ridge or
    // none. The passage stays open under a bridge; a filler closes the roof
    // behind the inner corner and stone piers cover the outer ones. The back
    // is one building with one roof line, the bridge over the passage too.
    blocks:[
      {run:'back',box:[-17,-1.64,-16,-8.05,0,6.3],ridge:'x'},
      {run:'back',box:[1.64,5.75,-16,-8.05,0,6.3],ridge:'x'},
      {run:'back',box:[-1.64,1.64,-16,-8.05,3.5,6.3],ridge:'x'},
      {run:'left',box:[-15,-6.75,-16,5.32,0,6.3],ridge:'z'},
      {run:'left',box:[-6.8,-5.68,5.33,6.41,0,6.55],ridge:null,stone:true},
      {run:'wing',box:[4.7,5.75,-8.07,-7.04,0,6.3],ridge:null},
      {run:'wing',box:[5.73,21.5,-16,-4.93,0,6.3],ridge:'x'},
      {run:'wing',box:[4.66,5.79,-5.01,-3.86,0,6.55],ridge:null,stone:true},
    ],
    // The passage's own lamp, seen from the yard (night3d/night.js).
    arch:[0,2.75,-10.4],
    lamps:[[-4.6,3.2,-7.1,0,'back'],[3.4,3.2,-7.1,0,'back'],[-5.9,3.6,1.1,Math.PI/2,'left']],
    props:[['pallets',5.8,0,2.4,0],['container',-5.25,0,2.15,0],['container',-5.25,0,3.3,0]],
    things:[['crates',-4.95,-5.3,.2],['tyres',5.5,1.0,0]],
    signs:[['BAARI','back',0,3.3,-6.42,0,'#ff4f8b',2,false,true],['KAHVILA','wing',7.82,2.7,-3.27,Math.PI/2,'#4fe3ff',1.15,true,false]],
    aftermath:{tape:['back',-1.25,-6.4,1.25,-6.4,1],glass:[[4.3,1.4],[-4.3,-3]],stain:[4.2,-2.6]},
    ...COMMON,
  },
  // A Kallio tram street (layer 6), duplicated from the park's municipal
  // street: a row of tenements with a porttikongi on the far pavement, and
  // the board standing on the road with the tram track across it. A tram
  // waits beside the board; the near side is lifted away like every set.
  street:{
    // v4.91: the street has two sides. Across the tracks, past the far
    // pavement, a shorter row faces the board; from the usual camera it faces
    // away, so the cutaway leaves its plinth, and turned round it closes the
    // view that used to end in black.
    runs:[{id:'row',x:-21.64,z:-7.7,rotation:0,modules:[...bays(5),'archway',...bays(9)],
      hangs:[['balcony',-13.92,3.7,-7.2,0],['balcony',1.64,3.7,-7.2,0],['balcony',10.88,3.7,-7.2,0],['bike_rack',-11.2,0,-6.5,0]]},
      {id:'across',x:9.24,z:9,rotation:Math.PI,modules:bays(6),tint:[.86,.96,1.08]}],
    joins:[],
    blocks:[
      {run:'row',box:[-21.64,-6.24,-16,-8.05,0,6.3],ridge:'x'},
      {run:'row',box:[-2.96,24.76,-16,-8.05,0,6.3],ridge:'x'},
      {run:'row',box:[-6.24,-2.96,-16,-8.05,3.5,6.3],ridge:null},
      {run:'across',box:[-9.28,9.24,9.37,17,0,6.3],ridge:'x'},
    ],
    road:{z0:-5.2,z1:2.6},rails:[-1.17],tram:{x:9.4,z:-1.17},rear:[-4.6,2.5,-8],
    // The kiosk that is open when nothing else is, and the telephone box beside it.
    things:[['kiosk',1.15,-6.15,0],['booth',-1.75,-6.2,0],['car',-7.25,-4.2,0],['bollard',-2.6,-5.45,0],['bollard',3.1,-5.45,0],['bollard',4.4,-5.45,0],['bollard',5.7,-5.45,0]],sight:[1.15,1.7,-5.6],
    // At night the passage is lit, and the waiting tram's headlamps lie across the road.
    arch:[-4.6,2.75,-10.4],archTo:[-.4,-.4,.4],
    beams:[{at:[5.70,.86,-.51],to:[-5,0,.33],color:0xffe0ad,power:150,angle:.52,shadow:true,halo:1.9},{at:[1.15,2.0,-5.1],to:[1.0,-.2,-1.2],color:0xffbe74,power:120,angle:.95,halo:2.6,haze:.3},{at:[3.6,3.3,-5.7],to:[2.2,-.4,-.6],color:0xff2f58,power:80,angle:.80},{at:[-1.75,2.1,-5.5],to:[-2.6,-.4,-1.6],color:0x2fe0b0,power:90,angle:.85}],
    lamps:[[13.96,3.2,-7.1,0,'row','dim'],[4.72,3.2,-7.1,0,'row','dim'],[-7.76,3.2,-7.1,0,'row']],
    props:[['container',-9.4,0,-6.4,0],['container',-8.3,0,-6.4,0]],
    signs:[['PANTTI','row',-6.24,2.7,-6.39,Math.PI/2,'#ffcf4a',1.15,true,true],['TOKON RAMEN','row',3.2,2.7,-6.39,Math.PI/2,'#ff3b4e',1.15,true,false],
      ['KEBAB PIZZA','row',9.36,2.7,-6.39,Math.PI/2,'#ff7a2e',1.15,true,false],['PELIT','row',15.52,2.7,-6.39,Math.PI/2,'#5dff9a',1.15,true,false]],
    aftermath:{tape:['row',-5.85,-6.4,-3.35,-6.4,1],glass:[[4.5,.8],[-4.6,-3.6]],stain:[-4.2,1.6]},
    ...COMMON,
    planters:[[-4.7,4.3,Math.PI/2],[5.2,4.0,Math.PI/2]],
  },
  // The yard: sheds along the back, two down the left, and the tenement row
  // behind the sheds with its building. v4.91: a brick yard wall, two courses
  // high (`stack`), closes the open right and front, the front with a gate
  // over the way out (the exit row is the board's +z edge). A wall that low
  // never needs lifting (`low`), so the cutaway leaves it standing.
  yard:{
    runs:[
      {id:'sheds',x:-9,z:-8.4,rotation:0,modules:Array(6).fill('service_bay'),hangs:[['bike_rack',-5.4,0,-6.5,0]]},
      {id:'side',x:-7,z:1.2,rotation:Math.PI/2,modules:['service_bay','service_bay']},
      {id:'far',x:-11.6,z:-13,rotation:0,modules:bays(8)},
      {id:'wall_right',x:8.2,z:-7.4,rotation:-Math.PI/2,modules:Array(14).fill('low_wall'),low:true,stack:2},
      {id:'wall_gate_r',x:8.2,z:8.5,rotation:Math.PI,modules:Array(4).fill('low_wall'),low:true,stack:2},
      {id:'wall_gate_l',x:-3.6,z:8.5,rotation:Math.PI,modules:Array(3).fill('low_wall'),low:true,stack:2},
      {id:'wall_left',x:-7,z:8.5,rotation:Math.PI/2,modules:Array(6).fill('low_wall'),low:true,stack:2},
      // v4.95: the yard is not the edge of the city. Across a lane on the left
      // the next block faces it, so the usual camera, looking past the yard
      // wall, finds lit windows rather than black ground. (A row across the
      // street in front was tried and cut: from the usual camera the cutaway
      // lifts it and its plinths fall below the frame, for 55k triangles.)
      {id:'lane_left',x:-11.4,z:10,rotation:Math.PI/2,modules:bays(6),tint:[.92,.98,1.06]},
    ],
    joins:[],
    blocks:[{run:'far',box:[-11.6,13.08,-21.5,-13.35,0,6.3],ridge:'x'},
      {run:'lane_left',box:[-19,-11.75,-8.53,10,0,6.3],ridge:'z'}],
    lamps:[[-4.5,3.2,-7.4,0,'sheds'],[4,3.2,-7.4,0,'sheds','dim'],[-6.4,3.2,.4,Math.PI/2,'side'],[-10.8,3.2,4.6,Math.PI/2,'lane_left','dim']],
    // At night: the workshop's own work lamp, out over the yard. The way out is between the sheds.
    beams:[{at:[.92,3.05,-6.35],to:[-.7,-.4,2.6],color:0xc8f0b4,power:125,angle:.66,shadow:true,halo:2.0,haze:.16}],fire:[-3.95,.86,-3.1],
    out:[[-5.6,-7.05],[-10.5,-7.15]],
    // The workshop is open: a car half in, half out of the light.
    bay:[.92,-7.80],sight:[.92,1.5,-7.6],
    props:[['pallets',-5.8,0,2.4,0],['pallets',-5.8,.5,2.4,0],['container',6.5,0,-4.6,0]],
    things:[['drum',-3.95,-3.1,.4],['tyres',-.75,-7.2,0],['barrels',3.1,-7.0,.1],['kegs',-5.7,-1.2,0],['crates',-5.75,-2.4,.3]],
    signs:[['KORJAAMO','sheds',.92,2.45,-6.55,0,'#9fd8ff',1.7,false,false]],
    aftermath:{tape:['sheds',3.65,-7.45,6.1,-7.45,1],glass:[[4.4,-3.9],[-4.5,1.2]],stain:[4.3,2]},
    ...COMMON,
  },
  // The quay (layer 7) after the Sörnäinen docks plate. v4.121: it is a corner of
  // the harbour now. The water is behind the board as well as to the right of it,
  // so a phone, which only sees straight up the board, sees it too; and a tug
  // lies along the back with its lights on. The sheds keep the land side.
  quay:{
    runs:[
      {id:'sheds',x:-13.1,z:-8.4,rotation:0,modules:Array(2).fill('service_bay')},
      {id:'side',x:-7,z:1.2,rotation:Math.PI/2,modules:['service_bay','service_bay']},
      {id:'far',x:-14.45,z:-13,rotation:0,modules:bays(3)},
      // v4.91: the yard's brick wall, on the land sides only, a gate over the way out.
      {id:'wall_gate_l',x:-3.6,z:8.5,rotation:Math.PI,modules:Array(3).fill('low_wall'),low:true,stack:2},
      {id:'wall_left',x:-7,z:8.5,rotation:Math.PI/2,modules:Array(6).fill('low_wall'),low:true,stack:2},
    ],
    joins:[],
    blocks:[{run:'far',box:[-14.45,-5.18,-21.5,-13.35,0,6.3],ridge:'x'}],
    // The ground, in two pieces round the corner of water: `back` is where it
    // stops behind the board, `side` where the land goes on past it.
    // v4.149: the water comes up to the board. It takes the squares F1 to F8,
    // and whoever is shoved over the edge is in it.
    floor:[-23,2.55,-6.3,25],floorMore:[[-23,-5,-25,-6.3]],
    quay:{edge:2.55,back:-6.3,side:-5,z0:-30,z1:22,bollards:[-3.51,0,3.51,7.02],bollardsBack:[-3.9,.4],rails:[6.2],posts:[[2.25,-5.25]],tug:[1.3,-8.45],name:'ONNI',pier:[14.5,44,-40,30],sky:-46},
    // Leaves fall on the land.
    leaves:[2.2,3.4],
    sight:[.9,1.7,-7.4],
    rear:[-6,2.5,-7.1],
    lamps:[[-7.4,3.2,-7.4,0,'sheds'],[-6.4,3.2,-3.4,Math.PI/2,'side'],[-6.4,3.2,.4,Math.PI/2,'side']],
    // At night the tug's deck lamp shines in over the board, cold off the water,
    // and the lamp on the shed answers it, warm from the land.
    beams:[{at:[1.2,4.2,-6.9],to:[-.2,-.3,1.6],color:0xbfe0ff,power:210,angle:.66,shadow:true,halo:2.0},{at:[-4.9,3.05,-1.4],to:[1.8,-.4,.6],color:0xffb765,power:130,angle:.70,halo:2.2}],
    out:[[-4.7,-5.4],[-5.8,-7.05],[-10.5,-7.15]],
    props:[['pallets',-5.8,0,2.4,0],['pallets',-5.8,.5,2.4,0]],
    things:[['tyres',-5.4,-4.3,0],['spool',-5.6,-.5,.3]],
    signs:[['VARASTO 7','side',-5.15,2.45,-1.4,Math.PI/2,'#e8f2ff',1.7,false,false]],
    aftermath:{tape:['sheds',-8.6,-7.45,-6.2,-7.45,1],glass:[[-4.6,1.4],[1.2,5.7]],stain:[-4.4,-3.3]},
    ...COMMON,
    planters:[],
    litter:[[-5.7,4.9],[-5.5,1.2],[-1.6,-5.3],[1.5,5.4]],
    common:[['drain',-4.4,0,4.0,0]],
  },
};
