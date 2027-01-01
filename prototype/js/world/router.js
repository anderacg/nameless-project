'use strict';
/* ---------- the router: every way over the land, behind shared calls (doc/WORLD_DESIGN.md §3.6), so how ways are found can
   change behind them and no walker notices:
     Router.travel(o, goal, step): one step of o toward goal, a point {x, y}; with tw (a holding) the way leads to that holding
       by its roads and the last stretch goes straight to the point; with road, it keeps to the roads where they go (off them a
       tile costs WAY.keep times as much: a caravan's way, the owner's play-test 2: "only off the road when they run away"; a number, that
       many times: a worker's, WAY.folk). True while on its way, false when goal cannot be reached
       from where o stands (the walker should pick another)
     Router.flee(o, threat, step): escape along reachable ground, committing to a bounded detour at obstacles
     Router.reach(a, b): can one walk from a to b (a holding from its own tile, anything else from its point)
     Router.open(x, y, from): where to walk for a point clicked: itself, or the nearest spot one may stand on (wayOpenSpot)
     Router.days(a, b, pace): how many days' march from a to b at pace (px a world second, unscaled: MAP_BASE if left out);
       Infinity when there is no way
     Router.close(xi, shut): shuts crossing xi (WM.crossings) or opens it again (Phase 5's seasons)
     Router.stats(): {queries, hits, graphMs, localMs, smooths, smoothMs}: the graph's ways asked for, those the pair cache
       answered, ms spent; the legs straightened (waySmooth) and ms spent on it
   Two levels (WM.graph, below): the way graph for long trips, and for each leg of them (and a short trip) a search in a box
   (findPath) behind a straight look (clearLine); reach reads a label per tile, the piece of land it lies on (one flood fill a
   world). ---------- */
// each walker's way, found once for each target and kept aside (never saved: wayTravel); a new world forgets them all
let ROUTES=new WeakMap();
onWorld(()=>{ROUTES=new WeakMap()});
// is the straight line from (x0,y0) to (x1,y1) open ground all the way (a holding's walls shut: holdShut; a crossing shut, Router.close:
// as the tile searches keep off both, a code review, 2026-11-03, found a closed bridge crossed by the straight line)
function clearLine(x0,y0,x1,y1){holdShut();const d=Math.hypot(x1-x0,y1-y0),n=Math.ceil(d/4),F=WAY_FOOT&&footMask(),s0=Math.floor(y0/TILE)*MW+Math.floor(x0/TILE),g0=Math.floor(y1/TILE)*MW+Math.floor(x1/TILE);
  let p=s0;for(let i=1;i<=n;i++){const k=i/n,x=x0+(x1-x0)*k,y=y0+(y1-y0)*k,j=Math.floor(y/TILE)*MW+Math.floor(x/TILE);if(!passable(terrAt(x,y))&&!(WAY_FLY&&rockOk(j))||SHUT&&SHUT[j]&7||F&&F[j]&&j!==s0&&j!==g0)return false;if(j!==p){if(!WAY_CLIMB&&!WAY_FLY&&!ledgeOk(p,j))return false;p=j}}return true}
/* on foot round the buildings (the owner, 2026-11-10: "fix pathfinder and the guide path to use a walkable path otherwise my character
   would walk into obstacle"): your band's way (WAY_FOOT, set while world.js heroWay looks for it, and so for the way drawn ahead of
   you) goes round a holding's buildings (its houses, halls, workshops, wells, carts: footMask; its fields and pastures, WAY_FOOT_LOT.open,
   walked over, but a pasture's fenced pens: march.js penPlots) where the land lets it: such a tile costs WAY_FOOT_LOT.cost times as much (findPath, the straightening), and no
   straight line crosses one (clearLine, wayClear) but where you stand or are going. Dearer, never shut, so no way is lost; nobody
   else's way changes */
const WAY_FOOT_LOT={cost:30,open:['farm','pasture'],every:250,near:12};
let WAY_FOOT=false,FOOTM={m:null,key:'',t:-1e9};
// (where to walk for a point clicked (ui/input.js worldMove): itself if one may stand there; on water or a peak, a holding's shut
// keep or walls, a building, the nearest tile within WAY_FOOT_LOT.near that one may, on the land from reaches (the owner, 2026-11-10:
// the way stopped short at a keep's walls, the band "stuck")
function wayOpenSpot(x,y,from){holdShut();const F=footMask(),ok=(tx,ty)=>{if(tx<0||ty<0||tx>=MW||ty>=MH)return false;const i=ty*MW+tx;return passable(tiles[i])&&!(SHUT&&SHUT[i]&7)&&!TownWall.at(tx,ty)&&!F[i]};
  const cx=Math.floor(x/TILE),cy=Math.floor(y/TILE);if(ok(cx,cy))return{x,y};
  for(let r=1;r<=WAY_FOOT_LOT.near;r++){let best=null,bd=Infinity;for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r||!ok(cx+dx,cy+dy))continue;
      const p={x:(cx+dx+.5)*TILE,y:(cy+dy+.5)*TILE},d=Math.hypot(p.x-x,p.y-y);if(d<bd&&(!from||Router.reach(from,p))){bd=d;best=p}}if(best)return best}
  return{x,y}}
// (the building tiles, a byte a tile: made again when the holdings' plots change, looked at every WAY_FOOT_LOT.every ms at most)
function footMask(){const now=performance.now();if(FOOTM.m&&now-FOOTM.t<WAY_FOOT_LOT.every)return FOOTM.m;FOOTM.t=now;let key=TOWNS.length+':';
  for(const t of TOWNS){const L=t.lots;if(!L)continue;let b=0,at=0;for(const l of L)if(l.st==='built'||l.st==='building'){b++;at+=l.x+l.y*MW}key+=L.length+'.'+b+'.'+at+'.'+penPlots(t).length+','}// (at: where they stand: a lot moved, as many as before)
  if(FOOTM.m&&key===FOOTM.key&&FOOTM.m.length===MW*MH)return FOOTM.m;const m=new Uint8Array(MW*MH),O=WAY_FOOT_LOT.open;
  for(const t of TOWNS)for(const l of t.lots||[]){if(!(l.st==='built'||l.st==='building')||O.includes(l.k))continue;for(let y=l.y;y<l.y+l.n;y++)for(let x=l.x;x<l.x+l.n;x++)if(x>=0&&y>=0&&x<MW&&y<MH)m[y*MW+x]=1}
  for(const t of TOWNS)for(const [x,y] of penPlots(t))if(x>=0&&y>=0&&x<MW&&y<MH)m[y*MW+x]=1;
  FOOTM.m=m;FOOTM.key=key;return m}
onWorld(()=>{FOOTM={m:null,key:'',t:-1e9}});
/* the ways found, remembered (the owner, 2026-12-31: "Can we optimize the path finding etc. like remember the used roads or paths"):
   for each goal tile (and the rules it was looked for by: the box, the road keeping, who swims, climbs, flies, goes round buildings)
   every way found to it, by each tile it passes, so one who starts on a way already found takes the rest of it, and where none was
   found none is looked for again. For at most WAY.kept goals, the longest unused dropped; forgotten when the ways change (WAYV) or
   the buildings do (footMask); one with a tile shut since is not taken */
class FoundWays{
  static at=new Map();static v=-1;static hits=0;static searches=0;
  static key(g,pad,rm){return g+'|'+pad+'|'+(rm>1?rm:1)+'|'+((WAY_NOSWIM?1:0)|(WAY_CLIMB?2:0)|(WAY_FLY?4:0)|(WAY_FOOT?8:0))}
  // (the way from tile s kept under k: its tiles; null: none there is; undefined: not known)
  static get(k,s,F,can){if(this.v!==WAYV){this.at.clear();this.v=WAYV}const m=this.at.get(k);if(!m||m.F!==F)return undefined;const q=m.by.get(s);if(q===undefined)return undefined;
    this.at.delete(k);this.at.set(k,m);if(!q){this.hits++;return null}const p=q[0].slice(q[1]);if(!p.every(can)){this.at.delete(k);return undefined}this.hits++;return p}
  // (tile s's way p (null: none) kept, and the rest of it from each tile it passes)
  static put(k,s,F,p){this.searches++;let m=this.at.get(k);if(!m||m.F!==F){m={F,by:new Map()};this.at.delete(k);this.at.set(k,m);if(this.at.size>WAY.kept)this.at.delete(this.at.keys().next().value)}
    if(!p){m.by.set(s,null);return}const q=p.slice();m.by.set(s,[q,0]);for(let i=0;i<q.length-1;i++)if(!m.by.get(q[i]))m.by.set(q[i],[q,i+1])}
}
onWorld(()=>FoundWays.at.clear());
// (findPath's own sheets, as large as the largest box yet: each cell's cost so far, the cell before it, the cost it was gone on from)
const PATHB={g:new Float64Array(0),from:new Int32Array(0),done:new Float64Array(0)};
// the tiles to pass from one point to another by the cheapest way, searched within a box round both (pad tiles); null if none;
// rm: off the roads x rm (a road keeper's)
function findPath(x0,y0,x1,y1,pad,rm){
  holdShut();pad=pad||16;const sx=Math.floor(x0/TILE),sy=Math.floor(y0/TILE),gx=Math.floor(x1/TILE),gy=Math.floor(y1/TILE);if(sx===gx&&sy===gy)return[];
  const canAt=i=>(walkTile(i)||rockOk(i))&&!bridgeSide(i);// (a climber's cliffs, a flyer's rock: map.js rockOk)
  // (a goal on a shut tile (a holding's walls, a closed crossing) is never stepped onto: no way, at once, not after searching the
  // whole box (a patrol's beat stop on a town wall searched the whole map, 0.4 s; the owner, 2026-12-18: "Go with all three"))
  if(gx<0||gy<0||gx>=MW||gy>=MH||!canAt(gy*MW+gx)||SHUT&&SHUT[gy*MW+gx])return null;
  const F=WAY_FOOT&&footMask(),st=sy*MW+sx,key=FoundWays.key(gy*MW+gx,pad,rm),kept=FoundWays.get(key,st,F,i=>canAt(i)&&!(SHUT&&SHUT[i]));if(kept!==undefined)return kept;
  const bx=Math.max(0,Math.min(sx,gx)-pad),by=Math.max(0,Math.min(sy,gy)-pad),bw=Math.min(MW,Math.max(sx,gx)+pad+1)-bx,bh=Math.min(MH,Math.max(sy,gy)+pad+1)-by;
  const N=bw*bh,S=PATHB,H=WAYP,L=(x,y)=>(y-by)*bw+(x-bx);if(S.g.length<N){S.g=new Float64Array(N);S.from=new Int32Array(N);S.done=new Float64Array(N)}
  const g=S.g.fill(Infinity,0,N),from=S.from,done=S.done.fill(-1,0,N);
  const h=(x,y)=>Math.hypot(x-gx,y-gy)/ROAD_BAND.speed,s0=L(sx,sy),goal=L(gx,gy),fc=WAY_FOOT_LOT.cost,LVW=WM&&WM.lv;H.n=0;g[s0]=0;H.push(h(sx,sy),s0);
  while(H.n){const i=H.pop();if(i===goal)break;if(done[i]===g[i])continue;done[i]=g[i];const x=bx+i%bw,y=by+((i/bw)|0);
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const nx=x+dx,ny=y+dy;if(nx<bx||ny<by||nx>=bx+bw||ny>=by+bh)continue;
      const t=tiles[ny*MW+nx];if(!canAt(ny*MW+nx)||SHUT&&SHUT[ny*MW+nx]||!WAY_CLIMB&&!WAY_FLY&&!ledgeOk(y*MW+x,ny*MW+nx))continue;if(dx&&dy&&(!canAt(y*MW+nx)||!canAt(ny*MW+x)||SHUT&&(SHUT[y*MW+nx]&6||SHUT[ny*MW+x]&6)))continue;// (no corner of a holding's walls cut, its centre's or its ring's: holdShut)
      const sp=t===T_ROAD?ROAD_BAND.speed:Math.max(.25,Math.max(.35,SPEEDMUL[t]*CLIMMUL[CLIMS[climate[ny*MW+nx]]])*slopeMulAt(ny*MW+nx)),j=L(nx,ny),wb=t===T_WATER?waterBand(ny*MW+nx):0,nd=g[i]+((dx&&dy?1.414:1)*(wb?(wb>=4&&WAY_NOSWIM?Infinity:WATER.cost[wb]):t===T_MOUNT?(WAY_FLY?1:LAB_WALK.climbCost):1/sp)+climbCost(LVW,y*MW+x,ny*MW+nx,t===T_ROAD))*(rm>1&&t!==T_ROAD&&t!==T_FORD?rm:1)*(F&&F[ny*MW+nx]?fc:1);
      if(nd<g[j]){g[j]=nd;from[j]=i;H.push(nd+h(nx,ny),j)}}}
  if(!isFinite(g[goal])){FoundWays.put(key,st,F,null);return null}
  const out=[];for(let i=goal;i!==s0;i=from[i])out.push((by+((i/bw)|0))*MW+bx+i%bw);out.reverse();FoundWays.put(key,st,F,out);return out;
}

