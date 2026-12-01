'use strict';
/* ---------- the map's ground from a tile atlas (the owner, 2026-12-01: "I wonder if we can convert current tiles into tileset and cover
   8 directional tiles, angle tile, blend tiles, hill, edge and etc. the tileset is 32x32 per tile. Each tile should also check for its
   neighbors etc."; "Using current generation engine but just fix to certain tile"; data/world.js TILE_ATLAS): a prototype painter for
   a chunk (worldart.js paintSteps), off unless asked, the same inputs and records as tileChunk's (tileground.js):
   - the pieces, baked once from the engine's own look (TileSet's colours, TILES.col; its face strips, faceOf), a climate's ground when
     first wanted: a dual grid, each drawn tile between four map corners, its piece by which of them are this ground or one laid over
     it (16 masks: the full tile, four edges, four outer and four inner corners, the two diagonals), 32 x 32 px, its edge ragged by a
     stored seamless noise, in TILE_ATLAS.variants variants picked by the tile's hash;
   - the terraces: each corner's step by its height (TILE_ATLAS.terrace), the steps' shapes the same 16 masks, each step's south face
     (its ends and corners by the shape) a piece of its own from the face strips, its lip lit;
   - a chunk composed by copying pieces (drawImage): the grounds lowest first, the rivers' and roads' bands and the yards laid over
     (worldways.js waysBand, as tileChunk's), then each step up its lift: its faces, its tops cut from the ground by its shapes, its
     lips. Its records (lift, ground row, wet, shallows, props) from the same shapes (tgRecords). Not drawn: the slope's shade, the high
     ground's cast shade, the shore's foam and a river's moving current (rec.shore, rec.flow: none) ---------- */
