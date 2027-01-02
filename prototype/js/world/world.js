'use strict';
/* ---------- world ---------- */
// a band takes to the roads away from where people live (the owner, 2026-10-19): never nearer a holding or any of its estates
// than WORLD_SCALE.spawn.away; out on a land's reaches it may
// the roving bandit bands (the goblins' warbands, world/goblins.js, kept apart: their camps send them)
const roamers=()=>bandits.filter(b=>b.kind!=='goblins');
function spawnBandit(initial,ld){// (ld: a chieftain coming back)
  for(let tries=0;tries<80;tries++){
    const x=rint(3,MW-4)*TILE+8,y=rint(3,MH-4)*TILE+8;
    if(!passable(terrAt(x,y)))continue;
    if(Math.hypot(x-P.x,y-P.y)<WORLD_SCALE.spawn.bandit[initial?0:1]||!farFromHomes(x,y,WORLD_SCALE.spawn.away)||Outposts.guarded(x,y))continue;// (none by a held outpost: world/outposts.js)
    // (lone: an outlaw on his own, no chieftain, data/world.js LONE; his band and its chieftain drawn as ever, so the world's dice fall as before, and the one kept)
    const c=climAt(x,y),lone=!ld&&loneAt('outlaw',x,y,G.day),n=rint(3,5)+Math.floor(G.day/12),kind=c==='desert'?'raiders':c==='swamp'?'bog':'bandits',list=makeEnemies(n,false,kind);
    const chief=ld||newChief(kind,1+Math.floor(G.day/25)+(Math.random()<.3?1:0));bandits.push(asParty({x,y,n:lone?1:n,kind,list:lone?list.slice(0,1):list,t:0,a:0,idle:false,cool:0,ld:lone?null:chief}));if(ld&&Math.hypot(x-P.x,y-P.y)<vis()*3)log(ld.name+' is back on the roads with a new band.','bad');return;
  }
}
/* where you come out onto the map by a holding (a new game, a load that left you off the land, a defeat, leaving your lodgings):
   the nearest open land in front of its gate, 2 tiles under its tile as ever (each row nearer the holding than that GATE.back
   tiles dearer: the gate's own row, then beside and behind it, only if nothing in front will do), within GATE.r tiles; never
   water, a ford or the peaks, never on a building's lot, and on the holding's own land (Router.reach). Its tile's middle {x, y}.
   (The generated world's holdings stand by rivers and coasts with lots round them: 2 tiles under one was often water or a house) */
const GATE={r:12,back:1.5};
function gateSpot(t){const cx=t.tx,cy=t.ty+2,c=[];
  for(let dy=-GATE.r;dy<=GATE.r;dy++)for(let dx=-GATE.r;dx<=GATE.r;dx++){const x=cx+dx,y=cy+dy,k=tAt(x,y);if(k!==T_WATER&&k!==T_MOUNT&&k!==T_FORD&&!lotOf(x,y))c.push([Math.hypot(dx,dy)+GATE.back*Math.max(0,-dy),x,y])}
  c.sort((a,b)=>a[0]-b[0]);const at=([,x,y])=>({x:(x+.5)*TILE,y:(y+.5)*TILE}),own=c.find(q=>Router.reach(t,at(q)));
  return own?at(own):c.length?at(c[0]):{x:(cx+.5)*TILE,y:(cy+.5)*TILE}}
