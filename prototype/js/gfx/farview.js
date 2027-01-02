'use strict';
/* ---------- the map from afar (doc/STRATEGIC_ZOOM_DESIGN.md §3, §6; the owner, 2026-12-10: "Can you design the strategic map zoom out
   and zoom in seamlessly?"): what the map's canvas shows once the camera (world/worldcamera.js WorldCamera#afar) is farther out than
   the land's painter goes. The paper map (ui/map.js fullMapPic: the land an ink wash, the realms' tints and borders, bare paper
   where you never went) drawn at the camera's own scale in the screen's own pixels, so a pinch is drawn exactly each frame and
   costs one picture laid down; on it what the full map marked (the holdings' and places' glyphs and names, the crossings, the
   provinces' danger, your quests' goals, the rumours), the parties in your sight as dots in their colours, where you are going, and
   you. Nothing new is learned from afar: all of it is what the map near you would show, or the full map did.
   From far down to far x STRATEGIC_ZOOM.fade the painted land is still drawn, shrunk on the paper and fading (frame, keep, over), so
   the land turns into its map without a cut. A tap sets you out (tap). The numbers: data/world.js STRATEGIC_ZOOM.paper ---------- */
/* ---------- the country (doc/STRATEGIC_ZOOM_DESIGN.md §3, §6): between the painter's last stop and the paper the painted land kept,
   one flat picture a chunk of the map (CHUNK game px, 1 px a game px: FarChunk) with its trees, buildings, walls and the realms'
   tints and borders drawn in, laid on the paper where you know the land; made in the frame's spare time while the view rests in
   the country, a window at a time (FarView idle). The numbers: data/world.js STRATEGIC_ZOOM.country ---------- */
// (the scene of a window of the map, made as the frame makes its own (render.js WorldFrame#scene) but of the land alone: its ground
//  the painted chunks as they are, nobody on it, no life)
class ChunkFrame extends WorldFrame{
  ground(){const {cam}=this,WA=WorldArt,fr=sceneRes(),x1=cam.x+VW,y1=cam.y+VH;
    for(let cy=Math.max(0,Math.floor(cam.y/CHUNK));cy<=Math.min(WA.rows-1,Math.floor((y1-1)/CHUNK));cy++)for(let cx=Math.max(0,Math.floor(cam.x/CHUNK));cx<=Math.min(WA.cols-1,Math.floor((x1-1)/CHUNK));cx++){
      const c=WA.chunks.get(cy*WA.cols+cx);if(!c)continue;const [X,Y,w,h]=WA.rect(cx,cy),sx=Math.max(cam.x,X),sy=Math.max(cam.y,Y),sw=Math.min(x1,X+w)-sx,sh=Math.min(y1,Y+h)-sy;if(sw<=0||sh<=0)continue;
      if(fr>1&&c.fcv&&c.fr===fr)ctx.drawImage(c.fcv,(sx-X)*fr,(sy-Y)*fr,sw*fr,sh*fr,sx-cam.x,sy-cam.y,sw,sh);else ctx.drawImage(c.cv,sx-X,sy-Y,sw,sh,sx-cam.x,sy-cam.y,sw,sh)}}
  everyone(){}
}
/* a chunk's kept picture: made a window (country.win game px square) at a time into a canvas of its own, at the painter's fine px (r)
   and shrunk to 1 px a game px, the old one shown until the new is whole; masked by what you know of its land (shown) */
