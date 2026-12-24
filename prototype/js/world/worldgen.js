'use strict';
/* ---------- the world generator (doc/WORLD_DESIGN.md §8, §15.2.1): a world from its clamped settings (worldsettings.js), in eleven
   stages (GEN_STAGES), each a function* over the stage context g that yields its share done (0-1):
     genWorldSteps(settings): the stages as steps for runSteps (loading.js), behind "Forging the world…"; the last one's value is
       the result
     genWorld(settings): the same steps run at once (the tests, the wiki, LOADING.sync): the result,
       {map, holdings, camps, lords, hamlets, sacred, lair, regions, rivers, crossings, graph, tries, relaxed}
       holdings: places.js's schema (CLASSIC_PLACES) plus their tiles; installWorld (worldmap.js) puts it in
     genSketch(settings): a coarse map for generator comparison tests (§4.3)
   The stage context g: s (the clamped settings), map (a WorldMap), rng(stage, attempt) (genRng: the stage's own stream), work
   (working fields, dropped at the end), hints (CLASSIC_HINTS when classic), attempt, tick() (true once about 10 ms of work have
   passed since the last yield: when a stage yields, never what it makes), and what the stages hand on (holdings, camps, lords,
   tries, relaxed). A stage's check (§8.14), when it has one, runs it again with attempt + 1, up to 8 times, then its relax (if
   any: a name for relaxed, and 8 tries more), else keeps the last; each stage's runs are counted in tries.
   Rules (§8.1): seeded streams only, never Math.random, rnd, rint or pick; integer hashing, + - × ÷ and Math.sqrt only (never
   Math.hypot, sin, cos, exp, pow, log or atan2), so the same settings make the same world in every browser (tests/structure.js
   reads this file's text). Stages 1-6 here (terrain: the land and its height the world lab's way (LAB_GEN: labCoast, labTerrain,
   labField; the old generator kept, not loaded, in world/oldgen/worldgen.js), climates, rivers, forests, 5b springs, ponds and
   oases, the valleys; wild regions a stub until Phase 4), 7-9 in worldplace.js (placement), 10 the way graph (router.js buildWayGraph) and WM.sum.
   No shape is stamped: every boundary comes from domain-warped noise, every bump has a ragged, warped falloff (genReach) ---------- */
// (an integer hash of two 32-bit numbers: the stages' streams)
function genHash(a,b){let h=Math.imul((a>>>0)^0x9e3779b9,0x85ebca6b)^(b>>>0);h=Math.imul(h^h>>>16,0x7feb352d);h=Math.imul(h^h>>>15,0x846ca68b);return(h^h>>>16)>>>0}
// each stage's stream: its own, isolated (a stage's retry, attempt + 1, draws another)
const STAGE_SALT={land:1,elev:2,climate:3,rivers:4,forest:5,regions:6,holdings:7,roads:8,sites:9,graph:10,ponds:11,hamlets:12,tiers:13};
const genRng=(n,stage,attempt)=>seeded(genHash(n,STAGE_SALT[stage]*64+(attempt|0)));
// (a noise salt drawn from a stream: map.js noise and fbm take it)
const genSalt=R=>Math.floor(R()*0x3fffffff);
// the 8 ways (high's and flow's directions: 0 E, 1 SE, 2 S, 3 SW, 4 W, 5 NW, 6 N, 7 NE, terrain.js TDX's order), and their lengths
const DIR8=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]],DIRLEN=DIR8.map(([a,b])=>a&&b?Math.SQRT2:1);
/* ---------- the lab's land (the owner, 2026-11-15: "drop the old generator entirely ... Make sure the new generator respect the lab
   one"; engine/worldlab.js elev and its LAB): one height field, in levels at every lab px (two a game px, 32 a tile), made the lab's
   way: the coast rising inland, the lab's rolling noise over it, ranges and uplands stepped into the lab's shelves, round hills. The
   tiles read it at their middles (their elevation and kinds: genElev); the map draws it (landHeight, gfx/worldterrain.js). The old
   generator is kept, not loaded, in world/oldgen/worldgen.js.
   land: the land's share by the land setting; seas, lakes: the inland seas and big lakes dug (how many, by the setting); sc: the
   continents' noise wavelength (a share of the width), warp its warp, frame the margin of sea; minLand: land pieces smaller are sunk;
   minSea: water pockets smaller are filled.
   rise: the land rising from the coast lv levels over over tiles (the lab's slope up from its beach); roll: the lab's rolling noise,
   amp levels at sc lab px, calm within calm tiles of the coast (the shore keeps the sea's level).
   ranges: how many at Normal (more on larger maps; x0.6, x1.5 by the mountains setting), their length and half width (tiles) and
   height (levels at the ridge, falling away as the lab's peaks do, rough by the lab's peak noise at detail lab px, x0.8-1.2); a pass
   every passEvery tiles along each, passR its reach (a share of the width), passDip how deep it cuts.
   uplands: broad high ground (the lab's shelf): how many, radius (tiles), height (levels). hills: one for every every land tiles,
   radius (tiles), height (levels; the lab's hill).
   steps: the lab's shelves over the ranges and uplands: a rise every band levels, sharp (to the power sharp) where the noise at sc lab
   px is past at, a ramp where it is not. floor: no land under it (levels). cls: the lab's slope classes (levels a lab px: a slope,
   steep, a cliff) ---------- */
const LAB_GEN={land:{share:{continent:[.79,.8],coasts:[.755,.785],sea:[.64,.68],lakes:[.765,.785]},seas:{continent:[0,0],coasts:[0,0],sea:[1,2],lakes:[0,0]},
    lakes:{continent:[0,1],coasts:[2,3],sea:[1,2],lakes:[4,6]},sc:.27,warp:.07,frame:.04,minLand:40,minSea:12},
  rise:{lv:4,over:26},roll:{amp:3.4,sc:240,calm:3},
  ranges:{n:[3.4,5],len:[90,200],w:[12,20],h:[8,11],detail:80,passEvery:[44,56],passR:.5,passDip:.75},
  uplands:{n:[2,4],r:[16,28],h:[3,5]},hills:{every:900,r:[4,9],h:[1.2,2.4]},
  steps:{band:3,sharp:16,sc:110,at:.38},floor:.15,cls:{slope:.035,steep:.11,cliff:.22}};
// (a hill's scree: a steep one this high (elev) or beside a peak has scree: genValleys)
const GEN_HIGH={scree:{elev:185}};
/* 3. climate (§8.4), temperature and moisture 0-1 (stored x255): frost below a temperature, desert above a heat-less-wet score
   (dry: the weight of moisture in it), swamp above a wet-and-low score (low: the weight of low ground; warm: the temperature it
   needs over the frost line); each share of the land held within its range (lo-hi), so every climate keeps 6% of the land
   (the check), whatever the settings (cold, warm: the temperature x0.08); home: a classic hint's climate scores in more at its
   heart and out less away from its reach (desert in the south-east, the fens). Big climates, never a patch (the owner's fourth
   play-test: "ensure that the biomes are big enough"): blur, the temperature smoothed before the cut (a box of r tiles each way,
   n times), so a hill's height makes no frost of its own, and the low ground less (low: [r, n]; more turns the classic hints'
   green hollows to fen); strip, a tile with under this share of the land in its 5 x 5 its own climate's takes the most common
   one there (twice: no thin strip or 1-tile neck); minArea, a climate's piece (4 ways) smaller than this (at Normal's area, x the
   square root of the map's area over it) taken by the larger climate bordering it most (the swamp, the most broken, loses about
   a point of the land to it, so may end under its lo) */
const GEN_CLIMATE={frost:{at:.17,lo:.08,hi:.26},desert:{at:.56,dry:.9,lo:.08,hi:.24},swamp:{at:.5,low:.35,warm:.06,lo:.08,hi:.18},home:{in:.4,out:.2},
  blur:{r:4,n:2,low:[2,1]},strip:.3,minArea:400};
/* 4. drainage and rivers (§8.5): share: streams (and up) on this share of the land; systems: within this many rivers of 30 tiles
   or more reaching the sea or a lake at Normal (more on larger maps; both x0.6 / x1.5 by the rivers setting); great: how many
   great rivers (lower reaches 3 wide) at Normal, Large, Huge; river: a river (2 wide) carries this many times a stream's flow;
   min: shorter streams are brooks (painted only, no tile); meander: the warp of the drainage surface (elev's units) that bends
   lowland rivers; lake: a pit filled this deep over this many tiles is a lake, the deepest first, up to share of the land (half
   as deep and twice the share with the lakes setting); rapid: a fall of this much and a terrace level over run tiles of a
   navigable river; delta: a great river whose last run tiles have banks within flat of the sea splits into ch more channels
   fanning over fan tiles (where there is room); flood: floodplain within r tiles of a river (2 wide or more, or a swamp's
   stream), up to above over its water; grass: the share of grassland streams made seasonal. Flow (WM.flow bits 0-4) is log2 of
   the flow in units where a stream starts at 256 (log2 8): brooks, painted only, are log2 6-7 (and the streams shorter than min).
   brook: the flow the art draws a brook from (engine/worldnature.js BROOK[0]), on land but peaks with no river on it; the check
   holds each one running on into another or into water (the owner's fourth play-test: "streams end should flow into lakes or
   ponds"). Flow only grows downstream, so a brook's way runs on to the water it drains to.
   desert (the owner's fifth play-test: "I don't want many rivers in the desert"): no rain on its land, and what runs onto it
   sinks into the sand but a stream, so no stream rises there and none but a river from outside runs on it (an exotic river, from
   wetter or higher land); the drainage surface rises rise a tile into it (up to cap tiles in), so rivers mostly go round it; a
   river that still runs in ends, by the chance lake, in a terminal lake (an endorheic basin: water flows in, none out) some run
   tiles in, of radius r; no brook on its land, nor one running onto it (cut back from there) */
const GEN_RIVER={share:.026,systems:[8,14],great:[[1,2],[2,3],[3,5]],river:6,min:8,meander:5,lake:{depth:12,area:40,share:.012},rapid:{fall:16,run:6},
  delta:{flat:12,run:[8,16],ch:[1,3],fan:[8,16]},flood:{r:2,above:6},grass:.3,brook:6,desert:{rise:2.5,cap:40,lake:.75,run:[6,14],r:[2.2,3.6]}};
// 5. forests (§8.6): base density by climate (CLIMS' order: grass, frost, desert, swamp), times moisture and patches; forest over
// wood, deep (pieces of deepN tiles and more) over deep, a sparse edge over sparse; banks more wooded (bank: x1.15 plus)
const GEN_FOREST={base:[.45,.35,0,.5],wood:.55,deep:.75,deepN:300,sparse:.4,bank:.06,k:3.6};
/* 5a. glades (the owner, 2026-10-30: "more open field in forest", for a band to camp in, world/supply.js campGround): open ground
   in the woods, one for about every every tiles of a wood of min tiles and more, round a forest tile at least edge tiles in from
   its edge and apart tiles from another glade's; of a radius r tiles (drawn between), its edge ragged (noise rough of it at scale
   tiles); its ground open, the wood's deep and sparse marks (feat 8, 16) off, and the deep mark off ring tiles round it; a wood
   tile round it left with under thin of its 8 neighbours wood opened too (no thin tongues of trees). Laid after the holdings,
   roads and camps (stage 9b), hold tiles from a holding and site tiles from a camp, so none of them is placed otherwise for them. Never in
   the swamp (no band camps there) nor round a tile within brook tiles of running water (a river, a brook) */
const GEN_GLADE={min:80,every:420,apart:14,edge:4,r:[3.6,5],rough:.3,scale:3,ring:1.2,brook:2,thin:3,hold:16,site:8};
/* the land's levels (doc/OPEN_WORLD_DESIGN.md §5): a level some 0.85 m, the world map drawing WORLD_TERRAIN.lh fine px of face where
   the land steps down; elev holds it per tiles' middle (per elev a level over the sea's 64). After the water is laid (genValleys) the
   banks stand over their water, every brook runs downhill (its bed cut down where its way crossed higher ground), and the slopes and
   kinds are made again from the land as it lies: a cliff is rock (T_MOUNT; a brook's way never), steep ground hills, a slope hills
   from hill[0] levels up, flat ground hills from hill[1]; else open (a wood stays a wood). reliefOf (the map's lv, kept by the stage
   'relief' before the ways are charted): the levels again, a road or a ford smoothed smooth times into the land round it, then
   eased up its rises as a ramp, no two ways' tiles side by side more than ramp levels apart (the most times a step is eased: rampN;
   doc/CASTLE_LINES_LEVELS_DESIGN.md §3.1: a tiered hill's face climbed), so a way never meets a step. levelsOf: the levels as they
   are (the sea 0) */
const GEN_RELIEF={per:11,smooth:2,hill:[3,8],bank:2,ramp:.6,rampN:12};
/* the tiered hills (doc/CASTLE_LINES_LEVELS_DESIGN.md §3.3; the owner, 2026-12-12: "the holding or castles should find the best
   spots. Or world generation should have that kind of layer"): knolls whose sides rise in benches, laid with the land (stage 2,
   labTiers: their own stream, after the lab's land) so the rivers, roads and holdings find them as they are. One for every every
   land tiles, shore tiles or more from the sea and on no range or upland (the lab's M under clear levels), apart tiles from each
   other; radius r tiles, steps benches each rise levels high, the top's share of the radius flat (top); lean: its benches wider
   that share toward one side and narrower across (a castle's back on the steep side). Each face rises over face tiles a level,
   so it is steep ground, never a cliff; flat: the least share of a bench left flat (a narrow bench takes one rise less) */
const GEN_TIERS={on:true,every:900,r:[5,8],steps:[2,3],rise:[1,2],top:.35,lean:.25,face:.3,flat:.4,shore:6,clear:.5,apart:6};
// (a cubic B-spline's four weights at t (0-1), and A (a cw x ch grid) by them at grid point (u, v): smooth, never along the grid)
const labBS=t=>{const t2=t*t,t3=t2*t;return [(1-t)*(1-t)*(1-t)/6,(3*t3-6*t2+4)/6,(-3*t3+3*t2+3*t+1)/6,t3/6]};
// (labAt for several grids of one size at a place: the weights and the 4 x 4 cells' columns and rows once (labWeights, into LABW/LABB,
//  no arrays made), each grid's sum in labAt's own order (labSum, the grids of labWeights' size): the same numbers)
const LABW=new Float64Array(8),LABB=new Int32Array(8);
function labBSInto(t,O,o){const t2=t*t,t3=t2*t;O[o]=(1-t)*(1-t)*(1-t)/6;O[o+1]=(3*t3-6*t2+4)/6;O[o+2]=(-3*t3+3*t2+3*t+1)/6;O[o+3]=t3/6}
function labWeights(cw,ch,u,v){u=Math.max(0,Math.min(cw-1.001,u));v=Math.max(0,Math.min(ch-1.001,v));const bx=Math.floor(u),by=Math.floor(v);labBSInto(u-bx,LABW,0);labBSInto(v-by,LABW,4);
  for(let a=0;a<4;a++){LABB[a]=Math.max(0,Math.min(cw-1,bx+a-1));LABB[4+a]=Math.max(0,Math.min(ch-1,by+a-1))*cw}}
function labSum(A){const W=LABW,I=LABB;let s=0;
  for(let b=4;b<8;b++){const row=I[b];s+=W[b]*(W[0]*A[row+I[0]]+W[1]*A[row+I[1]]+W[2]*A[row+I[2]]+W[3]*A[row+I[3]])}return s}
function labAt(A,cw,ch,u,v){u=Math.max(0,Math.min(cw-1.001,u));v=Math.max(0,Math.min(ch-1.001,v));const bx=Math.floor(u),by=Math.floor(v),wx=labBS(u-bx),wy=labBS(v-by);let s=0;
  for(let b=0;b<4;b++){const row=Math.max(0,Math.min(ch-1,by+b-1))*cw;let r=0;for(let a=0;a<4;a++)r+=wx[a]*A[row+Math.max(0,Math.min(cw-1,bx+a-1))];s+=wy[b]*r}return s}
// (f to the power p, p 1 or more: its whole power multiplied out, the rest between it and the next; no Math.pow in the generator)
function labPow(f,p){const n=Math.floor(p),t=p-n;let a=1;for(let k=0;k<n;k++)a*=f;return a*(1-t)+a*f*t}
/* the lab's land on a grid (cw x ch cells of k tiles: the world's tiles, k 1, or the quick sketch's cells), from its water (K: water
   T_WATER) and each cell's distance to it (D, tiles): CB the coast's rise (levels; under the sea's level on the water), CL the
   roll's calm (0 on the water to 1 calm tiles in), M the ranges and uplands (levels, before the shelves), HL the hills (levels);
   spines, the ranges' lines (tiles: pts, arc, w; genPassCheck) */
function labTerrain(s,R,cw,ch,k,K,D){const T=LAB_GEN,N=cw*ch,W=cw*k,H=ch*k,A=W*H/143360,ap=Math.sqrt(A)*Math.sqrt(Math.sqrt(Math.sqrt(A))),mul={flat:.6,normal:1,rugged:1.5}[s.mountains];
  const CB=new Float32Array(N),CL=new Float32Array(N),M=new Float32Array(N),RM=new Float32Array(N),HL=new Float32Array(N),X=i=>(i%cw+.5)*k,Y=i=>((i-i%cw)/cw+.5)*k;
  const at=(x,y)=>Math.min(ch-1,Math.max(0,Math.floor(y/k)))*cw+Math.min(cw-1,Math.max(0,Math.floor(x/k))),span=a=>Math.max(1,Math.round((a[0]+R()*(a[1]-a[0]))*ap*mul));
  let land=0;for(let i=0;i<N;i++){if(K[i]===T_WATER){CB[i]=-1.5;continue}land++;const d=D[i];CB[i]=T.rise.lv*sstep(d/T.rise.over);CL[i]=sstep(d/T.roll.calm)}
  // (over cells within r of (px, py): f(i, d), d its distance over r)
  const each=(px,py,r,f)=>{for(let cy=Math.max(0,Math.floor((py-r)/k));cy<=Math.min(ch-1,(py+r)/k);cy++)for(let cx=Math.max(0,Math.floor((px-r)/k));cx<=Math.min(cw-1,(px+r)/k);cx++){
    const i=cy*cw+cx,dx=X(i)-px,dy=Y(i)-py,d=Math.sqrt(dx*dx+dy*dy)/r;if(d<1)f(i,d)}};
  // the ranges: a walk each way from an inland start, turning slowly and away from the coast, smoothed; the lab's peak along it (its
  // height falling as (1 - d)^1.25 across its width, the width wandering), tapered at its ends; a pass every passEvery tiles
  const RG=T.ranges,sp=[],sn=genSalt(R),near=(x,y,r)=>sp.some(q=>q.pts.some(p=>(p[0]-x)*(p[0]-x)+(p[1]-y)*(p[1]-y)<r*r)),Da=(x,y)=>x<1||y<1||x>=W-1||y>=H-1?0:D[at(x,y)];
  for(let t=0,nr=span(RG.n);sp.length<nr&&t<300;t++){const x0=8+R()*(W-16),y0=8+R()*(H-16),i0=at(x0,y0);if(K[i0]===T_WATER||D[i0]<14||near(x0,y0,40))continue;
    let ux=R()-.5,uy=R()-.5;{const l=Math.sqrt(ux*ux+uy*uy)||1;ux/=l;uy/=l}const len=RG.len[0]+R()*(RG.len[1]-RG.len[0]);
    const walk=(dx,dy)=>{const o=[];let x=x0,y=y0,c=0;for(let j=0;j<len/3;j++){c=c*.9+(R()-.5)*.09;if(Da(x+dx*8,y+dy*8)<12)c+=Da(x+(dx-dy*.6)*8,y+(dy+dx*.6)*8)>Da(x+(dx+dy*.6)*8,y+(dy-dx*.6)*8)?.03:-.03;
      c=Math.max(-.07,Math.min(.07,c));const nx=dx-dy*c,ny=dy+dx*c,l=Math.sqrt(nx*nx+ny*ny);dx=nx/l;dy=ny/l;x+=dx*1.5;y+=dy*1.5;
      if(x<6||y<6||x>=W-6||y>=H-6)break;const i=at(x,y);if(K[i]===T_WATER||D[i]<3||near(x,y,26))break;o.push([x,y])}return o};
    const pts=walk(-ux,-uy).reverse().concat([[x0,y0]],walk(ux,uy));if(pts.length<24)continue;
    for(let r=0;r<2;r++){const q=pts.map(p=>p.slice());for(let j=2;j<pts.length-2;j++)for(const c of [0,1])pts[j][c]=(q[j-2][c]+q[j-1][c]+q[j][c]+q[j+1][c]+q[j+2][c])/5}
    const arc=[0];for(let j=1;j<pts.length;j++){const dx=pts[j][0]-pts[j-1][0],dy=pts[j][1]-pts[j-1][1];arc.push(arc[j-1]+Math.sqrt(dx*dx+dy*dy))}
    const L=arc[arc.length-1],w=RG.w[0]+R()*(RG.w[1]-RG.w[0]),h=(RG.h[0]+R()*(RG.h[1]-RG.h[0]))*(mul<1?.8:mul>1?1.15:1),kk=sp.length*7.3;sp.push({pts,arc,w,passes:[]});
    pts.forEach(([px,py],j)=>{const a=arc[j],st=Math.min(1,a/22,(L-a)/22);if(st<=0)return;const ww=w*(.75+.5*noise(a/22,kk,sn));
      each(px,py,ww,(i,d)=>{const c=1-d,v=h*c*Math.sqrt(Math.sqrt(c))*st;if(v>M[i])M[i]=v;if(v>RM[i])RM[i]=v})});
    for(let a=RG.passEvery[0]*.5+R()*16;a<L-10;a+=RG.passEvery[0]+R()*(RG.passEvery[1]-RG.passEvery[0])){let j=0;while(j<arc.length-1&&arc[j]<a)j++;const p=pts[j];sp[sp.length-1].passes.push(p);
      each(p[0],p[1],RG.passR*w,(i,d)=>{const f=1-RG.passDip*sstep(1-d);M[i]*=f;RM[i]*=f})}}
  // the uplands: broad ragged high ground inland, apart from each other (the lab's shelf, stepped as the ranges are)
  const UP=T.uplands,ul=[];for(let t=0,nu=span(UP.n);ul.length<nu&&t<300;t++){const x=12+R()*(W-24),y=12+R()*(H-24),i=at(x,y);
    if(K[i]===T_WATER||D[i]<18||ul.some(u=>(u.x-x)*(u.x-x)+(u.y-y)*(u.y-y)<(u.r+50)*(u.r+50)))continue;let ux=R()-.5,uy=R()-.5;const l=Math.sqrt(ux*ux+uy*uy)||1;
    const u={x,y,r:UP.r[0]+R()*(UP.r[1]-UP.r[0]),h:UP.h[0]+R()*(UP.h[1]-UP.h[0]),s:genSalt(R),ux:ux/l,uy:uy/l,st:1+R()*.7};ul.push(u);
    each(x,y,u.r*1.8,i=>{const v=sstep((1-genReach(X(i),Y(i),u.x,u.y,u.r,u.s,u.ux,u.uy,u.st))*2.2)*u.h;M[i]+=v})}
  // the hills: round, the lab's (h x smooth(1 - d)), on the land away from the coast
  const HI=T.hills;for(let t=0,nh=Math.round(land*k*k/HI.every*mul),n=0;n<nh&&t<nh*20;t++){const x=4+R()*(W-8),y=4+R()*(H-8),i=at(x,y);if(K[i]===T_WATER||D[i]<4)continue;
    const r=HI.r[0]+R()*(HI.r[1]-HI.r[0]),h=HI.h[0]+R()*(HI.h[1]-HI.h[0]);n++;each(x,y,r,(j,d)=>{if(K[j]!==T_WATER)HL[j]+=h*sstep(1-d)})}
  for(let i=0;i<N;i++)if(K[i]===T_WATER){M[i]=0;RM[i]=0;HL[i]=0}
  return {CB,CL,M,RM,HL,spines:sp}}