// you put on the map at a holding's gate (gateSpot), going nowhere (inside its ring: in it, your band camped at its gate if it must wait: world/retinue.js setDown)
function heroAtGate(t){const s=gateSpot(t);P.x=s.x;P.y=s.y;P.tx=P.ty=null;P.stuck=0;Retinue.setDown()}
// on a bridge, anyone crossing keeps to the middle of its deck, and never past its rails (router.js deckKeep)
// (straight over it only: where the road turns in the water, as before Redmaw's north gate, it is no lane, and held whoever came to it from going on, 2026-12-27)
const bridgeAt=(tx,ty)=>{if(tAt(tx,ty)!==T_ROAD)return 0;const W=tAt(tx-1,ty)===T_WATER,E=tAt(tx+1,ty)===T_WATER,N=tAt(tx,ty-1)===T_WATER,S=tAt(tx,ty+1)===T_WATER;return W&&E&&!N&&!S?1:N&&S&&!W&&!E?2:0};
const WALK_TRY=[0,.6,-.6,1.2,-1.2,1.9,-1.9];// (the headings a step tries, rad from straight)
// (what stands in the way: the one list, as the marching army's men walk round it (world/footgrid.js FootWalk). foot: his goal
// {x, y} when the step heads elsewhere (a way's next point: router.js wayTravel); false: not his rule (FOOT_WALK.free: a site's own
// people in their yard); else where the step heads, when that is a place (a heading alone, one px long, is none). Led round a
// thing (FootWalk.lead), the step heads for the next point of that way, straight: a led step barred (a ledge, water, a thing) is
// begun again by that way walked point by point, or, none kept, as it was asked)
function walk(o,dx,dy,step,ok,foot){
  const inWall=TownWall.at(Math.floor(o.x/TILE),Math.floor(o.y/TILE));// (a town's ring of walls kept off, but by one standing in it: world/townwalls.js)
  // (rock: yours while you climb or fly (map.js rockOk), a winged beast's on the wing (living.js Living#flies, monsters.js beastFlies); over the ledges too)
  const fly=o!==P&&!!o.flies,up=fly||o===P&&(WAY_CLIMB||WAY_FLY),rock=(x,y)=>terrAt(x,y)===T_MOUNT&&(fly||o===P&&rockOk(Math.floor(y/TILE)*MW+Math.floor(x/TILE)));
  // (a bridge's rail across his line: round its end first, router.js railRound)
  if(!up&&dx*dx+dy*dy>2.25){const r=railRound(o.x,o.y,o.x+dx,o.y+dy);if(r){dx=r.x-o.x;dy=r.y-o.y;step=Math.min(step,Math.hypot(dx,dy))}}
  const far=!foot&&dx*dx+dy*dy>2.25,fw=foot!==false&&FootWalk.begin(o,foot?foot.x:far?o.x+dx:NaN,foot?foot.y:far?o.y+dy:NaN,ok,inWall,up),dx0=dx,dy0=dy,step0=step;
  if(fw&&FootWalk.lead){dx=FootWalk.lead.x-o.x;dy=FootWalk.lead.y-o.y;step=Math.min(step,Math.hypot(dx,dy))}let a0=Math.atan2(dy,dx);
  for(let i=0;i<WALK_TRY.length;i++){const a=a0+WALK_TRY[i];let nx=o.x+Math.cos(a)*step,ny=o.y+Math.sin(a)*step;
    const mine=(up||ledgePass(o.x,o.y,nx,ny))&&(walkAt(nx,ny)||up&&rock(nx,ny))&&!((o===P||WAY_NOSWIM)&&waterBand(Math.floor(ny/TILE)*MW+Math.floor(nx/TILE))>=4&&waterBand(Math.floor(o.y/TILE)*MW+Math.floor(o.x/TILE))<4&&(WAY_NOSWIM||!heroSwims()))&&(inWall||!TownWall.at(Math.floor(nx/TILE),Math.floor(ny/TILE)))&&(!ok||ok(nx,ny));// (no step over a ledge: map.js ledgeOk)
    // (something standing straight ahead: the way round it found, and the step begun again along it; or none, and he is let through)
    if(!i&&fw&&(mine?!FootWalk.ok(nx,ny)&&FootWalk.detour():FootWalk.lead&&(FootWalk.again(),true))){const L=FootWalk.lead;
      if(L){dx=L.x-o.x;dy=L.y-o.y;step=Math.min(step0,Math.hypot(dx,dy))}else{dx=dx0;dy=dy0;step=step0}a0=Math.atan2(dy,dx);i=-1;continue}
    if(!mine||fw&&!FootWalk.ok(nx,ny))continue;
    const tx=Math.floor(nx/TILE),ty=Math.floor(ny/TILE),b=bridgeAt(tx,ty),m=Math.max(1,step);if(b===1)nx+=clamp((tx+.5)*TILE-nx,-m,m);else if(b===2)ny+=clamp((ty+.5)*TILE-ny,-m,m);
    {const d=deckKeep(nx,ny)||!up&&(railKeep(nx,ny,o.x,o.y)||TownWall.onDeck(nx,ny));if(d){nx=d[0];ny=d[1]}}// (never on a deck's rails: router.js deckLane, railsRead; nor off a moat's: townwalls.js)
    const went=Math.hypot(nx-o.x,ny-o.y);WALKED.set(o,(WALKED.get(o)||0)+went);o.x=nx;o.y=ny;if(fw)FootWalk.end(went>1e-6);return true}// (held where he stands by a deck's rail: no step)
  if(fw)FootWalk.end(false);return false;
}
// a click on something you already stand beside opens it at once, even if you just left it or fled from it
// touching distance: you interact with something only when you reach it; a click on something farther away walks you there
const REACH=14;
// everything on the map, each made one of its kind, in the order a click weighs them when two are as near (pickAt): each
// holding then its built estates, the parties (lords, bands, patrols, your companions'), the beasts, the sites, the herds, the
// caravans, the refugees, the encounters on the road, the workers, the hunters out, the camps' and the holdings' people, the holdings' guards (guardtalk.js), their givers (giverfigure.js), the ships (never clicked), then the fights (none picked: a click on a party in one meets
// it, interact). Not you.
const worldObjects=()=>[...TOWNS.flatMap(t=>[t,...t.estates()]),...W.parties,...W.monsters.map(asMonster),...W.sites,...Stashes.all(),...LairSpots.all(),...W.critters.map(asHerd),...W.caravans,...W.refugees.map(asRefugees),...roadList(),...W.folk.map(asWorker),...Hunters.seen(),...CampFolk.all(),...SiteLife.figures(),...CampSpots.all(),...TownFolk.all(),...GuardFigure.all(),...GiverFigure.all(),...W.ships.map(asShip),...W.fights.map(asFight),...Remains.list,...Carcass.list];
// a thing on the map made one of its kind if it is still plain data (new, from a save or a test), by its fields: a herd (crit),
// refugees (rf), an encounter on the road (rd), a worker (folk), a ship (its path over the water), a beast (a MONSTERS kind). Parties are made theirs by asParty
const asWorldObject=o=>!o||o instanceof WorldObject?o:o.crit?asHerd(o):o.rf?asRefugees(o):o.rd?asRoadEnc(o):o.folk?asWorker(o):o.path?asShip(o):MONSTERS[o.id]&&!o.type?asMonster(o):o;
// what lies under a click: the nearest clickable thing you can see
function pickAt(wx,wy){
  const V=vis(),S=yourSight(V);let marker=null,md=Infinity;
  // (in the 3D view turned or tilted (the owner, 2026-12-15: "The ui navigator such as path quest encounter etc. is a bit off when in
  //  3d"): what stands (a figure, a building's picture, a badge) is hit where it shows, and it shows over its foot as its picture has
  //  it; the ground under the pointer (wx, wy) is right only for what lies flat. aim(fx, fy): the pointer as the picture of a thing
  //  with its foot there has it, as far from that foot as it is on the screen (world3d.js scr); (wx, wy) itself in 2D)
  const T3=typeof wuiTurned==='function'&&wuiTurned()?World3D.scr(wx,liftY(wx,wy)):null,
    aim=(fx,fy)=>{if(!T3)return[wx,wy];const s=World3D.scr(fx,liftY(fx,fy));return[fx+T3.x-s.x,fy+T3.y-s.y]};
  // An overlaid service badge wins over the people or props beneath it; overlapping padding uses the nearer badge center.
  const badges=[...(typeof CampSpots!=='undefined'?CampSpots.all().filter(o=>CampSpots.shown(o.site)):[]),...(typeof HoldSpots!=='undefined'?HoldSpots.all().filter(o=>HoldSpots.shown(o.t)):[]),...(typeof LairSpots!=='undefined'?LairSpots.all().filter(o=>LairSpots.shown(o.s)):[])];// (a camp's, a holding's: world/holdspots.js)
  for(const o of badges){const b=o.box;if(!b||!o.here())continue;const [ax,ay]=aim(o.x,o.y);if(ax<b[0]||ax>=b[2]||ay<b[1]||ay>=b[3]||!S.sees(o.x,o.y,1.2))continue;
    const d=Math.hypot(ax-(b[0]+b[2])/2,ay-(b[1]+b[3])/2);if(d<md){marker=o;md=d}}
  if(marker)return marker.picks?marker.picks():marker;// (an estate's badge: its estate)
  const c=[],add=(o,r,dy,u=o)=>{const [wx,wy]=aim(u.x,u.y),d=Math.hypot(u.x-wx,u.y-(dy||0)-wy);if(d<r&&S.sees(u.x,u.y,1.2))c.push([d,o])};// (u: a man of o's, where he stands)
  // structures answer anywhere on what is drawn of them, ranked as near as their own spot (a holding's gate) but never nearer
  // than 12 pixels away, so someone clicked on top of one is picked, and a click on the gate still picks the holding
  const box=(o,x0,y0,x1,y1,dy)=>{const [wx,wy]=aim((x0+x1)/2,y1);if(wx>=x0&&wx<x1&&wy>=y0&&wy<y1&&S.sees(o.x,o.y,1.2))c.push([Math.min(12,Math.hypot(o.x-wx,o.y-(dy||0)-wy))+Math.hypot(o.x-wx,o.y-wy)/1000,o])};
  const camp=(o,sp)=>{const b=sitePicBox(o,sp);box(o,b[0],b[1],b[2],b[3])};// anywhere on its picture as drawn (structures.js sitePicBox)
  // a big figure (a mounted lord, a caravan's cart, ox and drover) answers anywhere on what is drawn of it (its picture s, cell
  // top left x0, y0, mirrored when it faces left: render.js opaqueBox), ranked 10-12 by how far from its middle: after anyone's
  // ring (someone small beside it, clicked on, is still picked), before a building it stands in front of
  const fig=(o,s,x0,y0,flip)=>{const [wx,wy]=aim(o.x,o.y);if(Math.hypot(o.x-wx,o.y-wy)>s.width)return;const b=opaqueBox(s),L=flip?x0+s.width-1-b[2]:x0+b[0],R=L+b[2]-b[0]+1,T=y0+b[1],Bt=y0+b[3]+1,hw=(R-L)/2,hh=(Bt-T)/2;
    if(wx>=L&&wx<R&&wy>=T&&wy<Bt&&S.sees(o.x,o.y,1.2))c.push([10+2*Math.max(Math.abs(wx-L-hw)/hw,Math.abs(wy-T-hh)/hh),o])};
  // (no banner floats over a party to click (the owner, 2026-11-01: "remove a floating banner"): the at.flag parties.js and
  // caravans.js ask for is gone; its army answers, below)
  // (the owner, 2026-11-01: "make a whole army clickable") an army marched man by man (march.js marchPicked) answers anywhere on
  // its men's figures as drawn, ranked as a big figure is (10-12), and anywhere inside its outline, ranked 13 on by px to its
  // nearest man: after any figure, building or place under the pointer, the nearer army's man first. Not inside your own outline
  // with your man nearer (or on him): there it is ground, a click travels. A finger's tap MARCH_PICK.tap CSS px of slack. Its
  // small ring round its middle (add) stays, ranked as ever, so a small band is never harder to click. False when it is not so
  // marched, or has no outline (MARCH_RING off): its leader's figure too, the caller's
  const tol=G.mouse.type==='touch'?MARCH_PICK.tap*VW/(cv.clientWidth||VW):0;let mine;
  const yours=()=>{if(mine===undefined){const h=marchPicked(P)?.hit(wx,wy,tol);mine=h?(h.kind==='figure'?0:h.d):null}return mine};
  const army=o=>{const a=marchPicked(o);if(!a)return false;if(!o.inView(V))return true;const h=a.hit(wx,wy,tol);
    if(h&&(h.kind==='figure'||yours()==null||h.d<mine)){const target=h.kind==='figure'&&h.unit&&wuiKind(o)==='foe'?WorldCombat.figure(o,h.unit):o;c.push([h.kind==='figure'?Math.min(1,h.d):13+Math.min(h.d,999)/1000,target])}return !!(MARCH_RING.on&&a.ring)};
  // every world object says where a click answers on it (WorldObject pick), with these, in worldObjects' order (a tie keeps it)
  // (a lot of holding t answers only on its building's own pixels as drawn (lotPicHit), not its whole square: a cluster's free ground
  //  between its houses is walked on (the owner, 2026-11-16: "I always misclick at free space area belong to the cluster building"))
  const lot=(o,t,l,dy)=>{
    const entry=l.k==='house'&&World3D.live()&&World3D.lots?.lots?.get(l);
    if(entry?.shop&&entry.mesh.visible){
      if(S.sees(o.x,o.y,1.2)&&Shop3D.hit(entry.mesh,wx,wy,World3D.V.cam))c.push([11,o]);
      return
    }
    const [x,y]=aim((l.x+l.n/2)*TILE,(l.y+l.n)*TILE);
    if(lotPicHit(t,l,x,y)&&S.sees(o.x,o.y,1.2))c.push([Math.min(12,Math.hypot(o.x-x,o.y-(dy||0)-y))+Math.hypot(o.x-x,o.y-y)/1000,o])
  };
  const model=(o,key,rank)=>{
    if(typeof World3D==='undefined'||!World3D.live()||!World3D[key]?.visible.has(o))return false;
    if(World3D[key].hit(o,wx,wy,World3D.V.cam)&&S.sees(o.x,o.y,1.2))c.push([rank,o]);
    return true
  };
  const wagon=o=>model(o,'wagons',11),outpost=o=>model(o,'outposts',12);
  const at={x:wx,y:wy,V,add,box,fig,camp,army,lot,wagon,outpost};for(const o of worldObjects())if(!B?.world?.hides(o))o.pick(at);
  c.sort((a,b)=>a[0]-b[0]);return c.length?c[0][1]:null;
}
// what a thing on the map is (its mapKind), while it is still on the map (here); null for anything else
const objKind=o=>(o=asWorldObject(o)) instanceof WorldObject&&o.here()?o.mapKind:null;
// meet whatever you have reached, each its own way (WorldObject meet; G.youAttack: you started whatever fight this opens at once:
// engage.js startEncounter)
function interact(o){
  if(B&&G.mode==='battle')return false;// (none while a fight goes on: worldbattle.js openFightWorld)
  const k=objKind(o);if(k&&P.camp){G.chase=o;P.tx=o.x;P.ty=o.y;breakCamp();return true}
  P.tx=null;G.chase=null;G.youAttack=true;if(k)breakCamp();
  try{
    if(o&&o.fight&&fightOf(o)){fightMeet(fightOf(o));return true}
    // (a building: he walks in at its door first, doorstep.js)
    if(k&&!DoorStep.begin(o))o.meet();
    return !!k;
  }finally{G.youAttack=false}
}
// (o met where you stand, by your own doing: once he is in at its door)
function meetHere(o){G.youAttack=true;try{if(objKind(o))o.meet()}finally{G.youAttack=false}}
// a click on the map: interact if you are touching it, else walk to it (and interact on arrival). Returns true if something opened.
function clickAt(wx,wy){
  const o=pickAt(wx,wy);if(!o){G.chase=null;return false}
  return approach(o);
}
// (what you clicked on, or picked Approach for on its ring (ui/input.js worldApproach): met if you are touching it, else chased;
// townsfolk too: walked to, then met where they stand, never their holding's window (the owner, 2026-11-15: "should not bring up
// the city menu"; 2026-12-05: "you cannot interact with person if you are far away"))
function approach(o){if(o instanceof WorldFigure){if(!o.here())return false;if(Math.hypot(o.x-P.x,o.y-P.y)<=worldBattleReach(o))return interact(o);G.chase=o;P.tx=o.x;P.ty=o.y;P.stuck=0;return false}if(o.mapKind==='critter'&&o.wild&&o.inView(vis()))return hunt(o);if(Math.hypot(o.x-P.x,o.y-P.y)<=chaseReach(o))return interact(o);G.chase=o;{const q=marchMeetAt(o);P.tx=q.x;P.ty=q.y}P.stuck=0;return false}
/* ---------- Follow (the owner, 2026-10-23: "add new Action called 'Follow' which can be used when you click at the other unit in
   the world map"): your band shadows a party, keeping after it at a distance, never closing in to meet or fight it (a chase,
   G.chase, does). G.follow: {o: the party, crumbs: where it has walked, a point each FOLLOW.crumb px, the oldest FOLLOW.trail tiles
   back} (an order: never saved, as a chase; a new world forgets it). Each moment of your march (followStep) you make for the point
   FOLLOW.trail tiles behind it along the way it came, so you trail it rather than step on it; with no way behind it yet (it has
   not moved), that far from it on your side; within FOLLOW.near tiles of it you stand. It ends (followWatch, every frame): out of
   your sight ("You lose sight of ..."), gone into a holding ("... rides into Ashford") or a camp, or gone (beaten, broken up),
   your band stopping there; any other order (a click, Travel here, a chase, making camp: followStop, quietly), or a battle, a
   meeting, an encounter (the map no longer yours: G.mode one of FOLLOW.ends). Hostile or not: what it does about you is its own
   mind's. What can be followed: a party on the map that is not yours, moving (FOLLOW.kinds), in sight and in no fight. Its
   ring's Follow and Stop following (supply.js mapRingItems, partyRingItems: followItem), the Under way panel's line (ui/underway.js), the
   footprints to it (gfx/worldui.js) ---------- */
