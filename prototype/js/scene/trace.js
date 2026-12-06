'use strict';
/* ---------- a plan's shape and its ways (doc/FORTIFICATIONS_DESIGN.md §5; the owner, 2026-12-05: "can you design it to have more
   style, layout") ----------
   TRACES: the shapes a holding's ring is laid out in (scene/settlement.js SettlementLayout; which a holding has: data/scenes.js
   SETTLEMENT.trace, Trace.of). Each: make(B) -> {inside(x, y): the tiles within its wall, towers: [[x, y], ...]: where its towers
   stand besides its gates' (a third number: it stands that many tiles clear of the others, else 2)}, of its box B {x0, y0, x1, y1: the first and last tile inside, across and down (a plan's a square, a holding's on the map as its buildings lie: world/mapplan.js); c: its corners' cut}. corners: its corners are cut. back: its
   keep likes the side across from its main gate (the owner's sheet: the hall across the back). The ring itself, the stretch of
   each side a gate may stand in and the pieces are the plan's work, the same for every shape.
   STREETS: how its ways run. run(x, y, tx, ty, horiz, dot, bend): from (x, y) to (tx, ty), setting off along the row (horiz) or
   the column, dot(x, y) laying a way's tile; dirt: a trodden path, never cobbled ---------- */
const TRACES={
  // (a box, its corners cut; a place with no wall: none. A tower at each end of each cut. B.cs: each corner's own depth (nw, ne,
  // se, sw: the map's walls, world/mapplan.js), a corner left square one tower on it)
  cut:{corners:true,make(B){const {x0,y0,x1,y1,c}=B,[a,b,d,e]=B.cs||[c,c,c,c],T=(k,p,q,r)=>k?[p,q]:[r];
    return{inside:(x,y)=>x>=x0&&y>=y0&&x<=x1&&y<=y1&&(x-x0)+(y-y0)>=a&&(x1-x)+(y-y0)>=b&&(x-x0)+(y1-y)>=e&&(x1-x)+(y1-y)>=d,
    towers:!B.cs?[[x0+c,y0-1],[x1-c,y0-1],[x1+1,y0+c],[x1+1,y1-c],[x1-c,y1+1],[x0+c,y1+1],[x0-1,y1-c],[x0-1,y0+c]]
      :[...T(a,[x0+a,y0-1],[x0-1,y0+a],[x0-1,y0-1]),...T(b,[x1-b,y0-1],[x1+1,y0+b],[x1+1,y0-1]),...T(d,[x1+1,y1-d],[x1-d,y1+1],[x1+1,y1+1]),...T(e,[x0+e,y1+1],[x0-1,y1-e],[x0-1,y1+1])]}}},
  // (a yard: a tight box, a tower at each corner and at the middle of each side. B.cs: a corner cut all the same, its own depth
  // (nw, ne, se, sw: the map's walls, where a road clips it, world/mapplan.js), a tower at each end of its cut)
  yard:{back:true,make(B){const {x0,y0,x1,y1}=B,[a,b,d,e]=B.cs||[0,0,0,0],hx=(x0+x1)>>1,hy=(y0+y1)>>1,T=(k,p,q,r)=>k?[p,q]:[r];
    return{inside:(x,y)=>x>=x0&&y>=y0&&x<=x1&&y<=y1&&(x-x0)+(y-y0)>=a&&(x1-x)+(y-y0)>=b&&(x-x0)+(y1-y)>=e&&(x1-x)+(y1-y)>=d,
      towers:[...T(a,[x0+a,y0-1],[x0-1,y0+a],[x0-1,y0-1]),...T(b,[x1-b,y0-1],[x1+1,y0+b],[x1+1,y0-1]),...T(d,[x1+1,y1-d],[x1-d,y1+1],[x1+1,y1+1]),...T(e,[x0+e,y1+1],[x0-1,y1-e],[x0-1,y1+1]),...[[hx,y0-1],[x1+1,hy],[hx,y1+1],[x0-1,hy]].map(q=>[...q,TRACE.mid])]}}},
  // (round: an oval of steps (TRACE.round: how square, 2 a circle), a tower where each side's straight run ends)
  round:{back:true,make(B){const {x0,y0,x1,y1}=B,kx=(x0+x1)/2,ky=(y0+y1)/2,rx=(x1-x0+1)/2,ry=(y1-y0+1)/2,p=TRACE.round,inside=(x,y)=>x>=x0&&y>=y0&&x<=x1&&y<=y1&&Math.abs((x-kx)/rx)**p+Math.abs((y-ky)/ry)**p<=1;
    let a=x0,d=y0;while(a<kx&&!inside(a,y0))a++;while(d<ky&&!inside(x0,d))d++;const b=x0+x1-a,e=y0+y1-d;return{inside,towers:[[a,y0-1],[b,y0-1],[x1+1,d],[x1+1,e],[b,y1+1],[a,y1+1],[x0-1,e],[x0-1,d]]}}}
};
const STREETS={
  // (straight in, then across)
  cross:{run(x,y,tx,ty,horiz,dot){const go=h=>{if(h)while(x!==tx){dot(x,y);x+=Math.sign(tx-x)}else while(y!==ty){dot(x,y);y+=Math.sign(ty-y)}};go(horiz);go(!horiz);dot(x,y)}},
  // (a bent path: part of the way in (bend, a share), across, then the rest)
  path:{dirt:true,run(x,y,tx,ty,horiz,dot,bend){const mx=Math.round(x+(tx-x)*bend),my=Math.round(y+(ty-y)*bend),leg=(ax,ay)=>{while(x!==ax){dot(x,y);x+=Math.sign(ax-x)}while(y!==ay){dot(x,y);y+=Math.sign(ay-y)}};
    if(horiz){leg(mx,y);leg(mx,ty)}else{leg(x,my);leg(tx,my)}leg(tx,ty);dot(x,y)}}
};
/* (which shape and ways a holding has: its culture's for its kind, else its kind's, else the cut square and the cross) */
const Trace={
  of(t,cul){const X=SETTLEMENT.trace,k=(X[cul]||{})[t.kind]||X.any[t.kind]||'cut';return TRACES[k]?k:'cut'},
  streets(k){const s=SETTLEMENT.streets[k]||'cross';return STREETS[s]?s:'cross'},
  // (its core's tiles a side: its kind's; a walled place of a tight shape less, kept even)
  core(t,k){const n=SETTLEMENT.size[t.kind]||SETTLEMENT.size.village,f=wallOf(t)>0&&TRACE.size[k];return f?Math.round(n*f/2)*2:n}
};
