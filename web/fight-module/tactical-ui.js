import {coverEdges,coverDescription} from './cover-edges.js?v=3';
import {called} from './people.js?v=8';
import {routes,forecast,shoveView,throwView,looseBy,holdView,goView,knows,threats,coordinate,coverName,weapon} from './tactics.js?v=19';
import {onRails,tramNow} from './ground.js?v=2';
import {icon} from '../crew-run/icons.js?v=5';
import {ORDERS,ordersFor,stepUp} from './brain.js?v=7';

export function tacticalUI({getSession,button,tile,edgeMark,intentLine,run,hint,refresh,aim,isAiming,cancelAim,brief=()=>false,offer=()=>null,auto=()=>{},looseName=()=>'crate',street=()=>false}){
  let preview=null,lately=null;
  const $=id=>document.getElementById(id);
  function pick(type,value,cell){cancelAim?.();preview={type,value,cell};refresh();$('commit-preview')?.focus({preventScroll:true});}
  // What a shove would do, in the words on the card. It is the plan in the
  // picture that matters, so it says whose attack is off.
  const shoveOf=(b,u,t)=>getSession().shove?shoveView(b,u,t):{valid:false};
  const reaches=(u,t)=>{const b=getSession().battle;return forecast(b,u,t).valid||shoveOf(b,u,t).valid||getSession().hold&&holdView(b,u,t).valid;};
  /** Hurt, and none of his near: he would go if he was told to. */
  const goes=(u,t)=>!!getSession().hold&&goView(getSession().battle,u,t).valid;
  const FALLS={steps:'down the cellar steps',pit:'into the pit',trough:'into the trough'},onto=(b,s)=>!s.hits&&tramNow(b)&&onRails(b,s.to);
  /** Where a shove would put him, in a word over his head: only when the place has something to say about it. */
  const lands=(u,t)=>{const b=getSession().battle,s=shoveOf(b,u,t);return !s.valid?null:s.into?`shove · ${s.hits}`:onto(b,s)?'shove · rails':null;};
  const throwOf=(b,u,t)=>b.loose?throwView(b,u,t):{valid:false};
  const throws=(u,t)=>throwOf(getSession().battle,u,t).valid;
  // Five things you can do to a rival, each a button that says what it does
  // (v4.151). Short, because they are read side by side.
  const first=(b,id)=>{const p=b.players.find(v=>v.id===id);return p?p.name.split(' ')[0]:called(b.enemies.find(v=>v.id===id));};
  const callsOff=(b,t,changed)=>{const plan=c=>threats(b,c&&{id:t.id,...c}).views.find(v=>v.id===t.id),now=plan(),then=plan(changed);return now?.valid&&now.type==='attack'&&!(then.valid&&then.type==='attack')?`His attack on ${first(b,now.target)} is off.`:'';};
  const lost=f=>[f.hpDamage&&`−${f.hpDamage} health`,f.guardDamage&&`−${f.guardDamage} guard`].filter(Boolean).join(', ');
  function verbs(b,u,t,f){
    const S=getSession(),s=shoveOf(b,u,t),w=throwOf(b,u,t),gun=u.equipment.includes('handgun'),rows=[];
    if(f.valid)rows.push({act:'attack',name:gun?'Shoot':'Hit',short:`${f.chance}% · ${f.hpDamage?`−${f.hpDamage}`:`−${f.guardDamage} guard`}${f.cover==='partial'?' · his cover':''}`,says:`${f.chance}%: ${lost(f)}.${f.cover==='partial'?' His cover costs you 25%.':f.flanked?' You are past his cover.':''}`});
    if(s.valid){const off=t.hp>s.hpDamage?callsOff(b,t,{cell:s.to}):'';rows.push({act:'shove',name:'Shove',good:!!s.into||s.hits==='water'||onto(b,s)||!!off,short:`${s.hits==='water'?'into the water':s.into?`${FALLS[s.hits]} · −${s.hpDamage}`:onto(b,s)?'onto the rails':s.hits==='wall'?`−${s.hpDamage} · something hard`:s.hits==='person'?`into ${first(b,s.other)} · −${s.hpDamage}`:s.hpDamage?`back a step · −${s.hpDamage}`:'back a step'}${off&&!s.into&&s.hits!=='water'?' · stops his attack':''}`,says:s.hits==='water'?'Into the water. He is out of the fight.':s.into?`${FALLS[s.hits].replace(/^./,c=>c.toUpperCase())}: −${s.hpDamage} health, past his guard${t.hp>s.hpDamage?', and he loses a turn':''}.`:onto(b,s)?'Onto the rails. The tram is coming: he has to jump, and loses a turn.':`${s.hits==='wall'?`Against something hard: −${s.hpDamage} health.`:s.hits==='person'?s.hpDamage>1?`Into ${first(b,s.other)}: −${s.hpDamage} health, and −1 for ${first(b,s.other)}.`:`Into ${first(b,s.other)}: −${s.hpDamage} health each.`:s.hpDamage?`Back a step, and −${s.hpDamage} health.`:'Back a step.'}${off?` ${off}`:''}`});}
    if(S.hold&&holdView(b,u,t).valid){const off=callsOff(b,t,{held:u.id});rows.push({act:'hold',name:'Hold',good:!!off,short:off?'stops his attack':'he stays put',says:`He stays put this round.${off?` ${off}`:''}${t.guard?knows(b,u,'hold-them-there')?' His guard is gone.':' Blows go past his guard.':''}`});}
    if(w.valid){const off=t.hp>w.hpDamage?callsOff(b,t,{halted:true}):'',m=b.mission;rows.push({act:'throw',name:`Throw the ${looseName(w.thing)}`,good:!!off,short:`${w.hpDamage?`−${w.hpDamage}`:`−${w.guardDamage} guard`} · ${off?'stops his attack':'loud'}`,says:`${w.hpDamage?`−${w.hpDamage} health`:`−${w.guardDamage} guard`}${t.hp>w.hpDamage?', and he stays put':''}.${off?` ${off}`:''}${knows(b,u,'everyone-knows')?'':m?.police?m.police.afterRound===null?' Loud: police +1.':'':m&&!m.arrival?' Loud: pressure +1.':''}`});}
    if(S.hold&&goView(b,u,t).valid)rows.push({act:'go',name:'Tell him to go',good:true,short:'he leaves the fight',says:`${knows(b,u,'loud')?'He is hurt':'He is hurt and alone'}. He leaves, and ${knows(b,u,'split-the-difference')?'his things stay here':'keeps his things'}.`});
    // Out of reach, the quiet thing comes first: the yellow one is what you would mostly want.
    return f.valid?rows:rows.sort((a,b)=>(b.act==='go')-(a.act==='go'));
  }
  /** The blow worth offering first: whoever can be hit from here, and hurt most surely. Else a few steps away. */
  function bestHit(u){
    const b=getSession().battle,foes=b.enemies.filter(t=>t.alive&&!t.evacuated),now=foes.map(t=>({t,f:forecast(b,u,t)})).filter(v=>v.f.valid).sort((x,y)=>y.f.chance*(y.f.hpDamage+.4*y.f.guardDamage)-x.f.chance*(x.f.hpDamage+.4*x.f.guardDamage));
    if(now.length)return {id:now[0].t.id,says:now.length>1?`${now.length} in reach`:`${now[0].f.chance}% · ${now[0].f.hpDamage?`−${now[0].f.hpDamage}`:`−${now[0].f.guardDamage} guard`}`,only:now.length===1};
    const near=foes.filter(t=>stepUp(b,u,t));return near.length?{id:near[0].id,says:'step up first',only:near.length===1}:null;
  }
  /** Everything else this one could do to somebody right now: one of each kind, on whoever it does most to. */
  function specials(u){
    const b=getSession().battle,by=new Map();for(const t of b.enemies.filter(t=>t.alive&&!t.evacuated))for(const r of verbs(b,u,t,forecast(b,u,t))){if(r.act==='attack')continue;const had=by.get(r.act);if(!had||r.good&&!had.good)by.set(r.act,{...r,target:t.id,name:r.act==='go'?`Tell ${called(t)} to go`:`${r.name} ${r.act==='throw'?'at ':''}${called(t)}`});}
    return [...by.values()].sort((x,y)=>!!y.good-!!x.good);
  }
  const f0=(b,u,t)=>forecast(b,u,t).valid;
  function cancel(retainAim=false){preview=null;if(!retainAim)cancelAim?.();}
  function render(action,busy){
    const b=getSession().battle,u=b.players.find(v=>v.id===b.selectedId),enabled=!busy&&b.status==='active'&&u?.alive;
    const moveReady=enabled&&!b.moved.includes(u.id),actReady=enabled&&!b.acted.includes(u.id);
    for(const el of document.querySelectorAll('[data-action]')){const a=el.dataset.action;el.disabled=a==='move'?!moveReady:!actReady||a==='reload'&&(!u.maxAmmo||u.ammo===u.maxAmmo)||a==='item'&&(!u.itemIds.length||u.hp===u.maxHp);}
    for(const el of document.querySelectorAll('#roster button')){const p=b.players.find(v=>v.id===el.dataset.unitid);el.disabled=busy||b.status!=='active'||!p.alive;
      el.querySelector('small').textContent=`${weapon(p).name}${p.maxAmmo?` ${p.ammo}/${p.maxAmmo}`:''} · ${p.alive?`MOVE ${b.moved.includes(p.id)?'—':'✓'}  ACT ${b.acted.includes(p.id)?'—':'✓'}${p.carrying?` · CARRIES IT (${p.reach??4})`:''}`:'DOWN'}`;
    }
    const choices=$('choices');choices.replaceChildren();choices.hidden=!enabled||!['move','attack'].includes(action)||(document.body.dataset.scenario==='crew-run'&&!!preview);
    if(enabled&&action==='move'&&moveReady)for(const [cell,path] of routes(b,u)){if(!path.length)continue;
      // In the night fight a square says what standing on it costs (v4.132): nobody reaches you there, or they do.
      if(brief()){const t=threats(b,{id:u.id,cell}).totals[u.id];tile(cell,t?.hp?0xff6f55:t?.guard?0xf0b14f:0x52dcc8,t?.hp?.42:.5,false,!!t?.hp);}else tile(cell,0x77b9ba,.15);choices.append(button(coordinate(cell),()=>pick('move',cell),{'data-cell':cell,'aria-label':`Preview move to ${coordinate(cell)} · ${coverName(b,cell)}`}));}
    if(enabled&&action==='attack'&&actReady)for(const t of b.enemies.filter(v=>v.alive)){const f=forecast(b,u,t),near=shoveOf(b,u,t).valid,far=throwOf(b,u,t).valid||goes(u,t),el=button(`${called(t)} · ${!f.valid&&(near||far)?near?'shove':throwOf(b,u,t).valid?'throw':'tell him to go':f.valid?`${f.chance}% · ${f.hpDamage} HP + ${f.guardDamage} guard`:f.reason}`,()=>pick('attack',t.id),{'data-target':t.id});el.disabled=!f.valid&&!near&&!far;choices.append(el);}
    const card=$('tactical-preview');card.replaceChildren();card.hidden=!preview||!enabled;
    let destination=null;
    if(preview&&enabled){let text,valid=false,yes=true,rows=[];
      if(preview.type==='move'){
        const path=routes(b,u).get(preview.value);valid=moveReady&&!!path?.length;
        if(valid){destination={id:u.id,cell:preview.value};for(const [i,c] of path.entries()){tile(c,0x81c8d0,.25);intentLine?.(i?path[i-1]:u.cell,c,0x79cdd5);}
          const shots=b.enemies.filter(v=>v.alive).map(t=>({t,f:forecast(b,u,t,preview.value)})).filter(v=>v.f.valid);
          text=`${coordinate(u.cell)} → ${path.map(coordinate).join(' → ')} · ${path.length}/${u.reach??4} steps. ${coverDescription(b,preview.value)} ${actReady?`Action remains. Attacks here: ${shots.map(({t,f})=>`${called(t)} ${f.chance}%`).join(', ')||'none'}.`:'Action already used.'}`;
          // The night fight says only what the picture cannot (owner, 2026-10-26).
          if(brief()){const risk=threats(b,destination).totals[u.id];text=`${coverEdges(b,preview.value).length?'Behind cover.':'In the open.'}${actReady?shots.length?` From here: ${shots.map(({t,f})=>`${called(t)} ${f.chance}%`).join(', ')}.`:' Nobody in reach.':''}${risk?.hp?` They can take up to ${risk.hp} health.`:risk?' They only get your guard.':' Nobody can hit you there.'}`;const thing=actReady&&b.loose?looseBy(b,preview.value):null;if(thing)text+=` A ${looseName(thing)} to throw.`;}}
      }else if(preview.type==='charge'){
        // He is out of reach, but not out of reach of somebody who takes a few steps.
        const t=b.enemies.find(v=>v.id===preview.value),f=forecast(b,u,t,preview.cell),path=routes(b,u).get(preview.cell);valid=moveReady&&actReady&&f.valid&&!!path?.length;
        if(valid){destination={id:u.id,cell:preview.cell};for(const [i,c] of path.entries()){tile(c,0x81c8d0,.25);intentLine?.(i?path[i-1]:u.cell,c,0x79cdd5);}tile(t.cell,0xf9b870,.6);const risk=threats(b,destination).totals[u.id];
          text=`${f.chance}% to hit ${called(t)}: ${[f.hpDamage&&`−${f.hpDamage} health`,f.guardDamage&&`−${f.guardDamage} guard`].filter(Boolean).join(', ')}. ${risk?.hp?`They can take up to ${risk.hp} back.`:'Nobody can hit you there.'}`;rows=verbs(b,u,t,f).filter(r=>['throw','go'].includes(r.act));if(rows.length){rows.unshift({act:'charge',short:`${f.chance}% · ${f.hpDamage?`−${f.hpDamage}`:`−${f.guardDamage} guard`}${risk?.hp?` · −${risk.hp} back`:''}`,name:u.equipment.includes('handgun')?'Step up and shoot':'Step up and hit',says:`${f.chance}%: ${lost(f)}. ${risk?.hp?`They can take up to ${risk.hp} back.`:'Nobody can hit you there.'}`});}}
      }else if(preview.type==='auto'){valid=true;yes=false;const orders=ordersFor(b);text='Auto. They fight by themselves until you stop them, or until something needs you.';for(const [i,id] of orders.entries()){const el=button(ORDERS[id].name,()=>{cancel();auto(id);},{class:'order',id:i?`order-${id}`:'commit-preview'}),says=document.createElement('small');says.textContent=ORDERS[id].says;el.append(says);card.append(el);}
      }else if(preview.type==='offer'){const o=offer();valid=actReady&&!!o;text=o?.text;yes=!!o?.takes;
      }else{const t=b.enemies.find(v=>v.id===preview.value),f=forecast(b,u,t),s=shoveOf(b,u,t);if(actReady&&s.valid&&(!s.hits||s.into)){tile(s.into??s.to,0xd8b25a,.34);intentLine?.(t.cell,s.into??s.to,0xd8b25a);}if(actReady){const all=verbs(b,u,t,f);if(all.length>1||all.length&&!f.valid){rows=all;valid=true;tile(t.cell,0xf9b870,.6);}}if(actReady&&f.valid){valid=true;tile(t.cell,0xf9b870,.6);text=`${u.label} → ${called(t)}: ${f.chance}% to hit; ${f.hpDamage} HP + ${f.guardDamage} guard if hit. ${f.cover==='partial'?`${f.coverEdge.toUpperCase()} cover: −25 points. `:f.flanked?'FLANKED: cover gives no protection. ':''}${moveReady?'Movement remains available.':'Movement used.'}`;
        if(valid&&brief())text=`${f.chance}% to hit ${called(t)}: ${[f.hpDamage&&`−${f.hpDamage} health`,f.guardDamage&&`−${f.guardDamage} guard`].filter(Boolean).join(', ')}.${f.cover==='partial'?' Their cover costs you 25%.':f.flanked?' You are past their cover.':''}`;}}
      if(valid&&rows.length){
        const p=document.createElement('p'),t=b.enemies.find(v=>v.id===preview.value),pick=preview;p.textContent=`${called(t).replace(/^./,c=>c.toUpperCase())}: ${t.hp} health${t.guard?`, ${t.guard} guard`:''}`;card.append(p);
        const foot=document.createElement('div');foot.className='foot';
        for(const [i,r] of rows.entries()){const el=button(r.name,()=>{if(!preview)return;/* the second tap of a double one */cancel(r.act==='attack');if(r.act==='charge')Promise.resolve(run('move',pick.cell)).then(()=>run('attack',t.id));else run(r.act,t.id);},{class:'verb','data-verb':r.act,id:i?`${r.act}-preview`:'commit-preview'}),says=document.createElement('small');says.textContent=street()?r.short??r.says:r.says;if(street()){const name=document.createElement('strong');name.textContent=r.name;el.replaceChildren(icon(r.act==='charge'?'attack':r.act),name);el.setAttribute('aria-label',`${r.name}. ${r.says}`);}el.append(says);card.append(el);}
        if(preview.type==='attack'&&f0(b,u,t)&&u.equipment.includes('handgun')&&aim)foot.append(button(isAiming()?'Overview':'Aim view',()=>aim(t.id),{id:'aim-preview','aria-pressed':String(isAiming()),'aria-label':'Toggle gun aiming view'}));
        foot.append(button('Cancel',()=>{cancel();refresh();}));card.append(foot);
      }else if(valid){if(text){const p=document.createElement('p');p.textContent=text;card.prepend(p);}if(preview.type==='attack'&&u.equipment.includes('handgun')&&aim)card.append(button(isAiming()?'Overview':'Aim view',()=>aim(preview.value),{id:'aim-preview','aria-pressed':String(isAiming()),'aria-label':'Toggle gun aiming view'}));if(yes)card.append(button({move:brief()?'Go there':'Confirm move',offer:'Offer it',charge:u.equipment.includes('handgun')?'Step up and shoot':'Step up and hit'}[preview.type]??(brief()?u.equipment.includes('handgun')?'Shoot':'Hit':'Confirm attack'),()=>{const p=preview;if(!p)return;/* the second tap of a double one */cancel(p.type==='attack');if(p.type==='charge')Promise.resolve(run('move',p.cell)).then(()=>run('attack',p.value));else run(p.type,p.value);},{id:'commit-preview'}));card.append(button(yes||preview.type==='auto'?'Cancel':'Back',()=>{cancel();refresh();}));}
      else {cancel();card.hidden=true;}
    }
    const danger=lately=threats(b,destination),panel=$('enemy-plans');panel.replaceChildren();
    const summary=document.createElement('p'),total=danger.totals[u?.id];
    summary.textContent=`ENEMY PLANS · ${destination?'AFTER PREVIEWED MOVE':'CURRENT POSITIONS'} · ${u?.label}: ${total?`${total.attacks} attacks, up to ${total.hp} HP + ${total.guard} guard damage${total.hp>=u.hp?' · POTENTIALLY LETHAL':''}`:'no planned hits'}`;
    if(intentLine)summary.textContent=total?`${document.body.classList.contains('outing')?'Up to':`${u.name}: up to`} ${total.hp} HP / ${total.guard} guard at risk${destination?' after this move':''}${total.hp>=u.hp?' · MAY FALL':''}`:'ENEMY PLANS · '+(destination?'AFTER THIS MOVE':'THIS ROUND');
    summary.hidden=!!intentLine&&!total&&!destination;panel.append(summary);
    for(const v of danger.views){const enemy=b.enemies.find(p=>p.id===v.id);if(!enemy.alive)continue;const t=b.players.find(p=>p.id===v.target);
      const text=`${called(enemy)} · ${v.path.length?`→ ${coordinate(v.to)} · `:''}${v.type==='attack'?`tracks ${t?.label} · ${v.valid?`${v.chance}% · ${v.hpDamage} HP + ${v.guardDamage} guard${v.cover==='partial'?' · COVER':v.flanked?' · FLANKED':''}`:v.reason+' — CANCELLED'}`:v.reason}`;
      const p=document.createElement('div');p.className='enemy-plan '+(!v.valid?'cancelled':'');p.textContent=intentLine?`${called(enemy)} → ${v.type==='attack'?t?.name.split(' ')[0]||'—':coordinate(v.to)} · ${v.valid&&v.type==='attack'?`${v.chance}% · ${v.hpDamage} HP / ${v.guardDamage} guard`:v.reason}`:text;panel.append(p);
      if(v.valid){tile(v.to,0xdb946f,.19);if(v.type==='attack'){const targetCell=destination?.id===t.id?destination.cell:t.cell;tile(targetCell,0xf07862,.20);if(!street())intentLine?.(v.to,targetCell,0xce765c);}}
    }
    for(const [c,cover] of b.cover){if(cover.hardBlock)tile(c,0x8dacc6,.18);else edgeMark(c,cover.edge,0xe4ce92,.65);}
    $('tactical-legend').textContent='Blue: full cover / blocks route & sight · Gold edge: low cover / −25 points across it; sides exposed; walk around · Red: planned danger';
  }
  return {bestHit,specials,coming:()=>lately?.views.filter(v=>v.valid&&v.type==='attack')??[],pick,cancel,render,reaches,throws,goes,lands,previewed:()=>preview,targetId:()=>['attack','charge'].includes(preview?.type)?preview.value:null,stepUp:(u,t)=>brief()?stepUp(getSession().battle,u,t):null,confirm:()=>{if(preview)$('commit-preview')?.click();}};
}
