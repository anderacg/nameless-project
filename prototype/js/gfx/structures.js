'use strict';
/* ---------- structures on the world map: placed buildings, the ground of estates, camps and sites ---------- */
// Every building is a model of the PX engine (../engine/buildmodels.js, the owner's scale: 32 px the smallest building, 64 the big
// ones, the clusters and the centres, 128 a city's citadel; 16 px objects) and stands on its own tiles of the grid (lots.js): its
// picture is exactly its cell, drawn among the parties by its front edge. Its yard, the model's ragged ground layer, is painted
// into the land under it (gfx/worldart.js townGround: no patch of its own); its shadow joins every other in one pass; fields,
// pastures, pits and piers lie flat on the tiles their estate keeps. Flags are their own sprite, waving.

/* placed buildings */
// a lot's model as it stands (lots.js lotSpec: its culture, people, seed, facing, land, level, the centre's walls) with its snow
// (lotModelSteps: the same model made a step at a time, a generator (engine/model.js PX.modelSteps): the painter's and the build-ahead's)
function lotModelSteps(t,l,detail){const s=lotSpec(t,l);s.snow=lotSnow(l);if(detail>1)s.detail=detail;return s.tier?PX.centreModelSteps(s):s.kind?PX.clusterModelSteps(s):PX.buildingModelSteps(s)}
function lotModel(t,l,detail){return PX.runSteps(lotModelSteps(t,l,detail))}
// the snow on a lot: the frost's whole, and toward it the frost's cover there (worldart.js snowCover; the model keeps it to thirds).
// (The seasons' hook: a season's snow would scale it, and the overlays change without the models being built again)
function lotSnow(l){const x=(l.x+l.n/2)*TILE,y=(l.y+l.n/2)*TILE;return climAt(x,y)==='frost'?1:WorldArt.ensure().snow[Math.floor(y/TILE)*MW+Math.floor(x/TILE)]}
// a building's picture: its model's standing picture with its snow over it; a ruined one is its building burnt (charred, with ash);
// cached on the lot until it changes (its state, level, facing, the centre's walls). The centre stands with its holding's walls
// (wallOf: read from the holding each time, never kept on the lot, so a loaded game draws them as the game it was saved from did).
// Its ground shadow is the model's (sh, and the lot's _sh), laid in the shadow pass under every building (drawShadows), never
// baked under its walls. A yard painted from another model than this one is painted again (relot)
function lotSprite(t,l){
  const F=l.k==='centre'?wallOf(t):null;
  if(l._s&&l._st===l.st&&l._lv===l.lv&&l._fort===F&&l._yw===l.yaw)return l._s;
  const m=lotModel(t,l),N=m.cell;let cv=mkc(N,N,g=>{g.drawImage(m.img,0,0);if(m.snow)g.drawImage(m.snow.img,0,0)});
  if(l.st==='ruined')cv=charred(cv,l.seed);
  if(l._gimg&&l._gimg!==m.id)relot(l);
  cv.flag=m.flag;cv.ch=m.chimneys;cv.rot=l.st==='ruined'?null:m.rotors;cv.sh=l._sh=m.shadow;l._st=l.st;l._lv=l.lv;l._fort=F;l._yw=l.yaw;return l._s=cv;
}
// (its picture at the scene's finer resolution (render.js sceneRes, r px a game px): a holding's centre, at its own size, the same
// model made r times finer, kept on its game-px picture, made ahead (LOT_AHEAD: a model takes tens of ms); every other building at
// WORLD_VIEW.house (lotDrawBox): at its own size the same, else its own picture, a model's px a fine px)
function lotFine(t,l,r){const s=lotSprite(t,l);if(r<=1||lotK(l)<1)return s;if(s._f&&s._fr===r)return s._f;
  const m=lotModel(t,l,r),N=m.cell;let cv=mkc(N,N,g=>{g.drawImage(m.img,0,0);if(m.snow)g.drawImage(m.snow.img,0,0)});if(l.st==='ruined')cv=charred(cv,l.seed);
  // (a picture drawn larger than its lot, a castle's keep: its fine picture taken up to that size, whole px kept (a model is made 2 times finer at most: engine/model.js))
  const k=lotK(l);if(k>1){const c0=cv,n=Math.round(N*k);cv=mkc(n,n,g=>{g.imageSmoothingEnabled=false;g.drawImage(c0,0,0,n,n)})}s._f=cv;s._fr=r;return cv}
// (a lot's scale, and where its picture stands: [x, y (its corner), n (its size), k], X the lot's left, Y its front edge, N its picture's
// size: on the lot's front middle)
// (a castle's keep in its own ward stands over its towers: world/castleplan.js CastlePlan.keepK, CASTLE_PLANS.inner keep)
const lotK=l=>l.k==='centre'?CastlePlan.keepK(l):WORLD_VIEW.house;
function lotDrawBox(l,X,Y,N){const k=lotK(l),n=N*k;return [X+(N-n)/2,Y-n,n,k]}
// (whether map point (wx, wy) falls on lot l's building as drawn: an opaque px of its picture there, or within LOT_PICK.slack game px of one;
// its opaque box on the map, [x0, y0, x1, y1], for the pointer's brackets (worldui.js))
const LOT_PICK={slack:1};
function lotAlpha(s){if(s._al)return s._al;const w=s.width,h=s.height,d=s.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data,A=new Uint8Array(w*h);for(let i=0;i<w*h;i++)A[i]=d[i*4+3]>40?1:0;return s._al=A}
function lotPicBox(t,l){const N=l.n*TILE,[bx,by,bn]=lotDrawBox(l,l.x*TILE,(l.y+l.n)*TILE,N),s=lotSprite(t,l),b=opaqueBox(s),q=bn/s.width;return b?[bx+b[0]*q,by+b[1]*q,bx+(b[2]+1)*q,by+(b[3]+1)*q]:[bx,by,bx+bn,by+bn]}
function lotPicHit(t,l,wx,wy){const N=l.n*TILE,[bx,by,bn]=lotDrawBox(l,l.x*TILE,(l.y+l.n)*TILE,N),sl=LOT_PICK.slack;if(wx<bx-sl||wy<by-sl||wx>=bx+bn+sl||wy>=by+bn+sl)return false;
  const s=lotSprite(t,l),w=s.width,h=s.height,q=w/bn,A=lotAlpha(s),r=Math.ceil(sl*q),cx=Math.floor((wx-bx)*q),cy=Math.floor((wy-by)*q);
  for(let y=Math.max(0,cy-r);y<=Math.min(h-1,cy+r);y++)for(let x=Math.max(0,cx-r);x<=Math.min(w-1,cx+r);x++)if(A[y*w+x])return true;return false}
function drawLot(t,l,s,X,Y,n){const r=sceneRes(),N=s.width;n=n||N;const c=r>1&&s._f&&s._fr===r?Stills.house(t,l,s,n):null;/* (its picture taken of its 3D model: gfx/stillbake.js) */if(c)ctx.drawImage(c,X,Y,n,n);else if(r>1&&s._f&&s._fr===r&&(n===N||s._f.width===n*r))ctx.drawImage(s._f,X,Y,n,n);else ctx.drawImage(s,X,Y,n,n)}
// (a picture taken down to k of its size, for what reads game px (the depth overdraw, the shadows): kept on it)
const scaledPic=(s,k)=>k===1||!s?s:(s._k&&s._kk===k?s._k:(s._kk=k,s._k=mkc(Math.max(1,Math.round(s.width*k)),Math.max(1,Math.round(s.height*k)),g=>{g.imageSmoothingEnabled=false;g.drawImage(s,0,0,s.width*k,s.height*k)})));
/* a building's rotors over its picture at (X, Y), its corner (the owner, 2026-11-08: "draw mills separately from the building to
   animate it"): a windmill's sails and a watermill's wheel turning (engine PX.ROTORS.spin turns a second, from the clock and its
   seed); still (at its seed's angle) where it stands outside your sight, as you last saw it */
function drawRotors(s,X,Y,seed,still,k=1){if(!s.rot)return;const t=still?0:performance.now()/1000;
  for(const r of s.rot){const f=PX.rotorFrame(r,(seed||0)+t*PX.ROTORS.spin[r.kind]*Math.PI*2);ctx.drawImage(f.img,X+f.ox*k,Y+f.oy*k,f.img.width*k,f.img.height*k);if(k>=1)depthPic(f.img,X+f.ox,Y+f.oy)}}
// a lot's yard for the painted world (worldart.js townGround): its model's ground layer with its snow's over it, {d: RGBA, N, key:
// its material (groundKey)}, kept with the model; the lot remembers which model it was painted from (_gimg)
function lotYard(t,l){const m=lotModel(t,l),N=m.cell,h=m.snow||m.ground;l._gimg=m.id;
  if(!h._gd)h._gd={N,key:m.groundKey,d:mkc(N,N,g=>{g.drawImage(m.ground,0,0);if(m.snow)g.drawImage(m.snow.ground,0,0)}).getContext('2d', { willReadFrequently: true }).getImageData(0,0,N,N).data};
  return h._gd}
// the models of the lots near you made ahead, a few ms a frame (LOT_AHEAD: how far past the view, how long; a lot's a step at a time,
// lotWarmOne), the nearest holdings first, so a town comes into view already built (its chunks are painted ahead with its yards:
// worldart.js); then the settled camps'
const LOT_AHEAD={r:600,ms:3};
// (the sites asked for at their fine scale, and the camps warmed, at the scene's resolution: kept apart from the sites themselves, which
// are saved as they stand (core/save.js), so a loaded game warms them again)
const SITE_WARM=new WeakMap();
function lotsAhead(V){const t0=performance.now(),R=performance.now()-LOT_WARM.at<250?LOT_WARM.near:LOT_AHEAD.r;for(const t of TOWNS.filter(q=>q.lots&&Math.hypot(q.x-P.x,q.y-P.y)<V+R).sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y)))
  while(t.lots.some(l=>!lotReady(l,sceneRes()))){lotWarmOne(t,sceneRes(),LOT_AHEAD.ms-(performance.now()-t0));if(performance.now()-t0>LOT_AHEAD.ms)return}
  // (the sites near you asked for at their fine scale before they come into view (sites.js draw's k), made with the rest: no site drawn
  //  coarse its first frames, its yard with it)
  const rs=sceneRes();if(rs>1)for(const s of W.sites){if(s.type===OUTPOST_TYPE||SITE_WARM.get(s)===rs||s.warm||!s.draw||Math.hypot(s.x-P.x,s.y-P.y)>V+LOT_AHEAD.r)continue;SITE_WARM.set(s,rs);try{fineOf(siteSprite(s),rs*Math.round(siteK(s)))}catch(e){}if(performance.now()-t0>LOT_AHEAD.ms)return}
  for(const cv of FINE_Q){FINE_Q.delete(cv);const w=cv._want||sceneRes();if(w>1)buildFine(cv,w);if(performance.now()-t0>LOT_AHEAD.ms)return}
  // (the settled camps near you too: their tents and pieces (encampments.js warm), so none is made the frame it comes into view)
  const r=sceneRes();for(const s of W.sites){if(!s.warm||SITE_WARM.get(s)===r||Math.hypot(s.x-P.x,s.y-P.y)>V+LOT_AHEAD.r)continue;if(s.warm(t0,LOT_AHEAD.ms))SITE_WARM.set(s,r);if(performance.now()-t0>LOT_AHEAD.ms)return}}
// (a site's picture at the scene's finer resolution: its model made r times finer by its maker (siteCanvas mk), with its own touches
// (deco) drawn r times larger; asked for when it is drawn (fineOf), made ahead with the lots (FINE_Q), drawn where it is made (drawFine),
// else the picture itself)
/* a holding's buildings made ahead in the frame's spare time (main.js paintIdle, through FrameBudget; the owner, 2026-11-18: "go
   ahead with 1-3"): the lots of the holdings within r px past your sight, the nearest the way you go first (ahead: how much a px
   of it the way you face counts), a step at a time for the ms it is given (the owner, 2026-12-18: "Go with step 3"; lotSteps: a fine
   model took a hundred ms in one piece), one lot finished a call at most, the one begun before any other (job), none while the
   frame has under min ms left. While it works (called in the last 250 ms: at) lotsAhead makes in the frame only what lies within near
   px past your sight (where lots are drawn), what is not ready when it comes there. n: lots made so far */
const LOT_WARM={on:true,r:1400,near:340,ahead:.6,min:1,n:0,at:0,way:null,job:null};
// (its footing too, in the 3D view read off the finer model that view stands: a walker's first step near it made both, whole, in his frame)
const lotReady=(l,rs)=>!!(l._s&&l._gimg&&(rs<=1||lotK(l)<1||l._s._fr===rs)&&l._ftS===l._s&&l._ftV===footView());
// (a world goes in: the lot begun was the last world's)
onWorld(()=>{LOT_WARM.job=null});
function lotWarm(ms){const W=LOT_WARM;if(!W.on||typeof TOWNS==='undefined')return false;W.at=performance.now();if(!(ms>=W.min))return false;const rs=sceneRes(),V=vis(),w=W.way||(W.way={x:P.x,y:P.y,dx:0,dy:0});
  if(W.job)return lotWarmOne(null,rs,ms);
  {const mx=P.x-w.x,my=P.y-w.y,m=Math.hypot(mx,my);if(m>2){w.dx=mx/m;w.dy=my/m;w.x=P.x;w.y=P.y}}
  let best=null,bs=Infinity;for(const t of TOWNS){if(!t.lots)continue;const dx=t.x-P.x,dy=t.y-P.y,d=Math.hypot(dx,dy);if(d>V+W.r)continue;const sc=d-W.ahead*(dx*w.dx+dy*w.dy);
    if(sc<bs&&t.lots.some(l=>!lotReady(l,rs))){bs=sc;best=t}}
  return !!best&&lotWarmOne(best,rs,ms)}
// (a lot's pictures made a step at a time, a generator: its model's steps (the engine keeps one being made, so the painter's yard
//  and this share it: buildmodels.js), then its picture, yard and fine picture taken from it)
function* lotSteps(t,l,rs){yield* lotModelSteps(t,l);lotSprite(t,l);lotYard(t,l);yield;if(rs>1&&lotK(l)>=1)yield* lotModelSteps(t,l,rs);lotFine(t,l,rs);
  yield;if(footView()===3){yield* lotModelSteps(t,l,2);yield}lotFooting(t,l)}
// (one of holding t's buildings not made yet at fine px rs worked on for ms, a step at least (the lot begun, whoever's, before any
//  other: LOT_WARM.job): false, none left; gfx/farview.js FarChunk too)
function lotWarmOne(t,rs,ms){const W=LOT_WARM;let j=W.job;
  if(!j){const l=t.lots&&t.lots.find(l=>!lotReady(l,rs));if(!l)return false;j=W.job={gen:lotSteps(t,l,rs)}}
  const t0=performance.now();try{do{if(j.gen.next().done){W.job=null;W.n++;break}}while(performance.now()-t0<ms)}catch(e){W.job=null;throw e}
  return true}
const FINE_Q=new Set();
function fineOf(cv,r){if(r<=1||!cv.mk)return null;if(cv._f&&cv._fr===r)return cv._f;cv._want=r;FINE_Q.add(cv);return null}
function buildFine(cv,r){const m=cv.mk(r),N=m.cell;cv._f=mkc(N,N,g=>{g.drawImage(m.img,0,0);if(m.snow)g.drawImage(m.snow.img,0,0)});if(cv.gr)cv._fg=siteYard(m,r,cv.deco);cv._fr=r}
// (k times its size: under 1 its own picture taken down; else made k times finer again (a whole k), drawn k times its size)
function drawFine(cv,X,Y,k=1){if(k<1){ctx.drawImage(cv,X,Y,cv.width*k,cv.height*k);return}const f=fineOf(cv,sceneRes()*Math.round(k));if(f)ctx.drawImage(f,X,Y,cv.width*k,cv.height*k);else ctx.drawImage(cv,X,Y,cv.width*k,cv.height*k)}
// burnt: every pixel darkened toward soot, a scatter of ash and the last embers (still whole pixels, never half-see-through)
function charred(src,seed){return mkc(src.width,src.height,g=>{g.drawImage(src,0,0);const d=g.getImageData(0,0,src.width,src.height),a=d.data;
  for(let i=0;i<a.length;i+=4){if(a[i+3]<255)continue;const k=(i>>2),h=hash(k%src.width,k/src.width|0,seed);const f=h<.08?.25:.45;a[i]=a[i]*f+30*(1-f)|0;a[i+1]=a[i+1]*f+24*(1-f)|0;a[i+2]=a[i+2]*f+20*(1-f)|0;if(h>.995){a[i]=232;a[i+1]=106;a[i+2]=42}}
  g.putImageData(d,0,0)})}
