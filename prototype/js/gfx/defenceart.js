'use strict';
/* ---------- a holding's walls, towers, gates and moat drawn (DefenceArt, MoatArt): on the map (world/townwalls.js TownWall.art) and in
   a fight at them (battle/ringworks.js), from its plan (world/mapplan.js MapPlan) ---------- */
/* ---------- a holding's ring as it stands (the owner, 2026-12-05, of a painted castle town: "Why cant you make something like
   this") ----------
   Its walls, towers and gatehouses are models of the engine's (engine/model.js PX.model: the buildings' own renderer, so their
   stone, light and outline), on the plan's tiles, each drawn as its piece's type says (data/defences.js DEFENCES, world/defences.js
   Defences: a stretch's, a tower's and a gate's rows; a tower's and a gate's shapes by their recipes, engine/defmodels.js PX.DEFENCE): a
   wall-walk its row's z up, merlons on its outer edge, its faces seen from
   the south; a tower on each of the plan's, standing out of the wall; a gatehouse over a north or south gate, its arch a hole you
   walk through under its raised portcullis, the holder's banners on the towers beside it; an east or west gate seen from its side:
   its doors open out of it, a gatehouse over it, blind toward you (no doorway: the owner, 2026-12-13, "Also please remove this
   door"), his banner out from its tower (the tower south of it left out). A palisade as whole (2026-12-07): its stakes cut at two heights and bound by
   ropes, a walk of boards railed on its inner edge, log towers open on top with a door at the walk, a gatehouse of stakes.
   Small models, never one of the whole ring (a model's cost is its picture's area: a city's ring in one took a second): a wall
   tile's is built with its eight neighbours about it, so it joins them with no outline between, and only its own pixels are kept
   (mod: those whose ground point is in its tile); one of each kind there is (the tiles about it that are wall, the sides open to
   the country), kept for every holding of that stone (DefenceArt.kept). Each piece is drawn with the people by the ground line it
   stands on (world/townwalls.js), so a wall south of you hides you and one north of you stands behind you. Kept on the plan while its look
   holds (its culture, climate, walls, holder's colour and device, and scars). pieces: [{prop, img, px, py, y, piece: a tower's
   name, strip: a strip of a cut corner drawn aslant (its corner +1), flag: a standard, part: a gate's part (floor, veil, over, leaf, flag) or a wall's (crest: its south parapet, before whoever is on its walk), fade: a box (px): thinned while you stand in it}]; shadow: its mask, laid once (S.flat: none);
   sentries: its watch on the walk, [{x, y, z}]; towers: its towers as drawn (DefenceArt.fit: their corners, landings, doors, look). A
   tower's doors (the owner, 2026-12-08: "all tower should have door in many variants. And the door should have the same size as
   well"; "Cut front corners"; 2026-12-09: "the door should connected to the path or battlements. Design and make rules so that
   the generation always follow this rule"): each where a way reaches it, its wall's walk or the holding's ground, by the rules
   at DefenceArt.fit, the octa's size, its look by its tile; a wall's tile leaves out what a tower covers (its solid). skip: the ring's tiles an assault brought down (Scars: on a plan read off the
   map, those on the map's own tiles noted).
   The map draws the same pieces at half their size for a holding's walls there (world/townwalls.js TownWall.art: S its plan on the
   map, world/mapplan.js; S.shut: its portcullis down) ---------- */
