'use strict';
/* ---------- the world map's terrain at the scene's finer resolution (doc/OPEN_WORLD_DESIGN.md phase 1 step 2 and phase 2; the owner,
   2026-11-15: "go with all ... adding height, sea level that labs can do, and migrate them into the world generator"): the world
   lab's ground (engine/worldlab.js) on the world's own tiles, climates and relief (worldgen.js reliefOf, the map's lv), a chunk at a
   time (worldart.js paintSteps, when a chunk is painted fine: terrainChunk). Everything stands where the map says it does: each px
   shows its own place's ground; where the land steps down (stepped where it is steep: WORLD_TERRAIN.steps) the face of that step
   (earth, or rock with a ledge at every level, snow on a high lip; a fall where water steps down) hangs over the strip south of
   the edge, WORLD_TERRAIN.lh px a level, as the lab's terraces look; gentle ground is shaded by its slope, not stepped. The sea's
   water by its depth under the sea's level, its bed showing in the shallows; a river's murkier; the frost's shallows frozen. The
   shore's wet sand, beach and dunes; a river's muddy bank; rock and scree, then snow, up the heights. What lies over the ground
   (roads, yards, fords, trampled patches, the passes over it: bridges and the like) is the game's own painting, its px r x r ---------- */

// the lab's grounds by climate (its COL and CLIMATE_COL; the battle map's PX.GROUND_PAL where it has them), made once
let TPAL=null;
function terrainPal(){if(TPAL)return TPAL;const GP=PX.GROUND_PAL,hx=c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)],gp=(c,k)=>GP[c][k].map(hx);
  const base={grass:gp('grass','base'),meadow:[[92,138,60],[108,152,68],[126,166,80]],wood:[[52,84,40],[60,94,44],[70,104,50]],sand:[[222,204,150],[232,216,166],[240,226,180]],
    wet:[[188,168,120],[198,178,128]],dune:[[204,190,128],[180,176,112]],rock:GP.grass.rock.c.map(hx),snow:[[226,232,240],[240,244,250],[250,252,255]],face:gp('grass','face'),
    bank:[[120,98,66],[98,80,56],[78,64,46]],lip:[70,104,48],sea:[[150,212,204],[90,170,190],[52,118,170],[30,72,128]],bed:[[214,196,146],[196,178,128]],
    river:[[150,196,184],[116,160,150],[90,130,124],[78,114,112]],pebble:[[150,140,118],[122,114,98],[170,160,136],[104,98,86]],mud:[[104,96,62],[86,80,52]],
    scree:[[150,148,138],[118,116,110]],foam:[236,244,246],fall:[[236,244,248],[182,216,232],[134,180,208]],cool:[60,84,64],ice:[[198,222,234],[184,212,228],[214,234,242]]};
  const over={grass:{},
    desert:{grass:[[214,184,128],[224,196,140],[204,174,120]],meadow:[[196,152,104],[206,164,114],[186,142,96]],wood:[[188,160,108],[176,148,98],[198,170,116]],
      rock:GP.desert.rock.c.map(hx),face:gp('desert','face'),scree:[[184,138,98],[154,110,78]],bank:[[156,120,78],[132,98,62],[106,78,52]],lip:[200,176,122],
      sea:[[130,214,206],[74,180,194],[46,126,170],[28,80,132]],river:[[146,200,190],[98,160,164],[74,130,140],[56,104,112]],cool:[176,124,84]},
    frost:{grass:[[138,146,112],[152,158,122],[126,134,104]],meadow:[[222,230,240],[236,242,250],[208,218,232]],wood:[[214,222,234],[228,236,246],[198,208,224]],
      sand:[[176,176,168],[190,190,182],[160,160,154]],wet:[[140,142,140],[152,154,152]],dune:[[214,220,228],[196,204,214]],rock:GP.frost.rock.c.map(hx),face:gp('frost','face'),
      scree:[[160,166,178],[126,132,146]],bank:[[112,108,100],[94,90,84],[76,72,68]],lip:[226,232,242],sea:[[150,186,196],[100,146,170],[64,100,138],[38,64,98]],
      bed:[[150,150,144],[128,128,124]],river:[[150,182,190],[110,146,158],[84,118,134],[70,100,118]],cool:[196,206,226]},
    swamp:{grass:[[76,96,52],[88,108,58],[68,88,46]],meadow:[[92,82,52],[104,92,58],[82,74,46]],wood:[[52,72,40],[60,82,44],[46,64,36]],
      sand:[[150,140,110],[162,152,120],[140,130,100]],wet:[[118,110,86],[128,120,94]],dune:[[140,140,96],[120,124,80]],face:gp('swamp','face'),rock:GP.swamp.rock.c.map(hx),
      sea:[[126,170,150],[86,136,132],[56,100,116],[36,70,92]],river:[[104,112,76],[84,94,62],[66,76,50],[54,62,42]],bank:[[86,74,50],[72,62,42],[58,50,36]],lip:[72,92,46],
      mud:[[78,70,46],[64,58,38]],cool:[56,74,58]}};
  // (one water: a river's colours the open water's by depth, water.murk of its own kept, so a river, a lake, a pool and the sea are one
  //  water (the owner, 2026-11-18: "make river and lake, ponds colors and characteristics blend"))
  TPAL=CLIMS.map(c=>{const Q=Object.assign({},base,over[c]||{}),M=WORLD_TERRAIN.water.murk;Q.river=Q.sea.map((v,i)=>tmix(v,Q.river[i],M));return Q});return TPAL}

// (how much of a wood the ground at game px (gx, gy) is, by the tiles round it (land: the plan's land kinds, worldways.js) seen through a
// warp: a wood's edge ragged and soft, never a tile's square; over .5 its floor and its trees)
function terWood(land,gx,gy){const wu=(gx+(wnoise2(gx/12,gy/12,551)-.5)*16-8)/16,wv=(gy+(wnoise2(gx/12+9,gy/12,552)-.5)*16-8)/16,wx=Math.floor(wu),wy=Math.floor(wv),au=wu-wx,av=wv-wy,
    isW=(a,b)=>land[Math.max(0,Math.min(MH-1,b))*MW+Math.max(0,Math.min(MW-1,a))]===T_FOREST?1:0;
  return (isW(wx,wy)*(1-au)+isW(wx+1,wy)*au)*(1-av)+(isW(wx,wy+1)*(1-au)+isW(wx+1,wy+1)*au)*av}
// (the land's kinds, by what they show)
const TERK={water:0,wet:1,sand:2,dune:3,grass:4,meadow:5,wood:6,rock:7,scree:8,snow:9,bank:10,oasis:11};
let TER_K=0,TER_MW=-1,TER_CAVE=0;// (the kind terLand last chose, and its meadow's share on open land: -1 none; the cave's rock's share at the px it paints: caveShare)
const tmix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],tmul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
/* a land face's look (the owner, 2026-11-19: "please fix that straight line steep hill": a tall bank came out as even vertical bars,
   each game px column a face of its own kind, earth or sand by its level alone, flat down its height): WORLD_TERRAIN.face. Its
   kind by smooth weights (rW rock: a tall face, a steep slope, high land; sW sand: low land, both by the fine px's own lift), each
   texel picking by a blotchy noise (blot, mix), so where kinds meet they mottle, never stripe. Earth: the grass hanging over its lip
   (over), soil horizons wavering along it, a few roots and pebbles, darker down; rock: strata of uneven blocks (band, block), their
   bedding cracks broken, a lit ledge on each, joints here and there, snow on the ledges up high, scree at its foot; sand soft; all
   shaded by noise at three scales; a foot at water dark and wet, foam here and there; a low face (low fine px or less) faint */
const sst=(x,a,b)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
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
// (a tone of a palette by patches a few px across, a little grain within: the lab's pick)
const tpick=(L3,x,y,s)=>L3[Math.min(L3.length-1,Math.floor((wnoise2(x/5,y/5,s)*.8+hs(x,y,s+1)*.2)*L3.length))];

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

/* the land's nature on the chunk (the world lab's: engine/worldflora.js, WORLD_FLORA): on a grid of step fine px, each cell's
   thing by its ground and climate: trees in the woods (their kind by where they stand: lowland, waterside, hills, mountain, a
   village's), bushes, logs, stumps, ferns and mushrooms under them; trees, bushes, boulders, stones, flowers (agaves and bones in
   the desert) on open ground and hills; boulders and stones up the mountains; cattails on the banks. None on water, a road, a lot, a
   ford, what the game painted over the ground or a face. rec.props: {x, y (its foot, game px), s (its picture, fine px), ax, ay,
   low (flat: no cover)}, sorted by y; rec.grass: the clumps (fine px, kind, variant), sorted by y */
