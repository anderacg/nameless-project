'use strict';
/* ---------- the generator's placement, stages 7-9 (doc/WORLD_DESIGN.md §8.8, §8.11, §8.12, §15.2.1): holdings, roads with their
   crossings, bandit camps; worldgen.js runs them (GEN_STAGES) with its stage context g, and their checks (§8.14) are set on its
   rows here (placeCheck). Seeded and isolated as worldgen.js (§8.1): no Math.random, rnd, rint or pick; no Math.hypot, sin, cos,
   exp, pow, log or atan2 (tests/structure.js reads this file's text).
   7. holdings: each people's liking of the land (placeSuit); a capital per realm, the best sites at least 0.3 x the map's diagonal
      apart (less, a tenth at a time, where no draw keeps them so) with their nearest rivals at like distances; each realm grown
      from its capital by Poisson-disc candidates within 40 tiles of its own (more where the holdings are sparser), liking room,
      kinds by rules (castles high and facing rivals, towns on rivers and coasts, villages on fertile land),
      the spacing table (PLACE_GAP); ports on harbour water (portWater: the sea, an inland sea or a big lake, a navigable or great
      river), stilt villages in the swamp, each centre on dry ground (placeDry), a walled one's ring too (placeRing, PLACE_DRY);
      names from syllables, prices
      and notes from the land; lords past each realm's four (D10: WM.lords). Classic: the 37 holdings whole, at their anchors
      snapped to a suitable tile within 4, one that keeps its hint (CLASSIC_HINTS: placeHint) and its own climate first; a walled
      one's ring dry before both (PLACE_DRY: none so within 4, the nearest within its reach).
   8. roads: a spanning tree and each holding's two nearest, great roads (between cities, towns and castles) before tracks, each
      from gate to gate (the holdings' centres and the ring beside and behind each shut: placeBox, so it comes in from in front)
      by a least-cost search in 8 ways (diagonals x1.4142, no corner cut past water or a peak) over the ground's costs, crossing
      water only straight across: a bridge (3 tiles of water at most), a ford (tracks, streams and rivers short of great, never
      a flooding one) or a ferry (great rivers, at towns and ports). Each road's new stretches are string-pulled and their
      corners rounded (its line, at any angle), then laid on the tiles under that line, 8-connected. Then a river's crossings at
      most 60 tiles apart wherever a crossing can be made; each holding's rivers crossed near it (placeHoldXing: both banks
      within its reach on foot); and a town by a bridge its realm's bridge town. Classic: Stonebridge's bridge over the great
      river laid first.
   9. camps: density(map)'s camps (grown with the land), Poisson-disc in the fringe: 6-16 tiles from the roads, 14 from the holdings, reachable.
   Crossings: i, j the land tiles at each end, tiles the water between (a ferry's stays water). Roads: path the tiles a to b,
   line its own stretches as polylines [[x, y, x, y...]...] in tiles (a tile's centre at +.5; a holding's end at its gate,
   (tx, ty + 1)); a stretch it shares with an earlier road is that road's, and where it leaves or joins one it ends on its line */
/* the classic holdings' anchors (§8.15 step 1), in CLASSIC_PLACES' order, on the classic seed's Normal map (448 x 320): each
   realm's centroid doubled, each holding's offset from it x1.4; Ashford (36, 40) comes to (83, 85), Karn Hold (172, 44) to
   (338, 78). Stage 7 puts each on a suitable tile near its anchor */
function classicAnchors(){
  const C={};for(const p of CLASSIC_PLACES){const c=C[p.realm]||(C[p.realm]={x:0,y:0,n:0});c.x+=p.tx;c.y+=p.ty;c.n++}
  return CLASSIC_PLACES.map(p=>{const c=C[p.realm],cx=c.x/c.n,cy=c.y/c.n;return{name:p.name,tx:Math.round(cx*2+(p.tx-cx)*1.4),ty:Math.round(cy*2+(p.ty-cy)*1.4)}})}
// (the tile nearest (x, y), ring by ring (the larger of dx, dy) up to r, where ok(tx, ty) holds: [tx, ty], or null)
function genNear(m,x,y,r,ok){for(let d=0;d<=r;d++)for(let k=-d;k<=d;k++)for(const [tx,ty] of [[x+k,y-d],[x+k,y+d],[x-d,y+k],[x+d,y+k]])if(m.has(tx,ty)&&ok(tx,ty))return [tx,ty];return null}
// (tiles by their distance (4 ways, up to cap) from those where is(i) holds: a Uint8Array)
function* genFar(g,is,cap){
  const m=g.map,W=m.w,N=W*m.h,D=new Uint8Array(N).fill(cap=cap||255),q=new Int32Array(N);let a=0,b=0;
  for(let i=0;i<N;i++)if(is(i)){D[i]=0;q[b++]=i}
  while(a<b){const i=q[a++],d=D[i]+1,x=i%W;if(d>=cap)continue;
    if(x>0&&D[i-1]>d){D[i-1]=d;q[b++]=i-1}if(x<W-1&&D[i+1]>d){D[i+1]=d;q[b++]=i+1}if(i>=W&&D[i-W]>d){D[i-W]=d;q[b++]=i-W}if(i+W<N&&D[i+W]>d){D[i+W]=d;q[b++]=i+W}
    if((a&8191)===0&&g.tick())yield}
  return D}

// ---- the rules' tables
// each realm's people (its liking of the land, its names); the League takes its sites' by the water
const PLACE_PEOPLE={vale:'human',karn:'dwarf',sylvan:'elf',horde:'orc',salt:'league'};
// each realm's share of the holdings (37 at Normal: 8/7/7/7/8), and its kinds in the classic mix (from CLASSIC_PLACES)
const PLACE_SHARE={vale:8,karn:7,sylvan:7,horde:7,salt:8};
const PLACE_REALMS=Object.keys(PLACE_SHARE);
// the least distance (tiles) between two kinds (§8.8; capitals: PLACE.cap x the map's diagonal; the owner, 2026-11-14, "make sure
// that holdings are not too close to each other (spread out more)": about 1.3 x the old, were city-town 30, town-town 26, village 16,
// hamlet 12), times the world's widening (PLACE_WIDE, below: placeGap)
const PLACE_GAP={city:{town:39,castle:39,fort:31,village:31,hamlet:23},fort:{fort:21,castle:23,town:26,village:21,hamlet:18},town:{town:34,castle:31,village:26,hamlet:21},castle:{castle:31,village:23,hamlet:21},village:{village:21,hamlet:18},hamlet:{hamlet:16}};
/* as far apart as the land takes (the owner, 2026-11-28: "Please make holding spread more, they seems too close to eachother it
   should be 100 more spread", "I mean each holding should not too close to each other, make holding like town, city more spread"):
   a world's holdings are placed with every least distance of PLACE_GAP, the reach of a new one from its realm's own (PLACE.reach)
   and the fair start's (PLACE.day) times its widening: most (2: twice as far) at its first tries, step less every tries tries its
   checks fail (too few fit, a capital with no fair start, the realms' land unbalanced), down to 1, the spacing as it was, for its
   last 8 tries as ever. So each world is as wide as its own land takes and never loses a holding to it: at a flat 2 a Normal
   world's 15 holdings fitted on the stage's last try on two seeds of seven, and 18 asked for left 7 to 13. The widening a world
   was placed at is kept on its map (wide) and read by its hamlets, its checks and the tests. The Classic world: 1, its holdings
   where they are */
const PLACE_WIDE={most:2,step:.2,tries:2};
const placeWide=n=>Math.max(1,Math.round((PLACE_WIDE.most-PLACE_WIDE.step*Math.floor(n/PLACE_WIDE.tries))*10)/10);
// (the tries the holdings' stage has before one holding fewer a realm: those at each widening over 1, then 8 at 1)
const placeWideTries=()=>Math.round((PLACE_WIDE.most-1)/PLACE_WIDE.step)*PLACE_WIDE.tries+8;
let PLACE_K=1;// (the widening of the world being placed: genHoldings, genHamlets)
const placeGap=(a,b,k=PLACE_K)=>Math.round((PLACE_GAP[a]&&PLACE_GAP[a][b]||PLACE_GAP[b]&&PLACE_GAP[b][a]||0)*k);
/* the numbers: reach (a new holding within this of its realm's own, x the world's widening: PLACE_WIDE), cap (capitals apart, x the
   diagonal), skew (capitals' nearest
   rivals within this share of their mean), suit (a capital's least liking), day (tiles: a day's travel, for a fair start, x the
   world's widening), land
   (a realm's suitable tiles within landR of its capital, at Normal: x1.5 at Large, x2.4 at Huge), lords ([holdings, lords a
   realm] points, D10), bridge, ford, ferry (the most water each spans), mouth (tiles of a river's mouth, or any open water, a new
   crossing keeps off: placeMouth), gap (a river's crossings at most this far apart), apart
   (another crossing's end no new crossing's end comes within, tiles: placeApart), near (the same of a crossing of its own river:
   a river's crossings at least this far apart, wherever a road can still be laid), spread
   (each realm's land within this share of their mean: placeRealmLand), even (the same, asked of the holdings as stage 7 places
   them: under spread, as the roads laid after can move a realm's land some 10% more with the fewer holdings of 2026-10-22).
   Spread over the land (the owner's fourth play-test: "the Huge saltwell world bunches 53 holdings into one corner"): capMin, where
   no draw keeps the capitals cap apart, the gap shrunk by a tenth at a time down to this share of it (never each people's best site
   whatever the gap, which bunched them); space, the spacing (tiles) reach is made for, 37 holdings at Normal: where the land a
   holding has is wider (sqrt(land / holdings)), reach and room grow with it (Normal's 27 x1.18, Huge's 66 x1.75); room, a new
   holding's liking for room, up to room[0] for room[1] tiles (x that growth) clear past its spacing; pull, its pull toward its
   capital, a share a hundred tiles; regrow, the realms grown from their capitals at most this many times a try (placeEven; 5 since
   the centres keep to dry ground, placeDry, 2026-10-22: Large s2 balanced at its fourth). fordTown: a ford with an end within this
   many tiles (the larger of dx, dy) of a town, city, castle or fort is built a bridge (the owner, 2026-11-15: "There's case where
   the city not build a bridge which is weird because it has a road connected to the edge": a road down to a ford by a castle read
   as a road into the river); 0: fords anywhere, as before. stair: the most levels a bridge's two banks may stand apart (the owner,
   2026-12-01: "the bridge require same level land to be no stair, or going to higher one will require stair", "not too dramatic
   stair"; a level is a terrace's step): its deck at the higher bank, its stairs down to the lower; more, no bridge there, the road
   crosses elsewhere (placeLevel) */
const PLACE={reach:40,cap:.3,skew:.25,suit:.6,day:60,land:2000,landR:90,lords:[[37,4],[55,6],[90,9],[200,18]],bridge:3,ford:3,ferry:12,mouth:2,gap:60,apart:3,near:12,spread:.3,even:.24,
  capMin:.6,space:54,room:[.3,30],pull:.05,regrow:5,fordTown:8,stair:1};
// the land a realm's holdings will claim, reckoned as territory.js does at the start (placeRealmLand): its travel cost by tile kind
// (its LAND_COST, which loads after the generator runs; 0 closed) and a holding's first growth past its kind's reach (its GROW0)
const PLACE_CLAIM={cost:[1,1.7,1.5,0,.8,4,1.5],grow:4};
// names: starts and ends per people (§8.8), unique in a world; lords' titles and names
const PLACE_SYL={
  human:[['Ash','Brook','Mill','Oak','Thorn','Ward','Cold','High','Bram','Ald'],['ford','wick','hollow','brook','hurst','march','moor','ley','stead']],
  dwarf:[['Karn','Dun','Iron','Coal','Granite','Deep','Grim','Thra'],['hold','rak','vein','forge','gate','delve','heim']],
  elf:[['Elder','Silver','Willow','Moss','Moon','Fern','Lin','Ael'],['glen','bough','mere','dell','well','down']],
  orc:[['Grey','Sun','Skull','Bone','Dust','Red','Scorch','Gor'],['well','reach','rock','pit','fang','spire','maw']]};
const LORD_SYL={
  human:[['Lord','Lady','Ser'],['Al','Bran','Cor','Ed','Gar','Hal','Mar','Ro','Wil','Ber','Os','Tam'],['dric','wen','win','mund','ric','ena','ard','old','ys']],
  dwarf:[['Thane'],['Bor','Hro','Da','Gim','Thra','Dur','Ba','Gro','Nor','Kil'],['ka','th','in','ra','li','nar','gun','dri','vi']],
  elf:[['Lady','Lord','Warden'],['Ith','Cae','Sy','Fae','Ela','Ae','Lin','Thal','Ny','Ere'],['riel','lan','las','lar','wen','dor','ion','nis']],
  orc:[['Warchief','Chief'],['Ul','Gash','Mok','Gru','Raz','Dur','Gor','Sna','Ur','Bol'],['gra','kk','ka','zug','bash','nak','rok','ga']],
  league:[['Admiral','Captain'],['Al','Bran','Cass','Ed','Ivo','Mar','Ner','Ro','Sel','Tam'],['ric','wen','a','ard','o','ys','elle','an']]};
// a man's title and its woman's (the owner, 2026-11-01: "add females"): a lord drawn with one of these is a woman when the hash of
// the name's syllables says so (core/pronouns.js genderHash; no draw), and takes the woman's title. Lord and Lady are drawn as
// they are; Ser, Warden, Admiral and Captain are either
const LORD_SHE={Thane:'Clanmother',Warchief:'Warmother',Chief:'Chieftess'};
// Names have their own stream. Legacy draws still run so changing names does not move the terrain or settlements.
class WorldNames{
 constructor(s,attempt=0){this.s=s.names;this.R=seeded(seedNum('world-names:'+(this.s.seed||s.seed)+':'+attempt));this.used=new Set();this.people=new Set();this.pl=0;this.ld=0}
 draw(a){return a[Math.floor(this.R()*a.length)]}
 unique(make,used){for(let i=0;i<500;i++){const n=make(i),key=n.toLowerCase();if(!used.has(key)){used.add(key);return n}}let i=2,n=make(0);while(used.has((n+' '+i).toLowerCase()))i++;n+=' '+i;used.add(n.toLowerCase());return n}
 place(culture,familiar){const custom=this.s.places?.[this.pl++];if(custom)return this.unique(i=>custom+(i?' '+(i+1):''),this.used);
  if(this.s.style==='familiar')return this.unique(i=>familiar+(i?' '+(i+1):''),this.used);
  const [A,B]=WORLD_NAMING.places[culture]||WORLD_NAMING.places.human;return this.unique(()=>this.draw(A)+this.draw(B),this.used);
 }
 lords(n,original){const out={},titles=Object.values(LORD_SYL).flatMap(a=>a[0]).concat(Object.values(LORD_SHE)),titled=name=>titles.some(t=>name.startsWith(t+' '));
  for(const fac of PLACE_REALMS){const c=PLACE_PEOPLE[fac],[T]=LORD_SYL[c],L=out[fac]=[],base=original?.[fac]||FACS[fac].lords;
   for(let i=0;i<n;i++){const custom=this.s.lords?.[this.ld++];if(!custom&&this.s.style==='familiar'){L.push(this.unique(j=>base[i]+(j?' '+(j+1):''),this.people));continue}
    L.push(this.unique(()=>{const name=custom||this.draw(WORLD_NAMING.given[c])+' '+this.draw(WORLD_NAMING.bynames[c]);if(titled(name))return name;
     const sex=custom?genderHash(name):WORLD_NAMING.women[c].includes(name.split(' ')[0])?'f':'m',ti=this.draw(T),title=ti==='Lord'||ti==='Lady'?(sex==='f'?'Lady':'Lord'):ti;return (LORD_SHE[title]&&sex==='f'?LORD_SHE[title]:title)+' '+name},this.people));
   }
  }return out;
 }
}
// prices: each people's (as today's holdings'), moved by the land (placeMod)
const PLACE_MOD={human:{grain:.8,iron:1.35,cloth:1.1,timber:1,furs:1.3,spice:1.4},dwarf:{grain:1.3,iron:.75,cloth:1.3,timber:1.2,furs:.8,spice:1.5},
  elf:{grain:.95,iron:1.4,cloth:.85,timber:.65,furs:1.35,spice:1.25},orc:{grain:1.05,iron:1.3,cloth:1.4,timber:1.5,furs:1.2,spice:.65}};
const PLACE_WORD={human:'human',dwarf:'dwarven',elf:'elven',orc:'orc',league:'League'};

/* the fields stages 7-9 read (once a world; g.work.place): distances (tiles, 4 ways, to 255) to sea or lake water (dW), rivers
   (dR), navigable rivers (dN), peaks (dM) and forest (dF); each river tile's river (rv, -1 elsewhere) and its place along that
   river's path (rp); bodies of water (wl, 4 ways; sea: the largest at the map's rim); harbour water (pw: portWater) and the distance
   to its standing water (dH: the sea, an inland sea, a big lake); the water's sums (wa: placeWaterSums, PLACE_DRY on); the land a road can join (conn: walkable land,
   rivers, and water a bridge spans, never a pond's or an oasis's; main its largest piece); the big oases' shores (oa: within
   PLACE_OASIS.near of one's pool); the ponds' and oases' water (pond: worldgen.js m.ponds, m.oases [{i, r, tiles}...]: never
   bridged nor crossed, the roads go round) */
function* placeFields(g){
  const m=g.map,W=m.w,H=m.h,N=W*H,K=m.kind,Rv=m.river,F={};
  F.dW=yield* genFar(g,i=>K[i]===T_WATER&&!(Rv[i]&3));F.dR=yield* genFar(g,i=>(Rv[i]&3)>0);F.dN=yield* genFar(g,i=>(Rv[i]&4)>0);
  F.dM=yield* genFar(g,i=>K[i]===T_MOUNT);F.dF=yield* genFar(g,i=>K[i]===T_FOREST);
  const rv=F.rv=new Int16Array(N).fill(-1),rp=F.rp=new Int32Array(N),q=[];
  for(const r of m.rivers)r.path.forEach((i,k)=>{if(rv[i]<0){rv[i]=r.id;rp[i]=k;q.push(i)}});
  for(let a=0;a<q.length;a++){const i=q[a],x=i%W,y=(i-x)/W;for(const [dx,dy] of DIR8){const nx=x+dx,ny=y+dy,j=ny*W+nx;if(m.has(nx,ny)&&rv[j]<0&&(Rv[j]&3)){rv[j]=rv[i];rp[j]=rp[i];q.push(j)}}}
  F.wl=new Int32Array(N);const ws=yield* genPieces(g,F.wl,i=>K[i]===T_WATER);F.sea=-1;
  for(let i=0;i<N;i++){const x=i%W,y=(i-x)/W;if((x===0||y===0||x===W-1||y===H-1)&&F.wl[i]>=0&&(F.sea<0||ws[F.wl[i]]>ws[F.sea]))F.sea=F.wl[i]}
  const run=F.run=placeRuns(m),pond=F.pond=new Uint8Array(N);F.conn=new Int32Array(N);
  for(const o of [...m.ponds||[],...m.oases||[]])for(const i of o.tiles||[o.i])pond[i]=1;
  const cs=yield* genPieces(g,F.conn,i=>K[i]!==T_MOUNT&&(K[i]!==T_WATER||(Rv[i]&3)>0||run[i]<=PLACE.bridge&&!pond[i]));
  F.main=cs.indexOf(Math.max(...cs));F.oa=placeOases(m);F.pw=portWater(m);F.dH=yield* genFar(g,i=>F.pw[i]===2&&!(Rv[i]&3));if(PLACE_DRY.on)F.wa=placeWaterSums(m);return F}
