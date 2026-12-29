'use strict';
// An assault's fronts (battle/siegefronts.js SiegeFronts, SiegePlan, Sortie; doc/COMMANDER_DESIGN.md step 2, part 4: the three-front
// siege): the fronts come from the ring as it stands (its main gate with the ram, each stretch of ladders, the second flank away
// from the first); the plan it opens with; the plan made on the field as the armies stand ready (the owner, 2026-12-29: "Make the
// plan screen use 3d screen"), shut by the fight's start; a group sent to a front, to the reserve (by your camp), back to its
// captain; the captain keeping a group to its own front's ladders; a man counted at one front; the garrison's reserve gone to the
// front most pressed, a feint drawing it off; Attack, Hold and Fall back taking a group off its front; the garrison's sortie (the
// owner, 2026-12-29: "Go"): told off behind a side gate, stood down with your men before it, out when your camp is thin, the
// camp held or burnt, then the ram and a ladder, home again; an army of yours at another gate, its own ladder and front; a gate
// broken and a stretch brought down: the fronts go on, the breach a front of its own, the captain's answer; none with
// SIEGE_FRONTS.on false.
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,P=t.P,X=t.RING_FIGHT,SF=t.SIEGE_FRONTS,keep=[t.TOWN_WALL.on,t.FIELD_SIZES.on,t.TERRAIN.on,X.on,SF.on,t.CASUAL.on],B=()=>t.B;
 const set=([a,c,e,f])=>{t.TOWN_WALL.on=a;t.FIELD_SIZES.on=c;t.TERRAIN.on=e;X.on=f};
 const toast0=window.toast,sortie0=SF.sortie.on,said=[];window.toast=m=>{said.push(String(m))};const at0=t.ArmySiege.at;
 try{
  set([true,true,true,true]);SF.on=true;t.CASUAL.on=true;Kit.begin('soldier',1);Kit.clear();Kit.world();t.Router.holdings();
  const troops=()=>{P.troops={hum_foot:22,hum_levy:12,archer:10,hum_knight:5}};troops();
  const hs=t.TOWNS.filter(z=>z.owner&&z.owner!=='player'&&z.walled()&&t.wallOf(z)>=2&&t.TownWall.of(z)&&t.TownWall.of(z).plan.gates.some(g=>g.side==='S')).sort((a,c)=>!!t.TownWall.of(a).plan.plan-!!t.TownWall.of(c).plan.plan);
  const h=hs[0],p=t.TownWall.of(h).plan,spot=z=>{const q=t.TownWall.of(z).plan,gs=q.gates.find(g=>g.side==='S');return q.px(gs.x+gs.w/2,gs.y+gs.h/2)};
  // (h2, for the sortie: a holding with a second gate in its curtain)
  const h2=hs.find(z=>t.TownWall.of(z).plan.gates.filter(g=>!g.ward).length>1)||h;
  for(const z of [h,h2])t.Timed.of(P,'hostile').extend(z.owner,60);
  // (the assault begun and its armies brought to their places, the fight not yet started)
  const ready=(z=h)=>{const [gx,gy]=spot(z);troops();Kit.world();Kit.goTo(gx,gy+150);P.siege={town:z.name,days:9};G.bes=z;G.mode='besiege';t.startAssault(z,'siege');for(let i=0;i<4000&&B().muster&&B().muster.active;i++)t.updateBattle(.05);if(B().muster&&B().muster.active)B().muster.finish();return B()};
  const done=()=>{t.SiegePlan.close();t.B=null;t.fieldDone();P.siege=null;Kit.world()};
  const run=(s,dt=.05)=>{for(let i=0;i<s/dt&&!B().over;i++)t.updateBattle(dt)};
  // ---- the fronts, from the ring
  let b=ready(),w=b.works,F=b.fronts,k=w.unit;
  const mine=()=>t.playerGroups().filter(id=>b.groups[id].role!=='hero'&&t.grpUnits(id).length),foot=()=>mine().filter(id=>F.foot(b.groups[id])),other=()=>mine().filter(id=>!F.foot(b.groups[id]));
  const at=id=>{const f=F.of(b.groups[id]);return f==='reserve'?f:f?f.id:null};
  // (your men, your hero aside, stood before place q, out from it; before front f)
  const mass=q=>{const us=b.units.filter(u=>u.team===w.atk&&u.hp>0&&!u.left&&u.grp!=='hero');us.forEach((u,i)=>{const out=(1+(i>>2)*.25)*k,by=((i&3)-1.5)*k*.4;u.x=q.x+q.nx*out-q.ny*by;u.y=q.y+q.ny*out+q.nx*by});return us.length},press=f=>mass(F.place(f));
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
  ok(F.send([f2],'reserve')&&at(f2)==='reserve'&&!t.aiHas(b.groups[f2])&&b.groups[f2].order==='hold','a group in reserve: yours, holding');
  {const c=F.camp,g=b.groups[f2],off=Math.hypot(g.ax-c.x,g.ay-c.y)/k;ok((c.x-w.you.x)*c.ux+(c.y-w.you.y)*c.uy<0&&off<=SF.camp.front+SF.apart+.1,'your camp behind where you formed up; the reserve stands by it ('+off.toFixed(1)+' half tiles off)')}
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
  {const gar=w.gar,res=()=>gar.sq.filter(q=>q.kind==='reserve'&&gar.live(q).length),shift=()=>{gar.rt=0;gar.shift()};
   if(!res().length)info('no reserve in this garrison');
   else{b.paused=true;const n=press(L2);shift();const a1=gar.rAt,to1=res().map(q=>q.home);ok(a1===L2.id&&F.tally().get(L2.id).near>=SF.reserve.least,n+' men pressed at '+L2.n+': the reserve goes there');
    for(const q of res())for(const u of gar.live(q)){u.x=q.g.ax;u.y=q.g.ay}// (the reserve come where it was sent: not at grips through the gate)
    press(gate);shift();ok(gar.rAt==='gate','the weight moved to the gate: the reserve is drawn off to it');void to1;
    gar.rt=5;gar.rAt=L2.id;gar.shift();ok(gar.rAt===L2.id,'it looks every '+SF.reserve.every+' s, not sooner');b.paused=false}}
  done();
  // ---- the garrison's sortie on your camp (a garrison big enough to spare the men; it goes at once here)
  {const SX=SF.sortie,keepS={...SX},gar0=h2.gar;
   try{h2.gar=70;SX.after=0;SX.odds=1;b=ready(h2);w=b.works;F=b.fronts;k=w.unit;const c=F.camp,camp={x:c.x,y:c.y,nx:c.ux,ny:c.uy},put=(m,q)=>m.forEach((u,i)=>{u.x=q.x+((i&3)-1.5)*k*.3;u.y=q.y+((i>>2)-1)*k*.3});let S=F.sortie;
    if(!S||!S.q)info('no sortie told off at '+h2.name+' ('+(S?S.state:'none')+'): no second gate, or no reserve to spare');
    else{const m0=S.men(),g=S.gate;
     ok(S.state==='wait'&&S.q.kind==='sortie'&&m0.length>=SX.least&&m0.length<=SX.most&&g!==w.ramGate()&&!g.ward&&!g.open,'told off before the assault: '+m0.length+' of the reserve\'s foot behind the '+g.side+' gate, not the ram\'s');
     ok(m0.every(u=>w.within(u)&&!u.s.range&&Math.hypot(u.x-S.in.x,u.y-S.in.y)<SX.most*k),'they stand inside it');
     t.beginFight();b.paused=true;
     // (your men before its gate: stood down; another told off in its place, for the rest of this)
     mass({x:g.x,y:g.y,nx:g.nx,ny:g.ny});S.wait();ok(S.state==='done'&&S.q.kind==='reserve'&&!said.some(m=>/A sortie from/.test(m)),'your men before its gate: stood down, the reserve\'s again');
     press(F.at('gate'));S=F.sortie=new t.Sortie(F);ok(S.state==='wait'&&S.men().length>=SX.least,'(another told off: '+S.men().length+')');
     mass(camp);S.wait();ok(S.state==='wait','your men by your camp: it stays in');
     press(F.at('gate'));said.length=0;S.wait();const m=S.men();
     ok(S.state==='raid'&&S.abroad&&m.length===S.n0&&m.every(u=>!w.within(u))&&said.some(m=>/A sortie from/.test(m)),'your camp thin: out of the gate, '+m.length+' men ('+said[0]+')');
     {t.frame();const el=document.getElementById('bFronts');ok(F.plates().includes(F.campF)&&el&&el.querySelector('.bfront.camp'),'your camp\'s plate shown while it is out')}
     ok(S.target()===c,'it makes for your camp first');
     // (at the camp: held while more of yours are there; burnt once it holds it)
     put(S.men(),c);mass(camp);S.raid(1);ok(!c.burnt&&c.prog===0,'your men at the camp, more than its: no fire');
     press(F.at('gate'));S.raid(SX.hold/2);ok(!c.burnt&&c.prog>0&&F.sortie.count().they===m.length,'the camp left to it: the fire grows ('+c.prog.toFixed(1)+' of '+SX.hold+' s)');
     said.length=0;S.raid(SX.hold);ok(c.burnt&&said.some(m=>/Your camp burns/.test(m))&&w.engines.every(e=>e.hp<=0||Math.hypot(e.x-c.x,e.y-c.y)>=2*SX.r*k),'held '+SX.hold+' s: your camp burns, the engines by it lost');
     {const l=w.lad.find(l=>l.up&&!l.ward),n=w.lad.length;if(l){w.throwDown(l);S.spares();ok(!w.lad.includes(l)&&w.lad.length===n-1,'the spares burnt: a ladder thrown down is gone for good')}
      F.t=0;F.step(1);ok(F.usable().filter(f=>f.kind==='lad').reduce((a,f)=>a+F.ladders(f).length,0)===w.lad.filter(l=>!l.ward).length,'the fronts made again by the ladders left')}
     // (then the ram, then a ladder)
     if(w.ram){const T=S.target();ok(T&&T.kind==='ram','then your ram');put(S.men(),T);mass(camp);S.raid(SX.hold+.1);ok(!w.ram&&w.ramLost&&!F.at('gate'),'the ram burnt: the gate no front of yours while it stands shut')}
     {const T=S.target(),n=w.lad.length;if(T){ok(T.kind==='lad'&&w.lad.includes(T.l),'then a ladder of yours, at its foot');put(S.men(),T);mass(camp);S.raid(SX.hold+.1);ok(!w.lad.includes(T.l)&&w.lad.length===n-1,'the ladder burnt')}}
     // (too few left: home by its gate, the reserve's again)
     {const left=Math.max(1,Math.ceil(S.n0*SX.flee)-1);S.men().slice(left).forEach(u=>{u.hp=0});S.raid(.1);ok(S.state==='home'&&S.men().length===left,'under '+SX.flee+' of its men left ('+left+' of '+S.n0+'): it turns for home');
      put(S.men(),S.to);S.home();ok(S.state==='done'&&S.q.kind==='reserve'&&S.men().every(u=>w.within(u)),'at its gate, none of yours before it: in again, the reserve\'s')}
     b.paused=false}
   }finally{h2.gar=gar0;Object.assign(SX,keepS)}
   done()}
  /* ---- a way through: the fronts go on, a breach a front of its own (run in the last assault with fronts here: the gate stays
     down after it) */
  const brk=()=>{said.length=0;const G0=F.at('gate'),L=F.usable().find(f=>f.kind==='lad'),hand=foot()[0],nl=F.usable().filter(f=>f.kind==='lad').length;if(L)F.send([hand],L.id);
   w.breach(G0.g);F.t=0;F.step(1);const G1=F.at('gate');
   ok(w.broken()&&G1&&G1.g===G0.g&&F.through(G1)&&F.usable().filter(f=>f.kind==='lad').length===nl,'the gate broken: its front a way in now, the ladders\' fronts still there ('+F.usable().map(f=>f.n).join(', ')+')');
   if(L)ok(at(hand)===L.id,'a group sent by your hand keeps its front');
   t.SiegePlan.open();ok(t.SiegePlan.on,'the plan still to be made');t.SiegePlan.close();
   const cap=foot().filter(id=>id!==hand&&t.aiHas(b.groups[id])&&!b.groups[id].fSent&&at(id)&&at(id)!=='reserve')[0],d=s=>Math.hypot(s.x-w.you.x,s.y-w.you.y),s=w.secs.filter(s=>!s.ward&&!s.down).sort((a,c)=>d(a)-d(c))[0];
   if(!s){info('no stretch of '+h.name+'\'s wall to bring down');return}
   if(cap){const us=t.grpUnits(cap);us.forEach((u,i)=>{const out=(4+(i>>2))*k,by=((i&3)-1.5)*k*.4;u.x=s.x+s.nx*out-s.ny*by;u.y=s.y+s.ny*out+s.nx*by});const C=t.centroid(us);b.groups[cap].ax=C.x;b.groups[cap].ay=C.y}
   w.collapse(s);F.t=0;F.step(1);const br=F.usable().find(f=>f.kind==='breach');
   ok(br&&br.secs.includes(s)&&/breach/.test(br.n)&&F.through(br)&&new Set(F.usable().map(f=>f.id)).size===F.usable().length,'a stretch brought down: a front of its own, '+(br&&br.n));if(!br)return;
   {const q=F.place(br),ft=F.feet(br,2*k);ok(Math.hypot(q.x-s.x,q.y-s.y)<SF.flank*k&&ft.length===br.secs.length&&ft.every(o=>!w.within(o)),'its place at the breach, a place to gather before each stretch down')}
   if(cap)ok(b.groups[cap].front===br.id&&at(cap)===br.id,'the captain\'s answer: '+b.groups[cap].name+', nearest it, sent to the breach');
   if(L)ok(at(hand)===L.id,'the one you sent stays where you sent it');
   {t.frame();const el=document.getElementById('bFronts'),n=el?[...el.querySelectorAll('.bfront')]:[];ok(n.length===F.plates().length&&n.some(e=>e.dataset.front===br.id),'a plate over the breach ('+n.length+' plates)')}
   {const gar=w.gar;if(!gar.reserve().length)info('no reserve left in this garrison');else{b.paused=true;press(br);gar.rt=0;gar.shift();ok(gar.rAt===br.id,'your weight at the breach: the garrison\'s reserve behind it');b.paused=false}}};
  // ---- an army of yours at another gate: its own ladder, its own front (no sortie in this one: SIEGE_FRONTS.sortie.on false)
  SF.sortie.on=false;
  {const side=p.gates.find(g=>g.side!=='S'&&!g.ward)||null,c=side&&t.TownWall.camp(h,{x:p.px(side.x+side.w/2,side.y+side.h/2)[0],y:p.px(side.x+side.w/2,side.y+side.h/2)[1]});
   if(!c){info('no second gate at '+h.name+': no army tried');b=ready();w=b.works;F=b.fronts;k=w.unit;ok(F.sortie===null&&F.camp,'SIEGE_FRONTS.sortie.on false: no sortie, the camp still yours');t.beginFight();run(2);brk();done()}
   else{P.comps.brann={ap:5,role:''};const cm=t.compInit('brann');cm.ap=5;cm.lv=20;P.troops={hum_foot:30,hum_knight:20};cm.party=null;t.cpGive('brann','hum_foot',1);const a=cm.party;a.troops=Array(14).fill('hum_foot');a.x=c.x;a.y=c.y;a.order='besiege';
    t.ArmySiege.at=z=>z===h?[a]:[];b=ready();w=b.works;F=b.fronts;k=w.unit;ok(F.sortie===null&&F.camp,'SIEGE_FRONTS.sortie.on false: no sortie, the camp still yours');
    const arm=F.armies(),own=w.lad.filter(l=>l.army);ok(arm.length===1&&arm[0].groups.length,'the army beside you is in the fight ('+(arm[0]&&arm[0].n)+')');
    ok(own.length===1,'a ladder of its own, on its side ('+w.lad.length+' ladders, '+w.sideAt(own[0]?own[0].x:0,own[0]?own[0].y:0)+')');
    t.beginFight();const ag=arm[0].groups.map(id=>b.groups[id]).filter(g=>F.foot(g));for(let i=0;i<40&&ag[0]&&!ag[0].front;i++)run(.5);const fr=ag[0]&&F.of(ag[0]),ax=ag[0]&&ag[0].centre();
    ok(fr&&fr!=='reserve'&&F.usable().every(f=>{const q=F.place(f),r=F.place(fr);return Math.hypot(q.x-ax.x,q.y-ax.y)>=Math.hypot(r.x-ax.x,r.y-ax.y)-1}),'its foot take the front nearest them: '+(fr&&fr.n));
    if(own[0]&&fr&&fr.kind==='lad')ok(fr.lad.includes(own[0]),'the one its ladder stands at');
    {const sh2=mine().filter(id=>!F.foot(b.groups[id])&&t.aiHas(b.groups[id]));run(2);ok(sh2.every(id=>F.yours({x:b.groups[id].ax,y:b.groups[id].ay})),sh2.length+' group(s) of your shooters with the captain: none sent round to the army\'s side of the town');}
    const g0=arm[0].groups[0];F.send(arm[0].groups,'gate');ok(F.of(b.groups[g0])===F.at('gate')&&!b.groups[g0].player,'sent to the gate by you: there, still under its own captain');
    brk();done();cm.party=null;delete P.comps.brann}}
  SF.sortie.on=true;
  // ---- none with fronts off: the assault as it was
  {t.ArmySiege.at=at0;SF.on=false;b=ready();ok(b.fronts===null&&!t.SiegePlan.on&&b.works.lad.every(l=>!l.flank&&!l.army),'SIEGE_FRONTS.on false: no fronts, no plan, the ladders as before');
   t.frame();const el=document.getElementById('bFronts');ok(!el||el.hidden,'and no plates');done();SF.on=true}
 }finally{window.toast=toast0;t.ArmySiege.at=at0;set(keep);SF.on=keep[4];SF.sortie.on=sortie0;t.CASUAL.on=keep[5];t.SiegePlan.close()}
});
