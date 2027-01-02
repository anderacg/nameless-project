'use strict';
/* ---------- placed structures: every holding is a set of buildings, each standing on its own tiles of the grid ---------- */
// t.lots: [{id, k, type, x, y, n, lv, seed, st, plots, grow}]
//   k: what it is for: 'centre' (keep, citadel or hall: its walls are its fortification, wallOf), 'house', an estate key (farm...)
//   (x, y): its top-left tile; it covers n x n tiles (1, 2 or 4); st: 'built' | 'building' | 'ruined'; plots: the field tiles it keeps (farms...); grow: how many of them, the last, a pen grew once the tracks were laid (pensGrow)
// OCC holds for every tile the id of the lot standing on it, or keeping it as a field; 0 when free. Two lots never share a tile.
// A holding is laid out from its centre: houses round it (enough for its people), the buildings of its estates, then its
// fields, herds, mines and docks outside (clear of the town). Its walls are the centre's own: Fortify upgrades it. Every layout is the
// holding's own: the seed varies house kinds, places and orientation.
let OCC=null,lotN=1;const LOT={},EST_TRACKS=new WeakMap();// (EST_TRACKS: each map's estates' tracks, below)
// a world goes in (useWorld): its grid as the world first stood (worldKeep: the holdings' lots are back by then), or empty; the
// estates' tracks the last layout laid on it taken up (tracksUp)
onWorld(m=>{tracksUp(m);const F=m.first;OCC=F?F.occ.slice():new Int32Array(MW*MH);for(const k in LOT)delete LOT[k];lotN=F?F.lotN:1;if(F)for(const t of TOWNS)for(const l of t.lots||[])LOT[l.id]=l});
const occAt=(x,y)=>x<0||y<0||x>=MW||y>=MH?-1:OCC[y*MW+x];
const lotTiles=(l,f)=>{for(let j=0;j<l.n;j++)for(let i=0;i<l.n;i++)f(l.x+i,l.y+j)};
function occMark(l,v,kept){lotTiles(l,(x,y)=>{OCC[y*MW+x]=v});for(const [x,y] of kept?keptPlots(l):l.plots||[])OCC[y*MW+x]=v}
// (its fields as its layout kept them: a pen's grown ones left out, pensGrow)
const keptPlots=l=>(l.plots||[]).slice(0,(l.plots||[]).length-(l.grow||0));
const lotAdd=(t,l)=>Layout.of(t).add(l);// (the old names: Layout add, drop, below)
const lotDrop=(t,l)=>Layout.of(t).drop(l);
// rebuild the grid from every holding's lots (after a load)
// the tiles no building may take: the bandits' camps
// a bandit camp's 2 x 2 tiles (its own, the one right of it and the two behind) and a tile round them; and every holding's centre
// (centreBox), its own centre laid over it: a neighbour laid first keeps off it, its lots and its estates' tracks (a hamlet stands
// just past a holding's reach, worldplace.js genHamlets: an estate's track ran through Brookford's yard), and the ground before its
// gate, 3 tiles across on the gate's row and the one out from it: its way out (Mossdell's was walled in by its own lots)
// (fresh: a world just reset or loaded, its outposts not yet placed or settled: theirs kept by world/outposts.js then)
function occReserve(fresh){if(!fresh&&typeof Outposts!=='undefined')Outposts.reserve();for(const c of CAMP_SPOTS)for(let j=-2;j<=1;j++)for(let i=-1;i<=2;i++)if(!OCC[(c.ty+j)*MW+c.tx+i])OCC[(c.ty+j)*MW+c.tx+i]=-2;
  for(const t of TOWNS){const b=centreBox(t);for(let y=b.y;y<b.y+b.n+2;y++)for(let x=y<b.y+b.n?b.x:t.tx-1;x<(y<b.y+b.n?b.x+b.n:t.tx+2);x++)if(x>=0&&y>=0&&x<MW&&y<MH&&!OCC[y*MW+x])OCC[y*MW+x]=-2;
    // (and its heart, the open ground before its gate: LOT_HEART)
    const h=heartBox(t);if(h)for(let y=h.y;y<h.y+h.h;y++)for(let x=h.x;x<h.x+h.w;x++)if(x>=0&&y>=0&&x<MW&&y<MH&&!OCC[y*MW+x])OCC[y*MW+x]=-2;
    // (a planned castle's ways too, from its gate to its court and on to its keep's door: world/castleplan.js)
    const P=CastlePlan.of(t);if(P)for(const v of P.free)if(!OCC[v])OCC[v]=-2;
    // (and the ground before each of its gates: CastlePlan.front)
    if(P)for(const [x,y] of P.gates||(P.at?[P.at]:[]))for(const v of CastlePlan.front(x,y,P.gates?P.side(x,y):P.f,t))if(v>=0&&!OCC[v])OCC[v]=-2}}
// bandits keep their distance from the estates: no estate's building or field within BANDIT_GAP tiles of a bandit camp or hideout
// (estates avoid the camps and hideouts there are; hideouts are placed after the estates and avoid them, sites.js;
// a camp spot inside a planned city's walls gets no camp, genSites, so it keeps nothing off: 2026-12-08)
const BANDIT_GAP=8;
const banditSpots=()=>[...CAMP_SPOTS.filter(c=>!CityPlan.walls(c.ty*MW+c.tx)),...W.sites.filter(s=>s instanceof Hideout)];
const nearBandits=(x,y,r)=>banditSpots().some(s=>Math.hypot(s.tx-x,s.ty-y)<r);
// is any estate's building or field within r tiles of (tx, ty)
function estateNear(tx,ty,r){for(let y=ty-r;y<=ty+r;y++)for(let x=tx-r;x<=tx+r;x++){const id=occAt(x,y),l=id>0&&LOT[id];if(l&&ESTATES[l.k]&&Math.hypot(x-tx,y-ty)<r)return true}return false}
// a new world: nothing stands anywhere yet
function lotsReset(){roadsToGates();OCC.fill(0);for(const k in LOT)delete LOT[k];TOWNS.forEach(t=>{t.lots=null});occReserve(true)}
// nothing stands on a road: the roads were carved to each holding's own tile, where its centre now stands, so once a map (it is
// the same every game) the road under each centre is taken up, and every road that ran into it is led round its walls to its
// gate, the tile in front of it, by the shortest way that keeps off every centre, water, mountain and ore vein. Other buildings, fields,
// camps and sites are placed off the roads.
const centreBox=t=>{const n=centreN(t);return{x:t.tx-(n>>1),y:t.ty-n+1,n}};
function roadsToGates(){
  if(WM.gated)return;WM.gated=true;
  // (its streets first, each road's last stretch laid along the grid (world/streets.js); never under a saved game's lots that
  // stood before the slot grid: its centre's g, Layout init)
  if(typeof TownStreets!=='undefined'&&!TOWNS.some(t=>t.lots&&t.lots.some(l=>l.k==='centre'&&!l.g)))TownStreets.lay();
  const boxes=TOWNS.map(centreBox),inBox=(x,y)=>boxes.some(b=>x>=b.x&&x<b.x+b.n&&y>=b.y&&y<b.y+b.n);
  TOWNS.forEach((t,ti)=>{const b=boxes[ti],gx=t.tx,gy=b.y+b.n,ends=[];
    for(let y=b.y;y<b.y+b.n;y++)for(let x=b.x;x<b.x+b.n;x++)if(tiles[y*MW+x]===T_ROAD)tiles[y*MW+x]=T_OPEN;
    for(let y=b.y-1;y<=b.y+b.n;y++)for(let x=b.x-1;x<=b.x+b.n;x++){const edge=(x===b.x-1||x===b.x+b.n)!==(y===b.y-1||y===b.y+b.n);if(edge&&tiles[y*MW+x]===T_ROAD&&!(x===gx&&y===gy))ends.push([x,y])}
    if(passable(tiles[gy*MW+gx]))tiles[gy*MW+gx]=T_ROAD;
    for(const [ex,ey] of ends){const prev=new Int32Array(MW*MH).fill(-1),s=ey*MW+ex,e=gy*MW+gx,q=[s];prev[s]=s;let h=0;
      while(h<q.length){const j=q[h++];if(j===e)break;const x=j%MW,y=(j/MW)|0;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy,k=ny*MW+nx;if(nx<1||ny<1||nx>=MW-1||ny>=MH-1||prev[k]>=0||inBox(nx,ny)||!passable(tiles[k])||DEP_AT[k]>=0)continue;prev[k]=j;q.push(k)}}
      if(prev[e]>=0)for(let j=e;j!==s;j=prev[j])tiles[j]=T_ROAD}
    // (an end left a spur in the ring round it, one road beside it at most, its way on taken up under the centre: opened again (but
    // the gate and a crossing's own tiles): Linwell's, a bridge's track stopping at the water by it)
    const X=new Set(WM.crossings.flatMap(c=>[c.i,c.j,...c.tiles])),deg=(x,y)=>{let n=0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)if((i||j)&&tiles[(y+j)*MW+x+i]===T_ROAD)n++;return n};
    for(let more=true;more;){more=false;for(const [ex,ey] of ends){const i=ey*MW+ex;if(tiles[i]===T_ROAD&&!X.has(i)&&!(ex===gx&&ey===gy)&&deg(ex,ey)<=1){tiles[i]=T_OPEN;more=true}}}
  });
}
function occRebuild(){roadsToGates();tracksUp(WM);ROAD_PAINT=null;OCC.fill(0);for(const k in LOT)delete LOT[k];for(const t of TOWNS)if(t.lots){t.lots=t.lots.filter(l=>l.k!=='wall');const c=t.lots.find(l=>l.k==='centre');if(!c||t.tx<c.x||t.tx>=c.x+c.n||t.ty<c.y||t.ty>=c.y+c.n||c.type!==typeFor(t,'centre',Math.random))t.lots=null}// (older layouts are laid out again)
  for(const t of TOWNS)for(const l of t.lots||[]){if(l.st==='ruin')l.st='ruined';// (older saves)
    LOT[l.id]=l;l.town=t.name;occMark(l,l.id,true);lotN=Math.max(lotN,l.id+1)}occReserve(true);RingRoads.lead();for(const t of TOWNS)if(t.lots)Layout.of(t).tracks(true);tracksDone()}
const lotOf=(x,y)=>{const id=occAt(x,y);return id>0?LOT[id]:null};
/* the roads as painted (the owner's play-test 2: "some buildings still on the road"): the tiles within LOT_ROAD px of a road's
   middle as the art draws it, a byte a tile. A road follows its smoothed line, not its tiles (RoadGeometry: the points
   its bands are kept clear round).
   No lot or field stands on one. Made when first asked (the roads led to the gates by then), again for a new world */
const LOT_ROAD=2;
let ROAD_PAINT=null;onWorld(()=>{ROAD_PAINT=null});
function roadPaint(){
  if(ROAD_PAINT)return ROAD_PAINT;const B=ROAD_PAINT=new Uint8Array(MW*MH),r=LOT_ROAD;
  // (a point of the road's middle: the middle of a square the art keeps clear round it)
  const at=(x,y,w,h)=>{const cx=x+(w>>1),cy=y+(h>>1);for(let ty=Math.max(0,Math.floor((cy-r)/TILE));ty<=Math.min(MH-1,Math.floor((cy+r)/TILE));ty++)for(let tx=Math.max(0,Math.floor((cx-r)/TILE));tx<=Math.min(MW-1,Math.floor((cx+r)/TILE));tx++)B[ty*MW+tx]=1};
  new RoadGeometry(false).mark(at);
  for(let i=0;i<MW*MH;i++)if(tiles[i]===T_ROAD)B[i]=1;
  return B}

/* what stands for each part of a holding (the world-map building redesign, stage 3: engine/buildmodels.js's models at the owner's
   scale, PX.MODEL_SIZES: 32 px the smallest building, 64 the big ones, the clusters and the centres, 128 a city's citadel). The
   culture chooses the architecture: the realm the holding was founded under (HOME, which a capture leaves as it was: FAC_CULTURE),
   else its first people's (PX.CULTURE_OF); its owner flies the banners. Its centre by its tier (PX.MODEL_CENTRES: PX.centreModel),
   its houses by its culture and size (HOUSES: a village's and a castle's, a town's and a city's), its estates' buildings
   (ESTATE_LOT: a type or a cluster kind; the culture's own in place of a type, look.swap: the Clans' forge) */
const FAC_CULTURE={vale:'vale',karn:'karn',sylvan:'sylvan',horde:'ashgor',salt:'league'};
const holdingCulture=t=>FAC_CULTURE[HOME[t.name]]||PX.CULTURE_OF[t.races[0]]||'vale';
const LOT_TIER={hamlet:'hamlet',village:'village',fort:'fort',town:'town',city:'city',castle:'castle'};
const HOUSES={vale:{village:['cottage','cottage','townhouse'],town:['townhouse','townhouse','cottage']},
  league:{village:['cottage','townhouse','cottage'],town:['townhouse','townhouse','townhouse']},
  karn:{village:['stonehall','cottage','cottage'],town:['stonehall','townhouse','stonehall']},
  sylvan:{village:['treehouse','cottage','elfhall'],town:['elfhall','treehouse','elfhall']},
  ashgor:{village:['yurt','yurt','hidehall'],town:['hidehall','yurt','hidehall']}};
// (a stable's own yard: its building, how many tiles past its houses' ring it may stand (each in turn: the nearer first; a plot of
// 5 tiles found no room within 4 of a city's wall, Elderglen's), how many past a moat's band it keeps, and the px the land may
// step within its plot (level: its riding field is one flat ground, a bench's face through it buried half of Brookford's; lotStep).
// It keeps a tile off the water where it can (lotAshore: a river is drawn some px over its tiles' edge, into the field's rails))
const STABLE_YARD={on:true,type:'stable',out:[4,8],moat:2,level:2};
/* the barracks' drill ground (the owner, 2027-01-02: "Make sure barracks or military buildings have more area. For example drill area with
   dummy target etc."; gfx/drillground3d.js): every holding that hires soldiers has one, a plot of its own beside the barracks' house,
   which stays as it is. types: its plot, the widest first: the first that finds level dry ground (out, moat, level: as the stable's
   yard, above), before the gate of a walled holding, by the centre of an open one; few: a hamlet's, the small one; a holding with
   room for none keeps the barracks' own small yard alone. New worlds' only: a saved one keeps its lots */
const DRILL_YARD={on:true,types:['drillfield','drillyard','drillpen'],few:['drillpen'],out:[4,8],moat:2,level:2,doors:2};
/* an arena, where the lists are held (the owner, 2027-01-02: "Make sure the arena has its own building or atleast make the castle that has
   arena big enough. Otherwise the arena can be a drill open ground"; gfx/lists3d.js): each holding with lists (HOLDING_TYPES tourney)
   has one of its own, found as the drill ground is and before it, its woods cleared for it (rule); the widest plot first. Room for
   none: they are held on its drill ground (HoldSpots.lists). New worlds' only */
const ARENA_YARD={on:true,types:['arena','arenaring'],out:[4,8,12],moat:2,level:2,doors:2,rule:'town'};
/* a tilt yard, where the joust is ridden (the owner, 2027-01-02: "Add jousting arena and add its mini game as well"; gfx/tiltyard3d.js,
   ui/joust.js): each holding with lists that has the room, found as its arena is and once every other lot stands, so none moves for
   it. No room: no joust there. New worlds' only */
const TILT_YARD={on:true,types:['tiltyard','tiltring'],out:[4,8,12],moat:2,level:2,doors:2,rule:'town'};
// (an open yard, the drill ground, the arena or the tilt yard: no house, nobody's door)
const openYard=l=>DRILL_YARD.types.includes(l.type)||ARENA_YARD.types.includes(l.type)||TILT_YARD.types.includes(l.type);
// (a yard, the stable's too: a house's lot that houses nobody, its walls never drawn round it)
const yardLot=l=>l.k==='house'&&(l.type===STABLE_YARD.type||openYard(l));
// (the px the land steps within an n x n lot at x, y as it is drawn: its level benches, gfx/tileatlas.js atlasHeight, read every
// half tile; the land's own smooth height shows no bench's face (map.js edgeStep reads that one). 0 before the atlas's script is in)
function lotStep(x,y,n){if(typeof atlasHeight!=='function')return 0;const F=atlasHeight(WM),h=TILE/2;let lo=Infinity,hi=-Infinity;
  for(let j=0;j<=2*n;j++)for(let i=0;i<=2*n;i++){const v=F(Math.min(x*TILE+i*h,(x+n)*TILE-1),Math.min(y*TILE+j*h,(y+n)*TILE-1));if(v<lo)lo=v;if(v>hi)hi=v}
  return hi-lo}
