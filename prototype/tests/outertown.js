'use strict';
// An outer town (doc/CASTLE_LINES_LEVELS_DESIGN.md §2.3 and §2.9, step T5; the owner, 2026-12-12, asked how city G should
// stand: "Before its gates"): a Vale or League city laid out by CITY_PLANS row G has its houses before its main gate walled
// in too. Its curtain is pushed out town.deep tiles on that side alone, low there (DEFENCES.kits outer: mantle walls, half
// towers) and great elsewhere; its old wall on that side stands as its main line, its two ends on the curtain, its gate where
// its main street crosses it, in line with the outer gate; a street runs along it; its houses grow out from the outer gate.
// (a world the test world's size with one: 7 in 30 such worlds have one (LINES 11 to 40))
const TOWN_WORLD='LINES 14',TOWN_CITY='Ashmarch';
Kit.suite(({ok,info})=>{const t=T,K=t.CITY_PLANS,MW=t.MW;
 try{
  t.TOWN_WALL.on=true;t.GATES.on=true;Kit.begin('soldier',1);Kit.clear();Kit.world();
  // ---- world 1: none (its fingerprints unchanged)
  {const g=t.TOWNS.filter(z=>(t.CastlePlan.of(z)||{}).key==='G'&&z.kind==='city');ok(!g.length,'world 1 has no outer town ('+(g.map(z=>z.name).join(', ')||'none')+')')}
  // ---- its row: Vale and League only (CastlePlan.LAND town)
  {const c=t.TOWNS.filter(z=>z.kind==='city'),y=c.filter(z=>t.CastlePlan.LAND.town(null,z,K.G)),n=c.filter(z=>!t.CastlePlan.LAND.town(null,z,K.G));
   ok(y.every(z=>K.G.folk.includes(t.holdingCulture(z)))&&n.every(z=>!K.G.folk.includes(t.holdingCulture(z)))&&!t.CastlePlan.LAND.town(null,t.TOWNS.find(z=>z.kind==='castle'),K.G),
     'row G is for a city of the '+K.G.folk.join(' or ')+' alone ('+y.map(z=>z.name).join(', ')+' may; '+n.map(z=>z.name).join(', ')+' may not)')}
  // ---- a world with one
  const R=t.genWorld(t.normSettings({preset:'custom',w:448,h:320,holdings:34,seed:TOWN_WORLD}));Math.random=t.seeded(3);window.requestAnimationFrame=()=>0;t.forgeInstall(R);t.startGame('soldier',t.BGS.soldier);t.G.quietEvents=true;
  const z=t.townBy(TOWN_CITY),P=z&&t.CastlePlan.of(z);ok(!!P&&P.key==='G',TOWN_WORLD+': '+TOWN_CITY+' is laid out with an outer town ('+(P?P.key:'no plan')+')');if(!P||P.key!=='G')return;
  const p=t.TownWall.of(z).plan,M=P.main,b=P.box,f=P.f,D=K.G.town.deep,[gx,gy]=P.gates[0],[mx,my,ms]=P.mgate;
  info(TOWN_CITY+': box '+[b.x0,b.y0,b.x1,b.y1]+', old town '+[M.x0,M.y0,M.x1,M.y1]+', side '+'NESW'[f]+', outer gate '+P.gates[0]+', main gate '+P.mgate+', room '+P.room()+' for '+t.CityPlan.need(z,P.row));
  // (its outer town: town.deep tiles on its main gate's side alone, in its record)
  ok(P.rec[22]===D&&[M.y0-b.y0,b.x1-M.x1,b.y1-M.y1,M.x0-b.x0][f]===D&&[0,1,2,3].filter(s=>s!==f).every(s=>[M.y0-b.y0,b.x1-M.x1,b.y1-M.y1,M.x0-b.x0][s]===0),'its outer town '+D+' tiles deep before its '+'NESW'[f]+' side alone, kept in its record');
  // (its main gate on its old wall, in line with its outer gate; no other gate on that side)
  ok(ms===f&&P.side(gx,gy)===f&&(f&1?gy===my:gx===mx)&&P.gates.slice(1).every(g=>P.side(...g)!==f),'its main gate ('+P.mgate+') stands on its old wall in line with its outer gate ('+P.gates[0]+'), the one gate on that side');
  // (its lines: the main line its old wall on that side, its two ends on the curtain, its one gate)
  {const I=p.lines.find(l=>l.main);ok(!!I&&I.ends.length===2&&I.gates.length===1,'its main line stands on that side alone, its two ends on the curtain, one gate in it ('+(I?I.ends.length+' ends, '+I.gates.length+' gate':'none')+')')}
  // (a road of its own comes in by its outer gate and through its main gate)
  {const rd=t.WM.roads.filter(r=>!r.est&&(r.a===z.name||r.b===z.name)),by=rd.filter(r=>r.path.includes(gy*MW+gx));
   ok(by.length>0&&by.every(r=>r.path.includes(my*MW+mx)),'a road comes in by its outer gate and on through its main gate ('+by.map(r=>r.a+'-'+r.b).join(', ')+')')}
  // (its houses: some in its outer town, every lot within its curtain, none on its main line or the street along it)
  {const L=z.lots.filter(l=>l.k!=='centre'),inBox=l=>l.x>=b.x0&&l.y>=b.y0&&l.x+l.n-1<=b.x1&&l.y+l.n-1<=b.y1,sub=L.filter(l=>inBox(l)&&P.suburb(l.y*MW+l.x)),
     bad=L.filter(l=>{for(let j=0;j<l.n;j++)for(let i=0;i<l.n;i++)if(P.onLine(l.x+i,l.y+j)||P.ringAt(l.x+i,l.y+j))return true;return false});
   ok(sub.length>=3,'its outer town has houses: '+sub.length+' ('+sub.map(l=>l.k).join(', ')+')');
   ok(!bad.length,'none stands on its main line or the street along it'+(bad.length?': '+bad.map(l=>l.k+' '+l.x+','+l.y).join(' '):''))}
  // (its curtain low before its outer town, great elsewhere)
  {const ty=p.pieces.map(q=>[q,p.def.type(q)]),low=ty.filter(([,k])=>k==='mantle'||k==='half'),wrong=low.filter(([q])=>2*q.tiles.filter(i=>P.suburb(p.tile(i%p.S,(i-i%p.S)/p.S))).length<=q.tiles.length);
   ok(low.length>0&&!wrong.length&&ty.some(([q,k])=>q.k==='wall'&&k===t.DEFENCES.base.wall[t.wallOf(z)]),'its curtain low before its outer town ('+low.length+' mantle walls and half towers), its great walls elsewhere')}
  // (a lord's siege of it takes longer)
  ok(t.CastlePlan.extra(z)===1,'a lord\'s siege of it takes '+t.CASTLE_PLANS.lines.days+' times as long (its lines)');
  // ---- the walked town: its curtain's kit only before its outer town, its main line, its gates ways through
  {const G=t.G,TL=t.TILE;G.mode='world';G.modal=false;t.hidePanel();G.lastTown=null;t.P.x=z.x;t.P.y=z.y;t.enterTown(z);t.enterScene(z);t.sceneCv(G.scene);
   const Sc=G.scene,L=Sc.lay,ty=L.pieces.map(q=>L.def.type(q)),I=(L.lines||[])[p.lines.findIndex(l=>l.main)],bad=[];
   if(I)for(const g of I.gates)for(let y=g.y;y<g.y+g.h;y++)for(let x=g.x;x<g.x+g.w;x++)if(!t.sceneOpen(Sc,x,y))bad.push('main gate shut at '+x+','+y);
   const sx=Math.floor(Sc.start.x/TL),sy=Math.floor((Sc.start.y-1)/TL),kp=L.keep;if(kp&&!t.scenePath(Sc,sx,sy,kp.door[0],kp.door[1]))bad.push('its keep not reached');
   ok(ty.includes('mantle')&&ty.some(k=>k===t.DEFENCES.base.wall[t.wallOf(z)])&&!!I&&!bad.length,'in the walked town its curtain is low before its outer town and great elsewhere, its main line stands, its keep reached from its gate ('+[...new Set(ty)].join(',')+'; '+(L.lines||[]).length+' lines'+(I?'':', no main line')+')'+(bad.length?': '+bad.join('; '):''));
   G.scene=null;G.mode='world'}
  // ---- saved and loaded: the same plan
  {const rec=JSON.stringify(P.rec);t.G.mode='world';t.hidePanel();t.saveGame(true,'quick');t.loadGame('quick');const z2=t.townBy(TOWN_CITY),P2=t.CastlePlan.of(z2);
   ok(P2&&P2.key==='G'&&JSON.stringify(P2.rec)===rec&&P2.main&&P2.mgate&&P2.mgate.join()===P.mgate.join(),'saved and loaded, it keeps its outer town')}
 }finally{}
});
