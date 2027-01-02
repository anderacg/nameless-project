'use strict';
/* ---------- the special units in battle (data/specials.js SPECIALS; doc/SPECIAL_UNITS_DESIGN.md; the owner, 2026-12-01: "Add
   special units for each race or factions? ... Like wolf tamer or beast tamer") ----------
   Specials.muster (setup.js createUnits, before the groups are made): the fight's own specials, brought by a lord or a band as it
   begins (bring: from the fight's own seed, Specials.stream, never Math.random), then each special's beasts, bound to him (u.bound).
   Not in a cave, a siege or a tournament. Specials.begin (setup.js muster, everyone laid out): his beasts at his heel, the troops with
   skills of their own made casters (u.caster); none of either, nothing is set and the battle steps as before (B.specials).
   Bond: a special's beasts, their group his to lead (g.bound: no captain orders it, commander.js), each think set on his foe or at his
   heel, never past his leash; he falls: his pack scatters (routs off the field), or his beast breaks its chain (loose: it falls on
   whoever is near, either side's, then runs).
   CasterActor (actors.js Actor.of): a troop with skills of its own (ST[k].actives) casts them as every caster does (battle/abilities.js
   chooseAbility, castAbility, chantStep), its state a champion's (charmind.js ChampionMind.stateOf: cooldowns, mana), standing while it
   charges or chants (a stun breaks it).
   Their skills join CAST and ABILITY_WHEN, as the weapon arts' do (weaponarts.js): howl, bless, rune, call, vines, net. A rune lies on
   the field (SpecialField zones, stepped with the battle: battle.js); vines and a net pin a man (weaponarts.js ArtMarks.pin, its k the
   look: gfx/specialfx.js); a friend beside a netted man cuts him free sooner. Every distance × a man's size on the map (meleeK) ---------- */
// (a name's number, for a seed)
const specialNum=s=>[...String(s)].reduce((a,c)=>(a*31+c.charCodeAt(0))|0,7);
class Specials{
  // (the fight's own stream: by whom it is against and the day, so the same fight brings the same specials)
  static stream(e){const r=e&&e.ref,id=r?r.id??r.uid??r.name??r.i??0:0;return seeded(Math.floor(hash(specialNum(id),G.day|0,SPECIALS.enemy.salt)*4294967296)>>>0)}
  // (no specials there: a tournament, a cave's or a ruin's cellars)
  static closed(S){return !!S.opts.tournament||typeof InteriorSetup!=='undefined'&&S instanceof InteriorSetup}
  /* who brings one (e: the encounter; S: the setup, its armies' men already spawned; R: the stream): the main foe and each army
     riding in on its side, by its prefix: a lord of a special's people from his level and army, a band of the outlaws or goblins
     from its size. [{type, n, prefix, owner}] */
  static bring(e,S,R){const X=SPECIALS.enemy,out=[];if(!e)return out;
    const armies=[{src:e.ref,prefix:'e0_',men:(S.opts.enemies||[]).length},...(e.foes||[]).map((l,i)=>({src:l.src||l,prefix:'e'+(i+1)+'_',men:(l.troops||[]).length}))];
    for(const a of armies){const o=a.src,owner=S.units.find(u=>u.team===1&&u.grp&&u.grp.startsWith(a.prefix))?.sourceArmy;if(!o||!owner)continue;
      if(W.lords.includes(o)){if(o.dead)continue;const L=X.lord,lv=o.lv|0,race=charOf(o).race,type=Object.keys(SPECIALS.kinds).find(k=>SPECIALS.kinds[k].people===race);
        if(type&&lv>=L.lv&&a.men>=L.men&&R()<L.chance)out.push({type,n:lv>=L.big?2:1,prefix:a.prefix,owner});continue}
      const band=e.kind==='camp'&&a.prefix==='e0_'?o.bandKind:o.kind,L=X.band,by=band&&L.by[band];
      if(by&&a.men>=L.men&&R()<L.chance)out.push({type:by[Math.floor(R()*by.length)],n:a.men>=L.big?2:1,prefix:a.prefix,owner})}
    return out}
  // the fight's specials and every special's bound beasts, spawned with the armies (S: the BattleSetup)
  static muster(S){if(!SPECIALS.on||Specials.closed(S))return;const e=G.enc,R=Specials.stream(e);
    for(const a of Specials.bring(e,S,R))for(let i=0;i<a.n;i++){const u=S.spawn(troopOf(a.type),1,BW-72,BH/2);Object.assign(u,{grp:a.prefix+'sp_'+a.type,sourceArmy:a.owner});S.units.push(u)}
    for(const m of S.units.slice()){const B0=specialOf(m.type)?.beasts;if(!B0)continue;const n=B0.n[0]+Math.floor(R()*(B0.n[1]-B0.n[0]+1));
      for(let i=0;i<n;i++){const b=S.spawn(troopOf(B0.type),m.team,m.x,m.y);Object.assign(b,{grp:m.grp+'_bond'+m.id,bound:m,sourceArmy:m.sourceArmy});S.units.push(b)}}}
  // everyone laid out: each special's beasts at his heel, the casters made; B.specials only when there is any of it
  static begin(b){if(!SPECIALS.on)return;const bound=b.units.filter(u=>u.bound),cast=b.units.filter(u=>!isChar(u)&&ST[u.type]?.actives?.length);if(!bound.length&&!cast.length)return;
    const F=b.specials=new SpecialField();for(const u of cast)u.caster=true;const by=new Map();for(const u of bound){const l=by.get(u.bound)||[];l.push(u);by.set(u.bound,l)}
    for(const [m,men] of by){const g=b.groups[men[0].grp],K=specialOf(m.type);if(g&&K)F.bonds.push(new Bond(m,g,K.beasts).heel(men))}}
  // (a soldier made in the fight (a called hart): as an army's are, its reach a man's size on the map; its morale, stamina and vigor)
  // (a beast called in the fight: its kind made when first called, SPECIALS.troops)
  static troop(type){if(!ST[type]&&SPECIALS.troops[type])ST[type]={...SPECIALS.troops[type]};return troopOf(type)}
  static spawn(type,team,x,y){const S=new BattleSetup({...B.opts,lv:1});S.env=B.env;S.id=Math.max(-1,...B.units.map(u=>u.id))+1;const u=BattleSetup.prototype.spawn.call(S,Specials.troop(type),team,x,y);
    if(B.world&&WORLD_BATTLE.melee&&u.s.reach)u.s={...u.s,reach:u.s.reach*WORLD_BATTLE.sprite};u.mor0=u.mor=unitMoraleOf(u.s);u.sta=FATIGUE.max;u.vig=1;return u}
}
/* ---------- the field's specials (B.specials): their bonds, the runes lying on it ({k, x, y, r, t, T, team, by}); stepped with the
   battle (battle.js), after the weapon arts' marks ---------- */
