'use strict';
// What falls in a fight (battle/drops.js, data/drops.js DROPS; the owner, 2026-11-09: "drops something on the ground like just cool dot
// effects or small icons for exp and items", "can you make this drops in the other battle type too?"; doc/ACTION_DESIGN.md §0): a foe
// fallen bursts into gold dots to your hero and blue ones to the soldier who felled it; coins and gear (a beast's hide) on the ground,
// drawn in by your hero or a companion who comes near, into purse and bag (a full bag leaves it); won, the rest gathered, lost, left;
// what the field gave off the fight's own spoils and listed in its report; a group ranked up flashes; off (the tests' harness), nothing.
Kit.suite(({ok})=>{
 const t=T,P=t.P,G=t.G,W=t.W;Kit.begin('soldier',1);Kit.clear();Kit.world();t.GUIDE.on=false;
 const D=t.DROPS,keep={on:D.on,loot:D.loot,coin:D.coin.chance,gear:D.gear,carc:t.CARCASS.on,world:t.WORLD_BATTLE.on};
 // (the field's drops as they are with CARCASS off; on, a fight on the map leaves its things on the fallen: tests/carcasses.js)
 // (and a fight on a field of its own, as in a cave: on the map your hero's gold motes are WorldCombat's, tests/worldcombat.js, and it
 //  ends with no results window)
 t.CARCASS.on=false;t.WORLD_BATTLE.on=false;
 const fight=()=>{Kit.world();P.troops={hum_foot:4};const band=t.asParty({kind:'bandits',x:P.x+20,y:P.y,troops:Array(4).fill('militia')});W.lords=[];W.patrols=[];W.monsters=[];t.bandits.length=0;t.bandits.push(band);
  G.enc={kind:'party',ref:band,list:band.troops.slice(),allies:[],foes:[],mine:true};t.startBattle({enemies:G.enc.list,tournament:false});const b=t.B;for(let i=0;i<600&&b.muster?.active;i++)t.updateBattle(.05);t.battlePause(false);// (the armies formed up, then begun)
  const h=b.hero,mine=b.units.filter(u=>u.team===0&&!u.hero&&!u.comp),foes=b.units.filter(u=>u.team===1);for(const f of foes){f.cd=99;f.s={...f.s,spd:0};f.hp=f.max=1e6}/* (none falls but as the test fells it) */return {b,h,mine,foes,d:t.BattleDrops.of(b)}};
 const run=(n,dt=.05)=>{for(let i=0;i<n&&t.B;i++)t.updateBattle(dt)};
 try{
  D.on=true;D.loot=true;D.coin.chance=1;D.gear=1;
  // ---- a foe falls: its dots, its loot on the ground, nothing on the battle or its men
  {const {b,h,mine,foes,d}=fight(),f=foes[0];f.x=h.x+200;f.y=h.y;t.BattleDrops.struck(f,mine[0]);f.hp=0;run(1);
   ok(d.ground.some(g=>g.k==='gold'&&g.n>=D.coin.n[0]&&g.n<=D.coin.n[1])&&d.ground.some(g=>g.k==='gear'&&t.ITEMS[g.id]),'a bandit falls: coins and a piece of gear on the ground where he fell ('+d.ground.map(g=>g.k).join(', ')+')');
   ok(d.orbs.filter(o=>o.to===h).length===D.dots.xp&&d.orbs.filter(o=>o.to===mine[0]).length===D.dots.troop,'its dots: '+D.dots.xp+' gold to your hero, '+D.dots.troop+' blue to the soldier who felled it');
   ok(!Object.keys(b).some(k=>/drop|orb/i.test(k))&&!Object.keys(f).some(k=>/drop|orb/i.test(k)),'nothing of it on the battle or its men (its own state, so no battle\'s numbers move)');
   // (its line seen while they fly in, as "Bag full" below: it shows .9 s from the first dot home, so read only after 30 frames it was
   // gone where the first came home within .6 s (the dots' burst by Math.random: the seed's draws moved with 711050a's camps))
   let saw=false;for(let i=0;i<30;i++){run(1);saw=saw||b.floats.some(x=>/\+\d+ XP/.test(x.t))}ok(!d.orbs.some(o=>o.to===h&&!o.item)&&saw,'the dots reach your hero: "+'+D.xp+' XP" over him');
   // ---- walked near, drawn in: the gold into your purse, the gear into your bag
   const g0=P.gold,gear=d.ground.find(g=>g.k==='gear').id,n0=P.inv.filter(s=>s&&s.id===gear).length;h.x=f.x;h.y=f.y;run(40);
   ok(!d.ground.length&&P.gold>g0&&P.inv.filter(s=>s&&s.id===gear).length===n0+1&&d.tally.gold===P.gold-g0&&d.tally.gear===1,'your hero comes near: they fly in, the gold into your purse (+'+(P.gold-g0)+'), the '+t.ITEMS[gear].n+' into your bag');
   ok(/From the field: \d+ gold, /.test(d.fieldLine()),'its report\'s line: "'+d.fieldLine().replace(/<[^>]+>/g,'')+'"');
   // ---- a full bag: the gear stays on the ground
   {const add=window.invAdd;window.invAdd=()=>0;try{const f2=foes[1];f2.x=h.x+200;f2.y=h.y;f2.hp=0;run(1);h.x=f2.x;h.y=f2.y;let saw=false;for(let i=0;i<40;i++){run(1);saw=saw||b.floats.some(x=>x.t==='Bag full')}
    ok(d.ground.some(g=>g.k==='gear')&&saw,'no room in the bag (its overflow too): the gear stays on the ground ("Bag full")')}finally{window.invAdd=add}}
   // ---- the fight won: what is left gathered for you; the field's gold off the spoils, its gear the end's own drop
   b.units.forEach(u=>{if(u.team===1)u.hp=0});run(1);const left=d.ground.length;for(let i=0;i<400&&G.mode==='battle';i++)run(1);
   ok(G.mode!=='battle'&&left>0&&!d.ground.length,'won: what lay on the field gathered for you ('+left+' left there)');
   ok(/From the field:/.test(document.getElementById('panel').innerHTML),'the report lists what the field gave');Kit.clear();Kit.world()}
  // ---- on the map: the soldier's dots as here, your hero's left to the map's own motes (never both)
  {t.WORLD_BATTLE.on=true;try{const {b,h,mine,foes,d}=fight(),f=foes[0];f.x=h.x+200;f.y=h.y;t.BattleDrops.struck(f,mine[0]);f.hp=0;d.step(.05);t.WorldCombat.killed(f,h);
   ok(t.WorldCombat.live()&&d.orbs.filter(o=>o.to===mine[0]).length===D.dots.troop&&!d.orbs.some(o=>o.to===h)&&b.worldRewards?.some(m=>m.to===h&&m.kind==='xp'),'a fight on the map: the soldier\'s blue dots here, your hero\'s gold the map\'s own')}
   finally{t.WORLD_BATTLE.on=false}t.B=null;G.mode='world';Kit.clear()}
  // ---- lost or fled: it stays
  {const {b,h,foes,d}=fight(),f=foes[0];f.x=h.x+200;f.y=h.y;f.hp=0;run(1);const n=d.ground.length;b.win=false;d.end(b);ok(n&&d.ground.length===n,'lost: what lies on the field is left there');t.B=null;G.mode='world';Kit.clear()}
  // ---- a beast's hide: the field's taken off its end loot
  {const M=t.MONSTERS.wolf,slain=[M.unit,M.unit,M.unit],has=()=>P.inv.filter(s=>s&&s.k==='mat'&&s.id===M.mat).reduce((n,s)=>n+s.n,0);P.inv=P.inv.map(()=>null);
   G.enc={kind:'monster',field:{gold:0,gear:0,mats:{[M.mat]:2},names:[]}};const a=has();t.monsterLoot({id:'wolf',lv:1},slain);ok(has()-a===1,'a wolf pack of three: the field gave two pelts, its end loot one more (3 in all)');G.enc=null}
  // ---- a group ranked up flashes in the report
  ok(/rank-flash/.test(t.rankUpHtml([{id:'x',type:'hum_foot',rank:2}])),'a group ranked up: its line flashes');
  // ---- one who left the field alive, or has not come onto it, leaves nothing (a review of the rules, 2026-11-11: the routed burst as the slain)
  {const {foes,d}=fight();t.leaveField(foes[0]);foes[1].hp=0;foes[1].waiting=true;d.step(.05);ok(!d.ground.length&&!d.orbs.length,'a foe gone from the field alive, and one not yet come onto it: nothing falls');
   foes[2].hp=0;d.step(.05);ok(d.ground.length>0,'one who fell there: his coins and gear');t.B=null;G.mode='world';Kit.clear()}
  // ---- a beast leaves its hide or nothing, never coins nor gear (a hunted animal, a breed); at most DROPS.gears pieces of gear a fight
  // (the 2026-11-13 balance)
  {const {b,h,foes,d}=fight(),bt=Object.keys(t.ST).find(k=>t.ST[k].beast&&!Object.values(t.MONSTERS).some(m=>m.unit===k));
   if(bt){const f=foes[0],ty=f.type;f.type=bt;d.ground=[];try{for(let i=0;i<20;i++)d.fall(f)}finally{f.type=ty}ok(!d.ground.some(g=>g.k==='gold'||g.k==='gear'),'a beast of no monster\'s own type ('+bt+') leaves no coins nor gear')}
   d.ground=[];d.gears=0;for(let i=0;i<12;i++)d.fall(foes[i%foes.length]);ok(d.ground.filter(g=>g.k==='gear'&&!t.ITEMS[g.id].damaged).length===D.gears,'at most '+D.gears+' pieces of gear a fight, every man sure to drop his');t.B=null;G.mode='world';Kit.clear()}
  // ---- damaged gear and junk (the owner, 2026-11-13: "make drops for junk gears / damaged gear"): now and then, at most worn.most a
  // fight; a damaged piece is not the fight's gear (its end loot still comes)
  {const {foes,d}=fight(),W=D.worn,kw={...W};try{D.gear=0;W.damaged=.5;W.junk=.5;d.ground=[];d.worn=0;for(let i=0;i<20;i++)d.fall(foes[i%foes.length]);
    const dm=d.ground.filter(g=>g.k==='gear'),jk=d.ground.filter(g=>g.k==='mat');
    ok(dm.length&&jk.length&&dm.every(g=>t.ITEMS[g.id].damaged)&&jk.every(g=>t.MATS[g.id].junk)&&dm.length+jk.length===W.most,'men leave damaged pieces and junk ('+dm.length+' damaged, '+jk.length+' junk: '+[...new Set(d.ground.filter(g=>g.id).map(g=>(t.ITEMS[g.id]||t.MATS[g.id]).n))].slice(0,4).join(', ')+'), '+W.most+' at most a fight');
    const g0=d.tally.gear;d.gain(dm[0]);d.gain(jk[0]);ok(d.tally.gear===g0&&d.tally.names.includes(t.ITEMS[dm[0].id].n)&&d.tally.mats[jk[0].id]===1,'taken: in the report\'s list, but not the fight\'s gear (its end loot still comes)')}
   finally{Object.assign(W,kw);D.gear=1}t.B=null;G.mode='world';Kit.clear()}
  // ---- off: nothing falls
  {D.on=false;const {b,h,foes,d}=fight(),f=foes[0];f.hp=0;run(5);ok(!d.ground.length&&!d.orbs.length,'off (the tests\' harness): nothing falls');t.B=null;G.mode='world';Kit.clear()}
 }finally{D.on=keep.on;D.loot=keep.loot;D.coin.chance=keep.coin;D.gear=keep.gear;t.CARCASS.on=keep.carc;t.WORLD_BATTLE.on=keep.world}
});
