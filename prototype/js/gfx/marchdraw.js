'use strict';
// Marching presentation: sprites, animation over the ground, wading and army rings. Movement remains in world/march.js.
// The battle's full sprites at its world scale, with weapons included and movement-driven poses (bare: the melee weapon left
// off, drawn apart: a flag's spear, gfx/marchgear.js).
// (his look, as his sprite's: sprites.js spriteLook, kept on him)
function marchLook(u,o){const type=u.character?u.type.replace(/^comp_/,''):u.type,hero=type==='hero',col=o.look().col;
  const gear=hero?P.gear:u.character?P.comps?.[type]?.gear:null,main=gear?.weapon,off=gear?.offhand,cape=gear?.cape,body=gear?.body;
  const cl=dressClimAt(o.x,o.y),mt=hero?gear.mount||'':'',ar=marchArmour(type,o),tw=marchTemper(type,o),tb=marchBarding(type,o);
  const mountChanged=hero&&(u.mHeadGear!==gear.mhead||u.mBard!==gear.marmor||u.mAcc!==gear.macc);
  if(!u.mLook||u.mLookC!==col||u.mLookW!==cl||u.mLookM!==mt||mountChanged||u.mMain!==main||u.mOff!==off||u.mCape!==cape||u.mBody!==body||(u.mLookA|0)!==ar||(u.mLookT|0)!==tw||(u.mLookB|0)!==tb){
    if(hero){u.mHeadGear=gear.mhead;u.mBard=gear.marmor;u.mAcc=gear.macc}
    u.mLookM=mt;u.mMain=main;u.mOff=off;u.mCape=cape;u.mBody=body;u.mLookA=ar;u.mLookT=tw;u.mLookB=tb;
    const L=dressedIn(cl,()=>armouredIn(ar,()=>temperedIn(tw,()=>bardedIn(tb,()=>spriteLook(type,o.mapKind==='monster'?1:0,hero,hero||u.row==='leader'||u.character?0:u.id%6,col)))));
    u.mLook=o.unarmed||u.disarmed?{...L,weapon:null,weaponStyle:null,slung:WPN[L.weapon]?null:L.weapon}:L;u.mLookC=col;u.mLookW=cl
  }
  return u.stance?easeLook(u.mLook):u.afoot?footLook(u.mLook):u.mLook
}
// (his stride's frame on the march, 0-3: by the way he has walked, a step each WALK.foot × WALK.step px, so his feet keep to the ground)
const marcherStep=u=>footFrame(u.walk,u.id);
// (drawn walking: stepping, and not yet at his place: there, he stands at once, not on his last stride frozen for the rest of
// MARCH_MOVE.stride; the owner, "leg stuck before going to idle". Drawn only: the march itself reads u.walking)
const marchWalks=u=>!!u.walking&&!(u.tg&&Math.hypot(u.x-u.tg.x,u.y-u.tg.y)<MARCH_MOVE.home);
function marchSprite(u,o,pose,bare){
  const type=chiefLookType(u.character?u.type.replace(/^comp_/,''):u.type,o.ld?.band),hero=type==='hero',lead=hero||u.row==='leader'||u.character;// (a character in his first look, as in battle: sprites.js CharFigure)
  return dressedIn(dressClimAt(o.x,o.y),()=>armouredIn(marchArmour(type,o),()=>temperedIn(marchTemper(type,o),()=>bardedIn(marchBarding(type,o),()=>unitSprite(type,o.mapKind==='monster'?1:0,hero,lead?0:u.id%6,pose??(marchWalks(u)?2+marcherStep(u):0),!!bare,!!o.unarmed,o.look().col,!!u.afoot)))));
}
// (your marchers in the finest armour a group of their kind wears: world/buffs.js Buffs.kindArmour; anyone else's in their own)
const marchArmour=(type,o)=>o===P&&type!=='hero'&&armourable(type)?Buffs.kindArmour(type):0;
const marchTemper=(type,o)=>o===P&&type!=='hero'&&armable(type)?Buffs.kindStep(type,'weapon'):0;// (and their weapons)
const marchBarding=(type,o)=>o===P&&type!=='hero'&&armourable(type)&&ST[type]?.mounted?Buffs.kindStep(type,'barding'):0;// (and their mounts' barding)
// (your army's pictures made ahead in a frame's spare time (main.js paintIdle): standing and its four strides, armed and bare, one man
// of each kind and look a call, in turn; each first built as he set off had cost a frame 25-50 ms (the owner, 2026-11-17: "lag/freeze"); in the 3D view his
// standing one alone, which he is measured by: his strides are his model's)
const MARCH_WARM={on:true,poses:[0,2,3,4,5],i:0};
function marchWarm(ms){const Q=MARCH_WARM,A=Q.on&&WORLD_BATTLE.on&&MARCH_ARMIES.get(P);if(!A||!A.units.length)return;const t0=performance.now(),U=A.units,seen=new Set(),poses=typeof World3D==='undefined'||World3D.plainMap?Q.poses:Q.poses.slice(0,1);
  for(let n=0;n<U.length&&performance.now()-t0<ms;n++){const u=U[(Q.i+n)%U.length],k=u.type+'|'+(u.row==='leader'||u.character?0:u.id%6);if(seen.has(k))continue;seen.add(k);
    for(const p of poses)for(const b of [false,true]){const a=performance.now();marchSprite(u,P,p,b);if(performance.now()-a>2){Q.i=(Q.i+n)%U.length;return}}}Q.i=(Q.i+1)%U.length}// (one new picture a call at most)