class FarChunk{
  constructor(cx,cy){const [X,Y,w,h]=WorldArt.rect(cx,cy);Object.assign(this,{cx,cy,X,Y,w,h,cv:null,nc:null,next:0,at:0,land:-1,tick:-1,sig:-1,known:0,mk:null,shown:null})}
  get k(){return this.cy*WorldArt.cols+this.cx}
  // (to make again: the land changed, its things were let go (forget), or it is older than country.stale ms)
  stale(now){return !this.cv||this.land!==landVer||now-this.at>STRATEGIC_ZOOM.country.stale}
  /* one window more made (true), or what it waits for asked for (false): the painted chunks under it and round it (their trees reach
     in), the buildings and walls of the holdings near it, one at a time */
  step(win,r,ms){const nx=Math.ceil(this.w/win),ny=Math.ceil(this.h/win),i=this.next,x=this.X+(i%nx)*win,y=this.Y+Math.floor(i/nx)*win,w=Math.min(win,this.X+this.w-x),h=Math.min(win,this.Y+this.h-y);
    const need=FarChunk.needs(x,y,w,h,r,ms);if(need!==null)return need;
    if(!this.nc)this.nc=mkg(this.w,this.h);const low=FarChunk.scene(x,y,w,h,r),g=this.nc.getContext('2d');
    g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(low,0,0,w*low.r,h*low.r,x-this.X,y-this.Y,w,h);g.restore();
    if(++this.next>=nx*ny){this.cv=this.nc;this.nc=null;this.next=0;this.at=performance.now();this.land=landVer;this.tick=-1}return true}
  // (false: something it needs asked for; true: one of them made now; null: all there)
  static needs(x,y,w,h,r,ms){const WA=WorldArt,M=STRATEGIC_ZOOM.country.reach;
    for(const t of TOWNS){if(t.gone||!t.lots||t.x<x-M||t.x>x+w+M||t.y<y-M||t.y>y+h+M)continue;if(lotWarmOne(t,r,ms))return true;
      const sp=TOWN_WALL.on&&wallOf(t)>0&&TownWall.unready(t);if(sp)return TownWall.ahead(sp,ms)}
    let wait=false;const now=performance.now();
    for(let cy=Math.max(0,Math.floor((y-8)/CHUNK));cy<=Math.min(WA.rows-1,Math.floor((y+h+64)/CHUNK));cy++)for(let cx=Math.max(0,Math.floor((x-48)/CHUNK));cx<=Math.min(WA.cols-1,Math.floor((x+w+48)/CHUNK));cx++){
      const k=cy*WA.cols+cx,c=WA.chunks.get(k);if(c&&(c.fine||1)>=r)continue;wait=true;
      if(!WA.queue.some(q=>q[0]===cx&&q[1]===cy))WA.queue.unshift([cx,cy]);if(!WA.miss.has(k))WA.miss.set(k,now-ART_WORKERS.help-1)}// (painted in spare time: main.js paintIdle, WorldArt idle)
    return wait?false:null}
  // (the scene of the window (x, y, w, h) at r fine px a game px, everything known: the frame's own canvas left as it was)
  static scene(x,y,w,h,r){const sv=[VW,VH,VS,MEM,ctx],on=VIEW_SEEN.on;
    try{VS=r;VW=w;VH=h;MEM=null;VIEW_SEEN.on=false;VIEW_SEEN.key='';TGRASS.skip=1e9;const F=new ChunkFrame({x,y});F.scene();return F.low}
    finally{[VW,VH,VS,MEM,ctx]=sv;VIEW_SEEN.on=on;VIEW_SEEN.key='';TXTQ=null;LIGHTQ=[];BANNERQ=[];PLAQUEQ=[];WDEPTH.pics.length=0}}
  /* what of it is shown: the picture where you know the land (a tile's edge soft), brought up to date as you learn more (seenTick);
     null: none of it known, or not made */
  view(){if(!this.cv)return null;if(this.tick===seenTick)return this.shown;this.tick=seenTick;
    const S=seenArr(),tx0=Math.floor(this.X/TILE)-1,ty0=Math.floor(this.Y/TILE)-1,tw=Math.ceil(this.w/TILE)+2,th=Math.ceil(this.h/TILE)+2;let h=0,n=0;
    for(let j=0;j<th;j++)for(let i=0;i<tw;i++){const x=tx0+i,y=ty0+j,v=x>=0&&y>=0&&x<MW&&y<MH?S[y*MW+x]?1:0:1;h=(Math.imul(h,31)+v*(j*tw+i+1))|0;n+=v}
    if(h===this.sig&&this.shown!==undefined&&this.shownOf===this.cv)return this.shown;this.sig=h;this.shownOf=this.cv;
    if(n===tw*th)return this.shown=this.cv;if(!n)return this.shown=null;
    const m=FarChunk.mask||(FarChunk.mask=mkg(tw,th)),mg=m.getContext('2d'),id=mg.createImageData(tw,th);if(m.width!==tw||m.height!==th){m.width=tw;m.height=th}
    for(let j=0;j<th;j++)for(let i=0;i<tw;i++){const x=tx0+i,y=ty0+j;id.data[(j*tw+i)*4+3]=x>=0&&y>=0&&x<MW&&y<MH&&!S[y*MW+x]?0:255}mg.putImageData(id,0,0);
    const c=this.mk||(this.mk=mkg(this.w,this.h)),g=c.getContext('2d');g.save();g.globalCompositeOperation='copy';g.drawImage(this.cv,0,0);g.globalCompositeOperation='destination-in';g.imageSmoothingEnabled=true;
    g.drawImage(m,0,0,tw,th,tx0*TILE-this.X+TILE/2,ty0*TILE-this.Y+TILE/2,tw*TILE,th*TILE);g.restore();return this.shown=c}
}
class FarMap{
  constructor(){Object.assign(this,{pics:{},of:null,snap:null,pat:null,ms:0,prov:null,provAt:0,chunks:new Map(),made:0,wms:0})}
  /* the paper's picture at 1 px per k tiles (1: the smooth one, FULLMAP.smooth px a tile), kept. When you know more land it is
     brought up to date paper.remake ms apart at least (now: at once): only the boxes of tiles that changed are made again and laid in
     (patch: plain, its realms' edges square until the next whole making), so walking with the map afar costs little; the whole
     picture again when a realm's land changed, or once paper.rough of the world has been patched. Its making's ms in ms */
  pic(k,now){const K=STRATEGIC_ZOOM.paper,t=performance.now();if(this.of!==WM){this.of=WM;this.pics={};this.prov=null;this.chunks.clear()}
    landFresh();const key=seenTick+'|'+landVer;let p=this.pics[k];
    if(p&&p.key!==key&&(now||t-p.at>=K.remake)){const L=p.land===landVer&&k===1?this.changed(p):null;
      if(L&&p.rough+L.reduce((n,b)=>n+b.w*b.h,0)<=K.rough*MW*MH){for(const b of L)this.patch(p,b);p.key=key;p.at=t}else p=null}
    if(!p){const S=seenArr(),c=fullMapPic(WM,k,S,LAND,TOWNS,null,true);this.ms=FULLMAP.ms;p=this.pics[k]={cv:c,key,at:t,land:landVer,seen:S.slice(),rough:0}}
    return p.cv}
  /* (the boxes of tiles you have come to know since picture p was last brought up to date, a tile wider each way: tiles within
     paper.near of a box join it, so what an army of yours learns far off is a box of its own. One box round both was most of the
     world, and the whole picture was made again each time: 2026-12-31) */
  changed(p){const S=seenArr(),O=p.seen,N=STRATEGIC_ZOOM.paper.near,L=[];let b=null;const near=(b,x,y)=>x>=b.x0-N&&x<=b.x1+N&&y>=b.y0-N&&y<=b.y1+N;
    for(let y=0,i=0;y<MH;y++)for(let x=0;x<MW;x++,i++){if(S[i]===O[i])continue;if(!b||!near(b,x,y))b=L.find(q=>near(q,x,y));if(!b)L.push(b={x0:x,y0:y,x1:x,y1:y});
      if(x<b.x0)b.x0=x;if(x>b.x1)b.x1=x;if(y>b.y1)b.y1=y}
    return L.map(b=>{const x=Math.max(0,b.x0-1),y=Math.max(0,b.y0-1);return{x,y,w:Math.min(MW-1,b.x1+1)-x+1,h:Math.min(MH-1,b.y1+1)-y+1}})}
  // (box b of picture p made again from the tiles as they are now, a tile more round it for its coasts and edges, and laid in)
  patch(p,b){const t0=performance.now(),S=seenArr(),u=1/p.cv.tpp,x=Math.max(0,b.x-1),y=Math.max(0,b.y-1),B={x,y,w:Math.min(MW,b.x+b.w+1)-x,h:Math.min(MH,b.y+b.h+1)-y},c=fullMapPic(WM,1,S,LAND,TOWNS,B,false),g=p.cv.getContext('2d');
    g.imageSmoothingEnabled=false;g.drawImage(c,b.x-x,b.y-y,b.w,b.h,b.x*u,b.y*u,b.w*u,b.h*u);p.seen.set(S);p.rough+=b.w*b.h;this.ms=performance.now()-t0}
  // (the picture a scale needs: under 1 CSS px a tile, 1 px per so many tiles, as the full map's; ready before it is asked for)
  kOf(s){const ppt=s*TILE/dprOf();return ppt<1?Math.round(1/ppt):1}
  warm(now,s){this.pic(s?this.kOf(s):1,now)}
  /* a frame of the map with the camera afar, in the painter's place (render.js frameDraw; false: not afar). While the painted land
     still has a share it is drawn first as it is at far, kept (keep), and laid back shrunk on the paper by that share (over) */
  frame(){const C=MapCam;if(!C.afar)return false;const a=C.land;
    if(a>0){if(World3D.plainMap)drawWorld();else{World3D.near=true;try{World3D.frame()||World3D.holds()}finally{World3D.near=false}}this.keep()}else{reveal();C.place()}// (no painter: what you see is still learned, the view still placed)
    this.draw();if(a>0)this.over(a);return true}
  keep(){const w=cv.width,h=cv.height;if(!this.snap||this.snap.width!==w||this.snap.height!==h)this.snap=mkc(w,h,()=>{});
    const g=this.snap.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='copy';if(World3D.state==='ready'){g.imageSmoothingEnabled=false;g.drawImage(World3D.V.cv,0,0,w,h);g.globalCompositeOperation='source-over'}g.drawImage(cv,0,0);g.globalCompositeOperation='source-over'}
  over(a){const k=MapCam.s/VS,w=cv.width,h=cv.height;ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=a;ctx.imageSmoothingEnabled=true;ctx.drawImage(this.snap,(w-w*k)/2,(h-h*k)/2,w*k,h*k);ctx.restore()}
  // ---- the country's pictures
  // (none in the 3D game: they are flat pictures of trees and houses; its country is the paper map, marks and icons alone: the owner,
  //  2027-01-01, "dont use 2d sprites or units display. But can use ui icons")
  // (the share they are drawn with at scale s: whole in the country, fading out down to country.fade past it; 0 off)
  landA(s){const K=STRATEGIC_ZOOM.country;return !K.on||!World3D.plainMap?0:s>=1?1:Math.max(0,(s-K.fade)/(1-K.fade))}
  // (the chunks the view shows, ring wider each way, nearest its middle first)
  inView(ring){const C=MapCam,WA=WorldArt,s=C.s,hw=cv.width/2/s,hh=cv.height/2/s,a=[];
    const c0=Math.max(0,Math.floor((C.cx-hw)/CHUNK)-ring),c1=Math.min(WA.cols-1,Math.floor((C.cx+hw)/CHUNK)+ring),r0=Math.max(0,Math.floor((C.cy-hh)/CHUNK)-ring),r1=Math.min(WA.rows-1,Math.floor((C.cy+hh)/CHUNK)+ring);
    for(let cy=r0;cy<=r1;cy++)for(let cx=c0;cx<=c1;cx++)a.push([Math.hypot((cx+.5)*CHUNK-C.cx,(cy+.5)*CHUNK-C.cy),cx,cy]);return a.sort((p,q)=>p[0]-q[0])}
  /* the frame's spare time (main.js paintIdle): while the view rests in the country, a window of the chunk most wanted made (those in
     view first, the nearest to the middle, then a ring round; none where you know no land), or what it waits for asked for; one
     chunk at a time; the farthest let go past the cap */
  idle(ms){const K=STRATEGIC_ZOOM.country,C=MapCam;if(!K.on||!World3D.plainMap||!STRATEGIC_ZOOM.realm||!C.afar||C.moving()||C.s<1||!(ms>=K.min)||!WM)return 0;
    const t0=performance.now(),WA=WorldArt,ph=WA.cap<32,win=ph?K.phoneWin:K.win,cap=ph?K.phoneCap:K.cap,r=sceneRes(),now=t0;
    for(const [,cx,cy] of this.inView(1)){const k=cy*WA.cols+cx;let c=this.chunks.get(k);const [X,Y,w,h]=WA.rect(cx,cy);
      if(c&&!c.stale(now)&&!c.nc||!seenAny(X,Y,X+w,Y+h))continue;if(!c)this.chunks.set(k,c=new FarChunk(cx,cy));
      const at=c.at;c.step(win,r,ms);if(c.at!==at)this.made++;break}// (one at a time, waiting or not: what it asks the painter for stays painted (WorldArt keeps so many))
    if(this.chunks.size>cap){const keep=new Set(this.inView(1).slice(0,cap).map(q=>q[2]*WA.cols+q[1]));for(const k of [...this.chunks.keys()])if(this.chunks.size>cap&&!keep.has(k))this.chunks.delete(k)}
    return this.wms=performance.now()-t0}
  // (the painted land let go in the px rect x0..x1, y0..y1 (gfx/worldart.js forget), or all of it: those pictures made again)
  forget(x0,y0,x1,y1){for(const c of this.chunks.values())if(x0==null||c.X<x1&&c.X+c.w>x0&&c.Y<y1&&c.Y+c.h>y0)c.land=-1}
  // (the chunk at map point (x, y) shown: its picture over the paper there)
  shownAt(x,y){const WA=WorldArt,c=this.chunks.get(Math.floor(y/CHUNK)*WA.cols+Math.floor(x/CHUNK));return !!c&&!!c.cv&&!!c.shown&&this.landA(MapCam.s)>=.5}
  // (the kept pictures onto the paper, a whole device px each, so they meet with no seam)
  land(g,X,Y,a){if(a<=0)return;const s=MapCam.s;g.save();g.globalAlpha=a;g.imageSmoothingEnabled=s<1;
    for(const [,cx,cy] of this.inView(0)){const c=this.chunks.get(cy*WorldArt.cols+cx),v=c&&c.view();if(!v)continue;const x=Math.round(X(c.X)),y=Math.round(Y(c.Y));g.drawImage(v,x,y,Math.round(X(c.X+c.w))-x,Math.round(Y(c.Y+c.h))-y)}g.restore()}
  // (a party in the country: a banner in its colours on a pole, its men's count under it)
  banner(g,o,col,x,y,d){const B=STRATEGIC_ZOOM.country.flag,n=o.fighters??o.n,w=B.w*d,h=B.h*d,p=B.pole*d;
    g.fillStyle=B.ink;g.fillRect(x-d/2,y-p,d,p);g.fillRect(x,y-p-d,w+d,h+2*d);g.fillStyle=col;g.fillRect(x+d,y-p,w-d,h);
    if(n>1){g.font='700 '+B.n[0]*d+'px Arial,sans-serif';g.lineWidth=2.5*d;g.strokeStyle=B.n[2];g.textBaseline='top';g.strokeText(String(n),x,y+d);g.fillStyle=B.n[1];g.fillText(String(n),x,y+d)}}
  // (the provinces' danger at their seats, reckoned once a second: world/provinces.js)
  provinces(){const t=performance.now();if(this.prov&&t-this.provAt<1000)return this.prov;this.provAt=t;
    return this.prov=!PROVINCE.on?[]:Provinces.all().filter(p=>seenTile(p.seat.tx,p.seat.ty)).map(p=>{const d=Provinces.danger(p);return{s:p.seat,lv:d.lv,word:d.word,lock:GATES.on&&!Gates.admits(p.seat).ok}})}
  // the paper and its marks onto the canvas, the camera's middle in the canvas's, s device px a game px
  draw(){const C=MapCam,K=STRATEGIC_ZOOM.paper,F=FULLMAP,s=C.s,d=dprOf(),W=cv.width,H=cv.height,ppt=s*TILE/d,pic=this.pic(this.kOf(s)),g=ctx;
    const x0=W/2-C.cx*s,y0=H/2-C.cy*s,mw=MW*TILE*s,mh=MH*TILE*s,X=x=>x0+x*s,Y=y=>y0+y*s,on=(x,y,m)=>x>-m&&y>-m&&x<W+m&&y<H+m,TX=t=>X((t.tx+.5)*TILE),TY=t=>Y((t.ty+.5)*TILE);
    g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';
    // the table, the sheet's shadow, then of the picture what is on the screen
    g.fillStyle=K.table;g.fillRect(0,0,W,H);g.fillStyle=K.shade[0];g.fillRect(x0+K.shade[1]*d,y0+K.shade[2]*d,mw,mh);
    {const u=pic.width/mw,v=pic.height/mh,sx=Math.max(0,-x0)*u,sy=Math.max(0,-y0)*v,ex=Math.min(pic.width,(W-x0)*u),ey=Math.min(pic.height,(H-y0)*v);
      if(ex>sx&&ey>sy){g.imageSmoothingEnabled=u>1||1/u>K.soft;g.drawImage(pic,sx,sy,ex-sx,ey-sy,x0+sx/u,y0+sy/v,(ex-sx)/u,(ey-sy)/v)}}
    // its grain, fixed to the land, and its inked edge
    {const a=Math.max(0,x0),b=Math.max(0,y0),c=Math.min(W,x0+mw),e=Math.min(H,y0+mh);
      if(c>a&&e>b){const pat=this.pat||(this.pat=g.createPattern(fmGrain(),'repeat'));pat.setTransform(new DOMMatrix([d,0,0,d,x0,y0]));g.fillStyle=pat;g.fillRect(a,b,c-a,e-b)}
      g.strokeStyle=K.edge[0];g.lineWidth=K.edge[1]*d;g.strokeRect(x0,y0,mw,mh)}
    // the country's pictures of the painted land, where you know it
    const la=this.landA(s);this.land(g,X,Y,la);const shown=(x,y)=>la>=.5&&this.shownAt(x,y);
    const zs=fmIconScale(ppt)*d,names=ppt>=F.names;g.imageSmoothingEnabled=true;g.lineJoin='round';
    // the crossings on land you have seen
    if(ppt>=K.cross[0]){const r=K.cross[1]*d/2;g.lineWidth=d;g.strokeStyle=K.name.ink;
      for(const x of WM.crossings||[]){const tx=x.i%MW,ty=Math.floor(x.i/MW),px=X((tx+.5)*TILE),py=Y((ty+.5)*TILE);if(!on(px,py,r*2)||!seenTile(tx,ty)||shown((tx+.5)*TILE,(ty+.5)*TILE))continue;g.fillStyle=K.cross[2][x.kind]||K.cross[2].bridge;g.fillRect(px-r,py-r,r*2,r*2);g.strokeRect(px-r,py-r,r*2,r*2)}}
    // the holdings you have seen (each in its colours as you last saw it, a great one's name always, the rest from FULLMAP.names;
    // where the country shows its buildings, its name alone), then the places
    g.textAlign='center';g.textBaseline='top';
    for(const t of TOWNS){const px=TX(t),py=TY(t);if(!on(px,py,90*d)||!seenTile(t.tx,t.ty))continue;const kd=F.kinds[t.kind]?t.kind:'village',big=HOLDING_TYPES[t.kind]?.tier>=3;
      const h=shown(t.x,t.y)?F.icon[kd]*zs*.6:this.glyph(g,mapObjectGlyph(t),t._memCol||facCol(t),px,py,F.icon[kd]*zs);if(names||big)this.name(g,Discovery.nameOf(t),px,py+h/2+d,Discovery.named(t),big)}
    for(const o of fullMapSites()){const px=X(o.x),py=Y(o.y);g.globalAlpha=heardOnly(o)?F.heard:.92;if(on(px,py,30*d))this.glyph(g,mapObjectGlyph(o),o.mapDot()?.[0]||WUI_K.col.neutral,px,py,F.icon.site*zs)}g.globalAlpha=1;
    // the provinces' danger over their seats, once the names show
    if(names){g.font='700 '+10*d+'px Arial,sans-serif';g.textBaseline='middle';
      for(const p of this.provinces()){const px=TX(p.s),py=TY(p.s)-26*zs;if(!on(px,py,60*d))continue;const w=g.measureText(p.word).width+(p.lock?17:8)*d,h=13*d;
        g.fillStyle=K.prov.bg;g.fillRect(px-w/2,py-h/2,w,h);g.fillStyle=K.prov.col[p.lv]||K.prov.col[0];g.fillText(p.word,px-(p.lock?4.5*d:0),py+d/2);
        if(p.lock){g.fillStyle=K.prov.lock;g.fillRect(px+w/2-11*d,py-3*d,7*d,6*d)}}
      g.textBaseline='top'}
    // your quests' goals (the tracked one the strongest), the rumours
    for(const m of questMapMarks()){const px=X(m.x),py=Y(m.y);if(on(px,py,20*d))this.pin(g,m.kind,m.on?QUEST_MARK.on:QUEST_MARK.col,px,py,(m.on?18:14)*d)}
    for(const m of rumourMarks()){const a=rumourFade(m),px=X(m.x),py=Y(m.y);if(a<=0||!on(px,py,20*d))continue;g.globalAlpha=a;this.pin(g,m.i?'search':'rumor',m.i?INTEL.col:RUMOUR_COL,px,py,14*d);g.globalAlpha=1}
    // the parties, beasts and caravans in your sight: a dot each in its colours (a boss, an encounter: its glyph)
    {const D=K.dot;g.lineWidth=d;g.strokeStyle=D.ink;
      mapDots(vis(),(o,q)=>{if(o.mapKind==='town'||o.mapKind==='site')return;const px=X(o.x),py=Y(o.y);if(!on(px,py,12*d))return;
        const gl=mapObjectGlyph(o);if(gl){this.glyph(g,gl,gl==='boss'?MAP_BOSS_COL:q[0],px,py,D.glyph*d);return}
        if(la>=.5){this.banner(g,o,q[0],px,py,d);g.lineWidth=d;g.strokeStyle=D.ink;return}// (in the country a banner)
        g.beginPath();g.arc(px,py,Math.max(D.min,q[1]*D.u)*d,0,Math.PI*2);g.fillStyle=q[0];g.fill();g.stroke()})}
    // where you are going, by the way you will walk there (gfx/worldui.js WUI.way, as the map's footprints; it was a straight line: the
    // owner, 2027-01-02, "For path preview it still not match with unit path finding?"), and you
    {const U=K.you,px=X(P.x),py=Y(P.y),r=U.d*d/2;
      if(P.tx!=null){const G0=K.goal,M=UnknownLand.mark(),qx=X(M.x),qy=Y(M.y);g.strokeStyle=G0.ink;g.lineWidth=1.5*d;this.way(g,X,Y,px,py,d);
        g.beginPath();g.arc(qx,qy,G0.r*d,0,Math.PI*2);g.stroke();g.beginPath();g.arc(qx,qy,1.5*d,0,Math.PI*2);g.fillStyle=G0.ink;g.fill()}
      g.beginPath();g.arc(px,py,r,0,Math.PI*2);g.fillStyle=U.fill;g.fill();g.lineWidth=2*d;g.strokeStyle=U.ring;g.stroke();
      g.beginPath();g.arc(px,py,r+1.5*d,0,Math.PI*2);g.lineWidth=d;g.strokeStyle=U.ink;g.globalAlpha=performance.now()/1000%U.pulse<U.pulse/2?1:.35;g.stroke()}
    g.restore()}
  // (a map glyph w px wide, its middle at (x, y): its height; a pin h px tall standing on (x, y); a name under (x, y))
  glyph(g,kind,col,x,y,w){const c=wuiArrow(kind,col),h=w*c.height/c.width;g.drawImage(c,x-w/2,y-h/2,w,h);return h}
  pin(g,kind,col,x,y,h){const c=wuiArrow(kind,col),w=h*c.width/c.height;g.drawImage(c,x-w/2,y-h*.85,w,h)}
  // (your way from (px, py) on, dashed: its points from where you are along it, one every few px)
  way(g,X,Y,px,py,d){wuiSync(performance.now());const w=WUI.way;if(!w)return;let lx=px,ly=py;g.setLineDash([4*d,4*d]);g.beginPath();g.moveTo(px,py);
    for(let i=w.i+1;i<w.n;i++){const x=X(w.X[i]),y=Y(w.Y[i]);if(i<w.n-1&&Math.hypot(x-lx,y-ly)<3*d)continue;g.lineTo(x,y);lx=x;ly=y}g.stroke();g.setLineDash([])}
  name(g,txt,x,y,known,big){const N=STRATEGIC_ZOOM.paper.name,d=dprOf();g.font='italic '+(known?700:400)+' '+(big?N.big:N.px)*d+'px Georgia,"Times New Roman",serif';
    g.lineWidth=3*d;g.strokeStyle=N.halo;g.strokeText(txt,x,y);g.fillStyle=known?N.ink:N.unk;g.fillText(txt,x,y)}
  /* a tap or a click afar at map point (wx, wy) (ui/input.js worldGo): within STRATEGIC_ZOOM.tap CSS px of a holding's or a place's
     mark you set out for it, as a click on it does; else for that point, on land you never saw too
     (world/unknown.js); off the sheet, nowhere (false) */
  tap(wx,wy){if(wx<0||wy<0||wx>=MW*TILE||wy>=MH*TILE)return false;const best=this.near(wx,wy);
    if(best){worldApproach(best);return true}
    worldMove(wx,wy);return true}
  // (the holding or the place whose mark that point is on, or null)
  near(wx,wy){let best=null,bd=STRATEGIC_ZOOM.tap/MapCam.px;
    const near=(o,x,y)=>{const q=Math.hypot(x-wx,y-wy);if(q<bd){bd=q;best=o}};
    for(const t of TOWNS)if(seenTile(t.tx,t.ty))near(t,(t.tx+.5)*TILE,(t.ty+.5)*TILE);for(const o of fullMapSites())near(o,o.x,o.y);return best}
}
const FarView=new FarMap();