function* terrainProps(rec,P,F,G,KP,X,Y,w,h,x0,y0,ww,r,vis,Lv,St,at,WB){
  const LAND=waysOf(P).land,FL=PX.flora,WF=WORLD_FLORA,st=WF.step,out=[],GX=[],GY=[],GT=[],GV=[],W2=w*r,H2=h*r,near=(gx,gy,d,f)=>{for(let b=-d;b<=d;b++)for(let a=-d;a<=d;a++){const u=(gx>>4)+a,v=(gy>>4)+b;if(u>=0&&v>=0&&u<MW&&v<MH&&f(v*MW+u,u,v))return true}return false};
  // (how much of a lot the ground at game px (gx, gy) is: its tiles' share, a B-spline over them read at a place warped
  //  over.warp game px: the grass's clumps thin out over it, never stopping along a lot's tile edge)
  const occ1=(u,v)=>typeof occAt==='function'&&occAt(Math.max(0,Math.min(MW-1,u)),Math.max(0,Math.min(MH-1,v)))>0?1:0,occSoft=(gx,gy)=>{const W=WORLD_TERRAIN.over.warp,wx=gx+(wnoise2(gx/20,gy/20,591)-.5)*2*W,wy=gy+(wnoise2(gx/20,gy/20,592)-.5)*2*W,u=(wx-8)/16,v=(wy-8)/16,a=Math.floor(u),b=Math.floor(v),bx=labBS(u-a),by=labBS(v-b);
    let o=0;for(let q=0;q<4;q++)for(let p=0;p<4;p++)o+=bx[p]*by[q]*occ1(a+p-1,b+q-1);return o};
  // (a field's plot (a lot's tile outside its own box): no grass over its crop at all, its edge ragged by its own painter: worldart.js farmPlot)
  const plot1=(u,v)=>{const l=typeof lotOf==='function'?lotOf(u,v):null;return !!l&&(u<l.x||u>=l.x+l.n||v<l.y||v>=l.y+l.n)};
  const ok=(gx,gy,fx,fy,soft)=>{const fo=((gy-Y)*w+gx-X)*4,go=((gy-y0)*ww+gx-x0)*4,ti=(gy>>4)*MW+(gx>>4),fi=(fy-Y*r)*W2+fx-X*r;if(WB.seaAt(gx,gy)||WB.RF.S[fi]<2*r||WB.DF.S[fi]<3*r||WB.PL[fi]||plot1(gx>>4,gy>>4))return false;
    if(F[fo]!==G[go]||F[fo+1]!==G[go+1]||F[fo+2]!==G[go+2])return false;if(vis(fx,fy)===-1)return false;if(soft?hs(fx,fy,589)<occSoft(gx,gy)*1.15:typeof occAt==='function'&&occAt(gx>>4,gy>>4)>0)return false;
    return true};
  // (a prop's picture cut where the ground in front of it is drawn over it: a ridge nearer hides what stands behind it, as the lab's
  //  occluded; within this chunk's picture)
  const cutPic=(o,jx,jy)=>{const L=WB.lfAt(jx,jy),img=o.img,w0=img.width,h0=img.height,sx0=jx-o.ax-X*r,sy0=jy-L-o.ay-Y*r,D=WB.DEPF,W2=WB.W2,lim=jy-Y*r+r;let any=false;
    for(let y=Math.max(0,sy0);y<Math.min(WB.H2,sy0+h0)&&!any;y++)for(let x=Math.max(0,sx0);x<Math.min(W2,sx0+w0);x++)if(D[y*W2+x]>lim){any=true;break}
    if(!any)return img;const c=mkcv(w0,h0),g=c.getContext('2d');g.drawImage(img,0,0);const d=g.getImageData(0,0,w0,h0),A=d.data;
    for(let y=0;y<h0;y++){const yy=sy0+y;if(yy<0||yy>=WB.H2)continue;for(let x=0;x<w0;x++){const xx=sx0+x;if(xx>=0&&xx<W2&&D[yy*W2+xx]>lim)A[(y*w0+x)*4+3]=0}}g.putImageData(d,0,0);return c};
  const pickOf=(mix,h)=>{let tot=0,sp=null;for(const q in mix)tot+=mix[q];let q=h*tot;for(const k in mix){sp=k;if((q-=mix[k])<0)break}return sp};
  const CVp=caveRocks(X,Y,w,h);
  // Another suspended chunk can change the shared sprite material between steps.
  const look=cl=>{const L=WF.look[cl];if(FL.look!==L)FL.look=L;FL.cap=L.snow};let propWork=0;
  for(let fy=Y*r+2;fy<(Y+h)*r;fy+=st){for(let fx=X*r+2;fx<(X+w)*r;fx+=st){if(!(propWork++&7))yield;const jx=Math.round(fx+(hs(fx,fy,401)-.5)*st),jy=Math.round(fy+(hs(fx,fy,402)-.5)*st);
      if(jx<X*r||jy<Y*r||jx>=(X+w)*r||jy>=(Y+h)*r)continue;const gx=Math.floor(jx/r),gy=Math.floor(jy/r);if(!ok(gx,gy,jx,jy))continue;
      const ti=(gy>>4)*MW+(gx>>4),t=tiles[ti],cl=CLIMS[terClimate(gx,gy)],C=WF.chance[cl],v=Math.floor(hs(fx,fy,403)*8),q0=hs(fx,fy,404),e=Lv[at(gx,gy)];
      // (the hills' and mountains' trees by the land's height (and a little noise), not by the tile's kind: no edge along the tiles)
      const eh=e+(wnoise2(gx/30,gy/30,604)-.5)*1.6,mix=WF.trees[cl],zone=t===T_MOUNT||eh>=WORLD_TERRAIN.rock-1?'mountain':eh>=GEN_RELIEF.hill[1]-2?'hills':near(gx,gy,1,i=>(WM.river[i]&3)&&tiles[i]===T_WATER)?'waterside':near(gx,gy,2,(i,u,v)=>typeof occAt==='function'&&occAt(u,v)>0)?'village':'lowland';
      const put=(o,kind,low)=>{if(o)out.push({x:jx/r,y:jy/r,s:cutPic(o,jx,jy),ax:o.ax,ay:o.ay,kind,low:!!low})};
      look(cl);let q=q0;
      // (the swamp's pools, the lab's: lily pads on them, reeds round their edges)
      {const fi=(jy-Y*r)*W2+jx-X*r,PO=C.pool;if(PO&&[4,-4,4*W2,-4*W2].some(o=>WB.PL[fi+o])&&(q-=PO.reeds)<0){put(FL.cattailPic(v),'reeds');continue}}
      if(terWood(LAND,gx,gy)>.5){if(CVp.length&&caveShare(CVp,gx,gy)>CAVE_ROCK.bare)continue;if((q-=C.woods*.4)<0){put(FL.treePic(pickOf(mix[zone],hs(fx,fy,405)),v%6,hs(fx,fy,406)<.15?0:hs(fx,fy,407)<.1?2:1,cl==='frost'||e>=WORLD_TERRAIN.snow-3),'tree');continue}
        const W2c=C.woods2;if(W2c.bush&&(q-=W2c.bush)<0){put(FL.bushPic(v,FL.look.bush==='oak'?(v&1?'dark':'oak'):FL.look.bush),'bush');continue}if(W2c.log&&(q-=W2c.log)<0){put(FL.logPic(10+v,v),'log',true);continue}
        if(W2c.stump&&(q-=W2c.stump)<0){put(FL.stumpPic(v),'stump',true);continue}if(W2c.fern&&(q-=W2c.fern)<0){put(FL.fernPic(v),'fern',true);continue}
        if(W2c.mushroom&&(q-=W2c.mushroom)<0){put(FL.mushroomPic(v),'mushroom',true);continue}if(W2c.agave&&(q-=W2c.agave)<0){put(FL.agavePic(v),'agave',true);continue}}
      else{const Z=t===T_MOUNT?C.mountain:t===T_HILL?C.hills:C.open;
        if(CVp.length){const cs=caveShare(CVp,gx,gy);if(cs>0){if((q-=cs*CAVE_ROCK.boulder)<0){put(FL.boulderPic(v,11+(v%4)*3,FL.look.moss),'rock');continue}if((q-=cs*CAVE_ROCK.stone)<0){put(FL.stonePic(3+(v%4),v),'stone',true);continue}if(cs>CAVE_ROCK.bare)continue}}// (round a cave's mouth: boulders and stones, no trees at its heart)
        if(Z.tree&&(q-=Z.tree)<0){put(FL.treePic(pickOf(mix[zone],hs(fx,fy,405)),v%6,hs(fx,fy,406)<.4?0:1,cl==='frost'||e>=WORLD_TERRAIN.snow-3),'tree');continue}
        if(Z.bush&&(q-=Z.bush)<0){put(FL.bushPic(v,FL.look.bush==='oak'?(v&1?'oak':'birch'):FL.look.bush),'bush');continue}
        if(Z.boulder&&(q-=Z.boulder)<0){put(FL.boulderPic(v,11+(v%4)*3,FL.look.moss),'rock');continue}if(Z.stone&&(q-=Z.stone)<0){put(FL.stonePic(3+(v%4),v),'stone',true);continue}
        if(Z.flowers&&(q-=Z.flowers)<0){put(FL.flowersPic(v+Math.floor(hs(fx,fy,408)*3)*8),'flowers',true);continue}if(Z.agave&&(q-=Z.agave)<0){put(FL.agavePic(v),'agave',true);continue}
        if(Z.bones&&(q-=Z.bones)<0){put(FL.bonesPic(v),'bones',true);continue}
        const rb=WB.RF.S[(jy-Y*r)*W2+jx-X*r];if(rb<WB.bankF*1.5&&C.bank.cattail&&(q-=C.bank.cattail)<0){put(FL.cattailPic(v),'reeds');continue}}}
  }
  // (lily pads on the swamp's pools, flat on the water)
  for(let fy=Y*r+2;fy<(Y+h)*r;fy+=st)for(let fx=X*r+2;fx<(X+w)*r;fx+=st){const jx=Math.round(fx+(hs(fx,fy,416)-.5)*st),jy=Math.round(fy+(hs(fx,fy,417)-.5)*st);
    if(jx<X*r||jy<Y*r||jx>=(X+w)*r||jy>=(Y+h)*r||!WB.PL[(jy-Y*r)*W2+jx-X*r]||vis(jx,jy)===-1)continue;const PO=WF.chance[CLIMS[terClimate(jx/r|0,jy/r|0)]].pool;
    if(PO&&hs(fx,fy,418)<PO.lily){const o=FL.lilyPic(Math.floor(hs(fx,fy,419)*8));out.push({x:jx/r,y:jy/r,s:o.img,ax:o.ax,ay:o.ay,kind:'lily',low:true})}}
  FL.cap=false;
  // (a flat thing (low) whose picture lies within the chunk, at its lift as the view reads it (rec.lift), is laid into the chunk's
  //  fine picture once (bake: its px there), not drawn each frame among what stands (terrainEnts): cheaper on a phone)
  for(const p of out){if(!p.low)continue;const gx=Math.floor(p.x)-X,gy=Math.floor(p.y)-Y,L=gx>=0&&gy>=0&&gx<w&&gy<h?rec.lift[gy*w+gx]:0,bx=Math.round(p.x*r)-p.ax-X*r,by=Math.round(p.y*r)-p.ay-Y*r-L;
    if(bx>=0&&by>=0&&bx+p.s.width<=W2&&by+p.s.height<=H2)p.bake=[bx,by]}
  // (the ground trodden bare just south of a prop's foot, the lab's (makeGrass): a strip as deep as a clump is tall, as wide as the
  //  prop's lowest rows and 4 px more each side, where a clump would stand over its foot; a flat one laid into the ground the same)
  const BW2=W2,BH2=h*r,BARE=new Uint8Array(BW2*BH2);
  for(const p of out){if(p.low&&!p.bake)continue;const im=p.s;if(!im.foot){let a=1e9,b=-1;try{const y0=Math.max(0,im.height-FL.GH),d=im.getContext('2d').getImageData(0,y0,im.width,im.height-y0).data;
        for(let k=3;k<d.length;k+=4)if(d[k]===255){const x=(k>>2)%im.width;if(x<a)a=x;if(x>b)b=x}}catch(e){}im.foot=[a,b]}
    if(im.foot[1]<0)continue;const jx=Math.round(p.x*r)-X*r,jy=Math.round(p.y*r)-Y*r,xa=Math.max(0,jx-p.ax+im.foot[0]-4),xb=Math.min(BW2-1,jx-p.ax+im.foot[1]+4);
    for(let y=Math.max(0,jy+1);y<=Math.min(BH2-1,jy+FL.GH);y++)BARE.fill(1,y*BW2+xa,y*BW2+xb+1)}
  // (the grass's clumps: on a grid of its step, by the ground's kind (open, meadow, woods, dunes) and climate, thicker in patches,
//  thinning out on a cave's rocky ground (none at its heart: caveShare))
  const GS=WF.grass,KI=FL.GRASS_KINDS;
  for(let fy=Y*r+1;fy<(Y+h)*r;fy+=GS.step){for(let fx=X*r+1;fx<(X+w)*r;fx+=GS.step){const jx=Math.round(fx+(hs(fx,fy,411)-.5)*GS.step),jy=Math.round(fy+(hs(fx,fy,412)-.5)*GS.step);
      if(jx<X*r||jy<Y*r||jx>=(X+w)*r||jy>=(Y+h)*r||BARE[(jy-Y*r)*BW2+jx-X*r])continue;const gx=Math.floor(jx/r),gy=Math.floor(jy/r);if(!ok(gx,gy,jx,jy,true))continue;const ti=(gy>>4)*MW+(gx>>4),t=tiles[ti];if(t===T_MOUNT)continue;
      const cl=CLIMS[terClimate(gx,gy)],dd=WB.dw(gx,gy),g=terWood(LAND,gx,gy)>.5?'woods':dd*2<WORLD_TERRAIN.dune?'dune':meadowShare(jx,jy)>=.5?'meadow':'open';
      const ch=GS.chance[cl][g]*(.35+1.3*wnoise2(jx/GS.patch,jy/GS.patch,413))*(cl==='frost'&&g==='open'?1-WORLD_TERRAIN.snowPatch.tufts*snowDrift(jx,jy):1)*(CVp.length?1-Math.min(1,caveShare(CVp,gx,gy)/CAVE_ROCK.bare):1);if(hs(fx,fy,414)>ch)continue;
      {const L=WB.lfAt(jx,jy);GX.push(jx);GY.push(jy-L)}GT.push(Math.max(0,KI.indexOf(GS.kinds[cl][g])));GV.push(Math.floor(hs(fx,fy,415)*4))}
    if(!(((fy-Y*r-1)/GS.step)&7))yield}
  out.sort((a,b)=>a.y-b.y);rec.props=out;{const g=rec.fcv&&rec.fcv.getContext('2d');for(const p of out)if(p.bake)if(g)g.drawImage(p.s,p.bake[0],p.bake[1]);else p.bake=null}
  const ord=GX.map((_,k)=>k).sort((a,b)=>GY[a]-GY[b]);rec.grass={X:Int32Array.from(ord.map(k=>GX[k])),Y:Int32Array.from(ord.map(k=>GY[k])),T:Uint8Array.from(ord.map(k=>GT[k])),V:Uint8Array.from(ord.map(k=>GV[k])),n:ord.length}}

