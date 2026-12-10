'use strict';
/* ---------- the map's camera (doc/STRATEGIC_ZOOM_DESIGN.md; the owner, 2026-12-10: "Can you design the strategic map zoom out and
   zoom in seamlessly?"): where the map's view stands and how far, in one place. G.cam stays what it was, the view's corner in game
   px to 1/VS of one (what a click adds to; a fight on the map moves it itself: battle/camera.js); the camera sets it each frame
   (place), says which point of the map lies under a point of the canvas (at), and owns the zoom.
   The zoom: s, device px a game px, any number while it moves; the map is drawn sharp at a stop (a scale the land's art fits whole:
   core.js MAPZOOM hi down to far, a step of WORLD_VIEW.fine) and the canvas stretched by the browser between two (css), so a pinch
   follows the fingers and never waits for the painter. Let go, it glides to the nearest stop. Bands by the scale drawn: street (near
   and closer: today's map), march (farther: the same painter, the small life left out: shows).
   Where it looks: at your band (the follower: render.js camFollow) until it is put elsewhere (a drag, a pinch about the fingers:
   free, its middle cx, cy). In the street it follows you again as soon as you walk; from the march out it stays where it was put,
   until Back to me (home) or anything that needs you (rest).
   The numbers: data/world.js STRATEGIC_ZOOM; the screen's fit and the zoom's range: core.js MAPZOOM, fitScreen. The tests' fixed view
   keeps the zoom's old steps (step) unless a test asks (STRATEGIC_ZOOM.force) ---------- */