/* the lab's land at lab px (x, y) from those grids (each B-spline smooth between their cells' middles): the coast's rise, the roll
   (the lab's noise, amp levels at sc lab px, calm by CL), the hills, and the ranges and uplands roughed by the lab's peak noise and
   stepped in its shelves (engine/worldlab.js elev); levels, the sea under 0 */
function labField(L,cw,ch,k,seed){const T=LAB_GEN,S=T.steps,s=(seed|0)+911,q=32*k;
  return (x,y)=>{labWeights(cw,ch,x/q-.5,y/q-.5);const cb=labSum(L.CB,cw,ch),cl=labSum(L.CL,cw,ch),hl=labSum(L.HL,cw,ch),mm=labSum(L.M,cw,ch);// (the weights once for its four grids: labAt's numbers)
    let e=cb+(gfbm(x/T.roll.sc,y/T.roll.sc,s,4)-.5)*T.roll.amp*cl+hl;if(L.TH){const th=labSum(L.TH,cw,ch);if(th>.001)e+=labTier(th,labSum(L.TS,cw,ch))*labSum(L.TR,cw,ch)}
    if(mm>.05){const M=mm*(.8+.4*gfbm(x/T.ranges.detail,y/T.ranges.detail,s+23,3)),kq=M/S.band,fl=Math.floor(kq),sh=1+(S.sharp-1)*sstep((gfbm(x/S.sc,y/S.sc,s+24,2)-S.at)/.2);
      e+=(fl+labPow(kq-fl,sh))*S.band}
    return e}}
/* the tiered hills on the lab's grids (GEN_TIERS), the world's own (k 1) only: TH each cell's bench count (0 at the foot to the
   hill's steps on its top, rising evenly between), TR its benches' rise (levels) and TS the share of a bench its face takes,
   both the hill's own a cell past its reach; tiers: [{x, y, r, n, rise, ux, uy}] (tiles). labTier: the land a bench count c
   gives, in benches: each face rising over its share, the rest of the bench flat */
function labTiers(L,R,W,H,K,D){const T=GEN_TIERS,N=W*H,TH=L.TH=new Float32Array(N),TR=L.TR=new Float32Array(N),TS=L.TS=new Float32Array(N),out=L.tiers=[];
  let land=0;for(let i=0;i<N;i++)if(K[i]!==T_WATER)land++;
  for(let t=0,nt=Math.round(land/T.every);out.length<nt&&t<nt*20;t++){const x=8+R()*(W-16),y=8+R()*(H-16),r=T.r[0]+R()*(T.r[1]-T.r[0]),a=R()*4,
      n=T.steps[0]+Math.floor(R()*(T.steps[1]-T.steps[0]+1)),r0=T.rise[0]+Math.floor(R()*(T.rise[1]-T.rise[0]+1)),i=Math.floor(y)*W+Math.floor(x),far=r*(1+T.lean)+1;
    if(K[i]===T_WATER||D[i]<T.shore+far||L.M[i]>T.clear||out.some(o=>(o.x-x)*(o.x-x)+(o.y-y)*(o.y-y)<(far+o.r*(1+T.lean)+1+T.apart)**2))continue;
    // (its narrowest bench, tiles, and the face its rise takes there: a bench left too narrow takes one rise less)
    const bw=(1-T.top)*r*(1-T.lean)/n,rise=r0>1&&r0*T.face>bw*(1-T.flat)?r0-1:r0,sh=Math.min(1-T.flat,rise*T.face/bw),[ux,uy]=labTurn(a);
    out.push({x,y,r,n,rise,ux,uy});
    for(let cy=Math.max(0,Math.floor(y-far-1));cy<=Math.min(H-1,y+far+1);cy++)for(let cx=Math.max(0,Math.floor(x-far-1));cx<=Math.min(W-1,x+far+1);cx++){const j=cy*W+cx;if(K[j]===T_WATER)continue;
      const dx=cx+.5-x,dy=cy+.5-y,l=Math.sqrt(dx*dx+dy*dy),d=l?l/(r*(1+T.lean*(dx*ux+dy*uy)/l)):0;TR[j]=rise;TS[j]=sh;
      if(d<1)TH[j]=Math.max(TH[j],Math.min(n,n*(1-d)/(1-T.top)))}}
  return out}
/* a way round, a (0-4: quarter turns) as a unit vector, made with no trig (the generator's rule: its sums the same on every device):
   the half-angle's tangent across each quarter */
function labTurn(a){const k=Math.floor(a)&3,t=a-Math.floor(a),c=(1-t*t)/(1+t*t),s=2*t/(1+t*t);return k===0?[c,s]:k===1?[-s,c]:k===2?[-c,-s]:[s,-c]}
function labTier(c,sh){const f=Math.floor(c);return f+sstep((c-f)/(sh||1))}
/* the land as the map draws it (landHeight; fresh: made again, the land changed): the lab's land, and over it, smooth, what the stages
   after made of each tile (its level now less the lab's at its middle: a river's bed, a lake, banks raised, a brook's bed cut); calm
   within calm tiles of water or a brook (only the tiles' levels there, smooth: the banks keep the water's level); never under the
   floor beside a river or lake (its water and bank over it, spread fr tiles round falling fdrop levels a tile) nor LAB_GEN.floor; on
   water never over its level. It is made once and kept for its map (LANDH), as the land lay when it was made (genValleys' fresh
   one: the stages after, the roads, the holdings, the brooks cut, leave it): landBase the fields it is made of, plain layers, and
   landFrom the land from them, so a world kept on the device (core/worldkeep.js) has the very land it was made with. landClasses: each land tile's slope class, the steepest of it (samples over it, a lab px's rise between
   neighbours) against LAB_GEN.cls: 0 flat, 1 a slope, 2 steep, 3 a cliff */
const LAB_DRAW={calm:4,fr:3,fdrop:.35};
const LANDH=new WeakMap();
function landHeight(m,fresh){const f=!fresh&&LANDH.get(m);return f||landFrom(m,landBase(m))}
function landBase(m){const W=m.w,H=m.h,N=W*H,K=m.kind,L0=levelsOf(m),T=LAB_DRAW,LB=m.lab,BK=GEN_RIVER.brook;
  const sea=i=>K[i]===T_WATER&&!(m.feat[i]&2)&&!(m.river[i]&3),C=new Float32Array(N),F0=new Float32Array(N),F1=new Float32Array(N),DL=new Float32Array(N),RAW=LB?LB.raw:L0;
  {const D=new Uint8Array(N).fill(255),q=[];for(let i=0;i<N;i++)if(K[i]===T_WATER||(m.flow[i]&31)>=BK){D[i]=0;q.push(i)}
    for(let h=0;h<q.length;h++){const i=q[h],x=i%W,y=(i-x)/W,d=D[i]+1;if(d>T.calm)continue;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const u=x+a,v=y+b;if(u<0||v<0||u>=W||v>=H)continue;const j=v*W+u;if(D[j]>d){D[j]=d;q.push(j)}}}
    for(let i=0;i<N;i++)C[i]=sstep(D[i]/T.calm)}
  for(let i=0;i<N;i++){if(K[i]===T_WATER)continue;const x=i%W,y=(i-x)/W;let f=(m.flow[i]&31)>=BK?L0[i]:0;
    for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const u=x+a,v=y+b;if(u<0||v<0||u>=W||v>=H)continue;const j=v*W+u;if(K[j]===T_WATER&&!sea(j))f=Math.max(f,L0[j]+GEN_RELIEF.bank/GEN_RELIEF.per)}F0[i]=f}
  for(let i=0;i<N;i++){const x=i%W,y=(i-x)/W;let f=F0[i];for(let b=-T.fr;b<=T.fr;b++)for(let a=-T.fr;a<=T.fr;a++){const u=x+a,v=y+b;if(u<0||v<0||u>=W||v>=H)continue;const F=F0[v*W+u];if(F>0)f=Math.max(f,F-T.fdrop*Math.sqrt(a*a+b*b))}F1[i]=f}
  for(let i=0;i<N;i++)DL[i]=sea(i)?0:L0[i]-(K[i]===T_WATER?RAW[i]:Math.max(LAB_GEN.floor,RAW[i]));
  return{C,F1,DL,L0}}
function landFrom(m,B){const W=m.w,H=m.h,K=m.kind,LB=m.lab,{C,F1,DL,L0}=B,RAW=LB?LB.raw:L0,raw=LB?labField(LB,W,H,1,m.seedNum):null;
  const f=(x,y)=>{const u=x/32-.5,v=y/32-.5;labWeights(W,H,u,v);const rb=labSum(RAW,W,H),c=labSum(C,W,H),dl=labSum(DL,W,H),f1=labSum(F1,W,H);let e=rb+(raw?(raw(x,y)-rb)*c:0)+dl;
    const ti=Math.max(0,Math.min(H-1,Math.floor(y/32)))*W+Math.max(0,Math.min(W-1,Math.floor(x/32)));
    return K[ti]===T_WATER?Math.min(e,L0[ti]):Math.max(LAB_GEN.floor,f1,e)};
  f.base=B;LANDH.set(m,f);return f}
function landClasses(m,fresh){const W=m.w,H=m.h,N=W*H,K=m.kind,hf=landHeight(m,fresh),C=LAB_GEN.cls,S=new Uint8Array(N),L0=levelsOf(m);
  // (high ground, where the shelves rise, 6 x 6 samples 6 lab px apart; low ground 3 x 3, 12 apart)
  for(let ty=0;ty<H;ty++)for(let tx=0;tx<W;tx++){const i=ty*W+tx;if(K[i]===T_WATER)continue;const hi=L0[i]>2,n=hi?6:3,st=hi?6:12,x0=tx*32+1,y0=ty*32+1,v=[];for(let b=0;b<n;b++)for(let a=0;a<n;a++)v.push(hf(x0+a*st,y0+b*st));
    let g=0;for(let b=0;b<n;b++)for(let a=0;a<n;a++){const q=v[b*n+a];if(a<n-1)g=Math.max(g,Math.abs(v[b*n+a+1]-q));if(b<n-1)g=Math.max(g,Math.abs(v[(b+1)*n+a]-q))}g/=st;
    S[i]=g>=C.cliff?3:g>=C.steep?2:g>=C.slope?1:0}
  return S}
function levelsOf(m){const N=m.w*m.h,E=m.elev,K=m.kind,R=GEN_RELIEF,lv=new Float32Array(N);for(let i=0;i<N;i++)lv[i]=K[i]===T_WATER&&E[i]<=64?0:Math.max(0,(E[i]-64)/R.per);return lv}
/* the land made again from its water (the stage 'valleys', after the springs): the banks of every river and lake raised to bank over
   its water where they lay under it; each brook's bed cut down its way (from its head, never rising); then the slopes and the
   land's kinds from the land as it lies (GEN_RELIEF), and a hill's make (the map's high: rise, steep, cliffed beside a cliff; the way
   it rises; scree; mixed) */
function* genValleys(g){const m=g.map,W=m.w,H=m.h,N=W*H,K=m.kind,E=m.elev,Rv=m.river,F=m.flow,R=GEN_RELIEF,B=GEN_RIVER.brook;
  const sea=i=>K[i]===T_WATER&&!(m.feat[i]&2)&&!(Rv[i]&3);
  for(let i=0;i<N;i++){if(K[i]!==T_WATER||sea(i))continue;const x=i%W,y=(i-x)/W,top=Math.min(255,E[i]+R.bank);
    for(const [a,b] of DIR8){const u=x+a,v=y+b;if(u<0||v<0||u>=W||v>=H)continue;const j=v*W+u;if(K[j]!==T_WATER&&E[j]<top)E[j]=top}}
  yield;
  const isB=i=>genBrook(m,i),down=i=>{const [a,b]=DIR8[F[i]>>5],u=i%W+a,v=((i/W)|0)+b;return u>=0&&v>=0&&u<W&&v<H?v*W+u:-1},deg=new Uint8Array(N),q=[];
  for(let i=0;i<N;i++)if(isB(i)){const j=down(i);if(j>=0&&isB(j))deg[j]++}
  // (each brook's floor: the water it runs into, and its bank over it; none ever under it)
  const fl=new Int16Array(N).fill(-1),floorOf=i=>{const path=[];let c=i,f=0;while(c>=0&&fl[c]<0&&isB(c)&&path.length<4096){path.push(c);c=down(c)}
    f=c<0?65:fl[c]>=0?fl[c]:Math.min(255,E[c]+(K[c]===T_WATER?R.bank:0));for(const t of path)fl[t]=f;return f};
  for(let i=0;i<N;i++)if(isB(i)){const f=floorOf(i);if(E[i]<f)E[i]=f}
  for(let i=0;i<N;i++)if(isB(i)&&!deg[i])q.push(i);
  while(q.length){const i=q.pop(),j=down(i);if(j<0||K[j]===T_WATER)continue;const f=isB(j)?fl[j]:65;E[j]=Math.max(Math.min(E[j],E[i]),f);if(isB(j)&&--deg[j]===0)q.push(j)}
  yield;
  // (the lab's land over the land as it now lies: each tile's level at its middle, its slope class from the steepest of it)
  const hf=landHeight(m,true),S=landClasses(m),lv=new Float32Array(N);for(let i=0;i<N;i++){const x=i%W,y=(i-x)/W;lv[i]=K[i]===T_WATER?0:hf(x*32+16,y*32+16)}
  const Hi=m.high,brk=i=>(F[i]&31)>=B&&!(Rv[i]&3),MS=g.work.massif;
  for(let i=0;i<N;i++){const k=K[i];if(k===T_WATER||k===T_FORD||k===T_ROAD)continue;const c=S[i],l=lv[i];
    if(MS&&MS[i]===1||c===3&&!brk(i)&&!(MS&&MS[i])){K[i]=T_MOUNT;continue}if(k===T_FOREST)continue;
    K[i]=c>=2||c===1&&l>=R.hill[0]||l>=R.hill[1]?T_HILL:T_OPEN}
  if(MS)genMassifTidy(m,MS);
  for(let i=0;i<N;i++)if(K[i]===T_MOUNT&&S[i]<3)S[i]=3;
  m.slope=S;
  const at=(x,y)=>E[Math.max(0,Math.min(H-1,y))*W+Math.max(0,Math.min(W-1,x))];Hi.fill(0);
  for(let i=0;i<N;i++){if(K[i]!==T_HILL)continue;const x=i%W,y=(i-x)/W;let up=0,top=-1,peak=false;
    DIR8.forEach(([a,b],k)=>{const v=at(x+a,y+b);if(v>top){top=v;up=k}if(m.kindAt(x+a,y+b)===T_MOUNT)peak=true});
    const kind=peak?3:S[i]>=2?2:1;Hi[i]=kind|up<<2|(kind>=2&&(peak||E[i]>=GEN_HIGH.scree.elev)?32:0)}
  for(let i=0;i<N;i++)if((Hi[i]&3)===2){const x=i%W;for(const j of [x>0?i-1:-1,x<W-1?i+1:-1,i-W,i+W])if(j>=0&&j<N&&(Hi[j]&3)===1){Hi[i]|=64;break}}
  yield}
function reliefOf(m){const W=m.w,H=m.h,N=W*H,K=m.kind,R=GEN_RELIEF,lv=levelsOf(m),hf=landHeight(m);for(let i=0;i<N;i++)if(K[i]!==T_WATER&&!(m.river[i]&3)){const x=i%W,y=(i-x)/W;lv[i]=hf(x*32+16,y*32+16)}
  for(let it=0;it<R.smooth;it++)for(let i=0;i<N;i++){const k=K[i];if(k!==T_ROAD&&k!==T_FORD||m.river[i]&3)continue;const x=i%W,y=(i/W)|0;let s=0,n=0;
    for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const u=x+a,v=y+b;if(u<0||v<0||u>=W||v>=H)continue;const j=v*W+u;if(K[j]===T_WATER||K[j]===T_MOUNT||m.river[j]&3)continue;s+=lv[j];n++}if(n)lv[i]=s/n}
  // (a ramp: each pair of ways' tiles side by side more than ramp levels apart brought together, half each, the most rampN times)
  const way=i=>(K[i]===T_ROAD||K[i]===T_FORD)&&!(m.river[i]&3);
  for(let it=0,moved=1;it<R.rampN&&moved;it++){moved=0;for(let i=0;i<N;i++){if(!way(i))continue;const x=i%W,y=(i-x)/W;
    for(const [a,b] of [[1,0],[0,1],[1,1],[-1,1]]){const u=x+a,v=y+b;if(u<0||u>=W||v>=H)continue;const j=v*W+u;if(!way(j))continue;const d=lv[i]-lv[j];if(Math.abs(d)<=R.ramp)continue;const e=(Math.abs(d)-R.ramp)/2*Math.sign(d);lv[i]-=e;lv[j]+=e;moved=1}}}
  // (never under the water beside it: a road along a bank stays over the river)
  for(let i=0;i<N;i++){const k=K[i];if(k!==T_ROAD&&k!==T_FORD||m.river[i]&3)continue;const x=i%W,y=(i/W)|0;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const u=x+a,v=y+b;if(u<0||v<0||u>=W||v>=H)continue;const j=v*W+u;if(K[j]===T_WATER&&lv[j]>lv[i])lv[i]=lv[j]+R.bank/R.per}}
  return lv}