// (a prop's picture at game px, for the depth overdraw's mask (gfx/depth.js depthPic): its fine picture taken down, kept on it)
const terrainHalf=(s,r)=>s._h||(s._h=mkc(Math.ceil(s.width/r),Math.ceil(s.height/r),g=>{g.imageSmoothingEnabled=false;g.drawImage(s,0,0,s.width/r,s.height/r)}));
/* the props and grass of the chunks in view, into the scene (render.js drawWorld): each prop among the buildings by its foot (st: kept
   with the scene, remembered under the fog), what stands put in the depth overdraw's pictures so a man behind it is covered; the
   grass first, flat on the ground: each clump leaning by the wind alone (two waves rolling across the land), written into one buffer at
   the scene's resolution and laid once. No foot bends it (the owner, 2026-11-28: "the grass shaking when unit touching is a bit
   weird please make it more realistic or remove it completely and only keep grass waving to the wind": the bending, pressing and
   easing back of 2026-11-17 and 11-20, GRASS_FEET, taken out). Only what you see moves: land you remember is drawn still, land you
   never saw not at all (fog.js VIEW_SEEN; the owner, 2026-11-17: "Don't draw anything beyond visibility") */
const TGRASS={buf:null,cv:null,t:0,skip:0,cam0:null,r:0,b0:null,b1:null};
// (the grass layer laid on the scene: the window w x h of it from (sx, sy) (its fine px), its strips with anything in them only)
function grassLay(sx,sy,w,h,r){const T=TGRASS,BD=WORLD_FLORA.grass.layer.band,b0=T.b0,b1=T.b1;if(!b0)return;
  for(let b=0;b<b0.length;b++){if(b1[b]<0)continue;const ya=Math.max(b*BD,sy),yb=Math.min((b+1)*BD,sy+h,T.cv.height),xa=Math.max(b0[b],sx),xb=Math.min(b1[b]+1,sx+w);
    if(ya<yb&&xa<xb)ctx.drawImage(T.cv,xa,ya,xb-xa,yb-ya,(xa-sx)/r,(ya-sy)/r,(xb-xa)/r,(yb-ya)/r)}}
// a man standing in the grass, the lab's (its clumps in order of their feet with him): the clumps whose foot is just south of his (within
// a clump's height) and within hw game px of him either side drawn again over him, as they lean this frame. (x, y): his foot, game px;
// drawn where the scene's transform is (up by LIFT_NOW in liftDraw); none in his ghost behind a wall or a tree (depth.js ghostOver)
// What he is given is the layer's own grass and nothing else (the owner, 2026-11-29: "I still grass shaking when my unit or hero touch
// them"): only the clumps the layer drew (GRASS_OVER.none: one it left out, by the graphics level's share or out of your sight, is
// left out here too: they stood up round a man's feet and were gone behind him), and with them the clumps further south that lie over
// them in the layer and those reaching in from either side, in the layer's order: so the patch is the layer's picture px for px
// (grassPatch), and laying it changes nothing but where his body was drawn
const GRASS_OVER={buf:null,cv:null,none:-128,zero:[0,0]};
// (the patch for a man whose foot is at (x, y): its px (U, BWb a row), its size and its corner in fine px; null: no grass by him)
function grassPatch(x,y,hw,r){const T=TGRASS,FL=PX.flora,A=FL.grassAtlas(),n=FL.lean,GW=FL.GW,GH=FL.GH,NO=GRASS_OVER.none,
    L=typeof LIFT_NOW==='number'?LIFT_NOW:0,fy=Math.round((y-L)*r),fx0=Math.round((x-hw)*r)-GW,fx1=Math.round((x+hw)*r)+GW,BW=fx1-fx0+1,BH=2*GH+2,oy=fy-GH;let U=null,BWb=0;
  for(const c of T.recs){const Gr=c.grass;if(!Gr||!Gr.L)continue;let lo=0,hi=Gr.n;while(lo<hi){const m=(lo+hi)>>1;if(Gr.Y[m]<=fy)lo=m+1;else hi=m}
    for(let k=lo;k<Gr.n&&Gr.Y[k]<=fy+2*GH+2;k++){const X=Gr.X[k];if(X<fx0-GW||X>fx1+GW||Gr.L[k]===NO)continue;
      if(!U){if(!GRASS_OVER.buf||GRASS_OVER.buf.width<BW||GRASS_OVER.buf.height<BH){GRASS_OVER.buf=new ImageData(Math.max(BW,64),Math.max(BH,32));GRASS_OVER.buf.u=new Uint32Array(GRASS_OVER.buf.data.buffer);GRASS_OVER.cv=mkg(GRASS_OVER.buf.width,GRASS_OVER.buf.height)}
        U=GRASS_OVER.buf.u;U.fill(0);BWb=GRASS_OVER.buf.width}
      const sp=A.px[(Gr.T[k]*4+Gr.V[k])*(2*n+1)+Gr.L[k]+n],D=sp.D,Cc=sp.C,bx=X-fx0-5,by=Gr.Y[k]-oy-9;
      for(let j=0,q=0;j<Cc.length;j++,q+=2){const px=bx+D[q],py=by+D[q+1];if(px>=0&&py>=0&&px<BW&&py<BH)U[py*BWb+px]=Cc[j]}}}
  return U?{U,BWb,BW,BH,fx0,oy,L}:null}
