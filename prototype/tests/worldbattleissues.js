'use strict';
// Reported campaign failures: terminal outcomes, blocked exits, visibility and shared time controls.
Kit.suite(({ok,info})=>{
 const t=T,P=t.P,G=t.G,seed=Number(new URLSearchParams(location.search).get('seed'))||1;
 function start(){
  Kit.begin('soldier',seed);Kit.clear();Kit.world();t.WORLD_BATTLE.on=true;t.PHYSICS.on=true;t.FOG.on=true;t.GUIDE.on=false;
  const h=Kit.goHome('Ashford');Kit.goTo(h.x+160,h.y+120);P.troops={hum_foot:4};G.speed=4;t.BSPEED.v=5;// (a fight starts at the battle speed, not the world's: 2026-11-17)
  const e=t.asParty({kind:'bandits',troops:['militia','militia'],x:P.x+70,y:P.y,cool:0,n:2});t.bandits.push(e);G.enc={kind:'party',ref:e,list:e.troops.slice(),allies:[],foes:[],mine:true};t.startBattle({enemies:G.enc.list,tournament:false});const b=t.B;
  for(let i=0;i<4000&&b.muster?.active;i++)t.updateBattle(.05);t.beginFight();return b;// (the armies form up, then Start Battle: c0ba7c6)
 }
 for(const lose of [false,true]){
  // (no report window on the map: worldcombat.js WorldCombat.complete, doc/OPEN_FIGHTS_DESIGN.md; a short message)
  const b=start(),R=Kit.settle(b,()=>{for(const u of b.units)if(u.team===(lose?0:1))t.applyDmg(u,100000,1,null,b.units.find(v=>v.team!==u.team),false);
   for(let i=0;i<100&&t.B===b;i++)t.updateBattle(1/60);ok(t.B===null,(lose?'defeat':'victory')+' ends by itself, within 100 frames')});
  ok(b.win===!lose&&R.html.includes(lose?'Defeat':'Victory')&&R.said.some(m=>m.startsWith(lose?'Your army fell':'Threat cleared'))&&!G.lootView,(lose?'defeat':'victory')+' settles promptly through the real damage and result pipeline, with a message and no report window');
  t.Captivity.held=null;t.Death.slain=null;
 }
 {
  const b=start();for(const g of Object.values(b.groups))if(g.team===1)g.resolve?.route();
  for(let i=0;i<100&&t.B===b;i++)t.updateBattle(1/60);
  ok(t.B===null&&b.win,'a whole enemy rout is final instead of rallying during a long victory delay');
 }
 {
  const b=start(),a=b.world,u=b.units.find(u=>u.team===1),tr=b.terrain;
  tr.kind.fill(t.TKIND.open);tr.lvl.fill(0);tr.built.fill(0);tr.wall.fill(0);
  // Rock across the straight way from the foe; a way round it exists. (Broken for good: he runs till none is within reach of him,
  // fightground.js FightReach, then is let go once none of yours sees him.)
  const m=b.units.filter(v=>v.team===0),R=60;for(const v of m){v.x=a.cx-90;v.y=a.cy+(v.id%5-2)*30;v.s={...v.s,range:0}}u.x=a.cx;u.y=a.cy;
  for(let i=0;i<tr.kind.length;i++){const x=t.routeX(tr,i),y=t.routeY(tr,i);if(x>a.cx+R&&x<a.cx+R+50&&Math.abs(y-a.cy)<170)tr.kind[i]=t.TKIND.rock}
  tr.routes.build(8,t.BH-8);tr.index();u.rout=true;u.shattered=true;const hp=u.hp,sb=t.BattleSight.seen;
  let frames=0,legal=true;try{t.BattleSight.seen=(k,v)=>v===u?false:sb.call(t.BattleSight,k,v);for(;frames<1800&&!u.left;frames++){b.t+=1/30;const was=new Map([[u,[u.x,u.y]]]);a.near.step();a.escape(u,1/30);t.keepOffObstacles(was);legal&&=!tr.solid[t.tIx(tr,u.x,u.y)]}}finally{t.BattleSight.seen=sb}
  const far=Math.min(...m.filter(v=>v.hp>0&&v.x!==u.x).map(v=>Math.hypot(v.x-u.x,v.y-u.y)))/a.scale;
  ok(legal,'escaping never steps through the blocking rock');
  ok(u.left&&far>t.EDGELESS.foe&&u.hpLeft===hp,'a router gets away round the rock across his way ('+Math.round(far)+' px from the nearest foe)');info('Blocked way: '+frames+' frames');
 }
 {
  const b=start(),g=Object.values(b.groups).find(g=>g.player&&g.sourceGroupId),m=b.units.filter(u=>u.grp===g.id);ok(Math.hypot(m[0].x-m[1].x,m[0].y-m[1].y)>30,'enlarged sprites have matching formation spacing instead of stacking on each other');ok(b.speed===1&&G.speed===1,'contact brings the fight and the world round it back to 1x (from '+4+'x travel, 5x battles)');
  // (one speed for the fight and the world round it, back to 1x on contact: doc/OPEN_FIGHTS_DESIGN.md, 2026-11-22)
  ok([...document.querySelectorAll('[data-bspeed]')].map(e=>e.dataset.bspeed).join(',')===t.BATTLE_SPEEDS.join(','),'world combat offers the battle speeds ('+t.BATTLE_SPEEDS+')');
  t.setBattleSpeed(2);ok(b.speed===2&&G.speed===2,'the fight and the world round it share the speed chosen');
  t.setBattleSpeed(1);let at=b.t;t.updateBattle(.01);const slow=b.t-at;document.querySelector('[data-bspeed="2"]').click();at=b.t;t.updateBattle(.01);ok(Math.abs((b.t-at)/slow-2)<1e-8,'world combat time doubles exactly from 1x to 2x');
  const settings=document.createElement('div');settings.innerHTML=t.settingsPage();ok([...settings.querySelectorAll('[data-act="bspeed"]')].map(e=>e.dataset.arg).join(',')===t.BATTLE_SPEEDS.join(','),'Settings offers the battle speeds during world combat too');
  ok(!b.fog&&t.sightOn(),'world combat has no tactical fog, but its trees and terrain still conceal (544a6ad)');for(const u of b.units)u.hid=3;t.sightStep(true);ok(b.units.every(u=>t.seenBy(0,u)&&t.seenBy(1,u)),'nearby starting combatants remain visible to both sides');
  t.frame();const native=t.VS;window.eval('VS=3');const u=b.hero,ctx=t.ctx,draw=ctx.drawImage,poses=[];ctx.save();ctx.setTransform(1,0,0,1,0,0);
  try{ctx.drawImage=function(...args){const m=this.getTransform();poses.push({x:m.e,y:m.f,k:m.a});return draw.apply(this,args)};u.x=b.world.cx+.3;u.y=b.world.cy+.3;t.drawUnit(u);const first=poses.find(p=>Math.abs(p.k)>0);poses.length=0;u.x+=2;t.drawUnit(u);const second=poses.find(p=>Math.abs(p.k)>0);ok(first&&second&&second.x!==first.x,'sub-world-pixel movement advances on the native display pixels');ok(first&&Math.abs(first.k)>2,'combat sprites are enlarged independently of the world camera')}
  finally{ctx.drawImage=draw;ctx.restore();window.eval('VS='+native)}
  const mind=t.CharacterMind.of(b.hero),auto=mind.auto,turn=window.updateNonHeroActors;let heroTime=0,troopTime=0;mind.auto=function(dt){heroTime+=dt;return auto.call(this,dt)};window.updateNonHeroActors=dt=>{troopTime+=dt;return turn(dt)};
  const pin=v=>Object.defineProperty(b.hero,'ranks',{get:()=>v,set(){},configurable:true});// (held through the frame's steps)
  try{b.hx.stop=1;b.slow=1;pin(false);t.updateBattle(.03);ok(troopTime>0&&Math.abs(heroTime/troopTime-t.SPEED.hero)<1e-6,'the hero out of his ranks on his own quicker clock on the map as on a field (HERO_PACE / BATTLE_PACE '+(heroTime/troopTime).toFixed(3)+'; the owner, 2026-11-18), hero impacts never freezing the whole battle');
    heroTime=0;troopTime=0;pin(true);t.updateBattle(.03);ok(troopTime>0&&Math.abs(heroTime-troopTime)<1e-8,'marching in his place in his group\'s formation, the hero on his men\'s clock (the owner: "for the marching in army he need to be at the position")')}finally{delete b.hero.ranks;mind.auto=auto;window.updateNonHeroActors=turn}
  // The battle boundary cannot grant map knowledge; only actual unit sight can.
  const a=b.world,memory=t.W.seen.slice(),boundary={x:a.x,y:a.y,r:a.r},sources=a.sight();
  a.r+=500;t.reveal();ok(a.sight().length===sources.length,'enlarging the boundary does not add sight sources');
  const far={x:P.x+t.vis()+10*t.TILE,y:P.y};ok(!t.inSight(far.x,far.y)&&!a.visible(a.field(far)),'unseen parts of a large battle remain outside live sight');
  Object.assign(a,boundary);ok(a.r===boundary.r,'battle boundary remains fixed independently of visibility');

  b.paused=true;const paused=b.t;t.updateBattle(.1);ok(b.t===paused,'tactical pause still stops the shared-speed simulation');b.paused=false;
  const speed=G.speed;t.finishBattle();ok(G.speed===speed,'returning from combat retains the speed the player selected');
 }
});