/* the pieces of land: each passable tile labelled by the piece it lies on (4 ways: a corner is cut only where both sides are
   open, so a diagonal step joins nothing new), -1 for water and peaks; a ferry's two landings one piece. Made on first use,
   again for a new world */
let LAND_PIECE=null;
onWorld(()=>{LAND_PIECE=null});
function landPieces(){
  if(LAND_PIECE)return LAND_PIECE;const id=new Int32Array(MW*MH).fill(-1);let n=0;
  for(let i=0;i<MW*MH;i++){if(id[i]>=0||!walkTile(i))continue;id[i]=n;const q=[i];
    while(q.length){const j=q.pop(),x=j%MW,y=(j/MW)|0;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+a,ny=y+b,k=ny*MW+nx;if(nx<0||ny<0||nx>=MW||ny>=MH||id[k]>=0||!walkTile(k))continue;id[k]=n;q.push(k)}}n++}
  const F=WM.crossings.filter(c=>c.kind==='ferry'&&id[c.i]>=0&&id[c.j]>=0);
  if(F.length){const up=Int32Array.from({length:n},(_,k)=>k),root=k=>{while(up[k]!==k)k=up[k]=up[up[k]];return k};for(const c of F)up[root(id[c.i])]=root(id[c.j]);for(let i=0;i<MW*MH;i++)if(id[i]>=0)id[i]=root(id[i])}
  return LAND_PIECE=id;
}
// the tile a place is reached on: a holding's own tile (where its ways start), anything else's point; -1 off the map
const wayTile=p=>{const h=p instanceof Holding,tx=h?p.tx:Math.floor(p.x/TILE),ty=h?p.ty:Math.floor(p.y/TILE);return tx<0||ty<0||tx>=MW||ty>=MH?-1:ty*MW+tx};
// the way to a holding, a goal for Router.travel: the spot in front of its gate (dx along it), by the holding's roads
const gateGoal=(t,dx)=>({x:t.x+(dx||0),y:t.y+12,tw:t});
const Router={
  flee(o,threat,step,secs){return EscapeStamina.flee(o,threat,step,secs)},
  // (its way kept marked with the goal and where the step left it: Router.ahead. Yours by road on a trip too short for a column
  // (marchstyles.js TRAVEL_STYLES.steady, TravelStyle long): the plain way from where you stand, no road keeping, so a click a little
  // way along the road walks there, not back to the road's nearest node first; the way drawn ahead of you, gfx/worldui.js wuiWay's walker, too)
  // (decided once a trip: a way begun by road, or not, is kept so to its end. Asked each step, it turned to the plain way as you neared
  // your goal, off the way drawn: the owner, 2026-12-31, "the ghost path preview is not match with the actual path")
  trip(o,goal){if(goal.road!==ROAD_GO.keep||o!==P&&o instanceof WorldObject||!TRAVEL_STYLES.steady)return goal;const r=ROUTES.get(o),on=r&&r.legs&&r.goal===Math.floor(goal.y/TILE)*MW+Math.floor(goal.x/TILE);
    return (on?r.rm===goal.road:TravelStyle.long(P))?goal:{x:goal.x,y:goal.y}},
  /* the way o is on to goal, all of it laid now, as it will walk it (travel takes its legs from here): {pts: [[x, y], ...] from where
     it stands to the goal, ok: it gets there, r: its way, another once found again}; null, no way. What is drawn ahead of you is this,
     not a second walk of its own (the owner, 2026-12-31: gfx/worldui.js wuiWay) */
  course(o,goal){goal=this.trip(o,goal);const r=wayOf(o,goal),pts=[[o.x,o.y]];if(!r.legs)return null;const ok=wayAll(r,o,goal);
    const put=(p,i)=>{if(p.ferry!=null)pts.push(wayCentre(p.ferry));else for(;i<p.length;i++)pts.push(wayCentre(p[i]))};
    if(r.path)put(r.path,r.pi);for(const p of r.next)put(p,0);if(ok)pts.push([goal.x,goal.y]);return{pts,ok,r}},
  // (px still to go by that way, laid; null: o is on none to (x, y))
  left(o,x,y){const r=wayRouted(o,x,y)?ROUTES.get(o):null;if(!r||r.v!==WAYV||!r.next)return null;let s=0,ax=o.x,ay=o.y;
    const go=(X,Y)=>{s+=Math.hypot(X-ax,Y-ay);ax=X;ay=Y},put=(p,i)=>{if(p.ferry!=null)go(...wayCentre(p.ferry));else for(;i<p.length;i++)go(...wayCentre(p[i]))};
    if(r.path)put(r.path,r.pi);for(const p of r.next)put(p,0);go(x,y);return s},
  travel(o,goal,step){goal=this.trip(o,goal);
    const x0=o.x,y0=o.y,ok=wayTravel(o,goal,step),r=ROUTES.get(o);if(r){r.gx=goal.x;r.gy=goal.y;r.ax=o.x;r.ay=o.y;const dx=o.x-x0,dy=o.y-y0,l=Math.hypot(dx,dy);if(l>1e-6){r.hx=dx/l;r.hy=dy/l}}return ok},
  // (the way o's last step went, {hx, hy} a unit; none taken, null: the land's rise under it, world.js treadRise)
  way(o){const r=ROUTES.get(o);return r&&r.hx!=null?r:null},
  reach(a,b){const L=landPieces(),i=wayTile(a),j=wayTile(b);return i>=0&&j>=0&&L[i]>=0&&L[i]===L[j]},
  open(x,y,from){return wayOpenSpot(x,y,from)},
  // (the graph's days at WAY.pace, by the pace asked)
  days(a,b,pace){return wayDays(a,b)*WAY.pace/(pace||MAP_BASE)},
  // (the whole way from a to goal as a walker would find it now, to be drawn (armyorders.js): [[x, y], ...] from a to the goal, each leg
  //  found and straightened as wayTravel does it, a ferry's straight over; null: there is none. Nothing of a's own is touched)
  plan(a,goal){holdShut();const at={x:a.x,y:a.y},r=wayTrip(at,goal),out=[[a.x,a.y]];if(!r.legs)return null;r.li=0;
    while(r.li<r.legs.length){r.path=wayLeg(r.legs[r.li++],at,goal);if(!r.path)return null;const p=r.path.ferry!=null?[r.path.ferry]:WAY_SMOOTH.on?wayStraight(r,at,goal):r.path;for(const k of p){[at.x,at.y]=wayCentre(k);out.push([at.x,at.y])}}
    out.push([goal.x,goal.y]);return out},
  // (its edges in closed, its tiles shut to the searches, the chunks they lie in and the pair cache made afresh, every walker's way
  // found again)
  close(xi,shut){const G=WM.graph,c=WM.crossings[xi];if(!c)return;G.closed[xi]=shut?1:0;SHUT=SHUT||new Uint8Array(MW*MH);
    for(const i of c.tiles){SHUT[i]=SHUT[i]&2|(shut?1:0);G.chunk.delete(wayChunkOf(G,i))}PAIRS.clear();WAYV++;RoadBand.touch()},
  // (the holdings' walls read again now, holdShut)
  holdings(){holdShut(true)},
  stats(){return{...WAYS}},
  // (the way o is on, ahead of it: the points it makes for in turn, world px [[x, y], ...] (its leg's tiles' middles from the one it
  // makes for, then its goal), at most n; null unless its last step was by its way and left it where it stands (within 1 px of x, y:
  // a march's guide), not on a ferry's water. march.js MarchArmy corridor)
  ahead(o,x=o.x,y=o.y,n=16){const r=ROUTES.get(o);if(!r||r.v!==WAYV||!r.legs||r.gx==null||!(Math.hypot(r.ax-x,r.ay-y)<=1))return null;const out=[];
    if(r.path&&r.path.ferry==null)for(let i=r.pi;i<r.path.length&&out.length<n-1;i++)out.push(wayCentre(r.path[i]));out.push([r.gx,r.gy]);return out}
};

/* ---------- the way graph (doc/WORLD_DESIGN.md §3.6, §15.2.1), the world's (WM.graph), built by the
   generator's last stage (worldgen.js genGraph, with its stage context g) from the world's roads, crossings, ports, camps and
   chunk borders, by the generator's rules (§8.1: seeded; no Math.random, hypot, sin, cos, exp, pow, log or atan2: tests/router.js
   reads buildWayGraph's text). A WayGraph: {n nodes: tile, nk (0 a holding's gate: its own tile, where its roads start;
   1 a road junction; 2 a crossing's end; 3 a port's landing; 4 a camp; 5 a chunk portal: the middle of each open run, WAY.run
   tiles at most, along every chunk border, a node each side); edges by node (off: from off[v] to off[v+1]): to, cost (days at
   WAY.pace), ek (0 road, 1 track, 2 crossing, 3 river down, 4 river up: barges' legs between landings, Phase 5's (land ways never
   take them), 5 a portal's step over its border), xing (the crossing an edge takes, or -1); chunk: the costs between the nodes of
   each chunk inside it (a search over its 32 x 32 tiles from each), made when first needed and kept for this graph;
   closed: a byte a crossing (Router.close)}; and the router's own: w, h, cs (a chunk's tiles a side, as WorldArt's), cols,
   coff and cnode (the nodes by chunk: those of chunk c from cnode[coff[c]] to cnode[coff[c+1]]), leg (a road edge's road in
   WM.roads and its path's places it runs from and to; 3 a road edge, -1 for the others).
   The router over it (Router.travel, days): a trip within WAY.near tiles is searched on the tiles (findPath);
   a longer one from its start to the nodes of its chunk (a search in the chunk: wayEnds), over the graph (A*, the cheapest
   from any of those to any of the goal's: wayGraph; between two single nodes, a holding's gate to a gate, cached by the pair: an
   LRU of WAY.pairs), then walked leg by leg: each leg's tiles found when it is reached (a road's own tiles, a crossing's, a
   search between two nodes of a chunk) and the last stretch to the goal. Reach is the land's pieces */
