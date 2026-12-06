'use strict';
/* ---------- drawing the walkable scenes (their rules: scene/scene.js): the place painted once, then people, labels and light each frame, zoomed in ---------- */
// sceneCv(S) paints the ground, streets, walls, water, buildings and decorations into one canvas (kept on S); drawScene
// draws its view around you at SCENE_ZOOM, the people sorted by depth, a mark over everyone who keeps a shop, the name of
// whoever is near and how to talk to them, and the night with lit windows.
function sceneCv(S){
  const ready=Object.values(SCENE_ROLES).every(r=>uiIconReady(r.icon));if(S.cv&&S.iconArt===ready)return S.cv;S.iconArt=ready;const W=S.W,H=S.H,T=TILE,L=S.lay,AR=SETTLE_ART,G0=SCENE_GROUND[S.clim]||SCENE_GROUND.grass;S.lights=[];S.props=[];S.sentries=[];
  return S.cv=mkc(W*T,H*T,g=>{
    const r=(c,x,y,w,h)=>rect(g,c,x,y,w||1,h||1),n=(x,y,k)=>hs(x,y,S.seed*31+k),stand=(img,px,py,feet)=>S.props.push({prop:true,img,px,py,y:feet});
    sceneGround(g,S);
    // (tufts and flowers in the grass, pebbles on the earth; a pier's planks)
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const v=sceneAt(S,x,y),px=x*T,py=y*T;
      if(v===S_GROUND&&!L.inside(x,y))for(let k=0;k<2;k++){const a=px+Math.floor(n(x,y,k+9)*13),b=py+3+Math.floor(n(x,y,k+19)*11),f=n(x,y,k+29);if(f<.5){r(G0[1],a,b,1,2);r(G0[1],a+2,b,1,2);r(G0[2],a+1,b-1,1,2)}else if(f>.93){r(['#e8e4d0','#e8c860','#c86a8a'][k+x&1?0:(y+k)%3],a,b);r(G0[1],a,b+1)}}
      if(v===S_PIER){r('#8a6a3a',px,py+1,T,T-2);for(let i=0;i<T;i+=4)r('#6a4a2a',px+i,py+1,1,T-2)}}
    // its ring: walls, towers and gatehouses standing (RingArt), their shadow on the ground; no walls: a fence of posts and rails
    const wl=S.wall,wc=wl>=2?'#8a8e98':'#7a5a32',wd=wl>=2?'#5a5e68':'#4a3420',RG=L.ring,ring=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&!!RG[y*W+x];
    if(wl>0){const A=DefenceArt.of(S);if(A.shadow){g.save();g.globalAlpha=PX.MODEL_SHADE;g.drawImage(A.shadow.img,A.shadow.x,A.shadow.y);g.restore()}S.props.push(...A.pieces);S.sentries=A.sentries;
      // (what an assault left, not yet mended (scene/settlement.js Scars): rubble where its wall was brought down, splinters in the gate stormed)
      const sc=Scars.of(townBy(S.ref)),gq=Scars.gate(L,sc);
      for(const i of A.skip){const x=i%W,y=(i/W)|0,px=x*T,py=y*T;for(let k=0;k<9;k++)r(k%3?wc:wd,px+Math.floor(n(x,y,40+k)*12),py+2+Math.floor(n(x,y,50+k)*11),3+(k%3),2+(k%2))}
      if(gq&&sc.gate)for(let k=0;k<9;k++)r(k%2?'#6a4a2a':'#3a2614',gq.x*T+Math.floor(n(gq.x,k,61)*(gq.w*T-6)),gq.y*T+Math.floor(n(gq.y,k,62)*(gq.h*T-3)),5+(k%3),2);
      for(const q of L.towers){const p=L.def.at(q.x,q.y),row=L.def.row(p),w=L.def.wallRow(p);if(q.gate)S.lights.push({x:q.x*T+8,y:q.y*T-w.z,r:14});if(row.lamp)S.lights.push({x:q.x*T+8,y:q.y*T+8-w.z-w.over-(row.up||0),r:22,col:row.lamp})}}
    else for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(!RG[y*W+x])continue;const px=x*T,py=y*T;
      if(ring(x+1,y)){r('#8a6a3a',px+8,py+6,T,1);r('#6a4a2a',px+8,py+7,T,1);r('#8a6a3a',px+8,py+10,T,1);r('#6a4a2a',px+8,py+11,T,1)}
      if(ring(x,y+1)){r('#8a6a3a',px+7,py+8,1,T);r('#6a4a2a',px+8,py+8,1,T)}
      r('rgba(10,14,24,.25)',px+8,py+13,4,2);r('#7a5a32',px+7,py+3,2,11);r('#4a3420',px+9,py+3,1,11);r('#9a7a4a',px+7,py+2,3,1)}
    // decorations: what lies flat drawn here, what stands kept for the frame (S.props, sorted with the people)
    for(const d of S.deco){const px=d.x*T,py=d.y*T;
      if(d.k==='well'){const m=sceneObj(S,'well',d.x+d.y);if(m){g.save();g.globalAlpha=PX.MODEL_SHADE;if(m.shadow)g.drawImage(m.shadow,px,py);g.restore();stand(m.img,px,py+T-m.img.height,py+T-2)}else{r('#6a6e78',px+1,py+6,14,9);r('#8a8e98',px+1,py+6,14,2);r('#2a4a6a',px+3,py+8,10,3)}}
      // (a small thing of its yard's: the builders' own (hay, a cart, a woodpile, crates), standing)
      if(d.k==='obj'){const m=sceneObj(S,d.type,d.v);if(m){g.save();g.globalAlpha=PX.MODEL_SHADE;if(m.shadow)g.drawImage(m.shadow,px,py+T-m.img.height);g.restore();stand(m.img,px+((T-m.img.width)>>1),py+T-m.img.height,py+T-2)}}
      if(d.k==='lamp'){r('rgba(10,14,24,.25)',px+6,py+14,5,2);r('#3a3a40',px+7,py+3,2,12);r('#e8c060',px+6,py+1,4,3);S.lights.push({x:px+8,y:py+2,r:10})}
      if(d.k==='stall'){const aw=['#c84a3a','#3a74c8','#c8a03a','#4a9a4a'][d.v%4];r('rgba(10,14,24,.25)',px+2,py+14,30,3);r('#6a4a2a',px+2,py+6,28,9);r('#8a6a3a',px+2,py+6,28,2);r(aw,px,py-1,32,6);for(let i=0;i<32;i+=6)r('#f0ece0',px+i,py-1,3,6);r(shade(aw,.7),px,py+4,32,1);r('#6a4a2a',px+1,py+4,1,11);r('#6a4a2a',px+30,py+4,1,11);
        for(let i=0;i<4;i++)r(['#c8a03a','#e05a3a','#78c474','#e8e4d0'][(d.v+i)%4],px+5+i*6,py+7,4,3)}
      // (a field: tilled rows, its crop by its draw (fl: flowers), a fence of posts and rails round it)
      if(d.k==='field'){const c=(d.fl?[['#3c7838','#e8566a'],['#3c7838','#f6c45a'],['#3c7838','#c6aaf2']]:[['#b89a4a','#d8c060'],['#6a8a3a','#8aa84a'],['#8a6a3a','#a8884a']])[d.v%3],w=d.w*T,h=d.h*T;r('#6a5234',px,py,w,h);for(let j=2;j<h-2;j+=4){r(c[0],px+2,py+j,w-4,2);for(let i=3;i<w-3;i+=5)r(c[1],px+i,py+j,2,1)}
        for(const yy of [py,py+h-2]){r('#8a6a3a',px,yy,w,1);r('#5a3a20',px,yy+1,w,1)}for(const xx of [px,px+w-1])r('#6a4a2a',xx,py,1,h);for(let i=0;i<=w;i+=8)for(const yy of [py-2,py+h-4]){r('#7a5a32',Math.min(px+i,px+w-2),yy,2,5);r('#9a7a4a',Math.min(px+i,px+w-2),yy,1,1)}}
      // (a tree: the battlefield's own of the climate's species (engine/ground.js PX.battleTree), standing; its shadow to the lower right)
      if(d.k==='tree'||d.k==='wood'){const clim=PX.GROUND_PAL[S.clim]?S.clim:'grass',P=PX.GROUND_PAL[clim],sp=P.species.length?P.species[d.v%P.species.length][0]:'palm',[tw,sw]=AR.tree;
        g.drawImage(PX.battleShadow(sw),px+T/2-4,py+T-8);stand(PX.battleTree(clim,sp,d.v%3),px+T/2-tw/2,py+T-tw,py+T-2)}}
    // (rock where the map has mountain: the battlefield's boulder, twice its size, on a tile of the map)
    for(const d of S.deco)if(d.k==='rock'){const o=PX.battleObstacle('rock',S.clim,d.v),s=o.s,img=mkc(s.width*2,s.height*2,q=>{q.imageSmoothingEnabled=false;q.drawImage(s,0,0,s.width*2,s.height*2)});stand(img,d.x*T+T-s.width,(d.y+2)*T-s.height*2,(d.y+2)*T-2)}
    // the pier's boat
    if(S.pier){const px=(S.pier.x+3)*T,py=(S.pier.y+2)*T+2;r('#6a4a2a',px,py,24,6);r('#8a6a3a',px+2,py,20,2);r('#e8e4d0',px+10,py-14,1,14);r('#e8e4d0',px+11,py-12,8,9)}
    // buildings: each one's ground and shadow here, its picture standing (drawScene: sorted with the people by its feet)
    for(const b of S.blds)sceneBld(g,S,b);
  });
}
// (one of the builders' small things (engine/buildmodels.js PX.objectModel: a well, crates); null: the builders have none)
function sceneObj(S,type,seed){try{return PX.objectModel({type,people:'human',culture:S.cul,seed:(S.seed+seed)%4,yaw:0,env:S.clim||'grass'})}catch(e){return null}}
/* the ground of a holding's map, a pixel at a time (SETTLE_ART.earth): grass in soft patches of its climate's three greens; inside
   its ring, packed earth by the streets and buildings (a walled place and a town mostly earth, a village's worn only at its
   doors), grass left in the far corners; its streets cobbled inside a walled place or a town (a yard's or a round's bent path: dirt, L.dirt), their edges broken, else a dirt
   road, as the roads on from its gates are; water with a darker deep and glints */
