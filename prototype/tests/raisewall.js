'use strict';
// Raise an outer wall (doc/CASTLE_LINES_LEVELS_DESIGN.md §2.3, step T5; the owner, 2026-12-12: "Go repair and start 5", and,
// asked whether to bend the room rule, "Keep the design"): a castle of yours of stone walls or better and one line may have an
// outer wall raised round it from its estate, where the ground round it is clear: its walls become its main line, bare lists
// and a new curtain round them (CastlePlan.raised, raise; CASTLE_PLANS.lines.raise), its old gate its main gate, the new one
// out of line with it; its roads led round to the new gate; a lord's siege of it then longer. Few castles have the room on a
// generated world (their backs to rock or water, their works by their walls), so here the room is made for one.
Kit.suite(({ok,info})=>{const t=T,G=t.G,P=t.P,R=t.CASTLE_PLANS.lines.raise,MW=t.MW;
 try{
  t.TOWN_WALL.on=true;t.GATES.on=true;Kit.begin('soldier',1);Kit.clear();Kit.world();G.quietEvents=true;
  // ---- world 1 as it stands: each castle says why it may not
  const C=t.TOWNS.filter(z=>z.kind==='castle'),W=C.map(z=>[z,t.CastlePlan.raised(z)]);
  info(W.map(([z,r])=>z.name+': '+(r.rec?'room':r.why)).join(', '));
  ok(W.every(([,r])=>r.rec||['none','room','gate','wall','raised'].includes(r.why)),'every castle of world 1 says whether it may raise an outer wall');
  {const z=C.find(z=>t.CastlePlan.of(z)),w=z.wall;z.wall=1;const r=t.CastlePlan.raised(z);z.wall=w;ok(r.why==='wall','a castle of a palisade may not ('+z.name+': '+r.why+')')}
  // ---- the room made for one: the castle with the least in the way, its lots there pulled down and its land made open
  const cand=C.map(z=>{const p=t.CastlePlan.of(z);if(!p||!p.box||p.main||t.MapPlan.moatOf(z))return null;const m=t.CastlePlan.raiseRoom(z,p);
    return m.walls||m.edge||m.land.some(i=>t.MapPlan.bridges()[i])?null:{z,p,m,n:m.land.length+m.lots.length}}).filter(Boolean).sort((a,b)=>a.n-b.n);
  ok(cand.length>0,'a castle to raise one round: '+(cand[0]?cand[0].z.name+' (row '+cand[0].p.key+', '+cand[0].m.lots.length+' tiles of lots and '+cand[0].m.land.length+' of rock or water in the way)':'none'));if(!cand.length)return;
  const {z,p:P0}=cand[0],gone=new Set(cand[0].m.lots.map(i=>t.LOT[t.OCC[i]]).filter(Boolean));
  for(const l of gone)t.Layout.of(t.townBy(l.town)).drop(l);for(const i of cand[0].m.land){t.tiles[i]=t.T_OPEN;t.DEP_AT[i]=-1}
  const r=t.CastlePlan.raised(z);ok(!!r.rec,'with the room made, '+z.name+' may raise one ('+(r.rec?'yes':r.why)+')');if(!r.rec)return;
  // ---- the plan raised: its old box its main line's, lists all round, the gate out of line
  {const N=r.plan,b=P0.box,M=N.main,[gx,gy]=P0.at,mg=N.mgate,ns=!(N.f&1),along=ns?Math.abs(N.at[0]-gx):Math.abs(N.at[1]-gy);
   ok(M&&M.x0===b.x0&&M.y0===b.y0&&M.x1===b.x1&&M.y1===b.y1&&N.box.x0===b.x0-R.lists-1&&N.box.y1===b.y1+R.lists+1,'its walls become its main line, its new curtain '+(R.lists+1)+' tiles out all round ('+R.lists+' of lists)');
   ok(mg&&mg[0]===gx&&mg[1]===gy&&along>=t.CASTLE_PLANS.lines.turn,'its old gate is its main gate, the new one '+along+' tiles along from it (out of line: '+t.CASTLE_PLANS.lines.turn+' at least)');
   ok(N.court.x===P0.court.x&&N.court.y===P0.court.y&&N.court.w===P0.court.w&&N.court.h===P0.court.h,'its court as it was')}
  // ---- your estate: the row and its cost
  z.owner='player';t.ensureEcon(z);const c=t.linesCost(z);P.gold=c.gold+50;for(const g in c.mats)z.stock[g]=(z.stock[g]||0)+c.mats[g];z.work=null;
  {const h=t.estateRow(z,'wall');ok(/Outer wall: None/.test(h)&&/Raise an outer wall /.test(h)&&!/data-arg="lines"[^>]*disabled/.test(h),'its estate offers it: "Raise an outer wall '+c.gold+'g" ('+Math.round(R.cost*100)+'% of its walls\' '+t.WALL_COST[t.wallOf(z)]+'g)')}
  const days0=t.CastlePlan.siegeDays(z),g0=P.gold;t.buildAct(z,'lines');
  ok(z.work&&z.work.k==='lines'&&P.gold===g0-c.gold,'the masons start: '+(z.work?z.work.k:'nothing')+', '+(g0-P.gold)+'g paid');
  ok(/an outer wall/.test(t.busyWith(z.work)),'its estate says the builders are busy with an outer wall');
  z.work.done=G.day;t.Buildings.of(z).finish();
  const N=t.CastlePlan.of(z),p=t.TownWall.of(z).plan;
  ok(N&&N.main&&t.CastlePlan.extra(z)===1&&p.lines.some(I=>I.main),'done: its plan has its main line, the map lays it ('+p.lines.length+' lines within its curtain)');
  ok(t.CastlePlan.siegeDays(z)===Math.ceil(days0*t.CASTLE_PLANS.lines.days)||t.CastlePlan.siegeDays(z)>days0,'a lord\'s siege of it takes '+t.CastlePlan.siegeDays(z)+' days (was '+days0+')');
  {const h=t.estateRow(z,'wall');ok(/Outer wall: Raised/.test(h)&&!/Raise an outer wall /.test(h),'its estate says it is raised, and offers no other')}
  // (the lists bare; its curtain's gate kept, a road to it)
  {const L=N.listTiles(),lot=L.filter(v=>t.OCC[v]>0);ok(L.length>0&&!lot.length,'its lists hold no building ('+L.length+' tiles)')}
  {const g=p.gates.find(g=>{for(let y=g.y;y<g.y+g.h;y++)for(let x=g.x;x<g.x+g.w;x++)if(p.tile(x,y)===N.at[1]*MW+N.at[0])return true;return false});
   const rd=t.MapPlan.roads(),[ox,oy]=t.CastlePlan.OUT[N.f],near=[1,2,3,4].some(q=>rd[(N.at[1]+oy*q)*MW+N.at[0]+ox*q]);
   ok(!!g&&near,'its new curtain\'s gate stands where its plan put it, a road led to it')}
  // ---- saved and loaded: the same plan
  {const rec=JSON.stringify(N.rec);G.mode='world';t.hidePanel();t.saveGame(true,'quick');t.loadGame('quick');const z2=t.townBy(z.name),N2=t.CastlePlan.of(z2);
   ok(N2&&N2.main&&JSON.stringify(N2.rec)===rec&&t.CastlePlan.extra(z2)===1,'saved and loaded, it keeps its outer wall')}
 }finally{}
});