// (keep: it goes on till you end it (the owner, 2026-11-01: "by following, can you just make it keep follow without stop?"): out of
// sight you keep to its trail, it inside a holding or a camp you wait at its gate, a battle, a talk or an encounter pauses it; it
// ends only when it is gone (dead, broken), or by your own order (Stop following, another order, a camp, a stay). keep false: as before)
const FOLLOW={keep:true,trail:2.5,near:1.5,crumb:4,kinds:['lord','cparty','patrol','band','caravan','refugee'],ends:['battle','besiege','capture','dialog','road','site','story','town','dead','title','loading']};
onWorld(()=>{if(typeof G!=='undefined')G.follow=null});
const followable=o=>!!o&&FOLLOW.kinds.includes(objKind(o))&&!o.fight&&o.inView(vis());
// (its name in a line: a lord's or your companion's party's own, the rest "the caravan of Ashford", "the bandits"...; cap: as a tag)
function followName(o,cap){const k=o.mapKind,l=k==='lord'?lordName(o):o.label?o.label():k==='refugee'?'Refugees':'';if(cap||k==='lord'||k==='cparty')return l;return 'the '+l.charAt(0).toLowerCase()+l.slice(1)}
// (a friendly lord: you join his host, saved, your place in his column: hosts.js; any other: at a distance)
function followStart(o){if(!followable(o))return false;breakCamp();G.chase=null;G.pitch=null;G.byRoad=null;const host=Host.canFollow(o);G.follow={o,crumbs:[[o.x,o.y]],host};P.stuck=0;
  if(host)Host.join(o);else toast('You follow '+followName(o)+' at a distance.');followStep();updateHUD(true);return true}
