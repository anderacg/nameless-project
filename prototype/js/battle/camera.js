'use strict';
/* ---------- the battle camera (Phase 4 of RTS command): the field starts seen whole; zoom in on the fight and pan about it.
   Wheel: zoom toward the cursor. Middle-drag or the arrow keys: pan. + and -: zoom on the middle. 0: the whole field again.
   A group's number twice quickly: look at it. A small map of the field (top right) shows every soldier and where you look;
   click it to look there. The camera runs on real time, so it moves while the battle is paused.
   A fight on the map (B.world) has the map's own zoom (world/worldcamera.js MapCam: the same stops, glide, pinch and wheel, about the
   pointer or the fingers), its own middle (battle/worldbattle.js mid, look), and Home shows all who fight (camReset). ---------- */
// zooms: the steps of the wheel past the whole field's (those under it unused: .5 and .75 only on a field larger than the view,
// setup.js FIELD_SIZES); pan: arrow-key speed (screen px a second); mini: the small map (HUD px). Drawn sharp (core.js bview):
// snap, the whole field's view put down onto a whole number of device px a field px if it is still snap of its size or more;
// ease, how fast a zoom glides onto its stop (a share 1-e^-ease a second); whole: the share of the screen across and down those who
// fight are brought within by Reset view in a fight on the map (the HUD's bars take the rest)
const BCAM={whole:[.84,.56],zooms:[.5,.75,1,1.25,1.5,2,2.5,3],pan:420,dbl:350,mini:{d:112,x:6,y:6},fill:.94,snap:.85,ease:14};
// (the whole field: the zoom that fits it in the view (BVW x BVH, the screen's shape): today's field 1 unless the screen is narrower
// than it (the view FIELD_H high, as the field); a larger one under 1, a small one a little over)
const camFit=()=>B?.world?1/B.world.scale:Math.min(BVW/BW,BVH/BH);
/* the zoom's stops, the whole field's first. Drawn sharp (the owner, 2026-11-01: "please make it render good on battle map,
   because we need some of them for specific fights"), every step a whole number of device px a field px, from the whole field's
   in to BCAM.zooms' last; the whole field's its exact fit in the view (under 1 on a large field), or the whole number under it
   (BCAM.snap) */
function camZooms(){const V=bview();if(!V.sharp){const f=camFit();return[f,...BCAM.zooms.filter(z=>z>f+.01)]}
  const d=Math.min(V.w/BW,V.h/BH)*V.k,n=Math.floor(d),far=n>=1&&n>=d*BCAM.snap?n:d,near=Math.max(Math.floor(far)+1,Math.round(BCAM.zooms[BCAM.zooms.length-1]*V.k)),Z=[far/V.k];
  for(let i=Math.floor(far)+1;i<=near;i++)Z.push(i/V.k);return Z}