// its numbers: a border's open run cut into portals of this many tiles at most; trips this short (tiles, the larger of dx, dy)
// searched on the tiles alone; the pair cache kept; keep: a road keeper's cost off the roads, x (folk: a worker's,
// to his estate and back on its track and the roads where they go, lots.js estTrack, never straight through the woods past them); a ferry's crossing (days: §6.6.2); barges' tiles a day
// down and up a river (§6.6.3); a chunk's tiles a side (WorldArt's CHUNK / TILE); pace, MAP_BASE (world.js, which loads after the
// generator first runs at load: tests/router.js checks they agree)
const WAY={run:10,near:40,pairs:1024,kept:256,ferry:.05,barge:[260,90],cs:32,pace:34,keep:4,folk:1.05};
// (a goal's cost off the roads: road true a road keeper's, WAY.keep; a number, its own; none 1)
const wayKeep=goal=>goal.road===true?WAY.keep:goal.road||1;
// (the cost of stepping onto a tile of kind t, climate c: findPath's, in tiles at open-ground pace; the days one of those takes)
const wayStep=(t,c)=>t===T_ROAD?1/ROAD_BAND.speed:1/Math.max(.35,SPEEDMUL[t]*CLIMMUL[CLIMS[c]]);
// (a tile's: its water's by its depth (WATER.cost), else its ground's)
const wayStepAt=(i,m=WM)=>{if(m.kind[i]!==T_WATER)return wayStep(m.kind[i],m.clim[i]);const b=waterBand(i,m);return b>=4&&WAY_NOSWIM?Infinity:WATER.cost[b]||Infinity};
const wayDay=()=>TILE/moveStep(WAY.pace,DAY_SECONDS*WORLD_PACE);
function buildWayGraph(g){
  const m=g.map,W=m.w,H=m.h,N=W*H,K=m.kind,Cl=m.clim,CS=WAY.cs,cols=Math.ceil(W/CS),rows=Math.ceil(H/CS),DPT=wayDay(),cost=i=>wayStepAt(i,m)/(K[i]!==T_ROAD&&K[i]!==T_WATER?slopeMulAt(i,m):1),LV=m.lv||null;
  const X=new Int32Array(N).fill(-1);m.crossings.forEach((c,k)=>{for(const i of c.tiles)X[i]=k});ledgeBits(m,g.holdings);// (map.js: no step over a ledge)
  const tile=[],nk=[],at=new Map(),node=(i,k)=>{let v=at.get(i);if(v===undefined){v=tile.length;at.set(i,v);tile.push(i);nk.push(k)}return v};
  // (an edge a to b: [a, b, days, ek, xing, road, from, to]; the cheapest kept between two nodes)
  const E=[],pair=new Map(),edge=(a,b,c,k,x,r,ka,kb)=>{if(a===b)return;const q=a*1048576+b,o=pair.get(q);if(o!==undefined){if(E[o][2]>c)E[o]=[a,b,c,k,x,r,ka,kb];return}pair.set(q,E.length);E.push([a,b,c,k,x,r,ka,kb])};
  // the nodes: the holdings' gates, the crossings' ends, the ports' landings (the nearest shore tile within 3), the camps, then
  // each road's junctions (where a stretch it shares with another begins or ends)
  for(const h of g.holdings)node(h.ty*W+h.tx,0);
  for(const c of m.crossings){node(c.i,2);node(c.j,2)}
  const shore=i=>passable(K[i])&&X[i]<0&&(K[i-1]===T_WATER||K[i+1]===T_WATER||K[i-W]===T_WATER||K[i+W]===T_WATER);
  for(const h of g.holdings)if(h.style==='port'||h.style==='riverport'){let s=-1;
    for(let d=0;d<=3&&s<0;d++)for(let b=-d;b<=d&&s<0;b++)for(let a=-d;a<=d&&s<0;a++){const x=h.tx+a,y=h.ty+b;if((a===d||a===-d||b===d||b===-d)&&x>0&&y>0&&x<W-1&&y<H-1&&shore(y*W+x))s=y*W+x}
    if(s>=0)node(s,3)}
  for(const c of g.camps)node(c.ty*W+c.tx,4);
  const cnt=new Uint8Array(N);for(const r of m.roads){const seen=new Set();for(const i of r.path)if(!seen.has(i)){seen.add(i);if(cnt[i]<255)cnt[i]++}}
  for(const r of m.roads){const p=r.path,L=p.length;for(let k=0;k<L;k++){const i=p[k];if(cnt[i]>1&&K[i]!==T_WATER&&X[i]<0&&(k>0&&cnt[p[k-1]]<cnt[i]||k<L-1&&cnt[p[k+1]]<cnt[i]))node(i,1)}}
  // (and every road's two ends: the generator's are gates and crossings' ends already; an estate's track's door, lots.js estTrack)
  for(const r of m.roads)for(const i of [r.path[0],r.path[r.path.length-1]])node(i,1);
  // road and track edges: each road's run between two nodes on it, its own tiles' costs each way (a run over a crossing's tiles is
  // the crossing's edge)
  m.roads.forEach((r,ri)=>{const p=r.path,ek=r.kind==='road'?0:1;let ka=-1;
    for(let k=0;k<p.length;k++){const v=at.get(p[k]);if(v===undefined)continue;
      if(ka>=0){let ok=true,of=true,ob=true,cf=0,cb=0;for(let q=ka+1;q<=k;q++){const a=p[q-1],b=p[q];if(K[b]===T_WATER||X[b]>=0&&q<k){ok=false;break}if(!ledgeOk(a,b,m))of=false;if(!ledgeOk(b,a,m))ob=false;const d=a%W!==b%W&&(a/W|0)!==(b/W|0)?1.4142:1;cf+=cost(b)*d+climbCost(LV,a,b,K[b]===T_ROAD);cb+=cost(a)*d+climbCost(LV,b,a,K[a]===T_ROAD)}
        if(ok){const u=at.get(p[ka]);if(of)edge(u,v,cf*DPT,ek,-1,ri,ka,k);if(ob)edge(v,u,cb*DPT,ek,-1,ri,k,ka)}}
      ka=k}});
  // the crossings: a bridge or a ford its tiles' costs, a ferry WAY.ferry days
  m.crossings.forEach((c,xi)=>{let f=WAY.ferry,b=WAY.ferry;if(c.kind!=='ferry'){f=cost(c.j);b=cost(c.i);for(const i of c.tiles){f+=cost(i);b+=cost(i)}f*=DPT;b*=DPT}
    edge(at.get(c.i),at.get(c.j),f,2,xi,-1,0,0);edge(at.get(c.j),at.get(c.i),b,2,xi,-1,0,0)});
  // the chunk portals: along each border between two chunks, each open run (walkable on both sides, no crossing's tile) cut into
  // pieces of WAY.run tiles at most, a node each side of each piece's middle, a step between them
  const open=i=>walkTile(i,m)&&X[i]<0,port=(i,j)=>{const a=node(i,5),b=node(j,5);if(ledgeOk(i,j,m))edge(a,b,(cost(j)+climbCost(LV,i,j))*DPT,5,-1,-1,0,0);if(ledgeOk(j,i,m))edge(b,a,(cost(i)+climbCost(LV,j,i))*DPT,5,-1,-1,0,0)};
  const runs=(len,ok,put)=>{for(let s=0;s<len;){if(!ok(s)){s++;continue}let e=s;while(e<len&&ok(e))e++;const q=Math.ceil((e-s)/WAY.run);
    for(let k=0;k<q;k++)put((s+Math.floor((e-s)*k/q)+s+Math.floor((e-s)*(k+1)/q)-1)>>1);s=e}};
  for(let cx=1;cx<cols;cx++)for(let cy=0;cy<rows;cy++){const x=cx*CS,y0=cy*CS;runs(Math.min(CS,H-y0),k=>open((y0+k)*W+x-1)&&open((y0+k)*W+x),k=>port((y0+k)*W+x-1,(y0+k)*W+x))}
  for(let cy=1;cy<rows;cy++)for(let cx=0;cx<cols;cx++){const y=cy*CS,x0=cx*CS;runs(Math.min(CS,W-x0),k=>open((y-1)*W+x0+k)&&open(y*W+x0+k),k=>port((y-1)*W+x0+k,y*W+x0+k))}
  // river legs: along each navigable river, between the landings (ports' and ferries') within 3 tiles of it in its order, but over
  // its rapids; downstream (its path runs from its source) at barge[0] tiles a day, up at barge[1] (two landings at one place of it
  // a tile apart: a holding's own ferry by another's, worldplace.js placeHoldXing)
  const lands=[];for(let v=0;v<tile.length;v++)if(nk[v]===3)lands.push(v);for(const c of m.crossings)if(c.kind==='ferry')lands.push(at.get(c.i),at.get(c.j));
  for(const r of m.rivers){if(!r.nav)continue;const p=r.path,on=new Map(p.map((i,k)=>[i,k])),L=[];
    for(const v of lands){const t=tile[v],x=t%W,y=(t-x)/W;let best=-1;
      for(let d=0;d<=3&&best<0;d++)for(let b=-d;b<=d;b++)for(let a=-d;a<=d;a++){const k=on.get(t+a+b*W);if(x+a>=0&&x+a<W&&y+b>=0&&y+b<H&&k!==undefined&&m.river[p[k]]&4&&(best<0||k<best))best=k}
      if(best>=0)L.push([best,v])}
    L.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
    for(let k=1;k<L.length;k++){const [a,u]=L[k-1],[b,v]=L[k];if(u===v||r.rapids.some(([s,e])=>s<=b&&e>=a))continue;edge(u,v,Math.max(1,b-a)/WAY.barge[0],3,-1,-1,0,0);edge(v,u,Math.max(1,b-a)/WAY.barge[1],4,-1,-1,0,0)}}
  // by node: the edges (off), the nodes by chunk (coff, cnode)
  const n=tile.length,M=E.length,off=new Int32Array(n+1),to=new Int32Array(M),co=new Float32Array(M),ek=new Uint8Array(M),xg=new Int16Array(M),leg=new Int32Array(M*3).fill(-1);
  for(const e of E)off[e[0]+1]++;for(let v=0;v<n;v++)off[v+1]+=off[v];const fill=off.slice(0,n);
  for(const e of E){const q=fill[e[0]]++;to[q]=e[1];co[q]=e[2];ek[q]=e[3];xg[q]=e[4];if(e[5]>=0){leg[q*3]=e[5];leg[q*3+1]=e[6];leg[q*3+2]=e[7]}}
  const chOf=i=>((i/W|0)/CS|0)*cols+((i%W)/CS|0),coff=new Int32Array(cols*rows+1),cnode=new Int32Array(n);
  for(let v=0;v<n;v++)coff[chOf(tile[v])+1]++;for(let c=0;c<cols*rows;c++)coff[c+1]+=coff[c];const cf=coff.slice(0,cols*rows);for(let v=0;v<n;v++)cnode[cf[chOf(tile[v])]++]=v;
  return{n,tile:Int32Array.from(tile),nk:Uint8Array.from(nk),off,to,cost:co,ek,xing:xg,chunk:new Map(),closed:new Uint8Array(m.crossings.length),w:W,h:H,cs:CS,cols,coff,cnode,leg};
}

// the way graph charted again for the world in use (lots.js: its estates' tracks laid or taken up), its crossings shut as they were
function wayRechart(){const G=WM.graph;WM.graph=buildWayGraph({map:WM,holdings:TOWNS,camps:CAMP_SPOTS});if(WM.graph.closed.length===G.closed.length)WM.graph.closed.set(G.closed);WAYN=null;PAIRS.clear();WAYV++;RoadBand.touch()}
// ---- the router on the graph (the world in use: WM.graph)
// what it keeps: the tiles shut (a byte a tile, bit 1 a crossing shut: Router.close; bit 2 a holding's walls: holdShut; null while
// none is), the graph's nodes by tile (WAYN), the pair
// cache (PAIRS), its counts (WAYS, Router.stats) and the ways' version (WAYV: a walker's way found under another is found again)
let SHUT=null,WAYN=null,WAYV=0;const PAIRS=new Map(),WAYS={queries:0,hits:0,graphMs:0,localMs:0,smooths:0,smoothMs:0};
onWorld(m=>{SHUT=null;WAYN=null;PAIRS.clear();WAYV++;if(m.graph){m.graph.chunk.clear();m.graph.closed.fill(0)}});
const wayNodes=()=>WAYN||(WAYN=new Map(Array.from(WM.graph.tile,(t,v)=>[t,v])));
const wayChunkOf=(G,i)=>((i/MW|0)/G.cs|0)*G.cols+((i%MW)/G.cs|0);
/* (the river's tiles beside a bridge (8 ways from its tiles and its two ends), a byte a tile, kept for each map: shut to the ways
   (findPath, wayLocal: no step into one) and to the march's ground (march.js MarchGround), so one crossing keeps to the deck, never swims or wades
   beside it, and an army squeezes onto it (the owner, 2026-11-18: "the bridge path seems weird")) */