// it ends (why: said in the log; halt: your band stops where it is, else whatever was ordered stands)
function followStop(why,halt){if(!G.follow)return false;G.follow=null;if(halt){P.tx=P.ty=null;P.stuck=0}if(why)toast(why);if(typeof WUI!=='undefined')WUI.way=null;updateHUD(true);return true}
// (every frame, whatever is shown: world.js fastWatch)
function followWatch(){Host.watch();const F=G.follow;if(!F)return;const o=F.o;
  // (in his host: a battle, a talk, a holding's window pause it (taken up again after: Host.watch); he inside or out of sight, you
  // keep your place, at his gate)
  if(F.host&&FOLLOW.ends.includes(G.mode)){Host.paused=true;return followStop()}
  if(FOLLOW.keep&&FOLLOW.ends.includes(G.mode)&&!P.stay)return;// (paused: taken up again when the map is yours)
  if(FOLLOW.ends.includes(G.mode)||P.camp&&!P.camp.pack||G.pitch||P.stay||G.chase)return followStop();
  if(F.host)return;
  const nm=followName(o);
  if(FOLLOW.keep){if(!objKind(o)||o.dead||o.gone)return followStop(cap1(nm)+' is gone.',true);
    // (inside a holding or a camp: you wait at its gate, once told; out again, on its trail)
    const t=o.inside?townBy(o.inside):null;if(t&&!F.wait){F.wait=t;toast(cap1(nm)+' rides into '+t.name+'. You wait outside.')}else if(!t)F.wait=null;return}
  const gone=!objKind(o)||o.dead||o.inside;
  if(gone){const t=o.inside?townBy(o.inside):TOWNS.find(h=>Math.hypot(h.x-o.x,h.y-o.y)<30),c=!t&&nightCamps().find(k=>Math.hypot(k.x-o.x,k.y-o.y)<30);
    return followStop(t?cap1(nm)+' rides into '+t.name+'.':c?cap1(nm)+' slips into '+(c.name||'their camp')+'.':cap1(nm)+' is gone.',true)}
  if(!o.inView(vis()))return followStop('You lose sight of '+nm+'.',true)}
// (your goal this moment: the point FOLLOW.trail tiles behind it along its crumbs (those older dropped), else that far from it on
// your side; within FOLLOW.near tiles of it, where you stand. It: where it stands, a column's middle, not its head (march.js
// marchPoint)
// (FOLLOW.trail tiles behind its ring's edge, not its middle (the owner, 2026-11-02: "meet, follow, it'll focus on the center"):
// its ring, marched man by man, added; MARCH_MOVE.meetEdge off: behind its middle)
function followStep(){const F=G.follow,c=F.crumbs,l=c[c.length-1],T=FOLLOW.trail*TILE+(MARCH_MOVE.meetEdge&&marchLive(F.o)?marchOuter(F.o):0);if(F.host){const s=Host.yourSlot(F.o);P.tx=s.x;P.ty=s.y;return}
  if(F.wait){const g=F.wait;P.tx=g.x;P.ty=g.y+TILE*FOLLOW.trail;return}// (waiting at the gate of the holding it went into)
  const o=marchPoint(F.o);if(Math.hypot(o.x-l[0],o.y-l[1])>=FOLLOW.crumb)c.push([o.x,o.y]);
  let s=0,px=o.x,py=o.y,tx=null,ty=null;for(let i=c.length-1;i>=0;i--){const [x,y]=c[i],d=Math.hypot(x-px,y-py);if(s+d>=T&&d>0){const q=(T-s)/d;tx=px+(x-px)*q;ty=py+(y-py)*q;c.splice(0,i);break}s+=d;px=x;py=y}
  const d=Math.hypot(P.x-o.x,P.y-o.y);if(tx==null){tx=d>T?o.x+(P.x-o.x)/d*T:P.x;ty=d>T?o.y+(P.y-o.y)/d*T:P.y}
  if(d<FOLLOW.near*TILE+T-FOLLOW.trail*TILE){tx=P.x;ty=P.y}P.tx=tx;P.ty=ty}
// (the ring's item for o: Stop following (lit) while you follow it, or anything with o not one to follow; Follow for one to
// follow; none else)
const followItem=o=>Host.follows(o)?{icon:'shoe',label:'Stop following',active:true,run:()=>{Host.leave(G.day<Host.under.until);Host.paused=false;followStop('',true)}}
  :G.follow&&(G.follow.o===o||!followable(o))?{icon:'shoe',label:'Stop following',active:true,run:()=>followStop('You stop following '+followName(G.follow.o)+'.',true)}
  :followable(o)?{icon:'shoe',label:'Follow',run:()=>followStart(o)}:null;
// (the day bar's tag while you follow: render.js updateHUD)
// the camp a band heads for at night: the nearest that is not cleared, within reach, and safe from the army it fears (f: engage.js
// fearOf, safeRefuge)
const campNear=(b,f)=>{let best=null,bd=WORLD_SCALE.ai.bandCamp;for(const c of nightCamps()){if(c.cleared||!c.shelters(b))continue;const d=Math.hypot(c.x-b.x,c.y-b.y);if(d<bd&&safeRefuge(b,c,f)){bd=d;best=c}}return best};
// at dawn the bands in a camp ride out again
function campEmpty(c){if(!c.bands||!c.bands.length)return;for(const b of c.bands){b.x=c.x+rint(-12,12);b.y=c.y+rint(10,18);b.cool=2;b.gone=false;bandits.push(b)}c.bands=[]}
// attacking a camp: its own bandits and chieftain (own: as your scouts saw them; else rolled now: sites.js BanditCamp foes), and
// any bands sheltering there tonight
function campFight(c,own){own=own||c.foes();const bands=c.bands||[];
  startEncounter({kind:'camp',ref:c,list:own.concat(...bands.map(b=>b.troops)),title:(c.name||'Bandit camp')+(bands.length?', '+bands.length+' band'+(bands.length>1?'s':'')+' sheltering inside':'')})}
// the hero's speed multiplier where they stand: ground, race, mount, Pathfinder and gear
/* how fast a party moves on the map: what it is made of. Each member's pace is its battle speed (a foot soldier 38, a rider 62
   to 80); a party moves near its slowest (3/4 the slowest, 1/4 the average), compressed so riders are about 1.5x foot. Big
   parties are slower, and a party mostly of riders loses more in forest, hills and swamp, unless the mounts are at home there.
   The same for you, lords, bands, patrols and your companions' parties (each with its own base: MAP_BASE x its factor). */
const PACE_REF=SPEED.man,MAP_BASE=SPEED.base;// (the table's: data/speed.js)
function paceRatio(sp){let n=0,sum=0,mn=1e9;for(const [s,c] of sp){if(!c)continue;n+=c;sum+=s*c;if(s<mn)mn=s}return n?Math.pow((.75*mn+.25*sum/n)/PACE_REF,.7):1}
const sizeMul=n=>Math.max(.7,1-.006*Math.max(0,n-12));
const mountedShare=sp=>{let n=0,m=0;for(const [s,c] of sp){n+=c;if(s>=60)m+=c}return n?m/n:0};
const ROUGH_NONE=[],roughFor=(x,y,ign)=>{const t=RoadBand.on(x,y)?T_ROAD:terrAt(x,y);ign=ign||ROUGH_NONE;return t===T_FOREST&&!ign.includes('forest')||t===T_HILL&&!ign.includes('hills')||climAt(x,y)==='swamp'&&!ign.includes('swamp')};
function listSpeeds(list){const m={};for(const k of list){const s=(ST[k]&&ST[k].spd)||PACE_REF;m[s]=(m[s]||0)+1}return Object.entries(m).map(([s,c])=>[+s,c])}
// (a man on foot's pace, px a world second, at gait g (the ladder's, data/speed.js SPEED.gait and foot; or a number: times a march): an army of one of ON_FOOT.unit's on
// open ground (partySpeed); footStep: his px this moment; footFrame: his stride's frame, 0-3, by the px he has walked (id: his
// own offset in it), as the marchers' (march.js marcherStep))
function footPace(g='walk'){return MAP_BASE*paceRatio(listSpeeds([ON_FOOT.unit]))*sizeMul(1)*(typeof g==='number'?g:Speed.share(g))}
const footStep=(g,d)=>moveStep(footPace(g),d),footFrame=(walked,id=0)=>(Math.floor((walked||0)/(WALK.foot*WALK.step))+(id|0))%4;
function partySpeed(o,list){const sp=listSpeeds(list);return MAP_BASE*paceRatio(sp)*sizeMul(list.length)*armyGround(o,partyGround,mountedShare(sp)>=.5)*EscapeStamina.factor(o)*marchOutriders(o)}// (Outriders: march.js)
/* (the owner, 2026-11-01: the road's speed earned by the men on it, doc/LIVE_WORLD_DESIGN.md §6) an army's ground, at(x, y, arg)
   where its men stand: the mean of TRAVEL_STYLES.sample of them (the same ones each time, spread through it) while it is marched
   man by man (march.js marchMen), so a column on a road has all of its bonus, a ring across one a share, an army half in a wood
   is half slowed; else at its point, by its style: a column (marchstyles.js TravelStyle) the whole of it there, any other only
   TRAVEL_STYLES.share of a road's bonus. TRAVEL_STYLES.on false: at its point, as before. A party's (partyGround: the land, rough
   ground for riders), yours (heroGround), a caravan's (caravanGround) */
