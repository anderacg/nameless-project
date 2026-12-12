'use strict';
/* ---------- a fort's or a castle's plan on the map (doc/CASTLE_LAYOUT_DESIGN.md §2, §3, §4.2, §6, step 3; the owner,
   2026-12-07: "make it like a real castle layout", "Please complete 3 as well") ----------
   The plan comes first (§2 rule 1): its curtain's box, its gate, its court and the slots its buildings take are set before
   anything is built. Then its roads are brought to its gate (world/streets.js), its buildings put into its slots (world/lots.js
   Layout init) and its wall laid on its box (world/mapplan.js). Its rows: data/castleplans.js CASTLE_PLANS.
   - its keep stays on the holding's own tile, and the plan is laid round it: at the back, its gate on the side of its greater
     road (a fort's hall across from its gate; a castle's keep in its own ward at a back corner);
   - its sides are on the slot grid (world/lots.js LOT_GRID), counted from its keep, so a slot stands a tile off its wall on the
     north, east and west and two on the south (a wall hides the tile north of it, TOWN_WALL.pad);
   - its court is what its walls' bands leave before its keep: nothing is built on it, nor on its ways (from its gate straight
     in to its court, from its court to its keep's door), and a street is laid nowhere else within (bars);
   - every other place on the grid within is a slot (slots): its inner works and houses take the best by the wall each likes
     (slot); what finds none stands outside, before its gate (fore, out), with its works;
   - the seed's hand (§4.2): its size, its mirror, each corner's cut, its gate's place along its front, its postern's;
   - the land's (make, cost): its front on each side, mirrored or not, each size, its keep a step off its place: the one with
     the least water, rock and other holdings' land within and under its curtain, its front toward its greater road. Then its
     wall's own land rules as before (MapPlan bank, step). None dry enough: no plan, and the ring is fitted as before.
   - its arrangement (§4.1, §4.4, step 5; the owner, 2026-12-07: "All, I love them all!", "Ok go step 4, 5 and 6"): a row of
     its kind's (CASTLE_PLANS.use), chosen by its land, its culture, its neighbour and its seed (choose, land, LAND); where
     that row finds no place, the next, A the last. A, the first: a fort's stockade, a castle's corner keep. One ward each so
     far: a castle's F, the Water castle (its keep a corner tower of its curtain, tower); a fort's C, the Ringwork (round,
     whatever its culture's trace), E, the Road fort (long and narrow along its great road, its gate at one end, along), F,
     the Horde ring (round, its dwellings spread round its court, ring).
   - its back to cover (§4.4 rule 0, step 5c; the owner, 2026-12-08: "normally they have mountains cover their back, other
     wise it is useless"): a side is covered where water, rock or a fall of two levels holds a third of the land past it
     (shield, cover); where one is, its back is turned to it and its keep's ward put in its best covered corner (covered,
     backs); a castle with none anywhere keeps in its middle (bare: its ring row first). Its rows: CASTLE_PLANS.cover.
   Saved with its centre's lot (rec, the lot's p: holding.js saveRec), so a loaded game has the plan it was laid out by; a
   saved game from before the plans has none and keeps its fitted ring. ---------- */
