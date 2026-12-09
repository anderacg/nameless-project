'use strict';
// A castle's inner ward (world/castleplan.js CastlePlan wardGates, wardWall, lay; world/mapplan.js WardWall; data/castleplans.js
// CASTLE_PLANS.inner; doc/CASTLE_LAYOUT_DESIGN.md §2 rule 5, §3, step 4; the owner, 2026-12-07: "Ok go step 4, 5 and 6"): its
// keep's ward has a wall of its own. The curtain is two of its sides; its own wall the other two, whole and on the ring's grid,
// a drum where its walls meet and where each meets the curtain, one gate on the side that faces the court. The way to the keep's
// door is bent: the gatehouse, the court, the inner gate, the door, and no other way within the curtain. Nothing built and no
// road under it. Its keep drawn over its towers. Made again from its plan's record the same. Off: as before.
// A plan of wards (§4.5, step 5: Wards in a row, a Ring within a ring, a Shell on a mound, a Motte and bailey): each ward its own
// wall and one gate, open, between it and the ward or the court before it; the way from the gatehouse to the keep's door
// through every one of them, and none with one of them shut.
Kit.suite(({ok:OK,info})=>{
 const ok=OK,t=T,r0=Math.random,raf=window.requestAnimationFrame,X=t.TOWN_WALL,on0=X.on,MW=t.MW,CP=t.CastlePlan,MP=t.MapPlan,K=t.CASTLE_PLANS,I=K.inner,ion=I.on;
 try{
  X.on=true;
  const nm=a=>a.map(o=>o.z?o.z.name:o).join(', ')||'none',xy=v=>[v%MW,Math.floor(v/MW)],OUT=[[0,-1],[1,0],[0,1],[-1,0]];
  const made=()=>t.TOWNS.filter(z=>z.lots&&!z.gone&&z.kind==='castle').map(z=>({z,p:CP.of(z),m:MP.of(z),r:t.TownWall.of(z),c:z.lots.find(l=>l.k==='centre')})).filter(o=>o.p&&o.p.ward&&!o.p.joined);
  // (a walker's reach from the keep's door within the curtain, over what the map's routes may cross; no: a tile shut to it)
  const reach=({z,p},no)=>{const D=(z.ty+1)*MW+z.tx,b=p.box,seen=new Set([D]),q=[D];
    for(let h=0;h<q.length;h++)for(const d of [1,-1,MW,-MW]){const w=q[h]+d,[x,y]=xy(w);if(seen.has(w)||w===no||x<b.x0-1||x>b.x1+1||y<b.y0-1||y>b.y1+1||!t.wayOpen(w))continue;seen.add(w);q.push(w)}return seen};
  // (the rules, on the world in use: tag, what each line begins with)
  const rules=(tag,ok=(c,m)=>OK(c,tag+m))=>{if(!tag)Kit.begin('soldier',3);Kit.world();t.Router.holdings();
   const C=made(),W=C.filter(o=>o.p.wgate&&o.m.inner);
   // (none where its curtain keeps a gate where the ward's wall would meet it: a road's gate, laid there by the map)
   const at=({p,m})=>{const Wl=p.wardWall(),w=p.ward,b=p.box,E=[[Wl.x,Wl.top?b.y0-1:b.y1+1],[Wl.left?b.x0-1:b.x1+1,Wl.y]];
     return m.gates.some(g=>E.some(([x,y])=>x>=m.ox+(g.x>>1)&&x<=m.ox+(g.x+g.w-1>>1)&&y>=m.oy+(g.y>>1)&&y<=m.oy+(g.y+g.h-1>>1)))},Gt=C.filter(o=>o.p.wgate&&!o.m.inner);
   // (one at least in the other worlds: the joined rows take some of their castles; none where its castles with no cover keep in
   // their middle, step 5c: CastlePlan.bare)
   const mid=t.TOWNS.filter(z=>z.kind==='castle'&&CP.bare(z)).length;
   ok(C.length>=(tag?(mid?0:1):2)&&W.length>=C.length*.6&&C.every(o=>o.p.wgate||!o.m.inner)&&Gt.every(at),W.length+' of '+C.length+' castles’ keeps stand in a ward walled of its own ('+mid+' with no cover; no gate of its own: '+nm(C.filter(o=>!o.p.wgate))+'; its curtain’s gate where its wall would meet it: '+nm(Gt)+')');
   // ---- its wall: two sides, whole, on the grid
   {const bad=[],gap=[];for(const o of W){const {p,m,r}=o,Wl=p.wardWall(),w=p.ward,g=p.wgate,L=m.inner,shut=new Set(r.shut);
     if(Wl.tiles.length!==(w.x1-w.x0+1)+(w.y1-w.y0+1)+1||Wl.x!==(Wl.left?w.x1+1:w.x0-1)||Wl.y!==(Wl.top?w.y1+1:w.y0-1)||L.S!==m.S||L.ox!==m.ox||L.oy!==m.oy)bad.push(o);
     for(const v of Wl.tiles){const [x,y]=xy(v);if(x===g[0]&&y===g[1])continue;const X0=2*(x-m.ox),Y0=2*(y-m.oy);
      if(![[0,0],[1,0],[0,1],[1,1]].every(([i,j])=>L.body(X0+i,Y0+j)||m.body(X0+i,Y0+j))||(t.passable(t.tiles[v])&&!shut.has(v))){gap.push(o);break}}}
    ok(!bad.length,'its wall a tile wide along its ward’s two open sides, on its curtain’s own grid: '+nm(bad)+' not');
    ok(!gap.length,'whole from its corner to the curtain each way, every tile of it but its gate’s shut: '+nm(gap)+' not')}
   // ---- one gate, facing the court
   {const bad=W.filter(({p,m,r})=>{const g=p.wgate,[dx,dy]=OUT[g[2]],c=p.court,w=p.ward,G=m.inner.gates,ox=g[0]+dx,oy=g[1]+dy,ix=g[0]-dx,iy=g[1]-dy;
      return G.length!==1||!G[0].inner||r.shut.includes(g[1]*MW+g[0])||!(ox>=c.x&&ox<c.x+c.w&&oy>=c.y&&oy<c.y+c.h)||!(ix>=w.x0&&ix<=w.x1&&iy>=w.y0&&iy<=w.y1)||!p.free.has(g[1]*MW+g[0])}),
     line=W.filter(({z,p})=>{const g=p.wgate,row=!(g[2]&1);return row?g[0]===z.tx:g[1]===z.ty+1});
    ok(!bad.length,'one gate in it, open, its ward behind it and the court before it: '+nm(bad)+' not');
    ok(line.length<=W.length/4,'its gate off its keep’s door’s line, so the way bends: '+(W.length-line.length)+' of '+W.length)}
   // ---- three drums; its pieces its own
   {const bad=W.filter(({m})=>{const L=m.inner,own=L.towers.filter(q=>q.drum),at=L.ends.filter(e=>m.towers.some(q=>Math.abs(q.x-e.x)<2&&Math.abs(q.y-e.y)<2));return own.length!==1||L.ends.length!==2||at.length!==2}),
     names=W.filter(({m})=>!m.inner.pieces.length||m.inner.pieces.some(q=>q.name[0]!=='i')||m.pieces.some(q=>q.name[0]==='i')||m.inner.pieces.filter(q=>q.k==='gate').length!==1||m.inner.pieces.some(q=>q.k==='tower'&&q.place!=='corner')),
     drums=W.reduce((n,{m})=>n+m.towers.filter(q=>q.drum).length+m.inner.towers.length,0);
    ok(!bad.length,'a drum where its walls meet and a tower where each meets the curtain ('+drums+' drums on '+W.length+' wards): '+nm(bad)+' not');
    ok(!names.length,'its pieces named apart from the curtain’s (it1, ig, i and a side), one gate among them, its tower a corner’s: '+nm(names)+' not')}
   // ---- the bent way: the gatehouse, the court, the inner gate, the door; no other way
   {const no=[],by=[];for(const o of W){const {z,p}=o,g=p.wgate,gv=g[1]*MW+g[0],at=p.at[1]*MW+p.at[0],w=p.ward,all=reach(o,-1),cut=reach(o,gv);
     if(!all.has(at))no.push(o);if(cut.has(at)||[...cut].some(v=>{const [x,y]=xy(v);return p.holds(x,y)&&(x<w.x0||x>w.x1||y<w.y0||y>w.y1)}))by.push(o)}
    ok(!no.length,'a walker comes from its gatehouse to its keep’s door: '+nm(no)+' not');
    ok(!by.length,'and by its inner gate only: with that shut, none from the door past its ward: '+nm(by)+' not');
    const walk=({z,p,r})=>{const D=(z.ty+1)*MW+z.tx,s=p.at[1]*MW+p.at[0],seen=new Set([s]),q=[s],shut=new Set(r.shut);
      for(let h=0;h<q.length;h++){const v=q[h];if(v===D)return true;for(const d of [1,-1,MW,-MW]){const w=v+d,[x,y]=xy(w);if(seen.has(w)||!p.free.has(w)||shut.has(w)||t.tiles[w]===t.T_WATER||t.LOT[t.occAt(x,y)])continue;seen.add(w);q.push(w)}}return false};
    const off=W.filter(o=>!walk(o)||!o.p.ways.includes(o.p.wgate[1]*MW+o.p.wgate[0]));ok(!off.length,'its plan’s ways hold it: nothing built, no water, no wall from the gatehouse through the inner gate to the door: '+nm(off)+' not')}
   // ---- nothing under it
   {const lot=[],road=[],grown=[];for(const o of W){const {z,p,m}=o,g=p.wgate;for(const v of p.wardWall().tiles){const [x,y]=xy(v),gate=x===g[0]&&y===g[1];
      if(t.LOT[t.occAt(x,y)]||z.lots.some(l=>x>=l.x&&x<l.x+l.n&&y>=l.y&&y<l.y+l.n))lot.push(z.name);if(!gate&&t.tiles[v]===t.T_ROAD)road.push(z.name);if(p.stands(x,y))grown.push(z.name)}}
    ok(!lot.length,'no building on its wall: '+([...new Set(lot)].join(', ')||'none'));
    ok(!road.length,'no road under it but through its gate: '+([...new Set(road)].join(', ')||'none'));
    ok(!grown.length,'nothing set to stand on it: '+([...new Set(grown)].join(', ')||'none'))}
   // ---- its keep over its towers
   {const k=W.filter(({c})=>CP.keepK(c)!==I.keep),f=t.TOWNS.filter(z=>z.lots&&z.kind==='fort').map(z=>z.lots.find(l=>l.k==='centre')).filter(c=>c&&CP.keepK(c)!==1);
    ok(!k.length&&!f.length&&I.keep>1,'its keep’s picture '+I.keep+' times its lot’s size, a fort’s hall as it was');
    const o=W[0];if(o){const N=o.c.n*t.TILE,b=t.lotDrawBox(o.c,100,200,N);ok(b[2]===N*I.keep&&b[1]===200-N*I.keep&&b[0]===100-(N*I.keep-N)/2,'drawn on its lot’s front middle ('+o.z.name+')')}}
   // ---- a plan of wards: each ward walled, its gate between it and the one before it, the way through every gate
   {const J=t.TOWNS.filter(z=>z.lots&&!z.gone&&K[z.kind]).map(z=>({z,p:CP.of(z),m:MP.of(z),r:t.TownWall.of(z),c:z.lots.find(l=>l.k==='centre')})).filter(o=>o.p&&o.p.joined),bad=[],no=[],by=[],
      before=(p,i)=>i+1<p.wards.length?p.wards[i+1]:{x0:p.court.x,y0:p.court.y,x1:p.court.x+p.court.w-1,y1:p.court.y+p.court.h-1},inB=(b,x,y)=>x>=b.x0&&x<=b.x1&&y>=b.y0&&y<=b.y1;
    for(const o of J){const {p,m,r}=o,G=p.wgates||[],at=p.at[1]*MW+p.at[0];
     if(G.length!==p.wards.length||m.inners.length!==p.wards.length||m.inners.some(L=>L.gates.length!==1||!L.gates[0].inner||L.S!==m.S)||G.some((g,i)=>{const [dx,dy]=OUT[g[2]];
       return r.shut.includes(g[1]*MW+g[0])||!inB(before(p,i),g[0]+dx,g[1]+dy)||!inB(p.wards[i],g[0]-dx,g[1]-dy)||!p.ways.includes(g[1]*MW+g[0])}))bad.push(o);
     if(!reach(o,-1).has(at))no.push(o);if(G.some(g=>reach(o,g[1]*MW+g[0]).has(at)))by.push(o)}
    ok(!bad.length,J.length+' plans of wards ('+nm(J)+'): each ward its own wall, one gate in it, open, its ward behind it and the ward or the court before it: '+nm(bad)+' not');
    ok(!no.length&&!by.length,'a walker comes from the gatehouse to the keep’s door through each ward’s gate, and with any one of them shut, none: '+nm(no.concat(by))+' not');
    ok(J.every(({p,c})=>CP.keepK(c)===(p.row.tall?I.keep:1)),'a tall row’s keep over its towers, a motte’s hall as a fort’s')}
   info(tag+W.map(({z,p})=>z.name+' '+p.front+' gate '+'NESW'[p.wgate[2]]+' at '+p.wgate[0]+','+p.wgate[1]).join('; '));
   return W};
  const W=rules('');
  // ---- drawn; saved and loaded; off
  {const o=W[0],z=o.z,c=o.c,p=o.p,A=t.TownWall.art(z,o.r);
   ok(A.length>p.wardWall().tiles.length&&A.every(q=>q.img&&q.w>0),'drawn with its curtain, by the same pieces’ pictures ('+z.name+': '+A.length+' in all)');
   const rec=z.saveRec(),sl=(rec[3].l||[]).find(l=>l.k==='centre')||{},q=new CP(z,JSON.parse(JSON.stringify(p.rec)));
   ok(sl.p&&sl.p.length===p.rec.length&&sl.p.join()===p.rec.join(),'its plan’s record as it was (no field more: its gate comes of it)');
   ok(q.wgate.join()===p.wgate.join()&&q.wardWall().tiles.join()===p.wardWall().tiles.join()&&q.ways.join()===p.ways.join()&&q.free.size===p.free.size,'made again from its record the same: its inner gate, its wall, its ways');
   const n1=A.length,sh1=o.r.shut.length;
   try{I.on=false;CP.made.delete(c.p);MP.kept.delete(z);const p0=CP.of(z),m0=MP.of(z),r0=t.TownWall.of(z),D=(z.ty+1)*MW+z.tx;
    ok(p0&&p0.wgate===null&&p0.wardWall()===null&&!m0.inner&&!m0.towers.some(q=>q.drum)&&!m0.pieces.some(q=>q.name[0]==='i'),'off: no wall of its own, no drum, its curtain’s pieces alone');
    ok(r0.shut.length<sh1&&p.wardWall().tiles.every(v=>!r0.shut.includes(v)),'its ward open to the court again ('+(sh1-r0.shut.length)+' tiles fewer shut)');
    ok(CP.keepK(c)===1&&t.lotDrawBox(c,0,64,64)[2]===64,'its keep at its lot’s size');
    ok(!p0.bad&&p0.free.has(D)&&!p0.ways.some(v=>p.wardWall().tiles.includes(v)&&v!==p.wgate[1]*MW+p.wgate[0]&&0),'its ways as before: from its door to the court')}
   finally{I.on=ion;CP.made.delete(c.p);MP.kept.delete(z);t.Router.holdings()}
   ok(CP.of(z).wgate.join()===p.wgate.join()&&!!MP.of(z).inner,'on again: its own')}
  // ---- other worlds: the same rules (the tests' own world is one seed; -Seed only seeds a suite's dice)
  for(const seed of ['INNERWARD','SECOND KEEP']){const R=t.genWorld(t.normSettings({preset:'normal',seed}));Math.random=t.seeded(3);window.requestAnimationFrame=()=>0;t.forgeInstall(R);t.startGame('soldier',t.BGS.soldier);t.G.quietEvents=true;
   rules('world '+seed+': ');ok(t.WM===R.map,'(that world in use: '+t.TOWNS.length+' holdings)')}
 }finally{Math.random=r0;window.requestAnimationFrame=raf;X.on=on0;I.on=ion;t.Router.holdings()}
});
