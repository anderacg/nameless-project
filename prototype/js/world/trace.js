'use strict';
/* ---------- a plan's shape (doc/FORTIFICATIONS_DESIGN.md §5; the owner, 2026-12-05: "can you design it to have more
   style, layout") ----------
   TRACES: the shapes a holding's ring is laid out in (world/mapplan.js MapPlan; which a holding has: data/settlement.js
   SETTLEMENT.trace, Trace.of). Each: make(B) -> {inside(x, y): the tiles within its wall, towers: [[x, y], ...]: where its towers
   stand besides its gates' (a third number: it stands that many tiles clear of the others, else 2)}, of its box B {x0, y0, x1, y1: the first and last tile inside, across and down (a plan's a square, a holding's on the map as its buildings lie: world/mapplan.js); c: its corners' cut}. corners: its corners are cut. back: its
   keep likes the side across from its main gate (the owner's sheet: the hall across the back). The ring itself, the stretch of
   each side a gate may stand in and the pieces are the plan's work, the same for every shape ---------- */
/* (is a half tile within a box B's corners: each of its own depth (cs: nw, ne, se, sw), cut straight across, or curved (B.arc, each
   corner's: world/mapplan.js MapPlan#curve): a quarter of a circle as wide as it is deep, its middle that far in from both sides) */
const inCorners=(B,x,y,[a,b,d,e])=>{const {x0,y0,x1,y1}=B,A=B.arc||[],on=(k,c,u,v)=>A[k]?u>=c||v>=c||(c-u-.5)**2+(c-v-.5)**2<=c*c:u+v>=c;
  return x>=x0&&y>=y0&&x<=x1&&y<=y1&&on(0,a,x-x0,y-y0)&&on(1,b,x1-x,y-y0)&&on(3,e,x-x0,y1-y)&&on(2,d,x1-x,y1-y)};
const TRACES={
  // (a box, its corners cut; a place with no wall: none. A tower at each end of each cut. B.cs: each corner's own depth (nw, ne,
  // se, sw: the map's walls, world/mapplan.js), a corner left square one tower on it)
  cut:{corners:true,make(B){const {x0,y0,x1,y1,c}=B,[a,b,d,e]=B.cs||[c,c,c,c],T=(k,p,q,r)=>k?[p,q]:[r];
    return{inside:(x,y)=>inCorners(B,x,y,[a,b,d,e]),
    towers:!B.cs?[[x0+c,y0-1],[x1-c,y0-1],[x1+1,y0+c],[x1+1,y1-c],[x1-c,y1+1],[x0+c,y1+1],[x0-1,y1-c],[x0-1,y0+c]]
      :[...T(a,[x0+a,y0-1],[x0-1,y0+a],[x0-1,y0-1]),...T(b,[x1-b,y0-1],[x1+1,y0+b],[x1+1,y0-1]),...T(d,[x1+1,y1-d],[x1-d,y1+1],[x1+1,y1+1]),...T(e,[x0+e,y1+1],[x0-1,y1-e],[x0-1,y1+1])]}}},
  // (a yard: a tight box, a tower at each corner and at the middle of each side. B.cs: a corner cut all the same, its own depth
  // (nw, ne, se, sw: the map's walls, where a road clips it, world/mapplan.js), a tower at each end of its cut)
  yard:{back:true,make(B){const {x0,y0,x1,y1}=B,[a,b,d,e]=B.cs||[0,0,0,0],hx=(x0+x1)>>1,hy=(y0+y1)>>1,T=(k,p,q,r)=>k?[p,q]:[r];
    return{inside:(x,y)=>inCorners(B,x,y,[a,b,d,e]),
      towers:[...T(a,[x0+a,y0-1],[x0-1,y0+a],[x0-1,y0-1]),...T(b,[x1-b,y0-1],[x1+1,y0+b],[x1+1,y0-1]),...T(d,[x1+1,y1-d],[x1-d,y1+1],[x1+1,y1+1]),...T(e,[x0+e,y1+1],[x0-1,y1-e],[x0-1,y1+1]),...[[hx,y0-1],[x1+1,hy],[hx,y1+1],[x0-1,hy]].map(q=>[...q,TRACE.mid])]}}},
  // (round: an oval of steps (TRACE.round: how square, 2 a circle), a tower where each side's straight run ends)
  round:{back:true,make(B){const {x0,y0,x1,y1}=B,kx=(x0+x1)/2,ky=(y0+y1)/2,rx=(x1-x0+1)/2,ry=(y1-y0+1)/2,p=TRACE.round,inside=(x,y)=>x>=x0&&y>=y0&&x<=x1&&y<=y1&&Math.abs((x-kx)/rx)**p+Math.abs((y-ky)/ry)**p<=1;
    let a=x0,d=y0;while(a<kx&&!inside(a,y0))a++;while(d<ky&&!inside(x0,d))d++;const b=x0+x1-a,e=y0+y1-d;return{inside,towers:[[a,y0-1],[b,y0-1],[x1+1,d],[x1+1,e],[b,y1+1],[a,y1+1],[x0-1,e],[x0-1,d]]}}}
};
/* (which shape a holding has: its culture's for its kind, else its kind's, else the cut square) */
const Trace={
  of(t,cul){const X=SETTLEMENT.trace,k=(X[cul]||{})[t.kind]||X.any[t.kind]||'cut';return TRACES[k]?k:'cut'},
  // (its core's tiles a side: its kind's; a walled place of a tight shape less, kept even)
  core(t,k){const n=SETTLEMENT.size[t.kind]||SETTLEMENT.size.village,f=wallOf(t)>0&&TRACE.size[k];return f?Math.round(n*f/2)*2:n}
};