/* a flag on its pole (the owner, 2026-11-07: "align flags in all places"): over a holding, a camp, a site and on the loading
   screen, the same banner its men fly in battle (marchgear.js BATTLE_BANNER, sprites.js bannerCloth: its shape, folds, fly and
   device) flying to the right from a pole FLAG_POLE px tall, a gilt knob atop; outlined inside as every figure is; b a banner
   ({k, col, dev}), f its wave (0, 1); ax, ay: the pole's foot. drawFlag: it waving, its foot at (x, y) */
const FLAG_POLE=15;
// (a holding's flag, smaller than a pole banner elsewhere (the owner, 2026-12-16, of the flag on a hall's roof: "Yes make it smaller"):
// its pole and its cloth in game px, its fly's still columns, its tail's notch and its device's first column, as BATTLE_BANNER has
// them; an odd count of rows, so the device (5 by 5) sits in its middle. flagFine's F)
const HOLD_FLAG={id:'h',pole:10,cloth:{banner:[9,7]},fly:5,notch:2,dev:1};
// (a band's flag planted at its camp, by its tents (your camp, a lair, a siege camp), smaller than it was as a pole banner (the
// owner, 2026-12-22: "For band flag like in tent or camp, please make it more smaller"): a pole 13 px and a cloth 9 by 7, where
// they were 18 and 13 by 9; every kind of cloth a band flies)
const CAMP_FLAG={id:'c',pole:13,cloth:{banner:[9,7],rag:[9,7],pennant:[9,7],trade:[7,4]},fly:5,notch:2,dev:1};
function flagSprite(b,f){const k='fl'+b.k+b.col+b.dev+f;if(spr[k])return spr[k];const Q=BATTLE_BANNER,[cw]=Q.cloth[b.k]||Q.cloth.banner,h=FLAG_POLE,g=pgrid(cw+4,h+3),W=PPAL.wood;
  for(let y=2;y<=h+1;y++)pset(g,1,y,W[y>h-2?2:1]);pset(g,1,1,PPAL.gold[1]);pset(g,1,0,PPAL.gold[0]);bannerCloth((x,y,c)=>pset(g,x,y,c),2,3,b,f,Q.cloth,1,Q);
  poutline(g);const c=pcanvas(g);c.ax=1;c.ay=h+1;return spr[k]=c}
/* (the flag on the map at the lab's scale (WORLD_VIEW.build: a picture's px a fine px), as the battle's men carry theirs: its pole
   z fine px a game px, two across, lit on its left, a round gilt knob; the same cloth (bannerCloth) z times as large, its fly waving z
   times as deep, its device z px a pixel (the cloth's own pixels where its device lies, from the cloth painted with it and without);
   at the old flag's size: ax, ay in game px, drawn back to it (drawFlag); F: other sizes for it (HOLD_FLAG). The UI's flags stay
   flagSprite's) */
// (a flag's sizes: the battle's banner's (marchgear.js BATTLE_BANNER), F's over them)
const FLAG_SIZES=new WeakMap(),flagSizes=F=>{if(!F)return BATTLE_BANNER;let Q=FLAG_SIZES.get(F);if(!Q)FLAG_SIZES.set(F,Q={...BATTLE_BANNER,...F});return Q};
function flagFine(b,f,F){const k='flf'+b.k+b.col+b.dev+f+(F?F.id:'');if(spr[k])return spr[k];const z=Math.round(1/WORLD_VIEW.build),Q=flagSizes(F),[cw]=Q.cloth[b.k]||Q.cloth.banner,h=F?F.pole:FLAG_POLE,W=PPAL.wood,G=PPAL.gold;
  const S2={},o={...Q,fly:Q.fly*z,notch:(Q.notch||3)*z},g=pgrid((cw+4)*z,(h+3)*z),x0=2*z,top=3*z;for(const q in Q.cloth)S2[q]=Q.cloth[q].map(v=>v*z);
  for(let y=2*z;y<(h+2)*z;y++){const foot=y>=(h-1)*z;pset(g,z,y,W[foot?1:0]);pset(g,z+1,y,W[foot?3:y%5?1:2])}
  for(const [x,y,c] of [[z,0,G[0]],[z+1,0,G[1]],[z-1,1,G[0]],[z,1,G[0]],[z+1,1,G[1]],[z+2,1,G[2]],[z-1,2,G[1]],[z,2,G[1]],[z+1,2,G[2]],[z+2,2,G[3]],[z,3,G[2]],[z+1,3,G[3]]])pset(g,x,y,c);
  // (its fly's wave: z times the cloth's own, the column's sine as bannerCloth works it)
  const ph=(i,n)=>(i/n*Q.fold+f*.5)*Math.PI,wv=(i,n,fly,a)=>i<fly?0:Math.round(a*Math.sin(ph(i,n)));
  bannerCloth((x,y,c)=>{const i=x-x0;pset(g,x,y+wv(i,cw*z,o.fly,z)-wv(i,cw*z,o.fly,1),c)},x0,top,{...b,dev:null},f,S2,1,o);
  if(b.dev){const A=new Map(),B=new Map();bannerCloth((x,y,c)=>A.set(x+','+y,c),0,0,b,f,Q.cloth,1,Q);bannerCloth((x,y,c)=>B.set(x+','+y,c),0,0,{...b,dev:null},f,Q.cloth,1,Q);
    for(const [p,c] of A){if(B.get(p)===c)continue;const [i,y]=p.split(',').map(Number),r=y-wv(i,cw,Q.fly,1);
      for(let dx=0;dx<z;dx++)for(let dy=0;dy<z;dy++){const j=i*z+dx;pset(g,x0+j,top+r*z+dy+wv(j,cw*z,o.fly,z),c)}}}
  poutline(g);const c=pcanvas(g);c.ax=1;c.ay=h+1;c.z=z;return spr[k]=c}
// Structural flags stay in the remembered scene and are replayed over visible characters, before the GUI.
const WorldFlags={
  list:[],collect:false,cam:null,
  begin(cam){this.list=[];this.cam=cam;this.collect=true},
  add(s,x,y,w,h){
    if(!this.collect||WDEPTH.ghosting)return;const m=ctx.getTransform();
    this.list.push({s,x:this.cam.x+x+m.e/m.a,y:this.cam.y+y+m.f/m.d,w,h,a:ctx.globalAlpha});
  },
  draw(cam){
    ctx.save();try{for(const q of this.list){if(!CHEAT.noFog&&!inSight(q.x+q.w/2,q.y+q.h))continue;ctx.globalAlpha=q.a;ctx.drawImage(q.s,q.x-cam.x,q.y-cam.y,q.w,q.h)}}finally{ctx.restore()}
  }
};
// (in the 3D view a model stood there: world3d.js World3D.flag, gfx/flags3d.js)
const drawFlag=(b,x,y,seed,F)=>{if(typeof World3D!=='undefined'&&World3D.flag(b,x,y,seed,flagSizes(F),F?F.pole:FLAG_POLE))return;const s=flagFine(b,Math.floor(performance.now()/400+(seed||0))%2,F);const X=Math.round(x)-s.ax,Y=Math.round(y)-s.ay,w=s.width/s.z,h=s.height/s.z;ctx.drawImage(s,X,Y,w,h);WorldFlags.add(s,X,Y,w,h)};
// (a holding's flag: its realm's banner and device, yours with the crown, none held a grey one)
const holdingFlag=(t,col)=>({k:'banner',col,dev:t.owner?facDev(t.owner):null});
// a camp's fire, its foot at (x, y): as it burns (fire.js fireCamp); FLAMES off, its flame through the engine's four frames. By day
// but at a meal, banked (fire.js campFireLit, fireBanked)
const drawFire=(x,y,seed)=>{if(!campFireLit(seed)){fireBanked(x,y,seed);return}if(FLAMES.on){fireCamp(x,y,seed);return}const f=Math.floor(performance.now()/110+(seed||0))%4,s=spr['flm'+f]||(spr['flm'+f]=PX.flame(f));ctx.drawImage(s.img,Math.round(x)-s.ax,Math.round(y)-s.ay)};
// the lots of every holding near the view: their fields flat on the ground, under everyone (their yards are painted in: townGround).
// In the 3D view (LOT_STAND.to: world3d.js Stand3D) only what lies is laid flat; the crops, what stands in the fields and the dressing
// stood up by it
const LOT_STAND={to:null};
function drawLotGround(cam,V){
  lotsAhead(V);const S3=LOT_STAND.to;
  for(const t of TOWNS){if(!t.lots||Math.hypot(t.x-P.x,t.y-P.y)>V+340)continue;
    // (each at its land's lift, as the land, its buildings and its herd are drawn: worldterrain.js liftAt; flat, the pen's animals stood
    //  above their fence on raised ground (the owner, 2026-11-16: "Why pasture animals are outside of fence"))
    for(const k in bldSpots(t)){const lv=bldLv(t,k);if(!lv)continue;const s=estateGround(t,k,lv,!!S3);if(!s)continue;const p=bldSpots(t)[k],sx=Math.round(s.x-cam.x),sy=Math.round(s.y-cam.y-(typeof liftAt==='function'?liftAt(p.x,p.y):0));
      const w=s.width/s.z,h=s.height/s.z;if(sx>VW||sy>VH||sx+w<0||sy+h<0)continue;ctx.drawImage(s,sx,sy,w,h);if(S3)S3.estate(s,sx+cam.x,sy+cam.y);else if(k==='farm')CropWind.draw(s,sx,sy)}
    for(const d of lotDress(t)){const sx=Math.round(d.x-cam.x),sy=Math.round(d.y-cam.y-(typeof liftAt==='function'?liftAt(d.x+d.w/2,d.y+d.h):0));
      if(sx>VW||sy>VH||sx+d.w<0||sy+d.h<0)continue;
      if(S3&&d.cv.goods)S3.market.goods(d);
      if(S3)S3.crops.garden(d);
      if(S3&&d.cv.tree){const q=d.cv.tree,x=d.x+q.x,y=d.y+q.y;S3.trees.add({sp:q.sp,v:0,snow:!!d.snow},x,y,up3(x,y),q.h)}
      if(S3&&d.cv.fence){
        const [x,z,X,Z]=d.cv.fence;
        S3.market.fences.rect(d.x+x,d.y+z,d.x+X,d.y+Z,.68,up3,6/LOT_DRESS.z)
      }
      if(S3){ctx.drawImage(d.cv.lie,sx,sy,d.w,d.h);S3.banded(d.cv.up,sx+cam.x,sy+cam.y,d.w)}else ctx.drawImage(d.cv,sx,sy,d.w,d.h)}}
}
/* the dressing round a holding's houses and shops on the map (the detail kit's, doc/BUILDINGS_DESIGN.md; the owner, 2026-12-09, to
   their reference: no house on bare grass), in free tiles by it (no lot, no road nor its band, open land, not the frost): a house's
   garden plot, its rows of crops or flowers in a rail fence or a clipped hedge, by its side (two tiles), behind it (its width) or
   before it clear of its door, else a bench and a tub of flowers by its front; a shop's (INNER) barrels, crates and sacks by its side or before it. Only where its
   culture's look has the kit (look.detail, with PX.BUILD_DETAIL on); a tile once given never given again. Drawn with the land under the
   buildings (drawLotGround), from its lot's seed (no Math.random); kept for the holding until its built lots change, never on the
   lots (W3). LOT_DRESS: its numbers (flower: a plot's chance of flower rows by rank; clip: a human one's of a clipped hedge round it, the owner, 2026-12-24: "Yes add it"; other: another people's of their second yard, the owner, 2026-12-25; tubChance: a flower tub by a bench in 3D)
   and colours; by culture (B2, 2026-12-09: each in its own way, DRESS_ART): the Clans' (karn: kale in a dry-stone wall, else a log
   stack under a slate lean-to and cut blocks; blocks, logs, barrels and crates by a shop; a stone bench and a brazier; in the frost
   too, snow on them: karn.snow), the Horde's (ashgor: a tanning yard, hides stretched on their frames, meat drying, bones, else a pen of
   sharpened stakes; rolled hides, sacks and barrels; a fire ring and a skull pole) and the elves' (sylvan: a flower bed in a living
   hedge, else a young tree over herbs and a lantern; baskets, crates and jars; a moon lantern and a planter) */
const LOT_DRESS={on:true,z:2,foot:{bush:2,row:1,tree:1,fence:1},flower:[.25,.5,.6],clip:.35,other:.35,tubChance:.6,
  // what stands by a building for its trade (the owner, 2026-12-25: "Make sure building's props are maych with the building theme,
  // like military barrack should have different theme"): of, its pile's things in order (DRESS_GOOD; gfx/trade3d.js in 3D); mix,
  // begun anywhere in it by the lot's seed. A barracks ('recruit') and a stable are houses' lots (HoldSpots.assign); the rest estates'
  theme:{recruit:{of:['shields','chest','pikes','shields']},stable:{of:['bale','trough','sack','bale']},
    smithy:{of:['coal','ingots','barrel','coal'],mix:true},brewery:{of:['barrel','barrel','crate','barrel'],mix:true},granary:{of:['sack','sack','crate','sack'],mix:true}},
  iron:['#b9bec8','#7d828c','#4a4e58'],coal:['#4a4448','#2a2628','#161416'],hay:['#ecd27a','#d0a644','#a07a2c'],shield:['#a23a30','#2f5a8a'],water:'#4f7f96',
  soil:['#7a5836','#5e4228'],crop:['#4e7a2e','#76a444'],bloom:['#d8584a','#f0d050','#e898b8','#f4f0e4','#9a7ad8'],hedge:['#1e3c1a','#2c5224','#447a30','#68a044'],
  wood:['#c49a5e','#8e5c32','#5a3c22','#3a2a1a'],sack:['#dccaa0','#a8946a'],shade:'rgba(20,16,10,.3)',
  karn:{frost:true,stone:['#d4d6dc','#a6a8b0','#7c7e88','#5a5c66','#3c3e48'],kale:['#2e5a4a','#4e8466','#86b890'],soil:['#5a4632','#43342a'],log:['#e0b87e','#a8784a','#6e4a2c','#46301e'],
    slate:['#6e94d4','#4a68aa','#344c82'],ember:['#ffd070','#f08a30','#b04a22'],
    snow:{soil:['#eef2f8','#d4dcea'],stone:['#fbfcff','#a6a8b0','#7c7e88','#5a5c66','#3c3e48'],slate:['#fbfcff','#4a68aa','#dce4f0']}},
  ashgor:{hide:['#e4b884','#c8945e','#9c6c40','#724c32'],ox:['#d8685a','#9e3834','#70262a'],black:'#2b262a',bone:['#f4ecd8','#cfc3a4'],pole:['#8a6038','#5a3c22','#3a2616'],
    earth:['#9a7a54','#7a5e40'],stone:['#b0a898','#7c766a'],ember:['#ffd070','#f08a30','#b04a22'],hay:['#e8c060','#b88a3a']},
  sylvan:{leaf:['#24563a','#3a7e52','#62ac70','#9cd486'],bloom:['#c6aaf2','#f6f0ff','#f2d064','#ec9ccc','#9070d0'],soil:['#6a5236','#54402a'],bark:['#b49c7c','#7c6852','#5a4a3c'],
    moon:['#fbf6ff','#c6aaf2','#9070d0'],gold:'#e8b840',path:['#e6e2d2','#b8b2a0'],wicker:['#e0b868','#b4843e','#7e5a2c'],fruit:['#e05a48','#f0c040','#8cc850'],jar:['#f0e6d4','#c8b89c']}};
const DRESSED=new WeakMap();
// (a lot's trade, where LOT_DRESS.theme has things for it: an estate's own kind; a house's where it is its holding's barracks
//  ('recruit') or its stable, HoldSpots.assign; else none)
const lotTrade=(t,l)=>{const A=l.k==='house'&&typeof HoldSpots!=='undefined'?HoldSpots.assign(t):{},k=l.k!=='house'?l.k:l===A.recruit||l===A.drill?'recruit':l===A.stable?'stable':null;
  return LOT_DRESS.theme[k]?k:null};
