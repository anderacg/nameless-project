'use strict';
// Barding (data/buffs.js BARDING_TIERS, gfx/people.js drawBarding; the owner, 2026-11-30: "Make horse armor, mount armor more cool"): a
// barded horse in plates (crupper, peytral, the crinet's lames, a chanfron with its crest) over a dagged caparison, not a cloth only; a
// ladder of six for your riders (a quilted caparison to dragonscale), each a share more health and drawn its own, bought in turn at a
// smithy; in battle and on the map; your hero's barding drawn on his horse by its material; the smithy's card has a Barding tab.
Kit.suite(({ok,info})=>{
 const t=T,P=t.P,G=t.G,B=t.Buffs,X=t.BUFFS,H=t.BARDING_TIERS;Kit.begin('soldier',1);Kit.clear();Kit.world();P.sk.lead.lv=10*PROF.per;P.gold=1e6;
 const ash=t.townBy('Ashford'),r=t.partyRoster(P);P.troops={};P.rep[ash.name]=90;
 const px=c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let h=2166136261;for(let i=0;i<d.length;i++)h=Math.imul(h^d[i],16777619);return c.width+'x'+c.height+':'+(h>>>0).toString(16)};
 {const L=H.map(id=>X[id]);ok(L.length===6&&L.every((b,i)=>b.step===i+1&&b.line==='barding'&&b.who.unit==='mounted'&&b.mods.hpPct>0&&b.barding.look.kind&&(!i||b.cost>L[i-1].cost))&&L[5].barding.look.crest==='horns','six bardings, each dearer, from '+L[0].n+' to '+L[5].n)}
 // ---- drawn: the knight's own barding is plate now; each of the six its own
 {const L=t.spriteLook('hum_knight',0,false,0),cloth=t.peopleSprite({...L,bard:{kind:'cloth'}},0),plate=t.peopleSprite(L,0);ok(L.barded&&px(cloth)!==px(plate),'a knight\'s destrier in plate barding, not a cloth only')}
 {const men=[0,1,2,3,4,5,6].map(n=>px(t.bardedIn(n,()=>t.unitSprite('hum_lancer',0,false,0,0))));ok(new Set(men).size===7,'a lancer\'s horse in each of the six and none: seven pictures')}
 // (a layer of its own (the owner, 2026-11-30: "Make hourse or mount armor separated layer"): the caparison hangs below its belly over
 //  its legs, its plates stand proud, a seam where they meet its coat: more of the picture than the horse alone, not its own pixels recoloured)
 {const solid=c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i])n++;return n},L=t.spriteLook('hum_lancer',0,false,0),bare=solid(t.peopleSprite({...L,barded:false},0)),
   cl=solid(t.peopleSprite({...L,barded:true,bard:X[H[0]].barding.look},0)),pl=solid(t.peopleSprite({...L,barded:true,bard:X[H[3]].barding.look},0));
  ok(cl>bare+15&&pl>cl,'barding a layer over the horse: its caparison hanging past its belly ('+bare+' px bare, '+cl+' in a caparison, '+pl+' in plate, standing proud)')}
 ok(px(t.bardedIn(3,()=>t.unitSprite('hum_levy',0,false,0,0)))===px(t.unitSprite('hum_levy',0,false,0,0)),'a man on foot: no barding to draw');
 // (your hero's: by its material)
 {const m0=P.gear.mount,a0=P.gear.marmor;try{P.gear.mount='m_horse';P.gear.marmor=null;const bare=px(t.unitSprite('hero',0,true,0,0));P.gear.marmor='g_barding_2';const iron=px(t.unitSprite('hero',0,true,0,0));P.gear.marmor='g_barding_4';const gold=px(t.unitSprite('hero',0,true,0,0));
   ok(new Set([bare,iron,gold]).size===3&&t.heroBard(2).kind==='mail'&&t.heroBard(4).crest==='plume','your hero\'s horse in the barding you give it: iron mail, gilded plate plumed')}finally{P.gear.mount=m0;P.gear.marmor=a0}}
 // ---- bought in turn for riders
 r.add('hum_lancer',6,'new');r.add('hum_levy',5,'new');const ln=r.groups.find(g=>g.type==='hum_lancer'),sp=r.groups.find(g=>g.type==='hum_levy');
 ok(B.why(ash,'smith',sp.id,H[0])==='Not for their kind'&&B.why(ash,'smith',ln.id,H[1])==='First: Quilted caparison'&&B.buy(ash,'smith',ln.id,H[0])&&B.buy(ash,'smith',ln.id,H[1])&&B.step(ln.id,'barding')===2,'for riders only, in turn: a quilted caparison, then leather barding');
 // ---- in battle
 G.enc={kind:'party',ref:{cool:0},list:['militia','militia']};t.startBattle({enemies:['militia','militia'],deploy:false});const Bt=t.B;if(Bt.ready||Bt.deploy)t.beginFight();Bt.paused=false;for(let i=0;i<3;i++)t.updateBattle(.02);
 const base=t.ST.hum_lancer;for(const u of Bt.units)t.buffUnit(u);const ua=Bt.units.find(u=>u.team===0&&u.sourceGroupId===ln.id);
 {const s0=ua.s;ok(ua&&ua.barding===2&&ua.max>0,'in battle the lancers\' horses wear leather barding');const a=t.actorSprite(ua,0);ua.barding=0;const a0=t.actorSprite(ua,0);ua.barding=2;ok(a!==a0&&px(a)!==px(a0),'and are drawn in it')}
 for(const u of Bt.units)if(u.team!==0)u.hp=0;t.checkBattleOver();Bt.endT=0;t.updateBattle(.01);if(t.B)t.finishBattle();t.hidePanel();G.mode='world';G.modal=false;
 ok(t.marchBarding('hum_lancer',P)===2&&t.marchBarding('hum_levy',P)===0,'on the map your lancers ride barded');
 // ---- the card's Barding tab
 {t.enterTown(ash);t.act('tab','smith');const pn=document.getElementById('panel'),open=[...pn.querySelectorAll('[data-act="armour-open"]')].find(b=>b.dataset.arg===ln.id+'|barding');
  ok(open&&/Barding: Leather barding › Mail barding/.test(pn.textContent),'the smithy: the lancers\' barding and the next, a button to its card');open.click();
  const sw=[...pn.querySelectorAll('.aswitch [data-act="armour-open"]')];ok(pn.querySelector('.rwin h2')?.textContent==='Barding'&&sw.length===3&&sw[2].classList.contains('on')&&/Health\s*\+8%.*\+13%/.test(pn.querySelector('.astats').textContent),'its card: Barding, three tabs (armour, weapons, barding), health +8% › +13%');
  pn.querySelector('[data-act="armour-forge"]').click();ok(B.step(ln.id,'barding')===3&&/Forged: Mail barding/.test(pn.querySelector('.aforged')?.textContent||''),'forged: mail barding');t.act('armour-close');t.act('leave')}
 G.mode='world';t.saveGame(true,'quick');t.loadGame('quick');ok(B.step(ln.id,'barding')===3,'saved and loaded');
 ok(!ERR.length,'no runtime errors'+(ERR.length?': '+ERR[0]:''));
});
