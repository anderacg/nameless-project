'use strict';
/* ---------- the world, painted in detail, a chunk at a time ---------- */
// The world map is painted in chunks of CHUNK px (512: 32 × 32 tiles), never as one canvas (a big map's would pass what a browser
// allows). A chunk: ground per pixel (each climate's colors in soft light and dark patches, fine speckle, the climates' edges blended by
// their covers (the frost's snow, the swamp's wet and the desert's dry ground laid over the grass, thinning out in patches: coverOf,
// landRGB), water shading from shallows to deep), the
// camps' and estates' trampled ground, the land's nature (engine/
// worldnature.js: woods, hills, mountain ranges and small things), then beaches and ice rims, roads that join their neighbors,
// bridges and ore veins. Each chunk is exactly the whole map's picture there (no seams): it is painted over a window PX.WN_APRON px
// larger, kept to the chunk, and whatever stands across its edge (a tree, a range, a road) is painted into every chunk it touches.
// worldArtPlan(): what the chunks share, made from the map and its holdings as they stand and kept until WorldArt.invalidate().
// WorldArt keeps the chunks near you (an LRU), paints those in view at once and those ahead a few ms a frame, and blits them.
// drawEnv adds what moves.
const GROUND_RGB={grass:[[70,110,50],[84,126,58],[104,146,70]],frost:[[192,203,218],[214,222,232],[238,243,249]],desert:[[196,162,88],[214,182,104],[232,204,132]],swamp:[[58,72,42],[72,88,52],[90,106,62]]};
const WATER_RGB={grass:[[96,150,204],[58,104,166],[36,70,126]],frost:[[184,212,232],[150,184,212],[124,160,196]],desert:[[96,156,196],[58,112,164],[38,80,134]],swamp:[[104,138,146],[74,110,126],[50,82,104]]};// (swamp: a lighter peat blue, the owner's pick 2026-10-22, tests/visual/swampwater.js C; was [[84,112,88],[64,90,72],[48,70,56]])
// the frost blended (doc/WORLD_DESIGN.md §15 Phase 3, snowCover, landRGB): the frost's tiles counted over r tiles each way; how
// cold below the frost line, temp (WM.temp) a step of 1; its height past elev (WM.elev), high a step of 1; the other covers (coverOf,
// the desert's and the swamp's): a hill's and a mountain's (hill); the ground under the snow dulled toward tundra (dull: how fast with the cover); the
// snow's edge, soft over edge of its noise, its rim a pale shade
const FROST={r:3,temp:12,elev:150,high:200,hill:[.1,.2],dull:1.2,edge:.035,tundra:[[118,126,106],[134,142,120],[156,162,140]],rim:[170,184,204]};
// the swamp's and the desert's edges blended as the frost's (the owner's third play-test, 2026-10-22: no blocks between climates;
// coverOf, landRGB): each climate's tiles counted over r tiles each way; the grass under its cover leaning toward under (wetter and
// darker by the swamp, yellowing by the desert) by dull; its own ground laid over in patches (their noise over sc px, two octaves),
// soft over edge, each patch's rim a shade (the swamp's moss, the desert's pale dust)
const COVER={desert:{r:3,dull:1.4,edge:.045,sc:[8,3],seed:34,under:[[126,124,56],[148,142,66],[176,164,84]],rim:[180,160,94]},
  swamp:{r:3,dull:1.25,edge:.09,sc:[5,2],seed:37,under:[[54,86,40],[66,100,46],[84,118,56]],rim:[80,106,46]}};
const SHORE={grass:['#d6c48c','#b8a46e'],frost:['#f4f8fc','#c8d8e8'],desert:['#ecd49a','#c8ac70'],swamp:['#6a6040','#504830']};
const hs=(x,y,s)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(s,1274126177);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const mixc=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
// CLEAR: a bit a map pixel (PX.TileMask: a byte a tile, bits only for a tile part clear), set where nothing may stand: roads and
// their margins, holdings and their yards, camps and estate plots. Trees, hills, peaks and small things are only painted where they
// touch none of it. The plan's (null until it is made; isClear makes it)
let CLEAR=null;
const isClear=(x,y)=>{x|=0;y|=0;return WorldArt.ensure().clear.at(x,y)===1};
const hex=c=>'#'+c.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
// what the land's nature painted (worldnature.js: its counts over the whole picture, WorldArt.whole), and where (tests set
// NATURE_TOUCH to a byte a map pixel before painting)
let NATURE=null,NATURE_TOUCH=null;
const CHUNK=512;
const DIRT={grass:[150,128,84],frost:[176,170,158],desert:[200,170,112],swamp:[104,92,64]};
const ROADC={grass:['#8a7448','#b89b62','#cdb47e'],frost:['#8e8a80','#b8b2a6','#d4cfc4'],desert:['#a8884c','#c9a868','#dcc084'],swamp:['#5a4a34','#7a6a48','#8e7e5a']};
const clAt=(x,y)=>CLIMS[climate[Math.max(0,Math.min(MH-1,y))*MW+Math.max(0,Math.min(MW-1,x))]];
const mkcv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d', { willReadFrequently: true }).imageSmoothingEnabled=false;return c};

// the plan: the clear ground; the water's depth (tiles from the nearest land, up to 4; 9 deeper); the trampled patches (camps, the
// timber and ore estates), in order; the holdings' tiles (roads lead into them) and the road tiles shifted to their gates; the
// climates' covers (coverOf: the desert's, the swamp's and the frost's snow, snowCover); the land's nature's (PX.worldNaturePlan)
function worldArtPlan(){
  const clear=new PX.TileMask(MW,MH,TILE),mark=(x,y,w,h)=>clear.fill(x|0,y|0,w,h);
  // (a round patch kept clear, never a square: rows of a rounded box rx x ry round (cx, cy), its rim ragged by a pixel or two)
  const blob=(cx,cy,rx,ry)=>{for(let dy=-ry;dy<=ry;dy++){const a=Math.abs(dy)/ry,w=Math.round(rx*Math.pow(Math.max(0,1-a*a*a*a),1/4)-hs(cx+dy*7,cy+dy,23)*2);if(w>0)clear.fill(Math.round(cx-w),Math.round(cy+dy),2*w+1,1)}};
  // (the moats' water as still water, its depth as a pond's: world/townwalls.js TownWall.moats)
  const mo=typeof TownWall!=='undefined'&&TOWNS.length?TownWall.moats():null,MA=mo&&mo.at,wet=i=>tiles[i]===T_WATER||!!MA&&MA[i]===1;
  const dep=new Uint8Array(MW*MH);for(let i=0;i<MW*MH;i++)dep[i]=wet(i)?9:0;
  for(let pass=1;pass<=4;pass++)for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const i=y*MW+x;if(dep[i]!==9)continue;
    for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+a,ny=y+b;if(nx<0||ny<0||nx>=MW||ny>=MH)continue;const n=dep[ny*MW+nx];if(n===pass-1&&(pass>1||!wet(ny*MW+nx))){dep[i]=pass;break}}}
  // (a moat no deeper than a pond's shallows by its bank: none of a lake's deep middle)
  if(MA)for(let i=0;i<MW*MH;i++)if(MA[i]===1&&tiles[i]!==T_WATER)dep[i]=Math.min(dep[i],2);
  // nothing grows under a holding's buildings and fields (lots.js), at its gate, in a camp or on an estate's plots
  const tramples=[];
  for(const t of TOWNS){mark(t.tx*TILE,t.ty*TILE,TILE,TILE);blob(t.x,t.y-2,14,14);// its gate, where you arrive
    for(const l of t.lots||[]){const N=l.n*TILE,r=Math.round(N*.56+5);mark(l.x*TILE,l.y*TILE,N,N);blob((l.x+l.n/2)*TILE,(l.y+l.n/2)*TILE,r,r);for(const [x,y] of l.plots||[])mark(x*TILE,y*TILE,TILE,TILE)}}
  // (nor along a holding's walls or fence: their line and a tile either side, so they stand clear of the woods, world/townwalls.js)
  for(const t of TOWNS)TownWall.clearOf(t,mark);
  // (where the walls' pictures stand: nothing of the land's nature is put with its picture over one, TownWall.picOf)
  const wall=new PX.TileMask(MW,MH,TILE);for(const t of TOWNS)TownWall.picOf(t,(x,y,w,h)=>wall.fill(x|0,y|0,w,h));
  for(const c of CAMP_SPOTS){tramples.push([c.x+8,c.y+4,14,7,.5]);blob(c.x+8,c.y-8,34,34)}
  // (a hideout's ground (world/sites.js Hideout layout, LAIR_SPREAD): its yard round its stockade, each place's, the paths out to them
  //  worn; nothing grows on them)
  if(typeof W!=='undefined')for(const s of W.sites||[]){if(!(s instanceof Hideout))continue;const L=s.layout();if(!L.length)continue;const SP=LAIR_SPREAD,cx=s.x+8,cy=s.y-24;
    tramples.push([cx,cy,SP.yard.r[0],SP.yard.r[1],SP.yard.amt]);blob(cx,cy,SP.yard.clear[0],SP.yard.clear[1]);
    for(const q of L){const qx=q.x,qy=q.y-8,n=Math.max(1,Math.round(Math.hypot(qx-cx,qy-cy)/SP.path.step));tramples.push([qx,qy,SP.place.r[0],SP.place.r[1],SP.place.amt]);blob(qx,qy,SP.place.clear[0],SP.place.clear[1]);
      for(let i=1;i<n;i++){const x=Math.round(cx+(qx-cx)*i/n),y=Math.round(cy+(qy-cy)*i/n);tramples.push([x,y,SP.path.r,SP.path.r,SP.path.amt]);blob(x,y,SP.path.r+1,SP.path.r+1)}}}
  for(const t of TOWNS){const sp=bldSpots(t);for(const k in sp){const p=sp[k];if(k==='lumber'||k==='mine')tramples.push([p.x,p.y+3,9,5,.4])}}
  const P={clear,wall,dep,tramples,mo};
  P.cover={desert:coverOf('desert'),swamp:coverOf('swamp'),frost:snowCover()};P.snow=P.cover.frost;
  // (the roads' bands and a margin kept clear along their lines, before the land's nature; a ford's track kept clear too, from bank
  //  to bank and up each bank: fordTrack)
  artGenPlan(P,mark,true);{const F=GENART.ford,hw=Math.ceil(F.tw)+2;for(const [ax,ay,bx,by] of P.fords){const L=Math.hypot(bx-ax,by-ay),ux=(bx-ax)/L,uy=(by-ay)/L;
    for(let s=-F.run;s<=L+F.run;s+=2)mark(Math.round(ax+ux*s)-hw,Math.round(ay+uy*s)-hw,2*hw+1,2*hw+1)}}
  // (each lot on its yard of worn earth, the land's dirt, a little wider than it (LOT_STREET.yard), under its model's own yard)
  {const Y=LOT_STREET.yard,F=[[0,1],[-1,0],[0,-1],[1,0]];for(const t of TOWNS)for(const l of t.lots||[]){const N=l.n*TILE,r=N/2+Y.pad,f=F[((l.yaw|0)>>1)&3];
    tramples.push([Math.round((l.x+l.n/2)*TILE+f[0]*Y.lean),Math.round((l.y+l.n/2)*TILE+f[1]*Y.lean),Math.round(r),Math.round(r*.9),Y.amt])}}
  // (its heart, the open ground before its gate (lots.js LOT_HEART): kept clear; a yard's and a market's worn to earth, a green's left grass)
  for(const t of TOWNS){const h=heartBox(t);if(!h)continue;const [wr,amt]=GENART.heart[h.k]||GENART.heart.yard;mark(h.x*TILE,h.y*TILE,h.w*TILE,h.h*TILE);
    if(amt)tramples.push([Math.round((h.x+h.w/2)*TILE),Math.round((h.y+h.h/2)*TILE),Math.round(h.w*TILE/2*wr),Math.round(h.h*TILE/2*wr),amt]);
    /* (a planned castle's ways (world/castleplan.js CastlePlan#lay ways; doc/CASTLE_LAYOUT_DESIGN.md step 4, "the bent way painted"): from its
       gatehouse in to its court, from its court through its ward's gate to its keep's door, a tile at a time, kept clear and worn
       as its court is (CASTLE_PLANS.inner way: its reach, px, and how much)) */
    const cp=CASTLE_PLANS.inner&&CASTLE_PLANS.inner.on?CastlePlan.of(t):null;
    if(cp&&cp.wgate)for(const v of cp.ways){const x=v%MW,y=(v-x)/MW,[r,a]=CASTLE_PLANS.inner.way;mark(x*TILE,y*TILE,TILE,TILE);tramples.push([Math.round((x+.5)*TILE),Math.round((y+.5)*TILE),r,r,a])}}
  // (the lanes from its doors to the road as drawn, worn into the ground and kept clear, lots.js lotLanes)
  {const L=LOT_STREET.lane,near=(x,y)=>artRoadNear(P,x,y);for(const t of TOWNS)for(const p of lotLanes(t,near))for(let j=1;j<p.length;j++){const [ax,ay]=p[j-1],[bx,by]=p[j],n=Math.max(1,Math.ceil(Math.hypot(bx-ax,by-ay)/L.step));
    for(let s=0;s<n;s++){const x=Math.round(ax+(bx-ax)*s/n),y=Math.round(ay+(by-ay)*s/n);tramples.push([x,y,L.r,L.r,L.amt]);blob(x,y,5,5)}}}
  // (its brooks, the water as drawn, the trees' ecotone, the roads through woods and every road's band (a
  //  road's tile its own: the lanes, brooks beside roads), the oases and ponds (ringOf), the mountains' fields (their kinds))
  P.nature=PX.worldNaturePlan({W:MW*TILE,H:MH*TILE,C:MW,R:MH,ts:TILE,kind:tiles,clim:climate,clear,seed:7,snow:P.snow,cover:{desert:P.cover.desert,swamp:P.cover.swamp},flow:WM.flow,river:WM.river,water:WATER_RGB,wet:(x,y)=>wpx(P.wk,x,y)===1,round:true,eco:ecoLean(),
    lane:P.lane,road:(x,y)=>roadAt(P,x,y),oases:(WM.oases||[]).map(q=>ringOf(q,'oasis')),ponds:(WM.ponds||[]).map(q=>ringOf(q,q.kind)),mount:{elev:WM.elev,temp:WM.temp,moist:WM.moist,rough:WM.rough}});
  CLEAR=clear;return P;
}
// (an oasis or a pond of the generator's lists (WM.oases {i, r, big, tiles}, WM.ponds {i, r, kind, tiles}: r the water's reach and
//  its ring's, tiles its water) as the land's nature reads it: its middle (tiles: the water tiles' mean), r its water's reach (from
//  the middle to its farthest tile's far side), ring the generator's ring past it, kind, big, tiles; an oasis with a holding's centre
//  within its water and GENART.farm tiles has gardens (farm))
const ringOf=(q,kind)=>{const T=q.tiles&&q.tiles.length?q.tiles:[q.i],tx=T.reduce((s,i)=>s+i%MW,0)/T.length,ty=T.reduce((s,i)=>s+((i/MW)|0),0)/T.length;
  const r=Math.max(.75,...T.map(i=>Math.hypot(i%MW-tx,((i/MW)|0)-ty)+.6));
  return{x:tx+.5,y:ty+.5,r,ring:Math.max(0,(q.r||r)-r),kind,big:!!q.big,tiles:T,farm:kind==='oasis'&&TOWNS.some(t=>Math.hypot(t.tx-tx,t.ty-ty)<=r+GENART.farm)}};
// a climate's cover a tile (0-1; doc/WORLD_DESIGN.md §15 Phase 3, the biomes blended), the snow's the frost's: how deep in it it
// lies (that climate's
// tiles counted over r tiles each way, FROST's or COVER's: -1 clear of it, 1 deep in it); the snow's raised
// or lowered by how cold it is below the frost line or warm above it (WM.temp; the line halfway between the warmest frost tile and
// the coldest other land), by half at most, and by its height near the frost (FROST); its own tile's at least .55, any other's at
// most .45, and 0 clear of it
// (any climate's cover, coverOf: as the frost's, by its tiles alone)
const snowCover=()=>coverOf('frost');
function coverOf(c){const N=MW*MH,F=CLIMS.indexOf(c),fr=c==='frost',r=(fr?FROST:COVER[c]).r,n=(2*r+1)*(2*r+1),A=new Float32Array(N),S=new Float32Array(N),Tm=WM.temp,El=WM.elev,snow=fr;
  for(let i=0;i<N;i++)A[i]=climate[i]===F?1:0;
  // (two running sums, along the rows then down the columns, the edge tiles standing on beyond the map)
  for(let y=0;y<MH;y++){const o=y*MW,at=x=>A[o+Math.max(0,Math.min(MW-1,x))];let s=0;for(let x=-r;x<=r;x++)s+=at(x);for(let x=0;x<MW;x++){S[o+x]=s;s+=at(x+r+1)-at(x-r)}}
  for(let x=0;x<MW;x++){const at=y=>S[Math.max(0,Math.min(MH-1,y))*MW+x];let s=0;for(let y=-r;y<=r;y++)s+=at(y);for(let y=0;y<MH;y++){A[y*MW+x]=s;s+=at(y+r+1)-at(y-r)}}
  let TL=0;if(snow){let a=-1,b=256;for(let i=0;i<N;i++){if(tiles[i]===T_WATER)continue;if(climate[i]===F)a=Math.max(a,Tm[i]);else b=Math.min(b,Tm[i])}TL=a<0?-1e3:b>255?a:(a+b)/2}
  for(let i=0;i<N;i++){const fr=climate[i]===F,t=tiles[i];let d=Math.max(-1,Math.min(1,2*A[i]/n-1));if(snow)d=Math.max(-1,Math.min(1,d+.5*Math.max(-1,Math.min(1,(TL-Tm[i])/FROST.temp))));
    const hg=!fr?0:snow?Math.max(0,El[i]-FROST.elev)/FROST.high:t===T_HILL?FROST.hill[0]:t===T_MOUNT?FROST.hill[1]:0,v=Math.max(0,Math.min(1,.5+.5*d+hg*(d+1)));
    S[i]=fr?Math.max(.55,v):Math.min(.45,v)}
  return S}
// the generated world's land leaning toward each climate a tile (the trees' ecotone, worldnature.js PX.WN_ECO: -1 to 1, 0 halfway
// between the means of that climate's land and the grass's), by the generator's own scores (worldgen.js GEN_CLIMATE, its hints
// left out): the frost's by the cold (WM.temp) or the height (WM.elev: -1 at FROST.elev, 1 a half of FROST.high above it); the
// desert's by heat less wet (temp less dry times moist); the swamp's by wet and low ground
function ecoLean(){const N=MW*MH,Tm=WM.temp,Mo=WM.moist,El=WM.elev,GC=typeof GEN_CLIMATE==='object'?GEN_CLIMATE:{desert:{dry:.9},swamp:{low:.35}},G=CLIMS.indexOf('grass'),out={};
  const sc={frost:i=>-Tm[i]/255,desert:i=>Tm[i]/255-GC.desert.dry*Mo[i]/255,swamp:i=>Mo[i]/255*(1-GC.swamp.low)+(1-Math.min(1,Math.max(0,El[i]-64)/50))*GC.swamp.low};
  for(const c of ['frost','desert','swamp']){const F=CLIMS.indexOf(c),f=sc[c],L=new Float32Array(N);let a=0,na=0,b=0,nb=0;for(let i=0;i<N;i++){if(tiles[i]===T_WATER)continue;if(climate[i]===F){a+=f(i);na++}else if(climate[i]===G){b+=f(i);nb++}}
    if(na&&nb){a/=na;b/=nb;const mid=(a+b)/2,half=Math.abs(a-b)/2||1,sg=a>b?1:-1;for(let i=0;i<N;i++)L[i]=Math.max(-1,Math.min(1,sg*(f(i)-mid)/half))}else L.fill(-1);
    if(c==='frost')for(let i=0;i<N;i++)L[i]=Math.max(L[i],Math.min(1,(El[i]-FROST.elev)/(FROST.high/4)-1));
    out[c]=L}
  return out}
