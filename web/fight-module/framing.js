import * as T from 'three';

// Frame the whole legal board, including empty edge cells and headroom. The
// active fighters never determine the fit, so casualties don't move the camera.
export function fitBattleCamera(camera,{width,height,angle,zoom,lanes,rows,cell,tight=false,elevation=10}) {
  const aspect=width/height,top=Math.min(66,height*.22),bottom=24,side=16;
  camera.position.set(Math.sin(angle)*13,elevation,Math.cos(angle)*13);
  camera.lookAt(0,.55,0);camera.updateMatrixWorld(true);
  const corners=[];
  for(const x of [-1,1])for(const z of [-1,1])for(const y of [0,2.3])
    corners.push(new T.Vector3(x*(lanes*cell/2+.45),y,z*(rows*cell/2+.45)).applyMatrix4(camera.matrixWorldInverse));
  const minX=Math.min(...corners.map(p=>p.x)),maxX=Math.max(...corners.map(p=>p.x));
  const minY=Math.min(...corners.map(p=>p.y)),maxY=Math.max(...corners.map(p=>p.y));
  const safeW=Math.max(.3,1-2*side/width),safeH=Math.max(.3,1-(top+bottom)/height);
  const overviewSpan=Math.max(tight?0:11.9,tight?0:15/aspect,(maxX-minX)/(aspect*safeW),(maxY-minY)/safeH);
  const span=overviewSpan/zoom,cx=(minX+maxX)/2,cy=(minY+maxY)/2+(top-bottom)*span/(2*height);
  Object.assign(camera,{left:cx-span*aspect/2,right:cx+span*aspect/2,top:cy+span/2,bottom:cy-span/2});
  camera.updateProjectionMatrix();
  return {overviewSpan,span,zoom,angle,elevation,aspect,safeInset:{top,bottom,side}};
}

// Frame the people instead of the car park: everybody in `points`, a step of
// room round them, and never past the edge of the board. The window eases from
// where it was (`last`) so a step or a fall never makes the picture jump; a turn
// of the camera, a zoom or a new screen size starts it fresh.
export function fitPeople(camera,{points,width,height,angle,zoom,lanes,rows,cell,last=null,ease=1}) {
  const aspect=width/height,down=30,back=13,room=.9,top=40,bottom=14;
  camera.position.set(Math.sin(angle)*back,.55+back*Math.tan(down*Math.PI/180),Math.cos(angle)*back);
  camera.lookAt(0,.55,0);camera.updateMatrixWorld(true);
  const edgeX=lanes*cell/2+.1,edgeZ=rows*cell/2+.1,within=(v,m)=>Math.max(-m,Math.min(m,v)),seen=[];
  for(const p of points.length?points:[new T.Vector3()])for(const dx of [-room,room])for(const dz of [-room,room])for(const y of [0,2])
    seen.push(new T.Vector3(within(p.x+dx,edgeX),y,within(p.z+dz,edgeZ)).applyMatrix4(camera.matrixWorldInverse));
  const xs=seen.map(p=>p.x),ys=seen.map(p=>p.y),minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
  const goal={cx:(minX+maxX)/2,cy:(minY+maxY)/2,overviewSpan:Math.max(5.6,(maxX-minX)/(aspect*.96),(maxY-minY)/Math.max(.3,1-(top+bottom)/height))};
  const key=[width,height,angle,zoom].join(),from=last?.key===key?last.eased:goal,eased=Object.fromEntries(Object.keys(goal).map(k=>[k,from[k]+(goal[k]-from[k])*ease]));
  const span=eased.overviewSpan/zoom,cx=eased.cx,cy=eased.cy+(top-bottom)*span/(2*height);
  Object.assign(camera,{left:cx-span*aspect/2,right:cx+span*aspect/2,top:cy+span/2,bottom:cy-span/2});
  camera.updateProjectionMatrix();
  return {overviewSpan:eased.overviewSpan,span,zoom,angle,elevation:down,aspect,safeInset:{top,bottom,side:0},key,eased,cx,cy};
}

export const intersects=(a,b,gap=0)=>a.x<b.x+b.width+gap&&a.x+a.width+gap>b.x&&a.y<b.y+b.height+gap&&a.y+a.height+gap>b.y;