// (no tile of water or of a ford beside an n x n lot at x, y, its corners too)
function lotAshore(x,y,n){for(let j=-1;j<=n;j++)for(let i=-1;i<=n;i++){if(i>=0&&i<n&&j>=0&&j<n)continue;const q=tAt(x+i,y+j);if(q===T_WATER||q===T_FORD)return false}return true}
/* a village's mill (the owner, 2026-12-26: "Ok" to "place windmills and watermills in the world (windmills at farm villages,
   watermills at river villages)"; their models stood in no holding). Every rural holding (data/holdings.js rural) that farms has
   one: a lot of its own kind ('mill': it houses nobody, holds no trade and is no estate; a lane leads to it, lotLanes): a watermill
   on its bank where water lies along a free lot's side near its centre (never a brook: LOT_BROOK; its woods cleared for it, as
   a slot's are), its wheel's wall to the water; else a windmill on open ground out by its farm's fields, or past its houses where
   none is free there. Laid once its works stand, so none of them moves for it, before its tracks. MILL_LOT: on · water, wind: its
   building, r (how near and how far it may stand, tiles: a watermill from its centre, a windmill from its farm, or that far past
   its houses' ring), jit (its chance's weight) · water.wood: what a wooded tile in and round a watermill's lot counts, tiles (an
   open bank before a cleared one) · wheel: where a watermill's wheel hangs by its lot's yaw (its model's east wall, its door
   south: engine/buildmodels.js watermill) */
const MILL_LOT={on:true,water:{type:'watermill',r:[2,8],jit:1.2,wood:.5},wind:{type:'windmill',r:[6,10],jit:1.6},wheel:{0:[1,0],2:[0,1],4:[-1,0],6:[0,-1]}};
// (an estate's: the first that finds room, the farm's farmhouse where its farmstead does not)
const ESTATE_LOT={farm:['farmstead','cottage'],pasture:['pasture','barn'],lumber:['lumbershed'],mine:['minehead'],quarry:['crane'],port:['fisherhut'],workshop:['warehouse'],smithy:['smithy'],brewery:['brewery'],granary:['granary'],market:['market']};
// how many people a household is (a house holds 2-4: its model's homes, lotHouseholds; what one house of one tile held before the
// owner's scale), and each centre's own room
const HOUSING={household:10,centre:{yard:10,village:30,fort:20,townhall:50,keep:40,citadel:60}};
// the estates whose buildings stand inside a holding (and its walls); the rest work the land outside
const INNER=['workshop','smithy','brewery','granary','market'];
// a lot's tiles a side: its type's cell or its cluster's (PX.MODEL_SIZES); a city's citadel is a capital's, 128 (buildmodels.js cellOf)
const lotSize=type=>{const S=PX.MODEL_SIZES,c=S.types[type]?S.types[type].cell:S.clusters[type];if(!c)throw new Error('no building '+type);return c/TILE};
const centreOf=t=>PX.MODEL_CENTRES[LOT_TIER[t.kind]];
const centreN=t=>{const c=centreOf(t);return c.capital?128/TILE:lotSize(c.type||c.kind)};
// who built it: mostly the holding's first people, now and then its second
const lotPeople=(t,l)=>t.races.length>1&&l.seed%4===0?t.races[1]:t.races[0];
const typeFor=(t,k,R)=>{const cu=holdingCulture(t);if(k==='centre'){const c=centreOf(t);return c.type||c.kind}
  if(k==='house'){const H=HOUSES[cu]||HOUSES.vale,h=H[t.kind==='town'||t.kind==='city'?'town':'village'];return h[Math.floor(R()*h.length)]}
  if(k==='nook'){const N=LOT_STREET.nooks[t.T.rural?'rural':'town'];return N[Math.floor(R()*N.length)]}
  return estateTypes(t,k)[0]};
const estateTypes=(t,k)=>{const L=PX.MODEL_LOOK[holdingCulture(t)];return (k==='port'&&isHarbour(t)?[HARBOUR.store,...ESTATE_LOT.port]:ESTATE_LOT[k]).map(e=>L&&L.swap[e]||e)};
/* HARBOUR (the owner's go, 2026-12-26: "a stone quay with a crane, a warehouse, mooring posts and a moored trade ship, and keep the
   small jetty for villages"): a port of these kinds of holding is a harbour (a castle's too, 2026-12-28: a League port castle had a village's jetty): its
   port's building a warehouse (store, new worlds'; a fisher's hut where a warehouse finds no room: a port city went without a port),
   its pier a stone quay half px either side of its middle with its crane (gfx/harbor3d.js HarborModel3D quay), a cog moored at it
   from level cog (any other port: 3; gfx/structures.js estateBoats). Its pier's length, its dock and its boats' places stay a
   pier's */
const HARBOUR={kinds:['city','town','castle'],store:'warehouse',half:5,cog:2};
const isHarbour=t=>HARBOUR.kinds.includes(t.kind);
/* the model a lot is drawn from (engine/buildmodels.js): its centre's by its holding's tier (with its walls, wallOf), a type's
   (PX.buildingModel) or a cluster's (PX.clusterModel); its culture, people, seed, facing (l.yaw), land (lotEnv) and level (an
   estate's); and the detail kit's (buildmodels.js PX.detailKit) rank (LOT_RANK) and look number (lotVary). Without snow: the
   drawing adds it (structures.js lotModel) */
function lotSpec(t,l){const o={culture:holdingCulture(t),people:lotPeople(t,l),seed:l.seed,yaw:l.k==='centre'?0:l.yaw!=null?l.yaw:(l.yaw=lotYaw(t,l)),env:lotEnv(t,l)};
  // (its own walls drawn round it on the map (world/townwalls.js TownWall): none of its centre's own (ring; the owner, 2026-12-07:
  // "remove the wall that embeded in the holding buildings sprites": a keep's or a citadel's curtain stood within the ring)
  if(l.k==='centre')return Object.assign(o,{tier:LOT_TIER[t.kind],fort:wallOf(t)},typeof TOWN_WALL!=='undefined'&&TOWN_WALL.on&&wallOf(t)>0?{ring:true}:null);
  if(ESTATES[l.k])o.lv=l.lv;o.rank=LOT_RANK[t.kind]|0;o.vary=lotVary(t,l);return Object.assign(o,PX.MODEL_SIZES.types[l.type]?{type:l.type}:{kind:l.type})}
// the detail kit's rank of a holding's buildings (the owner, 2026-12-09: "improve the holding building styles and details"): 0 the
// country, 1 a town, 2 a city or a castle (more cross-gables, dormers and porches, a city's slate roofs)
const LOT_RANK={hamlet:0,village:0,fort:0,town:1,city:2,castle:2};
/* a lot's look number (its roof's colour, its framing and its windows): from its seed, the next free one while a lot before it in
   its holding's list, LOT_VARY.near tiles or less away, has it, so neighbours are never alike; the same however late it is asked.
   Kept on the lot (l._vary, never saved) */
const LOT_VARY={near:1};
function lotVary(t,l){if(l._vary!=null)return l._vary;const L=t.lots||[],n=PX.BUILD_DETAIL?PX.BUILD_DETAIL.vary:6,i=L.indexOf(l),r=LOT_VARY.near,
    near=q=>q.k!=='centre'&&q.x<=l.x+l.n+r&&q.x+q.n>=l.x-r&&q.y<=l.y+l.n+r&&q.y+q.n>=l.y-r,used=new Set();
  for(const q of i<0?L:L.slice(0,i))if(q!==l&&near(q))used.add(lotVary(t,q));
  let v=(l.seed>>>0)%n;for(let k=0;k<n&&used.has(v);k++)v=(v+1)%n;return l._vary=v}
// the households a house holds: its model's homes (PX.MODEL_SIZES dwellings: a cottage 2, a townhouse 3, a stone hall 4), kept on it
function lotHouseholds(t,l){if(l._hh!=null)return l._hh;const s=lotSpec(t,l),q=s.kind?PX.clusterModelSpec(s):PX.buildingModelSpec(s);
  return l._hh=q.dwellings.filter(d=>d.role==='home').reduce((a,d)=>a+d.dwellings,0)}
/* the land a lot stands in, for its model's make (env): its climate's (the desert's adobe, the swamp's mud and stilts, the frost's),
   else its holding's landscape (LAND_ENV; the Vale builds for each: the forest march, the highland, the coast): on the shore (open
   water, not a river, within shore tiles) or a port, coast; hills and mountains a hill share of the tiles within r, or its height
   past high (WM.elev), highland; woods a wood share, forest; else the grass. The land as it lay before the estates' tracks and the
   roads led round the walls (their tiles as they were: EST_TRACKS, RING_ROADS), so a loaded game, its ways laid again, reads the same
   (2027-01-01: two hill tiles under a ring road, and Highmoor's highland castle came back from a save in the grassland's make). Kept
   on the holding (t._env) */
const LAND_ENV={r:6,shore:2,hill:.22,high:170,wood:.3};
// (the tiles the estates' tracks were laid over, and what each was (EST_TRACKS): i -> its kind before; and a tile's kind as it was:
// what a lot's land, its facing and a pasture's herd are reckoned by, the same whatever was laid after)
const trackWas=()=>{const was=new Map();for(const q of EST_TRACKS.get(WM)||[])q.laid.forEach((i,j)=>{if(!was.has(i))was.set(i,q.was[j])});return was};
const kindWas=(was,x,y)=>x>=0&&x<MW&&was.has(y*MW+x)?was.get(y*MW+x):tAt(x,y);
function holdingEnv(t){if(t._env)return t._env;const E=LAND_ENV,r=E.r,was=trackWas(),s=RING_ROADS.get(WM);if(s)for(let j=s.laid.length-1;j>=0;j--)was.set(s.laid[j],s.was[j]);let n=0,hill=0,wood=0,sea=false;
  for(let y=t.ty-r;y<=t.ty+r;y++)for(let x=t.tx-r;x<=t.tx+r;x++){if(x<0||y<0||x>=MW||y>=MH)continue;const k=was.has(y*MW+x)?was.get(y*MW+x):tiles[y*MW+x];n++;if(k===T_HILL||k===T_MOUNT)hill++;else if(k===T_FOREST)wood++;
    else if(k===T_WATER&&!(WM.river[y*MW+x]&3)&&Math.abs(x-t.tx)<=E.shore+1&&Math.abs(y-t.ty)<=E.shore+1)sea=true}
  return t._env=sea||t.style==='port'?'coast':hill>=n*E.hill||WM.elev[t.ty*MW+t.tx]>=E.high?'highland':wood>=n*E.wood?'forest':'grass'}
const lotEnv=(t,l)=>{const c=climAt((l.x+l.n/2)*TILE,(l.y+l.n/2)*TILE);return c==='grass'?holdingEnv(t):c};
/* which way a lot faces (the owner's: each to its street; PX.MODEL_YAWS: S 0, W 2, N 4, E 6): its nearest road or track (a road
   tile) within LOT_FACE tiles of it, else its holding's gate; a port its pier's water; the centre straight on. An outer estate
   turns to the track laid to it (estTrack). A mine or a quarry turns its back to the rock instead (rockYaw). Kept on the lot
   (l.yaw: saved) */
const LOT_FACE=6,LOT_ROCK={r:3,pull:3};
const faceTo=(l,px,py)=>{const dx=px-(l.x+l.n/2),dy=py-(l.y+l.n/2);return Math.abs(dx)>Math.abs(dy)?(dx>0?6:2):dy<0?4:0};
// (the same with ground before its door: where the middle of that side looks onto water or rock, the side nearest it that does not
// (Coldforge's windmill's door stood in the river its road crosses, 2026-12-31); all alike: that side)
const FACE_WAY={0:[0,1],2:[-1,0],4:[0,-1],6:[1,0]};
function faceDry(l,px,py){const n=l.n,m=(n-1)/2,dx=px-(l.x+n/2),dy=py-(l.y+n/2),f=faceTo(l,px,py),
  dry=y=>{const [a,b]=FACE_WAY[y];for(let s=Math.floor(m);s<=Math.ceil(m);s++)if(!passable(tAt(a?(a>0?l.x+n:l.x-1):l.x+s,b?(b>0?l.y+n:l.y-1):l.y+s)))return false;return true};
  if(dry(f))return f;let best=f,bd=-1e9;for(const y of [0,2,4,6]){const [a,b]=FACE_WAY[y],d=a*dx+b*dy;if(d>bd&&dry(y)){bd=d;best=y}}return best}
// (a mine's or a quarry's back to the rock (ESTATE_LAND face): its way away from the hills and peaks within LOT_ROCK.r tiles of it,
// their pull summed (tiles), as the land lay before the estates' tracks; null: not such a work, or no side pulls LOT_ROCK.pull (rock
// all round, or none): it faces its way as the others do)
function rockYaw(l){
  if(!(ESTATE_LAND[l.k]&&ESTATE_LAND[l.k].face))return null;const n=l.n,cx=l.x+n/2,cy=l.y+n/2,r=LOT_ROCK.r,was=trackWas();let ax=0,ay=0;
  for(let y=l.y-r;y<l.y+n+r;y++)for(let x=l.x-r;x<l.x+n+r;x++){const g=kindWas(was,x,y);if(g===T_HILL||g===T_MOUNT){ax+=x+.5-cx;ay+=y+.5-cy}}
  return Math.hypot(ax,ay)>=LOT_ROCK.pull?faceDry(l,cx-ax,cy-ay):null}
function lotYaw(t,l){if(l.k==='centre')return 0;const n=l.n,cx=l.x+n/2,cy=l.y+n/2;
  if(l.k==='port'){const w=pierWater(l.x,l.y,n);if(w>=0)return faceTo(l,w%MW+.5,(w-w%MW)/MW+.5)}
  const ry=rockYaw(l);if(ry!=null)return ry;
  let best=null,bd=1e9;for(let y=l.y-LOT_FACE;y<l.y+n+LOT_FACE;y++)for(let x=l.x-LOT_FACE;x<l.x+n+LOT_FACE;x++){if(tAt(x,y)!==T_ROAD)continue;const d=Math.hypot(x+.5-cx,y+.5-cy);if(d<bd){bd=d;best=[x+.5,y+.5]}}
  return best?faceDry(l,best[0],best[1]):faceDry(l,t.tx+.5,t.ty+1.5)}

/* where a lot may stand */
// the ground each kind needs under it: open ground (or hills) for most; forest for the woodcutter; rock for mines and quarries (most
// of its tiles on a hill or beside a mountain, data/economy.js ESTATE_LAND: landFits; the rest open or wooded); the shore for a
// port. Never water, mountains or roads, never on another lot, never beyond its holding's land. What its land must hold round it:
// landFits
const lotGround={
  open:(x,y)=>{const g=tAt(x,y);return g===T_OPEN||g===T_HILL},
  forest:(x,y)=>{const g=tAt(x,y);return g===T_FOREST||g===T_OPEN},
  town:(x,y)=>{const g=tAt(x,y);return g===T_OPEN||g===T_HILL||g===T_FOREST},// (a holding's own slots, LOT_GRID: its woods cleared)
  rock:(x,y)=>{const g=tAt(x,y);return g===T_HILL||g===T_OPEN||g===T_FOREST},
  shore:(x,y)=>tAt(x,y)===T_OPEN||tAt(x,y)===T_FOREST
};
/* the water a port estate's pier runs out over (the owner's play-test, 2026-10-22: "port should spawn only at a huge river; cannot
   spawn by a small pond, small lake or oasis"): from its building's front tile, the first water beside it as structures.js pierOf
   looks (south, east, west, north), the tile, or -1; it must be a fishing pier's water (worldplace.js portWater: a lake, a river 2
   wide or more; never a pond, an oasis or a stream), and a port town's harbour water (the sea, an inland sea or a big lake, a
   navigable or great river). A building of n x n tiles at (x, y) (n given): from each of its tiles round its edge, its front
   middle first (pierSpot: {tx, ty, w, dir}, the tile, its water and which way it lies) */
