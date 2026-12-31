'use strict';
// A holding's streets (world/lots.js LOT_STREET; the owner, 2026-11-06: "the buildings actually connected to the road, if there's a
// lot of space the smaller ones"): its houses drawn to the road, the gaps along its streets filled with small things a tile each
// (nooks: stalls, carts, woodpiles...), each by the road; and a lane trodden from each door standing back from the road to it, round
// every lot and field, painted as worn ground (gfx/worldart.js).
Kit.suite(({ok,info})=>{
 const t=T,X=t.LOT_STREET;
 Kit.begin('soldier',2);Kit.world();
 const H=t.TOWNS.filter(z=>z.lots&&!z.gone),houses=H.flatMap(z=>z.lots.filter(l=>l.k==='house'));
 // ---- houses by the road
 const by=houses.filter(l=>t.lotRoadBy(l.x,l.y,l.n)<=1).length;
 ok(houses.length>50&&by/houses.length>=.5,'houses drawn to the road: '+by+' of '+houses.length+' within a tile of it');
 // ---- the gaps along the streets: small things a tile each, by the road
 const nooks=H.flatMap(z=>z.lots.filter(l=>l.k==='nook').map(l=>({z,l})));
 const onHeart=(z,l)=>{const b=t.heartBox(z);return!!b&&l.x<b.x+b.w&&l.x+l.n>b.x&&l.y<b.y+b.h&&l.y+l.n>b.y},street=nooks.filter(({z,l})=>!onHeart(z,l));
 ok(street.length&&street.every(({l})=>l.n===1&&(t.lotRoadBy(l.x,l.y,1)===0||[-1,1].some(d=>{const q=t.LOT[t.occAt(l.x+d,l.y)];return!!q&&q.n>1}))),street.length+' small things along the streets, each a tile, each beside the road or a building on its row (LOT_GRID nook: '+[...new Set(street.map(o=>o.l.type))].join(', ')+')');
 ok(H.filter(z=>z.kind==='town'||z.kind==='city').every(z=>z.lots.some(l=>l.k==='nook')),'every town and city has some');
 ok(nooks.every(({z})=>z.layout.housing()>=0)&&H.every(z=>z.lots.filter(l=>l.k==='nook').length<=(X.nook[z.kind]|0)),'no more than its kind’s share, and they house no one');
 // ---- lanes: from doors standing back, round the lots, to the road as drawn
 const P={tramples:[]};t.artGenPlan(P,()=>{});const near=(x,y)=>t.artRoadNear(P,x,y);
 const L=H.flatMap(z=>t.lotLanes(z,near).map(p=>({z,p})));
 const onRoad=L.every(({p})=>near(...p[p.length-1])[2]<1),clear=L.every(({p})=>p.slice(1,-1).every(([x,y])=>!(t.OCC[Math.floor(y/t.TILE)*t.MW+Math.floor(x/t.TILE)]>0)));
 ok(L.length>20&&onRoad&&clear,L.length+' lanes from doors standing back from the road, each ending on it, none across a lot or field');
 ok(L.every(({p})=>p.slice(1).reduce((a,q,j)=>a+Math.hypot(q[0]-p[j][0],q[1]-p[j][1]),0)<=(X.lane.max+2)*t.TILE*1.42),'each at most '+X.lane.max+' tiles');
 ok(L.every(({p})=>p.slice(2).every((q,j)=>{const a=p[j],b=p[j+1],u=[b[0]-a[0],b[1]-a[1]],v=[q[0]-b[0],q[1]-b[1]],n=Math.hypot(...u)*Math.hypot(...v);return Math.hypot(...u)<1||Math.hypot(...v)<1||(u[0]*v[0]+u[1]*v[1])/n>.5})),'each bends gently: no right angle along it');
 // ---- its heart and its form (LOT_HEART, LOT_FORMS; the owner, 2026-12-06: "improve the layout and variants")
 const HT=t.LOT_HEART,FM=t.LOT_FORMS,cnt={},big=H.filter(z=>z.kind==='town'||z.kind==='city');
 ok(H.every(z=>!!HT[z.kind]===!!t.heartBox(z))&&H.filter(z=>t.heartBox(z)).length>30,'a heart before the centre’s gate of every holding its kind gives one: '+[...new Set(H.filter(z=>t.heartBox(z)).map(z=>z.kind+' '+t.heartBox(z).k))].join(', '));
 const built=H.flatMap(z=>z.lots.filter(l=>l.k!=='nook'&&(onHeart(z,l)||(l.plots||[]).some(([x,y])=>onHeart(z,{x,y,n:1})))).map(l=>z.name+' '+l.k));
 ok(!built.length,'nothing is built on it, no field tilled: '+(built.join(', ')||'none'));
 const hn=nooks.filter(({z,l})=>onHeart(z,l));
 ok(hn.length>20&&hn.every(({z,l})=>(t.CastlePlan.of(z)||{row:HT[z.kind]}).row.nooks.includes(l.type))&&big.every(z=>z.lots.some(l=>l.k==='nook'&&l.type==='well'&&onHeart(z,l))),hn.length+' small things on the hearts, each of its kind’s own (a planned fort’s or castle’s: its plan’s); a well on every town’s and city’s');
 for(const z of H)cnt[z.layout.form]=(cnt[z.layout.form]||0)+1;
 // (a road led round its walls since (world/ringroads.js) may run through it now, its form taken before; along the street: none of seed 1's, 2026-12-31)
 ok(H.every(z=>FM[z.layout.form]&&(z.layout.form===t.lotForm(z)||t.lotForm(z)==='street'))&&Object.keys(cnt).length>=2,'each took a form of the table’s: '+JSON.stringify(cnt));
 ok(H.every(z=>t.holdingCulture(z)!=='ashgor'||z.layout.form==='ring')&&H.every(z=>z.layout.form!=='street'||t.lotWays(z)===2),'the Horde’s in a ring; along the street only where one road runs through');
 const streetH=()=>t.TOWNS.filter(z=>z.lots&&!z.gone&&z.layout.form==='street'&&!t.CastlePlan.of(z)).flatMap(z=>z.lots.filter(l=>l.k==='house').map(l=>t.lotRoadBy(l.x,l.y,l.n)===0)),sh=streetH();
 const share=f=>{const a=H.filter(z=>z.layout.form===f&&!t.CastlePlan.of(z)&&z.lots.filter(l=>l.k==='house').length>=3).flatMap(z=>z.lots.filter(l=>l.k==='house'));return a.length?a.filter(l=>t.lotRoadBy(l.x,l.y,l.n)===0).length/a.length:0};
 // (a holding of 3 houses or more: a hamlet's one or two stand by its road whatever its form. A planned city's are its plan's (world/cityplan.js):
 // Sunreach, the one Horde city, was the ring's sample till step 6 laid it out)
 info('rings: '+H.filter(z=>z.layout.form==='ring').map(z=>{const a=z.lots.filter(l=>l.k==='house');return z.name+' '+z.kind+(t.CastlePlan.of(z)?' (plan)':'')+' '+a.filter(l=>t.lotRoadBy(l.x,l.y,l.n)===0).length+'/'+a.length}).join(', '));
 const ringN=H.filter(z=>z.layout.form==='ring'&&!t.CastlePlan.of(z)).reduce((a,z)=>{const n=z.lots.filter(l=>l.k==='house').length;return a+(n>=3?n:0)},0);
 // (too few of them to tell by, most of the Horde's holdings now laid out by a plan: seed 1's three villages, 9 houses, 2026-12-31)
 if(ringN<15)info('only '+ringN+' houses in rings: '+Math.round(share('ring')*100)+'% by a road');else ok(share('ring')<share('market')-.15,'a ring’s stand round its heart, not along the road: '+Math.round(share('ring')*100)+'% of them beside one, '+Math.round(share('market')*100)+'% of a market’s');
 ok(H.every(z=>z.layout.housing()>=(z.pop||z.T.pop0)),'and every holding still houses its people');
 // ---- no door on the water (lotWet: Wardenhall's smithy stood on a river's spit, its smith in the stream)
 const wet=(x,y)=>{const k=t.tAt(x,y);return k===t.T_WATER||k===t.T_FORD},dry=H.flatMap(z=>z.lots.filter(l=>l.n>1&&l.k!=='port'&&l.k!=='mill'&&l.k!=='centre').map(l=>({z,l}))),bog=dry.filter(({l})=>Array.from({length:l.n},(_,i)=>wet(l.x+i,l.y+l.n)).every(Boolean));
 ok(dry.length>300&&!bog.length,'no building’s front is all water ('+dry.length+' of them; a port and a watermill face the water as they will)'+(bog.length?': '+bog.slice(0,5).map(({z,l})=>z.name+' '+l.k).join(', '):''));
 info(JSON.stringify({houses:houses.length,by,nooks:nooks.length,heart:hn.length,lanes:L.length,forms:cnt}));
 // ---- a street's houses, over this world and three more: a street wants two roads in from opposite sides (lotThrough), none
 // to two holdings a world have one; the tests' own has one since the mountains moved its roads (Moonwell), its six houses too
 // few to tell. Worlds 1 to 3: Silverdown, Mosswell, Fernwell, Aelwell (CITYPLAN's and SECOND TOWN's have none); -Seed only
 // seeds a suite's dice
 const r0=Math.random,raf=window.requestAnimationFrame,forge=seed=>{const R=t.genWorld(t.normSettings({preset:'normal',seed}));Math.random=t.seeded(3);window.requestAnimationFrame=()=>0;t.forgeInstall(R);t.startGame('soldier',t.BGS.soldier);t.G.quietEvents=true;Kit.world();t.Router.holdings()};
 try{for(const seed of ['1','2','3']){forge(seed);sh.push(...streetH())}}finally{Math.random=r0;window.requestAnimationFrame=raf}
 const sb=sh.filter(Boolean).length;
 ok(sh.length>8&&sb/sh.length>=.5,'a street’s houses stand beside its road, the rest in the row behind (the slot grid; a planned fort’s or castle’s stand against its curtain), over four worlds: '+sb+' of '+sh.length);
});