function sceneGround(g,S){const W=S.W,H=S.H,T=TILE,PW=W*T,PH=H*T,L=S.lay,s=S.seed*31,rgb=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
  const G0=(SCENE_GROUND[S.clim]||SCENE_GROUND.grass).map(rgb),E=(SIEGE_TOWN.earth[S.clim]||SIEGE_TOWN.earth.grass).map(rgb),CB=['#4e4840','#7a7268','#8a8276','#9a9284'].map(rgb),WA=['#3a6a9a','#5a8aba','#2f5a86'].map(rgb);
  const town=S.wall>0||L.kind==='town'||L.kind==='city',thr=town&&!L.dirt?SETTLE_ART.earth.town:SETTLE_ART.earth.country,tile=(x,y)=>x<0||y<0||x>=W||y>=H?S_GROUND:S.tiles[y*W+x],path=(x,y)=>tile(x,y)===S_PATH;
  // (how near a street or something standing each tile inside is, 1 to 0 three tiles off)
  const near=new Float32Array(W*H),d=new Int8Array(W*H).fill(-1),q=[];
  for(let i=0;i<W*H;i++){const v=S.tiles[i];if(L.inside(i%W,(i/W)|0)&&(v===S_PATH||v===S_SOLID)){d[i]=0;q.push(i)}}
  for(let h=0;h<q.length;h++){const i=q[h],x=i%W,y=(i/W)|0;if(d[i]>=3)continue;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy,j=ny*W+nx;if(nx>=0&&ny>=0&&nx<W&&ny<H&&d[j]<0){d[j]=d[i]+1;q.push(j)}}}
  for(let i=0;i<W*H;i++)near[i]=d[i]<0?0:1-d[i]/3;
  const nearAt=(x,y)=>{const fx=x/T-.5,fy=y/T-.5,x0=Math.floor(fx),y0=Math.floor(fy),tx=fx-x0,ty=fy-y0,at=(i,j)=>near[clamp(j,0,H-1)*W+clamp(i,0,W-1)];return at(x0,y0)*(1-tx)*(1-ty)+at(x0+1,y0)*tx*(1-ty)+at(x0,y0+1)*(1-tx)*ty+at(x0+1,y0+1)*tx*ty};
  const nz=(x,y,G,k)=>{const gx=Math.floor(x/G),gy=Math.floor(y/G),tx=x/G-gx,ty=y/G-gy,a=hs(gx,gy,s+k),b=hs(gx+1,gy,s+k),c=hs(gx,gy+1,s+k),e=hs(gx+1,gy+1,s+k);return a+(b-a)*tx+(c-a)*ty+(a-b-c+e)*tx*ty};
  const im=g.createImageData(PW,PH),D=im.data;
  for(let y=0;y<PH;y++)for(let x=0;x<PW;x++){const tx=x>>4,ty=y>>4,v=S.tiles[ty*W+tx],ins=L.inside(tx,ty),h=hs(x,y,s+1);let c;
    const grass=()=>{const m=nz(x,y,44,2)+(h-.5)*.2;return h<.03?G0[1]:h>.98?G0[2]:m<.3?G0[1]:m>.72?G0[2]:G0[0]},earth=()=>{const k=hs(x>>1,y>>1,s+3);return k<.12?E[1]:k>.9?E[2]:E[0]};
    const ground=()=>ins&&nz(x,y,14,7)*.6+nearAt(x,y)*.6>thr+(h-.5)*.1?earth():grass();
    if(v===S_WATER||v===S_PIER)c=hs(x>>2,y,s+4)<.07?WA[1]:nz(x,y,20,5)<.38?WA[2]:WA[0];
    else if(v===S_PATH){const fx=x&15,fy=y&15,rim=fx<2&&!path(tx-1,ty)||fx>13&&!path(tx+1,ty)||fy<2&&!path(tx,ty-1)||fy>13&&!path(tx,ty+1);
      if(rim&&h<.45)c=ground();
      else if(town&&!L.dirt&&(ins||L.ring[ty*W+tx]||L.inside(tx,ty-1)||L.inside(tx,ty+1)||L.inside(tx-1,ty)||L.inside(tx+1,ty))){const row=y>>2,off=(row&1)*3,j=(y&3)===0||(x+off)%6===0,k=hs(Math.floor((x+off)/6),row,s+6);c=j?CB[0]:k<.3?CB[1]:k<.7?CB[2]:CB[3]}
      else{const k=hs(x>>1,y>>1,s+8);c=k<.16?E[1]:k>.86?E[2]:h>.985?CB[3]:E[0]}}
    else c=ground();
    const i=(y*PW+x)*4;D[i]=c[0];D[i+1]=c[1];D[i+2]=c[2];D[i+3]=255}
  g.putImageData(im,0,0)}