class SpecialField{
  constructor(){this.bonds=[];this.zones=[]}
  static of(b){return b.specials||(b.specials=new SpecialField())}
  bondOf(u){return this.bonds.find(x=>x.m===u)||null}
  step(dt){for(const x of this.bonds)x.step(dt);this.runes(dt);this.nets(dt)}
  // (a foe standing in a rune: slowed and weakened while he stands there)
  runes(dt){const X=SPECIALS.rune;for(const z of this.zones){z.t-=dt;if(z.t<=0)continue;
    for(const e of B.units)if(e.hp>0&&battleEnemy(z.team,e)&&Math.hypot(e.x-z.x,e.y-z.y)<z.r+(e.s.big?12:0)){e.slow=Math.max(e.slow||0,X.hold);ArtMarks.crack(e,X.weak,X.hold)}}
    this.zones=this.zones.filter(z=>z.t>0)}
  // (a netted man with a friend beside him (not running): cut loose cut times as fast)
  nets(dt){if(!B.arts)return;const X=SPECIALS.net,r=X.free*meleeK();for(const u of B.arts){const p=u.art.pin;if(!p||p.k!=='net'||u.hp<=0||p.t<=0)continue;
    if(B.units.some(o=>o!==u&&o.hp>0&&!o.rout&&!o.bound&&battleFriend(o,u)&&Math.hypot(o.x-u.x,o.y-u.y)<r)){p.t-=dt*(X.cut-1);if(p.t<=0)moraleSay(u,'Cut free','#cfe0ff',.7)}}}
}
/* ---------- a special's bound beasts (Bond): m, the special; g, their group (g.bound); B0, his beasts' kind (data/specials.js
   beasts or call: type, word); state: 'led', 'loose' (broken free), 'gone' ---------- */