// (where patch p of the man at (x, y) is laid, in the px his drawing is in: the layer's place, his part of a px taken back off)
function grassPlace(p,x,y,r,cam){const d=VS>1?subOf({x,y}):GRASS_OVER.zero;return[p.fx0/r-cam.x-d[0],p.oy/r+p.L-cam.y-d[1]]}
/* Only over his own feet (the owner, 2026-11-29, a fourth time: "Do you really fix the unit touching grass?"): the patch is as wide
   as he is and two clumps deep, and it was laid whole, over whatever else had been drawn there since the layer: the next man's
   legs and shadow, a stone, a flower. So grass came and went over a man's neighbours as he walked by them: measured with no wind,
   17 men walking, 119 screen px a frame changed by it, 57% of them outside the man it was laid for. Now it is cut to his own
   body's width (cw px each side of him) and from a clump's height over his feet down to his feet, no lower: nothing beside him,
   under him or on anyone else is touched. And it is not counted in the box the depth pass takes for his body (depth.js dbImage,
   WDEPTH.trk): counted, that box was a clump wider each side and a clump deeper than he is, so a bush beside him or south of his
   feet was taken to cover him, put back over the patch, and your own man's ghost drawn on it. Measured after both: 13 px a frame,
   none of them off a figure's own legs (tests/grasswalk.js) */
function grassOver(x,y,hw,cw=hw){const r=typeof sceneRes==='function'?sceneRes():1,T=TGRASS;if(r<=1||!T.recs||!T.cam||!PX.flora||WDEPTH.ghosting)return;const p=grassPatch(x,y,hw,r);if(!p)return;
  GRASS_OVER.cv.getContext('2d').putImageData(GRASS_OVER.buf,0,0,0,0,p.BW,p.BH);
  // (laid where the layer lies, not where he is drawn: a man walking is drawn moved by a part of a px, his place to 1/VS px (render.js
  //  subT), and the grass over his feet was moved with him, so it slid a screen px to and fro against the grass round it as he went
  //  (the owner, 2026-11-29, again: "why i still see grass shaking when my hero hit them"); that part of a px taken back off here)
  const q=grassPlace(p,x,y,r,T.cam),GH=PX.flora.GH,cx=q[0]+(x*r-p.fx0)/r,trk=WDEPTH.trk;WDEPTH.trk=false;ctx.save();ctx.beginPath();ctx.rect(cx-cw,q[1],2*cw,GH/r);ctx.clip();try{ctx.drawImage(GRASS_OVER.cv,0,0,p.BW,p.BH,q[0],q[1],p.BW/r,p.BH/r)}finally{ctx.restore();WDEPTH.trk=trk}}
// footprints, the lab's (LAB.prints; the owner, 2026-11-16: "Do all that"): a man walking leaves a print every step px, left and right of his
// way, where the ground takes one (printGround: snow, sand, the marsh, wet ground by the water, and fainter grass and a dirt road), fading over fade s; kept in a ring
// (fine px x, y lifted with the land, the time, the ground, the side), drawn under the grass (terrainEnts)
const FOOTPRINTS={buf:null,n:0,at:0,walk:new WeakMap(),seen:new WeakMap()};
// (a footprint's px pointing way d of PRINT_FOOT.dirs (0 east, on clockwise), a left or right foot, at z fine px a game px (its sizes
// z/2 times PRINT_FOOT's): [x, y, deep (1 within its deep middle, else 0), along (px toward its toe)] about its middle, kept)
const FOOT_MASK=new Map();
function printFoot(d,left,z=2){const F=PRINT_FOOT,key=d+(left?'l':'r')+z;let m=FOOT_MASK.get(key);if(m)return m;m=[];const a=d/F.dirs*6.2832,ux=Math.cos(a),uy=Math.sin(a),k=z/2,vc=(left?1:-1)*F.inner*k;
  const S=F.sole.map(v=>v*k),H=F.heel.map(v=>v*k),R=Math.ceil(3*k)+1;
  for(let y=-R;y<=R;y++)for(let x=-R;x<=R;x++){const u=x*ux+y*uy,v=y*ux-x*uy,qs=((u-S[0])/S[1])**2+((v-vc)/S[2])**2,qh=((u-H[0])/H[1])**2+(v/H[2])**2,q=Math.min(qs,qh);if(q<=1)m.push([x,y,q<=F.deep*F.deep?1:0,u])}
  FOOT_MASK.set(key,m);return m}
// (on every ground a trail is kept on (the owner, 2026-11-21: "Tracks are not follow the characters, can you make it more realistic follow
//  the characters and amount of steps"): grass and a dirt road's dust too, fainter (prints.strong by its kind), none on paving, a
//  bridge's deck, water or the peaks. PRINT_AT.s: how strong there, by its ground's cover as a trail's (data/tracks.js cover))
const PRINT_AT={s:1};
function printGround(x,y){const t=terrAt(x,y),PR=WORLD_TERRAIN.prints,K=PR.kinds,P0=PRINT_AT;P0.s=1;if(t===T_WATER||t===T_FORD||t===T_MOUNT)return -1;
  if(t===T_ROAD||RoadBand.on(x,y)){if(typeof trackRoad!=='function'||trackRoad(x,y,t)!=='dirt')return -1;P0.s=PR.strong[K.dirt];return K.dirt}
  const c=CLIMS[terClimate(Math.floor(x),Math.floor(y))];
  if(c==='frost'||(WM.lv&&WM.lv[Math.floor(y/TILE)*MW+Math.floor(x/TILE)]>=SLOPE.snow))return K.snow;if(c==='desert')return K.sand;if(c==='swamp')return K.marsh;
  const b=PR.bank;if(drawnWet(x+b,y)||drawnWet(x-b,y)||drawnWet(x,y+b)||drawnWet(x,y-b))return K.wet;
  P0.s=PR.strong[K.grass]*(typeof TRACKS==='undefined'?1:t===T_FOREST?Math.max(.5,TRACKS.cover.forest*2):t===T_HILL?TRACKS.cover.hill:1);return K.grass}
// (pad: a hoof's or a paw's, a round print, not a boot's; o: whose he is: his band's trail is told its men's prints are being drawn
//  (printsSeen), so its own strewn prints wait while theirs last. Kept: its strength with its side's sign, its shape with its ground)
function stepPrint(u,pad,o){const F=FOOTPRINTS,PR=WORLD_TERRAIN.prints,r=typeof sceneRes==='function'?sceneRes():1;if(r<=1)return;let w=F.walk.get(u);if(!w){F.walk.set(u,{x:u.x,y:u.y,d:0,side:1});return}
  const dx=u.x-w.x,dy=u.y-w.y,l=Math.hypot(dx,dy);w.x=u.x;w.y=u.y;if(!l||l>PR.step*4)return;w.d+=l;if(w.d<PR.step)return;w.d=0;w.side=-w.side;
  const px=u.x-dy/l*w.side*PR.side,py=u.y+dx/l*w.side*PR.side,g=printGround(px,py);if(g<0)return;const D=PRINT_FOOT.dirs,d=((Math.round(Math.atan2(dy,dx)/6.2832*D))%D+D)%D;
  if(!F.buf)F.buf=new Float32Array(PR.max*6);const q=F.at*6,B=F.buf,nw=performance.now();B[q]=px*r;B[q+1]=(py-liftAt(px,py))*r;B[q+2]=nw;B[q+3]=g+(pad?16:0);B[q+4]=w.side*PRINT_AT.s;B[q+5]=d;F.at=(F.at+1)%PR.max;F.n=Math.min(PR.max,F.n+1);if(o)F.seen.set(o,nw)}
