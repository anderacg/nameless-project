'use strict';
/* ---------- depth on the world map: what stands in front of a figure, drawn again over it (doc/WORLD_DESIGN.md §12.5) ---------- */
// The trees, woods, small things and ranges are painted into the map's chunks (worldart.js), and the buildings, moored boats and
// sites are drawn before anyone (render.js drawWorld keeps that scene, memCv, for the fog), so a figure drawn after them would
// stand over all of it. Each figure (a party, a caravan, a beast, a herd, a worker, a ship, a fight), once drawn, has what stands
// in front of it put back over it (worldOverdraw): the kept scene's own pixels, through a mask of the pixels of whatever stands
// lower on the screen than its feet, within the box it drew in (tracked as it draws). What stands: the chunks' standing index
// (WorldArt.standing: each tree, the small things standing, the ranges' rock in column runs, by its foot) and the pictures of the
// structures as they were drawn this frame (depthPic: a building's body, not its shadow, each pixel by the foot of its column's
// run of pixels, so a cluster's back house stands behind one in its gap, its front house before him). Over every figure drawn (all
// in your sight: what the fog hides is not drawn) whatever covers it fades to WDEPTH.fade (owner, 2026-10-19: a bear deep in a wood
// was lost under the crowns; yours and everyone's the same) at PROPFADE.rate a second (real time), as in battle. A flying beast (top) is drawn after them all, over
// everything. Banners and labels come later, the fog after the figures (it puts the kept scene back outside your sight: nothing
// hidden shows). WDEPTH.on false: figures drawn as before, over everything (the tests compare); boxes: this frame's figures'
// boxes [x0, y0, x1, y1 (the kept scene's pixels: the screen's game pixels on the camera's whole pixels), feet y, own]. The
// screen may be at a finer scale than the game's pixels (core.js VS): the box a figure drew in is taken back to the scene's game
// pixels, its mask made there, and laid over him scaled up as the scene was.
/* (2026-11-14, the owner: "make building transparent only player unit sprites when traveling", "make sure the transparent building,
   tree looks obvious, right now it like my unit can walkover them"): a building fades only over your own men (another's behind it is
   hidden, as a wall hides him; a tree still fades over anyone's, as before: depthPic's soft, where trees are pictures); what covers one of yours fades to fade, and his hidden
   part shows through it as a ghost (ghost: its colour, alpha; one hidden min px or more, most a frame; on false: none), his figure drawn again flat in that colour through
   what covers him, so he reads as behind it, never on its roof; rim: drawn as his rim only, a fine px round his hidden part (the
   owner, 2026-11-30: "When climbing at this ankle the tile is bugged": a flat pale patch half over him read as a broken tile; null: flat) */
const WDEPTH={on:true,eave:3,eps:.01,capBy:48,cam:{x:0,y:0},ghosting:false,rcv:null,fade:.5,ghost:{on:true,col:'#fff1c4',a:.62,min:8,most:30,rim:{col:'#fff1c4',a:.85}},gcv:null,trk:false,di:null,fr:null,pics:[],al:new Map(),cov:new Set(),t:0,cv:null,img:null,C:[],box:[0,0,0,0],boxes:[]};
// a structure's picture as drawn this frame at (x, y) on the screen (before the shake): its opaque pixels stand by their feet; foot
// (its row in the picture), one foot for all of it: a tree, a tent or a grave stands whole where it stands (a crown in front of a man
// behind its trunk, though the crown's own columns end above his feet; the owner, 2026-11-16: "When character walk behind buildings,
// tree, etc. bring those concept in")
function depthPic(img,x,y,foot,soft){if(img&&WDEPTH.on)WDEPTH.pics.push([img,Math.round(x),Math.round(y-LIFT_NOW),foot??null,Math.round(LIFT_NOW),y,!!soft])}// (up by the lift it is drawn at: worldterrain.js liftDraw; its feet compared on the ground, the lift put back)
// (its feet where it is drawn, y and foot as they are given, to a part of a px: only the mask is on whole px. Each rounded, a tree
//  at a half px with a half-px foot stood a px lower than it was drawn, its crown over a man level with its trunk or half a px
//  before it; the owner, 2026-12-05: "the unit or living things gets cut-off or draw incorrectly". Level with it he is before it)
const picGround=(p,cam)=>(p[5]??p[2]+p[4])+cam.y;
// (a picture's feet: for each opaque pixel the row its column's run of opaque pixels ends on, -1 where it is clear; kept on it.
//  A run whose last row goes on opaque sideways, within WDEPTH.eave px, into a column that runs lower stands by that one's foot: a
//  roof's eave over its wall, a yurt's skirt (the owner, 2026-12-02: "fix the drawing orders": a man behind a hut was drawn over
//  its roof's edge, the eave's columns ending above his feet); a back house in a cluster's gap, wider than that, stands behind)
function picFeet(img){if(img._df)return img._df;const w=img.width,h=img.height,d=img.getContext('2d', { willReadFrequently: true }).getImageData(0,0,w,h).data,F=new Int16Array(w*h).fill(-1);let top=h,mx=-1;
  for(let x=0;x<w;x++)for(let y=0;y<h;y++){if(d[(y*w+x)*4+3]<250)continue;let y1=y;while(y1+1<h&&d[((y1+1)*w+x)*4+3]>=250)y1++;for(let k=y;k<=y1;k++)F[k*w+x]=y1;if(y<top)top=y;if(y1>mx)mx=y1;y=y1}
  const R=WDEPTH.eave,E=F.slice();for(let x=0;x<w;x++)for(let y=0;y<h;y++){const f=F[y*w+x];if(f!==y)continue;let to=f;
    for(const s of [-1,1])for(let k=1;k<=R;k++){const g=F[y*w+x+s*k];if(x+s*k<0||x+s*k>=w||g<0)break;if(g>to)to=g}
    if(to>f)for(let k=y;k>=0&&F[k*w+x]===f;k--)E[k*w+x]=to}
  return img._df={w,h,F:E,top,foot:mx}}
