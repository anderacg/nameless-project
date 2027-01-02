'use strict';
/* ---------- a ring's gates open and shut (the owner, 2027-01-02: "Same goes for wall and gates") ----------
   Each way through a gatehouse (gfx/portals3d.js passage) has two great leaves of planks strapped with iron, hung on its jambs
   just inside its portcullis and cut to its arch. They stand shut till someone who may pass makes for them, are drawn back along
   the passage for him, and are shut again behind the last. A guard who stands by is no one coming. Before a ring whose gates are
   shut (TownWall shutTo), and before you where its guards turn you away (Gates stops), they stay shut; one who is in the passage
   all the same has them open, so nobody walks through planks. A broken gate has none, nor a shut timber one: it is drawn with its own.
   Drawn only: who may pass is the world's as it was. Two meshes a way, one shape for all ways alike (shapes).
   GATES3D: lead: px from a gate at which one making for it has it opened; side: px past its jambs he may be off its way; look: s
   between two looks at who is about; step: px he must have come nearer since the last; hold: s it stays open behind him; opens, shuts:
   s it takes; swing: how far a leaf turns; thick, strap: its planks and its irons, board: a plank's width, plan px (half a map px) ---------- */
const GATES3D={on:true,lead:34,side:7,look:.2,step:.25,hold:1.2,opens:.8,shuts:1.4,swing:1.5,thick:1.1,strap:1.5,board:3.4};
class Gate3D{
  constructor(W){this.W=W;this.V=W.V;this.of=new Map();this.shapes=new Map();this.was=new WeakMap();this.wait=0;this.t=0}
  // (the ways of piece q, a gatehouse of holding t's, its leaves swinging in toward it: {x, y: the middle of each where its leaves meet, px on the map; ax, ay along it (the way its
  //  leaves swing back), r: half its width, h: its crown, way: its arch}; plan px where it says nothing)
  static ways(q,t){const d=q.mod.R.detail,T=2*TILE,a=d.across?d.x0:d.x0-3,b=d.across?d.x1:d.x1+2,n=d.span%T?1:d.span/T,step=d.span/n,r=Math.min(d.arch[0]/2,step/2-2),h=Math.min(d.height-3,d.arch[1]),
      style=d.timber?'flat':d.front?d.front.look.arch:'round',mid=(a+b)/2,inn=(d.across?t.x-q.x:t.y-q.y)<0?-1:1,v=inn>0?Math.max(mid+1.8,Math.min(mid+3,b-r)):Math.min(mid-1.8,Math.max(mid-3,a+r)),out=[];
    for(let i=0;i<n;i++){const c=(i+.5)*step,[u,w]=d.across?[v,c]:[c,v];
      out.push({x:q.x-q.mod.dx/2+u/2,y:q.y-q.mod.dy/2+w/2,ax:d.across?inn:0,ay:d.across?0:inn,r,h,style,half:(b-a)/4,wood:!!d.timber})}
    return out}
  // (one leaf of a way r, h, style: from its hinge (x 0) to the middle (x r), its planks each their own tone, its straps and its ring)
  shape(w){const K=GATES3D,key=w.r.toFixed(2)+'|'+w.h.toFixed(2)+'|'+w.style;let g=this.shapes.get(key);if(g)return g;
    const p=new Portal3D(),curve=p.arch(w.r,w.h,w.style),top=x=>{const X=x-w.r;for(let i=1;i<curve.length;i++){const [a,z]=curve[i-1],[b,Z]=curve[i];if(X<=b)return z+(Z-z)*(X-a)/(b-a||1)}return curve.at(-1)[1]};
    p.point=(x,y,z)=>[x,y,z];const n=Math.max(3,Math.round(w.r/K.board)),t=K.thick/2;
    for(let i=0;i<n;i++){const a=w.r*i/n+.12,b=w.r*(i+1)/n-.12,at=p.out.length,k=1-.09*(i*5%4),m=i*3%2*.16;p.solid([[a,.3],[b,.3],[b,top(b)-.2],[a,top(a)-.2]],-t+m,t-m,'timber');
      for(const f of p.out.slice(at))f.tone=Portal3D.palette.timber.map(c=>c*k)}
    for(let i=1;i<n;i++){const x=w.r*i/n;p.box(x-.3,x+.3,-t*.5,t*.5,.4,Math.min(top(x-.3),top(x+.3))-.3,'shade')}// (the dark of its joints)
    for(const f of [.16,.5,.8]){const z=top(0)*f+.6;p.box(0,w.r*.94,-t-.28,t+.28,z,z+K.strap,'iron');for(let x=1.6;x<w.r*.9;x+=3.1)p.box(x,x+.7,-t-.55,t+.55,z+.4,z+K.strap-.4,'steel')}
    p.box(w.r-2.6,w.r-1.5,-t-.8,t+.8,top(0)*.5+2.6,top(0)*.5+4.2,'iron');
    const M=PX.runSteps(facesMeshSteps(p.out,(f,u,v)=>Portal3D.color(f,u,v),([x,y,z])=>[x/2,z/2,y/2],Build3D.relief));
    g={geo:M.geo,mat:Build3D.lit(this.V.veiled(new THREE.MeshLambertMaterial({map:this.V.tex(M.sheet,true),side:THREE.DoubleSide}),this.W.U),0,1)};this.shapes.set(key,g);return g}
  // (holding t's gates hung, as its ring o stands in the view: its leaves, none where a gate is broken or its own leaf drawn)
  hang(t,o){const Q={o,ways:[]};this.of.set(t,Q);
    for(const q of o.A){const d=q.mod?.R?.detail;if(!d?.gate||d.broken||!d.arch||d.timber&&d.shut||Portal3D.overlay(q))continue;
      for(const w of Gate3D.ways(q,t)){const {geo,mat}=this.shape(w);w.t=t;w.q=q;w.a=0;w.till=0;w.leaves=[-1,1].map(s=>{const m=Detail3D.keep(new THREE.Mesh(geo,mat));m.receiveShadow=true;m.castShadow=false;m.userData.side=s;this.V.scene.add(m);return m});this.turn(w);Q.ways.push(w)}}
    return Q}
  drop(t){const Q=this.of.get(t);if(!Q)return;for(const w of Q.ways)for(const m of w.leaves)this.V.scene.remove(m);this.of.delete(t)}
  /* (a way's leaves turned to how far it is open. A leaf's own x runs from its hinge to the middle: shut, along the gate's face; open,
     back along the passage (ax, ay). The right one is the left one seen from behind) */
  turn(w){const e=w.a*w.a*(3-2*w.a)*GATES3D.swing,c=Math.cos(e),s=Math.sin(e),up=this.up(w),r=w.r/2;
    for(const m of w.leaves){const k=m.userData.side,fx=w.ay?1:0,fy=w.ay?0:1,hx=w.x+k*r*fx,hy=w.y+k*r*fy,dx=-k*fx*c+w.ax*s,dy=-k*fy*c+w.ay*s;m.position.set(hx,up,hy);m.rotation.y=Math.atan2(-dy,dx)}}
  up(w){return w.up=Walls3D.up(this.W.rings.get(w.t)?.bands||new Map(),w.q)}
  // (everyone who walks the map or fights on it, near enough to matter)
  *walkers(x0,y0,x1,y1){const near=o=>o.x>x0&&o.x<x1&&o.y>y0&&o.y<y1;
    for(const o of [P,...worldObjects()]){if(!(o.x>x0-90&&o.x<x1+90&&o.y>y0-90&&o.y<y1+90))continue;const a=marchLive(o);if(!a){if(near(o)&&!(o===P&&(P.stay||P.camp)))yield o;continue}for(const u of a.units)if(!u.dead&&!u.out&&near(u))yield u}
    for(const p of TownFolk.all())if(near(p))yield p;
    for(const f of GateFile.list)for(const u of f.men)if(near(u))yield u;
    for(const m of GuardRun.out)if(near(m))yield m;
    if(B?.world)for(const u of B.units)if(u.hp>0){const q={x:B.world.x0+u.x/B.world.scale,y:B.world.y0+u.y/B.world.scale};if(near(q)){q.of=u;yield q}}}
  // (a look at who is about: a way is held open by one on it, or by one making for it who may pass)
  look(list){const K=GATES3D;let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;for(const [,Q] of list)for(const w of Q.ways){x0=Math.min(x0,w.x);y0=Math.min(y0,w.y);x1=Math.max(x1,w.x);y1=Math.max(y1,w.y)}
    const R=K.lead+20,bar=list.map(([t])=>[TownWall.shutTo(t),!!Gates.stops(t)]),me=marchLive(P)?new Set(marchLive(P).units):null;
    for(const q of this.walkers(x0-R,y0-R,x1+R,y1+R)){const o=q.of||q,p=this.was.get(o),yours=o===P||!!me?.has(o);this.was.set(o,{x:q.x,y:q.y});
      list.forEach(([,Q],i)=>{for(const w of Q.ways){const dx=q.x-w.x,dy=q.y-w.y,along=Math.abs(dx*w.ax+dy*w.ay),off=Math.abs(dx*w.ay-dy*w.ax);if(off>w.r/2+K.side||along>K.lead)continue;
        const on=along<w.half+w.r/2&&off<w.r/2+1,to=p&&Math.hypot(p.x-w.x,p.y-w.y)-Math.hypot(dx,dy)>K.step;
        if(on||to&&!bar[i][0]&&!(yours&&bar[i][1]))w.till=Math.max(w.till,this.t+K.hold)}})}}
  // (a frame: dt s, the quicker the quicker the map runs)
  step(dt){const K=GATES3D,W=this.W;if(!K.on)return;dt*=Math.max(1,G.speed||1);this.t+=dt;
    for(const [t,Q] of this.of)if(W.rings.get(t)!==Q.o)this.drop(t);
    const list=[];for(const [t,o] of W.rings){const Q=this.of.get(t)||this.hang(t,o);if(Q.ways.length)list.push([t,Q])}
    if(!list.length)return;if((this.wait-=dt)<=0){this.wait=K.look;this.look(list)}
    for(const [t,Q] of list)for(const w of Q.ways){const on=W.laid.has(w.q);for(const m of w.leaves)m.visible=on;const to=this.t<w.till?1:0,a=w.a;w.a=to?Math.min(1,a+dt/K.opens):Math.max(0,a-dt/K.shuts);
      if(w.a!==a){if(to&&!a&&on&&yourSight().sees(w.x,w.y,1))sfxAt('gate',w.x,w.y);this.turn(w)}else if(on&&w.up!==this.up(w))this.turn(w)}}
}