/* ---------- a holding's ring as it stands (the owner, 2026-12-05, of a painted castle town: "Why cant you make something like
   this") ----------
   Its walls, towers and gatehouses are models of the engine's (engine/model.js PX.model: the buildings' own renderer, so their
   stone, light and outline), on the plan's tiles, each drawn as its piece's type says (data/defences.js DEFENCES, world/defences.js
   Defences: a stretch's, a tower's and a gate's rows; a tower's and a gate's shapes by their recipes, DefenceArt.towers, .gates): a
   wall-walk its row's z up, merlons on its outer edge, its faces seen from
   the south; a tower on each of the plan's, standing out of the wall; a gatehouse over a north or south gate, its arch a hole you
   walk through under its raised portcullis, the holder's banners on the towers beside it; an east or west gate seen from its side:
   its doors open out of it, a walk across it, his banner out from its tower (the tower south of it left out: it would hide the way). A palisade: stakes with their points, log towers under roofs, gateposts and a beam.
   Small models, never one of the whole ring (a model's cost is its picture's area: a city's ring in one took a second): a wall
   tile's is built with its eight neighbours about it, so it joins them with no outline between, and only its own pixels are kept
   (mod: those whose ground point is in its tile); one of each kind there is (the tiles about it that are wall, the sides open to
   the country), kept for every holding of that stone (DefenceArt.kept). Each piece is drawn with the people by the ground line it
   stands on (drawScene), so a wall south of you hides you and one north of you stands behind you. Kept on the plan while its look
   holds (its culture, climate, walls, holder's colour and device, and scars). pieces: [{prop, img, px, py, y, piece: a tower's
   name, flag: a standard, part: a gate's part (floor, veil, over, leaf, flag), fade: a box (px): thinned while you stand in it}]; shadow: its mask, laid once (S.flat: none);
   sentries: its watch on the walk, [{x, y, z}]; skip: the ring's tiles an assault brought down (Scars: on a plan read off the
   map, those on the map's own tiles noted).
   The map draws the same pieces at half their size for a holding's walls there (world/townwalls.js TownWall.art: S its plan on the
   map, world/mapplan.js; S.shut: its portcullis down) ---------- */