function armyGround(o,at,arg){const T=TRAVEL_STYLES;if(!T.on)return at(o.x,o.y,arg,o);const a=marchMen(o);
  if(!a){const v=at(o.x,o.y,arg,o);return v>1&&!TravelStyle.column(o)&&(RoadBand.at(o.x,o.y)||terrAt(o.x,o.y)===T_ROAD)?1+(v-1)*T.share:v}
  const U=a.units,n=U.length,m=Math.min(T.sample,n);let s=0,k=0;for(let i=0;i<m;i++){const u=U[Math.floor((i+.5)*n/m)];if(u.dead)continue;s+=at(u.x,u.y,arg,o,u);k++}return k?s/k:at(o.x,o.y,arg,o)}
/* the drawn land's rise under a walker, the way he goes (map.js riseAt; the owner, 2026-12-22: "Make movement slow only when going up
   hills in incline"): a man marched in his band (u), the way he faces; else your band toward where it is bound, another by its last
   step (router.js Router.way); not known, level */
function treadRise(o,x,y,u){if(u&&u.dir!=null)return riseAt(x,y,Math.cos(u.dir),Math.sin(u.dir));if(!o||o===P)return headingRise(x,y,P.tx,P.ty);const r=Router.way(o);return r?riseAt(x,y,r.hx,r.hy):0}
// (what o's men stand on, the same men armyGround weighs: {names: [[the ground's name, how many]] most first, road: how many on a road
// or track, n: how many asked}; none marched man by man: its point's. The Party card's ground (render.js; the owner, 2026-11-01: "Road"
// shown while most of the army stood in the woods))
function armyGroundMix(o){const a=TRAVEL_STYLES.on&&marchMen(o),C=new Map();let road=0,k=0;
  const add=(x,y)=>{const r=regionAt(x,y);C.set(r.name,(C.get(r.name)||0)+1);if(RoadBand.on(x,y)||terrAt(x,y)===T_ROAD)road++;k++};
  if(!a)add(o.x,o.y);else{const U=a.units,n=U.length,m=Math.min(TRAVEL_STYLES.sample,n);for(let i=0;i<m;i++){const u=U[Math.floor((i+.5)*n/m)];if(!u.dead)add(u.x,u.y)}if(!k)add(o.x,o.y)}
  return{names:[...C].sort((p,q)=>q[1]-p[1]),road,n:k}}
// (the pace up and down it of the man u marched there, or of your hero alone: PLATE_WALK on foot in plate, else everyone's; a band far
// off, its men not marched one by one, everyone's)
const walkOf=(o,u)=>(u?marchPlated(u.type):o===P&&heroPlated())?PLATE_WALK:LAB_WALK;
// (a band's ground at least low; a man climbing in plate, his steep's)
function bandGround(x,y,low,o,u){const r=treadRise(o,x,y,u),W=r>GRADE.rise[0]?walkOf(o,u):LAB_WALK;return Math.max(W===PLATE_WALK?W.steep:low,speedAt(x,y,null,null,r,W)||1)}
const partyGround=(x,y,ride,o,u)=>bandGround(x,y,.45,o,u)*(ride&&roughFor(x,y)?.8:1);
const caravanGround=(x,y,arg,o,u)=>bandGround(x,y,.5,o,u);
// (your band's: the land for your race and mounts, a Pathfinder's and Woodcraft's ease, rough ground for riders; HERO_GROUND: what
// travelMul knows of your band for it)
const HERO_GROUND={ign:null,ride:false,fly:false};
function heroGround(x,y,arg,o,u){const H=HERO_GROUND;let t=(terrAt(x,y)===T_MOUNT&&!H.fly?(headingUp(x,y,P.tx,P.ty)===false?LAB_WALK.cliffDown:LAB_WALK.cliff):speedAt(x,y,P.race,H.ign,treadRise(P,x,y,u),walkOf(P,u))||1)*(G.keys&&G.keys.shift?LAB_WALK.run:1);if(t<1&&has('path'))t=1-(1-t)/2;if(t<1&&terrAt(x,y)===T_FOREST)t=1-(1-t)*(1-Math.min(WOODCRAFT.cap,WOODCRAFT.per*skill('wood')));
  // (a winged mount flies over the land's slopes too, which no home ground levels (map.js slopeMulAt): any land at the open's pace,
  // the weather's still; the owner, 2026-11-28: "make sure mount system work": a griffin went 0.8 its pace over a hill's slope; over
  // the rock, the mountains' too, as over open land: map.js heroFlies)
  if(H.fly&&t<1){const k=terrAt(x,y);if(k!==T_MOUNT&&k!==T_WATER)t=Math.max(t,Math.min(1,Weather.speed(x,y,climAt(x,y),ALL_GROUND)))}
  return t*(H.ride&&roughFor(x,y,H.ign)?.8:1)}
