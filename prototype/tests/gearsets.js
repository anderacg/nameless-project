'use strict';
// The gear's balance and its sets (the owner, 2026-11-30: "Now rebalance all equipments and make set bonus"; data/gear.js BASES,
// GEAR_SETS; data/monsters.js ITEMS; core/items.js gearSets, setMods; world/parties.js gearMod, gearSkill; world/characters.js
// gearMod; ui/inventory.js setsHtml, itemSetHtml). The balance: ten rings no longer outweigh a body's armour; a two-handed weapon
// a fifth or more damage a second over the sword (it gives up the shield), the axe under it (it pierces); each beast's piece at
// least the ordinary gear of its beast's tier. The sets: a material's at 3, 5 and 7 pieces worn, a beast's set by its pieces, the
// beast slayer's by any of them, a people's armour; in your hero's numbers and a companion's, and shown in the inventory.
Kit.suite(({ok,info})=>{const t=T,P=t.P,G=t.G,I=t.ITEMS,S=t.GEAR_SETS,id=t.gearId;Kit.begin('soldier',1);Kit.world();G.mode='world';G.modal=false;
 const g0={...P.gear},none={};for(const k of t.EQUIP)none[k]=null;
 const wear=gear=>{Object.assign(P.gear,none,gear);t.SET_MODS.clear()},stat=k=>t.gm(k);
 try{
  // ---- the balance
  {const ring=I[id('ring',6)].m.hp,body=I[id('mail',6)].m.hp;ok(ring*10<=body,'ten adamant rings ('+ring*10+' health) no more than adamant armour ('+body+'): a ring was 14 each');
   const dps=(b,tr)=>{const m=I[id(b,tr)].m;return(6+(m.dmg||0))/(.48*(1+(m.cd||0)))},rows=[];let two=true,axe=true;
   for(let tr=0;tr<7;tr++){const sw=dps('sword',tr),gs=dps('greatsword',tr),wh=dps('warhammer',tr),ax=dps('axe',tr);rows.push(tr+': sword '+sw.toFixed(1)+', axe '+ax.toFixed(1)+', greatsword '+gs.toFixed(1)+', warhammer '+wh.toFixed(1));
    if(tr>=2&&(gs<sw*1.15||wh<sw*1.1))two=false;if(ax>sw*1.02)axe=false}
   info('damage a second by tier: '+rows.join('; '));
   ok(two,'from iron on, a two-handed weapon deals a tenth to a quarter more a second than the sword');ok(axe,'the axe, piercing armour, no more than the sword');
   const tierOf={wolf:1,boar:1,spider:1,scorpion:2,tiger:2,bear:2,troll:3,griffin:3,wyrm:4,widow:2,dragon:6},bad=[];
   for(const [it,base,b,k] of [['dragonscale','dragon','mail','hp'],['dragonhelm','dragon','helm','hp'],['dragonfang','dragon','greatsword','dmg'],['wyrmscale','wyrm','mail','hp'],['wyrmspear','wyrm','spear','dmg'],['trollclub','troll','warhammer','dmg'],['trollhide','troll','mail','hp'],['clawblade','tiger','sword','dmg'],['scorpplate','scorpion','mail','hp'],['griffhelm','griffin','helm','hp']]){
    const want=I[id(b,Math.min(6,tierOf[base]))].m[k];if(!(I[it].m[k]>=want*.98))bad.push(I[it].n+' '+k+' '+I[it].m[k]+' < '+want)}
   ok(!bad.length,'each beast\'s piece at least the ordinary gear of its beast\'s tier'+(bad.length?': not '+bad.join('; '):''))}
  // ---- a material's set: 3, 5 and 7 iron pieces worn
  {wear({});const b0=stat('block'),h0=t.heroStats().hp,ir=['head','body','arms','legs','feet'].map(k=>[k,id({head:'helm',body:'mail',arms:'gloves',legs:'greaves',feet:'boots'}[k],2)]);
   wear(Object.fromEntries(ir.slice(0,2)));const two=stat('block');wear(Object.fromEntries(ir.slice(0,3)));const three=stat('block');
   wear({...Object.fromEntries(ir),offhand:id('shield',2),cape:id('cloak',2)});const seven=stat('block'),D=S.material.iron.by;
   ok(Math.abs(two-b0)<1e-9&&Math.abs(three-b0-D[0].block)<1e-9&&Math.abs(seven-b0-D[2].block-I[id('shield',2)].m.block)<1e-9,'iron worn: two pieces nothing, three its first step (+'+Math.round(D[0].block*100)+'% less blocked), seven its last (+'+Math.round(D[2].block*100)+'%)');
   const sets=t.gearSets(P.gear),ir7=sets.find(s=>s.k==='iron');ok(ir7&&ir7.have===7&&ir7.step===3&&!ir7.next,'Ironclad: 7 of '+ir7?.of+' worn, its last step reached')}
  // ---- a beast's set, and the beast slayer's
  {wear({body:'dragonscale',head:'dragonhelm'});const two=t.setMods(P.gear);wear({body:'dragonscale',head:'dragonhelm',weapon:'dragonfang',cape:'dragoncloak'});const four=t.setMods(P.gear),D=S.named.dragon.at;
   ok(two.hp===D[2].hp&&!two.dmg&&four.dmg===D[4].dmg+0&&four.hp===D[4].hp&&four.regen===D[4].regen,'the Dragonborn set: two pieces +'+D[2].hp+' health; all four +'+D[4].hp+' health, +'+D[4].dmg+' damage, '+D[4].regen+' health a second');
   const sl=t.gearSets(P.gear).find(s=>s.kind==='beast');ok(sl&&sl.have===4&&sl.step===1,'and four beast pieces: the Beast Slayer\'s first step ('+sl?.have+' worn)');
   const h=t.heroStats(),base=t.HERO_BASE.hp;ok(h.hp>=base+I.dragonscale.m.hp+I.dragonhelm.m.hp+I.dragoncloak.m.hp+D[4].hp,'in your hero\'s numbers: '+h.hp+' health')}
  // ---- the same gear asked again (setMods: its last answer, no key made, while every slot holds what it held), then a slot changed in place
  {wear({body:'dragonscale',head:'dragonhelm'});const a=t.setMods(P.gear),b=t.setMods(P.gear),D=S.named.dragon.at;P.gear.weapon='dragonfang';P.gear.cape='dragoncloak';const c=t.setMods(P.gear);P.gear.cape=null;P.gear.weapon=null;const d=t.setMods(P.gear);
   ok(a===b&&a.hp===D[2].hp&&c!==a&&c.hp===D[4].hp&&c.dmg===D[4].dmg&&d.hp===D[2].hp&&!d.dmg,'the same gear asked again is its last answer; a slot changed in place is a new one at once (two pieces +'+a.hp+' health, four +'+c.hp+', two again +'+d.hp+')');
   t.SET_MODS.clear();ok(t.setMods(P.gear).hp===D[2].hp&&t.SET_MODS.size===2,'and SET_MODS cleared forgets it with the rest')}
  // ---- a people's armour
  {wear({body:'a_dwarf-runic-plate',head:'a_dwarf-rune-helm'});const m=t.setMods(P.gear);ok(m.hp===S.culture.dwarf.by[0].hp,'dwarven plate and a dwarven helm: the Dwarven Forge set (+'+m.hp+' health)')}
  // ---- a companion's
  {const cid=Object.keys(t.COMPS)[0],had=P.comps[cid];if(!had)P.comps[cid]={};const c=t.compInit(cid),ch=t.compOf(cid);const gg={...c.gear};
   try{Object.assign(c.gear,{head:id('helm',2),body:id('mail',2),arms:id('gloves',2),legs:id('greaves',2),feet:id('boots',2),offhand:id('shield',2)});t.SET_MODS.clear();const v=ch.gearMod('block');
    ok(Math.abs(v-I[id('shield',2)].m.block-S.material.iron.by[1].block)<1e-9,'a companion\'s too: six iron pieces, Ironclad\'s second step in its numbers ('+v.toFixed(2)+' less blocked)')}finally{c.gear=gg;if(!had)delete P.comps[cid]}}
  // ---- compared with what you wear, sets and all (the owner, 2026-11-30: "Make change to compare"; ui/inventory.js setChange, gearDiff;
  //      ui/invtools.js GearCompare): a third iron piece names the set it starts and counts its bonus; one taken off, the set it ends
  {wear({head:id('helm',2),body:id('mail',2)});const d=t.gearDiff(id('gloves',2),'arms').join(' '),txt=d.replace(/<[^>]+>/g,'');
   ok(/Ironclad set, 3 of 8/.test(txt)&&/\+2% less blocked damage/.test(txt),'a third iron piece: "'+txt+'"');
   wear({head:id('helm',2),body:id('mail',2),arms:id('gloves',2)});const e=t.gearDiff(id('helm',3),'head').join(' ').replace(/<[^>]+>/g,'');
   ok(/Ironclad set, down to 2 of 8: its bonus lost/.test(e)&&/-2% less blocked damage/.test(e),'a silver helm for the iron one: "'+e+'"');
   const h=t.GearCompare.html(id('gloves',2));wear({head:id('helm',2),body:id('mail',2)});const h2=t.GearCompare.html(id('gloves',2));
   ok(/Sets: less blocked damage/.test(h2)&&/Ironclad set/.test(h2),'the side-by-side compare too: a row of the sets\' bonus and the set it starts')}
  // ---- shown
  {wear({head:id('helm',2),body:id('mail',2),arms:id('gloves',2),body2:null,body3:null,offhand:'dragonhelm'});wear({head:id('helm',2),body:id('mail',2),arms:id('gloves',2)});
   G.mode='world';t.openInv();const txt=document.querySelector('#panel, .fb-inv, body').textContent;G.invSel='eq:head';t.renderInv();const det=document.body.textContent;
   ok(/Ironclad/.test(txt)&&/At 5/.test(txt),'the inventory shows the sets worn, each with its next step');ok(/Ironclad set/.test(det),'and a piece\'s details its set');
   G.invSel=null;t.act&&t.act('inv-close');G.mode='world'}
 }finally{Object.assign(P.gear,none,g0);t.SET_MODS.clear()}
 ok(!ERR.length,'no runtime errors'+(ERR.length?': '+ERR[0]:''));
});
