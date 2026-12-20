'use strict';
// The world map's pointer UI (gfx/worldui.js): a click on the ground sets the arrow, its ripple and the way's footprints (a
// left and a right in turn, each on its side of the way and turned along it, a print each WUI_FOOT.gap px); the way
// shortens as you walk it and arriving puffs and clears it; the brackets take the colour of what the pointer is on and ease
// from tile to tile; under reducedMotion all stands still; a tap on a phone gives the same feedback and no brackets; a chased
// band (a click opens its ring, a second click chases it) gets its ring and the crossed swords over it (an attack: the ring's
// Attack icon, outlined navy, never under WUI_K.swords CSS px), a friendly lord you make for the arrow as before, gone when you give up; nothing on land you have never seen; crisp at the screen's 3x; nothing
// drawn (the frame as before) while there is no goal and no pointer; and none of it touches the game.
window.RUN=()=>{const o=[],ok=(c,m)=>o.push((c?'PASS ':'FAIL ')+m);
const t=T,G=t.G,P=t.P,W=t.W,WUI=t.WUI,pn=performance.now,r0=Math.random,rm0=t.reducedMotion,ev=s=>(0,eval)(s);let now=1e7;
try{
 try{localStorage.clear()}catch(e){}
 window.requestAnimationFrame=()=>0;t.act('begin','soldier');G.quietEvents=true;G.encCool=1e9;performance.now=()=>now;
 const cv=document.querySelector('canvas'),c=t.ctx;
 const world=()=>{t.hidePanel();G.mode='world';G.modal=false;G.enc=null;G.chase=null;P.tx=null;G.mouse.in=false;G.mouse.type='mouse'};world();
 const clear=()=>{t.bandits.length=0;W.lords.forEach(l=>{l.x=-9999;l.y=-9999});W.monsters=[];W.critters=[];W.caravans=[];W.refugees=[];W.folk=[];W.patrols=[];W.ships=[];W.fights=[]};
 let spot=null;for(let ty=12;ty<t.MH-12&&!spot;ty++)for(let tx=12;tx<t.MW-12&&!spot;tx++){const x=(tx+.5)*16,y=(ty+.5)*16;let n=0;for(let j=-4;j<=4;j++)for(let i=-7;i<=7;i++)if(t.tAt(tx+i,ty+j)===t.T_OPEN)n++;
  if(n===135&&t.TOWNS.every(z=>Math.hypot(z.x-x,z.y-y)>240)&&W.sites.every(z=>Math.hypot(z.x-x,z.y-y)>120))spot=[x,y]}
 const home=()=>{world();clear();P.x=spot[0]+.4;P.y=spot[1]+.2;P.stay=null;P.troops={hum_levy:12};t.reveal();WUI.fx.length=0;now+=5000;t.frame()};
 const at=ms=>{now+=ms;t.frame()};
 // (the drawImage calls of a frame: the picture, where, the transform)
 const calls=[];let rec=false;const di0=c.drawImage;c.drawImage=function(img,...a){if(rec)calls.push([img,a,this.getTransform()]);return di0.apply(this,[img,...a])};
 const frame=ms=>{now+=ms||0;calls.length=0;rec=true;try{t.frame()}finally{rec=false}};
 const pics=()=>new Set(t.WUIP.values()),mine=()=>{const s=pics();return calls.filter(([img])=>s.has(img))};
 const arrows=()=>{const s=new Set([...t.WUIP.entries()].filter(([k])=>k[0]==='a').map(([,v])=>v));return calls.filter(([img])=>s.has(img))};
 const swords=()=>calls.filter(([img])=>img===t.WUIP.get('x'));
 const rings=()=>{const s=new Set([...t.WUIP.entries()].filter(([k])=>k[0]==='r').map(([,v])=>v));return calls.filter(([img])=>s.has(img))};
 const hashView=()=>{const d=c.getImageData(0,0,t.cv.width,t.cv.height).data;let h=0;for(let i=0;i<d.length;i+=3)h=(h*31+d[i])|0;return h};
 const click=(wx,wy,kind='mouse')=>{const r=cv.getBoundingClientRect(),e={clientX:r.left+(wx-G.cam.x)*r.width/t.VW,clientY:r.top+(wy-t.liftAt(wx,wy)-G.cam.y)*r.height/t.VH,pointerType:kind,pointerId:kind==='touch'?7:1,isPrimary:true,button:0,bubbles:true,cancelable:true};
   cv.dispatchEvent(new PointerEvent('pointerdown',e));window.dispatchEvent(new PointerEvent('pointerup',e))};
 const pointAt=(wx,wy)=>{G.mouse.x=wx-G.cam.x;G.mouse.y=wy-t.liftAt(wx,wy)-G.cam.y;G.mouse.in=true;G.mouse.type='mouse'};
 // (the brackets drawn in a frame: their arguments, wuiBrackets watched)
 const brk=()=>{const R={last:null};window.__wb=t.wuiBrackets;window.__wr=t.wuiRing8;window.__wbR=R;ev('wuiBrackets=(...a)=>{window.__wbR.last=a.map(v=>+(+v).toFixed(3)).join();return window.__wb(...a)}');ev('wuiRing8=(o,c,col,a)=>{const r=window.__wr(o,c,col,a);if(r)window.__wbR.last=\'ring \'+(+a).toFixed(3);return r}');window.__wf=t.wuiFootRing;ev('wuiFootRing=(o,c,col,a)=>{window.__wbR.feet=(+a).toFixed(3);return window.__wf(o,c,col,a)}');R.at=()=>R.last||(R.feet&&'feet '+R.feet);R.off=()=>{ev('wuiBrackets=window.__wb');ev('wuiRing8=window.__wr');ev('wuiFootRing=window.__wf')};return R};// (the brackets, or the ring round an army on the march or at a party's feet: what is drawn round what you point at)
 const left=()=>{const w=WUI.way;return w?w.S[w.n-1]-WUI.s:null};
 try{
  // ---- nothing set: the frame is the frame without the UI (W6's frames are as before)
  home();{const h1=(frame(16),hashView());window.__wu=[t.wuiUnder,t.wuiOver];ev('wuiUnder=()=>{};wuiOver=()=>{}');let h0;try{frame();h0=hashView()}finally{ev('wuiUnder=window.__wu[0];wuiOver=window.__wu[1]')}
   ok(h1===h0&&!WUI.dest&&!WUI.tgt&&!WUI.hov&&!WUI.fx.length,'with no goal, no chase and no pointer the UI draws nothing: the map as it was')}
  // ---- a click on the ground: the goal's arrow, the ripple, the way
  home();{const gx=P.x+60,gy=P.y+20;
   click(gx,gy);ok(P.tx===gx&&P.ty===gy&&WUI.fx.some(f=>f.k==='ripple'&&f.x===Math.round(gx)),'a click on open ground sends you there and starts a ripple from the point');
   frame(16);ok(WUI.dest&&WUI.dest.x===gx&&WUI.way&&WUI.way.ok&&WUI.way.n>5&&Math.abs(left()-Math.hypot(gx-P.x,gy-P.y))<3,'the goal is marked and its way laid, '+(left()||0).toFixed(1)+' px to walk');
   ok(rings().length>=1&&arrows().length===1&&!swords().length,'the frame draws the ripple ('+rings().length+' rings) and the gold arrow, no swords');
   const ys=[];for(const ms of [60,60,60,60,60,200,300,300,300]){frame(ms);const a=arrows()[0];ys.push(a?a[1][1]:null)}
   ok(ys.every(y=>y!=null)&&ys[0]<ys[4]&&new Set(ys.slice(5)).size>1,'the arrow drops onto the goal, then bobs ('+ys.map(y=>Math.round(y)).join(' ')+')');
   ok(!WUI.fx.length,'the ripple is gone after '+t.WUI_K.ripple+' s');
   const dots0=WUI.dots.length/3,from=t.wuiOut(WUI.way,WUI.s);ok(dots0>=2&&Math.abs(dots0-(WUI.way.S[WUI.way.n-1]-6-(from+3))/t.WUI_FOOT.gap)<=1.5,'dots mark the way from your army’s head ('+dots0+')');
   // (footprints: as many as the way has room for, a print each WUI_FOOT.gap px; each turned the way it goes, a left and a right
   // in turn, each on its own side)
   {const w=WUI.way,D=WUI.dots,FT=WUI.feet,F=t.WUI_FOOT,n=D.length/3,cam={x:Math.floor(G.cam.x),y:Math.floor(G.cam.y)},ux=(gx-w.X[0])/Math.hypot(gx-w.X[0],gy-w.Y[0]),uy=(gy-w.Y[0])/Math.hypot(gx-w.X[0],gy-w.Y[0]);
    const want=((Math.round(Math.atan2(uy,ux)/6.2832*F.dirs))%F.dirs+F.dirs)%F.dirs,room=(w.S[w.n-1]-6-(t.wuiOut(w,WUI.s)+3))/F.gap,bad=[];// (from your army's head: wuiOut)
    for(let i=0;i<n;i++){const d=FT[2*i],l=FT[2*i+1],x=D[3*i]+cam.x,y=t.liftGround(x,D[3*i+1]+cam.y).y,side=(x-w.X[0])*-uy+(y-w.Y[0])*ux;
     if(Math.min((d-want+F.dirs)%F.dirs,(want-d+F.dirs)%F.dirs)>1)bad.push('turned '+d+' for '+want);if(i&&l===FT[2*i-1])bad.push('two '+(l?'lefts':'rights')+' in a row');if(Math.abs(side-(l?-F.side:F.side))>1.2)bad.push((l?'a left':'a right')+' on the wrong side ('+side.toFixed(2)+')')}
    ok(FT.length===2*n&&Math.abs(n-room)<=1.5&&!bad.length,'footprints along it: '+n+' for '+room.toFixed(1)+' prints\' room, each turned the way it goes ('+want+' of '+F.dirs+'), a left then a right, each on its side'+(bad.length?': '+bad.slice(0,4).join('; '):''));
    const pic=t.wuiFoot(want,1,t.WUI_K.col.gold),g=pic.getContext('2d', { willReadFrequently: true }).getImageData(0,0,pic.width,pic.height).data;let gold=0;for(let i=0;i<g.length;i+=4)if(g[i+3]===255)gold++;
    ok(gold>=3&&gold<=26,/* (3, was 6, 2026-11-12: 3 px long, its ball and heel, the owner: "like a long dash"; 6, was 8, 2026-11-05: 4 px long, "currently look like a line") */'a print is a small shape in the way\'s gold ('+gold+' px), drawn in code')}
   // (they march: the same way a moment later has its dots elsewhere)
   const d0=WUI.dots.slice(0,6).join();frame(100);ok(WUI.dots.slice(0,6).join()!==d0,'the dots march along it');
   const l0=left();for(let i=0;i<30;i++)t.updateWorld(.05);frame(16);const l1=left();ok(l1<l0-5&&WUI.way.i>0,'walking it cuts the way short ('+l0.toFixed(1)+' to '+l1.toFixed(1)+' px)');
   let n=0;while(P.tx!=null&&n++<600)t.updateWorld(.05);frame(16);
   ok(!WUI.dest&&!WUI.way&&WUI.fx.some(f=>f.k==='poof'),'arriving: the arrow and the way are gone, a puff where it stood');
   frame(16);const pf=rings().length;frame(600);ok(pf>0&&!WUI.fx.length&&!mine().length,'the puff fades and nothing is left ('+pf+' rings, then '+WUI.fx.length+' effects, '+mine().length+' pictures)')}
  {const x=new XMLHttpRequest();x.open('GET','js/gfx/worldui.js',false);x.send();const src=x.responseText.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm,'');ok(src.length>1000&&!/Math\.random|(?<![\w$.])(?:rnd|rint|pick)\s*\(/.test(src),'the UI draws no random number (worldui.js calls neither Math.random nor rnd, rint, pick)')}
  // ---- the brackets: by what the pointer is on, easing from tile to tile
  home();{const b=t.asParty({x:P.x+40,y:P.y+6,n:6,cool:5,t:0,a:0,kind:'bandits',idle:true});b.troops=t.makeEnemies(6,false,'bandits');t.bandits.push(b);
   const L=W.lords.find(l=>!l.dead);Object.assign(L,{x:P.x-44,y:P.y+8,inside:null,fight:null,dead:false,dir:1,state:'march'});const fac0=P.fac,h0=Object.assign({},P.hostile);
   const kind=(x,y)=>{pointAt(x,y);for(let i=0;i<40;i++)frame(16);return WUI.hov&&WUI.hov.kind};
   const kb=kind(b.x,b.y-6),bx=WUI.hov&&WUI.hov.b.slice(),wb=t.wuiBox(b);
   ok(kb==='foe'&&t.WUI_K.col.foe==='#ff5a48','over a bandit band the brackets are red');
   ok(bx&&wb&&bx.every((v,i)=>Math.abs(v-(wb[i]-(i%2?t.liftAt(b.x,b.y):0)))<.05)&&wb[2]-wb[0]>12&&wb[3]-wb[1]>14,'and wrap its leader and host ('+(wb||[]).map(v=>Math.round(v)).join(',')+')');
   P.fac=L.fac;ok(kind(L.x,L.y-6)==='friend','over a lord of your realm green');
   P.fac=null;P.hostile={};ok(kind(L.x,L.y-6)==='neutral','over a lord you are not at war with white');
   P.hostile[L.fac]=G.day+20;ok(kind(L.x,L.y-6)==='foe','over a lord whose realm is hostile to you red');
   ok(t.wuiKind(t.TOWNS[0])==='hold'&&t.WUI_K.col.hold==='#e8b94a'&&t.wuiKind({x:0,y:0})==='ground','a holding gold, open ground its own soft white');
   // (from him to the band: the brackets ease, not jump; they breathe where they rest)
   kind(L.x,L.y-6);const f0=WUI.hov.b.slice();pointAt(b.x,b.y-6);frame(16);const m1=WUI.hov.b.slice();frame(16);const m2=WUI.hov.b.slice();for(let i=0;i<40;i++)frame(16);const m3=WUI.hov.b.slice();
   ok(m1[0]>f0[0]&&m1[0]<m3[0]&&m2[0]>m1[0]&&m2[0]<m3[0],'from one to the next they ease, not jump ('+[m1[0]-f0[0],m2[0]-f0[0],m3[0]-f0[0]].map(v=>v.toFixed(1)).join(' → ')+' px)');
   const BR=brk();frame(16);const a1=BR.at();frame(700);const a2=BR.at();BR.off();ok(a1&&a2&&a1!==a2,'and pulse softly where they rest ('+a1+' / '+a2+')');
   // (a party's ring lies at its feet, drawn under its men (render.js splashes: wuiFeet), no brackets over them (the owner,
   //  2026-12-21: "the highlight when select oter party unit ui should also under the sprites unit"))
   {const R=brk();try{frame(16)}finally{R.off()}
    ok(WUI.hov&&WUI.hov.unit&&R.feet&&!(R.last&&!String(R.last).startsWith('ring'))&&t.WorldFrame.prototype.splashes.toString().includes('wuiFeet'),'over a party: a ring at its feet, laid with the splashes under its men; no brackets ('+R.feet+', '+R.last+')')}P.fac=fac0;P.hostile=h0;
   L.x=-9999;t.bandits.length=0;
   // (open ground: no square round its tile (the owner, 2026-12-21: "remove square grid"))
   const tx=Math.floor((P.x+24)/16)*16,ty=Math.floor((P.y+30)/16)*16;ok(!kind(tx+8,ty+8)&&!WUI.hov,'over open ground no brackets: no square round its tile');
   // (land never seen: no brackets)
   let dark=null;for(let r=8;r<200&&!dark;r++)for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]]){const x=P.x+dx*r*16,y=P.y+dy*r*16;if(x>0&&y>0&&x<t.MW*16&&y<t.MH*16&&!t.seenAt(x,y)){dark=[x,y];break}}
   if(dark){G.mouse.x=dark[0]-G.cam.x;G.mouse.y=dark[1]-G.cam.y;frame(16);ok(!WUI.hov,'over land you have never seen: no brackets')}
   G.mouse.in=false;frame(16);ok(!WUI.hov,'the pointer off the map: none')}
  // ---- the dots: none on land you have never seen
  home();{let far=null;for(let r=10;r<120&&!far;r++){const x=P.x+r*16,y=P.y;if(x<t.MW*16-16&&!t.seenAt(x,y)&&t.passable(t.terrAt(x,y)))far=[x,y]}
   if(far){P.tx=far[0];P.ty=far[1];frame(16);frame(800);const D=WUI.dots,cam={x:Math.floor(G.cam.x),y:Math.floor(G.cam.y)};let bad=0,n=0;for(let i=0;i<D.length;i+=3){n++;if(!t.seenAt(D[i]+cam.x,D[i+1]+cam.y))bad++}
    ok(n>3&&!bad&&WUI.way.S[WUI.way.n-1]>=16*10,'a way into land never seen: dots only where you have seen ('+n+' drawn, '+bad+' in the dark; way '+Math.round(WUI.way.S[WUI.way.n-1])+' px, goal '+Math.round(far[0]-P.x)+' px off, ok '+WUI.way.ok+')')}else o.push('INFO no unseen land in reach');P.tx=null}
  // ---- chasing a band: a ring round it, an arrow over it; giving up clears them
  // (out of reach but in sight: halfway between where your armies' rings meet, march.js worldBattleReach, and your sight. Within
  // reach, as 60 px off is since world battles are on in the tests, 2026-10-30, a double click or an approach meets it at once)
  const outOfReach=b=>{b.x=P.x+Math.max(60,(t.worldBattleReach(b)+t.vis())/2);return b};
  home();{const b=t.asParty({x:P.x+60,y:P.y+10,n:6,cool:5,t:0,a:0,kind:'bandits',idle:true});b.troops=t.makeEnemies(6,false,'bandits');outOfReach(b);t.bandits.push(b);frame(16);
   click(b.x,b.y-4);const ring=t.ActionRing.now;click(b.x,b.y-4);frame(16);frame(400);ok(ring&&!t.ActionRing.now&&G.chase===b&&WUI.tgt&&WUI.tgt.o===b&&!WUI.dest,'a click on a band out of reach ('+Math.round(b.x-P.x)+' px off) opens its ring, a second chases it, and it is the UI\'s target');
   const T=t.wuiTargetAt(b,{x:Math.floor(G.cam.x),y:Math.floor(G.cam.y)}),rs=rings(),sw=swords();
   ok(rs.length>=1&&!arrows().length&&sw.length===1&&sw[0][1][1]<T.y-14,'a ring pulses round it ('+rs.length+' drawn) and crossed swords stand over it, no arrow: you go to attack it');
   {const c=t.wuiSwords(),d=c.getContext('2d', { willReadFrequently: true }).getImageData(0,0,c.width,c.height).data;
    const it=t.partyRingItems(b,0,0)[0],svg=t.icon('attack',22);
    ok(c.uiIcon==='attack'&&c.k===.25&&d.some((v,i)=>i%4===3&&v>0&&v<255),'the attack marker uses shared painted art with a hostile rim and curved edges');
    ok(it.label==='Attack'&&it.icon==='attack'&&/data-ui-icon="attack"/.test(svg)&&svg.includes('icons-interface.png'),'the Attack ring action uses the shared crossed-sword illustration');
    ok(/data-ui-icon="sword"/.test(t.icon('sword',16))&&t.icon('sword',16).includes('width="16"'),'standard interface symbols use the shared atlas at their requested size')}
   // (zoomed far out on a phone, 2 device px a game px at a devicePixelRatio of 3: drawn twice the size, at least WUI_K.swords CSS px;
   // at Resolution Full, RENDER.cap: Balanced, the default since 2026-10-29, draws a 3x screen at 2, a game px a CSS px)
   {const dp=Object.getOwnPropertyDescriptor(window,'devicePixelRatio'),cap=t.RENDER.cap;Object.defineProperty(window,'devicePixelRatio',{value:3,configurable:true});t.RENDER.cap=Infinity;ev('VS=2');let a;try{frame(16);a=swords()[0]}finally{ev('VS=1');t.RENDER.cap=cap;if(dp)Object.defineProperty(window,'devicePixelRatio',dp);else delete window.devicePixelRatio}
    const c=t.wuiSwords();ok(a&&a[1].length===4&&a[1][2]/a[1][3]===c.width/c.height&&a[1][3]*2/3>=t.WUI_K.swords-1e-8&&a[1][3]<c.height,'at the farthest phone zoom the painted swords preserve proportions and minimum readable size ('+(a?a[1].slice(2).join('x'):'none')+' game px: '+(a?a[1][3]*2/3:0).toFixed(1)+' CSS px high)')}
   ok(WUI.way&&Math.hypot(WUI.way.gx-b.x,WUI.way.gy-b.y)<1&&(WUI.dots.length>0||WUI.way.S[WUI.way.n-1]-6<=t.wuiOut(WUI.way,WUI.s)+3+t.WUI_FOOT.gap),'the dots lead to it (none where it is nearer than your army’s head)');
   b.x+=12;for(let i=0;i<20;i++)frame(30);ok(Math.hypot(WUI.way.gx-b.x,WUI.way.gy-b.y)<1,'it moves on: the way follows it');
   click(P.x-30,P.y+30);frame(16);ok(G.chase===null&&!WUI.tgt&&WUI.dest,'a click elsewhere: the chase and its ring are gone, a new goal marked');t.bandits.length=0;P.tx=null}
  // ---- making for a friendly lord: his ring and the arrow, in green, as before; no swords
  home();{const L=W.lords.find(l=>!l.dead),fac0=P.fac;P.fac=L.fac;Object.assign(L,{x:P.x+60,y:P.y+10,inside:null,fight:null,dead:false,dir:1,state:'march'});outOfReach(L);frame(16);t.approach(L);frame(16);frame(400);
   const as=arrows(),k=[...t.WUIP.entries()].find(([,v])=>as[0]&&v===as[0][0]);ok(G.chase===L&&as.length===1&&!swords().length&&k&&k[0].endsWith(t.WUI_K.col.friend)&&t.partyRingItems(L,0,0)[0].icon==='people','making for a lord of your realm: the green arrow over him, no swords; Meet on his ring as before');
   P.fac=fac0;L.x=-9999;G.chase=null;P.tx=null}
  // ---- a tap on a phone: the ripple, the arrow and the way; no brackets
  home();{click(P.x+50,P.y-20,'touch');frame(16);ok(P.tx!=null&&WUI.dest&&WUI.fx.some(f=>f.k==='ripple')&&arrows().length===1&&WUI.way,'a tap sends you, with the ripple, the arrow and the way');
   ok(G.mouse.type==='touch'&&!WUI.hov,'a finger shows no brackets');P.tx=null;G.mouse.type='mouse'}
  // ---- reducedMotion: all still
  home();ev('reducedMotion=()=>true');try{click(P.x+110,P.y+24);// (far enough for prints past your army's head: wuiOut)
  frame(16);ok(P.tx!=null&&!WUI.fx.length,'reduced motion: no ripple');
   const ys=[];for(let i=0;i<6;i++){frame(170);ys.push(arrows()[0][1][1])}ok(new Set(ys).size===1,'the arrow stands still on its goal');
   const d0=WUI.dots.join();frame(300);ok(WUI.dots.join()===d0&&WUI.dots.length>0,'the dots do not march');
   const band=(x,y)=>{const q=t.asParty({x,y,n:4,cool:5,t:0,a:0,kind:'bandits',idle:true});q.troops=t.makeEnemies(4,false,'bandits');t.bandits.push(q);return q},at=q=>{const w=t.wuiBox(q),L=t.liftAt(q.x,q.y);return w.map((v,i)=>i%2?v-L:v)},near=(h,w)=>h.every((v,i)=>Math.abs(v-w[i])<.05);
   const b1=band(P.x-40,P.y+44),b2=band(P.x+8,P.y+44);pointAt(b1.x,b1.y-6);frame(16);ok(WUI.hov&&near(WUI.hov.b,at(WUI.hp.o)),'the brackets come straight to what you point at');
   pointAt(b2.x,b2.y-6);frame(16);ok(WUI.hov&&WUI.hp.o&&WUI.hp.o!==b1&&near(WUI.hov.b,at(WUI.hp.o)),'and go straight to the next ('+(WUI.hp.o&&WUI.hp.o.constructor.name)+')');
   const BR=brk();frame(16);const h1=BR.at()+mine().map(q=>q[1].join()).join();frame(500);frame(450);const h2=BR.at()+mine().map(q=>q[1].join()).join();BR.off();ok(h1===h2&&!!BR.at(),'nothing pulses: the arrow and brackets hold');
   P.tx=null;G.mouse.in=false;let n=0;frame(16);ok(!WUI.fx.length&&!WUI.dest,'and no puff')}finally{t.bandits.length=0;window.__rm0=rm0;ev('reducedMotion=window.__rm0')}
  // ---- the route has footprints, with no separate pace figure
  home();click(P.x+140,P.y);frame(16);frame(500);ok(WUI.dots.length>0&&![...t.WUIP.keys()].some(k=>k.startsWith('pace')),'the travel guide keeps its footprints without a separate pace icon');
  // (the owner, 2026-11-01: "the guide path (yellow one) can you make it to start at the head too?": its prints begin at your army's
  // foremost man the way it goes, none behind him; its men formed first, the way read in world px from the screen's)
  {home();P.troops={hum_levy:30};t.MARCH_ARMIES.delete(P);for(let i=0;i<40;i++)frame(33);click(P.x+120,P.y);frame(16);frame(900);const A=t.MARCH_ARMIES.get(P),D=WUI.dots,w=WUI.way,behind=[];
   const head=Math.max(...A.units.map(u=>u.x-P.x));for(let i=0;i<D.length;i+=3){const x=D[i]+G.cam.x-P.x;if(x<head-t.WUI_FOOT.side-2)behind.push(Math.round(x))}
   ok(D.length>0&&!behind.length&&D.length/3>=2,'the guide path begins at your army’s head ('+Math.round(head)+' px on): '+(D.length/3)+' prints, none behind him'+(behind.length?' (behind: '+behind.join(' ')+')':''))}
  // ---- fine source pictures retain their logical dimensions; native pictures stay on whole device pixels
  home();ev('VS=3');try{const b=t.asParty({x:P.x+60,y:P.y+10,n:6,cool:5,t:0,a:0,kind:'bandits',idle:true});b.troops=t.makeEnemies(6,false,'bandits');outOfReach(b);t.bandits.push(b);
   P.x+=.37;frame(16);click(b.x,b.y-4);click(b.x,b.y-4);pointAt(P.x-30.3,P.y+20);const bad=[];let n=0,fills=0;const fr0=c.fillRect;c.fillRect=function(x,y,w,h){if(rec){const m=this.getTransform();fills++;const isI=v=>Math.abs(v-Math.round(v))<1e-3;if(!isI(m.e+m.a*x)||!isI(m.f+m.d*y)||!isI(m.a*w)||!isI(m.d*h))bad.push('rect '+[x,y,w,h].map(v=>+v.toFixed(3)).join(','))}return fr0.call(this,x,y,w,h)};
   try{for(let i=0;i<12;i++){frame(37);for(const [img,a,m] of mine()){n++;const isI=v=>Math.abs(v-Math.round(v))<1e-3;if((a.length!==2&&a.length!==4)||Math.abs(m.a-3)>1e-3||Math.abs(m.d-3)>1e-3||(img.k&&(a.length!==4||Math.abs(a[2]-img.width*img.k)>1e-6||Math.abs(a[3]-img.height*img.k)>1e-6))||(!img.k&&!img.uiPainted&&!img.uiIcon&&(!isI(m.e+m.a*a[0])||!isI(m.f+m.d*a[1]))))bad.push(img.width+'x'+img.height+' @'+a.map(v=>+(+v).toFixed(3)).join(','))}}}finally{c.fillRect=fr0}
   ok(n>12&&!bad.length,'at 3x its fine source pictures ('+n+') retain logical size and native ground effects stay aligned'+(bad.length?': '+bad.slice(0,4).join('; '):''));t.bandits.length=0;G.chase=null;P.tx=null;G.mouse.in=false}finally{ev('VS=1')}
 }finally{c.drawImage=di0}
}catch(e){o.push('EXC '+e.message+' '+e.stack)}
finally{performance.now=pn;Math.random=r0}
const d=document.createElement('pre');d.id='OUT';d.textContent=o.concat(ERR.map(e=>'ERR '+e)).join('\n');document.body.appendChild(d)};