// the stages, in order (§15.2.1): id, the loading label (§5.2), w (its weight on the bar), run, and its check (§8.14), if any
const GEN_STAGES=[
  {id:'land',label:'Raising the land',w:80,run:g=>genLand(g),check:g=>{const n=g.work.land/(g.map.w*g.map.h);return n<.6||n>.8?'land '+(n*100).toFixed(0)+'%':null}},
  {id:'elev',label:'Hills and mountains',w:200,run:g=>genElev(g),check:g=>genPassCheck(g)},
  {id:'climate',label:'Climates',w:150,run:g=>genClimate(g),check:g=>{const m=g.map,n=[0,0,0,0];let L=0;for(let i=0;i<m.kind.length;i++)if(m.kind[i]!==T_WATER){n[m.clim[i]]++;L++}
    const low=n.findIndex(c=>c<L*.06);return low>=0?CLIMS[low]+' '+(n[low]*100/L).toFixed(1)+'%':null}},
  {id:'rivers',label:'Carving rivers',w:250,run:g=>genRivers(g),check:g=>genRiverCheck(g.map)},
  {id:'forest',label:'Forests',w:80,run:g=>genForest(g)},
  {id:'ponds',label:'Springs and oases',w:40,run:g=>genPonds(g),check:g=>genRiverCheck(g.map,true)},
  {id:'valleys',label:'Valleys and hills',w:30,run:g=>genValleys(g)},
  {id:'regions',label:'Wild lands',w:1,run:g=>genRegions(g)},
  {id:'holdings',label:'Founding holdings',w:250,run:g=>genHoldings(g)},
  {id:'hamlets',label:'Settling hamlets',w:30,run:g=>genHamlets(g)},
  {id:'roads',label:'Laying roads',w:500,run:g=>genRoads(g)},
  {id:'sites',label:'Placing camps',w:50,run:g=>genCamps(g)},
  {id:'glades',label:'Glades in the woods',w:20,run:g=>genGladeStage(g)},
  {id:'relief',label:'Shaping the land',w:20,run:function*(g){g.map.lv=reliefOf(g.map)}},
  {id:'graph',label:'Charting the ways',w:150,run:g=>genGraph(g)}
];
function genWorldSteps(settings){
  const s=normSettings(settings),n=seedNum(s.seed),m=new WorldMap(s.w,s.h,s.seed);
  m.gen='ashmark-1';m.seedNum=n;m.settings=s;m.classic=s.preset==='classic';m.salt=m.classic?0:n;m.ponds=[];m.oases=[];
  let t0=performance.now();
  const g={s,map:m,rng:(stage,attempt)=>genRng(n,stage,attempt),work:{},hints:m.classic?CLASSIC_HINTS:null,attempt:0,
    holdings:[],camps:[],lords:null,tries:{},relaxed:[],tick(){const t=performance.now();if(t-t0<10)return false;t0=t;return true}};
  return GEN_STAGES.map(st=>({id:st.id,label:st.label,w:st.w,run:function*(){return yield* genStage(g,st)}}));
}
function genWorld(settings){let v;for(const st of genWorldSteps(settings)){const it=st.run();let r;while(!(r=it.next()).done);v=r.value}return v}
// one stage, its retries and relaxations (kind and feat, which several stages write, put back before each retry; a stage writes
// its own layers whole); what it yields never goes back
function* genStage(g,st){
  const m=g.map,keep=st.check&&{kind:m.kind.slice(),feat:m.feat.slice()};let top=0,v,k=0,bad;
  for(let n=0;;n++){
    g.attempt=n;if(n){m.kind.set(keep.kind);m.feat.set(keep.feat)}
    const it=st.run(g);for(let r=it.next();;r=it.next()){if(r.done){v=r.value;break}yield top=Math.max(top,typeof r.value==='number'?r.value:0)}
    g.tries[st.id]=n+1;bad=st.check?st.check(g):null;if(!bad)return v;
    if(++k<(n<(st.tries||8)?st.tries||8:8))continue;// (a stage's own tries before its first relaxing: the holdings', worldplace.js PLACE_WIDE; 8 after it)
    const why=st.relax?st.relax(g):null;if(why){g.relaxed.push(why);k=0;continue}
    g.relaxed.push(st.id+': '+bad+', kept after 8 tries');return v}
}
// (each tile's distance in 4-way steps from the tiles where src(i) holds, into D (Uint16Array): 0 on them)
function* genBfs(g,D,src){
  const m=g.map,W=m.w,H=m.h,q=new Int32Array(W*H);let a=0,b=0;D.fill(65535);
  for(let i=0;i<W*H;i++)if(src(i)){D[i]=0;q[b++]=i}
  while(a<b){const i=q[a++],x=i%W,y=(i-x)/W,d=D[i]+1;
    if(x>0&&D[i-1]>d){D[i-1]=d;q[b++]=i-1}if(x<W-1&&D[i+1]>d){D[i+1]=d;q[b++]=i+1}
    if(y>0&&D[i-W]>d){D[i-W]=d;q[b++]=i-W}if(y<H-1&&D[i+W]>d){D[i+W]=d;q[b++]=i+W}
    if((a&4095)===0&&g.tick())yield a/(W*H)}
}
// (tiles by their distance from water, 4 ways, into D (Uint16Array): 0 on water, 1 on the shore...)
function* genDist(g,D){yield* genBfs(g,D,i=>g.map.kind[i]===T_WATER)}
// (each piece of tiles where is(i) holds, 4 ways (and, with join, only between tiles i, j where join(i, j) holds): its label in L
// (Int32Array, -1 elsewhere); returns the pieces' sizes)
function* genPieces(g,L,is,join){
  const m=g.map,W=m.w,H=m.h,q=new Int32Array(W*H),size=[];L.fill(-1);
  for(let s=0;s<W*H;s++){if(L[s]>=0||!is(s))continue;const id=size.length;let a=0,b=0;L[s]=id;q[b++]=s;
    while(a<b){const i=q[a++],x=i%W,y=(i-x)/W;
      for(const j of [x>0?i-1:-1,x<W-1?i+1:-1,y>0?i-W:-1,y<H-1?i+W:-1])if(j>=0&&L[j]<0&&is(j)&&(!join||join(i,j))){L[j]=id;q[b++]=j}}
    size.push(b);if(g.tick())yield s/(W*H)}
  return size;
}
// (A, a W x H typed array, blurred in place: a box r tiles each way along the rows, then down the columns, the edges' the mean of
// what lies within)
function genBlur(A,W,H,r){for(const [n,a,b] of [[W,1,W],[H,W,1]])for(let o=0;o<(a===1?H:W);o++){let sum=0;const row=new Float32Array(n);for(let t=0;t<n;t++)row[t]=A[o*b+t*a];
  for(let t=-r;t<n;t++){if(t+r<n)sum+=row[t+r];if(t-r-1>=0)sum-=row[t-r-1];if(t>=0)A[o*b+t*a]=sum/(Math.min(n-1,t+r)-Math.max(0,t-r)+1)}}}
// (smoothstep, 0 below 0, 1 above 1)
const sstep=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
// (value noise in n octaves, about 0.5 ± 0.2: map.js noise, each octave its own salt)
function gfbm(x,y,s,n){let v=0,a=1,t=0;for(let k=0;k<n;k++){v+=noise(x,y,s+k)*a;t+=a;x=x*2.03+17.1;y=y*2.03+5.3;a*=.5}return v/t}
// (the warped distance from (cx, cy), in shares of r: under 1 within about r tiles; its edge ragged by noise of salt s, never a disc;
// st: stretched st times along the way (ax, ay), a unit vector)
function genReach(x,y,cx,cy,r,s,ax=1,ay=0,st=1){const dx=x-cx,dy=y-cy,k=r*.6,B=r*1.7*(st>1?st:1/st);if(dx>B||dx<-B||dy>B||dy<-B)return 9;
  const wx=dx+(gfbm(x/k,y/k,s,3)-.5)*r*1.1,wy=dy+(gfbm(x/k,y/k,s+9,3)-.5)*r*1.1,a=(wx*ax+wy*ay)/st,b=(wy*ax-wx*ay)*st;return Math.sqrt(a*a+b*b)/(r*(.7+.6*gfbm(x/k,y/k,s+19,2)))}
// (the length from point a to point b, [x, y])
const genLen=(a,b)=>{const dx=a[0]-b[0],dy=a[1]-b[1];return Math.sqrt(dx*dx+dy*dy)};
// (the distance from (x, y) to the polyline P ([[x, y]...]) and the share of its length where it is nearest, 0-1)
function genSeg(x,y,P){let best=1e9,at=0,len=0;const L=[0];for(let k=1;k<P.length;k++)L.push(len+=genLen(P[k],P[k-1]));
  for(let k=1;k<P.length;k++){const [ax,ay]=P[k-1],[bx,by]=P[k],dx=bx-ax,dy=by-ay,l2=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/l2)),ex=ax+dx*t-x,ey=ay+dy*t-y,d=ex*ex+ey*ey;
    if(d<best){best=d;at=(L[k-1]+(L[k]-L[k-1])*t)/(len||1)}}return[Math.sqrt(best),at]}
// (the cut over the scores a (Float32Array, sorted here) that leaves above it the count of them over want, held within lo-hi of n:
// the tiles scoring more than the cut)
function genCut(a,n,want,lo,hi){a.sort();const L=a.length;let l=0,h=L;while(l<h){const k=(l+h)>>1;if(a[k]>want)h=k;else l=k+1}
  const c=Math.min(L,Math.max(Math.round(lo*n),Math.min(Math.round(hi*n),L-l)));return c<=0?Infinity:c>=L?-Infinity:a[L-1-c]}
// (the pits filled: a priority flood over Z (Float64Array, raised in place) from the tiles where src(i) holds, each tile at least
// a hair over the one that reached it; returns the tiles in the order filled, never downhill of the one before)
function* genFlood(g,Z,src,f0,f1){const m=g.map,W=m.w,H=m.h,N=W*H,ord=new Int32Array(N),seen=new Uint8Array(N),hp=genHeap(N);let no=0;
  for(let i=0;i<N;i++)if(src(i)){seen[i]=1;hp.push(Z[i],i)}
  while(hp.size()){const c=hp.pop(),x=c%W,y=(c-x)/W;ord[no++]=c;
    for(let k=0;k<8;k++){const nx=x+DIR8[k][0],ny=y+DIR8[k][1];if(nx<0||ny<0||nx>=W||ny>=H)continue;const j=ny*W+nx;if(seen[j])continue;seen[j]=1;
      if(Z[j]<=Z[c])Z[j]=Z[c]+1e-3*DIRLEN[k];hp.push(Z[j],j)}
    if((no&8191)===0&&g.tick())yield f0+(f1-f0)*no/N}
  return ord.subarray(0,no)}
// (a binary heap of tiles by key, the smallest first: the priority flood's)
function genHeap(n){const k=new Float64Array(n+1),v=new Int32Array(n+1);let z=0;return{
  size:()=>z,
  push(key,i){let c=++z;while(c>1){const p=c>>1;if(k[p]<=key)break;k[c]=k[p];v[c]=v[p];c=p}k[c]=key;v[c]=i},
  pop(){const r=v[1],lk=k[z],lv=v[z--];let c=1;for(;;){let ch=c*2;if(ch>z)break;if(ch<z&&k[ch+1]<k[ch])ch++;if(k[ch]>=lk)break;k[c]=k[ch];v[c]=v[ch];c=ch}k[c]=lk;v[c]=lv;return r}}}
// (the classic hints with their places: pts, the points they name, [x, y] on this map: a holding's anchor or map shares)
function genHints(g,kind){if(!g.hints)return[];const A=classicAnchors(),m=g.map,at=a=>{const p=A.find(o=>o.name===a);return p?[p.tx,p.ty]:null};
  return g.hints.filter(h=>h.kind===kind).map(h=>{const a=h.at,pts=a==null?[]:typeof a==='string'?[at(a)]:typeof a[0]==='number'?[[a[0]*m.w,a[1]*m.h]]:a.map(at);
    return{...h,pts:pts.filter(Boolean)}})}

/* 1. land (§8.2): the continents' field, warped fbm (5 octaves, wavelength sc of the width, bays and capes at a third of it, more
   with More sea) less a falloff toward the frame (an oval swelling to the corners; a margin of sea), so no coast follows the frame;
   inland seas and big lakes dug as ragged dips; the cut chosen for the land setting's share; land under minLand tiles sunk, water
   pockets under minSea filled; feat lake (water cut off from the sea) and coast (land on the sea). labCoast: the field (its first
   draws from the stream R: the noise salts, the share wanted, the dips), at(x, y) at tile point (x, y); the quick sketch samples it */
function labCoast(s,W,H,R){const T=LAB_GEN.land,S=W*T.sc,SW=W*.16,AW=W*T.warp,sw=genSalt(R),sx=genSalt(R),sb=genSalt(R),sr=genSalt(R),rag=s.land==='sea';
  const pk=a=>a[0]+Math.floor(R()*(a[1]-a[0]+1)),sh=T.share[s.land],want=sh[0]+R()*(sh[1]-sh[0]),ns=pk(T.seas[s.land]),nl=pk(T.lakes[s.land]),dips=[];
  for(let k=0;k<ns+nl;k++){const sea=k<ns,r=sea?W*(.05+R()*.035):8+R()*10;
    for(let t=0;t<30;t++){const x=W*(.2+R()*.6),y=H*(.2+R()*.6);if(dips.every(b=>(b.x-x)*(b.x-x)+(b.y-y)*(b.y-y)>(b.r+r+12)*(b.r+r+12))){dips.push({x,y,r,d:sea?.7:.6,s:genSalt(R)});break}}}
  return{want,at(x,y){const wx=x+(gfbm(x/SW,y/SW,sw,3)-.5)*4*AW,wy=y+(gfbm(x/SW,y/SW,sx,3)-.5)*4*AW;
    let v=gfbm(wx/S,wy/S,sb,5)+(gfbm(wx/(S*.3),wy/(S*.3),sr,3)-.5)*(rag?.6:.35);
    const ex=2*(x+(wx-x)*.4)/W-1,ey=2*(y+(wy-y)*.4)/H-1;v-=sstep((Math.sqrt(ex*ex*.8+ey*ey*.8+ex*ex*ey*ey*.6)-.45)/.65)*1.1+(1-sstep(Math.min(x,W-1-x,y,H-1-y)/(W*T.frame)))*.6;
    for(const b of dips)v-=b.d*sstep(1-genReach(wx,wy,b.x,b.y,b.r,b.s));return v}}}

/* (the classic land (GEN_HINT_LAND): each sea hint's bay, a ragged one at the heart of its ports (their middle), as wide as the
   holdings round it leave room for, open to the frame on its side by a strait aimed between the holdings (of 9 ways within 60° of
   side, the one passing farthest from any), and an inlet from beside each port to the bay; then land round each holding's anchor,
   that high at least whatever the frame's falloff (a port's only close round it, so it stands on the shore), and a neck of land
   neck tiles wide toward its realm's heart; Willowmere's isle
   (willowIsle) ringed by a narrow lake) */
const GEN_HINT_LAND={land:.3,r:13,port:3,neck:6,bay:{port:.8,room:16,deep:1.2},strait:.6,inlet:[2.5,4.5]};
function genLandHints(g,V,R){
  const m=g.map,W=m.w,H=m.h,A=classicAnchors(),T=GEN_HINT_LAND,sa=genSalt(R);
  const add=(cx,cy,r,f)=>{for(let y=Math.max(0,cy-r*1.5|0);y<Math.min(H,cy+r*1.5+1);y++)for(let x=Math.max(0,cx-r*1.5|0);x<Math.min(W,cx+r*1.5+1);x++){const d=genReach(x,y,cx,cy,r,sa);if(d<1.4)f(y*W+x,d,x,y)}};
  const cut=(x,y)=>{const ox=(gfbm(x/9,y/9,sa+3,2)-.5)*8,oy=(gfbm(x/9,y/9,sa+5,2)-.5)*8;return[x+ox,y+oy]},ports=new Set(genHints(g,'sea').flatMap(h=>h.ports));
  for(const h of genHints(g,'sea')){const P=h.ports.map(p=>A.find(o=>o.name===p)).filter(Boolean);if(!P.length)continue;
    const cx=P.reduce((a,p)=>a+p.tx,0)/P.length,cy=P.reduce((a,p)=>a+p.ty,0)/P.length,far=a=>genLen([a.tx,a.ty],[cx,cy]);
    const r=Math.min(...P.map(far))*T.bay.port,room=Math.min(...A.filter(a=>!ports.has(a.name)).map(far))-T.bay.room,br=Math.max(6,Math.min(r,room));
    const sx=h.side==='e'?1:h.side==='w'?-1:0,sy=h.side==='s'?1:h.side==='n'?-1:0;let S=null,best=-1;
    for(let k=-1.6;k<=1.61;k+=.4){const ux=sx-sy*k,uy=sy+sx*k,l=Math.sqrt(ux*ux+uy*uy),L=[[cx,cy],[cx+ux/l*W*2,cy+uy/l*W*2]],d=Math.min(...A.map(a=>genSeg(a.tx,a.ty,L)[0]));if(d>best){best=d;S=L}}
    const sw=Math.min(br,best*.8)*T.strait;
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const [u,v]=cut(x,y),[d]=genSeg(u,v,S),a=Math.max(sstep(1.1-genReach(x,y,cx,cy,br,sa+1)),sstep((sw-d)/(sw*.5)));if(a)V[y*W+x]-=T.bay.deep*a}
    // (each port's inlet, from beside it (its widest half width and a tile off) to the bay's heart)
    const [w0,w1]=T.inlet;for(const p of P){const l=far(p);if(l<1)continue;const o=(w1+1)/l,L=[[p.tx+(cx-p.tx)*o,p.ty+(cy-p.ty)*o],[cx,cy]];
      const e=w1+12,x0=Math.max(0,Math.min(L[0][0],cx)-e|0),x1=Math.min(W-1,Math.max(L[0][0],cx)+e),y0=Math.max(0,Math.min(L[0][1],cy)-e|0),y1=Math.min(H-1,Math.max(L[0][1],cy)+e);
      for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const [u,v]=cut(x,y),[d]=genSeg(u,v,L),w=w0+gfbm(x/14,y/14,sa+7,2)*(w1-w0);if(d<w+2)V[y*W+x]-=T.bay.deep*sstep((w+2-d)/2)}}}
  // (the anchors' land, and a neck of land from each but a port toward its realm's heart (its holdings' middle), so none stands on an isle)
  const C={};A.forEach((a,k)=>{const c=C[CLASSIC_PLACES[k].realm]||(C[CLASSIC_PLACES[k].realm]={x:0,y:0,n:0});c.x+=a.tx;c.y+=a.ty;c.n++});
  A.forEach((a,k)=>{const c=C[CLASSIC_PLACES[k].realm],L=ports.has(a.name)?[]:[[a.tx,a.ty],[c.x/c.n,c.y/c.n]],x0=Math.max(0,Math.min(a.tx,c.x/c.n)-T.neck*2|0),x1=Math.min(W-1,Math.max(a.tx,c.x/c.n)+T.neck*2),
    y0=Math.max(0,Math.min(a.ty,c.y/c.n)-T.neck*2|0),y1=Math.min(H-1,Math.max(a.ty,c.y/c.n)+T.neck*2);
    if(L.length)for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const [u,v]=cut(x,y),[d]=genSeg(u,v,L);if(d<T.neck)V[y*W+x]=Math.max(V[y*W+x],T.land*sstep((T.neck-d)/3))}
    add(a.tx,a.ty,ports.has(a.name)?T.port:T.r,(i,d)=>{V[i]=Math.max(V[i],T.land*sstep(1.15-d))})});
  for(const h of genHints(g,'island'))for(const [cx,cy] of h.pts)add(cx,cy,11,(i,d,x,y)=>{const r=Math.sqrt((x-cx)*(x-cx)+(y-cy)*(y-cy))*(.7+.6*gfbm(x/7,y/7,sa+11,3));
    // (the isle's ring well under the sea's cut (-2: the lab's land field runs deeper than the old one's, where -.3 was enough))
    V[i]=r<6?Math.max(V[i],.3):r<8.2?Math.min(V[i],-2):Math.max(V[i],.2)});
}
function* genLand(g){
  const m=g.map,W=m.w,H=m.h,N=W*H,K=m.kind,F=m.feat,T=LAB_GEN.land,R=g.rng('land',g.attempt),LF=labCoast(g.s,W,H,R),want=LF.want,V=new Float32Array(N);
  for(let y=0;y<H;y++){for(let x=0;x<W;x++)V[y*W+x]=LF.at(x,y);if(g.tick())yield y/H*.6}
  if(g.hints)genLandHints(g,V,R);// (classic: the League's bay, land round the anchors, Willowmere's isle; lost at a250c0a, put back 2026-11-17)
  {const q=V.slice().sort(),cut=q[Math.min(N-1,Math.floor((1-want)*N))];for(let i=0;i<N;i++){const x=i%W,y=(i-x)/W;K[i]=x<1||y<1||x>=W-1||y>=H-1||V[i]<cut?T_WATER:T_OPEN}}
  yield .7;
  // land under minLand tiles sunk; then the sea (water joined to the rim), water pockets under minSea filled, the rest lakes
  const L=new Int32Array(N);let size=yield* genPieces(g,L,i=>K[i]!==T_WATER);
  for(let i=0;i<N;i++)if(L[i]>=0&&size[L[i]]<T.minLand)K[i]=T_WATER;
  size=yield* genPieces(g,L,i=>K[i]===T_WATER);const rim=L[0];F.fill(0);
  for(let i=0;i<N;i++)if(L[i]>=0&&L[i]!==rim){if(size[L[i]]<T.minSea)K[i]=T_OPEN;else F[i]|=2}
  let land=0;for(let i=0;i<N;i++){if(K[i]===T_WATER)continue;land++;const x=i%W;
    for(const j of [x>0?i-1:-1,x<W-1?i+1:-1,i-W,i+W])if(j>=0&&j<N&&K[j]===T_WATER&&!(F[j]&2)){F[i]|=4;break}}
  g.work.land=land;
}
/* (the classic heights on the lab's grids, before the land is read off them (lost at a250c0a, put back 2026-11-17): each elev hint
   (the northern peaks, the peaks north of Karn Hold) a range r tiles to its side of its point, span tiles each way across it, raised
   as labTerrain raises one but h times as high (the lab's peak; a pass at each third of it, so stage 2's check finds one), and no range within held[0] tiles of a holding's anchor (M
   eased back in over held[1] more: no peak by one); then the great river's line (stonebridge, GEN_VALLEY: genValleyHint) */
const GEN_HINT_ELEV={span:40,h:1.25,held:[9,8]};
function genElevHints(g,L,R){
  const m=g.map,W=m.w,H=m.h,N=W*H,K=m.kind,T=GEN_HINT_ELEV,RG=LAB_GEN.ranges,M=L.M,A=classicAnchors(),sn=genSalt(R);
  const each=(px,py,r,f)=>{for(let y=Math.max(0,Math.floor(py-r));y<=Math.min(H-1,py+r);y++)for(let x=Math.max(0,Math.floor(px-r));x<=Math.min(W-1,px+r);x++){
    const ex=x+.5-px,ey=y+.5-py,d=Math.sqrt(ex*ex+ey*ey)/r;if(d<1)f(y*W+x,d)}};
  for(const h of genHints(g,'elev'))for(const [cx,cy] of h.pts){const dy=h.side==='n'?-h.r:h.side==='s'?h.r:0,dx=h.side==='w'?-h.r:h.side==='e'?h.r:0,pts=[];
    for(let t=-T.span;t<=T.span;t+=1.5)pts.push([cx+dx+(dy?t:0),cy+dy+(dx?t:0)+(R()-.5)*3]);
    for(let r=0;r<2;r++){const q=pts.map(p=>p.slice());for(let j=2;j<pts.length-2;j++)for(const c of [0,1])pts[j][c]=(q[j-2][c]+q[j-1][c]+q[j][c]+q[j+1][c]+q[j+2][c])/5}
    const arc=[0];for(let j=1;j<pts.length;j++)arc.push(arc[j-1]+genLen(pts[j],pts[j-1]));
    const Lr=arc[arc.length-1],w=RG.w[0]+R()*(RG.w[1]-RG.w[0]),hh=(RG.h[0]+R()*(RG.h[1]-RG.h[0]))*T.h,kk=L.spines.length*7.3,q={pts,arc,w,passes:[]};L.spines.push(q);
    pts.forEach(([px,py],j)=>{const a=arc[j],st=Math.min(1,a/22,(Lr-a)/22);if(st<=0)return;const ww=w*(.75+.5*noise(a/22,kk,sn));
      each(px,py,ww,(i,d)=>{if(K[i]===T_WATER)return;const c=1-d,v=hh*c*Math.sqrt(Math.sqrt(c))*st;if(v>M[i])M[i]=v;if(v>L.RM[i])L.RM[i]=v})});
    for(let a=Lr/3+(R()-.5)*8;a<Lr-10;a+=Lr/3+(R()-.5)*8){let j=0;while(j<arc.length-1&&arc[j]<a)j++;const p=pts[j];q.passes.push(p);
      each(p[0],p[1],RG.passR*w,(i,d)=>{const f=1-RG.passDip*sstep(1-d);M[i]*=f;L.RM[i]*=f})}}
  for(let i=0;i<N;i++){if(!M[i])continue;const x=i%W,y=(i-x)/W;let d=1e9;for(const a of A){const ex=a.tx-x,ey=a.ty-y,e=ex*ex+ey*ey;if(e<d)d=e}const f=sstep((Math.sqrt(d)-T.held[0])/T.held[1]);M[i]*=f;L.RM[i]*=f}
  for(const h of genHints(g,'river'))if(h.great&&h.pts.length)genValleyHint(g,h,L,R)}
