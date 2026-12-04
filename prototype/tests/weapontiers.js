'use strict';
// Weapons, a ladder as the armour's (data/buffs.js WEAPON_TIERS; the owner, 2026-11-30: "Same goes for weapons, can we have more variations
// from normal to legendary weapons"): six temperings from Fine steel to the legendary Dragonfang, each a share more damage and drawn its
// own (its blade, haft and guard, a rune, a lit point), bought in turn at a smithy for a whole group of men with a blade, an axe, a
// hammer or a spear; in battle they hit harder and hold them, on the map too; the finest glint at the point; the smithy's card shows
// the weapon itself, shining, with a switch to the armour.
Kit.suite(({ok,info})=>{
 const t=T,P=t.P,G=t.G,B=t.Buffs,X=t.BUFFS,W=t.WEAPON_TIERS;Kit.begin('soldier',1);Kit.clear();Kit.world();P.sk.lead.lv=10*PROF.per;P.gold=1e6;
 const ash=t.townBy('Ashford'),twn=t.TOWNS.find(x=>x.kind==='town'),r=t.partyRoster(P);P.troops={};P.rep[ash.name]=90;
 // (Ashford's stores full of the ladders' metal: the suits take theirs from a holding's stores now, tests/commissions.js)
 t.ensureEcon(ash);for(const g of ['leather','copper','tin','iron','steel','silver','gold','cloth'])ash.stock[g]=500;
 const px=c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let h=2166136261;for(let i=0;i<d.length;i++)h=Math.imul(h^d[i],16777619);return c.width+'x'+c.height+':'+(h>>>0).toString(16)};
 // ---- the ladder
 {const L=W.map(id=>X[id]);ok(L.length===6&&L.every((b,i)=>b.step===i+1&&b.line==='weapon'&&b.at==='smith'&&b.who.armed&&b.mods.dmgPct>0&&b.temper.blade.length===4&&(!i||b.cost>L[i-1].cost))&&L[5].n==='Dragonfang','six temperings, each dearer, from '+L[0].n+' to '+L[5].n);
  const tot=Math.round(L.reduce((a,b)=>a+b.mods.dmgPct,0)*100);ok(tot>=30&&tot<=45,'together '+tot+'% more damage')}
 ok(twn&&W.slice(0,4).every(id=>B.offer(twn,'smith').includes(id))&&!B.offer(twn,'smith').includes(W[4])&&W.every(id=>B.offer(ash,'smith').includes(id)),'a town\'s smithy tempers the first four; a city\'s all six');
 ok(t.armable('hum_levy')&&t.armable('hum_foot')&&t.armable('hum_lancer')&&!t.armable('hum_bow')&&!t.armable('wolf')&&!t.armable('hero'),'for men with a spear, a blade, a lance; not a bowman, a beast, your hero');
 // ---- in turn, for the group
 r.add('hum_levy',10,'new');r.add('hum_levy',6,'new');const [sp,sp2]=r.groups.filter(g=>g.type==='hum_levy');
 ok(B.why(ash,'smith',sp.id,W[1])==='First: Fine steel'&&B.buy(ash,'smith',sp.id,W[0])&&B.buy(ash,'smith',sp.id,W[1])&&B.step(sp.id,'weapon')===2&&B.next(sp.id,'weapon')===W[2],'Fine steel first, then Masterwork; next Runed steel');
 // ---- drawn: each tempering its own
 {const pics=[0,1,2,3,4,5,6].map(n=>px(t.weaponSprite('sword','blue','#e0b090',28,undefined,false,n))),men=[0,1,2,3,4,5,6].map(n=>px(t.temperedIn(n,()=>t.unitSprite('hum_foot',0,false,0,0))));
  ok(new Set(pics).size===7&&new Set(men).size===7,'a sword in each of the six and plain: seven pictures; a footman holding each: seven');
  const s6=t.weaponSprite('spear','blue','#e0b090',28,undefined,false,6),d=s6.getContext('2d').getImageData(0,0,s6.width,s6.height).data,cols=new Set();for(let i=0;i<d.length;i+=4)if(d[i+3])cols.add('#'+[d[i],d[i+1],d[i+2]].map(v=>v.toString(16).padStart(2,'0')).join(''));
  ok(cols.has(X[W[5]].temper.tip)&&s6.tip&&t.weaponSprite('spear','blue','#e0b090',28,undefined,false,6)===s6,'Dragonfang: its point lit ('+X[W[5]].temper.tip+'), kept, its point known (a glint\'s place)')}
 // ---- in battle: harder blows, their weapons in hand
 G.enc={kind:'party',ref:{cool:0},list:['militia','militia']};t.startBattle({enemies:['militia','militia'],deploy:false});const Bt=t.B;if(Bt.ready||Bt.deploy)t.beginFight();Bt.paused=false;for(let i=0;i<3;i++)t.updateBattle(.02);
 for(const u of Bt.units)t.buffUnit(u);
 const ua=Bt.units.find(u=>u.team===0&&u.sourceGroupId===sp.id),ub=Bt.units.find(u=>u.team===0&&u.sourceGroupId===sp2.id),e=Bt.units.find(u=>u.team===1);
 ok(ua&&ub&&Math.abs(ua.s.dmg/ub.s.dmg-1.12)<.01&&ua.temper===2&&!ub.temper&&e&&!e.temper,'in battle the group hits 12% harder in Masterwork; the other group and the foe as they were');
 {const sp0=t.actorSprite(ua,0,true),hw=t.heldNow(ua,t.unitLook(ua),sp0,0),w2=hw&&hw.w;ua.temper=0;ua.wIdx=null;const hw0=t.heldNow(ua,t.unitLook(ua),sp0,0),w0=hw0&&hw0.w;ua.temper=2;
  ok(w2&&w0&&w2!==w0&&px(w2)!==px(w0),'the spear in his hand drawn Masterwork, apart from a plain one')}
 // (the finest glint at the point)
 {const G2=t.ARMOUR_GLINT,c=t.ctx,f0=c.fillRect,pn=performance.now,was=ua.temper,at=q=>{const ph=PX.hash(ua.id|0,5,91);performance.now=()=>((1-ph)+q*G2.life/G2.weapon.every)*G2.weapon.every*1000};
  const run=()=>{const n=[];c.fillRect=function(...a){n.push(this.fillStyle);return f0.apply(this,a)};try{t.weaponGlint(ua,100,100,{tip:[5,2]})}finally{c.fillRect=f0}return n};
  try{ua.temper=4;at(.5);const on=run();at(1.5);const off=run();ua.temper=3;at(.5);const low=run();ok(on.length===3&&on[0]===X[W[3]].glow.toLowerCase()&&!off.length&&!low.length,'Gilded or finer glints at its point now and then; Runed steel never')}
  finally{performance.now=pn;ua.temper=was}}
 for(const u of Bt.units)if(u.team!==0)u.hp=0;t.checkBattleOver();Bt.endT=0;t.updateBattle(.01);if(t.B)t.finishBattle();t.hidePanel();G.mode='world';G.modal=false;
 ok(t.marchTemper('hum_levy',P)===2&&t.marchTemper('hum_levy',{mapKind:'bandits'})===0,'on the map your Spearmen march with Masterwork; anyone else\'s with their own');
 // ---- the card: weapons, shining, a switch to armour, forged
 {t.enterTown(ash);t.act('tab','smith');const pn=document.getElementById('panel'),open=[...pn.querySelectorAll('[data-act="armour-open"]')].find(b=>b.dataset.arg===sp.id+'|weapon');
  ok(open&&/Weapons: Masterwork › Runed steel/.test(pn.textContent),'the smithy lists each group\'s weapons and their next tempering, a button to the card');open.click();
  const sw=[...pn.querySelectorAll('.aswitch [data-act="armour-open"]')],fig=pn.querySelector('.afig.wpn.shiny'),pips=pn.querySelectorAll('.aladder .apip');
  ok(pn.querySelector('.rwin h2')?.textContent==='Weapons'&&sw.length===2&&sw[1].classList.contains('on')&&fig&&pips.length===6&&pips[2].classList.contains('next')&&/\+12%.*\+18%/.test(pn.querySelector('.astats').textContent),'its card: Weapons, the switch, the next tempering shining, the six as a ladder, +12% › +18%');
  const g1=P.gold;pn.querySelector('[data-act="armour-forge"]').click();ok(B.step(sp.id,'weapon')===3&&P.gold<g1&&/Forged: Runed steel/.test(pn.querySelector('.aforged')?.textContent||''),'forged: Runed steel, its reveal');
  [...pn.querySelectorAll('.aswitch [data-act="armour-open"]')][0].click();ok(pn.querySelector('.rwin h2')?.textContent==='Armour'&&pn.querySelector('.acard'),'the switch: its armour');t.act('armour-close');t.act('leave')}
 G.mode='world';t.saveGame(true,'quick');t.loadGame('quick');ok(B.step(sp.id,'weapon')===3,'saved and loaded');
 ok(!ERR.length,'no runtime errors'+(ERR.length?': '+ERR[0]:''));
});
