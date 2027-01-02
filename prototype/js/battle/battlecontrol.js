'use strict';
/* ---------- battle control: the one place a group of soldiers is commanded (one BattleControl for each group: B.groups). You (your clicks, keys and buttons) and the AI (a captain:
   commander.js) give it orders the same way, through these methods, and nothing else changes what it does. Its soldiers
   (actors.js aiUnit) are only actors: they keep their places in its formation, pick their foes, shoot and strike. Between
   orders the group minds itself (step): it releases an eliminated target formation, walks its waypoints, creeps on an advance, backs off
   together when it skirmishes. It decides nothing: when to stop, whom to shoot, when to skirmish are yours or its commander's.
   Its state, read by its soldiers and the HUD: order (hold, charge, advance, withdraw), targetGroupId/targetUnitId
   (the explicit attack identity), tgt (a resolved representative), ax, ay
   (where it stands), face, form, files (its formation), queue (waypoints), mvId (a move under way: actors.js relocating),
   walk, run (its pace), firm, cease, skirmish, melee (its flags: battle.js GRP_FLAGS), pace (its slowest man's speed),
   going (its place on the move), backing (backing off from a foe), still (a Cantabrian loop stopped by Hold: loop), spin (how far
   that loop has turned), orderSeq (bumped by every order of yours: commands.js;
   not enumerable, out of snapshots), aiCmd (yours in the AI's hands, on its own: deploy.js; not enumerable either), amove (an
   attack-move under way: AMOVE; none on a group never given one). An AI keeps its own notes on it too (AI_NOTES), cleared when it
   is handed over ---------- */
// (every FORM_SWAP.every seconds its places are shared out again, a new share (a swap, SLOTFILL off) taken when it saves
// FORM_SWAP.gain px of walking)
const FORM_SWAP={every:1,gain:6};
// (each group's men at its last look, SLOTFILL: one fewer, its formation laid again; kept off the group, out of its snapshots)
const FORM_FILL=new WeakMap();
// the AI's own notes on a group (commander.js): its phase and time in it, its stand, hunt and way home, its screen and lead, a
// recovery and a plug, a cavalry's rest, melee count, charge time and flank, a form's time, where it last stood; a beast's side,
// nerve, lair and prey (beastmind.js)
const AI_NOTES=['ridePlan','stand','hunt','huntBack','screenBack','recover','plug','pushed','pushRun','rest','inMelee','chargeAt','flankSide','formAt','lax','lay','side','mark','lurk','prey','ladAt'];
/* attack-move (Ctrl + right-click, or the Attack-move button: commands.js): a march to a place that fights what it meets on the
   way. A foe its side sees comes within reach of the march (any of its men within melee px of him; riders cav px; shooters
   the shortest reach among them and short px more) and the group turns on the nearest: its fighters attack his group, its riders
   charge it, its shooters halt there and shoot at will (or, just short, go on into reach at it). With none of them left there
   (beaten, broken, gone from sight or out of reach; going on, off times the reach, so it does not flicker at the edge) it
   marches on to the same place, its waypoints after it kept, and holds there. Runners are chased while its target runs, but
   no further than leash px from where it turned. Looked at every `every` s, at once when its target is gone. A move stays a
   move: it fights only what reaches it. Any other order of yours replaces it (commands.js amEnd) */