class DefenceArt{
  // (its picture's key: what it shows, its look, its holder's colours, its scars, shut or not)
  static get models(){return typeof WORLD3D!=='undefined'&&WORLD3D.on}
  static keyOf(S,sc){const L=S.lay;return [DefenceArt.models?WallDamage3D.key(sc):0,WallStairs.key(L),S.cul,S.clim,S.wall,S.col,S.dev,L.def.ownKey,sc?sc.side+(sc.gate?1:0)+sc.holes+(sc.at?'@'+sc.at.join('.'):'')+(sc.gw!=null?'g'+sc.gw:'')+(sc.gws&&sc.gws.length?'G'+sc.gws.join('.'):'')+(sc.hurt&&sc.hurt.length?'h'+sc.hurt.join('.'):''):'',S.shut?'shut':''].join('|')}
  // (its picture now: the one kept while its key holds, else the one made ahead for it (ahead) finished, else made whole)
  static of(S,sc=Scars.of(townBy(S.ref))){const L=S.lay,key=DefenceArt.keyOf(S,sc);if(!L.art||L.art.key!==key){const w=L.artNext;L.artNext=null;L.art=w&&w.key===key?w.finish():new DefenceArt(S,sc,key)}DefenceArt.asked(S);return L.art}
  // (the rings whose pictures are made: their holding and when last asked for; letgo: those far off no one asked for in a while given up (core/letgo.js))
  static live=new Map();
  static asked(S){const o=DefenceArt.live.get(S.lay);if(o)o.t=performance.now();else DefenceArt.live.set(S.lay,{at:S.at,t:performance.now()})}
  static letgo(now,far){let n=0;for(const [L,o] of DefenceArt.live){if(now-o.t<LETGO.idle)continue;const t=o.at;if(t&&!far(t))continue;L.art=L.artNext=null;if(t)TownWall.last.delete(t);DefenceArt.live.delete(L);n++}return n}
  /* (made ahead in the frame's spare time (world/townwalls.js TownWall.warm; the owner, 2026-12-10: "So what's cause lagging? When
     there are walls in the map": a ring's picture, its pieces' models made in one frame, took 0.3-2 s the first time it came near):
     its picture begun on L.artNext, stepped a piece at a time for ms; true once it is L.art, the same picture of() makes) */
  static ahead(S,sc,ms){const L=S.lay,key=DefenceArt.keyOf(S,sc);if(L.art&&L.art.key===key)return true;let w=L.artNext;if(!w||w.key!==key)w=L.artNext=new DefenceArt(S,sc,key,true);DefenceArt.asked(S);
    if(!w.step(ms))return false;L.artNext=null;L.art=w;return true}
  static holes(L,sc){const at=Scars.holes(L,sc);if(at)return at;const out=new Set(),gq=sc&&L.gates.find(q=>q.side===sc.side);if(!gq)return out;
    for(let k=0;k<sc.holes;k++){const a=gq.a+(k%2?-1:1)*(4+3*(k>>1));for(const b of [a,a+1]){const [x,y]=L.edge(gq.side,b,1);if(L.ring[y*L.S+x]&&!L.towers.some(q=>q.x===x&&q.y===y))out.add(y*L.S+x)}}return out}
  /* (a module: a model on a cell, its parts in the plan's px about its tile's corner (fill(box, parts, decals): box(name, x0, x1,
     y0, y1, z0, z1, more)); own(x, y, face): is a pixel standing at that ground point its own (none: all are); paint(g, ox, oy):
     drawn on before it is cut; crest(x, y, z): is a pixel of its own, standing at that ground point that high, its crest's (a
     south parapet's: none). {img, dx, dy, crest: its crest's pixels alone, a picture of the same size}: its picture and where it
     lies from its tile's corner; null: nothing of its own shows; own(x, y, face, z): z the pixel's height. base: its model kept by
     that key and painted afresh for each key (raw): a tower's doors, by their sides and look, on one model of it) */
  static mod(key,cell,env,wall,top,fill,own,paint,crest,base){if(DefenceArt.models)key='3:'+key;const K=DefenceArt.kept;if(K.has(key))return K.get(key);const out=DefenceArt.cut(DefenceArt.raw(cell,env,wall,top,fill,paint,base),own,crest);K.set(key,out);return out}
  /* (a module's model, painted: {N: its cell, ox, oy: its plan's corner on it, I: each pixel's face and height, D: its pixels}. A
     box with more.cut is a prism, its corners cut (engine/defmodels.js PX.DEFENCE.cutPts); box.prism(name, pts, z0, z1,
     more): one on that plan; more.cut [west, east, north-west, north-east]: each its own; more.bay: its bays, in convex pieces
     (PX.DEFENCE.pieces). base: its model kept (DefenceArt.raws), painted on a copy (paint(g, ox, oy, I): I its faces by pixel)) */
  static raw(cell,env,wall,top,fill,paint,base){const N=cell,KR=DefenceArt.raws;let m=base&&KR.get(base);
    if(!m){const parts=[],decals=[],box=(name,x0,x1,y0,y1,z0,z1,x)=>{if(x&&x.bay&&(x.bay[0]||x.bay[1])){for(const [a,b,c,d,k,t] of PX.DEFENCE.pieces(x0,x1,y0,y1,x.cut,x.bay))box(name+(t?'b'+t:''),a,b,c,d,z0,z1,{...x,cut:k,bay:null});return}
        const k=x&&x.cut,kk=Array.isArray(k)?k:[k|0,k|0];return kk.some(q=>q>0)?box.prism(name,PX.DEFENCE.cutPts(x0,x1,y0,y1,kk[0]|0,kk[1]|0,kk[2]|0,kk[3]|0),z0,z1,x):parts.push(Object.assign({k:'box',name,u:[x0,x1],v:[2*y0,2*y1],z:[z0,z1],wall,top:true,topMat:top},x))};
      box.taper=(name,pts,tops,z0,z1,x)=>parts.push(Object.assign({k:'taper',name,pts:pts.map(([u,v])=>[u,2*v]),tops:tops.map(([u,v])=>[u,2*v]),z:[z0,z1],wall},x));
      box.prism=(name,pts,z0,z1,x)=>parts.push(Object.assign({k:'prism',name,pts:pts.map(([u,v])=>[u,2*v]),z:[z0,z1],wall,top:true,topMat:top},x));fill(box,parts,decals);const sk=PX.DEFENCE.skins[wall];if(sk)for(const p of parts)for(const k of ['wall','topMat'])if(sk[p[k]])p[k]=sk[p[k]];// (a skinned wall's timber: its wood)
      const M=PX.model({cell:N,yaw:0,seed:7,env,grain:2,parts,decals,dwellings:[],marks:{o:[0,0,0]}});m={img:M.img,o:M.marks.o,px:M.px,fit:M.scale};if(base)KR.set(base,m)}
    const [ox,oy]=m.o,q=(base&&paint?mkc(N,N,g=>g.drawImage(m.img,0,0)):m.img).getContext('2d',{willReadFrequently:true});if(paint)paint(q,ox,oy,{fi:m.px.fi,F:m.px.F,w:N});
    const D=q.getImageData(0,0,N,N).data;DefenceArt.dress(D,m.px,N,env);return{N,ox,oy,I:m.px,D,fit:m.fit}}
  /* (the owner, 2026-12-11: "can we add snow or some kind of effect to those wall to fit with its biome") a module's pixels dressed
     for its climate (SETTLE_ART.dress[env]), every picture of a wall's, a tower's, a gate's: top its tops (a parapet's, a merlon's,
     a tower's, a roof's) and floor its walk's, each px in blocks of block px by a hash under share, in its tone of the ramp (by its
     own light, deeper for a walk's: trodden); lip the row of a face under a dressed top, at that share (the snow's edge over it); foot
     its faces from the ground up, h px high at most (lo to hi by a column's hash, smooth over blk px), its ramp, or a tint of tint's
     colour (alpha a at the ground to none at the top). No Math.random: its hashes by pixel */
  /* (the owner, 2026-12-11, of the swamp's moss in blocks: "This looks too distorted and looks like the game has drawing issue instead
     of the wines") vines down a placed piece's faces of wall from their tops (its vd), by its px's place on the plan, so no two
     tiles of wall alike: in clumps (one a cell of cell px at share, w px wide), each strand of a clump as long as len, longest at
     its middle, a leaf beside it now and then; its ramp light to deep, a node a tone lighter every few px. A copy of its picture */
  static vines(m,X0,Y0,V){const im=m.img,w=im.width,h=im.height,R=V.ramp.map(rgbOf);return mkc(w,h,g=>{g.drawImage(im,0,0);const o=g.getImageData(0,0,w,h),d=o.data,vd=m.vd,
      set=(c,y,k)=>{if(c<0||c>=w||y<0||y>=h||vd[y*w+c]===255)return;const n=(y*w+c)*4,[r,gg,b]=R[k];d[n]=r;d[n+1]=gg;d[n+2]=b};
    for(let c=0;c<w;c++){const ax=X0+c,cell=Math.floor(ax/V.cell);let L=0;for(const k of [cell-1,cell,cell+1]){if(hs(k,0,61)>=V.share)continue;
        const cx=k*V.cell+hs(k,1,61)*V.cell,hw=(V.w[0]+hs(k,2,61)*(V.w[1]-V.w[0]))/2,u=Math.abs(ax+.5-cx)/hw;if(u>1)continue;
        L=Math.max(L,Math.round((V.len[0]+(V.len[1]-V.len[0])*hs(k,3,61))*(1-.6*u)*(.55+.45*hs(ax,4,61))))}
      if(!L)continue;
      for(let y=0;y<h;y++){const v=vd[y*w+c];if(v===255||v>=L)continue;const node=(v+(ax&3))%4===0,tip=v>=L-2;set(c,y,tip?2:node?0:1+(hs(ax,v,63)<.3?1:0));
        if(node&&hs(ax,v,65)<V.leaf)set(c+(hs(ax,v,67)<.5?-1:1),y,hs(ax,v,69)<.5?1:2)}}
    g.putImageData(o,0,0)})}
  static dress(D,I,N,env){const X=SETTLE_ART.dress[env];if(!X)return;const F=I.F,fc=i=>I.fi[i]>=0&&D[i*4+3]?F[I.fi[i]]:null,set=(i,c)=>{D[i*4]=c[0];D[i*4+1]=c[1];D[i*4+2]=c[2]},
      R=X.ramp.map(rgbOf),tone=(i,k)=>R[Math.min(R.length-1,Math.min(1,I.b[i])+k)],on=new Uint8Array(N*N),skip=f=>X.skip.includes(f.mat);
    const TF=X.turf&&X.turf.ramp.map(rgbOf);
    for(let i=0;i<N*N;i++){const f=fc(i);if(!f||skip(f))continue;const x=i%N,y=(i/N)|0;
      if(TF&&f.mat==='moss'){set(i,TF[Math.min(TF.length-1,Math.min(1,I.b[i])+(hs(x>>1,y>>1,43)<X.turf.mottle?1:0)+(f.cls==='wall'?2:0))]);on[i]=1;continue}
      const c=f.cls==='top'||f.cls==='roof'?X.top:f.cls==='floor'?X.floor:null;
      if(c&&hs(Math.floor(x/c.block),Math.floor(y/c.block),31)<c.share){set(i,tone(i,c.deep||0));on[i]=1}}
    // (the outline's px by turf, a shade of it (engine/model.js shades each from what it borders): the turf's deep tones too)
    if(TF)for(let i=0;i<N*N;i++){if(I.fi[i]>=0||!D[i*4+3])continue;const x=i%N,mo=[i-1,i+1,i-N,i+N].some(j=>j>=0&&j<N*N&&Math.abs(j%N-x)<=1&&(F[I.fi[j]]||{}).mat==='moss');
      if(mo&&D[i*4+1]>D[i*4]+4&&D[i*4+1]>D[i*4+2]+30)set(i,TF[(D[i*4]+D[i*4+1]+D[i*4+2])/3>90?2:3])}
    for(let i=N;i<N*N;i++){const f=fc(i);if(!f||f.cls!=='wall'||skip(f))continue;const x=i%N,z=I.z[i];
      if(X.lip&&on[i-N]&&!on[i]&&hs(x,1,37)<X.lip){set(i,tone(i,1));continue}
      const P=X.foot;if(!P)continue;const t=x/P.blk,a=Math.floor(t),e=t-a,s=e*e*(3-2*e),h=P.lo+(P.hi-P.lo)*(hs(a,2,41)*(1-s)+hs(a+1,2,41)*s);if(z>=h)continue;
      if(P.tint){const [r,g,b]=rgbOf(P.tint),w=P.a*(1-z/h);D[i*4]+=(r-D[i*4])*w;D[i*4+1]+=(g-D[i*4+1])*w;D[i*4+2]+=(b-D[i*4+2])*w}else set(i,tone(i,z<h-1?0:1))}}
  // (its own pixels cut out of it, and its crest's)
  static cut(R,own,crest){const {N,ox,oy,I,D}=R,F=I.F,mine=new Uint8Array(N*N);let x0=N,x1=-1,y0=N,y1=-1;
    for(let i=0;i<N*N;i++){if(!D[i*4+3]||I.fi[i]<0)continue;const f=F[I.fi[i]];if(!own||own(i%N-ox,Math.round(((i/N)|0)-oy+I.z[i]),!!f&&f.cls==='wall',I.z[i]))mine[i]=1}
    for(let i=0;i<N*N;i++){if(!D[i*4+3]||I.fi[i]>=0)continue;for(const j of [i+N,i-1,i+1,i-N])if(j>=0&&j<N*N&&mine[j]===1){mine[i]=2;break}}
    for(let i=0;i<N*N;i++)if(mine[i]){const x=i%N,y=(i/N)|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
    const w=x1-x0+1,h=y1-y0+1,cut=M=>mkc(w,h,g=>{const o=g.createImageData(w,h);for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*N+x;if(!M[i])continue;const j=((y-y0)*w+x-x0)*4;o.data[j]=D[i*4];o.data[j+1]=D[i*4+1];o.data[j+2]=D[i*4+2];o.data[j+3]=255}g.putImageData(o,0,0)}),out=x1<0?null:{dx:x0-ox,dy:y0-oy,img:cut(mine)};
    // (R: its model and its painted px, kept for the 3D view (gfx/world3d.js Walls3D: its faces laid in 3D, coloured as painted))
    if(out&&DefenceArt.models)out.R=R;
    // (vd: each of its px's depth under the top of the face of wall it is on (255: none), for what hangs from it: DefenceArt.vines)
    if(out){const vd=out.vd=new Uint8Array(w*h).fill(255);for(let x=x0;x<=x1;x++){let d=-1;for(let y=y0;y<=y1;y++){const i=y*N+x,f=mine[i]===1&&I.fi[i]>=0?F[I.fi[i]]:null;if(f&&f.cls==='wall'){d=Math.min(254,d+1);vd[(y-y0)*w+x-x0]=d}else d=-1}}}
    // (its crest: those of its own pixels, and the outline's about them)
    if(out&&crest){const C=new Uint8Array(N*N);let any=false;for(let i=0;i<N*N;i++)if(mine[i]===1&&crest(i%N-ox,Math.round(((i/N)|0)-oy+I.z[i]),I.z[i])){C[i]=1;any=true}
      if(any){for(let i=0;i<N*N;i++)if(mine[i]===2)for(const j of [i+N,i-1,i+1,i-N])if(C[j]===1){C[i]=2;break}out.crest=cut(C)}}
    return out}
  /* (a model cut into strips w px wide, each the pixels standing on its own stretch of the plan (own(px, ys): is that ground point
     its own; a wall's face stands a px behind its foot, as mod's): a wall aslant has no one ground line, so each strip is drawn
     by its own, foot: its southmost ground point, +1. [{dx, dy, img, foot, crest: its crest's pixels alone (crest(px, ys, z)), a
     picture of the same size, none: null}], west to east) */
  static strips(R,w,own,crest){const {N,ox,oy,I,D}=R,F=I.F,at=new Int32Array(N*N),top=new Uint8Array(N*N),by=new Map();
    const of=k=>{let q=by.get(k);if(!q)by.set(k,q={k,x0:N,x1:-1,y0:N,y1:-1,foot:-1e9,crest:false});return q},grow=(q,i)=>{const x=i%N,y=(i/N)|0;if(x<q.x0)q.x0=x;if(x>q.x1)q.x1=x;if(y<q.y0)q.y0=y;if(y>q.y1)q.y1=y};
    for(let i=0;i<N*N;i++){if(!D[i*4+3]||I.fi[i]<0)continue;const f=F[I.fi[i]],px=i%N-ox,ys=Math.round(((i/N)|0)-oy+I.z[i])-(f&&f.cls==='wall'?1:0);if(!own(px,ys,I.z[i]))continue;
      const k=Math.floor(px/w),q=of(k);at[i]=k+1e6;grow(q,i);if(ys+1>q.foot)q.foot=ys+1;if(crest&&crest(px,ys,I.z[i])){top[i]=1;q.crest=true}}
    // (the outline's pixels: the strip's they touch)
    for(let i=0;i<N*N;i++){if(!D[i*4+3]||I.fi[i]>=0)continue;for(const j of [i+N,i-1,i+1,i-N])if(j>=0&&j<N*N&&at[j]>0){at[i]=-at[j];grow(of(at[j]-1e6),i);if(top[j])top[i]=2;break}}
    const out=[...by.values()].sort((a,b)=>a.k-b.k);
    for(const q of out){const W=q.x1-q.x0+1,H=q.y1-q.y0+1,key=q.k+1e6,pic=only=>mkc(W,H,g=>{const o=g.createImageData(W,H);for(let y=q.y0;y<=q.y1;y++)for(let x=q.x0;x<=q.x1;x++){const i=y*N+x;if(Math.abs(at[i])!==key||only&&!top[i])continue;const j=((y-q.y0)*W+x-q.x0)*4;o.data[j]=D[i*4];o.data[j+1]=D[i*4+1];o.data[j+2]=D[i*4+2];o.data[j+3]=255}g.putImageData(o,0,0)});
      Object.assign(q,{dx:q.x0-ox,dy:q.y0-oy,img:pic(false),crest:q.crest?pic(true):null})}
    return out}
  // On a 45° edge u + v is constant. Step along (1, -1) and across (1, 1) in plan pixels.
  static slantBlocks(pr,name,c,sum,depth,z,[length,height,gap,jag=0],cm,tip){
    const t=depth/2,start=sum-c+t,span=c-t-start;
    const width=Math.max(1,Math.round(length/Math.SQRT2)),pitch=Math.round((length+gap)/Math.SQRT2);
    const n=Math.floor(span/pitch),first=start+Math.round((span-(n-1)*pitch-width)/2);
    for(let i=0;i<n;i++){
      const u=first+i*pitch,v=sum-u,a=u+width,b=v-width;
      const P=[[u,v],[a,b],[a+t,b+t],[u+t,v+t]],h=z+height-(i%2?jag:0);pr(name,P,z,h,cm);if(tip)DefenceArt.tipOf(pr.taper,tip,name,P,h,cm)
    }
  }
  /* (a stone wall's faces in the 3D view, not one flat sheet (the owner, 2026-12-26: "Redesign the castles buildings and structure since
     current castle looks so flat"; SETTLE_ART.relief, px): toward the country (o: its open sides, north, south, west, east) a course of
     stone under its parapet, course [high, out], on corbels, corbel [wide, one every, high]; one tile in every, butt: a buttress in two
     steps [wide, the lower's out, its share of the wall's height, the upper's out, its share]; toward its court (kb) the same course and
     a pier, pier [wide, out]. bo: how far its face stands back over its batter) */
  static onFace(box,s,a,b,d,z0,z1,e=0,x){const T=TILE;s<2?box('rb',a,b,s?T-e:e-d,s?T-e+d:e,z0,z1,x):box('rb',s>2?T-e:e-d,s>2?T-e+d:e,a,b,z0,z1,x)}
  // (a face of timber, a culture's own (elfstakes) known by the texture it takes)
  static wooden=m=>!!DefenceArt.timber[PX.MODEL_EXTRA.textures[m]||m];
  // (a timber wall's: logs laid along its stakes, SETTLE_ART.palings rails (shares of its height) by rail [high, out], and a post by post
  // [wide, out, over its walk] one tile in every; toward its court the same posts, no higher than the walk)
  static palings(box,z,o,kb,post,x){const X=SETTLE_ART.palings,T=TILE,[rh,ro]=X.rail,[pw,po,pz]=X.post,on=(...a)=>DefenceArt.onFace(box,...a,0,x);
    for(let s=0;s<4;s++)if(o[s]||kb[s]){for(const k of X.rails)on(s,0,T,ro,Math.round(z*k),Math.round(z*k)+rh);if(post)on(s,(T-pw)/2,(T+pw)/2,po,0,o[s]?z+pz:z)}}
  /* (a wall's own style (its row's merlon, course and butt: world/defences.js Defences.look; the owner, 2026-12-26: "Re design wall styles
     a variations"), its parts tapers (engine/model.js taper), laid on any run of wall by F(a, o), the plan point a px along it and o px
     out of its face; put(name, foot's corners, top's, z0, z1, more). course: brackets (sloped out to it, [wide, every, high]; arcade:
     closer and taller) or a second string of it lower down ([its share of the height, high, out]); butt: slope, one buttress sloped
     back to the wall ([wide, out, its share]), round, half a drum under a stone tip ([radius, its share, the tip's height]).
     courseOf, buttOf: true where they stand in the plain ones' place */
  // (a box set dx further along, its tapers and prisms with it)
  static along(box,dx){const P=p=>p.map(([u,v])=>[u+dx,v]),b=(n,x0,x1,...r)=>box(n,dx+x0,dx+x1,...r);b.taper=(n,p,q,...r)=>box.taper(n,P(p),P(q),...r);b.prism=(n,p,...r)=>box.prism(n,P(p),...r);return b}
  static quad=(F,a0,a1,o0,o1)=>[F(a0,o1),F(a1,o1),F(a1,o0),F(a0,o0)];
  static courseOf(put,kind,F,L,z){const X=SETTLE_ART.relief,[ch,co]=X.course,Q=DefenceArt.quad;if(kind==='string'){const [s,h,o]=X.string,y=Math.round(z*s),n=Math.max(1,Math.round(L/16));for(let i=0;i<n;i++)put('rb',Q(F,L*i/n,L*(i+1)/n,-.5,o),Q(F,L*i/n,L*(i+1)/n,-.5,o),y,y+h);return true}
    const B=X[kind];if(!Array.isArray(B)||kind==='corbel')return false;const n=Math.max(1,Math.round(L/B[1])),st=L/n;for(let i=0;i<n;i++){const a=(i+.5)*st-B[0]/2;put('rb',Q(F,a+.5,a+B[0]-.5,-.5,.1),Q(F,a,a+B[0],-.5,co+.4),z-ch-B[2],z-ch)}return true}
  static buttOf(put,kind,F,m,z){const X=SETTLE_ART.relief,Q=DefenceArt.quad;if(kind==='none')return true;
    if(kind==='slope'){const [w,o,s]=X.slope,h=Math.round(z*s);put('rb',Q(F,m-w/2,m+w/2,-.5,o),Q(F,m-w/2+1,m+w/2-1,-.5,.1),0,h);return true}
    if(kind==='round'){const [r,s,t]=X.round,h=Math.round(z*s),P=[0,1,2,3,4,5,6].map(k=>F(m+r*Math.cos(k*Math.PI/6),r*Math.sin(k*Math.PI/6))),C=F(m,0);put('rb',P,P,0,h);put('rb',P,P.map(()=>C),h,h+t);return true}
    return false}
  /* (a merlon's top by its style, over its block (P its four corners, its long outer edge first, at z): cap, a coping stone a little
     wider and sloped; saddle, a ridge along it; point, a tip; tail, a swallow's two horns; step, a smaller block on it) */
  static tipOf(put,kind,name,P,z,x){const K=SETTLE_ART.relief.tip,h=K[kind];if(!h)return;const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],[a,b,c,d]=P,C=mix(mix(a,c,.5),mix(b,d,.5),.5),m=mix(a,d,.5),n=mix(b,c,.5);
    if(kind==='point')put(name,P,[C,C,C,C],z,z+h,x);else if(kind==='saddle')put(name,P,[m,n,n,m],z,z+h,x);
    else if(kind==='step'){const q=t=>[mix(a,b,t),mix(d,c,t)],[e,g]=q(.27),[f,i]=q(.73);put(name,[e,f,i,g],[e,f,i,g],z,z+h,x)}
    else if(kind==='tail'){const e=mix(a,b,.5),g=mix(d,c,.5);put(name,[a,e,g,d],[a,a,d,d],z,z+h,x);put(name,[e,b,c,g],[b,b,c,c],z,z+h,x)}
    else{const g=p=>{const l=Math.hypot(p[0]-C[0],p[1]-C[1])||1;return[p[0]+(p[0]-C[0])/l*h[1]*1.4,p[1]+(p[1]-C[1])/l*h[1]*1.4]},G=P.map(g);put(name,G,G,z,z+h[0],x);put(name,G,[m,n,n,m],z+h[0],z+h[0]+h[2],x)}}
  static relief(box,z,o,kb,bo,butt,pier,row={}){const X=SETTLE_ART.relief,T=TILE,[ch,co]=X.course,[kw,kn,kh]=X.corbel,[bw,b0,s0,b1,s1]=X.butt,[pw,po]=X.pier,on=(...a)=>DefenceArt.onFace(box,...a);
    // (side s of the tile as a run: F)
    const side=s=>s<2?(a,d)=>[a,s?T-bo+d:bo-d]:(a,d)=>[s>2?T-bo+d:bo-d,a];
    for(let s=0;s<4;s++){
      if(o[s]&&(row.course||row.butt)){const F=side(s);on(s,0,T,co,z-ch,z,bo);if(!DefenceArt.courseOf(box.taper,row.course,F,T,z))for(let a=1;a+kw<=T;a+=kn)on(s,a,a+kw,co,z-ch-kh,z-ch,bo);
        if(butt&&!DefenceArt.buttOf(box.taper,row.butt,F,T/2,z)){on(s,(T-bw)/2,(T+bw)/2,b0,0,Math.round(z*s0),bo);on(s,(T-bw)/2+1,(T+bw)/2-1,b1,Math.round(z*s0),Math.round(z*s1),bo)}}
      else if(o[s]){on(s,0,T,co,z-ch,z,bo);for(let a=1;a+kw<=T;a+=kn)on(s,a,a+kw,co,z-ch-kh,z-ch,bo);
        if(butt){on(s,(T-bw)/2,(T+bw)/2,b0,0,Math.round(z*s0),bo);on(s,(T-bw)/2+1,(T+bw)/2-1,b1,Math.round(z*s0),Math.round(z*s1),bo)}}
      else if(kb[s]){on(s,0,T,1,z-ch,z,0);if(pier)on(s,(T-pw)/2,(T+pw)/2,po,0,z-ch,0)}}}
  // Diagonal wall and its two edges. The 2D picture keeps its stepped blocks.
  /* (a corner that is a curve (MapPlan#curve), its parts bands round its middle (engine/model.js bandWall), named as a cut corner's; what a
     straight wall has, it has: its batter, its course on corbels, its buttresses and piers, or a timber wall's rails and posts, its
     parapet and merlons, its rail within; each spaced along its own ring) */
  static arc(r,d,env,wall,top,cm){const T=TILE,c=d.c*T,R1=c+2*T,z=r.z,ph=r.para||2,pt=r.thick||2,X=SETTLE_ART.relief,L=SETTLE_ART.palings,stone=!DefenceArt.wooden(wall)&&wall!=='soil',q=Math.PI/2,
      key=(DefenceArt.models?'3:O':'O')+[r.key,wall,env,d.c,d.k].join(),K=DefenceArt.kept;if(K.has(key))return K.get(key);
    const R=DefenceArt.raw(16*Math.ceil(((d.c+3)*T+z+ph+r.crown[1]+10)/16),env,wall,top,(box,parts)=>{
      const n=clamp(Math.round(R1*q/24),8,18),bh=r.batter?Math.min(r.batter[0],z):0,bo=bh?r.batter[1]:0,Ro=R1-bo,
        band=(name,r0,r1,z0,z1,x)=>parts.push(Object.assign({k:'band',name,c:[d.sx*c,2*d.sy*c],dir:[-d.sx,-d.sy],r:[r0,r1],a:[0,q],n,z:[z0,z1],wall,top:true,topMat:top},x)),
        // (blocks along ring at: each w px long, one every step, from the curve's middle out, clear of its ends)
        each=(name,at,w,step,r0,r1,z0,z1,x,jag=0,tip)=>{const N=Math.floor((at*q+step-w)/step),s=(at*q-(N-1)*step-w)/2;for(let i=0;i<N;i++){const a=(s+i*step)/at;band(name,r0,r1,z0,z1-(i%2?jag:0),{a:[a,a+w/at],n:1,ends:true,uo:s+i*step,...x});if(tip&&DefenceArt.models)DefenceArt.tipOf(put,tip,name,[on(r1,a),on(r1,a+w/at),on(r0,a+w/at),on(r0,a)],z1-(i%2?jag:0),x)}},
        on=(q,a)=>[d.sx*(c-q*Math.cos(a)),d.sy*(c-q*Math.sin(a))],put=(name,P,Q,z0,z1,x)=>box.taper(name==='rb'?'dr':name,P,Q,z0,z1,x),F=(a,o)=>on(Ro+o,a/Ro);
      if(bh)band('dw',c,Ro,0,bh,{foot:R1,top:false});band('dw',c,Ro,bh,z);
      band('dp',Ro-pt,Ro,z,z+ph,{topShade:SETTLE_ART.gap,...cm});{const [ml,mh,gap,jag=0]=r.crown;each('dm',Ro,ml,ml+gap,Ro-pt,Ro,z+ph,z+ph+mh,cm,jag,r.merlon)}
      if(stone&&DefenceArt.models){const [ch,co]=X.course,[kw,kn,kh]=X.corbel,[bw,b0,s0,b1,s1]=X.butt,[pw,po]=X.pier,far=X.every*T;
        band('dr',Ro,Ro+co,z-ch,z);if(!DefenceArt.courseOf(put,r.course,F,Ro*q,z))each('dr',Ro,kw,kn,Ro,Ro+co,z-ch-kh,z-ch);
        const N=Math.max(1,Math.round(Ro*q/far));let own=false;for(let i=0;i<N;i++)own=DefenceArt.buttOf(put,r.butt,F,(i+.5)*Ro*q/N,z);if(!own){each('dr',Ro,bw,far,Ro,Ro+b0,0,Math.round(z*s0));each('dr',Ro,bw-2,far,Ro,Ro+b1,Math.round(z*s0),Math.round(z*s1))}
        band('dr',c-1,c,z-ch,z);each('dr',c,pw,far,c-po,c,0,z-ch)}
      else if(!stone&&DefenceArt.models&&wall!=='soil'){const [rh,ro]=L.rail,[pw,po,pz]=L.post,x={wall:'log'},far=L.every*T;for(const k of L.rails){band('dr',R1,R1+ro,Math.round(z*k),Math.round(z*k)+rh,x);band('dr',c-ro,c,Math.round(z*k),Math.round(z*k)+rh,x)}
        each('dr',R1,pw,far,R1,R1+po,0,z+pz,x);each('dr',c,pw,far,c-po,c,0,z,x)}
      if(!r.kerb)return;band('dk',c,c+2,z,z+r.kerb,cm);if(r.rail){const [l,h,g,jag=0]=r.rail;each('dl',c,l,l+g,c,c+2,z+r.kerb,z+r.kerb+h,cm,jag)}});
    K.set(key,R);return R}
  static aslant(r,d,env,wall,top,cm){if(d.arc)return DefenceArt.arc(r,d,env,wall,top,cm);const T=TILE,c=d.c*T,z=r.z,ph=r.para||2,pt=r.thick||2,q=DefenceArt.across(r),mh=r.crown[1],model=DefenceArt.models,
    key=(model?'3:A':'A')+[r.key,wall,env,d.c,d.k].join(),K=DefenceArt.kept;if(K.has(key))return K.get(key);
    const R=DefenceArt.raw(16*Math.ceil(((d.c+3)*T+z+ph+mh+10)/16),env,wall,top,(box,parts)=>{
      const pr=(name,pts,z0,z1,x)=>parts.push(Object.assign({k:'prism',name,pts:pts.map(([u,v])=>[d.sx*u,2*d.sy*v]),z:[z0,z1],wall,top:true,topMat:top},x)),
        at=P=>P.map(([u,v])=>[d.sx*u,d.sy*v]),bx=(name,u0,u1,v0,v1,z0,z1,x)=>box(name,Math.min(d.sx*u0,d.sx*u1),Math.max(d.sx*u0,d.sx*u1),Math.min(d.sy*v0,d.sy*v1),Math.max(d.sy*v0,d.sy*v1),z0,z1,x),s0=c-2*T;pr.taper=(name,P,Q,z0,z1,x)=>box.taper(name,at(P),at(Q),z0,z1,x);
      pr('dw',[[c,0],[c,-2*T],[-2*T,c],[0,c]],0,z);bx('rw',c,c+T,-2*T,0,0,z);bx('rw',-2*T,0,c,c+T,0,z);bx('mer',c,c+T,-2*T,pt-2*T,z,z+ph,cm);bx('mer',-2*T,pt-2*T,c,c+T,z,z+ph,cm);
      pr('dp',[[c,-2*T],[c,q-2*T],[q-2*T,c],[-2*T,c]],z,z+ph,{topShade:SETTLE_ART.gap,...cm});
      // (its course on corbels, as a straight stone wall's: DefenceArt.relief)
      if(model&&!DefenceArt.wooden(wall)&&wall!=='soil'){const [ch]=SETTLE_ART.relief.course,[kw,kn,kh]=SETTLE_ART.relief.corbel;pr('dr',[[c,-2*T],[c,-2*T-2],[-2*T-2,c],[-2*T,c]],z-ch,z);const L=(c+2*T)*Math.SQRT2,F=(a,o)=>[c-a*Math.SQRT1_2-o*Math.SQRT1_2,-2*T+a*Math.SQRT1_2-o*Math.SQRT1_2];
        if(!DefenceArt.courseOf((n,...a)=>pr.taper('dr',...a),r.course,F,L,z))DefenceArt.slantBlocks(pr,'dr',c,s0-2,2,z-ch-kh,[kw,kh,kn-kw],{})}
      if(model)DefenceArt.slantBlocks(pr,'dm',c,s0,q,z+ph,r.crown,cm,r.merlon);
      else{const [bu,bv,st]=SETTLE_ART.cren;for(let u=3-2*T;u+bu<=c-3;u+=st)bx('dm',u,u+bu,s0-u,s0-u+bv,z,z+ph+mh,cm);}
      if(!r.kerb)return;bx('mer',c,c+T,-2,0,z,z+r.kerb,cm);bx('mer',-2,0,c,c+T,z,z+r.kerb,cm);pr('dk',[[c,-2],[c,0],[0,c],[-2,c]],z,z+r.kerb,cm);
      if(!r.rail)return;
      if(model)DefenceArt.slantBlocks(pr,'dl',c,c-2,2,z+r.kerb,r.rail,cm);
      else{const [l,h,g]=r.rail,ru=Math.ceil(l/2);for(let u=1;u+ru<=c-2;u+=Math.round((l+g)/2))bx('dl',u,u+ru,c-3-u,c-2-u,z,z+r.kerb+h,cm)}});
    K.set(key,R);return R}
  // (made whole at once, or lazy: its steps run by step and finish)
  constructor(S,sc,key,lazy){this.key=key;this.pieces=[];this.sentries=[];this.bands=[];this.shadow=null;const it=this.steps(S,sc,key);if(lazy)this.it=it;else while(!it.next().done);}
  // (its steps for ms at most, true when done; and the rest at once)
  step(ms){const t0=performance.now();while(this.it){if(this.it.next().done){this.it=null;return true}if(performance.now()-t0>=ms)return false}return true}
  finish(){while(this.it&&!this.it.next().done);this.it=null;return this}
  // (its pieces laid, a yield before each model it may make: its tiles of wall, cut corners (and their strips), towers of eight sides (each of their three), heaps, towers and gates (a side one's gatehouse))
  *steps(S,sc,key){
    const L=S.lay,D=L.def,W=S.W,T=TILE,env=S.clim||'grass',skip=this.skip=DefenceArt.holes(L,sc),hurt=Scars.hurt(L,sc),look=PX.MODEL_LOOK&&PX.MODEL_LOOK[S.cul]||{},stone=look.fort||'stone';
    /* (a plan whose wall is its whole tile of the map (world/mapplan.js MapPlan#widen; wide): its line and its outer half (fore)
       are its tiles; what fell or is battered of its line, its outer half with it. Its cut corners whole are drawn aslant
       where their line stands (diags; aslant: a tile of one's square): join, the two tiles of each its straight walls end on, wall to the tiles beside them) */
    const wide=!!L.fore&&L.fore.some(v=>v),fore=(x,y)=>wide&&!!L.fore[y*W+x],diags=wide?L.diags:[],aslant=(x,y)=>wide&&L.zone[y*W+x]>0,join=new Set();
    if(wide)for(let i=0;i<W*W;i++)if(L.fore[i]){if(skip.has(L.host[i]))skip.add(i);if(hurt.has(L.host[i]))hurt.add(i)}
    const damage=DefenceArt.models&&sc?new WallDamage3D(L,sc,skip,hurt,r=>r.face||r.mat||stone,env):null;
    for(const d of diags)for(const [u,v] of [[d.c-1,-2],[-2,d.c-1]])join.add(MapPlan.cell(d,u,v,W));
    // (and the half tiles of another wall it meets (joins: an inner ward's own wall's, of its curtain's; world/mapplan.js WallLine): wall to its tiles' pictures, not drawn)
    for(const i of L.joins||[])join.add(i);
    const ring=(x,y)=>x>=0&&y>=0&&x<W&&y<W&&(!!L.ring[y*W+x]||fore(x,y))&&!skip.has(y*W+x),solid=(x,y)=>ring(x,y)||join.has(y*W+x),gate=(x,y)=>L.gates.some(q=>x>=q.x&&x<q.x+q.w&&y>=q.y&&y<q.y+q.h),out=(x,y)=>!solid(x,y)&&!L.inside(x,y)&&!gate(x,y),torn=(x,y)=>!!damage&&skip.has(y*W+x);// (torn: no parapet along a gap's end, in 3D)
    // (a ring tile's wall: its stretch's row, under a tower the wall it stands in; a wall's face, its walk and its crown's materials)
    const rowAt=(x,y)=>{const h=fore(x,y)?L.host[y*W+x]:-1;return D.wallRow(h<0?D.at(x,y):D.at(h%W,(h-h%W)/W))},face=r=>r.face||r.mat||stone,walk=r=>r.top||face(r),cmat=r=>r.crownMat?{wall:r.crownMat,topMat:r.crownMat}:null;
    // (a parapet along a strip and its merlons; a palisade's: its stakes' points. Its walk's inner rail: lower, its own merlons
    // (data/defences.js rail; the owner's board, 2026-12-06: "Inner rail"), else a plain kerb)
    /* (its merlons centred on its strip, half a gap clear at each end, so a wall's run on from tile to tile at one beat; ends: a
       tower's or a gatehouse's, as many as fit from end to end, one at each corner; skip(a, b): none there, before a door) */
    const crenel=(box,name,x0,x1,y0,y1,z,ph,[ml,mh,gap,jag=0],cm,ends,skip,tip)=>{box(name,x0,x1,y0,y1,z,z+ph,{topShade:SETTLE_ART.gap,...cm});const al=x1-x0>=y1-y0,a0=al?x0:y0,L=(al?x1:y1)-a0,n=Math.max(1,Math.floor((L+(ends?gap:0))/(ml+gap))),s=a0+Math.round((L-n*ml-(n-1)*gap)/2);
      for(let i=0;i<n;i++){const a=Math.max(a0,s+i*(ml+gap)),b=Math.min(a0+L,s+i*(ml+gap)+ml),h=mh-(i%2?jag:0);if(skip&&skip(a,b))continue;al?box(name,a,b,y0,y1,z+ph,z+ph+h,cm):box(name,x0,x1,a,b,z+ph,z+ph+h,cm);if(tip&&DefenceArt.models)DefenceArt.tipOf(box.taper,tip,name,al?[[a,y0],[b,y0],[b,y1],[a,y1]]:[[x0,a],[x0,b],[x1,b],[x1,a]],z+ph+h,cm)}};
    const crown=(r,box,name,x0,x1,y0,y1,z,ends)=>crenel(box,name,x0,x1,y0,y1,z,r.para||2,r.crown,cmat(r),ends,null,r.merlon),rail=(r,box,name,x0,x1,y0,y1,z)=>r.rail?crenel(box,name,x0,x1,y0,y1,z,r.kerb,r.rail,cmat(r)):box(name,x0,x1,y0,y1,z,z+r.kerb,cmat(r));
    const vine=(SETTLE_ART.dress[env]||{}).vine,put=(m,x,y,feet,piece,part,detail)=>{if(m?.R&&detail)m.R.detail=detail;if(m)this.pieces.push({prop:true,img:vine&&m.vd?DefenceArt.vines(m,x+m.dx,y+m.dy,vine):m.img,px:x+m.dx,py:y+m.dy,y:feet,piece,part,fade:fade.get(Math.floor(y/T)*W+Math.floor(x/T)),mod:m.R?m:null})};
    // (an east or west gate: its wall's column; its gatehouse and the wall's end south of it stand over its way, so those tiles'
    // pictures thin while you stand in it (fade: the way's box, px))
    const sideCol=g=>g.side==='W'?g.x+g.w-1:g.x,fade=new Map();
    for(const g of L.gates){if(g.side==='N'||g.side==='S')continue;const z=D.wallRow(D.at(g.x,g.y)).z,box={x0:g.x*T-6,y0:g.y*T,x1:(g.x+g.w)*T+6,y1:(g.y+g.h)*T+3};
      for(let k=-g.h;k*T<z;k++)for(const x of wide?[g.x,g.x+1]:[sideCol(g)])fade.set((g.y+g.h+k)*W+x,box)}
    // (its moat's bridges: MoatArt. Its water is the map's own (world/townwalls.js TownWall.moats), laid to its wall's face)
    if(L.moat){if(L.moat.dry)for(const q of MoatArt.ditch(L))this.pieces.push(q);for(const q of MoatArt.bridges(L))this.pieces.push(q)}
    // (its towers that stand: each one's row, the wall it stands in, how far out of it and how high)
    // (on a wide plan a tower stands on its whole tile of the map: T its side, (x, y) its first tile)
    // (its towers astride its cut corners' walks: DefenceArt.octas)
    const octs=this.octs=wide?DefenceArt.octas(L,skip):[];
    /* (the ground a tower's door at its foot may open on (D5): open ground inside its ring joined by it to a gate's way in; read
       off the map's tiles (walkable, not shut, not built on), never changed) */
    const open=L.tile?(x,y)=>{const i=L.tile(x,y);return i>=0&&walkTile(i)&&!(typeof SHUT!=='undefined'&&SHUT&&SHUT[i]&7)&&!MapPlan.built(i)}:()=>false,
      reach=new Uint8Array(W*W),st=[],seed=(x,y)=>{const i=y*W+x;if(x<0||y<0||x>=W||y>=W||reach[i]||L.ring[i]||!L.inside(x,y)||!open(x,y))return;reach[i]=1;st.push(i)};
    for(const g of L.gates)for(let j=0;j<(g.side==='N'||g.side==='S'?g.w:g.h);j++)seed(...(g.side==='N'?[g.x+j,g.y+g.h]:g.side==='S'?[g.x+j,g.y-1]:g.side==='W'?[g.x+g.w,g.y+j]:[g.x-1,g.y+j]));
    while(st.length){const i=st.pop(),x=i%W,y=(i/W)|0;seed(x+1,y);seed(x-1,y);seed(x,y+1);seed(x,y-1)}
    // (and its cut corners, landings, the walks that come into it, its doors and their look: DefenceArt.fit; edge: a landing's parapet, its wall's own)
    const fx={out,rowAt,reach:(x,y)=>x>=0&&y>=0&&x<W&&y<W&&!!reach[y*W+x]},edge=(e,box,name,x0,x1,y0,y1,z,sk)=>{const r=e.r;if(e.kind==='para')return crenel(box,name,x0,x1,y0,y1,z,r.para||2,r.crown||[2,3,2],cmat(r),true,sk,r.merlon);
      return r.rail?crenel(box,name,x0,x1,y0,y1,z,r.kerb,r.rail,cmat(r),true,sk):box(name,x0,x1,y0,y1,z,z+r.kerb,cmat(r))};
    const tw=this.towers=L.towers.filter(q=>!skip.has(q.y*W+q.x)).map(q=>{const p=D.at(q.x,q.y),row=D.row(p),wall=D.wallRow(p);return DefenceArt.fit({q,T:wide?2*T:T,x:wide?q.x&~1:q.x,y:wide?q.y&~1:q.y,row,wall,look,out:row.out,z:wall.z+wall.over+(row.up||0),mat:row.mat||face(wall),walk:walk(wall),gap:SETTLE_ART.gap,crown:(...a)=>crown(wall,...a,true),edge},L,ring,gate,S,fx)});
    // (its moat's water lapping at the feet of its wall and towers standing in it: MoatArt.laps)
    if(S.flat&&L.moat&&!L.moat.dry){yield;for(const q of MoatArt.laps(L,tw,octs,env))this.pieces.push(q)}
    // (its shadow: every tile of wall, and every tower, swept along the light by its height: one mask)
    const sh=S.flat?null:mkc(W*T,W*T,g=>{g.fillStyle='#000';const [sx,sy]=SETTLE_ART.sun,sweep=(x0,y0,x1,y1,z)=>{const dx=z*sx,dy=z*sy;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y0);g.lineTo(x1+dx,y0+dy);g.lineTo(x1+dx,y1+dy);g.lineTo(x0+dx,y1+dy);g.lineTo(x0,y1);g.fill()};
      const path=P=>{g.beginPath();P.forEach((a,i)=>i?g.lineTo(a[0],a[1]):g.moveTo(a[0],a[1]));g.fill()},cast=(P,z)=>{const dx=z*sx,dy=z*sy;path(P);path(P.map(a=>[a[0]+dx,a[1]+dy]));P.forEach((a,i)=>{const b=P[(i+1)%P.length];path([a,b,[b[0]+dx,b[1]+dy],[a[0]+dx,a[1]+dy]])})};
      for(let y=0;y<W;y++)for(let x=0;x<W;x++)if(ring(x,y)&&!aslant(x,y))sweep(x*T,y*T,(x+1)*T,(y+1)*T,rowAt(x,y).z);for(const c of tw)sweep(c.x*T-c.out,c.y*T-c.out,c.x*T+c.T+c.out,c.y*T+c.T+c.out,c.z0);
      for(const d of diags){const c=d.c*T,at=(u,v)=>[d.x*T+d.sx*u,d.y*T+d.sy*v],ring=(r,k)=>MapPlan.turnAt(d,k*Math.PI/16,r);for(let k=0;k<(d.arc?8:1);k++)cast(d.arc?[ring(c,k),ring(c+2*T,k),ring(c+2*T,k+1),ring(c,k+1)]:[at(c,0),at(c,-2*T),at(-2*T,c),at(0,c)],DefenceArt.rowOf(D,d,W).z)}
      for(const o of octs){const rho=o.a/Math.cos(Math.PI/8);cast([0,1,2,3,4,5,6,7].map(k=>{const t=Math.PI/8+k*Math.PI/4;return[o.x+rho*Math.cos(t),o.y+rho*Math.sin(t)]}),o.row.z+(o.row.over||0))}});this.shadow=sh&&{img:sh,x:0,y:0};
    // (the walls, a tile at a time: its kind is its wall's type, the tiles about it that are wall (drawn as its own type: stretches
    // meet at a tower or a gate) and its sides open to the country); by a tower (tq) less what its body covers, so its cut corner
    // shows, its model kept by its shape alone (mod's base)
    // (a tile battered and standing (Scars hurt): its merlons gone and half its parapet with them (v: which half), cracked)
    const stub=(r,box,name,x0,x1,y0,y1,z,v)=>{const al=x1-x0>=y1-y0,m=(al?x0+x1:y0+y1)>>1,cm=cmat(r),h=(r.para||2)>>1;al?box(name,v?m:x0,v?x1:m,y0,y1,z,z+h,cm):box(name,x0,x1,v?m:y0,v?y1:m,z,z+h,cm)};
    /* (an arrow slit in its face toward the country every so many tiles (data/defences.js slit; the owner's boards)) */
    // (its stairs that stand, and the sides of its walk they come out on, no rail there: world/wallstairs.js)
    const ups=WallStairs.on(L,skip),head=new Set(ups.map(f=>f.i*4+f.q));
    for(let y=0;y<W;y++)for(let x=0;x<W;x++){if(!ring(x,y)||aslant(x,y))continue;yield;const on=octs.filter(o=>x*T<o.x+o.a&&(x+1)*T>o.x-o.a&&y*T<o.y+o.a&&(y+1)*T>o.y-o.a),tq=tw.filter(c=>c.drawn&&x*T<c.x*T+c.T+c.out&&(x+1)*T>c.x*T-c.out&&y*T<c.y*T+c.T+c.out&&(y+1)*T>c.y*T-c.out);if(on.some(o=>[0,T].every(i=>[0,T].every(j=>DefenceArt.inOcta(o,x*T+i,y*T+j)))))continue;
      // A sprite can mask a wall tile pixel by pixel. A round 3D tower replaces the tiles in its footprint.
      if(DefenceArt.models&&tq.some(c=>PX.DEFENCE.body[c.row.look]?.round&&x>=c.x&&x<c.x+c.T/T&&y>=c.y&&y<c.y+c.T/T))continue;
      const r=rowAt(x,y),wz=r.z,pt=r.thick||2,dm=hurt.has(y*W+x)&&!L.towers.some(q=>q.x===x&&q.y===y),dv=dm?Math.floor(hs(x,y,S.seed+31)*2):0,top=dm?(...a)=>stub(...a,dv):crown;let bits='';for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)bits+=solid(x+i,y+j)?1:0;const o=[[0,-1],[0,1],[-1,0],[1,0]].map(([i,j])=>out(x+i,y+j)&&!torn(x+i,y+j)),kb=r.kerb?[[0,-1],[0,1],[-1,0],[1,0]].map(([i,j])=>!solid(x+i,y+j)&&L.inside(x+i,y+j)&&!torn(x+i,y+j)):[],kr=head.size?kb.map((k,j)=>k&&!head.has((y*W+x)*4+[3,1,2,0][j])):kb,ar=bits[7]==='0'&&!dm&&!on.length&&r.z>0&&typeof L.wet==='function'&&L.wet(x,y),sl=!ar&&!on.length&&!!r.slit&&o[1]&&!dm&&(x+3*y)%r.slit===0,bd=!ar&&!dm&&!sl&&!!r.bind&&o[1];
      /* (its batter (the row's [high, out]): the face's lowest high px stand out px toward the country, the face over it, its
         parapet and its crest set back by them; its gallery's loops along the face, at its own height, between its slits) */
      const bh=r.batter?Math.min(r.batter[0],wz):0,bo=bh?r.batter[1]:0,gl=!ar&&!sl&&!on.length&&!dm&&o[1]&&!!r.gallery&&(x+3*y)%r.gallery[1]===1?r.gallery[0]:0;
      const slit=sl?Math.round(wz*.62):gl;
      const RL=SETTLE_ART.relief,rl=DefenceArt.models&&wz>0&&!DefenceArt.wooden(face(r))&&face(r)!=='soil'&&!dm&&!ar&&!on.length,at=(o[0]||o[1]||kb[0]||kb[1]?x:y)%RL.every===1,butt=rl&&at&&!slit&&!tq.length,pier=rl&&at&&!tq.length,
        pl=DefenceArt.models&&wz>0&&DefenceArt.wooden(face(r))&&!!r.kerb&&!dm&&!ar&&!on.length,post=pl&&!tq.length&&(o[0]||o[1]||kb[0]||kb[1]?x:y)%SETTLE_ART.palings.every===1;
      const tk=[r.key,face(r),env].join()+'|t'+bits+o.map(Number).join('')+kb.map(Number).join('')+(kr.join()!==kb.join()?'u'+kr.map(Number).join(''):'')+(dm?'h'+dv:'')+(sl?'s':'')+(gl?'l':'')+(bd?'b':'')+(ar?'a':'')+(rl?'r'+(butt?1:0)+(pier?1:0):'')+(pl?'p'+(post?1:0):'')+(on.length?'|o'+on.map(o=>[o.x-x*T,o.y-y*T,o.a].join()).join(';'):''),m=DefenceArt.mod(tk+(tq.length?'|q'+tq.map(c=>[c.x*T-x*T,c.y*T-y*T,c.T,c.out,c.low.join('.'),c.row.look,c.wall.z,c.hut||''].join()).join(';'):''),96,env,face(r),walk(r),box=>{const rw=(x0,x1,y0,y1)=>{if(!bh)return box('rw',x0,x1,y0,y1,0,wz);box('rw',x0,x1,y0,y1,0,bh);box('rw',x0+(o[2]?bo:0),x1-(o[3]?bo:0),y0+(o[0]?bo:0),y1-(o[1]?bo:0),bh,wz)};
        // Neighbour rows hide seams in the picture. Each 3D tile owns only its own masonry.
        if(DefenceArt.models){rw(0,T,0,T);if(rl)DefenceArt.relief(box,wz,o,kb,bo,butt,pier,r);if(pl)DefenceArt.palings(box,wz,o,kb,post,{wall:'log'})}
        else{
          for(const j of [-1,1])for(let i=-1;i<=1;i++)if(bits[(j+1)*3+i+1]==='1')rw(i*T,(i+1)*T,j*T,(j+1)*T);
          rw(bits[3]==='1'?-T:0,bits[5]==='1'?2*T:T,0,T)
        }
        if(o[0])top(r,box,'mer',0,T,bo,bo+pt,wz);if(o[1])top(r,box,'mer',0,T,T-bo-pt,T-bo,wz);if(o[2])top(r,box,'mer',bo,bo+pt,0,T,wz);if(o[3])top(r,box,'mer',T-bo-pt,T-bo,0,T,wz);
        if(kr[0])rail(r,box,'mer',0,T,0,2,wz);if(kr[1])rail(r,box,'mer',0,T,T-2,T,wz);if(kr[2])rail(r,box,'mer',0,2,0,T,wz);if(kr[3])rail(r,box,'mer',T-2,T,0,T,wz)},
        (px,ys,face,z)=>px>=0&&px<T&&(face?ys>0&&ys<=T:ys>=0&&ys<T)&&!on.some(o=>DefenceArt.inOcta(o,x*T+px,y*T+ys,1))&&!tq.some(c=>c.solid(x*T+px,y*T+ys,z)),dm?(g,ox,oy)=>DefenceArt.cracks(g,Math.round(ox),Math.round(oy),wz,dv):ar?(g,ox,oy)=>DefenceArt.culvert(g,Math.round(ox),Math.round(oy)+T,wz):slit?(g,ox,oy)=>DefenceArt.slit(g,Math.round(ox)+T/2-1,Math.round(oy)+T-bo-slit):bd?(g,ox,oy)=>DefenceArt.bands(g,Math.round(ox),Math.round(oy)+T,wz,r.bind):null,o[1]||wide&&kb[1]?(px,ys,z)=>z>wz-SETTLE_ART.back&&ys>=T-(o[1]?bo+pt:2):null,tq.length?(DefenceArt.models?'3:':'')+tk:null);
      const hit=damage&&!L.block?.[y*W+x]&&damage.straight(m,r,x,y,o);
      put(hit||m,x*T,y*T,(y+1)*T,null,null,!hit&&slit?{slit}:null);
      /* (a battlement, not a bare wall; the owner, 2026-12-06: "make sure that the walls is allowed the units to be stacked or
         place on top like archer shooting from above. Or is it a battlement": the parapet along its south edge, the one between
         whoever is on its walk and you, is a piece of its own, crest, standing SETTLE_ART.crest px before its wall: drawn over
         the legs of the man behind it, who was drawn whole over its merlons as if he stood on them. With it the face's top
         SETTLE_ART.back px under the walk: at half its size on the map its last row is half clear, and his feet showed under it.
         A wide wall's north stretch: its inner rail the same, before whoever stands at it) */
      if(m&&m.crest)put({img:m.crest,dx:m.dx,dy:m.dy},x*T,y*T,(y+1)*T+SETTLE_ART.crest,null,'crest')}
    // (its stairs, each one's model one for its wall, its way and its length)
    for(const f of ups){yield;const r=rowAt(f.i%W,(f.i/W)|0),x=Math.min(...f.cells.map(c=>c[0])),y=Math.min(...f.cells.map(c=>c[1])),y1=Math.max(...f.cells.map(c=>c[1]));
      put(DefenceArt.mod([r.key,face(r),env].join()+'|f'+[f.u,f.e,f.R,f.A,f.z].join(),16*Math.ceil((f.A+f.z+40)/16),env,face(r),walk(r),box=>DefenceArt.flight(f,x*T,y*T,box,face(r),cmat(r))),x*T,y*T,(y1+1)*T,null,'stair')}
    /* (its cut corners aslant: each one's model (aslant) cut into strips SETTLE_ART.strip px wide, its own pixels those standing
       in its square, but on a tile brought down, within an octa or a tower's body (J2: tws, the towers at its ends; bands: each
       one's {d, own(px, ys, z)}, px about its corner's point); a strip's crest the parapet between a man on it and you, a
       southern corner's outer one, a northern one's rail, a strip's width further before it: he stands before every strip he is over) */
    for(const d of diags){yield;const r=DefenceArt.rowOf(D,d,W),c=d.c*T,sw=SETTLE_ART.strip,R=DefenceArt.aslant(r,d,env,face(r),walk(r),cmat(r)),K=DefenceArt.kept,ocs=octs.filter(o=>o.d===d),
        bx=[d.x*T+(d.sx>0?-2*T:-c),d.x*T+(d.sx>0?c:2*T),d.y*T+(d.sy>0?-2*T:-c),d.y*T+(d.sy>0?c:2*T)],tws=tw.filter(q=>q.drawn&&q.x*T-q.out<bx[1]&&q.x*T+q.T+q.out>bx[0]&&q.y*T-q.out<bx[3]&&q.y*T+q.T+q.out>bx[2]),
        key=(DefenceArt.models?'3:S':'S')+[r.key,face(r),env,d.c,d.k,d.arc?'o':'',sw,ocs.map(o=>o.i.replace(/\d+/,'')+o.a).join(''),tws.map(q=>[q.x*T-d.x*T,q.y*T-d.y*T,q.T,q.out,q.low.join('.'),q.row.look,q.wall.z,q.hut||''].join('.')).join(';')].join();
      // (a tile of its square, counted from its corner: does its wall stand there; a tile outside its line: one beside it within. whole: all of it stands, its strips kept by its look)
      // (a curve's: by its steps round it (arcs), a half tile of wall each, so a gap's ends are cut straight across it; one left alone between two gaps falls too)
      yield;const arcs=d.arc?DefenceArt.arcStands(d,L,skip):null,up=(u,v)=>{const i=MapPlan.cell(d,u,v,W);return i>=0&&!!L.ring[i]&&!skip.has(i)},stands=(u,v)=>u+v>=d.c-2?up(u,v):up(u+1,v)||up(u,v+1);let whole=!arcs||arcs.every(s=>s);
      if(!arcs)for(let v=-1;v<d.c;v++)for(const u of [d.c-1-v,d.c-2-v])if(u>=-1&&u<d.c&&!up(u,v))whole=false;
      const loc=(px,ys)=>[d.sx>0?px:-1-px,d.sy>0?ys:-1-ys],own=(px,ys,z)=>{const [u,v]=loc(px,ys);return u>=-2*T&&v>=-2*T&&u<c&&v<c&&(arcs?arcs[Math.min(arcs.length-1,Math.floor(Math.atan2(c-v-.5,c-u-.5)/(Math.PI/2)*arcs.length))]:stands(Math.floor(u/T),Math.floor(v/T)))&&!ocs.some(o=>DefenceArt.inOcta(o,d.x*T+px,d.y*T+ys,1))&&!tws.some(q=>q.solid(d.x*T+px,d.y*T+ys,z))},make=()=>DefenceArt.strips(R,sw,own,
        (px,ys,z)=>{if(z<=r.z-SETTLE_ART.back)return false;const [u,v]=loc(px,ys);if(d.arc){const o=MapPlan.turnOut(d,u,v);return d.sy>0?!!r.kerb&&o<=3-2*T:o>-(r.thick||2)-(r.batter?r.batter[1]:0)-1}return d.sy>0?!!r.kerb&&u+v>=c-3:u+v<c-2*T+DefenceArt.across(r)+1});
      // (its strips share its model for the 3D view (gfx/world3d.js Walls3D: laid once, its strips with it): mod.band; one with a
      //  part fallen, own: what of it stands)
      if(whole&&!K.has(key))K.set(key,make());this.bands.push({d,own});const band={},model=damage?damage.corner(R,r,d):R;
      for(const q of whole?K.get(key):make()){const o={prop:true,img:q.img,px:d.x*T+q.dx,py:d.y*T+q.dy,y:d.y*T+q.foot,strip:d.k+1,mod:{R:model,dx:q.dx,dy:q.dy,band,own:whole?null:own}};this.pieces.push(o);if(q.crest)this.pieces.push({...o,img:q.crest,y:o.y+SETTLE_ART.crest+sw,part:'crest'})}}
    /* (each tower of eight sides (DefenceArt.octa), by its south side; the dark of its way through behind each doorway toward you,
       under whoever is in it; the holder's standard on its top. And the same cut away at its walk's height, back and front (room
       1, 2: drawn instead of it, room 0, while one of yours stands in it: world/townwalls.js TownWall.ents; never in a holding's streets)) */
    // (a standard on a tower's top, z px up over (x, y): a holding's flag as its hall flies it (structures.js flagFine, HOLD_FLAG; its picture's px are the
    //  drawing's), waving on the map and a model in the 3D view (world/townwalls.js TownWall.ents); the owner, 2026-12-24: "Make sure that all flags
    //  are correctly generated or in the correct new models")
    const fly=(x,y,z,foot,more)=>{const b={k:'banner',col:S.col,dev:S.dev},s=flagFine(b,0,HOLD_FLAG);this.pieces.push({prop:true,flag:{b,x,y,z},img:s,px:x-s.ax*s.z,py:y-z-s.ay*s.z,y:foot,...more})};
    for(const o of octs){yield;const r=o.row,H=r.z+(r.over||0),foot=o.y+o.a+.2,args=[o,env,face(r),walk(r),cmat(r)],m=DefenceArt.octa(...args,'whole',S.col,S.dev),add=(q,room,y,more)=>{if(q)this.pieces.push({prop:true,img:q.img,px:Math.round(o.x)+q.dx,py:Math.round(o.y)+q.dy,y,oct:o.i,room,mod:q.R?q:null,...more})};
      for(const hl of m&&m.holes||[]){const x0=hl[0].x,w=hl.length,t0=Math.min(...hl.map(q=>q.top)),h=Math.max(...hl.map(q=>q.bot))-t0;this.pieces.push({prop:true,img:DefenceArt.dark(w,h,.9,.75),px:Math.round(o.x)+x0,py:Math.round(o.y)+t0,y:o.y-o.a+.5,part:'floor',oct:o.i,room:0})}
      add(m,0,foot);yield;add(DefenceArt.octa(...args,'back'),1,o.y-o.a+1);yield;add(DefenceArt.octa(...args,'front'),2,foot);
      if(S.col)fly(Math.round(o.x),Math.round(o.y),H,foot+.1,{oct:o.i,room:0})}
    // (a tile brought down: a heap of its wall's own stones or stakes on it, under whoever stands there (engine/defmodels.js debris))
    for(const i of skip){yield;const x=i%W,y=(i/W)|0,r=rowAt(x,y),v=Math.floor(hs(x,y,S.seed+33)*3),m=DefenceArt.mod([r.key,face(r),env].join()+'|d'+v,96,env,face(r),walk(r),box=>PX.DEFENCE.debris({T,z:r.z,v},box));
      put(damage?damage.rubble(m,r,x,y,v,ring):m,x*T,y*T,y*T+1,null,'rubble')}
    // (its towers, each whole, by its row's recipe; none south of an east or west gate; the holder's banner, his realm's device on
    // it, on the two beside a north or south gate; his standard on its great tower's top)
    for(const c of tw){const q=c.q,w=c.wall,ban=c.ban;if(!c.drawn)continue;yield;
      const feet=c.y*T+c.T+c.out+.2;
      const doors=DefenceArt.models?Portal3D.tower(c,ring,gate,L,S.cul):null;
      /* (its doors as DefenceArt.fit placed them, each in a frame of its culture's (DefenceArt.walkDoor): its model one for its
         look, its corners, landings and the walks into it (base), its doors and their look painted on it; where a landing meets
         its wall's walk, no outline between them) */
      c.relief=DefenceArt.models;
      const paint=ban||c.doors.length?(g,ox,oy,I)=>{if(ban)DefenceArt.banner(g,ox+c.T/2-4,oy+c.T+c.out-c.z+7,S.col,S.dev);
          for(const [s,l] of Object.entries(c.land)){const top=c.T+c.out-l.d-w.z+1;g.clearRect(ox+(s==='W'?-c.out-1:c.T+c.out),oy+top,1,c.T-l.pt-w.z-top+1)}
          for(const d of c.doors)DefenceArt.walkDoor(g,ox,oy,d,d.z,c.v,I)}:null,
        base=c.base=(c.relief?'3:':'')+[c.row.key,w.key,c.mat,c.row.roof?DefenceArt.roof(c).mat:'',c.look.felt||'',env].join()+'|w'+(wide?'2':'')+'|'+[c.z,c.cut.join('.'),c.low.join('.'),c.hut||'',ban?'b':''].join()+Object.keys(c.ways).map(k=>k+c.ways[k].join('.')).join('')
          +'|'+Object.entries(c.land).map(([s,l])=>s+l.k+'x'+l.d+l.kind+l.pt+l.clear.join('.')).join('')+c.doors.map(d=>d.side+d.to+d.x0+(d.band?'b'+d.band[2]:'')).join('')+(c.back!=null?'|o'+Math.round(c.back*4/Math.PI):'');
      put(DefenceArt.mod(base+'|'+(ban?S.col+S.dev:'')+(c.v?c.v.key:'')+(doors?JSON.stringify(doors):''),wide?160:128,env,face(w),walk(w),(box,parts,decals)=>DefenceArt.towers[c.row.look](c,box,parts,decals),null,paint,null,base),c.x*T+c.dx,c.y*T+c.dy,feet,D.at(q.x,q.y).name,null,doors);
      if(c.row.flag){
        const roof=c.row.roof;
        let rise=roof?roof[1]:0;
        if(roof&&DefenceArt.models)rise=Fort3D.rise(rise,c.T+(c.row.look==='legs'?1:2)*c.out,roof[0]==='cone');
        fly(c.x*T+c.dx+c.T/2,c.y*T+c.dy+c.T/2,c.z+rise,feet+.1)
      }}
    /* (a gate, by its row's recipe, in parts, each drawn by its own ground line (the owner, 2026-12-06: "separated the gate sprite
       into several layers so the gate beam etc can be above player"). floor: its passage's dark, by its far line, so under whoever
       stands in it, and a veil of it over whoever stands deep in it. over: what he passes under, by its near line: a gatehouse, its arch a hole through its picture, its portcullis'
       teeth in it (shut: its bars down; a gate an assault broke: none). leaf: a side gate's doors, open out of it, each by its own
       jamb (shut: across it). A north or south gate stands across the way. An east or west one is seen from its side (Codex's
       board, side-gates.png): its tower north of the way, the holder's banner out from it, a gatehouse over the way, blind toward
       you (no tower south of it)) */
    const part=(img,px,py,feet,part)=>this.pieces.push({prop:true,img,px,py,y:feet,part});
    for(const g of L.gates){const p=D.at(g.x,g.y),row=D.row(p),w=D.wallRow(p);if(!row.look)continue;yield;const broken=Scars.down(L,sc,g),gk=[row.key,w.key,face(w),env,...(DefenceArt.models&&!g.postern?[g.side,S.cul,S.col,S.dev]:[])].join();
      // (a north or south one as deep as its wall: a wide plan's both its rows (dp deep from row gy), else its line's)
      if(g.side==='N'||g.side==='S'){const gy=wide?g.y:g.side==='N'?g.y+1:g.y,dp=wide?2*T:T,gw=g.w*T,A=row.arch,xs=!A?[]:g.w%2?[gw/2]:Array.from({length:g.w>>1},(_,i)=>(2*i+1)*T),c={T:dp,row,wall:w,look,gw,z:w.z+row.rise,deck:wide?w.z:0,crown:(...a)=>crown(w,...a,true)},PS=SETTLE_ART.pass;
        // (an arch to each tile of the map it spans, on its middle, where a party walks through: the owner, 2026-12-06: "gate vs
        // sprite, ensure they are align and gates should be bigger"; a gate two tiles wide had one, on the seam between them)
        for(const m of xs){const ax=g.x*T+Math.round(m-A[0]/2);part(DefenceArt.dark(A[0],dp+5,PS.floor[0],PS.floor[1]),ax,gy*T-3,gy*T-3,'floor');part(DefenceArt.dark(A[0],dp+5,PS.veil,PS.veil),ax,gy*T-3,gy*T+dp-9,'veil')}
        put(DefenceArt.mod(gk+'|g'+[g.w,broken,dp].join()+(S.shut?'s':''),128,env,face(w),walk(w),box=>DefenceArt.gates[row.look](c,box),null,A?(q,ox,oy)=>{for(const m of xs)DefenceArt.arch(q,Math.round(ox+m-A[0]/2),Math.round(oy+dp+2)-A[1],A,broken?0:S.shut?A[1]-3:5)}:null),g.x*T,gy*T,gy*T+dp+2.2,null,'over',DefenceArt.models&&Portal3D.gate(g,c,0,dp,broken,S.shut,S));continue}
      // (an east or west one across its wall's whole width: from X0 to X1 of its line's column, a wide plan's outer half with it)
      const rx=sideCol(g),X0=wide&&g.side==='W'?-T:0,X1=wide&&g.side==='E'?2*T:T,gh=g.h*T,far=g.y*T,near=far+gh,nt=tw.find(c=>c.q.x===rx&&c.q.y===g.y-1),no=nt?nt.out:0,e=g.side==='W'?-1:1,[lw,lh]=row.leaf,pl={wall:'plank',topMat:'plank'};
      part(DefenceArt.dark(X1-X0,gh-no,SETTLE_ART.pass.side,SETTLE_ART.pass.side),rx*T+X0,far+no,far,'floor');
      if(!broken){if(S.shut)put(DefenceArt.mod(gk+'|ls'+[g.side,g.h,no,lh,X0,X1].join(),128,env,'plank','plank',box=>box('gl',e<0?X0-2:X1,e<0?X0:X1+2,no,gh,0,lh,pl)),rx*T,far,near-.1,null,'leaf');
        else for(const y0 of [no,gh-2])put(DefenceArt.mod(gk+'|l'+[g.side,lw,lh,X0,X1].join(),96,env,'plank','plank',box=>box('gl',e<0?X0-lw:X1,e<0?X0:X1+lw,0,2,0,lh,pl)),rx*T,far+y0,far+y0+1.9,null,'leaf')}
      /* (over its way a gatehouse of its row's recipe across the wall's width, tall enough to cover whoever stands in the way (the
         owner, 2026-12-06: "it should cover unit sprite portion. If the sprite too short then extend it"): as high as an arch over
         its walk and SETTLE_ART.lintel more. Its face toward you blind (2026-12-13: "Also please remove this door", of the doorway
         it had there at the walk's height since 2026-12-06/07); it thins while you stand under it (fade)) */
      yield;const A=row.arch,c={T:gh,row,wall:w,look,gw:X1-X0-6,z:w.z+(DefenceArt.models?row.rise:Math.max(row.rise,A?A[1]+SETTLE_ART.lintel:0)),deck:wide?w.z:0,crown:(...a)=>crown(w,...a,true)};
      put(DefenceArt.mod(gk+'|x'+[g.h,X0,X1,broken].join()+(S.shut?'s':''),128,env,face(w),walk(w),box=>DefenceArt.gates[row.look](c,DefenceArt.along(box,X0+3))),rx*T,far,near+2.2,null,'over',DefenceArt.models&&Portal3D.gate(g,c,X0,X1,broken,S.shut,S));
      if(nt&&nt.row.banner)part(mkc(9,15,q=>DefenceArt.banner(q,1,1,S.col,S.dev)),e<0?rx*T+X0-no-9:rx*T+X1+no,far-T/2-nt.z+3,far-T/2,'flag')}
    for(let y=0;y<W;y++)for(let x=0;x<W;x++)if(ring(x,y)&&!fore(x,y)&&!aslant(x,y)&&rowAt(x,y).watch&&!L.towers.some(t=>t.x===x&&t.y===y)&&hs(x,y,S.seed+77)<SETTLE_ART.sentry)this.sentries.push({sentry:true,x:x*T+T/2,y:(y+1)*T+.5,z:rowAt(x,y).z+SETTLE_ART.back,dir:hs(x,y,S.seed+78)<.5?1:-1,ph:hs(x,y,S.seed+79)*6})}
}
/* (which steps of curve d's wall stand, plan L, skip the half tiles brought down: a half tile of wall each, from its side's end round to
   its top's; one with no line under it does not, nor one a fallen half tile lies in, nor one alone between two that do not) */
