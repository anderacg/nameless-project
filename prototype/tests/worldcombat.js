'use strict';
Kit.suite(({ok,info})=>{const t=T,P=t.P,G=t.G,W=t.W;window.requestAnimationFrame=()=>0;Kit.begin('soldier',1);Kit.clear();Kit.world();t.GUIDE.on=false;t.SEAMLESS.on=true;G.paused=false;
 const home=Kit.goHome('Ashford');Kit.goTo(home.x+350,home.y+300);const tx=Math.floor(P.x/t.TILE),ty=Math.floor(P.y/t.TILE);
 for(let y=ty-25;y<=ty+25;y++)for(let x=tx-25;x<=tx+25;x++){const i=y*t.MW+x;t.tiles[i]=t.T_OPEN;t.WM.edge[i]=0}
 P.troops={hum_foot:3,hum_bow:2};
 const c=t.asHerd({crit:true,id:'deer',n:3,x:P.x+20,y:P.y,hx:P.x+20,hy:P.y,dir:1,t:5,a:0,cool:0,idle:true});W.critters=[c];t.frame();
 const flock=t.HERD_FLOCK.get(c),m=flock.m[2];m.x=P.x+12;m.y=P.y+12;
 const f=t.WorldCombat.figure(c,m,2),a=t.critterArt(c.id,0,(c.coat||0)+2),picked=t.pickAt(m.x,m.y-a.h/2);
 ok(picked instanceof t.WorldFigure&&picked.owner===c&&picked.unit===m,'the animal under the pointer is picked independently of its herd center');
 const camera={...G.cam};t.approach(f);let b=t.B;
 ok(b?.world&&b.hunt&&!b.muster&&!b.paused&&G.mode==='battle','individual wildlife interaction starts combat immediately on world terrain');
 ok(G.cam.x===camera.x&&G.cam.y===camera.y,'entering combat preserves the world camera');
 const victim=b.hunt.animals.find(u=>u.herdIndex===2),other=b.hunt.animals.find(u=>u.herdIndex===1);
 ok(t.playerGroups().every(id=>b.groups[id].targetUnitId===victim.id&&b.groups[id].targetGroupId==null),'the initial order targets the clicked animal, not the herd');
 const press=(u,type)=>{const cv=t.cv,r=cv.getBoundingClientRect(),cam=b.cam,px=(u.x-cam.x)*cam.z,py=(u.y-18-t.fieldLift(u.x,u.y)-cam.y)*cam.z,opts={pointerId:71,pointerType:type,isPrimary:true,button:0,bubbles:true,clientX:r.left+px*r.width/(cv.width/t.CVS),clientY:r.top+py*r.height/(cv.height/t.CVS)};
   cv.dispatchEvent(new PointerEvent('pointerdown',{...opts,buttons:1}));window.dispatchEvent(new PointerEvent('pointerup',{...opts,buttons:0}))};
 press(other,'mouse');ok(b.worldTarget===other,'a real mouse click targets the individual without opening a selection window');
 press(victim,'touch');ok(b.worldTarget===victim,'a real touch tap targets the individual through the phone input path');
 ok(t.WorldCombat.attack(other)&&t.selGroups().every(id=>b.groups[id].targetUnitId===other.id),'an individual target can be changed during combat');
 const xp=t.xpTotal(),source=b.hero;t.Actor.of(victim).wound(10000,1,'slash',source,false);
 ok(t.xpTotal()>=xp+t.CRITTERS.deer.xp&&b.worldXp===t.CRITTERS.deer.xp,'a kill awards real experience immediately');
 ok(b.worldRewards?.some(f=>f.kind==='xp'&&f.to===b.hero)&&b.worldRewards.some(f=>f.kind==='proficiency'&&f.to===b.hero),'actual XP and proficiency gains create motes targeting their recipient');
 ok(!b.floats.some(f=>f.key?.startsWith('gain:')),'rewards do not create floating text');
 // (practice shows only at a death (the owner, 2026-12-05: "disable the proficiency gain effect when attacking? Just only show it when
 //  unit dies"): a blow's own practice pays as before and raises no mote)
 {const kept=b.worldRewards,sk=b.hero.unit.sk,k=Object.keys(sk).find(q=>sk[q].lv<t.SK_MAX),xp0=sk[k].xp;b.worldRewards=[];b.hero.unit.train(k,1);
  ok(sk[k].xp>xp0&&!b.worldRewards.length,'practice from a blow, no one fallen: the skill gains ('+k+'), no mote shown');
  b.worldRewardOrigin=victim;t.WorldCombat.notice('One-Handed proficiency',1,b.hero.unit);b.worldRewardOrigin=null;
  ok(b.worldRewards.length===1&&b.worldRewards[0].kind==='proficiency'&&b.worldRewards[0].x===victim.x,'practice at a death: one mote, from the one who fell');b.worldRewards=kept}
 {const rewards=b.worldRewards.length,earned=t.xpTotal(),msgs=G.msgs.length,log=document.getElementById('log').innerHTML;b.worldRewardOrigin=victim;t.WorldCombat.notice('One-Handed proficiency',1,b.hero.unit);t.WorldCombat.notice('Athletics proficiency',1,b.hero.unit);b.worldRewardOrigin=null;
  ok(b.worldRewards.length===rewards,'rapid proficiency gains combine per unit instead of stacking skill labels');
  const reward=b.worldRewards.find(f=>f.kind==='xp'),end=t.WorldCombat.rewardPoint(reward,1),oldX=b.hero.x;b.hero.x+=18;const moved=t.WorldCombat.rewardPoint(reward,1);b.hero.x=oldX;
  ok(end.x===oldX&&moved.x===oldX+18,'reward particles follow the recipient as it moves');
  t.WorldCombat.drawRewards();t.WorldCombat.step(2);
  ok(!b.worldRewards.length&&t.xpTotal()===earned,'effects expire without awarding extra experience');
  ok(G.msgs.length===msgs&&document.getElementById('log').innerHTML===log,'reward effects produce no recurring toast or reward log popups');
 }
 const paid=b.worldXp;t.WorldCombat.killed(victim,source);ok(b.worldXp===paid,'a death is credited once');
 const rabbit=t.asHerd({crit:true,id:'rabbit',n:2,x:P.x+18,y:P.y+18,hx:P.x+18,hy:P.y+18,dir:1,t:5,a:0,cool:0,idle:true});W.critters.push(rabbit);t.drawWorld();
 const q=b.world.field(t.HERD_FLOCK.get(rabbit).m[0]);q.y-=t.fieldLift(q.x,q.y);
 ok(t.WorldCombat.click(q.x,q.y-t.critterArt('rabbit',0).h/2*b.world.scale)&&b.hunt.herds.includes(rabbit)&&b.sides.active,'another individual animal can be engaged during an ongoing hunt');
 ok(!b.world.bystanders?.eligible(rabbit),'world encounters do not evacuate nearby wildlife or civilians into an artificial exclusion zone');
 t.WorldCombat.notice('XP',1);b.hunt.end();
 ok(t.WorldCombat.afterglow.some(f=>f.kind==='xp'&&f.to===P),'the last kill effect survives settlement and follows the hero on the world map');t.WorldCombat.drawAfterglow();
 ok(!t.B&&G.mode==='world'&&!G.loot&&!G.lootView&&t.ov.hidden,'world combat ends without a results screen or Continue button');
 ok(c.n===2&&t.Carcass.list.some(c=>c.items.some(s=>s.id==='meat')),'survivors remain and loot stays on a carcass');
 ok(!G.worldSettlement,'the temporary settlement presentation guard is released');
 // Armed parties use the same completion path, including diplomacy and roster settlement.
 const band=t.asParty({kind:'bandits',troops:['militia','militia'],x:P.x+25,y:P.y,cool:0});t.bandits.length=0;t.bandits.push(band);W.critters=[];G.encCool=0;
 const bandArmy=t.MarchArmy.of(band);bandArmy.sync();const bandFigure=t.WorldCombat.figure(band,bandArmy.units[0]),approach0=window.worldApproach;let talked=null;
 try{window.worldApproach=o=>{talked=o};t.partyRingItems(bandFigure,0,0).find(i=>i.label==='Talk').run();ok(t.Talk.of(band)&&talked===band,'holding an individual still offers Talk with its actual party');}finally{window.worldApproach=approach0;t.Talk.clear()}
 t.startEncounter({kind:'party',ref:band,list:band.troops.slice(),mine:true});b=t.B;const before=t.xpTotal();
 const extra=t.asMonster({id:'boar',n:1,lv:1,x:P.x+45,y:P.y+25,hx:P.x+45,hy:P.y+25,t:0,a:0,cool:0});W.monsters=[extra];const army=t.MarchArmy.of(extra);army.sync();const mini=army.units[0],spot=b.world.field(mini),F=army.figure(mini);spot.y-=t.fieldLift(spot.x,spot.y);
 t.rtsOrder(spot.x+(F[0]+F[2])/2*b.world.scale,spot.y+(F[1]+F[3])/2*b.world.scale);ok(b.world.participants.has(extra),'an RTS attack order can engage a monster while already fighting bandits');
 for(const u of b.units.filter(u=>u.team===1))t.Actor.of(u).wound(10000,1,'slash',b.hero,false);
 for(const u of b.units.filter(u=>t.battleEnemy(0,u)&&u.hp>0))t.Actor.of(u).wound(10000,1,'slash',b.hero,false);
 const liveXp=b.worldXp;b.over=true;b.win=true;t.finishBattle();
 ok(liveXp>=16&&t.xpTotal()>=before+16,'bandit and monster kills earn experience during combat');
 ok(!t.B&&G.mode==='world'&&!G.lootView&&!t.bandits.includes(band),'armed world combat settles and clears the defeated band without a summary');
 ok(t.WorldCombat.remaining(b,liveXp)===0,'settlement does not pay the live kill XP a second time');
 const retreatBand=t.asParty({kind:'bandits',troops:['militia','militia'],x:P.x+30,y:P.y,cool:0});t.bandits.push(retreatBand);G.encCool=0;
 t.startEncounter({kind:'party',ref:retreatBand,list:retreatBand.troops.slice(),mine:true});let withdrawing=t.B,foe=withdrawing.units.find(u=>t.battleEnemy(0,u));
 {const w=withdrawing.world,x=w.cx+w.radius+80,y=w.cy;ok(t.WorldCombat.move(x,y)&&t.playerGroups().every(id=>withdrawing.groups[id].order!=='withdraw')&&t.playerGroups().some(id=>{const g=withdrawing.groups[id];return Math.hypot(g.ax-x,g.ay-y)<120}),'a click on ground past the fight\'s reach sends the men there, no withdrawal and no clamp (the owner, 2026-12-28: like an RTS)');
  withdrawing.worldTravel=w.world({x,y})}// (as when the sides part: fightground.js FightReach#part)
 t.Actor.of(foe).wound(10000,1,'slash',withdrawing.hero,false);const withdrawalXp=t.xpTotal();withdrawing.over=true;withdrawing.win=false;withdrawing.retreat=true;t.finishBattle();
 ok(!t.B&&G.mode==='world'&&!G.lootView&&t.xpTotal()>=withdrawalXp,'withdrawal keeps already-earned experience and returns to the world without a report');
 ok(P.tx!=null&&P.ty!=null,'the sides parted, travel continues to where the men were sent');
 ok(retreatBand.troops.length===1,'the slain individual stays removed when the remaining army survives a withdrawal');
 ok(!t.WorldCombat.live({world:{},inside:{},opts:{}})&&!t.WorldCombat.live({world:{},opts:{tournament:true}})&&!t.WorldCombat.live({opts:{}}),'dungeons, tournaments and separate battle maps retain their result presentation');
 const inv=P.inv,qid=Object.keys(t.QUEST_ITEMS)[0];
 try{P.inv=Array.from({length:t.playerInventory.size+t.BAG.maxOver},()=>({k:'good',id:'meat',n:1}));G.loot={from:t.lootSnap(),capture:false,pile:[{k:'quest',id:qid,n:1,by:'continuous-world-test'}]};t.WorldCombat.complete(b);
   ok(P.inv.some(s=>s.k==='quest'&&s.id===qid&&s.by==='continuous-world-test')&&!G.loot,'bound quest rewards are kept even with a full bag and no summary window');
 }finally{P.inv=inv}
 G.loot={from:t.lootSnap(),capture:false,pile:[{k:'good',id:'meat',n:2}]};t.WorldCombat.complete(b);const cache=t.Carcass.list.at(-1);t.frame();
 ok(cache.cache&&cache.items.some(s=>s.id==='meat'&&s.n===2)&&cache.label()==='A pile of spoils','spoils without a body remain in a ground pack rather than disappearing or inventing a casualty');
 ok(!ERR.length,'continuous world encounters produce no runtime errors');info('Individual wildlife, armed parties, live reward accounting and world settlement exercised.');
});