/* the big oases (the desert's spring pools, worldgen.js: m.oases [{i, its centre tile, r, its radius in tiles, big}]): a desert
   people likes the land round one (the owner's: "desert and swamp near water"), the orcs most (placeSuit: PLACE_OASIS by people),
   so a big oasis may draw a holding beside it; near: tiles past its radius. A byte a tile (1 near one) */
const PLACE_OASIS={near:4,orc:.35,league:.2};
function placeOases(m){const W=m.w,O=new Uint8Array(W*m.h);
  for(const o of m.oases||[]){if(!o.big)continue;const ox=o.i%W,oy=(o.i-ox)/W,e=o.r+PLACE_OASIS.near;
    for(let y=oy-e;y<=oy+e;y++)for(let x=ox-e;x<=ox+e;x++)if(m.has(x,y)&&(x-ox)*(x-ox)+(y-oy)*(y-oy)<=e*e)O[y*W+x]=1}
  return O}
// (each water tile's span: the shorter of its straight runs of water, across and down, to 255)
function placeRuns(m){const W=m.w,H=m.h,K=m.kind,S=new Uint8Array(W*H).fill(255);
  for(let y=0;y<H;y++)for(let x=0;x<W;){if(K[y*W+x]!==T_WATER){x++;continue}let e=x;while(e<W&&K[y*W+e]===T_WATER)e++;for(let k=x;k<e;k++)S[y*W+k]=Math.min(255,e-x);x=e}
  for(let x=0;x<W;x++)for(let y=0;y<H;){if(K[y*W+x]!==T_WATER){y++;continue}let e=y;while(e<H&&K[e*W+x]===T_WATER)e++;for(let k=y;k<e;k++)S[k*W+x]=Math.min(S[k*W+x],e-y);y=e}
  return S}
// how much a people likes tile i (about 0-1; §8.8's likes and avoids); the League by harbour water (dH: the sea, an inland sea or
// a big lake, never a pond or a small lake since 2026-10-22) and navigable rivers; and by a big oasis (PLACE_OASIS). For a kind
// walled at the start (placeWalled), its water outside its ring as near as another's by its gate (from its dry box's edge: placeRingR)
function placeSuit(m,F,p,i,kind){return placeLike(m,F,p,i,kind)+(F.oa&&F.oa[i]?PLACE_OASIS[p]||0:0)}
function placeLike(m,F,p,i,kind){
  const o=placeRingR(kind),far=v=>Math.max(0,v-o),
    c=m.clim[i],k=m.kind[i],f=m.feat[i],GR=CLIM.grass,FR=CLIM.frost,DE=CLIM.desert,SW=CLIM.swamp,dR=far(F.dR[i]),dW=far(F.dW[i]),dM=F.dM[i],dF=F.dF[i];
  if(p==='human')return(c===GR?.45:c===FR?.1:c===SW?.05:0)+(k===T_OPEN?.2:k===T_HILL?.05:0)+(dR<=3?.25:dR<=8?.1:0)+(f&1?.1:0)-(f&8?.3:0)-(dM<6?.3:0);
  if(p==='dwarf')return(dM<=4?.4:dM<=10?.2:0)+(k===T_HILL?.2:0)+(c===FR?.25:c===GR?(m.temp[i]<110?.2:.05):-.4)+(dR<=3&&dM<=10?.1:0);
  if(p==='elf')return(dF<=2&&!(f&8)?.35:dF<=5?.15:0)+(c===GR?.3:c===SW?.05:-.5)+(dR<=3&&dF<=4?.15:0)+(k===T_OPEN?.1:0);
  if(p==='orc')return(c===DE?.45:c===SW?.3:c===GR&&m.temp[i]>150?.15:c===FR?-.6:0)+(dW<=6||dR<=4?.3:0)+(k===T_OPEN?.1:0);
  const dH=far(F.dH[i]),dN=far(F.dN[i]);return(dH<=2?.5:0)+(dN<=2?.4:0)+(dR<=3&&dH<=4?.2:0)-(dH>6&&dN>4?.4:0)+(c===GR||c===SW?.1:0)}
// (the body of water a port at tile i sails from: water within 2 (n) that is harbour water (portWater: the owner's play-test of
// 2026-10-22; it was the open sea's or a navigable river's, which let a small lake on a river in); else -1. A walled one's
// within PLACE_DRY shore, outside its ring: placePortOf)
function placePort(m,F,i,n=2){const W=m.w,x=i%W,y=(i-x)/W;let r=-1;
  for(let b=-n;b<=n;b++)for(let a=-n;a<=n;a++){const j=(y+b)*W+x+a;if(m.has(x+a,y+b)&&F.pw[j]===2&&r<0)r=F.wl[j]}return r}
// (how far a port of this kind may stand from its harbour water: 2, a walled one's ring's room and PLACE_DRY.shore more)
const placePortReach=kind=>placeWalled(kind)?placeRingR(kind)+PLACE_DRY.shore:2;
const placePortOf=(m,F,i,kind)=>placePort(m,F,i,placePortReach(kind));
/* (the water a port may sail from (the owner's play-test, 2026-10-22: "port should spawn only at a huge river; cannot spawn by a
   small pond, small lake or oasis"), a byte a tile: 2 harbour water, a port town's (its style, its harbour, ships and docks):
   standing water (no river's) in a body (4 ways) of PLACE_PORT.min tiles or more (the sea, an inland sea, a big lake), or a
   navigable or great river; 1 a fishing pier's, any holding's port estate (lots.js): a smaller lake, or a river PLACE_PORT.pier
   wide or more; 0 none: land, a pond's or an oasis's water (worldgen.js m.ponds, m.oases), a stream. Made once a world, as its
   water first stands (stage 7: before a road's fords and bridges), kept on the map) */
const PLACE_PORT={min:400,pier:2};
function portWater(m){if(m._portw)return m._portw;
  const W=m.w,N=W*m.h,K=m.kind,Rv=m.river,P=new Uint8Array(N),L=new Int32Array(N).fill(-1),q=new Int32Array(N),sea=i=>K[i]===T_WATER&&!(Rv[i]&3);
  for(let s=0;s<N;s++){if(L[s]>=0||!sea(s))continue;let a=0,b=0;L[s]=s;q[b++]=s;
    while(a<b){const i=q[a++],x=i%W;for(const j of [x>0?i-1:-1,x<W-1?i+1:-1,i-W,i+W])if(j>=0&&j<N&&L[j]<0&&sea(j)){L[j]=s;q[b++]=j}}
    for(let k=0;k<b;k++)P[q[k]]=b>=PLACE_PORT.min?2:1}
  for(let i=0;i<N;i++){const r=Rv[i];if(K[i]===T_WATER&&r&3)P[i]=r&4||(r&3)===3?2:(r&3)>=PLACE_PORT.pier?1:0}
  for(const o of [...m.ponds||[],...m.oases||[]])for(const i of o.tiles||[o.i])P[i]=0;
  Object.defineProperty(m,'_portw',{value:P,configurable:true});return P}
// (the tiles reached from tile s over walkable ground, 4 ways, and over ferries; shut: fords on flooding rivers closed)
function placeReach(m,s,shut){
  const W=m.w,H=m.h,N=W*H,K=m.kind,Rd=new Uint8Array(N),q=new Int32Array(N),fx=new Map();let a=0,b=0;
  for(const c of m.crossings)if(c.kind==='ferry'){fx.set(c.i,c.j);fx.set(c.j,c.i)}
  const go=j=>{if(!Rd[j]&&passable(K[j])&&!(shut&&K[j]===T_FORD&&(m.river[j]&32))){Rd[j]=1;q[b++]=j}};go(s);
  while(a<b){const i=q[a++],x=i%W;if(x>0)go(i-1);if(x<W-1)go(i+1);if(i>=W)go(i-W);if(i+W<N)go(i+W);if(fx.has(i))go(fx.get(i))}
  return Rd}
/* (the classic hints (CLASSIC_HINTS) a holding's tile keeps, by its name: tile i => true where it does. A League port (sea): water
   of the sea within 2 (a walled one's within PLACE_DRY shore, outside its ring). The river's town (river, bridge): a bridge's span of the great river within 3 (placeNarrows). The island's
   village (island): land ringed by water, off the main land (rivers count as land, the sea and lakes not)) */
function* placeHint(g,F){const m=g.map,W=m.w,o={};
  for(const h of g.hints||[]){
    if(h.kind==='sea')for(const p of h.ports){const n=placePortReach((CLASSIC_PLACES.find(q=>q.name===p)||{}).kind);o[p]=i=>placeShore(m,i,j=>F.wl[j]===F.sea,n)>=0}
    if(h.kind==='river'&&h.bridge)o[h.at]=i=>!!placeNarrows(m,F,i%W,(i-i%W)/W,3);
    if(h.kind==='island'){const L=new Int32Array(W*m.h),s=yield* genPieces(g,L,i=>m.kind[i]!==T_WATER||(m.river[i]&3)>0),main=s.indexOf(Math.max(...s));o[h.at]=i=>L[i]!==main}}
  return o}
// (the great river's narrowest span by (x, y): a straight run across or down of PLACE.bridge water tiles at most, one of them a great
// river's, from walkable joined land to such land (no end a notch), an end within r of (x, y) (the larger of dx, dy): {i, j, tiles}
// (i the end by (x, y)), the shortest, then the nearest; or null)
function placeNarrows(m,F,x,y,r){
  const W=m.w,K=m.kind,ok=i=>passable(K[i])&&K[i]!==T_FORD&&F.conn[i]===F.main;let best=null;
  for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++){const ex=x+a,ey=y+b,i=ey*W+ex;if(!m.has(ex,ey)||!ok(i))continue;
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const s=dx+dy*W;let k=0;while(k<=PLACE.bridge&&m.has(ex+dx*(k+1),ey+dy*(k+1))&&K[i+s*(k+1)]===T_WATER)k++;
      const j=i+s*(k+1);if(!k||k>PLACE.bridge||!m.has(ex+dx*(k+1),ey+dy*(k+1))||!ok(j)||placeNotch(m,i,s)||placeNotch(m,j,s))continue;
      const tiles=[];for(let q=1;q<=k;q++)tiles.push(i+s*q);const v=k*100+Math.max(Math.abs(a),Math.abs(b));
      if(tiles.some(q=>(m.river[q]&3)===3)&&(!best||v<best.v))best={v,i,j,tiles}}}
  return best}

/* 7. holdings (above). The fields once (g.work.place); each try its own stream; D41's high ground under the cleared ground put back
   before each try (the driver puts back kind and feat) */
function* genHoldings(g){
  const m=g.map,W=m.w,H=m.h,K=m.kind,R=g.rng('holdings',g.attempt),out=g.holdings=[];g.lords=null;
  const WK=PLACE_K=m.wide=m.classic?1:placeWide(g.attempt|0);// (as far apart as this try allows: PLACE_WIDE)
  if(g.work.high7)m.high.set(g.work.high7);else g.work.high7=m.high.slice();
  const F=g.work.place||(g.work.place=yield* placeFields(g));yield .3;
  const xy=i=>[i%W,(i-i%W)/W],d2=(i,j)=>{const [a,b]=xy(i),[c,d]=xy(j);return(a-c)*(a-c)+(b-d)*(b-d)};
  const MS=g.work.massif,site=i=>{const [x,y]=xy(i);if(x<4||y<4||x>=W-5||y>=H-5||F.conn[i]!==F.main||genMassifNear(MS,W,H,x,y,GEN_MOUNT.clear))return false;
    for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const k=K[i+a+b*W];if(k===T_WATER||k===T_MOUNT||k===T_FORD)return false}return m.classic||placeDry(m,i)};
  const P=[];
  if(m.classic){
    // classic: the 37 whole, each on a free tile within 4 of its anchor (else the nearest within 40), 4 tiles from the others; of
    // those within 4, one that keeps its hint (placeHint) first, then one in its own climate, then the nearest (never placeDry's
    // dry ground: the anchors and hints as they were; the brooks through its ring are cut at stage 10, genHoldBrooks)
    const A=classicAnchors(),sx=W/448,sy=H/320,free=(tx,ty)=>site(ty*W+tx)&&out.every(h=>(h.tx-tx)*(h.tx-tx)+(h.ty-ty)*(h.ty-ty)>=16),hint=yield* placeHint(g,F);
    // (a walled one's ring dry first (PLACE_DRY, placeDryness); none so within 4: the nearest whose ring is within its reach, else
    // whose core is, its hint kept first)
    CLASSIC_PLACES.forEach((p,k)=>{const x=Math.round(A[k].tx*sx),y=Math.round(A[k].ty*sy),want=hint[p.name],wl=placeWalled(p.kind),top=(want?3:1)+(wl?4:0),d=JSON.parse(JSON.stringify(p)),
        dry=(tx,ty)=>placeDryness(m,F,ty*W+tx,p.kind),apart=(tx,ty)=>CLASSIC_PLACES.every((q,j)=>{if(j===k)return true;const h=out[j]||{tx:Math.round(A[j].tx*sx),ty:Math.round(A[j].ty*sy)},a=(h.tx-x)**2+(h.ty-y)**2,G=PLACE_DRY.gap,g=wl&&placeWalled(q.kind)&&a>=G*G?G:placeGap(q.kind,p.kind);return(h.tx-tx)**2+(h.ty-ty)**2>=Math.min(a,g*g)}),
        near=(g,ap)=>genNear(m,x,y,PLACE_DRY.reach,(tx,ty)=>free(tx,ty)&&(!ap||apart(tx,ty))&&dry(tx,ty)>=g&&(!want||want(ty*W+tx)))||genNear(m,x,y,PLACE_DRY.reach,(tx,ty)=>free(tx,ty)&&(!ap||apart(tx,ty))&&dry(tx,ty)>=g);let at=null,v=-1;
      genNear(m,x,y,4,(tx,ty)=>{if(!free(tx,ty))return false;const i=ty*W+tx,s=(want&&want(i)?2:0)+(CLIMS[m.clim[i]]===p.clim?1:0)+(wl?4*dry(tx,ty):0);if(s>v){v=s;at=[tx,ty]}return s===top});
      const g0=wl&&at?dry(...at):1;if(g0<1)at=near(1,1)||(g0<.5&&near(.5,1))||near(1)||(g0<.5&&near(.5))||at;
      at=at||genNear(m,x,y,40,free)||[x,y];d.tx=at[0];d.ty=at[1];out.push(d)});
    // (those that keep a hint stay where they are when the castles and forts go to strong ground: placeStrongAll)
    g.work.hinted=new Set(Object.keys(hint).filter(k=>hint[k]))}
  else{
    const diag=Math.sqrt(W*W+H*H),cand=g.work.cands||{},N=g.s.holdings-(g.work.fewer|0)*PLACE_REALMS.length,quota=placeQuota(N);
    // the capitals: each people's best sites (every 5th tile, 24 apart), valued by their liking (less short of PLACE.suit) and the
    // suitable land round them (once a world: g.work.cands); then the best of 400 draws that keep them apart and their nearest
    // rivals alike (the gap shrunk while none do: capMin)
    const need=placeNeed(m);
    if(!g.work.cands)for(const f of PLACE_REALMS){const p=PLACE_PEOPLE[f],L=[];for(let y=4;y<H-4;y+=5)for(let x=4;x<W-4;x+=5){const i=y*W+x;if(site(i))L.push([placeSuit(m,F,p,i,'city'),i])}
      L.sort((a,b)=>b[0]-a[0]||a[1]-b[1]);const top=cand[f]=[];for(const c of L){if(top.length>=64)break;if(top.every(o=>d2(o[1],c[1])>=576)&&placeBank(m,c[1],'city'))top.push(c)}
      for(const c of top){const [x,y]=xy(c[1]);const n=placeLand(m,F,p,x,y);c[2]=Math.min(1,c[0])-(c[0]<PLACE.suit?.6:0)-(n<need?.4:0)+.3*Math.min(1,n/need)-PLACE_DRY.cap*(1-placeDryness(m,F,c[1],'city'))}top.sort((a,b)=>b[2]-a[2]||a[1]-b[1]);
      if(g.tick())yield .3+.1*PLACE_REALMS.indexOf(f)/PLACE_REALMS.length}
    g.work.cands=cand;
    const worth=ch=>{for(const f of PLACE_REALMS)for(const e of PLACE_REALMS)if(f<e&&d2(ch[f][1],ch[e][1])<gap*gap)return -Infinity;
      return PLACE_REALMS.reduce((a,f)=>a+ch[f][2],0)-3*Math.max(0,placeSkew(PLACE_REALMS.map(f=>ch[f][1]),d2)-PLACE.skew*.8)};
    let best=null,gap=PLACE.cap*diag;
    for(;;){for(let s=0;s<400;s++){const ord=PLACE_REALMS.slice(),ch={};let ok=true;for(let k=ord.length-1;k>0;k--){const j=Math.floor(R()*(k+1));[ord[k],ord[j]]=[ord[j],ord[k]]}
      for(const f of ord){const C=cand[f];let got=null;for(let t=0;t<16&&!got&&C.length;t++){const c=C[Math.floor(R()*R()*C.length)];if(Object.values(ch).every(o=>d2(o[1],c[1])>=gap*gap))got=c}
        if(!got){ok=false;break}ch[f]=got}
      if(ok){const v=worth(ch);if(!best||v>best.v)best={v,ch}}}
      if(best||gap*.9<PLACE.cap*diag*PLACE.capMin)break;gap*=.9}
    g.work.capGap=gap;
    // then each realm's capital moved to whichever of its sites does better, while one does
    for(let more=!!best;more;){more=false;for(const f of PLACE_REALMS)for(const c of cand[f]){const ch={...best.ch,[f]:c},v=worth(ch);if(v>best.v+1e-9){best={v,ch};more=true}}}
    for(const f of PLACE_REALMS){const c=best?best.ch[f]:cand[f][0];if(c)P.push({f,kind:'city',i:c[1]})}
    yield .5;
    // the realms grow in turn, a holding each, its kind by the realm's mix: the best of 40 candidates (then 80 more) within reach
    // of its own, clear of every holding by the spacing table and nearer its own than any other realm's (the first three within a
    // day of the capital); the best liked, for its kind, near its capital and with room round it (rc: the reach, grown where the
    // holdings are sparser than space). Grown again from the capitals, up to PLACE.regrow times in all, while too few fit or the
    // realms' land is unbalanced as the check will find it (placeEven): the stage's checks failed on it in most of its tries
    // (Normal s4 took 7, s7 and s9 8), each try drawing the capitals again
    const rc=Math.round(PLACE.reach*WK*Math.max(1,Math.sqrt((g.work.land||W*H)/N)/PLACE.space)),rk=rc/(PLACE.reach*WK),nc=P.length,dayR=PLACE.day*WK-5;
    for(let pass=0;;pass++){const left={};for(const f of PLACE_REALMS)left[f]=placeKinds(f,quota[f]);P.length=nc;
    for(let more=true;more;){more=false;
      for(const f of PLACE_REALMS){if(!left[f].length)continue;more=true;const kind=left[f].shift(),own=P.filter(h=>h.f===f);if(!own.length)continue;
        const p=PLACE_PEOPLE[f],cap=own[0].i;let top=null;
        for(let t=0;t<120&&!(top&&t>=40);t++){const b=own[Math.floor(R()*own.length)].i,dx=Math.floor(R()*(2*rc+1))-rc,dy=Math.floor(R()*(2*rc+1))-rc,dd=dx*dx+dy*dy;
          if(dd>rc*rc||dd<144)continue;const [bx,by]=xy(b);if(!m.has(bx+dx,by+dy))continue;const i=b+dx+dy*W;if(!site(i))continue;
          let near=null,nd=Infinity,rival=Infinity;
          for(const h of P){const e=d2(h.i,i),gp=h.kind==='city'&&kind==='city'?gap:placeGap(h.kind,kind);if(e<gp*gp){near=null;nd=-1;break}if(e<nd){nd=e;near=h}if(h.f!==f&&e<rival)rival=e}
          if(!near||near.f!==f||own.length<4&&d2(cap,i)>dayR*dayR||!placeBank(m,i,kind))continue;
          const v=-PLACE_DRY.wet*(1-placeDryness(m,F,i,kind))+placeSuit(m,F,p,i,kind)+placeKindScore(m,F,kind,i,Math.sqrt(rival),own.length)-PLACE.pull*Math.sqrt(d2(cap,i))/100+PLACE.room[0]*Math.min(1,(Math.sqrt(nd)-placeGap(near.kind,kind))/(PLACE.room[1]*rk))+R()*.15;if(!top||v>top.v)top={v,i}}
        if(top)P.push({f,kind,i:top.i})}
      if(g.tick())yield .5+.4*P.length/N}
    if(pass>=PLACE.regrow-1||placeEven(m,F,P.map(h=>({tx:h.i%W,ty:(h.i-h.i%W)/W,kind:h.kind,realm:h.f})),N))break}
    placeForts(P,h=>h.f,(a,b)=>d2(a.i,b.i),h=>placeRing(m,F,h.i,'fort'));placeAllKinds(P,(a,b)=>d2(a.i,b.i),(h,k)=>placeRing(m,F,h.i,k));
    // their data: realm, races, style, name, prices and note
    const used=new Set(),ports={},names=g.s.names?new WorldNames(g.s,g.attempt):null;if(names){g.work.names=names;g.work.legacyNames=used}
    for(const h of P){const [tx,ty]=xy(h.i),pp=PLACE_PEOPLE[h.f],c=CLIMS[m.clim[h.i]],water=placePortOf(m,F,h.i,h.kind)>=0;
      const races=pp!=='league'?[pp]:F.dF[h.i]<=3?['elf','human']:c==='swamp'||c==='desert'?['human','orc']:F.dM[h.i]<=8?['human','dwarf']:R()<.5?['human','elf']:['elf','orc'];
      const d={name:(()=>{const name=placeName(R,races[0],used);return names?names.place(pp,name):name})(),realm:h.f,races,kind:h.kind,clim:c,tx,ty,seed:out.length+1};
      if(water&&(pp==='league'||h.kind!=='castle'&&h.kind!=='city'&&!ports[h.f]&&F.dH[h.i]<=(placeWalled(h.kind)?placeRingR(h.kind)+PLACE_DRY.shore:2))){d.style='port';ports[h.f]=1}
      else if(h.kind==='village'&&c==='swamp')d.style='stilt';
      if(h.kind!=='castle')d.mod=placeMod(m,F,d,h.i,R);d.note=placeNote(m,F,d,h.i);
      out.push(Object.assign({name:d.name,realm:d.realm},d.style?{style:d.style}:{},d))}
    const lordCount=Math.round(areaTable(PLACE.lords,N));g.lords=placeLords(R,lordCount);if(names)g.lords=names.lords(Math.max(4,lordCount),g.lords)}
  // each capital's liking as it was chosen (its own tile a hill, say: the checks', placeCheck), then the ground under each holding
  // opened (forest and hills within 2 tiles: placeOpenUnder)
  g.work.like={};for(const h of out)if(h.kind==='city')g.work.like[h.name]=placeSuit(m,F,PLACE_PEOPLE[h.realm],h.ty*W+h.tx,'city');
  for(const h of out)placeOpenUnder(m,K,h);
  yield 1}
