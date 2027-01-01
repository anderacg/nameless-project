'use strict';
// What a unit's card promises, measured in a running fight (the owner, 2027-01-01: "Ok recheck all"): each rank's share, every mastery
// pick (data/kits.js MASTERY) on a soldier of each kind that may take it, against the same soldier without it; no pick offered that
// can do nothing for its unit; the traits' numbers. Each measure: [what it says, what he got]
Kit.suite(({ok,info})=>{const t=T,G=t.G,L=t.BattleLab,R=t.RANKS,K=t.KITS,M=t.MASTERY,ST=t.ST,near=(a,b,e=.01)=>Math.abs(a-b)<=e,Gp=(type,count)=>({type,count}),seen=new Set();
 t.act('begin','soldier');G.quietEvents=true;t.GUIDE.on=false;const ai0=R.ai,rnd=Math.random;
 const lab=(l,r)=>{if(L.active)L.exit();G.mode='world';G.modal=false;L.start({leftGroups:[l],rightGroups:[r],morale:true,deploy:false,paused:true,ai:false,seed:42});const B=t.B;B.obs=[];G.mode='battle';
  const g=B.groups[t.playerGroups()[0]],f=Object.values(B.groups).find(x=>x.foe);for(const [q,x] of [[g,300],[f,1000]]){q.placeAt(x,300);t.layForm(q.id);q.units.forEach(u=>{u.x=q.ax+(u.sx||0);u.y=q.ay+(u.sy||0);u.cd=999})}return{B,g,f}};
 // (one group of a kind, its rank and picks, and its foe; its first moment played)
 const one=(type,picks=[],rank=1,foe='hum_foot',n=8)=>{R.ai=1;const x=lab(Gp(type,n),Gp(foe,8));Object.assign(t.battleRec(x.g),{rank,mxp:picks.length?2500:0,picks});x.B.paused=false;t.updateBattle(.01);x.u=x.g.units[0];x.e=x.f.units[0];return x};
 const run=(x,s)=>{for(let i=0;i<s*30;i++)t.updateBattle(1/30)};
 // (the same measure with and without the pick)
 const both=(type,pick,f,o={})=>{const a=f(one(type,o.with||[],o.rank,o.foe)),b=f(one(type,[...(o.with||[]),pick],o.rank,o.foe));return[a,b]};
 const is=(pick,kind,want,got,e)=>{seen.add(pick);ok(near(got,want,e),M[pick].n+' ('+kind+'): says '+(+want.toFixed(3))+', got '+(+got.toFixed(3)))};
 const ratio=(pick,kind,want,f,o,e)=>{const [a,b]=both(kind,pick,f,o);is(pick,kind,want,b/a,e)};
 const pace=x=>{x.g.moveTo(x.g.ax,x.g.ay+600);if(x.go)x.go(x);run(x,1);const u=x.u,y=u.y,X=u.x;run(x,1.5);return Math.hypot(u.x-X,u.y-y)};
 try{
  // ======== the ranks: each kind's, its share of damage, health and aim
  for(const k of ['hum_spear','hum_foot','hum_bow','hum_xbow','dw_sling','hum_knight','hum_hbow','hum_mage']){const a=one(k,[],1),A=[a.u.s.dmg,a.u.max,t.rankAim(a.u),a.u.vig,a.u.mor0],b=one(k,[],5),P=R.per;
   ok(near(b.u.s.dmg/A[0],1+4*P.dmg)&&near(b.u.max/A[1],1+4*P.hp,.03)&&near(t.rankAim(b.u)/A[2],1-4*P.aim)&&near(b.u.vig/A[3],1+4*P.vig),ST[k].n+' at rank 5: damage ×'+(b.u.s.dmg/A[0]).toFixed(2)+', health ×'+(b.u.max/A[1]).toFixed(2)+', aim ×'+(t.rankAim(b.u)/A[2]).toFixed(2)+', vigor ×'+(b.u.vig/A[3]).toFixed(2));
   Kit.progress(k)}
  // ======== the perks on his numbers
  for(const k of ['hum_bow','hum_long','elf_archer','dw_sling'])ratio('marksmen',k,1.1,x=>{run(x,.2);return x.u.s.range});
  for(const k of ['hum_bow','hum_xbow','hum_hbow','dw_sling'])ratio('steadyAim',k,.9,x=>t.aimErr(x.u).a);
  ratio('longReach','hum_pike',1.1,x=>x.u.s.reach);ratio('strongerSpell','hum_mage',1.15,x=>x.u.s.dmg);ratio('deepMana','hum_mage',1.1,x=>x.u.s.range);is('deepMana','aim',.9,(([a,b])=>b/a)(both('hum_mage','deepMana',x=>t.aimErr(x.u).a)));
  ratio('quickReload','hum_xbow',.85,x=>t.shotTimes(x.u).aim+t.shotTimes(x.u).reload);ratio('quickCast','hum_mage',.85,x=>t.shotTimes(x.u).aim+t.shotTimes(x.u).reload);
  ratio('drill','hum_foot',1+R.drill.dmg,x=>x.u.s.dmg,{},.001);
  // (armour: what it stops of a bolt, with and without)
  ratio('heavyBolt','hum_xbow',.6,x=>1-t.typeMul(x.u.s,ST.hum_guard));
  ratio('keenEyes','elf_marks',1.25,x=>t.fogRange(x.u),{},.02);
  Kit.progress('perks');
  // ======== on the move: paces really walked
  ratio('outriders','hum_knight',1.08,pace,{},.03);
  {const wp=(w,on)=>{const x=one('hum_guard',w,1);x.g.setForm('line');x.g.setWalk(true);if(on)x.g.setFlag('shieldWall',true);run(x,.3);const u=x.u,f=x.g.face||0,o={x:u.x+20*Math.cos(f),y:u.y+20*Math.sin(f),team:1};return{on:t.shieldWallActive(u),pace:t.formPace(u)*t.abilitySpeed(u),front:t.formTaken(u,o),arrow:t.formTaken(u,{...o,arrow:true})}},n=wp([],false),a=wp([],true),b=wp(['ironWall'],true);
   ok(a.on&&near(a.pace/n.pace,.6)&&near(a.front/n.front,.65),'Shield wall: 40% slower, 35% less from the front');seen.add('ironWall');ok(b.on&&near(b.pace,n.pace)&&near(b.front,a.front),'Iron wall: a shield wall at their own walking pace');ok(near(n.arrow/n.front,.7),'Shield: 30% less from arrows on its front')}
  // ======== charges
  {const ch=(pick,form)=>both('hum_knight',pick,x=>{if(form){x.g.setForm(form);run(x,.1)}const r=t.resolveOf(x.e);r.mor=90;x.u.x=x.e.x-14;x.u.y=x.e.y;x.u.vel=x.u.s.spd;x.u.hd=0;x.u.run=t.CHARGE.run;const m=r.mor,k=t.chargeMul(x.u,x.e);return[k,m-r.mor]});
   const [a,b]=ch('heavyCharge');is('heavyCharge','shock',1.25,b[1]/a[1]);is('heavyCharge','bonus',1.1,(b[0]-1)/(a[0]-1));
   const [c,d]=ch('wedgeDrill','wedge');is('wedgeDrill','bonus',1.15,(d[0]-1)/(c[0]-1));
   const [e,f]=ch('wedgeDrill');ok(near(e[0],f[0]),'Wedge drill: nothing out of a wedge, as it says');
   ok(near(a[0],1+t.CHARGE.cav),'Cavalry charge: a full run, ×'+a[0].toFixed(2));
   ratio('rideDown','hum_knight',1.3,x=>{x.e.rout=true;x.u.run=0;return t.chargeMul(x.u,x.e)})}
  Kit.progress('charges');
  // ======== pushes, cleave
  {const push=x=>{const u=x.u,X=u.x;x.g.hold();t.knock(u,u.x-5,u.y,3);run(x,.7);return Math.abs(u.x-X)};const [a,b]=both('hum_foot','holdLine',push);seen.add('holdLine');ok(b<a*.4,'Hold the line: pushed '+b.toFixed(1)+' px, not '+a.toFixed(1))}
  {const cl=x=>{const [e,o]=x.f.units;x.f.units.slice(2).forEach(q=>q.x+=200);x.u.x=e.x-8;x.u.y=e.y;o.x=e.x+6;o.y=e.y;run(x,.04);o.x=e.x+6;o.y=e.y;const h=o.hp,d=e.hp;t.kitStruck(e,10,x.u,false);return[h-o.hp,d-e.hp]};
   const [a,b]=both('hum_sword','cleave',cl);seen.add('cleave');ok(a[0]===0&&near(b[0],5),'Cleave: a second foe takes half ('+b[0].toFixed(1)+' of a blow of 10)')}
  Kit.progress('pushes');
  // ======== the skills, used: each does what its words say, and its mastery's improvement on top
  const use=(type,id,with_=[],foe)=>{const x=one(type,with_,5,foe);x.B.t=1;x.did=x.g.useAbility(id);x.S=x.g.abil?.[id];x.left=x.S?x.S.until-x.B.t:0;return x},U=t.UNIT_SKILLS;
  const lasts=(pick,type,id,n)=>{const a=use(type,id),b=use(type,id,[pick]);ok(a.did&&b.did,U[id].n+' ('+type+'): used');is(pick,'lasts',n,b.left-a.left)};
  {const s0=one('hum_pike',[],5).u.s,a=use('hum_pike','lunge'),b=use('hum_pike','lunge',['lungeUp']);is('lungeUp','damage',U.lunge.dmg+.05,b.u.s.dmg/s0.dmg);is('lungeUp','reach',U.lunge.reach+.05,b.u.s.reach/s0.reach);is('lungeUp','lasts',1,b.left-a.left)}
  {const g=w=>{const x=one('hum_foot',w,5);x.B.t=1;const r=x.g.resolve;r.mor=40;x.g.useAbility('rally');return r.mor-40},a=g([]),b=g(['rallyUp']);ok(near(a,15),'Rally: +'+a+' morale');is('rallyUp','morale',5,b-a)}
  {const x=one('hum_knight',['rallySkill'],5);x.B.t=1;x.g.resolve.mor=40;ok(x.g.useAbility('rally')&&near(x.g.resolve.mor,55),'Rally, bought with mastery by riders: +15');seen.add('rallySkill')}
  lasts('rapidUp','hum_bow','rapid',2);lasts('spurUp','hum_knight','spur',1);lasts('scoutUp','elf_marks','scout',3);
  {const x=one('hum_hbow',['rapidSkill'],5),a=t.Actor.of(x.u).shotTime();x.B.t=1;ok(x.g.useAbility('rapid'),'Rapid shot by horse archers: used');is('rapidSkill','shots',1.43,a/t.Actor.of(x.u).shotTime())}
  {const a=t.abilitySpeed(use('hum_knight','spur').u),b=t.abilitySpeed(use('hum_knight','spur',['spurUp']).u);ok(near(a,1.35),'Spur: ×'+a+' speed');is('spurUp','speed',.05,b-a)}
  {const x=one('elf_marks',[],5),a=t.fogRange(x.u);x.B.t=1;x.g.useAbility('scout');ok(near(t.fogRange(x.u)/a,U.scout.sight,.02)&&near(t.abilitySpeed(x.u),U.scout.speed),'Scout ahead: sees ×'+(t.fogRange(x.u)/a).toFixed(2)+', moves ×'+t.abilitySpeed(x.u))}
  {const x=use('hum_hbow','parthian',['parthian']);is('parthian','speed',1.2,t.abilitySpeed(x.u));ok(x.did&&x.g.skirmish&&near(x.left,8),'Parthian shot: skirmishing for '+x.left+' s');x.B.t+=8.1;t.abilityStep(x.g,.01);ok(!x.g.skirmish,'then as they were')}
  {const x=one('hum_sword',['counterstroke'],5),d=x.u.s.dmg;x.B.t=1;x.g.useAbility('counter');is('counterstroke','damage',1.25,x.u.s.dmg/d);ok(x.g.units.every(u=>u.cd===0),'Counterstroke: all at once')}
  {const shaken=w=>{const x=use('hum_xbow','volley',w),r=t.resolveOf(x.e);r.mor=90;t.kitStruck(x.e,4,x.u,true);return 90-r.mor},a=shaken([]),b=shaken(['volleyUp']);is('volleyUp','shock',(U.volley.shock+4)/U.volley.shock,b/a)}
  {const x=one('hum_bow',['arrowStorm'],5);x.f.units.forEach(u=>u.x-=450);run(x,.04);x.B.t+=1;const n=x.B.arrows.length,did=x.g.useAbility('storm');seen.add('arrowStorm');ok(did&&x.B.arrows.length-n===x.g.units.length,'Arrow storm: '+(x.B.arrows.length-n)+' arrows from '+x.g.units.length+' bows')}
  {const x=use('hum_mage','ward',['ward']);is('ward','damage',.7,t.kitGuard(x.u,x.e.s,'front'))}
  {const f=w=>{const x=one('hum_xbow',w,5),a=t.rankAim(x.u),c=x.u.s.cd;x.B.t=1;const did=x.g.useAbility('fire');return{did,aim:t.rankAim(x.u)/a,cd:x.u.s.cd/c,mul:t.arrowMul(x.u),dt:t.arrowSrc(x.u,x.u.s).dt,left:x.g.abil?.fire?.until-1}},a=f(['fireSkill']),b=f(['fireSkill','hotCoals']);
   seen.add('fireSkill');ok(a.did&&a.dt==='fire'&&near(a.mul,1.1)&&near(a.cd,K.fire.cd)&&near(a.aim,K.fire.aim)&&near(a.left,12),'Fire bolts: fire, +10% damage, slower and less true, for '+a.left+' s');is('hotCoals','aim',1,b.aim)}
  Kit.progress('skills');
  // ======== the spears' drills
  {const br=(w,o={})=>{const x=one('hum_pike',w,5,'hum_knight');x.g.face=0;if(o.brace){x.g.plant('brace',true);if(o.wait)x.B.t+=K.braceAt.set+.01}const u=x.u,k=x.e;x.run=()=>{k.x=u.x+10;k.y=u.y;k.hd=Math.PI;k.dir=Math.PI;k.vel=k.s.spd;k.run=t.CHARGE.run;k.kx=k.ky=0;k.stun=0;u.dir=0;u.face=1;return t.chargeMul(k,u)};return x};
   {const a=br([],{brace:true}),b=br(['quickBrace'],{brace:true});seen.add('quickBrace');ok(!a.g.planted('brace')&&b.g.planted('brace'),'Quick brace: braced at once, not after '+K.braceAt.set+' s')}
   {const a=br([]).run(),b=br(['hedge']).run();seen.add('hedge');ok(a>1&&b===1,'Hedge of spears: a charge unordered ×'+a.toFixed(2)+', with it ×'+b)}
   {const push=x=>{const u=x.u;u.kx=30;u.ky=0;t.abilityStep(x.g,.1);return Math.log(u.kx/30)},a=push(br([],{brace:true,wait:true})),b=push(br(['braceUp'],{brace:true,wait:true}));seen.add('braceUp');ok(near((1+b/(Math.log(.004)*.1))/(1+a/(Math.log(.004)*.1)),1/.8,.02),'Brace+: a push moves them 20% less')}
   {const f=w=>{const x=br(w,{brace:true,wait:true});x.B.t=5;x.g.posts.brace.at=0;x.g.useAbility('pikePush');x.run();const k=x.e;return[Math.hypot(k.kx||0,k.ky||0),k.stun||0]},a=f([]),b=f(['pikePush']);seen.add('pikePush');ok(b[0]>a[0]*1.2&&b[1]>=.8,'Pike push: the rider thrown back, staggered '+b[1].toFixed(1)+' s')}}
  // ======== a rider stepped down keeps his rank and picks
  {const x=one('hum_knight',['outriders','drill'],5),d=x.u.s.dmg,v=x.u.s.spd;t.Dismount.down(x.u,'order');const f=x.u.s;ok(near(f.dmg,d)&&!f.charge,'dismounted: his rank\'s damage kept ('+f.dmg.toFixed(1)+'), no charge');t.Dismount.up(x.u);ok(near(x.u.s.spd,v)&&near(x.u.s.dmg,d),'up again: as he rode')}
  // ======== the traits' numbers
  {const S=ST,tm=(a,d)=>t.typeMul(a,d),mu=(a,d)=>t.matchup(S[a],S[d])/tm(S[a],S[d]),sh=Object.keys(S).find(k=>t.TRAITS.shock.has(S[k])&&!S[k].mounted&&!S[k].beast),wd=Object.keys(S).find(k=>t.TRAITS.ward.has(S[k]));
   ok(near(mu('hum_levy','hum_knight'),1.6)&&near(mu('hum_pike','troll'),1.4),'Anti-cavalry ×1.6, Anti-large ×1.4');ok(near(mu(sh,'hum_bow'),1.4),'Shock troops ×1.4 against archers ('+sh+')');
   ok(near(tm(S.hum_mage,S[wd])/((S[wd].resist&&S[wd].resist[t.dtOf(S.hum_mage)])||1)/((t.RACE_RESIST[S[wd].race]||{})[t.dtOf(S.hum_mage)]||1),.6),'Warded: 40% less from magic ('+wd+')');
   const pl={...S.hum_guard,resist:null},bl={...S.hum_xbow,tags:[]};ok(near((1-tm(S.hum_xbow,pl))/(1-tm(bl,pl)),.5),'Armour-piercing: armour stops half')}
  {const W=n=>t.wedgeBonus(n);ok(near(W(6),.05)&&near(W(7),.075)&&near(W(16),.3)&&near(W(40),.3)&&!(W(5)>0),'Wedge: +5% at 6, +2.5 a rider more, +30% at 16 and no more');
   const x=one('hum_foot');x.u.x=x.e.x-14;x.u.y=x.e.y;x.u.run=t.CHARGE.run;x.u.vel=x.u.s.spd*2;const k=t.chargeMul(x.u,x.e);ok(k>1.2&&k<=1.3001,'Running charge: up to +30% (×'+k.toFixed(2)+')');
   const S=ST,wolf=Object.keys(S).find(q=>S[q].ability==='regen'),pn=Object.keys(S).filter(q=>S[q].ability==='pounce');const y=one('hum_foot');y.u.s={...y.u.s,ability:'regen'};y.u.hp=10;t.Actor.of(y.u).ability(.5);ok(near(y.u.hp,12),'Regenerate: 4 a second ('+wolf+', pounce: '+pn.length+' kinds)');
   const heavy={...S.hum_guard,resist:null,tags:['heavy'],armor:'plate'},bare={...S.hum_guard,resist:null,tags:[],armor:'none'};ok(near(t.matchup(S.hum_mage,heavy),t.matchup(S.hum_mage,bare))&&!/25%/.test(t.TRAITS.bolts.d),'Magic bolts: plate stops none of them, and no more is promised')}
  // ======== no pick offered that can do nothing for its unit; one made before that, given back
  {const bad=[];for(const k of Object.keys(ST)){const s=ST[k];if(!t.raceOf(s.race)||s.beast)continue;const Kt=t.UnitKit.of({type:k,rank:5,mxp:2500,picks:[]}),u={s,type:k,hp:1};
    for(const id of Kt.opts()){const P=M[id];if((P.aim||P.range)&&!(s.range>0)||P.ironWall&&!t.shieldEligible(u)||P.sk&&U[P.sk].able&&!U[P.sk].able(u)||P.ap&&!s.flat||(P.heavyCharge||P.wedgeDrill)&&!s.charge||P.up&&!Kt.has(P.up)&&!Kt.stances.includes(P.up)||P.foot&&s.mounted)bad.push(k+':'+id)}}
   ok(!bad.length,'every pick offered does something for its unit'+(bad.length?': '+bad.slice(0,6).join(' '):''));
   const g={id:'x',type:'dw_axe',rank:5,mxp:700,picks:['ironWall','cleave']};ok(t.masteryPending(g)===1&&!t.UnitKit.of(g).menu.includes('ironWall')&&t.UnitKit.of(g).perk('cleave'),'an Iron wall once taken by axemen with no shield: theirs to choose again, the rest kept');
   ok(!t.UnitKit.of({type:'hum_bow',rank:5,mxp:300}).opts().includes('hotCoals')&&t.UnitKit.of({type:'hum_bow',rank:5,mxp:300,buffs:[{id:'fireArrows'}]}).opts().includes('hotCoals'),'Hot coals: once they have Fire arrows')}
 }finally{R.ai=ai0;Math.random=rnd;if(L.active)L.exit()}
 {const left=Object.keys(M).filter(id=>!seen.has(id));ok(!left.length,'every mastery pick measured ('+seen.size+')'+(left.length?': not '+left.join(' '):''))}ok(!ERR.length,'no runtime errors'+(ERR.length?': '+ERR[0]:''))});
