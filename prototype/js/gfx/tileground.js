'use strict';
/* ---------- the map's ground from stored pieces (the owner, 2026-11-24: "would it better if we skip those drawing by using tileset
   concept? Just store curve and edge, hill and all as variants so we can capture biomes current possible tiles"; data/world.js
   TILE_GROUND): a quicker painter for a chunk (worldart.js paintSteps), the same inputs and the same records as terrainChunk's
   (worldterrain.js), its look the same palettes', its work a lookup a px:
   - each ground (TERK: grass, meadow, a wood's floor, sand, wet sand, dunes, bank, scree, rock, snow) and the water's depths, in each
     climate: a texture painted once (TileSet: the lab's tones, grain and decor, seamless, period px square), read by the px's world
     place, so no seam where one tile meets the next;
   - each tile's corner its ground (by the same rules as terLand: height, slope, the water's distance, the woods, the meadows), the
     grounds between them laid by a B-spline over the corners, the higher over the lower, their edge ragged by a stored noise (the
     pattern's own, world-placed: the same edge from both sides);
   - the land's lift as the lab draws it (its levels at the corners, stepped where steep), its faces from stored strips (earth, rock,
     sand by noise looked up, never computed); the rivers and roads along their curves (worldways.js waysBand), their colours stored
     too. What is not drawn here: a river's moving current and falls' spray (rec.flow, rec.falls: none), a ford's gravel bar.
   Its painter (tileChunk) archived 2026-12-03 (archive/painters/tiles.js: "Use only atlas and no more option"); what stays is the
   atlas's (gfx/tileatlas.js): TileSet (TILES), tgCorners, tgRecords ----- */
