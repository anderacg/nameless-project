'use strict';
/* ---------- the garrison's defence in an assault on its walls (doc/FORTIFICATIONS_DESIGN.md §11; the owner, 2026-12-09: "make
   garrisons defense in the fortified walls and structures": towers manned, reinforce and fall back, the gatehouse; round 2,
   the same day, "Do remaining": the towers' rooms, the inner ward a second ring, the straight wall's field (gone with it, 2026-12-10)) ----------
   The defenders of a holding stormed in squads, each a group of its own (as a camp's inside, interior.js squads) at the posts
   it holds or a place it stands at, its morale its company's (a squad of two shaken by a loss as its company of twelve would
   be). Its shooters over each gate you storm, a watch on every other side, on the tower tops on your side (the best posts,
   facing your ladders), in the towers' rooms behind their slits (unseen, each shooting out of its own), then the walk on your
   side; its foot in each gate's passage behind the leaves and a reserve by the stairs nearest it; its lords and the rest by the
   hall, their captain's as ever. Every WALL_GARRISON.every s it looks: a squad whose stretch fell or whose walk is taken falls
   back to the next tower's top, then to its inner ward's wall, then to the court; the gate's line, its gate broken and its men
   too few or outnumbered, to the court; a post emptied is refilled from the reserve, who come up by the stairs or a tower's
   door; your men at a ladder's foot draw reserve men to its head; its shooters turn to the foe nearest them; a room one of yours
   has come into is seen. Each frame the men over a gate drop stones on your men at it and on the ram's shed; the curtain broken,
   its inner wards' gates shut behind it. Its squads are its own to order (g.post: no captain's, commander.js groups); a way in
   made, its lords roused.
   The wall it holds answers a few questions (§11.13; battle/ringworks.js RingWorks, the map's ring: the one siege battle, the
   owner, 2026-12-10): posts, tops, slits, allPosts, stand, lengths, keyAt, climbs,
   headPts, courtAt, hallAt, sideAt, centre, openAt, lowAt, midOf, unit, scale, grid, k; and the rules' own: gates, lad, hold, high,
   hurt, ram, you. WALL_GARRISON.on false: the ring's own posting, as before (RingWorks#post) ---------- */
/* WALL_GARRISON, the one table. on; tower: shooters on each open tower top on your side; gate: over each gate you storm; gates:
   the gates you storm, those shut on your side, so many nearest you at most; side: a watch on each other side, so many at most,
   away: of all its shooters at most (a side its shooters leave bare: one of its foot); front: a side is yours whose way out is
   this near the way to you (a cosine); line: of its foot, in the gates' passages; shut:
   of its foot, behind each other gate of the curtain, the second of them out of the line while it keeps least at each gate you
   storm; guard: men sent to a shut gate with none behind it once yours come within alarm tiles of its face; gap: of its reserve sent to hold a breach;
   every: s between its looks; ladder: men sent to a ladder's head; taken: px of the map round a squad its walk is reckoned in;
   over: so many of yours to one of its there take it; gateBreak: a line falls back under this share of its men; stones: the
   men over a gate drop one every so many s (the first after first s) while your men are at it or the ram works it, each of
   yours within r px of its face hurt by hurt, the ram's shed by ram of its hp (smashed at none); slit: men in the room behind
   each slit of a tower on your side (bowmen: a mage's spell needs none), hit: the odds a shot that strikes one unseen harms him,
   glint: s a slit glints after a shot leaves it; ward: an inner ward's wall a second ring to man (on), its gate shut so many s
   after the curtain is broken (shut), ladders: yours against it then; gallery: a great wall's stretch holds this many times
   its walk's shooters, the rest in its gallery (battle/ringworks.js RingWorks#galleries); lines (a concentric castle's,
   doc/CASTLE_LINES_LEVELS_DESIGN.md §2.4, T2): share, of its shooters on its curtain (a watch) and on its main line (its
   strength) at the start; each line held in turn, outermost first, its gate shut once the line before it is broken, held
   open up to wait s while its men falling back onto it are still outside (yours: s, for men of yours in your defence), none of yours within near tiles of it, its own men in its gateway sent deep tiles in (wait over: stepped in); ram: the ram's pace at its main
   line's gate, in the lists (battle/ringworks.js RingWorks#ramMul) */
const WALL_GARRISON={on:true,tower:2,gate:2,gates:2,side:2,away:.3,front:.35,line:.5,shut:2,least:4,guard:4,alarm:5,gap:.6,every:.4,ladder:3,taken:16,over:2,gateBreak:.5,
  stones:{every:[3,5],first:[2,4],hurt:[8,14],r:28,ram:[18,30],hp:240},slit:{men:1,hit:.25,glint:.35},ward:{on:true,shut:4,ladders:2},gallery:1.5,
  lines:{share:[.35,.65],wait:20,yours:60,near:5,deep:3,ram:.5}};