const BRIDGE_SIDE=new WeakMap();
function bridgeSide(k,m=WM){let S=BRIDGE_SIDE.get(m);if(!S){const W=m.w,H=m.h,K=m.kind;S=new Uint8Array(W*H);const X=new Set();for(const c of m.crossings)for(const i of c.tiles)X.add(i);
    for(const c of m.crossings){if(c.kind!=='bridge')continue;for(const i of [c.i,c.j,...c.tiles]){const x=i%W,y=(i-x)/W;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const u=x+a,v=y+b,j=v*W+u;if(u>=0&&v>=0&&u<W&&v<H&&K[j]===T_WATER&&!X.has(j))S[j]=1}}}
    BRIDGE_SIDE.set(m,S)}return S[k]===1}
/* (a bridge's deck walked only inside its rails (the owner, 2026-11-18: "make sure that the units avoid bridge edge/beam because it's not
   passable"): on its tiles (and its two end tiles) the line from end to end, and how far off it one may stand, its deck's half-width less
   WORLD_WAYS.bridge.walk game px each side (its rails or parapets and a body's room), never so narrow its tile's middle (where a
   route steps) lies outside it; a tile for each map: [ex, ey, ax, ay, its middle's distance off the line + 1, its two end tiles].
   deckKeep(x, y): the point moved back inside, or null where it already is (or on no bridge); deckOut(x, y): off its lane) */
const DECK_LANE=new WeakMap();
function deckLane(k,m=WM){let D=DECK_LANE.get(m);if(!D){D=new Map();const W=m.w;
    for(const c of m.crossings){if(c.kind!=='bridge')continue;const ex=((c.i%W)+.5)*TILE,ey=(((c.i/W)|0)+.5)*TILE,fx=((c.j%W)+.5)*TILE,fy=(((c.j/W)|0)+.5)*TILE,l=Math.hypot(fx-ex,fy-ey)||1,ax=(fx-ex)/l,ay=(fy-ey)/l;
      for(const i of c.tiles){const cx=((i%W)+.5)*TILE,cy=(((i/W)|0)+.5)*TILE;D.set(i,[ex,ey,ax,ay,Math.abs((cy-ey)*ax-(cx-ex)*ay)+1,c.i,c.j])}}
    DECK_LANE.set(m,D)}return D.get(k)}
const DECK_AT=[0,0],deckHalf=()=>Math.max(1,(WORLD_WAYS.road.hw[1]-1)*WAY_LP-WORLD_WAYS.bridge.walk);// (WAY_LP: gfx/worldways.js, read when a walker asks, never while the world is made)
function deckKeep(x,y){const tx=Math.floor(x/TILE),ty=Math.floor(y/TILE);if(tx<0||ty<0||tx>=MW||ty>=MH)return null;const L=deckLane(ty*MW+tx);if(!L)return null;
  const [ex,ey,ax,ay,c0]=L,h=Math.max(deckHalf(),c0),q=(y-ey)*ax-(x-ex)*ay;if(Math.abs(q)<=h)return null;
  // (its rails on both sides, by the water, the bank or another bridge's deck beside it: map.js ledgeOk lets a route onto a deck and
  //  off it only at its two ends)
  const d=q-Math.sign(q)*h;DECK_AT[0]=x+ay*d;DECK_AT[1]=y-ax*d;return DECK_AT}
const deckOut=(x,y)=>!!deckKeep(x,y)||railBand(x,y)||TownWall.offDeck(x,y);
/* its rails past its tiles (the owner, 2026-12-24: "Recheck bridge collision"): a bridge as drawn runs on over its banks (gfx/worldways.js
   bridgePic b.pr; the 3D view's longer ramps, gfx/bridges3d.js BridgeSpan3D), its rails with it, and one walked through them there.
   Rails: read off the bridges drawn, for the view that draws them (march.js footView), once a frame at most (holdShut), again when one
   is drawn anew (RAILS.v) or the view changes; a bridge not drawn yet has its tiles' lane alone. at: a tile's runs [a run-on (or a
   brook's small bridge, whole)], each {x, y: where it starts, ax, ay: along it, out, len, h: its lane's half-width, w: its rails' outer
   side, open: its sides (0, 1) a road joins it by, no rail there, small}; shut: an end tile's neighbours (8 bits, (dy + 1) * 3 + dx + 1)
   one reaches it from only through a rail (map.js ledgeOk): onto a bridge by its end alone. One turned aslant keeps to its tiles (its
   crossing is walked straight, drawn along its deck: bridgeShift) */
const RAILS={m:null,view:0,v:0,read:-1,sig:'',at:new Map(),shut:new Map()};
function railsRead(){const R=RAILS,view=footView();if(R.m===WM&&R.view===view&&R.read===R.v)return false;R.m=WM;R.view=view;R.read=R.v;
  const at=new Map(),shut=new Map(),h=deckHalf(),put=(k,z)=>{const L=at.get(k);if(L)L.push(z);else at.set(k,[z])},sig=[];
  for(const b of WorldArt.plan?.ways?.bridges||[]){if(!b.pr||b.diag)continue;const p=view===3?BridgeSpan3D.profile(b):b.pr,w=b.hw+WORLD_WAYS.bridge.body,lo=p.lo/p.r,hi=p.hi/p.r;
    if(b.small){const z={x:b.mx+b.ux*lo,y:b.my+b.uy*lo,ax:b.ux,ay:b.uy,len:hi-lo,h,w:w+1.2,open:[false,false],small:true},ks=new Set();
      for(let t=0;t<=z.len;t+=2)for(let q=-w;q<=w;q+=2)ks.add(Math.floor((z.y+z.ay*t+z.ax*q)/TILE)*MW+Math.floor((z.x+z.ax*t-z.ay*q)/TILE));for(const k of ks)put(k,z);sig.push(z.x,z.y,z.len);continue}
    const c=b.c;if(!c||!c.tiles.length||!WM.crossings.includes(c))continue;
    for(const [e,f] of [[c.i,c.j],[c.j,c.i]]){const ex=e%MW,ey=(e-ex)/MW,ax=Math.sign(ex-f%MW),ay=Math.sign(ey-((f/MW)|0));if(ax&&ay)continue;
      const x=(ex+.5)*TILE-ax*TILE/2,y=(ey+.5)*TILE-ay*TILE/2,len=Math.min(TILE*3,Math.max(...[lo,hi].map(s=>(b.mx+b.ux*s-x)*ax+(b.my+b.uy*s-y)*ay)));if(len<=1)continue;
      const road=s=>tAt(ex-ay*s,ey+ax*s)===T_ROAD,z={x,y,ax,ay,len,h,w,open:[road(-1),road(1)],small:false},bits=[];let way=false;
      // (from each tile it reaches, its end tile first, its middle to each neighbour's: through a rail where it passes the lane's side or the rail's outer side within the run)
      for(let n=0;n*TILE<len;n++){const tx=ex+n*ax,ty=ey+n*ay;let m=0;
        for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){if(!i&&!j)continue;const dt=i*ax+j*ay,dq=j*ax-i*ay;if(dq&&!z.open[dq>0?1:0]&&(n+.5)*TILE+Math.min(dt*h,dt*w)<len+1)m|=1<<((j+1)*3+i+1);
          else if(!n&&dt>=0&&tx+i>=0&&ty+j>=0&&tx+i<MW&&ty+j<MH&&walkTile((ty+j)*MW+tx+i))way=true}
        bits.push([ty*MW+tx,m])}
      if(!way)continue;// (no way off it but through its rails: left as its tiles are)
      for(const [k,m] of bits){put(k,z);if(m)shut.set(k,m|(shut.get(k)||0))}sig.push(e,Math.round(len),z.open)}}
  const s=sig.join();if(s===R.sig&&R.at.size===at.size)return false;for(const k of [...R.shut.keys(),...shut.keys()])if(WM.graph&&k<MW*MH)WM.graph.chunk.delete(wayChunkOf(WM.graph,k));R.sig=s;R.at=at;R.shut=shut;return true}
onWorld(()=>{RAILS.m=null;RAILS.sig='';RAILS.at=new Map();RAILS.shut=new Map()});
// (a step from tile i to its neighbour j, or back, through a bridge's rail)
function railShut(i,j){const S=RAILS.shut;if(!S.size||RAILS.m!==WM)return false;const at=(a,b)=>{const m=S.get(a);if(!m)return false;const dx=b%MW-a%MW,dy=((b/MW)|0)-((a/MW)|0);return !!(m>>((dy+1)*3+dx+1)&1)};return at(i,j)||at(j,i)}
// ((x, y) on a rail past a bridge's tiles, or in the room a body keeps off it)
function railBand(x,y){const L=RAILS.at.size&&RAILS.m===WM?RAILS.at.get(Math.floor(y/TILE)*MW+Math.floor(x/TILE)):null;if(!L)return false;
  for(const z of L){const t=(x-z.x)*z.ax+(y-z.y)*z.ay,q=(y-z.y)*z.ax-(x-z.x)*z.ay,a=Math.abs(q);if(t>0&&t<z.len&&a>z.h&&a<=z.w&&!z.open[q>0?1:0])return true}return false}
/* a step from (x0, y0) to (x, y) kept off those rails: one on the deck stays inside them, one beside it outside, who comes to its end
   is let in between them, or goes round its post; the point moved, or null. A brook's small bridge: only one going along it is held, one crossing the road
   there steps over its low walls (no way is led round them) */
function railKeep(x,y,x0,y0){const L=RAILS.at.size&&RAILS.m===WM?RAILS.at.get(Math.floor(y/TILE)*MW+Math.floor(x/TILE)):null;if(!L)return null;
  for(const z of L){const X=x-z.x,Y=y-z.y,t=X*z.ax+Y*z.ay,q=Y*z.ax-X*z.ay,a=Math.abs(q);if(t<=0||t>=z.len||a<=z.h)continue;
    const X0=x0-z.x,Y0=y0-z.y,t0=X0*z.ax+Y0*z.ay,q0=Y0*z.ax-X0*z.ay,a0=Math.abs(q0),end=t0<=0||t0>=z.len;if(z.open[q>0?1:0]||z.small&&Math.abs(t-t0)<Math.abs(q-q0))continue;
    if(t0>=z.len&&a>a0&&a<z.w){const d=z.len+.05-t;DECK_AT[0]=x+z.ax*d;DECK_AT[1]=y+z.ay*d;return DECK_AT}
    const to=a0<=(end?z.w+1.5:(z.h+z.w)/2)?Math.sign(q)*z.h:end?a<z.w?Math.sign(q)*z.w:q:q*q0<0?Math.sign(q0)*z.w:a<z.w?Math.sign(q)*z.w:q;if(to===q)continue;
    const d=q-to;DECK_AT[0]=x+z.ay*d;DECK_AT[1]=y-z.ax*d;return DECK_AT}
  return null}
/* where one at (x, y) going to (gx, gy) heads first when a rail past a bridge's tiles lies across his line: along it to its end, then
   round its post, in between the rails or out beside them; null: no rail in the way (a side a road joins by, a brook's low walls: none).
   Held against the rail's side by railKeep alone, he stood there for good (the owner, 2026-12-31: "Character stuck at bridge corner") */
const RAIL_ROUND={past:1.5,off:.6},RAIL_TO={x:0,y:0};
function railRound(x,y,gx,gy){const L=RAILS.at.size&&RAILS.m===WM?RAILS.at.get(Math.floor(y/TILE)*MW+Math.floor(x/TILE)):null;if(!L)return null;
  for(const z of L){if(z.small)continue;const X=x-z.x,Y=y-z.y,U=gx-z.x,V=gy-z.y,t0=X*z.ax+Y*z.ay,q0=Y*z.ax-X*z.ay,t1=U*z.ax+V*z.ay,q1=V*z.ax-U*z.ay;
    const mid=(z.h+z.w)/2,s=Math.abs(q0)>mid?Math.sign(q0):Math.abs(q1)>mid?Math.sign(q1):0;if(!s||z.open[s>0?1:0]||(s*q0>mid)===(s*q1>mid))continue;
    const c=t0+(t1-t0)*(s*mid-q0)/(q1-q0);if(c<=0||c>=z.len)continue;// (where his line passes the rail)
    const out=s*q0>mid,round=t0>=z.len,t=z.len+RAIL_ROUND.past,q=out!==round?s*(z.w+RAIL_ROUND.off):round?s*z.h*.5:clamp(q0,-z.h,z.h),px=z.x+z.ax*t-z.ay*q,py=z.y+z.ay*t+z.ax*q;
    if(!walkAt(px,py))continue;RAIL_TO.x=px;RAIL_TO.y=py;return RAIL_TO}
  return null}
