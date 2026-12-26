import {coverEdges,coverDescription} from './cover-edges.js?v=3';
import {routes,forecast,shoveView,threats,coordinate,coverName,weapon} from './tactics.js?v=13';

export function tacticalUI({getSession,button,tile,edgeMark,intentLine,run,hint,refresh,aim,isAiming,cancelAim,brief=()=>false,offer=()=>null}){
  let preview=null;
  const $=id=>document.getElementById(id);
  function pick(type,value){cancelAim?.();preview={type,value};refresh();$('commit-preview')?.focus({preventScroll:true});}
  // What a shove would do, in the words on the card. It is the plan in the
  // picture that matters, so it says whose attack is off.
  const shoveOf=(b,u,t)=>getSession().shove?shoveView(b,u,t):{valid:false};
  const reaches=(u,t)=>{const b=getSession().battle;return forecast(b,u,t).valid||shoveOf(b,u,t).valid;};
  function shoveWords(b,t,s){
    const name=id=>{const p=b.players.find(v=>v.id===id);return p?p.name.split(' ')[0]:b.enemies.find(v=>v.id===id).label;},plan=cell=>threats(b,cell&&{id:t.id,cell}).views.find(v=>v.id===t.id),now=plan(),then=plan(s.to);
    const off=now?.valid&&now.type==='attack'&&!(then.valid&&then.type==='attack')&&t.hp>s.hpDamage;
    return `Shove ${t.label} ${s.hits==='wall'?`against something hard: −${s.hpDamage} HP`:s.hits==='person'?`into ${name(s.other)}: −${s.hpDamage} HP each`:'back a step'}${off?`${s.hits?'. T':', and t'}he attack on ${name(now.target)} is off`:''}.`;
  }
  function cancel(retainAim=false){preview=null;if(!retainAim)cancelAim?.();}
  function render(action,busy){
    const b=getSession().battle,u=b.players.find(v=>v.id===b.selectedId),enabled=!busy&&b.status==='active'&&u?.alive;
    const moveReady=enabled&&!b.moved.includes(u.id),actReady=enabled&&!b.acted.includes(u.id);
    for(const el of document.querySelectorAll('[data-action]')){const a=el.dataset.action;el.disabled=a==='move'?!moveReady:!actReady||a==='reload'&&(!u.maxAmmo||u.ammo===u.maxAmmo)||a==='item'&&(!u.itemIds.length||u.hp===u.maxHp);}
    for(const el of document.querySelectorAll('#roster button')){const p=b.players.find(v=>v.id===el.dataset.unitid);el.disabled=busy||b.status!=='active'||!p.alive;
      el.querySelector('small').textContent=`${weapon(p).name}${p.maxAmmo?` ${p.ammo}/${p.maxAmmo}`:''} · ${p.alive?`MOVE ${b.moved.includes(p.id)?'—':'✓'}  ACT ${b.acted.includes(p.id)?'—':'✓'}${p.carrying?` · CARRIES IT (${p.reach??4})`:''}`:'DOWN'}`;
    }
    const choices=$('choices');choices.replaceChildren();choices.hidden=!enabled||!['move','attack'].includes(action)||(document.body.dataset.scenario==='crew-run'&&!!preview);
    if(enabled&&action==='move'&&moveReady)for(const [cell,path] of routes(b,u)){if(!path.length)continue;tile(cell,0x77b9ba,.15);choices.append(button(coordinate(cell),()=>pick('move',cell),{'data-cell':cell,'aria-label':`Preview move to ${coordinate(cell)} · ${coverName(b,cell)}`}));}
    if(enabled&&action==='attack'&&actReady)for(const t of b.enemies.filter(v=>v.alive)){const f=forecast(b,u,t),near=shoveOf(b,u,t).valid,el=button(`${t.label} · ${!f.valid&&near?'shove':f.valid?`${f.chance}% · ${f.hpDamage} HP + ${f.guardDamage} guard`:f.reason}`,()=>pick('attack',t.id),{'data-target':t.id});el.disabled=!f.valid&&!near;choices.append(el);}
    const card=$('tactical-preview');card.replaceChildren();card.hidden=!preview||!enabled;
    let destination=null;
    if(preview&&enabled){let text,valid=false,yes=true,push=null;
      if(preview.type==='move'){
        const path=routes(b,u).get(preview.value);valid=moveReady&&!!path?.length;
        if(valid){destination={id:u.id,cell:preview.value};for(const [i,c] of path.entries()){tile(c,0x81c8d0,.25);intentLine?.(i?path[i-1]:u.cell,c,0x79cdd5);}
          const shots=b.enemies.filter(v=>v.alive).map(t=>({t,f:forecast(b,u,t,preview.value)})).filter(v=>v.f.valid);
          text=`${coordinate(u.cell)} → ${path.map(coordinate).join(' → ')} · ${path.length}/${u.reach??4} steps. ${coverDescription(b,preview.value)} ${actReady?`Action remains. Attacks here: ${shots.map(({t,f})=>`${t.label} ${f.chance}%`).join(', ')||'none'}.`:'Action already used.'}`;
          // The night fight says only what the picture cannot (owner, 2026-10-26).
          if(brief()){const risk=threats(b,destination).totals[u.id];text=`${coverEdges(b,preview.value).length?'Behind cover.':'In the open.'}${actReady?shots.length?` From here: ${shots.map(({t,f})=>`${t.label} ${f.chance}%`).join(', ')}.`:' Nobody in reach.':''}${risk?` They can take up to ${risk.hp} HP.`:''}`;}}
      }else if(preview.type==='offer'){const o=offer();valid=actReady&&!!o;text=o?.text;yes=!!o?.takes;
      }else{const t=b.enemies.find(v=>v.id===preview.value),f=forecast(b,u,t),s=shoveOf(b,u,t);if(actReady&&s.valid){push=shoveWords(b,t,s);if(!s.hits){tile(s.to,0xd8b25a,.34);intentLine?.(t.cell,s.to,0xd8b25a);}if(!f.valid){valid=true;yes=false;tile(t.cell,0xf9b870,.6);}}if(actReady&&f.valid){valid=true;tile(t.cell,0xf9b870,.6);text=`${u.label} → ${t.label}: ${f.chance}% to hit; ${f.hpDamage} HP + ${f.guardDamage} guard if hit. ${f.cover==='partial'?`${f.coverEdge.toUpperCase()} cover: −25 points. `:f.flanked?'FLANKED: cover gives no protection. ':''}${moveReady?'Movement remains available.':'Movement used.'}`;
        if(valid&&brief())text=`${f.chance}% to hit ${t.label}: ${[f.hpDamage&&`−${f.hpDamage} HP`,f.guardDamage&&`−${f.guardDamage} guard`].filter(Boolean).join(', ')}.${f.cover==='partial'?' Their cover costs you 25%.':f.flanked?' You are past their cover.':''}`;}}
      if(valid){const target=preview.value,shoving=()=>{cancel();run('shove',target);};for(const line of [text,push])if(line){const p=document.createElement('p');p.textContent=line;card.append(p);}if(preview.type==='attack'&&u.equipment.includes('handgun')&&aim)card.append(button(isAiming()?'Overview':'Aim view',()=>aim(preview.value),{id:'aim-preview','aria-pressed':String(isAiming()),'aria-label':'Toggle gun aiming view'}));if(yes)card.append(button({move:'Confirm move',offer:'Offer it'}[preview.type]??(push?u.equipment.includes('handgun')?'Shoot':'Hit':'Confirm attack'),()=>{const p=preview;cancel(p.type==='attack');run(p.type,p.value);},{id:'commit-preview'}));if(push)card.append(button('Shove',shoving,{id:yes?'shove-preview':'commit-preview'}));card.append(button(yes||push?'Cancel':'Back',()=>{cancel();refresh();}));}
      else {cancel();card.hidden=true;}
    }
    const danger=threats(b,destination),panel=$('enemy-plans');panel.replaceChildren();
    const summary=document.createElement('p'),total=danger.totals[u?.id];
    summary.textContent=`ENEMY PLANS · ${destination?'AFTER PREVIEWED MOVE':'CURRENT POSITIONS'} · ${u?.label}: ${total?`${total.attacks} attacks, up to ${total.hp} HP + ${total.guard} guard damage${total.hp>=u.hp?' · POTENTIALLY LETHAL':''}`:'no planned hits'}`;
    if(intentLine)summary.textContent=total?`${document.body.classList.contains('outing')?'Up to':`${u.name}: up to`} ${total.hp} HP / ${total.guard} guard at risk${destination?' after this move':''}${total.hp>=u.hp?' · MAY FALL':''}`:'ENEMY PLANS · '+(destination?'AFTER THIS MOVE':'THIS ROUND');
    summary.hidden=!!intentLine&&!total&&!destination;panel.append(summary);
    for(const v of danger.views){const enemy=b.enemies.find(p=>p.id===v.id);if(!enemy.alive)continue;const t=b.players.find(p=>p.id===v.target);
      const text=`${enemy.label} · ${v.path.length?`→ ${coordinate(v.to)} · `:''}${v.type==='attack'?`tracks ${t?.label} · ${v.valid?`${v.chance}% · ${v.hpDamage} HP + ${v.guardDamage} guard${v.cover==='partial'?' · COVER':v.flanked?' · FLANKED':''}`:v.reason+' — CANCELLED'}`:v.reason}`;
      const p=document.createElement('div');p.className='enemy-plan '+(!v.valid?'cancelled':'');p.textContent=intentLine?`${enemy.label} → ${v.type==='attack'?t?.name.split(' ')[0]||'—':coordinate(v.to)} · ${v.valid&&v.type==='attack'?`${v.chance}% · ${v.hpDamage} HP / ${v.guardDamage} guard`:v.reason}`:text;panel.append(p);
      if(v.valid){tile(v.to,0xdb946f,.19);if(v.type==='attack'){const targetCell=destination?.id===t.id?destination.cell:t.cell;tile(targetCell,0xf07862,.20);intentLine?.(v.to,targetCell,0xce765c);}}
    }
    for(const [c,cover] of b.cover){if(cover.hardBlock)tile(c,0x8dacc6,.18);else edgeMark(c,cover.edge,0xe4ce92,.65);}
    $('tactical-legend').textContent='Blue: full cover / blocks route & sight · Gold edge: low cover / −25 points across it; sides exposed; walk around · Red: planned danger';
  }
  return {pick,cancel,render,reaches,previewed:()=>preview,targetId:()=>preview?.type==='attack'?preview.value:null,confirm:()=>{if(preview)$('commit-preview')?.click();}};
}
