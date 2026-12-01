'use strict';
// Generic stats stay consistent across attribute nodes, bonus nodes and live readouts.
window.RUN=()=>{const {ok,exc,out}=Kit.report(),t=T;
 try{
  const nodes=Object.values(t.TREE),attributes=nodes.filter(n=>n.attribute),stats=t.STAT_ICON;
  ok(Object.keys(t.ATTRS).every(k=>attributes.some(n=>n.attribute===k))&&attributes.every(n=>t.nodeIcon(n)===t.statIconName(n.attribute)),'all four attributes retain their identity and use a generic attribute icon');
  ok(attributes.every(n=>!n.m.attr&&Object.values(n.m).every(v=>typeof v==='number'||typeof v==='object')),'attribute presentation metadata does not reintroduce attribute modifiers or change bonus effects');
  ok(Object.values(stats).every(k=>t.UI_ILLUSTRATIONS[k])&&Object.entries(t.STAT_ART_SOURCES).every(([k,v])=>t.UI_ILLUSTRATIONS['stat_'+k]===t.UI_ILLUSTRATIONS[v]),'all generic attribute/stat keys resolve to existing painted artwork');
  ok(nodes.every(n=>t.UI_ILLUSTRATIONS[t.nodeIcon(n)]),'every tree node, including bonus and origin nodes, resolves to a registered icon');
  ok(nodes.filter(n=>n.t==='b').every(n=>{const key=Object.keys(n.m).find(k=>k!=='learn'&&Object.hasOwn(stats,k))||'learn';return t.nodeIcon(n)===t.statIconName(key)}),'all small bonus nodes select their generic stat instead of a named ability icon');
  ok(t.statIconName('hp')===t.statIconName('hpPct')&&t.statIconName('dmg')===t.statIconName('dmgPct')&&t.statIconName('mp')===t.statIconName('mpRegen'),'flat, percentage and pool-related bonuses keep a consistent stat family');
  ok(t.nodeIcon(t.TREE.oneh_whirl)==='skill_whirl'&&t.nodeIcon(t.TREE.oneh_flurry)==='skill_combo'&&t.nodeIcon(t.TREE.twoh_shake)==='skill_leap','named active skills, weapon arts and their upgrades retain action artwork');
  const e=document.createElement('div');for(const [label,key]of Object.entries(t.STAT_LABEL_KEYS)){e.innerHTML=t.fbStat('skills',label,10)+t.fbMeter('skills',label,10,100);ok(e.querySelectorAll('[data-ui-icon="'+t.statIconName(key)+'"]').length===2,label+' uses the same generic icon in values and meters');}
  ok(t.UI_ILLUSTRATIONS[t.statIconName('hp')]===t.UI_ILLUSTRATIONS.fitness&&t.UI_ILLUSTRATIONS[t.statIconName('sp')]===t.UI_ILLUSTRATIONS.stamina&&t.UI_ILLUSTRATIONS[t.statIconName('morale')]===t.UI_ILLUSTRATIONS.morale,'health, stamina and morale match the existing campaign HUD pictures');
  ok(t.statDisplayIcon('Gold','gold')==='gold'&&t.statIconName('constructor')==='stat_generic','unrelated labels keep their art and unknown stats receive the neutral generic icon');
  const s=t.ST.hum_spear,c=new t.UnitCard({key:'hum_spear',s});e.innerHTML=t.unitNumbers(s).map(row=>c.bar(row,t.ucMax(),null)).join('');ok(t.unitNumbers(s).every(([id])=>e.querySelector('[data-stat="'+id+'"] [data-ui-icon="'+t.statIconName(id)+'"]')),'all unit-card stat rows use the same stat mapping as the tree');
  e.innerHTML=c.meter({label:'Mana',v:20,max:40},' uc-meter');ok(e.querySelector('[data-ui-icon="'+t.statIconName('mp')+'"]')&&/20 \/ 40/.test(e.textContent),'mana readouts retain their value and use the shared generic mana icon');
  const owner={lv:20,tree:['oneh_str','spell_clarity','athl_end'],sk:Object.fromEntries(Object.keys(t.SKILLS).map(k=>[k,{lv:100,xp:0}]))};e.innerHTML=t.treeTotals(owner);ok(['hp','sp','mp'].every(k=>e.querySelector('[data-ui-icon="'+t.statIconName(k)+'"]')),'character tree-bonus summaries use the same health, stamina and mana artwork');
  const saved={whole:t.G.skWhole,grow:t.G.skGrow,rot:t.G.skRot};try{t.G.skWhole=false;t.G.skGrow=false;e.innerHTML=t.treeSvg(owner,'oneh');const shown=[...e.querySelectorAll('.tp-node:not(.far)')];ok(shown.length&&shown.every(n=>n.querySelector('[data-ui-icon]'))&&shown.filter(n=>t.TREE[n.dataset.arg].t==='b').length>0,'every selected-slice node, including small bonuses, renders an icon');ok(!e.querySelector('.tp-node.far image'),'distant slices retain lightweight bodies without redundant icons');t.G.skWhole=true;e.innerHTML=t.treeSvg(owner,'oneh');ok(!e.querySelector('.tp-node image'),'the full-wheel overview retains its lightweight rendering');}finally{t.G.skWhole=saved.whole;t.G.skGrow=saved.grow;t.G.skRot=saved.rot;}
 }catch(e){exc(e)}finally{out()}
};
