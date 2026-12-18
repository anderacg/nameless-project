'use strict';
// Elapsed time, mode changes and exhausted background deadlines are independent of machine speed.
Kit.suite(({ok})=>{
 const t=T,F=t.FrameTime,B=t.FrameBudget,now0=performance.now;
 try{
  for(const fps of [60,30,20,10,5]){F.reset();let elapsed=0,max=0;
   for(let i=0;i<fps;i++)F.advance(1/fps,dt=>{elapsed+=dt;max=Math.max(max,dt)});
   ok(Math.abs(elapsed-1)<1e-8&&max<=t.FRAME_TIME.step,'at '+fps+' FPS one real second advances one simulation second, in bounded steps');
  }
  let calls=0,total=0;F.advance(12,dt=>{calls++;total+=dt});
  ok(calls===5&&Math.abs(total-.25)<1e-8,'a long stall catches up at most 250 ms, without an unbounded update loop');
  // (a battle's frame: one step, however long the frame before took (the owner, 2026-11-29: "Can you also optimize the battle? It
  //  still seems to be lag"): a slow frame ran the battle up to five times to make its time up, and so took longer still)
  {const M=t.FRAME_TIME;F.reset();let n=0,sum=0,most=0;for(let i=0;i<10;i++)F.advance(.1,dt=>{n++;sum+=dt;most=Math.max(most,dt)},F.most(true));
   ok(F.most(true)===M.battle&&F.most(false)===M.catchup&&M.battle===M.step&&n===10&&most<=M.step+1e-9&&Math.abs(sum-.5)<1e-8,'in a battle a frame is one step: at 10 frames a second, '+n+' steps in 10 frames, the battle at '+Math.round(sum*100)+'% of its speed, never run twice in a frame');
   F.reset();n=0;sum=0;for(let i=0;i<30;i++)F.advance(1/30,dt=>{n++;sum+=dt},F.most(true));ok(n===30&&Math.abs(sum-1)<1e-8,'at 30 frames a second it loses no time: '+n+' steps, one second');F.reset();
   ok(/FrameTime\.most\(/.test(String(t.loop))&&/advance\(dt,stepSimulation,most,FrameTime\.step\(/.test(String(t.loop)),'the game\'s loop asks for it')}
  // (the map's frame: a slow frame's time in one longer step, not several of the usual (the owner, 2026-12-15: "Can you optimize the game,
  //  what cause the lag?": at 10 frames a second the world's step, a third of the frame, ran twice); never more of the world's time
  //  in a step than Travel fast's own takes, so at Travel fast the usual step)
  {const M=t.FRAME_TIME,S=s=>F.step(true,s),run=(el,k,st)=>{F.reset();let n=0,sum=0,most=0;for(let i=0;i<k;i++)F.advance(el,dt=>{n++;sum+=dt;most=Math.max(most,dt)},F.most(false),st);F.reset();return {n,sum,most}};
   ok(F.step(false)===M.step&&F.step(false,4)===M.step&&S(1)===M.map&&S(2)===M.map&&S(4)===M.map&&S(t.TRAVEL_FAST)===M.step&&M.map*4<=M.step*t.TRAVEL_FAST+1e-9,'the map\'s longest step: '+M.map+' s at 1x, 2x and 4x, the usual '+M.step+' s at Travel fast and off the map');
   const a=run(.1,10,S(1)),b=run(1/30,30,S(1)),c=run(.2,5,S(1)),d=run(.1,10,S(t.TRAVEL_FAST));
   ok(a.n===10&&Math.abs(a.sum-1)<1e-8&&a.most<=M.map+1e-9,'on the map at 10 frames a second a frame is one step, no time lost: '+a.n+' steps in 10 frames (were 20), '+a.sum.toFixed(2)+' s');
   ok(b.n===30&&b.most<=M.step+1e-9&&Math.abs(b.sum-1)<1e-8,'at 30 frames a second it steps as before: '+b.n+' steps of '+(b.most*1000).toFixed(1)+' ms');
   ok(c.n===10&&Math.abs(c.sum-1)<1e-8,'at 5 frames a second two steps a frame (were four)');
   ok(d.n===20&&d.most<=M.step+1e-9&&Math.abs(d.sum-1)<1e-8,'at Travel fast as before: '+d.n+' steps of '+M.step+' s at 10 frames a second')}
  calls=0;F.advance(.2,()=>{calls++;return false});
  ok(calls===1&&F.pending===0,'an opened page or battle discards the remainder of the old mode’s catch-up');
  F.pending=.1;F.reset();ok(F.pending===0,'resuming a hidden tab resets outstanding time');
  let now=40;performance.now=()=>now;const tasks=[];
  B.run(0,30,[['one',()=>tasks.push('one')]]);
  ok(!tasks.length,'no background task starts after the frame deadline');
  now=0;B.run(0,60,[['one',ms=>{tasks.push(ms);now=20}],['two',()=>tasks.push('late')]]);
  ok(tasks.length===1&&tasks[0]===4,'one task’s elapsed work is charged before deciding whether another may start');
  tasks.length=0;now=12;B.run(0,60,[['one',ms=>tasks.push(ms)]]);
  ok(tasks.length===1&&tasks[0]>0&&tasks[0]<4,'the last task gets only the remaining budget');
  now=0;B.begin(0,60);now=20;ok(B.left()===0,'visible terrain shares the frame deadline, including time spent drawing');B.end();
  ok(B.left()===Infinity,'direct test and wiki draws keep their explicit budgets outside the game loop');
  const WA=t.WorldArt,step=WA.step;let paints=0;
  try{WA.step=()=>{paints++;return 0};WA.idle(0);ok(!paints,'zero spare time never forces a terrain paint slice')}
  finally{WA.step=step}
  // (frames run late, the missing land round the view gets a short slice; on the screen, its whole one: the owner's phone, 2026-12-18)
  {const L=t.FRAME_TIME.late,o0=B.over;let n1=0,n2=0;
   for(let i=0;i<40;i++){now=0;B.begin(0,60);now=20;B.end()}const late=B.late();for(let i=0;i<40;i++){now=0;B.begin(0,60);now=12;B.end()}const fine=!B.late();
   B.over=o0;ok(late&&fine,'frames past their time count late ('+late+'), in time not ('+fine+')');
   const q=WA.queue,v=WA.view,f=WA.focus,ch=WA.chunks,lo=WA.liveOk,cols=WA.cols,got=[];
   try{WA.step=ms=>{got.push(ms);return 0};WA.liveOk=true;WA.chunks=new Map();WA.queue=[[2,2]];WA.view=new Set([2*cols+2]);const C=t.CHUNK;
    WA.focus={x:2*C,y:2*C,w:C,h:C};WA.prepare(4,true);WA.focus={x:9*C,y:9*C,w:C,h:C};WA.prepare(4,true);WA.prepare(4,false);WA.view=new Set();WA.focus=null;WA.prepare(4,true);
    ok(got.join()===[4,L.task,4,L.task].join(),'missing land: where you look its whole slice late or not, round the view '+L.task+' ms late ('+got.join(', ')+' ms)')}
   finally{WA.step=step;WA.queue=q;WA.view=v;WA.focus=f;WA.chunks=ch;WA.liveOk=lo}}
 }finally{performance.now=now0;F.reset();B.end()}
 // Evened time (core/time.js Time.even; doc/TIME_SPEED_DESIGN.md §3.3; the owner, 2026-11-28: on): a frame's time as whole beats of the
 // screen, averaged over the last frames; the steady rate (Time.work, Time.fps): 30 held while 60 cannot be.
 {const X=t.Time,E=t.TIME.even,S=t.TIME.steady,beat0=X.beat,fps0=t.RENDER.fps,hold0=t.RENDER.hold;
  try{X.beat=1/60;X.reset();const b=1/60;let sum=0,real=0,lo=1,hi=0;
   // (a steady 60 read with a few ms of noise either way: every frame the same step)
   for(let i=0;i<120;i++){const el=b+(((i*37)%7)-3)*.0008,d=X.even(el);real+=el;sum+=d;lo=Math.min(lo,d);hi=Math.max(hi,d)}
   ok(hi-lo<1e-9&&Math.abs(lo-b)<1e-9,'a steady 60 with the clock\'s noise in it: every frame given the same step ('+(lo*1000).toFixed(2)+' ms)');
   ok(Math.abs(sum-real)<=b/2+1e-9,'no time lost or made: '+(sum*1000).toFixed(1)+' ms given for '+(real*1000).toFixed(1)+' passed');
   // (one late frame in a steady 30: a little further for a few frames, not far in one)
   X.reset();const seq=[2,2,2,2,3,2,2,2,2,2].map(n=>n*b),out=seq.map(v=>X.even(v)),top=Math.max(...out),tot=out.reduce((a,v)=>a+v,0);
   ok(top<3*b-1e-9&&top<=2*b+b/E.n+1e-9&&out.filter(v=>v>2*b+1e-9).length===E.n,'one late frame at 30: its extra beat spread over '+E.n+' frames ('+out.slice(3,9).map(v=>(v*1000).toFixed(1)).join(', ')+' ms)');
   ok(Math.abs(tot-seq.reduce((a,v)=>a+v,0))<1e-9,'and all of it given by the time they have passed');
   // (a stall: the picture stood still, nothing to even)
   X.reset();X.even(2*b);const st=X.even(12*b),after=X.even(2*b);ok(Math.abs(st-12*b)<1e-9&&Math.abs(after-2*b)<1e-9,'a stall of more than '+E.trust+' beats is passed whole, the frames after it as they are');
   E.on=false;ok(X.even(.0213)===.0213,'off: the clock\'s reading as it is');E.on=true;
   // (the screen's beat: the median of the gaps between the frames the browser gives)
   X.gap.length=0;X.last=0;for(let i=1;i<=20;i++)X.tick(i*1000/120+(i%3?0:.4));ok(Math.abs(X.beat-1/120)<.0005,'the screen\'s beat measured from the frames it gives: '+(X.beat*1000).toFixed(2)+' ms on a 120 Hz screen');
   // (the steady rate)
   X.beat=1/60;X.retry();X.wait=S.back;t.RENDER.fps=60;t.RENDER.hold=true;for(let i=0;i<S.frames-1;i++)X.work(16);ok(X.fps()===60,'a few heavy frames: still 60');
   const free=X.note();for(let i=0;i<2;i++)X.work(16);ok(X.fps()===30&&X.hold===30,'frames that keep taking over '+S.slow+' of a 60th of a second: held at 30');
   ok(free===null&&/^held at 30 for \d+ s: a frame's work ran over 15\.0 ms; 60 again when under 11\.7 ms for 150 frames \(0 so far\)$/.test(X.note()),'and the frame timings told of it, nothing while not held ("'+X.note()+'")');
   for(let i=0;i<S.back-1;i++)X.work(8);ok(X.fps()===30,'still held while it has not been light for long');
   for(let i=0;i<12;i++)X.work(8);ok(X.fps()===60,'its average light for '+S.back+' frames: back to 60');
   // (Adaptive's way back, the owner's phone, 2026-12-18: 11 ms a frame held at 30 for good; a 60 lost again at once waited out longer)
   const heavy=()=>{for(let i=0;i<=S.frames;i++)X.work(16)},light=(n,ms=8)=>{for(let i=0;i<n;i++)X.work(ms);return X.fps()};
   heavy();const lost=X.fps()===30&&X.wait===S.back*S.grow,told=/for 450 frames/.test(X.note());
   ok(lost&&told&&light(S.back*S.grow-1)===30&&light(12)===60,'60 lost again within '+S.prove+' s of being given back: the next waits '+S.grow+' times as long ('+S.back*S.grow+' frames)');
   X.retry();X.wait=S.back;heavy();light(100);X.work(20);ok(X.fps()===30&&light(70)===60,'one late frame among light ones does not start the count again (the work\'s running average)');
   X.retry();X.wait=S.back;heavy();ok(light(S.back-1,11)===30&&light(25,11)===60,'11 ms a frame, held: back to 60 (under '+S.fast+' of a 60th)');
   X.retry();X.wait=S.back;heavy();ok(light(S.back*2,13)===30,'13 ms a frame: still held');
   X.hold=30;X.under=7;X.retry();ok(X.fps()===60&&!X.under,'the work made lighter (the 3D view a step down): 60 tried again');
   t.RENDER.hold=false;heavy();heavy();ok(X.fps()===60&&!X.hold,'Frame rate 60 FPS, not Adaptive: nothing held however heavy');t.RENDER.hold=true;
   t.RENDER.fps=30;X.work(40);ok(X.fps()===30&&!X.hold,'a rate of 30 chosen in Settings is its own: nothing held')}
  finally{X.beat=beat0;X.reset();X.retry();X.wait=S.back;X.gap.length=0;t.RENDER.fps=fps0;t.RENDER.hold=hold0}}
});
