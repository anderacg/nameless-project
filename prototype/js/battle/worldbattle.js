'use strict';
/* ---------- campaign formations and battles on the land where the armies meet ---------- */
/* melee: on the world map each fighter is drawn sprite times as big (and his formation's slots as wide), so his melee reach and
   the few fixed melee distances (meleeK: a duel's slack, the riders' contact, a bowman's blade) are that much more too (the owner,
   2026-10-29: "the units overlap in world battle"); off, as they were */
// (an army coming in is told as it comes ("X enters the battle"): where its men stepped in, every other side has as last seen (BattleSight
// lastSeen), so a captain who has not set eyes on them still knows where to go: commander.js search; the owner, 2026-10-30: his army
// stood idle as bandits joined, the watch routing)
function heralded(units){const teams=B.sides?.active?B.sides.teams():[0,1];for(const u of units){const p=u.ls||(u.ls=[]);for(const t of teams)if(t!==u.team){p[2*t]=u.x;p[2*t+1]=u.y}}}
// (where a joining army comes in: the marker's radius r px, over px over it, edge px in from the view's edge when it is out of it, its colours by where it stands with you, its pulse a second, its fade s once in)
const ARRIVAL={r:5,edge:4,over:16,pulse:1.2,fade:1.5,col:{own:'#6fa8e0',ally:'#8fd08a',foe:'#e0605a',neutral:'#dba75f'}};
// (who rides into a world battle unasked, bands and beasts (wild) not of the kind you fight (kin): once they reach it (WorldBattleArea#knows), weighing it every every s: a band
// when the field is small (small men a side at most) or worn (after after s, worn of its men down), by chance; a hungry beast never
// within near px of a holding, by chance: WorldBattleArea#tempted)
// (the owner, 2026-11-01: a troll came in that could not have known of the fight; 2026-11-20: none but once it reaches the fight, WorldBattleArea#knows)
const JOIN_RULES={every:5,band:{small:12,after:40,worn:.4,chance:.5},beast:{near:240,chance:.25},wild:o=>o.mapKind==='band'||o.mapKind==='monster',
  kin:(o,e)=>!!e&&(o.mapKind==='monster'?e.kind==='monster'&&o.id===e.ref?.id:e.kind==='party'&&(o.kind||'bandits')===((e.ref?.src||e.ref)?.kind||'bandits'))};// (kin: a pack or band of the kind you fight, riding to its own: as ever)
// (clear: px kept between your army's room and a place's defenders' as a fight there begins: WorldBattleArea.clearOf)
// (a formation's walk is the ladder's, in both kinds of battle: battle.js MARCH.walk, data/speed.js SPEED.gait; blocked: battle seconds without a blow before a stalled fight is looked at, 5 (was 30 on that
//  clock, some 16 s on screen at 1x: as many now on the fight's own, battle.js battleStep))
// (step: the longest battle step of a fight on the map, s: the frame loop's own (core/frametime.js FRAME_TIME.step), so a frame is one
//  step at any frame rate, as on the battle screen; it was a 60th, the whole battle run twice a frame at 30 frames a second; a
//  faster battle speed is still cut to steps this long: doc/TIME_SPEED_DESIGN.md)
// (flash: the ring where you last sent them, of its men's px (sprite); the other marks are the men's whole px: gfx/render.js fieldFlat)
const WORLD_BATTLE={on:true,melee:true,scale:6,inner:8,outer:14,interaction:6,apron:22,join:220,turn:3.5,blocked:5,stall:6,sprite:3,flash:.6,step:.05,sightBase:1,perFighter:4,room:60,perMan:3,avoid:28,avoidScan:1,clear:24,scan:.25};
// (scan: battle s between looks for who rides in (WorldBattleArea#reinforce): every frame it went through every lord, watch, band and
//  beast of the world, some 9% of a fight's frame (the owner, 2026-11-26: "How can i improve world battle performance"); those on
//  their way in still walk every frame)
/* a fight on the map in the open (doc/OPEN_FIGHTS_DESIGN.md; the owner, 2026-11-14: "remove the battle area for hunting ... the
   same world speed", "the same as monsters", every fight on the map): reach: its size as it begins at most this many times its
   armies' sight (it has no edge: EDGELESS); lost: s a hunted beast none of yours sees may stay unseen before it has got away; world: the
   world runs on through it (openFightWorld): its clock and every other party, each frame's systems but still's (yours: your march,
   a holding or the road reached, your camp's), the days and hours of held's (your band's: its wages, its wounded, its food) kept
   till the fight is over, then run (Systems.hold); every: frames of the fight to one of the world's (their time run at once); smooth: those stepped each frame all the same, the people
   about you, who would run in jerks. on
   false: the world still */
const OPEN_FIGHT={on:true,reach:2.2,lost:20,world:true,every:3,still:['march','arrival','road','stay','capture','march guides','supply','raids','auto reinforce','travel awareness'],held:['band','wounded','companions','supply'],smooth:['town folk','wall watch','town watch']};
/* no edge (doc/OPEN_WORLD_FIGHTS_DESIGN.md; the owner, 2026-12-28: "can we just remove the battle rings concept then, make it like rts
   game?"; battle/fightground.js). Px are the map's, s the fight's own.
   foe: a foe this near is within reach (or as near as his shot or yours carries; twice it while one goes for the other); press: one at
   his heels; loose: s with none within reach and he has got away; tire: or this many with none at his heels; look: s between looks;
   part: the sides have parted with no foe this near any of yours for loose s; away: that, where the foe holds a place or your allies
   fight on; start: s before that may be asked of two who never met; still: s more before a foe who withdrew is let go in your sight;
   gone: game this far from every hunter, or a foe who got away this far from every man of yours, has left.
   chase (FightReach chase): t, s one the game leads goes after a runner; far, or px of the map from where he took it up; rest, s he
   then takes up no runner; cav, a rider's share more of both.
   flee: far, how far off the broken make for at a time; ways, the headings weighed; straight, what a clear straight way is worth; again,
   s a heading is kept; plans, ways found a frame at most.
   ground (the grids' window, FightGround): block, cells it is cut in; near, px from its edge a man or an order may come before a new one
   is made, ahead px past them; most, cells a side at most (a man is sent no farther from the others than that); ms, a frame's time for
   it; slack, a window wanted this share of the one in use, for idle s: a smaller one */
const EDGELESS={foe:70,press:25,loose:5,tire:20,look:.5,part:120,away:220,start:30,still:12,gone:200,chase:{t:8,far:90,rest:30,cav:1.5},
  flee:{far:90,ways:12,straight:.25,again:2,plans:4},ground:{block:16,near:45,ahead:95,most:448,ms:3,slack:.45,idle:12}};
// (in the fight on the map now: you, or a party, a beast or a herd in it or riding to it; the world's own moments leave it be:
// worldobject.js lodThink, march.js); a bout in the lists is between you and the champion alone, your band left as it is
const inMapFight=o=>!!B?.world&&!!o&&(o===P&&!B.world.bout||B.world.participants?.has(o));
// (held by it: in it, or one it has stepped aside out of its way (BattleBystanders), waiting there till it is over)
const fightHolds=o=>inMapFight(o)||!!B?.world?.bystanders?.entries.has(o);
// (the world's moment in a fight on the map (main.js, after the fight's): its clock and the systems but OPEN_FIGHT.still, your
// band's days and hours held; nothing while the fight is paused, forming up or over, nor round a sealed one: the battle lab's, lab.js)
// (every OPEN_FIGHT.every frames, the time since run at once: the world's systems each frame of a fight cost it some 4 ms a frame;
//  the owner, 2026-11-15: "fix the battle performance")
let OPEN_FIGHT_RT=0,OPEN_FIGHT_N=0;const OPEN_FIGHT_STILL=[...OPEN_FIGHT.still,...OPEN_FIGHT.smooth];
function openFightWorld(rt){const O=OPEN_FIGHT;if(!O.on||!O.world||!B?.world&&!B?.delve||B.world?.sealed||B.paused||B.deploy||B.muster?.active&&!B.world?.bout||B.over||G.dead||G.modal){OPEN_FIGHT_RT=0;OPEN_FIGHT_N=0;return}
  Time.pass(rt/Speed.mapRate()*G.speed);OPEN_FIGHT_RT+=rt;Systems.only(O.smooth,rt*G.speed*WORLD_PACE,rt);if(++OPEN_FIGHT_N<(O.every|0||1))return;rt=OPEN_FIGHT_RT;OPEN_FIGHT_RT=0;OPEN_FIGHT_N=0;
  Systems.hold=Systems.hold||new Set(O.held);lodTick(rt);Clock.advance(rt*G.speed*DAY/DAY_SECONDS);if(G.dead||!B)return;Systems.frame(rt*G.speed*WORLD_PACE,rt,OPEN_FIGHT_STILL,true)}
