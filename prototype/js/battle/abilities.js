'use strict';
/* ---------- abilities in battle: one way for every caster (the list: data/abilities.js; who has which: Unit.actives,
   characters.js). Each caster pays from its own breath and mana: your hero from hers (heroState: her skill tree tunes each
   ability, abil), a champion (a companion, a lord, a chieftain) from its own (champ, commander.js). One cast for each ability,
   one chooser for the moment (chooseAbility), for your hero and every champion alike. ---------- */
const NO_TUNE={r:1,dmg:1,stun:0,dur:0};
// a caster's kit for an ability: its state (breath, mana, cooldowns, a leap or dash under way), the ability as it casts it (its
// tuning), how it strikes (your hero's blows can crit and train her), whether it can pay (keep: leave a little breath), and paying
function kitOf(u,id){
  const wx=Weather.skillMul(id,B.env&&B.env.w);// (the field's weather: a fireball weaker in the rain, data/weather.js WEATHER.skills)
  if(u.hero){const X=heroState(),A=abil(id);return{u,st:X,A,sm:(ABILITIES[id].magic?spellMul():1)*wx,hero:true,
    strike:(e,m,o)=>heroHit(e,m,o||{}),
    can:keep=>X.sp>=A.sp+(keep&&A.sp?CHAR_AI.keepSp:0)&&X.mp>=A.mp,
    pay:()=>{if(!spend(A.sp,A.mp))return false;if(A.mp)train('spell',1.5);return true}}}
  const C=ChampionMind.stateOf(u),ch=u.unit&&u.unit.isChar?u.unit:null,sp=ch?ch.skill('spell'):0,A=ch?abilOf(ch.o,id,sp):{...ABILITIES[id],...NO_TUNE};
  return{u,st:C,A,sm:(ABILITIES[id].magic?1+.04*sp:1)*wx,hero:false,
    strike:(e,m,o)=>{o=o||{};if(o.crit&&Math.random()<o.crit)m*=1.8;hit(u,e,u.s.dmg*m,o.dt);if(o.kb)knock(e,u.x,u.y,o.kb);if(o.stun)stun(e,o.stun)},
    can:keep=>C.sp>=A.sp+(keep&&A.sp?CHAR_AI.keepSp:0)&&C.mp>=A.mp,
    pay:()=>{if(C.sp<A.sp||C.mp<A.mp)return false;C.sp-=A.sp;C.mp-=A.mp;if(A.sp)C.spT=0;return true}}}
const foesOf=u=>B.units.filter(e=>battleEnemy(e,u)&&e.hp>0);
const alliesOf=u=>B.units.filter(o=>battleFriend(o,u)&&o.hp>0&&o!==u);
const withinOf=(x,y,r,list)=>list.filter(e=>Math.hypot(e.x-x,e.y-y)-(e.s.big?12:0)<=r);
// where it aims: your hero, where she aims (the cursor with the manual control, B.aiAim under command); a champion, at its target
const aimOf=(K,at,d)=>K.hero?aimPoint(d):at||{x:K.u.x+(K.u.face||1)*d,y:K.u.y};
const angleOf=(K,at)=>K.hero?B.aim:Math.atan2(at.y-K.u.y,at.x-K.u.x);
// (a cast's name over its caster: the float as ever, its caster kept beside it for the drawing alone (gfx/vfx.js sayOf, drawFloats: one
// name a caster on the screen, the same cast by several near merged, clear of the groups' plates; the owner, 2026-12-20))
const castSay=(u,t,c)=>B.floats.push(sayOf({x:u.x,y:u.y-fxUp(28),t,life:.8,c:c||sideCol(u,'say')},u));
/* War Banners (data/abilities.js SKILL_RULES banner; the owner, 2026-12-21: "now build batch C, the skill fixes"): B.banners, one a
   side, {x, y, r, t, T, team}, a new one in place of its side's old; each frame (battle.js, with a hero or none) its time runs and
   every friend of its side within r is warded (wardT at least linger s), so one who walks in later is warded too, one who walks out
   not for long */
