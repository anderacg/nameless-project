'use strict';
// Grass in the wind only, and nothing drawn beyond your sight (the owner, 2026-11-28: "the grass shaking when unit touching is a bit
// weird please make it more realistic or remove it completely and only keep grass waving to the wind"; 2026-11-17: "Don't draw
// anything beyond visibility"; gfx/worldterrain.js terrainEnts, grassOver; world/fog.js VIEW_SEEN): each clump leans as the wind has it
// and no other way, a man walking through it or standing on it changing nothing (the bending, pressing and easing back under feet
// of 2026-11-17 and 11-20 taken out); the grass by a man's feet still drawn over him, none in his ghost behind a wall. The view's
// cells: in your sight, land you remember, land you never saw; a chunk of the land none of which you know not drawn; out of your
// sight the grass still, on land you never saw no grass and no nature at all.
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,P=t.P,W=t.W,GR=t.WORLD_FLORA.grass,WA=t.WorldArt;
 Kit.begin('soldier',1);Kit.clear(['critters']);Kit.world();
 const f=Kit.field(t.townBy('Ashford')||t.TOWNS[0]);Kit.goTo(f[0],f[1]);G.mode='world';G.modal=false;
 const r=t.sceneRes(),cam=()=>({x:Math.floor(G.cam.x),y:Math.floor(G.cam.y)}),fine=()=>{const c=WA.chunks.get(Math.floor(P.y/t.CHUNK)*WA.cols+Math.floor(P.x/t.CHUNK));return c&&c.grass&&c.fr===r?c:null};
 for(let i=0;i<300&&!fine();i++){t.drawWorld();WA.step(60)}
 const C=fine();
 if(r<=1||!C){info('no fine chunk under you (scene '+r+'): grass not checked');}else{
  // ---- the wind alone: every clump in your sight drawn at the lean the wind gives it there and then (the two waves of terrainEnts),
  //  your band walking through it or not; the clock held so both looks are of the same moment
  {const GRS=t.WORLD_FLORA.grass,n=t.PX.flora.lean,pn=performance.now,T0=pn.call(performance)+5000,Gr=C.grass,c=cam();
   // (a steady wind held while it is looked at, gfx/wind.js: what the wind gives a clump there and then, Wind.grassLean)
   t.Wind.hold={s:.6,d:1};const wind=(X,Y,ts)=>{t.Wind.read(0,0,ts);return t.Wind.grassLean(X,Y,n)};
   const seen=k=>Gr.X[k]>=c.x*r&&Gr.X[k]<=(c.x+t.VW)*r&&Gr.Y[k]>=c.y*r&&Gr.Y[k]<=(c.y+t.VH)*r&&t.viewState(Gr.X[k]/r,Gr.Y[k]/r)===2;
   const A=t.MARCH_ARMIES.get(P),men=(A?A.units.filter(u=>!u.dead):[P]).map(u=>[u.x,u.y]),near=k=>men.some(([x,y])=>Math.abs(Gr.X[k]/r-x)<=4&&Math.abs(Gr.Y[k]/r-(y-t.liftAt(x,y)))<=3);
   try{performance.now=()=>T0;t.TGRASS.skip=1e9;Gr.L.fill(-99);t.terrainEnts([],c);
    let all=0,off=0,under=0,lean=0;for(let k=0;k<Gr.n;k++){if(!seen(k)||Gr.L[k]===-99)continue;all++;if(Gr.L[k])lean++;if(near(k))under++;if(Gr.L[k]!==wind(Gr.X[k],Gr.Y[k],T0/1000))off++}
    ok(all>0&&lean>0&&off===0,'every clump in your sight leans as the wind has it, no other way ('+all+' clumps, '+lean+' leaning, '+off+' off the wind\'s lean)');
    ok(under>0,'those at your men\'s feet among them ('+under+' within a step of '+men.length+' men): no foot bends or presses the grass');
    // (a moment on, the wind has moved it)
    const was=Gr.L.slice();performance.now=()=>T0+900;t.TGRASS.skip=1e9;t.terrainEnts([],c);let moved=0;for(let k=0;k<Gr.n;k++)if(seen(k)&&Gr.L[k]!==was[k])moved++;
    ok(moved>0,'0.9 s on the wind has moved it ('+moved+' clumps lean another way)');
    // ---- the grass drawn over a man is the layer's own, px for px (the owner, 2026-11-29: "I still grass shaking when my unit or hero
    //  touch them"; grassPatch): at the full share of the clumps and at a graphics level that draws half of them, where the clumps the
    //  layer left out stood up round his feet and were gone behind him; and the clumps further south that lie over them in the layer
    {const QN=t.Quality.now,g0=QN.grass,TG=t.TGRASS,same=share=>{QN.grass=share;TG.skip=1e9;t.terrainEnts([],c);const BW=TG.buf.width,BH=TG.buf.height,U=TG.buf.u;let px=0,bad=0,pat=0;
        for(const [x,y] of men){const p=t.grassPatch(x,y,6,r);if(!p)continue;pat++;for(let j=0;j<p.BH;j++)for(let i=0;i<p.BW;i++){const v=p.U[j*p.BWb+i];if(!v)continue;const X=p.fx0-TG.ox+i,Y=p.oy-TG.oy+j;if(X<0||Y<0||X>=BW||Y>=BH)continue;px++;if(U[Y*BW+X]!==v)bad++}}return{px,bad,pat}};
     try{const full=same(1),half=same(.5);
      ok(full.pat>0&&full.px>0&&full.bad===0,'the grass laid over a man is the layer\'s own, px for px ('+full.pat+' men, '+full.px+' px, '+full.bad+' other than the layer\'s)');
      ok(half.px>0&&half.px<full.px&&half.bad===0,'and at a graphics level drawing half the clumps: none stands up round his feet that the layer left out ('+half.px+' px, '+half.bad+' other)')}
     finally{QN.grass=g0;TG.skip=1e9}}}
   finally{performance.now=pn;t.TGRASS.skip=1e9;t.Wind.hold=null}
   ok(typeof window.grassFoot==='undefined'&&!('touch' in GRS)&&!Gr.P&&!Gr.F,'nothing of the bending under feet is left: no feet told to the grass, no footprint in its numbers, no lean or press kept on a clump')}
  // ---- a man's ghost behind a wall or a tree (depth.js ghostOver) draws no grass
  {t.drawWorld();const Gr=C.grass;let k=-1;for(let i=0;i<Gr.n&&k<0;i++){const x=Gr.X[i]/r,y=Gr.Y[i]/r;if(Math.hypot(x-P.x,y-P.y)<90&&t.viewState(x,y)===2)k=i}
   if(k<0)info('no clump in your sight by you');else{const gx=Gr.X[k]/r,gy=Gr.Y[k]/r,di=t.ctx.drawImage;let n=0,m=0;t.ctx.drawImage=function(...a){n++;return di.apply(this,a)};try{t.grassOver(gx,gy-2,6);m=n;n=0;t.WDEPTH.ghosting=true;t.grassOver(gx,gy-2,6)}finally{t.WDEPTH.ghosting=false;t.ctx.drawImage=di}
    ok(m>0&&n===0,'the grass by his feet drawn over a man ('+m+'), none in his ghost ('+n+')')}}}
 // ---- the grass over a walking man lies where the layer lies (the owner, 2026-11-29, again: "why i still see grass shaking when my
 //  hero hit them"): a man is drawn moved by a part of a px, his place to 1/VS px (render.js subT), and the patch over his feet was
 //  laid in his moved px, so it slid a screen px to and fro against the layer as he walked. grassPlace: where the patch is laid;
 //  with the man's own move put back on, it must be the layer's place exactly, for men at every part of a px
 {const r=t.sceneRes(),A=t.MARCH_ARMIES.get(P),TG=t.TGRASS;
  if(t.VS<=1||r<=1||!A||!TG.cam)info('the view holds no part px here (VS '+t.VS+', scene '+r+'): the patch\'s place not checked');else{let pat=0,sub=0,off=0,worst=0;
   try{P.tx=P.x+90;P.ty=P.y+7;for(let i=0;i<40;i++){t.updateWorld(1/30);t.TGRASS.skip=1e9;t.drawWorld();const cam=TG.cam;
      for(const u of A.units){if(u.dead)continue;const d=t.subOf(u),p=t.grassPatch(u.x,u.y,6,r);if(!p)continue;pat++;if(Math.abs(d[0])>1e-6||Math.abs(d[1])>1e-6)sub++;
        const q=t.grassPlace(p,u.x,u.y,r,cam),e=Math.max(Math.abs(q[0]+d[0]-(p.fx0/r-cam.x)),Math.abs(q[1]+d[1]-(p.oy/r+p.L-cam.y)));if(e>1e-9){off++;worst=Math.max(worst,e)}}}}
   finally{P.tx=P.ty=null}
   ok(pat>0&&sub>0&&off===0,'walking, the grass over a man\'s feet is laid on the layer\'s own px, his part of a px taken back off ('+pat+' patches over 40 frames, '+sub+' of men at a part of a px, '+off+' off the layer'+(off?', by up to '+worst.toFixed(2)+' px':'')+')')}}
 // ---- and it is laid over him alone (the owner, 2026-11-29, a fourth time: "Do you really fix the unit touching grass?"). The patch
 //  was as wide as his picture and two clumps deep and was laid whole: over the next man's legs and shadow and whatever stood by
 //  him; and it was counted in the box the depth pass takes for his body (depth.js dbImage), so a bush beside him or south of his
 //  feet was taken to cover him, put back over the patch, and your own man's ghost drawn on it. Now cut to his body's width, from a
 //  clump over his feet down to his feet, and out of that box. Your band and another walking, no wind, each frame drawn with the
 //  grass over feet and without: what differs lies on a figure's own legs, nowhere else
 {const r=t.sceneRes(),A=t.MARCH_ARMIES.get(P),go0=window.grassOver,pn=performance.now;
  if(t.VS<=1||r<=1||!A)info('no fine scene here (VS '+t.VS+', scene '+r+'): the patch\'s reach not checked');else{let now=pn.call(performance)+9000,diff=0,out=0,frames=0,figs=0;const calls=[];
   const e=t.asParty({kind:'bandits',troops:Array(6).fill('militia'),x:P.x+60,y:P.y+26,cool:999,t:0,a:0,idle:false});W.parties.push(e);t.bandits.push(e);
   const cv=document.querySelector('canvas'),g=cv.getContext('2d',{willReadFrequently:true}),grab=()=>{t.TGRASS.skip=1e9;t.drawWorld();return g.getImageData(0,0,cv.width,cv.height).data};
   try{t.Wind.hold={s:0,d:1};performance.now=()=>now;P.tx=P.x+120;P.ty=P.y+8;e.tx=P.x-100;e.ty=P.y+30;
    for(let i=0;i<12;i++){now+=33;t.updateWorld(.033);calls.length=0;
     window.grassOver=(x,y,hw,cw)=>{calls.push([x,y-(t.LIFT_NOW||0),cw===undefined?hw:cw]);return go0(x,y,hw,cw)};const A1=grab();window.grassOver=()=>{};const B1=grab();window.grassOver=go0;const A2=grab();
     // (each figure given grass: where his feet are on the screen and half his body's width; a px two plain looks differ at is something moving by itself)
     const c={x:Math.floor(G.cam.x),y:Math.floor(G.cam.y)},sc=cv.width/t.VW,M=calls.map(q=>[(q[0]-c.x)*sc,(q[1]-c.y)*sc,q[2]*sc]);frames++;figs+=M.length;
     for(let k=0;k<A1.length;k+=4){if(A1[k]===B1[k]&&A1[k+1]===B1[k+1]&&A1[k+2]===B1[k+2]||A1[k]!==A2[k]||A1[k+1]!==A2[k+1]||A1[k+2]!==A2[k+2])continue;diff++;const x=(k/4)%cv.width,y=Math.floor(k/4/cv.width);
      if(!M.some(([mx,my,mw])=>Math.abs(x-mx)<=mw+2&&y>=my-12*sc&&y<=my+2))out++}}}
   finally{performance.now=pn;window.grassOver=go0;t.Wind.hold=null;P.tx=P.ty=null;W.parties.splice(W.parties.indexOf(e),1);t.bandits.splice(t.bandits.indexOf(e),1);t.TGRASS.skip=1e9}
   ok(frames>0&&figs>0&&diff>0&&out===0,'the grass over feet changes the screen on a figure\'s own legs only ('+frames+' frames, '+(figs/frames).toFixed(0)+' figures a frame, '+diff+' px changed, '+out+' of them off every figure\'s legs)');
   // (the box the depth pass takes for his body: the patch not counted in it)
   t.drawWorld();const u=A.units.find(u=>!u.dead&&t.grassPatch(u.x,u.y,6,r)),Wd=t.WDEPTH,own=Object.prototype.hasOwnProperty.call(t.ctx,'drawImage'),di=t.ctx.drawImage;
   if(!u)info('no grass by any of your men: the depth box not checked');else{Wd.di=di;Wd.box[0]=Wd.box[1]=1e9;Wd.box[2]=Wd.box[3]=-1e9;t.ctx.drawImage=t.dbImage;Wd.trk=true;
    try{t.grassOver(u.x,u.y,8,3)}finally{Wd.trk=false;if(own)t.ctx.drawImage=di;else delete t.ctx.drawImage}
    ok(Wd.box[2]<Wd.box[0],'and it is not counted in the box the depth pass takes for his body: nothing beside him is taken to cover him')}}}
 // ---- the view's cells (fog.js viewSeen): in your sight 2, land you remember 1, land you never saw 0
 {t.drawWorld();const Q=t.VIEW_SEEN,S=W.seen,c=cam();let n2=0,n1=0,n0=0;for(let i=0;i<Q.C*Q.R;i++){const v=Q.a[i];if(v===2)n2++;else if(v===1)n1++;else n0++}
  const sx=Math.floor(P.x/t.TILE),sy=Math.floor(P.y/t.TILE);ok(t.viewState(P.x,P.y)===2&&n2>0,'where you stand is in your sight ('+n2+' cells of '+Q.C*Q.R+')');
  // (a tile out of your sight in view: remembered, then forgotten)
  let q=null;for(let j=0;j<Q.R&&!q;j++)for(let i=0;i<Q.C&&!q;i++){const x=Q.x+i*Q.cell+Q.cell/2,y=Q.y+j*Q.cell+Q.cell/2;if(!t.inSight(x,y)&&x>c.x&&y>c.y&&x<c.x+t.VW&&y<c.y+t.VH)q=[x,y]}
  if(!q)info('the whole view in your sight');else{const i=Math.floor(q[1]/t.TILE)*t.MW+Math.floor(q[0]/t.TILE),was=S[i];
   S[i]=1;Q.key='';t.viewSeen(c);const a=t.viewState(q[0],q[1]);S[i]=0;Q.key='';t.viewSeen(c);const b=t.viewState(q[0],q[1]);S[i]=was;Q.key='';t.viewSeen(c);
   ok(a===1&&b===0,'out of your sight: land you remember '+a+', land you never saw '+b)}}
 // ---- a chunk none of whose land you know is not drawn (worldart.js draw: seenAny); known, it is
 {const c=cam(),S=W.seen,keep=S.slice(),img=t.ctx.drawImage;let n=0;const count=()=>{n=0;t.ctx.drawImage=function(...a){n++;return img.apply(this,a)};try{WA.draw(t.ctx,c)}finally{t.ctx.drawImage=img}return n};
  const known=count();S.fill(0);const none=count();S.set(keep);
  ok(known>0&&none===0,'the painted land drawn where you know it ('+known+' chunks), none of it where you know none ('+none+')')}
 // ---- out of your sight: the grass still, no prints, no water moving; on land you never saw no grass and no nature
 {const C2=fine();if(!C2)info('no fine chunk: still grass not checked');else{const Gr=C2.grass,vs0=window.viewState,c=cam(),y0=c.y*r,y1=(c.y+t.VH)*r;
   const inView=k=>Gr.Y[k]>=y0&&Gr.Y[k]<=y1&&Gr.X[k]>=c.x*r&&Gr.X[k]<=(c.x+t.VW)*r;let drawn=0,leaning=0,props1=0,props0=0,still=0;// (a clump the layer leaves out is marked GRASS_OVER.none)
   try{window.viewState=()=>1;Gr.L.fill(-99);let e=[];t.terrainEnts(e,c);props1=e.filter(q=>q.fl).length;
     for(let k=0;k<Gr.n;k++)if(inView(k)&&Gr.L[k]!==-99&&Gr.L[k]!==t.GRASS_OVER.none){drawn++;if(Gr.L[k])leaning++}
     window.viewState=()=>0;Gr.L.fill(-99);e=[];t.terrainEnts(e,c);props0=e.filter(q=>q.fl).length;for(let k=0;k<Gr.n;k++)if(inView(k)&&Gr.L[k]!==-99&&Gr.L[k]!==t.GRASS_OVER.none)still++}
   finally{window.viewState=vs0;Gr.L.fill(0)}
   ok(drawn>0&&!leaning,'land you remember: its grass drawn still, upright ('+drawn+' clumps, '+leaning+' leaning)');
   ok(!still&&!props0&&props1>0,'land you never saw: no grass ('+still+' clumps) and no trees or stones ('+props0+'; remembered '+props1+')')}}
});
