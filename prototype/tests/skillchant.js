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
  // ---- lords and chieftains bring their own (data/abilities.js LORD_CHANT; the owner, 2026-12-01: "Also make enemy lords use the
  // charged skills"): by their people from a level, in a free slot, their trees' points untouched; off, none
  {const LC=t.LORD_CHANT,lords=t.W.lords||[],L=lords.find(l=>(l.lv|0)>=LC.lv)||lords[0];L.lv=Math.max(L.lv|0,LC.lv);const Lc=t.charOf(L);Lc.kit();const tree0=L.tree.slice(),A=Lc.actives(),own=t.lordChant(L);
   ok(own.length&&own.every(id=>SC[id])&&own.every(id=>A.includes(id))&&L.tree.join()===tree0.join(),'a lord of level '+L.lv+' ('+Lc.race+') knows '+own.map(id=>H[id].n).join(', ')+' (charged), in a slot of his own, his tree as it was');
   const n=lords.filter(l=>{t.charOf(l).kit();return t.charOf(l).actives().some(id=>SC[id])}).length;info('lords with a charged skill: '+n+' of '+lords.length);
   L.lv=Math.max(L.lv,LC.big.lv);ok(t.lordChant(L).length===2,'from level '+LC.big.lv+' a second: '+t.lordChant(L).map(id=>H[id].n).join(', '));
   const ch=t.newChief('bandits',LC.lv+1);ok(t.lordChant(ch).includes(LC.chief),'a chieftain: '+H[LC.chief].n);
   LC.on=false;ok(!t.lordChant(L).length,'LORD_CHANT.on false: none');LC.on=true}
  // ---- an enemy lord on the field: his charged skill among his actives, his own mind (ChampionMind, as a companion's: its chant
  // stepped as the companion's above), the charge begun when he casts it
  {const LC=t.LORD_CHANT,L=(t.W.lords||[]).find(l=>t.charOf(l).race==='dwarf'||t.charOf(l).race==='orc')||t.W.lords[0];L.lv=Math.max(L.lv|0,LC.lv);const id=t.lordChant(L)[0];
   t.G.enc={kind:'lord',ref:L,allies:[],foes:[],list:L.troops.slice()};t.startBattle({enemies:L.troops.slice(),deploy:false});const B=t.B,lordU=B.units.find(x=>x.team===1&&x.unit&&x.unit.isChar);
   ok(lordU&&lordU.unit.actives().includes(id)&&t.CharacterMind.of(lordU) instanceof t.ChampionMind,'an enemy lord on the field ('+(lordU&&lordU.type)+') knows '+H[id].n+', minded as a companion is');
   if(lordU){const S=t.champ(lordU);S.sp=S.mp=999;S.cds={};evs.length=0;ok(t.castAbility(lordU,id,{x:lordU.x,y:lordU.y})&&S.chant&&S.chant.id===id&&evs[0]==='chant:'+id,'and casting it, he begins its charge')}}
  // ---- its look and its bar: drawn without Math.random; the bar in Light too
  {learn('heal');const B=fight();const r0=Math.random;let n=0;Math.random=()=>{n++;return r0()};let fr=0;
   const fill=t.ctx.fillRect,c=t.ctx;c.fillRect=function(...a){fr++;return fill.apply(this,a)};
   try{t.castSkill('heal');step(.3);fr=0;n=0;t.skillChantAir();const full=fr;t.PREFS.bfx.v='light';fr=0;t.skillChantAir();const lite=fr;
    ok(n===0&&full>20&&lite>0&&lite<full,'Healing Light: runes, motes and a bar drawn ('+full+' marks; Light, the bar only: '+lite+'), no Math.random')}
   finally{Math.random=r0;c.fillRect=fill;t.PREFS.bfx.v='full'}}
 }finally{SC.on=on0;t.PREFS.bfx.v=lite0}
});