const Banners={
  of(u){return B.banners?.find(b=>battleFriend(b.team,u))||null},
  plant(u,r,t){const L=B.banners||(B.banners=[]),b={x:u.x,y:u.y,r,t,T:t,team:u.team},i=L.findIndex(o=>o.team===u.team);if(i>=0)L[i]=b;else L.push(b);this.ward(b);return b},
  ward(b){const k=SKILL_RULES.banner.linger;for(const o of B.units)if(o.hp>0&&battleFriend(b.team,o)&&Math.hypot(o.x-b.x,o.y-b.y)<b.r)o.wardT=Math.max(o.wardT||0,k)},
  step(dt){const L=B.banners;if(!L)return;for(let i=L.length-1;i>=0;i--){const b=L[i];if((b.t-=dt)<=0)L.splice(i,1);else this.ward(b)}}};
// each ability's cast: u, its kit K, where it aims (at)
const CAST={
  whirl(u,K){const A=K.A,re=u.s.reach||12;vfxOn(u,()=>vfx({k:'swirl',x:u.x,y:u.y-fxUp(6),r:(re+12)*A.r,a:0,life:.38,col:u.team?'#ffb0a0':'#ffe9a8'}));vfxRing(u.x,u.y,(re+10)*A.r,dustCol(),.35);B.rings.push(fxAt({x:u.x,y:u.y-fxUp(6),r:(re+12)*A.r,life:.35,max:.35,col:u.team?'255,150,130':'255,236,170'},fxUp(6)));let n=0;
    for(const e of withinOf(u.x,u.y,(re+14)*A.r,foesOf(u))){K.strike(e,1.3*A.dmg,{kb:18});n++}
    if(n){if(K.hero)K.st.stop=.05;shakeIt(2)}},
  leap(u,K,at){const p=aimOf(K,at,80),dd=Math.hypot(p.x-u.x,p.y-u.y),m=Math.min(1,100/Math.max(1,dd));
    K.st.leap={sx:u.x,sy:u.y,tx:clamp(u.x+(p.x-u.x)*m,8,BW-8),ty:clamp(u.y+(p.y-u.y)*m,fieldTop(),fieldBot()),t:0,dur:.32};K.st.inv=.36;Landing.pose(u,'crush',Landing.own(u,.32))},
  cry(u,K){const A=K.A,heartened=[];B.rings.push(fxAt({x:u.x,y:u.y-6,r:90*A.r,life:.5,max:.5,col:'232,185,74'},6));
    for(const o of B.units){if(o.hp<=0)continue;const d=Math.hypot(o.x-u.x,o.y-u.y);if(battleFriend(o,u)&&d<90*A.r){o.buffT=6+A.dur;heartened.push(o)}if(battleEnemy(o,u)&&!o.hero&&d<70*A.r)stun(o,.8+A.stun)}moraleCry(heartened);
    vfxRing(u.x,u.y,70*A.r,'232,185,74',.5);vfxRing(u.x,u.y,100*A.r,'255,220,120',.7);for(const o of B.units)if(battleFriend(o,u)&&o.hp>0&&Math.hypot(o.x-u.x,o.y-u.y)<90*A.r)vfxOn(o,()=>vfxBurst(o.x,o.y-fxUp(8),2,'#ffd25a',5,15,'ember',25));
    castSay(u,'WAR CRY',u.team?'#ff9a90':'#e8b94a');shakeIt(2)},
  quake(u,K){const A=K.A,R=50*A.r;vfxCracks(u.x,u.y,8,R*.7);vfxRing(u.x,u.y,R*1.2,'170,130,90',.55);vfxBurst(u.x,u.y,10,'#a88a60',30,90,'spark',40);for(let i=0;i<8;i++){const b=rnd(0,6.283);vfx({k:'dust',x:u.x+Math.cos(b)*R*.5,y:u.y+Math.sin(b)*R*.25,vx:Math.cos(b)*30,vy:Math.sin(b)*12,r:rnd(3,5),grow:12,life:rnd(.6,.9),col:dustCol()})}B.rings.push(fxAt({x:u.x,y:u.y-4,r:R,life:.45,max:.45,col:'200,160,110'},4));fx(u.x,u.y,'#c8b48a',12);
    for(const e of withinOf(u.x,u.y,R,foesOf(u)))K.strike(e,1.6*A.dmg,{kb:8,stun:1+A.stun,dt:'blunt'});epicShake(5)},
  dash(u,K,at){const a=angleOf(K,at||{x:u.x+1,y:u.y});K.st.dash={sx:u.x,sy:u.y,tx:clamp(u.x+Math.cos(a)*80,8,BW-8),ty:clamp(u.y+Math.sin(a)*80,fieldTop(),fieldBot()),t:0,dur:.2,hit:[],mult:1.6*K.A.dmg};
    K.st.inv=.25;u.face=Math.cos(a)>=0?1:-1;Landing.pose(u,'lunge',Landing.own(u,.1))},
  volley(u,K,at){const A=K.A;if(K.hero)heroSpendShots(4);const c=aimOf(K,at,130);
    for(let k=0;k<8;k++){const an=Math.random()*6.283,rr=Math.random()*28*A.r,px=c.x+Math.cos(an)*rr,py=c.y+Math.sin(an)*rr;
      fireBolt(u,Math.atan2(py-u.y,px-u.x),u.s.dmg*.7*A.dmg,{...u.s,magic:false,flat:false,bolt:'#ffe08a',heroShot:K.hero,dt:'pierce'},Math.hypot(px-u.x,py-u.y),{exact:true,speed:ARC_SPEED*(1.1+Math.random()*.3)})}},
  fireball(u,K,at){const A=K.A;fireBolt(u,angleOf(K,at),u.s.dmg*2*A.dmg*K.sm,{...u.s,range:140,magic:true,burst:true,bolt:'#ff7a30',splash:32*A.r,splashMul:.7,dt:'fire'},K.hero?cursorDist(u):Math.hypot(at.x-u.x,at.y-u.y))},
  nova(u,K){const A=K.A,R=60*A.r;vfxRing(u.x,u.y,R,'190,230,255',.5);vfxOn(u,()=>vfx({k:'glow',x:u.x,y:u.y-fxUp(6),r:R*.6,area:true,life:.3,col:'#bfe6ff'}));vfxOn(u,()=>vfxBurst(u.x,u.y-fxUp(4),18,'#e4f6ff',80,170,'spark'));for(let i=0;i<24;i++){const b=rnd(0,6.283),d=rnd(6,R);vfx({k:'frost',x:u.x+Math.cos(b)*d,y:u.y+Math.sin(b)*d*.5,life:rnd(2,3.5)})}B.rings.push(fxAt({x:u.x,y:u.y-6,r:R,life:.5,max:.5,col:'150,210,255'},6));
    for(const e of withinOf(u.x,u.y,R,foesOf(u))){K.strike(e,1.4*A.dmg*K.sm,{kb:4,dt:'frost'});e.slow=Math.max(e.slow||0,3+A.dur)}},
  heal(u,K){const A=K.A;u.hp=Math.min(u.max,u.hp+u.max*.3*A.dmg*K.sm);B.rings.push(fxAt({x:u.x,y:u.y-6,r:90*A.r,life:.5,max:.5,col:'140,230,140'},6));
    for(const o of alliesOf(u))if(Math.hypot(o.x-u.x,o.y-u.y)<90*A.r){o.hp=Math.min(o.max,o.hp+o.max*.2*A.dmg*K.sm);vfxOn(o,()=>vfxBurst(o.x,o.y-fxUp(6),3,'#9af09a',3,10,'ember',30))}
    vfxOn(u,()=>vfxBurst(u.x,u.y-fxUp(8),10,'#b8ffb0',5,20,'ember',35));vfxOn(u,()=>vfx({k:'glow',x:u.x,y:u.y-fxUp(8),r:18,life:.35,col:'#8ae08a'}));castSay(u,'HEAL','#8ae08a')},
  banner(u,K){const A=K.A,R=100*A.r;Banners.plant(u,R,10+A.dur);vfxRing(u.x,u.y,R*.8,'232,185,74',.6);vfxOn(u,()=>vfxBurst(u.x,u.y-fxUp(14),12,'#ffe08a',10,40,'ember',30));castSay(u,'BANNER','#e8b94a')}
};
// cast it: paid and cooled down, or false (your hero's own checks first: combat.js castSkill; what a weapon art needs there first:
// weaponarts.js ART_NEEDS; what its cast tells, with its event)
// (a charged or chanted one (data/abilities.js SKILL_CHANT) begins here, told by the event chant, and goes off when its time is up:
// chantStep; your hero's aim the one she holds then, a champion's the point he chose now)
function castAbility(u,id,at){
  const K=kitOf(u,id);if(K.st.cds[id]>0||Weather.skillBan(id,B.env&&B.env.w)||ART_NEEDS[id]&&!ART_NEEDS[id](u,K)||!K.pay())return false;K.st.cds[id]=K.A.cd;
  const say=()=>{if(!K.hero&&!['cry','heal','banner'].includes(id))castSay(u,ABILITIES[id].n)},W=chantOf(id)||artWarn(u,id);
  if(W){const C=K.st.chant={id,at,t:0,T:W.t,look:W.look};if(at&&!K.hero)u.face=at.x>=u.x?1:-1;say();battleEvent('chant',{u,id,c:C});return true}
  castGo(u,id,K,at);say();return true}
