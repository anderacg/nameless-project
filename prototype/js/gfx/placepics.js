'use strict';
/* ---------- a place's picture taken of the 3D view (the owner, 2026-12-24: "The picture of site or locations should captured from 3d
   or 2d based on setting"; doc/WORLD_3D_DESIGN.md "A place's picture"). The picture on top of a place's window (ui/window.js
   PageScreen banner: a site's, a road encounter's, a house's) is the painted one (pageBanner) while the 2D view is on, as ever.
   While the 3D view is live it is a picture of the scene itself: the place's models on their ground, the light of the hour, the
   fires, the flags and whoever stands there, seen as the map's camera sees them (its turn and tilt), in the painted one's
   strip (PAGE_BANNER w x h; PLACE_PIC zoom, foot).
   Taken once, in the frame after its window opens (World3D frame: the scene laid, its own picture not yet drawn): the view's own
   renderer and canvas (no second context, no new shaders, the colours the map's own), a camera aimed at the place, a strip of the
   canvas drawn and copied off, then the frame's picture drawn over it. Kept by the banner's key (the place and its state: the
   painted one's), fresh for the hour and the camera's turn and tilt; a window drawn again takes none.
   Till it is taken, and whenever it cannot be (the view off, afar or lost, the place off the land the frame drew, an error), the
   place's last one, else the painted one ---------- */
/* PLACE_PIC. on; zoom: px of the banner a game px (under 1: more of the land than the painted one shows, so a tall place and those
   standing before it are whole); foot: the place's foot this many px down the banner (the painted one's PAGE_BANNER.foot: 35);
   res: px of the picture a px of the banner at most (the banner's scale on a big screen: style.css .pg-banner --k); tiles: the
   strips of the canvas it is taken in at most, a canvas narrower than it (a phone held upright, a lower "3D resolution"): fewer
   px then, not more strips; keep: places whose picture is kept; hours, turn, tilt: a picture is fresh for this long (game hours)
   and this much of the camera's turn and tilt (rad); edge: the place this far inside the land the frame drew (game px), else
   not taken; type, q: its file, and how fine a lossy one */
const PLACE_PIC={on:true,zoom:.8,foot:32,res:4,tiles:2,keep:12,hours:1,turn:Math.PI/12,tilt:.05,edge:64,type:'image/png',q:.92};
class PlacePics{
  // (kept: a banner's key to {sig, url, w, h}, the oldest first; want: the banner whose picture the next frame takes; shots: taken so far)
  constructor(){this.kept=new Map();this.want=null;this.cam=null;this.shots=0}
  get live(){return PLACE_PIC.on&&typeof World3D!=='undefined'&&World3D.live()&&!!World3D.V}
  // (what a picture is fresh for: the hour, the camera's turn and tilt)
  sig(){const Q=PLACE_PIC,V=World3D.V;return Math.floor(Clock.hours()/Q.hours)+':'+Math.round(V.yaw/Q.turn)+':'+Math.round(V.pitch/Q.tilt)}
  // (banner b's picture for the 3D view, its URL: the fresh one; else one is asked of the next frame, and the place's last meanwhile.
  //  '': the painted one (the 2D view, none taken yet))
  url(b){if(!this.live)return '';const sig=this.sig(),k=this.kept.get(b.key);this.want=k&&k.sig===sig?null:{b,sig};return k?k.url:''}
  // (the banner on the screen now, if it is b's)
  shown(b){return ov.hidden?null:[...panel.querySelectorAll('.pg-banner')].find(e=>e.dataset.pk===b.key)||null}
  // (World3D frame, before its picture is drawn; box: the land this frame laid. The banner asked for, still on the screen and
  //  inside that land: taken, kept and shown in the painted one's place)
  frame(V,box){const w=this.want;if(!w)return;const b=w.b,el=this.shown(b),e=PLACE_PIC.edge;if(!el){this.want=null;return}
    if(b.x<box.x+e||b.y<box.y+e||b.x>box.x+box.w-e||b.y>box.y+box.h-e)return;this.want=null;let c=null;
    try{c=this.take(V,b)}catch(x){console.warn('3D view: a place\'s picture',x)}if(!c)return;
    const url=c.toDataURL(PLACE_PIC.type,PLACE_PIC.q);this.kept.delete(b.key);this.kept.set(b.key,{sig:w.sig,url,w:c.width,h:c.height});
    while(this.kept.size>PLACE_PIC.keep)this.kept.delete(this.kept.keys().next().value);el.style.backgroundImage='url('+url+')'}
  // (the picture: the view's camera's turn and tilt about a point over the place's foot (the foot PLACE_PIC.foot px down the
  //  strip at any tilt), a px of the banner res px; drawn at the canvas's corner, a strip no wider than the canvas at a time,
  //  each copied off. The sun's map is left as the last frame drew it: none drawn for this)
  take(V,b){const T=THREE,B=PAGE_BANNER,Q=PLACE_PIC,r=V.r,cw=V.cv.width,ch=V.cv.height,res=Math.min(Q.res,Q.tiles*cw/B.w,ch/B.h),W=Math.round(B.w*res),H=Math.round(B.h*res);
    if(W<1||H<1||r.getContext().isContextLost())return null;
    const C=this.cam||(this.cam=new T.OrthographicCamera(-1,1,1,-1,1,6000)),tw=Math.ceil(W/Math.ceil(W/cw)),hw=B.w/2/Q.zoom,sm=r.shadowMap,au=sm.autoUpdate,nu=sm.needsUpdate,vp=r.getViewport(new T.Vector4());
    V.aim(C,b.x,b.y-up3(b.x,b.y)-(Q.foot-B.h/2)/Q.zoom/V.rise,()=>b.y,Q.zoom,B.w,B.h);sm.autoUpdate=sm.needsUpdate=false;
    const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
    try{for(let x=0;x<W;x+=tw){const w=Math.min(tw,W-x);C.left=(2*x/W-1)*hw;C.right=(2*(x+w)/W-1)*hw;C.updateProjectionMatrix();
      r.setViewport(0,0,w,H);V.draw(V.scene,C);g.drawImage(V.cv,0,ch-H,w,H,x,0,w,H)}this.shots++;return c}
    finally{r.setViewport(vp);sm.autoUpdate=au;sm.needsUpdate=nu}}
  // (a new world: none kept)
  clear(){this.kept.clear();this.want=null}
}
const PlacePic=new PlacePics();
onWorld(()=>PlacePic.clear());