// your hero's own pace: on foot a fit 40; mounted, by the mount
// a lord's army: its pace, slowed by its baggage train unless it is mostly mounted
const lordSpeed=l=>partySpeed(l,l.troops)*(mountedShare(listSpeeds(l.troops))>=.5?1:.85);
const heroPace=()=>{const m=mountDef();return m?40+150*(m.m.travel||0):40};
function bandSpeeds(){const sp=[[heroPace(),1]];for(const k in P.troops)if(P.troops[k]>0)sp.push([(ST[k]&&ST[k].spd)||PACE_REF,P.troops[k]]);for(const id of compsInBand())sp.push([(ST[id]&&ST[id].spd)||PACE_REF,1]);return sp}
// your band's pace before the ground: the slowest of you and its size, the wounded you carry and your own wounds, Athletics on
// foot or Riding in the saddle, gear, a Guide, Forced March; at most 1.8x; then slower Tired or Exhausted (world/supply.js)
function bandPace(){
  const sp=bandSpeeds(),n=sp.reduce((a,[,c])=>a+c,0),m=mountDef(),w=woundedN(),hpf=P.hp/Math.max(1,vitals()[0]);
  let p=paceRatio(sp)*sizeMul(n)*(1+gm('travel')-(m&&m.m.travel||0))*(m?1+.02*skill('ride'):1+.015*skill('athl'));
  p*=1-.5*w/Math.max(1,n+w);if(hpf<.5)p*=1-.4*(.5-hpf);
  const g=roleOf('guide');if(g&&compInBand(g))p*=1.03+.01*compSkill(g,'scout');if(has('forced'))p*=1.15;
  return Math.min(1.8,p)*P.staminaPace()*bagPace()*CHEAT.speed;// (an overfilled bag: core/inventory.js; the console's speed: core.js CHEAT)
}
// (Woodcraft: in a wood, its slowing cut by WOODCRAFT.per a level, up to cap)
const WOODCRAFT={per:.06,cap:.6,xp:.1};
function travelMul(){const H=HERO_GROUND;H.ign=mountIgn();H.fly=!!mountDef()?.fly;H.ride=mountedShare(bandSpeeds())>=.5;return bandPace()*armyGround(P,heroGround)*marchOutriders(P)}// (Outriders: march.js)
// daily price of the land you camp in; holdings shelter you from all of it. (By the hour, world/supply.js: the frost's extra food,
// its cold short of furs and frostbite; the desert's thirst.) Each night short of furs in the frost costs a little morale; swamp fever
function survive(){
  const clim=climAt(P.x,P.y),home=RACES[P.race].home,shelter=TOWNS.some(t=>Math.hypot(t.x-P.x,t.y-P.y)<WORLD_SCALE.land.shelter);
  if(shelter||CHEAT.noNeeds)return;// (the console's no needs: the land takes nothing)
  // Survival: each day in harsh land teaches it, and it softens what the land costs (sv: the share still paid)
  const harsh=clim==='frost'&&!home.includes('frost')||clim==='desert'&&!home.includes('desert')||clim==='swamp'&&!home.includes('swamp');if(harsh)train('surv',4);
  const sv=survivalShare();
  if(clim==='frost'&&!home.includes('frost')){
    const need=P.furNeed();
    if(goodN('furs')<need){P.morale-=Math.ceil(SUPPLY.frost.morale*sv);log('Your band shivers through the night. Carry 1 fur for every '+SUPPLY.furPer+' people in the frost ('+need+' needed).','bad','band')}
  }else if(clim==='swamp'&&!home.includes('swamp')&&Math.random()<Math.max(.05,.25-.02*skill('surv'))){
    // (the owner, 2026-10-21: as thirst and hunger, a sickness first: a man falls sick with fever, and one already sick may die of it,
    // a sick one first: world/supply.js; SUPPLY.fever)
    const F=SUPPLY.fever;P.morale-=Math.ceil(5*sv);
    if(Object.keys(BAND.sick).some(k=>BAND.sick[k].fever>0)&&Math.random()<Math.max(F.dieMin,F.die-F.med*skill('med')))supplyDie('fever');
    if(Object.keys(P.troops).some(k=>P.troops[k]>0)&&Math.random()<F.sick)supplyHurt('fever');else log('Swamp fever spreads through the camp. Morale drops.','bad','band');
  }
}
// your troops' average Morale (matchups.js unitMoraleOf), by their numbers; null with none
const PARTY_MOR={drift:.1};
function bandNerve(){let n=0,sum=0;for(const k in P.troops){const c=P.troops[k]||0;if(c>0&&ST[k]){n+=c;sum+=c*unitMoraleOf(ST[k])}}return n?sum/n:null}
// a new day: counted, then every system's day in its order (core/systems.js; Systems.names('day') lists them: the estates'
// guards and your band first, the autosave and a road event last)
function dayTick(){
  G.day++;
  Systems.day();
}
// your band's wages for the day (everyone paid, each by his tier), and its larder: fresh food spoils; a varied larder (3 or more kinds) lifts
// spirits. (It eats by the hour: world/supply.js)
// (a soldier's wage a day by his kind's tier (the owner, 2026-10-30: "scale by tier"): peasants, then tiers 1 to 3; a fit rider more)
// (garrison: a man a day in a fief of yours, as a realm pays for its own, economy.js realmDay. merc: a realm's contract pays this share
// of your soldiers' wages, from its treasury (it paid a gold a man, more than a levy's wage, out of nothing); a realm short of gold pays none)
const BAND_PAY={tier:[.5,1,2,4],mounted:.5,companion:2,garrison:.4,merc:1.25};
const soldierPay=k=>BAND_PAY.tier[clamp(ST[k]?.tier||0,0,3)];
function bandPayroll(){const counts=[P.troops,P.wounded||{},...cparties().map(p=>countsOf(p.troops))],detached=cparties().reduce((a,p)=>a+p.troops.length,0),
    base=counts.reduce((a,c)=>a+Object.entries(c).reduce((b,[k,n])=>b+n*soldierPay(k),0),0),mounts=mountedN()*BAND_PAY.mounted,companions=compCount()*BAND_PAY.companion,garrison=playerFiefs().reduce((a,t)=>a+(t.gar||0),0)*BAND_PAY.garrison,raw=base+mounts+companions+garrison;return{base,mounts,companions,garrison,detached,raw,total:Math.ceil(raw)}}
// (none while you are held captive: you are not with your band, world/captivity.js)
// (a realm's contract for your band a day: BAND_PAY.merc of your fit soldiers' wages)
const mercPay=()=>Math.round(Object.entries(P.troops).reduce((a,[k,n])=>a+n*soldierPay(k),0)*BAND_PAY.merc);
function bandWages(){if(Captivity.held||CHEAT.noNeeds)return;// (the console's no needs: no wages)
  const wage=bandPayroll().total;
  if(wage>0){if(P.gold>=wage)P.gold-=wage;else{P.gold=0;P.morale-=6;log('You cannot pay your troops. Morale falls.','bad','band');mood('unpaid')}}}
function bandLarder(){
  let rot=0;for(const g of FOODS){const r=GOODS[g].spoil,n=goodN(g);if(r&&n)rot+=goodTake(g,Math.min(n,Math.floor(n*r+Math.random())))}
  if(rot>2)log(rot+' food spoils in the packs. Fresh food is eaten first; grain and cheese keep.','bad','band');
  const kinds=foodKinds();if(kinds>=3)P.morale+=kinds-2;
}
// your band's day: wages and its larder (spoiling, a varied larder), quarrels, desertion, the land's price, morale; a new band on the
// roads now and then; your fame; a realm's pay
function bandDay(){
  const cnt=troopCount()+woundedN()+cparties().reduce((a,p)=>a+p.troops.length,0);
  bandWages();bandLarder();
  for(const id in P.comps){const r=COMPS[id].rival;if(r&&P.comps[r]&&Math.random()<.12){P.comps[id].ap--;P.comps[r].ap--;log(COMPS[id].short+' and '+COMPS[r].short+' quarrel by the fire. Both are unhappy.','bad','band')}}
  if(P.morale<25&&cnt>0&&Math.random()<.5){const ks=Object.keys(P.troops).filter(k=>P.troops[k]>0);if(ks.length){const k=ks[rint(0,ks.length-1)];P.remove(k);log(cap1(an(ST[k].n.toLowerCase()))+' deserts in the night.','bad','band')}}// (only a fit soldier: the wounded and companions' parties count in cnt)
  survive();
  // (your band's morale drifts toward its troops' Morale, by their numbers: veterans keep their spirits, levies sag)
  {const st=bandNerve();if(st!=null)P.morale+=(st-P.morale)*PARTY_MOR.drift}
  P.morale=clamp(P.morale,Math.min(30,skill('lead')*3)+tm('morale'),100);
  {const D=density(WM);for(let k=0;k<D.daily.bandits;k++)if(roamers().length<D.bandits&&Math.random()<.6)spawnBandit(false)}// (the world's: data/world.js)
  if(P.renown>=250&&!G.rankSeen){G.rankSeen=1;log('Your name carries across Ashmark. A throne is within reach.','gold')}
  if(P.fac){const pay=mercPay();if(pay&&payRealm(P.fac,pay)){P.gold+=pay}else if(pay)log('The '+FACS[P.fac].n+' cannot pay your contract today.','bad','band');addHonor(P.fac,1,true)}
}
/* the speed you set holds till you change it (the owner, 2026-10-19): no drop to 1x on arriving, on danger in sight, or when an
   event or a window opens (windows pause the map anyway). dangerInSight stays for whoever asks what is about */
function dangerInSight(){const V=vis();
  if(W.fights.some(f=>asFight(f).inView(V)))return 'a fight ahead';
  for(const o of W.parties){const k=o.mapKind;if(o.inView(V)&&(k==='band'||(k==='lord'||k==='patrol')&&hostileTo(o.faction)))return k==='band'?'bandits in sight':k==='lord'?'an enemy army in sight':'enemy guards in sight'}
  for(const m of W.monsters){const M=MONSTERS[m.id];if((M.mythic||M.aggro||stance(monPower(m))==='attack')&&asMonster(m).inView(V))return (M.mythic?'the ':'')+(M.n||m.id).toLowerCase()+' in sight'}
  return ''}
