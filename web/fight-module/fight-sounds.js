// What a Night Shift fight sounds like, as numbers (synth.js says what each
// word means). Wet paving between tall houses, 2003: dull weight, little
// brightness, and only the gun is loud. Both builds play this one table.
//
// Names are what happened, not what it is made of. `takes` is how many
// different throws of the same sound exist, so four steps are not one step four
// times. Loudness is set by ear-free measurement in `test/fight-sound.mjs`: the
// shot above everything, a hit above a guard, a guard above a step.
const YARD=[[.058,.30,3000],[.097,.23,2300],[.163,.16,1500],[.251,.10,1000],[.352,.06,700]];

export const SOUNDS={
  // ── Swings: air first. The loudest moment is `lead` seconds in, on contact.
  'swing-bat':{lead:.15,level:.42,layers:[{noise:[180,900],to:[520,2400],rise:.15,for:.13,level:1.2},{noise:[90,320],rise:.13,for:.12,level:.9}]},
  'swing-knife':{lead:.08,level:.26,layers:[{noise:[1700,5200],to:[2600,8200],rise:.08,for:.07,level:1.2},{noise:[300,1100],rise:.06,for:.10,level:.6}]},
  'swing-fists':{lead:.10,level:.28,layers:[{noise:[260,1300],to:[420,1900],rise:.10,for:.08,level:1.1},{noise:[90,260],rise:.08,for:.08,level:.6}]},
  'swing-stick':{lead:.10,level:.32,layers:[{noise:[420,2100],to:[900,3800],rise:.10,for:.09,level:1.2},{noise:[140,520],rise:.09,for:.09,level:.6}]},
  // Links running out one after another, and the air behind them.
  'swing-chain':{lead:.17,level:.36,layers:[{noise:[300,1500],to:[700,3000],rise:.17,for:.10,level:1.1},...[.03,.07,.105,.135,.16].map((at,i)=>({noise:[3000+i*350,8200],at,for:.016,level:.20+i*.06}))]},

  // ── It lands on a body: a crack you hear, a weight you feel, cloth after it.
  'hit-bat':{takes:2,drive:1.8,level:.90,layers:[
    {noise:[1400,6200],for:.026,level:.80},{tone:[430,300],wave:'triangle',for:.10,level:.62},{tone:[1130,980],for:.030,level:.18},
    {tone:[190,52],glide:.09,for:.24,level:.85},{noise:[260,1500],for:.12,level:1.25},{noise:[220,1500],at:.03,rise:.02,for:.18,level:.24}]},
  // Steel: a ring over the weight.
  'hit-steel':{takes:2,drive:1.5,level:.84,layers:[
    {noise:[1800,7000],for:.022,level:.80},{tone:[1480,1440],for:.26,level:.20},{tone:[2370,2330],for:.16,level:.10},{tone:[350,170],glide:.06,for:.09,level:.50},{tone:[175,58],glide:.07,for:.17,level:.72},{noise:[260,1500],for:.10,level:1.05},{noise:[240,1500],at:.03,rise:.02,for:.15,level:.22}]},
  // Hard rubber: short and dead.
  'hit-baton':{takes:2,drive:1.7,level:.82,layers:[
    {noise:[900,4200],for:.020,level:.90},{tone:[520,300],wave:'triangle',glide:.03,for:.06,level:.70},{tone:[180,64],glide:.06,for:.14,level:.70},{noise:[260,1300],for:.08,level:1.05}]},
  // Not one blow but a handful, close together.
  'hit-chain':{takes:2,drive:1.4,level:.80,layers:[
    ...[0,.026,.049,.082].flatMap((at,i)=>[{noise:[1500+i*300,7600],at,for:.020,level:.78-i*.15},{tone:[2050+i*310,1980+i*300],at,for:.06,level:.09}]),{tone:[190,70],glide:.06,for:.14,level:.62},{noise:[260,1600],for:.12,level:.95},{noise:[2600,8200],at:.12,rise:.02,for:.20,level:.12}]},
  // A boot: no crack in it at all.
  'hit-kick':{takes:2,drive:1.7,level:.86,layers:[
    {noise:[420,2100],for:.040,level:.95},{tone:[250,105],glide:.07,for:.11,level:.60},{tone:[130,42],glide:.09,for:.23,level:.95},{noise:[200,1000],for:.13,level:1.15},{noise:[260,1500],at:.03,rise:.03,for:.18,level:.26}]},
  // Two flat hands and a coat.
  shove:{takes:2,drive:1.2,level:.56,layers:[
    {noise:[320,1700],for:.060,level:1.10},{noise:[320,1700],at:.022,for:.060,level:.70},{tone:[150,70],glide:.07,for:.13,level:.60},{noise:[300,2400],at:.03,rise:.05,for:.22,level:.42}]},
  // A fistful of coat: cloth caught short, and a scuff as he is pulled up.
  grab:{takes:2,drive:1.1,level:.46,layers:[
    {noise:[500,3200],rise:.012,for:.07,level:1.0},{noise:[900,5200],at:.05,rise:.02,for:.10,level:.42},{tone:[120,64],glide:.05,at:.02,for:.09,level:.42},{noise:[300,1500],at:.16,rise:.05,for:.13,level:.30}]},
  // A crate of bottles, a pot, a bucket: one knock, and then the pieces.
  smash:{takes:2,drive:1.5,level:.88,layers:[
    {noise:[700,3800],for:.030,level:.95},{tone:[260,110],glide:.06,for:.12,level:.62},{noise:[240,1400],for:.11,level:1.0},
    ...[.012,.041,.078,.13,.205,.30].flatMap((at,i)=>[{noise:[2600+i*420,11000],at,for:.05,level:.62-i*.08},{tone:[2700+i*390,2600+i*370],at,for:.07,level:.07}])]},
  // Somebody goes into the harbour, or a trough: a slap, a hollow, and it all coming down again.
  splash:{takes:2,drive:1.4,level:.70,layers:[
    {noise:[300,2600],for:.09,level:1.2},{tone:[150,58],glide:.10,for:.22,level:.70},{noise:[500,5200],to:[260,2000],at:.03,rise:.04,for:.55,level:.85},
    {tone:[210,430],glide:.09,at:.17,rise:.02,for:.12,level:.20},{tone:[170,350],glide:.10,at:.29,rise:.02,for:.13,level:.16},
    ...[.36,.43,.52,.60,.71,.83].map((at,i)=>({noise:[1500+i*260,8200],at,rise:.004,for:.09,level:.36-i*.05}))]},
  // Down stone steps: three knocks, each lower.
  tumble:{takes:2,drive:1.6,level:.84,layers:[
    ...[0,.13,.29].flatMap((at,i)=>[{noise:[240,1500-i*260],at,for:.10+i*.05,level:1.0+i*.12},{tone:[230-i*45,90-i*18],glide:.07,at,for:.14+i*.06,level:.55+i*.14},{noise:[1400,5400],at,for:.03,level:.30}]),{noise:[260,1700],at:.05,rise:.06,for:.40,level:.30}]},
  // The 3: a foot gong, struck twice.
  'tram-bell':{level:.50,layers:[0,.20].flatMap(at=>[{tone:[1175],at,for:.62,level:.46},{tone:[1772],at,for:.40,level:.26},{tone:[2910],at,for:.20,level:.15},{tone:[4180],at,for:.09,level:.10},{noise:[2200,8000],at,for:.014,level:.40}]),room:YARD.slice(0,3)},
  // And going through: weight, motors, wheels on a joint in the rail.
  'tram-roll':{drive:1.4,level:.72,layers:[
    {noise:[45,260],to:[60,420],rise:1.1,for:1.7,level:1.5},{noise:[600,2600],to:[900,3600],rise:1.0,for:1.2,level:.34},{tone:[92,176],wave:'triangle',glide:1.9,rise:.5,for:2.0,level:.30},{tone:[186,350],glide:1.9,rise:.6,for:1.8,level:.12},
    ...[.62,.74,1.02,1.12,1.36,1.45].flatMap(at=>[{tone:[128,62],glide:.05,at,for:.10,level:.62},{noise:[900,4200],at,for:.024,level:.40}])]},
  'hit-fists':{takes:2,drive:1.6,level:.80,layers:[
    {noise:[700,3600],for:.034,level:.85},{tone:[330,150],glide:.06,for:.09,level:.42},{tone:[165,60],glide:.07,for:.17,level:.70},{noise:[240,1300],for:.10,level:1.05},{noise:[260,1500],at:.02,rise:.02,for:.14,level:.20}]},
  'hit-knife':{takes:2,drive:1.4,level:.72,layers:[
    {noise:[2600,9000],to:[1500,5200],for:.07,level:.60},{noise:[320,1700],for:.12,level:1.10},{tone:[240,96],glide:.06,for:.12,level:.60},{noise:[900,3200],at:.05,rise:.02,for:.10,level:.30}]},
  'hit-gun':{takes:2,drive:1.5,level:.80,layers:[
    {noise:[500,3000],for:.040,level:.85},{tone:[290,110],glide:.06,for:.11,level:.50},{tone:[150,46],glide:.06,for:.20,level:.80},{noise:[220,1200],for:.13,level:1.05},{noise:[260,1600],at:.04,rise:.02,for:.17,level:.22}]},

  // ── It does not get through.
  guard:{takes:2,drive:1.4,level:.66,layers:[
    {noise:[450,2300],for:.055,level:1.15},{tone:[310,232],wave:'triangle',for:.10,level:.60},{tone:[120,72],for:.12,level:.40},{noise:[260,1500],at:.02,rise:.03,for:.16,level:.34}]},
  wall:{takes:2,drive:1.3,level:.68,layers:[
    {noise:[1900,11000],for:.034,level:.95},{noise:[240,1100],for:.07,level:.50},{tone:[2950,1500],at:.004,for:.17,level:.07},
    ...[.055,.082,.118,.171,.236,.318].map((at,i)=>({noise:[1300+i*170,6200],at,for:.018,level:.24*(1-i*.13)}))],room:YARD.slice(0,2)},
  miss:{takes:2,level:.42,layers:[{noise:[480,2600],rise:.03,for:.13,level:.85},{noise:[160,700],at:.06,rise:.01,for:.09,level:.60}]},
  'miss-gun':{takes:2,level:.55,layers:[{noise:[3000,10500],for:.018,level:1},{noise:[900,3600],to:[400,1500],rise:.004,for:.16,level:.30}],room:YARD.slice(1,4)},

  // ── The gun: one crack, and the yard answers.
  shot:{takes:2,drive:2.4,level:1,layers:[
    {noise:[260,13000],rise:.0004,for:.055,level:1.25},{tone:[205,41],glide:.10,for:.30,level:1.10},{noise:[60,1100],for:.24,level:.85},
    {tone:[2350,2100],at:.085,for:.022,level:.05},{noise:[130,1900],to:[80,600],at:.03,rise:.05,for:.95,level:.13}],room:YARD},
  reload:{level:.66,layers:[
    {noise:[1900,7000],for:.016,level:.80},{tone:[930,760],for:.030,level:.25},{noise:[500,2200],at:.02,rise:.04,for:.12,level:.20},
    {noise:[1100,5000],at:.27,for:.020,level:.90},{tone:[520,430],at:.27,for:.045,level:.34},
    {noise:[2100,8000],at:.44,for:.014,level:.75},{noise:[1500,6000],at:.50,for:.020,level:.95},{tone:[760,640],at:.50,for:.035,level:.28}]},

  // ── People moving.
  fall:{takes:2,drive:1.6,level:.80,layers:[
    {noise:[170,900],for:.19,level:1.25},{tone:[205,84],glide:.08,for:.16,level:.60},{tone:[112,38],glide:.10,for:.26,level:.80},{noise:[1200,5200],for:.06,level:.36},
    {noise:[200,1100],at:.13,for:.13,level:.80},{tone:[150,70],at:.13,for:.12,level:.40},{noise:[260,1500],at:.05,rise:.05,for:.24,level:.16}]},
  step:{takes:4,level:.36,layers:[
    {noise:[620,3300],for:.026,level:.95},{tone:[190,92],for:.055,level:.55},{noise:[2400,8200],at:.006,rise:.008,for:.06,level:.22},{noise:[520,2400],at:.062,for:.024,level:.34}]},
  cloth:{takes:3,level:.24,layers:[{noise:[260,1700],rise:.05,for:.17,level:.95},{noise:[900,3800],at:.03,rise:.03,for:.10,level:.24}]},
  bandage:{level:.26,layers:[0,.17,.35].flatMap((at,i)=>[{noise:[1300,5600],at,rise:.05,for:.09,level:.70-i*.1},{noise:[300,1200],at,rise:.03,for:.08,level:.40}])},

  // ── Far off, and coming here: two streets away, so no edge to it at all.
  sirens:{level:.34,layers:[0,.62,1.24,1.86,2.48].flatMap((at,i)=>[
    {tone:[i%2?466:622],wave:'triangle',at,rise:.05,for:1.1,level:.17+i*.045},{tone:[i%2?469:626],at,rise:.05,for:1.1,level:.10+i*.03}]),room:[[.12,.5,900],[.29,.35,700]]},
};