// a land pixel: the grass's ground lit v (0-1), with its speckle, under the climates' covers cv (0-1 each, read between the tile
// corners: the desert's, the swamp's, the frost's snow, COVERS' order), each in turn: the ground dulled toward its under as the
// cover grows (FROST.tundra the snow's), and its climate's own ground laid over it where the cover beats the pixel's own noise (two
// smooth octaves and a grain): whole near 1, in patches thinning out below a half, a shade at each patch's rim. Clear of them all,
// the grass as ever; deep in a climate, its own ground as ever
// (written without arrays a pixel: a palette flat, its three tones' 9 numbers (flat3); the colour into LC, landRGB's own, read at
//  once by its caller)
const flat3=P3=>Float64Array.from(P3.flat()),GRASS_F=flat3(GROUND_RGB.grass),LQ=new Float64Array(9),LC=[0,0,0];
const COVERS=['desert','swamp','frost'].map(c=>({c,P3:GROUND_RGB[c],F:flat3(GROUND_RGB[c]),...c==='frost'?{dull:FROST.dull,edge:FROST.edge,sc:[6,2.3],seed:31,under:FROST.tundra,rim:FROST.rim}:COVER[c]}));
function landRGB(v,cv,x,y){const ph=hs(x,y,9);
  if(!(cv[0]>0||cv[1]>0||cv[2]>0))return litSpk(GRASS_F,v,ph,LC);
  LQ.set(GRASS_F);for(let k=0;k<3;k++){const s=cv[k];if(!(s>0))continue;const u=Math.min(1,s*COVERS[k].dull),U=COVERS[k].under;for(let n=0;n<9;n++){const a=LQ[n];LQ[n]=a+(U[n/3|0][n%3]-a)*u}}
  let c=litSpk(LQ,v,ph,LC);
  for(let k=0;k<3;k++){const s=cv[k];if(!(s>0))continue;const L=COVERS[k],a=s>=.98?1:(.25+.5*s+Math.max(0,s-.9)*4-(.55*wnoise2(x/L.sc[0],y/L.sc[0],L.seed)+.3*wnoise2(x/L.sc[1],y/L.sc[1],L.seed+1)+.15*hs(x,y,L.seed+2)))/L.edge+.5;
    if(a>=1)c=litSpk(L.F,v,ph,LC);else if(a>0){const t=Math.min(1,a*1.6),R=L.rim;c[0]=c[0]+(R[0]-c[0])*t;c[1]=c[1]+(R[1]-c[1])*t;c[2]=c[2]+(R[2]-c[2])*t}}
  return c}
// (a palette Q (flat) lit v (between its first two tones below a half, its last two above) with its speckle (ph: hs(x, y, 9): its
//  darkest tone now and then, its lightest), into o)
function litSpk(Q,v,ph,o){const lo=v<.5,i=lo?0:3,t=lo?v*2:(v-.5)*2;let r=Q[i]+(Q[i+3]-Q[i])*t,g=Q[i+1]+(Q[i+4]-Q[i+1])*t,b=Q[i+2]+(Q[i+5]-Q[i+2])*t;
  if(ph<.035){r=r+(Q[6]-r)*.6;g=g+(Q[7]-g)*.6;b=b+(Q[8]-b)*.6}else if(ph>.965){r=r+(Q[0]-r)*.7;g=g+(Q[1]-g)*.7;b=b+(Q[2]-b)*.7}
  o[0]=r;o[1]=g;o[2]=b;return o}
// (each tile of a window's cover grids CVG (coverGrids, LW wide) by its covers at its four corners: 0 none (the grass's ground), k
//  1-3 deep in COVERS[k-1] (.981 or more at every corner: landRGB lays its ground whole) and clear of those after it (its ground),
//  4 else (landRGB a pixel at a time))
function coverTiles(CVG,LW,nr){const TK=new Uint8Array(LW*nr);
  for(let j=0;j<nr;j++)for(let i=0;i<LW-1;i++){const q=j*LW+i;let k=0;for(let n=0;n<3;n++){const A=CVG[n],a=A[q],b=A[q+1],c=A[q+LW],d=A[q+LW+1];
    if(Math.min(a,b,c,d)>=.981)k=n+1;else if(Math.max(a,b,c,d)>0)k=4}TK[q]=k}
  return TK}
// (a value grid A (LW wide) read between the corners of its tile q at fx, fy (0-1))
const bil=(A,q,LW,fx,fy)=>{const a=A[q],b=A[q+1],c=A[q+LW],d=A[q+LW+1];return a+(b-a)*fx+(c-a)*fy+(a-b-c+d)*fx*fy};
// a cover S (a value a tile) at the tile corners of a window's tiles tx0..tx1+1, ty0..ty1+1 (LW wide): each the mean of the tiles
// round it; coverGrids: the climates' covers' in COVERS' order
const coverGrids=(P,tx0,ty0,tx1,ty1,LW)=>COVERS.map(L=>coverGrid(P.cover[L.c],tx0,ty0,tx1,ty1,LW));
function coverGrid(S,tx0,ty0,tx1,ty1,LW){const SG=new Float32Array(LW*(ty1-ty0+2));
  for(let y=ty0;y<=ty1+1;y++)for(let x=tx0;x<=tx1+1;x++){let s=0,n=0;for(const [a,b] of [[0,0],[-1,0],[0,-1],[-1,-1]]){const tx=x+a,ty=y+b;if(tx<0||ty<0||tx>=MW||ty>=MH)continue;s+=S[ty*MW+tx];n++}SG[(y-ty0)*LW+x-tx0]=n?s/n:0}
  return SG}
// the climates' share at the tile corners of a window's tiles tx0..tx1+1, ty0..ty1+1 (LW wide), each corner's among the 4 x 4 tiles
// round it (CG: CLIMS.length a corner), so what is coloured by climate on the water shades across a climate's edge over two tiles
// (the land's own ground keeps its ragged border); one: a tile's climate where its four corners are all of it, else -1. ClimMix
// reads it a pixel at a time: at(q, fx, fy) (q the tile's place in the grid) sets W, the shares there, and gives the one climate
// or -1; then tone(A, k) is the colour of A (a colour a climate, by index) there, pal(A) a palette's (three tones a climate) and
// share(i) climate i's share
class ClimMix{
  constructor(tx0,ty0,tx1,ty1,LW){const LH=ty1-ty0+2,NC=CLIMS.length,CG=this.CG=new Float32Array(LW*LH*NC),one=this.one=new Int8Array(LW*LH).fill(-1);this.LW=LW;this.NC=NC;this.W=new Float32Array(NC);this.k=-1;
    for(let y=ty0;y<=ty1+1;y++)for(let x=tx0;x<=tx1+1;x++){const o=((y-ty0)*LW+x-tx0)*NC;for(let b=-2;b<=1;b++)for(let a=-2;a<=1;a++)CG[o+climate[Math.max(0,Math.min(MH-1,y+b))*MW+Math.max(0,Math.min(MW-1,x+a))]]+=1/16}
    for(let q=0;q<LW*(LH-1);q++){if(q%LW===LW-1)continue;for(let c=0;c<NC;c++)if(CG[q*NC+c]===1&&CG[(q+1)*NC+c]===1&&CG[(q+LW)*NC+c]===1&&CG[(q+LW+1)*NC+c]===1){one[q]=c;break}}}
  at(q,fx,fy){const k=this.k=this.one[q];if(k>=0)return k;const C=this.CG,NC=this.NC,W=this.W,a=q*NC,b=a+NC,c=a+this.LW*NC,d=c+NC;
    for(let i=0;i<NC;i++){const p=C[a+i],r=C[b+i],s=C[c+i];W[i]=p+(r-p)*fx+(s-p)*fy+(p-r-s+C[d+i])*fx*fy}return -1}
  tone(A,k){if(k>=0)return A[k];const W=this.W;let r=0,g=0,b=0;for(let i=0;i<this.NC;i++){const w=W[i];if(w>0){const c=A[i];r+=c[0]*w;g+=c[1]*w;b+=c[2]*w}}return[r,g,b]}
  pal(A){const W=this.W,o=[[0,0,0],[0,0,0],[0,0,0]];for(let i=0;i<this.NC;i++){const w=W[i];if(w>0)for(let n=0;n<3;n++){const c=A[i][n],t=o[n];t[0]+=c[0]*w;t[1]+=c[1]*w;t[2]+=c[2]*w}}return o}
  share(i){return this.k>=0?(this.k===i?1:0):this.W[i]}}
// (a palette (three tones a climate, WL) at a pixel of tile q of a ClimMix's grid: its climate's, or the climates' mixed there)
const palAt=(CM,WL,q,fx,fy)=>{const k=CM.at(q,fx,fy);return k>=0?WL[k]:CM.pal(WL)};
// a trampled patch [cx, cy, rx, ry, amount] over the window: worn ground, ragged at its edge, never on water (the water as drawn,
// wpx: a bridge's water, a curved shore's)
function trample(P,D,x0,y0,w,h,[cx,cy,rx,ry,amt]){if(cx+rx<x0||cy+ry<y0||cx-rx>=x0+w||cy-ry>=y0+h)return;for(let yy=-ry;yy<=ry;yy++)for(let xx=-rx;xx<=rx;xx++){const x=cx+xx,y=cy+yy;if(x<x0||y<y0||x>=x0+w||y>=y0+h)continue;
  const d=(xx*xx)/(rx*rx)+(yy*yy)/(ry*ry),edge=1-hs(x,y,17)*.35;if(d>edge||tiles[(y>>4)*MW+(x>>4)]===T_WATER||wpx(P.wk,x,y))continue;const o=((y-y0)*w+x-x0)*4,dc=DIRT[CLIMS[typeof terClimate==='function'?terClimate(x,y):climate[(y>>4)*MW+(x>>4)]]],k=amt*(d>edge-.25?.5:1)*(.75+hs(x,y,18)*.25);
  D[o]+=(dc[0]-D[o])*k;D[o+1]+=(dc[1]-D[o+1])*k;D[o+2]+=(dc[2]-D[o+2])*k}}
/* ---------- fields: a farm's plots, their crops (gfx/structures.js estateGround draws each plot through farmPlot) ---------- */
// FARM: the crops each climate's fields grow (PX.WORLD_CROPS, by weight; a plot in the snow by the frost's), then each people's
// (by the holding's realm, HOME, else its first race's) weights times those, and its own crops (own) added in every climate: the Vale
// wheat and hay, the Salt League vines, the Sylvan Court an orchard's and a forest garden's rows and herbs, the Karn terraced rye
// and potatoes, the Ashgor Horde herd ground and few crops; terrace: whose crops' rows step down hillsides (a stone lip every 5); things:
// what stands on a plot by its crop (stooks along an open edge, each a chance, a haystack, fruit trees on a 2 x 2 grid, a date palm
// by the channel; palmFoot: the tile row its foot needs at least, so all of it stands on the plot); ripe: how ripe the crops stand at the 16 px scale (by the season's stage: ripeOf); a crop's look by the season
// (the owner, 2026-11-17: "make it more like other game where i can tell whether this is a wheat"): season (null: the clock's,
// world/weather.js Weather.season; one of its keys to show it), each crop's growth (grow: its kind's, by season, a stage of
// engine/worldnature.js PX.CROP_PLANTS: young, ripe, full, flower, fruit, leaf, stubble, bare; none: as it is all year). A crop a
// plot (seeded by its tile)
const FARM={ripe:1,season:null,ripeOf:{young:.15,ripe:1,full:1,flower:.7,fruit:1,leaf:.5,stubble:1,bare:.6},
  grow:{hay:{spring:'young',summer:'full',autumn:'stubble',winter:'bare'},wheat:{spring:'young',summer:'ripe',autumn:'stubble',winter:'bare'},barley:{spring:'young',summer:'ripe',autumn:'stubble',winter:'bare'},
    rye:{spring:'young',summer:'ripe',autumn:'ripe',winter:'stubble'},veg:{spring:'young',summer:'full',autumn:'full',winter:'bare'},
    turnips:{spring:'young',summer:'full',autumn:'full',winter:'full'},potato:{spring:'young',summer:'full',autumn:'full',winter:'bare'},
    flax:{spring:'young',summer:'flower',autumn:'ripe',winter:'bare'},herbs:{spring:'young',summer:'flower',autumn:'flower',winter:'young'},
    vines:{spring:'leaf',summer:'fruit',autumn:'fruit',winter:'bare'},irrigated:{spring:'full',summer:'full',autumn:'full',winter:'full'}},
  crops:{grass:[['wheat',4],['barley',2],['veg',2],['orchard',1],['vines',1],['flax',1],['hay',1.5]],frost:[['rye',4],['turnips',2],['fallow',2.5]],
    desert:[['irrigated',5],['barley',1],['veg',1]],swamp:[['veg',2],['hay',2],['flax',1],['turnips',1.5]]},
  people:{vale:{wheat:2.5,hay:1.5},salt:{vines:3,wheat:1.5},sylvan:{orchard:3,veg:1.5,wheat:.3,barley:.3},karn:{rye:3,wheat:.3,vines:.2,orchard:.3},
    horde:{hay:2,barley:1.5,wheat:.3,veg:.3,vines:0,orchard:0,flax:.3,irrigated:.4}},
  own:{sylvan:{herbs:3},karn:{potato:4,rye:2},horde:{grazed:7}},
  terrace:{karn:['wheat','barley','rye','veg','turnips','potato']},race:{human:'vale',dwarf:'karn',elf:'sylvan',orc:'horde'},
  things:{stook:.4,haystack:.6,fruit:.9,palm:.55,palmFoot:7},
  fine:{lit:1.12,shade:.84,leaf:.07,soil:.12,rag:.3}};
const cultureOf=t=>HOME[t.name]||FARM.race[(t.races||[])[0]]||'vale';
// (the season the fields show, and crop k's stage in it: FARM.grow)
const farmSeason=()=>FARM.season||(typeof Weather!=='undefined'&&typeof Clock!=='undefined'?Weather.season().k:'summer');
const cropStage=k=>(FARM.grow[k]||{})[farmSeason()]||'ripe';
function fieldCrop(t,tx,ty,c){const cu=cultureOf(t),M=FARM.people[cu]||{},A=FARM.own[cu]||{},L=(FARM.crops[c]||FARM.crops.grass).map(([k,w])=>[k,w*(M[k]==null?1:M[k])]);
  for(const k in A){const e=L.find(e=>e[0]===k);if(e)e[1]+=A[k];else L.push([k,A[k]])}let n=0;for(const e of L)n+=e[1];let r=hash(tx,ty,t.seed*7+21)*n;for(const e of L){r-=e[1];if(r<0)return e[0]}return L[0][0]}
// a farm's plot at tile (tx, ty) of holding t in climate c (fr: how far into the frost, by the snow's cover; ed(x, y): px from an edge
// with no plot beyond): its crop's rows (PX.worldCrop: the frost's snow in the troughs, the swamp's water), ragged into the ground
// round it at an open edge, and what stands on it with its shadow, each pixel by px(rgb, x, y) (tile px); fine (lit, shade: a plant's
// top left and bottom right fine px, leaf, soil: their grain, rag: a fine px gone at an open edge) the lab's scale, by pxf(rgb, x, y) (fine px, z a tile px)
function farmPlot(t,tx,ty,c,fr,ed,px,z=1,pxf=null){const h=(x,y,s)=>hash(x,y,t.seed*7+s),cu=cultureOf(t),k=fieldCrop(t,tx,ty,fr>.5?'frost':c),v=Math.floor(h(tx,ty,22)*4),FT=FARM.things;
  const stg=cropStage(k),rp=FARM.season||FARM.grow[k]?FARM.ripeOf[stg]:FARM.ripe,sp=PX.worldCrop(k,c,v,{ripe:rp,snow:c==='grass'||c==='frost'?fr:0,wet:c==='swamp'?1:0,terrace:(FARM.terrace[cu]||[]).includes(k)}),T=new Uint8Array(256),Q=new Float32Array(768),SK=new Uint8Array(256);
  for(let i=0;i<256;i++){const x=i&15,y=i>>4,e=ed(x,y);if(e<2&&h(tx*16+x,ty*16+y,3)<(e?.25:.55))continue;T[i]=1;SK[i]=sp.tr&&sp.tr[i]?1:0;Q[i*3]=sp.rgb[i*3];Q[i*3+1]=sp.rgb[i*3+1];Q[i*3+2]=sp.rgb[i*3+2]}
  // (what stands: its shadow on the plot, then its pixels (navy round it) where they fall in the tile)
  // (at the lab's scale the fine picture's (PX.worldCropThingFine), kept to be laid over the crop by the fine px: FS)
  const fine=z===2&&pxf,FS=[],stand=(s,fx,fy,kind,fv)=>{if(fine&&kind){FS.push([PX.worldCropThingFine(kind,fv),fx*z+(z>>1),fy*z+z-1]);return}for(let j=0;j<s.sh.length;j+=2){const x=fx+s.sh[j],y=fy+s.sh[j+1];if(x<0||y<0||x>15||y>15||!T[y*16+x])continue;const i=(y*16+x)*3;for(let n=0;n<3;n++)Q[i+n]+=([18,26,42][n]-Q[i+n])*.3}
    const N=s.width;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=s.a[j*N+i];if(!a)continue;const x=fx-s.ax+i,y=fy-s.ay+j;if(x<0||y<0||x>15||y>15)continue;const q=y*16+x;T[q]=1;SK[q]=2;
      if(a===2){Q[q*3]=26;Q[q*3+1]=28;Q[q*3+2]=38}else{Q[q*3]=s.rgb[(j*N+i)*3];Q[q*3+1]=s.rgb[(j*N+i)*3+1];Q[q*3+2]=s.rgb[(j*N+i)*3+2]}}};
  if((k==='wheat'||k==='barley'||k==='rye')&&(stg==='ripe'||stg==='stubble')){let m=0;for(const [sx,sy,ex,ey] of [[8,0,0,1],[8,15,0,-1],[0,8,1,0],[15,8,-1,0]]){if(ed(sx,sy))continue;for(let n=0;n<2;n++){if(h(tx*4+m,ty,30+n)>=FT.stook)continue;m++;
      const along=4+n*7+Math.floor(h(tx,ty*4+m,32)*3),fx=ey?along:ex>0?4:11,fy=ey?(ey>0?7:15):along+3;stand(PX.worldCropThing('stook',m),Math.min(12,fx),Math.min(15,fy),'stook',m)}}}
  else if(k==='hay'&&h(tx,ty,33)<FT.haystack)stand(PX.worldCropThing('haystack',0),4+Math.floor(h(tx,ty,34)*8),8+Math.floor(h(tx,ty,35)*7),'haystack',0);
  else if(k==='orchard')for(const [fx,fy] of [[4,7],[12,7],[4,15],[12,15]]){if(h(tx*2+fx,ty*2+fy,36)<FT.fruit){const fv=(cu==='sylvan'?2:0)+Math.floor(h(tx,ty,37)*2);stand(PX.worldCropThing('fruit',fv),fx+(fy>8?-1:0),fy,'fruit',fv)}}
  // (a date palm by the channel: on its upper bank, or its lower where the palm would stand out past the plot's top (its crown cut off, 2026-11-17))
  else if(k==='irrigated'&&sp.ch>=0&&h(tx,ty,38)<FT.palm){const pv=Math.floor(h(tx,ty,39)*4),p=PX.worldTree('desert','palm',pv,0),fy=sp.ch-1>=FT.palmFoot?sp.ch-1:Math.min(15,sp.ch+3);stand(p,5+Math.floor(h(tx,ty,40)*6),fy,'palm',pv)}
  // (at the lab's scale (z fine px a game px, pxf drawing one): the crop laid by the fine px (PX.worldCrop's fine: its rows and plants
  //  half the size), grained by the fine px; the open edge ragged by the fine px; what stands on it at the fine px (FS: its shadow,
  //  then its picture, its rim the ground's own darkened)); at any other scale each game px lit at its top left, shaded at its bottom right
  const F=FARM.fine;
  if(z<=1||!pxf){for(let i=0;i<256;i++)if(T[i])px([Q[i*3],Q[i*3+1],Q[i*3+2]],i&15,i>>4);return}
  const Z=16*z,FC=new Float32Array(Z*Z*3),FD=new Uint8Array(Z*Z),sf=fine?PX.worldCrop(k,c,PX.CROP_PLANTS[k]?Math.floor(h(0,0,23)*4):v,{ripe:rp,stage:stg,snow:c==='grass'||c==='frost'?fr:0,wet:c==='swamp'?1:0,terrace:(FARM.terrace[cu]||[]).includes(k),fine:z,soilOnly:!!PX.CROP_PLANTS[k]}):null;
  for(let i=0;i<256;i++){if(!T[i])continue;const x=i&15,y=i>>4,e=SK[i]===2?9:ed(x,y);
    for(let j=0;j<z;j++)for(let q=0;q<z;q++){const X=x*z+q,Y=y*z+j;if(e<2&&h(tx*64+X,ty*64+Y,42)<F.rag)continue;const n=h(tx*64+X,ty*64+Y,41)-.5,o=(Y*Z+X)*3,fi=Y*Z+X;
      if(sf&&SK[i]!==2){const m=1+n*(sf.tr[fi]?F.soil:F.leaf);FC[o]=Math.min(255,sf.rgb[fi*3]*m);FC[o+1]=Math.min(255,sf.rgb[fi*3+1]*m);FC[o+2]=Math.min(255,sf.rgb[fi*3+2]*m)}
      else{const m=SK[i]===2?1:SK[i]===1?1+n*F.soil:(q===0&&j===0?F.lit:q===z-1&&j===z-1?F.shade:1)+n*F.leaf;FC[o]=Math.min(255,Q[i*3]*m);FC[o+1]=Math.min(255,Q[i*3+1]*m);FC[o+2]=Math.min(255,Q[i*3+2]*m)}
      FD[fi]=1}}
  const plantMask=fine&&PX.CROP_PLANTS[k]?FD.slice():null;
  for(const [S,X,Y] of FS){for(let j=0;j<S.sh.length;j+=2){const x=X+S.sh[j],y=Y+S.sh[j+1];if(x<0||y<0||x>=Z||y>=Z||!FD[y*Z+x])continue;const o=(y*Z+x)*3;FC[o]+=(18-FC[o])*.3;FC[o+1]+=(26-FC[o+1])*.3;FC[o+2]+=(42-FC[o+2])*.3}
    const N=S.width;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=S.a[j*N+i];if(!a)continue;const x=X-S.ax+i,y=Y-S.ay+j;if(x<0||y<0||x>=Z||y>=Z)continue;const o=(y*Z+x)*3,u=(j*N+i)*3;
      if(a===2){const g=FD[y*Z+x]?.55:1;FC[o]=FC[o]*(1-g)+30*g;FC[o+1]=FC[o+1]*(1-g)+28*g;FC[o+2]=FC[o+2]*(1-g)+30*g}else{FC[o]=S.rgb[u];FC[o+1]=S.rgb[u+1];FC[o+2]=S.rgb[u+2]}FD[y*Z+x]=1;if(plantMask)plantMask[y*Z+x]=0}}
  for(let i=0;i<Z*Z;i++)if(FD[i])pxf([FC[i*3],FC[i*3+1],FC[i*3+2]],i%Z,(i/Z)|0);
  if(fine&&PX.CROP_PLANTS[k])return {tx,ty,kind:k,clim:c,variant:Math.floor(h(0,0,23)*4),stage:stg,snow:c==='grass'||c==='frost'?fr:0,wet:c==='swamp'?1:0,terrace:(FARM.terrace[cu]||[]).includes(k),fine:z,mask:plantMask};
}
// Farm foliage shares grass's spatial wind, but uses cached crop sprites; roots and soil never move.
const CropWind={
  lean:2,amplitude:{hay:1,wheat:1,barley:1,rye:1,veg:.35,turnips:.3,potato:.4,flax:.85,herbs:.55,vines:.4,irrigated:.5},
  phase(x,y,kind,now=performance.now()/1000){
    if(reducedMotion())return 0;const z=2;return Wind.grassLean(x*z,y*z,this.lean,this.amplitude[kind]||.5,now);// (by the wind now, as the grass: gfx/wind.js)
  },
  sprite(p,lean){return PX.worldCrop(p.kind,p.clim,p.variant,{fine:p.fine,stage:p.stage,snow:p.snow,wet:p.wet,terrace:p.terrace,plantsOnly:true,lean})},
  mask(p){if(p.path)return p.path;const path=p.path=new Path2D(),N=TILE*p.fine;
    for(let y=0;y<N;y++){let start=-1;for(let x=0;x<=N;x++){const on=x<N&&p.mask[y*N+x];if(on&&start<0)start=x;else if(!on&&start>=0){path.rect(start,y,x-start,1);start=-1}}}return path;
  },
  draw(ground,sx,sy,now=performance.now()/1000){
    for(const p of ground.crops||[]){const x=sx+p.tx*TILE-ground.x,y=sy+p.ty*TILE-ground.y;if(x+TILE<0||y+TILE<0||x>VW||y>VH)continue;
      const lean=p.stage!=='bare'&&p.stage!=='stubble'&&(CHEAT.noFog||inSight(p.tx*TILE+8,p.ty*TILE+8))?this.phase(p.tx*TILE,p.ty*TILE,p.kind,now):0,sp=this.sprite(p,lean);if(sp.box[2]<sp.box[0])continue;
      ctx.save();try{ctx.translate(x,y);ctx.scale(1/p.fine,1/p.fine);ctx.clip(this.mask(p));ctx.imageSmoothingEnabled=false;ctx.drawImage(sp,0,0)}finally{ctx.restore()}
    }
  }
};
/* ---------- the world's water and roads (doc/WORLD_DESIGN.md §12.1). The water by the pixel (wpx): the water tiles (sea and lake, river, a ford's shallows, under a bridge:
   the plan's wk) read as a smooth field, its shore a curve (lakes rounded, rivers bending, a staircase of tiles a slope), wobbling
   a pixel or two. Over the window painted and a margin,
   each pixel's distance to the water's edge (wdist), and by it: rivers shaded by width (light at the bank, deeper in the middle
   of a wide one), a ford as a real one (the owner's third play-test): its shallows along its line, the river's bed showing through
   (gravel, sand, mud, slush; dappled), soft into the river, short ripples across the flow, the frost's ice at their edges; a
   gravel (sand, mud, slush) bank where they meet the land and a worn dirt track down each bank to the water (fordTrack); the
   sea and lakes as before, with a pale shallow halo along the shore (soft, cloudy edges), a few wave strokes and foam at the
   edge; on land a sand rim by the sea and lakes, a muddy bank by a river (a seasonal river's pale gravel and a dotted line). Roads (artGenRoads) follow their lines (WM.roads' line: the generator's smoothed ways, at
   any angle): each pixel shaded by how far inside the nearest band it lies: a worn verge, a dark edge, the middle with ruts (a
   track's middle grassed between them) and stones, a great road wider than a track, a little wider or narrower along the way;
   a fork's end carried onto the way it joins (joinEnds); a road's end at a holding led round its centre into its gate (gateLead), over worn ground
   there; each crossing met straight on its axis (straightOn), a bridge's deck by a ramp of road as wide. Over the land's nature
   (OVER): reeds and stones on the river banks, the crossings (stone or wooden bridges, a ford's few rocks scattered over its
   shallows, reeds at a swamp ford's edges, a ferry's landings, its raft and rope), white water on the rapids, the ore veins.
   Whatever is coloured by climate on and by the water (its tones, the shallows, sand, mud and foam, a ford) is shaded across a
   climate's edge by the climates' share round each tile corner (ClimMix), and a river's tones into a lake's or the sea's by the
   rivers' share (no square seams, no blocks of one climate's water in another's).
   GENART: the shore's wobble (px either way), the shallows' halo, the sand rim, a river's bank (px
   from the water); half a track's and a great road's width, the verge beyond it; the margin painted round a window (px); round a
   holding's centre the yard a road is led round (tiles), the covers over which a road's colour turns a climate's (roadPal), how far into the gate it ends (tiles) and the notch in the centre it
   may run into there (px either side of the gate, up from the centre's foot), how far a fork's end is carried on
   to the way it joins (tiles), and the worn ground before the gate
   [rx, ry, amount]; how far back along a crossing's axis its road runs straight onto it (tiles, at most; back where it turns back off a bridge), a bridge's ramp (px
   long) and its deck's half width (wood, stone); a ford's shallows (half their width, px, how soft their edge and how far the
   bar bends off its line; how much they lighten toward the bed (the river's lightest tone tint toward it), in two steps,
   dithered (bed), and the pebbles' share where shallowest, in clusters (peb), the ripples' share where shallow, the frost's ice (its noise past ice[0], where shallower than ice[1]); its track's half width and how far up each
   bank it runs past the end tile's middle (px); by climate (each light and dark), the bed (gravel, slush, sand, mud), the ripples,
   the track (dirt, trodden snow, sand, mud) and the rocks (shade, body, lit; a snow cap in the frost, moss in the swamp)). The
   ford's bar (the owner's fifth play-test: its shallows read as a pale box) bends as an S across the river (bend px each way, a
   second bend of bend2), w px either side of it, as much as width more or less along the way, its edge ragged by two noises (rag:
   their scales, px, then how far each moves it). wood: a road through a wood (a lane: a road's tile with n of its 8 neighbours wood;
   the land's nature makes it a wood's, PX.WN_LANE): its path narrower (narrow, a share), wandering wander px either way over sc px.
   farm: an oasis by a holding (tiles from its water to the holding's centre) has gardens. pond: a pond's shore wobbles pond[0] px
   (WM.ponds; a lake's wob) over a noise of pond[1] px. pgrain: a pond's and an oasis's bank (its mud, gravel, sand) lit with the
   ground's light and grain (times pgrain[0]) and dappled a pixel at a time (pgrain[1] either way): no flat run of one colour.
   heart: a holding's heart (lots.js LOT_HEART) by what it is: how far past its box its worn ground reaches (a share) and how worn
   (0: left grass). wall: a road through a gate of a ring of walls on the map runs straight on the gate's axis, through its
   middle, this far either side of its wall [in, out] (tiles; wallLead) */