const wayOpen=i=>walkTile(i)&&!(SHUT&&SHUT[i]);
// (a node of the graph's at tile i the searches may step onto though its tile is shut: a gate, a crossing's end, a camp; never a
// chunk border's portal under a holding's centre or beside a bridge (portalShut), where findPath finds none: a long trip through
// one stopped short there, its walker standing for good (4 holdings of the game's own world; found 2026-12-31))
const wayNodeAt=i=>{const v=wayNodes().get(i);return v!==undefined&&WM.graph.nk[v]!==5};
const portalShut=(G,v)=>G.nk[v]===5&&(!wayOpen(G.tile[v])||bridgeSide(G.tile[v]));
// (open but for a holding's walls: the map's march grids, which shut the walls by their footings: march.js MarchGround)
const wayLand=i=>walkTile(i)&&!(SHUT&&SHUT[i]&5);// (a town's ring of walls shut to them too: world/townwalls.js)
// (a point not on a crossing shut: Router.close; world.js heroStep's own straight step)
const crossingOpen=(x,y)=>{const tx=Math.floor(x/TILE),ty=Math.floor(y/TILE);return !(SHUT&&tx>=0&&ty>=0&&tx<MW&&ty<MH&&SHUT[ty*MW+tx]&5)};// (nor a town's ring of walls: world/townwalls.js)
/* a holding's walls (PATHS.holding, battle/route.js; the owner, 2026-11-02: "the holding walls is not correct because the unit can
   walk through it"): the tiles of each holding's centre whose middle its footing covers (march.js lotFooting, holdFooting: its walls'
   ground, its gate open) shut to every way over the land (SHUT's bit 2: wayOpen, findPath, wayLine, clearLine, the chunks' tables),
   so every walker goes round its walls to its gate; its own tile, its gate (its ways' node, its roads' end), stays open, and a road's
   leg over its tiles is no way (wayHeld). Read again at most once a frame (WORLD_LOD.n; now: at once), and only what changed: a
   centre laid out again, moved, ruined or rebuilt, its walls raised (its picture: structures.js lotSprite); a change shuts or
   opens its tiles, makes their chunks' tables and the pair cache afresh and bumps WAYV (every walker's way found again). Off: none
   shut, as before */
const HOLD_SHUT={n:-1,at:new Map(),ring:new Map(),held:null};
onWorld(()=>{HOLD_SHUT.n=-1;HOLD_SHUT.at.clear();HOLD_SHUT.ring.clear();HOLD_SHUT.held=null});
function holdShut(now){const H=HOLD_SHUT;if(!now&&H.n===WORLD_LOD.n)return;H.n=WORLD_LOD.n;RingRoads.sync();/* (a ring changed: its roads led round it again, world/ringroads.js) */const G=WM.graph;if(!G||!TOWNS.length)return;let moved=false;
  const v=footView();// (its footing is the view's: lotFooting)
  for(const t of TOWNS){const c=PATHS.holding&&t.lots?t.lots.find(l=>l.k==='centre'&&l.st!=='ruined')||null:null,s=c?lotSprite(t,c):null,k=H.at.get(t);
    if(k?k.c===c&&k.s===s&&(!c||k.v===v&&k.x===c.x&&k.y===c.y&&k.n===c.n):!c)continue;
    if(k)for(const i of k.tiles){SHUT[i]&=~2;G.chunk.delete(wayChunkOf(G,i))}
    const tiles=[];if(c){const F=lotFooting(t,c);SHUT=SHUT||new Uint8Array(MW*MH);
      for(let y=c.y;y<c.y+c.n;y++)for(let x=c.x;x<c.x+c.n;x++){const px=(x+.5)*TILE,py=(y+.5)*TILE;if(x>=0&&y>=0&&x<MW&&y<MH&&!(x===t.tx&&y===t.ty)&&F.some(r=>px>=r.x&&px<r.x+r.w&&py>=r.y&&py<r.y+r.h)){const i=y*MW+x;tiles.push(i);SHUT[i]|=2;G.chunk.delete(wayChunkOf(G,i))}}}
    H.at.set(t,{c,s,v,x:c&&c.x,y:c&&c.y,n:c&&c.n,tiles});moved=true}
  // (its ring of walls (world/townwalls.js: bit 4), shut or opened as it changes, every other ring's kept)
  // (its gates too while they are shut to its foes: TownWall.shutTo)
  for(const t of TOWNS){const r=TownWall.of(t),cl=!!r&&TownWall.shutTo(t),k=H.ring.get(t)||null;if(k?k.r===r&&k.closed===cl:!r)continue;
    if(k)for(const i of k.tiles){SHUT[i]&=~4;G.chunk.delete(wayChunkOf(G,i))}
    const tiles=r?(cl?r.shut.concat(r.gates):r.shut):[];if(r){SHUT=SHUT||new Uint8Array(MW*MH);for(const i of tiles){SHUT[i]|=4;G.chunk.delete(wayChunkOf(G,i))}TownWall.evict(tiles)}
    if(k)for(const [o,q] of H.ring)if(o!==t&&q)for(const i of q.tiles)SHUT[i]|=4;
    if((k&&k.r)!==r)TownWall.repaint(r||k.r);// (its line clear of the woods: world/townwalls.js)
    H.ring.set(t,r?{r,closed:cl,tiles}:null);moved=true}
  if(railsRead())moved=true;// (its bridges' rails as they are drawn now)
  if(moved){H.held=null;PAIRS.clear();WAYV++}}
// (every holding's walls read while the game loads, each centre's picture and footing made in turn (cached on its lot: structures.js
// lotSprite, march.js lotFooting), then holdShut at once: its last step (session.js begin, save.js loadGame), so the first frame on
// the map no longer makes them all (a code review's measure, 2026-11-03: a lord's first step took 3.4 s))
// (their models alone, made before the world is set up (session.js begin: your start's ways go round them), nothing shut yet:
// shut early, the lots laid out and the first patrols would find their ways otherwise)
function* holdModelsWarm(){const cs=TOWNS.map(t=>[t,PATHS.holding&&t.lots?t.lots.find(l=>l.k==='centre'&&l.st!=='ruined'):null]).filter(x=>x[1]);
  for(let i=0;i<cs.length;i++){lotModel(cs[i][0],cs[i][1]);yield (i+1)/cs.length}}
function* holdShutWarm(){const cs=TOWNS.map(t=>[t,PATHS.holding&&t.lots?t.lots.find(l=>l.k==='centre'&&l.st!=='ruined'):null]).filter(x=>x[1]);
  for(let i=0;i<cs.length;i++){lotFooting(cs[i][0],cs[i][1]);yield (i+1)/cs.length}holdShut(true)}
// (does graph edge e, a road's, run over a holding's walls: a tile of it shut so, but its two ends (a road ends at its holding's
// node); kept by edge till they change)
function wayHeld(G,e){const H=HOLD_SHUT;if(!SHUT||G.leg[e*3]<0)return false;if(!H.held||H.held.g!==G){H.held=new Int8Array(G.to.length).fill(-1);H.held.g=G}let v=H.held[e];
  if(v<0){const p=WM.roads[G.leg[e*3]].path,a=G.leg[e*3+1],b=G.leg[e*3+2];v=0;for(let q=Math.min(a,b)+1;q<Math.max(a,b);q++)if(SHUT[p[q]]&6){v=1;break}H.held[e]=v}return v===1}// (nor over a town's ring of walls: world/townwalls.js)
// a binary heap of (key, value) pairs on typed arrays, the least key first (the router's searches)
class WayHeap{
  constructor(){this.k=new Float64Array(1024);this.v=new Int32Array(1024);this.n=0}
  get top(){return this.k[0]}
  push(f,i){if(this.n===this.k.length){const k=new Float64Array(this.n*2),v=new Int32Array(this.n*2);k.set(this.k);v.set(this.v);this.k=k;this.v=v}
    const K=this.k,V=this.v;let c=this.n++;while(c>0){const p=(c-1)>>1;if(K[p]<=f)break;K[c]=K[p];V[c]=V[p];c=p}K[c]=f;V[c]=i}
  pop(){const K=this.k,V=this.v,top=V[0],f=K[--this.n],i=V[this.n];let c=0;for(;;){let a=2*c+1;if(a>=this.n)break;if(a+1<this.n&&K[a+1]<K[a])a++;if(K[a]>=f)break;K[c]=K[a];V[c]=V[a];c=a}if(this.n){K[c]=f;V[c]=i}return top}
}
const WAYH=new WayHeap(),WAYG=new WayHeap(),WAYP=new WayHeap();
// (the cheapest ways from tile s, by findPath's steps and costs, within the box x0..x1-1, y0..y1-1: the costs (tiles at open-ground
// pace) by the box's own index, Infinity where none; rev: the costs to s instead. A graph node's tile not walkable (a holding's
// own) is reached, never passed through)
function wayLocal(s,x0,y0,x1,y1,rev){const bw=x1-x0,D=new Float64Array(bw*(y1-y0)).fill(Infinity),H=WAYH,sx=s%MW,sy=(s-sx)/MW;H.n=0;
  if(sx<x0||sy<y0||sx>=x1||sy>=y1)return D;const q0=(sy-y0)*bw+sx-x0;D[q0]=0;H.push(0,q0);
  while(H.n){const d=H.top,q=H.pop();if(d>D[q])continue;const x=x0+q%bw,y=y0+((q/bw)|0),i=y*MW+x;if(q!==q0&&!wayOpen(i))continue;
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const nx=x+dx,ny=y+dy;if(nx<x0||ny<y0||nx>=x1||ny>=y1)continue;const j=ny*MW+nx;
      if((!wayOpen(j)||bridgeSide(j))&&!wayNodeAt(j)||dx&&dy&&(!walkTile(y*MW+nx)||!walkTile(ny*MW+x)||SHUT&&(SHUT[y*MW+nx]&2||SHUT[ny*MW+x]&2))||!ledgeOk(rev?j:i,rev?i:j))continue;
      const k=rev?i:j,rd=tiles[k]===T_ROAD,c=d+(dx&&dy?1.414:1)*wayStepAt(k)/(rd||tiles[k]===T_WATER?1:slopeMulAt(k))+climbCost(WM.lv,rev?j:i,rev?i:j,rd),r=(ny-y0)*bw+nx-x0;if(c<D[r]){D[r]=c;H.push(c,r)}}}
  return D}
/* (a box's steps worked out once (wayLocal's tests and costs, forward: each tile's 8 steps in wayLocal's order, a its pace's part and
   b its climb's, kept apart so a search adds them as wayLocal does, d+a+b; Infinity, no step; op: wayOpen), and wayLocalE, wayLocal
   forward over them: the same costs to the last bit, a chunk's table searched from each of its nodes over one box's steps, not each
   node's search working every step out again (a far party's long trip built 62 tables in a frame, 1.7 s; the owner, 2026-11-21:
   "I still get lag my phone"). tests/router.js holds every chunk's table to wayLocal's) */
function wayEdges(x0,y0,x1,y1){const bw=x1-x0,N=bw*(y1-y0),A=new Float64Array(N*8).fill(Infinity),B=new Float64Array(N*8),op=new Uint8Array(N);
  for(let q=0;q<N;q++){const x=x0+q%bw,y=y0+((q/bw)|0),i=y*MW+x;op[q]=wayOpen(i)?1:0;let e=q*8;
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const o=e++,nx=x+dx,ny=y+dy;if(nx<x0||ny<y0||nx>=x1||ny>=y1)continue;const j=ny*MW+nx;
      if((!wayOpen(j)||bridgeSide(j))&&!wayNodeAt(j)||dx&&dy&&(!walkTile(y*MW+nx)||!walkTile(ny*MW+x)||SHUT&&(SHUT[y*MW+nx]&2||SHUT[ny*MW+x]&2))||!ledgeOk(i,j))continue;
      const rd=tiles[j]===T_ROAD;A[o]=(dx&&dy?1.414:1)*wayStepAt(j)/(rd||tiles[j]===T_WATER?1:slopeMulAt(j));B[o]=climbCost(WM.lv,i,j,rd)}}
  return{x0,y0,x1,y1,bw,A,B,op}}