// Leaders are their character's figure (sprites.js CharFigure), as in battle and every window; cached cells also serve map picking and banner height.
const MARCH_LEADERS=new WeakMap();
function marchLeaderSprite(o,f){
  const pose=f?2+Math.floor(f/2)%4:0,base=CharFigure.sprite(o,pose);
  let s=MARCH_LEADERS.get(base);if(!s){const k=WORLD_BATTLE.sprite/WORLD_BATTLE.scale;s=mkc(Math.ceil(base.width*k),Math.ceil(base.height*k),g=>g.drawImage(base,0,0,base.width*k,base.height*k));s.base=base;MARCH_LEADERS.set(base,s)}return s;
}
/* a man at the rim of your sight (the owner, 2026-11-29: "keep disappearing and it make it look like flicking"): seen, he comes in
   over SEEN_FADE.in s; out of it, he goes over out s; at the rim, in and out of it frame by frame, he stays, half there. Drawn only,
   on the real clock; one not asked of for gap s is taken as he is now. on false: there or not, as before.
   Everyone drawn by your sight (the owner, 2026-11-29, again: "I still see sprite flicking near buildings. Same goes for camp and
   hide outs"): it was the marching men's alone; a town's people, a camp's and its animals, a lair's and an outpost's men, the
   estates' workers, the hunters and the refugees were there one frame and gone the next at the rim of your sight (on a phone held
   upright your sight's rim crosses the screen, where a town or a camp lies as you come to it) and at every door and tent they
   went into or came out of. They come and go through it too now: of(u, seen) with seen false for one gone indoors; wrap(a, f)
   his drawing at that share */
const SEEN_FADE={on:true,in:.25,out:.45,gap:.5};
class SeenFade{
  static st=new WeakMap();
  // (how much of u is drawn now, 0 to 1: toward 1 while seen, toward 0 while not)
  static of(u,seen,now=performance.now()/1000){const F=SEEN_FADE;if(!F.on||reducedMotion())return seen?1:0;let s=this.st.get(u);if(!s){if(!seen)return 0;this.st.set(u,s={a:0,t:now})}
    if(now-s.t>F.gap){s.a=0;s.t=now}const dt=Math.min(.1,Math.max(0,now-s.t));s.t=now;s.a=seen?Math.min(1,s.a+dt/F.in):Math.max(0,s.a-dt/F.out);return s.a}
  // (in the 3D view's figures (world3d.js Tape fades) drawn whole and the share kept with the picture: it fades there, dithered)
  static draw(a,f){const T=ctx.__tape;if(T&&T.fades){T.fade*=a;f();return}const g=ctx.globalAlpha;ctx.globalAlpha=g*a;try{f()}finally{ctx.globalAlpha=g}}
  static wrap(a,f){return a<1?()=>this.draw(a,f):f}
}
function marchDraw(ents,o,cam){
  if(!WORLD_BATTLE.on)return false;const army=MarchArmy.of(o);army.sync();const up=o===P&&!!WallWalk.now;if(!up||army.units.length>1)marchCircle(ents,o,cam,undefined,undefined,army);// (up: your hero on a holding's walls, his band below: world/wallwalk.js)
  // (another's men only those in your sight, each by his own ground (worldobject.js spotted, manSpotted): a host's van seen as it comes
  // on, the rest still in the fog; yours and your companions' all)
  const own=o===P||o.faction==='player',S=!own&&SIGHT_EYES.armies&&G.mode==='world'&&!B?yourSight():null;
  // (one coming into your sight or leaving it fades over a moment, never there one frame and gone the next: SeenFade)
  // (camped by a gate, its fire lit: some of them about it, the rest here on foot, their mounts there: gatefile.js camps)
  // (yours inside a ring's walls, your band camped at its gate: you and those with you on foot, your horses left there: world/retinue.js)
  const camp=o===P?null:GateFile.campMen(o),foot=!!camp||o===P&&!!P.gateCamp;if(foot||army.camped){army.camped=foot;for(const u of army.units)u.afoot=foot}
  // (your hero at a bout in the lists: in the ring, battle/arenabout.js; at the joust: in the saddle there, ui/joust.js)
  const bed=o===P?null:GateFile.bedded(o),jousts=o===P&&!!Joust.now();
  for(const u of army.units){if(camp&&camp.has(u.id)||bed&&bed.has(u.id)||o===P&&u.type==='hero'&&(B?.world?.bout||jousts))continue;if(up&&u.type==='hero'){ents.push(...WallWalk.ents(u,cam)||[]);continue}const a=S?SeenFade.of(u,manSpotted(S,u)):1;if(a<=0)continue;ents.push({x:u.x,y:u.y,own,top:MapFlight.up(u),f:a<1?()=>SeenFade.draw(a,()=>drawMarcher(u,o,cam)):()=>drawMarcher(u,o,cam)})}
  // (a beast's marker over its middle)
  const u0=army.units[0];if(u0&&o.mapKind==='monster')ents.push({x:o.x,y:o.y,f:()=>BANNERQ.push({o,marker:{h:marchSprite(u0,o).height*WORLD_BATTLE.sprite/WORLD_BATTLE.scale,col:o.look().col}})});return true;
}
// (a marcher going up the land, down it or up a cliff, by the drawn land's rise under him the way he faces (map.js riseAt, GRADE.show:
// the owner, 2026-12-22, "Make climbing animation match with hill edges": it was his tile's slope class, the lab's smooth land's,
// so he climbed across level benches): 'up', 'down', 'cliff' (a rock tile, climbed: map.js heroClimbs) or null on the level; and his pose for it, as in a fight (render.js
// drawUnitAt's climbState): 19-22 up, 23-26 down, CLIFF_POSE's four a cliff (gfx/dollfigs.js DOLL_CLIMB); none standing)
function marchSlope(u,o){const tx=Math.floor(u.x/TILE),ty=Math.floor(u.y/TILE);if(tx<0||ty<0||tx>=MW||ty>=MH)return null;const i=ty*MW+tx;if(WM.kind[i]===T_MOUNT)return 'cliff';
  const a=u.dir??marchFacing(o),r=riseAt(u.x,u.y,Math.cos(a),Math.sin(a));return r>=GRADE.show?'up':r<=-GRADE.show?'down':null}