class Bond{
  constructor(m,g,B0){this.m=m;this.g=g;this.type=B0.type;this.K=specialOf(m.type);this.state='led';this.t=0;g.bound=true;g.name=ST[m.type].n+'’s '+B0.word}
  // (a called beast's bond, its group made with none in it yet)
  static make(m){const C=specialOf(m.type).call,F=SpecialField.of(B),id=m.grp+'_bond'+m.id,t=m.team;Specials.troop(C.type);
    const g=B.groups[id]||(B.groups[id]=new BattleControl(id,t,{player:false,ally:t===0||t!==0&&battleFriend(0,t),foe:battleEnemy(0,t),role:grpOf(ST[C.type]),type:C.type,name:ST[C.type].n}));g.ax=m.x;g.ay=m.y;
    const x=new Bond(m,g,C);F.bonds.push(x);return x}
  live(){return grpUnits(this.g.id).filter(u=>!u.rout)}
  // (at the start: round his heel, behind him)
  heel(men){const m=this.m,g=this.g,k=meleeK(),f=m.face||1,h=SPECIALS.bond.heel*k;
    men.forEach((u,i)=>{const a=(i-(men.length-1)/2)*.9;u.x=clamp(m.x-f*h*Math.cos(a),8,BW-8);u.y=clamp(m.y+h*Math.sin(a),fieldTop(),fieldBot());u.face=f;u.dir=m.dir});
    const C=centroid(men);g.ax=C.x;g.ay=C.y;g.order='hold';g.face=g.currentFacing=m.dir??(f>0?0:Math.PI);for(const u of men){u.sx=u.x-g.ax;u.sy=u.y-g.ay}return this}
  // (called in the fight: n more at his heel)
  summon(n){const m=this.m,k=meleeK(),f=m.face||1,out=[];
    for(let i=0;i<n;i++){const u=Specials.spawn(this.type,m.team,clamp(m.x-f*SPECIALS.bond.heel*k,8,BW-8),clamp(m.y+(i%2?1:-1)*8*k,fieldTop(),fieldBot()));
      Object.assign(u,{grp:this.g.id,bound:m,sourceArmy:m.sourceArmy,face:f,dir:m.dir,sx:0,sy:0});B.units.push(u);out.push(u)}
    warmBattle(out);return out}
  step(dt){const m=this.m;if(this.state==='loose')return this.rage(dt);if(this.state!=='led')return;
    if(m.hp<=0||m.left){this.part();return}if((this.t-=dt)>0)return;this.t=SPECIALS.bond.think;this.lead()}
  // (his foe: harts, the nearest shooter he sees within engage px of him first; whom he is set on, near him; else the nearest foe he
  // sees within engage px of him)
  foe(){const m=this.m,R=SPECIALS.bond.engage*meleeK(),d=e=>Math.hypot(e.x-m.x,e.y-m.y),ok=e=>e&&e.hp>0&&!e.left&&!e.rout&&battleEnemy(m,e)&&d(e)<R;
    const shot=this.type==='hart'?B.units.filter(e=>ok(e)&&e.s.range&&seenBy(m.team,e)):[];if(shot.length)return shot.reduce((a,e)=>d(e)<d(a)?e:a);if(ok(m.tgt))return m.tgt;
    const L=B.units.filter(e=>ok(e)&&seenBy(m.team,e));return L.length?L.reduce((a,e)=>d(e)<d(a)?e:a):null}
  // (once a think: his side's (sides.js may make it another); too far from him, back at a run; his foe, at it; none, at his heel)
  lead(){const m=this.m,g=this.g,X=SPECIALS.bond,k=meleeK(),men=this.live();if(!men.length)return;
    if(g.team!==m.team){g.team=m.team;for(const u of grpUnits(g.id))u.team=m.team}
    const C=centroid(men),dm=Math.hypot(C.x-m.x,C.y-m.y);if(dm>X.leash*k){g.moveTo(m.x,m.y,{run:true});return}
    const e=this.foe();if(e){if(!(e.grp&&B.groups[e.grp]?g.targetGroupId===e.grp:g.targetUnitId===e.id))g.attack(e,{run:true});return}
    const hx=clamp(m.x-(m.face||1)*X.heel*k,8,BW-8),hy=m.y,dh=Math.hypot(C.x-hx,C.y-hy);
    if(dh>X.near*k)g.moveTo(hx,hy,{run:dh>X.run*k});else if(g.hasTarget||g.order!=='hold')g.hold()}
  // (he is down: the pack scatters, or the beast breaks loose)
  part(){const men=this.live(),how=this.K&&this.K.lose||'scatter';this.state=how==='loose'?'loose':'gone';
    if(how==='crumble'){for(const u of men)Bond.crumble(u);if(men[0])moraleSay(men[0],'The risen crumble!','#c8a0ff',1.2)}// (a Necromancer's: data/undead.js)
    else if(how==='loose'){this.left=SPECIALS.loose.rage;this.g.loose=true;for(const u of men)u.loose=true;if(men[0])moraleSay(men[0],'Broke loose!','#ffb04a',1.2)}
    else{for(const u of men){u.rout=true;u.tgt=null}if(men[0])moraleSay(men[0],'The '+this.g.name.split('’s ').pop()+' scatter!','#ffb04a',1.2)}
    battleEvent('bond',{u:this.m,how,men})}
  // (broken free: on whoever is nearest within near px, either side's, for rage s; then, or none near, it runs. A friend of its old
  // side it walks up to and strikes itself: no order sets anyone on his own)
  rage(dt){const X=SPECIALS.loose,k=meleeK(),g=this.g,men=this.live();this.left-=dt;if(!men.length){this.state='gone';return}
    for(const u of men){let e=null,d=X.near*k;if(this.left>0)for(const o of B.units){if(o===u||o.hp<=0||o.left||o.rout)continue;const dd=Math.hypot(o.x-u.x,o.y-u.y);if(dd<d){d=dd;e=o}}
      if(!e){u.rout=true;u.tgt=null;continue}
      if(battleEnemy(u,e)){if(g.targetUnitId!==e.id&&g.targetGroupId!==e.grp)g.attack(e,{run:true});continue}
      if(Math.hypot(g.ax-e.x,g.ay-e.y)>4)g.moveTo(e.x,e.y,{run:true});
      if(d<=(u.s.reach||11)+(e.s.big?12:0)+4&&u.cd<=0){u.face=e.x>=u.x?1:-1;u.atkAt=B.t;const bite=()=>{const o=LANDING.on?Landing.on(u,e):e;if(o)Actor.of(u).hit(o,u.s.dmg)};if(LANDING.on)Landing.blow(u,bite);else bite();u.cd=(u.s.cd||1)*BATTLE_RHYTHM.strike}}
    if(!this.live().length)this.state='gone'}
  static of(u){return B&&B.specials?B.specials.bondOf(u):null}
  // (one of a Necromancer's risen, he fallen: down to dust where it stands, none's kill; it leaves bones, never blood)
  static crumble(u){if(u.hp<=0)return;u.hp=0;u.tgt=null;const cp={x:u.x,y:u.y,team:u.team,face:u.face,wait:true};B.corpses.push(cp);vfxDeath(u,cp)}
}
/* ---------- a troop that casts (u.caster): its skills by the one path (battle/abilities.js), its state a champion's; standing while
   it charges or chants, broken by a stun or a rout; then its own turn as any soldier's ---------- */
