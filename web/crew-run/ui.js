import {missionCue} from '../fight-module/readability.js?v=8';
import {shut} from '../fight-module/ground.js?v=2';
import {LOCATIONS,locationId} from './locations.js?v=22';
import {wayOut,saveKey,OUTING_SAVE_KEY,policeOutcome,POLICE_AT,RULES,startHeat,carrierOf,newRun,available,rescueTarget,configure,toggleCrew,launch,launchConfig,waitNight,callReserve,makeMission,restoreMission,missionCheckpoint,settle,continueRun,loadRun} from './run.js?v=47';
import {called} from '../fight-module/people.js?v=8';import {icon} from './icons.js?v=5';
import {coordinate,weapon} from '../fight-module/tactics.js?v=19';
import {ORDERS,ordersFor} from '../fight-module/brain.js?v=8';
import {pulloutCost} from '../js/v3/outing.js?v=20';
const $=id=>document.getElementById(id),text=(tag,value,className)=>{const e=document.createElement(tag);e.textContent=value;if(className)e.className=className;return e;};
const dist=(a,b)=>{const[x,y]=a.split(',').map(Number),[u,v]=b.split(',').map(Number);return Math.abs(x-u)+Math.abs(y-v);};
export function mountCrew({content,button,replaceSession,getSession,refresh,run,tile,pick,getAuto=()=>null,onHold=()=>null,setAuto=()=>{}}){
 const orders=ordersFor;
 let state,storageOK=true,loadError='',gone='',portrait=()=>'';
 // Back to the Act I map, which settles the outing the first time it sees it.
 // The way out, in words, before it is offered: whether they would take it, and
 // if not, what is in the way (run.js `wayOut`). Nobody spends a turn finding out.
 function offer(){
  const b=getSession().battle,{takes,score,need,why}=wayOut(b),near=need-score===1,last=b.enemies.filter(e=>e.rival&&e.alive).length===1;
  const text=takes?`They have had enough. ${b.mission.goal==='getaway'?'They let everyone through':'They leave'}, and take their own and their weapons with them.`
   :near&&!last?`Not yet. One more of theirs down${why.police?'':', or the police on their way,'} and they would.`
   :near&&!why.police?'Not yet. With the police on their way they would.'
   :why.ours&&score+why.ours>=need?`Not while ${why.ours===1?'one of yours is':'some of yours are'} down.`
   :why.down?'Not yet. Too few of theirs are down.':'They won’t. None of theirs is down.';
  return {takes,text};
 }
 let leaving=false;const home=()=>{if(leaving)return;leaving=true;setTimeout(()=>{leaving=false;},4000);const last=window.fightModule?.still?.();if(last)window.piritoriCut?.keep(last);location.assign(new URL('../?outing=back',location.href).href);};
 function face(p){const wrap=document.createElement('span');wrap.className='unit-portrait';const src=portrait(p);if(src){const img=document.createElement('img');img.src=src;img.alt='';img.width=80;img.height=94;wrap.append(img);}return wrap;}
 function stamp(value,kind=''){return text('span',value,'state-stamp '+kind);}
 /** Health to count, and whether their turn is spent: on the face in the corner. */
 function pips(p){const el=document.createElement('i');el.className='roster-hp';el.setAttribute('aria-hidden','true');el.style.setProperty('--n',p.maxHp);el.style.setProperty('--v',p.hp);return el;}
 function pictButton(label,kind,fn,attrs={}){const b=button(label,fn,attrs);b.prepend(icon(kind));return b;}
 function equip(p){$('loadout-name').textContent=p.name;const area=$('loadout-content');area.replaceChildren(face(p),text('p',p.traits[0]||'','memory'),gearChoices(p,'equipment',[['baseball-bat','Bat','Breaks guard in close combat.'],['folding-knife','Knife','Close range. Goes past a guard.'],['first-handgun','Handgun','Ranged. Four rounds. Each shot adds pressure.']]),gearChoices(p,'kit',[['boots','Escape boots','Spend Action for a second Move after moving.'],['medical','Field kit','Help restores 3 HP. Treat one adjacent ally once.'],['light','Light pack','One self bandage. Restores 2 HP.']]));$('loadout-name').tabIndex=-1;$('loadout-dialog').showModal();$('loadout-name').focus({preventScroll:true});}
 function gearChoices(p,key,choices){
  const field=document.createElement('fieldset');field.className='gear-choices';field.append(text('legend',key==='kit'?'SUPPORT':'WEAPON'));const cards=document.createElement('div');cards.className='gear-options';const note=text('p',choices.find(c=>c[0]===p[key])[2],'gear-effect');
  for(const [value,label,effect]of choices){const b=pictButton(label,value,()=>{act(()=>configure(state,p.id,{[key]:value}));for(const el of cards.children)el.setAttribute('aria-pressed',String(el.dataset.value===value));note.textContent=effect;},{'aria-pressed':String(p[key]===value),'data-value':value,'aria-label':p.name+' '+label});cards.append(b);}field.append(cards,note);return field;
 }
 function crewCard(p,ready,picked){
  const card=document.createElement('article');card.dataset.person=p.id;card.className='crew-card'+(picked&&ready?' picked':'')+(!ready?' unavailable':'');card.style.setProperty('--crew-color','#'+p.color.toString(16).padStart(6,'0'));
  const identity=document.createElement('div');identity.className='crew-card-title';const name=document.createElement('div');name.append(text('h3',p.name),text('p',p.missing?'Missing':!ready?'Resting · outing '+p.readyAt:weapon(p).name,'crew-role'));identity.append(face(p),name);card.append(identity);
  if(ready){const controls=document.createElement('div');controls.className='crew-pick';const pick=state.outing?button('In the fight',()=>{},{'aria-pressed':'true','data-crew':p.id}):button(picked?'Selected':'Choose crew',()=>act(()=>toggleCrew(state,p.id)),{'aria-pressed':String(picked),'data-crew':p.id});pick.disabled=state.outing?true:!picked&&state.selected.length>=3;controls.append(pick,button('Equip',()=>equip(p),{'aria-label':'Equip '+p.name}));card.append(controls);}
  else card.append(stamp(p.missing?'RECOVER':'RESTING',p.missing?'missing':'resting'));const record=document.createElement('div');record.className='crew-record';record.append(text('p',`${p.fights} outings survived · ${p.wounds} wounds`),text('p',p.aptitudes.slice(0,2).join(' / '),'aptitudes'));if(p.memories[0])record.append(text('p',p.memories[0],'crew-memory'));card.append(record);return card;
 }
 function rules(){const d=document.createElement('details');d.className='field-notes';d.append(text('summary','Field notes · costs & pressure'));for(const line of ['Each person gets one Move and one Action, in either order.','Help an adjacent fallen ally once. Field kit: 3 HP; other kits: 1 HP.','Extract uses Action at any south-edge cell. Leave opponents alive if you can.','Pressure: enemy turn +1, gunshot +1, something thrown +1, anyone down +2. At 5, arrivals are announced at A8 / F8 before entry. They cannot attack on entry.'])d.append(text('p',line));return d;}
 function wayOutButton(){const el=button('Way out',()=>pick('offer'),{id:'way-out'});el.prepend(icon('offer'));return el;}
 function paintBattle(b,u,acting){
  const selected=$('selected-unit');selected.classList.toggle('acting',!!acting&&!!state.outing);selected.replaceChildren();if(!u)return;selected.append(face(u));const info=document.createElement('div');info.className='selected-info';info.append(text('h2',u.name));const vitality=text('p',`Health ${u.hp}/${u.maxHp} · Guard ${u.guard}${u.maxAmmo?' · Rounds '+u.ammo+'/'+u.maxAmmo:''}`,'vitality');const segments=document.createElement('span');segments.className='condition-pips';segments.setAttribute('aria-hidden','true');for(let i=0;i<u.maxHp;i++)segments.append(text('i','',i<u.hp?'filled':''));vitality.append(segments);if(acting&&state.outing){const who=id=>{const p=b.players.concat(b.enemies).find(v=>v.id===id);return p?b.players.includes(p)?p.name.split(' ')[0]:called(p)||p.name:'';};info.replaceChildren(text('h2',`${who(acting.by)} → ${who(acting.at)}`));selected.replaceChildren(info);}
  else info.append(vitality);if(!acting&&b.know&&u.skills?.length){const known=u.skills.map(id=>content.skills?.find(k=>k.id===id)?.label).filter(Boolean).join(', ');if(known)info.append(text('p',known,'knows'));}const budget=document.createElement('p');budget.className='action-budget';budget.append(stamp(u.evacuated?'HOME':!u.alive?'DOWN':b.moved.includes(u.id)?'MOVE USED':'MOVE READY',b.moved.includes(u.id)?'used':''),stamp(!u.alive?'':b.acted.includes(u.id)?'ACTION USED':'ACTION READY',b.acted.includes(u.id)?'used':''));info.append(budget);selected.append(info);
  for(const el of document.querySelectorAll('#roster button')){const p=b.players.find(p=>p.id===el.dataset.unitid);el.setAttribute('aria-label',`${p.label} · ${p.name} · HP ${p.hp}/${p.maxHp} · ${p.evacuated?'home':p.alive?'select crew':'down'}`);el.replaceChildren(face(p),text('span',p.name.split(' ')[0],'roster-name'),pips(p),text('small',p.evacuated?'HOME':!p.alive?'DOWN':`${p.hp}/${p.maxHp}`));el.classList.toggle('home',!!p.evacuated);el.classList.toggle('spent',b.acted.includes(p.id)&&b.moved.includes(p.id));el.classList.toggle('fallen',!p.alive);}
  for(const el of document.querySelectorAll('[data-action]')){const type=el.dataset.action;el.hidden=type==='reload'&&!u.maxAmmo||type==='item'&&!u.itemIds?.length;if(!el.querySelector('svg')){el.prepend(icon(type==='attack'?u.equipment:type==='item'?'medical':type));el.append(text('small','','command-cost'));}const spent=type==='move'?b.moved.includes(u.id):b.acted.includes(u.id);el.querySelector('.command-cost').textContent=spent?'USED':state.outing?(type==='attack'?weapon(u).name:''):type==='move'?'1 MOVE':'1 ACTION';}
  // Always there, and it lights up once they would take it (FIGHT_BRIEF.md §5).
  if(state.outing&&!$('way-out'))$('end').parentElement===$('actions')?$('end').before(wayOutButton()):$('actions').append(wayOutButton());
  if($('way-out')){const el=$('way-out'),law=b.mission?.police;el.disabled=document.body.classList.contains('resolving')||b.status!=='active'||!u.alive||b.acted.includes(u.id)||!!law?.arrived;el.classList.toggle('ready',!el.disabled&&wayOut(b).takes);el.setAttribute('aria-label',el.classList.contains('ready')?'Offer them a way out: they would take it':'Offer them a way out');}
  $('actions').querySelector('[data-action=attack] svg')?.replaceWith(icon(u.equipment));$('actions').style.setProperty('--command-count',document.querySelectorAll('#actions [data-action]:not([hidden]),#way-out').length);
  $('phase').textContent=document.body.classList.contains('resolving')?'RESOLVING':b.status!=='active'?'COMPLETE':'YOUR TURN';
 }
 try{state=loadRun(localStorage.getItem(saveKey()),content);}catch(e){if(saveKey()===OUTING_SAVE_KEY)gone=e.message;else loadError='The saved outing could not be resumed. A fresh preview is open; the old save is retained until you start an outing.';state=newRun();}
 const save=()=>{if(loadError||gone)return false;try{localStorage.setItem(saveKey(),JSON.stringify(state));storageOK=true;return true;}catch{storageOK=false;return false;}};
 // An outing came from Kallio, so the way out of it leads back there.
 if(state.outing||gone){const link=document.querySelector('.arcade-home');if(link){link.href='../?outing=back';link.textContent='← Kallio';}}
 function preview(){let s;try{s=state.active?restoreMission(content,state.active.config,state.active.checkpoint):makeMission(content,launchConfig(state,locationId()));}catch{const fresh=newRun();s=makeMission(content,launchConfig(fresh,locationId()));}return s;}
 function act(fn){const focus=document.activeElement?.dataset.crew,scroll=$('crew-screen').scrollTop;fn();save();refresh();if(focus)document.querySelector(`[data-crew="${focus}"]`)?.focus({preventScroll:true});$('crew-screen').scrollTop=scroll;}
 function deploy(){try{const config=launch(state,locationId()),s=makeMission(content,config);state.active.checkpoint=missionCheckpoint(s);loadError='';save();replaceSession(s);refresh();}catch(e){$('crew-message').textContent=e.message;}}
 /** `held`: a turn is being played out, and the goal, the police and the round still say what they said before
  *  it. `acting`: whose blow is being looked at, on whom, and the odds it had. */
 function render(busy,held=false,acting=null){
  const b=getSession().battle,menu=state.phase!=='battle'&&!busy;document.body.classList.toggle('crew-menu',menu);document.body.classList.toggle('outing',!!state.outing);document.body.classList.toggle('crew-brief',menu&&(!!state.outing||!!gone));if(menu)document.body.classList.remove('police-asking');$('crew-screen').hidden=!menu;$('mission-bar').hidden=menu;
  for(const id of ['fixtures','secondary','result'])$(id).hidden=true;
  if(menu){
   $('outing-options').replaceChildren();
   const screen=$('crew-content'),scroll=$('crew-screen').scrollTop;screen.replaceChildren();$('crew-message').textContent=loadError||(!storageOK?'Saving unavailable · keep this tab open':state.outing?'':'Saved on this browser');
   $('crew-night').textContent=state.outing?.when?`KALLIO 2003 / ${state.outing.when}`:`KALLIO 2003 / NIGHT ${String(state.night).padStart(2,'0')}`;
   const left=document.createElement('section');left.className='mission-copy';const ledger=document.createElement('section');ledger.className='crew-ledger';
   if(gone){left.append(text('p','THE WAY HOME','eyebrow'),text('h2','No fight here.'),text('p',gone,'lead'));ledger.append(button('Back to Kallio',home,{class:'primary',id:'crew-home'}));screen.append(left,ledger);$('crew-message').textContent='';return;}
   if(state.phase==='aftermath'&&state.outing){
    // Act I v4.75: the result is one card over the scene, then the map. What it
    // cost lands on the map as a strip (UX_SPEC §4), not on another page.
    const last=state.last,where=state.outing.place||LOCATIONS[locationId()],how={arrested:['gone','Taken by the police'],missing:['gone','Left behind'],carried:['hurt','Went down. Carried out, hurt'],damage:['hurt','Hurt']},still=c=>c.hp>0&&c.campaignEffect==='damage'?`. ${c.hp} of ${c.maxHp} health left`:'';
    left.append(text('p',where,'eyebrow'),text('h2',last.title+'.'));
    // Everybody who went, and how each of them came out of it.
    const hurtOnce=id=>getSession().history.some(r=>{const u=r.after.units.find(u=>u.id===id);return u&&u.hp<u.maxHp;}),people=document.createElement('ul');people.className='after-people';
    for(const c of last.changes){const [kind,say]=how[c.campaignEffect]??['fine',hurtOnce(c.id)?'Took a beating, patched up':'Not a scratch'],li=document.createElement('li'),words=document.createElement('div');li.dataset.how=kind;words.append(text('b',c.name),text('span',say+still(c)));li.append(face(state.crew.find(p=>p.id===c.id)),words);people.append(li);}
    left.append(people);
    if(!last.campaignApplied)left.append(text('p','This browser could not write the result into the campaign: Kallio will not see it.','lead'));
    ledger.append(button('Back to Kallio',home,{class:'primary',id:'crew-home'}));
   }else if(state.phase==='aftermath'){
    const last=state.last;left.append(text('p','THE WAY HOME','eyebrow'),text('h2',last.title),text('p',last.text,'lead'));ledger.append(text('p','AFTERMATH / CREW LEDGER','eyebrow'));
    const grid=document.createElement('div');grid.className='aftermath-grid';for(const c of last.changes){const p=state.crew.find(p=>p.id===c.id),card=document.createElement('article');card.className='consequence';card.append(face(p));const info=document.createElement('div');info.append(text('h3',c.name),text('p',c.state),text('small',c.kit));card.append(info,stamp(c.state.startsWith('Missing')?'MISSING':c.state.startsWith('Wounded')?'REST':'HOME',c.state.startsWith('Missing')?'missing':''));grid.append(card);}ledger.append(grid,text('p',`${last.rounds} rounds · pressure ${last.heat}. Wounded crew rest for one outing. Missing colleagues need recovery.`,'aftermath-note'),button('Plan next outing',()=>act(()=>{continueRun(state);replaceSession(preview());}),{class:'primary',id:'crew-next'}));
   }else if(state.outing){
    // Act I v4.75: the brief (UX_SPEC §9.2). The people are Act I's and the kit
    // is supplied, so there is nothing to choose here: who, where, the job, the
    // way out and the heat, over the scene, and one button.
    const o=state.outing,them=o.side?o.side[0].toUpperCase()+o.side.slice(1):'They',fight=o.goal!=='getaway';
    // v4.96, the UI diet (owner, 2026-10-26: "These aren't needed"): the job,
    // the odds, the way out and the police. No date, place or story paragraph,
    // and no names: the scene shows who is there.
    void them;left.append(text('h2',fight?'Make them back off.':'Get everyone out.'));
    const facts=document.createElement('dl');facts.className='brief-facts';
    // v4.89: in a getaway one of them carries it, and carrying slows them.
    const carrier=fight?null:state.crew.find(p=>p.id===carrierOf(available(state).filter(p=>state.selected.includes(p.id)).map(p=>p.id),content.protagonist?.id));
    for(const [k,v] of [['Sides',`${state.crew.length} vs ${o.rivals.length}`],...(carrier?[['Carrying',`${carrier.name} carries it: ${RULES.carryReach} tiles a move, the others 4. Keep them off ${carrier.name}.`]]:[]),['Exit',fight?`South edge. Pull out any time.${pulloutCost(o.kind)}`:'South edge. Everyone out wins it.'],['Police','They come when all are lit.']])facts.append(text('dt',k),text('dd',v));
    // The same lamps that go on during the fight, as many as are lit when it starts.
    const lamps=document.createElement('span');lamps.className='pressure-lamps';lamps.setAttribute('role','img');lamps.setAttribute('aria-label',`${startHeat(o.heat)} of ${POLICE_AT+(o.police||0)} lit`);lamps.innerHTML=Array.from({length:POLICE_AT+(o.police||0)},(_,i)=>`<i class="${i<startHeat(o.heat)?'lit':''}"></i>`).join('');facts.lastElementChild.prepend(lamps);
    left.append(facts);
    ledger.append(pictButton('Fight','end',deploy,{class:'primary',id:'crew-deploy'}));
   }else{
    const target=rescueTarget(state);left.append(text('p',LOCATIONS[locationId()].toUpperCase(),'eyebrow'),text('h2',target?'Bring them home.':'Pick up the pieces.'),text('p',target?`${target.name} is stranded by the ${state.night%2?'north cover':'east cover'}. Get them up. Bring the crew out through the south gate.`:'Recover the kit inside the arena, then bring your crew home.','lead'));
    const note=document.createElement('div');note.className='route-note';note.append(icon(target?'help':'kit'),text('strong',target?'REACH → HELP → EXTRACT':'RECOVER → EXTRACT'),text('p','A way out matters more than a cleared arena.'));left.append(note,rules());const field=document.createElement('label');field.className='location-choice';field.append(text('span','SCENERY PILOT'));const select=document.createElement('select');select.setAttribute('aria-label','Arena location');for(const [id,name]of Object.entries(LOCATIONS)){const o=document.createElement('option');o.value=id;o.textContent=name;o.selected=id===locationId();select.append(o);}select.disabled=!storageOK||!!loadError;select.addEventListener('change',()=>{if(!save()){select.value=locationId();refresh();return;}const url=new URL(location.href);url.searchParams.set('arena',select.value);location.assign(url.href);});field.append(select,text('small','Same outing rules. Fictional staging, not campaign travel.'));left.append(field);
    const n=available(state).filter(p=>state.selected.includes(p.id)).length,heading=document.createElement('div');heading.className='ledger-heading';heading.append(text('h2','Who’s coming?'),stamp(`${n} / 3 CHOSEN`));ledger.append(text('p','CREW / EQUIPMENT','eyebrow'),heading,text('p','Choose two or three. Equip each before leaving.','ledger-intro'));
    const grid=document.createElement('div');grid.className='crew-grid';for(const p of state.crew){const ready=available(state).some(v=>v.id===p.id);grid.append(crewCard(p,ready,state.selected.includes(p.id)));}ledger.append(grid);
    const footer=document.createElement('div');footer.className='crew-deploy';const go=pictButton(`Start outing · ${n} crew`,'end',deploy,{class:'primary',id:'crew-deploy'});go.disabled=n<2||n>3;footer.append(go,pictButton('Take a recovery night','rest',()=>act(()=>{waitNight(state);replaceSession(preview());}),{class:'quiet'}));if(available(state).length<2)footer.append(button('Call a reserve',()=>act(()=>{callReserve(state);replaceSession(preview());})));ledger.append(footer);
    if(state.ledger.length){const details=document.createElement('details');details.append(text('summary','Crew history'));for(const item of state.ledger.slice(0,6))details.append(text('p',`${item.title} — ${item.text}`));ledger.append(details);}
   }
   screen.append(left,ledger);$('crew-screen').scrollTop=scroll;return;
  }
  paintBattle(b,b.players.find(p=>p.id===b.selectedId),busy&&acting);

  const m=b.mission,u=b.players.find(p=>p.id===b.selectedId),target=b.players.find(p=>p.id===m.targetId),carrier=b.players.find(p=>p.id===m.carrierId),goal=m.police?.resolved?'The police are here':missionCue(b,coordinate).goal;
  const pol=m.police;if(!held){$('mission-goal').textContent=goal;$('mission-pressure').textContent=pol?(pol.arrived?'Police here':pol.afterRound!==null?`Police after round ${pol.afterRound}`:`PRESSURE ${m.heat}/${pol.at} · POLICE AT ${pol.at}`):m.arrived?'RIVALS ENTERED':m.arrival?`ARRIVALS: AFTER TURN ${m.arrival.afterRound} · A8 / F8`:`PRESSURE ${m.heat}/5`; if(pol&&!pol.arrived&&pol.afterRound===null){const lamps=document.createElement('i');lamps.className='pressure-lamps';lamps.setAttribute('aria-hidden','true');for(let i=0;i<pol.at;i++)lamps.append(text('i','',i<m.heat?'lit':''));$('mission-pressure').append(lamps);}$('mission-pressure').dataset.hot=String(!!(m.arrival||pol?.afterRound!==null&&pol));}
  $('mission-count').hidden=!!state.outing&&m.goal==='fight'&&storageOK;$('mission-count').textContent=`${m.goal==='fight'?`${b.enemies.filter(e=>e.alive).length} OF THEM STANDING`:`${b.players.filter(p=>p.evacuated).length}/${b.players.length} ${m.goal?'OUT':'HOME'}${(c=>c?` · ${c.name.split(' ')[0].toUpperCase()} CARRIES IT`:'')(b.players.find(p=>p.carrying&&p.alive&&!p.evacuated))}`}${storageOK?'':' · SAVING UNAVAILABLE'}`;
  for(let x=0;x<6;x++)if(!shut(getSession().battle,`${x},0`))tile(`${x},0`,0x38b8c8,.08,true);if(target&&!target.evacuated)tile(target.cell,0xffdb80,.5);if(!target&&!m.recovered&&m.targetCell)tile(m.targetCell,0xffdb80,.5);if(m.arrival&&!m.arrived)for(const c of m.arrival.cells)tile(c,0xee8f74,.48);if(pol&&pol.afterRound!==null)for(const c of pol.cells)tile(c,0x4f7fa0,.55);
  const commands=$('mission-actions');commands.replaceChildren();const asked=pol?.arrived&&!pol.resolved,can=!busy&&b.status==='active'&&!asked&&u?.alive&&!b.acted.includes(u.id);document.body.classList.toggle('police-asking',!!asked);
  function cmd(label,type,value,enabled=true){const el=button(label,()=>run(type,value),{'data-mission-action':type,'aria-label':label});el.prepend(icon(type==='sprint'?'boots':type==='aid'?'medical':type==='recover'?'kit':type));if(!state.outing)el.append(text('small','1 ACTION','command-cost'));el.disabled=!can||!enabled;el.hidden=!enabled||b.status!=='active';commands.append(el);}
  cmd('Extract · south edge','extract',undefined,u?.cell.endsWith(',0'));
  if(u?.kit==='boots')cmd('Sprint','sprint',undefined,b.moved.includes(u.id));
  if(!target&&!m.recovered&&m.targetCell)cmd('Recover kit','recover',undefined,u&&dist(u.cell,m.targetCell)<=1);
  for(const p of b.players.filter(p=>p.id!==u?.id&&!p.evacuated)){
   if(!p.alive&&!p.helped)cmd(`Help ${p.name}`,'help',p.id,u&&dist(u.cell,p.cell)<=1);
   if(u?.kit==='medical'&&p.alive&&p.hp<p.maxHp)cmd(`Treat ${p.name} +3 HP`,'aid',p.id,!u.medicalUsed&&dist(u.cell,p.cell)<=1);
  }
  if(asked){const names=ids=>ids.map(id=>b.players.find(p=>p.id===id)?.name).join(', ')||'nobody';const down=policeOutcome(b,'BACK_OFF').taken.length>0;commands.replaceChildren(text('p',down?'The police are here. They take whoever is on the ground.':'The police are here, and all of you can still walk.','police-ask'));for(const [posture,label] of down?[['BACK_OFF','Back off'],['HELP_FRIENDS','Help your friends']]:[['BACK_OFF','Clear out']]){const cost=policeOutcome(b,posture),el=button(label,()=>run('police',posture),{'data-police':posture,'aria-label':`${label}. Taken: ${names(cost.taken)}`});el.append(text('small',cost.taken.length?`Taken: ${names(cost.taken)}`:'Everybody gets away'));if(!cost.taken.length)el.classList.add('all-away');el.disabled=busy;commands.append(el);}}
  const retreat=button('Withdraw from outing…',()=>{$('help-dialog').close();$('retreat-dialog').showModal();});retreat.setAttribute('aria-label','Retreat with standing crew');retreat.className='withdraw-command';retreat.disabled=busy||b.status!=='active'||!!asked;if(state.outing)$('retreat-dialog').querySelector('p').textContent=`Everyone still on their feet gets out. Anyone down stays behind and is missing, or taken if the police are coming. Aatami is carried out, hurt.${pulloutCost(state.outing.kind)}`;const end=$('end');$('outing-options').replaceChildren(retreat);{// Auto stands beside End round, and is the way back out of it while it runs.
   const on=getAuto(),says=on?'Stop':onHold()?'Carry on':'Auto',el=button(says,()=>getAuto()?setAuto(null):onHold()?setAuto(onHold()):orders(b).length>1?pick('auto'):setAuto(orders(b)[0]),{id:'auto-fight','aria-pressed':String(!!on)});if(!state.outing)$('utility-actions').replaceChildren(end);else{const kept=$('auto-fight');if(kept&&kept.textContent===says){kept.disabled=on?false:busy||b.status!=='active'||!!asked;if(!$('utility-actions').contains(end))$('utility-actions').append(end);}else{el.disabled=on?false:busy||b.status!=='active'||!!asked;$('utility-actions').replaceChildren(el,end);}}
   document.body.classList.toggle('auto-on',!!on);$('auto-note').textContent=on?`Auto: ${ORDERS[on].name}`:'';$('auto-note').hidden=!on;
   end.classList.toggle('ready',!busy&&b.status==='active'&&!b.players.some(p=>p.alive&&!p.evacuated&&!(b.acted.includes(p.id)&&b.moved.includes(p.id))));}

 }
 $('confirm-retreat').replaceWith(button('Retreat now',()=>{$('retreat-dialog').close();run('withdraw');},{id:'confirm-retreat'}));
 return {offer,willing:()=>state.phase==='battle'&&!!state.outing&&wayOut(getSession().battle).takes,setPortraitSource(fn){portrait=fn;},initial:preview,render,state:()=>copyState(),inBattle:()=>state.phase==='battle',commit(s){if(state.phase==='battle'){state.active.checkpoint=missionCheckpoint(s);settle(state,s);save();}},persist(){if(state.phase==='battle')state.active.checkpoint=missionCheckpoint(getSession());save();}};
 function copyState(){return structuredClone(state);}
}