// (in the 3D view by the ground as it is drawn under him, only where it slopes there: past a ledge's edge the land is level again)
const marchSlope3=u=>{const a=u.dir||0,c=Math.cos(a)*2,s=Math.sin(a)*2,d=land3(u.x+c,u.y+s)-land3(u.x-c,u.y-s);return d>=1?'up':d<=-1?'down':null};
function marchClimbPose(u,o){if(!marchWalks(u)||(ST[u.type]||{}).fly)return undefined;const s=Ledge3D.on()?marchSlope3(u):marchSlope(u,o);if(!s)return undefined;return (s==='up'?19:s==='down'?23:CLIFF_POSE)+marcherStep(u)}
/* a marcher's moment over a ledge, a bank or out of the water (the owner, 2026-11-17: "make jumping animation when ascending the hill
   edge (if can go down)", "add crawling up animation from shore, edge of land and water"; 2026-11-18: "The jumping and animations should
   be based on the height right? ... if the water is at foot level then there no need to jump down", "the distance to play animation
   should be close to edge"), drawn only, by the land as painted (liftAt: a river's water lies some px below its banks, a lake's level
   with them). Walking, he looks along his way up to look game px for a face: the first px where the land changes by rate px or more
   from the one before; its height from the px before it to the land past it (the face running on up to face px while it changes by soft
   px or more a px). When his feet are within reach px of it (or the px he moves this frame), its height picks his move (game px; a man
   stands some 16): going down, under down[0] he walks on, under down[1] a step down, under down[2] a hop, more a jump; going up, under
   up[0] he walks on, under up[1] a step up, more a pull up (the cliff's scramble); up out of water deep or deeper (levels, map.js WATER:
   waist; the water's own depth over the ramp px behind him, not the drawn shallows at its bank) by crawl px or more, he crawls out on his
   hands and knees. On a graded way (a ford, a road: marchGraded) he only steps down or up, however high. A beast neither climbs nor
   crawls (its moves drawn as its walk), a rider never crawls. The move is played over the
   ground he covers from there (span game px of it plus per px of its height, at least past the face), so it begins at the edge and ends
   where the land does; met while in a move past its own face (a narrow stream's far bank), the next from where he is drawn; standing
   still stall s, it is dropped; a far move (far px, a gate) none. Past a face in one frame, the move from the height he left. Its pose and how far up from where the land would put him (dy, game px) */
const MARCH_ACT={look:6,reach:2,rate:1.5,face:4,soft:.5,moved:.1,far:8,stall:.4,down:[2.5,5,9],up:[2.5,5],deep:.35,crawl:4,ramp:8,
  span:{step:3,hop:5,jump:7,stepup:3,climb:5,crawl:7},per:.3,arc:{hop:1.5,jump:3}};
// (the face along (hx, hy) from map px (x, y) within look px: {a: px to it, end: px to the land past it, from, to: the land's lift
// before and past it, h: to - from}; none, null)
function marchFace(x,y,hx,hy,J=MARCH_ACT){let p=liftAt(x,y),a0=0;
  for(let a=1;a<=J.look;a++){const v=liftAt(x+hx*a,y+hy*a);if(Math.abs(v-p)>=J.rate){a0=a;break}p=v}
  if(!a0)return null;let to=liftAt(x+hx*a0,y+hy*a0),b=a0;const sg=Math.sign(to-p);
  for(;b<a0+J.face;b++){const v=liftAt(x+hx*(b+1),y+hy*(b+1));if(Math.abs(v-to)<J.soft||Math.sign(v-to)!==sg)break;to=v}
  return{a:a0,end:b,from:p,to,h:to-p}}
// (the move over a face h px high (up +), out of water wd levels deep, by his kind S, on a graded way or not; none, null)
function marchMove(h,wd,S,graded,J=MARCH_ACT){if(h<0){const d=-h;return d<J.down[0]?null:d<J.down[1]||graded?'step':d<J.down[2]?'hop':'jump'}
  if(h<J.up[0])return null;if(S.beast||graded)return 'stepup';if(wd>=J.deep&&h>=J.crawl&&!S.mounted)return 'crawl';return h<J.up[1]?'stepup':'climb'}