const GENART={heart:{yard:[1.15,.7],market:[1.2,.9],green:[1,0]},wall:[1.5,2.5],wob:1.6,halo:11,sand:2.6,bank:2.4,road:[2.3,3.6],verge:2.8,rblend:[.2,.8],margin:14,yard:.5,gate:.4,notch:[5,8],join:2,worn:[10,4,.32],lead:.9,back:1.6,ramp:9,deck:[5,6],
  wood:{n:4,narrow:.15,wander:1.3,sc:13},farm:4,pond:[3.5,9],pgrain:[.2,.06],
  ford:{w:7,width:.4,soft:7,bend:3,bend2:3,rag:[5,2.5,4,2],tint:.7,bed:[.3,.62],peb:.12,ripple:.18,ice:[.7,.6],tw:2.4,run:14,
    bed0:{grass:[188,178,142],frost:[204,214,226],desert:[236,216,164],swamp:[126,116,80]},bed1:{grass:[140,130,104],frost:[158,172,190],desert:[204,178,122],swamp:[90,82,56]},
    rip:{grass:[226,240,248],frost:[250,252,255],desert:[244,242,226],swamp:[150,168,132]},
    track0:{grass:[150,128,86],frost:[184,180,172],desert:[212,182,124],swamp:[102,88,60]},track1:{grass:[116,98,66],frost:[150,148,144],desert:[182,152,98],swamp:[76,64,44]},
    rock:{grass:['#5e5c58','#8e8a80','#c4c0b4'],frost:['#66707e','#96a0ae','#f6f9fc'],desert:['#866440','#b48c5c','#dcc08e'],swamp:['#363a2e','#565a44','#7a8a4a']}}};
const BAYER4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>v/16);
const rgbOf=c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)];
const SHORE_RGB=Object.fromEntries(Object.entries(SHORE).map(([k,v])=>[k,v.map(rgbOf)])),ROAD_RGB=Object.fromEntries(Object.entries(ROADC).map(([k,v])=>[k,v.map(rgbOf)]));
const PEB=[150,148,140],MUD={grass:[96,80,52],frost:[150,156,168],desert:[150,120,72],swamp:[62,54,36]},SEA_FOAM={grass:[200,224,244],frost:[232,242,250],desert:[206,228,244],swamp:[122,154,122]};
// (a smooth noise: along a line, hs at whole steps eased between; over the plane, the same at the lattice's corners)
const wnoise=(t,s)=>{const i=Math.floor(t),f=t-i,u=f*f*(3-2*f);return hs(i,s,71)*(1-u)+hs(i+1,s,71)*u};
const wnoise1=(x,y,s)=>{const i=Math.floor(x),j=Math.floor(y),fx=x-i,fy=y-j,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),a=hs(i,j,s),b=hs(i+1,j,s),c=hs(i,j+1,s),d=hs(i+1,j+1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v};
// (the painter's noise, 0 to 1: two value noises, one on a lattice turned WNOISE.turn radians and shifted, their mean spread back to one's
//  spread (WNOISE.k): one alone cut at a threshold (a road's patches, the snow's drifts, a climate's edge) left its lattice's squares in
//  the ground (the owner, 2026-11-25: "Fix the snow ground squares"))
const WNOISE={turn:.62,k:.7071,shift:[17.31,5.13],seed:977},WN_C=Math.cos(WNOISE.turn),WN_S=Math.sin(WNOISE.turn);
// (the shapes the plan lays (the water's edge, a ford's, a road's width and wander: wpx, fordAt, roadAt) keep wnoise1, so the land
//  and water lie where they always did and the bridges laid to them still meet the land; the painter's tones take wnoise2)
const wnoise2=(x,y,s)=>{const a=wnoise1(x,y,s),b=wnoise1(x*WN_C-y*WN_S+WNOISE.shift[0],x*WN_S+y*WN_C+WNOISE.shift[1],s+WNOISE.seed),n=.5+(a+b-1)*WNOISE.k;return n<0?0:n>1?1:n};
// the plan's part: the water by tile (wk: 0 land, 1 sea or lake, 2 river, 3 ford (and a road's tile on a river that is no bridge:
// a ford a road was laid over), 4 a bridge's water, 5 a pond's), the roads' segments (segs:
// [x0, y0, x1, y1, k] px, from their lines (gateLead, straightOn); k 0 a track, 1 a great road, 2-5 a bridge's ramp: segW; segEst:
// 1 for each of an estate's track) and
// their bands kept clear, the holdings' centres (box: 1 no road painted there; 2 and 3 the tiles left and right of the gate, a
// road only in its notch) and the worn ground before their gates, the fords (fords: each its line bank to bank, px, and whether it
// runs across (horizontal); fd: 1 + its index on the tiles round it; fordOf: each ford crossing's 1 + index)
function artGenPlan(P,mark,walls){const N=MW*MH,K=P.wk=new Uint8Array(N),Rv=WM.river,Fe=WM.feat,G=GENART;
  for(let i=0;i<N;i++){const t=tiles[i];K[i]=t===T_WATER?(Rv[i]&3?2:1):t===T_FORD||t===T_ROAD&&Rv[i]&3&&!(Fe[i]&32)?3:t===T_ROAD&&Fe[i]&32?4:0}
  // (a moat's water still water, as a lake's: TownWall.moats)
  if(P.mo)for(let i=0;i<N;i++)if(P.mo.at[i]===1&&!K[i])K[i]=1;
  const S=[],E=[],seg=(...a)=>{S.push(...a);E.push(0)};
  // (each line cut at its corners twice, Chaikin's way, its ends kept: a stretch the generator left in steps reads as a gentle bend)
  const soft=l=>{for(let t=0;t<2;t++){const o=[l[0],l[1]];for(let j=2;j<l.length;j+=2){const a=l[j-2],b=l[j-1],c=l[j],d=l[j+1];o.push(a*.75+c*.25,b*.75+d*.25,a*.25+c*.75,b*.25+d*.75)}o.push(l[l.length-2],l[l.length-1]);l=o}return l};
  // (the holdings' centres, each with its gate's x; the crossings by their two ends)
  const boxes=typeof centreBox==='function'?TOWNS.map(t=>Object.assign(centreBox(t),{gx:t.tx})):[],XE=new Map(),ramped=new Set();
  for(const c of WM.crossings){XE.set(c.i,[c,c.j]);XE.set(c.j,[c,c.i]);for(const q of c.tiles)XE.set(q,[c,-1])}
  // (the rings of walls' gates the roads are led straight through, when the map's own (walls): wallGates)
  const GW=walls?wallGates():[];P.gsig=wallSig(GW);
  const LS=[];for(const r of WM.roads){const k=r.kind==='road'?1:0;for(const l1 of r.line)for(const l0 of cutThrough(l1,boxes)){const l=wallLead(gateLead(l0,boxes),GW);if(l.length>=4)LS.push([soft(straightOn(offDeck(l,XE),XE,k,ramped,seg)),k,r.est?1:0])}}
  // (an end at a gate or at a bridge's end (a track from a bridge end, worldplace.js: met by the ramp) stays where it is)
  const mt=v=>Math.abs(v-Math.floor(v)-.5)<.02,brEnd=(x,y)=>{const e=mt(x)&&mt(y)&&XE.get(Math.floor(y)*MW+Math.floor(x));return!!e&&e[1]>=0&&e[0].kind==='bridge'};
  // (nor a track's end at its work's door, the corner under its lot: it stops there, another's track passing by is not its way.
  // Bonepit's pasture, its track carried on across its own field)
  // (or, step 5c on (CASTLE_PLANS.cover roads), on its lot's side: the moved test world's Dustfang port, its track's end joined
  // across its lot to the road a tile above it)
  const on=v=>Math.abs(v-Math.round(v))<.02,CV=CASTLE_PLANS.cover,side=CV&&CV.on&&CV.roads,door=(x,y)=>typeof occAt==='function'&&(on(x)&&on(y)?occAt(Math.round(x),Math.round(y)-1)>0:
    side&&(on(x)?occAt(Math.round(x),Math.floor(y))>0||occAt(Math.round(x)-1,Math.floor(y))>0:on(y)&&(occAt(Math.floor(x),Math.round(y))>0||occAt(Math.floor(x),Math.round(y)-1)>0)));
  joinEnds(LS,(x,y)=>brEnd(x,y)||door(x,y)||boxes.some(b=>x>=b.x-G.yard&&x<=b.x+b.n+G.yard&&y>=b.y-G.yard&&y<=b.y+b.n+G.yard));for(const [l,k,e] of LS)for(let j=2;j<l.length;j+=2){seg(l[j-2]*TILE,l[j-1]*TILE,l[j]*TILE,l[j+1]*TILE,k);E[E.length-1]=e}
  for(let k=0;k<S.length;k+=5){const a=S[k],b=S[k+1],c=S[k+2],d=S[k+3],hw=Math.ceil(segW(S[k+4],0)*1.15)+2,n=Math.max(1,Math.ceil(Math.max(Math.abs(c-a),Math.abs(d-b))/3));
    for(let s=0;s<=n;s++)mark(Math.round(a+(c-a)*s/n)-hw,Math.round(b+(d-b)*s/n)-hw,2*hw+1,2*hw+1)}
  P.segs=Float32Array.from(S);P.segEst=Uint8Array.from(E);const B=P.box=new Uint8Array(N);
  // (each segment's material at its middle, world/roadband.js ROAD_MATS: worn, dirt, gravel, stone)
  P.segMat=Uint8Array.from(E,(e,j)=>{const k=j*5,g=S[k+4];return RoadBand.matOf(g<2?g:(g-2)&1,e,(S[k]+S[k+2])/2,(S[k+1]+S[k+3])/2)});
  // (the lanes: a road's tile in a wood (GENART.wood.n of its 8 neighbours wood, no water); each tile's segments whose band may
  //  reach it (ST: the start of each tile's in SI), for roadAt)
  const LN=P.lane=new Uint8Array(N);for(let y=1;y<MH-1;y++)for(let x=1;x<MW-1;x++){const i=y*MW+x;if(tiles[i]!==T_ROAD||K[i])continue;let n=0;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)if(tiles[i+b*MW+a]===T_FOREST)n++;if(n>=G.wood.n)LN[i]=1}
  {const R=ROAD_REACH(),cnt=new Uint32Array(N+1),each=fn=>{for(let k=0;k<S.length;k+=5){const x0=Math.max(0,Math.floor((Math.min(S[k],S[k+2])-R)/TILE)),x1=Math.min(MW-1,Math.floor((Math.max(S[k],S[k+2])+R)/TILE)),y0=Math.max(0,Math.floor((Math.min(S[k+1],S[k+3])-R)/TILE)),y1=Math.min(MH-1,Math.floor((Math.max(S[k+1],S[k+3])+R)/TILE));
      for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)fn(y*MW+x,k)}};
    each(t=>cnt[t+1]++);for(let t=0;t<N;t++)cnt[t+1]+=cnt[t];const SI=new Int32Array(cnt[N]),at=cnt.slice();each((t,k)=>{SI[at[t]++]=k});P.ST=cnt;P.SI=SI}
  for(const b of boxes)for(let y=Math.max(0,b.y);y<Math.min(MH,b.y+b.n);y++)for(let x=Math.max(0,b.x);x<Math.min(MW,b.x+b.n);x++)B[y*MW+x]=y<b.y+b.n-1?1:x===b.gx-1?2:x===b.gx?3:1;
  for(const t of TOWNS)P.tramples.push([t.x,t.y+3,...G.worn]);
  // (the ponds' and the oases' water (WM.ponds, WM.oases: each's water tiles from its middle, up to 9): a pond's bank its own, not a
  //  lake's sand (pk: 1 mud and grass, 2 a tarn's gravel; 3 an oasis's, sand); its water 5 in wk, so wpx curves its shore more,
  //  GENART.pond)
  const PK=P.pk=new Uint8Array(N);for(const q of (WM.ponds||[]).concat((WM.oases||[]).map(o=>({i:o.i,tiles:o.tiles,kind:'oasis'})))){const st=(q.tiles||[]).concat([q.i]),v=q.kind==='tarn'?2:q.kind==='oasis'?3:1;let n=0;while(st.length&&n<9){const i=st.pop();if(PK[i]||tiles[i]!==T_WATER)continue;PK[i]=v;K[i]=5;n++;const x=i%MW;if(x>0)st.push(i-1);if(x<MW-1)st.push(i+1);if(i>=MW)st.push(i-MW);if(i+MW<N)st.push(i+MW)}}
  const FD=P.fd=new Int16Array(N),FL=P.fords=[];P.fordOf=new Map();
  for(const c of WM.crossings){if(c.kind!=='ford')continue;const ax=c.i%MW,ay=(c.i-ax)/MW,bx=c.j%MW,by=(c.j-bx)/MW;FL.push([(ax+.5)*TILE,(ay+.5)*TILE,(bx+.5)*TILE,(by+.5)*TILE,ay===by]);P.fordOf.set(c,FL.length);
    for(let y=Math.max(0,Math.min(ay,by)-1);y<=Math.min(MH-1,Math.max(ay,by)+1);y++)for(let x=Math.max(0,Math.min(ax,bx)-1);x<=Math.min(MW-1,Math.max(ax,bx)+1);x++)FD[y*MW+x]=FL.length}}