function pierSpot(x,y,n){const T=[[x+(n>>1),y+n-1]];for(let j=n-1;j>=0;j--)for(let i=0;i<n;i++)if(i!==n>>1||j!==n-1)T.push([x+i,y+j]);
  for(const [tx,ty] of T)for(const [a,b,dir] of [[0,1,'s'],[1,0,'e'],[-1,0,'w'],[0,-1,'n']]){const X=tx+a,Y=ty+b;if(X>=x&&X<x+n&&Y>=y&&Y<y+n)continue;if(tAt(X,Y)===T_WATER)return{tx,ty,w:Y*MW+X,dir}}
  return null}
const pierWater=(x,y,n)=>{const s=pierSpot(x,y,n||1);return s?s.w:-1};
function pierOk(t,x,y,n){const w=pierWater(x,y,n);return w>=0&&portWater(WM)[w]>=(t.style==='port'?2:1)}
/* no lot stands on a brook (worldgen.js genBrook) nor LOT_BROOK tiles from one, no field on one (the owner's play-test, 2026-10-22:
   "small streams should not cross a holding or an estate"; the generator cut those through a holding's ring: genHoldBrooks) */
const LOT_BROOK=1;
function brookAt(x,y){return x>=0&&y>=0&&x<MW&&y<MH&&genBrook(WM,y*MW+x)}
const nearT=(x,y,type,r)=>{for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(tAt(x+i,y+j)===type)return true;return false};
const groundOf=k=>ESTATES[k].ground||'open';
// (the wooded tiles in and round an n x n lot at (x, y); is a tile at the rock: a hill, or beside a mountain)
const woods=(x,y,n)=>{let f=0;for(let j=-1;j<=n;j++)for(let i=-1;i<=n;i++)if(tAt(x+i,y+j)===T_FOREST)f++;return f};
const atRock=(x,y)=>tAt(x,y)===T_HILL||nearT(x,y,T_MOUNT,1);
// (fertile ground, FERTILE: anywhere but the desert's dry sand; there, moist enough, or by water: an oasis, a river)
const fertileAt=(x,y)=>{const i=y*MW+x;return CLIMS[climate[i]]!=='desert'||WM.moist[i]>=FERTILE.moist||nearT(x,y,T_WATER,FERTILE.water)};
// (an ore vein of holding t's land (resources.js resOf: its own, or within RES_RANGE of it) within r tiles of an n x n lot at (x, y))
function oreNear(t,x,y,n,r){
  for(let j=y-r;j<y+n+r;j++)for(let i=x-r;i<x+n+r;i++){const d=i>=0&&j>=0&&i<MW&&j<MH&&DEP_AT[j*MW+i]>=0&&DEPOSITS[DEP_AT[j*MW+i]];
    if(d&&d.kind==='ore'&&(d.home===t.name||Math.hypot(d.tx-t.tx,d.ty-t.ty)<=RES_RANGE))return true}
  return false}
/* what a place of work needs of its land, its building of n x n tiles at (x, y) (data/economy.js ESTATE_LAND): fertile tiles, woods
   in and round it, its tiles at the rock, its holding's ore near, water for a pier */
function landFits(t,x,y,n,k){
  const L=ESTATE_LAND[k];if(!L)return true;let rock=0;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){if(L.fertile&&!fertileAt(x+i,y+j))return false;if(atRock(x+i,y+j))rock++}
  return !(L.rock&&rock<L.rock*n*n||L.wood&&woods(x,y,n)<L.wood*(n+2)*(n+2)||L.ore&&!oreNear(t,x,y,n,L.ore)||L.pier&&!pierOk(t,x,y,n))}
/* where a holding's people walk (the owner's play-test 3: "estates spawn on the opposite side of the holdings, separated by a
   river; workers cannot cross"): the ground walked to from its gate within LOT_WALK tiles (worldplace.js placeWalk: 4 ways over
   walkable ground, fords and bridges, and ferries), and of it its own bank (no crossing taken). Every lot and field of it stands on
   ground walked to (lotWalks: lotSpot, placeOk; fieldsFor), a building's door not far round (its steps from the gate at most
   PLACE_HOLD.round[0] times the straight way's, 4 ways, and round[1], and twice the straight line's and 2: the owner's, the
   workers' walk never much longer for a river), never on a crossing's end nor beside it (the way onto it: xEnds), its own bank first (lotSpot: across a crossing a spot counts LOT_BANK tiles
   farther). Kept by holding (and the crossings' ends), made afresh for a new world */
const LOT_WALK=28,LOT_BANK=4,LOT_SEA=40;
// (a lot on the sea's shore: beside water of the sea round the world's edge, ships.js seaIds; a port town's pier keeps to it, LOT_SEA
// dearer elsewhere, so its ships sail the sea and not a pond's water that happens to lie as near)
const seaShore=(x,y,n)=>{const id=waterIds(),S=seaIds();for(let j=0;j<n;j++)for(let i=0;i<n;i++)for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+i+a,Y=y+j+b;if(X>=0&&Y>=0&&X<MW&&Y<MH&&S.has(id[Y*MW+X]))return true}return false};
let WALKS=new WeakMap(),XENDS=null;onWorld(()=>{WALKS=new WeakMap();XENDS=null});
const xEnds=()=>{if(XENDS)return XENDS;XENDS=new Set();for(const c of WM.crossings)for(const i of [c.i,c.j,...c.tiles]){const x=i%MW,y=(i-x)/MW;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)XENDS.add((y+b)*MW+x+a)}return XENDS};
function lotWalk(t){
  let w=WALKS.get(t);if(w)return w;const g=(t.ty+1)*MW+t.tx,s=passable(tiles[g])?g:t.ty*MW+t.tx;
  // (on foot: no ferry, as its workers go (router.js: a ferry a part of a day; Wardhurst's quarry stood over a ferry from it, its
  // quarrymen 60 tiles round the lake))
  WALKS.set(t,w={all:placeWalk(WM,s,LOT_WALK,false,null,true),own:placeWalk(WM,s,LOT_WALK,true)});return w}
const walkTo=(t,x,y)=>placeWalkAt(lotWalk(t).all,x,y)&&!xEnds().has(y*MW+x);
const ownBank=(t,x,y)=>placeWalkAt(lotWalk(t).own,x,y);
function lotWalks(t,x,y,n){
  for(let j=0;j<n;j++)for(let i=0;i<n;i++)if(!walkTo(t,x+i,y+j))return false;
  const w=lotWalk(t).all,dx=x+(n>>1)-w.x0-LOT_WALK,dy=y+n-1-w.y0-LOT_WALK;
  const d=placeWalkSteps(w,x+(n>>1),y+n-1);return d<=PLACE_HOLD.round[0]*(Math.abs(dx)+Math.abs(dy))+PLACE_HOLD.round[1]&&d<=2*Math.hypot(dx,dy)+2}
/* the slot grid (the owner, 2026-12-07: "fix the building slot to attach to the grid and all components or objects should be in
   grid and make sure it looks compact in grid"). A holding's own buildings (its houses and inner works: gap 'row') stand in
   slots, so they line up with its centre in rows and columns:
   - cell: a slot's width, tiles, counted from its centre's west side;
   - rows: its rows' pitch, tiles: a row of buildings and the lane before their doors (3: a lane a tile deep). A building's
     front row is a whole pitch from its centre's (a 64 px one stands back over the lane behind it);
   - lane: the tiles right behind a building and before its door hold no other;
   - join: off a slot's score for each building it would stand side by side with (a row is filled before another is begun);
     road: for a road beside it (LOT_STREET.front before the grid: 3); jit: its chance, a tie's breaker (1.6 and .8 before);
   - far: what a tile east or west counts for a holding along its road (LOT_FORMS street: a long town, as its road runs);
   - round: what each tile its folk walk round to it costs (over a brook's bridge, round a pond: its near side is filled first);
   - out: its works outside stand on the cells too, where their land gives one (estateSpot; a port town's pier where its shore does);
   - its ground: grass, a hill or its own woods, which it clears (lotGround.town; open ground and hills only before);
   - nook: its small things stand beside a building on its front row (nookSpot), a road by them that much nearer;
   - hand: how far from its centre you may place one by hand, tiles (placeOk: 10 before the grid, when any free ground would do; a
     packed town's free slots lie farther out, a brewery's or a market's 4 x 4 most of all). Its free slots are shown as you place
     (placeSlots, gfx/structures.js drawPlace).
   Its heart is whole cells wide, its centre's width or wider by a cell a side, and a lane, a row and a lane deep (heartBox). Its roads come in as streets along the
   grid (world/streets.js). on false: as before the grid */
const LOT_GRID={on:true,cell:2,rows:3,lane:true,join:2,road:1.5,jit:.2,far:.6,round:.5,out:true,nook:{road:1.5},hand:14};
const gridOn=(t,x,y,n)=>{const b=centreBox(t);return !((x-b.x)%LOT_GRID.cell)&&!((y+n-1-t.ty)%LOT_GRID.rows)};
const lotBuilt=o=>!!o&&o.n>1&&(o.k==='house'||o.k==='dwelling'||o.k==='centre'||INNER.includes(o.k));
// (the buildings an n x n lot at x, y would stand side by side with, on its front row)
const lotJoins=(x,y,n)=>[x-1,x+n].filter(X=>{const id=occAt(X,y+n-1),o=id>0&&LOT[id];return lotBuilt(o)&&o.k!=='centre'&&o.y+o.n===y+n}).length;
// may an n x n lot stand at (x, y) for holding t? rule: the ground under it (lotGround), or a place of work's key (its ground, and
// what its land holds: landFits); gap: keep a free tile between it and other buildings
function lotFits(t,x,y,n,rule,gap){
  if(rule==='open'&&gap==='row'&&LOT_GRID.on)rule='town';
  const E=ESTATES[rule],ti=TOWNS.indexOf(t),okg=lotGround[E?groundOf(rule):rule]||lotGround.open,RB=roadPaint();
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const X=x+i,Y=y+j;if(X<1||Y<1||X>=MW-1||Y>=MH-1||OCC[Y*MW+X]||RB[Y*MW+X]||!okg(X,Y))return false;
    const L=LAND[Y*MW+X];if(L>=0&&L!==ti)return false}
  // a free tile between it and any other building or place of work (the town's own, gap 'row', its houses and the workshops,
  // smithies, breweries, granaries and markets among them, may stand side by side in its streets; never against the centre)
  if(gap)for(let j=-1;j<=n;j++)for(let i=-1;i<=n;i++){if(i>=0&&i<n&&j>=0&&j<n)continue;const id=occAt(x+i,y+j),o=id>0&&LOT[id];if(o&&!(gap==='row'&&(o.k==='house'||o.k==='dwelling'||o.k==='nook'||INNER.includes(o.k)))&&!(o.plots||[]).some(p=>p[0]===x+i&&p[1]===y+j))return false}
  // (the slot grid's lanes: no building right behind another or before its door, LOT_GRID.lane; its door on dry ground it can
  // be walked to: Brinewatch's smithy, its door on the bay)
  if(gap==='row'&&n>1&&LOT_GRID.on&&LOT_GRID.lane){for(let i=0;i<n;i++)for(const Y of [y-1,y+n]){const id=occAt(x+i,Y);if(id>0&&lotBuilt(LOT[id]))return false}
    const g=tAt(x+(n>>1),y+n);if(g===T_WATER||g===T_FORD||g===T_MOUNT)return false}
  // (a walled holding's own: on its centre's bank, room for its wall between it and the water, lotDry)
  if(gap==='row'&&lotDry(t)&&!lotBank(t,x,y,n))return false;
  // a house cleared in the woods: two wooded tiles in and round it; a place of work: what its land holds (landFits)
  if(rule==='forest'&&woods(x,y,n)<2||E&&!landFits(t,x,y,n,rule))return false;
  for(let j=-LOT_BROOK;j<n+LOT_BROOK;j++)for(let i=-LOT_BROOK;i<n+LOT_BROOK;i++)if(brookAt(x+i,y+j))return false;
  return true;
}
/* (a walled holding's buildings by the water (the owner, 2026-12-10, of Brinewatch's wall across its inlet: "wall should never
   cross the rivers"; world/townwalls.js TOWN_WALL.dryOnly): each of its own (its houses, its inner works, their small things)
   on its centre's bank (ownBank: walked to with no crossing taken), within its dry box (lotDryBox), so its wall stands on dry
   land round them all; the water outside it. A planned one's: its plan's slots as they are, its curtain's line dry already
   (world/castleplan.js CastlePlan#cost). Its works outside as before) */
const lotDry=t=>typeof TOWN_WALL!=='undefined'&&TOWN_WALL.dryOnly&&wallOf(t)>0;
function lotBank(t,x,y,n){if(CastlePlan.of(t))return true;const b=lotDryBox(t);if(x<b.x0||y<b.y0||x+n-1>b.x1||y+n-1>b.y1)return false;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++)if(!ownBank(t,x+i,y+j))return false;
  return true}
/* (a walled holding's dry box: grown from its centre's a tile a side at a time, each side while the room past it for a yard and
   its wall (TOWN_WALL.pad and a tile) holds no water nor a ford (but a pond's, TOWN_WALL.dry.pool tiles at most: lotPool),
   SETTLEMENT.size tiles a side at most; the tiles its own buildings may stand on, its ring round them on dry land. The water
   never moves: kept a holding (lotBoxes)) */
const lotBoxes=new WeakMap();
function lotDryBox(t){const k=t.tx+','+t.ty,o=lotBoxes.get(t);if(o&&o.k===k)return o.b;const c=centreBox(t),[pn,pe,ps,pw]=TOWN_WALL.pad,P=[pn,pe,ps,pw],most=SETTLEMENT.size[t.kind]||30,
    wet=(x0,y0,x1,y1)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){if(x<1||y<1||x>=MW-1||y>=MH-1)return true;const q=tiles[y*MW+x];if((q===T_WATER||q===T_FORD)&&!lotPool(y*MW+x))return true}return false};
  const b={x0:c.x,y0:c.y,x1:c.x+c.n-1,y1:c.y+c.n-1},go=[1,1,1,1];
  for(let more=true;more;){more=false;for(let s=0;s<4;s++){if(!go[s])continue;const d=P[s]+2,q=s===0?[b.x0-P[3]-1,b.y0-d,b.x1+P[1]+1,b.y0-d]:s===1?[b.x1+d,b.y0-P[0]-1,b.x1+d,b.y1+P[2]+1]:s===2?[b.x0-P[3]-1,b.y1+d,b.x1+P[1]+1,b.y1+d]:[b.x0-d,b.y0-P[0]-1,b.x0-d,b.y1+P[2]+1];
      if((s&1?b.x1-b.x0:b.y1-b.y0)+1>=most||wet(...q)){go[s]=0;continue}if(s===0)b.y0--;else if(s===1)b.x1++;else if(s===2)b.y1++;else b.x0--;more=true}}
  lotBoxes.set(t,{k,b});return b}
// (water tile v one of a pond's: its body TOWN_WALL.dry.pool tiles at most, side by side)
function lotPool(v){const N=TOWN_WALL.dry.pool,seen=new Set([v]),q=[v],wet=i=>tiles[i]===T_WATER||tiles[i]===T_FORD;
  for(let a=0;a<q.length;a++){const i=q[a],x=i%MW;for(const j of [x>0?i-1:-1,x<MW-1?i+1:-1,i-MW,i+MW])if(j>=0&&j<MW*MH&&!seen.has(j)&&wet(j)){if(q.length>=N)return false;seen.add(j);q.push(j)}}
  return true}
// the best free place for an n x n lot between rmin and rmax tiles of the middle of the holding's centre (a 64 or 128 px
// centre's: the town rings it, centreMid), or of its own tile (o.gate: an outer work, its workers' way from the gate): near, by a
// little chance, and
// (if box is given) outside it (outer works keep clear of the walls) or inside it. An outer work (an estate from 3 tiles
// out) with no place within rmax looks on out to LOT_FAR[0] tiles, its door at most LOT_FAR[1] steps from the gate
// (4 ways: its workers home on time; the owner's play-test 4: Redspire's lumber camp, its woods past 12 tiles along its own bank)
const LOT_FAR=[18,22];
/* its streets (the owner, 2026-11-06: "the buildings actually connected to the road, if there's a lot of space the smaller ones"):
   a house drawn to the road (front: off its score within 1 tile of a road as painted, half within 2), the gaps along its streets
   filled with small things a tile each (nook: a stall, a cart, a woodpile...; per kind, by the road only), and a lane trodden from
   each door that stands back from the road to it (lane: up to max tiles round the lots, drawn as worn ground, gfx/worldart.js);
   every lot on a yard of worn earth a little wider than it (yard: pad px round it), the land's own dirt there, so a cluster's
   ground between its buildings and a house's way to the road are one trodden ground, fading into the land at its rim */