// (the fight over, B gone: your band's days and hours held through it run now; never while its Esc menu is up over it)
function openFightOver(){if(Systems.hold&&!B)Systems.release()}
// a fight on the map begun at once (the owner, 2026-11-12: "make battle seamless without preparations, no talking"): an encounter of
// these kinds opens no window first (no talk, no Attack, Auto-resolve or Flee: withdraw in the fight), and the armies form up where
// they stand, no muster (BattleMuster); sieges, raids, tournaments and caves keep their own. on false: the window and the muster, as before
const SEAMLESS={on:true,kinds:['party','lord','patrol','caravan','monster','field','villagers','estate','camp','ruin','outpost','guards']};
// (a party or beast you held on and chose Talk (Choose, a beast) in its ring: its meeting opens its window, its talk and its choices, once;
// the owner, 2026-11-12: "can we use hold to talk or take action instead of remove them completely")
const Talk={o:null,set(o){this.o=o},of(o){return!!o&&!!this.o&&(this.o===o||this.o===o.src)},clear(){this.o=null}};
const seamless=e=>!!(SEAMLESS.on&&WORLD_BATTLE.on&&e&&(SEAMLESS.kinds.includes(e.kind)||!!e.door)&&!Interior.on(e)&&!Talk.of(e.ref));
// Those near a fight on the map step aside out of its way and wait there till it is over (their own moments held: fightHolds), the
// world running on or not. Existing work/travel orders stay on their owners.
class BattleBystanders{
  constructor(area){this.area=area;this.time=0;this.next=0;this.entries=new Map();this.navs=new Map()}
  eligible(o){
    if(WorldCombat.live())return false;
    if(o===P||this.area.participants.has(o)||o.dead||o.gone||o.inside||o.fight||!Number.isFinite(o.x)||!Number.isFinite(o.y))return false;
    if(o.mapKind==='worker')return folkSeen(o);if(o.mapKind==='critter')return o.wild;
    if(o.mapKind==='road')return !o.trace&&!o.done&&(['approach','flee','walk','leave','bolt','graze'].includes(o.beh)||o.beh==='stay'&&o.D?.scene?.(o)?.every(([k])=>['walk','stand','soldier','rider','graze'].includes(k)));
    return ['lord','patrol','band','cparty','monster','caravan','refugee','ship'].includes(o.mapKind);
  }
  margin(o){return WORLD_BATTLE.avoid+(o instanceof Party?marchOuter(o):6)}
  mode(o){return o.mapKind==='ship'?'water':o.mapKind==='monster'&&MONSTERS[o.id]?.mythic?.fly?'air':'land'}
  nav(o){
    const mode=this.mode(o);let nav=this.navs.get(mode);if(nav&&nav.version===WAYV)return nav;
    const a=this.area,r=a.r+WORLD_BATTLE.avoid+96;
    nav=new MarchGround(P,[{x:Math.max(1,a.x-r),y:Math.max(1,a.y-r)},{x:Math.min(MW*TILE-1,a.x+r),y:Math.min(MH*TILE-1,a.y+r)}]);
    if(mode!=='land'){const g=nav.grid;nav.fly=mode==='air';for(let i=0;i<g.cost.length;i++){const x=nav.x+(i%g.C+.5)*g.cs,y=nav.y+(Math.floor(i/g.C)+.5)*g.cs;g.cost[i]=mode==='air'||isWater(Math.floor(x/TILE),Math.floor(y/TILE))?ROUTE.unit:0}g.wall.fill(0);nav.blocks=[];if(mode==='water')nav.stand=p=>nav.open(p)}
    this.navs.set(mode,nav);return nav;
  }
  plan(o){
    const a=this.area,nav=this.nav(o),safe=a.r+this.margin(o),dx=o.x-a.x,dy=o.y-a.y,d=Math.hypot(dx,dy),angle=d>1?Math.atan2(dy,dx):(folkHash(String(o.id||o.mapKind))%6283)/1000,goal={x:a.x+Math.cos(angle)*(safe+8),y:a.y+Math.sin(angle)*(safe+8)},reach=nav.island(o);
    let to=nav.snap(goal,reach,null,q=>Math.hypot(q.x-a.x,q.y-a.y)>=safe);
    // Trapped on a small island: move to the furthest reachable refuge instead of walking through water or walls.
    if(!to){const g=nav.grid;let best=d;for(let i=0;i<reach.length;i++)if(reach[i]&&g.cost[i]){const q={x:nav.x+(i%g.C+.5)*g.cs,y:nav.y+(Math.floor(i/g.C)+.5)*g.cs},r=Math.hypot(q.x-a.x,q.y-a.y);if(r>best&&nav.stand(q)){best=r;to=q}}}
    return to?{nav,to,path:nav.path(o,to),i:0,moving:o.moving}:null;
  }
  scan(){
    const objects=new Set([...W.parties,...W.monsters.map(asMonster),...W.caravans,...W.refugees.map(asRefugees),...W.critters.map(asHerd),...W.folk.map(asWorker),...W.ships.map(asShip),...roadList()]);
    for(const o of objects)if(!this.entries.has(o)&&this.eligible(o)&&Math.hypot(o.x-this.area.x,o.y-this.area.y)<this.area.r+this.margin(o)){const p=this.plan(o);if(p)this.entries.set(o,p)}
    for(const [o,p] of this.entries)if(!objects.has(o)||!this.eligible(o)){if(o.mapKind==='worker')o.moving=p.moving;this.entries.delete(o)}
  }
  speed(o){if(o.mapKind==='ship')return Speed.pace(o.k==='trade'?'ship':'boat');if(o.mapKind==='worker')return footPace(FIELD.hurry);if(o.mapKind==='critter')return CRITTERS[o.id].spd||20;if(o instanceof Party)return partySpeed(o,o.troops);return ENC_SPD.run}
  step(dt){
    this.time+=dt;if(this.time>=this.next){this.next=this.time+WORLD_BATTLE.avoidScan;this.scan()}
    for(const [o,p] of this.entries){if(!this.eligible(o))continue;if(p.nav.version!==WAYV){const q=this.plan(o);if(!q)continue;Object.assign(p,q)}
      let left=this.speed(o)*dt/this.area.scale,moved=0;
      while(left>0&&p.i<p.path.length){const q=p.path[p.i],dx=q.x-o.x,dy=q.y-o.y,d=Math.hypot(dx,dy);if(d<.1){p.i++;continue}const n=Math.min(left,d),to={x:o.x+dx*n/d,y:o.y+dy*n/d};if(!p.nav.clear(o,to))break;o.x=to.x;o.y=to.y;o.dir=dx>=0?1:-1;WALKED.set(o,(WALKED.get(o)||0)+n);left-=n;moved+=n}
      if(o.mapKind==='worker')o.moving=moved>0;
      if(o instanceof Party)MarchArmy.of(o).step(dt/(this.area.scale*WORLD_SCALE.move*WORLD_SCALE.travel));// (its men's time the party's own: moveStep's travel too, once)
    }
  }
  finish(){for(const [o,p] of this.entries)if(o.mapKind==='worker')o.moving=p.moving;this.entries.clear();this.navs.clear()}
}
/* the world's ground read into a field's grid (WorldBattleArea#terrain's, a fight on the map): each cell of a W x H field, s field px a world px, its corner at world (x0, y0): its tile's kind (water by its drawn depth,
   a ford's shallows wadeable), its height, its climate, a road, the steps of the map's high ground as walls; and what stands on it,
   solid, as the map's march has it (the owner, 2026-12-16: "When battle, it seems they can walk through walls and strucutres"; it had
   only the front strip of each building's picture and no wall at all: measured, none of the 852 cells on Ashford's walls solid, men
   in them at 128 looks of 2230): each building's and known site's footing (march.js marchFootings: PATHS.footing; off, the strip,
   as before), and every holding's ring of walls and moat, its gates too while they are shut (router.js holdShut, HOLD_SHUT.ring),
   but the ring being stormed (ring), which lays its own walks, towers and gates (battle/ringworks.js) */
function worldGrid(x0,y0,W,H,s,env,ring=null){
  const cs=TERRAIN.cs,T=FightGround.bare({c0:0,r0:0,C:Math.ceil(W/cs),R:Math.ceil(H/cs)},env);for(const _ of gridCells(T,x0,y0,s,ring))continue;return T}
// (its cells read, a pause after each row: grid T, its corner at world (x0, y0); skip: a block {c0, r0, c1, r1} of them known already, and
// the footings then looked up a patch at a time: a holding's first looked at make their pictures)
function* gridCells(T,x0,y0,s,ring=null,skip=null){
  const {cs,C,R}=T,W=C*cs,H=R*cs;
  const shut=new Set();for(const [t,k] of HOLD_SHUT.ring)if(k&&t!==ring)for(const i of k.tiles)shut.add(i);// (a cell its tile's, as its kind: a gate keeps its whole width)
  for(let r=0;r<R;r++){for(let c=0;c<C;c++){if(skip&&c===skip.c0&&r>=skip.r0&&r<skip.r1){c=skip.c1-1;continue}
    const i=r*C+c,p={x:x0+(c+.5)*cs/s,y:y0+(r+.5)*cs/s},tx=Math.floor(p.x/TILE),ty=Math.floor(p.y/TILE),j=ty*MW+tx,k=tAt(tx,ty);
    // (the water as the map walks it, by its drawn depth there (worldterrain.js drawnDepth, map.js WATER): ankle to waist deep a ford's
    //  shallows, deeper (swum, open water) deep; a water tile's dry px land. Was every water tile deep: a stream the bands waded walled
    //  the fight in two, the owner, 2026-11-17: "Fighting across river or stream is bugged")
    const dd=typeof drawnDepth==='function'?drawnDepth(p.x,p.y):(k===T_WATER?1:0),wet=dd>0?(depthBand(dd)>=4?TKIND.deep:TKIND.ford):-1;
    T.kind[i]=k===T_MOUNT?TKIND.rock:k===T_FORD?TKIND.ford:wet>=0?wet:k===T_FOREST?TKIND.wood:climAt(p.x,p.y)==='swamp'?TKIND.marsh:TKIND.open;
    if(k===T_ROAD){T.kind[i]=TKIND.open;T.road[i]=1}else if(k!==T_FORD&&depthBand(dd)>=3)T.wet[i]=1;/* (no way for heavy men: terrain.js deepShy) */T.clim[i]=WM.climAt(tx,ty);if(shut.has(j))T.built[i]=1;
    if(WM.has(tx,ty)){T.lvl[i]=Math.max(0,Math.min(3,(WM.elev[j]-64)>>5));const edge=WM.edge[j];if(p.x%TILE<cs/s&&edge&4)T.wall[i]|=4;if(p.x%TILE>TILE-cs/s&&edge&1)T.wall[i]|=1;if(p.y%TILE<cs/s&&edge&8)T.wall[i]|=8;if(p.y%TILE>TILE-cs/s&&edge&2)T.wall[i]|=2}
    }yield}
  const Q=skip?64:Math.max(C,R);for(let pr=0;pr<R;pr+=Q)for(let pc=0;pc<C;pc+=Q){if(skip&&pc>=skip.c0&&pr>=skip.r0&&Math.min(C,pc+Q)<=skip.c1&&Math.min(R,pr+Q)<=skip.r1)continue;yield;
  // (2 tiles past it: a building's footing may stand out of its lot; a cell it only touches, by a rounding (E), not taken)
  const M=2*TILE,E=1e-6;for(const box of marchBlocks(x0+pc*cs/s-M,y0+pr*cs/s-M,x0+Math.min(C,pc+Q)*cs/s+M,y0+Math.min(R,pr+Q)*cs/s+M)){if(ring&&box.ring===ring)continue;// (its own stairs: its ring's, battle/ringworks.js setStairs)
    for(let r=Math.max(0,Math.floor((box.y-y0)*s/cs+E));r<Math.min(R,Math.ceil((box.y+box.h-y0)*s/cs-E));r++)for(let c=Math.max(0,Math.floor((box.x-x0)*s/cs+E));c<Math.min(C,Math.ceil((box.x+box.w-x0)*s/cs-E));c++)if(!skip||r<skip.r0||r>=skip.r1||c<skip.c0||c>=skip.c1)T.built[r*C+c]=1;
  }}}
