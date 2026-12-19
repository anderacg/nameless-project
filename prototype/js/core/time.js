'use strict';
/* ---------- time: the one clock (doc/TIME_SPEED_DESIGN.md) ----------
   A game second is a real second at 1x, in every mode: the frame loop (main.js) hands it out in steps no longer than
   FRAME_TIME.step (core/frametime.js), to a battle as it is, to the map through map(dt).
   map(dt): the map's own seconds in dt game seconds. The map reckons in calendar time, a day DAY_SECONDS of its seconds (core.js),
   and how many of them a game second holds follows from the march's speed (core/speed.js Speed.mapRate), so a day's march covers
   the same ground at any speed on screen; game(dt): back again, the game seconds in dt of the map's (what a count shown to you runs
   on: a stay's, story/steps.js); day(): the game seconds of a day at 1x.
   t: the game seconds played on the map (its speed in them, none while it is paused): what the map's own animation runs on that
   is also where things are (a herd's animals, a pasture's, an army turning: world.js updateWorld, worldbattle.js openFightWorld
   pass(dt)); ms(): the same in ms.
   Evened time (TIME.even; the owner, 2026-11-28: on): the time a frame is given is the screen's own beats, not the clock's reading of
   them (tick(now): each frame the browser gives, the beat read off their gaps; even(s): the frame's time as whole beats, what the
   rounding leaves carried to the next), averaged over the last n frames so one late frame moves everyone a little further for a
   few frames, not far in one; a stall of more than trust beats is passed whole (the picture stood still: nothing to even).
   The beat and what is carried (the owner, 2026-12-19: "Can you make movement smooth and not look lagging?"). The beat was the
   median of the last gaps, every frame was given one whole beat at least, and what that left over was dropped past half a beat.
   A phone giving 35 frames a second of 60 asked has gaps of one beat and of two, most of them two: the beat read 33 ms, each frame
   of 17 ms was given 33, and the world ran up to 17% fast, more or less so as the mix shifted (a third fast on frames by turns one
   beat and two). Now the beat is the screen's own, the short steady gap, since a late frame only ever comes whole beats after the
   one before: of the last gaps the shortest but odd (one odd short gap is no beat), the beat in use kept while any gap is still
   within near of it, then made exact as the time of the gaps within near of a whole number of beats over their beats (gridBeat),
   from know gaps on. Gaps on no such grid (fewer than grid of them on it, or a beat no screen has: min, max): no beat, a frame's
   time is the clock's, still averaged. Nothing is lost or made: what the rounding leaves is carried whole, a frame too short for
   a beat is given none and its time carried, and what is carried past slack of a beat is given back, lean of it a frame (so it
   never rests at the rounding's edge, where the clock's noise makes one frame two beats and the next none): a frame's time is
   whole beats but for that give-back, lean x (1/2 - slack) of a beat at most (a twentieth, under 1 ms at 60).
   The steady rate (TIME.steady): at 60 frames a second, when a frame's work has been over slow of a 60th of a second for frames
   frames more often than not, the loop holds 30 (fps(): what main.js gates on), till it has been under fast of a 60th for back
   frames: a scene too heavy for 60 runs at an even 30, not wavering between them. Only with Frame rate on Adaptive (RENDER.hold,
   PREFS fps 'auto'; the owner's phone, 2026-12-18: 60 chosen and 30 held for good, its work 11 ms a frame against the 9.2 asked
   for 150 frames in a row): at 60 FPS nothing is held. And back to 60 on the work's running average (avg) under fast of a 60th for
   the wait's frames, one late frame no longer starting the count again; a 60 lost again within prove s of being given back, and
   the next waits grow times as long, most frames at most. note(): the rate asked and, held, for how long
   and what lifts it, for the frame timings (ui/frameprof.js; the owner, 2026-12-17, of 32 frames a second read on a phone: "my game
   setting is already set to 60 fps"); agoText(ms): a span in words. */