const LOT_STREET={front:3,nook:{hamlet:1,village:3,fort:2,town:6,city:8,castle:3},nooks:{rural:['woodpile','cart','haystack','woodpile','barrels'],town:['stall','stall','cart','crates','barrels','crates']},
  lane:{max:12,step:2,r:4,amt:.8,on:10,wander:2},yard:{pad:7,amt:.8,lean:4}};
// (a lot's door: the tile before the middle of its face, by its facing: S 0, W 2, N 4, E 6)
const lotDoor=l=>{const n=l.n,h=n>>1,y=l.yaw|0;return y===2?[l.x-1,l.y+h]:y===4?[l.x+h,l.y-1]:y===6?[l.x+n,l.y+h]:[l.x+h,l.y+n]};
// (the lanes of holding t: from each house's and inner work's door standing back from the road (near(x, y): the road as drawn nearest
// a pixel, [px, py, d], gfx/worldart.js artRoadNear), from its front (else a side, else its back), the shortest way over free land, round every lot and field, to a tile the road
// passes through, LOT_STREET.lane.max tiles at most, and on to the road; each a list of points (px), from its door's face)
// (a tile kept clear, a street's or its heart's (OCC -2), is free ground to it: it counted as taken, so a house whose door opens
//  on its street was led round from its back, 12 tiles to another road (the owner, 2026-12-25: "recheck all the roads and path in
//  towns"). o: max, the tiles it may run; all, every building's (its works outside too); heart, its heart's ground a way as a road is;
//  join, a lane laid before it a way too (they gather into back streets).
//  An estate's lane may cross its own plots: the farmer's way through his field)
// (a lane's steps: the 4 ways and the diagonals, a diagonal only between two free tiles; its corners cut twice, Chaikin's way, its
// ends kept, three times: a bend, never a right angle)
const LANE_STEPS=[[0,1],[1,0],[-1,0],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
const laneSoft=p=>{
  // (first a point where it turns back on itself dropped, the way cut straight across)
  for(let j=1;j<p.length-1;){const u=[p[j][0]-p[j-1][0],p[j][1]-p[j-1][1]],v=[p[j+1][0]-p[j][0],p[j+1][1]-p[j][1]],m=Math.hypot(...u)*Math.hypot(...v);if(m&&(u[0]*v[0]+u[1]*v[1])/m<-.2)p.splice(j,1);else j++}
  for(let k=0;k<3;k++){if(p.length<3)break;const o=[p[0]];for(let j=1;j<p.length;j++){const [a,b]=p[j-1],[c,d]=p[j];if(j>1)o.push([a*.75+c*.25,b*.75+d*.25]);if(j<p.length-1)o.push([a*.25+c*.75,b*.25+d*.75])}o.push(p[p.length-1]);p=o}
  // (and a wander of a pixel or two across it, none at its ends: trodden, never ruled)
  const W=LOT_STREET.lane.wander;return p.map(([x,y],j)=>{if(!j||j===p.length-1)return[x,y];const a=p[j-1],b=p[j+1],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1,w=(Math.sin(x*.21+y*.17)+Math.sin(x*.07-y*.11))*W*.5*Math.min(1,j/8,(p.length-1-j)/8);return[x-dy/L*w,y+dx/L*w]})};
function lotLanes(t,near,o={}){const M=o.max||LOT_STREET.lane.max,on=LOT_STREET.lane.on,out=[],laid=o.join?new Set():null,h=o.heart&&heartBox(t),inH=(x,y)=>h&&x>=h.x&&x<h.x+h.w&&y>=h.y&&y<h.y+h.h;
  const c=i=>[(i%MW+.5)*TILE,((i-i%MW)/MW+.5)*TILE],free=([x,y])=>x>=0&&y>=0&&x<MW&&y<MH&&!(OCC[y*MW+x]>0)&&passable(tiles[y*MW+x]);
  for(const l of t.lots||[]){if(l.st==='ruined'||l.k==='nook'||l.k==='centre'||!(o.all||l.k==='house'||l.k==='dwelling'||INNER.includes(l.k)))continue;
    // (its front, else a side, else its back: the first face with free ground before it, else with a plot of its own)
    const mine=j=>OCC[j]===l.id&&!(j%MW>=l.x&&j%MW<l.x+l.n&&(j-j%MW)/MW>=l.y&&(j-j%MW)/MW<l.y+l.n);
    const yw0=l.yaw|0,F=[yw0,(yw0+2)%8,(yw0+6)%8,(yw0+4)%8].map(yaw=>({yaw,d:lotDoor({x:l.x,y:l.y,n:l.n,yaw})})),face=F.find(o=>free(o.d))||F.find(o=>mine(o.d[1]*MW+o.d[0])&&passable(tiles[o.d[1]*MW+o.d[0]]));if(!face)continue;
    const d0=face.d[1]*MW+face.d[0];if(near(...c(d0))[2]<=on||inH(...face.d))continue;
    const yw=face.yaw,f=yw===2?[l.x*TILE,(l.y+l.n/2)*TILE]:yw===4?[(l.x+l.n/2)*TILE,l.y*TILE]:yw===6?[(l.x+l.n)*TILE,(l.y+l.n/2)*TILE]:[(l.x+l.n/2)*TILE,(l.y+l.n)*TILE];
    if(laid&&laid.has(d0)){out.push([f,c(d0)]);continue}
    const from=new Map([[d0,-1]]);let q=[d0],end=-1;
    for(let s=0;s<M&&q.length&&end<0;s++){const nq=[];for(const i of q){const x=i%MW,y=(i-x)/MW;for(const [a,b] of LANE_STEPS){const X=x+a,Y=y+b,j=Y*MW+X;if(X<0||Y<0||X>=MW||Y>=MH||from.has(j)||OCC[j]>0&&!mine(j)||!passable(tiles[j])||brookAt(X,Y)||a&&b&&(OCC[y*MW+X]>0||OCC[Y*MW+x]>0))continue;
      from.set(j,i);if(near(...c(j))[2]<=TILE*.6||inH(X,Y)||laid&&laid.has(j)){end=j;break}nq.push(j)}if(end>=0)break}q=nq}
    if(end<0)continue;let p=[];for(let i=end;i>=0;i=from.get(i)){p.push(c(i));if(laid)laid.add(i)}p.reverse();const r=near(...p[p.length-1]);if(r[2]<=TILE*1.2)p.push([r[0],r[1]]);
    p.unshift(f);out.push(laneSoft(p))}
  return out}
// (how near the road as painted lies to an n x n lot at x, y: tiles off its edge, 0 beside it; 9 none within 2)
function lotRoadBy(x,y,n){const RB=roadPaint();let b=9;for(let j=-2;j<n+2;j++)for(let i=-2;i<n+2;i++){if(i>=0&&i<n&&j>=0&&j<n)continue;const X=x+i,Y=y+j;if(X<0||Y<0||X>=MW||Y>=MH||!RB[Y*MW+X])continue;b=Math.min(b,Math.max(i<0?-i-1:i>=n?i-n:0,j<0?-j-1:j>=n?j-n:0))}return b}
// (the middle of a holding's centre, in tiles as a lot's middle is reckoned: x + n/2 - .5)
const centreMid=t=>{const b=centreBox(t);return[b.x+b.n/2-.5,b.y+b.n/2-.5]};
/* a holding's heart, and how its houses stand (the owner, 2026-12-06: "improve the layout and variants";
   doc/HOLDING_VARIANTS_DESIGN.md §2).
   LOT_HEART, by its kind: the open ground kept before its centre's gate, where its roads meet. k: what it is (yard: packed
   earth; green: grass kept clear; market: a square, paved inside its walls); w, h: tiles; nooks: the small things that stand on
   it (of its streets' own count, LOT_STREET.nook). Nothing is built on it; its inner works and its houses stand round it.
   LOT_FORMS, how its houses stand: market, round its heart, the nearest first; street, along its roads (by: only beside one;
   far: what a tile out from its heart counts); ring, at r of its reach round its heart, free of the road's pull (the Horde's yurts round their fire); round, round its
   centre as before the forms (what a form with no room left falls back to).
   LOT_FORM, which a holding takes: its culture's own; else street, by that chance, where one road runs through it (two ways
   in); else market */
const LOT_HEART={hamlet:{k:'yard',w:3,h:2,cw:1,nooks:['well']},village:{k:'green',w:3,h:3,cw:2,nooks:['well']},town:{k:'market',w:5,h:3,cw:3,nooks:['stall','stall','well']},
  city:{k:'market',w:5,h:4,cw:4,nooks:['stall','stall','stall','well']},fort:{k:'yard',w:3,h:2,cw:2,nooks:[]},castle:{k:'yard',w:5,h:2,cw:3,nooks:[]}};
const LOT_FORMS={market:{heart:true},street:{heart:true,by:true,far:.35},ring:{heart:true,r:.45,free:true},round:{}};
const LOT_FORM={own:{ashgor:'ring'},street:.6,through:6,opp:-.5};
// (its heart's box, tiles, and what it is; its middle, as a lot's middle is reckoned)
// (on the slot grid, LOT_GRID: cw cells wide at least and its centre's width, a cell more where that leaves it off the slots'
// columns; a lane, a row and a lane deep. w, h: tiles, before the grid)
// (a planned fort's or castle's: its plan's court, world/castleplan.js)
const heartBox=t=>{const H=LOT_HEART[t.kind];if(!H)return null;const P=CastlePlan.of(t);if(P)return{k:H.k,x:P.court.x,y:P.court.y,w:P.court.w,h:P.court.h};if(!LOT_GRID.on)return{k:H.k,x:t.tx-(H.w>>1),y:t.ty+1,w:H.w,h:H.h};
  const b=centreBox(t),c=LOT_GRID.cell;let w=Math.max(b.n,H.cw*c);if((w-b.n)%(2*c))w+=c;return{k:H.k,x:b.x-((w-b.n)>>1),y:t.ty+1,w,h:LOT_GRID.rows+1}};
const heartMid=t=>{const b=heartBox(t);return b?[b.x+b.w/2-.5,b.y+b.h/2-.5]:centreMid(t)};
// (the roads that end at it: its ways in; the form its houses take)
const lotWays=t=>(WM.roads||[]).filter(r=>!r.est&&(r.a===t.name||r.b===t.name)).length;
// (a street through it: its two roads from opposite sides, as each runs LOT_FORM.through tiles out, their angle's cosine opp or
// less (the mountains' world brought Oakhurst's and Crossmere's both from one side: a street of houses along neither))
const lotThrough=t=>{const R=(WM.roads||[]).filter(r=>!r.est&&(r.a===t.name||r.b===t.name)),far=v=>Math.max(Math.abs(v%MW-t.tx),Math.abs(Math.floor(v/MW)-t.ty));if(R.length!==2)return false;
  const d=R.map(r=>{const P=far(r.path[0])<=far(r.path[r.path.length-1])?r.path:r.path.slice().reverse(),v=P.find(v=>far(v)>=LOT_FORM.through)??P[P.length-1];return[v%MW-t.tx,Math.floor(v/MW)-t.ty]});
  return d[0][0]*d[1][0]+d[0][1]*d[1][1]<=LOT_FORM.opp*Math.hypot(...d[0])*Math.hypot(...d[1])};
const lotForm=t=>LOT_FORM.own[holdingCulture(t)]||(lotThrough(t)&&seeded(t.seed*613+7)()<LOT_FORM.street?'street':'market');
// (a building's door opens on land: the row before its front is not all water. Wardenhall's smithy stood on a river's spit by its
// heart, its smith in the stream; a port faces the water as it will)
const lotWet=(x,y,n)=>{for(let i=0;i<n;i++){const k=tAt(x+i,y+n);if(k!==T_WATER&&k!==T_FORD)return false}return true};
function lotSpot(t,n,rule,rmin,rmax,R,o){
  o=o||{};let best=null,bs=1e9;const grid=LOT_GRID.on&&o.gap==='row',lat=o.lat&&centreBox(t),F=o.form||LOT_FORMS.round,[cx,cy]=o.gate?[t.tx,t.ty-1]:o.mid||centreMid(t),rr=F.r?F.r*rmax:0;
  for(let y=Math.floor(cy-rmax);y<=Math.ceil(cy+rmax);y++)for(let x=Math.floor(cx-rmax);x<=Math.ceil(cx+rmax);x++){const mx=x+n/2-.5,my=y+n/2-.5,d=Math.hypot(mx-cx,my-cy);if(d<rmin||d>rmax)continue;
    if(o.outside&&x+n>o.outside.x0&&x<=o.outside.x1&&y+n>o.outside.y0&&y<=o.outside.y1)continue;
    if(grid&&n>1&&!gridOn(t,x,y,n)||lat&&((x-lat.x)%LOT_GRID.cell||(y+n-1-t.ty)%LOT_GRID.cell))continue;// (in a slot: LOT_GRID; a work outside on its cells, o.lat)
    if(!lotFits(t,x,y,n,rule,o.gap===undefined?true:o.gap)||o.keep&&!o.keep(x,y))continue;
    if(o.estate&&nearBandits(x+n/2-.5,y+n/2-.5,BANDIT_GAP+n/2+(o.fields?3:0)))continue;// (its fields reach 3 tiles out)
    // (its chance drawn before the walk is asked of it: a layout with every spot walked to stays as it was)
    let s=(rr?2*Math.abs(d-rr):grid?(F.by?Math.hypot((mx-cx)*LOT_GRID.far,my-cy):d):d*(F.far||1))+R()*(grid?LOT_GRID.jit:o.jit||1.6);if(grid&&n>1)s+=LOT_GRID.round*Math.max(0,placeWalkSteps(lotWalk(t).all,x+(n>>1),y+n-1)-Math.abs(x+(n>>1)-t.tx)-Math.abs(y+n-2-t.ty))-LOT_GRID.join*lotJoins(x,y,n);if(o.front&&!F.free){const f=lotRoadBy(x,y,n);if((o.street||F.by&&!grid)&&f>0)continue;if(f<=1)s-=(grid?LOT_GRID.road:LOT_STREET.front)*(f?.5:1)}if(!lotWalks(t,x,y,n)||n>1&&!o.sea&&lotWet(x,y,n)||o.steps&&placeWalkSteps(lotWalk(t).all,x+(n>>1),y+n-1)>o.steps)continue;if(!ownBank(t,x+(n>>1),y+(n>>1))){if(t.T.tier===1)continue;s+=LOT_BANK}/* (a hamlet's on its own bank: Elderbough's farm stood over a lake's ford, its folk round by the roads) */if(o.sea&&!seaShore(x,y,n))s+=LOT_SEA;if(edgeNear(x*TILE,y*TILE,(x+n)*TILE,(y+n)*TILE))s+=EDGE_PLACE.cost.lot;// (off a hill's edge wherever one fits: data/world.js EDGE_PLACE)
    // o.fields: an estate that works fields: only where its first level's fields fit, and the more room the better
    if(o.fields){const m=fieldsFor(t,{x,y,n},o.fields).length;if(m<PLOTS_AT[o.fields](1))continue;s+=(PLOTS[o.fields]-m)*1.2}
    if(o.reach&&!lotReached(o.reach,x,y,n))continue;// (o.reach: only where its track can be laid, trackReach)
    if(s<bs){bs=s;best=[x,y]}}
  if(!best&&o.estate&&rmin>=3&&rmax<LOT_FAR[0])return lotSpot(t,n,rule,rmin,LOT_FAR[0],R,{...o,steps:LOT_FAR[1]});
  return best;
}
// (a lot at x,y, n across, touches what a track reaches (trackReach): a tile beside it, or one by its door as far as LOT_TRACK.near)
function lotReached(at,x,y,n){const fx=x+(n>>1),fy=y+n,on=(X,Y)=>X>=0&&Y>=0&&X<MW&&Y<MH&&at[Y*MW+X]===1,c=LOT_TRACK.near;
  for(let i=0;i<n;i++)if(on(x+i,y-1)||on(x+i,y+n)||on(x-1,y+i)||on(x+n,y+i))return true;
  for(let Y=fy-c;Y<=fy+c;Y++)for(let X=fx-c;X<=fx+c;X++)if(on(X,Y))return true;return false}
const lotAt=(t,k)=>Layout.of(t).at(k);
// (lot l's box in world px: where an army's ring reaches an estate or a house, march.js boxReach)
const lotBox=l=>({x0:l.x*TILE,y0:l.y*TILE,x1:(l.x+l.n)*TILE,y1:(l.y+l.n)*TILE});
const lotCentre=t=>Layout.of(t).centre();
// the tile middle of a lot, in pixels (where its workers go, where it is clicked)
const lotMid=l=>({tx:l.x+(l.n>>1),ty:l.y+l.n-1,x:(l.x+l.n/2)*TILE,y:(l.y+l.n)*TILE-6});
const housing=t=>Layout.of(t).housing();

/* a holding's layout (t.layout): its lots, where each stands on the grid, and what they house. A part of the holding, kept aside
   (never saved), over its plain t.lots, which its save record keeps as they are. (A lot stays a plain record: its tiles and its
   middle are small helpers, lotTiles and lotMid, used on any box; the grid's own searches, lotFits, lotSpot and fieldsFor, stay
   functions of the grid) */
const LAYOUTS=new WeakMap();
class Layout{
  constructor(t){this.t=t}
  // a holding's layout (made once and kept aside)
  static of(t){
    let y=LAYOUTS.get(t);
    if(!y)LAYOUTS.set(t,y=new Layout(t));
    return y}
  // its lots (none yet: an empty list)
  get list(){return this.t.lots||[]}
  // a lot placed, on the grid and in its list (a new one numbered); and taken away
  add(l){
    const t=this.t;
    t._can=null;t._spots=null;l.id=l.id||lotN++;lotN=Math.max(lotN,l.id+1);(t.lots=t.lots||[]).push(l);LOT[l.id]=l;l.town=t.name;occMark(l,l.id);if(l.yaw==null)l.yaw=lotYaw(t,l);relot(l);
    return l}
  drop(l){
    const t=this.t;
    t._can=null;t._spots=null;occMark(l,0);t.lots=t.lots.filter(o=>o!==l);delete LOT[l.id];relot(l)}
  // the lot of a part (an estate's key, 'centre')
  at(k){return this.list.find(l=>l.k===k)}
  centre(){return this.at('centre')}
  // the people its built houses and centre give room for (a house's households, HOUSING); full: its people fill them (it grows no
  // more and sends people away)
  housing(){return this.list.reduce((a,l)=>a+(l.st!=='built'?0:l.k==='house'?yardLot(l)?0:lotHouseholds(this.t,l)*HOUSING.household:l.k==='centre'?HOUSING.centre[l.type]||0:0),0)}
  full(){
    const t=this.t;
    return !!t.lots&&(t.pop||0)>=this.housing()}
  // k -> {tx, ty, x, y}: where each estate's building stands (its front middle tile); only estates that have a building (kept: t._spots)
  spots(){
    const t=this.t;
    if(t._spots)return t._spots;const sp={};
    for(const l of t.lots||[])if(ESTATES[l.k]){const m=lotMid(l);sp[l.k]={tx:m.tx,ty:m.ty,x:m.x,y:m.y}}
    return t._spots=sp}

  /* laying it out */
  init(){
    const t=this.t;
    if(t.lots)t.lots.slice().forEach(l=>this.drop(l));t.lots=[];landFresh();for(const M of TRACK_REACH)M.delete(t);occReserve();this.laying=true;this.ways=[];
    // (what its tracks reached as it last stood is forgotten: a second game on the same land had Brinewatch's port and Karn Hold's farm
    // elsewhere than its first, 2026-12-31)
    // (a fort or a castle by its plan, world/castleplan.js: P, kept with its centre's lot (p); null: none)
    const R=seeded(t.seed*977+13),n0=centreN(t),cx=t.tx-(n0>>1),cy=t.ty-n0+1,P=CastlePlan.fit(t);
    // the centre stands on the holding's own tile, its gate on its front row where the roads end: parties arrive there and set out
    // (g: laid out on the slot grid, LOT_GRID: its roads' streets may be laid under a saved game's lots, roadsToGates)
    this.add(Object.assign({k:'centre',type:typeFor(t,'centre',R),x:cx,y:cy,n:n0,lv:1,seed:t.seed*31+7,st:'built'},LOT_GRID.on?{g:1}:{},P?{p:P.rec}:{}));if(P&&P.dwell&&typeof landAgain==='function')landAgain();
    // a port town's harbour before its houses (they would take the shore its people walk to: a League port's docks on its own sea)
    if(t.style==='port'&&bldLv(t,'port')&&!this.estateLot('port'))t.bld.port=0;
    // the buildings of its inner estates by the centre (a market or a brewery's yard a 64 px cell: before the houses take the room;
    // a city's crafts the widest first: its brewery's slot by the crafts' wall before its smithy takes a corner of it, Sunreach's)
    const big=k=>lotSize(estateTypes(t,k)[0]),isC=k=>!!P&&!!P.dwell&&P.row.craft.includes(k),cr=INNER.filter(isC).sort((a,b)=>big(b)-big(a));
    for(const k of INNER.map(k=>isC(k)?cr.shift():k))if(bldLv(t,k)&&!this.estateLot(k,R))t.bld[k]=0;// no room: the holding has no such estate
    // houses round them: enough for its people (the centre houses some), a few to spare; then, one still short of room for them clears
    // plots in the woods (a village deep in them, its clearing crossed by its roads); still short, its houses a little further out
    // (2 tiles past its ring: a road through its ring, as a hamlet's track may lay one)
    // (as its form has them stand, LOT_FORMS: round its heart, along its roads or in a ring; a form with no room left for all its
    // people: the rest round its centre. Its heart's own small things first, of its streets' count)
    const pop=t.pop||t.T.pop0,form=LOT_FORMS[this.form=lotForm(t)],hn=(P?P.row.nooks:(LOT_HEART[t.kind]||{}).nooks||[]).length;let room=this.housing(),tries=0;
    const stand=F=>{for(const [g,want,ring] of [['open',pop*1.1,t.T.ring],['forest',pop,t.T.ring],['open',pop,t.T.ring+2]])for(tries=0;room<want&&tries++<t.T.tries;){const type=typeFor(t,'house',R),n=lotSize(type),p=P?P.slot('house',n,R)||lotSpot(t,n,g,1,ring,R,{gap:'row',jit:.8,front:true,mid:P.fore,outside:P.out}):lotSpot(t,n,g,1,ring,R,{gap:'row',jit:.8,front:true,form:F,mid:F.heart?heartMid(t):null});if(!p)continue;this.add({k:'house',type,x:p[0],y:p[1],n,lv:1,seed:Math.floor(R()*1e6),st:'built'});room=this.housing()}};
    // (a plan's houses: into its slots; more than it has slots: outside its gate, along the road)
    stand(form);if(room<pop)stand(LOT_FORMS.round);
    const yard=P&&this.stableYard((n,R)=>P.slot('house',n,R));
    // the gaps along its streets: a small thing a tile each by the road (LOT_STREET.nook)
    for(let i=hn,N=LOT_STREET.nook[t.kind]|0;i<N;i++){const p=LOT_GRID.on&&this.nookSpot(R)||!P&&lotSpot(t,1,'open',1,t.T.ring,R,{gap:'row',jit:.8,front:true,street:true});if(!p)break;this.add({k:'nook',type:typeFor(t,'nook',R),x:p[0],y:p[1],n:1,lv:1,seed:Math.floor(R()*1e6),st:'built'})}
    // a city's dwellings in its house slots still free (world/cityplan.js CityPlan#dwell: no economy, its streets built up)
    if(P&&P.dwell)P.dwell(this,R);
    // then the works outside (a planned one's that till no fields first, each keeping its way to the road, keepWay: they stand
    // before its one gate, and its farm and fields, from its wall to the river, shut its port off from the gate's road: Dunrak's)
    const works=Object.keys(ESTATES).filter(k=>!INNER.includes(k));if(P)works.sort((a,b)=>(PLOTS[a]?1:0)-(PLOTS[b]?1:0));
    for(const k of works){if(!bldLv(t,k))continue;const l=this.estateLot(k,R);if(!l)t.bld[k]=0;else if(P)this.keepWay(l,P)}
    // (on level ground off the water first, near or far (STABLE_YARD.level, out); then on level ground; none: as the land gives it)
    if(!yard)this.stableYard((n,R)=>this.yardSpot(STABLE_YARD,n,R,true));
    // and the tracks to them
    // (a new world's, laid out in TOWNS' order: every holding's once the last stands, as a load lays them (occRebuild), so a
    // track keeps off a neighbour's lots laid after it: a hamlet just past a holding's estates, worldplace.js genHamlets)
    this.laying=false;t._spots=null;if(TOWNS.some(o=>!o.lots))return;const last=t===TOWNS[TOWNS.length-1],all=last&&!WM.roads.some(r=>r.est),L=all?TOWNS.map(o=>Layout.of(o)):[this];
    // (first the roads led round its walls to the gates they keep, every holding's at once: world/ringroads.js)
    if(all)RingRoads.lead();
    // (the roads' paint read again once the tracks are laid: a heart's small things, the pens grown after and every later lot keep
    // off a track as painted too, as a loaded game's do: occRebuild)
    // (first each one's mill, MILL_LOT: once every holding's houses and works stand, so none of them moves for a neighbour's mill
    // (a spot taken shifts the draws of every search after it); before the tracks, which run round it as a load lays them)
    for(const l of L)l.mill();
    // (then each one's arena and its drill ground, ARENA_YARD, DRILL_YARD, for the same reason)
    for(const l of L){l.arenaYard();l.drillYard()}
    // (and last each one's tilt yard, TILT_YARD)
    for(const l of L)l.tiltYard();
    for(const l of L)l.tracks(true);ROAD_PAINT=null;for(const l of L)l.heartNooks();if(last)tracksDone();
    // (the hearts' small things stand within the walls now: the roads led for the rings as they are, here and not in play; led
    // as before: the tracks laid again all the same, on the small things and the pens grown (tracksDone) as a load lays them
    // (occRebuild): Highmoor's laid before its stall and barrels stood ended a tile on from a loaded game's, 2026-12-11)
    if(all&&!RingRoads.sync())RingRoads.relay()}
  /* (its stable's own yard, STABLE_YARD: a lot of its houses' kind that houses nobody: a slot of its plan (at(n, R) finds its place)
     or, once its works stand, so none of them moves for it, before its gate, outside its walls (its curtain is never drawn round it) or by its centre. The owner, 2026-12-25: "Make stable
     size more bigger and have realistic portions"; 2026-12-29, its riding field: 5 tiles a side (PX.MODEL_SIZES.clusters.stable, gfx/stableyard3d.js). No room for it anywhere: a house keeps its stable, HoldSpots.assign) */
  stableYard(at){const t=this.t,Y=STABLE_YARD;if(!Y.on||!t.T.tabs.includes('stable'))return null;const n=lotSize(Y.type),R=seeded(t.seed*709+23),p=at(n,R);
    return p?this.add({k:'house',type:Y.type,x:p[0],y:p[1],n,lv:1,seed:Math.floor(R()*1e6),st:'built'}):null}
  /* (where a yard Y (STABLE_YARD, DRILL_YARD, ARENA_YARD, TILT_YARD) of n tiles stands: on level ground off the water, near or far (Y.level, out), then on level
     ground; doors: first with so many tiles left before the fronts of what stands behind it, whose lanes run there; any: then as the land gives it. null: no room) */
  yardSpot(Y,n,R,any){const t=this.t,P=CastlePlan.of(t),b=P?P.box:wallOf(t)>0&&this.wallBox(),h=b?Math.max(b.x1-b.x0,b.y1-b.y0)>>1:0,
      moat=this.offMoat(n),level=(x,y)=>lotStep(x,y,n)<=Y.level&&(!moat||moat(x,y)),dry=(x,y)=>lotAshore(x,y,n)&&level(x,y),
      doors=Y.doors&&((x,y)=>{for(let j=1;j<=Y.doors;j++)for(let i=0;i<n;i++)if(occAt(x+i,y-j)>0)return false;return dry(x,y)});
    for(const keep of any?[dry,level,moat]:[...doors?[doors]:[],dry,level]){const spot=(r,o)=>lotSpot(t,n,Y.rule||'open',1,r,R,{gap:'row',jit:.8,front:true,keep,...o});
      for(const out of Y.out){const r=t.T.ring+out,p=P?spot(r,{mid:P.fore,outside:P.out})||spot(r+h,{outside:P.out}):b?spot(r+h,{gap:true,outside:{x0:b.x0-1,y0:b.y0-1,x1:b.x1+1,y1:b.y1+1}}):spot(r-out)||spot(r)||spot(r,{gap:true});
        if(p)return p}}
    return null}
  // (its drill ground, DRILL_YARD: a lot of its houses' kind that houses nobody, as its stable's yard)
  drillYard(){const t=this.t,Y=DRILL_YARD;if(!Y.on||!t.T.tabs.includes('recruit')||this.list.some(l=>Y.types.includes(l.type)))return null;return this.openYard(Y,t.kind==='hamlet'?Y.few:Y.types,seeded(t.seed*823+41))}
  // (its arena, ARENA_YARD, where it holds lists)
  arenaYard(){const t=this.t,Y=ARENA_YARD;if(!Y.on||!t.T.tourney||this.list.some(l=>Y.types.includes(l.type)))return null;return this.openYard(Y,Y.types,seeded(t.seed*911+7))}
  // (its tilt yard, TILT_YARD, where it holds lists)
  tiltYard(){const t=this.t,Y=TILT_YARD;if(!Y.on||!t.T.tourney||this.list.some(l=>Y.types.includes(l.type)))return null;return this.openYard(Y,Y.types,seeded(t.seed*977+19))}
  // (the first of types there is room for, yardSpot; R its stream)
  openYard(Y,types,R){for(const type of types){const n=lotSize(type),p=this.yardSpot(Y,n,R);if(p)return this.add({k:'house',type,x:p[0],y:p[1],n,lv:1,seed:Math.floor(R()*1e6),st:'built'})}
    return null}
  // (its mill, MILL_LOT: a watermill on its bank, else a windmill by its farm; no room for either: none. Off its heart: the open
  // ground before its hall keeps its well and its board where they stood)
  mill(){const t=this.t,M=MILL_LOT;if(!M.on||!t.T.rural||!bldLv(t,'farm'))return null;const R=seeded(t.seed*757+13),w=this.millBank(R),K=w?M.water:M.wind,n=lotSize(K.type),f=this.at('farm'),keep=this.offHeart(n),
      p=w||f&&lotSpot(t,n,'open',K.r[0],K.r[1],R,{jit:K.jit,keep,mid:[f.x+f.n/2-.5,f.y+f.n/2-.5]})||lotSpot(t,n,'open',t.T.ring,t.T.ring+K.r[1],R,{jit:K.jit,keep});
    return p?this.add({k:'mill',type:K.type,x:p[0],y:p[1],n,lv:1,seed:Math.floor(R()*1e6),st:'built',...(w&&{yaw:w[2]})}):null}
  // (a watermill's place: a lot of dry ground its own (lotFits) on its centre's bank, water all along one side (its wheel's: the
  //  yaw that turns it there), its door on ground it is walked to; the nearest its centre, a chance among them. [x, y, yaw] or null)
  millBank(R){const t=this.t,M=MILL_LOT,K=M.water,n=lotSize(K.type),[cx,cy]=centreMid(t),r=K.r[1],keep=this.offHeart(n);let best=null,bs=1e9;
    for(let y=Math.floor(cy-r);y<=Math.ceil(cy+r);y++)for(let x=Math.floor(cx-r);x<=Math.ceil(cx+r);x++){const d=Math.hypot(x+n/2-.5-cx,y+n/2-.5-cy);
      if(d<K.r[0]||d>r||!keep(x,y)||!lotFits(t,x,y,n,'town',true)||!lotWalks(t,x,y,n)||!ownBank(t,x+(n>>1),y+(n>>1)))continue;
      for(const yaw of [0,2,4,6]){const [dx,dy]=M.wheel[yaw],[ex,ey]=lotDoor({x,y,n,yaw});let ok=walkTo(t,ex,ey)&&!occAt(ex,ey);
        for(let i=0;i<n&&ok;i++)ok=tAt(dx?x+(dx>0?n:-1):x+i,dy?y+(dy>0?n:-1):y+i)===T_WATER;
        if(!ok)continue;const s=d+woods(x,y,n)*K.wood+R()*K.jit;if(s<bs){bs=s;best=[x,y,yaw]}}}
    return best}
  // (whether a lot of n tiles at (x, y) stands off its heart's box: lotSpot's keep)
  offHeart(n){const b=heartBox(this.t);return(x,y)=>!b||x+n<=b.x||x>=b.x+b.w||y+n<=b.y||y>=b.y+b.h}
  // (clear of its moat's band and the tiles its bridges land on, STABLE_YARD.moat past it: Silverbough's stood on its west gate's
  // landing, the road led over a corner of it. No moat: null)
  offMoat(n){const p=wallOf(this.t)>0&&MapPlan.of(this.t);if(!p||!p.moated())return null;const o=p.moatW()+STABLE_YARD.moat;
    return(x,y)=>{for(let j=0;j<n;j++)for(let i=0;i<n;i++)if(!p.clear((y+j)*MW+x+i,o))return false;return true}}
  // (a small thing's tile on the slot grid: beside a building of its own, on its front row, the nearest its heart, a road by it
  // nearer (LOT_GRID.nook); never before a door or on the gate's column. Null: none free)
  nookSpot(R){const t=this.t,[mx,my]=heartMid(t),N=LOT_GRID.nook,P=CastlePlan.of(t);let best=null,bs=1e9;
    for(const l of this.list){if(!lotBuilt(l)||l.k==='centre')continue;for(const x of [l.x-1,l.x+l.n]){const y=l.y+l.n-1,up=occAt(x,y-1);if(x===t.tx||P&&!P.stands(x,y)||up>0&&lotBuilt(LOT[up])||!lotFits(t,x,y,1,'open','row')||!lotWalks(t,x,y,1))continue;
      const s=Math.hypot(x-mx,y-my)-(lotRoadBy(x,y,1)<=1?N.road:0)+R()*LOT_GRID.jit;if(s<bs){bs=s;best=[x,y]}}}
    return best}
  // (its heart's small things (LOT_HEART nooks), stood once its tracks are laid (its roads meet on its heart: a well stood before
  // them was painted over by a track's last bend, Thornhollow's): each on a free tile of it off the roads as painted, on ground
  // its people walk to, and off its gate's own column (the way to the gate stays clear): its well (a horde ring's firepit) the nearest
  // its middle, the rest at its rim. Their share of its streets' small things is kept for them, stood or not)
  heartNooks(){const t=this.t,H=LOT_HEART[t.kind],b=heartBox(t);if(!H||!b)return;const [mx,my]=heartMid(t),C=[],R=seeded(t.seed*617+11);
    for(let y=b.y;y<b.y+b.h;y++)for(let x=b.x;x<b.x+b.w;x++)C.push({x,y,d:Math.hypot(x-mx,y-my)});
    const fits=c=>{const i=c.y*MW+c.x,was=OCC[i];if(c.used||was>0||c.x===t.tx)return false;OCC[i]=0;const ok=lotFits(t,c.x,c.y,1,'open',false)&&lotWalks(t,c.x,c.y,1);OCC[i]=was;return ok};
    for(const type of (CastlePlan.of(t)||{row:H}).row.nooks){const c=C.slice().sort((p,q)=>type==='well'||type==='firepit'?p.d-q.d:q.d-p.d).find(fits);if(!c)continue;
      c.used=true;this.add({k:'nook',type,x:c.x,y:c.y,n:1,lv:1,seed:Math.floor(R()*1e6),st:'built'})}}
  // the tracks to its outer estates no way comes near, the nearest its gate first (estTrack); the last
  // holding's done (a new world's holdings are laid out in TOWNS' order), the graph and the land reckoned with them (tracksDone).
  // more: others are to come (a save's lots put back: occRebuild)
  // (its buildings' fronts, once its roads are led round its walls (world/ringroads.js relay), each to the road nearest it as it runs
  // now: they were turned as each was laid, before (2026-12-31: Highmoor's smithy had its back to the road before it). A watermill
  // keeps its wheel to its water; an estate a track comes to is turned to it as the track is laid)
  face(){const t=this.t;for(const l of this.list){if(l.k==='centre'||l.type==='watermill')continue;const y=lotYaw(t,l);if(y!==l.yaw){l.yaw=y;l._s=null;relot(l)}}}
  tracks(more){
    const t=this.t,d=l=>Math.abs(l.x-t.tx)+Math.abs(l.y-t.ty);
    for(const v of this.ways||[])if(OCC[v]===-2)OCC[v]=0;this.ways=[];
    // (a city's town within its curtain cleared of its woods (world/cityplan.js CityPlan#past: its citadel's ward keeps its
    // own), laid as a track's tiles are: taken up and laid again with them, its land read as it was (trackWas))
    const P=CityPlan.held(t);if(P){const r={laid:[],was:[],fe:[]};for(const v of P.within())if(tiles[v]===T_FOREST&&P.past(v%MW,(v-v%MW)/MW)){r.laid.push(v);r.was.push(T_FOREST);r.fe.push(WM.feat[v]);tiles[v]=T_OPEN}
      if(r.laid.length){const L2=EST_TRACKS.get(WM)||[];L2.push(r);EST_TRACKS.set(WM,L2)}}
    for(const l of this.list.filter(l=>ESTATES[l.k]&&!INNER.includes(l.k)).sort((a,b)=>d(a)-d(b)||a.id-b.id))estTrack(t,l);
    if(!more&&t===TOWNS[TOWNS.length-1])tracksDone()}
  // (a planned one's work keeps a way to a road: the tiles of the shortest one from before its door, clear of its curtain and its
  // ditch, are kept free as its court's are (OCC -2) till the tracks are laid (tracks), so no work or field placed after it
  // shuts it in. LOT_TRACK.keep: the tiles searched at most)
  keepWay(l,P){const t=this.t,o=P.out,s=(l.y+l.n)*MW+l.x+(l.n>>1),fr=new Map([[s,-1]]),Q=[s],
      ok=i=>{const x=i%MW,y=(i-x)/MW;return x>0&&y>0&&x<MW-1&&y<MH-1&&(x<o.x0||x>o.x1||y<o.y0||y>o.y1)&&!OCC[i]&&passable(tiles[i])&&tiles[i]!==T_FORD&&DEP_AT[i]<0&&walkTo(t,x,y)};
    if(!ok(s))return;
    for(let h=0;h<Q.length&&h<LOT_TRACK.keep;h++){const i=Q[h];if(tiles[i]===T_ROAD){for(let v=fr.get(i);v>=0;v=fr.get(v)){OCC[v]=-2;this.ways.push(v)}return}
      for(const d of [MW,-1,1,-MW]){const j=i+d;if(!fr.has(j)&&ok(j)){fr.set(j,i);Q.push(j)}}}}
  // (a new house's place: a planned one's in a free slot, else outside its gate; else by its centre)
  houseSpot(n,R){const t=this.t,P=CastlePlan.of(t);return P?P.slot('house',n,R)||P.spare&&P.spare(this,n)||lotSpot(t,n,'open',1,9,R,{gap:'row',jit:.8,mid:P.fore,outside:P.out}):lotSpot(t,n,'open',1,9,R,{gap:'row',jit:.8})}
  // the box round its inner lots: the town, which fields and outer works keep clear of
  innerBox(){
    let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
    for(const l of this.list)if(l.k==='centre'||l.k==='house'&&!yardLot(l)||l.k==='dwelling'||l.k==='nook'||INNER.includes(l.k)){x0=Math.min(x0,l.x);y0=Math.min(y0,l.y);x1=Math.max(x1,l.x+l.n-1);y1=Math.max(y1,l.y+l.n-1)}
    return x1<x0?null:{x0,y0,x1,y1}}
  // the town in world px (innerBox): the footprint your army reaches it at (holding.js reachRadius); null, none laid out yet
  footprint(){const b=this.innerBox();return b&&{x0:b.x0*TILE,y0:b.y0*TILE,x1:(b.x1+1)*TILE,y1:(b.y1+1)*TILE}}
  // the town and a lane round it: fields and outer works keep clear of it
  // (a walled holding's, on the slot grid: its ring's own room, its plan's size at least (mapplan.js MapPlan.pad, size) and its
  // line a tile out. Its buildings stand close now, and its works stood where its ring would: Brinewatch's lumber camp three
  // tiles north of its keep, its wall across its ferry's lane, 2026-12-07). b: the town's box, innerBox's if not given
  wallBox(b=this.innerBox()){
    // (one whose plan is tried before any lot of it stands, trial: worksLost, its plan's curtain all the same)
    const t=this.t,P=(b||this.trial)&&CastlePlan.of(t);if(!b&&!P)return b;
    // (a moated one's (mapplan.js MapPlan.moatOf; the owner, 2026-12-10: "Moat should be wider"): its moat's band too, its works
    // and fields beyond its water and a tile of bank)
    const m=typeof MapPlan!=='undefined'?MapPlan.moatOf(t,P):0;
    // (a planned one's: its plan's own curtain)
    if(P)return{x0:P.box.x0-1-m,y0:P.box.y0-1-m,x1:P.box.x1+1+m,y1:P.box.y1+1+m};
    if(LOT_GRID.on&&wallOf(t)>0&&typeof MapPlan!=='undefined'){const q=MapPlan.pad({x0:Math.min(b.x0,t.tx),y0:b.y0,x1:Math.max(b.x1,t.tx),y1:Math.max(b.y1,t.ty+1)},MapPlan.size(t));return{x0:q.x0-1-m,y0:q.y0-1-m,x1:q.x1+1+m,y1:q.y1+1+m}}
    return{x0:b.x0-2,y0:b.y0-2,x1:b.x1+2,y1:b.y1+2}}
  // the best free spot for an estate's building of n x n tiles (lotSpot): an inner one by the centre (near: within 6 tiles first),
  // an outer one beyond the walls on land that suits it (lotFits by its key: landFits), not far round, where its fields have room,
  // a port town's harbour on its own sea
  estateSpot(k,n,R,near){
    const t=this.t,wb=this.wallBox(),P=CastlePlan.of(t);
    // (a planned fort's or castle's inner work: into a slot of its plan, by the wall it likes; none left, or that one too near a bandit
    // camp or hideout (lotSpot's own gap, BANDIT_GAP: Sunreach's market stood 6 tiles from one): outside its gate; none there: round
    // its centre as far again as its curtain's half (h: a road led round its curtain after its plan was fitted took Bonepit's
    // brewery's place before its gate))
    const h=P&&Math.max(P.box.x1-P.box.x0,P.box.y1-P.box.y0)>>1,ring=Math.max(9,t.T.ring);
    if(P&&INNER.includes(k)){const s=P.slot(k,n,R);return s&&!nearBandits(s[0]+n/2-.5,s[1]+n/2-.5,BANDIT_GAP+n/2)?s:lotSpot(t,n,'open',1,ring,R,{estate:true,gap:'row',mid:P.fore,outside:P.out})||lotSpot(t,n,'open',1,ring+h,R,{estate:true,gap:'row',outside:P.out})}
    // (an inner work round its heart; no room there: round its centre, as before the heart)
    if(INNER.includes(k)){const by=mid=>near&&lotSpot(t,n,'open',1,6,R,{estate:true,gap:'row',mid})||lotSpot(t,n,'open',1,Math.max(9,t.T.ring),R,{estate:true,gap:'row',mid});return by(heartMid(t))||by(null)}
    // (a planned one's works: counted from before its gate, so they stand along the road there where their land allows)
    // (a dry-walled one's harbour, laid before its houses, its box the centre's yet: clear of the wall box its dry box would have
    // (lotDryBox: all its houses may take), so its ring, on dry land, is not drawn past it: Saltmere's stood on the lake's edge
    // under its wall, cut off, 2026-12-11)
    const db=k==='port'&&!P&&lotDry(t)&&this.wallBox(lotDryBox(t)),ob=db&&wb?{x0:Math.min(wb.x0,db.x0),y0:Math.min(wb.y0,db.y0),x1:Math.max(wb.x1,db.x1),y1:Math.max(wb.y1,db.y1)}:db||wb;
    const O={estate:true,gate:!P,mid:P?P.fore:null,outside:ob&&{x0:ob.x0-1,y0:ob.y0-1,x1:ob.x1+1,y1:ob.y1+1},fields:PLOTS[k]?k:null,sea:k==='port'&&t.style==='port'},far=k==='port'&&t.style==='port'?20:12;
    const spot=(O,f=far)=>LOT_GRID.on&&LOT_GRID.out&&!O.sea&&lotSpot(t,n,k,3,f,R,{...O,lat:true})||lotSpot(t,n,k,3,f,R,O);
    // (none before its gate: round its centre, as before the plans: Tidewatch's harbour, its sea behind it. None there either:
    // round its centre as far again as its curtain's half, its walk as much longer (a ring within a ring 24 tiles across stood over
    // Skullrock's rock and left its mine and its lumber camp no room within reach). A plan that leaves it none: CastlePlan#keeps)
    // (and only where a track can be laid from it to a road (trackReach); none such: to any way within its walk, as estTrack lays
    // one (a dry wall on a port's bank cut the shore past it off from the gate, a road from the north ending at it: Saltmere's
    // harbour and lumber camp, 2026-12-11); none such anywhere, as before)
    // (a moated one's, none there: as far again, its works pushed out by its band (Ashford's pasture), two tiles more clear of
    // its box, so its ring is not drawn round them (MapPlan#box holds a lot by it: Karnvein's ring grew 11 tiles to its pasture))
    const mo=typeof MapPlan!=='undefined'?MapPlan.moatOf(t):0;
    const by=O=>spot(O)||P&&(spot({...O,mid:null})||spot({...O,mid:null,steps:LOT_FAR[1]+h},LOT_FAR[0]+h))||!P&&mo&&spot({...O,outside:wb&&{x0:wb.x0-3,y0:wb.y0-3,x1:wb.x1+3,y1:wb.y1+3}},2*far)||null;
    return by({...O,reach:trackReach(t)})||by({...O,reach:trackReach(t,true)})||by(O)}
  // place an estate's building (and keep its fields): inner ones near the centre, outer ones on their ground beyond the walls;
  // at: the tile chosen for it (when you place it yourself); st: 'built' or 'building'
  estateLot(k,R,at,st){
    const t=this.t;
    R=R||seeded(t.seed*131+k.length);if(this.at(k))return this.at(k);const inner=INNER.includes(k);
    // (an estate with fields stands only where they have room, lotSpot o.fields)
    // (an outer one not far round; the world's water is bridged by its holdings)
    // (its building: the first of its kinds that finds room (estateTypes); placed by hand, the first)
    let type=null,n=0,p=null;for(const ty of at?[typeFor(t,k)]:estateTypes(t,k)){type=ty;n=lotSize(ty);p=at||this.estateSpot(k,n,R,true);if(p)break}
    if(!p)return null;const l=this.add({k,type,x:p[0],y:p[1],n,lv:bldLv(t,k)||1,seed:Math.floor(R()*1e6),st:st||'built'});
    if(PLOTS[k]){l.plots=fieldsFor(t,l,k);occMark(l,l.id)}
    // (one built while the world runs: its track now; the layout's own once it is laid out, tracks)
    if(!inner&&!this.laying){if(estTrack(t,l))tracksDone();else if(PLOTS_GROW[k])pensGrow()}
    t._spots=null;return l}
  // keep the lots in step with what the holding has: build what it has gained, ruin what war has cost it (its centre's
  // fortification is its walls, wallOf, drawn as they stand: structures.js lotSprite)
  sync(){
    const t=this.t;
    if(!t.lots){this.init();return}
    for(const k of Object.keys(ESTATES)){const lv=bldLv(t,k),l=this.at(k),w=t.work&&t.work.k===k;if(lv&&!l&&!this.estateLot(k))t.bld[k]=0;else if(l){l.lv=Math.max(1,lv);const st=lv?'built':w?'building':'ruined';if(l.st!==st){l.st=st;l._s=null}}}
    t._spots=null}
}
// the field tiles a farm, pasture or quarry may grow over (all it will ever need, kept now): one connected patch beside it (a
// farm's fertile: ESTATE_LAND), FIELD_SHORE tiles of land at least between it and any water, ford or brook (the owner, 2026-11-15:
// "The farm tile or pasture tile should not overlap with water or invalid tile": a shore drawn round its tile reached into a field
// on the tile beside it; 0: as before)
const FIELD_SHORE=1;
function fieldShore(x,y){const R=FIELD_SHORE;for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){if(!i&&!j)continue;const X=x+i,Y=y+j;if(X<0||Y<0||X>=MW||Y>=MH)continue;const k=tiles[Y*MW+X];if(k===T_WATER||k===T_FORD||brookAt(X,Y))return true}return false}
// (holding t laid out a moment by plan (null: none) as its kept one (CastlePlan.kept), before any lot of it stands (trial: its
// wallBox its plan's curtain all the same): f(its layout); then its plan and every cache the trial filled given back)
function lotTrial(t,plan,f){const K=CastlePlan.kept,was=K.get(t),L=Layout.of(t),rp=ROAD_PAINT,xe=XENDS,wk=WALKS.has(t);K.set(t,{of:WM,plan});L.trial=true;
  try{return f(L)}finally{if(was)K.set(t,was);else K.delete(t);L.trial=false;ROAD_PAINT=rp;XENDS=xe;if(!wk)WALKS.delete(t)}}