// (a picture's lowest opaque row in each column, -1 where it has none; kept on its feet)
function picBottoms(D){if(D.cb)return D.cb;const {w,h,F}=D,b=new Int16Array(w).fill(-1);for(let x=0;x<w;x++)for(let y=h-1;y>=0;y--)if(F[y*w+x]>=0){b[x]=y;break}return D.cb=b}
/* (the lift a figure standing at map px (x, y) is drawn at, L at most: never so high that his feet stand above the foot of a
   structure behind him (its foot line, wherever in its width he stands) as it is drawn (a building, a wall, a gate, a tent: not a tree). Where the ground just
   before a wall or a house lies a terrace higher than its own (TownWall.lifts takes the lower; a lot stands on its own), that
   strip of land is painted behind its face, and a man on it, up by its lift, stood on the face: on a gatehouse over its arch, on a
   wall's parapet (the owner, 2026-12-11: "Review and fix drawing orders for people sprites vs structures and buildings"). Now he
   walks along its foot till the land before it shows again; within WDEPTH.capBy px of its feet. On the frame's whole px, as its pictures) */
function standCap(x,y,L){if(!WDEPTH.on||!(L>0)||!WDEPTH.pics.length)return L;const cam=WDEPTH.cam;cam.x=Math.floor(G.cam.x);cam.y=Math.floor(G.cam.y);const cx=Math.floor(x);let m=L;
  for(const p of WDEPTH.pics){if(p[6])continue;const D=picFeet(p[0]),c=cx-(p[1]+cam.x);if(c<0||c>=D.w||picBottoms(D)[c]<0)continue;const ft=p[3]??D.foot,G0=picGround(p,cam)+ft;if(G0>y+WDEPTH.eps||y-G0>WDEPTH.capBy)continue;
    const top=y-(p[2]+cam.y+ft);if(top>=0&&top<m)m=top}
  return m}
// (the box a figure draws in, on the canvas's own pixels: every picture's drawn pixels and rect while it is drawn; the context's
// own drawImage and fillRect wrapped over the pass, whatever they are, and put back after it)
function dbAdd(x,y,w,h){if(!WDEPTH.trk)return;const m=ctx.getTransform(),a=m.a*x+m.c*y+m.e,b=m.b*x+m.d*y+m.f,c=m.a*(x+w)+m.c*(y+h)+m.e,d=m.b*(x+w)+m.d*(y+h)+m.f,B=WDEPTH.box;
  B[0]=Math.min(B[0],a,c);B[1]=Math.min(B[1],b,d);B[2]=Math.max(B[2],a,c);B[3]=Math.max(B[3],b,d)}