class TileSet{
  constructor(){const TG=TILE_GROUND;this.P=TG.period;this.N=TG.noise;this.tex=new Map();this.nt=null;this.face=new Map()}
  // (a seamless picture P x P from f(x, y) -> rgb: painted P + B square, its first B rows and columns crossing over to the far side
  //  by a dither, so its right edge runs on into its left and its foot into its head)
  seam(f,seed){const P=this.P,B=TILE_GROUND.cross,S=P+B,R=new Uint8ClampedArray(S*S*3),O=new Uint8ClampedArray(P*P*3);
    for(let y=0;y<S;y++)for(let x=0;x<S;x++){const c=f(x,y),o=(y*S+x)*3;R[o]=c[0];R[o+1]=c[1];R[o+2]=c[2]}
    for(let y=0;y<P;y++)for(let x=0;x<P;x++){const sx=x<B&&hs(x,y,seed)>x/B?x+P:x,sy=y<B&&hs(x,y,seed+1)>y/B?y+P:y,o=(sy*S+sx)*3,q=(y*P+x)*3;O[q]=R[o];O[q+1]=R[o+1];O[q+2]=R[o+2]}
    return O}
  // (the noise the edges and faces read, N x N, seamless: two octaves and a grain, the lab's shore's)
  noise(){if(this.nt)return this.nt;const N=this.N,A=new Float32Array(N*N),f=(x,y)=>wnoise2(x/9,y/9,571)*.6+wnoise2(x/3.5,y/3.5,572)*.25+hs(x,y,573)*.15;
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N,v=y/N;A[y*N+x]=f(x,y)*(1-u)*(1-v)+f(x-N,y)*u*(1-v)+f(x,y-N)*(1-u)*v+f(x-N,y-N)*u*v}
    let lo=1,hi=0;for(const v of A){if(v<lo)lo=v;if(v>hi)hi=v}for(let k=0;k<A.length;k++)A[k]=(A[k]-lo)/(hi-lo||1);return this.nt=A}
  // a ground's texture in a climate (k: TERK, or TG_WATER + a depth band; river: a river's water), made when first asked
  get(ci,k){const key=ci*64+k;let t=this.tex.get(key);if(!t){const river=k>=TG_RIVER;t=this.seam((x,y)=>this.col(ci,river?k-8:k,river,x,y),601+key);this.tex.set(key,t)}return t}
  // (a px's colour of ground k in climate ci at fine px (x, y): terLand's colours, its climate's grain and its small things; plain: the
  //  tundra's snow drifts left out (tileatlas.js lays them as a ground of their own))
  col(ci,k,river,x,y,plain){const Q=terrainPal()[ci],cl=CLIMS[ci],T=WORLD_TERRAIN,DC=T.decor,W=TILE_GROUND.water;
    if(k>=TG_WATER){const b=k-TG_WATER,d=W.band[b],S=river?Q.river:Q.sea;
      if(cl==='frost'&&!river&&b===0){let c=tpick(Q.ice,x,y,372);if(Math.abs(wnoise2(x/10,y/10,373)-.5)<.018)c=tmul(c,.86);return c}
      let c=d<.4?tmix(S[0],S[1],d/.4):d<1?tmix(S[1],S[2],(d-.4)/.6):tmix(S[2],S[3],Math.min(1,d-1));const bed=river?Q.pebble[Math.floor(hs(x>>1,y>>1,374)*4)]:Q.bed[Math.sin(x*.35+y*.12+wnoise2(x/12,y/12,375)*6)>.55?0:1],
        a=Math.pow(Math.max(0,1-d/(river?.55:T.clear)),1.4);c=tmix(c,bed,a*.8);if(a>.15&&wnoise2(x/3,y/3,376)>.74)c=tmix(c,[232,246,246],.22*a);
      if(river&&d>.3&&wnoise2(x/9,y/2.5,519)>.8)c=tmix(c,Q.fall[1],.18);return c}
    const q=hs(x,y+1,580),q2=hs(x,y+2,580);let c;
    switch(k){
      case TERK.snow:c=tpick(Q.snow,x,y,345);break;
      case TERK.rock:{c=tpick(Q.rock.slice(0,3),x,y,346);if(wnoise2(x/14,y/14,347)>.62)c=tmix(c,Q.grass[0],.5);if(q<.03)c=Q.scree[1];break}
      case TERK.scree:c=tmix(tpick(Q.scree,x,y,348),Q.grass[0],hs(x>>2,y>>2,349)<.3?.4:0);if(q<.03)c=Q.scree[0];break;
      case TERK.wet:c=tpick(Q.wet,x,y,350);break;
      case TERK.sand:c=tpick(Q.sand,x,y,351);if(hs(x,y,580)<.012)c=DC.shell;break;
      case TERK.dune:c=tmix(tpick(Q.sand,x,y,352),Q.dune[hs(x,y,353)<.5?0:1],.45);if(q<.05)c=DC.marram[1];else if(q2<.03)c=DC.marram[0];break;
      case TERK.bank:c=tmix(tpick(Q.mud,x,y,354),Q.grass[0],.5);break;
      case TERK.wood:c=tpick(Q.wood,x,y,355);if(q<.012)c=DC.litter[Math.floor(hs(x,y+1,584)*3)];else if(q<.03)c=tmul(Q.wood[0],.7);break;
      case TERK.oasis:c=tpick(terrainPal()[0].grass,x,y,357);break;
      case TERK.meadow:c=tpick(Q.meadow,x,y,356);if(q<.05&&q>=.03)c=DC.flower[Math.floor(hs(x,y+1,581)*4)];else if(q<.03)c=tmul(Q.grass[q<.012?0:1],.72);break;
      default:c=tpick(Q.grass,x,y,357);if(q<.03)c=tmul(Q.grass[q<.012?0:1],.72);else if(q2<.015)c=tmul(Q.grass[0],.62)}
    if(cl==='desert'&&(k===TERK.grass||k===TERK.dune))c=tmul(c,1+.05*Math.sin(x*.3+y*.85+wnoise2(x/20,y/20,358)*7));
    else if(cl==='frost'&&!plain&&(k===TERK.grass||k===TERK.meadow)){const a=snowDrift(x,y);if(a>0){const sd=wnoise2(x/T.snowPatch.shade,y/T.snowPatch.shade,366);c=tmix(c,sd<.45?tmix(Q.meadow[2],Q.meadow[0],sd/.45):tmix(Q.meadow[0],Q.meadow[1],Math.min(1,(sd-.45)/.4)),a)}}
    else if(cl==='swamp'&&k===TERK.meadow&&wnoise2(x/5,y/5,364)>.72)c=tmix(c,[120,136,130],.35);
    return c}
}
const TG_WATER=16,TG_RIVER=24;// (a water texture's k: TG_WATER (still water) or TG_RIVER (a river's) + its depth band)
const TILES=new TileSet();
// (a ground's rank among those laid over each other: the water lowest, the shore's, the land's, the heights' over all)
// (the massif's line (levels): the generator's, by the world's mountains setting (worldgen.js GEN_MOUNT))
const tgLine=()=>GEN_MOUNT.line+(GEN_MOUNT.shift[WM.settings&&WM.settings.mountains]||0);
const TG_RANK=(()=>{const R=new Uint8Array(32),o=[TG_WATER,TG_RIVER,TERK.wet,TERK.sand,TERK.dune,TERK.bank,TERK.oasis,TERK.grass,TERK.meadow,TERK.wood,TERK.scree,TERK.rock,TERK.snow];o.forEach((k,i)=>R[k]=i);return R})();
// (a corner's ground, terLand's choice without its colour)
function tgKind(ci,e,g,dd,wd,fx,fy){const T=WORLD_TERRAIN,wob=wnoise2(fx/50,fy/50,341)-.5,dw=dd*2;
  if(e>=T.rock+wob*3||g>=T.cliffG)return e>=T.snow+wob*2.4&&g<T.cliffG?TERK.snow:TERK.rock;
  if(g>=T.steepG&&e>2)return TERK.scree;
  if(dw<T.wet+wob*4)return TERK.wet;if(dw<T.sand+wob*12&&e<1.2)return TERK.sand;if(dw<T.dune+wob*20&&e<1.6&&CLIMS[ci]!=='swamp')return TERK.dune;
  if(wd>.5)return TERK.wood;return meadowShare(fx,fy)>=.5?TERK.meadow:TERK.grass}

