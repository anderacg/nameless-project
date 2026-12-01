'use strict';
window.ARENA=true;// (the battle screen's own field: tests/harness.js; one case below on the map, WORLD_BATTLE.on)
// Special units (data/specials.js SPECIALS, battle/specials.js, gfx/specialfx.js; doc/SPECIAL_UNITS_DESIGN.md; the owner, 2026-12-01:
// "Add special units for each race or factions? ... Like wolf tamer or beast tamer", "Work on all of your suggestions (units)", "Hold
// on the new sprite"): each one's behaviour and its counter, the Warg Master's wolves bound and scattering when he falls, his Howl;
// the War Priest's chant healing and broken by a stun, his Blessing; the Runesmith's rune slowing, then gone; the Beastcaller's hart
// and vines; the Beast Tamer's bear breaking loose; the Netter's net pinning, cut free by a friend. Enemy lords and bands bring them
// only above their gates, the same each time; the barracks hire them within their caps and gates; their looks drawn without
// Math.random, their effects none in Light but what you must see; SPECIALS.on false, none of it; on the map too.
Kit.suite(({ok,info})=>{
 const t=T,S=t.SPECIALS,on0=S.on,lite0=t.PREFS.bfx.v,save=JSON.stringify({enemy:S.enemy,loose:S.loose}),evs=[];
 t.BATTLE_EARS.push((type,d)=>{if(['cast','chant','chantbreak','bond'].includes(type))evs.push(type+':'+(d&&(d.id||d.how)))});
 const step=(s,dt=1/30)=>{for(let i=0;i<Math.round(s/dt)&&t.B&&!t.B.over;i++)t.updateBattle(dt)};
 const d2=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 // (a fight: your band of these against those (a band of its kind when kind is given), started as Start Battle starts it)
 const fight=(mine,foes,kind)=>{Kit.world();P.troops=mine;P.comps={};const ref=kind?t.asParty({x:P.x,y:P.y,n:foes.length,kind,list:foes.slice(),t:0,a:0,idle:false,cool:0}):{x:P.x,y:P.y,cool:0};
  t.G.enc={kind:'party',ref,list:foes.slice(),allies:[],foes:[]};t.startBattle({enemies:foes.slice(),tournament:false});t.beginFight();evs.length=0;return t.B};
 const of=(B,k)=>B.units.filter(u=>u.type===k&&u.hp>0);
 // (they stand still and strike no one: only what the test does moves them)
 const still=(l,keep)=>{for(const u of l){u.s={...u.s,spd:0};u.cd=999;if(keep)u.hp=u.max=999}};
 const ready=u=>{const C=t.champ(u);C.cds={};C.mp=999;C.chant=null;u.stun=0;return C};
 try{
  Kit.begin('soldier',1);Kit.clear();t.PREFS.bfx.v='full';
  // ---- the data: six specials, their skills a troop's own, their numbers within today's troops'
  {const K=Object.keys(S.kinds),T6=['warg_master','war_priest','runesmith','beastcaller','band_tamer','band_netter'];
   ok(T6.every(k=>S.kinds[k]&&t.ST[k]&&t.ST[k].special&&S.kinds[k].what&&S.kinds[k].counter),'six specials, each its what and its counter: '+T6.map(k=>t.ST[k].n).join(', ')+' (the goblins\' tamer and netter too: '+K.filter(k=>/^gob_/.test(k)).join(', ')+')');
   const ids=['howl','bless','rune','call','vines','net'];ok(ids.every(id=>t.ABILITIES[id]&&t.ABILITIES[id].kind==='troop'&&!t.HSKILLS[id])&&['howl','bless','rune','call','vines'].every(id=>t.chantOf(id)&&!t.SKILL_CHANT[id]),'their skills in the one table (kind troop: no skill tree nor slot lists them), the charged ones charged (SPECIALS.chant: none in the heroes\' SKILL_CHANT)');
   const mx=l=>{const M={};for(const k of l)for(const [id,,v] of t.unitNumbers(t.ST[k]))M[id]=Math.max(M[id]||0,v);return M},all=t.TROOP_TYPES(),a=mx(all),b=mx(all.filter(k=>!t.ST[k].special));
   ok(Object.keys(a).every(k=>a[k]===b[k]),'their numbers within today\'s troops\': no unit card\'s bar moves');
   const held=[...t.W.lords.flatMap(l=>l.troops),...t.bandits.flatMap(b=>b.troops||[]),...(t.W.patrols||[]).flatMap(p=>p.troops||[])].filter(k=>t.ST[k]&&t.ST[k].special);
   ok(!held.length,'no army of the world holds one ('+t.W.lords.length+' lords)')}
  // ---- the Warg Master: 2-3 wolves bound to him, at his heel, his to lead; his Howl spurs them; he falls, they scatter
  {const B=fight({warg_master:1,hum_spear:6},['militia','militia','militia','militia']),m=of(B,'warg_master')[0],W=B.units.filter(u=>u.bound===m),g=W[0]&&B.groups[W[0].grp];
   ok(m&&W.length>=2&&W.length<=3&&W.every(u=>u.type==='wolf'&&u.team===0)&&g&&g.bound&&!g.player&&B.specials&&B.specials.bonds.length===1,'a Warg Master of yours brings '+W.length+' wolves, bound to him, their group his ("'+(g&&g.name)+'"), not yours to order');
   ok(W.every(u=>d2(u,m)<40),'at his heel as the fight opens ('+W.map(u=>Math.round(d2(u,m))).join(', ')+' px)');
   still(B.units.filter(u=>u.team===1),true);step(3);ok(W.every(u=>d2(u,m)<=S.bond.leash+20),'three seconds on: never past his leash ('+W.map(u=>Math.round(d2(u,m))).join(', ')+' px)');
   const C=ready(m);for(const u of W){u.buffT=0;u.x=m.x-10;u.y=m.y}ok(t.castAbility(m,'howl',{x:m.x,y:m.y})&&C.chant&&C.chant.id==='howl','his Howl: a charge first ('+S.chant.howl.t+' s)');
   step(.8);ok(evs.includes('cast:howl')&&W.every(u=>u.buffT>0)&&m.buffT>0,'then he and his wolves spurred ('+W.map(u=>u.buffT.toFixed(1)).join(', ')+' s)');
   t.Actor.of(m).wound(99999,1,'slash',null,false);step(.5);
   ok(m.hp<=0&&W.every(u=>u.rout||u.hp<=0)&&evs.includes('bond:scatter')&&B.specials.bonds[0].state==='gone','killed: his pack loses heart and scatters ('+evs.filter(e=>/bond/.test(e)).join()+')');
   ok(!B.lost.wolf,'a bound beast is no loss of your band')}
  // ---- the War Priest: Healing Light chanted, broken by a stun; his Blessing wards the men near him
  {const B=fight({war_priest:1,hum_spear:6},['militia','militia','militia']),p=of(B,'war_priest')[0],men=of(B,'hum_spear');still(B.units.filter(u=>u.team===1),true);
   for(const u of men){u.x=p.x+12;u.y=p.y+(u.id%5-2)*6;u.hp=Math.round(u.max*.4)}const hp=()=>men.reduce((a,u)=>a+u.hp,0),h0=hp();
   let C=ready(p);ok(t.chooseAbility(p)&&C.chant&&C.chant.id==='heal','with his men hurt round him he begins Healing Light (his own mind: CasterActor)');
   step(.4);t.stun(p,1);step(.2);ok(evs.includes('chantbreak:heal')&&!evs.includes('cast:heal')&&hp()<=h0,'stunned mid-chant: broken, no one healed');
   C=ready(p);for(const u of men){u.x=p.x+12;u.y=p.y+(u.id%5-2)*6}t.castAbility(p,'heal',{x:p.x,y:p.y});step(1.4);ok(evs.includes('cast:heal')&&hp()>h0,'let be, it goes off: his men mended ('+h0+' → '+hp()+')');
   C=ready(p);for(const u of men){u.wardT=0;u.x=p.x+12;u.y=p.y+(u.id%5-2)*6}t.castAbility(p,'bless',{x:p.x,y:p.y});step(1.1);
   ok(evs.includes('cast:bless')&&men.every(u=>u.wardT>0),'his Blessing: the men near him warded ('+men.map(u=>u.wardT.toFixed(1)).join(', ')+' s)')}
  // ---- the Runesmith: a rune where they stand thickest, slowing and weakening those in it; step out, or wait it out
  {const B=fight({runesmith:1},['militia','militia','militia','militia']),r=of(B,'runesmith')[0],F=B.units.filter(u=>u.team===1&&u.hp>0);still([...F,r],true);
   F.forEach((e,i)=>{e.x=r.x+80+(i%2)*8;e.y=r.y+(i>>1)*8});const C=ready(r),at=t.ABILITY_WHEN.rune(r,t.kitOf(r,'rune'),{foes:F,mine:[],near:(x,y,R,l)=>t.withinOf(x,y,R,l).length,close:F[0],d:d2(F[0],r),knot:R=>({x:F[0].x+4,y:F[0].y+4,n:4})});
   ok(at&&t.castAbility(r,'rune',at)&&C.chant&&C.chant.id==='rune','foes in a knot: he readies a Rune of Binding');step(1);const z=B.specials&&B.specials.zones[0];
   ok(z&&F.every(e=>e.slow>0&&e.art&&e.art.crack>0),'it lies on the field, '+(z&&Math.round(z.r))+' px round: every foe in it slowed and weakened');
   F[0].x=z.x+200;step(.5);ok(!(F[0].slow>0)&&F[1].slow>0,'one steps out: no longer slowed; those still in it are');
   step(S.rune.t);ok(!B.specials.zones.length&&!(F[1].slow>0),'after '+S.rune.t+' s it is gone')}
  // ---- the Beastcaller: a hart called to his side, set on a shooter first; vines root a rider
  {const B=fight({beastcaller:1,hum_spear:4},['archer','archer','horse','horse']),c=of(B,'beastcaller')[0],F=B.units.filter(u=>u.team===1);still(F,true);
   F.forEach((e,i)=>{e.x=c.x+60+(i%2)*10;e.y=c.y+(i-1.5)*14});let C=ready(c);t.castAbility(c,'call',{x:c.x,y:c.y});step(1.6);
   const h=B.units.filter(u=>u.type==='hart'&&u.bound===c),g=h[0]&&B.groups[h[0].grp];ok(h.length===1&&g&&g.bound&&evs.includes('cast:call'),'his call: a wild hart at his side, bound to him');
   step(.6);const tg=g&&(g.targetGroupId?B.groups[g.targetGroupId]:null);ok(tg&&tg.role==='arc','it is set on a shooter first ('+(tg&&tg.name)+')');
   C=ready(c);const rider=F.find(e=>e.s.mounted),at=t.ABILITY_WHEN.vines(c,t.kitOf(c,'vines'),{foes:F,close:F[0]});ok(at&&at.s.mounted,'his Vines pick a rider first ('+(at&&at.s.n)+')');
   t.castAbility(c,'vines',at);step(.7);const x0=rider.x;rider.s={...rider.s,spd:70};rider.cd=0;step(.5);ok(rider.art&&rider.art.pin&&rider.art.pin.k==='vines'&&Math.abs(rider.x-x0)<1,'the rider rooted where he stood');
   t.Actor.of(c).wound(99999,1,'slash',null,false);step(.4);ok(h.every(u=>u.rout||u.hp<=0),'he falls: his hart runs')}
  // ---- a bandit band's Beast Tamer: a bear on a chain; the tamer killed, it breaks loose, on anyone near, then runs
  {S.enemy.band.chance=1;S.enemy.band.by.bandits=['band_tamer'];S.loose.rage=2;const foes=Array(14).fill('band_looter');
   const B=fight({hum_spear:6},foes,'bandits'),tm=of(B,'band_tamer')[0],bear=B.units.find(u=>u.bound===tm);
   ok(tm&&bear&&bear.type==='bear'&&bear.team===1&&B.groups[bear.grp].bound,'a band of 14 bandits brings a Beast Tamer, his bear bound to him');
   const fill=t.ctx.fillRect;let n=0;t.ctx.fillRect=function(...a){n++;return fill.apply(this,a)};const r0=Math.random;let rn=0;Math.random=()=>{rn++;return r0()};
   try{t.PREFS.bfx.v='light';t.specialFxAir();ok(n>5&&rn===0,'the chain drawn between them ('+n+' links), in Light too, no Math.random')}finally{t.ctx.fillRect=fill;Math.random=r0;t.PREFS.bfx.v='full'}
   for(const u of B.units)if(u.team===0&&!u.hero){u.x=40;u.y=40}B.hero.x=40;B.hero.y=60;const mate=B.units.find(u=>u.team===1&&u.type==='band_looter');still([mate],true);mate.x=bear.x+10;mate.y=bear.y;
   for(const u of B.units)if(u.team===1&&u!==mate&&u!==bear&&u!==tm){u.x=Math.min(t.BW-10,bear.x+300);u.y=t.BH-20}
   step(.1);const m0=mate.hp;t.Actor.of(tm).wound(99999,1,'slash',null,false);step(1.5);
   ok(evs.includes('bond:loose')&&B.specials.bonds[0].state==='loose'&&mate.hp<m0,'killed: the bear breaks loose and mauls his own side ('+m0+' → '+mate.hp+')');
   step(S.loose.rage+.5);ok(bear.rout||bear.hp<=0,'its rage spent, it runs')}
  // ---- the Netter: a net pins a man; a friend beside him cuts him loose sooner
  {S.enemy.band.by.bandits=['band_netter'];const B=fight({hum_spear:6},Array(14).fill('band_looter'),'bandits'),nt=of(B,'band_netter')[0],men=of(B,'hum_spear');still([nt,...men],true);
   const e=men[0];e.x=nt.x-50;e.y=nt.y;for(const u of men.slice(1)){u.x=20;u.y=20}const C=ready(nt);ok(t.castAbility(nt,'net',{x:e.x,y:e.y})&&B.arrows.some(a=>a.art==='net'&&a.web),'a Netter throws his net (the web\'s missile)');
   step(1.5);ok(e.art&&e.art.pin&&e.art.pin.k==='net','it lands: the man pinned where he stands');
   const a=men[1],b=men[2];for(const [u,x] of [[a,100],[b,300]]){u.x=x;u.y=200;t.ArtMarks.pin(u,2);u.art.pin.k='net'}men[3].x=a.x+6;men[3].y=a.y;step(.5);
   ok(a.art.pin==null||a.art.pin.t<b.art.pin.t-.5,'a friend beside the netted cuts him loose sooner ('+(a.art.pin?a.art.pin.t.toFixed(2):'free')+' s left, alone '+b.art.pin.t.toFixed(2)+' s)')}
  Object.assign(S,JSON.parse(save));
  // ---- who brings one: an enemy lord of its people above his gates, the same each time; a band above its size
  {const L=t.W.lords.find(l=>t.charOf(l).race==='orc'),H=t.W.lords.find(l=>t.charOf(l).race==='human'),e=l=>({kind:'lord',ref:l,foes:[]}),set=(n,o)=>({opts:{enemies:Array(n).fill('militia')},units:[{team:1,grp:'e0_x',sourceArmy:o}]});
   const go=(l,lv,n)=>{l.lv=lv;return t.Specials.bring(e(l),set(n,l),t.Specials.stream(e(l)))};S.enemy.lord.chance=1;
   const a=go(L,9,14),b=go(L,9,14);ok(a.length===1&&a[0].type==='warg_master'&&a[0].n===2&&JSON.stringify(a)===JSON.stringify(b),'an orc lord of level 9 with 14 men brings two Warg Masters, the same each time');
   ok(go(H,5,14)[0]?.type==='war_priest'&&go(H,5,14)[0].n===1,'a human lord of level 5: one War Priest');
   ok(!go(L,S.enemy.lord.lv-1,14).length&&!go(L,9,S.enemy.lord.men-1).length,'under level '+S.enemy.lord.lv+' or '+S.enemy.lord.men+' men: none');
   S.enemy.lord.chance=0;ok(!go(L,9,14).length,'and only by his chance');Object.assign(S,JSON.parse(save));
   const runs=[1,2,3,4,5,6].map(()=>go(L,9,14).length);ok(runs.every(x=>x===runs[0]),'by the fight\'s own stream: '+runs[0]+' every time ('+S.enemy.lord.chance+' of fights)');
   const band=k=>({kind:'party',ref:{kind:k},foes:[]}),bb=(k,n)=>t.Specials.bring(band(k),set(n,{}),t.seeded(5));S.enemy.band.chance=1;
   ok(['band_tamer','band_netter'].includes(bb('bandits',14)[0]?.type)&&/^gob_/.test(bb('goblins',14)[0]?.type)&&!bb('bandits',S.enemy.band.men-1).length&&!bb('deserters',30).length,'a band: a Beast Tamer or a Netter from '+S.enemy.band.men+' men (goblins their own), none under, none for other kinds');
   Object.assign(S,JSON.parse(save));
   // (through a fight: the lord's army brings them, as many the second time)
   L.lv=9;S.enemy.lord.chance=1;const fl=()=>{Kit.world();P.troops={hum_spear:4};t.G.enc={kind:'lord',ref:L,allies:[],foes:[],list:L.troops.slice()};const en=L.troops.length>=14?L.troops.slice():Array(14).fill(L.troops[0]);t.startBattle({enemies:en,tournament:false});return t.B.units.filter(u=>t.ST[u.type]?.special).length};
   const n1=fl(),n2=fl();ok(n1===2&&n2===n1,'a fight against him: '+n1+' Warg Masters on the field, the same again');Object.assign(S,JSON.parse(save))}
  // ---- hiring: a town of the people's barracks, from your level and renown, a few to your band
  {const town=t.TOWNS.find(x=>x.T.tabs.includes('recruit')&&x.races.includes('human')&&!t.hostileTo(x.owner)),q=()=>t.recruitment.quoteHire(town,'war_priest',1,'new');
   P.rep[town.name]=100;town.vol=80;P.gold=99999;P.troops={hum_spear:4};P.level=1;P.renown=0;
   ok(t.specialHires(town).includes('war_priest')&&!t.specialHires(town).includes('band_tamer'),town.name+'\'s barracks offers the War Priest (never the outlaws\')');
   ok(q().code==='special'&&/level 5/.test(q().why),'level 1: '+q().why);P.level=9;ok(q().code==='special'&&/renown/.test(q().why),'level 9, no renown: '+q().why);P.renown=100;
   ok(q().ok,'level 9, renown 100: hired for '+q().cost+'g');t.recruitment.hire(town,'war_priest',2,'new');ok((P.troops.war_priest||0)===2,'two in your band');
   const q3=q();ok(q3.code==='special'&&/At most 2/.test(q3.why),'a third: '+q3.why);
   Kit.world();t.enterTown(town);t.act('tab','recruit');const txt=Kit.text();ok(/War Priest/.test(txt)&&/Special:/.test(txt),'its row at the desk says what it does');
   const card=t.unitCard('war_priest');ok(/Counter/.test(card)&&/Blessing/.test(card)&&/Healing Light/.test(card),'its card: its skills and its counter');Kit.world()}
  // ---- looks: each drawn without Math.random, its own from its people's soldier; effects none in Light but what you must see
  {const r0=Math.random;let rn=0;Math.random=()=>{rn++;return r0()};const pairs=[['warg_master','orc_brute'],['war_priest','hum_spear'],['runesmith','dw_axe'],['beastcaller','elf_glade'],['band_tamer','band_looter'],['band_netter','band_looter'],['gob_tamer','gob_stab'],['gob_netter','gob_stab']];let same=[];
   try{for(const [k,b] of pairs){const a=t.unitSprite(k,1,false,0,0),c=t.unitSprite(b,1,false,0,0);if(a.toDataURL()===c.toDataURL())same.push(k)}}finally{Math.random=r0}
   ok(rn===0&&!same.length,'the eight drawn (16-px figures, their own pieces), each unlike its people\'s soldier, no Math.random');
   const B=fight({runesmith:1,warg_master:1},['militia','militia']),r=of(B,'runesmith')[0],m=of(B,'warg_master')[0];t.PREFS.bfx.v='light';const n0=t.FXP.length;ready(m);t.castAbility(m,'howl',{x:m.x,y:m.y});step(.8);
   ok(t.FXP.length===n0,'Light: a Howl leaves no particles');ready(r);t.castAbility(r,'rune',{x:r.x+40,y:r.y});step(1);
   const fill=t.ctx.fillRect;let n=0;t.ctx.fillRect=function(...a){n++;return fill.apply(this,a)};try{t.specialFxGround()}finally{t.ctx.fillRect=fill}ok(n>10,'but the rune is drawn on the ground ('+n+' marks)');t.PREFS.bfx.v='full'}
  // ---- on the map (a fight on the world map, each man drawn 3×): his wolves bound and as big
  {t.WORLD_BATTLE.on=true;try{const B=fight({warg_master:1,hum_spear:4},['militia','militia','militia']);Kit.engage();const m=of(B,'warg_master')[0],W=B.units.filter(u=>u.bound===m);
    ok(B.world&&W.length>=2&&W.every(u=>Math.abs(u.s.reach-t.ST.wolf.reach*t.WORLD_BATTLE.sprite)<.01),'on the map: '+W.length+' wolves bound to him, their reach a man\'s size there');
    step(2);ok(W.every(u=>u.hp<=0||d2(u,m)<=S.bond.leash*t.WORLD_BATTLE.sprite+60),'and at his side')}finally{t.WORLD_BATTLE.on=false}}
  // ---- off: none of it
  {S.on=false;try{const B=fight({warg_master:1,hum_spear:4},['militia','militia']),town=t.TOWNS.find(x=>x.races.includes('orc'));
    ok(!B.units.some(u=>u.bound)&&!B.specials&&!B.units.some(u=>u.caster)&&!t.specialHires(town).length&&!t.specialOf('warg_master'),'SPECIALS.on false: no bound beasts, no casters, nothing on the field, none for hire')}finally{S.on=on0}}
 }finally{S.on=on0;Object.assign(S,JSON.parse(save));t.PREFS.bfx.v=lite0;t.WORLD_BATTLE.on=false}
});
