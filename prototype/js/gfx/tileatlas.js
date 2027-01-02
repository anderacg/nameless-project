'use strict';
/* ---------- the map's ground from a tile atlas (the owner, 2026-12-01: "I wonder if we can convert current tiles into tileset and cover
   8 directional tiles, angle tile, blend tiles, hill, edge and etc. the tileset is 32x32 per tile. Each tile should also check for its
   neighbors etc."; "Using current generation engine but just fix to certain tile"; then "I like it please extend for waters and
   etc"; data/world.js TILE_ATLAS): the map's one painter for a chunk (worldart.js paintSteps; Standard's and Tiles' archived, archive/painters/: the owner,
   2026-12-03, "Use only atlas and no more option"), the same inputs and records the others had:
   - the pieces, baked once from the engine's own look (TileSet's colours, TILES.col), a climate's ground when first wanted: a dual
     grid, each drawn tile between four map corners, its piece by which of them are this ground or one laid over it (16 masks: the
     full tile, four edges, four outer and four inner corners, the two diagonals), 32 x 32 px, its edge ragged by a stored seamless
     noise, in TILE_ATLAS.variants variants picked by the tile's hash;
   - the terraces only on the hills and mountains (TILE_ATLAS.terrace: each corner's step by its height and the share of hill tiles
     round it), the steps' shapes the same 16 masks, their lips lit from pieces;
   - a chunk composed by copying pieces (drawImage): the grounds lowest first; then one pass over its px for what pieces cannot
     hold: the water's colour by its depth (its distance to the land, fine px, and the sea floor's), its foam at the shore; the
     rivers', roads' and yards' bands (worldways.js waysBand) as today's painter draws them; the tundra's snow drifts; then the
     slope's light and the high ground's shade from the heights (a px a node of tgCorners' grid, stretched smooth); then each step
     up its lift, its tops cut from the ground by its shapes, its lips; then the faces px by px, world-placed (TileSet.faceOf's
     strips; white water where a river runs off a step, foam at its foot). Its records (lift, ground row, wet, shallows, props: tgRecords;
     the shore's foam and the rivers' current, rec.shore and rec.flow, as terrainChunk's) from the same shapes ---------- */
// (a ground's key by its name in TILE_ATLAS.grounds: TERK's, or TG_WATER + a still water's depth band (a wide river's: TG_RIVER + it))
const taKey=n=>n==='deep'?TG_WATER+2:n==='mid'?TG_WATER+1:n==='shallow'?TG_WATER:TERK[n];
// (a ground's rank by its key: TILE_ATLAS.grounds' order, a river's water over the still water of its band)
const TA_RANK=(()=>{const R=new Uint8Array(32);TILE_ATLAS.grounds.forEach((n,i)=>{const k=taKey(n);R[k]=i*2;if(k>=TG_WATER)R[k+8]=i*2+1});return R})();
// (the step a height (levels) stands on, hl the share of hill and mountain tiles round it (TILE_ATLAS.terrace.hill: none under its
//  first share, its full height over its second): none on the plains, then one each terrace.step levels over terrace.from, as many as
//  the lift's room holds)
const taTh=(e,hl)=>{const TT=TILE_ATLAS.terrace,H=TT.hill,u=Math.max(0,Math.min(1,(hl-H[1])/(H[2]-H[1])));return (e-TT.from)*u*u*(3-2*u)};
const taStep=(e,hl)=>{const TT=TILE_ATLAS.terrace,th=taTh(e,hl);return th<TT.step?0:Math.min(Math.floor(WORLD_TERRAIN.liftMax*WORLD_TERRAIN.lh/TT.face),Math.floor(th/TT.step))};
/* the land's height as the atlas paints it, game px at (x, y), for the ledges while it paints the map (map.js ledgeBits; the owner,
   2026-12-02: "recheck pathfinding, I plan to use atlas mode right now it seems to avoid path that by the look of my eye it should be
   able to cross": the ledges were the other painter's faces, the plains' small ones never painted here): each tile's corners' steps
   (taStep, as atlasChunk's: the land's height, the hill and mountain tiles round it; a water's corner as the land's), its steps by
   their shapes (the painter's own masks and variants), terrace.face/2 game px a step. Kept for each map */
const TA_HEIGHTS=new WeakMap();
function atlasHeight(m){let F=TA_HEIGHTS.get(m);if(F)return F;
  const W=m.w,H=m.h,CA=W+1,TT=TILE_ATLAS.terrace,HR=TT.hill[0],K=m.kind,LH=landHeight(m),A=ATLAS,S=A.S,V=A.V,Fr=TT.face/2,TS=16,AL=new Uint8Array(CA*(H+1));
  // (the hill and mountain tiles in each corner's box: a summed table)
  const SW=W+1,SM=new Int32Array(SW*(H+1));for(let y=0;y<H;y++)for(let x=0;x<W;x++){const t=K[y*W+x];SM[(y+1)*SW+x+1]=(t===T_HILL||t===T_MOUNT?1:0)+SM[y*SW+x+1]+SM[(y+1)*SW+x]-SM[y*SW+x]}
  const box=(x0,y0,x1,y1)=>SM[y1*SW+x1]-SM[y0*SW+x1]-SM[y1*SW+x0]+SM[y0*SW+x0];
  for(let ty=0;ty<=H;ty++)for(let tx=0;tx<=W;tx++){let hl=0;
    // (clamped at the map's edge as the painter's: its edge tiles counted again)
    for(let b=-HR;b<HR;b++){const yy=Math.max(0,Math.min(H-1,ty+b)),x0=tx-HR,x1=tx+HR,a0=Math.max(0,x0),a1=Math.min(W,x1);if(a1>a0)hl+=box(a0,yy,a1,yy+1);
      if(x0<0)hl+=(-x0)*box(0,yy,1,yy+1);if(x1>W)hl+=(x1-W)*box(W-1,yy,W,yy+1)}
    AL[ty*CA+tx]=taStep(Math.max(0,LH(tx*TS*2,ty*TS*2)),hl/(4*HR*HR))}
  const L=[0,0,0,0];
  F=(x,y)=>{const tx=Math.floor(x/TS),ty=Math.floor(y/TS);if(tx<0||ty<0||tx>=W||ty>=H)return 0;const c=ty*CA+tx;L[0]=AL[c];L[1]=AL[c+1];L[2]=AL[c+CA];L[3]=AL[c+CA+1];
    const l0=Math.min(L[0],L[1],L[2],L[3]),l1=Math.max(L[0],L[1],L[2],L[3]);if(l0===l1)return l0*Fr;
    const v=Math.floor(hs(tx,ty,977)*V),p=Math.min(S-1,Math.floor((y-ty*TS+.5)*S/TS))*S+Math.min(S-1,Math.floor((x-tx*TS+.5)*S/TS));let l=l0;
    for(let s=l0+1;s<=l1;s++){let mk=0;for(let q=0;q<4;q++)if(L[q]>=s)mk|=1<<q;if(!A.shape(mk,v,true)[p])break;l++}
    return l*Fr};
  TA_HEIGHTS.set(m,F);return F}