const camFar=()=>camZooms()[0];
function camInit(){B.cam={z:camFar(),fit:true,x:0,y:0,keys:{},lt:0};camClamp()}
const bcam=()=>B&&B.cam||{z:1,x:0,y:0,keys:{}};
// device px a field px (sprites placed on them: render.js drawUnit); the field in view (field px), for what is drawn only there
const camPx=()=>B?.world?VS/B.world.scale:bview().k*bcam().z;
// (the 3D view asks for more of the field round the camera, as a turned view sees more of it: world3d.js Field3D; null else)
let CAM_WIDE=null;
const camView=()=>{if(CAM_WIDE)return CAM_WIDE;const c=bcam(),V=bview();return{x:c.x,y:c.y,w:V.w/c.z,h:V.h/c.z,z:c.z}};
// keep the view on the field; a view wider (or higher) than the field has it in the middle. Seeing it whole (c.fit), a new
// window shape (a phone turned) still sees it whole
function camClamp(){const c=bcam(),V=bview();if(B?.world){B.world.syncCamera();return}if(B&&B.cam){const f=camFar();if(c.fit||c.z<f)c.z=f}const w=V.w/c.z,h=V.h/c.z;c.x=w>=BW?(BW-w)/2:clamp(c.x,0,BW-w);c.y=h>=BH?(BH-h)/2:clamp(c.y,0,BH-h)}
// a point on the canvas (0..BVW, 0..BVH) to the field, and back
// (in the 3D view, the field's ground under the point and where a field point shows: world3d.js World3D fieldAt, fieldTo)
const toField=p=>{const q=typeof World3D!=='undefined'&&World3D.fieldAt(p);if(q)return q;const c=bcam();return{x:c.x+p.x/c.z,y:c.y+p.y/c.z}};
const fromField=p=>{const q=typeof World3D!=='undefined'&&World3D.fieldTo(p);if(q)return q;const c=bcam();return{x:(p.x-c.x)*c.z,y:(p.y-c.y)*c.z}};
// Offset of a pinch or wheel anchor from the field camera's top left.
function camAnchor(x,y){
  if(typeof World3D==='undefined'||!World3D.turns())return{x,y};
  const {w,h}=bview(),d=World3D.groundDelta(x-w/2,y-h/2);
  return{x:w/2+d.x,y:h/2+d.y}
}
function camHold(c,w,sx,sy){
  const a=camAnchor(sx,sy);c.x=w.x-a.x/c.z;c.y=w.y-a.y/c.z;camClamp()
}
// (the zoom z at once, fit or not, the field point under canvas point (sx, sy) kept there)
function camSet(z,fit,sx,sy){const c=B.cam,w=toField({x:sx,y:sy});if(c.ease)c.ease=null;c.z=z;c.fit=fit;camHold(c,w,sx,sy)}
// (drawn sharp: a zoom glides onto its stop, camTick, about (sx, sy); at once for those who ask for less motion)
function camEase(z,fit,sx,sy){const c=B.cam;if(reducedMotion())return camSet(z,fit,sx,sy);c.fit=false;c.ease={z,fit,sx,sy,w:toField({x:sx,y:sy})}}
// zoom a step in (dir 1) or out (-1), keeping the field point under (sx, sy) on the canvas where it is
function camZoom(dir,sx,sy){
  // (from a pinched zoom between the steps: the next step that way; gliding, the next from the stop it goes to)
  if(!B||!B.cam)return;if(B.world){MapCam.step(dir,sx==null?null:MapCam.off(sx,sy));B.world.syncCamera();return}const c=B.cam,Z=camZooms(),z0=c.ease?c.ease.z:c.z,i=Z.indexOf(z0),j=i>=0?clamp(i+dir,0,Z.length-1):dir>0?Z.findIndex(z=>z>z0):Z.findLastIndex(z=>z<z0);if(j<0||Z[j]===z0)return;
  const V=bview();if(sx==null){sx=V.w/2;sy=V.h/2}(V.sharp?camEase:camSet)(Z[j],j===0,sx,sy);
}
// (drawn sharp, a pinch let go or the window resized: onto the stop nearest (now: at once), about (sx, sy), else the view's middle)
function camSettle(sx,sy,now){const c=B&&B.cam,V=bview();if(!c||B.world||!V.sharp)return;const Z=camZooms(),z0=c.ease?c.ease.z:c.z,d=z=>Math.abs(Math.log(z/z0));let j=0;
  for(let i=1;i<Z.length;i++)if(d(Z[i])<d(Z[j]))j=i;if(sx==null){sx=V.w/2;sy=V.h/2}(now?camSet:camEase)(Z[j],j===0,sx,sy)}
