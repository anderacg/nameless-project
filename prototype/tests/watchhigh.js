'use strict';
// Guards up high and indoors join a fight near them (world/watchcall.js above, indoors; battle/highpost.js idles, come; the owner,
// 2027-01-02: "Guard at balcony or in the building not join the fight"): a bowman whose bow reaches it shoots from his balcony; the
// others come down inside and out at the door on foot, none of them leaping; the garrison's men off watch come out of the barracks or
// the hall, few of them, the slain missing for days; up there with no foe in reach, a helper comes down. A man on a wall still fights alone.
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,P=t.P,W=t.W,TW=t.TownWatch,WW=t.WallWatch,GF=t.GuardFigure,GT=t.GuardTalk,X=t.GUARD_TALK,C=X.hear,H=t.HIGH_POST,SC=t.WORLD_BATTLE.scale;
 const wb0=t.WORLD_BATTLE.on,sm0=t.SEAMLESS.on,wl0=t.TOWN_WALL.on,log0=window.log,hearing=C.most;window.log=()=>{};try{
 Kit.begin('soldier',3);Kit.clear();Kit.world();t.TOWN_WALL.on=true;t.Router.holdings();G.clock=t.DAY*.45;t.WORLD_BATTLE.on=true;t.SEAMLESS.on=true;
 const world=()=>{G.mode='world';G.modal=false;t.hidePanel();G.enc=null;G.gd=null;t.Captivity.held=null;if(t.B)t.BattleSetup.undo()},far=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const men=z=>[...TW.men(z),...(WW.of.get(z)?.men||[])];
 const calm=(z,gar=30)=>{world();delete z.gp;delete z.gf;z.crime=null;z.fear=0;P.hostile={};z.gar=gar;W.patrols=[];for(const l of W.lords){l.x=9;l.y=9;l.inside=null}t.bandits.length=0;W.monsters=[];t.GuardRun.out=[]};
 const near=z=>{Kit.goTo(z.x+12,z.y+30);P.tx=null;G.cam={x:P.x-t.VW/2,y:P.y-t.VH/2};TW.of.clear();WW.of.clear();for(let i=0;i<20;i++){TW.step(.1);WW.step(.1)}};
 const turnOn=(z,m)=>{Kit.goTo(m.x+9,m.y+8);P.tx=null;G.cam={x:P.x-t.VW/2,y:P.y-t.VH/2};GT.fight(GF.fig(m,z),true);return t.B};
 const theirs=z=>z.lots&&!z.ruined()&&z.owner&&z.owner!=='player'&&z.owner!==P.fac;
 // (the fight run s s, no one falling; each: what to look at a step)
 const run=(b,s,each)=>{for(let i=0;i<s*60&&t.B===b&&!b.over;i++){b.hero.hp=b.hero.max;for(const u of b.units)if(u.team===1&&u.hp>0){u.hp=u.max;u.rout=false}t.battleStep(1/60,true);t.openFightWorld(1/60);if(each&&each(i/60))return i/60}return -1};
 // ---- a lord's house with men up on it, its door guard attacked
 let z=null,m=null;for(const h of t.TOWNS.filter(theirs)){calm(h);near(h);m=men(h).find(m=>m.kind==='hall');const D=men(h).filter(m=>m.deck);if(m&&D.length&&t.LotDoors.at(h,t.WatchPosts.lord(h))&&t.WatchCall.above(h,m).length){z=h;break}}
 ok(!!z,'a lord\'s house with its door and its decks guarded: '+z?.name);if(!z)return;
 {const A=t.WatchCall.above(z,m),I=t.WatchCall.indoors(z,m);info(A.map(q=>q.m.kind+' '+q.m.type+(q.stay?' stays':' comes down')).join(', ')+'; '+I.map(q=>q.m.key+' '+q.m.type).join(', ')+' from indoors');
  ok(A.length>0&&A.length<=C.up,A.length+' up high hear it');ok(I.length>0&&I.length<=C.inside,I.length+' indoors hear it');
  const b=turnOn(z,m),W0=b.watchCall,want=[...W0.L],high=want.filter(q=>q.p&&q.m.z>0),ind=want.filter(q=>q.p&&q.m.kind==='in');ok(high.length+ind.length===want.filter(q=>q.p).length&&ind.length>0,high.length+' up high and '+ind.length+' indoors called');
  const last=new Map();let leap=0,seen=new Set(),door=Infinity;
  run(b,16,()=>{for(const u of b.units.filter(u=>u.post)){const p=b.world.world(u),l=last.get(u);if(l&&!u.high&&!l.high)leap=Math.max(leap,far(l,p));if(l?.high&&!u.high&&u.post.home){seen.add(u.post.key);door=Math.min(door,far(p,u.post.home))}last.set(u,{...p,high:u.high})}return false});
  const U=k=>b.units.find(u=>u.post?.key===k);
  ok(!W0.waiting&&want.every(q=>U(q.m.key)),'all of them are in it');ok(ind.every(q=>{const u=U(q.m.key);return !u.high&&!u.indoors&&seen.has(q.m.key)}),'those indoors are out of the door and on the ground');
  ok(door<4,'they come out at the door ('+door.toFixed(1)+' px from it)');ok(leap<4,'none leaps ('+leap.toFixed(1)+' px a step at most)');
  ok(high.every(q=>{const u=U(q.m.key);return u.perch?t.ST[u.type].range>0:!u.high}),'up high only bowmen stay ('+high.filter(q=>U(q.m.key).perch).length+'), the rest are down');
  ok(G.enc.ref.men.length===b.units.filter(u=>u.post).length,'each counts as a guard of the holding in it');
  // ---- won, all slain: those from indoors off the garrison too, their places empty for days
  const g0=z.gar,n=ind.length;for(const u of b.units.filter(u=>u.post)){u.hp=0;b.kills++;b.slain.push(u.type)}b.over=true;b.win=true;t.finishBattle();world();
  ok(z.gar<=g0-n,'slain, they are off the garrison ('+g0+' to '+z.gar+')');ok(ind.every(q=>GT.vacant(z,q.m.key)),'and their places stand empty');
  near(z);ok(!t.WatchCall.indoors(z,m).some(q=>ind.some(o=>o.m.key===q.m.key)),'the same men do not come out again the next time')}
 // ---- withdrawn from: one who came down walks back to his door, his place empty till he is in
 {calm(z);near(z);m=men(z).find(m=>m.kind==='hall');const b=turnOn(z,m),k=b.watchCall.L.find(q=>q.m.kind==='in')?.m.key;run(b,14);const u=b.units.find(u=>u.post?.key===k);ok(!!u&&!u.high,'one from indoors in the fight');
  b.over=true;b.win=false;b.retreat=true;t.finishBattle();world();const r=t.GuardRun.out.find(r=>r.key===k);ok(!!r&&!!r.home&&GT.vacant(z,k),'you withdraw: he goes back to his door, his place empty meanwhile');
  let s=0;for(;s<60&&t.GuardRun.out.includes(r);s+=.1)t.GuardRun.step(.1);ok(s<60,'and is in after '+s.toFixed(0)+' s')}
 // ---- up there to help with no foe in his reach: he comes down; the man attacked himself keeps his place
 {calm(z);near(z);C.inside=0;try{const d=men(z).find(m=>m.deck&&t.LotDoors.at(z,t.WatchPosts.lord(z)));const b=turnOn(z,men(z).find(m=>m.kind==='hall'));
   const q=GT.perch(z,d),post={...q,rec:GT.record(d,z)};let u=b.units.find(u=>u.post?.key===d.key);if(!u){b.watchCall&&(b.watchCall.L=[]);const c=new t.WatchCall(b,b.world,z,[]);c.join({m:d,p:post,stay:true});u=b.units.find(u=>u.post?.key===d.key)}
   ok(!!u?.perch&&u.high,'a helper up on his balcony');const foes=b.units.filter(u=>u.team===0);const keep=()=>{for(const f of foes){f.x=u.perch?u.perch.foot.x+40*SC:f.x}};
   const s=u.perch?run(b,20,()=>{keep();return !u.perch}):-1;ok(s>=C.come*.6&&s<C.come+3,'no foe in his reach: he comes down after '+s.toFixed(1)+' s');const g=run(b,20,()=>!u.high);ok(g>=0&&!u.indoors&&!u.lifted,'and is on the ground '+g.toFixed(1)+' s later');
   ok(!t.steady(u),'there he can be broken as any man')}finally{C.inside=3}}
 // ---- attacked himself on his balcony: he keeps it, and the others come to him
 {calm(z);near(z);const d=men(z).find(m=>m.deck),b=turnOn(z,d);ok(!!b.watchCall?.waiting,'a man on the balcony attacked: the others are called');const u=b.units.find(u=>u.post?.key===d.key);run(b,6);ok(!!u.perch,'he keeps his place')}
 world();
 }finally{C.most=hearing;window.log=log0;t.WORLD_BATTLE.on=wb0;t.SEAMLESS.on=sm0;t.TOWN_WALL.on=wl0;if(t.B)t.BattleSetup.undo()}
});
