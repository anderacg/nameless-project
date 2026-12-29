'use strict';
/* ---------- a city's plan on the map (doc/CASTLE_LAYOUT_DESIGN.md §2, §3 "A city: a walled town with its citadel at a
   corner", §4.1 cities A, §7 step 6; the owner, 2026-12-07: "Ok go step 4, 5 and 6") ----------
   A castle's plan in all but how it is laid out (world/castleplan.js CastlePlan: fitted once a world before any lot stands,
   kept with its centre's lot, read by world/lots.js, streets.js and mapplan.js as a castle's is). Its rows: data/cityplans.js
   CITY_PLANS. Arrangement A:
   - its citadel stays on the holding's own tile, in its own ward at a corner of the curtain (ward: the least box a citadel
     stands in, CastlePlan.least; its wall and gate are the ward's own, as a castle's keep's). Nothing else is built in it;
   - its market square (court: the holding's heart) off the ward's inner corner, the market hall on its north side;
   - a gate on each side a road comes from, its great roads' first, 4 at most (TOWN_WALL.gates city), set where its street
     runs straight in to the square (gateUp); one the land gives no way round: its own gate where it meets the curtain
     (spurUp). A road is brought to the gate nearest round its ditch (via, world/streets.js); one no road comes by is
     dropped (trim);
   - its citadel's way: from the citadel's door out by the ward's gate (wardAt: in a wall of the ward toward the town, where
     the way is shortest) and on to the square (way);
   - the square, the streets and the way are kept free (free, as a castle's court and ways: nothing is built on them and a
     street is laid nowhere else within, CastlePlan#bars);
   - every other place on the slot grid within is a slot (slots). A house takes one by a street or the square, two rows deep
     at most (CITY_PLANS.slot far), the nearest and the rows side by side first; the crafts stand together by one wall
     (svc: a gate's); the market hall on the square; what finds no slot stands outside, before its main gate (fore), with its works;
   - the yard a wall keeps (TOWN_WALL.pad) is its lane inside the wall: no slot reaches it;
   - the seed's hand: its size, which side is the longer, each corner's cut, the corner its citadel takes, each gate's place,
     the gate its crafts stand by; the land's (make): every corner, way round and size, the one that costs least
     (CastlePlan#cost), its citadel's corner away from its greater roads.
   None dry enough, none that gives each of its roads a gate and keeps every other holding's road off its curtain, a port
   city (CITY_PLANS.port) or CITY_PLANS.on false: no plan, the fitted ring and its houses round its heart, as before. ---------- */