/* (the classic great river's line (stonebridge, GEN_VALLEY), made with the heights (genElevHints) and cut into the drainage surface
   as the rivers are found (genValleyCut): from the highest ground of the north (within head tiles of the anchor's line, in the band
   band of the map's height) past the anchor (just east of it, so the holding is on its west bank, east tiles off, unbent within
   still[0] tiles of it and fully bent past still[0] + still[1]) to the south coast, bent by bend[0] tiles of noise bend[1] tiles
   across, so it winds. The land within bowl tilted toward it (its height over the sea's level less by tilt at the line, none at
   bowl), so the valley gathers a great river's water; its bed deep under the land along it and never rising downstream (the lowest
   so far at n points along it), never under the sea's level and a hair (rise, falling to the coast); floor tiles across, its sides
   rising wall a tile within w; a spring at its head, spring times a stream's flow, so the river rises there, in the peaks. The old
   generator's valley (oldgen), cut into the drainage surface only: the lab's land cut so deep
   would lie under the lowland's floor, flat (lost at a250c0a, put back 2026-11-17)) */
const GEN_VALLEY={w:6,deep:3,bowl:90,tilt:.5,spring:1.2,head:60,band:[.05,.22],floor:1,wall:2.5,rise:1.5,bend:[60,26],east:5,still:[8,30],n:512};
function genValleyHint(g,h,L,R){
  const m=g.map,W=m.w,H=m.h,N=W*H,K=m.kind,T=GEN_VALLEY,[cx,cy]=h.pts[0],sa=genSalt(R),f0=labField(L,W,H,1,m.seedNum);
  let hx=cx,hy=H*T.band[0],top=-1e9;
  for(let y=Math.round(H*T.band[0]);y<=H*T.band[1];y+=2)for(let x=Math.max(0,Math.round(cx-T.head));x<=Math.min(W-1,cx+T.head);x+=2){if(K[y*W+x]===T_WATER)continue;const e=f0(x*32+16,y*32+16);if(e>top){top=e;hx=x;hy=y}}
  const P=[[hx,hy]];for(let k=1;k<=5;k++)P.push([hx+(cx+T.east-hx)*k/5+(k<5?(R()-.5)*20:0),hy+(cy-hy)*k/5]);for(let k=1;k<=4;k++)P.push([cx+T.east+(R()-.5)*30,cy+(H-cy)*k/4]);
  const Lp=[0];for(let k=1;k<P.length;k++)Lp.push(Lp[k-1]+genLen(P[k],P[k-1]));
  // (the tiles along the line (unwarped, n + 1 of them) and each tile within bowl of the warped line: its distance and where along it)
  const line=new Int32Array(T.n+1),D=new Float32Array(N).fill(-1),At=new Float32Array(N);
  for(let k=0;k<=T.n;k++){const s=k/T.n*Lp[Lp.length-1];let j=1;while(j<Lp.length-1&&Lp[j]<s)j++;const t=(s-Lp[j-1])/((Lp[j]-Lp[j-1])||1);
    line[k]=Math.max(0,Math.min(H-1,Math.round(P[j-1][1]+(P[j][1]-P[j-1][1])*t)))*W+Math.max(0,Math.min(W-1,Math.round(P[j-1][0]+(P[j][0]-P[j-1][0])*t)))}
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(K[i]===T_WATER)continue;const st=sstep((Math.sqrt((x-cx)*(x-cx)+(y-cy)*(y-cy))-T.still[0])/T.still[1]),
    [d,at]=genSeg(x+((gfbm(x/T.bend[1],y/T.bend[1],sa,2)-.5)*T.bend[0]+(gfbm(x/9,y/9,sa+3,2)-.5)*10)*st,y,P);if(d<T.bowl){D[i]=d;At[i]=at}}
  g.work.valley={line,D,At}}
// (the great river's valley cut into Z (and Z0, the surface as it was), the drainage surface, sea(i) the sea: the bowl tilted
// toward it, its bed along the line from the head to the first water, then each tile within w down to the bed and its sides)
function genValleyCut(g,Z,Z0,sea){const V=g.work.valley;if(!V)return;const T=GEN_VALLEY,N=Z.length,n=V.line.length-1;let end=n;
  for(let i=0;i<N;i++){const d=V.D[i];if(d<0||sea(i))continue;Z[i]=Z0[i]=64+(Z[i]-64)*(1-T.tilt*sstep(1-d/T.bowl))}
  for(let k=0;k<=n;k++)if(sea(V.line[k])){end=k;break}if(end<2)return;
  const bed=new Float64Array(n+1);let lo=1e9;for(let k=0;k<end;k++){lo=Math.min(lo-.002,Z[V.line[k]]-T.deep);bed[k]=Math.max(lo,64+T.rise*(1-k/end))}
  for(let i=0;i<N;i++){const d=V.D[i];if(d<0||d>=T.w||sea(i))continue;const k=Math.round(V.At[i]*n);if(k>=end)continue;const b=bed[k]+Math.max(0,d-T.floor)*T.wall;if(b<Z[i]){Z[i]=b;Z0[i]=b}}}
/* 2. the land's height (the lab's: labTerrain, labField): each tile's level the lab's land at its middle (elev, per GEN_RELIEF.per
   a level over the sea's 64; ef the same unrounded); the sea deepening off the shore, each lake just under the lowest of its shores;
   kinds by the land's slope classes (landClasses: a cliff rock (T_MOUNT), steep ground or a slope from hill[0] levels or any land
   from hill[1] hills, else open); rough (the largest step to the 8 neighbours x4, smoothed once). The lab's grids kept on the map
   (m.lab: CB, CL, M, HL and raw, the lab's land at each tile's middle; never saved, made again with the world). Hands on dist (each
   tile's distance to water), ef, the ranges (spines: genPassCheck), plateau (none now) and elev0 (so the rivers' carving starts over
   on a retry) */
function* genElev(g){
  const m=g.map,W=m.w,H=m.h,N=W*H,K=m.kind,E=m.elev,R=g.rng('elev',g.attempt),P=GEN_RELIEF;
  const D=g.work.dist=new Uint16Array(N);yield* genDist(g,D);
  const L=m.lab=labTerrain(g.s,R,W,H,1,K,D);if(g.hints)genElevHints(g,L,R);if(GEN_TIERS.on)labTiers(L,g.rng('tiers',g.attempt),W,H,K,D);g.work.spines=L.spines;g.work.plateau=new Float32Array(N);yield .3;
  const f=labField(L,W,H,1,m.seedNum),RAW=L.raw=new Float32Array(N),Ef=g.work.ef=new Float32Array(N);
  for(let y=0;y<H;y++){for(let x=0;x<W;x++)RAW[y*W+x]=f(x*32+16,y*32+16);if(g.tick())yield .3+y/H*.3}
  // water: the sea deepening off the shore; each lake just under the lowest of its shores; the land at its level
  {const Dl=new Uint16Array(N);yield* genBfs(g,Dl,i=>K[i]!==T_WATER);const Lk=new Int32Array(N),size=yield* genPieces(g,Lk,i=>K[i]===T_WATER&&(m.feat[i]&2)),lo=size.map(()=>255);
    for(let i=0;i<N;i++)if(K[i]!==T_WATER)Ef[i]=64+Math.max(LAB_GEN.floor,RAW[i])*P.per;
    for(let i=0;i<N;i++){if(K[i]!==T_WATER||Lk[i]>=0)continue;Ef[i]=63-Math.min(Dl[i],12)}
    for(let i=0;i<N;i++){if(Lk[i]<0)continue;const x=i%W;for(const j of [x>0?i-1:-1,x<W-1?i+1:-1,i-W,i+W])if(j>=0&&j<N&&K[j]!==T_WATER&&Ef[j]<lo[Lk[i]])lo[Lk[i]]=Ef[j]}
    for(let i=0;i<N;i++)if(Lk[i]>=0)Ef[i]=Math.max(65,lo[Lk[i]]-2)}
  for(let i=0;i<N;i++)E[i]=K[i]===T_WATER?(m.feat[i]&2?Math.round(Ef[i]):Math.max(0,Math.min(63,Math.round(Ef[i])))):Math.max(65,Math.min(255,Math.round(Ef[i])));
  yield .7;
  // kinds by the land's slope classes
  const S=landClasses(m,true),lv=levelsOf(m);
  for(let i=0;i<N;i++){if(K[i]===T_WATER)continue;const c=S[i],l=lv[i];K[i]=c===3?T_MOUNT:c>=2||c===1&&l>=P.hill[0]||l>=P.hill[1]?T_HILL:T_OPEN}
  m.slope=S;genMassif(g,L,lv);yield .9;
  // rough: the largest step to the 8 neighbours x4, smoothed once
  const U=m.rough,Tm=new Uint8Array(N),at=(x,y)=>E[Math.max(0,Math.min(H-1,y))*W+Math.max(0,Math.min(W-1,x))];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const e=E[y*W+x];let s=0;for(const [a,b] of DIR8){const v=Math.abs(at(x+a,y+b)-e);if(v>s)s=v}Tm[y*W+x]=Math.min(255,s*4)}
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;U[i]=(Tm[i]*4+Tm[y*W+Math.max(0,x-1)]+Tm[y*W+Math.min(W-1,x+1)]+Tm[Math.max(0,y-1)*W+x]+Tm[Math.min(H-1,y+1)*W+x])>>3}
  m.cliffs=[];m.high.fill(0);g.work.elev0=E.slice();
}
// (stage 2's check: a pass at least every 60 tiles of each range: along its spine, a cross-section with no mountain on it)
function genPassCheck(g){const m=g.map;for(const q of g.work.spines){const p=q.pts;let run=0,last=0;
  for(let j=0;j<p.length;j++){const a=p[Math.max(0,j-2)],b=p[Math.min(p.length-1,j+2)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.sqrt(dx*dx+dy*dy)||1,ux=-dy/l,uy=dx/l;
    let shut=false;for(let t=-q.w*.7;t<=q.w*.7&&!shut;t+=1)shut=m.kindAt(Math.round(p[j][0]+ux*t),Math.round(p[j][1]+uy*t))===T_MOUNT;
    run=shut?run+q.arc[j]-last:0;last=q.arc[j];if(run>60)return'a range '+Math.round(q.arc[q.arc.length-1])+' tiles long without a pass for 60'}}
  return null}

/* ---------- the mountains (doc/MOUNTAINS_DESIGN.md §2.1; the owner, 2026-12-08: "Can we have a mountain in the map (unwalkable)
   but this should be seamlessly transition with hills and highlands"; "Go with your recommendations"): a range's own ground (the
   lab's ranges alone, RM, over rm levels: not the uplands, the highlands) at or over line levels (shift: the mountains setting's)
   is rock (T_MOUNT), the massif, one piece with the land's height so the hills and highlands rise into it. Pieces (8 ways) under
   min tiles are not; each range's passes are cut through it (a notch pass tiles each way along its spine, reach x its half width
   across, no cliff in it either). The valleys keep both (g.work.massif, its mask: 1 the massif, 2 a pass's notch; m.lab.MS too,
   unsaved, for the tests), and what it cuts off from the land round it (genMassifTidy: rivers count as crossed, as the holdings'
   land does) is a pocket under hole tiles filled, else a way cut (way tiles each side) to that land through the fewest of its tiles. clear: no massif within that many tiles of a holding's or a hamlet's place.
   on: false, and no massif: the world as before. band: the highland's levels under the line (genMountMark) ---------- */
const GEN_MOUNT={on:true,line:9,rm:2,shift:{flat:1,normal:0,rugged:-.7},min:12,pass:2,reach:1.3,hole:60,way:1,clear:3,band:3};
function genMassif(g,L,lv){const m=g.map,W=m.w,H=m.h,N=W*H,K=m.kind,T=GEN_MOUNT;g.work.massif=null;if(!T.on)return;
  const line=T.line+(T.shift[g.s.mountains]||0),MS=new Uint8Array(N);
  for(let i=0;i<N;i++)if(K[i]!==T_WATER&&L.RM[i]>T.rm&&lv[i]>=line)MS[i]=1;
  // (each range's passes cut through)
  for(const q of L.spines)for(const p of q.passes){const P=q.pts,j=P.indexOf(p),a=P[Math.max(0,j-2)],b=P[Math.min(P.length-1,j+2)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.sqrt(dx*dx+dy*dy)||1,ux=dx/l,uy=dy/l,R=q.w*T.reach;
    for(let t=-R;t<=R;t+=.5)for(let s=-T.pass;s<=T.pass;s+=.5){const x=Math.floor(p[0]+ux*s-uy*t),y=Math.floor(p[1]+uy*s+ux*t);if(x>=0&&y>=0&&x<W&&y<H&&K[y*W+x]!==T_WATER)MS[y*W+x]=2}}
  // (pieces under min tiles are not)
  const Lb=genLabel(W,H,i=>MS[i]===1,true);for(let i=0;i<N;i++)if(MS[i]&&Lb.size[Lb.L[i]]<T.min)MS[i]=0;
  for(let i=0;i<N;i++)if(MS[i]===1)K[i]=T_MOUNT;else if(MS[i]===2&&K[i]===T_MOUNT)K[i]=T_HILL;g.work.massif=L.MS=MS}
// (the pieces of the tiles ok(i) passes, 4 ways (8 with diag): L each tile's piece (-1 none), size each piece's tiles)
function genLabel(W,H,ok,diag){const N=W*H,L=new Int32Array(N).fill(-1),size=[],st=[];
  for(let i=0;i<N;i++){if(L[i]>=0||!ok(i))continue;const p=size.length;let n=0;L[i]=p;st.push(i);
    while(st.length){const j=st.pop(),x=j%W,y=(j-x)/W;n++;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){if(!a&&!b||!diag&&a&&b)continue;const u=x+a,v=y+b;if(u<0||v<0||u>=W||v>=H)continue;const k=v*W+u;if(L[k]<0&&ok(k)){L[k]=p;st.push(k)}}}
    size.push(n)}
  return {L,size}}
// (the massif's pockets: of the land it parts (the massif crossed), all but its greatest part filled, or a way cut, until none is left)
function genMassifTidy(m,MS){const W=m.w,H=m.h,N=W*H,K=m.kind,Rv=m.river,T=GEN_MOUNT,walk=i=>K[i]!==T_MOUNT&&(K[i]!==T_WATER||(Rv[i]&3)>0);
  for(let r=0;r<8;r++){const A=genLabel(W,H,i=>walk(i)||MS[i]===1&&K[i]===T_MOUNT),B=genLabel(W,H,walk),main=new Map();let moved=0;
    for(let i=0;i<N;i++){const b=B.L[i];if(b<0)continue;const a=A.L[i],c=main.get(a);if(c===undefined||B.size[b]>B.size[c]||B.size[b]===B.size[c]&&b<c)main.set(a,b)}
    const cut=new Set();
    for(let i=0;i<N;i++){const b=B.L[i];if(b<0||main.get(A.L[i])===b)continue;
      if(B.size[b]<=T.hole){if(K[i]!==T_WATER){K[i]=T_MOUNT;MS[i]=1;if((m.flow[i]&31)>=GEN_RIVER.brook)m.flow[i]=m.flow[i]&~31|(GEN_RIVER.brook-1);moved++}}else cut.add(b)}
    // (a way from each greater pocket to its land: the fewest massif tiles between, cut way tiles each side)
    for(const b of cut){const goal=main.get(A.L[B.L.indexOf(b)]),D=new Int32Array(N).fill(-1),q=[];for(let i=0;i<N;i++)if(B.L[i]===b){D[i]=i;q.push(i)}
      let end=-1;for(let h=0;h<q.length&&end<0;h++){const i=q[h],x=i%W,y=(i-x)/W;for(const [a,c] of [[1,0],[-1,0],[0,1],[0,-1]]){const u=x+a,v=y+c;if(u<0||v<0||u>=W||v>=H)continue;const j=v*W+u;if(D[j]>=0)continue;
        if(B.L[j]===goal){D[j]=i;end=j;break}if(MS[j]===1&&K[j]===T_MOUNT){D[j]=i;q.push(j)}}}
      for(let i=end>=0?D[end]:-1;i>=0&&B.L[i]!==b;i=D[i]){const x=i%W,y=(i-x)/W;for(let c=-T.way;c<=T.way;c++)for(let a=-T.way;a<=T.way;a++){const u=x+a,v=y+c;if(u<0||v<0||u>=W||v>=H)continue;const j=v*W+u;if(MS[j]===1&&K[j]===T_MOUNT){MS[j]=2;K[j]=T_HILL;moved++}}}}
    if(!moved)break}}
/* (the mountains' mark (doc/MOUNTAINS_DESIGN.md §2.1 point 3, step 2), bit 128 of the map's high (saved with it), set last (genGraph),
   after all that rewrites high: on rock (T_MOUNT) the massif (g.work.massif's 1), not a lone cliff; on any other land the highland,
   range ground (the lab's RM over rm) from band levels under the line up (a pass's notch with it). None with no massif (on: false).
   world/map.js massifAt, highlandAt read it) */
function genMountMark(g){const m=g.map,MS=g.work.massif,L=m.lab,T=GEN_MOUNT;if(!MS||!L||!L.RM)return;const N=m.w*m.h,K=m.kind,Hi=m.high,lv=levelsOf(m),line=T.line+(T.shift[g.s.mountains]||0)-T.band;
  for(let i=0;i<N;i++){const k=K[i];if(k===T_MOUNT?MS[i]===1:k!==T_WATER&&L.RM[i]>T.rm&&lv[i]>=line)Hi[i]|=128}}
// (a massif tile within r tiles of (x, y); none with no massif)
function genMassifNear(MS,W,H,x,y,r){if(!MS)return false;for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++){const u=x+a,v=y+b;if(u>=0&&v>=0&&u<W&&v<H&&MS[v*W+u]===1)return true}return false}

/* 3. climate (§8.4): temperature by latitude (the north cold), less with height (x0.35), warped noise ±0.12 and the climate
   setting; moisture blown from the west (gained over water, lost over land and faster up slopes: rain shadows east of the
   ranges), plus the coast's, blurred into broad fields, warped noise ±0.15 and the rivers setting; the climate a lookup on the
   two (GEN_CLIMATE, the temperature and low ground smoothed first), its cuts held so each keeps its share of the land; then
   tidied, no strip and no piece under minArea (genClimTidy). Classic: the cold north and marches (frostNorth,
   frostMarches), the hot dry south-east, the desert's home (desertSouthEast), the green west (greenWest), the fens, the swamp's
   home (fens) */