// (on a bridge's span at map px (x, y): its deck and the road ramped up to it (worldways.js bridgeShift: drawn on the deck), where
// no edge move is played; the land under it is the river's, never his)
const marchOnBridge=(x,y)=>typeof bridgeShift==='function'&&!!bridgeShift(x,y);
// (a graded way at map px (x, y): a ford's tile, a road's, or well into a road's band as drawn (roadband.js), where the way is cut down
// the bank: walked, stepping down or up it, never leapt, climbed or crawled)
function marchGraded(x,y){return gradedAt(x,y)}// (map.js)
// (how deep the water he is leaving is, levels: its tiles' own depth (open water WATER.open) over the ramp px behind him; none, 0)
function marchWaterBehind(x,y,hx,hy,J=MARCH_ACT){if(typeof drawnWet!=='function')return 0;const D=waterDepths(WM);let w=0;
  for(let k=0;k<=J.ramp;k+=2){const px=x-hx*k,py=y-hy*k;if(!drawnWet(px,py))continue;const i=Math.floor(py/TILE)*MW+Math.floor(px/TILE),d=D[i]<0?WATER.open:D[i];if(d>w)w=d}
  return w}
// (where a move A draws him at its share q: the land's lift there, eased from the height he left to the new, a hop's or a jump's arc over it)
// (how far up each marcher is drawn by his move over an edge this frame (marchDraw): where effects on him are, MarchArmy body)
const MARCH_UP=new WeakMap();
function marchActLift(A,q,J=MARCH_ACT){const k=A.k,sm=q*q*(3-2*q);return A.from+A.h*(k==='hop'||k==='jump'?q*q:sm)+(J.arc[k]?J.arc[k]*4*q*(1-q):0)}
function marchAct(u){if(Ledge3D.on())return MarchEdge.of(u);const J=MARCH_ACT,now=performance.now()/1000,S=ST[u.type]||{},none={pose:undefined,dy:0};if(S.fly||typeof liftAt!=='function')return none;
  const walks=marchWalks(u),m=u._ax!=null?Math.hypot(u.x-u._ax,u.y-u._ay):0,hx=m>0?(u.x-u._ax)/m:0,hy=m>0?(u.y-u._ay)/m:0,L=liftAt(u.x,u.y),aL=u._aL;
  u._ax=u.x;u._ay=u.y;u._aL=L;let A=u._act;if(marchOnBridge(u.x,u.y)){u._act=null;return none}// (on a bridge's span: walked level on its deck)
  if(m>J.far){u._act=null;return none}
  if(A){if(m>0){A.go+=m;A.t=now}if(now-A.t>J.stall||A.go>=A.span)u._act=A=null}
  // (a face at his feet: its move; met while still in a move past its own face (a narrow stream's far bank), the next from where he is drawn)
  if(walks&&m>=J.moved&&(!A||A.go>=A.past)){
    const f=marchFace(u.x,u.y,hx,hy,J);let k=null,from=0,h=0,end=0;
    if(f&&f.a<=Math.max(J.reach,m*1.5)){k=marchMove(f.h,f.h>0?marchWaterBehind(u.x,u.y,hx,hy,J):0,S,marchGraded(u.x,u.y)||marchGraded(u.x+hx*f.end,u.y+hy*f.end),J);if(A&&!k)k=A.k;from=A?marchActLift(A,Math.min(1,A.go/A.span),J):f.from;h=f.to-from;end=f.end}
    else if(!A&&!f&&aL!=null&&Math.abs(L-aL)/m>=J.rate){h=L-aL;from=aL;k=marchMove(h,h>0?marchWaterBehind(u.x,u.y,hx,hy,J):0,S,marchGraded(u.x,u.y),J)}
    if(k)u._act=A={k,t:now,go:0,from,h,past:end,span:Math.max(J.span[k]+J.per*Math.abs(h),end+1)}}
  if(!A)return none;const q=Math.min(1,A.go/A.span),dy=marchActLift(A,q,J)-L,k=A.k;if(S.beast)return{pose:undefined,dy};const st=marcherStep(u);
  return{pose:k==='step'?23+st:k==='stepup'?19+st:k==='climb'?CLIFF_POSE+st:k==='crawl'?CRAWL_POSE+Math.floor(q*8)%4:JUMP_POSE,dy}}
/* the same in the 3D view: everyone stands on the land as it is drawn (terrain3d.js land3), and a man on foot over a steep bank keeps
   to its face till he is up it, so he is drawn short of where he walks (dx, dz, dy: game px from there), and makes it up over the ground
   after (gfx/ledge3d.js: his path and his stance by the height and the bank; the owner, 2027-01-01: "make sure the animation is not
   weird climbing in the air"). A rider and a beast go up the bank on their feet; a graded way as ever (marchActLift).
   edge: {up, h, r (its height, its run), q, dir}; u._edge his move: a, how far off its edge he began; s, how far he has gone; lx, ly
   and y0, where he was drawn then; u._lag what he is behind by after. Stopped on the way, he goes on with it; turned back, he leaves it */