class CityPlan{
  // (its plan as laid out, made no more (null: none, or its centre not laid yet): what world/territory.js claims its curtain by)
  // (a tile of a planned city's town, within its curtain and off its ward (past), by its land's holder: no wild thing stands
  // there, its woods cleared (world/lots.js Layout#tracks); for the art's boulders and stones, gfx/worldterrain.js terrainProps)
  static bare(v){const i=typeof LAND!=='undefined'?LAND[v]:-1,t=i>=0&&TOWNS[i],x=v%MW;if(!t||t.kind!=='city')return false;const P=CityPlan.held(t);return!!P&&P.past(x,(v-x)/MW)}
  static held(t){if(!CityPlan.on(t))return null;const c=(t.lots||[]).find(l=>l.k==='centre');return c&&c.p?CityPlan.of(t):null}
  // (a tile within a planned city's curtain or on its line: no camp of the generator's stands there, world/sites.js genSites
  // (Fernwell's, seed 7: a bandit camp within its west wall))
  static walls(v){return TOWNS.some(t=>{const P=CityPlan.on(t)&&CityPlan.of(t);return P&&P.near(v,1)})}
  // (a holding a city's plan is for)
  static on(t){return CASTLE_PLANS.on&&CITY_PLANS.on&&t.kind==='city'&&(CITY_PLANS.port||t.style!=='port')}
  // (a city's: its centre's own as it was laid out; none laid out yet: fitted to its land; null: none, the fitted ring)
  static of(t){if(!CityPlan.on(t))return null;const c=(t.lots||[]).find(l=>l.k==='centre');
    if(!c)return CastlePlan.fit(t);if(!c.p||!(CITY_PLANS[c.p[0]]||{}).square)return null;
    return CastlePlan.made.get(c.p)||new CityPlan(t,c.p)}
  // (a road as it comes to the holding, its town's end last)
  static toward(t,rd){const P=MapPlan.pathOf(rd),N=P.length,far=v=>Math.abs(v%MW-t.tx)+Math.abs(Math.floor(v/MW)-t.ty);return N&&far(P[N-1])>far(P[0])?P.slice().reverse():P}
  // (the side a road comes to a box from, 0 north, 1 east, 2 south, 3 west: where it is last outside its ditch; -1: never)
  static sideOf(t,b,rd){const Q=CityPlan.toward(t,rd);
    for(let k=Q.length-1;k>=0;k--){const x=Q[k]%MW,y=(Q[k]-x)/MW;if(x<b.x0-2)return 3;if(x>b.x1+2)return 1;if(y<b.y0-2)return 0;if(y>b.y1+2)return 2}
    return -1}
  // (the sides its roads come to a box from, each once, its great roads' first: a gate's side each, as TOWN_WALL.gates has a
  // city's (main: how many; pri: 0, its great roads' only))
  static sides(t,b){const G=TOWN_WALL.gates.city,R=(WM.roads||[]).filter(r=>!r.est&&(r.a===t.name||r.b===t.name)).sort((p,q)=>(p.kind==='road'?0:1)-(q.kind==='road'?0:1)),o=[];
    for(const rd of R){const s=rd.kind==='road'||G.pri>0||!o.length?CityPlan.sideOf(t,b,rd):-1;if(s>=0&&!o.includes(s)&&o.length<G.main)o.push(s)}
    return o}
  /* (a plan's record, a castle's fields and its square's and further gates' after them: [its row, x0, y0, x1, y1: the tiles
     within its curtain, its main gate's side (0 north, 1 east, 2 south, 3 west; -1: not set yet), that gate's tile x, y (on its
     line), its corners' cuts (nw, ne, se, sw: half tiles), its citadel's corner (0 nw, 1 ne, 2 se, 3 sw), -1 (no postern), the
     side its crafts' wall is on, its square's x, y, w, h (a high street's, row street: wall to wall along its longer side, past its ward), its
     further gates' tiles (three; -1: none)].
     wd: its citadel's corner; nx, ny: the slot grid's steps it is wider and deeper than its ward; pick: the seed's hand.
     The square beside the ward, below it where the ward is north; level with its foot where it is south, two rows off the curtain:
     the citadel's door faces south, and its way went round the ward to a square above it (Grimhold's horseshoe).
     An outer town's (row town, G) the same: its old town's, its outer town added once its gates are set (suburbOf), its depth its
     record's 23rd) */
  static rec(t,row,key,wd,nx,ny,pick){const L=CastlePlan.least(t),k=centreBox(t),S=row.square,west=wd===0||wd===3,north=wd<2,
      x0=west?L.x0:L.x0-LOT_GRID.cell*nx,x1=west?L.x1+LOT_GRID.cell*nx:L.x1,y0=north?L.y0:L.y0-LOT_GRID.rows*ny,y1=north?L.y1+LOT_GRID.rows*ny:L.y1,
      round=row.round||CastlePlan.round(t),n=Math.min(x1-x0+1,y1-y0+1),
      // (a corner's cut: the seed's, an odd count of half tiles as a wall's are, or the land's where deeper (pick.bank, CityPlan.banks);
      // a round wall's its shape's. None into its citadel's yard)
      room=[2*(k.x-1-x0+k.y-1-y0),2*(x1-k.x-k.n+k.y-1-y0),2*(x1-k.x-k.n+y1-k.y-k.n),2*(k.x-1-x0+y1-k.y-k.n)],
      cut=room.map((r,i)=>{let q=round?Math.max(3,Math.round(n*2*TOWN_WALL.oct)|1):Math.max(pick.cut[i]?2*pick.cut[i]+1:0,pick.bank?pick.bank[i]:0);while(q>r)q-=2;return q<3?0:q});
    return [key,x0,y0,x1,y1,-1,-1,-1,...cut,wd,-1,pick.craft<.5?(west?1:3):(north?2:0),...(!row.street?[west?L.x1+2:L.x0-1-S.w,north?L.y1+2:L.y0-2-S.h,S.w,S.h]:y1-y0>x1-x0?[west?L.x1+2:L.x0-2-S.h,y0+2,S.h,y1-y0-3]:[x0+2,north?L.y1+2:L.y0-2-S.h,x1-x0-3,S.h]),-1,-1,-1]}
  /* (the land's cuts of a plan's box (rec; §4.3 "A bank bites a corner", read ahead of world/mapplan.js MapPlan#bank, which
     cuts its wall so once its lots stand): each corner but its citadel's cut along the water, rock or other holding's land in
     it, odd half tiles to TOWN_WALL.bank reach of its shorter side, the cut that takes most of them out over bank size a half
     tile, where that is bank gain or more. Its corners' cuts, half tiles; null: none (CITY_PLANS.fit bank false, or the land
     cuts none). Elderglen's north-west corner, its stream's bend) */
  static banks(t,rec){const K=TOWN_WALL.bank,[,x0,y0,x1,y1]=rec,wd=rec[12];if(!K||!CITY_PLANS.fit.bank)return null;
    const L=Math.floor(Math.min(x1-x0+1,y1-y0+1)*K.reach)+2,ti=TOWNS.indexOf(t),own=typeof LAND!=='undefined'&&LAND,n=[0,1,2,3].map(()=>new Array(L+1).fill(0)),o=[0,0,0,0];
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*MW+x,k=tiles[i];if(passable(k)&&k!==T_WATER&&k!==T_FORD&&DEP_AT[i]<0&&!(own&&own[i]>=0&&own[i]!==ti))continue;
      [x-x0+y-y0,x1-x+y-y0,x1-x+y1-y,x-x0+y1-y].forEach((d,c)=>{if(d<=L)n[c][d]++})}
    for(let c=0;c<4;c++){if(c===wd)continue;let s=0,bv=K.gain;for(let m=0;m<=L;m++){s+=n[c][m];const v=s-K.size*(2*m+1);if(v>=bv){bv=v;o[c]=2*m+1}}}
    return o.some(Boolean)?o:null}
  /* (the house slots it needs (room): its houses on its first day, as many as world/lots.js Layout stands for its people (its
     citadel houses some, HOUSING), row.room times for its growth, and its inner works' (INNER: a slot a house's size each) */
  static need(t,row){const pop=t.pop||t.T.pop0,h=Math.max(0,pop*1.1-(HOUSING.centre[typeFor(t,'centre')]||0))/row.house;
    return Math.ceil(h*row.room+INNER.filter(k=>bldLv(t,k)).reduce((a,k)=>a+lotSize(estateTypes(t,k)[0])**2,0)/4)}
  /* (the plan that suits its land best: by the rows it may be laid out by (CastlePlan.choose, CITY_PLANS use and like: the
     land's, then its culture's), the first that finds a place; by a row, its citadel at each corner, either side the longer,
     each size, the seed's own costing the least. Null: none) */
  static make(t){if(!CityPlan.on(t)||!LOT_GRID.on)return null;if(typeof landFresh==='function')landFresh();
    for(const key of CastlePlan.choose(t,CITY_PLANS,CITY_PLANS)){const P=CityPlan.tryRow(t,key);if(P)return P}
    return null}
  // (the plan by one row; null: none)
  static tryRow(t,key){const row=CITY_PLANS[key],F=CASTLE_PLANS.fit,C=CITY_PLANS.fit,R=seeded(t.seed*739+31),L=CastlePlan.least(t),lw=L.x1-L.x0+1,lh=L.y1-L.y0+1,
      pick={wd:Math.floor(R()*4),tall:R()<.5?1:0,fx:R(),fy:R(),away:R()<.5?0:1,craft:R(),g:[R(),R(),R(),R()],cut:[0,1,2,3].map(()=>row.cuts[Math.floor(R()*row.cuts.length)]),grow:R()<C.grow?1:0},
      opts=([lo,hi],base,unit)=>{const o=[];for(let q=0;base+unit*q<=hi;q++)if(base+unit*q>=lo)o.push(q);return o.length?o:[Math.max(0,Math.ceil((lo-base)/unit))]},
      need=CityPlan.need(t,row),dir=CastlePlan.roadSide(t),W=CastlePlan.walls(t),mine=r=>r.a===t.name||r.b===t.name,RD=(WM.roads||[]).filter(r=>!r.est&&r.path.length).sort((p,q)=>(p.kind==='road'?0:1)-(q.kind==='road'?0:1));let best=null,bc=Infinity;
    for(let wd=0;wd<4;wd++)for(let tall=0;tall<2;tall++){const NX=opts(tall?row.deep:row.front,lw,LOT_GRID.cell),NY=opts(tall?row.front:row.deep,lh,LOT_GRID.rows),
        // (its citadel at the back: the corner away from where its greater roads come from)
        [ax,ay]=CityPlan.AWAY[wd],side=dir?F.side*(1-(ax*dir[0]+ay*dir[1])/Math.SQRT2)/2:0,
        // (its citadel's corner to its cover (§4.4 rule 0, step 5c): its two sides' (CastlePlan.cover), CASTLE_PLANS.fit cover's back's worth)
        cv=CASTLE_PLANS.cover&&CASTLE_PLANS.cover.on?F.cover[0]*(CastlePlan.cover(t)[wd<2?0:2]+CastlePlan.cover(t)[wd===0||wd===3?3:1])/2:0,
        // (its sizes, the least first: the first that holds what it needs (room), or the seed's one size more (CITY_PLANS.fit.grow))
        Z=NX.flatMap(nx=>NY.map(ny=>[nx,ny])).sort((p,q)=>(lw+LOT_GRID.cell*p[0])*(lh+LOT_GRID.rows*p[1])-(lw+LOT_GRID.cell*q[0])*(lh+LOT_GRID.rows*q[1]));let held=-1;
      // (its corners: the seed's cuts, none, then the land's where it cuts any (CityPlan.banks: Elderglen's stream in a corner))
      for(let i=0;i<Z.length&&(held<0||i-held<=1);i++)for(const way of [0,1,2]){const [nx,ny]=Z[i],bank=way===2&&CityPlan.banks(t,CityPlan.rec(t,row,key,wd,nx,ny,pick));if(way===2&&!bank)continue;
        const P=new CityPlan(t,CityPlan.rec(t,row,key,wd,nx,ny,{...pick,cut:way===1?[0,0,0,0]:pick.cut,bank}));if(P.bad)continue;
        // (a high street's: a road in at each of its ends (west and east, or north and south, its longer side's way), its gates
        // there; none such: not this way (a gate no road comes to has no crossing and stands no gate: world/mapplan.js gateways))
        const S0=CityPlan.sides(t,P.box),ends=tall?[0,2]:[1,3];if(row.street&&!ends.every(s=>S0.includes(s)))continue;
        const S=row.street?[...new Set([...ends,...S0])].slice(0,TOWN_WALL.gates.city.main):S0,n=P.gateUp(S.length?S:[[ax>0?1:3,ay>0?2:0][pick.away]],pick);if(!n||P.bad)continue;
        // (each of its roads, and each track that ends within it (a bridge's spur), with no gate near enough round its ditch:
        // its own gate where it meets the curtain, spurUp. One with none, or another holding's road over its curtain: no such
        // plan; with the seed's cuts, then with none (a cut corner may leave a road no gate: Elderglen's west tracks))
        // A nameless track wholly within its ditch's reach is no more (world/streets.js lay drops it: a bridge's spur to the old
        // road through the town, Aldwick's, Oakmarch's): it asks no gate
        const gone=rd=>!mine(rd)&&rd.path.every(v=>P.near(v)),ours=rd=>(mine(rd)||P.near(rd.path[0],0)||P.near(rd.path[rd.path.length-1],0))&&!gone(rd),
          far=RD.filter(rd=>ours(rd)&&P.round(rd)>C.round&&!P.spurUp(rd));
        if(P.bad||far.length||RD.some(rd=>!mine(rd)&&!gone(rd)&&rd.path.some(v=>P.near(v,1))&&!P.near(rd.path[0],0)&&!P.near(rd.path[rd.path.length-1],0)))continue;
        P.trim(RD.filter(ours),pick);if(P.bad)continue;P.craftWall();
        // (a high street's gates at both its ends still (none on one: the land gave its end no way in, Moondown's east); its size
        // the least that holds what it needs at a cost (one on a mountain's rock is none: the next size on, Ironvein's))
        if(row.street&&!ends.every(s=>P.gates.some(g=>P.side(...g)===s)))continue;
        // (an outer town's: its outer town before its main gate (suburbOf), its old town core of what it needs at least, the two
        // all of it; no other gate on that side, every road of its own still round to a gate and one by its main gate (gateOf: moved
        // out, its road may go round to another), none of another holding's over it)
        let Q=P;if(row.town){if(P.gates.slice(1).some(g=>P.side(...g)===P.f)||P.room()<need*row.town.core)continue;Q=CityPlan.suburbOf(P);
          if(Q.bad||!Q.mgate||!RD.some(rd=>mine(rd)&&Q.gateOf(rd)===Q.gates[0])||RD.some(rd=>ours(rd)&&Q.round(rd)>C.round||!mine(rd)&&!gone(rd)&&rd.path.some(v=>Q.near(v,1))&&!Q.near(rd.path[0],0)&&!Q.near(rd.path[rd.path.length-1],0)))continue;Q.craftWall()}
        const k=Q.cost(W);if(Q.room()<need||k===Infinity)continue;if(held<0)held=i;
        const c=k+side-cv+F.size*Math.abs(i-held-pick.grow)+C.corner*(wd!==pick.wd)+C.tall*(tall!==pick.tall)+C.area*(P.box.x1-P.box.x0+1)*(P.box.y1-P.box.y0+1);
        if(c<bc){bc=c;best=Q}break}}
    return best}

  constructor(t,rec){const [key,x0,y0,x1,y1,f,gx,gy,c0,c1,c2,c3,wd,post,svc,sx,sy,sw,sh,...more]=rec,L=CastlePlan.least(t),row=CITY_PLANS[key],
      // (main: an outer town's (row town), its old town: its box less its outer town, its record's 23rd tiles deep on its main
      // gate's side; its main line a tile past it there, the rest its curtain's; null: none)
      D=row&&row.town&&f>=0?rec[22]:null,main=D!=null?{x0:f===3?x0+D:x0,y0:f===0?y0+D:y0,x1:f===1?x1-D:x1,y1:f===2?y1-D:y1}:null;
    Object.assign(this,{t,rec,key,row,main,lists:0,mgate:null,f,front:'NESW'[f],box:{x0,y0,x1,y1},keep:centreBox(t),cuts:[c0,c1,c2,c3],wd,post,svc,out:{x0:x0-2,y0:y0-2,x1:x1+2,y1:y1+2},
      ward:{x0:L.x0,y0:L.y0,x1:L.x1,y1:L.y1},court:{x:sx,y:sy,w:sw,h:sh},gates:gx<0?[]:[[gx,gy],...more.slice(0,3).filter(v=>v>=0).map(v=>[v%MW,(v-v%MW)/MW])]});
    this.quays=[];this.bites=[];this.open=[];this.wards=[this.ward];this.rims=new Set();this.joined=false;this.qside=this.row.quay?this.shore():-1;CastlePlan.made.set(rec,this);
    // (rims: its main line's tiles, an outer town's (CastlePlan#onWall: no lot stands there))
    if(main)for(let y=main.y0-1;y<=main.y1+1;y++)for(let x=main.x0-1;x<=main.x1+1;x++)if((x<main.x0||x>main.x1||y<main.y0||y>main.y1)&&this.holds(x,y))this.rims.add(y*MW+x);
    this.lay()}
  // (the box its buildings stand in: its curtain's, an outer town's too; it has no lists: its band holds houses)
  inBox(){return this.box}
  inLists(){return false}
  listTiles(){return[]}
  // (a tile of an outer town's main line, off its gate (mgate))
  onLine(x,y){const M=this.main,g=this.mgate;return !!M&&this.holds(x,y)&&x>=M.x0-1&&x<=M.x1+1&&y>=M.y0-1&&y<=M.y1+1&&(x<M.x0||x>M.x1||y<M.y0||y>M.y1)&&!(g&&g[0]===x&&g[1]===y)}
  // (an outer town's street along its main line, the row just past it in its outer town)
  ringAt(x,y){const M=this.main;return !!M&&[y===M.y0-2,x===M.x1+2,y===M.y1+2,x===M.x0-2][this.f]&&this.holds(x,y)}
  // (a tile of its outer town, past its main line (world/mapplan.js: its curtain's pieces there of the outer line's kit))
  suburb(v){const M=this.main;if(!M||v<0)return false;const x=v%MW,y=(v-x)/MW;return[y<M.y0-1,x>M.x1+1,y>M.y1+1,x<M.x0-1][this.f]}
  /* (an outer town's plan (doc/CASTLE_LINES_LEVELS_DESIGN.md §2.3, T5; the owner, 2026-12-12: "Before its gates"): P's,
     its box CITY_PLANS G town deep tiles more before its main gate, that gate as far out, its old gate its main line's (lay)) */
  static suburbOf(P){const D=P.row.town.deep,[ox,oy]=CastlePlan.OUT[P.f],r=P.rec.slice(0,22);r[22]=D;
    if(P.f===0)r[2]-=D;else if(P.f===1)r[3]+=D;else if(P.f===2)r[4]+=D;else r[1]-=D;r[6]+=ox*D;r[7]+=oy*D;return new CityPlan(P.t,r)}
  // (a tile a way within may take: past its ward, off an outer town's main line but at its gate)
  walk(x,y){return this.past(x,y)&&!this.onLine(x,y)}
  /* (a river town's quay side (row quay): the side with the most water within quay tiles of its curtain, in or out past its
     ditch (-1: none);
     quay: its share of those tiles; quays: every side with row shore of them at least (a lake on one, a river on another:
     Karn Hold's)) */
  shore(){const {x0,y0,x1,y1}=this.box,q=this.row.quay,o=[0,0,0,0],n=[0,0,0,0];
    for(let s=0;s<4;s++)for(let a=s&1?y0:x0;a<=(s&1?y1:x1);a++)for(let d=1-q;d<3+q;d++){const x=s&1?(s===1?x1+d:x0-d):a,y=s&1?a:(s===2?y1+d:y0-d),k=tiles[y*MW+x];n[s]++;if(k===T_WATER||k===T_FORD)o[s]++}
    let s=0;for(let i=1;i<4;i++)if(o[i]/n[i]>o[s]/n[s])s=i;this.quay=o[s]/n[s];this.quays=[0,1,2,3].filter(i=>o[i]>=this.row.shore*n[i]);return o[s]?s:-1}
  // (the side its crafts stand by: a gate's, the seed's, one its ward is not on where it has one (Elderglen's west wall: its ward's
  // but a gate's width))
  crafts(sides,pick){const S=this.craftSides(sides);return S[Math.floor(pick.craft*S.length)]}
  craftSides(sides){const w=this.wd,o=sides.filter(s=>!(s===0&&w<2||s===2&&w>1||s===3&&(w===0||w===3)||s===1&&(w===1||w===2)));return o.length?o:sides}
  // (its crafts' wall where its widest craft has a slot within CITY_PLANS.slot.wall of it, on dry ground a town may build on
  // (lotGround town: no rock; the land only: the plan the same whenever it is asked): the
  // seed's, else the first of its other gates' sides that has one, its ward's last (Sunreach's: its north gate's street down its
  // east wall leaves no brewery's room there, its rock). One its market hall stands against (within that of it) only where
  // no other wall off its ward's has one, a gate's or not: the hall would part them (Sunreach's north wall, a brewery west of
  // it and a smithy east: its west wall now). None has: the seed's. Its streets laid)
  craftWall(){const t=this.t,n=Math.max(...this.row.craft.map(k=>lotSize(estateTypes(t,k)[0]))),was=this.svc,m=CITY_PLANS.slot.wall,H=this.hall(),
      G=[...new Set(this.gates.map(g=>this.side(...g)))],S=[...this.craftSides(G),...G],ground=(x,y)=>{for(let j=0;j<n;j++)for(let i=0;i<n;i++)if(!lotGround.town(x+i,y+j))return false;return!lotWet(x,y,n)},
      fits=(s,h)=>{this.svc=s;return(!h||this.off(H.x,H.y,H.n)>m)&&this.slots(n).some(([x,y])=>this.off(x,y,n)<=m&&ground(x,y))},
      all=[was,...S.filter(s=>s!==was)],more=this.craftSides([0,1,2,3]).filter(s=>!all.includes(s));
    this.svc=[...all,...more].find(s=>fits(s,1));if(this.svc===undefined)this.svc=all.find(s=>fits(s));if(this.svc===undefined)this.svc=was;this.rec[14]=this.svc}
  // (the side of its curtain a tile of its line is on)
  side(x,y){const b=this.box;return y<b.y0?0:x>b.x1?1:y>b.y1?2:3}
  /* (its market hall's slot: on the square's north side, its door on the square, a cell off the square's end by the ward; that
     one on rock, water, by a brook (Karn Hold's), on another holding's land (Elderglen's) or where no building may stand (takes):
     the nearest along the side on land a house of its own may stand on. A high street's: at its middle, a slot a building may take (off its ward); a street
     north-south (vert): beside it, on the side away from its ward) */
  hall(){if(this.H)return this.H;const C=this.court,n=this.row.hall,c=LOT_GRID.cell,V=this.vert,west=this.wd===0||this.wd===3,B=LOT_BROOK,
      ti=TOWNS.indexOf(this.t),own=typeof LAND!=='undefined'&&LAND,hx=west?C.x+C.w:C.x-n,
      m=V?[hx,C.y+(C.h>>1)-(n>>1)]:[this.row.street?C.x+(C.w>>1)-(n>>1):west?C.x+c:C.x+C.w-c-n,C.y-n],
      ok=(x,y)=>{if(!this.takes(x,y,n))return false;for(let j=-B;j<n+B;j++)for(let i=-B;i<n+B;i++){const X=x+i,Y=y+j;if(brookAt(X,Y)||i>=0&&i<n&&j>=0&&j<n&&(!lotGround.town(X,Y)||own&&own[Y*MW+X]>=0&&own[Y*MW+X]!==ti))return false}
        return CastlePlan.dry(V?(y+(n>>1))*MW+(west?C.x+C.w-1:C.x):C.y*MW+x+(n>>1))},
      ps=[];if(V){for(let y=C.y;y+n<=C.y+C.h;y++)if(gridOn(this.t,hx,y,n))ps.push([hx,y])}else for(let x=C.x;x+n<=C.x+C.w;x+=c)ps.push([x,C.y-n]);
    ps.sort((a,b)=>Math.abs(a[0]-m[0])+Math.abs(a[1]-m[1])-Math.abs(b[0]-m[0])-Math.abs(b[1]-m[1]));const p=ps.find(q=>ok(q[0],q[1]))||m;
    return this.H={x:p[0],y:p[1],n}}
  // (a high street that runs north-south)
  get vert(){return !!this.row.street&&this.court.h>this.court.w}
  // (a market hall's door's tiles from the square: its south side's middle; beside a high street north-south (vert), its side's
  // nearer the street (the hall stands beside it))
  hallDoor(x,y,n){return this.vert?Math.min(this.toSquare(x-1,y+n-1),this.toSquare(x+n,y+n-1)):this.toSquare(x+(n>>1),y+n)}
  // (a tile's tiles from the square)
  toSquare(x,y){const C=this.court;return Math.max(0,C.x-x,x-C.x-C.w+1)+Math.max(0,C.y-y,y-C.y-C.h+1)}
  // (a place's tiles from where its part of the town grows out from: its square; an outer town's, its gate (its houses along
  // its street in, not the farthest from the square, last of all and none))
  grows(x,y){const g=this.main&&this.gates[0];return g&&this.suburb(Math.floor(y)*MW+Math.floor(x))?Math.abs(x-g[0])+Math.abs(y-g[1]):this.toSquare(x,y)}
  // (a tile within its curtain, clear of its ward and the ward's wall)
  past(x,y){const w=this.ward;return this.holds(x,y)&&!(x>=w.x0-1&&x<=w.x1+1&&y>=w.y0-1&&y<=w.y1+1)}
  // (every dry tile reached from tiles A, four ways, through tiles ok: each to [the tile before it (-1: one of A), its steps].
  // A: dry ones (a rock on its square: Ashford's way came out of one, and no road could come in by it))
  reach(A,ok){const m=new Map(A.map(a=>[a,[-1,0]])),q=A.slice();
    for(let h=0;h<q.length;h++){const v=q[h],x=v%MW,y=(v-x)/MW,n=m.get(v)[1]+1;
      for(const [dx,dy] of CityPlan.D4){const u=(y+dy)*MW+x+dx;if(!m.has(u)&&ok(x+dx,y+dy)&&CastlePlan.dry(u)){m.set(u,[v,n]);q.push(u)}}}
    return m}
  /* (its citadel's way: from the citadel's door to the ward's gate within the ward, out by it, and on to the square, clear of
     the ward's wall. wardAt: the ward's gate, the tile of its wall's line the way crosses, in either of its two walls toward
     the town, off their ends: the one that gives the shortest dry way, one off the citadel's own column CITY_PLANS.ward turn
     tiles more, a tile within the ward yard of one in the town. wgate: that gate as a castle's ward's is (CastlePlan#wardWall: the ward's own wall, world/mapplan.js WallLine),
     [x, y, the way out of it]. Its tiles; null: none dry) */
  way(){const t=this.t,w=this.ward,k=this.keep,north=this.wd<2,west=this.wd===0||this.wd===3,gy=north?w.y1+1:w.y0-1,gx=west?w.x1+1:w.x0-1,oy=north?1:-1,ox=west?1:-1,cand=[],
      inW=(x,y)=>x>=w.x0&&x<=w.x1&&y>=w.y0&&y<=w.y1&&!(x>=k.x&&x<k.x+k.n&&y>=k.y&&y<k.y+k.n),
      In=this.reach([(t.ty+1)*MW+t.tx],inW),Out=this.reach([...this.tilesOf(this.court)].filter(CastlePlan.dry),(x,y)=>this.walk(x,y)),path=(m,v)=>{const o=[];for(;v>=0;v=m.get(v)[0])o.push(v);return o};
    for(let x=w.x0+1;x<w.x1;x++)cand.push([gy*MW+x,oy*MW]);for(let y=w.y0+1;y<w.y1;y++)cand.push([y*MW+gx,ox]);
    let best=null,bs=1e9;
    for(const [g,d] of cand){const a=In.get(g-d),e=Out.get(g+d);if(!a||!e||!CastlePlan.dry(g))continue;const M=CITY_PLANS.ward,s=M.yard*a[1]+e[1]+(g%MW===t.tx?0:M.turn);if(s<bs){bs=s;best=[g,d]}}
    if(!best)return null;const [g,d]=best;this.wardAt=[g%MW,Math.floor(g/MW)];this.wgate=[...this.wardAt,d===MW?2:d===-MW?0:d===1?1:3];return[...path(In,g-d).reverse(),g,...path(Out,g+d)]}
  // (the slots a house may take: on dry ground, two rows at most from a street or the square)
  room(){const S=CITY_PLANS.slot;return this.slots(2).filter(([x,y])=>this.gap(x,y,2)<=S.far&&[0,1,MW,MW+1].every(d=>CastlePlan.dry(y*MW+x+d))).length}
  // (what its place costs (CastlePlan#cost): Infinity too where water, another holding's land or rock (and ore) lies within its
  // curtain, more than CITY_PLANS.fit wet, land and rock of its tiles (Karn Hold's river and rock, Elderglen's stream and its
  // neighbours' fields))
  // A river town's: its quay side must front water (row shore), and the water within its quay tiles of a quay side is its own
  cost(W){const c=CastlePlan.prototype.cost.call(this,W),F=CITY_PLANS.fit,{x0,y0,x1,y1}=this.box,ti=TOWNS.indexOf(this.t),own=typeof LAND!=='undefined'&&LAND,q=this.row.quay||0,s=this.qside;
    if(c===Infinity||q&&(s<0||this.quay<this.row.shore))return Infinity;let wet=0,land=0,rock=0,n=0;
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){if(!this.holds(x,y))continue;const i=y*MW+x,k=tiles[i];n++;if(own&&own[i]>=0&&own[i]!==ti)land++;if(k!==T_WATER&&k!==T_FORD&&!passable(k)||DEP_AT[i]>=0)rock++;
      if((k===T_WATER||k===T_FORD)&&!(q&&this.quays.some(e=>[y-y0,x1-x,y1-y,x-x0][e]<q)))wet++}
    return wet>(this.row.wet??F.wet)*n||land>F.land*n||rock>F.rock*n?Infinity:c}
  /* (its free tiles: its square, its citadel's way, and from each gate straight in to the square (a road's own gate, spurUp:
     by the shortest dry way to a street or the square), and the tiles straight before it (CASTLE_PLANS.gate out). streets:
     those but the square's own. ways: its citadel's way's own tiles, worn as a castle's are (gfx/worldart.js). at: its main gate's tile; fore: the tile its
     works and any house past its slots are counted from, before that gate. far: each tile within, its tiles from a free
     one or its lane (a house fronts the lane inside its wall too, as a street). bad: its square does not lie within, nor its market hall's slot north of it (Aldstead's and Coalrak's
     went over the wall's lane), a tile of its square lies past a cut corner (the land's cuts, banks), or its citadel has no
     way to it) */
  lay(){const G=CASTLE_PLANS.gate,b=this.box,M=this.main,ib=M||b,C=this.court,free=this.free=this.tilesOf(C),st=this.streets=new Set(),add=v=>{if(!free.has(v)){free.add(v);st.add(v)}},
      onSq=(x,y)=>x>=C.x&&x<C.x+C.w&&y>=C.y&&y<C.y+C.h;this.mgate=null;
    this.bad=C.x<ib.x0+2||C.x+C.w-1>ib.x1-2||!this.vert&&C.y-this.row.hall<ib.y0+TOWN_WALL.pad[0]||C.y<ib.y0+2||C.y+C.h-1>ib.y1-2||[...free].some(v=>!this.inside(v%MW,(v-v%MW)/MW));if(this.bad)return;
    const w=this.ways=this.way();this.bad=!w;if(this.bad)return;w.forEach(add);
    // (an outer town's street along its main line)
    if(M)for(let y=M.y0-2;y<=M.y1+2;y++)for(let x=M.x0-2;x<=M.x1+2;x++)if(this.ringAt(x,y)&&CastlePlan.dry(y*MW+x))add(y*MW+x);
    this.gates.forEach(([gx,gy],i)=>{const s=this.side(gx,gy),[ox,oy]=CastlePlan.OUT[s],line=[],end=(X,Y)=>onSq(X,Y);let X=gx,Y=gy;
      // (an outer town's main gate: where its main gate's street crosses its main line; that street's tiles before it, and the
      // tiles before its gate, dry: no road comes in over a deposit or a bridge (Ashmarch's ore, LINES 14))
      for(;!end(X,Y)&&X>=b.x0-1&&X<=b.x1+1&&Y>=b.y0-1&&Y<=b.y1+1;X-=ox,Y-=oy){if(M&&!i&&!this.mgate){if(this.onLine(X,Y))this.mgate=[X,Y,s];else if(!CastlePlan.dry(Y*MW+X))this.bad=true}line.push(Y*MW+X)}
      if(!end(X,Y)){const m=this.reach([...free].filter(CastlePlan.dry),(x,y)=>this.walk(x,y));line.length=1;for(let v=(gy-oy)*MW+gx-ox;m.has(v)&&v>=0;v=m.get(v)[0])line.push(v)}
      line.forEach(add);for(let q=1;q<=G.out;q++){const v=(gy+oy*q)*MW+gx+ox*q;if(M&&!i&&!CastlePlan.dry(v))this.bad=true;add(v)}});
    if(M&&this.gates.length&&!this.mgate||this.bad){this.bad=true;return}
    if(this.gates.length){const [gx,gy]=this.gates[0],[ox,oy]=CastlePlan.OUT[this.f];this.at=[gx,gy];this.fore=[gx+ox*G.fore,gy+oy*G.fore]}
    const far=this.far=new Map(),q=[...free,...this.lane()].filter(v=>this.holds(v%MW,Math.floor(v/MW)));for(const v of q)far.set(v,0);
    for(let h=0;h<q.length;h++){const v=q[h],x=v%MW,y=(v-x)/MW;
      for(const [dx,dy] of CityPlan.D4){const X=x+dx,Y=y+dy,u=Y*MW+X;if(X<b.x0||X>b.x1||Y<b.y0||Y>b.y1||far.has(u)||this.onLine(X,Y))continue;far.set(u,far.get(v)+1);q.push(u)}}}
  /* (its gates: one on each of sides (the sides its roads come from), each where its street runs straight in
     to the square: a north or a south one on a column of the square's (a north one never through the market hall's slot), an
     east or a west one on the lane along the square's top or its bottom. Off its curtain's corners and their cuts
     (CastlePlan.clear), CITY_PLANS.ward gate tiles from where its ward's wall meets the curtain, dry land before it and in
     to the square; the seed's place among those (pick.g), never in one line with the gate across where another place is.
     The first is its main gate (f); its crafts stand by the wall of one, the seed's (svc). Set, and its streets laid; how many) */
  gateUp(sides,pick){const G=CASTLE_PLANS.gate,M=CITY_PLANS.ward.gate,{x0,y0,x1,y1}=this.box,C=this.court,w=this.ward,c=this.cuts,h=CastlePlan.clear,H=this.hall(),
      west=this.wd===0||this.wd===3,north=this.wd<2,wx=west?w.x1+1:w.x0-1,wy=north?w.y1+1:w.y0-1,onSq=(x,y)=>x>=C.x&&x<C.x+C.w&&y>=C.y&&y<C.y+C.h,got=[];
    for(const s of sides){const ns=!(s&1),[ox,oy]=CastlePlan.OUT[s],cand=[],
        lo=ns?x0+h(s?c[3]:c[0]):y0+h(s===1?c[1]:c[0]),hi=ns?x1-h(s?c[2]:c[1]):y1-h(s===1?c[2]:c[3]);
      for(const a of ns?Array.from({length:C.w},(_,i)=>C.x+i):[C.y,C.y+C.h-1]){if(a<lo||a>hi)continue;
        if(ns?(s===0)===north&&Math.abs(a-wx)<M:(s===3)===west&&Math.abs(a-wy)<M)continue;
        if(s===0&&a>=H.x&&a<H.x+H.n)continue;
        const x=ns?a:s===1?x1+1:x0-1,y=ns?(s===2?y1+1:y0-1):a;let ok=true;
        for(let q=1;q<=G.out&&ok;q++)ok=CastlePlan.dry((y+oy*q)*MW+x+ox*q);
        for(let X=x,Y=y;ok&&!onSq(X,Y);X-=ox,Y-=oy)ok=CastlePlan.dry(Y*MW+X);
        if(ok)cand.push([x,y])}
      const opp=got.find(g=>g.s===(s+2)%4),bent=opp?cand.filter(q=>ns?q[0]!==opp.at[0]:q[1]!==opp.at[1]):cand,L=bent.length?bent:cand;
      if(L.length)got.push({s,at:CastlePlan.fair(L,Math.min(L.length-1,Math.floor(pick.g[s]*L.length)),s,this.t)})}
    if(!got.length)return 0;
    const r=this.rec;r[5]=this.f=got[0].s;this.front='NESW'[this.f];[r[6],r[7]]=got[0].at;r[14]=this.svc=this.crafts(got.map(g=>g.s),pick);for(let i=0;i<3;i++)r[19+i]=got[i+1]?got[i+1].at[1]*MW+got[i+1].at[0]:-1;
    this.gates=got.map(g=>g.at);this.up=got.length;this.lay();return got.length}
  // (a road's own way in: by the gate nearest round its ditch (gateOf), the other gates shut to it (world/streets.js route);
  // none near: by any)
  via(rd){const g=this.gateOf(rd);if(!g||this.gates.length<2)return this;
    const shut=new Set(this.gates.filter(q=>q!==g).map(q=>q[1]*MW+q[0]));return{t:this.t,bars:(v,tight)=>shut.has(v)||this.bars(v,tight)}}
  // (the gate a road comes in by: the one nearest round its ditch from where it comes to it (around); null: none)
  gateOf(rd){const m=this.around(rd);let g=null,b=Infinity;if(m)for(const q of this.gates){const e=m.get(this.before(q));if(e!==undefined&&e<b){b=e;g=q}}return g}
  /* (its gates no road comes in by, dropped: roads, its own and its spurs. One at least is kept, the first such its main; the
     crafts' wall a kept gate's side. Aldstead's east gate: its road came round its ditch to the south gate, nearer. Its main
     one of gateUp's (up: how many), its street straight in; none kept: bad (Graniterak's, the seed 7 world: its roads each
     by a gate of its own) */
  trim(roads,pick){const used=new Set(roads.map(rd=>this.gateOf(rd))),keep=this.gates.filter(g=>used.has(g)||this.row.street&&(this.side(...g)&1)===(this.vert?0:1)),r=this.rec;
    if(!keep.length||keep.length===this.gates.length)return;if(!this.gates.slice(0,this.up).includes(keep[0])){this.bad=true;return}
    r[5]=this.f=this.side(...keep[0]);this.front='NESW'[this.f];[r[6],r[7]]=keep[0];for(let i=0;i<3;i++)r[19+i]=keep[i+1]?keep[i+1][1]*MW+keep[i+1][0]:-1;
    if(!keep.some(g=>this.side(...g)===this.svc))r[14]=this.svc=this.crafts(keep.map(g=>this.side(...g)),pick);
    this.gates=keep;this.lay()}
  // (the tile before a gate, past the tiles kept free before it: where a road comes to it)
  before([gx,gy]){const [ox,oy]=CastlePlan.OUT[this.side(gx,gy)],q=CASTLE_PLANS.gate.out+1;return(gy+oy*q)*MW+gx+ox*q}
  /* (where a road can come to outside its ditch, each tile to its steps: from where the road is last outside the ditch, over
     dry land and the road's own tiles (its bridge, its ford), within the streets' reach of its curtain (CASTLE_PLANS.street,
     world/streets.js). Null: the road is never outside it) */
  around(rd){const b=this.box,o=this.out,far=2*CASTLE_PLANS.street.reach,Q=CityPlan.toward(this.t,rd),own=new Set(Q),outside=(x,y)=>x<o.x0||x>o.x1||y<o.y0||y>o.y1;
    let k=Q.length-1;while(k>=0&&!outside(Q[k]%MW,Math.floor(Q[k]/MW)))k--;if(k<0)return null;
    const m=new Map([[Q[k],0]]),q=[Q[k]];
    for(let h=0;h<q.length;h++){const v=q[h],n=m.get(v)+1,x=v%MW,y=(v-x)/MW;
      for(const [dx,dy] of CityPlan.D4){const X=x+dx,Y=y+dy,u=Y*MW+X;if(m.has(u)||!outside(X,Y)||X<b.x0-far||X>b.x1+far||Y<b.y0-far||Y>b.y1+far||!(own.has(u)||CastlePlan.dry(u)))continue;m.set(u,n);q.push(u)}}
    return m}
  // (a road's way round to a gate, steps: the nearest's; Infinity: none)
  round(rd){const m=this.around(rd);return m?Math.min(Infinity,...this.gates.map(g=>this.before(g)).filter(v=>m.has(v)).map(v=>m.get(v))):Infinity}
  /* (a road the land gives no way round to a gate: its own gate, where its way round and in to a street is shortest (lay), no
     farther round than CITY_PLANS.fit round. While it has fewer than 4; never in its ward's own curtain, off the curtain's
     corners and their cuts, dry land or the road's own tiles before it, a dry way within. Set; false: none) */
  spurUp(rd){const m=this.around(rd),G=CASTLE_PLANS.gate,M=CITY_PLANS.ward.gate,{x0,y0,x1,y1}=this.box,w=this.ward,c=this.cuts,h=CastlePlan.clear,own=new Set(MapPlan.pathOf(rd));
    if(!m||this.gates.length>=TOWN_WALL.gates.city.main)return false;
    const In=this.reach([...this.free].filter(CastlePlan.dry),(X,Y)=>this.walk(X,Y));let best=null,bs=Infinity;
    for(let s=0;s<4;s++){const ns=!(s&1),[ox,oy]=CastlePlan.OUT[s],lo=ns?x0+h(s?c[3]:c[0]):y0+h(s===1?c[1]:c[0]),hi=ns?x1-h(s?c[2]:c[1]):y1-h(s===1?c[2]:c[3]);
      for(let a=lo;a<=hi;a++){if(ns?(s===0)===(this.wd<2)&&a>=w.x0-M&&a<=w.x1+M:(s===3)===(this.wd===0||this.wd===3)&&a>=w.y0-M&&a<=w.y1+M)continue;
        const x=ns?a:s===1?x1+1:x0-1,y=ns?(s===2?y1+1:y0-1):a,e=m.get(this.before([x,y])),i=In.get((y-oy)*MW+x-ox);if(e===undefined||e>CITY_PLANS.fit.round||!i||e+i[1]>=bs)continue;
        let ok=true;for(let q=0;q<=G.out&&ok;q++){const u=(y+oy*q)*MW+x+ox*q;ok=own.has(u)||CastlePlan.dry(u)}
        if(ok){bs=e+i[1];best=[x,y]}}}
    if(!best)return false;this.gates.push(best);this.rec[17+this.gates.length]=best[1]*MW+best[0];this.lay();return true}
  // (its lane inside its wall: the yard a wall keeps (TOWN_WALL.pad), dry, clear of its ward and the ward's wall, but by its
  // crafts' wall (svc: theirs); its tiles)
  lane(){const {x0,y0,x1,y1}=this.box,P=TOWN_WALL.pad,o=[];
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const d=[y-y0,x1-x,y1-y,x-x0];if(d.some((v,i)=>v<P[i]&&i!==this.svc)&&this.past(x,y)&&CastlePlan.dry(y*MW+x))o.push(y*MW+x)}return o}
  /* (its dwellings (CITY_PLANS.dwell): its slots still free once its houses, works and small things stand, fill of them, from
     its square out (slot's house order, deeper than a house may stand too): a lot of kind 'dwelling', its culture's house, with
     no household, work, goods, keeper or upkeep (no reader of a holding's lots counts one: world/lots.js housing, estates). How many) */
  dwell(L,R){const D=CITY_PLANS.dwell;if(!D||!D.on)return 0;const t=this.t,type=()=>typeFor(t,'house',R);let ty=type(),n=lotSize(ty),k=0;
    const free=this.slots(n).filter(([x,y])=>lotFits(t,x,y,n,'open','row')&&lotWalks(t,x,y,n)&&!lotWet(x,y,n)).length;
    for(const N=Math.floor(free*D.fill);k<N;k++){const p=this.slot('dwelling',n,R);if(!p)break;
      L.add({k:'dwelling',type:ty,x:p[0],y:p[1],n,lv:1,seed:t.seed*53+k*7+1,st:'built',g:1});ty=type();n=lotSize(ty)}
    return k}
  // (a slot for a new house where none is free: a dwelling's, the nearest its square, taken down for it; null: none of that size)
  spare(L,n){const d=(this.t.lots||[]).filter(l=>l.k==='dwelling'&&l.n===n).sort((a,b)=>this.toSquare(a.x,a.y)-this.toSquare(b.x,b.y))[0];if(!d)return null;L.drop(d);return[d.x,d.y]}
  // (its tiles within its curtain; line: and its curtain's own, each beside one within)
  within(line){const {x0,y0,x1,y1}=this.box,e=line?1:0,o=[],h=(x,y)=>this.holds(x,y);
    for(let y=y0-e;y<=y1+e;y++)for(let x=x0-e;x<=x1+e;x++)if(h(x,y)||line&&[-1,0,1].some(j=>[-1,0,1].some(i=>h(x+i,y+j))))o.push(y*MW+x);return o}
  // (a tile of its line on a quay side, its cut corners' too, in the water or within row open tiles of it: open to the water,
  // no wall stands there (world/mapplan.js lay); its wall on dry land on that side stays. TOWN_WALL.dryOnly: none, its wall
  // stands along its quay side on the bank, the water outside it (the owner, 2026-12-10: "wall should never cross the rivers"))
  onQuay(v){if(!this.quays.length||TOWN_WALL.dryOnly)return false;const b=this.box,x=v%MW,y=(v-x)/MW,d=[b.y0-y,x-b.x1,y-b.y1,b.x0-x],m=Math.max(...d),q=this.row.open||0;
    if(!this.quays.some(s=>d[s]>=m-1))return false;
    for(let j=-q;j<=q;j++)for(let i=-q;i<=q;i++){const k=tAt(x+i,y+j);if(k===T_WATER||k===T_FORD)return true}
    return false}
  // (a building n tiles a side may stand at (x, y): a yard's width off its walls and their cuts (the lane inside the wall), off
  // its ward and the ward's wall (CITY_PLANS.ward), off its square, its streets and its citadel's way)
  takes(x,y,n){const {x0,y0,x1,y1}=this.box,P=TOWN_WALL.pad,w=this.ward,M=CITY_PLANS.ward,L=this.main;
    if(x<x0+P[3]||x+n-1>x1-P[1]||y<y0+P[0]||y+n-1>y1-P[2])return false;
    // (an outer town's: off its main line and its ring street, a yard's width within its old town)
    if(L&&x<=L.x1+2&&x+n-1>=L.x0-2&&y<=L.y1+2&&y+n-1>=L.y0-2&&!(x>=L.x0+P[3]&&x+n-1<=L.x1-P[1]&&y>=L.y0+P[0]&&y+n-1<=L.y1-P[2]))return false;
    if(x<=w.x1+M.e&&x+n-1>=w.x0-M.w&&y<=w.y1+M.s&&y+n-1>=w.y0-M.n)return false;
    if(!this.inside(x-1,y-1)||!this.inside(x+n,y-1)||!this.inside(x-1,y+n)||!this.inside(x+n,y+n))return false;
    for(let j=0;j<n;j++)for(let i=0;i<n;i++)if(this.free.has((y+j)*MW+x+i))return false;
    return true}
  // (a place's tiles from a street or the square: 0, it fronts or backs on one)
  gap(x,y,n){let d=1e9;for(let j=0;j<n;j++)for(let i=0;i<n;i++)d=Math.min(d,this.far.get((y+j)*MW+x+i));return d-1}
  // (a place's tiles off the yard of the wall its crafts stand by)
  off(x,y,n){const {x0,y0,x1,y1}=this.box,P=TOWN_WALL.pad;return[y-y0-P[0],x1-P[1]-(x+n-1),y1-P[2]-(y+n-1),x-x0-P[3]][this.svc]}
  /* (the best free slot for a building of the city's, k its estate or 'house': on ground it may stand on and be walked to.
     A house: by a street or the square, CITY_PLANS.slot far tiles from one at most (two rows deep), the nearest first, its door
     on a street before its back, beside another (a row is filled before the next is begun). A craft (row.craft): by the crafts'
     wall and a street, near the crafts that stand. The nearer the square the sooner (mid): the town grows out from it (an outer town's from its gate, grows). The
     market: its door on the square, on the hall's own slot where that is free; any other keeps off that slot while no market stands (a house took it first). A granary: by the citadel's ward. A dwelling: as a house, at any depth, by the crafts' wall too (its crafts stand: Elderglen's smithy no more alone). A house's or a craft's in a row of one, none beside it nor a house's slot free (between a
     street and its wall, Sunreach's east side): lone more. Null: none left) */
  slot(k,n,R){const t=this.t,S=CITY_PLANS.slot,w=this.ward,H=this.hall(),ok=(x,y,m)=>lotFits(t,x,y,m,'open','row')&&lotWalks(t,x,y,m)&&!lotWet(x,y,m),
      craft=this.row.craft.includes(k),mates=craft?(t.lots||[]).filter(l=>this.row.craft.includes(l.k)):[],
      kept=k!=='market'&&!(t.lots||[]).some(l=>l.k==='market'),mid=(x,y,m)=>[x+m/2,y+m/2],side=(x,y)=>this.takes(x,y,2)&&ok(x,y,2),
      lone=(x,y,m)=>lotJoins(x,y,m)||side(x-2,y+m-2)||side(x+m,y+m-2)?0:S.lone;let best=null,bs=1e9;
    for(const [x,y] of this.slots(n)){if(!ok(x,y,n))continue;const g=this.gap(x,y,n),[mx,my]=mid(x,y,n);if(k==='house'&&g>S.far||kept&&x<H.x+H.n&&x+n>H.x&&y<H.y+H.n&&y+n>H.y)continue;
      const s=(k==='market'?S.hall*this.hallDoor(x,y,n)+.01*(Math.abs(x-H.x)+Math.abs(y-H.y))
          :craft?S.off*this.off(x,y,n)+S.deep*g+lone(x,y,n)+(mates.length?S.near*Math.min(...mates.map(l=>{const [lx,ly]=mid(l.x,l.y,l.n);return Math.abs(lx-mx)+Math.abs(ly-my)})):0)
          :k==='granary'?S.keep*(Math.max(0,w.x0-mx,mx-w.x1-1)+Math.max(0,w.y0-my,my-w.y1-1))+S.deep*g
          :S.deep*g+S.mid*this.grows(mx,my)+(k==='house'&&this.off(x,y,n)<4?S.craft:0)-(this.free.has((y+n)*MW+x+(n>>1))?S.front:0)+lone(x,y,n))
        -LOT_GRID.join*lotJoins(x,y,n)+R()*LOT_GRID.jit;
      if(s<bs){bs=s;best=[x,y]}}
    return best}
}
// (a castle's plan's own methods where a city's has none: tilesOf, inside, holds, stands, slots, cost, bars, near, held.
// Not a subclass: a castle's constructor lays a castle's court out)
Object.setPrototypeOf(CityPlan.prototype,CastlePlan.prototype);
// (a city's land test (CITY_PLANS C): water on a side of it, as much as CASTLE_PLANS.land wet)
CastlePlan.LAND.shore=L=>L.wet.some(v=>v>=CASTLE_PLANS.land.wet);
CityPlan.D4=[[0,-1],[0,1],[1,0],[-1,0]];CityPlan.AWAY=[[1,1],[-1,1],[-1,-1],[1,-1]];
