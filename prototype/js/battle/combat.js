'use strict';
/* ---------- hero combat: combo chain, dodge roll, skills ---------- */
// three-step chains. Each step has a shape, which sets both its hitbox and how it looks:
//   arc    a sweep of half-angle arc out to the reach (dir: which way the blade travels)
//   thrust a straight line reach long and wid wide that pierces everyone along it (each one behind takes a little less)
//   twin   two thrusts in a V
//   slam   a circle of radius area on the ground ahead
//   spin   all the way round
// sp scales the stamina each step costs; keep attacking inside the window to advance; the last step is the finisher
const CW=(n,shape,mult,reach,cd,kb,x)=>({n,shape,mult,reach,cd,kb,arc:1.1,wid:5,area:12,dir:1,col:'255,255,255',w:3,...x});
const CFIN={col:'255,190,90',w:5,stop:.07,shake:3};
// the sword: two sweeping cuts around one quick riposte
const COMBO=[CW('Slash','arc',1,0,.34,6,{arc:1.15}),CW('Riposte','thrust',1.1,6,.3,9,{wid:5,col:'255,236,170',w:2}),CW('Cleave','arc',1.9,8,.62,26,{arc:1.9,dir:-1,stun:.6,...CFIN})];
const COMBOS={
  one:COMBO,
  dagger:Object.assign([CW('Stab','thrust',.8,-2,.22,3,{wid:4,w:2}),CW('Slice','arc',.85,-2,.22,4,{arc:.8,dir:-1}),CW('Gut','thrust',1.6,0,.4,12,{wid:4,stun:.4,...CFIN,shake:2})],{sp:.7}),
  dual:Object.assign([CW('Left','arc',.8,0,.26,4,{arc:1.2}),CW('Right','arc',.8,0,.26,4,{arc:1.2,dir:-1}),CW('Twin Strike','twin',1.7,4,.5,18,{wid:5,stun:.4,...CFIN})],{sp:.9}),
  axe:Object.assign([CW('Chop','slam',1.1,4,.36,8,{area:9}),CW('Hack','arc',1.05,0,.32,8,{arc:1.1,dir:-1}),CW('Rend','arc',1.9,6,.6,24,{arc:1.6,stun:.5,...CFIN})],{sp:1.05}),
  heavy:Object.assign([CW('Cleave','arc',1.35,2,.5,12,{arc:1.6}),CW('Reverse Cleave','arc',1.45,2,.5,14,{arc:1.6,dir:-1}),CW('Whirl','spin',2.2,6,.85,30,{stun:.6,...CFIN,shake:4})],{sp:1.4}),
  hammer:Object.assign([CW('Overhead','slam',1.45,6,.55,14,{area:12,stun:.35}),CW('Swing','arc',1.3,2,.5,16,{arc:1.3}),CW('Crush','slam',2.5,8,.85,34,{area:22,stun:.8,...CFIN,stop:.09,shake:5})],{sp:1.4}),
  thrust:Object.assign([CW('Thrust','thrust',1.05,12,.32,6,{wid:5}),CW('Sweep','arc',.95,10,.36,10,{arc:.7}),CW('Lunge','thrust',1.9,22,.6,24,{wid:6,stun:.5,...CFIN})],{sp:1}),
  phalanx:Object.assign([CW('Jab','thrust',.95,9,.3,5,{wid:4}),CW('Jab','thrust',.95,9,.3,5,{wid:4}),CW('Drive','thrust',1.6,14,.55,20,{wid:5,stun:.4,...CFIN})],{sp:.9})
};
/* bare hands (the owner, 2026-10-29: "mostly a one hand punch, two hands to grapple, a kick"): your hero with no weapon in either
   hand (core/state.js unarmed) fights with fists, Unarmed their proficiency: × dmg, + reach, × the swing time (FISTS, and the
   talents' fistPct); the combo a jab, a cross and a kick (each strikes only the nearest in it: one; the kick harder with the
   talents' kick), the hard attack a grapple (movesets.js MOVESETS.hard.grapple: wound up, the one before you seized in both hands
   and thrown, perhaps down; grab: its push and stagger). Only your hero, for now */
const FISTS={dmg:.6,reach:-8,cd:.75,grab:{kb:14,stun:.8}};
COMBOS.fists=Object.assign([CW('Jab','thrust',.8,0,.2,3,{wid:4,w:2,one:true,look:'jab',col:'255,236,210'}),CW('Cross','arc',1,0,.24,6,{arc:.8,dir:-1,w:2,one:true,look:'hook'}),
  CW('Kick','thrust',1.5,4,.42,22,{wid:5,stun:.5,one:true,look:'kick',...CFIN,shake:2})],{sp:.6});
const COMBO_WINDOW=.75,DODGE_CD=1.1;
const isHammer=m=>m.base==='warhammer'||m.icon==='club';
/* the combo: two blows to begin with; a third, the finisher, from the Third Blow on the Tree, and its style from one of two
   notables there: stunning (a long stun, a small push) or crushing (a hard push, no stun). Until then the finisher is a weaker
   one (FIN_BASE). */