class WorldCamera{
  constructor(){Object.assign(this,{s:0,k:1,free:false,homing:false,held:false,cx:0,cy:0,glide:null,pin:null,fitAt:0,wheelAt:0,pt:0,shown:null})}
  live(){return STRATEGIC_ZOOM.on&&(!FIXED_VIEW||STRATEGIC_ZOOM.force)}
  // (a step of the stops: the finer art's; the fixed view's, one)
  get unit(){return FIXED_VIEW?1:WORLD_VIEW.fine}
  // the stops, closest first; the one drawn at for scale s (the closest not closer than s, so the stretched canvas covers the screen)
  stops(){const Z=MAPZOOM,o=[];for(let s=Z.hi;s>=Z.far;s-=this.unit)o.push(s);return o}
  sharp(s){const S=this.stops();return S.find(q=>q<=s+1e-6)??S[S.length-1]}
  nearest(s){return this.stops().reduce((a,q)=>Math.abs(Math.log(q/s))<Math.abs(Math.log(a/s))?q:a)}
  // the band a scale is drawn in (none given: the one drawn now), and whether a named thing is drawn in it (STRATEGIC_ZOOM.draws)
  band(s=VS){return !this.live()||s>=MAPZOOM.near?'street':'march'}
  shows(n){const B=STRATEGIC_ZOOM.bands,l=STRATEGIC_ZOOM.draws[n];return !l||B.indexOf(this.band())<=B.indexOf(l)}
  moving(){return !!(this.glide||this.pin||this.wheelAt)}
  // (the map is yours to look over: on it, or in a window of your own over it; not in a fight on it)
  ours(){return !B?.world&&(G.mode==='world'?!G.modal||!!ActionRing.now:STRATEGIC_ZOOM.keep.includes(G.mode)&&(G.mode!=='esc'||G.esc?.mode==='world'))}
  /* each frame, before the map is drawn (render.js frameDraw; map: the map is what is drawn): the glide a step on, the scale drawn
     at chosen (farther at once, closer every STRATEGIC_ZOOM.redraw ms while it moves), the canvas stretched to the scale asked */
  frame(map){const Z=MAPZOOM,SZ=STRATEGIC_ZOOM,now=performance.now();
    if(!this.live()||!map||!this.ours()){this.rest();return}
    const g=this.glide;
    if(g){const u=Math.min(1,(now-g.t0)/g.ms);if(!this.free&&g.o)g.w=this.mapAt(g.o);this.zoomTo(g.s0*Math.pow(g.s1/g.s0,u*u*(3-2*u)),g.o,g.w);if(u>=1){this.glide=null;this.settle()}}
    else if(this.wheelAt&&now-this.wheelAt>=SZ.rest){this.wheelAt=0;this.glideTo(this.nearest(this.s),null,null,SZ.settle)}
    else if(!this.moving())this.s=VS;// (at rest: the scale drawn, whoever set it: a setting, a window's new size)
    const d=this.sharp(this.s);if(d!==VS&&(d<VS||!this.moving()||now-this.fitAt>=SZ.redraw))this.drawAt(d);
    this.css(this.s/VS);this.button()}
  // (the map drawn at stop d: the street's remembered as the map's zoom, MAPZOOM.z; farther, the camera's own: MAPZOOM.out)
  drawAt(d){const Z=MAPZOOM;if(d>=Z.near){Z.out=0;Z.z=d===Z.auto?0:d}else Z.out=d;fitScreen();this.fitAt=performance.now()}
  css(k){if(Math.abs(k-1)<1e-4)k=1;if(k===this.k)return;this.k=k;cv.style.transform=k===1?'':'scale('+k.toFixed(4)+')'}
  // (at a stop: drawn there; the street's stored as the map's zoom, ui.js PREFS mapzoom)
  settle(){const Z=MAPZOOM;this.s=this.sharp(this.s);if(this.s!==VS)this.drawAt(this.s);if(this.s>=Z.near&&typeof prefSet==='function')prefSet('mapzoom',this.s===Z.auto?0:this.s);if(typeof zoomUI==='function')zoomUI();
    if(this.free&&!this.homing&&this.s>=Z.near&&Math.max(Math.abs(P.x-this.cx),Math.abs(P.y-this.cy))<CAM_FOLLOW.snap/2)this.homing=true}// (back in the street with you in its middle: yours to follow again)
  // (off the map, or something needs you: home at once, the street's own scale, nothing stretched)
  rest(){const Z=MAPZOOM;if(!this.free&&!this.moving()&&!Z.out&&this.k===1)return;
    Object.assign(this,{free:false,homing:false,held:false,glide:null,pin:null,wheelAt:0});if(Z.out){Z.out=0;fitScreen()}this.s=VS;this.css(1);this.button()}
  // ---- where it looks
  /* the view's corner this frame. Following: after your band (or who speaks: DialogueBox.camAt), eased (render.js camFollow), kept
     on the map. Free: its middle where it was put; going home, on its way back to you, the follower's again once it is near */
  place(){const C=G.cam,W=MW*TILE,H=MH*TILE,T=DialogueBox.camAt(P.x,P.y)||P,now=performance.now()/1000,dt=Math.min(.1,Math.max(0,now-this.pt));this.pt=now;
    if(this.free&&!this.live())this.free=false;
    if(this.free&&!this.homing&&!this.held&&!this.pin&&this.band()==='street'&&(P.tx!=null||G.chase))this.homing=true;// (in the street it follows you again as soon as you walk)
    if(this.free&&this.homing){const F=CAM_FOLLOW,SZ=STRATEGIC_ZOOM,tx=clamp(T.x,VW/2,W-VW/2),ty=clamp(T.y,VH/2,H-VH/2),dx=tx-this.cx,dy=ty-this.cy,d=Math.max(Math.abs(dx),Math.abs(dy));
      if(d>SZ.leap*Math.max(VW,VH)){this.cx=tx;this.cy=ty}else{const k=1-Math.exp(-dt/SZ.home);this.cx+=dx*k;this.cy+=dy*k}
      if(Math.max(Math.abs(tx-this.cx),Math.abs(ty-this.cy))<F.snap/2){F.x=this.cx;F.y=this.cy;F.t=now;this.free=this.homing=false}}
    if(this.free){this.cx=clamp(this.cx,VW/2,W-VW/2);this.cy=clamp(this.cy,VH/2,H-VH/2);C.x=snapV(this.cx-VW/2);C.y=snapV(this.cy-VH/2);return C}
    const F=camFollow(T.x,T.y);C.x=snapV(clamp(F.x-VW/2,0,W-VW));C.y=snapV(clamp(F.y-VH/2,0,H-VH));return C}
  // the map's point under canvas point p (input.js toCanvas): across as it lies, down the ground whose lifted picture shows there
  at(p){const x=G.cam.x+p.x;return{x,y:liftGround(x,G.cam.y+p.y).y}}
  // (CSS px a game px now; the flat map point o CSS px from the screen's middle)
  get px(){return this.s/dprOf()}
  mapAt(o){return{x:G.cam.x+VW/2+o.x/this.px,y:G.cam.y+VH/2+o.y/this.px}}
  // (put where it is told from now on, not after you: its middle where the view's is)
  loose(){if(this.free)return;this.free=true;this.homing=false;this.cx=G.cam.x+VW/2;this.cy=G.cam.y+VH/2}
  // the view dragged by (dx, dy) CSS px; grab and release: a finger or the mouse holds it (no going home under it)
  pan(dx,dy){if(!this.live())return;this.loose();this.homing=false;this.cx=clamp(this.cx-dx/this.px,VW/2,MW*TILE-VW/2);this.cy=clamp(this.cy-dy/this.px,VH/2,MH*TILE-VH/2)}
  grab(){this.held=true}
  release(){this.held=false}
  // Back to me: the view glides home to your band, at the street's scale you last used
  home(){if(!this.live()||!this.free&&this.s>=MAPZOOM.near)return false;this.pin=null;this.wheelAt=0;this.held=false;if(this.free)this.homing=true;
    if(this.s<MAPZOOM.near)this.glideTo(MAPZOOM.z||MAPZOOM.auto);return true}
  away(){return this.live()&&this.free&&!this.homing}
  // (the Back to me button, shown while the view is not on you: Ashmark.html #camHome)
  button(){const on=this.away()&&G.mode==='world'&&!G.modal;if(on===this.shown)return;this.shown=on;const b=document.getElementById('camHome');if(b)b.hidden=!on}
  // ---- the zoom
  /* the scale set to s. From the march out the view stays where it is put, so it is let loose there; loose, map point w stays o CSS
     px from the screen's middle (a pinch's fingers, the wheel's pointer; none: its middle stays). While it follows you its middle
     stays, so whoever holds a point takes it again each time until it is loose (the point under it as the map stood) */
  zoomTo(s,o,w){const Z=MAPZOOM;if(!this.free&&s<Z.near-1e-6&&!(this.glide&&this.glide.s1>=Z.near))this.loose();this.s=s;
    if(this.free&&!this.homing&&w){this.cx=w.x-o.x/this.px;this.cy=w.y-o.y/this.px}}
  glideTo(s1,o,w,ms=STRATEGIC_ZOOM.glide){if(Math.abs(s1-this.s)<1e-6&&!this.glide){this.settle();return}this.glide={s0:this.s,s1,o:o||null,w:o&&(w||this.mapAt(o)),t0:performance.now(),ms}}
  // two fingers: span CSS px apart, their middle o CSS px from the screen's middle; let go, the nearest stop
  pinchStart(o,span){if(!this.live())return;this.glide=null;this.wheelAt=0;this.pin={s0:this.s||VS,d0:Math.max(1,span),o,w:this.mapAt(o)}}
  pinchMove(o,span){const p=this.pin,S=this.stops();if(!p)return;if(!this.free)p.w=this.mapAt(p.o);p.o=o;this.zoomTo(clamp(p.s0*span/p.d0,S[S.length-1],S[0]),o,p.w)}
  pinchEnd(){if(!this.pin)return;this.pin=null;this.glideTo(this.nearest(this.s),null,null,STRATEGIC_ZOOM.settle)}
  // a trackpad's pinch (the wheel with ctrl): by dy of the wheel about o; it settles STRATEGIC_ZOOM.rest ms after the last
  wheel(o,dy){if(!this.live())return;const S=this.stops(),w=this.mapAt(o);this.glide=null;this.zoomTo(clamp((this.s||VS)*Math.pow(2,-dy*STRATEGIC_ZOOM.wheel),S[S.length-1],S[0]),o,w);this.wheelAt=performance.now()}
  /* a step of the zoom (d: 1 in, -1 out; about o, CSS px from the screen's middle: the wheel's pointer): a glide to the next stop.
     False at the end of the range. The tests' fixed view: the step it always was, at once, remembered (ui.js PREFS mapzoom; back at
     auto it is auto again), on the scales the world's finer art fits, whole */
  step(d,o){const Z=MAPZOOM;
    if(this.live()){const S=this.stops(),cur=this.glide?this.glide.s1:this.sharp(this.s||VS),i=S.indexOf(cur)-d;if(i<0||i>=S.length)return false;this.pin=null;this.wheelAt=0;this.glideTo(S[i],o);return true}
    const cur=Z.map?VS:Z.auto,f=this.unit,n=f>1?(d>0?cur+f-cur%f:cur%f?cur-cur%f:cur-f):cur+d,s=Math.max(Z.lo,Math.min(Z.hi,n));
    if(s===cur)return false;prefSet('mapzoom',s===Z.auto?0:s);return true}
}
const MapCam=new WorldCamera();
