'use strict';
/* ---------- ARCHIVED, not loaded (the owner, 2026-12-03: "Can we archive the standard and tiles in different folder? Use only atlas
   and no more option"). The map's Standard painter, as it stood in gfx/worldterrain.js at its last use: terrainChunk (the chunk
   painted px by px from the lab's palettes, its land lifted, its faces' look faceCol and faceTexel, its fords fordTile, its wide
   rivers wideRiverTiles). The game paints the map with the atlas only (gfx/tileatlas.js atlasChunk); what this read and the atlas
   shares stays in worldterrain.js (terLand, terWater, terDepth, terrainProps, the lift, the grass). To bring it back: load this
   after gfx/worldterrain.js and call it where worldart.js artChunkSteps calls atlasChunk. Its tests: archive/painters/tests/. ---------- */
/* a land face's look (the owner, 2026-11-19: "please fix that straight line steep hill": a tall bank came out as even vertical bars,
   each game px column a face of its own kind, earth or sand by its level alone, flat down its height): WORLD_TERRAIN.face. Its
   kind by smooth weights (rW rock: a tall face, a steep slope, high land; sW sand: low land, both by the fine px's own lift), each
   texel picking by a blotchy noise (blot, mix), so where kinds meet they mottle, never stripe. Earth: the grass hanging over its lip
   (over), soil horizons wavering along it, a few roots and pebbles, darker down; rock: strata of uneven blocks (band, block), their
   bedding cracks broken, a lit ledge on each, joints here and there, snow on the ledges up high, scree at its foot; sand soft; all
   shaded by noise at three scales; a foot at water dark and wet, foam here and there; a low face (low fine px or less) faint */
// (a face column's own, once: its grass's overhang in fine px (a smooth wave along it, never teeth; shallow over rock), a root's length
//  (0 none), its strata's wobble)
function faceCol(ax,ay,n,rW){const FC=WORLD_TERRAIN.face;if(n<=FC.low)return{ov:0,root:0,wob:0};
  return{ov:Math.min(rW>.5?FC.overRock:9,Math.floor((wnoise2(ax/FC.overSc,ay/9,335)*.75+wnoise2(ax/(FC.overSc*.4),ay/5,336)*.25)*(FC.over+1))),root:hs(ax,ay>>3,337)<FC.root?2+Math.floor(hs(ax,ay,338)*FC.rootLen):0,wob:(wnoise2(ax/FC.wobSc,ay/23,339)-.5)*FC.wob}}
function faceTexel(Q,CW,ci,ax,ay,dz,n,zh,f,rW,sW,snowy,wetB,col){const FC=WORLD_TERRAIN.face,wy=ay+dz,top=[CW[ci],CW[ci+1],CW[ci+2]];
  if(dz<=col.ov)return tmul(top,FC.overK-.06*dz);// (the grass over its lip, ragged along it)
  const m=wnoise2(ax/FC.blot[0],wy/FC.blot[1],341),rock=rW>.5+(m-.5)*FC.mix,sand=!rock&&sW>.5+(m-.5)*FC.mix;let c;
  if(rock){const RC=Q.rock,zz=zh+col.wob,band=Math.floor(zz/FC.band),inb=zz-band*FC.band,bw=FC.block[0]+Math.floor(hs(band,7,342)*(FC.block[1]-FC.block[0]+1)),bo=Math.floor(hs(band,9,343)*bw),blk=Math.floor((ax+bo)/bw);
    c=tmix(tmix(RC[2],RC[3],hs(band,blk,344)*.8),Q.face[2],.2);
    if(inb<1&&hs(ax>>1,band,345)>FC.crackGap)c=tmul(c,.64);else if(inb<2)c=tmix(c,RC[1],.45);// (the bedding, broken; the lit ledge over it)
    if((ax+bo)%bw===0&&hs(blk,band,346)<FC.joint)c=tmul(c,.74);// (a joint between two blocks)
    if(snowy&&inb<2&&m<.72)c=Q.snow[1];
    if(dz>=n-1&&!wetB&&hs(ax,wy,352)<.35)c=Q.scree[hs(ax,wy,353)<.5?0:1]}// (scree at its foot)
  else if(sand)c=tmul(tmix(Q.sand[0],Q.wet[1],f*.75),.95+.1*wnoise2(ax/4,wy/2.5,348));
  else{c=tmix(Q.bank[0],Q.bank[2],Math.min(1,f*1.1));if(dz===col.ov+1)c=tmix(c,Q.lip,.55);
    const hz=wnoise2(ax/FC.horizon,wy/3,349);if(hz>.74)c=tmul(c,.86);else if(hz<.2)c=tmix(c,Q.bank[0],.4);// (its soil horizons, wavering)
    if(col.root&&dz<=col.ov+col.root)c=tmul(Q.bank[2],.78);else if(hs(ax,wy,350)<FC.pebble)c=tmix(c,Q.scree[0],.6)}
  c=tmul(c,(1-FC.shade+FC.shade*2*(wnoise2(ax/FC.sc[0],wy/FC.sc[0],351)*.5+wnoise2(ax/FC.sc[1],wy/FC.sc[1],354)*.3+hs(ax,wy,355)*.2))*(1-FC.foot*f));
  if(wetB&&dz>=n-1)c=dz===n&&hs(ax,ay,356)<FC.foam?Q.foam:tmul(c,.72);// (its foot in the water, wet and dark)
  if(n<=FC.low)c=tmix(c,dz===1?tmix(top,Q.lip,.5):top,FC.lowK*(1-(n-2)/(2*FC.low)));// (a low bank a soft step: its top shading down into it, its lip grassed)
  return c}
// (a ford's tile: the generator's, or a road's tile on a river with no bridge's mark, a ford a later track was laid over (one in
//  seed 1's Normal world; worldart.js artGenPlan reads it so too): painted a ford, never a bare pinch in a big river)
const fordTile=i=>tiles[i]===T_FORD||tiles[i]===T_ROAD&&(WM.river[i]&3)>0&&!(WM.feat[i]&32);
// (the wide rivers' tiles, and the tiles within 3 of one, kept with the ways: WY.WR, WY.WRN)
function wideRiverTiles(WY,Rv){if(WY.WR)return;const A=WY.WR=new Uint8Array(MW*MH),B=WY.WRN=new Uint8Array(MW*MH);for(let i=0;i<MW*MH;i++)A[i]=tiles[i]===T_WATER&&(Rv[i]&3)>=2&&!WY.mouth[i]?1:0;
  for(let i=0;i<MW*MH;i++){if(!A[i])continue;const x=i%MW,y=(i-x)/MW;for(let b=-3;b<=3;b++)for(let a=-3;a<=3;a++){const u=x+a,v=y+b;if(u>=0&&v>=0&&u<MW&&v<MH)B[v*MW+u]=1}}}