function lotDress(t){
  const L=LOT_DRESS,lots=t.lots||[],key=lots.map(l=>l.st==='built'?l.id:'').join()+'|'+t.kind+'|'+(t.wall||'');const was=DRESSED.get(t);if(was&&was.key===key)return was.list;
  const cu=holdingCulture(t),list=[],look=PX.MODEL_LOOK[cu];DRESSED.set(t,{key,list});if(!L.on||!PX.BUILD_DETAIL.on||!look||!look.detail)return list;
  const taken=new Set(),rank=LOT_RANK[t.kind]|0,art=DRESS_ART[cu]?cu:null,frost=art&&L[art].frost;
  const free=(x,y)=>{if(taken.has(y*MW+x)||occAt(x,y)!==0)return false;const g=tAt(x,y);if(g!==T_OPEN&&g!==T_HILL)return false;const X=x*TILE,Y=y*TILE;
    if(!frost&&climAt(X+8,Y+8)==='frost'||WorldGround.stream(X,Y,X+15,Y+15))return false;for(const [a,b] of [[1,1],[14,1],[1,14],[14,14],[8,8]])if(RoadBand.at(X+a,Y+b))return false;return true};
  for(const l of lots){if(l.st!=='built'||!l.type||(l.k!=='house'&&!INNER.includes(l.k)))continue;const h=(i,k)=>hash(l.seed%100003,i,k),fy=l.y+l.n-1,
      sides=h(1,1)<.5?[l.x-1,l.x+l.n]:[l.x+l.n,l.x-1],at=(kind,x,y,w,hh,s)=>({kind,x,y,w,h:hh,s});let P=null;
    const th=lotTrade(t,l);if(openYard(l)&&!th)continue;// (an arena: no garden by it)
    if(l.k!=='house'){for(const x of sides)if(!P&&free(x,fy))P=at('goods',x,fy,1,1,x>l.x?1:-1);
      for(const x of h(8,1)<.5?[l.x,l.x+l.n-1]:[l.x+l.n-1,l.x])if(!P&&free(x,fy+1))P=at('goods',x,fy+1,1,1,0)}
    // (a barracks, a stable: no garden nor bench, its trade's things by its side)
    else if(th){for(const x of sides)if(!P&&free(x,fy))P=at('goods',x,fy,1,1,x>l.x?1:-1)}
    else{for(const x of sides)if(!P&&free(x,fy)&&free(x,fy-1))P=at('garden',x,fy-1,1,2);
      if(!P&&Array.from({length:l.n},(_,i)=>l.x+i).every(x=>free(x,l.y-1)))P=at('garden',l.x,l.y-1,l.n,1);
      if(!P&&l.n>1){const m=lotQuiet(t,l),dt=m.door?l.x+Math.floor(m.door.x*l.n/m.cell):-1;for(let x=l.x;x<l.x+l.n;x++)if(!P&&m.door&&x!==dt&&free(x,fy+1))P=at('garden',x,fy+1,1,1)}// (before it, clear of its door)
      for(const x of sides)if(!P&&free(x,fy))P=at('bench',x,fy,1,1,x>l.x?1:-1)}
    if(!P)continue;for(let y=P.y;y<P.y+P.h;y++)for(let x=P.x;x<P.x+P.w;x++)taken.add(y*MW+x);
    if(P.kind==='goods'&&th)P.theme=th;
    if(art)P.snow=climAt(P.x*TILE+8,P.y*TILE+8)==='frost';P.dry=climAt(P.x*TILE+8,P.y*TILE+8)==='desert';// (dry: no hedge, the owner, 2026-12-13)
    list.push(Object.assign(P,{x:P.x*TILE,y:P.y*TILE,w:P.w*TILE,h:P.h*TILE,cv:art?dressArt(art,P,h,rank):dressPic(P,h,rank),lot:l.id}))}
  return list}
// (a dressing's footing on the map (march.js marchFootings): the foot of what stands in its picture (picFooting of cv.stand); in the
//  3D view, which stands its goods and its fence as models of their own (drawLotGround), its standing cards' foot and theirs:
//  LOT_DRESS.foot, px: a bush's half-width at size 1, a hedge row's and a young tree's, a fence's rail's depth)
function dressFooting(d){const z=LOT_DRESS.z,F=LOT_DRESS.foot,at=r=>({x:d.x+r.x,y:d.y+r.y,w:r.w,h:r.h});if(footView()!==3)return picFooting(d.cv.stand,z).map(at);
  const out=picFooting(d.cv.up,z).map(at);for(const p of d.cv.goods||[])out.push(...Market3D.footing(p.kind,d.x+p.x,d.y+p.z,d.lot+p.x*2,p.k??.74));
  for(const [k,x,y,s] of d.cv.plants||[])if(k==='bush')out.push({x:d.x+x-F.bush*s,y:d.y+y-F.bush*s,w:2*F.bush*s,h:2*F.bush*s});
  for(const [x,y,X,Y] of d.cv.rows||[])out.push(Y-y>X-x?{x:d.x+x-F.row,y:d.y+y,w:2*F.row,h:Y-y}:{x:d.x+x,y:d.y+y-F.row,w:X-x,h:2*F.row});
  {const q=d.cv.tree;if(q)out.push({x:d.x+q.x-F.tree,y:d.y+q.y-F.tree,w:2*F.tree,h:2*F.tree})}
  const f=d.cv.fence,e=F.fence;if(f){const x=d.x+f[0],y=d.y+f[1],X=d.x+f[2],Y=d.y+f[3];out.push({x,y,w:X-x,h:e},{x,y:Y-e,w:X-x,h:e},{x,y,w:e,h:Y-y},{x:X-e,y,w:e,h:Y-y})}
  return out}
// (a lot's model, its yaw as it was: lotSpec settles a lot's yaw (saved) when first drawn, never for the dressing's sake)
function lotQuiet(t,l){const had=Object.prototype.hasOwnProperty.call(l,'yaw'),y=l.yaw;try{return lotModel(t,l)}finally{if(had)l.yaw=y;else delete l.yaw}}
// (a dressing's picture W x H, drawn by draw(f, sh, lie): f a fine px rect, sh a shadow, lie(fn) what fn draws lies on the ground;
//  and twice more for the 3D view (world3d.js Stand3D): cv.lie what lies (the shadows, the soil, the earth, a hide pegged out), cv.up
//  what stands (the rest). The picture itself as ever; cv.stand what stands in it, its goods and fence too: its footing (dressFooting))
function dressTwo(W,H,draw){const lie=mkcv(W,H),up=mkcv(W,H),st=mkcv(W,H),gl=lie.getContext('2d'),gu=up.getContext('2d'),gs=st.getContext('2d');let flat=false;
  let goods=null,fence=null,hedge=null,plants=null,rows=null,tree=null;
  const cv=mkc(W,H,g=>{
    const f=(c,a,b,w,hh)=>{rect(g,c,a,b,w||1,hh||1);rect(flat?gl:gu,c,a,b,w||1,hh||1);if(!flat)rect(gs,c,a,b,w||1,hh||1)};
    const sh=(a,b,w,hh)=>{for(const q of [g,gl]){q.fillStyle=LOT_DRESS.shade;q.fillRect(a,b,w,hh)}};
    // The full picture keeps the item. Only the 3D pass replaces it with a mesh.
    const ink=(c,a,b,w,h)=>{rect(g,c,a,b,w,h);rect(gs,c,a,b,w,h)},shade=(a,b,w,h)=>rect(g,LOT_DRESS.shade,a,b,w,h);
    f.fence=(...box)=>{fence=box;return [ink,shade]};
    f.prop=(kind,x,y,k=.74)=>{
      (goods??=[]).push({kind,x:x/LOT_DRESS.z,z:y/LOT_DRESS.z,k});
      return [ink,shade]
    };
    // (a plant, crops3d.js's kind, k its size, a its turn: the picture's own, painted by what this gives)
    f.plant=(kind,x,y,k=.62,a)=>{(plants??=[]).push([kind,x/LOT_DRESS.z,y/LOT_DRESS.z,k,a]);return ink};
    // (a straight row of a kind's pieces, each 4 px at size 1, from x, y to X, Y (map px): a hedge, a dry-stone wall, stakes)
    f.row=(kind,x,y,X,Y,k=.7)=>{const n=Math.max(1,Math.round(Math.hypot(X-x,Y-y)/(4*k))),t=Y-y>X-x?Math.PI/2:0;(rows??=[]).push([x,y,X,Y]);
      for(let i=0;i<n;i++)(plants??=[]).push([kind,x+(X-x)*(i+.5)/n,y+(Y-y)*(i+.5)/n,k,t]);return [ink,shade]};
    // (a tree of the forest's, trees3d.js's kind, h px tall)
    f.tree=(sp,x,y,h)=>{tree={sp,x:x/LOT_DRESS.z,y:y/LOT_DRESS.z,h};return [ink,shade]};
    // (a clipped hedge along the box's back and sides, open to the front, in pieces crops3d.js stands)
    f.hedge=(x0,y0,x1,y1)=>{hedge=[x0,y0,x1,y1];f.row('hedge',x0-.8,y0,x1+.8,y0);f.row('hedge',x0,y0,x0,y1);return f.row('hedge',x1,y0,x1,y1)};
    f.ink=ink;
    f.good=(kind,x,y,paint)=>{
      f.prop(kind,x+3.5,y+6);
      paint(ink,shade,x,y)
    };
    draw(f,sh,
      fn=>{const was=flat;flat=true;try{fn()}finally{flat=was}})
  });
  cv.fence=fence;cv.hedge=hedge;cv.goods=goods;cv.plants=plants;cv.rows=rows;cv.tree=tree;cv.lie=lie;cv.up=up;cv.stand=st;return cv}
// (its picture, LOT_DRESS.z fine px a game px; s: the side its building stands on, -1 its left, 1 its right, 0 above it)
function dressPic(P,h,rank){const L=LOT_DRESS,z=L.z,W=P.w*TILE*z,H=P.h*TILE*z;return dressTwo(W,H,(f,sh,lie)=>{
  if(P.theme)return dressTrade(f,W,H,P,h);
  if(P.kind==='goods'){// barrels, crates and sacks by its wall (or before it), each its shadow under it
    const kinds=['barrel','crate','barrel','sack','crate'],n=3+Math.floor(h(2,1)*2),x0=P.s>0?3:P.s<0?W-11:W/2-7;
    for(let i=0;i<n;i++){const k=kinds[(i+Math.floor(h(3,i)*5))%5],bx=x0+(i%2?(P.s<0?-7:7):0),by=(P.s?H-12:12)-Math.floor(i/2)*7+(i%2?(P.s?-3:3):0);
      f.good(k,bx,by,k==='barrel'?dressBarrel:k==='crate'?dressCrate:dressSack)}
    return}
  if(P.kind==='bench'){// a bench by the house's front, now and then a tub of flowers
    const bx=P.s>0?2:W-16,tx=P.s>0?W-10:3;
    if(h(4,1)<L.tubChance)f.prop('tub',tx+3.5,H-7,.85);
    [f,sh]=f.prop('bench',bx+7,H-7,.88);
    sh(bx,H-8,14,2);f(L.wood[2],bx+1,H-10,2,3);f(L.wood[2],bx+11,H-10,2,3);f(L.wood[0],bx,H-12,14,2);f(L.wood[1],bx,H-10,14,1);
    return}
  // a garden plot: soil in rows of crops or flowers, round it a rail fence with a gate, or a clipped hedge
  const x0=3,x1=W-4,y0=6,y1=H-4,fl=h(6,1)<L.flower[rank],hg=!P.dry&&h(7,1)<L.clip;lie(()=>f(L.soil[1],x0,y0,x1-x0+1,y1-y0+1));
  for(let y=y0+2,r=0;y<y1-1;y+=4,r++){const bloom=fl&&r%2===0;lie(()=>f(L.soil[0],x0+1,y+2,x1-x0-1,1));const fb=q=>Math.floor(h(r,8)*5+(q>.85?1:0))%5;for(let x=x0+2;x<x1-1;x++){const q=h(x,y);if((x-x0-2+r%2*2)%5===1)f.plant(bloom?'herb:'+fb(q):['cabbage','leek','carrot'][(r+Math.floor(h(9,1)*3))%3],x,y+2,bloom?.6:.52);if(q<.15)continue;f.ink(L.crop[q<.5?0:1],x,y,1,2);
    if(bloom&&q>.55)f.ink(L.bloom[fb(q)],x,y,1,1);else if(!bloom&&q>.8)f.ink(L.crop[1],x,y-1,1,1)}}
  if(hg){// (its top lit and leafy, its face darker down to a foot in shade; the sides seen end on, their near ends round)
    const c=L.hedge;[f,sh]=f.hedge((x0-.5)/z,(y0-1)/z,(x1+1.5)/z,(y1+1)/z);
    const leaf=(a,b,p)=>f(c[Math.max(0,Math.min(3,p+(h(a+3,b+9)<.28?1:h(a+5,b+7)<.24?-1:0)))],a,b,1,1);
    sh(x0-2,y0+1,x1-x0+6,1);for(let i=x0-2;i<x1+3;i++)for(let j=0;j<5;j++)leaf(i,y0-4+j,[3,2,2,1,0][j]);
    for(const a of [x0-2,x1])for(let b=y0;b<y1+3;b++){const end=b>y1;for(let i=0;i<3;i++)leaf(a+i,b,end?(b>y1+1?0:1):[2,2,0][i])}
    for(const a of [x0-2,x1])sh(a,y1+3,4,1);return}
  const F=PEN_FENCE,mid=(x0+x1)>>1;
  [f,sh]=f.fence((x0-1)/z,(y0-1)/z,(x1+1)/z,(y1+1)/z);
  for(const [a,b,w] of [[x0-1,y0-1,x1-x0+3],[x0-1,y1+1,mid-3-x0+1],[mid+3,y1+1,x1-mid-1]]){f(F.rail[0],a,b,w,1);f(F.rail[1],a,b+1,w,1);sh(a,b+2,w,1)}
  for(const a of [x0-1,x1+1]){f(F.rail[0],a,y0-1,1,y1-y0+3);f(F.rail[1],a+1,y0,1,y1-y0+2)}
  for(let a=x0-1;a<=x1+1;a+=F.post)for(const b of [y0-1,y1+1])if(b===y0-1||a<mid-3||a>mid+3){f(F.posts[0],a,b-2,1,4);f(F.posts[1],a+1,b-2,1,4);f(F.cap,a,b-2,2,1)}
  for(const a of [x0-1,x1+1])for(let b=y0-1;b<=y1+1;b+=F.post){f(F.posts[0],a,b-2,1,4);f(F.cap,a,b-2,2,1)}})}
// (a culture's own dressing picture, as dressPic: DRESS_ART[culture][kind](f, sh, W, H, P, h, rank, C its colours); in the frost
// (P.snow) its colours with its snow's (C.snow: the beds' soil, the walls', blocks' and roofs' tops white))
function dressArt(cu,P,h,rank){const L=LOT_DRESS,C=P.snow&&L[cu].snow?Object.assign({},L[cu],L[cu].snow):L[cu],z=L.z,W=P.w*TILE*z,H=P.h*TILE*z;
  return dressTwo(W,H,(f,sh,lie)=>P.theme?dressTrade(f,W,H,P,h):DRESS_ART[cu][P.kind](f,sh,W,H,P,h,rank,C,lie))}
// (the shared pieces, fine px, each its shadow under it: a barrel, a crate and a sack, LOT_DRESS.wood and sack)
const dressBarrel=(f,sh,x,y)=>{const L=LOT_DRESS;sh(x-1,y+7,9,2);f(L.wood[1],x,y+1,7,6);f(L.wood[0],x+1,y,5,2);f(L.wood[3],x,y+2,7,1);f(L.wood[3],x,y+5,7,1);f(L.wood[2],x+5,y+1,1,6)},
  dressCrate=(f,sh,x,y)=>{const L=LOT_DRESS;sh(x-1,y+7,9,2);f(L.wood[2],x,y,7,7);f(L.wood[0],x+1,y+1,5,5);f(L.wood[1],x+1,y+3,5,1);f(L.wood[1],x+3,y+1,1,5)},
  dressSack=(f,sh,x,y)=>{const L=LOT_DRESS;sh(x,y+7,7,2);f(L.sack[1],x+1,y+1,6,6);f(L.sack[0],x+1,y+1,5,5);f(L.sack[1],x+3,y,2,1)},
  // (a shop's pile: n things by its wall, or before it (P.s 0), each drawn by put(k, x, y), k its kind of kinds)
  dressPile=(W,H,P,h,kinds,put)=>{const n=3+Math.floor(h(2,1)*2),x0=P.s>0?3:P.s<0?W-12:W/2-7;
    for(let i=0;i<n;i++)put((i+Math.floor(h(3,i)*kinds))%kinds,x0+(i%2?(P.s<0?-8:8):0),(P.s?H-12:12)-Math.floor(i/2)*7+(i%2?(P.s?-3:3):0),i)},
  // (a horned skull, its top left at x, y)
  dressSkull=(f,C,x,y)=>{f(C.bone[0],x,y,6,3);f(C.bone[1],x+1,y+2,4,2);f(C.black,x+1,y+1,1,1);f(C.black,x+4,y+1,1,1);f(C.bone[0],x-1,y-2,1,2);f(C.bone[0],x+6,y-2,1,2)};
