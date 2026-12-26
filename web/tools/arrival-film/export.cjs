// The game's own people, moving, as plain vertex positions for the film.
const {chromium}=require('playwright'),{spawn}=require('node:child_process'),fs=require('fs');const S=process.env.S;
(async()=>{const srv=spawn('python3',['-m','http.server','8161','--bind','127.0.0.1'],{cwd:S+'/n20/film',stdio:'ignore'});await new Promise(r=>setTimeout(r,700));
try{const b=await chromium.launch(),p=await b.newPage();p.on('console',m=>console.log(m.text().slice(0,300)));p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://127.0.0.1:8161/web/fight-module/');
const run=(o)=>p.evaluate(async o=>{
 const T=await import('three'),B=await import('/web/fight-module/body.js?x=1');await B.loadBodies(['aatami','buyer','hired-b','watcher','lad','driver']);
 const t=(await B.loadBodies([o.who])).get(o.who),w=new T.Group(),a=B.makeBody(t,{id:o.who,side:'player',equipment:[],appearanceSeed:o.seed??1},w);
 a.staged=a.bare=true;a.calm=o.calm??'easy';a.covered=false;a.prop.visible=false;if(o.pace)a.setWalkSpeed(o.pace);a.play('talk',.01);a.play(o.does);
 const N=t.geometry.attributes.position.count,out=new Float32Array(N*3*o.frames),bones={},v=new T.Vector3();
 for(let i=0;i<48;i++)a.update(1/24);
 for(let f=0;f<o.frames;f++){a.update(1/24);w.updateMatrixWorld(true);
  for(const [name,keys] of Object.entries(o.turn??{})){const k=Math.min(keys.length-1,f),q=new T.Quaternion().setFromEuler(new T.Euler(keys[k][1],keys[k][0],0,'YXZ')),bo=a.bones.get(name),pw=bo.parent.getWorldQuaternion(new T.Quaternion()),bw=bo.getWorldQuaternion(new T.Quaternion());bo.quaternion.copy(pw.invert().multiply(q).multiply(bw));w.updateMatrixWorld(true);}
  a.mesh.skeleton.update();
  for(let i=0;i<N;i++){a.mesh.getVertexPosition(i,v);v.applyMatrix4(a.mesh.matrixWorld);out[(f*N+i)*3]=v.x;out[(f*N+i)*3+1]=v.y;out[(f*N+i)*3+2]=v.z;}
  for(const n of ['Head','head_end','RightHand','LeftHand','RightForeArm','LeftForeArm','Hips','LeftFoot','RightFoot'])(bones[n]??=[]).push(a.bones.get(n).matrixWorld.toArray());}
 const im=t.map.image,c=document.createElement('canvas');c.width=im.width;c.height=im.height;c.getContext('2d').drawImage(im,0,0);
 const b64=u=>{let s='';const y=new Uint8Array(u.buffer,u.byteOffset,u.byteLength);for(let i=0;i<y.length;i+=32768)s+=String.fromCharCode(...y.subarray(i,i+32768));return btoa(s);};
 const uv=t.geometry.attributes.uv,U=new Float32Array(N*2);for(let i=0;i<N;i++){U[i*2]=uv.getX(i);U[i*2+1]=uv.getY(i);}
 return {N,frames:o.frames,bones,pos:b64(out),uv:b64(U),idx:b64(new Uint32Array(t.geometry.index.array)),tex:c.toDataURL('image/png'),size:[im.width,im.height],height:a.height};
},o);
const jobs=JSON.parse(fs.readFileSync(S+'/cine/people.json'));
for(const [name,o] of Object.entries(jobs)){const r=await run(o),d=S+'/cine/cache/'+name;for(const k of ['pos','uv','idx'])fs.writeFileSync(`${d}.${k}`,Buffer.from(r[k],'base64'));fs.writeFileSync(d+'.png',Buffer.from(r.tex.split(',')[1],'base64'));fs.writeFileSync(d+'.json',JSON.stringify({N:r.N,frames:r.frames,bones:r.bones,height:r.height}));console.log(name,r.N,r.size,r.height);}
await b.close();}finally{srv.kill();}})().catch(e=>console.log(String(e).slice(0,600)));
