'use strict';
/* ---------- the weapon arts in battle (the owner, 2026-12-01: "add more physical skill based in weapon types ... under weapon master
   trees"; "Also let companions and lords use weapon skills"): nine actives, each cast only with its weapon in hand (data/abilities.js
   HERO_SKILLS wpn; their numbers WEAPON_ARTS), cast as every ability is (battle/abilities.js castAbility, chooseAbility: ART_CAST,
   ART_WHEN join CAST and ABILITY_WHEN). Your hero learns each on her weapon's tree (data/tree.js TREE_ARTS); a companion, a lord or a
   chieftain knows the art of the weapon it holds from WEAPON_ARTS.ai's level, the shield's too with a slot free (artKnown, artSlots),
   its own trees' points untouched. What they leave on a man (ArtMarks, u.art: nothing until an art touches him, never saved):
   bleeding, cracked armour (more damage taken), pinned (held where he stands), guarded (the shield's rush: less taken); a flurry's
   later cuts and a rush under way (st.art: artStep, as a leap's leapStep). Its fixed distances grow with a man's size on the map
   (meleeK). Nothing here runs till an art is cast (B.arts) ---------- */
const WPN_FAMS=['sword','axe','dagger','spear','greatsword','warhammer','bow','crossbow'];
const WPN_NOUN={sword:'a sword',axe:'an axe',dagger:'a dagger',spear:'a spear',greatsword:'a greatsword',warhammer:'a warhammer',bow:'a bow',crossbow:'a crossbow',shield:'a shield'};
// an item's weapon family: its base's (data/gear.js BASES), a beast's piece's by its look (a fang dagger a dagger, a bone club a hammer)
function wpnFam(I){if(!I||I.slot!=='weapon')return null;if(WPN_FAMS.includes(I.base))return I.base;if(I.kind==='ranged')return I.shot&&I.shot.flat?'crossbow':'bow';if(I.kind)return null;
  return I.icon==='dagger'?'dagger':I.tag==='spear'||I.icon==='spear'?'spear':I.icon==='club'?'warhammer':I.icon==='axe'?'axe':I.hand==='two'?'greatsword':'sword'}
// what gear holds: its weapon's family, a shield in its off hand
const heldGear=g=>{const off=g&&g.offhand&&ITEMS[g.offhand];return{w:wpnFam(g&&g.weapon&&ITEMS[g.weapon]),shield:!!off&&off.base==='shield'}};
// (a record's gear holds an art's weapon: any of its wpn, 'shield' a shield in the off hand)
const gearFits=(g,S)=>{if(!S.wpn)return true;const H=heldGear(g);return S.wpn.some(w=>w==='shield'?H.shield:w===H.w)};
// a caster's gear: your hero's, a champion's record's (a soldier none: no arts)
const casterGear=u=>u.hero?P.gear:u.unit&&u.unit.o&&u.unit.o.gear;
const artHeld=(u,S)=>!S.wpn||gearFits(casterGear(u),S),heroHolds=S=>gearFits(P.gear,S);
const artNeeds=S=>S.n+' needs '+S.wpn.map(w=>WPN_NOUN[w]).join(' or ');
// (its arrows or bolts: your hero's quiver, a champion's)
const artShots=(u,n)=>{if(u.hero){const s=heroShotsLeft();return s==null||s>=n}if(u.ammo==null)u.ammo=quiverOf(u.s);return u.ammo>=n};
const ART_IDS=Object.keys(HSKILLS).filter(id=>HSKILLS[id].wpn);
/* a character who is not your hero (a companion, a lord, a chieftain) knows the art of what it holds once its level reaches
   WEAPON_ARTS.ai.lv (on: false, none of it), and keeps it in a free skill slot of its own (artSlots: its weapon's first, then its
   shield's while one is free); a weapon changed, the old art leaves its slot */
function artKnown(o,id){const G=WEAPON_ARTS.ai,S=HSKILLS[id];return !!(G.on&&S&&S.wpn&&o!==P&&(o.lv|0)>=G.lv[id]&&gearFits(o.gear,S))||lordChant(o).includes(id)}
// a lord's or a chieftain's own charged skills by his level and his people (data/abilities.js LORD_CHANT); none for anyone else
function lordChant(o){const L=LORD_CHANT;if(!L.on||o===P||!o)return [];const role=charRole(o);if(role!=='lord'&&role!=='chieftain')return [];
  const r=role==='chieftain'?'chief':charOf(o).race||'human',lv=o.lv|0,out=[];if(lv>=L.lv){const a=role==='chieftain'?L.chief:L.lord[r]||L.lord.human;if(a)out.push(a)}
  if(lv>=L.big.lv){const b=L.big[r]||L.big.human;if(b&&!out.includes(b))out.push(b)}return out}