/* ---------- the free folk's hamlets (doc/WORLD_DESIGN.md §6.3, §8.9; the owner, 2026-11-04: "implement the hamlet and small
   villages, natural hamlet or village"), stage 7b: once the realms' holdings stand (their checks passed), in the land past every
   holding's reach (its kind's reach and margin more: no realm's), on a site a holding could stand on, the best of a draw by
   its ground: by a river (within river tiles, never on its bank: more than bank tiles off it, its gate's road clear of a bridge's ramp; no water by its gate, the road's end there), the water, the woods or the hills (the trade its note names: fishing, woodcutters',
   mining, else farming). How many: the size's base (base, by area) x the Hamlets setting (mult), at most one a fringe tiles of
   such land; each PLACE_GAP from the holdings and from each other. A village share of them a small free village, the rest
   hamlets; their people the nearest holding's first; no realm (realm null: the free folk). Their data as a holding's, after the
   realms' in g.holdings (a retry drops the last try's first), so the roads join them ---------- */
const PLACE_HAMLET={base:[[143360,12],[286720,22],[786432,50]],mult:{none:0,few:.5,normal:1,many:1.6},fringe:900,village:.25,margin:6,river:12,bank:6,step:2};
function* genHamlets(g){
  const m=g.map,W=m.w,H=m.h,K=m.kind,F=g.work.place,R=g.rng('hamlets',g.attempt),X=PLACE_HAMLET,own=g.holdings=g.holdings.filter(h=>h.realm);PLACE_K=m.wide||1;
  m.freeHoldings=[];const want=Math.round(areaTable(X.base,W*H)*(X.mult[g.s.hamlets]??1));if(!want||!F){placeStrongAll(g);yield 1;return}
  const free=(x,y)=>own.every(h=>{const r=HOLDING_TYPES[h.kind].reach+X.margin;return(h.tx-x)*(h.tx-x)+(h.ty-y)*(h.ty-y)>r*r});
  const MS=g.work.massif,site=i=>{const x=i%W,y=(i-x)/W;if(x<4||y<4||x>=W-5||y>=H-5||F.conn[i]!==F.main||genMassifNear(MS,W,H,x,y,GEN_MOUNT.clear))return false;
    if(F.dR[i]<=X.bank)return false;for(let b=-1;b<=2;b++)for(let a=-1;a<=1;a++){const k=K[i+a+b*W];if(k===T_WATER||k===T_MOUNT||k===T_FORD)return false}return placeDry(m,i)};
  const C=[];let fringe=0;
  for(let y=4;y<H-4;y+=X.step){for(let x=4;x<W-4;x+=X.step){const i=y*W+x;if(K[i]===T_WATER||K[i]===T_MOUNT||!free(x,y))continue;fringe+=X.step*X.step;if(!site(i))continue;
      const v=(F.dR[i]<=X.river?.6:0)+(F.dW[i]<=3?.4:0)+(F.dF[i]<=2||F.dM[i]<=6?.25:0)+R()*.8;C.push([v,i])}
    if(g.tick())yield .6*y/H}
  C.sort((a,b)=>b[0]-a[0]||a[1]-b[1]);
  const n=Math.min(want,Math.floor(fringe/X.fringe)),P=[];
  for(const [,i] of C){if(P.length>=n)break;const x=i%W,y=(i-x)/W,kind=R()<X.village?'village':'hamlet',d2=h=>(h.tx-x)*(h.tx-x)+(h.ty-y)*(h.ty-y);
    if(own.some(h=>d2(h)<placeGap(h.kind,kind)*placeGap(h.kind,kind))||P.some(h=>d2(h)<placeGap(h.kind,kind)*placeGap(h.kind,kind))||!m.classic&&!placeBank(m,i,kind))continue;P.push({tx:x,ty:y,kind,i})}
  // (a hamlet among them, if any are made: the first, should every draw have made a village; the owner, 2026-11-27, every kind of holding on the map)
  if(P.length&&!P.some(h=>h.kind==='hamlet'))P[0].kind='hamlet';
  yield .8;
  const used=g.work.legacyNames||new Set(own.map(h=>h.name)),names=g.work.names;
  for(const h of P){const near=own.reduce((a,o)=>(o.tx-h.tx)*(o.tx-h.tx)+(o.ty-h.ty)*(o.ty-h.ty)<(a.tx-h.tx)*(a.tx-h.tx)+(a.ty-h.ty)*(a.ty-h.ty)?o:a,own[0]);
    const races=[near.races[0]],c=CLIMS[m.clim[h.i]],d={name:(()=>{const name=placeName(R,races[0],used);return names?names.place(races[0],name):name})(),realm:null,races,kind:h.kind,clim:c,tx:h.tx,ty:h.ty,seed:g.holdings.length+1};
    if(h.kind==='village'&&c==='swamp')d.style='stilt';
    d.mod=placeMod(m,F,d,h.i,R);d.note=placeNote(m,F,d,h.i).replace(/^An? /,'A free ').replace(' village ',h.kind==='hamlet'?' hamlet ':' village ');
    g.holdings.push(d);placeOpenUnder(m,K,d)}
  m.freeHoldings=P.length?g.holdings.filter(h=>!h.realm).map(h=>h.name):[];// (the free folk's, by name: data/world.js worldRoads)
  placeStrongAll(g);yield 1}
/* (a holding's centre on dry ground (the owner's play-test, 2026-10-22: a brook ran through a town past its castle and between its
   houses): no water (a river of any width, a stream) and no brook (worldgen.js genBrook) in its centre's box (placeBox: a town's
   4 x 4, its bottom row on tile i); a river may pass by it, and a brook by it is cut back at stage 10 (genHoldBrooks). The classic
   seed's holdings keep their anchors) */
function placeDry(m,i){const W=m.w;
  for(let b=-3;b<=0;b++)for(let a=-2;a<=1;a++){const j=i+a+b*W,k=m.kind[j];if(k===T_WATER||k===T_FORD||genBrook(m,j))return false}
  return true}
/* (a holding's ground on one bank (the owner, 2026-12-07: "Make sure holding spawn is not cross the river": Ashford's river ran
   through its walls past its castle's gate, its houses on both banks): of the land within its kind's ring and GEN_HOLD_BROOK.margin
   more, from the middle of its centre's front (as genHoldBrooks reckons it), at most PLACE_BANK.slip cut off from its centre by
   water (a river, a lake's or the sea's arm, a ford; 4 ways). A river may run by it, at its ring's rim. The generated worlds'
   (the classic seed's holdings keep their anchors) */
const PLACE_BANK={slip:.02};
function placeBank(m,i,kind){const W=m.w,K=m.kind,r=HOLDING_TYPES[kind].ring+GEN_HOLD_BROOK.margin,cx=i%W,cy=(i-cx)/W-1,s=cy*W+cx,
    wet=j=>K[j]===T_WATER||K[j]===T_FORD,on=(x,y)=>m.has(x,y)&&(x-cx)*(x-cx)+(y-cy)*(y-cy)<=r*r;
  if(!on(cx,cy)||wet(s))return false;let land=0;for(let y=cy-r;y<=cy+r;y++)for(let x=cx-r;x<=cx+r;x++)if(on(x,y)&&!wet(y*W+x))land++;
  const seen=new Set([s]),q=[s];
  for(let a=0;a<q.length;a++){const j=q[a],x=j%W,y=(j-x)/W;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const k=j+dx+dy*W;if(on(x+dx,y+dy)&&!seen.has(k)&&!wet(k)){seen.add(k);q.push(k)}}}
  return land-q.length<=PLACE_BANK.slip*land}
/* (a walled holding's ring on dry ground (the owner, 2026-12-10, of Brinewatch's curtain straight across its inlet: "First, dont
   spawn holding like this, wall should never cross the rivers"; world/townwalls.js TOWN_WALL.dryOnly): a kind walled at the
   start (box: a city, a castle, a fort) stands where the box of box[kind] tiles a side about its centre (up tiles north of its
   tile: its centre stands north of it, world/lots.js centreBox), margin more all round,
   holds no water (a river, a lake, the sea; its ring's room: its rings run about that far round it), read off the water's sums
   (F.wa: placeWaterSums), never tile by tile. Water beside it is as good as ever, outside its wall: its people's liking of a
   river, a lake or the sea reckoned from that box's edge (placeLike), a port's harbour within shore tiles of it (placePortOf),
   a classic hint's sea too (placeHint). The classic world's: a walled one with no such box within 4 of its anchor moved to the
   nearest tile that has one, reach tiles at most, else the nearest whose core (a box core of its box a side) is (its hint kept
   where it can be; no nearer another, placed or still at its anchor, than its own anchor is, or the spacing table, PLACE_GAP,
   where it can be; than gap, another walled one at least that far: Granitegate's ring by Karn Hold's, a led road along it;
   Saltmere's none so).
   A generated world's grown one: where none is, its liking wet less (half where its core is dry: a dry site first; none, it
   stands as before), a fort of a village with one first, a capital's site worth cap less so (half where its core is dry: less
   than a capital's land is worth). camp: a band's camp so many tiles further from a walled one (genCamps). on: false, every
   holding where it stood */
const PLACE_DRY={on:true,box:{city:20,castle:16,fort:12},up:{city:4,castle:3,fort:2},core:.5,margin:1,shore:2,reach:24,wet:2,cap:.3,gap:48,camp:6};
const placeWalled=kind=>PLACE_DRY.on&&!!PLACE_DRY.box[kind];
// (how far its dry box runs from its tile, each way; 0 for a kind not walled at the start)
const placeRingR=kind=>placeWalled(kind)?(PLACE_DRY.box[kind]>>1)+PLACE_DRY.margin:0;
// (how dry its ring's room at tile i: 1 all of it (placeRing), .5 its core only (core of its box a side: its ring shrinks to its
// centre's bank there, world/mapplan.js MapPlan#dryOff), 0 neither)
const placeDryness=(m,F,i,kind)=>placeRing(m,F,i,kind)?1:placeRing(m,F,i,kind,true)?.5:0;
// (a map's water's sums: each corner of the grid's count of the water tiles above and left of it, (w + 1) x (h + 1))
function placeWaterSums(m){const W=m.w,H=m.h,K=m.kind,S=new Int32Array((W+1)*(H+1));
  for(let y=0;y<H;y++)for(let x=0,r=0;x<W;x++){if(K[y*W+x]===T_WATER)r++;S[(y+1)*(W+1)+x+1]=S[y*(W+1)+x+1]+r}return S}
function placeRing(m,F,i,kind,core){if(!placeWalled(kind)||!F||!F.wa)return true;const W=m.w,S=F.wa,u=PLACE_DRY.up[kind],r=core?Math.round(PLACE_DRY.box[kind]*PLACE_DRY.core/2)+PLACE_DRY.margin:placeRingR(kind),x=i%W,y=(i-x)/W-u,n=2*r+1,
    dry=(cx,cy)=>{const x0=cx-r,y0=cy-r;return x0>=0&&y0>=0&&x0+n<=W&&y0+n<=m.h&&!(S[(y0+n)*(W+1)+x0+n]-S[y0*(W+1)+x0+n]-S[(y0+n)*(W+1)+x0]+S[y0*(W+1)+x0])};
  return dry(x,y)}
// (the ground under holding h opened in kinds K: forest and hills within 2 tiles, and its own tile, to open ground, no high ground)
function placeOpenUnder(m,K,h){const W=m.w;for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++){const tx=h.tx+a,ty=h.ty+b,i=ty*W+tx;if(a*a+b*b<=6&&m.has(tx,ty)&&(K[i]===T_FOREST||K[i]===T_HILL||!a&&!b)){K[i]=T_OPEN;if(K===m.kind)m.high[i]=0}}}
// (stage 7's holdings Hd ({tx, ty, kind, realm}) as its checks will find them: N of them, each realm's land within PLACE.even of
// their mean, reckoned on the ground opened under them, as placeCheck does)
function placeEven(m,F,Hd,N){if(Hd.length<N)return false;const K=m.kind.slice(),o=Object.create(m);o.kind=K;for(const h of Hd)placeOpenUnder(m,K,h);
  const L=placeRealmLand(o,Hd,placeHoldBridged(o,F,Hd)),mean=L.reduce((a,b)=>a+b,0)/L.length;return Math.max(...L.map(v=>Math.abs(v-mean)/mean))<=PLACE.even}
/* a holding's clearing (the owner's play-test 4: a village deep in a forest had no open ground for its houses and fields, and a
   town's houses scattered through the trees left its estates no room past them): where fewer than PLACE_CLEAR[kind] tiles of open
   ground and hills lie within its ring (HOLDING_TYPES' ring, tiles from its centre), the woods nearest it opened (forest to open
   ground, its deep and sparse marks gone), nearest first, until that many lie in the clearing; each tile's distance x (1 +- rough)
   by a noise of scale tiles (fbm), so the clearing's edge is ragged and round, never a square; within its ring and spill more.
   Cleared as stage 8 begins (genRoads: the roads run through it), once stage 7's checks have chosen the holdings, which it would
   move; its noise salted from the roads' first stream, so every try clears alike. The art blends the forest's floor into it
   (gfx/worldart.js). PLACE_STATS.clear: the holdings cleared */
const PLACE_CLEAR={hamlet:60,village:110,fort:80,castle:90,town:170,city:240,rough:.35,scale:4,spill:3};// (village 110, was 80: stage 3 of the building redesign, room for its 64 px centre and 32 px houses; more clearing took the woods its lumber camp works too far off)
function placeClear(m,h,salt){
  const W=m.w,K=m.kind,C=PLACE_CLEAR,ring=HOLDING_TYPES[h.kind].ring,r=ring+C.spill,need=C[h.kind],L=[];let have=0;
  for(let y=h.ty-r;y<=h.ty+r;y++)for(let x=h.tx-r;x<=h.tx+r;x++){if(!m.has(x,y))continue;const i=y*W+x,k=K[i],d=Math.sqrt((x-h.tx)*(x-h.tx)+(y-h.ty+1)*(y-h.ty+1));
    if(k!==T_OPEN&&k!==T_HILL&&k!==T_FOREST||d>r)continue;if(k!==T_FOREST&&d<=ring)have++;L.push([d*(1+C.rough*2*(fbm(x/C.scale,y/C.scale,salt)-.5)),i])}
  if(have>=need)return;L.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);PLACE_STATS.clear.push(h.name);
  for(let n=0;n<need&&n<L.length;n++){const i=L[n][1];if(K[i]===T_FOREST){K[i]=T_OPEN;m.feat[i]&=~(8|16)}}}