const FIN_BASE={mult:.85,stun:.5,kb:.6},FIN_STYLE={stun:{mult:.9,stun:1.6,kb:.4},push:{mult:.9,stun:0,kb:1.9}};
// (the combo's upgrades are Tree nodes now, the owner, 2026-11-08: the Third Blow, then a finisher's style, data/tree.js TREE_COMBO)
// (the third blow and its finishing style: a node of a weapon's tree, data/tree.js combo3, fin; the first finisher learned rules)
const comboBlows=()=>tm('combo3')>0?3:2;
const finReady=()=>tm('combo3')>0;
const heroFin=()=>{const id=(P.tree||[]).find(n=>TREE[n]&&TREE[n].m.fin);return id?TREE[id].m.fin:null};
function heroCombo(){const C=weaponCombo(),n=comboBlows(),F=FIN_STYLE[heroFin()]||FIN_BASE,K=C===COMBOS.fists?1+P.treeMod('kick'):1;// (the kick: the talents')
  const out=C.slice(0,n).map((c,i)=>i<2?c:{...c,mult:+(c.mult*F.mult*K).toFixed(2),stun:+((c.stun||.4)*F.stun).toFixed(2),kb:Math.round(c.kb*F.kb*K)});return Object.assign(out,{sp:C.sp,id:C.id})}
function weaponCombo(){if(unarmed())return COMBOS.fists;const m=mainI(),g=grip();if(g==='dual')return COMBOS.dual;if(!m)return COMBO;if(m.base==='dagger'||m.icon==='dagger')return COMBOS.dagger;
  if(m.base==='spear'||m.tag==='spear')return g==='two'?COMBOS.thrust:COMBOS.phalanx;if(isHammer(m))return COMBOS.hammer;if(m.hand==='two')return COMBOS.heavy;if(m.base==='axe')return COMBOS.axe;return COMBO}
/* the blow each strikes by its name, for his body's motion in 3D (gfx/blows3d.js BLOW3D.sets): drawn only, and kept off him, as his
   state is the rules'. as(u, id, step, wound): a moveset's step (its id: COMBOS', one: the sword's), or a blow's own name; wound: he
   wound it up first (a hard attack), so it is drawn from its strike. now(u): of the blow he strikes now, or null */
const Blows={of:new WeakMap(),
  as(u,id,step,wound){let b=this.of.get(u);if(!b)this.of.set(u,b={});b.id=id;b.step=step;b.wound=!!wound;b.at=B.t},
  now(u){const b=this.of.get(u);return b&&b.at===u.atkAt?b:null}};
COMBO.id='one';for(const k in COMBOS)COMBOS[k].id=k;
// how each shape looks on the hero's body: a swing, a thrust or an overhead blow (a step's own look over it: the fists')
const STYLE={arc:'swing',spin:'swing',thrust:'thrust',twin:'thrust',slam:'overhead'};
// is e inside step c's hitbox, from (x,y) aiming at a with reach R?
function inShape(x,y,a,R,c,e){
  const dx=e.x-x,dy=e.y-y,big=e.s.big?12:0,along=(o)=>dx*Math.cos(a+o)+dy*Math.sin(a+o),perp=(o)=>Math.abs(-dx*Math.sin(a+o)+dy*Math.cos(a+o));
  if(c.shape==='spin')return Math.hypot(dx,dy)-big<=R+5;
  if(c.shape==='slam')return Math.hypot(e.x-(x+Math.cos(a)*R*.6),e.y-(y+Math.sin(a)*R*.6))-big<=c.area;
  if(c.shape==='thrust')return along(0)>-4&&along(0)<=R+5+big&&perp(0)<=c.wid+big*.6;
  if(c.shape==='twin')return [-.28,.28].some(o=>along(o)>-4&&along(o)<=R+5+big&&perp(o)<=c.wid+big*.6);
  const d=Math.hypot(dx,dy)-big;if(d>R+5)return false;const ea=Math.atan2(dy,dx);return angGap(ea,a)<c.arc;
}
// stamina pays for physical effort, mana for skills; some skills need both
// (regen, delay: the manual control's breath, set aside. Under RTS command your stamina comes back as a soldier's does: fatigue.js)
// mana comes back in battle only with the talents for it (mpRegen: MANA_REGEN a second at +100%); health only by a skill, a talent or gear
const STAM={swing:[8,8,14],dodge:22,sprint:20,regen:18,delay:.6,guard:1.2},MANA_REGEN=2.5;
// your hero's stamina and mana, health, stamina and mana kept between battles, and their recovery: methods of your band (P:
// parties.js PlayerParty), under their older names here
const maxSP=()=>P.maxSP(),maxMP=()=>P.maxMP();
function vitals(){return P.vitals()}
// recovery on the map, per day of travel: health 20% (+3% per Medicine level), stamina 50%, mana 35%; doubled near a holding
const REGEN_DAY={hp:.2,sp:.5,mp:.35};
function regenVitals(days){P.regenVitals(days)}
const restoreVitals=()=>P.restoreVitals();
// Active skills: each is learned on the skill tree (learn: the node) and cast from a skill slot (keys 1 to 0).
// magic: its power grows with Spellcraft; needs: a weapon requirement.
// your hero's active skills: the actives of the one ability list (data/abilities.js), each learned on its node of the tree
const HSKILLS=Object.fromEntries(Object.entries(ABILITIES).filter(([k,a])=>a.kind==='active'));
const SLOT_KEYS=['1','2','3','4','5','6','7','8','9','0'];
const spellMul=()=>1+.04*skill('spell');
// the point you aim at: the cursor, or ahead of you without a mouse
// (under RTS command your hero aims where they choose: B.aiAim, charmind.js HeroMind.aimAt)
const aimPoint=d=>B.aiAim?{x:B.aiAim.x,y:B.aiAim.y}:G.mouse.in&&G.mouse.type==='mouse'?{x:G.mouse.x,y:G.mouse.y+6}:{x:B.hero.x+Math.cos(B.aim)*d,y:B.hero.y+Math.sin(B.aim)*d};
function castSlot(i){const id=(P.slots||[])[i];if(id)castSkill(id)}
const costText=S=>[S.mp?S.mp+' MP':'',S.sp?S.sp+' SP':''].filter(Boolean).join(', ');
// what share of a blocked hit still lands: shieldwall, gear and Blocking lower it
const blockMul=()=>Math.max(.05,(has('shieldwall')?.1:.2)-gm('block')-.01*skill('block'));
function knock(u,ox,oy,f){if(!f||u.hp<=0)return;const a=Math.atan2(u.y-oy,u.x-ox),k=PHYSICS.on?1/physMass(u):u.s.big?.2:1;// (physics: by his mass)
  u.kx=(u.kx||0)+Math.cos(a)*f*6*k;u.ky=(u.ky||0)+Math.sin(a)*f*6*k}
