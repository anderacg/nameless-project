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
class FarMap{
  constructor(){Object.assign(this,{pics:{},of:null,snap:null,pat:null,ms:0,prov:null,provAt:0})}
  /* the paper's picture at 1 px per k tiles (1: the smooth one, FULLMAP.smooth px a tile), kept. When you know more land it is
     brought up to date paper.remake ms apart at least (now: at once): only the box of tiles that changed is made again and laid in
     (patch: plain, its realms' edges square until the next whole making), so walking with the map afar costs little; the whole
     picture again when a realm's land changed, or once paper.rough of the world has been patched. Its making's ms in ms */
  pic(k,now){const K=STRATEGIC_ZOOM.paper,t=performance.now();if(this.of!==WM){this.of=WM;this.pics={};this.prov=null}
    landFresh();const key=seenTick+'|'+landVer;let p=this.pics[k];
    if(p&&p.key!==key&&(now||t-p.at>=K.remake)){const b=p.land===landVer&&k===1&&this.changed(p);
      if(b&&p.rough+b.w*b.h<=K.rough*MW*MH){this.patch(p,b);p.key=key;p.at=t}else p=null}
    if(!p){const S=seenArr(),c=fullMapPic(WM,k,S,LAND,TOWNS,null,true);this.ms=FULLMAP.ms;p=this.pics[k]={cv:c,key,at:t,land:landVer,seen:S.slice(),rough:0}}
    return p.cv}
  // (the box of tiles you have come to know since picture p was last brought up to date, a tile wider each way; null: none)
  changed(p){const S=seenArr(),O=p.seen;let x0=MW,y0=MH,x1=-1,y1=-1;for(let y=0,i=0;y<MH;y++)for(let x=0;x<MW;x++,i++)if(S[i]!==O[i]){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
    if(x1<0)return null;x0=Math.max(0,x0-1);y0=Math.max(0,y0-1);x1=Math.min(MW-1,x1+1);y1=Math.min(MH-1,y1+1);return{x:x0,y:y0,w:x1-x0+1,h:y1-y0+1}}
  // (box b of picture p made again from the tiles as they are now, a tile more round it for its coasts and edges, and laid in)
  patch(p,b){const t0=performance.now(),S=seenArr(),u=1/p.cv.tpp,x=Math.max(0,b.x-1),y=Math.max(0,b.y-1),B={x,y,w:Math.min(MW,b.x+b.w+1)-x,h:Math.min(MH,b.y+b.h+1)-y},c=fullMapPic(WM,1,S,LAND,TOWNS,B,false),g=p.cv.getContext('2d');
    g.imageSmoothingEnabled=false;g.drawImage(c,b.x-x,b.y-y,b.w,b.h,b.x*u,b.y*u,b.w*u,b.h*u);p.seen.set(S);p.rough+=b.w*b.h;this.ms=performance.now()-t0}
  // (the picture a scale needs: under 1 CSS px a tile, 1 px per so many tiles, as the full map's; ready before it is asked for)
  kOf(s){const ppt=s*TILE/dprOf();return ppt<1?Math.round(1/ppt):1}
  warm(now,s){this.pic(s?this.kOf(s):1,now)}
  /* a frame of the map with the camera afar, in the painter's place (render.js frameDraw; false: not afar). While the painted land
     still has a share it is drawn first as it is at far, kept (keep), and laid back shrunk on the paper by that share (over) */
  frame(){const C=MapCam;if(!C.afar)return false;const a=C.land;
    if(a>0){drawWorld();this.keep()}else{reveal();C.place()}// (no painter: what you see is still learned, the view still placed)
    this.draw();if(a>0)this.over(a);return true}
  keep(){const w=cv.width,h=cv.height;if(!this.snap||this.snap.width!==w||this.snap.height!==h)this.snap=mkc(w,h,()=>{});
    const g=this.snap.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='copy';g.drawImage(cv,0,0);g.globalCompositeOperation='source-over'}
  over(a){const k=MapCam.s/VS,w=cv.width,h=cv.height;ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=a;ctx.imageSmoothingEnabled=true;ctx.drawImage(this.snap,(w-w*k)/2,(h-h*k)/2,w*k,h*k);ctx.restore()}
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
    const zs=fmIconScale(ppt)*d,names=ppt>=F.names;g.imageSmoothingEnabled=true;g.lineJoin='round';
    // the crossings on land you have seen
    if(ppt>=K.cross[0]){const r=K.cross[1]*d/2;g.lineWidth=d;g.strokeStyle=K.name.ink;
      for(const x of WM.crossings||[]){const tx=x.i%MW,ty=Math.floor(x.i/MW),px=X((tx+.5)*TILE),py=Y((ty+.5)*TILE);if(!on(px,py,r*2)||!seenTile(tx,ty))continue;g.fillStyle=K.cross[2][x.kind]||K.cross[2].bridge;g.fillRect(px-r,py-r,r*2,r*2);g.strokeRect(px-r,py-r,r*2,r*2)}}
    // the holdings you have seen (each in its colours as you last saw it, a great one's name always, the rest from FULLMAP.names),
    // then the places
    g.textAlign='center';g.textBaseline='top';
    for(const t of TOWNS){const px=TX(t),py=TY(t);if(!on(px,py,90*d)||!seenTile(t.tx,t.ty))continue;const kd=F.kinds[t.kind]?t.kind:'village',big=HOLDING_TYPES[t.kind]?.tier>=3;
      const h=this.glyph(g,mapObjectGlyph(t),t._memCol||facCol(t),px,py,F.icon[kd]*zs);if(names||big)this.name(g,Discovery.nameOf(t),px,py+h/2+d,Discovery.named(t),big)}
    g.globalAlpha=.92;for(const o of fullMapSites()){const px=X(o.x),py=Y(o.y);if(on(px,py,30*d))this.glyph(g,mapObjectGlyph(o),o.mapDot()?.[0]||WUI_K.col.neutral,px,py,F.icon.site*zs)}g.globalAlpha=1;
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
        g.beginPath();g.arc(px,py,Math.max(D.min,q[1]*D.u)*d,0,Math.PI*2);g.fillStyle=q[0];g.fill();g.stroke()})}
    // where you are going, and you
    {const U=K.you,px=X(P.x),py=Y(P.y),r=U.d*d/2;
      if(P.tx!=null){const G0=K.goal,qx=X(P.tx),qy=Y(P.ty);g.strokeStyle=G0.ink;g.lineWidth=1.5*d;g.setLineDash([4*d,4*d]);g.beginPath();g.moveTo(px,py);g.lineTo(qx,qy);g.stroke();g.setLineDash([]);
        g.beginPath();g.arc(qx,qy,G0.r*d,0,Math.PI*2);g.stroke();g.beginPath();g.arc(qx,qy,1.5*d,0,Math.PI*2);g.fillStyle=G0.ink;g.fill()}
      g.beginPath();g.arc(px,py,r,0,Math.PI*2);g.fillStyle=U.fill;g.fill();g.lineWidth=2*d;g.strokeStyle=U.ring;g.stroke();
      g.beginPath();g.arc(px,py,r+1.5*d,0,Math.PI*2);g.lineWidth=d;g.strokeStyle=U.ink;g.globalAlpha=performance.now()/1000%U.pulse<U.pulse/2?1:.35;g.stroke()}
    g.restore()}
  // (a map glyph w px wide, its middle at (x, y): its height; a pin h px tall standing on (x, y); a name under (x, y))
  glyph(g,kind,col,x,y,w){const c=wuiArrow(kind,col),h=w*c.height/c.width;g.drawImage(c,x-w/2,y-h/2,w,h);return h}
  pin(g,kind,col,x,y,h){const c=wuiArrow(kind,col),w=h*c.width/c.height;g.drawImage(c,x-w/2,y-h*.85,w,h)}
  name(g,txt,x,y,known,big){const N=STRATEGIC_ZOOM.paper.name,d=dprOf();g.font='italic '+(known?700:400)+' '+(big?N.big:N.px)*d+'px Georgia,"Times New Roman",serif';
    g.lineWidth=3*d;g.strokeStyle=N.halo;g.strokeText(txt,x,y);g.fillStyle=known?N.ink:N.unk;g.fillText(txt,x,y)}
  /* a tap or a click afar at map point (wx, wy) (ui/input.js worldGo): within STRATEGIC_ZOOM.tap CSS px of a holding's or a place's
     mark you set out for it, as a click on it does; on land you have seen, for that point; land you never saw, or off the sheet,
     nowhere (false) */
  tap(wx,wy){if(wx<0||wy<0||wx>=MW*TILE||wy>=MH*TILE)return false;let best=null,bd=STRATEGIC_ZOOM.tap/MapCam.px;
    const near=(o,x,y)=>{const q=Math.hypot(x-wx,y-wy);if(q<bd){bd=q;best=o}};
    for(const t of TOWNS)if(seenTile(t.tx,t.ty))near(t,(t.tx+.5)*TILE,(t.ty+.5)*TILE);for(const o of fullMapSites())near(o,o.x,o.y);
    if(best){worldApproach(best);return true}
    if(!seenAt(wx,wy)){toast('You do not know that land yet.');return false}
    worldMove(wx,wy);return true}
}
const FarView=new FarMap();
