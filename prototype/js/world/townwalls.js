'use strict';
/* ---------- a holding's walls on the map (the owner, 2026-11-06: "make a wall for holding or estates": drawn and blocking; 2026-12-05:
   "can we then make this concept and plug into the real world map?", doc/FORTIFICATIONS_DESIGN.md step 3) ----------
   Every holding with walls (wallOf: a palisade or better) is ringed by them on the map: its plan there is world/mapplan.js MapPlan
   (the ring in its culture's shape round its real buildings, fitted to the land, a gate where each road crosses it), in the same
   pieces and types as its own plan's (world/defences.js), drawn by the same pictures (gfx/defenceart.js DefenceArt: each culture's
   walls, towers, gatehouses, its one great tower) at half their size, as the map draws its buildings. Its walls are shut on the
   router's layer (router.js holdShut: SHUT bit 4), so every way, every walker (world.js walk) and every march (wayLand) keeps to
   the gates. Drawn standing, sorted with the buildings by their feet (structures.js holdingEnts), where you have seen their
   ground. Made from the holding (TownWall.of, again when its buildings or its walls change): never saved. TOWN_WALL.on false: no
   walls on the map (the tests' harness: its fingerprints are of the map without them) ---------- */
/* TOWN_WALL, the one table. on; fences: a fence round a holding with no walls (FENCE; off: its picture is not made yet in the new
   walls). The ring (MapPlan): pad: the ground kept between its outermost building and the wall, tiles north, east, south and west
   (a south wall's picture stands over the rows behind it); land: the tiles of country round it its grid keeps; grow: the tiles its
   shape may grow by to hold its buildings; apart: the least half tiles between a tower where a wall ends and any other; bend: the same for one where a castle's wall turns round a ward narrower than the one before it, so a step of two tiles takes one (MapPlan notched); byGate: a gate's tower nearer one of its shape's (a corner's, a side's) than this many half tiles is not built, that one its own; shift: the tiles a side may move off a road that runs along it, tried in turn (out; in: negative; three out since 2026-12-06: Karn Hold's north wall, close behind its citadel once its houses stood round its heart, lay on a track for ten tiles, a row of gates, its works a tile and two out); merge: gates with this
   many tiles between them at most are one; wide: a gate's most tiles. clear: the tiles either side of its line kept clear of the
   woods. alarm: an army at war with it marching on it this near its walls (tiles), or you its foe outside them, shuts its gates; camp:
   its besiegers' camp this far out of a gate (tiles); deck: its wall its whole tile of the map, a deck two half tiles deep
   (MapPlan#widen; off: half a tile thick, as till 2026-12-06); diag: its cut corners drawn aslant (off: a stair of half tiles).
   A ring whole (the owner, 2026-12-06: "make sure there is no gap on walls and no overlap trees and walls ... Make sure the walls
   are aligned"): oct: a round wall is laid as eight sides, its corners cut this share of its shorter side (0: stepped, as it
   was); turn: its corners curved (MapPlan#curve): of: the share of a culture's walled holdings with curved walls (none: its corners
   cut straight); min, most: a curve's least and greatest depth, mids: from what
   depth on it has a tower along it, and a second, gate: clear of a gate by this, room: the least straight wall between two curves, wide:
   how much of its two half tiles' width its line takes (half tiles); salt: its hash's; stand: its wall stands in water and on rock (off: its line ends there); hold: how many times a building of the holding
   found in its line is taken inside and the ring laid again; clip: a square corner a road runs round on the line is cut this
   deep, so the road passes outside (half tiles); wet: a side with this many tiles of water along it moves off it as off a road;
   rise: how far a wall's picture stands over its half tile, px of the map (wall, a tower or gate, at its sides, at its foot):
   nothing the land grows stands with its picture's box in it, nor in its moat (picOf). dry (the owner, 2026-12-06: no water "into their manor area
   or through walls"): its sides set where its line crosses least water (MapPlan#dryOff): in, out: the tiles a side may move in
   and out; the cost on its line of a tile of water, of a bridge more (no gate stands on one), of one within it (pond), of a house or inner work left out, of a tile built on, of one a road runs
   along (near a tile of water's: no wall stands on a road, so a hole in it) (more than water's: no wall stands on a road, a hole in it), of each tile its sides move; least: its plan's size it may shrink to, off the water (a share), small: the cost of each
   tile a side is under its plan's size; grow: the tiles a side it moves may grow by to hold its buildings again, else it stays.
   dryOnly (the owner, 2026-12-10, of Brinewatch's curtain straight across its inlet: "First, dont spawn holding like this, wall
   should never cross the rivers"): no wall stands on water, a river's, a ford's, a lake's or the sea's: its curtain, its
   towers, its gates and its wards' walls. Its sides are set where its line holds none (dry never: a tile of water on it, so any
   dry box before a wet one); tight: the share of its plan's size it may shrink to for that; none such with its centre's bank's
   buildings in it: its centre's own box, hug tiles round it at the least, as dry as it lies, those across the water left
   outside. A water tile still on its line stands no wall (an open side to the water, the last resort). pool: a pond of so
   many tiles at most is no bank to its buildings (world/lots.js lotDryBox: Saltmere's houses kept to a third of its people by
   a one-tile pond), its line led round it. A castle's or a city's plan as dry (world/castleplan.js
   CastlePlan#cost), a river town's quay side walled on its bank (world/cityplan.js onQuay), a walled holding's buildings on
   its centre's bank and off the water (world/lots.js lotFits), and its place dry (world/worldplace.js PLACE_DRY). Off: as before
   moat (the owner, 2026-12-07: "build a moat ... Dont fix to these holdings just randomly select"; MapPlan#ditch): a ring of
   these walls or better (wall: 2 stone) has one round it by a hash of its place (salt) under share; off: none. width: its water,
   tiles out of its wall (the owner, 2026-12-10: "Moat should be wider"; 0: none); join: the most tiles of dry country between it
   and the world's water made water, so the two are one; shore: the dry land, tiles, that a bridge's far end leads on to, the fill
   left dry on the way; under: how far its water runs in under its wall's outer face (px of the
   map; under a gate none), so it meets the wall with no strip of ground showing; span, bank: what a tile of a road costs led
   within its water (a bridge there) and on its band's outer tiles (its water a tile narrower there), where no road round it is
   dry (MapPlan#moatWays: Highmoor's, a lake at its corner). high (the owner, 2026-12-28: "Do we even have a castle above the
   hills? The one without moat?", "Make them mixed varieties"; MapPlan.ringOf): its ground decides what the chance gives, a hill
   nothing, a low rise its cut left dry (as wide, no water), low ground water; sure: a world's castles on low ground have one moat among them at
   least (MapPlan.sure).
   ditch (doc/CASTLE_LINES_LEVELS_DESIGN.md §2.3, a hillfort's): a dry moat, laid as a moat is (MapPlan#ditch, dry) round a ring
   whose kit digs one (data/defences.js kits, ditch: a fort G's bank) and no moat of water then. width: its tiles out of its line
   (a hillfort's one, out of its bank); in a fight on the ring its earth is crossed as a marsh is (battle/ringworks.js).
   bank (doc/CASTLE_LAYOUT_DESIGN.md step 2, the land's hand; MapPlan#bank): a corner water or rock bites is cut along the
   bank. reach: how deep a cut may be, a share of its box's shorter side; what a shape costs: line a tile of its wall in water,
   rock one on rock, pond a tile of water within it; gain: what a cut must save, size: over this a half tile of its depth;
   off: none.
   step (the same; MapPlan#step): water or rock in a side's line: the wall steps round it, a tower at each step. long: the
   longest stretch of it stepped round, deep: how far in at most, tiles; share: and of its box's shorter side; off: none.
   Few gates (doc/CASTLE_LAYOUT_DESIGN.md step 1; the owner, 2026-12-07: "make it like a real castle layout"; MapPlan#rule):
   gates, by its kind (other: any not named): main: the gates it keeps, the greatest way first; pri: a gate after its first
   only for a road this great or greater (0 a great road, 1 any road); postern: small gates more, a tile wide, at a way it
   shut (none: off, a gate at every crossing as till then). round: a shut way's road led round (MapPlan#around): off: the
   tiles kept clear between it and the wall (its ditch's); from: how many tiles of its own way, from the first clear of the
   wall, it may leave by, each out dearer; reach: how far from the rim it may run (tiles); seek: how far along its own way a
   kept way is looked for; turn, road: a turn's cost, an old road's tile's (ground: 1). span: no run of wall between two
   towers longer than this (tiles; 0: its shape's own side towers, as till then). foot (MapPlan#foots): a work outside
   whose walk in is over round times the straight way and more tiles gets a postern, gap tiles from any other way, where it
   leaves at most save of that walk; reach: how far from the rim the walks are measured (tiles); off: none.
   approach (the owner, 2026-12-28: "Is this the main gate? Make sure the main gate is big enough and not blocked by environment
   or landscape"; MapPlan#fores, #before): the way before a main gate, side tiles more either side of it, out from its wall or
   its moat: long tiles of it bare (nothing grows there, no camp is pitched, no picture over it: clearOf, picOf), the first clean
   of them dry open ground; a road's stretch along the wall's line over run tiles long is no way in (MapPlan#rule). lift (TownWall.lifts):
   a wall's lift on the map along its line (the lowest of its own and the ground front px south of it, where its face's foot
   stands), smoothed pass times with its neighbours; look: half tiles up its column (and down one) a piece looks for its line;
   again: ms between its lifts made again till the ground under it is painted */