function* genClimate(g){
  const m=g.map,W=m.w,H=m.h,N=W*H,E=m.elev,K=m.kind,s=g.s,C=GEN_CLIMATE,R=g.rng('climate',g.attempt),st=genSalt(R),sm=genSalt(R),sw=genSalt(R),sx=genSalt(R),D=g.work.dist;
  const Tf=new Float32Array(N),Mf=new Float32Array(N),Sw=new Float32Array(N),dt={cold:-.08,temperate:0,warm:.08}[s.climate],dm={dry:-.08,normal:0,wet:.08}[s.rivers],S=W*.15,AW=W*.04;
  // moisture: a wind from the west along each row, then blurred (a box of 6, rows and columns, twice)
  for(let y=0;y<H;y++){let h=1;for(let x=0;x<W;x++){const i=y*W+x;if(K[i]===T_WATER){h+=(1-h)*.12;Mf[i]=h*.55;continue}
    const up=x?Math.max(0,E[i]-E[i-1]):0;Mf[i]=h*(.5+up*.05);h=Math.max(0,h-h*(.0045+up*.012))}}
  for(let r=0;r<2;r++){genBlur(Mf,W,H,6);if(g.tick())yield .1+r*.1}
  for(let y=0;y<H;y++){for(let x=0;x<W;x++){const i=y*W+x,wx=x+(gfbm(x/S,y/S,sw,2)-.5)*4*AW,wy=y+(gfbm(x/S,y/S,sx,2)-.5)*4*AW,el=Math.max(0,E[i]-64)/191;
      Tf[i]=.06+.88*wy/(H-1)+(gfbm(wx/S,wy/S,st,3)-.5)*.48-.35*el+dt;
      Mf[i]=Mf[i]+.22*(1-Math.min(D[i],18)/18)+(gfbm(wx/S,wy/S,sm,3)-.5)*.6+dm}
    if(g.tick())yield .2+y/H*.4}
  // (a hint's climate (clim: desert or swamp) at home in its reach: its score up there, down elsewhere (GEN_CLIMATE.home))
  const Dw=new Float32Array(N),home=(c,i,b)=>{const v=C.home.in*b-C.home.out*(1-b);if(c==='swamp')Sw[i]+=v;else if(c==='desert')Dw[i]+=v};
  // (a hint's bump, 0-1 a tile: the largest of its points' warped reaches of r, each within its box)
  const bump=(pts,r,sb)=>{const B=new Float32Array(N),e=Math.ceil(r*1.7);for(const [cx,cy] of pts)for(let y=Math.max(0,Math.floor(cy-e));y<=Math.min(H-1,cy+e);y++)for(let x=Math.max(0,Math.floor(cx-e));x<=Math.min(W-1,cx+e);x++){
    const v=sstep(1.2-genReach(x,y,cx,cy,r,sb)),i=y*W+x;if(v>B[i])B[i]=v}return B};
  for(const h of genHints(g,'temp')){const sb=genSalt(R),B=h.side?null:bump(h.pts,h.r*1.6,sb);
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;let b=0;
      if(h.side){const d=h.side==='n'?y:h.side==='s'?H-1-y:h.side==='w'?x:W-1-x;b=sstep(1-(d+(gfbm(x/30,y/30,sb,3)-.5)*h.r*.8)/h.r)}else b=B[i];
      if(b){Tf[i]+=.45*h.d*b;if(h.dry)Mf[i]-=.35*h.dry*b}if(h.clim)home(h.clim,i,b)}}
  for(const h of genHints(g,'moist')){const B=bump(h.pts,h.r,genSalt(R));for(let i=0;i<N;i++){const b=B[i];if(b)Mf[i]+=.3*h.d*b;if(h.clim)home(h.clim,i,b)}}
  // the temperature and the low ground smoothed (blur)
  const Lw=new Float64Array(N);for(let i=0;i<N;i++)Lw[i]=1-Math.min(1,Math.max(0,E[i]-64)/50);
  for(let r=0;r<C.blur.n;r++)genBlur(Tf,W,H,C.blur.r);for(let r=0;r<C.blur.low[1];r++)genBlur(Lw,W,H,C.blur.low[0]);if(g.tick())yield .65;
  // the climates: frost below a cut, then desert above a heat-less-wet cut, then swamp above a wet-and-low cut; each cut held so
  // its climate keeps lo-hi of the land; then tidied (genClimTidy)
  let L=0;for(let i=0;i<N;i++)if(K[i]!==T_WATER)L++;
  const pass=(want,lo,hi,score,ok)=>{const a=new Float32Array(L);let n=0;for(let i=0;i<N;i++)if(K[i]!==T_WATER&&ok(i))a[n++]=score(i);return genCut(a.subarray(0,n),L,want,lo,hi)};
  const fs=i=>-Tf[i],ds=i=>Tf[i]-C.desert.dry*Mf[i]+Dw[i],ss=i=>Mf[i]*(1-C.swamp.low)+Lw[i]*C.swamp.low+Sw[i];
  const cf=pass(-C.frost.at,C.frost.lo,C.frost.hi,fs,()=>true),cd=pass(C.desert.at,C.desert.lo,C.desert.hi,ds,i=>fs(i)<=cf);
  const tw=-cf+C.swamp.warm,cs=pass(C.swamp.at,C.swamp.lo,C.swamp.hi,ss,i=>fs(i)<=cf&&ds(i)<=cd&&Tf[i]>tw);
  yield .75;
  for(let i=0;i<N;i++)m.clim[i]=fs(i)>cf?CLIM.frost:ds(i)>cd?CLIM.desert:Tf[i]>tw&&ss(i)>cs?CLIM.swamp:CLIM.grass;
  yield* genClimTidy(g,Tf,Mf);
  for(let i=0;i<N;i++){m.temp[i]=Math.max(0,Math.min(255,Math.round(Tf[i]*255)));m.moist[i]=Math.max(0,Math.min(255,Math.round(Mf[i]*255)))}
}
/* (stage 3's tidying (GEN_CLIMATE strip, minArea): the strips, then the small pieces, each given to the larger piece bordering it
   most (pieces smaller than it, or as large and later, never: no two swap), until none is left that can be; a piece with no larger
   one beside it (an isle's) stays, and so does a classic holding's home: the piece its anchor stands on, in its own climate (the
   hints' green hollow of Mossdell in the fens). Each tile moved takes the mean temperature and moisture of its new climate's
   tiles round it, ring by ring inward, so WM.temp and moist still match its climate (the frost: every frost tile colder than
   every other)) */
function* genClimTidy(g,Tf,Mf){
  const m=g.map,W=m.w,H=m.h,N=W*H,K=m.kind,Cl=m.clim,C=GEN_CLIMATE,land=i=>K[i]!==T_WATER,moved=new Uint8Array(N),min=Math.round(C.minArea*Math.sqrt(N/143360));
  // (a tile ringed by land of its own climate keeps it: 9 of its 5 x 5 at least, over strip while strip is 9/25 or less)
  const R8=[-W-1,-W,-W+1,-1,1,W-1,W,W+1],inner=(i,x,y)=>{if(!x||!y||x===W-1||y===H-1)return false;for(const o of R8)if(!land(i+o)||Cl[i+o]!==Cl[i])return false;return true};
  for(let r=0;r<2;r++){const nc=Cl.slice();
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(!land(i)||inner(i,x,y))continue;const n=[0,0,0,0];let l=0;
      for(let b=Math.max(0,y-2);b<=Math.min(H-1,y+2);b++)for(let a=Math.max(0,x-2);a<=Math.min(W-1,x+2);a++){const j=b*W+a;if(land(j)){n[Cl[j]]++;l++}}
      if(n[Cl[i]]>=C.strip*l)continue;let c=0;for(let k=1;k<4;k++)if(n[k]>n[c])c=k;if(c!==Cl[i]){nc[i]=c;moved[i]=1}}
    Cl.set(nc);if(g.tick())yield .8+r*.05}
  const L=new Int32Array(N),home=g.hints?classicAnchors().map((a,k)=>[a.ty*W+a.tx,CLIM[CLASSIC_PLACES[k].clim]]):[];
  for(let r=0;r<16;r++){const size=yield* genPieces(g,L,land,(i,j)=>Cl[i]===Cl[j]),n=size.length,bd=new Int32Array(n*4),to=new Int8Array(n).fill(-1);let any=false;
    for(let i=0;i<N;i++){const p=L[i];if(p<0||size[p]>=min)continue;const x=i%W;
      for(const j of [x>0?i-1:-1,x<W-1?i+1:-1,i>=W?i-W:-1,i+W<N?i+W:-1]){const q=j<0?-1:L[j];if(q>=0&&q!==p&&(size[q]>size[p]||size[q]===size[p]&&q>p))bd[p*4+Cl[j]]++}}
    for(const [i,c] of home)if(L[i]>=0&&Cl[i]===c)size[L[i]]=min;
    for(let p=0;p<n;p++){if(size[p]>=min)continue;let c=-1;for(let k=0;k<4;k++)if(bd[p*4+k]&&(c<0||bd[p*4+k]>bd[p*4+c]))c=k;if(c>=0){to[p]=c;any=true}}
    if(!any)break;
    for(let i=0;i<N;i++){const p=L[i];if(p>=0&&to[p]>=0){Cl[i]=to[p];moved[i]=1}}}
  yield .9;
  let left=[];for(let i=0;i<N;i++)if(moved[i])left.push(i);
  while(left.length){const set=[],next=[];
    for(const i of left){const x=i%W,y=(i-x)/W;let t=0,w=0,n=0;
      for(const [a,b] of DIR8){const u=x+a,v=y+b,j=v*W+u;if(u>=0&&v>=0&&u<W&&v<H&&!moved[j]&&land(j)&&Cl[j]===Cl[i]){t+=Tf[j];w+=Mf[j];n++}}
      if(n)set.push(i,t/n,w/n);else next.push(i)}
    if(!set.length)break;for(let k=0;k<set.length;k+=3){const i=set[k];Tf[i]=set[k+1];Mf[i]=set[k+2];moved[i]=0}left=next}
}

/* 4. drainage and rivers (§8.5, §6.6): the pits filled by a priority flood from the sea (over the elevation and a little warped
   noise, so lowland rivers meander), a hair's slope kept so water always drains; pits filled deep enough lakes (feat lake, water)
   that spill out; each tile draining to its steepest neighbour (flow's way); rain (moisture) gathered downstream (flow); a basin
   to each outlet on the sea (basin, basins); Strahler order over the brooks and up. The stream's flow chosen for as many river
   systems as the size and setting ask; streams (1 wide), rivers (2) and great rivers (3, order 4 and up, their lower reaches)
   by flow; each river a list from its source down to where it joins water or a larger river, 4-way joined (no gap a walker could
   slip through), its bed never rising downstream; deltas, rapids, navigable, floodplain, seasonal flags (§6.6.4) */