// (o's men's own prints laid within prints.seen s: the time now (ms), else 0)
function printsSeen(o){const t=FOOTPRINTS.seen.get(o),nw=performance.now();return t&&nw-t<WORLD_TERRAIN.prints.seen*1000?nw:0}
// (a hoof's or a paw's print: a round pad pad lab px across, its middle deep; kept by its scale)
const PAD_MASK=new Map();
function printPad(z=2){let m=PAD_MASK.get(z);if(m)return m;m=[];const R=WORLD_TERRAIN.prints.pad*z/2,n=Math.ceil(R);for(let y=-n;y<=n;y++)for(let x=-n;x<=n;x++){const q=(x*x+y*y)/(R*R);if(q<=1)m.push([x,y,q<=.3?1:0,0])}PAD_MASK.set(z,m);return m}
// (a river's run, its current's line: its line smoothed over smooth times its half-width each way (a wide one's line wanders within
// its water: its current runs straighter), and each point's distance along it, game px)
function riverRun(WY){const X=WY.X,Y=WY.Y,n=X.length,SX=new Float32Array(n),SY=new Float32Array(n),C=new Float32Array(n),on=new Uint8Array(n),D=new Float32Array(n),K=WORLD_WAYS.river.flow.smooth;
  for(const k of WY.SP)on[k]=1;
  for(let k0=0;k0<n;){let k1=k0;while(k1<n-1&&on[k1])k1++;
    for(let k=k0+1;k<=k1;k++)D[k]=D[k-1]+Math.hypot(X[k]-X[k-1],Y[k]-Y[k-1]);
    for(let k=k0;k<=k1;k++){const R=Math.max(1,WY.HW[k]*K);let sx=0,sy=0,sw=0;for(let j=k;j>=k0&&D[k]-D[j]<=R;j--){const w=1-(D[k]-D[j])/R;sx+=X[j]*w;sy+=Y[j]*w;sw+=w}
      for(let j=k+1;j<=k1&&D[j]-D[k]<=R;j++){const w=1-(D[j]-D[k])/R;sx+=X[j]*w;sy+=Y[j]*w;sw+=w}SX[k]=sx/sw;SY[k]=sy/sw}
    for(let k=k0+1;k<=k1;k++)C[k]=C[k-1]+Math.hypot(SX[k]-SX[k-1],SY[k]-SY[k-1]);k0=k1+1}
  return {X:SX,Y:SY,C}}
// (the climate at game px (gx, gy) as the painter picks it (terrainChunk): read at a place warped by noise, picked from the tiles'
// shares round it by a hash, so a prop's kind changes with the ground's, never along a tile's edge)
function terClimate(gx,gy){const T=WORLD_TERRAIN,wgx=gx+(wnoise2(gx/23,gy/23,601)-.5)*2*T.climWarp,wgy=gy+(wnoise2(gx/23,gy/23,602)-.5)*2*T.climWarp,u=(wgx-8)/16,v=(wgy-8)/16,tx=Math.floor(u),ty=Math.floor(v),fu=u-tx,fv=v-ty,
    cl=(a,b)=>climate[Math.max(0,Math.min(MH-1,b))*MW+Math.max(0,Math.min(MW-1,a))],cw=[0,0,0,0];
  climShares(cw,cl,tx,ty,fu,fv);
  const pk=climPick(gx,gy);let acc=0;for(let c=0;c<4;c++){acc+=cw[c];if(pk<acc)return c}return cl(gx>>4,gy>>4)}
// (a px's climates' shares cw from the tiles round it (cl(tx, ty): a tile's climate; fu, fv: where it lies between their middles): a cubic
//  B-spline over the 4 x 4 tiles round it, so one climate shades into the next over two tiles, never cut along one (the owner, 2026-11-16:
//  "It still feel cutted, need terrain blend"))
function climShares(cw,cl,tx,ty,fu,fv){const bx=labBS(fu),by=labBS(fv);for(let q=0;q<4;q++)for(let p=0;p<4;p++)cw[cl(tx+p-1,ty+q-1)]+=bx[p]*by[q]}
// (the pick among a px's climates' shares: by a slow noise, a little grain at its edge, so a climate's border runs in ragged tongues and
//  islands, not px by px salt and pepper (the owner, 2026-11-16: "Snow area looks too hard"))
function climPick(gx,gy){const C=WORLD_TERRAIN.climPick;return Math.max(0,Math.min(.999,.5+(wnoise2(gx/C.sc,gy/C.sc,604)-.5)*C.k+(hs(gx,gy,603)-.5)*C.grain))}
function terrainEnts(ents,cam){const r=sceneRes();Wind.read(cam.x+VW/2,cam.y+VH/2);bridgeEnts(ents,cam);if(r<=1)return;// (the wind where you look, read once a frame: gfx/wind.js)
 const WA=WorldArt,x0=cam.x-48,x1=cam.x+VW+48,y0=cam.y-8,y1=cam.y+VH+64,FL=PX.flora;
  const c0=Math.max(0,Math.floor(x0/CHUNK)),c1=Math.min(WA.cols-1,Math.floor(x1/CHUNK)),r0=Math.max(0,Math.floor(y0/CHUNK)),r1=Math.min(WA.rows-1,Math.floor(y1/CHUNK));
  const recs=[];for(let cy=r0;cy<=r1;cy++)for(let cx=c0;cx<=c1;cx++){const c=WA.chunks.get(cy*WA.cols+cx);if(c&&c.props&&c.fr===r)recs.push(c)}
  // (the grass)
  const Q=typeof viewSeen==='function'?viewSeen(cam):null,vs=(x,y)=>Q?viewState(x,y):2;
  // (in play, the layer made afresh every LY.every-th frame (WORLD_FLORA.grass layer): between, the last one laid again, shifted
  //  by what the camera moved since, as long as that is within its margin (M fine px round the view, made with it); the wind and
  //  the foam on the frames it is made. Only its strips with anything in them cleared, put and laid (grassLay))
  const LY=WORLD_FLORA.grass.layer,half=WorldArt.liveOk&&LY.every>1,M=half?LY.margin:0,VWr=(VW+1)*r,VHr=(VH+1)*r,T0=TGRASS.cam0,
    sdx=T0?(cam.x-T0.x)*r:0,sdy=T0?(cam.y-T0.y)*r:0;
  if(half&&TGRASS.skip<LY.every-1&&TGRASS.cv&&TGRASS.r===r&&TGRASS.cv.width===VWr+2*M&&TGRASS.cv.height===VHr+2*M&&Math.abs(sdx)<=M&&Math.abs(sdy)<=M){TGRASS.skip++;grassLay(M+sdx,M+sdy,VWr,VHr,r)}
  else{const now=performance.now(),dt=Math.min(.1,(now-(TGRASS.t||now))/1000),G=WORLD_FLORA.grass,t=now/1000,WN=Wind.now,BW=VWr+2*M,BH=VHr+2*M,A=FL.grassAtlas(),n=FL.lean,GW=FL.GW,GH=FL.GH,
      cxr=cam.x*r-M,cyr=cam.y*r-M;TGRASS.t=now;TGRASS.skip=0;TGRASS.cam0={x:cam.x,y:cam.y};TGRASS.r=r;TGRASS.ox=cxr;TGRASS.oy=cyr;
    const QN=typeof Quality!=='undefined'&&Quality.now,QG=QN?QN.grass:1;// (the graphics level's: gfx/quality.js)
    if(!TGRASS.buf||TGRASS.buf.width!==BW||TGRASS.buf.height!==BH){TGRASS.buf=new ImageData(BW,BH);TGRASS.buf.u=new Uint32Array(TGRASS.buf.data.buffer);TGRASS.cv=mkg(BW,BH);
      const nb=Math.ceil(BH/LY.band);TGRASS.b0=new Int32Array(nb).fill(1e9);TGRASS.b1=new Int32Array(nb).fill(-1)}
    // (what was written last time cleared, strip by strip, row by row; then each strip's span reckoned afresh as it is written)
    const U=TGRASS.buf.u,BD=LY.band,b0=TGRASS.b0,b1=TGRASS.b1;
    for(let b=0;b<b0.length;b++){if(b1[b]<0)continue;for(let y=b*BD,ye=Math.min(BH,y+BD);y<ye;y++)U.fill(0,y*BW+b0[b],y*BW+b1[b]+1);b0[b]=1e9;b1[b]=-1}
    const mk=(xa,xb,ya,yb)=>{if(xa<0)xa=0;if(xb>=BW)xb=BW-1;if(ya<0)ya=0;if(yb>=BH)yb=BH-1;if(xa>xb||ya>yb)return;for(let b=(ya/BD)|0,be=(yb/BD)|0;b<=be;b++){if(xa<b0[b])b0[b]=xa;if(xb>b1[b])b1[b]=xb}};
    // (footprints, the lab's, fading: under the grass)
  //  each a foot's shape pointing his way (printFoot), deeper in its middle
  {const F=FOOTPRINTS,PR=WORLD_TERRAIN.prints,nw=now,B=F.buf;for(let k=0;k<F.n;k++){const o=k*6,a=1-(nw-B[o+2])/1000/PR.fade;if(a<=0)continue;const x=Math.round(B[o]-cxr),y=Math.round(B[o+1]-cyr);
      if(x<4||y<4||x>=BW-4||y>=BH-4||vs(B[o]/r,B[o+1]/r)<2)continue;const c=PR.col[B[o+3]&15],c0=c[2]<<16|c[1]<<8|c[0],st=Math.abs(B[o+4]),A1=Math.round(204*a*st),A0=Math.round(204*a*st*PR.rim);
      for(const q of B[o+3]>=16?printPad(r):printFoot(B[o+5],B[o+4]<0,r)){const i=(y+q[1])*BW+x+q[0],v=((q[2]?A1:A0)<<24|c0)>>>0;if((U[i]>>>24)<(v>>>24))U[i]=v}{const R=Math.ceil(1.5*r)+1;mk(x-R,x+R,y-R,y+R)}}}
  // (the water moving, the lab's: foam riding the shore, the river's current in streaks running down it (a lit crest, a darker trough
    //  behind it, each px of a streak sharing its phase with those beside it, so they run as lines, not dots), white down a fall)
    //  (a streak's crest, body and tail as strong as flow.ink says (they were .6, .36, .19: on a wide river on a phone's screen its
    //   long white streaks in every lane read as rain on the water; the owner, 2026-11-29: "Recheck water flow effect, right now it
    //   looks weird"); a fall's white water and the shore's foam as they were)
    {const ts=now/1000,RW=WORLD_WAYS.river.flow,ink=(a,rgb)=>((Math.round(a*255)<<24)|rgb)>>>0,FO=0xd8f6f4ec,WF=0x99fffcfa,CR=ink(RW.ink[0],0xfffcfa),SP=ink(RW.ink[1],0xf2ece0),SL=ink(RW.ink[2],0xeee4d4);
      const put=(x,y,v)=>{U[y*BW+x]=v;const b=(y/BD)|0;if(x<b0[b])b0[b]=x;if(x>b1[b])b1[b]=x};
      for(const c of recs){const S=c.shore,F=c.flow,ox=c.cx*CHUNK*r-cxr,oy=c.cy*CHUNK*r-cyr;
        if(S)for(let k=0;k<S.length;k+=3){const x=S[k]+ox,y=S[k+1]+oy;if(x<0||y<0||x>=BW||y>=BH||vs((x+cxr)/r,(y+cyr)/r)<2)continue;if(Math.sin(ts*1.6+S[k+2]/100)>.45)put(x,y,FO)}
        if(F)for(let k=0;k<F.length;k+=5){const x=F[k]+ox,y=F[k+1]+oy;if(x<0||y<0||x>=BW||y>=BH||vs((x+cxr)/r,(y+cyr)/r)<2)continue;
          if(F[k+2]===-1){if((((F[k+1]+c.cy*CHUNK*r)*.5-ts*24+F[k+3])%5+5)%5<1)put(x,y,WF)}
          else if(F[k+2]===-2){if(((ts*7+F[k+3]*.37)|0)%4===0)put(x,y,(F[k+3]&1)?WF:SP)}else{const v=F[k+4],len=(v&255)/10||RW.len,sp=(v>>8)/20||1,P=Math.max(RW.period,len*RW.wide.per),q=((F[k+2]-ts*RW.speed*sp+F[k+3])%P+P)%P;if(q<len)put(x,y,q>len-1.2?CR:q>len*.4?SP:SL)}}}}
    for(const c of recs){const Gr=c.grass;if(!Gr)continue;const GL=Gr.L||(Gr.L=new Int8Array(Gr.n).fill(GRASS_OVER.none)),fy0=cyr-4,fy1=cyr+2*M+VH*r+GH;let lo=0,hi=Gr.n;while(lo<hi){const m=(lo+hi)>>1;if(Gr.Y[m]<fy0)lo=m+1;else hi=m}
      for(let k=lo;k<Gr.n&&Gr.Y[k]<=fy1;k++){const X=Gr.X[k],Y=Gr.Y[k],bx=X-cxr-5,by=Y-cyr-9;if(bx<-GW||bx>BW||QG<1&&hs(X,Y,439)>=QG){GL[k]=GRASS_OVER.none;continue}const st=vs(X/r,Y/r);if(!st){GL[k]=GRASS_OVER.none;continue}
        // (its lean the wind's now (gfx/wind.js: none in still air), in your sight; out of it upright; L: the lean it is drawn at,
        //  grassOver's; one not drawn: GRASS_OVER.none)
        const lean=st===2&&WN.sway?Wind.grassLean(X,Y,n):0;
        const sp=A.px[(Gr.T[k]*4+Gr.V[k])*(2*n+1)+lean+n],D=sp.D,Cc=sp.C;GL[k]=lean;
        if(!sp.ex){let a0=1e9,a1=-1e9,c0=1e9,c1=-1e9;for(let q=0;q<D.length;q+=2){a0=Math.min(a0,D[q]);a1=Math.max(a1,D[q]);c0=Math.min(c0,D[q+1]);c1=Math.max(c1,D[q+1])}sp.ex=[a0,a1,c0,c1]}// (its pixels' reach, once)
        mk(bx+sp.ex[0],bx+sp.ex[1],by+sp.ex[2],by+sp.ex[3]);
        for(let j=0,q=0;j<Cc.length;j++,q+=2){const x=bx+D[q],y=by+D[q+1];if(x>=0&&y>=0&&x<BW&&y<BH)U[y*BW+x]=Cc[j]}}}
    {const g=TGRASS.cv.getContext('2d');for(let b=0;b<b0.length;b++)if(b1[b]>=0){const y=b*BD;g.putImageData(TGRASS.buf,0,0,b0[b],y,b1[b]-b0[b]+1,Math.min(BD,BH-y))}}
    grassLay(M,M,VWr,VHr,r)}
  TGRASS.recs=recs;TGRASS.cam=cam;
  // (the props, by their feet, among the buildings)
  //  (only those whose picture meets the screen across: the chunks' margin is for the lift down it; each drawn at its lift by fl, no
  //  context saved round it: liftDraw)
  //  (a flat one laid into the chunk's picture (bake) is drawn with it; each other's entry made once and kept with it, the camera read
  //  as it draws: TER_CAM)
  const px0=cam.x,px1=cam.x+VW;TER_CAM=cam;
  for(const c of recs)for(const p of c.props){if(p.bake)continue;const X=p.x-p.ax/r,Y=p.y-p.ay/r;if(X>px1||X+p.s.width/r<px0||p.y<y0||Y>y1||!vs(p.x,p.y))continue;if(vs(p.x,p.y)===2)Leaves.seen(p);// (a tree in your sight may let a leaf go: gfx/wind.js)
    ents.push(p._e&&p._e.r===r?p._e:(p._e=propEnt(p,r)))}}
