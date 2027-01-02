'use strict';
// Exploring a dungeon (battle/delve.js; the owner, 2027-01-01: "For dungeons, caves, crypt etc. you dont need to scout anymore, you
// have to move into a separated map and explore there"): no Scout, no odds and no battle window on the way in; calm inside, you walk
// where you tap, yours follow; sleepers let you near, one that notices you makes it a fight, and calm after; the chest, what lies
// about and the carvings are had by walking there, once; out by the mouth; what you saw and took is kept till others move in.
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,P=t.P,W=t.W,D=t.DELVE,X=t.INTERIOR,B=()=>t.B,size0=t.Interior.sizeOf,on0=X.on,dr0=t.DROPS.on,cw0=t.CAMP_WORN.on,st0=t.RUIN.stealth;
 const foes=()=>B().units.filter(u=>u.team===1&&u.hp>0),has=a=>!!Kit.q('[data-act="'+a+'"]'),hx=()=>B().hero;
 const run=(s,stop)=>{for(let i=0;i<s*20&&t.B&&G.mode==='battle';i++){t.updateBattle(.05);if(stop&&t.B&&stop())break}};
 const toward=(x,y,s=60)=>{B().delve.tap(x,y);run(s,()=>!B().delve.goal||!B().delve.calm)};
 const calmFoes=()=>{for(const u of B().units)if(u.team===1)u.hp=0};
 const strong=()=>{for(const u of B().units)if(u.team===0){u.hp=u.max=9000;u.s.dmg=(u.s.dmg||10)*12}};
 try{
  X.on=D.on=t.DROPS.on=t.CAMP_WORN.on=true;t.Interior.sizeOf=()=>'cave';Kit.begin('soldier',5);Kit.clear();Kit.world();t.partyRoster(P).add('archer',4);
  const cave=W.sites.find(s=>s.type==='cave'&&!s.within&&!s.cleared);Kit.goTo(cave.x,cave.y+30);P.hp=t.vitals()[0];
  // ---- the page, and in at once
  {cave.enter();ok(has('site-in')&&has('site-ask')&&!has('site-scout')&&!/unseen|Auto/.test(Kit.text()),'a cave’s page: Go in and Who goes in, no scouting, no odds');
   t.act('site-ask');ok(Kit.q('.nav [data-nav="close"]').textContent==='Go in','who goes in, then Go in');t.act('site-tab','home');
   t.act('site-in');const b=B();ok(b&&G.mode==='battle'&&b.delve&&b.delve.calm&&!b.ready&&!b.paused,'straight in: no battle window, no Start, calm');
   ok(document.getElementById('screen').classList.contains('delving')||(t.Delve.hud(),document.getElementById('screen').classList.contains('delving')),'its own small bar, the fight’s panels away');
   ok(t.heroKept(),'the world goes on above without you on it')}
  // ---- walking: where you tap, the others after you; nobody of yours goes for a sleeper; what you saw is kept
  {const b=B(),q=b.delve,r=b.interior.rooms;for(const g of Object.values(b.groups))if(g.team===1)q.asleep.add(g.id);t.RUIN.stealth=[.9,0,0,0];
   const x0=hx().x,g2=Object.values(b.groups).find(g=>g.player&&t.grpUnits(g.id).some(u=>!u.hero)),c0=g2.ax;
   ok(!t.battleEnemy(0,foes()[0]),'calm: no one of yours goes for them by himself');
   const s=b.interior.segs.find(s=>s!==b.interior.segs[0]),mx=(r[0].x+r[1].x)/2,p=q.floor(mx,(r[0].y+r[1].y)/2);toward(p.x,p.y,30);run(3);
   ok(hx().x>x0+30&&q.calm,'a tap: you walk there ('+(hx().x-x0).toFixed(0)+' px)');ok(g2.ax>c0+15,'and the others follow ('+(g2.ax-c0).toFixed(0)+' px)');
   {const u=q.lead;q.go(q.floor(u.x+60,u.y));t.prefSet('opaths','sel');t.drawOrderPaths(u.grp);ok(t.OPS.drawn.join()===String(u.grp),'the map’s footprints for the one who leads alone ('+t.OPS.drawn.join()+')')}
   ok(hx().sta===hx().staMax||hx().sta>=(hx().staMax||1)*.98||hx().sta==null,'the walk does not tire you');
   ok(q.saw(hx().x,hx().y)&&!q.saw(r[b.interior.deep].x,r[b.interior.deep].y),'seen where you have been, the deep still dark');
   ok(q.mem===cave.dv&&(cave.dv.rooms&1),'kept with the place')}
  // ---- noticed: a fight, and calm after it
  {const b=B(),q=b.delve,f=foes().sort((a,c)=>Math.hypot(a.x-hx().x,a.y-hx().y)-Math.hypot(c.x-hx().x,c.y-hx().y))[0],g=b.groups[f.grp];
   const n1=q.notice(g);q.asleep.delete(g.id);ok(n1<q.notice(g),'the sleeper lets you nearer ('+Math.round(X.notice*n1)+' px, awake '+Math.round(X.notice*q.notice(g))+')');t.RUIN.stealth=[0,0,0,0];ok(q.notice(g)>n1,'and the quieter you are the nearer');
   strong();const at=q.floor(f.x-30,f.y);for(let i=0;i<6&&q.calm;i++)toward(at.x,at.y,20);
   ok(!q.calm&&g.roused&&t.battleEnemy(0,f),'come near one awake: a fight');ok(!q.tap(hx().x,hx().y),'(and the field’s taps are the fight’s own)');
   run(90,()=>q.calm);ok(q.calm&&!t.grpUnits(g.id).some(u=>u.hp>0),'they fall, and it is calm again');
   ok(!b.over,'the others still at their places: nothing ends')}
  // ---- the chest, found by walking there
  {const b=B(),q=b.delve;calmFoes();run(1);const c=q.spots.find(s=>s.k==='chest');ok(c&&q.told,'none left: the chest is still down there ('+(q.told?'told':'')+')');
   for(const s of b.interior.rooms)for(let i=0;i<1;i++)toward(s.x,s.y);const g0=P.gold,f0=cave.dv.finds.length;q.go(c);run(60,()=>c.done);
   ok(c.done&&cave.dv.chest&&P.gold>g0,'its chest, had by walking to it (+'+(P.gold-g0)+' gold)');const g1=P.gold;q.go(c);run(5);ok(P.gold===g1,'once');
   const fs=b.interior&&cave.dv.finds.slice();for(const f of fs){toward(f.x,f.y);run(2)}ok(!cave.dv.finds.length,'what lay about ('+f0+' left then) is taken up')}
  // ---- out by the mouth: a victory, the place cleared
  {const q=B().delve;q.go(q.spots.find(s=>s.k==='out'));run(120);ok(!t.B||B().over,'out by the way in');Kit.done({cont:true,world:true});ok(G.mode==='world'&&!t.B&&cave.cleared,'the cave is cleared');
   ok(!t.Delve.left(cave)&&!cave.emptyPage,'nothing left in it to go back for');cave.back=G.day;cave.day();ok(!cave.cleared&&!cave.dv,'others move in: all new')}
  // ---- in and out without a fight: nothing lost, nothing had twice
  {Kit.world();cave.enter();t.act('site-in');const m=P.morale,rn=P.renown,hp=P.hp,q=B().delve;for(const g of Object.values(B().groups))if(g.team===1)q.asleep.add(g.id);const f=JSON.stringify(cave.dv.finds);q.go(q.spots.find(s=>s.k==='out'));run(30);
   ok(G.mode==='world'&&!t.B&&!cave.cleared&&P.renown===rn&&Math.abs(P.hp-hp)<2,'in and out again: back on the map, nothing lost');
   cave.enter();t.act('site-in');run(.3);ok(JSON.stringify(cave.dv.finds)===f&&B().delve.saw(hx().x,hx().y),'in again: the same things lie there');
   // (a fight left off: no lost renown, those left are there still)
   strong();const q2=B().delve,g=Object.values(B().groups).find(g=>g.team===1),v=t.grpUnits(g.id)[0],n=foes().length;const at=q2.floor(v.x-40,v.y,80);g.roused=true;hx().x=at.x;hx().y=at.y;run(.3);q2.set(v);ok(!q2.calm,'set on one of them: a fight');run(90,()=>q2.calm);
   const left=foes().length,r1=P.renown,r0=B().interior.rooms[0];hx().x=r0.x;hx().y=r0.y;/* (back by the mouth: the rest of them lie awake between) */run(.2);q2.go(q2.spots.find(s=>s.k==='out'));run(60);ok(/Back outside/.test(Kit.text()),'out with some beaten: '+Kit.text().slice(0,60));Kit.done({cont:true,world:true});
   ok(!cave.cleared&&P.renown>=r1&&G.mode==='world','no defeat, and it is not cleared');cave.enter();t.act('site-in');ok(foes().length<=left&&left<n,'those slain stay slain ('+n+' → '+foes().length+')');
   B().over=true;t.B=null;t.fieldDone();Kit.world()}
  // ---- a ruin: nothing by the treasure
  const ru=W.sites.find(s=>s instanceof t.Ruins&&!s.looted);
  {Kit.goTo(ru.x,ru.y+30);ru.free=true;delete ru.guard;ru.enter();ok(has('site-in')&&!has('site-search')&&!has('site-lore'),'a ruin’s page: go down; no search from above');
   t.act('site-in');run(.3);const q=B().delve;ok(!foes().length&&q&&q.calm,'nothing by it: only the dark');const c=q.spots.find(s=>s.k==='chest'),l=q.spots.find(s=>s.k==='read');ok(c&&l,'a chest and old carvings down there');
   Kit.stub(0,()=>{q.reach(l)});ok(l.done&&ru.dv.read&&q.saw(c.x,c.y),'the carvings read: its whole plan');const g0=P.gold;q.go(c);run(90,()=>c.done);ok(ru.looted&&ru.cleared&&P.gold>g0,'the treasure, once');
   q.go(q.spots.find(s=>s.k==='out'));run(90);ok(G.mode==='world'&&!t.B,'and out')}
  // ---- a ruin with guardians: the chest from under their noses; or they wake; left with them on your heels, they come out after you
  {const rv=W.sites.find(s=>s instanceof t.Ruins&&s!==ru&&!s.looted);Kit.goTo(rv.x,rv.y+30);rv.guard={...rv.guardRoll(),asleep:1};rv.enter();ok(!/Awake/.test(Kit.text()),'its sleepers not told from above');t.act('site-in');
   let q=B().delve,c=q.spots.find(s=>s.k==='chest');const n=foes().length;ok(n>0,'guardians by it ('+n+')');for(const g of Object.values(B().groups))if(g.team===1)q.asleep.add(g.id);
   t.RUIN.stealth=[0,0,0,0];const near=Object.values(B().groups).filter(g=>g.team===1&&t.grpUnits(g.id).some(u=>Math.hypot(u.x-c.x,u.y-c.y)<170)).length;
   if(near){Kit.stub(.99,()=>q.chest(c));ok(!c.done&&Object.values(B().groups).some(g=>g.team===1&&g.roused),'not quiet enough: they wake, the chest waits')}else info('none by the chest here');
   q.turn(false);q.e.chased=false;const k0=W.monsters.length;B().units.filter(u=>u.team===1).forEach(u=>u.hid=0);q.hot=B().t;q.near=()=>true;B().withdrawn=true;for(const g of Object.values(B().groups))if(g.player)g.withdraw();run(60);
   if(t.B&&!B().over){t.retreatNow()}rv.lairLost({list:[...G.enc?.list||['wolf']],lv:1,chased:true});Kit.done({cont:true,world:true});
   ok(W.monsters.length>k0&&rv.woke,'left with them after you: they come up onto the map');W.monsters=W.monsters.filter(m=>m.ruin!==rv.name);rv.guardsSlain();ok(!rv.looted&&rv.free,'slain up there: the treasure still lies below')}
  // ---- a dug-in lair: explored; a camp of tents still has its scouts
  {const H=W.sites.filter(s=>s instanceof t.Hideout),tent=H.find(s=>!s.delves&&!s.cleared),dug=H.find(s=>s.delves&&!s.cleared);if(tent){tent.seen=true;tent.enter();ok(G.mode!=='site'||has('site-scout'),'a camp of tents: your scouts may look it over');Kit.world()}
   if(dug){dug.enter();ok(has('site-in')&&!has('site-scout'),'a dug-in lair: gone into, not scouted');t.act('site-in');ok(B()?.delve&&foes().length>0,'and explored as a map');B().over=true;t.B=null;t.fieldDone();Kit.world()}else info('no dug-in lair here')}
  // ---- a keep's hall is a storming, as before
  ok(!t.Delve.takes({kind:'keep',ref:t.TOWNS[0],inside:{g:{},comps:[]}}),'a keep’s hall is a fight as before');
 }finally{X.on=on0;D.on=false;t.DROPS.on=dr0;t.CAMP_WORN.on=cw0;t.Interior.sizeOf=size0;t.RUIN.stealth=st0;if(t.B){t.B=null;t.fieldDone()}Kit.world()}
});