// (main.js calls this every frame, whatever is shown): following a party is watched here (followWatch)
function fastWatch(){followWatch()}
// (your band on ground it cannot stand on and no step to take: a ferry's crossing given up mid-water. To the nearest ground, its army with it)
function heroAshore(){unstick(P);const a=MARCH_ARMIES.get(P);if(a)a.relocate(P.x,P.y);log('Your band makes for the nearest bank.')}
function updateWorld(dt){
  if(G.dead){if(G.mode!=='dead')showDeath();return}// (dead in hours passed off the map, a cage's day or a wake: the death's page, not a map that never moves again)
  if(G.paused)return;
  fastWatch();KNOWLEDGE.watch();// (last-known sightings: knowledge.js)
  const d=dt*G.speed*WORLD_PACE;lodTick(dt);Time.pass(Time.game(dt)*G.speed);
  if(Clock.advance(dt*G.speed*DAY/DAY_SECONDS,true)){
    // Finish this simulation step after the daily transaction releases input; an encounter may start its own loading job.
    LOADING.task.then(()=>{try{worldMoment(d,dt)}catch(e){if(typeof loopError==='function')loopError(e);else setTimeout(()=>{throw e})}},()=>{});return;
  }
  worldMoment(d,dt);
}
function worldMoment(d,dt){
  if(G.dead){if(G.mode!=='dead')showDeath();return}// (your hero died on the road in that time: the game is over, ui.js)
  G.encCool=Math.max(0,G.encCool-d/WORLD_SCALE.ai.grace);G.encRest=Math.max(0,(G.encRest||0)-d/WORLD_SCALE.ai.grace);regenVitals(d/DAY);
  // then every system's step in its order (core/systems.js; Systems.names('frame') lists them: a stay first, a holding you reach
  // last); one that opens something ends the frame
  Systems.frame(d,dt);
}
// your march: in camp, the camp's moment (world/supply.js campStep: a travel order breaks it, and you march on); a siege you leave
// behind is lifted; whatever you follow (your goal behind it: followStep) or chase, then your step toward where you go (true: you
// reached what you chased and met it; following, at your goal you wait there)
function marchStep(d){
  if(Sneak.now)return false;// (past their guards, at your own creep: sneak.js)
  if(P.camp&&!campStep())return false;
  if(P.siege){const st=townBy(P.siege.town);if(!st||Math.hypot(P.x-st.x,P.y-st.y)>worldBattleReach(st)+WORLD_SCALE.war.siegeLeash){P.siege=null;log('You march away and the siege'+(st?' of '+st.name:'')+' is lifted.','bad','war')}}
  // (a chase ends when what you chase is gone or not worth it: WorldObject here, chaseable; reached, it is met, unless you just
  // fought and it would fight you: meetsAnyTime)
  if(G.follow)followStep();
  if(G.chase){const o=G.chase;if(!objKind(o)||!o.chaseable())G.chase=null;else{const q=marchMeetAt(o);P.tx=q.x;P.ty=q.y;// (its near edge: march.js)

    if(Math.hypot(o.x-P.x,o.y-P.y)<=chaseReach(o)&&!G.modal&&(G.encCool<=0||o.meetsAnyTime)){interact(o);return true}}}
  UnknownLand.step();
  if(P.tx!=null){
    // (your army's head on your goal (march.js marchAim): how far is left, the way always to the goal itself. Made for the point short of
    // it, which moved as you turned, the way was found again and again, off the one drawn: the owner, 2026-12-31)
    const aim=marchAim(P.tx,P.ty),dist=Math.hypot(aim.x-P.x,aim.y-P.y),dx=(aim.to?P.tx:aim.x)-P.x,dy=(aim.to?P.ty:aim.y)-P.y;
    if(dist<2){if(!G.follow&&marchArrived(aim.x,aim.y)){UnknownLand.end();P.tx=null;G.byRoad=null;campArrive()}}// (your army there: march.js marchArrived)// (the clear ground you walked to: your band pitches there, supply.js)
    else{
      const step=Math.min(dist,moveStep(MAP_BASE*travelMul(),d)*(P.morale<25?.8:1)*Host.yourPace());// (your host's slowest: hosts.js)
      P.dir=dx>=0?1:-1;
      const x0=P.x,y0=P.y;if(heroStep(dx,dy,Math.hypot(dx,dy),step)){P.stuck=0;const moved=Math.hypot(P.x-x0,P.y-y0);if(moved>0){train('scout',moved/TILE*.08);if(mountDef())train('ride',moved/TILE*.1);if(terrAt(P.x,P.y)===T_FOREST)train('wood',moved/TILE*WOODCRAFT.xp)}}else{P.stuck+=d;if(P.stuck>.4){UnknownLand.end();P.tx=null;P.stuck=0;if(!passable(terrAt(P.x,P.y)))heroAshore();campArrive()}}
    }
  }
}
/* your step toward where you go: straight on while the way there is open ground (as ever); else by the router (world/router.js:
   round water and the peaks, over a ford, a bridge or a ferry), facing the way you went. True while you get on: moved by the router,
   or, with no way it knows (the goal off your land: water, a peak), nearer the goal than you have yet been on the way to it
   (HERO_WAY: a walk sliding back and forth along a shore gets nowhere, and stops) */
const HERO_WAY={x:NaN,y:NaN,d:Infinity};
// (a step of walker o toward (tx, ty) by that rule: 1 moved straight, 2 moved by the router, 0 not moved, -1 the router knows no
// way. Your hero's own (heroStep), and the ghost the drawn way follows ahead of you: gfx/worldui.js wuiWay. By road (byRoadTo,
// below): never straight, the router's way keeping to the roads)
// (once the router has the way to a goal it keeps it till that trip is done (wayRouted): a step that found the line clear went
// straight, the next, a hair off it, went back by the router, and the walk swayed on the spot for ever (the owner, 2026-11-10:
// "sometime stuck"); the router straightens its own way where the land is open)
// (on foot round the buildings: WAY_FOOT, router.js)
// (what is asked while your hero's rules hold: whether he swims, climbs or flies, and round the buildings; for the ghost too, who
// swam, and never climbed, whatever you did: 2026-12-31)
function heroRules(ask){const f0=WAY_FOOT,s0=WAY_NOSWIM,c0=WAY_CLIMB,y0=WAY_FLY;WAY_FOOT=true;WAY_NOSWIM=!heroSwims();WAY_CLIMB=heroClimbs();WAY_FLY=heroFlies();try{return ask()}finally{WAY_FOOT=f0;WAY_NOSWIM=s0;WAY_CLIMB=c0;WAY_FLY=y0}}
const heroGoal=(tx,ty)=>byRoadTo(tx,ty)?{x:tx,y:ty,road:ROAD_GO.keep}:{x:tx,y:ty};
// (is it straight there for o: not by road, nor by a way of the router's he is on; not while on a ferry's water, its leg goes on by the router)
const heroStraight=(o,g)=>!g.road&&!wayRouted(o,g.x,g.y)&&(passable(terrAt(o.x,o.y))||WAY_FLY)&&clearLine(o.x,o.y,g.x,g.y);
// (a step a rail took back, all but a hair of it, is none: a mark on a deck by its rail is reached as near as he can stand, and he stops there)
function heroWay(o,tx,ty,step){return heroRules(()=>{const g=heroGoal(tx,ty),x0=o.x,y0=o.y,went=()=>Math.hypot(o.x-x0,o.y-y0)>step*.02;if(heroStraight(o,g))return walk(o,tx-o.x,ty-o.y,step)&&went()?1:0;
  if(!Router.travel(o,g,step))return -1;return went()?2:0})}
/* the way you will walk to (tx, ty), whole (router.js Router.course: {pts, ok, r}; straight there: r null); null: none the router
   knows. heroLeft: the px still to go by it */
function heroCourse(tx,ty){return heroRules(()=>{const g=heroGoal(tx,ty);return heroStraight(P,g)?{pts:[[P.x,P.y],[tx,ty]],ok:true,r:null}:Router.course(P,g)})}
function heroLeft(tx,ty){const l=Router.left(P,tx,ty);if(l!=null)return l;const c=heroCourse(tx,ty),l2=c&&c.r?Router.left(P,tx,ty):null;return l2!=null?l2:Math.hypot(tx-P.x,ty-P.y)}
// (toward dx, dy from you: your goal)
function heroStep(dx,dy,dist,step){
  const x0=P.x,gx=P.x+dx,gy=P.y+dy,r=heroWay(P,gx,gy,step);if(r===2&&P.x!==x0)P.dir=P.x>x0?1:-1;if(r>=0)return r>0;
  const W=HERO_WAY;if(!(Math.hypot(W.x-gx,W.y-gy)<=1)){W.x=gx;W.y=gy;W.d=dist}// (a new goal, or the first: NaN)
  // (no way the router knows: a straight step, never onto a crossing shut (a bridge closed), as the router keeps off it: router.js
  // crossingOpen; a code review, 2026-11-03)
  if(!walk(P,dx,dy,step,crossingOpen))return false;const nd=Math.hypot(gx-P.x,gy-P.y);if(nd>=W.d-step*.25)return false;W.d=nd;return true}
