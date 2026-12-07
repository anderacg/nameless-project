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
   Saved with its centre's lot (rec, the lot's p: holding.js saveRec), so a loaded game has the plan it was laid out by; a
   saved game from before the plans has none and keeps its fitted ring. ---------- */
class CastlePlan{
  // (a holding's: its centre's own as it was laid out; none laid out yet: fitted to its land; null: none, the fitted ring)
  static of(t){const K=CASTLE_PLANS.on&&CASTLE_PLANS[t.kind];if(!K)return null;const c=(t.lots||[]).find(l=>l.k==='centre');
    if(!c)return CastlePlan.fit(t);if(!c.p||!K[c.p[0]])return null;
    return CastlePlan.made.get(c.p)||new CastlePlan(t,c.p)}
  // (the other holdings' plans: what a holding's own streets, led roads and works' tracks keep out of)
  static others(t){return TOWNS.filter(o=>o!==t).map(o=>CastlePlan.of(o)).filter(Boolean)}
  // (the walls it keeps clear of, each a box of its line's tiles: every other walled holding's. One planned before it (TOWNS'
  // order): its plan's curtain; one with no plan: what its houses may fill, its ring's reach and a wall's room round its
  // centre (est: no lot stands yet when a plan is fitted). One planned after it keeps clear of it in its turn)
  static walls(t){const F=CASTLE_PLANS.fit,ti=TOWNS.indexOf(t),o=[];
    TOWNS.forEach((z,i)=>{if(z===t||wallOf(z)<=0)return;const K=CASTLE_PLANS.on&&CASTLE_PLANS[z.kind];if(K&&i>ti)return;const P=K?CastlePlan.fit(z):null,r=z.T.ring+F.ring[1];
      o.push(P?{x0:P.box.x0-1,y0:P.box.y0-1,x1:P.box.x1+1,y1:P.box.y1+1}:{x0:z.tx-r,y0:z.ty-r,x1:z.tx+r,y1:z.ty+r,est:true})});return o}
  // (fitted to its land, once a world: the roads as the generator laid them, so it is the same whenever it is asked)
  static fit(t){const k=CastlePlan.kept.get(t);if(k&&k.of===WM)return k.plan;const plan=CastlePlan.make(t);CastlePlan.kept.set(t,{of:WM,plan});return plan}
  // (the least box its keep may stand in, its sides on the slot grid: a tile of yard west and east of it, a slot's row north of it)
  static least(t){const k=centreBox(t),r=LOT_GRID.rows;return{x0:k.x-1,x1:k.x+k.n+(k.n&1),y0:t.ty+1-r*Math.ceil((k.n+1)/r),y1:t.ty+2}}
  // (a gate's tiles from a corner at least: CASTLE_PLANS.gate corner; a cut one's (c half tiles): past its cut's end and a tower)
  static clear(c){return c?((c+1)>>1)+1:CASTLE_PLANS.gate.corner}
  // (its wall is round, laid as eight sides: world/mapplan.js)
  static round(t){const X=TOWN_WALL;return X.diag&&X.oct>0&&Trace.of(t,holdingCulture(t))==='round'}
  // (dry land a way may run on: no water, ford, rock, ore or bridge)
  static dry(i){const k=tiles[i];return i>=0&&i<MW*MH&&passable(k)&&k!==T_FORD&&DEP_AT[i]<0&&!MapPlan.bridges()[i]}
  // (the side its greater roads come from, a unit's [x, y]: its great roads', else its tracks'; null: none, or from all round)
  static roadSide(t){const F=CASTLE_PLANS.fit,far=v=>Math.abs(v%MW-t.tx)+Math.abs(Math.floor(v/MW)-t.ty),R=(WM.roads||[]).filter(r=>!r.est&&(r.a===t.name||r.b===t.name)),G=R.filter(r=>r.kind==='road');let x=0,y=0;
    for(const rd of G.length?G:R){const P=MapPlan.pathOf(rd),N=P.length;if(N<2)continue;const v=far(P[N-1])<=far(P[0])?P[Math.max(0,N-1-F.look)]:P[Math.min(N-1,F.look)],dx=v%MW-t.tx,dy=Math.floor(v/MW)-t.ty,d=Math.hypot(dx,dy)||1;x+=dx/d;y+=dy/d}
    const d=Math.hypot(x,y);return d>.2?[x/d,y/d]:null}
  /* (a plan's record: [its row, x0, y0, x1, y1: the tiles within its curtain, its front (0 north, 1 east, 2 south, 3 west),
     its gate's tile x, y (on its line; -1: not set yet), its corners' cuts (nw, ne, se, sw: half tiles, as a wall's are), its
     ward's side (0 west, 1 east; -1 none), its postern's tile (-1 none), its wide band's side (as its front; -1 none)].
     f: its front; nx, ny: the slot grid's steps it is wider and deeper than the least; m: mirrored; sh: its keep a step off
     its place; pick: the seed's hand. Null: no such box) */
  static rec(t,row,key,f,nx,ny,m,sh,pick){const L=CastlePlan.least(t),ns=!(f&1),k=centreBox(t);let a,c,d,e,wd=-1,svc;
    if(row.keep==='corner'){if(sh<0)return null;
      // (its ward at a back corner, its keep a tile or three off the curtain there)
      const w=(pick.wa+sh)%2,west=ns?!m:f===1;if(west){a=w;c=nx-a}else{c=w;a=nx-c}
      if(ns?f===2:!m){d=0;e=ny}else{e=0;d=ny}wd=west?0:1;svc=ns?(west?1:3):2}
    // (its hall at the middle of its back, the odd step by its mirror; its wide band on the side with more room)
    else if(ns){a=((nx+m)>>1)+sh;c=nx-a;if(f===2){d=0;e=ny}else{e=0;d=ny}svc=m?3:1}
    else{d=((ny+m)>>1)+sh;e=ny-d;if(f===1){a=0;c=nx}else{c=0;a=nx}svc=2}
    if(a<0||c<0||d<0||e<0)return null;
    const x0=L.x0-LOT_GRID.cell*a,x1=L.x1+LOT_GRID.cell*c,y0=L.y0-LOT_GRID.rows*d,y1=L.y1+LOT_GRID.rows*e,round=CastlePlan.round(t),n=Math.min(x1-x0+1,y1-y0+1),
      // (a corner's cut: the seed's, an odd count of half tiles as a wall's are; a round wall's its shape's. None into its keep's
      // own yard; its wide band's front corner square, where its widest building stands)
      room=[2*(k.x-1-x0+k.y-1-y0),2*(x1-k.x-k.n+k.y-1-y0),2*(x1-k.x-k.n+y1-k.y-k.n),2*(k.x-1-x0+y1-k.y-k.n)],wide=f===0||svc===0?(f===1||svc===1?1:0):f===1||svc===1?2:3,
      cut=room.map((r,i)=>{let q=round?Math.max(3,Math.round(n*2*TOWN_WALL.oct)|1):pick.cut[i]&&i!==wide?2*pick.cut[i]+1:0;while(q>r)q-=2;return q<3?0:q});
    return [key,x0,y0,x1,y1,f,-1,-1,...cut,wd,-1,svc]}
  // (the plan that suits its land best: every front, size, mirror and step, the seed's own costing the least; null: none)
  static make(t){const key='A',row=CASTLE_PLANS.on&&LOT_GRID.on&&(CASTLE_PLANS[t.kind]||{})[key];if(!row)return null;if(typeof landFresh==='function')landFresh();
    const F=CASTLE_PLANS.fit,R=seeded(t.seed*733+29),L=CastlePlan.least(t),lw=L.x1-L.x0+1,lh=L.y1-L.y0+1,
      pick={m:R()<.5?0:1,wa:R()<.5?0:1,fx:R(),fy:R(),gf:R(),pf:R(),turn:[R(),R(),R(),R()],cut:[0,1,2,3].map(()=>row.cuts[Math.floor(R()*row.cuts.length)])},
      opts=([lo,hi],base,unit)=>{const o=[];for(let q=0;base+unit*q<=hi;q++)if(base+unit*q>=lo)o.push(q);return o.length?o:[Math.max(0,Math.ceil((lo-base)/unit))]},
      of=(O,r)=>O[Math.min(O.length-1,Math.floor(r*O.length))],dir=CastlePlan.roadSide(t),W=CastlePlan.walls(t),rd=CastlePlan.round(t)?F.round[t.kind]:[0,0],more=(q,d)=>[q[0]+d,q[1]+d];let best=null,bc=Infinity;
    for(let f=0;f<4;f++){const ns=!(f&1),NX=opts(more(ns?row.front:row.deep,rd[0]),lw,LOT_GRID.cell),NY=opts(more(ns?row.deep:row.front,rd[1]),lh,LOT_GRID.rows),px=of(NX,pick.fx),py=of(NY,pick.fy),[ox,oy]=CastlePlan.OUT[f],
        side=dir?F.side*(1-ox*dir[0]-oy*dir[1])/2:0;
      for(const nx of NX)for(const ny of NY)for(let m=0;m<2;m++)for(const sh of [0,1,-1]){const rec=CastlePlan.rec(t,row,key,f,nx,ny,m,sh,pick);if(!rec)continue;
        const P=new CastlePlan(t,rec);if(P.bad||!P.gate(pick.gf)||P.bad)continue;
        const c=P.cost(W)+side+F.size*((nx!==px)+(ny!==py))+F.mirror*(m!==pick.m)+F.shift*Math.abs(sh)+F.turn*pick.turn[f];if(c<bc){bc=c;best=P}}}
    if(best)best.postern(pick.pf);return best}