// (a trade's own things, as the shared pieces: three pikes piled, two round shields leaning, an iron-bound chest; a heap of coal,
//  iron bars stacked; a bale of hay, a water trough)
const dressPikes=(f,sh,x,y)=>{const L=LOT_DRESS;sh(x-1,y+7,9,2);for(let i=0;i<16;i++){const a=Math.round(i/3);f(L.wood[1],x+a,y+6-i,1,1);f(L.wood[2],x+6-a,y+6-i,1,1)}
    for(let i=0;i<17;i++)f(L.wood[0],x+3,y+7-i,1,1);for(const [a,b] of [[5,-11],[1,-11],[3,-12]])f(L.iron[0],x+a,y+b,1,2);f(L.sack[1],x+2,y-3,3,1)},
  dressShields=(f,sh,x,y)=>{const L=LOT_DRESS;sh(x-1,y+7,11,2);L.shield.forEach((c,i)=>{const a=x+i*4;f(L.iron[2],a+1,y+1,3,6);f(L.iron[2],a,y+2,5,4);f(c,a+1,y+2,3,4);f(L.iron[0],a+2,y+3,1,2)})},
  dressChest=(f,sh,x,y)=>{const L=LOT_DRESS;sh(x-1,y+7,10,2);f(L.wood[2],x,y+2,8,5);f(L.wood[1],x,y+1,8,2);f(L.wood[0],x+1,y+1,6,1);f(L.iron[2],x+1,y+1,1,6);f(L.iron[2],x+6,y+1,1,6);f(L.iron[0],x+3,y+3,2,2)},
  dressCoal=(f,sh,x,y)=>{const C=LOT_DRESS.coal;sh(x-1,y+7,10,1);f(C[1],x,y+4,8,3);f(C[1],x+1,y+2,6,2);f(C[2],x+2,y+1,4,1);f(C[2],x+5,y+3,3,4);f(C[0],x+2,y+2,2,1);f(C[0],x+1,y+4,1,1);f(C[0],x+4,y+5,1,1)},
  dressIngots=(f,sh,x,y)=>{const I=LOT_DRESS.iron;sh(x-1,y+7,11,1);for(const [a,b] of [[0,5],[3,5],[6,5],[1,3],[4,3]]){f(I[1],x+a,y+b,3,2);f(I[0],x+a,y+b,2,1);f(I[2],x+a+2,y+b+1,1,1)}},
  dressBale=(f,sh,x,y)=>{const L=LOT_DRESS,Y=L.hay;sh(x-1,y+7,10,2);f(Y[1],x,y+1,8,6);f(Y[0],x,y+1,8,2);f(Y[2],x+7,y+2,1,5);f(Y[2],x+1,y+5,5,1);f(L.wood[2],x+2,y+1,1,6);f(L.wood[2],x+5,y+1,1,6)},
  dressTrough=(f,sh,x,y)=>{const L=LOT_DRESS;sh(x-1,y+7,11,2);f(L.wood[2],x,y+3,9,4);f(L.wood[1],x,y+2,9,2);f(L.water,x+1,y+2,7,1);f(L.wood[3],x,y+6,1,2);f(L.wood[3],x+8,y+6,1,2)};
const DRESS_GOOD={barrel:dressBarrel,crate:dressCrate,sack:dressSack,pikes:dressPikes,shields:dressShields,chest:dressChest,coal:dressCoal,ingots:dressIngots,bale:dressBale,trough:dressTrough};
// (a trade's pile, P.theme of LOT_DRESS.theme: its things in their order, the tall one first where it stands before its building)
const dressTrade=(f,W,H,P,h)=>{const T=LOT_DRESS.theme[P.theme],n=T.of.length,o=T.mix?Math.floor(h(3,1)*n):P.s?0:2;
  dressPile(W,H,P,h,n,(k,x,y,i)=>{const kind=T.of[(i+o)%n];f.good(kind,x,y,DRESS_GOOD[kind])})};
// (a hide pegged out to dry, fine px: H its body, L its legs, P the pegs)
const DRESS_HIDE=['P...HHH...P','.LLHHHHHLL.','..HHHHHHH..','..HHHHHHH..','..HHHHHHH..','.LLHHHHHLL.','P...HHH...P'];
const DRESS_ART={
  karn:{
    // a plot of kale in a dry-stone wall (its gap to the front); else a log stack under a slate lean-to, cut blocks before it
    garden(f,sh,W,H,P,h,rank,C,lie){const f0=f,L=LOT_DRESS,x0=3,x1=W-4,y0=6,y1=H-5;
      if(h(7,1)<L.other){const n=Math.max(2,Math.floor((W-8)/5)),bays=Math.round(W/32),bw=(W-4)/bays;
        for(let i=0;i<bays;i++)[f,sh]=f0.prop(P.snow?'snowStack':'logStack',2+bw*(i+.5),14,bw/28);
        f(C.slate[2],2,1,W-4,2);f(C.slate[0],2,3,W-4,2);f(C.slate[1],2,5,W-4,2);sh(2,7,W-4,2);
        f(C.log[3],3,7,1,17);f(C.log[3],W-4,7,1,17);
        for(let r=0;r<3;r++)for(let i=0;i<n-r;i++){const x=4+i*5+r*2.5|0,y=19-r*5;f(C.log[3],x,y,5,5);f(C.log[1],x+1,y+1,3,3);f(C.log[0],x+1,y+1,2,2)}sh(3,24,W-6,2);
        for(let i=0,y=H-10;i<(H>40?3:1);i++,y-=8){const x=i%2?W-13:4;f0.prop('blocks',x+4.5,y+6);sh(x,y+7,10,2);f(C.stone[2],x,y+2,9,5);f(C.stone[0],x,y,9,2);f(C.stone[3],x+8,y+2,1,5);f(C.stone[1],x+1,y+2,7,1)}return}
      lie(()=>f(C.soil[1],x0,y0,x1-x0+1,y1-y0+1));for(let y=y0+2;y<y1-2;y+=5){lie(()=>f(C.soil[0],x0+1,y+3,x1-x0-1,1));for(let x=x0+2;x<x1-2;x+=3+(h(x,y)<.3?1:0)){const k=f.plant('kale',x+1.5,y+3,.5);k(C.kale[0],x,y,3,3);k(C.kale[1],x,y,2,2);if(h(y,x)<.5)k(C.kale[2],x,y,1,1)}}
      const wall=(a,b,w,hh)=>{f(C.stone[3],a,b,w,hh);for(let i=0;i<(w>hh?w:hh);i+=3){const q=h(a+i,b+i*7);f(C.stone[q<.4?1:2],w>hh?a+i:a,w>hh?b:b+i,w>hh?2:w,w>hh?hh-1:2)}f(C.stone[0],a,b,w,1);sh(a,b+hh,w,1)},mid=(x0+x1)>>1;
      {const s=P.snow?'drystone:snow':'drystone',a=(x0-.5)/2,b=(x1+1.5)/2,c=(y0-.5)/2,d=(y1+3.5)/2,m=mid/2+.5;for(const q of [[a-1,c,b+1,c],[a,c,a,d],[b,c,b,d],[a-1,d,m-2.5,d],[m+2.5,d,b+1,d]])[f,sh]=f0.row(s,...q)}
      wall(x0-2,y0-4,x1-x0+5,4);wall(x0-2,y0,3,y1-y0+4);wall(x1,y0,3,y1-y0+4);wall(x0-2,y1+1,mid-x0-1,4);wall(mid+3,y1+1,x1-mid,4)},
    // cut blocks, logs, barrels and crates by a shop's wall (or before it)
    goods(f,sh,W,H,P,h,rank,C){dressPile(W,H,P,h,4,(k,x,y)=>{
      if(k===0)f.good('blocks',x,y,(f,sh)=>{sh(x,y+7,10,2);f(C.stone[2],x,y+2,9,5);f(C.stone[0],x,y,9,2);f(C.stone[3],x+8,y+2,1,5)});
      else if(k===1)f.good('billets',x,y,(f,sh)=>{sh(x,y+7,10,2);for(const [a,b] of [[0,3],[4,3],[2,0]]){f(C.log[3],x+a,y+b,4,4);f(C.log[1],x+a+1,y+b+1,2,2);f(C.log[0],x+a+1,y+b+1,1,1)}});
      else if(k===2)f.good('barrel',x,y,dressBarrel);else f.good('crate',x,y,dressCrate)})},
    // a stone bench by its front, a brazier glowing beside it
    bench(f,sh,W,H,P,h,rank,C){const x=P.s>0?2:W-17,bx=P.s>0?W-9:3;
      f.prop('brazier',bx+3.5,H-6,1);
      [f,sh]=f.prop(P.snow?'snowSeat':'stoneSeat',x+7.5,H-7,.94);
      sh(x,H-8,15,2);f(C.stone[2],x+1,H-10,3,3);f(C.stone[2],x+11,H-10,3,3);f(C.stone[1],x,H-13,15,3);f(C.stone[0],x,H-13,15,1);
      sh(bx,H-6,7,2);f(C.stone[3],bx+2,H-10,3,4);f(C.stone[2],bx,H-13,7,3);f(C.ember[2],bx+1,H-14,5,1);f(C.ember[1],bx+1,H-15,5,1);f(C.ember[0],bx+2,H-16,3,1)}},
  ashgor:{
    // a tanning yard on trampled earth: hides pegged out to dry (a dark edge, its legs out to black pegs), meat drying on a rack, bones;
    // else a pen of sharpened stakes, hay in it, a skull post
    garden(f,sh,W,H,P,h,rank,C,lie){const f0=f,x0=3,x1=W-4,y0=5,y1=H-4;lie(()=>{for(let y=y0;y<y1;y++){const e=Math.max(0,4-Math.min(y-y0,y1-1-y))*2,a=e+Math.floor(h(1,y)*3),b=e+Math.floor(h(2,y)*3);f(C.earth[0],x0+a,y,x1-x0-a-b,1);if(h(3,y)<.5)f(C.earth[1],x0+a+Math.floor(h(4,y)*(x1-x0-a-b)),y,2,1)}});
      if(h(7,1)<LOT_DRESS.other){const a=x0/2+.5,b=x1/2,c=y0/2,d=y1/2+1.5,m=(x0+x1)/4;
        f0.row('stakes',a-.5,c,b+.5,c);f0.row('stakes',a,c,a,d);f0.row('stakes',b,c,b,d);f0.row('stakes',a-.5,d,m-2.2,d);f0.row('stakes',m+2.2,d,b+.5,d);
        f0.prop('skullPost',x1-3,y1-3,.82);[f,sh]=f0.prop('haystack',x0+10,y0+9,.4);f(C.hay[1],x0+5,y0+5,10,7);f(C.hay[0],x0+6,y0+5,8,5);
        const stake=(a,b)=>{f(C.pole[1],a,b+1,2,7);f(C.pole[0],a,b+1,1,6);f(C.pole[2],a,b,1,1)};for(let a=x0;a<=x1-1;a+=3){stake(a,y0-4);if(Math.abs(a-(x0+x1)/2)>4)stake(a,y1-4)}
        for(let b=y0;b<y1-3;b+=3){stake(x0,b);stake(x1-1,b)}sh(x0,y1+4,x1-x0+1,1);
        const sx=x1-6;f(C.pole[1],sx+2,y1-14,2,12);sh(sx+2,y1-2,4,1);dressSkull(f,C,sx,y1-17);return}
      const hide=(a,b,c)=>lie(()=>{DRESS_HIDE.forEach((r,y)=>[...r].forEach((ch,x)=>{if(ch==='.')return;f(C.hide[3],a+x,b+y+1);f(ch==='H'?C.hide[c]:ch==='L'?C.hide[c+1]:C.black,a+x,b+y)}));for(let k=0;k<3;k++)f(C.hide[c+1],a+4+Math.floor(h(a+k,b)*4),b+2+Math.floor(h(b,a+k)*4),2,1)}),
        rack=(a,b)=>{const [f,sh]=f0.prop('meatRack',a+5.5,b+11,1);sh(a,b+12,11,1);f(C.pole[1],a,b,2,12);f(C.pole[1],a+9,b,2,12);f(C.pole[2],a,b,11,1);for(let x=a+3;x<a+9;x+=2){f(C.ox[1],x,b+1,1,5+(x%4?0:1));f(C.ox[0],x,b+1,1,2)}};
      if(H>40){hide(7,8,0);rack(10,26);hide(9,46,h(3,3)<.5?0:1)}else if(W>40){hide(7,10,0);rack(24,8);if(W>60)hide(42,12,1)}else{hide(6,10,h(3,3)<.5?0:1);rack(19,7)}
      lie(()=>{for(let i=0;i<4;i++)f(C.bone[h(i,9)<.5?0:1],x0+3+Math.floor(h(i,10)*(x1-x0-6)),y1-2-(i%2)*2,3,1)})},
    // rolled hides, sacks and barrels by a shop's wall (or before it), a horned skull on them now and then
    goods(f,sh,W,H,P,h,rank,C){dressPile(W,H,P,h,3,(k,x,y)=>{
      if(k===0)f.good('hides',x,y,(f,sh)=>{sh(x,y+6,10,2);f(C.hide[2],x,y+1,9,5);f(C.hide[1],x,y+1,9,3);f(C.hide[0],x+1,y+1,7,1);f(C.hide[3],x+8,y+1,1,5);f(C.ox[1],x+3,y+1,1,5);f(C.ox[1],x+6,y+1,1,5)});
      else if(k===1)f.good('sack',x,y,dressSack);else f.good('barrel',x,y,dressBarrel)});
      if(h(4,1)<.5){
        const x=P.s>0?5:P.s<0?W-11:W/2-3,y=P.s?H-24:3;
        const [ink]=f.prop('skull',x+3,y+3,.65);
        dressSkull(ink,C,x,y)
      }},
    // a fire ring of stones by its front, a log to sit on; a pole with a horned skull and an oxblood rag
    bench(f,sh,W,H,P,h,rank,C,lie){const x=P.s>0?3:W-15,lx=P.s>0?2:W-14,sx=P.s>0?W-7:5;
      lie(()=>f(C.earth[1],x+1,H-15,11,7));
      f.prop('logSeat',lx+6,H-3,.79);
      f.prop('standard',sx+1,H-6,1);
      [f,sh]=f.prop('hearth',x+6,H-11,.91);
      for(let i=0;i<8;i++){const a=i/8*Math.PI*2;f(C.stone[i%2],x+5+Math.round(Math.cos(a)*5),H-12+Math.round(Math.sin(a)*3),2,2)}
      f(C.ember[2],x+3,H-13,6,3);f(C.ember[1],x+4,H-14,4,2);f(C.ember[0],x+5,H-15,2,2);sh(x,H-7,13,1);
      sh(lx,H-3,12,1);f(C.pole[1],lx,H-6,12,3);f(C.pole[0],lx,H-6,12,1);f(C.hide[0],lx,H-6,2,3);
      f(C.pole[1],sx,H-24,2,18);sh(sx,H-6,4,1);dressSkull(f,C,sx-2,H-27);
      f(C.ox[1],sx+2,H-22,4,6);f(C.ox[0],sx+2,H-22,4,2);f(C.black,sx+2,H-19,4,1)}},
  sylvan:{
    // a flower bed in a living hedge of round bushes, a path of pale stones to it; else a young tree over herbs, a lantern by it
    garden(f,sh,W,H,P,h,rank,C,lie){const f0=f,x0=4,x1=W-5,y0=7,y1=H-5;
      const bush=(a,b,r)=>{const f2=f.plant('bush',a+r/2,b+r,r*.21);f2(C.leaf[0],a,b+1,r,r);f2(C.leaf[1],a,b,r,r-1);f2(C.leaf[2],a+1,b,r-2,r-2);f2(C.leaf[3],a+1,b,1,1);sh(a,b+r+1,r,1)},
        lamp=(a,b)=>{const [f2,s2]=f0.prop('moonLamp',a+2,b+12,.56);s2(a,b+12,4,1);f2(C.bark[1],a+1,b+3,2,9);f2(C.moon[2],a,b,4,4);f2(C.moon[1],a,b,3,3);f2(C.moon[0],a+1,b+1,1,1);f2(C.gold,a,b-1,4,1)};
      if(P.dry||h(7,1)<LOT_DRESS.other){lie(()=>f(C.soil[1],x0,y1-10,x1-x0,9));
        const tx=(x0+x1)>>1,ty=H>40?y0+12:y0-2,herb=f.ink;for(let x=x0+1;x<x1-1;x+=2)if(h(x,3)>.2){if(x%4===1)f.plant('herb:'+(h(x,4)<.3?5:3),x+.5,y1-6+(x%3),.6);herb(C.leaf[2],x,y1-8+(x%3),1,2);if(h(x,4)<.3)herb(C.bloom[0],x,y1-9+(x%3),1,1)}
        [f,sh]=f.tree(P.dry?'acacia':'apple',tx+1.5,ty+20,12);sh(tx-6,ty+20,14,2);f(C.bark[2],tx,ty+9,3,11);f(C.bark[1],tx,ty+9,1,11);
        for(const [a,b,r] of [[-7,2,9],[0,0,9],[-4,-4,9],[-2,5,8]]){f(C.leaf[1],tx+a,ty+b,r,r);f(C.leaf[2],tx+a+1,ty+b,r-3,r-3)}for(let i=0;i<6;i++)f(C.leaf[3],tx-5+Math.floor(h(i,5)*12),ty-3+Math.floor(h(i,6)*9),1,1);
        if(rank)for(let i=0;i<3;i++)f(C.fruit[i],tx-4+i*4,ty+4+(i%2)*3,1,1);lamp(P.s>0?x1-3:x0-1,y1-14);return}
      lie(()=>{f(C.soil[1],x0+1,y0+1,x1-x0-1,y1-y0-1);f(C.soil[0],x0+2,y0+2,x1-x0-3,y1-y0-3)});
      for(let y=y0+3;y<y1-2;y+=2)for(let x=x0+3;x<x1-2;x+=2){const q=h(x,y);if(q<.12)continue;const b=Math.floor(h(y,x)*(rank?5:3))%5;if((x+y*2)%6===1)f.plant('herb:'+[5,3,1,2,4][b],x+1,y+2,.6);f.ink(C.leaf[q<.5?1:2],x,y+1,2,1);f.ink(C.bloom[b],x,y,1+(q>.7?1:0),1)}
      for(let a=x0-3;a<=x1;a+=4)bush(a,y0-5,5);for(let b=y0;b<y1-1;b+=4){bush(x0-3,b,4);bush(x1,b,4)}
      const mx=(x0+x1)>>1;lie(()=>{for(let i=0;i<2;i++){f(C.path[1],mx-2+(i%2),y1+1+i*2,4,2);f(C.path[0],mx-2+(i%2),y1+1+i*2,3,1)}})},
    // baskets of fruit, jars and crates by a shop's wall (or before it)
    goods(f,sh,W,H,P,h,rank,C){dressPile(W,H,P,h,3,(k,x,y,i)=>{
      if(k===0)f.good('basket',x,y,(f,sh)=>{sh(x,y+7,9,2);f(C.wicker[2],x,y+2,8,5);f(C.wicker[1],x+1,y+2,6,4);for(let j=0;j<3;j++)f(C.wicker[0],x+1+j*2,y+3+(j%2),1,1);for(let j=0;j<3;j++)f(C.fruit[Math.floor(h(i,j)*3)],x+1+j*2,y+(j%2),2,2)});
      else if(k===1)f.good('jar',x,y,(f,sh)=>{sh(x,y+7,7,2);f(C.jar[1],x+1,y+1,5,6);f(C.jar[0],x+1,y+1,3,5);f(C.jar[1],x+2,y,3,1);f(C.bloom[4],x+1,y+3,5,1)});
      else f.good('crate',x,y,dressCrate)})},
    // a moon lantern on its post by its front, a planter of flowers beside it
    bench(f,sh,W,H,P,h,rank,C){const lx=P.s>0?4:W-8,px=P.s>0?W-15:4;
      f.prop('planter',px+6,H-6,.92);
      [f,sh]=f.prop('moonLamp',lx+2,H-5,.91);
      sh(lx,H-5,5,2);f(C.bark[1],lx+1,H-20,2,15);f(C.bark[0],lx+1,H-20,1,15);f(C.moon[2],lx-1,H-25,5,5);f(C.moon[1],lx-1,H-25,4,4);f(C.moon[0],lx,H-24,2,2);f(C.gold,lx-1,H-26,5,1);
      sh(px,H-6,12,2);f(C.bark[2],px,H-11,12,5);f(C.bark[1],px,H-11,12,1);f(C.leaf[1],px,H-14,12,3);f(C.leaf[2],px+1,H-14,10,1);for(let i=0;i<6;i++)f(C.bloom[Math.floor(h(5,i)*5)],px+1+i*2,H-15+(i%2),1,1)}}};
