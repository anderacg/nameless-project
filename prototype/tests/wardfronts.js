'use strict';
// The inner-ward stage (battle/siegefronts.js SiegeFronts#chain, advance, wayIn, prey, fallBack, late; battle/ringworks.js flagIn,
// flagBy; doc/COMMANDER_DESIGN.md step 2, part 4; the owner, 2026-12-29: "Go for the inner-ward stage"). An assault on a castle
// whose banner stands in an inner ward: the fronts are the curtain's at first; its gate broken, they are the ward's (its gate,
// the ladders against its wall), the fight held and the plan open again, your foot on the new fronts; the garrison shuts the
// ward's gate and the gate's front is the ram's; the captain's ways to a front of the ward; the banner counted from inside the
// ward alone; the garrison's reserve by the ward's fronts; a breach of the ward's wall a front, one of the curtain none; the
// castle taken. Your defence of such a castle: the curtain lost, your groups fall back to the ward's gate, its shooters on the
// ward's walk, the gate kept open for them, the plan open; no stop with SIEGE_FRONTS.stage.stop false.
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,P=t.P,W0=t.W,X=t.RING_FIGHT,SF=t.SIEGE_FRONTS,keep=[t.TOWN_WALL.on,t.FIELD_SIZES.on,t.TERRAIN.on,X.on,SF.on,t.CASUAL.on,SF.stage.stop],B=()=>t.B;
 const set=([a,c,e,f])=>{t.TOWN_WALL.on=a;t.FIELD_SIZES.on=c;t.TERRAIN.on=e;X.on=f};
 const toast0=window.toast,said=[];window.toast=m=>{said.push(String(m))};
 try{
  set([true,true,true,true]);SF.on=true;SF.stage.stop=true;t.CASUAL.on=true;Kit.begin('soldier',1);Kit.clear();Kit.world();t.Router.holdings();
  const plan=z=>t.TownWall.of(z)&&t.TownWall.of(z).plan,out={S:[0,1],N:[0,-1],E:[1,0],W:[-1,0]};
  // (a castle with an inner ward: its curtain's gate, the south one first; where an army stands before it, d px out)
  const gateOf=z=>{const g=plan(z).gates.filter(g=>!g.ward);return g.find(g=>g.side==='S')||g[0]},before=(z,d)=>{const q=plan(z),g=gateOf(z),[x,y]=q.px(g.x+g.w/2,g.y+g.h/2),o=out[g.side]||out.S;return[x+o[0]*d,y+o[1]*d]};
  const hs=t.TOWNS.filter(z=>z.owner&&z.owner!=='player'&&z.walled()&&t.wallOf(z)>=2&&plan(z)&&t.RingWorks.wardsOf(plan(z)).some(W=>W.gate)&&gateOf(z));
  const hd=hs.find(z=>!t.hostileTo(z.owner)),h=hs.find(z=>z!==hd&&gateOf(z).side==='S')||hs.find(z=>z!==hd);
  info('castles with an inner ward: '+hs.map(z=>z.name+' ('+z.owner+', gate '+gateOf(z).side+')').join(', ')+'; stormed: '+(h&&h.name)+'; defended: '+(hd&&hd.name));
  ok(h,'a castle with an inner ward to storm');if(!h)return;
  const run=(s,dt=.05)=>{for(let i=0;i<s/dt&&!B().over;i++)t.updateBattle(dt)},live=u=>u.hp>0&&!u.left&&!u.rout;
  const barSays=()=>{t.frame();const e=document.querySelector('#bFrontsBar .fbar-say b');return e?e.textContent:''};
  // ---- your defence
  if(!hd)info('no friendly castle with an inner ward in this world: the defence not run');
  else for(const stop of [true,false]){SF.stage.stop=stop;said.length=0;
   P.troops={hum_foot:10,hum_levy:6,archer:8};const [gx,gy]=before(hd,70),Ls=W0.lords.filter(l=>!l.dead&&l.fac!==hd.owner&&l.fac!==P.fac),l=Ls[stop?0:1]||Ls[0];
   Kit.world();P.home=hd.name;Kit.goTo(hd.x,hd.y);if(!P.stay){t.startStay(hd);if(P.stay)P.stay.warned=true}hd.gar=Math.max(hd.gar,16);
   Object.assign(l,{inside:null,state:'siege',tgt:hd.name,x:gx,y:gy,troops:Array(26).fill('hum_levy').concat(Array(6).fill('archer')),cool:0,fight:null,sd:5,dead:false});
   t.WallStand.call(l,hd);t.stayTick(.01);t.act('wall-defend');if(!B())t.act('fight');
   const b=B();if(!b||!b.works){ok(false,'your defence of '+hd.name+' begins');break}
   for(let i=0;i<4000&&b.muster&&b.muster.active;i++)t.updateBattle(.05);if(b.muster&&b.muster.active)b.muster.finish();
   const w=b.works,F=b.fronts,k=w.unit,S=w.plan.S,W=w.wards.find(W=>W.g&&w.flagIn(W))||w.wards.find(W=>W.g);
   const inW=p=>{const i=w.half(p.x,p.y);return i>=0&&(W.I.inside(i%S,(i-i%S)/S)||w.wardOf(i)===W)};
   const mine=()=>t.playerGroups().map(id=>b.groups[id]).filter(g=>g.role!=='hero'&&t.grpUnits(g.id).length);
   if(stop){ok(w.atk===1&&F&&F.def&&F.line===0&&W,'your defence of '+hd.name+': the fronts its outer wall\'s ('+F.list.map(o=>o.n).join(', ')+')');
    ok(mine().filter(g=>F.shoots(g)).every(g=>g.onWall&&g.onWall.every(q=>!q.ward&&!(q.top&&q.top.ward))),'your shooters on the outer wall\'s walk')}
   t.beginFight();t.SiegePlan.close();
   // (his men kept off: the curtain's gate broken by hand)
   const far=()=>{for(const u of b.units)if(u.team===w.atk&&u.hp>0){u.x=w.you.x;u.y=w.you.y;u.hp=u.max}b.lastHit=b.t};far();
   const G0=w.gates.find(g=>!g.ward&&!g.open)||w.gates.find(g=>!g.ward);said.length=0;w.breach(G0);F.t=0;F.step(1);
   if(!stop){ok(F.line===1&&!b.paused&&!t.SiegePlan.on,'no stop set (SIEGE_FRONTS.stage.stop false): the fronts move on, the fight is not held');
    b.win=true;b.over=true;t.finishBattle();Kit.done({cont:true,world:true});break}
   const g1=F.list.find(o=>o.kind==='gate'),sh=mine().filter(g=>F.shoots(g)),ft=mine().filter(g=>!F.shoots(g));
   ok(F.line===1&&g1&&g1.g===W.g&&g1.n==='Inner gate','the outer gate lost: the fronts are the inner ward\'s ('+F.list.map(o=>o.n).join(', ')+')');
   ok(t.SiegePlan.on&&b.paused&&said.some(m=>/Fall back to the inner ward/.test(m))&&/Hold the inner ward/.test(barSays()),'the fight held, the plan open: '+said.find(m=>/Fall back/.test(m))+' / '+barSays());
   ok(mine().length>=2&&mine().every(g=>g.front==='gate'&&!t.aiHas(g)&&g.order==='hold'),'your groups fall back to the inner gate\'s front, yours to order: '+mine().map(g=>g.name+' '+g.front).join(', '));
   ok(sh.length&&sh.every(g=>g.onWall&&g.onWall.length&&g.onWall.every(q=>q.ward===W||q.top&&q.top.ward===W)),'your shooters told to the ward\'s walk');
   ok(ft.length&&ft.every(g=>!g.onWall&&inW({x:g.ax,y:g.ay})),'your foot told inside its gate');
   ok(F.late(W),'men of yours still outside the ward: the garrison keeps its gate for them');
   // (they come in; the gate shut behind them)
   t.SiegePlan.close();let shutAt=0,inAt=0;const t0=b.t,allIn=()=>mine().every(g=>t.grpUnits(g.id).filter(live).every(u=>inW(u)));
   for(let i=0;i<180&&!(shutAt&&inAt);i++){far();run(.5);if(!inAt&&allIn())inAt=b.t-t0;if(!shutAt&&!W.g.open)shutAt=b.t-t0}
   ok(inAt>0,'your men come into the ward ('+inAt.toFixed(0)+' s)');
   ok(shutAt>0&&said.some(m=>/shuts the gate of the inner ward/.test(m)),'then the garrison shuts its gate ('+shutAt.toFixed(0)+' s)');
   ok(shutAt>=Math.min(inAt,t.WALL_GARRISON.lines.yours)-1,'not before they were in, or its wait for yours was over ('+t.WALL_GARRISON.lines.yours+' s)');
   {let up=[],on=0;for(let i=0;i<60&&!(up.length&&on>=up.length*.7);i++){far();run(.5);up=sh.flatMap(g=>t.grpUnits(g.id).filter(live));on=up.filter(u=>w.high(u.x,u.y)&&inW(u)).length}ok(up.length&&on>=up.length*.7,'your shooters up on the ward\'s walk ('+on+' of '+up.length+')')}
   b.win=true;b.over=true;t.finishBattle();Kit.done({cont:true,world:true})}
  SF.stage.stop=true;said.length=0;
  // ---- the assault
  {t.Timed.of(P,'hostile').extend(h.owner,60);P.troops={hum_foot:22,hum_levy:12,archer:10,hum_knight:5};
   const [gx,gy]=before(h,150);Kit.world();Kit.goTo(gx,gy);P.siege={town:h.name,days:9};G.bes=h;G.mode='besiege';t.startAssault(h,'siege');
   for(let i=0;i<4000&&B().muster&&B().muster.active;i++)t.updateBattle(.05);if(B().muster&&B().muster.active)B().muster.finish();
   const b=B(),w=b.works,F=b.fronts,k=w.unit,S=w.plan.S,W=w.wards.find(W=>W.g&&w.flagIn(W)),f=w.flag;
   const inW=p=>{const i=w.half(p.x,p.y);return i>=0&&W.I.inside(i%S,(i-i%S)/S)};
   const mine=()=>t.playerGroups().filter(id=>b.groups[id].role!=='hero'&&t.grpUnits(id).length),foot=()=>mine().filter(id=>F.foot(b.groups[id]));
   const at=id=>{const o=F.of(b.groups[id]);return o==='reserve'?o:o?o.id:null};
   ok(F instanceof t.SiegeFronts&&W,'the banner of '+h.name+' stands in its inner ward');if(!W)return;
   ok(F.line===0&&F.list.every(o=>!/nner/.test(o.n)&&(o.kind!=='gate'||!o.g.ward)&&o.lad.every(l=>!l.ward)),'at first the fronts are the outer wall\'s: '+F.list.map(o=>o.n).join(', '));
   ok(/Plan the assault/.test(barSays()),'the plan before the assault: '+barSays());
   t.beginFight();ok(!t.SiegePlan.on&&!b.paused,'the assault begun');
   // (the curtain's gate broken)
   const G0=F.at('gate');said.length=0;w.breach(G0.g);F.t=0;F.step(1);
   const g1=F.list.find(o=>o.kind==='gate'),lads=F.list.filter(o=>o.kind==='lad');
   ok(w.linesDown()===1&&F.line===1&&F.L.includes(W),'the outer gate broken: the fronts move on to the inner ward');
   ok(g1&&g1.id==='gate'&&g1.g===W.g&&g1.n==='Inner gate'&&F.list.every(o=>o.kind!=='gate'||o.g.ward===W),'its gate a front: '+(g1&&g1.n));
   ok(lads.length>=1&&lads.every(o=>o.lad.length&&o.lad.every(l=>l.ward===W)&&/nner/.test(o.n))&&lads.reduce((n,o)=>n+o.lad.length,0)===w.lad.filter(l=>l.ward===W).length,'the ladders against its wall, each in a front: '+lads.map(o=>o.n).join(', '));
   ok(new Set(F.list.map(o=>o.id)).size===F.list.length,'each front its own id');
   ok(t.SiegePlan.on&&b.paused&&said.some(m=>/outer wall is yours.*inner ward/.test(m)),'the fight held, the plan open again: '+said.find(m=>/outer wall/.test(m)));
   ok(/Storm the inner ward/.test(barSays())&&/Resume/.test(document.getElementById('bFrontsBar').textContent),'the plan\'s bar: '+barSays()+', Resume');
   {const el=document.getElementById('bFronts'),n=el?el.querySelectorAll('.bfront').length:0;ok(el&&!el.hidden&&n===F.plates().length&&n>=2,'a plate over each front of the ward ('+n+')')}
   ok(foot().length>=2&&foot().every(id=>at(id)&&at(id)!=='reserve'&&F.list.some(o=>o.id===at(id))),'your foot each on a front of the ward, under the captain: '+foot().map(id=>b.groups[id].name+' '+at(id)).join(', '));
   {const b0=b.t;t.updateBattle(.05);t.updateBattle(.05);ok(b.t===b0,'nothing moves while you plan')}
   // (a group sent by hand, kept)
   const f1=foot()[0],L1=lads[0];ok(F.send([f1],L1.id)&&at(f1)===L1.id,'a group sent to '+L1.n);
   t.SiegePlan.close();ok(!b.paused&&!t.SiegePlan.on,'Resume: the fight goes on');
   // (the garrison shuts the ward)
   for(let i=0;i<24&&W.g.open;i++)run(.5);
   ok(!W.g.open&&said.some(m=>/shut.*inner ward/.test(m))&&!F.through(g1)&&F.open(g1)===(!!w.ram&&w.ramGate()===W.g),'the garrison shuts the inner gate: its front the ram\'s now'+(w.ram?'':' (no ram left)'));
   // (the captain's ways)
   {const g=b.groups[f1],d=2*k,p=F.wayIn(g,d),ft=F.feet(L1,d);ok(p&&p.lad&&ft.some(q=>q.x===p.x&&q.y===p.y)&&g.ladAt&&g.ladAt.x===p.x,'a group on '+L1.n+': the captain\'s way is a ladder\'s foot there');
    const p2=F.wayIn(g,d);ok(p2.x===p.x&&p2.y===p.y,'the same ladder kept');
    const g2=foot().map(id=>b.groups[id]).find(o=>o.front==='gate');if(g2){const q=F.wayIn(g2,d),r=w.ramPoint(W.g);ok(q&&!q.lad&&Math.hypot(q.x-r.x,q.y-r.y)<1,'a group on the inner gate: the ram\'s place before it')}
    ok(F.wayIn({front:'reserve',order:'hold',player:true},d)===undefined&&F.wayIn({},d)===undefined,'a group on no front of the ward: the captain\'s own way')}
   // (the banner: from inside the ward alone)
   {const A=w.atk,r=t.SIEGE_FIGHT.flag.r*w.k;let o=null;for(let a=0;a<64&&!o;a++){const q={x:f.x+Math.cos(a/64*6.283)*r*.9,y:f.y+Math.sin(a/64*6.283)*r*.9};if(!inW(q)&&!w.high(q.x,q.y))o=q}
    const up=w.allPosts().find(q=>q.ward===W&&w.stand(q));
    ok(inW(f)&&w.flagBy({team:A,x:f.x,y:f.y}),'a stormer in the ward by the banner counts at it');
    if(o)ok(!w.flagBy({team:A,x:o.x,y:o.y}),'one outside the ward\'s wall, as near, does not');else info('no ground outside the ward within the banner\'s reach');
    ok(up&&!w.flagBy({team:A,x:up.x,y:up.y}),'nor one up on the ward\'s walk');
    ok(w.flagBy({team:1-A,x:up.x,y:up.y})&&(!o||w.flagBy({team:1-A,x:o.x,y:o.y})),'the holders count anywhere by it')}
   // (the garrison's reserve, by the ward's fronts)
   {const gar=w.gar,res=()=>gar.sq.filter(q=>q.kind==='reserve'&&gar.live(q).length);
    if(!res().length)info('no reserve left in this garrison');
    else{b.paused=true;const q=F.place(L1),us=b.units.filter(u=>u.team===w.atk&&live(u)&&u.grp!=='hero'),was=us.map(u=>[u.x,u.y]);us.forEach((u,i)=>{const o=(1+(i>>2)*.25)*k,by=((i&3)-1.5)*k*.4;u.x=q.x+q.nx*o-q.ny*by;u.y=q.y+q.ny*o+q.nx*by});
     gar.rt=0;gar.rAt=null;gar.shift();ok(gar.rAt===L1.id,us.length+' men pressed at '+L1.n+': the garrison\'s reserve goes behind it ('+gar.rAt+')');us.forEach((u,i)=>{u.x=was[i][0];u.y=was[i][1]});b.paused=false}}
   // (a breach of the curtain is no front now; one of the ward's wall is)
   {const s0=w.secs.find(s=>!s.down&&!s.ward&&!F.gapIn(s)),n0=F.list.length;if(s0){w.collapse(s0);F.t=0;F.step(1);ok(F.list.length===n0&&!F.list.some(o=>o.kind==='breach'),'a stretch of the outer wall brought down, not opening into the ward: no new front')}
    const s1=w.secs.find(s=>!s.down&&s.ward===W);
    if(!s1)info('no stretch of the ward\'s wall to bring down');
    else{w.collapse(s1);F.t=0;F.step(1);const br=F.list.find(o=>o.kind==='breach');ok(br&&br.secs.includes(s1)&&/nner.*breach/.test(br.n)&&F.through(br)&&F.line===1,'a stretch of the ward\'s wall brought down: a front of its own, '+(br&&br.n))}}
   // (and the castle falls: your men in the ward, the banner taken)
   {t.SiegePlan.close();let seen=0;for(let i=0;i<600&&!b.over;i++){run(.5);if(!seen&&b.units.some(u=>u.team===w.atk&&live(u)&&inW(u)&&!w.high(u.x,u.y)))seen=b.t}
    ok(seen>0,'your men come into the inner ward ('+seen.toFixed(0)+' s)');ok(b.over&&b.win&&f.taken,'the banner taken from inside it: '+h.name+' falls ('+b.t.toFixed(0)+' s)')}
   t.SiegePlan.close();if(!b.over){b.win=true;b.over=true}t.finishBattle();Kit.done({cont:true,world:true});P.siege=null}
 }finally{window.toast=toast0;t.SiegePlan.close();[t.TOWN_WALL.on,t.FIELD_SIZES.on,t.TERRAIN.on,X.on,SF.on,t.CASUAL.on,SF.stage.stop]=keep}
});