DefenceArt.arcStands=(d,L,skip)=>{const c=d.c,n=Math.max(1,Math.round((c+1)*Math.PI/2)),cell=(u,v)=>MapPlan.cell(d,u,v,L.S),
    st=[...Array(n)].map((_,j)=>{const a=(j+.5)/n*Math.PI/2;return[.5,1.25].some(r=>{const i=cell(Math.floor(c-(c+r)*Math.cos(a)),Math.floor(c-(c+r)*Math.sin(a)));return i>=0&&!!L.ring[i]})});
  if(skip.size)for(let v=-2;v<c;v++)for(let u=-2;u<c;u++){const i=cell(u,v);if(i>=0&&L.full[i]&&skip.has(i))st[Math.min(n-1,Math.floor(Math.atan2(c-v-.5,c-u-.5)/(Math.PI/2)*n))]=false}
  return st.map((s,j)=>s&&(j<1||j>n-2||st[j-1]||st[j+1]))};
/* (a flight up onto a wall (world/wallstairs.js WallFlight f; the owner, 2026-12-27: "accessible via stairs"), its parts about plan px
   (X, Y): a stone wall's of its own stone, solid to the ground, a low wall down its open side; a timber one's of treads on two
   strings, a post every so often, a handrail down its open side; each with a landing at its walk's height, railed but where
   you step on and off it. A flight straight out from its wall has both its sides open) */