// (a boss or a big beast: less each time it is stunned again within SKILL_RULES.stun decay s, the count kept on it: stunN, its time stunT)
function stun(u,t){if(u.boss||u.s.big){const S=SKILL_RULES.stun;t*=(u.s.big?S.big:1)/(1+S.dr*(u.stunN||0));u.stunN=(u.stunN||0)+1;u.stunT=S.decay}
  u.stun=Math.max(u.stun||0,t);if(u.wind)u.wind=null}// (a hard attack's wind-up spoilt: movesets.js)
// with a bow or a staff the attack shoots instead: arrows cost stamina, bolts cost mana and splash
const SHOT={ranged:{sp:7,mp:0,cd:.62,mult:.95},magic:{sp:0,mp:7,cd:.78,mult:1.15}};
// The bow: hold to draw, let go to shoot. Power builds over DRAW_TIME and makes the arrow faster, farther and harder;
// once fully drawn, holding on drains stamina (BOW_HOLD a second), and when it runs out your arm gives out and the arrow goes weak.
// The mouse wheel sets the range you shoot at (the cursor only sets the direction); a weak draw falls short of it.
// The Hawkeye talent (Finesse) shows the arrow's path and landing spot.
const DRAW_TIME=.9,BOW_HOLD=14,BOW_RANGE=[30,560];
const isBow=()=>heroKind()==='ranged'&&!heroShot().flat;
const bowRange=()=>G.bowRange||240;
const aimReach=p=>60+440*p*p;// (a weak draw falls well short)
function bowRangeStep(step){G.bowRange=clamp(bowRange()+step,BOW_RANGE[0],BOW_RANGE[1])}
// the cursor's distance from the hero, or a middling shot without a mouse
const cursorDist=h=>B.aiAim?Math.hypot(B.aiAim.x-h.x,B.aiAim.y-h.y):G.mouse.in&&G.mouse.type==='mouse'?Math.hypot(G.mouse.x-h.x,G.mouse.y+6-h.y):150;
// where the shot you are drawing will land, and how high it climbs on the way
function bowLanding(p){const h=B.hero;if(!h)return null;const d=Math.min(bowRange(),aimReach(p));return{x:h.x+Math.cos(B.aim)*d,y:h.y+Math.sin(B.aim)*d,d,H:Math.min(44,d*d/700)}}
/* your hero's quiver (doc/ITEMS_DESIGN.md §2b): the shots her bow or crossbow carries into a battle, her quiver's (core/items.js
   Quiver shots: none, or one that does not fit it, QUIVER.none), full at each battle's start and kept on her soldier as every
   shooter's are (u.ammo: the battle's HUD and the captains read it); magic needs none (null) */
