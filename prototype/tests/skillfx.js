'use strict';
// Skill effects (gfx/skillfx.js; the owner, 2026-12-01: "Can you also check how other skills effect works and can we improve that?"):
// each hero skill leaves its own signature (whirl's crescents, quake's fissures and spikes, a dash's cuts, the volley's mark, nova's
// shards and rime, heal's beam, rune and motes, the cry's shout and flares, a leap's crater, a fireball's comet, ring of fire and
// scorch, the War Banner itself), drawn only: no Math.random in what a cast leaves or in drawing it, none of it with Battle effects
// Light; the banner drawn on the field now, not in the HUD's frame.
Kit.suite(({ok,info})=>{
 const t=T,rnd0=Math.random,img0=t.ctx.drawImage,rect0=t.ctx.fillRect,shape0=t.ctx.fill,lite0=t.PREFS.bfx.v,burst0=window.skillBurst,chant0=t.SKILL_CHANT.on;t.SKILL_CHANT.on=false;// (every skill at once here, as it was written for (the owner, 2026-12-01: "Can you make some of the skill charging/chanting time instead of instant"): what a skill does is tested here, its charge or chant in tests/skillchant.js; data/abilities.js SKILL_CHANT)
 const watch=f=>{const out={img:0,fill:0,rnd:0},c=t.ctx;c.drawImage=function(...a){out.img++;return img0.apply(this,a)};c.fillRect=function(...a){out.fill++;return rect0.apply(this,a)};c.fill=function(...a){out.fill++;return shape0.apply(this,a)};// (a square or a shape: sparks.js)
  Math.random=()=>{out.rnd++;return rnd0()};try{f()}finally{c.drawImage=img0;c.fillRect=rect0;c.fill=shape0;Math.random=rnd0}return out};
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
 // ---- speed (the owner, 2026-12-20: "Shall we enhance and optimize them?"): no save and restore for each particle, in either layer, on
 //  either field; each pass's own kinds only; a light a kept picture, no gradient made for it each frame; the lists capped without a copy
 {t.PREFS.bfx.v='full';const B=start(),h=B.hero,c=t.ctx,keep={};const count=f=>{const n={save:0,restore:0,setTransform:0,grad:0};
   for(const k of ['save','restore','setTransform'])keep[k]=c[k];keep.g=c.createRadialGradient;c.save=function(){n.save++;return keep.save.apply(this,arguments)};c.restore=function(){n.restore++;return keep.restore.apply(this,arguments)};
   c.setTransform=function(){n.setTransform++;return keep.setTransform.apply(this,arguments)};c.createRadialGradient=function(){n.grad++;return keep.g.apply(this,arguments)};
   try{f()}finally{for(const k of ['save','restore','setTransform'])c[k]=keep[k];c.createRadialGradient=keep.g}return n};
  const fill=m=>{B.vfx=[];t.FXP.length=0;for(let i=0;i<m;i++){const x=h.x+(i%20)*3,y=h.y+(i/20|0)*3;t.vfxOn(h,()=>{t.vfx({k:'spark',x,y,vx:9,vy:-9,life:.3,col:'#fff'});t.vfx({k:'dust',x,y,vx:1,vy:0,r:2,grow:5,life:.5,col:'200,184,150'});t.vfx({k:'glow',x,y,r:9,life:.2,col:'#fff4d0'});t.vfx({k:'ember',x,y,vx:0,vy:-5,life:.4,col:'#ffd070'})},6);
   t.fxp({k:'skMote',x,y,fol:h,rise:16,life:.8,col:'140,240,140'});t.fxp({k:'skRune',x,y,r:13,life:1,area:true});t.fxp({k:'flash',x,y,r:7,col:'255,80,60',life:.25});t.fxp({k:'waStar',x,y,r:5,col:'255,250,220',life:.3})}
   for(const p of t.FXP)p.age=.05};
  const draw=()=>count(()=>{t.vfxGround();t.stateGround();t.heroFxGround();t.skillFxGround();t.vfxAir();t.stateFxAir();t.heroFxAir();t.skillFxAir()});
  fill(10);const a=draw();fill(80);const b=draw();
  ok(a.save===b.save&&a.restore===b.restore&&b.save<=12,'no save or restore for each particle: '+a.save+' saves with 40 of the battle\'s and 40 drawn-only particles, '+b.save+' with 320 and 320 ('+(B.world?'a fight on the map, each at his size':'a field of its own')+')');
  ok(b.grad===0,'their lights kept pictures: no gradient made as they are drawn ('+b.grad+')');
  {const p0=t.glowPic('#fff','rgba(0,0,0,0)',9.2),p1=t.glowPic('#fff','rgba(0,0,0,0)',9.7);ok(p0===p1&&p0.width===20,'a light of a colour and a size made once ('+p0.width+' px)')}
  // (the battle's own list at its cap: the oldest let go, one for each born, as it always was)
  {const m0=t.VFX.max;t.VFX.max=5;try{B.vfx=[];for(let i=0;i<8;i++)t.vfx({k:'dust',x:i,y:0,life:1});ok(B.vfx.length===5&&B.vfx.map(p=>p.x).join()==='3,4,5,6,7','the battle\'s effects at their cap: the oldest let go, in order ('+B.vfx.map(p=>p.x).join()+')')}finally{t.VFX.max=m0}}
  // (the drawn-only list over its cap: those with the least life left go first, a scorch on the ground kept and a flash just begun)
  {const cap=t.Quality?t.Quality.now.fxCap:t.FXP_CAP;t.FXP.length=0;t.fxp({k:'skScorch',x:0,y:0,r:9,seed:1,life:4,area:true});for(let i=0;i<cap;i++){t.fxp({k:'spark',x:i,y:0,life:.5,col:'#fff'});t.FXP[t.FXP.length-1].age=.4}
   const fl=t.fxp({k:'flash',x:-1,y:0,r:4,life:.3,col:'255,255,255'})||t.FXP[t.FXP.length-1];for(let i=0;i<40;i++)t.fxp({k:'spark',x:cap+i,y:0,life:.5,col:'#fff'});
   ok(t.FXP.length<=cap+1&&t.FXP[0].k==='skScorch'&&t.FXP.includes(fl)&&t.FXP[t.FXP.length-1].x===cap+39,'over its cap those nearest their end go, the scorch and a flash just begun stay ('+t.FXP.length+' of '+cap+')')}
  B.vfx=[];t.FXP.length=0}
 // ---- one colour a school, its cast and the ring it leaves (vfx.js SKILL_SCHOOL)
 {const S=t.SKILL_SCHOOL,C=t.STATE_FX.col,lead=S.lead.col;ok(C.cry===lead&&C.banner===lead&&C.stand===lead&&C.rally===lead,'War Cry, the banner, Stand Fast! and a rally: their rings their school\'s gold ('+lead+'), as they are cast');
  const ids=Object.values(S).flatMap(o=>o.of);ok(ids.length===new Set(ids).size&&Object.values(S).every(o=>/^\d+,\d+,\d+$/.test(o.col)),'each skill in one school, each school one colour ('+Object.keys(S).join(', ')+')');
  const B=start(),h=B.hero;for(const id of ['heal','fireball','nova','cry']){t.FXP.length=0;t.battleEvent('cast',{u:h,id,st:{}});const f=t.FXP.find(p=>p.k==='flash');ok(f&&f.col===t.schoolCol(id),id+': its light at his hand its school\'s ('+(f&&f.col)+')')}
  t.FXP.length=0;t.castAbility(h,'cry');const sh=t.FXP.find(p=>p.k==='skShout');if(sh){sh.age=sh.del+.1;const st=[];const fr=t.ctx.fillRect;t.ctx.fillRect=function(...a){st.push(this.fillStyle);return fr.apply(this,a)};try{t.skillFxAir()}finally{t.ctx.fillRect=fr}
   ok(st.some(s=>/^rgba\(232, 185, 74/.test(s)),'its shout in it too')}}
 // ---- one shape for every reach on the ground: a circle of it, as it is reckoned (vfx.js GROUND_MARK)
 {const B=start(),h=B.hero;B.vfx=[{k:'shock',x:h.x,y:h.y,r:40,area:true,life:.5,max:1,col:'255,200,100'}];const c=t.ctx,el=c.ellipse,seen=[];c.ellipse=function(...a){seen.push(a);return el.apply(this,a)};try{t.vfxGround()}finally{c.ellipse=el}
  ok(t.GROUND_MARK.sq===1&&seen.length&&seen.every(a=>a[2]===a[3]),'a shockwave over the ground a circle ('+seen.map(a=>a[2].toFixed(0)+'x'+a[3].toFixed(0)).join()+'), as the reach it strikes');
  t.FXP.length=0;t.castAbility(h,'volley',{x:h.x+70,y:h.y});const mk=t.FXP.find(p=>p.k==='skMark');if(mk){mk.age=.5;const pts=[],fr=c.fillRect;c.fillRect=function(...a){pts.push(a);return fr.apply(this,a)};try{t.skillFxGround()}finally{c.fillRect=fr}
   const xs=pts.map(a=>a[0]),ys=pts.map(a=>a[1]),w=Math.max(...xs)-Math.min(...xs),d=Math.max(...ys)-Math.min(...ys);ok(Math.abs(w-d)<=3,'the volley\'s mark as deep as it is wide ('+w+' x '+d+' px), the circle its arrows fall in')}
  B.vfx=[];t.FXP.length=0}
 // ---- the words over the fight (vfx.js drawFloats): a cast's name one a caster, the same cast near merged, clear of the plates; the
 //  numbers stacked, none over another; the battle's floats untouched
 {const B=start(),h=B.hero,E=B.units.filter(u=>u.team===1),I=new DOMMatrix(),i0=B.icons;B.floats=[];
  try{const [a,b,c]=E;a.x=200;a.y=200;b.x=210;b.y=204;c.x=330;c.y=200;t.castSay(a,'Whirlwind');t.castSay(a,'Fireball');t.castSay(b,'Fireball');t.castSay(c,'Earthquake');
   for(let i=0;i<8;i++){B.floats.push({x:300,y:150,t:String(10+i),life:.7,c:'#ffe08a',age:i*.01})}
   const before=JSON.stringify(B.floats),P=t.floatPlan(I,I),casts=P.filter(o=>o.cast),nums=P.filter(o=>!o.cast);
   ok(casts.length===2&&casts.some(o=>o.s==='Fireball \u00d72')&&!casts.some(o=>/Whirlwind/.test(o.s))&&casts.some(o=>o.s==='Earthquake'),'cast names: one a caster, his newest; the same one cast near merged ('+casts.map(o=>o.s).join(' | ')+')');
   const over=(o,q)=>o.x0<q.x1&&q.x0<o.x1&&o.y0<q.y1&&q.y0<o.y1;ok(nums.length>=3&&nums.length<=t.FLOAT_LAY.stack+1&&nums.every((o,i)=>nums.every((q,j)=>i===j||!over(o,q))),'a blow\'s numbers on one spot stacked, none over another ('+nums.length+' of 8 shown, '+nums.map(o=>o.Y.toFixed(0)).join(' ')+')');
   const e=casts.find(o=>o.s==='Earthquake');B.icons=[{g:'x',x:e.x0-2,y:e.y0-4,w:e.x1-e.x0+4,h:e.y1-e.y0+8,bw:e.x1-e.x0+4}];const r=B.icons[0],P2=t.floatPlan(I,I),e2=P2.find(o=>o.s==='Earthquake');
   ok(e2&&!(e2.x0<r.x+r.bw&&r.x<e2.x1&&e2.y0<r.y+r.h&&r.y<e2.y1),'a cast\'s name lifted clear of a group\'s plate where it would stand ('+(e2&&e2.Y.toFixed(0))+', the plate '+r.y.toFixed(0)+'-'+(r.y+r.h).toFixed(0)+')');
   t.drawFloats(I);ok(JSON.stringify(B.floats)===before,'drawn only: the battle\'s floats as they were')}finally{B.icons=i0;B.floats=[]}}
 }finally{Math.random=rnd0;t.ctx.drawImage=img0;t.ctx.fillRect=rect0;t.PREFS.bfx.v=lite0;window.skillBurst=burst0;t.SKILL_CHANT.on=chant0;try{t.BattleSetup.undo()}catch(e){}}
});