function artSlots(o){if(o===P||!o.slots)return;const S=o.slots,T=talentsOf(o);
  if(WEAPON_ARTS.ai.on){for(let i=0;i<S.length;i++)if(S[i]&&HSKILLS[S[i]]&&HSKILLS[S[i]].wpn&&!T.knows(S[i]))S[i]=null;
    for(const id of ART_IDS.filter(id=>id!=='rush').concat('rush'))if(T.knows(id)&&!S.includes(id)){const i=S.indexOf(null);if(i>=0)S[i]=id}}
  for(const id of lordChant(o))if(T.knows(id)&&!S.includes(id)){const i=S.indexOf(null);if(i>=0)S[i]=id}}// (a lord's charged skills: lordChant)
/* ---------- what an art leaves on a man (u.art), kept by the battle (B.arts, those marked), stepped with it ---------- */
class ArtMarks{
  static of(u){if(!u.art){u.art={};(B.arts||(B.arts=new Set())).add(u)}return u.art}
  static bleed(e,src,share,t){ArtMarks.of(e).bleed={t,dps:e.max*share*(e.boss||e.s.big?SKILL_RULES.bleed.big:1),src,acc:0}}// (a boss or a big beast bleeds less of its health: data/abilities.js SKILL_RULES)
  static crack(e,mul,t){const M=ArtMarks.of(e);M.crack=Math.max(M.crack||0,t);M.crackMul=Math.max(M.crackMul||0,mul)}
  static pin(e,t){ArtMarks.of(e).pin={t,x:e.x,y:e.y}}
  static guard(u,mul,t){const M=ArtMarks.of(u);M.guard=t;M.guardMul=mul}
  // (a wound on a marked man: more through cracked armour, less behind the shield's rush)
  static taken(u,amt){const M=u.art;if(M.crack>0)amt*=1+M.crackMul;if(M.guard>0)amt*=M.guardMul;return amt}
  // each moment: bleeding a wound each half second, the marks running out
  static step(dt){for(const u of B.arts){const M=u.art;if(u.hp<=0){B.arts.delete(u);continue}
    if(M.bleed){const L=M.bleed;L.t-=dt;L.acc+=L.dps*dt;if(L.acc>=1&&(L.t<=0||L.acc>=L.dps*.5)){const n=L.acc;L.acc=0;Actor.of(u).wound(n,1,'bleed',L.src,false)}if(L.t<=0)M.bleed=null}
    if(M.crack>0)M.crack-=dt;if(M.guard>0)M.guard-=dt;if(M.pin&&(M.pin.t-=dt)<=0)M.pin=null}}
  // (the pinned held where they stood, after everyone has moved)
  static hold(){for(const u of B.arts){const p=u.art.pin;if(p&&u.hp>0){u.x=p.x;u.y=p.y;u.kx=u.ky=0}}}
}
// a flurry's cuts and a rush under way (st.art: its beats at their times, its move): true while it lasts
function artStep(u,st,dt){const R=st.art;R.t+=dt;if(R.move)R.move(Math.min(1,R.t/R.dur));while(R.beats.length&&R.beats[0].at<=R.t)R.beats.shift().fn();if(R.t>=R.dur&&st.art===R)st.art=null;return true}
// (the foe before him: in front within r, else the nearest within r)
function artFoe(u,a,r){const L=withinOf(u.x,u.y,r,foesOf(u)),d=e=>Math.hypot(e.x-u.x,e.y-u.y);if(!L.length)return null;
  const front=L.filter(e=>angGap(Math.atan2(e.y-u.y,e.x-u.x),a)<1.1);return (front.length?front:L).reduce((p,q)=>d(q)<d(p)?q:p)}