class MarchEdge{
  static of(u){
    const J=MarchEdge.look,S=ST[u.type]||{},N=LEDGE3D,none=MarchEdge.none,k=WORLD_BATTLE.sprite/WORLD_BATTLE.scale,n=World3D.now;if(S.fly)return none;
    const first=u._ax==null,m=first?0:Math.hypot(u.x-u._ax,u.y-u._ay),hx=m>0?(u.x-u._ax)/m:0,hy=m>0?(u.y-u._ay)/m:0,dt=Math.max(0,Math.min(.1,Time.t-(u._et??Time.t)));
    u._ax=u.x;u._ay=u.y;u._et=Time.t;const L=up3(u.x,u.y);
    // (on a deck, a quay or a wall: not the land's)
    if(first||m>J.far||marchOnBridge(u.x,u.y)||n&&Math.abs(n.up-L)>.05){u._edge=u._lag=null;return none}
    const go=m>=.01?m:dt*N.idle;let A=u._edge,g=u._lag;
    if(A&&m>=J.moved&&hx*A.hx+hy*A.hy<.2){g=u._lag=A.d?{x:A.hx*A.d+A.ox,y:A.hy*A.d+A.oy}:null;A=u._edge=null}
    if(A){A.s+=go;if(A.s>=A.span){const d=A.man?A.d:0;A=u._edge=null;g=u._lag=Math.abs(d)>.05?{x:u._eh[0]*d,y:u._eh[1]*d}:null}}
    else if(g){const d=Math.hypot(g.x,g.y),w=Math.max(0,d-(m>=.01?m*N.tail:dt*N.idle));if(w)g.x*=w/d,g.y*=w/d;else g=u._lag=null}
    if(marchWalks(u)&&m>=J.moved&&(!A||A.s>=A.past)){const B=MarchEdge.begin(u,hx,hy,m,S,A,g,k,L);if(B){A=u._edge=B;g=u._lag=null;u._eh=[hx,hy]}}
    if(!A){if(marchGraded(u.x,u.y))return none;const x=g?g.x:0,y=g?g.y:0;return{pose:undefined,dx:x,dz:y,dy:land3(u.x+x,u.y+y)-L}}
    const q=Math.min(1,A.s/A.span);if(!A.man){A.y=marchActLift(A,q,MARCH_ACT);return{pose:undefined,dy:A.y-L}}
    // (from where he was drawn as it began to the move's own way, in its first steps)
    const p=Ledge3D.path(A.way,A.H,q,A.at,A.R),w=Ledge3D.ease(0,.14,q);A.d=A.b*(1-w)+(p.z*k-(A.s-A.a))*w;A.ox=A.lx*(1-w);A.oy=A.ly*(1-w);
    A.y=A.y0+(A.lo+p.y*k-A.y0)*w;
    return{pose:undefined,dy:A.y-L,dx:A.hx*A.d+A.ox,dz:A.hy*A.d+A.oy,edge:{up:A.h>0,way:A.way,h:A.H,r:A.R,q,dir:A.dir}}
  }
  // (a move begun, going (hx, hy), m since his last: null, none: no edge near, or a bank he can walk up)
  static begin(u,hx,hy,m,S,A,g,k,L){
    const J=MarchEdge.look,N=LEDGE3D;if(Land3.level(u.x,u.y,hx,hy,J.look))return null;const f=marchFace(u.x,u.y,hx,hy,J);if(!f)return null;
    const graded=marchGraded(u.x,u.y)||marchGraded(u.x+hx*f.end,u.y+hy*f.end),kind=marchMove(f.h,0,S,graded,J);if(!kind)return null;
    if(graded)return f.a>Math.max(MARCH_ACT.reach,m*1.5)?null:{k:kind,man:false,hx,hy,a:f.a,s:0,h:f.h,from:A?A.y:f.from,past:f.end,span:Math.max(J.span[kind]+J.per*Math.abs(f.h),f.end+1)};
    if(S.beast||S.mounted)return null;
    const up=f.h>0,F=MarchEdge.bank(u.x,u.y,hx,hy,up,f),h=F.hi-F.lo,H=h/k,R=F.run/k;if(h<J.up[0]||H<R*N.steep)return null;
    // (up, from a hand's breadth before its foot; down, at its edge)
    const start=up?F.lip-F.run-Ledge3D.hold(H,R)*k:F.lip-N.down.back*k;if(start>Math.max(.5,m))return null;
    const way=up?'up':Ledge3D.way(H,Ledge3D.heavy(u.type,S)),sp=N.span[way],end=(up?N.up.end:R+N.down.end)*k;
    return{k:up?'climb':way==='down'?'jump':'lower',way,man:true,hx,hy,dir:Math.atan2(hy,hx),a:F.lip,s:0,h:up?h:-h,H,R,lo:F.lo,y0:A?A.y:land3(u.x+(g?g.x:0),u.y+(g?g.y:0)),b:0,d:0,
      lx:A?A.hx*A.d+A.ox:g?g.x:0,ly:A?A.hy*A.d+A.oy:g?g.y:0,ox:0,oy:0,at:{},past:F.lip+(up?1:F.run),span:Math.max(sp[0]+sp[1]*h,F.lip+end*.6)}
  }
  // (the bank f's edge is drawn as, along his way: lip, how far off its edge is; run, how wide it is; lo, hi its heights)
  static bank(x,y,hx,hy,up,f){
    const at=s=>land3(x+hx*s,y+hy*s),e=f.end,lo=up?f.from-bed3(x,y):f.to-bed3(x+hx*(e+2),y+hy*(e+2)),hi=up?f.to:f.from,w=Math.max(.4,(hi-lo)*.06),g=up?1:-1;
    let lip=null,foot=null,t=up?-7:14;for(let i=0;i<43;i++,t+=g*.5){const v=at(t);if(v<=lo+w)foot=t;else if(v>=hi-w&&foot!=null){lip=t;break}}
    if(lip==null)return{lip:f.a,run:0,lo,hi};
    return{lip,run:Math.max(0,Math.abs(lip-foot)-.5),lo,hi}
  }
  // (a man in a fight on the map, his feet on the same land: moved, he walks; u.edge3 his feet there, kept for it)
  static fight(u,moved){
    if(!B.world||u.lifted||!Ledge3D.on()||B.works?.high?.(u.x,u.y))return null;
    const p=B.world.world(u),e=u.edge3||(u.edge3={type:u.type,id:u.id});e.x=p.x;e.y=p.y;e.walking=moved;
    const a=MarchEdge.of(e);return a.edge||a.dx||a.dy?a:null
  }
}
MarchEdge.none={pose:undefined,dy:0};MarchEdge.look={...MARCH_ACT,look:10};
// (how far up a man the water stands at depth d (levels), figure px: WATER.cut's bands eased one into the next, full at each band's
// middle (MARCH_WADE), so he sinks as he wades in and rises as he wades out, the drawn depth easing in from the bank; any water an ankle's,
// a ford's and a brook's drawn over the land (their depth 0) too)
const MARCH_WADE=[0,.06,.235,.575,.8];
function wadeCut(d){if(!(d>0))return 0;const C=WATER.cut,K=MARCH_WADE;for(let b=1;b<K.length;b++)if(d<K[b])return Math.max(C[1],Math.round(C[b-1]+(C[b]-C[b-1])*(d-K[b-1])/(K[b]-K[b-1])));return C[4]}
// (how far up a figure standing at map px (x, y) the water stands, figure px: 0 on dry ground, ice or a bridge's deck (a moat's
// too: world/townwalls.js TownWall.deckAt); else by the depth painted there (wadeCut), an ankle's at least. The one rule every
// figure on the map is drawn by: a marcher, a man in a fight on the map (render.js unitWade), an animal (critters.js herdWade), the
// map's folk (people.js drawFig, drawFigOn); g: its ground, if read)
const WADE_AT={};
function wadeAt(x,y,g){if(!g){if(!(x>=0&&y>=0&&x<MW*TILE&&y<MH*TILE))return 0;g=WorldGround.at(x,y,WADE_AT)}return !g.wet||g.onDeck||TownWall.deckAt(x,y)?0:wadeCut(g.depth)||WATER.cut[1]}
// (drawn small without losing its lines when zoomed out: render.js reduced)
function drawMarcher(u,o,cam){if(u.gateAt||u.out)return;if(o.drawMan)return o.drawMan(u,cam);return reduced(()=>drawMarcherAt(u,o,cam))}// (an army of no soldiers draws its own men: refugees.js)// (waiting his turn at a gate, or on his way to his place from his bed: unseen here, gatefile.js)
function drawMarcherAt(u,o,cam){
  // (standing: his fidgets, as in battle: render.js idleLife, on the real clock)
  const S=ST[u.type]||{},I=!marchWalks(u)&&!u.stance&&!u.drill?idleLife(u.id,performance.now()/1000,S.beast?'beast':S.mounted&&!u.afoot?'mount':'foot'):null;
  // (what he carries besides, gfx/marchgear.js: his army's flag (on a spear of its own, his body bare; else at his back, before
  // his body), a torch after dark)
  // (on the wing: up by his flight, his wings beating, his shadow under him: world/flight.js MapFlight)
  const act=u.wall?WallWalk.act(u):marchAct(u),fl=MapFlight.of(u,o);MARCH_UP.set(u,act.dy+fl.up);subT(u);const k=WORLD_BATTLE.sprite/WORLD_BATTLE.scale,x=Math.round(u.x-cam.x),y=Math.round(u.y-cam.y-act.dy)-fl.up,sx=Math.cos(u.dir??marchFacing(o))<0?-k:k,G=marchGear(u,o,x,y,sx);
  // (his body bare, his weapon apart in his hand, as in battle: weapons.js mapHeld (a sword worn out of sight: SHEATH); a flag-bearer's
  // (your hero's, carrying your banner) only if it is sheathed (SHEATH.show), his hands on the pole; none for a beast)
  // (M3: he may stand as a model, in the 3D view (gfx/unit3d.js))
  const M3=ctx.__tape?.units,L3=!M3?.on||u.type==='hero'?null:S.beast?beastLook(u.type,o.mapKind==='monster'?1:0,u.row==='leader'?0:u.id%6):fl.air?null:marchLook(u,o),solid=!!L3&&unitLooks(L3),pose=act.pose??(u.wall?undefined:marchClimbPose(u,o));
  // (K: in the 2D view, his picture taken of his model (gfx/spritebake.js): his weapon, his stride and the way he faces its own; none
  // (not made yet, too small on the screen, not his): his sprite. With one his sprite is only his standing one, what is measured by it)
  const K=ctx.__tape?null:SpriteBake.marcher(u,o,G,pose,fl);if(K)G.sx=K.sx*k;
  let s=marchSprite(u,o,solid||K?0:fl.pose??I?.pose??pose,true);IndividualHealth.anchor(u,x,y-IndividualHealth.head(u,s)*k,IndividualHealth.head(u,s)*k+act.dy+fl.up);// (his health squares over his head as drawn, that far over his feet)
  const bx=-Math.floor(s.width/2)+(I?.dx||0),by=-s.height+2,H0=S.beast||K?null:mapHeld(marchLook(u,o),s,marchWalks(u),marcherStep(u)),H=u.drill||G.bare&&!H0?.sheathed?null:H0;
  // (in water, the world lab's way: under it from his feet up as deep as it is where he stands (WATER.cut figure px, eased between its bands: wadeCut; worldterrain.js
  //  drawnDepth: his tile's depth eased in from the drawn bank, none on the drawn bank); his body under it faint and wavering, the water's line about him
  //  a wavy ring of foam, a ripple spreading from him (the owner, 2026-11-16: "the water that wrap around unit looks too flat"))
  const tx=Math.floor(u.x/TILE),ty=Math.floor(u.y/TILE),inn=!S.fly&&!fl.air&&!u.wall&&tx>=0&&ty>=0&&tx<MW&&ty<MH,ground=inn?WorldGround.at(u.x,u.y):null,deck=ground?.onDeck,cut=ground?wadeAt(u.x,u.y,ground):0;
  if(o===P&&u.type==='hero'&&ctx.__tape?.hero){
    const look=dressedIn(dressClimAt(o.x,o.y),()=>spriteLook('hero',0,true,0,o.look().col)),L=u.stance?easeLook(look):u.afoot?footLook(look):look;
    if(ctx.__tape.hero.march(u,L,G,act,cut,fl.up)){
      if(cut)washed(()=>drawWading(s,x,y,sx,k,bx,by,cut,u.id,marchWalks(u),cam.x+x,cam.y+y,true));return}
  }
  if(solid){
    if(M3.march(u,o,L3,G,act,pose,cut,fl.up)){
      if(G.flag)G.top(M3.flag(G.flag,MARCH_BANNER,G.bare&&G.r.pole,!marchWalks(u)&&!L3.mount))
      if(cut)washed(()=>drawWading(s,x,y,sx,k,bx,by,cut,u.id,marchWalks(u),cam.x+x,cam.y+y,true));return}
    s=marchSprite(u,o,fl.pose??I?.pose??pose,true)}
  if(!K&&lowStance(u))s=loweredPic(s);// (seated, or knelt at a chore: REST.ease)
  if(!K&&u.drill)s=marchSprite(u,o,Drill.pose(u),false);// (at drill, world/drill.js: his blow's frame, his weapon in it)
  if(fl.air)MapFlight.shadow(x,y+fl.up,fl.air,s.width*k);
  if(K)wadeDraw(s,x,y,K.sx*k,k,bx,by,cut,u.id,marchWalks(u),cam.x+x,cam.y+y,()=>{G.back(K,0,0);K.draw();G.front(K,0,0)},K);
  else wadeDraw(s,x,y,sx,k,bx,by,cut,u.id,marchWalks(u),cam.x+x,cam.y+y,()=>{G.back(s,bx,by);if(H&&H.back)ctx.drawImage(H.w,bx+H.x,by+H.y);ctx.drawImage(s,bx,by);if(H&&!H.back){ctx.drawImage(H.w,bx+H.x,by+H.y);drawGrip(s,bx,by,marchLook(u,o))}G.front(s,bx,by)});
  if(!cut&&!S.fly&&!fl.air&&!deck&&!u.wall&&typeof grassOver==='function'){const ob=opaqueBox(s);grassOver(u.x,u.y,s.width*k/2,((ob[2]-ob[0]+1)/2+1)*k)}}// (on a bridge's deck: no water at his legs, no grass)