class CasterActor extends Actor{
  turn(dt){const u=this.u,S=ChampionMind.stateOf(u);for(const k in S.cds)S.cds[k]=Math.max(0,S.cds[k]-dt);if(u.s.mpRegen)S.mp=Math.min(S.mpMax,S.mp+CHAMP.mana*u.s.mpRegen*dt);
    if(S.chant){if(u.rout||withdrawing(u)){S.chant.done=true;S.chant=null}else if(chantStep(u,S,dt))return}
    if(!u.rout&&!(u.stun>0)&&!withdrawing(u)&&u.hp>0&&(S.think-=dt)<=0){S.think=CHAR_AI.think;if(chooseAbility(u)&&S.chant)return}
    super.turn(dt)}
}
// ---------- their skills' casts (u, its kit K, where it aims at): what each returns goes with its cast event (gfx/specialfx.js) ----------
const SPECIAL_CAST={
  howl(u,K){const X=SPECIALS.howl,r=X.r*meleeK(),b=Bond.of(u),men=[u,...(b?b.live():[])].filter(o=>Math.hypot(o.x-u.x,o.y-u.y)<r);for(const o of men)o.buffT=Math.max(o.buffT||0,X.t);return{men}},
  bless(u,K){const X=SPECIALS.bless,r=X.r*meleeK(),men=[u,...alliesOf(u)].filter(o=>Math.hypot(o.x-u.x,o.y-u.y)<r);for(const o of men)o.wardT=Math.max(o.wardT||0,X.t);return{men,r}},
  rune(u,K,at){const X=SPECIALS.rune,z={k:'rune',x:at.x,y:at.y,r:X.r*meleeK(),t:X.t,T:X.t,team:u.team,by:u};SpecialField.of(B).zones.push(z);return{z}},
  call(u,K){const b=Bond.of(u)||Bond.make(u),men=b.summon(1);return{men}},
  vines(u,K,at){const X=SPECIALS.vines,k=meleeK(),L=withinOf(at.x,at.y,X.at*k,foesOf(u)).filter(e=>!e.left),e=L.length?L.reduce((a,o)=>Math.hypot(o.x-at.x,o.y-at.y)<Math.hypot(a.x-at.x,a.y-at.y)?o:a):null;
    if(e){ArtMarks.pin(e,X.t);e.art.pin.k='vines';moraleSay(e,'Rooted!','#a8e890',.8)}return{e}},
  // (Raise Dead: a skeleton stood up where the fallen lay (at, or the nearest still there), bound to him: data/undead.js)
  raise(u,K,at){const c=at&&B.corpses.includes(at)&&!at.raised?at:raisable(u);if(!c)return{};c.raised=true;if(!c.baked)B.corpses.splice(B.corpses.indexOf(c),1);
    const b=Bond.of(u)||Bond.make(u),men=b.summon(1);for(const o of men){o.x=c.x;o.y=c.y;o.face=c.face||1;moraleSay(o,'Risen!','#c8a0ff',.8)}u.raisedN=(u.raisedN||0)+1;return{men,c}},
  net(u,K,at){const X=SPECIALS.net,a=angleOf(K,at),d=Math.hypot(at.x-u.x,at.y-u.y);Missile.fire(u,a,u.s.dmg*X.mult,{...u.s,flat:false,magic:false,range:X.reach*meleeK()},d,{exact:true});
    const r=B.arrows[B.arrows.length-1];Object.assign(r,{web:true,art:'net'});return{a,shot:r}}};