const artTell=(u,id,e,x)=>battleEvent('art',{u,id,e,...x});
// (as it lands, his body is in the blow already: landing.js)
const artFace=(u,a,style)=>{u.face=Math.cos(a)>=0?1:-1;if(LANDING.on&&Landing.now===u)return;u.atkAt=B.t;u.atkStyle=style};
// (Shadowstep's mark: the nearest foe within its reach)
const shadowFoe=(u,K)=>{const L=withinOf(u.x,u.y,WEAPON_ARTS.shadow.r*K.A.r*meleeK(),foesOf(u));return L.length?L.reduce((p,q)=>Math.hypot(q.x-u.x,q.y-u.y)<Math.hypot(p.x-u.x,p.y-u.y)?q:p):null};
// (an art's arrow or bolt: flat, true, its own; what it does as it strikes: projectiles.js Missile#strike)
function artShot(u,K,a,mult,x){if(u.hero)heroSpendShots(1);else if(u.ammo!=null)u.ammo--;
  Missile.fire(u,a,u.s.dmg*mult*K.A.dmg,{...u.s,flat:true,magic:false,bolt:'#ffe08a',heroShot:K.hero},200,{exact:true});const r=B.arrows[B.arrows.length-1];Object.assign(r,x,{life:1.3});return r}
// each art's cast: u, its kit K (A: as it casts it), where it aims (at); what it returns goes with the cast's event (gfx/skillfx.js)
const ART_CAST={
  flurry(u,K,at){const W=WEAPON_ARTS.flurry,a=angleOf(K,at),r=(u.s.reach||12)+8*meleeK(),cut=i=>{const e=artFoe(u,a,r);artFace(u,a,i%2?'thrust':'swing');if(e)K.strike(e,W.mult*K.A.dmg,{kb:3,crit:i===W.cuts-1?W.crit:0});artTell(u,'flurry',e,{i,a,last:i===W.cuts-1});
      if(LANDING.on&&i<W.cuts-1){Landing.pose(u,i%2?'stab':'slice',W.gap);Landing.blow(u,()=>cut(i+1),W.gap)}};// (each cut's blow begins as the last one lands: landing.js)
    cut(0);K.st.art={id:'flurry',t:0,dur:W.gap*(W.cuts-1)+.06,beats:LANDING.on?[]:[...Array(W.cuts-1)].map((_,i)=>({at:W.gap*(i+1),fn:()=>cut(i+1)}))};return{a}},
  rend(u,K,at){const W=WEAPON_ARTS.rend,a=angleOf(K,at),e=artFoe(u,a,(u.s.reach||12)+8*meleeK());artFace(u,a,'overhead');
    if(e){K.strike(e,W.mult*K.A.dmg,{kb:8});ArtMarks.bleed(e,u,W.bleed,W.bleedT+K.A.dur);ArtMarks.crack(e,W.crack,W.crackT+K.A.dur)}return{a,e}},
  shadow(u,K){const W=WEAPON_ARTS.shadow,e=shadowFoe(u,K);if(!e)return{};const from={x:u.x,y:u.y},b=Math.atan2(e.y-u.y,e.x-u.x),back=((e.s.big?16:8)+4)*meleeK();
    u.x=clamp(e.x+Math.cos(b)*back,8,BW-8);u.y=clamp(e.y+Math.sin(b)*back,fieldTop(),fieldBot());K.st.inv=Math.max(K.st.inv||0,W.inv);const a=Math.atan2(e.y-u.y,e.x-u.x);artFace(u,a,'thrust');
    K.strike(e,W.mult*K.A.dmg,{kb:6,crit:1,dt:'pierce'});return{from,e,a}},
  impale(u,K,at){const W=WEAPON_ARTS.impale,a=angleOf(K,at),len=(u.s.reach||12)+W.len*K.A.r*meleeK(),wid=W.wid*meleeK(),ca=Math.cos(a),sa=Math.sin(a);artFace(u,a,'thrust');
    const hit=foesOf(u).filter(e=>{const dx=e.x-u.x,dy=e.y-u.y,al=dx*ca+dy*sa,big=e.s.big?12:0;return al>-4&&al<=len+big&&Math.abs(-dx*sa+dy*ca)<=wid+big*.6}).sort((p,q)=>Math.hypot(p.x-u.x,p.y-u.y)-Math.hypot(q.x-u.x,q.y-u.y));
    hit.forEach((e,i)=>{K.strike(e,W.mult*K.A.dmg,{kb:i?6:0,dt:'pierce'});if(!i)ArtMarks.pin(e,W.pin+K.A.dur)});return{a,len,hit}},
  crescent(u,K,at){const W=WEAPON_ARTS.crescent,a=angleOf(K,at),R=((u.s.reach||12)+W.reach*meleeK())*K.A.r;artFace(u,a,'swing');let n=0;
    for(const e of withinOf(u.x,u.y,R,foesOf(u)))if(angGap(Math.atan2(e.y-u.y,e.x-u.x),a)<W.arc){K.strike(e,W.mult*K.A.dmg,{kb:W.kb});n++}if(n&&K.hero)K.st.stop=.05;return{a,R}},
  skull(u,K,at){const W=WEAPON_ARTS.skull,a=angleOf(K,at),e=artFoe(u,a,(u.s.reach||12)+8*meleeK());artFace(u,a,'overhead');
    if(e){K.strike(e,W.mult*K.A.dmg,{kb:6,stun:W.stun+K.A.stun,dt:'blunt'});ArtMarks.crack(e,W.crack,W.crackT+K.A.dur)}if(K.hero){K.st.stop=.08;epicShake(4)}return{a,e}},
  rush(u,K,at){const W=WEAPON_ARTS.rush,a=angleOf(K,at),d=W.dist*K.A.r*meleeK(),sx=u.x,sy=u.y,tx=clamp(u.x+Math.cos(a)*d,8,BW-8),ty=clamp(u.y+Math.sin(a)*d,fieldTop(),fieldBot()),hit=new Set();
    artFace(u,a,'thrust');Landing.pose(u,'bash',Landing.own(u,W.dur/2));ArtMarks.guard(u,W.taken,W.dur+.1);
    K.st.art={id:'rush',t:0,dur:W.dur,beats:[],move:p=>{u.x=sx+(tx-sx)*p;u.y=sy+(ty-sy)*p;
      for(const e of foesOf(u))if(!hit.has(e)&&Math.hypot(e.x-u.x,e.y-u.y)-(e.s.big?12:0)<14*meleeK()){hit.add(e);K.strike(e,W.mult*K.A.dmg,{kb:W.kb,stun:W.stun+K.A.stun,dt:'blunt',noCrit:true});artTell(u,'rush',e,{a})}}};return{a,sx,sy,tx,ty}},
  pierceshot(u,K,at){const W=WEAPON_ARTS.pierceshot,a=angleOf(K,at);artFace(u,a,null);const r=artShot(u,K,a,W.mult,{pierce:W.n,art:'pierceshot'});return{a,shot:r}},
  heavybolt(u,K,at){const W=WEAPON_ARTS.heavybolt,a=angleOf(K,at);artFace(u,a,null);const r=artShot(u,K,a,W.mult,{kb:W.kb,stun:W.stun+K.A.stun,art:'heavybolt'});return{a,shot:r}}};
