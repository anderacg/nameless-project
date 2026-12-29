'use strict';
// The fronts of a wall you defend (battle/siegefronts.js SiegeFronts def; the owner, 2026-12-29: "Go for the same plates when you
// defend a wall"). Your defence of a holding you are inside (world/wallstand.js) has the stormer's fronts: the gate his ram comes
// to, each stretch his ladders go up against, each breach. No camp and no sortie. The plan opens on the field with every group
// its captain's, where the muster put it. The plates read your men, the garrison with you, against his. A group sent to a front:
// its shooters onto the walk's free posts by it, every group where ladders come, its foot inside a gate or a breach; to the
// reserve: in the court; to the captain: his again. A plate tapped with a group chosen sends it. Hold takes a group off its
// front. His own captain is as he was (no front of his groups). None with SIEGE_FRONTS.on false. Begun as the game begins it, with
// no march to the armies' places (SEAMLESS): the plan opens at once, the fight held until Begin the defence.
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,P=t.P,W=t.W,SF=t.SIEGE_FRONTS,B=()=>t.B,keep=[t.TOWN_WALL.on,t.FIELD_SIZES.on,t.TERRAIN.on,t.RING_FIGHT.on,SF.on,t.CASUAL.on];
 const set=([a,c,e,f])=>{t.TOWN_WALL.on=a;t.FIELD_SIZES.on=c;t.TERRAIN.on=e;t.RING_FIGHT.on=f};
 const toast0=window.toast,said=[];window.toast=m=>{said.push(String(m))};
 try{
  set([true,true,true,true]);SF.on=true;t.CASUAL.on=true;Kit.begin('soldier',1);Kit.clear();Kit.world();P.troops={hum_foot:10,hum_levy:6,archer:8};t.Router.holdings();
  const h=t.TOWNS.find(z=>z.owner&&z.owner!=='player'&&z.walled()&&t.wallOf(z)>=2&&t.TownWall.of(z)&&t.TownWall.of(z).plan.gates.some(g=>g.side==='S')&&!t.hostileTo(z.owner)),
   p=t.TownWall.of(h).plan,gs=p.gates.find(g=>g.side==='S'),[gx,gy]=p.px(gs.x+gs.w/2,gs.y+gs.h/2),
   Ls=W.lords.filter(l=>!l.dead&&l.fac!==h.owner&&l.fac!==P.fac),L=Ls[0],L2=Ls.find(l=>l.fac===L.fac&&l!==L)||Ls[1];
  const host=(n,a)=>Array(n).fill('hum_levy').concat(Array(a).fill('archer'));
  const besiege=(l,troops,sd=5)=>Object.assign(l,{inside:null,state:'siege',tgt:h.name,x:gx,y:gy+70,troops,cool:0,fight:null,sd,dead:false});
  const stay=()=>{Kit.world();P.home=h.name;Kit.goTo(h.x,h.y);const k=t.startStay(h);if(P.stay)P.stay.warned=true;return k};
  // (his assault taken up and the armies brought to their places, the fight not yet started)
  const ready=(l,troops)=>{if(!P.stay)stay();besiege(l,troops);t.WallStand.call(l,h);t.stayTick(.01);t.act('wall-defend');if(!B())t.act('fight');for(let i=0;i<4000&&B().muster&&B().muster.active;i++)t.updateBattle(.05);if(B().muster&&B().muster.active)B().muster.finish();return B()};
  const run=(s,dt=.05)=>{for(let i=0;i<s/dt&&!B().over;i++)t.updateBattle(dt)},live=u=>u.hp>0&&!u.left;
  h.gar=Math.max(h.gar,16);info(h.name+' ('+h.kind+', wall '+t.wallOf(h)+', garrison '+h.gar+') of '+h.owner+', stormed by '+L.name);
  // ---- the fronts of your defence
  said.length=0;let b=ready(L,host(30,6)),w=b.works,F=b.fronts,k=w.unit;
  const mine=()=>t.playerGroups().filter(id=>b.groups[id].role!=='hero'&&t.grpUnits(id).length),arc=()=>mine().filter(id=>F.shoots(b.groups[id])),foot=()=>mine().filter(id=>F.foot(b.groups[id]));
  const at=id=>{const f=F.of(b.groups[id]);return f==='reserve'?f:f?f.id:null},d=(a,c)=>Math.hypot(a.x-c.x,a.y-c.y);
  ok(w.atk===1&&F instanceof t.SiegeFronts&&F.def&&b.casual,'your defence of '+h.name+' has its fronts');
  ok(!F.camp&&!F.sortie&&!F.plates().some(f=>f.kind==='camp'),'no camp and no sortie in your defence');
  const gate=F.at('gate'),lads=F.usable().filter(f=>f.kind==='lad');
  ok(gate&&gate.g===w.ramGate()&&lads.length>=1&&lads.reduce((n,f)=>n+f.lad.length,0)===w.lad.filter(l=>!l.ward).length,'the gate his ram comes to, and '+lads.length+' stretch(es) of his ladders: '+F.usable().map(f=>f.n).join(', '));
  ok(F.armies().length===0&&F.yours({x:0,y:0}),'the garrison beside you keeps its own posts: no army to send');
  // ---- the plan, on the field
  ok(t.SiegePlan.on&&b.ready&&b.paused&&said.some(m=>/Plan your defence/.test(m)),'his army in position: the plan opens, the fight held');
  {t.frame();const el=document.getElementById('bFronts'),n=el?el.querySelectorAll('.bfront').length:0,bar=document.getElementById('bFrontsBar');
   ok(el&&!el.hidden&&n===F.plates().length,'a plate over each front ('+n+')');
   if(bar)ok(!bar.hidden&&/Plan the defence/.test(bar.textContent)&&/Begin the defence/.test(bar.textContent)&&/Reserve/.test(bar.textContent)&&/Captain/.test(bar.textContent),'the bar: Plan the defence, Reserve, Captain, Begin the defence');else info('no battle bar in this page: the plan\'s bar not drawn')}
  ok(mine().length>=2&&mine().every(id=>at(id)===null&&t.aiHas(b.groups[id])),'it opens with every group its captain\'s ('+mine().length+')');
  ok(arc().length>0&&arc().every(id=>b.groups[id].onWall)&&foot().length>0&&foot().every(id=>!b.groups[id].onWall),'as the muster put them: shooters on the walk, foot in the court');
  // ---- the plates: your men, the garrison with you, against his
  {const his=b.units.filter(u=>live(u)&&u.team===1),was=his.map(u=>[u.x,u.y]),q=F.place(gate),c0=F.count(gate);
   his.forEach((u,i)=>{const out=(1+(i>>2)*.25)*k,by=((i&3)-1.5)*k*.4;u.x=q.x+q.nx*out-q.ny*by;u.y=q.y+q.ny*out+q.nx*by});const c1=F.count(gate),T1=F.tally();
   ok(c1.they===his.length&&F.threat(gate)===his.length&&lads.every(f=>T1.get(f.id).they===0),'his '+his.length+' men before the gate: counted there, at no other front');
   ok(c1.you>0&&c1.you===c0.you,'your side of the plate: the defenders by that gate, the garrison counted ('+c1.you+')');
   his.forEach((u,i)=>{[u.x,u.y]=was[i]})}
  // ---- a group sent to a front
  const a1=arc()[0],f1=foot()[0],f2=foot()[1]||f1,L1=lads[0],pl=F.place(L1),R=SF.def.posts*k;
  {const g=b.groups[a1];ok(F.send([a1],L1.id)&&at(a1)===L1.id&&!t.aiHas(g)&&g.casual==='hold','your shooters sent to the '+L1.n.toLowerCase()+': on that front, yours to order');
   ok(g.onWall&&g.onWall.length>0&&g.onWall.every(q=>d(q,pl)<R&&!q.ward),'on the walk\'s free posts by it ('+g.onWall.length+' posts within '+SF.def.posts+' half tiles)')}
  {const g=b.groups[f1];ok(F.send([f1],L1.id)&&at(f1)===L1.id,'foot sent where his ladders come');
   const own=b.groups[a1].onWall;ok(g.onWall?g.onWall.every(q=>d(q,pl)<R&&!own.includes(q)):w.within({x:g.ax,y:g.ay}),g.onWall?'up on the walk too, on posts of their own':'no post free there: inside, behind that stretch')}
  {const g=b.groups[f2],hd=w.hold(gate.g);ok(F.send([f2],'gate')&&at(f2)==='gate'&&!g.onWall,'foot sent to the gate: not up on the walk');
   ok(w.within({x:g.ax,y:g.ay})&&d({x:g.ax,y:g.ay},gate.g)>d(hd,gate.g)-1,'inside it, behind the garrison\'s line');
   ok(F.count(gate).you>=t.grpUnits(f2).length,'its men counted on the gate\'s plate')}
  {const g=b.groups[f2];ok(F.send([f2],'reserve')&&at(f2)==='reserve'&&w.yard&&d({x:g.ax,y:g.ay},w.yard)<SF.apart*k*3,'the reserve: in the court, where your foot stood');
   F.free([f2]);ok(at(f2)===null&&t.aiHas(g),'Captain: his again')}
  // (a plate tapped)
  {b.sel='all';t.SiegePlan.close();F.tap(L1.id);ok(t.SiegePlan.on,'a plate tapped with no group chosen: the plan');
   b.sel=f2;said.length=0;F.tap('gate');ok(at(f2)==='gate'&&said.some(m=>/: to the /.test(m)),'a group chosen, a plate tapped: sent ('+said[0]+')');b.sel='all'}
  {t.frame();const el=document.getElementById('bFronts'),tok=el?el.querySelectorAll('.tok').length:0;ok(tok>=3,'the groups sent named on their plates ('+tok+')')}
  // ---- the fight: they keep their fronts, his captain as he was
  t.beginFight();ok(!t.SiegePlan.on&&!b.ready,'Begin the defence: the plan shut, the fight on');run(8);
  ok(at(a1)===L1.id&&at(f2)==='gate','eight seconds fought: each still on its front');
  {const m=t.grpUnits(a1).filter(live);ok(m.some(u=>w.high(u.x,u.y)),'the shooters up on the walk at their front')}
  ok(Object.values(b.groups).filter(g=>g.team===1).every(g=>g.front==null),'none of his groups given a front: his captain as he was');
  {const r=F.reserveAt();t.frame();const el=document.getElementById('bFronts');ok(!r||el&&/garrison’s reserve/.test(el.textContent),r?'the garrison\'s reserve named on the plate it stands behind ('+r.n+')':'the garrison has no reserve left to name');
   ok(el&&!el.querySelector('.tok'),'the plates stay over the fight, without the names')}
  {t.Casual.give('hold',[f2]);ok(b.groups[f2].front===undefined&&at(f2)===null,'Hold: off its front, yours')}
  // ---- a breach: a front of its own, your foot inside it
  {const s=w.secs.filter(q=>!q.down&&!q.ward&&!q.tower).sort((a,c)=>d(a,pl)-d(c,pl))[0];
   if(s){w.collapse(s);run(1);const br=F.usable().find(f=>f.kind==='breach');ok(br&&br.secs.includes(s),'a stretch brought down by his engines: a breach, a front of its own ('+(br&&br.n)+')');
    const g=b.groups[f2];ok(F.send([f2],br.id)&&at(f2)===br.id&&!g.onWall&&w.within({x:g.ax,y:g.ay}),'your foot sent to it: inside the breach');
    ok(at(a1)===L1.id||!F.at(L1.id),'a group keeps its front while that front stands')}
   else info('no plain stretch to bring down at '+h.name)}
  b.win=true;b.over=true;t.finishBattle();Kit.done({cont:true,world:true});
  // ---- off
  {SF.on=false;said.length=0;const c=ready(L2,host(12,2));ok(c&&c.works&&c.works.atk===1&&c.fronts===null&&!t.SiegePlan.on&&!said.some(m=>/Plan your defence/.test(m)),'SIEGE_FRONTS.on false: his assault as before, no fronts, no plan');
   t.frame();const el=document.getElementById('bFronts');ok(!el||el.hidden,'and no plates');c.win=true;c.over=true;t.finishBattle();SF.on=true}
  // ---- as the game begins it (SEAMLESS: no march to their places): the plan at the fight's start, the fight held
  {const sm=t.SEAMLESS.on;t.SEAMLESS.on=true;try{said.length=0;const c=ready(L,host(24,4)),t0=c.t;
    ok(c&&c.fronts&&c.fronts.def&&!c.muster&&c.ready&&c.paused&&t.SiegePlan.on&&said.some(m=>/Plan your defence/.test(m)),'begun where the armies stand: the plan opens at once, the fight held');
    for(let i=0;i<20;i++)t.frame();ok(c.t===t0&&c.ready,'held while you plan');
    t.beginFight();run(2);ok(!c.ready&&!c.paused&&!t.SiegePlan.on&&c.t>t0,'Begin the defence: the fight runs');c.win=true;c.over=true;t.finishBattle()}finally{t.SEAMLESS.on=sm}}
 }finally{window.toast=toast0;t.SiegePlan.close();set(keep);SF.on=keep[4];t.CASUAL.on=keep[5];t.WALL_STAND.on=true;G.wallStand=null}
});