// the generated world's roads as painted, for what must keep off them (lots.js roadPaint): mark(x, y, w, h) for each square kept
// clear along their lines (artGenPlan's band and margin)
// (the point of the road as drawn nearest pixel (x, y) and how far: [px, py, d], d 1e9 with none near; its tile's segments, P.ST)
function artRoadNear(P,x,y){const S=P.segs,tx=Math.floor(x/TILE),ty=Math.floor(y/TILE);let b=[0,0,1e9];if(tx<0||ty<0||tx>=MW||ty>=MH)return b;const t=ty*MW+tx;
  for(let p=P.ST[t];p<P.ST[t+1];p++){const k=P.SI[p],a=S[k],c=S[k+1],e=S[k+2],f=S[k+3],vx=e-a,vy=f-c,L=vx*vx+vy*vy,u=L?Math.max(0,Math.min(1,((x-a)*vx+(y-c)*vy)/L)):0,px=a+vx*u,py=c+vy*u,d=Math.hypot(x-px,y-py);if(d<b[2])b=[px,py,d]}
  return b}
function artRoadMarks(mark){artGenPlan({tramples:[]},mark)}
// the generated world's roads as drawn, for their speed (world/roadband.js): {segs: artGenPlan's segments, est: 1 for each of an
// estate's track (WM.roads' est), else 0, mat: each one's material (ROAD_MATS)}
function artRoadSegs(){const P={tramples:[]};artGenPlan(P,()=>{},true);return{segs:P.segs,est:P.segEst,mat:P.segMat}}
// (a segment's half width (px) at t (0-1) along it, by its kind k: a track's or a great road's; a ramp's (k 2 + great + 2 if the
//  bridge is stone) from as wide as the deck is inside at its start to its road's at its end)
const segW=(k,t)=>{const G=GENART;if(k<2)return G.road[k];const w0=G.deck[(k-2)>>1]-1,w1=G.road[(k-2)&1];return w0+(w1-w0)*t};
// (a line [x, y, ...] in tiles, its ends led to the gates: an end within a holding's centre or GENART.yard tiles round it is cut
//  where the line first comes into that yard (from its far end), then led round the yard's corners, the nearer way, to the middle
//  of the tile below the gate, and up into the gate; as lots.js leads the road tiles round the centre. A line wholly in a yard (a
//  stretch through the holding) is left out: [])
const revLine=l=>{const o=[];for(let j=l.length-2;j>=0;j-=2)o.push(l[j],l[j+1]);return o};
function gateLead(l,boxes){const m=GENART.yard,rev=revLine;
  const lead=l=>{const n=l.length,ex=l[n-2],ey=l[n-1],b=boxes.find(b=>ex>=b.x-m&&ex<=b.x+b.n+m&&ey>=b.y-m&&ey<=b.y+b.n+m);if(!b||n<4)return l;
    const x0=b.x-m,y0=b.y-m,x1=b.x+b.n+m,y1=b.y+b.n+m,gx=b.gx;
    for(let j=2;j<n;j+=2){const ax=l[j-2],ay=l[j-1],dx=l[j]-ax,dy=l[j+1]-ay;let t0=0,t1=1,ok=true;
      // (Liang and Barsky's clip: where the leg comes into the yard, if it does)
      for(const [p,q] of [[-dx,ax-x0],[dx,x1-ax],[-dy,ay-y0],[dy,y1-ay]]){if(!p){if(q<0)ok=false;continue}const r=q/p;if(p<0)t0=Math.max(t0,r);else t1=Math.min(t1,r)}
      if(!ok||t0>t1)continue;if(t0<=0)return l[0]>=x0&&l[0]<=x1&&l[1]>=y0&&l[1]<=y1?[]:l;
      const cx=ax+dx*t0,cy=ay+dy*t0,o=l.slice(0,j),e=1e-6,add=(x,y)=>{if(Math.abs(o[o.length-2]-x)>.05||Math.abs(o[o.length-1]-y)>.05)o.push(x,y)};add(cx,cy);
      // (each corner of the yard closely met, half a tile either side of it: the softening rounds it there, never into the centre)
      if(Math.abs(cy-y1)>e){const sx=Math.abs(cx-x0)<e?x0:Math.abs(cx-x1)<e?x1:cx<gx?x0:x1,sy=Math.abs(cy-y0)<e?y0:cy;if(Math.abs(sx-cx)>.6)add(sx+(cx>sx?.5:-.5),sy);add(sx,sy);if(y1-sy>1)add(sx,sy+.5);if(y1-sy>.6)add(sx,y1-.5);add(sx,y1);add(sx+(gx>sx?.5:-.5),y1)}
      add(gx,y1);add(gx,b.y+b.n-GENART.gate);return o}
    return l};
  const a=lead(l);return a.length?rev(lead(rev(a))):a}
/* (the gates of the rings of walls on the map (world/mapplan.js MapPlan gates; the owner, 2026-12-07: "make sure ... the gates are
   connected to road correctly": the painted road crossed the wall aslant or off the gate's middle, up to 10 px, at 57 of 62): each
   {x, y: its middle, ux, uy: its way out, hw: half its opening (tiles)}; none with the map's walls off. wallSig: their
   signature, kept on the plan (P.gsig): a ring raised or changed with other gates paints its roads again (world/townwalls.js
   TownWall.repaint)) */
const WALL_OUT={N:[0,-1],S:[0,1],W:[-1,0],E:[1,0]};
function wallGates(){const o=[];if(typeof TownWall==='undefined'||typeof TOWN_WALL==='undefined'||!TOWN_WALL.on)return o;
  for(const t of TOWNS){const r=TownWall.of(t);if(!r)continue;const p=r.plan;
    for(const g of p.gates){const [x,y]=p.px(g.x+g.w/2,g.y+g.h/2),[ux,uy]=WALL_OUT[g.side];o.push({x:x/TILE,y:y/TILE,ux,uy,hw:(ux?g.h:g.w)/4})}}
  return o}
const wallSig=GW=>GW.map(g=>g.x+','+g.y+','+g.ux+','+g.uy+','+g.hw).join(';');
// (a line through a gate of GW (wallGates) run straight on its axis through its middle (a wider gate's: the middle of the tile it
//  crosses), GENART.wall [in, out] tiles either side of the wall: the points it had there put on the axis, half a tile apart, so
//  the softening bends it only beyond; an end there stays as far along)
function wallLead(l,GW){const [Li,Lo]=GENART.wall;
  for(const g of GW){const n=l.length>>1,s=j=>(l[2*j]-g.x)*g.ux+(l[2*j+1]-g.y)*g.uy,c=j=>(l[2*j+1]-g.y)*g.ux-(l[2*j]-g.x)*g.uy;let k=-1,c0=0;
    for(let j=0;j+1<n;j++){const a=s(j),b=s(j+1);if(a*b>0||a===b)continue;const q=c(j)+(c(j+1)-c(j))*a/(a-b);if(Math.abs(q)<=g.hw+1){k=j;c0=q;break}}
    if(k<0)continue;const a0=g.hw<=.5?0:Math.max(-g.hw+.5,Math.min(g.hw-.5,Math.round(c0+g.hw-.5)-g.hw+.5)),d=s(k+1)>s(k)?1:-1;
    const zone=j=>s(j)>-Li&&s(j)<Lo&&Math.abs(c(j)-a0)<Li+Lo;let A=k,B=k+1;while(A>=0&&zone(A))A--;while(B<n&&zone(B))B++;
    const s0=A>=0?(d>0?-Li:Lo):s(0),s1=B<n?(d>0?Lo:-Li):s(n-1),m=Math.max(1,Math.round(Math.abs(s1-s0)*2)),o=l.slice(0,2*(A+1));
    for(let i=0;i<=m;i++){const v=s0+(s1-s0)*i/m;o.push(g.x+g.ux*v-g.uy*a0,g.y+g.uy*v+g.ux*a0)}
    l=o.concat(l.slice(2*B))}
  return l}
// (a line passing through a holding's centre and its yard, both its ends outside it (a road laid past a centre of 64 or 128 px,
//  larger than the tile it was laid to), cut there: each side then ends in the yard and is led to the gate as an end is (gateLead),
//  as lots.js roadsToGates leads its tiles; never a road through a centre)
function cutThrough(l,boxes){const m=GENART.yard,E=1e-6,inB=(b,x,y)=>x>=b.x-m-E&&x<=b.x+b.n+m+E&&y>=b.y-m-E&&y<=b.y+b.n+m+E,n=l.length;
  for(const b of boxes){if(inB(b,l[0],l[1])||inB(b,l[n-2],l[n-1]))continue;const x0=b.x-m,y0=b.y-m,x1=b.x+b.n+m,y1=b.y+b.n+m;
    for(let j=2;j<n;j+=2){const ax=l[j-2],ay=l[j-1],dx=l[j]-ax,dy=l[j+1]-ay;let t0=0,t1=1,ok=true;
      for(const [p,q] of [[-dx,ax-x0],[dx,x1-ax],[-dy,ay-y0],[dy,y1-ay]]){if(!p){if(q<0)ok=false;continue}const r=q/p;if(p<0)t0=Math.max(t0,r);else t1=Math.min(t1,r)}
      if(!ok||t0>t1||t0<=0)continue;
      // (it comes in on this leg: on along it to where it goes out (this leg or a later one), and the two sides cut there)
      let k=j,u1=t1;while(k<n&&inB(b,l[k],l[k+1])){k+=2;const bx=l[k-2],by=l[k-1],ex=l[k]-bx,ey=l[k+1]-by;let s1=1;for(const [p,q] of [[ex,x1-bx],[-ex,bx-x0],[ey,y1-by],[-ey,by-y0]])if(p>0)s1=Math.min(s1,q/p);u1=s1}
      const A=l.slice(0,j).concat([ax+dx*t0,ay+dy*t0]),bx=l[k-2],by=l[k-1],B=[bx+(l[k]-bx)*u1,by+(l[k+1]-by)*u1].concat(l.slice(k));
      return cutThrough(A,boxes).concat(cutThrough(B,boxes))}}
  return[l]}
// (each end of a softened line that stops on another's way (a fork, a junction) carried on to the nearest point of that line as
//  softened, within GENART.join tiles: the softening moves a line off the point its end was snapped to); not an end at a gate or a
//  bridge's end (at(x, y))
function joinEnds(LS,at){const J=GENART.join,bb=LS.map(([l])=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(let j=0;j<l.length;j+=2){a=Math.min(a,l[j]);b=Math.min(b,l[j+1]);c=Math.max(c,l[j]);d=Math.max(d,l[j+1])}return[a-J,b-J,c+J,d+J]});
  LS.forEach(([l],n)=>{for(const e of [0,1]){const px=e?l[l.length-2]:l[0],py=e?l[l.length-1]:l[1];let best=J*J,bx=0,by=0,hit=false;if(at(px,py))continue;
    LS.forEach(([m],q)=>{const B=bb[q];if(q===n||px<B[0]||py<B[1]||px>B[2]||py>B[3])return;
      for(let j=2;j<m.length;j+=2){const ax=m[j-2],ay=m[j-1],vx=m[j]-ax,vy=m[j+1]-ay,L=vx*vx+vy*vy,t=L?Math.max(0,Math.min(1,((px-ax)*vx+(py-ay)*vy)/L)):0,x=ax+vx*t,y=ay+vy*t,d=(x-px)*(x-px)+(y-py)*(y-py);
        if(d<best){best=d;bx=x;by=y;hit=true}}});
    if(hit&&best>1e-4){if(e)l.push(bx,by);else l.unshift(bx,by)}}})}
// (a line's end on a crossing's water (a stretch laid from the middle of its deck) moved back to the middle of the crossing's end
//  tile on the line's side, the points it passes over on the way dropped (that tile's own too: no leg of no length, which
//  straightOn cannot turn onto the axis); but a road leaving a ford sideways, off its middle onto
//  the bank, starts where it is, in the shallows)
function offDeck(l,XE){const at=(x,y)=>Math.floor(y)*MW+Math.floor(x),cen=t=>[t%MW+.5,(t-t%MW)/MW+.5];
  const fix=l=>{const n=l.length,e=n>=4&&XE.get(at(l[0],l[1]));if(!e||e[1]>=0)return l;const c=e[0],[ix,iy]=cen(c.i),[jx,jy]=cen(c.j),A=(x,y)=>(x-ix)*(jx-ix)+(y-iy)*(jy-iy),a0=A(l[0],l[1]);
    if(c.kind==='ford'&&Math.abs(A(l[2],l[3])-a0)<.7071*Math.hypot(l[2]-l[0],l[3]-l[1])*Math.hypot(jx-ix,jy-iy))return l;
    const [ex,ey]=A(l[2],l[3])<a0?[ix,iy]:[jx,jy],ae=A(ex,ey);let q=2;while(q<n-2&&(A(l[q],l[q+1])-a0)*(ae-a0)>0&&Math.abs(A(l[q],l[q+1])-a0)<Math.abs(ae-a0))q+=2;
    if(q<n&&Math.abs(l[q]-ex)<.02&&Math.abs(l[q+1]-ey)<.02)q+=2;
    return[ex,ey,...l.slice(q)]};
  return revLine(fix(revLine(fix(l))))}
// (a line's crossings met straight: where the line comes to the middle of a crossing's end tile from the land, on its way onto
//  the crossing (the next point the other end's middle) or ending there, a point is put on the crossing's axis on the land side
//  (GENART.lead tiles out, at most half the way to that next point, less as the way turns off the axis there; off a bridge, the whole
//  lead where it turns back, GENART.back tiles, so the turn comes clear of the ramp), so the softened
//  line runs onto it on its axis; a bridge's deck is met at that end by a ramp of road on its axis, as wide as the deck is inside,
//  narrowing to the road's width over GENART.ramp px or that straight run (seg, once an end). XE: each crossing end's tile to [the
//  crossing, its other end's tile], each of its water tiles to [the crossing, -1])
function straightOn(l,XE,k,ramped,seg){const G=GENART,o=[],n=l.length,mid=v=>Math.abs(v-Math.floor(v)-.5)<.02,at=(x,y)=>Math.floor(y)*MW+Math.floor(x);
  for(let j=0;j<n;j+=2){const x=l[j],y=l[j+1],e=mid(x)&&mid(y)?XE.get(at(x,y)):null;if(!e||e[1]<0){o.push(x,y);continue}
    const [c,ot]=e,ox=ot%MW+.5,oy=(ot-ot%MW)/MW+.5,on=q=>q>=0&&q<n&&Math.abs(l[q]-ox)<.02&&Math.abs(l[q+1]-oy)<.02,b=on(j-2),a=on(j+2);
    if(!b&&!a&&j&&j<n-2){o.push(x,y);continue}
    const L=Math.hypot(x-ox,y-oy),ux=(x-ox)/L,uy=(y-oy)/L;let d=G.lead;
    if(j&&!b||j<n-2&&!a){const q=j&&!b?j-2:j+2,dx=l[q]-x,dy=l[q+1]-y,h=Math.hypot(dx,dy);const cs=(dx*ux+dy*uy)/h;const bk=cs<0&&c.kind==='bridge';d=Math.min(bk?G.back:G.lead,.5*h*(bk?1:Math.max(.25,cs)))}
    if(j&&!b)o.push(x+ux*d,y+uy*d);o.push(x,y);if(j<n-2&&!a)o.push(x+ux*d,y+uy*d);
    const key=c.i===at(x,y)?'i':'j';if(c.kind!=='bridge'||ramped.has(c[key]))continue;ramped.add(c[key]);
    const hor=Math.abs(uy)<.5,lo=(hor?x-ox:y-oy)<0,u=lo?Math.floor(hor?x:y)*TILE+TILE-2:Math.floor(hor?x:y)*TILE+2,u1=u+(lo?-1:1)*(Math.max(2,Math.min(G.ramp,d*TILE*.75))+2),m=(hor?y:x)*TILE,g=2+k+(c.stone?2:0);
    if(hor)seg(u,m,u1,m,g);else seg(m,u,m,u1,g)}
  return o}
// is map pixel (x, y) water (1) or land (0): the water's field there over a half. The field: the tiles round it (water 1, land 0, off
// the map water) read between their middles a quadratic B-spline's way (a straight shore stays on its tiles' edge, a staircase of
// tiles reads as a slope, a corner as an arc), or bilinearly where that is more (a lone water tile or a quest chain of them keeps its
// size), its edge moved by a smooth noise (GENART.wob px either way): rounded lakes and smooth bends, each shore within some 6 px of
// its tiles' edge (passing stays by tile; the land's nature keeps clear of the water: worldnature.js spec.wet and round)
function wpx(K,x,y){const n=wnb(K,x>>4,y>>4,WN9);for(let k=1;k<9;k++)if(n[k]!==n[0])return wpxN(n,x,y);return n[0]}
// (WNP: a pond's water among the nine wnb last read, whose shore wobbles GENART.pond px, not wob: a small pond round, not a box)
let WNP=false;
// (the 3 x 3 tiles round tile (tx, ty) as wpx reads them, into n: 1 water or off the map, 0 land, row by row; wpxN: wpx with them
//  read, a tile's pixels with one wnb. The noise moves the field a tenth at most (GENART.wob/16 either way): where the field lies
//  farther from a half than that (everywhere, when all nine are alike) the pixel is what the field says, the noise not read)
const WN9=new Uint8Array(9);
function wnb(K,tx,ty,n){WNP=false;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const p=tx+a,q=ty+b,k=p<0||q<0||p>=MW||q>=MH?1:K[q*MW+p];n[(b+1)*3+a+1]=k>0?1:0;if(k===5)WNP=true}return n}
function wpxN(n,x,y){const u=((x&15)+.5)/16-.5,v=((y&15)+.5)/16-.5;
  const qa=(.5-u)*(.5-u)/2,qb=.75-u*u,qc=(.5+u)*(.5+u)/2,m01=n[3],m11=n[4],m21=n[5],r0=qa*n[0]+qb*n[1]+qc*n[2],r1=qa*m01+qb*m11+qc*m21,r2=qa*n[6]+qb*n[7]+qc*n[8];
  const fq=(.5-v)*(.5-v)/2*r0+(.75-v*v)*r1+(.5+v)*(.5+v)/2*r2,ix=u<0?-1:1,iy=v<0?-1:1,au=u<0?-u:u,av=v<0?-v:v;
  const fl=(1-av)*((1-au)*m11+au*(ix<0?m01:m21))+av*((1-au)*n[(iy+1)*3+1]+au*n[(iy+1)*3+ix+1]);
  const f=fq>fl?fq:fl,wb=WNP?GENART.pond[0]:GENART.wob,ws=WNP?GENART.pond[1]:6,nr=wb/16+1e-9;return f>.5+nr?1:f<.5-nr?0:f+(wnoise1(x/ws,y/ws,27)-.5)*wb/8>.5?1:0}
// (each pixel's distance to the edge between water and land, W x H of mask M: 1 px steps, 1.414 diagonal; at most 16. The passes
//  kept to the 16-px blocks by an edge's (R: those with one in them or in a block beside them); a pixel of any other is 17 px or
//  more from the edge and stays 16)
function* wdist(M,W,H){const D=new Float32Array(W*H).fill(16),BW=(W+15)>>4,BH=(H+15)>>4,R=new Uint8Array(BW*BH);let any=false;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,m=M[i];if(x>0&&M[i-1]!==m||x<W-1&&M[i+1]!==m||y>0&&M[i-W]!==m||y<H-1&&M[i+W]!==m){D[i]=.5;any=true;
    const bx=x>>4,by=y>>4;for(let b=Math.max(0,by-1);b<=Math.min(BH-1,by+1);b++)for(let a=Math.max(0,bx-1);a<=Math.min(BW-1,bx+1);a++)R[b*BW+a]=1}}
  if(!any)return D;
  yield;for(let y=0;y<H;y++){if(!(y&63))yield;const rb=(y>>4)*BW;for(let x=0;x<W;x++){if(!R[rb+(x>>4)]){x|=15;continue}const i=y*W+x;let d=D[i];if(x>0)d=Math.min(d,D[i-1]+1);if(y>0){d=Math.min(d,D[i-W]+1);if(x>0)d=Math.min(d,D[i-W-1]+1.414);if(x<W-1)d=Math.min(d,D[i-W+1]+1.414)}D[i]=d}}
  for(let y=H-1;y>=0;y--){if(!(y&63))yield;const rb=(y>>4)*BW;for(let x=W-1;x>=0;x--){if(!R[rb+(x>>4)]){x&=~15;continue}const i=y*W+x;let d=D[i];if(x<W-1)d=Math.min(d,D[i+1]+1);if(y<H-1){d=Math.min(d,D[i+W]+1);if(x<W-1)d=Math.min(d,D[i+W+1]+1.414);if(x>0)d=Math.min(d,D[i+W-1]+1.414)}D[i]=d}}
  return D}