// (the works a holding starts with where no plan stands: Buildings#init as a world without the plans runs it, each where its land
// has room (cap); what a plan may not cost it. Kept a world; its own levels, and its caches, as they were)
const BLD_OFF=new WeakMap();
function bldOff(t){const k=BLD_OFF.get(t);if(k&&k.of===WM)return k.b;
  return lotTrial(t,null,()=>{const was={};for(const f of ['bld','wall','work','_can'])was[f]=f in t?[t[f]]:null;t._can=null;
    try{Buildings.of(t).init();BLD_OFF.set(t,{of:WM,b:t.bld});return t.bld}
    finally{for(const f in was)if(was[f])t[f]=was[f][0];else delete t[f]}})}
// (the works holding t would be left without by plan P (CastlePlan#keeps): its own (bldLv; none yet, as a plan is fitted before
// them: bldOff's) laid out by it as init lays them, its inner ones first, then its works outside, those that till fields last;
// each building's tiles and its fields held a moment (OCC -3) for the next, then given back, and the tiles of the streets it
// will be given (CastlePlan#streets) and those beside them, which their paint takes too (roadPaint), held so first. After its
// inner works, its houses into its slots as init stands them, for its people and a tenth to spare: short of slots, 'house' among
// them (they would stand outside its curtain: Skullrock's shell keep, its granary and three houses past its west wall)
const LOT_HH=new Map();
function worksLost(t,P){
  const has=t.bld?k=>bldLv(t,k):(b=>k=>b[k]||0)(bldOff(t)),port=t.style==='port'?['port']:[],
    out=Object.keys(ESTATES).filter(k=>!INNER.includes(k)&&!port.includes(k)).sort((a,b)=>(PLOTS[a]?1:0)-(PLOTS[b]?1:0));
  return lotTrial(t,P,L=>{const R=seeded(t.seed*977+13),held=[],lost=[],hold=v=>{held.push(v,OCC[v]);OCC[v]=-3};
    try{for(const v of P?P.streets():[])for(const w of [v,v-1,v+1,v-MW,v+MW])if(!OCC[w])hold(w);
      const homes=()=>{let room=HOUSING.centre[typeFor(t,'centre',R)]||0;const want=(t.pop||t.T.pop0)*1.1,cu=holdingCulture(t);
        while(room<want){const type=typeFor(t,'house',R),n=lotSize(type),p=P.slot('house',n,R),k=cu+type;if(!p)return false;
          if(!LOT_HH.has(k))LOT_HH.set(k,lotHouseholds(t,{k:'house',type,x:p[0],y:p[1],n,lv:1,seed:0,st:'built'}));
          for(let j=0;j<n;j++)for(let i=0;i<n;i++)hold((p[1]+j)*MW+p[0]+i);room+=LOT_HH.get(k)*HOUSING.household}
        return true};
      for(const k of [...port,...INNER,'house',...out]){if(k==='house'){if(P&&!homes())lost.push(k);continue}if(!has(k))continue;let p=null,n=0;
        for(const ty of estateTypes(t,k)){n=lotSize(ty);p=L.estateSpot(k,n,R,true);if(p)break}
        if(!p){lost.push(k);continue}
        // (an inner work outside its curtain: 'house' among them, as its houses would be (Wardenhall's brewery past its wall))
        if(P&&INNER.includes(k)&&!P.holds(p[0],p[1])&&!lost.includes('house'))lost.push('house');
        for(let j=0;j<n;j++)for(let i=0;i<n;i++)hold((p[1]+j)*MW+p[0]+i);
        if(PLOTS[k])for(const q of fieldsFor(t,{x:p[0],y:p[1],n},k))hold(q[1]*MW+q[0])}}
    finally{for(let i=held.length-2;i>=0;i-=2)OCC[held[i]]=held[i+1]}
    return lost})}
