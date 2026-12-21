'use strict';
// The skill fixes (batch C; the owner, 2026-12-21: "now build batch C, the skill fixes"; data/abilities.js SKILL_RULES): the War
// Banner one a side and a live ground; a fireball bursting where it was aimed; a boss's bleed and repeated stuns cut; the second
// actives stronger, Leap Slam's landing by its tuning; a foe's weapon art shown before it lands; the descriptions as the code is.
Kit.suite(({ok,info})=>{
 const t=T,R=t.SKILL_RULES,H=t.HSKILLS,chant0=t.SKILL_CHANT.on;
 // a fight: your hero at 200,200, your men and the foes standing still where each test puts them
 const fight=()=>{Kit.world();P.troops={hum_spear:4};t.startBattle({enemies:['militia','militia','militia','militia'],tournament:false});Kit.engage();const B=t.B,h=B.hero;
  for(const u of B.units){u.s={...u.s,spd:0};u.cd=999;u.hp=u.max=400;u.grp=u.hero?u.grp:null;u.x=40;u.y=40}h.x=200;h.y=200;B.aim=0;h.face=1;
  const X=t.HeroHands.of();X.sp=X.mp=999;X.cds={};return B};
 const mine=B=>B.units.filter(u=>u.team===0&&!u.hero),foes=B=>B.units.filter(u=>u.team===1);
 const step=(n,dt=.05)=>{for(let i=0;i<n&&t.B;i++)t.updateBattle(dt)};
 try{
  t.SKILL_CHANT.on=false;Kit.begin('soldier',1);Kit.clear();
  // ---- War Banner: one a side, its ground live while it stands, its time run with no hero's step
  {const B=fight(),h=B.hero,[a,b]=mine(B);a.x=h.x+20;a.y=h.y;b.x=h.x+300;b.y=h.y;
   ok(t.castAbility(h,'banner')&&B.banners.length===1&&a.wardT>0&&!(b.wardT>0),'planted: the man by it warded, the one far off not');
   b.x=h.x+30;step(2);ok(b.wardT>0,'one who walks up later is warded too');
   a.x=h.x+400;step(10);ok(!(a.wardT>0),'one who walks off is not, soon after ('+(a.wardT||0).toFixed(2)+' s)');
   const e=foes(B)[0];e.x=h.x+200;{const X=t.kitOf(h,'whirl').st;X.cds={};X.sp=X.mp=999}t.castAbility(e,'banner');t.castAbility(h,'banner');
   ok(B.banners.length===2&&B.banners.filter(x=>x.team===0).length===1,'one a side: theirs beside yours, yours planted again in place of the old');
   ok(!t.ABILITY_WHEN.banner(e,t.kitOf(e,'banner'),{near:()=>9,mine:[],d:10}),'a foe with his side’s banner up plants no other');
   h.hp=0;step(Math.ceil((10+1)/.05));ok(!B.banners.length,'their time runs out whoever leads (your hero down)')}
  // ---- Fireball: it bursts where it was aimed, no one in its way
  {const B=fight(),h=B.hero,e=foes(B)[0];e.x=h.x+100;e.y=h.y+20;B.arrows=[];
   t.fireBolt(h,0,60,{...h.s,range:140,magic:true,burst:true,splash:32,splashMul:.7,dt:'fire'},100);step(20,.03);
   ok(e.hp<400&&!B.arrows.length,'aimed 100 px off, it bursts there and burns the foe beside it ('+Math.round(400-e.hp)+')');
   const f=foes(B)[1];f.x=h.x+100;f.y=h.y+20;B.arrows=[];t.fireBolt(h,0,60,{...h.s,range:140,magic:true,burst:true,splash:32,splashMul:.7,dt:'fire'},400);step(20,.03);
   ok(f.hp===400,'aimed past its range, it bursts at its range, not by a foe it never reached')}
  // ---- a boss: Rending Chop's bleed a third; stunned again, less, the count gone after a quiet spell
  {const B=fight(),[e,o]=foes(B);e.boss={holds:()=>false,step(){}};t.ArtMarks.bleed(e,B.hero,.03,5);t.ArtMarks.bleed(o,B.hero,.03,5);
   ok(Math.abs(e.art.bleed.dps-o.art.bleed.dps*R.bleed.big)<1e-9,'a boss bleeds '+Math.round(R.bleed.big*100)+'% of what another does');
   t.stun(e,2);const s1=e.stun;e.stun=0;t.stun(e,2);const s2=e.stun;e.stun=0;t.stun(o,2);t.stun(o,2);
   ok(s1===2&&s2<s1&&Math.abs(s2-2/(1+R.stun.dr))<1e-9&&o.stun===2,'a boss stunned twice: '+s1+' s then '+s2.toFixed(2)+' s; anyone else 2 s each time');
   e.stun=0;step(Math.ceil(R.stun.decay/.05)+2);t.stun(e,2);ok(e.stun===2,'after '+R.stun.decay+' s with none, full again');
   const g=foes(B)[2];g.s={...g.s,big:true};t.stun(g,2);ok(Math.abs(g.stun-2*R.stun.big)<1e-9,'a big beast, as before, '+R.stun.big*100+'% the first time')}
  // ---- the second actives: stronger than before, Leap Slam's landing by its tuning
  {const B=fight(),h=B.hero,L=foes(B);L.forEach((e,i)=>{e.x=h.x+10+i*4;e.y=h.y});const d0={};
   let stunned=true;const hit=id=>{for(const e of L){e.hp=400;e.stun=0}{const X=t.kitOf(h,'whirl').st;X.cds={};X.sp=X.mp=999}t.castAbility(h,id);step(1,.001);if(id==='quake')stunned=L.filter(e=>e.hp<400).every(e=>e.stun>=.99);return L.reduce((s,e)=>s+400-e.hp,0)};
   const q=hit('quake'),nv=hit('nova');d0.quake=q;d0.nova=nv;
   ok(q>0&&stunned,'Earthquake: '+Math.round(q)+' all told, every foe it hurt stunned a second');
   ok(nv>0&&L.every(e=>e.slow>0),'Frost Nova: '+Math.round(nv)+' all told, every foe slowed');
   const k0=window.kitOf,ms=[];let k=1;window.kitOf=(u,id)=>{const K=k0(u,id);if(id==='leap'){K.A={...K.A,dmg:K.A.dmg*k};K.strike=(e,m)=>ms.push(m)}return K};
   try{const land=()=>{ms.length=0;{const X=t.kitOf(h,'whirl').st;X.cds={};X.sp=X.mp=999}h.x=200;h.y=200;const ok1=t.castAbility(h,'leap'),J=t.kitOf(h,'leap').st.leap;if(!J){info('leap not cast: '+ok1);return []}L.forEach((e,i)=>{e.x=J.tx+i*3;e.y=J.ty});step(25,.02);return ms.slice()};
    const a=land();k=2;const b=land();ok(a.length&&a.every(m=>Math.abs(m-1.5)<1e-9)&&b.length&&b.every(m=>Math.abs(m-3)<1e-9),'Leap Slam’s landing grows with its tuning (×'+a[0]+', then ×'+b[0]+' at twice)')}finally{window.kitOf=k0}
   info('damage all told on four militia: quake '+Math.round(d0.quake)+', nova '+Math.round(d0.nova))}
  // ---- a foe's weapon art: shown before it lands, broken by a stun; yours at once
  {const B=fight(),h=B.hero,e=foes(B)[0],m=mine(B)[0];
   ok(t.artWarn(e,'skull')&&t.artWarn(e,'skull').t===R.tell.t.skull&&!t.artWarn(m,'skull')&&!t.artWarn(h,'skull')&&!t.artWarn(e,'whirl'),'a foe’s Skull Crack has a wind-up of '+R.tell.t.skull+' s; your side’s and your hero’s none, nor a skill that is not an art')}
  // (a companion turned foe: a champion, his mind stepping his wind-up as it steps a chant)
  {P.comps={brann:{ap:0,role:''}};const c=t.compInit('brann'),C=t.charOf(c,'brann');c.gear.weapon=t.gearId('warhammer',2);c.gear.offhand=null;c.slots=Array(10).fill(null);C.actives();P.troops={hum_spear:2};
   Kit.world();t.startBattle({enemies:['militia'],tournament:false});Kit.engage();const B=t.B,u=B.units.find(x=>x.comp),m=B.units.find(x=>x.team===0&&!x.hero&&!x.comp);
   for(const x of B.units){x.s={...x.s,spd:0};x.cd=999}u.team=1;m.x=u.x+10;m.y=u.y;m.hp=m.max=400;B.hero.x=10;B.hero.y=10;const S=t.champ(u);S.sp=S.mp=999;S.cds={};
   const evs=[],ear=(type,d)=>{if(type==='cast'&&d.id==='skull')evs.push(B.t)};t.BATTLE_EARS.push(ear);
   try{const t0=B.t;t.castAbility(u,'skull',m);ok(S.chant&&S.chant.id==='skull'&&S.chant.look==='raise'&&!evs.length,'cast: raised high, nothing landed yet');
    step(Math.ceil(R.tell.t.skull/.02)+4,.02);ok(evs.length===1&&evs[0]-t0>=R.tell.t.skull-.03,'then it lands, '+(evs[0]-t0).toFixed(2)+' s on');
    S.cds={};evs.length=0;t.castAbility(u,'skull',m);t.stun(u,1);step(20,.02);ok(!evs.length&&!S.chant,'stunned in the wind-up, it is lost')}
   finally{t.BATTLE_EARS.splice(t.BATTLE_EARS.indexOf(ear),1);P.comps={}}}
  // ---- the descriptions as the code is
  {const TR=t.TREE;
   ok(!/Intellect/.test(TR.spell_mind.d)&&/\+22 mana/.test(TR.spell_mind.d),'Keen Mind: no Intellect, its mana as given ('+TR.spell_mind.d+')');
   ok(/20% less/.test(TR.pers_silver.d)&&/40% less/.test(TR.eng_drill.d)&&/stunning/.test(H.rush.d)&&/half speed/.test(H.nova.d)&&/1\.5×/.test(H.leap.d)&&/where you aim/.test(H.fireball.d),
    'Silver Tongue 20%, Drillmaster 40%, Shield Charge stuns, Frost Nova’s half speed, Leap Slam’s 1.5×, Fireball where you aim')}
 }catch(e){info('EXC '+e.message+' '+e.stack);ok(false,'threw')}finally{t.SKILL_CHANT.on=chant0;try{t.BattleSetup.undo()}catch(e){}}
});