// (the corners of chunk X, Y, w x HE (game px) at r, as the stored pieces read them (tileChunk, and tileatlas.js atlasChunk): each
//  corner's height, its water's level (-1 land), its ground's key (climate x 32 + ground) and rank, its water's depth, the land's
//  distance to the water; the land's heights on the finer grid and their step shares)
function* tgCorners(P,X,Y,w,HE,r){
  const T=WORLD_TERRAIN,TG=TILE_GROUND,LV=WM.lv||(WM.lv=reliefOf(WM)),LH=landHeight(WM),WY=waysOf(P),Rv=WM.river,TS=16;
  const ow=ti=>tiles[ti]===T_WATER&&(!(Rv[ti]&3)||WY.mouth[ti]),tAt=(tx,ty)=>Math.max(0,Math.min(MH-1,ty))*MW+Math.max(0,Math.min(MW-1,tx));
  // (a wide river's tiles (two tiles or more: its water the tiles', its banks smooth, as terrainChunk's), kept with the ways)
  if(!WY.WR){const A=WY.WR=new Uint8Array(MW*MH),B=WY.WRN=new Uint8Array(MW*MH);for(let i=0;i<MW*MH;i++)A[i]=tiles[i]===T_WATER&&riverWide(i)&&!WY.mouth[i]?1:0;
    for(let i=0;i<MW*MH;i++){if(!A[i])continue;const x=i%MW,y=(i-x)/MW;for(let b=-3;b<=3;b++)for(let a=-3;a<=3;a++){const u=x+a,v=y+b;if(u>=0&&v>=0&&u<MW&&v<MH)B[v*MW+u]=1}}}
  // (a moat's water too (world/townwalls.js TownWall.moats, MA 1), no beach its own: its banks earthen as a wide river's; at a corner
  //  with its water and none within its walls, its line's tiles (MA 2) water too, so it comes to its wall's foot (atlasChunk: lip);
  //  by a road on its band (MA 4) its shore by its tiles, so the road keeps dry)
  const MA=P.mo?P.mo.at:null,WR=WY.WR,wat=MA?ti=>ow(ti)||WR[ti]===1||MA[ti]===1:ti=>ow(ti)||WR[ti]===1;
  // (the corners: their tiles from two west and north of the chunk to three past it, as far south as its lift reaches)
  const A0=Math.floor(X/TS)-2,B0=Math.floor(Y/TS)-2,CA=Math.ceil(w/TS)+6,CB=Math.ceil(HE/TS)+6,NC=CA*CB;
  // (each tile's distance to open water (the beach's: a river's banks are its own) and any water's to the land, tiles (chamfers over a
  //  margin as far as the dunes reach))
  const M=Math.ceil(T.dune/2/TS)+2,DA=CA+2*M,DB=CB+2*M,TD=new Float32Array(DA*DB),TL=new Float32Array(DA*DB);
  const cham=D=>{for(let b=0;b<DB;b++)for(let a=0;a<DA;a++){const q=b*DA+a;let d=D[q];if(!d)continue;if(a)d=Math.min(d,D[q-1]+1);if(b){d=Math.min(d,D[q-DA]+1);if(a)d=Math.min(d,D[q-DA-1]+1.414);if(a<DA-1)d=Math.min(d,D[q-DA+1]+1.414)}D[q]=d}
    for(let b=DB-1;b>=0;b--)for(let a=DA-1;a>=0;a--){const q=b*DA+a;let d=D[q];if(!d)continue;if(a<DA-1)d=Math.min(d,D[q+1]+1);if(b<DB-1){d=Math.min(d,D[q+DA]+1);if(a<DA-1)d=Math.min(d,D[q+DA+1]+1.414);if(a)d=Math.min(d,D[q+DA-1]+1.414)}D[q]=d}};
  for(let b=0;b<DB;b++)for(let a=0;a<DA;a++){const tx=A0-M+a,ty=B0-M+b,inM=tx>=0&&ty>=0&&tx<MW&&ty<MH,i=ty*MW+tx;TD[b*DA+a]=inM&&ow(i)?0:1e6;TL[b*DA+a]=inM&&wat(i)?1e6:0}
  cham(TD);cham(TL);
  const tdm=(D,tx,ty)=>{const q=(ty-B0+M)*DA+tx-A0+M;return Math.min(D[q-DA-1],D[q-DA],D[q-1],D[q])};
  /* (each corner: its height (levels), its water's level (-1 land), its ground's key (climate x 32 + ground) and rank, its water's depth
     and the land's distance to the water (game px); CM, CH: the share of its four tiles the massif's and the highland's) */
  const CE=new Float32Array(NC),CW=new Float32Array(NC),CK=new Uint8Array(NC),CR=new Uint8Array(NC),CD=new Float32Array(NC),CP=new Float32Array(NC),CM=new Float32Array(NC),CH=new Float32Array(NC);
  for(let b=0;b<CB;b++){for(let a=0;a<CA;a++){const tx=A0+a,ty=B0+b,gx=tx*TS,gy=ty*TS,c=b*CA+a;let n=0,nr=0,wl=1e9;
      let mo=0,li=0,inn=0,rd=0;for(let q=-1;q<=0;q++)for(let p=-1;p<=0;p++){const i=tAt(tx+p,ty+q);if(WR[i])nr++;if(wat(i)){n++;wl=Math.min(wl,MA&&MA[i]===1?P.mo.lv.get(i):LV[i])}if(massifAt(i))CM[c]+=.25;else if(highlandAt(i))CH[c]+=.25;if(MA){const m=MA[i];if(m===1)mo++;else if(m===2)li++;else if(m===3)inn++;else if(m===4)rd++}}
      if(mo&&!inn)n+=li;const wet=n>2||n===2&&!rd&&hs(tx,ty,611)<.5,ci=terClimate(gx,gy);CE[c]=Math.max(0,LH(gx*2,gy*2));CW[c]=wet?wl:-1;
      CD[c]=wet?0:Math.max(0,tdm(TD,tx,ty)-.5)*TS;
      let k;if(wet){const dl=Math.max(0,tdm(TL,tx,ty)-.5)*TS;k=nr*2>=n?TG_RIVER:TG_WATER;CP[c]=k===TG_RIVER?Math.min(1.4,dl*.14):Math.min(terDepth(P,gx,gy)*T.depth*2,dl*.09)}
      else k=nr||mo?-2:-1;CK[c]=ci*32+(k<0?0:k);CR[c]=k===-2?255:k<0?0:TG_RANK[k]*4}
    yield}
  /* (the land's heights on a grid finer than the tiles (TG.hs game px), so its relief keeps its small rises; each node's step share by
     its slope, as terrainChunk's) */
  const HS=TG.hs,HX0=X-2*HS,HY0=Y-2*HS,HA=Math.ceil(w/HS)+5,HB=Math.ceil(HE/HS)+5,HE_=new Float32Array(HA*HB),HSW=new Float32Array(HA*HB);
  for(let j=0;j<HB;j++){for(let i=0;i<HA;i++)HE_[j*HA+i]=Math.max(0,LH((HX0+i*HS)*2,(HY0+j*HS)*2));if(!(j&15))yield}
  for(let j=0;j<HB;j++)for(let i=0;i<HA;i++){const q=j*HA+i,ex=(HE_[j*HA+Math.min(HA-1,i+1)]-HE_[j*HA+Math.max(0,i-1)])/(2*HS),ey=(HE_[Math.min(HB-1,j+1)*HA+i]-HE_[Math.max(0,j-1)*HA+i])/(2*HS),g=Math.hypot(ex,ey),s=Math.max(0,Math.min(1,(g-T.steps.from)/(T.steps.to-T.steps.from)));HSW[q]=s*s*(3-2*s)}
  // (each land corner's ground, by its slope on that grid; the highland's and the massif's foot's scree and rock in patches (snow in
  //  the frost), more of them up to the line: TILE_ATLAS.highland)
  const HL=TILE_ATLAS.highland,ML=tgLine(),HB_=GEN_MOUNT.band;
  for(let b=0;b<CB;b++)for(let a=0;a<CA;a++){const c=b*CA+a;if(CW[c]>=0)continue;const bank=CR[c]===255,gx=(A0+a)*TS,gy=(B0+b)*TS,ci=CK[c]>>5,i=Math.max(1,Math.min(HA-2,Math.round((gx-HX0)/HS))),j=Math.max(1,Math.min(HB-2,Math.round((gy-HY0)/HS)));
    const g=Math.hypot((HE_[j*HA+i+1]-HE_[j*HA+i-1])/(2*HS),(HE_[(j+1)*HA+i]-HE_[(j-1)*HA+i])/(2*HS)),k0=tgKind(ci,CE[c],g,CD[c],terWood(WY.land,gx,gy),gx*r,gy*r);let k=bank&&k0!==TERK.rock&&k0!==TERK.snow&&k0!==TERK.scree?TERK.bank:k0;
    if(CM[c]+CH[c]>0&&(k===TERK.grass||k===TERK.meadow||k===TERK.scree)){const u=Math.max(0,Math.min(1,(CE[c]-ML+HB_)/HB_)),p=(HL.scree[0]+(HL.scree[1]-HL.scree[0])*u)*Math.min(1,CM[c]+CH[c]),nz=wnoise2(gx/HL.sc,gy/HL.sc,626)*.75+hs(A0+a,B0+b,627)*.25;
      if(ci===CLIM.frost&&nz>1-p*HL.snow)k=TERK.snow;else if(nz<p*HL.rock)k=TERK.rock;else if(nz<p)k=TERK.scree}
    CK[c]=ci*32+k;CR[c]=TG_RANK[k]*4+ci}
  yield;
  return{ow,WR,wat,A0,B0,CA,CB,NC,CE,CW,CK,CR,CD,CP,CM,HS,HX0,HY0,HA,HB,HE_,HSW}}