const TIME={even:{on:true,n:3,trust:4,gaps:30,know:8,odd:2,near:.25,grid:.75,slack:.25,lean:.2,min:1/240,max:1/28},steady:{on:true,slow:.9,fast:.7,frames:45,back:150,prove:20,grow:3,most:2700}};
const agoText=ms=>ms<90000?Math.round(ms/1000)+' s':Math.round(ms/60000)+' min';
// (the beat a list of gaps keeps, from a guess b at it: the time of those within near of a whole number of b over their whole beats;
//  and how many of them they are)
const gridBeat=(G,b,near)=>{let sum=0,beats=0,on=0;for(const g of G){const k=Math.round(g/b);if(k>0&&Math.abs(g/b-k)<=near){sum+=g;beats+=k;on++}}return[beats?sum/beats:b,on]};
const Time={
  t:0,beat:1/60,grid:true,last:0,gap:[],err:0,win:[],hold:0,over:0,under:0,heldAt:0,avg:0,wait:TIME.steady.back,freed:0,
  map(dt){return dt*Speed.mapRate()},
  game(dt){return dt/Speed.mapRate()},
  day(){return DAY_SECONDS/Speed.mapRate()},
  pass(dt){this.t+=dt},
  ms(){return this.t*1000},
  tick(now){const g=(now-this.last)/1000;this.last=now;if(!(g>0)||g>.1)return;const E=TIME.even,G=this.gap;G.push(g);if(G.length>E.gaps)G.shift();if(G.length<E.know)return;
    const short=G.slice().sort((a,b)=>a-b)[E.odd],b1=this.beat,seed=this.grid&&short>b1&&G.some(g=>Math.abs(g/b1-1)<=E.near)?b1:short,
      [b0]=gridBeat(G,seed,E.near),[b,on]=gridBeat(G,b0,E.near);this.grid=on>=G.length*E.grid&&b>=E.min&&b<=E.max;if(this.grid)this.beat=b},
  even(s){const E=TIME.even,b=this.beat;if(!E.on||!(s>0))return s;const d=s+this.err,k=this.grid?Math.round(d/b):d/b;if(k>E.trust+1e-9){this.err=0;return d}
    const r=d-k*b,q=Math.max(0,k*b+(r-clamp(r,-E.slack*b,E.slack*b))*E.lean);this.err=d-q;const W=this.win;W.push(q);if(W.length>E.n)W.shift();return W.reduce((a,v)=>a+v,0)/W.length},
  reset(){this.err=0;this.win.length=0},
  // (a frame's work, ms: the steady rate's watch)
  work(ms,now=performance.now()){const S=TIME.steady,b=1000/60;if(!S.on||!RENDER.hold||RENDER.fps<60){this.retry();return}
    if(!this.hold){this.over=ms>b*S.slow?this.over+1:Math.max(0,this.over-1);if(this.over<S.frames)return;
      this.wait=this.freed&&now-this.freed<S.prove*1000?Math.min(S.most,this.wait*S.grow):S.back;this.freed=0;this.hold=30;this.heldAt=now;this.over=this.under=this.avg=0;return}
    this.avg=this.avg?this.avg*.9+ms*.1:ms;this.under=this.avg<b*S.fast?this.under+1:0;
    if(this.under>=this.wait){this.hold=0;this.freed=now;this.over=this.under=this.avg=0}},
  fps(){return this.hold||RENDER.fps},
  // (the frame's work made lighter (the 3D view a step down, gfx/world3d.js paced): 60 tried again)
  retry(){this.hold=0;this.freed=0;this.over=this.under=this.avg=0},
  note(){const S=TIME.steady,b=1000/60;return this.hold?'held at '+this.hold+' for '+agoText(performance.now()-this.heldAt)+': a frame\'s work ran over '+(b*S.slow).toFixed(1)+' ms; '+RENDER.fps+' again when under '+(b*S.fast).toFixed(1)+' ms for '+this.wait+' frames ('+this.under+' so far)':null}
};
