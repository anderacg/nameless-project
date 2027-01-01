'use strict';
const bossPowerMul=id=>{const R=id&&BOSSES.kinds[id];return R?Math.sqrt(R.hp*R.dmg):1};
/* ---------- the bosses (data/bosses.js BOSSES; doc/BOSSES_DESIGN.md): where each lives, the fight that has it, and its mind ----------
   Bosses: each boss's home, found the first time a fight at a site of its kind is asked about (home) and kept with the world
   (W.bosses: home, the site's index; dead, the day it fell; saved only once there is any); meet (battle/engage.js startEncounter):
   a fight at a living boss's home is its fight (e.boss), a cave's fighter swapped for it (BOSSES swap, keep); open (battle/setup.js
   open): its fighter made the boss (BossMind); spoils (battle/resolution.js, a won fight): its piece, for sure, and it stays dead.
   BossMind: over the mind its kind already has (a beast's pack or brute way, beastmind.js; a chieftain's, charmind.js), each frame
   (battle.js stepBattle): its phases by its health (rage, a move begun once), its moves (a wind-up it stands through, its telegraph
   filling (gfx/bossfx.js); a stun breaks one that breaks; then where it lands, and a rest it stands through), its rocks in flight,
   its fall. Its fighter holds while a move owns it (actors.js step: u.boss holds). Told on the battle's events as 'boss' {b, k:
   open, phase, begin, land, break, hit (a rock come down), fall, m: the move, p: the phase}: the boss bar and its banners
   (ui/bossbar.js), its look (bossfx.js) */
const Bosses={
  get state(){return W.bosses||(W.bosses={home:{},dead:{}})},
  dead(id){return this.state.dead[id]!=null},
  // (its home: kept once found; else the first site of its kind there is now (a cave among the peaks first; the hideout with the most
  //  people at its start), kept)
  home(id){if(BOSSES.kinds[id]?.home.site==='campaign')return null;const S=this.state,i=S.home[id];if(i!=null)return W.sites[i]||null;const s=this.find(BOSSES.kinds[id].home);if(s)S.home[id]=W.sites.indexOf(s);return s},
  find(H){const L=W.sites.filter(s=>!s.within&&(H.site==='cave'?s instanceof Cave&&s.id===H.id:s instanceof Hideout&&s.bandKind===H.band));if(!L.length)return null;
    if(H.site==='hideout'){const n=s=>s.life?s.lifeBase():s.size0;return L.reduce((a,s)=>n(s)>n(a)?s:a)}
    if(H.mount)return L.find(s=>peaksNear(s.tx,s.ty,H.mount))||L[0];return L[0]},
  // (the boss whose home a fight is at, if alive: a cave of its beasts, a hideout of its band; null)
  at(e){const s=e.ref;if(!s)return null;for(const id of Object.keys(BOSSES.kinds)){const H=BOSSES.kinds[id].home;
      if(H.site==='campaign'||this.dead(id)||(H.site==='cave'?e.kind!=='cave'||!(s instanceof Cave)||s.id!==H.id:e.kind!=='camp'||!(s instanceof Hideout)||s.bandKind!==H.band))continue;
      if(this.home(id)===s)return id}return null},
  meet(e){if(!BOSSES.on||!e||e.boss)return;const id=this.at(e);if(!id)return;const R=BOSSES.kinds[id];e.boss=id;
    if(R.swap&&!e.list.includes(R.unit)){const i=e.list.indexOf(R.swap);if(i>=0)e.list[i]=R.unit}
    if(R.keep!=null){const i=e.list.indexOf(R.unit),kin=breedOf(R.unit);let n=0;e.list=e.list.filter((k,j)=>j===i||breedOf(k)!==kin||n++<R.keep)}},
  // (its line in the fight's panel)
  record(e){const R=e?.boss&&BOSSES.kinds[e.boss];return R?.home.site==='campaign'?{...R,n:e.ref.name||R.n,unit:monOf(e.ref).unit}:R},
  say(e){const R=this.record(e);return R?'<p class="bad"><strong>'+R.n+'</strong> is here. It fights in phases: watch for its moves, and the ring where they land.</p>':''},
  open(){const e=G.enc;if(!BOSSES.on||!B||!e||!e.boss||B.opts.tournament||B.opts.sandbox)return;const R=this.record(e),team=1;
    const u=R.unit==='chief'?B.units.find(x=>x.team===team&&x.leader&&x.leader.ref===e.ref.ld)||B.units.find(x=>x.team===team&&x.leader):B.units.find(x=>x.team===team&&x.hp>0&&breedOf(x.type)===breedOf(R.unit));
    if(u)B.boss=new BossMind(u,e.boss,R,e)},
  slain(id){const S=this.state;if(S.dead[id]==null)S.dead[id]=G.day},
  // (a won fight: its piece (on the spoils' pile, or in your bag) and the line for the victory panel; given once a fight)
  spoils(e){if(!e||!e.boss||e.bossGot)return '';e.bossGot=true;const R=this.record(e);this.slain(e.boss);if(!R.loot)return '';const I=ITEMS[R.loot];
    const pile=looting(),got=invAdd('gear',R.loot,1);return ' <strong>'+R.n+'</strong> '+(R.end||'is slain')+(got?': the <span style="color:'+RARITY[I.r]+'">'+I.n+'</span> '+(pile?'is among the spoils':'is yours')+'.':'. '+BAG_FULL+': you leave the '+I.n+'.')}
};
// (peaks within r tiles of a tile: a mountain lair)
function peaksNear(tx,ty,r){for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(tAt(tx+i,ty+j)===T_MOUNT)return true;return false}
// fell but the fight not won (withdrawn, beaten): it stays dead, its piece carried off all the same
worldOn('battle:ended',({enc:e,how})=>{if(e&&e.bossFell&&how!=='won'&&!e.bossGot){const m=Bosses.spoils(e);if(m)log(m.replace(/<[^>]+>/g,'').trim(),'good','war')}});
Saves.add({key:'bosses',order:380,defaults:{home:{},dead:{}},save:()=>{const S=W.bosses;return S&&(Object.keys(S.home).length||Object.keys(S.dead).length)?S:undefined},load:v=>{W.bosses=v}});