  constructor(t,rec){const [key,x0,y0,x1,y1,f,gx,gy,c0,c1,c2,c3,wd,post,svc]=rec,row=CASTLE_PLANS[t.kind][key],L=CastlePlan.least(t);
    Object.assign(this,{t,rec,key,row,f,front:'NESW'[f],box:{x0,y0,x1,y1},keep:centreBox(t),cuts:[c0,c1,c2,c3],post,svc,out:{x0:x0-2,y0:y0-2,x1:x1+2,y1:y1+2},
      ward:row.ward&&wd>=0?{x0:wd?x1-row.ward+1:x0,y0:L.y0,x1:wd?x1:x0+row.ward-1,y1:L.y1}:null});
    CastlePlan.made.set(rec,this);
    // (its court: what its bands leave; no room left for its widest building: one side's band that deep)
    this.court=this.yard(0);this.free=this.tilesOf(this.court);
    if(svc>=0&&!this.slots(row.big).length){this.court=this.yard(row.big-LOT_GRID.cell);this.free=this.tilesOf(this.court)}
    this.bad=this.court.w<3||this.court.h<2;if(gx>=0&&!this.bad)this.lay(gx,gy)}
  tilesOf(c){const s=new Set();for(let y=c.y;y<c.y+c.h;y++)for(let x=c.x;x<c.x+c.w;x++)s.add(y*MW+x);return s}
  // (its court's box {x, y, w, h}; more: its wide band's tiles more)
  yard(more){const {x0,y0,x1,y1}=this.box,B=CASTLE_PLANS.band,k=this.keep,w=this.ward,s=this.svc,f=this.f,box=(X0,Y0,X1,Y1)=>({x:X0,y:Y0,w:X1-X0+1,h:Y1-Y0+1}),
      X0=x0+B.w+(s===3?more:0),X1=x1-B.e-(s===1?more:0),Y0=y0+B.n,Y1=y1-B.s-(s===2?more:0);
    // (a fort's: before its hall)
    if(!w)return f===2?box(X0,Math.max(Y0,k.y+k.n),X1,Y1):f===0?box(X0,Y0,X1,Math.min(Y1,k.y-1)):f===1?box(Math.max(X0,k.x+k.n),Y0,X1,Y1):box(X0,Y0,Math.min(X1,k.x-1),Y1);
    // (a castle's: past its keep's ward, down its depth or beside it, the greater)
    const top=w.y0===y0,left=w.x0===x0,A=box(X0,top?Math.max(Y0,w.y1+2):Y0,X1,top?Y1:Math.min(Y1,w.y0-2)),D=box(left?Math.max(X0,w.x1+2):X0,Y0,left?X1:Math.min(X1,w.x0-2),Y1),ar=q=>Math.max(0,q.w)*Math.max(0,q.h);
    return ar(D)>ar(A)?D:A}
  // (a tile wholly within its corners' cuts)
  inside(x,y){const {x0,y0,x1,y1}=this.box,c=this.cuts;return 2*(x-x0+y-y0)>=c[0]&&2*(x1-x+y-y0)>=c[1]&&2*(x1-x+y1-y)>=c[2]&&2*(x-x0+y1-y)>=c[3]}
  // (a tile within its curtain; one a small thing may stand on: within, or clear of its walls outside)
  holds(x,y){const b=this.box;return x>=b.x0&&x<=b.x1&&y>=b.y0&&y<=b.y1&&this.inside(x,y)}
  stands(x,y){const o=this.out;return this.holds(x,y)||x<o.x0||x>o.x1||y<o.y0||y>o.y1}
  // (a building n tiles a side may stand at (x, y): a yard's width off its walls and their cuts, off its court and its ways, a
  // tile clear of its keep and of its keep's ward)
  takes(x,y,n){const {x0,y0,x1,y1}=this.box,P=TOWN_WALL.pad,k=this.keep,w=this.ward,hit=(q,m)=>x<=q.x1+m&&x+n-1>=q.x0-m&&y<=q.y1+m&&y+n-1>=q.y0-m;
    if(x<x0+P[3]||x+n-1>x1-P[1]||y<y0+P[0]||y+n-1>y1-P[2])return false;
    if(hit({x0:k.x,y0:k.y,x1:k.x+k.n-1,y1:k.y+k.n-1},1)||w&&hit(w,1))return false;
    if(!this.inside(x-1,y-1)||!this.inside(x+n,y-1)||!this.inside(x-1,y+n)||!this.inside(x+n,y+n))return false;
    for(let j=0;j<n;j++)for(let i=0;i<n;i++)if(this.free.has((y+j)*MW+x+i))return false;
    return true}
  // (its slots for a building n tiles a side, [x, y] each: every place on the slot grid it may stand at)
  slots(n){const t=this.t,{x0,y0,x1,y1}=this.box,o=[];for(let y=y0+1;y+n-1<=y1-1;y++)for(let x=x0+1;x+n-1<=x1-1;x++)if(gridOn(t,x,y,n)&&this.takes(x,y,n))o.push([x,y]);return o}
  // (the wall a place is by: back, side or front; off: its tiles off that wall's yard)
  by(x,y,n){const {x0,y0,x1,y1}=this.box,P=TOWN_WALL.pad,d=[y-y0-P[0],x1-P[1]-(x+n-1),y1-P[2]-(y+n-1),x-x0-P[3]],s=d.indexOf(Math.min(...d));return{wall:s===this.f?'front':s===(this.f+2)%4?'back':'side',off:d[s]}}
  // (the best free slot for a building of the holding's, k its estate or 'house': on ground it may stand on and be walked to,
  // against the wall it likes (its row's walls), beside another; null: none left)
  slot(k,n,R){const t=this.t,S=CASTLE_PLANS.slot,L=this.row.walls[k]||this.row.walls.house,B=this.row.big,ok=(x,y,m)=>lotFits(t,x,y,m,'open','row')&&lotWalks(t,x,y,m)&&!lotWet(x,y,m),
      // (its widest building's slot, the nearest a wall still free: a smaller building keeps off it while another slot is free)
      W=n<B?this.slots(B).filter(q=>ok(q[0],q[1],B)).sort((a,b)=>this.by(a[0],a[1],B).off-this.by(b[0],b[1],B).off)[0]:null;let best=null,bs=1e9;
    for(const [x,y] of this.slots(n)){if(!ok(x,y,n))continue;
      const b=this.by(x,y,n),i=L.indexOf(b.wall),s=S.off*b.off+S.wall*(i<0?L.length:i)+(W&&x<W[0]+B&&x+n>W[0]&&y<W[1]+B&&y+n>W[1]?S.wide:0)-LOT_GRID.join*lotJoins(x,y,n)+R()*LOT_GRID.jit;if(s<bs){bs=s;best=[x,y]}}
    return best}
  /* (its gate, the seed's place (frac) among: its front's line before its court, off its corners and their cuts, off its keep's
     door's own line (a bent way in, §2 rule 5), an east or west one on a lane's row of the slot grid where one is (it takes no
     slot), dry land before it and in to its court. Set, and its ways laid; false: none) */
  gate(frac){const G=CASTLE_PLANS.gate,t=this.t,{x0,y0,x1,y1}=this.box,C=this.court,f=this.f,ns=!(f&1),[ox,oy]=CastlePlan.OUT[f],c=this.cuts,h=CastlePlan.clear,all=[],
      lo=ns?Math.max(C.x,x0+h(f?c[3]:c[0])):Math.max(C.y,y0+h(f===1?c[1]:c[0])),hi=ns?Math.min(C.x+C.w-1,x1-h(f?c[2]:c[1])):Math.min(C.y+C.h-1,y1-h(f===1?c[2]:c[3]));
    for(let a=lo;a<=hi;a++){const x=ns?a:f===1?x1+1:x0-1,y=ns?(f===2?y1+1:y0-1):a;if(ns?x===t.tx:y===t.ty+1)continue;let ok=true;
      for(let q=1;q<=G.out&&ok;q++)ok=CastlePlan.dry((y+oy*q)*MW+x+ox*q);
      for(let X=x,Y=y;ok&&!this.free.has(Y*MW+X);X-=ox,Y-=oy)ok=X>=x0-1&&X<=x1+1&&Y>=y0-1&&Y<=y1+1&&CastlePlan.dry(Y*MW+X);
      if(ok)all.push([x,y])}
    const lane=ns?[]:all.filter(q=>!((q[1]-t.ty-1)%LOT_GRID.rows)),cand=lane.length?lane:all;if(!cand.length)return false;
    const [gx,gy]=cand[Math.min(cand.length-1,Math.floor(frac*cand.length))];this.rec[6]=gx;this.rec[7]=gy;this.lay(gx,gy);return true}
  /* (its ways, from its gate at (gx, gy): straight in to its court; and from its keep's door to its court by the shortest way
     within, round its keep where it must (a north front's, its door on its far side). free: its court and its ways, the tiles
     nothing is built on (and the tiles straight before its gate, CASTLE_PLANS.gate out). at: its gate's tile; fore: the tile
     its works and any house past its slots are counted from, before its gate. bad: its door has no way to its court) */
  lay(gx,gy){const t=this.t,[ox,oy]=CastlePlan.OUT[this.f],{x0,y0,x1,y1}=this.box,k=this.keep,G=CASTLE_PLANS.gate,free=this.free=this.tilesOf(this.court),way=[];
    this.at=[gx,gy];this.fore=[gx+ox*G.fore,gy+oy*G.fore];
    for(let X=gx,Y=gy;!free.has(Y*MW+X)&&X>=x0-1&&X<=x1+1&&Y>=y0-1&&Y<=y1+1;X-=ox,Y-=oy)way.push(Y*MW+X);
    const D=(t.ty+1)*MW+t.tx,from=new Map([[D,-1]]),q=[D];let end=free.has(D)?D:-1;
    for(let h=0;h<q.length&&end<0;h++){const v=q[h],x=v%MW,y=(v-x)/MW;for(const [dx,dy] of [[0,1],[0,-1],[1,0],[-1,0]]){const X=x+dx,Y=y+dy,u=Y*MW+X;
      if(X<x0||X>x1||Y<y0||Y>y1||from.has(u)||X>=k.x&&X<k.x+k.n&&Y>=k.y&&Y<k.y+k.n||!CastlePlan.dry(u))continue;from.set(u,v);if(free.has(u)){end=u;break}q.push(u)}}
    this.bad=end<0;for(let v=end;v>=0;v=from.get(v))way.push(v);for(let q=1;q<=G.out;q++)way.push((gy+oy*q)*MW+gx+ox*q);for(const v of way)free.add(v)}
  // (its postern, the seed's place (frac) along its back wall: off its corners and its keep's ward, dry land either side; -1: none)
  postern(frac){this.rec[13]=this.post=-1;if(!this.row.postern)return;const G=CASTLE_PLANS.gate,{x0,y0,x1,y1}=this.box,w=this.ward,f=(this.f+2)%4,ns=!(f&1),[ox,oy]=CastlePlan.OUT[f],c=this.cuts,h=CastlePlan.clear,cand=[],
      lo=ns?x0+h(f?c[3]:c[0]):y0+h(f===1?c[1]:c[0]),hi=ns?x1-h(f?c[2]:c[1]):y1-h(f===1?c[2]:c[3]);
    for(let a=lo;a<=hi;a++){const x=ns?a:f===1?x1+1:x0-1,y=ns?(f===2?y1+1:y0-1):a;if(w&&(ns?a>=w.x0-1&&a<=w.x1+1:a>=w.y0-1&&a<=w.y1+1))continue;
      if(CastlePlan.dry(y*MW+x)&&CastlePlan.dry((y+oy)*MW+x+ox)&&CastlePlan.dry((y-oy)*MW+x-ox))cand.push(y*MW+x)}
    if(cand.length)this.rec[13]=this.post=cand[Math.min(cand.length-1,Math.floor(frac*cand.length))]}
  // (what its place costs, CASTLE_PLANS.fit: the water, rock and other holdings' land within it and under its curtain;
  // Infinity: off the map, on another holding, within fit.ring tiles of another's walls (W, CastlePlan.walls: Wardenhall's north
  // front stood on Ashford's south wall, their gates two tiles apart), or too wet)
  cost(W=CastlePlan.walls(this.t)){const F=CASTLE_PLANS.fit,t=this.t,{x0,y0,x1,y1}=this.box,ti=TOWNS.indexOf(t),br=MapPlan.bridges(),own=typeof LAND!=='undefined'&&LAND;let c=0,bad=0;
    if(x0<4||y0<4||x1>MW-5||y1>MH-5)return Infinity;
    for(const w of W)if(w.x0<=x1+F.ring[0]&&w.x1>=x0-F.ring[0]&&w.y0<=y1+F.ring[0]&&w.y1>=y0-F.ring[0])return Infinity;
    for(const o of TOWNS)if(o!==t){const q=centreBox(o);if(q.x<=x1+F.apart&&q.x+q.n-1>=x0-F.apart&&q.y<=y1+F.apart&&q.y+q.n>=y0-F.apart)return Infinity}
    for(let y=y0-1;y<=y1+1;y++)for(let x=x0-1;x<=x1+1;x++){const i=y*MW+x,k=tiles[i],wet=k===T_WATER||k===T_FORD,rock=!wet&&(!passable(k)||DEP_AT[i]>=0);
      if(br[i])c+=F.bridge;
      if(x<x0||y<y0||x>x1||y>y1){c+=wet?F.line[0]:rock?F.line[1]:0;continue}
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
CastlePlan.kept=new WeakMap();CastlePlan.made=new WeakMap();CastlePlan.OUT=[[0,-1],[1,0],[0,1],[-1,0]];
