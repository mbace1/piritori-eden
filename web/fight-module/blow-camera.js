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
// How far a close view may swing to see past a bin, in the order it is tried
// (degrees). Never so far that the two people swap sides.
const SPIN=[0,18,-18,34,-34,50,-50],UP=new T.Vector3(0,1,0),ray=new T.Raycaster();
/** The smallest swing that leaves the least in front of the people. `view(turn)`
 *  is a close view; `ready(shot)` puts the scenery into the state it has under
 *  that view and returns what could be in the way; `see` are points on them. */
export function clearTurn(view,ready,see){
  let best=0,least=Infinity;const way=new T.Vector3();
  for(const degrees of SPIN){
    const turn=degrees*Math.PI/180,shot=view(turn);if(!shot)return 0;
    const things=ready(shot);way.set(0,0,1).applyQuaternion(shot.quaternion);let hidden=0;
    for(const p of see){ray.set(p,way);ray.near=.3;ray.far=9;if(ray.intersectObjects(things,false).length)hidden++;}
    if(hidden<least){least=hidden;best=turn;if(!hidden)break;}
  }
  return best;
}
function sideOf(direction,angle){const side=new T.Vector3(-direction.z,0,direction.x);return side.dot(new T.Vector3(Math.sin(angle),0,Math.cos(angle)))<0?side.negate():side;}
const box=(p,r,low,high)=>[-r,r].flatMap(x=>[-r,r].flatMap(z=>[low,high].map(y=>new T.Vector3(p.x+x,y,p.z+z))));
const fallen=(p,way)=>[-.4,.4].flatMap(x=>[0,.5].map(y=>p.clone().addScaledVector(way,1.35).add(new T.Vector3(x,y,0))));

/** A swing: both people whole, side-on to the line between them, and room for
 *  whoever is about to go down (`fall` is the way they fall). */
export function blowView(camera,{from,to,fall,width,height,angle,turn=0}){
  const direction=to.clone().sub(from).setY(0);if(direction.lengthSq()<.01)return null;direction.normalize();
  const eye=sideOf(direction,angle).multiplyScalar(11).addScaledVector(direction,-2.2);eye.y=width<height?4.4:3.6;eye.applyAxisAngle(UP,turn);
  return shotFrom(camera,from.clone().lerp(to,.5).setY(.86),eye,[...box(from,.62,-.05,2.05),...box(to,.62,-.05,2.05),...(fall?fallen(to,fall):[])],{width,height,tall:.72,wide:.9});
}
/** One end of a shot: the person at `on`, seen three-quarters from the front.
 *  `way` is where they face, so shooter and target look at each other across
 *  the cut. */
export function soloView(camera,{on,way,line,fall,width,height,angle,turn=0}){
  const eye=sideOf(line,angle).multiplyScalar(9).addScaledVector(way,6.2);eye.y=width<height?3.8:3.1;eye.applyAxisAngle(UP,turn);
  const reach=on.clone().addScaledVector(way,.72).setY(1.4);
  return shotFrom(camera,on.clone().setY(.95),eye,[...box(on,.46,-.05,2.0),reach,...(fall?fallen(on,fall):[])],{width,height,tall:.66,wide:.82});
}
