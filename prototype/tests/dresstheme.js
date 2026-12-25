'use strict';
// What stands by a building is its trade's (the owner, 2026-12-25: "Make sure building's props are maych with the building theme,
// like military barrack should have different theme"; gfx/structures.js LOT_DRESS.theme, lotTrade, dressTrade; gfx/trade3d.js).
// A barracks and a stable are houses' lots: they had a house's flower garden or bench. Now a barracks has piled pikes, shields and
// an arms chest, a stable hay and a trough, a smithy coal and iron, a brewery casks, a granary sacks; in 2D and in 3D the same things.
Kit.suite(({ok,info})=>{
  const t=T,L=t.LOT_DRESS,TH=L.theme;
  if(!window.THREE){
    const req=new XMLHttpRequest();req.open('GET',t.WORLD3D.lib,false);req.send();(0,eval)(req.responseText)
  }
  window.requestAnimationFrame=()=>0;Kit.begin('soldier',1);Kit.world();
  const towns=t.TOWNS.filter(h=>h.lots),all=towns.flatMap(h=>t.lotDress(h).map(d=>({h,d,l:h.lots.find(l=>l.id===d.lot)})));
  const things=d=>(d.cv.goods||[]).map(g=>g.kind),by=k=>all.filter(o=>o.d.theme===k);

  // a barracks and a stable: never a garden nor a bench
  {const A=towns.map(h=>t.HoldSpots.assign(h)),bar=A.filter(a=>a.recruit).length,st=A.filter(a=>a.stable).length;
   const wrong=all.filter(o=>o.l.k==='house'&&t.lotTrade(o.h,o.l)&&o.d.kind!=='goods');
   ok(bar>=10&&st>=6&&!wrong.length,'no barracks ('+bar+') nor stable ('+st+') has a house\'s garden or bench by it'+(wrong.length?': '+wrong.slice(0,3).map(o=>o.h.name+' '+o.d.kind).join(', '):''));
   const homes=all.filter(o=>o.l.k==='house'&&!t.lotTrade(o.h,o.l));
   ok(homes.length>30&&homes.every(o=>!o.d.theme&&(o.d.kind==='garden'||o.d.kind==='bench')),'a house that is neither keeps its garden or its bench ('+homes.length+')')}

  // each trade's pile: its own things, in its order
  {const bad=[];for(const o of all){const T0=TH[o.d.theme];if(!T0)continue;const G=things(o.d),want=t.lotTrade(o.h,o.l);
     if(o.d.theme!==want||o.d.kind!=='goods'||G.length<3||G.some(g=>!T0.of.includes(g)))bad.push(o.h.name+' '+o.d.theme+' '+G);
     else if(!T0.mix&&G.some((g,i)=>g!==T0.of[(i+(o.d.s?0:2))%T0.of.length]))bad.push(o.h.name+' order '+G)}
   const n=Object.keys(TH).map(k=>k+' '+by(k).length);
   ok(!bad.length&&Object.keys(TH).every(k=>by(k).length),'every themed pile holds its trade\'s things only ('+n.join(', ')+')'+(bad.length?': '+bad.slice(0,3).join('; '):''));
   const arms=by('recruit'),cu=new Set(arms.map(o=>t.holdingCulture(o.h)));
   ok(arms.length>=5&&arms.every(o=>['pikes','shields','chest'].every(g=>things(o.d).includes(g)))&&cu.size>=3,'a barracks has piled pikes, shields and an arms chest by it ('+arms.length+' holdings, '+[...cu].join(', ')+')');
   const st=by('stable'),sm=by('smithy');
   ok(st.length>=5&&st.every(o=>things(o.d).includes('bale')&&things(o.d).includes('trough')),'a stable has hay and a trough ('+st.length+')');
   ok(sm.length>=4&&sm.every(o=>things(o.d).includes('coal'))&&by('brewery').every(o=>things(o.d).filter(g=>g==='barrel').length>=2)&&by('granary').every(o=>things(o.d).filter(g=>g==='sack').length>=2),'a smithy has coal, a brewery casks, a granary sacks');
   // (an estate with no theme of its own keeps its people's goods)
   const rest=all.filter(o=>o.l.k!=='house'&&!TH[o.l.k]);ok(rest.every(o=>!o.d.theme),'a market or a workshop keeps its people\'s own goods ('+rest.length+')')}

  // the pictures: each thing painted, a pile's picture its own, its footing where it stands
  {const ink=cv=>{const d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;let n=0,s=0;for(let i=3;i<d.length;i+=4)if(d[i]>200){n++;s=(s*31+d[i-3]*7+d[i-2]*3+d[i-1]+i)>>>0}return{n,s}};
   const one=k=>by(k)[0].d,A=ink(one('recruit').cv),B=ink(one('smithy').cv),C=ink(one('stable').cv);
   ok(A.n>120&&B.n>80&&C.n>120&&A.s!==B.s&&B.s!==C.s&&A.s!==C.s,'a barracks\', a smithy\'s and a stable\'s piles are three pictures ('+[A.n,B.n,C.n].join(', ')+' px)');
   ok(Object.values(TH).every(T0=>T0.of.every(g=>typeof t.DRESS_GOOD[g]==='function')),'every thing of every theme has its painter (DRESS_GOOD)');
   const d=one('recruit'),F=t.dressFooting(d);
   ok(F.length>0&&F.every(r=>r.x>=d.x-2&&r.y>=d.y-2&&r.x+r.w<=d.x+d.w+2&&r.y+r.h<=d.y+d.h+2),'the pile stands in a man\'s way, within its own tile ('+F.length+' boxes)');
   // (the same again once forgotten: from its lot's seed)
   const h=by('recruit')[0].h,was=t.lotDress(h).map(x=>x.theme+things(x));t.DRESSED.delete(h);
   ok(t.lotDress(h).map(x=>x.theme+things(x)).join('|')===was.join('|'),'a holding\'s dressing is the same when made again')}

  // the models: each thing of trade3d.js a solid of its own
  {const M=t.TradeModel3D,box=k=>{const S=t.Market3D.shape(k+':0'),P=S.flat(),ax=i=>[Math.min(...P.map(p=>p[i])),Math.max(...P.map(p=>p[i]))];return{n:S.length,x:ax(0),y:ax(1),z:ax(2),ok:P.every(p=>p.every(isFinite))}};
   const B={};for(const k of M.types)B[k]=box(k);const kinds=[...M.types];
   ok(kinds.length>=6&&kinds.every(k=>B[k].n>=12&&B[k].ok&&B[k].y[0]>-.3&&B[k].y[0]<.2&&B[k].x[0]>-4.5&&B[k].x[1]<4.5&&B[k].z[0]>-4.5&&B[k].z[1]<4.5),'each stands on the ground within a tile: '+kinds.map(k=>k+' '+B[k].n).join(', '));
   ok(B.pikes.y[1]>12&&B.pikes.y[1]>B.chest.y[1]*3&&B.shields.n>=120&&B.ingots.y[1]<B.chest.y[1]/2,'pikes stand a man\'s height ('+B.pikes.y[1].toFixed(1)+'), a shield is round ('+B.shields.n+' faces), iron bars a low stack');
   // (a man steps over the bars; the rest stand in his way, cut at his knee: MARCH_FOOT.cuts)
   const foot=k=>t.Market3D.footing(k,0,0,1,.74).length;
   ok(['pikes','shields','chest','coal','bale'].every(foot)&&!foot('ingots'),'each stands in a man\'s way in the 3D view but the low iron bars: '+kinds.map(k=>k+' '+foot(k)).join(', '));
   ok(Object.values(TH).every(T0=>T0.of.every(g=>{try{return t.Market3D.shape(g+':0').length>0||t.StreetModel3D.types.has(g)}catch(e){return t.StreetModel3D.types.has(g)&&t.Market3D.shape(g).length>0}})),'every thing of every theme has a model in the 3D view')}
});