// what each move does: aim (where it will land, or false: not now), land (it goes off)
const BOSS_DOES={
  call:{aim:b=>({x:b.u.x,y:b.u.y,r:22}),land:(b,M,X)=>b.call(X.call)},
  slam:{aim(b,X){const u=b.u,k=fightSpace(),e=b.near(X.near*k);if(!e)return false;const a=Math.atan2(e.y-u.y,e.x-u.x);return{x:u.x+Math.cos(a)*X.ahead*k,y:u.y+Math.sin(a)*X.ahead*k,r:X.r*k,e}},
    land:(b,M,X)=>{b.strike(M,X);epicShake(5)}},
  rock:{aim(b,X){const u=b.u,k=fightSpace(),L=foesOf(u).filter(e=>!e.left&&seenBy(u.team,e)).map(e=>[e,Math.hypot(e.x-u.x,e.y-u.y)]).filter(([,d])=>d>=X.min*k&&d<=X.max*k);if(!L.length)return false;
      const e=(L.filter(([e])=>e.s.range).sort((p,q)=>p[1]-q[1])[0]||L.sort((p,q)=>p[1]-q[1])[0])[0];return{x:e.x,y:e.y,r:X.r*k,e}},
    land:(b,M,X)=>{b.rocks.push({x0:b.u.x,y0:b.u.y,x:M.x,y:M.y,r:M.r,t:0,T:X.fly,X})}}};
