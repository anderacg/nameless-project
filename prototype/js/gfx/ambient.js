'use strict';
/* ---------- ambient life (owner, 2026-10-19; residents and rhythms, 2026-10-23): flocks, birds in the fields and woods, coastal
   gulls, wetland birds, butterflies, fireflies, fish, hares, squirrels, bats, owls, lizards and vultures. Drawn only: habitats
   come from the world seed; disturbance and battle remains live only in AMBV. Never saved, nothing in W, nothing the
   simulation reads, and never a draw of Math.random (its own little PRNG, ambR, seeded
   from the clock and where you stand, as mist.js keeps its own). Real time, so it lives while paused, as the water does.
   Only where you see: each is born in your sight (fog.js inSight; in a wood only near you, as parties.js spotted), within the
   view and AMBIENT.margin px round it, and gone once out of it; what flies out of your sight goes under the fog with the rest
   (render.js fogMem). Each kind has fixed local habitats and its hours (ambientCan) and its rate (every: s between new ones, on average;
   max: at once), birds fewer in a storm, the rain or the snow (ambWeather: storm, rain, snow, × their numbers), all fewer and
   slower with reducedMotion (calm: × their numbers; slow: × their speed). Birds on the ground and the critters scatter from
   anyone who comes within scare px of them: you, the parties, workers out of doors, caravans, refugees, beasts, the road's
   people. The layers (render.js drawWorld): on the ground, by their feet with everyone else and behind what stands in front of
   them (depth.js; they fade nothing over them: nf), the pecking birds, hares, squirrels and butterflies (ambientWorld); flat
   on the ground under everyone, the splashes and the flyers' shadows (ambientFlat); in the air over everyone, under the fog and
   the labels, the flyers (ambientAir); over the night, the fireflies' light (ambientGlow). In battle (render.js drawBattle,
   under its fog of war: ambientBattle) a few birds burst out of the trees in view as it begins, and once it is over the carrion
   birds may come to its fallen (gfx/carrion.js). on: a view over Settings → Ambient life (PREFS ambient, ui.js; off in tests/harness.js: tests/ambient.js turns
   it on). Every distance in px (the map's, the field's), every time in s; [a, b]: from a to b ---------- */
/* (owner, 2026-10-19: too many: about a third of the first numbers; density: one value for them all; the hours: dusk and dawn
   livelier, midday quieter (hours, by timeOfDay); the land: half as much on a holding's land or by a road (tame)) */
// homes: patch tiles, placement tries, occupancy chance, cached patches; quiet campaign hours, remembered places, remains
// campaign days, army headcount and flock turn radians/s. All other lifetimes below are real seconds.
// (face: s at least between a creature's turns as drawn (ambFace), whatever its steps do; the owner 2026-11-18: "looping left and right
//  rapidly"; duck.wet: s a duck's mate must be over water or land before it is drawn swimming or standing)
const AMBIENT={land:{glide:44,split:12},face:.6,homes:{tiles:8,tries:8,chance:.65,cache:256,quiet:2,memories:96,remains:1,army:12,turn:1.6},margin:40,storm:.3,rain:.6,snow:.5,calm:.5,slow:.6,density:1,hours:{Dawn:1.5,Dusk:1.5,Midday:.6},tame:.5,
  // a flock over: n birds, at speed px a second, alt px up, its shadow on the ground below
  flock:{every:25,max:1,n:[3,7],speed:[24,34],alt:[46,72]},
  // resident birds peck in meadows or woods, with a local tree or roof to roost in; off they fly
  // when anyone comes within scare px (or after life s), climbing rise px a second to top px up
  // (perched in their roost perch s, with no one by they come down to feed again, back times at most: flushed, then settled)
  peck:{every:12,max:1,n:[2,4],scare:30,life:[14,28],speed:[50,70],rise:30,top:42,perch:8,back:2},
  // crows circling a place (a fight, a trace on the road, ruins), r px round it, spin radians a second
  crow:{every:1.2,max:1,n:[2,3],r:[12,22],spin:.45,alt:[22,36]},
  // a gull over water within shore tiles of land, gliding about where it came (range px) for life s, then on its way
  gull:{every:15,max:1,shore:2,speed:[16,24],alt:[22,36],life:[14,24],range:48},
  fly:{every:5,max:2,speed:[6,12],life:[7,13]},
  // fireflies on warm nights in the woods (only within near × your sight: what a wood hides; .9, was .45, 2026-11-10: a night's sight
  // so short and their homes so far apart they were almost never seen) and over the marsh
  glow:{every:1,max:8,life:[4,9],near:.9},
  fish:{every:6,max:1,shore:3,life:1.2,clear:5},
  hare:{every:20,max:1,scare:36,speed:[70,90],life:[12,24]},
  // a squirrel on the floor of a wood near you: it sits wait s, then darts off into the trees
  squirrel:{every:25,max:1,scare:26,speed:[60,75],near:.45,wait:[.8,2.5]},
  // gliders round their home (range px) for life s, alt px up: bats at dusk and night over a wood, owls in the dark there,
  // vultures over the desert by day
  bat:{every:12,max:1,speed:[22,32],alt:[12,20],life:[12,20],range:38},
  owl:{every:24,max:1,speed:[16,22],alt:[14,24],life:[16,24],range:48},
  // on the ground by their home, off when anyone comes within scare px: herons by water, ducks on the shore's water, lizards
  // on desert ground
  // (a heron in the drawn water wades: its legs cut at the waterline by how deep it stands, wade px at most, a ripple round them)
  heron:{every:22,max:1,scare:40,speed:[20,28],life:[24,40],wade:3},
  // ducks (the owner, 2026-11-18: "a duck that goes on water but when it move onto the land it doesnt have leg"): n of them paddle
  // together (speed px a second) on the drawn water, drawn swimming there (no legs, a waterline) and walking on land (legs, a
  // waddle); on a new turn (turn s) ashore of the time they waddle (walk px a second) to the bank within bank px and rest there rest s,
  // then back to the water; scared they fly up and off (fly: px a second, rising rise px a second to top px up) and come down on the
  // water again after settle px of it, wheeling back toward the water it left (turn radians a second) till it is over water
  duck:{wet:.4,every:16,max:1,scare:32,speed:[5,9],life:[30,50],n:[2,4],turn:[4,8],ashore:.35,walk:6,bank:28,rest:[5,10],fly:{speed:[38,50],rise:20,top:24,settle:[60,110],turn:1.4}},
  lizard:{every:22,max:1,scare:24,speed:[28,40],life:[14,26]},
  vulture:{every:28,max:1,speed:[12,18],alt:[30,46],life:[22,36],range:48},
  // battle: birds out of trees trees (n each), flying off at speed, climbing rise px a second (the carrion birds once it is over:
  // gfx/carrion.js CARRION.battle)
  battle:{trees:[2,3],n:[3,5],speed:[44,70],rise:[22,34],life:5}};
Object.defineProperty(AMBIENT,'on',{get:()=>prefGet('ambient'),set:v=>{PREFS.ambient.v=!!v},enumerable:true});
const AMB_KINDS=['flock','peck','crow','gull','fly','glow','fish','hare','squirrel','bat','owl','heron','duck','lizard','vulture'],
  AMB_BIRDS={flock:1,peck:1,crow:1,gull:1,owl:1,heron:1,duck:1,vulture:1},AMB_GROUND={peck:1,hare:1,squirrel:1,fly:1,heron:1,duck:1,lizard:1},
  AMB_GLIDE={gull:1,bat:1,owl:1,vulture:1};
// (kept between frames, drawn only: the map's (list), the clock they last stepped at (t), the PRNG's state (q), the battle's (bt))
const AMBV={list:[],t:0,q:0,bt:null,homes:new Map(),quiet:new Map(),meals:new Map(),homeDay:0};
onWorld(()=>{AMBV.list.length=0;AMBV.t=0;AMBV.bt=null;AMBV.homes.clear();AMBV.quiet.clear();AMBV.meals.clear();AMBV.homeDay=0});
// (its own PRNG, never Math.random: seeded once from the clock and where you stand)
function ambR(){if(!AMBV.q)AMBV.q=((Date.now()%2147483647)^Math.imul(Math.round(P.x)*73856093^Math.round(P.y)*19349663,1))>>>0||1;
  const q=AMBV.q=AMBV.q+0x6d2b79f5|0;let z=Math.imul(q^q>>>15,1|q);z=z+Math.imul(z^z>>>7,61|z)^z;return ((z^z>>>14)>>>0)/4294967296}
const ambIn=a=>a[0]+ambR()*(a[1]-a[0]);
// (a landing's share of its height left with u of its way left, 1 to 0: eased at both ends, a flare as it touches down)
const ambGlide=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)};
const ambInt=a=>Math.floor(a[0]+ambR()*(a[1]-a[0]+1));
// the weather at a point (where you are, unless given; world/tracks.js reads it at a print): the region's (world/weather.js Weather;
// WEATHER.on off, the old way: 'snow' in the frost, else 'clear'); the birds and the tracks read its like (rain, storm or snow)
function ambWeather(x=P.x,y=P.y){return Weather.at(x,y)}
// (what stands on a tile, for the life on the ground: 0 nothing, 1 a lot's field, 2 a building or a camp's ground: lots.js OCC)
function ambLot(tx,ty){const id=OCC?occAt(tx,ty):0;if(!id)return 0;const l=id>0&&LOT[id];if(!l)return 2;return tx>=l.x&&tx<l.x+l.n&&ty>=l.y&&ty<l.y+l.n?2:1}
// (water with land within r tiles: a shore, a lake, a river)
function ambShore(x,y,r){const tx=Math.floor(x/TILE),ty=Math.floor(y/TILE);if(tAt(tx,ty)!==T_WATER)return false;
  for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const a=tx+i,b=ty+j;if(a>=0&&b>=0&&a<MW&&b<MH&&tAt(a,b)!==T_WATER)return true}return false}