function wayLocalE(s,E){const {x0,y0,x1,y1,bw,A,B,op}=E,D=new Float64Array(bw*(y1-y0)).fill(Infinity),H=WAYH,sx=s%MW,sy=(s-sx)/MW;H.n=0;
  if(sx<x0||sy<y0||sx>=x1||sy>=y1)return D;const q0=(sy-y0)*bw+sx-x0;D[q0]=0;H.push(0,q0);
  while(H.n){const d=H.top,q=H.pop();if(d>D[q])continue;if(q!==q0&&!op[q])continue;const x=q%bw,y=(q/bw)|0;let o=q*8;
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const a=A[o],b=B[o++];if(a===Infinity)continue;const c=d+a+b,r=(y+dy)*bw+x+dx;if(c<D[r]){D[r]=c;H.push(c,r)}}}
  return D}
// (a chunk's table: its nodes (ids) and the days between each two inside it (d, k x k), made on demand, kept for this graph's
// lifetime: at most one per chunk. A fixed LRU thrashes when a large search visits more chunks than it holds.)
function wayChunk(G,c){let T=G.chunk.get(c);if(T)return T;holdShut();T=G.chunk.get(c);if(T)return T;
  const ids=G.cnode.subarray(G.coff[c],G.coff[c+1]),k=ids.length,d=new Float32Array(k*k),cx=c%G.cols,cy=(c-cx)/G.cols,x0=cx*G.cs,y0=cy*G.cs,x1=Math.min(MW,x0+G.cs),y1=Math.min(MH,y0+G.cs),DPT=wayDay();
  const E=wayEdges(x0,y0,x1,y1);for(let a=0;a<k;a++){const D=wayLocalE(G.tile[ids[a]],E);for(let b=0;b<k;b++){const t=G.tile[ids[b]];d[a*k+b]=D[((t/MW|0)-y0)*(x1-x0)+t%MW-x0]*DPT}}
  T={ids,d};G.chunk.set(c,T);return T}
/* (the chunks' tables worked out ahead round you in a frame's spare time (main.js paintIdle), the nearest first, within WAY_WARM.r
   chunks: a long trip's first search finds them made, no freeze as it is ordered (the owner, 2026-11-17: "There always a lag/freeze
   while loading a new area": 280 ms in one frame for a 160-tile trip). A table built a node at a time (G.warm), the same as wayChunk's,
   dropped if the ways change meanwhile (WAYV)) */
const WAY_WARM={on:true,r:99};// (r 99: the whole map, the nearest first: a far party's long trip finds its tables made, as yours do (2026-11-21; was 4))
function wayWarm(ms){if(!WAY_WARM.on||typeof WM==='undefined'||!WM||!WM.graph||!P)return;const G=WM.graph,t0=performance.now();holdShut();
  if(G.warm&&(G.warm.v!==WAYV||G.chunk.has(G.warm.c)))G.warm=null;
  while(performance.now()-t0<ms){let Q=G.warm;
    if(!Q){const pc=Math.floor(P.x/TILE/G.cs),pr=Math.floor(P.y/TILE/G.cs),R=WAY_WARM.r;let best=-1,bd=1e9;
      for(let dy=-R;dy<=R;dy++)for(let dx=-R;dx<=R;dx++){const cx=pc+dx,cy=pr+dy;if(cx<0||cy<0||cx>=G.cols||cy*G.cs>=MH)continue;const c=cy*G.cols+cx,d=dx*dx+dy*dy;if(d<bd&&!G.chunk.has(c)){bd=d;best=c}}
      if(best<0)return;const ids=G.cnode.subarray(G.coff[best],G.coff[best+1]),k=ids.length,cx=best%G.cols,cy=(best-cx)/G.cols,x0=cx*G.cs,y0=cy*G.cs;
      Q=G.warm={c:best,v:WAYV,ids,k,a:0,d:new Float32Array(k*k),x0,y0,x1:Math.min(MW,x0+G.cs),y1:Math.min(MH,y0+G.cs),DPT:wayDay()};Q.E=wayEdges(Q.x0,Q.y0,Q.x1,Q.y1)}
    if(Q.a<Q.k){const D=wayLocalE(G.tile[Q.ids[Q.a]],Q.E);for(let b=0;b<Q.k;b++){const t=G.tile[Q.ids[b]];Q.d[Q.a*Q.k+b]=D[((t/MW|0)-Q.y0)*(Q.x1-Q.x0)+t%MW-Q.x0]*Q.DPT}Q.a++}
    if(Q.a>=Q.k){G.chunk.set(Q.c,{ids:Q.ids,d:Q.d});G.warm=null}}}
// (the nodes a trip starts from at tile t (rev: those it ends at), with the days to (from) each: t's own node; else a gate beside
// it (a party leaving or making for a holding, so the pair cache serves it); else every node of t's chunk it can reach in it)
function wayEnds(G,t,rev){const NO=wayNodes(),x=t%MW,y=(t-x)/MW;if(NO.has(t)&&!portalShut(G,NO.get(t)))return[[NO.get(t),0]];
  for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const v=NO.get(t+a+b*MW);if(v!==undefined&&G.nk[v]===0&&x+a>=0&&x+a<MW)return[[v,(a&&b?1.414:1)*wayStepAt(rev?t:t+a+b*MW)*wayDay()]]}
  const c=wayChunkOf(G,t),cx=c%G.cols,cy=(c-cx)/G.cols,x0=cx*G.cs,y0=cy*G.cs,x1=Math.min(MW,x0+G.cs),D=wayLocal(t,x0,y0,x1,Math.min(MH,y0+G.cs),rev),out=[];
  for(let k=G.coff[c];k<G.coff[c+1];k++){const v=G.cnode[k],u=G.tile[v],e=D[((u/MW|0)-y0)*(x1-x0)+u%MW-x0];if(e<Infinity)out.push([v,e*wayDay()])}
  return out}
// (the cheapest way over the graph from any start node of A ([node, days to it]...) to any goal node of B (a Map: node to the days
// from it to the goal tile gt): A*, the straight way to gt at road pace still to go; land ways only (no river legs, no closed
// crossing); rm: a road keeper's, the chunks' ways and the portals' steps (off the roads) x rm. {cost (days, A's and B's in), nodes,
// via (the edge taken into each node: its index; -1 a chunk's; -2 the start)}, or null)
let WAYA=null;
function wayGraph(G,A,B,gt,rm){rm=rm||1;const n=G.n,S=WAYA&&WAYA.g.length>=n?WAYA:(WAYA={g:new Float64Array(n),from:new Int32Array(n),via:new Int32Array(n),mark:new Uint32Array(n),done:new Uint32Array(n),st:0}),st=++S.st,H=WAYG;
  const gx=gt%MW,gy=(gt-gx)/MW,hm=wayDay()/ROAD_BAND.speed,h=v=>{const t=G.tile[v],dx=Math.abs(t%MW-gx),dy=Math.abs((t/MW|0)-gy);return(dx>dy?dx+.414*dy:dy+.414*dx)*hm};
  const relax=(u,v,c,e)=>{if(S.mark[v]!==st||c<S.g[v]){S.mark[v]=st;S.g[v]=c;S.from[v]=u;S.via[v]=e;H.push(c+h(v),v)}};
  H.n=0;for(const [v,c] of A)relax(-1,v,c,-2);let best=Infinity,bv=-1;
  while(H.n){if(H.top>=best)break;const u=H.pop();if(S.done[u]===st)continue;S.done[u]=st;const gu=S.g[u];
    if(B.has(u)&&gu+B.get(u)<best){best=gu+B.get(u);bv=u}
    for(let e=G.off[u];e<G.off[u+1];e++){const k=G.ek[e];if(k===3||k===4||G.xing[e]>=0&&G.closed[G.xing[e]]||k<2&&wayHeld(G,e)||k===5&&portalShut(G,G.to[e]))continue;relax(u,G.to[e],gu+G.cost[e]*(k===5?rm:1),e)}
    const T=wayChunk(G,wayChunkOf(G,G.tile[u])),ids=T.ids,k=ids.length,a=ids.indexOf(u);
    for(let b=0;b<k;b++){const c=T.d[a*k+b];if(b!==a&&c<Infinity)relax(u,ids[b],gu+c*rm,-1)}}
  if(bv<0)return null;const nodes=[],via=[];for(let v=bv;v>=0;v=S.from[v]){nodes.push(v);via.push(S.via[v])}
  return{cost:best,nodes:nodes.reverse(),via:via.reverse()}}
// (the graph's way from tile s to tile g (gn: g's node, when it must end there: a holding's gate), the pair cache first between
// two single nodes (a road keeper's, rm, apart); counted in Router.stats)
function wayRoute(G,s,g,gn,rm){holdShut();const t0=performance.now(),A=wayEnds(G,s,false),B=new Map(gn!=null?[[gn,0]]:wayEnds(G,g,true)),t1=performance.now();WAYS.localMs+=t1-t0;WAYS.queries++;
  if(!A.length||!B.size)return null;let r=null;
  if(A.length===1&&B.size===1){const [a,ca]=A[0],[b,cb]=[...B][0],k=(a*G.n+b)+':'+rm,c=PAIRS.get(k);if(c){WAYS.hits++;PAIRS.delete(k);PAIRS.set(k,c);r={cost:ca+c.g+cb,nodes:c.nodes,via:c.via}}}
  if(!r&&(r=wayGraph(G,A,B,g,rm))){const a=r.nodes[0],b=r.nodes[r.nodes.length-1];PAIRS.set((a*G.n+b)+':'+rm,{g:r.cost-A.find(q=>q[0]===a)[1]-B.get(b),nodes:r.nodes,via:r.via});if(PAIRS.size>WAY.pairs)PAIRS.delete(PAIRS.keys().next().value)}
  WAYS.graphMs+=performance.now()-t1;return r}
// (the tiles from one point to another, searched in a box round both (findPath), then in a wider one; rm: a road keeper's; timed
// into Router.stats)
const wayFind=(x0,y0,x1,y1,rm)=>{const t0=performance.now(),p=findPath(x0,y0,x1,y1,8,rm)||findPath(x0,y0,x1,y1,24,rm);WAYS.localMs+=performance.now()-t0;return p};
const wayLine=(x0,y0,x1,y1)=>{if(!clearLine(x0,y0,x1,y1))return false;if(!SHUT)return true;const n=Math.ceil(Math.hypot(x1-x0,y1-y0)/4);for(let i=1;i<=n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;if(SHUT[Math.floor(y/TILE)*MW+Math.floor(x/TILE)])return false}return true};
const wayCentre=k=>[(k%MW+.5)*TILE,((k/MW|0)+.5)*TILE];
// (a trip's last stretch, or a short one, walked straight: the line open (straightened, wayClear: clear of every closed tile by
// WAY_SMOOTH.w px; else wayLine))
const wayGo=(x0,y0,x1,y1)=>WAY_SMOOTH.on?wayClear(x0,y0,x1,y1):wayLine(x0,y0,x1,y1);
// a walker's way to goal (a point; with tw, a holding reached by its gate's node): its legs, each walked in turn ({k: 'tiles'
// (searched to tile b from wherever the walker stands), 'road' or 'xing' (edge e's own tiles: a road's, a bridge's or a ford's; a
// ferry's crossing, sailed straight over), 'step' (over a portal's border to tile b), 'end' (the last stretch to the goal),
// 'path' (all its tiles, p: a trip searched on the whole map)}), or legs null when there is none
// (a road keeper's (goal.road) the same, its ways off the roads x WAY.keep (a worker's x WAY.folk: wayKeep), never straight over open ground)
function wayTrip(o,goal){const G=WM.graph,s=Math.floor(o.y/TILE)*MW+Math.floor(o.x/TILE),g=Math.floor(goal.y/TILE)*MW+Math.floor(goal.x/TILE),sx=s%MW,gx=g%MW,rm=wayKeep(goal);
  if(Math.max(Math.abs(sx-gx),Math.abs((s-sx)/MW-(g-gx)/MW))<=WAY.near){const t0=performance.now(),p=rm===1&&wayGo(o.x,o.y,goal.x,goal.y)?[]:findPath(o.x,o.y,goal.x,goal.y,0,rm);WAYS.localMs+=performance.now()-t0;if(p)return{legs:[{k:'path',p}]}}
  // (a flyer's (map.js WAY_FLY) over the whole map's tiles, the rock among them: the graph's ways go round it)
  const gn=goal.tw?wayNodes().get(goal.tw.ty*MW+goal.tw.tx):null,r=!WAY_FLY&&s>=0&&g>=0&&s<MW*MH&&g<MW*MH?wayRoute(G,s,g,gn,rm):null;
  if(!r){if(!WAY_CLIMB&&!WAY_FLY&&!Router.reach(o,goal))return{legs:null};const t0=performance.now(),p=findPath(o.x,o.y,goal.x,goal.y,Math.max(MW,MH),rm);WAYS.localMs+=performance.now()-t0;return{legs:p?[{k:'path',p}]:null}}
  const L=[{k:'tiles',b:G.tile[r.nodes[0]]}];
  for(let i=1;i<r.nodes.length;i++){const e=r.via[i],b=G.tile[r.nodes[i]];L.push(e<0?{k:'tiles',b}:G.ek[e]===2?{k:'xing',e,b}:G.ek[e]===5?{k:'step',b}:{k:'road',e})}
  L.push({k:'end'});return{legs:L}}