// (a man seated or knelt (u.stance: data/rest.js REST.ease) in the 2D view: his picture s let down on its legs, the camps' people's
// way (world/encampments.js CampFolk, ENCAMP.folk.sit), kept by his picture)
const lowStance=u=>!!u.stance&&!marchWalks(u)&&/^(rest|crouch)/.test(u.stance),LOW_PICS=new WeakMap();
function loweredPic(s){let c=LOW_PICS.get(s);if(!c){const [L,l]=ENCAMP.folk.sit,w=s.width,h=s.height,F=h-1-L;
  LOW_PICS.set(s,c=mkc(w,h,g=>{g.drawImage(s,0,0,w,F,0,L-l,w,F);g.drawImage(s,0,F,w,L,0,h-1-l,w,l)}))}return c}
/* a mount no one rides, on the map (a rider's left as he goes to his bed: world/gatefile.js): m.mount its rider's look, saddled as he
   rode it, walking or standing; in the 3D view a model of it (gfx/beast3d.js led) */
function drawMountAt(m,cam){subT(m);const L=m.mount,x=Math.round(m.x-cam.x),y=Math.round(m.y-cam.y),cut=wadeAt(m.x,m.y);if(ctx.__tape?.units?.beasts.led(m,L,cut))return;
  reduced(()=>{const s=horseSprite(L),k=WORLD_BATTLE.sprite/WORLD_BATTLE.scale,hop=m.walking&&marcherStep(m)%2?1:0,K=ctx.__tape?null:SpriteBake.mount(m,L);// (K: its model's picture, gfx/spritebake.js)
    if(K)wadeDraw(s,x,y,K.sx*k,k,-Math.floor(s.width/2),-s.height+2,cut,m.id,!!m.walking,m.x,m.y,()=>K.draw(),K);
    else wadeDraw(s,x,y,Math.cos(m.dir||0)<0?-k:k,k,-Math.floor(s.width/2),-s.height+2-hop,cut,m.id,!!m.walking,m.x,m.y)})}