// (a foe's weapon art shown before it lands (data/abilities.js SKILL_RULES tell): a short wind-up as a chant's, raised high, broken
// by a stun; your side's and your hero's land at once)
const artWarn=(u,id)=>{const X=SKILL_RULES.tell,t=X.on&&!u.hero&&ABILITIES[id].wpn&&X.t[id];return t&&battleEnemy(u,0)?{t,look:X.look}:null};
// (it goes off: its cast, told by the event cast)
// (one struck with a weapon or the whole body does its work as the blow lands: landing.js)
function castGo(u,id,K,at){return Landing.art(u,id,K.st,at,()=>castDo(u,id,K,at))||castDo(u,id,K,at)}
function castDo(u,id,K,at){const x=CAST[id](u,K,at);battleEvent('cast',{u,id,st:K.st,at,A:K.A,...x});return true}
// a charge or a chant under way (your hero's and a champion's): he stands, its time running; stunned or down, it breaks, lost with
// its cost (the event chantbreak); true while it owns him
function chantStep(u,st,dt){const C=st.chant;
  if(u.stun>0||u.hp<=0){st.chant=null;C.done=true;if(u.hp>0)B.floats.push({x:u.x,y:u.y-fxUp(26),t:'Interrupted',life:.8,c:'#98a0ba'});battleEvent('chantbreak',{u,id:C.id,c:C});return false}
  C.t+=dt;u.spdNow=0;if(C.t>=C.T){st.chant=null;C.done=true;castGo(u,C.id,kitOf(u,C.id),C.at)}return true}