// (the water tile a pixel of tile (tx, ty) belongs to: its own, else the nearest round it, one of kind no (a bridge's water) only if
//  there is no other; -1 none)
const WNEAR=[[0,0],[0,-1],[0,1],[-1,0],[1,0],[-1,-1],[1,-1],[-1,1],[1,1]];
function wnear(K,tx,ty,no){for(const [a,b] of WNEAR){const u=tx+a,v=ty+b;if(u>=0&&v>=0&&u<MW&&v<MH&&K[v*MW+u]&&K[v*MW+u]!==no)return v*MW+u}return no?wnear(K,tx,ty):-1}
// the ground of the window x0, y0, w×h (px) into D, its RGBA, a row of pixels a step; only its pixels in I painted, what lies round
// them read alike (paintSteps: the whole window, its apron too, since a range's foot and rim read the ground beside them)
function* artGenGround(P,D,x0,y0,w,h,I,keep){
  const MG=GENART.margin,X0=x0-MG,Y0=y0-MG,RW=w+2*MG,RH=h+2*MG,M=new Uint8Array(RW*RH),N9=new Uint8Array(9),K=P.wk,Rv=WM.river,G=GENART;
  // (a tile whose 8 neighbours are all its kind is that kind to its every pixel: only the tiles at an edge are worked a pixel at a time)
  const kd=(u,v)=>u<0||v<0||u>=MW||v>=MH||K[v*MW+u]>0?1:0;
  for(let ty=Y0>>4;ty<=(Y0+RH-1)>>4;ty++){for(let tx=X0>>4;tx<=(X0+RW-1)>>4;tx++){const k=kd(tx,ty);let same=true;for(let b=-1;b<=1&&same;b++)for(let a=-1;a<=1;a++)if(kd(tx+a,ty+b)!==k){same=false;break}
      const ya=Math.max(Y0,ty*16),yb=Math.min(Y0+RH,ty*16+16),xa=Math.max(X0,tx*16),xb=Math.min(X0+RW,tx*16+16);
      if(!same)wnb(K,tx,ty,N9);for(let y=ya;y<yb;y++){const o=(y-Y0)*RW-X0;if(same)M.fill(k,o+xa,o+xb);else for(let x=xa;x<xb;x++)M[o+x]=wpxN(N9,x,y)}}
    yield}
  const DT=yield* wdist(M,RW,RH);yield;
  if(keep)Object.assign(keep,{M,DT,X0,Y0,RW,RH});// (the water mask and distances, for the finer terrain: tileatlas.js atlasChunk)
  const tx0=x0>>4,ty0=y0>>4,tx1=(x0+w-1)>>4,ty1=(y0+h-1)>>4,LW=tx1-tx0+2,LG=new Float32Array(LW*(ty1-ty0+2)),DG=new Float32Array(LW*(ty1-ty0+2)),dep=P.dep;
  for(let y=ty0;y<=ty1+1;y++)for(let x=tx0;x<=tx1+1;x++){const k=(y-ty0)*LW+x-tx0;LG[k]=(fbm(x/4.5,y/4.5,77)-.5)*2;
    let s=0,n=0;for(const [a,b] of [[0,0],[-1,0],[0,-1],[-1,-1]]){const tx=x+a,ty=y+b;if(tx<0||ty<0||tx>=MW||ty>=MH)continue;s+=Math.min(4,dep[ty*MW+tx]===9?4:dep[ty*MW+tx]);n++}DG[k]=n?s/n:4}
  // (the rivers' share of the water round each tile corner (its 2 x 2 tiles, else its 4 x 4): a river's tones run into a lake's;
  //  and their width there (WG, 1-3): a river's shading runs on from a narrow stretch into a wide one, no square)
  const RG=new Float32Array(LW*(ty1-ty0+2)),WG=new Float32Array(LW*(ty1-ty0+2)),rs=(x,y,r,o)=>{let n=0,m=0,wd=0;for(let b=-r;b<r;b++)for(let a=-r;a<r;a++){const u=x+a,v=y+b;if(u<0||v<0||u>=MW||v>=MH)continue;const k=K[v*MW+u];if(k){n++;if(k>1&&(k<4||Rv[v*MW+u]&3)){m++;wd+=Math.max(1,Rv[v*MW+u]&3)}}}
    if(!n)return false;o[0]=m/n;o[1]=m?wd/m:1;return true};
  for(let y=ty0;y<=ty1+1;y++)for(let x=tx0;x<=tx1+1;x++){const o=[0,1],q=(y-ty0)*LW+x-tx0;if(!rs(x,y,1,o))rs(x,y,2,o);RG[q]=o[0];WG[q]=o[1]}
  const WL=CLIMS.map(c=>WATER_RGB[c]),CVG=coverGrids(P,tx0,ty0,tx1,ty1,LW),cv=[0,0,0],FD=P.fd,FG=G.ford,CM=new ClimMix(tx0,ty0,tx1,ty1,LW),SW=CLIMS.indexOf('swamp'),FRI=CLIMS.indexOf('frost');
  const T=(o)=>CLIMS.map(c=>o[c]),FOAM=T(SEA_FOAM),SH0=CLIMS.map(c=>SHORE_RGB[c][0]),SH1=CLIMS.map(c=>SHORE_RGB[c][1]),MD=T(MUD),B0=T(FG.bed0),B1=T(FG.bed1),RP=T(FG.rip),T0=T(FG.track0),T1=T(FG.track1);
  const TK=coverTiles(CVG,LW,ty1-ty0+1),PK=[GRASS_F,...COVERS.map(L=>L.F)],C3=[0,0,0];
  for(let y=I.y;y<I.y+I.h;y++){const ty=y>>4,fy=(y&15)/16;let b4x=-1,b4=0;// (b4: the light's grain, a value each 4 x 4 px)
    for(let x=I.x;x<I.x+I.w;x++){const tx=x>>4,fx=(x&15)/16,o=((y-y0)*w+x-x0)*4,r=(y-Y0)*RW+x-X0,dd=DT[r],f=FD[ty*MW+tx];
      const q=(ty-ty0)*LW+tx-tx0;let c;
      if(M[r]){const P3=palAt(CM,WL,q,fx,fy),k=CM.k,rw=bil(RG,q,LW,fx,fy);let cl=null;
        // (a lake's or the sea's tones by depth, with the pale halo along its shore; a river's by width, lighter at its banks)
        if(rw<1){const d=bil(DG,q,LW,fx,fy);cl=d<1.5?mixc(P3[0],P3[1],Math.max(0,d-.5)):mixc(P3[1],P3[2],Math.min(1,(d-1.5)/2.5));
          if(dd<G.halo){const hk=Math.min(1,(1-dd/G.halo)*(.35+.9*wnoise2(x/9,y/9,23)));cl=mixc(cl,mixc(P3[0],[232,242,238],.45),hk*.8)}}
        if(rw>0){const wr=bil(WG,q,LW,fx,fy),t1=Math.min(1,dd/(2+wr*2));c=mixc(P3[0],P3[1],.2+.6*t1);if(wr>2)c=mixc(c,P3[2],Math.max(0,Math.min(1,(dd-5)/8))*.6*(wr-2));
          const sw=CM.share(SW);if(sw>0)c=mixc(c,[56,92,100],.35*sw);if(dd<1.2)c=mixc(c,[200,190,150],.2);if(cl)c=mixc(cl,c,rw)}else c=cl;
        if(rw<.5){if(dd<1.3&&hs(x,y,4)>.3)c=CM.tone(FOAM,k);
          else if(dd>3.5&&dd<G.halo-1){const sy=y>>2,sx=x+(sy&1)*4;if(hs(sx>>3,sy,29)<.08&&(sx&7)<4&&(y&3)===1)c=mixc(c,[255,255,255],.4)}}
        // (a ford: its shallows, the water lightened toward its bed (gravel, sand, mud, slush) and soft into the river, the bed showing
        //  through in pebbles light and dark, in clusters; short ripples across the flow (along its line), a few px each, here and
        //  there; the frost's ice plates at their edges)
        if(f){const sh=fordAt(P,f,x,y);if(sh>0){const b0=CM.tone(B0,k),lv=Math.min(2,Math.floor(sh*3+BAYER4[(y&3)*4+(x&3)]*.9));
          if(lv)c=mixc(c,mixc(P3[0],b0,FG.tint),FG.bed[lv-1]);
          const n=hs(x,y,f+61);if(lv===2&&wnoise2(x/4,y/4,f+60)>.55){if(n<FG.peb)c=mixc(c,CM.tone(B1,k),.7);else if(n>1-FG.peb)c=mixc(c,b0,.85)}
          const e=sh*sh*(3-2*sh);
          const hz=P.fords[f-1][4],u=hz?x:y,v=hz?y:x;if(e>.3&&!(v&1)&&hs((u+Math.floor(hs(v,f,72)*5))/5|0,v,f+70)<FG.ripple*e)c=mixc(c,CM.tone(RP,k),.55);
          const fs=CM.share(FRI);if(fs>.5&&sh<FG.ice[1]){const m=wnoise2(x/3,y/3,f+80);if(m>FG.ice[0])c=m>FG.ice[0]+.04?mixc(c,[238,245,251],.9*fs):mixc(c,[168,194,218],.7*fs)}}}
        if(hs(x>>1,y,8)<.02)c=mixc(c,[255,255,255],.25)}
      else{const L=bil(LG,q,LW,fx,fy);if(x>>2!==b4x){b4x=x>>2;b4=hs(b4x,y>>2,3)}let v=.5+.38*L+.22*(b4-.5);v=Math.max(0,Math.min(1,v));const tk=TK[q];
        if(tk<4)c=litSpk(PK[tk],v,hs(x,y,9),C3);else{cv[0]=bil(CVG[0],q,LW,fx,fy);cv[1]=bil(CVG[1],q,LW,fx,fy);cv[2]=bil(CVG[2],q,LW,fx,fy);c=landRGB(v,cv,x,y)}
        if(dd<7&&(f||dd<4.5)){const k=CM.at(q,fx,fy);
          if(dd<4.5){const j=wnear(K,tx,ty,4);if(j>=0){const kj=K[j];
            if(P.pk[j]&&P.pk[j]<3){if(dd<G.bank+1)c=mixc(c,pgr(P.pk[j]===2?PEB:CM.tone(MD,k),v,x,y),.6*Math.min(1,(G.bank+1-dd)/2));if(P.pk[j]===2&&dd<G.bank+1&&hs(x,y,14)<.3)c=mixc(c,pgr([96,94,90],v,x,y),.6)}
            else if(kj===1||kj===5){let s0=CM.tone(SH0,k),s1=CM.tone(SH1,k);if(kj===5){s0=pgr(s0,v,x,y);s1=pgr(s1,v,x,y)}if(dd<G.sand)c=dd<1.3?mixc(s0,s1,.5):hs(x,y,13)<.15?s1:s0;else if(dd<G.sand+1.5)c=mixc(c,s0,.45*(1-(dd-G.sand)/1.5))}
            else if(Rv[j]&8){if(dd<2.8)c=mixc(c,[190,182,162],.6);if(dd>=1.8&&dd<2.9&&(x+y)%3===0)c=mixc(c,[104,98,86],.7)}
            else if(dd<G.bank+1)c=mixc(c,CM.tone(MD,k),.55*Math.min(1,(G.bank+1-dd)/2))}}
          // (where a ford's shallows meet the land, its bank: the bed's gravel (sand, mud, slush), dappled)
          if(f){const sh=fordAt(P,f,x,y)*Math.min(1,(7-dd)/3);if(sh>0)c=mixc(c,hs(x,y,f+62)<.3?CM.tone(B1,k):CM.tone(B0,k),.55*sh)}}
        // (a ford's track down each bank to the water: worn dirt, its ruts and pebbles, ragged at its edge)
        if(f){const tk=fordTrack(P,f,x,y);if(tk>0){const k=CM.at(q,fx,fy),n=hs(x,y,f+63);c=mixc(c,n<.3?CM.tone(T1,k):n>.96?CM.tone(B0,k):CM.tone(T0,k),Math.min(1,tk*(.75+.3*hs(x>>1,y>>1,f+64))))}}}
      D[o]=c[0];D[o+1]=c[1];D[o+2]=c[2];D[o+3]=255}
    if(!((y-y0+1)&3))yield}
}
// (a pond's or an oasis's bank tone c lit v (the ground's light and grain there) and dappled at pixel (x, y): GENART.pgrain)
const pgr=(c,v,x,y)=>{const s=1+(v-.5)*GENART.pgrain[0]+(hs(x,y,15)-.5)*2*GENART.pgrain[1];return[c[0]*s,c[1]*s,c[2]*s]};
// (how shallow a ford f's water is at pixel (x, y), 0-1: within GENART.ford.w of its line bank to bank (a bar wandering off it in
//  an S), more or less along it, its edge ragged and soft over ford.soft px; round at each end, over the bank)
const fordAt=(P,f,x,y)=>{const [ax,ay,bx,by]=P.fords[f-1],vx=bx-ax,vy=by-ay,L=vx*vx+vy*vy,ex=x+.5-ax,ey=y+.5-ay,t=Math.max(0,Math.min(1,(ex*vx+ey*vy)/L)),dx=ex-vx*t,dy=ey-vy*t,F=GENART.ford;
  // (the bar's middle wanders off the line along the way (bend px either way), an S across the river (bend2), back on it at each end)
  const sl=Math.sqrt(L),w=(wnoise(t*sl/16,f*7+2)-.5)*2*F.bend*Math.sin(Math.PI*t)+F.bend2*(f&1?1:-1)*Math.sin(2*Math.PI*t),p=(dx*vy-dy*vx)/sl-w,q=(dx*vx+dy*vy)/sl;
  return Math.max(0,Math.min(1,(F.w*(1-F.width/2+F.width*wnoise(t*sl/5,f*7))+(wnoise1(x/F.rag[0],y/F.rag[0],f+47)-.5)*F.rag[2]+(wnoise1(x/F.rag[1],y/F.rag[1],f+48)-.5)*F.rag[3]-Math.sqrt(p*p+q*q))/F.soft))};
// (how much of a ford f's track lies on pixel (x, y), 0-1: along its line from bank to bank and on up each bank GENART.ford.run px
//  past the end tile's middle, thinning out there; ford.tw px either side of the line, which wanders a px or so, its edge ragged)
const fordTrack=(P,f,x,y)=>{const [ax,ay,bx,by]=P.fords[f-1],F=GENART.ford,vx=bx-ax,vy=by-ay,L=Math.sqrt(vx*vx+vy*vy),ex=x+.5-ax,ey=y+.5-ay,s=(ex*vx+ey*vy)/L,out=s<0?-s:s>L?s-L:0;
  if(out>=F.run)return 0;const d=Math.abs((ex*vy-ey*vx)/L+(wnoise(s/7,f*3+1)-.5)*2.2);return Math.max(0,Math.min(1,(F.tw+.8*(hs(x,y,f+65)-.5)-d)/1.1))*Math.min(1,(F.run-out)/6)};
// (how far inside a ford f's track pixel (x, y) lies, px, as roadAt reads a band: its half width less its distance from the track's
//  wandering line, -99 past its end)
const fordBand=(P,f,x,y)=>{const [ax,ay,bx,by]=P.fords[f-1],F=GENART.ford,vx=bx-ax,vy=by-ay,L=Math.sqrt(vx*vx+vy*vy),ex=x+.5-ax,ey=y+.5-ay,s=(ex*vx+ey*vy)/L,out=s<0?-s:s>L?s-L:0;
  return out>=F.run?-99:F.tw-Math.abs((ex*vy-ey*vx)/L+(wnoise(s/7,f*3+1)-.5)*2.2)};
// the roads over the window's ground (paintSteps, before the land's nature): each pixel by the band it lies deepest in (SC: half
// the band's width there, a road's a little more or less along the way, less its distance from the line; DL: that distance; KF: a
// great road's); its tones and its verge's dirt the climates' mixed by their covers there (roadPal: no line where a road crosses
// from one climate into another, the owner's fourth play-test). Returns the bands for the brooks crossing them (worldnature.js
// PX.WN_XING): at(x, y) SC there (-99: none, or a holding's centre or water), great(x, y) a great road's
// (how far the roads' bands reach from their lines, px: the widest's half, its verge and a pixel)
const ROAD_REACH=()=>Math.max(GENART.road[1]*1.15,GENART.deck[1])+GENART.verge+1;
// (how much of a pixel is a lane's (P.lane, GENART.wood), 0-1: the lane tiles read between their middles)
function laneW(L,x,y){const u=x/TILE-.5,v=y/TILE-.5,i=Math.floor(u),j=Math.floor(v),fx=u-i,fy=v-j,q=(a,b)=>a<0||b<0||a>=MW||b>=MH?0:L[b*MW+a];
  const a=q(i,j),b=q(i+1,j),c=q(i,j+1),d=q(i+1,j+1);return a+b+c+d?a+(b-a)*fx+(c-a)*fy+(a-b-c+d)*fx*fy:0}
// (how far pixel (x, y) lies inside the band of segment k (P.segs) as artGenRoads paints it where wf (laneW) is over 0: a track's
//  or a great road's half width (a little more or less along the way) narrower by GENART.wood.narrow, its line wandering
//  wood.wander px either way; its distance from that line into BD[1])
const BD=[0,0];
function segBand(S,k,x,y,wf){const a=S[k],b=S[k+1],vx=S[k+2]-a,vy=S[k+3]-b,g=S[k+4],L=Math.sqrt(vx*vx+vy*vy)||1e-9,ex=x+.5-a,ey=y+.5-b,u=(ex*vx+ey*vy)/L,WD=GENART.wood;
  const ov=u<0?-u:u>L?u-L:0,sd=(ex*vy-ey*vx)/L-(wnoise1(x/WD.sc,y/WD.sc,62)-.5)*2*WD.wander*wf,dl=Math.sqrt(ov*ov+sd*sd);
  BD[1]=dl;return BD[0]=(g<2?GENART.road[g]*(.88+.24*wnoise1(x/40,y/40,61))*(1-WD.narrow*wf):segW(g,Math.max(0,Math.min(1,u/L))))-dl}
// the ways' band at map pixel (x, y), the roads' from all of them (P.ST, P.SI: each tile's segments) and a ford's track's: how far
// inside the nearest it lies, px (over 0 its surface; -99 none near), as painted (a lane's narrowed and wandering), whatever window
// is painted: for the land's nature (a wood's lane, a ford's track through a wood, a brook beside a road)
function roadAt(P,x,y){if(x<0||y<0||x>=MW*TILE||y>=MH*TILE)return -99;const t=(y>>4)*MW+(x>>4),S=P.segs,R=ROAD_REACH(),wf=laneW(P.lane,x,y);let s=-99;
  for(let p=P.ST[t];p<P.ST[t+1];p++){const k=P.SI[p],v=segBand(S,k,x,y,S[k+4]<2?wf:0);if(BD[1]<=R&&v>s)s=v}
  const f=P.fd[t];if(f){const v=fordBand(P,f,x,y);if(v>s)s=v}return s}
/* a ferry in detail (ferryArt; the owner, 2026-11-15: "what is that wooden with the line things, can we improve the visuals? Give
   it more detail"): a landing out from each bank (len px long, its last 3 px on the shore) of planks across it (plank's tones, a
   dark gap between, a nail here and there, a worn track), a beam each side (lit, dark), its shade on the water, two piles each
   side standing in the water with a ripple at their feet, and a tall post at its tip (tie px high) the rope is made fast to; the
   rope across from post top to post top, twisted (rope: lit, dark, a dark twist every twist px), sagging sag px at its middle
   (east-west; seen from above, a north-south one runs straight), its shadow on the water below it (shadow px across, the posts'
   height down), broken; the raft gap px out from one landing (raft: [long, wide] px) of logs along it (log's tones, a seam between,
   pale ends), two battens across, a rail on its upstream side, its block on the rope (a post up to it), a crate or a barrel on
   deck, its shade and ripples at its ends. Posts stand up the screen whichever way the ferry runs.
   on false: as before */
const FERRY_ART={on:true,len:10,shade:'#22384c',ripple:'#8eb4cc',plank:['#8a6038','#906640','#845c36','#94683e','#88603a'],gap:'#5a3c22',nail:'#3e2818',worn:'#9c7248',
  beam:['#b08458','#3e2818'],post:['#c09464','#6a4628','#2a1a10'],pile:2,tie:5,rope:['#e0d0a0','#a8925e'],twist:3,sag:2,shadow:1,ropeShade:'#2e5270',
  gap0:3,raft:[13,10],log:['#86592f','#94683e','#7e5530','#9a6e44'],seam:'#3e2818',end:'#c8a274',batten:'#5a3c22',rail:['#c09464','#4a3018'],
  crate:['#b8915e','#6a4a2a','#dcb880'],barrel:['#7a5432','#3e2818','#a8a49a']};
