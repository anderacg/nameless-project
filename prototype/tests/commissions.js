'use strict';
// Ladders of metal and commissions (data/buffs.js LADDER_MAT, world/buffs.js Buffs mats/price/matWhy; data/economy.js COMMISSION, ui/town.js
// Smithy commission; the owner, 2026-12-04: "For Not done, do it"): a suit or a blade for your men takes its metal from the holding's
// stores, its price by what that costs there, none and the smith cannot; a piece made of your own materials, the smith paid for the
// work only, your bars from your bag, what is left of them into its stores; the beasts' pieces of their trophies.
Kit.suite(({ok,info})=>{
 const t=T,P=t.P,G=t.G,B=t.Buffs,C=t.COMMISSION,GD=t.GOODS;Kit.begin('soldier',1);Kit.clear();Kit.world();G.quietEvents=true;P.sk.lead.lv=10*PROF.per;P.gold=1e6;
 const ash=t.townBy('Ashford'),r=t.partyRoster(P);P.troops={};P.rep[ash.name]=90;t.ensureEcon(ash);const s0={...ash.stock};
 r.add('hum_levy',10,'new');const sp=r.groups.find(g=>g.type==='hum_levy');
 try{
  // ---- the ladders: their metal from the stores
  {const L=[...t.ARMOUR_TIERS,...t.WEAPON_TIERS,...t.BARDING_TIERS];ok(L.every(b=>t.LADDER_MAT[b]&&Object.keys(t.LADDER_MAT[b]).every(g=>GD[g])),'every step of the three ladders takes a material of the market\'s: '+L.map(b=>Object.keys(t.LADDER_MAT[b]).join('+')).join(', '))}
  {const b=t.ARMOUR_TIERS[1],m=B.mats(sp.id,b);ok(Math.abs(m.copper-1)<1e-9&&Math.abs(m.tin-1)<1e-9,'Bronze scale for ten men: '+B.matText(m))}
  {const b=t.ARMOUR_TIERS[0];ash.stock.leather=0;ok(/^Needs .*leather in Ashford's stores$/.test(B.why(ash,'smith',sp.id,b)),'no leather in the stores, no suits: "'+B.why(ash,'smith',sp.id,b)+'"');
   ash.stock.leather=2;const dear=B.price(sp.id,b,ash);ash.stock.leather=500;const cheap=B.price(sp.id,b,ash);
   ok(dear>cheap&&B.price(sp.id,b)===t.BUFFS[b].cost*10,'its price by what leather costs there: '+cheap+'g with plenty, '+dear+'g with little ('+B.price(sp.id,b)+'g as listed)');
   const g0=P.gold;ok(B.buy(ash,'smith',sp.id,b)&&P.gold===g0-cheap&&Math.abs(ash.stock.leather-(500-.6))<1e-9,'bought: its price paid and its leather out of the stores ('+(+ash.stock.leather.toFixed(2))+' left)')}
  // ---- a commission: your own metal, the work paid
  const bag=()=>P.inv.filter(Boolean).map(x=>x.k+':'+x.id+'×'+(x.n||1)).join(', ');
  P.inv.length=0;
  {const id=t.gearId('sword',2),m=t.forgeOf(id);t.invAdd('good','steel',3);
   t.enterTown(ash);t.act('tab','smith');let pn=document.getElementById('panel');
   ok(/Have it made, of your own materials/.test(pn.textContent)&&[...pn.querySelectorAll('[data-act="commission-tier"]')].some(b=>b.dataset.arg==='2'),'carrying steel, the smith offers to make you a piece of it (Iron)');
   t.act('commission-tier','2');pn=document.getElementById('panel');const mk=[...pn.querySelectorAll('[data-act="commission-make"]')],sw=mk.find(b=>b.dataset.arg===id);
   ok(mk.length>=10&&sw&&!sw.disabled,'its pieces at that tier, each a button ('+mk.length+')');
   const gtx=sw.closest('.row').querySelector('.gold').textContent,fee=gtx[0]==='+'?-parseInt(gtx.slice(1)):parseInt(gtx),list=t.gearPrice(id),SM=t.PLACES.smith;
   ok(fee===SM.cmFee(id,ash)&&fee<list*C.work,'its fee the work, less what is left of your bar at this market: '+gtx+' (the piece '+list+'g, its work '+Math.round(list*C.work)+'g; a + the smith paying you)');
   const st0=ash.stock.steel||0,g0=P.gold;sw.click();
   ok(t.invCount('gear',id)===1&&t.goodN('steel')===2&&P.gold===g0-fee,'made: the sword yours, one bar of steel gone, '+gtx+' ('+bag()+')');
   ok(Math.abs((ash.stock.steel||0)-st0-(1-m.steel))<1e-6,'what is left of the bar into its stores (+'+(+(1-m.steel).toFixed(2))+' steel)');
   {const s1=ash.stock.steel;ash.stock.steel=5000;P.gold=0;t.act('tab','smith');pn=document.getElementById('panel');const ml=t.gearId('mail',2),b2=[...pn.querySelectorAll('[data-act="commission-make"]')].find(b=>b.dataset.arg===ml);
    ok(SM.cmFee(ml,ash)>0&&b2&&b2.disabled&&b2.title==='Not enough gold','where steel is cheap, a mail\'s work costs you ('+SM.cmFee(ml,ash)+'g; a sword\'s '+SM.cmFee(id,ash)+'g): no gold, no work');P.gold=1e6;ash.stock.steel=s1}
   {const s1=ash.stock.steel;ash.stock.steel=0;t.act('tab','smith');const r=[...document.querySelectorAll('#panel [data-act="commission-make"]')].find(b=>b.dataset.arg===id)?.closest('.row'),g1=P.gold;
    const f=SM.cmFee(id,ash),shown=r.querySelector('.gold').textContent;r.querySelector('button').click();
    ok(f<0&&shown==='+'+(-f)+'g'&&/pays you for the rest/.test(r.textContent)&&P.gold===g1-f,'where steel is dear, the rest of your bar is worth more than the work: the smith pays you the difference ('+shown+', paid '+(P.gold-g1)+'g)');ash.stock.steel+=s1}
   t.goodTake('steel',1);t.act('tab','smith');pn=document.getElementById('panel');ok(!pn.querySelector('[data-act="commission-make"]'),'no metal, nothing to make of it')}
  {const id=t.gearId('gloves',2);t.invAdd('good','steel',1);t.act('tab','smith');t.act('commission-tier','2');const pn=document.getElementById('panel'),b=[...pn.querySelectorAll('[data-act="commission-make"]')].find(x=>x.dataset.arg===id);
   ok(b&&b.disabled&&/leather/.test(b.title),'gloves need leather too: "'+(b&&b.title)+'"');
   t.invAdd('good','leather',1);t.act('tab','smith');const b2=[...document.querySelectorAll('#panel [data-act="commission-make"]')].find(x=>x.dataset.arg===id);
   ok(b2&&!b2.disabled,'with a leather, made');b2&&b2.click();ok(t.invCount('gear',id)===1&&!t.goodN('leather'),'the gloves yours, the leather gone')}
  // ---- of your trophies
  {const id='bearcoat';t.invAdd('mat','bearhide',2);t.invAdd('good','leather',1);t.act('tab','smith');const pn=document.getElementById('panel'),b=[...pn.querySelectorAll('[data-act="commission-make"]')].find(x=>x.dataset.arg===id);
   ok(/Of your trophies/.test(pn.textContent)&&b&&!b.disabled,'two bear hides and a leather: the smith makes you a bear coat');
   const fee=Math.round(t.gearPrice(id)*C.work),g0=P.gold;b.click();ok(t.invCount('gear',id)===1&&!t.invCount('mat','bearhide')&&P.gold===g0-fee,'made: the coat yours, the hides gone, '+fee+'g for the work')}
  {t.invAdd('mat','scale',1);t.act('tab','smith');const pn=document.getElementById('panel'),b=[...pn.querySelectorAll('[data-act="commission-make"]')].find(x=>x.dataset.arg==='wyrmspear');
   ok(b&&b.disabled&&/steel/.test(b.title)&&/timber/.test(b.title),'a wyrm scale alone: the spear wants steel and timber too ("'+(b&&b.title)+'")')}
  ok(Object.keys(C.beast).every(id=>t.ITEMS[id]&&Object.keys(C.beast[id]).every(g=>t.MATS[g]||GD[g])),'every beast recipe a real piece of real trophies and goods ('+Object.keys(C.beast).length+')');
  t.act('leave');
 }finally{ash.stock=s0;P.inv.length=0}
 ok(!ERR.length,'no runtime errors'+(ERR.length?': '+ERR[0]:''));
});