// (a chunk's records from its fine px (WK: water, 1 still, 2 a river's; LFF: lift; DEPF, TOP: each screen px's ground row and whether a
//  top) and its corners (C: tgCorners'), as terrainChunk's: each game px wet or not, its distance to the drawn land, its lift, its ground
//  row; then what stands on it (terrainProps), given its game px levels, sea and water's distance from the corners (tileChunk, atlasChunk))
function* tgRecords(rec,P,F,G,KP,X,Y,w,h,HE,x0,y0,ww,r,C,WK,LFF,DEPF,TOP,RF,DF,bankF){
  const {ow,A0,B0,CA,CE,CD}=C,TS=16,lh=WORLD_TERRAIN.lh,W2=w*r,H2=h*r,HE2=HE*r;
  {const WE=rec.wet=new Uint8Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++)WE[y*w+x]=WK[(y*r+(r>>1))*W2+x*r+(r>>1)];
    const SD=rec.shd=new Uint8Array(w*h),D=PaintScratch.take(rec,Uint16Array,w*h);for(let k=0;k<w*h;k++)D[k]=WE[k]?765:0;
    yield;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const k=y*w+x;if(!D[k])continue;let v=D[k];if(x>0)v=Math.min(v,D[k-1]+3);if(y>0){v=Math.min(v,D[k-w]+3);if(x>0)v=Math.min(v,D[k-w-1]+4);if(x<w-1)v=Math.min(v,D[k-w+1]+4)}D[k]=v}
    for(let y=h-1;y>=0;y--)for(let x=w-1;x>=0;x--){const k=y*w+x;if(!D[k])continue;let v=D[k];if(x<w-1)v=Math.min(v,D[k+1]+3);if(y<h-1){v=Math.min(v,D[k+w]+3);if(x<w-1)v=Math.min(v,D[k+w+1]+4);if(x>0)v=Math.min(v,D[k+w-1]+4)}D[k]=v}
    for(let k=0;k<w*h;k++)SD[k]=Math.min(255,Math.round(D[k]/3))}
  yield;
  {const LI=rec.lift=new Int16Array(w*h),DE=rec.dep=new Int16Array(w*h).fill(-1);for(let y=0;y<h;y++)for(let x=0;x<w;x++){LI[y*w+x]=LFF[(y*r+(r>>1))*W2+x*r+(r>>1)];const d=DEPF[(y*r)*W2+x*r];DE[y*w+x]=d<0?-1:Y+((d/r)|0)}}
  yield;
  const gx0=X-2,gy0=Y-2,GW=w+4,GH=HE+4,own=(T,n)=>PaintScratch.take(rec,T,n),Lv=own(Float32Array,GW*GH),St=own(Float32Array,GW*GH),LF=own(Int16Array,GW*GH),WET=own(Uint8Array,GW*GH),DW=own(Float32Array,GW*GH);
  // (WET: a game px drawn as water, still or a river's (a tree, bush, stone or tuft never put on it: a stream's tile beside a wide
  //  river's drawn as its water (riverWide) left trees standing out in it, the owner, 2026-12-11: "Trees should not float above
  //  water"; was the still water's alone, a river's kept off by its band only))
  for(let j=0;j<GH;j++){for(let i=0;i<GW;i++){const gx=gx0+i,gy=gy0+j,tx=Math.floor(gx/TS),ty=Math.floor(gy/TS),c=(ty-B0)*CA+tx-A0,fu=(gx-tx*TS+.5)/TS,fv=(gy-ty*TS+.5)/TS,k=j*GW+i;
    const e=(CE[c]*(1-fu)+CE[c+1]*fu)*(1-fv)+(CE[c+CA]*(1-fu)+CE[c+CA+1]*fu)*fv;Lv[k]=e;St[k]=e;DW[k]=(CD[c]*(1-fu)+CD[c+1]*fu)*(1-fv)+(CD[c+CA]*(1-fu)+CD[c+CA+1]*fu)*fv;
    const fx=(gx-X)*r+(r>>1),fy=(gy-Y)*r+(r>>1);if(fx>=0&&fy>=0&&fx<W2&&fy<HE2){const q=fy*W2+fx;WET[k]=WK[q]>0?1:0;LF[k]=LFF[q]}else LF[k]=Math.round(e*lh)}if(!(j&63))yield}
  const at=(gx,gy)=>(gy-gy0)*GW+gx-gx0,lfAt=(jx,jy)=>{const fx=jx-X*r,fy=jy-Y*r;return fx>=0&&fy>=0&&fx<W2&&fy<HE2?LFF[fy*W2+fx]:LF[at(Math.floor(jx/r),Math.floor(jy/r))]};
  const vis=(jx,jy)=>{const L=lfAt(jx,jy),sy=jy-Y*r-L,sx=jx-X*r;return sy<0?-2:sy>=H2||sx<0||sx>=W2?-3:DEPF[sy*W2+sx]===jy-Y*r&&TOP[sy*W2+sx]?sy:-1};
  const inW=(gx,gy)=>gx>=gx0&&gy>=gy0&&gx<gx0+GW&&gy<gy0+GH;
  // (PL: the swamp's still water where lily pads float: shore px off its edge, in patches (WORLD_FLORA's pool.water))
  const PL=own(Uint8Array,W2*HE2),PW=WORLD_FLORA.chance.swamp.pool.water;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const k=y*w+x,d=rec.shd[k];if(rec.wet[k]!==1||d<PW.shore[0]||d>PW.shore[1]||CLIMS[terClimate(X+x,Y+y)]!=='swamp'||wnoise2((X+x)/PW.patch,(Y+y)/PW.patch,420)<PW.from)continue;
    for(let b=0;b<r;b++)PL.fill(1,(y*r+b)*W2+x*r,(y*r+b)*W2+x*r+r)}
  yield;
  yield* terrainProps(rec,P,F,G,KP,X,Y,w,h,x0,y0,ww,r,vis,Lv,St,at,{RF,DF,seaT:ow,wetAt:(gx,gy)=>inW(gx,gy)&&WET[at(gx,gy)]===1,dw:(gx,gy)=>inW(gx,gy)?DW[at(gx,gy)]:99,bankF,LF,lfAt,DEPF,W2,H2,PL});}
