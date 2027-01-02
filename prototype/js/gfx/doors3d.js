'use strict';
/* ---------- doors and gates that open (the owner, 2027-01-02: "make animations for buildings like door opening when someone get in?
   Same goes for wall and gates"; "The characters should also move to the door to access the building") ----------
   A building's door is hung (build3d.js wall, door): its leaves (one, or a pair) on hinges before a hollow dark with depth, where a
   leaf was paint on a wall. Shut, it costs nothing: its leaves are part of its building's own mesh, and only while one swings are
   those few corners of it moved (Door3D turn). It opens for whoever goes in or comes out, never for one who only stands by it (a guard):
   they say so as they come (coming), and walk in past its sill (way) to be out of sight in its dark: an army's men (gatefile.js), a townsman
   (townfolk.js), a guard who got away (guardrun.js), you (world/doorstep.js).
   An orc's hide hung in its doorway is drawn aside instead (hide). A ring's gates: gfx/gates3d.js.
   Drawn only, in the 3D view: who may pass, and when, is the world's as it was.
   DOORS3D: hollow: how much deeper than its leaf is wide (model px), the least, the light in it at its mouth and its back; swing:
   how far a leaf turns (radians); rise: the doors hung: up to how high (model px) their wall's foot and they on it, no hatch, no barn's; hide: the doorways hung with hide, how much of it is left hanging when drawn aside; opens, shuts: s it takes; hold: s it stays open past what was asked; lead: px from it at which one coming has it
   opened; in: px past it he walks; fade: over the last how many of those he goes out of sight; near: px a door is looked for about a point; barred: one who stands further out from a
   door than this, or further to its side (px), has something between: a smithy's coal box, a well ---------- */
const DOORS3D={on:true,hollow:{more:.7,least:2.2,left:.6,side:[.55,.1],floor:[.75,.14],hide:/Fur/},swing:1.42,hide:.3,opens:.38,shuts:.75,hold:.35,lead:15,in:3.6,fade:2.6,near:24,barred:[14,3],rise:{foot:4.5,up:7.5,kinds:/^(Door|Gate|Rune$)/}};
/* One door of a building's mesh as hung: x, z its foot's middle and nx, nz its way out (the mesh's own px), up its sill's height over the ground, w its width; leaves:
   {x, z: its hinge, ex, ez: the way it lies shut, v: its corners' numbers}; a how far it is open, till: when it may shut */
