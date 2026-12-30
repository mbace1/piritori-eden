// Who is seen when a fight is over, and how they stand. Nothing is drawn here.
/** Who is in the picture of how it ended: `crew` where the place is theirs, else
 *  `rivals` who have it now; `fallen` is whoever still lies there. */
export function endingOf(last,mine,them){
  const how=new Map(last.changes.map(c=>[c.id,c.campaignEffect]));
  if(last.end==='police')return {crew:[],rivals:[],fallen:[]};
  if(last.success&&(last.goal!=='getaway'||last.end==='walk'))return {crew:mine.filter(u=>how.has(u.id)&&!['missing','arrested'].includes(how.get(u.id))),rivals:[],fallen:last.end==='walk'?[]:them.filter(u=>last.down?.includes(u.id))};
  return {crew:[],rivals:them.filter(u=>u.alive&&!u.evacuated),fallen:mine.filter(u=>!u.evacuated&&!u.alive&&['missing','carried'].includes(how.get(u.id)))};
}
/** How each of the crew stands in it, left to right: `[unit, rest]`, the rest being
 *  one of body-poses.js `REST` or nothing. Whoever was carried hangs on somebody who
 *  can stand, and that is somebody unhurt if there is one. */
export function standsHow(crew,how){
  const worse=crew.filter(u=>how.get(u.id)==='carried'),well=crew.filter(u=>!worse.includes(u)).sort((a,b)=>(how.get(a.id)==='damage')-(how.get(b.id)==='damage')),line=[];
  for(const u of worse){const by=well.shift();if(by)line.push([by,'bear'],[u,'lean']);else line.push([u,'hurt']);}
  let hurt=0;for(const u of well)line.push([u,how.get(u.id)==='damage'?(hurt++%2?'spent':'hurt'):null]);return line;
}
