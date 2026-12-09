'use strict';
/* ---------- the garrison's defence in an assault on the ring (doc/FORTIFICATIONS_DESIGN.md §11; the owner, 2026-12-09: "make
   garrisons defense in the fortified walls and structures": towers manned, reinforce and fall back, the gatehouse) ----------
   The defenders of a holding stormed on the map (battle/ringworks.js RingWorks) in squads, each a group of its own (as a camp's
   inside, interior.js squads) at the posts it holds or a place it stands at, its morale its company's (a squad of two shaken
   by a loss as its company of twelve would be). Its shooters over each gate you storm, a watch on every other side, on the
   tower tops on your side (the best posts, facing your ladders), then the walk on your side; its foot in each gate's passage
   behind the leaves and a reserve by the stairs nearest it; its lords and the rest by the hall, their captain's as ever. Every
   WALL_GARRISON.every s it looks: a squad whose stretch fell or whose walk is taken falls back to the next tower's top, one on a
   tower to the court; the gate's line, its gate broken and its men too few or outnumbered, to the court; a post emptied is
   refilled from the reserve, who come up by the stairs or a tower's door; your men at a ladder's foot draw reserve men to its
   head; its shooters turn to the foe nearest them. Each frame the men over a gate drop stones on your men at it and on the
   ram's shed. Its squads are its own to order (g.post: no captain's, commander.js groups); a way in made, its lords roused.
   WALL_GARRISON.on false: the ring's own posting, as before (RingWorks#post) ---------- */
/* WALL_GARRISON, the one table. on; tower: shooters on each open tower top on your side; gate: over each gate you storm; gates:
   the gates you storm, those shut on your side, so many nearest you at most; side: a watch on each other side, so many at most,
   away: of all its shooters at most (a side its shooters leave bare: one of its foot); front: a side is yours whose way out is
   this near the way to you (a cosine); line: of its foot, in the gates' passages; gap: of its reserve sent to hold a breach;
   every: s between its looks; ladder: men sent to a ladder's head; taken: px of the map round a squad its walk is reckoned in;
   over: so many of yours to one of its there take it; gateBreak: a line falls back under this share of its men; stones: the
   men over a gate drop one every so many s (the first after first s) while your men are at it or the ram works it, each of
   yours within r px of its face hurt by hurt, the ram's shed by ram of its hp (smashed at none) */
const WALL_GARRISON={on:true,tower:2,gate:2,gates:2,side:2,away:.3,front:.35,line:.5,gap:.6,every:.4,ladder:3,taken:16,over:2,gateBreak:.5,
  stones:{every:[3,5],first:[2,4],hurt:[8,14],r:28,ram:[18,30],hp:240}};