// the buildings themselves among the parties, each by its front edge: every holding's (HoldingObject draw, estates.js)
function lotEnts(ents,cam,V){for(const t of TOWNS)t.draw(ents,cam,V)}
function lotProject(t,l){
  const w=t.work;
  return w&&(w.lot?w.lot===l.id:w.k===l.k||(w.k==='wall'||w.k==='lines')&&l.k==='centre')
}
// one holding's buildings; the centre flies the owner's flag and carries the name
function holdingEnts(t,ents,cam,V){
  if(!t.lots||Math.hypot(t.x-P.x,t.y-P.y)>V+340)return;const now=facCol(t),live0=inSight(t.x,t.y),W3=typeof World3D!=='undefined'&&World3D.live()&&World3D.lots||null;if(live0)t._memCol=now;const col=live0?now:t._memCol||now;
    for(const l of t.lots){const N=l.n*TILE,X=Math.round(l.x*TILE-cam.x),Y=Math.round((l.y+l.n)*TILE-cam.y);if(X>VW||X+N<0||Y-N>VH+20||Y<-12)continue;const [bx,by,bn,k]=lotDrawBox(l,X,Y,N);
      // (its shadow, in the shadow pass: where its building is drawn, as you last saw it outside your sight; none while it is going up)
      const live=inSight((l.x+l.n/2)*TILE,(l.y+l.n/2)*TILE),sm=live?l.st!=='building'&&lotSprite(t,l):(seenTile(l.x,l.y)||seenTile(l.x+l.n-1,l.y+l.n-1))&&(l._mem||lotSprite(t,l));
      // (its flag in the 3D view, its building laid there: on its model's roof, an entry of its own (buildings3d.js Lots3D spot; the
      //  owner, 2026-12-15: "Can you fix flags like this? It seems weird not correct scale": it stood on a card at its building's front)
      const ex=(l.x+l.n/2)*TILE,ey=(l.y+l.n)*TILE-1,fl=l.k==='centre'&&sm&&sm.flag&&(live?l.st:l._memSt||l.st)!=='ruined',q3=fl&&W3?W3.spot(l,sm.flag[0],sm.flag[1],sm.width):null;
      if(q3)ents.push({x:q3[0],y:q3[1],lx:ex,ly:ey,f:()=>drawFlag(holdingFlag(t,col),q3[0]-cam.x,q3[1]-cam.y-World3D.high(q3[2]),t.seed,HOLD_FLAG)});
      const work=lotProject(t,l),site=l.st==='building'||work&&l.st==='built';
      const crew=live&&site&&W3&&W3.crew?.(ents,cam,t,l);
      if(live&&W3&&l.k==='house'){
        const model=W3.lots?.get(l);
        if(model?.guard&&model.mesh.visible)Barracks3D.sentry(t,model,PEN_ENTS,cam);
        if(model?.paddock&&model.mesh.visible&&l.st==='built')Stable3D.horse(model,PEN_ENTS,cam,Quarters.mounted(t))
      }
      ents.push({x:ex,y:ey,lot:l,town:t,sh:sm&&sm.sh?[scaledPic(sm.sh,k),bx,by]:null,f:()=>{
        // outside your sight: the building as you last saw it (fog.js), or nothing if you never saw its ground
        if(!live){if(!seenTile(l.x,l.y)&&!seenTile(l.x+l.n-1,l.y+l.n-1))return;const m=l._mem||lotSprite(t,l);drawLot(t,l,m,bx,by,bn);depthPic(scaledPic(m,k),bx,by);drawRotors(m,bx,by,l.seed,true,k);if(l.k==='centre'&&(l._memSt||l.st)!=='ruined'){if(m.flag&&!q3)drawFlag(holdingFlag(t,col),bx+m.flag[0]*k,by+m.flag[1]*k,t.seed,HOLD_FLAG);holdingPlaque(t,cam,by+Math.min(0,m.flag?m.flag[1]*k:0),false)}return}
        const s=lotSprite(t,l);l._mem=s;l._memSt=l.st;
        if(l.st!=='building'){drawLot(t,l,s,bx,by,bn);depthPic(scaledPic(s,k),bx,by);drawRotors(s,bx,by,l.seed,false,k)}
        if(site&&!crew)drawSite(s,bx,Y,bn,work?workProg(t):0,l.st==='built',l.seed,t.races?.[0]);
        // (its forge's fire burning: hearths.js; its building laid in the 3D view: standing in its hearth)
        const o3=W3?.lots?.get(l);if(o3?.mesh?.visible)Hearths.burn(l,o3);else hearthFire(t,l,s,bx,by,bn);
        if(l.k!=='nook'||!W3?.small.has(l))nightLot(t,l,s,bx,by,bn,W3&&World3D.now?W3.lots.get(l):null);// (its windows, lantern and braziers at night: nightlights.js)
        if(ESTATES[l.k]&&sabotaged(t,l.k))smokePuffs(X+N/2,Y-N*.6);
        if(l.k==='centre'&&l.st!=='ruined'){if(s.flag&&!q3)drawFlag(holdingFlag(t,col),bx+s.flag[0]*k,by+s.flag[1]*k,t.seed,HOLD_FLAG);holdingLabel(t,cam,bx,Y,bn,s.flag?s.flag[1]*k:0)}}});// (no estate's name under it near you: no words on the map's places, the owner, 2026-11-08; its tip names it)
      if(l.k==='port'&&l.st==='built'&&!W3?.ports)for(const o of estateBoats(t,bldLv(t,'port')))ents.push({x:o.x,y:o.y,f:()=>drawMoored(o,cam)});
      if(l.k==='pasture'&&l.st==='built'&&live)penEnts(t,PEN_ENTS,cam)}// (its herd, inside its fence: critters.js; with those who move, PEN_ENTS)
  TownWall.ents(t,ents,cam);// (its ring of walls: world/townwalls.js)
  WallTorches.ents(t,PEN_ENTS,cam);// (the torches on them: walltorches.js)
  if(MapCam.shows('watch')){WallWatch.ents(t,PEN_ENTS,cam);TownWatch.ents(t,PEN_ENTS,cam)}// (its garrison on them, with those who move: world/wallwatch.js; without walls, and its estates' guards: townwatch.js)
}
/* a building site: what is built so far (from the ground up, as the work goes on) behind scaffolding; for an upgrade (full) the
   building stands whole with scaffolding against its side. Its crew, of the holding's people (race), by the site's size
   (SITE.crew): builders on the planks, each walking to a spot (SITE.spots along it, by a hash), hammering there SITE.swings
   overhead blows (the soldiers' frames, people.js), a spark at each strike, then on to the next; one more on the ground
   carrying planks in and going back for more (the owner, 2026-11-04: "add all three"). Drawn only, from the clock and the site's seed */
const SITE={walk:1.2,swing:.42,swings:3,spots:5,crew:[[16,1,0],[32,1,1],[999,2,1]],carry:5};
function drawSite(s,X,Y,N,p,full,seed,race){
  const top=Math.round(N*.82),h=full?N:Math.max(2,Math.round(top*p));
  if(!full&&h>0){const c=s._f&&s._fr===sceneRes()?s._f:s,q=c.width/N;ctx.drawImage(c,0,c.width-h*q,c.width,h*q,X,Y-h,N,h)}// (a centre's at its finer picture: lotFine)
  const x0=full?X+(N>>1):X+1,x1=X+N-2,poles=full?[x0,x1]:N>16?[x0,X+(N>>1),x1]:[x0,x1];scaffold(poles,x0,x1,Y,top,seed);
  const ly=full?Y-Math.round(top/2):Math.max(Y-top+2,Y-h-1);
  siteCrew(N,seed,X,x0,x1,(i,x,pose,face,strike,load)=>{
    const y=i<0?Y+1:i?Math.min(Y-2,ly+6):ly;
    if(strike)spark(x+face*5,y-9);
    drawFig(figWorker('builder',race||'human',(seed+(i<0?3:i))%4,pose,load),x,y,face)
  })
}
// Plank workers and the carrier share their walk and swing timing in both views.
function siteCrew(N,seed,X,x0,x1,place){
  const now=performance.now(),span=Math.max(1,x1-x0-4);
  const S=SITE,[,nb,carry]=S.crew.find(c=>N<=c[0]),T=S.walk+S.swings*S.swing,spot=(i,n)=>x0+2+Math.round(hash(n,seed+i*977,31)*span);
  for(let i=0;i<nb;i++){/* a builder: walking to his spot, then hammering there */
    const t=now/1000+(seed%97)*.37+i*1.9,n=Math.floor(t/T),c=t-n*T,a=spot(i,n-1),b=spot(i,n);let x,pose,strike=false,face=b>=a?1:-1;
    if(c<S.walk){x=Math.round(a+(b-a)*c/S.walk);pose=b===a?0:figPose(Math.floor(c*6),true)}
    else{x=b;const q=(c-S.walk)/S.swing,f=Math.floor((q%1)*3);pose=12+f;strike=f===1&&(q%1)<.45}
    place(i,x,pose,face,strike)}
  if(carry){/* the plank carrier: in from the side, loaded, and back out for more */
    const t=now/1000+(seed%53)*.41,L=S.carry,n=Math.floor(t/L),c=(t-n*L)/L,inw=n%2===0,sx=X-6,ex=X+(N>>1),x=Math.round(inw?sx+(ex-sx)*c:ex+(sx-ex)*c);
    place(-1,x,figPose(Math.floor(t*6),true),inw?1:-1,false,inw)}
}
// (a hammer's spark at (x, y): a fine px's bright heart, its arms orange)
const spark=(x,y)=>{const u=1/sceneRes();rect(ctx,'#ffb040',x-u,y,3*u,u);rect(ctx,'#ffb040',x,y-u,u,3*u);rect(ctx,'#fff4c0',x,y,u,u)};
/* (its scaffolding at the lab's scale (a fine px u: render.js sceneRes): poles two fine px across, lit on their left, lashed where
   the planks cross them; a plank every 6 px up, lit on its top, its shade under it; a brace across every other bay. SCAFFOLD: its
   colours, pole lit and shaded, plank top, face and shade, lashing, brace) */
const SCAFFOLD={pole:['#a8845a','#6a4a30'],plank:['#c8a272','#8e6a44','rgba(20,16,12,.35)'],lash:'#3e2e22',brace:'#7a5a38'};
function scaffold(poles,x0,x1,Y,top,seed){const u=1/sceneRes(),S=SCAFFOLD;
  for(let i=0;i+1<poles.length;i++){if((i+(seed|0))%2)continue;const a=poles[i]+2*u,b=poles[i+1],h=Math.min(top-2,12),n=Math.round((b-a)/u);for(let j=0;j<=n;j++)rect(ctx,S.brace,a+j*u,Y-2-Math.round(j*h/n/u)*u,u,u)}
  for(const px of poles){rect(ctx,S.pole[0],px,Y-top,u,top);rect(ctx,S.pole[1],px+u,Y-top,u,top);rect(ctx,S.pole[0],px,Y-top-u,2*u,u)}
  for(let y=Y-4;y>Y-top;y-=6){rect(ctx,S.plank[0],x0-u,y,x1-x0+4*u,u);rect(ctx,S.plank[1],x0-u,y+u,x1-x0+4*u,u);rect(ctx,S.plank[2],x0,y+2*u,x1-x0+2*u,u);for(const px of poles)rect(ctx,S.lash,px,y+2*u,2*u,u)}}
