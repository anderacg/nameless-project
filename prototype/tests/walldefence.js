'use strict';
// The garrison's defence in an assault on the ring (battle/wallgarrison.js WallGarrison; doc/FORTIFICATIONS_DESIGN.md §11; the
// owner, 2026-12-09: "make garrisons defense in the fortified walls and structures"): its shooters on the tower tops, over the
// gate and on every side; its foot in the gate's passage and a reserve by the stairs; a post emptied refilled from the reserve;
// its men falling back to the towers when their walk is taken or their stretch falls; stones on the ram from over the gate;
// your own order onto the walk and a tower's top as before. WALL_GARRISON.on false: the ring's own posting, as before.
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,P=t.P,X=t.WALL_GARRISON,RF=t.RING_FIGHT,keep=[t.TOWN_WALL.on,t.SIEGE_WALL.on,t.FIELD_SIZES.on,t.SETTLEMENT.siege,t.TERRAIN.on,RF.on,X.on],B=()=>t.B;
 const set=([a,b,c,d,e,f,g])=>{t.TOWN_WALL.on=a;t.SIEGE_WALL.on=b;t.FIELD_SIZES.on=c;t.SETTLEMENT.siege=d;t.TERRAIN.on=e;RF.on=f;X.on=g};
 const live=u=>u.hp>0&&!u.rout&&!u.left,d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),kill=u=>{u.hp=0;t.Actor.of(u).wound(999,1,'blunt',null,true)};
 try{
  set([true,true,true,true,true,true,true]);Kit.begin('soldier',1);Kit.clear();Kit.world();{const r=t.partyRoster(P);r.add('hum_foot',8);r.add('archer',4)}t.Router.holdings();
  const h=t.TOWNS.find(z=>z.owner&&z.owner!=='player'&&z.walled()&&t.wallOf(z)>=2&&t.TownWall.of(z)&&t.TownWall.of(z).plan.gates.some(g=>g.side==='S')),ring=t.TownWall.of(h),p=ring.plan;
  t.Timed.of(P,'hostile').extend(h.owner,60);
  const gs=p.gates.find(g=>g.side==='S'),[gx,gy]=p.px(gs.x+gs.w/2,gs.y+gs.h/2);
  // (an assault on z's gate on side sd (its plan's), from before it; no engines: no stretch brought down but by the test)
  const assault=(z=h,sd='S')=>{const q=t.TownWall.of(z).plan,g=q.gates.find(o=>o.side===sd),[ax,ay]=q.px(g.x+g.w/2,g.y+g.h/2),[ox,oy]=t.WG_OUT[sd];delete z.scar;z.gar=30;t.Timed.of(P,'hostile').extend(z.owner,60);Kit.world();Kit.goTo(ax+ox*56,ay+oy*56);
    P.siege={town:z.name,days:9};G.bes=z;G.mode='besiege';t.startAssault(z,'siege');Kit.engage();const b=B();b.auto=false;b.paused=false;b.works.engines.length=0;return b};
  const ringBy=f=>t.TOWNS.find(z=>z.owner&&z.owner!=='player'&&z.walled()&&t.wallOf(z)>=2&&t.TownWall.of(z)&&f(t.TownWall.of(z).plan)),ang=(a,c)=>Math.abs(Math.atan2(Math.sin(a-c),Math.cos(a-c)));
  const done=()=>{t.B=null;t.fieldDone();P.siege=null;Kit.world()};
  const run=(b,s,f)=>{for(let i=0;i<s*20&&!b.over;i++){t.battleStep(.05);if(f&&f())return true}return false};
  let b=assault(),w=b.works,W=w.gar,k=w.n*w.cs;
  ok(w instanceof t.RingWorks&&W instanceof t.WallGarrison&&W.sq.length>4,'the assault on '+h.name+': its garrison in '+W.sq.length+' squads ('+[...new Set(W.sq.map(q=>q.kind))].join(', ')+'), each a group of its own its captain leaves to it ('+W.sq.every(q=>q.g.post&&q.g.order==='hold')+')');
  const them=b.units.filter(u=>u.team!==0&&live(u)),sq=k=>W.sq.filter(q=>q.kind===k),men=q=>W.live(q),posted=W.sq.filter(q=>q.pts);
  // ---- who goes where at the start
  {const tw=sq('tower'),on=tw.flatMap(men),open=w.tops().filter(T=>!T.roof&&W.front.has(T.side));
   ok(tw.length>0&&on.length>0&&on.every(u=>u.s.range&&w.K[w.half(u.x,u.y)]===2&&w.high(u.x,u.y))&&tw.every(q=>men(q).length<=X.tower&&q.pts.every(o=>o.top===q.home)),
    'shooters on the tower tops first: '+on.length+' on '+tw.length+' of them ('+open.length+' open on your side), '+X.tower+' a top at most, every one a shooter on its top');
   const T0=tw[0],f=T0.g.face,l=w.lad.reduce((a,o)=>d(o,T0.home)<d(a,T0.home)?o:a);ok(Math.abs(Math.atan2(Math.sin(f-Math.atan2(l.y-T0.home.y,l.x-T0.home.x)),Math.cos(f-Math.atan2(l.y-T0.home.y,l.x-T0.home.x))))<1e-6,'a tower top\'s shooters face the ladder nearest it, along the wall')}
  {const sides=new Set(w.posts().map(o=>o.s.side)),by={};for(const q of posted)for(const u of men(q)){if(!w.high(u.x,u.y))continue;const o=q.pts.find(o=>d(o,u)<1);if(o){const s=o.s?o.s.side:o.top.side;by[s]=(by[s]||0)+1}}
   ok([...sides].every(s=>by[s]>0)&&sq('watch').length>0,'every side manned: '+[...sides].map(s=>s+' '+(by[s]||0)).join(', ')+' (a watch on each side but yours: '+sq('watch').map(q=>q.home+' '+men(q).length).join(', ')+')')}
  {const g=W.gates[0],m=sq('gate').filter(q=>q.home===g).flatMap(men);
   ok(!!g&&W.front.has(g.side)&&m.length>0&&m.every(u=>w.high(u.x,u.y)&&t.WallRules.before(g,u,k,2*k,g.half+1.5*k)),'over the gate you storm (its '+t.SIDE_N[g.side]+' one): '+m.length+' of its shooters, on its towers\' tops or the walk beside it')}
  {const L=sq('line'),g=W.gates[0],m=L.flatMap(men),out=m.map(u=>t.WallRules.out(g,u));
   ok(L.length>0&&m.length>0&&m.every(u=>w.within(u)&&!w.high(u.x,u.y))&&Math.max(...out)<-k&&m.every(u=>t.WallRules.along(g,u)<g.half+2*k),'the gate\'s passage: a second line of '+m.length+' of its foot inside the leaves ('+Math.round(-Math.max(...out))+' px in at least), facing out ('+L.every(q=>Math.abs(Math.cos(q.g.face)*g.nx+Math.sin(q.g.face)*g.ny-1)<1e-6)+')')}
  {const R=sq('reserve'),m=R.flatMap(men),st=w.stairs.filter(l=>w.K[l.i]),near=m.length&&Math.min(...st.map(l=>d(l,t.centroid(m))));
   ok(m.length>0&&m.every(u=>w.within(u)&&!w.high(u.x,u.y))&&near<4*k,'a reserve of '+m.length+' by the stairs ('+Math.round(near)+' px from the nearest)')}
  {const q=W.sq.find(o=>o.g.resolve&&o.g.resolve.initialCount>men(o).length),r=q&&q.g.resolve;
   ok(!!q,'a squad\'s morale its company\'s: '+(q?men(q).length:0)+' of a company of '+(r&&r.initialCount)+', shaken by a loss as it would be')}
  ok(them.every(u=>w.high(u.x,u.y)||w.within(u)),'all '+them.length+' of them posted: on the walls or inside the ring');
  // ---- the gatehouse: stones on the ram and on your men at the gate
  {const g=W.gates[0],rp=w.ramPoint(g),foot=b.units.filter(u=>u.team===0&&live(u)&&!u.s.range&&!u.hero).slice(0,5),was=foot.map(u=>({x:u.x,y:u.y}));w.ram=true;for(const u of foot){u.x=rp.x;u.y=rp.y}
   const ov=b.units.filter(u=>u.team!==0&&live(u)&&w.high(u.x,u.y)&&t.WallRules.before(g,u,k,2*k,g.half+1.5*k)),hp0=foot.map(u=>u.hp),r0=w.ramHp;w.ramStep(.1);g.stone=0;W.stones(.01);const hit=foot.filter((u,i)=>u.hp<hp0[i]).length;
   ok(ov.length>0&&w.ramHp<r0&&r0-w.ramHp>=X.stones.ram[0]&&hit===foot.length&&g.stoneT===b.t,'stones from the '+ov.length+' over the gate: the ram\'s shed struck ('+Math.round(r0)+' → '+Math.round(w.ramHp)+' of '+X.stones.hp+'), its '+foot.length+' men hurt');
   for(const u of ov)u.left=true;g.stone=0;const r1=w.ramHp;w.ramStep(.1);W.stones(.01);for(const u of ov)u.left=false;ok(w.ramHp===r1,'none of theirs over it: no stones');
   w.ramHp=1;g.stone=0;w.ramStep(.1);W.stones(.01);ok(!w.ram,'struck to nothing: the ram smashed, the gate to be won by the ladders');w.ram=true;w.ramHp=X.stones.hp;g.hp=g.hp0;foot.forEach((u,i)=>{u.x=was[i].x;u.y=was[i].y;u.hp=hp0[i]})}
  // ---- your own order onto a tower's top, and onto the walk
  {const mine=Object.keys(b.groups).filter(id=>b.groups[id].team===0&&t.grpUnits(id).length),g=mine.find(id=>b.groups[id].role==='arc')||mine[0],gr=b.groups[g],m=t.grpUnits(g),a0={x:gr.ax,y:gr.ay};
   const T=w.tops().find(T=>T.slots.filter(o=>w.free(o,[g])).length>=m.length),o=T&&T.slots.find(o=>w.free(o,[g])),pk=o&&w.pick([g],o.x,o.y-w.z*w.k);
   ok(!!pk&&pk[0].pts.length===m.length&&pk[0].pts[0]===o&&w.man([g],o.x,o.y-w.z*w.k)&&gr.onWall[0]===o&&w.allPosts().includes(o),'your own order: pointing at a tower\'s top, a post there for each of the '+m.length+' men of a group, the nearest free first; ordered onto it, theirs');
   const q0=w.posts().filter(o=>w.free(o,[g])).sort((a,c)=>d(a,w.you)-d(c,w.you))[0];ok(!!q0&&w.man([g],q0.x,q0.y)&&gr.onWall.length===m.length&&gr.onWall.every(o=>w.free(o,[g])),'and onto the walk at its free posts, as before');
   const q=sq('tower')[0],ho=q.pts[0],was=men(q).map(u=>({u,x:u.x,y:u.y}));for(const v of was){v.u.x+=400;v.u.y+=400}ok(w.free(ho,[g]),'a post the garrison holds but no man of it stands on is yours to take');for(const v of was){v.u.x=v.x;v.u.y=v.y}
   delete gr.onWall;gr.moveTo(a0.x,a0.y,{turn:false})}
  // ---- a ladder climbed: reserve men to its head
  {const l=w.lad.find(l=>l.up&&w.K[l.i])||Object.assign(w.lad[0],{up:true}),me=b.units.find(u=>u.team===0&&live(u)&&!u.hero&&!u.s.range),was={x:me.x,y:me.y},f=w.ladFoot(l,t.SIEGE_FIGHT.ladder.foot*w.k*.5);me.x=f.x;me.y=f.y;W.ladders();const q=W.heads.get(l);me.x=was.x;me.y=was.y;
   ok(!!q&&men(q).length>0&&men(q).length<=X.ladder&&q.pts.every(o=>o.i===l.i),'one of yours at a ladder\'s foot: '+(q?men(q).length:0)+' of the reserve sent to its head, a squad of their own there');
   let n=0;const up=!!q&&run(b,30,()=>{n++;return men(q).some(u=>w.high(u.x,u.y)&&Math.hypot(u.x-w.mid(l.hx,l.hy).x,u.y-w.mid(l.hx,l.hy).y)<k)});ok(up,'up the stairs and at its head in '+(n/20).toFixed(1)+' s')}
  // ---- refilling: a post emptied, the reserve's nearest man to it, up by the stairs or a tower's door
  {const q=sq('tower')[0],m=men(q),u=m[0],gr=q.g,o=q.pts.find(o=>d(o,u)<1),r0=sq('reserve').flatMap(men).length;kill(u);W.refill();
   const nu=men(q).find(v=>Math.abs(gr.ax+v.sx-o.x)<.5&&Math.abs(gr.ay+v.sy-o.y)<.5),from=nu&&nu.id!==u.id&&sq('reserve').flatMap(men).length===r0-1;let n=0;
   const got=run(b,45,()=>{n++;return nu&&d(nu,o)<8&&w.K[w.half(nu.x,nu.y)]===2});
   ok(from&&got,'a tower top\'s shooter slain: the reserve\'s man nearest his post sent to it at once ('+!!from+'), up and on it in '+(n/20).toFixed(1)+' s (within 45)');
   if(!got&&nu)info('he is at '+Math.round(nu.x)+','+Math.round(nu.y)+' (K '+w.K[w.half(nu.x,nu.y)]+', high '+w.high(nu.x,nu.y)+'), his post '+Math.round(o.x)+','+Math.round(o.y)+', his group\'s place '+Math.round(gr.ax)+','+Math.round(gr.ay)+' mv '+nu.mvId+'/'+gr.mvId+' way '+(gr.way?gr.way.length:'-'))}
  // ---- falling back: the walk taken round a squad, then a stretch fallen under one
  {const q=posted.find(o=>o.kind!=='tower'&&o.pts.every(p=>p.s)&&men(o).length&&men(o).every(u=>w.high(u.x,u.y))),m=men(q),mine=b.units.filter(u=>u.team===0&&live(u)&&!u.hero).slice(0,X.over*m.length+1);
   const was=mine.map(u=>({x:u.x,y:u.y}));mine.forEach((u,i)=>{const o=q.pts[i%q.pts.length];u.x=o.x+(i%3-1)*4;u.y=o.y});const hi=mine.every(u=>w.high(u.x,u.y));W.fallen();mine.forEach((u,i)=>{u.x=was[i].x;u.y=was[i].y});
   ok(hi&&q.kind==='back'&&q.pts.every(o=>o.top&&w.K[o.i]===2),'the walk taken round a squad ('+m.length+' of its men, '+mine.length+' of yours): it falls back to the nearest tower\'s top ('+q.kind+')');
   let n=0;const up=run(b,30,()=>{n++;return men(q).some(u=>w.K[w.half(u.x,u.y)]===2&&q.pts.some(o=>d(o,u)<8))});ok(up,'along the walk and at his place on it in '+(n/20).toFixed(1)+' s')}
  {const q=posted.find(o=>o.kind!=='back'&&o.pts&&o.pts.every(p=>p.s&&p.s===o.pts[0].s)&&men(o).length);if(!q)info('no squad on a stretch of its own to bring down');else{const s=q.pts[0].s,n0=men(q).length;w.collapse(s);
   ok(s.down&&(q.kind==='back'&&q.pts.every(o=>o.top)||q.kind==='court'||!men(q).length),'its stretch brought down under a squad of '+n0+': '+men(q).length+' left fall back to '+(q.kind==='back'?'the next tower\'s top':q.kind));
   const br=sq('breach');ok(br.length>0&&br.some(o=>Math.hypot(o.g.ax-s.x,o.g.ay-s.y)<5*k),'and the reserve sends '+br.reduce((a,o)=>a+men(o).length,0)+' to hold the breach inside it');
   if(q.kind==='back'&&men(q).length){let n=0;const up=run(b,40,()=>{n++;return men(q).some(u=>w.K[w.half(u.x,u.y)]===2)});ok(up||!men(q).length,'its men up and on that tower\'s top in '+(n/20).toFixed(1)+' s')}}}
  // ---- the cost: its look every so often, its stones each frame
  {let n=0,ms=0;for(let i=0;i<30;i++){const t0=performance.now();W.fallen();W.refill();W.ladders();W.aim();ms+=performance.now()-t0;n++}let ss=0;for(let i=0;i<200;i++){const t0=performance.now();W.stones(.001);ss+=performance.now()-t0}
   info('its look '+(ms/n).toFixed(2)+' ms each '+X.every+' s; its stones '+(ss/200*1000).toFixed(1)+' µs a frame ('+b.units.length+' men)')}
  done();
  // ---- round 2 (§11.10): the rooms behind the towers' slits, unseen, each shooting out of its own
  {b=assault();w=b.works;W=w.gar;const R=W.sq.filter(q=>q.kind==='room'),m=R.flatMap(q=>W.live(q));
   ok(R.length>0&&m.length>0&&m.every(u=>u.residentHidden&&!t.seenBy(0,u)&&w.K[w.half(u.x,u.y)]===2&&u.s.range)&&R.every(q=>q.slit&&W.front.has(q.slit.T.side)&&m.length<=R.length*X.slit.men),
    'the rooms behind the slits of the towers on your side: '+m.length+' bowmen in '+R.length+' ('+R.map(q=>'SWNE'[[1,2,3,0].indexOf(q.slit.q)]||q.slit.q).join('')+' faces), unseen by you');
   const q=R[0],sl=q.slit,u=W.live(q)[0],f=Math.atan2(sl.ny,sl.nx),bk={x:u.x-sl.nx*120,y:u.y-sl.ny*120},sd={x:u.x+sl.ny*120,y:u.y-sl.nx*120};
   const me=b.units.filter(v=>v.team===0&&live(v)&&!v.hero).slice(0,3),was=me.map(v=>({x:v.x,y:v.y}));me.forEach((v,i)=>{const o=b.terrain?w.openAt({x:u.x+sl.nx*(90+i*14)-sl.ny*(i-1)*14,y:u.y+sl.ny*(90+i*14)+sl.nx*(i-1)*14}):v;v.x=o.x;v.y=o.y});
   let n=0,glint=false;run(b,10,()=>{n++;W.aim();glint=glint||W.slitState(sl)===2;return glint});
   ok(ang(q.g.currentFacing,f)<1e-6&&ang(q.g.face,f)<1e-6&&!t.inArc(u,bk)&&!t.inArc(u,sd)&&glint,'its man faces straight out of its slit and never turns (none behind it or to its side in his arc); a shot leaves it: the slit glints (in '+(n/20).toFixed(1)+' s)');
   let hit=0;for(let i=0;i<4000;i++)if(w.cover(u,me[0])>0)hit++;const k0=hit/4000;
   me[0].x=sl.T.x;me[0].y=sl.T.y;W.rooms();const seen=W.live(q).every(v=>!v.residentHidden);let h1=0;for(let i=0;i<400;i++)if(w.cover(u,me[0])>0)h1++;
   ok(Math.abs(k0-X.slit.hit)<.04&&q.found&&seen&&h1===400,'unseen, a shot strikes him only by the slit\'s odds ('+k0.toFixed(2)+' of '+X.slit.hit+'); one of yours up on the tower: its room\'s men seen ('+seen+') and struck as any');
   me.forEach((v,i)=>{v.x=was[i].x;v.y=was[i].y});done()}
  // ---- a roofed tower manned: its rooms, not its top
  {const z=ringBy(p=>p.gates.some(g=>g.side==='S')&&p.towers.some(q=>(p.def.row(p.def.at(q.x,q.y))||{}).roof));
   if(!z)info('no ring of a roofed tower on this world');else{b=assault(z,'S');w=b.works;W=w.gar;const rt=w.tops().filter(T=>T.roof),R=W.sq.filter(q=>q.kind==='room'&&q.slit.T.roof&&W.live(q).length);
    ok(rt.length>0&&R.length>0&&!W.sq.some(q=>q.pts&&q.pts.some(p=>p.top&&p.top.roof&&!p.slit)),z.name+'\'s roofed towers ('+rt.length+'): '+R.length+' of their slits manned, none of its men on a roofed top');done()}}
  // ---- stones at an east or west gate (§11.11): from its flanking tower's top or the walk beside it
  {const z=ringBy(p=>p.gates.some(g=>g.side==='E'||g.side==='W'));if(!z)info('no ring with a side gate');else{const sd=t.TownWall.of(z).plan.gates.find(g=>g.side==='E'||g.side==='W').side;b=assault(z,sd);w=b.works;W=w.gar;
    const g=W.gates[0],ov=b.units.filter(u=>u.team!==0&&live(u)&&w.high(u.x,u.y)&&t.WallRules.before(g,u,k,2*k,g.half+1.5*k)),tp=ov.filter(u=>w.K[w.half(u.x,u.y)]===2).length;
    const rp=w.ramPoint(g),foot=b.units.filter(u=>u.team===0&&live(u)&&!u.s.range&&!u.hero).slice(0,4),hp0=foot.map(u=>u.hp);w.ram=true;for(const u of foot){u.x=rp.x;u.y=rp.y}const r0=w.ramHp;w.ramStep(.1);g.stone=0;W.stones(.01);
    ok(g.side===sd&&ov.length>0&&w.ramHp<r0&&foot.every((u,i)=>u.hp<hp0[i]),z.name+'\'s '+t.SIDE_N[sd]+' gate: stones from the '+ov.length+' over it ('+tp+' on its flanking tower\'s top, '+(ov.length-tp)+' on the walk beside it) on the ram and the '+foot.length+' at it');done()}}
  // ---- the inner ward a second ring (§11.12)
  {const z=ringBy(p=>(p.inners||[]).length&&p.gates.some(g=>g.side==='S'));if(!z)info('no ring with an inner ward');else{b=assault(z,'S');w=b.works;W=w.gar;const S=w.plan.S,Wd=w.wards[0],g=Wd&&Wd.g;
    const ws=Wd?Wd.walk.filter(i=>w.K[i]===1):[],st=w.stairs.filter(l=>l.ward),onW=W.sq.filter(q=>q.pts&&q.pts.some(p=>p.ward||p.top&&p.top.ward)&&W.live(q).length);
    ok(!!g&&ws.length>0&&ws.every(i=>{const m=w.mid(i%S,(i-i%S)/S);return w.high(m.x,m.y)})&&Wd.drums.every(d=>d.every(i=>w.K[i]===2))&&g.open&&g.tiles.every(i=>!w.K[i])&&st.length>0&&!onW.length&&w.secs.some(s=>s.ward),
     z.name+'\'s inner ward laid as a second ring: its walk ('+ws.length+' half tiles) raised, its '+Wd.drums.length+' drums\' tops, '+st.length+' stairs up from its court, its gate open; none of its men on it at the start');
    const q=W.sq.find(o=>o.kind==='tower'&&W.live(o).length),m=q&&W.live(q),mine=b.units.filter(u=>u.team===0&&live(u)&&!u.hero).slice(0,m?X.over*m.length+1:0),was=mine.map(u=>({x:u.x,y:u.y}));
    if(q){mine.forEach((u,i)=>{const o=q.pts[i%q.pts.length];u.x=o.x+(i%3-1)*4;u.y=o.y});W.fallen();mine.forEach((u,i)=>{u.x=was[i].x;u.y=was[i].y})}
    ok(!!q&&q.kind==='toWard','a tower\'s top on the curtain taken: its squad falls back toward the ward ('+(q&&q.kind)+')');
    let n=0;const up=!!q&&run(b,50,()=>{n++;return q.kind==='ward'&&W.live(q).some(u=>w.high(u.x,u.y)&&w.wardOf(w.half(u.x,u.y)))});ok(up&&q.pts.every(p=>p.ward||p.top&&p.top.ward),'by its court and up its stairs: its men on the ward\'s wall in '+(n/20).toFixed(1)+' s');
    const s=w.secs.filter(o=>!o.ward&&!o.down&&W.front.has(o.side)).sort((a,c)=>d(a,w.you)-d(c,w.you))[0],nl=w.lad.length;w.collapse(s);const lw=w.lad.filter(l=>l.ward);
    ok(lw.length>0&&lw.length<=X.ward.ladders*w.wards.length&&W.shutT!=null&&g.open,'the curtain broken: '+lw.length+' of your ladders against the ward\'s wall, its gate to shut in '+X.ward.shut+' s');
    let n2=0;const sh=run(b,30,()=>{n2++;return!g.open});ok(sh&&g.tiles.every(i=>w.K[i]===3)&&w.ramGate()===g&&!w.secs.some(o=>o.ward&&o===w.mark()),'its gate shut in '+(n2/20).toFixed(1)+' s; then the gate your ram works, never your engines\' mark');
    const rp=w.ramPoint(g),foot=b.units.filter(u=>u.team===0&&live(u)&&!u.s.range&&!u.hero).slice(0,4);w.ram=true;for(const u of foot){u.x=rp.x;u.y=rp.y}const h0=g.hp;w.ramStep(.5);
    ok(g.hp<h0,'your ram at the ward\'s gate breaks at it ('+Math.round(h0)+' → '+Math.round(g.hp)+')');
    const fl=w.flag,fh=w.half(fl.x,fl.y),inW=Wd.I.inside(fh%S,(fh-fh%S)/S),wi=w.wayIn(0);if(inW)ok(!!wi,'the banner behind it: your captain\'s groups inside the curtain to its ram or ladders ('+Math.round(wi.x)+','+Math.round(wi.y)+')');else info('the banner of '+z.name+' stands outside its ward');
    {let r=0,f=0;for(let i=0;i<5;i++){const t0=performance.now();w.reroute();r+=performance.now()-t0}for(let i=0;i<40;i++){const t0=performance.now();w.step(.05);f+=performance.now()-t0}
     info('the ward\'s cost: its gate shutting (the ways made again) '+(r/5).toFixed(1)+' ms once; the wall\'s rules and garrison '+(f/40).toFixed(2)+' ms a frame ('+b.units.length+' men)')}
    done()}}
  // ---- the straight wall's field (§11.13): the same garrison
  {t.TOWN_WALL.on=false;const z=t.TOWNS.find(z=>z.owner&&z.owner!=='player'&&z.walled()&&t.wallOf(z)>=2),fs=()=>{delete z.scar;z.gar=60;t.Timed.of(P,'hostile').extend(z.owner,60);Kit.world();Kit.goTo(z.x,z.y+60);P.siege={town:z.name,days:9};G.bes=z;G.mode='besiege';t.startAssault(z,'siege');const b=B();if(b&&b.ready)t.beginFight();b.works.engines.length=0;return b};
   const st=(b,s,f)=>{for(let i=0;i<s*20&&!b.over;i++){t.updateBattle(.05);if(f&&f())return true}return false};
   b=fs();w=b.works;W=w.gar;const cs=w.cs,H=t.SIEGE_ART.rise+w.L*t.SIEGE_ART.riseL,tw=W&&W.sq.filter(q=>q.kind==='tower').flatMap(q=>W.live(q));
   ok(w instanceof t.SiegeWorks&&W instanceof t.WallGarrison&&tw.length>0&&tw.every(u=>w.isTower(Math.floor(u.y/cs))&&w.high(u.x,u.y)&&w.zAt(u)===H),'the straight wall of '+z.name+': the same garrison ('+(W?W.sq.length:0)+' squads, '+(W?[...new Set(W.sq.map(q=>q.kind))].join(', '):'')+'), '+tw.length+' on its towers\' tops, drawn up on them');
   const wk=W.sq.filter(q=>q.kind==='walk'),men=wk.flatMap(q=>W.live(q)),secs=w.secs.filter(s=>!s.tower),by=new Set(men.map(u=>w.secAt(Math.floor(u.y/cs))));
   ok(men.length>0&&by.size===Math.min(secs.length,men.length),'every section of its walk manned before any has two: '+by.size+' of its '+secs.length+' by '+men.length+' men');
   const rm=W.sq.filter(q=>q.kind==='room').flatMap(q=>W.live(q)),rs=W.sq.filter(q=>q.kind==='reserve').flatMap(q=>W.live(q)),ln=W.sq.filter(q=>q.kind==='line').flatMap(q=>W.live(q)),ga=W.sq.filter(q=>q.kind==='gate').flatMap(q=>W.live(q));
   ok(rm.every(u=>u.residentHidden)&&w.slits().length===2*w.tops().length&&ga.length>0&&ln.length>0&&ln.every(u=>u.x>w.x1)&&rs.length>0&&rs.every(u=>u.x>w.x1),'its towers\' rooms ('+rm.length+' men, unseen, its '+w.slits().length+' slits manned after its walk and tops), over the gate '+ga.length+', the gate\'s line '+ln.length+' and a reserve of '+rs.length+' behind the wall');
   {const q=W.sq.find(o=>o.kind==='tower'&&W.live(o).length),u=W.live(q)[0],o=q.pts.find(p=>d(p,u)<1);kill(u);W.refill();const nu=W.live(q).find(v=>v.id!==u.id&&Math.abs(q.g.ax+v.sx-o.x)<.5&&Math.abs(q.g.ay+v.sy-o.y)<.5);let n=0;
    const got=!!nu&&st(b,60,()=>{n++;return d(nu,o)<6&&w.high(nu.x,nu.y)});ok(got,'a tower top\'s man slain: the reserve\'s nearest to his post, up the stairs and on it in '+(n/20).toFixed(1)+' s')}
   {const g=w.gates[0],rp=w.ramPoint(g),foot=b.units.filter(u=>u.team===0&&live(u)&&!u.s.range&&!u.hero).slice(0,4),hp0=foot.map(u=>u.hp);w.ram=true;for(const u of foot){u.x=rp.x;u.y=rp.y}const r0=w.ramHp;w.ramStep(.1);g.stone=0;W.stones(.01);
    ok(w.ramHp<r0&&foot.every((u,i)=>u.hp<hp0[i]),'stones from over its gate on the ram ('+Math.round(r0)+' → '+Math.round(w.ramHp)+') and the '+foot.length+' at it')}
   {const q=W.sq.find(o=>o.kind==='tower'&&W.live(o).length),s=q&&w.secs.find(o=>o.tower&&o.r0===q.home.tiles[0]),np=w.art?w.art.props.length:0;if(s){w.collapse(s);
    ok(s.down&&(!w.art||w.art.props.length===np-3)&&q.kind!=='tower','a tower brought down: its picture and its two slits\' gone, its men falling back ('+q.kind+')')}}
   done();X.field=false;b=fs();w=b.works;const T2=b.terrain;
   const ar=b.units.filter(u=>u.team!==0&&u.s.range);ok(!w.gar&&!w.manned&&w.towers.every(r=>T2.kind[r*T2.C+w.c0]===t.TKIND.rock)&&ar.length>0&&ar.every(u=>u.x>=w.x0&&u.x<w.x1),'WALL_GARRISON.field false: its own posting as before (its '+ar.length+' shooters along the walk), its towers rock');
   done();X.field=true;t.TOWN_WALL.on=true}
  // ---- WALL_GARRISON.on false: the ring's own posting, as before
  {X.on=false;b=assault();w=b.works;const on=b.units.filter(u=>u.team!==0&&live(u)&&w.high(u.x,u.y));
   ok(!w.gar&&on.length>0&&on.every(u=>w.K[w.half(u.x,u.y)]===1&&u.s.range)&&!w.doors&&w.allPosts().length===w.posts().length,'WALL_GARRISON.on false: no garrison of its own; its '+on.length+' shooters on the walk on your side as before, none on a tower\'s top');done();X.on=true}
 }finally{set(keep);t.Router.holdings();t.B=null}
 ok(!ERR.length,'no runtime errors'+(ERR.length?': '+ERR[0]:''));
});
