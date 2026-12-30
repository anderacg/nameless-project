'use strict';
/* ---------- a fight on the map with no edge (doc/OPEN_WORLD_FIGHTS_DESIGN.md; the owner, 2026-12-28: "can we just remove the battle
   rings concept then, make it like rts game?") ----------
   Its men stand on the map's own field: every fight's field px are the map's (world px x WORLD_BATTLE.scale, the map's corner 0, 0), so
   a man, a missile, a way or a mark keeps its place whatever is remade under it. Only the grids (terrain, ways, sight) are cut out of
   the map: a window (T.ox, T.oy its corner, field px) that FightGround moves with the men and where they are sent. FightReach: who has a
   foe within reach, who has got away, where the broken run, and when the two sides have parted. Their numbers: EDGELESS (worldbattle.js) */
// (the grids' layers a cell that are read off the map or laid on it: taken over where the old window and the new share ground)
const GROUND_LAYERS=['kind','lvl','up','clim','road','wall','built','wet','lift'];
/* the ground under the fight. rect: its window {c0, r0, C, R}, cells of the whole field. The new window is made beside the one in use, a
   few rows a frame (EDGELESS.ground.ms), the cells both share copied, the rest read off the map, and put in place at once (take): the
   grids are the same objects, so whoever holds one goes on with it */
