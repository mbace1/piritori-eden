import * as T from 'three';
// The close views of a fight. Each stands on the overview's side of the line
// between the two people, so nobody swaps sides when the picture changes, and
// low enough to see a body rather than the top of a cap.
export function shotFrom(camera,centre,eye,points,{width,height,tall,wide}){
  const shot=camera.clone();shot.position.copy(centre).add(eye);shot.lookAt(centre);shot.updateMatrixWorld(true);
  const seen=points.map(p=>p.clone().applyMatrix4(shot.matrixWorldInverse)),xs=seen.map(p=>p.x),ys=seen.map(p=>p.y),minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
  const aspect=width/height,span=Math.max((maxY-minY)/tall,(maxX-minX)/(aspect*wide)),cx=(minX+maxX)/2,cy=(minY+maxY)/2;
  return {position:shot.position.clone(),quaternion:shot.quaternion.clone(),left:cx-span*aspect/2,right:cx+span*aspect/2,top:cy+span/2,bottom:cy-span/2,span};
}
// How far a close view may swing to see past a bin (degrees), never so far that
// two people swap sides; one alone has no side, so there it may go further.
const SPIN=[0,18,-18,34,-34,50,-50],ALONE=[...SPIN,66,-66,82,-82],LIFT=[0,1.8,3.8],UP=new T.Vector3(0,1,0),ray=new T.Raycaster();
// Where furniture stands, in lumps of an eighth of a metre, worked out once for a
// place. Asking the drawn shapes themselves took a tenth of a second.
const LUMP=.125,lump=(x,y,z)=>`${Math.round(x/LUMP)},${Math.round(y/LUMP)},${Math.round(z/LUMP)}`;
export function lumps(meshes,out=9){
  const full=new Set(),v=[new T.Vector3(),new T.Vector3(),new T.Vector3()],at=new T.Vector3();
  for(const m of meshes){m.updateWorldMatrix(true,false);const p=m.geometry.attributes.position,index=m.geometry.index,n=index?index.count:p.count;
    for(let i=0;i<n;i+=3){for(let k=0;k<3;k++)v[k].fromBufferAttribute(p,index?index.getX(i+k):i+k).applyMatrix4(m.matrixWorld);
      if(Math.abs(v[0].x)>out||Math.abs(v[0].z)>out||Math.max(v[0].y,v[1].y,v[2].y)<.14)continue;
      const s=Math.max(1,Math.ceil(Math.max(v[0].distanceTo(v[1]),v[1].distanceTo(v[2]),v[2].distanceTo(v[0]))/LUMP));
      for(let a=0;a<=s;a++)for(let b=0;b<=s-a;b++){at.set(0,0,0).addScaledVector(v[0],a/s).addScaledVector(v[1],b/s).addScaledVector(v[2],(s-a-b)/s);full.add(lump(at.x,at.y,at.z));}
    }
  }
  return {size:full.size,blocks(from,way,far){for(let d=.3;d<far-.3;d+=LUMP*.8)if(full.has(lump(from.x+way.x*d,from.y+way.y*d,from.z+way.z*d)))return true;return false;}};
}
/** The smallest swing, and climb, that leaves the least in front of the people.
 *  `view(turn,lift)` is a close view; `ready(shot)` puts the scenery into the
 *  state it has under that view and returns what could be in the way and where
 *  the eye really is; `see` are points on them, each with how much it matters. */
export function clearTurn(view,ready,see,alone=false){
  let best={turn:0,lift:0},least=Infinity;const way=new T.Vector3(),began=performance.now();
  for(const lift of LIFT)for(const degrees of alone?ALONE:SPIN){
    const turn=degrees*Math.PI/180,cost=Math.abs(degrees)*.007+lift*.12;if(cost>=least)continue;if(least<Infinity&&performance.now()-began>40)return best;/* a cut may not become a stop */
    const shot=view(turn,lift);if(!shot)return best;
    const {things,eye,solid}=ready(shot);let hidden=cost;
    for(const [p,weight] of see){way.copy(eye).sub(p);const far=way.length();ray.set(p,way.normalize());ray.near=.25;ray.far=far;if(solid?.blocks(p,way,far)||ray.intersectObjects(things,false).length)hidden+=weight;if(hidden>=least)break;}
    if(hidden<least){least=hidden;best={turn,lift};}
  }
  return best;
}
function sideOf(direction,angle){const side=new T.Vector3(-direction.z,0,direction.x);return side.dot(new T.Vector3(Math.sin(angle),0,Math.cos(angle)))<0?side.negate():side;}
const box=(p,r,low,high)=>[-r,r].flatMap(x=>[-r,r].flatMap(z=>[low,high].map(y=>new T.Vector3(p.x+x,y,p.z+z))));
const fallen=(p,way)=>[-.4,.4].flatMap(x=>[0,.5].map(y=>p.clone().addScaledVector(way,1.35).add(new T.Vector3(x,y,0))));

/** A swing: both people whole, side-on to the line between them, and room for
 *  whoever is about to go down (`fall` is the way they fall). */
export function blowView(camera,{from,to,fall,width,height,angle,turn=0,lift=0,tall=.72}){
  const direction=to.clone().sub(from).setY(0);if(direction.lengthSq()<.01)return null;direction.normalize();
  const eye=sideOf(direction,angle).multiplyScalar(11).addScaledVector(direction,-2.2);eye.y=(width<height?4.4:3.6)+lift;eye.applyAxisAngle(UP,turn);
  return shotFrom(camera,from.clone().lerp(to,.5).setY(.86),eye,[...box(from,.62,-.05,2.05),...box(to,.62,-.05,2.05),...(fall?fallen(to,fall):[])],{width,height,tall,wide:.9});
}
/** One end of a shot: the person at `on`, seen three-quarters from the front.
 *  `way` is where they face, so shooter and target look at each other across
 *  the cut. */
export function soloView(camera,{on,way,line,fall,width,height,angle,turn=0,lift=0,tall=.66}){
  const eye=sideOf(line,angle).multiplyScalar(9).addScaledVector(way,6.2);eye.y=(width<height?3.8:3.1)+lift;eye.applyAxisAngle(UP,turn);
  const reach=on.clone().addScaledVector(way,.72).setY(1.4);
  return shotFrom(camera,on.clone().setY(.95),eye,[...box(on,.46,-.05,2.0),reach,...(fall?fallen(on,fall):[])],{width,height,tall,wide:.82});
}