// (whether the atlas paints the map: TILE_ATLAS.on, or the page's ?atlas (?atlas=0 off); a painter worker is told the page's
//  (worldart.js ArtWorkers.post))
function atlasOn(){const q=typeof location!=='undefined'&&/[?&]atlas(?:=([01]))?(?=&|$)/.exec(location.search||'');if(q)return q[1]!=='0';return !!TILE_ATLAS.on}
// (a ground's key by its name in TILE_ATLAS.grounds: TERK's, or TG_WATER + a still water's depth band (a wide river's: TG_RIVER + it))
const taKey=n=>n==='deep'?TG_WATER+2:n==='mid'?TG_WATER+1:n==='shallow'?TG_WATER:TERK[n];
// (a ground's rank by its key: TILE_ATLAS.grounds' order, a river's water over the still water of its band)
const TA_RANK=(()=>{const R=new Uint8Array(32);TILE_ATLAS.grounds.forEach((n,i)=>{const k=taKey(n);R[k]=i*2;if(k>=TG_WATER)R[k+8]=i*2+1});return R})();
// (the step a height (levels) stands on: none below terrace.from, then one each terrace.step levels, as many as the lift's room holds)
const taStep=e=>{const TT=TILE_ATLAS.terrace;return e<TT.from?0:Math.min(Math.floor(WORLD_TERRAIN.liftMax*WORLD_TERRAIN.lh/TT.face),1+Math.floor((e-TT.from)/TT.step))};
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
    if(!v)t=paint(0);else{const B=this.texOf(ci,k,0),N=paint(v);t=new Uint8ClampedArray(S*S*3);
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
  //  (strata by depth), darker to its foot, and its shade on the ground below (terrace.shadow, two px)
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

// the chunk X, Y, w x h (game px) painted r times finer into rec.fcv, from the atlas: tileChunk's inputs and records
function* atlasChunk(rec,P,F,G,KP,X,Y,w,h,HE,x0,y0,ww,r){
  const t0=performance.now(),TA=TILE_ATLAS,TT=TA.terrace,A=ATLAS,S=A.S,V=A.V,FH=A.FH,T=WORLD_TERRAIN,WY=waysOf(P),WV=WORLD_WAYS,PAL=terrainPal(),k2=r/2,TS=16,R2=TS*r,W2=w*r,H2=h*r,HE2=HE*r,
    Fr=Math.round(TT.face*r/2),sc=R2/S,PS=TILES.P,PM=PS-1,NT=TILES.noise(),NN=TILES.N,NM=NN-1;
  const CS=yield* tgCorners(P,X,Y,w,HE,r),{A0,B0,CA,NC,CE,CW,CK,CP}=CS;
  // (each corner's ground (its key: climate x 32 + ground; the water's by its depth's band; the tundra's drifts as snow, TILE_ATLAS.drift
  //  times the lab's size), rank and step)
  const AK=new Uint8Array(NC),AR=new Uint8Array(NC),AL=new Uint8Array(NC),WB=TA.water;
  for(let c=0;c<NC;c++){const ci=CK[c]>>5,wet=CW[c]>=0;let k=CK[c]&31;if(wet)k=(k===TG_RIVER?TG_RIVER:TG_WATER)+(CP[c]<WB[0]?0:CP[c]<WB[1]?1:2);
    else if(ci===CLIM.frost&&k===TERK.grass){const gx=(A0+c%CA)*TS,gy=(B0+Math.floor(c/CA))*TS;if(snowDrift(gx*2/TA.drift,gy*2/TA.drift)>=.5)k=TERK.snow}
    AK[c]=ci*32+k;AR[c]=TA_RANK[k]*4+ci;AL[c]=taStep(wet?CW[c]:CE[c])}
  // (the drawn tiles: the chunk's, as far south as its lift reaches; each its four corners' index (NW), its variant, its place)
  const ta0=Math.floor(X/TS),tb0=Math.floor(Y/TS),NA=Math.ceil(w/TS),NB=Math.ceil(HE/TS),c0=(tb0-B0)*CA+ta0-A0,ox=(ta0*TS-X)*r,oy=(tb0*TS-Y)*r;
  const cOf=(i,j)=>c0+j*CA+i,vOf=(i,j)=>Math.floor(hs(ta0+i,tb0+j,977)*V),PI=new Uint8Array(R2);for(let u=0;u<R2;u++)PI[u]=Math.min(S-1,Math.floor((u+.5)*S/R2));
  // the grounds: each tile's lowest ground whole, those over it by their masks, the higher over the lower; each fine px's water
  // (WK: 1 still, 2 a river's) and lift (LFF: its step's) by the same shapes
  const FL=mkcv(W2,HE2),fg=FL.getContext('2d');fg.imageSmoothingEnabled=false;const BF=TILES.bufs(W2*HE2,W2*H2,rec),WK=BF.WK,LFF=BF.LFF;
  const rk=[0,0,0,0],ks=[0,0,0,0],cs=[0,0,0,0];let lo=99,hi=0;
  for(let j=0;j<NB;j++){for(let i=0;i<NA;i++){const c=cOf(i,j),v=vOf(i,j),dx=ox+i*R2,dy=oy+j*R2;cs[0]=c;cs[1]=c+1;cs[2]=c+CA;cs[3]=c+CA+1;
      let n=0;for(let q=0;q<4;q++){const R=AR[cs[q]];let s=0;for(;s<n;s++)if(rk[s]===R)break;if(s===n){rk[n]=R;ks[n]=AK[cs[q]];n++}}
      for(let s=1;s<n;s++)for(let t=s;t>0&&rk[t]<rk[t-1];t--){let x=rk[t];rk[t]=rk[t-1];rk[t-1]=x;x=ks[t];ks[t]=ks[t-1];ks[t-1]=x}
      const ms=[15,0,0,0];for(let s=1;s<n;s++){let m=0;for(let q=0;q<4;q++)if(AR[cs[q]]>=rk[s])m|=1<<q;ms[s]=m}
      for(let s=0;s<n;s++)fg.drawImage(A.ground(ks[s]>>5,ks[s]&31),ms[s]*S,v*S,S,S,dx,dy,R2,R2);
      const wk=k=>(k&31)>=TG_RIVER?2:(k&31)>=TG_WATER?1:0,ys=Math.max(0,dy),ye=Math.min(HE2,dy+R2),xs=Math.max(0,dx),xe=Math.min(W2,dx+R2);
      if(n===1){const q=wk(ks[0]);for(let y=ys;y<ye;y++)WK.fill(q,y*W2+xs,y*W2+xe)}
      else{const sh=ms.map(m=>A.shape(m,v,false));for(let y=ys;y<ye;y++)for(let x=xs;x<xe;x++){const p=PI[y-dy]*S+PI[x-dx];let t=0;for(let s=n-1;s>0;s--)if(sh[s][p]){t=s;break}WK[y*W2+x]=wk(ks[t])}}
      const L=[AL[cs[0]],AL[cs[1]],AL[cs[2]],AL[cs[3]]],l0=Math.min(...L),l1=Math.max(...L);if(l0<lo)lo=l0;if(l1>hi)hi=l1;
      if(l0===l1){for(let y=ys;y<ye;y++)LFF.fill(l0*Fr,y*W2+xs,y*W2+xe)}
      else{const sh=[];for(let s=l0+1;s<=l1;s++){let m=0;for(let q=0;q<4;q++)if(L[q]>=s)m|=1<<q;sh.push(A.shape(m,v,true))}
        for(let y=ys;y<ye;y++)for(let x=xs;x<xe;x++){const p=PI[y-dy]*S+PI[x-dx];let l=l0;for(const q of sh){if(!q[p])break;l++}LFF[y*W2+x]=l*Fr}}}
    if(!(j&7))yield}
  // (the rivers' and the roads' bands at fine px, and the yards, as tileChunk's: laid over the grounds from one picture of their own)
  const bankF=WV.river.bank*k2,edgeF=WV.road.edge*k2,varyF=WV.road.hw[1]*WV.road.vary*k2,RDR=edgeF+varyF,RIM=T.water.rim,BM=WV.road.biome;
  const RF=yield* waysBand(WY.SA,X*r,Y*r,W2,HE2,r,bankF+2),DF=yield* waysBand(WY.RA,X*r,Y*r,W2,HE2,r,RDR+2);
  bridgeOpen(WY.bridges,DF,X*r,Y*r,W2,HE2,r,(edgeF+varyF)/r);
  const OV=new Uint8Array(w*HE);for(let y=0;y<HE;y++)for(let x=0;x<w;x++){const fo=(y*w+x)*4,go=((Y+y-y0)*ww+X+x-x0)*4;OV[y*w+x]=F[fo]!==G[go]||F[fo+1]!==G[go+1]||F[fo+2]!==G[go+2]?1:0}
  const WTX=[],WBD=TILE_GROUND.water.band;for(let ci=0;ci<4;ci++)for(let b=0;b<3;b++)WTX[ci*3+b]=TILES.get(ci,TG_RIVER+b);
  const rd0=TILES.road(0),rd1=TILES.road(1),mud=[0,1,2,3].map(ci=>TILES.get(ci,TERK.bank)),cl=[0,0,0];
  const rcol=(ci,d,to)=>{let b=0,t=0;if(d<=WBD[0]);else if(d<WBD[1])t=(d-WBD[0])/(WBD[1]-WBD[0]);else if(d<WBD[2]){b=1;t=(d-WBD[1])/(WBD[2]-WBD[1])}else b=2;
    const A0_=WTX[ci*3+b],B_=t>0?WTX[ci*3+b+1]:A0_;cl[0]=A0_[to]+(B_[to]-A0_[to])*t;cl[1]=A0_[to+1]+(B_[to+1]-A0_[to+1])*t;cl[2]=A0_[to+2]+(B_[to+2]-A0_[to+2])*t};
  const OI=new ImageData(W2,HE2),O=OI.data;let lays=0;
  for(let fy=0;fy<HE2;fy++){const ay=Y*r+fy,gy=Y+((fy/r)|0),row=(ay&PM)*PS*3,nrow=(ay&NM)*NN,j=Math.max(0,Math.min(NB-1,Math.floor((fy-oy)/R2)));
    for(let fx=0;fx<W2;fx++){const fi=fy*W2+fx,rs=RF.S[fi],ds=DF.S[fi],gx=(fx/r)|0,ov=OV[(gy-Y)*w+gx];if(rs>=bankF&&ds>=RDR&&!ov)continue;
      const ax=X*r+fx,to=row+(ax&PM)*3,o=fi*4,ci=AK[cOf(Math.max(0,Math.min(NA-1,Math.floor((fx-ox)/R2))),j)]>>5,wet=WK[fi];lays++;
      // (a river's curve: its water by its depth down the middle, its foam at the banks; its muddy bank darkened toward the mud)
      if(rs<0&&wet!==1){const sg=RF.Q[fi],aa=WY.SP[sg],tt=RF.T[fi],hw=(WY.HW[aa]+(WY.HW[aa+1]-WY.HW[aa])*tt)*r,qq=Math.min(1,(rs+hw)/hw),dp=WY.DP[aa]+(WY.DP[aa+1]-WY.DP[aa])*tt;
        if(wet!==2){rcol(ci,dp*(1-qq*qq)+.04,to);if(-rs<RIM*r*.6&&NT[nrow+((ax*3)&NM)]>.55){const fm=PAL[ci].foam;cl[0]+=(fm[0]-cl[0])*.5;cl[1]+=(fm[1]-cl[1])*.5;cl[2]+=(fm[2]-cl[2])*.5}
          O[o]=cl[0];O[o+1]=cl[1];O[o+2]=cl[2];O[o+3]=255}WK[fi]=2;continue}
      if(wet)continue;
      if(rs<bankF){const tb=rs/bankF,mt=mud[ci];O[o]=mt[to];O[o+1]=mt[to+1];O[o+2]=mt[to+2];O[o+3]=255*(.14+.86*(tb<.45?1-tb/.45:0))}
      // (what the game painted over it (yards, trampled patches): its colour, a grain kept, its edge ragged)
      if(ov&&NT[((ay+37)&NM)*NN+((ax+91)&NM)]<.86){const fo=((gy-Y)*w+gx)*4,gr=1+(hs(ax,ay,588)-.5)*T.over.grain;O[o]=F[fo]*gr;O[o+1]=F[fo+1]*gr;O[o+2]=F[fo+2]*gr;O[o+3]=255}
      // (a road: its crown and loose sides stored, the land through it by its climate, its edge ragged)
      if(ds<RDR&&ds+(NT[((ay+13)&NM)*NN+((ax+57)&NM)]-.5)*2*edgeF<0){const hwR=WY.RA[DF.Q[fi]*6+4]*r,rt=ds+hwR<hwR*.72?rd0:rd1,a=1-BM.mix[ci],b=O[o+3]/255,oa=a+(1-a)*b;
        O[o]=(rt[to]*a+O[o]*(1-a)*b)/oa;O[o+1]=(rt[to+1]*a+O[o+1]*(1-a)*b)/oa;O[o+2]=(rt[to+2]*a+O[o+2]*(1-a)*b)/oa;O[o+3]=255*oa}}
    if(!(fy&63))yield}
  if(lays){const c=mkcv(W2,HE2);c.getContext('2d').putImageData(OI,0,0);fg.drawImage(c,0,0)}
  yield;
  /* the land drawn lifted, a step at a time, the lowest first: each step's faces (under its lips, the higher's over the lower's), then
     its tops (the ground where it stands that step or higher: the steps' shapes, the ground drawn into them), then its lips lit */
  const out=mkcv(W2,H2),og=out.getContext('2d');og.imageSmoothingEnabled=false;og.drawImage(FL,0,-lo*Fr);
  const MK=A.scratch(W2,HE2),mg=MK.getContext('2d');mg.imageSmoothingEnabled=false;
  for(let l=lo+1;l<=hi;l++){let bx0=W2,by0=HE2,bx1=0,by1=0;const part=[];mg.fillStyle='#fff';
    for(let j=0;j<NB;j++)for(let i=0;i<NA;i++){const c=cOf(i,j),cs4=[c,c+1,c+CA,c+CA+1];let m=0;for(let q=0;q<4;q++)if(AL[cs4[q]]>=l)m|=1<<q;if(!m)continue;
      const dx=ox+i*R2,dy=oy+j*R2,v=vOf(i,j);bx0=Math.min(bx0,dx);by0=Math.min(by0,dy);bx1=Math.max(bx1,dx+R2);by1=Math.max(by1,dy+R2);
      if(m===15){mg.fillRect(dx,dy,R2,R2);continue}mg.drawImage(A.steps(),m*S,v*S,S,S,dx,dy,R2,R2);
      let top=-1,e=0;for(let q=0;q<4;q++)if(m>>q&1){e=Math.max(e,CE[cs4[q]]);if(top<0||AR[cs4[q]]>AR[top])top=cs4[q]}part.push(dx,dy,v,m,AK[top]>>5,taFace(AK[top]&31,e))}
    if(bx1<=bx0)continue;const bw=bx1-bx0,bh=Math.min(HE2,by1)-Math.max(0,by0),yy=Math.max(0,by0),L=l*Fr;
    for(let p=0;p<part.length;p+=6)og.drawImage(A.face(part[p+4],part[p+5]),part[p+3]*S,part[p+2]*FH,S,FH,part[p],part[p+1]-L,R2,FH*sc);
    mg.globalCompositeOperation='source-in';mg.drawImage(FL,bx0,yy,bw,bh,bx0,yy,bw,bh);mg.globalCompositeOperation='source-over';
    og.drawImage(MK,bx0,yy,bw,bh,bx0,yy-L,bw,bh);mg.clearRect(bx0,yy,bw,bh);
    for(let p=0;p<part.length;p+=6)og.drawImage(A.lips(),part[p+3]*S,part[p+2]*S,S,S,part[p],part[p+1]-L,R2,R2)}
  /* (each screen px's ground row (DEPF) and whether a top (TOP), column by column north to south as tileChunk's, its faces the px's
     above; where a river runs off a step, its face white water) */
  const DEPF=BF.DEPF.fill(-1),TOP=BF.TOP.fill(0);
  for(let fx=0;fx<W2;fx++){for(let fy=0;fy<HE2;fy++){const fi=fy*W2+fx,sy=fy-LFF[fi];if(sy>=0&&sy<H2){DEPF[sy*W2+fx]=fy;TOP[sy*W2+fx]=1}if(fy+1>=HE2)continue;
      const syN=fy+1-LFF[fi+W2];if(syN<=sy+1)continue;for(let y=Math.max(0,sy+1);y<Math.min(H2,syN);y++){DEPF[y*W2+fx]=fy;TOP[y*W2+fx]=0}
      if(WK[fi]===2&&WK[fi+W2]===2){const Q=PAL[AK[cOf(Math.max(0,Math.min(NA-1,Math.floor((fx-ox)/R2))),Math.max(0,Math.min(NB-1,Math.floor((fy-oy)/R2))))]>>5],q=hs(X*r+fx,0,332);
        og.fillStyle=`rgb(${Q.fall[q<.35?0:q<.75?1:2].join(',')})`;og.fillRect(fx,sy+1,1,syN-sy-1)}}
    if(!(fx&127))yield}
  rec.fcv=out;rec.fr=r;rec.shore=new Int16Array(0);rec.flow=new Int16Array(0);rec.shoreCut=0;rec.flowCut=0;rec.gms=performance.now()-t0;
  yield* tgRecords(rec,P,F,G,KP,X,Y,w,h,HE,x0,y0,ww,r,CS,WK,LFF,DEPF,TOP,RF,DF,bankF);BF.rec=null}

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
