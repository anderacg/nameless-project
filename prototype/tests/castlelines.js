'use strict';
// Lines of wall (doc/CASTLE_LINES_LEVELS_DESIGN.md §2, step T1; the owner, 2026-12-12: "Can we also have a design for multi-layered
// walls?", "Go with recommendations"): a ward's own wall is one of a plan's lines (WallLine, its old name WardWall kept; p.lines,
// p.inners kept); a concentric castle (CASTLE_PLANS castle G), its realm's seat's alone, has three: its curtain the outer line, low
// (DEFENCES.kits outer: mantle walls, half towers), its main line a whole circuit within the bare lists, its keep's ward at a corner
// of it; each line inward a step higher; each line's gate out of line with the one before it, the way in round the lists.
// (a world the test world's size whose Vale seat is one: 3 in 20 such worlds have one (LINES 11, 15, 29 of LINES 11 to 30))
const LINES_WORLD='LINES 11';
Kit.suite(({ok,info})=>{const t=T,K=t.CASTLE_PLANS,X=K.lines;
 try{
  t.TOWN_WALL.on=true;t.GATES.on=true;Kit.begin('soldier',1);Kit.clear();Kit.world();
  // ---- the refactor: every ring's lines are WallLines, its inners the same list, its inner the first
  {const W=t.TOWNS.filter(z=>t.wallOf(z)>0&&t.TownWall.of(z)),bad=[];let n=0;
   for(const z of W){const p=t.TownWall.of(z).plan;n+=p.lines.length;if(p.lines!==p.inners||p.inner!==(p.lines[0]||null)||p.lines.some(I=>!(I instanceof t.WallLine)))bad.push(z.name)}
   ok(t.WardWall===t.WallLine&&!bad.length&&n>0,'a ward\'s own wall is a WallLine (WardWall its old name), a plan\'s lines its inners ('+n+' on '+W.length+' rings of world 1)'+(bad.length?': '+bad.join(', '):''))}
  // ---- the seat: one a realm at most, its realm's castle of great walls nearest its capital, the Vale Crown's (CASTLE_PLANS.lines folk)
  const seats=()=>{const s=t.TOWNS.filter(z=>t.CastlePlan.seat(z)),by={};for(const z of s)by[t.HOME[z.name]]=(by[t.HOME[z.name]]||0)+1;return{s,by}};
  {const {s,by}=seats(),bad=s.filter(z=>!X.folk.includes(t.holdingCulture(z))||t.wallOf(z)<3||z.kind!=='castle');
   ok(Object.values(by).every(n=>n===1)&&!bad.length,'world 1\'s seats: '+(s.map(z=>z.name).join(', ')||'none')+', one a realm at most, a castle of great walls of the folk named')}
  {const g=t.TOWNS.filter(z=>(t.CastlePlan.fit(z)||{}).key==='G');ok(g.every(z=>t.CastlePlan.seat(z)),'a concentric castle stands only at a seat (world 1: '+(g.map(z=>z.name).join(', ')||'none: Wardenhall\'s ground has no room for one')+')')}
  // ---- a world with one
  const R=t.genWorld(t.normSettings({preset:'custom',w:448,h:320,holdings:34,seed:LINES_WORLD}));Math.random=t.seeded(3);window.requestAnimationFrame=()=>0;t.forgeInstall(R);t.startGame('soldier',t.BGS.soldier);t.G.quietEvents=true;
  const z=t.TOWNS.find(z=>(t.CastlePlan.fit(z)||{}).key==='G');ok(!!z,LINES_WORLD+': its Vale seat is a concentric castle ('+(z?z.name:'none')+')');if(!z)return;
  const P=t.CastlePlan.fit(z),p=t.TownWall.of(z).plan,M=P.main,b=P.box,S=p.S,[I0,I1]=p.lines;
  {const {by}=seats();ok(Object.values(by).every(n=>n===1)&&t.TOWNS.filter(o=>(t.CastlePlan.fit(o)||{}).key==='G').length===1,'one concentric castle in the world, at its realm\'s seat')}
  info(z.name+': box '+(b.x1-b.x0+1)+' x '+(b.y1-b.y0+1)+', lists '+P.lists+', main '+(M.x1-M.x0+1)+' x '+(M.y1-M.y0+1)+', gate '+P.at+', main gate '+P.mgate+', ward gate '+P.wgate);
  ok(P.lists>=K.castle.G.lists[0]&&P.lists<=K.castle.G.lists[1]&&M.x0===b.x0+P.lists+1&&M.x1===b.x1-P.lists-1&&M.y0===b.y0+P.lists+1&&M.y1===b.y1-P.lists-1,'its lists '+P.lists+' tiles across, its main line past them all round');
  // (three lines, X.most at most, everywhere)
  {const most=t.TOWNS.reduce((a,o)=>{const r=t.TownWall.of(o);return Math.max(a,r?1+r.plan.lines.length:0)},0);
   ok(p.lines.length===2&&most<=X.most,'three lines: its curtain, its main line, its keep\'s ward\'s; no holding more than '+X.most+' ('+most+')')}
  // (the curtain the outer line: low, half towers)
  {const rows=p.pieces.map(q=>[q.k,p.def.type(q)]),w=rows.filter(r=>r[0]==='wall'),tw=rows.filter(r=>r[0]==='tower'),R0=p.def.wallRow({k:'wall'}),R1=I1.def.wallRow({k:'wall'});
   ok(p.def.kit===t.DEFENCES.kits.outer&&w.length&&w.every(r=>r[1]==='mantle')&&tw.length&&tw.every(r=>r[1]==='half'),'its curtain is the outer line: '+w.length+' stretches of outer wall, '+tw.length+' half towers');
   ok(R0.z<R1.z&&R1.z<I0.def.wallRow({k:'wall'}).z&&I1.def.rise===K.inner.rise&&I0.def.rise===2*K.inner.rise,'each line inward stands higher: walks at '+R0.z+', '+R1.z+', '+I0.def.wallRow({k:'wall'}).z+' px')}
  // (its main line a whole circuit, its gate the one way through; its keep's ward's wall ends on it, a drum there)
  {const per=2*(I1.rim.x1-I1.rim.x0)+2*(I1.rim.y1-I1.rim.y0);let n=0;for(let i=0;i<S*S;i++)if(I1.full[i])n++;
   ok(I1.main&&I1.pre==='i2'&&!I1.ends.length&&n===per-2&&I1.gates.length===1,'its main line is a whole circuit, open only at its gate ('+n+' of '+per+' half tiles)');
   ok(I1.towers.length>=4+2&&I0.ends.length===2&&I0.ends.every(e=>I1.ring[e.y*S+e.x]&&I1.towers.some(q=>q.drum&&Math.abs(q.x-e.x)<2&&Math.abs(q.y-e.y)<2)),'its keep\'s ward\'s wall ends on it twice, a drum of its own at each; '+I1.towers.length+' towers on it')}
  // (gates out of line)
  {const f=P.f,ns=!(f&1),[gx,gy]=P.at,[mx,my,ms]=P.mgate,[wx,wy]=P.wgate,a=ms===f?Math.abs(ns?mx-gx:my-gy):Infinity;
   ok(a>=X.turn,'its main line\'s gate is out of line with its curtain\'s ('+(a===Infinity?'on the next side round':a+' tiles along')+')');
   ok(ns?wx!==mx:wy!==my,'its keep\'s ward\'s gate is out of line with its main line\'s')}
  // (the way in: from its gate round the lists, through each line's gate, to its keep's door)
  {const W=new Set(P.ways),C=P.court,door=(z.ty+1)*t.MW+z.tx,at=g=>g[1]*t.MW+g[0],seen=new Set([at(P.at)]),q=[at(P.at)];
   for(let y=C.y;y<C.y+C.h;y++)for(let x=C.x;x<C.x+C.w;x++)W.add(y*t.MW+x);
   for(let h=0;h<q.length;h++){const v=q[h];for(const d of [1,-1,t.MW,-t.MW])if(W.has(v+d)&&!seen.has(v+d)){seen.add(v+d);q.push(v+d)}}
   ok(seen.has(at(P.mgate))&&seen.has(at(P.wgate))&&(seen.has(door)||[1,-1,t.MW,-t.MW].some(d=>seen.has(door+d))),'its way runs from its gate round the lists through its main line\'s gate, over its court, through its ward\'s gate to its keep\'s door ('+P.ways.length+' tiles of way)');
   const shut=new Set(t.TownWall.of(z).shut);ok(!shut.has(at(P.mgate))&&!shut.has(at(P.wgate))&&I1.shut.every(v=>shut.has(v)),'on the map its main line shuts its tiles, its gate left open')}
  // (the lists bare: no building, nothing grows there)
  {const lot=(z.lots||[]).filter(l=>{for(let y=l.y;y<l.y+l.n;y++)for(let x=l.x;x<l.x+l.n;x++)if(P.inLists(x,y))return true;return false}),L=P.listTiles(),marks=[];
   t.TownWall.picOf(z,(x,y,w,h)=>marks.push([x,y,w,h]));const T0=t.TILE,bare=L.filter(v=>{const x=(v%t.MW+.5)*T0,y=(Math.floor(v/t.MW)+.5)*T0;return marks.some(m=>x>=m[0]&&x<m[0]+m[2]&&y>=m[1]&&y<m[1]+m[3])}).length;
   ok(!lot.length&&L.length&&bare===L.length,'its lists hold no building ('+lot.map(l=>l.k).join(', ')+') and nothing grows on them ('+bare+' of '+L.length+' tiles kept bare)')}
  // ---- the walked town (T2): every line in it as on the map, each drawn; a half tower's top open toward its castle
  {const G=t.G,TL=t.TILE,walk=o=>{G.mode='world';G.modal=false;t.hidePanel();G.lastTown=null;t.P.x=o.x;t.P.y=o.y;t.enterTown(o);t.enterScene(o);t.sceneCv(G.scene);return G.scene};
   const Sc=walk(z),L=Sc.lay,W=Sc.W,dx=L.dx,dy=L.dy,bad=[];let n=0;
   if((L.lines||[]).length!==p.lines.length)bad.push((L.lines||[]).length+' lines of '+p.lines.length);
   else for(const [k,I] of p.lines.entries()){const WL=L.lines[k];
    for(let j=0;j<I.S*I.S;j++){if(!I.ring[j])continue;const x=j%I.S-dx,y=(j-j%I.S)/I.S-dy;if(x<0||y<0||x>=W||y>=W)continue;n++;if(L.tiles[y*W+x]!==t.S_SOLID)bad.push('line '+k+' open at '+x+','+y)}
    for(const g of WL.gates)for(let y=g.y;y<g.y+g.h;y++)for(let x=g.x;x<g.x+g.w;x++)if(!t.sceneOpen(Sc,x,y))bad.push('line '+k+'\'s gate shut at '+x+','+y);
    if(WL.pieces.map(q=>q.name).join()!==I.pieces.map(q=>q.name).join())bad.push('line '+k+'\'s pieces not the map\'s')}
   const sx=Math.floor(Sc.start.x/TL),sy=Math.floor((Sc.start.y-1)/TL),kp=L.keep;if(kp&&!t.scenePath(Sc,sx,sy,kp.door[0],kp.door[1]))bad.push('its keep not reached');
   ok(!bad.length&&n>0,'in the walked town its main line and its keep\'s ward stand as on the map ('+n+' tiles), each gate a way through, its keep reached from its gate'+(bad.length?': '+bad.slice(0,4).join('; '):''));
   const A=t.DefenceArt.of({...Sc,shut:false},null),drawn=(L.lines||[]).map(l=>t.DefenceArt.of({...Sc,lay:l,shut:false},null).pieces.length);
   ok(A.pieces.length>0&&drawn.length===2&&drawn.every(k=>k>0),'each line is drawn there: '+A.pieces.length+' pictures of its curtain, '+drawn.join(' and ')+' of its other lines');
   const half=(A.towers||[]).filter(c=>c.row.open),wrong=half.filter(c=>{if(c.back==null)return true;const n0=c.T/TL,ux=Math.round(Math.cos(c.back)),uy=Math.round(Math.sin(c.back)),cx=c.x+(ux>0?n0:ux<0?-1:0),cy=c.y+(uy>0?n0:uy<0?-1:0);return !L.inside(cx,cy)});
   ok(half.length>0&&!wrong.length,'its half towers\' tops open toward the castle, not the country ('+half.length+' of '+(A.towers||[]).length+' towers ['+[...new Set((A.towers||[]).map(c=>c.row.key))].join(',')+']'+(wrong.length?'; wrong: '+wrong.map(c=>c.x+','+c.y+' '+c.back).join(' '):'')+')')}
 }finally{}
});
