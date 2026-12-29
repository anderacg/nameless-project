'use strict';
// An assault's fronts (battle/siegefronts.js SiegeFronts, SiegePlan; doc/COMMANDER_DESIGN.md step 2, part 4: the three-front siege,
// first version): the fronts come from the ring as it stands (its main gate with the ram, each stretch of ladders, the second flank
// away from the first); the plan it opens with; the plan made on the field as the armies stand ready (the owner, 2026-12-29: "Make
// the plan screen use 3d screen"), shut by the fight's start; a group sent to a front, to the reserve, back to its captain; the
// captain keeping a group to its own front's ladders; a man counted at one front; the garrison's reserve gone to the front most
// pressed, a feint drawing it off; Attack, Hold and Fall back taking a group off its front; an army of yours at another gate, its
// own ladder and front; none with SIEGE_FRONTS.on false.
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,P=t.P,X=t.RING_FIGHT,SF=t.SIEGE_FRONTS,keep=[t.TOWN_WALL.on,t.FIELD_SIZES.on,t.TERRAIN.on,X.on,SF.on,t.CASUAL.on],B=()=>t.B;
 const set=([a,c,e,f])=>{t.TOWN_WALL.on=a;t.FIELD_SIZES.on=c;t.TERRAIN.on=e;X.on=f};
 const toast0=window.toast,said=[];window.toast=m=>{said.push(String(m))};const at0=t.ArmySiege.at;
 try{
  set([true,true,true,true]);SF.on=true;t.CASUAL.on=true;Kit.begin('soldier',1);Kit.clear();Kit.world();t.Router.holdings();
  const troops=()=>{P.troops={hum_foot:22,hum_levy:12,archer:10,hum_knight:5}};troops();
  const hs=t.TOWNS.filter(z=>z.owner&&z.owner!=='player'&&z.walled()&&t.wallOf(z)>=2&&t.TownWall.of(z)&&t.TownWall.of(z).plan.gates.some(g=>g.side==='S')).sort((a,c)=>!!t.TownWall.of(a).plan.plan-!!t.TownWall.of(c).plan.plan);
  const h=hs[0],p=t.TownWall.of(h).plan,gs=p.gates.find(g=>g.side==='S'),[gx,gy]=p.px(gs.x+gs.w/2,gs.y+gs.h/2);
  t.Timed.of(P,'hostile').extend(h.owner,60);
  // (the assault begun and its armies brought to their places, the fight not yet started)
  const ready=()=>{troops();Kit.world();Kit.goTo(gx,gy+150);P.siege={town:h.name,days:9};G.bes=h;G.mode='besiege';t.startAssault(h,'siege');for(let i=0;i<4000&&B().muster&&B().muster.active;i++)t.updateBattle(.05);if(B().muster&&B().muster.active)B().muster.finish();return B()};
  const done=()=>{t.SiegePlan.close();t.B=null;t.fieldDone();P.siege=null;Kit.world()};
  const run=(s,dt=.05)=>{for(let i=0;i<s/dt&&!B().over;i++)t.updateBattle(dt)};
  // ---- the fronts, from the ring
  let b=ready(),w=b.works,F=b.fronts,k=w.unit;
  const mine=()=>t.playerGroups().filter(id=>b.groups[id].role!=='hero'&&t.grpUnits(id).length),foot=()=>mine().filter(id=>F.foot(b.groups[id])),other=()=>mine().filter(id=>!F.foot(b.groups[id]));
  const at=id=>{const f=F.of(b.groups[id]);return f==='reserve'?f:f?f.id:null};
  ok(F instanceof t.SiegeFronts&&b.casual,'an assault on '+h.name+' has its fronts');
  const gate=F.at('gate'),lads=F.usable().filter(f=>f.kind==='lad');
  ok(gate&&gate.g===w.ramGate()&&lads.length>=1&&lads.every(f=>F.ladders(f).length),'the main gate with the ram, and '+lads.length+' stretch(es) of ladders: '+F.usable().map(f=>f.n).join(', '));
  ok(lads.reduce((n,f)=>n+f.lad.length,0)===w.lad.length&&new Set(F.usable().map(f=>f.id)).size===F.usable().length,'every ladder in one stretch, each front its own id');
  {const d=(a,c)=>Math.abs(a.hx-c.hx)+Math.abs(a.hy-c.hy),far=lads.length<2||lads.every((f,i)=>lads.every((g,j)=>i>=j||d(f.lad[0],g.lad[0])>=SF.flank));
   ok(far,'two stretches stand '+SF.flank+' half tiles apart or more');if(lads.length<2)info('one stretch of ladders only at '+h.name+' (no dry second flank)')}
  {const q=F.place(gate),r=w.ramPoint();ok(Math.hypot(q.x-gate.g.x,q.y-gate.g.y)<1&&F.open(gate)===!!(w.ram||gate.g.open),'the gate\'s front at the gate; open to you with a ram or a broken leaf');void r}
  // ---- the plan it opens with, on the field
  ok(b.ready&&t.SiegePlan.on&&said.some(m=>/Plan the assault/.test(m)),'the armies in position: the plan is open, on the field: '+said[said.length-1]);
  ok(document.getElementById('panel').dataset.win!=='fronts'&&!G.modal,'no window over the field');
  ok(foot().length>=2&&foot().every(id=>at(id)&&at(id)!=='reserve')&&other().every(id=>at(id)===null),'your foot each on a front, your shooters and riders their captain\'s: '+mine().map(id=>b.groups[id].name+' '+at(id)).join(', '));
  ok(!w.ram||foot().some(id=>at(id)==='gate'),'a ram brought: foot at the gate');ok(foot().some(id=>at(id)!=='gate'),'and foot at the ladders');
  {t.frame();const el=document.getElementById('bFronts'),n=el?el.querySelectorAll('.bfront').length:0,tok=el?el.querySelectorAll('.tok').length:0;
   ok(el&&!el.hidden&&n===F.usable().length&&tok===foot().length,'a plate over each front, the groups sent to it named on it ('+n+' plates, '+tok+' names)')}
  // ---- a group sent
  const f1=foot()[0],f2=foot()[1],sh=other()[0],L1=lads[0],L2=lads[lads.length-1];
  ok(F.send([f1],L2.id)&&at(f1)===L2.id&&t.aiHas(b.groups[f1]),'foot sent to '+L2.n+': there, under its captain');
  if(sh){ok(F.send([sh],'gate')&&at(sh)==='gate'&&!t.aiHas(b.groups[sh])&&b.groups[sh].order==='hold','shooters sent to the gate: yours, holding');
   const g=b.groups[sh],q=F.place(gate),out=(g.ax-q.x)*q.nx+(g.ay-q.y)*q.ny;ok(Math.abs(out-SF.back*k)<1,'back from it, '+SF.back+' half tiles out ('+(out/k).toFixed(1)+')');
   g.standAt(g.ax+40*k,g.ay);ok(at(sh)===null,'ordered elsewhere by you: off the front');F.send([sh],'gate')}
  ok(F.send([f2],'reserve')&&at(f2)==='reserve'&&!t.aiHas(b.groups[f2])&&b.groups[f2].order==='hold','a group in reserve: yours, holding where it stands');
  F.free([f2]);ok(at(f2)===null&&t.aiHas(b.groups[f2]),'Captain: off its front, the captain\'s again');
  ok(!F.send([f1],'nowhere')&&at(f1)===L2.id,'no such front: refused');
  // ---- the taps
  {b.sel='all';t.SiegePlan.close();F.tap(L1.id);ok(t.SiegePlan.on,'a plate tapped with no group chosen: the plan');
   b.sel=f2;said.length=0;F.tap(L1.id);ok(at(f2)===L1.id&&said.some(m=>/: to the /.test(m)),'a group chosen, a plate tapped: sent ('+said[0]+')');
   t.SiegePlan.pick(f1);ok(t.selGroups().includes(f1)&&F.chosen().includes(f1),'a group\'s name on a plate tapped: that group chosen');
   ok(!t.SiegePlan.esc()&&t.SiegePlan.on,'before the fight Esc leaves the plan be')}
  // ---- the fight: the plan shut, each group to its own front
  F.send([f1],L2.id);F.send([f2],L1.id);t.beginFight();ok(!t.SiegePlan.on&&!b.ready&&!b.paused,'the fight begun: the plan shut');
  {t.frame();const el=document.getElementById('bFronts');ok(el&&!el.hidden&&!el.querySelector('.tok'),'the plates stay over the fight, without the names')}
  run(6);
  {const feet=f=>F.ladders(f).map(l=>w.ladFoot(l,t.SIEGE_AI.foot*w.k)),own=(id,f)=>{const g=b.groups[id];return !!g.ladAt&&feet(f).some(q=>q.x===g.ladAt.x&&q.y===g.ladAt.y)};
   ok(own(f1,L2)&&own(f2,L1),'the captain keeps each to its own front\'s ladders ('+b.groups[f1].name+' at '+L2.n+', '+b.groups[f2].name+' at '+L1.n+')')}
  {const T2=F.tally(),you=[...T2.values()].reduce((n,c)=>n+c.you,0),all=b.units.filter(u=>u.team===w.atk&&u.hp>0&&!u.left).length;
   ok(you<=all&&T2.get(L2.id).you>=t.grpUnits(f1).length,'a man counted at one front at most ('+you+' at fronts of '+all+'), a group at the front it was sent to')}
  // ---- in the fight: the plan holds it; Esc and Resume give it back
  {t.SiegePlan.open();ok(t.SiegePlan.on&&b.paused,'the plan opened in the fight holds it');ok(t.SiegePlan.esc()&&!t.SiegePlan.on&&!b.paused,'Esc: shut, the fight goes on')}
  // ---- Attack, Hold, Fall back: off the front
  {F.send([f1],L2.id);t.Casual.give('hold',[f1]);ok(b.groups[f1].front===undefined&&at(f1)===null,'Hold: off its front, yours');F.send([f1],L2.id)}
  // ---- the garrison's reserve: to the front most pressed, a feint draws it
  {const gar=w.gar,res=()=>gar.sq.filter(q=>q.kind==='reserve'&&gar.live(q).length),press=f=>{const q=F.place(f),us=b.units.filter(u=>u.team===w.atk&&u.hp>0&&!u.left&&u.grp!=='hero');us.forEach((u,i)=>{const out=(1+(i>>2)*.25)*k,by=((i&3)-1.5)*k*.4;u.x=q.x+q.nx*out-q.ny*by;u.y=q.y+q.ny*out+q.nx*by});return us.length},shift=()=>{gar.rt=0;gar.shift()};
   if(!res().length)info('no reserve in this garrison');
   else{b.paused=true;const n=press(L2);shift();const a1=gar.rAt,to1=res().map(q=>q.home);ok(a1===L2.id&&F.tally().get(L2.id).near>=SF.reserve.least,n+' men pressed at '+L2.n+': the reserve goes there');
    for(const q of res())for(const u of gar.live(q)){u.x=q.g.ax;u.y=q.g.ay}// (the reserve come where it was sent: not at grips through the gate)
    press(gate);shift();ok(gar.rAt==='gate','the weight moved to the gate: the reserve is drawn off to it');void to1;
    gar.rt=5;gar.rAt=L2.id;gar.shift();ok(gar.rAt===L2.id,'it looks every '+SF.reserve.every+' s, not sooner');b.paused=false}}
  // ---- the wall broken: the fronts end (run in the last assault here: the gate stays down after it)
  const brk=()=>{said.length=0;const G=F.at('gate'),L=F.usable().find(f=>f.kind==='lad'),ids=mine();if(L)F.send(ids.slice(0,2),L.id);w.breach(G.g);F.t=0;F.step(1);
   ok(w.broken()&&!F.usable().length&&mine().every(id=>at(id)===null||at(id)==='reserve')&&mine().filter(id=>b.groups[id].front!=='reserve').every(id=>t.aiHas(b.groups[id])),'the gate broken: no fronts left, every group its captain\'s ('+(said[said.length-1]||'no word')+')');
   t.SiegePlan.open();ok(!t.SiegePlan.on,'and no plan to make');t.frame();const el=document.getElementById('bFronts');ok(!el||!el.querySelector('.bfront'),'no plates')};
  // ---- an army of yours at another gate: its own ladder, its own front
  {const side=p.gates.find(g=>g.side!=='S'&&!g.ward)||null,c=side&&t.TownWall.camp(h,{x:p.px(side.x+side.w/2,side.y+side.h/2)[0],y:p.px(side.x+side.w/2,side.y+side.h/2)[1]});
   if(!c){info('no second gate at '+h.name+': no army tried');brk();done()}
   else{done();P.comps.brann={ap:5,role:''};const cm=t.compInit('brann');cm.ap=5;cm.lv=20;P.troops={hum_foot:30,hum_knight:20};cm.party=null;t.cpGive('brann','hum_foot',1);const a=cm.party;a.troops=Array(14).fill('hum_foot');a.x=c.x;a.y=c.y;a.order='besiege';
    t.ArmySiege.at=z=>z===h?[a]:[];b=ready();w=b.works;F=b.fronts;k=w.unit;
    const arm=F.armies(),own=w.lad.filter(l=>l.army);ok(arm.length===1&&arm[0].groups.length,'the army beside you is in the fight ('+(arm[0]&&arm[0].n)+')');
    ok(own.length===1,'a ladder of its own, on its side ('+w.lad.length+' ladders, '+w.sideAt(own[0]?own[0].x:0,own[0]?own[0].y:0)+')');
    t.beginFight();const ag=arm[0].groups.map(id=>b.groups[id]).filter(g=>F.foot(g));for(let i=0;i<40&&ag[0]&&!ag[0].front;i++)run(.5);const fr=ag[0]&&F.of(ag[0]),ax=ag[0]&&ag[0].centre();
    ok(fr&&fr!=='reserve'&&F.usable().every(f=>{const q=F.place(f),r=F.place(fr);return Math.hypot(q.x-ax.x,q.y-ax.y)>=Math.hypot(r.x-ax.x,r.y-ax.y)-1}),'its foot take the front nearest them: '+(fr&&fr.n));
    if(own[0]&&fr&&fr.kind==='lad')ok(fr.lad.includes(own[0]),'the one its ladder stands at');
    {const sh2=mine().filter(id=>!F.foot(b.groups[id])&&t.aiHas(b.groups[id]));run(2);ok(sh2.every(id=>F.yours({x:b.groups[id].ax,y:b.groups[id].ay})),sh2.length+' group(s) of your shooters with the captain: none sent round to the army\'s side of the town');}
    const g0=arm[0].groups[0];F.send(arm[0].groups,'gate');ok(F.of(b.groups[g0])===F.at('gate')&&!b.groups[g0].player,'sent to the gate by you: there, still under its own captain');
    brk();done();cm.party=null;delete P.comps.brann}}
  // ---- none with fronts off: the assault as it was
  {t.ArmySiege.at=at0;SF.on=false;b=ready();ok(b.fronts===null&&!t.SiegePlan.on&&b.works.lad.every(l=>!l.flank&&!l.army),'SIEGE_FRONTS.on false: no fronts, no plan, the ladders as before');
   t.frame();const el=document.getElementById('bFronts');ok(!el||el.hidden,'and no plates');done();SF.on=true}
 }finally{window.toast=toast0;t.ArmySiege.at=at0;set(keep);SF.on=keep[4];t.CASUAL.on=keep[5];t.SiegePlan.close()}
});