// a leap or a dash under way (your hero's and a champion's): true while it lasts
function leapStep(u,st,dt){
  const L=st.leap;L.t+=dt;const p=Math.min(1,L.t/L.dur);if(Math.random()<.6)vfxGhost(u);u.x=L.sx+(L.tx-L.sx)*p;u.y=L.sy+(L.ty-L.sy)*p;u.z=Math.sin(Math.PI*p)*16;
  if(p>=1){st.leap=null;u.z=0;const K=kitOf(u,'leap'),A=K.A,R=34*A.r;B.rings.push(fxAt({x:u.x,y:u.y-fxUp(4),r:R,life:.4,max:.4,col:'255,190,90'},fxUp(4)));vfxCracks(u.x,u.y,6,R*.8);vfxRing(u.x,u.y,R*1.1,'190,160,110',.5);for(let i=0;i<10;i++){const b=rnd(0,6.283);vfx({k:'dust',x:u.x,y:u.y,vx:Math.cos(b)*rnd(40,90),vy:Math.sin(b)*rnd(15,35),r:rnd(2,4),grow:12,life:rnd(.5,.8),col:dustCol()})}
    battleEvent('land',{u,r:R});let n=0;for(const e of withinOf(u.x,u.y,R,foesOf(u))){K.strike(e,1.5*A.dmg,{kb:14,stun:1+A.stun,dt:'blunt'});n++}epicShake(4);if(n&&K.hero)st.stop=.06}
  return true}
function dashStep(u,st,dt){
  const D=st.dash,K=kitOf(u,'dash');D.t+=dt;vfxGhost(u);const p=Math.min(1,D.t/D.dur);u.x=D.sx+(D.tx-D.sx)*p;u.y=D.sy+(D.ty-D.sy)*p;fx(u.x,u.y,'#e8e4d0',1);
  for(const e of foesOf(u))if(!D.hit.includes(e)&&Math.hypot(e.x-u.x,e.y-u.y)-(e.s.big?12:0)<14){D.hit.push(e);K.strike(e,D.mult,{kb:10})}
  if(p>=1)st.dash=null;return true}
