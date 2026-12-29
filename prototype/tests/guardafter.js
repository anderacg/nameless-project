'use strict';
// What a fight with a holding's guards leaves behind (world/guardtalk.js GuardTalk.fell, won, lost; engage.js ON_WIN place, tell;
// the owner, 2026-12-24: "The guard or garrison consequences is not recorded after battle"): won, withdrawn from or beaten, with a
// third army in it or not, the slain are off the garrison (an estate's own off its guards), their posts stand empty a while, the
// holding wants you, and it is told in the log and the chronicle; kept in the save.
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,P=t.P,W=t.W,TW=t.TownWatch,WW=t.WallWatch,GF=t.GuardFigure,GT=t.GuardTalk;
 const TWL=t.TOWN_WALL,on0=TWL.on,wb0=t.WORLD_BATTLE.on,sm0=t.SEAMLESS.on,log0=window.log;let said=[];TWL.on=true;try{
 Kit.begin('soldier',3);Kit.clear();Kit.world();t.Router.holdings();G.clock=t.DAY*.4;t.WORLD_BATTLE.on=true;t.SEAMLESS.on=true;
 window.log=(m,...a)=>{said.push(String(m));return log0(m,...a)};
 const world=()=>{G.mode='world';G.modal=false;t.hidePanel();G.enc=null;G.gd=null;t.Captivity.held=null},step=()=>{for(let i=0;i<4;i++){TW.step(.1);WW.step(.1)}};
 const near=z=>{Kit.goTo(z.x+12,z.y+30);G.cam={x:P.x-t.VW/2,y:P.y-t.VH/2};TW.of.clear();WW.of.clear();step()};
 // (the fight ended: n of the guards slain by you; how: won | withdrawn | lost; third: a third army's sides in it)
 const end=(n,how,third)=>{const b=t.B;if(third)b.sides.activate();const own=b.units.filter(u=>u.team!==0&&(String(u.grp).startsWith('e0_')||u.resident&&u.type!=='chief'));
  for(const u of own.slice(0,n)){u.hp=0;if(b.sides.active)b.sides.kill(u,b.hero);else{b.kills++;b.slain.push(u.type)}}
  b.over=true;b.win=how==='won';if(how==='withdrawn')b.retreat=true;said=[];t.finishBattle();return own.length};
 const told=re=>said.some(m=>re.test(m))&&(G.msgs||[]).some(m=>re.test(m.m));
 const open=t.TOWNS.filter(z=>t.wallOf(z)<=0&&z.lots&&!z.ruined()&&z.owner&&z.owner!=='player'&&(z.gar|0)>=5&&z.owner!==P.fac);
 const calm=z=>{world();delete z.gp;z.crime=null;z.gar=Math.max(z.gar,8);W.patrols=[];for(const l of W.lords){l.x=9;l.y=9;l.inside=null}t.bandits.length=0;W.monsters=[]};
 const z=open.find(z=>{calm(z);near(z);return GF.all().some(f=>f.t===z&&!f.up()&&!f.m.post0?.est)});ok(!!z,'a holding with its guards out: '+z?.name);
 // (own: of the garrison; an estate's guards and the lord's household at, round and up on his house are beside it)
 const own=m=>!m.post0?.est&&!TW.household(m);
 const guard=(z,est)=>GF.all().find(f=>f.t===z&&!f.up()&&(est?!!f.m.post0?.est:own(f.m)));
 for(const [how,third] of [['won'],['withdrawn'],['lost'],['won',true],['withdrawn',true]]){
  calm(z);near(z);const f=guard(z),g0=z.gar,men0=TW.men(z).filter(own).length;GT.attack(f);const e=G.enc,L=e.ref.men.filter(m=>!m.est&&!m.hall).length,all=e.list.length,n=how==='won'?all:1,rep0=t.repAt(z.name);
  end(n,how,third);const g1=z.gar,rep1=t.repAt(z.name),lost=how==='won'?L:e.ref.men[0].est||e.ref.men[0].hall?0:1;world();near(z);const men1=TW.men(z).filter(own).length,name=how+(third?', a third army in it':'');
  ok(g1===g0-lost,name+': the '+lost+' slain off the garrison of '+z.name+' ('+g0+' to '+g1+')');
  ok(rep1<rep0&&!!t.crimeAt(z),name+': its people think less of you ('+rep0+' to '+rep1+'), its watch wants '+t.crimeAt(z)?.fine+' gold');
  ok(told(/guards of .*(garrison|cut down)/),name+': told, in the log and the chronicle: '+(said.find(m=>/guards of/.test(m))||'nothing'));
  ok(men1===men0-lost&&GT.empty(z)===lost,name+': the posts of the slain stand empty ('+men0+' guards out, now '+men1+')')}
 {const rec=JSON.parse(JSON.stringify(z.saveRec()));const n=GT.empty(z);delete z.gp;z.loadRec(rec);ok(n>0&&GT.empty(z)===n&&z.gar===rec[1],'kept in the save');
  const d0=G.day;G.day+=t.GUARD_TALK.empty+1;ok(GT.empty(z)===0,'filled again '+t.GUARD_TALK.empty+' days after');near(z);ok(TW.men(z).filter(own).length>0,'its guards out again');G.day=d0}
 // ---- a holding's man up on its wall: the one post empty
 {const w=t.TOWNS.filter(w=>t.wallOf(w)>0&&w.lots&&w.owner&&w.owner!=='player'&&t.TownWall.of(w)).find(w=>{calm(w);near(w);return GF.all().some(f=>f.t===w&&f.up()&&!f.m.deck)});
  if(w){const f=GF.all().find(f=>f.t===w&&f.up()&&!f.m.deck),k=f.m.key,g0=w.gar;GT.attack(f);end(1,'won');world();near(w);ok(w.gar===g0-1&&GT.vacant(w,k)&&!(WW.of.get(w)?.men||[]).some(m=>m.key===k),'a '+f.m.kind+' of the walls of '+w.name+' slain: his post empty, the garrison one fewer')}else info('no man up on a wall')}
 // ---- the lord's household at his door: beside the garrison, their posts empty all the same, and back in their time
 {calm(z);near(z);const f=GF.all().find(f=>f.t===z&&f.m.kind==='hall'),g0=z.gar;ok(!!f,'a guard before the lord\'s door of '+z.name+' to attack');if(f){GT.attack(f);const M=G.enc.ref.men,h=M.filter(m=>m.hall),o=M.filter(m=>!m.hall&&!m.est).length;end(99,'won');world();near(z);
   ok(h.length>0&&z.gar===g0-o&&h.every(m=>GT.vacant(z,m.key))&&!TW.men(z).some(m=>h.some(q=>q.key===m.key)),'his '+h.length+' slain: their posts empty, the garrison '+o+' fewer');
   const d0=G.day;G.day+=t.GUARD_TALK.empty+1;near(z);ok(TW.men(z).filter(m=>m.kind==='hall').length===t.TOWN_WATCH.hall.men,'two at his door again '+t.GUARD_TALK.empty+' days after');G.day=d0;delete z.gp}}
 // ---- an estate's guard: off its guards, not the garrison
 {const w=open.find(w=>{calm(w);near(w);return !!guard(w,true)});if(w){const f=guard(w,true),k=f.m.post0.est,E=t.estateOf(w,k),d0=E.guardsDown();GT.attack(f);const ests=G.enc.ref.men.filter(m=>m.est===k).length,gar=G.enc.ref.men.filter(m=>!m.est&&!m.hall).length,g0=w.gar;end(99,'won');
   ok(E.guardsDown()===d0+ests&&w.gar===g0-gar,'the guards of the '+k+' of '+w.name+' slain: '+ests+' of its own posts empty, the garrison '+gar+' fewer');
   // (the estate itself attacked and left: those slain stay dead)
   calm(w);w.gd={};const list=t.estateGuards(w,k),o=t.estatePick(w,k);if(list.length>1){t.startEncounter({kind:'estate',mine:true,ref:{town:w.name,k,burn:false,x:o.x,y:o.y,fac:w.owner,cool:0},list,title:'Guards'});end(1,'withdrawn');
    ok(E.guardsDown()===1&&told(/holds, 1 of its guards dead/),'the '+k+' attacked and left: its one slain stays dead, told')}else info('one guard only at the '+k)}else info('no estate guard out')}
 // ---- a third army in the fight for an outpost: its fall counts
 {const o=W.sites.find(s=>s instanceof t.Outpost&&s.guards>0&&s.realm&&s.realm!==P.fac&&s.realm!=='player');if(o){world();Kit.goTo(o.x+10,o.y+30);const list=o.guardList();t.startEncounter({kind:'outpost',ref:o,list,mine:true,word:'guards',title:'Garrison'});
   if(t.B){const b=t.B;b.sides.activate();for(const u of b.units)if(u.team!==0){u.hp=0;b.sides.kill(u,b.hero)}b.over=true;b.win=true;said=[];t.finishBattle();ok(o.guards===0&&!!o.taking&&told(/raise your banner/),'an outpost won with a third army in it: its garrison beaten, yours to hold, told')}else info('no fight at the outpost')}else info('no outpost held')}
 // ---- those who got away are still out there (the owner, 2026-12-28): an estate's guards run for its holding, a band driven out of an
 // outpost or a camp is a band on the map again (engage.js bandAway)
 const GR=t.GuardRun,theirs=b=>b.units.filter(u=>u.team!==0&&!u.leader&&u.type!=='chief');
 {const F=t.GUARD_TALK.fled,w=open.find(w=>{calm(w);w.gd={};return Object.keys(t.ESTATES).some(k=>t.bldLv(w,k)&&t.estateGuards(w,k).length>=2)}),k=w&&Object.keys(t.ESTATES).find(k=>t.bldLv(w,k)&&t.estateGuards(w,k).length>=2);
  if(w){const E=t.estateOf(w,k),o=t.estatePick(w,k),list=t.estateGuards(w,k),mine=t.GUARDS.base+t.GUARDS.per*t.bldLv(w,k);Kit.goTo(o.x+12,o.y+30);GR.out=[];w.pop=200;P.troops={hum_knight:10};const g0=w.gar;
   t.startEncounter({kind:'estate',mine:true,ref:{town:w.name,k,burn:false,x:o.x,y:o.y,fac:w.owner,cool:0},list,title:'Guards'});const b=t.B,L=theirs(b),q=b.world.world(L[1]);end(1,'won');
   ok(GR.out.length===list.length-1&&GR.out.some(m=>Math.hypot(m.x-q.x,m.y-q.y)<1.5)&&GR.out.every(m=>m.t===w),'the '+k+' of '+w.name+' taken, one of its '+list.length+' guards slain: '+GR.out.length+' run for the holding');
   ok(w.pop===200-1+(mine-1)&&w.gar===g0&&E.guardsDown()===mine,'the one off its people, none of its own at their posts');
   const d0=G.day,r=GR.out[0];G.day+=F;w.refillGuards();ok(w.pop===199&&E.guardsDown()===1,F+' days on those who ran are back, the slain man not');G.day=d0;
   // (caught on the run and slain: his post waits as a slain man's)
   w.gd={};w.pop=200;E.guardsBeaten(mine);ok(E.guardsDown()===mine&&w.pop===200+mine,'all of them away: none dead');E.runnerFell(r.till);ok(w.pop===200+mine-2&&E.guardsDown()===mine&&Math.max(...w.gd[k])>=G.day+t.GUARDS.refill,'one of those slain after all: a man fewer, his post empty '+(Math.max(...w.gd[k])-G.day)+' days');
   GR.out=[r];let n=0;for(;n<6000&&!r.hid;n++)GR.step(.1);ok(r.hid&&said.filter(m=>/got away and raised the alarm/.test(m)).length===1,'in at '+w.name+', and told');GR.out=[];w.gd={}}else info('no estate with two guards')}
 for(const kind of ['outpost','camp']){world();t.bandits.length=0;P.troops={hum_knight:20};
  const s=kind==='outpost'?t.Outposts.all().find(s=>s.realm!=='player'&&s.guards>0):W.sites.find(s=>s instanceof t.BanditCamp&&!s.cleared);if(!s){info('no '+kind);continue}
  if(kind==='outpost'){s.owner='bandits';s.guards=Math.max(5,s.guards)}
  Kit.goTo(s.x+10,s.y+40);const list=kind==='outpost'?s.guardList():s.foes();t.startEncounter({kind,ref:s,list,mine:true,word:'raiders',title:'Raiders',band:'bandits'});if(!t.B?.world){info('no fight on the map at the '+kind);continue}
  t.bandits.length=0;const L=theirs(t.B),n=L.length;end(2,'won');const b=t.bandits.filter(b=>!b.gone);
  ok(n>2&&b.length===1&&b[0].troops.length===n-2&&b[0].kind==='bandits'&&t.walkAt(b[0].x,b[0].y),'a bandits\' '+kind+' taken, two of '+n+' slain: '+(b[0]?.troops.length||0)+' of them a band on the map again');
  if(b[0]){const back=JSON.parse(JSON.stringify(b[0]));ok(t.asParty(back).troops.length===n-2,'kept in the save')}}
 // ---- and those of a band beaten on the road (2026-12-29: engage.js roadAway): a smaller band, no quest's; a camp's raiders run back to its
 // fire and rouse it; a realm's soldiers are no bandits; a road's own band stays too with a third army in the fight
 {let beaten=0;t.worldOn('band:beaten',()=>beaten++);const at=(o,n=5)=>{world();t.bandits.length=0;W.patrols=[];P.troops={hum_knight:20};Kit.goTo(open[0].x+12,open[0].y+200);
   const b=t.asParty({kind:'bandits',list:t.makeEnemies(n,false,'bandits'),x:P.x+30,y:P.y,t:0,a:0,idle:false,cool:0,ld:null,...o});t.bandits.push(b);return b};
  const fight=(b,n,third,more)=>{beaten=0;t.startEncounter({kind:'party',ref:b,list:b.troops.slice(),mine:true,...more});if(!t.B?.world)return null;if(third)for(const u of theirs(t.B).slice(0,n))b.remove(u.type,1);/* (as he falls: attacks.js) */end(n,'won',third);return t.bandits.filter(x=>!x.gone)};
  {const b=at({qid:'q9',haunt:{x:50,y:60},lair:7}),r=fight(b,3);if(r)ok(beaten===1&&r.length===1&&r[0]!==b&&r[0].troops.length===2&&r[0].kind==='bandits'&&r[0].qid==null&&r[0].lair===7&&r[0].haunt.x===50&&r[0].cool>0&&t.walkAt(r[0].x,r[0].y),'a band beaten, three of five slain: broken for its bounty, two of them a band still');else info('no fight on the map with a band')}
  {const r=fight(at(),99);if(r)ok(beaten===1&&!r.length,'all of it slain: none left')}
  {const r=fight(at({wave:{q:'q8',site:-1,i:0},fac:open[0].owner}),2);if(r)ok(!r.length,'a wave of soldiers beaten: no band of bandits after')}
  {const men=s=>t.SiteLife.fighters(s).filter(p=>p.type!=='chief'),h=W.sites.find(s=>s instanceof t.Lair&&!s.cleared&&men(s).length>=3);if(h){const L=men(h).slice(0,3),b=at({kind:h.bandKind,list:L.map(p=>p.type),residentHome:h.i,residentEpoch:t.SiteLife.book(h).owner,residentIds:L.map(p=>p.id),returnAt:1e9});for(const p of L)p.away=true;
    const r=fight(b,1);if(r){t.SiteLife.hour();ok(r.length===1&&r[0].residentHome===h.i&&L.filter(p=>p.hp>0&&p.away).length===2,'raiders of '+h.name+', one of three slain: two on their way back to it');r[0].x=h.x;r[0].y=h.y;t.SiteLife.returnRaid(r[0],1,false);
      ok(!t.bandits.includes(r[0])&&L.filter(p=>p.hp>0&&!p.away).length===2&&t.SiteLife.roused(h),'in: the two at its fire, the camp roused')}}else info('no lair with three men')}
  {const b=at();t.bandits.length=0;const r=fight(b,2,true,{road:t.asEncounter?.({})||{}});if(r)ok(r.length===1&&r[0]===b&&b.troops.length===3,'a road\'s band beaten with a third army in it, two of five slain: three of them on the map')}}
 ok(!ERR.length,'no runtime errors');
 }finally{window.log=log0;TWL.on=on0;t.WORLD_BATTLE.on=wb0;t.SEAMLESS.on=sm0}
});
