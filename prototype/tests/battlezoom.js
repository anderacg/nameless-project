'use strict';
// The zoom and the view of a fight on the map (the owner, 2026-12-25: "Revisit zooming in battle and camera panning"; world/worldcamera.js,
// battle/camera.js). In play each step glided off on the map's camera, which put it back the next frame: the wheel, the buttons and a
// pinch did nothing but throw the view to the fight's middle, and the tests' fixed view, which steps at once, never saw it. So the
// second half is the camera as it is played (STRATEGIC_ZOOM.force).
Kit.suite(({ok})=>{
 const t=T,P=t.P,G=t.G;Kit.begin('soldier',1);Kit.clear();Kit.world();t.GUIDE.on=false;t.WORLD_BATTLE.on=true;
 const h=Kit.goHome('Ashford');Kit.goTo(h.x+160,h.y+120);P.troops={hum_foot:2};const e=t.asParty({kind:'bandits',troops:['militia'],x:P.x+70,y:P.y,cool:0});G.enc={kind:'party',ref:e,list:e.troops.slice(),allies:[],foes:[],mine:true};t.startBattle({enemies:G.enc.list,tournament:false});const b=t.B,a=b.world,Z=t.MAPZOOM;
 const dpr=Object.getOwnPropertyDescriptor(window,'devicePixelRatio');try{
  Object.defineProperty(window,'devicePixelRatio',{configurable:true,value:4});t.fitScreen();t.frame();t.prefSet('mapzoom',Z.lo);
  // (the ground under a point of the screen, held to the screen's px: the view lies on 1/VS px, worldbattle.js look)
  const under=(x,y)=>{const w=a.world(t.toField({x,y}));return[w.x,w.y]},held=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])<=1.5/t.VS;
  const radius=a.r,shift=()=>{G.cam.x+=30;G.cam.y+=20;a.syncCamera()};shift();const m0=[a.mid.x,a.mid.y];let z=t.VS;t.camZoom(1);
  ok(t.VS>z&&held([a.mid.x,a.mid.y],m0),'a zoom step on the middle leaves the view\'s middle where you had put it, not at the fight\'s');
  t.camZoom(-1);const fx=.7,p0=under(t.VW*fx,t.VH*.4);z=t.VS;t.camZoom(1,t.VW*fx,t.VH*.4);ok(t.VS>z&&held(under(t.VW*fx,t.VH*.4),p0),'zooming in holds the ground under the pointer');
  {const q=under(t.VW*.3,t.VH*.6);z=t.VS;t.camZoom(-1,t.VW*.3,t.VH*.6);ok(t.VS<z&&held(under(t.VW*.3,t.VH*.6),q),'and so does zooming out')}
  shift();t.camPan(20,10);const x=G.cam.x;t.camTick();ok(Math.abs(G.cam.x-x)<.001,'ordinary camera ticks preserve manual panning');
  // (the view on the screen's px, moves smaller than one adding up (the owner, 2026-11-29: "I still see bandits or other unit shaking
  //  the grass, also in the battle": a view at any part of a px set the fight's men a screen px off the map's ground and grass))
  {const on=()=>Math.abs(G.cam.x*t.VS-Math.round(G.cam.x*t.VS))<1e-6&&Math.abs(G.cam.y*t.VS-Math.round(G.cam.y*t.VS))<1e-6,x0=G.cam.x,y0=G.cam.y;let all=on();for(let i=0;i<40;i++){a.pan(.11,.07);all=all&&on()}
   ok(all&&Math.abs(G.cam.x-x0-4.4)<=.5/t.VS+1e-6&&Math.abs(G.cam.y-y0-2.8)<=.5/t.VS+1e-6,'the view moved by parts of a px lies on the screen\'s px at every step, the parts adding up (40 moves of 0.11, 0.07: '+(G.cam.x-x0).toFixed(2)+', '+(G.cam.y-y0).toFixed(2)+' at 1/'+t.VS+' px)');
   G.cam.x+=.3;a.pan(0,0);ok(on(),'and one set by another hand (a pinch, a centring) is brought onto them')}
  t.prefSet('mapzoom',Z.lo);const touch=t.TOUCH;touch.pts.set(1,{x:0,y:0,cx:0,cy:0});touch.pts.set(2,{x:100,y:0,cx:100,cy:0});touch.pinch={d0:100,z0:b.cam.z,w:t.toField({x:50,y:0})};shift();z=t.VS;
  const pm=[a.mid.x,a.mid.y];t.touchMove({pointerId:2,clientX:150,clientY:0},{x:150,y:0});ok(t.VS>z&&held([a.mid.x,a.mid.y],pm),'two fingers apart: a step in, the view\'s middle kept');
  z=t.VS;t.touchMove({pointerId:2,clientX:150,clientY:0},{x:150,y:0});ok(t.VS===z,'holding a pinch stationary does not repeatedly zoom');const panX=G.cam.x;touch.pts.get(1).x+=30;t.touchMove({pointerId:2,clientX:180,clientY:0},{x:180,y:0});ok(Math.abs(G.cam.x-panX+30)<.001,'moving both fingers still pans between zoom steps');touch.pts.clear();touch.pinch=null;
  ok(a.r===radius,'camera zoom never resizes the battlefield boundary');
  // ---- as it is played
  const C=t.MapCam,SZ=t.STRATEGIC_ZOOM,cv=document.querySelector('canvas'),pn=performance.now,raf=window.requestAnimationFrame;let now=1e7;performance.now=()=>now;window.requestAnimationFrame=()=>0;SZ.force=true;t.prefSet('mapzoom',0);
  try{
   const pass=ms=>{for(let i=0,n=Math.ceil(ms/20);i<n;i++){now+=20;t.frame()}},rect=()=>cv.parentElement.getBoundingClientRect(),at=(x,y)=>{const r=rect();return{clientX:r.left+r.width*x,clientY:r.top+r.height*y}},ground=c=>{const w=a.world(t.toField(t.toCanvas(c)));return[w.x,w.y]};
   const fire=(type,c,id,kind='touch')=>(type==='pointerup'?window:cv).dispatchEvent(new PointerEvent(type,{...c,pointerId:id,isPrimary:id===1,pointerType:kind,button:type==='pointermove'?-1:0,buttons:type==='pointerup'?0:1,bubbles:true,cancelable:true}));
   const wheel=(c,dy,ctrlKey=false)=>cv.dispatchEvent(new WheelEvent('wheel',{...c,deltaY:dy,ctrlKey,bubbles:true,cancelable:true})),same=(p,q,e=1)=>Math.hypot(p[0]-q[0],p[1]-q[1])<=e;
   b.paused=true;a.look(a.x,a.y);pass(40);const S=C.stops(),v0=t.VS;ok(C.fight===a&&S[0]===Z.hi&&S[S.length-1]===Z.far,'the fight has the map\'s stops, the painter\'s alone ('+Z.hi+' to '+Z.far+'): no paper map under it');
   {const m=[a.mid.x,a.mid.y];t.camZoom(1);pass(60);const mid=C.s>v0&&C.s<v0+C.unit;pass(SZ.glide+60);const z1=t.VS;pass(600);ok(mid&&z1===v0+C.unit&&t.VS===z1&&!C.glide&&same([a.mid.x,a.mid.y],m),'+ glides a stop in and stays there ('+v0+' to '+t.VS+'), the middle kept')}
   {const c=at(.7,.4),g=ground(c),z=t.VS;wheel(c,120);wheel(c,120);pass(SZ.glide+60);ok(t.VS===z-C.unit&&same(ground(c),g),'the wheel: a stop out about the pointer, a swipe of many no more than one each '+Z.WHEEL+' ms')}
   {const c=at(.35,.55),g=ground(c),s=C.s;now+=300;wheel(c,-12,true);pass(20);ok(C.s>s&&C.s<s*1.2&&same(ground(c),g),'a trackpad\'s pinch is followed ('+C.s.toFixed(2)+')');pass(SZ.rest+SZ.settle+80);ok(C.stops().includes(C.s)&&t.VS===C.s&&same(ground(c),g),'and lands on a stop, still about the pointer')}
   {const m=at(.4,.5),off=(c,x,y=0)=>({clientX:c.clientX+x,clientY:c.clientY+y}),g=ground(m),s=C.s;fire('pointerdown',off(m,-40),1);fire('pointerdown',off(m,40),2);const seen=[];
    for(let i=1;i<=8;i++){fire('pointermove',off(m,-40-3*i),1);fire('pointermove',off(m,40+3*i),2);pass(20);seen.push(C.s)}
    const g1=ground(m),grew=seen.every((v,i)=>!i||v>seen[i-1]);for(let i=1;i<=4;i++){fire('pointermove',off(m,-64+5*i,4*i),1);fire('pointermove',off(m,64+5*i,4*i),2);pass(20)}
    ok(grew&&Math.abs(seen[7]/s-1.6)<.01&&same(g1,g)&&same(ground(off(m,20,16)),g),'a pinch is followed at every move, about the fingers, and both moved pan it ('+s+' to '+seen[7].toFixed(2)+')');
    fire('pointerup',off(m,-44,16),1);fire('pointerup',off(m,84,16),2);pass(SZ.settle+80);ok(C.stops().includes(C.s)&&t.VS===C.s&&same(ground(off(m,20,16)),g)&&C.k===1,'let go, it settles sharp on a stop, still about them')}
   {const c=at(.6,.6),g=ground(c),n=at(.45,.5);fire('pointerdown',c,1);fire('pointermove',at(.55,.57),1);fire('pointermove',n,1);pass(20);ok(same(ground(n),g),'one finger drags the ground with it');fire('pointerup',n,1)}
   t.camPan(1e6,1e6);const ex=a.x0+t.BW/a.scale+t.VW/4,ey=a.y0+t.BH/a.scale+t.VH/4;ok(a.mid.x<=ex+1e-6&&a.mid.y<=ey+1e-6,'the view is not dragged off the fight\'s ground');
   t.camReset();pass(SZ.survey+60);{const on=b.units.filter(u=>u.hp>0&&!u.left&&!u.waiting&&t.seenBy(0,u)).map(u=>t.fromField(u));ok(on.length>1&&on.every(p=>p.x>0&&p.x<t.VW&&p.y>0&&p.y<t.VH)&&C.stops().includes(t.VS)&&t.VS<=Z.auto,'Reset view: all who fight on the screen, at a stop')}
   {const m=[a.mid.x,a.mid.y];t.fitScreen();pass(20);t.camZoom(-1);pass(SZ.glide+60);const out=t.VS;G.mode='esc';G.esc={mode:'battle'};pass(60);ok(t.VS===out&&same([a.mid.x,a.mid.y],m),'the menu over the fight leaves its view as it was');G.mode='battle'}
   // ended: home to you, gliding
   // (Camera on you: world/camfocus.js; set Free, the view stays where you put it, tests/camfocus.js)
   {t.prefSet('camfocus','me');t.CamFocus.touch();a.look(P.x+60,P.y+40);t.camZoom(-1);pass(SZ.glide+60);window.eval('B=null');G.mode='world';G.modal=false;P.tx=null;t.frame();const x0=G.cam.x+t.VW/2;ok(Math.abs(x0-P.x)>20,'the fight over, the view starts home from where you watched it ('+(x0-P.x).toFixed(1)+' px from you)');pass(1500);ok(!C.free&&!Z.out&&Math.abs(G.cam.x+t.VW/2-P.x)<4,'and is on you again, at the street\'s scale');t.prefSet('camfocus','free')}
  }finally{SZ.force=false;C.rest();performance.now=pn;window.requestAnimationFrame=raf}
 }finally{t.TOUCH.pts.clear();t.TOUCH.pinch=null;if(dpr)Object.defineProperty(window,'devicePixelRatio',dpr);else delete window.devicePixelRatio;t.fitScreen()}
});