// (holdings per realm for N in all: PLACE_SHARE's ratio, the remainders largest first)
function placeQuota(N){const T=PLACE_REALMS.reduce((a,f)=>a+PLACE_SHARE[f],0),o={},rem=[];let n=0;
  for(const f of PLACE_REALMS){o[f]=Math.floor(N*PLACE_SHARE[f]/T);n+=o[f];rem.push([N*PLACE_SHARE[f]/T-o[f],f])}
  rem.sort((a,b)=>b[0]-a[0]||PLACE_REALMS.indexOf(a[1])-PLACE_REALMS.indexOf(b[1]));for(let k=0;n<N;k++,n++)o[rem[k][1]]++;return o}
// (a realm's kinds past its capital, by the classic mix of its holdings (CLASSIC_PLACES), interleaved: the scarcest share first)
function placeKinds(f,n){
  const out=[],C=CLASSIC_PLACES.filter(p=>p.realm===f&&p.kind!=='city'),ks=['town','castle','village'],want={},rem=[];let t=0;
  for(const k of ks){const v=(n-1)*C.filter(p=>p.kind===k).length/C.length;want[k]=Math.floor(v);t+=want[k];rem.push([v-want[k],k])}
  rem.sort((a,b)=>b[0]-a[0]||ks.indexOf(a[1])-ks.indexOf(b[1]));for(let k=0;t<n-1;k++,t++)want[rem[k%3][1]]++;
  const had={town:0,castle:0,village:0};for(let k=0;k<n-1;k++){const nx=ks.filter(q=>had[q]<want[q]).sort((a,b)=>had[a]/want[a]-had[b]/want[b]||ks.indexOf(a)-ks.indexOf(b))[0];had[nx]++;out.push(nx)}
  return out}
/* (its frontier forts, the owner 2026-11-06: "a new fort kind", a small walled fort on its realm's border): each realm's villages
   nearest a rival realm's holding made forts, PLACE_FORT.per a realm, one more past PLACE_FORT.big holdings, each PLACE_FORT.gap
   tiles from another of its forts (never a stilt village; the classic world's are in its own data, places.js); by distance alone (no draw: the stream as it was). H: the
   holdings, fOf: one's realm, d2: two's distance squared, in tiles; ok: a village whose ring is dry for a fort (placeRing), those
   first; the forts made. Then each castle and fort on strong ground
   (placeStrong, step 5c): cover, how much its cover is worth (0: none moves, every holding as before step 5c); tier, a level
   of its tiers (placeTiers: doc/CASTLE_LINES_LEVELS_DESIGN.md §3.2 rule 1); reach, the tiles it may move; step, what a tile
   moved costs */
const PLACE_FORT={per:1,big:8,gap:30,cover:1,tier:.15,reach:6,step:.02};
/* (every kind of a realm's holding on the map, at least one of each (the owner, 2026-11-27: "make sure all type of holding is
   spawned": the holdings halved, a realm's few could leave a kind out): each kind missing made of a holding of the commonest kind
   past a city (two of it at least), the first of them clear of every other holding by the spacing table for its new kind, else the
   first of them; by its order alone (no draw); of those whose ring is dry for its new kind where any is (ok: placeRing). H: the
   holdings ({kind, i}), d2: two's distance squared, in tiles; the changed */
const PLACE_KINDS=['town','castle','village','fort'];
function placeAllKinds(H,d2,ok=()=>true){const out=[];
  for(const k of PLACE_KINDS){if(H.some(h=>h.kind===k))continue;const n={};for(const h of H)if(h.kind!=='city')n[h.kind]=(n[h.kind]||0)+1;
    const from=Object.keys(n).filter(q=>n[q]>1).sort((a,b)=>n[b]-n[a]||PLACE_KINDS.indexOf(a)-PLACE_KINDS.indexOf(b))[0];if(!from)continue;
    const L0=H.filter(h=>h.kind===from),L1=L0.filter(h=>ok(h,k)),L=L1.length?L1:L0,h=L.find(h=>H.every(o=>o===h||d2(o,h)>=placeGap(o.kind,k)**2))||L[0];h.kind=k;out.push(h)}
  return out}
function placeForts(H,fOf,d2,ok=()=>true){const X=PLACE_FORT,out=[];
  for(const f of PLACE_REALMS){const own=H.filter(h=>fOf(h)===f),n=X.per+(own.length>X.big?1:0),made=[];
    const vs=own.filter(h=>h.kind==='village'&&h.style!=='stilt').map(h=>[Math.min(...H.filter(o=>fOf(o)!==f).map(o=>d2(o,h))),H.indexOf(h),h]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
    for(const dry of [1,0])for(const [,,h] of vs){if(made.length>=n)break;if(made.includes(h)||made.some(o=>d2(o,h)<X.gap*X.gap)||dry&&!ok(h))continue;h.kind='fort';made.push(h)}out.push(...made)}
  return out}
/* (strong ground for a castle or a fort (doc/CASTLE_LAYOUT_DESIGN.md §4.4 rule 0, step 5c; the owner, 2026-12-08: "for the
   layout that has a castle at the edge, normally they have mountains cover their back, other wise it is useless the place the
   strategic building at the edge right?", "Go with your recommendations"): how well a keep on tile i can have its back guarded,
   0 to 1, its best side's, read as its plan will read it (world/castleplan.js CastlePlan.shield, CASTLE_PLANS.cover). box: its
   keep's least box round tile i (CastlePlan.least, a keep 4 tiles a side); a side's band, 1 to reach tiles out past it, along
   it and wide more each way: its share of rock (a mountain, a cliff), water (a river, a lake, the sea) or land fall levels or
   more under i (a steep fall; GEN_RELIEF.per a level), over share, 1 at most. A side counts only where its box and the land
   across from it, front tiles out and room across (one way, the other), is open of it dry and walkable (room for its walls; a
   corner keep's curtain runs on past it), and it is no
   pocket: the side across from it under half share, a side beside it under share (a way in for its roads)) */
const PLACE_COVER={box:[-5,2,2,-3],reach:4,wide:3,share:.3,fall:2,front:14,room:[12,3],open:.97};
/* (the tiers at tile i (§3.2 rule 1; the owner, 2026-12-12: "the holding or castles should find the best spots"): how many
   levels the land rises in steps from its keep's front to i, its back turned to each side in turn, the best side's: along
   three lines front tiles long (wide tiles apart), each rise from one tile to the next of at least at levels summed, the middle
   line's of the three, whole levels, most at most. A slope that rises evenly has no steps; a tiered hill (GEN_TIERS) or a
   range's shelves have) */
const PLACE_TIERS={front:6,wide:2,at:.6,most:3};
function placeTiers(m,i){const T=PLACE_TIERS,W=m.w,E=m.elev,K=m.kind,x=i%W,y=(i-x)/W,P=GEN_RELIEF.per,lv=(u,v)=>m.has(u,v)&&K[v*W+u]!==T_WATER?E[v*W+u]/P:NaN;let best=0;
  for(const [a,b] of [[0,-1],[1,0],[0,1],[-1,0]]){const L=[-T.wide,0,T.wide].map(k=>{let up=0;for(let d=T.front;d>0;d--){const u=x-a*d+b*k,v=y-b*d-a*k,q=lv(u,v),r=lv(u+a,v+b);if(r-q>=T.at)up+=r-q}return up}).sort((p,q)=>p-q);
    best=Math.max(best,Math.min(T.most,Math.floor(L[1]+1e-9)))}
  return best}
function placeCover(m,i){const C=PLACE_COVER,W=m.w,K=m.kind,E=m.elev,x=i%W,y=(i-x)/W,e=E[i]-C.fall*GEN_RELIEF.per,[n0,e0,s0,w0]=C.box,
    band=s=>{const ns=!(s&1),lo=ns?x+w0:y+n0,hi=ns?x+e0:y+s0,edge=[y+n0,x+e0,y+s0,x+w0][s],o=s===0||s===3?-1:1;let n=0,k=0;
      for(let a=lo-C.wide;a<=hi+C.wide;a++)for(let d=1;d<=C.reach;d++){const u=ns?a:edge+o*d,v=ns?edge+o*d:a;if(!m.has(u,v))continue;n++;if(hard(v*W+u))k++}return n?k/n:0},
    hard=j=>K[j]===T_MOUNT||K[j]===T_WATER||E[j]<=e,
    // (its walls' room, its back on side s: its box, front tiles out the other way, room[0] across one way and room[1] the
    // other (a corner keep's curtain runs on past it), either way; the share dry and walkable, the more of the two)
    room=s=>{const f=(s+2)%4,ns=!(f&1);let o=0;for(const [r0,r1] of [C.room,[C.room[1],C.room[0]]]){let X0=x+w0,X1=x+e0,Y0=y+n0,Y1=y+s0,n=0,k=0;
        if(f===0)Y0-=C.front;else if(f===2)Y1+=C.front;else if(f===1)X1+=C.front;else X0-=C.front;
        if(ns){X0-=r0;X1+=r1}else{Y0-=r0;Y1+=r1}
        for(let v=Y0;v<=Y1;v++)for(let u=X0;u<=X1;u++){if(!m.has(u,v))continue;n++;const q=K[v*W+u];if(q!==T_MOUNT&&q!==T_WATER&&q!==T_FORD)k++}o=Math.max(o,n?k/n:0)}
      return o};let best=0;
  const B=[0,1,2,3].map(band);
  for(let s=0;s<4;s++){const c=Math.min(1,B[s]/C.share);if(c>best&&B[(s+2)%4]<C.share/2&&(B[(s+1)%4]<C.share||B[(s+3)%4]<C.share)&&room(s)>=C.open)best=c}
  return best}
// (how far tile i stands over the land r tiles out: its height less the mean of the tiles r from it, the larger of dx, dy (m.elev's
// own count; a holding's, world/castleplan.js CastlePlan.land)
function placeCrest(m,i,r){const W=m.w,E=m.elev,x=i%W,y=(i-x)/W;let s=0,n=0;
  for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++)if(Math.max(Math.abs(a),Math.abs(b))===r&&m.has(x+a,y+b)){s+=E[i+a+b*W];n++}
  return n?E[i]-s/n:0}
/* (each castle and fort on strong ground (§4.4 rule 0, step 5c): moved to the tile within PLACE_FORT.reach of its own where its
   cover (placeCover) is whole, or the land rises to it in steps (placeTiers), and its cover times PLACE_FORT.cover and its
   tiers times tier, less step a tile moved, the most (a part of cover alone gives its plan no covered side, and cost Dunrak its
   plan; a covered site with tiers beats both): where a holding may stand (ok), no nearer
   another holding than the spacing table (PLACE_GAP) or than it stood, nearest its own realm's (as each was grown) where it was,
   and a fort no farther from a rival than its realm's villages (placeForts: its nearest). No strong ground near: it stays, on
   open ground. No draw: cover 0, none moves. L: [{kind, realm, i, fixed: never moved}] (realm null: the free folk's, kept apart
   from only); the moved) */
function placeStrong(m,L,ok){const X=PLACE_FORT,W=m.w,out=[];if(!X.cover)return out;
  const d2=(i,j)=>{const a=i%W,b=(i-a)/W,c=j%W,d=(j-c)/W;return(a-c)*(a-c)+(b-d)*(b-d)},
    rival=(h,j)=>Math.min(Infinity,...L.filter(o=>o.realm&&o.realm!==h.realm).map(o=>d2(o.i,j))),
    own=(h,j)=>{let near=null,nd=Infinity;for(const o of L)if(o!==h&&o.realm&&d2(o.i,j)<nd){nd=d2(o.i,j);near=o}return !near||near.realm===h.realm},
    fine=(h,j,lim)=>{for(const o of L){if(o===h)continue;const g=placeGap(o.kind,h.kind);if(d2(o.i,j)<Math.min(d2(o.i,h.i),g*g))return false}
      return (own(h,j)||!own(h,h.i))&&rival(h,j)<=lim&&ok(h,j)};
  for(const h of L){if(h.fixed||h.kind!=='castle'&&h.kind!=='fort')continue;const i=h.i,x=i%W,y=(i-x)/W,R=X.reach,
      lim=h.kind==='fort'?Math.max(rival(h,i),Math.min(Infinity,...L.filter(o=>o.realm===h.realm&&o.kind==='village').map(o=>rival(o,o.i)))):Infinity;let best=i,bv=X.cover*placeCover(m,i)+X.tier*placeTiers(m,i);
    for(let b=-R;b<=R;b++)for(let a=-R;a<=R;a++){const d=Math.sqrt(a*a+b*b);if(d>R||!m.has(x+a,y+b))continue;const j=i+a+b*W,c=placeCover(m,j),n=X.tier?placeTiers(m,j):0,v=X.cover*c+X.tier*n-X.step*d;if((c>=1||n>0)&&v>bv+1e-9&&fine(h,j,lim)){bv=v;best=j}}
    if(best!==i){h.i=best;out.push(h)}}
  const up=placeHill(m,L,fine);if(up&&!out.includes(up))out.push(up);
  return out}
/* (a castle on a hill in every world (the owner, 2026-12-28: "Do we even have a castle above the hills? The one without moat?",
   "Make them mixed varieties": a world's castles a mix, one on a hill and dry (MapPlan.ringOf), one moated, the rest as the land
   has them): where no castle stands on one (placeCrest over r tiles at least rise: world/castleplan.js CastlePlan.LAND hill, the
   same numbers), a castle moves onto the hill within reach tiles of it that stands highest, less step a tile moved, where
   placeStrong lets a holding stand (fine: ok, the spacing table, its own realm's land). One with no cover at its back first
   (placeCover under whole); only where none of those has a hill, one that has (the mix keeps a covered one where it can). One
   kept by a hint stays. No hill near any: none moves. The moved, or null) */
const PLACE_HILL={on:true,rise:22,r:12,reach:16,step:.5};
function placeHill(m,L,fine){const X=PLACE_HILL,W=m.w,R=X.reach,C=L.filter(h=>h.kind==='castle');if(!X.on||C.some(h=>placeCrest(m,h.i,X.r)>=X.rise))return null;
  for(const back of [false,true]){let best=null,bj=-1,bv=-Infinity;
    for(const h of C){if(h.fixed||placeCover(m,h.i)>=1!==back)continue;const x=h.i%W,y=(h.i-x)/W;
      for(let b=-R;b<=R;b++)for(let a=-R;a<=R;a++){if(a*a+b*b>R*R||!m.has(x+a,y+b))continue;const j=h.i+a+b*W,c=placeCrest(m,j,X.r),v=c-X.step*Math.sqrt(a*a+b*b);if(c>=X.rise&&v>bv&&fine(h,j,Infinity)){bv=v;best=h;bj=j}}}
    if(best){best.i=bj;return best}}
  return null}
/* (stage 7b's end: the realms' castles and forts on strong ground (placeStrong), once the hamlets stand, so a castle moved leaves
   every holding and hamlet where it would stand with none moved (the hamlets' draw runs over the land free of every holding: one
   moved shifted every hamlet after it, and their roads with them, over other holdings' plans: the test world's Elderglen); a
   moved one's ground opened as stage 7 opened it (placeOpenUnder), its climate its new tile's. One that keeps the classic seed's
   hint stays (g.work.hinted)) */
function placeStrongAll(g){const m=g.map,W=m.w,H=m.h,K=m.kind,F=g.work.place,MS=g.work.massif,hint=g.work.hinted||new Set();if(!PLACE_FORT.cover||!F)return;
  const site=i=>{const x=i%W,y=(i-x)/W;if(x<4||y<4||x>=W-5||y>=H-5||F.conn[i]!==F.main||genMassifNear(MS,W,H,x,y,GEN_MOUNT.clear))return false;
      for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const k=K[i+a+b*W];if(k===T_WATER||k===T_MOUNT||k===T_FORD)return false}return true},
    L=g.holdings.map(d=>({kind:d.kind,realm:d.realm,i:d.ty*W+d.tx,fixed:hint.has(d.name),d}));
  for(const h of placeStrong(m,L,(h,j)=>site(j)&&placeDry(m,j)&&placeBank(m,j,h.kind)&&(!placeWalled(h.kind)||placeDryness(m,F,j,h.kind)>=placeDryness(m,F,h.i,h.kind)&&placeDryness(m,F,j,h.kind)>0&&(h.d.style!=='port'||placePortOf(m,F,j,h.kind)>=0)))){const d=h.d;d.tx=h.i%W;d.ty=(h.i-d.tx)/W;d.clim=CLIMS[m.clim[h.i]];placeOpenUnder(m,K,d)}}
// (a people's suitable tiles (walkable, liked .4 or more; the League's any not frost or desert) within PLACE.landR of (x, y),
// every 3rd tile counted for 9; how many a capital needs: PLACE.land at Normal's area, x1.5 at Large's, x2.4 at Huge's)
function placeLand(m,F,p,x0,y0){const W=m.w,r=PLACE.landR,lo=p==='league'?-.35:.4;let n=0;
  for(let y=y0-r;y<=y0+r;y+=3)for(let x=x0-r;x<=x0+r;x+=3){const i=y*W+x;if(m.has(x,y)&&(x-x0)*(x-x0)+(y-y0)*(y-y0)<=r*r&&passable(m.kind[i])&&placeSuit(m,F,p,i)>=lo)n+=9}return n}
const placeNeed=m=>PLACE.land*areaTable([[143360,1],[286720,1.5],[786432,2.4]],m.w*m.h);
// (each realm's land at the start (PLACE_REALMS' order), as territory.js reckons it: from each holding in turn, its reach spreading 8
// ways over the land's travel costs (PLACE_CLAIM), each tile to the holding with the least share of its reach used getting there;
// br: water tiles taken as bridged (a road's cost), stage 7's guess at the holdings' own bridges of stage 8: placeHoldBridged)
function placeRealmLand(m,Hd,br){
  const W=m.w,H=m.h,N=W*H,K=m.kind,C=PLACE_CLAIM.cost,best=new Float32Array(N).fill(2),own=new Int8Array(N).fill(-1),D=new Float32Array(N).fill(1e9),q=genHeap(N);
  Hd.forEach(h=>{const lim=HOLDING_TYPES[h.kind].reach+PLACE_CLAIM.grow,s0=h.ty*W+h.tx,used=[s0],f=PLACE_REALMS.indexOf(h.realm);D[s0]=0;q.push(0,s0);
    while(q.size()){const i=q.pop(),c=D[i],x=i%W,y=(i-x)/W;if(c/lim<best[i]){best[i]=c/lim;own[i]=f}
      for(const [dx,dy] of DIR8){const nx=x+dx,ny=y+dy,j=ny*W+nx;if(!m.has(nx,ny))continue;const cj=br&&br[j]?C[T_ROAD]:C[K[j]];if(!cj)continue;const nc=c+cj*(dx&&dy?1.41:1);
        if(nc<=lim&&nc<D[j]&&nc/lim<best[j]){if(D[j]===1e9)used.push(j);D[j]=nc;q.push(nc,j)}}}
    for(const i of used)D[i]=1e9});
  const n=PLACE_REALMS.map(()=>0);for(let i=0;i<N;i++)if(own[i]>=0)n[own[i]]++;return n}