DefenceArt.flight=(f,X,Y,box,wall,cm)=>{const {R,A,w,z,land}=f,wood=DefenceArt.wooden(wall)||wall==='soil',h=WALL_STAIRS.rail[wood?1:0],n=Math.round(R/WALL_STAIRS.step),s=R/n,q=z/n,
    P=(a0,a1,o0,o1)=>[[a0,o0],[a1,o0],[a1,o1],[a0,o1]].map(([a,o])=>{const p=f.at(a,o);return[p[0]-X,p[1]-Y]}),bx=(a0,a1,o0,o1,z0,z1,x)=>{const p=P(a0,a1,o0,o1),u=p.map(c=>c[0]),v=p.map(c=>c[1]);box('fs',Math.min(...u),Math.max(...u),Math.min(...v),Math.max(...v),z0,z1,x)},
    ramp=(a0,a1,b0,b1,o0,o1,z0,z1,x)=>box.taper('fs',P(a0,a1,o0,o1),P(b0,b1,o0,o1),z0,z1,x);
  if(!wood){const t=2.5,sides=land?[w-t]:[0,w-t],i0=land?0:t,i1=w-t;
    ramp(0,R,R-.5,R,i0,i1,0,z);for(let i=0;i<n;i++)bx(i*s,(i+1)*s,i0,i1,i*q,(i+1)*q,{topShade:i%2?.96:1});if(land)bx(R,A,0,w,0,z);
    for(const o of sides){bx(0,R,o,o+t,0,h);ramp(0,R,R-.5,R,o,o+t,h,z+h);bx(-1,2.5,o-.5,o+t+.5,0,h+3,cm)}
    if(land){bx(R,A,w-t,w,z,z+h,cm);bx(A-t,A,0,w-t,z,z+h,cm);bx(A-t-.5,A+.5,w-t-.5,w+.5,z,z+h+2.5,cm);bx(R-1.5,R+1.5,w-t-.5,w+.5,z,z+h+2.5,cm)}
    return}
  const log={wall:'timber',topMat:'timber'},pl={wall:'plank',topMat:'plank'},t=1.6,sides=land?[w-t]:[0,w-t];
  for(const o of [1,w-1-t])ramp(0,3,R-1,R+2,o,o+t,0,z-1,log);for(let i=0;i<n;i++)bx(i*s,(i+1)*s+.6,.4,w-.4,(i+1)*q-1.2,(i+1)*q,pl);
  const m=Math.max(1,Math.round(R/14));for(const o of sides){for(let i=0;i<=m;i++){const a=Math.min(R-t,i*R/m);bx(a,a+t,o,o+t,0,f.rise(a+t)+h+1,log)}ramp(0,1.4,R-1.4,R,o+.2,o+t-.2,h-1,z+h-1,log);ramp(0,1.1,R-1.1,R,o+.3,o+t-.3,h*.5,z+h*.5,log)}
  if(land){bx(R,A,0,w,z-2,z,pl);for(const [a,o] of [[A-t,w-t],[A-t,0],[R,1]])bx(a,a+t,o,o+t,0,o>1?z+h+1:z-2,log);for(const k of [.5,1]){bx(R,A,w-t+.2,w-.2,z+h*k-1.2,z+h*k,log);bx(A-t+.2,A-.2,0,w-t,z+h*k-1.2,z+h*k,log)}}};
