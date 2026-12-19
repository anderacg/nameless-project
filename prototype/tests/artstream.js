"use strict";
// Busy frames must still finish missing land, without a synchronous whole-chunk paint or a different final picture.
Kit.suite(({ok,info})=>{const t=T,A=t.WorldArt,F=t.FrameBudget;window.requestAnimationFrame=()=>0;Kit.begin('soldier',1);Kit.clear();Kit.world();t.frame();
 const settings={live:A.liveOk,workers:t.ART_WORKERS.on,keep:t.ART_KEEP.on},cam={x:Math.floor(t.G.cam.x),y:Math.floor(t.G.cam.y)},key=Math.floor(t.P.y/t.CHUNK)*A.cols+Math.floor(t.P.x/t.CHUNK),cx=key%A.cols,cy=Math.floor(key/A.cols),cached=A.chunks.get(key);
 const hash=c=>{const pic=c.fcv||c.cv,d=pic.getContext('2d').getImageData(0,0,pic.width,pic.height).data;let h=2166136261;for(let i=0;i<d.length;i++)h=Math.imul(h^d[i],16777619);return h>>>0};
 try{
  t.ART_WORKERS.on=false;t.ART_KEEP.on=false;A.liveOk=true;
  let expected=hash(cached);if(cached.fine!==t.paintRes()){const j=A.paintJob(cx,cy,t.paintRes());t.runGen(j.gen);expected=hash(j.rec)}
  // (land in view not painted gets ART_PACE.must ms of an exhausted frame, never its whole painting; the scene finer than a game px,
  //  it is painted at the game's px first (WorldArt.quickJob: the owner, 2026-12-02), then finer)
  const fine=t.paintRes(),jobOf=()=>A.jobs.get(key)||A.quick.get(key);A.jobs.delete(key);A.quick.delete(key);A.chunks.delete(key);A.keepLive();F.begin(performance.now()-100,30);const d0=performance.now();A.draw(t.ctx,cam);const dms=performance.now()-d0;
  ok(!A.chunks.has(key)&&(jobOf()?.spent||0)<=t.ART_PACE.must+40,'an exhausted frame shows a placeholder and paints at most ART_PACE.must ('+t.ART_PACE.must+') ms of its land, never all of it ('+(jobOf()?.spent||0).toFixed(1)+' ms; the frame '+dms.toFixed(0)+' ms)');
  const s0=jobOf()?.spent||0,start=performance.now();F.begin(start,30);t.paintPriority();const job=jobOf();
  ok(job&&job.spent>s0&&!A.chunks.has(key),'priority painting advances missing terrain before the expensive frame');
  const spent=job?.spent||0;F.begin(performance.now()-100,30);let idle=0;F.run(performance.now()-100,30,[['late paint',ms=>{idle++;A.idle(ms)}]]);
  ok(!idle&&job.spent===spent,'an exhausted frame still starts no speculative background work');
  const done=()=>A.chunks.has(key)&&(A.chunks.get(key).fine||1)>=fine;let frames=1,max=0;while(!A.chunks.has(key)&&frames<3000){A.draw(t.ctx,cam);const now=performance.now();F.begin(now,30);t.paintPriority();max=Math.max(max,performance.now()-now);F.begin(performance.now()-100,30);F.run(performance.now()-100,30,[['late paint',ms=>A.idle(ms)]]);frames++;if(!(frames%400))Kit.progress('recovering visible terrain',{frames})}
  ok(A.chunks.has(key)&&frames>1,'missing land finishes across busy frames even when no after-render budget is available');
  //  (made finer after, as the frames' time allows: here in long slices)
  let more=0;while(!done()&&more<600){A.draw(t.ctx,cam);A.step(100);more++}
  ok(A.chunks.has(key)&&hash(A.chunks.get(key))===expected,'the recovered terrain matches the original painter pixel for pixel');
  info('Recovery: '+frames+' bounded slices; longest '+max.toFixed(1)+' ms');
  const queue=A.queue,step=A.step;let calls=0;A.step=()=>{calls++;return 0};A.queue=[[cx,cy]];
  try{A.prepare(0);A.prepare(4);ok(!calls,'completed terrain and zero budgets do not force additional priority painting')}finally{A.step=step;A.queue=queue}
  // A remembered area after a jump. The centre should win even after the live timer has expired.
  {const C=t.CHUNK,box={x:0,y:0,w:3*C,h:3*C},focus={x:C,y:C,w:C,h:C},centre=A.cols+1;
   let sync=0,blits=0,budget=0;
   const a=Object.assign(Object.create(A),{chunks:new Map(),jobs:new Map(),quick:new Map(),miss:new Map(),view:new Set(),
     idled:false,idleAt:-Infinity,chunk(){sync++;return {width:C,height:C}},standIn(){blits++},step(ms){budget=ms;return 0}});
   const fog=t.VIEW_SEEN.on,w=t.VW,h=t.VH;
   try{
    t.VIEW_SEEN.on=false;F.begin(performance.now()-100,30);a.stream3D(box,focus);
    const first=a.queue[0],when=a.miss.get(centre);
    ok(a.view.size===9&&first[0]===1&&first[1]===1&&a.miss.size===9&&budget===t.ART_PACE.must&&
      !sync&&!blits&&t.VW===w&&t.VH===h,'a 3D jump streams the centre first within the visible budget, with no synchronous paint or canvas draw');
    a.chunks.set(0,{fine:2});a.stream3D(box,focus);
    ok(when!==undefined&&a.miss.get(centre)===when&&!a.miss.has(0)&&!sync&&!blits,'3D streaming retains the worker timeout and skips drawing cached terrain');
    // (the 3D view's rules read where the camera looks, not its padded box (the owner, 2026-12-19: "Can you make movement smooth and
    //  not look lagging?"): the land on the screen painted, a chunk of the box round it still missing took ART_PACE.must ms of every
    //  frame's drawing; it gets what its deadline asks, the frame's time or not (the owner, 2026-12-02), and is painted once, fine,
    //  with no quick first paint)
    {const AP=t.ART_PACE,side=2,pr=window.paintRes;a.chunks.set(centre,{fine:9});a.spared=0;budget=-1;a.stream3D(box,focus);
     ok(!a.hole&&budget===Math.min(AP.ahead,a.need)&&budget<AP.must&&a.need>0&&a.miss.size===7,'land missing only round the 3D screen, a frame with no time left: no forced slice, what its deadline asks ('+budget.toFixed(1)+' ms, '+AP.must+' forced before)');
     try{window.paintRes=()=>2;ok(a.quickOk(centre)&&!a.quickOk(side),'and no quick first paint for it: that is for land on the screen')}finally{window.paintRes=pr}
     a.chunks.delete(centre)}
    a.stream3D(focus,focus);
    ok(a.miss.size===1&&a.view.size===1&&a.view.has(centre),'the new view retires old misses');
    a.stream3D({...box,x:-4*C},focus);
    ok(!a.queue.length&&!a.view.size&&!a.miss.size,'a jump beyond the map leaves no stale view or work queue')
   }finally{t.VIEW_SEEN.on=fog;F.end()}
  }
  ok(t.worldPaintActive(),'travel keeps the world painter active');t.G.mode='esc';t.G.esc={mode:'world'};ok(t.worldPaintActive(),'the world pause menu keeps its painter alive');t.G.mode='world';t.G.esc=null;
  t.SEAMLESS.on=true;const band=t.asParty({kind:'bandits',troops:['militia'],x:t.P.x+25,y:t.P.y,cool:0});t.bandits.push(band);t.startEncounter({kind:'party',ref:band,list:band.troops.slice(),mine:true});
  ok(t.B?.world&&t.worldPaintActive(),'world combat keeps streaming terrain instead of reverting to synchronous painting');
  t.G.mode='esc';t.G.esc={mode:'battle'};ok(t.worldPaintActive(),'paused world combat also keeps the painter alive');t.G.mode='town';ok(!t.worldPaintActive(),'a window over the map does not consume world terrain priority');t.G.mode='battle';t.G.esc=null;
  ok(!ERR.length,'busy-frame terrain streaming produces no runtime errors');
 }finally{F.end();A.liveOk=settings.live;t.ART_WORKERS.on=settings.workers;t.ART_KEEP.on=settings.keep}
});
