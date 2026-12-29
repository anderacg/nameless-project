'use strict';
/* ---------- the ways up onto a holding's walls (doc/CASTLE_PARTS_DESIGN.md §3.4; the owner, 2026-12-27: "Make sure paths on walls are
   walkable and accessible via stairs or buildings e.g. guardhouse"): one list for all who use them, read off the ring's plan
   (world/mapplan.js MapPlan): its picture (gfx/defenceart.js DefenceArt.flight, gfx/portals3d.js), what is walked round (Footings), the
   assault (battle/ringworks.js: men climb where a stair is seen, nowhere else) and you, up on the walls in peace (world/wallwalk.js).
   A flight goes up along the court's side of the wall to a landing level with its walk, or, where no straight wall is long enough,
   straight up to it; a gate's tower has a door at its foot. Always within the walls. Kept on the plan ---------- */
/* WALL_STAIRS, the one table. every: half tiles between two flights on one length of walk (one a length at least); run: half tiles
   along for a half tile up; wide: a flight's width, plan px (16 a half tile); gate: half tiles inside a gate kept clear of them;
   lot: map tiles kept clear round a building's lot where there is room; step: a tread, plan px; rail: a rail's height over its treads
   [stone, timber] */
const WALL_STAIRS={on:true,every:16,run:1.05,wide:13,gate:5,lot:1,step:3.2,rail:[5,9]};
const WALL_DIRS=[[1,0],[0,1],[-1,0],[0,-1]];// (a half tile's sides: 0 east, 1 south, 2 west, 3 north)
/* one flight. i: the half tile of walk it comes out on, by its side q; cells: its half tiles from its foot up, the last its landing
   (land); wall: the half tiles of wall it leans on: one down, it is down; I: the ward whose wall it climbs (null the curtain), W its number
   (1 on). b: its foot's corner at the wall, u the way up, e across it (plan px); R its steps' length, A with its landing; z its height */