const WG_OUT={N:[0,-1],E:[1,0],S:[0,1],W:[-1,0]};
class WallGarrison{
  // w: the ring's works (RingWorks); the ways up its towers' doors laid, its squads at their places
  constructor(w){this.w=w;this.sq=[];this.of=new Map();this.heads=new Map();this.n=0;this.t=WALL_GARRISON.every;this.nCourt=0;w.ramHp=w.ramHp0=WALL_GARRISON.stones.hp;w.setDoors();this.place()}
  get team(){return this.sq[0]?.g.team??1}
  // (a squad's men standing and fighting)
  live(q){return B.units.filter(u=>u.grp===q.g.id&&u.hp>0&&!u.rout&&!u.left)}
  // (the reserve's men (each company's a squad), those not at grips)
  reserve(){const foes=fillFoes(this.team);return this.sq.filter(q=>q.kind==='reserve').flatMap(q=>this.live(q)).filter(u=>!fillEngaged(u,foes))}
  // (men m of the reserve made a squad of kind k there (a ladder's head, a breach), its morale its first man's company's)
  spawn(m,kind,o){const r=this.of.get(m[0].grp),q={g:this.split(r.g,m),kind,n0:m.length,...o};this.add(q);q.g.roused=true;this.morale(q,null);
    const R=r.g.resolve;if(q.g.resolve&&R){q.g.resolve.initialCount=Math.max(q.g.resolve.initialCount,R.initialCount);q.g.resolve.initialHP=Math.max(q.g.resolve.initialHP,R.initialHP)}for(const u of m){u.mvId=0;u.tgt=null}return q}
  /* ---- at the start: who goes where (§11.1) */
  place(){const w=this.w,X=WALL_GARRISON,you=w.you,k=w.n*w.cs,c=w.centre(),d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),gs=Object.values(B.groups).filter(g=>g.team!==0&&grpUnits(g.id).length);
    const arc=gs.filter(g=>g.role==='arc'||g.role==='mag'),foot=gs.filter(g=>g.role==='inf'||g.role==='cav'),rest=gs.filter(g=>!arc.includes(g)&&!foot.includes(g));
    const D=d(you,c)||1,ux=(you.x-c.x)/D,uy=(you.y-c.y)/D,front=new Set(Object.keys(WG_OUT).filter(s=>WG_OUT[s][0]*ux+WG_OUT[s][1]*uy>X.front));if(!front.size)front.add(w.sideAt(you.x,you.y));this.front=front;
    // (the gates you storm: those shut on your side, the nearest X.gates; none there, the nearest shut)
    let gates=w.gates.filter(g=>!g.open&&front.has(g.side)).sort((a,b)=>d(a,you)-d(b,you)).slice(0,X.gates);if(!gates.length){const g=w.gateBy(you,true);gates=g?[g]:[]}this.gates=gates;
    const walk=w.posts().filter(p=>w.stand(p)),tops=w.tops().filter(T=>!T.roof),used=new Set(),places=[],shots=arc.flatMap(g=>grpUnits(g.id)),feet=foot.flatMap(g=>grpUnits(g.id));let left=shots.length;
    const take=(pts,n)=>{const o=[];for(const p of pts){if(o.length>=n)break;if(!used.has(p)&&w.stand(p)){used.add(p);o.push(p)}}return o};
    // (a place's posts on more than one length of walk (a gate's leaves cut it): a place each, its men coming and going by their own)
    const P=this.parts(),put=(kind,pts,face,home,pool)=>{const by=new Map();for(const p of pts){const c=P[p.i];if(!by.has(c))by.set(c,[]);by.get(c).push(p)}
      for(const q of by.values()){places.push({kind,pts:q,face,home,men:pool.splice(0,q.length)});if(pool===shots)left-=q.length}};
    const bySec=pts=>{const m=new Map();for(const p of pts){if(!m.has(p.s))m.set(p.s,[]);m.get(p.s).push(p)}return[...m.values()]};
    // (1: over each gate you storm, its towers' tops or the walk beside it, facing out over it)
    for(const g of gates){if(left<=0)break;const m={x:g.x-g.nx*k/2,y:g.y-g.ny*k/2};put('gate',take(w.allPosts().filter(p=>WallRules.before(g,p,k,2*k,g.half+1.5*k)).sort((a,b)=>d(a,m)-d(b,m)),Math.min(left,X.gate)),Math.atan2(g.ny,g.nx),g,shots)}
    // (2: a watch on every other side, one a side in turn, a tower's top first, nearest its middle)
    const sides=Object.keys(WG_OUT).filter(s=>!front.has(s)),cand={},watch={};
    for(const s of sides){const f=s==='N'||s==='S'?p=>Math.abs(p.x-c.x):p=>Math.abs(p.y-c.y);cand[s]=tops.filter(T=>T.side===s).sort((a,b)=>f(a)-f(b)).map(T=>T.slots[0]).concat(walk.filter(p=>p.s.side===s).sort((a,b)=>f(a)-f(b)))}
    const cap=Math.min(left,Math.ceil(shots.length*X.away));let nw=0;for(let r=0;r<X.side;r++)for(const s of sides)if(nw<cap){const q=take(cand[s],1);if(q.length){(watch[s]=watch[s]||[]).push(q[0]);nw++}}
    for(const s of sides)if(watch[s])put('watch',watch[s],Math.atan2(WG_OUT[s][1],WG_OUT[s][0]),s,shots);
    // (3: the open tower tops on your side, nearest you first, their outermost places, facing your ladders)
    const ft=tops.filter(T=>front.has(T.side)).sort((a,b)=>d(a,you)-d(b,you));for(const T of ft){if(left<=0)break;put('tower',take(T.slots,Math.min(left,X.tower)),this.aimOf(T),T,shots)}
    // (4: the walk on your side, nearest you first, a place a stretch; 5: any left, the other tower tops, then the walk anywhere)
    for(const pts of bySec(take(walk.filter(p=>front.has(p.s.side)).sort((a,b)=>d(a,you)-d(b,you)),left)))put('walk',pts,Math.atan2(pts[0].s.ny,pts[0].s.nx),pts[0].s,shots);
    for(const T of tops.filter(T=>!ft.includes(T)).sort((a,b)=>d(a,you)-d(b,you))){if(left<=0)break;put('tower',take(T.slots,Math.min(left,X.tower)),this.aimOf(T),T,shots)}
    for(const pts of bySec(take(walk.slice().sort((a,b)=>d(a,you)-d(b,you)),left)))put('walk',pts,Math.atan2(pts[0].s.ny,pts[0].s.nx),pts[0].s,shots);
    // (foot: X.line of it in the gates' passages behind their leaves, a watch on a side its shooters left bare, the rest the reserve, with any shooters left)
    const nl=Math.min(feet.length,Math.ceil(feet.length*X.line)),blocks=[];
    gates.forEach((g,i)=>{const n=Math.floor(nl/gates.length)+(i<nl%gates.length?1:0),h=w.hold(g);if(n)blocks.push({kind:'line',x:h.x,y:h.y,face:h.face,home:g,men:feet.splice(0,n)})});
    for(const s of sides)if(!watch[s]&&feet.length>1)put('watch',take(cand[s],1),Math.atan2(WG_OUT[s][1],WG_OUT[s][0]),s,feet);
    const g0=gates[0]||you,st=w.stairs.filter(l=>w.K[l.i]).sort((a,b)=>d(a,g0)-d(b,g0))[0],hall=w.a.field({x:w.t.x,y:w.t.y+TILE});
    const rp=st?w.a.openPoint({x:st.x+st.nx*k,y:st.y+st.ny*k},w.T):hall,rm=feet.concat(shots);if(rm.length)blocks.push({kind:'reserve',x:rp.x,y:rp.y,face:st?Math.atan2(-st.ny,-st.nx):Math.atan2(you.y-hall.y,you.x-hall.x),home:st||null,men:rm});
    // (its squads: each place's men, each company's a squad of its own; the first of a company its own group)
    const kept=new Set(),co=new Map(gs.map(g=>[g.id,grpUnits(g.id).filter(u=>!steady(u))]));
    for(const P of [...places,...blocks]){const by=new Map();for(const u of P.men){if(!by.has(u.grp))by.set(u.grp,[]);by.get(u.grp).push(u)}let at=0;
      for(const [id,m] of by){const g=B.groups[id],q={g:kept.has(id)?this.split(g,m):g,kind:P.kind,face:P.face,home:P.home,n0:m.length,co:co.get(id)};kept.add(id);this.add(q);
        if(P.pts){q.pts=P.pts.slice(at,at+m.length);at+=m.length;this.seat(q,m)}else this.block(q,m,P.x+(at?(at&1?1:-1)*24*Math.ceil(at/2):0),P.y,P.face),at++}}
    for(const q of this.sq)this.morale(q,q.co);
    // (its lords and the rest by the hall, as ever: their captain's when roused)
    rest.forEach((g,i)=>this.block({g},grpUnits(g.id),hall.x+(i%2?28:-28),hall.y+Math.floor(i/2)*28,Math.atan2(you.y-hall.y,you.x-hall.x)))}
  // (a squad kept: its group the garrison's to order (post), holding)
  add(q){Object.assign(q.g,{placed:true,post:true,order:'hold',tgt:null,queue:[],mvId:Math.max(1,q.g.mvId||0)});this.sq.push(q);this.of.set(q.g.id,q)}
  // (men m of group g a group of their own (as interior.js squads a camp's))
  split(g,m){const id=g.id.split('~')[0]+'~w'+(++this.n),q=B.groups[id]=new BattleControl(id,g.team,{player:false,ally:g.ally,foe:g.foe,role:g.role,type:g.type,sourceGroupId:g.sourceGroupId,name:g.name,face:g.face,roused:g.roused});
    for(const u of m)u.grp=id;return q}
  // (its morale its company's: as shaken by a loss as the company (men co) it was made from)
  morale(q,co){const m=grpUnits(q.g.id).filter(u=>!steady(u));if(!m.length){delete q.g.resolve;return}const r=q.g.resolve=new BattleResolve(q.g.id,q.g.team,m);
    if(co&&co.length>m.length){r.initialCount=co.length;r.initialHP=Math.max(1,co.reduce((n,u)=>n+u.max,0))}}
  // (at the start: a squad's men m on its posts, a man each, facing face; a block of them at (x, y))
  seat(q,m){const g=q.g,p=q.pts,{x:ax,y:ay}=this.upTo(p);Object.assign(g,{ax,ay,onWall:p});g.face=g.currentFacing=q.face;
    m.forEach((u,i)=>{const o=p[i%p.length];u.x=o.x;u.y=o.y;u.sx=o.x-ax;u.sy=o.y-ay;u.dir=q.face;u.face=Math.cos(q.face)>=0?1:-1;u.mvId=g.mvId})}
  block(q,m,x,y,face){const g=q.g;g.form='line';g.files=Math.max(1,Math.min(4,m.length));g.ax=x;g.ay=y;g.face=g.currentFacing=face;Object.assign(g,{placed:true,order:'hold',tgt:null,queue:[]});
    const sl=formSlots(g.form,m.length,face,g.files,WORLD_BATTLE.sprite);m.forEach((u,i)=>{const o=this.w.a.openPoint({x:x+sl[i][0],y:y+sl[i][1]});u.x=o.x;u.y=o.y;u.sx=o.x-x;u.sy=o.y-y;u.dir=face;u.face=Math.cos(face)>=0?1:-1;u.mvId=g.mvId})}
  // (a tower's top's shooters face the ladder nearest it, else you)
  aimOf(T){const w=this.w,l=w.lad.reduce((a,l)=>!a||Math.hypot(l.x-T.x,l.y-T.y)<Math.hypot(a.x-T.x,a.y-T.y)?l:a,null),to=l||w.you;return Math.atan2(to.y-T.y,to.x-T.x)}
  /* ---- each frame: the stones; every WALL_GARRISON.every s, its look */
  step(dt){this.stones(dt);if((this.t-=dt)>0)return;this.t=WALL_GARRISON.every;this.fallen();this.refill();this.ladders();this.aim()}
  /* (the gatehouse (§11.4): a gate shut, your men at it or the ram at work, one of the garrison over it (on the walk or a tower's
     top beside it): a stone dropped every so many s, each of yours at its face hurt, the ram's shed struck) */
  stones(dt){const D=WALL_GARRISON.stones,w=this.w,k=w.k,h=w.n*w.cs;
    for(const g of w.gates){if(g.open)continue;if(g.stone==null)g.stone=sRand(D.first);if((g.stone-=dt)>0)continue;const ram=w.ram&&B.t-(g.ramT??-9)<.5;let at=ram,over=null;
      for(const u of B.units){if(u.hp<=0||u.left)continue;if(u.team===0){if(!at&&WallRules.before(g,u,D.r*k,4*k,g.half+6*k))at=true}else if(!over&&!u.rout&&w.high(u.x,u.y)&&WallRules.before(g,u,h,2*h,g.half+1.5*h))over=u}
      if(!at||!over){g.stone=.5;continue}g.stone=sRand(D.every);g.stoneT=B.t;
      for(const u of B.units)if(u.team===0&&u.hp>0&&!u.left&&WallRules.before(g,u,D.r*k,4*k,g.half+6*k))w.hurt(u,sRand(D.hurt));
      if(ram&&(w.ramHp-=sRand(D.ram))<=0){w.ram=false;toast('The ram is smashed!','bad');log('Stones from the gatehouse of '+w.t.name+' smash your ram.','bad','war')}
      if(typeof vfx==='function')for(let i=0;i<6;i++){const o=(8+Math.random()*16)*k,a=(Math.random()-.5)*2*g.half;vfx({k:'dust',x:g.x+g.nx*o-g.ny*a,y:g.y+g.ny*o-g.nx*a,vx:(Math.random()-.5)*30,vy:-14-Math.random()*14,r:2,grow:7,life:.9,col:'176,168,156'})}
      if(typeof sfxAt==='function')sfxAt('hit',g.x,g.y,{vol:.6});B.floats.push({x:g.x+g.nx*18*k,y:g.y+g.ny*18*k-Math.abs(g.nx)*g.half-12*k,t:ram?'Stones on the ram!':'Stones!',life:.9,c:'#e0c8a0'})}}
  /* ---- falling back (§11.3): a squad on the wall whose posts are down or whose walk is taken (X.over of yours to one of its
     within X.taken px), from the walk to the next tower top not taken with room, from a tower to the court; the gate's line, or
     a breach's, its gate broken and its men under X.gateBreak of its start or outnumbered so, to the court */
  fallen(){const w=this.w,X=WALL_GARRISON,R=X.taken*w.a.scale;
    for(const q of this.sq){if(q.kind==='court'||q.kind==='reserve'||q.g.resolve?.routed)continue;const m=this.live(q);if(!m.length)continue;const C=centroid(m);
      if(q.pts){const on=q.pts.filter(p=>w.stand(p));if(on.length&&!this.taken(q,C,m.length,R,true))continue;const T=!on.some(p=>p.top)&&this.tower(q,C,m,R);if(T)this.to(q,'back',T.pts,this.aimOf(T.T),T.T);else this.toCourt(q);continue}
      if((q.kind==='line'&&q.home.open||q.kind==='breach')&&(m.length<q.n0*X.gateBreak||this.taken(q,C,m.length,R,false)))this.toCourt(q)}}
  // (your men about point C within R px, on the walk (high) or anywhere: X.over to one of its n and more)
  taken(q,C,n,R,high){let f=0;for(const u of B.units)if(battleEnemy(q.g.team,u)&&u.hp>0&&!u.rout&&!u.left&&Math.abs(u.x-C.x)<R&&Math.abs(u.y-C.y)<R&&Math.hypot(u.x-C.x,u.y-C.y)<R&&(!high||this.w.high(u.x,u.y)))f++;return f>0&&f>=WALL_GARRISON.over*n}
  // (the tower top nearest C on the length of walk squad q's men m stand on, not taken, with room for them: {T, pts}; none: null)
  tower(q,C,m,R){const w=this.w,held=new Set(),P=this.parts(),u=m.find(u=>w.high(u.x,u.y)),at=u?P[w.half(u.x,u.y)]:0;for(const o of this.sq)if(o!==q&&o.pts&&this.live(o).length)for(const p of o.pts)held.add(p);let best=null,bd=Infinity;
    for(const T of w.tops()){const d=Math.hypot(T.x-C.x,T.y-C.y);if(d>=bd||at&&P[T.tiles[0]]!==at)continue;const pts=T.slots.filter(p=>!held.has(p)).slice(0,m.length);if(!pts.length||this.taken(q,T,1,R,true))continue;best={T,pts};bd=d}
    return best}
  // (each half tile's length of the wall: walk and tower tops joined side by side, a gate's leaves or a fallen stretch between two; 0: neither)
  parts(){const w=this.w,K=w.K,S=w.plan.S,P=new Int32Array(S*S),st=[];let n=0;
    for(let i=0;i<S*S;i++){if(P[i]||K[i]!==1&&K[i]!==2)continue;P[i]=++n;st.push(i);
      while(st.length){const j=st.pop(),x=j%S;for(const o of [x<S-1?j+1:-1,x>0?j-1:-1,j+S,j-S])if(o>=0&&o<S*S&&!P[o]&&(K[o]===1||K[o]===2)){P[o]=n;st.push(o)}}}
    return P}
  /* (where a squad at posts pts stands formed (its group's place, g.ax, g.ay): on a tower's top, the middle of its half tiles
     there (its men each straight to his place from it, a body's room on each side: terrain.js slotWay; from a stair's top, aslant
     past the tower's corner, there is none); on the walk, the top of the way up nearest them (a stair, a tower's door) the walk
     runs straight from to their middle, else their middle. Its men each make for his post, straight along the walk once up; its
     group's way (terrain.js groupWay) to that top: up the stair from the ground, not a search the length of the wall from under
     it, cut by the routes' budget) */
  upTo(pts){const w=this.w,S=w.plan.S,gr=w.T.route.foot,c={x:pts.reduce((a,o)=>a+o.x,0)/pts.length,y:pts.reduce((a,o)=>a+o.y,0)/pts.length};let best=null,bd=Infinity;
    if(pts.every(o=>o.top)){const ms=[...new Set(pts.map(o=>o.i))].map(i=>w.mid(i%S,(i-i%S)/S));return{x:ms.reduce((a,m)=>a+m.x,0)/ms.length,y:ms.reduce((a,m)=>a+m.y,0)/ms.length}}
    for(const l of w.stairs.concat(w.doors||[])){if(!w.K[l.i])continue;const m=w.mid(l.i%S,(l.i-l.i%S)/S),d=Math.hypot(m.x-c.x,m.y-c.y);if(d<bd&&lineClear(gr,m.x,m.y,c.x,c.y,gr.wcap||255)){bd=d;best=m}}
    return best||c}
  // (squad q to posts pts, at a run, facing face: kind its now)
  to(q,kind,pts,face,home){const g=q.g,a=this.upTo(pts);q.kind=kind;q.pts=pts;q.home=home;g.moveTo(a.x,a.y,{turn:false,run:true});g.onWall=pts;g.face=face;layForm(g.id)}
  /* (the court it falls back to at last: inside its inner ward's gate where it has one (world/mapplan.js WardWall: its wall no
     fighting wall in the fight, sealed into the ring's line, its gate the one way to its keep), else by the banner in the hall's court) */
  court(){if(this._court)return this._court;const w=this.w,I=w.plan.inner,g=I&&I.gates[0],k=w.n*w.cs;let p;
    if(g){const [ox,oy]=WG_OUT[g.side],m=w.mid(g.x+.5,g.y+.5);p={x:m.x-ox*k*1.5,y:m.y-oy*k*1.5,face:Math.atan2(oy,ox)}}else{const f=w.flag||w.a.field({x:w.t.x,y:w.t.y+TILE});p={x:f.x,y:f.y,face:Math.atan2(w.you.y-f.y,w.you.x-f.x)}}
    const o=w.a.openPoint(p,w.T);return this._court={x:o.x,y:o.y,face:p.face}}
  toCourt(q){const c=this.court(),g=q.g,i=this.nCourt++,o=((i+1)>>1)*(i&1?1:-1)*36,m=this.live(q).length;q.kind='court';q.pts=null;g.form='line';
    g.moveTo(c.x-Math.sin(c.face)*o,c.y+Math.cos(c.face)*o,{run:true,face:c.face,files:Math.max(1,Math.min(4,m))})}
  /* ---- refilling (§11.2): a squad on the wall short of men for its posts standing, the reserve's man nearest it (not at grips)
     to it, up by the stairs or a tower's door: the gate's first, then the towers', the walk's, the ladders' heads, the watch's */
  refill(){const free=this.reserve(),rank={gate:0,tower:1,walk:2,head:3,watch:4};if(!free.length)return;
    for(const q of this.sq.filter(q=>q.pts&&q.kind in rank).sort((a,b)=>rank[a.kind]-rank[b.kind])){if(!free.length)return;if(q.g.resolve?.routed||q.pts.filter(p=>this.w.stand(p)).length<=this.live(q).length)continue;
      const p=q.pts[0];let b=0;free.forEach((u,j)=>{if(Math.hypot(u.x-p.x,u.y-p.y)<Math.hypot(free[b].x-p.x,free[b].y-p.y))b=j});this.join(q,[free.splice(b,1)[0]])}}
  // (men m into squad q, each to his place there, going at once (a move of his own: actors.js relocating))
  join(q,m){for(const u of m){u.grp=q.g.id;u.mvId=0;u.tgt=null}layForm(q.g.id)}
  /* (a ladder up, your men at its foot or on it: X.ladder of the reserve to its head, nearest it first; a squad of their own
     there (its head's places across its half tile of walk), made again from the reserve when they are gone) */
  ladders(){const w=this.w,X=WALL_GARRISON,L=SIEGE_FIGHT.ladder,k=w.k,h=w.n*w.cs;
    for(const l of w.lad){if(!l.up||!w.K[l.i])continue;const q=this.heads.get(l);if(q&&this.live(q).length)continue;
      if(!B.units.some(u=>u.team===0&&u.hp>0&&!u.rout&&!u.left&&WallRules.before(l,u,L.foot*k,4*k,w.cs*k)))continue;
      const free=this.reserve(),m=w.mid(l.hx,l.hy),pts=[-1,0,1].map(j=>({x:m.x-l.ny*j*h/3,y:m.y+l.nx*j*h/3,i:l.i,s:w.secs[w.secOf[l.i]]||null}));
      if(!free.length)continue;free.sort((a,b)=>Math.hypot(a.x-m.x,a.y-m.y)-Math.hypot(b.x-m.x,b.y-m.y));const go=free.slice(0,X.ladder);
      if(q){this.join(q,go);continue}const n=this.spawn(go,'head',{face:Math.atan2(l.ny,l.nx)});this.to(n,'head',pts,n.face,l);this.heads.set(l,n)}}
  // (its shooters on the wall each turned to the foe nearest them in their reach: their arc his way (actors.js inArc))
  aim(){for(const q of this.sq){if(!q.pts)continue;const m=this.live(q),sh=m.filter(u=>u.s.range);if(!sh.length)continue;const C=centroid(sh);let e=null,bd=Math.max(...sh.map(u=>u.s.range));
    for(const u of B.units)if(battleEnemy(q.g.team,u)&&u.hp>0&&!u.rout&&!u.left){const d=Math.hypot(u.x-C.x,u.y-C.y);if(d<bd){bd=d;e=u}}if(e)q.g.face=Math.atan2(e.y-C.y,e.x-C.x)}}
  /* (a way in made at p (a gate down, a stretch fallen: WallRules collapse, breach): its lords and the rest roused, as ever; a
     squad of the wall's left without posts falling back at once; none of its own holding there, X.gap of its reserve to it) */
  gap(p){const w=this.w,X=WALL_GARRISON;for(const g of Object.values(B.groups))if(g.team!==0&&!this.of.has(g.id))g.roused=true;this.fallen();
    if(this.sq.some(q=>(q.kind==='line'||q.kind==='breach')&&this.live(q).length&&Math.hypot(q.g.ax-p.x,q.g.ay-p.y)<2*w.n*w.cs))return;
    const pool=this.reserve(),go=pool.sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y)).slice(0,Math.ceil(pool.length*X.gap));if(!go.length)return;
    const q=this.spawn(go,'breach',{face:p.face,home:p});q.g.form='line';q.g.moveTo(p.x,p.y,{run:true,face:p.face,files:Math.max(1,Math.min(4,go.length))})}
}
