'use strict';
// Turned on some of a holding's guards (world/watchcall.js WatchCall, world/townfolk.js brawl, world/guardtalk.js city; the owner,
// 2026-12-30: "The guards near by should not teleport to the location directly, they should walk and join from their position",
// "teleport happen when i start attacking other guards", "Why townfolks dont react to the figthing?", "The city should have some
// consequence"): each starts where he stood; the rest of the watch stay on the map where they are; those near by hear it and run in
// from their own feet; the people in the streets run indoors, a few crying out; after it fear and prosperity lost, by the slain.
Kit.suite(({ok,info})=>{(0,eval)('GUARD_TALK.hear.up=GUARD_TALK.hear.inside=0');// (those on the ground: the rest are tests/watchhigh.js)

 const t=T,G=t.G,P=t.P,W=t.W,TW=t.TownWatch,WW=t.WallWatch,GF=t.GuardFigure,GT=t.GuardTalk,TF=t.TownFolk,X=t.GUARD_TALK,F=t.TOWNFOLK;
 const wb0=t.WORLD_BATTLE.on,sm0=t.SEAMLESS.on,wl0=t.TOWN_WALL.on,log0=window.log;let said=[];try{
 Kit.begin('soldier',3);Kit.clear();Kit.world();t.TOWN_WALL.on=true;t.Router.holdings();G.clock=t.DAY*.45;t.WORLD_BATTLE.on=true;t.SEAMLESS.on=true;
 window.log=(m,...a)=>{said.push(String(m));return log0(m,...a)};
 const world=()=>{G.mode='world';G.modal=false;t.hidePanel();G.enc=null;G.gd=null;t.Captivity.held=null;if(t.B)t.BattleSetup.undo()};
 const men=z=>[...TW.men(z),...(WW.of.get(z)?.men||[])],at=o=>({x:o.x,y:o.y}),far=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const calm=z=>{world();delete z.gp;z.crime=null;z.fear=0;P.hostile={};z.gar=Math.max(z.gar,12);W.patrols=[];for(const l of W.lords){l.x=9;l.y=9;l.inside=null}t.bandits.length=0;W.monsters=[];t.GuardRun.out=[]};
 const near=z=>{Kit.goTo(z.x+12,z.y+30);P.tx=null;G.cam={x:P.x-t.VW/2,y:P.y-t.VH/2};TW.of.clear();WW.of.clear();TF.of.clear();for(let i=0;i<40;i++){TW.step(.1);WW.step(.1);TF.step(.1)}};
 const turnOn=(z,m)=>{Kit.goTo(m.x+9,m.y+6);P.tx=null;G.cam={x:P.x-t.VW/2,y:P.y-t.VH/2};GT.fight(GF.fig(m,z),true);return t.B};
 const open=t.TOWNS.filter(z=>t.wallOf(z)<=0&&z.lots&&!z.ruined()&&z.owner&&z.owner!=='player'&&z.owner!==P.fac);
 // ---- a holding with others near enough to hear
 let z=null,m=null;for(const h of open){calm(h);near(h);m=men(h).find(m=>m.afoot&&!m.hid&&m.kind!=='hall'&&men(h).filter(q=>q!==m&&q.afoot&&!q.hid&&far(q,m)<X.hear.px*.8).length>=4);if(m){z=h;break}}
 ok(!!z,'an open holding with guards near each other: '+z?.name);if(!z)return;
 {const was=new Map(men(z).map(q=>[q.key,at(q)])),C=TF.of.get(z),out0=C.ppl.filter(p=>!p.hid).length,pros0=z.pros,b=turnOn(z,m);
  const U=b.units.filter(u=>u.post),jump=Math.max(...U.map(u=>far(b.world.world(u),was.get(u.post.key))));ok(U.length&&jump<=3,U.length+' of them attacked: each starts where he stood ('+jump.toFixed(1)+' px off at most)');
  const n0=b.watchCall?.waiting||0;ok(n0>0&&n0<=X.hear.most,n0+' more near by hear it');
  // (each step of the fight: everyone of the watch, in it or not, where he was a moment ago but for a step)
  const last=new Map(was),in0=new Set(U.map(u=>u.post.key));let leap=0,twice=0,who='',early=0,cries=0,left=out0,at0=0;
  const run=s=>{for(let i=0;i<s*60&&t.B===b&&!b.over;i++){b.hero.hp=b.hero.max;for(const u of b.units)if(u.team===1&&u.hp>0)u.hp=u.max;t.battleStep(1/60,true);t.openFightWorld(1/60);
    const M=TW.men(z),I=b.units.filter(u=>u.post),keys=new Set(I.map(u=>u.post.key));if(M.some(q=>keys.has(q.key))&&i>8)twice++;
    for(const [k,p] of [...I.map(u=>[u.post.key,b.world.world(u)]),...men(z).filter(q=>!keys.has(q.key)).map(q=>[q.key,at(q)])]){const l=last.get(k),d=l?far(l,p):0;if(d>leap){leap=d;who=k}last.set(k,at(p))}
    if(b.t<X.hear.first&&I.length>in0.size)early++;cries=Math.max(cries,C.fight?.n||0);left=C.ppl.filter(p=>!p.hid).length;at0=I.length}};
  run(12);
  ok(leap<4,'none leaps, in the fight or out of it (the longest step '+leap.toFixed(1)+' px, '+who+')');ok(!early&&at0===U.length+n0&&!b.watchCall.waiting,'all '+n0+' run in, none at once ('+at0+' of them in it now)');
  ok(!twice,'none of them both in the fight and at his post');
  ok(G.enc.ref.men.length===at0&&said.some(s=>/watch of .* comes running/.test(s)),'they count as its guards in it, and it is told');
  const idle=[...was.keys()].filter(k=>!G.enc.ref.men.some(q=>q.key===k)),there=men(z).filter(q=>idle.includes(q.key));ok(there.length===idle.length,'the other '+idle.length+' still at their posts through it ('+there.length+')');
  ok(out0>0&&left<=out0*.25,'its people run indoors: '+out0+' out as it began, '+left+' now');ok(cries>0&&cries<=F.alarm.most,cries+' of them cried out');
  // ---- won, all slain: what it costs the holding
  const k0=new Map(men(z).map(q=>[q.key,at(q)])),n=G.enc.ref.men.length;for(const u of b.units.filter(u=>u.post)){u.hp=0;b.kills++;b.slain.push(u.type)}b.over=true;b.win=true;said=[];t.finishBattle();
  const c=X.city,days=Math.min(c.fear.most,c.fear.base+c.fear.slain*n),pros=Math.min(c.pros.most,c.pros.base+c.pros.slain*n);world();
  ok(t.Timed.of(z).has('fear')&&Math.abs(z.fear-G.day-days)<1e-6,'its people shut in for '+days+' days');ok(Math.abs(pros0-z.pros-pros)<1e-6,'its prosperity '+pros+' down ('+pros0+' to '+z.pros+')');
  ok(said.some(s=>/bar their doors/.test(s)),'and told: '+(said.find(s=>/bar their doors/.test(s))||'nothing'));
  TW.step(.1);const moved=men(z).filter(q=>k0.has(q.key)&&far(q,k0.get(q.key))>4);ok(!moved.length,'the rest of the watch where they were as it ended');
  for(let i=0;i<30;i++)TF.step(.1);ok(!TF.of.get(z).ppl.some(p=>!p.hid&&p.mode!=='home'),'none of its people out about their day while it lasts');}
 // ---- withdrawn from, none slain: a day's fear, little lost
 {calm(z);z.pros=60;near(z);const m2=men(z).find(q=>q.afoot&&!q.hid&&q.kind!=='hall')||men(z)[0],b=turnOn(z,m2);b.over=true;b.win=false;b.retreat=true;t.finishBattle();
  ok(Math.abs(z.fear-G.day-X.city.fear.base)<1e-6&&60-z.pros<=X.city.pros.base+1e-6,'no one slain: a day of fear, '+(60-z.pros)+' prosperity');world()}
 // ---- a fight out in the country is none of theirs
 {calm(z);near(z);const C=TF.of.get(z);ok(!TF.brawl(z,null)&&!C.ppl.some(p=>TF.scared(C,p)),'with no fight none is afraid')}
 // ---- a man up on a wall: fought alone, as one man
 {const w=t.TOWNS.filter(w=>t.wallOf(w)>0&&w.lots&&w.owner&&w.owner!=='player'&&t.TownWall.of(w)).find(w=>{calm(w);near(w);return GF.all().some(f=>f.t===w&&f.up()&&!f.m.deck)});
  if(w){const f=GF.all().find(f=>f.t===w&&f.up()&&!f.m.deck),b=turnOn(w,f.m);ok(!!b&&!b.watchCall,'a '+f.m.kind+' up on the wall of '+w.name+': no one is called');world()}else info('no man up on a wall')}
 }finally{window.log=log0;t.WORLD_BATTLE.on=wb0;t.SEAMLESS.on=sm0;t.TOWN_WALL.on=wl0;if(t.B)t.BattleSetup.undo()}
});
