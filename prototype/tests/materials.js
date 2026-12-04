'use strict';
// The materials of arms and armour (data/places.js GOODS hides, leather, charcoal, steel, bowstaves; data/economy.js MAKE more, FORGE,
// FORGE_PART, SMITH_PRICE, TROPHY_INTO; world/estates.js Estate lines; ui/town.js forgeOf, smithPrice; core/items.js Trophy into; the
// owner, 2026-12-04: "Rebalance economy add new item such as materials relevant to equipments"): every line of work worth more out
// than in; a woodcutter's charcoal and bowstaves, a pasture's hides, the tanners' leather, the fletchers' arrows, a smithy's tools
// and steel of charcoal; the smith's metal about half a piece's worth, the iron tier of steel, leather and bowstaves for their pieces,
// its price by what its metal costs there; trophies into a market's stock, worth what they are there; the garrisons' wants; a month
// of the world's trade making and moving them.
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,P=t.P,GD=t.GOODS,M=t.MAKE,NEW=['hides','leather','charcoal','steel','bowstaves'];
 Kit.begin('soldier',1);Kit.clear();G.quietEvents=true;
 // ---- the goods and their lines
 ok(NEW.every(g=>GD[g]&&t.ITEM_KINDS.good.catId({id:g})==='resource'),'five new goods, materials you can trade: '+NEW.map(g=>GD[g].n+' '+GD[g].base+'g').join(', '));
 ok(!t.ITEM_KINDS.good.ids.includes('arrows')&&GD.arrows.ammo,'arrows and bolts the garrisons\' only, never in your bag (your quiver full at every battle)');
 {const worth=o=>Object.entries(o||{}).reduce((a,[g,n])=>a+GD[g].base*n,0),bad=[];
  for(const k in M)for(const L of [M[k],...(M[k].more||[])])if(L.in&&worth(L.out)<=worth(L.in))bad.push(k+' '+worth(L.in)+'g to '+worth(L.out)+'g');
  ok(!bad.length,'every line of work worth more out than in (tools 1 iron and 1 charcoal, '+(GD.iron.base+GD.charcoal.base)+'g, to '+GD.tools.base+'g)'+(bad.length?': '+bad.join(', '):''))}
 ok(M.lumber.more.some(L=>L.out.charcoal&&L.in.timber)&&M.lumber.more.some(L=>L.out.bowstaves)&&M.pasture.more.some(L=>L.out.hides)&&M.workshop.more.some(L=>L.out.leather&&L.in.hides)&&M.workshop.more.some(L=>L.out.arrows&&L.out.bolts)&&M.smithy.in.charcoal&&M.smithy.more.some(L=>L.out.steel),
  'who makes them: the woodcutters charcoal and bowstaves, the pastures hides, the tanners leather, the fletchers arrows and bolts, the smithies steel, and tools of charcoal');
 // ---- a day's work: each line from the stock
 const town=k=>t.TOWNS.find(h=>t.bldLv(h,k)>0);
 const day=(h,k,stock)=>{t.ensureEcon(h);const s0={...h.stock};Object.assign(h.stock,stock);const out={};try{t.estateOf(h,k).produce(1,'grass',(g,n)=>{out[g]=(out[g]||0)+n});return{out,left:{...h.stock}}}finally{h.stock=s0}};
 {const h=town('smithy'),a=day(h,'smithy',{iron:20,charcoal:20,timber:20}),b=day(h,'smithy',{iron:20,charcoal:0,timber:20});
  ok(a.out.tools>0&&a.out.steel>0&&a.left.charcoal<20,'a smithy\'s day: tools and steel of its iron and charcoal ('+h.name+': '+(+a.out.tools.toFixed(2))+' tools, '+(+a.out.steel.toFixed(2))+' steel)');
  ok(!b.out.tools&&!b.out.steel&&b.left.timber===20,'with no charcoal it makes neither, and leaves the timber')}
 {const h=town('workshop'),a=day(h,'workshop',{wool:20,hides:20,timber:20});ok(a.out.cloth>0&&a.out.leather>0&&a.out.arrows>0&&a.out.bolts>0,'a workshop\'s day: cloth, leather of its hides, arrows and bolts of its timber ('+Object.entries(a.out).map(([g,n])=>(+n.toFixed(1))+' '+g).join(', ')+')')}
 {const h=town('lumber');if(h){const a=day(h,'lumber',{timber:20});ok(a.out.timber>0&&a.out.charcoal>0&&a.out.bowstaves>0,'a woodcutter\'s day: timber, charcoal and bowstaves ('+Object.entries(a.out).map(([g,n])=>(+n.toFixed(1))+' '+g).join(', ')+')')}}
 {const h=town('smithy');ok(t.Economy.of(h).need('charcoal')>0&&t.Economy.of(h).need('hides')>=0,'a smithy\'s holding wants charcoal for it')}
 {const H=t.HOLDING_TYPES;ok(['fort','castle'].every(k=>H[k].wants.steel>0&&H[k].wants.leather>0&&H[k].wants.bowstaves>0&&H[k].wants.arrows>0),'the forts\' and castles\' armouries want steel, leather, bowstaves, arrows and bolts')}
 // ---- the smith: its metal by the piece, its price by its metal
 {const r=[];for(let k=0;k<t.FORGE.length;k++){const id=t.gearId('sword',k),m=t.forgeOf(id),c=Object.entries(m).reduce((a,[g,n])=>a+GD[g].base*n,0);r.push(c/t.ITEMS[id].v)}
  ok(r.every(x=>x>.3&&x<.8),'the smith\'s metal about half a piece\'s worth, every tier (a sword: '+r.map(x=>Math.round(x*100)+'%').join(', ')+'; was more than the piece)')}
 ok(t.FORGE[2].steel&&!t.FORGE[2].iron,'an iron piece of steel');
 {const g=t.forgeOf(t.gearId('gloves',2)),b=t.forgeOf(t.gearId('bow',1)),s=t.forgeOf(t.gearId('sword',2)),ring=t.forgeOf(t.gearId('ring',2)),mail=t.forgeOf(t.gearId('mail',2));
  ok(g.leather>0&&b.bowstaves>0&&!s.leather&&!s.bowstaves,'gloves take leather, a bow bowstaves, a sword neither');
  ok(ring.steel<mail.steel,'a ring less steel than a mail ('+(+ring.steel.toFixed(2))+' vs '+(+mail.steel.toFixed(2))+')')}
 {const h=town('smithy'),id=t.gearId('sword',2);t.ensureEcon(h);const s0=h.stock.steel;
  try{h.stock.steel=0;const dear=t.smithPrice(id,h);h.stock.steel=400;const cheap=t.smithPrice(id,h);
   ok(dear>cheap&&cheap<t.gearPrice(id)&&dear>t.gearPrice(id),'its price by what its steel costs there: '+cheap+'g with steel plenty, '+dear+'g with none (the piece '+t.gearPrice(id)+'g)')}finally{h.stock.steel=s0}}
 {const h=town('smithy');t.ensureEcon(h);const s0={...h.stock};
  try{Object.assign(h.stock,{steel:0,iron:50});const a=t.forgeTiers(h);h.stock.steel=10;const b=t.forgeTiers(h);ok(!a.includes(2)&&b.includes(2),'no steel, no iron pieces, however much iron')}finally{h.stock=s0}}
 {const h=town('smithy');t.ensureEcon(h);const s0={...h.stock},sh=t.W.shops;
  try{Object.assign(h.stock,{steel:20,leather:20,bowstaves:20,timber:20,copper:20,tin:20});t.W.shops={};
   const items=t.smithStock(h),used=['steel','leather','bowstaves','timber','copper','tin'].filter(g=>h.stock[g]<20);
   ok(items.length&&used.length,'the week\'s forging takes its metal from the stock ('+items.length+' pieces; '+used.map(g=>g+' '+(+(20-h.stock[g]).toFixed(2))).join(', ')+')')}finally{h.stock=s0;t.W.shops=sh}}
 // ---- trophies
 {const h=town('smithy');t.ensureEcon(h);const s0=h.stock.hides,K=t.ITEM_KINDS.mat;
  try{h.stock.hides=0;const dear=K.price({id:'pelt',n:1},h);h.stock.hides=500;const cheap=K.price({id:'pelt',n:1},h);
   ok(dear>cheap,'a wolf pelt worth what hides fetch there: '+dear+'g where they are short, '+cheap+'g where plenty');
   ok(K.price({id:'tusk',n:1},h)===K.price({id:'tusk',n:1},null),'a tusk its worth as ever');
   h.stock.hides=3;K.into({id:'bearhide',n:2},h);ok(h.stock.hides===9,'sold, into its stock: two bear hides six hides ('+h.stock.hides+')')}finally{h.stock.hides=s0}}
 {const h=town('smithy');t.ensureEcon(h);const s0=h.stock.cloth;try{h.stock.cloth=1;t.ITEM_KINDS.mat.into({id:'silk',n:1},h);ok(h.stock.cloth===2,'spider silk as cloth')}finally{h.stock.cloth=s0}}
 {const h=town('smithy');t.ensureEcon(h);const s0=h.stock.hides,g0=P.gold,inv0=P.inv.slice();G.town={ref:h};
  try{h.stock.hides=0;t.invAdd('mat','pelt',1);const i=P.inv.findIndex(x=>x&&x.k==='mat'&&x.id==='pelt');t.SELL_VERB.run(i);ok(h.stock.hides===1&&P.gold>g0,'a pelt sold at its market: one hide more in its stores')}
  finally{h.stock.hides=s0;P.gold=g0;P.inv.length=0;P.inv.push(...inv0);G.town=null}}
 // ---- a month of the world: the materials made, moved and used
 {const sum=g=>t.TOWNS.reduce((a,h)=>a+(h.stock[g]||0),0),short=g=>t.TOWNS.filter(h=>t.marketState(h,g)==='shortage').length;
  for(let d=0;d<30;d++){G.day++;t.econDay();if(t.caravanDay)t.caravanDay()}
  info('after 30 days: '+[...NEW,'tools','arrows','iron'].map(g=>g+' '+Math.round(sum(g))+' ('+short(g)+' short)').join(', '));
  ok(NEW.every(g=>sum(g)>0),'a month on, every new material in the world\'s stores');
  ok(short('tools')<=t.TOWNS.length/2,'tools short in at most half the holdings ('+short('tools')+' of '+t.TOWNS.length+')')}
 ok(!ERR.length,'no runtime errors'+(ERR.length?': '+ERR[0]:''));
});