function fieldsFor(t,l,k,most=PLOTS[k],have=[],no=null){
  const fert=ESTATE_LAND[k].fertile,g=k==='quarry'?(x,y)=>tAt(x,y)===T_HILL||tAt(x,y)===T_OPEN:(x,y)=>tAt(x,y)===T_OPEN&&(!fert||fertileAt(x,y)),out=[],cand=[],ti=TOWNS.indexOf(t);
  const wb=wallBox(t),inRing=(x,y)=>wb&&x>=wb.x0-1&&x<=wb.x1+1&&y>=wb.y0-1&&y<=wb.y1+1,RB=roadPaint();// fields stay clear of the town, and off the roads
  // (and within its workers' reach of its door: every corner of a plot within folk.js FIELD.reach of the estate's spot, lotMid; a
  // farmstead of 64 px reaches less far past its back)
  const m=lotMid(l),far=FIELD.reach*TILE,reach=(x,y)=>[[x*TILE+1,y*TILE+4],[(x+1)*TILE-1,y*TILE+4],[x*TILE+1,(y+1)*TILE],[(x+1)*TILE-1,(y+1)*TILE]].every(([a,b])=>Math.hypot(a-m.x,b-m.y)<=far);
  for(let y=l.y-3;y<=l.y+l.n+2;y++)for(let x=l.x-3;x<=l.x+l.n+2;x++){if(x>=l.x&&x<l.x+l.n&&y>=l.y&&y<l.y+l.n||OCC[y*MW+x]||RB[y*MW+x]||no&&(no[y*MW+x]||tiles[y*MW+x]===T_ROAD)||!g(x,y)||brookAt(x,y)||fieldShore(x,y)||x<1||y<1||x>=MW-1||y>=MH-1||inRing(x,y)||!reach(x,y)||!walkTo(t,x,y))continue;const L=LAND[y*MW+x];if(L>=0&&L!==ti)continue;
    const d=Math.hypot(x-(l.x+l.n/2-.5),y-(l.y+l.n/2-.5));cand.push([x,y,d+hash(x,y,t.seed)*.6])}
  cand.sort((a,c)=>a[2]-c[2]);const touch=[...have];lotTiles(l,(x,y)=>touch.push([x,y]));out.push(...have);
  while(out.length<most){const c=cand.find(c=>!out.includes(c)&&touch.some(q=>Math.abs(q[0]-c[0])+Math.abs(q[1]-c[1])===1));if(!c)break;out.push(c);touch.push(c)}
  return out.map(c=>[c[0],c[1]]);
}
/* the estates' tracks (the owner's play-test 4: "can we have a country road or non-main road to cross between forest as well when
   there is an estate near by"): to the door of each of a holding's outer estates no way comes near (no road
   or track its people walk to within LOT_TRACK.near tiles of the tile before its door), a track (a road of no width, as the
   bridges' tracks: worldplace.js genRoads) from a way: the least-cost way, 8 ways (no corner cut past a lot, water or a peak), over
   free ground its people walk to (lotWalk: never on a lot, a field, a crossing or by its end), open ground 1, hills LOT_TRACK.hill,
   woods LOT_TRACK.wood, from the tile before its door (or, that taken, one beside its building or its fields, LOT_TRACK.side a tile
   farther round), to the way from which the roads bring its people to the gate soonest (LOT_TRACK.road a tile on them); a track
   laid before is a way too, so an estate's track runs on into another's where that is shorter (the estates nearest the gate
   first). Straightened where free ground takes a straight line (up to LOT_TRACK.pull tiles a leg), laid
   on the tiles under it (T_ROAD, feat's track bit) and in WM.roads ({a, b: '', kind: 'track', est: its holding, path from the way to
   the door, line through them up to the building: its door, or the middle of the side it comes to, of it or of its fields (a
   pasture's pens round its barn)}); the painted roads (roadPaint) marked along it. Laid at the end of a holding's layout
   (Layout init) and for an estate built later (estateLot); taken up when the world goes in again (onWorld: every new game lays
   them out alike) and laid again from a save's lots (occRebuild). Kept by map: EST_TRACKS, the tiles each laid and what they were */