class DefenceArt{
  static of(S,sc=Scars.of(townBy(S.ref))){const L=S.lay,key=[S.cul,S.clim,S.wall,S.col,S.dev,sc?sc.side+(sc.gate?1:0)+sc.holes+(sc.at?'@'+sc.at.join('.'):'')+(sc.gw!=null?'g'+sc.gw:'')+(sc.gws&&sc.gws.length?'G'+sc.gws.join('.'):''):'',S.shut?'shut':''].join('|');if(!L.art||L.art.key!==key)L.art=new DefenceArt(S,sc,key);return L.art}
  static holes(L,sc){const at=Scars.holes(L,sc);if(at)return at;const out=new Set(),gq=sc&&L.gates.find(q=>q.side===sc.side);if(!gq)return out;
    for(let k=0;k<sc.holes;k++){const a=gq.a+(k%2?-1:1)*(4+3*(k>>1));for(const b of [a,a+1]){const [x,y]=L.edge(gq.side,b,1);if(L.ring[y*L.S+x]&&!L.towers.some(q=>q.x===x&&q.y===y))out.add(y*L.S+x)}}return out}
  /* (a module: a model on a cell, its parts in the plan's px about its tile's corner (fill(box, parts, decals): box(name, x0, x1,
     y0, y1, z0, z1, more)); own(x, y, face): is a pixel standing at that ground point its own (none: all are); paint(g, ox, oy):
     drawn on before it is cut. {img, dx, dy}: its picture and where it lies from its tile's corner; null: nothing of its own shows) */
  static mod(key,cell,env,wall,top,fill,own,paint){const K=DefenceArt.kept;if(K.has(key))return K.get(key);const parts=[],decals=[],N=cell;
    fill((name,x0,x1,y0,y1,z0,z1,x)=>parts.push(Object.assign({k:'box',name,u:[x0,x1],v:[2*y0,2*y1],z:[z0,z1],wall,top:true,topMat:top},x)),parts,decals);
    const m=PX.model({cell:N,yaw:0,seed:7,env,parts,decals,dwellings:[],marks:{o:[0,0,0]}}),[ox,oy]=m.marks.o,q=m.img.getContext('2d',{willReadFrequently:true});if(paint)paint(q,ox,oy);
    const I=m.px,F=I.F,D=q.getImageData(0,0,N,N).data,mine=new Uint8Array(N*N);let x0=N,x1=-1,y0=N,y1=-1;
    for(let i=0;i<N*N;i++){if(!D[i*4+3]||I.fi[i]<0)continue;const f=F[I.fi[i]];if(!own||own(i%N-ox,Math.round(((i/N)|0)-oy+I.z[i]),!!f&&f.cls==='wall'))mine[i]=1}
    for(let i=0;i<N*N;i++){if(!D[i*4+3]||I.fi[i]>=0)continue;for(const j of [i+N,i-1,i+1,i-N])if(j>=0&&j<N*N&&mine[j]===1){mine[i]=2;break}}
    for(let i=0;i<N*N;i++)if(mine[i]){const x=i%N,y=(i/N)|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
    const w=x1-x0+1,h=y1-y0+1,out=x1<0?null:{dx:x0-ox,dy:y0-oy,img:mkc(w,h,g=>{const o=g.createImageData(w,h);for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*N+x;if(!mine[i])continue;const j=((y-y0)*w+x-x0)*4;o.data[j]=D[i*4];o.data[j+1]=D[i*4+1];o.data[j+2]=D[i*4+2];o.data[j+3]=255}g.putImageData(o,0,0)})};
    K.set(key,out);return out}
  constructor(S,sc,key){this.key=key;this.pieces=[];this.sentries=[];this.shadow=null;
    const L=S.lay,D=L.def,W=S.W,T=TILE,env=S.clim||'grass',skip=this.skip=DefenceArt.holes(L,sc),look=PX.MODEL_LOOK&&PX.MODEL_LOOK[S.cul]||{},stone=look.fort||'stone';
    const ring=(x,y)=>x>=0&&y>=0&&x<W&&y<W&&!!L.ring[y*W+x]&&!skip.has(y*W+x),gate=(x,y)=>L.gates.some(q=>x>=q.x&&x<q.x+q.w&&y>=q.y&&y<q.y+q.h),out=(x,y)=>!ring(x,y)&&!L.inside(x,y)&&!gate(x,y);
    // (a ring tile's wall: its stretch's row, under a tower the wall it stands in; a wall's face, its walk and its crown's materials)
    const rowAt=(x,y)=>D.wallRow(D.at(x,y)),face=r=>r.mat||stone,walk=r=>r.top||face(r),cmat=r=>r.crownMat?{wall:r.crownMat,topMat:r.crownMat}:null;
    // (a parapet along a strip and its merlons; a palisade's: its stakes' points)
    const crown=(r,box,name,x0,x1,y0,y1,z)=>{const [ml,mh,gap]=r.crown,cm=cmat(r);box(name,x0,x1,y0,y1,z,z+2,cm);const al=x1-x0>=y1-y0;for(let a=(al?x0:y0)+1;a+ml<=(al?x1:y1);a+=ml+gap)al?box(name,a,a+ml,y0,y1,z+2,z+2+mh,cm):box(name,x0,x1,a,a+ml,z+2,z+2+mh,cm)};
    const put=(m,x,y,feet,piece,part)=>{if(m)this.pieces.push({prop:true,img:m.img,px:x+m.dx,py:y+m.dy,y:feet,piece,part,fade:fade.get(Math.floor(y/T)*W+Math.floor(x/T))})};
    // (an east or west gate: its wall's column; the wall's end south of it stands over its way, so those tiles' pictures thin while
    // you stand in it (fade: the way's box, px; drawScene))
    const sideCol=g=>g.side==='W'?g.x+g.w-1:g.x,fade=new Map();
    for(const g of L.gates){if(g.side==='N'||g.side==='S')continue;const rx=sideCol(g),z=D.wallRow(D.at(g.x,g.y)).z,box={x0:g.x*T-6,y0:g.y*T,x1:(g.x+g.w)*T+6,y1:(g.y+g.h)*T+3};for(let k=0;k*T<z;k++)fade.set((g.y+g.h+k)*W+rx,box)}
    // (its towers that stand: each one's row, the wall it stands in, how far out of it and how high)
    const tw=L.towers.filter(q=>!skip.has(q.y*W+q.x)).map(q=>{const p=D.at(q.x,q.y),row=D.row(p),wall=D.wallRow(p);return{q,T,row,wall,look,out:row.out,z:wall.z+wall.over+(row.up||0),mat:row.mat||face(wall),walk:walk(wall),crown:(...a)=>crown(wall,...a)}});
    // (its shadow: every tile of wall, and every tower, swept along the light by its height: one mask)
    const sh=S.flat?null:mkc(W*T,W*T,g=>{g.fillStyle='#000';const [sx,sy]=SETTLE_ART.sun,sweep=(x0,y0,x1,y1,z)=>{const dx=z*sx,dy=z*sy;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y0);g.lineTo(x1+dx,y0+dy);g.lineTo(x1+dx,y1+dy);g.lineTo(x0+dx,y1+dy);g.lineTo(x0,y1);g.fill()};
      for(let y=0;y<W;y++)for(let x=0;x<W;x++)if(ring(x,y))sweep(x*T,y*T,(x+1)*T,(y+1)*T,rowAt(x,y).z);for(const c of tw)sweep(c.q.x*T-c.out,c.q.y*T-c.out,(c.q.x+1)*T+c.out,(c.q.y+1)*T+c.out,c.z)});this.shadow=sh&&{img:sh,x:0,y:0};
    // (the walls, a tile at a time: its kind is its wall's type, the tiles about it that are wall (drawn as its own type: stretches
    // meet at a tower or a gate) and its sides open to the country)
    for(let y=0;y<W;y++)for(let x=0;x<W;x++){if(!ring(x,y))continue;const r=rowAt(x,y),wz=r.z;let bits='';for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)bits+=ring(x+i,y+j)?1:0;const o=[out(x,y-1),out(x,y+1),out(x-1,y),out(x+1,y)],kb=r.kerb?[[0,-1],[0,1],[-1,0],[1,0]].map(([i,j])=>!ring(x+i,y+j)&&L.inside(x+i,y+j)):[],km=cmat(r);
      put(DefenceArt.mod([r.key,face(r),env].join()+'|t'+bits+o.map(Number).join('')+kb.map(Number).join(''),96,env,face(r),walk(r),box=>{for(const j of [-1,1])for(let i=-1;i<=1;i++)if(bits[(j+1)*3+i+1]==='1')box('rw',i*T,(i+1)*T,j*T,(j+1)*T,0,wz);box('rw',bits[3]==='1'?-T:0,bits[5]==='1'?2*T:T,0,T,0,wz);/* (its own row one stretch: a face with no pier at every tile) */
        if(o[0])crown(r,box,'mer',0,T,0,2,wz);if(o[1])crown(r,box,'mer',0,T,T-2,T,wz);if(o[2])crown(r,box,'mer',0,2,0,T,wz);if(o[3])crown(r,box,'mer',T-2,T,0,T,wz);
        if(kb[0])box('mer',0,T,0,2,wz,wz+r.kerb,km);if(kb[1])box('mer',0,T,T-2,T,wz,wz+r.kerb,km);if(kb[2])box('mer',0,2,0,T,wz,wz+r.kerb,km);if(kb[3])box('mer',T-2,T,0,T,wz,wz+r.kerb,km)},
        (px,ys,face)=>px>=0&&px<T&&(face?ys>0&&ys<=T:ys>=0&&ys<T)),x*T,y*T,(y+1)*T)}
    // (its towers, each whole, by its row's recipe; none south of an east or west gate; the holder's banner, his realm's device on
    // it, on the two beside a north or south gate; his standard on its great tower's top)
    for(const c of tw){const q=c.q,w=c.wall;if(L.gates.some(g=>(g.side==='W'||g.side==='E')&&q.gate&&q.y===g.y+g.h&&q.x>=g.x&&q.x<g.x+g.w))continue;
      const ban=c.ban=!!c.row.banner&&q.gate&&L.gates.some(g=>(g.side==='N'||g.side==='S')&&q.x>=g.x-1&&q.x<=g.x+g.w&&q.y>=g.y&&q.y<g.y+g.h);
      const feet=(q.y+1)*T+c.out+.2;
      put(DefenceArt.mod([c.row.key,w.key,c.mat,c.row.roof?DefenceArt.roof(c).mat:'',c.look.felt||'',env].join()+'|w'+(ban?S.col+S.dev:''),96,env,face(w),walk(w),(box,parts,decals)=>DefenceArt.towers[c.row.look](c,box,parts,decals),null,ban?(g,ox,oy)=>DefenceArt.banner(g,ox+T/2-4,oy+T+c.out-c.z+7,S.col,S.dev):null),q.x*T,q.y*T,feet,D.at(q.x,q.y).name);
      if(c.row.flag){const b=bannerSprite({k:'banner',col:S.col,dev:S.dev},0);this.pieces.push({prop:true,flag:true,img:b,px:q.x*T+T/2-b.px,py:q.y*T+T/2-c.z-(c.row.roof?c.row.roof[1]:0)-b.py,y:feet+.1})}}
    /* (a gate, by its row's recipe, in parts, each drawn by its own ground line (the owner, 2026-12-06: "separated the gate sprite
       into several layers so the gate beam etc can be above player"). floor: its passage's dark, by its far line, so under whoever
       stands in it, and a veil of it over whoever stands deep in it. over: what he passes under, by its near line: a gatehouse, its arch a hole through its picture, its portcullis'
       teeth in it (shut: its bars down; a gate an assault broke: none); a side gate's walk across. leaf: a side gate's doors, open
       out of it, each by its own jamb (shut: across it). A north or south gate stands across the way. An east or west one is seen
       from its side (Codex's board, side-gates.png): its tower north of the way, the holder's banner out from it, the walk across
       from it to the wall's end south of the way (no tower there: it would hide the way)) */
    const part=(img,px,py,feet,part)=>this.pieces.push({prop:true,img,px,py,y:feet,part});
    for(const g of L.gates){const p=D.at(g.x,g.y),row=D.row(p),w=D.wallRow(p);if(!row.look)continue;const broken=Scars.down(L,sc,g),gk=[row.key,w.key,face(w),env].join();
      if(g.side==='N'||g.side==='S'){const ry=g.side==='N'?g.y+1:g.y,gw=g.w*T,A=row.arch,ax=A?Math.round(gw/2-A[0]/2):0,c={T,row,wall:w,look,gw,z:w.z+row.rise,crown:(...a)=>crown(w,...a)};
        if(A){part(DefenceArt.dark(A[0],T+5,.55,.35),g.x*T+ax,ry*T-3,ry*T-3,'floor');part(DefenceArt.dark(A[0],T+5,.4,.4),g.x*T+ax,ry*T-3,ry*T+7,'veil')}
        put(DefenceArt.mod(gk+'|g'+[g.w,broken].join()+(S.shut?'s':''),128,env,face(w),walk(w),box=>DefenceArt.gates[row.look](c,box),null,A?(q,ox,oy)=>DefenceArt.arch(q,Math.round(ox)+ax,Math.round(oy+T+2)-A[1],A,broken?0:S.shut?A[1]-3:5):null),g.x*T,ry*T,(ry+1)*T+2.2,null,'over');continue}
      const rx=sideCol(g),gh=g.h*T,far=g.y*T,near=far+gh,nt=tw.find(c=>c.q.x===rx&&c.q.y===g.y-1),no=nt?nt.out:0,e=g.side==='W'?-1:1,[lw,lh]=row.leaf,[sw,st,cr]=row.span,pl={wall:'plank',topMat:'plank'},wm={wall:walk(w),topMat:walk(w)};
      part(DefenceArt.dark(T,gh-no,.34,.34),rx*T,far+no,far,'floor');
      if(!broken){if(S.shut)put(DefenceArt.mod(gk+'|ls'+[g.side,g.h,no,lh].join(),128,env,'plank','plank',box=>box('gl',e<0?-2:T,e<0?0:T+2,no,gh,0,lh,pl)),rx*T,far,near-.1,null,'leaf');
        else for(const y0 of [no,gh-2])put(DefenceArt.mod(gk+'|l'+[g.side,lw,lh].join(),96,env,'plank','plank',box=>box('gl',e<0?-lw:T,e<0?0:T+lw,0,2,0,lh,pl)),rx*T,far+y0,far+y0+1.9,null,'leaf')}
      put(DefenceArt.mod(gk+'|x'+[g.h,no,sw,st,cr?1:0].join(),128,env,face(w),walk(w),box=>{const x0=(T-sw)/2;box('gx',x0,x0+sw,no,gh,w.z-st,w.z,wm);if(cr){crown(w,box,'gm',x0,x0+2,no,gh,w.z);crown(w,box,'gm',x0+sw-2,x0+sw,no,gh,w.z)}}),rx*T,far,near-.05,null,'over');
      if(nt&&nt.row.banner)part(mkc(9,15,q=>DefenceArt.banner(q,1,1,S.col,S.dev)),e<0?rx*T-no-9:(rx+1)*T+no,far-T/2-nt.z+3,far-T/2,'flag')}
    for(let y=0;y<W;y++)for(let x=0;x<W;x++)if(ring(x,y)&&rowAt(x,y).watch&&!L.towers.some(t=>t.x===x&&t.y===y)&&hs(x,y,S.seed+77)<SETTLE_ART.sentry)this.sentries.push({sentry:true,x:x*T+T/2,y:(y+1)*T+.5,z:rowAt(x,y).z+5,dir:hs(x,y,S.seed+78)<.5?1:-1,ph:hs(x,y,S.seed+79)*6})}
}
DefenceArt.kept=new Map();
/* (a gate's painted parts. banner: the holder's, his realm's device on it, hung at x, y. arch: a gatehouse's, cut through its
   picture at x, y, [wide, high]: a hole, its rim dark; bars: its portcullis this far down (px; 0: none). dark: a passage's on
   the ground, w by h px, a0 deep in to a1 at its near end) */