// (men made for a fight as one army, for the room they need: a garrison and a visiting lord's men can be of more kinds than an army has
// groups (ARMY_LIMIT), and their holding could not be stormed; the kinds past it measured as the first)
const marchMade=l=>{const K=[...new Set(l)].slice(0,ARMY_LIMIT);return asParty({troops:l.map(k=>K.includes(k)?k:K[0])})};
class WorldBattleArea{
  constructor(e){
    const other=e.ref?.src||e.ref,a={x:P.x,y:P.y,facing:marchFacing(P)},at0=other&&Number.isFinite(other.x)&&Number.isFinite(other.y)?other:{x:P.x+worldBattleReach(other),y:P.y};
    this.fight=e.fight||(e.kind==='field'?e.ref:null);const made=!(other instanceof Party)&&!this.fight&&!other?.ws&&!other?.postsAt;// (its men made for the fight: clearOf; not men with posts of their own, who start on them: place)
    const r0=Math.max(marchOuter(P),MarchArmy.spread(P)),r1=other instanceof Party?Math.max(marchOuter(other),MarchArmy.spread(other)):Math.max(WORLD_BATTLE.outer,...(other?.ws||(other?.postsAt||[]).flatMap(q=>q.foot?[q,q.foot]:[q])).map(f=>Math.hypot(f.x-at0.x,f.y-at0.y)+3),made?marchOuter(marchMade(e.list||[])):0);
    const b=made?WorldBattleArea.clearOf(a,at0,r0+r1+WORLD_BATTLE.clear):at0,d=Math.hypot(a.x-b.x,a.y-b.y),r=Math.max(r0,r1,(d+r0+r1)/2),at=d>0?(r-r0)/d:0;
    this.initial=new Set([P,...(this.fight?[...this.fight.sides.flatMap((_,i)=>sideParties(this.fight,i))]:other?[other]:[])]);
    this.sightRadius=Math.max(vis(),WORLD_SCALE.sight[other?.mapKind==='lord'?'lord':other?.mapKind==='monster'?'monster':'band']);this.fighters=P.fighters+(this.fight?[...this.initial].filter(o=>o!==P).reduce((n,o)=>n+(o.fighters??o.troops.length),0):other instanceof Party?other.fighters:e.list?encounterMainFighters(e):e.n||0);
    this.viewport={x:G.cam.x,y:G.cam.y};this.scale=WORLD_BATTLE.scale;this.x=r0>=d+r1?a.x:r1>=d+r0?b.x:a.x+(b.x-a.x)*at;this.y=r0>=d+r1?a.y:r1>=d+r0?b.y:a.y+(b.y-a.y)*at;this.r=r;
    // A joined fight has several existing armies, each with its own formation footprint.
    if(this.fight)for(const o of this.initial){if(o===P)continue;const reach=Math.max(marchOuter(o),MarchArmy.spread(o)),dx=o.x-this.x,dy=o.y-this.y,dist=Math.hypot(dx,dy);if(dist+reach<=this.r)continue;if(reach>=dist+this.r){this.x=o.x;this.y=o.y;this.r=reach}else{const size=(this.r+dist+reach)/2,k=dist?(size-this.r)/dist:0;this.x+=dx*k;this.y+=dy*k;this.r=size}}
    // (ring: the field as the ring had it, who hears of the fight measured from it as ever (knows: the owner, 2026-11-14, "the join range
    // should be not that far, reduce to the original range"); r: the field, OPEN_FIGHT.reach as wide in the open)
    // (core: the ground the fighting sides stand on, both armies' bodies: where they reach one another, who takes part counted by it)
    // (the field in the open by the armies' size (the owner, 2026-11-22: "Fix battle area to be smaller based on army size"): their bodies
    //  (core), room px past them (a bow's reach on the map: 400 field px a 6) and perMan px a man's root, never more than it was, ring x
    //  OPEN_FIGHT.reach (2.2): that was 290 px across for a pack of wolves, 350 for 40 a side, its edge past your sight whatever the
    //  fight; now 120 and 190. Its edge may lie in your sight: a foe past it has got away as before)
    this.core=this.r;this.ring=Math.max(this.r,this.sightRadius*WORLD_BATTLE.sightBase+Math.sqrt(this.fighters)*WORLD_BATTLE.perFighter);
    this.fit=this.core+WORLD_BATTLE.room+Math.sqrt(this.fighters)*WORLD_BATTLE.perMan;this.r=OPEN_FIGHT.on?Math.min(this.fit,this.ring*OPEN_FIGHT.reach):this.ring;
    this.frame();
    this.joinedFight=!!this.fight;this.made=made;this.held=other;this.starts=[a,{x:b.x,y:b.y,facing:other instanceof Party?marchFacing(other):Math.atan2(a.y-b.y,a.x-b.x)}];this.participants=new Set([...this.initial,other,this.fight,...(e.kind==='villagers'?other?.ws||[]:[])]);this.pending=[];this.turned=new Set();this.arrivals=[];this.serial=0;this.near=new FightReach(this);this.marchClamp=p=>this.world(this.constrain(this.field(p),18));this.marchInside=p=>this.inside(this.field(p),6);
    RingWorks.fit(this,e);// (a walled holding's assault: its ring whole in the field, battle/ringworks.js)
  }
  // (the field is the whole map's, its corner the map's (x0, y0); the fight's middle on it (cx, cy) and its reach (radius), field px, moved
  // with it (focus); span: the square of ground it begins on, px a side)
  frame(){this.span=Math.ceil(2*(this.r+WORLD_BATTLE.apron));this.x0=this.y0=0;this.cx=this.x*this.scale;this.cy=this.y*this.scale;this.radius=this.r*this.scale}
  // (where the fighting is now: the middle of those in it (field px x, y; L: they), who joins it measured from there; a siege's its ring)
  focus(x,y,L){if(this.ringOf||this.sealed)return;let r=0;for(const u of L)r=Math.max(r,Math.hypot(u.x-x,u.y-y));this.ext=r/this.scale;this.cx=x;this.cy=y;this.x=x/this.scale;this.y=y/this.scale;
    this.r=Math.max(this.fit,this.ext+WORLD_BATTLE.room);this.radius=this.r*this.scale}
  // (a place held against you: its walls, its camp, its own at their posts)
  placed(){const e=G.enc;return!!this.ringOf||!!e&&(!!e.door||['camp','ruin','outpost','estate','guards'].includes(e.kind))}
  /* (the owner, 2026-11-01: a camp's defenders spawned in one heap among his men) a fight at a place: men made for it, with no army
     of theirs on the map (not a party's, a fight's or workers', who stand where they are), muster at the place (b), pushed out to
     its far side from your army (a) till the two stand d apart (both armies' rooms and WORLD_BATTLE.clear); on it, along your
     facing. Your army keeps its ground (march.js ringReach halts it outside) */
  static clearOf(a,b,d){const dx=b.x-a.x,dy=b.y-a.y,n=Math.hypot(dx,dy);if(n>=d)return b;const k=n>.5?1/n:0,ux=k?dx*k:Math.cos(a.facing),uy=k?dy*k:Math.sin(a.facing);
    return{x:clamp(a.x+ux*d,0,MW*TILE),y:clamp(a.y+uy*d,0,MH*TILE)}}
  // (men standing for the place, made for the fight (its chieftain, its garrison): they form round their side's start, not on it)
  madeBy(owner){return this.made&&owner===this.held}
  field(p){return{x:(p.x-this.x0)*this.scale,y:(p.y-this.y0)*this.scale}}
  world(p){return{x:this.x0+p.x/this.scale,y:this.y0+p.y/this.scale}}
  distance(p){return Math.hypot(p.x-this.cx,p.y-this.cy)}
  // (within the fight's own reach now, as far as it is joined from)
  within(p,pad=0){return this.distance(p)<=this.radius-pad}
  // (on the ground made for it, pad field px in from its edge; and held where a man may be sent: FightGround limits)
  inside(p,pad=0){return this.ground?this.ground.holds(p,pad):this.within(p,pad)}
  constrain(p,pad=6){const L=this.ground?this.ground.limits():[0,0,BW,BH];return{x:clamp(p.x,L[0]+pad,L[2]-pad),y:clamp(p.y,L[1]+pad,L[3]-pad)}}
  // (the ground it is fought on now, a box of the map)
  box(){const w=this.ground.rect,k=TERRAIN.cs/this.scale;return{x:w.c0*k,y:w.r0*k,w:w.C*k,h:w.R*k}}
  // (straight away from the foes nearest: where one who leaves is drawn making for)
  exit(u){let ax=0,ay=0;for(const e of B.units)if(e.hp>0&&!e.left&&!e.rout&&battleEnemy(u,e)){const dx=u.x-e.x,dy=u.y-e.y,q=Math.max(1,dx*dx+dy*dy);ax+=dx/q;ay+=dy/q}
    const d=Math.hypot(ax,ay),k=EDGELESS.flee.far*this.scale;if(!d){ax=u.team?1:-1;ay=0}else{ax/=d;ay/=d}return this.constrain({x:u.x+ax*k,y:u.y+ay*k},12)}
  // The combat grid samples this exact window of the world. No mirrored/generated arena replaces it.
  terrain(){
    this.ground=new FightGround(this,this.startBox());const T=this.ground.terrain();
    OutpostTower.lay(T,this);// (a standing outpost tower: raised, sheer but its ladder, world/outposts.js)
    this.works=this.ringOf?new RingWorks(this.ringOf,this,T):null;// (a walled holding's ring: its walks, towers and gates, battle/ringworks.js)
    const plan={recipe:'world',hills:[],woods:[],marsh:[],rocks:[],rivers:[],lane:0,built:{houses:[],fields:[]}};this.routes(T);T.finish({seed:WM.seedNum||1},plan,BW,8,BH-8,1,false);return T;
  }
  // (the ground it begins on: its own, and the armies already in it)
  startBox(){const s=this.scale,h=this.span/2,b=[this.x-h,this.y-h,this.x+h,this.y+h],e=G.enc;if(e&&!this.ringOf)for(const f of [...(e.allies||[]),...(e.foes||[])]){const o=f.src||f;if(!Number.isFinite(o.x)||!(o instanceof Party))continue;
      const r=marchOuter(o)+6;if(Math.hypot(o.x-this.x,o.y-this.y)-r<=this.core){b[0]=Math.min(b[0],o.x-r);b[1]=Math.min(b[1],o.y-r);b[2]=Math.max(b[2],o.x+r);b[3]=Math.max(b[3],o.y+r)}}return b.map(v=>v*s)}
  // (its ways on the grid T; made again when its ground changes: a gate broken, a wall down, battle/ringworks.js)
  routes(T){T.routes.build(8,BH-8);this.ground?.changed()}
  // (the nearest open ground to p; dry: a place for an engine, no water within dry px of it)
  openPoint(p,T=B?.terrain,dry=0){
    const wet=q=>{const k=T.kind[tIx(T,q.x,q.y)];return k===TKIND.ford||k===TKIND.deep},a=this.constrain(p,12),ok=q=>!T||!T.solid[tIx(T,q.x,q.y)]&&!(dry&&[[0,0],[1,0],[-1,0],[0,1],[0,-1]].some(([i,j])=>wet({x:q.x+i*dry,y:q.y+j*dry})));if(ok(a))return a;
    for(let r=16;r<this.radius*2;r+=16)for(let k=0;k<16;k++){const q={x:a.x+Math.cos(k*Math.PI/8)*r,y:a.y+Math.sin(k*Math.PI/8)*r};if(this.inside(q,12)&&ok(q))return q}return a;
  }
  // (where a man at a post of his own, at p, starts: there, or the nearest open ground a step or two off; the owner, 2026-12-30: "teleport happen when i
  // start attacking other guards": held to the ground round the men set down so far (constrain), he was pulled to your hero's side)
  postPoint(p){const T=B.terrain,a={x:clamp(p.x,12,BW-12),y:clamp(p.y,12,BH-12)},ok=q=>!T.solid[tIx(T,q.x,q.y)];if(!T||!this.inside(a,12))return this.openPoint(p);if(ok(a))return a;
    for(let r=2;r<=16;r+=2)for(let k=0;k<16;k++){const q={x:a.x+Math.cos(k*Math.PI/8)*r,y:a.y+Math.sin(k*Math.PI/8)*r};if(this.inside(q,12)&&ok(q))return q}return this.openPoint(p)}
  place(g,units,anchor,offset,owner=anchor,initial=false){
    const face=anchor.facing??(initial&&owner instanceof Party?marchFacing(owner):Math.atan2(this.y-anchor.y,this.x-anchor.x)),co=Math.cos(face),si=Math.sin(face),dir=co>=0?1:-1,p=this.openPoint(this.field({x:anchor.x+offset.x*co-offset.y*si,y:anchor.y+offset.x*si+offset.y*co}));
    g.ax=p.x;g.ay=p.y;g.face=g.currentFacing=face+(offset.face||0);g.order='hold';if(initial&&offset.id&&g.form!=='pack'){g.form=offset.form;g.files=offset.files}const slots=formSlots(g.form,units.length,g.face,g.files,WORLD_BATTLE.sprite);
    const army=MARCH_ARMIES.get(owner),march=army?.forGroup(marchRowOf(g,units[0])).filter(m=>!B.units.some(u=>!units.includes(u)&&u.marchUnit===m))||[];
    units.forEach((u,i)=>{u.sx=slots[i][0];u.sy=slots[i][1];const mini=march[i],worker=owner.ws?.find(f=>!f.gone&&workerAppearance(f).type===u.type&&!B.units.some(v=>v.worker===f)),post=owner.postsAt?.find(f=>f.type===u.type&&!B.units.some(v=>v.post===f));let q=worker?this.field(worker):post?post.up?this.field(u.post=post):this.postPoint(this.field(u.post=post)):mini?this.field(mini):initial&&Number.isFinite(owner.x)&&!this.madeBy(owner)?this.field(owner):this.openPoint({x:p.x+u.sx,y:p.y+u.sy});{const T=B.terrain,c=T&&this.inside(q,6)?tIx(T,q.x,q.y):-1;if(!u.post?.up&&c>=0&&T.solid[c]&&(!initial&&mini||T.kind[c]===TKIND.rock))q=this.openPoint(q)}/* (none on the rock: one who climbed or flew there steps off it, map.js rockOk) */u.x=q.x;u.y=q.y;u.dir=worker?(worker.dir<0?Math.PI:0):mini?.dir??face;u.face=Math.cos(u.dir)>=0?1:-1;
      u.v=u.hero||u.leader?0:mini?mini.id%6:u.v;u.worldTint=owner!==P&&FACS[forceRealm(owner)]?.col||(owner?.look?owner:u.sourceArmy)?.look?.().col;u.worldSide=owner.mapKind==='monster'?1:0;delete u.look;delete u.side;// (your band keeps its map colour, P.look; any other force wears its realm's; a bare record, as guards at their posts, its army's)
      if(owner.ws)u.worldTint=FACS[owner.fac]?.col||'#bda882';if(worker){u.worker=worker;const L=workerAppearance(worker);u.v=L.v;u.worldTint=L.tint}
      if(mini){u.marchUnit=mini;if(!mini.character)Wounds.into(u,Wounds.share(mini));/* (with the health his last fight left him: world/wounds.js) */if(!this.inside(q,6)){u.hpLeft=u.hp;u.hp=0;u.left=true;u.waiting=true;this.arrivals.push({u,mini,army})}}
      if(u.post&&owner.town)Wounds.into(u,Wounds.post(townBy(owner.town),u.post.key))});
    if(march.length||owner.postsAt){const live=units.filter(u=>u.hp>0);if(live.length){g.ax=live.reduce((n,u)=>n+u.x-u.sx,0)/live.length;g.ay=live.reduce((n,u)=>n+u.y-u.sy,0)/live.length}}
  }
  syncCamera(){
    BVW=VW;BVH=VH;void this.mid;const c=B.cam||(B.cam={keys:{},lt:0});c.z=1/this.scale;c.fit=false;c.x=(G.cam.x-this.x0)*this.scale;c.y=(G.cam.y-this.y0)*this.scale;
  }
  /* The view to 1/VS px, as on the march (render.js WorldFrame: snapV; the owner, 2026-11-29: "I still see bandits or other unit
     shaking the grass, also in the battle"): it follows your hero as the men walk to their places and goes where you drag it, by any
     part of a px, and the map under the fight and the fight's own men each round such a view their own way, so the men stood a
     screen px off the ground and the grass at most of its places and stepped to and fro on it as it moved (measured: the view moved
     0.11 px a step, the men's part of the screen off the ground's at 22 steps of 24). eye: the view as asked, whole, so moves
     smaller than a screen px add up (sx, sy: what it was set to: another's hand on G.cam since is taken as asked). It is the view's
     middle that is kept (mid), so a zoom or a phone turned leaves it where it was; look puts it at (x, y), on the map and no farther than a quarter of the
     screen past the fight's field (it could be dragged off to the world's far end, the fight lost to sight)
     (since 2026-12-28 anywhere on the map: the fight has no field's edge) */
  get mid(){const e=this.eye;return e&&e.sx===G.cam.x&&e.sy===G.cam.y?e:(this.eye={x:G.cam.x+VW/2,y:G.cam.y+VH/2,sx:G.cam.x,sy:G.cam.y})}
  look(x,y){const e=this.mid,W=MW*TILE,H=MH*TILE;e.x=W>VW?clamp(x,VW/2,W-VW/2):W/2;e.y=H>VH?clamp(y,VH/2,H-VH/2):H/2;
    G.cam.x=e.sx=snapV(Math.max(0,e.x-VW/2));G.cam.y=e.sy=snapV(Math.max(0,e.y-VH/2));this.syncCamera()}
  pan(dx,dy){const e=this.mid;this.look(e.x+dx,e.y+dy)}
  // (the map under the fight; in the 3D view (world3d.js) the map and the fight's men in it, the camera known first: render.js fightEnts)
  base(){if(typeof World3D!=='undefined'&&World3D.live()){this.syncCamera();ctx.save();try{World3D.frame()}finally{ctx.restore()}this.syncCamera();return}
    ctx.save();try{drawWorld()}finally{ctx.restore()}this.syncCamera()}
  hides(o){return o===P||this.participants.has(o)&&!this.pending.some(p=>p.o===o)}
  // (each side's sight, disks {x, y, r} in world px: yours, every living man's of yours (fog.js Sight: those that make its edge);
  // the foe's, each of his men's, one inside another's dropped)
  sight(team=0){
    const b=B,V=vis();if(!b||b.world!==this)return[];
    if(!team)return yourSight(V).eyes;
    if(!this.view||this.view.t!==b.t||this.view.v!==V||this.view.n!==b.units.length)this.view={t:b.t,v:V,n:b.units.length,teams:{}};
    if(this.view.teams[team])return this.view.teams[team];
    const points=b.units.filter(u=>u.team===team&&u.hp>0&&!u.left&&!u.rout).map(u=>({...this.world(u),r:(team?this.sightRadius:V)*fogRange(u)/FOG.char}));
    return this.view.teams[team]=points.filter((p,i)=>!points.some((q,j)=>j!==i&&(q.r>p.r||q.r===p.r&&j<i)&&Math.hypot(p.x-q.x,p.y-q.y)<=q.r-p.r));
  }
  seesWorld(x,y,team=0){return team?this.sight(team).some(p=>(x-p.x)**2+(y-p.y)**2<p.r*p.r):B?.world===this&&yourSight().sees(x,y)}
  visible(p,team=0){const q=this.world(p);return this.seesWorld(q.x,q.y,team)}
  clipSight(){ctx.beginPath();for(const p of this.sight()){const q=this.field(p),r=p.r*this.scale;ctx.moveTo(q.x+r,q.y);ctx.arc(q.x,q.y,r,0,Math.PI*2)}ctx.clip()}
  draw(){
    OutpostTower.draw(this);// (an outpost tower's ladder: world/outposts.js)
    if(this.works)this.works.draw();// (a holding's ring: its ladders, ram, engines and banner, battle/ringworks.js RingFightArt)
    this.drawArrivals();
    // (one coming in through the map's water wading in it as a marcher, marchdraw.js wadeAt, wadeDraw; in the 3D view they stand in it with the rest: world3d.js fight)
    if(typeof World3D!=='undefined'&&World3D.live())return;
    for(const a of this.arrivals){const p=this.field(a.mini);if(a.u.team&&!this.visible(p))continue;const s=marchSprite(a.mini,a.army.owner),k=WORLD_BATTLE.sprite;wadeDraw(s,p.x,p.y,Math.cos(a.mini.dir??a.army.face)<0?-k:k,k,-Math.floor(s.width/2),-s.height+2,wadeAt(a.mini.x,a.mini.y),a.mini.id||0,true)}
  }
  /* where each army joining is (the owner, 2026-10-30: "an icon at the edge of the ring where that unit is coming in"; no ring since
     2026-12-28): a marker over it while it closes in (pending) and while its men walk in (arrivals), or, out of the view, at the view's
     edge toward it, an arrow its way; in its colour by where it stands with you (ARRIVAL.col), its banner over it, its name; it fades over
     ARRIVAL.fade s once all are in. Drawn only (on the real clock; this.marks: the last seen of each) */
  arrivalsNow(){const at=new Map(),add=(o,team,p)=>{if(!o||!Number.isFinite(p.x))return;const m=at.get(o)||{o,team,x:0,y:0,n:0};m.x+=p.x;m.y+=p.y;m.n++;at.set(o,m)};
    for(const a of this.pending)add(a.o,a.team,this.field(a.o));for(const a of this.arrivals)add(a.army.owner,a.u.team,this.field(a.mini));return [...at.values()]}
  drawArrivals(){const A=ARRIVAL,now=performance.now()/1000,M=this.marks||(this.marks=new Map()),k=this.scale/WORLD_BATTLE.scale*WORLD_BATTLE.sprite,S=this.sides,V=camView();
    for(const m of this.arrivalsNow()){const r=S?.byOwner.get(armySource(m.o)),key=S&&r?S.colourKey(r.team):m.team?'foe':'ally';
      M.set(m.o,{x:m.x/m.n,y:m.y/m.n,col:A.col[key]||A.col.neutral,name:r?S.label(r):m.o.name||(m.o.mapKind==='lord'?lordName(m.o):'An army'),b:m.o.banner?.(),seen:now})}
    for(const [o,m] of M){const q=(now-m.seen)/A.fade;if(q>=1){M.delete(o);continue}const al=q>0?1-q:.75+.25*Math.sin(now*A.pulse*6.283),e=(A.r+A.edge)*k,ty=m.y-fieldLift(m.x,m.y)-A.over*k,x=clamp(m.x,V.x+e,V.x+V.w-e),y=clamp(ty,V.y+e*2,V.y+V.h-e*2),out=x!==m.x||y!==ty,d=Math.hypot(m.x-x,ty-y)||1,c=out?(m.x-x)/d:0,s=out?(ty-y)/d:1;
      ctx.save();ctx.globalAlpha=al;ctx.translate(Math.round(x),Math.round(y));ctx.scale(k,k);
      ctx.fillStyle='#14161e';ctx.beginPath();ctx.arc(0,0,A.r+1,0,6.283);ctx.fill();ctx.fillStyle=m.col;ctx.beginPath();ctx.arc(0,0,A.r,0,6.283);ctx.fill();
      ctx.fillStyle='#14161e';ctx.beginPath();ctx.moveTo(c*A.r*.65,s*A.r*.65);ctx.lineTo(-s*A.r*.45-c*A.r*.25,c*A.r*.45-s*A.r*.25);ctx.lineTo(s*A.r*.45-c*A.r*.25,-c*A.r*.45-s*A.r*.25);ctx.closePath();ctx.fill();// (its arrow: the way it is)
      if(m.b){const sp=bannerSprite(m.b,Math.floor(now*2)%2);ctx.drawImage(sp,-sp.px,-A.r-sp.py)}ctx.restore();
      ctx.save();ctx.globalAlpha=al;txt(m.name,Math.round(x),Math.round(y+(A.r+5)*k),m.col,'center');ctx.restore()}}
  /* the way one running takes (the broken; those withdrawing): to a place away from the foe (FightReach goal), found again as he reaches it
     or every EDGELESS.flee.again s, a few men's a frame. Never the whole field searched (the owner, 2026-11-15, "fix the battle
     performance") */
  escapePlan(u){
    const g=B.terrain?.route?.[groundWho(u.s)],N=this.near;if(!g)return null;const old=u.worldEscape,on=old&&old.g===g&&old.v===g.v;if(on&&B.t<old.t&&!(old.to&&Math.hypot(old.to.x-u.x,old.to.y-u.y)<2*g.cs))return old;
    if(!N.mayPlan())return on?old:null;const q=N.goal(u,g),to=q.to,p=to?routePath(g,u.x,u.y,to.x,to.y):[];
    return u.worldEscape={g,v:g.v,to,p,i:0,t:Math.max(q.t,B.t+.5)};
  }
  escapeWay(u,w=this.escapePlan(u)){if(!w)return null;const {g,p}=w;
    while(w.i<p.length-1&&(Math.hypot(p[w.i][0]-u.x,p[w.i][1]-u.y)<1||lineClear(g,u.x,u.y,...p[w.i+1])))w.i++;
    const q=p[w.i];if(!q)return null;const dx=q[0]-u.x,dy=q[1]-u.y,d=Math.hypot(dx,dy);return d>.001?[dx/d,dy/d,d]:null;
  }
  watchBlocked(){
    if(B.over||B.t<(this.blockCheck||0))return;this.blockCheck=B.t+3;
    const a=B.units.filter(u=>u.team===0&&fighting(u)),b=B.units.filter(u=>battleEnemy(0,u)&&fighting(u));if(!a.length||!b.length||B.t-(B.lastHit||0)<WORLD_BATTLE.blocked){this.blockAt=null;return}
    const canReach=(mine,foes)=>{
      const tested={};for(const u of mine){const range=u.empty?BLADE.reach*meleeK():u.s.range||u.s.reach||12;if(foes.some(e=>Math.hypot(u.x-e.x,u.y-e.y)<=range+8*meleeK()&&!terrainBlocksView(u,e)))return true;
        const who=routeWho(u.s),g=B.terrain.route[who],i=routeIx(g,u.x,u.y);let seen=tested[who];if(!seen)tested[who]=seen=new Uint8Array(g.cost.length);if(seen[i])continue;const flood=routeFlood(g,i);for(let k=0;k<flood.length;k++)if(flood[k])seen[k]=1;if(foes.some(e=>flood[routeIx(g,e.x,e.y)]))return true;
      }return false;
    };
    if(canReach(a,b)||canReach(b,a))return;
    B.stalemate=true;B.retreat=true;B.over=true;B.win=false;B.endT=END_WAIT;log('The armies disengage: impassable ground blocks every route through the battle area.','gold','war');
  }
  /* one broken runs from the foe till he has got away (FightReach away: none within reach, or none at his heels for a while), wherever that
     is, and may be run down till then; away, he stands and gets his breath, and may rally there as ever (morale.js); a foe broken for
     good runs on and is let go once none of yours sees him. (A line he was safe past there never is again: the owner, 2026-10-31: "they will be
     immortal beyond the boundary") */
  // (a holding's guard who ran from you once does not again: he yields, world/guardtalk.js giveUp)
  escape(u,dt){if(u.post&&GuardTalk.giveUp(u))return;const N=this.near;if(u.shattered&&N.gone(u))return this.depart(u);
    // (he runs as any man runs (actors.js: his speed, tired or spent the slower, groundMul: the map's scale, the ground, the battle's
    //  pace), a tenth faster for his life; out of breath (FATIGUE.runMin) he walks; drawn as he goes, running or walking; the owner,
    //  2026-11-20: "when they flee they run. But running and all those also based on stamina")
    const way=N.away(u)&&!(u.shattered&&u.team)?null:this.escapeWay(u);if(!way){u.spdNow=0;return fatigueStep(u,dt,false,false,false)}
    const wk=staOf(u)<FATIGUE.runMin,spd=(wk?u.s.spd*MARCH.walk:u.s.spd*Speed.ratio('rout','run'))*tiredMul(u).spd,s=Math.min(way[2],spd*dt*groundMul(u,way[0],way[1]));
    u.x+=way[0]*s;u.y+=way[1]*s;u.dir=Math.atan2(way[1],way[0]);u.face=way[0]>0?1:-1;u.spdNow=spd;fatigueStep(u,dt,s>0,wk,false);
  }
  depart(u){u.fled=true;const key=u.team?'fledFoes':'fledMine';B[key]=(B[key]||0)+1;delete u.worldEscape;leaveField(u)}
  // (the map's trees in the fight (march.js MARCH_FOOT.trunk; the owner, 2026-12-22: "Make sure trees have small collision"): no one
  // walks through a trunk, each soldier's step this frame held off them as on the march (trunkHold, in the world's px; was: where
  // each stood as the frame began); a big one shoulders through and one on the wing passes over, as past a battlefield's own trees)
  trees(was){if(!MARCH_FOOT.trunk.on)return;const s=this.scale,M=TRUNK_MAN;
    for(const u of B.units){if(u.hp<=0||u.s.big||u.aloft)continue;const w=was.get(u);if(!w)continue;M.x=this.x0+u.x/s;M.y=this.y0+u.y/s;M.id=u.id;
      if(trunkHold(M,u,this.x0+w[0]/s,this.y0+w[1]/s,B.t)){u.x=(M.x-this.x0)*s;u.y=(M.y-this.y0)*s}}}
  // (no one off the ground made under him: it is made again before he is near its edge, FightGround step; an order as far as one may be sent)
  clamp(){const w=this.ground.rect,k=TERRAIN.cs,x0=w.c0*k+8,y0=w.r0*k+8,x1=(w.c0+w.C)*k-8,y1=(w.r0+w.R)*k-8;for(const u of B.units)if(u.hp>0){u.x=clamp(u.x,x0,x1);u.y=clamp(u.y,y0,y1)}
    for(const g of Object.values(B.groups))if(g.order!=='rout'&&g.order!=='withdraw'){const p=this.constrain({x:g.ax,y:g.ay},16);g.ax=p.x;g.ay=p.y;for(const q of g.queue||[]){const a=this.constrain(q,16);q.x=a.x;q.y=a.y}}
    B.high?.keep()}// (those up high where they are: battle/highpost.js)
  step(dt){
    this.near.step();if(B.over)return;this.ground.step();
    B.surprise?.step();B.campWake?.step();B.doorOut?.step();B.gateOut?.step();B.watchCall?.step();this.enterMarchers(dt);OutpostTower.step(B);B.high?.step(dt);// (an outpost tower's archers falling back from its ladder)
    // (who rides in looked for every WORLD_BATTLE.scan s of the fight, not every frame; none, and no one stepping aside, round a sealed one)
    if(this.sealed)return this.watchBlocked();const look=(this.scanT=(this.scanT||0)-dt)<=0;if(look)this.scanT=WORLD_BATTLE.scan;this.reinforce(dt,look);(this.bystanders||(this.bystanders=new BattleBystanders(this))).step(dt);this.watchBlocked();
  }
  enterMarchers(dt){
    if(!this.arrivals.length)return;for(const army of new Set(this.arrivals.map(a=>a.army))){const o=army.owner,d=Math.hypot(o.x-this.x,o.y-this.y);if(o!==P&&d>Math.max(0,this.r-marchOuter(o)-3))walk(o,this.x-o.x,this.y-o.y,Math.min(d,partySpeed(o,o.troops)*dt/this.scale));army.step(dt/(this.scale*WORLD_SCALE.move*WORLD_SCALE.travel),false,this.marchClamp,this.marchInside)}let entered=false;
    this.arrivals=this.arrivals.filter(a=>{const p=this.field(a.mini),u=a.u;u.x=p.x;u.y=p.y;if(!this.inside(p,6))return true;u.hp=u.hpLeft;delete u.waiting;delete u.left;SiteLife.bind(B,this,[u]);heralded([u]);const r=B.groups[u.grp]?.resolve;if(r){r.refreshState();r.sync()}entered=true;return false});
    if(entered){B.cmdT=0;B.moraleNext=0;setOrderUI()}
  }
  teamFor(o){
    const e=G.enc;if(!e)return -1;if(this.sides){const r=this.sides.reserve(o);return r?r.team:-1}if(o.mapKind==='monster')return e.kind==='monster'&&o.id===e.ref?.id?1:-1;const side=reinforceSide(e,o);if(side!==null)return side;if((e.allies||[]).some(f=>(f.src||f)===o))return 0;if((e.foes||[]).some(f=>(f.src||f)===o))return 1;
    if(o.mapKind==='band'&&e.kind==='party')return (o.kind||'bandits')===((e.ref?.src||e.ref)?.kind||'bandits')?1:-1;
    return o.mapKind==='cparty'?0:o.mapKind==='lord'&&lordWhy(e,o)||o.mapKind==='patrol'&&watchWhy(e,o)?0:-1;
  }
  /* whether o takes part in the fight (the owner, 2026-11-20: "only consider them when they actually in the attack range"): its own
     body (march.js marchOuter) reaching the ground the fight is fought on, R (reach: the sides' bodies it began with, core, or as far
     out as a man still fights now), as engage.js inFightReach counts the armies at its start; one walking into it mid-fight joins
     then. An army counted in it at its start (the encounter's allies and foes) is in it wherever it stands, and walks in. Your
     companions' parties and the lords riding in your host are with you: they know of it from as far as of old, WORLD_BATTLE.join
     past the ring's edge */
  knows(o,R=this.reach(),E=this.counted()){const d=Math.hypot(o.x-this.x,o.y-this.y);if(E.has(o))return true;
    return o.mapKind==='cparty'||o.follow?d<=(this.ring??this.r)+WORLD_BATTLE.join:d-marchOuter(o)<=R}
  // (the armies counted in it at its start: the encounter's allies and foes, by their owners)
  counted(){const e=G.enc,s=new Set();if(e)for(const f of [...(e.allies||[]),...(e.foes||[])])s.add(f.src||f);return s}
  reach(){return Math.max(this.core??this.r,Math.min(this.ext||0,this.fit||0))}// (from the middle of those fighting now: focus; no farther than its ground was wide)
  reinforce(dt,look=true){
    if(look){const R=this.reach(),E=this.counted();for(const o of [...W.lords,...W.patrols,...cparties(),...bandits,...W.monsters.map(asMonster)]){if(this.participants.has(o)||o.dead||o.gone||o.inside||o.fight||!o.troops.length||!this.knows(o,R,E)||!this.tempted(o))continue;const team=this.teamFor(o);if(team<0)continue;this.participants.add(o);this.pending.push({o,team});if(this.sides){const r=this.sides.byOwner.get(o);fieldLog(this.sides.label(r)+' approaches: '+this.sides.intent(r)+'.',battleEnemy(0,team)?'bad':'gold','war')}}}
    for(let i=this.pending.length-1;i>=0;i--){const a=this.pending[i],o=a.o,d=Math.hypot(o.x-this.x,o.y-this.y);if(this.sides){const r=this.sides.byOwner.get(o);if(r)a.team=r.team}if(d>this.r-3){const sp=Math.min(d,partySpeed(o,o.troops)*dt/this.scale);walk(o,this.x-o.x,this.y-o.y,sp);MARCH_ARMIES.get(o)?.step(dt/(this.scale*WORLD_SCALE.move),false);if(d<(a.best??Infinity)-1){a.best=d;a.stuck=0}else if((a.stuck=(a.stuck||0)+dt)>WORLD_BATTLE.stall)this.turnAway(i);continue}if(this.sides&&!this.sides.room(o,a.existing?a.existing.reduce((n,id)=>n+B.units.filter(u=>u.grp===id).length,0):null)){if((a.full=(a.full||0)+dt)>WORLD_BATTLE.stall)this.turnAway(i);continue}this.under(o);if(a.existing){for(const id of a.existing){const g=B.groups[id],m=B.units.filter(u=>u.grp===id);for(const u of m){u.hp=u.hpLeft;delete u.left;delete u.waiting}this.place(g,m,o,{x:0,y:(a.existing.indexOf(id)-(a.existing.length-1)/2)*5},o);if(g.resolve){g.resolve.refreshState();g.resolve.sync()}}SiteLife.bind(B,this);if(this.sides){const r=this.sides.byOwner.get(o);if(r)r.joined=true}B.cmdT=0;B.moraleNext=0;B.sight=null;log((o.mapKind==='lord'?lordName(o):o.name||o.label?.()||'An army')+' enters the battle.',a.team?'bad':'good','war');battleEvent('reinforcement',{party:o,team:a.team});setOrderUI()}else this.join(o,a.team);this.pending.splice(i,1)}
  }
  /* whether a band or a beast (JOIN_RULES.wild) near the fight rides in now (the owner, 2026-10-30: beasts joining a battle in the
     middle of a holding; bandits "likely not to join a clash between big armies ... when both have low unit count or fighting for
     some time"): it weighs the fight every JOIN_RULES.every s of it. A band, when the field is small (no side over band.small men
     still fighting) or worn (after band.after s, band.worn of those who began it down), by band.chance; a beast, only a hungry
     kind (aggro) and never within beast.near px of a holding, by beast.chance. Your lords, watches and companions as ever */
  tempted(o){if(!JOIN_RULES.wild(o)||JOIN_RULES.kin(o,G.enc))return true;const J=JOIN_RULES,M=this.mulled||(this.mulled=new Map()),t=M.get(o);if(t!=null&&B.t<t)return false;M.set(o,B.t+J.every);
    if(o.mapKind==='monster'){const X=J.beast;return !!MONSTERS[o.id]?.aggro&&!TOWNS.some(h=>Math.hypot(h.x-o.x,h.y-o.y)<X.near)&&Math.random()<X.chance}
    const X=J.band,by=new Map();for(const u of B.units)if(fighting(u))by.set(u.team,(by.get(u.team)||0)+1);const now=[...by.values()].reduce((n,v)=>n+v,0),most=Math.max(0,...by.values());
    this.began=this.began||Math.max(now,1);const small=most<=X.small,worn=B.t>=X.after&&now<=this.began*(1-X.worn);return (small||worn)&&Math.random()<X.chance}
  // a pending army that stops closing in (a river, a wall, the land) turns away: the fight no longer waits on it
  turnAway(i){const o=this.pending.splice(i,1)[0].o,r=this.sides?.byOwner.get(o);this.turned.add(o);if(r)r.away=true;log((r?this.sides.label(r):o.mapKind==='lord'?lordName(o):o.name||'An army')+' cannot reach the battle and turns away.','gold','war')}
  // (the ground made under army o, riding in, at once: its men stand where they are)
  under(o){const s=this.scale,r=(marchOuter(o)+6)*s,p=this.field(o);this.ground?.cover([p.x-r,p.y-r,p.x+r,p.y+r])}
  join(o,team){
    if(this.sides){let r=this.sides.byOwner.get(o)||this.sides.reserve(o);if(!r||r.joined||!this.sides.room(o))return false;team=r.team}
    this.under(o);const e=G.enc,list=team?e.foes:e.allies;let force=list.find(f=>(f.src||f)===o);if(!force){force=forceOf(o);if(!this.sides||team===0||this.sides.active&&battleEnemy(0,team))list.push(force);(e.help||(e.help=new Map())).set(force,{why:'riding into the battle',n:o.troops.length})}
    const owner=asParty(force),r=partyRoster(owner),builder=new BattleSetup({...B.opts,lv:o.lv||1});builder.env=B.env;builder.id=Math.max(-1,...B.units.map(u=>u.id))+1;
    const prefix='w'+(++this.serial)+'_',rows=[];
    for(const row of r.groups){const id=prefix+row.id,g=new BattleControl(id,team,{player:false,ally:team!==0&&battleFriend(0,team)||team===0,foe:battleEnemy(0,team),role:grpOf(ST[row.type]),name:row.name||ST[row.type].n,type:row.type,sourceGroupId:row.id,form:row.form||'line',files:row.files||null});B.groups[id]=g;
      const units=Array.from({length:row.count},()=>{const u=builder.spawn(troopOf(row.type),team,0,0);Object.assign(u,{grp:id,sourceGroupId:row.id,sourceArmy:owner,lord:owner});return u});B.units.push(...units);rows.push([g,units]);}
    for(const leader of battleLeaders({kind:'field',allies:team?[]:[force],foes:team?[force]:[]})){const unit=leader.comp?charOf(compInit(leader.comp),leader.comp):charOf(leader.ref),u=builder.spawn(unit,team,0,0),id=prefix+'leader';leader.team=team;Object.assign(u,{grp:id,leader,sourceArmy:owner});if(leader.comp)u.comp=true;const g=new BattleControl(id,team,{player:false,ally:team!==0&&battleFriend(0,team)||team===0,foe:battleEnemy(0,team),role:'hero',name:W.lords.includes(leader.ref)?lordName(leader.ref):leader.name,type:u.type});B.groups[id]=g;B.units.push(u);rows.push([g,[u]])}
    this.participants.add(o);this.sides?.joined(o,owner,rows.map(([g])=>g.id));if(this.sides?.active)for(const [g] of rows){g.armyName=this.sides.label(this.sides.byOwner.get(o));g.name=g.armyName+', '+g.name}const added=rows.flatMap(a=>a[1]);if(B.works)Dismount.outside(added);for(const u of added){u.mor0=u.mor=unitMoraleOf(u.s);u.sta=FATIGUE.max;u.vig=1}
    rows.forEach(([g,m],i)=>{this.place(g,m,o,{x:0,y:(i-(rows.length-1)/2)*5},o);if(m.some(u=>!steady(u)))g.resolve=new BattleResolve(g.id,team,m.filter(u=>!steady(u)))});heralded(added);
    SiteLife.bind(B,this,added);if(this.sides){const record=this.sides.byOwner.get(o);if(record)record.groups=[...new Set(added.map(u=>u.grp))]}warmBattle(added);B.cmdT=0;B.moraleNext=0;B.sight=null;B.captains={};fieldLog((o.mapKind==='lord'?lordName(o):force.name||o.label())+' enters the battle.',team?'bad':'good','war');battleEvent('reinforcement',{party:o,team});setOrderUI();
  }
  finish(b){
    SiteLife.finish(b,this);this.bystanders?.finish();if(b.high)HighPost.finish(b);
    if(G.enc?.kind==='villagers')workerBattleFinish(b,this);
    const marched=new Set();for(const u of b.units)if(u.marchUnit&&!u.waiting){const m=u.marchUnit;m.hp=Math.max(0,u.left?u.hpLeft??u.hp:u.hp);m.max=u.max;const army=MARCH_ARMIES.get(u.sourceArmy?.src||u.sourceArmy);if(army)marched.add(army);if(u.hp>0||u.left){const p=this.world(u);m.x=p.x;m.y=p.y;m.dir=u.dir}else m.dead=true}
    for(const army of marched){army.settle();Wounds.note(army)}
    const waiting=new Set([...this.pending.map(p=>p.o),...this.turned]),e=G.enc;
    if(e)for(const key of ['allies','foes'])e[key]=(e[key]||[]).filter(f=>!waiting.has(f.src||f));
    BVH=FIELD_H;BVW=Math.round(FIELD_H*MAPZOOM.vw/MAPZOOM.vh);if(b.hero&&(b.hero.hp>0||b.hero.left)){const a=MARCH_ARMIES.get(P),p=a?a.middleOf('hero',this.world(b.hero)):this.world(b.hero);P.x=p.x;P.y=p.y;P.tx=null;if(a){a.x=P.x;a.y=P.y}}// (your army's middle where your hero's place puts it)
  }
  ended(ap,ae){return !ap||!ae&&!B.doorOut?.waiting&&!B.watchCall?.waiting}// (a place's own still at its door, or its watch on the way: not over, DoorOut, WatchCall)
}
// Preparation has its own real-time movement clock. No combat systems or late arrivals run here. Each army forms up from where it
// stands; men made for the fight (a place's, no army on the map) from their side's start (WorldBattleArea.clearOf). max: s of its own
// time at most (paused time not counted; the owner, 2026-11-01: "we only give forming up around 10 seconds. If exceeded, just start
// off like that, and the units out of formation will have to run back to the formation")
const BATTLE_MUSTER={gap:20,retreat:16,inset:10,speed:1,minimum:18,queries:6,reach:.001,look:.25,max:10};
// (a cell's middle, field px; the cell of reach (a flood, route.js) nearest p that a man can stand in, none of skip's: -1 none)
const routeMid=(g,i)=>({x:routeX(g,i),y:routeY(g,i)});
function musterCell(g,reach,p,skip){let best=-1,score=Infinity;for(let i=0;i<reach.length;i++){if(!reach[i]||!g.cost[i]||skip?.has(i))continue;const q=routeMid(g,i),d=(q.x-p.x)**2+(q.y-p.y)**2;if(d<score){score=d;best=i}}return best}
class BattleMuster{
  get says(){return 'Armies are moving to their starting formations. Combat begins only after Start Battle.'}
  constructor(b){
    this.b=b;this.area=b.world;this.active=true;this.time=0;this.done=0;this.entries=[];this.armies=[];this.reserved=new Set();
    const a=this.area,by=new Map(),centers=[0,1].map(team=>{const m=b.units.filter(u=>u.team===team&&u.hp>0&&!u.left);return{x:m.reduce((n,u)=>n+u.x,0)/Math.max(1,m.length),y:m.reduce((n,u)=>n+u.y,0)/Math.max(1,m.length)}}),angle=Math.atan2(centers[1].y-centers[0].y,centers[1].x-centers[0].x);
    for(const g of Object.values(b.groups)){const units=b.units.filter(u=>u.grp===g.id&&u.hp>0&&!u.left),owner=g.player?P:units[0]?.sourceArmy;if(!owner||!units.length||g.post||g.placed)continue;let army=by.get(owner);if(!army){army={owner,team:g.team,groups:[],rows:marchRows(owner)};by.set(owner,army);this.armies.push(army)}army.groups.push({g,units})}
    for(const army of this.armies){
      const face=angle+(army.team?Math.PI:0),co=Math.cos(face),si=Math.sin(face);
      const layout=army.groups.map(({g,units})=>{const row=army.rows.find(r=>r.id===marchRowOf(g,units[0]))||{x:0,y:0,face:0,form:g.form,files:g.files};if(g.form!=='pack'){g.form=row.form;g.files=row.files}g.face=g.currentFacing=face+row.face;g.order='hold';
        const slots=formSlots(g.form,units.length,g.face,g.files,WORLD_BATTLE.sprite),offset={x:(row.x*co-row.y*si)*a.scale,y:(row.x*si+row.y*co)*a.scale};return{g,units,slots,offset}});
      const points=layout.flatMap(l=>l.slots.map(([x,y])=>({x:l.offset.x+x,y:l.offset.y+y}))),extent=Math.max(0,...points.map(p=>Math.hypot(p.x,p.y))),front=Math.max(0,...points.map(p=>p.x*co+p.y*si)),origin=a.field(Number.isFinite(army.owner.x)&&!a.madeBy(army.owner)?army.owner:a.starts[army.team?1:0]),middle={x:(centers[0].x+centers[1].x)/2,y:(centers[0].y+centers[1].y)/2},room=(middle.x-origin.x)*co+(middle.y-origin.y)*si;
      const back=clamp(front+BATTLE_MUSTER.gap*a.scale/2-room,0,BATTLE_MUSTER.retreat*a.scale),anchor=a.constrain({x:origin.x-co*back,y:origin.y-si*back},extent+BATTLE_MUSTER.inset*a.scale);
      army.anchor={...a.world(anchor),facing:face};
      for(const l of layout){const {g,units,slots,offset}=l;g.ax=anchor.x+offset.x;g.ay=anchor.y+offset.y;this.stand(g,units);
        units.forEach((u,i)=>{[u.sx,u.sy]=slots[i];this.entries.push({u,g,goal:a.constrain({x:g.ax+u.sx,y:g.ay+u.sy},12),path:null,at:0,done:false})});
      }
    }
  }
  // (a group's anchor in a house, the water or ground its men cannot reach: at the nearest cell they can stand in and reach, its places
  // with it, so its way in battle (terrain.js groupWay) ends at its place and a man still on his way goes to his own, not the way's end)
  stand(g,units){const grid=this.b.terrain?.route?.[groupWho(units)];if(!grid)return;const reach=routeFlood(grid,routeIx(grid,units[0].x,units[0].y)),i=routeIx(grid,g.ax,g.ay);if(grid.cost[i]&&reach[i])return;
    const best=musterCell(grid,reach,{x:g.ax,y:g.ay});if(best>=0){const q=routeMid(grid,best);g.ax=q.x;g.ay=q.y}}
  plan(e){
    const grid=this.b.terrain.route[routeWho(e.u.s)],u=e.u;let goal=e.goal,p=routePath(grid,u.x,u.y,goal.x,goal.y,{budget:grid.cost.length}),ix=routeIx(grid,goal.x,goal.y);
    // An island, bank or building may prevent the ideal slot. Choose reachable ground without moving the actor there.
    if(!p.ok||this.reserved.has(ix)){
      const best=musterCell(grid,routeFlood(grid,routeIx(grid,u.x,u.y)),goal,this.reserved);
      if(best>=0){goal=routeMid(grid,best);p=routePath(grid,u.x,u.y,goal.x,goal.y,{budget:grid.cost.length});ix=best}
    }
    this.reserved.add(ix);e.grid=grid;e.path=p;e.goal=p.length?{x:p.at(-1)[0],y:p.at(-1)[1]}:{x:u.x,y:u.y};u.sx=e.goal.x-e.g.ax;u.sy=e.goal.y-e.g.ay;
  }
  step(rt){
    // (held while paused or under a window really open; G.modal alone, left set with no window shown, never freezes it)
    if(!this.active||this.b!==B||B.paused||G.modal&&!ov.hidden)return;const dt=Math.min(.1,Math.max(0,rt));if(!dt)return;this.time+=dt;let queries=0;
    const hero={x:B.hero.x,y:B.hero.y};
    for(const e of this.entries){
      if(e.done)continue;const u=e.u;if(!e.path){if(queries++>=BATTLE_MUSTER.queries)continue;this.plan(e)}
      let budget=Math.max(BATTLE_MUSTER.minimum,u.s.spd*WORLD_BATTLE.sprite*BATTLE_MUSTER.speed)*dt,moved=0;
      while(e.at<e.path.length&&budget>0){const q=e.path[e.at],dx=q[0]-u.x,dy=q[1]-u.y,d=Math.hypot(dx,dy);if(d<=BATTLE_MUSTER.reach){e.at++;continue}const step=Math.min(d,budget);u.x+=dx/d*step;u.y+=dy/d*step;u.dir=Math.atan2(dy,dx);u.face=Math.cos(u.dir)>=0?1:-1;budget-=step;moved+=step;if(step===d)e.at++}
      u.spdNow=moved/dt;u.run=0;
      if(e.at===e.path.length){e.done=true;this.done++;u.spdNow=0;u.vel=0;u.movF=0;u.dir=e.g.face;u.face=Math.cos(u.dir)>=0?1:-1}
    }
    // Follow the hero's actual movement, preserving the user's current zoom and framing.
    this.area.pan((B.hero.x-hero.x)/this.area.scale,(B.hero.y-hero.y)/this.area.scale);this.area.view=null;
    if(this.time>=(this.look||0)){this.look=this.time+BATTLE_MUSTER.look;B.sight=null;sightStep(true)}
    if(this.done===this.entries.length||this.time>=BATTLE_MUSTER.max)this.finish();
  }
  // (everyone in place, or out of time: the battle ready as it stands, no one moved there; a man not yet in his place walks to it
  // once it starts, as his holding group's man does (actors.js), round the river by the field's routes)
  finish(){
    this.active=false;for(const e of this.entries)if(!e.done){const u=e.u;u.spdNow=0;u.vel=0;u.movF=0}
    B.ready=true;B.paused=true;B.sight=null;B.captains={};battleSpeedUI();setOrderUI();toast(B.fronts?B.fronts.def?'His army is in position. Plan your defence, then begin it.':'Armies are in position. Plan the assault, then begin it.':'Armies are in position. Press Start Battle when ready.');if(B.fronts)SiegePlan.open();// (an assault: its plan first, on the field: battle/siegefronts.js)
  }
}
const meleeK=()=>B?.world&&WORLD_BATTLE.melee?WORLD_BATTLE.sprite:1;
class WorldBattleSetup extends BattleSetup{
  // (each fighter's reach as big as he is drawn: meleeK)
  spawn(unit,team,x,y){const u=super.spawn(unit,team,x,y);if(WORLD_BATTLE.melee&&u.s.reach)u.s={...u.s,reach:u.s.reach*WORLD_BATTLE.sprite};return u}
  constructor(opts){super(opts);if(BattleSides.eligible(G.enc))BattleSides.limit(G.enc,opts.enemies?.length||0);this.area=this.makeArea(G.enc)}
  // (the ground it is fought on, and how its armies come to their places: a bout's its own, battle/arenabout.js)
  makeArea(e){return new WorldBattleArea(e)}
  entry(){return new BattleMuster(B)}
  survey(){
    const a=this.area,primary=G.enc.ref?.src||G.enc.ref;for(const owner of new Set([P,primary,...(G.enc.allies||[]).map(o=>o.src||o),...(G.enc.foes||[]).map(o=>o.src||o)]))if(owner instanceof Party)MarchArmy.of(owner).sync();BFIELD=null;BW=MW*TILE*a.scale;BH=MH*TILE*a.scale;this.site=this.battleSite();this.env=battleEnv(false,this.site);a.env=this.env;this.env.text='Click an enemy to attack it. Rewards appear as they are earned; loot stays on the fallen.';
    this.field={top:8,bot:BH-8};this.createUnits();this.createGroups();
  }
  createGroups(){OutpostTower.man(this.units);super.createGroups();for(const k of ['e0_tower','a0_tower'])if(this.groups[k])this.groups[k].name='Archers on the tower';for(const u of this.units)if(u.leader&&W.lords.includes(u.leader.ref))this.groups[u.grp].name=lordName(u.leader.ref)}
  terrain(){return this.TR=this.area.terrain()}
  *paint(){yield}
  canopy(){}
  // (your sight here is the map's, the weather already in it: map.js visMulAt; no field's weather sight over it)
  createState(){const b=super.createState();b.world=this.area;b.obs=[];b.fog=false;delete b.sightK;return b}
  initialize(){
    BVW=VW;BVH=VH;const deploy=this.opts.deploy;this.opts.deploy=false;try{super.initialize()}finally{this.opts.deploy=deploy}const a=this.area,e=G.enc,rows=marchRows(P),primary=e.ref?.src||e.ref;
    for(const [id,g] of Object.entries(B.groups)){const m=B.units.filter(u=>u.grp===id),first=m[0],source=first?.sourceArmy,anchor=g.player?a.starts[0]:source?.src||source;
      if(!g.player&&source&&!source.door&&Number.isFinite(anchor?.x)&&Number.isFinite(anchor?.y)){a.participants.add(anchor);if(source!==primary&&source!==e.ref&&!a.initial.has(anchor)&&!a.within(a.field(anchor),6)){const team=g.team;let p=a.pending.find(p=>p.o===anchor);if(!p){p={o:anchor,team,existing:[]};a.pending.push(p)}p.existing.push(id);m.forEach(u=>{u.hpLeft=u.hp;u.hp=0;u.left=true;u.waiting=true});continue}}
      const key=marchRowOf(g,first),formation=g.player?rows:source instanceof Party?marchRows(source):[],offset=formation.find(r=>r.id===key)||{x:0,y:first?.leader?0:(Object.keys(B.groups).indexOf(id)%5-2)*7};a.place(g,m,g.player?a.starts[0]:this.area.joinedFight&&Number.isFinite(anchor?.x)?anchor:a.starts[1],offset,g.player?P:source?.src||source||e.ref,true);// (men of no army of their own, a camp's after a load: they stand for the place, e.ref)
    }
    OutpostTower.post(B,a);HighPost.begin(B,a);a.works?.muster();SiegeFronts.begin(B,a);SiteLife.bind(B,a);DoorOut.begin(B,a,e);DoorOut.gate(B,a,e);WatchCall.begin(B,a);// (an outpost's archers on its tower: world/outposts.js; a place's own out of its door)
    if(this.surprise||a.joinedFight||seamless(e)){B.ready=false;B.paused=false}else{B.muster=this.entry();B.ready=false;B.paused=false}B.speed=BSPEED.v;B.deploy=false;B.exit={x:a.cx,w:0,y:a.cy};a.clamp();B.sight=null;for(const u of B.units){delete u.ls;u.hid=0}if(BattleSides.eligible(e))this.area.sides=B.sides=new BattleSides(B,e);Surprise.begin(B,e);if(e&&e.btype&&e.btype.kind==='ambush')e.btype=false;sightStep(true);warmBattle(B.units);
  }
  present(){super.present();B.deploy=false;bbar.hidden=false;this.area.syncCamera();WorldCombat.begin(B);SiegeFronts.stand();if(B.muster?.active)toast(B.muster.says)}
  start(after){this.survey();this.terrain();this.muster();this.open();if(after)after();return Promise.resolve()}
}
// (the encounters fought on the map, in the world battle: engage.js inFightReach reads it too)
// ('guards': a holding's guards attacked where they stand, world/guardtalk.js; the owner, 2026-12-22: "Attacking guards or garrison
//  should not open a separated battle map")
const WORLD_BATTLE_KINDS=['party','lord','patrol','caravan','monster','field','villagers','estate','camp','ruin','outpost','guards'];
// (and one with a door, whatever its kind: its own come out of it at you, DoorOut)
function worldBattleEligible(opts){return WORLD_BATTLE.on&&!opts.sandbox&&!opts.tournament&&G.enc&&(WORLD_BATTLE_KINDS.includes(G.enc.kind)||!!G.enc.door||!!RingWorks.of(G.enc))}
// (men held out of a fight on the map (u.waiting, unseen, their health kept in hpLeft) step into it: world/campsite.js CampWake, DoorOut.
// Among several armies their army is in the fight once one of them is (sides.js teams: its captain thinks), as an army that was in it from
// the first; else a garrison all held at its gate came out to stand idle (the owner, 2026-12-21: "The defenders seem to stuck and not attack enemy"))
function stepIn(out){const S=B.sides;for(const u of out){u.hp=u.hpLeft;delete u.hpLeft;delete u.waiting;delete u.left;heralded([u]);const r=B.groups[u.grp]?.resolve;if(r){r.refreshState();r.sync()}
    const R=S&&S.records.find(x=>x.groups.includes(u.grp));if(R&&!R.joined){R.joined=true;S.memo?.clear()}}
  if(out.length){B.cmdT=0;B.moraleNext=0;if(typeof setOrderUI==='function')setOrderUI()}}
