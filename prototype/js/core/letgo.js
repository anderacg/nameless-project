'use strict';
/* ---------- what is far away let go of (the owner, 2026-12-31: "Game still keep refresh itself") ----------
   A phone closes a page that holds too much and loads it again: the refresh. All that was made to show a place (its buildings' and
   walls' models, their 3D meshes and sheets, its ground) was kept for good, so a walk past five holdings took the page from 0.45 GB
   to 1.4. Now:
   - the models are kept by their key, the least lately asked for let go over a number of MB (engine/pixel.js PX.Kept, PX.KEPT);
   - every LETGO.every ms Letgo.sweep lets go of what no one has asked for in LETGO.idle ms and stands past what is made ahead
     (LETGO.past px beyond it, so nothing let go is made again at once): rings' pictures, buildings' fine pictures, and the 3D
     view's own (gfx/world3d.js World3D.tidy: Walls3D, Lots3D, Ground3D);
   - a picture made for the graphics chip alone is given up once the chip has it (gfx/view3d.js View3D.tex).
   What comes back into reach is made again by its steps, as it was first. Nothing here touches the world or a save.
   - the painter's working layers are given up once it has rested LETGO.scratch ms (gfx/tileground.js PaintScratch).
   LETGO: models, walls: the MB kept of each; lots, land: the 3D buildings and pieces of ground kept that are out of view; [phone, else] */
const LETGO={on:true,every:4000,idle:30000,past:400,models:[64,320],walls:[24,160],lots:[40,160],land:[14,40],scratch:10000};
const Letgo={
  at:0,n:0,
  phone:typeof matchMedia==='function'&&matchMedia('(pointer: coarse)').matches,
  of(k){return LETGO[k][this.phone?0:1]},
  // (in the frame's idle part: main.js paintIdle)
  step(now){if(!LETGO.on||now-this.at<LETGO.every)return;this.at=now;this.sweep(now)},
  // (what a phone keeps, from the page's start: a new world's holdings are all modelled while it loads, before the first sweep)
  keep(){PX.KEPT.models=this.of('models');PX.KEPT.walls=this.of('walls')},
  sweep(now){
    this.keep();PaintScratch.letgo(now);
    const reach=vis()+Math.max(LOT_WARM.r,WALL_WARM.r)+LETGO.past,far=t=>Math.hypot(t.x-P.x,t.y-P.y)>reach;
    this.n+=DefenceArt.letgo(now,far);
    for(const t of TOWNS)if(t.lots&&far(t))for(const l of t.lots){const s=l._s;if(s&&s._f&&!(now-(s._ft0??=now)<LETGO.idle)){s._f=null;s._fr=0;s._ft0=undefined;this.n++}}
    World3D.tidy(now)
  }
};
Letgo.keep();