// Small deterministic screen-space layout. Try nearby positions above each
// fighter, avoiding bodies, the HUD and tags already placed. Leaders preserve
// identity when a tag moves away from its actor's projected head.
// How much of a tag lies over something. A tag on another man's face names the wrong man: it goes beside him instead, and never over a face at all.
const shared=(a,b)=>Math.max(0,Math.min(a.x+a.width,b.x+b.width)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.height,b.y+b.height)-Math.max(a.y,b.y))/Math.min(a.width*a.height,b.width*b.height);
export function placeLabels(items,width,height,obstacles=[]) {
  const back=(a,b)=>a.anchor.y-b.anchor.y||a.id.localeCompare(b.id),near=(a,b)=>b.anchor.y-a.anchor.y||a.id.localeCompare(b.id);
  const first=placeInOrder([...items].sort(back),width,height,obstacles);
  // Four in a knot: whoever is named last gets what is left, so ask from both ends.
  if(items.filter(i=>i.person).length<3)return first.placed;
  const other=placeInOrder([...items].sort(near),width,height,obstacles);
  return other.cost<first.cost-1?other.placed:first.placed;
}
function placeInOrder(order,width,height,obstacles) {
  const placed=[],bodies=order.map(i=>i.body).filter(Boolean),people=order.map(i=>i.person&&{...i.person,id:i.id}).filter(Boolean),gap=5;let cost=0;
  for(const item of order) {
    const candidates=[],own=people.find(q=>q.id===item.id);
    // A name that hangs nearer to somebody else's head is that person's name (v4.154).
    const to=(rect,head)=>Math.hypot(rect.x+rect.width/2-(head.x+head.width/2),Math.max(0,head.y-rect.y-rect.height,rect.y-head.y-head.height));
    const mistaken=rect=>{if(!own)return 0;const mine=Math.min(to(rect,own.head),own.feet?to(rect,own.feet)+8:Infinity);return people.reduce((n,q)=>n+(q!==own&&to(rect,q.head)<mine+6?55:0),0)+Math.max(0,mine-item.height*1.5)*.6;};
    const offer=(x,y,score)=>{
      const rect={x:Math.max(4,Math.min(width-item.width-4,x)),y:Math.max(4,Math.min(height-item.height-4,y)),width:item.width,height:item.height};
      const blocked=placed.some(p=>intersects(rect,p,gap))||obstacles.some(o=>intersects(rect,o,3))||bodies.some(b=>intersects(rect,b,3))||people.some(q=>intersects(rect,q.head));
      if(!blocked)candidates.push({...rect,id:item.id,anchor:item.anchor,score:score+Math.abs(rect.x+item.width/2-item.anchor.x)*.1+mistaken(rect)+people.reduce((sum,q)=>sum+shared(rect,q.head)*70+shared(rect,q.body)*(q===own?14:26),0)});
    };
    for(const row of [0,-1,1,-2,2,3,4,5,6,7,8])for(const col of [0,-1,1,-2,2,-3,3,-4,4,-5,5])
      offer(item.anchor.x-item.width/2+col*(item.width+gap)/2,item.anchor.y-item.height-7-row*(item.height+gap)/2,Math.abs(col)*9+Math.abs(row)*12);
    // Under their own feet, when there is no room over their head.
    if(own?.feet)for(const col of [0,-1,1])offer(own.feet.x+own.feet.width/2-item.width/2+col*item.width*.4,own.feet.y+own.feet.height+3,34+Math.abs(col)*9);
    // Extreme manual zoom can put an actor off-screen. Keep its tag reachable
    // with an edge placement rather than hiding information or clipping text.
    if(!candidates.length)for(let y=4;y+item.height<height;y+=item.height+gap)for(let x=4;x+item.width<width;x+=item.width+gap){
      const rect={x,y,width:item.width,height:item.height};
      if(!placed.some(p=>intersects(rect,p,gap))&&!obstacles.some(o=>intersects(rect,o,3)))candidates.push({...rect,id:item.id,anchor:item.anchor,score:1000+Math.hypot(x-item.anchor.x,y-item.anchor.y)});
    }
    candidates.sort((a,b)=>a.score-b.score||a.x-b.x||a.y-b.y);
    const choice=candidates[0];
    if(choice){placed.push(choice);cost+=choice.score;}else cost+=2000;
  }
  return {placed,cost};
}
