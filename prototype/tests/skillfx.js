'use strict';
// Skill effects (gfx/skillfx.js; the owner, 2026-12-01: "Can you also check how other skills effect works and can we improve that?"):
// each hero skill leaves its own signature (whirl's crescents, quake's fissures and spikes, a dash's cuts, the volley's mark, nova's
// shards and rime, heal's beam, rune and motes, the cry's shout and flares, a leap's crater, a fireball's comet, ring of fire and
// scorch, the War Banner itself), drawn only: no Math.random in what a cast leaves or in drawing it, none of it with Battle effects
// Light; the banner drawn on the field now, not in the HUD's frame.
Kit.suite(({ok,info})=>{
 const t=T,rnd0=Math.random,img0=t.ctx.drawImage,rect0=t.ctx.fillRect,lite0=t.PREFS.bfx.v,burst0=window.skillBurst,chant0=t.SKILL_CHANT.on;t.SKILL_CHANT.on=false;// (every skill at once here, as it was written for (the owner, 2026-12-01: "Can you make some of the skill charging/chanting time instead of instant"): what a skill does is tested here, its charge or chant in tests/skillchant.js; data/abilities.js SKILL_CHANT)
 const watch=f=>{const out={img:0,fill:0,rnd:0},c=t.ctx;c.drawImage=function(...a){out.img++;return img0.apply(this,a)};c.fillRect=function(...a){out.fill++;return rect0.apply(this,a)};
  Math.random=()=>{out.rnd++;return rnd0()};try{f()}finally{c.drawImage=img0;c.fillRect=rect0;Math.random=rnd0}return out};
 const start=()=>{Kit.world();t.startBattle({enemies:['militia','militia','militia','militia'],tournament:false});Kit.engage();const B=t.B,h=B.hero;for(const u of B.units){u.s={...u.s,spd:0};u.cd=999;u.hp=u.max=9999}
  B.units.filter(u=>u.team===1).forEach((e,i)=>{e.x=h.x+(i<2?14:50+i*8);e.y=h.y+(i%2?6:-6)});B.aiAim={x:h.x+70,y:h.y};B.aim=0;const X=t.HeroHands.of();X.sp=X.mp=999;X.cds={};return B};
 const kinds=()=>new Set(t.FXP.filter(p=>/^sk/.test(p.k)).map(p=>p.k));
 const SIG={whirl:['skArc','skBit'],quake:['skFissure','skSpike','skSmoke'],dash:['skCut'],volley:['skMark'],nova:['skShard','skChip','skRime'],heal:['skBeam','skRune','skMote'],cry:['skShout'],banner:['skSmoke']};
 try{
  Kit.begin('soldier',1);Kit.clear();t.PREFS.bfx.v='full';
  // ---- each cast: its signature, with no draw of Math.random in what it leaves
  for(const id of Object.keys(SIG)){const B=start(),f0=t.SKILL_CAST[id];let n=0,called=0;
   t.SKILL_CAST[id]=(u,d)=>{called++;Math.random=()=>{n++;return rnd0()};try{f0(u,d)}finally{Math.random=rnd0}};
   try{t.castAbility(B.hero,id,{x:B.hero.x+70,y:B.hero.y})}finally{t.SKILL_CAST[id]=f0}
   const k=kinds();ok(called===1&&SIG[id].every(x=>k.has(x))&&n===0,id+': its signature ('+[...k].join(' ')+'), no Math.random ('+n+')');
   if(id==='banner')ok(B.banners?.length===1&&t.BANNER_AT.has(B.banners[0]),'the banner: planted, its time kept');
   // (drawn at their middle: no throw, something drawn, no Math.random)
   for(const p of t.FXP)p.age=(p.del||0)+(p.life-(p.del||0))*.4;
   const w=watch(()=>{t.skillFxGround();t.skillFxAir()});ok(w.fill>0&&w.rnd===0,id+': drawn ('+w.fill+' fills, '+w.img+' pictures), no Math.random')}
  // ---- a leap's landing: the crater
  {const B=start();t.castAbility(B.hero,'leap',{x:B.hero.x+40,y:B.hero.y});for(let i=0;i<12;i++)t.updateBattle(.05);ok(kinds().has('skCrater'),'a leap lands: its crater ('+[...kinds()].join(' ')+')')}
  // ---- a fireball: a comet in flight, its burst a ring of fire and a scorch, none by Math.random
  {const B=start();let n=0,bursts=0;window.skillBurst=(...a)=>{bursts++;const r=Math.random;Math.random=()=>{n++;return rnd0()};try{burst0(...a)}finally{Math.random=r}};
   try{t.castAbility(B.hero,'fireball',{x:B.hero.x+50,y:B.hero.y});const a=B.arrows.find(x=>x.magic);ok(!!a&&a.src.splash>=28,'a fireball flies');
    if(a){const w=watch(()=>ok(t.skillBolt(a)===true,'drawn as a comet of fire'));ok(w.img>0&&w.rnd===0,'its puffs ('+w.img+'), no Math.random')}
    for(let i=0;i<40&&!bursts;i++)t.updateBattle(.05)}finally{window.skillBurst=burst0}
   const k=kinds();ok(bursts>0&&k.has('skBoom')&&k.has('skScorch')&&n===0,'it bursts: a ring of fire and a scorch ('+[...k].join(' ')+'), no Math.random ('+n+')');
   ok(t.skillBolt({x:10,y:10,src:{splash:0},magic:true})===false,'a plain magic bolt keeps its own look')}
  // ---- the slowed: frost at their feet
  {const B=start(),e=B.units.find(u=>u.team===1);e.slow=2;const w=watch(()=>t.skillMark(e,e.x,e.y,16));e.slow=0;const v=watch(()=>t.skillMark(e,e.x,e.y,16));ok(w.fill>0&&!v.fill&&!w.rnd,'frost at the feet of the slowed alone')}
  // ---- Battle effects Light: none of it
  {t.PREFS.bfx.v='light';const B=start();t.castAbility(B.hero,'whirl');ok(!kinds().size,'Light: no signature')}
  // ---- the banner: drawn on the field, no longer in the HUD's frame
  ok(!String(t.HeroHands.prototype.drawHud).includes('B.banner'),'the HUD draws no banner');
  {t.PREFS.bfx.v='full';const B=start();t.castAbility(B.hero,'banner');const w=watch(()=>{t.skillBannerGround();t.skillBannerAir()});ok(w.fill>20&&w.rnd===0,'the banner, its flag and its reach drawn on the field ('+w.fill+' fills)')}
 }finally{Math.random=rnd0;t.ctx.drawImage=img0;t.ctx.fillRect=rect0;t.PREFS.bfx.v=lite0;window.skillBurst=burst0;t.SKILL_CHANT.on=chant0;try{t.BattleSetup.undo()}catch(e){}}
});
