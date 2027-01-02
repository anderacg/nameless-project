'use strict';
// A guard runs from you once (world/guardtalk.js known, giveUp, held, take, free, slay; world/guardrun.js give; GUARD_TALK.beaten;
// the owner, 2027-01-02, in Thai: what follows a fight with guards or a garrison "doesn't feel connected ... I finish fighting, he can
// run away, and when I come back it's like he can run away again"): the first time broken he gets away; caught on the run he may be
// taken, let go or fought; broken again he yields where he is and waits on your word; back at his post he remembers, and yields the next
// time; his post stands empty while he heals; kept in the save.
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,P=t.P,W=t.W,TW=t.TownWatch,WW=t.WallWatch,GF=t.GuardFigure,GT=t.GuardTalk,GR=t.GuardRun,X=t.GUARD_TALK;
 const wb0=t.WORLD_BATTLE.on,sm0=t.SEAMLESS.on,tw0=t.TOWN_WALL.on,log0=window.log;let said=[];window.log=(m,...a)=>{said.push(String(m));return log0(m,...a)};try{
 Kit.begin('soldier',3);Kit.clear();Kit.world();t.Router.holdings();G.clock=t.DAY*.4;t.WORLD_BATTLE.on=true;t.SEAMLESS.on=true;t.TOWN_WALL.on=true;const d0=G.day;
 const world=()=>{G.mode='world';G.modal=false;t.hidePanel();G.enc=null;G.gd=null;t.Captivity.held=null},panel=()=>document.getElementById('panel').innerHTML;
 const step=()=>{TW.of.clear();WW.of.clear();for(let i=0;i<4;i++){TW.step(.05);WW.step(.05)}},own=m=>!m.post0?.est&&!TW.household(m)&&m.kind!=='drill';
 const calm=z=>{world();G.day=d0;GR.out=[];for(const k of ['gp','gw','gf'])delete z[k];z.crime=null;z.gar=Math.max(z.gar,10);P.prisoners={};P.troops={hum_knight:10};W.patrols=[];for(const l of W.lords){l.x=9;l.y=9;l.inside=null}t.bandits.length=0;W.monsters=[];Kit.goTo(z.x+12,z.y+30);G.cam={x:P.x-t.VW/2,y:P.y-t.VH/2};step()};
 const z=t.TOWNS.find(z=>t.wallOf(z)<=0&&z.lots&&!z.ruined()&&z.owner&&z.owner!=='player'&&z.owner!==P.fac&&(calm(z),TW.men(z).some(own)));ok(!!z,'a holding with its guards out: '+z?.name);if(!z)return;
 const units=()=>t.B.units.filter(u=>u.post),of=k=>units().find(u=>u.post.key===k);
 const attack=f=>{P.x=f.m.x;P.y=f.m.y+14;said=[];GT.attack(f);return !!t.B?.world},end=(won,dead=[])=>{const b=t.B;for(const u of dead){u.hp=0;b.kills++;b.slain.push(u.type)}b.over=true;b.win=won;if(!won)b.retreat=true;said=[];t.finishBattle();world()};
 const guard=()=>GF.all().find(f=>f.t===z&&!(f.m instanceof GR)&&own(f.m));
 // (r off by himself, a little way from his fellows)
 const alone=r=>{const all=[...TW.men(z),...(WW.of.get(z)?.men||[])];for(let d=50;d<400;d+=20)for(let a=0;a<6.2;a+=.5){const x=r.x+Math.cos(a)*d,y=r.y+Math.sin(a)*d;if(t.walkAt(x,y)&&t.walkAt(x,y+14)&&all.every(m=>Math.hypot(m.x-x,m.y-y)>X.near+20)&&t.Router.reach({x,y},z)){r.x=x;r.y=y;return r}}return r};
 // (one of them beaten and off, the rest of his post slain or away: he alone on the run)
 const runner=()=>{calm(z);const f=guard(),k=f.m.key;if(!attack(f))return null;end(true);const r=GR.out.find(m=>m.key===k);GR.out=[r];return alone(r)};
 // ---- the first time: he runs as ever, and his post remembers
 {calm(z);const f=guard(),k=f.m.key;attack(f);const u=of(k);ok(!u.post.rec.beaten&&!GT.giveUp(u),'met the first time, he may run');u.hp=u.max*.3;end(true);const r=GR.out.find(m=>m.key===k),days=z.gp['~'+k]-G.day;
  ok(!!r&&!r.yielded&&GT.known(z,r)&&t.Timed.of(z,'gf').daysLeft(k)===X.beaten.known,'beaten he gets away, and it is remembered '+X.beaten.known+' days');
  ok(days===Math.ceil((X.fit-.3)/t.WOUNDS.heal)&&days>X.fled,'hard hurt, he stays in '+days+' days till he is fit again');
  // ---- caught on the run: taken, let go, or fought
  GR.out=[r];alone(r);P.x=r.x;P.y=r.y+14;GF.fig(r,z).meet();const h=panel();ok(/gd-take/.test(h)&&/gd-free/.test(h)&&/gd-attack/.test(h)&&/wounded/.test(h),'caught up with: take him prisoner, let him go, or attack');
  const g0=z.gar;t.act('gd-take');ok(!GR.out.length&&P.prisoners[r.type]===1&&z.gar===g0-1&&GT.vacant(z,k)&&z.gp[k]-G.day>=X.empty&&!z.gf?.[k]&&t.Wounds.post(z,k)===1,'taken: your prisoner, the garrison '+g0+' to '+z.gar+', his post empty '+(z.gp[k]-G.day)+' days, the next man there a stranger to you');
  ok(said.some(m=>/is your prisoner/.test(m))&&G.mode==='world','told, and back on the map')}
 // ---- no room: why, and he may still be let go
 {const r=runner(),c0=t.P.prisonCap;P.prisonCap=()=>0;try{GF.fig(r,z).meet();ok(!/data-act="gd-take"/.test(panel())&&/No room for prisoners/.test(panel()),'no room for prisoners: it says so')}finally{delete P.prisonCap}
  const rep=t.repAt(z.name),g0=z.gar;t.act('gd-free');ok(GR.out.includes(r)&&r.spared&&r.disarmed&&z.gar===g0&&t.repAt(z.name)>rep,'let go: on his way home unarmed, its people think the better of you');
  GF.fig(r,z).meet();ok(!/gd-take|gd-free/.test(panel()),'and no second thanks for him');world();
  {const f=guard(),x=r.x,y=r.y;r.x=f.m.x+6;r.y=f.m.y;const out=!GT.men(f).includes(r);r.spared=false;const on=GT.men(f).includes(r);r.spared=true;r.x=x;r.y=y;ok(out&&on,'attack another guard beside him: he keeps out of it, where one on the run would join')}
  said=[];let i=0;for(;i<8000&&!r.hid;i++)GR.step(.1);ok(r.hid&&X.beaten.spare.rep<X.rep&&!said.some(m=>/raised the alarm/.test(m)),'in at home, he says nothing of you')}
 // ---- fought again and broken: he yields where he is, in the fight itself
 {const r=runner(),k=r.key;if(attack(GF.fig(r,z))){const u=of(k),b=t.B;ok(u.post.rec.beaten&&u.post.rec.run===r,'fought on the run: he has been beaten before');
   b.ready=b.paused=false;b.muster=null;for(const o of units())if(o!==u){o.hp=0;b.kills++;b.slain.push(o.type)}if(b.watchCall)b.watchCall.L=[];t.resolveOf(u).route();let n=0;for(;n<40&&!r.yielded&&t.B===b;n++)t.updateBattle(.05);const q=b.world.world(u);
   ok(r.yielded&&u.left&&u.yields&&GR.out.includes(r)&&Math.hypot(r.x-q.x,r.y-q.y)<2,'broken, he throws down his weapon at once, and is seen there on his knees');
   for(n=0;n<200&&!b.over;n++)t.updateBattle(.05);ok(b.over&&b.win,'the fight is won');if(t.B===b)end(true);
   ok(r.yielded&&GR.out.filter(m=>m.key===k).length===1&&GT.vacant(z,k),'after it he is still there, once');
   GR.step(.1);ok(r.yielded&&!r.walking&&r.stance==='crouch:pray'&&t.marchLook(r,r.army).weapon==null,'he waits on your word, no weapon in his hand');
   {const o=guard();if(o){const x=r.x,y=r.y;r.x=o.m.x+6;r.y=o.m.y;ok(!GT.men(o).includes(r),'no guard fought beside him counts him in');r.x=x;r.y=y}}
   P.x=r.x;P.y=r.y+14;GF.fig(r,z).meet();const h=panel();ok(/gd-take/.test(h)&&/gd-free/.test(h)&&/gd-slay/.test(h)&&!/gd-attack/.test(h)&&/beaten/.test(h)&&!/on the run/.test(h),'talked to: take, let go or cut down; no fight to be had');
   const g0=z.gar,hon=P.honor[z.owner]||0;t.act('gd-slay');ok(!GR.out.includes(r)&&z.gar===g0-1&&(P.honor[z.owner]||0)<=hon-X.beaten.mercy.honor,'cut down: gone, the garrison one fewer, honour '+hon+' to '+(P.honor[z.owner]||0))}else info('no fight with the runner')}
 // ---- won some other way (settled), he yields all the same; left there, he gets up and goes home
 {const r=runner();if(attack(GF.fig(r,z))){const k=r.key;end(true);ok(r.yielded&&GR.out.includes(r),'the fight settled: he yields, never off again');GR.step(.1);P.x=r.x;P.y=r.y+X.beaten.wait+40;GR.step(.1);ok(!r.yielded,'you ride off: he gets up');let i=0;for(;i<8000&&!r.hid;i++)GR.step(.1);ok(r.hid,'and goes home')}}
 // ---- back at his post he remembers you: he says so, and does not run again; kept in the save
 {calm(z);const f=guard(),k=f.m.key;attack(f);end(true);GR.out=[];G.day=d0+X.fled;step();{const rec=JSON.parse(JSON.stringify(z.saveRec()));delete z.gf;z.loadRec(rec);ok(z.gf?.[k]===d0+X.beaten.known,'kept in the save')}
  const f2=GF.all().find(f=>f.t===z&&f.m.key===k);ok(!!f2&&GT.known(z,f2.m),'back at his post '+X.fled+' days on, he knows you');
  if(f2){P.x=f2.m.x;P.y=f2.m.y+14;f2.meet();ok(panel().includes('not forgotten')||/not forgotten/.test(document.body.textContent),'and says so');world();attack(f2);const u=of(k);ok(u.post.rec.beaten&&GT.giveUp(u),'attacked again and broken: he yields');const r=GR.out.find(m=>m.key===k);end(true);ok(GR.out.filter(m=>m.key===k).length===1&&r?.yielded,'and waits on your word')}
  G.day=d0+X.beaten.known+X.fled;ok(!GT.known(z,{key:k}),'forgotten in time');G.day=d0}
 // ---- his fellows at their posts, never beaten, still may run
 {calm(z);const f=guard(),k=f.m.key;z.gf={[k]:d0+5};attack(f);const L=units();ok(L.every(u=>u.post.rec&&u.post.rec.beaten===(u.post.key===k)),'only he who ran before yields, his '+(L.length-1)+' fellows not');end(false);ok(!GR.out.some(m=>m.yielded),'not won, none yields')}
 ok(!ERR.length,'no runtime errors');
 }finally{window.log=log0;t.WORLD_BATTLE.on=wb0;t.SEAMLESS.on=sm0;t.TOWN_WALL.on=tw0;G.day=Math.max(1,G.day)}
});