// (kept up to PX.KEPT.walls MB each: a module's {R: its model as painted}, a model's {px})
DefenceArt.kept=new PX.Kept('walls',o=>{const R=o&&(o.R||o),n=R&&R.N||0;return n*n*36+2e4});DefenceArt.raws=new PX.Kept('walls',m=>m.img.width*m.img.height*40+5e4);
// (a parapet's thickness measured across a wall aslant, along its square's side: its own by the root of two)
DefenceArt.across=r=>Math.round((r.thick||2)*1.4);
// (a cut corner's wall: its line's first tile's row)
DefenceArt.rowOf=(D,d,W)=>{const i=MapPlan.cell(d,d.c-1,0,W),p=D.at(i%W,(i-i%W)/W);return D.wallRow(p||{k:'tower'})};
/* (a wall that stands in water: an arch at the foot of its face, a grille in it; its tile's left at x, its foot at y. A hole
   through its picture, as a gate's is (the owner, 2026-12-06: "Make gate more realistic like transparent not dark"): the water
   runs on under it, seen through its bars, its rim dark) */
DefenceArt.culvert=(g,x,y,z)=>{const h=Math.min(10,Math.max(5,Math.round(z*.42)));rect(g,'#1a2230',x+3,y-h+2,10,h-2);rect(g,'#1a2230',x+4,y-h+1,8,1);rect(g,'#1a2230',x+5,y-h,6,1);
  g.clearRect(x+4,y-h+2,8,h-2);g.clearRect(x+5,y-h+1,6,1);for(const i of [6,9])rect(g,'#4b5868',x+i,y-h+1,1,h-1)};
/* (a palisade's stakes bound across its face toward the country (data/defences.js bind): a rope at each share of its height z,
   its twists lit; x its tile's left, y its foot, on the face's own pixels) */
DefenceArt.bands=(g,x,y,z,ks)=>{g.save();g.globalCompositeOperation='source-atop';for(const k of ks){const r=y-Math.round(z*k);rect(g,'#3a2a1c',x,r,TILE,1);for(let i=1;i<TILE;i+=3)rect(g,'#c8a868',x+i,r,1,1)}g.restore()};
// Shadow in the opening and a narrow lip of the wall's own stone.
DefenceArt.slit=(g,x,y)=>{
  rect(g,'rgba(24,20,29,.48)',x-1,y,4,5);
  rect(g,'#17151c',x,y,2,5);
  rect(g,'rgba(255,244,219,.32)',x-1,y+5,4,1)
};
/* (a battered wall's cracks, from its walk down its face to its foot, on what is drawn of it. ox, oy: its tile's corner in the
   picture; z: its height; v: which of its two looks: one long crack, or a short one from its top and one from its foot) */
DefenceArt.cracks=(g,ox,oy,z,v)=>{g.save();g.globalCompositeOperation='source-atop';g.fillStyle='rgba(18,14,12,.55)';const top=oy-z+2,foot=oy+TILE,h=foot-top;
  for(const [x0,k,a,b] of v?[[5,1,0,.45],[11,-1,.6,1]]:[[9,-1,0,1]]){let x=ox+x0;for(let y=Math.round(top+a*h);y<top+b*h;y++){g.fillRect(x,y,1,1);if((y*5+x0*3)%4===0)x+=k;else if((y*3+x0)%7===0)x-=k}}g.restore()};
/* (a gate's painted parts. banner: the holder's, his realm's device on it, hung at x, y. arch: a gatehouse's, cut through its
   picture at x, y, [wide, high]: a hole, its rim dark; bars: its portcullis this far down (px; 0: none). dark: a passage's on
   the ground, w by h px, a0 deep in to a1 at its near end) */
/* (its towers of eight sides, walked through at the walk's height (world/mapplan.js MapPlan#widen: where they stand; the owner's
   boards, 2026-12-07, "Diagonal curtain", "Corner tower" and "End tower"), a stone wall's that stands there (skip: tiles brought
   down): at each end of a long cut corner (oct, ends), where it turns into a straight wall, a door onto each walk; at its middle
   on one SETTLE_ART.octa.mid half tiles deep or more, the walk through it; at a wall's end (caps), one door onto its walk.
   [{i: its name, kind: 'turn' | 'mid' | 'end', d: its corner, row: its wall's, x, y: its middle (plan px), a: its sides'
   distance from it, ways: the walks' ways out of it ([x, y]), doors: their sides (of its eight, 0 south-east, clockwise: 1
   south, 2 south-west), dir: its first walk's way (length 1)}]) */
DefenceArt.octas=(L,skip)=>{const X=SETTLE_ART.octa,T=TILE,W=L.S,D=L.def,out=[];if(!X||!L.diags)return out;
  const up=j=>j>=0&&!!L.ring[j]&&!(skip&&skip.has(j)),side=(x,y)=>(Math.round(Math.atan2(y,x)/(Math.PI/4))+15)%8,
    add=(i,kind,d,row,x,y,ways)=>{if((row.lv||0)<2||row.mat==='stakes')return;const n=Math.hypot(...ways[0]);out.push({i,kind,d,row,x,y,a:X.r,ways,doors:ways.map(w=>side(...w)),dir:[ways[0][0]/n,ways[0][1]/n]})};
  L.diags.forEach((d,n)=>{if(!d.oct)return;const r=DefenceArt.rowOf(D,d,W),c=d.c,m=(c-1)>>1,cell=(u,v)=>MapPlan.cell(d,u,v,W),{sx,sy}=d;
    // (a curve's: its walk runs straight on through the tower at each end; its middle one on its ring)
    const by=d.arc?0:1;
    if((d.ends||[])[0]&&up(cell(c,-1))&&up(cell(c-1,-1)))add('t'+n+'a','turn',d,r,(d.x+sx*c)*T,(d.y-sy)*T,[[sx,0],[-sx,by*sy]]);
    if((d.ends||[])[1]&&up(cell(-1,c))&&up(cell(-1,c-1)))add('t'+n+'b','turn',d,r,(d.x-sx)*T,(d.y+sy*c)*T,[[0,sy],[by*sx,-sy]]);
    // (its ways the two of its sides nearest its ring's own way there)
    if(d.arc)MapPlan.mids(c).forEach((a,j)=>{const [x,y]=MapPlan.turnAt(d,a,(c+1)*T),k=Math.round(a/(Math.PI/4))*Math.PI/4,w=[Math.round(Math.sin(k)*2)&&sx,Math.round(Math.cos(k)*2)&&-sy];
      const h=Math.floor(y/T)*W+Math.floor(x/T);if(up(h)&&!(L.block&&L.block[h]))add('m'+n+(j?'b':''),'mid',d,r,x,y,[w,w.map(v=>-v)])});
    else if(c>=X.mid&&up(cell(m,c-1-m))&&up(cell(m,c-2-m))){const h=(c-1)*T/2;add('m'+n,'mid',d,r,d.x*T+sx*h,d.y*T+sy*h,[[sx,-sy],[-sx,sy]])}});
  (L.caps||[]).forEach((q,n)=>{if(up(q.y*W+q.x))add('e'+n,'end',null,D.wallRow(D.at(q.x,q.y)||{k:'tower'}),((q.x&~1)+1)*T,((q.y&~1)+1)*T,[q.dir])});
  return out};
// (is plan point (x, y) within tower o's eight sides, k px in)
DefenceArt.inOcta=(o,x,y,k=0)=>{const u=Math.abs(x-o.x),v=Math.abs(y-o.y),a=o.a-k;return u<=a&&v<=a&&u+v<=a*Math.SQRT2};
// (a side of tower o's seen toward you: south-east, south, south-west)
DefenceArt.seen=k=>k>=0&&k<=2;
// (its doorway in side k, toward you: each column of the opening, x from its middle, top and bottom its rows over its middle's ground row, px)
DefenceArt.octaDoor=(o,k)=>{const X=SETTLE_ART.octa,a=o.a,rho=a/Math.cos(Math.PI/8),V=k=>{const t=Math.PI/8+k*Math.PI/4;return[rho*Math.cos(t),rho*Math.sin(t)]},A=V(k),B=V(k+1),[w,h]=SETTLE_ART.door.size,z=o.row.z,
    xm=Math.round((A[0]+B[0])/2),R=w/2,out=[],r=([u,v])=>[Math.round(u),Math.round(2*v)/2],P=r(A),Q=r(B);
  // (each column's sill on its side's foot as the model draws it (its corners a px across, half a px deep), at the column's middle: D9)
  for(let i=0;i<w;i++){const x=xm-(w>>1)+i,yf=Math.floor(P[1]+(x+.5-P[0])/(Q[0]-P[0])*(Q[1]-P[1])+.5),d=i+.5-R,top=Math.round(h-R+Math.sqrt(Math.max(0,R*R-d*d)));out.push({x,top:yf-z-top,bot:yf-z})}
  return out};
// (where tower o's stores stand, clear of the walks through it: two of its sides' ways, the one farthest from them first ([x, y], length 1))
DefenceArt.pockets=o=>{const X=SETTLE_ART.octa,dir=k=>{const t=(k+1)*Math.PI/4;return[Math.cos(t),Math.sin(t)]},W=o.doors.map(dir),
    far=k=>{const [px,py]=dir(k).map(v=>v*X.pocket);return Math.min(...W.map(([wx,wy])=>{const t=Math.max(0,px*wx+py*wy);return Math.hypot(px-t*wx,py-t*wy)}))+(DefenceArt.seen(k)?0:.01)};
  const ks=[0,1,2,3,4,5,6,7].sort((p,q)=>far(q)-far(p)||p-q),k1=ks[0],k2=ks.find(k=>Math.min((k-k1+8)%8,(k1-k+8)%8)>=3);return[dir(k1),dir(k2==null?ks[1]:k2)]};