// Residents are derived from the world's seed and fixed patches, never the camera or the animation PRNG. Only nearby patches
// are materialized; forgetting one does not change its residents. Empty patches stay empty, including after a return visit.
const ambHash=(x,y,salt)=>hash(x,y,(WM.seedNum||0)+salt);
function ambCoast(x,y){const i=Math.floor(y/TILE)*MW+Math.floor(x/TILE);return terrAt(x,y)===T_WATER&&!(WM.feat[i]&2)&&!(WM.river[i]&3)}
function ambHabitat(k,x,y){const tx=Math.floor(x/TILE),ty=Math.floor(y/TILE);if(tx<1||ty<1||tx>=MW-1||ty>=MH-1)return false;
  const t=tAt(tx,ty),c=climAt(x,y),lot=ambLot(tx,ty),water=r=>nearTile(tx,ty,T_WATER,r);
  if(k==='flock'||k==='bat'||k==='owl')return t===T_FOREST&&c!=='desert';
  if(k==='peck')return (t===T_OPEN||t===T_FOREST)&&c!=='desert'&&c!=='swamp'&&lot<2;
  if(k==='hare')return t===T_OPEN&&(c==='grass'||c==='frost')&&lot<2;
  if(k==='squirrel')return t===T_FOREST&&c!=='desert'&&lot<2;
  if(k==='gull')return ambCoast(x,y)&&ambShore(x,y,AMBIENT.gull.shore);
  if(k==='duck'||k==='fish')return c!=='frost'&&ambShore(x,y,AMBIENT.fish.shore);
  if(k==='heron')return c!=='frost'&&c!=='desert'&&(t===T_OPEN||t===T_FOREST)&&lot<2&&water(1);
  if(k==='lizard')return c==='desert'&&(t===T_OPEN||t===T_HILL)&&lot<2;
  if(k==='vulture')return c==='desert'&&(t===T_OPEN||t===T_HILL)&&lot<2;
  if(k==='glow')return (c==='grass'&&t===T_FOREST||c==='swamp'&&passable(t)&&t!==T_ROAD)&&lot<2;
  if(k==='fly')return (c==='grass'||c==='swamp')&&t===T_OPEN&&lot<2;
  return false}
// A roost can be a tree or a roof; its feeding place must be close enough to fly to, not a random point beyond the view.
function ambRoost(x,y){const tx=Math.floor(x/TILE),ty=Math.floor(y/TILE);
  for(let r=0;r<=5;r++)for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++){
    if(Math.max(Math.abs(a),Math.abs(b))!==r)continue;const X=tx+a,Y=ty+b;if(X<1||Y<1||X>=MW-1||Y>=MH-1)continue;
    if(tAt(X,Y)===T_FOREST)return{x:(X+.5)*TILE,y:(Y+.5)*TILE,alt:14};
    const id=OCC&&occAt(X,Y),l=id>0&&LOT[id];if(l&&X>=l.x&&X<l.x+l.n&&Y>=l.y&&Y<l.y+l.n)return{x:(l.x+l.n/2)*TILE,y:(l.y+l.n/2)*TILE,alt:12};
  }return null}
function ambFeeding(x,y){const tx=Math.floor(x/TILE),ty=Math.floor(y/TILE);
  for(let r=1;r<=5;r++)for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++)if(Math.max(Math.abs(a),Math.abs(b))===r){const X=(tx+a+.5)*TILE,Y=(ty+b+.5)*TILE;
    if(terrAt(X,Y)===T_OPEN&&ambHabitat('peck',X,Y))return{x:X,y:Y,alt:0}}
  return null}
function ambHomes(cx,cy){const S=AMBV,H=AMBIENT.homes,key=cx+':'+cy;let list=S.homes.get(key);if(list)return list;list=[];
  for(let n=0;n<AMB_KINDS.length;n++){const k=AMB_KINDS[n];if(k==='crow')continue;
    const salt=101+n*37;if(ambHash(cx,cy,salt)>H.chance)continue;
    for(let j=0;j<H.tries;j++){const tx=cx*H.tiles+Math.floor(ambHash(cx,cy,salt+1+j*2)*H.tiles),ty=cy*H.tiles+Math.floor(ambHash(cx,cy,salt+2+j*2)*H.tiles),x=(tx+.5)*TILE,y=(ty+.5)*TILE;
      if(!ambHabitat(k,x,y))continue;
      if((landHold(x,y)||nearTile(tx,ty,T_ROAD,1))&&ambHash(cx,cy,salt+300)>AMBIENT.tame)break;
      const roost=k==='peck'||k==='flock'?ambRoost(x,y):null,feed=k==='flock'?ambFeeding(x,y):null;
      if(k==='flock'&&!feed)continue;
      list.push({key:key+':'+k,k,x,y,roost,feed,species:k==='peck'||k==='flock'?(climAt(x,y)==='frost'?'raven':terrAt(x,y)===T_FOREST?'pigeon':'sparrow'):null});break;
    }
  }
  S.homes.set(key,list);if(S.homes.size>H.cache)S.homes.delete(S.homes.keys().next().value);return list}
function ambHomeView(cam,V){const d=AMBIENT.homes.tiles*TILE,S=yourSight(V),r=S.rm+TILE,out=[];// (round your sight: every man's, fog.js Sight)
  for(let cy=Math.max(0,Math.floor((S.y0-r)/d));cy<=Math.min(Math.ceil(MH*TILE/d)-1,Math.floor((S.y1+r)/d));cy++)
    for(let cx=Math.max(0,Math.floor((S.x0-r)/d));cx<=Math.min(Math.ceil(MW*TILE/d)-1,Math.floor((S.x1+r)/d));cx++)out.push(...ambHomes(cx,cy));
  return out}
function ambQuiet(e){if(!e.hk)return;AMBV.quiet.delete(e.hk);AMBV.quiet.set(e.hk,Clock.hours()+AMBIENT.homes.quiet);
  if(AMBV.quiet.size>AMBIENT.homes.memories)AMBV.quiet.delete(AMBV.quiet.keys().next().value)}
function ambRemains(p){if(!AMBIENT.on||!p||!Number.isFinite(p.x)||!Number.isFinite(p.y)||p.x<0||p.y<0||p.x>=MW*TILE||p.y>=MH*TILE)return;
  const key='m'+Math.floor(p.x/TILE)+':'+Math.floor(p.y/TILE);AMBV.meals.delete(key);AMBV.meals.set(key,{x:p.x,y:p.y,until:Clock.hours()+24*AMBIENT.homes.remains,...Carrion.plan()});// (its carrion birds: gfx/carrion.js)
  if(AMBV.meals.size>AMBIENT.homes.memories)AMBV.meals.delete(AMBV.meals.keys().next().value)}
worldOn('fight:ended',d=>ambRemains(d.fight));
worldOn('battle:ended',d=>{if(d.how==='won'||d.how==='lost')ambRemains(d.enc&&d.enc.ref||P)});
function ambMemory(){const h=Clock.hours();for(const [key,until] of AMBV.quiet)if(h>=until)AMBV.quiet.delete(key);
  for(const [key,p] of AMBV.meals)if(h>=p.until)AMBV.meals.delete(key);
  if(AMBV.homeDay!==Clock.day){AMBV.homes.clear();AMBV.homeDay=Clock.day}}
// A resident's feet stay on its habitat. Never send a hare through a river, a squirrel through a house or a duck ashore.
function ambMove(e,dx,dy){const x=e.x+dx,y=e.y+dy,k=e.k;
  if(!ambHabitat(k,x,y)||!ambHabitat(k,e.x+dx,e.y)||!ambHabitat(k,e.x,e.y+dy))return false;e.x=x;e.y=y;return true}
function ambPlace(e,h){e.hk=h.key;e.home=h;e.species=h.species;
  if(e.k==='flock'&&h.feed&&h.roost){const back=Clock.part()==='Dusk',a=back?h.feed:h.roost,b=back?h.roost:h.feed,v=Math.hypot(e.vx,e.vy);
    e.x=a.x;e.y=a.y;e.alt=a.alt;e.h=Math.atan2(b.y-a.y,b.x-a.x);e.route=b;e.v=v;e.life=Math.hypot(b.x-a.x,b.y-a.y)/v+4;
    for(let i=0;i<e.m.length;i++){const r=Math.ceil(i/2),side=i%2?1:-1;e.m[i].back=r*5;e.m[i].side=side*r*3;e.m[i].dx=-Math.cos(e.h)*r*5-Math.sin(e.h)*side*r*3;e.m[i].dy=-Math.sin(e.h)*r*5+Math.cos(e.h)*side*r*3}}
  return e}
// Bird shadows change sides as the sun crosses the sky; their ground point remains independent of the drawn altitude.
function ambShadow(alt){const f=Math.max(0,Math.min(1,Clock.frac/NIGHT_AT));return[alt*(.45-.9*f),alt*(.1+.12*Math.abs(.5-f))]}

// may one of kind k be born at (x, y) now: in your sight, on its ground, at its hours, in its weather
// (water as painted, clear px round a point: a water tile's corner by the shore is painted land (the owner, 2026-11-29: "I saw fish on the
//  land with water effect"; its leap and rings were placed by the tile alone))
function ambClearWater(x,y,r){return drawnOpen(x,y)&&drawnOpen(x-r,y)&&drawnOpen(x+r,y)&&drawnOpen(x,y-r)&&drawnOpen(x,y+r)}
function ambientCan(k,x,y){
  if(!inSight(x,y))return false;
  const tx=Math.floor(x/TILE),ty=Math.floor(y/TILE),t=tAt(tx,ty),c=climAt(x,y),w=WEATHER.kinds[ambWeather()].like,d=darkness(),near=f=>yourSight().sees(x,y,f);
  if(k==='flock')return d<.35;
  if(k==='peck')return d<.35&&w!=='storm'&&ambHabitat(k,x,y)&&(t!==T_FOREST||near(AMBIENT.squirrel.near));
  if(k==='crow')return d<.6;
  if(k==='gull')return d<.35&&ambHabitat(k,x,y);
  if(k==='fly')return d<.1&&w==='clear'&&(c==='grass'||c==='swamp')&&t===T_OPEN&&ambLot(tx,ty)<2;
  if(k==='glow')return d>.55&&w==='clear'&&(c==='grass'||c==='swamp')&&(t===T_FOREST?near(AMBIENT.glow.near):c==='swamp'&&t!==T_WATER&&t!==T_MOUNT);
  if(k==='fish')return c!=='frost'&&ambShore(x,y,AMBIENT.fish.shore)&&ambClearWater(x,y,AMBIENT.fish.clear);
  if(k==='hare')return d<.6&&ambHabitat(k,x,y);
  if(k==='squirrel')return d<.4&&t===T_FOREST&&c!=='desert'&&near(AMBIENT.squirrel.near);
  if(k==='bat')return (timeOfDay()==='Dusk'||timeOfDay()==='Night')&&w==='clear'&&ambHabitat(k,x,y);
  if(k==='owl')return d>.55&&ambHabitat(k,x,y);
  if(k==='heron'||k==='duck')return d<.6&&w!=='storm'&&ambHabitat(k,x,y);
  if(k==='lizard'||k==='vulture')return d<.35&&w==='clear'&&ambHabitat(k,x,y);
  return false}