// (a face's kind (TileSet.faceOf: 0 earth, 1 rock, 2 sand, 3 a fall's white water) under a ground k at height e)
const taFace=(k,e)=>k>=TG_WATER?3:k===TERK.rock||k===TERK.scree||k===TERK.snow||e>=TILE_ATLAS.terrace.rock?1:k===TERK.sand||k===TERK.dune||k===TERK.wet?2:0;
class TileAtlas{
  constructor(){this.S=TILE_ATLAS.piece;this.V=TILE_ATLAS.variants;this.nz=new Map();this.shp=new Map();this.tex=new Map();this.cv=new Map();this.bakeMs=0}
  get FH(){return this.S+TILE_ATLAS.terrace.face+2}// (a face piece's height: the tile, a step's face below its lowest lip, its shade)
  // (an edge's threshold noise, S x S, seamless: variant v's own within, the first's at the rim (TILE_ATLAS.edge px), so a piece meets
  //  any variant of its neighbour; s: the grounds' or the steps')
  noise(v,s){const key=s*16+v;let A=this.nz.get(key);if(A)return A;const S=this.S,E=TILE_ATLAS.edge;
    const per=sd=>{const f=(x,y)=>wnoise2(x/8,y/8,sd)*.8+wnoise2(x/3,y/3,sd+1)*.2,O=new Float32Array(S*S);let lo=1,hi=0;
      for(let y=0;y<S;y++)for(let x=0;x<S;x++){const u=x/S,w=y/S,q=f(x,y)*(1-u)*(1-w)+f(x-S,y)*u*(1-w)+f(x,y-S)*(1-u)*w+f(x-S,y-S)*u*w;O[y*S+x]=q;if(q<lo)lo=q;if(q>hi)hi=q}
      for(let k=0;k<O.length;k++)O[k]=(O[k]-lo)/(hi-lo||1);return O};
    const B=v?this.noise(0,s):per(s);if(!v)A=B;else{const N=per(s+10*v);A=new Float32Array(S*S);
      for(let y=0;y<S;y++)for(let x=0;x<S;x++){const t=Math.min(1,Math.min(x,y,S-1-x,S-1-y)/E),k=y*S+x;A[k]=B[k]+(N[k]-B[k])*t*t*(3-2*t)}}
    this.nz.set(key,A);return A}
  // (mask m's shape, variant v (bits: 1 its NW corner, 2 NE, 4 SW, 8 SE): a px in where the corners' bilinear share reaches the ragged
  //  threshold; t: a step's (its own noise and rag), else a ground's)
  shape(m,v,t){const key=(t?256:0)+v*16+m;let A=this.shp.get(key);if(A)return A;const S=this.S,N=this.noise(v,t?733:731),rag=t?TILE_ATLAS.terrace.rag:TILE_ATLAS.rag;A=new Uint8Array(S*S);
    for(let y=0;y<S;y++)for(let x=0;x<S;x++){const u=(x+.5)/S,w=(y+.5)/S,f=(m&1)*(1-u)*(1-w)+(m>>1&1)*u*(1-w)+(m>>2&1)*(1-u)*w+(m>>3&1)*u*w;A[y*S+x]=f>=.5+(N[y*S+x]-.5)*rag?1:0}
    this.shp.set(key,A);return A}
  // (ground k's colours in climate ci, variant v: TileSet's (the lab's tones, grain and decor), painted seamless S square (TileSet.seam);
  //  a variant its own within, the first's at the rim, by a dither)
  texOf(ci,k,v){const key=(ci*32+k)*8+v;let t=this.tex.get(key);if(t)return t;const S=this.S,E=TILE_ATLAS.edge,river=k>=TG_RIVER,kk=river?k-8:k;
    const paint=o=>TileSet.prototype.seam.call({P:S},(x,y)=>TILES.col(ci,kk,river,x+o*101,y+o*57,true),941+(ci*32+k)*8+o);
    // (the still water's deep band the deep sea's own colour: atlasChunk's water leaves it as it is)
    if(k===TG_WATER+2){const D3=terrainPal()[ci].sea[3];t=new Uint8ClampedArray(S*S*3);for(let q=0;q<S*S;q++)t.set(D3,q*3)}
    else if(!v)t=paint(0);else{const B=this.texOf(ci,k,0),N=paint(v);t=new Uint8ClampedArray(S*S*3);
      for(let y=0;y<S;y++)for(let x=0;x<S;x++){const q=(y*S+x)*3,o=hs(x,y,951+v)<Math.min(1,Math.min(x,y,S-1-x,S-1-y)/E)?N:B;t[q]=o[q];t[q+1]=o[q+1];t[q+2]=o[q+2]}}
    this.tex.set(key,t);return t}
  // (a canvas of pieces, 16 masks across and the variants down, each w x h, painted by f(D (its RGBA), W (its width), m, v, ox, oy):
  //  baked when first wanted, kept)
  bake(key,h,f){let c=this.cv.get(key);if(c)return c;const t0=performance.now(),S=this.S,V=this.V,W=16*S;c=mkcv(W,V*h);const g=c.getContext('2d'),im=g.createImageData(W,V*h);
    for(let v=0;v<V;v++)for(let m=1;m<16;m++)f(im.data,W,m,v,m*S,v*h);g.putImageData(im,0,0);this.cv.set(key,c);this.bakeMs+=performance.now()-t0;return c}
  // a ground's pieces in a climate (k: its key): its colours where its shape is in
  ground(ci,k){const S=this.S;return this.bake('g'+(ci*32+k),S,(D,W,m,v,ox,oy)=>{const sh=this.shape(m,v,false),tx=this.texOf(ci,k,v);
    for(let y=0;y<S;y++)for(let x=0;x<S;x++){if(!sh[y*S+x])continue;const o=((oy+y)*W+ox+x)*4,q=(y*S+x)*3;D[o]=tx[q];D[o+1]=tx[q+1];D[o+2]=tx[q+2];D[o+3]=255}})}
  // the steps' shapes, white where in (a step's tops are cut from the ground by them)
  steps(){const S=this.S;return this.bake('s',S,(D,W,m,v,ox,oy)=>{const sh=this.shape(m,v,true);for(let y=0;y<S;y++)for(let x=0;x<S;x++)if(sh[y*S+x])D.fill(255,((oy+y)*W+ox+x)*4,((oy+y)*W+ox+x)*4+4)})}
  // (each column's lips in a shape: the rows whose px is in and the next one down out (its last row: the tile below goes on))
  lipsOf(sh,x,f){const S=this.S;for(let y=0;y<S-1;y++)if(sh[y*S+x]&&!sh[(y+1)*S+x])f(y)}
  // a step's faces in a climate (kind: taFace's), by its shape: under each column's lip its face terrace.face px down, from the strips
  //  (strata by depth), darker to its foot, and its shade on the ground below (terrace.shadow, two px): the sheet's (a chunk draws its
  //  faces px by px, world-placed: atlasChunk)
  face(ci,kind){const S=this.S,TT=TILE_ATLAS.terrace,FF=TT.face,FH=this.FH;return this.bake('f'+(ci*4+kind),FH,(D,W,m,v,ox,oy)=>{const sh=this.shape(m,v,true),st=TILES.faceOf(ci,kind),P=TILES.P;
    for(let x=0;x<S;x++)this.lipsOf(sh,x,y=>{for(let dz=1;dz<=FF;dz++){const o=((oy+y+dz)*W+ox+x)*4,q=(((dz-1+v*7)&63)*P+((x+S*v)&(P-1)))*3,k=1-TT.foot*(dz-1)/Math.max(1,FF-1);D[o]=st[q]*k;D[o+1]=st[q+1]*k;D[o+2]=st[q+2]*k;D[o+3]=255}});
    for(let x=0;x<S;x++)this.lipsOf(sh,x,y=>{for(let d=1;d<=2;d++){const o=((oy+y+FF+d)*W+ox+x)*4;if(!D[o+3])D[o+3]=255*TT.shadow/d}})})}
  // its lips lit (white, terrace.lip of it), its sides (a px in with the open east or west of it) shaded (black, terrace.side)
  lips(){const S=this.S,TT=TILE_ATLAS.terrace;return this.bake('l',S,(D,W,m,v,ox,oy)=>{const sh=this.shape(m,v,true);
    for(let y=0;y<S;y++)for(let x=1;x<S-1;x++)if(sh[y*S+x]&&(!sh[y*S+x-1]||!sh[y*S+x+1]))D[((oy+y)*W+ox+x)*4+3]=255*TT.side;
    for(let x=0;x<S;x++)this.lipsOf(sh,x,y=>{const o=((oy+y)*W+ox+x)*4;D[o]=D[o+1]=D[o+2]=255;D[o+3]=255*TT.lip})})}
  // (a kept scratch canvas w x h: used within one step of a chunk's painting, never across a yield)
  scratch(w,h){let c=this.mk;if(!c||c.width!==w||c.height!==h)c=this.mk=mkcv(w,h);return c}
}
const ATLAS=new TileAtlas();

// (a distance field D (w x h: 0 at its sources, large elsewhere) chamfered in place, px (1 a step, 1.414 aslant))
function* taCham(D,w,h){for(let y=0;y<h;y++){for(let x=0;x<w;x++){const q=y*w+x;let d=D[q];if(!d)continue;if(x)d=Math.min(d,D[q-1]+1);if(y){d=Math.min(d,D[q-w]+1);if(x)d=Math.min(d,D[q-w-1]+1.414);if(x<w-1)d=Math.min(d,D[q-w+1]+1.414)}D[q]=d}if(!(y&31))yield}
  for(let y=h-1;y>=0;y--){for(let x=w-1;x>=0;x--){const q=y*w+x;let d=D[q];if(!d)continue;if(x<w-1)d=Math.min(d,D[q+1]+1);if(y<h-1){d=Math.min(d,D[q+w]+1);if(x<w-1)d=Math.min(d,D[q+w+1]+1.414);if(x)d=Math.min(d,D[q+w-1]+1.414)}D[q]=d}if(!(y&31))yield}}
// (A (w x h) box-blurred in place, R px each way, np times (twice: near a Gaussian))
function* taBlur(A,w,h,R,np=2){const B=new Float32Array(Math.max(w,h)),n=2*R+1;
  for(let p=0;p<np;p++){for(let y=0;y<h;y++){const o=y*w;let s=0;for(let q=-R;q<=R;q++)s+=A[o+Math.max(0,Math.min(w-1,q))];for(let x=0;x<w;x++){B[x]=s/n;s+=A[o+Math.min(w-1,x+R+1)]-A[o+Math.max(0,x-R)]}A.set(B.subarray(0,w),o);if(!(y&31))yield}yield;
    for(let x=0;x<w;x++){let s=0;for(let q=-R;q<=R;q++)s+=A[Math.max(0,Math.min(h-1,q))*w+x];for(let y=0;y<h;y++){B[y]=s/n;s+=A[Math.min(h-1,y+R+1)*w+x]-A[Math.max(0,y-R)*w+x]}for(let y=0;y<h;y++)A[y*w+x]=B[y];if(!(x&31))yield}yield}}
// the chunk X, Y, w x h (game px) painted r times finer into rec.fcv, from the atlas: tileChunk's inputs and records
/* (its steps kept short, a few ms each at fine px 2: the page paints with at most FRAME_TIME.task ms a frame, a step at a time, and a
   step cannot be stopped, so a long one is a frame that long. Measured walking on a phone-like page, a quarter of the painter's calls
   ran past their time, one step up to 90 ms (a whole pass of the blur, four rows of tiles, the bed and the steps' tops in one); the
   owner, 2026-12-15: "Can you optimize the game, what cause the lag?". A step more changes no px) */