// (the stored strips: a face's look by its kind (0 earth, 1 rock, 2 sand, 3 a fall's white water, 4 a revetment's dressed stone:
//  WORLD_TERRAIN.face.revet) in a climate, P wide (along the face, seamless), 64 rows (its depth under the lip's level, by the level
//  it stands at: strata and courses run level))
TileSet.prototype.faceOf=function(ci,kind){const key=ci*8+kind;let t=this.face.get(key);if(t)return t;const P=this.P,Q=terrainPal()[ci],FC=WORLD_TERRAIN.face,O=new Uint8ClampedArray(64*P*3);
  for(let z=0;z<64;z++)for(let x=0;x<P;x++){let c;const n1=this.noise()[(z*3&(this.N-1))*this.N+(x&(this.N-1))];
    if(kind===3){const q=hs(x,0,332);c=Q.fall[q<.35?0:q<.75?1:2];if(hs(x,z,331)<.05)c=Q.foam}
    else if(kind===1){const band=Math.floor(z/FC.band),inb=z-band*FC.band,bw=FC.block[0]+Math.floor(hs(band,7,342)*(FC.block[1]-FC.block[0]+1)),bo=Math.floor(hs(band,9,343)*bw),blk=Math.floor((x+bo)/bw);
      c=tmix(tmix(Q.rock[2],Q.rock[3],hs(band,blk,344)*.8),Q.face[2],.2);if(inb<1&&hs(x>>1,band,345)>FC.crackGap)c=tmul(c,.64);else if(inb<2)c=tmix(c,Q.rock[1],.45);if((x+bo)%bw===0&&hs(blk,band,346)<FC.joint)c=tmul(c,.74)}
    else if(kind===2)c=tmul(tmix(Q.sand[0],Q.wet[1],.3),.95+.1*n1);
    else if(kind===4){const V=FC.revet,row=Math.floor(z/V.course),inr=z-row*V.course,o=row&1?V.block>>1:0,blk=Math.floor((x+o)/V.block);
      c=tmix(tmix(Q.rock[2],Q.rock[3],hs(row,blk,347)*.6),V.stone,V.mix);if(inr===V.course-1||(x+o)%V.block===0)c=tmul(c,V.joint);else if(inr===0)c=tmul(c,V.lit)}
    else{c=tmix(Q.bank[0],Q.bank[2],Math.min(1,(z%12)/12*.8+.2));if(n1>.74)c=tmul(c,.86);else if(n1<.2)c=tmix(c,Q.bank[0],.4);if(hs(x,z,350)<FC.pebble)c=tmix(c,Q.scree[0],.6)}
    c=tmul(c,1-FC.shade+FC.shade*2*(n1*.8+hs(x,z,355)*.2));const o=(z*P+x)*3;O[o]=c[0];O[o+1]=c[1];O[o+2]=c[2]}
  this.face.set(key,O);return O};