// (how many of kind k, × its numbers and its rate: birds fewer in foul weather, all fewer with reducedMotion)
// (the shared tame factor: fixed homes use a seeded check, so a quiet patch cannot be rerolled by moving the camera)
const ambWild=(x,y)=>{const tx=Math.floor(x/TILE),ty=Math.floor(y/TILE);return !(landHold(x,y)||nearTile(tx,ty,T_ROAD,1))||ambR()<AMBIENT.tame};
function ambMul(k){const w=WEATHER.kinds[ambWeather()].like;let m=(reducedMotion()?AMBIENT.calm:1)*AMBIENT.density*(AMBIENT.hours[timeOfDay()]||1);if(AMB_BIRDS[k])m*=w==='storm'?AMBIENT.storm:w==='rain'?AMBIENT.rain:w==='snow'?AMBIENT.snow:1;return m}
// (whoever is about in the box, to scatter from)
function ambFigures(x0,y0,x1,y1){const out=[],add=o=>{if(o&&o.x>=x0&&o.x<=x1&&o.y>=y0&&o.y<=y1)out.push(o)};
  if(!P.stay)add(P);for(const o of W.parties)if(!o.dead&&!o.inside)add(o);for(const f of W.folk||[])if(f.st!=='in'&&f.st!=='town')add(f);
  for(const L of [W.caravans,W.refugees,W.monsters])for(const o of L||[])add(o);for(const e of roadList())if(!e.trace&&!e.gone)add(e);return out}
const ambNear=(F,x,y)=>{let b=null,bd=1e9;for(const o of F){const d=Math.hypot(o.x-x,o.y-y);if(d<bd){bd=d;b=o}}return [b,bd]};
// (the crows' places in view: a trace on the road (a body, a burnt wagon), ruins you know, an army on the march: [key, x, y]; none
// over a fight nor its fallen: the carrion birds come to those in their own time, gfx/carrion.js)
function ambAnchors(){const out=[];
  for(const e of roadList())if(e.trace&&!e.gone)out.push(['r'+e.i,e.x,e.y]);
  for(const s of W.sites)if(s.type==='ruins'&&s.seen)out.push(['s'+s.i,s.x,s.y]);
  for(const p of [P,...W.parties])if(!p.dead&&!p.inside&&!p.gone&&(p.tx!=null||p.state==='march'||p.order==='follow')){
    let n=0;for(const k in p.tc||{})n+=p.tc[k];if(n>=AMBIENT.homes.army)out.push(['a'+(p===P?'player':p.uid||p.name||p.id),p.x,p.y])}
  return out}
// a new one of kind k at (x, y) (its ground point: a flock's middle on its way over), each with its own fields
function ambSpawn(k,x,y){
  const A=AMBIENT[k],s=reducedMotion()?AMBIENT.slow:1,e={k,x,y,t:0,ph:ambR()*6.283,alt:0,m:null};
  if(k==='flock'){let ux=Math.cos(e.ph),uy=Math.sin(e.ph)*.7;const l=Math.hypot(ux,uy);ux/=l;uy/=l;const v=ambIn(A.speed)*s,D=vis()+AMBIENT.margin+24;
    Object.assign(e,{x:x-ux*D,y:y-uy*D,vx:ux*v,vy:uy*v,life:2*D/v,alt:ambIn(A.alt),m:[]});
    // (a loose V behind the first: each a little off its place, out of time with the next)
    for(let i=0,n=ambInt(A.n);i<n;i++){const r=Math.ceil(i/2),sd=i%2?1:-1,b=r*(4+ambR()*2),c=sd*r*(2.5+ambR()*2);e.m.push({dx:-ux*b-uy*c,dy:-uy*b+ux*c,ph:ambR()*6.283,da:(ambR()-.5)*8})}}
  else if(k==='peck'){e.life=ambIn(A.life);e.st='peck';e.m=[];for(let i=0,n=ambInt(A.n);i<n;i++)e.m.push({dx:Math.round((ambR()-.5)*12),dy:Math.round((ambR()-.5)*5),ph:ambR()*6.283,f:ambR()<.5?0:1})}
  else if(k==='crow'){e.m=[];const n=ambInt(A.n),dir=ambR()<.5?1:-1;for(let i=0;i<n;i++)e.m.push({r:ambIn(A.r),a:i*6.283/n+ambR()*.8,ph:ambR()*6.283,alt:ambIn(A.alt),w:A.spin*s*dir*(.8+ambR()*.4)})}
  else if(AMB_GLIDE[k])Object.assign(e,{cx:x,cy:y,h:e.ph,v:ambIn(A.speed)*s,alt:ambIn(A.alt),life:ambIn(A.life)});
  else if(k==='fly')Object.assign(e,{h:e.ph,v:ambIn(A.speed)*s,life:ambIn(A.life),col:AMB_PAL.fly[Math.floor(ambR()*AMB_PAL.fly.length)]});
  else if(k==='glow')Object.assign(e,{life:ambIn(A.life),z:2+ambR()*7});
  else if(k==='fish')e.life=A.life;
  else if(k==='hare')Object.assign(e,{life:ambIn(A.life),st:'sit',dir:ambR()<.5?1:-1,hop:1+ambR()*2,white:climAt(x,y)==='frost'?1:0});
  else if(k==='squirrel')Object.assign(e,{st:'sit',wait:ambIn(A.wait),dir:ambR()<.5?1:-1,dd:10+ambR()*6});
  else if(k==='duck'){Object.assign(e,{st:'swim',dir:ambR()<.5?1:-1,h:e.ph,v:ambIn(A.speed)*s,life:ambIn(A.life),turn:ambIn(A.turn),m:[]});
    for(let i=0,n=ambInt(A.n);i<n;i++)e.m.push({dx:i?Math.round((ambR()-.5)*14):0,dy:i?Math.round((ambR()-.5)*6):0,ph:ambR()*6.283});
    // (its home's tile is water, but the water drawn on it may lie a little off: onto the nearest drawn water, else resting on the bank)
    if(!drawnOpen(x,y)){let w=null;for(let r=2;r<=16&&!w;r+=2)for(let a=0;a<8&&!w;a++){const X=x+Math.cos(a*.785)*r,Y=y+Math.sin(a*.785)*r*.7;if(ambDuckWet(X,Y))w={x:X,y:Y}}
      if(w){e.x=w.x;e.y=w.y}else Object.assign(e,{st:'rest',wp:{x,y}})}}
  else if(k==='heron'||k==='lizard')Object.assign(e,{st:'sit',dir:ambR()<.5?1:-1,h:e.ph,v:ambIn(A.speed)*s,life:ambIn(A.life),run:0});
  // (a heron often out in the shallows by its bank, wading: on drawn water within 10 px no deeper than WATER's second band)
  if(k==='heron'&&ambR()<.5)for(let r=2;r<=10;r+=2){let hit=false;for(let a=0;a<8&&!hit;a++){const X=x+Math.cos(a*.785+e.ph)*r,Y=y+Math.sin(a*.785+e.ph)*r*.7;if(drawnOpen(X,Y)&&depthBand(drawnDepth(X,Y))<=2){e.x=X;e.y=Y;hit=true}}if(hit)break}
  return e}
// (the birds pecking, up and away from (fx, fy): each its own way, a little apart)
function ambScatter(e,fx,fy){ambQuiet(e);const A=AMBIENT.peck,s=reducedMotion()?AMBIENT.slow:1,a0=Math.atan2(e.y-fy,e.x-fx);e.st='fly';e.ft=e.t;
  for(const m of e.m){const a=a0+(ambR()-.5)*1.6,v=ambIn(A.speed)*s;Object.assign(m,{x:e.x+m.dx,y:e.y+m.dy,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.6,alt:0})}}