class FightGround{
  constructor(area,box){this.a=area;this.rect=FightGround.snap(box);this.job=null;this.at=0;this.moves=0}
  static get cells(){return[MW*TILE*WORLD_BATTLE.scale/TERRAIN.cs,MH*TILE*WORLD_BATTLE.scale/TERRAIN.cs]}
  // (the window round a box [x0, y0, x1, y1] of field px: whole blocks, inside the map)
  static snap([x0,y0,x1,y1]){const K=EDGELESS.ground.block,q=TERRAIN.cs*K,[W,H]=FightGround.cells,lo=v=>Math.max(0,Math.floor(v/q)*K),c0=Math.min(lo(x0),W-K),r0=Math.min(lo(y0),H-K);
    return{c0,r0,C:Math.max(K,Math.min(W,Math.ceil(x1/q)*K)-c0),R:Math.max(K,Math.min(H,Math.ceil(y1/q)*K)-r0)}}
  // (a window's grid with nothing read into it yet)
  static bare(w,env){const cs=TERRAIN.cs,N=w.C*w.R,T=new BattleTerrain({cs,C:w.C,R:w.R,kind:new Uint8Array(N),lvl:new Uint8Array(N),up:new Int8Array(N).fill(-1)});T.ox=w.c0*cs;T.oy=w.r0*cs;
    T.c0=CLIMS.indexOf(env.c);T.mix={c0:env.c,c:env.c,t:env.t,w:[]};for(const k of ['clim','road','wall','built','wet'])T[k]=new Uint8Array(N);return T}
  // (the first: the whole of it at once)
  terrain(){const a=this.a,T=FightGround.bare(this.rect,a.env);for(const _ of gridCells(T,T.ox/a.scale,T.oy/a.scale,a.scale,a.ringOf))continue;return T}
  // (is field point p in the window, pad px in from its edges: the map's own edge is no edge of it but for 8 px)
  holds(p,pad=0){const cs=TERRAIN.cs,w=this.rect,[W,H]=FightGround.cells,x0=w.c0*cs,y0=w.r0*cs,x1=x0+w.C*cs,y1=y0+w.R*cs,e=(at,v)=>at?Math.min(8,pad):pad;
    return p.x>=x0+e(!w.c0)&&p.y>=y0+e(!w.r0)&&p.x<=x1-e(w.c0+w.C>=W)&&p.y<=y1-e(w.r0+w.R>=H)}
  /* the ground wanted: men, a box round everyone on the field (a siege's: its ring too, always); all, with where groups are sent and
     those riding in. Both null with no one on it */
  wanted(){const a=this.a,m=[1e9,1e9,-1e9,-1e9],put=(b,x,y)=>{if(x<b[0])b[0]=x;if(y<b[1])b[1]=y;if(x>b[2])b[2]=x;if(y>b[3])b[3]=y},by=new Set();
    if(a.keep){put(m,a.keep[0],a.keep[1]);put(m,a.keep[2],a.keep[3])}
    for(const u of B.units)if(u.hp>0&&!u.left){put(m,u.x,u.y);by.add(u.grp)}if(m[0]>m[2])return{men:null,all:null};
    const all=m.slice();for(const id of by){const g=B.groups[id];if(!g||g.order==='withdraw'||g.order==='rout'||g.order==='charge'||!Number.isFinite(g.ax))continue;put(all,g.ax,g.ay);for(const q of g.queue||[])put(all,q.x,q.y)}
    return{men:m,all}}
  // (how far a man may be sent, field px: the window never wider than EDGELESS.ground.most cells round everyone in the fight)
  // (kept for the frame; not before the first, while men are still being set down)
  limits(){if(this.lim&&B?.t>0&&this.limT===B.t&&this.limN===B?.units.length)return this.lim;const most=EDGELESS.ground.most*TERRAIN.cs,m=B?.world===this.a?this.wanted().men:null,r=this.rect,cs=TERRAIN.cs,b=m||[r.c0*cs,r.r0*cs,(r.c0+r.C)*cs,(r.r0+r.R)*cs];
    this.limT=B?.t;this.limN=B?.units.length;return this.lim=[Math.max(0,Math.min(b[0],b[2]-most)),Math.max(0,Math.min(b[1],b[3]-most)),Math.min(BW,Math.max(b[2],b[0]+most)),Math.min(BH,Math.max(b[3],b[1]+most))]}
  // (box b grown by pad px a side, no wider than the most it may be)
  static grown(b,pad){const most=EDGELESS.ground.most*TERRAIN.cs,g=(lo,hi)=>{const p=Math.max(0,Math.min(pad,(most-(hi-lo))/2));return[lo-p,hi+p]},[x0,x1]=g(b[0],b[2]),[y0,y1]=g(b[1],b[3]);return[x0,y0,x1,y1]}
  covers(b,w=this.rect){const cs=TERRAIN.cs,[W,H]=FightGround.cells;return(b[0]>=w.c0*cs||!w.c0)&&(b[1]>=w.r0*cs||!w.r0)&&(b[2]<=(w.c0+w.C)*cs||w.c0+w.C>=W)&&(b[3]<=(w.r0+w.R)*cs||w.r0+w.R>=H)}
  /* each frame of the fight: anyone, or an order, near the window's edge (EDGELESS.ground.near), or far more of it than is wanted for
     idle s: a new one round the action, ahead px past it. One about to step off the window: finished at once */
  step(){const X=EDGELESS.ground,s=WORLD_BATTLE.scale,cs=TERRAIN.cs,{men,all}=this.wanted();if(!all)return;
    const near=FightGround.grown(all,X.near*s);
    if(this.job&&!this.covers(FightGround.grown(all,X.near*s*.5),this.job.w))this.job=null;
    if(!this.job){const w=FightGround.snap(FightGround.grown(all,X.ahead*s)),r=this.rect,big=!this.a.keep&&w.C*w.R<r.C*r.R*X.slack;if(!big)this.at=B.t;
      if(!this.covers(near)&&(w.c0!==r.c0||w.r0!==r.r0||w.C!==r.C||w.R!==r.R)||big&&B.t-this.at>X.idle)this.job={w,it:this.make(w)};else return}
    const e=2*cs;this.run(!this.covers([men[0]-e,men[1]-e,men[2]+e,men[3]+e])?Infinity:X.ms)}
  // (the ground under box b had at once: an army riding in, whoever is set down on it)
  cover(b){const s=WORLD_BATTLE.scale,m=this.wanted().all,q=m?[Math.min(b[0],m[0]),Math.min(b[1],m[1]),Math.max(b[2],m[2]),Math.max(b[3],m[3])]:b;if(this.covers(b)||!B?.terrain)return;const w=FightGround.snap(FightGround.grown(q,EDGELESS.ground.near*s));this.job={w,it:this.make(w)};this.run(Infinity)}
  run(ms){const t0=performance.now(),J=this.job;let r;do r=J.it.next();while(!r.done&&performance.now()-t0<ms);if(r.done&&this.job===J){this.job=null;this.take(r.value,J.w)}}
  // (its ground changed under it (a gate broken, a wall down): what was being made begins again)
  changed(){this.job=null}
  // (window w made: the cells it shares with the one in use taken over, the rest read off the map, then all that is reckoned from them)
  *make(w){const a=this.a,O=B.terrain,N=FightGround.bare(w,a.env),o=this.rect,dc=o.c0-w.c0,dr=o.r0-w.r0,c0=Math.max(0,dc),c1=Math.min(w.C,dc+o.C),r0=Math.max(0,dr),r1=Math.min(w.R,dr+o.R),k=c1>c0&&r1>r0?{c0,c1,r0,r1}:null;
    yield* gridCells(N,N.ox/a.scale,N.oy/a.scale,a.scale,a.ringOf,k||{c0:0,r0:0,c1:0,r1:0});
    for(const n of GROUND_LAYERS){const L=O[n];if(!L)continue;if(!N[n])N[n]=new L.constructor(w.C*w.R);if(k)FightGround.copy(L,o,N[n],w);yield}
    OutpostTower.lay(N,a,O.towers);yield;yield* N.routes.buildParts(8,BH-8);yield* N.indexRows();N.has=N.grounds();yield;
    for(const who in N.route){const g=N.route[who],p=O.route[who];if(!p||!p.pv)continue;yield* routePrepRows(g);if(p.cl)yield* routeRoomRows(g);if(p.rg)yield* routeRegionRows(g)}
    return N}
  // (layer A of window o into layer Z of window w, where they share ground)
  static copy(A,o,Z,w){const c0=Math.max(o.c0,w.c0),c1=Math.min(o.c0+o.C,w.c0+w.C),r0=Math.max(o.r0,w.r0),r1=Math.min(o.r0+o.R,w.r0+w.R);if(c1<=c0)return Z;
    for(let r=r0;r<r1;r++)Z.set(A.subarray((r-o.r0)*o.C+c0-o.c0,(r-o.r0)*o.C+c1-o.c0),(r-w.r0)*w.C+c0-w.c0);return Z}
  /* put in place: the grid's and the ways' own objects given the new cells, the ways' version kept, so a way already found (its points
     are the field's) is still walked; what was kept by a cell's number (floods, distances, fields, sight lines) forgotten */
  take(N,w){const T=B.terrain,R=T.route,o=this.rect;
    for(const who in N.route){const g=N.route[who],p=R[who];if(!p)continue;const v=p.v,ready=g.pv===g.v,room=g.clv===g.v;Object.assign(p,{cl:null,cm:null,rg:null,mv:null,off:null},g,{v,pv:ready?v:0,clv:room?v:0,dm:null,fl:null});p.memo=new Map();N.route[who]=p}
    delete T.stepDry;for(const k of ['C','R','ox','oy',...GROUND_LAYERS,'solid','step','stepDry','blocky','rows','route','woodSum','sh','shTop','lvlTop','hiSum','has'])if(N[k]!==undefined)T[k]=N[k];T.towers=N.towers;
    for(const u of B.units){if(u.lc)delete u.lc;if(u.sf)u.sf=null;ROUTE_AIM.delete(u)}for(const id in B.groups)if(B.groups[id].flows)delete B.groups[id].flows;for(const s of B.arrows||[])delete s.cell;
    const S=B.sight;if(S?.los){S.los.clear();S.seer.clear()}
    B.works?.moved?.(o,w);this.rect=w;this.lim=null;this.moves++}
}
/* who has a foe within reach (the owner, 2026-11-14: "no battle boundary just based on units range etc"): looked at every EDGELESS.look s.
   u.reached, when a foe still standing was last within reach of him (EDGELESS.foe px of the map, his or the foe's shot, twice that while one
   goes for the other); u.pressed, when he turned to run, or one was last at his heels since (press px). He has got away once loose s pass with none within reach, or
   tire s with none at his heels: wherever he is, never for being past a line (the owner, 2026-10-31: "they will be immortal beyond the
   boundary"). gap: field px between your own standing men and the nearest foe standing; contact: any two foes within reach */
