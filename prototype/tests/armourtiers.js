'use strict';
// Armour, a ladder (data/buffs.js ARMOUR_TIERS; the owner, 2026-11-30: "Make add unit armor upgrade and change appearance when upgrade,
// to look more cooler and cooler. Eg start with spearman with leather armor, upgrade to bronze, .... til final upgrade"): six suits,
// each finer, bought in turn at a smithy for a whole group of soldiers (the last two at a city's or a castle's); in battle they wear
// it (its kind and its worth) and are drawn in it, on the map too; a kind whose own is as good skips those under it; saved.
Kit.suite(({ok,info})=>{
 const t=T,P=t.P,G=t.G,B=t.Buffs,X=t.BUFFS,A=t.ARMOUR_TIERS;Kit.begin('soldier',1);Kit.clear();Kit.world();P.sk.lead.lv=10*PROF.per;P.gold=1e6;
 const ash=t.townBy('Ashford'),city=t.TOWNS.find(x=>x.kind==='city'||x.kind==='castle'),twn=t.TOWNS.find(x=>x.kind==='town'),r=t.partyRoster(P);P.troops={};P.rep[ash.name]=90;
 // (Ashford's stores full of the ladders' metal: the suits take theirs from a holding's stores now, tests/commissions.js)
 t.ensureEcon(ash);for(const g of ['leather','copper','tin','iron','steel','silver','gold','cloth'])ash.stock[g]=500;
 const px=c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let h=2166136261;for(let i=0;i<d.length;i++)h=Math.imul(h^d[i],16777619);return c.width+'x'+c.height+':'+(h>>>0).toString(16)};
 // ---- the ladder
 {const L=A.map(id=>X[id]);ok(L.length===6&&L.every((b,i)=>b.step===i+1&&b.at==='smith'&&b.who.armoured&&t.ARMOR[b.armour.kind]&&(!i||b.armour.av>L[i-1].armour.av&&b.cost>L[i-1].cost)),'six suits, each worth more and dearer than the one before: '+L.map(b=>b.n+' '+b.armour.av).join(', '));
  ok(new Set(L.map(b=>JSON.stringify(b.armour.look))).size===6&&L[5].armour.look.helm==='dragon','each drawn its own way, the last a horned dragon helm')}
 ok(twn&&A.slice(0,4).every(id=>B.offer(twn,'smith').includes(id))&&!B.offer(twn,'smith').includes(A[4])&&city&&A.every(id=>B.offer(city,'smith').includes(id)),'a town\'s smithy forges the first four; a city\'s or a castle\'s all six');
 // ---- who wears it, and in turn
 ok(t.armourable('hum_levy')&&t.armourable('hum_lancer')&&!t.armourable('wolf')&&!t.armourable('hero')&&!Object.keys(t.ST).filter(k=>t.ST[k].magic).some(k=>t.armourable(k)),'soldiers wear it; no beast, your hero (his own gear), nor a mage');
 r.add('hum_levy',10,'new');r.add('hum_levy',6,'new');r.add('hum_lancer',4,'new');const [sp,sp2]=r.groups.filter(g=>g.type==='hum_levy'),ln=r.groups.find(g=>g.type==='hum_lancer');
 ok(B.why(ash,'smith',sp.id,A[1])==='First: Hardened leather'&&B.price(sp.id,A[0])===40,'Spearmen (leather): Hardened leather first, 40g for ten');
 const g0=P.gold,p0=B.price(sp.id,A[0],ash);ok(B.buy(ash,'smith',sp.id,A[0])&&P.gold===g0-p0&&B.armour(sp.id)===1&&!B.why(ash,'smith',sp.id,A[1])&&B.buy(ash,'smith',sp.id,A[1])&&B.armour(sp.id)===2,'bought, then Bronze scale: they wear the finer');
 ok(B.why(ash,'smith',ln.id,A[0])==='Their own is as good'&&B.why(ash,'smith',ln.id,A[1])==='Their own is as good'&&!B.why(ash,'smith',ln.id,A[2]),'Lancers (mail): leather and bronze no better than theirs; iron mail straight away');
 ok(B.why(twn,'smith',sp.id,A[4])==='Not offered here'&&!B.why(ash,'smith',sp.id,A[4]).startsWith('Not offered'),'gilded plate not at a town, at a city (Ashford)');
 ok(B.perMan(sp.id)===X[A[0]].cost+X[A[1]].cost,'a new man in the group pays for both suits ('+B.perMan(sp.id)+'g)');
 // ---- in battle: its kind and worth, drawn in it
 G.enc={kind:'party',ref:{cool:0},list:['militia','militia']};t.startBattle({enemies:['militia','militia'],deploy:false});const Bt=t.B;if(Bt.ready||Bt.deploy)t.beginFight();Bt.paused=false;for(let i=0;i<3;i++)t.updateBattle(.02);
 for(const u of Bt.units)t.buffUnit(u);
 const ua=Bt.units.find(u=>u.team===0&&u.sourceGroupId===sp.id),ub=Bt.units.find(u=>u.team===0&&u.sourceGroupId===sp2.id),e=Bt.units.find(u=>u.team===1);
 ok(ua&&ub&&ua.s.armor==='mail'&&t.armorValue(ua.s)===30&&ua.armour===2&&ub.s.armor==='leather'&&!ub.armour&&e&&!e.armour,'in battle the group wears bronze scale (mail, 30); the other group its own leather, the foe his own');
 {const a=t.actorSprite(ua,0);ua.armour=0;const a0=t.actorSprite(ua,0);ua.armour=2;ub.armour=2;const b2=t.actorSprite(ub,0);ub.armour=0;const b=t.actorSprite(ub,0);ok(a!==a0&&px(a)!==px(a0)&&b!==b2&&px(b)!==px(b2),'drawn in it: his own picture, kept apart from his kind\'s own; the other group\'s men in their own')}
 {const pics=[0,1,2,3,4,5,6].map(n=>px(t.armouredIn(n,()=>t.unitSprite('hum_levy',0,false,0,0))));ok(new Set(pics).size===7,'a spearman in each of the six and his own: seven pictures')}
 // (fine armour catches the light now and then: a little star on his breast in its glow, on his own beat; drawn only)
 {const G=t.ARMOUR_GLINT,c=t.ctx,f0=c.fillRect,pn=performance.now,was=ua.armour,at=q=>{const ph=PX.hash(ua.id|0,3,91);performance.now=()=>((1-ph)+q*G.life/G.every)*G.every*1000};
  const run=()=>{const n=[];c.fillRect=function(...a){n.push(this.fillStyle);return f0.apply(this,a)};const r0=Math.random;let k=0;Math.random=()=>{k++;return r0()};try{t.armourGlint(ua,100,100,20)}finally{c.fillRect=f0;Math.random=r0}return {n,k}};
  try{ua.armour=4;at(.5);const on=run();at(1.5);const off=run();ua.armour=3;at(.5);const low=run();
   ok(on.n.length===3&&on.n[0]===X[A[3]].glow.toLowerCase()&&!off.n.length&&!low.n.length&&!on.k,'in steel plate a man catches the light now and then (a star in its glow), between times not; in iron mail never; never Math.random')}
  finally{performance.now=pn;ua.armour=was}}
 for(const u of Bt.units)if(u.team!==0)u.hp=0;t.checkBattleOver();Bt.endT=0;t.updateBattle(.01);if(t.B)t.finishBattle();t.hidePanel();G.mode='world';G.modal=false;
 // ---- on the map: your marchers of a kind in the finest a group of theirs wears
 ok(B.kindArmour('hum_levy')===2&&t.marchArmour('hum_levy',P)===2&&t.marchArmour('hum_lancer',P)===0&&t.marchArmour('hum_levy',{mapKind:'bandits'})===0,'on the map your Spearmen march in bronze scale; Lancers and anyone else\'s in their own');
 // ---- the smithy's window: each group, what it wears and the next suit up, a man drawn in each; its armour card (the owner, 2026-11-30:
 //  "Make unit upgrade looks more interesting, like having a shiny effects and separated card screen"): its own header, the man in the
 //  next suit shining, the six suits as a ladder, Forge for the whole group, a reveal, Back to the smithy
 {t.enterTown(ash);t.act('tab','smith');const pn=document.getElementById('panel'),tx=pn.textContent,open=[...pn.querySelectorAll('[data-act="armour-open"]')].find(b=>b.dataset.arg===sp.id+'|armour');
  ok(/Armour and weapons for your soldiers/.test(tx)&&tx.includes('Bronze scale › Iron mail')&&pn.querySelectorAll('.armour-pics img').length>=4&&open,'the smithy: what each group wears, the next suit up, a man drawn in each, a button to its card');
  open.click();const h=pn.querySelector('.rwin h2')?.textContent,card=pn.querySelector('.acard'),shiny=pn.querySelector('.afig.shiny'),pips=pn.querySelectorAll('.aladder .apip'),fb=pn.querySelector('[data-act="armour-forge"]'),back=pn.querySelector('.nav [data-act="armour-close"]');
  ok(h==='Armour'&&card&&shiny&&/url\(data:image/.test(shiny.style.getPropertyValue('--pic'))&&shiny.querySelectorAll('.asp').length===4&&card.style.getPropertyValue('--glow')===X[A[2]].glow,'its card: its own header, the man in Iron mail shining (a light over his figure, sparks), the suit\'s glow');
  ok(pips.length===6&&pips[0].classList.contains('worn')&&pips[1].classList.contains('cur')&&pips[2].classList.contains('next')&&pips[5].classList.contains('far')&&fb&&!fb.disabled&&back,'the six suits as a ladder (worn, worn now, the next, out of reach), Forge, Back on the bottom bar');
  const g1=P.gold;fb.click();const c2=pn.querySelector('.acard');ok(B.armour(sp.id)===3&&P.gold<g1&&c2&&c2.classList.contains('forged')&&/Forged: Iron mail/.test(pn.querySelector('.aforged')?.textContent||'')&&/Steel plate/.test(c2.textContent),'forged: iron mail, a flash and its name, the card now on to Steel plate');
  pn.querySelector('.nav [data-act="armour-close"]').click();ok(pn.querySelector('.rwin h2')?.textContent==='Smithy'&&!pn.querySelector('.acard'),'Back: the smithy again');t.act('leave')}
 // ---- kept: saved, and through a merge only what both had
 G.mode='world';t.saveGame(true,'quick');t.loadGame('quick');ok(B.armour(t.partyRoster(P).groups.find(g=>g.id===sp.id).id)===3,'saved and loaded');
 ok(!ERR.length,'no runtime errors'+(ERR.length?': '+ERR[0]:''));
});