class CastlePlan{
  // (a holding's: its centre's own as it was laid out; none laid out yet: fitted to its land; null: none, the fitted ring)
  // (a city's: its own class, world/cityplan.js)
  static of(t){if(CityPlan.on(t))return CityPlan.of(t);const K=CASTLE_PLANS.on&&CASTLE_PLANS[t.kind];if(!K)return null;const c=(t.lots||[]).find(l=>l.k==='centre');
    if(!c)return CastlePlan.fit(t);if(!c.p||!K[c.p[0]])return null;
    return CastlePlan.made.get(c.p)||new CastlePlan(t,c.p)}
  // (the widest of a holding's own inner works, tiles a side: its first type's (a brewery's 4); 2 where it has none)
  static widest(t){return Math.max(2,...INNER.filter(k=>bldLv(t,k)).map(k=>lotSize(estateTypes(t,k)[0])))}
  // (the other holdings' plans: what a holding's own streets, led roads and works' tracks keep out of)
  static others(t){return TOWNS.filter(o=>o!==t).map(o=>CastlePlan.of(o)).filter(Boolean)}
  // (the walls it keeps clear of, each a box of its line's tiles: every other walled holding's. One planned before it (TOWNS'
  // order): its plan's curtain; one with no plan: what its houses may fill, its ring's reach and a wall's room round its
  // centre (est: no lot stands yet when a plan is fitted). One planned after it keeps clear of it in its turn)
  static walls(t){const F=CASTLE_PLANS.fit,ti=TOWNS.indexOf(t),o=[];
    TOWNS.forEach((z,i)=>{if(z===t||wallOf(z)<=0)return;const K=CASTLE_PLANS.on&&CASTLE_PLANS[z.kind]||CityPlan.on(z);if(K&&i>ti)return;const P=K?CastlePlan.fit(z):null,r=z.T.ring+F.ring[1];
      o.push(P?{x0:P.box.x0-1,y0:P.box.y0-1,x1:P.box.x1+1,y1:P.box.y1+1}:{x0:z.tx-r,y0:z.ty-r,x1:z.tx+r,y1:z.ty+r,est:true})});return o}
  // (fitted to its land, once a world: the roads as the generator laid them, so it is the same whenever it is asked. A city's
  // asked for while its works are still chosen (no bld: world/buildings.js Buildings#init asks for their spots), made again
  // once they are: its room for the works it was given (Sunreach's brewery))
  static fit(t){const k=CastlePlan.kept.get(t);if(k&&k.of===WM&&!(k.early&&t.bld))return k.plan;const city=CityPlan.on(t),plan=(city?CityPlan:CastlePlan).make(t);
    CastlePlan.kept.set(t,{of:WM,plan,early:city&&!t.bld});return plan}
  // (the least box its keep may stand in, its sides on the slot grid: a tile of yard west and east of it, a slot's row north of it)
  static least(t){const k=centreBox(t),r=LOT_GRID.rows;return{x0:k.x-1,x1:k.x+k.n+(k.n&1),y0:t.ty+1-r*Math.ceil((k.n+1)/r),y1:t.ty+2}}
  // (a gate's tiles from a corner at least: CASTLE_PLANS.gate corner; a cut one's (c half tiles): past its cut's end and a tower)
  static clear(c){return c?((c+1)>>1)+1:CASTLE_PLANS.gate.corner}
  // (its wall is round, laid as eight sides (world/mapplan.js): by its culture's trace, or by its row (a ringwork, a horde ring))
  static round(t,row){const X=TOWN_WALL;return X.diag&&X.oct>0&&(!!(row&&row.round)||Trace.of(t,holdingCulture(t))==='round')}
  // (dry land a way may run on: no water, ford, rock, ore or bridge)
  static dry(i){const k=tiles[i];return i>=0&&i<MW*MH&&passable(k)&&k!==T_FORD&&DEP_AT[i]<0&&!MapPlan.bridges()[i]}
  // (the side its greater roads come from, a unit's [x, y]: its great roads', else its tracks'; null: none, or from all round)
  static roadSide(t){const F=CASTLE_PLANS.fit,far=v=>Math.abs(v%MW-t.tx)+Math.abs(Math.floor(v/MW)-t.ty),R=(WM.roads||[]).filter(r=>!r.est&&(r.a===t.name||r.b===t.name)),G=R.filter(r=>r.kind==='road');let x=0,y=0;
    for(const rd of G.length?G:R){const P=MapPlan.pathOf(rd),N=P.length;if(N<2)continue;const v=far(P[N-1])<=far(P[0])?P[Math.max(0,N-1-F.look)]:P[Math.min(N-1,F.look)],dx=v%MW-t.tx,dy=Math.floor(v/MW)-t.ty,d=Math.hypot(dx,dy)||1;x+=dx/d;y+=dy/d}
    const d=Math.hypot(x,y);return d>.2?[x/d,y/d]:null}
  /* (the land round a holding, as its rows' tests read it (CastlePlan.LAND, CASTLE_PLANS.land), once a world. Its four sides
     (N, E, S, W: the tiles within r of its own, each on the side it lies most toward): wet, rock: the share of each that is
     water, or rock and ore. rise: how far its own tile stands over the land r tiles out (WM.elev's own count). roads: its
     great roads, how many (two or more: a great road runs through it, on its way to another holding); road: their line, a
     unit's [x, y] (read as roadSide reads a side; null: none). free: the dry tiles through its own from west to east and
     from north to south, r each way at most) */
  static land(t){const k=CastlePlan.lands.get(t);if(k&&k.of===WM)return k.land;
    const C=CASTLE_PLANS.land,r=C.r,n=[0,0,0,0],wet=[0,0,0,0],rock=[0,0,0,0],E=WM.elev,own=t.ty*MW+t.tx;let rim=0,rn=0;
    for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){const x=t.tx+dx,y=t.ty+dy;if(x<0||y<0||x>=MW||y>=MH||!dx&&!dy)continue;
      const i=y*MW+x,q=tiles[i],s=Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):dy>0?2:0;
      n[s]++;if(q===T_WATER||q===T_FORD)wet[s]++;else if(!passable(q)||DEP_AT[i]>=0)rock[s]++;
      if(E&&Math.max(Math.abs(dx),Math.abs(dy))===r){rim+=E[i];rn++}}
    const run=d=>{let c=0;for(let v=own+d,q=1;q<=r&&v>=0&&v<MW*MH&&Math.abs(v%MW-t.tx)<=r&&CastlePlan.dry(v);v+=d,q++)c++;return c},
      far=v=>Math.abs(v%MW-t.tx)+Math.abs(Math.floor(v/MW)-t.ty),look=CASTLE_PLANS.fit.look,D=[];
    for(const rd of WM.roads||[]){if(rd.est||rd.kind!=='road'||rd.a!==t.name&&rd.b!==t.name)continue;const P=MapPlan.pathOf(rd),N=P.length;if(N<2)continue;
      const v=far(P[N-1])<=far(P[0])?P[Math.max(0,N-1-look)]:P[Math.min(N-1,look)],dx=v%MW-t.tx,dy=Math.floor(v/MW)-t.ty,d=Math.hypot(dx,dy)||1;D.push([dx/d,dy/d])}
    let x=0,y=0;for(const d of D){x+=d[0];y+=d[1]}if(D.length&&Math.hypot(x,y)<.2)[x,y]=D[0];const h=Math.hypot(x,y);
    // (cliff: each side's straightest rock, the most of a line across it (C.line tiles, centred) that is rock, C.from to r tiles out)
    const cliff=[0,1,2,3].map(s=>{const [ox,oy]=CastlePlan.OUT[s],hw=C.line>>1;let m=0;for(let d=C.from;d<=r;d++){let k=0;
      for(let a=-hw;a<=hw;a++){const x=t.tx+ox*d+(oy?a:0),y=t.ty+oy*d+(ox?a:0),i=y*MW+x;if(x>=0&&y>=0&&x<MW&&y<MH&&tiles[i]!==T_WATER&&tiles[i]!==T_FORD&&(!passable(tiles[i])||DEP_AT[i]>=0))k++}
      m=Math.max(m,k/(2*hw+1))}return m});
    const land={wet:wet.map((v,i)=>v/(n[i]||1)),rock:rock.map((v,i)=>v/(n[i]||1)),rise:E&&rn?E[own]-rim/rn:0,roads:D.length,road:h?[x/h,y/h]:null,free:[run(-1)+run(1)+1,run(-MW)+run(MW)+1],cliff};
    CastlePlan.lands.set(t,{of:WM,land});return land}
  /* (how well side s (0 north .. 3 west) of box b is guarded, 0 to 1 (§4.4 rule 0, step 5c; the owner, 2026-12-08: "normally
     they have mountains cover their back"): the share of the land 1 to CASTLE_PLANS.cover reach tiles out past it, along it and
     wide more each way, that is water (no ford), rock (a mountain, a cliff) or fall levels or more under its keep's tile (a steep
     fall; GEN_RELIEF.per a level), over share, 1 at most: 1, that side covered) */
  static shield(t,b,s){const C=CASTLE_PLANS.cover,E=WM.elev,e=E?E[t.ty*MW+t.tx]-C.fall*GEN_RELIEF.per:-1,ns=!(s&1);let n=0,k=0;
    for(let a=(ns?b.x0:b.y0)-C.wide;a<=(ns?b.x1:b.y1)+C.wide;a++)for(let d=1;d<=C.reach;d++){const x=ns?a:s===1?b.x1+d:b.x0-d,y=ns?(s===0?b.y0-d:b.y1+d):a;
      if(x<0||y<0||x>=MW||y>=MH)continue;const i=y*MW+x,q=tiles[i];n++;if(q===T_WATER||q!==T_FORD&&!passable(q)||E&&E[i]<=e)k++}
    return n?Math.min(1,k/n/C.share):0}
  // (each side's cover round its keep's least box (shield), once a world: what its plan turns its back to)
  static cover(t){const k=CastlePlan.covers.get(t);if(k&&k.of===WM)return k.c;const L=CastlePlan.least(t),c=[0,1,2,3].map(s=>CastlePlan.shield(t,L,s));
    CastlePlan.covers.set(t,{of:WM,c});return c}
  // (no side of it covered, where cover counts (CASTLE_PLANS.cover on): a castle's keep goes to the middle, choose)
  /* (its realm's seat (doc/CASTLE_LINES_LEVELS_DESIGN.md §2.3, T1): a castle of great walls, its people's among CASTLE_PLANS.lines
     folk, the castle of its realm nearest its realm's capital (one a realm at most): a concentric castle's (G, land seat, on
     ground no rise)) */
  static seat(t){if(t.kind!=='castle'||wallOf(t)<3||!CASTLE_PLANS.lines.folk.includes(holdingCulture(t)))return false;const f=HOME[t.name],c=f&&realmCapital(f);if(!c)return false;
    const d=o=>(o.tx-c.tx)*(o.tx-c.tx)+(o.ty-c.ty)*(o.ty-c.ty);return TOWNS.filter(o=>o.kind==='castle'&&HOME[o.name]===f).reduce((a,o)=>d(o)<d(a)?o:a,t)===t}
  // (the lines of its walls beyond its main one: a concentric castle's outer line, 1 (doc/CASTLE_LINES_LEVELS_DESIGN.md §2.4, T2);
  // 0 any other, or its plan not made yet)
  static extra(t){const P=CastlePlan.of(t);return P&&P.main?1:0}
  /* (its plan with an outer wall raised round it (doc/CASTLE_LINES_LEVELS_DESIGN.md §2.3, T5: the estate's "Raise an outer
     wall"; CASTLE_PLANS.lines.raise): a castle of its walls or better and one line. Its curtain becomes its main line, the
     lists (lists tiles) and a new curtain go round it, its old gate its main gate (its record's 18th: that tile), the new one
     lines.turn tiles along its front at least (out of line), the nearest that leaves a way through. Its new curtain, its lists
     and room tiles past it: dry land, no lot or field, no other holding's walls. {rec, plan}; {why}: none, and why. Kept till
     its plan or its lots change) */
  static raised(t){const R=CASTLE_PLANS.lines.raise,P=CastlePlan.of(t);
    if(!R||t.kind!=='castle'||!P||!(P instanceof CastlePlan))return{why:'none'};if(P.main)return{why:'raised'};if(wallOf(t)<R.wall)return{why:'wall'};
    const k=MapPlan.key(t),c=CastlePlan.raises.get(t);if(c&&c.of===WM&&c.k===k&&c.rec===P.rec)return c.v;
    const v=CastlePlan.raiseOf(t,P,R);CastlePlan.raises.set(t,{of:WM,k,rec:P.rec,v});return v}
  // (what stands where an outer wall raised round plan P would go (raised): {B: its new curtain's box, lots: the lots and
  // fields' tiles there, land: the tiles of it not dry land (water, rock, ore, a bridge), walls: other holdings' walls there,
  // edge: the map's edge there})
  static raiseRoom(t,P,R=CASTLE_PLANS.lines.raise){const d=R.lists+1,b=P.box,B={x0:b.x0-d,y0:b.y0-d,x1:b.x1+d,y1:b.y1+d},m=R.room+MapPlan.moatOf(t),
      Q=CastlePlan.others(t),old=(x,y)=>x>=b.x0-1&&x<=b.x1+1&&y>=b.y0-1&&y<=b.y1+1,o={B,lots:[],land:[],walls:0,edge:0};
    for(let y=B.y0-1-m;y<=B.y1+1+m;y++)for(let x=B.x0-1-m;x<=B.x1+1+m;x++){if(old(x,y))continue;if(x<0||y<0||x>=MW||y>=MH){o.edge++;continue}
      const i=y*MW+x;if(OCC&&OCC[i]>0)o.lots.push(i);if(x>=B.x0-1&&x<=B.x1+1&&y>=B.y0-1&&y<=B.y1+1&&!CastlePlan.dry(i))o.land.push(i);
      if(Q.some(q=>x>=q.out.x0&&x<=q.out.x1&&y>=q.out.y0&&y<=q.out.y1))o.walls++}
    return o}
  static raiseOf(t,P,R){const n0=R.lists,W=CastlePlan.raiseRoom(t,P,R),B=W.B;
    if(!P.at||P.rec[6]<0)return{why:'none'};if(W.lots.length||W.land.length||W.walls||W.edge)return{why:'room'};
    const f=P.f,ns=!(f&1),[ox,oy]=CastlePlan.OUT[f],[gx,gy]=P.at,a0=ns?gx:gy,c=P.cuts,h=CastlePlan.clear,G=CASTLE_PLANS.gate,T=CASTLE_PLANS.lines.turn,
      lo=ns?B.x0+h(f?c[3]:c[0]):B.y0+h(f===1?c[1]:c[0]),hi=ns?B.x1-h(f?c[2]:c[1]):B.y1-h(f===1?c[2]:c[3]),side=t.seed&1?1:-1,all=[];
    for(let a=lo;a<=hi;a++)if(Math.abs(a-a0)>=T)all.push(a);
    all.sort((p,q)=>Math.abs(p-a0)-Math.abs(q-a0)||side*(p-q));
    for(const a of all){const x=ns?a:f===1?B.x1+1:B.x0-1,y=ns?(f===2?B.y1+1:B.y0-1):a;let ok=true;
      for(let q=1;q<=G.out&&ok;q++)ok=CastlePlan.dry((y+oy*q)*MW+x+ox*q);if(!ok)continue;
      const rec=P.rec.slice(0,16);rec[1]=B.x0;rec[2]=B.y0;rec[3]=B.x1;rec[4]=B.y1;rec[6]=x;rec[7]=y;rec[13]=-1;if(rec.length<16)rec[15]=null;rec[16]=n0;rec[17]=gy*MW+gx;
      const N=new CastlePlan(t,rec);if(N.bad||!N.mgate)continue;N.postern(seeded(t.seed*733+47)());return{rec,plan:N}}
    return{why:'gate'}}
  /* (a road's path P0 (WM.roads' path, either way) led anew for an outer wall raised round it (raised; world/ringroads.js
     raised): from where it first comes to its new curtain, round outside it to its gate (dry land, or a road; no lot), in by
     that gate and through its lists by its way (ways) to its old gate, and on in as it ran. {path (as P0 runs), gone: the
     tiles it ran on that it leaves, link: the tiles of its new stretch}; null: none to lead (it comes by its gate already, never
     reaches its old gate, or finds no way round: it keeps a gate of its own where it crosses, world/mapplan.js) */
  leadOf(P0){const t=this.t,b=this.box,g=this.at&&this.at[1]*MW+this.at[0],M=this.mgate;if(!M||g==null||this.rec[17]==null)return null;
    const far=v=>Math.abs(v%MW-t.tx)+Math.abs(Math.floor(v/MW)-t.ty),rev=P0.length>1&&far(P0[0])<far(P0[P0.length-1]),Q=rev?P0.slice().reverse():P0,
      on=(x,y)=>x>=b.x0-1&&x<=b.x1+1&&y>=b.y0-1&&y<=b.y1+1,mt=M[1]*MW+M[0],k=Q.findIndex(v=>on(v%MW,(v-v%MW)/MW)),e=Q.indexOf(mt);
    if(k<1||e<k||Q[k]===g)return null;
    const [ox,oy]=CastlePlan.OUT[this.f],bf=g+oy*MW+ox,r=CASTLE_PLANS.lines.raise.room+4,
      ok=(x,y)=>!on(x,y)&&x>=b.x0-r&&x<=b.x1+r&&y>=b.y0-r&&y<=b.y1+r&&!(OCC&&OCC[y*MW+x]>0)&&(CastlePlan.dry(y*MW+x)||tiles[y*MW+x]===T_ROAD),
      out=CastlePlan.bfs(Q[k-1],ok,v=>v===bf),W=this.ways,ig=W.indexOf(g),im=W.indexOf(mt);
    if(!out||ig<0||im<ig)return null;
    const link=[...out,...W.slice(ig,im+1)],path=[...Q.slice(0,k-1),...link,...Q.slice(e+1)],keep=new Set(path),gone=Q.slice(k-1,e+1).filter(v=>!keep.has(v));
    return{path:rev?path.reverse():path,gone,link}}
  // (the shortest way of tiles from s to the first that ends it, four ways, through tiles ok(x, y) (s itself need not be): its
  // tiles, s first; null: none)
  static bfs(s,ok,end){const from=new Map([[s,-1]]),q=[s];let e=end(s)?s:-1;
    for(let h=0;h<q.length&&e<0;h++){const v=q[h],x=v%MW,y=(v-x)/MW;for(const [dx,dy] of CastlePlan.OUT){const X=x+dx,Y=y+dy,u=Y*MW+X;
      if(X<0||Y<0||X>=MW||Y>=MH||from.has(u)||!ok(X,Y))continue;from.set(u,v);if(end(u)){e=u;break}q.push(u)}}
    if(e<0)return null;const o=[];for(let v=e;v>=0;v=from.get(v))o.unshift(v);return o}
  // (raised: its outer wall laid (raised's), its centre's lot given the new record, and the map's walls and roads laid again by
  // it: its roads led round its new curtain to its gate (leadOf; world/ringroads.js). False: none may be)
  static raise(t){const r=CastlePlan.raised(t),c=r.rec&&(t.lots||[]).find(l=>l.k==='centre');if(!c)return false;c.p=r.rec;CastlePlan.raises.delete(t);
    const P=CastlePlan.of(t);if(OCC)for(const v of P.free)if(!OCC[v])OCC[v]=-2;MapPlan.kept.delete(t);t._spots=null;
    if(typeof RingRoads!=='undefined')RingRoads.relay();if(typeof WorldArt!=='undefined'){WorldArt.plan=null;if(WorldArt.forget)WorldArt.forget(0,0,MW*TILE,MH*TILE)}
    return true}
  // (the days a lord's siege of it takes: 2 and its wall's level, CASTLE_PLANS.lines.days times as many a line beyond its main one)
  static siegeDays(t){return Math.ceil((2+wallOf(t))*CASTLE_PLANS.lines.days**CastlePlan.extra(t))}
  static bare(t){const C=CASTLE_PLANS.cover;return !!C&&C.on&&CastlePlan.cover(t).every(v=>v<1)}
  // (the row of the nearest holding of its kind fitted before it (TOWNS' order, as walls); null: none, or it has no plan)
  static nearRow(t){const ti=TOWNS.indexOf(t);let z=null,bd=Infinity;
    TOWNS.forEach((o,i)=>{const d=Math.hypot(o.tx-t.tx,o.ty-t.ty);if(i<ti&&o.kind===t.kind&&d<bd){bd=d;z=o}});const P=z&&CastlePlan.fit(z);return P?P.key:null}
  /* (the rows it may be laid out by (§4.4), the first the one chosen, the rest what it falls back to where that one finds no
     place, A the last. 1, the land: a row whose test passes is taken: of its ground (its land, CastlePlan.LAND), or of its
     people (its folk: the elves' ringwork, the Horde's ring). 2, its culture: where several pass, its weights among them
     (CASTLE_PLANS.like); where none does, the rows it favours, but one that needs its ground (need) only where its test
     passes; none favoured: A. 3, its neighbour: not the row of the nearest holding of its kind fitted before it, where
     another is left. 4, its seed picks among what is left, by their weights. among: how many it was picked among, before
     its neighbour's was left out; pass: the rows whose tests passed. K, rows: a city's own, CITY_PLANS. 0, before all: its back
     to cover (step 5c): with no side covered (bare), a castle's row with its keep in the middle (keep ring: C) first; bare: so.
     A row of a land in FIRST (a castle's G, its realm's seat; a city's G, an outer town) is out of these: tried before them
     all where its test passes) */
  static choose(t,K=CASTLE_PLANS,rows=K[t.kind]||{}){const all=(K.use[t.kind]||['A']).filter(k=>rows[k]),seat=all.filter(k=>CastlePlan.FIRST.includes(rows[k].land)),
      o=CastlePlan.chooseOf(t,K,rows,all.filter(k=>!seat.includes(k))),s=seat.filter(k=>CastlePlan.LAND[rows[k].land](CastlePlan.land(t),t,rows[k]));
    return s.length?Object.assign([...s,...o],{among:o.among,pass:[...s,...o.pass],bare:o.bare}):o}
  // (choose's rows but a seat's (land seat: its realm's seat's only, before the rest where its test passes), use: those in use)
  static chooseOf(t,K,rows,use){const mid=K===CASTLE_PLANS&&t.kind==='castle'?use.find(k=>rows[k].keep==='ring'):null,
      bare=!!mid&&CastlePlan.bare(t),lead=o=>bare?Object.assign([mid,...o.filter(k=>k!==mid)],{among:o.among,pass:o.pass,bare}):o;
    if(use.length<2)return lead(Object.assign(use,{among:use.length,pass:[]}));
    const L=CastlePlan.land(t),cu=holdingCulture(t),W=(K.like[cu]||{})[t.kind]||{},wt=k=>W[k]||K.pick.base,
      pass=k=>{const g=rows[k].land;return !!g&&g!=='open'&&CastlePlan.LAND[g](L,t)||(rows[k].folk||[]).includes(cu)},
      land=use.filter(pass),may=use.filter(k=>pass(k)||k==='A'||W[k]>0&&!rows[k].need),fav=may.filter(k=>W[k]>0),
      first=land.length?land:fav.length?fav:['A'],nb=first.length>1?CastlePlan.nearRow(t):null,
      // (a row only where its land is (need), that land rarer, before the rest where its test passes: a Promontory before a sylvan's Ringwork)
      top=first.filter(k=>rows[k].need&&k!==nb),pool=top.length?top:first.includes(nb)?first.filter(k=>k!==nb):first,R=seeded(t.seed*733+31);
    // (its stream's second: the first of a small seed's falls in a narrow band)
    let pick=pool[0],r=(R(),R())*pool.reduce((a,k)=>a+wt(k),0);for(const k of pool){pick=k;r-=wt(k);if(r<0)break}
    const by=(a,b)=>wt(b)-wt(a),o=[pick,...first.filter(k=>k!==pick).sort(by),...may.filter(k=>!first.includes(k)&&k!=='A').sort(by)];
    if(!o.includes('A')&&use.includes('A'))o.push('A');
    return lead(Object.assign(o,{among:first.length,pass:land}))}
  /* (a plan's record: [its row, x0, y0, x1, y1: the tiles within its curtain, its front (0 north, 1 east, 2 south, 3 west),
     its gate's tile x, y (on its line; -1: not set yet), its corners' cuts (nw, ne, se, sw: half tiles, as a wall's are), its
     ward's side (0 west, 1 east; -1 none), its postern's tile (-1 none), its wide band's side (as its front; -1 none)].
     f: its front; nx, ny: the slot grid's steps it is wider and deeper than the least; m: mirrored; sh: its keep a step off
     its place; pick: the seed's hand. Null: no such box) */
  static rec(t,row,key,f,nx,ny,m,sh,pick){const L=CastlePlan.least(t),ns=!(f&1),k=centreBox(t),n0=row.lists?CastlePlan.pickIn(row.lists,pick.x[1]):0,ls=n0?n0+1:0;let a,c,d,e,wd=-1,svc;
    if(row.keep==='corner'||row.keep==='tower'){const tw=row.keep==='tower';if(sh<0||tw&&sh)return null;
      // (its ward at a back corner, its keep a tile or three off the curtain there)
      const w=tw?0:(pick.wa+sh)%2,west=ns?!m:f===1;if(west){a=w;c=nx-a}else{c=w;a=nx-c}
      if(ns?f===2:!m){d=0;e=ny}else{e=0;d=ny}wd=west?0:1;svc=ns?(west?1:3):2}
    // (its hall at the middle of its back, the odd step by its mirror; its wide band on the side with more room. A ring's
    // keep's ward its back's room behind it, r steps of the grid)
    else if(ns){const r=row.keep==='ring'?Math.ceil((row.back+row.pad)/LOT_GRID.rows):0;a=((nx+m)>>1)+sh;c=nx-a;if(f===2){d=r;e=ny-r}else{e=r;d=ny-r}svc=m?3:1}
    else{const r=row.keep==='ring'?Math.ceil((row.back+row.pad)/LOT_GRID.cell):0;d=((ny+m)>>1)+sh;e=ny-d;if(f===1){a=r;c=nx-r}else{c=r;a=nx-r}svc=2}
    if(row.tall)wd=0;
    if(a<0||c<0||d<0||e<0)return null;
    // (a concentric castle's: its lists and its main line round the box its row gives, ls tiles a side)
    const x0=L.x0-LOT_GRID.cell*a-ls,x1=L.x1+LOT_GRID.cell*c+ls,y0=L.y0-LOT_GRID.rows*d-ls,y1=L.y1+LOT_GRID.rows*e+ls,round=CastlePlan.round(t,row),n=Math.min(x1-x0+1,y1-y0+1),
      // (a corner's cut: the seed's, an odd count of half tiles as a wall's are; a round wall's its shape's. None into its keep's
      // own yard; its wide band's front corner square, where its widest building stands; a plan with lists, none into its main
      // line's corner, a tile of its lists left round it (a Horde hillfort's eight sides, LINES 15's Dustmaw))
      room=[2*(k.x-1-x0+k.y-1-y0),2*(x1-k.x-k.n+k.y-1-y0),2*(x1-k.x-k.n+y1-k.y-k.n),2*(k.x-1-x0+y1-k.y-k.n)].map(r=>ls?Math.min(r,4*ls-5):r),wide=f===0||svc===0?(f===1||svc===1?1:0):f===1||svc===1?2:3,
      // (a wedge's front corners cut deep, its back square; a shell's back corners round; a row in steps square at its back)
      back=i=>i===(f+2)%4||i===(f+3)%4,
      cut=room.map((r,i)=>{let q=round?Math.max(3,Math.round(n*2*TOWN_WALL.oct)|1):row.wedge?(back(i)?0:2*CastlePlan.pickIn(row.wedge,pick.x[3])+1):row.shell&&back(i)?2*CastlePlan.pickIn(row.shell,pick.x[2])+1:
        row.bite&&back(i)?0:pick.cut[i]&&i!==wide?2*pick.cut[i]+1:0;while(q>r)q-=2;return q<3?0:q});
    // (a row round by its plan: every corner cut, else no such box; a shell: its back corners)
    if(row.round&&cut.some(c=>!c)||row.shell&&cut.some((c,i)=>back(i)&&!c))return null;
    const o=[key,x0,y0,x1,y1,f,-1,-1,...cut,wd,-1,svc];if(n0)o.push(null,n0);if(row.keep!=='row'&&row.keep!=='ring')return o;
    /* (its wards (§4.5), the keep's first, each [x0, y0, x1, y1] (its record's last, flat). A ring's: its keep's least box pad
       tiles wider a side. A row's: from its back, each its keep's least box w tiles wider a side (as wide as its curtain where
       that leaves it less than three: a wall's yard between), as wide as the one behind it at least, the first that box's depth,
       the rest d deep (the seed's), a wall's row between; what is left before them its bailey, six tiles deep at least. A ring's
       ward and a yard round it within its curtain, its cut corners cut no deeper than that leaves it: Redspire's stood in its south-east one) */
    const W=[];if(row.keep==='ring'){const p=row.pad,w=[L.x0-p,L.y0-p,L.x1+p,L.y1+p],g=[w[0]-2-x0,w[1]-2-y0,x1-w[2]-2,y1-w[3]-2];
      if(g.some(v=>v<0))return null;[g[0]+g[1],g[2]+g[1],g[2]+g[3],g[0]+g[3]].forEach((r,i)=>{let q=o[8+i];while(q>2*r)q-=2;o[8+i]=q<3?0:q});W.push(w)}
    else{const A0=ns?x0:y0,A1=ns?x1:y1,la=ns?[L.x0,L.x1]:[L.y0,L.y1],Ld=ns?L.y1-L.y0+1:L.x1-L.x0+1,
        rect=(q0,q1,a0,a1)=>ns?[a0,f===2?y0+q0:y1-q1,a1,f===2?y0+q1:y1-q0]:[f===1?x0+q0:x1-q1,a0,f===1?x0+q1:x1-q0,a1];let q=0,b0=la[0],b1=la[1];
      row.wards.forEach((R,i)=>{const n=i?CastlePlan.pickIn(R.d,pick.x[i]):Ld;let a0=la[0]-R.w,a1=la[1]+R.w;if(a0-A0<3)a0=A0;if(A1-a1<3)a1=A1;
        b0=a0=Math.min(a0,b0);b1=a1=Math.max(a1,b1);W.push(rect(q,q+n-1,a0,a1));q+=n+1});
      if((ns?y1-y0+1:x1-x0+1)-q<6)return null}
    o.push(W.flat());return o}
  // (the seed's pick r of the counts lo to hi)
  static pickIn([lo,hi],r){return lo+Math.min(hi-lo,Math.floor(r*(hi-lo+1)))}
  // (its plan: by the row chosen for it (choose), else by the next that finds a sound place (sure, sound); none of them: by
  // its last (A) at a dry place its roads are led to (dry, led), as before step 5; null: none (its ring fitted as before the plans). First the place that leaves it every work it has and holds
  // its houses (keeps: Skullrock's castle stood over its mine's rock, the mine lost), at any row and size; none does: one that
  // leaves it its works; neither sound: its last's so, else as it is fitted (TOWN_WALL.dryOnly: never one that costs it a work,
  // its dry places fewer: Redspire's took its mine))
  static make(t){if(!CASTLE_PLANS.on||!LOT_GRID.on||!CASTLE_PLANS[t.kind])return null;if(typeof landFresh==='function')landFresh();
    const L=CastlePlan.choose(t),C=CASTLE_PLANS.cover;if(!L.length)return null;CastlePlan.spared.set(t,[]);CastlePlan.backed.delete(t);
    // (a realm's seat's own row first where it is chosen (castle G, doc/CASTLE_LINES_LEVELS_DESIGN.md §2.3): one that keeps its works
    // though its houses stand outside its walls, as a town below a great castle, before any other row; CASTLE_PLANS.lines.tries of
    // its places tried for its works, its lists wide over a mine's vein)
    if(['seat','hillfort'].includes(CASTLE_PLANS[t.kind][L[0]].land))for(const sure of [2,1])for(const keep of [2,1]){const P=CastlePlan.tryRow(t,L[0],sure,keep,false,CASTLE_PLANS.lines.tries);if(P)return P}
    // (its back to cover first (§4.4 rule 0, step 5c): where a side of it is covered, by the rows in their order, a sound place
    // with no other holding's road by it whose back is (backs; a row with its keep in the middle as it is); backed: the row so taken)
    if(C&&C.on&&CastlePlan.cover(t).some(v=>v>=1))for(const keep of [2,1])for(const key of L){const P=CastlePlan.tryRow(t,key,2,keep,true);if(P){CastlePlan.backed.set(t,key);return P}}
    for(const sure of [2,1])for(const keep of [2,1])for(const key of L){const P=CastlePlan.tryRow(t,key,sure,keep);if(P)return P}
    // (A where it is one of them, though the seed picked it first: Brammarch, world 10, its last B had no such place. Step 5c on
    // (CASTLE_PLANS.cover last): more of its places tried for one that keeps its works, before one that may cost it a work
    // (the test world's Redspire and Highmoor, their cheapest places over their mines' veins))
    const last=L.includes('A')?'A':L[L.length-1];
    if(C&&C.on&&C.last)for(const keep of [2,1]){const P=CastlePlan.tryRow(t,last,0,keep,false,C.last);if(P)return P}
    for(const keep of TOWN_WALL.dryOnly?[2,1]:[2,1,0]){const P=CastlePlan.tryRow(t,last,0,keep);if(P)return P}
    return null}
  // (a row's plan that suits its land best: every front, size, mirror and step, the seed's own costing the least (a row that
  // holds (holds): by its own sizes, the least, each step past it costing as a size not the seed's); null: none.
  // A row laid along its road (along): its front at one end of that road's line, no other. sure: a sound one only (2: and no other holding's road by it, sound's roads), else a dry one its roads are led to; keep: one
  // that keeps every work of the holding's (2: and holds its houses too), the cheapest first, CASTLE_PLANS.fit.keep of them at most,
  // none barred (cost); none does: the row's
  // key noted (CastlePlan.spared, the holding's: the rows it was spared for its works). back: one whose back is covered only (backs);
  // most: how many places are tried for its works, F.keep where none is given)
  static tryRow(t,key,sure,keep,back,most){const r0=CASTLE_PLANS[t.kind][key],row=r0.holds?{...r0,...r0.holds}:r0,ax=row.along?CastlePlan.land(t).road:null,
      F=CASTLE_PLANS.fit,R=seeded(t.seed*733+29),L=CastlePlan.least(t),lw=L.x1-L.x0+1,lh=L.y1-L.y0+1,
      pick={m:R()<.5?0:1,wa:R()<.5?0:1,fx:R(),fy:R(),gf:R(),pf:R(),turn:[R(),R(),R(),R()],cut:[0,1,2,3].map(()=>row.cuts[Math.floor(R()*row.cuts.length)]),x:[R(),R(),R(),R()]},
      opts=([lo,hi],base,unit)=>{const o=[];for(let q=0;base+unit*q<=hi;q++)if(base+unit*q>=lo)o.push(q);return o.length?o:[Math.max(0,Math.ceil((lo-base)/unit))]},
      of=(O,r)=>O[Math.min(O.length-1,Math.floor(r*O.length))],dir=CastlePlan.roadSide(t),W=CastlePlan.walls(t),rd=CastlePlan.round(t,row)?row.grow||F.round[t.kind]:[0,0],more=(q,d)=>[q[0]+d,q[1]+d],all=[];
    for(let f=0;f<4;f++){const ns=!(f&1),NX=opts(more(ns?row.front:row.deep,rd[0]),lw,LOT_GRID.cell),NY=opts(more(ns?row.deep:row.front,rd[1]),lh,LOT_GRID.rows),px=of(NX,pick.fx),py=of(NY,pick.fy),[ox,oy]=CastlePlan.OUT[f],
        side=dir?F.side*(1-ox*dir[0]-oy*dir[1])/2:0;if(row.along&&!(ax&&Math.abs(ox*ax[0]+oy*ax[1])>=Math.SQRT1_2))continue;
      for(const nx of NX)for(const ny of NY)for(let m=0;m<2;m++)for(const sh of [0,1,-1]){const rec=CastlePlan.rec(t,row,key,f,nx,ny,m,sh,pick);if(!rec)continue;
        const P=new CastlePlan(t,rec);if(P.bad||!P.gate(pick.gf)||P.bad||!P.rings()||!P.ends()||!P.clear())continue;
        const c=P.cost(W)+side-P.covered()-P.levels()+F.size*(row.holds?nx-NX[0]+ny-NY[0]:(nx!==px)+(ny!==py))+F.mirror*(m!==pick.m)+F.shift*Math.abs(sh)+F.turn*pick.turn[f];all.push([c,all.length,P])}}
    all.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);let best=null,n=0;
    for(const [c,,P] of all){if(P.wet||TOWN_WALL.dryOnly&&c===Infinity||back&&!P.backs()||(sure?!P.sound(sure>1):!P.dry()||!P.led()))continue;if(keep&&(c===Infinity||!(n++<(most||F.keep)&&P.keeps(keep>1))))continue;best=P;break}
    if(!best&&n&&!back)(CastlePlan.spared.get(t)||[]).push(key);
    if(best)best.postern(pick.pf);return best}
  // (what its cover takes off its cost (§4.4 rule 0, step 5c; CASTLE_PLANS.fit cover): its back's (shield), and the side its keep
  // stands nearest across its back (keepSide); 0 where cover is off, or its keep is in the middle)
  covered(){const C=CASTLE_PLANS.cover,F=CASTLE_PLANS.fit.cover,t=this.t,k=this.keepSide();if(!C||!C.on||this.row.keep==='ring')return 0;
    return F[0]*CastlePlan.shield(t,this.box,(this.f+2)%4)+(k<0?0:F[1]*CastlePlan.shield(t,this.box,k))}
  // (what its levels take off its cost (doc/CASTLE_LINES_LEVELS_DESIGN.md §3.2 rules 2 to 4; CASTLE_PLANS.fit high, step,
  // spread), the land's levels as they lie (none is moved for it), its dry tiles only: its keep's ward (its keep where it has
  // none) over its ring's mean, whole levels, fit.high each (under it, the same off); each tile of a ward's wall or its curtain
  // on a step of the land (its tile inside at least stepAt levels over the one outside), fit.step; each whole level a ward's
  // ground spans past one, fit.spread on. On land with no steps: 0)
  levels(){const F=CASTLE_PLANS.fit,E=WM.elev;if(!F.high||!E)return 0;const P=GEN_RELIEF.per,b=this.box,k=this.keep,
      lv=(x,y)=>{const q=tiles[y*MW+x];return q===T_WATER||q===T_FORD?NaN:(E[y*MW+x]-64)/P},
      each=(w,f)=>{for(let y=w.y0;y<=w.y1;y++)for(let x=w.x0;x<=w.x1;x++){const l=lv(x,y);if(l===l)f(l,x,y)}},
      mean=w=>{let s=0,n=0;each(w,l=>{s+=l;n++});return n?s/n:0},kw=this.wards[0]||{x0:k.x,y0:k.y,x1:k.x+k.n-1,y1:k.y+k.n-1};
    let v=F.high*Math.trunc(mean(kw)-mean(b));
    for(const w of [b,...this.wards])each(w,(l,x,y)=>{for(const [a,c] of [[x===w.x0?-1:0,0],[x===w.x1?1:0,0],[0,y===w.y0?-1:0],[0,y===w.y1?1:0]])if((a||c)&&l-lv(x+a,y+c)>=F.stepAt)v+=F.step});
    for(const w of this.wards){let lo=Infinity,hi=-Infinity;each(w,l=>{lo=Math.min(lo,l);hi=Math.max(hi,l)});if(hi>lo)v-=F.spread*Math.max(0,Math.floor(hi-lo)-1)}
    return v}
  // (its back covered (shield), or its keep in the middle (a ring's): where its keep is guarded. A corner ward's wall meets its
  // curtain on dry land each way: on a shore, its curtain cut along the bank, it would end in the water)
  backs(){if(this.row.keep==='ring')return true;if(CastlePlan.shield(this.t,this.box,(this.f+2)%4)<1)return false;const w=!this.joined&&this.ward,b=this.inBox();if(!w)return true;
    const l=w.x0===b.x0,u=w.y0===b.y0,dry=(x,y)=>{const q=tiles[y*MW+x];return q!==T_WATER&&q!==T_FORD&&passable(q)};
    return dry(l?w.x1+1:w.x0-1,u?b.y0-1:b.y1+1)&&dry(l?b.x0-1:b.x1+1,u?w.y1+1:w.y0-1)}
  // (the side its keep stands nearest across its back: a corner keep's (its ward's) or a tower's; -1, a keep at the middle)
  keepSide(){if(this.row.keep!=='corner'&&this.row.keep!=='tower')return -1;const k=this.keep,b=this.box,s=[(this.f+1)%4,(this.f+3)%4],
      d=q=>[k.y-b.y0,b.x1-k.x-k.n+1,b.y1-k.y-k.n+1,k.x-b.x0][q];return d(s[0])<=d(s[1])?s[0]:s[1]}
  // (does it leave the holding every work it has, or would have with no plan: its works laid out by it a moment (lots.js worksLost);
  // homes: and its houses within its curtain)
  keeps(homes){return !worksLost(this.t,this).some(k=>homes||k!=='house')}
  // (the tiles of the streets its own roads would be laid as, lay's first pass (world/streets.js TownStreets: each one's last
  // stretch from as near its curtain routed to its gate), before any other street is laid or another plan bars them: what its
  // works keep off when it is tried, as its streets are laid after it is fitted (Wardford's mine stood where its street came))
  streets(){return this.roadWays().flatMap(([,w])=>w||[])}
  // (its own roads that lay leads to its gate, each [road, its street's tiles, or null where it finds none: it stays as it ran])
  roadWays(){const t=this.t,m=WM,g=(t.ty+1)*MW+t.tx,SR=CASTLE_PLANS.street.reach,M=CASTLE_PLANS.street.most,B=TOWNS.map(centreBox),
      inBox=(x,y)=>B.some(q=>x>=q.x&&x<q.x+q.n&&y>=q.y&&y<q.y+q.n),far=v=>Math.abs(v%MW-t.tx)+Math.abs(Math.floor(v/MW)-t.ty),st=new Uint8Array(MW*MH),o=[];
    if(!TOWN_STREETS.on||!passable(m.kind[g]))return o;
    for(const rd of m.roads.filter(r=>!r.est&&(r.a===t.name||r.b===t.name)).sort((a,b)=>(a.kind==='road'?0:1)-(b.kind==='road'?0:1))){const P=rd.path,N=P.length;if(N<4)continue;
      const Q=far(P[N-1])<=far(P[0])?P:P.slice().reverse();let way=null,led=false;
      for(const [pr,tight] of [[SR,0],[2*SR,0],[2*SR,1]]){const near=v=>this.near(v,pr);let kl=N-1,kf=0;while(kl>0&&near(Q[kl-1]))kl--;while(kf<N-1&&!near(Q[kf]))kf++;
        for(const k of kf!==kl?[kf,kl]:[kl]){if(k<1||k>N-3)continue;led=true;const old=Q.slice(k);way=TownStreets.route(m,Q[k],Q[k]-Q[k-1],g,new Set(old),near,inBox,st,this,tight);
          if(way&&way.length>M[0]*old.length+M[1])way=null;if(way)break}
        if(way)break}
      if(way)for(const v of way)st[v]=1;if(led)o.push([rd,way])}
    return o}

  constructor(t,rec){const [key,x0,y0,x1,y1,f,gx,gy,c0,c1,c2,c3,wd,post,svc,wl,ls]=rec,row=CASTLE_PLANS[t.kind][key],L=CastlePlan.least(t),OW=[],
      // (main: a concentric castle's, the tiles within its main line, its line a tile past them, its lists (ls tiles across, its
      // record's last) between that and its curtain (doc/CASTLE_LINES_LEVELS_DESIGN.md §2, T1); null: none)
      main=ls?{x0:x0+ls+1,y0:y0+ls+1,x1:x1-ls-1,y1:y1-ls-1}:null,ib=main||{x0,y0,x1,y1};
    for(let i=0;wl&&i<wl.length;i+=4)OW.push({x0:wl[i],y0:wl[i+1],x1:wl[i+2],y1:wl[i+3]});
    // (wards: its walled wards, the keep's first (joined: a row's or a ring's, its record's); open: the sides with no wall on
    // rock or water (0 north .. 3 west); bites: the corners left out of it, boxes of tiles; rims: its wards' walls' tiles)
    Object.assign(this,{t,rec,key,row,f,front:'NESW'[f],box:{x0,y0,x1,y1},keep:centreBox(t),cuts:[c0,c1,c2,c3],post,svc,out:{x0:x0-2,y0:y0-2,x1:x1+2,y1:y1+2},
      ward:row.ward&&wd>=0?{x0:wd?ib.x1-row.ward+1:ib.x0,y0:L.y0,x1:wd?ib.x1:ib.x0+row.ward-1,y1:L.y1}:OW[0]||null,joined:!!wl,lists:ls||0,main,bites:[],rims:new Set(),
      open:row.open==='back'?[(f+2)%4]:row.open==='sides'?[0,1,2,3].filter(s=>s!==f):[]});
    this.wards=wl?OW:this.ward?[this.ward]:[];if(row.bite)this.bites=this.bitesOf();
    for(const w of main?[...OW,main]:OW)for(let y=w.y0-1;y<=w.y1+1;y++)for(let x=w.x0-1;x<=w.x1+1;x++)if((x<w.x0||x>w.x1||y<w.y0||y>w.y1)&&this.holds(x,y))this.rims.add(y*MW+x);
    CastlePlan.made.set(rec,this);
    // (its court: what its bands leave; no room left for its widest building: one side's band that deep)
    this.court=this.yard(0);this.free=this.tilesOf(this.court);
    if(svc>=0&&!this.slots(row.big).length){this.court=this.yard(row.big-LOT_GRID.cell);this.free=this.tilesOf(this.court)}
    // (joined wards: room left in its bailey for its widest building (big); a row that must hold (holds): in its court for the
    // widest of its own inner works (CastlePlan.widest); else no such plan)
    this.bad=this.court.w<3||this.court.h<2||(this.joined||row.holds)&&!this.slots(row.holds?CastlePlan.widest(t):row.big).length;if(gx>=0&&!this.bad)this.lay(gx,gy)}
  // (a row in steps' bites (§4.5: its curtain the outline of its wards): beside each ward, out to its curtain's side, its depth
  // and its wall's row before it)
  bitesOf(){const {x0,y0,x1,y1}=this.box,f=this.f,ns=!(f&1),o=[];
    for(const w of this.wards){const q0=ns?(f===2?w.y0:w.y0-1):(f===1?w.x0:w.x0-1),q1=ns?(f===2?w.y1+1:w.y1):(f===1?w.x1+1:w.x1);
      for(const [a0,a1] of [[ns?x0:y0,(ns?w.x0:w.y0)-1],[(ns?w.x1:w.y1)+1,ns?x1:y1]])if(a0<=a1)o.push(ns?{x0:a0,y0:q0,x1:a1,y1:q1}:{x0:q0,y0:a0,x1:q1,y1:a1})}
    return o}
  bit(x,y){return this.bites.some(r=>x>=r.x0&&x<=r.x1&&y>=r.y0&&y<=r.y1)}
  tilesOf(c){const s=new Set();for(let y=c.y;y<c.y+c.h;y++)for(let x=c.x;x<c.x+c.w;x++)s.add(y*MW+x);return s}
  // (its court's box {x, y, w, h}; more: its wide band's tiles more)
  yard(more){const {x0,y0,x1,y1}=this.inBox(),B=CASTLE_PLANS.band,k=this.keep,w=this.ward,s=this.svc,f=this.f,box=(X0,Y0,X1,Y1)=>({x:X0,y:Y0,w:X1-X0+1,h:Y1-Y0+1}),
      X0=x0+B.w+(s===3?more:0),X1=x1-B.e-(s===1?more:0),Y0=y0+B.n,Y1=y1-B.s-(s===2?more:0);
    // (one of wards: before its outermost's wall)
    if(this.joined){const o=this.wards[this.wards.length-1];return f===2?box(X0,Math.max(Y0,o.y1+2),X1,Y1):f===0?box(X0,Y0,X1,Math.min(Y1,o.y0-2)):f===1?box(Math.max(X0,o.x1+2),Y0,X1,Y1):box(X0,Y0,Math.min(X1,o.x0-2),Y1)}
    // (a fort's: before its hall)
    if(!w)return f===2?box(X0,Math.max(Y0,k.y+k.n),X1,Y1):f===0?box(X0,Y0,X1,Math.min(Y1,k.y-1)):f===1?box(Math.max(X0,k.x+k.n),Y0,X1,Y1):box(X0,Y0,Math.min(X1,k.x-1),Y1);
    // (a castle's: past its keep's ward, down its depth or beside it, the greater)
    const top=w.y0===y0,left=w.x0===x0,A=box(X0,top?Math.max(Y0,w.y1+2):Y0,X1,top?Y1:Math.min(Y1,w.y0-2)),D=box(left?Math.max(X0,w.x1+2):X0,Y0,left?X1:Math.min(X1,w.x0-2),Y1),ar=q=>Math.max(0,q.w)*Math.max(0,q.h);
    return ar(D)>ar(A)?D:A}
  // (a tile wholly within its corners' cuts, in none of its bites)
  inside(x,y){const {x0,y0,x1,y1}=this.box,c=this.cuts;return 2*(x-x0+y-y0)>=c[0]&&2*(x1-x+y-y0)>=c[1]&&2*(x1-x+y1-y)>=c[2]&&2*(x-x0+y1-y)>=c[3]&&!(this.bites.length&&this.bit(x,y))}
  // (a tile within its curtain; one a small thing may stand on: within, or clear of its walls outside, on no tile of its ward's own wall)
  holds(x,y){const b=this.box;return x>=b.x0&&x<=b.x1&&y>=b.y0&&y<=b.y1&&this.inside(x,y)}
  stands(x,y){const o=this.out;return(this.holds(x,y)||x<o.x0||x>o.x1||y<o.y0||y>o.y1)&&!this.onWall(x,y)&&!this.inLists(x,y)}
  // (the box its buildings stand in: within its main line where it has one (a concentric castle's), else within its curtain)
  inBox(){return this.main||this.box}
  // (a tile of its lists, or of its main line: a concentric castle's, bare (doc/CASTLE_LINES_LEVELS_DESIGN.md §2.1 rule 3))
  inLists(x,y){const M=this.main;return !!M&&this.holds(x,y)&&(x<M.x0||x>M.x1||y<M.y0||y>M.y1)}
  // (its lists' tiles, its main line's not: where nothing grows, world/townwalls.js picOf)
  listTiles(){const M=this.main,b=this.box,o=[];if(!M)return o;for(let y=b.y0;y<=b.y1;y++)for(let x=b.x0;x<=b.x1;x++)if(x<M.x0-1||x>M.x1+1||y<M.y0-1||y>M.y1+1)o.push(y*MW+x);return o}
  // (a building n tiles a side may stand at (x, y): a yard's width off its walls and their cuts, off its court and its ways, a
  // tile clear of its keep and of its keep's ward)
  takes(x,y,n){const {x0,y0,x1,y1}=this.inBox(),P=TOWN_WALL.pad,k=this.keep,w=this.ward,hit=(q,m)=>x<=q.x1+m&&x+n-1>=q.x0-m&&y<=q.y1+m&&y+n-1>=q.y0-m;
    if(x<x0+P[3]||x+n-1>x1-P[1]||y<y0+P[0]||y+n-1>y1-P[2])return false;
    if(hit({x0:k.x,y0:k.y,x1:k.x+k.n-1,y1:k.y+k.n-1},1)||w&&hit(w,1))return false;
    if(!this.inside(x-1,y-1)||!this.inside(x+n,y-1)||!this.inside(x-1,y+n)||!this.inside(x+n,y+n))return false;
    // (one of wards: off its bites and its wards' walls, by a yard as off its curtain)
    if(this.joined)for(let j=y-1;j<=y+n+1;j++)for(let i=x-1;i<=x+n;i++)if(!this.holds(i,j)||this.rims.has(j*MW+i))return false;
    for(let j=0;j<n;j++)for(let i=0;i<n;i++)if(this.free.has((y+j)*MW+x+i))return false;
    return true}
  // (its slots for a building n tiles a side, [x, y] each: every place on the slot grid it may stand at)
  slots(n){const t=this.t,{x0,y0,x1,y1}=this.inBox(),o=[];for(let y=y0+1;y+n-1<=y1-1;y++)for(let x=x0+1;x+n-1<=x1-1;x++)if(gridOn(t,x,y,n)&&this.takes(x,y,n))o.push([x,y]);return o}
  // (the wall a place is by: back, side or front; off: its tiles off that wall's yard)
  by(x,y,n){const {x0,y0,x1,y1}=this.inBox(),P=TOWN_WALL.pad,d=[y-y0-P[0],x1-P[1]-(x+n-1),y1-P[2]-(y+n-1),x-x0-P[3]],s=d.indexOf(Math.min(...d));return{wall:s===this.f?'front':s===(this.f+2)%4?'back':'side',off:d[s]}}
  // (the best free slot for a building of the holding's, k its estate or 'house': on ground it may stand on and be walked to,
  // against the wall it likes (its row's walls), beside another; null: none left)
  slot(k,n,R){const t=this.t,S=CASTLE_PLANS.slot,L=this.row.walls[k]||this.row.walls.house,B=this.row.big,ring=this.row.ring,ok=(x,y,m)=>lotFits(t,x,y,m,'open','row')&&lotWalks(t,x,y,m)&&!lotWet(x,y,m),
      // (its widest building's slot, the nearest a wall still free: a smaller building keeps off it while another slot is free)
      W=n<B?this.slots(B).filter(q=>ok(q[0],q[1],B)).sort((a,b)=>this.by(a[0],a[1],B).off-this.by(b[0],b[1],B).off)[0]:null;let best=null,bs=1e9;
    for(const [x,y] of this.slots(n)){if(!ok(x,y,n))continue;
      const b=this.by(x,y,n),i=L.indexOf(b.wall),s=S.off*b.off+(ring?-S.ring*this.spread(x,y,n):S.wall*(i<0?L.length:i)-LOT_GRID.join*lotJoins(x,y,n))+(W&&x<W[0]+B&&x+n>W[0]&&y<W[1]+B&&y+n>W[1]?S.wide:0)+R()*LOT_GRID.jit;if(s<bs){bs=s;best=[x,y]}}
    return best}
  /* (a sound place: no water on its court nor on its ways, and its roads can come to its gate: each road of its own,
     a track's too, that comes within twice a street's reach of its curtain has a way there to before its gate, round
     its ditch, over dry land or a road's own tiles (its bridge, its ford). An open side's: its line enough cliff or shore. What a row is fitted by (make, sure): its roads'
     last stretch is laid later (world/streets.js), and one that finds no way stays as it ran, through its wall (2026-12-07:
     Tidewatch's water castle, its front west, its three roads in by its north wall)) */
  // (a bridge on its curtain's line, but the one before its gate (a brook's within it may be): the cheapest place that left
  // Highmoor its mine stood across one)
  spans(){const br=MapPlan.bridges(),{x0,y0,x1,y1}=this.box,[gx,gy]=this.at;
    for(let y=y0-1;y<=y1+1;y++)for(let x=x0-1;x<=x1+1;x++)if(br[y*MW+x]&&Math.max(Math.abs(x-gx),Math.abs(y-gy))>2&&!this.holds(x,y)&&(this.holds(x+1,y)||this.holds(x-1,y)||this.holds(x,y+1)||this.holds(x,y-1)))return true;
    return false}
  // (dry: no water on its court nor on its ways, nor in a joined ward, and no bridge on its line (spans): what even a place
  // that is not sound must be (make's last); the mountains' world set Highmoor where none is, its court flooded: it keeps its ring.
  // No rock on its ways either (a crag within its court may stand), and its keep's ward a gate of its own where it has one (lay):
  // the last resort set Deeprak (innerward's world SECOND KEEP) on a mountain's foot, its keep's door with no way round the rock
  // to a gate in its ward's wall)
  dry(){for(const v of this.free)if(tiles[v]===T_WATER)return false;for(const v of this.ways||[])if(!passable(tiles[v]))return false;
    if(this.ward&&!this.joined&&CASTLE_PLANS.inner&&CASTLE_PLANS.inner.on&&!this.wgate)return false;
    for(const w of this.joined?this.wards:[])for(let y=w.y0;y<=w.y1;y++)for(let x=w.x0;x<=w.x1;x++)if(tiles[y*MW+x]===T_WATER)return false;
    return !this.spans()}
  sound(roads){if(!this.dry()||this.onLine())return false;
    // (an open side's line: its row's cliff share of it water or rock at least)
    if(this.open.length){const {x0,y0,x1,y1}=this.box;let n=0,k=0;for(const s of this.open){const ns=!(s&1);
      for(let a=ns?x0:y0;a<=(ns?x1:y1);a++){const x=ns?a:s===1?x1+1:x0-1,y=ns?(s===0?y0-1:y1+1):a,i=y*MW+x,q=tiles[i];n++;if(q===T_WATER||q===T_FORD||!passable(q)||DEP_AT[i]>=0)k++}}
      if(k<this.row.cliff*n)return false}
    const t=this.t,b=this.box,o=this.out,r=2*CASTLE_PLANS.street.reach,[ox,oy]=CastlePlan.OUT[this.f],RD=MapPlan.roads(),
      own=(WM.roads||[]).filter(rd=>!rd.est&&(rd.a===t.name||rd.b===t.name)),
      inW=(x,y)=>x>=b.x0-r&&x<=b.x1+r&&y>=b.y0-r&&y<=b.y1+r&&x>=0&&y>=0&&x<MW&&y<MH,inO=(x,y)=>x>=o.x0&&x<=o.x1&&y>=o.y0&&y<=o.y1,
      s=(this.at[1]+2*oy)*MW+this.at[0]+2*ox,seen=new Set([s]),q=[s];
    for(let h=0;h<q.length;h++){const v=q[h],x=v%MW,y=(v-x)/MW;
      for(const [dx,dy] of CastlePlan.OUT){const X=x+dx,Y=y+dy,w=Y*MW+X;if(!inW(X,Y)||inO(X,Y)||seen.has(w)||!(RD[w]||CastlePlan.dry(w)))continue;seen.add(w);q.push(w)}}
    // (open sides: every road of its own, a track's too, comes to it from before its front; its other sides water or cliff, there
    // is no way round them to its gate: Silverwell's track from the south came in by a gate kept in its south wall, over its yard)
    const fore=v=>{const x=v%MW,y=(v-x)/MW;return !inW(x,y)||inO(x,y)||[y<b.y0,x>b.x1,y>b.y1,x<b.x0][this.f]};
    if(this.open.length&&!own.every(rd=>MapPlan.pathOf(rd).every(fore)))return false;
    // (and each of them the streets will lead finds its way round to its gate as they lead it (roadWays), off another holding's walls
    // and centre: Silverbough's road from the west, a city by it, stayed as it ran and came in by a gate cut in its west wall;
    // a track's too: the generated worlds' Elderbough and Millhurst took a place their great road came to, their tracks through a wall)
    if(this.roadWays().some(([rd,w])=>!w&&own.includes(rd)))return false;
    // (roads: no other holdings' road by it, where a place without one is: streets lead round only one that ends by it, and its
    // ring leads round a road that passes by but not every one (the mountains' passes brought Deepdelve's to Graniterak over
    // Dunrak; Redspire's every place has one by it, led round))
    if(roads&&(WM.roads||[]).some(rd=>{const P=MapPlan.pathOf(rd);return !rd.est&&!own.includes(rd)&&P.length&&!this.near(P[0])&&!this.near(P[P.length-1])&&P.some(v=>{const x=v%MW,y=(v-x)/MW;return x>=b.x0-1&&x<=b.x1+1&&y>=b.y0-1&&y<=b.y1+1})}))return false;
    return own.every(rd=>{const P=MapPlan.pathOf(rd).filter(v=>{const x=v%MW,y=(v-x)/MW;return inW(x,y)&&!inO(x,y)});return !P.length||P.some(v=>seen.has(v))})}
  // (its roads led: each of its own roads the streets will lead finds its way to its gate (roadWays); one that finds none stays as
  // it ran, through its wall: what even the unsure place (make's last) must be (the generated worlds' Coldford, Sunmaw, Thrarak,
  // Brammarch: their roads in by a wall, their gate on none of them))
  led(){return this.roadWays().every(([,w])=>w)}
  // (its corners clear: no other holding's road (its own the streets lead round to its gate) nor bridge on a tile of its box
  // within CASTLE_PLANS.fit.clear half tiles of a corner, or of its cut there if deeper. MapPlan squares a cut corner a road
  // crosses or a bridge's wall stands on, and keeps a gate on either side of a square one a road clips: the generated worlds'
  // Bonefang, Linbough, Eldermere, a passing road or track over a corner, the ringwork left four cut corners of eight;
  // Greywell's square corner, a track through it and two gates kept for it)
  clear(){const {x0,y0,x1,y1}=this.box,t=this.t,br=MapPlan.bridges(),RD=MapPlan.roads(),on=new Set(),
      by=(c,x,y)=>2*(x-x0+y-y0)<c[0]+1||2*(x1-x+y-y0)<c[1]+1||2*(x1-x+y1-y)<c[2]+1||2*(x-x0+y1-y)<c[3]+1,C=this.cuts.map(k=>k?k:-1),Q=this.cuts.map(k=>Math.max(k,CASTLE_PLANS.fit.clear));
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*MW+x;if(br[i]&&by(C,x,y))return false;if(RD[i]&&by(Q,x,y))on.add(i)}
    return !on.size||!(WM.roads||[]).some(rd=>!rd.est&&rd.a!==t.name&&rd.b!==t.name&&MapPlan.pathOf(rd).some(v=>on.has(v)))}
  // (another holding's road or a track running along its line: two tiles of it in a row there, in from neither end. MapPlan leads
  // round a road that crosses its line, not one that runs on it, and leaves its wall off there: world 14's Eldermere, a bridge's
  // track along its west wall, an end of it by its corner excused by sound's roads. Not sound; the last resort may (the test
  // world's Redspire: every other place left its mine no rock)
  onLine(){const {x0,y0,x1,y1}=this.box,t=this.t,RD=MapPlan.roads(),ln=new Set(),inn=v=>{const x=v%MW,y=(v-x)/MW;return x>=x0&&x<=x1&&y>=y0&&y<=y1};
    for(let y=y0-1;y<=y1+1;y++)for(let x=x0-1;x<=x1+1;x+=y===y0-1||y===y1+1?1:x1-x0+2)if(x>=0&&y>=0&&x<MW&&y<MH&&RD[y*MW+x])ln.add(y*MW+x);
    if(ln.size<2)return false;
    return (WM.roads||[]).some(rd=>{if(rd.est||rd.a===t.name||rd.b===t.name)return false;const P=MapPlan.pathOf(rd);
      for(let k=0;k<P.length;k++){if(!ln.has(P[k]))continue;let j=k;while(j+1<P.length&&ln.has(P[j+1]))j++;if(j>k&&!(k&&inn(P[k-1]))&&!(j+1<P.length&&inn(P[j+1])))return true;k=j}return false})}
  // (a row laid along its road (along): long, its depth CASTLE_PLANS.fit.long times its front at least, and its gate at its
  // front's end, past its box there (the mountains' world gave Gorpit's a holding too wide for one); any other row: true)
  ends(){if(!this.row.along)return true;const [gx,gy]=this.at,b=this.box,w=b.x1-b.x0+1,h=b.y1-b.y0+1;
    return (this.f&1?w:h)>=CASTLE_PLANS.fit.long*(this.f&1?h:w)&&[gy<b.y0,gx>b.x1,gy>b.y1,gx<b.x0][this.f]}
  // (a ring's slots round its court, on every quarter of it its hall is not on: dry, and off its ways as their road is painted,
  // a tile wide each side (the mountains' world turned Gorpit's to the east, its round corners leaving no slot before its court's
  // middle but one by its gate's road and one its brewery took); any other row: true)
  rings(){if(!this.row.ring)return true;const c=this.court,k=this.keep,n=LOT_GRID.cell,W=new Set(this.ways||[]),q=(x,y,m)=>(x+m/2>c.x+c.w/2?1:0)+(y+m/2>c.y+c.h/2?2:0),s=new Set([q(k.x,k.y,k.n)]),
      by=(x,y)=>{for(let j=-1;j<=n;j++)for(let i=-1;i<=n;i++)if(W.has((y+j)*MW+x+i))return true;return false};
    for(const [x,y] of this.slots(n))if(!lotWet(x,y,n)&&!by(x,y))s.add(q(x,y,n));return s.size>=4}
  // (a ring's: how far round its court a place stands from the nearest building within its curtain, radians: its dwellings
  // spread round its fire, its hall one of them)
  spread(x,y,n){const c=this.court,mx=c.x+c.w/2,my=c.y+c.h/2,a=Math.atan2(y+n/2-my,x+n/2-mx),b=this.box;let m=Math.PI;
    for(const l of this.t.lots||[]){if(l.k==='nook'||l.x<b.x0||l.y<b.y0||l.x+l.n-1>b.x1||l.y+l.n-1>b.y1)continue;
      const d=Math.abs(Math.atan2(l.y+l.n/2-my,l.x+l.n/2-mx)-a);m=Math.min(m,d>Math.PI?2*Math.PI-d:d)}
    return m}
  /* (its gate, the seed's place (frac) among: its front's line before its court, off its corners and their cuts, off its keep's
     door's own line (a bent way in, §2 rule 5), an east or west one on a lane's row of the slot grid where one is (it takes no
     slot), dry land before it and in to its court (a concentric castle's: to its lists, its way turning there, listsWay). Set, and its ways laid; false: none) */
  gate(frac){const G=CASTLE_PLANS.gate,t=this.t,{x0,y0,x1,y1}=this.box,C=this.court,M=this.main,f=this.f,ns=!(f&1),[ox,oy]=CastlePlan.OUT[f],c=this.cuts,h=CastlePlan.clear,all=[],
      lo=ns?Math.max(C.x,x0+h(f?c[3]:c[0])):Math.max(C.y,y0+h(f===1?c[1]:c[0])),hi=ns?Math.min(C.x+C.w-1,x1-h(f?c[2]:c[1])):Math.min(C.y+C.h-1,y1-h(f===1?c[2]:c[3]));
    for(let a=lo;a<=hi;a++){const x=ns?a:f===1?x1+1:x0-1,y=ns?(f===2?y1+1:y0-1):a;if(ns?x===t.tx:y===t.ty+1)continue;let ok=true;
      for(let q=1;q<=G.out&&ok;q++)ok=CastlePlan.dry((y+oy*q)*MW+x+ox*q);
      for(let X=x,Y=y;ok&&!this.free.has(Y*MW+X)&&!(M&&X>=M.x0-1&&X<=M.x1+1&&Y>=M.y0-1&&Y<=M.y1+1);X-=ox,Y-=oy)ok=X>=x0-1&&X<=x1+1&&Y>=y0-1&&Y<=y1+1&&CastlePlan.dry(Y*MW+X);
      if(ok)all.push([x,y])}
    const lane=ns?[]:all.filter(q=>!((q[1]-t.ty-1)%LOT_GRID.rows)),cand=lane.length?lane:all;if(!cand.length)return false;
    const [gx,gy]=cand[Math.min(cand.length-1,Math.floor(frac*cand.length))];this.rec[6]=gx;this.rec[7]=gy;this.lay(gx,gy);return true}
  /* (its ways, from its gate at (gx, gy): straight in to its court; and from its keep's door to its court by the shortest way
     within, round its keep where it must (a north front's, its door on its far side). A castle's keep in its own walled ward
     (doc/CASTLE_LAYOUT_DESIGN.md §3, step 4; the owner, 2026-12-07: "Ok go step 4, 5 and 6"): from its door to its ward's gate
     within its ward, through that gate and out to its court: gatehouse, across the court, inner gate, keep's door, two bends
     (§2 rule 5; wardGates). free: its court and its ways, the tiles nothing is built on (and the tiles straight before its
     gate, CASTLE_PLANS.gate out). ways: its ways' tiles alone, worn as its court is (gfx/worldart.js). at: its gate's tile;
     fore: the tile its works and any house past its slots are counted from, before its gate. wgate: its ward's gate, [x, y,
     the way out of it]; null: its ward has no wall of its own. bad: its door has no way to its court) */
  lay(gx,gy){const t=this.t,[ox,oy]=CastlePlan.OUT[this.f],{x0,y0,x1,y1}=this.box,k=this.keep,G=CASTLE_PLANS.gate,free=this.free=this.tilesOf(this.court),way=[];
    this.at=[gx,gy];this.fore=[gx+ox*G.fore,gy+oy*G.fore];const M=this.main,inM=(X,Y)=>!!M&&X>=M.x0-1&&X<=M.x1+1&&Y>=M.y0-1&&Y<=M.y1+1;
    for(let X=gx,Y=gy;!free.has(Y*MW+X)&&!inM(X,Y)&&X>=x0-1&&X<=x1+1&&Y>=y0-1&&Y<=y1+1;X-=ox,Y-=oy)way.push(Y*MW+X);
    // (from its door to the first tile that ends it, within box b and round its keep: its tiles, the end's first; none: [])
    const D=(t.ty+1)*MW+t.tx,walk=(b,ends,s=D)=>{const from=new Map([[s,-1]]),q=[s],o=[];let end=ends(s)?s:-1;
      for(let h=0;h<q.length&&end<0;h++){const v=q[h],x=v%MW,y=(v-x)/MW;for(const [dx,dy] of [[0,1],[0,-1],[1,0],[-1,0]]){const X=x+dx,Y=y+dy,u=Y*MW+X;
        if(X<b.x0||X>b.x1||Y<b.y0||Y>b.y1||from.has(u)||X>=k.x&&X<k.x+k.n&&Y>=k.y&&Y<k.y+k.n||!CastlePlan.dry(u))continue;from.set(u,v);if(ends(u)){end=u;break}q.push(u)}}
      for(let v=end;v>=0;v=from.get(v))o.push(v);return o};
    let own=[],ig=[gx,gy];this.wgate=null;this.wgates=null;this.mgate=null;
    // (a concentric castle's: round its lists to its main line's gate and in to its court (listsWay), its keep's ward's gate off
    // that gate's line; shut: none, no way in)
    if(M){const L=this.listsWay(way[way.length-1]);if(L){way.push(...L.way);this.mgate=ig=L.gate}}const shut=!!M&&!this.mgate;
    if(shut);else if(this.joined)own=this.chain(ig[0],ig[1],walk)||[];
    else for(const g of this.wardGates(ig[0],ig[1])){const [dx,dy]=CastlePlan.OUT[g[2]],p=walk(this.ward,v=>v===(g[1]-dy)*MW+g[0]-dx);if(!p.length)continue;
      own=[(g[1]+dy)*MW+g[0]+dx,g[1]*MW+g[0],...p];this.wgate=g;break}
    if(!shut&&!this.wgate&&!this.joined)own=walk(this.box,v=>free.has(v));
    this.bad=!own.length;way.push(...own);for(let q=1;q<=G.out;q++)way.push((gy+oy*q)*MW+gx+ox*q);this.ways=way;for(const v of way)free.add(v)}
  /* (its ward's gate (step 4), each tile it may be, the seed's first: on the side of its ward's own wall that faces its court
     (yard: past the ward down its depth, or beside it), a tile off that wall's ends, the court straight before it, dry land
     there, under it and within; off its keep's door's line and its gatehouse's, by two tiles where it may (the bent way, §2
     rule 5). [[x, y, the way out of it: 0 north, 1 east, 2 south, 3 west]]; []: no ward, or CASTLE_PLANS.inner off) */
  wardGates(gx,gy){const w=this.ward,I=CASTLE_PLANS.inner,t=this.t,C=this.court;if(!w||!I||!I.on)return [];
    const left=w.x0===this.inBox().x0,top=w.y0===this.inBox().y0,row=top?C.y>w.y1:C.y+C.h-1<w.y0,s=row?(top?2:0):left?1:3,[dx,dy]=CastlePlan.OUT[s],ns=!(this.f&1),
      dl=row?t.tx:t.ty+1,gl=row?(ns?gx:-9):ns?-9:gy,of=g=>row?g[0]:g[1],all=[];
    for(let a=(row?w.x0:w.y0)+1;a<(row?w.x1:w.y1);a++){const x=row?a:left?w.x1+1:w.x0-1,y=row?(top?w.y1+1:w.y0-1):a,X=x+dx,Y=y+dy;
      if(a!==dl&&a!==gl&&X>=C.x&&X<C.x+C.w&&Y>=C.y&&Y<C.y+C.h&&[-1,0,1].every(q=>CastlePlan.dry((y+dy*q)*MW+x+dx*q)))all.push([x,y,s])}
    const far=all.filter(g=>Math.abs(of(g)-dl)>1&&Math.abs(of(g)-gl)>1),c=far.length?far:all,n=Math.floor(seeded(t.seed*733+41)()*c.length);
    return [...c.slice(n),...c.slice(0,n),...all.filter(g=>!c.includes(g))]}
  /* (one of wards' (joined, §4.5) ways in: each ward's gate from its outermost in, the seed's among the tiles of its side toward
     its front (wardGates' rules: off its ends, the ward or the court beyond it straight before it, dry land there, under it and
     within, off the line of the gate before it and the keep's off its door's, by two where it may), and a walk within the ward
     beyond from the gate before it; the keep's ward's from its door. Its ways' tiles; null: none. wgates: those gates, the
     keep's first, each [x, y, the way out]) */
  chain(gx,gy,walk){const W=this.wards,n=W.length,f=this.f,ns=!(f&1),[dx,dy]=CastlePlan.OUT[f],C=this.court,t=this.t,dl=ns?t.tx:t.ty+1,of=g=>ns?g[0]:g[1],
      dry=(x,y)=>CastlePlan.dry(y*MW+x),own=[],G=[];let gl=ns?gx:gy,next=-1;
    for(let i=n-1;i>=0;i--){const w=W[i],o=i<n-1?W[i+1]:{x0:C.x,y0:C.y,x1:C.x+C.w-1,y1:C.y+C.h-1},all=[];
      for(let a=(ns?w.x0:w.y0)+1;a<(ns?w.x1:w.y1);a++){const x=ns?a:f===1?w.x1+1:w.x0-1,y=ns?(f===2?w.y1+1:w.y0-1):a,X=x+dx,Y=y+dy;
        if(a!==gl&&(i||a!==dl)&&X>=o.x0&&X<=o.x1&&Y>=o.y0&&Y<=o.y1&&[-1,0,1].every(q=>dry(x+dx*q,y+dy*q)))all.push([x,y,f])}
      const far=all.filter(g=>Math.abs(of(g)-gl)>1&&(i||Math.abs(of(g)-dl)>1)),c=far.length?far:all,r=Math.floor(seeded(t.seed*733+41+i)()*c.length);let got=null;
      for(const g of [...c.slice(r),...c.slice(0,r),...all.filter(g=>!c.includes(g))]){const s=(g[1]+dy)*MW+g[0]+dx,p=i<n-1?walk(o,v=>v===next,s):[s],
          q=i?[]:walk(w,v=>v===(g[1]-dy)*MW+g[0]-dx);if(!p.length||!i&&!q.length)continue;got=g;own.push(...p,g[1]*MW+g[0],...q);break}
      if(!got)return null;G.unshift(got);gl=of(got);next=(got[1]-dy)*MW+got[0]-dx}
    this.wgates=G;this.wgate=G[0];return own}
  /* (a concentric castle's way through its lists (doc/CASTLE_LINES_LEVELS_DESIGN.md §2.1 rule 4, T1): from s, the last tile of
     its lists before its gate, round them to its main line's gate and on in to its court. That gate the seed's among the tiles of
     its main line's front off its corners and CASTLE_PLANS.lines turn tiles along it at least from its curtain's gate (out of
     line: the way in turns in the lists, a ram with it), else on a side next round; dry land under it and either way. {gate:
     [x, y, the way out of it], way: its tiles}; null: none) */
  listsWay(s){const M=this.main,b=this.box,f=this.f,t=this.t,ns=!(f&1),[gx,gy]=this.at,free=this.free,T=CASTLE_PLANS.lines.turn,
      inL=(x,y)=>x>=b.x0&&x<=b.x1&&y>=b.y0&&y<=b.y1&&!(x>=M.x0-1&&x<=M.x1+1&&y>=M.y0-1&&y<=M.y1+1),
      inC=(x,y)=>x>=M.x0&&x<=M.x1&&y>=M.y0&&y<=M.y1&&!this.wards.some(w=>x>=w.x0-1&&x<=w.x1+1&&y>=w.y0-1&&y<=w.y1+1),
      path=(s,ok,end)=>{const from=new Map([[s,-1]]),q=[s];let e=end(s)?s:-1;
        for(let h=0;h<q.length&&e<0;h++){const v=q[h],x=v%MW,y=(v-x)/MW;for(const [dx,dy] of CastlePlan.OUT){const X=x+dx,Y=y+dy,u=Y*MW+X;
          if(from.has(u)||!ok(X,Y)||!CastlePlan.dry(u))continue;from.set(u,v);if(end(u)){e=u;break}q.push(u)}}
        if(e<0)return null;const o=[];for(let v=e;v>=0;v=from.get(v))o.unshift(v);return o},all=[];
    // (an outer wall raised round it (raised): its old gate, where its way in to its court was laid)
    const mg=this.rec[17];if(mg!=null)all.push([mg%MW,(mg-mg%MW)/MW,f]);
    for(const sd of mg!=null?[]:[f,(f+1)%4,(f+3)%4]){const n2=!(sd&1),[dx,dy]=CastlePlan.OUT[sd],c=[];
      for(let a=(n2?M.x0:M.y0)+1;a<=(n2?M.x1:M.y1)-1;a++){const x=n2?a:sd===1?M.x1+1:M.x0-1,y=n2?(sd===0?M.y0-1:M.y1+1):a;
        if(sd===f&&Math.abs(a-(ns?gx:gy))<T||![-1,0,1].every(q=>CastlePlan.dry((y+dy*q)*MW+x+dx*q)))continue;c.push([x,y,sd])}
      const r=Math.floor(seeded(t.seed*733+43+sd)()*c.length);all.push(...c.slice(r),...c.slice(0,r))}
    for(const g of all){const [x,y,sd]=g,[dx,dy]=CastlePlan.OUT[sd],a=path(s,inL,v=>v===(y+dy)*MW+x+dx);if(!a)continue;
      const c=path((y-dy)*MW+x-dx,inC,v=>free.has(v));if(c)return{gate:g,way:[...a.slice(1),y*MW+x,...c]}}
    return null}
  /* (its ward's own wall (step 4): the curtain is two of its ward's sides, this the other two, a tile wide just outside it (its
     court keeps a tile off its ward: yard), with its gate (lay). {x, y: the tile its two walls meet on; left, top: the corner
     of the curtain its ward is in; gate: [x, y, the way out]; tiles: its tiles, its gate's with them}; null: none.
     Laid on the map by world/mapplan.js WallLine. One of wards': {gates, gate: the keep's ward's, wards: [{box, gate}] the
     keep's first, tiles: rims}. A fort G's, its keep in no ward: its main line's alone, {gate, wards, tiles: rims}) */
  wardWall(){if(this.joined){const G=this.wgates;if(!G)return null;if(!this.ww||this.ww.gates!==G)this.ww={gates:G,gate:G[0],wards:[...this.wards.map((box,i)=>({box,gate:G[i]})),...this.mains()],tiles:[...this.rims]};return this.ww}
    const w=this.ward,g=this.wgate,B=this.main||this.inBox(),M0=this.mains();if(!w||!g){if(!M0.length)return null;if(!this.ww||this.ww.mg!==this.mgate)this.ww={gate:this.mgate,wards:M0,tiles:[...this.rims],mg:this.mgate};return this.ww}if(this.ww&&this.ww.gate===g&&this.ww.mg===this.mgate)return this.ww;const left=w.x0===B.x0,top=w.y0===B.y0,x=left?w.x1+1:w.x0-1,y=top?w.y1+1:w.y0-1,tiles=[y*MW+x];
    for(let a=w.x0;a<=w.x1;a++)tiles.push(y*MW+a);for(let b=w.y0;b<=w.y1;b++)tiles.push(b*MW+x);const M=this.mains();
    return this.ww=Object.assign({x,y,left,top,gate:g,tiles,mg:this.mgate},M.length?{wards:[{box:w,gate:g},...M]}:{})}
  // (a concentric castle's main line as one of wards' (world/mapplan.js WallLine.all: laid first, its keep's ward's wall ends on it); []: none)
  mains(){return this.mgate?[{box:this.main,gate:this.mgate,main:true}]:[]}
  // (is tile (x, y) one of its ward's own wall's, its gate's too; a concentric castle's main line's too)
  onWall(x,y){if(this.joined||this.main&&this.rims.has(y*MW+x))return this.rims.has(y*MW+x);const W=this.wardWall();return !!W&&W.tiles.includes(y*MW+x)}
  // (its keep's picture, times its lot's size (gfx/structures.js lotK): CASTLE_PLANS.inner keep where its centre's lot l was laid
  // out with a ward of its own (its record's, rec), or by a tall row's: it stands over its towers, §9 Q3. A city's citadel: its own size)
  static keepK(l){const I=CASTLE_PLANS.inner,r=l.p&&CASTLE_PLANS.castle[l.p[0]]||{};return CASTLE_PLANS.on&&I&&I.on&&l.p&&l.p[12]>=0&&l.type!=='citadel'&&(r.ward||r.tall)?I.keep:1}
  // (its postern, the seed's place (frac) along its back wall: off its corners and its keep's ward (one of wards': off every
  // ward, within it), dry land either side; -1: none)
  postern(frac){this.rec[13]=this.post=-1;if(!this.row.postern)return;const G=CASTLE_PLANS.gate,{x0,y0,x1,y1}=this.box,w=this.ward,f=(this.f+2)%4,ns=!(f&1),[ox,oy]=CastlePlan.OUT[f],c=this.cuts,h=CastlePlan.clear,cand=[],
      lo=ns?x0+h(f?c[3]:c[0]):y0+h(f===1?c[1]:c[0]),hi=ns?x1-h(f?c[2]:c[1]):y1-h(f===1?c[2]:c[3]);
    for(let a=lo;a<=hi;a++){const x=ns?a:f===1?x1+1:x0-1,y=ns?(f===2?y1+1:y0-1):a;if(this.joined?!this.holds(x-ox,y-oy)||this.wards.some(d=>x-ox>=d.x0-1&&x-ox<=d.x1+1&&y-oy>=d.y0-1&&y-oy<=d.y1+1):w&&(ns?a>=w.x0-1&&a<=w.x1+1:a>=w.y0-1&&a<=w.y1+1))continue;
      if(CastlePlan.dry(y*MW+x)&&CastlePlan.dry((y+oy)*MW+x+ox)&&CastlePlan.dry((y-oy)*MW+x-ox))cand.push(y*MW+x)}
    if(cand.length)this.rec[13]=this.post=cand[Math.min(cand.length-1,Math.floor(frac*cand.length))]}
  // (what its place costs, CASTLE_PLANS.fit: the water, rock and other holdings' land within it and under its curtain;
  // a tile of a bite's counts as its line's; of an open side's line, dry land costs fit.open, water and rock nothing.
  // Infinity: off the map, on another holding, within fit.ring tiles of another's walls (W, CastlePlan.walls: Wardenhall's north
  // front stood on Ashford's south wall, their gates two tiles apart), or too wet. TOWN_WALL.dryOnly (the owner, 2026-12-10:
  // "wall should never cross the rivers"): Infinity too where water lies on its curtain's line (a cut corner's too, cutAt), or
  // within one with an open side, noted (wet): no such place taken, even as a last one, nor any place barred (Infinity: one
  // by the map's edge laid its curtain in the sea, Gormaw's))
  // (a tile of its box on a cut corner's line aslant, a tile either way (the water past it is outside: a bank's cut, CityPlan.banks):
  // dryOnly's; a city's plan's too, world/cityplan.js)
  cutAt(x,y){const {x0,y0,x1,y1}=this.box,c=this.cuts||[];return [x-x0+y-y0,x1-x+y-y0,x1-x+y1-y,x-x0+y1-y].some((d,k)=>c[k]>0&&Math.abs(d-(c[k]>>1))<=1)}
  cost(W=CastlePlan.walls(this.t)){const F=CASTLE_PLANS.fit,D=TOWN_WALL.dryOnly,t=this.t,{x0,y0,x1,y1}=this.box,ti=TOWNS.indexOf(t),br=MapPlan.bridges(),own=typeof LAND!=='undefined'&&LAND;let c=0,bad=0;
    if(x0<4||y0<4||x1>MW-5||y1>MH-5)return Infinity;
    for(const w of W)if(w.x0<=x1+F.ring[0]&&w.x1>=x0-F.ring[0]&&w.y0<=y1+F.ring[0]&&w.y1>=y0-F.ring[0])return Infinity;
    for(const o of TOWNS)if(o!==t){const q=centreBox(o);if(q.x<=x1+F.apart&&q.x+q.n-1>=x0-F.apart&&q.y<=y1+F.apart&&q.y+q.n>=y0-F.apart)return Infinity}
    for(let y=y0-1;y<=y1+1;y++)for(let x=x0-1;x<=x1+1;x++){const i=y*MW+x,k=tiles[i],wet=k===T_WATER||k===T_FORD,rock=!wet&&(!passable(k)||DEP_AT[i]>=0);
      if(br[i])c+=F.bridge;
      const inB=x>=x0&&y>=y0&&x<=x1&&y<=y1;
      if(!inB||this.bites.length&&this.bit(x,y)){const op=!inB&&this.open.length&&this.open.includes(y<y0?0:y>y1?2:x>x1?1:3);if(D&&wet&&!op)return this.wet=Infinity;c+=op?(wet||rock?0:F.open):wet?F.line[0]:rock?F.line[1]:0;continue}
      if(D&&wet&&(this.open.length||CastlePlan.prototype.cutAt.call(this,x,y)))return this.wet=Infinity;
      if(wet||rock){bad++;c+=(wet?F.wet:F.rock)*(this.free.has(i)?F.court:1)}else if(brookAt(x,y))c+=F.brook;
      if(own&&own[i]>=0&&own[i]!==ti)c+=F.land}
    return bad>F.most*(x1-x0+1)*(y1-y0+1)?Infinity:c}
  // (a tile a street is not laid on: within its curtain, on its line or the tile beside it outside (its ditch's room), but its
  // court, its ways, its gate and the tiles straight before it;
  // tight: its line's only, so along its ditch's own tiles)
  bars(v,tight){const x=v%MW,y=(v-x)/MW,b=this.out,m=tight?1:0;return x>=b.x0+m&&x<=b.x1-m&&y>=b.y0+m&&y<=b.y1-m&&!this.free.has(v)}
  // (a tile within its curtain or m tiles of it: 2, its ditch's room; 1, its line)
  near(v,m=2){const x=v%MW,y=(v-x)/MW,b=this.box;return x>=b.x0-m&&x<=b.x1+m&&y>=b.y0-m&&y<=b.y1+m}
  // (the tiles its wall holds: its keep's own, its door's, and each of the holding's buildings within its curtain)
  held(){const t=this.t,b=this.box;return[[t.tx,t.ty,1],[t.tx,t.ty+1,1],...(t.lots||[]).filter(l=>l.x>=b.x0&&l.y>=b.y0&&l.x+l.n-1<=b.x1&&l.y+l.n-1<=b.y1).map(l=>[l.x,l.y,l.n])]}
}
CastlePlan.kept=new WeakMap();CastlePlan.spared=new WeakMap();CastlePlan.made=new WeakMap();CastlePlan.lands=new WeakMap();CastlePlan.covers=new WeakMap();CastlePlan.raises=new WeakMap();CastlePlan.backed=new WeakMap();CastlePlan.OUT=[[0,-1],[1,0],[0,1],[-1,0]];CastlePlan.FIRST=['seat','town','hillfort'];
/* (a row's test of the ground round a holding (its land), by what CastlePlan.land read there (L) and CASTLE_PLANS.land: open, any
   ground; wet2, water on two sides or more; rock1, rock on one side only; rise, a low rise, and hill, a hill, under it; road,
   a great road through it (two of its own or more); narrow, its free ground narrow one way and twice as long the other; neck,
   water or rock (the two together) on three sides or more; spur, a cliff on a side: a line across it mostly rock) */