class Door3D{
  static live=new Set();static clock=0;
  constructor(x,z,nx,nz,most,hide,up=0){Object.assign(this,{x,z,nx,nz,up,w:0,most,hide,leaves:[],a:0,till:0,mesh:null})}
  // (L: the leaves as the model has them (build3d.js hang: {door: {foot, out, w, most}, hinge, far}, points as its faces' are), each with its
  //  faces' runs of corners, [first, n]; at: a face's point in the mesh)
  static hung(L,at){const by=new Map(),p=P=>at(P,{tall:true});
    for(const [l,runs] of L){let D=by.get(l.door);if(!D){const f=p(l.door.foot),o=p(l.door.out),n=Math.hypot(o[0]-f[0],o[2]-f[2])||1;by.set(l.door,D=new Door3D(f[0],f[2],(o[0]-f[0])/n,(o[2]-f[2])/n,l.door.most,l.door.hide,Math.max(0,f[1])))}
      const h=p(l.hinge),e=p(l.far),w=Math.hypot(e[0]-h[0],e[2]-h[2])||1,v=[];for(const [a,n] of runs)for(let i=0;i<n;i++)v.push(a+i);
      D.w+=w;D.leaves.push({x:h[0],z:h[2],ex:(e[0]-h[0])/w,ez:(e[2]-h[2])/w,v,own:null})}
    return[...by.values()]}
  // (the building's leaves turned to how far it is open: each corner about its hinge, in from the wall; a hide gathered to its side)
  turn(){const g=this.mesh.geometry,P=g.attributes.position,A=P.array,e=this.a*this.a*(3-2*this.a),t=this.hide?0:e*this.most,c=this.hide?1-e*(1-DOORS3D.hide):Math.cos(t),s=Math.sin(t);let lo=Infinity,hi=-1;
    for(const l of this.leaves){if(!l.own)l.own=Float32Array.from(l.v.flatMap(i=>[A[i*3],A[i*3+2]]));
      l.v.forEach((i,k)=>{const x=l.own[k*2]-l.x,z=l.own[k*2+1]-l.z,a=x*l.ex+z*l.ez,o=x*this.nx+z*this.nz,A1=a*c+o*s,O=this.hide?o:o*c-a*s;A[i*3]=l.x+l.ex*A1+this.nx*O;A[i*3+2]=l.z+l.ez*A1+this.nz*O;if(i<lo)lo=i;if(i>hi)hi=i})}
    if(hi<0)return;P.addUpdateRange(lo*3,(hi-lo+1)*3);P.needsUpdate=true}
  // (the door whose foot is nearest map px (x, y), within r px of it: {door, x, y: its foot on the map, nx, ny}; null: none is stood there)
  static at(x,y,r=DOORS3D.near){const W=typeof World3D!=='undefined'&&World3D.V&&World3D.live()?World3D.lots:null;if(!DOORS3D.on||!W)return null;let best=null,b=r;
    for(const [l,o] of W.lots){const m=o.mesh,L=m&&m.visible&&m.geometry.userData.doors;if(!L||Math.abs(m.position.x-x)>l.n*TILE+r||Math.abs(m.position.z-y)>l.n*TILE+r)continue;
      for(const D of L){const X=m.position.x+D.x,Y=m.position.z+D.z,d=Math.hypot(X-x,Y-y)+D.up*.5;if(d<b){b=d;D.mesh=m;best={door:D,lot:l,x:X,y:Y,nx:D.nx,ny:D.nz}}}}
    return best}
  // (the way in by it for one at map px (x, y) before it: {...at, front: a step before it, inn: past its sill, deep: px from him to there}; null: none, or
  //  he is not before it: a place kept further out (LotDoors.stand) has something in the way between)
  static way(x,y,r){const K=DOORS3D,q=Door3D.at(x,y,r),o=q&&(x-q.x)*q.nx+(y-q.y)*q.ny;if(!q||o<.5||o>K.barred[0]||Math.abs((x-q.x)*q.ny-(y-q.y)*q.nx)>K.barred[1])return null;return Door3D.past(q,x,y)}
  static past(q,x,y){const K=DOORS3D;q.front={x:q.x+q.nx*3,y:q.y+q.ny*3};q.inn={x:q.x-q.nx*K.in,y:q.y-q.ny*K.in};q.deep=Math.hypot(q.inn.x-x,q.inn.y-y);return q}
  // (how high one at map px (x, y) is on the steps up to q's sill: as high as he is near it)
  static step3(q,x,y){const u=q.door.up;return u<1?0:u*Math.max(0,Math.min(1,1-((x-q.x)*q.nx+(y-q.y)*q.ny-.5)/(u+1)))}
  // (the same for one at o by the door of lot l, if nothing stands between him and it)
  static into(o,l){const q=Door3D.way(o.x,o.y);return q&&q.lot===l&&FootGrid.clear(o.x,o.y,q.front.x,q.front.y)?q:null}
  // (q (at, way) opened for s more s)
  static open(q,s=0){const D=q&&q.door;if(!D)return;if(!D.a&&!Door3D.live.has(D)&&yourSight().sees(q.x,q.y,1))sfxAt('door',q.x,q.y);D.till=Math.max(D.till,Door3D.clock+s+DOORS3D.hold);Door3D.live.add(D)}
  // (one at o goes by q (way): opened once he is within lead px of it)
  static coming(o,q){if(Math.hypot(o.x-q.x,o.y-q.y)<=DOORS3D.lead)Door3D.open(q)}
  // (a frame: dt s, the quicker the quicker the map runs)
  static step(dt){const K=DOORS3D;dt*=Math.max(1,G.speed||1);Door3D.clock+=dt;
    for(const D of Door3D.live){if(!D.mesh||!D.mesh.parent){Door3D.live.delete(D);continue}const to=Door3D.clock<D.till?1:0,a=D.a;D.a=to?Math.min(1,a+dt/K.opens):Math.max(0,a-dt/K.shuts);
      if(D.a!==a)D.turn();if(!D.a&&!to)Door3D.live.delete(D)}}
}