// one step of e, dt s: false once it is gone. F: who is about; inV(x, y): in the view and its margin
function ambStep(e,dt,F,inV){
  const A=AMBIENT[e.k],s=reducedMotion()?AMBIENT.slow:1;
  if(e.k==='flock'){
    if(e.route){const d=Math.hypot(e.route.x-e.x,e.route.y-e.y),a=Math.atan2(e.route.y-e.y,e.route.x-e.x)+(d>30?Math.sin(e.t*.9+e.ph)*.2:0),turn=Math.atan2(Math.sin(a-e.h),Math.cos(a-e.h));
      e.h+=Math.sign(turn)*Math.min(Math.abs(turn),AMBIENT.homes.turn*dt);const step=Math.min(d,e.v*dt);e.x+=Math.cos(e.h)*step;e.y+=Math.sin(e.h)*step;
      /* its way down (the owner, 2026-11-29: "birds etc when droping to the ground it not sync, the position shift a lot"): its height
         was eased by the clock, not by how far it had to go, so it reached its place still in the air and sank straight down there, or
         skimmed the ground to it; then every bird leapt from its place in the flock to a pecking place drawn afresh. Now within
         AMBIENT.land.glide px it comes down by the way left (ambGlide), and land.split px out each bird flies on to its own place on
         the ground from where it is in the flock (the pecking birds' landing, below) */
      const LD=AMBIENT.land;if(d>=LD.glide){e.ga=null;e.alt+=(AMBIENT.flock.alt[0]-e.alt)*Math.min(1,dt*3)}else{if(e.ga==null)e.ga=e.alt;e.alt=e.route.alt+(e.ga-e.route.alt)*ambGlide(d/LD.glide)}
      if(d<=(e.route.alt?2:LD.split)){const h=e.home,hk=e.hk,species=e.species,R=e.route,was=e.m.map(m=>[e.x-Math.cos(e.h)*m.back-Math.sin(e.h)*m.side,e.y-Math.sin(e.h)*m.back+Math.cos(e.h)*m.side,e.alt+m.da]),p=ambSpawn('peck',R.x,R.y),high=R.alt;
        Object.assign(e,p,{home:h,hk,species,alt:high});if(high){e.st='perch';e.perched=0}else{e.st='land';e.lx=R.x;e.ly=R.y;e.m.length=Math.min(e.m.length,was.length);while(e.m.length<was.length)e.m.push({dx:Math.round((ambR()-.5)*12),dy:Math.round((ambR()-.5)*5),ph:ambR()*6.283,f:ambR()<.5?0:1});/* (as many as flew in) */
          e.m.forEach((m,i)=>{const w=was[i];m.x=w[0];m.y=w[1];m.alt=Math.max(0,w[2])})}return true}return e.t<e.life}
    e.x+=e.vx*dt;e.y+=e.vy*dt;return e.t<e.life}
  if(e.k==='peck'&&e.home&&e.st==='peck'&&darkness()>=.35){
    if(e.home.roost){ambScatter(e,e.x+1,e.y);e.roost=e.home.roost}else return false;
  }
  if(e.k==='peck'){
    if(e.st==='perch'){e.perched+=dt;if(e.perched<A.perch)return true;
      // (with no one by its feeding place, down to it again, back times at most: flushed, then settled)
      if(e.home&&(e.backs||0)<A.back&&inV(e.home.x,e.home.y)&&ambNear(F,e.home.x,e.home.y)[1]>A.scare*1.6){e.backs=(e.backs||0)+1;e.st='land';e.roost=null;for(const m of e.m){m.x=e.x;m.y=e.y;m.alt=e.alt}return true}
      return false}
    // (down to their places (lx, ly: a flock's, else their home's): each bird's height by the way it has left, so it touches down as it
    //  arrives, never sinking on the spot nor skimming the ground to it)
    if(e.st==='land'){let any=false;const hx=e.lx??e.home.x,hy=e.ly??e.home.y;for(const m of e.m){const tx=hx+m.dx,ty=hy+m.dy,d=Math.hypot(tx-m.x,ty-m.y),st=Math.min(d,A.speed[0]*s*dt*(d<8?.6:1));
        if(m.d0==null){m.d0=Math.max(1,d);m.a0=m.alt}if(d>1){m.x+=(tx-m.x)/d*st;m.y+=(ty-m.y)/d*st;any=true;m.alt=m.a0*ambGlide(Math.hypot(tx-m.x,ty-m.y)/m.d0)}else m.alt=0}
      if(!any){for(const m of e.m)m.d0=null;e.x=hx;e.y=hy;e.lx=e.ly=null;e.alt=0;e.st='peck';e.life=e.t+ambIn(A.life)}return true}
    if(e.st==='peck'){const [o,d]=ambNear(F,e.x,e.y);if(d<A.scare)ambScatter(e,o.x,o.y);else if(e.t>e.life)ambScatter(e,e.x+ambR()-.5,e.y+ambR()-.5);return inV(e.x,e.y)}
    let any=false;for(const m of e.m){
      if(e.roost){const d=Math.hypot(e.roost.x-m.x,e.roost.y-m.y),step=Math.min(d,A.speed[0]*s*dt);if(d>2){m.x+=(e.roost.x-m.x)/d*step;m.y+=(e.roost.y-m.y)/d*step;any=true}m.alt+=(e.roost.alt-m.alt)*Math.min(1,dt*4)}
      else{m.x+=m.vx*dt;m.y+=m.vy*dt;m.alt=Math.min(A.top,m.alt+A.rise*s*dt);if(inV(m.x,m.y))any=true}}
    if(!any&&e.roost){e.x=e.roost.x;e.y=e.roost.y;e.alt=e.roost.alt;e.st='perch';e.perched=0;return true}return any&&e.t-e.ft<6}
  if(e.k==='crow')return true;
  if(AMB_GLIDE[e.k]){if(e.home&&!ambientCan(e.k,e.home.x,e.home.y))return false;e.h+=Math.sin(e.t*.6+e.ph)*.5*dt;
    if(e.t<e.life&&Math.hypot(e.x-e.cx,e.y-e.cy)>A.range){let dh=Math.atan2(e.cy-e.y,e.cx-e.x)-e.h;dh=Math.atan2(Math.sin(dh),Math.cos(dh));e.h+=Math.sign(dh)*Math.min(Math.abs(dh),1.2*dt)}
    e.x+=Math.cos(e.h)*e.v*dt;e.y+=Math.sin(e.h)*e.v*.7*dt;return e.t<e.life||inV(e.x,e.y)}
  if(e.k==='fly'){e.h+=Math.sin(e.t*2.3+e.ph)*2.4*dt;e.x+=Math.cos(e.h)*e.v*dt;e.y+=Math.sin(e.h)*e.v*.6*dt;return e.t<e.life}
  if(e.k==='glow'){e.x+=Math.sin(e.t*.8+e.ph)*5*dt;e.y+=Math.cos(e.t*.6+e.ph*1.7)*3*dt;return e.t<e.life}
  if(e.k==='fish')return e.t<e.life;
  if(e.k==='hare'){
    if(e.st==='sit'){const [o,d]=ambNear(F,e.x,e.y),scared=d<A.scare;
      if(scared||e.t>e.life){if(scared)ambQuiet(e);const a=scared?Math.atan2(e.y-o.y,e.x-o.x)+(ambR()-.5)*.8:ambR()*6.283;Object.assign(e,{st:'bolt',v:ambIn(A.speed)*s*(scared?1:.45),vx:Math.cos(a),vy:Math.sin(a)*.6,run:0,dir:Math.cos(a)<0?-1:1});return true}
      // (sitting: a short hop now and then, this way or that)
      if(e.t>e.hop){e.hx=e.t;e.hop=e.t+1.5+ambR()*3;e.dir=ambR()<.5?-1:1}if(e.hx!=null&&e.t-e.hx<.25&&!ambMove(e,e.dir*14*s*dt,0))e.dir=-e.dir;return inV(e.x,e.y)}
    if(!ambMove(e,e.vx*e.v*dt,e.vy*e.v*dt)){const a=Math.atan2(e.vy,e.vx);for(const turn of [.6,-.6,1.2,-1.2,1.57,-1.57]){const vx=Math.cos(a+turn),vy=Math.sin(a+turn)*.6;if(ambMove(e,vx*e.v*dt,vy*e.v*dt)){e.vx=vx;e.vy=vy;e.dir=vx<0?-1:1;break}}}e.run+=e.v*dt;return e.run<90&&inV(e.x,e.y)}
  if(e.k==='squirrel'){
    if(e.st==='sit'){const [o,d]=ambNear(F,e.x,e.y);if(d<A.scare){ambQuiet(e);Object.assign(e,{st:'dart',dir:e.x>=o.x?1:-1,v:ambIn(A.speed)*s,run:0})}else if(e.t>e.wait)Object.assign(e,{st:'dart',v:ambIn(A.speed)*s,run:0});return true}
    if(!ambMove(e,e.dir*e.v*dt,-e.v*.25*dt))e.dir=-e.dir;e.run+=e.v*dt;return e.run<e.dd}
  if(e.k==='duck')return ambDuck(e,dt,F,inV);
  if(e.k==='heron'||e.k==='lizard'){
    const [o,d]=ambNear(F,e.x,e.y),scared=d<A.scare;if(scared&&e.st==='sit'){ambQuiet(e);e.st='flee';e.ft=e.t;e.h=Math.atan2(e.y-o.y,e.x-o.x)}
    if(e.k==='heron'&&e.st==='flee'){e.x+=Math.cos(e.h)*e.v*dt;e.y+=Math.sin(e.h)*e.v*dt;e.alt=Math.min(28,e.alt+16*s*dt);return e.t-e.ft<4&&inV(e.x,e.y)}
    if(e.st==='flee'){const v=e.v*(scared?2:1);e.h+=Math.sin(e.t+e.ph)*dt*.5;if(!ambMove(e,Math.cos(e.h)*v*dt,Math.sin(e.h)*v*.6*dt))e.h+=Math.PI;e.dir=Math.cos(e.h)<0?-1:1}
    return e.t<e.life&&(!e.home||ambientCan(e.k,e.x,e.y))&&inV(e.x,e.y)}

  return false}
// (a duck's water is the drawn water of its habitat; its bank the dry land drawn by it (on a water tile too, where the drawn bank
//  reaches over it: the owner's screenshot), never a road, a building or a yard)
const ambDuckWet=(x,y)=>drawnOpen(x,y)&&ambHabitat('duck',x,y);
function ambDuckLand(x,y){const tx=Math.floor(x/TILE),ty=Math.floor(y/TILE);if(tx<1||ty<1||tx>=MW-1||ty>=MH-1||drawnOpen(x,y))return false;const t=tAt(tx,ty);
  return (t===T_WATER||passable(t)&&t!==T_ROAD&&nearTile(tx,ty,T_WATER,1))&&ambLot(tx,ty)<2}
// (a dry spot by the water within r px, the bank it waddles up onto: on rings out from it, one with drawn water just behind it)
function ambBank(e,r){for(let d=6;d<=r;d+=4)for(let a=0;a<12;a++){const an=a/12*6.283+e.ph,c=Math.cos(an),sn=Math.sin(an),x=e.x+c*d,y=e.y+sn*d*.7;
    if(ambDuckLand(x,y)&&drawnOpen(x-c*5,y-sn*3.5))return{x,y}}return null}
/* a duck's moment (AMBIENT.duck): swimming about on the drawn water (it turns back at its edge); on a new turn, now and then, it
   waddles ashore onto the bank and rests there, then back into the water where it left it; anyone near, or its time up, and it
   flies, coming down on the water again settle px on (not at its time's end: then it flies off) */