function* atlasChunk(rec,P,F,G,KP,X,Y,w,h,HE,x0,y0,ww,r){
  const roadSample = {paved: 0};
  // (own: a working layer, the painter's: tileground.js PaintScratch)
  const own=(T,n,v)=>PaintScratch.take(rec,T,n,v),F32=Float32Array,U8=Uint8Array;
  const t0=performance.now(),TA=TILE_ATLAS,TT=TA.terrace,TW=TA.water,A=ATLAS,S=A.S,V=A.V,T=WORLD_TERRAIN,WY=waysOf(P),WV=WORLD_WAYS,PAL=terrainPal(),k2=r/2,TS=16,R2=TS*r,W2=w*r,H2=h*r,HE2=HE*r,
    Fr=Math.round(TT.face*r/2),PS=TILES.P,PM=PS-1,NT=TILES.noise(),NN=TILES.N,NM=NN-1;
  const CS=yield* tgCorners(P,X,Y,w,HE,r),{A0,B0,CA,NC,CE,CW,CK,CP,CM}=CS;
  // (each corner's ground (its key: climate x 32 + ground; the water's by its depth's band), rank and step (taStep: its height, the
  //  hill and mountain tiles round it); TD: the sea floor's depth there (terDepth, as terWater's); ALc: a massif's corner's steps
  //  unrounded (taTh), MM: whether any)
  const AK=new Uint8Array(NC),AR=new Uint8Array(NC),AL=new Uint8Array(NC),ALc=new Float32Array(NC),TD=new Float32Array(NC),WB=TW.band,KD=WM.kind,HR=TT.hill[0];let MM=false;
  for(let c=0;c<NC;c++){const ci=CK[c]>>5,wet=CW[c]>=0,tx=A0+c%CA,ty=B0+Math.floor(c/CA);let k=CK[c]&31,hl=0;if(wet)k=(k===TG_RIVER?TG_RIVER:TG_WATER)+(CP[c]<WB[0]?0:CP[c]<WB[1]?1:2);
    for(let b=-HR;b<HR;b++)for(let a=-HR;a<HR;a++){const t=KD[Math.max(0,Math.min(MH-1,ty+b))*MW+Math.max(0,Math.min(MW-1,tx+a))];if(t===T_HILL||t===T_MOUNT)hl++}
    AK[c]=ci*32+k;AR[c]=TA_RANK[k]*4+ci;AL[c]=taStep(wet?CW[c]:CE[c],hl/(4*HR*HR));if(CM[c]>0){ALc[c]=Math.max(0,taTh(wet?CW[c]:CE[c],hl/(4*HR*HR))/TT.step);MM=true}TD[c]=terDepth(P,tx*TS,ty*TS)*T.depth*2}
  yield;
  // (the drawn tiles: the chunk's, as far south as its lift reaches; each its four corners' index (NW), its variant, its place)
  const ta0=Math.floor(X/TS),tb0=Math.floor(Y/TS),NA=Math.ceil(w/TS),NB=Math.ceil(HE/TS),c0=(tb0-B0)*CA+ta0-A0,ox=(ta0*TS-X)*r,oy=(tb0*TS-Y)*r;
  const cOf=(i,j)=>c0+j*CA+i,vOf=(i,j)=>Math.floor(hs(ta0+i,tb0+j,977)*V),PI=new Uint8Array(R2);for(let u=0;u<R2;u++)PI[u]=Math.min(S-1,Math.floor((u+.5)*S/R2));
  // the grounds: each tile's lowest ground whole, those over it by their masks, the higher over the lower; each fine px's ground
  // (GK: its key), water (WK: 1 still, 2 a river's) and lift (LFF: its step's) by the same shapes
  const FL=mkcv(W2,HE2),fg=FL.getContext('2d');fg.imageSmoothingEnabled=false;const BF=TILES.bufs(W2*HE2,W2*H2,rec),WK=BF.WK,LFF=BF.LFF,GK=BF.GK||(BF.GK=new Uint8Array(BF.n)),ICE=(BF.ICE||(BF.ICE=new Uint8Array(BF.n))).fill(0);
  const rk=[0,0,0,0],ks=[0,0,0,0],cs=[0,0,0,0];let lo=99,hi=0;
  /* (the massif lifted by its height (TILE_ATLAS.mount): each fine px's share of it (WMS, 0-255: its tile's corners' shares, eased) its
     lift the terraces' rise unrounded and lift game px a level over the line, eased from the steps' over that share, within the
     lift's room (LCAP: eased into it over its last quarter, no flat top); TMs: each drawn tile's (1 some of it, 2 all its corners)) */
  const MT=TA.mount,ML=tgLine(),LCAP=T.liftMax*T.lh*r/2,TMs=MM?new Uint8Array(NA*NB):null,WMS=MM?new Uint8Array(W2*HE2):null,
    cap=L=>L<LCAP*.75?L:LCAP*(.75+.25*(1-Math.exp(3-4*L/LCAP))),{HA:HA_,HB:HB_,HE_:HE__,HS:HS_,HX0:HX_,HY0:HY_}=CS,
    hgt=(gx,gy)=>{const HA=HA_,HE_=HE__;let u=Math.max(0,Math.min(HA-1.001,(gx-HX_)/HS_)),v=Math.max(0,Math.min(HB_-1.001,(gy-HY_)/HS_));const a=u|0,b=v|0,q=b*HA+a;u-=a;v-=b;return (HE_[q]*(1-u)+HE_[q+1]*u)*(1-v)+(HE_[q+HA]*(1-u)+HE_[q+HA+1]*u)*v};
  // (the massif's crags: ridged noise over its height (the heights' grid's, all that reads it), none at its line, up to crag.h levels
  //  either way over crag.rise levels above it, so it rises in ridges and peaks, not a dome)
  if(MM){const {HA,HB,HE_,HS,HX0,HY0}=CS,CG=MT.crag,CB=NC/CA;for(let j=0;j<HB;j++)for(let i=0;i<HA;i++){const gx=HX0+i*HS,gy=HY0+j*HS,u=Math.max(0,Math.min(CA-1.001,gx/16-A0)),v=Math.max(0,Math.min(CB-1.001,gy/16-B0)),a=u|0,b=v|0,c=b*CA+a,fu=u-a,fv=v-b,
      m=(CM[c]*(1-fu)+CM[c+1]*fu)*(1-fv)+(CM[c+CA]*(1-fu)+CM[c+CA+1]*fu)*fv;if(m<=0)continue;const q=j*HA+i,rg=k=>1-Math.abs(2*wnoise2(gx/CG.sc[k],gy/CG.sc[k],631+k)-1);
    HE_[q]+=CG.h*m*m*(3-2*m)*sstep((HE_[q]-ML)/CG.rise)*(rg(0)*.65+rg(1)*.35-CG.mid)}}
  yield;
  for(let j=0;j<NB;j++){for(let i=0;i<NA;i++){const c=cOf(i,j),v=vOf(i,j),dx=ox+i*R2,dy=oy+j*R2;cs[0]=c;cs[1]=c+1;cs[2]=c+CA;cs[3]=c+CA+1;
      let n=0;for(let q=0;q<4;q++){const R=AR[cs[q]];let s=0;for(;s<n;s++)if(rk[s]===R)break;if(s===n){rk[n]=R;ks[n]=AK[cs[q]];n++}}
      for(let s=1;s<n;s++)for(let t=s;t>0&&rk[t]<rk[t-1];t--){let x=rk[t];rk[t]=rk[t-1];rk[t-1]=x;x=ks[t];ks[t]=ks[t-1];ks[t-1]=x}
      const ms=[15,0,0,0];for(let s=1;s<n;s++){let m=0;for(let q=0;q<4;q++)if(AR[cs[q]]>=rk[s])m|=1<<q;ms[s]=m}
      for(let s=0;s<n;s++)fg.drawImage(A.ground(ks[s]>>5,ks[s]&31),ms[s]*S,v*S,S,S,dx,dy,R2,R2);
      const wk=k=>(k&31)>=TG_RIVER?2:(k&31)>=TG_WATER?1:0,ys=Math.max(0,dy),ye=Math.min(HE2,dy+R2),xs=Math.max(0,dx),xe=Math.min(W2,dx+R2);
      if(n===1){const q=wk(ks[0]);for(let y=ys;y<ye;y++){WK.fill(q,y*W2+xs,y*W2+xe);GK.fill(ks[0],y*W2+xs,y*W2+xe)}}
      else{const sh=ms.map(m=>A.shape(m,v,false));for(let y=ys;y<ye;y++)for(let x=xs;x<xe;x++){const p=PI[y-dy]*S+PI[x-dx];let t=0;for(let s=n-1;s>0;s--)if(sh[s][p]){t=s;break}WK[y*W2+x]=wk(ks[t]);GK[y*W2+x]=ks[t]}}
      const L=[AL[cs[0]],AL[cs[1]],AL[cs[2]],AL[cs[3]]],l0=Math.min(...L),l1=Math.max(...L);if(l0<lo)lo=l0;if(l1>hi)hi=l1;
      if(l0===l1){for(let y=ys;y<ye;y++)LFF.fill(l0*Fr,y*W2+xs,y*W2+xe)}
      else{const sh=[];for(let s=l0+1;s<=l1;s++){let m=0;for(let q=0;q<4;q++)if(L[q]>=s)m|=1<<q;sh.push(A.shape(m,v,true))}
        for(let y=ys;y<ye;y++)for(let x=xs;x<xe;x++){const p=PI[y-dy]*S+PI[x-dx];let l=l0;for(const q of sh){if(!q[p])break;l++}LFF[y*W2+x]=l*Fr}}
      if(MM){const m0=CM[cs[0]],m1=CM[cs[1]],m2=CM[cs[2]],m3=CM[cs[3]];if(m0+m1+m2+m3>0){TMs[j*NA+i]=m0&&m1&&m2&&m3?2:1;const a0=ALc[cs[0]],a1=ALc[cs[1]],a2=ALc[cs[2]],a3=ALc[cs[3]];
        for(let y=ys;y<ye;y++){const fv=(y-dy+.5)/R2;for(let x=xs;x<xe;x++){const fu=(x-dx+.5)/R2,b=(m0+(m1-m0)*fu)*(1-fv)+(m2+(m3-m2)*fu)*fv;if(b<=0)continue;const fi=y*W2+x,wt=b*b*(3-2*b),e=hgt(X+(x+.5)/r,Y+(y+.5)/r);
          WMS[fi]=Math.max(1,Math.round(wt*255));LFF[fi]=Math.round(cap(LFF[fi]*(1-wt)+(((a0+(a1-a0)*fu)*(1-fv)+(a2+(a3-a2)*fu)*fv)*Fr+MT.lift*r*Math.max(0,e-ML))*wt))}}}}if(!(i&7))yield}
    yield}
  /* (the water's edge smoothed, and its distance to the land (DD, game px), over the chunk and water.reach game px round it: the water
     the lowest ground, a game px land where the shape of its tile's land corners holds it; that mask (EV) blurred (water.smooth) and
     cut again at a ragged threshold (water.rag), each fine px by the blur read between the game px, so a shore is a curve as today's
     painter's, never the tiles' staircase. FLP: a px the cut made water (1: a river's where its tile's water corners mostly are) or
     land (2: its tile's lowest land ground)) */
  const LP=P.mo&&P.mo.lip.size?P.mo.lip:null,M=TW.reach,DWW=w+2*M,DWH=HE+2*M,EV=own(F32,DWW*DWH),DD=own(F32,DWW*DWH),DSW=own(F32,DWW*DWH),DRW=own(F32,DWW*DWH),BD=own(U8,DWW*DWH),FLP=(BF.FLP||(BF.FLP=new Uint8Array(BF.n))).fill(0),thr=(ax,ay)=>.5+(NT[((ay>>1)&NM)*NN+((ax>>1)&NM)]-.5)*TW.rag;
  {const ia=Math.floor((X-M)/TS),ib=Math.floor((X+w+M-1)/TS),ja=Math.floor((Y-M)/TS),jb=Math.floor((Y+HE+M-1)/TS),PG=new Uint8Array(TS);for(let u=0;u<TS;u++)PG[u]=Math.min(S-1,Math.floor((u+.5)*S/TS));
    for(let tb=ja;tb<=jb;tb++)for(let ta=ia;ta<=ib;ta++){const c=(tb-B0)*CA+ta-A0,dx=ta*TS-X+M,dy=tb*TS-Y+M,xs=Math.max(0,dx),xe=Math.min(DWW,dx+TS),ys=Math.max(0,dy),ye=Math.min(DWH,dy+TS);
      const m=(CW[c]<0?1:0)|(CW[c+1]<0?2:0)|(CW[c+CA]<0?4:0)|(CW[c+CA+1]<0?8:0);
      if(m===0||m===15){const q=m?0:1;for(let y=ys;y<ye;y++)EV.fill(q,y*DWW+xs,y*DWW+xe)}
      else{const sh=A.shape(m,Math.floor(hs(ta,tb,977)*V),false);for(let y=ys;y<ye;y++)for(let x=xs;x<xe;x++)EV[y*DWW+x]=sh[PG[y-dy]*S+PG[x-dx]]?0:1}
      // (a moated ring's line by its water: its water to its wall's outer face and in under it, none within, px by px (world/townwalls.js
      // TownWall.moats lip: a gate's passage dry))
      const L=LP&&ta>=0&&tb>=0&&ta<MW&&tb<MH&&LP.get(tb*MW+ta);if(L)for(let y=ys;y<ye;y++)for(let x=xs;x<xe;x++)EV[y*DWW+x]=L[(y-dy)*16+x-dx]}
    yield* taBlur(EV,DWW,DWH,TW.smooth);
    for(let y=0;y<DWH;y++){for(let x=0;x<DWW;x++){const q=y*DWW+x;DD[q]=EV[q]>thr((X+x-M)*r,(Y+y-M)*r)?1e6:0}if(!(y&63))yield}
    yield;
    const UI=new Int32Array(W2),UF=new Float32Array(W2);for(let fx=0;fx<W2;fx++){const u=(fx+.5)/r-.5+M;UI[fx]=Math.floor(u);UF[fx]=u-UI[fx]}
    // (only the tiles by a shore: those whose corners and their neighbours' are not all water or all land)
    for(let j=0;j<NB;j++){for(let i=0;i<NA;i++){const c=cOf(i,j);let n=0;for(let b=-1;b<=2;b++)for(let a=-1;a<=2;a++)if(CW[c+b*CA+a]>=0)n++;if(!n||n===16)continue;
      const ys=Math.max(0,oy+j*R2),ye=Math.min(HE2,oy+j*R2+R2),xs=Math.max(0,ox+i*R2),xe=Math.min(W2,ox+i*R2+R2),c4=[c,c+1,c+CA,c+CA+1];
      for(let fy=ys;fy<ye;fy++){const v=(fy+.5)/r-.5+M,j0=Math.floor(v),fv=v-j0,ay=Y*r+fy;
      for(let fx=xs;fx<xe;fx++){const fi=fy*W2+fx,q=j0*DWW+UI[fx],a=EV[q],b=EV[q+1],c2=EV[q+DWW],d=EV[q+DWW+1];let wt;
        if(a<.2&&b<.2&&c2<.2&&d<.2)wt=false;else if(a>.8&&b>.8&&c2>.8&&d>.8)wt=true;else{const fu=UF[fx];wt=(a+(b-a)*fu)*(1-fv)+(c2+(d-c2)*fu)*fv>thr(X*r+fx,ay)}
        if(wt===(WK[fi]>0))continue;
        if(wt){let rv=0,n=0;for(const q of c4)if(CW[q]>=0){n++;if((AK[q]&31)>=TG_RIVER)rv++}WK[fi]=n&&rv*2>n?2:1;GK[fi]=(GK[fi]>>5)*32+(WK[fi]===2?TG_RIVER:TG_WATER);FLP[fi]=1}
        else{let k=-1;for(const q of c4)if(CW[q]<0&&(k<0||AR[q]<AR[k]))k=q;WK[fi]=0;GK[fi]=k<0?(GK[fi]>>5)*32+TERK.sand:AK[k];FLP[fi]=2}}}}
      yield}
    // (a river's band counts as water for the land's distance (BD: a game px on one): the sea's beach was drawn straight across a
    //  stream's mouth, its shallows' line cut against the stream (the owner, 2026-12-11: "Recheck weird rivers draw on the map"))
    {const RG=yield* waysBand(rec,WY.SA,X-M,Y-M,DWW,DWH,1,1);for(let q=0;q<DWW*DWH;q++)if(RG.S[q]<0){BD[q]=1;DD[q]=1e6}}
    yield* taCham(DD,DWW,DWH);
    // (DSW: each game px's distance to still water (the water whose corners are mostly no river's), so a river's water eases into the
    //  lake's or the sea's over water.mouth game px, as today's painter's; DRW: to a wide river's, so a stream's band eases into it)
    for(let y=0;y<DWH;y++){const gy=Y+y-M,tb=Math.floor(gy/TS),fv=(gy+.5)/TS-tb;for(let x=0;x<DWW;x++){const q=y*DWW+x;if(!DD[q]||BD[q]){DSW[q]=DRW[q]=1e6;continue}const gx=X+x-M,ta=Math.floor(gx/TS),fu=(gx+.5)/TS-ta,c=(tb-B0)*CA+ta-A0;let ws=0,wr=0;
      for(let k=0;k<4;k++){const cq=c+(k&1)+(k>>1)*CA,wq=(k&1?fu:1-fu)*(k>>1?fv:1-fv);if(CW[cq]>=0){ws+=wq;if((AK[cq]&31)>=TG_RIVER)wr+=wq}}const rv=ws>0&&wr*2>ws;DSW[q]=rv?1e6:0;DRW[q]=rv?0:1e6}if(!(y&31))yield}
    yield* taCham(DSW,DWW,DWH);yield* taCham(DRW,DWW,DWH)}
  // (the rivers' and the roads' bands at fine px, and the yards, as tileChunk's)
  const bankF=WV.river.bank*k2,edgeF=WV.road.edge*k2,varyF=WV.road.hw[1]*WV.road.vary*k2,RDR=edgeF+varyF,RIM=T.water.rim,BM=WV.road.biome,RDf=WV.road.fade;
  const RF=yield* waysBand(rec,WY.SA,X*r,Y*r,W2,HE2,r,bankF+2),DF=yield* waysBand(rec,WY.RA,X*r,Y*r,W2,HE2,r,RDR+2);
  bridgeOpen(WY.bridges,DF,X*r,Y*r,W2,HE2,r,(edgeF+varyF)/r,j=>WK[j]>0||RF.S[j]<0);
  yield;
  const OV=own(U8,w*HE);for(let y=0;y<HE;y++)for(let x=0;x<w;x++){if(!x&&y&&!(y&63))yield;const fo=(y*w+x)*4,go=((Y+y-y0)*ww+X+x-x0)*4;OV[y*w+x]=F[fo]!==G[go]||F[fo+1]!==G[go+1]||F[fo+2]!==G[go+2]?1:0}
  yield;
  const OVF=T.over.feather,OA=own(F32,w*HE,-1),ovIn=(x,y)=>{for(let q=1;q<OVF;q++){if(x-q<0||x+q>=w||y-q<0||y+q>=HE)break;if(!OV[y*w+x-q]||!OV[y*w+x+q]||!OV[(y-q)*w+x]||!OV[(y+q)*w+x])return q/OVF}return 1};
  yield;
  const FB=[0,1,2].map(()=>own(F32,w*HE));if(OV.some(v=>v)){for(let k=0;k<w*HE;k++){FB[0][k]=F[k*4];FB[1][k]=F[k*4+1];FB[2][k]=F[k*4+2]}yield;for(const B of FB)yield* taBlur(B,w,HE,T.over.blur,1)}
  const ENc=[];{const E=WY.ends||[];for(let q=0;q<E.length;q+=3){const x=E[q],y=E[q+1];if(x>X-RDf&&x<X+w+RDf&&y>Y-RDf&&y<Y+HE+RDf)ENc.push(x,y,E[q+2])}}
  // (the water's colours by depth: TileSet's stored bands (TILE_GROUND.water.band) between them; deeper than the last, to the deep's
  //  own (fr: the tundra's still water past its ice, its shallowest band the ice's))
  const WTX=[],WBD=TILE_GROUND.water.band,cl=[0,0,0];for(let ci=0;ci<4;ci++)for(let b=0;b<3;b++){WTX[ci*6+b]=TILES.get(ci,TG_WATER+b);WTX[ci*6+3+b]=TILES.get(ci,TG_RIVER+b)}
  yield;
  const wcol=(ci,riv,d,to,fr)=>{const base=ci*6+(riv?3:0);let b=0,t=0;if(d<=WBD[0])b=fr?1:0;else if(d<WBD[1]){if(fr)b=1;else t=(d-WBD[0])/(WBD[1]-WBD[0])}else if(d<WBD[2]){b=1;t=(d-WBD[1])/(WBD[2]-WBD[1])}else b=2;
    const P0=WTX[base+b],P1=t>0?WTX[base+b+1]:P0;cl[0]=P0[to]+(P1[to]-P0[to])*t;cl[1]=P0[to+1]+(P1[to+1]-P0[to+1])*t;cl[2]=P0[to+2]+(P1[to+2]-P0[to+2])*t;
    if(d>WBD[2]){const D3=(riv?PAL[ci].river:PAL[ci].sea)[3],u=Math.min(1,(d-WBD[2])/.6);cl[0]+=(D3[0]-cl[0])*u;cl[1]+=(D3[1]-cl[1])*u;cl[2]+=(D3[2]-cl[2])*u}};
  // (one climate's water at depth dS, wR of it a river's (its depth by dd, its distance to the land), the tundra's shallows frozen)
  //  (ICEF: whether the last px it coloured was ice: its px kept in ICE, the chunk's rec.ice)
  let ICEF=0;const wat=(ci,dS,wR,dd,to,ax,ay)=>{const fr=ci===CLIM.frost;if(wR<1){if(fr&&dS<.45+(NT[((ay>>3)&NM)*NN+((ax>>3)&NM)]-.5)*.5){ICEF=1;const t=WTX[ci*6];cl[0]=t[to];cl[1]=t[to+1];cl[2]=t[to+2]}else wcol(ci,false,dS,to,fr)}
    if(wR>0){const s0=cl[0],s1=cl[1],s2=cl[2];wcol(ci,true,Math.min(Math.max(1.4,dS),dd*.14),to,false);if(wR<1){cl[0]=s0+(cl[0]-s0)*wR;cl[1]=s1+(cl[1]-s1)*wR;cl[2]=s2+(cl[2]-s2)*wR}}};
  // (whether the land at game px (x, y) is flat, as today's painter's (its puddles, the grass in its crown): its heights' grid's slope)
  const flatAt=(x,y)=>{const {HA,HB,HE_,HS,HX0,HY0}=CS,i=Math.max(1,Math.min(HA-2,Math.round((x-HX0)/HS))),j=Math.max(1,Math.min(HB-2,Math.round((y-HY0)/HS)));return Math.hypot(HE_[j*HA+i+1]-HE_[j*HA+i-1],HE_[(j+1)*HA+i]-HE_[(j-1)*HA+i])/(2*HS)<.03};
  const mud=[0,1,2,3].map(ci=>TILES.get(ci,TERK.bank)),FQ=PAL[CLIM.frost],SP=T.snowPatch;
  // (the rivers' current (as terrainChunk's): each px how far along its river, its lane, its streaks' length and speed)
  const RW=WV.river.flow,RN=WY.RN||(WY.RN=riverRun(WY)),WAr=BF.WAr||(BF.WAr=new Float32Array(BF.n)),WLr=(BF.WLr||(BF.WLr=new Int16Array(BF.n))).fill(0),WSr=BF.WSr||(BF.WSr=new Int16Array(BF.n));
  // (O: what is laid over the grounds, px by px; lay: a colour over what it has, a of it)
  const OI=new ImageData(W2,HE2),O=OI.data,lay=(o,c0,c1,c2,a)=>{const b=O[o+3]/255,oa=a+(1-a)*b;if(oa<=0)return;O[o]=(c0*a+O[o]*(1-a)*b)/oa;O[o+1]=(c1*a+O[o+1]*(1-a)*b)/oa;O[o+2]=(c2*a+O[o+2]*(1-a)*b)/oa;O[o+3]=255*oa};
  yield;
  // (a brook's piece (BK: its widest within a brook's) under a road's band gives way to the road: WORLD_WAYS.bridge.brook)
  const BB=WV.bridge.brook,BK=WY.BK||(WY.BK=Uint8Array.from({length:WY.SA.length/6},(_,s)=>{const a=WY.SP[s];return Math.max(WY.HW[a],WY.HW[a+1])<=WV.river.brook[1]*WAY_LP+.01?1:0}));
  const RS=RF.S,DS=DF.S,DRK=new Uint8Array(128);DRK[CLIM.frost*32+TERK.grass]=DRK[CLIM.frost*32+TERK.meadow]=1;
  const DR=own(F32,w*HE,-1),DRC=own(F32,w*HE*3),WDc=own(F32,w*HE,-1),WCc=own(F32,w*HE*3,-1),WCi=own(U8,w*HE),WCj=own(U8,w*HE),WCw=own(F32,w*HE),CLR=T.clear,WRc=own(F32,w*HE);let lays=0;
  yield;
  // (only the tiles it has work in (TN): water at a corner of theirs or their neighbours' (where the shore's curve may move), the
  //  tundra's open ground, a river's or a road's band (their pieces' boxes), what the game painted over it)
  const TN=new Uint8Array(NA*NB),mark=(x0,y0,x1,y1)=>{const i0=Math.max(0,Math.floor(((x0-X)*r-ox)/R2)),i1=Math.min(NA-1,Math.floor(((x1-X)*r-ox)/R2)),j0=Math.max(0,Math.floor(((y0-Y)*r-oy)/R2)),j1=Math.min(NB-1,Math.floor(((y1-Y)*r-oy)/R2));
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)TN[j*NA+i]=1};
  for(let j=0;j<NB;j++)for(let i=0;i<NA;i++){const c=cOf(i,j);let on=DRK[AK[c]]|DRK[AK[c+1]]|DRK[AK[c+CA]]|DRK[AK[c+CA+1]];for(let b=-1;b<=2&&!on;b++)for(let a=-1;a<=2;a++)if(CW[c+b*CA+a]>=0){on=1;break}TN[j*NA+i]=on}
  yield;
  for(const [SG,R] of [[WY.SA,bankF/r+2],[WY.RA,RDR/r+2]])for(let q=0;q<SG.length;q+=6){if(!(q%49152))yield;const e=Math.max(SG[q+4],SG[q+5])+R;mark(Math.min(SG[q],SG[q+2])-e,Math.min(SG[q+1],SG[q+3])-e,Math.max(SG[q],SG[q+2])+e,Math.max(SG[q+1],SG[q+3])+e)}
  yield;
  for(let y=0;y<HE;y++)for(let x=0;x<w;x++)if(OV[y*w+x])mark(X+x,Y+y,X+x,Y+y);
  yield;
  for(let j=0;j<NB;j++){for(let i=0;i<NA;i++){if(!TN[j*NA+i])continue;const ys=Math.max(0,oy+j*R2),ye=Math.min(HE2,oy+j*R2+R2),xs=Math.max(0,ox+i*R2),xe=Math.min(W2,ox+i*R2+R2);
  for(let fy=ys;fy<ye;fy++){const ay=Y*r+fy,gy=Y+((fy/r)|0),row=(ay&PM)*PS*3,nrow=(ay&NM)*NN,dro=(((fy/r)|0)+M)*DWW+M,ovr=(gy-Y)*w;
    for(let fx=xs;fx<xe;fx++){const fi=fy*W2+fx,wet=WK[fi],rs=RS[fi],ds=DS[fi],gk=GK[fi],gx=(fx/r)|0,ov=OV[ovr+gx],drift=DRK[gk];
      if(!wet&&rs>=bankF&&ds>=RDR&&!ov&&!drift&&!FLP[fi])continue;
      const ax=X*r+fx,to=row+(ax&PM)*3,o=fi*4,ci=gk>>5,under=rs<0&&!wet&&ds<0&&BK[RF.Q[fi]];lays++;
      // (a river's curve: its water by its depth down the middle, its foam at the banks; its current)
      if(rs<0&&wet!==1&&!under){const sg=RF.Q[fi],aa=WY.SP[sg],tt=RF.T[fi],hw=(WY.HW[aa]+(WY.HW[aa+1]-WY.HW[aa])*tt)*r,qq=Math.min(1,(rs+hw)/hw),dp=WY.DP[aa]+(WY.DP[aa+1]-WY.DP[aa])*tt;
        {const ux=RN.X[aa+1]-RN.X[aa],uy=RN.Y[aa+1]-RN.Y[aa],Lu=Math.hypot(ux,uy)||1,px=(ax+.5)/r-RN.X[aa],py=(ay+.5)/r-RN.Y[aa],Aa=(RN.C[aa]+(px*ux+py*uy)/Lu)*r,cc=Math.abs(px*uy-py*ux)/Lu*r,ln=Math.round(cc/RW.lane);
          const RD=RW.wide,wf=Math.round(Math.max(0,Math.min(1,(hw/r-RD.hw[0])/(RD.hw[1]-RD.hw[0])))*8)/8,mix=a=>a[0]+(a[1]-a[0])*wf,ed=mix(RD.edge),e2=cc/hw/ed,el=Math.min(1,ln*RW.lane/hw/ed);
          WAr[fi]=Aa;WLr[fi]=e2>=1||hs(ln,1,546)<e2||wnoise2(Aa/RW.gate,ln*.7,544)<mix(RD.on)?0:1+((hs(ln,0,545)*900)|0);if(WLr[fi])WSr[fi]=Math.round(mix(RD.len)*(1-RD.mid*el)*10)|Math.round(mix(RD.speed)*20)<<8}
        // (off the tiles' water, its depth eased into a wide river's (its depth by the land's distance) over water.mouth game px of it, and
        //  its colour into still water's shallows: no cut where a stream meets a wide river, a lake or the sea)
        if(wet!==2){const q2=dro+gx,dd=DD[q2],eR=1-sstep(Math.min(1,DRW[q2]/TW.mouth)),eS=1-sstep(Math.min(1,DSW[q2]/TW.mouth));let d=dp*(1-qq*qq)+.04;if(eR>0)d+=(Math.min(1.4,dd*.14)-d)*eR;
          wcol(ci,true,d,to,false);if(eS>0){const s0=cl[0],s1=cl[1],s2=cl[2];wcol(ci,false,dd*.09,to,ci===CLIM.frost);cl[0]=s0+(cl[0]-s0)*eS;cl[1]=s1+(cl[1]-s1)*eS;cl[2]=s2+(cl[2]-s2)*eS}
          if(-rs<RIM*r*.6&&NT[nrow+((ax*3)&NM)]>(BK[sg]?BB.foam:.55)){const fm=PAL[ci].foam;cl[0]+=(fm[0]-cl[0])*.5;cl[1]+=(fm[1]-cl[1])*.5;cl[2]+=(fm[2]-cl[2])*.5}
          if(BK[sg]&&!wet&&ds>=0&&ds<BB.mouth[0]*r&&WY.RM[DF.Q[fi]]>=BB.paved){const m=BB.mouth[1]+(1-BB.mouth[1])*ds/(BB.mouth[0]*r);cl[0]*=m;cl[1]*=m;cl[2]*=m}
          O[o]=cl[0];O[o+1]=cl[1];O[o+2]=cl[2];O[o+3]=255;WK[fi]=2;continue}}
      // (still water and a wide river's by its depth (a game px's: WDc, and how much of a river's it is, WRc): near the land its
      //  distance off it (today's painter's: still water's .09 a game px, a river's .14), farther out the sea floor's (TD between the
      //  corners), a river's water eased into still water's over water.mouth game px of it (DSW); the tundra's shallows frozen; its foam at the shore; still water too deep for
      //  its bed to show (WORLD_TERRAIN.clear) a colour a game px (WCc, terWater's), the deep piece's own left as it is; across a
      //  climate's edge the two climates' water blended by their corners' shares (WCi, WCj, WCw), never the pieces' ragged edge)
      if(wet){const k=(gy-Y)*w+gx,dd=DD[dro+gx];let dS=WDc[k],wR=WRc[k];
        if(dS<0){const tx=((gx+.5)*r-ox)/R2,ty=((gy-Y+.5)*r-oy)/R2,i=Math.max(0,Math.min(NA-1,Math.floor(tx))),jj=Math.max(0,Math.min(NB-1,Math.floor(ty))),fu=Math.max(0,Math.min(1,tx-i)),fv=Math.max(0,Math.min(1,ty-jj)),c=cOf(i,jj);
          let ws=0,wr=0;const cw=[0,0,0,0];for(let q=0;q<4;q++){const cq=c+(q&1)+(q>>1)*CA,wq=(q&1?fu:1-fu)*(q>>1?fv:1-fv);cw[AK[cq]>>5]+=wq;if(CW[cq]>=0){ws+=wq;if((AK[cq]&31)>=TG_RIVER)wr+=wq}}
          {let p=0,q2=-1;for(let e=1;e<4;e++)if(cw[e]>cw[p])p=e;for(let e=0;e<4;e++)if(e!==p&&cw[e]>0&&(q2<0||cw[e]>cw[q2]))q2=e;WCi[k]=p;WCj[k]=q2<0?p:q2;WCw[k]=q2<0?0:cw[q2]/(cw[p]+cw[q2])}
          wR=WRc[k]=sstep(ws>0?wr/ws:wet===2?1:0)*sstep(Math.min(1,DSW[dro+gx]/TW.mouth));dS=WDc[k]=Math.min((TD[c]*(1-fu)+TD[c+1]*fu)*(1-fv)+(TD[c+CA]*(1-fu)+TD[c+CA+1]*fu)*fv,dd*.09)}
        const c1=WCi[k],c2=WCj[k],w2=WCw[k];
        if(!wR&&dS>=CLR&&dd>=RIM){if(dS>=2&&!w2&&(gk&31)===TG_WATER+2&&ci===c1)continue;const k3=k*3;
          if(WCc[k3]<0){const dc=Q=>dS<1?tmix(Q[1],Q[2],(dS-.4)/.6):tmix(Q[2],Q[3],Math.min(1,dS-1)),c=w2?tmix(dc(PAL[c1].sea),dc(PAL[c2].sea),w2):dc(PAL[c1].sea);WCc[k3]=c[0];WCc[k3+1]=c[1];WCc[k3+2]=c[2]}
          O[o]=WCc[k3];O[o+1]=WCc[k3+1];O[o+2]=WCc[k3+2];O[o+3]=255;continue}
        ICEF=0;wat(c1,dS,wR,dd,to,ax,ay);ICE[fi]=ICEF;if(w2>0){const s0=cl[0],s1=cl[1],s2=cl[2];wat(c2,dS,wR,dd,to,ax,ay);cl[0]=s0+(cl[0]-s0)*w2;cl[1]=s1+(cl[1]-s1)*w2;cl[2]=s2+(cl[2]-s2)*w2}
        if(dd<RIM){const Q=PAL[c1],u=1-dd/RIM,nz=NT[nrow+(ax&NM)]*.65+hs(ax,ay,378)*.35;cl[0]+=(Q.sea[0][0]-cl[0])*.25*u;cl[1]+=(Q.sea[0][1]-cl[1])*.25*u;cl[2]+=(Q.sea[0][2]-cl[2])*.25*u;
          if(nz>1-.7*u){const f=T.water.foam*(.4+.6*u);cl[0]+=(Q.foam[0]-cl[0])*f;cl[1]+=(Q.foam[1]-cl[1])*f;cl[2]+=(Q.foam[2]-cl[2])*f}}
        O[o]=cl[0];O[o+1]=cl[1];O[o+2]=cl[2];O[o+3]=255;continue}
      // (a px the shore's curve made land: its ground's stored colours)
      if(FLP[fi]===2){const t=TILES.get(ci,gk&31);O[o]=t[to];O[o+1]=t[to+1];O[o+2]=t[to+2];O[o+3]=255}
      // (the tundra's snow drifts on its open ground, soft (snowDrift and its shade a game px's (DR, DRC), its grain the px's own), as
      //  TileSet.col lays them)
      if(drift){const k=(gy-Y)*w+gx;let a=DR[k];if(a<0){a=DR[k]=snowDrift((X+gx)*r,gy*r);if(a>0){const sd=wnoise2((X+gx)*r/SP.shade,gy*r/SP.shade,366),M0=FQ.meadow,c=sd<.45?tmix(M0[2],M0[0],sd/.45):tmix(M0[0],M0[1],Math.min(1,(sd-.45)/.4));DRC[k*3]=c[0];DRC[k*3+1]=c[1];DRC[k*3+2]=c[2]}}
        if(a>0){const g=Math.max(0,Math.min(1,a+(hs(ax,ay,365)-.5)*SP.grain*4));if(g>0)lay(o,DRC[k*3],DRC[k*3+1],DRC[k*3+2],g)}}
      if(rs<bankF){const tb=rs/bankF,mt=mud[ci],bk=BK[RF.Q[fi]],a=.14+.86*(tb<.45?1-tb/.45:0),nb=bk?wnoise2(ax/(7*k2),ay/(7*k2),547):1;
        // (a brook's bank bare earth here and there, grass to its edge elsewhere; stones in it by their chance)
        lay(o,mt[to],mt[to+1],mt[to+2],bk?a*sstep((nb-.25)/.45):a);
        if(bk&&tb<BB.stones[0]){const C=BB.stones[2]*k2,cx=Math.floor(ax/C),cy=Math.floor(ay/C);if(hs(cx,cy,548)<BB.stones[1]*nb*2){const dx=ax+.5-(cx+.3+hs(cx,cy,549)*.4)*C,dy=ay+.5-(cy+.3+hs(cx,cy,550)*.4)*C,R=C*(.22+hs(cx,cy,558)*.2),d=dx*dx+dy*dy*1.5;
          if(d<R*R){const st=WAY_COL.stone[dx+dy<-R*.3?0:dy>R*.35?2:1];lay(o,st[0],st[1],st[2],1)}else if(dy>0&&d<R*R*2.2)lay(o,40,38,30,.3)}}}
      // (what the game painted over it (yards, trampled patches), as today's painter lays it: its colours blurred (FB), feathered in
      //  from its edge (OA: how far in, a share of over.feather), the ground's own kept in it (over.keep), dithered, a grain)
      if(ov){const k=(gy-Y)*w+gx,a=OA[k]<0?(OA[k]=ovIn(gx,gy-Y)):OA[k];if(hs(ax,ay,587)<a*1.3){const gr=1+(hs(ax,ay,588)-.5)*T.over.grain;lay(o,FB[0][k]*gr,FB[1][k]*gr,FB[2][k]*gr,(1-T.over.keep)*Math.min(1,a*1.6))}}
      /* (a road as today's painter draws it (worldways.js wayRoad, over the land's stored colours and what is laid on them): its width
         wandering along it, its edge ragged, its crown packed and its sides loose, the grass creeping in at its verge, the land
         through it by its climate and in patches; at a dead end narrowing, fading) */
      if(ds<RDR){const sg=DF.Q[fi],o6=sg*6,RA=WY.RA,hwR=RA[o6+4]*r,along=(WY.RL[sg]+DF.T[fi]*Math.hypot(RA[o6+2]-RA[o6],RA[o6+3]-RA[o6+1]))*r;
        let fe=1;if(ENc.length){const t=DF.T[fi],cx=RA[o6]+(RA[o6+2]-RA[o6])*t,cy=RA[o6+1]+(RA[o6+3]-RA[o6+1])*t;for(let q=0;q<ENc.length;q+=3){const ex=cx-ENc[q],ey=cy-ENc[q+1],d2=ex*ex+ey*ey,F=ENc[q+2];if(d2<F*F)fe=Math.min(fe,sstep(Math.sqrt(d2)/F))}}
        const hv=hwR*(1+WV.road.vary*(wnoise2(along/(30*k2),.5,534)-.5)*2)*(.35+.65*fe),sd=ds+hwR;
        if(ds+hwR-hv-(wnoise2(ax/(13*k2),ay/(13*k2),533)-.5)*2*edgeF<0){
          const t=TILES.get(ci,gk&31),b=O[o+3]/255,lc=[O[o]*b+t[to]*(1-b),O[o+1]*b+t[to+1]*(1-b),O[o+2]*b+t[to+2]*(1-b)];
          const tE=DF.T[fi],cap=tE<=0&&!(WY.RL[sg]>0)||tE>=1&&!(WY.RL[sg+1]>0),
            side=(RA[o6+2]-RA[o6])*((ay+.5)/r-RA[o6+1])<(RA[o6+3]-RA[o6+1])*((ax+.5)/r-RA[o6])?-sd:sd;let rc=tmix(wayRoad(roadSample,ax,ay,side,hv,along,flatAt(ax/r,ay/r),lc,k2,WY.RM[sg],WY.RP[sg]*(fe<1?fe*fe:1),cap,ci===CLIM.grass||ci===CLIM.swamp,WY.looks[WY.RS[sg]]),lc,BM.mix[ci]);
          // (the land lying over it, sand or snow or grass: soft patches from its sides in, a thin veil in its middle)
          if(!roadSample.paved){const n=wnoise2(ax/(11*k2),ay/(11*k2),538)*.7+wnoise2(ax/(4*k2),ay/(4*k2),536)*.3,q=sstep((n+(sd/hv-.62)*.55-(1-BM.patch[ci]))/BM.soft);if(q>0)rc=tmix(rc,lc,q*.85)}
          if(under&&WY.RM[sg]<BB.paved){wcol(ci,true,BB.wade[1],to,false);rc=tmix(rc,cl,BB.wade[0])}
          if(fe>=1||hs(ax,ay,539)<=fe*1.3-.12){if(fe<1)rc=tmix(lc,rc,.35+.65*fe);O[o]=rc[0];O[o+1]=rc[1];O[o+2]=rc[2];O[o+3]=255}}}}}yield}
    yield}
  if(lays){const c=mkcv(W2,HE2);c.getContext('2d').putImageData(OI,0,0);fg.drawImage(c,0,0);giveUp(c)}
  yield;
  /* the land's light, as today's painter's: each node of the heights' grid (tgCorners' HE_, HS game px apart) lit or shaded by its
     slope (WORLD_TERRAIN.shade) and darkened in the shade of the high ground toward the light (WORLD_TERRAIN.cast, by the heights),
     both stronger (TILE_ATLAS.light: the land is not lifted between the steps, so its light alone shows its rise); within a ring's
     walls its court share of it (TownWall.courts);
     a px a node, laid over the ground stretched and smoothed; none on the water */
  {const {HA,HB,HE_,HS,HX0,HY0}=CS,LC=T.cast,LT=TA.light,lh=T.lh,SI=new ImageData(HA,HB),D=SI.data,CN=Math.hypot(LC.dir[0],LC.dir[1])||1,ux=LC.dir[0]/CN,uy=LC.dir[1]/CN,
      CT=typeof TownWall!=='undefined'&&LT.court<1?TownWall.courts():null,inCourt=(gx,gy)=>{const x=Math.floor(gx/TILE),y=Math.floor(gy/TILE);return x>=0&&y>=0&&x<MW&&y<MH&&CT[y*MW+x]};
    const hAt=(x,y)=>{x=Math.max(0,Math.min(HA-1.001,x));y=Math.max(0,Math.min(HB-1.001,y));const i=x|0,j=y|0,u=x-i,v=y-j,q=j*HA+i;return (HE_[q]*(1-u)+HE_[q+1]*u)*(1-v)+(HE_[q+HA]*(1-u)+HE_[q+HA+1]*u)*v};
    for(let j=0;j<HB;j++){for(let i=0;i<HA;i++){const q=j*HA+i,fx=(HX0+i*HS-X)*r,fy=(HY0+j*HS-Y)*r;if(fx>=0&&fy>=0&&fx<W2&&fy<HE2&&WK[fy*W2+fx])continue;
      const gxl=(HE_[j*HA+Math.min(HA-1,i+1)]-HE_[j*HA+Math.max(0,i-1)])/(2*HS),gyl=(HE_[Math.min(HB-1,j+1)*HA+i]-HE_[Math.max(0,j-1)*HA+i])/(2*HS);
      let s=1+Math.max(LT.lo,Math.min(LT.hi,(-gxl-.6*gyl)*lh*T.shade*LT.slope/r));
      if(LC.on){const L=HE_[q]*lh;let b=0;for(let d=2;d<=LC.most;d+=2){const g=d/r/HS,hh=hAt(i-ux*g,j-uy*g)*lh-L-d/LC.len;if(hh>b)b=hh}s*=1-LC.dark*LT.cast*Math.min(1,b/LC.soft)}
      if(CT&&inCourt(HX0+i*HS,HY0+j*HS))s=1+(s-1)*LT.court;
      const o=q*4;if(s<1)D[o+3]=255*(1-s);else{D[o]=D[o+1]=D[o+2]=255;D[o+3]=255*(s-1)*.8}}if(!(j&7))yield}
    const c=mkcv(HA,HB);c.getContext('2d').putImageData(SI,0,0);fg.save();fg.imageSmoothingEnabled=true;fg.drawImage(c,(HX0-X)*r-HS*r/2,(HY0-Y)*r-HS*r/2,HA*HS*r,HB*HS*r);fg.restore()}
  yield;
  // (the massif's ground kept (MB: its tiles' box, its px as lit) and cut from what the steps draw: taMount draws it by its own lift)
  let MB=null;if(TMs){let i0=NA,i1=-1,j0=NB,j1=-1;for(let j=0;j<NB;j++)for(let i=0;i<NA;i++)if(TMs[j*NA+i]){i0=Math.min(i0,i);i1=Math.max(i1,i);j0=Math.min(j0,j);j1=Math.max(j1,j)}
    if(i1>=0){const bx=Math.max(0,ox+i0*R2),by=Math.max(0,oy+j0*R2),bw=Math.min(W2,ox+(i1+1)*R2)-bx,bh=Math.min(HE2,oy+(j1+1)*R2)-by,D=fg.getImageData(bx,by,bw,bh),cut=new ImageData(new Uint8ClampedArray(D.data),bw,bh);
      yield;for(let y=0;y<bh;y++){for(let x=0;x<bw;x++)if(WMS[(by+y)*W2+bx+x])cut.data[(y*bw+x)*4+3]=0;if(!(y&127))yield}fg.putImageData(cut,bx,by);MB={x:bx,y:by,w:bw,h:bh,d:D.data}}}
  yield;
  /* the land drawn lifted, a step at a time, the lowest first: each step's tops (the ground where it stands that step or higher: the
     steps' shapes, the ground drawn into them), then its lips lit; the faces after, px by px */
  const out=mkcv(W2,H2),og=out.getContext('2d');og.imageSmoothingEnabled=false;og.drawImage(FL,0,-lo*Fr);
  yield;
  // (a level 4 rows of tiles a step: a tile's top and lips are its own cell's, so the rows come out as the whole level drawn at once;
  //  the scratch, left clear at a step's end, is taken afresh each step, as another chunk's painting may take it between steps)
  for(let l=lo+1;l<=hi;l++)for(let jb=0;jb<NB;jb+=4){const MK=A.scratch(W2,HE2),mg=MK.getContext('2d');mg.imageSmoothingEnabled=false;let bx0=W2,by0=HE2,bx1=0,by1=0;const part=[];mg.fillStyle='#fff';
    for(let j=jb;j<Math.min(NB,jb+4);j++)for(let i=0;i<NA;i++){const c=cOf(i,j);let m=0;if(AL[c]>=l)m|=1;if(AL[c+1]>=l)m|=2;if(AL[c+CA]>=l)m|=4;if(AL[c+CA+1]>=l)m|=8;if(!m||TMs&&TMs[j*NA+i]===2)continue;
      const dx=ox+i*R2,dy=oy+j*R2,v=vOf(i,j);bx0=Math.min(bx0,dx);by0=Math.min(by0,dy);bx1=Math.max(bx1,dx+R2);by1=Math.max(by1,dy+R2);
      if(m===15){mg.fillRect(dx,dy,R2,R2);continue}mg.drawImage(A.steps(),m*S,v*S,S,S,dx,dy,R2,R2);part.push(dx,dy,v,m)}
    if(bx1<=bx0)continue;const bw=bx1-bx0,bh=Math.min(HE2,by1)-Math.max(0,by0),yy=Math.max(0,by0),L=l*Fr;
    mg.globalCompositeOperation='source-in';mg.drawImage(FL,bx0,yy,bw,bh,bx0,yy,bw,bh);mg.globalCompositeOperation='source-over';
    og.drawImage(MK,bx0,yy,bw,bh,bx0,yy-L,bw,bh);mg.clearRect(bx0,yy,bw,bh);
    for(let p=0;p<part.length;p+=4)og.drawImage(A.lips(),part[p+3]*S,part[p+2]*S,S,S,part[p],part[p+1]-L,R2,R2);yield}
  // (each tile's faces: the climate and kind (taFace) of its highest corner, and whether it stands where snow lies)
  const TF=new Uint8Array(NA*NB);for(let j=0;j<NB;j++)for(let i=0;i<NA;i++){const c=cOf(i,j);let top=c,e=0;for(const q of [c,c+1,c+CA,c+CA+1]){e=Math.max(e,CE[q]);if(AL[q]>AL[top]||AL[q]===AL[top]&&AR[q]>AR[top])top=q}
    TF[j*NA+i]=(AK[top]>>5)<<3|(e>=T.snow-1?4:0)|taFace(AK[top]&31,e)}
  yield;
  /* (the roads' bed, ROAD_BED: the lift of the px in a shaped road's width set to its bed's (P.ways.BA, BZ: worldways.js roadBed;
     level across it, eased back to the land's over its banks, most px off the land's at most; none on water or the massif). BDM: the
     px it moved; DT: the screen px they showed on, DQ the box of those and of where they show now: drawn again below from the
     ground's own picture, a slope's small faces (2 px at most) as its ground drawn out, as the massif's, the taller by the faces) */
  let BDM=null,DT=null,DQ=null;{const B=ROAD_BED,BA=WY.BA,rch=B.side[0]+B.side[1],m=WV.road.hw[1]*WAY_LP+rch+1,seg=[],zz=[];
    for(let q=0,s=0;q<BA.length;q+=6,s++)if(Math.max(BA[q],BA[q+2])>X-m&&Math.min(BA[q],BA[q+2])<X+w+m&&Math.max(BA[q+1],BA[q+3])>Y-m&&Math.min(BA[q+1],BA[q+3])<Y+HE+m){for(let e=0;e<6;e++)seg.push(BA[q+e]);zz.push(WY.BZ[s*2],WY.BZ[s*2+1])}
    if(seg.length){const BE=yield* waysBand(rec,seg,X*r,Y*r,W2,HE2,r,rch*r),most=B.most*r;let qx0=W2,qx1=-1,qy0=H2,qy1=-1;
      for(let fy=0;fy<HE2;fy++){for(let fx=0;fx<W2;fx++){const fi=fy*W2+fx,s=BE.Q[fi];if(s<0||BE.S[fi]>=rch*r||WK[fi]||WMS&&WMS[fi])continue;
        const L0=LFF[fi],d=BE.S[fi]/r-B.side[0],wt=d<=0?1:1-sstep(d/B.side[1]),z=(zz[s*2]+(zz[s*2+1]-zz[s*2])*BE.T[fi])*r,L1=Math.max(0,Math.round(Math.max(L0-most,Math.min(L0+most,L0+(z-L0)*wt))));if(L1===L0)continue;
        if(!BDM){BDM=own(U8,W2*HE2);DT=own(U8,W2*H2)}const a=Math.max(0,fy-Math.max(L0,L1)-3),b=Math.min(H2-1,fy+1);
        for(let y=Math.max(0,fy-L0),ye=Math.min(H2-1,Math.max(fy-L0,fy+1<HE2?fy-LFF[fi+W2]:0));y<=ye;y++)DT[y*W2+fx]=1;
        LFF[fi]=L1;BDM[fi]=1;if(a<=b){if(fx<qx0)qx0=fx;if(fx>qx1)qx1=fx;if(a<qy0)qy0=a;if(b>qy1)qy1=b}}if(!(fy&63))yield}
      if(qx1>=qx0&&qy1>=qy0)DQ=[qx0,qy0,qx1,qy1]}}
  yield;
  /* (each screen px's ground row (DEPF) and whether a top (TOP), north to south as tileChunk's, the nearer over the farther; the water's
     px the shore's foam rides and the rivers' current (rec.shore, rec.flow, as terrainChunk's: kept where their px still shows them);
     each face's column and ground row (FCL)) */
  const DEPF=BF.DEPF.fill(-1),TOP=BF.TOP.fill(0),SH=[],SR=[],FLW=[],FR=[],FCL=[],BKF=T.water.bankFoam;
  for(let fy=0;fy<HE2;fy++){for(let fx=0;fx<W2;fx++){const fi=fy*W2+fx,sy=fy-LFF[fi],wk=WK[fi];
      if(sy>=0&&sy<H2){const so=sy*W2+fx;DEPF[so]=fy;TOP[so]=1;
        if(wk){if((fx>0&&!WK[fi-1]||fx<W2-1&&!WK[fi+1]||fy>0&&!WK[fi-W2]||fy<HE2-1&&!WK[fi+W2])&&(wk===1||hs(X*r+fx,fy,547)<BKF)){SH.push(fx,sy,(wnoise2((X*r+fx)/14,fy/14,540)*1900)|0);SR.push(fy)}
          if(wk===2&&WLr[fi]){FLW.push(fx,sy,Math.round(WAr[fi])%30000,WLr[fi],WSr[fi]);FR.push(fy)}}}
      if(fy+1>=HE2)continue;const syN=fy+1-LFF[fi+W2];if(syN<=sy+1)continue;if(!(WMS&&WMS[fi]||BDM&&(BDM[fi]||BDM[fi+W2]))||syN-sy>3)FCL.push(fx,fy);for(let y=Math.max(0,sy+1),ye=Math.min(H2,syN);y<ye;y++){DEPF[y*W2+fx]=fy;TOP[y*W2+fx]=0}}
    if(!(fy&31))yield}
  // (the bed's px drawn again: each screen px a moved px showed on, or shows on now (its own top or face, or the face over it), takes
  //  its ground's px of the ground's own picture: a top, or a slope's small face; a taller face is the faces' below)
  if(DQ){const [qx0,qy0,qx1,qy1]=DQ,bw=qx1-qx0+1,bed=(so,x)=>{const g=DEPF[so];if(g<0)return -1;const fi=g*W2+x,s=g+1<HE2&&BDM[fi+W2];if(!(DT[so]||BDM[fi]||s)||WMS&&WMS[fi])return -1;
      return TOP[so]||(BDM[fi]||s)&&LFF[fi]-LFF[fi+W2]<=2?g:-1};
    let g0=HE2,g1=-1;for(let y=qy0;y<=qy1;y++)for(let x=qx0;x<=qx1;x++){const g=bed(y*W2+x,x);if(g<0)continue;if(g<g0)g0=g;if(g>g1)g1=g}
    if(g1>=g0){const src=fg.getImageData(qx0,g0,bw,g1-g0+1).data,dst=og.getImageData(qx0,qy0,bw,qy1-qy0+1),OD=dst.data;
      for(let y=qy0;y<=qy1;y++)for(let x=qx0;x<=qx1;x++){const g=bed(y*W2+x,x);if(g<0)continue;const s=((g-g0)*bw+x-qx0)*4,o=((y-qy0)*bw+x-qx0)*4;OD[o]=src[s];OD[o+1]=src[s+1];OD[o+2]=src[s+2];OD[o+3]=src[s+3]}
      og.putImageData(dst,qx0,qy0)}}
  yield;
  /* (the faces px by px where they still show (FO): from the strips (TileSet.faceOf: strata by level, world-placed, each step's own
     offset along them), darker to the foot, a shade on the two px below; where a river runs off a step white water, its lip
     whitening, foam at its foot) */
  const FO=new ImageData(W2,H2),FD=FO.data,FA=T.falls,FC=T.face,LIPN=Math.max(1,Math.round(FA.lip*k2)),POOL=Math.max(1,Math.round(FA.pool*k2)),BLK=[0,0,0];
  // (RV: the tiles where a step's face is a stone wall's revetment, TownWall.revets)
  const RV=typeof TownWall!=='undefined'&&tb0>=0&&ta0>=0?TownWall.revets():null;
  const put=(o,c,a)=>{FD[o]=c[0];FD[o+1]=c[1];FD[o+2]=c[2];FD[o+3]=a},rw=(y,fx)=>y>=0&&y<H2&&TOP[y*W2+fx]&&WK[DEPF[y*W2+fx]*W2+fx]===2;
  for(let p=0;p<FCL.length;p+=2){const fx=FCL[p],fy=FCL[p+1],fi=fy*W2+fx,L=LFF[fi],sy=fy-L,n=fy-LFF[fi+W2]-sy,ax=X*r+fx,fall=WK[fi]===2&&WK[fi+W2]===2,
      ti=Math.max(0,Math.min(NA-1,Math.floor((fx-ox)/R2))),tj=Math.max(0,Math.min(NB-1,Math.floor((fy-oy)/R2))),tf=TF[tj*NA+ti],Q=PAL[tf>>3],rv=RV&&!fall&&tb0+tj<MH&&ta0+ti<MW&&RV[(tb0+tj)*MW+ta0+ti],st=TILES.faceOf(tf>>3,rv?4:tf&3),xo=(hs(L,7,361)*PS)|0,ft=hs(ax,0,332);let last=false;
    for(let dz=1;dz<=n;dz++){const y=sy+dz;if(y<0)continue;if(y>=H2)break;const so=y*W2+fx,o=so*4;last=DEPF[so]===fy&&!TOP[so];if(!last)continue;
      if(fall){put(o,dz>=n-1||hs(ax,y,331)<.05?Q.foam:Q.fall[ft<.35?0:ft<.75?1:2],255);if(dz<n-1){FLW.push(fx,y,-1,(hs(ax,0,542)*20)|0,0);FR.push(fy)}continue}
      const zr=(L-dz)&63,q=(zr*PS+((ax+xo)&PM))*3,k=1-TT.foot*(dz-1)/Math.max(1,n-1);
      if(tf&4&&(tf&3)===1&&zr%FC.band<1&&dz*2<n&&NT[((Y*r+y)&NM)*NN+(ax&NM)]<.4)put(o,Q.snow[1],255);else{FD[o]=st[q]*k;FD[o+1]=st[q+1]*k;FD[o+2]=st[q+2]*k;FD[o+3]=255}}
    if(fall){for(let q=0;q<LIPN&&rw(sy-q,fx);q++)put(((sy-q)*W2+fx)*4,Q.fall[hs(ax,sy-q,576)<.4?0:1],255*.95*(1-q/LIPN));
      if(last)for(let q=1;q<=POOL&&rw(sy+n+q,fx);q++){const y=sy+n+q,a=1-(q-1)/POOL;if(hs(ax,y,577)<a*.7)put((y*W2+fx)*4,Q.foam,230);else put((y*W2+fx)*4,Q.fall[1],255*(.3*a+.65*a*a));if(a>.35){FLW.push(fx,y,-2,(hs(ax,y,543)*100)|0,0);FR.push(DEPF[y*W2+fx])}}}
    else if(last)for(let q=1;q<=2;q++){const y=sy+n+q;if(y>=H2||!TOP[y*W2+fx])break;put((y*W2+fx)*4,BLK,255*TT.shadow/q)}
    if(!(p&1023))yield}
  {const c=mkcv(W2,H2);c.getContext('2d').putImageData(FO,0,0);og.drawImage(c,0,0);giveUp(c)}
  yield;
  if(MB)yield* taMount(og,MB,{X,Y,r,W2,H2,HE2,NA,NB,ox,oy,R2,TMs,WMS,LFF,DEPF,TOP,GK,CS,ML,LCAP});
  const keep=(A,R,n)=>{const o=[];let cut=0;for(let k=0,j=0;k<A.length;k+=n,j++){if(DEPF[A[k+1]*W2+A[k]]===R[j])for(let q=0;q<n;q++)o.push(A[k+q]);else cut++}return [Int16Array.from(o),cut]};
  giveUp(FL);rec.fcv=out;rec.fr=r;[rec.shore,rec.shoreCut]=keep(SH,SR,3);[rec.flow,rec.flowCut]=keep(FLW,FR,5);rec.gms=performance.now()-t0;
  yield;
  // (the ice: each game px drawn frozen or not, as rec.wet reads its px (world/ground.js WorldGround.ice); none kept for a chunk with none)
  {const I=new Uint8Array(w*h);let any=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(ICE[(y*r+(r>>1))*W2+x*r+(r>>1)]){I[y*w+x]=1;any=1}rec.ice=any?I:null}
  yield;
  yield* tgRecords(rec,P,F,G,KP,X,Y,w,h,HE,x0,y0,ww,r,CS,WK,LFF,DEPF,TOP,RF,DF,bankF);BF.rec=null}

