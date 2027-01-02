'use strict';
/* ---------- the world map's terrain at the scene's finer resolution (doc/OPEN_WORLD_DESIGN.md phase 1 step 2 and phase 2; the owner,
   2026-11-15: "go with all ... adding height, sea level that labs can do, and migrate them into the world generator"): the world
   lab's ground (engine/worldlab.js) on the world's own tiles, climates and relief (worldgen.js reliefOf, the map's lv), a chunk at a
   time (worldart.js paintSteps, when a chunk is painted fine: once terrainChunk, archived 2026-12-03 to archive/painters/standard.js;
   the atlas paints now, gfx/tileatlas.js, from what stays here: the palettes, terLand, terWater, terDepth, terrainProps, the lift,
   the grass). Everything stands where the map says it does: each px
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
const sst=(x,a,b)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
// (a tone of a palette by patches a few px across, a little grain within: the lab's pick)
const tpick=(L3,x,y,s)=>L3[Math.min(L3.length-1,Math.floor((wnoise2(x/5,y/5,s)*.8+hs(x,y,s+1)*.2)*L3.length))];

// Pack the ground under flat props in paint order. Wrap rows to limit the canvas height in dense woods.
function terrainPatches(props,width,draw){
  let x=0,y=0,row=0,w=0;
  for(const p of props)if(p.bake&&(p.plant||p.kind==='log'||p.kind==='stump')){
    const {width:a,height:b}=p.s;
    if(x&&x+a>width){y+=row;row=x=0}
    if(draw)draw(p,x,y,a,b);
    x+=a;w=Math.max(w,x);row=Math.max(row,b)
  }
  return [w,y+row]
}

/* the land's nature on the chunk (the world lab's: engine/worldflora.js, WORLD_FLORA): on a grid of step fine px, each cell's
   thing by its ground and climate: trees in the woods (their kind by where they stand: lowland, waterside, hills, mountain, a
   village's), bushes, logs, stumps, ferns and mushrooms under them; trees, bushes, boulders, stones, flowers (agaves and bones in
   the desert) on open ground and hills; boulders and stones up the mountains; cattails on the banks. None on water, a road, a lot, a
   ford, what the game painted over the ground or a face. rec.props: {x, y (its foot, game px), s (its picture, fine px), ax, ay,
   low (flat: no cover)}, sorted by y; rec.grass: the clumps (fine px, kind, variant), sorted by y */