DefenceArt.banner=(g,x,y,col,dv)=>{const dev=BANNER_DEV[dv],ink=devInk(col).D,BR=PX.ramp(col);rect(g,'#2a2a30',x-1,y-1,9,1);rect(g,BR[1],x,y,7,12);rect(g,BR[0],x,y,1,12);rect(g,BR[2],x+6,y,1,12);rect(g,BR[1],x,y+12,2,2);rect(g,BR[2],x+5,y+12,2,2);
  if(dev&&dev.length===5)dev.forEach((r,j)=>[...r].forEach((ch,i)=>{if(ch!=='.')rect(g,ink[ch==='x'?1:0],x+1+i,y+3+j,1,1)}))};
DefenceArt.arch=(q,x,y,[aw,ah],bars)=>{const R=aw/2,e=j=>j<R?Math.round(R-Math.sqrt(R*R-(R-j)*(R-j))):0;for(let j=0;j<ah;j++)rect(q,'#17151c',x+e(j),y+j,aw-2*e(j),1);
  for(let j=1;j<ah;j++){const d=e(j-1)+1;q.clearRect(x+d,y+j,aw-2*d,1)}
  if(bars){for(let i=3;i<aw-2;i+=4)rect(q,'#4a4a56',x+i,y+3,1,bars);for(let j=7;j<3+bars;j+=5)rect(q,'#5a5a66',x+3,y+j,aw-6,1)}};