// (smoke over a sabotaged estate from (x, y): puffs rising, drifting and fading, each a lump of fine px lit along its top)
function smokePuffs(x,y){const now=performance.now()/1000,u=1/sceneRes();
  for(let i=0;i<8;i++){const ph=(now*.35+i/8)%1,q=v=>Math.round(v/u)*u,px=q(x-1+Math.sin(ph*6+i)*3+ph*5),py=q(y-ph*20),s=(ph<.3?2:3)*u,dk=ph<.3;ctx.globalAlpha=(1-ph)*.6;
    rect(ctx,dk?'#4a4440':'#7a7470',px,py+u,s+2*u,s);rect(ctx,dk?'#5e5854':'#948e88',px+u,py,s,u)}ctx.globalAlpha=1}
// placing a building by hand: its ghost under the pointer, its tiles green where it may stand and red where not; a holding's own
// building's free slots outlined (LOT_GRID, lots.js placeSlots), the pointer there or not: a phone has none till you touch
function drawPlace(cam){
  const pl=G.place,t=townBy(pl.town);if(!t)return;
  if(pl.slots){const M=pl.n*TILE;ctx.fillStyle='rgba(120,220,110,.12)';ctx.strokeStyle='rgba(120,220,110,.6)';ctx.lineWidth=1;for(const [sx,sy] of pl.slots){const X=sx*TILE-cam.x,Y=sy*TILE-cam.y;if(X>VW||Y>VH||X+M<0||Y+M<0)continue;ctx.fillRect(X,Y,M,M);ctx.strokeRect(X+.5,Y+.5,M-1,M-1)}}
  if(!G.mouse.in)return;const n=pl.n,N=n*TILE,{x,y}=placeAt(MapCam.at(G.mouse).x,MapCam.at(G.mouse).y,n,t,pl.k),ok=placeOk(t,pl.k,x,y,n),X=x*TILE-cam.x,Y=y*TILE-cam.y;
  if(!pl._s){const s={culture:holdingCulture(t),people:t.races[0],seed:pl.seed,env:climAt(t.x,t.y)},b=PX.MODEL_SIZES.types[pl.type]?PX.buildingModel({...s,type:pl.type}):PX.clusterModel({...s,kind:pl.type});pl._s=b.img}
  ctx.fillStyle=ok?'rgba(120,220,110,.28)':'rgba(230,90,80,.32)';ctx.fillRect(X,Y,N,N);ctx.globalAlpha=.75;const [bx,by,bn]=lotDrawBox({k:pl.k},X,Y+N,N);ctx.drawImage(pl._s,bx,by,bn,bn);ctx.globalAlpha=1;// (as it will stand: drawLot's box)
  ctx.strokeStyle=ok?'#78dc6e':'#e65a50';ctx.lineWidth=1;ctx.strokeRect(X+.5,Y+.5,N-1,N-1);
  txt('Place the '+(pl.k==='house'?'house':ESTATES[pl.k].n.toLowerCase())+' of '+t.name+', click to build, Esc to stop',VW/2,VH-8,'#e8b94a','center');
}
// over a holding's centre, its bar (holdingPlaque): in sight, with the lords inside. The holding flies one flag, its owner's, from its centre.
function holdingLabel(t,cam,X,Y,N,fy=0){holdingPlaque(t,cam,Y-N+Math.min(0,fy),true)}// (over its flag, if it flies one higher than its roof)
/* a holding's bar over it (the owner, 2026-11-10: "a panel bar above holding to show name (once discovered), lord crown visit icon and
   lock icon in one place"): a dark plank, edged, its words and marks in a row: a padlock while its gate will not have you (GATE_LOCK),
   its name once you have discovered it (else its kind, greyed: Discovery.nameOf), a small crown for each lord inside (lordCrown; in
   your sight only: no one is seen inside from afar), a red "!" while it is besieged. Queued as the holding is drawn (in sight or as
   you last saw it), drawn over everything with the map's words (drawPlaques, render.js): never hidden by those who walk by it; a
   remembered one where you know the land, a little dimmer. Its owner's small shield before its name (plaqueShield; free folk's in
   plain brown). Then (the owner, 2026-11-11: its cloth ribbon "seems a bit off and not like ui": it was the map's own pixels, so it
   grew with the zoom, huge and blocky on a phone, its tails off the screen): a plate of the HUD's own (the main menu's buttons': a
   dark face in a thin gold frame, a black hairline and a dark band inside it, a diamond at each end), drawn on the screen's pixels at
   one size whatever the zoom (smaller only as the map is zoomed far out), its name in the titles' face (style.css --display).
   HOLD_PLAQUE, screen px at full size: its height, its sides' padding, the gap between its marks, how far over the holding it
   stands, at most so many crowns; art: screen px a pixel of its marks' pictures; text: its name's size; full: the zoom (screen px a
   map px) from which it is full size, least: its least share of that zoomed further out; stud: a diamond's side; its colours */
const HOLD_PLAQUE={on:false,h:30,pad:11,gap:5,over:10,most:4,art:2,text:15,full:2,least:.7,stud:7,
  face:['#2c241b','#14100c'],band:'#2b2218',edge:'#000000',trim:'#9a7a3e',trimHi:'#e2bd68',studFace:'#15110c',shadow:'rgba(0,0,0,.45)',
  name:'#f3e4bd',kind:'#a39a86',siege:'#ff6a60',free:'#8a7a5a',dim:.78};
// (the titles' face, read once off the page: style.css --display; a serif where there is none)
let PLAQUE_FONT=null;
const plaqueFont=()=>PLAQUE_FONT||(PLAQUE_FONT=(typeof getComputedStyle==='function'&&getComputedStyle(document.documentElement).getPropertyValue('--display').trim())||'Georgia, serif');
let PLAQUEQ=[];
function holdingPlaque(t,cam,top,live){PLAQUEQ.push({t,top:top+cam.y-LIFT_NOW,live})}
function lockPic(){const L=GATE_LOCK;if(!L.pic)L.pic=mkc(L.art[0].length,L.art.length,g=>L.art.forEach((r,y)=>[...r].forEach((c,x)=>{if(L.col[c]){g.fillStyle=L.col[c];g.fillRect(x,y,1,1)}})));return L.pic}
// (its owner's shield: a heater, flat-topped, in its colours with a pale down it, gold-rimmed, lit on its left; made once a colour)
const PLAQUE_SHIELD=['ooooooooo','orrrrrrro','oxxxpxxdo','oxxxpxxdo','oxxxpxxdo','oxxxpxxdo','.oxxpxdo.','.oxxpxdo.','..oxpdo..','...oxo...','....o....'],SHIELD_PICS=new Map();
function plaqueShield(col){let c=SHIELD_PICS.get(col);if(c)return c;const A=PLAQUE_SHIELD,C={o:'#120b05',r:'#c9a25a',x:col,p:PX.mix(col,'#ffffff',.45),d:PX.shade(col,.7)};
  c=mkc(A[0].length,A.length,g=>A.forEach((r,y)=>[...r].forEach((q,x)=>{if(!C[q])return;g.fillStyle=q==='x'&&x<3&&y<6?PX.mix(col,'#ffffff',.18):C[q];g.fillRect(x,y,1,1)})));SHIELD_PICS.set(col,c);return c}
/* (the bar's plate, in its own px (drawPlaques' transform): its shadow, its gold frame lit along its top, the black hairline and the
   dark band inside it, its face, a diamond at each end. x0, y0: its corner, w its width) */
function drawPlaquePlate(x0,y0,w){const H=HOLD_PLAQUE,h=H.h,s=H.stud,r=(x,y,ww,hh,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,ww,hh)};
  r(x0+1,y0+3,w,h,H.shadow);r(x0-1,y0-1,w+2,h+2,H.edge);r(x0,y0,w,h,H.trim);r(x0,y0,w,1,H.trimHi);r(x0+1,y0+1,w-2,h-2,H.edge);r(x0+2,y0+2,w-4,h-4,H.band);
  const g=ctx.createLinearGradient(0,y0+4,0,y0+h-4);g.addColorStop(0,H.face[0]);g.addColorStop(1,H.face[1]);r(x0+4,y0+4,w-8,h-8,g);
  for(const sx of [x0,x0+w]){ctx.save();ctx.translate(sx,y0+h/2);ctx.rotate(Math.PI/4);r(-s/2-1,-s/2-1,s+2,s+2,H.edge);r(-s/2,-s/2,s,s,H.trim);r(-s/2+1,-s/2+1,s-2,s-2,H.studFace);ctx.restore()}}
/* (the bars queued this frame, onto the screen with the map's words: render.js; the ctx's transform the world's). Each on the screen's
   own pixels, k of its full size by the zoom (HOLD_PLAQUE full, least), standing over its holding: its plate, then in a row its
   owner's shield, the padlock, its name (mapTxt, by that name: tests listen to it), the crowns, the siege's mark */
function drawPlaques(cam){const Q=PLAQUEQ;PLAQUEQ=[];if(!HOLD_PLAQUE.on||!Q.length)return;const H=HOLD_PLAQUE,m=ctx.getTransform(),sc=Math.hypot(m.a,m.b)||1,dpr=dprOf(),k=clamp(sc/dpr/H.full,H.least,1),U=dpr*k,A=H.art,st={font:plaqueFont(),px:H.text*k,weight:700};
  for(const p of Q){const t=p.t,lock=GATES.on&&!Gates.admits(t).ok,cr=p.live?lordsInside(t).slice(0,H.most).map(l=>FACS[l.fac].col):[],sg=p.live&&besieged(t);
    const known=Discovery.named(t),name=Discovery.nameOf(t),col=known?H.name:H.kind,pic=mapTxtPic(name,col,'left',sc,dpr,st),tw=(pic.width-2*pic.ox)/U,asc=(pic.oy-pic.ox)/U;
    const own=t.owner&&(t.owner==='player'||FACS[t.owner])?(p.live?facCol(t):t._memCol||facCol(t)):H.free,sh=plaqueShield(own),lp=lock?lockPic():null,cw=LORD_CROWN[0].length*A;
    const w=Math.round(H.pad*2+sh.width*A+H.gap+(lp?lp.width*A+H.gap:0)+tw+(cr.length?H.gap+cr.length*(cw+2)-2:0)+(sg?H.gap+3:0)),x0=-Math.round(w/2),y0=-(H.over+H.h),mid=y0+H.h/2;
    const wx=t.x-cam.x,wy=p.top-cam.y,ax=Math.round(m.a*wx+m.c*wy+m.e),ay=Math.round(m.b*wx+m.d*wy+m.f);
    // (one mark over its holding's own point, in the 3D view too: sprites3d.js layAt)
    layAt(wx,t.y-(typeof liftAt==='function'?liftAt(t.x,t.y):0)-cam.y,()=>{
    ctx.save();ctx.setTransform(U,0,0,U,ax,ay);ctx.imageSmoothingEnabled=false;if(!p.live)ctx.globalAlpha=H.dim;drawPlaquePlate(x0,y0,w);
    // (its marks and its name, in a row)
    let x=x0+H.pad;const art=c=>{ctx.drawImage(c,x,Math.round(mid-c.height*A/2),c.width*A,c.height*A);x+=c.width*A};
    art(sh);x+=H.gap;if(lp){art(lp);x+=H.gap}
    mapTxt(name,x,mid+asc/2,col,'left',st);x+=Math.round(tw);
    if(cr.length){x+=H.gap;for(const c of cr){art(lordCrown(c));x+=2}x-=2}
    if(sg&&Math.floor(performance.now()/400)%2){x+=H.gap;ctx.fillStyle=H.siege;ctx.fillRect(x,y0+7,3,H.h-19);ctx.fillRect(x,y0+H.h-10,3,3)}
    ctx.restore()})}}
/* (a lord inside: a small gold crown set with his realm's colour, dark-edged (the owner, 2026-11-10: "a weird blue square dot", a
   3-pixel square before; then "make a bar more interesting"); its pixels (o outline, h light, g gold, d shade, c his colour), made once a colour) */
const LORD_CROWN=['.o..o..o.','ohoohooho','ohoohooho','ohgghggho','ohhhhhhho','ogcgcgcdo','odddddddo','ooooooooo'],CROWN_PICS=new Map();
function lordCrown(col){let c=CROWN_PICS.get(col);if(c)return c;const A=LORD_CROWN,C={o:'#1a1512',h:'#fff0b0',g:'#e8b94a',d:'#a8761e',c:col};
  c=mkc(A[0].length,A.length,g=>A.forEach((r,y)=>[...r].forEach((q,x)=>{if(C[q]){g.fillStyle=C[q];g.fillRect(x,y,1,1)}})));CROWN_PICS.set(col,c);return c}
/* a gate that will not have you yet (world/gates.js): a gold padlock in the holding's bar (holdingPlaque); its pixels (o outline,
   h light, g gold, d shade, k keyhole), made once (lockPic) */
const GATE_LOCK={art:['..ooooo..','.oghhhgo.','.og...go.','.og...go.','.og...go.','ooooooooo','ohhhhhhgo','ohgggggdo','ohggkggdo','ohggkggdo','ogddddddo','ooooooooo'],
  col:{o:'#2a1a0a',h:'#fff0b0',g:'#e8b94a',d:'#a8761e',k:'#2a1a0a'},pic:null};

/* estates: fields, pastures, pits and piers lie flat on the tiles they keep; their buildings are lots like any other */
const ROCK_MAT={grass:'stone',frost:'stone',desert:'sandstone',swamp:'stone'};
// which way the water lies from a port's shore tile (its building's tile beside the water: lots.js pierSpot, its front middle
// first), and where its pier starts (the shore's edge)
function pierOf(t){
  const l=lotAt(t,'port');if(!l)return null;const s=pierSpot(l.x,l.y,l.n);if(!s)return null;const [a,b]={s:[0,1],e:[1,0],w:[-1,0],n:[0,-1]}[s.dir];
  return{dir:s.dir,x:s.tx*TILE+8+a*8,y:s.ty*TILE+8+b*8};
}
// the worked ground by its land (estateGround): what lies in a field's furrows (FURROW: the frost's snow, the swamp's standing water,
// each with a chance) and a pasture's marks over the ground itself (PEN: a, the grass grazed short, or showing through the frost's
// trampled snow, the desert's dry tufts, the swamp's rushes; b, the ground trodden bare: dirt, trampled snow, sand, mud and puddles),
// so a pen is the land it stands on, fenced. Between the grass and the frost by the snow's cover there (gfx/worldart.js snowCover).
// Both fade out toward an edge with no plot beyond (soft: px)
const FURROW={frost:[[228,234,242],.85],swamp:[[70,92,96],.3]},EDGE_SOFT=4;
const PEN={grass:{a:[[132,152,72],[150,164,84]],b:[[118,100,62],[100,86,54]]},frost:{a:[[112,124,92],[94,108,78]],b:[[190,198,212],[166,176,194]]},
  desert:{a:[[170,160,84],[142,134,66]],b:[[156,124,80],[138,108,68]]},swamp:{a:[[86,112,56],[70,94,46]],b:[[70,60,40],[84,106,108]]}};
