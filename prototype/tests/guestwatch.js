'use strict';
// The guard a lord keeps while he is at home (world/guestwatch.js GuestWatch, data/wallwatch.js GUEST_WATCH; the owner, 2026-12-27:
// "When the lord garison in his palace then it should be more guards etc"): men of his own army beside the household at the lord's
// house, more the more he has inside, to a cap, in his colours; gone as he rides out; one slain is off his army, none off the
// garrison; yours while you stay, no foe of yours; the givers of work, their places and the household's as they were.
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,P=t.P,W=t.W,X=t.GUEST_WATCH,TW=t.TownWatch,GW=t.GuestWatch,GF=t.GuardFigure,GT=t.GuardTalk,WP=t.WatchPosts;
 const TWL=t.TOWN_WALL,on0=TWL.on,wb0=t.WORLD_BATTLE.on,sm0=t.SEAMLESS.on;TWL.on=true;try{
 Kit.begin('soldier',3);Kit.clear();Kit.world();t.Router.holdings();G.clock=t.DAY*.4;t.WORLD_BATTLE.on=true;t.SEAMLESS.on=true;
 const world=()=>{G.mode='world';G.modal=false;t.hidePanel();G.enc=null;G.gd=null},away=()=>{for(const l of W.lords){l.x=9;l.y=9;l.inside=null;l.fight=null}};
 const fresh=z=>{const w=new TW(z);w.step(0);return w},guests=w=>w.men.filter(m=>m.src),home=w=>w.men.filter(m=>TW.household(m)&&!m.src);
 const seats=t.TOWNS.filter(z=>z.lots&&z.owner&&z.owner!=='player'&&!z.ruined()&&(z.gar|0)>=5&&WP.lord(z)),L=W.lords.find(l=>!l.dead);away();
 const put=(z,n,tr)=>{away();L.fac=z.owner;L.inside=z.name;L.x=z.x;L.y=z.y;L.troops=Object.entries(tr||{hum_spear:Math.ceil(n*.7),hum_bow:Math.floor(n*.3)}).flatMap(([k,c])=>Array(c).fill(k))};
 // ---- at every seat: his men there while he is in, none before and after, the household as it was
 const none=[],odd=[],moved=[],bad=[],got=[];for(const z of seats){away();const h0=home(fresh(z)).map(m=>m.key+Math.round(m.post0.x??0)).join(),g0=t.GiverFigure.of(z).map(f=>f.x+','+f.y).join();put(z,80);const w=fresh(z),g=guests(w);got.push(g.length);
   if(g.length<X.least)none.push(z.name+' '+g.length);if(g.length>X.most||!g.every(m=>m.army===L&&(m.type==='hum_spear'||m.type==='hum_bow')))odd.push(z.name);
   if(home(w).map(m=>m.key+Math.round(m.post0.x??0)).join()!==h0||t.GiverFigure.of(z).map(f=>f.x+','+f.y).join()!==g0)moved.push(z.name);
   for(const m of g)if(!m.deck&&m.kind!=='about'&&(t.FootGrid.at(m.x,m.y)||t.GiverFigure.of(z).some(f=>Math.hypot(f.x-m.x,f.y-m.y)<X.clear-1)))bad.push(z.name+' '+m.key);
   for(const a of w.men)for(const b of g)if(a!==b&&a.kind!=='about'&&a.kind!=='beat'&&a.kind!=='round'&&b.kind!=='about'&&!a.deck===!b.deck&&Math.hypot(a.x-b.x,a.y-b.y,(a.z||0)-(b.z||0))<4)bad.push(z.name+' '+a.key+' on '+b.key);
   away();if(guests(fresh(z)).length)odd.push(z.name+' after')}
 ok(seats.length>5&&!none.length,'a lord with 80 men at home: '+Math.min(...got)+' to '+Math.max(...got)+' of them on guard at each of '+seats.length+' seats'+(none.length?' (too few: '+none.join(', ')+')':''));
 ok(!odd.length,'his own soldiers, '+X.most+' at most, and none once he rides out'+(odd.length?': '+odd.join(', '):''));
 ok(!moved.length,'the household and the givers of work stand where they stood'+(moved.length?': '+moved.join(', '):''));
 ok(!bad.length,'each on open ground, off the givers of work and off another\'s place'+(bad.length?': '+bad.slice(0,6).join(', '):''));
 const z=seats.reduce((a,b)=>{put(b,200);const n=guests(fresh(b)).length;return !a||n>a.n?{z:b,n}:a},null).z;
 {const ns=[10,40,80,200].map(n=>{put(z,n);return guests(fresh(z)).length});ok(ns.every((n,i)=>!i||n>=ns[i-1])&&ns[0]<ns[3]&&ns[3]<=X.most,'the more men he has, the more: '+ns.join(', ')+' at '+z.name);
  put(z,0,{hum_knight:30});const r=guests(fresh(z)).length;put(z,80);const kinds=new Set(guests(fresh(z)).map(m=>m.kind));ok(!r,'riders stand no guard (their mounts rest)');ok(kinds.size>1,'at the door, round the house and up on it: '+[...kinds].join(', '))}
 // ---- one watch running: he comes and goes, and it follows
 {away();const w=fresh(z),a=guests(w).length;put(z,80);w.step(.1);const b=guests(w).length;away();w.step(.1);ok(!a&&b>=X.least&&!guests(w).length,'the watch follows him in and out: '+a+', '+b+', '+guests(w).length)}
 // ---- a tap on one; beaten, he is off his lord's army, the garrison whole
 {put(z,80);P.hostile={};P.fac=null;Kit.goTo(z.x+12,z.y+30);G.cam={x:P.x-t.VW/2,y:P.y-t.VH/2};TW.of.clear();for(let i=0;i<4;i++)TW.step(.1);
  const f=GF.all().find(f=>f.t===z&&f.m.src===L&&!f.up());ok(!!f&&/man: /.test(GT.post(f)),'he answers a tap: "'+(f&&GT.post(f))+'"');
  if(f){const n0=L.size,g0=z.gar;GT.attack(f);const e=G.enc,own=e?e.ref.men.filter(m=>m.lord===L.id).length:0;ok(!!e&&own>0,'attacked, '+own+' of his men stand to it');
   if(e){const b=t.B,L0=e.ref.men.filter(m=>!m.est&&!m.hall).length;for(const u of b.units.filter(u=>u.team!==0)){u.hp=0;b.kills++;b.slain.push(u.type)}b.over=true;b.win=true;t.finishBattle();ok(L.size===n0-own&&z.gar===g0-L0,'slain: '+own+' off his army ('+n0+' to '+L.size+'), the garrison less only its own ('+g0+' to '+z.gar+')');
    world();TW.of.clear();for(let i=0;i<4;i++)TW.step(.1);ok(GF.all().filter(q=>q.t===z&&q.m.src===L).length<=X.most-own,'their posts stand empty a while')}}}
 // ---- yours, while you stay
 {away();world();const y=seats.find(q=>q.kind==='town'&&q!==z)||z,sf=t.standingAt;P.troops={hum_spear:50};P.gold=500;P.hostile={};window.standingAt=()=>40;try{ok(t.startStay(y),'you stay at '+y.name);const g=guests(fresh(y));ok(g.length>=X.least&&g.every(m=>m.src===P),'your own men on guard at its lord\'s house: '+g.length);
   TW.of.clear();for(let i=0;i<4;i++)TW.step(.1);const f=GF.all().find(f=>f.m.src===P);if(f){const m0=G.mode;GT.attack(f);ok(f.yours&&G.enc==null&&G.mode===m0,'none of them a foe of yours')}else info('none in sight');
   t.leaveStay();ok(!guests(fresh(y)).length,'gone as you leave')}finally{window.standingAt=sf;P.stay=null}}
 }finally{TWL.on=on0;t.WORLD_BATTLE.on=wb0;t.SEAMLESS.on=sm0}
});
