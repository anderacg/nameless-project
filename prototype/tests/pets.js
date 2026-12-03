'use strict';
// Pets (world/pets.js Pets, gfx/pets.js PetFlock, data/pets.js PETS, PET_RULES; the owner, 2026-12-03: "Can you make a pet system? Like
// having birds flying around you, you can capture them in a wild as well"): the map's ambient birds (gfx/ambient.js AMBV) are lured
// with a bait from your stores on the action ring near one (supply.js mapRingItems) or the Pets page; a roll of the stream 'pets';
// caught, it is yours, named, flies round your band and gives its perk (state.js tmOf) while it is out; missed, its flock flies off;
// at most PET_RULES.out out, PET_RULES.most kept; let go, it is gone; saved; the Pets page keeps the frame rule
Kit.suite(({ok})=>{
 const t=T,P=t.P,G=t.G,K=t.Pets,amb=t.AMBV.list.slice();
 Kit.begin('soldier',61);Kit.clear();Kit.world();G.paused=true;const R=t.rngOf('pets'),chance=R.chance,ambOn=t.AMBIENT.on;t.AMBIENT.on=true;
 const flock=(sp,dx=30)=>{const e={k:'peck',st:'peck',species:sp,x:P.x+dx,y:P.y,t:0,life:99,ph:0,m:[{dx:0,dy:0,ph:0,f:0},{dx:3,dy:1,ph:1,f:1}]};t.AMBV.list.push(e);return e};
 try{
  t.AMBV.list.length=0;
  ok(!K.list.length&&K.save()===undefined&&K.fx('morale')===0&&K.lead()===0,'a world begins with no pets: nothing saved, no perk');
  const e=flock('sparrow');let h=K.near(e.x,e.y);ok(h&&h.e===e&&h.sp==='sparrow','a pecking flock of sparrows in reach is one to lure');
  ok(t.mapRingItems(e.x,e.y,null,0,0).some(i=>i.label==='Lure the sparrow'),'the action ring by it offers Lure the sparrow');
  ok(!K.near(P.x+t.PET_RULES.reach+40,P.y)&&(e.x=P.x+t.PET_RULES.reach+20,!K.near(e.x,e.y)),'one beyond PET_RULES.reach is not');e.x=P.x+30;
  t.goodTake('grain',t.goodN('grain'));ok(K.why('sparrow').includes('grain')&&!K.lure(K.near(e.x,e.y))&&!K.list.length,'no grain: no lure, and said why');
  t.playerInventory.add('good','grain',10);t.playerInventory.add('good','meat',10);
  R.chance=()=>false;let g=t.goodN('grain');ok(!K.lure(K.near(e.x,e.y))&&t.goodN('grain')===g-1&&e.st==='fly'&&!K.list.length,'a miss: the bait spent, the flock flies off');
  e.st='peck';R.chance=()=>true;g=t.goodN('grain');const xp=t.P.sk.hunt?.xp;
  ok(K.lure(K.near(e.x,e.y))&&K.list.length===1&&e.m.length===1&&t.goodN('grain')===g-1,'caught: one of its flock leaves it for your band, a bait spent');
  const p=K.list[0];ok(p.sp==='sparrow'&&t.PETS.sparrow.names.includes(p.name)&&p.out&&p.day===(t.Clock.day|0),'it has a name ('+p.name+') and flies with you');
  ok(K.fx('morale')===t.PETS.sparrow.fx.morale&&t.tmOf(P,'morale')>=K.fx('morale'),'its perk comes into your hero\'s numbers (tmOf)');
  ok(K.odds('raven')<K.odds('sparrow')&&K.odds('sparrow')<=t.PETS.sparrow.odds.most,'a raven is harder to lure than a sparrow; odds capped');
  // (more: an owl gliding, then the cap on those out)
  const owl={k:'owl',x:P.x-40,y:P.y+10,alt:20,t:0,life:99};t.AMBV.list.push(owl);h=K.near(owl.x,owl.y-owl.alt);ok(h&&h.sp==='owl','an owl gliding by, picked where it is drawn (its height)');
  ok(K.lure(h)&&K.list.length===2&&!t.AMBV.list.includes(owl)&&K.lead()===t.PETS.owl.lead,'the owl caught: it leaves the sky for your band; its lead hours count');
  for(let i=0;i<2;i++){const f=flock('pigeon',20+i);K.lure(K.near(f.x,f.y))}
  ok(K.list.length===4&&K.out().length===t.PET_RULES.out&&!K.list[3].out,'past '+t.PET_RULES.out+' out, a new pet waits in its cage');
  ok(!K.toggle(K.list[3].id)&&K.toggle(K.list[0].id)&&!K.list[0].out&&K.fx('morale')===0,'none flies out past the cap; caged, its perk is gone');
  const names=K.list.map(p=>p.name);ok(new Set(names).size===names.length,'every pet its own name: '+names.join(', '));
  // (saved and loaded)
  const sv=JSON.parse(JSON.stringify(K.save()));K.reset();t.Saves.loadOf('pets',sv);ok(K.list.length===4&&K.list.map(p=>p.name).join()===names.join()&&K.out().length===2,'saved and loaded: names and who is out kept');
  t.Saves.loadOf('pets',undefined);ok(!K.list.length,'a save without pets loads with none');t.Saves.loadOf('pets',sv);
  // (drawn: they fly round your band; once it stands still the songbirds come down)
  t.PetFlock.sync();let n=0;t.PetFlock.air(()=>n++);ok(n===K.out().length,'each pet out is drawn in the air ('+n+')');
  t.PetFlock.still=t.PET_RULES.land.after+1;t.PetFlock.px=P.x;t.PetFlock.py=P.y;for(const e of t.PetFlock.m.values()){e.x=P.x;e.y=P.y;e.alt=0}
  for(let i=0;i<40;i++){t.PetFlock.t-=.1;t.PetFlock.step()}const ents=[];t.PetFlock.world(ents,{x:P.x-100,y:P.y-100});
  ok(ents.length>=1&&[...t.PetFlock.m.values()].every(e=>e.p.sp==='owl'?e.st==='fly':e.st==='down'),'your band still: the pigeon comes down round you, the owl keeps circling');
  // (the Pets page: frame rule; let go with a confirm)
  G.mode='world';G.modal=false;t.openPets();ok(G.mode==='petpage'&&t.panel.querySelectorAll('.rcard').length===4&&t.panel.querySelector('[data-nav="back"]')&&t.panel.querySelector('[data-nav="close"]'),'the Pets page: a card for each, Back and Return to world');
  const id=K.list[1].id;t.act('pet-free',id);ok(K.list.length===4&&t.panel.querySelector('[data-act="pet-freeok"]'),'Let go asks first');t.act('pet-freeok',id);
  ok(K.list.length===3&&!K.list.some(p=>p.id===id)&&t.PetFlock.gone.length===1,'let go: it flies off and is gone');
  t.act('pet-close');ok(G.mode==='world','Return to world closes it');
  {const was=G.mode;G.mode='roadguide';ok(t.PetFlock.shown(),'still drawn under a window over the map');G.mode=was}
  t.questTrackHUD();const qb=document.querySelector('#quickbar [data-qb="pets"]');ok(qb&&!qb.hidden,'the quick bar shows Pets once you have one');
  qb.click();ok(G.mode==='petpage','and opens the Pets page');t.act('pet-close');
  for(const p of K.list.slice())K.release(p.id);ok(!K.list.length&&t.PetFlock.shown()&&t.PetFlock.gone.length>0,'the last one let go is still drawn flying off');
  K.reset();t.PetFlock.gone.length=0;t.PetFlock.sync();t.questTrackHUD();ok(document.querySelector('#quickbar [data-qb="pets"]').hidden,'no pets: no Pets button');
  {const f=flock('sparrow');t.AMBIENT.on=false;ok(!K.near(f.x,f.y),'Ambient life off: no bird to lure (none drawn)');G.mode='world';t.openPets();ok(t.panel.textContent.includes('Ambient life is off'),'and the Pets page says so');t.act('pet-close');t.AMBIENT.on=true}
 }finally{t.AMBIENT.on=ambOn;R.chance=chance;t.AMBV.list.length=0;t.AMBV.list.push(...amb)}
 ok(!ERR.length,'pets produce no runtime errors');
});