/* the painter's working layers (a chunk's masks and distances: some 90 MB of them, needed by nothing once it is painted), taken
   from those the chunks before it are done with (the owner, 2027-01-02: "Why would force this, because after this i can play": a
   first start paints a dozen chunks one after another, each with layers of its own, and a phone closed the page for what had not been
   swept up yet). take: one of n, all v, for the chunk's record rec, its own until it is painted or its job let go; never for what
   the record keeps. letgo: with nothing being painted for LETGO.scratch ms, all of them given up (core/letgo.js) */
const PaintScratch={
  list:[],at:0,
  busy(rec){const A=typeof WorldArt!=='undefined'&&WorldArt;if(A)for(const J of [A.jobs,A.quick])for(const j of J.values())if(j.rec===rec)return true;return false},
  take(rec,Type,n,v=0){this.at=performance.now();let b=this.list.find(b=>b.a.length===n&&b.a.constructor===Type&&b.rec!==rec&&!this.busy(b.rec));
    if(!b)this.list.push(b={a:new Type(n)});b.rec=rec;return b.a.fill(v)},
  get bytes(){return this.list.reduce((s,b)=>s+b.a.byteLength,0)},
  letgo(now){if(!this.list.length||now-this.at<LETGO.scratch||WorldArt.jobs.size||WorldArt.quick.size)return;this.list=[];if(typeof TILES!=='undefined'&&TILES)TILES.pool=[]}
};
// (the painter's big buffers, kept between chunks of the same size: each held by the chunk's record being painted, free again once
//  it is done or its job let go (worldart.js jobs), so two chunks painted by turns never share one)
TileSet.prototype.bufs=function(n,m,rec){const P=this.pool||(this.pool=[]);
  let B=P.find(B=>B.n===n&&B.m===m&&(!B.rec||!PaintScratch.busy(B.rec)));
  if(!B){B={n,m,CO:new Uint8ClampedArray(n*3),WK:new Uint8Array(n),LFF:new Int16Array(n),SF:new Float32Array(n),DEPF:new Int32Array(m),TOP:new Uint8Array(m),ICE:new Uint8Array(n)};if(P.length<TILE_GROUND.bufs)P.push(B)}
  B.rec=rec;return B};
// (the road's stored colours: 0 its packed crown, 1 its loose sides and gravel)
TileSet.prototype.road=function(kind){const key=900+kind;let t=this.tex.get(key);if(t)return t;const C=WAY_COL,RR=WORLD_WAYS.road;
  t=this.seam((x,y)=>{if(kind===0){let c=C.crown[wnoise2(x/5,y/5,523)>.5?0:1];const p=wnoise2(x/6,y/6,522);if(p>.6)c=C.pack[p>.72?0:1];return c}
    let c=C.loose[Math.floor(wnoise2(x/3,y/3,525)*2.99)];if(hs(x,y,526)<RR.earth.stone[1][0])c=C.gravel[Math.floor(hs(x,y,527)*3)];return c},1700+kind);this.tex.set(key,t);return t};