/* by road (the owner, 2026-10-23: "a road snap in the action ring, to make the pathfinder prefer moving by road"; then "By road
   mode should be a toggle: the pathfinder always uses roads for travelling (if any are near)"): a mode, P.byRoad (true while on;
   absent, off: saved with you, a new hero's off). While it is on, every way you go (a click, Travel here, a chase, Hurry here)
   keeps to the roads and tracks (the router's road keeping, goal.road: off them a tile costs ROAD_GO.keep times as much, a
   mild preference: the shortest way, preferring the road (the owner, 2026-10-23: no going on along the road and back across to a
   spot near it); a caravan's or a worker's keeping, WAY.keep, is strict), leaving them only to reach the spot;
   the dots ahead show it (gfx/worldui.js wuiWay walks heroWay). With no road or track within
   ROAD_GO.near tiles of you or of the point, that trip goes the plain way, quietly. G.byRoad: the trip's answer, {k: the goal's
   tile, on} (never saved; a new order or arriving forgets it). Turned on or off by key B (ui/input.js) or the action ring's By
   road (supply.js mapRingItems: lit while on); the Under way panel shows it (ui/underway.js) */
const ROAD_GO={near:8,keep:1.1};// (keep 1.15 → 1.1, the owner, 2026-11-01: from the road to a spot just off it, cut across sooner)
function byRoadTo(x,y){if(!P.byRoad)return false;const k=Math.floor(x/TILE)+','+Math.floor(y/TILE);
  if(!G.byRoad||G.byRoad.k!==k)G.byRoad={k,on:roadNear(P.x,P.y,ROAD_GO.near)||roadNear(x,y,ROAD_GO.near)};return G.byRoad.on}
// (a road's or a track's tile within n tiles of (x, y))
function roadNear(x,y,n){const tx=Math.floor(x/TILE),ty=Math.floor(y/TILE);for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++)if(tAt(tx+i,ty+j)===T_ROAD)return true;return false}
// by-road mode on or off (the way you go now taken again by it); its state
function setByRoad(on){on=!!on;G.byRoad=null;if(on!==!!P.byRoad)ROUTES.delete(P);if(typeof WUI!=='undefined')WUI.way=null;if(on===!!P.byRoad)return on;
  if(on)P.byRoad=true;else delete P.byRoad;toast(on?'By road: your band keeps to the roads wherever one is near.':'By road off: your band takes the plain way again.');updateHUD(true);return on}
// (key B: on or off. The action ring's By road (roadGo): off, it turns on and you go to (wx, wy) by it; on, it turns off; the mode's state)
const toggleByRoad=()=>setByRoad(!P.byRoad);
function roadGo(wx,wy){if(P.byRoad)return setByRoad(false);setByRoad(true);worldMove(wx,wy);return true}
// (the day bar's mark while it is on: render.js updateHUD)
// a holding you reach opens (true), unless you only pass it
function arriveStep(){
  if(heroKept()||Bide.now)return false;// (held, or hours spent with one who walks on: no holding opens to you on the way)
  if(Retinue.halt())return true;// (stopped at a ring's gate: one that refuses you, or to ask who comes in; your band camps there as you walk in: world/retinue.js)
  for(const t of TOWNS){
    const dd=Math.hypot(P.x-t.x,P.y-t.y);
    // (it opens when you stop at it or ride to it (a click on it: the chase); passing by or through on your way, it does not)
    if(dd<11&&G.lastTown!==t&&!G.modal&&(P.tx==null||G.chase===t)){
      approachHolding(t);
      return true;
    }
    if(G.lastTown===t&&dd>worldBattleReach(t)+REACH)G.lastTown=null;// (REACH past where your army reaches it: march.js ringReach)
  }
}

// the wounded heal: each day a share of them is fit again (more with Medicine, more near a friendly holding, faster in camp or
// staying in a holding)
function healShare(){const near=TOWNS.some(t=>!foeAt(t)&&Math.hypot(t.x-P.x,t.y-P.y)<WORLD_SCALE.land.healNear);return{near,share:Math.min(.9,(.2+.03*skill('med')+(near?.2:0))*(P.stay?2:P.camp&&!P.camp.pack?SUPPLY.camp.heal:1))}}
// n of kind k out of the line, wounded (sick on the march, an outcome's), each from his own group and kept under it in
// P.woundedGroups, as a battle's wounded are (so the March and Army windows show them there). Returns how many
function woundTroops(k,n=1){const r=partyRoster(P),wg=P.woundedGroups||(P.woundedGroups=[]);let got=0;P.wounded=P.wounded||{};
  for(const g of r.groups.filter(g=>g.type===k)){if(got>=n)break;const m=Math.min(n-got,g.count),w=wg.find(x=>x.id===g.id&&x.type===k);if(!m)continue;
    if(w)w.count+=m;else wg.push({id:g.id,type:k,count:m});got+=r.remove(k,m,g.id)}
  if(got)P.wounded[k]=(P.wounded[k]||0)+got;return got}
// up to n of the wounded of kind k fit again, back into their own groups first; a blocked originating group keeps its
// wounded (they never silently reinforce a duplicate group). Returns how many came back. (The day's healing, the herbalist.)
function woundedBack(k,n){const W0=P.wounded;let h=Math.min(n,W0[k]||0),got=0;
  for(const g of (P.woundedGroups||[]).filter(g=>g.type===k&&g.count)){if(!h)break;const m=partyRoster(P).restore(g,Math.min(h,g.count));g.count-=m;h-=m;got+=m}
  if(h&&!(P.woundedGroups||[]).some(g=>g.type===k&&g.count))got+=partyRoster(P).add(k,h);
  W0[k]-=got;if(!W0[k])delete W0[k];return got}
// Expected daily healing rolls until a type (or its originating group in recovery order) is fit again.
// Healing remains stochastic; this forecast uses today's rate and never consumes random draws.
function woundedRecoveryHours(k,id){
  const n=P.wounded?.[k]||0;if(!n)return 0;const r=partyRoster(P),rows=(P.woundedGroups||[]).filter(g=>g.type===k&&g.count>0);let needed=n;
  if(id){const index=rows.findIndex(g=>g.id===id);if(index<0)return 0;const w=rows[index],g=r.groups.find(g=>g.id===id);
    if(g?g.count+w.count>r.groupCap(k):r.slots>=r.groupLimit)return Infinity;needed=rows.slice(0,index+1).reduce((a,g)=>a+g.count,0)}
  const left=Math.max(0,n-needed),rate=healShare().share,E=new Float64Array(n+1);
  for(let m=left+1;m<=n;m++){const v=m*rate,whole=Math.floor(v),p=v-whole;E[m]=whole?1+(1-p)*E[Math.max(0,m-whole)]+p*E[Math.max(0,m-whole-1)]:1/p+E[m-1]}
  return Math.max(0,(E[n]-Clock.frac)*24);
}
function woundedDay(){const W0=P.wounded||{},r=healShare().share;let back=0;
  for(const k in W0){const n=W0[k];if(!n)continue;back+=woundedBack(k,Math.min(n,Math.floor(n*r+Math.random())))}
  P.woundedGroups=(P.woundedGroups||[]).filter(g=>g.count>0);
  sickTrim();// (the sick never more than the wounded left: supply.js)
  if(back)log(back+' of your wounded '+(back>1?'are':'is')+' fit to fight again.','good','band')}

// this file's work in the world's day and frame (core/systems.js)
Systems.add({name:'band',order:{day:20},day:bandDay});
Systems.add({name:'march',order:{frame:50},frame:marchStep,ends:true});
Systems.add({name:'wounded',order:{day:160},day:woundedDay});
Systems.add({name:'arrival',order:{frame:150},frame:arriveStep,ends:true});
