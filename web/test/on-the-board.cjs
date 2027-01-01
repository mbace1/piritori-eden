// Playing on the picture itself, as a person does: a square, a rival and one of
// your own are all chosen by touching them. In the night fight there is no list
// to press instead, so a square or a person that cannot be touched is a fault in
// the game, and this fails rather than find another way round.
const assert=require('node:assert/strict');
// A slow machine draws once or twice a second, and a tap is heard with the next
// picture: wait for pictures here, not for milliseconds.
const pictures=p=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(r,0)))));
// The board glides to fit whoever is chosen: wait for it to stand still, as a finger would.
const still=async p=>{for(let was='',i=0;i<60;i++){await pictures(p);const now=await p.evaluate(()=>fightModule.view().cells.slice(0,8).map(c=>Math.round(c.x)+','+Math.round(c.y)).join(' '));if(now===was)return;was=now;await p.waitForTimeout(120);}assert.fail('the board never comes to rest');};
const places=async(p,cell,id)=>(await still(p),p.evaluate(([cell,id])=>{
  const box=document.getElementById('arena').getBoundingClientRect(),v=fightModule.view(),u=v.points.find(u=>u.id===id);
  const on=cell?[v.cells.find(c=>c.cell===cell)]:[.5,.3,.12,.72].map(k=>({x:u.head.x+(u.feet.x-u.head.x)*k,y:u.head.y+(u.feet.y-u.head.y)*k}));
  return on.map(q=>({x:box.left+q.x,y:box.top+q.y,over:document.elementFromPoint(box.left+q.x,box.top+q.y)?.id||'something else'}));
},[cell,id]));
async function touch(p,at){if(await p.evaluate(()=>navigator.maxTouchPoints>0))await p.touchscreen.tap(at.x,at.y);else await p.mouse.click(at.x,at.y);await pictures(p);await p.waitForTimeout(120);}
/** Touch a square. With Move chosen, that shows the way there and what it costs. */
exports.touchCell=async(p,cell)=>{const [at]=await places(p,cell);assert.equal(at.over,'scene',`square ${cell} is in the open, not under a control (${JSON.stringify(at)})`);await touch(p,at);};
/** Whether a square can be touched now, once the board and the signs have come to rest. */
exports.isOpen=async(p,cell)=>(await places(p,cell))[0].over==='scene';
/** Touch somebody. A rival with Attack chosen shows the odds; one of yours is selected. */
exports.touchPerson=async(p,id)=>{
  // Somebody else's card may be up, and it may lie over the one you want: put it away first.
  const up=await p.evaluate(id=>{const t=document.querySelector('.actor-label.targeted')?.dataset.unit;return t?t===id?'his':'other':'';},id);if(up==='his'&&await p.locator('#tactical-preview').isVisible())return;if(up==='other')await p.locator('#tactical-preview').getByRole('button',{name:'Cancel',exact:true}).click();
  const chosen=()=>p.evaluate(id=>!!document.querySelector(`.actor-label.targeted[data-unit="${id}"],.actor-label.active[data-unit="${id}"]`),id);
  for(const at of await places(p,null,id)){
    if(at.over!=='scene')continue;await touch(p,at);if(await chosen())return;
    // Somebody nearer was meant. Never touch them twice: the second touch is a yes.
    const cancel=p.locator('#tactical-preview').getByRole('button',{name:'Cancel',exact:true});if(await cancel.isVisible()){await cancel.click();await p.waitForTimeout(60);}
  }
  assert.fail(`${id} cannot be touched on the board`);
};
/** Choose one of your own: from the crew list where the screen has room for one, on the board where it has not. */
exports.pickCrew=async(p,press,id)=>{
  const picker=p.locator('#crew-picker'),roster=p.locator('#roster');
  if(!await picker.isVisible()&&!await roster.isVisible())return exports.touchPerson(p,id);
  if(!await roster.isVisible())await press(picker);await press(p.locator(`[data-unitid="${id}"]`));
  if(await picker.isVisible()&&await roster.isVisible())await press(picker);
};
/** What is behind Special (bandage, reload, the way out) is opened the way a player opens it. */
exports.openFor=async(p,press,sel)=>{const el=p.locator(sel);if(!await el.isVisible()&&await p.locator('#special').isVisible())await press(p.locator('#special'));return el;};