// (the water a holding's own bridges may span, as stage 7 guesses it before the roads: each water tile within PLACE_HOLD.river of a
// holding (the larger of dx, dy) in a run of PLACE.bridge tiles at most (F.run), a byte a tile)
function placeHoldBridged(m,F,Hd){const W=m.w,B=new Uint8Array(W*m.h),e=PLACE_HOLD.river;
  for(const h of Hd)for(let y=h.ty-e;y<=h.ty+e;y++)for(let x=h.tx-e;x<=h.tx+e;x++){const i=y*W+x;if(m.has(x,y)&&m.kind[i]===T_WATER&&F.run[i]<=PLACE.bridge)B[i]=1}
  return B}
// (how far the capitals' nearest rivals stray from their mean: the largest share)
function placeSkew(cs,d2){const ds=cs.map(a=>Math.sqrt(Math.min(...cs.filter(b=>b!==a).map(b=>d2(a,b))))),mean=ds.reduce((a,b)=>a+b,0)/ds.length;return Math.max(...ds.map(d=>Math.abs(d-mean)/mean))}
// (a kind's liking of tile i: castles high and facing rivals (rival: tiles to the nearest), towns on rivers and coasts and among
// their realm's, villages on fertile land and rivers)
function placeKindScore(m,F,kind,i,rival,own){
  const border=clamp(1-(rival-30)/60,0,1),dR=Math.max(0,F.dR[i]-placeRingR(kind));
  if(kind==='castle')return .35*clamp((m.elev[i]-90)/80,0,1)+.3*border+(dR<=2&&border>.5?.15:0);
  if(kind==='town')return(dR<=2?.3:0)+(F.dW[i]<=2?.2:0)+.05*Math.min(3,own);
  return(m.kind[i]===T_OPEN&&m.moist[i]>70&&m.clim[i]!==CLIM.desert?.2:0)+(dR<=3?.2:0)}
// (a name from a people's syllables, not yet in used; past them, Upper, Lower... before one)
function placeName(R,p,used){const [A,B]=PLACE_SYL[p]||PLACE_SYL.human;
  for(let t=0;t<400;t++){const a=A[Math.floor(R()*A.length)],b=B[Math.floor(R()*B.length)],n=(t<200?'':['Upper ','Lower ','Old ','New ','Little '][t%5])+a+b;
    if(a.toLowerCase()!==b&&!used.has(n)){used.add(n);return n}}
  const n=A[0]+B[0]+' '+used.size;used.add(n);return n}
// (a holding's prices: its people's, moved by its climate, woods, rivers (mills), peaks and port; towns and cities nearer fair)
function placeMod(m,F,d,i,R){const o={},c=d.clim;
  for(const k of ['grain','iron','cloth','timber','furs','spice']){let v=d.races.reduce((a,r)=>a+PLACE_MOD[r][k],0)/d.races.length;
    if(c==='frost')v+={furs:-.25,grain:.15}[k]||0;if(c==='desert')v+={spice:-.15,timber:.15,grain:.05}[k]||0;if(c==='swamp')v+={timber:-.1,grain:.05}[k]||0;
    if(F.dF[i]<=3&&k==='timber')v-=.15;if(F.dR[i]<=2&&k==='grain')v-=.1;if(F.dM[i]<=8&&k==='iron')v-=.15;if(d.style==='port')v+={cloth:-.1,spice:-.15}[k]||0;
    if(d.kind!=='village')v=1+(v-1)*.6;o[k]=clamp(Math.round((v+(R()-.5)*.1)*20)/20,.55,1.6)}
  return o}
// (its note: what and whose it is, where, and what is cheap)
function placeNote(m,F,d,i){
  const p=d.realm==='salt'?'league':d.races[0],w=PLACE_WORD[p],rv=F.dR[i]<=2?m.rivers[placeRiver(m,F,i)]:null,
    where=rv?'on the '+rv.name:F.dW[i]<=2?(m.feat[i]&2||F.wl[placeShore(m,i)]!==F.sea?'on a lake shore':'by the sea'):F.dM[i]<=5?'below the peaks':m.elev[i]>=150?'in the hills':
      d.clim==='desert'?'in the dunes':d.clim==='swamp'?'in the fens':d.clim==='frost'?'in the snow':F.dF[i]<=1?'in the woods':'on open grassland',
    cheap=d.mod?Object.keys(d.mod).filter(k=>d.mod[k]<=.85).sort((a,b)=>d.mod[a]-d.mod[b]).slice(0,2).map(k=>GOODS[k].n):[],
    list=cheap.length?cheap[0]+(cheap[1]?' and '+cheap[1].toLowerCase():'')+(cheap.length>1?' are':' is')+' cheap here.':'Fair prices on everything.';
  if(d.kind==='castle')return 'A'+(/^[aeiou]/i.test(w)?'n ':' ')+w+' keep '+where+'. Hires '+(p==='orc'?'wolf riders':'mounted troops')+'.';
  if(d.kind==='fort')return 'A'+(/^[aeiou]/i.test(w)?'n ':' ')+w+' frontier fort '+where+'. Hires spearmen and archers.';
  if(d.kind==='city')return 'The '+w+' capital '+where+'. '+list;
  if(d.kind==='town')return 'A'+(/^[aeiou]/i.test(w)?'n ':' ')+w+' market town '+where+'. '+list;
  const trade=d.style==='port'||d.style==='stilt'?'fishing':F.dM[i]<=6?'mining':F.dF[i]<=2?'woodcutters’':'farming';
  return 'A'+(/^[aeiou]/i.test(w)?'n ':' ')+w+' '+trade+' village '+where+'. '+(cheap.length?cheap.join(', ')+' and recruits.':'Recruits and fair prices.')}
// (the river nearest tile i within 2, by its tiles; the water tile nearest i within 2)
function placeRiver(m,F,i){const j=placeShore(m,i,j=>F.rv[j]>=0);return j<0?0:F.rv[j]}
function placeShore(m,i,ok,n=2){const W=m.w,x=i%W,y=(i-x)/W;for(let d=1;d<=n;d++)for(let b=-d;b<=d;b++)for(let a=-d;a<=d;a++){const j=(y+b)*W+x+a;if(m.has(x+a,y+b)&&m.kind[j]===T_WATER&&(!ok||ok(j)))return j}return -1}
// (lords per realm: past FACS' four, names from their people's syllables, unique as drawn; a woman's title swapped in after,
// LORD_SHE; null when four will do)
function placeLords(R,n){if(n<=4)return null;const used=new Set(PLACE_REALMS.flatMap(f=>FACS[f].lords)),o={};
  for(const f of PLACE_REALMS){const L=o[f]=FACS[f].lords.slice(),[T,A,B]=LORD_SYL[PLACE_PEOPLE[f]];
    for(let t=0;L.length<n;t++){const ti=T[Math.floor(R()*T.length)],g=A[Math.floor(R()*A.length)]+B[Math.floor(R()*B.length)],end=' '+g+(t>300?' '+t:''),s=ti+end;
      if(!used.has(s)){used.add(s);L.push((LORD_SHE[ti]&&genderHash(g)==='f'?LORD_SHE[ti]:ti)+end)}}}
  return o}

/* 8. roads (above). The search's buffers kept for the stage; a tile's cost: open 1, forest 1.8, hill 2.2, a road or ford 0.5,
   x4 in a wild region, x0.8-1.25 by a noise (so a road wanders as the land leads it), +1.5 a terrace climbed or
   descended, +brook a stream's tile (the owner, 2026-11-15: "Make the road avoid streams so fewer bridges": a road goes round a
   brook's head or along it where it can, crossing it where it must, at a ford or a small bridge: worldways.js); peaks, water (but
   straight across, below) and cliff edges closed. xing.stair: a bridge's cost more a level its banks stand apart (PLACE.stair), so a
   level crossing near is taken before one with stairs (placeSpot and placeHoldXing weigh it the same) */