function dbImage(s,a1,a2,a3,a4,a5,a6,a7,a8){const n=arguments.length;
  if(n>=9)dbAdd(a5,a6,a7,a8);else if(n>=5)dbAdd(a1,a2,a3,a4);else{const o=s.getContext&&s.width<=96&&s.height<=96?opaqueBox(s):null;if(o)dbAdd(a1+o[0],a2+o[1],o[2]-o[0]+1,o[3]-o[1]+1);else dbAdd(a1,a2,s.width,s.height)}
  return WDEPTH.di.apply(this,arguments)}
function dbRect(x,y,w,h){dbAdd(x,y,w,h);return WDEPTH.fr.call(this,x,y,w,h)}
// what stands in front of a figure whose feet are at map y fy, over the scene's box x0..x1, y0..y1 (its corner at (ox, oy) on the
// map): its scene's pixels put back over it (the context's transform: the scene's onto the screen), each thing's at its fade;
// own: what covers it is marked to fade; nf: nothing is (ambient life: gfx/ambient.js, a hare in a wood fades no crown)
function overdrawBox(x0,y0,x1,y1,ox,oy,fy,own,cam,nf){
  const w=x1-x0+1,h=y1-y0+1,wx0=x0+ox,wy0=y0+oy,wx1=x1+ox,wy1=y1+oy,C=WDEPTH.C,AL=WDEPTH.al;C.length=0;
  WorldArt.standing(wx0,wy0,wx1,wy1,(S,k)=>{const f=S.Y+S.E[k*4+3];if(f>fy)C.push([f,S,k])},WorldArt.live());// (in play a chunk not painted yet skipped: nothing of it stands in front yet)
  for(const p of WDEPTH.pics){const D=picFeet(p[0]),px=p[1]+cam.x,py=p[2]+cam.y;if(picGround(p,cam)+(p[3]??D.foot)>fy+WDEPTH.eps&&px<=wx1&&px+D.w>wx0&&py+D.top<=wy1&&py+D.h>wy0)C.push([py+D.foot,null,p])}
  if(!C.length)return;C.sort((a,b)=>a[0]-b[0]);
  {const c=grown(WDEPTH.cv,w,h,64);if(c!==WDEPTH.cv||!WDEPTH.img){WDEPTH.cv=c;WDEPTH.img=new ImageData(c.width,c.height)}}
  const I=WDEPTH.img,M=I.data,st=I.width;for(let y=0;y<h;y++)M.fill(0,y*st*4,(y*st+w)*4);let any=0,hid=0;
  for(const [,S,k] of C){let key,n=0;
    if(S){const E=S.E,o=k*4,dx=S.X+E[o],dy=S.Y+E[o+1],r=E[o+2];key=(S.Y*MW*TILE+S.X)*65536+k;const A=Math.round((AL.has(key)?AL.get(key):1)*255);
      const cx0=Math.max(wx0,S.X),cy0=Math.max(wy0,S.Y),cx1=Math.min(wx1,S.X+S.w-1),cy1=Math.min(wy1,S.Y+S.h-1);
      if(r<0){if(dx<cx0||dx>cx1)continue;for(let y=Math.max(cy0,dy);y<=Math.min(cy1,dy-r-1);y++){M[((y-wy0)*st+dx-wx0)*4+3]=A;n++}}
      else{const s=PX.WN_SPR[r],N=s.width,a=s.a,b=s.box;for(let y=Math.max(cy0,dy+b[1]);y<=Math.min(cy1,dy+b[3]);y++){const ro=(y-dy)*N-dx,mo=(y-wy0)*st-wx0;
        for(let x=Math.max(cx0,dx+b[0]);x<=Math.min(cx1,dx+b[2]);x++)if(a[ro+x]){M[(mo+x)*4+3]=A;n++}}}}
    // (a building's fade is your men's alone: another's behind it hidden whole, though yours behind it, or behind its like, fade it;
    //  soft, a tree or a bush (worldterrain.js propEnt): it fades over anyone's, as one of the standing index does above. Drawn
    //  finer than a game px they are pictures here, and had come to hide whole whoever was not yours: a camp's man at his chore
    //  behind a tree was legs under a crown; the owner, 2026-12-05: "the unit or living things gets cut-off")
    else{const [img,px,py,ft]=k,D=picFeet(img),F=D.F,X=px+cam.x,Y=py+cam.y,G0=picGround(k,cam),fe=fy+WDEPTH.eps;key=img;const mine=own||k[6],A=mine&&AL.has(key)?Math.round(AL.get(key)*255):255;
      for(let y=Math.max(wy0,Y+D.top);y<=Math.min(wy1,Y+D.h-1);y++){const ro=(y-Y)*D.w-X,mo=(y-wy0)*st-wx0;for(let x=Math.max(wx0,X);x<=Math.min(wx1,X+D.w-1);x++){const f=F[ro+x];if(f>=0&&G0+(ft??f)>fe){M[(mo+x)*4+3]=A;n++}}}}
    if(n){any=1;hid+=n;if(!nf&&(S||own||k[6]))WDEPTH.cov.add(key)}}
  if(!any)return false;
  const cv=WDEPTH.cv,g=cv.getContext('2d', { willReadFrequently: true }),mem=memCv(),r=mem.r||1;g.putImageData(I,0,0,0,0,w,h);
  if(r>1){// (the scene finer than a game px (render.js sceneRes): the mask brought up to it, the scene's own fine px kept in it)
    const W=w*r,H=h*r;WDEPTH.fcv=grown(WDEPTH.fcv,W,H,64);
    const f=WDEPTH.fcv.getContext('2d');f.clearRect(0,0,W,H);f.imageSmoothingEnabled=false;f.drawImage(cv,0,0,w,h,0,0,W,H);f.globalCompositeOperation='source-in';f.drawImage(mem,x0*r,y0*r,W,H,0,0,W,H);f.globalCompositeOperation='source-over';
    ctx.drawImage(WDEPTH.fcv,0,0,W,H,x0,y0,w,h);return hid}
  g.globalCompositeOperation='source-in';g.drawImage(mem,x0,y0,w,h,0,0,w,h);g.globalCompositeOperation='source-over';
  ctx.drawImage(cv,0,0,w,h,x0,y0,w,h);return hid}
