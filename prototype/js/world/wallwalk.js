'use strict';
/* ---------- you up on a holding's walls in peace (doc/CASTLE_PARTS_DESIGN.md §3.4; the owner, 2026-12-27: "Make sure paths on walls
   are walkable and accessible via stairs or buildings e.g. guardhouse"): a tap on the walk of a holding that lets you in, or on a
   stair, and your band goes to the foot of the best way up (a stair, or a gate tower's door: world/wallstairs.js), you climb it on foot and
   walk the wall where its sentries do (world/wallwatch.js WatchGround's lanes): through the towers by their doors, over the gatehouses,
   out on an open tower's top. Your band and your mount wait below. A tap on the ground, or any other order, and you come down by the
   way nearest where you are bound, the band there to meet you, then go on with it. Never set down from one place to another: only a
   fight, a siege, a camp or a stay takes you off them at once. Your band's place (P) stays on the ground the while; none of it is saved.
   WallWays: the ways of one ring; WallWalk: you on them ---------- */
/* WALL_WALK, the one table. on; near: px from the foot of the way up your band has come to it; band: px off that foot past which it goes
   there to meet you; tap: how near the walk's middle a tap is on it, map px; pace: his pace, a share of the map's (stair: on a
   stair); door: plan px a tower or a gatehouse reaches to the walks that end at it [tower, gate]; foot: plan px before a stair or
   a door its foot lies; gap: plan px of walk with no lane on it he crosses (a lane's end to the next, a ward's wall to the curtain it
   runs out on); clear: px he stops short of a door; by, back: px beside and behind its
   archer he stands on a tower's top; lost: px off the walks he may be when they are laid anew (a stretch brought down); fade: s he takes to go from sight
   at a door and come back at the next; aim: how far
   behind him the 3D view may look for him, in his heights */