CastlePlan.LAND={open:()=>true,
  seat:(L,t)=>!!t&&CastlePlan.seat(t)&&L.rise<CASTLE_PLANS.land.rise[0],
  // (a city's outer town (CITY_PLANS G): a city of its row's folk)
  town:(L,t,r)=>!!t&&t.kind==='city'&&(r.folk||[]).includes(holdingCulture(t)),
  // (a fort's hillfort (CASTLE_PLANS fort G): a fort of its row's folk on a rise)
  hillfort:(L,t,r)=>!!t&&t.kind==='fort'&&(r.folk||[]).includes(holdingCulture(t))&&L.rise>=CASTLE_PLANS.land.rise[0],
  wet2:L=>L.wet.filter(v=>v>=CASTLE_PLANS.land.wet).length>=2,
  rock1:L=>L.rock.filter(v=>v>=CASTLE_PLANS.land.rock).length===1,
  spur:L=>L.cliff.some(v=>v>=CASTLE_PLANS.land.cliff),
  rise:L=>L.rise>=CASTLE_PLANS.land.rise[0],
  hill:L=>L.rise>=CASTLE_PLANS.land.rise[1],
  road:L=>L.roads>=CASTLE_PLANS.land.roads,
  narrow:L=>Math.min(...L.free)<=CASTLE_PLANS.land.narrow&&Math.max(...L.free)>=2*Math.min(...L.free),
  neck:L=>L.wet.filter((v,i)=>v+L.rock[i]>=CASTLE_PLANS.land.neck).length>=3};
