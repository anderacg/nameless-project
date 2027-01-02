'use strict';
// The strategic zoom (doc/STRATEGIC_ZOOM_DESIGN.md; world/worldcamera.js WorldCamera, data/world.js STRATEGIC_ZOOM): the map drawn
// farther out than the street by the land's own painter (the march), a pinch that follows the fingers between two stops (the canvas
// stretched), a glide to the nearest stop, a drag that moves the view and travels nowhere, Back to me, and the view home at once
// when something needs you. In the tests' fixed view the camera keeps the zoom's old steps (tests/mapzoom.js) unless a test asks
// (STRATEGIC_ZOOM.force), as here: the street is the window's own scale and closer, the march the scales the fixed view could
// already zoom out to. The screen a 3x one drawn at Full, as tests/mapzoom.js.
// Then the map from afar (gfx/farview.js FarView; STRATEGIC_ZOOM.realm, off for the march's checks): past the painter's last stop
// the paper map on the same canvas at the camera's own scale, the painted land fading into it, a tap that travels, M's glide out
// and home, Show on map, the Legend, the country's kept pictures of the painted land, and the paper kept up as you learn more land.
Kit.suite(({ok})=>{
 const t=T,G=t.G,P=t.P,Z=t.MAPZOOM,C=t.MapCam,SZ=t.STRATEGIC_ZOOM,F=t.CAM_FOLLOW,cv=document.querySelector('canvas'),pn=performance.now,cap0=t.RENDER.cap,home=document.getElementById('camHome');
 const dprD=Object.getOwnPropertyDescriptor(window,'devicePixelRatio');window.requestAnimationFrame=()=>0;
 Object.defineProperty(window,'devicePixelRatio',{get:()=>3,configurable:true});t.RENDER.cap=Infinity;
 Kit.begin('soldier',1);Kit.clear();Kit.world();t.GUIDE.on=false;G.quietEvents=true;G.encCool=1e9;
 let now=1e7;performance.now=()=>now;
 try{
 const world=()=>{t.hidePanel();G.mode='world';G.modal=false;G.enc=null;G.chase=null;P.tx=null;P.path=null};
 // (open ground well inside the map, so no view is held at its edge)
 let spot=null;for(let ty=60;ty<t.MH-60&&!spot;ty++)for(let tx=80;tx<t.MW-80&&!spot;tx++){let n=0;for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)if(t.tAt(tx+i,ty+j)===t.T_OPEN)n++;if(n===25&&t.TOWNS.every(z=>Math.hypot(z.x-tx*16,z.y-ty*16)>320))spot=[tx*16+8,ty*16+8]}
 P.x=spot[0];P.y=spot[1];world();t.reveal();t.prefSet('camfocus','me');t.prefSet('mapzoom',0);t.fitScreen();t.frame();
 const s0=Z.s0,mid=()=>({x:G.cam.x+t.VW/2,y:G.cam.y+t.VH/2}),pass=ms=>{for(let i=0,n=Math.ceil(ms/20);i<n;i++){now+=20;t.frame()}},near=(a,b,e)=>Math.abs(a-b)<=e;
 const rect=()=>cv.parentElement.getBoundingClientRect(),at=o=>{const r=rect();return{clientX:r.left+r.width/2+o.x,clientY:r.top+r.height/2+o.y}};
 const fire=(type,c,id=1,kind='touch',button=type==='pointermove'?-1:0)=>cv.dispatchEvent(new PointerEvent(type,{...c,pointerId:id,isPrimary:id===1,pointerType:kind,button,buttons:type==='pointerup'?0:1,bubbles:true,cancelable:true}));
 // ---- off: the fixed view as it was
 ok(!C.live()&&Z.near===s0&&Z.far===Z.lo&&Z.lo<s0,'in the tests\' fixed view the camera keeps the old steps; the street ends at the window\'s scale ('+s0+'), the farthest is '+Z.lo);
 {const a=t.mapZoom(-1),v=t.VS,st=localStorage.getItem('ashmark.mapzoom');t.mapZoom(1);ok(a&&v===s0-1&&st===String(s0-1)&&t.VS===s0&&!C.free&&cv.style.transform==='','unforced, a step out is the old step: at once, stored, nothing stretched, the view still yours')}
 SZ.force=true;SZ.realm=false;t.frame();
 // ---- the stops and the bands
 {const S=C.stops();ok(C.live()&&S[0]===Z.hi&&S[S.length-1]===Z.far&&S.every((s,i)=>!i||S[i-1]-s===C.unit)&&C.band(Z.near)==='street'&&C.band(Z.near-1)==='march'&&C.band(Z.hi)==='street',
   'forced: the stops run from '+Z.hi+' to '+Z.far+' a step of '+C.unit+'; the street to '+Z.near+', the march farther')}
 ok(C.sharp(s0-.4)===s0-1&&C.sharp(s0+.6)===s0&&C.sharp(Z.far-.5)===Z.far&&C.nearest(s0-.4)===s0&&C.nearest(s0-.6)===s0-1,'between two stops the map is drawn at the farther one (the canvas stretched over the screen); let go, the nearest');
 // ---- a step out: a glide, the march, the small life left out
 {const b0=C.band(),folk0=C.shows('folk'),m0=mid();ok(t.mapZoom(-1)&&C.glide&&t.VS===s0,'a step out starts a glide; nothing jumps');
  pass(SZ.glide/2);const k=C.k,vs=t.VS,tr=cv.style.transform;pass(SZ.glide);
  ok(vs===s0-1&&k>1&&k<s0/(s0-1)+1e-6&&/^scale\(/.test(tr),'half way the map is already drawn at the stop ahead ('+vs+'), stretched '+k.toFixed(3)+' times to the scale asked');
  ok(t.VS===s0-1&&C.s===s0-1&&!C.glide&&cv.style.transform===''&&Z.out===s0-1&&Z.z===0&&localStorage.getItem('ashmark.mapzoom')==='0','at its end it stands on the stop, sharp, nothing stretched; the march is not stored as the map\'s zoom');
  // (the owner, 2026-12-14: "Townfolks or some figures gone after zoomout a bit": the folk and the wall watch stay in the march)
  ok(b0==='street'&&folk0&&C.band()==='march'&&C.shows('folk')&&C.shows('watch')&&!C.shows('tracks')&&!C.shows('life')&&C.shows('parties'),'the march leaves out the small life, footprints, birds and fish; its people stay (the folk, the wall watch) with all else');
  ok(C.free&&near(mid().x,m0.x,1)&&near(mid().y,m0.y,1),'from the march out the view stays where it is put: its middle where it was');
  P.tx=P.x+60;P.ty=P.y;pass(200);ok(C.free&&near(mid().x,m0.x,1),'you walk and the view stays');P.tx=null;
  ok(!home.hidden,'Back to me is shown')}
 // ---- to the far end, and the buttons
 {while(t.mapZoom(-1))pass(SZ.glide+40);pass(SZ.glide+40);const bo=document.getElementById('zoomOut'),bi=document.getElementById('zoomIn');
  ok(t.VS===Z.far&&!t.mapZoom(-1)&&bo.disabled&&!bi.disabled,'steps stop at the farthest ('+Z.far+'); − is dimmed there');
  bi.click();pass(SZ.glide+40);ok(t.VS===Z.far+1&&!bo.disabled,'+ steps back in')}
 // ---- Back to me
 {home.click();ok(C.homing&&C.glide&&C.glide.s1===s0,'Back to me: the view sets out for you and the street\'s scale');pass(SZ.glide+1500);
  ok(!C.free&&!C.homing&&t.VS===s0&&Z.out===0&&near(mid().x,P.x,F.snap/2+1)&&near(mid().y,P.y,F.snap/2+1)&&home.hidden,'it arrives: the street, the view yours again (its middle '+(mid().x-P.x).toFixed(1)+', '+(mid().y-P.y).toFixed(1)+' from you), the button gone')}
 // ---- a pinch follows the fingers
 {world();pass(100);const o={x:90,y:-30},a=at({x:o.x-60,y:o.y}),b=at({x:o.x+60,y:o.y});fire('pointerdown',a,1);fire('pointerdown',b,2);
  ok(!!C.pin&&t.TOUCH.pinch&&t.TOUCH.pinch.map,'two fingers down: a pinch begun');
  const w0=C.mapAt(o),r=(s0-.5)/s0;fire('pointermove',at({x:o.x-60*r,y:o.y}),1);fire('pointermove',at({x:o.x+60*r,y:o.y}),2);pass(40);
  const w1=C.mapAt(o),p=t.toCanvas(at(o)),q=C.at(p);
  ok(near(C.s,s0-.5,.01)&&t.VS===s0-1&&near(C.k,(s0-.5)/(s0-1),.001),'the fingers '+r.toFixed(2)+' as far apart: the scale '+C.s.toFixed(2)+', drawn at '+t.VS+' and stretched');
  ok(near(w1.x,w0.x,.6)&&near(w1.y,w0.y,.6),'the map\'s point under the fingers stays under them ('+(w1.x-w0.x).toFixed(2)+', '+(w1.y-w0.y).toFixed(2)+' game px off)');
  ok(near(q.x,w1.x,.6)&&near(G.cam.x+p.x,w1.x,.6),'a point of the stretched screen still reads as its own place on the map');
  fire('pointerup',b,2);fire('pointerup',a,1);ok(!C.pin&&C.glide&&C.glide.s1===C.nearest(s0-.5)&&P.tx==null&&!t.TOUCH.pts.size,'let go: it glides to the nearest stop; a pinch travels nowhere');
  pass(SZ.settle+60);ok(!C.glide&&t.VS===C.s&&cv.style.transform==='','and stands there sharp');home.click();pass(SZ.glide+1500)}
 // ---- a drag moves the view and travels nowhere; a tap still travels
 {world();pass(60);const m0=mid(),px=C.px;fire('pointerdown',at({x:0,y:0}),1);fire('pointermove',at({x:-20,y:0}),1);fire('pointermove',at({x:-50,y:10}),1);pass(40);const held=C.held;fire('pointerup',at({x:-50,y:10}),1);pass(40);
  ok(held&&!C.held&&C.free&&P.tx==null&&near(mid().x-m0.x,30/px,1.5)&&near(mid().y-m0.y,-10/px,1.5),'a finger dragged: the view goes with it ('+(mid().x-m0.x).toFixed(1)+', '+(mid().y-m0.y).toFixed(1)+' game px) from where it passed the slop, and you travel nowhere');
  ok(!home.hidden,'in the street too Back to me shows while the view is off you');
  fire('pointerdown',at({x:30,y:20}),1);fire('pointerup',at({x:30,y:20}),1);ok(P.tx!=null,'a tap still travels');pass(1500);
  ok(!C.free&&home.hidden,'and in the street the view is yours again as soon as you walk');world()}
 // ---- the mouse: a drag pans, a click travels
 {pass(60);const m0=mid();fire('pointerdown',at({x:10,y:10}),1,'mouse');fire('pointermove',at({x:40,y:10}),1,'mouse');fire('pointermove',at({x:70,y:10}),1,'mouse');pass(40);fire('pointerup',at({x:70,y:10}),1,'mouse');cv.dispatchEvent(new MouseEvent('mouseup',{bubbles:true}));pass(40);
  ok(C.free&&mid().x<m0.x-10&&P.tx==null&&!C.held,'the mouse dragged pans the same way ('+(mid().x-m0.x).toFixed(1)+' game px), travelling nowhere');home.click();pass(1500)}
 // ---- Esc first brings the view home
 {world();t.mapZoom(-1);pass(SZ.glide+60);const was=C.free;window.dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',key:'Escape',bubbles:true}));pass(SZ.glide+1500);
  ok(was&&!C.free&&t.VS===s0&&G.mode==='world','Esc with the view away: home, no menu')}
 // ---- something needs you: home at once
 {t.mapZoom(-1);pass(SZ.glide+60);C.grab();C.pan(-80,0);C.release();pass(40);const away=C.free&&t.VS===s0-1;t.showPanel('<div class="top"><h2>x</h2></div>');t.frame();
  ok(away&&!C.free&&t.VS===s0&&Z.out===0&&cv.style.transform==='','a window over the map: the view home at once, the street\'s scale');t.hidePanel();world();pass(60)}
 // ---- your own windows keep it
 {t.mapZoom(-1);pass(SZ.glide+60);const m0=mid();G.mode='quests';G.overBack='world';t.frame();const kept=C.free&&t.VS===s0-1;G.mode='world';G.overBack=null;t.frame();
  ok(kept&&C.free&&near(mid().x,m0.x,1),'a window of your own (Quests) leaves the view where you put it');home.click();pass(SZ.glide+1500)}
 // ---- the street's zoom is still stored
 {t.mapZoom(1);pass(SZ.glide+60);const st=localStorage.getItem('ashmark.mapzoom');ok(t.VS===s0+1&&st===String(s0+1)&&!C.free,'a step in from the street is stored as the map\'s zoom ('+st+'), the view still yours');
  t.mapZoom(-1);pass(SZ.glide+60);ok(t.VS===s0&&localStorage.getItem('ashmark.mapzoom')==='0','back at the window\'s scale it is Auto again')}
 // ================= the map from afar =================
 SZ.realm=true;world();pass(60);
 {const FV=t.FarView,K=SZ.paper,TILE=t.TILE,W=t.MW*TILE,H=t.MH*TILE,d=t.dprOf(),S=C.stops(),i0=S.indexOf(Z.far),far=S.slice(i0+1),ppt=s=>s*TILE/d,fits=s=>t.MW*ppt(s)<=cv.width/d+1e-6&&t.MH*ppt(s)<=cv.height/d+1e-6;
  const legend=document.getElementById('camLegend'),back=document.getElementById('camBack'),scr=w=>({x:(w.x-C.cx)*C.px,y:(w.y-C.cy)*C.px}),tapAt=w=>{const c=at(scr(w));fire('pointerdown',c,1);fire('pointerup',c,1)};
  const dev=w=>({x:Math.round(cv.width/2+(w.x-C.cx)*C.s),y:Math.round(cv.height/2+(w.y-C.cy)*C.s)}),pix=w=>{const q=dev(w);return [...cv.getContext('2d').getImageData(q.x,q.y,1,1).data].slice(0,3)},rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),like=(a,b,e)=>a.every((v,i)=>Math.abs(v-b[i])<=e);
  // ---- the stops go on past the painter
  ok(far.length>=3&&far.every((s,i)=>s<(i?far[i-1]:Z.far))&&far.filter(s=>s>=1).every(s=>s===Math.round(s))&&fits(C.end)&&!fits(far[far.length-2])&&C.band(far[0])==='country'&&C.band(C.end)==='realm',
   'past the painter\'s last stop ('+Z.far+') the stops go on: whole device px to 1 (the country), then the paper map\'s own ('+far.filter(s=>s<1).map(s=>ppt(s)+' px a tile').join(', ')+') to the first that shows the whole world');
  // ---- a step out past the painter: the paper on the same canvas
  {while(t.VS>Z.far){t.mapZoom(-1);pass(SZ.glide+40)}const m0=mid();t.mapZoom(-1);pass(SZ.glide/3);const a=C.land,snap=FV.snap,tr=cv.style.transform;pass(SZ.glide+60);
   ok(a>0&&a<1&&snap&&snap.width===cv.width&&tr==='','leaving the painter the land is still drawn, shrunk on the paper and fading (its share '+a.toFixed(2)+'), the canvas not stretched');
   ok(C.afar&&C.s===far[0]&&t.VS===Z.far&&Z.out===Z.far&&cv.style.transform===''&&C.land===0&&near(C.cx,m0.x,1)&&near(C.cy,m0.y,1),'at the stop past it ('+far[0]+') the map is the paper map, drawn at the camera\'s scale on the canvas as the painter left it ('+t.VS+'), its middle where it was');
   ok(like(pix(P),rgb(K.you.fill),40),'you are marked on it where you stand ('+pix(P)+')');
   ok(!legend.hidden&&!home.hidden&&cv.parentElement.classList.contains('afar'),'the Legend and Back to me are offered, and the screen knows the map is seen from afar (its minimap put away)')}
  // ---- to the end: the whole world on the screen
  {const bo=document.getElementById('zoomOut');while(t.mapZoom(-1))pass(SZ.glide+40);pass(SZ.glide+40);
   ok(C.s===C.end&&bo.disabled&&near(C.cx,W/2,1)&&near(C.cy,H/2,1)&&t.VS===Z.far,'steps end with the whole world on the screen, in its middle; − is dimmed there');
   const tl=pix({x:2*TILE,y:2*TILE}),out={x:-(cv.width/2/C.s-W/2)/2,y:H/2};ok(like(tl,rgb(t.FULLMAP.unknown),70)&&like(pix(out),rgb(K.table),12),'land you never saw is bare paper ('+tl+'), and round the sheet the table')}
  // ---- a click's place, and a tap that travels
  {const w={x:P.x+5*TILE,y:P.y-3*TILE},c=at(scr(w)),m=C.at(t.toCanvas(c));ok(near(m.x,w.x,1.5)&&near(m.y,w.y,1.5),'a point of the screen reads as its place on the flat map ('+(m.x-w.x).toFixed(2)+', '+(m.y-w.y).toFixed(2)+' game px off)');
   const g0=P.tx,un={x:3.5*TILE,y:3.5*TILE};tapAt(un);ok(P.tx!=null&&!G.chase&&!t.seenAt(un.x,un.y)&&near(t.UnknownLand.mark().x,un.x,2/C.px)&&near(t.UnknownLand.mark().y,un.y,2/C.px),'a tap on land you never saw sets you out for it, marked there (the owner, 2027-01-01: world/unknown.js)');world();
   tapAt({x:-40/C.px+0,y:H/2});ok(P.tx===g0,'nor one off the sheet');
   const land={x:P.x+2*TILE,y:P.y};tapAt(land);ok(P.tx!=null&&Math.hypot(P.tx-land.x,P.ty-land.y)<=2*TILE,'a tap on land you have seen sets you out for it');world();
   const tw=t.TOWNS.slice().sort((a,b)=>Math.hypot(b.x-P.x,b.y-P.y)-Math.hypot(a.x-P.x,a.y-P.y))[0];t.seenArr()[tw.ty*t.MW+tw.tx]=1;
   tapAt({x:(tw.tx+.5)*TILE+6/C.px,y:(tw.ty+.5)*TILE-5/C.px});ok(G.chase===tw&&P.tx!=null,'a tap by a far holding\'s mark ('+tw.name+') sets you out for the holding itself');
   const p0={x:P.x,y:P.y},c0=G.clock;/* (at least 1 s; he stands by a trunk here and turns out of it first, some 3 s) */for(let i=0;i<20||i<120&&Math.hypot(P.x-p0.x,P.y-p0.y)<=1;i++){now+=50;t.stepSimulation(.05);t.frame()}ok(G.clock>c0&&Math.hypot(P.x-p0.x,P.y-p0.y)>1&&C.afar&&C.free,'the world runs while you look from afar: you march ('+Math.hypot(P.x-p0.x,P.y-p0.y).toFixed(1)+' px), and the view stays');world();
   ok(t.ringOpen(100,100,P.x,P.y)===false&&!t.ActionRing.now,'held, no ring opens from afar')}
  // ---- a drag and a pinch afar
  {t.mapZoom(1);t.mapZoom(1);pass(SZ.glide+60);const c0={x:C.cx,y:C.cy},px=C.px;fire('pointerdown',at({x:0,y:0}),1);fire('pointermove',at({x:0,y:-20}),1);fire('pointermove',at({x:0,y:-60}),1);pass(40);fire('pointerup',at({x:0,y:-60}),1);pass(40);
   ok(near(C.cy-c0.y,40/px,2)&&P.tx==null,'a drag afar moves the view ('+(C.cy-c0.y).toFixed(0)+' game px) and travels nowhere');
   const o={x:20,y:30},a=at({x:o.x-50,y:o.y}),b=at({x:o.x+50,y:o.y});fire('pointerdown',a,1);fire('pointerdown',b,2);const w0=C.mapAt(o),s1=C.s;fire('pointermove',at({x:o.x-60,y:o.y}),1);fire('pointermove',at({x:o.x+60,y:o.y}),2);pass(40);const w1=C.mapAt(o);
   ok(near(C.s,s1*1.2,.001)&&near(w1.y,w0.y,.5/C.px)&&cv.style.transform==='','a pinch afar is drawn at its own scale each frame ('+C.s.toFixed(3)+'), nothing stretched, the point under the fingers kept');
   fire('pointerup',b,2);fire('pointerup',a,1);pass(SZ.settle+60);ok(S.includes(C.s)&&!C.glide,'let go, it settles on a stop ('+C.s+')')}
  // ---- M: out to the realm, and home
  {home.click();pass(SZ.survey+1500);const was=!C.free&&t.VS===s0&&!C.afar;ok(was&&t.fullMapKey()&&C.glide&&C.glide.s1===C.end&&G.mode==='world','M from the street: no window, the view sets out for the whole realm');pass(SZ.survey+60);
   ok(C.s===C.end&&C.afar&&!C.glide,'and arrives there');ok(t.fullMapKey()&&C.glide&&C.glide.to,'M again: home');pass(SZ.survey+1500);
   ok(!C.free&&!C.afar&&t.VS===s0&&cv.style.transform===''&&near(mid().x,P.x,F.snap/2+1)&&near(mid().y,P.y,F.snap/2+1)&&legend.hidden&&!cv.parentElement.classList.contains('afar'),'you slide to the middle as it nears: the street, the view yours ('+(mid().x-P.x).toFixed(1)+', '+(mid().y-P.y).toFixed(1)+' from you)')}
  // ---- Show on map, its way back, the Legend
  {const tw=t.TOWNS.slice().sort((a,b)=>Math.hypot(b.x-P.x,b.y-P.y)-Math.hypot(a.x-P.x,a.y-P.y))[0],w={x:(tw.tx+.5)*TILE,y:(tw.ty+.5)*TILE};
   ok(t.fullMapOpen({x:tw.tx+.5,y:tw.ty+.5},['qw-back',null,'Back to Quests'])&&G.mode==='world','Show on map opens no window');pass(SZ.survey+60);const q=dev(w);
   ok(C.afar&&ppt(C.s)<=t.FULLMAP.open&&q.x>=0&&q.y>=0&&q.x<cv.width&&q.y<cv.height&&!back.hidden&&back.textContent==='Back to Quests','the view glides to the place on the paper ('+ppt(C.s)+' px a tile), the way back beside Back to me');
   legend.click();ok(G.mode==='maplegend'&&G.modal&&t.panel.classList.contains('fmleg')&&!!t.panel.querySelector('.fm-leg')&&!!t.panel.querySelector('.nav [data-nav="close"]')&&!t.panel.querySelector('.nav [data-nav="back"]'),'the Legend: a window in the frame rule, its header, the legend, Close');
   t.frame();const kept=C.afar;t.onEscape();t.frame();ok(kept&&G.mode==='world'&&!G.modal&&C.afar,'Esc closes it; the view stayed where it was');
   back.click();t.frame();ok(G.mode==='quests'&&C.back===null&&C.afar,'the way back opens the window that asked (Quests); the view stays under it');t.closeOver();t.frame();ok(back.hidden&&!home.hidden,'and is offered no more')}
  // ---- the country: the painted land kept between the painter and the paper
  {const KC=SZ.country,WA=t.WorldArt,s2=far.filter(s=>s>=1&&s<Z.far).pop(),k=Math.floor(P.y/t.CHUNK)*WA.cols+Math.floor(P.x/t.CHUNK),w={x:P.x+3*TILE,y:P.y+2*TILE};
   C.glideOn(s2,()=>P,60);const n0=C.moving()&&FV.idle(500)===0&&FV.chunks.size===0;pass(200);
   const work=n=>{for(let i=0;i<n;i++){WA.idle(40);t.lotWarm(20);t.TownWall.warm(20);FV.idle(500);pass(20);const c=FV.chunks.get(k);if(c&&c.cv&&!c.nc&&!c.stale(performance.now()))return true}return false};
   ok(n0&&C.s===s2&&C.band()==='country'&&work(600),'resting in the country ('+s2+' device px a game px) the land round you is made into a kept picture, a window at a time ('+FV.wms.toFixed(1)+' ms the last), none while the view glides');
   const c=FV.chunks.get(k),[X0,Y0,w0,h0]=WA.rect(c.cx,c.cy);pass(40);const on=pix(w);KC.on=false;pass(40);const off=pix(w);KC.on=true;pass(40);
   ok(c.cv.width===w0&&c.cv.height===h0&&!like(on,off,6)&&c.shown,'it is laid on the paper where you know the land, 1 px a game px ('+on+' over the paper\'s '+off+')');
   const un={x:3.5*TILE,y:3.5*TILE};ok(like(pix(un),rgb(t.FULLMAP.unknown),70)||!t.seenAt(un.x,un.y)&&!FV.chunks.has(Math.floor(un.y/t.CHUNK)*WA.cols+Math.floor(un.x/t.CHUNK)),'land you never saw: nothing made, still bare paper');
   ok(FV.landA(2)===1&&FV.landA(1)===1&&near(FV.landA((1+KC.fade)/2),.5,1e-9)&&FV.landA(KC.fade)===0,'drawn whole down to 1 device px a game px, fading out to '+KC.fade+' of it');
   const at0=c.at,cv0=c.cv;WA.invalidate({x:Math.floor(P.x/TILE),y:Math.floor(P.y/TILE),w:1,h:1});const st=c.stale(performance.now())&&c.cv===cv0;
   ok(st&&work(600)&&c.at!==at0&&c.cv!==cv0,'the painted land let go there (a building raised, a lair cleared): the picture made again, the old one shown meanwhile');
   KC.on=false;ok(FV.idle(500)===0&&FV.landA(2)===0,'STRATEGIC_ZOOM.country off: nothing made, the paper alone');KC.on=true}
  // ---- the picture kept up as you learn more land
  // (first what the tests above marked known by hand, then what is learned here alone)
  {(0,eval)('seenTick++');pass(K.remake+60);const p=FV.pics[1],r0=p.rough,S0=t.seenArr(),u=1/p.cv.tpp,tx=Math.floor(P.x/TILE)+40,ty=Math.floor(P.y/TILE),g=p.cv.getContext('2d'),a=[...g.getImageData((tx+.5)*u,(ty+.5)*u,1,1).data].slice(0,3),tick=(0,eval)('seenTick');pass(K.remake+60);
   for(let y=ty-3;y<=ty+3;y++)for(let x=tx-3;x<=tx+3;x++)S0[y*t.MW+x]=1;(0,eval)('seenTick+=49');pass(20);
   const b=[...g.getImageData((tx+.5)*u,(ty+.5)*u,1,1).data].slice(0,3),r1=p.rough-r0;S0[(ty+8)*t.MW+tx]=1;(0,eval)('seenTick++');pass(40);const early=FV.pics[1]===p&&p.rough===r0+r1;pass(K.remake+60);
   ok(like(a,rgb(t.FULLMAP.unknown),2)&&early&&FV.pics[1]===p&&r1>0&&r1<=121&&p.rough>r0+r1&&!like(b,rgb(t.FULLMAP.unknown),2)&&p.seen[ty*t.MW+tx]===1&&p.seen[(ty+8)*t.MW+tx]===1,'land learned while you look is laid into the kept picture at once, only its box made again ('+r1+' tiles); more learned right after waits '+K.remake+' ms (then '+(p.rough-r0-r1)+' tiles), '+a+' to '+b+(FV.pics[1]===p&&p.rough&&early?'':' [early '+early+' r1 '+r1+']'+' [same '+(FV.pics[1]===p)+' key '+FV.pics[1].key+' land '+p.land+'/'+(0,eval)('landVer')+' tick '+tick+'>'+(0,eval)('seenTick')+' afar '+C.afar+' s '+C.s+']'))}
  // (you here and an army of yours at the world's other end, both learning land: a box each, the whole picture never made again)
  {const p=FV.pics[1],r0=p.rough,S0=t.seenArr(),x=Math.floor(P.x/TILE),a=[x,3],b=[x<t.MW/2?t.MW-9:5,t.MH-9];pass(K.remake+60);
   for(const [x,y] of [a,b])for(let j=0;j<4;j++)for(let i=0;i<4;i++)S0[(y+j)*t.MW+x+i]=S0[(y+j)*t.MW+x+i]?0:1;(0,eval)('seenTick++');pass(K.remake+60);
   const L=[a,b].every(([x,y])=>p.seen[(y+1)*t.MW+x+1]===S0[(y+1)*t.MW+x+1]);ok(FV.pics[1]===p&&L&&p.rough-r0<=120&&p.rough>r0,'land learned at two ends of the world at once: two small boxes made again ('+(p.rough-r0)+' tiles), the picture kept')}
  // ---- something needs you: home at once
  {t.showPanel('<div class="top"><h2>x</h2></div>');t.frame();ok(!C.afar&&!C.free&&t.VS===s0&&Z.out===0&&legend.hidden&&!cv.parentElement.classList.contains('afar'),'a window over the map: the view home at once from afar too');t.hidePanel();world();pass(60)}
  // ---- the switch
  {SZ.realm=false;const S1=C.stops();ok(S1[S1.length-1]===Z.far&&C.end===Z.far,'STRATEGIC_ZOOM.realm off: the zoom ends with the march');SZ.realm=true}}
 ok(!ERR.length,'no runtime errors'+(ERR.length?': '+ERR[0]:''));
 }finally{SZ.force=false;SZ.realm=true;C.rest();performance.now=pn;t.RENDER.cap=cap0;if(dprD)Object.defineProperty(window,'devicePixelRatio',dprD);else delete window.devicePixelRatio;t.prefSet('mapzoom',0);t.fitScreen()}
});