function ferryArt(r,R,c,hor,mid,dir){const F=FERRY_ART,Q=(col,a,e,v0,v1)=>{if(e>a&&v1>v0)R(col,a,e,v0,v1)},h=(a,b,n)=>hs(a,b,c.i*5+n),pk=(L,a,b,n)=>L[Math.floor(h(a,b,n)*L.length)],P=(col,u,v)=>Q(col,u,u+1,v,v+1),
    S=(u,v)=>hor?[u,v]:[v,u],
    // (a post at (u, v) standing ht px up the screen: lit top, its body, a ripple at its foot (wet))
    post=(u,v,ht,wet)=>{const [x,y]=S(u,v);r(F.post[2],x,y-ht+1,1,ht);r(F.post[1],x,y-ht+2,1,Math.max(0,ht-3));r(F.post[0],x,y-ht+1,1,1);if(wet)r(F.ripple,x+(h(x,y,14)<.5?-1:1),y+1,1,1);return [x,y-ht+1]},tops=[];
  // (each landing: d the way out over the water; its shade, planks, beams, piles and tie post)
  for(const [t,d] of [[c.i,dir],[c.j,-dir]]){const e=hor?t%MW:(t/MW|0),u0=d>0?e*TILE+TILE-3:e*TILE+3-F.len,u1=u0+F.len,w0=d>0?u0+3:u0,w1=d>0?u1:u1-3,out=d>0?u1-1:u0,pin=out-d*(F.len-6);
    Q(F.shade,w0+(d>0?1:0),w1-(d>0?0:1),mid+3,mid+5);
    for(let u=u0,k=0;u<u1;u+=3,k++){const a=h(k,t,1)<.2?1:0,b=h(k,t,2)<.2?1:0,x=Math.min(u+2,u1);Q(pk(F.plank,k,t,3),u,x,mid-3+a,mid+3-b);Q(F.gap,x,Math.min(x+1,u1),mid-3,mid+3);
      if(h(k,t,4)<.25)P(F.nail,u,h(k,t,9)<.5?mid-2:mid+1)}
    for(let u=u0+1;u<u1-1;u++)if(h(u,t,5)<.3)P(F.worn,u,h(u,t,6)<.5?mid-1:mid);
    Q(F.beam[0],u0,u1,mid-4,mid-3);Q(F.beam[1],u0,u1,mid+3,mid+4);
    for(const u of [out,pin])for(const v of [mid-4,mid+3])post(u,v,F.pile,true);
    tops.push(post(out+d,mid-5,F.tie,true))}
  // (the rope from post top to post top: its sag, its twist, its broken shadow on the water below)
  const [A,B]=tops,n=Math.max(Math.abs(B[0]-A[0]),Math.abs(B[1]-A[1])),at=k=>[Math.round(A[0]+(B[0]-A[0])*k/n),Math.round(A[1]+(B[1]-A[1])*k/n+(hor?Math.sin(Math.PI*k/n)*F.sag:0))];
  for(let k=1;k<n;k++){const [x,y]=at(k);if(h(k,1,7)<.6)r(F.ropeShade,x+F.shadow,y+F.tie,1,1);r(k%F.twist?F.rope[0]:F.rope[1],x,y,1,1)}
  // (the raft out from the first landing: shade, logs, battens, rail, its load, the pole, its block on the rope)
  const [W,D]=F.raft,t0=dir>0?(hor?c.i%MW:c.i/MW|0)*TILE+TILE-3+F.len:(hor?c.i%MW:c.i/MW|0)*TILE+3-F.len,rf=dir>0?t0+F.gap0:t0-F.gap0-W,top=mid-4,bot=top+D;
  Q(F.shade,rf+1,rf+W+1,bot,bot+2);Q(F.seam,rf,rf+W,top,bot);
  for(let v=top+1,k=0;v<bot-1;v+=3,k++){const col=pk(F.log,k,c.i,8),s0=h(k,c.i,9)<.5?1:0,s1=h(k,c.i,10)<.5?1:0;Q(col,rf+s0,rf+W-s1,v,v+2);Q(F.end,rf+s0,rf+s0+1,v,v+2);Q(F.end,rf+W-1-s1,rf+W-s1,v,v+2)}
  for(const u of [rf+2,rf+W-3])Q(F.batten,u,u+1,top+1,bot-1);
  Q(F.rail[0],rf,rf+W,top,top+1);for(let u=rf;u<rf+W;u+=4)P(F.rail[1],u,top+1);
  const cu=rf+3+Math.floor(h(1,c.i,11)*(W-8));if(h(2,c.i,12)<.5){Q(F.crate[1],cu,cu+3,top+2,top+5);Q(F.crate[0],cu,cu+3,top+2,top+4);P(F.crate[2],cu,top+2);P(F.crate[1],cu+1,top+3)}
  else{Q(F.barrel[1],cu,cu+2,top+2,top+5);Q(F.barrel[0],cu,cu+2,top+2,top+4);P(F.barrel[2],cu,top+3);P(F.barrel[2],cu+1,top+3)}
  for(const u of [rf-1,rf+W])for(const v of [top+2,bot-3])if(h(u,v,13)<.7)P(F.ripple,u,v);
  const bu=rf+(W>>1),[bx,by]=S(bu,mid-5),ry=at(Math.round(n*(hor?(bx-A[0])/(B[0]-A[0]||1):(by-F.tie+1-A[1])/(B[1]-A[1]||1))))[1];
  if(hor)r(F.post[2],bx,ry,1,by-ry+1);else post(bu,mid-5,F.tie,true);r(F.post[0],bx,hor?ry:by-F.tie+1,1,1)
}
// a ferry over the window (OVER): its landings, its raft and the rope across (a bridge and a ford are the lab's: worldways.js)
function artGenXing(P,r,c){if(c.kind!=='ferry')return;const ax=c.i%MW,ay=(c.i-ax)/MW,bx=c.j%MW,by=(c.j-bx)/MW,hor=ay===by,hi=hor?Math.max(ax,bx):Math.max(ay,by),mid=(hor?ay:ax)*TILE+8;
  const R=(col,u0,u1,v0,v1)=>hor?r(col,u0,v0,u1-u0,v1-v0):r(col,v0,u0,v1-v0,u1-u0);ferryArt(r,R,c,hor,mid,hi===(hor?bx:by)?1:-1)}
/* the holdings' yards (the world-map building redesign, stage 3): each lot's model's ground layer, its snow's over it (structures.js
   lotYard: worn earth, cobbles, sand, mud, trodden snow; the model's own ragged edge, dithered out over its cell's last pixels),
   laid into the land under it before the roads and the land's nature, the land showing through by its material (TOWN_GROUND: a
   share; edge, more at its rim), so a yard takes the land's colour there, the climates' covers with it, and fades into it: never a
   patch of its own, never a square. Never over water (a shore's curve: wpx). A lot placed, taken away or changed is painted
   again (WorldArt relot) */
const TOWN_GROUND={earth:.2,cobble:.12,sand:.25,mud:.22,snow:.15,edge:.3};
function* townGround(P,D,x0,y0,w,h){const K=P.wk;
  for(const t of TOWNS)for(const l of t.lots||[]){const N=l.n*TILE,X=l.x*TILE,Y=l.y*TILE;if(!l.type||X>=x0+w||Y>=y0+h||X+N<=x0||Y+N<=y0)continue;
    const g=lotYard(t,l),G=g.d,M=g.N,k0=TOWN_GROUND[g.key]||TOWN_GROUND.earth,E=TOWN_GROUND.edge;let wet=false;
    for(let ty=l.y-1;ty<=l.y+l.n&&!wet;ty++)for(let tx=l.x-1;tx<=l.x+l.n;tx++)if(K[Math.max(0,Math.min(MH-1,ty))*MW+Math.max(0,Math.min(MW-1,tx))]){wet=true;break}
    for(let y=Math.max(Y,y0);y<Math.min(Y+M,y0+h);y++)for(let x=Math.max(X,x0);x<Math.min(X+M,x0+w);x++){const u=x-X,v=y-Y,s=(v*M+u)*4;if(!G[s+3]||wet&&wpx(K,x,y))continue;
      const rim=u===0||v===0||u===M-1||v===M-1||!G[s-1]||!G[s+7]||!G[s-M*4+3]||!G[s+M*4+3],f=1-k0-(rim?E:0),o=((y-y0)*w+x-x0)*4;
      D[o]+=(G[s]-D[o])*f;D[o+1]+=(G[s+1]-D[o+1])*f;D[o+2]+=(G[s+2]-D[o+2])*f}
    yield}}
// over the land's nature, drawn on a canvas g in map pixels, each pass over the tiles tx0..tx1, ty0..ty1 in the map's order (a
// chunk's and a tile round it: whatever reaches into it)
const OVER=[
  // the ferries that reach the window
  (P,r,tx0,ty0,tx1,ty1)=>{const inW=t=>{const x=t%MW,y=(t-x)/MW;return x>=tx0&&x<=tx1&&y>=ty0&&y<=ty1};for(const c of WM.crossings)if(c.kind==='ferry'&&(inW(c.i)||inW(c.j)||c.tiles.some(inW)))artGenXing(P,r,c)},
  // an ore vein: a few bright flecks of its metal low on the hill or mountain
  (P,r,tx0,ty0,tx1,ty1)=>{for(let ty=ty0;ty<=ty1;ty++)for(let tx=tx0;tx<=tx1;tx++){const t=tAt(tx,ty);if((t!==T_HILL&&t!==T_MOUNT)||DEP_AT[ty*MW+tx]<0)continue;const X=tx*TILE,Y=ty*TILE,h=k=>hs(tx,ty,k+40),col=GOODS[DEPOSITS[DEP_AT[ty*MW+tx]].g].col;
    for(let k=0;k<4;k++){const x=X+4+Math.floor(h(20+k)*8),y=Y+9+Math.floor(h(24+k)*5);r('#2a2620',x,y+1,2,1);r(col,x,y,2,1);if(k<2)r('#ffffff',x,y,1,1)}}}];