DefenceArt.dark=(w,h,a0,a1)=>mkc(w,h,g=>{for(let j=0;j<h;j++)rect(g,'rgba(14,12,20,'+(a0+(a1-a0)*j/h).toFixed(2)+')',0,j,w,1)});
// (a roofed tower's roof: its row's form and rise, in its own material, else its culture's)
DefenceArt.roof=c=>({form:c.row.roof[0],rise:c.row.roof[1],mat:c.row.roof[2]||c.look.roof||'thatch'});
/* (a tower's and a gate's recipes, by their rows' look (data/defences.js): each fills its model's parts. c: {T, row, wall: the row
   of the wall it stands in, z: its height (px), out: a tower's reach out of the wall, mat, walk: its own material and its wall's
   walk's, gw: a gate's width (px), ban: a tower with the holder's banner, look: its culture's materials, crown(box, name, x0, x1,
   y0, y1, z): a parapet of its wall's}. The cultures' own (DEFENCE_STYLE, the owner's sheet, 2026-12-05): roofed, a square tower
   under a pointed roof (the League's, teal); round, a drum with its merlons round its rim (Karn's); spire, a slender round one
   under a tall leaf cone (the elves'); legs, a deck on four posts under a hide roof (the Horde's lookout)) */
DefenceArt.towers={
  log(c,box,parts){parts.push({k:'tower',name:'t',c:[c.T/2,c.T],w:c.T+2*c.out,z:[0,c.z],wall:c.mat,roof:DefenceArt.roof(c)})},
  roofed(c,box,parts,decals){parts.push({k:'tower',name:'t',c:[c.T/2,c.T],w:c.T+2*c.out,z:[0,c.z],wall:c.mat,roof:DefenceArt.roof(c)});if(!c.ban)decals.push({wall:'t.S',kind:'Slit',at:.5,z:Math.round(c.z*.6)})},
  round(c,box,parts){const T=c.T,r=T/2+c.out,z=c.z,at=[T/2,T];parts.push({k:'tower',round:true,name:'t',c:at,r,z:[0,z],wall:c.mat},{k:'tower',round:true,name:'tc',c:at,r:r+1,z:[z,z+2],wall:c.mat,roof:{form:'lid',mat:c.walk}});
    for(let i=0;i<8;i++){const a=i*Math.PI/4+Math.PI/8,x=T/2+Math.cos(a)*r,y=T/2+Math.sin(a)*r/2;box('tm',x-1.5,x+1.5,y-1,y+1,z+2,z+5,{wall:c.mat,topMat:c.mat})}},
  spire(c,box,parts){const T=c.T,r=T/2+c.out,at=[T/2,T];parts.push({k:'tower',round:true,name:'t',c:at,r,z:[0,c.z],wall:c.mat,roof:Object.assign(DefenceArt.roof(c),{leaf:c.row.roof[2]==='leaf',o:2})});
    if(c.row.lamp)parts.push({k:'tower',round:true,name:'tl',c:at,r:r+.6,z:[c.z-5,c.z-2],wall:'glow'})},
  legs(c,box,parts){const T=c.T,g=c.out,z=c.z,m={wall:c.mat,topMat:c.mat};for(const [x,y] of [[-g,-g/2],[T+g-3,-g/2],[-g,T/2+g/2],[T+g-3,T/2+g/2]])box('tp',x,x+3,T/4+y/2,T/4+y/2+1.5,0,z-7,m);
    box('td',-g-1,T+g+1,T/4-g/2,T*3/4+g/2,z-8,z-6,{wall:'plank',topMat:'plank'});parts.push({k:'tower',name:'t',c:[T/2,T],w:T+g,z:[z-6,z],wall:c.look.felt||'hide',roof:DefenceArt.roof(c)})},
  square(c,box,parts,decals){const T=c.T,g=c.out,z=c.z;box('t',-g,T+g,-g,T+g,0,z);c.crown(box,'tm',-g,T+g,-g,2-g,z);c.crown(box,'tm',-g,T+g,T+g-2,T+g,z);c.crown(box,'tm',-g,2-g,2-g,T+g-2,z);c.crown(box,'tm',T+g-2,T+g,2-g,T+g-2,z);
    if(!c.ban)decals.push({wall:'t.S',kind:'Slit',at:.5,z:Math.round(z*.5)})}
};
DefenceArt.gates={
  posts(c,box){const T=c.T,m={wall:c.row.mat,topMat:c.row.mat},h=c.row.horns&&{wall:c.row.horns,topMat:c.row.horns};for(const x of [-3,c.gw-1])box('g',x,x+4,T-4,T+2,0,c.z,m);box('g',-3,c.gw+3,T-3,T+1,c.z-4,c.z,m);
    if(h){const mx=c.gw/2;box('gh',mx-2,mx+2,T-2,T+1,c.z,c.z+3,h);for(const s of [-1,1]){box('gh',mx+s*4-1,mx+s*4+1,T-2,T,c.z,c.z+2,h);box('gh',mx+s*6-1,mx+s*6+1,T-2,T,c.z+1,c.z+5,h)}}},
  house(c,box){const T=c.T;box('g',-3,c.gw+3,-3,T+2,0,c.z);c.crown(box,'gm',-3,c.gw+3,-3,-1,c.z);c.crown(box,'gm',-3,c.gw+3,T,T+2,c.z)}
};
const RingArt=DefenceArt;// (its old name)
/* one building: its holding's builders' model (engine/buildmodels.js PX.buildingModel, as the map's and the siege's are), b.n px
   across, drawn that much finer (its detail: true pixels, as the walls' and the trees' are, never doubled ones), its feet on its
   footprint's south edge; kept on it (b.pic at b.px, b.py); a lit doorway by night */
