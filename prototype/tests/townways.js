'use strict';
// A holding's own ways as drawn (gfx/worldways.js townWays, TownWays, wayLook; data/world.js WORLD_WAYS.town, road.looks; the owner,
// 2026-12-25: "recheck all the roads and path in towns, holdings ... make it connect to structures", "match with biomes and theme",
// "City or high prospect holdings should have a very well foundations and city roads or ground tiles like in stone or city
// pavement"): a way to every door; a street's and a square's kept ground free to a lane; each holding's grade by its kind and
// standing; its square, lanes and walks in the painter's ways, of its people's stone, the land's turn on it.
Kit.suite(({ok,info})=>{
 const t=T,TW=t.WORLD_WAYS.town,TILE=t.TILE,MW=t.MW;
 Kit.begin('soldier',2);Kit.world();
 const P=t.WorldArt.ensure(),WY=t.waysOf(P),H=t.TOWNS.filter(z=>z.lots&&!z.gone),near=(x,y)=>t.artRoadNear(P,x,y),LN=t.townLanes(P);
 const tile=(x,y)=>Math.floor(y/TILE)*MW+Math.floor(x/TILE),inHeart=(z,x,y)=>{const h=t.heartBox(z);return!!h&&x>=h.x&&x<h.x+h.w&&y>=h.y&&y<h.y+h.h};
 // ---- a way to every door
 const doors=l=>[0,2,4,6].map(yaw=>t.lotDoor({x:l.x,y:l.y,n:l.n,yaw})),edge=(l,p)=>Math.max(Math.abs(p[0]-(l.x+l.n/2)*TILE),Math.abs(p[1]-(l.y+l.n/2)*TILE))<=l.n*TILE/2+1;
 let all=0;const none=[];
 H.forEach(z=>{const L=LN[t.TOWNS.indexOf(z)];for(const l of z.lots){if(l.st==='ruined'||l.k==='nook'||l.k==='centre')continue;all++;
   const by=doors(l).some(([x,y])=>near((x+.5)*TILE,(y+.5)*TILE)[2]<=t.LOT_STREET.lane.on||inHeart(z,x,y));
   if(!by&&!L.some(p=>edge(l,p[0])))none.push(z.name+' '+(l.type||l.k))}});
 ok(all>150&&none.length<=all*.03,all+' buildings, a way to each door (beside its road or square, or a lane from it): '+(all-none.length)+'; none to '+(none.join(', ')||'none'));
 const lanes=LN.flat(),cross=[];
 H.forEach(z=>{for(const p of LN[t.TOWNS.indexOf(z)]){const own=z.lots.find(l=>edge(l,p[0]));for(const [x,y] of p.slice(1,-1)){const o=t.OCC[tile(x,y)];if(o>0&&!(own&&o===own.id))cross.push(z.name)}}});
 ok(lanes.length>60&&!cross.length,lanes.length+' lanes, none across another’s lot or field: '+(cross.join(', ')||'none'));
 // (the fault: a street's or a square's kept tile, OCC -2, counted as taken, so a door on a street was led round from its back)
 {const kept=lanes.filter(p=>p.some(([x,y])=>t.OCC[tile(x,y)]<0)).length,z=H.find(q=>t.heartBox(q)&&t.townGrade(q)>=2),h=t.heartBox(z);
  ok(kept>0,kept+' lanes run over ground kept clear (a street, a square’s edge): free ground to them');
  const sq=LN[t.TOWNS.indexOf(z)].filter(p=>{const e=p[p.length-1];return inHeart(z,Math.floor(e[0]/TILE),Math.floor(e[1]/TILE))}).length;
  info(z.name+': '+sq+' of its lanes end on its square ('+h.k+')')}
 const longest=Math.max(...lanes.map(p=>p.slice(1).reduce((a,q,j)=>a+Math.hypot(q[0]-p[j][0],q[1]-p[j][1]),0)));
 ok(longest<=(TW.reach+2)*TILE*1.42,'the longest '+(longest/TILE).toFixed(1)+' tiles (reach '+TW.reach+')');
 // ---- its grade: its kind's, a step up while rich, down while poor
 const z0=H.find(z=>z.kind==='town'),p0=z0.pros,w0=z0.wg;
 try{
  ok(H.every(z=>t.townGrade(z)===TW.grade[z.kind]+(z.wg|0))&&t.townGrade({kind:'city',wg:1})===3&&t.townGrade({kind:'hamlet',wg:-1})===0,'grade: '+JSON.stringify(TW.grade)+', held to 0..3');
  const st=(p,w)=>t.TownWays.standing({pros:p,wg:w});
  ok(st(TW.rich[0],0)===1&&st(TW.rich[0]-1,0)===0&&st(TW.rich[1],1)===1&&st(TW.rich[1]-1,1)===0&&st(TW.poor[0]-1,0)===-1&&st(TW.poor[1],-1)===-1&&st(TW.poor[1]+1,-1)===0,
   'rich from '+TW.rich[0]+' and until under '+TW.rich[1]+', poor under '+TW.poor[0]+' and until over '+TW.poor[1]);
  const inv=t.WorldArt.invalidate,seen=[];t.WorldArt.invalidate=r=>{seen.push(r)};
  try{t.TownWays.day();const quiet=seen.length;z0.pros=TW.rich[0]+5;t.TownWays.day();
   ok(!quiet&&seen.length===1&&z0.wg===1&&t.townGrade(z0)===3&&seen[0].x<z0.tx&&seen[0].x+seen[0].w>z0.tx,'a day with nothing changed paints nothing; a town grown rich is a grade up, its ground painted again');
   t.TownWays.day();ok(seen.length===1,'and not again the day after');
   const rec=JSON.parse(JSON.stringify(z0.saveRec()));ok(rec[3].wg===1&&H.filter(z=>z!==z0).every(z=>!('wg' in z.saveRec()[3])),'its standing in its save record, none in the others’');
  }finally{t.WorldArt.invalidate=inv}
 }finally{z0.pros=p0;if(w0)z0.wg=w0;else delete z0.wg;delete z0._wg}
 // ---- the painter's ways: the world's roads first, then each holding's own
 const n=WY.RA.length/6,nW=WY.nW,mid=k=>[(WY.RA[k*6]+WY.RA[k*6+2])/2,(WY.RA[k*6+1]+WY.RA[k*6+3])/2],OW=t.townWays(P),pcs=OW.reduce((a,w)=>a+w.p.length-1,0);
 ok(nW>0&&pcs>300&&n===nW+pcs,pcs+' pieces of the holdings’ own ways after the roads’ '+nW);
 {let k=nW,same=true;for(const w of OW)for(let j=1;j<w.p.length;j++,k++)same=same&&WY.RM[k]===w.mat&&Math.abs(WY.RP[k]-w.pv)<1e-6&&Math.abs(WY.RA[k*6+4]-w.hw)<1e-6;
  ok(same,'each as its holding lays it: its width, its material, how paved')}
 const at=g=>H.filter(z=>t.townGrade(z)===g).map(z=>({z,W:OW.filter(w=>w.t===z)})),cities=at(3),towns=at(2),low=[...at(0),...at(1)];
 const sq=w=>w.solid,walk=w=>!w.solid&&w.p.length===5&&w.p[0][0]===w.p[4][0]&&w.p[0][1]===w.p[4][1]&&w.pv>0;
 ok(cities.length>0&&cities.every(({W})=>W.length>10&&W.every(w=>w.mat===3&&w.pv===1)&&W.some(sq)&&W.some(walk)),cities.length+' at the top grade: square, lanes and a walk round each building, all stone setts');
 ok(towns.length>0&&towns.every(({W})=>W.every(w=>sq(w)?w.mat===3&&w.pv===TW.square[2][1]&&w.hw===TW.band.hw:w.mat===TW.lane[2][1]&&!w.pv))&&towns.some(({W})=>W.some(sq))&&towns.some(({W})=>W.some(w=>!sq(w))),towns.length+' at the second: a cobbled square, gravel lanes, no walks');
 ok(low.length>5&&low.every(({W})=>W.every(w=>!w.pv&&w.mat<=1&&!sq(w)))&&low.some(({W})=>W.length),low.length+' at the lower two: trodden and dirt ways, nothing paved, their hearts trodden earth');
 {const E=WY.ends,RA=WY.RA;let own=true;for(let q=0;q<E.length;q+=3){let hit=false;for(let k=0;k<nW&&!hit;k++){const o=k*6;hit=Math.hypot(E[q]-RA[o],E[q+1]-RA[o+1])<1||Math.hypot(E[q]-RA[o+2],E[q+1]-RA[o+3])<1}own=own&&hit}
  ok(own,E.length/3+' fading ends, each a road’s own: a lane ends at its door, plainly')}
 // ---- whose stone, and the land's turn on it
 const LK=t.WORLD_WAYS.road.looks,C=t.CLIM,z=c=>({name:'x',culture:c}),look=(c,ci,s)=>t.wayLook(H.find(q=>t.holdingCulture(q)===c)||null,ci,s);
 const cul=[...new Set(H.map(q=>t.holdingCulture(q)))];
 ok(cul.length>=4&&cul.every(c=>LK[c])&&new Set(cul.map(c=>look(c,C.grass).col[0].join())).size===cul.length,'each people’s own paving: '+cul.join(', '));
 ok(look('vale',C.desert).col[0].join()!==look('vale',C.grass).col[0].join()&&look('vale',C.frost).col[0][2]>look('vale',C.grass).col[0][2],'sandstone in the desert, frosted in the snow');
 ok(look('vale',C.swamp).sett[1]>20&&look('vale',C.swamp,true).sett[1]===LK.vale.sett[1],'boards across a way over the marsh; a square there is stone still');
 ok(WY.looks.length>=3&&WY.RS.length===n&&WY.RS.every((s,k)=>s<WY.looks.length&&(WY.RP[k]>0||!s)),WY.looks.length+' looks in use, every paved piece one of them');
 {const k=H.find(q=>q.kind==='city'&&t.holdingCulture(q)==='karn');let own=0,tot=0;
  if(k)for(let q=0;q<nW;q++){const [x,y]=mid(q);if(WY.RP[q]>0&&Math.hypot(x-k.x,y-k.y)<6*TILE){tot++;if(WY.looks[WY.RS[q]].col[0].join()===look('karn',t.climate[tile(x,y)]).col[0].join())own++}}
  ok(!k||tot>0&&own===tot,'the road through a city is of its people’s stone ('+(k?k.name+': '+own+' of '+tot+' pieces':'no Karn city in this world')+')')}
 // ---- a stray tile of a road's line is not drawn (it left a knob or a stub beside the road)
 {const r=t.WM.roads.find(q=>q.line&&q.line.length),G=()=>{const g=new t.RoadGeometry(true).pack();return [g.stray.length,g.stray.reduce((a,b)=>a+b,0),t.smoothRoadRuns(g.segs,g.est,t.WORLD_WAYS.road.bend,g.stray).segments.length]},[n0,s0,d0]=G(),[x,y]=r.line[0];r.line.push([x+3,y+3,x+3,y+3]);
  try{const [n1,s1,d1]=G();ok(n1>n0&&s1-s0===n1-n0&&d1===d0,'a one-tile line added to a road: its '+(n1-n0)+' pieces are kept for lots and speeds, noted stray, and not painted ('+d0/5+' painted before and after)')}finally{r.line.pop()}
  ok(P.segStray&&P.segStray.length===P.segs.length/5&&P.segStray.some(v=>v),'the plan notes its stray pieces ('+P.segStray.reduce((a,b)=>a+b,0)+' of '+P.segs.length/5+')')
  info(t.WM.roads.flatMap(q=>q.line||[]).filter(l=>l.every((v,i)=>v===l[i&1])).length+' such stray lines in this world’s roads')}
});