function* genRivers(g){
  const m=g.map,W=m.w,H=m.h,N=W*H,K=m.kind,Fe=m.feat,E=m.elev,s=g.s,T=GEN_RIVER,R=g.rng('rivers',g.attempt),A=N/143360,Ef=g.work.ef,ap=Math.sqrt(A)*Math.sqrt(Math.sqrt(Math.sqrt(A))),Rv=m.river;
  E.set(g.work.elev0);Rv.fill(0);m.flow.fill(0);m.basin.fill(0);
  const sea=i=>K[i]===T_WATER&&!(Fe[i]&2)&&!(Rv[i]&3),lake=i=>K[i]===T_WATER&&(Fe[i]&2);
  // the pits filled (a priority flood from the sea over the elevation, the meander noise and the desert's rise)
  const Z=new Float64Array(N),Z0=new Float32Array(N),sm=genSalt(R),sf=genSalt(R),TD=T.desert,dz=i=>K[i]!==T_WATER&&m.clim[i]===CLIM.desert,Dd=new Uint16Array(N);
  yield* genBfs(g,Dd,i=>!dz(i));
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(!sea(i))Z0[i]=Z[i]=Ef[i]+(gfbm(x/9,y/9,sm,2)-.5)*T.meander*2*(1-sstep((Ef[i]-100)/60))+TD.rise*Math.min(Dd[i],TD.cap)}
  genValleyCut(g,Z,Z0,sea);// (classic: the great river past Stonebridge, GEN_VALLEY)
  yield* genFlood(g,Z,sea,0,.1);
  // (the pits' depth, filled over the land as it was: stage 5b's ponds lie in them)
  {const P=g.work.pit=new Float32Array(N);for(let i=0;i<N;i++)P[i]=Z[i]-Z0[i]}
  // lakes: the pits filled lake.depth and more over lake.area tiles and more
  {const L=new Int32Array(N),size=yield* genPieces(g,L,i=>!sea(i)&&Z[i]-Z0[i]>=1),deep=size.map(()=>0),lk=s.land==='lakes'?2:1,ok=new Uint8Array(size.length);let land=0;
    for(let i=0;i<N;i++){if(K[i]!==T_WATER)land++;if(L[i]>=0&&Z[i]-Z0[i]>deep[L[i]])deep[L[i]]=Z[i]-Z0[i]}
    let room=land*T.lake.share*lk;for(const k of size.map((n,k)=>k).filter(k=>size[k]>=T.lake.area&&deep[k]>=T.lake.depth/lk).sort((a,b)=>deep[b]*size[b]-deep[a]*size[a]||a-b))if(size[k]<=room){ok[k]=1;room-=size[k]}
    for(let i=0;i<N;i++)if(L[i]>=0&&ok[L[i]]&&K[i]!==T_WATER){K[i]=T_WATER;Fe[i]=(Fe[i]&~4)|2;E[i]=Math.max(65,Math.min(255,Math.floor(Z[i])))}
    // the flats left (filled, no lake) given a wandering floor, and filled again, so rivers wind across them; ord the tiles in the
    // order filled, never downhill of the one before
    for(let i=0;i<N;i++)if(L[i]>=0&&!ok[L[i]]){const x=i%W,y=(i-x)/W;Z[i]+=gfbm(x/10,y/10,sf,2)*T.meander*2}}
  const ord=yield* genFlood(g,Z,sea,.2,.3),no=ord.length;
  // each tile's way down (the steepest); the flow gathered (rain by moisture) and its main source (up: the largest inflow)
  const dn=new Int32Array(N).fill(-1),Fa=new Float32Array(N),up=new Int32Array(N).fill(-1);
  for(let i=0;i<N;i++){if(sea(i))continue;const x=i%W,y=(i-x)/W;let b=-1,bk=0,bs=0;
    for(let k=0;k<8;k++){const nx=x+DIR8[k][0],ny=y+DIR8[k][1];if(nx<0||ny<0||nx>=W||ny>=H)continue;const j=ny*W+nx,v=(Z[i]-Z[j])/DIRLEN[k];if(v>bs){bs=v;b=j;bk=k}}
    dn[i]=b;m.flow[i]=bk<<5}
  // (the flow gathered downstream: no rain on the desert's land, and with fs, the stream's flow, what runs onto it sinks into the
  // sand there but a stream's (its main inflow at fs or more); none out of a terminal lake (sink))
  const sink=new Uint8Array(N),VL=g.work.valley,gather=fs=>{up.fill(-1);for(let i=0;i<N;i++)Fa[i]=sea(i)||dz(i)?0:.3+m.moist[i]/255;if(fs&&VL)Fa[VL.line[0]]+=fs*GEN_VALLEY.spring;
    for(let k=no-1;k>=0;k--){const i=ord[k],d=dn[i];if(fs&&dz(i)&&!(up[i]>=0&&Fa[up[i]]>=fs))Fa[i]=0;if(d<0||sea(d)||sink[i])continue;Fa[d]+=Fa[i];if(up[d]<0||Fa[i]>Fa[up[d]])up[d]=i}};
  gather(0);
  yield .35;
  // the stream's flow: streams on share of the land, then held so the river systems (30 tiles or more into the sea or a lake) are
  // within systems (more on larger maps; x0.6, x1.5 by the rivers setting)
  const mul={dry:.6,normal:1,wet:1.5}[s.rivers],len=new Int32Array(N),land=i=>K[i]!==T_WATER,sys=T.systems.map(v=>Math.max(2,Math.round(v*ap*mul)));
  const systems=fs=>{let n=0;for(let k=no-1;k>=0;k--){const i=ord[k];if(!land(i)||Fa[i]<fs){len[i]=0;continue}const u=up[i];len[i]=1+(u>=0&&land(u)?len[u]:0);
    if(len[i]>=30&&!land(dn[i]))n++}return n},tiles=fs=>{let n=0;for(let i=0;i<N;i++)if(Fa[i]>=fs&&land(i))n++;return n};
  const find=(f,v)=>{let lo=1,hi=1;for(let i=0;i<N;i++)if(land(i)&&Fa[i]>hi)hi=Fa[i];for(let t=0;t<16;t++){const mid=Math.sqrt(lo*hi);if(f(mid)>v)lo=mid;else hi=mid}return hi};
  let L0=0;for(let i=0;i<N;i++)if(land(i))L0++;let Fs=find(tiles,L0*T.share*mul);const n0=systems(Fs);
  if(n0>sys[1])Fs=Math.min(Fs*1.6,find(systems,sys[1]));else if(n0<sys[0])Fs=Math.max(Fs/1.6,find(systems,sys[0]-1)*.999);
  const Fr=Fs*T.river,Fb=Fs/8;
  gather(Fs);
  // a stream running into the desert (its main inflow from outside it) ends there, by the chance desert.lake, in a terminal lake
  // desert.run tiles down (or fewer, short of where it leaves the desert again), ragged, of radius desert.r, on the desert's land
  // only and touching no other water (else none); the flow gathered again
  {const ld=[];for(let k=no-1;k>=0;k--){const i=ord[k],u=up[i];if(dz(i)&&Fa[i]>=Fs&&u>=0&&!dz(u))ld.push(i)}
    if(ld.length){const sl=genSalt(R);let any=false;
      for(const e of ld){if(sink[e]||genHash(sl,e)/4294967296>=TD.lake)continue;const want=TD.run[0]+genHash(sl+1,e)%(TD.run[1]-TD.run[0]+1);let c=e,n=0;
        while(n<want){const d=dn[c];if(d<0||!dz(d))break;c=d;n++}
        if(n<TD.run[0]>>1)continue;const cx=c%W,cy=(c-cx)/W,r=TD.r[0]+(genHash(sl+2,e)%1000)/1000*(TD.r[1]-TD.r[0]),e2=Math.ceil(r*1.7),pts=[];let ok=true;
        for(let y=Math.max(1,cy-e2);y<=Math.min(H-2,cy+e2)&&ok;y++)for(let x=Math.max(1,cx-e2);x<=Math.min(W-2,cx+e2);x++){const i=y*W+x;if(i!==c&&(genReach(x,y,cx,cy,r,sl+3)>=1||!dz(i)||K[i]===T_MOUNT))continue;
          for(const j of [i-1,i+1,i-W,i+W,i-W-1,i-W+1,i+W-1,i+W+1])if(K[j]===T_WATER&&!sink[j]){ok=false;break}if(!ok)break;pts.push(i)}
        if(!ok)continue;let lo=255;for(const i of pts){K[i]=T_WATER;Fe[i]=(Fe[i]&~4)|2;sink[i]=1}any=true;
        for(const i of pts)for(const j of [i-1,i+1,i-W,i+W])if(!sink[j]&&E[j]<lo)lo=E[j];for(const i of pts)E[i]=Math.max(65,lo-2)}
      if(any)gather(Fs)}}
  for(let i=0;i<N;i++)if(!sea(i)){let l=0,t=2;const v=Fa[i]*256/Fs;while(l<31&&v>=t){l++;t*=2}m.flow[i]|=l}
  // Strahler order over the rills (an eighth of a stream's flow) and up
  const so=new Uint8Array(N),mo=new Uint8Array(N),mc=new Uint8Array(N);
  for(let k=no-1;k>=0;k--){const i=ord[k];if(sea(i)||Fa[i]<Fb)continue;so[i]=!mo[i]?1:mc[i]>=2?Math.min(255,mo[i]+1):mo[i];const d=dn[i];if(d<0||sea(d))continue;
    if(so[i]>mo[d]){mo[d]=so[i];mc[d]=1}else if(so[i]===mo[d])mc[d]++}
  // great rivers: the largest outlets on the sea, their reaches over Fg (between the last great one's flow and the next's)
  const outs=[];for(let i=0;i<N;i++)if(land(i)&&sea(dn[i]))outs.push(Fa[i]);outs.sort((a,b)=>b-a);
  const gr=T.great[A<1.5?0:A<3.5?1:2],ng=gr[0]+Math.floor(R()*(gr[1]-gr[0]+1)),f1=outs[ng-1]||Infinity,f2=outs[ng]||0;
  const Fg=Math.max(f1*.45,Math.min(f2*1.05,f1*.8));
  const width=i=>Fa[i]>=Fg&&so[i]>=4?3:Fa[i]>=Fr?2:1;
  yield .45;
  // the rivers: from each source (a stream tile no stream flows into) down the main stem to water or to where it joins a larger one
  const riv=i=>land(i)&&Fa[i]>=Fs,P=[];
  for(let i=0;i<N;i++){if(!riv(i)||up[i]>=0&&riv(up[i]))continue;const p=[i];let c=i;
    for(;;){const d=dn[c];if(!riv(d)||up[d]!==c){P.push({p,mouth:d});break}p.push(d);c=d}}
  // brooks: streams shorter than min with none joining them (painted only)
  {const into=new Set(P.map(r=>r.mouth));for(const r of P)r.drop=r.p.length<T.min&&!r.p.some(i=>into.has(i))}
  const rs=P.filter(r=>!r.drop);
  // 4-way joined: a corner tile (the lower free one, else one already a river) in each diagonal step; a corner on water ends it there
  const isR=new Uint8Array(N);for(const r of rs)for(const i of r.p)isR[i]=1;
  for(const r of rs){const p=r.p,q=[p[0]],w=[width(p[0])];
    for(let k=1;k<=p.length;k++){const a=q[q.length-1],b=k<p.length?p[k]:r.mouth,ax=a%W,ay=(a-ax)/W,bx=b%W,by=(b-bx)/W;
      if(ax!==bx&&ay!==by){const c1=ay*W+bx,c2=by*W+ax,f1=K[c1]!==T_WATER&&!isR[c1],f2=K[c2]!==T_WATER&&!isR[c2],c=f1&&f2?(Ef[c1]<=Ef[c2]?c1:c2):f1?c1:f2?c2:isR[c1]?c1:c2;if(K[c]===T_WATER&&!isR[c]){r.mouth=c;break}q.push(c);w.push(w[w.length-1])}
      if(k<p.length){q.push(b);w.push(width(b))}}
    r.p=q;r.w=w}
  // (and one cut shorter than min there, with none joining it, a brook after all)
  {const into=new Set(rs.map(r=>r.mouth));for(let k=rs.length-1;k>=0;k--)if(rs[k].p.length<T.min&&!rs[k].p.some(i=>into.has(i)))rs.splice(k,1)}
  yield .5;
  // deltas: a great river whose last delta.run tiles have banks within delta.flat of the sea narrows to 2 there (its main channel)
  const dl=[];
  const bank=i=>{const x=i%W,y=(i-x)/W;let e=0,c=0;for(const [a,b] of DIR8){const j=(y+b*2)*W+x+a*2;if(land(j)&&!isR[j]){e+=E[j];c++}}return c?e/c:64};
  for(const r of rs){const p=r.p,n=p.length;if(r.w[n-1]<3||!sea(r.mouth))continue;let k=n;while(k>0&&bank(p[k-1])<=64+T.delta.flat)k--;
    const run=Math.min(n-k,T.delta.run[0]+Math.floor(R()*(T.delta.run[1]-T.delta.run[0]+1)));if(run<T.delta.run[0])continue;
    for(let j=n-run;j<n;j++)r.w[j]=2;r.delta=n-run;dl.push(r)}
  // names: unique, from two syllables
  const NA=['Ash','Black','Silver','Red','Cold','Willow','Stone','Grey','Elder','Wolf','Thorn','Swift','Alder','Bright','Cedar','Clear','Crow','Dark','Deep','Dun','Fair','Fern','Frost','Glen','Gold','Green',
    'Hollow','Iron','Long','Moss','Oak','Raven','Reed','Rush','Salt','Sand','Shadow','Silt','Slate','Still','Sun','Tarn','Wild','White','Wych','Yew','Bram','Kestrel','Heron','Otter','Pike','Bitter','Hart','Elm','Rowan','Stag'],
    NZ=['water','run','burn','flow','wash','rush','wend','beck','bourne','mere','rill','wade','lode','fleet','brook','tarn'],used=new Set(CLASSIC_PLACES.map(p=>p.name));
  const name=()=>{for(let t=0;t<40;t++){const n=NA[Math.floor(R()*NA.length)]+NZ[Math.floor(R()*NZ.length)];if(!used.has(n)){used.add(n);return n}}const n='Nameless '+used.size;used.add(n);return n};
  // the delta's other channels, before any tile is laid (occ: the tiles the rivers will cover): from the split, sideways out of the
  // main channel, then each toward its own point on the coast across the fan, wandering a little; traced at a few stretches of
  // the targets, the first whose mouths fan over delta.fan kept, else no delta (the main channel full width to the sea)
  const brush=(i,w,f)=>{const x=i%W,y=(i-x)/W,a=w===3?-1:0,b=w===1?0:1;for(let dy=a;dy<=b;dy++)for(let dx=a;dx<=b;dx++){const nx=x+dx,ny=y+dy;if(nx>0&&ny>0&&nx<W-1&&ny<H-1)f(ny*W+nx)}};
  const occ=new Uint8Array(N);for(const r of rs)for(let k=0;k<r.p.length;k++)brush(r.p[k],r.w[k],j=>{occ[j]=1});
  for(const r of dl){const p=r.p,sp=p[r.delta],sx=sp%W,sy=(sp-sx)/W,mx=r.mouth%W,my=(r.mouth-mx)/W,vx=mx-sx,vy=my-sy,l=Math.sqrt(vx*vx+vy*vy)||1,ux=-vy/l,uy=vx/l,sn=genSalt(R);
    const nc=T.delta.ch[0]+Math.floor(R()*(T.delta.ch[1]-T.delta.ch[0]+1)),fan=T.delta.fan[0]+R()*(T.delta.fan[1]-T.delta.fan[0]);
    // (the room on each side of the split: land off the main channel, 4 ways across it, before water; the channels shared out
    // between the sides with room, the farthest half the fan out, or the whole fan with one side)
    const side=sd=>{const ox=Math.abs(ux)>=Math.abs(uy)?Math.sign(ux*sd):0,oy=ox?0:Math.sign(uy*sd);let c=sp,n=0;
      for(let t=0;t<12;t++){c+=ox+oy*W;if(K[c]===T_WATER)break;if(!occ[c])n++}return{sd,ox,oy,n}};
    const S=[side(-1),side(1)].filter(o=>o.n>=4),reach=S.length>1?fan/2:fan,spread=cs=>{const ms=[r.mouth,...cs.map(c=>c.mouth)];let v=0;
      for(const a of ms)for(const b of ms)v=Math.max(v,Math.abs(a%W-b%W),Math.abs(((a-a%W)-(b-b%W))/W));return v};
    let best=null;
    for(const z of S.length?[1.3,1,1.8,2.4]:[]){const cs=[],used=new Set();
      for(let k=0;k<S.length;k++){const o=S[k],per=Math.floor(nc/S.length)+(k<nc%S.length?1:0);
        for(let n=0;n<per;n++){const d=reach*z*(n+1)/per,tx=mx+ux*o.sd*d,ty=my+uy*o.sd*d,q=[],was=new Set([sp]);let c=sp,ok=false;
          for(let t=0;t<2;t++){c+=o.ox+o.oy*W;was.add(c);if(!occ[c])q.push(c)}
          for(let t=0;t<(p.length-r.delta)*3+12&&!ok;t++){const cx=c%W,cy=(c-cx)/W;let b=-1,bs=1e9;
            for(const [a,e] of [[1,0],[0,1],[-1,0],[0,-1]]){const nx=cx+a,ny=cy+e,j=ny*W+nx;if(nx<1||ny<1||nx>=W-1||ny>=H-1||was.has(j)||used.has(j)||occ[j])continue;
              const v=Math.sqrt((tx-nx)*(tx-nx)+(ty-ny)*(ty-ny))+noise(nx/4,ny/4,sn)*2.5;if(v<bs){bs=v;b=j}}
            if(b<0)break;was.add(b);if(sea(b)){ok=true;q.push(b);break}q.push(b);c=b}
          if(ok&&q.length>=5){for(const i of q)used.add(i);cs.push({path:q.slice(0,-1),mouth:q[q.length-1]})}}}
      const v=spread(cs);if(cs.length&&v>=T.delta.fan[0]&&v<=T.delta.fan[1]){best=cs;break}}
    if(best){r.ch=best;for(const c of best)for(const i of c.path)occ[i]=1}else{for(let k=r.delta;k<p.length;k++)r.w[k]=3;r.delta=null}}
  // the tiles: water, the width (a 2 x 2 brush for rivers, 3 x 3 for great rivers), the delta's bit; then the delta's channels
  const id=new Int32Array(N).fill(-1);
  m.rivers=[];
  for(const r of rs){r.id=m.rivers.length;r.name=name();for(let k=0;k<r.p.length;k++){const i=r.p[k],w=r.w[k],dt=r.delta!=null&&k>=r.delta?128:0;id[i]=r.id;
      brush(i,w,j=>{if(sea(j)||lake(j))return;K[j]=T_WATER;Rv[j]=Math.max(Rv[j]&3,w)|(Rv[j]&~3)|dt;if(id[j]<0)E[j]=Math.min(E[j],E[i])})}
    m.rivers.push({id:r.id,name:r.name,path:r.p,order:Math.max(1,...r.p.map(i=>so[i])),width:Math.max(...r.w),basin:0,mouth:r.mouth,nav:false,rapids:[],seasonal:null})}
  for(const r of dl)for(const c of r.ch||[]){const cid=m.rivers.length,sp=r.p[r.delta];for(const i of c.path){K[i]=T_WATER;Rv[i]=1|128;id[i]=cid;E[i]=Math.min(E[i],E[sp])}
    m.rivers.push({id:cid,name:r.name,path:c.path,order:so[sp]||1,width:1,basin:0,mouth:c.mouth,nav:false,rapids:[],seasonal:null})}
  yield .6;
  // beds never rising: along each river the lowest so far, then (mouths first) never under the water it runs into
  const RL=m.rivers,by=RL.slice().sort((a,b)=>Z[a.mouth]-Z[b.mouth]||a.id-b.id);
  for(let t=0;t<4;t++){for(const r of RL){let e=255;for(const i of r.path){e=Math.min(e,E[i]);E[i]=e}}let n=0;
    for(const r of by){const e=E[r.mouth];for(const i of r.path)if(E[i]<e){E[i]=e;n++}}if(!n)break}
  for(const r of RL)for(const i of r.path)brush(i,Rv[i]&3,j=>{if(id[j]<0&&Rv[j]&3)E[j]=E[i]});
  // basins: one to each outlet on the sea or a terminal lake (lake water 0); a basin's river: the longest reaching the sea (or that
  // lake) there
  {const bi=new Int32Array(N).fill(-1),bs=m.basins=[];
    for(let k=0;k<no;k++){const i=ord[k];if(sea(i))continue;const d=dn[i];if(d<0)continue;if(sea(d)||sink[d]){if(bs.length<65535)bs.push({id:bs.length,outlet:i,area:0,river:null});bi[i]=bs.length-1}else bi[i]=bi[d]}
    for(let i=0;i<N;i++)if(bi[i]>=0&&!lake(i)){m.basin[i]=bi[i]+1;if(K[i]!==T_WATER)bs[bi[i]].area++}
    for(const r of RL){const b=bi[r.path[r.path.length-1]];r.basin=Math.max(0,b);if(b>=0&&(sea(r.mouth)||sink[r.mouth])&&(bs[b].river===null||RL[bs[b].river].path.length<r.path.length))bs[b].river=r.id}}
  // navigable: rivers 2 wide and more, but for their rapids (a fall of rapid.fall and a terrace level over rapid.run tiles); a river
  // sets its own tiles' and narrower ones', never a wider river's it runs into
  for(const r of RL){if(r.width<2)continue;const p=r.path,ra=[];r.nav=true;
    for(let k=0;k<p.length;k++){const j=Math.min(p.length-1,k+T.rapid.run);if(E[p[k]]-E[p[j]]>=T.rapid.fall&&(E[p[k]]-64>>5)>(E[p[j]]-64>>5)){const l=ra[ra.length-1];if(l&&l[1]>=k-1)l[1]=j;else ra.push([k,j])}}
    r.rapids=ra;const rp=new Uint8Array(p.length);for(const [a,b] of ra)for(let k=a;k<=b;k++)rp[k]=1;
    for(let k=0;k<p.length;k++)if((Rv[p[k]]&3)>=2)brush(p[k],Rv[p[k]]&3,j=>{if((Rv[j]&3)>=2&&(Rv[j]&3)<=r.width)Rv[j]=rp[k]?Rv[j]&~4:Rv[j]|4})}
  for(const r of RL)for(const [a,b] of r.rapids)for(let k=a;k<=b;k++)brush(r.path[k],Rv[r.path[k]]&3,j=>{if((Rv[j]&3)<=r.width)Rv[j]&=~4});
  yield .7;
  // floodplain: low land within flood.r of a river 2 wide or more, or of a swamp's stream, or in a delta
  for(let i=0;i<N;i++){const w=Rv[i]&3;if(!w||w<2&&m.clim[i]!==CLIM.swamp&&!(Rv[i]&128))continue;const x=i%W,y=(i-x)/W,r=Rv[i]&128?3:T.flood.r;
    for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=W||ny>=H)continue;const j=ny*W+nx;
      if((K[j]===T_OPEN||K[j]===T_FOREST)&&E[j]<=E[i]+T.flood.above)Fe[j]|=1}}
  // seasonal flags (§6.6.4), by the climate most of a river runs through: frost, all but great rivers freeze and streams flood in
  // the thaw; desert, streams with no lasting source (a lake, or high ground of another climate) flash and run dry; swamp, streams
  // and delta channels flood and dry; grass, about 30% of streams, by cold or high ground (freeze), a high source (flood) or dry
  // land (dry)
  if(s.seasonal){const grass=[];
    for(const r of RL){if(r.width>=3)continue;const n=[0,0,0,0];let t=0,w=0;for(const i of r.path){n[m.clim[i]]++;t+=m.temp[i];w+=m.moist[i]}t/=r.path.length;w/=r.path.length;
      const c=n.indexOf(Math.max(...n)),src=r.path[0],high=g.work.elev0[src]>=150,fed=lake(up[src]>=0?up[src]:src)||high&&m.clim[src]!==CLIM.desert,ch=Rv[src]&128;let f=null;
      if(c===CLIM.frost)f={freeze:true,flood:r.width===1,dry:false,flash:false};
      else if(r.width>1&&!ch)continue;
      else if(c===CLIM.desert&&r.width===1&&!fed)f={freeze:false,flood:true,dry:true,flash:true,day:1+Math.floor(R()*13)};
      else if(c===CLIM.swamp)f={freeze:false,flood:true,dry:true,flash:false};
      else if(c===CLIM.grass&&r.width===1&&!ch){const why=t<80||high&&g.work.elev0[src]>=170?'freeze':high?'flood':w<95?'dry':null;grass.push({r,why,k:genHash(r.id,g.map.seedNum)})}
      if(f)r.seasonal={day:null,...f}}
    grass.sort((a,b)=>(!!b.why-!!a.why)||a.k-b.k);const take=Math.round(grass.length*T.grass);
    for(let k=0;k<take;k++){const o=grass[k],why=o.why||['flood','dry','freeze'][o.k%3];o.r.seasonal={freeze:why==='freeze',flood:why==='flood',dry:why==='dry',flash:false,day:null}}
    for(const r of RL){const f=r.seasonal;if(!f)continue;const bits=8|(f.freeze?16:0)|(f.flood?32:0)|(f.dry?64:0);for(const i of r.path)brush(i,Math.min(Rv[i]&3,r.width),j=>{if((Rv[j]&3)<=r.width)Rv[j]|=bits})}}
  // the flow's way on each river tile: to the next along its river (the wider river's where two share a tile)
  for(const r of RL.slice().sort((a,b)=>a.width-b.width||a.id-b.id)){const p=r.path;for(let k=0;k<p.length;k++){const a=p[k],b=k+1<p.length?p[k+1]:r.mouth,dx=b%W-a%W,dy=Math.round((b-a-dx)/W),d=DIR8.findIndex(([u,v])=>u===Math.sign(dx)&&v===Math.sign(dy));if(d>=0)m.flow[a]=(m.flow[a]&31)|d<<5}}
  // no brook on the desert's land (its flow under brook), nor one running onto it: cut back from there (ord: downstream first)
  {const B=T.brook,cut=new Uint8Array(N),bk=i=>K[i]!==T_WATER&&!(Rv[i]&3)&&(m.flow[i]&31)>=B;
    for(let k=0;k<no;k++){const i=ord[k];if(!bk(i))continue;const d=dn[i];if(dz(i)||d>=0&&K[d]!==T_WATER&&(dz(d)||cut[d]))cut[i]=1}
    for(let i=0;i<N;i++)if(cut[i])m.flow[i]=(m.flow[i]&~31)|(B-1)}
  g.work.ord=ord;g.work.dn=dn;
}
// (stage 4's check, the rivers' rules (§8.14): each never rising downstream, ends in water, water all along, its widths as made;
// and every brook (GEN_RIVER.brook) runs on into another brook or into water, never ending dry; with src (stage 5b's, once the
// woods and springs are laid), every brook's head has a source (genSourced)
function genRiverCheck(m,src){for(const r of m.rivers){const p=r.path;if(!p.length)return r.name+' is empty';if(m.kind[r.mouth]!==T_WATER)return r.name+' ends on land';
  for(let k=0;k<p.length;k++){if(m.kind[p[k]]!==T_WATER||!(m.river[p[k]]&3))return r.name+' has a dry tile';if(k&&m.elev[p[k]]>m.elev[p[k-1]])return r.name+' runs uphill'}
  if(m.elev[r.mouth]>m.elev[p[p.length-1]])return r.name+' runs uphill into its mouth'}
  // (with the massif (GEN_MOUNT: m.lab.MS) a brook may run over a cliff of the land as stage 2 left it, which the valleys clear
  // under it (genValleys brk), the massif's own never: counted a brook's; with none, as before)
  const W=m.w,H=m.h,K=m.kind,F=m.flow,MS=m.lab&&m.lab.MS,bk=i=>K[i]!==T_WATER&&(K[i]!==T_MOUNT||MS&&MS[i]!==1)&&!(m.river[i]&3)&&(F[i]&31)>=GEN_RIVER.brook;
  for(let i=0;i<W*H;i++){if(!bk(i))continue;const x=i%W,y=(i-x)/W,[dx,dy]=DIR8[F[i]>>5],u=x+dx,v=y+dy;
    if(u<0||v<0||u>=W||v>=H||K[v*W+u]!==T_WATER&&!bk(v*W+u))return 'a brook ends dry at ('+x+', '+y+')'}
  if(src)for(let i=0;i<W*H;i++)if(bk(i)&&!genFed(m,i)&&!genSourced(m,i))return 'a brook rises on open land at ('+i%W+', '+(i-i%W)/W+')';
  return null}

/* 5. forests (§8.6): density by climate (GEN_FOREST.base) x moisture x warped patches, thinning up high; banks more wooded (gallery
   forests, palms by desert rivers); open land over wood is forest; deep wood in pieces of deepN tiles and more where denser than
   deep (feat 8); sparse edges (feat 16, copses and lone trees) on open land between sparse and wood */
function* genForest(g){
  const m=g.map,W=m.w,H=m.h,N=W*H,K=m.kind,F=m.feat,T=GEN_FOREST,R=g.rng('forest',g.attempt),sa=genSalt(R),sw=genSalt(R),S=W*.06,AW=W*.02,Dn=new Float32Array(N);
  for(let y=0;y<H;y++){
    for(let x=0;x<W;x++){const i=y*W+x;if(K[i]!==T_OPEN)continue;
      let bank=false;for(const [a,b] of DIR8){const nx=x+a,ny=y+b;if(nx>=0&&ny>=0&&nx<W&&ny<H&&m.river[ny*W+nx]&3){bank=true;break}}
      const c=m.clim[i],base=c===CLIM.desert&&bank?T.base[0]:T.base[c],wx=x+(gfbm(x/S,y/S,sw,2)-.5)*4*AW,wy=y+(gfbm(x/S,y/S,sw+5,2)-.5)*4*AW;
      let d=base*T.k*(.25+.75*m.moist[i]/255)*1.2*sstep((gfbm(wx/S,wy/S,sa,4)-.3)*3)*(1-sstep((m.elev[i]-140)/60));
      if(bank)d=d*1.15+T.bank;Dn[i]=d;if(d>T.wood)K[i]=T_FOREST;else if(d>=T.sparse)F[i]|=16}
    if(g.tick())yield y/H*.8}
  const L=new Int32Array(N),size=yield* genPieces(g,L,i=>K[i]===T_FOREST);
  for(let i=0;i<N;i++)if(L[i]>=0&&size[L[i]]>=T.deepN&&Dn[i]>T.deep)F[i]|=8;
}
// (stage 9b: the glades, once the holdings, roads and camps are laid (so none of them moves for them), before the ways are charted)
function* genGladeStage(g){const m=g.map,N=m.w*m.h,L=new Int32Array(N),size=yield* genPieces(g,L,i=>m.kind[i]===T_FOREST);g.work.glades=genGlades(g,L,size)}
// (the glades (GEN_GLADE), drawn from their own stream, hold tiles from every holding and site tiles from every camp: how many)
function genGlades(g,L,size){const m=g.map,W=m.w,H=m.h,N=W*H,K=m.kind,F=m.feat,X=GEN_GLADE,R=g.rng('glade',g.attempt),salt=genSalt(R);
  // (each forest tile's distance in from the wood's edge, 4 ways)
  const D=new Int16Array(N).fill(-1),q=[];for(let i=0;i<N;i++)if(K[i]!==T_FOREST){D[i]=0;q.push(i)}
  for(let h=0;h<q.length;h++){const i=q[h],x=i%W,y=(i-x)/W;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+a,ny=y+b;if(nx<0||ny<0||nx>=W||ny>=H)continue;const j=ny*W+nx;if(D[j]<0){D[j]=D[i]+1;q.push(j)}}}
  // (never in the swamp, where no band camps, nor within brook tiles of running water)
  const wet=i=>{const x=i%W,y=(i-x)/W;for(let b=-X.brook;b<=X.brook;b++)for(let a=-X.brook;a<=X.brook;a++){const nx=x+a,ny=y+b;if(nx<0||ny<0||nx>=W||ny>=H)continue;const j=ny*W+nx;if(m.river[j]&3||(m.flow[j]&31)>=GEN_RIVER.brook)return true}return false};
  const away=[...(g.holdings||[]).map(h=>[h.tx,h.ty,X.hold]),...(g.camps||[]).map(c=>[c.tx,c.ty,X.site])],kept=(x,y)=>away.some(([a,b,r])=>(a-x)*(a-x)+(b-y)*(b-y)<r*r);
  const B0=Math.ceil(X.r[1]+X.edge),cand=[];for(let i=0;i<N;i++){const x=i%W,y=(i-x)/W;if(x>=B0&&y>=B0&&x<W-B0&&y<H-B0&&K[i]===T_FOREST&&D[i]>=X.edge&&size[L[i]]>=X.min&&m.clim[i]!==CLIM.swamp&&!wet(i)&&!kept(x,y))cand.push(i)}// (and never by the map's frame)
  for(let k=cand.length-1;k>0;k--){const j=Math.floor(R()*(k+1));[cand[k],cand[j]]=[cand[j],cand[k]]}// (in an order of their own stream's)
  const left=new Map(),at=[],cell=X.apart,near=new Map(),key=(x,y)=>Math.floor(x/cell)+','+Math.floor(y/cell);let n=0;
  for(const i of cand){const p=L[i];if(!left.has(p))left.set(p,Math.max(1,Math.round(size[p]/X.every)));if(!left.get(p))continue;const x=i%W,y=(i-x)/W;
    let ok=true;for(let b=-1;b<=1&&ok;b++)for(let a=-1;a<=1&&ok;a++)for(const [gx,gy] of near.get(key(x+a*cell,y+b*cell))||[])if((gx-x)*(gx-x)+(gy-y)*(gy-y)<X.apart*X.apart){ok=false;break}
    if(!ok)continue;left.set(p,left.get(p)-1);(m.glades||(m.glades=[])).push(i);const k=key(x,y);if(!near.has(k))near.set(k,[]);near.get(k).push([x,y]);n++;
    const r=X.r[0]+R()*(X.r[1]-X.r[0]),B=Math.ceil(r+X.ring+1);
    for(let b=-B;b<=B;b++)for(let a=-B;a<=B;a++){const tx=x+a,ty=y+b;if(tx<0||ty<0||tx>=W||ty>=H)continue;const j=ty*W+tx;if(K[j]!==T_FOREST)continue;
      const d=Math.sqrt(a*a+b*b)*(1+X.rough*(gfbm(tx/X.scale,ty/X.scale,salt,2)-.5)*2);if(d<=r){K[j]=T_OPEN;F[j]&=~24}else if(d<=r+X.ring&&(F[j]&8))F[j]&=~8}
    // (its edge tidied: a wood tile left with under thin of its 8 neighbours wood (a thin tongue, a lone tree's tile) opened too)
    for(let b=-B;b<=B;b++)for(let a=-B;a<=B;a++){const tx=x+a,ty=y+b;if(tx<1||ty<1||tx>=W-1||ty>=H-1)continue;const j=ty*W+tx;if(K[j]!==T_FOREST)continue;
      let w=0;for(const [p,q] of DIR8)if(K[(ty+q)*W+tx+p]===T_FOREST)w++;if(w<X.thin){K[j]=T_OPEN;F[j]&=~24}}}
  return n}