// (yours, covered: his figure drawn again on its own (e.f, into a canvas of the box's screen pixels, the queues it fills put back),
// made flat in the ghost's colour, kept only where something covers him (the mask overdrawBox made), and laid over him)
function ghostOver(e,x0,y0,w,h,ring){const G=ring||WDEPTH.ghost;if(!(ring||G.on)||typeof ctx==='undefined')return;const m=ctx.getTransform(),k=m.a||1,W=Math.ceil(w*k),H=Math.ceil(h*k);if(W<1||H<1||W*H>4e6)return;
  WDEPTH.gcv=grown(WDEPTH.gcv,W,H);
  const cv=WDEPTH.gcv,g=cv.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);g.setTransform(m.a,m.b,m.c,m.d,-m.a*x0,-m.d*y0);
  const q=[typeof TXTQ!=='undefined'&&TXTQ,typeof LIGHTQ!=='undefined'&&LIGHTQ,typeof BANNERQ!=='undefined'&&BANNERQ,typeof PLAQUEQ!=='undefined'&&PLAQUEQ].map(a=>a?[a,a.length]:null),was=ctx;
  WDEPTH.ghosting=true;ctx=g;try{drawMover(e)}catch(err){}finally{ctx=was;WDEPTH.ghosting=false;for(const p of q)if(p)p[0].length=p[1]}
  // (ring: only its rim, a fine px out round it (something lying to be taken, hid: LOOT_GLOW.outline), not its whole shape)
  if(ring){const R=WDEPTH.rcv&&WDEPTH.rcv.width>=W&&WDEPTH.rcv.height>=H?WDEPTH.rcv:(WDEPTH.rcv=mkg(Math.max(W,WDEPTH.rcv?.width||0),Math.max(H,WDEPTH.rcv?.height||0))),rg=R.getContext('2d'),d=Math.max(1,Math.round(k/2));
    rg.setTransform(1,0,0,1,0,0);rg.clearRect(0,0,W,H);for(const [a,b] of [[d,0],[-d,0],[0,d],[0,-d]])rg.drawImage(cv,0,0,W,H,a,b,W,H);rg.globalCompositeOperation='destination-out';rg.drawImage(cv,0,0,W,H,0,0,W,H);rg.globalCompositeOperation='source-over';
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);g.drawImage(R,0,0,W,H,0,0,W,H)}
  // (flat in its colour, then kept where the cover is: the cover's own picture, overdrawBox's, its alpha the cover's fade; a ring with
  //  all, whole, seen or hid)
  g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-in';g.fillStyle=G.col;g.fillRect(0,0,W,H);if(!(ring&&ring.all)){g.globalCompositeOperation='destination-in';g.imageSmoothingEnabled=false;g.drawImage(WDEPTH.cv,0,0,w,h,0,0,W,H)}g.globalCompositeOperation='source-over';
  ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=ring?G.a:Math.min(1,G.a/WDEPTH.fade);ctx.drawImage(cv,0,0,W,H,Math.round(m.a*x0+m.e),Math.round(m.d*y0+m.f),W,H);ctx.restore()}
