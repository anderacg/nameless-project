'use strict';
// Charged and chanted skills (data/abilities.js SKILL_CHANT, battle/abilities.js castAbility, chantStep; gfx/skillfx.js
// skillChantAir; the owner, 2026-12-01: "Can you make some of the skill charging/chanting time instead of instant"): a fireball, a
// frost nova, a healing light, a rain of arrows, an earthquake, a war banner and a heavy bolt go off only after their time, the caster
// standing the while; paid and cooled down as it begins; a stun breaks it, lost; the quick ones stay instant; off, all instant.
Kit.suite(({ok,info})=>{
 const t=T,H=t.HSKILLS,SC=t.SKILL_CHANT,on0=SC.on,lite0=t.PREFS.bfx.v;
 const learn=id=>{const N=t.TREE[H[id].learn];P.sk[N.prof].lv=99;P.level=99;for(const x of t.talentsOf(P).pathTo(N.id))P.tree.push(x);t.slotSkill(id)};
 const evs=[];t.BATTLE_EARS.push((type,d)=>{if(type==='cast'||type==='chant'||type==='chantbreak')evs.push(type+':'+(d&&d.id))});
 // a fight: three foes standing before your hero, hard to kill
 const fight=()=>{Kit.world();t.startBattle({enemies:['militia','militia','militia','militia'],tournament:false});Kit.engage();const B=t.B,h=B.hero;
  for(const u of B.units){u.s={...u.s,spd:0};u.cd=999;if(u!==h)u.hp=u.max=400}h.x=200;h.y=200;
  B.units.filter(u=>u.team===0&&!u.hero).forEach((u,i)=>{u.x=40+i*6;u.y=40});B.units.filter(u=>u.team===1).forEach((e,i)=>{e.x=h.x+30+i*8;e.y=h.y+(i-1)*6});
  B.aim=0;B.aiAim={x:h.x+40,y:h.y};h.face=1;const X=t.HeroHands.of();X.sp=X.mp=999;X.cds={};evs.length=0;return B};
 const step=(s,dt=.02)=>{for(let i=0;i<Math.round(s/dt)&&t.B;i++)t.updateBattle(dt)};
 try{
  Kit.begin('soldier',1);Kit.clear();t.PREFS.bfx.v='full';
  ok(['fireball','nova','heal','volley','quake','banner','heavybolt'].every(id=>SC[id]&&SC[id].t>0)&&!SC.dash&&!SC.whirl&&!SC.leap&&!SC.flurry,
   'charged or chanted: '+Object.keys(SC).filter(k=>SC[k].t).map(k=>H[k].n+' '+SC[k].t+'s').join(', ')+'; the cuts, leaps and dashes instant');
  ok(/Takes 0\.7 s to chant/.test(H.fireball.d)&&/to ready/.test(H.quake.d)&&!/Takes/.test(H.dash.d),'its time in its description ('+H.fireball.d.split('. ').pop()+')');
  // ---- your hero chants a fireball: paid and cooled down at once, nothing thrown till its time, standing the while
  {learn('fireball');const B=fight(),h=B.hero,X=B.hx,mp=X.mp,x0=h.x;t.castSkill('fireball');
   ok(X.chant&&X.chant.id==='fireball'&&X.cds.fireball>0&&X.mp<mp&&evs.join()==='chant:fireball'&&!B.arrows.some(a=>a.magic),'Fireball: the chant begins, paid and cooled down, nothing thrown yet');
   ok(X.busy(),'she is busy the while: no other skill, no roll');
   step(.4);ok(X.chant&&!B.arrows.some(a=>a.magic)&&Math.abs(h.x-x0)<.01,'0.4 s in: still chanting, standing where she was');
   step(.4);ok(!X.chant&&evs.includes('cast:fireball'),'by 0.8 s it is thrown ('+evs.join(', ')+')')}
  // ---- a stun breaks it: lost with its cost, still cooling down
  {learn('nova');const B=fight(),h=B.hero,X=B.hx;t.castSkill('nova');step(.2);t.stun(h,1);step(.1);
   ok(!X.chant&&evs.includes('chantbreak:nova')&&!evs.includes('cast:nova')&&X.cds.nova>0&&B.floats.some(f=>f.t==='Interrupted'),'Frost Nova broken by a stun: interrupted, never cast, its cooldown spent')}
  // ---- the quick ones stay instant
  {learn('dash');const B=fight();t.castSkill('dash');ok(evs[0]==='cast:dash'&&!B.hx.chant,'Blade Dash: at once, as before')}
  // ---- off: every one instant, as before
  {SC.on=false;const B=fight();t.castSkill('fireball');ok(evs[0]==='cast:fireball'&&!B.hx.chant,'SKILL_CHANT.on false: Fireball thrown at once');SC.on=on0}
  // ---- a companion's heavy bolt: drawn first, then loosed (its own mind stepping the chant)
  {P.comps={brann:{ap:0,role:''}};const c=t.compInit('brann'),C=t.charOf(c,'brann');c.gear.weapon=t.gearId('crossbow',2);c.gear.offhand=null;c.lv=Math.max(c.lv,t.WEAPON_ARTS.ai.lv.heavybolt);c.slots=Array(10).fill(null);C.actives();P.troops={};
   Kit.world();t.startBattle({enemies:['militia','militia','militia'],tournament:false});Kit.engage();const B=t.B,u=B.units.find(x=>x.comp),e=B.units.find(x=>x.team===1);
   for(const x of B.units){x.s={...x.s,spd:0};x.cd=999}e.x=u.x+60;e.y=u.y;e.hp=e.max=400;B.hero.x=10;B.hero.y=10;const S=t.champ(u);S.sp=S.mp=999;S.cds={};
   for(const id of C.actives())if(id!=='heavybolt')S.cds[id]=99;evs.length=0;
   ok(t.chooseAbility(u)&&S.chant&&S.chant.id==='heavybolt'&&!evs.includes('cast:heavybolt'),'a companion with a crossbow begins drawing a Heavy Bolt');
   step(.6);ok(!S.chant&&evs.includes('cast:heavybolt'),'and looses it when drawn ('+evs.join(', ')+')');P.comps={}}
  // ---- its look and its bar: drawn without Math.random; the bar in Light too
  {learn('heal');const B=fight();const r0=Math.random;let n=0;Math.random=()=>{n++;return r0()};let fr=0;
   const fill=t.ctx.fillRect,c=t.ctx;c.fillRect=function(...a){fr++;return fill.apply(this,a)};
   try{t.castSkill('heal');step(.3);fr=0;n=0;t.skillChantAir();const full=fr;t.PREFS.bfx.v='light';fr=0;t.skillChantAir();const lite=fr;
    ok(n===0&&full>20&&lite>0&&lite<full,'Healing Light: runes, motes and a bar drawn ('+full+' marks; Light, the bar only: '+lite+'), no Math.random')}
   finally{Math.random=r0;c.fillRect=fill;t.PREFS.bfx.v='full'}}
 }finally{SC.on=on0;t.PREFS.bfx.v=lite0}
});