/* 5b. springs, ponds and oases (the owner's fifth play-test): small water of its own, lake water (feat lake, basin 0), never in a
   river's way, each listed with its middle tile i, its radius r (tiles: its water and a ring of one tile round it, the art's reeds,
   palms and green ground) and its water tiles: m.ponds [{i, r, kind, tiles}], m.oases [{i, r, big, tiles}]. None within held
   tiles of a classic holding's anchor.
   ponds (kind): hollow (grass and woods), pool (swamp), tarn (the frost, and among hills and peaks: meltwater), each in a pit
   the rivers' filling left (no lake: stage 4's pits, deep and more), at its deepest, by its kind's chance p (x 0.5 + the
   moisture), of 1 to n tiles of the pit, apart tiles (4 ways) from other water and space from another pond, the pits in an
   order by hash; oxbow: on a river's floodplain (a river 2 wide and more within 2 tiles), 2 tiles from its water and never
   beside it (8 ways), in a bend (bend river tiles in the 5 x 5 round it), by the chance p, 2 to n tiles 2-3 from it. None in the
   desert: its water is the oases'.
   spring: every brook's head (no brook running into it: GEN_RIVER.brook) has a source (genSourced: in a wood or the hills, by
   a hill, a peak or lake water, or water running into it; the owner: "small streams ending ... should go into a lake or pond");
   one on open flat land is carried up its main feeder, reach tiles at most, to one that has (their flow raised to the brook's),
   else a spring pond of one tile at its head, or (by other water or a classic anchor) the brook cut back to where another joins
   it or away.
   The land's small patches tidied (genPatchTidy) once the ponds and oxbows are laid, before the springs (they see the tidied
   woods and hills), and again after the oases */
const GEN_POND={deep:1.5,apart:4,space:12,held:8,hollow:{p:.2,n:3},pool:{p:.5,n:4},tarn:{p:.45,n:3},oxbow:{p:.35,n:4,bend:9},spring:{reach:20}};
/* oases (the owner's fifth play-test: "add oases in the desert"): no desert land farther than reach tiles (4 ways; a day's march
   there is some 88) from water (or a classic holding's anchor): while some is, an oasis near the farthest (within near tiles of
   it, apart tiles from other water), and while the desert has fewer than one an every tiles of its land, one at its farthest
   from water all the same; each where springs would rise: low ground (against its mean within 8 tiles) and old dry
   riverbeds (the flow all its rain would gather), scored low + bed x √that flow; its water 1-2 tiles (n), or by the chance big a
   large one's 3 (nBig), compact; r: its water and ring tiles round it (ring: small, big) */
const GEN_OASIS={reach:40,every:4000,near:24,apart:10,bed:.3,n:[1,2],big:.25,nBig:[3,3],ring:[2,4],max:64};
// (a brook (GEN_RIVER.brook): what the art draws, land but peaks with no river on it, its flow a brook's)
const genBrook=(m,i)=>{const t=m.kind[i];return t!==T_WATER&&t!==T_MOUNT&&!(m.river[i]&3)&&(m.flow[i]&31)>=GEN_RIVER.brook};
// (the tile next to i the way k (DIR8), or -1 off the map)
const genStep=(m,i,k)=>{const W=m.w,x=i%W+DIR8[k][0],y=(i-i%W)/W+DIR8[k][1];return x<0||y<0||x>=W||y>=m.h?-1:y*W+x};
// (a brook runs into tile i: a neighbour whose way down is i)
function genFed(m,i){for(let k=0;k<8;k++){const j=genStep(m,i,k);if(j>=0&&genBrook(m,j)&&(m.flow[j]>>5)===(k+4)%8)return true}return false}
// (tile i has a source for a brook rising there: a wood or a hill, beside (8 ways) a hill, a peak or lake water, or water runs into it)
function genSourced(m,i){const K=m.kind;if(K[i]===T_FOREST||K[i]===T_HILL)return true;
  for(let k=0;k<8;k++){const j=genStep(m,i,k);if(j<0)continue;const t=K[j];if(t===T_HILL||t===T_MOUNT||t===T_WATER&&(m.feat[j]&2||(m.flow[j]>>5)===(k+4)%8))return true}
  return false}
/* (the streams that make sense (the owner, 2026-11-15: "rework the stream system to make it make more sense"): a brook ends only in
   water (a river, a lake, the sea, a ford) or in another brook, never on dry land; once the roads and holdings are laid, each brook
   whose way down leads to neither is cut, and every brook running into it, back to their springs (so none stops at a road or in a
   field). Returns the tiles cut) */
function genDeadBrooks(m){const N=m.w*m.h,F=m.flow,K=m.kind,q=[];let n=0;
  const ends=j=>j>=0&&(genBrook(m,j)||K[j]===T_WATER||K[j]===T_FORD||(m.river[j]&3)>0);
  for(let i=0;i<N;i++)if(genBrook(m,i)&&!ends(genStep(m,i,F[i]>>5)))q.push(i);
  while(q.length){const i=q.pop();if(!genBrook(m,i))continue;F[i]=F[i]&~31|(GEN_RIVER.brook-1);n++;
    for(let k=0;k<8;k++){const j=genStep(m,i,k);if(j>=0&&genBrook(m,j)&&genStep(m,j,F[j]>>5)===i)q.push(j)}}
  return n}
// (the brook rising at i cut back, down to where another joins it or away: its flow under the brook's)
function genCutBrook(m,i){const F=m.flow;for(let c=i;c>=0&&genBrook(m,c)&&(c===i||!genFed(m,c));c=genStep(m,c,F[c]>>5))F[c]=F[c]&~31|(GEN_RIVER.brook-1)}
/* (the land's patches tidied (the owner's play-test, 2026-10-22: "there shouldn't be a 1-tile spawn of forest or any terrain"): each
   piece (4 ways) of a kind in from (open ground, wood, hills, peaks) under GEN_PATCH.min tiles taken by the kind of into bordering it
   most (into's order on a tie; a road or a ford beside it counts for open ground), from larger pieces only (or as large and later:
   no two swap), until none is left that can be, as genClimTidy gives a climate's small piece away. Never to peaks (a pass stays
   open), but with peaks a piece ringed by peaks alone (no way through it) a peak; never to water (a pond keeps its 1-4 tiles). One bordered
   by none of them (an isle) stays, and so does open ground by a road or a ford (its verge). Its marks follow: a wood's deep and
   sparse marks (feat 8, 16) off; a new hill's high ground (D41) a rise, steep where it was a peak, up to its highest neighbour,
   an old one's gone; a peak's flow under a brook's (none ran into a peak, so none ends on it). Returns the tiles moved */
const GEN_PATCH={min:4};
function* genPatchTidy(g,from,into,peaks){
  const m=g.map,W=m.w,N=W*m.h,K=m.kind,Fe=m.feat,E=m.elev,L=new Int32Array(N),o=into.indexOf(T_OPEN),ok=k=>from.includes(k)||into.includes(k)||k===T_MOUNT;let moved=0;
  for(let r=0;r<8;r++){const size=yield* genPieces(g,L,i=>ok(K[i]),(i,j)=>K[i]===K[j]),bd=new Map(),to=new Map();
    for(let i=0;i<N;i++){const p=L[i];if(p<0||size[p]>=GEN_PATCH.min||!from.includes(K[i]))continue;const x=i%W;let c=bd.get(p);if(!c)bd.set(p,c={v:into.map(()=>0),peak:0,other:0,stay:false});
      for(const j of [x>0?i-1:-1,x<W-1?i+1:-1,i>=W?i-W:-1,i+W<N?i+W:-1]){const q=j<0?-1:L[j],t=j<0?-1:K[j];if(q===p&&q>=0)continue;
        if(t===T_MOUNT){c.peak++;continue}c.other++;
        if(t===T_ROAD||t===T_FORD){if(K[i]===T_OPEN)c.stay=true;else if(o>=0)c.v[o]++;continue}
        const k=q<0?-1:into.indexOf(t);if(k>=0&&(size[q]>size[p]||size[q]===size[p]&&q>p))c.v[k]++}}
    for(const [p,c] of bd){if(c.stay)continue;let k=-1;c.v.forEach((v,j)=>{if(v&&(k<0||v>c.v[k]))k=j});if(k>=0)to.set(p,into[k]);else if(peaks&&c.peak&&!c.other)to.set(p,T_MOUNT)}
    for(let i=0;i<N;i++){const p=L[i];if(p<0||!to.has(p)||to.get(p)===K[i])continue;const was=K[i],k=K[i]=to.get(p);moved++;
      if(was===T_FOREST)Fe[i]&=~8;if(k===T_FOREST)Fe[i]&=~16;
      if(was===T_MOUNT&&(m.flow[i]&31)>=GEN_RIVER.brook)m.flow[i]=m.flow[i]&~31|(GEN_RIVER.brook-1);
      if(k!==T_HILL){m.high[i]=0;continue}
      let up=0,top=-1;for(let d=0;d<8;d++){const j=genStep(m,i,d);if(j>=0&&E[j]>top){top=E[j];up=d}}m.high[i]=(was===T_MOUNT?2:1)|up<<2}
    if(!to.size)break}
  return moved}
function* genPonds(g){
  const m=g.map,W=m.w,H=m.h,N=W*H,K=m.kind,Fe=m.feat,E=m.elev,F=m.flow,Rv=m.river,Cl=m.clim,T=GEN_POND,O=GEN_OASIS,wk=g.work,R=g.rng('ponds',g.attempt);
  // (a retry starts from the land as stage 5 left it)
  if(!wk.keep6)wk.keep6={flow:F.slice(),elev:E.slice(),high:m.high.slice(),basin:m.basin.slice(),area:m.basins.map(b=>b.area)};
  else{const k=wk.keep6;F.set(k.flow);E.set(k.elev);m.high.set(k.high);m.basin.set(k.basin);m.basins.forEach((b,j)=>{b.area=k.area[j]})}
  m.ponds=[];m.oases=[];
  const AN=g.hints?classicAnchors():[],held=(i,r)=>{const x=i%W,y=(i-x)/W;return AN.some(a=>(a.tx-x)*(a.tx-x)+(a.ty-y)*(a.ty-y)<r*r)};
  const des=i=>Cl[i]===CLIM.desert,n4=i=>{const x=i%W;return[x>0?i-1:-1,x<W-1?i+1:-1,i>=W?i-W:-1,i+W<N?i+W:-1]};
  const wet8=i=>{for(let k=0;k<8;k++){const j=genStep(m,i,k);if(j>=0&&K[j]===T_WATER)return true}return false};
  const spaced=(i,r)=>{const x=i%W,y=(i-x)/W;for(const l of [m.ponds,m.oases])for(const p of l){const u=p.i%W,v=(p.i-u)/W;if((u-x)*(u-x)+(v-y)*(v-y)<r*r)return false}return true};
  // (n tiles grown from c over tiles where ok holds, 4 ways, compact: the one most of whose 8 neighbours it holds first (never a
  // hook where a cluster fits), then the lowest key; a line of 3 or more cut to 2)
  const grow=(c,n,ok,key)=>{const ts=[c],S=new Set(ts),near=j=>{let v=0;for(let k=0;k<8;k++)if(S.has(genStep(m,j,k)))v++;return v};
    while(ts.length<n){let b=-1,bv=0;for(const i of ts)for(const j of n4(i)){if(j<0||S.has(j)||!ok(j))continue;const v=near(j);if(b<0||v>bv||v===bv&&(key(j)<key(b)||key(j)===key(b)&&j<b)){b=j;bv=v}}
      if(b<0)break;ts.push(b);S.add(b)}
    if(ts.length>2){const xs=ts.map(i=>i%W),ys=ts.map(i=>(i-i%W)/W);if(Math.max(...xs)-Math.min(...xs)+1>=ts.length||Math.max(...ys)-Math.min(...ys)+1>=ts.length)ts.length=2}
    return ts};
  // (water laid on tiles ts: lake water just under its lowest shore, no wood, out of its basin; listed in l with its ring)
  const lay=(l,o,ts,ring)=>{const S=new Set(ts),cx=o.i%W,cy=(o.i-cx)/W;let lo=255,r=0;
    for(const i of ts){for(const j of n4(i))if(j>=0&&!S.has(j)&&K[j]!==T_WATER&&E[j]<lo)lo=E[j];const dx=i%W-cx,dy=(i-i%W)/W-cy;r=Math.max(r,Math.sqrt(dx*dx+dy*dy))}
    for(const i of ts){K[i]=T_WATER;Fe[i]=Fe[i]&~(4|8|16)|2;E[i]=Math.max(65,lo-2);m.high[i]=0;const b=m.basin[i];if(b){m.basins[b-1].area--;m.basin[i]=0}}
    l.push({...o,r:Math.ceil(r)+ring,tiles:ts})};
  const Dw=new Uint16Array(N);yield* genDist(g,Dw);
  // the ponds in the pits, at each one's deepest
  {const P=wk.pit,L=new Int32Array(N),size=yield* genPieces(g,L,i=>K[i]!==T_WATER&&!des(i)&&!(Rv[i]&3)&&P[i]>=T.deep),deep=new Int32Array(size.length).fill(-1),sp=genSalt(R);
    for(let i=0;i<N;i++){const p=L[i];if(p>=0&&(deep[p]<0||P[i]>P[deep[p]]))deep[p]=i}
    const order=[...deep.keys()].sort((a,b)=>genHash(sp,deep[a])-genHash(sp,deep[b])||a-b);
    for(const p of order){const c=deep[p],kind=Cl[c]===CLIM.frost||K[c]===T_HILL||K[c]===T_MOUNT?'tarn':Cl[c]===CLIM.swamp?'pool':'hollow',k=T[kind];
      if(genHash(sp+1,c)/4294967296>=k.p*(.5+m.moist[c]/255)||Dw[c]<T.apart||held(c,T.held)||!spaced(c,T.space))continue;
      lay(m.ponds,{i:c,kind},grow(c,1+genHash(sp+2,c)%k.n,j=>L[j]===p&&Dw[j]>=T.apart,j=>-P[j]),1)}}
  if(g.tick())yield .5;
  // the oxbows: in a big river's bends, on its floodplain
  {const sp=genSalt(R),k=T.oxbow,box=(i,f)=>{const x=i%W,y=(i-x)/W;let n=0;for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++){const u=x+a,v=y+b;if(u>=0&&v>=0&&u<W&&v<H&&f(v*W+u))n++}return n};
    const on=i=>K[i]!==T_WATER&&K[i]!==T_MOUNT&&!des(i)&&Fe[i]&1&&Dw[i]>=2&&Dw[i]<=3&&!wet8(i)&&box(i,j=>(Rv[j]&3)>=2)>0,cs=[];
    for(let i=0;i<N;i++)if(on(i)&&Dw[i]===2&&box(i,j=>Rv[j]&3)>=k.bend)cs.push(i);
    cs.sort((a,b)=>genHash(sp,a)-genHash(sp,b)||a-b);
    for(const c of cs){if(genHash(sp+1,c)/4294967296>=k.p||held(c,T.held)||!spaced(c,T.space)||!on(c))continue;
      lay(m.ponds,{i:c,kind:'oxbow'},grow(c,2+genHash(sp+2,c)%(k.n-1),on,j=>genHash(sp+3,j)),1)}}
  // the land's small patches tidied (genPatchTidy), so the springs, roads and holdings see them
  const LK=[T_OPEN,T_FOREST,T_HILL,T_MOUNT],LI=[T_OPEN,T_FOREST,T_HILL];g.tidied={ponds:yield* genPatchTidy(g,LK,LI,true),graph:0,brooks:0};
  // the springs: each brook's head given a source (ponds first: one rising by a pond has it)
  {const B=GEN_RIVER.brook,feeder=c=>{let b=-1;for(let k=0;k<8;k++){const j=genStep(m,c,k);
      if(j>=0&&K[j]!==T_WATER&&K[j]!==T_MOUNT&&!(Rv[j]&3)&&!des(j)&&(F[j]>>5)===(k+4)%8&&(b<0||(F[j]&31)>(F[b]&31)||(F[j]&31)===(F[b]&31)&&j<b))b=j}return b};
    for(let i=0;i<N;i++){if(!genBrook(m,i)||genFed(m,i)||genSourced(m,i))continue;
      const ch=[];let c=i,ok=false;for(let s=0;s<T.spring.reach&&!ok;s++){c=feeder(c);if(c<0)break;ch.push(c);ok=genSourced(m,c)}
      if(ok){for(const j of ch)F[j]=F[j]&~31|B;continue}
      if(Dw[i]>=2&&!wet8(i)&&!held(i,T.held)){lay(m.ponds,{i,kind:'spring'},[i],1);continue}
      genCutBrook(m,i)}}
  if(g.tick())yield .7;
  // the oases: while desert land lies farther than reach from water, one near the farthest
  {const D=new Uint16Array(N),dl=i=>des(i)&&K[i]!==T_WATER&&K[i]!==T_MOUNT,ord=wk.ord,dn=wk.dn,Fo=new Float32Array(N),Mn=new Float32Array(N),so=genSalt(R);
    const A0=new Set(AN.map(a=>a.ty*W+a.tx));yield* genBfs(g,D,i=>K[i]===T_WATER||A0.has(i));
    for(let k=ord.length-1;k>=0;k--){const i=ord[k],d=dn[i];Fo[i]+=K[i]===T_WATER?0:.3+m.moist[i]/255;if(d>=0)Fo[d]+=Fo[i]}
    for(let i=0;i<N;i++)Mn[i]=E[i];genBlur(Mn,W,H,8);
    const sc=i=>Mn[i]-E[i]+O.bed*Math.sqrt(Fo[i]);
    const DL=[];for(let i=0;i<N;i++)if(dl(i))DL.push(i);const want=Math.floor(DL.length/O.every);
    for(let t=0;t<O.max;t++){let f=-1;for(const i of DL)if(K[i]!==T_WATER&&D[i]>O.apart*2&&(f<0||D[i]>D[f]))f=i;if(f<0||D[f]<=O.reach&&t>=want)break;
      const fx=f%W,fy=(f-fx)/W;let c=-1;
      for(let y=Math.max(1,fy-O.near);y<=Math.min(H-2,fy+O.near);y++)for(let x=Math.max(1,fx-O.near);x<=Math.min(W-2,fx+O.near);x++){const i=y*W+x;
        if((x-fx)*(x-fx)+(y-fy)*(y-fy)>O.near*O.near||!dl(i)||D[i]<O.apart||held(i,T.held))continue;if(c<0||sc(i)>sc(c))c=i}
      if(c<0)c=f;
      const big=genHash(so,c)/4294967296<O.big,nr=big?O.nBig:O.n,ts=grow(c,nr[0]+genHash(so+1,c)%(nr[1]-nr[0]+1),j=>dl(j)&&D[j]>=2,j=>E[j]);
      lay(m.oases,{i:c,big},ts,O.ring[big?1:0]);
      // (the distances again from its water)
      const q=ts.slice();for(const i of ts)D[i]=0;for(let a=0;a<q.length;a++){const i=q[a];for(const j of n4(i))if(j>=0&&D[j]>D[i]+1){D[j]=D[i]+1;q.push(j)}}
      if(g.tick())yield .8}}
  // (and those the oases' water split; a brook's head that lost its source with them cut back)
  {const n=yield* genPatchTidy(g,LK,LI,true);g.tidied.ponds+=n;if(n)for(let i=0;i<N;i++)if(genBrook(m,i)&&!genFed(m,i)&&!genSourced(m,i))genCutBrook(m,i)}
}
// 6. wild regions: Phase 4's; none yet
function* genRegions(g){g.map.region.fill(0);g.map.regions=[];yield 1}
// 10. the land stages 7-9 cut small (a clearing's ragged edge, a road, a camp) tidied again (genPatchTidy: open ground by a road
// stays, its verge); the brooks through the holdings cut back (genHoldBrooks); the mountains' mark (genMountMark); a brook whose head lost its
// source to stages 7-9 (a road or a holding's ground over its wood) cut back (genCutBrook); the way graph (router.js buildWayGraph:
// Phase 2 wave 2's), then the checksum; the result (tidied: the tiles each tidying moved, the brooks' tiles cut by the holdings)
function* genGraph(g){const m=g.map;g.tidied=g.tidied||{ponds:0,graph:0,brooks:0};g.tidied.graph=yield* genPatchTidy(g,[T_OPEN,T_FOREST,T_HILL,T_MOUNT],[T_OPEN,T_FOREST,T_HILL]);
  g.tidied.brooks=genHoldBrooks(m,g.holdings);genMountMark(g);
  for(let i=0;i<m.w*m.h;i++)if(genBrook(m,i)&&!genFed(m,i)&&!genSourced(m,i))genCutBrook(m,i);g.tidied.dead=genDeadBrooks(m);
  g.tidied.streams=genStreams(m,g.holdings);yield .3;m.graph=buildWayGraph(g);yield .5;m.sum=m.checksum(g.holdings);g.work=null;
  return{map:m,holdings:g.holdings,camps:g.camps,lords:g.lords,hamlets:g.holdings.filter(h=>!h.realm).map(h=>h.name),sacred:[],lair:null,regions:m.regions,rivers:m.rivers,crossings:m.crossings,graph:m.graph,tries:g.tries,relaxed:g.relaxed,tidied:g.tidied}}
/* the streams as one net of water (the owner, 2026-12-24: "Make it realistic streams that link to another water sources"), last of
   all, so no holding, road or camp moves for it. In turn:
   pond: a pond with no stream of its own given one, down to a stream or water at most reach tiles off;
   head: a stream rising within reach tiles under a lake or a pond led up to it;
   join: a stream passing another within reach tiles, the two yet to run apart for apart tiles and more, runs into it there (its old
     bed below dry), so none run side by side;
   least: a stream shorter than this many tiles cut, unless it comes out of water; one that joins another, side tiles.
   New beds only over open ground, woods and hills, never rising (a pond lies in a hollow: its stream may cut through ground rise of
   elev higher than it), off the roads, the desert and the holdings (hold tiles past their
   ring). Done again till it changes nothing, passes times at most (a stream led into another may leave a third too short) */