// (a leg's tiles, from where walker o stands: a list of tile indices; a ferry's {ferry: its far landing}; null if none is found)
function wayLeg(L,o,goal){const G=WM.graph,rm=wayKeep(goal);
  if(L.k==='path')return L.p;if(L.k==='step')return[L.b];
  if(L.k==='tiles'){const [x,y]=wayCentre(L.b);return Math.floor(o.x/TILE)+Math.floor(o.y/TILE)*MW===L.b?[]:wayFind(o.x,o.y,x,y,rm)}
  if(L.k==='end')return wayGo(o.x,o.y,goal.x,goal.y)?[]:wayFind(o.x,o.y,goal.x,goal.y,rm);
  if(L.k==='road'){const p=WM.roads[G.leg[L.e*3]].path,a=G.leg[L.e*3+1],b=G.leg[L.e*3+2];return a<b?p.slice(a+1,b+1):p.slice(b,a).reverse()}
  const c=WM.crossings[G.xing[L.e]];if(c.kind==='ferry')return{ferry:L.b};return L.b===c.j?[...c.tiles,c.j]:[...c.tiles].reverse().concat(c.i)}
/* ---------- the way straightened (the owner, 2026-10-23: the way planned and walked was a staircase, east, then diagonal,
   then east again): on a grid many staircases cost as much as the straight line, and a walker going from tile middle to tile
   middle walks one. Each leg's tiles once found (wayTravel; the legs over the land, a road's and the last stretch run on
   together, WAY_SMOOTH.run tiles at most; a crossing's and a ferry's kept as they are) are pulled straight (waySmooth): from
   where the walker is, on to the farthest of them the straight line reaches with every tile it crosses open (wayOpen: walkable,
   not shut; WAY_SMOOTH.w px clear each side of it, so it cuts no corner past a closed tile) and costing, by the same tiles'
   costs (wayStep; off the roads x a road keeper's rm, as findPath weighs them), no more than the stretch it skips (tol more at
   most); a road keeper's (rm over 1: a caravan, a worker, By road) never skips a stretch of road by a line that leaves the road
   (more than 1 px off it), so it keeps to the road as far as its tiles do and only its ways off the roads are pulled straight.
   A way that keeps to a road, or goes round a wood or a swamp, still does; only the staircase goes. Its numbers: on
   (false: every way as it was, tile to tile), tol, w (px), skip (tiles a line may skip at most), miss (lines in a row that may
   fail before it looks no farther), run; at: px from a tile it makes for that count as there (tile to tile 3: a corner cut by as
   much at every tile; along a long straight line that would hold it as far off the line all the way) ---------- */
const WAY_SMOOTH={on:true,tol:.03,w:2,skip:48,miss:6,run:96,at:.5};
// (the tiles a line from (x0, y0) to (x1, y1), px, crosses in turn: fn(tile, px of the line in it), -1 off the map; at a corner
// it passes exactly, both tiles beside it with 0. False at fn's first false)
function wayRay(x0,y0,x1,y1,fn){const dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy),ax=Math.abs(dx),ay=Math.abs(dy),sx=dx>0?1:-1,sy=dy>0?1:-1,ex=Math.floor(x1/TILE),ey=Math.floor(y1/TILE),id=(x,y)=>x<0||y<0||x>=MW||y>=MH?-1:y*MW+x;
  let tx=Math.floor(x0/TILE),ty=Math.floor(y0/TILE),mx=ax?(sx>0?(tx+1)*TILE-x0:x0-tx*TILE)/ax:Infinity,my=ay?(sy>0?(ty+1)*TILE-y0:y0-ty*TILE)/ay:Infinity,t=0;const kx=TILE/ax,ky=TILE/ay;
  for(let n=0;n<4096;n++){const end=tx===ex&&ty===ey,nt=end?1:Math.min(mx,my,1);if(fn(id(tx,ty),(nt-t)*L)===false)return false;t=nt;if(end||nt>=1)return true;
    if(mx<my){tx+=sx;mx+=kx}else if(my<mx){ty+=sy;my+=ky}else{if(fn(id(tx+sx,ty),0)===false||fn(id(tx,ty+sy),0)===false)return false;tx+=sx;ty+=sy;mx+=kx;my+=ky}}
  return true}
// (wayRay's tiles each ok(tile), and no ledge stepped over from one to the next (map.js ledgeOk))
function wayRayOk(x0,y0,x1,y1,ok){let p=-1;return wayRay(x0,y0,x1,y1,i=>{if(!ok(i)||p>=0&&!ledgeOk(p,i))return false;p=i;return true})}
// (a tile's cost to cross, as findPath weighs it: rm, a road keeper's, off the roads)
const wayCostAt=(i,rm)=>{const t=tiles[i];return wayStepAt(i)*(rm>1&&t!==T_ROAD&&t!==T_FORD?rm:1)*(WAY_FOOT&&footMask()[i]?WAY_FOOT_LOT.cost:1)};
// (the line from (x0, y0) to (x1, y1) open: every tile it crosses, and those of two lines WAY_SMOOTH.w px each side of it)
function wayClear(x0,y0,x1,y1){const d=Math.hypot(x1-x0,y1-y0);if(!d)return true;const w=WAY_SMOOTH.w,nx=-(y1-y0)/d*w,ny=(x1-x0)/d*w,F=WAY_FOOT&&footMask(),s0=Math.floor(y0/TILE)*MW+Math.floor(x0/TILE),g0=Math.floor(y1/TILE)*MW+Math.floor(x1/TILE),
    ok=i=>i>=0&&wayOpen(i)&&tiles[i]!==T_WATER&&!(F&&F[i]&&i!==s0&&i!==g0);// (never straightened over water: a way through it keeps its tiles)
  return wayRayOk(x0,y0,x1,y1,ok)&&wayRayOk(x0+nx,y0+ny,x1+nx,y1+ny,ok)&&wayRayOk(x0-nx,y0-ny,x1-nx,y1-ny,ok)}
// (the line's cost: px in each tile x its cost; WAYOFF: px of it off the roads and fords)
let WAYOFF=0;
function wayLineCost(x0,y0,x1,y1,rm){let c=0;WAYOFF=0;wayRay(x0,y0,x1,y1,(i,l)=>{if(!l)return;c+=l*wayCostAt(i,rm);if(tiles[i]!==T_ROAD&&tiles[i]!==T_FORD)WAYOFF+=l});return c}
// the tiles p to walk from (x0, y0) straightened: those of them the walker makes for in turn, each the farthest the straight line
// from the last reaches open and no dearer than the tiles it skips (a stretch's cost: from middle to middle, half of each step in
// either tile); rm, a road keeper's. Counted and timed into Router.stats
function waySmooth(x0,y0,p,rm){const S=WAY_SMOOTH,n=p.length;if(n<2)return p;const t0=performance.now(),out=[];
  let ax=x0,ay=y0,at=Math.floor(y0/TILE)*MW+Math.floor(x0/TILE),i=-1;
  while(i<n-1){let best=i+1,pc=0,px=ax,py=ay,pt=at,miss=0,rd=false;
    for(let j=i+1;j<n&&j-i<=S.skip;j++){const [cx,cy]=wayCentre(p[j]);pc+=Math.hypot(cx-px,cy-py)*(wayCostAt(pt,rm)+wayCostAt(p[j],rm))/2;px=cx;py=cy;pt=p[j];if(j===i+1)continue;
      if(tiles[p[j-1]]===T_ROAD)rd=true;// (a road skipped: a road keeper's line keeps to it)
      if(wayClear(ax,ay,cx,cy)&&wayLineCost(ax,ay,cx,cy,rm)<=pc*(1+S.tol)&&!(rm>1&&rd&&WAYOFF>1)){best=j;miss=0}else if(++miss>S.miss)break}
    out.push(p[best]);[ax,ay]=wayCentre(p[best]);at=p[best];i=best}
  WAYS.smooths++;WAYS.smoothMs+=performance.now()-t0;return out}
// (a leg's tiles just found for walker o, r's leg li - 1, run on with the legs after it (each found from the last one's end, as the
// walker would) to WAY_SMOOTH.run tiles, up to a crossing or a ferry or a leg not found, then straightened; a crossing's and a
// ferry's as they are)
function wayStraight(r,o,goal){let p=r.path;if(p.ferry!=null||r.legs[r.li-1].k==='xing')return p;p=p.slice();const g={x:o.x,y:o.y};
  while(r.li<r.legs.length&&p.length<WAY_SMOOTH.run){const L=r.legs[r.li];if(L.k==='xing')break;if(p.length)[g.x,g.y]=wayCentre(p[p.length-1]);const q=wayLeg(L,g,goal);if(!q)break;r.li++;for(const k of q)p.push(k)}
  return waySmooth(o.x,o.y,p,wayKeep(goal))}
// one step along the way to goal (Router.travel): its legs found when the goal's tile changes (or its road keeping, wayKeep;
// or the ways do: WAYV), each leg's tiles when it is reached (straightened: wayStraight); a holding with no way found is walked
// to straight. Straightened, a walker setting off for a tile more than 1.5 tiles off, or moved since its last step (pushed off
// its way: a fight, a shove), with the line there not clear finds its way again from where it is, once (WAYRE: the walker doing so)
let WAYRE=null;
// (a point of his way in something standing (the ways are found by tiles: one may cross a house), and he one who walks round what
// stands (world/footgrid.js FootWalk), not within it himself: near, it is passed over as a tile shut is, and he makes for the next)
const wayFoot=(o,x,y)=>FootGrid.at(x,y)!==0&&FootWalk.minds(o)&&!FootGrid.at(o.x,o.y);
/* (where one barred by a thing on his way makes for round it: the point of his way FOOT_WALK.beyond px on along it from where he
   stands, further on where that lies in a thing, so he comes back to his way just beyond the thing; his goal itself where his way
   ends within that. Not his goal, a far place: it led a caravan off its road at a yard on it, toward the ground nearest a holding
   a day away, and back by its way to the yard again for good (2026-12-25, tests/straightways.js: Normal s3, Moonmere to Skullrock
   at Thornwick). Nor a point of his way's own: straightened, they lie far apart, and the next led a worker off his way over a
   bank it went round (Normal s2). Kept while he is led: r.bp of which path, r.bx, r.by, r.bi the point of his way next after it,
   -1 his goal. WAY_BEYOND: reused) */