const PLACE_ROAD={hm:1,grade:2.5,brook:5,pull:40,slack:1.04,round:[6,3,1.5,.75],xing:{bridge:[2,8,12],ford:[1.5,4],ferry:[2,16],reuse:.5,stair:8},again:3};
// (a holding's centre as lots.js lays it (centreBox): a village's hall 2 x 2, any other's 4 x 4, its bottom row on the holding's
// tile, its gate the tile below: {x, y, n})
const placeBox=h=>{const n=h.kind==='village'?2:4;return{x:h.tx-(n>>1),y:h.ty-n+1,n}};
// (the last roads stage's numbers, for the tests: roads searched, ms in all and the most for one, tiles searched, searches that
// left their box for the whole map, the stretches of river where no crossing can be made: bare, and the holdings' own crossings:
// holdXing laid (holdOf: each one's 'holding river'), holdBare the rivers by a holding none could be made over, or its own taken up
// for want of a road to it (dropped, below), 'holding river'; the bridges' ends no road reaches:
// stubs, 'x,y', and the bridges taken up for it: dropped, and droppedAt {river, at: its place along it}; the roads sought again for
// two crossings of their own too near: twins, 'a to b', and those laid with crossings nearer than PLACE.near, no other way: loose)
const PLACE_STATS={roads:0,ms:0,max:0,search:0,whole:0,bare:[],holdXing:0,holdOf:new Map(),holdBare:[],stubs:[],dropped:[],droppedAt:[],clear:[],twins:[],loose:[]};
function* genRoads(g){
  const m=g.map,W=m.w,H=m.h,N=W*H,K=m.kind,Fe=m.feat,Rv=m.river,E=m.edge,Hd=g.holdings,n=Hd.length,F=g.work.place,R=g.rng('roads',g.attempt),salt=genSalt(R);
  m.roads=[];m.crossings=[];g.work.roadFail=[];PLACE_STATS.roads=PLACE_STATS.ms=PLACE_STATS.max=PLACE_STATS.search=PLACE_STATS.whole=PLACE_STATS.holdXing=0;PLACE_STATS.holdOf=new Map();PLACE_STATS.bare=[];PLACE_STATS.holdBare=[];PLACE_STATS.stubs=[];PLACE_STATS.dropped=[];PLACE_STATS.droppedAt=[];PLACE_STATS.clear=[];PLACE_STATS.twins=[];PLACE_STATS.loose=[];
  // the holdings in the woods their clearings first (placeClear)
  {const salt=genSalt(g.rng('roads',0));for(const h of Hd)placeClear(m,h,salt)}
  const X=new Int32Array(N).fill(-1),LI=new Int32Array(N).fill(-1),lines=[],jit=new Float32Array(N),ter=new Uint8Array(N),ferry=new Uint8Array(N),nearH=new Uint8Array(N);
  for(let i=0;i<N;i++){const x=i%W,y=(i-x)/W;jit[i]=.8+.45*fbm(x/9,y/9,salt);ter[i]=clamp((m.elev[i]-64)>>5,0,3)}
  // (the land's height at each tile's middle, the lab's (worldgen.js landHeight): a step pays the square of its grade (PLACE_ROAD.grade), so
  //  a road climbs a hillside aslant and in turns, as the lab's switchbacks, rather than straight up it)
  const LHt=new Float32Array(N);{const hf=typeof landHeight==='function'?landHeight(m):null;if(hf)for(let i=0;i<N;i++){const x=i%W,y=(i-x)/W;LHt[i]=K[i]===T_WATER?0:hf(x*32+16,y*32+16)}}
  // ferries land within 8 tiles of a town, a city or a port; nearH: within 6 tiles of a holding (the larger of dx, dy)
  for(const h of Hd)for(let b=-6;b<=6;b++)for(let a=-6;a<=6;a++)if(m.has(h.tx+a,h.ty+b))nearH[(h.ty+b)*W+h.tx+a]=1;
  for(const h of Hd)if(h.kind==='town'||h.kind==='city'||h.style==='port')for(let b=-8;b<=8;b++)for(let a=-8;a<=8;a++)if(a*a+b*b<=64&&m.has(h.tx+a,h.ty+b))ferry[(h.ty+b)*W+h.tx+a]=1;
  const xy=i=>[i%W,(i-i%W)/W],cen=i=>[i%W+.5,(i-i%W)/W+.5];
  // the holdings' centres (placeBox) and the ring beside and behind each shut: a road comes to a holding at its gate, from in front,
  // so nothing leads it round the centre (once a road from behind was led round it over the river beside it)
  const boxed=new Uint8Array(N);for(const h of Hd){const b=placeBox(h);for(let y=b.y-1;y<=h.ty;y++)for(let x=b.x-1;x<=b.x+b.n;x++)if(m.has(x,y))boxed[y*W+x]=1}
  for(const h of Hd)boxed[(h.ty+1)*W+h.tx]=0;
  const tc=(i,great)=>great&&K[i]===T_FORD?Infinity:cost[i],cost=new Float32Array(N),price=i=>{const k=K[i];cost[i]=boxed[i]?Infinity:(k===T_ROAD||k===T_FORD?.5:k===T_OPEN?jit[i]:k===T_FOREST?1.8*jit[i]:k===T_HILL?2.2*jit[i]:Infinity)*(m.region[i]?4:1)*(m.slope?[1,1.4,2.8,4][m.slope[i]]:1)+(genBrook(m,i)?PLACE_ROAD.brook:0)};
  for(let i=0;i<N;i++)price(i);
  const shut=i=>K[i]===T_WATER||K[i]===T_MOUNT,cut=(i,dx,dy)=>dx>0&&E[i]&1||dx<0&&E[i]&4||dy>0&&E[i]&2||dy<0&&E[i]&8,DX=DIR8.map(d=>d[0]),DY=DIR8.map(d=>d[1]);
  // (the crossing a straight run of k water tiles from land tile i (step s) would be: [kind, its cost]; kind 0 none, and none new
  // with an end by another crossing's, or within PLACE.near of one of its own river's: placeApart (shun: the road's own crossings
  // it is sought again without, but one kept, itself let; loose: the river's distance not asked); none over a pond or an oasis: F.pond)
  /* a new crossing of a river keeps PLACE.mouth tiles off its mouth, and none runs along a shore (the owner, 2026-11-29,
     a long bridge from a lake's shore over a river's mouth, its far end on the water's edge: "Bridge should not build Like this").
     A bridge was let span any water up to PLACE.bridge tiles: of 145 bridges on six worlds 7 were over a lake's or the sea's water
     alone (a bay's corner, a lake's neck) and 10 at a river's last tiles, the lake beside them. A lake's neck may still be bridged,
     across it (worldplace's made-up map: "bridges the same water when it is no pond"). open: a lake's or the sea's tile
     (not a river's, not a pond's); mouthy: a tile with one within PLACE.mouth of it (the larger of dx, dy), kept for the passes
     after the roads too (F.mouthy: placeSpot, placeHoldXing). And it runs across its water, not along a shore (placeAcrossAt).
     Not the classic world's (F.strict false): the tests' world, its roads and crossings as they were. And it goes to the nearest
     land over its water, never down it (placeShort); a bridge's banks within PLACE.stair levels, the level ones cheaper (placeLevel) */
  const shun=[];let loose=false;
  const mouthy=new Uint8Array(N);{const M=PLACE.mouth;for(let i=0;i<N;i++){if(K[i]!==T_WATER||Rv[i]&3||F.pond[i])continue;const x=i%W,y=(i-x)/W;for(let b=-M;b<=M;b++)for(let a=-M;a<=M;a++)if(m.has(x+a,y+b))mouthy[(y+b)*W+x+a]=1}F.mouthy=mouthy;F.strict=!m.classic}
  const xing=(i,s,k,great)=>{let old=-2,riv=true,w=0,flood=false,mouth=false;
    for(let t=1;t<=k;t++){const j=i+s*t;if(F.pond[j])return[0,0];old=old===-2?X[j]:old===X[j]?old:-3;if(!(Rv[j]&3))riv=false;if(F.strict&&(Rv[j]&3&&mouthy[j]||!placeAcrossAt(m,j,s)))mouth=true;w=Math.max(w,Rv[j]&3);if(Rv[j]&32)flood=true}
    const C=PLACE_ROAD.xing,j=i+s*(k+1);if(old>=0)return m.crossings[old].kind==='ford'&&great?[0,0]:[4,(k+1)*C.reuse];if(old!==-1)return[0,0];
    {const run=[];for(let t=1;t<=k;t++)run.push(i+s*t);const rid=loose?null:placeMost(F,run),sh=shun.some(c=>c.keep&&(c.i===i&&c.j===j||c.i===j&&c.j===i))?null:shun;
     if(!placeApart(m,i,rid,sh)||!placeApart(m,j,rid,sh))return[0,0]}
    if(mouth||F.strict&&!placeShort(m,i,s,k))return[0,0];
    if(!great&&riv&&w<=2&&k<=PLACE.ford&&!flood)return[1,(k+1)*C.ford[0]+C.ford[1]];
    const rise=F.strict?Math.abs(LHt[i]-LHt[i+s*(k+1)]):0;
    if(k<=PLACE.bridge&&rise<=PLACE.stair)return[2,(k+1)*C.bridge[0]+C.bridge[great?1:2]+rise*C.stair];
    if(riv&&w===3&&k<=PLACE.ferry&&(ferry[i]||ferry[i+s*(k+1)]))return[3,(k+1)*C.ferry[0]+C.ferry[1]];return[0,0]};
  // the least-cost search (A*: the octile distance x PLACE_ROAD.hm to go), inside box [x0, y0, x1, y1]: the tiles a to b, or null
  const G=new Float32Array(N),from=new Int32Array(N),mark=new Uint32Array(N),done=new Uint32Array(N);let stamp=0,hf=new Float64Array(4096),hi=new Int32Array(4096),hn=0;
  const push=(f,i)=>{if(hn===hf.length){const a=new Float64Array(hn*2),b=new Int32Array(hn*2);a.set(hf);b.set(hi);hf=a;hi=b}let k=hn++;while(k>0){const p=(k-1)>>1;if(hf[p]<=f)break;hf[k]=hf[p];hi[k]=hi[p];k=p}hf[k]=f;hi[k]=i};
  const pop=()=>{const top=hi[0],f=hf[--hn],i=hi[hn];let k=0;for(;;){let c=2*k+1;if(c>=hn)break;if(c+1<hn&&hf[c+1]<hf[c])c++;if(hf[c]>=f)break;hf[k]=hf[c];hi[k]=hi[c];k=c}if(hn){hf[k]=f;hi[k]=i}return top};
  const search=(a,b,great,box)=>{
    stamp++;hn=0;const bx=b%W,by=(b-bx)/W,x0=box[0],y0=box[1],x1=box[2],y1=box[3],hm=PLACE_ROAD.hm;
    const relax=(i,j,v)=>{if(mark[j]!==stamp||v<G[j]){mark[j]=stamp;G[j]=v;from[j]=i;const jx=j%W,jy=(j-jx)/W,dx=jx>bx?jx-bx:bx-jx,dy=jy>by?jy-by:by-jy;push(v+(dx>dy?dx+.4142*dy:dy+.4142*dx)*hm,j)}};
    G[a]=0;mark[a]=stamp;from[a]=-1;push(0,a);
    while(hn){const i=pop();if(done[i]===stamp)continue;done[i]=stamp;PLACE_STATS.search++;
      if(i===b){const P=[];for(let j=b;j!==a;j=from[j]){P.push(j);const f=from[j],[fx,fy]=xy(f),[jx,jy]=xy(j),k=Math.max(Math.abs(jx-fx),Math.abs(jy-fy));for(let t=k-1;t>0;t--)P.push(f+(j-f)/k*t)}P.push(a);return P.reverse()}
      const x=i%W,y=(i-x)/W,gi=G[i],te=ter[i];
      for(let d=0;d<8;d++){const dx=DX[d],dy=DY[d],nx=x+dx,ny=y+dy;if(nx<x0||ny<y0||nx>x1||ny>y1)continue;const j=ny*W+nx;let c=tc(j,great);
        if(c===Infinity||E[i]&&cut(i,dx,dy))continue;if(d&1){if(shut(i+dx)||shut(i+dy*W))continue;c*=1.4142}
        const dz=LHt[j]-LHt[i],ln=d&1?1.4142:1;relax(i,j,gi+c+1.5*(ter[j]>te?ter[j]-te:te-ter[j])+PLACE_ROAD.grade*dz*dz/ln)}
      // over water: straight on, 4 ways, from land to land
      if(K[i]!==T_WATER)for(let d=0;d<8;d+=2){const dx=DX[d],dy=DY[d],s=dx+dy*W;if(K[i+s]!==T_WATER)continue;let k=0,nx=x+dx,ny=y+dy;
        while(k<=PLACE.ferry&&nx>=x0&&ny>=y0&&nx<=x1&&ny<=y1&&K[ny*W+nx]===T_WATER){k++;nx+=dx;ny+=dy}
        if(!k||k>PLACE.ferry||nx<x0||ny<y0||nx>x1||ny>y1)continue;const j=ny*W+nx;if(tc(j,great)===Infinity)continue;
        const [kind,c]=xing(i,s,k,great);if(kind&&!placeNotch(m,i,s)&&!placeNotch(m,j,s))relax(i,j,gi+c+1.5*Math.abs(ter[j]-ter[i]))}}
    return null};
  // (the tiles under a line through points pts, 8-connected and thin (no corner tile where the next touches the one before):
  // null if one is not free ground (or a road), a diagonal step cuts past water or a peak, or it costs more than most)
  const free=i=>{const k=K[i];return k===T_OPEN||k===T_FOREST||k===T_HILL||k===T_ROAD};
  const under=(pts,great,most)=>{const T=[];let c=0;
    for(let k=1;k<pts.length;k++){const [ax,ay]=pts[k-1],[bx,by]=pts[k],st=Math.max(1,Math.ceil(Math.sqrt((bx-ax)*(bx-ax)+(by-ay)*(by-ay))*4));
      for(let s=k>1?1:0;s<=st;s++){const x=Math.floor(ax+(bx-ax)*s/st),y=Math.floor(ay+(by-ay)*s/st),t=y*W+x;if(t===T[T.length-1])continue;
        if(T.length>=2){const [px,py]=xy(T[T.length-2]);if(Math.abs(px-x)<=1&&Math.abs(py-y)<=1)T.pop()}T.push(t)}}
    for(let k=0;k<T.length;k++){const t=T[k];if(!free(t))return null;if(k){const [px,py]=xy(T[k-1]),[x,y]=xy(t),dx=x-px,dy=y-py;
      if(Math.abs(dx)>1||Math.abs(dy)>1||cut(T[k-1],dx,dy))return null;if(dx&&dy&&(shut(T[k-1]+dx)||shut(T[k-1]+dy*W)))return null;c+=tc(t,great)*(dx&&dy?1.4142:1)}}
    T.cost=c;return c<=most?T:null};
  // (a line's first and last legs as drawn, from its real ends (a gate's corner, a point on the road it joins), clear of water (but a
  // crossing's) and peaks: under() reads them from its end tiles' middles, and a leg from a gate's corner once ran over the shore)
  const dry=p=>{for(const [a,b] of [[p[0],p[1]],[p[p.length-2],p[p.length-1]]]){const st=Math.max(1,Math.ceil(Math.sqrt((b[0]-a[0])*(b[0]-a[0])+(b[1]-a[1])*(b[1]-a[1]))*4));
    for(let s=0;s<=st;s++){const t=Math.floor(a[1]+(b[1]-a[1])*s/st)*W+Math.floor(a[0]+(b[0]-a[0])*s/st);if(shut(t)&&X[t]<0)return false}}return true};
  // (a stretch of land tiles Q, a to b: string-pulled (each leg as far as a straight line stays as cheap), its corners rounded;
  // {tiles, pts}, its ends at pa and pb)
  const smooth=(Q,pa,pb,great)=>{
    const n=Q.length,cum=[0];for(let k=1;k<n;k++){const [px,py]=xy(Q[k-1]),[x,y]=xy(Q[k]);cum.push(cum[k-1]+tc(Q[k],great)*(px!==x&&py!==y?1.4142:1))}
    if(n<3)return{tiles:Q,pts:[pa,pb]};
    const V=[0];for(let a=0;a<n-1;){let to=a+1;for(let b=a+2;b<n&&b<=a+PLACE_ROAD.pull;b++){if(!under([cen(Q[a]),cen(Q[b])],great,(cum[b]-cum[a])*PLACE_ROAD.slack+.5))break;to=b}V.push(to);a=to}
    const most=cum[n-1]*PLACE_ROAD.slack+1,ends=p=>{p=p.slice();p[0]=cen(Q[0]);p[p.length-1]=cen(Q[n-1]);return p},pl=V.map(k=>cen(Q[k]));pl[0]=pa;pl[pl.length-1]=pb;
    // each corner as round as its own legs allow (on free ground, about as cheap), moved out from what it turns round (up to 1.4
    // tiles along its bisector) when it must
    const rs=pl.map(()=>0),pv=pl.slice(),cl=ends(pl);
    for(let k=1;k<pl.length-1;k++){const p=cl[k-1],v=cl[k],q=cl[k+1],base=under([p,v,q],great,Infinity);if(!base)continue;
      const lp=Math.sqrt((p[0]-v[0])*(p[0]-v[0])+(p[1]-v[1])*(p[1]-v[1]))||1,lq=Math.sqrt((q[0]-v[0])*(q[0]-v[0])+(q[1]-v[1])*(q[1]-v[1]))||1,
        ix=(p[0]-v[0])/lp+(q[0]-v[0])/lq,iy=(p[1]-v[1])/lp+(q[1]-v[1])/lq,il=Math.sqrt(ix*ix+iy*iy)||1;
      found:for(const r of PLACE_ROAD.round)for(const d of [0,.7,1.4]){const w=[v[0]-ix/il*d,v[1]-iy/il*d];
        if(under(placeRound([p,w,q],[0,r,0]),great,base.cost*PLACE_ROAD.slack+.5)){rs[k]=r;pv[k]=w;break found}}}
    {const pts=placeRound(pv,rs),T=under(ends(pts),great,most);if(T&&dry(pts))return{tiles:T,pts}}
    const T=under(ends(pl),great,most);if(T&&dry(pl))return{tiles:T,pts:pl};return{tiles:Q,pts:[pa,...Q.slice(1,-1).map(cen),pb]}};
  // (the point on line l nearest p)
  const snap=(l,p)=>{let best=p,bd=Infinity;for(let k=2;k<l.length;k+=2){const ax=l[k-2],ay=l[k-1],dx=l[k]-ax,dy=l[k+1]-ay,L=dx*dx+dy*dy,t=L?clamp(((p[0]-ax)*dx+(p[1]-ay)*dy)/L,0,1):0,x=ax+dx*t,y=ay+dy*t,d=(x-p[0])*(x-p[0])+(y-p[1])*(y-p[1]);if(d<bd){bd=d;best=[x,y]}}return best};
  const gate=h=>[h.tx,h.ty+1],gt=h=>(h.ty+1)*W+h.tx;
  // a road found (P: its tiles from gate to gate): its new stretches smoothed and laid (roads, crossings, feat), its line kept; its
  // path from holding to holding (each one's own tile before its gate, where the way graph's node is); a bridge's track (ha, hb
  // null: P from the bridge's end to a road; its line from that end's middle, where the art leads it on straight)
  const lay=(P,ha,hb,great)=>{
    const old=i=>K[i]===T_ROAD||K[i]===T_FORD||X[i]>=0,out=[],line=[];let k=0;
    while(k<P.length){if(old(P[k])){out.push(P[k++]);continue}
      // a new stretch, from the tile before it (a junction, or the holding) to the tile after it
      let e=k;while(e<P.length&&!old(P[e]))e++;const s=Math.max(0,k-1),t=Math.min(P.length-1,e),Q=P.slice(s,t+1),pts=[],tiles=[];
      const endPt=(j,h)=>h?gate(h):LI[j]>=0?snap(lines[LI[j]],cen(j)):cen(j);
      for(let a=0;a<Q.length;){let b=a+1;while(b<Q.length&&K[Q[b]]!==T_WATER)b++;b=Math.min(b,Q.length)-1;
        const pa=a===0?endPt(Q[0],s===0?ha:null):cen(Q[a]),pb=b===Q.length-1?endPt(Q[b],t===P.length-1?hb:null):cen(Q[b]),r=smooth(Q.slice(a,b+1),pa,pb,great);
        if(tiles.length&&tiles[tiles.length-1]===r.tiles[0])tiles.pop();tiles.push(...r.tiles);pts.push(...r.pts);
        let w=b+1;while(w<Q.length&&K[Q[w]]===T_WATER)tiles.push(Q[w++]);a=w}
      if(out.length&&out[out.length-1]===tiles[0])out.pop();out.push(...tiles);
      const l=[];for(const p of pts){const x=Math.round(p[0]*100)/100,y=Math.round(p[1]*100)/100;if(l.length<2||l[l.length-2]!==x||l[l.length-1]!==y)l.push(x,y)}lines.push(l);line.push(l);k=t+1;
      for(const i of tiles)if(LI[i]<0)LI[i]=lines.length-1}
    if(ha)out.unshift(ha.ty*W+ha.tx);if(hb)out.push(hb.ty*W+hb.tx);
    // within 6 tiles of a holding a diagonal step takes a corner too (4 ways there, so lots.js leads it round the holding's centre),
    // never one in a holding's centre or the ring beside and behind it (boxed)
    for(let k=1;k<out.length;k++){const a=out[k-1],b=out[k],ax=a%W,bx=b%W,dx=bx-ax,dy=(b-bx)/W-(a-ax)/W;
      if(dx&&dy&&(nearH[a]||nearH[b])){const c1=a+dx,c2=a+dy*W,fc=i=>free(i)&&!boxed[i],c=fc(c1)&&(!fc(c2)||cost[c1]<=cost[c2])?c1:fc(c2)?c2:-1;if(c>=0)out.splice(k++,0,c)}}
    // the tiles laid: roads (great over track), and each new run of water a crossing
    for(let k=0;k<out.length;k++){const i=out[k];
      if(K[i]===T_WATER&&X[i]<0){let e=k;while(K[out[e]]===T_WATER&&X[out[e]]<0)e++;placeCross(m,F,X,out[k-1],out[e],out.slice(k,e),xing(out[k-1],out[k]-out[k-1],e-k,great)[0]||2,great,Hd);k=e-1;continue}
      if(K[i]!==T_FORD&&K[i]!==T_WATER)K[i]=T_ROAD;if(K[i]===T_ROAD)Fe[i]=great?Fe[i]&~128|64:Fe[i]&64?Fe[i]:Fe[i]|128}
    for(const i of out)price(i);m.roads.push({a:ha?ha.name:'',b:hb?hb.name:'',kind:great?'road':'track',path:out,line})};
  // the pairs: a spanning tree (nearest first, from the first holding) and each one's two nearest; great roads first, short first
  const d2=(a,b)=>(Hd[a].tx-Hd[b].tx)*(Hd[a].tx-Hd[b].tx)+(Hd[a].ty-Hd[b].ty)*(Hd[a].ty-Hd[b].ty),pairs=new Set(),key=(a,b)=>a<b?a*4096+b:b*4096+a;
  {const inT=[0],is=new Uint8Array(n);is[0]=1;while(inT.length<n){let best=null;for(const a of inT)for(let b=0;b<n;b++)if(!is[b]&&(!best||d2(a,b)<best[2]))best=[a,b,d2(a,b)];pairs.add(key(best[0],best[1]));inT.push(best[1]);is[best[1]]=1}}
  for(let a=0;a<n;a++)Hd.map((h,b)=>b).filter(b=>b!==a).sort((u,v)=>d2(a,u)-d2(a,v)||u-v).slice(0,2).forEach(b=>pairs.add(key(a,b)));
  const big=h=>h.kind!=='village'&&h.kind!=='hamlet'&&!!h.realm,list=[...pairs].map(p=>[Math.floor(p/4096),p%4096]).map(([a,b])=>({a,b,great:big(Hd[a])&&big(Hd[b]),d:d2(a,b)})).sort((p,q)=>q.great-p.great||p.d-q.d||p.a-q.a||p.b-q.b);
  // (the least-cost way from tile a to tile b: in their box, padded by 12 tiles and 0.4 of their distance, else over the whole map)
  const find=(a,b,great)=>{const [ax,ay]=xy(a),[bx,by]=xy(b),pad=12+Math.round(Math.sqrt((ax-bx)*(ax-bx)+(ay-by)*(ay-by))*.4);
    return search(a,b,great,[Math.max(0,Math.min(ax,bx)-pad),Math.max(0,Math.min(ay,by)-pad),Math.min(W-1,Math.max(ax,bx)+pad),Math.min(H-1,Math.max(ay,by)+pad)])||PLACE_STATS.whole++>=0&&search(a,b,great,[0,0,W-1,H-1])};
  /* a road's own crossings keep apart as any others (the owner, 2026-12-05: "bridge spawn alongside which is not realistic"): the
     search prices each crossing alone, none of them laid yet, so a road took two bridges a tile apart, over the river and straight
     back, to get past a river's tile at the corner of a city's ground (Saltmere's road north; Normal s3's Brammarch). news: the runs
     of water in a way found that are no crossing yet; twin: the first two of them too near (placeNigh). Such a way is sought again
     without the two and any other by them (shun), else with the second kept, else the first (a gate's ground shut in by the river
     and the city: one bridge off it, the next PLACE.near on), PLACE_ROAD.again times at most; where none is found it stays as
     it was. A road with no way at all by the river's distance is laid without it (loose): every road still laid */
  const news=P=>{const L=[];for(let k=1;k<P.length;k++)if(K[P[k]]===T_WATER&&X[P[k]]<0){let e=k;while(K[P[e]]===T_WATER&&X[P[e]]<0)e++;const tiles=P.slice(k,e);L.push({i:P[k-1],j:P[e],river:placeMost(F,tiles)});k=e}return L};
  const twin=P=>{const L=news(P);for(let b=1;b<L.length;b++)for(let a=0;a<b;a++)if(placeNigh(W,L[a],L[b].i,L[b].river)||placeNigh(W,L[a],L[b].j,L[b].river))return[L[a],L[b]];return null};
  const route=(a,b,great,name)=>{let P=find(a,b,great);if(!P){loose=true;P=find(a,b,great);loose=false;if(P)PLACE_STATS.loose.push(name);return P}
    for(let n=0;n<PLACE_ROAD.again;n++){const T=twin(P);if(!T)break;if(!n)PLACE_STATS.twins.push(name);let Q=null;
      for(const keep of [null,T[1],T[0]]){T[0].keep=T[0]===keep;T[1].keep=T[1]===keep;shun.push(T[0],T[1]);Q=find(a,b,great);if(Q)break;shun.length-=2}
      if(!Q)break;P=Q}
    shun.length=0;return P};
  // classic: the river's town at a bridge over the great river (CLASSIC_HINTS river, bridge), laid first: its narrowest span within
  // 4 (placeNarrows) bridged, a road from the town over it to the nearest holding beyond (nearer the far end than the near one)
  const forced=new Set();
  for(const ht of g.hints||[])if(ht.kind==='river'&&ht.bridge){const k=Hd.findIndex(h=>h.name===ht.at),h=Hd[k],s=h&&placeNarrows(m,F,h.tx,h.ty,4);if(!s)continue;
    const [ix,iy]=xy(s.i),[jx,jy]=xy(s.j),dd=(o,x,y)=>(o.tx-x)*(o.tx-x)+(o.ty-y)*(o.ty-y);let b=-1;
    Hd.forEach((o,q)=>{if(q!==k&&dd(o,jx,jy)<dd(o,ix,iy)&&(b<0||dd(o,jx,jy)<dd(Hd[b],jx,jy)))b=q});
    const great=b>=0&&big(h)&&big(Hd[b]),P=b>=0&&find(gt(h),s.i,great),Q=P&&find(s.j,gt(Hd[b]),great);if(!Q)continue;
    placeCross(m,F,X,s.i,s.j,s.tiles,2,great,Hd);for(const i of s.tiles)price(i);lay([...P,...s.tiles,...Q],h,Hd[b],great);forced.add(key(k,b))}
  for(let e=0;e<list.length;e++){const {a,b,great}=list[e],A=Hd[a],B=Hd[b],t0=performance.now();if(forced.has(key(a,b)))continue;
    const P=route(gt(A),gt(B),great,A.name+' to '+B.name);
    if(P)lay(P,A,B,great);else g.work.roadFail.push(A.name+' to '+B.name);
    const dt=performance.now()-t0;PLACE_STATS.roads++;PLACE_STATS.ms+=dt;PLACE_STATS.max=Math.max(PLACE_STATS.max,dt);if(g.tick())yield .9*e/list.length}
  // a river's crossings at most PLACE.gap apart along its path (its source counts as one, its mouth not; a crossing's place on it:
  // placeAlong): past that, the best spot 36-60 tiles on (else 10-35, else any within 60), a ford (on a great river a bridge, or a
  // ferry by a town or port). Where no spot within 60 tiles can take one (banks of peaks or land no road joins, a great river
  // wider than a bridge away from towns), the first spot past them, that stretch left bare (PLACE_STATS.bare): the rule holds
  // wherever a crossing can be made
  for(const r of m.rivers){const L=r.path.length,on=new Map(r.path.map((i,k)=>[i,k])),at=[0];
    for(const c of m.crossings)if(c.river===r.id){const p=placeAlong(m,on,c.tiles);if(p>=0)at.push(p)}at.sort((a,b)=>a-b);at.push(L-1);
    for(let k=1;k<at.length;k++){let lo=at[k-1];while(at[k]-lo>PLACE.gap){const hi=Math.min(lo+PLACE.gap,at[k]-1);
      let s=placeSpot(m,F,X,r,on,lo+36,Math.min(hi,at[k]-5),ferry,boxed)||placeSpot(m,F,X,r,on,lo+10,lo+35,ferry,boxed)||placeSpot(m,F,X,r,on,lo+1,hi,ferry,boxed);
      if(!s){for(let a=hi+1;a<at[k]&&!s;a+=10)s=placeSpot(m,F,X,r,on,a,Math.min(a+9,at[k]-1),ferry,boxed);PLACE_STATS.bare.push(r.name+' '+lo+'-'+(s?placeAlong(m,on,s.tiles):at[k])+' of '+L)}
      if(!s)break;placeCross(m,F,X,s.i,s.j,s.tiles,s.kind,false,Hd,r.id);lo=Math.max(lo+1,placeAlong(m,on,s.tiles))}}}
  // each holding's rivers crossed near it
  {const off=boxed.slice();for(const o of Hd)for(let b=0;b<=2;b++)for(let a=-1;a<=1;a++)if(m.has(o.tx+a,o.ty+b))off[(o.ty+b)*W+o.tx+a]=1;
   for(const h of Hd){placeHoldXing(m,F,X,h,gt(h),off,Hd,boxed);if(g.tick())yield .95}}
  // every bridge on the roads (the owner's: "make sure the roads are always connected to the main bridges"): from each end of one no
  // road joined to the holdings takes, a track to the nearest such road on its own bank within PLACE_HOLD.spur tiles (spur: the
  // least cost over land, 8 ways, not over that bridge); then an end with none is a road itself, the bridge's way off it
  // (PLACE_STATS.stubs), and a bridge neither of whose ends reaches one is taken up (PLACE_STATS.dropped)
  {const on=new Uint8Array(N),ons=()=>{on.fill(0);const q=[];for(const h of Hd){const i=gt(h);if(!on[i]){on[i]=1;q.push(i)}}
     for(let a=0;a<q.length;a++){const i=q[a],x=i%W,y=(i-x)/W;for(let d=0;d<8;d++){const nx=x+DX[d],ny=y+DY[d],j=ny*W+nx;if(m.has(nx,ny)&&!on[j]&&(K[j]===T_ROAD||K[j]===T_FORD)){on[j]=1;q.push(j)}}}};ons();
   for(const c of m.crossings)for(const i of c.tiles)price(i);// (the crossings laid since the roads, priced as ground the tracks may take)
   const R=PLACE_HOLD.spur,n=2*R+1,D=new Float32Array(n*n),Fr=new Int32Array(n*n),q=genHeap(n*n*8);
   // (a lead straight on from the bridge, on its axis, up to PLACE_HOLD.lead tiles, as far as the ground takes it or to a road sooner
   // (the art's ramp meets a road there: worldart.js straightOn), kept straight in its line; then the least-cost way on from its end,
   // away from the lead, never to another crossing's end nor over another bridge's (a road meets a bridge only on its axis; over a
   // ford's end it may go), nor to a road nearer by way of the bridge itself: no longer than the way over it and on to that road,
   // PLACE_HOLD.loop tiles more at most (once a track ran 15 tiles round the river to its own bridge's other track))
   const ends=new Set(m.crossings.flatMap(o=>[o.i,o.j])),bends=new Set(m.crossings.filter(o=>o.kind==='bridge').flatMap(o=>[o.i,o.j])),St=new Int32Array(n*n),
     cheb=(a,b)=>Math.max(Math.abs(a%W-b%W),Math.abs((a-a%W)/W-(b-b%W)/W)),cen=i=>[i%W+.5,(i-i%W)/W+.5];
   const spur=(e,c)=>{const o=e===c.i?c.j:c.i,ct=new Set(c.tiles),s=e-(e===c.i?c.tiles[0]:c.tiles[c.tiles.length-1]),lead=[e];
     for(let k=1;k<=PLACE_HOLD.lead;k++){const a=lead[k-1],b=a+s;if(on[a]&&a!==e||!m.has(b%W,(b-b%W)/W)||!free(b)||tc(b,false)===Infinity||X[b]>=0||ends.has(b))break;lead.push(b)}
     const src=lead[lead.length-1];for(const i of lead){const x=i%W,y=(i-x)/W;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const j=i+a+b*W;if(m.has(x+a,y+b)&&cheb(j,src)>1)ct.add(j)}}
     for(const b of bends)if(b!==e)ct.add(b);ct.delete(src);
     const ex=src%W,ey=(src-ex)/W,x0=ex-R,y0=ey-R,L=i=>{const x=i%W;return((i-x)/W-y0)*n+x-x0};D.fill(Infinity);D[L(src)]=0;Fr[L(src)]=-1;St[L(src)]=lead.length-1;q.push(0,src);let to=-1;
     while(q.size()){const i=q.pop(),di=D[L(i)],x=i%W,y=(i-x)/W;
       if(on[i]&&K[i]===T_ROAD&&X[i]<0&&!ends.has(i)&&(i!==src||src!==e)&&St[L(i)]<=c.tiles.length+1+cheb(i,o)+PLACE_HOLD.loop){to=i;break}
       for(let d=0;d<8;d++){const dx=DX[d],dy=DY[d],nx=x+dx,ny=y+dy,j=ny*W+nx;if(nx<x0||ny<y0||nx>=x0+n||ny>=y0+n||!m.has(nx,ny)||ct.has(j)||E[i]&&cut(i,dx,dy))continue;
         if(dx&&dy&&(shut(i+dx)||shut(i+dy*W)))continue;const c2=di+tc(j,false)*(dx&&dy?1.4142:1);if(c2<D[L(j)]){D[L(j)]=c2;Fr[L(j)]=i;St[L(j)]=St[L(i)]+1;q.push(c2,j)}}}
     while(q.size())q.pop();if(to<0)return false;const P=[];for(let i=to;i>=0;i=Fr[L(i)])P.push(i);P.reverse();
     if(P.length<2)lay(lead,null,null,false);
     else{lay(P,null,null,false);const rd=m.roads[m.roads.length-1],pre=lead.slice(0,-1);
       if(pre.length){rd.path.unshift(...pre);if(rd.line.length)rd.line[0]=[...pre.flatMap(cen),...rd.line[0]];for(const i of pre){K[i]=T_ROAD;Fe[i]=Fe[i]&~64|128;price(i)}}}
     ons();return true};
   for(const c of m.crossings)if(c.kind==='bridge')for(const e of [c.i,c.j])if(!on[e])spur(e,c);
   for(let k=0;k<m.crossings.length;k++){const c=m.crossings[k];if(c.kind!=='bridge'||on[c.i]&&on[c.j])continue;
     if(!on[c.i]&&!on[c.j]){for(const i of c.tiles){K[i]=T_WATER;Fe[i]&=~(32|64|128);price(i)}m.crossings.splice(k,1);X.fill(-1);m.crossings.forEach((o,ci)=>{for(const i of o.tiles)X[i]=ci});
       const rv=m.rivers[c.river],at=rv?placeAlong(m,new Map(rv.path.map((i,a)=>[i,a])),c.tiles):-1;PLACE_STATS.dropped.push(c.i%W+','+Math.floor(c.i/W));PLACE_STATS.droppedAt.push({river:c.river,at});
       // (a holding's own taken up: that river left bare by it, as one none could be made over (Large redwater's Redmaw, 2026-12-11))
       const ho=PLACE_STATS.holdOf.get(c);if(ho)PLACE_STATS.holdBare.push(ho);k--;continue}
     for(const e of [c.i,c.j])if(!on[e]){K[e]=T_ROAD;Fe[e]=Fe[e]&~64|128;price(e);PLACE_STATS.stubs.push(e%W+','+Math.floor(e/W))}}}
  // the bridge town: a town by a bridge (within 3 tiles), one a realm (none where a realm has one; none in the classic world, whose
  // holdings keep their own styles)
  if(!m.classic)for(const f of PLACE_REALMS){if(Hd.some(h=>h.realm===f&&h.style==='bridge'))continue;let best=null,bd=99;
    for(const h of Hd)if(h.realm===f&&h.kind==='town'&&!h.style)for(const c of m.crossings)if(c.kind==='bridge')for(const i of [c.i,c.j,...c.tiles]){const [x,y]=xy(i),d=Math.max(Math.abs(x-h.tx),Math.abs(y-h.ty));if(d<=3&&d<bd){bd=d;best=h}}
    if(best)best.style='bridge'}
  placeTownBridges(m,Hd);
  yield 1}
