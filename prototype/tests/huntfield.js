'use strict';
window.RUN=async()=>{const {ok,exc,out}=Kit.report(),t=T,P=t.P,G=t.G,W=t.W,H=t.WildHunt;
 // (a phone, whatever the test window's size: the mobile HUDs follow mobileWorldHud.media)
 const hud=window.mobileWorldHud,media=hud.media;hud.media={matches:true,addEventListener(){}};hud.sync();
 try{
  window.requestAnimationFrame=()=>0;Kit.begin('soldier',1);Kit.clear();Kit.world();t.GUIDE.on=false;G.paused=false;G.speed=1;P.gear.weapon=t.gearId('sword',2);P.troops={hum_bow:4};
  const home=Kit.goHome('Ashford');Kit.goTo(home.x+400,home.y+350);const tx=Math.floor(P.x/t.TILE),ty=Math.floor(P.y/t.TILE);for(let y=ty-25;y<=ty+25;y++)for(let x=tx-25;x<=tx+25;x++){const i=y*t.MW+x;t.tiles[i]=t.T_OPEN;t.WM.edge[i]=0}
  const herd=(offset)=>t.asHerd({crit:true,id:'deer',n:3,x:P.x+offset,y:P.y,hx:P.x+offset,hy:P.y,dir:1,t:5,a:0,cool:0,idle:true,escapeSta:0});let c=herd(25);W.critters=[c];t.frame();
  t.hunt(c);t.frame();ok(G.mode==='battle'&&!document.querySelector('[data-act="hunt-pick"]'),'a tap on the herd starts a whole-army hunt at once, without hunter selection');
  let b=t.B,a=b.hunt;ok(window.mobileBattleHud.enabled&&G.mode==='battle'&&!b.muster,'the hunt uses the mobile battle HUD immediately');
  ok(t.aiAll(),'Begin hunt automatically enables hunting for the entire army');document.getElementById('battleOrdersToggle').click();document.getElementById('bAuto').click();ok(!t.aiAny(),'the mobile AI button lets the player take command');document.getElementById('battleOrdersToggle').click();document.getElementById('bAuto').click();ok(t.aiAll(),'the mobile AI button can resume Auto Hunt');
  const bows=b.units.filter(u=>u.type==='hum_bow'),ammo=bows.reduce((n,u)=>n+(u.ammo??t.quiverOf(u.s)),0),began=a.animals.map(u=>({u,x:u.x,y:u.y}));let arrows=false;
  // (till a kill and a volley both: your hero, quicker than his men (HERO_PACE, on the map too since 2026-11-18), may make the first kill)
  const spent=()=>bows.reduce((n,u)=>n+(u.ammo??t.quiverOf(u.s)),0)<ammo;let heroKill=false;
  for(let i=0;i<900&&t.B===b&&!(b.kills&&arrows&&spent())&&!b.over;i++){const k=b.kills;t.updateBattle(.05);arrows=arrows||b.arrows.length>0;if(!k&&b.kills&&!arrows)heroKill=true}
  ok(b.kills>0&&arrows&&bows.reduce((n,u)=>n+(u.ammo??t.quiverOf(u.s)),0)<ammo,'Auto Hunt fires ordinary projectiles, spends normal ammunition and kills wildlife'+(heroKill?' (the first kill your hero\'s)':''));// (the first may fall before the herd is roused (25 px off, the bows' first volley): the hunt goes on till one of the rest runs)
  const fled=()=>began.some(({u,x,y})=>u.hp>0&&Math.hypot(u.x-x,u.y-y)>1);for(let i=0;i<600&&t.B===b&&!b.over&&!fled();i++)t.updateBattle(.05);
  ok(fled()&&a.animals.some(u=>u.hp>0&&u.escapeSta===0),'individual wildlife physically flees at its exhausted speed');
  const end=document.getElementById('huntEnd'),er=end.getBoundingClientRect(),dock=document.querySelector('.mbh-dock').getBoundingClientRect();ok(!end.hidden&&end.closest('.mbh-action')&&er.width>0&&er.left>=0&&er.right<=innerWidth&&er.top>=0&&er.bottom<=dock.top+1&&er.height>=40,'End hunt an action button over the dock, in reach with no drawer opened ('+er.width.toFixed(0)+'x'+er.height.toFixed(0)+' px)');end.click();ok(!t.B&&G.mode==='world'&&t.Carcass.list.some(c=>c.items.some(s=>s.id==='meat')),'ending via the mobile battle UI ends it where it was, no window over the map (as every fight on it, 2026-11-20), the kills\' meat on their carcasses (world/carcasses.js)');Kit.done({world:true});
  // (the herd 25 px off, as the bowmen's: at 12 the footmen were mustered within their reach of it, a sword's reach three times
  // what it was on the map since 2678aa9 (WORLD_BATTLE.melee), and killed it where they stood)
  P.troops={hum_foot:4};P.bsta=100;G.paused=false;c=herd(25);W.critters=[c];t.frame();H.prepare(c);t.frame();b=t.B;a=b.hunt;t.setAuto(true,true);const feet=b.units.filter(u=>u.type==='hum_foot'),starts=feet.map(u=>({u,x:u.x,y:u.y}));
  for(let i=0;i<1400&&t.B===b&&!b.kills&&!b.over;i++)t.updateBattle(.05);
  ok(b.kills>0&&starts.some(({u,x,y})=>Math.hypot(u.x-x,u.y-y)>5),'melee-only Auto Hunt physically closes on exhausted animals and kills at weapon reach');
  ok(!b.units.some(u=>u.type==='hum_bow')&&!b.arrows.length,'melee hunting needs no ranged troops or separate hunt mode');ok(b.units.filter(u=>!u.team&&u.hp>0&&!u.rout).every(u=>a.inside(u)),'automatic hunters remain inside the fixed area');
  t.frame();ok(!ERR.length,'whole-army mobile hunting has no runtime errors');
 }catch(e){exc(e)}finally{hud.media=media;hud.sync()}out();
};
