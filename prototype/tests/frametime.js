'use strict';
// Elapsed time, mode changes and exhausted background deadlines are independent of machine speed.
Kit.suite(({ok})=>{
 const t=T,F=t.FrameTime,B=t.FrameBudget,now0=performance.now,over0=B.over,work0=B.work,ran0=B.ran;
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
  {const M=t.FRAME_TIME,S=s=>F.step(true,s),run=(el,k,st)=>{F.reset();let n=0,sum=0,most=0;for(let i=0;i<k;i++)F.advance(el,dt=>{n++;sum+=dt;most=Math.max(most,dt)},F.most(false),st,F.steps(true));F.reset();return {n,sum,most}};
   ok(F.step(false)===M.step&&F.step(false,4)===M.step&&S(1)===M.map&&S(2)===M.map&&S(4)===M.map&&S(t.TRAVEL_FAST)===M.step&&M.map*4<=M.step*t.TRAVEL_FAST+1e-9,'the map\'s longest step: '+M.map+' s at 1x, 2x and 4x, the usual '+M.step+' s at Travel fast and off the map');
   const a=run(.1,10,S(1)),b=run(1/30,30,S(1)),c=run(.2,5,S(1)),d=run(.1,10,S(t.TRAVEL_FAST));
   ok(a.n===10&&Math.abs(a.sum-1)<1e-8&&a.most<=M.map+1e-9,'on the map at 10 frames a second a frame is one step, no time lost: '+a.n+' steps in 10 frames (were 20), '+a.sum.toFixed(2)+' s');
   ok(b.n===30&&b.most<=M.step+1e-9&&Math.abs(b.sum-1)<1e-8,'at 30 frames a second it steps as before: '+b.n+' steps of '+(b.most*1000).toFixed(1)+' ms');
   // (one step a frame (the owner, 2026-12-19: "Can you make movement smooth and not look lagging?"): a stall's time was made up at
   //  once, three steps in the frame after it and five at Travel fast, and that frame came late in its turn; what a stall leaves
   //  over is kept and made up a step a frame, and frames that stay longer than a step slow the map, as a battle's do)
   ok(M.steps===1&&F.steps(true)===1&&F.steps(false)===Infinity&&/FrameTime\.steps\(G\.mode==='world'\)/.test(String(t.loop)),'the map takes one step a frame, and the game\'s loop asks for it');
   ok(c.n===5&&Math.abs(c.sum-.5)<1e-8,'at 5 frames a second one step a frame, the map at half its speed ('+c.n+' steps in 5 frames, were two a frame)');
   ok(d.n===10&&d.most<=M.step+1e-9&&Math.abs(d.sum-.5)<1e-8,'at Travel fast one step of '+M.step+' s a frame: at 10 frames a second '+d.n+' steps in 10 frames (were 20)');
   const stall=(st,sp)=>{F.reset();const per=[];let sum=0,real=0;for(const el of [...Array(20).fill(1/60),st,...Array(20).fill(1/60)]){let n=0;real+=el;F.advance(el,dt=>{n++;sum+=dt},F.most(false),S(sp),F.steps(true));per.push(n)}const left=F.pending;F.reset();return {most:Math.max(...per),sum,real,left}};
   const s1=stall(.25,1),s8=stall(.25,t.TRAVEL_FAST),burst=(()=>{F.reset();let n=0;F.advance(.25,()=>{n++},F.most(false),S(t.TRAVEL_FAST));F.reset();return n})();
   ok(s1.most===1&&Math.abs(s1.sum-s1.real)<1e-8&&s1.left<1e-9,'a stall of 250 ms among frames at 60: never two steps in a frame, and all its time made up in the frames after ('+s1.sum.toFixed(3)+' of '+s1.real.toFixed(3)+' s)');
   ok(s8.most===1&&Math.abs(s8.sum-s8.real)<1e-8&&burst===5,'the same at Travel fast, where the frame after it took '+burst+' steps: one a frame, no time lost ('+s8.sum.toFixed(3)+' of '+s8.real.toFixed(3)+' s)')}
  calls=0;F.advance(.2,()=>{calls++;return false});
  ok(calls===1&&F.pending===0,'an opened page or battle discards the remainder of the old mode’s catch-up');
  F.pending=.1;F.reset();ok(F.pending===0,'resuming a hidden tab resets outstanding time');
  let now=40;performance.now=()=>now;const tasks=[],M=t.FRAME_TIME;B.over=0;B.ran=new Map();
  B.run(0,30,[['one',()=>tasks.push('one')]]);
  ok(!tasks.length,'no background task starts after the frame deadline');
  now=0;B.run(0,60,[['one',ms=>{tasks.push(ms);now=20}],['two',()=>tasks.push('late')]]);
  ok(tasks.length===1&&tasks[0]===4,'one task’s elapsed work is charged before deciding whether another may start');
  tasks.length=0;now=9;B.run(0,60,[['one',ms=>tasks.push(ms)]]);
  ok(tasks.length===1&&tasks[0]>0&&tasks[0]<4,'the last task gets only the remaining budget');
  // (the browser's own share of a frame, and spare-time work that never gets a frame: FRAME_TIME reserve, least, starve; the owner,
  //  2026-12-19: "Can you make movement smooth and not look lagging?")
  ok(M.reserve>=4&&Math.abs(tasks[0]-(1000/60-M.reserve-9))<1e-9,'spare-time work ends '+M.reserve+' ms before the frame\'s time is up, the browser\'s share (was 2)');
  tasks.length=0;now=1000/60-M.reserve-M.least/2;B.run(0,60,[['one',ms=>tasks.push(ms)]]);ok(!tasks.length,'and none starts with less than '+M.least+' ms left');
  {const two=[['one',ms=>tasks.push('one '+ms)],['two',ms=>tasks.push('two '+ms)]],S=M.starve;
   now=9+S.after-1;B.run(now-30,60,two);const early=tasks.length;now=20+S.after;B.run(now-30,60,two);const first=tasks.join();B.run(now-30,60,two);B.run(now-30,60,two);
   ok(!early&&first==='one '+S.task&&tasks.join()==='one '+S.task+',two '+S.task,'work that gets no frame, every frame past its time: a task not run for '+S.after+' ms gets '+S.task+' ms, one task a frame ('+tasks.join('; ')+')');
   tasks.length=0;now+=S.after-1;B.run(now-30,60,two);const quiet=!tasks.length;now+=1;B.run(now-30,60,two);ok(quiet&&tasks.join()==='one '+S.task,'and again '+S.after+' ms on, not before')}
  now=0;B.begin(0,60);now=20;ok(B.left()===0,'visible terrain shares the frame deadline, including time spent drawing');B.end();
  ok(B.left()===Infinity,'direct test and wiki draws keep their explicit budgets outside the game loop');
  const WA=t.WorldArt,step=WA.step;let paints=0;
  try{WA.step=()=>{paints++;return 0};WA.idle(0);ok(!paints,'zero spare time never forces a terrain paint slice')}
  finally{WA.step=step}
  // (late frames: by the screen's beats, or their work past their time less the browser's share; as many seen as forgotten; then
  //  spare() none, while spare-time work after the draw goes by the frame's own time)
  {const b=1/60,frames=(n,work,gap,beat,fps=60)=>{for(let i=0;i<n;i++){now=0;B.begin(0,fps,gap,beat);now=work;B.worked(work);B.end()}return B.late()},fresh=()=>{B.over=0;B.work=0};
   fresh();const onTime=frames(40,8,1000/60,b);fresh();const cameLate=frames(40,8,2000/60,b);fresh();const heavy=frames(40,1000/60-M.reserve+1,1000/60,b);
   ok(!onTime&&cameLate&&heavy,'frames in time with light work are not late ('+!onTime+'); late when they come two beats apart on a screen of 60 ('+cameLate+') or their work runs past '+(1000/60-M.reserve).toFixed(1)+' ms ('+heavy+')');
   fresh();const saving=frames(40,8,2000/60,2*b),held=(fresh(),frames(40,20,2000/60,b,30));
   ok(!saving&&!held,'not late: a screen whose own beat is a 30th (a phone saving power), 60 asked; 30 asked on a screen of 60');
   fresh();frames(40,8,2000/60,b);const still=frames(5,8,1000/60,b),gone=!frames(5,8,1000/60,b);ok(still&&gone,'late while most of the last frames were: still late 5 frames in time after, not 10 after');
   // (one late frame now and then (a desktop at 60 that drops one) leaves the frames in time: a count slow to forget kept all spare-time
   //  work off while one frame in 20 was late, but the starved's)
   fresh();for(let i=0;i<10;i++){frames(14,8,1000/60,b);frames(1,8,2000/60,b)}const odd=B.late();frames(1,8,1000/60,b);now=0;B.begin(0,60,1000/60,b);now=8;tasks.length=0;B.run(0,60,[['four',ms=>tasks.push(ms)]]);B.end();
   ok(!odd&&tasks.length===1&&Math.abs(tasks[0]-(1000/60-M.reserve-8))<1e-9,'one frame in 15 late: the frames are not late, and a frame in time runs its spare-time work ('+tasks.map(v=>v.toFixed(1)).join()+' ms)');
   fresh();frames(60,8,1000/60,b);now=0;B.begin(0,60);const sp=B.spare();B.pay(3);now=11;B.worked(11);const w=B.work;B.end();
   ok(Math.abs(sp-(1000/60-M.reserve-8))<.1&&Math.abs(w-8)<.1&&B.spare()===Infinity,'a frame\'s spare time: its time less the browser\'s share and its own work, the painter\'s part left out of that ('+sp.toFixed(1)+' ms of work '+w.toFixed(1)+'); outside the loop, no limit');
   fresh();frames(40,8,2000/60,b);now=0;B.begin(0,60);tasks.length=0;const none=B.spare();B.run(0,60,[['three',ms=>tasks.push(ms)]]);B.end();ok(B.late()&&none===0&&tasks.join()===String(M.task),'while the frames come late: no spare time for the painter in the draw, but spare-time work after it by the frame\'s own time ('+tasks.join()+' ms)');
   // (the painter's one allowance a frame: gfx/worldart.js WorldArt.allow, prepare)
   fresh();const q=WA.queue,v=WA.view,f=WA.focus,ch=WA.chunks,lo=WA.liveOk,h0=WA.hole,n0=WA.need,sp0=WA.spared,AP=t.ART_PACE,a0=AP.ahead,cols=WA.cols,got=[];
   try{WA.step=ms=>{got.push(ms);return 3};WA.liveOk=true;WA.chunks=new Map();WA.queue=[[2,2]];WA.view=new Set([2*cols+2]);WA.focus=null;AP.ahead=AP.lead;WA.need=9;WA.spared=0;
    now=1000;B.begin(1000,60);WA.hole=false;WA.prepare(4);const ring=got.length;WA.hole=true;WA.prepare(4);const paid=B.paid;now=1020;const more=WA.allow();
    ok(!ring&&got.join()==='4'&&paid===3&&more===AP.must-3,'before the step only land missing on the screen is painted ('+got.join()+' ms asked, none for the land round the view), and the draw then gives it the rest of '+AP.must+' ms, not '+AP.must+' more ('+more+')');
    WA.chunks.set(2*cols+2,{});got.length=0;WA.prepare(4);ok(!got.length,'none once it is painted');WA.chunks.clear();
    WA.hole=false;B.end();now=2000;B.begin(2000,60);const a=WA.allow();WA.spared=4;const b2=WA.allow();WA.spared=0;B.pay(1.5);const c=WA.allow();
    ok(a===AP.lead&&b2===AP.lead-4&&c===AP.lead-1.5,'the land ahead by its deadlines: '+a+' ms of a frame, less what spare time gave it after the last draw ('+b2+'), less what it has had of this frame ('+c+')');
    B.end();now=3000;B.begin(3000,60);now=3020;const busy=WA.allow();
    ok(B.left()===0&&busy===AP.lead,'a frame whose step has used its time still gives the land ahead what its deadlines ask, the frame\'s time or not (the owner, 2026-12-02: '+busy+' ms)');
    B.end();B.work=0;now=4000;B.begin(4000,60);WA.need=0;const coarse=WA.allow(true),clean=WA.allow(false);B.work=20;const full=WA.allow(true);
    ok(coarse===M.task&&clean===0&&full===0,'land in view still coarse: '+coarse+' ms of a frame with time over, none of one whose own work fills it ('+full+')')}
   finally{WA.step=step;WA.queue=q;WA.view=v;WA.focus=f;WA.chunks=ch;WA.liveOk=lo;WA.hole=h0;WA.need=n0;WA.spared=sp0;AP.ahead=a0;B.end()}}
 }finally{performance.now=now0;F.reset();B.end();B.over=over0;B.work=work0;B.ran=ran0}
 // Evened time (core/time.js Time.even; doc/TIME_SPEED_DESIGN.md §3.3; the owner, 2026-11-28: on): a frame's time as whole beats of the
 // screen, averaged over the last frames; the steady rate (Time.work, Time.fps): 30 held while 60 cannot be.
 {const X=t.Time,E=t.TIME.even,S=t.TIME.steady,beat0=X.beat,grid0=X.grid,fps0=t.RENDER.fps,hold0=t.RENDER.hold;
  try{X.beat=1/60;X.grid=true;X.reset();const b=1/60;let sum=0,real=0,lo=1,hi=0;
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
   // (the screen's beat: read off the gaps between the frames the browser gives)
   X.gap.length=0;X.last=0;for(let i=1;i<=20;i++)X.tick(i*1000/120+(i%3?0:.4));ok(Math.abs(X.beat-1/120)<.0005,'the screen\'s beat measured from the frames it gives: '+(X.beat*1000).toFixed(2)+' ms on a 120 Hz screen');
   /* (the beat is the screen's own and no time is lost or made (the owner, 2026-12-19: "Can you make movement smooth and not look
      lagging?"): the beat was the median gap and a frame was given a whole beat at least, so a phone giving 35 frames a second of 60
      asked, most of its gaps two beats, ran the world up to 17% fast. drive: the frames as the loop takes them (main.js loop: tick
      each one the browser gives, skip one too soon for the rate asked, even the rest), made up: a screen of hz, a frame's work
      running over late(i) more of its beats, each time read jit ms either way and to clock ms, a stall of stall ms half way: what
      each frame was given against the time it took) */
   {const lcg=seed=>()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296,e=.05;
    const drive=({hz,fps=60,late=()=>0,jit=0,clock=0,stall=0,secs=3})=>{X.gap.length=0;X.last=0;X.beat=1/60;X.grid=true;X.reset();X.retry();t.RENDER.fps=fps;
     const beat=1000/hz,r=lcg(7),F=[];let at=1000,last=at,busy=0,i=0,stalled=!stall;X.tick(at);
     while(at<1000+secs*1000){at+=beat;if(at<busy-1e-6)continue;let now=at+(r()*2-1)*jit;if(clock)now=Math.round(now/clock)*clock;X.tick(now);if(now-last<650/X.fps())continue;
      F.push({real:now-last,given:X.even(Math.min(.25,(now-last)/1000))*1000});last=now;let over=late(i++,r);if(!stalled&&at>1000+secs*500){over=Math.ceil(stall/beat)-1;stalled=true}busy=at+(over+.5)*beat}
     const sum=(k,A=F)=>A.reduce((a,f)=>a+f[k],0),G=F.map(f=>f.given),err=F.map(f=>Math.abs(f.given-f.real)).sort((a,b)=>a-b);
     return{F,pace:sum('given')/sum('real'),off:Math.abs(sum('given')-sum('real')),lo:Math.min(...G),hi:Math.max(...G),b:beat,read:X.beat*1000,med:err[err.length>>1],max:err[err.length-1],
      txt(){return 'given '+(this.pace*100).toFixed(1)+'% of the time passed, '+this.lo.toFixed(1)+' to '+this.hi.toFixed(1)+' ms a frame, off the frame\'s own time by '+this.med.toFixed(1)+' ms (median) and '+this.max.toFixed(1)+' at most; the beat read '+this.read.toFixed(2)+' ms'}}},
     near=(v,w,d=e)=>Math.abs(v-w)<=d,right=r=>near(r.pace,1,.01),all=(r,w,d=e,from=0)=>r.F.slice(from).every(f=>near(f.given,w,d)),within=(r,lo,hi)=>r.lo>=lo-e&&r.hi<=hi+e,two=(i,r)=>r()<.71?1:0;
    let r=drive({hz:60});ok(right(r)&&all(r,r.b),'a screen of 60, every frame in time: each given its beat ('+r.txt()+')');
    r=drive({hz:60,late:i=>i%2});ok(right(r)&&within(r,r.b,2*r.b)&&near(r.read,r.b),'frames by turns one beat and two: no time made, none given under a beat or over two ('+r.txt()+')');
    r=drive({hz:60,late:two});ok(right(r)&&within(r,r.b,2*r.b)&&near(r.read,r.b),'most frames two beats, as a phone giving 35 a second of 60 asked: the beat still the screen\'s, no time made ('+r.txt()+')');
    r=drive({hz:60,late:(i,r)=>r()<.9?1:0});ok(right(r)&&within(r,r.b,2*r.b+2),'nine frames in ten two beats ('+r.txt()+')');
    r=drive({hz:60,late:()=>1});ok(right(r)&&within(r,r.b,2*r.b)&&all(r,2*r.b,e,10),'every frame two beats, the screen\'s beat not to be seen: each given the two ('+r.txt()+')');
    r=drive({hz:60,fps:30});ok(right(r)&&all(r,2*r.b)&&near(r.read,r.b),'30 held on a screen of 60, every other frame skipped: each given two beats ('+r.txt()+')');
    r=drive({hz:120});ok(right(r)&&all(r,2*r.b)&&near(r.read,r.b),'a screen of 120, 60 asked: each given two of its beats ('+r.txt()+')');
    r=drive({hz:90});ok(right(r)&&all(r,r.b,e,30)&&r.hi<=1000/60+e,'a screen of 90: each given its beat once the beat is known, a 60th at most before ('+r.txt()+')');
    r=drive({hz:60,jit:1.5});ok(right(r)&&all(r,r.b,.5),'each time read up to 1.5 ms off: every frame still within half a ms of the beat ('+r.txt()+')');
    r=drive({hz:60,late:two,jit:1.5});ok(right(r)&&within(r,r.b-.5,2*r.b+2),'the same with most frames two beats ('+r.txt()+')');
    r=drive({hz:60,clock:1,secs:10});ok(right(r)&&all(r,r.b)&&near(r.read,r.b),'a clock in whole ms (gaps of 16 and 17): the beat read true, each frame given it ('+r.txt()+')');
    r=drive({hz:60,stall:120});{const big=r.F.filter(f=>f.given>E.trust*r.b+e);ok(r.off<=r.b&&big.length===1&&near(big[0].given,big[0].real)&&r.F.every(f=>f===big[0]||near(f.given,r.b)),'one stall of 120 ms: passed whole in its frame ('+(big[0]&&big[0].given.toFixed(1))+' ms), the frames round it as they are, no time lost ('+r.txt()+')')}
    r=drive({hz:60,late:two,stall:120});ok(right(r)&&r.F.filter(f=>f.given>2*r.b+e).length===1,'the same with most frames two beats ('+r.txt()+')');
    r=drive({hz:60,late:two,secs:1});ok(r.off<=2.5*r.b&&within(r,r.b,2*r.b),'the first second, few gaps known: within two and a half beats of the time passed ('+r.txt()+')');
    r=drive({hz:120,secs:1});ok(r.off<=r.b&&all(r,2*r.b),'and on a screen of 120 ('+r.txt()+')');
    // (one odd short gap is no beat; gaps on no grid, or a beat no screen has: the clock's reading, still averaged)
    X.gap.length=0;X.last=0;X.beat=1/60;X.grid=true;let at=0;for(let i=0;i<40;i++)X.tick(at+=i===20?4:1000/60);ok(X.grid&&near(X.beat*1000,1000/60),'one odd short gap among steady ones is no beat ('+(X.beat*1000).toFixed(2)+' ms)');
    X.gap.length=0;X.last=0;at=0;for(let i=0;i<30;i++)X.tick(at+=17+(i*5)%13);X.reset();const loose=[.021,.021,.021].map(v=>X.even(v));ok(!X.grid&&loose.every(v=>Math.abs(v-.021)<1e-12),'gaps on no grid: no beat, a frame\'s time is the clock\'s reading');
    X.gap.length=0;X.last=0;at=0;for(let i=0;i<30;i++)X.tick(at+=50);X.reset();ok(!X.grid&&Math.abs(X.even(.05)-.05)<1e-12,'frames a steady 50 ms apart, a beat no screen has: the clock\'s reading');
    X.gap.length=0;X.last=0;X.beat=1/60;X.grid=true;X.reset();t.RENDER.fps=60}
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
  finally{X.beat=beat0;X.grid=grid0;X.reset();X.retry();X.wait=S.back;X.gap.length=0;t.RENDER.fps=fps0;t.RENDER.hold=hold0}}
 // ---- models made a little a frame (ModelAhead; the owner, 2026-12-31: "Why my game lag and stutter?")
 {const A=t.ModelAhead,M=t.MODEL_AHEAD,start0=B.start,x0=P.x;let clock=0;
  try{performance.now=()=>clock;
   const frame=at=>{clock=B.start=at},ask=(due,cost)=>{let had=0;A.run(due,ms=>{had=ms;clock+=cost;return true});return had};
   frame(5000);ask(true,0);frame(5016);ask(true,0);frame(5032);A.rush=false;const first=ask(true,5),rest=ask(true,99),none=A.run(true,()=>true);
   ok(first===M.due&&rest===M.due-5&&none===false,'every maker shares one allowance a frame: '+first+' ms, then the '+rest+' left, then none');
   frame(5048);const near=ask(false,1),due=ask(true,1);ok(near===M.near&&due===M.due-1,'what is not in view yet gets '+near+' ms, what stands in view the rest of '+M.due);
   frame(5248);ok(ask(true,0)===200*M.share,'few frames a second: '+M.share*100+'% of the time since the last ('+200*M.share+' ms of 200)');
   frame(5264);P.x+=M.jump+50;const far=ask(true,0);frame(5280);const on=ask(true,0);frame(5296);ask(false,0);frame(5312);ask(true,0);frame(5328);const off=ask(true,0);
   ok(far===M.rush&&on===M.rush&&off===M.due,'brought '+(M.jump+50)+' px in a frame: '+M.rush+' ms a frame while anything in view is not made, then as before');
   const g=(function*(){for(let i=0;i<3;i++){clock+=2;yield}return 'made'})();const a=A.steps(g,3),b=A.steps(g,3);ok(a===null&&b.done&&b.value==='made','a model\'s steps stop at the time given and go on from there the next frame');
   ok(!A.live,'the tests make every model whole, as before')}
  finally{performance.now=now0;B.start=start0;P.x=x0;A.rush=false;A.frame=-1}}
});