const AMOVE={melee:90,cav:120,short:30,leash:120,off:1.25,every:.2};
// A new relocation generation belongs to group orders; actors only compare it with their completed mvId.
function moveOrder(g){const gr=B.groups[g];if(gr)gr.mvId=(gr.mvId||0)+1}
class BattleControl{
  constructor(id,team,o){o=o||{};
    // The order owns identities, never one soldier's lifetime. `tgt` remains a resolved representative for
    // tactical AI callers; assigning an actor through it selects that actor's formation (or a lone actor).
    this.targetGroupId=null;this.targetUnitId=null;
    Object.defineProperty(this,'tgt',{enumerable:true,get:()=>this.targetRepresentative(),set:e=>this.setTarget(e)});
    Object.defineProperty(this,'orderSeq',{value:0,writable:true,enumerable:false});Object.defineProperty(this,'aiCmd',{value:false,writable:true,enumerable:false});
    Object.assign(this,{id,team,name:id,role:'inf',order:'hold',spread:false,ax:0,ay:0,tgt:null,queue:[],form:'line',face:team?Math.PI:0,currentFacing:null,files:null,mvId:0,run:false},GRP_FLAGS,o);this.currentFacing=o.currentFacing==null?this.face:o.currentFacing}
  get units(){return grpUnits(this.id)}
  get hasTarget(){return this.targetGroupId!==null||this.targetUnitId!==null}
  setTarget(e){
    const group=e instanceof BattleControl?e:e&&e.grp&&B&&B.groups[e.grp];
    if(!e||!battleEnemy(this.team,e)){this.targetGroupId=this.targetUnitId=null;return}
    this.targetGroupId=group&&battleEnemy(this.team,group)?group.id:null;
    this.targetUnitId=e instanceof BattleControl?null:e.id??null;
  }
  targetMembers(){
    if(!B||!this.hasTarget)return [];
    if(this.targetGroupId!==null&&!B.groups[this.targetGroupId])return [];
    return B.units.filter(u=>u.hp>0&&!u.left&&battleEnemy(this.team,u)&&(this.targetGroupId!==null?u.grp===this.targetGroupId:u.id===this.targetUnitId));
  }
  targetRepresentative(){const m=this.targetMembers();return m.find(u=>u.id===this.targetUnitId&&!u.rout)||m.find(u=>!u.rout)||m[0]||null}
  targetPoint(){const m=this.targetMembers();return m.length?{x:m.reduce((n,u)=>n+u.x,0)/m.length,y:m.reduce((n,u)=>n+u.y,0)/m.length}:null}
  // where its men are, on average
  centre(){const m=this.units;return m.length?{x:m.reduce((a,u)=>a+u.x,0)/m.length,y:m.reduce((a,u)=>a+u.y,0)/m.length}:{x:this.ax,y:this.ay}}
  regroup(){const m=this.units;if(!m.length)return;const C=this.centre();this.ax=C.x;this.ay=C.y}
  // ---------- orders: the same for you and the AI ----------
  // stand where they are (a Cantabrian loop stops: still)
  hold(){if(this.resolve?.routed)return;this.tgt=null;this.queue=[];this.run=false;this.regroup();this.order='hold';if(this.form==='cantabrian')this.still=true}
  // go to (x,y) and stand there facing the move (face: an explicit facing instead); run: at a run (never a circle); a move under way
  // (a Cantabrian loop: its middle moved there, riding on)
  moveTo(x,y,o){if(this.resolve?.routed)return;delete this.onWall;if(B.world){const p=B.world.constrain({x,y},16);x=p.x;y=p.y}o=o||{};this.tgt=null;this.queue=[];this.order='hold';this.run=!!o.run&&this.form!=='circle';if(this.still)delete this.still;moveOrder(this.id);
    if(o.face!=null){this.face=o.face;if(o.files!==undefined)this.files=o.files;layForm(this.id)}else if(o.turn!==false)faceToward(this.id,x,y);
    if(o.run)breakWall(this.id);this.ax=clamp(x,8,BW-8);this.ay=clamp(y,fieldTop(),fieldBot())}
  // standing (its waypoints kept): from a charge or an advance, where they are
  toHold(){if(this.resolve?.routed)return;if(this.order!=='hold'){this.regroup();this.order='hold';this.tgt=null}}
  // a waypoint after its last (am: an attack-move to it)
  queueTo(x,y,am){if(this.resolve?.routed)return;if(B.world){const p=B.world.constrain({x,y},16);x=p.x;y=p.y}this.toHold();const w={x:clamp(x,8,BW-8),y:clamp(y,fieldTop(),fieldBot())};if(am)w.am=true;this.queue.push(w)}
  // an attack-move to (x,y): a move (o as moveTo's) that fights what it meets on the way (AMOVE, amStep)
  attackMove(x,y,o){if(this.resolve?.routed)return;o=o||{};this.moveTo(x,y,o);this.amove={x:this.ax,y:this.ay,run:!!o.run,face:o.face,files:o.files}}
  // the attack-move called off (none: nothing)
  amEnd(){if(this.amove)delete this.amove}
  // its attack-move, each moment (m: its men not running): turning on a foe met, or marching on (AMOVE)
  amStep(m){
    const A=this.amove,X=AMOVE,lost=!!A.at&&A.eng==='attack'&&!this.tgt;if(!lost&&B.t<(A.next??0))return;A.next=B.t+X.every;
    const sh=m.filter(u=>u.s.range&&!u.empty),shoot=!this.melee&&sh.length*2>m.length,R=(shoot?Math.min(...sh.map(u=>u.s.range))+X.short:this.role==='cav'?X.cav:X.melee)*(A.at?X.off:1);
    let e=null,d=R;for(const f of B.units){if(!battleEnemy(this.team,f)||f.hp<=0||f.rout||f.left||!seenBy(this.team,f))continue;for(const u of m){const k=Math.hypot(f.x-u.x,f.y-u.y);if(k<d){d=k;e=f}}}
    const C=this.centre();
    if(!e){// (none left: runners chased a little, then on again; there, it holds)
      if(A.at&&A.eng==='attack'&&this.tgt&&Math.hypot(C.x-A.at.x,C.y-A.at.y)<X.leash)return;
      if(A.at){const q=[...(A.q||[]),...this.queue];delete A.at;delete A.q;delete A.eng;this.moveTo(A.x,A.y,{run:A.run,face:A.face,files:A.files});this.queue=q;return}
      if(this.order==='hold'&&!this.queue.length&&Math.hypot(C.x-A.x,C.y-A.y)<MARCH.reached*1.5)this.amEnd();return}
    if(!A.at){A.at=C;A.q=this.queue.slice()}
    // (shooters with him in reach of one of them: they halt there and shoot at will, their front to him)
    if(shoot&&sh.some(u=>Math.hypot(e.x-u.x,e.y-u.y)<=u.s.range)){if(A.eng!=='shoot'||this.hasTarget||this.order!=='hold'){this.hold();A.eng='shoot'}
      if(angGap(Math.atan2(e.y-C.y,e.x-C.x),this.face)>SHOOT.arc*.4)faceToward(this.id,e.x,e.y);return}
    // (set on a foe still there, within its reach: kept on him, not drawn off to whoever is a step nearer)
    if(A.eng==='attack'&&this.targetMembers().some(f=>!f.rout&&m.some(u=>Math.hypot(f.x-u.x,f.y-u.y)<R)))return;
    this.attack(e,{run:this.role==='cav'||A.run});A.eng='attack'}
  // put at (x,y) at once (deploying: no march), standing
  placeAt(x,y){if(this.resolve?.routed)return;if(B.world){const p=B.world.constrain({x,y},16);x=p.x;y=p.y}this.ax=x;this.ay=y;this.order='hold';this.tgt=null;this.queue=[]}
  // handed to the AI: its notes and waypoints cleared, for a fresh start (none left from an earlier spell of the AI's)
  aiReset(){if(B.sides?.active)Commander.of(this.team).tactics?.states.delete(this.id);for(const k of AI_NOTES)delete this[k];this.phase=null;this.t=0;this.queue=[];this.amEnd()}
  // the AI's placing: stand at (x,y); a move (its men break off and go) when that is well away from where it last stood, or when
  // it ends a charge, its first stand too (else its men stay in the fight where they are: the owner, 2026-11-01)
  // (a place in rock, behind a wall or in a pillar (the owner, 2026-11-08: "order the unit based on available path"): moved to the
  //  nearest point its men can walk to, the end of their way toward it (route.js routePath), so the group forms up on open ground
  //  on its own side of the rock, whichever captain or click asked for it: commander.js PATH_PLACE)
  standAt(x,y){if(this.resolve?.routed)return;const ends=this.order==='charge';if(B.world){const p=B.world.constrain({x,y},16);x=p.x;y=p.y}
    if(PATH_PLACE.on&&B.terrain&&B.terrain.blocky&&B.terrain.route){const m=grpUnits(this.id).filter(u=>u.hp>0),gr=m.length&&B.terrain.route[groupWho(m)];
      if(gr&&!gr.cost[routeIx(gr,x,y)]){const C=centroid(m),p=routePath(gr,C.x,C.y,x,y);if(p.length){x=p[p.length-1][0];y=p[p.length-1][1]}}}this.order='hold';this.tgt=null;this.ax=clamp(x,8,BW-8);this.ay=clamp(y,fieldTop(),fieldBot());
    if(ends||this.lax==null||Math.hypot(this.ax-this.lax,this.ay-this.lay)>CAPT.move){if(ends||this.lax!=null)moveOrder(this.id);this.lax=this.ax;this.lay=this.ay}}
  // Set on an enemy formation, accepting its control or any member. Lone ungrouped foes remain valid targets.
  attack(e,o){if(this.resolve?.routed||!e||!battleEnemy(this.team,e))return;const prior=[this.targetGroupId,this.targetUnitId];this.tgt=e;if(!this.tgt){[this.targetGroupId,this.targetUnitId]=prior;return}o=o||{};if(o.individual&&!(e instanceof BattleControl)){this.targetGroupId=null;this.targetUnitId=e.id}breakWall(this.id);breakRing(this.id);this.queue=[];this.order='charge';if(o.run!=null)this.run=!!o.run}
  // at them all: each man at the foe nearest him
  charge(o){if(this.resolve?.routed)return;o=o||{};breakWall(this.id);breakRing(this.id);this.queue=[];this.tgt=null;this.order='charge';if(o.run!=null)this.run=!!o.run}
  // walk on at the foe, in its ranks (step)
  advance(){if(this.resolve?.routed)return;if(this.order!=='advance'){this.regroup();this.order='advance';this.tgt=null}}
  // off the field by your edge, striking no one (EXITS.on: by the safest open edge, its exit chosen now: morale.js exitOf)
  // (none of yours where the way out is barred: engage.js WAY_BARRED; in a bout in the lists you yield: arenabout.js)
  withdraw(){if(this.resolve?.routed||this.player&&B.world?.yields?.())return;if(this.player&&barredNow()){toast('No retreat: '+G.enc.sealed+'.');return}this.amEnd();breakRing(this.id);if(this.order!=='withdraw'){battleEvent('withdraw',{g:this});for(const u of this.units)delete u.withdrawal;delete this.exitTo}this.tgt=null;this.queue=[];this.run=false;this.regroup();this.order='withdraw';this.ax=this.team?BW-MORALE.edge:B.exit?B.exit.x:MARCH.edge;
    const m=this.units.filter(u=>u.hp>0);if(m.length&&(B.world||exitsOn())){const X=B.world?B.world.exit({...centroid(m),team:this.team}):exitOf(m[0]);this.ax=X.x;this.ay=X.y}}
  // its pace: walk (keeping its ranks) or run; this order at a run (the AI's charges). A circle only walks
  setWalk(walk){if(this.resolve?.routed)return;this.walk=!!walk||this.form==='circle';this.run=false;if(!walk)breakWall(this.id)}
  setRun(run){if(this.resolve?.routed)return;this.run=!!run&&this.form!=='circle';if(run)breakWall(this.id)}
  // `face` is the ordered/destination heading. The field's firing front catches up on simulation time.
  faceTo(angle){this.face=angle}
  // your shooters set on a foe wheel to face him when he is outside their arc (a move left them facing elsewhere): the group
  // turns, as in Total War; its men never turn themselves (SHOOT.arc, actors.js); the AI's captains turn their own
  aimAt(){if(!this.hasTarget||!this.units.some(u=>u.s.range&&!u.hero))return;const p=this.targetPoint(),C=this.centre();
    if(p&&angGap(Math.atan2(p.y-C.y,p.x-C.x),this.face)>SHOOT.arc*.4)faceToward(this.id,p.x,p.y)}
  turnFacing(dt){const from=this.currentFacing==null?this.face:this.currentFacing,diff=Math.atan2(Math.sin(this.face-from),Math.cos(this.face-from)),step=Math.min(Math.abs(diff),SHOOT.turn*Math.max(0,dt));this.currentFacing=from+Math.sign(diff)*step}
  // (surprised: no time to close a shield wall: morale.js Surprise)
  setFlag(k,on){if(this.resolve?.routed||!Object.hasOwn(GRP_FLAGS,k)||on&&k==='shieldWall'&&B?.surprise?.has({grp:this.id}))return;this[k]=!!on&&this.units.some(u=>flagEligible(u,k))}
  // (its places shared out again (SLOTFILL, core/assign.js; m: its men not running): one kept at grips through a re-form (slotKept),
  // his fight over, the whole formation laid again; else its free men (no character, none at grips) trade the places they hold,
  // by the least walking, when that saves FORM_SWAP.gain px of walking in all)
  refill(m){const foes=fillFoes(this.team);if(m.some(u=>u.slotKept&&!fillEngaged(u,foes)))return layForm(this.id);
    const free=m.filter(u=>u.sx!=null&&!isChar(u)&&!fillEngaged(u,foes)).sort((a,b)=>a.id-b.id),n=free.length;if(n<2)return;const F=fillRoom(n);
    free.forEach((u,i)=>{F.mx[i]=u.x;F.my[i]=u.y;F.px[i]=this.ax+u.sx;F.py[i]=this.ay+u.sy});const was=fillWalk(n,null);assignSlots(n,n);
    if(fillWalk(n,F.out)<was-FORM_SWAP.gain){const xs=free.map(u=>u.sx),ys=free.map(u=>u.sy);free.forEach((u,i)=>{u.sx=xs[F.out[i]];u.sy=ys[F.out[i]]})}}
  // a formation (formations.js), facing face, files wide (a circle: at a walk; a Cantabrian loop riding again, or its turn gone with it)
  setForm(f,o){if(this.resolve?.routed)return;if(f==='wall'){this.setFlag('shieldWall',true);return}if(!FORMS[f])return;o=o||{};if(o.face!=null)this.face=o.face;if(o.files!==undefined)this.files=o.files;this.form=f;if(FORMS[f].wedge&&o.files===undefined)this.files=null;
    if(f==='circle'){this.walk=true;this.run=false}if(this.still)delete this.still;if(f!=='cantabrian'&&this.spin!=null)delete this.spin;layForm(this.id)}
  // (riding its Cantabrian loop: its order a stand, not stopped, no waypoints, not backing off)
  get looping(){return this.form==='cantabrian'&&this.order==='hold'&&!this.still&&!this.queue.length&&!this.backing&&!this.resolve?.routed}
  // (a moment of its loop (m: its men not running): its places turned round its middle, CANTABRIAN.pace of its walk along the ring,
  // its riders keeping to them as they go (going))
  loop(m,dt){const R=Math.max(1,...m.map(u=>Math.hypot(u.sx||0,u.sy||0))),w=CANTABRIAN.dir*CANTABRIAN.pace*this.pace*MARCH.walk/R*dt,c=Math.cos(w),s=Math.sin(w);
    this.spin=((this.spin||0)+w)%(2*Math.PI);for(const u of this.units)if(u.sx!=null){const x=u.sx,y=u.sy;u.sx=x*c-y*s;u.sy=x*s+y*c}this.going=true}
  /* its posts (doc/UNIT_KITS_DESIGN.md §3; data/kits.js STANCES, KITS.brace): Brace and Pavise, planted where they stand (on the move:
     halted first). posts[id]: the move it was planted in and when it holds from (KITS.braceAt.set s to plant the spears, none with
     Quick brace; KITS.pavise.set); any order that moves it ends it (a move, a waypoint, a charge, an advance, a withdrawal, a
     skirmish's step back; Brace an attack too: a pavise stays planted for the foe its crossbows are set on). No timer, no cooldown.
     Not enumerable (out of saves and snapshots) */
  plant(id,on){if(this.resolve?.routed||on&&B?.surprise?.has({grp:this.id}))return false;if(!Object.hasOwn(this,'posts'))Object.defineProperty(this,'posts',{value:{},writable:true,configurable:true});
    if(!on){delete this.posts[id];return true}const C=this.centre();if(this.order!=='hold'&&!(id==='pavise'&&this.hasTarget)||id==='brace'&&this.hasTarget||this.queue.length||Math.hypot(C.x-this.ax,C.y-this.ay)>MARCH.reached)this.hold();
    this.posts[id]={mv:this.mvId,at:B.t+(id==='brace'?(rankUp(this,'brace','set')?0:KITS.braceAt.set):KITS.pavise.set)};return true}
  // (planting or planted, still: its order unchanged since; planted: and its time to plant past)
  posted(id){const p=this.posts&&this.posts[id];if(!p)return false;const set=id==='pavise'&&this.order==='charge'&&this.hasTarget;
    if(this.order!=='hold'&&!set||id==='brace'&&this.hasTarget||this.mvId!==p.mv||this.queue.length||this.backing||this.resolve?.routed){delete this.posts[id];return false}return true}
  planted(id){return this.posted(id)&&B.t>=this.posts[id].at}
  get braced(){return this.planted('brace')}
  // its unit abilities (unitabilities.js): Lunge, Fire arrows, Spur, Rally..., as it has them; false when refused (cooldown, routing...)
  useAbility(id){return useGroupAbility(this,id)}
  abilities(){return groupAbilities(this)}
  // ---------- its own moment ----------
  step(dt){
    abilityStep(this,dt);// (a timed ability holds or ends: unitabilities.js)
    if(this.resolve?.routed){this.backing=false;this.amEnd();return}
    if(this.player&&!aiHas(this))this.aimAt();// (yours, set on a foe out of their arc: wheeled to him)
    this.turnFacing(dt);
    const all=this.units,m=all.filter(u=>!u.rout);
    // (a man of it fallen (SLOTFILL, core/assign.js): its formation laid again for those left, the rest closing the gap)
    if(SLOTFILL.on){const f=FORM_FILL.get(this);if(f&&all.length<f.n&&all.length)layForm(this.id);if(!f)FORM_FILL.set(this,{n:all.length});else f.n=all.length}
    if(this.amove&&m.length)this.amStep(m);// (an attack-move: a foe met, or on its way: AMOVE)
    // An explicit order pursues routers/withdrawers still on the field, but never silently charges a new formation.
    if(this.hasTarget&&!this.tgt)this.hold();
    // (its place on the move: its men keep walking with it, no stop, step, stop)
    if(this.px==null){this.px=this.ax;this.py=this.ay}else if(this.px!==this.ax||this.py!==this.ay){this.movedAt=B.t;this.px=this.ax;this.py=this.ay}
    this.going=B.t-(this.movedAt??-9)<.5;
    if(!m.length){this.backing=false;return}
    // (its way to its place round rock, cliffs and impassable water, its men following it: terrain.js groupWay)
    if(B.terrain&&B.terrain.blocky){if(this.order==='hold'||this.order==='advance')groupWay(this,m);else if(this.way)this.way=null}
    this.pace=Math.min(...m.map(u=>u.s.spd));// (walking: the slowest sets the pace)
    if(this.looping)this.loop(m,dt);// (a Cantabrian circle riding its loop)
    // (its places shared out again now and then, else one who must pass another to get to his can shove and be shoved forever:
    // SLOTFILL (core/assign.js), refill; off, two of its men who would each be nearer their places by swapping, swap)
    if((this.swapT=(this.swapT||0)-dt)<=0&&SLOTFILL.on){this.swapT=FORM_SWAP.every;this.refill(m)}
    else if(this.swapT<=0){this.swapT=FORM_SWAP.every;const at=u=>({x:this.ax+(u.sx||0),y:this.ay+(u.sy||0)}),dd=(u,p)=>Math.hypot(u.x-p.x,u.y-p.y);
      for(let i=0;i<m.length;i++)for(let j=i+1;j<m.length;j++){const a=m[i],b=m[j];if(a.hero||b.hero)continue;const pa=at(a),pb=at(b);
        if(dd(a,pb)+dd(b,pa)<dd(a,pa)+dd(b,pb)-FORM_SWAP.gain){const sx=a.sx,sy=a.sy;a.sx=b.sx;a.sy=b.sy;b.sx=sx;b.sy=sy}}}
    // the next waypoint once they are there
    if(this.queue&&this.queue.length&&this.order==='hold'){const cx=m.reduce((a,u)=>a+u.x-(u.sx||0),0)/m.length,cy=m.reduce((a,u)=>a+u.y-(u.sy||0),0)/m.length;
      // (a place out of reach (terrain.js groupWay: its way ends short of it): its men there as near as they get)
      const W=this.way,short=!!W&&!W.ok&&m.every(u=>u.mvId===this.mvId);
      if(Math.hypot(cx-this.ax,cy-this.ay)<MARCH.reached||short){const w=this.queue.shift();this.ax=w.x;this.ay=w.y;moveOrder(this.id);if(w.face!=null){this.face=w.face;layForm(this.id)}/* (a waypoint kept in its block's shape: its facing there, commands.js) */if(w.am)this.amove={x:w.x,y:w.y,run:this.run};else this.amEnd()}}
    const foes=B.units.filter(e=>battleEnemy(this.team,e)&&e.hp>0&&!e.rout&&(!B.fog||seenBy(this.team,e))),C=this.centre(),near=foes.length?foes.reduce((a,e)=>Math.hypot(e.x-this.ax,e.y-this.ay)<Math.hypot(a.x-this.ax,a.y-this.ay)?e:a):null;
    // an advance: its place walks on at the nearest foe till it is close (shooters stop further off); on ground that blocks, round
    // by the way while the straight one is not clear (a cliff's ramp, a ford: terrain.js wayOn), never to stop below a cliff
    if(this.order==='advance'&&near){const dx=near.x-this.ax,dy=near.y-this.ay,d=Math.hypot(dx,dy)||1,stop=m.some(u=>u.s.range)?(m.some(u=>u.s.magic)?60:85):FOE_CMD.clash*.6;
      const w=B.terrain&&B.terrain.blocky?wayOn(this,m,near.x,near.y,dt):null;
      if(w){this.ax=clamp(this.ax+w[0]*FOE_CMD.advance*dt,8,BW-8);this.ay=clamp(this.ay+w[1]*FOE_CMD.advance*dt,fieldTop(),fieldBot())}
      else if(d>stop){this.ax=clamp(this.ax+dx/d*FOE_CMD.advance*dt,8,BW-8);this.ay=clamp(this.ay+dy/d*FOE_CMD.advance*.5*dt,fieldTop(),fieldBot())}}
    const sh=m.filter(u=>u.s.range&&!u.empty);
    // skirmish: a foe who fights hand to hand inside its shooters' keeping distance (SKIRM.keep of their range, at most
    // SKIRM.max), the whole group backs away from him, in its ranks, facing him, at a run, till he is SKIRM.until of it off;
    // but never more than SKIRM.burst at a time: then it stands SKIRM.stand to loose a volley (a foe as fast as they are would
    // otherwise keep them running and never shooting), and backs off again if he is still that near
    const was=this.backing;this.backing=false;
    if(was&&B.t-(this.backAt||0)>SKIRM.burst)this.standTill=B.t+SKIRM.stand;
    if(this.skirmish&&sh.length&&!(this.onWall&&B.works?.keeps?.(this))/* (shooters on a wall's walk keep it: battle/ringworks.js perchStep) */&&this.order!=='charge'&&!this.tgt&&!(B.t<(this.standTill||0))){let foe=null;
      for(const u of sh){const keep=Math.min(SKIRM.max,u.s.range*SKIRM.keep),e=meleeFoe(u,was?keep*SKIRM.until/SKIRM.keep:keep);if(e){foe=e;break}}
      if(foe&&was&&B.t-(this.backAt||0)>SKIRM.burst)foe=null;
      // (no use running: from a foe clearly faster than they are, or with no room left behind them (the field's edge, a corner):
      // they stand and shoot instead, till he is gone (cornered))
      if(foe&&(foe.s.spd>this.pace*SKIRM.outpaced||this.cornered))foe=null;
      if(foe){const S={x:sh.reduce((a,u)=>a+u.x,0)/sh.length,y:sh.reduce((a,u)=>a+u.y,0)/sh.length},dx=S.x-foe.x,dy=S.y-foe.y,l=Math.hypot(dx,dy)||1,sp=this.pace*dt;
        const nx=clamp(this.ax+dx/l*sp,8+SKIRM.room,BW-8-SKIRM.room),ny=clamp(this.ay+dy/l*sp,fieldTop()+SKIRM.room*.5,fieldBot()-SKIRM.room*.5);
        // (cornered: a step back gains next to nothing on him)
        if(Math.hypot(nx-foe.x,ny-foe.y)-Math.hypot(this.ax-foe.x,this.ay-foe.y)<sp*.3)this.cornered=true;else{this.ax=nx;this.ay=ny;this.backing=true;for(const u of m)u.mvId=this.mvId}}
      else if(this.cornered&&!sh.some(u=>meleeFoe(u,Math.min(SKIRM.max,u.s.range*SKIRM.keep)*SKIRM.until/SKIRM.keep)))this.cornered=false}
    if(this.backing&&!was){this.runWas=this.run;this.run=true;this.backAt=B.t}else if(!this.backing&&was)this.run=this.runWas;
    if(this.backing){this.lax=this.ax;this.lay=this.ay}// (backing off is no move of the AI's: standAt)
  }
}
