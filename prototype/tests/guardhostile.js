'use strict';
// A holding's guards are your foes in deed (world/guardtalk.js GuardTalk.roused, fallOn, fell; world/townwatch.js TownWatch.chase,
// TownMan.after; world/defence.js atYou; the owner, 2026-12-24: "Attacking guards or garrison still not hostile. Also they keep
// respawn at the same position without any penalty from previous fight or dead"): a foe's guards who see you come at you on their
// feet and fall on you; too few for you they hold their posts, but one you come close to falls on you; at peace none stirs; lost
// sight of you, back to their posts; the garrison sallies at you when it can beat you; those who ran off their posts a while, the
// very men; turned on again, honour lost and hostility anew.
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,P=t.P,W=t.W,TW=t.TownWatch,GT=t.GuardTalk,GF=t.GuardFigure,X=t.GUARD_TALK,LD=t.LandDefence;
 const wb0=t.WORLD_BATTLE.on,sm0=t.SEAMLESS.on;try{
 Kit.begin('soldier',3);Kit.clear();Kit.world();t.Router.holdings();G.clock=t.DAY*.4;t.WORLD_BATTLE.on=true;t.SEAMLESS.on=true;
 const world=()=>{G.mode='world';G.modal=false;t.hidePanel();G.enc=null;G.gd=null;G.encCool=0;G.paused=false;t.Captivity.held=null;if(t.B)t.BattleSetup.undo()};
 const calm=z=>{world();delete z.gp;delete z.gd;z.crime=null;P.hostile={};z.gar=Math.max(z.gar,12);W.patrols=[];for(const l of W.lords){l.x=9;l.y=9;l.inside=null}t.bandits.length=0;W.monsters=[];LD.rest=new WeakMap();TW.of.clear()};
 const go=(x,y)=>{Kit.goTo(x,y);P.tx=null;G.cam={x:P.x-t.VW/2,y:P.y-t.VH/2}},run=(s,stop)=>{for(let i=0;i<s*10&&!stop?.();i++)TW.step(.1)};
 const z=t.TOWNS.find(z=>{if(!(t.wallOf(z)<=0&&z.lots&&!z.ruined()&&z.owner&&z.owner!=='player'&&z.owner!==P.fac&&(z.gar|0)>=5))return false;calm(z);go(z.x+12,z.y+40);TW.step(.1);return TW.men(z).some(m=>m.kind==='hall')});
 ok(!!z,'an open holding with guards before its centre: '+z?.name);if(!z)return;
 const men=()=>TW.men(z),c=()=>men().find(m=>m.kind==='hall'),off=()=>men().filter(m=>m.off);
 // (open ground lo to hi px from the nearest of its men, one may walk from)
 const clear=(lo,hi)=>{const m=c();for(let r=lo;r<hi+80;r+=8)for(let a=0;a<24;a++){const x=m.x+Math.cos(a*Math.PI/12)*r,y=m.y+Math.sin(a*Math.PI/12)*r,d=Math.min(...men().map(q=>Math.hypot(q.x-x,q.y-y)));
  if(d>=lo&&d<=hi&&t.walkAt(x,y)&&!t.lotOf(Math.floor(x/t.TILE),Math.floor(y/t.TILE))&&!t.hiddenAt(x,y)&&t.Router.reach({x,y},m))return{x,y}}return null};
 // ---- at peace none stirs
 {const m=c();go(m.x,m.y+45);run(6);ok(!off().length&&!G.enc,'at peace none leaves his post')}
 // ---- your foes: those who see you come, walking, and fall on you
 {calm(z);P.troops={};go(z.x+12,z.y+40);TW.step(.1);const at=clear(60,95);ok(!!at,'open ground in sight of its guards, none beside it');go(at.x,at.y);P.hostile[z.owner]=G.day+20;const gar0=z.gar;
  run(.4);const n=off().length;info('their power '+t.rating(men().map(m=>m.type))+' of '+men().length+', yours '+t.partyPower());ok(n>0,'a foe in sight: '+n+' of its guards leave their posts');
  let back=0,far=0,last=new Map(men().map(m=>[m,[m.x,m.y]]));
  run(60,()=>{for(const m of men()){const q=last.get(m);if(q){const dx=m.x-q[0],dy=m.y-q[1],l=Math.hypot(dx,dy);far=Math.max(far,l);if(m.walking&&l>.05&&dx*Math.cos(m.dir)+dy*Math.sin(m.dir)<0)back++}last.set(m,[m.x,m.y])}return !!G.enc||!!t.B});
  ok(!back&&far<t.footPace('run')*.1*t.WORLD_SCALE.move*1.6+.5,'on their feet all the way, facing as they go (the longest step '+far.toFixed(1)+' px)');
  const e=G.enc;ok(e?.kind==='guards'&&!e.mine&&e.ref.town===z.name,'they fall on you: a fight on the map they began ('+(e?e.list.length+' of them':'none')+')');
  ok(!!t.B&&t.B.units.filter(u=>u.post).length===e.list.length,'each fights from where he stands');
  // (withdrawn: they walk back from where they stood)
  const b=t.B,rep0=t.repAt(z.name);b.over=true;b.win=false;b.retreat=true;t.finishBattle();world();G.encCool=5;const keys=e.ref.men.map(m=>m.key);TW.step(0);
  const L=men().filter(m=>keys.includes(m.key)&&!m.b);ok(z.gar===gar0&&t.repAt(z.name)===rep0,'none slain in a fight they began: nothing held against you for it');
  ok(L.every(m=>m.off),'after it they are where they stood, on their way back');run(90);ok(men().every(m=>!m.off)&&L.every(m=>Math.hypot(m.x-m.post0.x,m.y-m.post0.y)<1),'back at their posts')}
 // ---- lost sight of you: back
 {calm(z);go(z.x+12,z.y+40);TW.step(.1);const at=clear(75,105);go(at.x,at.y);P.hostile[z.owner]=G.day+20;run(.4);const n=off().length,far=[400,-400,600,-600].flatMap(k=>[[0,k],[k,0]]).map(([x,y])=>({x:at.x+x,y:at.y+y})).find(p=>t.walkAt(p.x,p.y)&&men().every(m=>Math.hypot(m.px-p.x,m.py-p.y)>X.chase.see*2));go(far.x,far.y);run(90);ok(n>0&&!off().length&&!G.enc,'lost sight of you, the '+n+' go back')}
 // ---- too many for them: they hold, but the one you come close to
 {calm(z);P.troops={hum_knight:40};go(z.x+12,z.y+40);TW.step(.1);const m=c();P.hostile[z.owner]=G.day+20;go(m.x,m.y+70);run(3);const near=men().filter(m=>Math.hypot(m.x-P.x,m.y-P.y)<X.chase.close).length;
  ok(near||!off().length&&!G.enc,'outmatched, they hold their posts');const s=c();if(s&&!G.enc){ok(Math.abs(Math.cos(s.dir)-Math.cos(Math.atan2(P.y-s.y,P.x-s.x)))<.01,'and face you');go(s.x,s.y+X.chase.close-6);run(20,()=>!!G.enc);ok(G.enc?.kind==='guards'&&!G.enc.mine,'come close, they fall on you all the same')}world();P.troops={}}
 // ---- to its hall with too many for them: no fight of their own first, its window opens; none in your raid
 {calm(z);P.troops={hum_knight:40};go(z.x,z.y+5);TW.step(.1);P.hostile[z.owner]=G.day+20;run(1);ok(!G.enc&&!off().length,'at its hall, outmatched, they leave you to its militia');t.updateWorld(.01);ok(G.mode==='besiege'&&!G.enc,'and its window opens');
  world();P.troops={};P.raid={town:z.name,t:0};run(2);ok(!G.enc&&!off().length,'none falls on you in your raid of it');P.raid=null}
 // ---- a gate's guard (the owner, 2026-12-27: "Make sure there's a guard defends gates"): he comes at you and goes back by his own feet,
 // never over a wall; too strong for him, he faces you, and falls on you at the gate he guards; behind a foe he did not catch, none stirs
 {const WW=t.WallWatch,FO=GT.fallOn,on0=t.TOWN_WALL.on,bad=[];t.TOWN_WALL.on=true;t.Router.holdings();let n=0,came=0,held=0;const w0=t.TOWNS.filter(w=>w.owner&&w.owner!=='player'&&w.owner!==P.fac&&t.wallOf(w)>0&&!w.ruined()&&t.TownWall.of(w)&&w.gar>3).slice(0,4);
  try{for(const h of w0)for(const strong of [false,true]){calm(h);const r=t.TownWall.of(h);WW.of.clear();P.troops=strong?{hum_knight:40}:{};go(h.x+900,h.y);if(!r.plan.art)t.TownWall.art(h,r);const w=new WW(h);w.step(0,r);P.hostile[h.owner]=G.day+20;
    for(const q of w.geo.gates){const m=w.men.find(m=>m.key==='g'+q.n+'.0');if(!m)continue;const [ox,oy]={N:[0,-1],S:[0,1],W:[-1,0],E:[1,0]}[q.g.side],at=d=>{P.x=q.door.x+ox*d;P.y=q.door.y+oy*d};let hit=null;GT.fallOn=z=>{hit=hit||z};n++;
     const wall=()=>{for(const z of w.men)if(z.afoot&&z.off){const X=Math.floor(z.x/t.TILE),Y=Math.floor(z.y/t.TILE);if(t.TownWall.at(X,Y)&&!r.gates.includes(Y*t.MW+X))bad.push(h.name+' '+q.g.side+' over a wall')}},home=()=>{P.x=q.door.x+ox*900;P.y=q.door.y+oy*900;w.foe=null;for(let i=0;i<300&&w.men.some(z=>z.off);i++){w.step(.1,r);wall()}if(w.men.some(z=>z.off))bad.push(h.name+' '+q.g.side+' not back')};
     at(80);w.foe=null;for(let i=0;i<60&&!hit;i++){w.step(.1,r);wall()}if(hit)came++;else if(!m.off&&w.foe?.L.includes(m)&&!w.foe.dare){held++;if(Math.cos(m.dir-Math.atan2(P.y-m.y,P.x-m.x))<.99)bad.push(h.name+' '+q.g.side+' not facing you')}home();
     hit=null;at(20);w.foe=null;for(let i=0;i<60&&!hit;i++)w.step(.1,r);if(!hit)bad.push(h.name+' '+q.g.side+' lets you by');home()}}}
  finally{GT.fallOn=FO;t.TOWN_WALL.on=on0;t.Router.holdings();WW.of.clear();P.troops={}}
  ok(n&&held&&!bad.length,'gate guards against you at '+w0.map(h=>h.name).join(', ')+' ('+n+' looks): '+came+' came out at you, '+held+' too few faced you; at the gate itself every one falls on you; each back at his post, none over a wall'+(bad.length?' (not: '+bad.slice(0,5).join('; ')+')':''))}
 // ---- its garrison rides out at you
 {const w=t.TOWNS.find(w=>w.owner&&w.owner!=='player'&&w.owner!==P.fac&&t.wallOf(w)>0&&!w.ruined()&&!t.besieged(w));calm(w);w.gar=40;const h=t.homesOf(w)[0];go(h.x,h.y+70);LD.check=0;LD.look(1);ok(!W.patrols.length,'at peace no sortie out of '+w.name);
  P.hostile[w.owner]=G.day+20;world();LD.check=0;LD.look(1);const q=W.patrols.find(p=>p.sally);ok(!!q&&q.you&&w.gar===40-q.troops.length,'a foe in sight of the walls of '+w.name+': '+(q?q.troops.length:'none')+' of its garrison sally at you');
  if(q){W.patrols=[q];const d0=Math.hypot(q.x-P.x,q.y-P.y);for(let i=0;i<80&&!G.enc&&G.mode==='world';i++)q.brain.think(q,.1);const d1=Math.hypot(q.x-P.x,q.y-P.y);ok(!q.gone&&(!!G.enc||G.mode!=='world'||d1<d0),'and come after you ('+d0.toFixed(0)+' px off, then '+d1.toFixed(0)+(G.enc?', on you':'')+'; sees '+t.TravelAwareness.sees(q)+', '+G.mode+(q.gone?', gone':'')+', at you '+LD.atYou(w)+', '+t.stance(q.power(),q)+')');
   world();q.gone=true;W.patrols=[];LD.check=0;LD.look(1);ok(!W.patrols.length,'one sortie at you a day')}
  P.troops={hum_knight:60};LD.rest=new WeakMap();W.patrols=[];w.gar=12;LD.check=0;LD.look(1);ok(!W.patrols.length,'none where all it can spare would be beaten');P.troops={}}
 // ---- the very men, slain or fled; the price of a second fight
 {calm(z);P.troops={hum_knight:10};go(z.x+12,z.y+40);TW.step(.1);const f=GF.all().find(f=>f.t===z&&f.m.kind==='hall'),h0=P.honor[z.owner]||0;GT.attack(f);const e=G.enc,b=t.B,L=b.units.filter(u=>u.post),dead=L[L.length-1],dk=dead.post.key,all=L.map(u=>u.post.key),g0=z.gar,hs=!!e.ref.men.find(m=>m.key===dk)?.hall,till=()=>z.gp[(hs?'~':'')+dk];
  dead.hp=0;b.kills++;b.slain.push(dead.type);b.over=true;b.win=true;t.finishBattle();const h1=P.honor[z.owner]||0;world();TW.step(0);
  ok(z.gar===g0-(hs?0:1)&&till()>G.day+X.fled&&all.every(k=>GT.vacant(z,k)),'won, one slain of '+all.length+': his own post ('+dk+') empty '+(till()-G.day)+' days, those of the rest who ran '+X.fled);
  ok(!men().some(m=>all.includes(m.key)),'none of them back at his post');const d0=G.day;G.day+=X.fled;TW.step(0);ok(!GT.vacant(z,all.find(k=>k!==dk)||'')&&GT.vacant(z,dk),'then those who ran are back, the slain man not');G.day=d0;
  ok(h1<h0,'your first attack: honour with its realm '+h0+' to '+h1);
  delete z.gp;P.hostile[z.owner]=G.day+2;P.troops={hum_knight:40};TW.of.clear();TW.step(0);const f2=GF.all().find(f=>f.t===z&&f.m.kind==='hall');GT.attack(f2);const b2=t.B;b2.over=true;b2.win=false;b2.retreat=true;t.finishBattle();const h2=P.honor[z.owner]||0;world();
  ok(h2<h1&&P.hostile[z.owner]>=G.day+X.again.days,'turned on again: honour '+h1+' to '+h2+', hostile '+X.again.days+' days anew')}
 // ---- the captain of the watch, slain: none at his door
 {const w=t.TOWNS.find(w=>w.lots&&t.Givers.of(w).some(g=>g.role==='captain'));if(w){const has=()=>t.GiverFigure.of(w).some(f=>f.g.role==='captain');const a=has();t.Timed.of(w,'gp').extend('captain',3);const n=has();delete w.gp;ok(a&&!n&&has(),'the captain of '+w.name+' slain: gone from the map till his place is filled')}else info('no captain')}
 ok(!ERR.length,'no runtime errors'+(ERR.length?': '+ERR[0]:''));
 }finally{t.WORLD_BATTLE.on=wb0;t.SEAMLESS.on=sm0}
});