class WallFlight{
  constructor(p,o){Object.assign(this,o);const c=o.cells[0],d=WALL_DIRS[o.q];this.p=p;this.w=WALL_STAIRS.wide;this.R=(o.cells.length-o.land)*TILE;this.A=o.cells.length*TILE;
    const u=this.u,m=[(c[0]+.5)*TILE,(c[1]+.5)*TILE];this.e=o.land?d:[-u[1],u[0]];const k=o.land?TILE/2:this.w/2;this.b=[m[0]-u[0]*TILE/2-this.e[0]*k,m[1]-u[1]*TILE/2-this.e[1]*k]}
  // (a plan point a px up along it, o px across; the same on the map)
  at(a,o){return[this.b[0]+this.u[0]*a+this.e[0]*o,this.b[1]+this.u[1]*a+this.e[1]*o]}
  spot(a,o=this.w/2){const [ox,oy]=this.p.px(0,0),[x,y]=this.at(a,o);return{x:ox+x/2,y:oy+y/2}}
  // (how far up along it, and across it, map point (x, y) is, plan px; its height there)
  along(x,y){const [ox,oy]=this.p.px(0,0);return((x-ox)*2-this.b[0])*this.u[0]+((y-oy)*2-this.b[1])*this.u[1]}
  across(x,y){const [ox,oy]=this.p.px(0,0);return((x-ox)*2-this.b[0])*this.e[0]+((y-oy)*2-this.b[1])*this.e[1]}
  rise(a){return this.z*Math.max(0,Math.min(1,a/this.R))}
  // (its footprint on the map, px; ring: the holding whose it is: a fight at that ring lays its flights itself, walked up)
  get box(){const p=this.spot(0,0),q=this.spot(this.A,this.w);return{ring:this.p.t,x:Math.min(p.x,q.x),y:Math.min(p.y,q.y),w:Math.abs(p.x-q.x),h:Math.abs(p.y-q.y)}}
}
class WallStairs{
  // (made again when its holding has another lot)
  static of(p){const n=(p.t&&p.t.lots||[]).length,s=p._stairs;return s&&s.n===n?s:p._stairs=new WallStairs(p,n)}
  // (the flights of plan L's own picture: a ring's curtain, or a ward's wall (WallLine), all they lean on up (skip: its half tiles down); a plan off the map, the labs', none)
  static on(L,skip){if(!WALL_STAIRS.on||!L.tile)return[];const I=L.of?L:null;return WallStairs.of(L.of||L).flights.filter(f=>f.I===I&&!f.wall.some(i=>skip.has(i)))}
  static key(L){return WALL_STAIRS.on&&L.tile?WallStairs.of(L.of||L).n:0}
  // flights; doors: [{q: a gate's tower of the plan, i: its half tile, side: the way out into the court (0-3)}]
  constructor(p,n){Object.assign(this,{p,n,flights:[],doors:[]});if(!WALL_STAIRS.on)return;
    const S=p.S,wards=RingWorks.wardsOf(p),shut=[...p.gates.flatMap(g=>RingWorks.gateTiles(p,g)),...p.gaps.flatMap(w=>RingWorks.barTiles(p,w))];
    const {K,wd,oct}=RingWorks.parts(p,wards,shut);Object.assign(this,{K,wd,oct,wards});this.len=RingWorks.joined(K,S);this.clear();this.gateDoors();
    const by=new Map();for(let i=0;i<S*S;i++)if(K[i]===1&&!p.zone[i]&&!oct[i]){const n=this.len[i];if(!by.has(n))by.set(n,[]);by.get(n).push(i)}
    for(const L of by.values()){const all=L.flatMap(i=>this.tries(i)),got=[];
      for(const [land,wide] of [[1,true],[1,false],[0,true],[0,false]]){this.pick(all.filter(f=>f.land===land&&(f.roomy||!wide)),got)}}}
  // (keep: the half tiles kept clear before the gates, 1; by a lot, 2)
  clear(){const p=this.p,S=p.S,X=WALL_STAIRS,k=this.keep=new Uint8Array(S*S),put=(x0,y0,x1,y1,v)=>{for(let y=Math.max(0,y0);y<=Math.min(S-1,y1);y++)for(let x=Math.max(0,x0);x<=Math.min(S-1,x1);x++)k[y*S+x]|=v};
    for(const g of [...p.gates,...(p.lines||[]).flatMap(I=>I.gates)]){const n=g.side==='N'||g.side==='S',G=X.gate;put(g.x-(n?1:G),g.y-(n?G:1),g.x+g.w-1+(n?1:G),g.y+g.h-1+(n?G:1),1)}
    for(const w of p.gaps){const [x,y]=p.spot(w);put(x-3,y-3,x+4,y+4,1)}
    for(const l of p.t.lots||[]){const [x,y]=p.spot(l.y*MW+l.x),m=2*X.lot;put(x,y,x+2*l.n-1,y+2*l.n-1,1);put(x-m,y-m,x+2*l.n-1+m,y+2*l.n-1+m,2)}}
  // (open court a stair may stand on, half tile (x, y), inside ward I (null: within the curtain))
  free(x,y,I){const p=this.p,S=p.S,i=y*S+x;if(x<0||y<0||x>=S||y>=S||this.K[i]||p.full[i]||p.was(x,y)||this.keep[i]&1||!(I?I.inside(x,y):p.inside(x,y)))return false;
    const v=p.tile(x,y);return v>=0&&passable(tiles[v])&&!MapPlan.water(v)&&tiles[v]!==T_ROAD&&!MapPlan.built(v)}
  // (every flight that could come out on walk half tile i: along the wall to it, either way, or straight up to it)
  tries(i){const p=this.p,S=p.S,x=i%S,y=(i-x)/S,W=this.wd[i],I=W?this.wards[W-1].I:null,z=(I||p).def.wallRow({k:'wall'}).z,n=Math.max(1,Math.round(z*WALL_STAIRS.run/TILE)),out=[];if(!(z>0))return out;
    const roomy=c=>c.every(([a,b])=>!(this.keep[b*S+a]&2)),ok=(a,b)=>this.free(a,b,I),wall=(a,b)=>this.K[b*S+a]===1&&this.wd[b*S+a]===W&&!p.zone[b*S+a]&&!this.oct[b*S+a];// (a straight wall's: no corner's aslant, no tower of eight sides)
    for(let q=0;q<4;q++){const [dx,dy]=WALL_DIRS[q];if(!ok(x+dx,y+dy))continue;
      for(const s of [1,-1]){const u=[dy*s,dx*s],at=k=>[x-u[0]*k,y-u[1]*k],cells=[];let go=true;// (k half tiles back from its landing)
        for(let k=n+1;k>=0&&go;k--){const [a,b]=at(k);go=ok(a+dx,b+dy)&&(k>n||wall(a,b));if(k<=n)cells.push([a+dx,b+dy])}
        if(go)out.push(new WallFlight(p,{i,q,W,I,z,u,land:1,cells,wall:cells.map(([a,b])=>(b-dy)*S+a-dx),roomy:roomy(cells)}))}
      {const cells=[];let go=true;for(let k=n+1;k>=1&&go;k--){go=ok(x+dx*k,y+dy*k);if(k<=n)cells.push([x+dx*k,y+dy*k])}
        if(go)out.push(new WallFlight(p,{i,q,W,I,z,u:[-dx,-dy],land:0,cells,wall:[i],roomy:roomy(cells)}))}}
    return out}
  /* (more for one length out of can, got those it has: its first the nearest a gate, then ever the one furthest from those there,
     WALL_STAIRS.every half tiles apart at least: the best kind wherever it goes, the next where none of it did) */
  pick(can,got){if(!can.length)return;const p=this.p,S=p.S,c=f=>[f.i%S,(f.i/S)|0],G=p.gates.map(g=>[g.x+g.w/2,g.y+g.h/2]),D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),near=(f,P)=>Math.min(1e6,...P.map(g=>D(c(f),g)));
    if(!got.length)got.push(can.reduce((a,b)=>near(b,G)<near(a,G)?b:a));const far=can.map(f=>near(f,got.map(c)));
    for(;;){let b=0;far.forEach((d,j)=>{if(d>far[b])b=j});if(far[b]<WALL_STAIRS.every)break;const f=can[b],at=c(f);got.push(f);can.forEach((g,j)=>{far[j]=Math.min(far[j],D(c(g),at))})}
    for(const f of got)if(!this.flights.includes(f))this.flights.push(f)}
  // (a door at the foot of each tower beside a gate, on the court's side, where its ground is open, that ground kept clear of the stairs)
  gateDoors(){const p=this.p,S=p.S;for(const q of p.towers){if(!q.gate||Defences.gateEnd(p,q))continue;const n=2,x=q.x&~1,y=q.y&~1,row=p.def.row(p.def.at(q.x,q.y)),b=row&&PX.DEFENCE.body[row.look];if(!b||b.inset)continue;
      const g=p.gates.reduce((a,b)=>Math.hypot(b.x-x,b.y-y)<Math.hypot(a.x-x,a.y-y)?b:a),side={N:1,S:3,W:0,E:2}[g.side],[dx,dy]=WALL_DIRS[side];
      const out=[...Array(n).keys()].map(j=>dx?[x+(dx>0?n:-1),y+j]:[x+j,y+(dy>0?n:-1)]);
      if(!out.every(([a,b])=>{const i=b*S+a,v=p.tile(a,b);return a>=0&&b>=0&&a<S&&b<S&&!this.K[i]&&p.inside(a,b)&&v>=0&&passable(tiles[v])&&!MapPlan.water(v)&&!MapPlan.built(v)}))continue;
      for(const [a,b] of out)for(const k of [0,1])this.keep[(b+dy*k)*S+a+dx*k]|=1;const [a,c]=out[0];this.doors.push({q,side,i:(c-dy)*S+a-dx,x,y,n})}}
}
// (all on the ground walk round a flight standing: its footprint, kept on it)
WallFlight.near=(x0,y0,x1,y1)=>WALL_STAIRS.on&&TOWN_WALL.on?TOWNS.flatMap(t=>{if(t.x<x0-900||t.x>x1+900||t.y<y0-900||t.y>y1+900)return[];const r=TownWall.of(t);if(!r)return[];
  const at=Scars.of(t)?.at;return WallStairs.of(r.plan).flights.filter(f=>{const b=f.foot||(f.foot=f.box);return b.x<x1&&b.y<y1&&b.x+b.w>x0&&b.y+b.h>y0&&!(at&&f.wall.some(i=>at.includes(r.plan.tile(i%r.plan.S,(i/r.plan.S)|0))))})}):[];