const MOAT_DECKS=new WeakMap();// (each ring's moat decks by its drawing, map px boxes: TownWall.deckAt)
const TOWN_WALL={on:true,fences:false,span:9,gates:{fort:{main:1,pri:0,postern:1},castle:{main:1,pri:0,postern:1},city:{main:4,pri:1,postern:0},other:{main:2,pri:1,postern:0}},
  round:{off:1,from:5,out:.2,reach:12,seek:40,turn:.4,road:.6},foot:{round:2,more:3,save:.7,gap:6,reach:24},approach:{side:1,long:6,clean:3,run:3},pad:[1,1,2,1],land:2,grow:6,apart:4,bend:5,byGate:4,shift:[1,2,-1,3],merge:1,wide:3,clear:1,alarm:16,camp:3,deck:true,diag:true,oct:.29,stand:{water:true,rock:true},hold:3,clip:7,turn:{min:5,most:27,mids:[11,21],gate:4,room:6,wide:1.75,salt:7741,of:{sylvan:1,ashgor:1,league:.8,vale:.5}},wet:3,rise:{wall:30,tower:64,side:3,foot:4},dryOnly:true,dry:{in:16,out:3,water:100,bridge:600,pond:1,lot:6,built:1000,road:90,size:.05,least:.7,small:8,grow:2,never:1e5,tight:.4,hug:1,pool:4},moat:{wall:2,share:.4,salt:9127,high:true,sure:true,width:2,join:2,shore:40,under:10,span:12,bank:3},ditch:{width:1},bank:{reach:.4,line:3,rock:1,pond:1,gain:3,size:.2},step:{long:8,deep:3,share:.25},lift:{pass:24,look:4,front:[8,15],again:400}};
