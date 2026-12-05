'use strict';
/* ---------- a plan's shape and its ways (doc/FORTIFICATIONS_DESIGN.md §5; the owner, 2026-12-05: "can you design it to have more
   style, layout") ----------
   TRACES: the shapes a holding's ring is laid out in (scene/settlement.js SettlementLayout; which a holding has: data/scenes.js
   SETTLEMENT.trace, Trace.of). Each: make(B) -> {inside(x, y): the tiles within its wall, towers: [[x, y], ...]: where its towers
   stand besides its gates' (a third number: it stands that many tiles clear of the others, else 2)}, of its box B {lo, hi: the first and last tile inside, both ways; c: its corners' cut}. corners: its corners are cut. back: its
   keep likes the side across from its main gate (the owner's sheet: the hall across the back). The ring itself, the stretch of
   each side a gate may stand in and the pieces are the plan's work, the same for every shape.
   STREETS: how its ways run. run(x, y, tx, ty, horiz, dot, bend): from (x, y) to (tx, ty), setting off along the row (horiz) or
   the column, dot(x, y) laying a way's tile; dirt: a trodden path, never cobbled ---------- */
const TRACES={
  // (a square, its corners cut; a place with no wall: none. A tower at each end of each cut)
  cut:{corners:true,make(B){const lo=B.lo,m=B.hi,c=B.c;return{inside:(x,y)=>x>=lo&&y>=lo&&x<=m&&y<=m&&(x-lo)+(y-lo)>=c&&(m-x)+(y-lo)>=c&&(x-lo)+(m-y)>=c&&(m-x)+(m-y)>=c,
    towers:[[lo+c,lo-1],[m-c,lo-1],[m+1,lo+c],[m+1,m-c],[m-c,m+1],[lo+c,m+1],[lo-1,m-c],[lo-1,lo+c]]}}},
  // (a yard: a tight square, a tower at each corner and at the middle of each side)
  yard:{back:true,make(B){const lo=B.lo,m=B.hi,h=(lo+m)>>1;return{inside:(x,y)=>x>=lo&&y>=lo&&x<=m&&y<=m,towers:[[lo-1,lo-1],[m+1,lo-1],[m+1,m+1],[lo-1,m+1],...[[h,lo-1],[m+1,h],[h,m+1],[lo-1,h]].map(q=>[...q,TRACE.mid])]}}},
  // (round: an oval of steps (TRACE.round: how square, 2 a circle), a tower where each side's straight run ends)
  round:{back:true,make(B){const lo=B.lo,m=B.hi,k=(lo+m)/2,r=(m-lo+1)/2,p=TRACE.round,inside=(x,y)=>x>=lo&&y>=lo&&x<=m&&y<=m&&Math.abs((x-k)/r)**p+Math.abs((y-k)/r)**p<=1;
    let a=lo;while(a<k&&!inside(a,lo))a++;const b=lo+m-a;return{inside,towers:[[a,lo-1],[b,lo-1],[m+1,a],[m+1,b],[b,m+1],[a,m+1],[lo-1,b],[lo-1,a]]}}}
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