/* (tower o's model, in plan px about its middle. whole: its body as high as its wall's towers (its wall's z and over), a parapet
   round its top, a merlon over each corner and a crenel at each side's middle; each doorway toward you a hole through it (hole)
   in a frame of stone, its two leaves open within; the holder's banner on its south side (one beside it, a doorway there). back:
   the same cut at its walk's height, its floor and its walls behind SETTLE_ART.octa.cut high but at its doorways, its stores
   clear of the walks: crates, a barrel and a table with its lamp in one pocket, a rack of spears and the stair down in the other
   (the board's "Wall-walk level"). front: its walls before it as high, from the ground, under a doorway the wall only. Kept by its look) */
DefenceArt.octa=(o,env,wall,top,cm,mode,col,dev)=>{const X=SETTLE_ART.octa,r=o.row,a=o.a,c8=Math.cos(Math.PI/8),rho=a/c8,ri=rho-(r.thick||2)/c8,ph=r.para||2,mh=r.crown[1],z=r.z,H=z+(r.over||0),zc=z+X.cut,
    ds=o.doors,key=(DefenceArt.models?'3:O':'O')+[r.key,wall,env,a,mode,ds.join(''),col||'',dev||''].join(),K=DefenceArt.kept;if(K.has(key))return K.get(key);
  const V=(k,q)=>{const t=Math.PI/8+k*Math.PI/4;return[q*Math.cos(t),q*Math.sin(t)]},lerp=(P,Q,t)=>[P[0]+(Q[0]-P[0])*t,P[1]+(Q[1]-P[1])*t],DRs=ds.filter(DefenceArt.seen).map(k=>DefenceArt.octaDoor(o,k)),S=SETTLE_ART.door,[dw]=S.size,F=S.frame,
    [pa,pb]=DefenceArt.pockets(o),P=(u,s,t)=>[(u[0]*s-u[1]*t)*a,(u[1]*s+u[0]*t)*a],bs=[1,0,2].find(k=>!ds.includes(k));
  const paint=(g,ox,oy)=>{
    if(mode==='whole'){for(const DR of DRs){for(const q of [...DR.map(q=>({...q,x:q.x-F})).slice(0,F),...DR,...DR.map(q=>({...q,x:q.x+F})).slice(-F)])rect(g,S.stone[1],ox+q.x,oy+q.top-F,1,q.bot-q.top+F);
        DR.forEach((q,i)=>{rect(g,S.stone[0],ox+q.x,oy+q.top-F,1,1);rect(g,i<2||i>=dw-2?(i%2?S.wood[0]:S.wood[1]):'#17151c',ox+q.x,oy+q.top,1,q.bot-q.top)})}
      if(col&&bs!=null){const t=(bs+1)*Math.PI/4;DefenceArt.banner(g,Math.round(ox+a*Math.cos(t)-4),Math.round(oy+a*Math.sin(t)-H+6),col,dev)}}
    if(mode==='back'){const at=(p,dz)=>[Math.round(ox+p[0]),Math.round(oy+p[1]-z-dz)];
      const [sx,sy]=at(P(pb,X.pocket,.2),0);rect(g,'#2a2630',sx-4,sy-3,8,7);for(let k=0;k<3;k++)rect(g,k%2?'#6e6860':'#8a847a',sx-3,sy-2+2*k,6,1);
      const [kx,ky]=at(P(pb,X.pocket,-.3),8);for(let k=0;k<3;k++){rect(g,'#c8ccd4',kx-2+2*k,ky-2,1,2);rect(g,'#8a8f9a',kx-2+2*k,ky,1,1)}
      const [lx,ly]=at(P(pa,X.pocket,-.3),4);rect(g,'rgba(255,200,90,.35)',lx-2,ly-4,5,5);rect(g,'#f4c84e',lx,ly-2,1,2)}};
  const R=DefenceArt.raw(16*Math.ceil((2*rho+H+ph+mh+24)/16),env,wall,top,(box,parts)=>{
    const pr=(name,pts,z0,z1,x)=>parts.push(Object.assign({k:'prism',name,pts:pts.map(([u,v])=>[u,2*v]),z:[z0,z1],wall,top:true,topMat:top},x)),
      side=(k,z0,z1,x,t0=0,t1=1)=>{const A=V(k,rho),B=V(k+1,rho),C=V(k,ri),E=V(k+1,ri);pr('ow',[lerp(A,B,t0),lerp(A,B,t1),lerp(C,E,t1),lerp(C,E,t0)],z0,z1,x)},ring=[0,1,2,3,4,5,6,7].map(k=>V(k,rho));
    if(mode==='whole'){pr('ob',ring,0,H);if(DefenceArt.models&&!DefenceArt.wooden(wall))for(const h of [z,H])pr('oj',ring.map(([u,v])=>[u*(1+1.2/rho),v*(1+1.2/rho)]),h-2,h);for(let k=0;k<8;k++){side(k,H,H+ph,{topShade:SETTLE_ART.gap,...cm});side(k,H+ph,H+ph+mh,cm,0,1/3);side(k,H+ph,H+ph+mh,cm,2/3,1);
      if(r.merlon&&DefenceArt.models){const A=V(k,rho),B=V(k+1,rho),C=V(k,ri),E=V(k+1,ri);for(const [t0,t1] of [[0,1/3],[2/3,1]])DefenceArt.tipOf(box.taper,r.merlon,'ow',[lerp(A,B,t0),lerp(A,B,t1),lerp(C,E,t1),lerp(C,E,t0)],H+ph+mh,cm)}}return}
    if(mode==='front'){for(const k of [0,1,2])side(k,0,ds.includes(k)?z:zc);return}
    pr('ob',ring,0,z);for(const k of [3,4,5,6,7])if(!ds.includes(k))side(k,z,zc);
    const bx=(name,p,hw,hh,z0,z1,mat)=>box(name,p[0]-hw,p[0]+hw,p[1]-hh,p[1]+hh,z0,z1,{wall:mat,topMat:mat}),A=P(pa,X.pocket,.25);
    bx('crate',A,3,3,z,z+5,'plank');bx('crate',[A[0]+1,A[1]-1],2,2,z+5,z+8,'plank');bx('barrel',P(pa,X.pocket,0),2,2,z,z+5,'log');bx('table',P(pa,X.pocket,-.3),3,2,z,z+4,'plank');bx('rack',P(pb,X.pocket,-.3),3,1,z,z+8,'log')},paint);
  if(mode==='whole'&&DefenceArt.models)R.detail=Portal3D.octagon(o);
  let m=DefenceArt.cut(R,null,null);
  // (each doorway toward you a hole through it but its leaves: whoever stands in the way through it is seen there)
  if(m&&mode==='whole'&&DRs.length){const im=m.img,dx=m.dx,dy=m.dy;m={...m,img:mkc(im.width,im.height,g=>{g.drawImage(im,0,0);for(const DR of DRs)DR.forEach((q,i)=>{if(i>=2&&i<dw-2)g.clearRect(q.x-dx,q.top-dy,1,q.bot-q.top)})}),holes:DRs}}
  K.set(key,m);return m};
/* ---- tower doors: the rules (the owner, 2026-12-09: "The door still incorrect, the door should connected to the path or
   battlements. Design and make rules so that the generation always follow this rule"; doc/FORTIFICATIONS_DESIGN.md §7, "Tower
   doors: the rules"). Every door is placed here and only here, each with what reaches it:
   D1 a door only where a way reaches it: to 'walk', its wall's walk at its height; to 'ground', the holding's ground at its foot.
   D2 a walk door's sill on walk floor joined to the walk, none of its parapet between: its landing's, or its wall's own walk.
   D3 only on a face you see (its front, its south-east and south-west cuts, a bay's back): a walk met on a side you do not see
      has none there.
   D4 a walk come in from the east or west: its corner a bay over the walk's height only (D9), whole under it, its top a landing
      of the walk's floor the walk runs on into, its wall's south parapet run round it; its door on the bay's back, the floor
      before its whole opening clear of the parapet's foot.
   D5 its front: where its wall runs on south, a walk door centred on that walk (none under a banner); where it looks into the holding, a door at its
      foot, if the ground before it is open and joined to the gates' ways in; toward the country none.
   D10 (the owner, 2026-12-11: "south tower should not have door frame facing outside or to camera it's ok to have no door frame
      sprite there. Imagine that it can be access by the side and the back which is completely out of camera sight") blind: a
      tower whose front looks on the country (its wall not run on south) has no door on its front: no landing, none on a
      lookout's hut (SETTLE_ART.door.blind); its doors stand on its sides and back. But a cut toward a cut corner's wall keeps
      its door (J1; the owner, 2026-12-11: "if it's south tower but the tower facing south east and south west with this angle
      upward it should have a door frame right?"): that wall's walk comes up to it on that face, in sight.
   D6 a drum: the same landing, if a whole door fits over its floor (none does at today's sizes: the floor between a drum and
      its corner is at most 0.41 of its radius deep); D7 an octa's doors where its walks go through (DefenceArt.octas).
   D8 every door the octa's size, its frame's look by culture (doorLook), none under a banner.
   D9 (the owner, 2026-12-09: "Make sure the angle of door and path is correct") a door's face square to the way at its sill:
      across it (the way runs out along its normal: its front's walk, the ground, a cut corner's walk into its cut, an octa's)
      or along it (its sill on the way's edge, the floor before it out to a parapet as straight as its sill: a landing's bay,
      a lookout's hut), never at 45 deg; so a landing is a bay cut square, back to its walk's north edge, its door on its back.
      Drawn on its face: each column's sill the row under its face's foot as the model draws it (sill; octaDoor), nothing of
      the tower before its frame (under a roof or a jutting deck the tower raised as far as its face stands back).
   ---- joins: the rules (the owner, 2026-12-09: "Now recheck the wall and battlement placement whether they are correctly place
   and align with tower especially the diagonal ones"; §7 "Joins: the rules"), where a cut corner's wall ends with no octa:
   J1 a square tower on its joint has its corner toward it cut a tile each way from foot to top, the cut's ends on the corner's
      outer and inner faces; a walk east or west is a straight wall's only, not the corner's (zone): no landing or band for it;
      a door on that cut if seen and it fits over the corner's floor.
   J2 the corner's strips leave out what stands within a tower's body (the constructor's tws). J3 no stepped base: J1's cut as
      deep under the walk as over it; under every landing (2026-12-09: "Below a cut or landing, a tower's lower body is one
      flat face in each direction, its logs or courses running unbroken. Nothing reads as stairs") its base one face at its
      front, its body's courses in step with it (engine/defmodels.js body2), and its wall's picture ends at its face, its own
      outer column (solid), not drawn over the base's end. J4, J5 the plan's (MapPlan#widen): its towers centred on its
      joints, its walks as high.
   ---- */
/* (a tower as drawn: c a tower of DefenceArt's (tw); ring, gate its plan's; X: {out, rowAt, reach} the constructor's (a tile
   toward the country; a wall tile's row; a tile of open ground joined to a gate's way in). drawn: none south of an east or west
   gate; ban: the holder's banner on its front, one beside a north or south gate; ways: {E, W: [y0, y1]} a walk of its wall's
   coming in from that side (no gate's, no cut corner's); joins: the cut corners whose wall ends at it (J1); land: {W, E: {k,
   d, kind, pt, ph, r, clear}} its landings (D4, D9: k and d its bay's width and depth, kind its
   wall's south parapet ('para') or rail, pt and ph its thickness and height, r its wall's row, clear: no merlon there); cut,
   low: [west, east, north-west, north-east] its corners cut over its walk's height and under it (SETTLE_ART.door.cut px of its
   wall's walk into each front one but at a landing, square there; a tile each way toward a cut corner's wall, J1); bay: [west,
   east] its landings' bays, [k, d] or 0 (engine/defmodels.js PX.DEFENCE.pieces); hut: a lookout's
   hut's front; doors: [{side, to, z: its sill's height, x0: its opening's first column, foot(x): its face's ground row at
   column x (tower px; null: none there), land, diag: a cut corner's (J1), band: the walk before it in its
   picture ([x0, x1, y0]), tile: the ground before it ([x, y])}]; miss: the walks with no door, and why ('N', 'drum', 'room',
   'edge', 'hut', 'out': D10); blind: its front on the country (D10); z: raised where it must be so its doors' frames stand under its top (its look's head, PX.DEFENCE.body), z0 its
   own (its shadow's); v: its doors' look (DefenceArt.doorLook), by a hash of its tile, never Math.random; solid(x, y): is plan
   point (x, y) within it (its footprint under its walk: the walls' tiles leave it out of their pictures; a px in from its
   faces, but to its outer column on a landing's side, J3)) */