// (a figure drawn by its feet at screen (x, y): its picture s scaled (sx, k), its corner (bx, by), body drawing it there (and what it
// carries; none: s alone); in water cut figure px up from its feet, cut off at the line and wading (drawWading, the water about map px
// (mx, my), where its feet are drawn); cut 0, as on dry ground; fig: its model's picture, drawn by body in s's place (gfx/spritebake.js
// BakedFigure: wider than a sprite's cell, its weapon in it), s then only the measure of the water about it)
function wadeDraw(s,x,y,sx,k,bx,by,cut,id,moving,mx,my,body,fig=null){ctx.save();ctx.translate(x,y);ctx.scale(sx,k);if(cut){ctx.beginPath();if(fig)ctx.rect(-96,-160,192,162-cut);else ctx.rect(bx-8,by-8,s.width+16,s.height+8-cut);ctx.clip()}
  if(body)body();else ctx.drawImage(s,bx,by);ctx.restore();if(cut)washed(()=>drawWading(s,x,y,sx,k,bx,by,cut,id,moving,mx,my,false,fig))}
// (a man in water (wadeDraw): his picture s drawn at (x, y) scaled (sx, k), its corner (bx, by); the water cut figure px up his body.
// Under the line his body faint and wavering; at it a darker band of water and a broken ring of foam, wavering; a ripple ring
// spreading from him, quicker while he moves; all of it only over the screen's px where water is drawn (the owner: "the water circle
// is draw over the land"), the ground each px shows read through the land's lift (worldterrain.js liftGround, drawnWet) about map px
// (mx, my), the point drawn at (x, y); none given, all of it; bare: the water alone, his body a model in it; fig: his body his
// model's picture (wadeDraw))
function drawWading(s,x,y,sx,k,bx,by,cut,id,moving,mx,my,bare=false,fig=null){const t=performance.now()/1000,W=WATER.draw,yl=s.height+by-cut;
  const R=Math.ceil((s.width/2+10)*k),Y0=Math.floor((yl-4)*k),Y1=Math.ceil((s.height+by+8)*k),wet=new Path2D();let any=false;
  if(my!=null&&typeof liftGround==='function'){const L=typeof LIFT_NOW==='number'?LIFT_NOW:0;
    for(let ly=Y0;ly<=Y1;ly++){let a=null;for(let lx=-R;lx<=R+1;lx++){const g=lx<=R&&liftGround(mx+lx+.5,my+ly+.5-L),on=g&&drawnWet(g.x,g.y);
      if(on&&a===null)a=lx;else if(!on&&a!==null){wet.rect(a,ly,lx-a,1);any=true;a=null}}}
    if(!any)return}else wet.rect(-R,Y0,2*R+1,Y1-Y0+1);
  if(!bare){ctx.save();ctx.translate(x,y);ctx.clip(wet);ctx.scale(sx,k);ctx.beginPath();if(fig)ctx.rect(-96,yl,192,cut+8);else ctx.rect(bx-8,yl,s.width+16,cut+8);ctx.clip();ctx.globalAlpha=W.under;
    if(fig)fig.draw(fig.pic,Math.round(Math.sin(t*3+id)*.8),1);else ctx.drawImage(s,bx+Math.round(Math.sin(t*3+id)*.8),by+1);ctx.restore()}
  ctx.save();ctx.translate(x,y);ctx.clip(wet);ctx.scale(k,k);const w=Math.max(6,Math.round(s.width*.55)),h=w>>1;
  ctx.fillStyle=W.shade;ctx.beginPath();ctx.ellipse(0,yl+1.5,h+1,2,0,0,Math.PI*2);ctx.fill();
  for(let i=-h;i<=h;i++){const wv=Math.sin(i*.9+t*6+id),a=1-Math.abs(i)/(h+1);if(wv<-.55)continue;ctx.fillStyle=`rgba(236,246,250,${(.35+.5*a).toFixed(2)})`;ctx.fillRect(i,Math.round(yl+(wv>.5?-1:0)),1,1)}
  const ph=(t*(moving?W.rippleMove:W.ripple)+id*.37)%1;ctx.strokeStyle=`rgba(236,246,250,${(.4*(1-ph)*(1-ph)).toFixed(2)})`;ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(0,yl+1,h+ph*w*W.spread,1+ph*1.6,0,0,Math.PI*2);ctx.stroke();
  ctx.restore()
}
// (the owner, 2026-10-31: "the army ring speed is based on the overall unit speed so it can keep centered") its rings drawn on the
// middle its men make (MarchArmy mid: each man's spot less his place in it, their median), so they go as the men go, and settle
// on the army's own as they do; no men formed near, on the army's own. Its army given (marchDraw), the outline of its men's ground
// instead (MarchOutline, MARCH_RING), drawn as the circles are, about its middle
function marchCircle(ents,o,cam,r=marchOuter(o),col=o===P?B?'#e4c777':travelDetectionColor(travelDetectionShown(travelDetectionState())):o.look().col,army=null){
  const L=army&&MARCH_RING.on&&army.units.length?army.ring||(army.ring=new MarchOutline()):null;
  // (MARCH_RING.draw off: no ring drawn, its outline kept for the rules all the same)
  if(L){L.update(army);if(!MARCH_RING.draw)return;ents.push({x:o.x,ly:o.y,y:o.y+L.top,f:()=>{const x=o.x-cam.x,y=o.y-cam.y;ctx.save();ctx.strokeStyle=col;ctx.lineWidth=1;ctx.globalAlpha=.55;L.path(L.out[0],x,y);ctx.stroke();
    ctx.globalAlpha=.28;ctx.setLineDash(RING_DASH);L.path(L.out[1],x,y);ctx.stroke();ctx.restore()}});return}
  if(!MARCH_RING.draw)return;const m=MARCH_ARMIES.get(o)?.mid,c=m&&Math.hypot(m.x-o.x,m.y-o.y)<r?m:o;
  ents.push({x:c.x,ly:c.y,y:c.y-r,f:()=>{ctx.save();ctx.strokeStyle=col;ctx.lineWidth=1;ctx.globalAlpha=.55;ctx.beginPath();ctx.arc(c.x-cam.x,c.y-cam.y,r,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=.28;ctx.setLineDash([3,4]);ctx.beginPath();ctx.arc(c.x-cam.x,c.y-cam.y,marchInteractRadius(o,r),0,Math.PI*2);ctx.stroke();ctx.restore()}});
}