class FightReach{
  constructor(area){this.a=area;this.next=0;this.met=false;this.quiet=0;this.gap=Infinity;this.contact=0;this.clear=false;this.d=new Map();this.goals=new Map();this.plans=0;this.planT=-1}
  // (may one more way be found this frame: EDGELESS.flee.plans of them)
  mayPlan(){if(this.planT!==B.t){this.planT=B.t;this.plans=EDGELESS.flee.plans}return this.plans-->0}
  static here(u){return u.hp>0&&!u.left&&!u.waiting}
  static stands(u){return !u.rout&&!withdrawing(u)}
  loose(u){return u.reached==null?0:Math.max(B.t-u.reached,B.t-(u.pressed??u.reached)-(EDGELESS.tire-EDGELESS.loose))}
  away(u){return this.loose(u)>=EDGELESS.loose}
  // (one who has got away may be let go unseen, or past EDGELESS.gone px of any foe: his side's leaving never shows as a man gone from under your eyes)
  gone(u){return this.away(u)&&u.team!==0&&(!seenBy(0,u)||(this.d.get(u)??Infinity)>EDGELESS.gone*this.a.scale)}
  step(){if(B.t<this.next)return;this.next=B.t+EDGELESS.look;this.scan();this.chase();this.part()}
  /* the chase's end (the owner, 2026-12-29: "the fight would never end if the game keep chasing"): one the game leads (a foe, an ally,
     your own under its captain) goes after a runner, routed or withdrawing, EDGELESS.chase.t s at most, or far px from where he took it
     up; then he lets him go and takes up no runner for rest s (commander.js ArmyTactics.local), nor holds one in the fight unless at
     his heels (scan), so the runner gets away (away) and the fight closes. A shooter still shoots one within his shot; game is hunted
     as before; your own orders are yours, and your hero unless the game has the whole fight (B.auto) */
  static led(u){return (!u.hero||B.auto)&&ArmyTactics.managed(B.groups[u.grp])}
  static shot(u,e){return !!u.s.range&&!u.empty&&Math.hypot(e.x-u.x,e.y-u.y)<=u.s.range}
  static held(u,e){return u.letGo>B.t&&!FightReach.stands(e)&&!e.wildlife&&!FightReach.shot(u,e)}
  chase(){const X=EDGELESS.chase,s=this.a.scale,t=B.t;for(const u of B.units){const e=u.tgt;
      if(!e||!FightReach.here(u)||!(e.hp>0)||e.left||FightReach.stands(e)||e.wildlife||!FightReach.led(u)||FightReach.shot(u,e)){u.chase=null;continue}
      const c=u.chase||(u.chase={t,x:u.x,y:u.y}),k=u.s.mounted?X.cav:1;if(t-c.t<X.t*k&&Math.hypot(u.x-c.x,u.y-c.y)<X.far*k*s)continue;
      u.chase=null;u.letGo=t+X.rest;u.tgt=null}}
  scan(){const X=EDGELESS,s=this.a.scale,R=X.foe*s,P=X.press*s,by=new Map(),D=this.d,t=B.t;D.clear();this.contact=0;this.gap=Infinity;let n=0,sx=0,sy=0;const near=[];
    for(const u of B.units){if(!FightReach.here(u))continue;if(u.reached==null)u.reached=t;if(u.pressed==null||FightReach.stands(u))u.pressed=t;let l=by.get(u.team);if(!l)by.set(u.team,l=[]);l.push({u,st:FightReach.stands(u)&&!u.wildlife,own:yourOwn(u),r:u.s.range&&!u.empty?u.s.range:0,hit:false})}
    const T=[...by];for(let i=0;i<T.length;i++)for(let j=i+1;j<T.length;j++){if(!battleEnemy(T[i][0],T[j][0]))continue;
      for(const a of T[i][1])for(const b of T[j][1]){if(!a.st&&!b.st)continue;const d=Math.hypot(a.u.x-b.u.x,a.u.y-b.u.y);
        if(b.st&&d<(D.get(a.u)??Infinity))D.set(a.u,d);if(a.st&&d<(D.get(b.u)??Infinity))D.set(b.u,d);if(a.st&&b.st&&(a.own||b.own)&&d<this.gap)this.gap=d;
        if(d>P&&(a.st?FightReach.held(a.u,b.u):FightReach.held(b.u,a.u)))continue;// (a runner his pursuer has let go: chase)
        let r=R;if(a.st&&a.r>r)r=a.r;if(b.st&&b.r>r)r=b.r;if(d>r&&(d>2*R||a.u.tgt!==b.u&&b.u.tgt!==a.u))continue;
        a.hit=b.hit=true;if(d<=P){a.u.pressed=b.u.pressed=t}}}
    for(const [,l] of T)for(const a of l)if(a.hit){a.u.reached=t;n++;sx+=a.u.x;sy+=a.u.y;near.push(a.u)}
    this.contact=n;if(n){this.met=true;this.a.focus(sx/n,sy/n,near)}
    // (every one of yours who still stands withdraws and has got away)
    let own=0,out=0;for(const u of B.units)if(yourOwn(u)&&FightReach.here(u)&&!u.rout){own++;if(withdrawing(u)&&this.away(u))out++}this.clear=own>0&&own===out}
  /* the sides parted: no foe standing within part px of any of yours for loose s, and no one in the fight within reach of a foe; away px
     while your allies fight on, or the foe holds a place (a siege's walls, a camp, an outpost): they stay in it, you have left. Your
     withdrawal, at a withdrawal's cost. Not before the two have met (or start s), nor while anyone rides in or waits at a door */
  part(){const b=B,a=this.a,X=EDGELESS;if(b.over||b.hunt||a.pending.length||a.arrivals.length||b.doorOut?.waiting||b.gateOut?.waiting||b.watchCall?.waiting||!this.met&&b.t<X.start||barredNow()||!b.units.some(u=>yourOwn(u)&&FightReach.here(u)&&!u.rout)||this.gap===Infinity){this.quiet=b.t;return}
    // (a siege: how far your own stand from its ring, not from a man of its garrison deep in it)
    let gap=this.gap;const K=a.keep;if(K){let d=Infinity;for(const u of b.units)if(yourOwn(u)&&FightReach.here(u)&&!u.rout)d=Math.min(d,Math.hypot(Math.max(K[0]-u.x,0,u.x-K[2]),Math.max(K[1]-u.y,0,u.y-K[3])));gap=Math.min(gap,d)}
    if(gap<=(this.contact||a.placed()?X.away:X.part)*a.scale){this.quiet=b.t;return}if(b.t-this.quiet<X.loose)return;
    const h=b.hero,g=h&&h.hp>0&&b.groups[h.grp];if(g&&!b.worldTravel){const q=g.queue?.at(-1)||{x:g.ax,y:g.ay};if(Math.hypot(q.x-h.x,q.y-h.y)>X.foe*a.scale)b.worldTravel=a.world(q)}
    b.parted=true;log('You have left them behind.','gold','war');retreatNow()}
  /* where one running makes for: EDGELESS.flee.ways headings round him, far px off, the best by how far it keeps from the foes who stand
     and how straight away it lies, on ground he can reach; one for all of a group who stand together, kept again s. Null: as he runs */
  goal(u,g,foe=null){const F=EDGELESS.flee,s=this.a.scale,far=F.far*s,K=16*g.cs,key=(foe?u.id:u.grp)+'|'+Math.floor(u.x/K)+'|'+Math.floor(u.y/K),old=this.goals.get(key);if(old&&B.t<old.t)return old;
    const E=[];for(const e of B.units)if(e.hp>0&&!e.left&&battleEnemy(u,e)&&FightReach.stands(e)){const d=Math.hypot(e.x-u.x,e.y-u.y);if(d<far*2.5)E.push([d,e])}E.sort((a,b)=>a[0]-b[0]);if(E.length>12)E.length=12;if(foe&&!E.some(q=>q[1]===foe))E.push([Math.hypot(foe.x-u.x,foe.y-u.y),foe]);
    let ax=0,ay=0;for(const [d,e] of E){const w=1/Math.max(1,d*d);ax+=(u.x-e.x)*w;ay+=(u.y-e.y)*w}const l=Math.hypot(ax,ay);if(l>0){ax/=l;ay/=l}else{ax=Math.cos(u.dir||0);ay=Math.sin(u.dir||0)}
    const base=Math.atan2(ay,ax),rg=routeRegions(g),at=routeIx(g,u.x,u.y),here=rg[g.cost[at]?at:Math.max(0,routeNear(g,at))];let best=null,bs=-Infinity;
    for(const L of [far,far/2]){for(let k=0;k<F.ways;k++){const a=base+k*Math.PI*2/F.ways,x=u.x+Math.cos(a)*L,y=u.y+Math.sin(a)*L;if(x<12||y<12||x>BW-12||y>BH-12||!this.a.ground.holds({x,y},g.cs))continue;const i=routeIx(g,x,y);if(!g.cost[i]||rg[i]!==here)continue;
        let nd=far*2;for(const [,e] of E)nd=Math.min(nd,Math.hypot(e.x-x,e.y-y));const v=nd/far+Math.cos(a-base)+(lineClear(g,u.x,u.y,x,y)?F.straight:0);if(v>bs){bs=v;best={x,y}}}if(best)break}
    if(this.goals.size>200)this.goals.clear();const q={to:best,t:B.t+F.again};this.goals.set(key,q);return q}
}