const WALL_WALK={on:true,near:80,band:36,tap:9,pace:1,stair:.6,door:[26,44],gap:160,foot:12,clear:16,by:3.5,back:3,lost:20,fade:.2,aim:3};
class WallWays{
  // (the ways of watch w's ring, kept while its grounds are the same)
  static of(w){const G=w&&w.geo;if(!G)return null;const k=[G,...w.wards],o=w.ways;return o&&o.k.length===k.length&&k.every((g,i)=>g===o.k[i])?o:w.ways=new WallWays(w.t,k)}
  /* nodes: {x, y, dz (the middle of the walk from the lane, as a sentry's), z: px up, g: its ground (none: a stair's, the court's),
     hid: inside a tower or a gatehouse, foot: where one goes up from the ground, step: a stair's; to: [[node, px, unseen]]} */
  constructor(t,k){Object.assign(this,{t,k,nodes:[],feet:[]});const p=k[0].p,ends=[],last=[];
    for(const g of k)if(g)for(const b of g.beats){const N=b.pts.map(q=>this.node((q[0]),q[1],q[2]/2,{g,dz:(q[3]||0)/2}));
      N.forEach((n,i)=>{const h=b.hid[i],m=N[i+1]||b.closed&&N[0];if(m&&m!==n)this.join(n,m,h);if(h||!m||i===0||b.hid[i-1])ends.push(n);if(h&&m)ends.push(m)});if(!b.closed)last.push([N[0],N],[N[N.length-1],N])}
    this.lanes=this.nodes.slice();const rooms=[];
    // (inside each tower: to the walks that end at it, to its door on the ground, up to its top where it is open)
    for(const g of k)if(g){const art=g.art,z=g.p.def.wallRow({k:'wall'}).z/2;
      for(const c of art.towers)if(c.drawn)rooms.push({g,c,q:c.q,box:[c.x*TILE,c.y*TILE,c.x*TILE+c.T,c.y*TILE+c.T],z,r:WALL_WALK.door[0]});
      for(const o of art.octs||[])rooms.push({g,box:[o.x-o.a,o.y-o.a,o.x+o.a,o.y+o.a],z,r:WALL_WALK.door[0]});
      for(const h of g.houses){const q=[(h.x-g.ox)*2,(h.y-g.oy)*2],G0=g.p.gates.find(e=>q[0]>=e.x*TILE&&q[0]<=(e.x+e.w)*TILE&&q[1]>=(e.y-1)*TILE&&q[1]<=(e.y+e.h+1)*TILE);if(G0)rooms.push({g,top:h,box:[G0.x*TILE,G0.y*TILE,(G0.x+G0.w)*TILE,(G0.y+G0.h)*TILE],z,r:WALL_WALK.door[1]})}}
    const gap=(b,x,y)=>Math.hypot(Math.max(b[0]-x,0,x-b[2]),Math.max(b[1]-y,0,y-b[3])),apart=(a,b)=>Math.hypot(Math.max(a[0]-b[2],0,b[0]-a[2]),Math.max(a[1]-b[3],0,b[1]-a[3]));
    for(const r of rooms){const b=r.box,n=r.n=this.node((b[0]+b[2])/2,(b[1]+b[3])/2,r.z,{g:r.g,hid:true});
      for(const e of ends)if(e.g===r.g&&gap(b,(e.x-r.g.ox)*2,(e.y-r.g.oy)*2)<=r.r)this.join(n,e,true);
      const top=r.top||r.c&&r.g.tops.find(q=>q.c===r.c&&!q.roof);if(top){const q=this.node((top.x-r.g.ox-WALL_WALK.by)*2,(top.y-r.g.oy)*2,top.z,{g:r.g,top:true,dz:(top.dz||0)-WALL_WALK.back,dep:top.dep,ly:top.ly});this.join(n,q,true)}}
    for(const a of rooms)for(const b of rooms)if(a!==b&&a.g===b.g&&(a.top||b.top)&&!(a.top&&b.top)&&apart(a.box,b.box)<=TILE*2&&!a.n.to.some(e=>e[0]===b.n))this.join(a.n,b.n,true);
    // (a lane's end short of the next, or of a tower: over to it where the wall's top runs unbroken between (as a siege's men do: battle/ringworks.js joined))
    const S=WallStairs.of(p),G0=k[0],top=(a,b)=>{const n=Math.ceil(Math.hypot(b.x-a.x,b.y+b.dz-a.y-a.dz)/2);let hid=false;for(let j=0;j<=n;j++){const s=j/n,x=Math.floor((a.x+(b.x-a.x)*s-G0.ox)/8),y=Math.floor((a.y+a.dz+(b.y+b.dz-a.y-a.dz)*s-G0.oy)/8),i=y*p.S+x,v=S.K?S.K[i]:0;if(v!==1&&v!==2)return-1;if(v===2||S.oct[i])hid=true}return hid?1:0};
    const D=(a,b)=>Math.hypot(b.x-a.x,b.y+b.dz-a.y-a.dz)*2,over=(e,own)=>{for(const m of [...this.lanes,...rooms.map(r=>r.n)].filter(m=>m!==e&&!own.includes(m)&&D(e,m)<=WALL_WALK.gap).sort((a,b)=>D(e,a)-D(e,b))){const h=top(e,m);if(h<0)continue;if(!e.to.some(q=>q[0]===m))this.join(e,m,m.hid||h>0);return}};
    for(const [e,own] of last)if(!e.to.some(q=>q[2]))over(e,own);
    // (the stairs standing, each out on the walk by its head, one on a stretch too short for a lane on to what is either side of it; then the doors on the ground: a gate tower's, a tower's own)
    const F=WALL_WALK.foot,at=Scars.of(t)?.at,down=i=>!!at&&at.includes(p.tile(i%p.S,(i/p.S)|0));
    for(const f of S.flights){if(f.wall.some(down))continue;const g=k.find(g=>g&&(f.I?g.p===f.I:g.p===p));if(!g)continue;const w=f.w/2,N=[[-F,0],[0,0],[f.R,f.z]];if(f.land)N.push([(f.R+f.A)/2,f.z]);
      const L=N.map(([a,z],j)=>{const q=f.at(a,w);return this.node(q[0],q[1],z/2,{step:true,foot:!j})}),h=L[L.length-1];let b=null,bd=WALL_WALK.door[1]/2;
      for(const n of this.lanes)if(n.g===g){const d=Math.hypot(n.x-h.x,n.y+n.dz-h.y);if(d<bd){bd=d;b=n}}L.forEach((n,j)=>{if(j)this.join(L[j-1],n)});if(b)this.join(h,b);else{const c=this.node((f.i%p.S+.5)*TILE,(((f.i/p.S)|0)+.5)*TILE,f.z/2,{g});this.join(h,c);const own=[];for(let k=0;k<2;k++){over(c,own);own.push(...c.to.map(q=>q[0]))}}this.feet.push(L[0])}
    const door=(n,x,y)=>{const hx=Math.floor(x/TILE),hy=Math.floor(y/TILE),i=p.tile(hx,hy);if(!n||i<0||!p.inside(hx,hy)||!passable(tiles[i])||MapPlan.built(i)||MapPlan.water(i))return;const f=this.node(x,y,0,{step:true,foot:true});this.join(f,n,true);this.feet.push(f)};
    for(const d of S.doors){const [dx,dy]=WALL_DIRS[d.side],h=d.n*TILE/2;door(rooms.find(r=>r.q===d.q)?.n,d.x*TILE+h+dx*(h+F),d.y*TILE+h+dy*(h+F))}
    for(const r of rooms)if(r.c&&r.g===k[0])for(const d of r.c.doors)if(d.to==='ground'&&d.tile)door(r.n,d.tile[0]*TILE+d.x0+SETTLE_ART.door.size[0]/2,d.tile[1]*TILE+F)}
  // (a node at plan point (X, Y), z px up; two joined, unseen between them where one is inside)
  node(X,Y,z,o){const [ox,oy]=this.k[0].p.px(0,0),n=Object.assign({x:ox+X/2,y:oy+Y/2,dz:0,z,g:null,to:[]},o);this.nodes.push(n);return n}
  join(a,b,hid=false){const d=Math.hypot(a.x-b.x,a.y+a.dz-b.y-b.dz);a.to.push([b,d,hid]);b.to.push([a,d,hid])}
  // (the lengths from each start [[node, px]] to every node: {D: node to px, by: node to the one before it})
  reach(from){const D=new Map(),by=new Map(),open=new Map(from);while(open.size){let n=null,d=Infinity;for(const [m,e] of open)if(e<d){d=e;n=m}open.delete(n);D.set(n,d);for(const [m,l] of n.to)if(!D.has(m)&&d+l<(open.get(m)??Infinity)){open.set(m,d+l);by.set(m,n)}}return{D,by}}
  static path(R,n){const w=[];for(let m=n;m;m=R.by.get(m))w.unshift(m);return w}
  // (the walk, the top or the stair drawn under the pointer at the map's (x, y): the node that shows nearest it, or null)
  pick(x,y){const T3=typeof World3D!=='undefined'&&World3D.live()&&World3D.V?.o?World3D.V:null,on=(x,y,z,lx,ly)=>{const L=TownWall.liftOn(lx,ly);if(!T3)return[x,y-L-z];const q=T3.P(x,y-L),u=T3.o.up;return[q[0]+u[0]*z,q[1]+u[1]*z]};
    const L0=liftAt(x,y)||0,m=T3?T3.P(x,y-L0):[x,y-L0];let b=null,bd=WALL_WALK.tap;if(T3){const a=T3.P(x+8,y-L0),c=T3.P(x,y+8-L0);bd*=Math.max(Math.hypot(a[0]-m[0],a[1]-m[1]),Math.hypot(c[0]-m[0],c[1]-m[1]))/8}
    for(const n of this.nodes){if(n.hid||n.foot||!(n.z>0)||Math.abs(n.x-x)>160||Math.abs(n.y-y)>240)continue;const q=on(n.x,n.y+(T3?n.dz:0),n.z,n.x,n.y),d=Math.hypot(q[0]-m[0],q[1]-m[1]);if(d<bd){bd=d;b=n}}return b}
  // (where he stands for node n: n itself, or the open walk nearest it clear of a door)
  stand(n){if(n.top||n.step)return n;const D=this.lanes.filter(m=>m.g===n.g&&m.to.some(e=>e[2])),ok=m=>m.g&&!m.top&&!m.hid&&D.every(d=>Math.hypot(d.x-m.x,d.y-m.y)>=WALL_WALK.clear),seen=new Set([n]),q=[n];
    for(const m of q){if(ok(m))return m;for(const [k,,h] of m.to)if(!h&&!k.step&&!seen.has(k)){seen.add(k);q.push(k)}}return n}
}
class WallWalk{
  // now: you up on them (or on your way up or back at the foot); want: your band on its way to the foot {t, goal, foot, x, y}
  static now=null;static want=null;static told=false;
  static hero(){return marchLive(P)?.units.find(u=>u.type==='hero'&&!u.dead)||null}
  // (whether t lets you up on its walls: no foe of yours, not shut, not under siege, its gate open to you)
  static may(t,w){return WALL_WALK.on&&WORLD_BATTLE.on&&!foeAt(t)&&!closedNow(t)&&!w.sg&&!Gates.stops(t)}
  // (a tap at the map's (x, y) on a ring's walk: up to it, or on along it; false: none there, or not yours to walk)
  static tap(x,y){for(const [t,w] of WallWatch.of){const W=WallWays.of(w),n=W&&W.pick(x,y);if(!n||!this.may(t,w))continue;return this.go(t,W,n)}return false}
  static go(t,W,n){n=W.stand(n);const N=this.now;if(N&&N.t===t&&N.W===W){N.send(n);return true}if(N||!this.hero())return false;
    // (the way up soonest there: your band's way to its foot, then the wall's)
    const R=W.reach([[n,0]]),f=W.feet.filter(f=>R.D.has(f)).sort((a,b)=>this.cost(R,a)-this.cost(R,b))[0];if(!f){toast('No way up there: its stairs are down.');return true}
    if(Math.hypot(f.x-P.x,f.y-P.y)>WALL_WALK.band)worldMove(f.x,f.y);this.want={t,W,goal:n,foot:f,x:P.tx,y:P.ty};if(P.tx==null)this.start();return true}
  static cost(R,f,x=P.x,y=P.y){return R.D.get(f)+Math.hypot(f.x-x,f.y-y)}
  static start(){const q=this.want,h=this.hero();this.want=null;if(!h)return;this.now=new WallWalk(q.t,q.W,h);this.now.plan([q.foot,...WallWays.path(q.W.reach([[q.foot,0]]),q.goal).slice(1)]);
    if(!this.told){this.told=true;toast('You climb up onto the walls. Tap along them to walk on, or the ground to come down.')}}
  static step(d){const q=this.want;if(B||P.stay||P.siege||G.dead||heroKept()){this.now=this.want=null;return}if(P.camp)this.now=null;
    if(q){if(P.tx!=null){if(P.tx!==q.x||P.ty!==q.y||G.chase||G.follow)this.want=null}else if(WallWatch.of.get(q.t)?.ways!==q.W||Math.hypot(P.x-q.foot.x,P.y-q.foot.y)>WALL_WALK.near)this.want=null;else this.start()}
    const N=this.now;if(N&&!N.step(d)){this.now=null;N.over()}}
  // (what the view follows while you are up: the ground that shows where you are drawn; in 3D the ground behind you your height hides)
  static cam(){const N=this.now;if(!N)return null;const u=N.u,y=u.y+u.dz,V=World3D.live()&&World3D.V?.o?World3D.V:null;if(!World3D.live())return{x:u.x,y:u.y-u.z};if(!V||!(u.z>0))return{x:u.x,y};
    const o=V.P(u.x,y),a=V.P(u.x+8,y),b=V.P(u.x,y+8),h=u.z,ax=(a[0]-o[0])/8,ay=(a[1]-o[1])/8,bx=(b[0]-o[0])/8,by=(b[1]-o[1])/8,D=ax*by-bx*ay,ux=V.o.up[0]*h,uy=V.o.up[1]*h;if(Math.abs(D)<1e-6)return{x:u.x,y};
    const X=(ux*by-bx*uy)/D,Y=(ax*uy-ux*ay)/D,k=Math.min(1,WALL_WALK.aim*h/(Math.hypot(X,Y)||1));return{x:u.x+X*k,y:y+Y*k}}
  // (your hero of the band drawn: up on the walls, and his mount left below at his place in it; null: he is with it)
  static ents(h,cam){const N=this.now;if(!N)return null;const u=N.u,out=[],a=u.a,L=h.afoot?null:marchLook(h,P);
    if(L&&L.mount){const m=N.mount;m.x=h.x;m.y=h.y;m.dir=h.dir;m.walking=marchWalks(h);m.walk=h.walk;m.mount=L;out.push({x:h.x,y:h.y,own:true,f:()=>drawMountAt(m,cam)})}
    if(a>0){const e={x:u.x,y:u.y,own:true,f:SeenFade.wrap(a,()=>drawMarcher(u,P,cam))};if(u.wall)Object.assign(e,{y:u.dep,lx:u.x,ly:u.ly,py:u.y,dz:u.dz,wall:true});out.push(e)}return out}
  // (his moment on the walls, as marchAct's: px up (a model as high as the stone; a picture's px as the view leans), his step on a stair)
  static act(u){return{pose:u.walking&&u.slope?(u.slope>0?19:23)+marcherStep(u):undefined,dy:ctx.__tape&&!ctx.__tape.units?.on&&World3D.live()?u.z/World3D.V.rise:u.z}}
  /* one walk: u, him (a: how much of him is seen, by his own steps, never the frames'); path: the nodes still before him, at: the node behind him (null: on the ground, walk him there first); home: on his way
     down, then back to his place in the band; then: the order he comes down for {chase, follow, x, y}; led: where the band goes to meet him */
  constructor(t,W,h){Object.assign(this,{t,W,path:[],at:null,home:false,then:null,led:null,call:null,mount:{id:h.id,tied:true},u:{id:h.id,type:'hero',row:h.row,name:h.name,x:h.x,y:h.y,z:0,dz:0,dir:h.dir??0,walking:false,walk:0,wall:false,hid:false,a:1,slope:0,afoot:true,dep:h.y,ly:h.y}})}
  plan(w){this.path=w}
  // (every node's way from where he is: the one behind him, the one before him)
  reach(){const n=this.path[0],u=this.u,d=m=>Math.hypot(m.x-u.x,m.y+m.dz-u.y-u.dz);if(!this.at)return this.W.reach([[n,0]]);return this.W.reach(n?[[this.at,d(this.at)],[n,d(n)]]:[[this.at,0]])}
  route(R,n){const w=WallWays.path(R,n);this.plan(this.at&&w[0]===this.at?(this.u.x===this.at.x&&this.u.y===this.at.y?w.slice(1):w):w)}
  send(n){this.call=null;if(this.home&&!this.at){this.home=false;this.then=null;const h=WallWalk.hero(),f=this.W.feet.slice().sort((a,b)=>Math.hypot(a.x-h.x,a.y-h.y)-Math.hypot(b.x-h.x,b.y-h.y))[0];this.plan([f])}
    const R=this.reach();if(!R.D.has(n))return void toast('The walk does not lead there.');this.home=false;this.then=null;this.stay();this.route(R,n)}
  // (the band stands where it is)
  stay(){if(this.led){this.led=null;P.tx=P.ty=null}}
  // (down for order o: by the foot nearest where it takes you, the band there meanwhile)
  down(o){this.call=null;this.then=o;const g=o.chase||o.follow?.o||(o.x!=null?o:P);this.led=null;if(this.home&&!this.at)return;const R=this.reach(),f=this.W.feet.filter(f=>R.D.has(f)).sort((a,b)=>WallWalk.cost(R,a,g.x,g.y)-WallWalk.cost(R,b,g.x,g.y))[0];
    this.home=true;if(!f){this.gone=true;return}this.route(R,f);if(Math.hypot(f.x-P.x,f.y-P.y)>WALL_WALK.band){const s=Router.open(f.x,f.y,P);P.tx=s.x;P.ty=s.y;P.stuck=0;this.led={x:s.x,y:s.y}}}
  // (an order given while he is up: one of the watch up there with him met where he stands, else down for it)
  orders(){const L=this.led;if(G.chase||G.follow||P.tx!=null&&!(L&&L.x===P.tx&&L.y===P.ty)){const c=G.chase,o={chase:c,follow:G.follow,x:P.tx,y:P.ty};G.chase=G.follow=null;P.tx=P.ty=null;this.led=null;
      if(c instanceof GuardFigure&&c.up()&&c.t===this.t){const R=this.reach(),n=this.by(c.m,R);if(n){this.home=false;this.then=null;this.call=c;this.route(R,n);return}}this.down(o)}}
  by(m,R){let b=null,bd=24;for(const n of this.W.nodes)if(!n.hid&&!n.foot&&R.D.has(n)){const d=Math.hypot(n.x-m.x,n.y-m.y);if(d<bd){bd=d;b=n}}return b&&this.W.stand(b)}
  // (his moment; false: he is with the band again, or the walls are no more his to walk)
  step(d){const h=WallWalk.hero(),w=WallWatch.of.get(this.t),W=WallWays.of(w),u=this.u;if(!h||!W||!this.led&&this.px!=null&&Math.hypot(P.x-this.px,P.y-this.py)>WALL_WALK.near)return false;this.px=P.x;this.py=P.y;
    if(W!==this.W&&!this.lay(W))return false;this.orders();if(w.sg&&!this.home)this.down({});if(this.gone)return false;// (no way down left standing)
    let s=moveStep(MAP_BASE*WALL_WALK.pace,d)*(u.slope?WALL_WALK.stair:1);u.walking=false;u.a=Math.max(0,Math.min(1,u.a+(u.hid?-d:d)/WALL_WALK.fade));
    if(!this.at&&this.path.length&&!this.home){const f=this.path[0];if(!this.ground(f.x,f.y,s))return true;this.at=this.path.shift();s=0}
    while(this.at&&this.path.length&&s>0)s=this.along(s);
    if(this.at&&!this.path.length){if(this.home){if(!this.at.foot)return true;this.at=null;Object.assign(u,{wall:false,z:0,dz:0,slope:0})}else{u.slope=0;if(this.call)this.meet()}}
    return !(!this.at&&this.home&&this.ground(h.x,h.y,s||.01))}
  // (the walk over, however it ends: the band goes on with the order he came down for, or stops where it was led)
  over(){const o=this.then;if(!o)return this.stay();if(o.follow)G.follow=o.follow;if(o.chase&&objKind(o.chase))approach(o.chase);else if(o.x!=null){P.tx=o.x;P.ty=o.y;P.stuck=0}else this.stay()}
  // (s px over the ground to (x, y), round what stands there; true: there)
  ground(x,y,s){const u=this.u,x0=u.x,y0=u.y,l=Math.hypot(x-x0,y-y0);if(l>2.5&&heroWay(u,x,y,Math.min(s,l))<=0){u.x+=(x-x0)/l*Math.min(s,l);u.y+=(y-y0)/l*Math.min(s,l)}const m=Math.hypot(u.x-x0,u.y-y0);if(m>.001){u.walking=true;u.walk+=m;u.dir=Math.atan2(u.y-y0,u.x-x0)}u.dep=u.ly=u.y;return l<=2.5}
  // (s px on toward the next node, his height, his ground line, unseen inside; what is left of s)
  along(s){const u=this.u,a=this.at,b=this.path[0],Y=u.y+u.dz,l=Math.hypot(b.x-u.x,b.y+b.dz-Y),k=l<=s?1:s/l,e=a.to.find(e=>e[0]===b);if(l>.05){u.walking=true;u.walk+=l*k;u.dir=Math.atan2(b.y+b.dz-Y,b.x-u.x)}
    for(const q of ['x','y','z','dz'])u[q]+=(b[q]-u[q])*k;u.wall=true;u.hid=!!(e&&e[2]);u.slope=a.step&&b.step&&Math.abs(a.z-b.z)>1?Math.sign(b.z-a.z):0;this.line(a,b);if(k<1)return 0;this.at=b;this.path.shift();if(!this.path.length)u.hid=!!b.hid;return s-l}
  // (his line on the ground among what is drawn: a top's own, his walk's, a stair's under his feet)
  line(a,b){const u=this.u,g=a.g&&b.g;if(b.dep!=null){u.dep=b.dep;u.ly=b.ly}else if(g){u.dep=b.g.dep((u.x-b.g.ox)*2,(u.y-b.g.oy)*2);u.ly=u.dep-WALL_WATCH.foot-1}else{u.dep=u.y+1;u.ly=u.y}}
  // (the ways laid anew under him: on from the nearest; none near: false)
  lay(W){this.W=W;if(!this.at){this.plan([]);if(!this.home)this.home=true;return true}const u=this.u;let b=null,bd=WALL_WALK.lost;for(const n of W.nodes){const d=Math.hypot(n.x-u.x,n.y-u.y)+Math.abs(n.z-u.z);if(d<bd){bd=d;b=n}}if(!b)return false;const then=this.then,home=this.home;this.at=b;this.path=[b];if(home)this.down(then||{});return true}
  // (come to one of the watch: a word with him, or on after him where he has walked)
  meet(){const c=this.call,u=this.u;if(!c.here()){this.call=null;return}if(Math.hypot(c.m.x-u.x,c.m.y-u.y)<18){this.call=null;u.dir=Math.atan2(c.m.y-u.y,c.m.x-u.x);interact(c);return}const R=this.reach(),n=this.by(c.m,R);if(n&&n!==this.at)this.route(R,n);else this.call=null}
}
Systems.add({name:'wall walk',order:{frame:47},frame:d=>WallWalk.step(d)});
onWorld(()=>{WallWalk.now=WallWalk.want=null});
