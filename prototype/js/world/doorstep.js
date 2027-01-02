'use strict';
/* ---------- in at the door (the owner, 2027-01-02: "The characters should also move to the door to access the building"; "for mount
   units there should be a place for dismount and get into building") ----------
   Your hero before a building you have come to (world.js interact) walks up to its door, which opens (gfx/doors3d.js), and in past its
   sill; then what is inside opens, as it did at once before. Mounted, he rides to the place beside the door (gfx/hitch3d.js; before a
   court, where the street ends), gets down and leaves his mount there; no horse goes in. Where things stand before the door (a smithy's coal and trough), or it is not one that opens (a round yurt's), he gets
   down by them and is served there. Done inside, he comes out the same way, mounts, and is back in his place.
   Another tap on the same building: in at once. Any other order, a fight, a journey: he is back in his place. His band waits where it
   stands. Seen only: where you are on the map, and all there is to do with it, is as it was; nothing is saved. Only in the 3D view,
   by a building whose door is hung, never with reduced motion: else it opens at once.
   DOOR_STEP: pace: px a s he walks; most: s the whole way in takes at most (he goes the quicker), over a court before a great door far; bend: how much longer than
   the straight line his way over that court may be; near: px from its door he may be;
   sill: px from before the door the open ground may end (its steps are the building's own); down, up: s he takes to get out of the saddle and into it; out: how much quicker he comes out; last: s after which he is in his place ---------- */