// (a pen's rail fence at the lab's scale: its rail lit along its top, its shade beside it, a post every PEN_FENCE.post fine px, lit
// at its left, its cap pale; rail, post, cap, shade)
const PEN_FENCE={post:8,rail:['#b08a5a','#7a5a38'],posts:['#9a7444','#5a3e24'],cap:'#c8a070',shade:'rgba(30,24,12,.3)'};
// the flat part of an estate at its level, as one picture placed at (cv.x, cv.y) on the map, at the lab's scale (cv.z fine px a game
// px: WORLD_VIEW.build; drawn back to its size, drawLotGround); kept on its lot (l._eg) until its level changes: an estate pulled
// down and placed again elsewhere, or another world's holding of the same name, draws its own. stood: the 3D view's (l._eg3), what
// stands in its fields (stooks, haystacks, fruit trees, palms) not laid in but listed (cv.things: each its picture S and its foot
// fine px x, y on it), its shadow laid; a pen's exposed edges listed in cv.pens
function estateGround(t,k,lv,stood=false){
  const l=lotAt(t,k),p=bldSpots(t)[k],se=k==='farm'?farmSeason():'',K=stood?'_eg3':'_eg';if(!l||!p)return null;if(l[K]!==undefined&&l[K+'Lv']===lv&&l[K+'Se']===se)return l[K];l[K+'Lv']=lv;l[K+'Se']=se;// (a farm's again each season: its crops grow, worldart.js FARM.grow)
  const c=climAt(p.x,p.y),plots=plotsAt(t,k,lv),pier=k==='port'?pierOf(t):null,plen=pier?10+lv*6:0,tiles=[[l.x,l.y],[l.x+l.n-1,l.y+l.n-1],...plots];
  let x0=Math.min(...tiles.map(q=>q[0]))*TILE-2,y0=Math.min(...tiles.map(q=>q[1]))*TILE-2,x1=(Math.max(...tiles.map(q=>q[0]))+1)*TILE+2,y1=(Math.max(...tiles.map(q=>q[1]))+1)*TILE+2;
  if(pier){x0=Math.min(x0,pier.x-plen-6);x1=Math.max(x1,pier.x+plen+6);y0=Math.min(y0,pier.y-plen-6);y1=Math.max(y1,pier.y+plen+6)}
  const has=(x,y)=>plots.some(q=>q[0]===x&&q[1]===y),h=(x,y,s)=>hash(x,y,t.seed*7+s),SC=WorldArt.ensure().snow,z=Math.round(1/WORLD_VIEW.build),n2=TILE*z;
  // (a plot's land: how far into the frost by the snow's cover (0 the grass, 1 the frost), and its pen's colours there)
  const frOf=(tx,ty)=>c==='grass'||c==='frost'?Math.max(0,Math.min(1,(SC[ty*MW+tx]-.3)/.4)):0,penOf=fr=>{const A=PEN[c==='frost'?'grass':c],B=PEN.frost;return{a:A.a.map((q,i)=>mixc(q,B.a[i],fr)),b:A.b.map((q,i)=>mixc(q,B.b[i],fr))}};
  const crops=[],things=[],quarry=stood&&k==='quarry'?[]:null,pens=stood&&k==='pasture'?[]:null,cv=mkc((x1-x0)*z,(y1-y0)*z,g=>{
    for(const [tx,ty] of plots){const FX=tx*n2,FY=ty*n2,edge=(a,b)=>!has(tx+a,ty+b),f=(col,x,y,w,hh)=>rect(g,col,FX+x-x0*z,FY+y-y0*z,w||1,hh||1);// (against its building too: ragged into its yard; f: a fine px of the plot)
      // (how far a game px of the plot lies from an edge with no plot beyond, px)
      const eN=edge(0,-1),eS=edge(0,1),eW=edge(-1,0),eE=edge(1,0),ed=(x,y)=>Math.min(eW?x:9,eE?15-x:9,eN?y:9,eS?15-y:9),fr=frOf(tx,ty),hh=(x,y,s)=>h(FX+x,FY+y,s);
      if(k==='farm'){const up=stood?[]:null,crop=farmPlot(t,tx,ty,c,fr,ed,(col,x,y)=>f(hex(col),x*z,y*z,z,z),z,(col,x,y)=>f(hex(col),x,y,1,1),up);if(crop)crops.push(crop);
        if(up)for(const [S,X,Y] of up)things.push({S,x:FX-x0*z+X,y:FY-y0*z+Y})}// a field: its crop in rows of plants, what stands on it (gfx/worldart.js farmPlot, shaded by the fine px)
      else if(k==='pasture'){// grazing ground behind a rail fence (its herd walks on it: critters): the land's own ground, grazed,
        // trodden and fouled in patches (PEN) by the fine px, fewer toward an open edge
        const pn=penOf(fr),A=pn.a.map(hex),B=pn.b.map(hex);for(let y=0;y<n2;y++)for(let x=0;x<n2;x++){const n=wnoise2((FX+x)/z/5,(FY+y)/z/5,(t.seed%997)+61),q=hh(x,y,6),soft=Math.min(1,(ed(x/z|0,y/z|0)+1)/EDGE_SOFT);
          if(n>.58&&q<.8*soft)f(A[q<.4*soft?0:1],x,y);else if(n<.34&&q<.6*soft)f(B[hh(x>>1,y,7)<.3?1:0],x,y);else if(q<.07*soft)f(A[1],x,y)}
        if(pens){
          const x=tx*TILE,y=ty*TILE,X=x+TILE,Y=y+TILE;
          if(eN)pens.push([x,y,X,y]);
          if(eS)pens.push([x,Y,X,Y]);
          if(eW)pens.push([x,y,x,Y]);
          if(eE)pens.push([X,y,X,Y]);
          continue
        }
        const F=PEN_FENCE,S=F.post;
        for(const [on,y] of [[eN,2],[eS,n2-3]])if(on){f(F.rail[0],0,y,n2,1);f(F.rail[1],0,y+1,n2,1);f(F.shade,0,y+2,n2,1);for(let x=1;x<n2;x+=S){f(F.posts[0],x,y-2,1,4);f(F.posts[1],x+1,y-2,1,4);f(F.cap,x,y-2,2,1)}}
        for(const [on,x] of [[eW,1],[eE,n2-3]])if(on){f(F.rail[0],x,2,1,n2-2);f(F.rail[1],x+1,2,1,n2-2);f(F.shade,x+2,3,1,n2-3);for(let y=2+S;y<n2;y+=S){f(F.posts[0],x,y-1,1,3);f(F.posts[1],x+1,y-1,1,3);f(F.cap,x,y-2,2,1)}}}
      else if(k==='quarry'){/* an open pit cut into the ground: its corners rounded and its rim ragged so the ground shows round it,
        pale spoil thrown up about the rim, the back wall cut in strata, terraces stepping down to a dark floor, the left wall lit
        and the right in shadow, cut blocks waiting, rubble, now and then a ladder down its back wall. Plots side by side make one pit
        (edges only where it ends). In the frost, snow on its spoil and its rim, more the deeper in it. By the fine px */
        const st=PX.MAT[ROCK_MAT[c]],a0=eW?2*z:0,a1=eE?n2-1-2*z:n2-1,b0=eN?2*z:0,b1=eS?n2-1-2*z:n2-1,R=3,snow=hex(FURROW.frost[0]);
        const cut=(x,y)=>{const cx=eW&&x<a0+R?a0+R:eE&&x>a1-R?a1-R:null,cy=eN&&y<b0+R?b0+R:eS&&y>b1-R?b1-R:null;return cx!=null&&cy!=null&&Math.hypot(x-cx,y-cy)>R+.3},
          rim=(x,y)=>x===a0&&eW||x===a1&&eE||y===b0&&eN||y===b1&&eS,inside=(x,y)=>x>=a0&&x<=a1&&y>=b0&&y<=b1&&!cut(x,y)&&!(rim(x,y)&&hh(x,y,3)<.25);
        for(let y=0;y<n2;y++)for(let x=0;x<n2;x++){
          if(!inside(x,y)){// spoil: gravel about the rim
            if((eN&&y<b0||eW&&x<a0||eE&&x>a1||eS&&y>b1)&&hh(x,y,4)<.22)f(fr&&hh(x,y,12)<fr*.7?snow:hh(x,y,5)<.5?st[0]:st[1],x,y);continue}
          const d=eN?y-b0:18+y,s=Math.floor((d+(hh(x>>3,0,6)<.35?1:0))/2);let col;// d: how far below the back rim; s its stratum
          if(d<2)col=st[0];else if(d<8)col=s%2?st[1]:st[2];else if(d<10)col=d===8?st[0]:st[1];else if(d<14)col=st[2];else if(d<16)col=st[1];
          // the floor: worked rock, mottled, a pebble lit over its shade, and a further terrace every few rows down a long pit
          else if((d-16)%12<2)col=st[1];else if((d-16)%12<4)col=st[0];else{const n=hh(x,y,9);col=n<.04?st[0]:n<.14?st[1]:n<.55?st[2]:st[3]}
          if(eW&&x<a0+2&&d>1)col=x===a0?st[0]:st[1];if(eE&&x>a1-2&&d>1)col=st[3];if(eS&&y>b1-2)col=st[2];
          if(d<2&&fr&&hh(x,y,13)<fr*.75||d>=8&&d<10&&fr&&hh(x,y,14)<fr*.35)col=snow;
          f(col,x,y)}
        if(quarry){
          quarry.push({x:tx*TILE,z:ty*TILE,n:eN,s:eS,w:eW,e:eE,ladder:eN&&hh(1,1,21)<.35,sand:c==='desert',snow:fr>.5});
          continue
        }
        // a cut block or two on the floor, lit on top, shaded at its right and under it
        for(let i=0;i<1+(hh(0,0,7)<.5?1:0);i++){const bx=a0+4+Math.floor(hh(i,1,8)*Math.max(1,a1-a0-14)),by=Math.max(b0+18,Math.min(b1-6,b0+18+Math.floor(hh(i,2,8)*6)));
          f(st[0],bx,by,6,1);f(st[1],bx,by+1,5,2);f(st[2],bx+5,by+1,1,2);f(st[3],bx,by+3,6,1);f(st[3],bx+6,by+1,1,3)}
        if(eN&&hh(1,1,21)<.35){const lx=a0+6+Math.floor(hh(2,1,21)*Math.max(1,a1-a0-16));f('#8a6a42',lx,b0+1,1,15);f('#5a3e24',lx+3,b0+1,1,15);for(let y=b0+2;y<b0+16;y+=3)f('#b08a5a',lx+1,y,2,1)}}}
    // (what lies about its building is the model's: its yard, its dressing)
    if(pier&&!stood){const pi=pierPic(pier.dir,plen,t.seed,z);g.drawImage(pi.img,Math.round((pier.x-pi.ox-x0)*z),Math.round((pier.y-pi.oy-y0)*z))}
  });
  cv.crops=crops;cv.things=things;cv.pens=pens;cv.quarry=quarry;cv.x=x0;cv.y=y0;cv.z=z;return l[K]=cv;
}
/* a port's pier at the lab's scale (z fine px a game px; the engine's PX.pier's ground and offsets): a deck of planks across it, lit
   along its near edge, each its own tone (an old one weathered dark), nailed; its side's beam, piles under it every PIER.pile fine px,
   lit at their left, the water foaming at their feet; a bollard at its end, more along a long one. {img, ox, oy: game px} */
const PIER={pile:10,foam:'#d8ecf0',ripple:'#9cc4d2',nail:'#3a3028'};
function pierPic(dir,len,seed,z){len=Math.max(8,len|0);const ver=dir==='n'||dir==='s',Pk=PX.MAT.plank,Lg=PX.MAT.log,Tm=PX.MAT.timber,Q=PIER,m=z,hs=(a,b)=>PX.hash(a,b,seed);
  const post=(f,x,y,h)=>{f(Tm[0],x,y,1,h);f(Tm[1],x+1,y,1,h);f(Tm[3],x+2,y,1,h);f(Pk[0],x,y,3,1)};
  if(!ver){const L=len*z,img=mkc((len+3)*z,13*z,g=>{const f=(c,x,y,w=1,h=1)=>rect(g,c,m+x,m+y,w,h);
      for(let x=0;x<L;x++){const i=x>>2,u=x&3,tone=hs(i,1)<.1?PX.mix(Pk[1],Pk[2],.5):hs(i,2)<.5?Pk[0]:PX.mix(Pk[0],Pk[1],.5);for(let y=4;y<12;y++)f(u===3?Pk[2]:y===4?PX.mix(tone,Pk[2],.5):y===11?PX.mix(tone,'#ffffff',.1):tone,x,y);if(u===1&&hs(i,3)<.5){f(Q.nail,x,5);f(Q.nail,x,10)}}
      for(let x=0;x<L;x++){f(Pk[1],x,12);f(Pk[2],x,13,1,2);f(Pk[3],x,15)}
      for(let x=dir==='e'?6:2;x<L-1;x+=Q.pile){f(Lg[0],x,16,1,5);f(Lg[1],x+1,16,1,5);f(Lg[3],x+2,16,1,5);f(Q.ripple,x-1,21,5,1);f(Q.foam,x,21,3,1)}
      post(f,dir==='e'?L-3:0,0,12);if(len>=24)post(f,Math.round(L/2),1,4)});
    return{img,ox:(dir==='e'?0:len)+1,oy:6}}
  const L=len*z,img=mkc(11*z,(len+5)*z,g=>{const f=(c,x,y,w=1,h=1)=>rect(g,c,m+x,m+y,w,h);
    for(let y=0;y<L;y++){const i=y>>2,u=y&3,tone=hs(1,i)<.1?PX.mix(Pk[1],Pk[2],.5):hs(2,i)<.5?Pk[0]:PX.mix(Pk[0],Pk[1],.5);for(let x=2;x<14;x++)f(u===3?Pk[2]:x===2?PX.mix(tone,'#ffffff',.1):x===13?PX.mix(tone,Pk[2],.4):tone,x,y);if(u===1&&hs(3,i)<.5){f(Q.nail,3,y);f(Q.nail,12,y)}f(Pk[2],14,y);f(Pk[3],15,y)}
    // (its piles' heads along both sides, seen from over them)
    for(let y=4;y<L;y+=Q.pile)for(const x of [0,16]){f(Lg[0],x,y,2,1);f(Lg[1],x,y+1,1,2);f(Lg[2],x+1,y+1,1,2);f(Lg[3],x,y+3,2,1)}
    if(dir==='s'){f(Pk[1],2,L,14,1);f(Pk[2],2,L+1,14,2);f(Pk[3],2,L+3,14,1);for(const x of [4,11]){f(Lg[0],x,L+4,1,2);f(Lg[3],x+1,L+4,1,2);f(Q.foam,x-1,L+5,4,1)}}
    else{f(Tm[0],2,0,12,1);f(Tm[1],2,1,12,1)}});
  return{img,ox:4+1,oy:(dir==='s'?0:len)+1}}