// (a building read off the map, b.lot: its lot's own model twice as fine, where its tiles are, b.at; burnt if its lot is)
function sceneBld(g,S,b){let m=null;const cell=(PX.MODEL_SIZES.types[b.type]||{}).cell||32;try{m=b.lot?lotModel(townBy(S.ref),b.lot,2):PX.buildingModel({type:b.type,people:'human',culture:S.cul,seed:(S.seed+b.x+b.y*7)%4,yaw:0,env:S.clim||'grass',snow:S.clim==='frost',detail:Math.max(1,Math.round(b.n/cell))})}catch(e){m=null}
  const n=b.n,X=b.at?b.at[0]:Math.round(b.x*TILE+b.w*TILE/2-n/2),Y=b.at?b.at[1]:(b.y+b.h)*TILE-n;b.px=X;b.py=Y;b.pic=null;if(!m||!m.img)return rect(g,'#6a4a2a',b.x*TILE,b.y*TILE,b.w*TILE,b.h*TILE);
  b.pic=mkc(n,n,q=>{q.imageSmoothingEnabled=false;q.drawImage(m.img,0,0,n,n);if(m.snow&&m.snow.img)q.drawImage(m.snow.img,0,0,n,n)});if(b.lot&&b.lot.st==='ruined')b.pic=charred(b.pic,b.lot.seed);
  g.save();g.imageSmoothingEnabled=false;if(m.ground)g.drawImage(m.ground,X,Y,n,n);if(m.shadow){g.globalAlpha=PX.MODEL_SHADE;g.drawImage(m.shadow,X,Y,n,n)}g.restore();
  if(!b.dark)S.lights.push({x:(b.door[0]+.5)*TILE,y:b.door[1]*TILE-4,r:10})}
// tiny 3x3 marks for signs and the markers over people
function signIcon(g,name,x,y,col){uiCanvasIcon(g,name,x-1,y-1,5,5)}
function sceneServiceIcon(g,name,x,y){g.save();g.translate(x,y);uiCanvasMarker(g,name,9,9);g.restore()}
// townsfolk and the people who work in town, in their own clothes (no weapons): a seeded look per person, with the trade's
// clothes and tools for a role. pose: 0-1 standing, 2-5 walking, like unitSprite
// a townsperson: the template figure in its trade's clothes (people.js), walking or standing
function personSprite(look,race,v,pose){
  const k='ps'+look+race+v+'p'+pose+(DRESS.clim||'');if(spr[k])return spr[k];
  return spr[k]=cellOf(peopleSprite(folkLook(look,race,v),pose));
}
// (the same person at a chore: a tool in his hand (people.js WPN), a load on his back (LOADS); neither: as he is. A camp's
// people at their chores: world/encampments.js CampFolk.draw)
function personAt(look,race,v,pose,tool,load){if(!tool&&!load)return personSprite(look,race,v,pose);const k='pa'+look+race+v+'p'+pose+(tool||'')+'|'+(load||'')+(DRESS.clim||'');
  return spr[k]||(spr[k]=cellOf(peopleSprite({...folkLook(look,race,v),weapon:tool||null,shield:null,load:load||null},pose)))}