// the map's rect X, Y, w×h (px) painted onto g at (ox, oy), as steps (a generator: each a ms or so; the rect a chunk, or any rect):
// its window's ground, the trampled patches and the land's nature, kept to the rect, then what lies over them, clipped to it. The
// counts of what it painted (and how long it took) into rec
function* paintSteps(P,X,Y,w,h,g,ox,oy,rec){
  // (the world lab's painter, the only one (the owner, 2026-11-15: "use the LAB version ... Remove all old concepts"): the ground's
  //  water kept and its tiles' grounds, the yards and trampled patches over them, the ferries and ore; then the lab's terrain, ways
  //  and nature at the scene's resolution (tileatlas.js atlasChunk, the only painter (the owner, 2026-12-03: "Can we archive the standard and tiles in different folder? Use only atlas and no more option"): Standard's and Tiles'
  //  are in archive/painters/), and the game-px picture taken from it. The land is drawn lifted by its height, so a chunk's picture
  //  shows the land south of it too, as far as the highest lift (HE rows))
  const r=Math.max(1,rec.fine||1),Wp=MW*TILE,Hp=MH*TILE,HE=Math.min(h+Math.ceil(WORLD_TERRAIN.liftMax*WORLD_TERRAIN.lh/r),Hp-Y),
    t0=performance.now(),AP=PX.WN_APRON,x0=Math.max(0,X-AP),y0=Math.max(0,Y-AP),ww=Math.min(Wp,X+w+AP)-x0,wh=Math.min(Hp,Y+HE+AP)-y0,img=new ImageData(ww,wh),D=img.data,KP={};
  yield* artGenGround(P,D,x0,y0,ww,wh,{x:x0,y:y0,w:ww,h:wh},KP);
  const G0=new Uint8ClampedArray(D);
  for(const t of P.tramples){trample(P,D,x0,y0,ww,wh,t);yield}
  yield* townGround(P,D,x0,y0,ww,wh);
  rec.n={trees:0,fen:0,hills:0,peaks:0,decor:0,flat:0,rock:0,ms:0,tm:{},stand:{X:x0,Y:y0,w:ww,h:wh,cell:32,C:1,R:1,at:new Int32Array(2),L:[],E:[]}};
  const E=mkcv(w,HE),eg=E.getContext('2d',{willReadFrequently:true});eg.putImageData(img,x0-X,y0-Y,X-x0,Y-y0,w,HE);
  const tx0=Math.max(0,(X>>4)-1),ty0=Math.max(0,(Y>>4)-1),tx1=Math.min(MW-1,((X+w-1)>>4)+1),ty1=Math.min(MH-1,((Y+HE-1)>>4)+1),rr=(col,x,y,w,h)=>{eg.fillStyle=col;eg.fillRect(x,y,w||1,h||1)};
  for(const pass of OVER){yield;eg.save();eg.beginPath();eg.rect(0,0,w,HE);eg.clip();eg.translate(-X,-Y);pass(P,rr,tx0,ty0,tx1,ty1);eg.restore()}
  yield;yield* atlasChunk(rec,P,eg.getImageData(0,0,w,HE).data,G0,KP,X,Y,w,h,HE,x0,y0,ww,r);
  g.save();g.imageSmoothingEnabled=false;g.clearRect(ox,oy,w,h);g.drawImage(rec.fcv,ox,oy,w,h);g.restore();
  rec.ms=performance.now()-t0;
}
const runGen=gen=>{let r;while(!(r=gen.next()).done);return r.value};
// WorldArt: the painted map, by chunks (key cy*cols+cx).
//   ensure(): the plan (made when first needed).
//   chunk(cx, cy): a chunk's canvas, painted now if it isn't (kept in the LRU, cap chunks: 32 on a desktop, 20 on a phone; never
//     below the 6 a view can show).
//   draw(g, cam): blits the map under the view (cam.x, cam.y, VW×VH; whole pixels), painting a chunk in view at once if it must,
//     then queues the ring round the view, those the way the view moves first (as many as the cap leaves room for), and paints
//     them for slice ms (step), sliceView ms while one in view still waits for its fine paint.
//   step(ms): paints queued chunks for ms, a small step at a time (a chunk's painting resumes where it stopped).
//   invalidate(r): the map or its holdings changed: forget the plan (remade when next needed) and the chunks, all of them, or (r, a
//     rect of tiles) those within REACH tiles of it (enough for lots, plots, estates and camps; a change of tile kinds, mountains
//     above all, wants all). The whole picture repaints the same chunks when next asked.
//   whole(): the whole map as one canvas (the old worldCv: for the blit until render.js draws by chunks, the wiki and the tests;
//     painted chunk by chunk, chunks the LRU holds copied); sets NATURE.
//   mini(k): the minimap from the tile data, 1 px per k tiles (1: today's), kept until invalidate.
//   standing(x0, y0, x1, y1, fn): what stands on the map's rect (px, inclusive), from the standing index each chunk keeps with its
//     picture (engine/worldnature.js standIndex: the trees, the small things standing, the ranges' rock in column runs; a chunk
//     not painted yet is painted): fn(S, k) once for each entry k of a chunk's index S whose grid cells meet the rect (gfx/
//     depth.js); without fn, a list of {x, y (its foot), s (its sprite; null, a run of rock), dx, dy (where s is drawn), box (its
//     pixels in its chunk, [x0, y0, x1, y1])}, as the battle's props. A chunk not painted yet is skipped, never painted for it:
//     the lab's painter (paintSteps) keeps nothing in the index (what stands is a chunk's props, worldterrain.js), and a camp
//     laying out its tents (CampSite.tentOk) painted a chunk whole in a frame for an empty answer (6 s on a slowed phone, 2026-11-20).
//   deck(c): a bridge's picture (c, a crossing of WM.crossings), cut from the chunks' own drawing of it (artGenXing's rects, onto a
//     canvas of its own: the same pixels), clear round it: {cv, x, y (its corner, map px), foot (its last row)}; kept until
//     invalidate (world/ships.js: what sails under it).
//   bytes(): what it holds.
const WorldArt={
  plan:null,chunks:new Map(),jobs:new Map(),quick:new Map(),queue:[],miss:new Map(),pool:[],view:new Set(),full:null,dirty:new Set(),cnt:new Map(),minis:{},decks:new Map(),last:null,slice:4,sliceView:12,REACH:8,idleAt:-1e9,ahead:2,vel:0,hx:0,hy:0,frameMs:16,lastT:0,est:0,need:0,drawSpent:0,
  // (in play (the game's loop, not a test's page: liveOk) no chunk is ever painted whole in a frame: ART_PACE. In play: the loop
  //  gave the painter its time (idle) since the map was last drawn (idled), however long that frame took (a frame of 6 s made the next
  //  paint a chunk whole, 2026-11-20), or within ART_PACE.alive ms)
  liveOk:typeof location==='undefined'||!/[?&]test=/.test(location.search),idled:false,live(){return this.liveOk&&(this.idled||performance.now()-this.idleAt<ART_PACE.alive)},
  cap:typeof matchMedia==='function'&&matchMedia('(pointer: coarse)').matches&&Math.min(screen.width,screen.height)<900?20:32,
  get cols(){return Math.ceil(MW*TILE/CHUNK)},get rows(){return Math.ceil(MH*TILE/CHUNK)},
  ensure(){if(!this.plan){this.plan=worldArtPlan();ArtWorkers.planned()}return this.plan},// (a new plan: the painter workers' world sent again, ArtWorkers)
  rect(cx,cy){const X=cx*CHUNK,Y=cy*CHUNK;return[X,Y,Math.min(CHUNK,MW*TILE-X),Math.min(CHUNK,MH*TILE-Y)]},
  // a chunk's painting: its own canvas (one the LRU let go, if one fits), as steps
  // (fine: how much finer than a game px it is painted (render.js sceneRes); a fine chunk weighs r x r times as much, so fewer kept)
  get capNow(){return typeof sceneRes==='function'&&sceneRes()>1?Math.max(10,this.cap>>1):this.cap},
  start(cx,cy){const k=cy*this.cols+cx;let j=this.jobs.get(k);if(j)return j;const [,,w,h]=this.rect(cx,cy),i=this.pool.findIndex(c=>c.width===w&&c.height===h),cv=i>=0?this.pool.splice(i,1)[0]:mkcv(w,h);
    j=this.paintJob(cx,cy,typeof paintRes==='function'?paintRes():1,cv);this.jobs.set(k,j);return j},
  // (a chunk's painting at fine, onto cv (a new canvas if none): its steps, its record; no pool, no job kept (a painter worker's: paintworker.js))
  paintJob(cx,cy,fine,cv){const k=cy*this.cols+cx,[X,Y,w,h]=this.rect(cx,cy);cv=cv||mkcv(w,h);const rec={cx,cy,cv,fine};return{k,rec,gen:paintSteps(this.ensure(),X,Y,w,h,cv.getContext('2d', { willReadFrequently: true }),0,0,rec)}},
  done(j){if(j.quick)this.quick.delete(j.k);else{this.jobs.delete(j.k);ArtKeep.made(j.k,j.rec)}this.chunks.set(j.k,j.rec);for(const [k,c] of this.chunks){if(this.chunks.size<=this.capNow)break;if(this.view.has(k))continue;this.chunks.delete(k);this.recycle(c.cv)}},
  recycle(cv){if(cv&&cv.getContext&&this.pool.length<4)this.pool.push(cv)},// (a worker's picture is an ImageBitmap: never pooled)
  chunk(cx,cy){const k=cy*this.cols+cx,c=this.chunks.get(k);if(c){this.chunks.delete(k);this.chunks.set(k,c);return c.cv}const j=this.start(cx,cy);runGen(j.gen);this.done(j);return j.rec.cv},
  // (every chunk in the last view drawn that is known painted: nothing stands in for one still coming (render.js FightSnap))
  ready(){for(const k of this.view||[]){const cx=k%this.cols,cy=(k/this.cols)|0,[X,Y,w,h]=this.rect(cx,cy);if(typeof seenAny==='function'&&!seenAny(X,Y,X+w,Y+h))continue;if(!this.chunks.has(k))return false}return true},
  draw(g,cam){const W=MW*TILE,H=MH*TILE,x0=Math.max(0,cam.x),y0=Math.max(0,cam.y),x1=Math.min(W,cam.x+VW),y1=Math.min(H,cam.y+VH);if(x1<=x0||y1<=y0)return;
    const c0=Math.floor(x0/CHUNK),r0=Math.floor(y0/CHUNK),c1=Math.floor((x1-1)/CHUNK),r1=Math.floor((y1-1)/CHUNK);this.view=new Set();
    for(let cy=r0;cy<=r1;cy++)for(let cx=c0;cx<=c1;cx++)this.view.add(cy*this.cols+cx);
    const fr=typeof sceneRes==='function'?sceneRes():1;
    const live=this.live(),now=performance.now(),AP=ART_PACE;let wait=false;this.idled=false;for(const k of this.miss.keys())if(!this.view.has(k)||this.chunks.has(k))this.miss.delete(k);if(live&&!ArtWorkers.list.length)ArtWorkers.start();if(live)ArtKeep.boot();
    for(let cy=r0;cy<=r1;cy++)for(let cx=c0;cx<=c1;cx++){if(live&&!this.chunks.has(cy*this.cols+cx)){const k=cy*this.cols+cx;if(!this.miss.has(k))this.miss.set(k,now);if(this.standIn(g,cx,cy,x0,y0,x1,y1,cam))wait=true;continue}const cv=this.chunk(cx,cy),X=cx*CHUNK,Y=cy*CHUNK,sx=Math.max(x0,X),sy=Math.max(y0,Y),sw=Math.min(x1,X+cv.width)-sx,sh=Math.min(y1,Y+cv.height)-sy,c=this.chunks.get(cy*this.cols+cx);
      if(typeof seenAny==='function'&&!seenAny(sx,sy,sx+sw,sy+sh))continue;// (none of it known: nothing drawn, the fog alone: fog.js VIEW_SEEN)
      if(fr>1&&c&&c.fcv&&c.fr===fr)g.drawImage(c.fcv,(sx-X)*fr,(sy-Y)*fr,sw*fr,sh*fr,sx-cam.x,sy-cam.y,sw,sh);else g.drawImage(cv,sx-X,sy-Y,sw,sh,sx-cam.x,sy-cam.y,sw,sh)}
    // (ahead: the ring round the view, the way it moves first, as many as the cap leaves room for: those painted kept as freshly
    //  used, the rest queued; a job for a chunk no longer queued let go)
    if(this.last&&this.lastT){const dt=now-this.lastT;if(dt>0&&dt<500){this.vel+=(Math.hypot(cam.x-this.last.x,cam.y-this.last.y)/dt*1000-this.vel)*AP.ease;this.frameMs+=(dt-this.frameMs)*AP.ease}}this.lastT=now;
    //  (the way it moves: its heading eased over the frames (hx, hy), not one frame's step, so a walk aslant (a px across one frame, a px
    //   down the next) keeps one ring ahead and its jobs, not three in turn each let go before it is done; none while it stands; a leap
    //   forgets it)
    if(this.last){const ex=cam.x-this.last.x,ey=cam.y-this.last.y,l=Math.hypot(ex,ey);if(l>=CHUNK)this.hx=this.hy=0;else if(l>0){this.hx+=(ex/l-this.hx)*AP.turn;this.hy+=(ey/l-this.hy)*AP.turn}}
    const go=this.vel>AP.still,dx=go?(this.hx>AP.lean?1:this.hx<-AP.lean?-1:0):0,dy=go?(this.hy>AP.lean?1:this.hy<-AP.lean?-1:0):0,mx=(c0+c1)/2,my=(r0+r1)/2,ring=[];this.last={x:cam.x,y:cam.y};
    //  (ahead more rings the way it moves: a chunk walked into painted before, never in the frame)
    const A=this.ahead;for(let cy=r0-1-(dy<0?A:0);cy<=r1+1+(dy>0?A:0);cy++)for(let cx=c0-1-(dx<0?A:0);cx<=c1+1+(dx>0?A:0);cx++){const k=cy*this.cols+cx;if(cx<0||cy<0||cx>=this.cols||cy>=this.rows||this.view.has(k))continue;ring.push([(cx-mx)*dx+(cy-my)*dy,Math.hypot(cx-mx,cy-my),k,cx,cy])}
    ring.sort((a,b)=>b[0]-a[0]||a[1]-b[1]);ring.length=Math.min(ring.length,Math.max(0,this.capNow-this.view.size));
    for(let i=ring.length-1;i>=0;i--){const k=ring[i][2],c=this.chunks.get(k);if(c){this.chunks.delete(k);this.chunks.set(k,c)}}
    // (a chunk painted coarser than the scene now is (painted while the game loaded) painted again in the background, those in view first)
    const stale=k=>{const c=this.chunks.get(k);return !c||(c.fine||1)<fr};
    const at=k=>[k%this.cols,(k/this.cols)|0],ahead=ring.filter(q=>stale(q[2])),vs=[...this.view];
    if(!live)this.queue=[...vs.filter(k=>stale(k)&&this.chunks.has(k)).map(at),...ahead.map(q=>[q[3],q[4]])];
    else{
      // (in play: the chunks not painted yet, in view or ahead, by when they are wanted: the view's gap to each (game px), or, none of
      //  its land known yet, the later of that and your sight's gap to it (yourSight: the men's box and their reach); the work left
      //  of each, summed in that order, over the time before it is wanted at the view's speed: what the deadlines ask a frame (need).
      //  Then those in view painted coarser than the scene is)
      const S=typeof yourSight==='function'&&typeof VIEW_SEEN!=='undefined'&&VIEW_SEEN.on?yourSight():null,sp=Math.max(this.vel,AP.speed),est=this.est||AP.est,miss=[];
      for(const k of new Set([...vs,...ahead.map(q=>q[2])])){if(this.chunks.has(k))continue;const [cx,cy]=at(k),X=cx*CHUNK,Y=cy*CHUNK;let gap=Math.max(0,X-x1,x0-X-CHUNK,Y-y1,y0-Y-CHUNK);
        if(S&&S.m&&!seenAny(X,Y,X+CHUNK,Y+CHUNK))gap=Math.max(gap,Math.max(0,X-S.x1,S.x0-X-CHUNK,Y-S.y1,S.y0-Y-CHUNK)-S.rm);miss.push([cx,cy,gap,k])}
      miss.sort((p,q)=>p[2]-q[2]);let cum=0,rate=0;
      for(const [,,gap,k] of miss){const j=this.jobs.get(k);cum+=Math.max(est*AP.rest,est-(j&&j.spent||0));rate=Math.max(rate,cum/Math.max(AP.soon,gap/sp*1000))}
      this.need=Math.min(AP.most,rate*this.frameMs*AP.safety);
      this.queue=[...miss.map(q=>[q[0],q[1]]),...vs.filter(k=>stale(k)&&this.chunks.has(k)).map(at),...ahead.filter(q=>this.chunks.has(q[2])).map(q=>[q[3],q[4]])]}
    // (a chunk kept on the device comes from there: one the keeper is still to answer for waits a moment, unpainted: gfx/artkeep.js)
    if(ArtKeep.ok)this.queue=this.queue.filter(([cx,cy])=>!ArtKeep.ask(cx,cy));
    const keep=new Set(this.queue.map(([cx,cy])=>cy*this.cols+cx));
    // (a job no longer queued let go; in play keep of them kept while near the view, their work not lost when the way bends)
    for(const [k,j] of this.quick)if(!this.view.has(k)){this.quick.delete(k);this.recycle(j.rec.cv)}
    let spare=live?AP.keep:0;for(const [k,j] of this.jobs)if(!keep.has(k)){const [cx,cy]=at(k);if(spare>0&&cx>=c0-A-1&&cx<=c1+A+1&&cy>=r0-A-1&&cy<=r1+A+1){spare--;continue}this.jobs.delete(k);this.recycle(j.rec.cv)}
    // (sliceView ms a frame while a chunk in view still waits for its fine paint; those ahead in the frame's time left over once it is
    //  drawn (idle: main.js), slice ms here only while no game loop gives it that (the tests' frames))
    let inView=false;for(const k of this.view)if(stale(k)){inView=true;break}
    // (in play: what the frame has left, task ms at most; but land in view not painted gets must ms a frame at least, view at most,
    //  and the chunks ahead what their deadlines ask (need, most at most), the frame's time or not: the owner, 2026-12-02, "make it
    //  draw before camera reach it")
    if(live){const left=Math.min(FRAME_TIME.task,FrameBudget.left());this.drawSpent=this.step(wait?Math.max(AP.must,Math.min(AP.view,FrameBudget.left())):Math.max(Math.min(left,inView?this.sliceView:0),Math.min(AP.ahead,this.need||0)));return}
    this.step(inView?this.sliceView:performance.now()-this.idleAt<250?0:this.slice)},
  // (a chunk in view not painted yet, in play: the minimap's colours (mini, a px a tile) smoothed over its part of the view, as long
  //  as it takes; none where you know none of its land)
  standIn(g,cx,cy,x0,y0,x1,y1,cam){const [X,Y,w,h]=this.rect(cx,cy),sx=Math.max(x0,X),sy=Math.max(y0,Y),sw=Math.min(x1,X+w)-sx,sh=Math.min(y1,Y+h)-sy;
    if(sw<=0||sh<=0||(typeof seenAny==='function'&&!seenAny(sx,sy,sx+sw,sy+sh)))return false;
    g.save();g.imageSmoothingEnabled=true;g.drawImage(this.mini(1),sx/TILE,sy/TILE,sw/TILE,sh/TILE,sx-cam.x,sy-cam.y,sw,sh);g.restore();return true},
  // (the frame drawn: ms of its time left for the chunks ahead, slice at least while any are queued; then a piece of a painted
  //  chunk handed to the keeper, one a frame (a strip of its pixels: artkeep.js pump): main.js loop)
  keepLive(){this.idleAt=performance.now();this.idled=true},
  // Missing land is required drawing work, not speculative warming. Run a bounded slice before simulation/rendering
  // can exhaust the frame, using the previous view's queue; detail upgrades still use spare time only.
  prepare(ms){
    if(!this.liveOk||!(ms>0))return 0;
    this.keepLive();
    if(!this.queue.some(([cx,cy])=>!this.chunks.has(cy*this.cols+cx)))return 0;
    return this.step(ms);
  },
  idle(ms){this.keepLive();if(this.queue.length&&ms>0)this.step(ms);ArtKeep.pump();this.drawSpent=0},
  step(ms){if(!(ms>0))return 0;let Q=this.queue;if(ArtWorkers.feed(this)){const now=performance.now();Q=[...this.miss].filter(([k,t])=>now-t>ART_WORKERS.help).map(([k])=>[k%this.cols,(k/this.cols)|0]);if(!Q.length)return 0}
    const t0=performance.now();while(Q.length&&performance.now()-t0<ms){const [cx,cy]=Q[0],k=cy*this.cols+cx,c0=this.chunks.get(k);if(c0&&(c0.fine||1)>=(typeof paintRes==='function'?paintRes():1)){Q.shift();continue}
      const j=!c0&&this.quickOk(k)?this.quickJob(cx,cy):this.start(cx,cy),a=performance.now();let end=false;
      while(performance.now()-t0<ms)if(j.gen.next().done){end=true;break}
      j.spent=(j.spent||0)+performance.now()-a;if(end){if(!j.quick)this.learn(j);this.done(j);Q.shift()}}
    return performance.now()-t0},
  /* (the owner, 2026-12-02: "make map drawing not to have this kind of no detailed. Or atleast make it draw before camera reach it":
      a chunk in view not painted yet, in play, at the scene's finer scale, painted first at the game's px, a quarter of the work
      (its stand-in gone the sooner), then finer as one painted coarser is (draw's stale); unless its finer painting is ART_PACE.quick
      of the way done) */
  quickOk(k){if(!this.live()||!this.view.has(k)||(typeof paintRes==='function'?paintRes():1)<=1)return false;const j=this.jobs.get(k);return !(j&&(j.spent||0)>=(this.est||ART_PACE.est)*ART_PACE.quick)},
  quickJob(cx,cy){const k=cy*this.cols+cx;let j=this.quick.get(k);if(j)return j;const [,,w,h]=this.rect(cx,cy),i=this.pool.findIndex(c=>c.width===w&&c.height===h);
    j=this.paintJob(cx,cy,1,i>=0?this.pool.splice(i,1)[0]:mkcv(w,h));j.quick=true;this.quick.set(k,j);return j},
  // (a chunk painted at the scene's resolution: its work (ms) eased into what one costs (est))
  learn(j){if((j.rec.fine||1)>=(typeof paintRes==='function'?paintRes():1))this.est=this.est?this.est+(j.spent-this.est)*ART_PACE.learn:j.spent},
  invalidate(r){ArtWorkers.stale(!r);this.plan=null;CLEAR=null;this.minis={};this.decks.clear();this.queue=[];for(const j of [...this.jobs.values(),...this.quick.values()])this.recycle(j.rec.cv);this.jobs.clear();this.quick.clear();
    if(!r){if(typeof FarView!=='undefined')FarView.forget();ArtKeep.reset();for(const c of this.chunks.values())this.recycle(c.cv);this.chunks.clear();this.full=null;this.dirty.clear();this.cnt.clear();return}
    this.forget(r.x*TILE-this.REACH*TILE,r.y*TILE-this.REACH*TILE,(r.x+r.w+this.REACH)*TILE,(r.y+r.h+this.REACH)*TILE)},
  // a lot placed, taken away or its model changed (lots.js relot): the plan kept (its ground kept clear of the land's nature) and only
  // the chunks its yard reaches painted again (a chunk's window reaches PX.WN_APRON past it)
  relot(l){ArtKeep.relot(l);if(ArtWorkers.list.length&&this.live()){const s=lotSig();if(s!==this.lsig){this.lsig=s;this.plan=null}}if(this.plan)this.plan.clear.fill(l.x*TILE-2,l.y*TILE-2,l.n*TILE+4,l.n*TILE+4);if(!this.chunks.size&&!this.jobs.size&&!this.full)return;
    const a=PX.WN_APRON+1;this.forget(l.x*TILE-a,l.y*TILE-a,(l.x+l.n)*TILE+a,(l.y+l.n)*TILE+a)},
  // (the chunks meeting the rect x0..x1, y0..y1 (px) let go, any being painted too, and marked to paint again in the whole picture)
  forget(x0,y0,x1,y1){if(typeof FarView!=='undefined')FarView.forget(x0,y0,x1,y1);// (the country's pictures of it made again too: gfx/farview.js)
    for(let cy=Math.max(0,Math.floor(y0/CHUNK));cy<=Math.min(this.rows-1,Math.floor((y1-1)/CHUNK));cy++)for(let cx=Math.max(0,Math.floor(x0/CHUNK));cx<=Math.min(this.cols-1,Math.floor((x1-1)/CHUNK));cx++){
      const k=cy*this.cols+cx,c=this.chunks.get(k),j=this.jobs.get(k),q=this.quick.get(k);if(c){this.chunks.delete(k);this.recycle(c.cv)}if(j){this.jobs.delete(k);this.recycle(j.rec.cv)}if(q){this.quick.delete(k);this.recycle(q.rec.cv)}if(this.full)this.dirty.add(k);ArtWorkers.forgot(k);ArtKeep.forgot(k)}},
  whole(){const W=MW*TILE,H=MH*TILE;if(this.full&&(this.full.width!==W||this.full.height!==H))this.full=null;
    if(!this.full){this.full=mkcv(W,H);this.dirty=new Set();this.cnt.clear();for(let k=0;k<this.cols*this.rows;k++)this.dirty.add(k)}
    if(this.dirty.size){const g=this.full.getContext('2d', { willReadFrequently: true });
      for(const k of [...this.dirty].sort((a,b)=>a-b)){const cx=k%this.cols,cy=(k-cx)/this.cols,[X,Y,w,h]=this.rect(cx,cy),c=this.chunks.get(k);
        if(c&&!NATURE_TOUCH){g.drawImage(c.cv,X,Y);this.cnt.set(k,c)}else{const rec={cx,cy};runGen(paintSteps(this.ensure(),X,Y,w,h,g,X,Y,rec));this.cnt.set(k,rec)}}
      this.dirty.clear();
      // (the counts and phases summed over the chunks)
      const N={trees:0,fen:0,hills:0,peaks:0,decor:0,flat:0,rock:0,ms:0},tm={};for(const c of this.cnt.values()){for(const q in N)N[q]+=q==='ms'?c.n.ms:c.n[q];for(const q in c.n.tm)tm[q]=(tm[q]||0)+c.n.tm[q]}
      let s=0;N.t=Object.keys(tm).map(q=>q+' '+(s+=tm[q]).toFixed(0)).join(', ');NATURE=N}
    return this.full},
  mini(k=1){return this.minis[k]||(this.minis[k]=mkc(Math.ceil(MW/k),Math.ceil(MH/k),g=>{const Rv=WM.river,Fe=WM.feat;
    for(let y=0;y*k<MH;y++)for(let x=0;x*k<MW;x++){let i=Math.min(MH-1,y*k+(k>>1))*MW+Math.min(MW-1,x*k+(k>>1));
      // (a pixel of k x k tiles: the middle one, but a river's tile there before it (else a road's), so rivers and roads stay
      // whole on a small map: WM.river and feat's road bits)
      if(k>1){let rd=-1,rv=-1;for(let b=0;b<k&&y*k+b<MH;b++)for(let a=0;a<k&&x*k+a<MW;a++){const j=(y*k+b)*MW+x*k+a;if(Rv[j]&3&&tiles[j]===T_WATER)rv=j;else if(Fe[j]&192&&tiles[j]===T_ROAD)rd=j}if(rv>=0)i=rv;else if(rd>=0)i=rd}
      rect(g,PAL[CLIMS[climate[i]]].mini[tiles[i]],x,y,1,1)}}))},
  deck(c){let d=this.decks.get(c);if(d)return d;d=wayDeck(c);this.decks.set(c,d);return d},
  standing(x0,y0,x1,y1,fn,ready){const out=fn?null:[],seen=this.seen||(this.seen=new Set());x0=Math.max(0,Math.floor(x0));y0=Math.max(0,Math.floor(y0));x1=Math.min(MW*TILE-1,Math.floor(x1));y1=Math.min(MH*TILE-1,Math.floor(y1));
    for(let cy=Math.floor(y0/CHUNK);cy<=Math.floor(y1/CHUNK)&&x0<=x1;cy++)for(let cx=Math.floor(x0/CHUNK);cx<=Math.floor(x1/CHUNK);cx++){const k=cy*this.cols+cx;if(!this.chunks.has(k))continue;const S=this.chunks.get(k).n.stand,cs=S.cell;seen.clear();
      for(let j=Math.max(0,Math.floor((y0-S.Y)/cs));j<=Math.min(S.R-1,Math.floor((y1-S.Y)/cs));j++)for(let i=Math.max(0,Math.floor((x0-S.X)/cs));i<=Math.min(S.C-1,Math.floor((x1-S.X)/cs));i++){const q=j*S.C+i;
        for(let p=S.at[q];p<S.at[q+1];p++){const e=S.L[p];if(seen.has(e))continue;seen.add(e);if(fn){fn(S,e);continue}
          const E=S.E,o=e*4,dx=S.X+E[o],dy=S.Y+E[o+1],r=E[o+2],s=r>=0?PX.WN_SPR[r]:null,b=s?s.box:[0,0,0,-r-1];
          out.push({x:s?dx+s.ax:dx,y:S.Y+E[o+3],s,dx,dy,box:[Math.max(S.X,dx+b[0]),Math.max(S.Y,dy+b[1]),Math.min(S.X+S.w-1,dx+b[2]),Math.min(S.Y+S.h-1,dy+b[3])]})}}}
    return out},
  bytes(){let c=0,s=0;for(const q of this.chunks.values()){c+=q.cv.width*q.cv.height*4;s+=q.n.stand.bytes}let p=0;for(const q of this.pool)p+=q.width*q.height*4;const pl=this.plan;
    return{chunks:c,pool:p,full:this.full?this.full.width*this.full.height*4:0,plan:pl?pl.dep.byteLength+pl.clear.bytes+pl.nature.bytes:0,stand:s}}
};
/* the painter workers (the owner, 2026-11-18: "optimize the game performance on mobile"): in play, the chunks are painted on other cores
   by copies of the game's own scripts (paintworker.js), so new land costs the game's frame nothing; the view shows its stand-in until a
   chunk comes back. A world (or its lots changed: relot, lotSig) is sent to every worker as the save record (saveRecord), which each
   loads as a save is, the world made again from its seed, and the plan made again from it on both sides (planned), so a chunk painted
   there is the very one painted here (tests/paintworker.js). Each job carries the day and clock (the crops' season) and the scene's
   scale; one a worker at a time; a job of an older world or of a chunk let go since (forgot) thrown away when it comes back. Nature's
   sprites (PX.WN_SPR, numbered as each is first used) sent once by each worker with a key of their pixels, and the standing index's
   numbers made the page's. Off with no Worker, OffscreenCanvas or createImageBitmap, in tests (WorldArt.liveOk) and wiki pages, with
   ?noworkers or Settings → Graphics → Background map painting Off (on a phone none unless On or ?workers: ui.js PREFS.painters), or
   once one fails (the chunks painted here again, sliced, as before); the logic that must read a chunk at once
   (WorldArt.standing, chunk) still paints it here. ART_WORKERS: how many, and on/off */