// (corners rounded: at each inner point k, a curve (quadratic, its control the corner) from rs[k] tiles back along each leg (at most
// .45 of it); 0 keeps the corner)
function placeRound(P,rs){const O=[P[0]];
  for(let k=1;k<P.length-1;k++){const p=P[k-1],v=P[k],q=P[k+1],r=rs[k],lp=Math.sqrt((p[0]-v[0])*(p[0]-v[0])+(p[1]-v[1])*(p[1]-v[1])),lq=Math.sqrt((q[0]-v[0])*(q[0]-v[0])+(q[1]-v[1])*(q[1]-v[1]));
    if(!r||!lp||!lq){O.push(v);continue}const ta=Math.min(r,.45*lp)/lp,tb=Math.min(r,.45*lq)/lq,a=[v[0]+(p[0]-v[0])*ta,v[1]+(p[1]-v[1])*ta],b=[v[0]+(q[0]-v[0])*tb,v[1]+(q[1]-v[1])*tb];
    for(let s=0;s<=6;s++){const u=s/6,w0=(1-u)*(1-u),w1=2*(1-u)*u,w2=u*u;O.push([w0*a[0]+w1*v[0]+w2*b[0],w0*a[1]+w1*v[1]+w2*b[1]])}}
  O.push(P[P.length-1]);return O}
// (the river most of a run of water tiles is: its id, or null where none is a river's)
function placeMost(F,tiles){const n={};let river=null,top=0;for(const i of tiles){const r=F.rv[i];if(r>=0){n[r]=(n[r]||0)+1;if(n[r]>top){top=n[r];river=r}}}return river}
// (a crossing laid: kind 1 ford, 2 bridge, 3 ferry; from land tile a over water tiles to land tile b; its river rid, or the most
// of its tiles', stone (a bridge on a great road or over more than a tile), its toll the nearest city, town or castle within 8 tiles)
function placeCross(m,F,X,a,b,tiles,kind,great,Hd,rid){
  const W=m.w,c=m.crossings.length,kinds=['','ford','bridge','ferry'],river=rid==null?placeMost(F,tiles):rid;
  let toll=null,td=65;if(kind!==1)for(const h of Hd)if(h.kind!=='village')for(const i of [a,b]){const x=i%W,y=(i-x)/W,d=(x-h.tx)*(x-h.tx)+(y-h.ty)*(y-h.ty);if(d<td){td=d;toll=h.name}}
  m.crossings.push({i:a,j:b,kind:kinds[kind],river,tiles:tiles.slice(),stone:kind===2&&(great||tiles.length>1),toll,when:null});
  for(const i of tiles){X[i]=c;if(kind===1)m.kind[i]=T_FORD;else if(kind===2){m.kind[i]=T_ROAD;m.feat[i]|=32}}}
/* (the fords by a town, city, castle or fort built bridges: each ford with an end within PLACE.fordTown tiles of one (placeByTown),
   once every road and track is laid, so the ways stay as they were and only the crossing changes, and only where a road joined to
   the holdings reaches both its ends (the road that reads as running into the river): its tiles road with the
   bridge's mark, stone over more than a tile, its toll the nearest such holding within 8 tiles, as placeCross makes a bridge; in a
   generated world only where its banks stand within PLACE.stair levels, else it stays a ford) */
function placeTownBridges(m,Hd){const W=m.w,K=m.kind;if(!PLACE.fordTown)return;
  // (the roads joined to the holdings: from each gate over road and ford tiles, 8 ways; a ford one of whose ends they do not reach is
  // a track's or nobody's, and stays a ford: a bridge has a road at both its ends)
  const on=new Uint8Array(W*m.h),q=[];for(const h of Hd){const i=(h.ty+1)*W+h.tx;if(!on[i]){on[i]=1;q.push(i)}}
  for(let a=0;a<q.length;a++){const i=q[a],x=i%W,y=(i-x)/W;for(const [dx,dy] of DIR8){const nx=x+dx,ny=y+dy,j=ny*W+nx;if(m.has(nx,ny)&&!on[j]&&(K[j]===T_ROAD||K[j]===T_FORD)){on[j]=1;q.push(j)}}}
  for(const c of m.crossings){if(c.kind!=='ford'||!on[c.i]||!on[c.j]||!placeByTown(m,c.i,c.j,Hd)||!m.classic&&placeRise(m,c.i,c.j)>PLACE.stair)continue;c.kind='bridge';c.stone=c.tiles.length>1;for(const i of c.tiles){m.kind[i]=T_ROAD;m.feat[i]|=32}
    let td=65;for(const h of Hd)if(h.kind!=='village')for(const i of [c.i,c.j]){const x=i%W,y=(i-x)/W,d=(x-h.tx)*(x-h.tx)+(y-h.ty)*(y-h.ty);if(d<td){td=d;c.toll=h.name}}}}
// (whether an end of a crossing from tile a to tile b lies within PLACE.fordTown tiles of a town, city, castle or fort of Hd)
function placeByTown(m,a,b,Hd){const R=PLACE.fordTown,W=m.w;if(!R)return false;
  for(const h of Hd)if(h.kind!=='hamlet'&&h.kind!=='village')for(const i of [a,b]){const x=i%W,y=(i-x)/W;if(Math.max(Math.abs(x-h.tx),Math.abs(y-h.ty))<=R)return true}return false}
/* crossings kept apart: no crossing's end within PLACE.apart tiles (the larger of dx, dy) of tile i, a ford never right by a
   bridge's end; and none of the same river (rid: the new crossing's, placeMost) within PLACE.near (the owner, 2026-12-05, of the
   generator: "bridge spawn alongside which is not realistic"): 3 tiles was the only distance, so a river had a ford 4 tiles from
   its bridge, and a road made its own crossing where another lay a few tiles on; now it goes round by that one. more: crossings
   not laid yet, kept off the same way (a road's own: genRoads shun). placeNigh: crossing c that near tile i */
function placeNigh(W,c,i,rid){const x=i%W,y=(i-x)/W,a=rid!=null&&c.river===rid?PLACE.near:PLACE.apart;for(const e of [c.i,c.j]){const ex=e%W;if(Math.abs(ex-x)<=a&&Math.abs((e-ex)/W-y)<=a)return true}return false}
function placeApart(m,i,rid,more){const W=m.w,nigh=c=>placeNigh(W,c,i,rid);return !m.crossings.some(nigh)&&!(more&&more.some(nigh))}
// (a crossing's place along a river, its path's tiles' places in on: its last tile on the path, else the path's first found within
// 2 of a tile; -1 if none)
function placeAlong(m,on,tiles){const W=m.w;let p=-1;for(const i of tiles){if(on.has(i))p=on.get(i);else{const x=i%W,y=(i-x)/W;
  for(let b=-2;b<=2&&p<0;b++)for(let a=-2;a<=2&&p<0;a++)if(m.has(x+a,y+b)&&on.has(i+a+b*W))p=on.get(i+a+b*W)}}return p}
/* a crossing runs across its water, never along a shore: each tile it spans (tile j, the crossing's step s: across, 1 or -1; down,
   the map's width or less it; aslant, not asked) has water on both sides of its line, beside it or a tile along from there. One
   laid along a lake's shore or over a bay's corner had land all down one side of it */
function placeAcrossAt(m,j,s){const W=m.w,N=W*m.h,K=m.kind,x=j%W,w=i=>i>=0&&i<N&&K[i]===T_WATER,l=x>0,r=x<W-1;
  if(s===1||s===-1)return (l&&w(j-W-1)||w(j-W)||r&&w(j-W+1))&&(l&&w(j+W-1)||w(j+W)||r&&w(j+W+1));
  if(s===W||s===-W)return l&&(w(j-1-W)||w(j-1)||w(j-1+W))&&r&&(w(j+1-W)||w(j+1)||w(j+1+W));return true}
function placeAcross(m,tiles,s){for(const j of tiles)if(!placeAcrossAt(m,j,s))return false;return true}
/* a crossing goes to the nearest land over its water (the owner, 2026-12-01: "when to connect between two lands it check nearest
   opposite side land neighbors"): from land tile i over k water tiles by step s, its water no narrower the other way at any of its
   tiles than it is long, so it runs across its water, never down it. One ran 3 tiles down a stream 2 wide by a city's castle, its
   bridge drawn beside the wall (a crossing's, a ford's or a bridge's tiles count as the water they span) */
function placeShort(m,i,s,k){const W=m.w,H=m.h,K=m.kind,across=s===1||s===-1,wet=j=>K[j]===T_WATER||K[j]===T_FORD||!!m.feat&&(m.feat[j]&32)>0;
  for(let t=1;t<=k;t++){const j=i+s*t,x=j%W,y=(j-x)/W;let n=1;
    for(const d of [1,-1])for(let e=1;n<k;e++){const u=across?x:x+d*e,v=across?y+d*e:y;if(u<0||v<0||u>=W||v>=H||!wet(v*W+u))break;n++}
    if(n<k)return false}
  return true}
// (the land's level at tile i's middle, as the roads and the bridges are drawn on it (worldgen.js landHeight): a bridge's two banks
//  within PLACE.stair of each other (placeRise), its deck at the higher (worldways.js bridgeDeck))
function placeLevel(m,i){const W=m.w,x=i%W;return landHeight(m)(x*32+16,(i-x)/W*32+16)}
const placeRise=(m,a,b)=>Math.abs(placeLevel(m,a)-placeLevel(m,b));
// (a crossing's end tile i, crossing by step s, a notch: water on both its sides across the way, so its road would read as one
// more tile of bridge (world.js bridgeAt) and a ford's or bridge's end would stand in the river)
function placeNotch(m,i,s){const W=m.w,K=m.kind,x=i%W,y=(i-x)/W;
  return s===1||s===-1?y>0&&y<m.h-1&&K[i-W]===T_WATER&&K[i+W]===T_WATER:x>0&&x<W-1&&K[i-1]===T_WATER&&K[i+1]===T_WATER}
