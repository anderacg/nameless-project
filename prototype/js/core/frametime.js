'use strict';
// Real elapsed time is consumed in bounded steps. Returning false ends catch-up at a mode transition.
/* battle: the most of it a frame of a battle consumes, one step (the owner, 2026-11-29: "Can you also optimize the battle? It still
   seems to be lag"). A battle's step is the dear part of its frame, and a frame that took longer than a step ran the battle again
   to make the time up, up to five times (catchup), so it took longer still: once a phone fell under 20 frames a second it fell on
   to 3 (measured, a 40-a-side fight, the CPU slowed 2x: 13 frames a second, 4x: 3). One step a frame: a frame too slow for it
   slows the battle instead (at 10 frames a second it runs at half speed), and the frames stay as many as the drawing allows. */
/* map: the map's longest step, s (the owner, 2026-12-15: "Can you optimize the game, what cause the lag?"). The map made a slow frame's
   time up in steps of step, two of them at 10 frames a second and five at 4, and its step is a third of such a frame (measured: a
   phone-like page walking, the CPU slowed 4x: 9 frames a second, the world's step 31 ms twice a frame). The world already takes
   far longer steps, eight of its seconds in one at Travel fast, so a slow frame's time is now one step of up to map; at Travel
   fast it stays step (never more of the world's time in a step than it takes today: step x TRAVEL_FAST). A frame of 50 ms or
   under steps as before. */
/* steps: the map's steps a frame at most, one (the owner, 2026-12-19: "Can you make movement smooth and not look lagging?"). After a
   stall the map made the time up at once, three steps in the frame after one of 250 ms and five at Travel fast, and that frame came
   late in its turn. One step a frame: what a stall leaves over is kept (catchup s of it at most) and made up a step a frame in the
   frames after, so no time is lost to a stall; frames that stay longer than a step (under 10 a second, under 20 at Travel fast)
   slow the map instead, as a battle's do. */
/* the frame's budget (the same request; a phone at 60 asked gave 35).
   reserve: the browser's own share of a frame, ms (the page's canvases laid over each other, the graphics chip's work: 2 ms was no
     phone's; with 5 the spare time ends where the steady rate calls a frame light, core/time.js TIME.steady fast). Spare-time work
     ends reserve before the frame's time is up, and no task starts with less than least ms left.
   work: the frame's own work, its step and its drawing without the map painter's part, eased by ease a frame; spare(): what a
     frame's time has over it, the painter's slice for land in view still coarse (gfx/worldart.js allow).
   late: a frame is late when it came more than gap of its time after the one before (its time: a frame at the rate asked, or the
     screen's beat when that is longer, a phone saving power: core/time.js beat) or its work ran past its time less reserve. The
     frames count late while more than at of them were, eased by ease a frame; then spare() none. Spare-time work after the draw
     goes by the frame's own time alone, late or not (a count slow to forget kept it off while one frame in 20 was late).
   starve: spare-time work that gets no frame (every frame late, or its work up to the line) still runs: a task that last ran
     (or was first passed over) after ms ago or more gets task ms, one task a frame (was 1 ms each 500: on a slow phone, every frame
     late, next to nothing was made ahead; the owner, 2026-12-31: "Why my game lag and stutter?"). */