// the chunk X, Y, w x h (game px) painted r times finer into rec.fcv: F its game-px picture as painted (the yards, trampled ground,
// ferries, ore), G its ground alone (the window x0, y0, ww wide), KP the ground's water mask and distances (artGenGround's: M, DT,
// X0, Y0, RW: the sea's and the lakes'); its ways the lab's (worldways.js: the rivers and brooks as curves, their surface stepping
// down the land; the roads worn tracks; the bridges standing over the water)
function* terrainChunk(rec,P,F,G,KP,X,Y,w,h,HE,x0,y0,ww,r){
  const T=WORLD_TERRAIN,PAL=terrainPal(),LV=WM.lv||(WM.lv=reliefOf(WM)),LH=landHeight(WM),W2=w*r,H2=h*r,HE2=HE*r,out=new ImageData(W2,H2),O=out.data,CW=new Uint8ClampedArray(W2*HE2*4),WK=new Uint8Array(W2*HE2),WA=new Float32Array(W2*HE2),WL=new Int16Array(W2*HE2),WS=new Int16Array(W2*HE2),PL=new Uint8Array(W2*HE2),KD=new Uint8Array(W2*HE2),NT=new Uint8Array(W2*HE2),MWA=new Float32Array(W2*HE2).fill(-1),TS=16,WY=waysOf(P),WV=WORLD_WAYS,Rv=WM.river,k2=r/2;
  // (the game px whose levels are worked: the chunk, a px round it, and south of it as far as the highest lift reaches (HE rows))
  const CV=caveRocks(X,Y,w,HE);// (the caves whose rocky ground reaches the chunk: caveShare)
  // (the levels' window: the chunk and 2 game px round it; west and north as far as the shade of high ground is looked for
  //  (WORLD_TERRAIN.cast: toward the light, most fine px, and even more), so a shade crosses from one chunk into the next whole)
  const CSn=Math.hypot(WORLD_TERRAIN.cast.dir[0],WORLD_TERRAIN.cast.dir[1])||1,CSr=(v)=>WORLD_TERRAIN.cast.on?Math.ceil((WORLD_TERRAIN.cast.most*Math.abs(v)/CSn+WORLD_TERRAIN.cast.even)/r)+1:0,AW=2+CSr(WORLD_TERRAIN.cast.dir[0]),AN=2+CSr(WORLD_TERRAIN.cast.dir[1]);
  const gx0=X-AW,gy0=Y-AN,GW=w+AW+2,GH=HE+AN+2,Lv=new Float32Array(GW*GH),St=new Float32Array(GW*GH),Gx=new Float32Array(GW*GH),Gy=new Float32Array(GW*GH),Wa=new Uint8Array(GW*GH),SW=new Float32Array(GW*GH);const SEAK=new Uint8Array(GW*GH);// (its game px of still water: a fall's record, rec.falls)
  const tlv=(tx,ty)=>LV[Math.max(0,Math.min(MH-1,ty))*MW+Math.max(0,Math.min(MW-1,tx))],tix=(gx,gy)=>Math.max(0,Math.min(MH-1,gy>>4))*MW+Math.max(0,Math.min(MW-1,gx>>4));
  // (the ways near: the rivers' and brooks' curves and the roads, at game px over the levels' window and at fine px over the chunk;
  //  the sea's and the lakes' tiles (a river's mouth on them with them) keep the shore's water)
  const bankG=WV.river.bank*WAY_LP,shG=WV.road.sh*WAY_LP,bankF=WV.river.bank*k2,edgeF=WV.road.edge*k2,varyF=WV.road.hw[1]*WV.road.vary*k2;
  const RG=yield* waysBand(WY.SA,gx0,gy0,GW,GH,1,bankG+2+T.shore.reach),DG=yield* waysBand(WY.RA,gx0,gy0,GW,GH,1,shG+1);
  const RF=yield* waysBand(WY.SA,X*r,Y*r,W2,HE2,r,bankF+2+T.shore.reach*r),DF=yield* waysBand(WY.RA,X*r,Y*r,W2,HE2,r,edgeF+varyF+2);
  // (no road under a bridge's open span, as the lab's OPEN: the river and its banks stay as they are under it, only its ends rest on
  //  the road's fill)
  bridgeOpen(WY.bridges,DG,gx0,gy0,GW,GH,1,shG);bridgeOpen(WY.bridges,DF,X*r,Y*r,W2,HE2,r,(edgeF+varyF)/r);
  // (the roads' dead ends and the streams' fords near: worldways.js waysOf ends, fords)
  const RDf=WV.road.fade,ENc=[],FOc=[];{const E=WY.ends||[];for(let q=0;q<E.length;q+=2){const x=E[q],y=E[q+1];if(x>X-RDf&&x<X+w+RDf&&y>Y-RDf&&y<Y+HE+RDf)ENc.push(x,y)}
    for(const f of WY.fords||[])if(f.mx>X-32&&f.mx<X+w+32&&f.my>Y-32&&f.my<Y+HE+32)FOc.push(f)}
  /* (the sea's and the lakes' water, the lab's way: no tile's square: a field between the tiles' middles (-1 open water, +1 land; a
     river's tiles land, its curve its own) roughened by a noise of a lab px or two, water under 0; then each px's distance (game px) to
     the water (DW: the beach, wet sand and dunes, the lab's shore widths) and the water's to the land (DL: its depth, its foam), over the
     window and a margin as wide as the dunes reach) */
  const BKF=new Float32Array(W2*HE2).fill(1),ow=ti=>tiles[ti]===T_WATER&&(!(Rv[ti]&3)||WY.mouth[ti]),MG=Math.ceil(T.dune/2)+8,ex0=gx0-MG,ey0=gy0-MG,EW=GW+2*MG,EH=GH+2*MG,WAT=new Uint8Array(EW*EH),DW=new Float32Array(EW*EH),DL=new Float32Array(EW*EH),DLR=new Float32Array(EW*EH),WLV=new Float32Array(EW*EH);
  /* a building's ground holds against the shore (the owner, 2026-11-29, a house at a lake's edge with the water under its corner:
     "make sure there's no bug collapse between water and lands"): the shore is a curve wandering shore.warp px either side of the
     tiles' edge, so it ran under what stands on the land tile by the water (on seed 1, 24 of the first 60 lots by water had painted
     water on their own ground, a house 30% of it). heldT: a tile a building or a camp stands on (lots.js OCC: a lot's own box, not its
     fields); it weighs shore.hold as land in the shore's field (the curve bows out round it, still a curve); near one the shore's
     wandering is calmed (calm: by shore.calm, eased in over the tiles about it: heldN); and no px of its own tile is water */
  // (a bridge's two ends hold theirs too: its abutments stood on the water's edge where the shore's curve cut their tile)
  const XE=WM.xEnds||(WM.xEnds=(()=>{const A=new Uint8Array(MW*MH);for(const c of WM.crossings||[])if(c.kind==='bridge'){if(c.i>=0&&c.i<A.length)A[c.i]=1;if(c.j>=0&&c.j<A.length)A[c.j]=1}return A})());
  const heldT=(tx,ty)=>{if(tx<0||ty<0||tx>=MW||ty>=MH)return false;if(XE[ty*MW+tx])return true;if(!OCC)return false;const id=OCC[ty*MW+tx];if(!id)return false;const l=id>0&&LOT[id];return !l||tx>=l.x&&tx<l.x+l.n&&ty>=l.y&&ty<l.y+l.n},
    heldN=(gx,gy)=>{const u=(gx-8)/TS,v=(gy-8)/TS,tx=Math.floor(u),ty=Math.floor(v);let any=false;for(let q=-1;q<=2&&!any;q++)for(let p=-1;p<=2;p++)if(heldT(tx+p,ty+q)){any=true;break}if(!any)return 0;
      const bx=labBS(u-tx),by=labBS(v-ty);let h=0;for(let q=0;q<4;q++)for(let p=0;p<4;p++)if(heldT(tx+p-1,ty+q-1))h+=bx[p]*by[q];return h},
    calm=(gx,gy)=>1-T.shore.calm*Math.min(1,heldN(gx,gy)*2);
  {const ovf=(tx,ty)=>{tx=Math.max(0,Math.min(MW-1,tx));ty=Math.max(0,Math.min(MH-1,ty));return ow(ty*MW+tx)};
    // (the field a cubic B-spline over the tiles, read at a place warped by noise (shore.warp game px at shore.sc): a lake's or a bay's
    //  shore rounded and wandering, never the tiles' straight runs and diamonds (the owner: "Recheck if there's any weird squared
    //  look"); bias keeps every water tile's middle water; by wnoise1, the shapes' noise: the shores where the bridges were laid to them)
    const SH=T.shore;
    // (a px with no open water's tile within the warp's reach and the spline's four tiles is land for sure: skipped before its noise
    //  is read, the same px as before; WN: those tiles counted, a prefix sum over the tiles the window reaches)
    const wt0x=Math.floor((ex0-SH.warp-8)/TS)-1,wt0y=Math.floor((ey0-SH.warp-8)/TS)-1,wtw=Math.floor((ex0+EW+SH.warp-8)/TS)+3-wt0x,wth=Math.floor((ey0+EH+SH.warp-8)/TS)+3-wt0y,WN=new Int32Array((wtw+1)*(wth+1));
    for(let b=0;b<wth;b++)for(let a=0;a<wtw;a++)WN[(b+1)*(wtw+1)+a+1]=(ovf(wt0x+a,wt0y+b)?1:0)+WN[b*(wtw+1)+a+1]+WN[(b+1)*(wtw+1)+a]-WN[b*(wtw+1)+a];
    const wsum=(x0,y0,x1,y1)=>{const s=wtw+1;x0-=wt0x;y0-=wt0y;x1+=1-wt0x;y1+=1-wt0y;return WN[y1*s+x1]-WN[y0*s+x1]-WN[y1*s+x0]+WN[y0*s+x0]};
    for(let j=0;j<EH;j++){const gy=ey0+j,wy0=Math.floor((gy-SH.warp-8)/TS)-1,wy1=Math.floor((gy+SH.warp-8)/TS)+2;for(let i=0;i<EW;i++){if(!wsum(Math.floor((ex0+i-SH.warp-8)/TS)-1,wy0,Math.floor((ex0+i+SH.warp-8)/TS)+2,wy1))continue;const gx=ex0+i,cm=calm(gx,gy),wx=gx+(wnoise1(gx/SH.sc,gy/SH.sc,573)-.5)*2*SH.warp*cm,wy=gy+(wnoise1(gx/SH.sc,gy/SH.sc,574)-.5)*2*SH.warp*cm,
        u=(wx-8)/TS,v=(wy-8)/TS,tx=Math.floor(u),ty=Math.floor(v),fu=u-tx,fv=v-ty,a=ovf(tx,ty),b=ovf(tx+1,ty),c=ovf(tx,ty+1),d=ovf(tx+1,ty+1);
        let any=a||b||c||d;if(!any)for(let q=-1;q<=2&&!any;q++)for(let p=-1;p<=2;p++)if(ovf(tx+p,ty+q)){any=true;break}if(!any)continue;
        const bx=labBS(fu),by=labBS(fv);let bs=0;for(let q=0;q<4;q++){let rr=0;for(let p=0;p<4;p++)rr+=bx[p]*(ovf(tx+p-1,ty+q-1)?-1:heldT(tx+p-1,ty+q-1)?SH.hold:1);bs+=by[q]*rr}
        const f=bs-SH.bias+(wnoise1(gx/9,gy/9,571)-.5)*.5+(wnoise1(gx/3.5,gy/3.5,572)-.5)*.2;
        if(f<0&&!heldT(gx>>4,gy>>4)){const q=j*EW+i;WAT[q]=1;let lo=1e9;for(const [x,y,o] of [[tx,ty,a],[tx+1,ty,b],[tx,ty+1,c],[tx+1,ty+1,d]])if(o)lo=Math.min(lo,LV[Math.max(0,Math.min(MH-1,y))*MW+Math.max(0,Math.min(MW-1,x))]);WLV[q]=lo}}
      yield}
    const cham=function*(D,src){for(let q=0;q<EW*EH;q++)D[q]=src(q)?0:1e6;
      for(let y=0;y<EH;y++,(y&7)||(yield))for(let x=0;x<EW;x++){const q=y*EW+x;let d=D[q];if(!d)continue;if(x>0)d=Math.min(d,D[q-1]+1);if(y>0){d=Math.min(d,D[q-EW]+1);if(x>0)d=Math.min(d,D[q-EW-1]+1.414);if(x<EW-1)d=Math.min(d,D[q-EW+1]+1.414)}D[q]=d}
      for(let y=EH-1;y>=0;y--,(y&7)||(yield))for(let x=EW-1;x>=0;x--){const q=y*EW+x;let d=D[q];if(!d)continue;if(x<EW-1)d=Math.min(d,D[q+1]+1);if(y<EH-1){d=Math.min(d,D[q+EW]+1);if(x<EW-1)d=Math.min(d,D[q+EW+1]+1.414);if(x>0)d=Math.min(d,D[q+EW-1]+1.414)}D[q]=d}};
    yield* cham(DW,q=>WAT[q]);yield;yield* cham(DL,q=>!WAT[q]);yield
    // (DLR: the water's distance to the land that is no river's water either: a lake's shore where a river runs into it no shore, the
    //  river's water its own, and a river's px there as deep as the lake's would be (the owner, 2026-11-18: "make river and lake,
    //  ponds colors and characteristics blend"))
    //  (nor is a wide river's water, which is its tiles' and wider than its curves' own band (the owner, 2026-11-29: "Water color seems
    //  to have a sharp cut, can you make them blend more together": where a wide river met a lake the lake drew its shallows and
    //  its foam straight across the river, a pale bar with another colour each side of it); wideT: a wide river's tile at px q)
    wideRiverTiles(WY,Rv);
    {const RE=yield* waysBand(WY.SA,ex0,ey0,EW,EH,1,1),WRt=WY.WR,wideT=q=>{const x=ex0+q%EW,y=ey0+((q/EW)|0);return x>=0&&y>=0&&x<MW*TS&&y<MH*TS&&WRt[(y>>4)*MW+(x>>4)]===1};yield* cham(DLR,q=>!WAT[q]&&!(RE.S[q]<0)&&!wideT(q));yield}
    /* (a wide river's banks (two tiles or more): one smooth curve over its tiles, read the same way, its water every px inside it
       (the river's own curves there giving its flow; its depth by how far in it is), drawn shore.river wider than its tiles so its
       curves lie inside it: its banks never show a bulge for each of its curves' points (the
       owner, 2026-11-15: "the wide water has a scalloped edge, a round bulge per tile")) */
    wideRiverTiles(WY,Rv);
    const WRA=WY.WR,WRB=WY.WRN,wr=(tx,ty)=>WRA[Math.max(0,Math.min(MH-1,ty))*MW+Math.max(0,Math.min(MW-1,tx))];
    // (which of the rivers' segments are the wide water's own (they start on its tiles): its smooth bank dries only its own px, never a
    //  stream's running into it (the owner, 2026-11-16: "it should be watered or shallow path not like a whole land cross the river"))
    if(!WY.SWD){const n=WY.SP.length,D=WY.SWD=new Uint8Array(n);for(let q=0;q<n;q++){const a=WY.SP[q];D[q]=wr(Math.floor(WY.X[a]/TS),Math.floor(WY.Y[a]/TS))}}
    const SWD=WY.SWD;
    // (the field at game px (x, y), a float: under 0 the water, 0 to shore.bank its bank; null away from a wide river)
    const fAt=(x,y)=>{const cm=calm(x,y),wx=x+(wnoise2(x/SH.sc,y/SH.sc,575)-.5)*2*SH.warp*1.2*cm,wy=y+(wnoise2(x/SH.sc,y/SH.sc,576)-.5)*2*SH.warp*1.2*cm,u=(wx-8)/TS,v=(wy-8)/TS,tx=Math.floor(u),ty=Math.floor(v);
      const bx=labBS(u-tx),by=labBS(v-ty);let bs=0,any=false;for(let q=0;q<4;q++){let rr=0;for(let p=0;p<4;p++){const w=wr(tx+p-1,ty+q-1);if(w)any=true;rr+=bx[p]*(w?-1:heldT(tx+p-1,ty+q-1)?SH.hold:1)}bs+=by[q]*rr}
      if(!any)return null;const f=bs-SH.river+(wnoise2(x/7,y/7,577)-.5)*.3;return f<0&&heldT(Math.floor(x/TS),Math.floor(y/TS))?.01:f},near=(x,y)=>WRB[Math.max(0,Math.min(MH-1,y>>4))*MW+Math.max(0,Math.min(MW-1,x>>4))];
    // (the land's heights by game px; the water, its depth and its bank by fine px, so its edge is smooth at the lab's px, never in
    //  steps of two (the owner: "Make sure the edge are smooth not square"))
    for(let j=0;j<GH;j++,(j&7)||(yield)){const gy=gy0+j;for(let i=0;i<GW;i++){const gx=gx0+i;if(!near(gx,gy))continue;const f=fAt(gx+.5,gy+.5);if(f===null)continue;const k=j*GW+i;if(RG.Q[k]<0)continue;
        if(f<0)RG.S[k]=-WY.HW[WY.SP[RG.Q[k]]]*Math.max(.08,Math.min(.6,-f*.9));else if(f<SH.bank&&RG.S[k]<0&&SWD[RG.Q[k]])RG.S[k]=.5}}
    // (its dirt bank along that curve, as wide all along: an earth face at the water, then mud, dark grass up it (BKF, what the bank's
    //  colour reads; the owner: "keep that dirt edge"))
    // (the wide water's own curve near the chunk: the pieces on its tiles as wide as a big river (WQ). A px of its water lying nearest a
    //  brook's or a stream's last pieces, run out into it, is the big river's all the same: its depth, lanes and foam the big river's
    //  (the owner, 2026-11-29: "Water color seems to have a sharp cut": a pale wedge with straight sides where a brook joined one))
    const WQ=[],SA=WY.SA,wideHw=WV.river.hw[2]*WAY_LP-.5,QM=96;for(let s=0;s<SWD.length;s++){if(!SWD[s]||WY.HW[WY.SP[s]]<wideHw)continue;const x=SA[s*6],y=SA[s*6+1];if(x>X-QM&&x<X+w+QM&&y>Y-QM&&y<Y+HE+QM)WQ.push(s)}
    const ownSeg=(x,y,fi)=>{let bd=1e9,bs=-1,bt=0;for(const s of WQ){const o=s*6,ax=SA[o],ay=SA[o+1],dx=SA[o+2]-ax,dy=SA[o+3]-ay,t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1))),d=Math.hypot(x-ax-dx*t,y-ay-dy*t)-(SA[o+4]+(SA[o+5]-SA[o+4])*t);if(d<bd){bd=d;bs=s;bt=t}}
      if(bs>=0){RF.Q[fi]=bs;RF.T[fi]=bt}};
    for(let fy=0;fy<HE2;fy++,(yield)){const y=Y+(fy+.5)/r;for(let fx=0;fx<W2;fx++){const x=X+(fx+.5)/r;if(!near(x|0,y|0))continue;const fi=fy*W2+fx;if(RF.Q[fi]<0)continue;const f=fAt(x,y);if(f===null)continue;
        if(f<0&&WY.HW[WY.SP[RF.Q[fi]]]<wideHw)ownSeg(x,y,fi);
        if(f<0)RF.S[fi]=-WY.HW[WY.SP[RF.Q[fi]]]*r*Math.max(.08,Math.min(.6,-f*.9));else if(f<SH.bank&&!(RF.S[fi]<0&&!SWD[RF.Q[fi]])){BKF[fi]=Math.min(BKF[fi],f/SH.bank);if(RF.S[fi]<0)RF.S[fi]=.5}}}
    yield}
  // (a river's ford, its weight by game px: its tiles blended over a warped B-spline, so the bar has no tile's square (the owner,
  //  2026-11-17: "The walkable path on river is not realistic"); NF: the tiles within two of a ford's, where it is asked)
  const FB2=WV.river.fordBar,NF=WY.NF||(WY.NF=(()=>{const A=new Uint8Array(MW*MH);for(let i=0;i<MW*MH;i++){if(!fordTile(i))continue;const x=i%MW,y=(i-x)/MW;for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++){const u=x+a,v=y+b;if(u>=0&&v>=0&&u<MW&&v<MH)A[v*MW+u]=1}}return A})()),
    isF=(tx,ty)=>fordTile(Math.max(0,Math.min(MH-1,ty))*MW+Math.max(0,Math.min(MW-1,tx)))?1:0,
    fordShare=(gx,gy)=>{const wx=gx+(wnoise2(gx/11,gy/11,527)-.5)*2*FB2.warp,wy=gy+(wnoise2(gx/11,gy/11,528)-.5)*2*FB2.warp,u=(wx-8)/TS,v=(wy-8)/TS,tx=Math.floor(u),ty=Math.floor(v),bx=labBS(u-tx),by=labBS(v-ty);
      let s=0;for(let q=0;q<4;q++)for(let p=0;p<4;p++)s+=bx[p]*by[q]*isF(tx+p-1,ty+q-1);return sstep(Math.min(1,s/FB2.blend))};
  const WB0dw=(gx,gy)=>{const q=(gy-ey0)*EW+gx-ex0;return q>=0&&q<EW*EH?DW[q]:99},eq=(gx,gy)=>(gy-ey0)*EW+gx-ex0,seaAt=(gx,gy)=>{const q=eq(gx,gy);return q>=0&&q<EW*EH&&WAT[q]===1};
  const seaT=ti=>ow(ti),surf=(q,t)=>riverLevel(WY,WY.SP[q],t),RRW=WY.RR||(WY.RR=riverRamp(WY)),rapidAt=k=>{const q=RG.Q[k];if(q<0)return false;const a=WY.SP[q];return RRW[a]===RRW[a]||RRW[a+1]===RRW[a+1]};// (stepped, or on a rapids' ramp: worldways.js riverRamp)
  for(let j=0;j<GH;j++){const gy=gy0+j;for(let i=0;i<GW;i++){const gx=gx0+i,u=(gx-8)/TS,v=(gy-8)/TS,tx=Math.floor(u),ty=Math.floor(v),fu=u-tx,fv=v-ty,ti=tix(gx,gy),t=tiles[ti],sea=seaAt(gx,gy),k=j*GW+i;
      let e,wet=sea;
      if(sea)e=WLV[eq(gx,gy)];
      else{e=LH(gx*2+1,gy*2+1);// (the lab's land: worldgen.js landHeight, at this game px's middle in lab px)
        // (a river's or a brook's water at its surface, flat across; its banks eased to it)
        const s=RG.S[k];if(s<0){e=surf(RG.Q[k],RG.T[k]);wet=true}else if(s<bankG){const sv=surf(RG.Q[k],RG.T[k])+.3;e=sv+(e-sv)*wsm(s/bankG)}
        // (a road at its graded height (the lab's), its shoulders cut into the land or banked up to it)
        if(!wet){const ds=DG.S[k];if(ds<shG){const q=DG.Q[k],t=DG.T[k],rz=WY.RZ[q*2]+(WY.RZ[q*2+1]-WY.RZ[q*2])*t;e=ds<0?rz:rz+(e-rz)*wsm(ds/shG)}}}
      Lv[k]=Math.max(0,e);Wa[k]=wet?1:0;SEAK[k]=sea?1:0}
    yield}
  // (the dry land within a lake's or a pool's tiles (the generator's levels hold it at the water's level: a flat square floor stepped
  //  up at the tile's edge; the owner, 2026-11-17: "Small water have a square shape around it") eased from the land round it down to its
  //  water: the levels blurred over shore.basin game px there, twice, the water's own kept)
  const PB=new Float32Array(GW*GH);// (how near a lake's or a pool's eased land, 0-1: its steps fading out there, its bank one slope, as a river's)
  {const R=T.shore.basin,M=new Uint8Array(GW*GH);let any=false;
    for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){const k=j*GW+i,ti=tix(gx0+i,gy0+j);if(!Wa[k]&&tiles[ti]===T_WATER&&!(Rv[ti]&3)){M[k]=1;any=true}}
    if(any){const B=new Float32Array(GW*GH),blur=function*(A){for(let pass=0;pass<2;pass++){for(let j=0;j<GH;j++,(j&7)||(yield)){let s=0,n=0;for(let i=-R;i<GW+R;i++){if(i+R<GW){s+=A[j*GW+i+R];n++}if(i-R-1>=0){s-=A[j*GW+i-R-1];n--}if(i>=0)B[j*GW+i]=s/n}}
        for(let i=0;i<GW;i++,(i&7)||(yield)){let s=0,n=0;for(let j=-R;j<GH+R;j++){if(j+R<GH){s+=B[(j+R)*GW+i];n++}if(j-R-1>=0){s-=B[(j-R-1)*GW+i];n--}if(j>=0)A[j*GW+i]=s/n}}}return A};
      // (the eased levels laid in by the mask blurred the same way, so no crease where the easing ends)
      const A=yield* blur(Float32Array.from(Lv));yield;const Wm=yield* blur(Float32Array.from(M));yield;
      for(let k=0;k<GW*GH;k++){if(!(k&4095))yield;const u=Math.min(1,Wm[k]*3);PB[k]=u;if(u>0&&!Wa[k])Lv[k]=Math.max(0,Lv[k]+(A[k]-Lv[k])*u)}}
    yield}
  // (each px's slope, and its level stepped where it is steep: never on water, near a road, a lot; a lot's ground (its tiles) eased
  //  into the steps round it over flat game px, never a square edge (the owner, 2026-11-15: "hill level still weird"))
  const OC=new Float32Array(GW*GH);if(typeof occAt==='function'){const R=T.flat,tmp=new Float32Array(GW*GH);for(let j=0;j<GH;j++,(j&7)||(yield))for(let i=0;i<GW;i++)OC[j*GW+i]=occAt((gx0+i)>>4,(gy0+j)>>4)>0?1:0;
    for(let j=0;j<GH;j++,(j&3)||(yield)){let a=0;for(let i=-R;i<GW+R;i++){if(i+R<GW&&i+R>=0)a+=OC[j*GW+i+R];if(i-R-1>=0&&i-R-1<GW)a-=OC[j*GW+i-R-1];if(i>=0&&i<GW)tmp[j*GW+i]=a/(2*R+1)}}
    for(let i=0;i<GW;i++,(i&3)||(yield)){let a=0;for(let j=-R;j<GH+R;j++){if(j+R<GH&&j+R>=0)a+=tmp[(j+R)*GW+i];if(j-R-1>=0&&j-R-1<GH)a-=tmp[(j-R-1)*GW+i];if(j>=0&&j<GH)OC[j*GW+i]=Math.min(1,a/(2*R+1)*2)}}}
  yield;
  for(let j=1;j<GH-1;j++,(j&7)||(yield))for(let i=1;i<GW-1;i++){const k=j*GW+i,gxl=(Lv[k+1]-Lv[k-1])/2,gyl=(Lv[k+GW]-Lv[k-GW])/2,g=Math.hypot(gxl,gyl);Gx[k]=gxl;Gy[k]=gyl;
    const flat=Wa[k]||DG.S[k]<shG||RG.S[k]<bankG*T.shore.unstep;
    const sw=flat?0:Math.max(0,Math.min(1,(g-T.steps.from)/(T.steps.to-T.steps.from)))*(1-OC[k])*(1-PB[k]),s3=sw*sw*(3-2*sw),e=Lv[k],B=T.steps.band;St[k]=e+(Math.floor(e/B)*B-e)*s3;SW[k]=s3}
  yield;
  // (each game px's climate as the ground's colour picks it (terClimate: warped, dithered), for the blend, the decor and the faces)
  const CLG=new Uint8Array(GW*GH);for(let j=0;j<GH;j++,(j&7)||(yield))for(let i=0;i<GW;i++)CLG[j*GW+i]=terClimate(gx0+i,gy0+j);
  const at=(gx,gy)=>(gy-gy0)*GW+gx-gx0,mi=(gx,gy)=>(gy-KP.Y0)*KP.RW+gx-KP.X0,inK=(gx,gy)=>gx>=KP.X0&&gy>=KP.Y0&&gx<KP.X0+KP.RW&&gy<KP.Y0+KP.RH;
  // the tops: every fine px its own ground (or what the game painted over it), shaded by its slope; a river's water, its bank; a road
  // (what the game painted over the ground (yards, trampled patches) blurred over T.over.blur game px (FB: its colours), so one meets
  //  another (a yard the worn ground round its holding) softly too, never along a lot's square)
  const FB=new Float32Array(w*HE*3);{const Rb=T.over.blur,tmp=new Float32Array(w*HE*3);
    for(let y=0;y<HE;y++,(y&7)||(yield))for(let x=0;x<w;x++){let a=0,b=0,c=0,n=0;for(let q=-Rb;q<=Rb;q++){const u=Math.min(w-1,Math.max(0,x+q)),o=(y*w+u)*4;a+=F[o];b+=F[o+1];c+=F[o+2];n++}const o=(y*w+x)*3;tmp[o]=a/n;tmp[o+1]=b/n;tmp[o+2]=c/n}
    for(let y=0;y<HE;y++,(y&7)||(yield))for(let x=0;x<w;x++){let a=0,b=0,c=0,n=0;for(let q=-Rb;q<=Rb;q++){const v=Math.min(HE-1,Math.max(0,y+q)),o=(v*w+x)*3;a+=tmp[o];b+=tmp[o+1];c+=tmp[o+2];n++}const o=(y*w+x)*3;FB[o]=a/n;FB[o+1]=b/n;FB[o+2]=c/n}}
  const CWT=new Float32Array(w*HE*4),same=(fo,go)=>F[fo]===G[go]&&F[fo+1]===G[go+1]&&F[fo+2]===G[go+2],C=[0,0,0];
  for(let y=0;y<HE;y++){for(let x=0;x<w;x++){const gx=X+x,gy=Y+y,fo=(y*w+x)*4,go=((gy-y0)*ww+gx-x0)*4,k=at(gx,gy),ti=(gy>>4)*MW+(gx>>4),t=tiles[ti],fordT=NF[ti]?fordShare(gx,gy):0,
      over=F[fo]!==G[go]||F[fo+1]!==G[go+1]||F[fo+2]!==G[go+2];
      const qe=eq(gx,gy),m=WAT[qe]?1:0,dd=m?DLR[qe]:DW[qe],e=Lv[k],sl=Math.max(-.16,Math.min(.12,(-Gx[k]-.6*Gy[k])/1*T.lh*T.shade/r)),flat=Math.hypot(Gx[k],Gy[k])<.03;
      // (its climates, by the tiles' round it: their shares)
      //  read at a place warped by noise (T.climWarp game px), its own one picked from those shares, dithered: a climate's edge (and a
      //  river's colour across it) ragged, never along the tiles (the owner: "Recheck if there's any weird squared look")
      const wgx=gx+(wnoise2(gx/23,gy/23,601)-.5)*2*T.climWarp,wgy=gy+(wnoise2(gx/23,gy/23,602)-.5)*2*T.climWarp,u=(wgx-8)/TS,v=(wgy-8)/TS,tx=Math.floor(u),ty=Math.floor(v),fu=u-tx,fv=v-ty,cw=[0,0,0,0],cl=(a,b)=>climate[Math.max(0,Math.min(MH-1,b))*MW+Math.max(0,Math.min(MW-1,a))];
      climShares(cw,cl,tx,ty,fu,fv);const csh=cw;// (kept by this name: a fall's own cw shadows it below)
      {const o=(y*w+x)*4;CWT[o]=cw[0];CWT[o+1]=cw[1];CWT[o+2]=cw[2];CWT[o+3]=cw[3]}
      let ci=0;{const pk=climPick(gx,gy);let acc=0;for(let c=0;c<4;c++){acc+=cw[c];if(pk<acc){ci=c;break}}}const Q=PAL[ci];
      // (how much of a wood it is, by the tiles round it seen through a warp: its edge ragged and soft, never a tile's square)
      const wd=terWood(WY.land,gx,gy);
      // (the nearest water's kind: the sea's or a lake's open water (its beach), or a river's (its bank is the river's own))
      const open=true,ddL=dd,cmax=cw.indexOf(Math.max(...cw));
      for(let j=0;j<r;j++)for(let i=0;i<r;i++){const fi=(y*r+j)*W2+x*r+i,o=fi*4,fx=gx*r+i,fy=gy*r+j,rs=RF.S[fi];let col,shade=true;
        if(!m&&rs<0){const a=WY.SP[RF.Q[fi]],tt=RF.T[fi],hw=(WY.HW[a]+(WY.HW[a+1]-WY.HW[a])*tt)*r,q=Math.min(1,(rs+hw)/hw),dp=WY.DP[a]+(WY.DP[a+1]-WY.DP[a])*tt;
          // (the frost's shelf ice along its banks only on its own course, not where it runs out into a lake or the sea (the open water's
          //  smooth mask, WAT) nor within shore.ice px of it (its mouth widening into it): there its edges are open water, the ice straight lines
          //  across it; the open water's own ice: terWater)
          // (the current's run down it: the px's distance along the river's line, and across it, past its segment's ends as well,
          //  so the run never stands still over a bend's outer wedge); its ripples and streaks along it, in its main stream only,
          //  fewer out from its middle (a wide one's lanes would curl round a bend's inside)
          const RW=WV.river.flow,RN=WY.RN||(WY.RN=riverRun(WY)),ux=RN.X[a+1]-RN.X[a],uy=RN.Y[a+1]-RN.Y[a],L=Math.hypot(ux,uy)||1,px=(fx+.5)/r-RN.X[a],py=(fy+.5)/r-RN.Y[a],
            A=(RN.C[a]+(px*ux+py*uy)/L)*r,c=Math.abs(px*uy-py*ux)/L*r,ln=Math.round(c/RW.lane),e=c/hw/RW.edge;
          const fw=fordT>0?fordT*sstep(1-(DF.S[fi]/r+(wnoise2(fx/(9*k2),fy/(9*k2),526)-.5)*2*FB2.warp)/FB2.band):0;
          // (where it runs into still water (dd game px off it) it eases into it over water.mouth: its depth to the still water's (a
          //  lake's rule: by how far the land is, DLR), its colours and bed to the still water's, its streaks thinning out)
          const WT=T.water,mo=sstep(dd/WT.mouth),still=1-mo;
          // (its colour by the climates' shares there, as the land's and the open water's, never one climate's picked: a climate's edge
          //  across a river no stair of game px squares, the owner's "lighter rectangular blocks over the water")
          {const d0=(dp*(1-q*q)+.04)*(1-fw*(1-WV.river.ford)),dq=mo<1?Math.min(terDepth(P,gx,gy)*T.depth*2,DLR[qe]*.09)*(1-mo)+d0*mo:d0,qq=m||dd<T.shore.ice?0:q;if(csh[ci]>.98)col=wayWater(Q,CLIMS[ci],fx,fy,dq,qq,fw,A,c,e,still);
            else{let a0=0,a1=0,a2=0,sw=0;for(let cc=0;cc<4;cc++){if(csh[cc]<.02)continue;const v=wayWater(PAL[cc],CLIMS[cc],fx,fy,dq,qq,fw,A,c,e,still);a0+=v[0]*csh[cc];a1+=v[1]*csh[cc];a2+=v[2]*csh[cc];sw+=csh[cc]}col=[a0/sw,a1/sw,a2/sw]}}shade=false;WK[fi]=2;WA[fi]=A;
          // (by its width (RW.wide): a big river's lanes out nearer its banks and more of each lane lit, a stream's few; each lane's streaks
          //  longer the nearer its middle and on a wider river, quicker on a stream (its land is level along it, so no slope to read);
          //  WS: its streaks' length and speed, by lane, the same down it (the owner, 2026-11-18: "more line on the big river/stream"))
          {const RD=RW.wide,wf=Math.round(Math.max(0,Math.min(1,(hw/r-RD.hw[0])/(RD.hw[1]-RD.hw[0])))*8)/8,mix=a=>a[0]+(a[1]-a[0])*wf,ed=mix(RD.edge),e2=c/hw/ed,el=Math.min(1,ln*RW.lane/hw/ed);
            WL[fi]=e2>=1||hs(ln,1,546)<e2||wnoise2(A/RW.gate,ln*.7,544)<mix(RD.on)||mo<1&&wnoise2(A/RW.gate,ln*.7+5,548)>mo?0:1+((hs(ln,0,545)*900)|0);
            if(WL[fi])WS[fi]=Math.round(mix(RD.len)*(1-RD.mid*el)*10)|Math.round(mix(RD.speed)*20)<<8}
          // (its banks' foam, as a lake's shore's: by its half-width, none over a ford's bar)
          if(!fw)col=waterRim(col,Q,-rs/r,WT.rim*Math.min(1,hw/r/WT.hw),fx,fy);
          // (a natural ford where a track crosses a stream (the owner: "No need to be human made stone ford"): the stream spread
          //  shallow over a gravel bed along the road, its pebbles showing, riffles where it runs over them)
          for(const f of FOc){const tx2=fx/r-f.mx,ty2=fy/r-f.my,t=tx2*f.ux+ty2*f.uy,v=ty2*f.ux-tx2*f.uy;if(Math.abs(v)>f.hw||Math.abs(t)>f.hb+3)continue;
            col=wayWater(Q,CLIMS[ci],fx,fy,.04+.08*Math.abs(v)/f.hw,q,false);if(wnoise2(fx/(3*k2),fy/(1.6*k2),579)>.72)col=tmix(col,Q.fall[0],.45);break}
          // (a fall's white water, seen whichever way its river runs: its lip whitening as it goes over, a pool churning foam at its foot;
          //  only across its own channel (falls.wide of its half-width), fading in from its ends and its sides, never spread across a wide river's or a lake's water)
          // (rapids where a wide river, or one near still water or a bridge, slopes down a drop instead of falling (worldways.js riverRamp):
          //  broken white water in streaks along its current, the more the steeper, fading to its banks; lit live as a fall's (WK 3))
          {const RR=WY.RR||(WY.RR=riverRamp(WY)),r0=RR[a],r1=RR[a+1];if(r0===r0&&r1===r1){const FRp=T.falls.rapid,g=Math.hypot(WY.X[a+1]-WY.X[a],WY.Y[a+1]-WY.Y[a])||1,sl=Math.abs(r0-r1)/g,u=Math.min(1,sl/FRp.white)*Math.max(0,1-c/hw)**.7;
            if(u>.05){const nz=wnoise2(A/(FRp.streak*k2),c/(1.3*k2),581),nz2=hs(fx,fy,582);if(nz>1-.55*u){col=tmix(col,nz2<.35*u?Q.foam:Q.fall[nz2<.6?0:1],.35+.5*u);if(u>.4)WK[fi]=3}}}}
          const FD=WY.FD||(WY.FD=fallDist(WY)),f0=FD[a],f1=FD[a+1],FA=T.falls,cw=1-c/(hw*FA.wide);if((f0<1e8||f1<1e8)&&cw>0){const fd=f0<1e8&&f1<1e8?f0+(f1-f0)*tt:f0<1e8?f0:f1,nz=hs(fx,fy,577);
            if(fd<0&&fd>-FA.lip){const u=(1+fd/FA.lip)*Math.min(1,cw*3);col=tmix(col,Q.fall[nz<.4?0:1],.95*u);if(u>.3)WK[fi]=3}
            else if(fd>=0&&fd<FA.pool){const u=(1-fd/FA.pool)*Math.min(1,cw*3);col=tmix(col,nz<u*.7?Q.foam:Q.fall[1],.3*u+.65*u*u);if(u>.35)WK[fi]=3}}}
        else{C[0]=C[1]=C[2]=0;TER_CAVE=CV.length&&!m?caveShare(CV,(fx+.5)/r,(fy+.5)/r):0;
          for(let c=0;c<4;c++){if(cw[c]<.02)continue;const c3=m?terWater(PAL[c],c,m,dd,P,gx,gy,fx,fy):terLand(PAL[c],c,WY.land[ti],e,Math.hypot(Gx[k],Gy[k]),ddL,open,fx,fy,wd);if(c===cmax&&!m){KD[fi]=TER_K+1;MWA[fi]=TER_MW}C[0]+=c3[0]*cw[c];C[1]+=c3[1]*cw[c];C[2]+=c3[2]*cw[c]}
          col=[C[0],C[1],C[2]];
          // (the climates' own, the lab's: the desert green by its rivers (oasis lab px of the water); the swamp's pools on its low land,
          //  still and murky, duckweed on them)
          if(!m&&cmax===2&&rs<T.oasis*k2&&KD[fi]>0){col=tmix(col,tpick(PAL[0].grass,fx,fy,573),Math.min(1,(T.oasis*k2-rs)/(6*k2))*.8);KD[fi]=TERK.oasis+1}
          if(!m&&cmax===3&&e<T.pools.lo&&rs>4*r&&DF.S[fi]>6*r&&(KD[fi]===TERK.grass+1||KD[fi]===TERK.meadow+1)){const pm=wnoise2(fx/(T.pools.sc*k2),fy/(T.pools.sc*k2),574)*.7+wnoise2(fx/(T.pools.sc*k2*.4),fy/(T.pools.sc*k2*.4),575)*.3;
            if(pm>T.pools.at){const d=Math.min(.7,.05+(pm-T.pools.at)*T.pools.deep);col=tmix([86,108,84],[52,70,58],Math.min(1,d/.7));if(wnoise2(fx/6,fy/6,576)>.78&&hs(fx,fy,577)<.55)col=tmix(col,[110,140,62],.65);if(pm-T.pools.at<.012)col=tmix(col,[56,48,32],.6);KD[fi]=0;PL[fi]=1;shade=false}}
          if(m){shade=false;WK[fi]=1}
          // (a river's bank: mud at the water, dark grass up it, then the land)
          else if(rs<bankF||BKF[fi]<1){const tb=Math.min(rs<bankF?rs/bankF:1,BKF[fi]);col=tb<.45?tmix(tpick(Q.mud,fx,fy,519),tmul(col,.86),tb/.45):tmix(tmul(col,.86),col,(tb-.45)/.55)}
          // (what the game painted over it (the trampled patches, the yards: game px): its colour, a little of this fine px's own ground and a
          //  grain kept in it, no tufts on it; never a flat square of one colour)
          //  feathered into the ground round it over feather game px (how far in from its edge: d), thinner and more ragged toward it
          if(over&&!m){const OV=T.over;let d=OV.feather;for(let q=1;q<OV.feather;q++){if(x-q<0||x+q>=w||y-q<0||y+q>=HE)break;if(same(fo-4*q,go-4*q)||same(fo+4*q,go+4*q)||same(fo-w*4*q,go-ww*4*q)||same(fo+w*4*q,go+ww*4*q)){d=q;break}}
            const a=d/OV.feather;if(hs(fx,fy,587)<a*1.3){const fb=(y*w+x)*3;col=tmul(tmix(col,tmix([FB[fb],FB[fb+1],FB[fb+2]],col,OV.keep),Math.min(1,a*1.6)),1+(hs(fx,fy,588)-.5)*OV.grain);if(a>.5)NT[fi]=1}}}
        // (a road over it: the lab's worn track, its edge ragged; never over water)
        // (its width wandering along it and its edge ragged, the lab's: vary, edge)
        // (by the land it runs through: the ground's colour mixed in, the ground over it in patches (snow, sand, mud); at a dead end it
        //  narrows and fades into the land, dithered, over road.fade game px)
        const ds=DF.S[fi];if(!m&&!(rs<0)&&ds<edgeF+varyF){const sg=DF.Q[fi],o6=sg*6,A=WY.RA,hwR=A[o6+4]*r,along=(WY.RL[sg]+DF.T[fi]*Math.hypot(A[o6+2]-A[o6],A[o6+3]-A[o6+1]))*r;
          let fe=1;for(let q=0;q<ENc.length;q+=2){const ex=fx/r-ENc[q],ey=fy/r-ENc[q+1],d2=ex*ex+ey*ey;if(d2<RDf*RDf)fe=Math.min(fe,sstep(Math.sqrt(d2)/RDf))}
          const hv=hwR*(1+WV.road.vary*(wnoise2(along/(30*k2),.5,534)-.5)*2)*(.35+.65*fe),rg=ds+hwR-hv-(wnoise2(fx/(13*k2),fy/(13*k2),533)-.5)*2*edgeF;
          if(rg<0){const ax=A[o6]*r,ay=A[o6+1]*r,bx=A[o6+2]*r,by=A[o6+3]*r,side=Math.sign((bx-ax)*(fy+.5-ay)-(by-ay)*(fx+.5-ax))||1,BM=WV.road.biome,land=col;
            let rc=tmix(wayRoad(fx,fy,(ds+hwR)*side,hv,along,flat,col,k2),land,BM.mix[ci]);if(wnoise2(fx/(9*k2),fy/(9*k2),538)>BM.patch[ci])rc=tmix(rc,land,.75);
            col=fe>=1?rc:hs(fx,fy,539)>fe*1.15?land:tmix(land,rc,.35+.65*fe)}}
        // (a ford's banks: the track running down onto wet gravel at the water)
        if(!m&&!(rs<0))for(const f of FOc){const tx2=fx/r-f.mx,ty2=fy/r-f.my,t=tx2*f.ux+ty2*f.uy,v=ty2*f.ux-tx2*f.uy;if(Math.abs(v)>f.hw*1.1||Math.abs(t)>f.hb+6)continue;
          const g=1-Math.max(0,(Math.abs(t)-f.hb)/6);col=tmix(col,tmix(tpick(Q.mud,fx,fy,519),Q.pebble[Math.floor(hs(fx>>1,fy>>1,580)*4)],.55),.65*g*(1-Math.abs(v)/(f.hw*1.1)));break}
        // (a road's cutting or embankment where its shoulder is steep: earth showing in ragged patches, the lab's cut)
        if(!m&&!(rs<0)&&ds>=0&&ds<WV.road.sh*k2){const gq=Math.hypot(Gx[k],Gy[k]);if(gq>=.1&&hs(fx,fy,560)<Math.min(1,(gq-.1)/.25)*.9)col=tmix(tpick(Q.bank,fx,fy,561),col,.25)}
        const s=shade?1+sl:1;CW[o]=col[0]*s;CW[o+1]=col[1]*s;CW[o+2]=col[2]*s;CW[o+3]=255}}
    if(!(y&1))yield}
  // (reeds on the rivers' banks: a few px tall, up from the mud)
  for(let fy=Y*r+6;fy<(Y+HE)*r;fy++,(yield))for(let fx=X*r;fx<(X+w)*r;fx++){const fi=(fy-Y*r)*W2+fx-X*r,rs=RF.S[fi];if(!(rs>=0&&rs<bankF*.6)||hs(fx,fy,535)>.035)continue;
    const n=Math.round((3+hs(fx,fy,536)*3)*k2);for(let j=1;j<=n;j++){const o=(fi-j*W2)*4,c=j===n&&hs(fx,fy,537)<.4?WAY_COL.reed[2]:WAY_COL.reed[j&1];CW[o]=c[0];CW[o+1]=c[1];CW[o+2]=c[2]}}
  yield;
  /* the grounds blended, the lab's (its blend): each land px's plain colour (its kind's palette's middle, in its climate) averaged over
     blend.r lab px round it among the grounds that blend, sampled through a warp so the edge is ragged; its colour moved by blend.k of
     the difference, its own grain kept */
  {const BL=T.blend,R=Math.max(1,Math.round(BL.r*k2)),N2=W2*HE2,BR=new Float32Array(N2),BG=new Float32Array(N2),BB=new Float32Array(N2),BM=new Float32Array(N2),mean=L3=>[0,1,2].map(j=>L3.reduce((a,c)=>a+c[j],0)/L3.length),
      KB=PAL.map(Q=>{const o=[];o[TERK.wet]=mean(Q.wet);o[TERK.sand]=mean(Q.sand);o[TERK.dune]=tmix(mean(Q.sand),Q.dune[0],.45);o[TERK.grass]=mean(Q.grass);o[TERK.meadow]=mean(Q.meadow);o[TERK.wood]=mean(Q.wood);
        o[TERK.scree]=mean(Q.scree);o[TERK.rock]=mean(Q.rock.slice(0,3));o[TERK.snow]=mean(Q.snow);o[TERK.bank]=tmix(mean(Q.mud),mean(Q.grass),.5);o[TERK.oasis]=mean(PAL[0].grass);return o});
    // (a px's plain colour: its kind's in its climates, by their shares (CWT, as its own colour was mixed), never the one climate picked
    //  for it, so a climate's border blends as smoothly as the ground)
    //  open land's by its meadow's share (MWA), as its colour was mixed, so the blend never steps where grass turns meadow)
    const PLC=[0,0,0],plain=(fi,fx,fy)=>{const kd=KD[fi];if(!kd)return null;const x=Math.floor(fx/r)-X,y=Math.floor(fy/r)-Y;if(x<0||y<0||x>=w||y>=HE)return KB[CLG[at(x+X,y+Y)]][kd-1];
      const o=(y*w+x)*4,mw=MWA[fi],mx=mw>=0&&(kd===TERK.grass+1||kd===TERK.meadow+1);PLC[0]=PLC[1]=PLC[2]=0;
      for(let c=0;c<4;c++){const q=CWT[o+c];if(!q)continue;const b=mx?tmix(KB[c][TERK.grass],KB[c][TERK.meadow],mw):KB[c][kd-1];PLC[0]+=b[0]*q;PLC[1]+=b[1]*q;PLC[2]+=b[2]*q}return PLC};
    for(let fy=0;fy<HE2;fy++,(fy&7)||(yield))for(let fx=0;fx<W2;fx++){const fi=fy*W2+fx,c=plain(fi,X*r+fx,Y*r+fy);if(!c)continue;BR[fi]=c[0];BG[fi]=c[1];BB[fi]=c[2];BM[fi]=1}
    const tmp=new Float32Array(Math.max(W2,HE2)),box=(A,len,stride,start)=>{let acc=0;for(let q=-R;q<=R;q++)acc+=A[start+Math.min(len-1,Math.max(0,q))*stride];
      for(let q=0;q<len;q++){tmp[q]=acc;acc+=A[start+Math.min(len-1,q+R+1)*stride]-A[start+Math.max(0,q-R)*stride]}for(let q=0;q<len;q++)A[start+q*stride]=tmp[q]};
    // (down the columns all at once, row by row, a running sum for each column: the same box as box(A, HE2, W2, x) for every x, read
    //  in memory's order, not a whole row's stride a step)
    // The bank field is no longer read after colouring; reuse its per-job storage for the blur.
    const VB=BKF,acc=new Float64Array(W2),cl=q=>Math.min(HE2-1,Math.max(0,q))*W2,boxV=function*(A){acc.fill(0);for(let q=-R;q<=R;q++){const o=cl(q);for(let x=0;x<W2;x++)acc[x]+=A[o+x]}
      for(let y=0;y<HE2;y++,(y&7)||(yield)){const o=y*W2,a=cl(y+R+1),b=cl(y-R);for(let x=0;x<W2;x++){VB[o+x]=acc[x];acc[x]+=A[a+x]-A[b+x]}}A.set(VB.subarray(0,N2))};
    for(const A of [BR,BG,BB,BM]){for(let pass=0;pass<2;pass++){for(let y=0;y<HE2;y++,(y&7)||(yield))box(A,W2,1,y*W2);yield;yield* boxV(A);yield}}
    for(let fy=0;fy<HE2;fy++,(yield))for(let fx=0;fx<W2;fx++){const fi=fy*W2+fx,ax=X*r+fx,ay=Y*r+fy,c=plain(fi,ax,ay);if(!c)continue;
      const wx=Math.min(W2-1,Math.max(0,Math.round(fx+(wnoise2(ax/(12*k2),ay/(12*k2),578)-.5)*BL.warp*k2))),wy=Math.min(HE2-1,Math.max(0,Math.round(fy+(wnoise2(ax/(12*k2)+9,ay/(12*k2),579)-.5)*BL.warp*k2))),j=wy*W2+wx,mm=BM[j];if(!mm)continue;
      const o=fi*4;CW[o]+=(BR[j]/mm-c[0])*BL.k;CW[o+1]+=(BG[j]/mm-c[1])*BL.k;CW[o+2]+=(BB[j]/mm-c[2])*BL.k}
    yield}
  /* the small things on the ground, the lab's (its decor): tufts in the grass, flowers in the meadows, marram on the dunes, driftwood
     along the tide line, shells on the beach, the woods' fallen leaves and twigs, pebbles on scree and rock; each a px or a few, up from
     its own px (lifted with the land) */
  {const DC=T.decor,put=(fx,fy,c)=>{if(fx<0||fy<0||fx>=W2||fy>=HE2)return;const o=(fy*W2+fx)*4;CW[o]=c[0];CW[o+1]=c[1];CW[o+2]=c[2]};
    for(let fy=2;fy<HE2;fy++,(yield))for(let fx=1;fx<W2-1;fx++){const kd=KD[fy*W2+fx]-1;if(kd<0||NT[fy*W2+fx])continue;const ax=X*r+fx,ay=Y*r+fy,q=hs(ax,ay,580);if(q>.06)continue;const gx=Math.floor(ax/r),gy=Math.floor(ay/r),Q=PAL[CLG[at(gx,gy)]];
      // (the frost's: thinned under its drifts and over its snowy meadow by their shares, so no dark grass px lies on the snow, and none
      //  stops along a line)
      const fr=CLIMS[CLG[at(gx,gy)]]==='frost';if(fr&&(kd===TERK.wood||(kd===TERK.grass||kd===TERK.meadow)&&hs(ax,ay,586)<Math.max(snowDrift(ax,ay),meadowShare(ax,ay))*1.2))continue;
      if(kd===TERK.grass||kd===TERK.meadow||kd===TERK.oasis){if(q<.03){const c=tmul(Q.grass[q<.012?0:1],.72);put(fx,fy-1,c);if(q<.015)put(fx,fy-2,tmul(Q.grass[0],.62))}else if(kd===TERK.meadow&&q<.05)put(fx,fy-1,DC.flower[Math.floor(hs(ax,ay,581)*4)])}
      else if(kd===TERK.dune&&q<.05){const n=2+Math.floor(hs(ax,ay,582)*3);for(let j=1;j<=n;j++)put(fx+(j>2&&q<.025?1:0),fy-j,DC.marram[j&1])}
      else if((kd===TERK.sand||kd===TERK.wet)&&q<.0013&&WB0dw(gx,gy)*2<20){const n=3+Math.floor(hs(ax,ay,583)*4);for(let j=0;j<n;j++){put(fx+j,fy+1,tmul(Q.wet[0],.85));put(fx+j,fy,j===0||j===n-1?DC.drift[0]:DC.drift[1])}}
      else if(kd===TERK.sand&&q<.012)put(fx,fy,DC.shell);
      else if(kd===TERK.wood&&q<.03){if(q<.012){const c=DC.litter[Math.floor(hs(ax,ay,584)*3)];put(fx,fy-1,c);put(fx+1,fy-1,tmul(c,.8))}else put(fx,fy-1,tmul(Q.wood[0],.7))}
      else if((kd===TERK.scree||kd===TERK.rock)&&q<.03){put(fx,fy,Q.scree[1]);if(q<.015){put(fx,fy-1,Q.scree[0]);put(fx+1,fy,tmul(Q.scree[1],.8))}}}
    yield}
  /* the land drawn as the world lab draws it (engine/worldlab.js paint; the owner, 2026-11-15: "use the LAB version including the
     drawing"): each fine px's top lifted up the screen by its height (its stepped level, WORLD_TERRAIN.lh fine px a level: LF), column
     by column north to south, the nearer over the farther; where the next px's top lies lower, this px's south face fills down to it
     (a fall where water steps down, a stone wall under a road, rock with a ledge at every level, sand, earth with its lip); the lip
     of a step lit (snow on a high one), the foot of a face in its shade. The chunk's picture is the screen's: rows Y to Y + h of the
     view; the land south of it (HE: as far as the highest lift reaches) seen in it lifted. DEPF: each screen px's ground (its world
     row, fine, -1 none); TOP: 1 where it is a top (no prop nor grass stands on a face) */
  const LF=new Int16Array(GW*GH);for(let k=0;k<GW*GH;k++)LF[k]=Math.max(0,Math.round((Wa[k]?Lv[k]:St[k])*T.lh));
  /* (each fine px's own lift, the lab's resolution (the owner, 2026-11-15: "Why i see a lot of square edge in the game version but
     not in the lab? Is it generated using a different scales?": it was each game px's, two lab px, so every edge a stair of two):
     land's level between its game px's middles (bilinear; water beside it never pulling it down), stepped by its own share of the
     step (SW's, between); water (its colour's, WK) flat at its game px's level, or at the wet one's beside it. LFF its lift, WF wet,
     SF its step's share) */
  const LFF=new Int16Array(W2*HE2),WF=new Uint8Array(W2*HE2),SF=new Float32Array(W2*HE2),SB=T.steps.band;
  // (land's lift at fine px (jx, jy) of the map, its game px kc: for the chunk's own px and, for the shade, those beside it; LSW its step's share)
  let LSW=0;const landLift=(jx,jy,kc)=>{const u=(jx+.5)/r-.5-gx0,v=(jy+.5)/r-.5-gy0,i0=Math.max(0,Math.min(GW-2,Math.floor(u))),j0=Math.max(0,Math.min(GH-2,Math.floor(v))),fu=Math.max(0,Math.min(1,u-i0)),fv=Math.max(0,Math.min(1,v-j0)),k0=j0*GW+i0;
    const ks=[k0,k0+1,k0+GW,k0+GW+1],ws=[(1-fu)*(1-fv),fu*(1-fv),(1-fu)*fv,fu*fv];let land=-1e9;for(const q of ks)if(!Wa[q])land=Math.max(land,Lv[q]);if(land<-1e8)land=Lv[kc]+.3;
    let e=0,sw=0;for(let q=0;q<4;q++){e+=ws[q]*(Wa[ks[q]]?land:Lv[ks[q]]);sw+=ws[q]*SW[ks[q]]}
    LSW=sw;return Math.max(0,Math.round((e+(Math.floor(e/SB)*SB-e)*sw)*T.lh))};
  for(let fy=0;fy<HE2;fy++,(yield)){const gy=Y+((fy/r)|0);for(let fx=0;fx<W2;fx++){const fi=fy*W2+fx,gx=X+((fx/r)|0),kc=at(gx,gy);
    if(WK[fi]){let l=Wa[kc]?Lv[kc]:1e9;if(l>1e8){for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){const j=kc+b*GW+a;if(j>=0&&j<GW*GH&&Wa[j])l=Math.min(l,Lv[j])}if(l>1e8)l=Lv[kc]}
      // (a river's water a little under its banks (shore.lip fine px), so its dirt edge shows along it (the owner: "keep that dirt edge"))
      WF[fi]=1;LFF[fi]=Math.max(0,Math.round(l*T.lh)-(WK[fi]===2?T.shore.lip:0));continue}
    LFF[fi]=landLift(X*r+fx,Y*r+fy,kc);SF[fi]=LSW}}
  const lfAt=(jx,jy)=>{const fx=jx-X*r,fy=jy-Y*r;return fx>=0&&fy>=0&&fx<W2&&fy<HE2?LFF[fy*W2+fx]:LF[at(Math.floor(jx/r),Math.floor(jy/r))]};
  const DEPF=new Int32Array(W2*H2).fill(-1),TOP=new Uint8Array(W2*H2),lh=T.lh,SH=[],FL=[],SR=[],FR=[];
  /* (the shade of high ground on the ground beside it, WORLD_TERRAIN.cast: how far the ground toward the light stands over this px,
     past what its distance lets through, as a share of soft: 0 lit, 1 in full shade. The steps toward the light made once) */
  const CS=T.cast,ED=T.edge,CN=Math.hypot(CS.dir[0],CS.dir[1])||1,CSX=[],CSY=[];for(let d=1;d<=CS.most;d++){CSX.push(-Math.round(d*CS.dir[0]/CN));CSY.push(-Math.round(d*CS.dir[1]/CN))}
  // (a fine px's lift, in the chunk or beside it (water's its level), and whether it is water)
  const gk=(jx,jy)=>at(Math.max(gx0,Math.min(gx0+GW-1,Math.floor(jx/r))),Math.max(gy0,Math.min(gy0+GH-1,Math.floor(jy/r)))),inF=(fx,fy)=>fx>=0&&fy>=0&&fx<W2&&fy<HE2;
  const hAt=(fx,fy)=>{if(inF(fx,fy))return LFF[fy*W2+fx];const jx=X*r+fx,jy=Y*r+fy,kc=gk(jx,jy);return Wa[kc]?Math.max(0,Math.round(Lv[kc]*T.lh)):landLift(jx,jy,kc)},wAt=(fx,fy)=>inF(fx,fy)?WF[fy*W2+fx]:Wa[gk(X*r+fx,Y*r+fy)];
  const castAt=(fx,fy,L)=>{let b=0;for(let d=0;d<CS.most;d++){const h=hAt(fx+CSX[d],fy+CSY[d])-L-(d+1)/CS.len;if(h>b)b=h}return b>=CS.soft?1:b/CS.soft};
  // (every px's, then evened over the px within even of it: a px's lift is a whole number, so on a slope under a shade's edge one
  //  px was shaded and the next not, and every low step threw a line of its own: a stipple; CAST the evened share)
  //  (reckoned even px past the chunk each way, so the evening at its edge is the next chunk's too: C0 its window, -1 water)
  const CAST=new Float32Array(W2*HE2);if(CS.on){const B=CS.even,CW0=W2+2*B,CH0=HE2+2*B,C0=new Float32Array(CW0*CH0);
    // (a px all of whose way to the light lies in the chunk: read straight off its lifts, the common case)
    const OFF=CSX.map((dx,d)=>CSY[d]*W2+dx),mx=-CSX[CS.most-1],my=-CSY[CS.most-1],soft=CS.soft,len=CS.len,most=CS.most;
    for(let y=0;y<CH0;y++,(y&15)||(yield))for(let x=0;x<CW0;x++){const fx=x-B,fy=y-B;
      if(fx>=mx&&fy>=my&&fx<W2&&fy<HE2){const fi=fy*W2+fx;if(WF[fi]){C0[y*CW0+x]=-1;continue}const L=LFF[fi];let b=0;for(let d=0;d<most;d++){const h=LFF[fi+OFF[d]]-L-(d+1)/len;if(h>b)b=h}C0[y*CW0+x]=b>=soft?1:b/soft}
      else C0[y*CW0+x]=wAt(fx,fy)?-1:castAt(fx,fy,hAt(fx,fy))}
    for(let fy=0;fy<HE2;fy++,(fy&31)||(yield))for(let fx=0;fx<W2;fx++){let a=0,n=0;for(let j=0;j<=2*B;j++)for(let i=0;i<=2*B;i++){const c=C0[(fy+j)*CW0+fx+i];if(c>=0){a+=c;n++}}CAST[fy*W2+fx]=n?a/n:0}}
  for(let fx=0;fx<W2;fx++){const x=(fx/r)|0,gx=X+x;let first=-1;
    for(let fy=0;fy<HE2;fy++){const y=(fy/r)|0,gy=Y+y,k=at(gx,gy),fi=fy*W2+fx,L=LFF[fi],wt=WF[fi],sy=fy-L,ci=fi*4;
      if(sy>=0&&sy<H2){const o=(sy*W2+fx)*4;let s=1;const fp=fy>0?fi-W2:fi,fq=fy>1?fi-2*W2:fi;
        if(LFF[fp]>L+3&&!wt)s=ED.foot;else if(LFF[fq]>L+3&&!wt)s=ED.foot2;
        // (an edge where the ground falls away north, west or east, its face unseen from the south (the owner, 2026-11-15: "make an edge
        //  for the south ankle that we cannot see"): its crest's own px darkened)
        else if(!wt){const RM=T.rim,low=q=>q!==fi&&LFF[q]<L-RM.drop&&!WF[q],in2=v=>1-(1-v)*RM.soft;if(low(fp))s=RM.north;else{const fw=fx>0?fi-1:fi,fe=fx<W2-1?fi+1:fi;if(low(fw)||low(fe))s=RM.side;
          // (the px inside the crest's: darkened by soft of it, so the edge is two px of line, not one)
          //  (only behind a crest: its neighbour level with it, the one past that fallen away from the neighbour; a steady slope has none)
          else{const crest=(a,b)=>!WF[a]&&!WF[b]&&Math.abs(LFF[a]-L)<=1&&LFF[b]<LFF[a]-RM.drop;if(fy>1&&crest(fp,fq))s=in2(RM.north);else if(fx>1&&crest(fi-1,fi-2)||fx<W2-2&&crest(fi+1,fi+2))s=in2(RM.side)}}}
        // (high ground's shade on it, the darker of it and what it has)
        if(CS.on&&!wt){const c=CAST[fi];if(c>0)s=s<1?s*(1-CS.dark*c*.5):1-CS.dark*c}// (a px shaded already, a foot or a crest: half of it more)
        O[o]=CW[ci]*s;O[o+1]=CW[ci+1]*s;O[o+2]=CW[ci+2]*s;O[o+3]=255;DEPF[sy*W2+fx]=fy;TOP[sy*W2+fx]=1;if(first<0)first=sy;
        const wk=WK[fy*W2+fx];if((wk===1||wk===2&&hs(fx+X*r,fy,547)<T.water.bankFoam)&&(fx>0&&!WK[fy*W2+fx-1]||fx<W2-1&&!WK[fy*W2+fx+1]||fy>0&&!WK[(fy-1)*W2+fx]||fy<HE2-1&&!WK[(fy+1)*W2+fx])){SH.push(fx,sy,(wnoise2((fx+X*r)/14,fy/14,540)*1900)|0);SR.push(fy)}if(wk===2&&WL[fy*W2+fx]){FL.push(fx,sy,Math.round(WA[fy*W2+fx])%30000,WL[fy*W2+fx],WS[fy*W2+fx]);FR.push(fy)}else if(wk===3){FL.push(fx,sy,-2,(hs(fx+X*r,fy,543)*100)|0,0);FR.push(fy)}}
      if(fy+1>=HE2)continue;const fN=fi+W2,kN=at(gx,Y+(((fy+1)/r)|0)),LN=LFF[fN],syN=fy+1-LN;if(syN<=sy+1)continue;
      // (the lip, lit; snow on a high one; a face within a road's wall px dressed stone (its cut or fill), never one falling to water: no
      //  masonry on a river's bank where no bridge stands (the owner, 2026-11-18: "Why there's a human made brick when there's no bridge?"))
      const wet=wt,wetB=WF[fN],n=syN-sy-1,ti=tix(gx,gy),t=tiles[ti],Q=PAL[CLG[k]],road=DG.S[k]<shG,wall=DG.S[k]<WORLD_WAYS.road.wall*WAY_LP&&!WY.RB[DG.Q[k]]&&!wetB,snowy=Lv[k]>=T.snow-1,FC=T.face,lvF=L/lh,rW=road||RG.S[k]<bankG+2||WK[fN]===2?0:Math.max(sst(n,FC.rockN[0]*lh,FC.rockN[1]*lh),sst(Math.hypot(Gx[k],Gy[k]),T.steepG*FC.steep[0],T.steepG*FC.steep[1]),sst(lvF,T.rock-1.6,T.rock-.6)),sW=road?0:sst(lvF,FC.sand[1],FC.sand[0]),rocky=rW>.5,sand=!rocky&&sW>.5;
      if(sy>=0&&sy<H2&&!wet&&!(n<=3&&SF[fi]<.5&&SF[fN]<.5)){const o=(sy*W2+fx)*4;if(snowy){O[o]=242;O[o+1]=246;O[o+2]=252}else{const lip=n<=FC.low?ED.lipLow:ED.lip;O[o]=Math.min(255,O[o]*lip);O[o+1]=Math.min(255,O[o+1]*lip);O[o+2]=Math.min(255,O[o+2]*lip);
        // (the px behind the lip lit a little too: its own top, if it is one, and not the foot of a step above)
        const fb=fy>0&&n>FC.low?fi-W2:-1,sb=fb<0?-1:fy-1-LFF[fb];if(fb>=0&&!WF[fb]&&sb>=0&&sb<H2&&sb<sy&&DEPF[sb*W2+fx]===fy-1&&TOP[sb*W2+fx]){const ob=(sb*W2+fx)*4;O[ob]=Math.min(255,O[ob]*ED.lip2);O[ob+1]=Math.min(255,O[ob+1]*ED.lip2);O[ob+2]=Math.min(255,O[ob+2]*ED.lip2)}}}
      // (a small drop on smooth ground or along water: no face, the lab's way: this top shading into the next)
      // (nor a fall where either water is a rapids' (two rivers met, a steep reach): its water shades down into the next, white streaks on it)
      if(n<=3&&(SF[fi]<.5&&SF[fN]<.5&&!(wetB&&!wet&&WK[fN]===2)||wet&&wetB)||wet&&wetB&&(rapidAt(k)||rapidAt(kN))){const ci2=((fy+1)*W2+fx)*4;for(let dz=1;dz<=n;dz++){const yy=sy+dz;if(yy<0||yy>=H2)continue;const f=dz/(n+1),o=(yy*W2+fx)*4;
          // (in the shade both tops are in: unshaded, these px between them were bright dots all through a shade)
          const ks=CS.on&&!wet?1-CS.dark*(CAST[fi]+(CAST[fN]-CAST[fi])*f):1;
          O[o]=(CW[ci]+(CW[ci2]-CW[ci])*f)*ks;O[o+1]=(CW[ci+1]+(CW[ci2+1]-CW[ci+1])*f)*ks;O[o+2]=(CW[ci+2]+(CW[ci2+2]-CW[ci+2])*f)*ks;O[o+3]=255;DEPF[yy*W2+fx]=fy;TOP[yy*W2+fx]=1}continue}
      const col=faceCol(X*r+fx,Y*r+fy,n,rW);if(T.face.log)(rec.faceLog||(rec.faceLog=[])).push(fx,sy,n,col.ov,wall?1:wet&&wetB?2:0);// (each face column: x, top, height, its grass's overhang, 1 a wall, 2 a fall: tests/cliffface.js only)
      for(let dz=1;dz<=n;dz++){const yy=sy+dz;if(yy<0)continue;if(yy>=H2)break;const f=dz/Math.max(1,n),zh=L-dz,nz=hs(gx*r+fx%r,fy+dz,331),afx=X*r+fx;let c;
        if(wet&&wetB){if(dz===1)(rec.falls||(rec.falls=[])).push(X+fx/r,Y+fy/r,n,SEAK[k]&&SEAK[kN]?2:SEAK[k]||SEAK[kN]?1:0);// (each fall's column, game px, its drop (fine px), 1 beside still water, 2 over it: tests/waterfalls.js)
          const q=hs(afx,0,332);c=dz>=n-1?Q.foam:Q.fall[q<.35?0:q<.75?1:2];if(nz<.03)c=Q.foam;if(yy>=0&&yy<H2&&dz<n-1){FL.push(fx,yy,-1,(hs(afx,0,542)*20)|0,0);FR.push(fy)}}
        else if(wall){if(dz===1){rec.walls=(rec.walls||0)+1;if(wetB)rec.wallWet=(rec.wallWet||0)+1}// (counted: a chunk's masonry faces, none down to water, tests/bridgeroads.js)
          const row=Math.floor(dz/3),off=(row&1)*3;c=dz%3===0||(afx+off)%6===0?WAY_COL.stone[2]:WAY_COL.stone[hs(Math.floor((afx+off)/6),row,333)<.5?0:1]}
        else c=faceTexel(Q,CW,ci,afx,Y*r+fy,dz,n,zh,f,rW,sW,snowy,wetB,col);
        const o=(yy*W2+fx)*4;O[o]=c[0];O[o+1]=c[1];O[o+2]=c[2];O[o+3]=255;DEPF[yy*W2+fx]=fy;TOP[yy*W2+fx]=0}}
    // (above the first: the map's north edge lifted away, its ground carried up)
    if(first>0){const o0=(first*W2+fx)*4;for(let yy=0;yy<first;yy++){const o=(yy*W2+fx)*4;O[o]=O[o0];O[o+1]=O[o0+1];O[o+2]=O[o0+2];O[o+3]=255}}
    if(!(fx&7))yield}
  // (the bridges are a layer of their own over it, the land whole under them: worldways.js bridgeEnts)
  rec.fcv=mkcv(W2,H2);rec.fcv.getContext('2d').putImageData(out,0,0);rec.fr=r;
  // (the water that moves (the lab's): the shore's px the foam rides (x, y on the picture, a phase), the rivers' px (x, y, how far
  //  along, a phase; along -1 a fall's))
  // (only where its px still shows the water it was found on: a south bank lifted higher over it later, or a face, drew land there
  //  (DEPF: each picture px's last row), so no current or foam floats on the land in front (the owner, 2026-11-18: "The water lines
  //  sometimes float on the land"); rec.flowCut, rec.shoreCut: how many were let go, tests/waterlines.js)
  {const keep=(A,R,n)=>{const o=[];let cut=0;for(let k=0,j=0;k<A.length;k+=n,j++){if(DEPF[A[k+1]*W2+A[k]]===R[j])for(let q=0;q<n;q++)o.push(A[k+q]);else cut++}return [o,cut]};
   const [s2,sc]=keep(SH,SR,3),[f2,fc]=keep(FL,FR,5);rec.shore=Int16Array.from(s2);rec.flow=Int16Array.from(f2);rec.shoreCut=sc;rec.flowCut=fc}
  // (each game px drawn as water or not (its fine px's middle): what a man in water is drawn by, so none wades on the drawn bank)
  {const WE=rec.wet=new Uint8Array(w*h);for(let y=0;y<h;y++,(y&7)||(yield))for(let x=0;x<w;x++){const f=(y*r+(r>>1))*W2+x*r+(r>>1);WE[y*w+x]=WF[f]?WK[f]||1:0}
    // (each water px's distance to the drawn land, game px (3 a step, 4 aslant, then /3; the chunk's edge not land), for how deep a man
    //  there stands: drawnDepth)
    const SD=rec.shd=new Uint8Array(w*h),D=new Uint16Array(w*h);for(let k=0;k<w*h;k++)D[k]=WE[k]?765:0;
    for(let y=0;y<h;y++,(y&7)||(yield))for(let x=0;x<w;x++){const k=y*w+x;if(!D[k])continue;let v=D[k];if(x>0)v=Math.min(v,D[k-1]+3);if(y>0){v=Math.min(v,D[k-w]+3);if(x>0)v=Math.min(v,D[k-w-1]+4);if(x<w-1)v=Math.min(v,D[k-w+1]+4)}D[k]=v}
    for(let y=h-1;y>=0;y--,(y&7)||(yield))for(let x=w-1;x>=0;x--){const k=y*w+x;if(!D[k])continue;let v=D[k];if(x<w-1)v=Math.min(v,D[k+1]+3);if(y<h-1){v=Math.min(v,D[k+w]+3);if(x<w-1)v=Math.min(v,D[k+w+1]+4);if(x>0)v=Math.min(v,D[k+w-1]+4)}D[k]=v}
    for(let k=0;k<w*h;k++){if(!(k&4095))yield;SD[k]=Math.min(255,Math.round(D[k]/3))}}
  // (what the view reads of it: each game px's lift (fine px) on the chunk's ground, and each screen game px's ground row, game px)
  {const LI=rec.lift=new Int16Array(w*h),DE=rec.dep=new Int16Array(w*h).fill(-1);for(let y=0;y<h;y++,(y&7)||(yield))for(let x=0;x<w;x++){LI[y*w+x]=LFF[(y*r+(r>>1))*W2+x*r+(r>>1)];const d=DEPF[(y*r)*W2+x*r];DE[y*w+x]=d<0?-1:Y+((d/r)|0)}}
  const vis=(jx,jy)=>{const L=lfAt(jx,jy),sy=jy-Y*r-L,sx=jx-X*r;return sy<0?-2:sy>=H2||sx<0||sx>=W2?-3:DEPF[sy*W2+sx]===jy-Y*r&&TOP[sy*W2+sx]?sy:-1};
  yield* terrainProps(rec,P,F,G,KP,X,Y,w,h,x0,y0,ww,r,vis,Lv,St,at,{RF,DF,seaT,seaAt,dw:(gx,gy)=>{const q=eq(gx,gy);return q>=0&&q<EW*EH?DW[q]:99},bankF,LF,lfAt,DEPF,W2,H2,PL})}

