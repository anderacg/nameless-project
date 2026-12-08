'use strict';
/* ---------- a holding's streets (the owner, 2026-12-07: "fix the building slot to attach to the grid and all components or
   objects should be in grid and make sure it looks compact in grid") ----------
   The generator's roads wander to each holding's own tile, aslant and in bends, and its buildings stood in what was left
   between them. Within TOWN_STREETS.reach tiles of its gate (by its kind) each road that ends there is laid again as a street:
   along the grid, north-south or east-west, with as few turns as the land gives (turn: what one costs, tiles), along a street
   already laid where one runs its way (old: what a tile of one costs), east and west along the lanes between its rows of
   slots (lane: what a tile off one costs more; lots.js LOT_GRID.rows). It crosses water only where the road did (its bridge,
   its ford), keeps off every centre and ore vein, and is left as it was where no such way is found or it would be over
   most[0] times as long and most[1] tiles.
   Laid once a map, before its lots (lots.js roadsToGates): the road's path, its line (the painted road: cut where it ran, the
   street joined to it; RingRoads.cut, bends, join) and the tiles. The roads led round a ring later read them as the generator's
   own (ringroads.js gen). Not laid for a saved game whose lots stood before the slot grid (roadsToGates): it keeps its roads
   under them. LOT_GRID.on false: none ---------- */