// when each fits (in the order they are weighed): a point to aim at, true (where it stands), or nothing. c: the moment
const ABILITY_WHEN={
  heal:(u,K,c)=>u.hp<u.max*.45||c.mine.filter(o=>o.hp<o.max*.5&&Math.hypot(o.x-u.x,o.y-u.y)<90*K.A.r).length>=3,
  whirl:(u,K,c)=>c.near(u.x,u.y,((u.s.reach||12)+14)*K.A.r,c.foes)>=2,
  quake:(u,K,c)=>c.near(u.x,u.y,50*K.A.r,c.foes)>=3,
  nova:(u,K,c)=>c.near(u.x,u.y,60*K.A.r,c.foes)>=3,
  leap:(u,K,c)=>{const k=c.knot(34*K.A.r),dd=k&&Math.hypot(k.x-u.x,k.y-u.y);return k&&k.n>=2&&dd>40&&dd<110?k:null},
  dash:(u,K,c)=>c.d>30&&c.d<85?c.close:null,
  fireball:(u,K,c)=>{const k=c.knot(32*K.A.r);return k&&(k.n>=2||c.d>60)&&Math.hypot(k.x-u.x,k.y-u.y)<140?k:null},
  volley:(u,K,c)=>{const k=c.knot(28*K.A.r);return k&&k.n>=3&&Math.hypot(k.x-u.x,k.y-u.y)<200?k:null},
  cry:(u,K,c)=>c.near(u.x,u.y,90*K.A.r,c.mine)>=4&&c.d<120,
  banner:(u,K,c)=>!Banners.of(u)&&c.near(u.x,u.y,100*K.A.r,c.mine)>=5&&c.d<150
};
const ABILITY_ORDER=['heal','whirl','quake','nova','leap','dash','fireball','volley','cry','banner'];
// a bow in hand: your hero's weapon, a champion's kind
const hasBow=u=>u.hero?isBow():!!u.s.range;
// whom his aimed and moving skills (a leap, a dash, a fireball, a volley) may go for: your hero and companions sent at a foe, only
// that foe's formation (no leaping off onto another knot on the way); else anyone. Skills cast where he stands count everyone near
function abilityFoes(u){const g=u.grp&&B.groups[u.grp],all=foesOf(u);if(!(g&&g.player&&isChar(u)&&g.hasTarget))return all;const m=g.targetMembers().filter(e=>e.hp>0&&!e.rout);return m.length?m:all}
// the ability that fits the moment, of those this unit has, ready and paid for; cast it. True if cast
function chooseAbility(u){
  if(u.grp&&relocating(u,B.groups[u.grp]))return false;// (on the move: actors.js)
  const ids=u.unit?u.unit.actives():[];if(!ids.length)return false;const foes=foesOf(u);if(!foes.length)return false;
  const mine=alliesOf(u),near=(x,y,r,list)=>withinOf(x,y,r,list).length;
  const aim=abilityFoes(u),close=aim.reduce((a,e)=>Math.hypot(e.x-u.x,e.y-u.y)<Math.hypot(a.x-u.x,a.y-u.y)?e:a),d=Math.hypot(close.x-u.x,close.y-u.y);
  const knot=r=>{let best=null,bn=0;for(const e of aim){const n=near(e.x,e.y,r,foes);if(n>bn){bn=n;best=e}}return best&&{x:best.x,y:best.y,n:bn}};
  const c={foes,mine,near,close,d,knot};
  for(const id of ABILITY_ORDER){if(!ids.includes(id))continue;const S=ABILITIES[id],K=kitOf(u,id);
    if(K.st.cds[id]>0||Weather.skillBan(id,B.env&&B.env.w)||!K.can(true)||S.melee&&hasBow(u)||S.needs==='bow'&&(!hasBow(u)||K.hero&&heroShotsLeft()<4))continue;
    if(S.wpn&&(!artHeld(u,S)||S.shots&&!artShots(u,S.shots)))continue;// (a weapon art: its weapon in hand, its arrows: weaponarts.js)
    const at=ABILITY_WHEN[id](u,K,c);if(!at)continue;const p=at===true?null:at;
    if(K.hero){if(p)CharacterMind.of(u).aimAt(p);castSkill(id);return K.st.cds[id]>0}
    return castAbility(u,id,p||{x:close.x,y:close.y})}
  return false}
