'use strict';
window.ARENA=true;// (the battle screen's own rules, on its own field: tests/harness.js)
// Monsters: habitats, hunting vs passive, abilities, levels, XP and loot, gear stats, trophy sales, save/load.
// (How a 12-troop army fares against each monster: visual/monsterbalance.js.)
Kit.suite(({ok})=>{
 const t=T,G=t.G,P=t.P,W=t.W,MONSTERS=t.MONSTERS,ST=t.ST;Kit.fresh();
 const done=()=>Kit.done();
 const reset=()=>Kit.world();
 t.act('begin','soldier');W.critters=[];W.sites=[];W.lords.forEach(l=>{l.x=-999;l.y=-999});// nothing else in the way of the chases
 ok(W.monsters.length===t.density(t.WM).monsterStart,t.density(t.WM).monsterStart+' monsters roam a new world (its density: data/world.js; a bigger one: tests/wilddensity.js)');
 for(let d=0;d<40;d++){G.day++;t.monsterDay()}
 ok(W.monsters.filter(m=>!MONSTERS[m.id].mythic).every(m=>t.monOf(m).where.some(w=>t.habitatAt(m.hx,m.hy).includes(w))),'every monster spawned in its habitat ('+W.monsters.length+' now)');
 ok(new Set(W.monsters.map(m=>m.id)).size>=5,'variety: '+[...new Set(W.monsters.map(m=>m.id))].join(', '));
 // hunting vs waiting (on the generated world, out in the wild: a beast by a holding draws its watch, the land defence)
 {let w=null;for(let ty=10;ty<t.MH-10&&!w;ty+=3)for(let tx=10;tx<t.MW-10&&!w;tx+=3){const x=(tx+.5)*16,y=(ty+.5)*16;if(t.tAt(tx,ty)===t.T_OPEN&&t.tAt(tx+3,ty)===t.T_OPEN&&t.TOWNS.every(h=>Math.hypot(h.x-x,h.y-y)>400))w=[x,y]}if(w){P.x=w[0];P.y=w[1];P.tx=null}}
 // (no other beast near enough to come at you meanwhile: a world grown with its land holds more of them)
 W.monsters=W.monsters.filter(m=>Math.hypot(m.x-P.x,m.y-P.y)>400);
 const near=(id,lv)=>{const m={id,x:P.x+40,y:P.y,hx:P.x+40,hy:P.y,lv:lv||1,n:MONSTERS[id].count[0],cool:0,t:9,a:0};W.monsters.push(m);return m};
 G.encCool=0;P.troops={};let tg=near('tiger');t.TravelAwareness.notice(t.asMonster(tg));/* (it has seen you: a beast hunts only what it has detected) */const d0=Math.hypot(tg.x-P.x,tg.y-P.y);t.updateMonsters(.5);ok(Math.hypot(tg.x-P.x,tg.y-P.y)<d0,'tigers hunt you');
 W.monsters=W.monsters.filter(m=>m!==tg);
 const boar=near('boar');for(let k=0;k<20;k++)t.updateMonsters(.1);ok(G.mode==='world','boars leave you alone');
 W.patrols=[];W.fights=[];// (no watch riding out at the boar first: on the generated world it may graze by a holding, and the land defence would be fighting it)
 G.chase=boar;for(let k=0;k<200&&G.mode==='world';k++)t.updateWorld(.05);ok(G.mode==='dialog'&&!!G.enc&&G.enc.kind==='monster','clicking a boar hunts it');t.act('flee');reset();W.monsters=W.monsters.filter(m=>m!==boar);
 // abilities, levels and rewards
 P.troops={hum_spear:8,hum_long:4};P.inv=Array(t.INV_SIZE).fill(null);
 // (keep: the beasts kept whole until that is seen: two level-1 spiders can fall to the spears before a web of theirs lands)
 const win=(id,lv,force,keep)=>{const m=near(id,lv);if(force)MONSTERS[id].gear=MONSTERS[id].gear.map(([g])=>[g,1]);G.encCool=0;t.startMonster(m);
   const xp0=P.xp+P.level*1000;t.act('fight');t.beginFight();/* (Start Battle: battles open waiting for it) */const B=t.B,mu=B.units.find(u=>u.type===MONSTERS[id].unit);
   let seen={pounce:0,web:0,heal:0},i=0;
   while(t.B&&i<12000){B.units.forEach(u=>{if(u.team===0||keep&&!seen[keep])u.hp=u.max});const hp=mu.hp;t.updateBattle(.033);if(t.B){if(i%15===0)t.frame();/* (drawn now and then: what is seen is read from the simulation) */
     if(B.floats.some(f=>f.t==='POUNCE'))seen.pounce=1;if(B.units.some(u=>u.slow>0))seen.web=1;if(mu.hp>hp&&mu.hp>0)seen.heal=1}i++}
   if(G.loot)t.act('lt-all');// carry the spoils off
   return{m,mu,seen,xp:P.xp+P.level*1000-xp0}};
 let r=win('tiger',3,true);ok(r.mu.max>ST.tiger.hp,'level 3 tiger is tougher ('+r.mu.max+' hp vs '+ST.tiger.hp+')');ok(r.seen.pounce,'tigers pounce');
 ok(t.invCount('mat','tigerpelt')===1&&t.invCount('gear','clawblade')===1,'tiger drops a pelt and the claw blade into the inventory');ok(!W.monsters.includes(r.m),'slain monster leaves the map');t.act('cont');done();
 r=win('spider',1,false,'web');ok(r.seen.web,'spiders web your fighters');t.act('cont');done();
 r=win('troll',1);ok(r.seen.heal,'trolls regenerate');t.act('cont');done();
 // gear
 const slotOf=(k,id)=>P.inv.findIndex(x=>x&&x.k===k&&x.id===id);P.gear.weapon=null;G.mode='world';t.openInv();ok(G.mode==='inv'&&document.querySelectorAll('.invgrid .slot').length===t.INV_SIZE,'inventory opens with '+t.INV_SIZE+' slots');t.act('inv-equip',String(slotOf('gear','clawblade')));
 // (against the blade without its +3, not against no weapon: bare hands hit for less since the Nobody's fists, combat.js FISTS)
 {const m=t.ITEMS.clawblade.m,d=m.dmg;m.dmg=0;const base=t.heroStats().dmg;m.dmg=d;ok(P.gear.weapon==='clawblade'&&d>0&&Math.abs(t.heroStats().dmg-base-d)<.01,'equipping the claw blade adds its '+d+' damage')}
 ok(/Tiger Claw Blade/.test(document.getElementById('panel').innerHTML)&&document.querySelectorAll('.slot .item-illustration').length>0,'inventory shows the weapon with icons');
 t.act('inv-unequip','weapon');ok(!P.gear.weapon&&slotOf('gear','clawblade')>=0,'unequip returns it to the bag');t.act('inv-equip',String(slotOf('gear','clawblade')));t.act('inv-close');
 P.gear.charm='griffcharm';ok(t.gm('travel')===.15,'charm bonuses add up');
 // market
 t.invAdd('mat','tigerpelt',2);const g0=P.gold;G.lastTown=null;t.enterTown(t.townBy('Ashford'));t.act('tab','trade');t.act('sell-loot',String(slotOf('mat','tigerpelt')));ok(P.gold>g0&&!t.invCount('mat','tigerpelt'),'sell trophies (+'+(P.gold-g0)+'g)');
 t.invAdd('gear','bearcoat',1);const g1=P.gold;t.act('tab','trade');t.act('sell-item',String(slotOf('gear','bearcoat')));ok(P.gold>g1&&!t.invCount('gear','bearcoat'),'sell spare gear (+'+(P.gold-g1)+'g)');t.act('leave');done();
 // save and load
 const n=W.monsters.length;t.saveGame();W.monsters=[];P.gear.weapon=null;t.act('load');ok(W.monsters.length===n&&P.gear.weapon==='clawblade','save/load keeps monsters and gear');
 t.frame();
});