// when each fits (chooseAbility; c: the moment): a point to aim at, true (where he stands), or nothing
const SPECIAL_WHEN={
  howl:(u,K,c)=>{const b=Bond.of(u);return !!b&&b.live().length>0&&c.d<SPECIALS.howl.near*meleeK()},
  bless:(u,K,c)=>{const X=SPECIALS.bless,r=X.r*meleeK();return c.d<X.near*meleeK()&&c.mine.filter(o=>!(o.wardT>0)&&Math.hypot(o.x-u.x,o.y-u.y)<r).length>=X.min},
  rune:(u,K,c)=>{const X=SPECIALS.rune,k=c.knot(X.r*meleeK());return k&&k.n>=X.min&&Math.hypot(k.x-u.x,k.y-u.y)<X.reach*meleeK()?k:null},
  call:(u,K,c)=>c.d<SPECIALS.call.near*meleeK()&&(Bond.of(u)?.live().length||0)<SPECIALS.call.max,
  vines:(u,K,c)=>{const R=SPECIALS.vines.reach*meleeK(),L=c.foes.filter(e=>!e.rout&&!e.left&&!(e.art&&e.art.pin)&&Math.hypot(e.x-u.x,e.y-u.y)<R);return L.find(e=>e.s.mounted)||L.find(e=>e===c.close)||null},
  raise:(u,K,c)=>{const X=UNDEAD.raise;return (Bond.of(u)?.live().length||0)<X.max&&(u.raisedN||0)<X.most?raisable(u):null},
  net:(u,K,c)=>{const X=SPECIALS.net,k=meleeK();return c.d>X.min*k&&c.d<X.reach*k&&!c.close.rout&&!(c.close.art&&c.close.art.pin)?c.close:null}};
// (the fallen nearest a Necromancer within UNDEAD.raise.near px, to be raised: a man (no beast nor big one, not your hero), not raised yet)
function raisable(u){const r=UNDEAD.raise.near*meleeK();let best=null,bd=r;
  for(const c of B.corpses||[]){if(c.raised||!Number.isFinite(c.x))continue;const t=DEATH_OF.get(c);if(!t||t.hero||t.s.big||t.s.beast||ST[t.type]?.beast||t.s.wildlife)continue;const d=Math.hypot(c.x-u.x,c.y-u.y);if(d<bd){bd=d;best=c}}
  return best}
Object.assign(CAST,SPECIAL_CAST);Object.assign(ABILITY_WHEN,SPECIAL_WHEN);ABILITY_ORDER.push(...Object.keys(SPECIAL_CAST));
// (a net strikes: the man pinned where he stands; projectiles.js tells it as an art's shot)
battleOn((type,d)=>{if(type!=='art'||!d||d.id!=='net'||!d.e||d.e.hp<=0)return;ArtMarks.pin(d.e,SPECIALS.net.t);d.e.art.pin.k='net';moraleSay(d.e,'Netted!','#e4e0cf',.8)});
