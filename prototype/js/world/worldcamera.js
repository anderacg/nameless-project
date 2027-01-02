'use strict';
/* ---------- the map's camera (doc/STRATEGIC_ZOOM_DESIGN.md; the owner, 2026-12-10: "Can you design the strategic map zoom out and
   zoom in seamlessly?"): where the map's view stands and how far, in one place. G.cam stays what it was, the view's corner in game
   px to 1/VS of one (what a click adds to; a fight on the map moves it itself: battle/camera.js); the camera sets it each frame
   (place), says which point of the map lies under a point of the canvas (at), and owns the zoom.
   The zoom: s, device px a game px, any number while it moves; the map is drawn sharp at a stop (a scale the land's art fits whole:
   core.js MAPZOOM hi down to far, a step of WORLD_VIEW.fine) and the canvas stretched by the browser between two (css), so a pinch
   follows the fingers and never waits for the painter. Let go, it glides to the nearest stop. Bands by the scale drawn: street (near
   and closer: today's map), march (farther: the same painter, the small life left out: shows), then, past the farthest the painter
   goes (afar), country and realm: the canvas stays fitted at far and the map is drawn on it at the camera's own scale, any number
   (gfx/farview.js FarView: the paper map; the country's stops whole device px a game px, the realm's the paper map's own, ui/map.js
   FULLMAP.zooms, down to the whole world on the screen).
   Where it looks: at your band (the follower: render.js camFollow) until it is put elsewhere (a drag, a pinch about the fingers:
   free, its middle cx, cy), and then stays there until Back to me (home), or comes back by itself, as the player chose
   (world/camfocus.js CamFocus: in the street as soon as you walk; from the march out it stays; a window puts it back: rest).
   own: put there by the player's own hand.
   In a fight on the map (the owner, 2026-12-25: "Revisit zooming in battle and camera panning") the zoom is the same one, the painter's
   stops only (no paper map under a fight), and where it looks is the fight's (battle/worldbattle.js mid, look): it stays where you put
   it. As the fight opens the view is back on you if it was off looking elsewhere, and as it ends it glides home, unless it is the
   player's to keep (CamFocus.stays).
   The numbers: data/world.js STRATEGIC_ZOOM; the screen's fit and the zoom's range: core.js MAPZOOM, fitScreen. The tests' fixed view
   keeps the zoom's old steps (step) unless a test asks (STRATEGIC_ZOOM.force) ---------- */