const GEN_STREAM={passes:4,pond:14,rise:6,head:5,join:3,apart:7,least:7,side:4,hold:3};
function genStreams(m,Hd){const n={ponds:0,heads:0,joins:0,cut:0};for(let k=0;k<GEN_STREAM.passes;k++){const d=genStreamPass(m,Hd);let c=0;for(const q in d){n[q]+=d[q];c+=d[q]}if(!c)break}return n}
function genStreamPass(m,Hd){const W=m.w,N=W*m.h,F=m.flow,K=m.kind,E=m.elev,T=GEN_STREAM,B=GEN_RIVER.brook,n={ponds:0,heads:0,joins:0,cut:0};
  const down=i=>genStep(m,i,F[i]>>5),lake=i=>K[i]===T_WATER&&(m.feat[i]&2)>0,wet=i=>K[i]===T_WATER||(m.river[i]&3)>0,held=new Uint8Array(N);
  for(const h of Hd){const r=HOLDING_TYPES[h.kind].ring+T.hold;for(let y=h.ty-1-r;y<=h.ty-1+r;y++)for(let x=h.tx-r;x<=h.tx+r;x++)if(m.has(x,y)&&(x-h.tx)*(x-h.tx)+(y-h.ty+1)*(y-h.ty+1)<=r*r)held[y*W+x]=1}
  const free=i=>(K[i]===T_OPEN||K[i]===T_FOREST||K[i]===T_HILL)&&!held[i]&&!genBrook(m,i)&&!(m.river[i]&3)&&m.clim[i]!==CLIM.desert;
  // (the shortest way over free ground from tile a to one that is a goal, reach steps at most, falling all the way (up: rising; cut: through ground
  //  this much higher than a): its tiles, both ends in; null: none)
  const way=(a,goal,reach,up,cut=0)=>{const from=new Map([[a,-1]]);let q=[a];
    for(let s=0;s<reach&&q.length;s++){const o=[];for(const i of q)for(let k=0;k<8;k++){const j=genStep(m,i,k);if(j<0||from.has(j)||(up?E[j]<E[i]:cut?E[j]>E[a]+(goal(j)?0:cut):E[j]>E[i]))continue;
        if(goal(j)){const p=[j];for(let c=i;c>=0;c=from.get(c))p.push(c);return p.reverse()}
        if(free(j)){from.set(j,i);o.push(j)}}q=o}
    return null};
  // (a bed laid down the way p, from its first tile that is no water to the one before its last)
  const lay=(p,f)=>{const dir=(a,b)=>DIR8.findIndex((_,k)=>genStep(m,a,k)===b);for(let k=0;k+1<p.length;k++)if(!wet(p[k]))F[p[k]]=dir(p[k],p[k+1])<<5|Math.max(f,genBrook(m,p[k])?F[p[k]]&31:0)};
  const dry=c=>{while(c>=0&&genBrook(m,c)&&!genFed(m,c)){const d=down(c);F[c]=F[c]&~31|(B-1);n.cut++;c=d}};
  const by=(i,f)=>{for(let k=0;k<8;k++){const j=genStep(m,i,k);if(j>=0&&f(j))return true}return false};
  for(const p of m.ponds){const S=new Set(p.tiles);if(p.tiles.some(i=>by(i,j=>!S.has(j)&&(genBrook(m,j)||wet(j)))))continue;
    let best=null;for(const i of p.tiles){const w=way(i,j=>!S.has(j)&&(genBrook(m,j)||wet(j)),T.pond,false,T.rise);if(w&&w.length>2&&(!best||w.length<best.length))best=w}
    if(best){lay(best,B);n.ponds++}}
  const heads=()=>{const l=[];for(let i=0;i<N;i++)if(genBrook(m,i)&&!genFed(m,i))l.push(i);return l};
  for(const h of heads()){if(by(h,lake))continue;const w=way(h,lake,T.head,true);if(w){lay(w.reverse(),B);n.heads++}}
  for(const h of heads()){const line=[];for(let c=h;c>=0&&genBrook(m,c);c=down(c))line.push(c);const at=new Map(line.map((c,k)=>[c,k]));
    // (how far j runs before it meets the line or its water: the line's own index there, or its end)
    const meets=j=>{let s=0;while(j>=0&&genBrook(m,j)&&!at.has(j)){j=down(j);s++}return [s,at.has(j)?at.get(j):line.length]};
    for(let k=2;k<line.length-T.apart;k++){const i=line[k],w=way(i,j=>genBrook(m,j)&&!at.has(j)&&(F[j]&31)>=(F[i]&31)&&(([s,e])=>s>=T.apart&&e-k>=T.apart)(meets(j)),T.join);
      if(!w)continue;const old=down(i);lay(w,F[i]&31);dry(old);n.joins++;break}}
  for(let r=0;r<4;r++){let c=0;for(const h of heads()){if(by(h,lake))continue;let s=1,i=h;for(let d=down(i);d>=0&&genBrook(m,d)&&s<T.least;d=down(d)){let f=0;for(let k=0;k<8;k++){const j=genStep(m,d,k);if(j>=0&&genBrook(m,j)&&down(j)===d)f++}if(f>1){s=s<T.side?0:T.least;break}s++}
      if(s<T.least){genCutBrook(m,h);c++}}
    n.cut+=c;if(!c)break}
  for(let i=0;i<N;i++)if(genBrook(m,i)&&!genFed(m,i)&&!genSourced(m,i))genCutBrook(m,i);genDeadBrooks(m);
  return n}
/* (the brooks through the holdings (the owner's play-test, 2026-10-22: "small streams should not cross a holding or an estate"):
   each brook tile within a holding's ring and GEN_HOLD_BROOK.margin more (HOLDING_TYPES' ring, from the middle of its centre's
   front, as lots.js lays its houses) cut, and with it every brook upstream of it, back to their springs outside: its line ends
   before the town; what ran on below it rises again past the town only where it has a source, else is cut back to where another
   brook joins it (genGraph's pass after). Rivers (water) are left: a town stands on its river. Returns the tiles cut) */
const GEN_HOLD_BROOK={margin:1};
function genHoldBrooks(m,Hd){const W=m.w,F=m.flow,cut=new Uint8Array(W*m.h),q=[];
  for(const h of Hd){const r=HOLDING_TYPES[h.kind].ring+GEN_HOLD_BROOK.margin;
    for(let y=h.ty-1-r;y<=h.ty-1+r;y++)for(let x=h.tx-r;x<=h.tx+r;x++){const i=y*W+x;if(m.has(x,y)&&(x-h.tx)*(x-h.tx)+(y-h.ty+1)*(y-h.ty+1)<=r*r&&!cut[i]&&genBrook(m,i)){cut[i]=1;q.push(i)}}}
  for(let a=0;a<q.length;a++){const i=q[a];for(let k=0;k<8;k++){const j=genStep(m,i,k);if(j>=0&&!cut[j]&&genBrook(m,j)&&(F[j]>>5)===(k+4)%8){cut[j]=1;q.push(j)}}}
  for(const i of q)F[i]=F[i]&~31|(GEN_RIVER.brook-1);
  return q.length}

/* ---------- the quick sketch (§4.3): a coarse world for comparison with the full generator, in tens of ms at any size.
   A WorldMap of GEN_SKETCH.n cells across (k tiles a cell), each cell taken at its middle tile point.
   Real at those points: the land (stage 1's field and stream, labCoast, cut at its share), the lab's land (stage 2's labTerrain
   and labField on the cells, its own draws), the climates' temperature and moisture noise (stage 3's salts and cuts) and the
   forests' patches (stage 5's). Approximate: the kinds (by the cells' heights and falls), the rivers (a coarse drainage,
   as much river as stage 4's share of the land asks), the holdings (each people's liking on the coarse land, worldplace.js
   placeSuit: the capitals apart and balanced, then each realm's in turn, as stage 7). No classic hints: the screen shows the
   classic world itself. Its result: {map (kind, clim, temp, moist, elev, river (its width), feat (2 a lake)), k, holdings ({tx,
   ty} a cell, realm, kind), rivers (how many of 30 tiles or more reach water), land (its share), ms} ---------- */
const GEN_SKETCH={n:256,rangeR:40,river:30};
function genSketch(settings){
  const t0=performance.now(),s=normSettings(settings),n=seedNum(s.seed),W=s.w,H=s.h,k=Math.max(1,W/GEN_SKETCH.n),cw=Math.round(W/k),ch=Math.round(H/k),N=cw*ch;
  const m=new WorldMap(cw,ch,s.seed),K=m.kind,E=m.elev,X=i=>(i%cw+.5)*k,Y=i=>((i-i%cw)/cw+.5)*k,run=it=>{let r;while(!(r=it.next()).done);return r.value};
  const g={s,map:m,tick:()=>false},far=is=>{const D=run(genFar(g,is,255));for(let i=0;i<N;i++)D[i]=Math.min(255,Math.round(D[i]*k));return D};
  m.settings=s;m.seedNum=n;
  // the land: stage 1's field at each cell, cut at its share; water off the rim's a lake
  {const LF=labCoast(s,W,H,genRng(n,'land',0)),V=new Float32Array(N);for(let i=0;i<N;i++)V[i]=LF.at(X(i),Y(i));
    const cut=V.slice().sort()[Math.min(N-1,Math.floor((1-LF.want)*N))];
    for(let i=0;i<N;i++){const x=i%cw,y=(i-x)/cw;K[i]=!x||!y||x===cw-1||y===ch-1||V[i]<cut?T_WATER:T_OPEN}
    const L=new Int32Array(N);run(genPieces(g,L,i=>K[i]===T_WATER));for(let i=0;i<N;i++)if(L[i]>0)m.feat[i]=2}
  let land=0;for(let i=0;i<N;i++)if(K[i]!==T_WATER)land++;
  // the height: the lab's land (stage 2's labTerrain and labField) on the cells; a mountain where the shelves stand high, a hill by
  // its height or the fall to the cells round it
  const at=(x,y)=>Math.min(ch-1,Math.max(0,Math.floor(y/k)))*cw+Math.min(cw-1,Math.max(0,Math.floor(x/k)));
  const D=far(i=>K[i]===T_WATER),LG=labTerrain(s,genRng(n,'elev',0),cw,ch,k,K,D),lf=labField(LG,cw,ch,k,n),Ef=new Float32Array(N),Rg=LG.M,CS=LAB_GEN.cls;
  for(let i=0;i<N;i++)Ef[i]=K[i]===T_WATER?60:64+Math.max(LAB_GEN.floor,lf(X(i)*32,Y(i)*32))*GEN_RELIEF.per;
  for(let i=0;i<N;i++){if(K[i]===T_WATER){E[i]=60;continue}const x=i%cw,y=(i-x)/cw,e=Ef[i];let hi=e,lo=e;
    for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const nx=x+a,ny=y+b;if(nx<0||ny<0||nx>=cw||ny>=ch)continue;const v=Ef[ny*cw+nx];if(v>hi)hi=v;if(v<lo)lo=v}
    const l=(e-64)/GEN_RELIEF.per,gr=(hi-lo)/GEN_RELIEF.per/(k*32);E[i]=Math.max(65,Math.min(255,Math.round(e)));
    K[i]=(GEN_MOUNT.on?LG.RM[i]>GEN_MOUNT.rm&&l>=GEN_MOUNT.line+(GEN_MOUNT.shift[s.mountains]||0):Rg[i]>4&&l>=9)||gr>=CS.cliff?T_MOUNT:l>=GEN_RELIEF.hill[1]||gr>=CS.steep||gr>=CS.slope&&l>=GEN_RELIEF.hill[0]?T_HILL:T_OPEN}
  // the climates: stage 3's wind, noise and cuts, on the cells (a wind's gain and loss over k tiles a cell, its blur 6 tiles)
  const C=GEN_CLIMATE,RC=genRng(n,'climate',0),st=genSalt(RC),sm=genSalt(RC),sw=genSalt(RC),sx=genSalt(RC),Tf=new Float32Array(N),Mf=new Float32Array(N);
  const dt={cold:-.08,temperate:0,warm:.08}[s.climate],dm={dry:-.08,normal:0,wet:.08}[s.rivers],S=W*.15,AW=W*.04,br=Math.max(1,Math.round(6/k));
  for(let y=0;y<ch;y++){let h=1;for(let x=0;x<cw;x++){const i=y*cw+x;if(K[i]===T_WATER){h+=(1-h)*Math.min(1,.12*k);Mf[i]=h*.55;continue}
    const up=x?Math.max(0,E[i]-E[i-1]):0;Mf[i]=h*(.5+up/k*.05);h=Math.max(0,h-h*Math.min(1,.0045*k+up*.012))}}
  for(let r=0;r<2;r++)genBlur(Mf,cw,ch,br);
  for(let i=0;i<N;i++){const x=X(i),y=Y(i),wx=x+(gfbm(x/S,y/S,sw,2)-.5)*4*AW,wy=y+(gfbm(x/S,y/S,sx,2)-.5)*4*AW,el=Math.max(0,E[i]-64)/191;
    Tf[i]=.06+.88*wy/(H-1)+(gfbm(wx/S,wy/S,st,3)-.5)*.48-.35*el+dt;Mf[i]+=.22*(1-Math.min(D[i],18)/18)+(gfbm(wx/S,wy/S,sm,3)-.5)*.6+dm}
  {const pass=(want,lo,hi,score,ok)=>{const a=new Float32Array(land);let c=0;for(let i=0;i<N;i++)if(K[i]!==T_WATER&&ok(i))a[c++]=score(i);return genCut(a.subarray(0,c),land,want,lo,hi)};
    const Lw=new Float64Array(N),cell=r=>Math.max(1,Math.round(r/k));for(let i=0;i<N;i++)Lw[i]=1-Math.min(1,Math.max(0,E[i]-64)/50);
    for(let r=0;r<C.blur.n;r++)genBlur(Tf,cw,ch,cell(C.blur.r));for(let r=0;r<C.blur.low[1];r++)genBlur(Lw,cw,ch,cell(C.blur.low[0]));
    const fs=i=>-Tf[i],ds=i=>Tf[i]-C.desert.dry*Mf[i],ss=i=>Mf[i]*(1-C.swamp.low)+Lw[i]*C.swamp.low;
    const cf=pass(-C.frost.at,C.frost.lo,C.frost.hi,fs,()=>true),cd=pass(C.desert.at,C.desert.lo,C.desert.hi,ds,i=>fs(i)<=cf),tw=-cf+C.swamp.warm,cs=pass(C.swamp.at,C.swamp.lo,C.swamp.hi,ss,i=>fs(i)<=cf&&ds(i)<=cd&&Tf[i]>tw);
    for(let i=0;i<N;i++){m.temp[i]=Math.max(0,Math.min(255,Math.round(Tf[i]*255)));m.moist[i]=Math.max(0,Math.min(255,Math.round(Mf[i]*255)));
      m.clim[i]=fs(i)>cf?CLIM.frost:ds(i)>cd?CLIM.desert:Tf[i]>tw&&ss(i)>cs?CLIM.swamp:CLIM.grass}}
  let rivers=0;
  // the rivers: the cells' pits filled from the water, each draining to its lowest neighbour, rain (moisture) gathered down; river
  // where the flow is in the top share of the land stage 4 makes river (one tile wide in a cell of k), wider by its flow
  {const Z=new Float64Array(N);for(let i=0;i<N;i++)Z[i]=Ef[i];const ord=run(genFlood(g,Z,i=>K[i]===T_WATER,0,1)),dn=new Int32Array(N).fill(-1),fl=new Float32Array(N),ln=new Float32Array(N);
    for(let i=0;i<N;i++){if(K[i]===T_WATER)continue;const x=i%cw,y=(i-x)/cw;let lo=Z[i];
      for(const [a,b] of DIR8){const nx=x+a,ny=y+b;if(nx<0||ny<0||nx>=cw||ny>=ch)continue;const j=ny*cw+nx;if(Z[j]<lo){lo=Z[j];dn[i]=j}}}
    for(let i=0;i<N;i++)fl[i]=K[i]===T_WATER?0:.2+Mf[i];
    for(let q=ord.length-1;q>=0;q--){const i=ord[q],j=dn[i];if(j>=0){fl[j]+=fl[i];ln[j]=Math.max(ln[j],ln[i]+k)}}
    const RV=GEN_RIVER,want=Math.max(1,Math.round(land*RV.share*{dry:.6,normal:1,wet:1.5}[s.rivers]/k)),f=[];for(let i=0;i<N;i++)if(K[i]!==T_WATER)f.push(fl[i]);
    f.sort((a,b)=>b-a);const cut=f[Math.min(f.length-1,want)]||Infinity;
    for(let i=0;i<N;i++){if(K[i]===T_WATER||fl[i]<cut)continue;m.river[i]=fl[i]>=cut*RV.river*RV.river?3:fl[i]>=cut*RV.river?2:1;if(dn[i]>=0&&K[dn[i]]===T_WATER&&ln[i]>=GEN_SKETCH.river)rivers++}}
  // the forests: stage 5's patches over the climates and moisture, thinning up high
  {const TF=GEN_FOREST,RF=genRng(n,'forest',0),sa=genSalt(RF),sw5=genSalt(RF),S5=W*.06,AW5=W*.02;
    for(let i=0;i<N;i++){if(K[i]!==T_OPEN||m.river[i])continue;const x=X(i),y=Y(i),wx=x+(gfbm(x/S5,y/S5,sw5,2)-.5)*4*AW5,wy=y+(gfbm(x/S5,y/S5,sw5+5,2)-.5)*4*AW5;
      const d=TF.base[m.clim[i]]*TF.k*(.25+.75*m.moist[i]/255)*1.2*sstep((gfbm(wx/S5,wy/S5,sa,4)-.3)*3)*(1-sstep((E[i]-140)/60));if(d>TF.wood)K[i]=T_FOREST}}
  // the holdings: each people's liking (placeSuit, on distances in tiles); the capitals the best of 200 draws apart and balanced,
  // (nearer while none are, as stage 7), then the realms in turn, a holding each within reach (rc) of its own, spaced and liking
  // room as stage 7 does
  const F={dW:far(i=>K[i]===T_WATER),dR:far(i=>m.river[i]>0),dN:far(i=>m.river[i]>1),dM:far(i=>K[i]===T_MOUNT),dF:far(i=>K[i]===T_FOREST)};F.dH=F.dW;// (the coarse water all a harbour's)
  const RH=genRng(n,'holdings',0),d2=(i,j)=>(X(i)-X(j))*(X(i)-X(j))+(Y(i)-Y(j))*(Y(i)-Y(j)),gap0=PLACE.cap*Math.sqrt(W*W+H*H),P=[];
  const site=i=>{const x=i%cw,y=(i-x)/cw;return x>=2&&y>=2&&x<cw-2&&y<ch-2&&K[i]!==T_WATER&&K[i]!==T_MOUNT},cand={};
  for(const f of PLACE_REALMS){const p=PLACE_PEOPLE[f],L=[];for(let i=0;i<N;i++)if(!(i%2)&&!(((i-i%cw)/cw)%2)&&site(i))L.push([placeSuit(m,F,p,i),i]);L.sort((a,b)=>b[0]-a[0]||a[1]-b[1]);
    const top=cand[f]=[];for(const c of L){if(top.length>=48)break;if(top.every(o=>d2(o[1],c[1])>=576))top.push(c)}}
  const worth=pk=>PLACE_REALMS.reduce((a,f)=>a+pk[f][0],0)-3*Math.max(0,placeSkew(PLACE_REALMS.map(f=>pk[f][1]),d2)-PLACE.skew*.8);
  let best=null,gap=gap0;
  for(;;){for(let t=0;t<200;t++){const ord=PLACE_REALMS.slice(),pick={};let ok=true;for(let q=ord.length-1;q>0;q--){const j=Math.floor(RH()*(q+1));[ord[q],ord[j]]=[ord[j],ord[q]]}
    for(const f of ord){const L=cand[f];let got=null;for(let u=0;u<16&&!got&&L.length;u++){const c=L[Math.floor(RH()*RH()*L.length)];if(Object.values(pick).every(o=>d2(o[1],c[1])>=gap*gap))got=c}if(!got){ok=false;break}pick[f]=got}
    if(ok){const v=worth(pick);if(!best||v>best.v)best={v,pick}}}
    if(best||gap*.9<gap0*PLACE.capMin)break;gap*=.9}
  for(const f of PLACE_REALMS){const c=best?best.pick[f]:cand[f][0];if(c)P.push({f,kind:'city',i:c[1]})}
  const WK=PLACE_WIDE.most,quota=placeQuota(s.holdings),left={},rc=PLACE.reach*WK*Math.max(1,Math.sqrt(land*k*k/s.holdings)/PLACE.space),rk=rc/(PLACE.reach*WK);// (the sketch: at the widest, PLACE_WIDE)
  for(const f of PLACE_REALMS)left[f]=placeKinds(f,quota[f]);
  for(let more=true;more;){more=false;
    for(const f of PLACE_REALMS){if(!left[f].length)continue;more=true;const kind=left[f].shift(),own=P.filter(h=>h.f===f);if(!own.length)continue;const p=PLACE_PEOPLE[f];let top=null;
      for(let u=0;u<60;u++){const b=own[Math.floor(RH()*own.length)].i,dx=RH()*(2*rc+1)-rc,dy=RH()*(2*rc+1)-rc,dd=dx*dx+dy*dy;if(dd>rc*rc||dd<144)continue;
        const x=X(b)+dx,y=Y(b)+dy;if(x<0||y<0||x>=W||y>=H)continue;const i=at(x,y);if(!site(i))continue;let nd=Infinity,nk=null,mine=false,bad=false;
        for(const h of P){const e=d2(h.i,i),gp=h.kind==='city'&&kind==='city'?gap:placeGap(h.kind,kind,WK);if(e<gp*gp){bad=true;break}if(e<nd){nd=e;nk=h.kind;mine=h.f===f}}
        if(bad||!mine)continue;const v=placeSuit(m,F,p,i)-PLACE.pull*Math.sqrt(d2(own[0].i,i))/100+PLACE.room[0]*Math.min(1,(Math.sqrt(nd)-placeGap(nk,kind,WK))/(PLACE.room[1]*rk))+RH()*.15;if(!top||v>top.v)top={v,i}}
      if(top)P.push({f,kind,i:top.i})}}
  return{map:m,k,holdings:P.map(h=>({tx:h.i%cw,ty:(h.i-h.i%cw)/cw,realm:h.f,kind:h.kind})),rivers,land:land/N,ms:performance.now()-t0}}