/* the massif drawn (doc/MOUNTAINS_DESIGN.md §2.2, step 3; TILE_ATLAS.mount), from the same height as the land round it, no picture
   laid on: each screen px whose ground (DEPF) is the massif's (WMS), its top or the face under it, bare rock (the rock's ground on
   its gentle tops, the rock's faces in strata by its height on the screen where it is steep) lit by its slope against one light,
   dark along its ridges and in its gullies, snow over its climate's line; at its foot the chunk's own ground (MB) giving way to the
   rock, ragged, so it has no outline (a short gap under a top filled whole, from the ground as bare; a long face laid over the
   step's face as bare, mount.face of its light) */
function* taMount(og,MB,o){const {X,Y,r,W2,H2,HE2,NA,NB,ox,oy,R2,TMs,WMS,LFF,DEPF,TOP,GK,CS,ML,LCAP}=o,MT=TILE_ATLAS.mount,MS=MT.snow,ML_=MT.light,PAL=terrainPal(),NT=TILES.noise(),NN=TILES.N,NM=NN-1,PS=TILES.P,PM=PS-1,
    {HA,HB,HE_,HS,HX0,HY0}=CS;
  // (each node of the heights' grid: its light (1 flat), its bend (its neighbours' mean 2 nodes off over it: + a gully), its crest (1
  //  over both its neighbours along any way by at), how steep)
  const LC=WORLD_TERRAIN.cast.dir,ln=Math.hypot(LC[0],LC[1],ML_.z),lx=-LC[0]/ln,ly=-LC[1]/ln,lz=ML_.z/ln,NN_=HA*HB,NL=new Float32Array(NN_),NC=new Float32Array(NN_),NR=new Float32Array(NN_),NS=new Float32Array(NN_),K=MT.lift;
  const at=(i,j)=>HE_[Math.max(0,Math.min(HB-1,j))*HA+Math.max(0,Math.min(HA-1,i))];
  for(let j=0;j<HB;j++)for(let i=0;i<HA;i++){if(!i&&j&&!(j&15))yield;const q=j*HA+i,e=HE_[q],sx=(at(i+1,j)-at(i-1,j))/(2*HS)*K,sy=(at(i,j+1)-at(i,j-1))/(2*HS)*K,n=Math.hypot(sx,sy,1);
    NL[q]=Math.max(ML_.lo,Math.min(ML_.hi,1+ML_.k*((-sx*lx-sy*ly+lz)/n-lz)));NC[q]=(at(i+2,j)+at(i-2,j)+at(i,j+2)+at(i,j-2))/4-e;NS[q]=Math.hypot(sx,sy);
    let cr=0;for(const [a,b] of [[1,0],[0,1],[1,1],[1,-1]])cr=Math.max(cr,Math.min(e-at(i+a,j+b),e-at(i-a,j-b)));NR[q]=cr>=MT.at?1:cr>0?cr/MT.at:0}
  yield;
  const y0=Math.max(0,MB.y-Math.ceil(LCAP)-1),y1=Math.min(H2,MB.y+MB.h),OI=new ImageData(W2,Math.max(1,y1-y0)),O=OI.data,c=[0,0,0],g=[0,0,0],ST=MT.steep,FS=[];
  for(let ci=0;ci<4;ci++)FS[ci]=TILES.faceOf(ci,1);
  for(let j=0;j<NB;j++){for(let i=0;i<NA;i++){if(!TMs[j*NA+i])continue;const dx=ox+i*R2,dy=oy+j*R2,ys=Math.max(0,dy),ye=Math.min(HE2,dy+R2),xs=Math.max(0,dx),xe=Math.min(W2,dx+R2);
    for(let fy=ys;fy<ye;fy++)for(let fx=xs;fx<xe;fx++){const fi=fy*W2+fx,wm=WMS[fi];if(!wm)continue;const sy=fy-LFF[fi],se=fy+1<HE2?Math.max(sy+1,fy+1-LFF[fi+W2]):sy+1;if(se<=0||sy>=H2)continue;
      // (the land there: its height, light, bend, crest and steepness between the nodes)
      let u=Math.max(0,Math.min(HA-1.001,(X+(fx+.5)/r-HX0)/HS)),v=Math.max(0,Math.min(HB-1.001,(Y+(fy+.5)/r-HY0)/HS));const a=u|0,b=v|0,q=b*HA+a;u-=a;v-=b;
      const w00=(1-u)*(1-v),w10=u*(1-v),w01=(1-u)*v,w11=u*v,q1=q+1,q2=q+HA,q3=q2+1,e=HE_[q]*w00+HE_[q1]*w10+HE_[q2]*w01+HE_[q3]*w11,bd=NC[q]*w00+NC[q1]*w10+NC[q2]*w01+NC[q3]*w11,st=NS[q]*w00+NS[q1]*w10+NS[q2]*w01+NS[q3]*w11;
      const ax=X*r+fx,ay=Y*r+fy,n1=NT[(ay&NM)*NN+(ax&NM)],ci=GK[fi]>>5,Q=PAL[ci],F=FS[ci],RK=Q.rock;
      // (how bare: the foot's ground giving way to the rock; the snow over its line, less on the steep, more in a gully; the light,
      //  the ridge's crest and the gully darker)
      const bare=wm/255*sstep((e-ML-MT.rock[0])/MT.rock[1]+(n1-.5)*MT.rag*2),sl=MS.line[ci]+(NT[((ay>>3)&NM)*NN+((ax>>3)&NM)]-.5)*2*MS.wob,
        sn=sstep((e-sl)/MS.soft)*(1-MS.steep*sstep((st-ST[0])/(ST[1]-ST[0])))+Math.max(0,bd)*6*sstep((e-sl+MS.soft)/MS.soft),
        lit=(NL[q]*w00+NL[q1]*w10+NL[q2]*w01+NL[q3]*w11)*(1-MT.ridge*sstep((NR[q]*w00+NR[q1]*w10+NR[q2]*w01+NR[q3]*w11-.45)/.35))*(1-MT.gully*sstep((bd-MT.at)/MT.at)),stp=sstep((st-ST[0])/(ST[1]-ST[0]));
      // (its gentle rock: the rock's three light tones picked in patches with a grain (the rock ground's look), shaded in broad patches)
      {const t=NT[((ay>>1)&NM)*NN+((ax>>1)&NM)]*.75+hs(ax,ay,614)*.25,A=RK[Math.min(2,Math.floor(t*3))],k=.86+.2*NT[((ay>>4)&NM)*NN+((ax>>4)&NM)];g[0]=A[0]*k;g[1]=A[1]*k;g[2]=A[2]*k}
      for(let y=Math.max(0,sy),yl=Math.min(H2,se);y<yl;y++){const so=y*W2+fx;if(DEPF[so]!==fy)continue;const top=TOP[so],oo=((y-y0)*W2+fx)*4;if(oo<0)continue;
        if(sn>NT[(((ay>>1)+y)&NM)*NN+((ax>>1)&NM)]*.8+hs(ax,y,613)*.2){const s=Q.snow[n1<.4?0:n1<.75?1:2],k=Math.min(1.06,.5+.52*lit);c[0]=s[0]*k;c[1]=s[1]*k;c[2]=s[2]*k}
        else{const fo=((Math.floor((fy-y)*MT.strata[0]*2/r)&63)*PS+(ax&PM))*3,k=lit,f=stp*MT.strata[1];c[0]=(g[0]+(F[fo]-g[0])*f)*k;c[1]=(g[1]+(F[fo+1]-g[1])*f)*k;c[2]=(g[2]+(F[fo+2]-g[2])*f)*k}
        if(top||se-sy<=3){const mo=((fy-MB.y)*MB.w+fx-MB.x)*4,M=MB.d;O[oo]=M[mo]+(c[0]-M[mo])*bare;O[oo+1]=M[mo+1]+(c[1]-M[mo+1])*bare;O[oo+2]=M[mo+2]+(c[2]-M[mo+2])*bare;O[oo+3]=255}
        else{O[oo]=c[0]*MT.face;O[oo+1]=c[1]*MT.face;O[oo+2]=c[2]*MT.face;O[oo+3]=255*bare}}}yield}
    yield}
  const cv=mkcv(W2,Math.max(1,y1-y0));cv.getContext('2d').putImageData(OI,0,0);og.drawImage(cv,0,y0);giveUp(cv);yield}