DefenceArt.fit=(c,L,ring,gate,S,X)=>{const q=c.q,T=TILE,DR=SETTLE_ART.door,[dw,dh]=DR.size,F=DR.frame,n=c.T/T,P=c.T,w=c.wall,wz=w.z,g=c.out,B=PX.DEFENCE.body[c.row.look]||{},walk=(w.lv||0)>=1,
    sy=c.y+n,cols=[...Array(n).keys()],x0=-g,x1=P+g,y1=P+g,/* (a cut corner's wall is no way straight on (J1); a curved one's two ends, a tile each, run straight) */dz=(x,y)=>{const d=L.zone&&L.diags[L.zone[y*L.S+x]-1];return !!d&&!(d.arc&&Math.max(d.sx>0?x-d.x:d.x-1-x,d.sy>0?y-d.y:d.y-1-y)>=d.c-2)},way=(x,y)=>ring(x,y)&&!gate(x,y)&&!dz(x,y);
  c.blind=DR.blind!==false&&cols.some(j=>X.out(c.x+j,sy))&&!cols.some(j=>way(c.x+j,sy));c.drawn=!Defences.gateEnd(L,q);c.ban=!!c.row.banner&&!!q.gate&&L.gates.some(e=>(e.side==='N'||e.side==='S')&&q.x>=e.x-1&&q.x<=e.x+e.w&&q.y>=e.y&&q.y<e.y+e.h);
  /* (dx, dy, the 3D view's: a main gate's tower stands back from its way by as far as it stands out of its wall, so the arch between
     the two is as wide as its tile (data/defences.js arch); its plan's half tiles, its doors and its walks as they are) */
  c.dx=c.dy=0;if(DefenceArt.models&&q.gate)for(const e of L.gates){if(e.postern)continue;const ns=e.side==='N'||e.side==='S',v=ns?q.y>=e.y-1&&q.y<=e.y+e.h:q.x>=e.x-1&&q.x<=e.x+e.w;if(!v)continue;
    if(ns)c.dx=c.x+n===e.x?-g:c.x===e.x+e.w?g:c.dx;else c.dy=c.y+n===e.y?-g:c.y===e.y+e.h?g:c.dy}
  // (back: a half tower's open back (its row's open), the way into its castle, away from the country on its sides, by 45 degrees)
  if(c.row.open){let ox=0,oy=0;for(const j of cols){oy+=X.out(c.x+j,sy)-X.out(c.x+j,c.y-1);ox+=X.out(c.x+n,c.y+j)-X.out(c.x-1,c.y+j)}
    // (on a curve, wall on every side of it: by its corner)
    if(!ox&&!oy){const d=(L.diags||[]).find(d=>{const u=d.sx>0?c.x-d.x:d.x-1-c.x,v=d.sy>0?c.y-d.y:d.y-1-c.y;return d.arc&&u>=-2&&v>=-2&&u<d.c&&v<d.c});if(d){ox=-d.sx;oy=-d.sy}}
    if(ox||oy)c.back=Math.round(Math.atan2(-oy,-ox)/(Math.PI/4))*(Math.PI/4)}
  const k0=g+Math.max(0,Math.min(DR.cut,Math.floor((P-dw-2*F)/2)));c.ways={};c.land={};c.doors=[];c.miss=[];
  if(walk)for(const [k,x] of [['E',c.x+n],['W',c.x-1]]){const js=cols.filter(j=>way(x,c.y+j));if(js.length)c.ways[k]=[js[0]*T,(js[js.length-1]+1)*T]}
  if(walk&&cols.some(j=>way(c.x+j,c.y-1)))c.miss.push('N');
  /* (J1: the cut corners whose wall ends at it, with no octa there (world/mapplan.js MapPlan#widen: their towers stand on their
     joints): each {d, ci: its corner toward it, 0 south-west, 1 south-east, 2 north-west, 3 north-east}; that corner cut a tile
     along each side from its foot to its top, the wall aslant flush into it (its faces meet the cut's two ends)) */
  const jn=c.joins=[];if(n===2&&!B.round&&!B.inset)for(const d of L.diags||[])for(const e of [0,1]){if(d.arc||(d.ends||[])[e])continue;const u=d.sx>0?c.x-d.x:d.x-2-c.x,v=d.sy>0?c.y-d.y:d.y-2-c.y,[a,b]=e?[v,u]:[u,v];
    if(a===d.c-1&&b===-2){const dx=e?d.sx:-d.sx,dy=e?-d.sy:d.sy;jn.push({d,e,ci:(dy>0?0:2)+(dx>0?1:0)})}}
  const fix=[0,1,2,3].map(i=>jn.some(j=>j.ci===i)?T:null);
  // (a wall column x's south edge at its last row: its parapet toward the country, its rail toward the holding, none where it runs on)
  const rim=x=>{if(!ring(x,sy-1))return null;const r=X.rowAt(x,sy-1);return X.out(x,sy)?{kind:'para',pt:r.thick||2,ph:r.para||2,r}:!ring(x,sy)&&L.inside(x,sy)&&r.kerb?{kind:'rail',pt:2,ph:r.kerb,r}:null};
  /* (D5: its wall run on south: its walk's floor between its parapets (wlo..whi); its door's first column, its middle (sw), or
     the nearest to it with its opening over that floor and on its front cut k (sAt)) */
  const sj=walk&&!c.ban?cols.filter(j=>way(c.x+j,sy)):[],ed=x=>X.out(x,sy)?X.rowAt(c.x+sj[0],sy).thick||2:!ring(x,sy)&&L.inside(x,sy)?2:0,
    wlo=sj.length?sj[0]*T+ed(c.x+sj[0]-1):0,whi=sj.length?(sj[sj.length-1]+1)*T-ed(c.x+sj[sj.length-1]+1):0,sw=sj.length?Math.round((wlo+whi)/2-dw/2):null,
    sAt=k=>{if(sw==null)return null;const a=Math.max(wlo,x0+k[0]+(k[0]?F:0)),b=Math.min(whi,x1-k[1]-(k[1]?F:0))-dw;return a<=b?Math.min(b,Math.max(a,sw)):null};
  const ground=!c.ban&&cols.every(j=>L.inside(c.x+j,sy)&&X.reach(c.x+j,sy)),gx=P/2-dw/2;
  if(B.round){for(const s of Object.keys(c.ways))c.miss.push('drum');c.cut=c.low=[0,0];
    const r=P/2+g,m=P/2,foot=x=>{const u=x+.5-m;return Math.abs(u)<r-.5?m+Math.sqrt(r*r-u*u):null},on=a=>[...Array(dw).keys()].every(i=>foot(a+i)!=null);
    if(sw!=null&&on(sw))c.doors.push({side:'S',to:'walk',z:wz,x0:sw,foot,band:[sw-F-1,sw+dw+F+1,Math.floor(Math.min(...[...Array(dw).keys()].map(i=>foot(sw+i))))-1]});else if(ground&&on(gx))c.doors.push({side:'S',to:'ground',z:0,x0:gx,foot,tile:[c.x,sy]})}
  else if(B.inset){c.cut=c.low=[0,0];for(const s of Object.keys(c.ways))c.miss.push(s==='W'||s==='E'?'hut':s);
    // (a lookout: its hut on its walk, its front back from its wall's south parapet (or over its wall run on south), its door there)
    const e=rim(c.x),hy=e&&Object.keys(c.ways).length?P-e.pt-e.ph-2:sw!=null?y1-B.inset:null,a=sw!=null?sw:gx;
    if(walk&&hy!=null){c.hut=hy;c.miss=c.miss.filter(k=>k!=='hut');if(c.blind)c.miss.push('out');else c.doors.push({side:'S',to:'walk',z:wz,x0:a,foot:x=>x>=x0+B.inset&&x<x1-B.inset?hy:null,hut:true})}}
  else{const want={};
    /* (D4, D9: a landing where a walk comes in from the east or west: its corner a bay cut square over the walk's height, bw wide
       (a door's frame and 2 px each side) and d deep, back to the walk's north edge (its parapet's or rail's inner face; half the
       tower at most), so the walk runs on into it, its north edge the bay's back, its door there; the walk into it at least 4 px
       wide, the floor before the door's opening clear of its parapet's foot (ph + 2 px); none on a cut toward a cut corner's wall) */
    const bw=dw+2*F+2,nrim=(x,y)=>ring(x,y)?0:X.out(x,y)?X.rowAt(x,y+1).thick||2:L.inside(x,y)&&X.rowAt(x,y+1).kerb?2:0;
    for(const s of Object.keys(c.ways)){const xs=s==='W'?c.x-1:c.x+n,e=rim(xs),y=c.ways[s];if(c.blind){c.miss.push('out');continue}if(!e||y[1]<P||fix[s==='W'?0:1]!=null){c.miss.push('edge');continue}
      const d=Math.min(P/2+g,y1-y[0]-nrim(xs,c.y+y[0]/T-1));if(d-e.pt<e.ph+2||d-g-e.pt<4){c.miss.push('edge');continue}want[s]={...e,k:bw,d}}
    // (room on its front over the walk: 2 px at least, a banner's width under a banner, the opening of a door on its walk there)
    const s0=sAt([fix[0]??k0,fix[1]??k0]),fits=(a,b)=>{const lo=x0+a,hi=x1-b;return hi-lo>=2&&(!c.ban||lo<=P/2-5&&hi>=P/2+5)&&(s0==null||sAt([a,b])!=null)},kk=(s,on)=>fix[s==='W'?0:1]??(on&&want[s]?want[s].k:k0),ws=Object.keys(want);
    let pick=fits(kk('W',1),kk('E',1))?ws:ws.filter(s=>fits(kk('W',s==='W'),kk('E',s==='E'))).sort((a,b)=>want[a].k-want[b].k||(a==='W'?-1:1)).slice(0,1);
    for(const s of ws)if(!pick.includes(s))c.miss.push('room');for(const s of pick)c.land[s]=want[s];
    c.cut=[c.land.W?0:kk('W'),c.land.E?0:kk('E'),fix[2]||0,fix[3]||0];c.low=[fix[0]??(c.land.W?0:k0),fix[1]??(c.land.E?0:k0),fix[2]||0,fix[3]||0];
    if(pick.length)c.bay=['W','E'].map(s=>c.land[s]?[bw,c.land[s].d]:0);const ck=[c.land.W?bw:c.cut[0],c.land.E?bw:c.cut[1]];
    const outline=k=>x=>{const u=x+.5;return u<x0||u>x1?null:y1-Math.max(0,x0+k[0]-u,u-(x1-k[1]))};
    // (D9: its door on its bay's back, in the middle, square to the walk's floor before it and its parapet)
    for(const s of pick){const l=c.land[s],b0=s==='W'?x0:x1-bw,a=b0+(bw-dw)/2,yb=y1-l.d;l.clear=[a-F,a+dw+F];c.doors.push({side:s,to:'walk',z:wz,x0:a,foot:x=>x>=b0&&x<b0+bw?yb:null,land:l})}
    /* (J1: on its cut toward a cut corner's wall, seen (south-west, south-east), a door over that wall's walk if its whole opening
       stands over its floor, clear of its parapet (across: a north corner's on the cut's end on the tower's side, a south one's
       on its end on the front) and of its rail; its frame within the cut) */
    for(const j of jn){if(!walk)continue;if(j.ci>1){c.miss.push('N');continue}const r=DefenceArt.rowOf(L.def,j.d,L.S),q=DefenceArt.across(r)/2,ki=r.kerb?(r.rail?1.5:1):0,m=(q+T-ki)/2,
        t=j.d.k<2?m:T-m,a=Math.max(F,Math.min(T-F-dw,Math.round(t-dw/2))),lo=j.d.k<2?a:T-a-dw;
      if(c.ban||lo<q||lo+dw>T-ki){c.miss.push('room');continue}c.doors.push({side:j.ci?'E':'W',to:'walk',z:wz,x0:j.ci?x1-a-dw:x0+a,foot:outline(c.cut),diag:j.d.k})}
    // (D5: its front, on its walk; else at its foot, its face whole there and high enough under its walk or over it)
    const on=(k,a,f=0)=>x0+k[0]<=a-f&&a+dw+f<=x1-k[1],sa=sAt(ck);
    if(sw!=null){if(sa!=null)c.doors.push({side:'S',to:'walk',z:wz,x0:sa,foot:outline(c.cut),band:[sa-F-1,sa+dw+F+1,y1-1]})}
    else if(ground&&on(c.low,gx)&&(wz>=dh+F+2||on(ck,gx,F)))c.doors.push({side:'S',to:'ground',z:0,x0:gx,foot:outline(c.low),tile:[c.x,sy]})}
  // (a walk door's frame under its top (its look's head), and under a roof as far again as its frame's face stands back from the front, so its eaves stand over it: D9)
  c.z0=c.z;for(const d of c.doors)if(d.to==='walk'){const back=d.hut?y1+1-c.hut:c.row.roof?Math.max(...[...Array(dw+2*F).keys()].map(i=>d.foot(d.x0+i-F)).filter(f=>f!=null).map(f=>y1-f)):0;c.z=Math.max(c.z,wz+dh+F+(B.head||0)+(B.jut||0)*(d.foot(d.x0)===d.foot(d.x0+dw-1)?1:2)+1+back)}
  const h=k=>hs(q.x,q.y,(S.seed|0)+91+k);c.v=c.doors.length?DefenceArt.doorLook(S.cul,!!DefenceArt.timber[c.mat],h):null;
  const lo=c.low,r=P/2+g-1,d=B.inset||0,nw=lo[2]||0,ne=lo[3]||0;
  c.solid=B.round?(x,y)=>{const u=x-c.x*T-P/2,v=y-c.y*T-P/2;return u*u+v*v<r*r}:d?(x,y,z)=>{const u=x-c.x*T,v=y-c.y*T;return !!c.hut&&z>=wz&&u>x0+d&&u<x1-d&&v>x0+d&&v<c.hut}
    :(x,y)=>{const u=x-c.x*T,v=y-c.y*T;return (c.land.W?u>=x0:u>x0+1)&&(c.land.E?u<x1:u<x1-1)&&v>x0+1&&v<y1-1&&(!lo[0]||u-x0-(v-y1+lo[0])>.75)&&(!lo[1]||x1-u-(v-y1+lo[1])>.75)&&(!nw||u-x0+v-x0-nw>.75)&&(!ne||x1-u+v-x0-ne>.75)};
  return c};
/* (a tower's doors' look, by its culture and its hash h(k) (SETTLE_ART.door): its frame (timber: a timber tower's, of logs), its
   leaves' state, its touches. {key, arch, stone, lintel, rune, keyst, timber, state, studs, grille, lamp, step}) */
DefenceArt.doorLook=(cul,timber,h)=>{const X=SETTLE_ART.door,fs=timber?['timber']:X.frames[cul]||X.frames.vale,f=fs[Math.floor(h(0)*fs.length)%fs.length];let t=h(1),state='shut';
  for(const [k,p] of Object.entries(X.state)){state=k;if((t-=p)<0)break}
  const V={...X.looks[f],frame:f,state},tc=Object.keys(X.touch).filter((k,i)=>h(2+i)<X.touch[k]);for(const k of tc)V[k]=true;V.key=f+':'+state+':'+tc.join('.');return V};
/* (an opening's height over its sill at x from its middle (R its half width, h its height), by its frame's arch: round, a
   segment (flatter), pointed, flat under a lintel) */
DefenceArt.arches={round:(x,R,h)=>h-R+Math.sqrt(Math.max(0,R*R-x*x)),segment:(x,R,h)=>h-R/2+R/2*Math.sqrt(Math.max(0,1-x*x/(R*R))),
  pointed:(x,R,h)=>h-Math.SQRT2*R+Math.sqrt(Math.max(0,2.25*R*R-(Math.abs(x)+R/2)**2)),flat:(x,R,h)=>h};
DefenceArt.timber={log:1,stakes:1,plank:1,hewn:1,wattle:1,laidlog:1};
/* (a tower's door D (DefenceArt.fit) at its sill's height wz (D.z: its walk's, or 0 at its foot), on its picture at its plan's corner (ox, oy), V its look, I
   its model's faces by pixel: each column on its face's own foot (sill), so it lies along a cut aslant as the octa's do. Its frame (SETTLE_ART.door.frame px) round
   its opening (size) by its arch, lit over it, its edges deep; a lintel a px wider each side and a px deeper, rune-cut (Karn) or
   of logs (a timber tower's); a keystone; its sill under it, a step under that. In it: shut, its planks banded in iron (studs
   on them, a grille); one leaf open, the other dark with its open leaf edge on; both open, the dark between them. A lamp
   beside it, toward the tower's middle) */
/* (door D's column i (0 to its width: its opening; either side: its frame's) at its walk's height wz under an arch: {x, y: its sill's
   row (tower px), up: its opening's height over it (a frame's column: its nearest opening column's)}; null: off its face) */
DefenceArt.doorAt=(D,i,wz=D.z,arch)=>{const [w,h]=SETTLE_ART.door.size,R=w/2,f=D.foot(D.x0+i);return f==null?null:{x:D.x0+i,y:f-wz,up:Math.round(DefenceArt.arches[arch](Math.min(R-.5,Math.max(.5-R,i+.5-R)),R,h))}};
/* (door D's column i as drawn on its tower's picture at (ox, oy) (I: its model's faces by pixel, {fi, F, w}): its sill's row the
   one under its face's foot there (D9: a cut's foot half a px across rounds up, its floor's top drawn over the tie), on a face the
   model draws in facets (a drum's) that facet's own foot) */
DefenceArt.sill=(D,i,wz,arch,ox,oy,I)=>{const q=DefenceArt.doorAt(D,i,wz,arch);if(!q)return null;const x=Math.round(ox+q.x);let y=Math.ceil(oy+q.y-.5);
  if(I){const f=I.fi[(y-3)*I.w+x];if(f>=0&&I.F[f]&&I.F[f].round){let b=y-3;while(I.fi[(b+1)*I.w+x]===f)b++;if(Math.abs(b+1-y)===1)y=b+1}}
  return{x,y,up:q.up}};
DefenceArt.walkDoor=(g,ox,oy,D,wz,V,I)=>{const X=SETTLE_ART.door,[w,h]=X.size,F=X.frame,R=w/2,[l0,l1,l2]=V.stone,[d0,d1,d2]=X.wood,dark='#17151c',L=V.lintel?1:0;
  const at=i=>DefenceArt.sill(D,i,wz,V.arch,ox,oy,I);
  for(let i=-F-L;i<w+F+L;i++){const q=at(i);if(!q)continue;const t=q.y-q.up-F-L,post=i<0||i>=w;rect(g,post?l1:l0,q.x,t,1,q.y-t);rect(g,l0,q.x,t,1,F+L);
    if(i===-F-L||i===w+F+L-1)rect(g,l2,q.x,t,1,q.y-t);else rect(g,l2,q.x,t-1,1,1);if(V.rune&&i>=0&&i<w&&i%3===1)rect(g,V.rune,q.x,t+1,1,1);if(V.timber&&i%4===0)rect(g,l2,q.x,t+1,1,1)}
  if(V.keyst)for(const i of [R-1,R]){const q=at(i);if(q)rect(g,V.keyst,q.x,q.y-q.up-F-1,1,F+1)}
  for(let i=0;i<w;i++){const q=at(i);if(!q)continue;const t=q.y-q.up,open=V.state==='open'?i>=2&&i<w-2:V.state==='leaf'&&i>=R&&i<w-2,leaf=V.state==='open'?i<2||i>=w-2:V.state==='leaf'&&i>=w-2;
    if(open){rect(g,dark,q.x,t,1,q.y-t);rect(g,'#2c2830',q.x,q.y-1,1,1);continue}
    if(leaf){rect(g,i%2?d0:d1,q.x,t,1,q.y-t);continue}
    rect(g,i%3===2?d2:d1,q.x,t,1,q.y-t);rect(g,d0,q.x,q.y-1,1,1);for(const k of X.band){const y=q.y-h+Math.round(h*k);if(y>=t){rect(g,X.iron,q.x,y,1,1);if(V.studs&&i%2)rect(g,'#9a9aa6',q.x,y-1,1,1)}}
    if(i===w-3&&V.state==='shut')rect(g,X.iron,q.x,q.y-Math.round(h*.45),1,2);if(V.grille&&(i===R-1||i===R))rect(g,i===R?'#5a5a66':dark,q.x,q.y-h+4,1,3)}
  for(let i=-1-(V.step?2:0);i<w+1+(V.step?2:0);i++){const q=at(i);if(!q)continue;rect(g,l0,q.x,q.y,1,1);if(V.step){rect(g,l1,q.x,q.y+1,1,1);rect(g,'rgba(0,0,0,.3)',q.x,q.y+2,1,1)}else rect(g,'rgba(0,0,0,.3)',q.x,q.y+1,1,1)}
  if(V.lamp){const i=D.side==='E'?-F-L-3:w+F+L+1,q=at(i),p=at(i+1);if(q&&p){const y=q.y-h+1;rect(g,'rgba(255,200,90,.35)',q.x-1,y-1,4,5);rect(g,'#2a2630',q.x,y,2,1);rect(g,'#f4c84e',q.x,y+1,2,2)}}};
DefenceArt.banner=(g,x,y,col,dv)=>{const dev=BANNER_DEV[dv],ink=devInk(col).D,BR=PX.ramp(col);rect(g,'#2a2a30',x-1,y-1,9,1);rect(g,BR[1],x,y,7,12);rect(g,BR[0],x,y,1,12);rect(g,BR[2],x+6,y,1,12);rect(g,BR[1],x,y+12,2,2);rect(g,BR[2],x+5,y+12,2,2);
  if(dev&&dev.length===5)dev.forEach((r,j)=>[...r].forEach((ch,i)=>{if(ch!=='.')rect(g,ink[ch==='x'?1:0],x+1+i,y+3+j,1,1)}))};
DefenceArt.arched=(aw,sq)=>{const R=aw/2;return j=>!sq&&j<R?Math.round(R-Math.sqrt(R*R-(R-j)*(R-j))):0};
/* (sq: a timber gate's square opening under a lintel of logs (data/defences.js arch; 2026-12-07): no portcullis, its two doors
   of planks shut across it (bars past its teeth's 5: shut), open, out of sight) */
DefenceArt.arch=(q,x,y,[aw,ah,sq],bars)=>{const e=DefenceArt.arched(aw,sq),X=SETTLE_ART.door;for(let j=0;j<ah;j++)rect(q,'#17151c',x+e(j),y+j,aw-2*e(j),1);
  for(let j=1;j<ah;j++){const d=e(j-1)+1;q.clearRect(x+d,y+j,aw-2*d,1)}
  if(sq){rect(q,X.timber[1],x-2,y-3,aw+4,3);rect(q,X.timber[2],x-2,y-1,aw+4,1);if(bars>5){const [d0,d1,d2]=X.wood;rect(q,d1,x+1,y+1,aw-2,ah-1);for(let i=x+3;i<x+aw-2;i+=3)rect(q,d2,i,y+1,1,ah-1);rect(q,d0,x+(aw>>1),y+1,1,ah-1);for(const k of X.band)rect(q,X.iron,x+1,y+1+Math.round((ah-1)*k),aw-2,1)}return}
  if(bars){for(let i=3;i<aw-2;i+=4)rect(q,'#4a4a56',x+i,y+3,1,bars);for(let j=7;j<3+bars;j+=5)rect(q,'#5a5a66',x+3,y+j,aw-6,1)}};