const WAY_BEYOND={x:0,y:0};
function wayBeyond(o,r,goal){if(!FootWalk.minds(o))return goal;const p=r.path,n=p.length;
  if(r.bp!==p||!FootWalk.led(o)){const D=FOOT_WALK.beyond,cs=FOOT_WALK.cell;let ax=o.x,ay=o.y,acc=0,bi=-2;
    for(let i=r.pi;i<n&&bi===-2;i++){const [x,y]=wayCentre(p[i]),L=Math.hypot(x-ax,y-ay);
      for(let s=Math.max(0,D-acc);s<=L;s+=cs){const u=L?s/L:0,bx=ax+(x-ax)*u,by=ay+(y-ay)*u;if(!FootGrid.at(bx,by)){r.bx=bx;r.by=by;bi=i;break}}
      acc+=L;ax=x;ay=y}
    if(bi===-2){if(n&&r.li<r.legs.length){bi=n-1;r.bx=ax;r.by=ay}else bi=-1}
    r.bp=p;r.bi=bi}
  if(r.bi<0)return goal;WAY_BEYOND.x=r.bx;WAY_BEYOND.y=r.by;return WAY_BEYOND}
/* (led round a thing and done: on by his way from the point of it next after the one he made for (wayBeyond's), those before it
   passed by; at his way's end, on to his goal) */
function wayRejoin(o,r){r.led=false;const p=r.path;if(p&&p.ferry==null&&r.bp===p)r.pi=r.bi<0?p.length:Math.max(r.pi,r.bi)}
// (is o on its way to (x, y) by a route of the router's, not yet done: world.js heroWay keeps to it)
function wayRouted(o,x,y){const r=ROUTES.get(o);return !!r&&!!r.legs&&!r.done&&r.goal===Math.floor(y/TILE)*MW+Math.floor(x/TILE)}
// (o's way to goal: the one it is on, or found now, its legs not yet laid; fl: found for a swimmer or not, a climber or not, a flyer or
// not (map.js WAY_NOSWIM, WAY_CLIMB, WAY_FLY): a band that can swim no longer, its stamina gone or its men changed, finds its way
// again, not on into the water of the way it had)
function wayOf(o,goal){holdShut();const gt=Math.floor(goal.y/TILE)*MW+Math.floor(goal.x/TILE),rm=wayKeep(goal),fl=(WAY_NOSWIM?1:0)|(WAY_CLIMB?2:0)|(WAY_FLY?4:0);let r=ROUTES.get(o);
  if(!r||r.goal!==gt||r.rm!==rm||r.v!==WAYV||r.fl!==fl){r=wayTrip(o,goal);r.goal=gt;r.rm=rm;r.v=WAYV;r.fl=fl;r.li=0;r.path=null;r.next=null;ROUTES.set(o,r)}return r}
// (r's next tiles, its walker o where the last end: those laid already (wayAll), else the next leg's found and straightened now;
// undefined: at its end; null: none found)
function wayLegNext(r,o,goal){if(r.next&&r.next.length)return r.next.shift();if(r.li>=r.legs.length)return undefined;const p=r.path=wayLeg(r.legs[r.li++],o,goal);return p&&WAY_SMOOTH.on?wayStraight(r,o,goal):p}
// (every leg of r laid ahead, each from the last one's end; false: one is not to be found)
function wayAll(r,o,goal){if(!r.next)r.next=[];if(r.li>=r.legs.length)return true;const was=r.path,N=r.next,at={x:o.x,y:o.y},to=p=>{if(p.ferry!=null)[at.x,at.y]=wayCentre(p.ferry);else if(p.length)[at.x,at.y]=wayCentre(p[p.length-1])};
  if(was)to(was);for(const p of N)to(p);let ok=true;r.next=null;
  while(ok&&r.li<r.legs.length){const li=r.li,p=wayLegNext(r,at,goal);if(p){N.push(p);to(p)}else{ok=false;r.li=li}}
  r.path=was;r.next=N;return ok}
function wayTravel(o,goal,step){holdShut();
  const dd=Math.hypot(goal.x-o.x,goal.y-o.y),straight=()=>{const r=ROUTES.get(o);if(r)r.done=true;walk(o,goal.x-o.x,goal.y-o.y,Math.min(dd,step));return true};if(dd<=1)return true;
  if(goal.tw&&dd<TILE*1.6)return straight();
  let r=ROUTES.get(o);if(r&&r.led&&!FootWalk.led(o))wayRejoin(o,r);r=wayOf(o,goal);
  if(!r.legs)return goal.tw?straight():false;
  for(let n=0;n<64;n++){
    if(!r.path){const p=wayLegNext(r,o,goal);if(p===undefined){r.path=null;return straight()}r.path=p;r.pi=0;r.pc=-1;if(!p){r.legs=null;return goal.tw?straight():false}}
    if(r.path.ferry!=null){const [x,y]=wayCentre(r.path.ferry),d=Math.hypot(x-o.x,y-o.y);if(d<3){r.path=null;continue}const s=Math.min(d,step);o.x+=(x-o.x)/d*s;o.y+=(y-o.y)/d*s;return true}
    while(r.pi<r.path.length){const k=r.path[r.pi],[x,y]=wayCentre(k),d=Math.hypot(x-o.x,y-o.y);if(d<(WAY_SMOOTH.on?WAY_SMOOTH.at:3)||d<TILE*1.5&&(!wayOpen(k)&&!rockOk(k)||wayFoot(o,x,y))){r.pi++;continue}
      if(WAY_SMOOTH.on&&(r.pc!==r.pi||o.x!==r.lx||o.y!==r.ly)){r.pc=r.pi;if(WAYRE!==o&&d>TILE*1.5&&wayOpen(Math.floor(o.y/TILE)*MW+Math.floor(o.x/TILE))&&!wayClear(o.x,o.y,x,y)){WAYRE=o;ROUTES.delete(o);try{return wayTravel(o,goal,step)}finally{WAYRE=null}}}
      walk(o,x-o.x,y-o.y,Math.min(d,step),null,wayBeyond(o,r,goal));r.lx=o.x;r.ly=o.y;if(FootWalk.led(o))r.led=true;return true}
    r.path=null}
  return true}
// (the days from a to b at WAY.pace, Router.days: within WAY.near tiles its tiles' costs, else the graph's;
// Infinity when there is no way)
function wayDays(a,b){holdShut();const s=wayTile(a),g=wayTile(b);if(s<0||g<0)return Infinity;if(s===g)return 0;if(!Router.reach(a,b))return Infinity;
  const sx=s%MW,gx=g%MW,[x0,y0]=wayCentre(s),[x1,y1]=wayCentre(g);
  if(Math.max(Math.abs(sx-gx),Math.abs((s-sx)/MW-(g-gx)/MW))<=WAY.near){const p=findPath(x0,y0,x1,y1);if(p)return wayCost(s,p)}
  const r=wayRoute(WM.graph,s,g,b instanceof Holding?wayNodes().get(g):null);return r?r.cost:Infinity}
// (the days a list of tiles takes from tile s, at WAY.pace: tests/router.js weighs ways by it)
function wayCost(s,p){let c=0,a=s;for(const k of p){const d=a%MW!==k%MW&&(a/MW|0)!==(k/MW|0)?1.414:1,rd=tiles[k]===T_ROAD;c+=d*wayStepAt(k)/(rd||tiles[k]===T_WATER?1:slopeMulAt(k))+climbCost(WM.lv,a,k,rd);a=k}return c*wayDay()}


/* Escape routes stay committed around obstacles instead of alternating local steering angles. A search that finds no way (a dead
   end whose way out lies past its radius) is kept wait of its steps, so none searches every moment, then made again grow times at
   most, each twice as far (its radius and depth); a way found, or the threat or ground changed, and it starts again at its own
   size (a code review, 2026-11-03: a failed one was kept for ever, the fleer standing in the dead end) */
const FLEE_ROUTE={radius:12,depth:24,look:3,rethink:3,cost:.12,wait:30,grow:2};
class FleeRoutes{
  static paths=new WeakMap();
  static clear(a,b){return wayRayOk(a.x,a.y,b.x,b.y,i=>i>=0&&wayOpen(i))}
  static plan(o,threat,k=0){
    const start=wayTile(o),sx=start%MW,sy=Math.floor(start/MW),seen=new Map([[start,{prev:-1,depth:0}]]),q=[start],base=Math.hypot(o.x-threat.x,o.y-threat.y),RAD=FLEE_ROUTE.radius<<k,DEP=FLEE_ROUTE.depth<<k;
    let best=start,score=TILE*.5;
    for(let h=0;h<q.length;h++){
      const k=q[h],x=k%MW,y=Math.floor(k/MW),depth=seen.get(k).depth;
      if(depth>=DEP)continue;
      for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
        if(!dx&&!dy)continue;const nx=x+dx,ny=y+dy,j=ny*MW+nx;
        if(nx<0||ny<0||nx>=MW||ny>=MH||Math.abs(nx-sx)>RAD||Math.abs(ny-sy)>RAD||seen.has(j)||!wayOpen(j))continue;
        if(dx&&dy&&(!wayOpen(y*MW+nx)||!wayOpen(ny*MW+x))||!ledgeOk(k,j))continue;
        const [px,py]=wayCentre(j);if(k===start&&!this.clear(o,{x:px,y:py}))continue;
        seen.set(j,{prev:k,depth:depth+1});q.push(j);
        const value=Math.hypot(px-threat.x,py-threat.y)-base-(depth+1)*TILE*FLEE_ROUTE.cost;
        if(value>score){score=value;best=j}
      }
    }
    const path=[];for(let k=best;k!==start;k=seen.get(k).prev)path.push(k);
    return{path:path.reverse(),at:0,threat:{x:threat.x,y:threat.y},x:o.x,y:o.y,v:WAYV,k,waited:0};
  }
  static step(o,threat,step){
    if(!(step>0)||!Number.isFinite(step)||!Number.isFinite(threat.x)||!Number.isFinite(threat.y)||wayTile(o)<0)return false;
    let r=this.paths.get(o),k=0;
    // (none found: waited out, made again a size larger)
    if(r&&!r.path.length&&++r.waited>=FLEE_ROUTE.wait){k=Math.min(FLEE_ROUTE.grow,r.k+1);this.paths.delete(o);r=null}
    if(r&&(r.v!==WAYV||Math.hypot(o.x-r.x,o.y-r.y)>1||Math.hypot(threat.x-r.threat.x,threat.y-r.threat.y)>FLEE_ROUTE.rethink*TILE)){this.paths.delete(o);r=null}
    if(!r){
      const dx=o.x-threat.x,dy=o.y-threat.y,d=Math.hypot(dx,dy),ux=d?dx/d:1,uy=d?dy/d:0,look=Math.max(step,FLEE_ROUTE.look*TILE);
      if(this.clear(o,{x:o.x+ux*look,y:o.y+uy*look}))return this.move(o,o.x+ux*step,o.y+uy*step);
      r=this.plan(o,threat,k);this.paths.set(o,r);
    }
    let moved=false,left=step;
    for(let n=0;n<64&&left>0&&r.at<r.path.length;n++){
      let end=r.at;while(end+1<r.path.length){const [x,y]=wayCentre(r.path[end+1]);if(!this.clear(o,{x,y}))break;end++}
      const [x,y]=wayCentre(r.path[end]),dx=x-o.x,dy=y-o.y,d=Math.hypot(dx,dy);
      if(d<.001){r.at=end+1;continue}
      const s=Math.min(d,left),nx=o.x+dx/d*s,ny=o.y+dy/d*s;
      if(!this.clear(o,{x:nx,y:ny})){this.paths.delete(o);break}
      this.move(o,nx,ny);moved=true;left-=s;if(s===d)r.at=end+1;
    }
    r.x=o.x;r.y=o.y;if(moved&&r.at>=r.path.length)this.paths.delete(o);return moved;
  }
  static move(o,x,y){const d=Math.hypot(x-o.x,y-o.y);WALKED.set(o,(WALKED.get(o)||0)+d);o.x=x;o.y=y;return d>0}
}
onWorld(()=>{FleeRoutes.paths=new WeakMap()});
