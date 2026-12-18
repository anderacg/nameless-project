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
/* late: the frames counted late when, eased by ease a frame, more than at of them ran past their time; then the missing land only
   round the view gets task ms before the frame (gfx/worldart.js WorldArt.prepare; the owner's phone, 2026-12-18) */
const FRAME_TIME={step:.05,catchup:.25,battle:.05,map:.1,reserve:2,task:4,late:{task:1,ease:.1,at:.5}};
const FrameTime={
  pending:0,
  reset(){this.pending=0},
  // (the most of the time passed a frame may make up now: a battle's one step, else the catch-up)
  most(battle){return battle?FRAME_TIME.battle:FRAME_TIME.catchup},
  // (the longest step now: the map's own while it is the map that runs, at speed its speed; else step)
  step(map,speed=1){return map?Math.max(FRAME_TIME.step,Math.min(FRAME_TIME.map,FRAME_TIME.step*TRAVEL_FAST/Math.max(1,speed))):FRAME_TIME.step},
  advance(elapsed,run,most=FRAME_TIME.catchup,step=FRAME_TIME.step){
    this.pending=Math.min(most,this.pending+Math.max(0,elapsed));
    while(this.pending>1e-9){
      const dt=Math.min(step,this.pending);this.pending-=dt;
      if(run(dt)===false){this.reset();break}
    }
  }
};
// Every speculative task shares the same deadline, including time spent by earlier tasks.
// (over: how many of the last frames ran past their time, eased (FRAME_TIME.late); late(): most of them)
const FrameBudget={
  deadline:Infinity,start:0,ms:0,over:0,
  begin(start,fps){this.start=start;this.ms=1000/fps;this.deadline=start+this.ms-FRAME_TIME.reserve},
  end(){if(this.deadline<Infinity){const L=FRAME_TIME.late;this.over+=((performance.now()-this.start>this.ms?1:0)-this.over)*L.ease}this.deadline=Infinity},
  late(){return this.over>FRAME_TIME.late.at},
  left(){return Math.max(0,this.deadline-performance.now())},
  run(start,fps,tasks){
    const deadline=Math.min(this.deadline,start+1000/fps-FRAME_TIME.reserve);
    for(const [name,run] of tasks){
      const left=Math.min(FRAME_TIME.task,deadline-performance.now());
      if(left<=0)break;
      if(typeof FRAMEPROF!=='undefined'&&FRAMEPROF.on)FrameProf.time(name+' (background)',()=>run(left));
      else run(left);
    }
  }
};