class BossMind{
  constructor(u,id,R,e){Object.assign(this,{u,id,R,e,ph:0,move:null,queued:null,cds:{},rocks:[],calls:0,slain:false,rage:false});
    u.max=Math.round(u.max*R.hp);u.hp=u.max;u.s={...u.s,dmg:u.s.dmg*R.dmg,spd:u.s.spd*R.spd};u.boss=this;u.bossK=R.k;u.look=null;
    // (where its side stood at the start: its called come from the one furthest from your men)
    this.spots=B.units.filter(o=>o.team===u.team).map(o=>({x:o.x,y:o.y}));battleEvent('boss',{b:this,k:'open'})}
  get phase(){return this.R.phases[this.ph]}
  get share(){return Math.max(0,this.u.hp/this.u.max)}
  // (its fighter stands while a move owns it: actors.js step)
  holds(u,dt){if(!this.move)return false;u.spdNow=0;u.shot=null;u.run=0;const M=this.move;if(M.x!==u.x&&Math.abs(M.x-u.x)>2)u.face=M.x>u.x?1:-1;return true}
  near(r){const u=this.u;let best=null,bd=Infinity;for(const e of foesOf(u)){if(e.left)continue;const d=Math.hypot(e.x-u.x,e.y-u.y)-(e.s.big?12:0);if(d<bd){bd=d;best=e}}return bd<=r?best:null}
  step(dt){const u=this.u;this.flight(dt);if(this.slain)return;
    if(u.hp<=0){this.fall();return}
    for(const k in this.cds)this.cds[k]-=dt;
    const P=this.R.phases;while(this.ph+1<P.length&&this.share<=P[this.ph+1].at)this.enter(++this.ph);
    const M=this.move;
    if(M){if(M.breaks&&u.stun>0){this.broken();return}M.t+=dt;if(M.t>=M.T){if(M.rest)this.move=null;else this.land(M)}return}
    if(u.stun>0||u.left||withdrawing(u))return;
    if(this.queued){const k=this.queued;this.queued=null;this.begin(k);return}
    for(const k of this.phase.moves||[])if(!(this.cds[k]>0)&&this.begin(k))break}
  enter(i){const p=this.R.phases[i],u=this.u;if(p.rage){const g=p.rage;u.s={...u.s,spd:u.s.spd*g.spd,cd:u.s.cd*g.cd,dmg:u.s.dmg*g.dmg};this.rage=true}
    if(p.once)this.queued=p.once;battleEvent('boss',{b:this,k:'phase',p})}
  begin(k){const X=this.R.moves[k],D=BOSS_DOES[X.does],at=D.aim(this,X);if(!at)return false;const u=this.u;
    u.wind=null;u.shot=null;if(at.e)u.face=at.e.x>=u.x?1:-1;this.move={k,X,t:0,T:X.wind,breaks:X.breaks,x:at.x,y:at.y,r:at.r,e:at.e||null};this.cds[k]=X.cd+X.wind;
    battleEvent('boss',{b:this,k:'begin',m:this.move});return true}
  land(M){const X=M.X;BOSS_DOES[X.does].land(this,M,X);battleEvent('boss',{b:this,k:'land',m:M});this.move=X.rest>0?{k:'rest',X,t:0,T:X.rest,rest:true,x:this.u.x,y:this.u.y,r:0}:null}
  broken(){const M=this.move,u=this.u;this.move=null;B.floats.push({x:u.x,y:u.y-fxUp(30),t:'Interrupted',life:1,c:'#98a0ba'});battleEvent('boss',{b:this,k:'break',m:M})}
  fall(){this.slain=true;this.move=null;this.queued=null;if(this.e)this.e.bossFell=true;Bosses.slain(this.id);log(this.R.dead,'good','war');battleEvent('boss',{b:this,k:'fall'})}
  // (every foe inside its ring when it lands: struck, stunned, thrown back; none outside)
  strike(M,X){const u=this.u;for(const e of foesOf(u)){if(e.left||Math.hypot(e.x-M.x,e.y-M.y)-(e.s.big?6:0)>M.r)continue;hit(u,e,u.s.dmg*X.dmg,X.damageType||'blunt');if(e.hp>0){if(X.stun)stun(e,X.stun);if(X.kb)knock(e,M.x,M.y,X.kb)}}}
  // (its rocks in flight, landing where their ring was laid)
  flight(dt){for(const r of this.rocks){r.t+=dt;if(r.t>=r.T&&!r.done){r.done=true;this.strike(r,r.X);battleEvent('boss',{b:this,k:'hit',m:{k:'rock',x:r.x,y:r.y,r:r.r,X:r.X}})}}this.rocks=this.rocks.filter(r=>!r.done)}
  // (those it calls: from its side's start furthest from your men, a group of their own under its captain)
  call(C){const u=this.u,team=u.team,mine=B.units.filter(o=>battleEnemy(o,u)&&o.hp>0),M=mine.length?centroid(mine):{x:u.x,y:u.y};
    const at=this.callAt=this.spots.reduce((a,p)=>Math.hypot(p.x-M.x,p.y-M.y)>Math.hypot(a.x-M.x,a.y-M.y)?p:a,this.spots[0]||{x:u.x,y:u.y});
    const S=new BattleSetup({...B.opts,lv:B.opts.lv||1});S.env=B.env;S.id=Math.max(-1,...B.units.map(o=>o.id))+1;
    const id='boss_'+this.id+'_'+(++this.calls),T=ST[C.unit],g=B.groups[id]=new BattleControl(id,team,{player:false,ally:false,foe:team===1,role:grpOf(T),type:C.unit,name:T.n,form:T.beast?'pack':'line',ax:at.x,ay:at.y,roused:true});// (they come to fight: roused at once inside, interior.js insideRoused)
    const added=[];for(let i=0;i<C.n;i++){const o=S.spawn(troopOf(C.unit),team,at.x+(i%2?6:-6)*Math.ceil(i/2),at.y+(i%3-1)*6);o.grp=id;o.mor0=o.mor=unitMoraleOf(o.s);o.sta=FATIGUE.max;o.vig=1;added.push(o);B.units.push(o)}
    layForm(id);for(const o of added){o.x=g.ax+o.sx;o.y=g.ay+o.sy}const fr=added.filter(o=>!steady(o));if(fr.length)g.resolve=new BattleResolve(id,team,fr);
    if(B.world)heralded(added);warmBattle(added);B.cmdT=0;return added}
}