let TER_CAM={x:0,y:0};
// (a prop's entry among what stands: drawn at its lift by fl (liftDraw), what is not flat in the depth's pictures)
function propEnt(p,r){const X=p.x-p.ax/r,Y=p.y-p.ay/r,w=p.s.width/r,h=p.s.height/r,fl=L=>{const c=TER_CAM,sx=Math.round((X-c.x)*r)/r,sy=Math.round((Y-c.y)*r)/r;Wind.lay(p.s,sx,sy-L,w,h,r,p.low?0:Wind.shift(p));if(!p.low)depthPic(terrainHalf(p.s,r),sx,sy,p.ay/r)};// (its crown by the wind: gfx/wind.js)
  return {st:true,x:p.x,y:p.y,r,fl,f:()=>fl(0)}}

// (how deep the tundra's snow lies in its drifts at fine px (fx, fy), 0 to 1, eased: the open frost's ground, its grass clumps thinned under it)
function snowDrift(fx,fy){const SN=WORLD_TERRAIN.snowPatch,n=wnoise2(fx/26,fy/26,361)*.7+wnoise2(fx/9,fy/9,362)*.3+(hs(fx,fy,365)-.5)*SN.grain,a=Math.max(0,Math.min(1,(n-SN.lo)/(SN.hi-SN.lo)));return a*a*(3-2*a)}
// (the meadow's share of open land at fine px (fx, fy): 0 grass, 1 meadow, eased between over WORLD_TERRAIN.meadow's band of its noise,
// a grain at its edge)
function meadowShare(fx,fy){const M=WORLD_TERRAIN.meadow,n=wnoise2(fx/120,fy/120,344)*(1-M.quick)+wnoise2(fx/28,fy/28,368)*M.quick+(hs(fx,fy,369)-.5)*M.grain,a=Math.max(0,Math.min(1,(n-M.at+M.band)/(2*M.band)));return a*a*(3-2*a)}
// (the caves near game px (X, Y) to (X + w, Y + h): their mouths, game px (CAVE_ROCK); a cave site's, a lair's or a warren's cut into a hill)
function caveRocks(X,Y,w,h){const R=CAVE_ROCK,m=R.r+R.warp;return (typeof W!=='undefined'&&W.sites||[]).filter(s=>(s.type==='cave'||s.lairLook==='cave')&&s.x>X-m&&s.x<X+w+m&&s.y-R.up>Y-m&&s.y-R.up<Y+h+m).map(s=>[s.x,s.y-R.up])}
// (the rock's share at game px (x, y) round those mouths, 0 to 1, eased)
function caveShare(CV,x,y){const R=CAVE_ROCK,n=(wnoise2(x/16,y/16,611)*.6+wnoise2(x/6,y/6,614)*.4-.5)*2*R.warp+(hs(Math.floor(x*2),Math.floor(y*2),612)-.5)*R.grain;let a=0;
  for(const [cx,cy] of CV)a=Math.max(a,Math.min(1,(R.r-Math.hypot(x-cx,(y-cy)*R.flat)-n)/R.feather));return a>0?a*a*(3-2*a):0}