// what must be there before it is paid for (castAbility): Shadowstep a foe within its reach
const ART_NEEDS={shadow:(u,K)=>!!shadowFoe(u,K)};
// when each fits (chooseAbility; c: the moment): a point to aim at, or nothing
const ART_WHEN={
  flurry:(u,K,c)=>c.d<(u.s.reach||12)+8*meleeK()?c.close:null,
  rend:(u,K,c)=>c.d<(u.s.reach||12)+8*meleeK()&&!(c.close.art&&c.close.art.bleed)?c.close:null,
  skull:(u,K,c)=>c.d<(u.s.reach||12)+8*meleeK()&&!(c.close.stun>0)?c.close:null,
  shadow:(u,K,c)=>c.d>14*meleeK()&&c.d<WEAPON_ARTS.shadow.r*K.A.r*meleeK()?c.close:null,
  impale:(u,K,c)=>c.d<(u.s.reach||12)+WEAPON_ARTS.impale.len*K.A.r*meleeK()?c.close:null,
  crescent:(u,K,c)=>c.near(u.x,u.y,((u.s.reach||12)+WEAPON_ARTS.crescent.reach*meleeK())*K.A.r,c.foes)>=2?c.close:null,
  rush:(u,K,c)=>c.d>24*meleeK()&&c.d<WEAPON_ARTS.rush.dist*K.A.r*meleeK()?c.close:null,
  pierceshot:(u,K,c)=>c.d>30&&c.d<220?c.close:null,
  heavybolt:(u,K,c)=>c.d>30&&c.d<200?c.close:null};
Object.assign(CAST,ART_CAST);Object.assign(ABILITY_WHEN,ART_WHEN);ABILITY_ORDER.push(...ART_IDS);