// the figures, by their feet (render.js drawWorld's ents that move: {y, f, own, top}), each with what stands in front of it put
// back over it (by its feet as drawn: snapV, the px it is drawn at, not where it is between them: a deer at 201.5, drawn at 202, was
// hidden by a tree standing at 202, its legs below the trunk's; the owner, 2026-12-04: "Please assess all sprite get cutting off issue");
// those in flight after them all; each at its own place to the screen's pixel (render.js drawMover). The context's
// transform: the kept scene's game pixels onto the screen. The fades step first, toward what covered your own last frame
function worldOverdraw(list,cam){
  const now=performance.now(),st=WDEPTH.t?Math.min(.1,Math.max(0,now-WDEPTH.t)/1000)*PROPFADE.rate:1,AL=WDEPTH.al,cov=WDEPTH.cov;WDEPTH.t=now;
  for(const k of cov)if(!AL.has(k))AL.set(k,1);
  for(const [k,a] of AL){const to=cov.has(k)?WDEPTH.fade:1,v=a<to?Math.min(to,a+st):Math.max(to,a-st);if(v>=1&&to>=1)AL.delete(k);else AL.set(k,v)}
  cov.clear();WDEPTH.boxes.length=0;let ghosts=0;const top=[],m=ctx.getTransform(),k=m.a||1,mem=memCv(),cw=mem.width/(mem.r||1),ch=mem.height/(mem.r||1),B=WDEPTH.box;
  const own=k=>Object.prototype.hasOwnProperty.call(ctx,k),di=own('drawImage'),fr=own('fillRect');WDEPTH.di=ctx.drawImage;WDEPTH.fr=ctx.fillRect;if(WDEPTH.on){ctx.drawImage=dbImage;ctx.fillRect=dbRect}
  // (one that fails to draw is left out, the canvas as it was, the rest drawn: its error told, main.js loopError)
  const one=e=>{try{drawMover(e);return true}catch(err){ctx.setTransform(m);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';loopError(err);return false}};
  try{for(const e of list){if(e.top){top.push(e);continue}if(!WDEPTH.on){one(e);continue}
    B[0]=B[1]=1e9;B[2]=B[3]=-1e9;WDEPTH.trk=true;const ok=one(e);WDEPTH.trk=false;if(!ok)continue;
    const x0=Math.max(0,Math.floor((B[0]-m.e)/k)),y0=Math.max(0,Math.floor((B[1]-m.f)/k)),x1=Math.min(cw,Math.ceil((B[2]-m.e)/k))-1,y1=Math.min(ch,Math.ceil((B[3]-m.f)/k))-1;
    if(x1>=x0&&y1>=y0){WDEPTH.boxes.push([x0,y0,x1,y1,e.y,!!e.own]);const hid=overdrawBox(x0,y0,x1,y1,cam.x,cam.y,snapV(e.y),!!e.own,cam,!!e.nf);if(e.own&&WDEPTH.ghost.on&&hid>=WDEPTH.ghost.min&&ghosts++<WDEPTH.ghost.most)ghostOver(e,x0,y0,x1-x0+1,y1-y0+1,WDEPTH.ghost.rim||undefined);else if(e.loot&&(LOOT_GLOW.outline.all||hid>0)&&ghosts++<WDEPTH.ghost.most)ghostOver(e,x0,y0,x1-x0+1,y1-y0+1,LOOT_GLOW.outline)}}}
  finally{WDEPTH.trk=false;if(di)ctx.drawImage=WDEPTH.di;else delete ctx.drawImage;if(fr)ctx.fillRect=WDEPTH.fr;else delete ctx.fillRect}
  // (the structures' pictures kept while a fight on the map is drawn after the map, its men and fallen overdrawn by them too: render.js
  //  drawBattle; drawWorld clears them as it begins)
  for(const e of top)one(e);if(!fightOnMapDrawn())WDEPTH.pics.length=0}
// (a fight on the map being drawn: the battle's B, not the box above)
function fightOnMapDrawn(){return typeof B!=='undefined'&&!!B&&!!B.world}
// a world goes in: no fades carried over
onWorld(()=>{WDEPTH.al.clear();WDEPTH.cov.clear();WDEPTH.t=0});