// a land px's top colour (the lab's topCol): its kind by its tile, height, slope and the water near it; its climate's grain on it
function terLand(Q,c,t,e,g,dd,open,fx,fy,wd){const T=WORLD_TERRAIN,cl=CLIMS[c],wob=wnoise2(fx/50,fy/50,341)-.5,dw=dd*2;let k,col,mw=-1;
  // (the lab's: rock from its height up or where it is a cliff, snow over it but on a cliff; scree where it is steep)
  if(e>=T.rock+wob*3||g>=T.cliffG)k=e>=T.snow+wob*2.4&&g<T.cliffG?TERK.snow:TERK.rock;
  else if(g>=T.steepG&&e>2)k=TERK.scree;
  else if(dw<T.wet+wob*4&&open)k=TERK.wet;else if(dw<T.sand+wob*12&&open&&e<1.2)k=TERK.sand;else if(dw<T.dune+wob*20&&open&&e<1.6&&cl!=='swamp')k=TERK.dune;
  else if(!open&&dw<T.bank)k=TERK.bank;
  else if(wd>.5)k=TERK.wood;
  // (meadow or grass by a slow noise with a quicker one in it (its edge wandering, not a long straight line), the one shading into the
  //  other over its band (WORLD_TERRAIN.meadow; the owner, 2026-11-16: "It still feel cutted, need terrain blend"): mw, the meadow's share)
  else{mw=meadowShare(fx,fy);k=mw>=.5?TERK.meadow:TERK.grass}
  TER_K=k;TER_MW=mw;
  switch(k){
    case TERK.snow:col=tpick(Q.snow,fx,fy,345);break;
    case TERK.rock:{col=tpick(Q.rock.slice(0,3),fx,fy,346);const gp=wnoise2(fx/14,fy/14,347);if(gp>.62&&e<T.snow-1)col=tmix(col,Q.grass[0],.5);break}
    case TERK.scree:col=tmix(tpick(Q.scree,fx,fy,348),Q.grass[0],hs(fx>>2,fy>>2,349)<.3?.4:0);break;
    case TERK.wet:col=tpick(Q.wet,fx,fy,350);break;case TERK.sand:col=tpick(Q.sand,fx,fy,351);break;
    case TERK.dune:col=tmix(tpick(Q.sand,fx,fy,352),Q.dune[hs(fx,fy,353)<.5?0:1],.45);break;
    case TERK.bank:col=tmix(tpick(Q.mud,fx,fy,354),Q.grass[0],Math.min(1,dw/T.bank));break;
    case TERK.wood:col=tpick(Q.wood,fx,fy,355);break;
    default:col=mw<=0?tpick(Q.grass,fx,fy,357):mw>=1?tpick(Q.meadow,fx,fy,356):tmix(tpick(Q.grass,fx,fy,357),tpick(Q.meadow,fx,fy,356),mw)}
  // (the lab's blend: a wood's floor and the grass round it shading into each other over its ragged edge)
  if(wd>.2&&wd<.8&&(k===TERK.wood||k===TERK.grass||k===TERK.meadow))col=tmix(col,k===TERK.wood?tpick(Q.grass,fx,fy,357):tpick(Q.wood,fx,fy,355),.5-Math.abs(wd-.5));
  // (the climate's own grain: the desert's ripples and cracked clay; the tundra's snow lying in patches; the bog's wet shine)
  if(cl==='desert'){if(k===TERK.grass||k===TERK.dune)col=tmul(col,1+.05*Math.sin(fx*.3+fy*.85+wnoise2(fx/20,fy/20,358)*7));else if(k===TERK.meadow&&(Math.abs(wnoise2(fx/6,fy/6,359)-.5)<.03||Math.abs(wnoise2(fx/6+40,fy/6,360)-.5)<.03))col=tmul(col,.78)}
  else if(cl==='frost'&&(k===TERK.grass||k===TERK.meadow)){const a=snowDrift(fx,fy);
    // (the tundra's snow lying in drifts: thinning soft into the grass at its edge, its own tones by slow noise (blue in its hollows), not
    //  speckled)
    if(a>0){const sd=wnoise2(fx/T.snowPatch.shade,fy/T.snowPatch.shade,366),sc=sd<.45?tmix(Q.meadow[2],Q.meadow[0],sd/.45):tmix(Q.meadow[0],Q.meadow[1],Math.min(1,(sd-.45)/.4));col=tmix(col,sc,a)}}
  else if(cl==='swamp'&&k===TERK.meadow&&wnoise2(fx/5,fy/5,364)>.72)col=tmix(col,[120,136,130],.35);
  // (round a cave's mouth: the land shading into scree and bare rock in patches, stony at its heart (TER_K: pebbles, no grass clumps))
  const cr=TER_CAVE;if(cr>0&&k!==TERK.rock&&k!==TERK.snow&&k!==TERK.wet&&k!==TERK.bank){const R=CAVE_ROCK,rk=wnoise2(fx/12,fy/12,613)>R.rock?tpick(Q.rock.slice(0,3),fx,fy,346):tpick(Q.scree,fx,fy,348);
    col=tmix(col,rk,cr*.92);if(cr>R.bare)TER_K=TERK.scree}
  // (higher land a little cooler)
  if(k>=TERK.grass&&k<=TERK.wood&&e>3)col=tmix(col,Q.cool,Math.min(.35,(e-3)*.04));
  return col}
// a water px's colour (the lab's underWater): by its depth (the sea's or a lake's by its tile's depth and the shore near; a river's
// deepest down its middle), its bed (sand, pebbles) showing in the shallows, light caught there; foam at the shore; the frost's
// shallow sea frozen
// (the sea's depth class between the tiles' middles, smooth (a cubic B-spline over them, read at a warped place): its colour never
// stepping along a tile's edge (the owner: "make sure the map generation dont have this kind if flat stair anywhere"))
/* (a river's own tiles by still water are no shore to that water (the owner, 2026-11-29: "Water color seems to have a sharp cut, can
   you make them blend more together": a lake drew its shallows, pale, across the mouth of every river running into it): each as
   deep as the water beside it, water.up tiles up the river) */
function terDepthField(P){const A=Float32Array.from(P.dep,v=>v===9?4:Math.min(4,v+1)),Rv=WM.river;
  for(let p=0;p<WORLD_TERRAIN.water.up;p++){const B=A.slice();for(let i=0;i<MW*MH;i++){if(A[i]>=4||!(Rv[i]&3))continue;const x=i%MW;let m=A[i];if(x>0)m=Math.max(m,A[i-1]);if(x<MW-1)m=Math.max(m,A[i+1]);if(i>=MW)m=Math.max(m,A[i-MW]);if(i<MW*(MH-1))m=Math.max(m,A[i+MW]);B[i]=m}A.set(B)}return A}
function terDepth(P,gx,gy){const A=P._depF||(P._depF=terDepthField(P)),wx=gx+(wnoise2(gx/40,gy/40,605)-.5)*20,wy=gy+(wnoise2(gx/40,gy/40,606)-.5)*20;
  return labAt(A,MW,MH,(wx-8)/16,(wy-8)/16)}
function terWater(Q,c,m,dd,P,gx,gy,fx,fy){const T=WORLD_TERRAIN,river=m===2||m===3,d=river?Math.min(1.4,dd*.14):Math.min(terDepth(P,gx,gy)*T.depth*2,dd*.09);
  if(CLIMS[c]==='frost'&&!river&&d<.45+(wnoise2(fx/40,fy/40,371)-.5)*.5){let col=tpick(Q.ice,fx,fy,372);if(Math.abs(wnoise2(fx/10,fy/10,373)-.5)<.018)col=tmul(col,.86);return col}
  const S=river?Q.river:Q.sea,bed=river?Q.pebble[Math.floor(hs(fx>>1,fy>>1,374)*4)]:Q.bed[Math.sin(fx*.35+fy*.12+wnoise2(fx/12,fy/12,375)*6)>.55?0:1];
  let col=d<.4?tmix(S[0],S[1],d/.4):d<1?tmix(S[1],S[2],(d-.4)/.6):tmix(S[2],S[3],Math.min(1,d-1));
  const a=Math.pow(Math.max(0,1-d/(river?.55:T.clear)),1.4);col=tmix(col,bed,a*.8);if(a>.15&&wnoise2(fx/3,fy/3,376)>.74)col=tmix(col,[232,246,246],.22*a);
  return waterRim(col,Q,dd,T.water.rim,fx,fy)}
// (the foam at a shore or a river's bank (dist game px off it), within R game px: the shallows lighter, the foam broken, whiter the
// nearer, water.foam white at most)
function waterRim(col,Q,dist,R,fx,fy){if(!(dist<R))return col;const u=1-dist/R,n=wnoise2(fx/4,fy/4,377)*.65+hs(fx,fy,378)*.35;col=tmix(col,Q.sea[0],.25*u);
  return n>1-.7*u?tmix(col,Q.foam,WORLD_TERRAIN.water.foam*(.4+.6*u)):col}

/* ---------- what stands on the land, lifted with it (the world lab's: engine/worldlab.js, the hero and the props drawn up the screen
   by their ground's lift; a ridge in front of one drawn again over him) ---------- */
// (the lift the thing being drawn is drawn at, game px: depth.js depthPic follows it)
let LIFT_NOW=0;
// the lift of the ground at map px (x, y), game px up the screen: the painted chunk's (rec.lift), else from the tiles' levels
// (whether game px (x, y) is drawn as water: its chunk's own (rec.wet) where it is painted fine, else its tile's band; drawnWater:
// its water's kind there, 1 the sea's or a lake's, 2 a river's, 3 a fall's, 0 none or not painted fine)
function drawnWater(x,y){x=Math.floor(x);y=Math.floor(y);if(typeof WorldArt==='undefined'||x<0||y<0||x>=MW*TILE||y>=MH*TILE)return 0;const cx=Math.floor(x/CHUNK),cy=Math.floor(y/CHUNK),c=WorldArt.chunks.get(cy*WorldArt.cols+cx);
  return c&&c.wet&&c.wet[(y-cy*CHUNK)*c.cv.width+x-cx*CHUNK]||0}