const LOT_TRACK={near:2,hill:2.2,wood:1.8,side:1.5,pull:12,road:.77,cut:1000,front:6,keep:900};
function tracksUp(m){const L=EST_TRACKS.get(m);if(!L)return;
  for(let k=L.length-1;k>=0;k--){const r=L[k];r.laid.forEach((i,j)=>{m.kind[i]=r.was[j];m.feat[i]=r.fe[j]})}m.roads=m.roads.filter(r=>!r.est);EST_TRACKS.delete(m);if(m===WM)wayRechart()}
// (the tracks laid: the way graph charted again with them (router.js wayRechart) and the land reckoned again over them (territory.js
// computeLand: a holding's claim reckoned again later, at a capture, would run along them while the rest did not))
// (every track laid: each mine and quarry with rock to one side turns its back to it again, as the land lies under all of them now:
// a track laid later, or a later holding's works, may have left one facing its first track)
function rockFaces(){for(const t of TOWNS)for(const l of t.lots||[]){const y=rockYaw(l);if(y!=null&&y!==l.yaw){l.yaw=y;relot(l)}}}
function tracksDone(){rockFaces();pensGrow();wayRechart();computeLand()}
// (a pasture's pen grown to PLOTS_GROW (estates.js) once the tracks are laid: on the free ground its layout would have taken beside
// it (fieldsFor), never on a road nor where one is painted (the art's line 2 px or more inside the tile, as tests/lots.js asks); a pen
// grown before (a save's) only takes its grown tiles again, the tracks laid again without them as they were first laid; _grew: tried,
// not saved)
// (pensBack: the grown tiles given up while the tracks are laid again in play (world/ringroads.js relay), as a load lays them
// (occMark kept): Gullhaven's track, laid again past its grown pen, ended a tile off a loaded game's, 2026-12-25)
function pensBack(){for(const t of TOWNS)for(const l of t.lots||[])if(l.grow)for(const [x,y] of l.plots.slice(l.plots.length-l.grow))if(OCC[y*MW+x]===l.id)OCC[y*MW+x]=0}
function pensGrow(){let hit=null;
  for(const t of TOWNS)for(const l of t.lots||[]){const n=PLOTS_GROW[l.k];if(!n||!l.plots)continue;
    if(l.grow){for(const [x,y] of l.plots.slice(l.plots.length-l.grow))OCC[y*MW+x]=l.id;continue}if(l._grew)continue;l._grew=true;
    if(!hit)hit=roadInteriorTiles();
    const f=fieldsFor(t,l,l.k,n,l.plots,hit);if(f.length>l.plots.length){l.grow=f.length-l.plots.length;l.plots=f;occMark(l,l.id)}}}
// (the tiles under a line through points pts (tiles), 8-connected and thin: as worldplace.js genRoads lays its roads)
function lineTiles(pts){const T=[];
  for(let k=1;k<pts.length;k++){const [ax,ay]=pts[k-1],[bx,by]=pts[k],st=Math.max(1,Math.ceil(Math.hypot(bx-ax,by-ay)*4));
    for(let s=k>1?1:0;s<=st;s++){const x=Math.floor(ax+(bx-ax)*s/st),y=Math.floor(ay+(by-ay)*s/st),i=y*MW+x;if(i===T[T.length-1])continue;
      if(T.length>=2){const p=T[T.length-2];if(Math.abs(p%MW-x)<=1&&Math.abs((p-p%MW)/MW-y)<=1)T.pop()}T.push(i)}}
  return T}
// (the line from a to b (tiles) as painted off every lot and field: no point of it LOT_ROAD px or more inside a tile one keeps)
function lotClear([ax,ay],[bx,by]){const n=Math.max(1,Math.ceil(Math.hypot(bx-ax,by-ay)*TILE/2)),e=LOT_ROAD/TILE;
  for(let s=0;s<=n;s++){const x=ax+(bx-ax)*s/n,y=ay+(by-ay)*s/n,tx=Math.floor(x),ty=Math.floor(y),fx=x-tx,fy=y-ty;if(Math.min(fx,fy,1-fx,1-fy)>=e&&occAt(tx,ty)>0)return false}
  return true}
function softClear(points) {
  const line = smoothRoadLine(points, 2);
  for (let i = 2; i < line.length; i += 2) {
    if (!lotClear([line[i - 2], line[i - 1]], [line[i], line[i + 1]])) return false;
  }
  return true;
}
// (a track's line from tile to tile, as the art rounds it (softClear) off every lot and field; else each leg pinned near its ends, 15%
// in, so its corners are rounded only that much: the Sunreach house a city's track's corner cut across)
function tight(pts,door){if(softClear([...pts,...door].flat()))return pts;const o=[pts[0]];
  for(let k=1;k<pts.length;k++){const [ax,ay]=pts[k-1],[bx,by]=pts[k];o.push([ax+(bx-ax)*.15,ay+(by-ay)*.15],[ax+(bx-ax)*.85,ay+(by-ay)*.85],pts[k])}return o}
/* (the ground a holding's estate tracks are laid over (estTrack): road, a road tile its people walk to; way, one a track may end on;
   free, one it may cross (lots: false, the lots as they stand may; never over a vein or a fishing ground: resources.js). inn: for
   a work within its walls. Clear of its walls (world/ringroads.js; the owner, 2026-12-07: "make it like a real castle layout": a
   gate stood wherever a track crossed them): no track through their line nor along it, it joins a road outside; a work within
   them keeps within. But by a postern (MapPlan#foots, plan.foot): a work's track comes in there, and on to a way within.
   And out of every other holding's planned curtain, world/castleplan.js: a work of Brinewatch's had its track through Tidewatch's
   corner; and off the wall of one walled with no plan, a city's, and out of what it rings: Coldmarch's track joined a road on
   Ashford's wall. Nor across a moat's water (MapPlan#ditch; the owner, 2026-12-10: "completely place around walls"): Coldmarch's
   lumber camp's track over Ashford's) */
function estGround(t,inn,lots=true){
  const K=tiles,Fe=WM.feat,xy=i=>[i%MW,(i-i%MW)/MW],pl=RingRoads.planOf(t),oth=CastlePlan.others(t),ow=TOWNS.filter(o=>o!==t&&!CastlePlan.of(o)).map(o=>RingRoads.planOf(o)).filter(Boolean),
    mo=new Set(TOWNS.flatMap(o=>{const p=wallOf(o)>0&&RingRoads.planOf(o);return p&&p.moat?p.moat.water.concat(p.moat.fill):[]})),
    off=i=>oth.some(p=>p.near(i,1))||ow.some(p=>p.side(i)<=0)||mo.has(i)||!!pl&&(inn?pl.side(i)>=0:pl.side(i)<0?!pl.foot.size:!pl.clear(i)&&!pl.foot.has(i)),
    road=i=>{const [x,y]=xy(i);return K[i]===T_ROAD&&!(Fe[i]&32)&&walkTo(t,x,y)},way=i=>road(i)&&!off(i),
    free=i=>{const [x,y]=xy(i),k=K[i];return x>0&&y>0&&x<MW-1&&y<MH-1&&passable(k)&&k!==T_ROAD&&k!==T_FORD&&!(lots&&OCC[i])&&DEP_AT[i]<0&&walkTo(t,x,y)&&!off(i)};
  return{road,way,free}}
/* (the tiles outside its walls a track can go from to a way (estGround, its lots as they stand aside), within its walk; Uint8Array
   over the map, kept a moment per holding: what an outer work's place must touch (estateSpot). Coldmarch's farm stood across a
   brook from its roads, Ashford's wall between them and the rest: no track could be laid to it. From the ways the roads join to its
   gate within its walk only, as estTrack would end it there: Saltmere's farm stood by a stretch of road cut off from the rest.
   Its harbour, fixed to its shore and laid first, is in the way of one as the water is (2026-12-31: Gullhaven's lumber camp stood on a
   strip its moat, a river and its harbour shut off, no way to it at all).
   all: from every way within its walk, the place's second try (estateSpot): its track may end on one, LOT_TRACK.cut dearer) */
