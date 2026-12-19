'use strict';
// The map painted round you as you play, never a freeze (the owner, 2026-11-18: "after i walk my character to new areas it seems to
// have long load time"; gfx/worldart.js WorldArt live, standIn, ART_PACE): a chunk takes a second or more to paint, so in play (the
// game's loop running) a chunk in view not painted yet is never painted whole in the frame: the minimap's colours stand in for it
// where its land is known, it is painted a step at a time and the depth pass skips it; what the deadlines ask a frame grows as the
// view nears a chunk not painted, never past ART_PACE.most; with no loop (the tests, the wiki) a chunk is painted at once, as ever;
// a chunk painted a step at a time is the one painted at once, pixel for pixel; the start paints the ring round the view in play.
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,P=t.P,WA=t.WorldArt,AP=t.ART_PACE;Kit.begin('soldier',1);Kit.world();G.mode='world';G.modal=false;t.drawWorld();
 const cam=()=>({x:Math.floor(G.cam.x),y:Math.floor(G.cam.y)}),inView=()=>[...WA.view],live0=WA.liveOk,idle0=WA.idleAt,workers0=t.ART_WORKERS.on;
 // This suite measures the page painter; worker boot and parallel world generation belong to paintworker.
 t.ART_WORKERS.on=false;
 const H=d=>{let h=2166136261;for(let i=0;i<d.length;i+=4)h=Math.imul(h^(d[i]|d[i+1]<<8|d[i+2]<<16),16777619)>>>0;return h.toString(16)};
 const pic=c=>{const v=c.fcv&&c.fr>1?c.fcv:c.cv;return H(v.getContext('2d').getImageData(0,0,v.width,v.height).data)};
 try{
  // ---- with no loop (a test's page): a chunk in view forgotten is painted at once by the next frame, as ever
  {const k=Math.floor(P.y/t.CHUNK)*WA.cols+Math.floor(P.x/t.CHUNK);WA.chunks.delete(k);WA.idleAt=-1e9;WA.draw(t.ctx,cam());ok(!WA.live()&&WA.chunks.has(k),'with no game loop a chunk in view is painted at once ('+(WA.liveOk?'loop allowed':'a test page')+', painted '+WA.chunks.has(k)+')')}
  // ---- in play: forgotten, it is not painted whole in the frame, a stand-in drawn and a job begun; the depth pass skips it
  WA.liveOk=true;const k=Math.floor(P.y/t.CHUNK)*WA.cols+Math.floor(P.x/t.CHUNK),cx=k%WA.cols,cy=(k/WA.cols)|0,c0=WA.chunks.get(k),want=pic(c0);WA.chunks.delete(k);WA.recycle(c0.cv);
  let stood=0;const si=WA.standIn;WA.standIn=function(...a){const r=si.apply(this,a);if(r)stood++;return r};
  try{WA.idleAt=performance.now();const a=performance.now();WA.draw(t.ctx,cam());const ms=performance.now()-a;
   const fine=t.paintRes(),quick=fine>1;ok(WA.live()&&!WA.chunks.has(k)&&(quick?WA.quick.has(k):WA.jobs.has(k))&&stood>0,'in play a chunk in view not painted yet is not painted whole in the frame: a stand-in drawn ('+stood+'), its job begun ('+(quick?'at the game\'s px first, the scene '+fine+' times finer':'at the scene\'s px')+'), the frame '+ms.toFixed(0)+' ms');
   const [X,Y]=WA.rect(cx,cy);let seen=0;WA.standing(X,Y,X+t.CHUNK-1,Y+t.CHUNK-1,()=>seen++,true);ok(!WA.chunks.has(k)&&seen===0,'the depth pass skips a chunk not painted yet in play (nothing of it stands in front: '+seen+' entries)');
   ok(WA.queue.length&&WA.queue[0][0]===cx&&WA.queue[0][1]===cy,'it is queued first ('+WA.queue.slice(0,3).map(q=>q.join(',')).join(' ')+')');
   ok(WA.need>0&&WA.need<=AP.most,'the deadlines ask a frame '+WA.need.toFixed(1)+' ms (at most '+AP.most+')');
   // (a frame's steps until it is painted: no step its whole painting; the chunk the same pixels as painted at once)
   // (the scene finer than a game px: painted at the game's px first (WorldArt.quickJob: the owner, 2026-12-02), then finer)
   let frames=0,long=0,first=null;const done=()=>WA.chunks.has(k)&&(WA.chunks.get(k).fine||1)>=fine;while(!WA.chunks.has(k)&&frames<3000){WA.idleAt=performance.now();const a=performance.now();WA.draw(t.ctx,cam());WA.idle(0);long=Math.max(long,performance.now()-a);frames++;if(!first&&WA.chunks.has(k))first={fine:WA.chunks.get(k).fine||1,at:frames}}
   //  (made finer after the land not painted yet round it, the stand-ins first: here in long slices)
   let more=0;while(quick&&!done()&&more<600){WA.idleAt=performance.now();WA.draw(t.ctx,cam());WA.step(100);more++}
   if(quick)ok(first&&first.fine===1&&done(),'it shows painted at the game\'s px first, after '+(first&&first.at)+' frames, made finer after the land round it ('+more+' slices of 100 ms)');
   const c1=WA.chunks.get(k);ok(c1&&frames>1,'painted a step at a time over '+frames+' frames, the longest '+long.toFixed(0)+' ms (its work '+(WA.est|0)+' ms a chunk)');
   ok(c1&&pic(c1)===want,'the chunk painted a step at a time is the one painted at once ('+(c1?pic(c1):'none')+' and '+want+')');
   const n=stood;WA.draw(t.ctx,cam());ok(stood===n,'painted, no stand-in drawn for it again');
   // A turn can suspend one chunk midway through a blur and advance another. Their scratch must belong to each job.
   const other=[...WA.chunks.values()].find(c=>c!==c1&&(c.fine||1)===(c1.fine||1));
   if(other){const expected=pic(other),a=WA.paintJob(cx,cy,c1.fine),b=WA.paintJob(other.cx,other.cy,other.fine);let ad=false,bd=false;
    while(!ad||!bd){for(let n=0;n<7&&!ad;n++)ad=a.gen.next().done;for(let n=0;n<11&&!bd;n++)bd=b.gen.next().done}
    ok(pic(a.rec)===want&&pic(b.rec)===expected,'interleaved chunks preserve their isolated pixels, including suspended blur passes')}
   else info('no second chunk at the same resolution for interleaving');
  }
  finally{WA.standIn=si}
  // ---- the deadlines: nearer a chunk not painted, more a frame
  {const c=cam(),far=k2=>{const [X,Y]=WA.rect(k2%WA.cols,(k2/WA.cols)|0);return Math.max(0,X-c.x-t.VW,c.x-X-t.CHUNK,Y-c.y-t.VH,c.y-Y-t.CHUNK)},most=AP.most;
   const ring=[];for(let y=0;y<WA.rows;y++)for(let x=0;x<WA.cols;x++){const q2=y*WA.cols+x;if(!WA.view.has(q2)&&far(q2)<t.CHUNK)ring.push(q2)}ring.sort((a,b)=>far(a)-far(b));
   if(!ring.length)info('no chunk round the view');else{const near=ring[0];WA.idleAt=-1e9;WA.chunk(near%WA.cols,(near/WA.cols)|0);const cN=WA.chunks.get(near);
    try{AP.most=1e9;WA.idleAt=performance.now();WA.vel=20;WA.chunks.delete(near);WA.draw(t.ctx,c);const nNear=WA.need;WA.chunks.set(near,cN);WA.vel=20;WA.draw(t.ctx,c);const nNone=WA.need;
     ok(nNear>nNone,'a chunk round the view not painted asks more of a frame ('+nNear.toFixed(1)+' ms, '+far(near)+' px off) than with it painted ('+nNone.toFixed(1)+')')}finally{AP.most=most}}}
  // ---- walking aslant, a px across one frame and a px down the next (the owner's phone, 2026-11-19): the heading eased over the
  //  frames (ART_PACE turn, lean) takes both ways at once, so the chunk past the view's far corner, ahead only when both are, is queued;
  //  by each frame's own step the way flipped between across and down each frame, the ring ahead and its jobs with it, none finished
  {const c=cam(),vc=[...WA.view].map(k=>[k%WA.cols,(k/WA.cols)|0]),kx=Math.max(...vc.map(q=>q[0]))+2,ky=Math.max(...vc.map(q=>q[1]))+2,K=ky*WA.cols+kx;
   if(kx>=WA.cols||ky>=WA.rows)info('the view by the map\'s edge: aslant not checked');else{const ck=WA.chunks.get(K);if(ck){WA.chunks.delete(K);WA.recycle(ck.cv)}WA.last=null;WA.hx=WA.hy=0;let seen=0;
    for(let i=0;i<24;i++){if(i&1)c.y++;else c.x++;WA.idleAt=performance.now();WA.draw(t.ctx,{x:c.x,y:c.y});WA.idle(0);if(WA.queue.some(q=>q[0]===kx&&q[1]===ky)||WA.jobs.has(K))seen++}
    ok(seen>=12,'walking aslant a px a frame, the chunk past the view\'s far corner is ahead ('+seen+' of 24 frames; heading '+WA.hx.toFixed(2)+', '+WA.hy.toFixed(2)+')')}}
  // ---- the ring ahead where the cap leaves little room, a phone's (the owner, 2026-12-19: "Can you make movement smooth and not look
  //  lagging?"): the chunks the view comes to next on its line of march are the ones queued; they were the farthest ahead, three on
  {const c=cam(),cap=Object.getOwnPropertyDescriptor(WA,'capNow');WA.last=null;WA.hx=WA.hy=0;
   try{for(let i=0;i<24;i++){c.x++;WA.idleAt=performance.now();WA.draw(t.ctx,{x:c.x,y:c.y});WA.idle(0)}
    const vc=[...WA.view].map(k=>[k%WA.cols,(k/WA.cols)|0]),c1=Math.max(...vc.map(q=>q[0])),rows=[...new Set(vc.map(q=>q[1]))];
    if(c1+3>=WA.cols)info('the view by the map\'s edge: the ring ahead not checked');else{
     Object.defineProperty(WA,'capNow',{get:()=>WA.view.size+rows.length,configurable:true});
     for(const r of rows)for(let x=c1+1;x<=c1+3;x++){const k=r*WA.cols+x,ck=WA.chunks.get(k);if(ck){WA.chunks.delete(k);WA.recycle(ck.cv)}}
     c.x++;WA.idleAt=performance.now();WA.draw(t.ctx,{x:c.x,y:c.y});const q=WA.queue.filter(([x,y])=>!WA.view.has(y*WA.cols+x));
     ok(q.length===rows.length&&q.every(p=>p[0]===c1+1&&rows.includes(p[1])),'walking east with room for '+rows.length+' chunks ahead: the next column on the way is queued ('+q.map(p=>p.join(',')).join(' ')+'; the view ends at column '+c1+')')}}
   finally{Object.defineProperty(WA,'capNow',cap)}}
  // ---- the start: the ring round the view painted in play
  {WA.invalidate();WA.liveOk=true;t.runGen(t.paintViewSteps());const x0=Math.round(t.clamp(P.x-t.VW/2,0,t.MW*t.TILE-t.VW)),y0=Math.round(t.clamp(P.y-t.VH/2,0,t.MH*t.TILE-t.VH)),C=t.CHUNK,
     c0=Math.floor(x0/C),r0=Math.floor(y0/C),c1=Math.floor((x0+t.VW-1)/C),r1=Math.floor((y0+t.VH-1)/C),nv=(c1-c0+1)*(r1-r0+1);let ring=0;
   for(let y=r0-1;y<=r1+1;y++)for(let x=c0-1;x<=c1+1;x++)if(x>=0&&y>=0&&x<WA.cols&&y<WA.rows&&!(x>=c0&&x<=c1&&y>=r0&&y<=r1)&&WA.chunks.has(y*WA.cols+x))ring++;
   ok(WA.chunks.size===nv+ring&&ring===Math.min(t.START_WARM.ring,Math.max(0,WA.capNow-nv)),'the start paints the view and the ring round it in play: '+nv+' in view, '+ring+' round it (ring '+t.START_WARM.ring+')')}
 }finally{WA.liveOk=live0;WA.idleAt=idle0;t.ART_WORKERS.on=workers0}
});