const WG_OUT={N:[0,-1],E:[1,0],S:[0,1],W:[-1,0]};
class WallGarrison{
  // w: the wall's works (RingWorks); its squads at their places
  constructor(w){this.w=w;this.sq=[];this.of=new Map();this.heads=new Map();this.n=0;this.t=WALL_GARRISON.every;this.nCourt=0;this.shutT=null;w.ramHp=w.ramHp0=WALL_GARRISON.stones.hp;this.place()}
  get team(){return this.sq[0]?.g.team??1}
  // (the team it holds the wall against: the stormers', yours as ever; theirs in your defence, battle/ringworks.js RingWorks atk)
  get atk(){return this.w.atk}
  // (a squad's men standing and fighting)
  live(q){return B.units.filter(u=>u.grp===q.g.id&&u.hp>0&&!u.rout&&!u.left)}
  // (the reserve's men (each company's a squad): all of them, inReserve; those not at grips, reserve)
  inReserve(){return this.sq.filter(q=>q.kind==='reserve').flatMap(q=>this.live(q))}
  reserve(){const foes=fillFoes(this.team);return this.inReserve().filter(u=>!fillEngaged(u,foes))}
  // (men m of the reserve made a squad of kind k there (a ladder's head, a breach), its morale its first man's company's)
  spawn(m,kind,o){const r=this.of.get(m[0].grp),q={g:this.split(r.g,m),kind,n0:m.length,...o};this.add(q);q.g.roused=true;this.morale(q,null);
    const R=r.g.resolve;if(q.g.resolve&&R){q.g.resolve.initialCount=Math.max(q.g.resolve.initialCount,R.initialCount);q.g.resolve.initialHP=Math.max(q.g.resolve.initialHP,R.initialHP)}for(const u of m){u.mvId=0;u.tgt=null}return q}
  /* ---- at the start: who goes where (§11.1) */
  place(){const w=this.w,X=WALL_GARRISON,you=w.you,k=w.unit,c=w.centre(),d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),gs=Object.values(B.groups).filter(g=>g.team!==w.atk&&!g.player&&grpUnits(g.id).length);// (in your defence the garrison and the lords beside it: your own men are yours to place, RingWorks#placeYours)
    const arc=gs.filter(g=>g.role==='arc'||g.role==='mag'),foot=gs.filter(g=>g.role==='inf'||g.role==='cav'),rest=gs.filter(g=>!arc.includes(g)&&!foot.includes(g));
    const D=d(you,c)||1,ux=(you.x-c.x)/D,uy=(you.y-c.y)/D,front=new Set(Object.keys(WG_OUT).filter(s=>WG_OUT[s][0]*ux+WG_OUT[s][1]*uy>X.front));if(!front.size)front.add(w.sideAt(you.x,you.y));for(const l of w.lad)if(l.army||l.flank)front.add(w.sideAt(l.x,l.y));this.front=front;// (l.flank, l.army: the second flank's ladder and one beside an army of yours, at another side maybe: RingWorks#setLadders)
    // (the gates you storm: those shut on your side, the nearest X.gates; none there, the nearest shut)
    let gates=w.gates.filter(g=>!g.open&&!g.ward&&front.has(g.side)).sort((a,b)=>d(a,you)-d(b,you)).slice(0,X.gates);if(!gates.length){const g=w.gateBy(you,true);gates=g?[g]:[]}this.gates=gates;
    // (the curtain's only: an inner ward's wall is manned by those who fall back to it)
    const walk=w.posts().filter(p=>w.stand(p)&&!p.ward),tops=w.tops().filter(T=>!T.roof&&!T.ward),used=new Set(),places=[],shots=arc.flatMap(g=>grpUnits(g.id)),feet=foot.flatMap(g=>grpUnits(g.id));
    // (a concentric castle's: its main line's share of its shooters, on its walk and drums from the start (RingWorks rows))
    const R0=w.rows&&w.rows.length>1?w.rows[0]:null,inner=R0?shots.splice(Math.round(shots.length*X.lines.share[0])):[];let left=shots.length;
    const take=(pts,n)=>{const o=[];for(const p of pts){if(o.length>=n)break;if(!used.has(p)&&w.stand(p)){used.add(p);o.push(p)}}return o};
    // (a place's posts on more than one length of walk (a gate's leaves cut it): a place each, its men coming and going by their own)
    const P=w.lengths(),put=(kind,pts,face,home,pool)=>{const by=new Map();for(const p of pts){const c=P[p.i];if(!by.has(c))by.set(c,[]);by.get(c).push(p)}
      for(const q of by.values()){places.push({kind,pts:q,face,home,men:pool.splice(0,q.length)});if(pool===shots)left-=q.length}};
    const o0=h=>h.tiles&&h.slots?this.aimOf(h):Math.atan2(h.ny,h.nx),bySec=pts=>{const m=new Map();for(const p of pts){if(!m.has(p.s))m.set(p.s,[]);m.get(p.s).push(p)}return[...m.values()]};
    // (1: over each gate you storm, its towers' tops or the walk beside it, facing out over it)
    for(const g of gates){if(left<=0)break;const m={x:g.x-g.nx*k/2,y:g.y-g.ny*k/2};put('gate',take(w.allPosts().filter(p=>!p.ward&&!(p.top&&p.top.roof)&&WallRules.before(g,p,k,2*k,g.half+1.5*k)).sort((a,b)=>d(a,m)-d(b,m)),Math.min(left,X.gate)),Math.atan2(g.ny,g.nx),g,shots)}
    // (2: a watch on every other side, one a side in turn, a tower's top first, nearest its middle)
    const sides=Object.keys(WG_OUT).filter(s=>!front.has(s)),cand={},watch={};
    for(const s of sides){const f=s==='N'||s==='S'?p=>Math.abs(p.x-c.x):p=>Math.abs(p.y-c.y);cand[s]=tops.filter(T=>T.side===s).sort((a,b)=>f(a)-f(b)).map(T=>T.slots[0]).concat(walk.filter(p=>p.s.side===s).sort((a,b)=>f(a)-f(b)))}
    const cap=Math.min(left,Math.ceil(shots.length*X.away));let nw=0;for(let r=0;r<X.side;r++)for(const s of sides)if(nw<cap){const q=take(cand[s],1);if(q.length){(watch[s]=watch[s]||[]).push(q[0]);nw++}}
    for(const s of sides)if(watch[s])put('watch',watch[s],Math.atan2(WG_OUT[s][1],WG_OUT[s][0]),s,shots);
    const wk=walk.filter(p=>front.has(p.s.side)).sort((a,b)=>d(a,you)-d(b,you));
    // (3: the open tower tops on your side, nearest you first, their outermost places, facing your ladders)
    const ft=tops.filter(T=>front.has(T.side)).sort((a,b)=>d(a,you)-d(b,you));for(const T of ft){if(left<=0)break;put('tower',take(T.slots,Math.min(left,X.tower)),this.aimOf(T),T,shots)}
    // (3b, §11.10: the rooms behind the slits of the towers on your side, open or roofed, nearest you first: X.slit.men of its bowmen each, facing out of it)
    const bows=shots.filter(u=>B.groups[u.grp].role==='arc');
    for(const sl of w.slits().filter(o=>!o.T.ward&&front.has(o.T.side)&&w.stand(o)).sort((a,b)=>d(a,you)-d(b,you))){if(left<=0||!bows.length)break;const m=bows.splice(0,X.slit.men);for(const u of m)shots.splice(shots.indexOf(u),1);left-=m.length;
      places.push({kind:'room',pts:m.map(()=>sl),face:Math.atan2(sl.ny,sl.nx),home:sl,men:m})}
    // (3c: a great wall's gallery on your side (RingWorks#galleries): its loops' rooms, nearest you first, sl.men of its bowmen each,
    // abreast in it; of the shooters left a share as its walk holds X.gallery times as many (half again: a third in its gallery))
    const bl=bows.filter(u=>shots.includes(u)).slice(0,Math.round(left*(1-1/(X.gallery||1))));for(const sl of w.galleries().filter(o=>front.has(o.T.side)&&w.stand(o)).sort((a,b)=>d(a,you)-d(b,you))){if(left<=0||!bl.length)break;const m=bl.splice(0,sl.men);for(const u of m)shots.splice(shots.indexOf(u),1);left-=m.length;
      places.push({kind:'room',pts:m.map((_,j)=>({...sl,x:sl.x-sl.ny*(j-(m.length-1)/2)*k/8,y:sl.y+sl.nx*(j-(m.length-1)/2)*k/8})),face:Math.atan2(sl.ny,sl.nx),home:sl,men:m})}
    // (4: the walk on your side, nearest you first, a place a stretch; 5: any left, the other tower tops, then the walk anywhere)
    for(const pts of bySec(take(wk,left)))put('walk',pts,Math.atan2(pts[0].s.ny,pts[0].s.nx),pts[0].s,shots);
    for(const T of tops.filter(T=>!ft.includes(T)).sort((a,b)=>d(a,you)-d(b,you))){if(left<=0)break;put('tower',take(T.slots,Math.min(left,X.tower)),this.aimOf(T),T,shots)}
    for(const pts of bySec(take(walk.slice().sort((a,b)=>d(a,you)-d(b,you)),left)))put('walk',pts,Math.atan2(pts[0].s.ny,pts[0].s.nx),pts[0].s,shots);
    // (6: a concentric castle's main line, nearest you first, a place a stretch or drum's top; any it has no post for, the reserve's)
    if(R0){const on=o=>{const W=o.ward||o.top&&o.top.ward;return !!W&&R0.includes(W)},mp=take(w.allPosts().filter(o=>on(o)&&!(o.top&&o.top.roof)).sort((a,b)=>d(a,you)-d(b,you)),inner.length),by=new Map();
      for(const o of mp){const h=o.top||o.s;if(!by.has(h))by.set(h,[]);by.get(h).push(o)}
      for(const [h,pts] of by)put('ward',pts,o0(h),h,inner);shots.push(...inner)}
    // (foot: X.line of it in the gates' passages behind their leaves, a watch on a side its shooters left bare, the rest the reserve, with any shooters left)
    // (guards behind every other shut gate of the curtain, X.shut each, nearest you first (the owner, 2026-12-27: "Make sure there's a guard
    // defends gates", "Guard should be atleast two person right?"): the first at each out of the reserve, one man left it; the others out
    // of the line, while it keeps X.least at each gate you storm)
    let nl=Math.min(feet.length,Math.ceil(feet.length*X.line)),spare=feet.length-nl-1;const blocks=[],stand=(g,n)=>{const h=w.hold(g);if(n)blocks.push({kind:'line',x:h.x,y:h.y,face:h.face,home:g,men:feet.splice(0,n)})},
      shut=w.gates.filter(g=>!g.open&&!g.ward&&!gates.includes(g)).sort((a,b)=>d(a,you)-d(b,you)),men=shut.map(()=>spare-->0?1:0);
    for(let r=1;r<X.shut;r++)shut.forEach((g,i)=>{if(men[i]===r&&nl>X.least*gates.length){nl--;men[i]++}});
    gates.forEach((g,i)=>stand(g,Math.floor(nl/gates.length)+(i<nl%gates.length?1:0)));shut.forEach((g,i)=>stand(g,men[i]));
    for(const s of sides)if(!watch[s]&&feet.length>1)put('watch',take(cand[s],1),Math.atan2(WG_OUT[s][1],WG_OUT[s][0]),s,feet);
    const g0=gates[0]||you,st=w.climbs().filter(l=>!l.ward).sort((a,b)=>d(a,g0)-d(b,g0))[0],hall=w.hallAt();
    const rp=st?w.openAt({x:st.x+st.nx*k,y:st.y+st.ny*k}):hall,rm=feet.concat(shots);if(rm.length)blocks.push({kind:'reserve',x:rp.x,y:rp.y,face:st?Math.atan2(-st.ny,-st.nx):Math.atan2(you.y-hall.y,you.x-hall.x),home:st||null,men:rm});
    // (its squads: each place's men, each company's a squad of its own; the first of a company its own group)
    const kept=new Set(),co=new Map(gs.map(g=>[g.id,grpUnits(g.id).filter(u=>!steady(u))]));
    for(const P of [...places,...blocks]){const by=new Map();for(const u of P.men){if(!by.has(u.grp))by.set(u.grp,[]);by.get(u.grp).push(u)}let at=0;
      for(const [id,m] of by){const g=B.groups[id],q={g:kept.has(id)?this.split(g,m):g,kind:P.kind,face:P.face,home:P.home,n0:m.length,co:co.get(id)};kept.add(id);this.add(q);
        if(P.kind==='room'){q.slit=P.home;for(const u of m){u.slit=P.home;u.residentHidden=true}}
        if(P.kind==='ward'){q.line=1;q.inWard=true}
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
  block(q,m,x,y,face){const g=q.g,w=this.w;g.form='line';g.files=Math.max(1,Math.min(4,m.length));g.ax=x;g.ay=y;g.face=g.currentFacing=face;Object.assign(g,{placed:true,order:'hold',tgt:null,queue:[]});
    const sl=formSlots(g.form,m.length,face,g.files,w.k);m.forEach((u,i)=>{const o=w.lowAt({x:x+sl[i][0],y:y+sl[i][1]});u.x=o.x;u.y=o.y;u.sx=o.x-x;u.sy=o.y-y;u.dir=face;u.face=Math.cos(face)>=0?1:-1;u.mvId=g.mvId})}
  // (a tower top's shooters face the ladder nearest it, else you)
  aimOf(T){const w=this.w,l=w.lad.reduce((a,l)=>!a||Math.hypot(l.x-T.x,l.y-T.y)<Math.hypot(a.x-T.x,a.y-T.y)?l:a,null),to=l||w.you;return Math.atan2(to.y-T.y,to.x-T.x)}
  /* ---- each frame: the stones, an inner ward's gate shutting; every WALL_GARRISON.every s, its look */
  step(dt){this.stones(dt);this.wardStep(dt);if((this.t-=dt)>0)return;this.t=WALL_GARRISON.every;this.fallen();this.guard();this.refill();this.ladders();this.shift();this.aim();this.rooms()}
  /* (its reserve behind the front most threatened (battle/siegefronts.js; doc/COMMANDER_DESIGN.md): every SIEGE_FRONTS.reserve.every
     s the stormers at each front counted; one with reserve.least or more of them, and reserve.lead times those at the front it stands
     behind: its squads run to the stairs nearest that front (none at grips moved), so the gate guard, the ladder heads and the
     refills come from there; a front that is a way through (a breach, a gate broken open): to stand inside it (RingWorks#hold).
     A feint at one front draws it from another) */
  shift(){const F=B.fronts,X=SIEGE_FRONTS.reserve;if(!F||(this.rt=(this.rt||0)-WALL_GARRISON.every)>0)return;this.rt=X.every;
    const w=this.w,k=w.unit,d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),C=F.tally(),T=F.usable().map(f=>({f,n:C.get(f.id).near})).sort((a,b)=>b.n-a.n)[0],n0=this.rAt&&C.get(this.rAt)?.near||0;
    if(!T||T.f.id===this.rAt||T.n<X.least||T.n<n0*X.lead)return;const foes=fillFoes(this.team),sq=this.sq.filter(q=>q.kind==='reserve'&&this.live(q).length&&!this.live(q).some(u=>fillEngaged(u,foes)));if(!sq.length)return;
    const p=F.place(T.f),thr=F.through(T.f),st=thr?null:w.climbs().filter(l=>F.inLine(l)).sort((a,b)=>d(a,p)-d(b,p))[0],to=thr?w.hold(p):st?w.openAt({x:st.x+st.nx*k,y:st.y+st.ny*k}):w.hallAt();this.rAt=T.f.id;
    for(const q of sq){q.home=st||null;if(st)q.face=Math.atan2(-st.ny,-st.nx);else if(thr)q.face=to.face;q.g.moveTo(to.x,to.y,{run:true,face:q.face})}}
  /* (the gatehouse (§11.4): a gate shut, your men at it or the ram at work, one of the garrison over it (on the walk or a tower's
     top beside it): a stone dropped every so many s, each of yours at its face hurt, the ram's shed struck) */
  stones(dt){const D=WALL_GARRISON.stones,w=this.w,k=w.k,h=w.unit;
    for(const g of w.gates){if(g.open)continue;if(g.stone==null)g.stone=sRand(D.first);if((g.stone-=dt)>0)continue;const ram=w.ram&&B.t-(g.ramT??-9)<.5;let at=ram,over=null;
      for(const u of B.units){if(u.hp<=0||u.left)continue;if(u.team===this.atk){if(!at&&WallRules.before(g,u,D.r*k,4*k,g.half+6*k))at=true}else if(!over&&!u.rout&&w.high(u.x,u.y)&&WallRules.before(g,u,h,2*h,g.half+1.5*h))over=u}
      if(!at||!over){g.stone=.5;continue}g.stone=sRand(D.every);g.stoneT=B.t;
      for(const u of B.units)if(u.team===this.atk&&u.hp>0&&!u.left&&WallRules.before(g,u,D.r*k,4*k,g.half+6*k))w.hurt(u,sRand(D.hurt));
      if(ram&&(w.ramHp-=sRand(D.ram))<=0){const c=w.mine?'bad':'good';w.ram=false;w.ramLost=true;toast('The ram is smashed!',c);log('Stones from the gatehouse of '+w.t.name+' smash '+(w.mine?'your':'their')+' ram.',c,'war')}
      if(typeof vfx==='function')for(let i=0;i<6;i++){const o=(8+Math.random()*16)*k,a=(Math.random()-.5)*2*g.half;vfx({k:'dust',x:g.x+g.nx*o-g.ny*a,y:g.y+g.ny*o-g.nx*a,vx:(Math.random()-.5)*30,vy:-14-Math.random()*14,r:2,grow:7,life:.9,col:'176,168,156'})}
      if(typeof sfxAt==='function')sfxAt('hit',g.x,g.y,{vol:.6});B.floats.push({x:g.x+g.nx*18*k,y:g.y+g.ny*18*k-Math.abs(g.nx)*g.half-12*k,t:ram?'Stones on the ram!':'Stones!',life:.9,c:'#e0c8a0'})}}
  /* ---- falling back (§11.3): a squad on the wall whose posts are down or whose walk is taken (X.over of yours to one of its
     within X.taken px), from the walk to the next tower top not taken with room, else to its inner ward's wall (§11.12: by the
     ward's court, then up its stairs), else to the court; the gate's line, or a breach's, its gate broken and its men under X.gateBreak of its start or outnumbered so, to
     the court. A concentric castle's line broken (doc/CASTLE_LINES_LEVELS_DESIGN.md §2.7), its squads (cut) back to its next
     line, its towers left, through that line's gate before it shuts */
  fallen(){const w=this.w,X=WALL_GARRISON,R=X.taken*w.scale;
    for(const q of this.sq){if(q.kind==='reserve'||q.kind==='out'||q.g.resolve?.routed)continue;const m=this.live(q);if(!m.length)continue;const C=centroid(m);
      if(q.down){if(Math.hypot(C.x-q.down.x,C.y-q.down.y)<w.unit||!m.some(u=>w.high(u.x,u.y))){q.down=null;this.court(q)}continue}if(q.kind==='court')continue;
      if(q.pts){const on=q.pts.filter(p=>w.stand(p)),L=w.rows&&w.rows[q.line||0],cut=!!L&&w.rows.length>1&&(q.line||0)<(this.down||0);if(on.length&&!cut&&!this.taken(q,C,m.length,R,true))continue;const T=!cut&&!on.some(p=>p.top)&&this.tower(q,C,m,R),W=!T&&L&&this.ward(q,C,m,R,L);
        if(T)this.to(q,'back',T.pts,this.aimOf(T.T),T.T);else if(W){q.toL=L;this.toCourt(q,'toWard');q.inWard=true;q.line=(q.line||0)+1}else this.toCourt(q);continue}
      // (bound for its inner ward's wall: by its court first (a way the routes' budget finds; a concentric castle's line's, inside
      // its gate), then up onto the posts nearest it)
      if(q.kind==='toWard'){const L=q.toL,c=this.courtOf(q);if(Math.hypot(C.x-c.x,C.y-c.y)>2*w.unit)continue;const W=this.ward(q,C,m,R,L);if(W)this.to(q,'ward',W.pts,W.face,W.home);else q.kind='court';continue}
      if((q.kind==='line'&&q.home.open||q.kind==='breach')&&(m.length<q.n0*X.gateBreak||this.taken(q,C,m.length,R,false)))this.toCourt(q)}}
  // (your men about point C within R px, on the walk (high) or anywhere: X.over to one of its n and more)
  taken(q,C,n,R,high){let f=0;for(const u of B.units)if(battleEnemy(q.g.team,u)&&u.hp>0&&!u.rout&&!u.left&&Math.abs(u.x-C.x)<R&&Math.abs(u.y-C.y)<R&&Math.hypot(u.x-C.x,u.y-C.y)<R&&(!high||this.w.high(u.x,u.y)))f++;return f>0&&f>=WALL_GARRISON.over*n}
  // (posts held by a squad of its other than q with men)
  held(q){const s=new Set();for(const o of this.sq)if(o!==q&&o.pts&&this.live(o).length)for(const p of o.pts)s.add(p);return s}
  // (the tower top nearest C on the length of walk squad q's men m stand on (on an inner ward's wall, one of its), not taken, with room for them: {T, pts}; none: null)
  tower(q,C,m,R){const w=this.w,held=this.held(q),P=w.lengths(),u=m.find(u=>w.high(u.x,u.y)),at=u?P[w.keyAt(u.x,u.y)]:0;let best=null,bd=Infinity;
    for(const T of w.tops()){const d=Math.hypot(T.x-C.x,T.y-C.y);if(d>=bd||at&&P[T.tiles[0]]!==at||q.inWard&&!T.ward)continue;const pts=T.slots.filter(p=>!held.has(p)).slice(0,m.length);if(!pts.length||this.taken(q,T,1,R,true))continue;best={T,pts};bd=d}
    return best}
  /* (§11.12: an inner ward's wall's posts nearest C free for squad q's men m, on one stretch or drum's top, not taken: {pts, face, home};
     none: null. L: the wards of the line it falls back to (RingWorks rows; any ward's where it is not given)) */
  ward(q,C,m,R,L){const w=this.w;if(!w.wards||!w.wards.length)return null;const held=this.held(q),d=p=>Math.hypot(p.x-C.x,p.y-C.y),of=p=>p.ward||p.top&&p.top.ward;
    const ps=w.allPosts().filter(p=>of(p)&&(!L||L.includes(of(p)))&&w.stand(p)&&!held.has(p)).sort((a,b)=>d(a)-d(b));
    for(const p0 of ps){if(this.taken(q,p0,1,R,true))continue;const same=ps.filter(p=>p.top?p.top===p0.top:p.s===p0.s).sort((a,b)=>Math.hypot(a.x-p0.x,a.y-p0.y)-Math.hypot(b.x-p0.x,b.y-p0.y)).slice(0,m.length);
      return{pts:same,face:p0.top?this.aimOf(p0.top):Math.atan2(p0.s.ny,p0.s.nx),home:p0.top||p0.s}}
    return null}
  /* (where a squad at posts pts stands formed (its group's place, g.ax, g.ay): on a tower's top (or in its room), the middle of
     its half tiles there (its men each straight to his place from it, a body's room on each side: terrain.js slotWay; from a
     stair's top, aslant past the tower's corner, there is none); on the walk, the top of the way up nearest them (a stair, a
     tower's door) the walk runs straight from to their middle, else their middle. Its men each make for his post, straight
     along the walk once up; its group's way (terrain.js groupWay) to that top: up the stair from the ground, not a search the
     length of the wall from under it, cut by the routes' budget) */
  upTo(pts){const w=this.w,gr=w.grid,c={x:pts.reduce((a,o)=>a+o.x,0)/pts.length,y:pts.reduce((a,o)=>a+o.y,0)/pts.length};let best=null,bd=Infinity;
    if(pts.every(o=>o.top)){const ms=[...new Set(pts.map(o=>o.i))].map(i=>w.midOf(i));return{x:ms.reduce((a,m)=>a+m.x,0)/ms.length,y:ms.reduce((a,m)=>a+m.y,0)/ms.length}}
    for(const l of w.climbs()){const m=l.top,d=Math.hypot(m.x-c.x,m.y-c.y);if(d<bd&&lineClear(gr,m.x,m.y,c.x,c.y,gr.wcap||255)){bd=d;best=m}}
    return best||c}
  // (squad q to posts pts, at a run, facing face: kind its now; seen again, out of any room)
  to(q,kind,pts,face,home){const g=q.g,a=this.upTo(pts);q.kind=kind;q.pts=pts;q.home=home;this.unhide(q);g.moveTo(a.x,a.y,{turn:false,run:true});g.onWall=pts;g.face=face;layForm(g.id)}
  unhide(q){for(const u of this.live(q))u.residentHidden=false}
  /* (squad q to the court (kind its now): from the wall, down the way nearest it on its own length of walk first (down: its foot),
     then across (court); a way the routes' budget finds, where one from the wall's far side to the court is cut) */
  toCourt(q,kind='court'){const w=this.w,m=this.live(q),u=m.find(u=>w.high(u.x,u.y));q.kind=kind;q.pts=null;this.unhide(q);
    if(u){const P=w.lengths(),at=P[w.keyAt(u.x,u.y)],cl=w.climbs().filter(l=>!l.ward),d=l=>Math.hypot(l.x-u.x,l.y-u.y),l=(cl.filter(l=>P[l.i]===at).length?cl.filter(l=>P[l.i]===at):cl).sort((a,b)=>d(a)-d(b))[0];
      if(l){const f=q.down=w.openAt({x:l.x+l.nx*w.unit,y:l.y+l.ny*w.unit});q.g.form='line';q.g.moveTo(f.x,f.y,{run:true,files:Math.max(1,Math.min(4,m.length))});return}}
    this.court(q)}
  // (where squad q gathers: bound for a concentric castle's line, inside that line's gate; else the court)
  courtOf(q){const w=this.w,L=q.kind==='toWard'&&q.toL;return L&&L.length===1&&w.rows.length>1?w.courtAt(L[0]):w.courtAt()}
  court(q){const c=this.courtOf(q),g=q.g,i=this.nCourt++,o=((i+1)>>1)*(i&1?1:-1)*36,m=this.live(q).length;g.form='line';
    g.moveTo(c.x-Math.sin(c.face)*o,c.y+Math.cos(c.face)*o,{run:true,face:c.face,files:Math.max(1,Math.min(4,m))})}
  /* ---- refilling (§11.2): a squad on the wall short of men for its posts standing, the reserve's man nearest it (not at grips)
     to it, up by the stairs or a tower's door: the gate's first, then the towers', the rooms', the walk's (an inner ward's
     with it), the ladders' heads, the watch's */
  refill(){const free=this.reserve(),rank={gate:0,tower:1,room:2,walk:3,ward:3,head:4,watch:5};if(!free.length)return;
    for(const q of this.sq.filter(q=>q.pts&&q.kind in rank).sort((a,b)=>rank[a.kind]-rank[b.kind])){if(!free.length)return;if(q.g.resolve?.routed||q.pts.filter(p=>this.w.stand(p)).length<=this.live(q).length)continue;
      const p=q.pts[0];let b=0;free.forEach((u,j)=>{if(Math.hypot(u.x-p.x,u.y-p.y)<Math.hypot(free[b].x-p.x,free[b].y-p.y))b=j});this.join(q,[free.splice(b,1)[0]])}}
  // (men m into squad q, each to his place there, going at once (a move of his own: actors.js relocating))
  join(q,m){for(const u of m){u.grp=q.g.id;u.mvId=0;u.tgt=null;if(q.slit)u.slit=q.slit}layForm(q.g.id)}
  /* (a gate of the curtain still shut, yours at its face (X.alarm tiles out) and no foot of its own behind it: X.guard of the reserve
     to its passage, nearest it first; no reserve left, half the line of the gate with most men that none of yours is at (2026-12-28:
     you could come round to a gate a small garrison had nobody at)) */
  guard(){const w=this.w,X=WALL_GARRISON,at=g=>B.units.some(u=>u.team===this.atk&&u.hp>0&&!u.rout&&!u.left&&WallRules.before(g,u,X.alarm*w.unit,2*w.unit,g.half+2*w.unit)),line=g=>this.sq.filter(q=>q.kind==='line'&&q.home===g).flatMap(q=>this.live(q));
    for(const g of w.gates){if(g.open||g.ward||line(g).length||!at(g))continue;let go=this.reserve();
      if(!go.length){const L=w.gates.filter(o=>o!==g&&!o.open&&!o.ward&&!at(o)).map(line).sort((a,b)=>b.length-a.length)[0]||[];go=L.slice(0,Math.ceil(L.length/2))}
      if(!go.length)continue;go=go.sort((a,b)=>Math.hypot(a.x-g.x,a.y-g.y)-Math.hypot(b.x-g.x,b.y-g.y)).slice(0,X.guard);
      const h=w.hold(g),q=this.spawn(go,'line',{face:h.face,home:g});q.g.form='line';q.g.moveTo(h.x,h.y,{run:true,face:h.face,files:Math.max(1,Math.min(4,go.length))})}}
  /* (a ladder up, your men at its foot or on it: X.ladder of the reserve to its head, nearest it first; a squad of their own
     there (its head's places across the walk), made again from the reserve when they are gone) */
  ladders(){const w=this.w,X=WALL_GARRISON,L=SIEGE_FIGHT.ladder,k=w.k;
    for(const l of w.lad){if(!l.up||!w.stand(l))continue;const q=this.heads.get(l);if(q&&this.live(q).length)continue;
      if(!B.units.some(u=>u.team===this.atk&&u.hp>0&&!u.rout&&!u.left&&WallRules.before(l,u,L.foot*k,4*k,w.cs*k)))continue;
      const free=this.reserve(),pts=w.headPts(l),m={x:pts.reduce((a,o)=>a+o.x,0)/pts.length,y:pts.reduce((a,o)=>a+o.y,0)/pts.length};
      if(!free.length)continue;free.sort((a,b)=>Math.hypot(a.x-m.x,a.y-m.y)-Math.hypot(b.x-m.x,b.y-m.y));const go=free.slice(0,X.ladder);
      if(q){this.join(q,go);continue}const n=this.spawn(go,'head',{face:Math.atan2(l.ny,l.nx)});this.to(n,'head',pts,n.face,l);this.heads.set(l,n)}}
  // (its shooters on the wall each turned to the foe nearest them in their reach: their arc his way (actors.js inArc); a room's never: its slit looks one way)
  aim(){for(const q of this.sq){if(!q.pts||q.kind==='room')continue;const m=this.live(q),sh=m.filter(u=>u.s.range);if(!sh.length)continue;const C=centroid(sh);let e=null,bd=Math.max(...sh.map(u=>u.s.range));
    for(const u of B.units)if(battleEnemy(q.g.team,u)&&u.hp>0&&!u.rout&&!u.left){const d=Math.hypot(u.x-C.x,u.y-C.y);if(d<bd){bd=d;e=u}}if(e)q.g.face=Math.atan2(e.y-C.y,e.x-C.x)}}
  /* ---- the rooms (§11.10): a room's men unseen (residentHidden: terrain.js seen) while at their slit and none of yours has been
     on their tower; one of yours up on it (its top, or its room come into from the walk), seen for good */
  rooms(){const w=this.w,r=w.unit/4;for(const q of this.sq){if(!q.slit)continue;const T=q.slit.T,m=this.live(q);
    if(!q.found&&B.units.some(u=>u.team===this.atk&&u.hp>0&&!u.left&&T.tiles.includes(w.keyAt(u.x,u.y))&&w.high(u.x,u.y)))q.found=true;
    for(const u of m)u.residentHidden=!q.found&&q.kind==='room'&&Math.hypot(u.x-q.slit.x,u.y-q.slit.y)<r}}
  // (a slit as drawn (battle/ringworks.js RingFightArt slits): 0 none of its in it unseen, 1 manned, 2 a shot just left it)
  slitState(sl){let s=0;for(const q of this.sq){if(q.slit!==sl||q.kind!=='room')continue;for(const u of this.live(q))if(u.residentHidden){s=Math.max(s,B.t-(u.atkAt??-9)<WALL_GARRISON.slit.glint?2:1)}}return s}
  /* ---- an inner ward (§11.12): the curtain broken, its gate shut WALL_GARRISON.ward.shut s on, once no man stands in it (a
     squad of its own left outside it on the ground stands before it, facing out) */
  wardStep(dt){if(this.shutT==null||(this.shutT-=dt)>0)return;const w=this.w,S=w.plan.S;let wait=false;
    const L=WALL_GARRISON.lines,yours=W=>!!B.fronts&&B.fronts.late(W),mine=!!this.toShut&&this.toShut.some(yours),late=this.toShut&&(w.rows.length>1||mine)&&(this.waitT=(this.waitT||0)+.5)<=(mine?L.yours:L.wait);// (yours: in your defence, your men still on their way in)
    for(const W of this.toShut||w.wards){const g=W.g;if(!g||!g.open||g.shutDone)continue;const inG=B.units.filter(u=>u.hp>0&&!u.left&&g.tiles.includes(w.half(u.x,u.y)));
      const own=w.rows.length>1&&inG.length&&!inG.some(u=>u.team===this.atk);if(own&&this.toShut&&!late)this.inward(g,inG,true);
      else if(inG.length||late&&(this.outside(W)||yours(W))&&!this.near(g)){wait=true;if(own)this.inward(g,inG);continue}
      g.shutDone=true;w.shut(g);toast((w.mine?'They shut':'The garrison shuts')+' the gate of the inner ward!',w.mine?'bad':'');log('The garrison of '+w.t.name+' shut themselves in its inner ward.',w.mine?'bad':'','war');
      for(const q of this.sq){if(q.pts||q.kind==='out'||q.kind==='reserve'||q.kind==='sortie')continue;const m=this.live(q);if(!m.length)continue;const C=centroid(m),h=w.half(C.x,C.y);if(h<0||W.I.inside(h%S,(h-h%S)/S)||w.high(C.x,C.y))continue;
        const o=w.openAt({x:g.x+g.nx*w.unit*1.5,y:g.y+g.ny*w.unit*1.5});q.kind='out';q.g.moveTo(o.x,o.y,{run:true,face:Math.atan2(g.ny,g.nx)})}}
    this.shutT=wait?.5:null;if(!wait)this.waitT=0}
  /* (its men us standing in gate g, a concentric castle's line's, on lines.deep tiles further in, so it can shut; those bound for
     posts pass on. now: lines.wait over, each stepped just inside it at once) */
  inward(g,us,now){const w=this.w,k=w.unit*WALL_GARRISON.lines.deep,o=w.openAt({x:g.x-g.nx*k,y:g.y-g.ny*k}),up=new Set(this.sq.filter(q=>q.pts).map(q=>q.g.id));
    if(now){us.forEach((u,i)=>{const p=w.openAt({x:o.x+((i%3)-1)*w.unit*.4,y:o.y+(((i/3)|0)-1)*w.unit*.4});u.x=p.x;u.y=p.y});return}
    for(const id of new Set(us.map(u=>u.grp)))if(!up.has(id))B.groups[id]?.moveTo(o.x,o.y,{run:true,face:Math.atan2(g.ny,g.nx)})}
  // (one of yours within lines.near tiles of gate g)
  near(g){const r=WALL_GARRISON.lines.near*this.w.unit;return B.units.some(u=>u.team===this.atk&&u.hp>0&&!u.left&&!u.rout&&Math.hypot(u.x-g.x,u.y-g.y)<r)}
  // (a squad bound for ward W's line with a man still outside W)
  outside(W){const w=this.w,S=w.plan.S;return this.sq.some(q=>q.kind==='toWard'&&q.toL&&q.toL.includes(W)&&this.live(q).some(u=>{const h=w.half(u.x,u.y);return h>=0&&!W.I.inside(h%S,(h-h%S)/S)}))}
  /* (a way in made at p (a gate down, a stretch fallen: WallRules collapse, breach): its lords and the rest roused, as ever; a
     squad of the wall's left without posts falling back at once; none of its own holding there, X.gap of its reserve to it. The
     first through the curtain: your ladders against its inner wards' walls, their gates to shut, the reserve left into the court;
     a concentric castle's, against its next line's only, each line in turn) */
  gap(p){const w=this.w,X=WALL_GARRISON;for(const g of Object.values(B.groups))if(g.team!==this.atk&&!this.of.has(g.id))g.roused=true;
    // (a concentric castle's line by line (doc/CASTLE_LINES_LEVELS_DESIGN.md §2.4): each line broken, the next one's ladders and its gate to shut)
    const n=w.wards&&w.wards.length?w.linesDown():0,L=n>(this.down||0)&&w.rows[n-1],first=!this.broke&&!!L;if(L){this.down=n;if(first)this.broke=true;w.wardLadders(L);this.toShut=L;this.shutT=X.ward.shut}this.fallen();
    if(!this.sq.some(q=>(q.kind==='line'||q.kind==='breach')&&this.live(q).length&&Math.hypot(q.g.ax-p.x,q.g.ay-p.y)<2*w.unit)){
      const pool=this.reserve(),go=pool.sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y)).slice(0,Math.ceil(pool.length*X.gap));
      if(go.length){const q=this.spawn(go,'breach',{face:p.face,home:p});q.g.form='line';q.g.moveTo(p.x,p.y,{run:true,face:p.face,files:Math.max(1,Math.min(4,go.length))})}}
    if(first){const c=w.courtAt();for(const q of this.sq)if(q.kind==='reserve'&&this.live(q).length)q.g.moveTo(c.x+Math.cos(c.face)*-w.unit,c.y+Math.sin(c.face)*-w.unit,{run:true,face:c.face})}}
}