function ambDuck(e,dt,F,inV){const A=AMBIENT.duck,s=reducedMotion()?AMBIENT.slow:1,[o,d]=ambNear(F,e.x,e.y);
  if(e.st!=='fly'&&(d<A.scare||e.t>e.life)){if(d<A.scare)ambQuiet(e);const a0=d<A.scare?Math.atan2(e.y-o.y,e.x-o.x)+(ambR()-.5)*.6:ambR()*6.283;
    Object.assign(e,{st:'fly',ft:e.t,fv:ambIn(A.fly.speed)*s,h:a0,far:e.t>e.life?1e9:ambIn(A.fly.settle),flown:0,from:{x:e.x,y:e.y},dir:Math.cos(a0)<0?-1:1})}
  if(e.st==='fly'){const Y=A.fly;e.x+=Math.cos(e.h)*e.fv*dt;e.y+=Math.sin(e.h)*e.fv*.6*dt;e.flown+=e.fv*dt;
    // (flown its settle px and over no water: it wheels back toward the water it left, to come down on it)
    if(e.flown>=e.far&&e.far<1e9&&!ambDuckWet(e.x,e.y)){let dh=Math.atan2(e.from.y-e.y,e.from.x-e.x)-e.h;dh=Math.atan2(Math.sin(dh),Math.cos(dh));e.h+=Math.sign(dh)*Math.min(Math.abs(dh),Y.turn*dt);e.dir=Math.cos(e.h)<0?-1:1}
    if(e.flown<e.far||!ambDuckWet(e.x,e.y))e.alt=Math.min(Y.top,e.alt+Y.rise*s*dt);
    else{e.alt=Math.max(0,e.alt-Y.rise*s*dt);if(!e.alt){e.st='swim';e.turn=e.t+ambIn(A.turn)}}
    return inV(e.x,e.y)&&e.t-e.ft<(e.far<1e9?40:14)}
  if(e.t>e.turn){e.turn=e.t+ambIn(A.turn);
    if(e.st==='swim'&&ambR()<A.ashore){const b=ambBank(e,A.bank);if(b){e.st='ashore';e.to=b;e.wp={x:e.x,y:e.y}}}
    else if(e.st==='rest')e.st='back';
    else if(e.st==='swim')e.h=ambR()*6.283}
  if(e.st==='swim'){e.h+=Math.sin(e.t+e.ph)*dt*.5;const dx=Math.cos(e.h)*e.v*dt,dy=Math.sin(e.h)*e.v*.6*dt;if(ambDuckWet(e.x+dx,e.y+dy)){e.x+=dx;e.y+=dy}else e.h+=Math.PI*.6+ambR();e.dir=Math.cos(e.h)<0?-1:1}
  else if(e.st==='ashore'||e.st==='back'){const to=e.st==='ashore'?e.to:e.wp,tx=to.x-e.x,ty=to.y-e.y,dl=Math.hypot(tx,ty),st=Math.min(dl,A.walk*s*dt);
    if(dl>.5){e.x+=tx/dl*st;e.y+=ty/dl*st;if(Math.abs(tx)>.2)e.dir=tx<0?-1:1}else if(e.st==='ashore'){e.st='rest';e.turn=e.t+ambIn(A.rest)}else e.st='swim'}
  return inV(e.x,e.y)&&(!e.home||e.st!=='swim'||ambientCan(e.k,e.x,e.y))}
/* a creature's facing as drawn (fd): its own the moment it turns, but not sooner than AMBIENT.face s after its last turn (a duck's
   wobbling way, a hare's hop, a lizard's dart never flicker it left and right); a duck mate's swimming or standing held AMBIENT.duck.wet s
   where the drawn water disagrees with what the duck does (swim: swimming; ashore, at once as it agrees: a mate at a ragged bank never
   flickers in and out of the water) */
function ambFace(e){if(e.fd==null){e.fd=e.dir;e.ft=e.t;return}if(e.fd===e.dir)return;if(e.t-e.ft>=AMBIENT.face){e.fd=e.dir;e.ft=e.t}}
const ambDir=e=>e.fd??e.dir;
function ambWet(m,w,t,swim){if(m.wet===undefined||m.wet===w||w===swim){m.wet=w;m.wn=undefined;return w}if(m.wn!==w){m.wn=w;m.wt=t}if(t-m.wt>=AMBIENT.duck.wet){m.wet=w;m.wn=undefined}return m.wet}
/* each frame of the map (render.js drawWorld, while the frame's list is made): every one stepped on real time, the gone let go,
   new ones born, and those on the ground put on the list by their feet (ents: drawn with everyone, behind what stands in front:
   depth.js worldOverdraw; nf: nothing over them fades for them). V: your sight */
function ambientWorld(ents,cam,V){
  const S=AMBV,L=S.list;if(!AMBIENT.on){L.length=0;S.t=0;return}
  const now=performance.now()/1000,dt=S.t?Math.min(.1,Math.max(0,now-S.t)):0;S.t=now;
  ambMemory();const homes=ambHomeView(cam,V);
  const g=AMBIENT.margin,x0=cam.x-g,y0=cam.y-g,x1=cam.x+VW+g,y1=cam.y+VH+g,inV=(x,y)=>x>=x0&&x<=x1&&y>=y0&&y<=y1,F=ambFigures(x0,y0,x1,y1),n={},anc=new Map();
  for(const a of ambAnchors())if(inV(a[1],a[2])&&inSight(a[1],a[2]))anc.set(a[0],a);
  for(let i=L.length-1;i>=0;i--){const e=L[i];e.t+=dt;let keep=ambStep(e,dt,F,inV);
    // (crows stay while their place is there to see; then they fade over a second)
    if(e.k==='crow'){const a=anc.get(e.ak);if(a){e.x=a[1];e.y=a[2];e.go=0}else e.go=(e.go||0)+dt;keep=e.go<1}
    if(!keep||e.home&&!inV(e.x,e.y)&&e.k!=='flock'){L.splice(i,1);continue}ambFace(e);n[e.k]=(n[e.k]||0)+1}
  for(const k of AMB_KINDS){const A=AMBIENT[k],mul=ambMul(k);if((n[k]||0)>=Math.max(1,Math.round(A.max*mul))||!(ambR()<dt/A.every*mul))continue;
    if(k==='crow'){const have=new Set(L.filter(e=>e.k==='crow').map(e=>e.ak)),a=[...anc.values()].find(a=>!have.has(a[0]));if(a&&ambientCan(k,a[1],a[2]))L.push(Object.assign(ambSpawn(k,a[1],a[2]),{ak:a[0],species:climAt(a[1],a[2])==='desert'?'vulture':climAt(a[1],a[2])==='frost'?'raven':'crow'}));continue}
    const have=new Set(L.map(e=>e.hk));const candidates=homes.filter(h=>h.k===k&&!have.has(h.key)&&!S.quiet.has(h.key)&&inV(h.x,h.y)&&ambientCan(k,h.x,h.y)&&!(A.scare&&ambNear(F,h.x,h.y)[1]<A.scare*1.6));
    if(candidates.length){const h=candidates[Math.floor(ambR()*candidates.length)];L.push(ambPlace(ambSpawn(k,h.x,h.y),h))}}
  // (a fish's leap and splash: among the figures by its water's line, so a pier, a moored boat or a house before it covers it; the owner,
  // 2026-11-14: "the drawing layer between fish animation is not valid", it was drawn flat over all that stands)
  for(const e of L)if(e.k==='fish')ents.push({x:e.x,y:e.y,nf:1,f:()=>{ctx.save();ambFish(e,cam);ctx.restore()}});
  Carrion.step(dt,F,inV);Carrion.ground(ents,cam);// (the carrion birds at the fallen: gfx/carrion.js)
  for(const e of L)if(AMB_GROUND[e.k]&&!(e.k==='peck'&&e.st!=='peck'&&e.st!=='perch')&&!(e.k==='heron'&&e.st==='flee')&&!(e.k==='duck'&&e.st==='fly'))ents.push({x:e.x,y:e.y,nf:1,f:()=>ambGround(e,cam)})}
// ---- the pictures: tiny, crisp, made once (rows of letters, each a colour; '.' clear), each also facing left. At the lab's scale:
// each px of them a fine px (drawn at ambK, WORLD_VIEW.build, of their size: ambPut), as big on the map as they were with twice the
// detail; a kind's lit (l) and shaded (d, s) letters a ramp of its colour (ambRamp)
let AMBS=null;
const AMB_PAL={fly:['#f4f0dc','#f0e08a','#c8dcf0','#f0c8d8'],fish:{body:'#c8d4dc',lit:'#eef4f8',dark:'#7c8c98'}};
const ambK=()=>WORLD_VIEW.build;
function ambPic(rows,pal){return mkc(rows[0].length,rows.length,g=>rows.forEach((r,y)=>{for(let x=0;x<r.length;x++){const c=pal[r[x]];if(c){g.fillStyle=c;g.fillRect(x,y,1,1)}}}))}
const ambFlip=s=>mkc(s.width,s.height,g=>{g.translate(s.width,0);g.scale(-1,1);g.drawImage(s,0,0)});
// (a palette's lit and shaded letters from its colour x: l lit, d dark; t its wingtips unless given)
const ambRamp=(x,t,lit=1.22)=>({x,l:PX.shade(x,lit),d:PX.shade(x,.7),t:t||PX.shade(x,.82)});
// (s drawn with its foot's middle at (x, y), at the lab's scale)
function ambPut(s,x,y){const k=ambK();ctx.drawImage(s,x-(s.width>>1)*k,y-s.height*k,s.width*k,s.height*k)}
/* the creatures' looks, true to size (the owner, 2026-11-21: "Can you make it more realistic and scale correctly? ... sometime i see white
   bird turns into brown"): a picture's px is a fine px, half a game px, about 0.11 m beside a man of 16 (8 game px, 1.75 m); each
   creature at its real size against him, none under 4 px on its longest side (a sparrow's 0.15 m would be one px: four still reads as
   a bird; a butterfly, a firefly and a fish's leap aside). One species, one palette, in every state: perched or flying, swimming or
   walking, the same bird at the same size.
     air: each flyer seen from above, its head ahead (up), its wings out: span px across (its real span), chord its wing's depth at
   the root and tip at the tip (round: kept broad to near the tip, as an owl's or a heron's), fingers its split primaries (a crow's, a
   vulture's), tips its dark-tipped px (a gull's), lift px its tips rise and fall in a beat, bow px its glide's wings arch down (a
   heron's), bill/head/neck/body rows, tail its kind (dot, short, fan, wedge, square), legs rows trailing (a heron's); its wingbeat:
   seq its frames (0 up, 1 out, 2 down, 3 folded) changing rate a second, in bouts of bout s of which glide is spent on rest's frame
   (a vulture soars, a duck never stops, a sparrow bounds: flap, flap, folded).
     ground: each on the ground seen from the side, w x h px. real: its length and span (m), the px from them */