const FRAME_TIME={step:.05,catchup:.25,battle:.05,map:.1,steps:1,reserve:5,task:4,least:1.5,ease:.1,late:{gap:1.4,ease:.1,at:.5},starve:{after:120,task:2.5}};
const FrameTime={
  pending:0,
  reset(){this.pending=0},
  // (the most of the time passed a frame may make up now: a battle's one step, else the catch-up)
  most(battle){return battle?FRAME_TIME.battle:FRAME_TIME.catchup},
  // (the longest step now: the map's own while it is the map that runs, at speed its speed; else step)
  step(map,speed=1){return map?Math.max(FRAME_TIME.step,Math.min(FRAME_TIME.map,FRAME_TIME.step*TRAVEL_FAST/Math.max(1,speed))):FRAME_TIME.step},
  // (the steps a frame may take: the map's one; else as many as its time asks)
  steps(map){return map?FRAME_TIME.steps:Infinity},
  advance(elapsed,run,most=FRAME_TIME.catchup,step=FRAME_TIME.step,steps=Infinity){
    this.pending=Math.min(most,this.pending+Math.max(0,elapsed));
    for(let n=0;n<steps&&this.pending>1e-9;n++){
      const dt=Math.min(step,this.pending);this.pending-=dt;
      if(run(dt)===false){this.reset();break}
    }
  }
};
// Every speculative task shares the same deadline, including time spent by earlier tasks.
// (work, spare(), over, late(), ran: FRAME_TIME's budget; paid: what the map's painter has had of this frame, pay(ms): ms more of it
//  (its one allowance a frame: gfx/worldart.js allow))
const FrameBudget={
  deadline:Infinity,start:0,ms:0,over:0,work:0,paid:0,came:false,ran:new Map(),
  // (a frame begun: at fps a second; gap ms after the one before, the screen's beat beat s)
  begin(start,fps,gap=0,beat=0){this.start=start;this.ms=1000/fps;this.deadline=start+this.ms-FRAME_TIME.reserve;this.paid=0;this.came=gap>FRAME_TIME.late.gap*Math.max(this.ms,beat*1000)},
  // (its step and its drawing done, ms of them)
  worked(ms){const F=FRAME_TIME,L=F.late,late=this.came||ms>this.ms-F.reserve;this.work+=(Math.max(0,ms-this.paid)-this.work)*F.ease;this.over+=((late?1:0)-this.over)*L.ease},
  end(){this.deadline=Infinity;this.paid=0},
  late(){return this.over>FRAME_TIME.late.at},
  left(){return Math.max(0,this.deadline-performance.now())},
  spare(){return this.deadline===Infinity?Infinity:this.late()?0:Math.max(0,this.ms-FRAME_TIME.reserve-this.work)},
  pay(ms){if(this.deadline<Infinity)this.paid+=ms;return ms},
  // (name's work for ms, in the frame timings as background work: ui/frameprof.js)
  task(name,run,ms){if(typeof FRAMEPROF!=='undefined'&&FRAMEPROF.on)FrameProf.time(name+' (background)',()=>run(ms));else run(ms)},
  run(start,fps,tasks){
    const F=FRAME_TIME,deadline=Math.min(this.deadline,start+1000/fps-F.reserve);let owed=true;
    for(const [name,run] of tasks){
      const now=performance.now(),last=this.ran.get(name);let left=Math.min(F.task,deadline-now);
      if(left<F.least){if(last===undefined)this.ran.set(name,now);if(!owed||!(now-last>=F.starve.after))continue;owed=false;left=F.starve.task}
      this.ran.set(name,now);this.task(name,run,left);
    }
  }
};
/* models made a little a frame (the owner, 2026-12-31: "Why my game lag and stutter?"). A town's walls took 0.3-2 s and a house
   0.1-0.3 s, each whole in the one frame it was first needed. While the map runs (WorldArt.live: not while it loads, nor in the tests) each
   is made by its steps instead: near ms a frame for what is about to come into view, due ms for what stands in it already; what is
   being made shows as it did till then. Every maker shares the frame's one allowance: run(due, work): work(ms) called with what is
   left of it, false when nothing is; its answer handed on. share: due work gets that much of the time since the last frame where
   that is more (few frames a second, each gives more). rush: brought over jump px in a frame (freed by captors, a camp struck
   elsewhere) nothing round you is made yet: rush ms a frame till no due work is asked for. foot: past this far from you (px) a
   house blocks no one till its footing is read (world/march.js lotUnread) */
const MODEL_AHEAD={near:4,due:9,share:.25,most:80,rush:60,jump:300,foot:200};
const ModelAhead={
  frame:-1,spent:0,gap:0,asked:false,rush:false,x:NaN,y:NaN,
  get live(){return typeof WorldArt!=='undefined'&&WorldArt.live()},
  // (a new frame: what the last one took, and were you brought somewhere since)
  begin(){
    const M=MODEL_AHEAD,t=FrameBudget.start;this.gap=t-this.frame;this.frame=t;this.spent=0;
    this.rush=this.rush&&this.asked||!(Math.hypot(P.x-this.x,P.y-this.y)<=M.jump);this.asked=false;this.x=P.x;this.y=P.y
  },
  allowed(due){const M=MODEL_AHEAD;return !due?M.near:Math.max(this.rush?M.rush:M.due,Math.min(M.most,this.gap*M.share))},
  run(due,work){
    if(this.frame!==FrameBudget.start)this.begin();
    if(due)this.asked=true;
    const left=this.allowed(due)-this.spent;if(!(left>0))return false;
    const t0=performance.now();try{return work(left)}finally{this.spent+=FrameBudget.pay(performance.now()-t0)}
  },
  // (generator g's steps for ms at most: its {done, value} once it ends, else null)
  steps(g,ms){const t0=performance.now();let r;do{r=g.next();if(r.done)return r}while(performance.now()-t0<ms);return null}
};