// (fitScreen: the window resized, or a fight's on the map scale changed: its middle stays)
function camResize(){if(B?.world){const m=B.world.mid;B.world.look(m.x,m.y);return}if(B&&B.cam&&!B.cam.fit)camSettle(null,null,true);camClamp()}
// a pinch (two fingers, input.js): zoom z, anywhere from the whole field to the closest step, the field point w held under the
// canvas point (sx, sy), their middle (so moving both fingers pans); drawn sharp, let go it settles on a stop (input.js touchUp)
function camPinch(w,z,sx,sy){if(!B||!B.cam)return;CamFocus.touch();if(B.world){const p=B.world.world(w),a=camAnchor(sx,sy);B.world.look(p.x-a.x+VW/2,p.y-a.y+VH/2);return}const c=B.cam,V=bview(),Z=camZooms(),f=Z[0];if(c.ease)c.ease=null;c.z=clamp(z,f,V.sharp?Z[Z.length-1]:BCAM.zooms[BCAM.zooms.length-1]);c.fit=c.z<f+.01;if(c.fit)c.z=f;camHold(c,w,sx,sy)}
// the wheel by dy at canvas point (sx, sy): a trackpad's pinch (ctrl with it) is followed; else a step a notch, one each MAPZOOM.WHEEL ms
// at most (a trackpad sends dozens a swipe: each was a step)
function camWheel(dy,pinch,sx,sy){if(!B||!B.cam||!dy)return;const now=performance.now();
  if(!pinch||B.world&&!MapCam.live()){if(now-MAPZOOM.wt>=MAPZOOM.WHEEL){MAPZOOM.wt=now;camZoom(dy<0?1:-1,sx,sy)}return}
  if(B.world)return MapCam.wheel(MapCam.off(sx,sy),dy);
  const c=B.cam;camPinch(toField({x:sx,y:sy}),c.z*Math.pow(2,-dy*STRATEGIC_ZOOM.wheel),sx,sy);c.wheelAt=now;c.wx=sx;c.wy=sy}
// look at a point of the field (keeping the zoom)
function camCentre(x,y){if(!B||!B.cam)return;CamFocus.touch();if(B.world){const p=B.world.world({x,y}),m=B.world.mid;MapCam.slid(p.x-m.x,p.y-m.y);B.world.look(p.x,p.y);return}const c=B.cam,V=bview();if(c.ease)c.ease=null;c.x=x-V.w/c.z/2;c.y=y-V.h/c.z/2;camClamp()}
/* Reset view (Home, the buttons): the whole field; in a fight on the map, all who fight: your men, and the foes your side sees, slid to
   the screen's middle at the closest of the map's stops that holds them, never closer than the street's own (the tests' fixed view:
   back where the fight began) */
