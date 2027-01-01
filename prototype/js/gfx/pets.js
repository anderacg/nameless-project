'use strict';
/* ---------- your pets on the map (world/pets.js Pets; data/pets.js PET_RULES): each one out circles your band, its own ring, height
   and pace, bobbing; once your band has stood still PET_RULES.land.after s the songbirds, pigeons and ravens come down round you and
   peck (the owl keeps circling); off again when it moves. Drawn only, on real time as the ambient birds are (gfx/ambient.js: their
   pictures, ambSpr; their wingbeat, ambBeat), never a draw of Math.random (each pet's own numbers from its id), never saved. Hidden
   while you are inside a holding. A pet just caught flies in from where it pecked (arrive); one let go flies off (release) ---------- */
const PetFlock={
  m:new Map(),gone:[],t:0,still:0,px:NaN,py:NaN,ver:-1,
  // (a pet's own number in [0, 1) from its id and a salt: its ring, height, pace, side)
  own(id,s){const z=Math.sin(id*12.9898+s*78.233)*43758.5453;return z-Math.floor(z)},
  // (the pets out, each with its place: kept, made, or let go)
  sync(){this.ver=Pets.ver;const out=Pets.out(),ids=new Set(out.map(p=>p.id));for(const id of [...this.m.keys()])if(!ids.has(id))this.m.delete(id);for(const p of out)if(!this.m.has(p.id))this.m.set(p.id,this.make(p,P.x,P.y,18))},
  make(p,x,y,alt){const F=PET_RULES.fly,o=k=>this.own(p.id,k);
    return{p,x,y,alt,a:o(1)*6.283,r:F.r[0]+o(2)*(F.r[1]-F.r[0]),h:F.alt[0]+o(3)*(F.alt[1]-F.alt[0]),spin:(F.spin[0]+o(4)*(F.spin[1]-F.spin[0]))*(o(5)<.5?-1:1),ph:o(6)*6.283,st:'fly',dir:1,t:0}},
  arrive(p,x,y,alt){if(p.out)this.m.set(p.id,this.make(p,x,y,Math.max(alt,4)))},
  release(p){const e=this.m.get(p.id);this.m.delete(p.id);if(e)this.gone.push(Object.assign(e,{st:'off',h0:Math.atan2(e.y-P.y,e.x-P.x)||0,go:0}))},
  // (on the map, a window over it too; not in a fight, a holding or its rooms; none out and none flying off: nothing)
  shown(){return !B&&!P.inside&&!P.stay&&!heroKept()&&(Pets.list.length>0||this.gone.length>0)},
  // one step on real time: your band moving or still, each pet to its place
  step(){const now=performance.now()/1000,dt=this.t?Math.min(.1,Math.max(0,now-this.t)):0;this.t=now;if(this.ver!==Pets.ver)this.sync();// (a load or a change since: world/pets.js ver)
    const moved=Math.hypot(P.x-this.px,P.y-this.py);this.still=moved>.3||!(moved>=0)?0:this.still+dt;this.px=P.x;this.py=P.y;
    const F=PET_RULES.fly,L=PET_RULES.land,land=this.still>=L.after,rm=reducedMotion();
    for(const e of this.m.values()){e.t+=dt;const perch=land&&e.p.sp!=='owl';
      if(Math.hypot(e.x-P.x,e.y-P.y)>vis()*2){e.x=P.x;e.y=P.y;e.alt=e.h}// (far behind, after a jump of your band: with you again)
      let tx,ty,ta;if(perch){const r=L.r[0]+this.own(e.p.id,7)*(L.r[1]-L.r[0]);tx=P.x+Math.cos(e.a)*r;ty=P.y+Math.sin(e.a)*r*.6;ta=0}
      else{e.a+=e.spin*dt*(rm?.5:1);tx=P.x+Math.cos(e.a)*e.r;ty=P.y+Math.sin(e.a)*e.r*.6;ta=e.h+Math.sin(e.t*1.7+e.ph)*2}
      const dx=tx-e.x,dy=ty-e.y,d=Math.hypot(dx,dy),v=Math.min(d,F.speed*dt*(d>30?1.6:1));if(d>.01){e.x+=dx/d*v;e.y+=dy/d*v;if(Math.abs(dx)>.3)e.dir=dx<0?-1:1}
      e.alt+=(ta-e.alt)*Math.min(1,dt*(perch&&d>3?1.5:3));e.st=perch&&d<1.5&&e.alt<1?'down':'fly'}
    for(let i=this.gone.length-1;i>=0;i--){const e=this.gone[i];e.t+=dt;e.go+=dt;e.x+=Math.cos(e.h0)*F.speed*dt;e.y+=Math.sin(e.h0)*F.speed*.6*dt;e.alt+=20*dt;if(e.go>3)this.gone.splice(i,1)}},
  // (on the ground: put on the frame's list by its feet, as the ambient birds on the ground are: render.js drawWorld)
  world(ents,cam){if(!this.shown())return;this.step();const S=ambSpr();
    for(const e of this.m.values())if(e.st==='down'&&S[e.p.sp])ents.push({x:e.x,y:e.y,nf:1,f:()=>{if(Birds3D.ground(e,e.p.sp,0,0,{clip:'peck',t:(e.t*1.6+e.ph)/3,face:e.dir,ph:e.ph}))return;const s=S[e.p.sp][Math.floor(e.t*1.6+e.ph)%3===0?1:0][e.dir<0?1:0];ambPut(s,snapV(e.x)-cam.x,snapV(e.y)-cam.y+1)}})},
  // (in the air: f(x, y: its ground point, alt, its picture now, alpha), the flyers' pictures and their shadows: ambient.js ambientAir, ambientFlat)
  air(f){if(!this.shown())return;const A=ambSpr().air,LA=AMB_LOOK.air,rm=reducedMotion();
    const one=e=>{if(e.st==='down')return;const sp=A[e.p.sp]?e.p.sp:'sparrow';f(e.x,e.y,e.alt,A[sp][ambBeat(LA[sp],e.t+e.ph,rm)],e.st==='off'?Math.max(0,1-e.go/3):1,sp,e.t+e.ph,e)};
    for(const e of this.m.values())one(e);for(const e of this.gone)one(e)}
};
onWorld(()=>{PetFlock.m.clear();PetFlock.gone.length=0;PetFlock.still=0;PetFlock.px=PetFlock.py=NaN;PetFlock.ver=-1});