const TRACK_REACH=[new WeakMap(),new WeakMap(),new WeakMap(),new WeakMap()];// (with no harbour, and with one, each first and all)
function trackReach(t,all){const pt=Layout.of(t).at('port'),M=TRACK_REACH[(all?1:0)+(pt?2:0)],k=M.get(t);if(k&&k.of===WM.roads&&k.n===WM.roads.length&&k.pt===pt)return k.at;
  const {road,way,free:dry}=estGround(t,false,false),free=i=>dry(i)&&!(pt&&OCC[i]===pt.id),w=lotWalk(t).all,at=new Uint8Array(MW*MH),q=[],g=new Uint8Array(MW*MH),G=[(t.ty+1)*MW+t.tx],inW=(X,Y)=>X>=w.x0&&Y>=w.y0&&X<w.x0+w.n&&Y<w.y0+w.n&&X>=0&&Y>=0&&X<MW&&Y<MH;
  // (no road at its gate, or all: from every way within its walk, as before)
  if(!all&&road(G[0]))g[G[0]]=1;else{G.pop();for(let y=w.y0;y<w.y0+w.n;y++)for(let x=w.x0;x<w.x0+w.n;x++)if(inW(x,y)&&road(y*MW+x)){g[y*MW+x]=1;G.push(y*MW+x)}}
  for(let h=0;h<G.length;h++){const i=G[h],x=i%MW,y=(i-x)/MW;if(way(i)){at[i]=1;q.push(i)}for(const [dx,dy] of DIR8){const X=x+dx,Y=y+dy,j=Y*MW+X;if(inW(X,Y)&&!g[j]&&road(j)){g[j]=1;G.push(j)}}}
  for(let h=0;h<q.length;h++){const i=q[h],x=i%MW,y=(i-x)/MW;for(const [dx,dy] of DIR8){const X=x+dx,Y=y+dy,j=Y*MW+X;if(!inW(X,Y)||at[j]||!free(j))continue;at[j]=1;q.push(j)}}
  M.set(t,{of:WM.roads,n:WM.roads.length,pt,at});return at}
function estTrack(t,l){
  const K=tiles,Fe=WM.feat,C=LOT_TRACK,n=l.n,fx=l.x+(n>>1),fy=l.y+n,xy=i=>[i%MW,(i-i%MW)/MW],cen=i=>[i%MW+.5,(i-i%MW)/MW+.5];
  const pl=RingRoads.planOf(t),{road,way,free}=estGround(t,!!pl&&pl.side(l.y*MW+l.x)<0);
  const side=i=>passable(K[i])&&OCC[i]<=0,step=(a,b)=>{const [ax,ay]=xy(a),[bx,by]=xy(b),dx=bx-ax,dy=by-ay;return Math.abs(dx)<=1&&Math.abs(dy)<=1&&(!dx||!dy||side(a+dx)&&side(a+dy*MW))};
  for(let y=fy-C.near;y<=fy+C.near;y++)for(let x=fx-C.near;x<=fx+C.near;x++)if(x>=0&&y>=0&&x<MW&&y<MH&&way(y*MW+x))return null;
  // the least-cost way from before the door (or beside the building or its fields, own) to a way, within the holding's walk
  const w=lotWalk(t).all,x0=w.x0,y0=w.y0,N=w.n,L=i=>{const [x,y]=xy(i);return x<x0||y<y0||x>=x0+N||y>=y0+N?-1:(y-y0)*N+x-x0},D=new Float64Array(N*N).fill(Infinity),fr=new Int32Array(N*N).fill(-1),H=new WayHeap();
  // (each way's cost on to the gate over the roads, LOT_TRACK.road a tile, 8 ways, within the walk: the track ends on the way that
  // brings its workers home soonest, not merely the nearest (one not joined to the gate there: LOT_TRACK.cut more))
  // (over the roads as they run, through its gates: a way outside its walls is joined to the gate by them)
  const G=new Float64Array(N*N).fill(Infinity),g0=(t.ty+1)*MW+t.tx;if(L(g0)>=0&&road(g0)){G[L(g0)]=0;H.push(0,g0)}
  while(H.n){const d=H.top,i=H.pop();if(d>G[L(i)])continue;for(const [dx,dy] of DIR8){const j=i+dx+dy*MW,r=L(j);if(r<0||!road(j))continue;const c=d+C.road*(dx&&dy?1.4142:1);if(c<G[r]){G[r]=c;H.push(c,j)}}}
  const own=[];lotTiles(l,(x,y)=>own.push(y*MW+x));for(const [x,y] of keptPlots(l))own.push(y*MW+x);const mine=new Set(own);
  for(const o of own)for(const s of [MW,-1,1,-MW]){const i=o+s,q=L(i),[x,y]=xy(i);if(q<0||!free(i))continue;const c=C.side*(Math.abs(x-fx)+Math.abs(y-fy));if(c<D[q]){D[q]=c;H.push(c,i)}}
  let to=-1,best=Infinity;
  // Connecting beside the centre would bend the approach through neighbouring lots.
  const cb=centreBox(t),yd=ROAD_GEOMETRY.yard+.5,besideCentre=i=>{const x=i%MW+.5,y=(i-i%MW)/MW+.5;return x>=cb.x-yd&&x<=cb.x+cb.n+yd&&y>=cb.y-yd&&y<cb.y+cb.n},
    before=i=>{const x=i%MW+.5,y=(i-i%MW)/MW+.5;return x>=cb.x-yd&&x<=cb.x+cb.n+yd&&y>=cb.y+cb.n&&y<=cb.y+cb.n+yd&&i!==(t.ty+1)*MW+t.tx};
  while(H.n&&H.top<best){const d=H.top,i=H.pop(),q=L(i);if(d>D[q])continue;if(way(i)){if(besideCentre(i))continue;const v=d+Math.min(G[q],C.cut)+(before(i)?C.front:0);if(v<best){best=v;to=i}continue}
    for(const [dx,dy] of DIR8){const j=i+dx+dy*MW,r=L(j);if(r<0||!(free(j)||way(j))||!step(i,j))continue;const k=K[j],c=d+(k===T_FOREST?C.wood:k===T_HILL?C.hill:1)*(dx&&dy?1.4142:1);if(c<D[r]){D[r]=c;fr[r]=i;H.push(c,j)}}}
  if(to<0)return null;const P=[];for(let i=to;i>=0;i=fr[L(i)])P.push(i);
  // (its door: on the building where its end is by it; by its field only: at the corner of the field's edge above it, which the
  // art reads as a door (RoadGeometry.atDoor), else none, its end on its own tile. A door on a field's edge was joined
  // to the track by it over the field: Bramley's farm, Dunrak's quarry. Below the building but off the middle of its face: at the
  // corner of that tile's edge nearer it, read as a door too: from the edge's middle Aeldown's lumber camp's was joined across its
  // corner to a track passing by)
  // straightened: each leg as far on as a straight line keeps to free ground (the way's own tile at its start), and its painted
  // line off every lot and field (lotClear: a corner the thin line steps past; and the line as the art rounds its corners, softClear)
  const ok=(T,a)=>T.every((i,k)=>(k||!a?free(i):i===P[0])&&(!k||step(T[k-1],i))),V=[0];
  for(let a=0;a<P.length-1;){let b=a+1;for(let e=a+2;e<P.length&&e<=a+C.pull;e++)if(ok(lineTiles([cen(P[a]),cen(P[e])]),!a)&&lotClear(cen(P[a]),cen(P[e])))b=e;V.push(b);a=b}
  const S=lineTiles(V.map(k=>cen(P[k]))),e=P[P.length-1],[ex,ey]=xy(e),nb=[MW,-1,1,-MW].map(s=>e+s),ob=nb.find(i=>mine.has(i)&&own.indexOf(i)<n*n),o=ob??nb.find(i=>mine.has(i)),
    door=ex===fx&&ey===fy?[[l.x+n/2,l.y+n]]:ob===e-MW?[[Math.abs(ex-l.x-n/2)<=Math.abs(ex+1-l.x-n/2)?ex:ex+1,ey]]:ob!=null?[[ex+.5+(o%MW-ex)/2,ey+.5+((o-o%MW)/MW-ey)/2]]:o===e-MW?[[ex,ey]]:[],
    T=S[0]===P[0]&&S[S.length-1]===e&&ok(S,true)&&softClear([...V.map(k=>cen(P[k])),...door].flat())?S:P,
    line=[...(T===S?V.map(k=>cen(P[k])):tight(P.map(cen),door)),...door].flat();
  // laid, kept, marked on the painted roads
  const r={laid:T.slice(1),was:[],fe:[]};for(const i of r.laid){r.was.push(K[i]);r.fe.push(Fe[i]);K[i]=T_ROAD;Fe[i]=Fe[i]&~64|128}
  // (the building turned to its track, where the track comes to it and not to its fields; a mine or a quarry keeps its back to the rock)
  if(o!=null&&rockYaw(l)==null&&o%MW>=l.x&&o%MW<l.x+n&&(o-o%MW)/MW>=l.y&&(o-o%MW)/MW<l.y+n){const y=faceDry(l,ex+.5,ey+.5);if(y!==l.yaw){l.yaw=y;relot(l)}}
  const L2=EST_TRACKS.get(WM)||[];L2.push(r);EST_TRACKS.set(WM,L2);WM.roads.push({a:'',b:'',kind:'track',est:t.name,path:T,line:[line]});
  if(ROAD_PAINT){const B=ROAD_PAINT,mk=(px,py)=>{for(let ty=Math.floor((py-LOT_ROAD)/TILE);ty<=Math.floor((py+LOT_ROAD)/TILE);ty++)for(let tx=Math.floor((px-LOT_ROAD)/TILE);tx<=Math.floor((px+LOT_ROAD)/TILE);tx++)if(tx>=0&&ty>=0&&tx<MW&&ty<MH)B[ty*MW+tx]=1};
    for(let k=2;k<line.length;k+=2){const ax=line[k-2]*TILE,ay=line[k-1]*TILE,bx=line[k]*TILE,by=line[k+1]*TILE,s=Math.max(1,Math.ceil(Math.hypot(bx-ax,by-ay)/2));for(let q=0;q<=s;q++)mk(ax+(bx-ax)*q/s,ay+(by-ay)*q/s)}}
  return r}
// a lot placed, taken away or changed: the painted world under it again (worldart.js WorldArt relot: its yard)
const relot=l=>{if(typeof WorldArt!=='undefined')WorldArt.relot(l)};
// (the older names: the layout's methods)
const initLots=t=>Layout.of(t).init();
const innerBox=t=>Layout.of(t).innerBox();
const wallBox=t=>Layout.of(t).wallBox();
const estateLot=(t,k,R,at,st)=>Layout.of(t).estateLot(k,R,at,st);
const syncLots=t=>Layout.of(t).sync();

/* building takes time (buildings.js Buildings: speed, days, progress, start, houseDone) */
const buildSpeed=t=>Buildings.of(t).speed();
const workDays=(t,lv)=>Buildings.of(t).days(lv);
const workProg=t=>Buildings.of(t).progress();
const startWork=(t,k,lv,at)=>Buildings.of(t).start(k,lv,at);
const houseDone=(t,w)=>Buildings.of(t).houseDone(w);

/* houses: what a new one costs */
const HOUSE_COST={gold:40,mats:{timber:6,tools:1}};
const HOUSE_DAYS=1;
// a holding's people may grow to the room its houses give (and its centre): a full holding grows no more and sends people away
const housingFull=t=>Layout.of(t).full();

/* placing a building by hand: a ghost follows the pointer, snapped to the grid, green where it may stand, red where not */
function placeRule(k){return k==='house'||INNER.includes(k)?{g:'open',inner:true,gap:'row'}:{g:k,inner:false,gap:true}}
function placeOk(t,k,x,y,n){
  const r=placeRule(k),ti=TOWNS.indexOf(t),P=r.inner&&CastlePlan.of(t),o=P&&P.out,slot=P&&P.takes(x,y,n);for(let j=0;j<n;j++)for(let i=0;i<n;i++)if(LAND[(y+j)*MW+x+i]!==ti)return false;
  if(r.inner&&LOT_GRID.on&&n>1&&!gridOn(t,x,y,n))return false;// (in a slot: LOT_GRID)
  if(P&&!slot&&x<=o.x1&&x+n-1>=o.x0&&y<=o.y1&&y+n-1>=o.y0)return false;// (within a plan's curtain: in a slot of its plan, world/castleplan.js)
  if(!lotFits(t,x,y,n,r.g,r.gap)||!lotWalks(t,x,y,n))return false;if(PLOTS[k]&&fieldsFor(t,{x,y,n},k).length<PLOTS_AT[k](1))return false;// room for its fields
  if(ESTATES[k]&&nearBandits(x+n/2-.5,y+n/2-.5,BANDIT_GAP+n/2+(PLOTS[k]?3:0)))return false;// too near a bandit camp or hideout
  const [cx,cy]=r.inner?centreMid(t):[t.tx,t.ty-1],d=Math.hypot(x+n/2-.5-cx,y+n/2-.5-cy);if(!slot&&d>(r.inner?handReach(n):k==='port'&&t.style==='port'?20:13))return false;
  if(!r.inner){const wb=wallBox(t);if(wb&&x+n>wb.x0-1&&x<=wb.x1+1&&y+n>wb.y0-1&&y<=wb.y1+1)return false}return true;
}
// (how far from its centre a building of the holding's own may be placed by hand; its free slots on the grid, [x, y] each)
const handReach=n=>LOT_GRID.on&&n>1?LOT_GRID.hand:10;
function placeSlots(t,k,n){const o=[];if(!LOT_GRID.on||n<2||!placeRule(k).inner)return o;const b=centreBox(t),c=LOT_GRID.cell,w=LOT_GRID.rows,h=LOT_GRID.hand+n,P=CastlePlan.of(t);
  // (a planned one's: its plan's free slots first)
  if(P){for(const [x,y] of P.slots(n))if(placeOk(t,k,x,y,n))o.push([x,y]);if(o.length)return o}
  for(let y=t.ty-n+1-Math.ceil(h/w)*w;y<=t.ty+h;y+=w)for(let x=b.x-Math.ceil(h/c)*c;x<=b.x+h;x+=c)if(placeOk(t,k,x,y,n))o.push([x,y]);return o}
// the lot's top-left tile for a pointer at world pixel (wx, wy): the pointer at its middle
// (t, k: a building of the holding's own goes into the slot nearest it, LOT_GRID)
const placeAt=(wx,wy,n,t,k)=>{let x=Math.floor(wx/TILE-n/2+.5),y=Math.floor(wy/TILE-n/2+.5);
  if(t&&n>1&&LOT_GRID.on&&placeRule(k).inner){const b=centreBox(t),c=LOT_GRID.cell;x=b.x+Math.round((x-b.x)/c)*c;y=t.ty-n+1+Math.round((y+n-1-t.ty)/LOT_GRID.rows)*LOT_GRID.rows}return{x,y}};
function startPlace(t,k){
  const R=seeded(G.day*7+t.seed+k.length),type=k==='house'?typeFor(t,'house',R):typeFor(t,k,R);
  const n=lotSize(type),what=k==='house'?'new house':ESTATES[k].n.toLowerCase(),grid=LOT_GRID.on&&n>1&&placeRule(k).inner,slots=grid?placeSlots(t,k,n):null;
  // (a holding's own building goes into a slot of its grid: none free, and nothing is handed to you)
  if(grid&&!slots.length){toast('There is no free slot for the '+what+' at '+t.name+'.');return}
  G.place={town:t.name,k,type,n,seed:Math.floor(R()*1e6),slots};G.town=null;hidePanel();G.mode='world';G.modal=false;
  toast('Choose where the '+what+' of '+t.name+' will stand: click a green '+(grid?'slot':'spot')+' (Esc to stop).');
}
function placeClick(wx,wy){
  const pl=G.place,t=pl&&townBy(pl.town);if(!t){G.place=null;return}const {x,y}=placeAt(wx,wy,pl.n,t,pl.k);
  if(!placeOk(t,pl.k,x,y,pl.n)){log('It cannot stand there.','bad');return}
  if(pl.k==='house')buildHouse(t,[x,y]);else buildAct(t,pl.k,[x,y]);
  if(t.work)G.place=null;
}
const buildHouse=(t,at)=>Buildings.of(t).house(at);
// pull a building down: half of what it last cost comes back; its estate is gone (buildings.js Buildings demolish)
const demolish=(t,l)=>Buildings.of(t).demolish(l);