// the atlas as a labelled sheet: climate ci's (index or name) grounds (each the 16 masks across, a row a variant), then the steps'
// shapes, lips and faces (earth, rock, sand, a fall), z times their size, each piece in its cell, a label at each row and over each
// column (the mask's four corners)
function atlasSheet(ci,z=2){ci=typeof ci==='string'?CLIM[ci]:ci;const A=ATLAS,S=A.S,V=A.V,FH=A.FH,LW=96,G=4,CW=(S+G)*z,TA=TILE_ATLAS;
  const rows=[];for(const n of TA.grounds){const k=taKey(n);rows.push([n,A.ground(ci,k),S]);if(k>=TG_WATER)rows.push([n+' (river)',A.ground(ci,k+8),S])}
  rows.push(['step shape',A.steps(),S],['step lip',A.lips(),S]);['earth','rock','sand','fall'].forEach((n,kd)=>rows.push(['face '+n,A.face(ci,kd),FH]));
  let H=24;for(const r of rows)H+=(r[2]+G)*z*V+6;const c=mkcv(LW+16*CW,H),g=c.getContext('2d');g.imageSmoothingEnabled=false;
  g.fillStyle='#1d1f24';g.fillRect(0,0,c.width,H);g.font='11px Arial';g.textBaseline='middle';
  for(let m=0;m<16;m++){const x=LW+m*CW;g.fillStyle='#cfd4dc';g.fillText(String(m),x+2,12);for(let q=0;q<4;q++){g.fillStyle=m>>q&1?'#f0f0f0':'#4a4e58';g.fillRect(x+20+(q&1)*7,5+(q>>1)*7,6,6)}}
  let y=24;for(const [name,cv,hh] of rows){for(let v=0;v<V;v++){const ry=y+v*(hh+G)*z;g.fillStyle='#cfd4dc';g.fillText(name+' v'+v,4,ry+hh*z/2);
      for(let m=0;m<16;m++){const x=LW+m*CW;g.fillStyle=(m+v)&1?'#3a3d45':'#30333a';g.fillRect(x,ry,S*z,hh*z);g.drawImage(cv,m*S,v*hh,S,hh,x,ry,S*z,hh*z)}}
    y+=(hh+G)*z*V+6}
  return c}