// (how deep a man at game px (x, y) stands, levels: his tile's depth (map.js waterDepths; open water as deep as WATER.open), eased in
// from the drawn bank over WATER.draw.ramp px, the lab's (it reads the depth at his px); 0 where no water is drawn)
function drawnDepth(x,y){return WorldGround.depth(x,y)}
function drawnWet(x,y){return WorldGround.wet(x,y)}
function liftAt(x,y){return WorldGround.height(x,y)}
// (where a thing standing at map px (x, y) is drawn: its y up by its ground's lift, as liftDraw draws it; what is drawn on it after
//  the scene, out of liftDraw (a blessing's light, the eye over your hero, a quest's mark), there too)
const liftY=(x,y)=>y-liftAt(x,y);
// the map point whose ground shows at the view's point (x, y) (the camera's map px plus the screen's): the chunk's own (rec.dep)
function liftGround(x,y){return WorldGround.unproject(x,y)}
// a thing drawn up by its ground's lift (e.x, e.ly or e.y: where it stands); a mover (front) has the ground in front of it drawn again
// over it, where a ridge nearer hides it (liftFront); not while it is drawn again alone for its outline (depth.js ghostOver: the
// ground's strips were outlined too, a box round a carcass by a slope, the owner, 2026-11-30: "when i hunt and carcass laying on the
// floor but the floor got highlighted")
function liftDraw(e,front){const x=e.lx??e.x;if(x==null){e.f();return}if(typeof WDEPTH!=='undefined'&&WDEPTH.ghosting)front=false;const y=e.ly??e.y,L=liftAt(x,y),deck=typeof ON_DECK!=='undefined'&&ON_DECK,plan=front&&!deck?liftPlan(x,y,L):null;
  if(plan)liftSave(plan);
  if(!L){e.f();if(front){if(!deck)liftFront(x,y,0,plan);bridgeOver(x,y,0)}return}
  if(e.fl&&!front){const was=LIFT_NOW;LIFT_NOW=L;try{e.fl(L)}finally{LIFT_NOW=was}return}// (what draws itself at its lift (a prop): no context saved round it)
  const was=LIFT_NOW,nl=LIGHTQ.length,nb=BANNERQ.length;LIFT_NOW=L;ctx.save();ctx.translate(0,-L);try{e.f()}finally{ctx.restore();LIFT_NOW=was}
  for(let i=nl;i<LIGHTQ.length;i++)LIGHTQ[i].y-=L;for(let i=nb;i<BANNERQ.length;i++)BANNERQ[i].lift=L;if(front){if(!deck)liftFront(x,y,L,plan);bridgeOver(x,y,L)}}// (on a bridge's deck (ON_DECK, render.js drawMover) no ground nearer is drawn over him: its lift is the water's, not the deck's)
// (the ground nearer than (x, y) where it shows over the man standing there: his box, a column at a time (liftPlan: the runs of each
// column whose ground lies in front of him). Put back over him as the scene showed it just before he was drawn (liftSave, then
// liftFront: its ground, the realm's tint, its grass and flowers, all of it), not copied from the chunk's bare ground picture, which
// came out a paler patch on him (the owner, 2026-11-30: "When climbing at this ankle the tile is bugged and sprite looks not
// realistic"); and only for a rise worth the name: a man in a shallow dip, a path graded into a slope or a creek's bed, the ground in
// front up no more than LIFT_FRONT.shallow px over his within look px ahead, keeps his legs, where the bank cut him off at the knee)
const LIFT_FRONT={shallow:6,look:8};
const frontRise=(x,y,L)=>{let m=0;for(let k=1;k<=LIFT_FRONT.look;k++)m=Math.max(m,liftAt(x,y+k)-L);return m};
function liftPlan(x,y,L){const WA=WorldArt,top=Math.floor(y-L-26),bot=Math.floor(y-L),x0=Math.floor(x-9),x1=Math.floor(x+9);
  const depAt=(px,py)=>{const c=WA.chunks.get(Math.floor(py/CHUNK)*WA.cols+Math.floor(px/CHUNK));if(!c||!c.dep||px<0||py<0)return -1;return c.dep[(py-Math.floor(py/CHUNK)*CHUNK)*c.cv.width+px-Math.floor(px/CHUNK)*CHUNK]};
  const lim=Math.floor(y)+1;let any=false;for(const py of [bot-1,bot-6,bot-14])if(depAt(Math.floor(x),py)>lim){any=true;break}if(!any||frontRise(x,y,L)<=LIFT_FRONT.shallow)return null;
  const runs=[];for(let px=x0;px<=x1;px++){let a=-1;for(let py=top;py<=bot+1;py++){const hid=depAt(px,py)>lim;if(hid&&a<0)a=py;if((!hid||py===bot+1)&&a>=0){const e=hid?py+1:py;if(e>a)runs.push(px,a,e-a);a=-1}}}
  return runs.length?{runs,x0,x1:x1+1,y0:top,y1:bot+2,cam:{x:Math.floor(G.cam.x),y:Math.floor(G.cam.y)}}:null}
// (the scene under his box, before he is drawn: its own pixels at the canvas's own scale, into one kept canvas)
let LIFT_CV=null;
function liftSave(p){const m=ctx.getTransform(),cv=ctx.canvas,X=v=>m.a*(v-p.cam.x)+m.e,Y=v=>m.d*(v-p.cam.y)+m.f;
  const sx=Math.max(0,Math.floor(X(p.x0))),sy=Math.max(0,Math.floor(Y(p.y0))),w=Math.min(cv.width,Math.ceil(X(p.x1)))-sx,h=Math.min(cv.height,Math.ceil(Y(p.y1)))-sy;if(w<1||h<1){p.runs.length=0;return}
  if(!LIFT_CV||LIFT_CV.width<w||LIFT_CV.height<h)LIFT_CV=mkg(Math.max(w,LIFT_CV?.width||0,64),Math.max(h,LIFT_CV?.height||0,96));const g=LIFT_CV.getContext('2d');g.clearRect(0,0,w,h);g.drawImage(cv,sx,sy,w,h,0,0,w,h);Object.assign(p,{m,sx,sy,w,h})}
// (and put back where the ground in front of him shows: each run of a column, its own pixels)
function liftFront(x,y,L,p){if(!p||!p.runs.length||!p.m)return;const {m,sx,sy}=p,X=v=>m.a*(v-p.cam.x)+m.e,Y=v=>m.d*(v-p.cam.y)+m.f;ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;
  try{for(let i=0;i<p.runs.length;i+=3){const px=p.runs[i],a=p.runs[i+1],n=p.runs[i+2],dx=Math.round(X(px)),dy=Math.round(Y(a)),dw=Math.round(X(px+1))-dx,dh=Math.round(Y(a+n))-dy;
    const ox=dx-sx,oy=dy-sy;if(dw>0&&dh>0&&ox>=0&&oy>=0&&ox+dw<=p.w&&oy+dh<=p.h)ctx.drawImage(LIFT_CV,ox,oy,dw,dh,dx,dy,dw,dh)}}finally{ctx.restore()}}

/* The climate's own air (engine/worldlab.js): regional weather owns snowfall while enabled; legacy frost flakes remain when off.
   Swamp mist is selected at each visible patch, independent of the player. In the frost
   flakes always falling, swaying with the wind (CLIMATE_AIR.flakes for a screen of 640 x 360 lab px); in the swamp banks of mist drifting
   over its low land (one a cell of cell game px where its hash passes mist, drifting drift px a second) */
const CLIMATE_AIR={flakes:50,cell:150,mist:.45,drift:5},CAIR={fl:[],t:0};
function climateAir(cam){if(typeof P==='undefined'||!P||B?.world)return;const cl=WEATHER.on?null:climAt(P.x,P.y),r=sceneRes(),now=performance.now(),dt=Math.min(.1,(now-(CAIR.t||now))/1000);CAIR.t=now;const C=CLIMATE_AIR;
  if(cl==='frost'){const n=Math.round(C.flakes*VW*VH/(320*180));while(CAIR.fl.length<n)CAIR.fl.push({x:Math.random()*VW,y:Math.random()*VH,z:Math.random()});CAIR.fl.length=n;
    ctx.save();ctx.fillStyle='rgba(248,250,255,.85)';for(const f of CAIR.fl){f.y+=(5+f.z*11)*dt;f.x+=(3+Math.sin(now/900+f.z*9)*2)*dt;if(f.y>VH+1){f.y=-1;f.x=Math.random()*VW}if(f.x>VW+1)f.x=-1;
      const s=(f.z>.6?2:1)/r;ctx.fillRect(Math.round(f.x*r)/r,Math.round(f.y*r)/r,s,s)}ctx.restore()}
  else CAIR.fl.length=0;
  if((WEATHER.on||cl==='swamp')&&PX.flora&&PX.flora.mistPic){const pic=PX.flora.mistPic(),t=now/1000,c0=Math.floor((cam.x-200)/C.cell),c1=Math.floor((cam.x+VW+60)/C.cell),r0=Math.floor((cam.y-60)/C.cell),r1=Math.floor((cam.y+VH+60)/C.cell);ctx.save();
    for(let cy=r0;cy<=r1;cy++)for(let cx=c0;cx<=c1;cx++){const h=hs(cx,cy,590);if(h>C.mist)continue;const x=cx*C.cell+hs(cx,cy,591)*C.cell+((t*C.drift*(.6+h))%C.cell),y=cy*C.cell+hs(cx,cy,592)*C.cell;
      if(climAt(x,y)!=='swamp'||terrAt(x,y)===T_HILL||terrAt(x,y)===T_MOUNT)continue;const s=(.7+hs(cx,cy,593)*.8)/r;ctx.globalAlpha=.55;ctx.drawImage(pic,Math.round(x-cam.x-pic.width*s/2),Math.round(y-cam.y-liftAt(x,y)-pic.height*s/2),pic.width*s,pic.height*s)}
    ctx.restore()}}