const AMB_LOOK={
  air:{
    sparrow:{real:[.15,.25],span:5,chord:1,tip:1,lift:1,head:1,body:1,tail:'dot',seq:[0,2],rate:14,bout:.7,glide:.4,rest:3},
    pigeon:{real:[.32,.65],span:7,chord:2,tip:1,lift:1,head:1,body:1,tail:'fan',seq:[0,1,2,1],rate:13,bout:2,glide:.25,rest:1},
    crow:{real:[.45,.9],span:9,chord:2,tip:1,fingers:1,lift:2,head:1,body:1,tail:'fan',seq:[0,1,2,1],rate:9,bout:2.2,glide:.2,rest:1},
    raven:{real:[.6,1.2],span:11,chord:2,tip:1,fingers:2,lift:2,head:1,body:2,tail:'wedge',seq:[0,1,2,1],rate:7,bout:3,glide:.4,rest:1},
    gull:{real:[.55,1.3],span:12,chord:1,tip:1,tips:2,lift:2,head:1,body:2,tail:'short',seq:[0,1,2,1],rate:7,bout:3,glide:.7,rest:1},
    owl:{real:[.4,.95],span:9,chord:3,tip:2,round:1,lift:1,head:2,body:1,tail:'short',seq:[0,1,2,1],rate:8,bout:2.5,glide:.45,rest:1},
    vulture:{real:[1,2.6],span:24,chord:3,tip:3,fingers:3,lift:3,head:1,body:3,tail:'square',seq:[0,1,2,1],rate:4,bout:7,glide:.9,rest:1},
    heron:{real:[.95,1.75],span:16,chord:3,tip:2,round:1,bow:1,lift:3,bill:1,head:1,body:2,tail:'short',legs:3,seq:[0,1,2,1],rate:6,bout:4,glide:.15,rest:1},
    duck:{real:[.58,.9],span:9,chord:2,tip:1,lift:2,bill:1,head:1,neck:1,body:2,tail:'short',speculum:1,seq:[0,2],rate:14,bout:1,glide:0,rest:1},
    bat:{real:[.08,.3],span:5,rate:9,bout:1,glide:0,rest:1}},
  ground:{sparrow:{real:[.15],w:4,h:3},pigeon:{real:[.32],w:4,h:4},raven:{real:[.6],w:6,h:4},heron:{real:[.95],w:7,h:9},duck:{real:[.58],w:6,h:5},
    hare:{real:[.6],w:6,h:4},squirrel:{real:[.45],w:4,h:4},lizard:{real:[.2],w:4,h:2}},
  // (each species' colours, shared by its every picture: body, wing, lit (a wing's leading edge, a pale back), tip (wingtips, tail),
  //  head, bill, legs, and its own: collar (a duck's white ring, a heron's neck), light (a hare's scut), crest, speculum (a duck's blue))
  pal:{sparrow:{body:'#8a6a48',wing:'#6e5236',lit:'#b09070',tip:'#4a3624',head:'#5c4430',bill:'#2e2418',legs:'#4a3a2a'},
    pigeon:{body:'#9ea0ac',wing:'#8a8c98',lit:'#c4c6ce',tip:'#4a4c58',head:'#5e6880',bill:'#3a3440',legs:'#c27464'},
    crow:{body:'#34363e',wing:'#2a2c34',lit:'#50545f',tip:'#1c1e24',head:'#26282e',bill:'#18191d',legs:'#25272c'},
    raven:{body:'#2c2e38',wing:'#24262e',lit:'#4a4e5e',tip:'#15171c',head:'#1c1e26',bill:'#121418',legs:'#202228'},
    gull:{body:'#f2f3ef',wing:'#a9b0b8',lit:'#d6dbe0',tip:'#222428',head:'#f8f9f6',bill:'#e0b030',legs:'#d8a050'},
    owl:{body:'#d8c49a',wing:'#b89668',lit:'#ecdcb8',tip:'#7a6040',head:'#e8dcc0',bill:'#5a4a32',legs:'#d8c49a'},
    vulture:{body:'#6a5646',wing:'#4e3e32',lit:'#8a7462',tip:'#2a2019',head:'#e6dcc8',bill:'#8a8478',legs:'#7a7066'},
    heron:{body:'#8a9ca0',wing:'#7c9094',lit:'#c4d0c9',tip:'#3e4c52',head:'#e4eae6',bill:'#d8b040',legs:'#8a7448',collar:'#c4d0c9',crest:'#1a1a1a'},
    duck:{body:'#a38258',wing:'#8c7656',lit:'#c4a880',tip:'#5a4a38',head:'#3f6e4c',bill:'#d8b040',legs:'#e08a2c',collar:'#eeeee6',speculum:'#3a5a9a'},
    bat:{body:'#3e2e46',wing:'#5d4668',lit:'#6e5878',tip:'#4a3854',head:'#3e2e46'},
    hare:{body:'#8c7054',lit:'#a88a6c',tip:'#3a2a20',head:'#7c624a',light:'#ece4d4',legs:'#6a523c'},
    snowhare:{body:'#e6eaf0',lit:'#f6f8fb',tip:'#2a2a30',head:'#dce2ea',light:'#ffffff',legs:'#b4bcc8'},
    squirrel:{body:'#a4562a',lit:'#c4703a',tip:'#dc9058',head:'#a4562a',light:'#d8a070',legs:'#6e381a'},
    lizard:{body:'#b0925b',lit:'#c8ac78',tip:'#9a794b',head:'#bfa270',legs:'#785d3a'}}};
// (a species' palette by letter: d body, x wing, l lit, t and f tip, h head, b bill, y legs, w collar or light, k crest, s speculum,
// e eye, r a waterline)
function ambLetters(P){return{d:P.body,x:P.wing||P.body,l:P.lit,t:P.tip,f:P.tip,h:P.head,b:P.bill,y:P.legs,w:P.collar||P.light||P.lit,k:P.crest||P.tip,s:P.speculum||P.wing,e:'#14100c',r:'rgba(220,235,240,.45)'}}
/* a flyer's pictures from above (AMB_LOOK.air o), as rows: [wings up, out, down, folded], all of one size, its body in the same place
   in each */
function ambFlyer(o){const W=o.span,bw=W%2?1:2,Lw=(W-bw)>>1,c0=Lw,wr=(o.bill||0)+(o.head||1)+(o.neck||0),frames=[],wide=o.head>1&&bw===1?1:0;
  const tail={dot:[],short:[bw],fan:[bw+2,bw+2],wedge:[bw+2,1],square:[bw+2,bw+2]}[o.tail||'dot'];
  for(let f=0;f<4;f++){const px=[],put=(x,y,c)=>px.push([x,y,c]);let y=0;
    for(let i=0;i<(o.bill||0);i++,y++)for(let b=0;b<bw;b++)put(c0+b,y,'b');
    for(let i=0;i<(o.head||1);i++,y++)for(let b=-wide;b<bw+wide;b++)put(c0+b,y,'h');
    for(let i=0;i<(o.neck||0);i++,y++)for(let b=0;b<bw;b++)put(c0+b,y,i===o.neck-1?'w':'h');
    for(let i=0;i<(o.body||1);i++,y++)for(let b=0;b<bw;b++)put(c0+b,y,'d');
    for(const n of tail){const x0=c0+((bw-n)>>1);for(let b=0;b<n;b++)put(x0+b,y,'t');y++}
    for(let i=0;i<(o.legs||0);i++,y++)for(let b=0;b<bw;b++)put(c0+b,y,'y');
    // (the wings, each half from the body out: its depth tapering root to tip, its leading edge by the frame; folded, a px a side)
    if(f===3)for(const sd of [-1,1])put(sd<0?c0-1:c0+bw,wr,'x');
    else for(let i=0;i<Lw;i++){const u=(i+1)/Lw,ch=Math.max(1,Math.round(o.round?(u<.7?o.chord:o.chord+(o.tip-o.chord)*(u-.7)/.3):o.chord+(o.tip-o.chord)*u)),
        y0=wr+(f===0?-Math.round(o.lift*u):f===2?Math.round(o.lift*u):Math.round((o.bow||0)*Math.sin(Math.PI*u))),fin=o.fingers&&i>=Lw-o.fingers,tp=o.tips&&i>=Lw-o.tips;
      for(let r=0;r<ch;r++){if(fin&&r%2)continue;const c=fin||tp||i===Lw-1?'t':r===0&&i<Lw*.6?'l':o.speculum&&r===ch-1&&i<2?'s':'x';
        for(const sd of [-1,1])put(sd<0?c0-1-i:c0+bw+i,y0+r,c)}}
    frames.push(px)}
  let y0=1e9,y1=-1e9;for(const F of frames)for(const [,y] of F){y0=Math.min(y0,y);y1=Math.max(y1,y)}
  const H=y1-y0+1;return frames.map(F=>{const g=Array.from({length:H},()=>Array(W).fill('.'));for(const [x,y,c] of F)g[y-y0][x]=c;return g.map(r=>r.join(''))})}
// (o's frame at its clock t: 0 up, 1 out, 2 down, 3 folded; its rest frame with reducedMotion)
function ambBeat(o,t,rm){if(rm)return o.rest;const c=((t%o.bout)+o.bout)%o.bout/o.bout;if(c>=1-o.glide)return o.rest;return o.seq[Math.floor(t*o.rate)%o.seq.length]}
function ambSpr(){if(AMBS)return AMBS;const both=s=>[s,ambFlip(s)],L=AMB_LOOK,pic=(rows,sp)=>ambPic(rows,ambLetters(L.pal[sp])),air={};
  for(const sp of Object.keys(L.air))if(sp!=='bat')air[sp]=ambFlyer(L.air[sp]).map(r=>pic(r,sp));
  // (a bat's wings fluttering, ragged, three beats of its own)
  air.bat=[['x...x','.xdx.','..d..'],['.....','xxdxx','.x.x.'],['.....','.xdx.','x.d.x']].map(r=>pic(r,'bat'));
  // (on the ground, seen from the side, facing right (a flipped twin facing left): head up, then down pecking)
  const perch={sparrow:[['..hb','txdd','.yy.'],['....','txdh','.yyb']],pigeon:[['..hb','.xdh','txdd','.yy.'],['....','.xdd','txdh','.yyb']],
    raven:[['....hb','.xxdh.','txxdd.','..y.y.'],['......','.xxdd.','txxddh','..y.yb']]},S={air};
  for(const sp in perch)S[sp]=perch[sp].map(r=>both(pic(r,sp)));
  // (the carrion birds down on the fallen, gfx/carrion.js: head up, then down to tear; a crow (0.45 m: 5 px), the frost's raven, a
  //  vulture hunched over its broad wings, its bare head pale (1 m: 9 px))
  S.down={raven:S.raven,crow:[['...hb','.xdh.','txdd.','.y.y.'],['.....','.xdd.','txddh','.y.yb']].map(r=>both(pic(r,'crow'))),
    vulture:[['......hb.','.....wh..','.xxxddd..','txxxxdd..','.txxddd..','...y.y...'],['.........','.........','.xxxddw..','txxxxddh.','.txxdddhb','...y.y...']].map(r=>both(pic(r,'vulture')))};
  // (a heron standing tall, its long neck in an S, its black crest trailing, on long legs (cut at the waterline as it wades))
  S.heron=both(pic(['...khbb','....w..','....w..','...w...','.lldw..','tdddd..','...y...','...y...','..y.y..'],'heron'));
  // (a mallard: swimming low with a waterline under it, no legs; on land on its orange legs, two steps of a waddle; preening, its head
  //  turned back to its wing)
  {const top=['...hh.','...hhb','txxdw.'];S.duck={swim:both(pic([...top,'.rrrr.'],'duck')),walk:[['..y.y.'],['.y..y.']].map(l=>both(pic([...top,'.dddd.',...l],'duck'))),
    preen:both(pic(['......','.hh...','thhdw.','.dddd.','..y.y.'],'duck'))}}
  // (a hare crouched, its ears up, its white scut behind; bounding long; a snow hare the frost's white)
  S.hare=['hare','snowhare'].map(sp=>[['....t.','.lddhe','wddddh','.yy.y.'],['.....t','.lddhe','wddd..','y....y']].map(r=>both(pic(r,sp))));
  // (a squirrel sitting up under its curled tail; darting low, its tail out behind)
  S.squirrel=[['tt..','tlhe','.ddd','.y.y'],['....','tthe','tddd','y..y']].map(r=>both(pic(r,'squirrel')));
  S.lizard=both(pic(['tddh','.y.y'],'lizard'));
  // (the names the tests and the review page read)
  Object.assign(S,{duckAir:air.duck,heronAir:air.heron,crow:air.crow,gull:air.gull,owl:air.owl,vulture:air.vulture,bat:air.bat});
  return AMBS=S}