function* terrainProps(rec,P,F,G,KP,X,Y,w,h,x0,y0,ww,r,vis,Lv,St,at,WB){
  const WL=P&&P.wall||null;/* (the walls' pictures: nothing is put with its own picture over one, world/townwalls.js TownWall.picOf) */
  const LAND=waysOf(P).land,FL=PX.flora,WF=WORLD_FLORA,st=WF.step,out=[],GX=[],GY=[],GT=[],GV=[],W2=w*r,H2=h*r,near=(gx,gy,d,f)=>{for(let b=-d;b<=d;b++)for(let a=-d;a<=d;a++){const u=(gx>>4)+a,v=(gy>>4)+b;if(u>=0&&v>=0&&u<MW&&v<MH&&f(v*MW+u,u,v))return true}return false};
  // (how much of a lot the ground at game px (gx, gy) is: its tiles' share, a B-spline over them read at a place warped
  //  over.warp game px: the grass's clumps thin out over it, never stopping along a lot's tile edge)
  const occ1=(u,v)=>typeof occAt==='function'&&occAt(Math.max(0,Math.min(MW-1,u)),Math.max(0,Math.min(MH-1,v)))>0?1:0,occSoft=(gx,gy)=>{const W=WORLD_TERRAIN.over.warp,wx=gx+(wnoise2(gx/20,gy/20,591)-.5)*2*W,wy=gy+(wnoise2(gx/20,gy/20,592)-.5)*2*W,u=(wx-8)/16,v=(wy-8)/16,a=Math.floor(u),b=Math.floor(v),bx=labBS(u-a),by=labBS(v-b);
    let o=0;for(let q=0;q<4;q++)for(let p=0;p<4;p++)o+=bx[p]*by[q]*occ1(a+p-1,b+q-1);return o};
  // (a field's plot (a lot's tile outside its own box): no grass over its crop at all, its edge ragged by its own painter: worldart.js farmPlot)
  const plot1=(u,v)=>{const l=typeof lotOf==='function'?lotOf(u,v):null;return !!l&&(u<l.x||u>=l.x+l.n||v<l.y||v>=l.y+l.n)};
  const ok=(gx,gy,fx,fy,soft)=>{const fo=((gy-Y)*w+gx-X)*4,go=((gy-y0)*ww+gx-x0)*4,ti=(gy>>4)*MW+(gx>>4),fi=(fy-Y*r)*W2+fx-X*r;if(WB.wetAt(gx,gy)||WB.RF.S[fi]<2*r||WB.DF.S[fi]<3*r||WB.PL[fi]||plot1(gx>>4,gy>>4)||CityPlan.bare(ti))return false;
    if(F[fo]!==G[go]||F[fo+1]!==G[go+1]||F[fo+2]!==G[go+2])return false;if(vis(fx,fy)===-1)return false;if(soft?hs(fx,fy,589)<occSoft(gx,gy)*1.15:typeof occAt==='function'&&occAt(gx>>4,gy>>4)>0)return false;
    return true};
  // (a prop's picture cut where the ground in front of it is drawn over it: a ridge nearer hides what stands behind it, as the lab's
  //  occluded; within this chunk's picture)
  const cutPic=(o,jx,jy)=>{const L=WB.lfAt(jx,jy),img=o.img,w0=img.width,h0=img.height,sx0=jx-o.ax-X*r,sy0=jy-L-o.ay-Y*r,D=WB.DEPF,W2=WB.W2,lim=jy-Y*r+r;let any=false;
    for(let y=Math.max(0,sy0);y<Math.min(WB.H2,sy0+h0)&&!any;y++)for(let x=Math.max(0,sx0);x<Math.min(W2,sx0+w0);x++)if(D[y*W2+x]>lim){any=true;break}
    if(!any)return img;const c=mkcv(w0,h0),g=c.getContext('2d');g.drawImage(img,0,0);const d=g.getImageData(0,0,w0,h0),A=d.data;
    for(let y=0;y<h0;y++){const yy=sy0+y;if(yy<0||yy>=WB.H2)continue;for(let x=0;x<w0;x++){const xx=sx0+x;if(xx>=0&&xx<W2&&D[yy*W2+xx]>lim)A[(y*w0+x)*4+3]=0}}g.putImageData(d,0,0);return c};
  // (the same for a tree's picture taken of its 3D model, another shape (stillTree): how far up its foot each column from -R to R px of
  //  it is hidden; null: nowhere)
  const cutUp=(o,jx,jy)=>{const R=o.img.width,sy=jy-WB.lfAt(jx,jy)-Y*r,lim=jy-Y*r+r,D=WB.DEPF,W2=WB.W2,up=[];let any=false;
    for(let i=-R;i<=R;i++){const x=jx-X*r+i;let u=0;if(x>=0&&x<W2)for(let y=Math.max(0,sy-o.ay-4);y<=Math.min(WB.H2-1,sy);y++)if(D[y*W2+x]>lim){u=sy-y+1;any=true;break}up.push(u)}return any?up:null};
  const pickOf=(mix,h)=>{let tot=0,sp=null;for(const q in mix)tot+=mix[q];let q=h*tot;for(const k in mix){sp=k;if((q-=mix[k])<0)break}return sp};
  const CVp=caveRocks(X,Y,w,h);
  // Another suspended chunk can change the shared sprite material between steps.
  const look=cl=>{const L=WF.look[cl];if(FL.look!==L)FL.look=L;FL.cap=L.snow};let propWork=0;
  for(let fy=Y*r+2;fy<(Y+h)*r;fy+=st){for(let fx=X*r+2;fx<(X+w)*r;fx+=st){if(!(propWork++&7))yield;const jx=Math.round(fx+(hs(fx,fy,401)-.5)*st),jy=Math.round(fy+(hs(fx,fy,402)-.5)*st);
      if(jx<X*r||jy<Y*r||jx>=(X+w)*r||jy>=(Y+h)*r)continue;const gx=Math.floor(jx/r),gy=Math.floor(jy/r);if(!ok(gx,gy,jx,jy))continue;
      const ti=(gy>>4)*MW+(gx>>4);if(massifAt(ti))continue;// (the massif bare: no tree, bush or stone on it)
      const t=tiles[ti],hl=highlandAt(ti),HL=TILE_ATLAS.highland,cl=CLIMS[terClimate(gx,gy)],C=WF.chance[cl],v=Math.floor(hs(fx,fy,403)*8),q0=hs(fx,fy,404),e=Lv[at(gx,gy)];
      // (the hills' and mountains' trees by the land's height (and a little noise), not by the tile's kind: no edge along the tiles; the
      //  highland's the mountain's)
      const eh=e+(wnoise2(gx/30,gy/30,604)-.5)*1.6,mix=WF.trees[cl],zone=t===T_MOUNT||hl||eh>=WORLD_TERRAIN.rock-1?'mountain':eh>=GEN_RELIEF.hill[1]-2?'hills':near(gx,gy,1,i=>(WM.river[i]&3)&&tiles[i]===T_WATER)?'waterside':near(gx,gy,2,(i,u,v)=>typeof occAt==='function'&&occAt(u,v)>0)?'village':'lowland';
      const put=(o,kind,low,info)=>{if(o&&!(WL&&WL.any(Math.floor((jx-o.ax)/r),Math.floor((jy-o.ay)/r),Math.floor((jx-o.ax+o.img.width-1)/r),Math.floor((jy-o.ay+o.img.height-1)/r))))out.push({x:jx/r,y:jy/r,s:cutPic(o,jx,jy),ax:o.ax,ay:o.ay,kind,low:!!low,...info})};
      const bush=pal=>put(FL.bushPic(v,pal),'bush',false,{plant:{v,pal,snow:FL.cap}});
      const tree=size=>{
        const sp=pickOf(mix[zone],hs(fx,fy,405)),snow=cl==='frost'||e>=WORLD_TERRAIN.snow-3;
        const o=FL.treePic(sp,v%6,size,snow),T={sp,v:v%6,snow},n=out.length;put(o,'tree',false,{tree:T});if(out.length>n&&out[n].s!==o.img){const up=cutUp(o,jx,jy);if(up)T.cut=up}
      };
      look(cl);let q=q0;
      // (the swamp's pools, the lab's: lily pads on them, reeds round their edges)
      {const fi=(jy-Y*r)*W2+jx-X*r,PO=C.pool;if(PO&&[4,-4,4*W2,-4*W2].some(o=>WB.PL[fi+o])&&(q-=PO.reeds)<0){put(FL.cattailPic(v),'reeds');continue}}
      if(terWood(LAND,gx,gy)>.5){if(CVp.length&&caveShare(CVp,gx,gy)>CAVE_ROCK.bare)continue;if((q-=C.woods*.4)<0){tree(hs(fx,fy,406)<.15?0:hs(fx,fy,407)<.1?2:1);continue}
        const W2c=C.woods2;if(W2c.bush&&(q-=W2c.bush)<0){bush(FL.look.bush==='oak'?(v&1?'dark':'oak'):FL.look.bush);continue}if(W2c.log&&(q-=W2c.log)<0){put(FL.logPic(10+v,v),'log',true);continue}
        if(W2c.stump&&(q-=W2c.stump)<0){put(FL.stumpPic(v),'stump',true);continue}if(W2c.fern&&(q-=W2c.fern)<0){put(FL.fernPic(v),'fern',true,{plant:{v}});continue}
        if(W2c.mushroom&&(q-=W2c.mushroom)<0){put(FL.mushroomPic(v),'mushroom',true);continue}if(W2c.agave&&(q-=W2c.agave)<0){put(FL.agavePic(v),'agave',true,{plant:{v}});continue}}
      else{const Z=t===T_MOUNT?C.mountain:t===T_HILL?C.hills:C.open,kt=hl?HL.tree:1,kb=hl?HL.boulder:1;
        if(CVp.length){const cs=caveShare(CVp,gx,gy);if(cs>0){if((q-=cs*CAVE_ROCK.boulder)<0){put(FL.boulderPic(v,11+(v%4)*3,FL.look.moss),'rock');continue}if((q-=cs*CAVE_ROCK.stone)<0){put(FL.stonePic(3+(v%4),v),'stone',true);continue}if(cs>CAVE_ROCK.bare)continue}}// (round a cave's mouth: boulders and stones, no trees at its heart)
        if(Z.tree&&(q-=Z.tree*kt)<0){tree(hl||hs(fx,fy,406)<.4?0:1);continue}
        if(Z.bush&&(q-=Z.bush*kt)<0){bush(FL.look.bush==='oak'?(v&1?'oak':'birch'):FL.look.bush);continue}
        if(Z.boulder&&(q-=Z.boulder*kb)<0){put(FL.boulderPic(v,11+(v%4)*3,FL.look.moss),'rock');continue}if(Z.stone&&(q-=Z.stone*kb)<0){put(FL.stonePic(3+(v%4),v),'stone',true);continue}
        if(Z.flowers&&(q-=Z.flowers)<0){const fv=v+Math.floor(hs(fx,fy,408)*3)*8;put(FL.flowersPic(fv),'flowers',true,{plant:{v:fv}});continue}if(Z.agave&&(q-=Z.agave)<0){put(FL.agavePic(v),'agave',true,{plant:{v}});continue}
        if(Z.bones&&(q-=Z.bones)<0){put(FL.bonesPic(v),'bones',true);continue}
        const rb=WB.RF.S[(jy-Y*r)*W2+jx-X*r];if(rb<WB.bankF*1.5&&C.bank.cattail&&(q-=C.bank.cattail)<0){put(FL.cattailPic(v),'reeds');continue}}}
  }
  // (lily pads on the swamp's still water near its shore, flat on the water: tileground.js tgRecords PL)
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
      if(jx<X*r||jy<Y*r||jx>=(X+w)*r||jy>=(Y+h)*r||BARE[(jy-Y*r)*BW2+jx-X*r])continue;const gx=Math.floor(jx/r),gy=Math.floor(jy/r);if(!ok(gx,gy,jx,jy,true))continue;const ti=(gy>>4)*MW+(gx>>4),t=tiles[ti];if(t===T_MOUNT||highlandAt(ti)&&hs(fx,fy,409)>TILE_ATLAS.highland.grass)continue;
      const cl=CLIMS[terClimate(gx,gy)],dd=WB.dw(gx,gy),g=terWood(LAND,gx,gy)>.5?'woods':dd*2<WORLD_TERRAIN.dune?'dune':meadowShare(jx,jy)>=.5?'meadow':'open';
      const ch=GS.chance[cl][g]*(.35+1.3*wnoise2(jx/GS.patch,jy/GS.patch,413))*(cl==='frost'&&g==='open'?1-WORLD_TERRAIN.snowPatch.tufts*snowDrift(jx,jy):1)*(CVp.length?1-Math.min(1,caveShare(CVp,gx,gy)/CAVE_ROCK.bare):1);if(hs(fx,fy,414)>ch)continue;
      {const L=WB.lfAt(jx,jy);GX.push(jx);GY.push(jy-L)}GT.push(Math.max(0,KI.indexOf(GS.kinds[cl][g])));GV.push(Math.floor(hs(fx,fy,415)*4))}
    if(!(((fy-Y*r-1)/GS.step)&7))yield}
  out.sort((a,b)=>a.y-b.y);rec.props=out;
  if(rec.fcv){
    const [pw,ph]=terrainPatches(out,512);
    if(pw){
      const cv=rec.logGround=mkcv(pw,ph),g=cv.getContext('2d');
      terrainPatches(out,pw,(p,x,y,w,h)=>g.drawImage(rec.fcv,...p.bake,w,h,x,y,w,h))
    }
  }
  const ground=rec.fcv?.getContext('2d');
  for(const p of out)if(p.bake){if(ground)ground.drawImage(p.s,...p.bake);else p.bake=null}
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
const TGRASS={buf:null,cv:null,t:0,skip:0,cam0:null,r:0,b0:null,b1:null,stand:null};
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
function grassOver(x,y,hw,cw=hw){const r=typeof sceneRes==='function'?sceneRes():1,T=TGRASS;if(r<=1||!T.recs||!T.cam||!PX.flora||WDEPTH.ghosting||typeof World3D!=='undefined'&&World3D.live())return;const p=grassPatch(x,y,hw,r);if(!p)return;
  GRASS_OVER.cv.getContext('2d').putImageData(GRASS_OVER.buf,0,0,0,0,p.BW,p.BH);
  // (laid where the layer lies, not where he is drawn: a man walking is drawn moved by a part of a px, his place to 1/VS px (render.js
  //  subT), and the grass over his feet was moved with him, so it slid a screen px to and fro against the grass round it as he went
  //  (the owner, 2026-11-29, again: "why i still see grass shaking when my hero hit them"); that part of a px taken back off here)
  const q=grassPlace(p,x,y,r,T.cam),GH=PX.flora.GH,cx=q[0]+(x*r-p.fx0)/r,trk=WDEPTH.trk;WDEPTH.trk=false;ctx.save();ctx.beginPath();ctx.rect(cx-cw,q[1],2*cw,GH/r);ctx.clip();try{ctx.drawImage(GRASS_OVER.cv,0,0,p.BW,p.BH,q[0],q[1],p.BW/r,p.BH/r)}finally{ctx.restore();WDEPTH.trk=trk}}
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
function terrainEnts(ents,cam){const r=sceneRes();if(!TGRASS.stand)Wind.read(cam.x+VW/2,cam.y+VH/2);bridgeEnts(ents,cam);if(r<=1)return;// (the wind where you look, read once a frame: gfx/wind.js)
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
    const QN=typeof Quality!=='undefined'&&Quality.now,QG=QN?QN.grass:1,S3=TGRASS.stand;if(S3)S3.begin();// (the graphics level's: gfx/quality.js)
    if(!TGRASS.buf||TGRASS.buf.width!==BW||TGRASS.buf.height!==BH){TGRASS.buf=new ImageData(BW,BH);TGRASS.buf.u=new Uint32Array(TGRASS.buf.data.buffer);TGRASS.cv=mkg(BW,BH);
      const nb=Math.ceil(BH/LY.band);TGRASS.b0=new Int32Array(nb).fill(1e9);TGRASS.b1=new Int32Array(nb).fill(-1)}
    // (what was written last time cleared, strip by strip, row by row; then each strip's span reckoned afresh as it is written)
    const U=TGRASS.buf.u,BD=LY.band,b0=TGRASS.b0,b1=TGRASS.b1;
    for(let b=0;b<b0.length;b++){if(b1[b]<0)continue;for(let y=b*BD,ye=Math.min(BH,y+BD);y<ye;y++)U.fill(0,y*BW+b0[b],y*BW+b1[b]+1);b0[b]=1e9;b1[b]=-1}
    const mk=(xa,xb,ya,yb)=>{if(xa<0)xa=0;if(xb>=BW)xb=BW-1;if(ya<0)ya=0;if(yb>=BH)yb=BH-1;if(xa>xb||ya>yb)return;for(let b=(ya/BD)|0,be=(yb/BD)|0;b<=be;b++){if(xa<b0[b])b0[b]=xa;if(xb>b1[b])b1[b]=xb}};
  // (the water moving, the lab's: foam riding the shore, the river's current in streaks running down it (a lit crest, a darker trough
    //  behind it, each px of a streak sharing its phase with those beside it, so they run as lines, not dots), white down a fall)
    //  (a streak's crest, body and tail as strong as flow.ink says (they were .6, .36, .19: on a wide river on a phone's screen its
    //   long white streaks in every lane read as rain on the water; the owner, 2026-11-29: "Recheck water flow effect, right now it
    //   looks weird"); a fall's white water and the shore's foam as they were)
    {const ts=now/1000,RW=WORLD_WAYS.river.flow,ink=(a,rgb)=>((Math.round(a*255)<<24)|rgb)>>>0,FO=0xd8f6f4ec,WF=0x99fffcfa,CR=ink(RW.ink[0],0xfffcfa),SP=ink(RW.ink[1],0xf2ece0),SL=ink(RW.ink[2],0xeee4d4);
      const put=(x,y,v)=>{U[y*BW+x]=v;const b=(y/BD)|0;if(x<b0[b])b0[b]=x;if(x>b1[b])b1[b]=x};
      for(const c of recs){const S=S3?null:c.shore,F=c.flow,ox=c.cx*CHUNK*r-cxr,oy=c.cy*CHUNK*r-cyr;
        if(S)for(let k=0;k<S.length;k+=3){const x=S[k]+ox,y=S[k+1]+oy;if(x<0||y<0||x>=BW||y>=BH||vs((x+cxr)/r,(y+cyr)/r)<2)continue;if(Math.sin(ts*1.6+S[k+2]/100)>.45)put(x,y,FO)}
        if(F)for(let k=0;k<F.length;k+=5){const x=F[k]+ox,y=F[k+1]+oy;if(x<0||y<0||x>=BW||y>=BH||vs((x+cxr)/r,(y+cyr)/r)<2)continue;
          if(F[k+2]===-1){if((((F[k+1]+c.cy*CHUNK*r)*.5-ts*24+F[k+3])%5+5)%5<1)put(x,y,WF)}
          else if(F[k+2]===-2){if(((ts*7+F[k+3]*.37)|0)%4===0)put(x,y,(F[k+3]&1)?WF:SP)}else{const v=F[k+4],len=(v&255)/10||RW.len,sp=(v>>8)/20||1,P=Math.max(RW.period,len*RW.wide.per),q=((F[k+2]-ts*RW.speed*sp+F[k+3])%P+P)%P;if(q<len)put(x,y,q>len-1.2?CR:q>len*.4?SP:SL)}}}}
    for(const c of recs){const Gr=c.grass;if(!Gr)continue;const GL=Gr.L||(Gr.L=new Int8Array(Gr.n).fill(GRASS_OVER.none)),fy0=cyr-4,fy1=cyr+2*M+VH*r+GH;let lo=0,hi=Gr.n;while(lo<hi){const m=(lo+hi)>>1;if(Gr.Y[m]<fy0)lo=m+1;else hi=m}
      for(let k=lo;k<Gr.n&&Gr.Y[k]<=fy1;k++){const X=Gr.X[k],Y=Gr.Y[k],bx=X-cxr-5,by=Y-cyr-9;if(bx<-GW||bx>BW||QG<1&&hs(X,Y,439)>=QG){GL[k]=GRASS_OVER.none;continue}const st=vs(X/r,Y/r);if(!st){GL[k]=GRASS_OVER.none;continue}
        // (its lean the wind's now (gfx/wind.js: none in still air), in your sight; out of it upright; L: the lean it is drawn at,
        //  grassOver's; one not drawn: GRASS_OVER.none)
        const lean=st===2&&WN.sway?Wind.grassLean(X,Y,n):0;
        // (in the 3D view each stood up on its foot instead (world3d.js Grass3D), none laid flat)
        if(S3){GL[k]=lean;S3.add(Gr,k,r,Gr.T[k]*4+Gr.V[k],lean);continue}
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
  const wide=SpriteBake.live()?STILL_BAKE.trees.pad:0,px0=cam.x-wide,px1=cam.x+VW+wide;TER_CAM=cam;
  for(const c of recs)for(const p of c.props){if(p.bake)continue;const X=p.x-p.ax/r,Y=p.y-p.ay/r;if(X>px1||X+p.s.width/r<px0||p.y<y0||Y>y1||!vs(p.x,p.y)||(p.tree||p.plant||p.kind==='stump')&&CampSite.cleared(p.x,p.y))continue;if(vs(p.x,p.y)===2)Leaves.seen(p);// (a tree in your sight may let a leaf go: gfx/wind.js)
    ents.push(p._e&&p._e.r===r?p._e:(p._e=propEnt(p,r)))}}
let TER_CAM={x:0,y:0};
// (a tree's picture taken of its 3D model (gfx/stillbake.js) in its painted one's place, on the same foot, cut where that one is:
//  false, none to draw)
function stillTree(p,r,L){let k=Stills.tree(p.tree,p.ay);if(!k)return false;if(p.tree.cut){if(p._sk!==k){p._sk=k;p._sc=Stills.hide(k,p.tree.cut)}k=p._sc}const c=TER_CAM,sx=Math.round((p.x-k.ax/r-c.x)*r)/r,sy=Math.round((p.y-k.ay/r-c.y)*r)/r;
  Wind.lay(k,sx,sy-L,k.width/r,k.height/r,r,Wind.shift(p));depthPic(terrainHalf(k,r),sx,sy,k.ay/r,true);return true}
// (a prop's entry among what stands: drawn at its lift by fl (liftDraw), what is not flat in the depth's pictures)
function propEnt(p,r){const X=p.x-p.ax/r,Y=p.y-p.ay/r,w=p.s.width/r,h=p.s.height/r,fl=L=>{if(p.tree&&stillTree(p,r,L))return;const c=TER_CAM,sx=Math.round((X-c.x)*r)/r,sy=Math.round((Y-c.y)*r)/r;Wind.lay(p.s,sx,sy-L,w,h,r,p.low?0:Wind.shift(p));if(!p.low)depthPic(terrainHalf(p.s,r),sx,sy,p.ay/r,true)};// (its crown by the wind: gfx/wind.js)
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
// (whether it is drawn as open water a thing wades or swims in: wet, not frozen)
function drawnOpen(x,y){return WorldGround.open(x,y)}
function liftAt(x,y){return WorldGround.height(x,y)}
// (where a thing standing at map px (x, y) is drawn: its y up by its ground's lift, as liftDraw draws it; what is drawn on it after
//  the scene, out of liftDraw (a blessing's light, the eye over your hero, a quest's mark), there too)
const liftY=(x,y)=>GROUND3.plan?y:y-liftAt(x,y);// (on the 3D view's plan of the ground, as it is: vfx.js GROUND3)
// the map point whose ground shows at the view's point (x, y) (the camera's map px plus the screen's): the chunk's own (rec.dep)
function liftGround(x,y){return WorldGround.unproject(x,y)}
// a thing drawn up by its ground's lift (e.x, e.ly or e.y: where it stands); a mover (front) has the ground in front of it drawn again
// over it, where a ridge nearer hides it (liftFront); not while it is drawn again alone for its outline (depth.js ghostOver: the
// ground's strips were outlined too, a box round a carcass by a slope, the owner, 2026-11-30: "when i hunt and carcass laying on the
// floor but the floor got highlighted")
function liftDraw(e,front){const x=e.lx??e.x;if(x==null){e.f();return}const mover=front&&!e.wall&&!e.top;if(typeof WDEPTH!=='undefined'&&WDEPTH.ghosting)front=false;const y=e.ly??e.y,deck=typeof ON_DECK!=='undefined'&&ON_DECK,L0=e.lift??(e.wall?TownWall.liftOn(x,y):liftAt(x,y)),
    L=mover&&!deck&&typeof standCap==='function'?standCap(x,y,L0):L0,plan=front&&!deck&&L===L0?liftPlan(x,y,L):null;// (a mover before a structure: no higher than its foot, depth.js standCap; then no ground before him put back: it is the structure's)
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
