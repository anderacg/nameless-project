'use strict';
// Lines in the fight (doc/CASTLE_LINES_LEVELS_DESIGN.md §2.4, step T2; the owner, 2026-12-12: "Can we also have a design for
// multi-layered walls?", "Go"): a concentric castle's garrison holds its lines outermost first, a watch on its curtain and its
// strength on its main line from the start (WALL_GARRISON.lines.share); its curtain broken, your ladders go up against its main
// line and that line's gate shuts once its curtain's men are back on it (WALL_GARRISON.lines.wait at most); its main line broken, the same at its keep's ward; the
// ram works each line's gate in turn (RingWorks rows, linesDown). A lord's siege of it lasts longer and its defenders count
// stronger, a line beyond its main one (CastlePlan.extra, siegeDays; CASTLE_PLANS.lines days, power).
const LINES_FIGHT_WORLD='LINES 11';
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,P=t.P,X=t.WALL_GARRISON,K=t.CASTLE_PLANS.lines,B=()=>t.B,live=u=>u.hp>0&&!u.rout&&!u.left;
 const keep=[t.TOWN_WALL.on,t.FIELD_SIZES.on,t.TERRAIN.on,t.RING_FIGHT.on,X.on];
 try{
  t.TOWN_WALL.on=true;t.GATES.on=true;t.FIELD_SIZES.on=true;t.TERRAIN.on=true;t.RING_FIGHT.on=true;X.on=true;
  const R=t.genWorld(t.normSettings({preset:'custom',w:448,h:320,holdings:34,seed:LINES_FIGHT_WORLD}));Math.random=t.seeded(3);window.requestAnimationFrame=()=>0;t.forgeInstall(R);t.startGame('soldier',t.BGS.soldier);G.quietEvents=true;
  {const r=t.partyRoster(P);r.add('hum_foot',10);r.add('archer',4)}t.Router.holdings();
  const z=t.TOWNS.find(o=>(t.CastlePlan.fit(o)||{}).key==='G');ok(!!z,LINES_FIGHT_WORLD+': a concentric castle to storm ('+(z?z.name:'none')+')');if(!z)return;
  // ---- the world's: a lord's siege, the fight resolved
  {const o=t.TOWNS.find(o=>o!==z&&o.kind==='castle'&&t.wallOf(o)===t.wallOf(z)&&!t.CastlePlan.extra(o));
   ok(t.CastlePlan.extra(z)===1&&t.CastlePlan.siegeDays(z)===Math.ceil((2+t.wallOf(z))*K.days)&&(!o||t.CastlePlan.siegeDays(o)===2+t.wallOf(o)),
    'a lord\'s siege of it takes '+t.CastlePlan.siegeDays(z)+' days ('+K.days+' times as long a line beyond its main one); '+(o?o.name+', of the same walls and one line, '+t.CastlePlan.siegeDays(o):'no other castle of its walls'))}
  // ---- the assault, at its curtain's gate
  const p=t.TownWall.of(z).plan,g0=p.gates.find(g=>g.side===['N','E','S','W'][t.CastlePlan.fit(z).f])||p.gates[0],[ax,ay]=p.px(g0.x+g0.w/2,g0.y+g0.h/2),[ox,oy]=t.WG_OUT[g0.side];
  delete z.scar;z.gar=40;t.Timed.of(P,'hostile').extend(z.owner,60);Kit.world();Kit.goTo(ax+ox*56,ay+oy*56);P.siege={town:z.name,days:9};G.bes=z;G.mode='besiege';t.startAssault(z,'siege');Kit.engage();
  const b=B();b.auto=false;b.paused=false;b.works.engines.length=0;const w=b.works,W=w.gar,run=s=>{for(let i=0;i<s*20&&!b.over;i++)t.battleStep(.05)};
  const [M,I]=[w.rows[0]&&w.rows[0][0],w.rows[1]&&w.rows[1][0]],gM=M&&M.g,gI=I&&I.g,lineOf=u=>{const h=w.half(u.x,u.y),V=h>=0&&w.wardOf(h);return V?w.wards.indexOf(V):-1};
  ok(w.rows.length===2&&M&&M.I.main&&I&&!I.I.main&&I.I===p.inner,'its lines within the curtain, outermost first: its main line ('+(M&&M.I.pre)+'), then its keep\'s ward ('+(I&&I.I.pre)+')');
  {const sh=b.units.filter(u=>u.team!==0&&live(u)&&u.s.range&&w.high(u.x,u.y)),on=sh.filter(u=>lineOf(u)===w.wards.indexOf(M)),wq=W.sq.filter(q=>q.kind==='ward');
   info('shooters on the walls: '+sh.length+', '+on.length+' on its main line, '+sh.filter(u=>lineOf(u)<0).length+' on its curtain');
   ok(wq.length&&wq.every(q=>q.line===1&&q.inWard)&&on.length&&on.length>=sh.length*(X.lines.share[1]-.25),'its strength on its main line from the start: '+wq.length+' squads, '+on.length+' of its '+sh.length+' shooters on the walls ('+X.lines.share[1]+' its share)')}
  ok(gM&&gM.open&&gI&&gI.open&&w.linesDown()===0&&!w.lad.some(l=>l.ward),'its main line\'s gate and its keep\'s ward\'s open while its curtain stands, no ladder against them');
  // ---- the outer line no shelter from behind; the ram slow in the lists; your engines on the outermost line standing; shooting over
  {const s=w.secs.find(s=>!s.ward&&!s.down&&!s.tower&&w.high(s.x-s.nx*w.inset,s.y-s.ny*w.inset)),e=s&&{x:s.x-s.nx*w.inset,y:s.y-s.ny*w.inset,team:1},d=1.5*w.unit,
     inn=s&&{x:s.x-s.nx*d,y:s.y-s.ny*d},out=s&&{x:s.x+s.nx*d,y:s.y+s.ny*d};
   ok(s&&!w.high(inn.x,inn.y)&&w.cover(e,out)===t.SIEGE_WALL.cover&&w.cover(e,inn)===1,'a man on its curtain\'s walk: its parapet his cover from the country ('+t.SIEGE_WALL.cover+'), none from the lists behind him ('+(s?w.cover(e,inn):'-')+')')}
  ok(w.ramMul(gM)===X.lines.ram&&w.ramMul(gI)===1&&w.ramMul(W.gates[0])===1,'the ram at its main line\'s gate, in the lists, at '+X.lines.ram+' its pace; at its curtain\'s and its keep\'s ward\'s, whole');
  w.aim=null;{const m=w.mark();ok(m&&!m.ward,'your engines on its curtain while it stands')}
  {const a=b.units.find(u=>u.team!==0&&live(u)&&u.s.range&&lineOf(u)===w.wards.indexOf(M)),s=w.secs.find(s=>!s.ward&&!s.down);
   ok(a&&s&&!t.terrainBlocksView(a,{x:s.x,y:s.y}),'a shooter on its main line sees over its curtain to its walk (nothing between them stops a shot)')}
  // ---- its curtain broken: its gate rammed, every stretch and tower of it down (its men have nowhere on it to fall back to)
  const was=new Set(W.sq.filter(q=>q.pts&&!q.inWard&&W.live(q).length));
  {const g=W.gates[0];w.breach(g);for(const s of w.secs)if(!s.ward)w.collapse(s);run(X.ward.shut+3);
   ok(w.linesDown()===1&&W.down===1&&w.lad.some(l=>l.ward===M)&&!w.lad.some(l=>l.ward===I),'its curtain broken: your ladders against its main line ('+w.lad.filter(l=>l.ward===M).length+'), none yet against its keep\'s ward');
   const back=[...was].filter(q=>q.line===1&&q.toL===w.rows[0]);let sec=0;while(gM.open&&sec<X.lines.wait+3){run(1);sec++}
   {const m=w.mark();ok(m&&m.ward===M,'your engines turn to its main line once its curtain is broken')}
   ok(!gM.open&&gI.open&&w.ramGate()===gM,'its main line\'s gate shut behind its men ('+sec+' s on), its keep\'s ward\'s still open; the ram turns to the main gate');
   run(15);const up=back.flatMap(q=>W.live(q)).filter(u=>w.high(u.x,u.y)&&lineOf(u)===w.wards.indexOf(M));
   ok(was.size&&back.length===[...was].filter(q=>W.live(q).length).length&&up.length>0,'its curtain\'s men fall back to its main line, not its keep\'s ward: '+back.length+' of '+was.size+' squads, '+up.length+' men up on it')}
  // ---- its main line broken: its gate rammed
  {w.breach(gM);run(X.ward.shut+3);
   ok(w.linesDown()===2&&W.down===2&&w.lad.some(l=>l.ward===I),'its main gate broken: your ladders against its keep\'s ward ('+w.lad.filter(l=>l.ward===I).length+')');
   let sec=0;while(gI.open&&sec<X.lines.wait+3){run(1);sec++}
   ok(!gI.open&&w.ramGate()===gI,'its keep\'s ward\'s gate shut ('+sec+' s on), the ram on it');
   {const m=w.mark();ok(m&&m.ward===I,'your engines on its keep\'s ward once its main line is broken')}
   const wm=W.sq.filter(q=>q.line===2);ok(W.sq.filter(q=>q.kind==='ward'||q.line).length>0,'squads on its lines: '+W.sq.filter(q=>q.line===1).length+' on its main line, '+wm.length+' gone back to its keep\'s ward')}
  t.B=null;t.fieldDone();P.siege=null;Kit.world();
 }finally{[t.TOWN_WALL.on,t.FIELD_SIZES.on,t.TERRAIN.on,t.RING_FIGHT.on,X.on]=keep}
});
