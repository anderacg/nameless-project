'use strict';
// Footing (world/march.js MARCH_MOVE.footing): an army's point and guide stand on ground a man could stand on.
Kit.suite(({ok,info})=>{
 const t=T,P=t.P;
 // (the owner, 2026-11-01: "my army get stuck when the unit try to form a formation near blocking or water") an army's point is its
 // men's middle, so with men on both banks of a river it fell on the water, its guide with it, and your way on the map, starting
 // there, found none: every order dropped. MARCH_MOVE.footing keeps both on the nearest standing ground. The bridge
 // nearest Millbrook with open water beside it (the world's own, as in the owner's picture): your army put on that water, then sent
 // to the far bank
 {// (the river there too deep for any man, as every river was then: its water from 9 tiles round a spot; men wade and swim one since)
  const deep=(x,y)=>{const D=t.waterDepths(t.WM),u=Math.floor(x/t.TILE),v=Math.floor(y/t.TILE);for(let j=-9;j<=9;j++)for(let i=-9;i<=9;i++)if(t.WM.has(u+i,v+j)&&t.tAt(u+i,v+j)===t.T_WATER)D[(v+j)*t.MW+u+i]=-1},
  go=(sx,sy,tx,ty)=>{Kit.begin('soldier',1);Kit.clear();Kit.world({encCool:1e9});deep(sx,sy);t.WORLD_BATTLE.on=true;t.GUIDE.on=false;const wet=!t.passable(t.terrAt(sx,sy));Kit.goTo(sx,sy);P.troops={hum_foot:30,hum_bow:20};P.comps={};P.bsta=100;
   delete P.army.march;t.MARCH_ARMIES.delete(P);for(let i=0;i<60;i++)t.updateWorld(1/30);const a=t.MarchArmy.of(P);let dry=true;P.tx=tx;P.ty=ty;
   for(let i=0;i<30*60&&P.tx!=null;i++){t.updateWorld(1/30);dry&&=t.passable(t.terrAt(P.x,P.y))&&t.passable(t.terrAt(a.gx,a.gy))}return{wet,left:P.tx==null?Math.max(0,t.marchNear(tx,ty)):Math.hypot(P.x-tx,P.y-ty),dry}};// (arrived: its nearest man's way off the goal, its head there: marchAim)
  Kit.begin('soldier',1);const m=t.TOWNS.find(z=>z.name==='Millbrook')||t.TOWNS[0],WM=t.WM,C=t.wayCentre,dry=(x,y)=>t.passable(t.terrAt(x,y));
  // (each bridge, nearest first: the spots in the water within 5 tiles of its deck's middle, and dry ground 5 tiles past its end)
  let use=null;for(const c of WM.crossings.filter(c=>c.kind==='bridge').map(c=>({c,a:C(c.i),b:C(c.j)})).sort((p,q)=>Math.hypot(p.a[0]-m.x,p.a[1]-m.y)-Math.hypot(q.a[0]-m.x,q.a[1]-m.y))){
   const [ax,ay]=c.a,[bx,by]=c.b,l=Math.hypot(bx-ax,by-ay)||1,ux=(bx-ax)/l,uy=(by-ay)/l,mx=(ax+bx)/2,my=(ay+by)/2,wet=[];
   for(const q of [24,-24,32,-32,40,-40,56,-56,72,-72]){const x=mx-uy*q,y=my+ux*q;if(t.tAt(Math.floor(x/t.TILE),Math.floor(y/t.TILE))===t.T_WATER)wet.push([Math.round(x),Math.round(y)])}
   const to=[80,64,96].map(d=>[Math.round(bx+ux*d),Math.round(by+uy*d)]).find(p=>dry(...p));if(wet.length&&to){use={wet:wet.slice(0,2),to};break}}
  if(!use)info('no bridge with open water beside it in this world: skipped');
  else{for(const [sx,sy] of use.wet){const r=go(sx,sy,...use.to);
    ok(r.wet&&r.left<10&&r.dry,'your army put on the river at '+sx+','+sy+' by a bridge: its point and guide on dry ground, it crosses ('+Math.round(r.left)+' px short)')}
   const F=t.MARCH_MOVE;F.footing=false;let r;try{r=go(...use.wet[0],...use.to)}finally{F.footing=true}ok(r.left>20,'footing off (as before): that army stands on the river, its order dropped ('+Math.round(r.left)+' px short)')}}
});