class WorldCamera{
  constructor(){Object.assign(this,{s:0,k:1,free:false,homing:false,held:false,own:false,lent:null,was:null,cx:0,cy:0,glide:null,pin:null,fitAt:0,wheelAt:0,pt:0,shown:null,back:null,sk:'',sl:null,of:null,wo:null})}
  live(){return STRATEGIC_ZOOM.on&&(!FIXED_VIEW||STRATEGIC_ZOOM.force)}
  // (the fight on the map the view is on, or null)
  get fight(){return typeof B!=='undefined'&&B?.world||null}
  // (a step of the stops: the finer art's; the fixed view's, one)
  get unit(){return FIXED_VIEW?1:WORLD_VIEW.fine}
  /* the stops, closest first: the painter's (hi down to far), then afar the country's (whole device px a game px) and the realm's
     (FULLMAP.zooms, CSS px a tile, those clear of the last) down to the first at which the whole world is on the screen. Kept
     while the screen and the world are the same */
  stops(){const Z=MAPZOOM,d=dprOf(),paper=STRATEGIC_ZOOM.realm&&!this.fight,key=[Z.hi,Z.far,this.unit,d,MW,MH,cv.width,cv.height,paper].join();if(key===this.sk)return this.sl;
    const o=[];for(let s=Z.hi;s>=Z.far;s-=this.unit)o.push(s);
    if(paper&&typeof FULLMAP!=='undefined'){for(let s=Math.ceil(Z.far)-1;s>=1;s--)o.push(s);
      const fit=Math.min(cv.width/d/MW,cv.height/d/MH);for(const z of [...FULLMAP.zooms].reverse()){const s=z*d/TILE;if(s<o[o.length-1]/STRATEGIC_ZOOM.gap)o.push(s);if(z<=fit)break}}
    this.sk=key;return this.sl=o}
  get end(){const S=this.stops();return S[S.length-1]}
  // the painter's stop the canvas is fitted at for scale s (the closest not closer than s, so the stretched canvas covers the screen;
  // afar, far itself), and the stop nearest a scale
  sharp(s){const Z=MAPZOOM;for(let q=Z.hi;q>=Z.far;q-=this.unit)if(q<=s+1e-6)return q;return Z.far}
  nearest(s){return this.stops().reduce((a,q)=>Math.abs(Math.log(q/s))<Math.abs(Math.log(a/s))?q:a)}
  // (farther out than the land's painter goes: the map is FarView's; the painted land's share there, 1 at far to none at far x fade)
  get afar(){return this.live()&&this.s>0&&this.s<MAPZOOM.far-1e-6}
  get land(){const f=STRATEGIC_ZOOM.fade;return clamp((this.s/MAPZOOM.far-f)/(1-f),0,1)}
  // the band a scale is drawn in (none given: the one drawn now), and whether a named thing is drawn in it (STRATEGIC_ZOOM.draws)
  band(s=this.afar?this.s:VS){const Z=MAPZOOM;return !this.live()||s>=Z.near?'street':s>=Z.far-1e-6?'march':s>=1?'country':'realm'}
  shows(n){const B=STRATEGIC_ZOOM.bands,l=STRATEGIC_ZOOM.draws[n];return !l||B.indexOf(this.band())<=B.indexOf(l)}
  moving(){return !!(this.glide||this.pin||this.wheelAt)}
  // (the map is yours to look over: on it, in a fight on it, or in a window of your own over it)
  ours(){return !!this.fight||(G.mode==='world'?!G.modal||!!ActionRing.now:STRATEGIC_ZOOM.keep.includes(G.mode)&&(G.mode!=='esc'||G.esc?.mode==='world'))}
  /* each frame, before the map is drawn (render.js frameDraw; map: the map is what is drawn): the glide a step on, the scale drawn
     at chosen (farther at once, closer every STRATEGIC_ZOOM.redraw ms while it moves), the canvas stretched to the scale asked */
  frame(map){const Z=MAPZOOM,SZ=STRATEGIC_ZOOM,now=performance.now();
    if(!this.live()||!map||!this.ours()&&!(CamFocus.stays&&G.mode!=='title')){this.rest();this.of=this.fight;return}
    if(this.of!==this.fight)this.change();
    if(this.fight)this.free=true;// (a fight's view stays where it is put, also after a moment with the map not drawn)
    const g=this.glide;
    if(g){const u=Math.min(1,(now-g.t0)/g.ms),e=u*u*(3-2*u),s=g.s0*Math.pow(g.s1/g.s0,e);
      if(g.to){this.loose();this.zoomTo(s,{x:g.o0.x*(1-e),y:g.o0.y*(1-e)},g.to())}// (to a point of the map: it slides to the screen's middle as the scale goes)
      else{if(!this.free&&g.o)g.w=this.mapAt(g.o);this.zoomTo(s,g.o,g.w)}
      if(u>=1){this.glide=null;this.settle()}}
    else if(this.wheelAt&&now-this.wheelAt>=SZ.rest){this.wheelAt=0;this.glideTo(this.nearest(this.s),this.fight?this.wo:null,null,SZ.settle)}
    else if(!this.moving()&&!this.afar)this.s=VS;// (at rest: the scale drawn, whoever set it: a setting, a window's new size)
    if(this.s<this.end)this.s=this.end;
    const d=this.sharp(this.s);if(d!==VS&&(d<VS||!this.moving()||now-this.fitAt>=SZ.redraw))this.drawAt(d);
    this.css(this.afar?1:this.s/VS);
    if(!this.moving()&&this.band()==='march'&&typeof FarView!=='undefined')FarView.warm();// (the paper ready before a pinch goes past the painter)
    this.button()}
  /* a fight on the map opens, or ends: opening, a view left elsewhere or farther out is back on you at the street's scale (the fight
     begins beside you); ended, it glides home to you from where you watched it */
  change(){const w=this.of=this.fight,off=this.free||this.moving()||!!MAPZOOM.out;this.was=null;
    if(w&&CamFocus.stays&&this.free&&!this.homing&&!ArenaBout.now()){if(this.glide?.to)this.glide=null;this.own=true;w.look(this.cx,this.cy);w.viewport={x:G.cam.x,y:G.cam.y}}// (the player's own view: kept)
    else if(w){this.rest();if(off){w.look(P.x,P.y);w.viewport={x:G.cam.x,y:G.cam.y}}this.free=true}
    else{this.glide=this.pin=null;this.wheelAt=0;this.free=true;this.homing=false;this.cx=G.cam.x+VW/2;this.cy=G.cam.y+VH/2;this.pt=performance.now()/1000;if(!(CamFocus.stays&&this.own))this.home()}}
  // (the map drawn at stop d: the street's remembered as the map's zoom, MAPZOOM.z; farther, the camera's own: MAPZOOM.out)
  drawAt(d){const Z=MAPZOOM;if(d>=Z.near){Z.out=0;Z.z=d===Z.auto?0:d}else Z.out=d;fitScreen();this.fitAt=performance.now()}
  css(k){if(Math.abs(k-1)<1e-4)k=1;if(k===this.k)return;this.k=k;cv.style.transform=k===1?'':'scale('+k.toFixed(4)+')'}
  // (at a stop: drawn there; the street's stored as the map's zoom, ui.js PREFS mapzoom)
  settle(){const Z=MAPZOOM;this.s=this.nearest(this.s);{const d=this.sharp(this.s);if(d!==VS)this.drawAt(d)}if(this.s>=Z.near&&typeof prefSet==='function')prefSet('mapzoom',this.s===Z.auto?0:this.s);if(typeof zoomUI==='function')zoomUI();
    const T=this.subject();if(!this.fight&&this.free&&!this.homing&&!(CamFocus.stays&&this.own)&&this.s>=Z.near&&Math.max(Math.abs(T.x-this.cx),Math.abs(T.y-this.cy))<CAM_FOLLOW.snap/2)this.homing=true}// (back in the street with you in its middle: yours to follow again)
  // (off the map, or something needs you: home at once, the street's own scale, nothing stretched)
  rest(){const Z=MAPZOOM;if(!this.free&&!this.moving()&&!Z.out&&this.k===1)return;
    Object.assign(this,{free:false,homing:false,held:false,own:false,glide:null,pin:null,wheelAt:0,back:null});if(Z.out){Z.out=0;fitScreen()}this.s=VS;this.css(1);this.button()}
  // ---- where it looks
  // (whom it follows: who speaks, you up on a wall, a rider at the tilt, else your band or the army you chose: CamFocus)
  subject(){return DialogueBox.camAt(P.x,P.y)||WallWalk.cam()||JoustKnack.cam()||CamFocus.map()}
  /* the view's corner this frame. Following: after your band (or who speaks: DialogueBox.camAt) where it is drawn, up by its land's
     lift (worldterrain.js liftAt; the owner, 2026-12-14, "check pathfindings and camera on those hills and mountains": on a 50 px
     rise you stood at the screen's top edge; up: that lift this frame), eased (render.js camFollow), kept
     on the map. Free: its middle where it was put; going home, on its way back to you, the follower's again once it is near */
  place(){const C=G.cam,W=MW*TILE,H=MH*TILE,T=this.subject(),Tx=T.x,Ty=T.y-(this.up=typeof liftAt==='function'&&liftAt(Tx,T.y)||0),now=performance.now()/1000,dt=Math.min(.1,Math.max(0,now-this.pt));this.pt=now;
    if(this.free&&!this.live())this.free=false;
    // (a ride at the tilt has the view, the player's own given back after it; you put down elsewhere at once, it is with you there)
    const ride=JoustKnack.cam(),was=this.was;
    if(ride&&this.free){this.lent={cx:this.cx,cy:this.cy,own:this.own};this.free=this.homing=false}else if(!ride&&this.lent){Object.assign(this,this.lent,{free:true,homing:!CamFocus.stays,lent:null})}
    if(was&&Math.hypot(P.x-was.x,P.y-was.y)>CAM_FOCUS.leap&&this.free&&!this.glide)this.free=this.homing=this.own=false;this.was={x:P.x,y:P.y};
    const goes=CamFocus.goes();if(this.free&&!this.homing&&!this.held&&!this.pin&&!this.glide?.to&&!CamFocus.stays&&this.band()==='street'&&goes)this.homing=true;// (in the street it follows you again as soon as you walk, unless it is the player's to keep)
    if(this.free&&this.homing){const F=CAM_FOLLOW,SZ=STRATEGIC_ZOOM,tx=clamp(Tx,VW/2,W-VW/2),ty=clamp(Ty,VH/2,H-VH/2),dx=tx-this.cx,dy=ty-this.cy,d=Math.max(Math.abs(dx),Math.abs(dy));
      if(d>SZ.leap*Math.max(VW,VH)){this.cx=tx;this.cy=ty}else{const k=1-Math.exp(-dt/SZ.home);this.cx+=dx*k;this.cy+=dy*k}
      if(Math.max(Math.abs(tx-this.cx),Math.abs(ty-this.cy))<F.snap/2){F.x=this.cx;F.y=this.cy;F.t=now;this.free=this.homing=false}}
    if(this.free){this.keepIn();C.x=snapV(this.cx-VW/2);C.y=snapV(this.cy-VH/2);return C}
    const F=camFollow(Tx,Ty);C.x=snapV(clamp(F.x-VW/2,0,W-VW));C.y=snapV(clamp(F.y-VH/2,0,H-VH));return C}
  // (its middle kept where the screen stays on the map: half the screen from each side, game px; a map smaller than the screen, afar,
  //  in the screen's middle)
  keepIn(){const W=MW*TILE,H=MH*TILE,a=this.afar,hw=(a?cv.width/this.s:VW)/2,hh=(a?cv.height/this.s:VH)/2;this.cx=W>2*hw?clamp(this.cx,hw,W-hw):W/2;this.cy=H>2*hh?clamp(this.cy,hh,H-hh):H/2}
  // the map's point under canvas point p (input.js toCanvas): across as it lies, down the ground whose lifted picture shows there;
  // afar the map is flat, at the camera's own scale about the screen's middle
  at(p){if(typeof World3D!=='undefined'&&World3D.live())return World3D.at(p);if(this.afar)return{x:this.cx+(p.x-VW/2)*VS/this.s,y:this.cy+(p.y-VH/2)*VS/this.s};const x=G.cam.x+p.x;return{x,y:liftGround(x,G.cam.y+p.y).y}}
  // (CSS px a game px now; the view's middle; the flat map point o CSS px from the screen's middle)
  get px(){return (this.live()&&this.s||VS)/dprOf()}
  get mid(){return this.fight?this.fight.mid:this.free?{x:this.cx,y:this.cy}:{x:G.cam.x+VW/2,y:G.cam.y+VH/2}}
  offset(dx,dy){
    const px=this.px,x=dx/px,y=dy/px;
    return typeof World3D==='undefined'||this.afar?{x,y}:World3D.groundDelta(x,y)
  }
  mapAt(o){const m=this.mid,d=this.offset(o.x,o.y);return{x:m.x+d.x,y:m.y+d.y}}
  // (its middle put at (x, y): the fight's on the map its own to keep)
  aim(x,y){const w=this.fight;if(w)w.look(x,y);else{this.cx=x;this.cy=y}}
  // (a point of the canvas, game px, as an offset of the screen's middle, CSS px)
  off(x,y){const k=this.px;return{x:(x-VW/2)*k,y:(y-VH/2)*k}}
  // (put where it is told from now on, not after you: its middle where the view's is)
  loose(){if(this.free)return;this.free=true;this.homing=false;this.cx=G.cam.x+VW/2;this.cy=G.cam.y+VH/2}
  // the view dragged by (dx, dy) CSS px; grab and release: a finger or the mouse holds it (no going home under it)
  pan(dx,dy){if(!this.live())return;this.loose();this.homing=false;this.own=true;if(this.glide?.to)this.glide=null;const d=this.offset(dx,dy);this.cx-=d.x;this.cy-=d.y;this.keepIn()}
  // (the fight's view dragged by (dx, dy) game px of ground, by its own hand (battle/camera.js camPan): a zoom gliding about a point takes the
  //  point along, one gliding to a place goes no farther than the zoom's nearest stop)
  slid(dx,dy){const g=this.glide;if(!g)return;if(g.to){this.glide=null;this.glideTo(this.nearest(this.s),null,null,STRATEGIC_ZOOM.settle)}else if(g.w){g.w.x+=dx;g.w.y+=dy}}
  grab(){this.held=true}
  release(){this.held=false}
  // Back to me: the view glides home to your band, at the street's scale you last used (from afar: you slide to its middle as it nears)
  home(){if(!this.live()||!this.free&&this.s>=MAPZOOM.near)return false;this.pin=null;this.wheelAt=0;this.held=this.own=false;this.back=null;
    if(this.afar){this.glideOn(MAPZOOM.z||MAPZOOM.auto,()=>this.subject());return true}
    if(this.free)this.homing=true;if(this.s<MAPZOOM.near)this.glideTo(MAPZOOM.z||MAPZOOM.auto);return true}
  away(){return this.live()&&this.free&&!this.homing}
  /* M, the Map button, the minimap (ui/map.js fullMapKey): out to the whole realm (the last stop), and from afar home again. False
     when the map is not yours to look over now */
  survey(){if(!this.live()||G.mode!=='world'||G.modal||B?.world)return false;if(this.afar||this.glide&&this.glide.s1<MAPZOOM.far){if(!this.home())this.glideTo(MAPZOOM.z||MAPZOOM.auto);return true}
    FarView.warm(true);this.pin=null;this.wheelAt=0;this.glideTo(this.end,null,null,STRATEGIC_ZOOM.survey);return true}
  /* Show on map (your Quests, the Chronicle: ui/map.js fullMapOpen): the view glides to map point w on the paper, at the stop the
     full map opened at (FULLMAP.open CSS px a tile, or the nearest farther); back: [act, arg, label], the way back to the window
     that asked, a button beside Back to me until the view is home */
  show(w,back){if(!this.live()||G.mode!=='world'||G.modal||B?.world)return false;const d=dprOf(),S=this.stops(),s1=S.find(q=>q<MAPZOOM.far&&q*TILE/d<=FULLMAP.open+1e-6)??this.end;
    FarView.warm(true);this.pin=null;this.wheelAt=0;this.back=back||null;this.own=true;this.glideOn(s1,()=>w);return true}
  /* the buttons over the map (Ashmark.html #camBar): Back to me while the view is not on you, the way back to the window that asked
     for it (show), the Legend afar; and the screen told the map is seen from afar (style.css: its minimap put away) */
  button(){const w=G.mode==='world'&&!G.modal,far=this.afar,arm=w&&HighCommand.button()||'',on=[w&&this.away()||CamFocus.lost(),w&&this.away()&&!!this.back,w&&far,!!arm],key=on.join()+far+arm+(this.back?this.back[2]:'');if(key===this.shown)return;this.shown=key;
    ['camHome','camBack','camLegend','camArmies'].forEach((id,i)=>{const b=document.getElementById(id);if(b)b.hidden=!on[i]});
    {const b=document.getElementById('camBack');if(b&&this.back)b.textContent=this.back[2]}
    {const b=document.getElementById('camArmies');if(b&&arm)b.textContent=arm}// (your armies' list: ui/highcommand.js)
    {const b=document.getElementById('camBar');if(b)b.hidden=!on.some(Boolean);cv.parentElement.classList.toggle('afar',far)}window.inkHud?.place()}
  // ---- the zoom
  /* the scale set to s. From the march out the view stays where it is put, so it is let loose there; loose, map point w stays o CSS
     px from the screen's middle (a pinch's fingers, the wheel's pointer; none: its middle stays). While it follows you its middle
     stays, so whoever holds a point takes it again each time until it is loose (the point under it as the map stood) */
  zoomTo(s,o,w){const Z=MAPZOOM;if(!this.free&&s<Z.near-1e-6&&!(this.glide&&this.glide.s1>=Z.near))this.loose();this.s=s;
    if(this.free&&!this.homing&&w){const d=this.offset(o.x,o.y);this.aim(w.x-d.x,w.y-d.y)}}
  glideTo(s1,o,w,ms=STRATEGIC_ZOOM.glide){if(Math.abs(s1-this.s)<1e-6&&!this.glide){this.settle();return}this.glide={s0:this.s,s1,o:o||null,w:o&&(w||this.mapAt(o)),t0:performance.now(),ms}}
  // (a glide that ends with a point of the map in the screen's middle: to(), read each frame, so one that moves is followed)
  glideOn(s1,to,ms=STRATEGIC_ZOOM.survey){this.loose();this.homing=false;const T=to(),m=this.mid,px=this.px;this.glide={s0:this.s,s1,to,o0:{x:(T.x-m.x)*px,y:(T.y-m.y)*px},t0:performance.now(),ms}}
  // two fingers: span CSS px apart, their middle o CSS px from the screen's middle; let go, the nearest stop
  pinchStart(o,span){if(!this.live())return;this.glide=null;this.wheelAt=0;this.pin={s0:this.s||VS,d0:Math.max(1,span),o,w:this.mapAt(o)}}
  pinchMove(o,span){const p=this.pin,S=this.stops();if(!p)return;if(!this.free)p.w=this.mapAt(p.o);p.o=o;this.zoomTo(clamp(p.s0*span/p.d0,S[S.length-1],S[0]),o,p.w)}
  pinchEnd(){const p=this.pin;if(!p)return;this.pin=null;this.glideTo(this.nearest(this.s),this.fight?p.o:null,p.w,STRATEGIC_ZOOM.settle)}
  // a trackpad's pinch (the wheel with ctrl): by dy of the wheel about o; it settles STRATEGIC_ZOOM.rest ms after the last
  wheel(o,dy){if(!this.live())return;const S=this.stops(),w=this.mapAt(o);this.glide=null;this.zoomTo(clamp((this.s||VS)*Math.pow(2,-dy*STRATEGIC_ZOOM.wheel),S[S.length-1],S[0]),o,w);this.wo=o;this.wheelAt=performance.now()}
  /* a step of the zoom (d: 1 in, -1 out; about o, CSS px from the screen's middle: the wheel's pointer): a glide to the next stop.
     False at the end of the range. The tests' fixed view: the step it always was, at once, remembered (ui.js PREFS mapzoom; back at
     auto it is auto again), on the scales the world's finer art fits, whole */
  step(d,o){const Z=MAPZOOM;
    if(this.live()){const S=this.stops(),cur=this.glide?this.glide.s1:this.nearest(this.s||VS),i=S.indexOf(cur)-d;if(i<0||i>=S.length)return false;this.pin=null;this.wheelAt=0;this.glideTo(S[i],o);return true}
    const cur=Z.map?VS:Z.auto,f=this.unit,n=f>1?(d>0?cur+f-cur%f:cur%f?cur-cur%f:cur-f):cur+d,s=Math.max(Z.lo,Math.min(Z.hi,n));
    if(s===cur)return false;const w=this.fight&&o&&this.mapAt(o);prefSet('mapzoom',s===Z.auto?0:s);if(w){const d=this.offset(o.x,o.y);this.aim(w.x-d.x,w.y-d.y)}return true}
}
const MapCam=new WorldCamera();
