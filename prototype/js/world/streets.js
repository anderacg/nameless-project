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
      st=new Uint8Array(MW*MH),left=new Set(),laid=[],R=m.roads.filter(rd=>!rd.est).sort((a,b)=>(a.kind==='road'?0:1)-(b.kind==='road'?0:1));let n=0;
    for(const t of TOWNS){const r=TOWN_STREETS.reach[t.kind],g=(t.ty+1)*MW+t.tx,own=t.ty*MW+t.tx;if(!r||!passable(K[g]))continue;
      const near=v=>Math.abs(v%MW-t.tx)<=r&&Math.abs(Math.floor(v/MW)-t.ty-1)<=r,far=v=>Math.abs(v%MW-t.tx)+Math.abs(Math.floor(v/MW)-t.ty);
      for(const rd of R){if(rd.a!==t.name&&rd.b!==t.name)continue;const P=rd.path,N=P.length;if(N<4)continue;
        // (the road as it comes to this holding: its town's end last; where it comes within reach for the last time)
        const fwd=far(P[N-1])<=far(P[0]),Q=fwd?P:P.slice().reverse();let k=N-1;while(k>0&&near(Q[k-1]))k--;if(k<1||k>N-3)continue;
        const old=Q.slice(k),way=this.route(m,Q[k],k?Q[k]-Q[k-1]:0,g,new Set(old),near,inBox,st);
        if(!way||way.length>TOWN_STREETS.most[0]*old.length+TOWN_STREETS.most[1])continue;
        const path=[...Q.slice(0,k),...way,...(Q[N-1]===own&&way[way.length-1]!==own?[own]:[])],gone=new Set(old.slice(1));
        rd.line=RingRoads.join(rd.line.flatMap(l=>RingRoads.cut(l,gone)),RingRoads.bends(way));rd.path=fwd?path:path.reverse();
        for(const v of old)left.add(v);for(const v of way)st[v]=1;laid.push([rd,way]);n++}}
    // (the tiles: what no road runs on now is open ground again, but a crossing's own; a street's are road, a ford's left a ford)
    const used=new Set();for(const rd of m.roads)for(const v of rd.path)used.add(v);for(const c of m.crossings||[])for(const v of [c.i,c.j,...c.tiles])used.add(v);
    for(const v of left)if(!used.has(v)&&K[v]===T_ROAD){K[v]=T_OPEN;Fe[v]&=~192}
    for(const [rd,way] of laid){const great=rd.kind==='road';for(const v of way){if(K[v]===T_FORD||!passable(K[v]))continue;const f=Fe[v];if(K[v]!==T_ROAD){K[v]=T_ROAD;Fe[v]=great?f&~128|64:f|128}else if(great&&!(f&64))Fe[v]=f&~128|64}}
    if(n){ROAD_PAINT=null;if(typeof MapPlan!=='undefined')MapPlan.rd=null;/* (the plans' own note of the roads: mapplan.js roads) */if(typeof RoadBand!=='undefined')RoadBand.touch();if(typeof WorldArt!=='undefined'&&WorldArt.plan)WorldArt.plan=null}
    return n},
  // (a street from tile a to the gate g: the 4 ways, each step a tile, a turn TOWN_STREETS.turn more, a street's own tile TOWN_STREETS.old;
  // d0: the step it comes by. Over land a road may lie on, or the old road's own tiles (its crossings). The tiles, a first; null: none)
  route(m,a,d0,g,old,near,inBox,st){const K=m.kind,D=[1,MW,-1,-MW],gy1=Math.floor(g/MW),off=w=>(((Math.floor(w/MW)-gy1)%LOT_GRID.rows)+LOT_GRID.rows)%LOT_GRID.rows?TOWN_STREETS.lane:0,ok=v=>v===g||old.has(v)||near(v)&&passable(K[v])&&K[v]!==T_FORD&&DEP_AT[v]<0&&!inBox(v%MW,Math.floor(v/MW)),
      C=new Map(),from=new Map(),H=new WayHeap(),gx=g%MW,gy=Math.floor(g/MW),h=v=>Math.abs(v%MW-gx)+Math.abs(Math.floor(v/MW)-gy);
    for(let d=0;d<4;d++){const c=D[d]===d0||!D.includes(d0)?0:TOWN_STREETS.turn;C.set(a*4+d,c);H.push(c+h(a),a*4+d)}
    while(H.n){const f=H.top,s=H.pop(),v=s>>2,d=s&3,c=C.get(s);if(f>c+h(v)+1e-9)continue;
      if(v===g){const o=[];for(let q=s;q!==undefined;q=from.get(q))if(!o.length||o[o.length-1]!==q>>2)o.push(q>>2);return o.reverse()}
      for(let e=0;e<4;e++){if((e+2)%4===d)continue;const w=v+D[e],x=v%MW;if(e===0&&x===MW-1||e===2&&x===0||w<0||w>=MW*MH||!ok(w))continue;
        const q=w*4+e,nc=c+(st[w]?TOWN_STREETS.old:1+(e&1?0:off(w)))+(e===d?0:TOWN_STREETS.turn);if(nc<(C.has(q)?C.get(q):Infinity)){C.set(q,nc);from.set(q,s);H.push(nc+h(w),q)}}}
    return null}
};