const TOWN_STREETS={on:true,reach:{hamlet:4,village:6,fort:6,town:8,castle:8,city:11},turn:3,old:.6,lane:.5,most:[1.6,4]};
const TownStreets={
  lay(m=WM){if(!TOWN_STREETS.on||!LOT_GRID.on)return 0;const K=m.kind,Fe=m.feat,boxes=TOWNS.map(centreBox),inBox=(x,y)=>boxes.some(b=>x>=b.x&&x<b.x+b.n&&y>=b.y&&y<b.y+b.n),
      st=new Uint8Array(MW*MH),left=new Set(),laid=[],drop=new Set(),R=m.roads.filter(rd=>!rd.est).sort((a,b)=>(a.kind==='road'?0:1)-(b.kind==='road'?0:1));let n=0;
    for(const t of TOWNS){const r=TOWN_STREETS.reach[t.kind],g=(t.ty+1)*MW+t.tx,own=t.ty*MW+t.tx;if(!r||!passable(K[g]))continue;
      /* (a planned fort's or castle's, world/castleplan.js: laid round its curtain to its gate and in by its ways only, CastlePlan#bars;
         within CASTLE_PLANS.street reach of its curtain, then twice that, then along its ditch's own tiles (tight), and as long as
         that lets it be: a road from its back goes round. Then (pass 1) each nameless track that ends within its curtain, a
         bridge's spur that met its old road there: led round as far as the first street it meets; one wholly within is no more.
         The old road's line is cut a tile wide (wide): a line aslant runs beside its tiles as much as on them.
         A planned city's, world/cityplan.js: each road by the gate nearest round its ditch first (CityPlan#via), then by any) */
      const CP=CastlePlan.of(t),oth=CastlePlan.others(t),b=CP&&CP.box,M=CP?CASTLE_PLANS.street.most:TOWN_STREETS.most,
        nearOf=pr=>CP?v=>{const x=v%MW,y=(v-x)/MW;return x>=b.x0-pr&&x<=b.x1+pr&&y>=b.y0-pr&&y<=b.y1+pr}:v=>Math.abs(v%MW-t.tx)<=r&&Math.abs(Math.floor(v/MW)-t.ty-1)<=r,far=v=>Math.abs(v%MW-t.tx)+Math.abs(Math.floor(v/MW)-t.ty);
      for(const pass of CP?[0,1]:[0])for(const rd of R){const P=rd.path,N=P.length,mine=rd.a===t.name||rd.b===t.name;
        if(pass?mine||drop.has(rd)||!CP.near(P[0])&&!CP.near(P[N-1]):!mine)continue;
        if(pass&&P.every(v=>CP.near(v))){drop.add(rd);for(const v of P)left.add(v);n++;continue}
        if(N<4)continue;
        // (the road as it comes to this holding: its town's end last; where it comes within reach for the last time)
        const fwd=pass?CP.near(P[N-1]):far(P[N-1])<=far(P[0]),Q=fwd?P:P.slice().reverse(),SR=CASTLE_PLANS.street.reach;let k=0,old=null,way=null;
        // (a plan's: from where it first comes so near, else it may pass its gate, go round and come back (Tidewatch's from Brinewatch))
        for(const [pr,tight] of CP?[[SR,0],[2*SR,0],[2*SR,1]]:[[0,0]]){const near=nearOf(pr);let kl=N-1,kf=0;while(kl>0&&near(Q[kl-1]))kl--;while(kf<N-1&&!near(Q[kf]))kf++;
          for(k of CP&&kf!==kl?[kf,kl]:[kl]){if(k<1||k>N-3)continue;
            old=Q.slice(k);for(const V of CP&&CP.via?[CP.via(rd),CP]:[CP]){way=this.route(m,Q[k],k?Q[k]-Q[k-1]:0,g,new Set(old),near,inBox,st,V,tight,oth);
              if(way&&pass){const j=way.findIndex(v=>st[v]);if(j>=0)way.length=j+1}
              if(way&&way.length>M[0]*old.length+M[1])way=null;if(way)break}
            if(way)break}
          if(way)break}
        if(!way)continue;
        const path=[...Q.slice(0,k),...way,...(!pass&&Q[N-1]===own&&way[way.length-1]!==own?[own]:[])],gone=new Set(old.slice(1)),wide=CP?this.wide(old,new Set(Q.slice(0,k+1))):gone,line=rd.line.flatMap(l=>RingRoads.cut(l,wide));
        rd.line=way.length>1?RingRoads.join(line,RingRoads.bends(way)):line;rd.path=fwd?path:path.reverse();
        for(const v of old)left.add(v);for(const v of way)st[v]=1;laid.push([rd,way]);n++}}
    for(const rd of drop)m.roads.splice(m.roads.indexOf(rd),1);
    // (the tiles: what no road runs on now is open ground again, but a crossing's own; a street's are road, a ford's left a ford)
    const used=new Set();for(const rd of m.roads)for(const v of rd.path)used.add(v);for(const c of m.crossings||[])for(const v of [c.i,c.j,...c.tiles])used.add(v);
    for(const v of left)if(!used.has(v)&&K[v]===T_ROAD){K[v]=T_OPEN;Fe[v]&=~192}
    for(const [rd,way] of laid){const great=rd.kind==='road';for(const v of way){if(K[v]===T_FORD||!passable(K[v]))continue;const f=Fe[v];if(K[v]!==T_ROAD){K[v]=T_ROAD;Fe[v]=great?f&~128|64:f|128}else if(great&&!(f&64))Fe[v]=f&~128|64}}
    if(n){ROAD_PAINT=null;if(typeof MapPlan!=='undefined')MapPlan.rd=null;/* (the plans' own note of the roads: mapplan.js roads) */if(typeof RoadBand!=='undefined')RoadBand.touch();if(typeof WorldArt!=='undefined'&&WorldArt.plan)WorldArt.plan=null}
    return n},
  // (an old stretch's tiles (but its first) and the tiles beside them, but the road's kept ones: what its line is cut by)
  wide(old,kept){const s=new Set();for(const v of old.slice(1)){const x=v%MW;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const w=v+dy*MW+dx;if(x+dx>=0&&x+dx<MW&&w>=0&&w<MW*MH&&!kept.has(w))s.add(w)}}return s},
  // (a street from tile a to the gate g: the 4 ways, each step a tile, a turn TOWN_STREETS.turn more, a street's own tile TOWN_STREETS.old;
  // d0: the step it comes by. Over land a road may lie on, or the old road's own tiles (its crossings); out of its own plan's
  // barred tiles (P, tight) and every other holding's (oth). The tiles, a first; null: none)
  route(m,a,d0,g,old,near,inBox,st,P,tight,oth=[]){const K=m.kind,WL=P?CastlePlan.walls(P.t).filter(w=>w.est):[],out=v=>{const x=v%MW,y=(v-x)/MW;return WL.some(w=>x>=w.x0-1&&x<=w.x1+1&&y>=w.y0-1&&y<=w.y1+1)},D=[1,MW,-1,-MW],gy1=Math.floor(g/MW),off=w=>(((Math.floor(w/MW)-gy1)%LOT_GRID.rows)+LOT_GRID.rows)%LOT_GRID.rows?TOWN_STREETS.lane:0,ok=v=>v===g||!(P&&P.bars(v,tight))&&(old.has(v)||!oth.some(p=>p.bars(v,1))&&!out(v)&&near(v)&&passable(K[v])&&K[v]!==T_FORD&&DEP_AT[v]<0&&!inBox(v%MW,Math.floor(v/MW))),
      C=new Map(),from=new Map(),H=new WayHeap(),gx=g%MW,gy=Math.floor(g/MW),h=v=>Math.abs(v%MW-gx)+Math.abs(Math.floor(v/MW)-gy);
    for(let d=0;d<4;d++){const c=D[d]===d0||!D.includes(d0)?0:TOWN_STREETS.turn;C.set(a*4+d,c);H.push(c+h(a),a*4+d)}
    while(H.n){const f=H.top,s=H.pop(),v=s>>2,d=s&3,c=C.get(s);if(f>c+h(v)+1e-9)continue;
      if(v===g){const o=[];for(let q=s;q!==undefined;q=from.get(q))if(!o.length||o[o.length-1]!==q>>2)o.push(q>>2);return o.reverse()}
      for(let e=0;e<4;e++){if((e+2)%4===d)continue;const w=v+D[e],x=v%MW;if(e===0&&x===MW-1||e===2&&x===0||w<0||w>=MW*MH||!ok(w))continue;
        const q=w*4+e,nc=c+(st[w]?TOWN_STREETS.old:1+(e&1?0:off(w)))+(e===d?0:TOWN_STREETS.turn);if(nc<(C.has(q)?C.get(q):Infinity)){C.set(q,nc);from.set(q,s);H.push(nc+h(w),q)}}}
    return null}
};