Footings.add({name:'wall stairs',boxes:(x0,y0,x1,y1)=>WallFlight.near(x0,y0,x1,y1).map(f=>f.foot),sig(x0,y0,x1,y1,out){for(const f of WallFlight.near(x0,y0,x1,y1))out.push(f)}});
// (the walls themselves, where they stand past the tiles they shut (the owner, 2026-12-27: "Make sure all units not clipping with walls
// etc."): towers' feet, batters, a gate's piers, read off the 3D view's own models (gfx/buildings3d.js Walls3D foot); the 2D view
// draws none past its tiles)
const wallsNear=(x0,y0,x1,y1)=>footView()===3&&TOWN_WALL.on?TOWNS.flatMap(t=>{if(t.x<x0-900||t.x>x1+900||t.y<y0-900||t.y>y1+900)return[];const r=TownWall.of(t);
  return r&&(r.x0-1)*TILE<x1&&(r.y0-1)*TILE<y1&&(r.x1+2)*TILE>x0&&(r.y1+2)*TILE>y0?[[World3D.walls.footing(t),World3D.walls.lanes(t)]]:[]}):[];
/* the gates' lanes of plan p (its curtain's and its wards'), world px: each down the middle of its passage, MARCH_FOOT.lane.side in from
   its tiles each side at most, as far as its piers stand in it as drawn (its row's arch, half a px clear), or, of a gate wider than one tile, each opening as wide between
   what stands in it (B, the walls' footing): its arches; MARCH_FOOT.lane.out past its tiles both ways */