const ArtWorkers={list:[],n:0,id:0,fail:false,jobs:new Map(),ep:new Map(),keys:new Map(),
  ok(){return ART_WORKERS.on&&!this.fail&&typeof window!=='undefined'&&!window.PAINT_WORKER&&typeof Worker!=='undefined'&&typeof OffscreenCanvas!=='undefined'&&typeof createImageBitmap!=='undefined'&&
    typeof document!=='undefined'&&this.per()>0&&!/wiki\.html/.test(location.pathname)},
  // (how many a core allows: ?noworkers none, ?workers one on a phone; else Settings' Background painting: Off none, On a phone one,
  //  Auto ART_WORKERS's (a phone none: each a whole game's memory))
  per(){const q=location.search,phone=typeof matchMedia==='function'&&matchMedia('(pointer: coarse)').matches,p=typeof PREFS!=='undefined'?PREFS.painters.v:'auto';
    if(/[?&]noworkers/.test(q)||(p==='off'&&!/[?&]workers/.test(q)))return 0;return phone?Math.max(ART_WORKERS.phone,p==='on'||/[?&]workers/.test(q)?1:0):ART_WORKERS.most},
  // (the pool let go (Settings changed): its chunks painted here till the next frame in play starts it again as now asked)
  stop(){for(const w of this.list)w.terminate();this.list=[];this.jobs.clear();this.n++},
  url(){const s=[...document.scripts].find(e=>/gfx\/worldart\.js(\?|$)/.test(e.src));return s?s.src.replace(/worldart\.js.*/,'paintworker.js'):null},
  // (the pool, on the first frame in play (force: a test's); a world sent to it at once)
  start(force){if(this.list.length||!(force||WorldArt.liveOk)||!this.ok())return false;const u=this.url();if(!u)return false;
    const per=this.per(),n=Math.max(1,Math.min(per,(navigator.hardwareConcurrency||2)-1));if(per<1)return false;
    const scripts=[...document.scripts].map(e=>e.src).filter(x=>x&&!/\/tests\//.test(x));
    try{for(let i=0;i<n;i++){const w=new Worker(u);w.wn=-1;w.busy=false;w.onmessage=e=>this.msg(w,e.data);w.onerror=e=>this.broke(e.message||'worker error');w.postMessage({t:'boot',scripts});this.list.push(w)}}catch(e){this.broke(e.message);return false}
    WorldArt.plan=null;WorldArt.lsig=lotSig();WorldArt.ensure();return true},
  // (a new plan here: the world sent again, every job before it thrown away when it comes back)
  planned(){if(!this.list.length)return;this.n++;const rec=saveRecord();for(const w of this.list){w.wn=-1;w.postMessage({t:'world',rec,n:this.n})}},
  stale(all){if(!this.list.length)return;this.n++;for(const w of this.list)w.wn=-1;if(all)this.jobs.clear()},
  forgot(k){if(this.list.length)this.ep.set(k,(this.ep.get(k)||0)+1)},
  ready(){return this.list.some(w=>w.wn===this.n)},
  // (the chunks queued handed to the free workers, the nearest first: true while the workers paint (none here))
  feed(WA){if(!this.list.length||!WA.live()||!this.ready())return false;const fine=typeof paintRes==='function'?paintRes():1;
    for(const [cx,cy] of WA.queue){const free=this.list.find(w=>!w.busy&&w.wn===this.n);if(!free)break;const k=cy*WA.cols+cx,c=WA.chunks.get(k);if(c&&(c.fine||1)>=fine||this.jobs.has(k))continue;this.post(free,cx,cy,fine)}
    return true},
  post(w,cx,cy,fine,cb){const k=cy*WorldArt.cols+cx,id=++this.id;w.busy=true;this.jobs.set(k,{id,w,n:this.n,ep:this.ep.get(k)||0,cb,t:performance.now()});
    w.postMessage({t:'paint',id,cx,cy,fine,n:this.n,day:G.day,clock:G.clock,vs:VS});return id},
  msg(w,m){if(m.t==='ready'){if(m.n===this.n)w.wn=m.n;return}if(m.t==='error'){this.broke(m.msg);return}if(m.t!=='done'&&m.t!=='stale')return;w.busy=false;
    const k=m.k,j=this.jobs.get(k);if(!j||j.id!==m.id)return;this.jobs.delete(k);if(m.t==='stale')return;const rec=this.rec(m.rec);
    if(j.cb){j.cb(rec);return}if(m.n!==this.n||j.ep!==(this.ep.get(k)||0))return;const WA=WorldArt,c=WA.chunks.get(k);if(c&&(c.fine||1)>=(rec.fine||1))return;
    const pj=WA.jobs.get(k);if(pj){WA.jobs.delete(k);WA.recycle(pj.rec.cv)}if(c)WA.recycle(c.cv);WA.done({k,rec})},
  // (a chunk as it comes back: nature's sprites it is the first to send kept, the standing index's numbers made the page's)
  rec(r){const S=PX.WN_SPR;for(const [key,d] of r.sprites||[])if(!this.keys.has(key)){const sp=d.bmp?Object.assign(d.bmp,d.f):d.f;sp._wn=S.length;S.push(sp);this.keys.set(key,sp._wn)}
    const E=r.n&&r.n.stand&&r.n.stand.E,M=r.refs;if(E&&M)for(let o=2;o<E.length;o+=4){const q=E[o];if(q>=0)E[o]=this.keys.get(M[q])}delete r.sprites;delete r.refs;return r},
  broke(msg){this.why=msg;if(this.fail)return;this.fail=true;for(const w of this.list)w.terminate();this.list=[];this.jobs.clear();if(typeof console!=='undefined')console.warn('Map painter workers off: '+msg)}};
// (the holdings' lots as they stand, short: a change that is more than a model's picture (relot) makes the plan again with workers on)
function lotSig(){let h=2166136261;for(const t of TOWNS)for(const l of t.lots||[])for(const v of [l.id,l.x,l.y,l.n,l.type,l.st,l.lv,l.yaw])for(const ch of String(v))h=Math.imul(h^ch.charCodeAt(0),16777619);return h>>>0}
// a world goes in (useWorld: a new game's too, whose lots differ from the title screen's): painted afresh when next drawn, minimap too
onWorld(()=>WorldArt.invalidate());
// the whole map painted afresh (a new plan: the tests)
function paintWorld(){WorldArt.invalidate();return WorldArt.whole()}
/* battle grounds: the same ground, with the battlefield's small things by climate (as a terrain's: engine/ground.js). No canvas of
   its own (R16): the arena paints any rect of the field (paintRect: its noise a pixel at a time, then the small things that reach
   into it, then the top band: the same pixels as the whole there), the base under a terrain's ground (engine/ground.js paints it a
   window at a time) and, with no terrain, drawn by its own tiles (ground: a PX.BattleGround). {c, width, height (the field's),
   paintRect(g, x, y, w, h): that rect onto g at its origin; paintSteps(g, x, y, w, h, px): the same as a generator, a band of rows
   (about px pixels) a step; ground}.
   steps: a generator returning it (sprites.js arenaSteps) */
// (map.js fbm(x/70, y/70, s): the same numbers, a row at a time: row(y), then at(x) along it, each octave's row part reckoned once
// and its lattice's hashes kept while the row stays in the same lattice cell)
const arenaFbm=s=>{let Y1=0,yi0=0,yi1=0,yi2=0,v0=0,v1=0,v2=0,xi0=NaN,xi1=NaN,xi2=NaN,a0,b0,c0,d0,a1,b1,c1,d1,a2,b2,c2,d2;
  const row=y=>{Y1=y/70;let ys=Y1,f;yi0=Math.floor(ys);f=ys-yi0;v0=f*f*(3-2*f);ys=Y1*2;yi1=Math.floor(ys);f=ys-yi1;v1=f*f*(3-2*f);ys=Y1*4;yi2=Math.floor(ys);f=ys-yi2;v2=f*f*(3-2*f);xi0=xi1=xi2=NaN};
  const at=x=>{const X1=x/70;let xs=X1,xi=Math.floor(xs),f=xs-xi,u=f*f*(3-2*f);
    if(xi!==xi0){xi0=xi;a0=hash(xi,yi0,s);b0=hash(xi+1,yi0,s);c0=hash(xi,yi0+1,s);d0=hash(xi+1,yi0+1,s)}const n0=a0+(b0-a0)*u+(c0-a0)*v0+(a0-b0-c0+d0)*u*v0;
    xs=X1*2;xi=Math.floor(xs);f=xs-xi;u=f*f*(3-2*f);if(xi!==xi1){xi1=xi;a1=hash(xi,yi1,s+1);b1=hash(xi+1,yi1,s+1);c1=hash(xi,yi1+1,s+1);d1=hash(xi+1,yi1+1,s+1)}const n1=a1+(b1-a1)*u+(c1-a1)*v1+(a1-b1-c1+d1)*u*v1;
    xs=X1*4;xi=Math.floor(xs);f=xs-xi;u=f*f*(3-2*f);if(xi!==xi2){xi2=xi;a2=hash(xi,yi2,s+2);b2=hash(xi+1,yi2,s+2);c2=hash(xi,yi2+1,s+2);d2=hash(xi+1,yi2+1,s+2)}const n2=a2+(b2-a2)*u+(c2-a2)*v2+(a2-b2-c2+d2)*u*v2;
    return n0*.6+n1*.3+n2*.1};
  return{row,at}};
function paintArena(c,steps){const W=BW,H=BH,P3=GROUND_RGB[c],seed=CLIMS.indexOf(c)*7+1,top=c==='frost'?['#b8c4d2','#9aa6b4']:c==='desert'?['#b8944c','#9a7a3a']:c==='swamp'?['#3a4a2a','#2a3a20']:['#3a5c2c','#2a4a22'];
  const A={c,width:W,height:H,
    paintRect(g,X,Y,w,h){const it=A.paintSteps(g,X,Y,w,h);while(!it.next().done);},
    // (k 2: at half resolution, a pixel of each 2×2 and the small things drawn halved: the overview of a field of more tiles than its
    // ground keeps)
    *paintSteps(g,X,Y,w,h,bpx,k=1){const ow=Math.ceil(w/k),img=g.createImageData(ow,Math.ceil(h/k)),D=img.data,F=arenaFbm(seed),band=Math.max(1,Math.floor((bpx||PX.GROUND_BAND)/w))*k;
      // (mixc written out: the same sums, no array a pixel)
      const [p0,p1,p2]=P3;let b4=0;for(let y=Y;y<Y+h;y+=k){if(y>Y&&!((y-Y)%band))yield;F.row(y);for(let x=X;x<X+w;x+=k){const L=(F.at(x)-.5)*2;if(x===X||!(x&3))b4=hs(x>>2,y>>2,seed);let v=.5+.4*L+.2*(b4-.5);v=Math.max(0,Math.min(1,v));
        const lo=v<.5,a=lo?p0:p1,b=lo?p1:p2,t=lo?v*2:(v-.5)*2;let r=a[0]+(b[0]-a[0])*t,gg=a[1]+(b[1]-a[1])*t,bb=a[2]+(b[2]-a[2])*t;const ph=hs(x,y,seed+9);
        if(ph<.03){r=r+(p2[0]-r)*.6;gg=gg+(p2[1]-gg)*.6;bb=bb+(p2[2]-bb)*.6}else if(ph>.97){r=r+(p0[0]-r)*.7;gg=gg+(p0[1]-gg)*.7;bb=bb+(p0[2]-bb)*.7}
        const o=((y-Y)/k*ow+(x-X)/k)*4;D[o]=r;D[o+1]=gg;D[o+2]=bb;D[o+3]=255}}
      g.putImageData(img,0,0);g.save();if(k>1){g.imageSmoothingEnabled=true;g.scale(1/k,1/k)}g.translate(-X,-Y);
      PX.battleDetails(g,W,H,c,seed,[X,Y,X+w,Y+h]);// (tufts, flowers, pebbles, bushes; drifts; stones; moss, reeds and pools: engine/ground.js)
      if(Y<15){g.fillStyle=top[0];g.fillRect(0,0,W,14);g.fillStyle=top[1];for(let x=Math.max(0,Math.floor((X-2)/3)*3);x<Math.min(W,X+w);x+=3)g.fillRect(x,13+(hs(x,0,4)>.5?1:0),2,1)}
      g.restore()},
    get ground(){return this._g||(this._g=new PX.BattleGround(W,H,function*(x,y,w,h,out){A.paintRect(out.getContext('2d', { willReadFrequently: true }),x,y,w,h);return out},
      ()=>PX.canvas(Math.ceil(W/2),Math.ceil(H/2),g=>{const it=A.paintSteps(g,0,0,W,H,0,2);while(!it.next().done);})))}};
  return steps?(function*(){return A})():A}

/* what moves on the map: water glints, fish leaping, cloud shadows drifting by day, smoke over holdings, snow in the frost, fireflies
   at night. At the lab's scale where the canvas drawn on holds fine px (envFine: the fine scene's, sceneRes), else a game px each */
// a cloud's shadow at full size, pixel by pixel (hard edges, never scaled): 2 px a game px (drawn at half), its rim thinner and
// broken a fine px at a time
const CLOUD=(()=>{const c=document.createElement('canvas');c.width=384;c.height=192;const g=c.getContext('2d', { willReadFrequently: true });
  const E=[...Array(9)].map((_,i)=>[36+hs(i,1,3)*120,28+hs(i,2,3)*40,(20+hs(i,3,3)*20)*1.4,(20+hs(i,3,3)*20)*.8]);
  for(let y=0;y<192;y++)for(let x=0;x<384;x++){let d=9;for(const [cx,cy,rx,ry] of E)d=Math.min(d,((x/2+.25-cx)/rx)**2+((y/2+.25-cy)/ry)**2);if(d>1)continue;
    if(d>.84&&hs(x,y,7)<(d-.84)/.16*.8)continue;g.fillStyle=d>.84?'rgba(0,0,0,.55)':'#000';g.fillRect(x,y,1,1)}return c})();
// (the px of the canvas drawn on, in game px: a fine px where its transform holds them, else one)
const envFine=()=>{const r=typeof sceneRes==='function'?sceneRes():1;return r>1&&ctx.getTransform().a>=r?1/r:1};
// (water as painted all along a leap from x0 to x1 at the water's line y)
const envWet=(x0,x1,y)=>drawnOpen(x0,y)&&drawnOpen(x1,y)&&drawnOpen((x0+x1)>>1,y-3)&&drawnOpen((x0+x1)>>1,y+2);
// layer 0 (under everything): water glints, fish; layer 1 (over parties, under fog and night): clouds, smoke, snow, fireflies
function drawEnv(cam,V,layer){
  const now=performance.now()/1000,dark=darkness(),x0=Math.max(0,Math.floor(cam.x/TILE)),y0=Math.max(0,Math.floor(cam.y/TILE)),x1=Math.min(MW-1,x0+Math.ceil(VW/TILE)+1),y1=Math.min(MH-1,y0+Math.ceil(VH/TILE)+1),
    q=envFine(),f=(x,y,w,h)=>ctx.fillRect(Math.round(x/q)*q,Math.round(y/q)*q,w*q,h*q),live=(x,y)=>viewState(x,y)===2;// (moving only where you see: fog.js VIEW_SEEN)
  ctx.save();
  // fish leap now and then over the fishing grounds (each its own colour: salmon, eel, pearl oysters' silver), lit on its back, its
  // tail trailing as it turns over its arc, a splash and drops where it leaves the water and goes in; only where its whole leap is over
  // water as painted (envWet: a fishing ground's tile by the shore is painted part land; the owner, 2026-11-29: "fish on the land")
  if(layer===0){for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++){const d=DEP_AT[ty*MW+tx];if(d<0||tiles[ty*MW+tx]!==T_WATER||!live(tx*TILE+8,ty*TILE+8))continue;const ph=(now*.4+hs(tx,ty,3)*7)%3;if(ph>1)continue;
    const bx=tx*TILE+4+Math.floor(hs(tx,ty,5)*6);if(!envWet(bx-2,bx+9,ty*TILE+11))continue;
    const g=DEPOSITS[d].g,fx=bx+ph*6-cam.x,fy=ty*TILE+10-Math.sin(ph*Math.PI)*5-cam.y,wy=ty*TILE+11-cam.y,up=ph<.5,n=Math.round(2/q);
    ctx.globalAlpha=1;ctx.fillStyle=GOODS[g].res==='fish'&&g!=='pearls'?GOODS[g].col:'#dfe4ea';f(fx,fy,n,1);if(q<1){f(up?fx-q:fx+n*q,fy+(up?q:-q),1,1);ctx.fillStyle='#eef4f8';f(fx+q,fy-q,1,1)}
    if(ph<.15||ph>.85){ctx.fillStyle='#d8ecfa';f(fx-1,wy,Math.round(4/q),1);if(q<1){ctx.globalAlpha=.7;f(fx-1.5,wy-q,1,1);f(fx+3,wy-2*q,1,1);f(fx+1,wy-3*q,1,1)}}}ctx.globalAlpha=1}
  // glints on water, sliding with the wind; in the fine scene a fine px each (3 x 1 lab px), on the sea's and the lakes' water only
  // (a river's current runs in its own streaks: gfx/worldterrain.js terrainEnts; the owner: "make a water effect like water")
  if(layer===0){const r=typeof sceneRes==='function'?sceneRes():1,k1=1/r;for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++){if(tiles[ty*MW+tx]!==T_WATER||!live(tx*TILE+8,ty*TILE+8))continue;const c=CLIMS[climate[ty*MW+tx]];if(c==='frost')continue;
    for(let k=0;k<2;k++){const ph=(now*.35+hs(tx,ty,k))%1,a=Math.sin(ph*Math.PI);if(a<.15)continue;const gx=tx*TILE+2+Math.floor(hs(tx,ty,k+4)*9)+Math.floor(ph*3*r)*k1,gy=ty*TILE+2+Math.floor(hs(tx,ty,k+6)*12);
      if(r>1&&drawnWater(gx,gy)!==1)continue;ctx.globalAlpha=a*.55;ctx.fillStyle=c==='swamp'?'#8ab08a':'#d8ecfa';ctx.fillRect(gx-cam.x,gy-cam.y,r>1?3*k1:3,r>1?k1:1)}}
    // (a moat's water: its own glints and ripples, gfx/scenedraw.js MoatArt.surf)
    if(typeof MoatArt!=='undefined')MoatArt.surf(cam,x0,y0,x1,y1,now,live);ctx.restore();return}
  // cloud shadows by day
  if(dark<.8){ctx.globalAlpha=.1*(1-dark);for(let i=0;i<14;i++){const span=MW*TILE+300,x=((hs(i,1,21)*span+now*6*(1+hs(i,2,21)))%span)-150,y=hs(i,3,21)*MH*TILE;
    if(x+192<cam.x||x>cam.x+VW||y+96<cam.y||y>cam.y+VH)continue;ctx.drawImage(CLOUD,Math.round((x-cam.x)/q)*q,Math.round((y-cam.y)/q)*q,192,96)}}
  // smoke from the hearths of a few houses of each holding in view: puffs rounded at their corners, lit on top, greying as they rise;
  // from its chimney's top where its picture has one (the model's chimneys, lotSprite's ch), else over its roof
  const chimAt=l=>{const s=l._s,c=s&&s.ch&&s.ch[0];if(!c)return[(l.x+l.n*.7)*TILE,l.y*TILE+2];const [bx,by,bn]=lotDrawBox(l,l.x*TILE,(l.y+l.n)*TILE,l.n*TILE),k=bn/s.width;return[bx+c[0]*k,by+c[1]*k]};
  for(const t of TOWNS){if(Math.hypot(t.x-P.x,t.y-P.y)>VW)continue;const hs0=(t.lots||[]).filter(l=>l.k==='house'&&l.st==='built').slice(0,t.T.smoke);
    for(let j=0;j<hs0.length;j++){const l=hs0[j],[cx,cy]=chimAt(l),sx=cx-cam.x,sy=cy-cam.y;if(sx<-20||sy<-40||sx>VW+20||sy>VH+20||!live(sx+cam.x,sy+cam.y))continue;
      for(let k=0;k<5;k++){const ph=(now*.3+k/5+j*.37)%1,w=1+ph*3,n=Math.max(1,Math.round(w/q)),x=sx+Math.sin(ph*5+k)*2+ph*6-w/2,y=sy-ph*18,c=n>2?1:0;
        ctx.globalAlpha=(1-ph)*.45;ctx.fillStyle=ph<.3?'#8a8a8a':'#b4b4b4';f(x+c*q,y,n-2*c,n);if(c)f(x,y+q,n,n-2);
        if(q<1&&n>2){ctx.fillStyle=ph<.3?'#a2a2a2':'#cacaca';f(x+q,y,n-3,1);f(x,y+q,1,n-3)}}}}
  // snow falls in the frost (with the weather on, only when it snows: gfx/weather.js), some flakes a little star; fireflies glow on
  // warm nights (all over the view: with ambient life on, its own fireflies in the woods and the marsh near you instead, ambient.js)
  const here=climAt(P.x,P.y);
  if(here==='frost'&&!WEATHER.on){ctx.fillStyle='#ffffff';for(let i=0;i<70;i++){const x=(hs(i,1,31)*VW+now*(8+hs(i,2,31)*10)+Math.sin(now+i)*6)%VW,y=(hs(i,3,31)*VH+now*(18+hs(i,4,31)*14))%VH,big=q<1&&hs(i,6,31)<.3;
    ctx.globalAlpha=.5+hs(i,5,31)*.5;f(x,y,1,1);if(big){ctx.globalAlpha*=.6;f(x-q,y,1,1);f(x+q,y,1,1);f(x,y-q,1,1);f(x,y+q,1,1)}}}
  else if(dark>.5&&(here==='grass'||here==='swamp')&&!AMBIENT.on){ctx.fillStyle='#e8f080';for(let i=0;i<22;i++){const x=(hs(i,1,41)*VW+Math.sin(now*.7+i)*20+VW)%VW,y=(hs(i,2,41)*VH+Math.cos(now*.5+i*2)*14+VH)%VH,a=dark*(.4+.6*Math.max(0,Math.sin(now*2+i*1.7)));
    ctx.globalAlpha=a;f(x,y,1,1);if(q<1){ctx.globalAlpha=a*.35;f(x-q,y,1,1);f(x+q,y,1,1);f(x,y-q,1,1);f(x,y+q,1,1)}}}
  ctx.restore();
}

/* sprite helpers: a dark 1-pixel outline around any sprite, and a white silhouette for the flash when struck */
function outlined(src,col){
  const c=document.createElement('canvas');c.width=src.width+2;c.height=src.height+2;const g=c.getContext('2d', { willReadFrequently: true });g.imageSmoothingEnabled=false;
  const m=document.createElement('canvas');m.width=src.width;m.height=src.height;const mg=m.getContext('2d', { willReadFrequently: true });mg.drawImage(src,0,0);mg.globalCompositeOperation='source-in';mg.fillStyle=col||'rgba(18,14,12,.85)';mg.fillRect(0,0,m.width,m.height);
  for(const [a,b] of [[0,1],[2,1],[1,0],[1,2]])g.drawImage(m,a,b);g.drawImage(src,1,1);return c;
}
function whiteOf(src){if(src._w)return src._w;const c=document.createElement('canvas');c.width=src.width;c.height=src.height;const g=c.getContext('2d', { willReadFrequently: true });g.drawImage(src,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#ffffff';g.fillRect(0,0,c.width,c.height);return src._w=c}