/* ---------- out of the door (the owner, 2026-12-04: "for a surprised attack on player when searching, scouting, it should be on the
   world map and the unit should come out from building, caves, etc."): a fight that catches you at a place (your scouts seen at a
   cave, a crypt, a hideout or a camp, at its stash; a ruin's guardians woken as you search; caught at an estate's sabotage) has a
   door (e.door {x, y}: world/sites.js Site door, the estate's building) and is fought on the map, not inside (Interior.on). Its own
   made for the fight, and its residents who live under the ground (a tunnel lair's: SiteLife.under; not those already about it,
   where they stand) are held unseen at the door and come out of it, awake, first s in, then one every gap s; with none of them left
   fighting, the next at once, and the fight not over while any wait (ended). Those still at the door when it ends (you withdrew)
   are back unhurt (settle: they were counted slain). on false: formed up at the start, as any fight on the map.
   A walled holding's garrison sallying beside you (engage.js wallForce; the owner, 2026-12-12) comes out of its gate nearest the
   fight the same way (gate: b.gateOut, its force's door), the fight not waiting on them ---------- */
const DOOR_OUT={on:true,first:.4,gap:.35};
class DoorOut{
  static begin(b,area,e){const X=DOOR_OUT;if(!X.on||!e?.door)return null;const at=area.constrain(area.field(e.door),8);
    const men=b.units.filter(u=>u.team===1&&u.hp>0&&!u.hero&&(!u.resident||SiteLife.under(u.residentSite,u.resident)));if(!men.length)return null;
    DoorOut.hold(b,men,at);return b.doorOut=new DoorOut(men,at,1)}
  static gate(b,area,e){const f=(e?.allies||[]).find(f=>f.door);if(!DOOR_OUT.on||!f)return null;const at=area.constrain(area.field(f.door),8),men=b.units.filter(u=>u.team===0&&u.hp>0&&u.sourceArmy===f);if(!men.length)return null;
    for(const id of new Set(men.map(u=>u.grp))){const g=b.groups[id];if(g){g.ax=at.x;g.ay=at.y}}DoorOut.hold(b,men,at);return b.gateOut=new DoorOut(men,at,0)}
  // (men held unseen at the door, out of it first s in, then one every gap s)
  static hold(b,men,at){const X=DOOR_OUT;men.forEach((u,i)=>Object.assign(u,{x:at.x,y:at.y,hpLeft:u.hp,hp:0,left:true,waiting:true,doorOut:b.t+X.first+i*X.gap}))}
  constructor(men,at,team){this.men=men;this.at=at;this.team=team}
  get waiting(){return this.men.length}
  // (each moment: held at the door till his turn, then out of it into the fight; the next at once with none of theirs fighting)
  step(){if(!this.men.length)return;const now=B.t,none=!B.units.some(u=>u.team===this.team&&fighting(u));let first=none;const out=[];
    this.men=this.men.filter(u=>{if(u.hpLeft==null)return false;if(now>=u.doorOut||first){first=false;out.push(u);return false}u.x=this.at.x;u.y=this.at.y;return true});
    for(const u of out){delete u.doorOut;u.x=this.at.x+(Math.random()-.5)*6;u.y=this.at.y+(Math.random()-.5)*6;if(u.resident){u.residentAwake=true;u.residentHidden=false;u.residentAlarm=B.t}}
    if(out.length&&B.world)Door3D.open(Door3D.at(B.world.x0+this.at.x/B.world.scale,B.world.y0+this.at.y/B.world.scale),DOOR_OUT.gap);stepIn(out)}
  // (the fight over: those still at the door back, unhurt, where they were)
  settle(){for(const u of this.men){u.hp=u.hpLeft;delete u.hpLeft;delete u.waiting;delete u.left;delete u.doorOut}this.men.length=0}
}
