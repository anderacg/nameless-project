'use strict';
// A place's picture by the view (gfx/placepics.js PlacePic, PLACE_PIC; ui/window.js PageScreen banner; gfx/world3d.js frame; the
// owner, 2026-12-24: "The picture of site or locations should captured from 3d or 2d based on setting"). The 2D view: the painted
// banner as ever, nothing asked of the 3D view. The 3D view: the painted one till the next frame, then a picture taken of the
// scene (the view's own canvas, in strips no wider than it, its viewport put back), in the same box of the window; a window drawn
// again takes none; an hour on or the camera turned, a new one, the last standing in meanwhile; not taken while the place is off
// the land the frame drew, or once its window has closed; an error leaves the painted one; a road encounter's and a house's too;
// the 2D view again, or the view lost: the painted one.
window.RUN=async()=>{const r=Kit.report(),ok=r.ok,t=T,G=t.G,P=t.P,W=t.World3D,PP=t.PlacePic,Q=t.PLACE_PIC,B=t.PAGE_BANNER,q=Kit.q,
  until=async(f,ms=30000)=>{const t0=Date.now();while(!f()&&Date.now()-t0<ms)await new Promise(z=>setTimeout(z,50));return f()};
 const bn=()=>q('.rwbody>.pg-banner'),bg=()=>bn()?.style.backgroundImage||'',is=u=>bg()==='url("'+u+'")',painted=k=>!!t.BANNERS[k]&&is(t.BANNERS[k]);
 const box=()=>{const e=bn(),c=e.getBoundingClientRect(),s=getComputedStyle(e);return Math.round(c.width)+'x'+Math.round(c.height)+' '+s.backgroundSize+' '+s.imageRendering};
 const go=s=>{P.x=s.x;P.y=s.y+10;P.tx=null;G.mode='world';G.modal=false;t.hidePanel();G.encCool=0;G.lastSite=null;t.reveal();s.seen=true;s.cleared=false;return t.enterSite(s)};
 const colours=async u=>{const im=new Image();im.src=u;await im.decode();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);
   const d=g.getImageData(0,0,c.width,c.height).data,set=new Set();for(let i=0;i<d.length;i+=16)set.add(d[i]+','+d[i+1]+','+d[i+2]);return{n:set.size,w:im.width,h:im.height}};
 const keep={...Q};let V=null,d0=null;
 try{
  Kit.begin('soldier',1);Kit.clear();Kit.world();G.clock=t.DAY*.3;
  const s=t.W.sites.find(x=>x.type==='cave'&&x.screen===t.PAGE_SCREEN),key=s.view().key;
  // ======== the 2D view: as ever
  go(s);const box2=box();
  ok(G.mode==='site'&&W.state==='off'&&painted(key)&&!PP.want&&!PP.shots&&!PP.kept.size&&PP.url(s.view())==='','the 2D view: the painted banner, nothing asked of the 3D view ('+box2+')');
  W.set(true);const up=await until(()=>W.state==='ready'||W.state==='off');
  if(!up||W.state!=='ready'){r.info('no 3D view in this browser ('+W.state+'): the painted banner stays');return}
  V=W.V;d0=V.draw;let draws=0;V.draw=function(){draws++;return d0.apply(this,arguments)};
  // ======== the 3D view: the painted one till the frame, then the scene's
  Kit.world();t.frame();go(s);
  ok(PP.live&&painted(key)&&PP.want&&PP.want.b.key===key&&!PP.shots,'the 3D view, its window just opened: the painted one, a picture asked of the next frame');
  draws=0;t.frame();const k1=PP.kept.get(key),res=Math.min(Q.res,Q.tiles*V.cv.width/B.w,V.cv.height/B.h),strips=k1?Math.ceil(k1.w/V.cv.width):0;
  ok(PP.shots===1&&!PP.want&&k1&&is(k1.url)&&/^data:image\/png/.test(k1.url)&&k1.url!==t.BANNERS[key],'the frame after: taken of the scene and shown in its place');
  ok(k1&&k1.w===Math.round(B.w*res)&&k1.h===Math.round(B.h*res)&&k1.w>=B.w&&strips>=1&&strips<=Q.tiles&&draws===1+strips,
    'its size by the canvas ('+(k1&&k1.w+' x '+k1.h)+' of a canvas '+V.cv.width+' x '+V.cv.height+'): '+strips+' strip'+(strips>1?'s':'')+' and the frame\'s own picture, '+draws+' draws');
  {const vp=V.r.getViewport(new THREE.Vector4()),c=k1?await colours(k1.url):{n:0};
   ok(vp.x===0&&vp.y===0&&vp.z===V.cv.width&&vp.w===V.cv.height&&V.r.shadowMap.needsUpdate===false,'the view\'s viewport put back ('+vp.toArray()+')');
   ok(c.w===k1.w&&c.h===k1.h&&c.n>30,'a picture of the place: '+c.w+' x '+c.h+', '+c.n+' colours');
   ok(box()===box2,'in the painted one\'s box, the window as it was ('+box()+')')}
  // ======== drawn again: the kept one
  draws=0;t.showSite();const again=is(k1.url)&&!PP.want;t.frame();
  ok(again&&PP.shots===1&&draws===1,'the window drawn again: the kept picture at once, none taken ('+draws+' draw a frame)');
  // ======== an hour on, the camera turned: a new one, the last meanwhile
  G.clock+=t.DAY/24*Q.hours*1.2;t.showSite();const stand=is(k1.url)&&!!PP.want;t.frame();const k2=PP.kept.get(key);
  ok(stand&&PP.shots===2&&k2.sig!==k1.sig&&is(k2.url)&&PP.kept.size===1,'an hour on: the last one stands in, a new one taken ('+k1.sig+' to '+k2.sig+')');
  V.yaw+=Q.turn*2;t.showSite();const w3=!!PP.want;t.frame();const k3=PP.kept.get(key);
  ok(w3&&PP.shots===3&&k3.sig!==k2.sig&&k3.url!==k2.url&&is(k3.url),'the camera turned: taken again from where it looks now');V.yaw-=Q.turn*2;
  // ======== not taken: off the land drawn, its window closed, an error
  PP.clear();t.showSite();PP.frame(V,{x:s.x+400,y:s.y-200,w:400,h:400});
  ok(PP.shots===3&&PP.want&&painted(key),'the place off the land the frame drew: not taken, the painted one stays, still asked for');
  t.frame();ok(PP.shots===4&&is(PP.kept.get(key).url),'and taken once the frame draws its land');
  PP.clear();t.showSite();t.hidePanel();t.frame();ok(PP.shots===4&&!PP.want&&!PP.kept.size,'its window closed before the frame: none taken');
  {const warn=console.warn;let told=0;console.warn=()=>{told++};PP.take=()=>{throw Error('no picture')};
   try{go(s);t.frame();ok(PP.shots===4&&!PP.want&&!PP.kept.size&&painted(key)&&told>=1,'an error taking it: told, the painted one stays')}finally{delete PP.take;console.warn=warn}}
  // (a narrow canvas: fewer px, never more strips than PLACE_PIC.tiles)
  Q.tiles=1;PP.clear();go(s);draws=0;t.frame();{const k=PP.kept.get(key);ok(k&&k.w===Math.min(Math.round(B.w*Q.res),V.cv.width)&&draws===2,'one strip at the most (tiles 1): '+(k&&k.w)+' px across a canvas of '+V.cv.width)}Q.tiles=keep.tiles;
  // (as many kept as PLACE_PIC.keep, the oldest dropped)
  Q.keep=1;
  // ======== a road encounter's, a house's
  {Kit.world();const e=t.roadSpawn('hunters',P.x+30,P.y+6);e.seen=1;t.frame();t.roadMeet(e);const k=e.view().key,p0=painted(k);t.frame();
   ok(G.mode==='road'&&p0&&PP.kept.has(k)&&is(PP.kept.get(k).url)&&PP.kept.size===1,'a road encounter\'s page: its picture from the scene too (one kept: the oldest dropped)');t.act('enc-leave')}
  Q.keep=keep.keep;
  {t.HOLD_SPOTS.taps=true;const ash=t.townBy('Ashford'),l=(ash.lots||[]).find(x=>x.k==='house'&&x.st==='built'),mid=t.lotMid(l);Kit.world();Kit.goTo(mid.x+10,mid.y+20);t.frame();
   const o=t.pickAt((l.x+l.n/2)*t.TILE,(l.y+l.n/2)*t.TILE);t.houseMeet(o);const k='house:'+ash.name+':'+l.id+':'+l.st,p0=painted(k);t.frame();
   ok(o instanceof t.House&&p0&&PP.kept.has(k)&&is(PP.kept.get(k).url),'a house\'s page: its picture from the scene too');t.act('house-close')}
  // ======== the view lost, the 2D view again: the painted one
  {const n=PP.shots,X=V.r.getContext().getExtension('WEBGL_lose_context');PP.clear();
   if(X){X.loseContext();await until(()=>W.state==='lost',5000);Kit.world();go(s);t.frame();ok(W.state==='lost'&&!PP.live&&painted(key)&&!PP.want&&PP.shots===n,'the view lost: the painted one, none asked for')}
   W.set(false);Kit.world();go(s);t.frame();ok(!W.live()&&painted(key)&&!PP.want&&PP.shots===n&&box()===box2,'the 2D view again: the painted banner as ever')}
 }catch(e){r.exc(e)}
 finally{Object.assign(Q,keep);if(V&&d0)V.draw=d0;try{delete PP.take;PP.clear();W.set(false)}catch(e){}r.out()}
};
