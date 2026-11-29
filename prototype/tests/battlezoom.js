'use strict';
Kit.suite(({ok})=>{
 const t=T,P=t.P,G=t.G;Kit.begin('soldier',1);Kit.clear();Kit.world();t.GUIDE.on=false;t.WORLD_BATTLE.on=true;
 const h=Kit.goHome('Ashford');Kit.goTo(h.x+160,h.y+120);P.troops={hum_foot:2};const e=t.asParty({kind:'bandits',troops:['militia'],x:P.x+70,y:P.y,cool:0});G.enc={kind:'party',ref:e,list:e.troops.slice(),allies:[],foes:[],mine:true};t.startBattle({enemies:G.enc.list,tournament:false});const b=t.B,a=b.world,Z=t.MAPZOOM;
 const dpr=Object.getOwnPropertyDescriptor(window,'devicePixelRatio');try{
  Object.defineProperty(window,'devicePixelRatio',{configurable:true,value:4});t.fitScreen();t.frame();t.prefSet('mapzoom',Z.lo);
  // (centred to the screen's px: the view lies on 1/VS px, worldbattle.js pan)
  const centred=()=>{const e=.5/t.VS+.001;return Math.abs(G.cam.x-t.clamp(a.x-t.VW/2,0,t.MW*t.TILE-t.VW))<=e&&Math.abs(G.cam.y-t.clamp(a.y-t.VH/2,0,t.MH*t.TILE-t.VH))<=e};
  const radius=a.r,shift=()=>{G.cam.x+=80;G.cam.y+=40;a.syncCamera()};shift();let z=t.VS;t.camZoom(1,1,1);
  ok(t.VS>z&&centred(),'zoom in centres the battle area instead of following the cursor or old viewport');
  shift();z=t.VS;t.camZoom(-1,t.VW-1,t.VH-1);ok(t.VS<z&&centred(),'zoom out keeps the fixed battlefield centre in view');
  shift();t.camPan(20,10);const x=G.cam.x;t.camTick();ok(Math.abs(G.cam.x-x)<.001,'ordinary camera ticks preserve manual panning');
  // (the view on the screen's px, moves smaller than one adding up (the owner, 2026-11-29: "I still see bandits or other unit shaking
  //  the grass, also in the battle": a view at any part of a px set the fight's men a screen px off the map's ground and grass))
  {const on=()=>Math.abs(G.cam.x*t.VS-Math.round(G.cam.x*t.VS))<1e-6&&Math.abs(G.cam.y*t.VS-Math.round(G.cam.y*t.VS))<1e-6,x0=G.cam.x,y0=G.cam.y;let all=on();for(let i=0;i<40;i++){a.pan(.11,.07);all=all&&on()}
   ok(all&&Math.abs(G.cam.x-x0-4.4)<=.5/t.VS+1e-6&&Math.abs(G.cam.y-y0-2.8)<=.5/t.VS+1e-6,'the view moved by parts of a px lies on the screen\'s px at every step, the parts adding up (40 moves of 0.11, 0.07: '+(G.cam.x-x0).toFixed(2)+', '+(G.cam.y-y0).toFixed(2)+' at 1/'+t.VS+' px)');
   G.cam.x+=.3;a.pan(0,0);ok(on(),'and one set by another hand (a pinch, a centring) is brought onto them')}
  t.prefSet('mapzoom',Z.lo);const touch=t.TOUCH;touch.pts.set(1,{x:0,y:0,cx:0,cy:0});touch.pts.set(2,{x:100,y:0,cx:100,cy:0});touch.pinch={d0:100,z0:b.cam.z,w:t.toField({x:50,y:0})};shift();z=t.VS;
  t.touchMove({pointerId:2,clientX:150,clientY:0},{x:150,y:0});ok(t.VS>z&&centred(),'two-finger zoom uses the same battlefield-centred zoom');
  z=t.VS;t.touchMove({pointerId:2,clientX:150,clientY:0},{x:150,y:0});ok(t.VS===z,'holding a pinch stationary does not repeatedly zoom');const panX=G.cam.x;touch.pts.get(1).x+=30;t.touchMove({pointerId:2,clientX:180,clientY:0},{x:180,y:0});ok(Math.abs(G.cam.x-panX+30)<.001,'moving both fingers still pans between zoom steps');touch.pts.clear();touch.pinch=null;
  ok(a.r===radius,'camera zoom never resizes the battlefield boundary');
 }finally{t.TOUCH.pts.clear();t.TOUCH.pinch=null;if(dpr)Object.defineProperty(window,'devicePixelRatio',dpr);else delete window.devicePixelRatio;t.fitScreen()}
});