const heroShots=()=>quiverShots(P.gear,P.gear.weapon,null);
function heroShotsLeft(){const h=B&&B.hero;if(!h)return heroShots();if(h.ammo==null)h.ammo=heroShots();return h.ammo}
function heroSpendShots(n){if(heroShotsLeft()!=null)B.hero.ammo=Math.max(0,B.hero.ammo-n)}
function haveShots(){const n=heroShotsLeft();if(n==null||n>0)return true;if(B&&B.hero)B.floats.push({x:B.hero.x,y:B.hero.y-fxUp(26),t:'Out of '+(isBow()?'arrows':'bolts'),life:.8,c:'#ff9a90'});return false}
// her quiver in words (the Skills page: ui/talents.js), '' when she shoots none
function heroQuiverText(){const n=heroShots(),id=P.gear.quiver,Q=id&&ITEMS[id]&&QUIVERS[ITEMS[id].quiver];if(n==null)return '';
  return Q&&n===Q.shots?'Your '+Q.n.toLowerCase()+': '+arrowsText(Q)+' a battle, full again at each start. ':'No quiver that fits it: '+n+' shots a battle. '}
const heroShot=()=>{const w=P.gear.weapon&&ITEMS[P.gear.weapon];return w&&w.shot||SHOT[heroKind()]||SHOT.ranged};
// right-click: a quick shove that knocks enemies in front back and staggers them, for very little damage
const SHOVE={sp:8,cd:.7,mult:.25,kb:30,stun:.35},BASH={sp:10,cd:.8,mult:.5,kb:40,stun:.7};
// (Shove needs a bow in hand, Shield Bash a shield; other grips have neither)
const shoveKind=()=>grip()==='shield'?'bash':isBow()?'shove':null;
/* ---------- your hero's hands (HeroHands, class wave E3): B.hx itself, the same fields in the same order (the HUD and the tests
   read them; E2's HeroMind, abilities.js and fatigue.js keep theirs on it too: a fall back, a think, a leap, a dash). Made with
   the battle's first call for it (HeroHands.of, was heroState). What it does: pays for a move (spend), guards a blow, strikes one
   foe (hitFoe, was heroHit), the combo (swing), the bow drawn, held and loosed (drawStart, drawHold, drawRelease, shoot), the
   shove or bash, the dodge roll, a skill cast (cast), each moment's timers (actions, was heroActions) and its part of the
   screen (drawHud, updateBar). The old names check first that a battle is under way, as they did, then hand over ---------- */