// boats moored at a port's pier, drawn as the ships that sail (ships.js shipSprite, moored): a rowing boat (16 x 16) for each
// level up to two, and at a port of the third level a cog (32 x 32) with its sail furled in place of the second. Along a pier
// that runs east or west a boat lies alongside: a rowing boat in front of the deck, a cog (or a second rowing boat) behind
// it, a little water between its waterline and the deck's far edge (a harbour's cog in front where the water behind has no room); along one that runs north or south a boat lies bow on to
// the pier, a little off its side. Each is kept only where its whole hull floats on water, clear of the other boat (else the
// next place along the pier or on its other side; a cog that fits nowhere gives way to a rowing boat). Each: {b:{img,hi,ax,ay}
// (hi: its picture at the lab's scale, drawn at img's size), x, y (the middle of its waterline), seed, big, box (its hull on the
// map: [left, top, right, bottom]), ropes (its mooring lines, from its posts to the pier: [x0, y0, x1, y1], the boat's end first)};
// kept on the port's lot (l._bt) by its level and flag
function estateBoats(t,lv){
  const pr=pierOf(t),l=lotAt(t,'port');if(!pr||!lv||!l)return[];const col=t.owner&&FACS[t.owner]?FACS[t.owner].col:null,key=lv+(col||'');if(l._bt&&l._btK===key)return l._bt;l._btK=key;
  const len=10+lv*6,v=pr.dir==='n'||pr.dir==='s',sg=pr.dir==='s'||pr.dir==='e'?1:-1,out=[];
  const wet=(x,y)=>x>=0&&y>=0&&x<MW*TILE&&y<MH*TILE&&tAt(Math.floor(x/TILE),Math.floor(y/TILE))===T_WATER;// (on the map: not the sea past its edge)
  const span=v?null:[Math.min(pr.x,pr.x+sg*len),Math.max(pr.x,pr.x+sg*len)];
  // the cog first (it needs the most room), then the rowing boats; each its own seed (the holding's, by its place in line)
  const kinds=lv>=(isHarbour(t)?HARBOUR.cog:3)?[['cog',1],['row',0]]:lv>=2?[['row',0],['row',1]]:[['row',0]];
  for(const [kind,i] of kinds){const seed=t.seed+i*7;let done=false;
    for(const k of kind==='cog'?['cog','row']:['row']){if(done)break;const big=k==='cog',sp=shipSprite({seed,big,col:big?col:null,moored:true}),n=sp.width,hh=sp.hull,bx=opaqueBox(sp);
      // the places to try: [side (north-south pier: 1 east of it, -1 west; else 1 in front, -1 behind), how far out along it]
      const along=[i?.45:.85,.65,i?.85:.45,1,.3].map(f=>len*f),places=[],top=sp.top;
      for(const side of v?(i?[-1,1]:[1,-1]):big?(isHarbour(t)?[-1,1]:[-1]):i?[-1,1]:[1,-1])for(const d of v?along:along.concat([len+8,len+16]))places.push([side,d]);
      for(const [side,d] of places){
        // which way it faces: bow on to a north-south pier; else out to sea (a rowing boat either way, by its seed)
        const face=v?-side:big||PX.hash(seed,5,9)<.6?sg:-sg,hx0=face>0?bx[0]:n-1-bx[2],hx1=face>0?bx[2]:n-1-bx[0];
        let L,y;if(v){y=Math.round(pr.y+sg*d+3);L=side>0?pr.x+8-hx0:pr.x-8-hx1}else{y=side>0?pr.y+(big?HARBOUR.half+hh+3:14):pr.y-10;L=Math.round(pr.x+sg*d-(n>>1))}
        // its hull on water, alongside the pier (a stretch of it at least 8 long beside the deck), clear of the other boat's
        // hull and what stands on it (gunwale, posts, castles: top)
        const box=[L+hx0,y-hh,L+hx1,y],up=[box[0],y-top,box[2],y];let ok=v||Math.min(box[2],span[1])-Math.max(box[0],span[0])>=8;
        for(let x=box[0];x<=box[2]+7&&ok;x+=8){const xx=Math.min(x,box[2]);if(!wet(xx,y)||!wet(xx,y-hh))ok=false}
        if(!ok||out.some(o=>up[0]<=o.up[2]+2&&up[2]>=o.up[0]-2&&up[1]<=o.up[3]+2&&up[3]>=o.up[1]-2))continue;
        const fk='shf'+(big?1:0)+(big&&col||'')+seed%3,flip=(k,c)=>spr[k]||(spr[k]=mkc(c.width,c.height,g=>{g.translate(c.width,0);g.scale(-1,1);g.drawImage(c,0,0)})),img=face>0?sp:flip(fk,sp),hi=sp.hi&&(face>0?sp.hi:flip(fk+'h'+sp.hi.width,sp.hi));
        // the mooring lines: the bow's to the side of a north-south pier; along an east-west pier, each end's to the deck's edge
        const posts=sp.posts.map(([px,py])=>[L+(face>0?px:n-1-px),y-(n-1)+py]),ropes=[];
        if(v){const p=posts[1];ropes.push([p[0],p[1],pr.x+side*4,p[1]+2])}
        else for(const p of posts){const ex=Math.max(span[0]+1,Math.min(span[1]-1,p[0]-face*2));if(Math.abs(ex-p[0])<8)ropes.push([p[0],p[1],ex,side>0?pr.y+2:pr.y-3])}
        out.push({b:{img,hi,ax:n>>1,ay:n-1},x:L+(n>>1),y,seed,big,box,up,ropes,dir:face,col});done=true;break}}}
  return l._bt=out;
}
// a moored boat rocks gently at its lines (a pixel, slower than one under way): its picture at the lab's scale (hi), its lines a fine
// px thick (u: render.js sceneRes), sagging a little between
function drawMoored(o,cam){
  const bob=Math.floor(performance.now()/700+o.seed)%2,X=Math.round(o.x-o.b.ax-cam.x),Y=Math.round(o.y-o.b.ay-cam.y)+bob,n=o.b.img.width,u=1/sceneRes(),q=v=>Math.round(v/u)*u;
  ctx.drawImage(o.b.hi||o.b.img,X,Y,n,n);depthPic(o.b.img,X,Y);ctx.fillStyle='#4c3c34';
  for(const [x0,y0,x1,y1] of o.ropes){const a=[x0,y0+bob],k=Math.max(Math.abs(x1-a[0]),Math.abs(y1-a[1]),1)/u;
    for(let j=1;j<k;j++){const s=j/k;ctx.fillRect(q(a[0]+(x1-a[0])*s-cam.x),q(a[1]+(y1-a[1])*s+Math.sin(s*Math.PI)*.8-cam.y),u,u)}}
}

/* shadows: each standing structure's ground shadow is a picture of its own (sh: solid, the shadow's colour where it falls), and the
   shadow pass (drawShadows, render.js drawWorld: over the flat ground, under everything standing) lays them all as one mask at
   SHADOW.a (the models' own shade, PX.MODEL_SHADE), once: two shadows never darken each other, and none is drawn over a neighbour
   in the depth order. The models' shadows come solid, in the shadow's colour */
const SHADOW={a:PX.MODEL_SHADE,col:[20,24,12]};let SHM=null;
// the shadow pass: the entries' sh ([picture, x, y] on the screen) as one mask, laid once
function drawShadows(list){let any=false;for(const e of list)if(e.sh){any=true;break}if(!any)return;const W=ctx.canvas.width,H=ctx.canvas.height;
  if(!SHM||SHM.width!==W||SHM.height!==H)SHM=mkc(W,H,()=>{});const g=SHM.getContext('2d', { willReadFrequently: true });g.clearRect(0,0,W,H);for(const e of list)if(e.sh)g.drawImage(e.sh[0],e.sh[1],e.sh[2]-(e.x!=null?liftAt(e.x,e.ly??e.y):0));
  ctx.globalAlpha=SHADOW.a*(NightMap.on()?1-NIGHT_SKY.map.shade*darkness():1);ctx.drawImage(SHM,0,0);ctx.globalAlpha=1}// (no sun at night: NIGHT_SKY.map.shade)

/* camps and sites (sites.js), each its model (engine/buildmodels.js) in its climate's make, the frost's snow on it: a bandits' camp
   (PX.clusterModel camp, 32: one or two tents round a fire), a hideout (64: three tents in a ring of stakes) and travellers (32: a
   tent, their wagon, the fire), each on its tiles, its front left tile its own; a cave (32: an outcrop round its uneven mouth), ruins
   (32) and a shrine (16: standing stones or an obelisk, glowing; gold in the desert), on their own tile. Each a canvas: {ax, ay
   (where it stands from its point: drawn at x - ax, y + 8 - ay), sh (its shadow), gr (its yard, its own shadow shaded into it, laid
   under it: sites move from game to game, so their yards are drawn, not painted in), fire (its flame's foot: marks.fire; drawFire),
   flag (its flag's foot: the model's, else a pole by its fire)} */
const SITE_KIND={bandit:'camp',camp:'camp',hideout:'hideout',travelers:'travelers',goblins:'hideout'};
// (a camp built in a culture's style, by its kind: a goblin camp the Ashgor Horde's, its yurts in a ring of stakes; the rest the generic)
const SITE_CULTURE={goblins:'ashgor'};
// (a site's picture as drawn (sites.js draw: k of its size, WORLD_VIEW.house and its kind's own), its opaque px's box on the map:
// [x0, y0, x1, y1]; what a click picks and its ring stands round (world.js pickAt, worldui.js wuiBox))
// (a site's picture drawn k of its size: WORLD_VIEW.house, its kind's own times it (sites.js draw); its footing, reach and box with it)
const siteK=s=>WORLD_VIEW.house*((WORLD_VIEW.sites||{})[s&&s.type]||1);
function sitePicBox(o,sp){const k=siteK(o),b=opaqueBox(sp)||[0,0,sp.width-1,sp.height-1],X=o.x-sp.ax*k,Y=o.y+8-sp.ay*k;return [X+b[0]*k,Y+b[1]*k,X+(b[2]+1)*k,Y+(b[3]+1)*k]}
// (a site's yard: its model's ground, the frost's snow on it, its own shadow shaded into it, its edge frayed into the land round it over
// SITE_YARD.fray game px (r px a game px: a chamfer distance from its bare px, dithered by its hash: whole px, no square patch))
const SITE_YARD={fray:3,grain:.7};
function siteYard(m,r,deco){const N=m.cell,c=mkc(N,N,g=>{g.drawImage(m.ground,0,0);if(m.snow)g.drawImage(m.snow.ground,0,0);g.globalCompositeOperation='source-atop';g.globalAlpha=SHADOW.a;g.drawImage(m.shadow,0,0)}),
    g=c.getContext('2d',{willReadFrequently:true}),d=g.getImageData(0,0,N,N),A=d.data,D=new Float32Array(N*N),F=SITE_YARD.fray*r,at=(x,y)=>x<0||y<0||x>=N||y>=N?0:D[y*N+x];
  for(let i=0;i<N*N;i++)D[i]=A[i*4+3]?1e9:0;
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x;if(D[i])D[i]=Math.min(D[i],at(x-1,y)+1,at(x,y-1)+1,at(x-1,y-1)+1.41,at(x+1,y-1)+1.41)}
  for(let y=N-1;y>=0;y--)for(let x=N-1;x>=0;x--){const i=y*N+x;if(D[i])D[i]=Math.min(D[i],at(x+1,y)+1,at(x,y+1)+1,at(x+1,y+1)+1.41,at(x-1,y+1)+1.41)}
  for(let i=0;i<N*N;i++){if(!A[i*4+3]||D[i]>=F)continue;const f=D[i]/F+(hash(i%N,(i/N)|0,977)-.5)*SITE_YARD.grain;if(hash(i%N,(i/N)|0,978)>f)A[i*4+3]=0}
  g.putImageData(d,0,0);if(deco){g.save();g.scale(r,r);deco(g,N/r);g.restore()}return c}
/* (a site's shadow as the buildings' fall (the models' light, engine/model.js: a px of height sun[0] px right, sun[1] down): each
   opaque px of its picture its height over its column's foot, laid on the ground along the light, off the picture, on a canvas
   with room for it; with the model's own. A site's model fills its cell, so the model's shadow, kept within the cell, was all but
   none (a ruin's 11 px, a camp's 2, a shrine's 0, a house's 44): the sites stood flat beside the buildings (the owner, 2026-11-17:
   "the sites is not in the same level as building?"). A cave keeps its model's: it is cut into its hill) */
const SITE_SHADOW={sun:[.6,.15],room:[14,6]};
function siteCast(cv,own){const N=cv.width,H=cv.height,S=SITE_SHADOW,W=N+S.room[0],Hh=H+S.room[1],a=cv.getContext('2d',{willReadFrequently:true}).getImageData(0,0,N,H).data,o=new Uint8ClampedArray(W*Hh*4),op=(x,y)=>a[(y*N+x)*4+3]>0;
  for(let x=0;x<N;x++){let f=-1;for(let y=H-1;y>=0;y--)if(op(x,y)){f=y;break}if(f<0)continue;
    for(let y=0;y<=f;y++){if(!op(x,y))continue;const z=f-y,X=Math.round(x+z*S.sun[0]),Y=Math.round(f+z*S.sun[1]);for(const [u,v] of [[X,Y],[X+1,Y]]){if(u>=W||v>=Hh||u<N&&v<H&&op(u,v))continue;const i=(v*W+u)*4;o[i]=20;o[i+1]=24;o[i+2]=12;o[i+3]=255}}}
  return mkc(W,Hh,g=>{g.putImageData(new ImageData(o,W,Hh),0,0);if(own){g.globalCompositeOperation='destination-over';g.drawImage(own,0,0);g.globalCompositeOperation='source-over'}})}
// (deco: what lies on its yard besides, painted on it (a lair's bones), in both views)
function siteCanvas(m,ax,ay,mk,deco){const N=m.cell,cv=mkc(N,N,g=>{g.drawImage(m.img,0,0);if(m.snow)g.drawImage(m.snow.img,0,0)});cv.ax=ax;cv.ay=ay;cv.sh=siteCast(cv,m.shadow);cv.mk=mk;cv.deco=deco;
  cv.gr=siteYard(m,1,deco);
  cv.fire=m.marks&&m.marks.fire||null;cv.flag=m.flag||(cv.fire&&[cv.fire[0]+7,cv.fire[1]+1]);return cv}
// a camp of kind (bandit, hideout, travelers) and seed i, in climate c (the grass unless said), n tents (a hideout's: sites.js Lair tents)
function campSprite(i,kind,c,tents){c=c||'grass';const k='camp'+i+(kind||'')+c+(tents?'t'+tents:'');if(spr[k])return spr[k];
  const mk=d=>PX.clusterModel({kind:SITE_KIND[kind||'bandit'],culture:SITE_CULTURE[kind],seed:i*131+7,env:c,snow:c==='frost'?1:0,detail:d,tents:tents||0}),m=mk(1),n=m.cell/TILE;return spr[k]=siteCanvas(m,TILE/2+TILE*((n>>1)-1),m.cell,mk)}
// (a bandit lair: a cave's outcrop round its mouth, or on open ground their dugout (engine/buildmodels.js lairhole; sites.js Hideout lairLook), bones before it, on its tile as a hideout stands; its band's flag planted
// beside it (cv.flag: flown by siteEnt as every camp's is, CAMP_FLAG's size, its own colour; the owner, 2026-12-24: "I saw a weird big green flag in
// bandit camps": it had a flat banner of its own painted on it, 18 px tall, a goblin warren's green, a bog lair's the bandits' red)
// (a hideout's place round it (sites.js Hideout layout, LAIR_SPREAD): its own little picture, two tiles square, its foot at its
// tiles' bottom edge, in the climate where it stands)
function lairPlaceSprite(s,k){const q=s.layout().find(o=>o.k===k),c=climAt(q.x,q.y),key='lairp'+k+s.seed+c;if(spr[key])return spr[key];
  const mk=d=>PX.clusterModel({kind:LAIR_SPREAD.kinds[k],seed:s.seed*13+k.length,env:c,snow:c==='frost'?1:0,detail:d}),m=mk(1);return spr[key]=siteCanvas(m,m.cell/2,m.cell,mk)}
function lairSprite(s,c){const look=s.lairLook,k='lair'+look+s.seed+c;if(spr[k])return spr[k];
  const mk=d=>PX.buildingModel({type:look==='cave'?'cave':'lairhole',seed:s.seed,env:c,snow:c==='frost'?1:0,detail:d}),m=mk(1);
  const deco=(g,N)=>{const y=N-4;g.fillStyle='#d8d0bc';g.fillRect(Math.round(N*.3),y-2,4,1);g.fillRect(Math.round(N*.36),y-1,2,2)};
  const cv=siteCanvas(m,m.cell/2,m.cell,mk,deco);cv.flag=[Math.round(m.cell*.78),m.cell-4];return spr[k]=cv}
function siteSprite(s){s=siteOf(s);// (plain data too)
  if(s.type==='rest')return s.picture();// (a resting place: its finest grave's picture, world/lineage.js RestSite)
  if(s.type===OUTPOST_TYPE)return s.sprite();// (a realm's outpost and its tower: world/outposts.js outpostSprite)
  // a bandit camp: the small camp, a tent or two round its fire; a hideout its ring of stakes; their tents by how many live there
  // (sites.js Lair tents, LAIR_LIFE)
  const c=climAt(s.x,s.y);if(s instanceof BanditCamp)return campSprite(s.seed,'bandit',c,s.tents);
  if(SITE_KIND[s.type]&&!s.tunnel)return campSprite(s.seed,s.type,c,s instanceof Lair?s.tents:0);
  if(s.tunnel)return lairSprite(s,c);// (a bandit lair: their dugout's mouth, their flag by it)
  // (its foot on its tile's bottom edge, 8 below the site's point (the tile's middle); a cave's point is its mouth, in front of its
  // tile (CAVE_MOUTH below the tile's bottom edge). Ruins are 64 px, in the form their name asks (sites.js RUIN_FORM), their middle
  // over their tile's. A site of 32 px (a cave, a crypt) its middle over its tile's, half a tile over each
  // side; where a road or a building is there, on whole tiles instead: its own and the one beside it with fewer (the right first),
  // the row behind them too)
  const big=s.type==='cave'||s.type==='crypt',bad=(x,y)=>tAt(x,y)===T_ROAD||occAt(x,y)>0?1:0,B=big?bad(s.tx,s.ty-1):0,
    R=big?bad(s.tx+1,s.ty)+bad(s.tx+1,s.ty-1)+B:0,L=big?bad(s.tx-1,s.ty)+bad(s.tx-1,s.ty-1)+B:0,side=!big||!(R+L-B)?0:L<R?-1:1;
  const k='site'+s.type+s.seed+c+side+(s.form||'');if(spr[k])return spr[k];
  const mk=d=>PX.buildingModel({type:s.type,seed:s.seed,form:s.form,env:c,snow:c==='frost'?1:0,glow:c==='desert'?'#e8c040':'#7fd8e8',detail:d}),m=mk(1),cv=siteCanvas(m,side>0?TILE/2:side<0?m.cell-TILE/2:m.cell/2,m.cell+(s.mouth?8+CAVE_MOUTH:0),mk);
  if(s.type==='cave')cv.sh=m.shadow;return spr[k]=cv}