const gateLanes=(p,B)=>[p,...(p.lines||[])].flatMap(P=>(P.gates||[]).map(g=>[g,P.def.row(P.def.at(g.x,g.y))])).flatMap(([g,row])=>{const [ox,oy]=p.px(0,0),K=MARCH_FOOT.lane,n=g.side==='N'||g.side==='S',u=TILE/2,x=ox+g.x*u,y=oy+g.y*u,w=(n?g.w:g.h)*u,d=(n?g.h:g.w)*u,L=[],side=row?.arch?Math.min(K.side,(TILE-row.arch[0]/2)/2+.5):K.side;
  if(w>TILE){let e=0;const I=B.filter(q=>n?q.y<y+d&&q.y+q.h>y:q.x<x+d&&q.x+q.w>x).map(q=>n?[q.x-x,q.x+q.w-x]:[q.y-y,q.y+q.h-y]).filter(q=>q[1]>0&&q[0]<w).sort((q,v)=>q[0]-v[0]);
    for(const [s,t] of [...I,[w,w]]){if(s-e>=TILE-2*side)L.push([e,s]);if(t>e)e=t}}
  if(!L.length)L.push([side,w-side]);
  return L.map(([a,b])=>n?{x:x+a,y:y-K.out,w:b-a,h:d+2*K.out}:{x:x-K.out,y:y+a,w:d+2*K.out,h:b-a})});
// (box b but its part in lane l)
const boxLess=(b,l)=>{const x0=Math.max(b.x,l.x),y0=Math.max(b.y,l.y),x1=Math.min(b.x+b.w,l.x+l.w),y1=Math.min(b.y+b.h,l.y+l.h);if(x0>=x1||y0>=y1)return[b];
  return[{x:b.x,y:b.y,w:b.w,h:y0-b.y},{x:b.x,y:y1,w:b.w,h:b.y+b.h-y1},{x:b.x,y:y0,w:x0-b.x,h:y1-y0},{x:x1,y:y0,w:b.x+b.w-x1,h:y1-y0}].filter(q=>q.w>0&&q.h>0).map(q=>({...b,...q}))};
Footings.add({name:'walls',lanes:(x0,y0,x1,y1)=>wallsNear(x0,y0,x1,y1).flatMap(([,L])=>L),boxes:(x0,y0,x1,y1)=>wallsNear(x0,y0,x1,y1).flatMap(([F])=>F.filter(b=>b.x<x1&&b.y<y1&&b.x+b.w>x0&&b.y+b.h>y0)),sig(x0,y0,x1,y1,out){for(const [F] of wallsNear(x0,y0,x1,y1))out.push(F)}});