class HeroHands{
  constructor(){this.sp=P.sp;this.mp=P.mp;this.spT=9;this.step=-1;this.win=0;this.buf=false;this.roll=0;this.rollCd=0;this.inv=0;this.rx=0;this.ry=0;this.leap=null;this.dash=null;this.cds=Object.fromEntries(Object.keys(HSKILLS).filter(k=>!HSKILLS[k].wpn).map(k=>[k,0]));this.combo=0;this.comboT=0;this.stop=0}
  // per-battle hero action state (a weapon art's cooldown kept from its first cast, as a champion's every one is: weaponarts.js)
  static of(){return B.hx||(vitals(),B.hx=new HeroHands())}
  busy(){return this.roll>0||!!this.leap||!!this.dash||!!this.art||!!this.chant}
  // pay stamina and mana together, or neither; says why when short
  spend(sp,mp){
    const X=this,h=B.hero;
    // (the warning is for the manual control: under RTS command your hero never tries what they cannot pay: commander.js)
    if(X.sp<sp){if(MANUAL_HERO)B.floats.push({x:h.x,y:h.y-fxUp(26),t:'Too tired',life:.6,c:'#9aa3ad'});return false}
    if(X.mp<mp){if(MANUAL_HERO)B.floats.push({x:h.x,y:h.y-fxUp(26),t:'Not enough mana',life:.6,c:'#6a9cf0'});return false}
    X.sp-=sp;X.mp-=mp;if(sp)X.spT=0;return true;
  }
  // a blocked hit drains stamina; with none left the guard breaks and the hit lands in full
  guard(dm){
    const X=this,h=B.hero;if(X.sp<=0){B.floats.push({x:h.x,y:h.y-fxUp(18),t:'Guard broken',life:.6,c:'#e8675f'});return false}
    X.sp=Math.max(0,X.sp-dm*STAM.guard*(1-.03*skillSafe('block')));X.spT=0;train('block',1);return true;
  }
  // one hero blow on one enemy: matchup, crit, knockback, stagger, combo count
  hitFoe(e,mult,o){
    Duel.meet(B.hero,e);if('met' in o){if(o.met){Defence.meets(B.hero,e,o.met);return}}/* (settled as the blow began: landing.js) */else if(!this.hard&&this.step!==heroCombo().length-1&&Defence.stops(B.hero,e))return;// (met in his stance: defence.js; the finisher, a hard attack never)
    const h=B.hero,X=this,dt=o.dt||shapeDt(o.shape,h.s.dt),mu=matchup(h.s,e.s,dt);let dm=h.s.dmg*(.85+Math.random()*.3)*mu*mult*(h.buffT>0?1.3:1)*(MANUAL_HERO?1:tiredMul(h).dmg);
    if(!o.noCrit&&Math.random()<(has('bloodlust')?.2:.1)+gm('crit')+(o.crit||0)){dm*=1.8;B.floats.push({x:e.x,y:e.y-fxUp(22),t:'Crit',life:.6,c:'#ffd24a'})}// (o.crit: a weapon art's, more likely or sure)
    Actor.of(e).wound(dm*formTaken(e,h),mu,dt,h,false);vfxHit(h,e,dm,{crit:dm>h.s.dmg*1.7});battleEvent('blow',{u:h,e,crit:dm>h.s.dmg*1.7,kill:e.hp<=0});train(meleeSk(),2);
    knock(e,h.x,h.y,o.kb||0);if(o.stun)stun(e,o.stun);if(X.hard&&PHYSICS.on)physBlow(h,e,X.hard);// (your hero's hard attack: charmind.js)
    X.combo++;X.comboT=2.2;B.bestCombo=Math.max(B.bestCombo||0,X.combo);// (the longest chain: told in the log when the battle ends)
  }
  // the grapple (your hero's hard attack with bare hands, H: movesets.js): t seized in both hands and thrown, its blow hard (it may throw him down)
  grab(t,H){const h=B.hero,X=this,G=FISTS.grab;if(!h||h.hp<=0||X.busy()||!t||t.hp<=0)return;const a=Math.atan2(t.y-h.y,t.x-h.x);B.aim=a;
    h.cd=H.wind*(h.s.cd/.45)*BATTLE_RHYTHM.strike;h.atkAt=B.t;h.atkStyle='grapple';Blows.as(h,'grapple',null,true);Landing.mark(h);h.face=Math.cos(a)>=0?1:-1;X.hard=H;
    try{X.hitFoe(t,H.dmg,{kb:G.kb,stun:G.stun,dt:'blunt',noCrit:true})}finally{X.hard=null}B.floats.push({x:h.x,y:h.y-fxUp(28),t:'Throw',life:.6,c:'#ffb04a'})}
  drawStart(){const h=B.hero;if(!h||h.hp<=0||B.blocking||this.busy()||h.cd>0||!haveShots())return;B.draw={t:0}}
  drawRelease(force){const p=force!=null?force:clamp(B.draw.t/DRAW_TIME,.15,1);B.draw=null;this.shoot('ranged',p)}
  // holding a full draw: stamina drains; at zero the arm gives out
  drawHold(dt){
    const X=this,h=B.hero;B.draw.t+=dt;if(B.draw.t<DRAW_TIME)return;
    X.sp=Math.max(0,X.sp-BOW_HOLD*dt);X.spT=0;
    if(X.sp<=0){B.floats.push({x:h.x,y:h.y-fxUp(28),t:'Arm gives out',life:.8,c:'#9aa3ad'});X.sp=heroShot().sp;X.drawRelease(.35)}
  }
  shoot(kind,power){
    const h=B.hero,X=this,S=heroShot();if(h.cd>0){X.buf=true;return}X.buf=false;if(!haveShots()||!X.spend(S.sp,S.mp))return;
    heroSpendShots(1);
    h.cd=S.cd*(h.s.cd/.45)*BATTLE_RHYTHM.strike;h.atkAt=B.t;h.face=Math.cos(B.aim)>=0?1:-1;
    const dmg=h.s.dmg*S.mult*(.9+Math.random()*.2)*(h.buffT>0?1.3:1)*(kind==='magic'?spellMul():1+.04*skill('archery')),src={...h.s,bolt:'#ffe08a',flat:!!S.flat,heroShot:true};if(kind==='magic'){train('spell',.5);battleEvent('cast',{u:h,id:'bolt'})}
    // (as true as any shooter's: attacks.js aimErr, by their skill, their bow and their draw)
    if(kind==='ranged'&&!S.flat){const p=power==null?.75:power,dm=dmg*(.55+.6*p),E=Actor.of(h).aimErr(p);
      const dd=Math.min(bowRange(),aimReach(p));Missile.fire(h,B.aim+spreadOf(E),dm,src,dd,{speed:ARC_SPEED*(.8+dd/250)*(.6+.4*p),sc:E.d});return}
    Missile.fire(h,B.aim+spreadOf(Actor.of(h).aimErr()),dmg,src,cursorDist(h));
  }
  swing(){
    const h=B.hero,X=this;if(!h||h.hp<=0||B.blocking||X.busy())return;
    const kind=heroKind();if(kind!=='melee')return X.shoot(kind);
    if(h.cd>0){X.buf=true;return}
    const CB=heroCombo();X.buf=false;const step=X.win>0?(X.step+1)%CB.length:0;if(!X.spend(MANUAL_HERO?Math.round(STAM.swing[step]*(CB.sp||1)):0,0)){X.win=0;return}
    if(!MANUAL_HERO)staSpend(h,blowSta(step,CB));// (under RTS command a blow costs what a soldier's does; tired, it lands softer: hitFoe)
    X.step=step;const c=CB[step];
    h.cd=c.cd*(h.s.cd/.45)*BATTLE_RHYTHM.strike;X.win=h.cd+COMBO_WINDOW;h.swing=.18;h.atkAt=B.t;h.atkStyle=c.look||STYLE[c.shape];Blows.as(h,CB.id,step,X.hard);h.face=Math.cos(B.aim)>=0?1:-1;
    // thrusts step in, sweeps lean in, slams and spins plant the feet
    const lean=c.shape==='thrust'||c.shape==='twin'?(c.reach>15?8:5):c.shape==='arc'?3:0;
    h.x=clamp(h.x+Math.cos(B.aim)*lean,8,BW-8);h.y=clamp(h.y+Math.sin(B.aim)*lean,fieldTop(),fieldBot());
    const R=h.s.reach+c.reach;if(!LANDING.on||X.hard){Landing.mark(h);return X.lands(c,R,step===CB.length-1)}
    // (it lands when his weapon gets there, on those in its way then: landing.js)
    const last=step===CB.length-1,s=Landing.time(h)*(last?LANDING.finish:1),t=X.inWay(c,R)[0],met=new Map(),leads=[];
    if(t){Duel.meet(h,t);if(!last)for(const e of X.inWay(c,R)){const A=Landing.answer(h,e,s);met.set(e,A.k);if(A.lead)leads.push(A.lead)}}
    Landing.blow(h,()=>{if(t&&t.hp>0)B.aim=Math.atan2(t.y-h.y,t.x-h.x);X.lands(c,R,last,met)},s,leads.length?()=>leads.forEach(f=>f()):null)
  }
  // those in the way of his blow c, the nearest first
  inWay(c,R){const h=B.hero;return B.units.filter(e=>battleEnemy(h,e)&&e.hp>0&&inShape(h.x,h.y,B.aim,R,c,e)).sort((p,q)=>Math.hypot(p.x-h.x,p.y-h.y)-Math.hypot(q.x-h.x,q.y-h.y))}
  // his blow c lands (met: how each foe meets it, settled as it began)
  lands(c,R,last,met){
    const h=B.hero,X=this,life=c.shape==='slam'||c.shape==='spin'?.32:.2;
    B.slashes.push(fxAt({kind:c.shape,x:h.x,y:h.y-fxUp(6),a:B.aim,life,max:life,arc:c.arc,r:R,col:c.col,w:c.w,dir:c.dir,area:c.area,wid:c.wid},fxUp(6),h.y-fxUp(6)-bodyY(h,FX_BODY.swing)));
    if(c.shape==='slam'){const cx=h.x+Math.cos(B.aim)*R*.6,cy=h.y+Math.sin(B.aim)*R*.6;fx(cx,cy,'#a89a78',8)}
    // a thrust pierces: everyone along the line, each one behind for a little less
    const hits=X.inWay(c,R);
    const pierce=c.shape==='thrust'||c.shape==='twin';let n=0;
    for(const e of hits){X.hitFoe(e,c.mult*(pierce?Math.max(.5,1-.2*n):1),met?.has(e)?{...c,met:met.get(e)}:c);n++;if(c.one)break}// (a fist strikes one)
    if(n&&c.stop){X.stop=c.stop;shakeIt(c.shake)}
    if(n&&X.step===2)B.floats.push({x:h.x,y:h.y-fxUp(28),t:c.n,life:.6,c:'#ffb04a'});
    battleEvent('swing',{u:h,c,a:B.aim,r:R,n,last});
    return n;
  }
  shove(){
    const h=B.hero,X=this;if(!h||h.hp<=0||X.busy()||(X.shoveCd||0)>0)return;if(!X.spend((grip()==='shield'?BASH:SHOVE).sp,0))return;
    const S=grip()==='shield'?BASH:SHOVE;X.shoveCd=S.cd;B.draw=null;h.face=Math.cos(B.aim)>=0?1:-1;h.atkAt=B.t;Blows.as(h,'bash');if(S===BASH)B.floats.push({x:h.x,y:h.y-fxUp(26),t:'Shield Bash',life:.6,c:'#cfe0ff'});
    const a=B.aim,push=()=>{
    B.slashes.push({x:h.x,y:h.y-6,a,life:.15,r:h.s.reach+2,arc:.9,col:'200,220,255',w:2});
    for(const e of B.units){if(!battleEnemy(h,e)||e.hp<=0)continue;const d=Math.hypot(e.x-h.x,e.y-h.y)-(e.s.big?12:0),ea=Math.atan2(e.y-h.y,e.x-h.x),df=angGap(ea,a);
      if(d<=h.s.reach+6&&df<1.1)X.hitFoe(e,S.mult,{kb:S.kb,stun:S.stun,noCrit:true,dt:'blunt'})}};
    if(LANDING.on)Landing.blow(h,push,LANDING.s.bash);else push()
  }
  dodge(dirX,dirY){
    const h=B.hero,X=this;if(!h||h.hp<=0||X.rollCd>0||X.leap)return;
    const k=G.keys;let dx=dirX!=null?dirX:(k.d||k.arrowright?1:0)-(k.a||k.arrowleft?1:0),dy=dirY!=null?dirY:(k.s||k.arrowdown?1:0)-(k.w||k.arrowup?1:0);
    if(!X.spend(dodgeCost(),0))return;
    if(!dx&&!dy){dx=Math.cos(B.aim);dy=Math.sin(B.aim)}const l=Math.hypot(dx,dy);
    X.rx=dx/l;X.ry=dy/l;X.roll=.24;X.inv=.3;X.rollCd=dodgeCd();train('athl',1.5);X.buf=false;fx(h.x,h.y,'#c8b48a',6);
  }
  cast(id){
    const h=B.hero,S=HSKILLS[id];if(!h||h.hp<=0||this.busy())return;
    if(!knows(id)){B.floats.push({x:h.x,y:h.y-fxUp(26),t:'Learn '+S.n+' on the skill tree',life:.9,c:'#98a0ba'});return}
    if(S.needs==='bow'&&(!isBow()||heroShotsLeft()<4)){B.floats.push({x:h.x,y:h.y-fxUp(26),t:S.n+' needs a bow and 4 arrows',life:.9,c:'#98a0ba'});return}
    if(S.wpn&&!artHeld(h,S)){B.floats.push({x:h.x,y:h.y-fxUp(26),t:artNeeds(S),life:.9,c:'#98a0ba'});return}// (a weapon art: its weapon in hand, weaponarts.js)
    if(S.shots&&!artShots(h,S.shots)){B.floats.push({x:h.x,y:h.y-fxUp(26),t:'Out of '+(isBow()?'arrows':'bolts'),life:.9,c:'#98a0ba'});return}
    {const w=Weather.skillBan(id,B.env&&B.env.w);if(w){B.floats.push({x:h.x,y:h.y-fxUp(26),t:w,life:.9,c:'#98a0ba'});return}}// (the field's weather)
    castAbility(h,id);// (one cast for every caster: battle/abilities.js)
  }
  // called from your hero's moment with their own time step; returns true while a roll or leap owns the hero's movement
  actions(dt){
    const h=B.hero,X=this;
    for(const k in X.cds)X.cds[k]=Math.max(0,X.cds[k]-dt);
    if(B.draw){if(!isBow())B.draw=null;else X.drawHold(dt)}
    X.shoveCd=Math.max(0,(X.shoveCd||0)-dt);
    X.spT+=dt;if(MANUAL_HERO&&X.spT>STAM.delay)X.sp=Math.min(maxSP(),X.sp+STAM.regen*(1+tm('spRegen'))*dt);X.mp=Math.min(maxMP(),X.mp+MANA_REGEN*tm('mpRegen')*dt);
    X.rollCd=Math.max(0,X.rollCd-dt);X.inv=Math.max(0,X.inv-dt);X.win=Math.max(0,X.win-dt);
    if(X.comboT>0&&(X.comboT-=dt)<=0)X.combo=0;
    if(X.chant)return chantStep(h,X,dt);if(X.dash)return dashStep(h,X,dt);if(X.leap)return leapStep(h,X,dt);if(X.art)return artStep(h,X,dt);// (a chant, a dash or a leap under way: battle/abilities.js; a weapon art's: weaponarts.js)
    if(X.roll>0){X.roll-=dt;h.x=clamp(h.x+X.rx*170*dt,8,BW-8);h.y=clamp(h.y+X.ry*170*dt,fieldTop(),fieldBot());h.face=X.rx>=0?1:-1;return true}
    if(X.buf&&h.cd<=0)swing();
    return false;
  }
  /* drawing: the bow's draw and the skill bar on the battle screen; skill buttons in the battle bar */
  drawHud(){
    const X=this;
    if(isBow()&&B.hero&&B.hero.hp>0){const h=B.hero,p=B.draw?clamp(B.draw.t/DRAW_TIME,.15,1):null,L=bowLanding(p==null?.75:p);
      if(B.draw){ctx.fillStyle='#000';ctx.fillRect(Math.round(h.x)-11,Math.round(h.y)-27,22,4);ctx.fillStyle=p>=1?'#ffe08a':'#e8b94a';ctx.fillRect(Math.round(h.x)-10,Math.round(h.y)-26,Math.round(20*p),2)}
      if(L&&has('guide')){const a=B.draw?.9:.35;ctx.fillStyle='rgba(255,224,138,'+a+')';
        for(let k=1;k<12;k++){const f=k/12;ctx.fillRect(Math.round(h.x+(L.x-h.x)*f)-1,Math.round(h.y+(L.y-h.y)*f-4-4*L.H*f*(1-f))-1,2,2)}
        ctx.strokeStyle='rgba(255,224,138,'+a+')';ctx.lineWidth=1;const lx=Math.round(L.x)+.5,ly=Math.round(L.y)+.5;ctx.beginPath();ctx.moveTo(lx-3,ly-3);ctx.lineTo(lx+3,ly+3);ctx.moveTo(lx+3,ly-3);ctx.lineTo(lx-3,ly+3);ctx.stroke()}
      txt('BOW, '+heroShotsLeft()+' arrows, range '+bowRange()+' (wheel)'+(B.draw&&B.draw.t>=DRAW_TIME?', holding drains stamina':'')+(has('guide')?'':', learn Hawkeye for a guide'),6,VH-36,B.draw&&B.draw.t>=DRAW_TIME?'#ffb04a':'#e8d8a0');}
    // stamina and mana under the health bar (with the manual control; under RTS command, in the hero's details: battlehud.js)
    if(MANUAL_HERO){ctx.fillStyle='#000';ctx.fillRect(5,20,62,4);ctx.fillRect(5,25,62,4);
      ctx.fillStyle=X.spT<STAM.delay?'#c8a24a':'#78c474';ctx.fillRect(6,21,Math.round(60*X.sp/maxSP()),2);
      ctx.fillStyle='#5a8fe8';ctx.fillRect(6,26,Math.round(60*X.mp/maxMP()),2)}
    const short=(sp,mp)=>X.sp<sp||X.mp<mp,slots=[...(P.slots||[]).map((id,i)=>id?[SLOT_KEYS[i],(()=>{const A=abil(id);return[(X.cds[id]||0)/A.cd,!knows(id)||short(A.sp,A.mp)||!heroHolds(A)]})()]:null).filter(Boolean).map(([k,[f,lock]])=>[k,f,lock]),['F',X.rollCd/dodgeCd(),short(dodgeCost(),0)]];
    // (the skill and dodge cooldowns: only with the manual control, set aside for now)
    if(MANUAL_HERO)slots.forEach(([k,f,lock],i)=>{const x=6+i*24,y=VH-30;rect(ctx,'#000',x-1,y-1,22,22);rect(ctx,lock?'#2a2e3e':'#3a4263',x,y,20,20);
      if(f>0)rect(ctx,'rgba(8,10,16,.75)',x,y,20,Math.round(20*f));txt(k,x+10,y+14,lock?'#646d88':f>0?'#98a0ba':'#e8b94a','center')});
  }
  updateBar(){
    const X=this;$('#swing').textContent={melee:'Attack',ranged:'Shoot',magic:'Cast'}[heroKind()]+(heroShots()!=null?' ('+heroShotsLeft()+')':'');
    // (your hero's own bar only: the units' skill bar has data-slot buttons too, battlehud.js; written over, it threw and froze the loop)
    // (a weapon art with the wrong weapon in hand: locked, saying what it needs, weaponarts.js)
    document.querySelectorAll('#slotbar [data-slot]').forEach(b=>{const id=P.slots[+b.dataset.slot];if(!id)return;const A=abil(id),lock=!knows(id),wrong=!lock&&!heroHolds(A);b.disabled=lock||wrong||X.cds[id]>0;b.classList.toggle('locked',wrong);
      b.textContent=SLOT_KEYS[+b.dataset.slot]+' '+A.n+(lock?' (not learned)':wrong?' (needs '+A.wpn.map(w=>WPN_NOUN[w]).join(' or ')+')':X.cds[id]>0?' '+Math.ceil(X.cds[id]):'');b.title=A.d+' Costs '+costText(A)+'.';const w=Weather.skillBan(id,B.env&&B.env.w);if(w&&!lock){b.disabled=true;b.title=w+'. '+b.title}});
    const db=document.querySelector('[data-skill="dodge"]');if(db){db.disabled=X.rollCd>0||X.sp<dodgeCost();db.textContent='F Dodge'+(X.rollCd>0?' '+X.rollCd.toFixed(1):'')}
  }
}
// the battle bar shows one button per filled skill slot
function buildSlotBar(){const el=document.getElementById('slotbar');if(!el)return;el.innerHTML=(P.slots||[]).map((id,i)=>id?'<button class="btn sm" type="button" data-slot="'+i+'"></button>':'').join('')}
// ---------- the old names: one-line aliases (each checks, as before, that a battle is under way before the hands are made) ----------
function heroState(){return HeroHands.of()}
const heroBusy=X=>HeroHands.prototype.busy.call(X);
function spend(sp,mp){return HeroHands.of().spend(sp,mp)}
function guard(dm){return HeroHands.of().guard(dm)}
function heroHit(e,mult,o){return HeroHands.of().hitFoe(e,mult,o)}
function drawStart(){if(B&&!B.over&&!B.draw)HeroHands.of().drawStart()}
function drawRelease(force){if(B&&B.draw)HeroHands.of().drawRelease(force)}
function drawHold(dt){return HeroHands.of().drawHold(dt)}
function shoot(kind,power){return HeroHands.of().shoot(kind,power)}
function swing(){if(B&&!B.over)return HeroHands.of().swing()}
function shove(){if(B&&!B.over&&shoveKind())HeroHands.of().shove()}
function dodge(dirX,dirY){if(B&&!B.over)HeroHands.of().dodge(dirX,dirY)}
function castSkill(id){if(B&&!B.over)HeroHands.of().cast(id)}
function heroActions(dt){return HeroHands.of().actions(dt)}
function drawHeroHud(){if(B.hx)B.hx.drawHud()}
function updateSkillBar(){if(B&&B.hx)B.hx.updateBar()}