const DOOR_STEP={on:true,pace:17,most:1.5,far:3,bend:2.4,near:90,sill:8,down:.4,up:.35,out:1.25,last:5};
class DoorStep{
  static now=null;
  /* (o: what he goes in to; u: your hero in your march; w: its door, null: barred; q: where one stands before it; m: him as he is seen; at: where he stood; legs: the points he
     goes by, or what he does there; stage: 'in', 'inside', 'out'; tied: his mount left by the door) */
  constructor(o,u,w,q){const a=marchLive(P);Object.assign(this,{o,u,w,t:0,stage:'in',tied:null,mode:G.mode,px:P.x,py:P.y,m:{...u,out:false,gateAt:0,walking:false,tg:null,plan:null,goal:null,stance:null}});
    const m=this.m,ride=DoorStep.rides(u),to=ride&&w&&!w.court&&Hitch3D.spot(w),by=w?null:[5,-5].map(s=>({x:q.x-q.ny*s,y:q.y+q.nx*s})).find(p=>FootGrid.clear(q.x,q.y,p.x,p.y))||q,s=to||(ride||w?.court?q:w.front),nav=FootGrid.clear(u.x,u.y,s.x,s.y)?null:new MarchGround(P,[u,q]);
    this.at={x:u.x,y:u.y};this.back=nav?nav.path(u,s).map(p=>({x:p.x,y:p.y})):[];this.legs=[...this.back.map(p=>({...p})),{x:s.x,y:s.y},...ride?[{down:DOOR_STEP.down,x:s.x,y:s.y,dir:to?to.dir:null}]:[],...to?[{x:w.front.x+w.nx*4,y:w.front.y+w.ny*4}]:[],...w?.court||[],...w?[{...w.front},{...w.inn}]:[{x:by.x,y:by.y}]];this.face=w?null:Math.atan2(-q.ny,-q.nx);
    let l=0,p=m;for(const e of this.legs){l+=Math.hypot(e.x-p.x,e.y-p.y);p=e}this.pace=Math.max(DOOR_STEP.pace,l/(w?.court?DOOR_STEP.far:DOOR_STEP.most));u.out=true}
  static rides(u){return !u.afoot&&!!marchLook(u,P).mount}
  /* (a great door across a court from where one meets it, q (a keep's at its court's back, past its well): {...Door3D.way, court: the
     points he goes by}; null: no door of its own there, or no way to it) */
  static court(q){const f=q.foot,d=f&&Door3D.at(f.x,f.y,6);if(!d||(q.x-d.x)*d.nx+(q.y-d.y)*d.ny<=0)return null;const w=Door3D.past(d,q.x,q.y),F=w.front,s=Math.hypot(F.x-q.x,F.y-q.y),L=FootWalk.path(q,F)||[],p=L.at(-1);if(!p||Math.hypot(p.x-F.x,p.y-F.y)>DOOR_STEP.sill)return null;
    let l=0,a=q;for(const b of L){l+=Math.hypot(b.x-a.x,b.y-a.y);a=b}w.court=L.slice(1).map(p=>({x:p.x,y:p.y}));return l<=s*DOOR_STEP.bend+8?w:null}
  // (he goes in to o; false: it is opened at once, as ever)
  static begin(o){const X=DOOR_STEP,N=this.now;if(N){const same=N.o===o&&N.stage==='in';this.drop();if(same)return false}
    if(!X.on||B||G.mode!=='world'||reducedMotion()||!o?.entry)return false;const q=o.entry();if(!q?.model)return false;const own=d=>d&&d.lot._dr===q?d:null,w=own(Door3D.way(q.x,q.y))||own(this.court(q)),u=marchLive(P)?.units.find(u=>u.type==='hero'&&!u.dead);
    if(!u||u.out||u.gateAt||u.wall||!w&&!this.rides(u)||Math.hypot(u.x-q.x,u.y-q.y)>X.near)return false;this.now=new DoorStep(o,u,w,q);return true}
  // (he is back in his place, wherever he was)
  static drop(){const N=this.now;if(N){N.u.out=false;this.now=null}}
  // (whether he can go on with it: your march as it was, no fight, no other order, you where you were)
  get holds(){return !B&&!P.stay&&!P.camp&&!!marchLive(P)?.units.includes(this.u)&&Math.hypot(P.x-this.px,P.y-this.py)<8&&(this.stage!=='in'||G.mode===this.mode&&P.tx==null&&!G.chase)}
  // (a frame: dt s)
  static step(dt){const N=this.now;if(!N)return;if(!N.holds){this.drop();return}N.step(Math.min(dt,.1)*Math.max(1,G.speed||1))}
  step(dt){const X=DOOR_STEP,m=this.m;
    if(this.stage==='inside'){if(G.mode===this.mode&&!G.modal)this.leave();return}
    if(this.stage==='out'&&((this.t+=dt)>X.last||P.tx!=null||G.chase)){DoorStep.drop();return}
    if(this.near)Door3D.open(this.w);else if(this.stage==='out')this.past=true;const e=this.legs[0];
    if(!e){if(this.stage==='out'){DoorStep.drop();return}this.stage='inside';m.walking=false;if(this.face!=null)m.dir=this.face;const o=this.o;if(o.here&&!o.here())return;meetHere(o);return}
    if(e.down!=null||e.up!=null){m.walking=false;if(e.dir!=null)m.dir=e.dir;e.s=(e.s||0)+dt;if(e.s<(e.down??e.up))return;this.legs.shift();
      if(e.down!=null){this.tied={mount:marchLook(m,P),id:m.id,x:m.x,y:m.y,dir:m.dir,walk:m.walk||0,tied:true,walking:false};m.afoot=true}else{this.tied=null;m.afoot=false;this.past=true}return}
    const W=[e];m.walking=false;GateFile.walk(m,W,this.pace*(this.stage==='out'?X.out:1)*dt);if(!W.length)this.legs.shift()}
  // (at the door: about to go in, or just come out; past: gone from it, and it is shut behind him)
  get near(){return !!this.w&&!this.past&&!this.legs.some(e=>e.down!=null)&&Math.hypot(this.m.x-this.w.x,this.m.y-this.w.y)<DOORS3D.lead*.6}
  // (out again, to his mount if he left one, and to his place)
  leave(){const w=this.w,k=this.tied,out=w&&{x:w.front.x+w.nx*4,y:w.front.y+w.ny*4};this.stage='out';this.t=0;this.legs=[...w?[{...w.front}]:[],...k?[...w?[out]:[],{x:k.x,y:k.y},{up:DOOR_STEP.up,x:k.x,y:k.y,dir:k.dir}]:w&&(this.back.length||w.court)?[out]:[],...(w?.court||[]).slice(0,-1).reverse().map(p=>({...p})),...this.back.slice().reverse(),{x:this.u.x,y:this.u.y}]}
  // (him, going out of sight in the door's dark, and his mount, among everyone by their feet)
  static draw(ents,cam){const N=this.now;if(!N)return;if(N.tied)ents.push(GateFile.figure(N.tied,P,cam,1));if(N.stage==='inside'&&N.w)return;
    const a=N.near?Math.min(1,Math.hypot(N.w.inn.x-N.m.x,N.w.inn.y-N.m.y)/DOORS3D.fade):1;if(a<=0)return;const e=GateFile.figure(N.m,P,cam,a),h=N.w&&!N.m.mount?Door3D.step3(N.w,N.m.x,N.m.y):0;if(h>.3)e.lift=liftAt(N.m.x,N.m.y)+h;ents.push(e)}
}
onWorld(()=>{DoorStep.now=null});