// (how much of a critter shows: a butterfly and a lizard fading in and out, a hare as it gets away, a squirrel into the trees)
function ambShown(e){return Math.max(0,Math.min(1,e.k==='hare'?e.st==='bolt'?(90-e.run)/30:1:e.k==='squirrel'?e.st==='dart'?1-(e.run/e.dd-.55)/.45:e.t*4:Math.min(e.t/.6,(e.life-e.t)/.6)))}
// (how high a butterfly is, px)
const ambFlutter=e=>3+Math.sin(e.t*7+e.ph)*1.5;
// one on the ground, drawn with everyone (at its place to 1/VS px; its picture's px fine px: ambPut); in the 3D view a model (birds3d.js, critters3d.js)
function ambGround(e,cam){if(Critters3D.put(e))return;const S=ambSpr(),X=snapV(e.x)-cam.x,Y=snapV(e.y)-cam.y,q=ambK();
  if(e.k==='peck'){for(const m of e.m){if(Birds3D.ground(m,S[e.species]?e.species:'sparrow',m.dx,m.dy,{clip:'peck',t:(e.t*1.6+m.ph*3)/3,face:m.f?-1:1,ph:m.ph,alt:e.alt||0}))continue;const s=(S[e.species]||S.sparrow)[Math.floor(e.t*1.6+m.ph*3)%3===0?1:0][m.f];ambPut(s,X+m.dx,Y+m.dy+1-(e.alt||0))}return}
  // (a butterfly: its wings open, a fine px each side of its body, then shut over it (3 px across: insects under AMB_LOOK's floor))
  if(e.k==='fly'){const a=ambShown(e),hv=Math.round(ambFlutter(e)/q)*q;if(a<=0)return;ctx.globalAlpha=a;ctx.fillStyle=e.col;
    if(Math.floor(e.t*11+e.ph)%2){ctx.fillRect(X-q,Y-hv-q,q,q);ctx.fillRect(X+q,Y-hv-q,q,q);ctx.fillStyle='#3a3020';ctx.fillRect(X,Y-hv-q,q,q)}
    else{ctx.fillRect(X,Y-hv-2*q,q,q);ctx.fillStyle=PX.shade(e.col,.75);ctx.fillRect(X,Y-hv-q,q,q)}ctx.globalAlpha=1;return}
  // (each duck by where it is: on the drawn water swimming, bobbing; on land on its legs, waddling as it goes, preening as it rests)
  if(e.k==='duck'){ctx.globalAlpha=Math.min(1,e.t/.6);const f=ambDir(e)<0?1:0,D=S.duck,go=e.st==='ashore'||e.st==='back';
    for(const m of e.m){const x=e.x+m.dx,y=e.y+m.dy,mx=snapV(x)-cam.x,my=snapV(y)-cam.y;
      const wet=ambWet(m,drawnOpen(x,y),e.t,e.st==='swim'),pr=!go&&Math.floor(e.t*.5+m.ph)%3===0;
      if(Birds3D.ground(m,'duck',m.dx,m.dy,{clip:wet?'swim':go?'walk':pr?'preen':'idle',t:wet?e.t*.7+m.ph:go?e.t*1.5+m.ph:e.t*.25+m.ph,face:ambDir(e),ph:m.ph,a:Math.min(1,e.t/.6),swim:wet}))continue;
      if(wet)ambPut(D.swim[f],mx,my+1+(Math.floor(e.t*1.4+m.ph)%2)*q);
      else ambPut(go?D.walk[Math.floor(e.t*6+m.ph)%2][f]:pr?D.preen[f]:D.walk[0][f],mx,my+1)}
    ctx.globalAlpha=1;return}
  // (a heron in the drawn water: its legs cut at the waterline by how deep it stands (AMBIENT.heron.wade), a ripple round them)
  if(e.k==='heron'&&Birds3D.ground(e,'heron',0,0,{clip:'idle',t:e.t*.12+e.ph,face:ambDir(e),ph:e.ph,a:Math.max(0,Math.min(1,e.t/.6,(e.life-e.t)/.6))}))return;
  if(e.k==='heron'&&drawnOpen(e.x,e.y)){const sp=S.heron[ambDir(e)<0?1:0],cut=Math.min(AMBIENT.heron.wade,[1,2,3,3,3][depthBand(drawnDepth(e.x,e.y))]),k=q,h=sp.height-cut;
    ctx.globalAlpha=Math.max(0,Math.min(1,e.t/.6,(e.life-e.t)/.6));ctx.drawImage(sp,0,0,sp.width,h,X-(sp.width>>1)*k,Y+1-h*k,sp.width*k,h*k);
    ctx.fillStyle='rgba(220,235,240,.5)';ctx.fillRect(X-2*k,Y,5*k,k);ctx.globalAlpha=1;return}
  if(e.k==='heron'||e.k==='lizard'){const sp=S[e.k][ambDir(e)<0?1:0];ctx.globalAlpha=ambShown(e);
    ambPut(sp,X,Y+1);ctx.globalAlpha=1;return}
  let s;const a=ambShown(e);
  if(e.k==='hare'){const go=e.st==='bolt'||e.hx!=null&&e.t-e.hx<.25;s=S.hare[e.white][go&&Math.floor(e.t*9)%2?1:0][ambDir(e)<0?1:0]}
  else s=S.squirrel[e.st==='dart'?1:0][ambDir(e)<0?1:0];
  if(a<=0)return;ctx.globalAlpha=a;ambPut(s,X,Y+1);ctx.globalAlpha=1}
// (each bird of e in the air: f(x, y: its ground point, alt: px up, its picture now, alpha; for its model (birds3d.js): its species, its
// clock, itself))
function ambBirds(e,f){const S=ambSpr(),rm=reducedMotion(),A=S.air,LA=AMB_LOOK.air,fly=(sp,t)=>A[sp][ambBeat(LA[sp],t,rm)];
  if(e.k==='flock'){const a=Math.max(0,Math.min(1,e.t/.8,(e.life-e.t)/.8));for(const m of e.m){const dx=e.route?-Math.cos(e.h)*m.back-Math.sin(e.h)*m.side:m.dx,dy=e.route?-Math.sin(e.h)*m.back+Math.cos(e.h)*m.side:m.dy;f(e.x+dx+Math.sin(e.t*1.3+m.ph)*1.2,e.y+dy,e.alt+m.da,fly(A[e.species]?e.species:'sparrow',e.t+m.ph),a,A[e.species]?e.species:'sparrow',e.t+m.ph,m)}}
  else if(e.k==='duck'){if(e.st!=='fly')return;const a=Math.max(0,Math.min(1,14-(e.t-e.ft)));for(const m of e.m)f(e.x+m.dx,e.y+m.dy*.5,e.alt+Math.sin(e.t*3+m.ph),fly('duck',e.t+m.ph),a,'duck',e.t+m.ph,m)}
  else if(e.k==='peck'){if(e.st!=='fly'&&e.st!=='land')return;const a=e.st==='land'?1:Math.max(0,Math.min(1,6-(e.t-e.ft)));for(const m of e.m)f(m.x,m.y,m.alt,fly(A[e.species]?e.species:'sparrow',e.t+m.ph),a,A[e.species]?e.species:'sparrow',e.t+m.ph,m)}
  else if(e.k==='crow'){const a=Math.max(0,Math.min(1,e.t,1-(e.go||0)));for(const m of e.m){const an=m.a+m.w*e.t;f(e.x+Math.cos(an)*m.r,e.y+Math.sin(an)*m.r*.5,m.alt+Math.sin(e.t*.7+m.ph)*2,fly(A[e.species]?e.species:'crow',e.t+m.ph),a,A[e.species]?e.species:'crow',e.t+m.ph,m)}}
  else if(AMB_GLIDE[e.k])f(e.x,e.y,e.alt+Math.sin(e.t*.5+e.ph)*3,e.k==='bat'?A.bat[rm?1:Math.floor(e.t*LA.bat.rate)%3]:fly(e.k,e.t+e.ph),Math.max(0,Math.min(1,e.t/.8,(e.life-e.t)/.8)),e.k,e.t+e.ph,e);
  else if(e.k==='heron'&&e.st==='flee')f(e.x,e.y,e.alt,fly('heron',e.t),Math.max(0,Math.min(1,4-(e.t-e.ft))),'heron',e.t,e)}
