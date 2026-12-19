'use strict';
// A ring's pictures made ahead in the frame's spare time (world/townwalls.js TownWall.warm, gfx/defenceart.js DefenceArt.ahead;
// the owner, 2026-12-10: "So what's cause lagging? When there are walls in the map"): a piece at a time, the same pictures as
// made at once; one begun and asked for is finished; the nearest ring in reach first; none in a fight. Off: none made.
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,P=t.P,X=t.TOWN_WALL,on0=X.on,W=t.WALL_WARM,won0=W.on,DA=t.DefenceArt;
 try{
  X.on=true;Kit.begin('soldier',3);Kit.world();t.Router.holdings();
  const walled=t.TOWNS.filter(z=>t.TownWall.of(z)),lays=r=>[r.plan,...(r.plan.inners||[])];
  const clear=r=>{DA.kept.clear();DA.raws.clear();for(const L of lays(r)){L.art=null;L.artNext=null}};
  const px=c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let h=2166136261;for(let i=0;i<d.length;i++){h^=d[i];h=Math.imul(h,16777619)}return h>>>0};
  const sig=(z,r)=>t.TownWall.art(z,r).map(q=>[px(q.img),q.img.width,q.img.height,q.x,q.y,q.foot,q.solid,q.crest,q.strip,q.oct,q.room].join()).join(';');
  // (a few rings: a small one, one with wards of its own, one of the most pieces)
  const pick=[...new Set([walled[walled.length-1],walled.find(z=>(t.TownWall.of(z).plan.inners||[]).length),walled[0]].filter(Boolean))];
  const bad=[],steps=[];for(const z of pick){const r=t.TownWall.of(z);clear(r);const A=sig(z,r);clear(r);let n=0;
   for(const [S,sc] of t.TownWall.specs(z,r,null))while(!DA.ahead(S,sc,1))n++;steps.push(z.name+' '+n);if(sig(z,r)!==A)bad.push(z.name)}
  ok(!bad.length&&steps.length>1,'made a piece at a time, its pictures pixel for pixel and place for place those made at once ('+steps.join(', ')+' steps'+(bad.length?'; not: '+bad.join(', '):'')+')');
  {const z=pick[0],r=t.TownWall.of(z);clear(r);const A=sig(z,r);clear(r);const [S,sc]=t.TownWall.specs(z,r,null)[0];DA.ahead(S,sc,1);const mid=!!r.plan.artNext&&!r.plan.art;
   ok(mid&&sig(z,r)===A&&!r.plan.artNext,'one begun and asked for before it is done: finished then, the same pictures')}
  // (from beside a ring, warm makes it first, then stops once every ring in reach is made)
  {for(const z of walled)clear(t.TownWall.of(z));const z=pick[0],r=t.TownWall.of(z);P.x=z.x;P.y=z.y;G.mode='world';let k=0;while(!r.plan.art&&k<3000){t.TownWall.warm(5);k++}
   const other=walled.filter(q=>q!==z&&t.TownWall.of(q).plan.art).length;ok(!!r.plan.art&&!other,'the nearest ring first ('+z.name+', '+k+' calls), none other begun before it');
   let n=0;while(t.TownWall.warm(5)&&n<20000)n++;const far=walled.filter(q=>Math.hypot(q.x-P.x,q.y-P.y)>t.vis()+W.r),near=walled.filter(q=>!far.includes(q));
   ok(n<20000&&near.every(q=>lays(t.TownWall.of(q)).every(L=>L.art))&&far.every(q=>!t.TownWall.of(q).plan.art),'then each in reach ('+near.length+'), none past it ('+far.length+'); then nothing to do');
   info('warm: '+near.length+' rings in '+(k+n)+' calls of 5 ms')}
  {const z=pick[0],r=t.TownWall.of(z);clear(r);G.mode='battle';const a=t.TownWall.warm(5);G.mode='world';W.on=false;const b=t.TownWall.warm(5);W.on=won0;
   ok(!a&&!b&&!r.plan.art&&!r.plan.artNext,'none made in a fight, nor off')}
 }finally{X.on=on0;W.on=won0;G.mode='world';t.Router.holdings()}
});
