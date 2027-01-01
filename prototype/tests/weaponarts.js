'use strict';
// The weapon arts (battle/weaponarts.js, gfx/artfx.js; the owner, 2026-12-01: "add more physical skill based in weapon types ...
// under weapon master trees", "Make cool effects for each", "Also let companions and lords use weapon skills"): nine actives on the
// One-handed, Two-handed, Shield and Archery trees, each cast only with its weapon in hand and each with an upgrade later in its tree;
// a companion, a lord or a chieftain knows the art of what it holds from its level, its trees as they were; each its own look, drawn
// only, none of it by Math.random.
Kit.suite(({ok,info})=>{
 const t=T,TR=t.TREE,H=t.HSKILLS,W=t.WEAPON_ARTS,rnd0=Math.random,lite0=t.PREFS.bfx.v,ai0=W.ai.on,chant0=t.SKILL_CHANT.on,ARTS=Object.keys(H).filter(id=>H[id].wpn);
 const GEAR={flurry:'sword',rend:'axe',shadow:'dagger',impale:'spear',crescent:'greatsword',skull:'warhammer',rush:'sword',pierceshot:'bow',heavybolt:'crossbow'};
 const arm=id=>{P.gear.weapon=t.gearId(GEAR[id],2);P.gear.offhand=id==='rush'?t.gearId('shield',2):null;P.gear.quiver=null};
 const learn=id=>{const N=TR[H[id].learn];P.sk[N.prof].lv=99;P.level=99;for(const x of t.talentsOf(P).pathTo(N.id))P.tree.push(x);t.slotSkill(id)};
 const evs=[];t.BATTLE_EARS.push((type,d)=>{if(type==='art'||type==='cast')evs.push([type,d&&d.id])});
 // a fight: the foes in a line before your hero (dx apart from dx0), standing still and hard to kill
 const fight=(dx0=12,dx=10,n=3)=>{Kit.world();t.startBattle({enemies:['militia','militia','militia','militia'],tournament:false});Kit.engage();const B=t.B,h=B.hero;
  for(const u of B.units){u.s={...u.s,spd:0};u.cd=999;if(u!==h)u.hp=u.max=400;u.grp=u.hero?u.grp:null}h.x=200;h.y=200;
  B.units.filter(u=>u.team===0&&!u.hero).forEach((u,i)=>{u.x=40+i*6;u.y=40});B.units.filter(u=>u.team===1).forEach((e,i)=>{e.x=i<n?h.x+dx0+i*dx:h.x+400;e.y=i<n?h.y:h.y+120});
  B.aim=0;B.aiAim={x:h.x+60,y:h.y};h.face=1;const X=t.HeroHands.of();X.sp=X.mp=999;X.cds={};evs.length=0;return B};
 const foes=B=>B.units.filter(u=>u.team===1);
 const step=(n,dt=.02)=>{for(let i=0;i<n&&t.B;i++)t.updateBattle(dt)};
 const done=()=>{};// (each fight set aside by the next, as tests/skillfx.js does)
 try{
  t.SKILL_CHANT.on=false;// (every skill at once here, as it was written for (the owner, 2026-12-01: "Can you make some of the skill charging/chanting time instead of instant"): what a skill does is tested here, its charge or chant in tests/skillchant.js; data/abilities.js SKILL_CHANT)
  Kit.begin('soldier',1);Kit.clear();t.PREFS.bfx.v='full';
  // ---- on the trees: each art a node of its weapon's tree off one of its first nodes, its upgrade a ring past it
  ok(ARTS.length===9&&ARTS.every(id=>{const N=TR[H[id].learn];return N&&N.t==='w'&&N.art&&N.m.unlock===id&&N.links.length===2&&TR[N.links[0]].prof===N.prof&&!TR[N.links[0]].art&&TR[N.links[1]].art&&TR[N.links[1]].links.length===1}),
   'nine weapon arts, each a node off its weapon’s tree with one upgrade past it ('+ARTS.map(id=>H[id].n).join(', ')+')');
  ok(ARTS.every(id=>{const N=TR[H[id].learn],U=TR[N.links[1]];return t.talentsOf(P).gate(N.id)<=t.TREE_GATE[2]&&t.talentsOf(P).gate(U.id)>t.talentsOf(P).gate(N.id)&&/Needs /.test(N.d)}),
   'each opens early (at '+[...new Set(ARTS.map(id=>t.talentsOf(P).gate(H[id].learn)))].join(' or ')+'), its upgrade later, its node saying what it needs');
  ok(['oneh','twoh','block','archery'].every(k=>ARTS.some(id=>TR[H[id].learn].prof===k)),'in today’s trees: One-handed, Two-handed, Shield, Archery');
  // ---- AI characters spend their points as before: the art nodes left out, their trees the same with them there or not
  {const W0=t.G.world||{},L=(t.W.lords||[])[0];const grow=()=>{const o=JSON.parse(JSON.stringify(L));for(const k of ['kit','tree','slots','gear','gearT'])delete o[k];o.lv=12;o.sk={oneh:{lv:30,xp:0},twoh:{lv:30,xp:0},block:{lv:30,xp:0},archery:{lv:30,xp:0},lead:{lv:10,xp:0}};const c=new t.Lord(o);t.charKit(c);return o.tree.slice()};
   const a=grow(),hid=[];for(const id of Object.keys(TR).filter(id=>TR[id].art)){hid.push([id,TR[id]]);delete TR[id]}const lk=new Map();for(const id in TR)if(TR[id].links){lk.set(id,TR[id].links);TR[id].links=TR[id].links.filter(l=>TR[l])}
   let b;try{b=grow()}finally{for(const [id,N] of hid)TR[id]=N;for(const [id,l] of lk)TR[id].links=l}
   ok(a.join()===b.join()&&!a.some(id=>TR[id].art),'a lord grows the same trees with the arts’ nodes there or not ('+a.length+' nodes, none an art)');void W0}
  // ---- your hero: each art learned and cast with its weapon
  P.troops={};for(const id of ARTS)learn(id);
  ok(ARTS.every(t.knows),'all nine learned');
  {arm('flurry');const B=fight();const e=foes(B)[0];t.castSkill('flurry');step(20);const cuts=evs.filter(x=>x[0]==='art'&&x[1]==='flurry').length;
   ok(cuts===W.flurry.cuts&&e.hp<400&&B.hx.cds.flurry>0,'Flurry: '+cuts+' cuts at the foe in front ('+Math.round(400-e.hp)+' damage)');done()}
  {arm('rend');const B=fight();const e=foes(B)[0];t.castSkill('rend');const h1=e.hp;step(50,.05);
   ok(h1<400&&e.hp<h1&&e.art&&e.art.crack>0,'Rending Chop: a heavy cut, then bleeding ('+Math.round(h1-e.hp)+' more), armour cracked');
   const o=foes(B)[3],w0=e.hp,o0=o.hp;t.Actor.of(e).wound(40,1,'slash',B.hero,false);t.Actor.of(o).wound(40,1,'slash',B.hero,false);ok(w0-e.hp>o0-o.hp,'cracked armour lets more through ('+Math.round(w0-e.hp)+' against '+Math.round(o0-o.hp)+')');done()}
  {arm('shadow');const B=fight(40,10,1);const e=foes(B)[0],h=B.hero;t.castSkill('shadow');
   ok(h.x>e.x&&Math.hypot(h.x-e.x,h.y-e.y)<20&&e.hp<400&&B.floats.some(f=>f.t==='Crit')&&B.hx.inv>0,'Shadowstep: behind the foe at once, unhurt the while, a sure crit in his back');
   const B2=fight(300,10,1);t.castSkill('shadow');ok(!(B2.hx.cds.shadow>0),'with no foe in its reach it is not spent');done()}
  {arm('impale');const B=fight(10,9,3);const L=foes(B).slice(0,3);t.castSkill('impale');const p={x:L[0].x,y:L[0].y};L[0].kx=300;step(10);
   ok(L.every(e=>e.hp<400)&&L[0].art&&L[0].art.pin&&L[0].x===p.x&&L[0].y===p.y,'Impale: through all three in line, the first pinned where he stood');done()}
  {arm('crescent');const B=fight(12,0,1);const F=foes(B),front=F[0],back=F[1];back.x=B.hero.x-14;back.y=B.hero.y;front.y=B.hero.y+4;t.castSkill('crescent');
   ok(front.hp<400&&(front.kx||0)>0&&back.hp===400,'Crescent Cleave: the arc in front hit and thrown back, the one behind untouched');done()}
  {arm('skull');const B=fight();const e=foes(B)[0];t.castSkill('skull');ok(e.hp<400&&e.stun>=W.skull.stun*.99&&e.art.crack>0,'Skull Crack: stunned '+e.stun.toFixed(1)+'s, armour cracked');done()}
  {arm('rush');const B=fight(30,0,1);const e=foes(B)[0],h=B.hero,x0=h.x;t.castSkill('rush');ok(h.art&&h.art.guard>0,'Shield Charge: under way, behind the shield');
   const hp=h.hp;t.Actor.of(h).wound(20,1,'slash',e,false);const took=hp-h.hp;step(30);
   ok(h.x>x0+W.rush.dist*.8&&e.stun>0&&e.hp<400&&took<=11,'and carries '+Math.round(h.x-x0)+' on, the foe in the way down; half damage taken meanwhile ('+took+' of 20)');done()}
  {arm('pierceshot');P.gear.quiver='q_master';const B=fight(30,12,4);B.arrows=[];const n0=t.heroShotsLeft();t.castSkill('pierceshot');const a=B.arrows[0];step(40);
   ok(a&&a.pierce!=null&&foes(B).slice(0,4).every(e=>e.hp<400)&&t.heroShotsLeft()===n0-1,'Piercing Shot: one arrow through all four in line');done()}
  {arm('heavybolt');P.gear.quiver='q_master';const B=fight(40,0,1);const e=foes(B)[0];B.arrows=[];t.castSkill('heavybolt');let st=0;for(let i=0;i<30&&t.B&&!st;i++){t.updateBattle(.02);st=e.stun}
   ok(e.hp<400&&st>0,'Heavy Bolt: a heavy hit, the mark staggered');done()}
  // ---- the wrong weapon: refused, and the bar says so
  {arm('flurry');const B=fight();P.slots=['rend',...Array(9).fill(null)];t.buildSlotBar();t.castSkill('rend');t.updateSkillBar();const b=document.querySelector('#slotbar [data-slot="0"]');
   ok(!(B.hx.cds.rend>0)&&B.floats.some(f=>/Rending Chop needs an axe/.test(f.t))&&b&&b.disabled&&/needs an axe/.test(b.textContent),'with a sword in hand Rending Chop will not cast, and its slot shows it locked ('+(b&&b.textContent)+')');
   ok(!t.chooseAbility(B.hero)||!(B.hx.cds.rend>0),'nor does your hero under command reach for it');done()}
  // ---- its upgrade
  {const a0=t.abil('flurry');P.tree.push('oneh_flurry2');const a1=t.abil('flurry');ok(a1.dmg>a0.dmg&&a1.cd<a0.cd,'Flashing Steel: Flurry harder ('+a1.dmg.toFixed(2)+'×) and sooner back ('+a1.cd+'s)')}
  // ---- your hero under command reaches for it herself
  {arm('skull');P.slots=['skull',...Array(9).fill(null)];const B=fight();const e=foes(B)[0];ok(t.chooseAbility(B.hero)&&B.hx.cds.skull>0&&e.stun>0,'under command your hero swings Skull Crack at the foe before her');done()}
  // ---- companions and lords: the art of what they hold, from WEAPON_ARTS.ai's level, in a free slot of their own
  {P.comps={brann:{ap:0,role:''}};const c=t.compInit('brann'),C=t.charOf(c,'brann');C.actives();c.gear.weapon=t.gearId('sword',2);c.gear.offhand=null;c.lv=W.ai.lv.flurry-1;
   ok(!C.actives().includes('flurry'),'a companion below Flurry’s level ('+W.ai.lv.flurry+') does not know it');
   c.lv=W.ai.lv.flurry;ok(C.actives().includes('flurry')&&c.slots.includes('flurry')&&!c.tree.includes('oneh_flurry'),'at it, a sword in hand: Flurry, in a slot of its own (its trees untouched)');
   c.gear.weapon=t.gearId('axe',2);c.lv=Math.max(c.lv,W.ai.lv.rend,W.ai.lv.rush);c.gear.offhand=t.gearId('shield',2);const A=C.actives();ok(A.includes('rend')&&A.includes('rush')&&!c.slots.includes('flurry'),'an axe and a shield: Rending Chop and Shield Charge; Flurry gone with the sword ('+A.join(', ')+')');
   W.ai.on=false;ok(!C.actives().some(id=>H[id].wpn),'WEAPON_ARTS.ai off: none');W.ai.on=true;
   // (in a fight: the companion casts it)
   c.gear.weapon=t.gearId('warhammer',2);c.gear.offhand=null;c.lv=Math.max(c.lv,W.ai.lv.skull);c.slots=Array(10).fill(null);C.actives();P.troops={};
   Kit.world();t.startBattle({enemies:['militia','militia','militia'],tournament:false});Kit.engage();const B=t.B,u=B.units.find(x=>x.comp);const e=B.units.find(x=>x.team===1);
   for(const x of B.units){x.s={...x.s,spd:0};x.cd=999}e.x=u.x+10;e.y=u.y;e.hp=e.max=400;B.hero.x=10;B.hero.y=10;const S=t.champ(u);S.sp=S.mp=999;S.cds={};
   ok(t.chooseAbility(u)&&S.cds.skull>0&&e.stun>0&&e.hp<400,'in a fight the companion swings Skull Crack itself');done();P.comps={}}
  {const L=t.W.lords[0],Lc=t.charOf(L);Lc.kit();L.lv=Math.max(L.lv,9);const fam=t.wpnFam(t.ITEMS[L.gear.weapon]);const id=ARTS.find(a=>H[a].wpn.includes(fam));
   ok(!id||Lc.actives().includes(id),'a lord with '+(fam||'no weapon')+' knows '+(id?H[id].n:'no art')+' ('+Lc.actives().join(', ')+')')}
  // ---- the looks: each its signature, none by Math.random, drawn without it; none with Light
  const SIG={flurry:['waSlash','waSpark','waStar'],rend:['waSlash','waDrop'],shadow:['waGhost','waFlash','waSlash','skSmoke'],impale:['waThrust','waSpark','waShock'],crescent:['waCrescent','skBit','waStreak'],
   skull:['waSlam','waShock','skFissure','waStar'],rush:['waSpeed','waRim','skSmoke'],pierceshot:['waTrail','waSpark'],heavybolt:['waTrail','waShock','waJolt']};
  const kinds=()=>new Set(t.FXP.map(p=>p.k));
  for(const id of ARTS){arm(id);P.gear.quiver='q_master';const B=fight(id==='shadow'?30:id==='rush'||id.endsWith('shot')||id==='heavybolt'?30:12,10,3);t.FXP.length=0;
   const L0=t.ART_LOOK[id],H0=t.ART_HIT[id];let n=0;const wrap=f=>f&&((u,d)=>{Math.random=()=>{n++;return rnd0()};try{f(u,d)}finally{Math.random=rnd0}});
   if(L0)t.ART_LOOK[id]=wrap(L0);if(H0)t.ART_HIT[id]=wrap(H0);try{t.castSkill(id);step(id==='flurry'||id==='rush'?20:12)}finally{if(L0)t.ART_LOOK[id]=L0;if(H0)t.ART_HIT[id]=H0}
   const k=kinds();ok(SIG[id].every(x=>k.has(x))&&n===0,H[id].n+': its look ('+[...k].filter(x=>/^(wa|sk)/.test(x)).join(' ')+'), no Math.random ('+n+')');
   for(const p of t.FXP)p.age=(p.del||0)+(p.life-(p.del||0))*.3;let r=0;const c=t.ctx,f0=c.fillRect,s0=c.fill;let fills=0;c.fillRect=function(...a){fills++;return f0.apply(this,a)};c.fill=function(...a){fills++;return s0.apply(this,a)};Math.random=()=>{r++;return rnd0()};
   try{t.skillFxGround();t.skillFxAir();for(const u of B.units)if(u.art)t.skillMark(u,u.x,u.y,16)}finally{Math.random=rnd0;c.fillRect=f0;c.fill=s0}ok(fills>0&&r===0,H[id].n+': drawn ('+fills+' fills), no Math.random');done()}
  {t.PREFS.bfx.v='light';arm('crescent');fight();t.FXP.length=0;t.castSkill('crescent');ok(![...kinds()].some(x=>/^wa/.test(x)),'Light: no looks');done();t.PREFS.bfx.v='full'}
 }catch(e){info('EXC '+e.message+' '+e.stack);ok(false,'threw')}finally{Math.random=rnd0;t.PREFS.bfx.v=lite0;W.ai.on=ai0;t.SKILL_CHANT.on=chant0;try{t.BattleSetup.undo()}catch(e){}}
});
