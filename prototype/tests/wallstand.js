'use strict';
// Defend from the walls (world/wallstand.js WallStand, WALL_STAND; the owner, 2026-12-17: "Defend from the walls. An assault on a
// holding you are inside is fought at its walls"): you stay in a walled holding and a lord's siege of it comes to its assault. Not
// the dice at once but a window: defend the walls, or leave it to the garrison. The defence is the one siege battle with the sides
// turned (battle/ringworks.js RingWorks atk 1): the garrison at its posts beside you, your shooters on the wall-walk and your
// foot in the court, his men outside with a ram and ladders they must raise, no way out. His ram is slower and counts a crew,
// his men hold the banner longer to take it, his captain attacks and keeps each group at its ladder (battle/commander.js siege),
// and an assault gone still draws off. Won: the siege is broken and you are back in your lodgings. Lost: the holding falls.
// Not yours: no stay, no ring on the map, your employer's lord, WALL_STAND.on false (the dice as ever).
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,P=t.P,W=t.W,X=t.WALL_STAND,B=()=>t.B,keep=[t.TOWN_WALL.on,t.FIELD_SIZES.on,t.TERRAIN.on,t.RING_FIGHT.on];
 const set=([a,c,e,f])=>{t.TOWN_WALL.on=a;t.FIELD_SIZES.on=c;t.TERRAIN.on=e;t.RING_FIGHT.on=f};
 try{
  set([true,true,true,true]);Kit.begin('soldier',1);Kit.clear();Kit.world();{const r=t.partyRoster(P);r.add('hum_foot',8);r.add('archer',6)}t.Router.holdings();
  const h=t.TOWNS.find(z=>z.owner&&z.owner!=='player'&&z.walled()&&t.wallOf(z)>=2&&t.TownWall.of(z)&&t.TownWall.of(z).plan.gates.some(g=>g.side==='S')&&!t.hostileTo(z.owner)),
   p=t.TownWall.of(h).plan,gs=p.gates.find(g=>g.side==='S'),[gx,gy]=p.px(gs.x+gs.w/2,gs.y+gs.h/2),
   Ls=W.lords.filter(l=>!l.dead&&l.fac!==h.owner&&l.fac!==P.fac),L=Ls[0],L2=Ls.find(l=>l.fac===L.fac&&l!==L)||Ls[1],v=t.TOWNS.find(z=>!z.walled());
  const host=(n,a)=>Array(n).fill('hum_levy').concat(Array(a).fill('archer'));
  const besiege=(l,troops,sd=5)=>Object.assign(l,{inside:null,state:'siege',tgt:h.name,x:gx,y:gy+70,troops,cool:0,fight:null,sd,dead:false});
  const stay=()=>{Kit.world();P.home=h.name;Kit.goTo(h.x,h.y);const k=t.startStay(h);if(P.stay)P.stay.warned=true;return k};
  info(h.name+' ('+h.kind+', wall '+t.wallOf(h)+', garrison '+h.gar+') of '+h.owner+', stormed by '+L.name+' of '+L.fac);
  // ---- whose assault it is
  h.gar=Math.max(h.gar,8);
  ok(!t.WallStand.yours(L,h)&&!t.WallStand.call(L,h)&&!G.wallStand,'you not inside: the dice as ever');
  ok(stay()&&P.stay.town===h.name,'you take lodgings in '+h.name);besiege(L,host(14,6));
  ok(t.WallStand.yours(L,h),'you inside its walls: his assault is yours to fight');
  {const f=P.fac;P.fac=L.fac;ok(!t.WallStand.yours(L,h),'not against a lord of the realm you serve');P.fac=f}
  if(v){const s=P.stay;P.stay={town:v.name};ok(!t.WallStand.yours(L,v),'not at a holding with no ring on the map ('+v.name+')');P.stay=s}
  {X.on=false;ok(!t.WallStand.yours(L,h)&&!t.WallStand.call(L,h),'WALL_STAND.on false: the dice');X.on=true}
  {L.sd=1;const a=t.WallStand.arms(L);L.sd=t.RAM_DAYS;const c=t.WallStand.arms(L);L.sd=5;
   ok(!a.ram&&c.ram&&a.engines===0&&c.engines===1&&t.enginesBy(5)===0&&t.enginesBy(6)===1,'he brings what his siege’s days built: no ram before day '+t.RAM_DAYS+', his first trebuchet on day '+t.SIEGE_ENGINE.lord.days+' (yours on day '+t.SIEGE_ENGINE.days+')')}
  // ---- the window, and leaving it to the garrison
  {const g0=h.gar;h.gar=40;besiege(L,host(2,0));
   ok(t.WallStand.call(L,h)&&G.wallStand&&G.wallStand.l===L&&G.wallStand.t===h&&L.state==='siege','the day of his assault: held for you, no dice thrown');
   ok(t.stayTick(.01)&&G.mode==='dialog'&&/storms /.test(Kit.text())&&/You are inside/.test(Kit.text())&&/data-act="wall-defend"/.test(Kit.panel())&&/data-act="wall-leave"/.test(Kit.panel()),'your stay’s next moment opens the window: Defend the walls, and Leave it to the garrison on the bottom bar');
   ok(!/\?\?\?/.test(Kit.text()),'the lord named, not ???');
   t.act('wall-leave');ok(G.mode==='world'&&!G.wallStand&&L.state!=='siege'&&!!P.stay&&h.owner!==L.fac,'Leave it to the garrison: the dice (2 men against 40: beaten off), you still inside');h.gar=g0}
  {besiege(L,host(2,0));t.WallStand.call(L,h);L.state='rest';ok(!t.WallStand.tick()&&!G.wallStand,'he gone before your stay’s next moment: no window');}
  // ---- the defence: the ring fight with the sides turned
  const defend=(l,troops)=>{if(!P.stay)stay();besiege(l,troops);t.WallStand.call(l,h);t.stayTick(.01);t.act('wall-defend');if(!B())t.act('fight');Kit.engage();return B()};
  const live=u=>u.hp>0&&!u.left;
  {const own=h.owner,b=defend(L,host(30,6)),w=b&&b.works;
   ok(!!b&&!!w&&w.atk===1&&!w.mine&&w.t===h,'Defend the walls: a fight at the ring of '+h.name+' with the sides turned');
   ok(t.hostileTo(L.fac),'his realm turns hostile to you');
   const mine=b.units.filter(u=>live(u)&&b.groups[u.grp].player),gar=b.units.filter(u=>live(u)&&b.groups[u.grp].ally),his=b.units.filter(u=>live(u)&&u.team===1);
   ok(gar.length>0&&gar.every(u=>b.groups[u.grp].post),'the garrison beside you, at its posts ('+gar.length+' men)');
   {const sh=mine.filter(u=>u.s.range&&!u.hero),ft=mine.filter(u=>!u.s.range);
    ok(sh.length>0&&sh.every(u=>w.high(u.x,u.y))&&ft.length>0&&ft.every(u=>w.within(u)),'your '+sh.length+' shooters on the wall-walk, your '+ft.length+' on foot in the court')}
   ok(his.length>0&&his.every(u=>!w.within(u)&&!w.high(u.x,u.y)),'his '+his.length+' men outside the walls');
   ok(w.ram&&w.lad.length>1&&w.lad.every(l=>!l.up&&!w.way.has(l.e)),'he brings a ram (day 5 of his siege) and '+w.lad.length+' ladders, carried up: none stands yet');
   ok(!t.insideHolds(1)&&!w.aimAt(w.flag.x,w.flag.y),'his men wait in no chamber; no engines of yours to aim');
   // (the rules with the sides turned)
   {const g=w.gates.find(q=>!q.open);ok(w.ramMen(30)===X.crew&&w.ramMen(3)===3&&w.ramMul(g)<=X.ram+1e-9&&w.ramMul(g)>0,'his ram: a crew of '+X.crew+' counted at most, its pace '+X.ram+' of yours')}
   ok(w.flagHold()===t.SIEGE_FIGHT.flag.hold*X.banner,'his men hold the banner '+w.flagHold()+' s to take it ('+X.banner+' times yours)');
   {const C1=t.Commander.of(1),C0=t.Commander.of(0),S={mine:[1],foes:[1]};
    ok(C1.typePost(S)==='attack'&&C0.typePost(S)==='defend'&&C0.typeHolds(S)&&!C1.typeHolds(S),'his captain attacks; yours under the AI defends, never sent out over the wall by a lull')}
   // (his captain: each group keeps its ladder; one with a man up goes on in)
   {const C=t.Commander.of(1),N=C.groups(),ram=w.ram;w.ram=false;C.siege(N);const feet=w.lad.map(l=>w.ladFoot(l,t.SIEGE_AI.foot*w.k)),at=f=>feet.findIndex(q=>q.x===f.x&&q.y===f.y),
     gs2=(N.inf||[]).map(id=>b.groups[id]).filter(g=>g.ladAt);
    ok(gs2.length>0&&gs2.every(g=>at(g.ladAt)>=0),'with no ram, his '+gs2.length+' groups of foot each to a ladder’s foot');
    const g=gs2[0],o=feet[(at(g.ladAt)+1)%feet.length];g.ladAt={x:o.x,y:o.y};C.siege(N);ok(g.ladAt.x===o.x&&g.ladAt.y===o.y,'a group keeps the ladder it has, whatever its turn among the groups');
    g.ladAt={x:-1,y:-1};C.siege(N);ok(at(g.ladAt)>=0,'one whose ladder is gone is given another');
    const u=t.grpUnits(g.id).find(live),sh=mine.find(q=>q.s.range&&!q.hero),was=[u.x,u.y];g.tgt=null;g.hold();u.x=sh.x;u.y=sh.y;C.siege(N);
    ok(w.high(u.x,u.y)&&g.order==='charge','a group with a man up on the walk goes on in after him, not back to the ladder’s foot');[u.x,u.y]=was;w.ram=ram}
   // (a fight with no way out must end: an assault gone still draws off)
   {const t0=b.t,h0=b.lastHit,g=w.gates.find(q=>!q.open),r0=g.ramT;b.t=1000;b.lastHit=1000-X.lull-1;g.ramT=undefined;const still=w.stalled(),off=t.Commander.of(1).drawsOff();
    b.lastHit=999;const blow=w.stalled();b.lastHit=1000-X.lull-1;g.ramT=999;const atRam=w.stalled();g.ramT=undefined;
    const u=his[0],was=[u.x,u.y],m=mine.find(q=>!q.s.range);u.x=m.x+4;u.y=m.y;const over=w.stalled();[u.x,u.y]=was;b.t=t0;b.lastHit=h0;g.ramT=r0;
    ok(still&&off&&!blow&&!atRam&&!over,'no blow in '+X.lull+' s, no ram at a gate, none of his over the wall: he draws off; not while any of these goes on')}
   // (won)
   b.win=true;b.over=true;t.finishBattle();
   ok(/break the siege of /.test(Kit.text())&&!!P.stay&&P.stay.town===h.name&&P.x===h.x&&P.y===h.y&&h.owner===own&&L.state!=='siege','won: the siege of '+h.name+' is broken, you back in your lodgings, it still '+own+'’s');
   Kit.done({cont:true,world:true})}
  // ---- lost: the banner taken breaks the garrison, not your men; beaten, the holding falls and your stay is over
  // (the walls' own end, its keep not held: KEEP_STAND off; the stand in the keep is tests/keepstand.js)
  {t.KEEP_STAND.on=false;const own=h.owner,b=defend(L2,host(30,6)),w=b&&b.works;
   ok(!!b&&!!w&&w.atk===1,'a second assault, by '+L2.name);
   const mine=b.units.filter(u=>live(u)&&b.groups[u.grp].player),gar=b.units.filter(u=>live(u)&&b.groups[u.grp].ally);
   w.takeFlag();ok(w.flag.taken&&gar.length>0&&gar.every(u=>u.rout)&&mine.every(u=>!u.rout),'the banner of '+h.name+' taken: its garrison breaks, your own men fight on');
   b.win=false;b.over=true;t.finishBattle();
   ok(h.owner===L2.fac&&h.owner!==own&&!P.stay&&L2.state!=='siege','lost: '+h.name+' falls to the '+L2.fac+', your stay over');
   ok(/Defeat/.test(Kit.text()),'and what becomes of you is any defeat’s');
   info(Kit.text().slice(0,160))}
 }finally{set(keep);t.WALL_STAND.on=true;t.KEEP_STAND.on=true;G.wallStand=null}
});