// (the best spot to cross river r between places lo and hi along its path (its place as placeAlong reads it; on: the path's
// places): the narrowest straight run of water, across or down, the latest first, from walkable land to walkable land on the
// joined land (no end a notch, nor in a holding's centre or the ring beside and behind it: boxed, nor by another crossing's end:
// placeApart), none of it a crossing yet:
// {i, j, tiles, kind}, or null)
function placeSpot(m,F,X,r,on,lo,hi,ferry,boxed){
  const W=m.w,K=m.kind,ok=i=>passable(K[i])&&K[i]!==T_FORD&&F.conn[i]===F.main&&!boxed[i]&&placeApart(m,i,r.id);let best=null;
  for(let p=Math.max(1,lo-12);p<=Math.min(hi+12,r.path.length-2);p++){const t=r.path[p];if(K[t]!==T_WATER||X[t]>=0)continue;const x=t%W,y=(t-x)/W;
    for(const [dx,dy] of [[1,0],[0,1]]){let a=0,b=0;while(a<=PLACE.ferry&&m.has(x-dx*(a+1),y-dy*(a+1))&&K[t-(dx+dy*W)*(a+1)]===T_WATER)a++;while(b<=PLACE.ferry&&m.has(x+dx*(b+1),y+dy*(b+1))&&K[t+(dx+dy*W)*(b+1)]===T_WATER)b++;
      const s=dx+dy*W,i=t-s*(a+1),j=t+s*(b+1),k=a+b+1;if(!m.has(x-dx*(a+1),y-dy*(a+1))||!m.has(x+dx*(b+1),y+dy*(b+1))||!ok(i)||!ok(j)||placeNotch(m,i,s)||placeNotch(m,j,s))continue;
      const tiles=[];for(let q=1;q<=k;q++)tiles.push(i+s*q);if(tiles.some(q=>X[q]>=0||F.pond[q]||F.strict&&F.mouthy[q])||F.strict&&(!placeAcross(m,tiles,s)||!placeShort(m,i,s,k)))continue;const w=Math.max(...tiles.map(q=>m.river[q]&3));// (off its mouth, across it, to the nearest land: genRoads xing)
      const rise=F.strict?placeRise(m,i,j):0,kind=w<3&&k<=PLACE.ford?1:w===3&&k<=PLACE.bridge&&rise<=PLACE.stair?2:w===3&&k<=PLACE.ferry&&(ferry[i]||ferry[j])?3:0;
      const q=kind?placeAlong(m,on,tiles):-1,v=q>=lo&&q<=hi?k*4+hi-q+(kind===2?rise*PLACE_ROAD.xing.stair:0):Infinity;if(v<Infinity&&(!best||v<best.v))best={v,i,j,tiles,kind}}}
  return best}
/* a holding's rivers crossed near it (the owner's play-test 3: "estates spawn on the opposite side of the holdings, separated by a
   river; workers cannot cross"; and his: "make sure that you have bridges near holdings to connect to any estates that may spawn
   across lands"): while a river's water lies within PLACE_HOLD.river tiles of holding h (the larger of dx, dy) and land beside that
   river (or of a lake's or the sea's: the owner's "any estates that may spawn across lands"; a bridge only) within PLACE_HOLD.bank
   is not walked to from its gate, or only far round (placeWalk within PLACE_HOLD.box, not through a holding's centre or the
   ring round it, where no track goes: more steps than
   PLACE_HOLD.round[0] times the straight way's, 4 ways, and round[1]), a crossing of it there: a straight run of water, across or
   down, from land walked to near (not far round) to land not, its ends within PLACE_HOLD.end of h, off every holding's centre
   (boxed) and the ground in front of its gate (a tile each side of it and below), no notch, none by another crossing's end
   (placeApart), none of it a crossing yet, to the nearest land over its water (placeShort); a bridge (PLACE.bridge tiles at most,
   its banks within PLACE.stair levels), else on a river boats sail a ferry (PLACE.ferry); a bridge first, then the nearest (both
   ends, a level of its banks' difference as far as PLACE_ROAD.xing.stair tiles), then the narrowest. One a river; where none can be made the
   river is left (PLACE_STATS.holdBare: a pocket of land in a bend, say). Land not walked to in a piece of fewer than
   PLACE_HOLD.pocket tiles (4 ways: a lone tile of land in the river) is no bank to cross to. spur, lead, loop: the bridges' tracks' (genRoads: how far
   one is sought, its straight lead off the bridge, how much longer than the way over the bridge it may be) */
const PLACE_HOLD={river:8,bank:10,box:16,end:10,round:[1.4,4],spur:60,lead:2,loop:3,pocket:4};
function placeHoldXing(m,F,X,h,gate,boxed,Hd,shut){
  const W=m.w,N=W*m.h,K=m.kind,Rv=m.river,P=PLACE_HOLD,gx=gate%W,gy=(gate-gx)/W,far=i=>{const x=i%W,y=(i-x)/W;return Math.max(Math.abs(x-h.tx),Math.abs(y-h.ty))},
    land=i=>passable(K[i])&&K[i]!==T_FORD,left=new Set(),wk=i=>F.rv[i]>=0?F.rv[i]:-2-F.wl[i];
  for(let n=0;n<8;n++){const w=placeWalk(m,gate,P.box,false,shut),near=new Set();let r=null;
    // (walked to, and not far round)
    const ok=i=>{const x=i%W,y=(i-x)/W,d=placeWalkSteps(w,x,y);return d>=0&&d<=P.round[0]*(Math.abs(x-gx)+Math.abs(y-gy))+P.round[1]};
    // (land not walked to in a piece too small to cross to)
    const pocket=i=>{const q=[i],seen=new Set(q);for(let a=0;a<q.length&&q.length<P.pocket;a++){const c=q[a],x=c%W;for(const j of [x>0?c-1:-1,x<W-1?c+1:-1,c-W,c+W])if(j>=0&&j<N&&!seen.has(j)&&passable(K[j])&&!ok(j)){seen.add(j);q.push(j)}}return q.length<P.pocket};
    for(let y=h.ty-P.river;y<=h.ty+P.river;y++)for(let x=h.tx-P.river;x<=h.tx+P.river;x++){const i=y*W+x;if(m.has(x,y)&&K[i]===T_WATER&&!left.has(wk(i)))near.add(wk(i))}
    // (the first such land, row by row, beside one of them)
    for(let y=h.ty-P.bank;y<=h.ty+P.bank&&r===null;y++)for(let x=h.tx-P.bank;x<=h.tx+P.bank&&r===null;x++){const i=y*W+x;if(!near.size||!m.has(x,y)||!passable(K[i])||ok(i)||pocket(i))continue;
      for(const j of [x>0?i-1:-1,x<W-1?i+1:-1,i-W,i+W])if(j>=0&&j<N&&K[j]===T_WATER&&near.has(wk(j))){r=wk(j);break}}
    if(r===null)return;let best=null;
    for(let y=h.ty-P.end;y<=h.ty+P.end;y++)for(let x=h.tx-P.end;x<=h.tx+P.end;x++){const t=y*W+x;if(!m.has(x,y)||K[t]!==T_WATER||wk(t)!==r||X[t]>=0)continue;
      for(const [dx,dy] of [[1,0],[0,1]]){const s=dx+dy*W;let a=0,b=0;while(a<=PLACE.ferry&&m.has(x-dx*(a+1),y-dy*(a+1))&&K[t-s*(a+1)]===T_WATER)a++;while(b<=PLACE.ferry&&m.has(x+dx*(b+1),y+dy*(b+1))&&K[t+s*(b+1)]===T_WATER)b++;
        const i=t-s*(a+1),j=t+s*(b+1),k=a+b+1;if(!m.has(x-dx*(a+1),y-dy*(a+1))||!m.has(x+dx*(b+1),y+dy*(b+1))||!land(i)||!land(j)||boxed[i]||boxed[j]||far(i)>P.end||far(j)>P.end||ok(i)===ok(j)||pocket(ok(i)?j:i)||placeNotch(m,i,s)||placeNotch(m,j,s))continue;
        const tiles=[];for(let q=1;q<=k;q++)tiles.push(i+s*q);if(tiles.some(q=>X[q]>=0||F.pond[q]))continue;const boat=tiles.some(q=>Rv[q]&4),rid=r>=0?r:placeMost(F,tiles);
        if(!placeApart(m,i,rid)||!placeApart(m,j,rid))continue;
        // (across its water, never along a shore; a river's off its mouth (genRoads xing); a lake's or the sea's with land past each
        //  end too, so neither end stands on a spit a tile wide)
        if(F.strict&&(!placeAcross(m,tiles,s)||!placeShort(m,i,s,k)||(r>=0?tiles.some(q=>F.mouthy[q]):!(m.has(x-dx*(a+2),y-dy*(a+2))&&land(i-s)&&m.has(x+dx*(b+2),y+dy*(b+2))&&land(j+s)))))continue;
        // (a bridge's banks within PLACE.stair levels, the level ones first: genRoads xing)
        const rise=F.strict?placeRise(m,i,j):0,kind=k<=PLACE.bridge&&rise<=PLACE.stair?2:r>=0&&boat&&k<=PLACE.ferry?3:0,v=(kind===3?100:0)+far(i)+far(j)+k*.5+(kind===2?rise*PLACE_ROAD.xing.stair:0);
        if(kind&&(!best||v<best.v))best=ok(i)?{v,i,j,tiles,kind}:{v,i:j,j:i,tiles:tiles.reverse(),kind}}}
    if(!best){left.add(r);PLACE_STATS.holdBare.push(h.name+' '+(r>=0?m.rivers[r].name:'water'));continue}
    placeCross(m,F,X,best.i,best.j,best.tiles,best.kind,false,Hd,r>=0?r:null);PLACE_STATS.holdXing++;PLACE_STATS.holdOf.set(m.crossings[m.crossings.length-1],h.name+' '+(r>=0?m.rivers[r].name:'water'));left.add(r)}}
// (the tiles walked to from tile s within r of it (the larger of dx, dy): 4 ways over walkable ground, and over ferries (its tiles
// steps); bank: its own bank, none of a crossing's tiles nor a ferry; shut: tiles not entered (the holdings' centres and the ring
// round them: the ground a track can take, stage 8); foot: no ferry, as folk on foot go. {x0, y0, n, R}: R the steps to each tile of the box n x n
// from (x0, y0), plus 1 (0 not walked to); placeWalkAt (walked to) and placeWalkSteps (how far: -1 not) read it. The generator's
// (a holding's rivers) and lots.js's (a holding's lots on ground its people walk to, not far round))
function placeWalk(m,s,r,bank,shut,foot){
  const W=m.w,K=m.kind,sx=s%W,sy=(s-sx)/W,x0=sx-r,y0=sy-r,n=2*r+1,R=new Uint16Array(n*n),q=[],fx=new Map(),cx=new Set();
  for(const c of m.crossings){if(bank)for(const i of c.tiles)cx.add(i);else if(c.kind==='ferry'&&!foot){fx.set(c.i,c.j);fx.set(c.j,c.i)}}
  const go=(x,y,d)=>{if(x<x0||y<y0||x>=x0+n||y>=y0+n||!m.has(x,y))return;const k=(y-y0)*n+x-x0,i=y*W+x;if(R[k]||!passable(K[i])||cx.has(i)||shut&&shut[i])return;R[k]=d;q.push(i)};
  go(sx,sy,1);
  for(let a=0;a<q.length;a++){const i=q[a],x=i%W,y=(i-x)/W,d=R[(y-y0)*n+x-x0]+1;go(x+1,y,d);go(x-1,y,d);go(x,y+1,d);go(x,y-1,d);
    if(fx.has(i)){const j=fx.get(i),jx=j%W,jy=(j-jx)/W;go(jx,jy,d+Math.abs(jx-x)+Math.abs(jy-y)-1)}}
  return{x0,y0,n,R}}
const placeWalkSteps=(w,x,y)=>x>=w.x0&&y>=w.y0&&x<w.x0+w.n&&y<w.y0+w.n?w.R[(y-w.y0)*w.n+x-w.x0]-1:-1;
const placeWalkAt=(w,x,y)=>placeWalkSteps(w,x,y)>=0;

/* 9. camps: density(map)'s (grown with the land), in the fringe (6-16 tiles from a road, 14 from a holding, outside wild regions), reachable from the
   first capital with the flooding fords shut; in a random order, the farthest apart first (28 tiles, down to 8 when short); each
   on its 2 x 2 tiles and a ring round them clear of roads, water, fords and peaks, its tiles opened. A walled one's PLACE_DRY.camp
   more (its ring on dry ground, its square further out: Ashford's market kept off by a camp 17 tiles from its centre) */
function* genCamps(g){
  const m=g.map,W=m.w,H=m.h,K=m.kind,Hd=g.holdings,R=g.rng('sites',g.attempt),C=g.camps=[],want=density(m).camps;
  if(g.work.high9)m.high.set(g.work.high9);else g.work.high9=m.high.slice();
  const dRd=yield* genFar(g,i=>K[i]===T_ROAD||K[i]===T_FORD,64),reach=placeReach(m,Hd[0].ty*W+Hd[0].tx,true);yield .5;
  const ok=(cx,cy)=>{for(let y=cy-2;y<=cy+1;y++)for(let x=cx-1;x<=cx+2;x++){if(x<1||y<1||x>=W-1||y>=H-1)return false;const t=K[y*W+x];if(t===T_ROAD||t===T_WATER||t===T_MOUNT||t===T_FORD)return false}return true};
  const L=[];for(let y=3;y<H-3;y+=2)for(let x=2;x<W-3;x+=2){const i=y*W+x;if(reach[i]&&dRd[i]>=6&&dRd[i]<=16&&!m.region[i]&&ok(x,y)&&Hd.every(h=>{const r=14+(placeWalled(h.kind)?PLACE_DRY.camp:0);return(h.tx-x)*(h.tx-x)+(h.ty-y)*(h.ty-y)>=r*r}))L.push(i)}
  for(let k=L.length-1;k>0;k--){const j=Math.floor(R()*(k+1));[L[k],L[j]]=[L[j],L[k]]}
  for(let sep=28;C.length<want&&sep>=8;sep-=4)for(const i of L){if(C.length>=want)break;const x=i%W,y=(i-x)/W;if(C.every(c=>(c.tx-x)*(c.tx-x)+(c.ty-y)*(c.ty-y)>=sep*sep))C.push({tx:x,ty:y})}
  for(const c of C)for(let y=c.ty-1;y<=c.ty;y++)for(let x=c.tx;x<=c.tx+1;x++){K[y*W+x]=T_OPEN;m.high[y*W+x]=0}
  yield 1}

/* the checks of stages 7-9 (§8.14), set on worldgen.js's GEN_STAGES rows: a reason to try the stage again, or null.
   holdings: as many as asked, by realm (PLACE_SHARE); capitals 0.3 x the diagonal apart (or as near as stage 7 let them:
   g.work.capGap), each liked at PLACE.suit or more, their nearest rivals within PLACE.skew of the mean, each with PLACE.land suitable tiles round it; a fair start (3 holdings within a
   day's travel of each capital); each realm's land within PLACE.even of their mean (placeRealmLand, the holdings' own bridges
   of stage 8 guessed: placeHoldBridged); every port on harbour
   water (portWater), and a port at least (tests/worldsanity.js). Its relaxation, the last rung of §4.5's
   order (hamlets, sacred places and the wild
   share come with Phase 4): one holding fewer a realm, twice at most, where too few fit or a capital has no fair start. roads: every pair joined; every holding reachable from the first capital, also with every ford on a
   flooding river shut (a river's crossings within PLACE.gap need no retry: the pass makes them wherever a crossing can be made,
   and a retry's other roads cannot make a bare stretch crossable). camps: as many as density(map) asks */
function placeCheck(id){return g=>{
  const m=g.map,W=m.w,Hd=g.holdings;
  if(id==='holdings'){if(m.classic)return null;const F=g.work.place,N=g.s.holdings-(g.work.fewer|0)*PLACE_REALMS.length,q=placeQuota(N);
    for(const f of PLACE_REALMS){const n=Hd.filter(h=>h.realm===f).length;if(n!==q[f])return f+' has '+n+' holdings of '+q[f]}
    const caps=PLACE_REALMS.map(f=>Hd.find(h=>h.realm===f&&h.kind==='city')),gap=g.work.capGap||PLACE.cap*Math.sqrt(W*W+m.h*m.h),d2=(i,j)=>{const a=i%W,b=j%W;return(a-b)*(a-b)+((i-a)/W-(j-b)/W)*((i-a)/W-(j-b)/W)},ti=h=>h.ty*W+h.tx;
    for(const a of caps)for(const b of caps)if(a!==b&&d2(ti(a),ti(b))<gap*gap)return 'capitals '+a.name+' and '+b.name+' too near';
    const sk=placeSkew(caps.map(ti),d2);if(sk>PLACE.skew)return 'capitals unbalanced ('+(sk*100).toFixed(0)+'%)';
    const need=placeNeed(m);
    for(const c of caps){const p=PLACE_PEOPLE[c.realm],v=g.work.like&&c.name in g.work.like?g.work.like[c.name]:placeSuit(m,F,p,ti(c),'city'),n=placeLand(m,F,p,c.tx,c.ty);if(v<PLACE.suit)return c.name+' liked '+v.toFixed(2);
      if(n<need)return c.name+' has '+n+' suitable tiles';
      if(Hd.filter(h=>h!==c&&(h.tx-c.tx)*(h.tx-c.tx)+(h.ty-c.ty)*(h.ty-c.ty)<=(PLACE.day*(m.wide||1))**2).length<Math.min(3,q[c.realm]-1))return c.name+' has no fair start'}// (three within a day, or as many as its realm has past its capital: the owner's halved holdings, 2026-11-27)
    const L=placeRealmLand(m,Hd,placeHoldBridged(m,F,Hd)),mean=L.reduce((a,b)=>a+b,0)/L.length,far=Math.max(...L.map(v=>Math.abs(v-mean)/mean));
    if(far>PLACE.even)return 'realm land unbalanced ('+L.join('/')+')';
    if(!Hd.some(h=>h.style==='port'))return 'no port';
    const bad=Hd.find(h=>h.style==='port'&&placePortOf(m,F,ti(h),h.kind)<0);return bad?bad.name+' a port on no sea':null}
  if(id==='roads'){if(g.work.roadFail.length)return 'no road '+g.work.roadFail[0];
    for(const shut of [false,true]){const Rd=placeReach(m,Hd[0].ty*W+Hd[0].tx,shut),h=Hd.find(h=>!Rd[h.ty*W+h.tx]);if(h)return h.name+' unreachable'+(shut?' with the flooding fords shut':'')}
    return null}
  const want=density(m).camps;return g.camps.length<want?g.camps.length+' camps of '+want:null}}
for(const id of ['holdings','roads','sites'])Object.assign(GEN_STAGES.find(s=>s.id===id),{check:placeCheck(id)},
  id==='holdings'?{tries:placeWideTries(),relax:g=>{if((g.work.fewer|0)>=2||g.map.classic||!/holdings of|fair start/.test(placeCheck(id)(g)))return null;g.work.fewer=(g.work.fewer|0)+1;return 'holdings: one fewer a realm'}}:{});
