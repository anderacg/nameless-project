'use strict';
// A city's plan (world/cityplan.js CityPlan, data/cityplans.js CITY_PLANS; doc/CASTLE_LAYOUT_DESIGN.md §3 "A city: a walled
// town with its citadel at a corner", §4.1 cities A, §7 step 6; the owner, 2026-12-07: "Ok go step 4, 5 and 6"): the plan
// comes first, as a castle's. Its citadel in its own ward at a corner of the curtain; a gate on each side a road comes from,
// 4 at most, where the plan set it; a street from each gate in to the market square, nothing built on them; its houses by a
// street or the square, two rows deep at most; its crafts together by one wall; its works outside. Saved with its centre's
// lot. Off, a port city, or no dry place for one: the fitted ring, as before.
Kit.suite(({ok:OK,info})=>{
 const ok=OK,t=T,r0=Math.random,raf=window.requestAnimationFrame,X=t.TOWN_WALL,on0=X.on,dry0=X.dryOnly,MW=t.MW,CY=t.CityPlan,CP=t.CastlePlan,K=t.CITY_PLANS,kon=K.on,seen=[],hall=[0,0];let land=0,wetN=0;
 try{
  X.on=true;
  // (the rules, on the world in use: tag, what each line begins with)
  const rules=(tag,ok=(c,m)=>OK(c,tag+m))=>{if(!tag)Kit.begin('soldier',3);Kit.world();t.Router.holdings();
  const F=t.TOWNS.filter(z=>z.lots&&!z.gone&&z.kind==='city'),all=F.map(z=>({z,p:CP.of(z),m:t.MapPlan.of(z),r:t.TownWall.of(z),c:z.lots.find(l=>l.k==='centre')})),P=all.filter(o=>o.p),
    nm=a=>a.map(o=>o.z?o.z.name:o).join(', ')||'none',xy=v=>[v%MW,Math.floor(v/MW)],inBox=(b,l,m=0)=>l.x>=b.x0-m&&l.y>=b.y0-m&&l.x+l.n-1<=b.x1+m&&l.y+l.n-1<=b.y1+m,
    hit=(b,l,m=0)=>l.x<=b.x1+m&&l.x+l.n-1>=b.x0-m&&l.y<=b.y1+m&&l.y+l.n-1>=b.y0-m,roads=z=>t.WM.roads.filter(rd=>!rd.est&&(rd.a===z.name||rd.b===z.name)),tile=g=>g[1]*MW+g[0];
  // ---- the plan first; (a city by land with none but whose plans' walls would stand over water (TOWN_WALL.dryOnly; the owner,
  // 2026-12-10: "wall should never cross the rivers"): the fitted ring by design, counted with them: wet)
  const wet=all.filter(o=>!o.p&&o.z.style!=='port'&&dry0&&(()=>{X.dryOnly=false;try{return!!CY.make(o.z)}finally{X.dryOnly=dry0}})());wetN+=wet.length;
  ok(F.length>=2&&P.length+wet.length>=2&&P.every(o=>o.p instanceof CY),P.length+' of '+F.length+' cities are laid out by a plan (none: '+(all.filter(o=>!o.p).map(o=>o.z.name+(o.z.style==='port'?' (a port)':wet.includes(o)?' (by the water)':'')).join(', ')||'none')+')');
  ok(all.every(o=>!o.p||o.z.style!=='port'),'a port city has none: open to its water as before');
  ok(P.every(o=>o.c&&o.c.p===o.p.rec&&o.m.plan===o.p),'each kept with its centre’s lot, and its wall laid on it');
  {const bad=P.filter(({m,p})=>{const b=m.box;return!b||b.x0!==p.box.x0-1||b.y0!==p.box.y0-1||b.x1!==p.box.x1+1||b.y1!==p.box.y1+1});ok(!bad.length,'its curtain a tile outside its box all round: '+nm(bad)+' not')}
  {const bad=P.filter(({z,p})=>{const A=p.row,L=CP.least(z),b=p.main||p.box,w=b.x1-b.x0+1,h=b.y1-b.y0+1;return(w-(L.x1-L.x0+1))%2||(h-(L.y1-L.y0+1))%3||Math.min(w,h)<A.deep[0]||Math.max(w,h)>A.front[1]||Math.max(w,h)<A.front[0]});
   ok(!bad.length,'its sides on the slot grid, counted from its citadel, within its row’s front and deep (an outer town’s, its old town’s): '+nm(bad)+' not')}
  {const small=P.filter(({z,p})=>p.room()<CY.need(z,p.row));
   ok(!small.length,'its size what it holds: room for its houses and its works ('+P.map(({z,p})=>z.name+' '+p.key+' '+p.room()+'/'+CY.need(z,p.row)).join(', ')+')')}
  {const wet=P.filter(({p})=>{const b=p.box,q=p.row.quay||0;let n=0,w=0;for(let y=b.y0;y<=b.y1;y++)for(let x=b.x0;x<=b.x1;x++){if(!p.holds(x,y))continue;n++;const k=t.tiles[y*MW+x];if((k===t.T_WATER||k===t.T_FORD)&&!(q&&p.quays.some(e=>[y-b.y0,b.x1-x,b.y1-y,x-b.x0][e]<q)))w++}return w>(p.row.wet??K.fit.wet)*n}),
     quay=P.filter(({p})=>p.row.quay&&(p.qside<0||p.quay<p.row.shore));
   ok(!wet.length&&!quay.length,'no more water within than its row lets in, a river town’s quay side along water: '+nm(wet.concat(quay))+' not')}
  // ---- the citadel in its own ward at a corner
  {const corner=P.filter(({z,p})=>{const L=CP.least(z),w=p.ward,b=p.box;return w.x0===L.x0&&w.x1===L.x1&&w.y0===L.y0&&w.y1===L.y1&&(w.x0===b.x0||w.x1===b.x1)&&(w.y0===b.y0||w.y1===b.y1)}),
     inW=P.flatMap(({z,p})=>z.lots.filter(l=>l.k!=='centre'&&hit(p.ward,l,1)).map(l=>z.name+' '+l.k)),
     gate=P.filter(({p})=>{const [x,y]=p.wardAt,w=p.ward;return p.free.has(y*MW+x)&&(x===w.x0-1||x===w.x1+1)!==(y===w.y0-1||y===w.y1+1)&&x>=p.box.x0&&x<=p.box.x1&&y>=p.box.y0&&y<=p.box.y1});
   ok(corner.length===P.length,'its citadel in its own ward at a corner of the curtain: '+corner.length+' of '+P.length);
   ok(!inW.length,'nothing else built in the ward nor on its wall’s line: '+(inW.join(', ')||'none'));
   ok(gate.length===P.length,'the ward’s own gate in its wall toward the town, on the citadel’s way');
   const ww=P.filter(({p,m})=>{const W=p.wardWall();return W&&p.wgate&&p.wgate[0]===p.wardAt[0]&&p.wgate[1]===p.wardAt[1]&&m.inner&&!p.gates.some(g=>W.tiles.includes(tile(g)))});
   ok(ww.length===P.length,'the ward walled, as a castle’s keep’s (CastlePlan#wardWall, world/mapplan.js WardWall): '+ww.length+' of '+P.length)}
  // ---- its gates, where the plan set them, and the roads to them
  {const main=({m,p})=>p.gates.filter(g=>(m.ways||[]).some(w=>(w.as==='main'||w.as==='kept')&&w.ws.includes(tile(g)))),set=P.filter(o=>main(o).length===o.p.gates.length),
     sides=P.filter(({p})=>p.gates.length>=1&&p.gates.length<=X.gates.city.main),more=P.filter(({m,p})=>m.ways.filter(w=>w.as==='main'||w.as==='kept').length>p.gates.length),
     used=P.flatMap(({z,p})=>p.gates.filter(g=>!roads(z).concat(t.WM.roads.filter(rd=>!rd.est)).some(rd=>rd.path.includes(tile(g)))).map(g=>z.name+' '+g));
   ok(sides.length===P.length,'1 to '+X.gates.city.main+' gates each ('+P.map(({z,p})=>z.name+' '+p.gates.map(g=>'NESW'[p.side(g[0],g[1])]).join('')).join(', ')+')');
   ok(set.length===P.length,'each a gate of its wall where the plan set it: '+nm(P.filter(o=>!set.includes(o)))+' not');
   ok(!more.length,'and its wall has no other: '+nm(more)+' has');
   ok(!used.length,'a road comes in by each: '+(used.join(', ')||'none')+' without');
   const cut=[],thru=[];for(const {z,p} of P){const own=z.ty*MW+z.tx;for(const rd of t.WM.roads){if(rd.est){if(rd.est!==z.name&&rd.path.some(v=>p.near(v,1)))cut.push(z.name+' ('+rd.est+'’s track)');continue}
     if(rd.path.some(v=>v!==own&&p.bars(v,1)))thru.push(z.name+' ('+rd.a+'-'+rd.b+')')}}
   ok(!thru.length,'no road within a curtain but on its streets, none on its line but at a gate: '+(thru.join(', ')||'none'));
   ok(!cut.length,'no other holding’s track through one: '+(cut.join(', ')||'none'));
   const mine=P.flatMap(({z,p})=>roads(z).map(rd=>({z,p,rd}))),by=mine.filter(({p,rd})=>p.gates.some(g=>rd.path.includes(tile(g))));
   ok(by.length===mine.length,by.length+' of its '+mine.length+' roads come in by a gate of the plan');
   // (clear of every other holding's walls)
   {const W=t.TOWNS.filter(z=>z.lots&&!z.gone&&t.wallOf(z)>0).map(z=>({z,b:(t.MapPlan.of(z)||{}).box})).filter(o=>o.b),near=[];
    for(const {z,m} of P)for(const o of W){const a=m.box,b=o.b;if(o.z!==z&&a.x0<=b.x1+3&&b.x0<=a.x1+3&&a.y0<=b.y1+3&&b.y0<=a.y1+3)near.push(z.name+' and '+o.z.name)}
    ok(!near.length,'its walls and ditch clear of every other holding’s: '+(near.join(', ')||'none'))}}
  // ---- the streets and the square
  {const sq=(p,x,y)=>x>=p.court.x&&x<p.court.x+p.court.w&&y>=p.court.y&&y<p.court.y+p.court.h,
     // (a gate's street: straight in to the square, each tile free; a road's own gate (spurUp): a way over free tiles)
     straight=({p},g)=>{const [ox,oy]=CP.OUT[p.side(g[0],g[1])];for(let x=g[0],y=g[1],n=0;n<40;x-=ox,y-=oy,n++){if(sq(p,x,y))return true;if(!p.free.has(y*MW+x))return false}return false},
     walk=({z,p,r},s,end)=>{const seen=new Set([s]),q=[s],shut=new Set(r?r.shut:[]);
       for(let h=0;h<q.length;h++){const v=q[h];if(end(v))return true;for(const d of [1,-1,MW,-MW]){const w=v+d,[x,y]=xy(w);if(seen.has(w)||!p.free.has(w)||shut.has(w)||!t.passable(t.tiles[w])||t.tiles[w]===t.T_WATER||(t.LOT[t.occAt(x,y)]||{}).n>1)continue;seen.add(w);q.push(w)}}return false},
     G=P.flatMap(o=>o.p.gates.map(g=>({o,g}))),st=G.filter(({o,g})=>straight(o,g)),toSq=G.filter(({o,g})=>walk(o,tile(g),v=>sq(o.p,...xy(v)))),
     door=P.filter(o=>walk(o,tile(o.p.at),v=>v===(o.z.ty+1)*MW+o.z.tx)),inn=P.filter(({p})=>p.court.x>p.box.x0&&p.court.y>p.box.y0&&p.court.x+p.court.w-1<p.box.x1&&p.court.y+p.court.h-1<p.box.y1);
   ok(inn.length===P.length,'its market square within its curtain ('+P.map(({p})=>p.court.w+'x'+p.court.h).join(' ')+')');
   ok(toSq.length===G.length&&st.length>=G.length*.7&&P.every(o=>straight(o,o.p.at)),G.length+' gates: a street from each in to the square, '+st.length+' straight in, the main gate’s always (the rest a road’s own gate, where the land gives it no way round)');
   ok(door.length===P.length,'a walker comes from its main gate to the citadel’s door by its streets, its square and its ward’s gate: '+nm(P.filter(o=>!door.includes(o)))+' not');
   const big=P.flatMap(({z,p})=>z.lots.filter(l=>l.k!=='centre'&&l.n>1&&t.MapPlan.inner(l)).map(l=>({z,p,l}))),on=o=>{for(let j=0;j<o.l.n;j++)for(let i=0;i<o.l.n;i++)if(o.p.free.has((o.l.y+j)*MW+o.l.x+i))return true;return false},
     small=P.flatMap(({z,p})=>z.lots.filter(l=>l.k==='nook'&&p.streets.has(l.y*MW+l.x)).map(l=>z.name));
   ok(!big.some(on)&&!small.length,'nothing built on the square nor on a street, no small thing on a street');
   let cw=0;for(const {p} of P)for(const v of p.streets)if(t.tiles[v]===t.T_WATER)cw++;ok(!cw,'no water on a street');
   // (a hall off the square where the land takes its own slot: a road's painted bend over it, another holding's land, a brook by it)
   const RP=t.roadPaint(),taken=({z,p})=>{const H=p.hall(),B=t.LOT_BROOK;for(let j=-B;j<H.n+B;j++)for(let i=-B;i<H.n+B;i++){const x=H.x+i,y=H.y+j,v=y*MW+x,on=i>=0&&j>=0&&i<H.n&&j<H.n;if(t.brookAt(x,y)||on&&(RP[v]||t.LAND[v]!==t.TOWNS.indexOf(z)))return true}return false};
   const mk=P.flatMap(({z,p})=>z.lots.filter(l=>l.k==='market'&&l.n>1).map(l=>({z,p,l}))),onSq=mk.filter(o=>o.p.hallDoor(o.l.x,o.l.y,o.l.n)===0||taken(o)),
     well=P.filter(({z,p})=>z.lots.some(l=>l.k==='nook'&&l.type==='well'&&sq(p,l.x,l.y)));
   // (where the land lets it: the square's north side on another holding's land (Elderglen's), a road's painted bend over it (Sunreach's): off it)
   hall[0]+=onSq.length;hall[1]+=mk.length;info(tag+onSq.length+' of '+mk.length+' market halls with the door on the square or the land on their slot'+(onSq.length<mk.length?' (not: '+nm(mk.filter(o=>!onSq.includes(o)))+')':''));
   ok(well.length===P.length,'its well on the square')}
  // ---- the houses, the crafts, the works outside
  {const hs=P.flatMap(({z,p})=>z.lots.filter(l=>l.k==='house').map(l=>({z,p,l}))),inn=hs.filter(({p,l})=>inBox(p.box,l)),gap=inn.map(({p,l})=>p.gap(l.x,l.y,l.n)),by=gap.filter(g=>g<=0).length;
   ok(hs.length>=8*P.length&&inn.length>=hs.length*.9,inn.length+' of '+hs.length+' houses stand within their curtain');
   ok(gap.every(g=>g<=K.slot.far)&&by>=inn.length*.6,by+' of '+inn.length+' on a street or the square, none more than two rows from one');
   const big=P.flatMap(({z,p})=>z.lots.filter(l=>l.k!=='centre'&&l.n>1&&t.MapPlan.inner(l)&&inBox(p.box,l)).map(l=>({z,p,l}))),pad=X.pad,off=big.filter(({z,p,l})=>!t.gridOn(z,l.x,l.y,l.n)||l.x<p.box.x0+pad[3]||l.x+l.n-1>p.box.x1-pad[1]||l.y<p.box.y0+pad[0]||l.y+l.n-1>p.box.y1-pad[2]);
   ok(!off.length,'each building in a slot of the grid, a yard’s width off the wall (the lane inside it): '+(off.map(o=>o.z.name+' '+o.l.k).join(', ')||'none')+' not');
   const cr=P.map(({z,p})=>({z,p,c:z.lots.filter(l=>p.row.craft.includes(l.k)&&inBox(p.box,l))})).filter(o=>o.c.length),far=(a,b)=>Math.abs(a.x+a.n/2-b.x-b.n/2)+Math.abs(a.y+a.n/2-b.y-b.n/2),
     wall=cr.filter(({p,c})=>c.every(l=>p.off(l.x,l.y,l.n)<=3)),tog=cr.filter(({c})=>c.every(a=>c.length<2||c.some(b=>b!==a&&far(a,b)<=8)));
   ok(cr.length>=1&&wall.length>=cr.length*.75&&tog.length>=cr.length*.75,'its crafts by one wall ('+wall.length+' of '+cr.length+' cities) and together ('+tog.length+'): '+cr.map(({z,p,c})=>z.name+' '+'NESW'[p.svc]+' '+c.map(l=>l.k+'@'+p.off(l.x,l.y,l.n)).join(' ')).join('; '));
   const works=P.flatMap(({z,p})=>z.lots.filter(l=>t.ESTATES[l.k]&&!t.INNER.includes(l.k)&&hit(p.box,l,1)).map(l=>z.name+' '+l.k));
   ok(!works.length,'no farm, pasture, camp, quarry, mine or port within a curtain: '+(works.join(', ')||'none'))}
  // ---- its dwellings (CITY_PLANS.dwell): the slots still free, from its square out; no household, work or upkeep
  {const dw=P.flatMap(({z,p})=>z.lots.filter(l=>l.k==='dwelling').map(l=>({z,p,l}))),inn=dw.filter(({z,p,l})=>inBox(p.box,l)&&t.gridOn(z,l.x,l.y,l.n)&&p.takes(l.x,l.y,l.n)),
     same=P.filter(({z})=>z.layout.housing()===z.lots.reduce((a,l)=>a+(l.st!=='built'?0:l.k==='house'?t.lotHouseholds(z,l)*t.HOUSING.household:l.k==='centre'?t.HOUSING.centre[l.type]||0:0),0));
   ok(dw.length>=P.length&&inn.length===dw.length,dw.length+' dwellings ('+P.map(({z})=>z.name+' '+z.lots.filter(l=>l.k==='dwelling').length).join(', ')+'), each in a slot of the grid within its curtain');
   ok(!t.ESTATES.dwelling&&same.length===P.length&&P.every(({z})=>!z.bld||!z.bld.dwelling),'none has an estate, a level or a household: its housing the same without them')}
  // ---- a high street (row street): a gate at each end, west and east (north and south where it runs north-south, vert:
  // Scorchreach's on the mountain world); a river town's quay side open to its water (world/mapplan.js lay)
  {const hs=P.filter(({p})=>p.row.street),ends=hs.filter(({p})=>(p.vert?[0,2]:[1,3]).every(s=>p.gates.some(g=>p.side(g[0],g[1])===s)));
   ok(ends.length===hs.length,hs.length+' high streets, a gate at each end: '+nm(hs.filter(o=>!ends.includes(o)))+' not');
   const Q=P.filter(({p})=>p.quays.length),open=Q.filter(({m,p})=>{for(let i=0;i<m.S*m.S;i++)if(m.ring[i]&&p.onQuay(m.tile(i%m.S,(i/m.S)|0)))return false;return true});
   ok(open.length===Q.length,Q.length+' river towns, no wall on a quay side by its water ('+Q.map(({z,p})=>z.name+' '+p.quays.map(s=>'NESW'[s]).join('')).join(', ')+'): '+nm(Q.filter(o=>!open.includes(o)))+' walled')}
  // ---- its land: no more rock within than its row lets in; every tile within its curtain, and its curtain's, its own (world/territory.js)
  {const rock=P.filter(({p})=>{let n=0,r=0;for(const v of p.within()){n++;const k=t.tiles[v];if(k!==t.T_WATER&&k!==t.T_FORD&&!t.passable(k))r++}return r>K.fit.rock*n}),
     ti=z=>t.TOWNS.indexOf(z),lost=P.map(({z,p})=>({z,n:p.within(true).filter(v=>t.landCost(v)&&t.LAND[v]!==ti(z)).length})).filter(o=>o.n);
   ok(!rock.length,'no more rock within its curtain than CITY_PLANS.fit rock: '+nm(rock));
   ok(!lost.length,'every tile of land within its curtain and on its line its own: '+(lost.map(o=>o.z.name+' '+o.n+' tiles not').join(', ')||'all'))}
  // ---- its curtain round its town: of its land within (its citadel's ward and the ward's wall aside), EMPTY at most bare: no
  // lot, street or painted road on it nor a tile from one (Sunpit's south-west quarter, Grimhold's west half were). A brook's
  // tiles and the yard a building keeps off one (LOT_BROOK) are not land a house may take: not counted (Moondown's, the mountain world's)
  {const EMPTY=.25,RB=t.roadPaint(),busy=(p,v)=>t.occAt(v%MW,Math.floor(v/MW))>0||p.free.has(v)||RB[v],B=t.LOT_BROOK,brook=(x,y)=>{for(let j=-B;j<=B;j++)for(let i=-B;i<=B;i++)if(t.brookAt(x+i,y+j))return true;return false},
     share=P.map(({z,p})=>{const w=p.ward;let n=0,e=0;for(const v of p.within()){const [x,y]=xy(v);if(x>=w.x0-1&&x<=w.x1+1&&y>=w.y0-1&&y<=w.y1+1||!t.passable(t.tiles[v])||brook(x,y))continue;n++;
       let near=false;for(let j=-1;j<=1&&!near;j++)for(let i=-1;i<=1&&!near;i++)near=!!busy(p,v+j*MW+i);if(!near)e++}return{z,s:n?e/n:0}});
   ok(share.every(o=>o.s<=EMPTY),'its town built up: at most '+EMPTY*100+'% of its land within bare ('+share.map(o=>o.z.name+' '+Math.round(o.s*100)+'%').join(', ')+')');
   const wood=P.filter(({p})=>p.within().some(v=>t.tiles[v]===t.T_FOREST&&CY.bare(v)));
   ok(!wood.length&&P.every(({p})=>p.within().some(v=>CY.bare(v))),'its woods cleared from its town (its ward keeps its own): '+nm(wood)+' not')}
  for(const {z,p} of P)seen.push({z,p});land+=F.filter(z=>z.style!=='port').length;
  info(tag+P.map(({z,p})=>z.name+' '+p.key+' '+'NW NE SE SW'.split(' ')[p.wd]+' '+(p.box.x1-p.box.x0+1)+'x'+(p.box.y1-p.box.y0+1)+' gates '+p.gates.map(g=>'NESW'[p.side(g[0],g[1])]).join('')+' cuts '+p.cuts.join('/')+' rec '+p.rec.join(',')).join('; '));
  return P};
  const P=rules('');
  // ---- saved and loaded; an old save; off
  {const o=P[0],z=o.z,c=o.c,rec=z.saveRec(),sl=(rec[3].l||[]).find(l=>l.k==='centre')||{},q=new CY(z,JSON.parse(JSON.stringify(o.p.rec)));
   ok(sl.p&&sl.p.join()===o.p.rec.join(),'saved with its centre’s lot ('+z.name+': '+o.p.rec.join(' ')+')');
   ok(JSON.stringify(q.box)===JSON.stringify(o.p.box)&&q.gates.join()===o.p.gates.join()&&q.wardAt.join()===o.p.wardAt.join()&&q.free.size===o.p.free.size&&[...q.free].every(v=>o.p.free.has(v))&&q.slots(2).join()===o.p.slots(2).join()&&q.svc===o.p.svc,
     'and made again from its record the same: its box, its gates, its ward’s gate, its square and streets, its slots');
   const p0=c.p;try{delete c.p;ok(CP.of(z)===null,'a saved game from before the plans (its centre has none): no plan, its ring fitted as before')}finally{c.p=p0}
   try{K.on=false;ok(CP.of(z)===null&&CY.make(z)===null&&!CY.on(z),'off (CITY_PLANS.on): none')}finally{K.on=kon}
   ok(CP.of(z)===o.p,'on again: its own')}
  // ---- its row: the land's first, then its culture's (CastlePlan.choose with CITY_PLANS); use A alone: every plan an A
  {const z=P[0].z,ch=CP.choose(z,K,K),u0=K.use.city;
   ok(ch.length>=1&&ch.every(k=>K.use.city.includes(k))&&ch.includes('A')&&ch.includes(P[0].p.key),z.name+': its rows in order '+ch.join('')+' (passed: '+(ch.pass.join('')||'none')+'), its plan’s '+P[0].p.key+' among them');
   try{K.use.city=['A'];const q=CY.make(z);ok(!q||q.key==='A','use A alone: an A or none ('+(q?q.key:'none')+')')}finally{K.use.city=u0}}
  // ---- other worlds: the same rules (the tests' own world is one seed; -Seed only seeds a suite's dice; 7: Grimhold, Fernwell, Sunpit)
  const forge=seed=>{const R=t.genWorld(t.normSettings({preset:'normal',seed}));Math.random=t.seeded(3);window.requestAnimationFrame=()=>0;t.forgeInstall(R);t.startGame('soldier',t.BGS.soldier);t.G.quietEvents=true;return R};
  for(const seed of ['CITYPLAN','SECOND TOWN','7']){const R=forge(seed);rules('world '+seed+': ');ok(t.WM===R.map,'(that world in use: '+t.TOWNS.length+' holdings)')}
  // ---- the seed's hand, over the four worlds
  {const kinds=new Set(seen.map(({p})=>(p.box.x1-p.box.x0+1)+'x'+(p.box.y1-p.box.y0+1))),wd=new Set(seen.map(o=>o.p.wd)),cuts=new Set(seen.map(({p})=>p.cuts.join()));
   ok(hall[0]>=hall[1]*2/3,hall[0]+' of '+hall[1]+' market halls over the four worlds with the door on the square, on the hall’s own slot (or the land on it)');
   ok(seen.length+wetN>=land/2,seen.length+' of the '+land+' cities by land over the four worlds have a plan, '+wetN+' more none but over water (the rest: a mountain’s rock, or a road the plan gives no gate)');
   // (the land's cuts, CityPlan.banks: a corner cut deeper than the seed's cuts go, along a stream or rock in it)
   const deep=seen.filter(({p})=>p.cuts.some(c=>c>2*Math.max(...K[p.key].cuts)+1));
   // (none needed where no city's ring stands by the water: TOWN_WALL.dryOnly, the owner, 2026-12-10: "wall should never cross the rivers")
   ok(deep.length>=1||X.dryOnly,deep.length+' with a corner cut along the land, past the seed’s cuts: '+deep.map(({z,p})=>z.name+' '+p.cuts.join('/')).join(', '));
   const rows=new Set(seen.map(o=>o.p.key));info('rows over the four worlds: '+seen.map(o=>o.z.name+' '+o.p.key).join(', '));
   ok(rows.size>=2,'laid out by '+rows.size+' rows ('+[...rows].join('')+'): the land’s and its culture’s (CastlePlan.choose)');
   ok(kinds.size>=2&&wd.size>=2&&cuts.size>=3,seen.length+' plans: '+kinds.size+' sizes ('+[...kinds].join(' ')+'), the citadel at '+wd.size+' corners, '+cuts.size+' sets of cut corners')}
  // ---- off, a world laid out anew: no city has a plan, a castle still its own
  {K.on=false;forge('SECOND TOWN');t.Router.holdings();const C=t.TOWNS.filter(z=>z.lots&&z.kind==='city'),cas=t.TOWNS.filter(z=>z.lots&&z.kind==='castle');
   ok(C.length>=2&&C.every(z=>!CP.of(z)&&!z.lots.find(l=>l.k==='centre').p&&!t.MapPlan.of(z).plan),'off, a world laid out anew: none of its '+C.length+' cities has a plan (the fitted ring)');
   ok(cas.some(z=>CP.of(z)),'its castles keep theirs')}
 }finally{Math.random=r0;window.requestAnimationFrame=raf;X.on=on0;X.dryOnly=dry0;K.on=kon;t.Router.holdings()}
});