// (all of the map's in the air: the ambient ones, the carrion birds, your pets (ambient life on or off: gfx/pets.js))
function ambFlyers(f){if(AMBIENT.on){for(const e of AMBV.list)if(e.k!=='fish')ambBirds(e,f);Carrion.air(f)}PetFlock.air(f)}
const amb3D=()=>typeof World3D!=='undefined'&&World3D.live();
// (in the 3D view, how much of one at (x, y) shows: none out of your sight S, fading in over WFOG.feather px inside its edge)
const ambEdge=(S,x,y)=>Math.min(1,Math.max(0,-S.edge(x,y)/WFOG.feather));
// flat on the ground, under everyone (render.js drawWorld): the flyers' shadows, offset from
// under them as the sun throws them (a lens of fine px, about the bird's span: a vulture's broad, a sparrow's a speck)
function ambientFlat(cam){
  if(!AMBIENT.on&&!PetFlock.shown())return;const q=ambK(),sn=v=>Math.round(v/q)*q;ctx.save();ctx.fillStyle='rgb('+SHADOW.col.join(',')+')';
  const sh=(x,y,alt,s,a)=>{const w=Math.max(2,Math.round(s.width*.6)),sh=ambShadow(alt),X=sn(snapV(x+sh[0])-cam.x),Y=sn(snapV(y+sh[1])-cam.y);ctx.globalAlpha=.22*a;
    ctx.fillRect(X-(w>>1)*q,Y,w*q,q);if(w>3)ctx.fillRect(X-((w>>1)-1)*q,Y+q,(w-2)*q,q)};
  ambFlyers(sh);if(AMBIENT.on&&amb3D())for(const e of AMBV.list)if(e.k==='fish')ambFish(e,cam,true);
  ctx.restore()}
// (a fish's leap, its body turning over the arc, then its rings spreading and a few drops: ambientWorld queues it among the
// figures; each a fine px)
// (flat: the 3D view's, its rings alone, laid on the water with the shadows (ambientFlat); its leap and its drops stand)
function ambFish(e,cam,flat){const p=e.t/e.life,q=ambK(),X=snapV(e.x)-cam.x,Y=snapV(e.y)-cam.y,f=(a,b,w,h)=>ctx.fillRect(X+a*q,Y+b*q,w*q,h*q);
    if(p<.3){if(flat)return;const u=p/.3,a=Math.round(u*8)-4,b=-Math.round(Math.sin(u*Math.PI)*8),C=AMB_PAL.fish;if(Critters3D.put(e,u))return;ctx.globalAlpha=1;ctx.fillStyle=C.body;f(a,b,3,1);f(a+(u<.5?-1:3),b+(u<.5?1:-1),1,1);
      ctx.fillStyle=C.lit;f(a+1,b-1,1,1);ctx.fillStyle=C.dark;f(a,b+1,2,1)}
    else{const u=(p-.3)/.7,r=2+Math.round(u*8),ry=Math.max(1,Math.round(r*.45));ctx.globalAlpha=.8*(1-u);ctx.fillStyle='#e8f2f4';
      if(flat||!amb3D())for(let dx=-r;dx<=r;dx++){const dy=Math.round(ry*Math.sqrt(Math.max(0,1-(dx/(r+.5))**2)));f(dx,-dy,1,1);if(dy)f(dx,dy,1,1)}
      if(u<.5&&!flat){ctx.globalAlpha=1-u*2;f(-2,-4-Math.round(u*8),1,1);f(2,-2-Math.round(u*10),1,1);f(0,-5-Math.round(u*6),1,1)}}}
// in the air, over everyone (render.js drawWorld: before the fog, which puts what is out of your sight under it)
function ambientAir(cam){if(!AMBIENT.on&&!PetFlock.shown())return;const k=ambK();ctx.save();
  // (a flyer's picture stands on its height by its foot, as one on the ground does (ambPut): laid by its top it leapt its own height
  //  up as it landed and its picture changed)
  //  (in the 3D view up its height over its ground point: world3d.js layUp)
  //  (in the 3D view, laid over the fog, none out of your sight and each fading out over WFOG.feather px inside its edge: the 2D
  //  map's fog puts them under it)
  const S3=amb3D()?yourSight():null;
  //  (there most are models, put with the figures: birds3d.js)
  const put=(x,y,alt,s,a,sp,t,who)=>{if(S3){if(Birds3D.has(who))return;a*=ambEdge(S3,x,y)}if(a<=0)return;ctx.globalAlpha=a;layUp(alt,()=>ctx.drawImage(s,snapV(x)-cam.x-(s.width>>1)*k,snapV(y-alt)-cam.y+1-s.height*k,s.width*k,s.height*k))};
  ambFlyers(put);
  ctx.restore()}
// the fireflies' light, over the night (render.js drawWorld, after the dark): only in your sight, and in a wood only near you; a fine
// px of light, a cross of glow round it
function ambientGlow(cam){const L=AMBV.list;if(!AMBIENT.on||!L.some(e=>e.k==='glow'))return;const V=vis(),gn=AMBIENT.glow.near,dk=darkness(),rm=reducedMotion(),q=ambK(),sn=v=>Math.round(v/q)*q;ctx.save();ctx.globalCompositeOperation='lighter';
  const S=yourSight(V);for(const e of L){if(e.k!=='glow'||!S.sees(e.x,e.y)||terrAt(e.x,e.y)===T_FOREST&&!S.sees(e.x,e.y,gn))continue;
    const b=Math.max(0,Math.sin(e.t*(rm?1:2.2)+e.ph)),a=b*b*Math.max(0,Math.min(1,e.t/.8,(e.life-e.t)/.8))*dk;if(a<.03)continue;const X=sn(snapV(e.x)-cam.x),Y=sn(snapV(e.y-e.z)-cam.y);
    ctx.globalAlpha=a*.18;ctx.fillStyle='#9ad040';ctx.fillRect(X-2*q,Y-q,5*q,3*q);ctx.fillRect(X-q,Y-2*q,3*q,5*q);ctx.globalAlpha=a*.4;ctx.fillRect(X-q,Y,3*q,q);ctx.fillRect(X,Y-q,q,3*q);ctx.globalAlpha=a;ctx.fillStyle='#eaff8c';ctx.fillRect(X,Y,q,q)}
  ctx.restore()}
/* ---------- in battle (render.js drawBattle, in the field's px under its camera, before its fog of war): as a battle begins (its
   deployment over, or at once without one) a few birds burst out of trees in view (the field's own: engine/ground.js props, dk
   1; a field without trees has none), and once it is over crows come circling over the fallen nearest the middle of the view.
   AMBV.bt: this battle's (b: which battle), dropped with it ---------- */
const ambBurstA=b=>Math.max(0,Math.min(1,(b.life-b.t)/.6));// (how much of a bird out of the trees shows: gone at its life's end)
function ambientBattle(){
  if(!AMBIENT.on||!B)return;const now=performance.now()/1000;let S=AMBV.bt;if(!S||S.b!==B)S=AMBV.bt={b:B,burst:false,crows:false,list:[],meal:null,t:now};
  const dt=Math.min(.1,Math.max(0,now-S.t));S.t=now;
  if(!S.burst&&!B.deploy){S.burst=true;ambBurst(S)}
  if(!S.crows&&B.over){S.crows=true;S.meal=Carrion.field(S)}// (the carrion birds to its fallen, in their own time: gfx/carrion.js)
  if(S.meal)Carrion.fieldStep(S.meal,dt);const C=S.meal?S.meal.birds:[];
  if(!S.list.length&&!C.length)return;const z=camPx(),sn=v=>Math.round(v*z)/z,Sp=ambSpr(),rm=reducedMotion(),k=ambK();// (the map's birds, their px fine px: as big on the field as they were)
  for(const b of S.list){b.t+=dt;if(b.t>b.d){b.x+=b.vx*dt;b.y+=b.vy*dt;b.alt+=b.va*dt}}
  S.list=S.list.filter(b=>b.t<b.life);
  const al=ambBurstA,pig=b=>Sp.air.pigeon[ambBeat(AMB_LOOK.air.pigeon,b.t+b.ph,rm)];
  const shade=(x,y,alt,s,a)=>{const sh=ambShadow(alt),w=Math.max(2,Math.round(s.width*.6))*k;ctx.globalAlpha=.22*a;ctx.fillRect(sn(x+sh[0])-w/2,sn(y+sh[1]),w,k)},
    put=(x,y,alt,s,a)=>{ctx.globalAlpha=a;layUp(alt,()=>ctx.drawImage(s,sn(x)-(s.width>>1)*k,sn(y-alt)+k-s.height*k,s.width*k,s.height*k))};
  ctx.save();ctx.fillStyle='rgb('+SHADOW.col.join(',')+')';
  for(const b of S.list)if(b.t>b.d)shade(b.x,b.y,b.alt,Sp.air.pigeon[1],al(b));
  for(const b of C)if(b.air)shade(b.x,b.y,b.alt,b.pic(rm),b.alpha);
  // (those down on the fallen, by their feet; then everything on the wing)
  //  (in the 3D view they are models: birds3d.js field)
  for(const b of C)if(!b.air&&!Birds3D.has(b)){const p=b.pic(rm);ctx.globalAlpha=b.alpha;ctx.drawImage(p,sn(b.x)-(p.width>>1)*k,sn(b.y)-p.height*k+k,p.width*k,p.height*k)}
  for(const b of S.list)if(b.t>b.d&&!Birds3D.has(b))put(b.x,b.y,b.alt,pig(b),al(b));
  for(const b of C)if(b.air&&!Birds3D.has(b))put(b.x,b.y,b.alt,b.pic(rm),b.alpha);
  ctx.restore()}
// (the birds out of the trees: trees trees in view (toward its middle), n birds each, off every way from its crown, one after another)
function ambBurst(S){const A=AMBIENT.battle,T=B.ground&&B.ground.props;if(!T)return;const {x:vx,y:vy,w,h}=camView(),s=reducedMotion()?AMBIENT.slow:1;
  const inB=(p,f,g)=>p.dk===1&&p.x>=vx+w*f&&p.x<=vx+w*(1-f)&&p.y>=vy+h*g+16&&p.y<=vy+h*(1-g)+16,mid=T.filter(p=>inB(p,.2,.15)),trees=mid.length?mid:T.filter(p=>inB(p,0,0));// (the middle of the view first)
  for(let i=0,k=Math.max(1,Math.round(ambInt(A.trees)*(reducedMotion()?AMBIENT.calm:1)));i<k&&trees.length;i++){const p=trees.splice(Math.floor(ambR()*trees.length),1)[0],top=Math.max(8,(p.y-p.box[1])*.7);
    for(let q=0,n=ambInt(A.n);q<n;q++){const a=ambR()*6.283,v=ambIn(A.speed)*s;S.list.push({k:'bird',x:p.x+(ambR()-.5)*8,y:p.y,alt:top,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.6,va:ambIn(A.rise)*s,t:0,d:ambR()*.5,life:A.life,ph:ambR()*6.283})}}}