function camWhole(){return camFrame(B.units.filter(u=>u.hp>0&&!u.left&&!u.waiting&&seenBy(0,u)))}
// (the view slid and drawn back to hold points P, field px: Reset view's; an assault's plan's (battle/siegefronts.js), in the
// screen's band {top, bot} (CSS px) the bars leave; false with none)
function camFrame(P,band){const w=B.world,m=w.mid,a=MapCam.offset(1,0),b=MapCam.offset(0,1),D=a.x*b.y-b.x*a.y;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  for(const u of P){const p=w.world(u),X=p.x-m.x,Y=p.y-m.y,x=(X*b.y-Y*b.x)/D,y=(Y*a.x-X*a.y)/D;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  if(x1<x0)return false;const [kx,ky]=BCAM.whole,px=MapCam.px,hh=band?(band.bot-band.top)*.9:innerHeight*ky,s=Math.min(innerWidth*kx/Math.max(1,x1-x0),hh/Math.max(1,y1-y0))*px*dprOf(),S=MapCam.stops(),stop=S.find(q=>q<=MAPZOOM.auto&&q<=s)||S[S.length-1];
  const dy=band?(innerHeight/2-(band.top+band.bot)/2)*px*dprOf()/stop:0,c=MapCam.offset((x0+x1)/2,(y0+y1)/2+dy),to={x:m.x+c.x,y:m.y+c.y};// (a band: its middle, not the screen's)
  MapCam.glideOn(stop,()=>to);return true}
function camReset(){if(!B||!B.cam)return;CamFocus.touch();if(B.world){if(MapCam.live()&&camWhole())return;G.cam.x=B.world.viewport.x;G.cam.y=B.world.viewport.y;B.world.syncCamera();return}if(B.cam.ease)B.cam.ease=null;B.cam.z=camFar();B.cam.fit=true;B.cam.x=B.cam.y=0;camClamp()}
// pan by (dx, dy) canvas pixels (gliding, the point it glides about goes with it)
function camPan(dx,dy){if(!B||!B.cam)return;CamFocus.touch();
  if(typeof World3D!=='undefined')({x:dx,y:dy}=World3D.groundDelta(dx,dy));
  if(B.world){B.world.pan(dx,dy);MapCam.slid(dx,dy);return}const c=B.cam,e=c.ease;if(e){e.w.x+=dx/c.z;e.w.y+=dy/c.z}c.x+=dx/c.z;c.y+=dy/c.z;camClamp()}
// look at a group (its number pressed twice quickly)
function camLookAt(gs){const m=gs.flatMap(grpUnits);if(!m.length)return;camCentre(m.reduce((a,u)=>a+u.x,0)/m.length,m.reduce((a,u)=>a+u.y,0)/m.length)}
// each drawn frame: the arrow keys held pan the view (real time: it moves while paused too)
function camTick(){
  if(B.world)B.world.syncCamera();const c=B.cam,now=performance.now(),dt=c.lt?Math.min(.1,(now-c.lt)/1000):0;c.lt=now;const k=c.keys;
  const dx=(k.arrowright?1:0)-(k.arrowleft?1:0),dy=(k.arrowdown?1:0)-(k.arrowup?1:0);if(dx||dy){const v=BCAM.pan*dt*(B.world?VH/FIELD_H:1);camPan(dx*v,dy*v)}// (a fight on the map: as much of the screen a second as on a field)
  // (a trackpad's pinch let go: onto a stop, as a finger's)
  if(c.wheelAt&&now-c.wheelAt>=STRATEGIC_ZOOM.rest){c.wheelAt=0;camSettle(c.wx,c.wy)}
  // (a zoom gliding onto its stop (camEase), the point it glides about held still: there once within a hundredth of it)
  const e=c.ease;if(e&&dt>0){const L=Math.log(e.z/c.z);if(Math.abs(L)<.01)camSet(e.z,e.fit,e.sx,e.sy);else{c.z*=Math.exp(L*(1-Math.exp(-BCAM.ease*dt)));camHold(c,e.w,e.sx,e.sy)}}
  if(B.delve)B.delve.follow(dt);else CamFocus.tick(dt);// (a dungeon explored: the view on your hero; a fight on the map: on whom the player chose)
  if(!B.world)MapCam.button();
}
// the small map, round as the map's (the owner, 2026-12-13: "use those circle designs on mobile as a main design"): its box, in HUD
// pixels (VW×VH), a square the map's round minimap's height (render.js worldMiniRect; a field with no map behind it: BCAM.mini's),
// and the field in it, whole inside its circle (BCAM.fill of it across the diagonal); drawn on its own canvas, laid in the round
// button (drawFieldMini)
function fieldMiniBox(){const r=typeof MW!=='undefined'&&MW?worldMiniRect():null,d=r?r.h:BCAM.mini.d;return{x:r?r.x+r.w-d:VW-BCAM.mini.x-d,y:r?r.y:BCAM.mini.y,w:d,h:d}}
const miniRect=()=>{const b=fieldMiniBox(),k=b.w*BCAM.fill/Math.hypot(BW,BH),w=Math.round(BW*k),h=Math.round(BH*k);return{x:Math.round(b.x+(b.w-w)/2),y:Math.round(b.y+(b.h-h)/2),w,h}};
function miniHit(p){if(!B||!B.cam)return null;if(B.world){const r=worldMiniView();return p.x>=r.x&&p.y>=r.y&&p.x<=r.x+r.w&&p.y<=r.y+r.h?B.world.field({x:((p.x-r.x)/r.s+r.ox)*TILE,y:((p.y-r.y)/r.s+r.oy)*TILE}):null}const r=miniRect(),V=bview(),sx=V.w/VW,sy=V.h/VH,x=p.x/sx,y=p.y/sy;
  if(x<r.x||x>r.x+r.w||y<r.y||y>r.y+r.h)return null;return{x:(x-r.x)/r.w*BW,y:(y-r.y)/r.h*BH}}
// drawn in the HUD (its scale): the field (its fog: battlefog.js), every soldier a dot (but enemies your side does not see: terrain.js seenBy), the view a box
function drawMiniField(){
  if(!B.cam)return;const r=miniRect(),c=B.cam,V=bview(),kx=r.w/BW,ky=r.h/BH;
  // (a field with terrain: its painted ground, a pixel a cell, terraces' edges dark (engine/ground.js), dimmed under the dots)
  const gm=B.world?null:B.terrain&&B.ground&&(B.groundMini||(B.groundMini=PX.battleGroundMini({...B.terrain,climate:B.env.c},B.ground)));
  ctx.save();ctx.globalAlpha=MINIMAP.opacity;
  if(gm)ctx.drawImage(gm,r.x,r.y,r.w,r.h);else{ctx.fillStyle='#5a7846';ctx.fillRect(r.x,r.y,r.w,r.h)}
  fogMiniField(r);ctx.restore();// (the ground out of your side's sight shaded: battlefog.js)
  const boss=B.boss?.u;
  for(const u of B.units){if(u===boss||u.hp<=0||!seenBy(0,u))continue;ctx.fillStyle=u.hero?'#e8b94a':sideCol(u,u.rout?'rout':'ui');ctx.fillRect(Math.round(r.x+u.x*kx),Math.round(r.y+u.y*ky),1,1)}
  ctx.strokeStyle=MAP_FRAME.view;ctx.lineWidth=1;
  // (the view's box; turned and as deep as the 3D camera has it, the ground under the screen's corners: camAnchor)
  if(typeof World3D==='undefined'||!World3D.turns())ctx.strokeRect(Math.round(r.x+c.x*kx)+.5,Math.round(r.y+c.y*ky)+.5,Math.round(V.w/c.z*kx),Math.round(V.h/c.z*ky));
  else{ctx.beginPath();for(const [x,y] of [[0,0],[V.w,0],[V.w,V.h],[0,V.h]]){const a=camAnchor(x,y);ctx.lineTo(r.x+(c.x+a.x/c.z)*kx,r.y+(c.y+a.y/c.z)*ky)}ctx.closePath();ctx.stroke()}
  if(boss&&boss.hp>0&&!boss.left&&seenBy(0,boss)){
    ctx.save();ctx.beginPath();ctx.rect(r.x,r.y,r.w,r.h);ctx.clip();miniMapGlyph(ctx,'boss',MAP_BOSS_COL,r.x+boss.x*kx,r.y+boss.y*ky,MINIMAP.bossIcon*r.w/112);ctx.restore();
  }
  // (zoomed in: by how much; drawn sharp, how many device px a field px)
  if(c.z>camFar()+.01)txt((V.sharp?Math.round(c.z*V.k*10)/10:c.z)+'×',r.x+r.w/2,r.y+r.h+8,MAP_FRAME.muted,'center');
}
// (the round one: the box on its own canvas (FIELD_FACE) at the screen's pixels, paper under the field, laid in the round button
//  (ui/campaignhud.js presentMini); none with no round one up)
let FIELD_FACE=null;
function drawFieldMini(){if(!window.campaignHud?.mini||!B.cam)return;const b=fieldMiniBox(),K=(Math.abs(ctx.getTransform().a)||1)*bview().w/VW,n=Math.max(1,Math.round(b.w*K));
  if(!FIELD_FACE||FIELD_FACE.width!==n)FIELD_FACE=mkc(n,n,()=>{});const c0=ctx;ctx=FIELD_FACE.getContext('2d');
  try{ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,n,n);ctx.setTransform(n/b.w,0,0,n/b.w,-b.x*n/b.w,-b.y*n/b.w);ctx.imageSmoothingEnabled=false;ctx.fillStyle=MINIMAP.ring;ctx.fillRect(b.x,b.y,b.w,b.h);drawMiniField()}
  finally{ctx=c0}campaignHud.presentMini(FIELD_FACE,b)}
