// The loose things (v4.148): what stands on top of the full cover and can be
// thrown once. The rules say which are left (`battle.loose`); this draws them,
// lights the ones that can be used now, and shows one fly and come apart.
import * as T from 'three';
import {createThings} from '../crew-run/things.js?v=4';
import {dress,looseThings} from '../crew-run/layouts.js?v=12';

// Where the top of each piece of full cover is: x, y, z and a turn.
export const TOPS={bin:[0,1.42,.02,.15],fridge:[-.20,1.42,-.03,.08],cabinet:[0,1.365,-.14,-.06],sandbag:[0,1.085,0,.5],kegs:[0,1.112,-.07,.2],crates:[-.06,1.31,.03,.42],spool:[0,1.03,0,.1],podium:[.02,1.115,-.02,.3],trough:[0,1.32,0,0]};
// What is left of each: how many bits, how big, what colours; `heavy` stays whole and rolls.
const BITS={
  beercase:{n:16,size:[.05,.11,.05],colours:[0x2f6b3c,0x2f6b3c,0x3c8049,0xd8a02c]},
  pot:{n:14,size:[.10,.022,.08],colours:[0xa8552f,0x8f4526,0x2a221b]},
  bucket:{n:7,size:[.045,.045,.045],colours:[0xe6e2d6],pool:0xe6e2d6,whole:true},
  bundle:{n:16,size:[.24,.003,.17],colours:[0xc9bd98,0xd9d4c4,0xb8ac88],light:true},
  keg:{n:0,whole:true},
};
const DOWN=9.8;

export function createLoose({position,world}){
  const make=createThings(T),standing=new Map();let flying=[];
  const drop=o=>{o.traverse(n=>{n.geometry?.dispose();for(const m of [n.material].flat())m?.dispose?.();});o.removeFromParent();};
  function build(kind,seed){
    const group=make.stand([[kind,0,0,0,0]]);group.name='loose';group.userData.kind=kind;
    const solid=group.children.find(m=>m.name==='things-solid');solid.geometry.computeBoundingBox();const c=solid.geometry.boundingBox.getCenter(new T.Vector3());
    // In reach: the amber plate that whoever's turn it is stands on.
    const rim=new T.Group();for(const [g,color,opacity] of [[new T.CircleGeometry(.36,36),0xffb64d,.42],[new T.RingGeometry(.33,.39,40),0xffc766,1]]){const o=new T.Mesh(g,new T.MeshBasicMaterial({color,opacity,transparent:true,depthWrite:false,toneMapped:false,fog:false}));o.rotation.x=-Math.PI/2;o.position.y=.012;o.raycast=()=>{};rim.add(o);}rim.visible=false;group.add(rim);
    group.userData.rim=rim;group.userData.centre=c;return group;
  }
  return {
    /** Draw what is left; `near` is the one in reach of whoever is up. The
     *  rules are ahead of the picture while a turn is shown: nothing goes then. */
    sync(battle,place,near=null,busy=false){
      const left=new Set(battle.loose??[]),all=looseThings(place,battle.cover);
      if(!busy)for(const [cell,o] of standing)if(!left.has(cell)||o.userData.kind!==all.get(cell)){drop(o);standing.delete(cell);}
      const under=new Map(dress(place,battle.cover).filter(d=>!d[2]).map(([name,cell])=>[cell,name]));
      for(const cell of left){let o=standing.get(cell);if(!o){const [x,y,z,r]=TOPS[under.get(cell)]??TOPS.podium;o=build(all.get(cell));o.position.copy(position(cell)).add(new T.Vector3(x,y,z));o.rotation.y=r;standing.set(cell,o);}
        }
      for(const [cell,o] of standing){if(o.parent!==world())world().add(o);o.userData.rim.visible=cell===near;}
    },
    /** Somebody has hold of it: it is theirs to move until it is let go. */
    take(cell){const o=standing.get(cell);if(!o)return null;standing.delete(cell);o.userData.rim.visible=false;return o;},
    at:cell=>standing.get(cell)??null,
    /** It lands on somebody: `way` is the way it was going. */
    smash(o,where,way){
      const {kind}=o.userData,b=BITS[kind],side=new T.Vector3(-way.z,0,way.x),rnd=()=>Math.random()-.5;
      if(b.whole)flying.push({o,v:way.clone().multiplyScalar(-.9).addScaledVector(side,rnd()>0?1.1:-1.1).setY(1.5),spin:new T.Vector3(4,1,3),t:0,life:2.2,floor:kind==='keg'?.20:.13,bounce:.32});else drop(o);
      if(b.pool!==undefined){const p=new T.Mesh(new T.CircleGeometry(.5,28),new T.MeshStandardMaterial({color:b.pool,roughness:.35,transparent:true,opacity:.9,depthWrite:false}));const q=p.geometry.attributes.position;for(let i=1;i<q.count;i++){const k=.62+.42*Math.abs(Math.sin(i*2.1)*Math.cos(i*.7));q.setXY(i,q.getX(i)*k,q.getY(i)*k);}q.setXY(q.count-1,q.getX(1),q.getY(1));p.rotation.x=-Math.PI/2;p.position.copy(where).addScaledVector(way,.12).setY(.02);p.receiveShadow=true;p.raycast=()=>{};world().add(p);flying.push({o:p,pool:true,t:0,life:3.4});}
      for(let i=0;i<b.n;i++){const m=new T.Mesh(new T.BoxGeometry(...b.size.map(s=>s*(.6+Math.random()*.7))),new T.MeshStandardMaterial({color:b.colours[i%b.colours.length],roughness:kind==='beercase'?.18:.8}));m.castShadow=!b.light;m.raycast=()=>{};m.position.copy(where).add(new T.Vector3(rnd()*.3,rnd()*.24,rnd()*.3));
        world().add(m);flying.push({o:m,v:way.clone().multiplyScalar(.4+Math.random()*1.5).addScaledVector(side,rnd()*3.2).setY(.6+Math.random()*(b.light?2.6:2)),spin:new T.Vector3(rnd()*18,rnd()*18,rnd()*18),t:0,life:1.3+Math.random()*.9,floor:.02,bounce:.25,light:b.light});}
    },
    tick(dt){
      flying=flying.filter(f=>{f.t+=dt;const {o}=f;if(f.t>f.life){drop(o);return false;}
        if(f.pool){o.scale.setScalar(.25+.75*Math.min(1,f.t/.22));o.material.opacity=.9*Math.min(1,(f.life-f.t)/.8);return true;}
        const h=Math.min(dt,.05);f.v.y-=DOWN*(f.light?.28:1)*h;if(f.light)f.v.multiplyScalar(1-1.6*h);o.position.addScaledVector(f.v,h);
        if(o.position.y<f.floor){o.position.y=f.floor;if(f.v.y<0)f.v.y*=-f.bounce;f.v.x*=.62;f.v.z*=.62;f.spin.multiplyScalar(.55);if(f.light){o.rotation.x*=.3;o.rotation.z*=.3;}}
        o.rotation.x+=f.spin.x*h;o.rotation.y+=f.spin.y*h;o.rotation.z+=f.spin.z*h;o.scale.setScalar(Math.max(.001,Math.min(1,(f.life-f.t)/.25)));return true;});
    },
    clear(){for(const f of flying)drop(f.o);flying=[];for(const o of standing.values())drop(o);standing.clear();},
  };
}
