'use strict';
/* ---------- a man at a post up high in a fight on the map (the owner, 2026-12-27: "how the battle play out if the tower can stand
   only 1 unit? How can ground unit kill him? Should there be any mechanic for that?"; HIGH_POST, data/wallwatch.js) ----------
   A guard up on a tower, a wall's walk or his lord's house keeps his place when he is attacked (world/guardtalk.js GuardTalk.posts: up,
   his foot, his way); he came down to you before. From up there he shoots further, a man with no bow drops stones on those below
   him. Two ways to be rid of him: your shooters, his parapet taking half of what they do; or the way up to him, his house's door
   and its stairs inside, or the wall's stair and along the walk: as many at once as his place has room for (one on a tower's top),
   the rest waiting below, blade to blade up there. Hard hit with a foe up beside him he may throw down his weapon; with no bow
   left to reach him and no way up, he slips off after a while. The hand to hand of both sides fight whoever stands on the ground
   first (the owner: "The unit's battle AI will prioritize the fighting first"): no blade looks up at him while one does, and none
   climbs, but one you set on him yourself.
   u.high: up there, or on the way (off the field's ground: no ground, tree nor man moves him); u.perch: the man whose post it is;
   u.climb: one going for him ({p, st: go | up | top | down}); u.indoors: on a stair inside, seen by no one. B.high: this fight's,
   none in any other ---------- */