function drawScene(){
  const S=G.scene;if(!S)return;const Z=SCENE_ZOOM,c=sceneCv(S),cam=sceneCam(S),p=S.p,now=performance.now();
  ctx.fillStyle='#0b0d14';ctx.fillRect(0,0,VW,VH);
  ctx.save();ctx.imageSmoothingEnabled=false;ctx.scale(Z,Z);ctx.translate(-cam.x,-cam.y);ctx.drawImage(c,0,0);
  const T0=townBy(S.ref),race=T0.races[0],vw=VW/Z,vh=VH/Z,seen=q=>q.px<cam.x+vw&&q.px+q.img.width>cam.x&&q.py<cam.y+vh&&q.py+q.img.height>cam.y,ents=[...S.npcs,...S.folk,...(S.esc||[]),p,...S.blds.filter(b=>b.pic).map(b=>({bld:b,y:(b.y+b.h)*TILE-1})),...S.props.filter(seen),...S.sentries].sort((a,b)=>a.y-b.y);DRESS.clim=dressClimAt(T0.x,T0.y);// (its folk in their land's clothes: sprites.js DRESS; back to none at the end)
  for(const o of ents){if(o.bld){ctx.drawImage(o.bld.pic,o.bld.px,o.bld.py);continue}if(o.prop){const f=o.fade,thin=f&&p.x>=f.x0&&p.x<=f.x1&&p.y>=f.y0&&p.y<=f.y1;if(thin)ctx.globalAlpha=SETTLE_ART.fade;ctx.drawImage(o.img,o.px,o.py);if(thin)ctx.globalAlpha=1;continue}
    if(o.sentry){const s=unitSprite(RACES[race].ranged||RACES[race].melee,0,false,3,Math.floor(now/900+o.ph)%2);ctx.save();ctx.translate(Math.round(o.x),Math.round(o.y-o.z));if(o.dir<0)ctx.scale(-1,1);ctx.drawImage(s,-Math.floor(s.width/2),-s.height+2);ctx.restore();continue}
    const hero=o===p,look=o.role?SCENE_ROLES[o.role].look:o.guard||o.lord?'guard':'folk',pose=o.moving?2+Math.floor((hero?p.t:o.t)*8)%4:Math.floor(now/600+(o.ph||0))%2;
    const s=hero?unitSprite('hero',0,true,0,pose):o.esc?unitSprite(o.type,0,false,0,pose,undefined,undefined,undefined,true):look==='guard'?unitSprite(RACES[o.race||race].melee,0,false,o.role?1:o.lord?0:3,pose):personSprite(look,o.race||race,o.v||(o.role||'').length,pose);
    ctx.fillStyle='rgba(0,0,0,.25)';ctx.fillRect(Math.round(o.x-5),Math.round(o.y-1),10,2);
    ctx.save();ctx.translate(Math.round(o.x),Math.round(o.y));if((o.dir||1)<0)ctx.scale(-1,1);ctx.drawImage(s,-Math.floor(s.width/2),-s.height+2);ctx.restore();
    if(o.lord){const bx=Math.round(o.x)-4,by=Math.round(o.y)-26+(Math.floor(now/500+o.ph)%2);sceneServiceIcon(ctx,'crown',bx-1,by-1)}
    if(o.role&&!o.guard){const R=SCENE_ROLES[o.role],bx=Math.round(o.x)-4,by=Math.round(o.y)-26+(Math.floor(now/500+o.ph)%2);sceneServiceIcon(ctx,R.icon,bx-1,by-1)}}
  DRESS.clim=null;
  if(GRID.on)drawGrid(cam.x,cam.y,VW/Z,VH/Z,0,0,1/Z);
  // night: the dark, and warm light from windows and lamps
  const dk=darkness();if(dk>0){ctx.fillStyle='rgba(10,14,50,'+(dk*.55).toFixed(3)+')';ctx.fillRect(cam.x,cam.y,VW/Z,VH/Z);
    ctx.globalCompositeOperation='lighter';
    for(const l of S.lights){const c=l.col||'255,190,90',gr=ctx.createRadialGradient(l.x,l.y,0,l.x,l.y,l.r);gr.addColorStop(0,'rgba('+c+','+(dk*.5).toFixed(3)+')');gr.addColorStop(1,'rgba('+c+',0)');ctx.fillStyle=gr;ctx.fillRect(l.x-l.r,l.y-l.r,l.r*2,l.r*2)}
    ctx.globalCompositeOperation='source-over'}
  ctx.restore();
  // who is near, and how to talk to them
  const n=!G.modal&&sceneNear(S);
  const nameOf=o=>o.role?SCENE_ROLES[o.role].n:o.lord?lordName(W.lords.find(x=>x.id===o.lord)):'';
  for(const o of S.npcs)if((o.role||o.lord)&&Math.hypot(o.x-p.x,o.y-p.y)<70)txt(nameOf(o),Math.round((o.x-cam.x)*Z),Math.round((o.y-cam.y)*Z)-58,o===n?'#ffe08a':'#e4e0cf','center');
  txt(S.ref,6,14,'#e8b94a');
  if(n){const lab=n.folk?'Talk':n.guard?'Talk to the guard':n.lord?'Talk to '+nameOf(n):'Talk to the '+SCENE_ROLES[n.role].n.toLowerCase()+(SCENE_ROLES[n.role].tab?' ('+(townTabs(townBy(S.ref)).find(x=>x[0]===SCENE_ROLES[n.role].tab)||['',''])[1]+')':'');
    ctx.fillStyle='rgba(11,13,20,.8)';ctx.fillRect(VW/2-130,VH-26,260,18);txt('E, '+lab,VW/2,VH-13,'#ffe08a','center')}
  else if(GUIDE.on&&S.gates.some(q=>Math.hypot((q.x+q.w/2)*TILE-p.x,(q.y+q.h/2)*TILE-p.y)<5*TILE))txt('Follow the road out to leave',VW/2,VH-13,'#c8c2ae','center');
}