/* (a holding's moat's bridges as drawn (world/mapplan.js MapPlan#ditch; the owner, 2026-12-10: "consider them as water"; its water
   is the map's own, world/townwalls.js TownWall.moats): each way's from its wall's outer face (MapPlan#faceOut), SETTLE_ART.moat
   over in under it, across its moat and bank px onto the land past it, as wide as its way (a postern's deck, a footbridge; a gate's road,
   a cart's; a tile more each tile more of it);
   its planks across its way, a rail each side, a post at each corner on the bank. A road's crossing within its water (span): a
   tile of deck along its road. Plan px; each a piece laid before what stands on it) */
const MoatArt={
  /* (its water's life on the map, as a lake's and more (gfx/worldart.js drawEnv: its glints are the sea's and the lakes' only; the
     owner, 2026-12-11: "Can you make moat have a effect like water? Right it looks like a blue things"): on each tile of a moat's
     water and its line's lip (world/townwalls.js TownWall.moats) not a lake's or a river's, glints sliding as a lake's and slow
     ripples, a lit crest over a darker trough, drifting and fading in and out; only on open water as drawn (drawnOpen: none on its
     ice, its bank or its wall's foot). Game px at cam, on drawEnv's layer 0; SETTLE_ART.moat.surf) */
  surf(cam,x0,y0,x1,y1,now,live){const M=TownWall.mo;if(!M)return;const A=M.at,S=SETTLE_ART.moat.surf,G=S.glint,R=S.rip,r=typeof sceneRes==='function'?sceneRes():1,k=1/r;
    for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++){const i=ty*MW+tx,m=A[i];if(m!==1&&m!==2||tiles[i]===T_WATER||!live(tx*TILE+8,ty*TILE+8))continue;const C=S.col[CLIMS[climate[i]]]||S.col.grass;
      for(let n=0;n<R.n;n++){const ph=(now*R.sp+hs(tx,ty,n+41))%1,a=Math.sin(ph*Math.PI);if(a<.2)continue;const L=(R.len[0]+Math.floor(hs(tx,ty,n+44)*(R.len[1]-R.len[0]+1)))*k,
        gx=tx*TILE+Math.floor(hs(tx,ty,n+47)*10)+Math.floor(ph*R.drift*r)*k,gy=ty*TILE+2+Math.floor(hs(tx,ty,n+50)*12);
        if(!drawnOpen(gx,gy)||!drawnOpen(gx+L,gy+k))continue;ctx.globalAlpha=a*R.a;ctx.fillStyle=C[0];ctx.fillRect(gx+k-cam.x,gy-cam.y,L-2*k,k);ctx.fillStyle=C[1];ctx.fillRect(gx-cam.x,gy+k-cam.y,L,k)}
      for(let n=0;n<G[0];n++){const ph=(now*G[3]+hs(tx,ty,n+31))%1,a=Math.sin(ph*Math.PI);if(a<.15)continue;const gx=tx*TILE+1+Math.floor(hs(tx,ty,n+34)*11)+Math.floor(ph*G[4]*r)*k,gy=ty*TILE+1+Math.floor(hs(tx,ty,n+37)*14);
        if(!drawnOpen(gx,gy)||!drawnOpen(gx+G[2]*k,gy))continue;ctx.globalAlpha=a*G[1];ctx.fillStyle=C[2];ctx.fillRect(gx-cam.x,gy-cam.y,G[2]*k,k)}}},
  bridges(L){const M=L.moat,X=SETTLE_ART.moat,T=TILE,N=2*T,out=[],P=X.plank,sp=new Set(M.span),wet=new Set(M.water.concat(M.fill));
    const deck=(x0,y0,x1,y1,ns)=>{const w=x1-x0,h=y1-y0;out.push({prop:true,px:x0,py:y0,y:y0-.5,part:'bridge',img:mkc(w+2,h+2,g=>{
      g.fillStyle='rgba(0,0,0,.25)';g.fillRect(2,2,w,h);g.fillStyle=P[0];g.fillRect(0,0,w,h);g.fillStyle=P[1];for(let q=3;q<(ns?h:w);q+=4)ns?g.fillRect(0,q,w,1):g.fillRect(q,0,1,h);
      g.fillStyle=P[2];ns?(g.fillRect(0,0,2,h),g.fillRect(w-2,0,2,h)):(g.fillRect(0,0,w,2),g.fillRect(0,h-2,w,2))})})};
    for(const q of M.ways){const ns=!q.dx,s=ns?1:MW,o=q.dx+q.dy*MW,[hx,hy]=L.spot(q.w),cx=hx*T+(ns?q.n*N/2:T),cy=hy*T+(ns?T:q.n*N/2),dw=(L.foot&&L.foot.has(q.w)?X.deck:X.road)+(q.n-1)*N;
      // (its wall's face: from its way's middle outward till it is out of the wall)
      let f=0;while(f<3*N&&L.faceOut(cx+q.dx*f,cy+q.dy*f)<=0)f++;
      const end=(ns?q.dy>0?hy*T+N:hy*T:q.dx>0?hx*T+N:hx*T)+(q.k*N+X.bank)*(q.dx+q.dy),a=(ns?cy:cx)+(f-X.over)*(q.dx+q.dy),lo=Math.min(a,end),hi=Math.max(a,end);
      if(ns)deck(Math.round(cx-dw/2),lo,Math.round(cx+dw/2),hi,true);else deck(lo,Math.round(cy-dw/2),hi,Math.round(cy+dw/2),false);
      const e=q.dx+q.dy>0?hi-3:lo,pp=ns?[[Math.round(cx-dw/2)-1,e],[Math.round(cx+dw/2)-2,e]]:[[e,Math.round(cy-dw/2)-1],[e,Math.round(cy+dw/2)-2]];
      for(const [x,y] of pp)out.push({prop:true,px:x,py:y,y:y+2.5,part:'bridge',img:mkc(3,3,g=>{g.fillStyle=X.post;g.fillRect(0,0,3,3)})})}
    // (a span: its deck from its middle to each side its road goes on, to another span or to the dry ground)
    const dry=u=>sp.has(u)||!wet.has(u)&&passable(tiles[u])&&L.side(u)>0,a=(N-X.deck)>>1,b=a+X.deck;
    for(const v of sp){const [hx,hy]=L.spot(v),x=hx*T,y=hy*T,on=[dry(v-MW),dry(v+1),dry(v+MW),dry(v-1)];
      if(on[0]||on[2])deck(x+a,on[0]?y-2:y+a,x+b,on[2]?y+N+2:y+b,true);if(on[1]||on[3])deck(on[3]?x-2:x+a,y+a,on[1]?x+N+2:x+b,y+b,false)}
    return out},
  /* (a dry ditch's earth (world/mapplan.js MapPlan#ditch dry: a hillfort's, doc/CASTLE_LINES_LEVELS_DESIGN.md §2.3), a piece a
     tile of it (under its bridges too), laid under all that stands: its floor, its far bank's face where the land is north of it
     (seen from the south, lit to deep down to its floor), its sides' where it is west or east, its near rim's light where it is
     south; stones on its floor. Its foot two tiles up: before its bank's pieces and its bridges' decks, still in its rows on the
     map (TownWall.art ty). Plan px; SETTLE_ART.moat.ditch) */
  ditch(L){const M=L.moat,X=SETTLE_ART.moat.ditch,T=TILE,N=2*T,at=new Set(M.water.concat(M.bridge,M.span)),out=[],[f0,f1,f2]=X.face,F=X.far,D=X.side,a=F/3|0;
    /* (a tile on a straight run of it whole; at a turn (a cut corner's steps) only the band its runs lie in out of its wall's outer
       face (MapPlan#faceOut, aslant at a cut corner), and so too the pockets between its steps (two of their sides on it): its corner
       runs aslant as its bank does, not in steps (the owner, 2026-12-12: "check some of the diagonal walls missing or incomplete").
       The band from its inmost row's middle to its outmost's, a cut of more tiles than one (a moat's left dry, 2026-12-28), and
       there a tile is whole only in those rows' own lines (flat): round a corner its outer edge runs aslant too, not in tiles' steps) */
    const has=v=>at.has(v),run=v=>has(v-MW)&&has(v+MW)||has(v-1)&&has(v+1),mid=v=>{const [hx,hy]=L.spot(v);return L.faceOut(hx*T+T,hy*T+T)},
      ds=[...at].filter(run).map(mid).sort((p,q)=>p-q),n=ds.length,i=n>>1,k=M.width>1?n/(2*M.width)|0:i,din=n?ds[k]:T,dout=n?ds[M.width>1?n-1-k:i]:T,lo=din-T,hi=dout+T,all=new Set(at),
      flat=v=>M.width<2||Math.abs(mid(v)-din)<2||Math.abs(mid(v)-dout)<2;
    for(const v of at)for(const u of [v-MW,v+MW,v-1,v+1])if(!all.has(u)&&[u-MW,u+MW,u-1,u+1].filter(has).length>=2)all.add(u);
    const mask=new Map(),of=v=>{let k=mask.get(v);if(k)return k;k=new Uint8Array(N*N);const [hx,hy]=L.spot(v),whole=has(v)&&run(v)&&flat(v);
        for(let y=0;y<N;y++)for(let x=0;x<N;x++){const d=whole?0:L.faceOut(hx*T+x+.5,hy*T+y+.5);k[y*N+x]=whole||d>lo&&d<=hi?1:0}mask.set(v,k);return k},
      dug=(px,py)=>{const v=L.tile(Math.floor(px/T),Math.floor(py/T));if(v<0||!all.has(v))return false;const [hx,hy]=L.spot(v);return of(v)[(py-hy*T)*N+px-hx*T]===1},
      edge=(px,py,dx,dy,n)=>{for(let j=1;j<=n;j++)if(!dug(px+dx*j,py+dy*j))return j;return 0};
    for(const v of all){const [hx,hy]=L.spot(v),x=hx*T,y=hy*T,tx=v%MW,ty=(v-tx)/MW,k=of(v);if(!k.some(b=>b))continue;
      out.push({prop:true,px:x,py:y,y:y-2*N,part:'ditch',img:mkc(N,N,g=>{for(let yy=0;yy<N;yy++)for(let xx=0;xx<N;xx++){if(!k[yy*N+xx])continue;const X0=x+xx,Y0=y+yy;
        let c=X.floor;const i=yy*N+xx;if(((i+Math.floor(hs(tx,ty,i)*X.specks[1]))%X.specks[1])===0)c=X.specks[0];
        if(edge(X0,Y0,-1,0,D))c=f0;if(edge(X0,Y0,1,0,D))c=f2;
        const n=edge(X0,Y0,0,-1,F+3);if(n)c=n>F?X.shade:n<=a?f0:n<=2*a?(n===a+1+(X0%3)&&(X0+5)%7<3?f2:f1):f2;
        const s=edge(X0,Y0,0,1,3);if(s)c=s<3?X.lip:f2;g.fillStyle=c;g.fillRect(xx,yy,1,1)}})})}
    return out},
  /* (the owner, 2026-12-11: "Can we make moat water a bit blend and cover a bit of wall and tower foundation?") its water up the
     foot of every face it meets, seen from the front: each column whose ground point at a face's foot is the moat's (the map's
     own water and its lip under the face, TownWall.moats; no bridge's, no gate's way) a few rows of its water over the face,
     fading up to its waterline, glints along it (SETTLE_ART.moat.lap); a face its wall's outer one (MapPlan#faceOut, a cut
     corner's aslant), a tower's front (its south corners cut as low, DefenceArt.fit) or an octa's. A piece per run of columns,
     after the faces it laps (its foot a px past theirs), with its frames (the owner, 2026-12-11: "Make the foundation cover by
     water moat a bit effect like the water tiles": its waterline a wave along the wall, glints sliding on it). Plan px; on the map
     only, where its moat is */
  laps(L,tw,octs,clim){const X=SETTLE_ART.moat.lap,T=TILE,M=L.moat;if(!X||typeof TownWall==='undefined')return[];const {at,lip}=TownWall.moats(),x0=L.ox*T,y0=L.oy*T,no=new Set(M.bridge.concat(M.span)),
      [r,g,b]=rgbOf(X.col[clim]||X.col.grass),[fr,fg,fb]=rgbOf(X.glint[0]),h=X.a.length;
    /* (a moat tile's px wet where the map paints it so: its nearest corner wet, as the painter's (gfx/tileground.js tgCorners:
       more than two of its four tiles water, a line's lip one where its moat is and none within; two by a coin, none on a road's
       band). Its whole tile was, so where its moat ends on the land the lap lay on grass (the owner, 2026-12-11: "no clipping")) */
    const cw=new Map(),corner=(cx,cy)=>{const key=cy*(MW+1)+cx;let w=cw.get(key);if(w!=null)return w;let n=0,mo=0,li=0,inn=0,rd=0;
        for(let q=-1;q<=0;q++)for(let p=-1;p<=0;p++){const i=Math.max(0,Math.min(MH-1,cy+q))*MW+Math.max(0,Math.min(MW-1,cx+p)),m=at[i];if(tiles[i]===T_WATER||m===1)n++;if(m===1)mo++;else if(m===2)li++;else if(m===3)inn++;else if(m===4)rd++}
        if(mo&&!inn)n+=li;w=n>2||n===2&&!rd&&hs(cx,cy,611)<.5;cw.set(key,w);return w};
    const wet=(x,y)=>{const gx=x0+x/2,gy=y0+y/2,tx=Math.floor(gx/T),ty=Math.floor(gy/T);if(tx<0||ty<0||tx>=MW||ty>=MH)return false;const v=ty*MW+tx,k=at[v];if(no.has(v)||L.gates.some(q=>x>=q.x*T&&x<(q.x+q.w)*T))return false;
        if(k===1)return corner(Math.round(gx/T),Math.round(gy/T));const l=k===2&&lip.get(v);return !!l&&l[(Math.floor(gy)-ty*T)*16+Math.floor(gx)-tx*T]===1},
      front=tw.filter(c=>c.drawn).map(c=>{const P=c.T,o=c.out,X0=c.x*T,Y0=c.y*T,R=P/2+o,k=c.low||[0,0];return(x,y)=>{const u=x-X0+.5,v=y-Y0;if(u<-o||u>P+o||v<-o)return false;
        if(PX.DEFENCE.body[c.row.look]&&PX.DEFENCE.body[c.row.look].round)return (u-P/2)**2+(v+.5-P/2)**2<R*R;return v<P+o-Math.max(0,k[0]-o-u,u-(P+o-k[1]))}}),
      solid=(x,y)=>L.faceOut(x+.5,y+.5)<=0||front.some(f=>f(x,y))||octs.some(o=>DefenceArt.inOcta(o,x+.5,y+.5)),foot=new Map();
    // (each column's foot: the first px south of a face, the moat's)
    for(const v of M.water.concat(M.fill,L.shut||[],L.open||[])){const [px,py]=L.spot(v);for(let x=px*T;x<px*T+2*T;x++)for(let y=py*T;y<py*T+2*T;y++)if(!foot.has(x)&&wet(x,y)&&!solid(x,y)&&solid(x,y-1))foot.set(x,y)}
    const xs=[...foot.keys()].sort((a,b)=>a-b),out=[];
    /* (a run's pictures, one a frame of its loop (frames, t its phase 0-1; the map shows the one for now: world/townwalls.js): each
       column from its foot's row (the face's outline there, so no hard line is left) up its rows, a tone deeper by a slow noise
       along it, its waterline a wave running along the wall (wave: [px a crest, px high]), its top row paler; glints on the
       waterline sliding along it and fading in and out as the water tiles' do (worldart.js drawEnv), one every so many px) */
    const [dr,dg,db]=rgbOf(X.deep),[ge,gs,ga]=X.glint.slice(1),[wl,wa]=X.wave,mix=(a,b,k)=>a+(b-a)*k,
      nz=x=>{const u=x/6,a=Math.floor(u),e=u-a;return hs(a,5,13)*(1-e)+hs(a+1,5,13)*e};
    for(let i=0;i<xs.length;){let j=i;while(j+1<xs.length&&xs[j+1]===xs[j]+1&&j-i<2*T)j++;const run=xs.slice(i,j+1),fs=run.map(x=>foot.get(x)),lo=Math.min(...fs)-h-1,hi=Math.max(...fs)+1,w=run.length;
      const frame=t=>mkc(w,hi-lo,q=>{const im=q.createImageData(w,hi-lo),d=im.data,px=(y,c,R,G,B,a)=>{if(y<0||y>=hi-lo)return;const n=(y*w+c)*4;d[n]=R;d[n+1]=G;d[n+2]=B;d[n+3]=Math.round(Math.min(1,a)*255)},top=[];
          run.forEach((x,c)=>{const f=fs[c]-lo,n=h+Math.round(wa*Math.sin(2*Math.PI*(x/wl-t))),k0=.45*nz(x);top.push(f-n+1);
            for(let k=0;k<n;k++){const m=k===n-1?-.35:k0*(1-k/n),a=X.a[Math.min(k,h-1)];px(f-k,c,mix(r,m<0?fr:dr,Math.abs(m)),mix(g,m<0?fg:dg,Math.abs(m)),mix(b,m<0?fb:db,Math.abs(m)),a)}});
          for(let k=0;k*ge<w;k++){const ph=(t+hs(run[0]+k*ge,k,51))%1,a=Math.sin(ph*Math.PI);if(a<.2)continue;const c0=k*ge+Math.floor(hs(run[0],k,53)*ge)+Math.floor(ph*gs)-(gs>>1);
            for(let c=c0;c<c0+2;c++)if(c>=0&&c<w)px(top[c],c,...rgbOf(X.glint[0]),a*ga)}
          q.putImageData(im,0,0)}),frames=[...Array(X.frames).keys()].map(k=>frame(k/X.frames));
      out.push({img:frames[0],frames,px:run[0],py:lo,y:hi+.5,part:'lap'});i=j+1}
    return out}
};
DefenceArt.dark=(w,h,a0,a1)=>mkc(w,h,g=>{for(let j=0;j<h;j++)rect(g,'rgba(14,12,20,'+(a0+(a1-a0)*j/h).toFixed(2)+')',0,j,w,1)});
// (a tower's and a gate's recipes and a roofed tower's roof are the engine's (engine/defmodels.js PX.DEFENCE); their old names)
DefenceArt.roof=PX.DEFENCE.roof;DefenceArt.towers=PX.DEFENCE.towers;DefenceArt.gates=PX.DEFENCE.gates;