/* (the owner, 2026-11-06: "the wall may be based on the holdings as well, if very poor they may start from none; think it like an
   upgrade") a fence: a wattle fence round a holding with no walls (fenceOf: t.fence once set), the first step before a palisade,
   drawn and blocking as a wall is but no wall in a fight (no siege, no defender's level). At the start (fenceStart), by what it
   has: its estates' levels and up to 2 by a hash of its place (start: the score for one, by its kind; salt); poor ones none. Later an upgrade: a
   realm's or the free folk's grows one by itself once it prospers (pros, by daily chance a day, gold and mats from its stock);
   yours you build in its Fortification (gold, mats, days) */
const FENCE={start:{town:8,village:6,hamlet:3.5},salt:4411,pros:65,daily:.05,gold:30,mats:{timber:12},days:2};
const fenceOf=t=>!TOWN_WALL.on||!TOWN_WALL.fences?0:t.fence!=null?t.fence:TownWall.fenceStart(t);
class TownWall{
  // its ring, or null (no walls, no lots, off): {plan (its MapPlan), x0, y0, x1, y1 (its rim's box, tiles), c (its corners' cut,
  // tiles), parts: [{i, x, y}] (each tile a wall stands on), shut: [tile index] (its walls' and its moat's), gates: [tile index] (its gates' and open ways')}:
  // the same one while its plan is (router.js holdShut reads it again only when it changes)
  static of(t){if(!TOWN_WALL.on||!t||!t.lots||t.gone||wallOf(t)<=0)return null;const p=MapPlan.of(t);
    return p.walls||(p.walls={plan:p,...p.box,c:p.cut>>1,parts:p.shut.map(i=>({i,x:i%MW,y:(i-i%MW)/MW})),shut:p.moat?p.shut.concat(p.moat.water,p.moat.fill):p.shut,gates:p.open})}
  // (is tile (x, y) within ring r's walls)
  static inside(r,x,y){return r.plan.holds(x,y)}
  // (its corners round it, for an outline: px, field (x, y) by its tiles' middles)
  static outline(r){const c=r.c||0,a=[[r.x0+c,r.y0],[r.x1-c,r.y0],[r.x1,r.y0+c],[r.x1,r.y1-c],[r.x1-c,r.y1],[r.x0+c,r.y1],[r.x0,r.y1-c],[r.x0,r.y0+c]];return a}
  // (a fence at the start: a hamlet or village with no walls, its estates' levels and up to 2 more by a hash of its place at FENCE.start's by its kind)
  static fenceStart(t){const S=FENCE.start[t.kind];if(wallOf(t)>0||S==null)return 0;const B=t.bld?Object.values(t.bld).reduce((a,v)=>a+(v||0),0):0;return B+2*hash(t.tx,t.ty,FENCE.salt)>=S?1:0}
  // (its day (world/buildings.js Buildings day): its fence as it started kept; one with none grows one as it prospers, but yours)
  static fenceDay(t){if(!TOWN_WALL.on||!TOWN_WALL.fences)return;if(t.fence==null)t.fence=TownWall.fenceStart(t);if(t.fence||wallOf(t)>0||t.owner==='player'||t.work||t.gone)return;
    if((t.pros||0)<FENCE.pros||rngOf('fences').next()>=FENCE.daily||!t.econ||t.econ.lacking(FENCE.mats).length)return;t.econ.take(FENCE.mats);t.fence=1;
    if(Math.hypot(t.x-P.x,t.y-P.y)<vis()*1.5)log('The folk of '+t.name+' raise a fence round it.','muted')}
  // (whoever stands on a wall just raised steps off it: to the nearest open tile (the parties, the beasts, the critters, you))
  static evict(shut){const S=new Set(shut),W2=typeof W!=='undefined'?W:{},who=[P,...(W2.lords||[]),...(W2.caravans||[]),...bandits,...(W2.refugees||[]),...(W2.monsters||[]),...(W2.critters||[]),...(W2.patrols||[]),...(W2.folk||[])];
    for(const o of who){if(!o||o.x==null)continue;const tx=Math.floor(o.x/TILE),ty=Math.floor(o.y/TILE);if(!S.has(ty*MW+tx))continue;
      for(let r=1;r<6;r++){let done=false;for(let j=-r;j<=r&&!done;j++)for(let i=-r;i<=r;i++){const x=tx+i,y=ty+j;if(Math.max(Math.abs(i),Math.abs(j))!==r||!passable(tAt(x,y))||S.has(y*MW+x)||TownWall.at(x,y))continue;o.x=(x+.5)*TILE;o.y=(y+.5)*TILE;done=true;break}if(done)break}}}
  /* (the owner, 2026-11-06: gates shut to its foes) its gates shut: while it is besieged (a lord's siege, yours), an army at war with
     it marches on it within TOWN_WALL.alarm tiles of its walls (its rim's box), or you, its foe, stand outside them that near; then no one passes (holdShut
     shuts its gates too), and its besiegers camp outside a gate (camp) */
  static shutTo(t){const r=TownWall.of(t);if(!r)return false;if(t.besiegers().length||mySiege(t)||ArmySiege.on(t))return true;const A=TOWN_WALL.alarm*TILE,near=o=>Math.hypot(Math.max(r.x0*TILE-o.x,0,o.x-(r.x1+1)*TILE),Math.max(r.y0*TILE-o.y,0,o.y-(r.y1+1)*TILE))<A;
    if(t.owner&&W.lords.some(l=>!l.dead&&!l.inside&&l.tgt===t.name&&l.state==='march'&&atWar(l.fac,t.owner)&&near(l)))return true;
    const tx=Math.floor(P.x/TILE),ty=Math.floor(P.y/TILE),inside=TownWall.inside(r,tx,ty);return foeAt(t)&&near(P)&&!inside}
  // (where its besiegers camp: TOWN_WALL.camp tiles out of the gate nearest from (an army, you); null with no walls or no gate)
  static camp(t,from){const r=TownWall.of(t);if(!r||!r.gates.length)return null;let best=null,bd=Infinity;
    for(const i of r.gates){const x=i%MW,y=(i-x)/MW,d=Math.hypot((x+.5)*TILE-from.x,(y+.5)*TILE-from.y);if(d<bd){bd=d;best=[x,y]}}
    // (out from its middle, through that gate, TOWN_WALL.camp tiles)
    const [x,y]=best,c=TOWN_WALL.camp,mx=(r.x0+r.x1)/2,my=(r.y0+r.y1)/2,ox=x+.5-mx,oy=y+.5-my,ax=Math.abs(ox)/(r.x1-r.x0+1),ay=Math.abs(oy)/(r.y1-r.y0+1),dx=ax>=ay*.6?Math.sign(ox)*c:0,dy=ay>=ax*.6?Math.sign(oy)*c:0;return{x:(x+.5+dx)*TILE,y:(y+.5+dy)*TILE}}
  // (its colour on the full map and the minimap: stone, a palisade's timber, a fence's wattle)
  static mapCol(t){const L=wallOf(t);return L>=2?'#e4ddd0':L===1?'#b06a3c':'#c8a06a'}
  // (the way before each of its main gates, bare (TOWN_WALL.approach): mark(x, y, w, h) in px)
  static fores(r,mark){for(const [x0,y0,x1,y1] of r.plan.fores())mark(x0*TILE,y0*TILE,(x1-x0+1)*TILE,(y1-y0+1)*TILE)}
  // (the ground its walls keep clear of trees and growth: their line and TOWN_WALL.clear tiles either side, its gates too; mark(x, y, w, h) in px)
  static clearOf(t,mark){const r=TownWall.of(t);if(!r)return;TownWall.fores(r,mark);const c=TOWN_WALL.clear;for(const i of r.shut.concat(r.gates)){const x=i%MW,y=(i-x)/MW;mark((x-c)*TILE,(y-c)*TILE,(2*c+1)*TILE,(2*c+1)*TILE)}}
  /* (where its picture stands on the map, for the land's nature: no tree, bush or rock is put where its own picture would lie
     over a wall's (the owner, 2026-12-06: "no overlap trees and walls"; gfx/worldterrain.js terrainProps reads the plan's mask,
     gfx/worldart.js worldArtPlan wall). Each half tile a wall, a tower or a gate stands on, and what rises over it
     (TOWN_WALL.rise: a wall's px, a tower's and a gatehouse's; side: px either side; foot: px before it); mark(x, y, w, h) in px) */
  static picOf(t,mark){const r=TownWall.of(t);if(!r)return;TownWall.fores(r,mark);const p=r.plan,S=p.S,X=TOWN_WALL.rise,h=TILE/2,[ox,oy]=p.px(0,0);
    // (its wards' own walls with it: world/mapplan.js WallLine)
    for(const L of [p,...(p.lines||[])]){const tall=new Uint8Array(S*S);for(const g of L.gates)for(let y=g.y;y<g.y+g.h;y++)for(let x=g.x;x<g.x+g.w;x++)if(x>=0&&y>=0&&x<S&&y<S)tall[y*S+x]=1;
      for(let i=0;i<S*S;i++){const up=L.block[i]||tall[i]?X.tower:L.ring[i]||L.fore[i]?X.wall:0;if(up)mark(ox+(i%S)*h-X.side,oy+((i/S)|0)*h-up,h+2*X.side,h+up+X.foot)}}
    // (and its towers of eight sides, at its cut corners and its walls' ends, as high as a tower (gfx/defenceart.js DefenceArt.octas: plan px, twice the map's))
    for(const o of DefenceArt.octas(p)){const w=o.a*1.1;mark(ox+(o.x-w)/2-X.side,oy+(o.y-o.a)/2-X.tower,w+2*X.side,o.a+X.tower+X.foot)}
    // (and its lists: bare, a concentric castle's (world/castleplan.js CastlePlan#listTiles))
    if(p.plan&&p.plan.main)for(const v of p.plan.listTiles()){const x=v%MW,y=(v-x)/MW;mark(x*TILE,y*TILE,TILE,TILE)}
    // (and its moat's tiles: no bush or reed stands in its water, MapPlan#ditch)
    if(p.moat)for(const v of p.moat.water.concat(p.moat.bridge,p.moat.fill,p.moat.span)){const x=v%MW,y=(v-x)/MW;mark(x*TILE,y*TILE,TILE,TILE)}}
  /* (the moats as the map's painter reads them: still water as a pond's, its shore curved, its colours by depth and climate the
     map's own (gfx/tileground.js tgCorners, gfx/tileatlas.js atlasChunk, gfx/worldart.js worldArtPlan; the owner, 2026-12-10:
     "consider them as water and make sure they blend well with water and other tiles"), its banks earthen as a river's, no beach.
     at: each tile 1 a moat's water (under its bridges too), 2 a tile of a moated ring's line beside it, 3 a tile within it beside
     that, 4 a road left on its band (MapPlan#ditch road); lip: each such line tile's 16 x 16 game px, 1 where the water runs: out of its wall's outer face (MapPlan#faceOut: a cut
     corner's aslant) and TOWN_WALL.moat.under px in under it, a gate's or an open way's to its face only; so it meets the wall's
     foot whatever its line's shape. lv: each of its water's tiles its level (its relief's, world/worldgen.js reliefOf): its moat's
     lowest and that of the world's water by it, so it lies level, no fall within it (Sunreach's, over a rise). The same while its
     rings' plans are) */
  static moats(){const ps=[];for(const t of TOWNS){const r=TownWall.of(t);if(r&&r.plan.moat&&!r.plan.moat.dry)ps.push(r.plan)}const C=TownWall.mo;if(C&&C.ps.length===ps.length&&C.ps.every((p,i)=>p===ps[i]))return C;
    const at=new Uint8Array(MW*MH),lip=new Map(),U=2*TOWN_WALL.moat.under,by=(v,k)=>{const x=v%MW,y=(v-x)/MW;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const a=x+i,b=y+j;if(a>=0&&b>=0&&a<MW&&b<MH&&at[b*MW+a]===k)return true}return false};
    const LV=WM.lv||(WM.lv=reliefOf(WM)),lv=new Map();
    for(const p of ps){const m=p.moat,W=m.water.concat(m.fill,m.bridge,m.span);let l=1e9;for(const v of W){at[v]=1;const x=v%MW,y=(v-x)/MW;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const u=(y+j)*MW+x+i;if(!i&&!j||x+i>=0&&y+j>=0&&x+i<MW&&y+j<MH&&tiles[u]===T_WATER)l=Math.min(l,LV[!i&&!j?v:u])}}
      for(const v of W)lv.set(v,l);for(const v of m.road)if(!at[v])at[v]=4}
    for(const p of ps){const open=new Set(p.open),x0=p.ox*TILE,y0=p.oy*TILE;for(const v of p.shut.concat(p.open)){if(at[v]||!by(v,1))continue;const L=new Uint8Array(256),u=open.has(v)?0:-U,gx=(v%MW)*TILE,gy=Math.floor(v/MW)*TILE;let n=0;
        for(let b=0;b<16;b++)for(let a=0;a<16;a++)if(p.faceOut(2*(gx+a-x0)+1,2*(gy+b-y0)+1)>u){L[b*16+a]=1;n++}if(n){at[v]=2;lip.set(v,L)}}}
    for(const p of ps){const x0=p.box.x0-1,y0=p.box.y0-1;for(let y=y0;y<=p.box.y1+1;y++)for(let x=x0;x<=p.box.x1+1;x++){const v=y*MW+x;if(x>=0&&y>=0&&x<MW&&y<MH&&!at[v]&&p.side(v)<0&&by(v,2))at[v]=3}}
    return TownWall.mo={ps,at,lip,lv}}
  // (on a moat's bridge deck at map px (x, y), as drawn (gfx/defenceart.js MoatArt.bridges): who stands there stands on it, not in the
  //  water under it (gfx/marchdraw.js wadeAt; the 3D view's decks, gfx/bridges3d.js MoatDecks3D). Only over a moat's water tile; each
  //  ring's decks kept with its drawing (MOAT_DECKS))
  static deckAt(x,y){return !!TownWall.deckOf(x,y,0)}
  // (the deck whose box holds (x, y), or out px about it: [x0, y0, x1, y1], null none)
  static deckOf(x,y,out){if(!TOWN_WALL.on||!(x>=0&&y>=0&&x<MW*TILE&&y<MH*TILE))return null;const tx=Math.floor(x/TILE),ty=Math.floor(y/TILE);if(TownWall.moats().at[ty*MW+tx]!==1)return null;
    for(const t of TOWNS){const r=TownWall.of(t),b=r&&r.plan.moat&&r.plan.box;if(!b||tx<b.x0-4||tx>b.x1+4||ty<b.y0-4||ty>b.y1+4)continue;const A=TownWall.shown(t,r);
      let D=MOAT_DECKS.get(A);if(!D)MOAT_DECKS.set(A,D=A.filter(q=>q.part==='bridge'&&Math.min(q.w,q.h)>3).map(q=>[q.x,q.y,q.x+q.w,q.y+q.h]));
      for(const d of D)if(x>=d[0]-out&&x<=d[2]+out&&y>=d[1]-out&&y<=d[3]+out)return d}
    return null}
  /* (a moat's deck is narrower than its way's tile: over the water beside it nobody walks (the owner, 2026-12-24: "Recheck bridge
     collision"). offDeck: (x, y) on such a way's tile, past its deck's sides less a body's room; onDeck: moved back on, or null; its
     ends open. Its long way is its crossing) */
  static offDeck(x,y){return !!TownWall.onDeck(x,y)}
  static onDeck(x,y){const k=Math.floor(y/TILE)*MW+Math.floor(x/TILE);if(TownWall.mo?.at[k]!==1||!walkTile(k))return null;const d=TownWall.deckOf(x,y,TILE/2);if(!d)return null;
    const w=d[2]-d[0],h=d[3]-d[1],lie=w>h,c=lie?(d[1]+d[3])/2:(d[0]+d[2])/2,r=Math.max(1,Math.min(w,h)/2-WORLD_WAYS.bridge.body),q=(lie?y:x)-c;if(Math.abs(q)<=r||Math.abs(q)>TILE/2)return null;
    const p=c+Math.sign(q)*r;return lie?[x,p]:[p,y]}
  /* (the tiles where a step of the land under a stone wall shows as its revetment (doc/CASTLE_LINES_LEVELS_DESIGN.md §3.3; gfx/
     tileatlas.js draws its face in courses, TileSet.faceOf kind 4): each stone ring's curtain and its wards' own walls, and the
     tiles beside them (the step may lie a tile off); a timber ring has none. Kept while the rings are the same) */
  // (the tiles within any ring's walls, its court: the land's light damped there, TILE_ATLAS.light court; kept while the rings are the same)
  static courts(){const rs=TOWNS.map(t=>TownWall.of(t)).filter(Boolean),C=TownWall.ct;if(C&&C.rs.length===rs.length&&C.rs.every((r,i)=>r===rs[i]))return C.at;
    const at=new Uint8Array(MW*MH);for(const r of rs){const p=r.plan,n=p.S>>1;for(let y=p.oy;y<p.oy+n;y++)for(let x=p.ox;x<p.ox+n;x++)if(p.holds(x,y))at[y*MW+x]=1}
    TownWall.ct={rs,at};return at}
  static revets(){const ps=[];for(const t of TOWNS){const r=TownWall.of(t),w=r&&r.plan.def&&r.plan.def.wallRow({k:'tower'});if(w&&w.mat!=='stakes'&&w.mat!=='log')ps.push(r.plan)}
    const C=TownWall.rv;if(C&&C.ps.length===ps.length&&C.ps.every((p,i)=>p===ps[i]))return C.at;
    const at=new Uint8Array(MW*MH),mark=v=>{const x=v%MW,y=(v-x)/MW;for(const [a,b] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]]){const u=x+a,w=y+b;if(u>=0&&w>=0&&u<MW&&w<MH)at[w*MW+u]=1}};
    for(const p of ps){for(const v of p.shut)mark(v);for(const w of p.lines||[])for(let j=0;j<w.full.length;j++)if(w.full[j]){const v=p.tile(j%p.S,(j/p.S)|0);if(v>=0)mark(v)}}
    TownWall.rv={ps,at};return at}
  // (a ring raised or changed (router.js holdShut): its band kept clear on the painter's plan, and its chunks painted again; with
  // other gates, the plan made again, its roads led through them (gfx/worldart.js wallLead), and their speed (RoadBand))
  static repaint(r){if(!r||typeof WorldArt==='undefined')return;const A=WorldArt,c=TOWN_WALL.clear;
    if(A.plan&&(A.plan.gsig!=null&&A.plan.gsig!==wallSig(wallGates())||A.plan.mo&&A.plan.mo!==TownWall.moats())){A.plan=null;if(typeof RoadBand!=='undefined')RoadBand.touch()}
    if(A.plan){TownWall.fores(r,(x,y,w,h)=>A.plan.clear.fill(x,y,w,h));for(const i of r.shut.concat(r.gates)){const x=i%MW,y=(i-x)/MW;A.plan.clear.fill((x-c)*TILE,(y-c)*TILE,(2*c+1)*TILE,(2*c+1)*TILE)}
      if(A.plan.wall)TownWall.picOf(r.plan.t,(x,y,w,h)=>A.plan.wall.fill(x|0,y|0,w,h))}
    const M=TOWN_WALL.moat,a=PX.WN_APRON+TILE*(c+1+(r.plan.moat?M.width+M.join+1:0))+TOWN_WALL.rise.tower;A.forget(r.x0*TILE-a,r.y0*TILE-a,(r.x1+1)*TILE+a,(r.y1+1)*TILE+a)}
  // (is tile (tx, ty) one of a ring's walls: SHUT's bit 4, router.js)
  static at(tx,ty){return !!SHUT&&tx>=0&&ty>=0&&tx<MW&&ty<MH&&(SHUT[ty*MW+tx]&4)>0}
  /* its walls among the buildings: each piece of its picture (DefenceArt: a wall's tile, a tower, a gatehouse, its standard) at
     half its size, by its feet, where you have seen its ground; at its land's lift, as its buildings are: drawn where it
     stands and lifted with what stands (worldterrain.js liftDraw), once (2026-12-06: its place was up by the lift already, so
     on raised ground a wall stood twice as high as its land, 88 px at Karn Hold's north) */
  /* (the dry ditches' earth laid flat on the ground in the 3D view (gfx/terrain3d.js Flat3D make; the owner, 2026-12-28, "Make them
     mixed varieties": a castle on a low rise has its moat's cut dry): there its pictures stood up as cards behind its walls, the
     ditch not seen at all and the ground shut for no reason you could see. Each walled holding's by the view; ents leaves them out) */
  static ditches(cam){for(const t of TOWNS){const r=TownWall.of(t),m=r&&r.plan.moat,b=m&&m.dry&&r.plan.box,T=TILE;if(!b||(b.x1+4)*T<cam.x||(b.x0-4)*T>cam.x+VW||(b.y1+4)*T<cam.y||(b.y0-4)*T>cam.y+VH)continue;
      for(const q of TownWall.shown(t,r))if(q.part==='ditch')ctx.drawImage(q.img,q.x-cam.x,q.y-cam.y,q.w,q.h)}}
  // (its towers of eight sides (gfx/defenceart.js DefenceArt.octa) drawn cut away at their walk's height: those one of yours stands in, in a fight at it (their names))
  static cutAway(t){const f=typeof RingWorks!=='undefined'?RingWorks.live(t):null,cut=new Set();if(f)for(const m of B.units)if(m.team===0&&m.hp>0&&f.high(m.x,m.y)){const o=f.octIn(m);if(o)cut.add(o.i)}return cut}
  // (a tower's flag, its pole's foot z over its place: planted there in the 3D view, else flown as a hall's (structures.js drawFlag))
  static flag(q,cam){const {b,x,y,z}=q.fly,s=(x*7+y)|0;
    if(typeof World3D==='undefined'||!World3D.flagAt(b,x,y,s,flagSizes(HOLD_FLAG),HOLD_FLAG.pole,q.up+z))drawFlag(b,x-cam.x,y-z-cam.y,s,HOLD_FLAG)}
  static ents(t,ents,cam){const r=TownWall.of(t);if(!r)return;const u=1/sceneRes(),cut=TownWall.cutAway(t),flat=typeof World3D!=='undefined'&&World3D.live();
    for(const q of TownWall.shown(t,r)){const X=q.x-cam.x,Y=q.y-cam.y;if(X>VW||X+q.w<0||Y-q.up>VH||Y+q.h<0||!seenTile(q.tx,q.ty)||flat&&q.part==='ditch')continue;if(q.oct!=null&&(q.room>0)!==cut.has(q.oct))continue;
      ents.push({x:q.x+q.w/2,ly:q.foot-1,y:q.foot-1,lift:q.up,wp:q,f:()=>{if(q.fly)return TownWall.flag(q,cam);const x=Math.round(X/u)*u,y=Math.round(Y/u)*u;if(!q.crest)ctx.drawImage(q.frames?q.frames[Math.floor(performance.now()/1000*SETTLE_ART.moat.lap.fps)%q.frames.length]:q.img,x,y,q.w,q.h);if(q.solid)depthPic(scaledPic(q.img,.5),x,y,q.fr)}})}}
  // (its picture's pieces on the map: [{img, x, y, w, h (px), up (its ground's lift), foot (its ground line), tx, ty (its foot's tile), strip: a strip of a cut corner drawn aslant (its corner +1), oct, room: a tower astride one's and which of its pictures (DefenceArt.octa: 0 whole, 1 and 2 cut away), solid: it stands (not a
  // passage's dark, a banner, rubble), fly: a tower's flag ({b, x, y, z}: whose, its tower's middle and top), crest: a wall's south parapet, its wall's own pixels, not drawn again: only a picture of the
  // depth's before the men on its walk (battle/ringworks.js footOf), fr: its ground line's row in its picture, frames: a moat's lap's loop, the one for now drawn}]; in its holder's colours as you last saw them, its
  // gates shut while they are (holdShut) and while it is stormed, a breach an assault left open in it, and what has fallen in the
  // fight being fought at it (battle/ringworks.js RingWorks pic); kept on its picture. Each standing piece is a picture of the
  // depth's (gfx/depth.js depthPic): a man behind a wall is covered by it, one of yours showing through, in a fight on the map too)
  // (what its pictures show now, [[spec, scars]]: its ring's, then its wards' own walls (world/mapplan.js WallLine), their gates open, no scar their own)
  static specs(t,r,fight=typeof RingWorks!=='undefined'?RingWorks.live(t):null){const p=r.plan,col=inSight(t.x,t.y)?facCol(t):t._memCol||facCol(t);
    const S0={W:p.S,clim:t.clim||climAt(t.x,t.y),cul:p.cul,wall:p.wall,seed:t.seed,col,dev:t.owner?facDev(t.owner):null,flat:true,at:t};// (at: the holding, for core/letgo.js)
    return [[{...S0,lay:p,shut:!!HOLD_SHUT.ring.get(t)?.closed||!!fight},fight?fight.pic:Scars.of(t)],...(p.lines||[]).map(L=>[{...S0,lay:L,shut:false},null])]}
  static art(t,r){const sp=TownWall.specs(t,r);return TownWall.laid(r.plan,sp,sp.map(([S,sc])=>DefenceArt.of(S,sc)))}
  // (its pieces to show this frame: art(), made by its steps while the map runs (core/frametime.js ModelAhead), those last shown till then)
  static shown(t,r){const W=TownWall.last;let sp=ModelAhead.live&&TownWall.unready(t,true);if(sp){ModelAhead.run(Math.hypot(t.x-P.x,t.y-P.y)<vis()+WALL_WARM.due,ms=>TownWall.ahead(sp,ms));sp=TownWall.unready(t,true)}
    if(sp)return W.get(t)||WALL_NONE;const A=TownWall.art(t,r);if(W.get(t)!==A)W.set(t,A);return A}
  static last=new WeakMap();
  // (its drawings D, one a spec of sp, as pieces on the map)
  static laid(p,sp,[A,...I]){
    [A,...I].forEach((D,k)=>{if(D.map){if(!D.liftOk&&performance.now()-D.liftT>TOWN_WALL.lift.again)TownWall.relift(D);return}const [ox,oy]=p.px(0,0);
      // (what an assault left (world/scars.js Scars) is its drawing's own: a heap where a tile was brought down, a battered one cracked)
      D.map=D.pieces.map(q=>{const w=q.img.width/2,h=q.img.height/2,x=ox+q.px/2,foot=oy+q.y/2;return{img:q.img,x,y:oy+q.py/2,up:0,wall:true,w,h,foot,part:q.part,fly:q.flag&&{b:q.flag.b,x:ox+q.flag.x/2,y:oy+q.flag.y/2,z:q.flag.z/2},solid:!!q.prop&&!q.flag&&(!q.part||q.part==='over'||q.part==='leaf'||q.part==='crest'),crest:q.part==='crest',frames:q.frames,strip:q.strip||0,oct:q.oct,room:q.room||0,fr:Math.round(foot-oy-q.py/2)-1,tx:Math.floor((x+w/2)/TILE),ty:Math.floor((foot-1)/TILE),mod:q.mod}});D.lay=sp[k][0].lay;D.o=[ox,oy];TownWall.relift(D)});
    if(!I.length)return A.map;if(A.all&&I.every((D,i)=>A.allOf[i]===D.map))return A.all;A.allOf=I.map(D=>D.map);return A.all=A.map.concat(...I.map(D=>D.map))}
  /* (a ring's lift on the map, half tile by half tile of its line (the owner, 2026-12-11, of Wardenhall's south wall on the
     mountain's edge: "Make sure the wall align with mountain edge and no clipping or weird non connected joint"): each piece had
     its own ground's lift at its foot, so on a slope its deck, its face and its foot stood apart, and two columns side by side up
     to 15 px apart. Now each half tile of its line (its wall's and its towers') the land's lift there, or the ground's in front of it
     where that is lower (a moat's water: its wall stands in it, as it did; a rock's edge higher: drawn over its foot), smoothed along the line
     (TOWN_WALL.lift.pass times with its neighbours), whole px; kept in TownWall.ups (a half tile of the map each, -1 none) for
     liftOn. The land in front higher than its wall is drawn over its foot (worldterrain.js liftFront): it stands on the rock's
     edge, not over it) */
  // (its pieces' lifts (lifts, liftOn), made again every TOWN_WALL.lift.again ms till the ground under its line is painted (liftOk:
  // the painted ground's lift there, else the land's own, world/ground.js WorldGround.height; caught once, a wall stood 40 px off its moat))
  static relift(D){D.liftT=performance.now();D.liftOk=TownWall.lifts(D.lay,D,D.o[0],D.o[1]);for(const q of D.map)q.up=TownWall.liftOn(q.x+q.w/2,q.foot-1)}
  static lifts(L,D,ox,oy){const S=L.S,X=TOWN_WALL.lift,W2=MW*2,line=new Uint8Array(S*S);if(!TownWall.ups||TownWall.ups.length!==W2*MH*2)TownWall.ups=new Int16Array(W2*MH*2).fill(-1);
    for(let i=0;i<S*S;i++)if(L.ring[i])line[i]=1;for(const c of D.towers||[]){const n=Math.round(c.T/TILE);for(let b=0;b<n;b++)for(let a=0;a<n;a++){const x=c.x+a,y=c.y+b;if(x>=0&&y>=0&&x<S&&y<S)line[y*S+x]=1}}
    const la=typeof liftAt==='function'?liftAt:()=>0,WA=typeof WorldArt!=='undefined'?WorldArt:null,painted=(x,y)=>{if(!WA)return true;const c=WA.chunks.get(Math.floor(y/CHUNK)*WA.cols+Math.floor(x/CHUNK));return !!(c&&c.lift)};let ok=true;const cs=[],v=new Float32Array(S*S);for(let i=0;i<S*S;i++)if(line[i]){const x=i%S,y=(i-x)/S;const X0=ox+x*8+4,Y0=oy+y*8+4;cs.push(i);v[i]=Math.min(la(X0,Y0),...X.front.map(d=>la(X0,Y0+d)));if(ok&&!painted(X0,Y0+X.front[X.front.length-1]))ok=false}
    for(let k=0;k<X.pass;k++){const n=v.slice();for(const i of cs){const x=i%S;let s=v[i],m=1;for(const j of [x>0?i-1:-1,x<S-1?i+1:-1,i-S,i+S])if(j>=0&&j<S*S&&line[j]){s+=v[j];m++}n[i]=s/m}v.set(n)}
    const hx=Math.round(ox/8),hy=Math.round(oy/8);for(const i of cs){const x=hx+i%S,y=hy+((i/S)|0);if(x>=0&&y>=0&&x<W2&&y<MH*2)TownWall.ups[y*W2+x]=Math.round(v[i])}return ok}
  /* (the lift a thing on a wall is drawn at, at map px (x, y): its line's (lifts) up its column, TOWN_WALL.lift.look half tiles
     at most (and one down); else its ground's. Its pieces' and the men on its walks' and towers' (wallwatch.js, a fight's: render.js drawUnit)) */
  static liftOn(x,y){const U=TownWall.ups,W2=MW*2,cx=Math.floor(x/8),cy=Math.floor(y/8);if(U&&cx>=0&&cx<W2)for(let d=0;d<=TOWN_WALL.lift.look+1;d++){const yy=d>TOWN_WALL.lift.look?cy+1:cy-d;if(yy<0||yy>=MH*2)continue;const u=U[yy*W2+cx];if(u>=0)return u}return typeof liftAt==='function'?liftAt(x,y):0}
  /* (the owner, 2026-12-10: "So what's cause lagging? When there are walls in the map": a ring's picture took 0.3-2 s, in one
     frame, the first time it came near) its pictures made ahead in the frame's spare time (main.js paintIdle), a piece at a time
     (gfx/defenceart.js DefenceArt.ahead), the nearest ring in reach (WALL_WARM r past the view) first, the way you go counted
     (ahead, as the buildings' are: gfx/structures.js lotWarm); not in a fight. The same pictures art() makes: there, one begun is finished */
  static warm(ms){const W=WALL_WARM;if(!W.on||!TOWN_WALL.on||typeof TOWNS==='undefined'||!(ms>=W.min)||G.mode==='battle')return false;
    const V=vis(),w=LOT_WARM.way||{dx:0,dy:0};let best=null,bs=Infinity;
    for(const t of TOWNS){if(!t.lots||t.gone||wallOf(t)<=0)continue;const dx=t.x-P.x,dy=t.y-P.y,d=Math.hypot(dx,dy);if(d>V+W.r)continue;const sc=d-W.ahead*(dx*w.dx+dy*w.dy);if(sc>=bs)continue;
      const sp=TownWall.unready(t);if(sp){bs=sc;best=sp}}
    return !!best&&TownWall.ahead(best,ms)}
  // (holding t's ring's pieces whose pictures are not made yet, or null; made for ms: gfx/farview.js FarChunk too)
  // (now: as it is drawn this frame, a fight at it with it)
  static unready(t,now){const r=TownWall.of(t),sp=r&&(now?TownWall.specs(t,r):TownWall.specs(t,r,null));return sp&&sp.some(([S,c])=>!S.lay.art||S.lay.art.key!==DefenceArt.keyOf(S,c))?sp:null}
  static ahead(sp,ms){const t0=performance.now();for(const [S,sc] of sp)if(!DefenceArt.ahead(S,sc,ms-(performance.now()-t0)))return true;WALL_WARM.n++;return true}
}
const WALL_NONE=[];// (no walls made yet to show: TownWall.shown)
// (made ahead: on, how far past the view (px), how much the way you go counts, the least spare time it starts in (ms); rings made, how many; due: this near past your sight its walls are in view, about)
const WALL_WARM={on:true,due:300,r:1400,ahead:.6,min:4,n:0};