class Perch{
  // (q: his post (GuardTalk.posts); x, y, z: his place, field px and the px he is drawn up (u.z); foot: where one goes up, null none; way: [[x, y, z, unseen]] from it to him, none: his house's stairs, s s of them)
  constructor(a,q){const k=a.scale,z=WORLD_BATTLE.scale/WORLD_BATTLE.sprite,on=p=>[(p[0]-a.x0)*k,(p[1]-a.y0)*k,p[2]*z,p[3]],o=on([q.x,q.y,q.up]);
    Object.assign(this,{q,x:o[0],y:o[1],z:o[2],face:q.face||0,room:q.room||1,man:null,foot:null,way:null,s:0,len:0,stone:0,idle:0,asked:false});
    const f=q.foot&&a.field(q.foot);if(!f||!a.inside(f,12))return;this.foot=f;
    if(q.way){this.way=[...q.way.map(on),o];for(let i=1;i<this.way.length;i++)this.len+=this.step(i)}else this.s=clamp(q.up/HIGH_POST.stairs,...HIGH_POST.inside)}
  step(i){const a=this.way[i-1],b=this.way[i];return Math.hypot(b[0]-a[0],b[1]-a[1])}
  // (the place of the i-th up beside him: behind him, a blade's length off, on the side his way comes from)
  spot(i){const w=this.way,n=w&&w.length-2,a=w&&w.slice(0,-1).reverse().find(p=>Math.hypot(p[0]-this.x,p[1]-this.y)>4),d=a?Math.atan2(a[1]-this.y,a[0]-this.x):this.face+Math.PI,g=HIGH_POST.gap*WORLD_BATTLE.scale,s=i?(i&1?.9:-.9):0;return{x:this.x+Math.cos(d+s)*g,y:this.y+Math.sin(d+s)*g}}
}
class HighPost{
  // (fight b's, its men placed: each at a post up high on it)
  static begin(b,a){if(!HIGH_POST.on)return;const L=b.units.filter(u=>u.post&&u.post.up>0);if(!L.length)return;for(const u of L)this.man(b,a,u);b.high.keep()}
  // (u of fight b at his post up high, as it begins or later: world/watchcall.js)
  static man(b,a,u){const H=b.high||(b.high=new HighPost(b)),p=new Perch(a,u.post);p.man=u;u.perch=p;u.high=true;p.stone=sRand(HIGH_POST.stones.first);H.perches.push(p);Dismount.off(u,'none');u.dir=p.face;u.face=Math.cos(p.face)>=0?1:-1;const g=b.groups[u.grp];if(g&&g.units.every(v=>v.perch))g.placed=true;return H}
  constructor(b){this.b=b;this.perches=[];this.next=0}
  // (whom his place in the grid of men can be met from: two up at one place, or two on the ground; far: a blade can't reach from u to e, one up and one not)
  static far(u,e){return !!(u.high||e.high)&&(u.perch||u.climb?.p)!==(e.perch||e.climb?.p)}
  // (u fights hand to hand: no bow, or none left in it)
  static blades(u){return !u.s.range||!!u.empty||!!u.inMelee}
  // (whether u may take e for his foe: a man on the ground with a blade none up there, and one up there none but those beside him; shooters any. commander.js ArmyTactics.local, every pick of a foe)
  static meets(u,e){return !HighPost.far(u,e)||!HighPost.blades(u)&&!(u.climb&&u.high)}
  // (a shot at him from below: his parapet)
  cover(e,by){return e.perch&&!(by&&by.high)?HIGH_POST.cover:1}
  // (who can go up: a man on his own legs, not a beast, an engine nor one on the wing)
  static climbs(u){return !u.s.big&&!u.s.beast&&!ST[u.type]?.beast&&!u.high&&!u.climb&&!u.rout&&!withdrawing(u)&&!(u.stun>0)&&!BattleFlight.flies(u)&&HighPost.blades(u)&&!(u.noClimb>B.t)&&!(u.hero&&MANUAL_HERO)}
  // (his foes who still fight)
  foes(m){return this.b.units.filter(u=>u.hp>0&&!u.left&&!u.rout&&!withdrawing(u)&&battleEnemy(u,m))}
  /* ---- each look (HIGH_POST.look s): who goes up. Those free to: the ones you set on him, at once; the rest once none of theirs
     is left standing on the ground, if they are not told to hold; the nearest first, a rider and your hero last. No one able to
     reach him, now or ever: HIGH_POST.idle s, and he is gone ---- */
  step(dt){if(this.b.over||(this.next-=dt)>0)return;const X=HIGH_POST;this.next=X.look;
    for(const p of this.perches){const m=p.man;if(m.hp<=0||m.left)continue;const F=this.foes(m);if(!F.length)continue;
      const up=F.filter(u=>u.climb&&u.climb.p===p&&u.climb.st!=='down'),clear=!this.b.units.some(u=>u.hp>0&&!u.left&&!u.rout&&!u.high&&!u.wildlife&&battleEnemy(u,F[0])),g=u=>this.b.groups[u.grp];
      const set=u=>{const o=g(u);return !!o&&(o.targetUnitId!=null&&o.targetUnitId===m.id||o.targetGroupId!=null&&o.targetGroupId===m.grp)},free=u=>{const o=g(u);return !o||!o.player||aiHas(o)||o.order==='charge'||o.hasTarget};
      const can=p.foot?F.filter(u=>HighPost.climbs(u)&&this.gets(u,p)):[],far=u=>Math.hypot(u.x-p.foot.x,u.y-p.foot.y)+(u.hero?X.last:0)+(u.s.mounted?X.last/2:0);
      if(this.idles(p,m,F,up.length)){this.come(m);continue}
      if(up.length<p.room)for(const u of can.filter(u=>set(u)||clear&&free(u)).sort((a,b)=>far(a)-far(b)).slice(0,p.room-up.length))this.send(u,p);
      if(up.length||can.length||F.some(u=>!HighPost.blades(u)))p.idle=0;else if((p.idle+=X.look)>=X.idle)this.away(m,'Slips away')}}
  /* (up there to help, not the man attacked, and no foe of his within his bow's or his stones' reach for GUARD_TALK.hear.come s: he comes down to
     them (the owner, 2027-01-02: "Guard at balcony ... not join the fight")) */
  idles(p,m,F,up){const X=HIGH_POST,C=GUARD_TALK.hear;if(!C.on||!p.foot||p.q===G.enc?.ref?.postsAt?.[0])return false;const bow=!HighPost.blades(m),r=bow?m.s.range*X.range:X.stones.r*WORLD_BATTLE.scale,o=bow?m:p.foot;
    if(up||F.some(u=>Math.hypot(u.x-o.x,u.y-o.y)<=r)){p.calm=0;return false}return(p.calm=(p.calm||0)+X.look)>=C.come}
  // (off his post and down: by the stairs inside, unseen, out at the door, or along the wall and down its stair; then a man like any, and after the fight home by that door)
  come(u){const p=u.perch,g=this.b.groups[u.grp];if(!p||!p.foot)return;this.perches=this.perches.filter(q=>q!==p);u.perch=null;u.post.up=0;u.post.home={x:p.q.foot.x,y:p.q.foot.y};
    u.climb={p,st:'down',t:p.way?p.len:p.s};u.shot=null;u.tgt=null;if(g){g.placed=false;g.ax=p.foot.x;g.ay=p.foot.y;if(!g.resolve&&!steady(u))g.resolve=new BattleResolve(g.id,u.team,[u])}}
  // (a way for him over the ground to its foot)
  gets(u,p){const g=B.terrain?.route?.[routeWho(u.s)];return !g||!!routeFlood(g,routeIx(g,u.x,u.y))[routeNear(g,routeIx(g,p.foot.x,p.foot.y))]}
  send(u,p){u.climb={p,st:'go',t:0,best:Infinity};u.shot=null;u.tgt=null}
  // ---- a man's moment here (actors.js Actor.turns, battle.js your hero's): true, it is spent
  turn(u,dt){if(u.perch)return this.watch(u,u.perch,dt);const c=u.climb;return !!c&&this[c.st](u,c,dt)}
  // (down, stunned, a blow wound up: his, as any man's)
  held(u,dt){if(PHYSICS.on&&physDown(u,dt))return true;if(u.stun>0){u.stun-=dt;return true}return !!u.wind&&Actor.of(u).winding(dt)}
  look(u,e){const dx=e.x-u.x;u.dir=Math.atan2(e.y-u.y,dx);if(Math.abs(dx)>2)u.face=dx>0?1:-1}
  // (a blow at e beside him: a character's own, a shooter's sidearm, a man's)
  blow(u,e,dt){const A=Actor.of(u);this.look(u,e);u.tgt=e;u.shot=null;if(isChar(u)){const M=CharacterMind.of(u);M.timers(dt);if(M.own(dt))return;if(u.cd<=0)M.strike(e)}else if(u.cd<=0){if(u.s.range)A.blade(e);else A.attack(e)}}
  watch(u,p,dt){const X=HIGH_POST;u.spdNow=0;u.moving=false;
    if(u.rout){this.away(u,'Flees');return true}
    if(this.held(u,dt))return true;const e=this.b.units.find(o=>o.climb&&o.climb.p===p&&o.climb.st==='top'&&o.hp>0&&battleEnemy(o,u));
    if(e){if(!p.asked&&u.hp<=u.max*X.yield.hp){p.asked=true;if(Math.random()<X.yield.odds){u.yields=true;this.away(u,'Yields');return true}}this.blow(u,e,dt);return true}
    if(!HighPost.blades(u)){if((u.rt-=dt)<=0||!u.tgt||u.tgt.hp<=0||u.tgt.high){u.rt=.4;u.tgt=this.mark(u,u.s.range*X.range)}
      const t=u.tgt,dx=t?t.x-u.x:0,dy=t?t.y-u.y:0;if(t)this.look(u,t);Actor.of(u).shot(null,t,!!t&&Math.hypot(dx,dy)<=u.s.range*X.range,false,dx,dy,0,0,dt,isChar(u)?charStrike:null)}
    else if((p.stone-=dt)<=0){const t=this.mark(u,X.stones.r*WORLD_BATTLE.scale,p.foot);p.stone=t?sRand(X.stones.every):.4;if(t)this.drop(u,t)}
    return true}
  // (the foe nearest him within r field px, or nearest his way's foot)
  mark(u,r,f){let b=null,bd=r;for(const e of this.b.units){if(e.hp<=0||e.left||e.high||e.rout||!battleEnemy(e,u)||!seenBy(u.team,e))continue;const d=Math.min(Math.hypot(e.x-u.x,e.y-u.y),f?Math.hypot(e.x-f.x,e.y-f.y):Infinity);if(d<bd){bd=d;b=e}}return b}
  // (a stone let fall on him)
  drop(u,e){this.look(u,e);u.atkAt=B.t;u.atkStyle='swing';if(B.sight)sightStruck(u,e);const fall=()=>this.stone(u,e);if(LANDING.on)Landing.blow(u,fall,LANDING.stone);else fall()}
  stone(u,e){if(e.hp<=0)return;Actor.of(e).wound(sRand(HIGH_POST.stones.hurt),1,'blunt',u,true);
    for(let i=0;i<4;i++){const a=Math.random()*6.283;vfx({k:'dust',x:e.x+Math.cos(a)*8,y:e.y+Math.sin(a)*4,vx:Math.cos(a)*20,vy:-8-Math.random()*10,r:2,grow:6,life:.6,col:'176,168,156'})}
    if(sfxOn())sfxAt('hit',e.x,e.y,{vol:.5});B.floats.push({x:e.x,y:e.y-fxUp(22),t:'Stone!',life:.8,c:'#e0c8a0'})}
  // (off his post, alive: he yields, flees or slips off)
  away(u,say){B.floats.push({x:u.x,y:u.y-u.z*WORLD_BATTLE.sprite-fxUp(20),t:say,life:1.2,c:'#e8d8a0'});leaveField(u)}
  // ---- one going for him: to the foot (a foe on the ground close by, and he turns on him instead), up, there, and down again
  live(p){return p.man.hp>0&&!p.man.left}
  go(u,c,dt){const X=HIGH_POST,k=WORLD_BATTLE.scale,p=c.p,f=p.foot,quit=s=>{u.climb=null;if(s)u.noClimb=B.t+s;return false},g=this.b.groups[u.grp];
    if(!this.live(p)||u.rout||withdrawing(u))return quit(0);if(g&&g.player&&!aiHas(g)&&relocating(u,g))return quit(X.give);
    for(const e of this.b.units)if(e.hp>0&&!e.high&&!e.rout&&!e.left&&battleEnemy(e,u)&&Math.hypot(e.x-u.x,e.y-u.y)<X.near*k&&seenBy(u.team,e))return quit(0);
    if(isChar(u))CharacterMind.of(u).timers(dt);if(this.held(u,dt))return true;const d=Math.hypot(f.x-u.x,f.y-u.y);
    if(d<=X.at*k){Dismount.off(u,'order');Object.assign(c,{st:'up',t:0});u.high=true;u.shot=null;return true}
    if(d<c.best-4){c.best=d;c.t=0}else if((c.t+=dt)>X.give)return quit(X.give*2);
    Actor.of(u).march(g,u.s,f.x,f.y,0,dt);return true}
  // (called off up there: his place fallen, running, falling back, or sent elsewhere by you)
  off(u){const g=this.b.groups[u.grp];return u.rout||withdrawing(u)||!!g&&g.player&&!aiHas(g)&&relocating(u,g)}
  up(u,c,dt){this.pass(u,c,dt);if(!this.live(c.p)||this.off(u))c.st='down';else if(this.at(c)>=1){c.st='top';c.i=this.b.units.filter(o=>o!==u&&o.hp>0&&o.climb&&o.climb.p===c.p&&o.climb.st==='top').length;u.cd=Math.max(u.cd||0,.3)}return true}
  top(u,c,dt){const m=c.p.man;u.spdNow=0;const off=this.off(u);if(off||!this.live(c.p)){if(off||(c.w=(c.w||0)+dt)>HIGH_POST.rest)c.st='down';return true}if(!this.held(u,dt))this.blow(u,m,dt);return true}
  down(u,c,dt){this.pass(u,c,-dt);if(this.at(c)<=0){this.ground(u,c.p);u.noClimb=B.t+1}return true}
  // (dt s along his way, t: field px of it gone, or s inside)
  pass(u,c,dt){const p=c.p;u.shot=null;u.tgt=null;c.t=clamp(c.t+dt*(p.way?HIGH_POST.pace*WORLD_BATTLE.scale:1),0,p.way?p.len:p.s);u.spdNow=p.way?u.s.spd:0;c.v=Math.sign(dt)}
  at(c){const p=c.p;return p.way?c.t/Math.max(1,p.len):c.t/p.s}
  ground(u,p){u.climb=null;u.high=u.indoors=u.lifted=false;u.z=0;if(p.foot){u.x=p.foot.x;u.y=p.foot.y}}
  /* ---- each man up there where he is, whatever would move him (worldbattle.js clamp, the last word on every place), drawn up at
     his height; the fallen and the gone let go ---- */
  keep(){for(const u of this.b.units){if(!u.high)continue;if(u.hp<=0&&u.left){u.high=u.indoors=false;continue}if(u.hp<=0)continue;const c=u.climb,p=u.perch||c.p;let x=p.x,y=p.y,z=p.z,hid=false;
      if(c&&c.st==='top'){const q=p.spot(c.i||0);x=q.x;y=q.y}
      else if(c&&!p.way){x=p.foot.x;y=p.foot.y;z=0;hid=true}
      else if(c){let t=c.t,i=1;while(i<p.way.length-1&&t>p.step(i)){t-=p.step(i);i++}const a=p.way[i-1],b=p.way[i],s=clamp(t/Math.max(1,p.step(i)),0,1);x=a[0]+(b[0]-a[0])*s;y=a[1]+(b[1]-a[1])*s;z=a[2]+(b[2]-a[2])*s;hid=!!b[3];if(b[0]!==a[0]||b[1]!==a[1]){u.dir=Math.atan2((b[1]-a[1])*(c.v||1),(b[0]-a[0])*(c.v||1));if(Math.abs(Math.cos(u.dir))>.3)u.face=Math.cos(u.dir)>0?1:-1}}
      u.x=x;u.y=y;u.z=z;u.kx=u.ky=0;u.hid=0;u.lifted=true;u.indoors=hid}}
  // (the fight over: those up there back at the foot of the way they came by)
  static finish(b){for(const u of b.units)if(u.climb&&u.high)b.high.ground(u,u.climb.p)}
}
