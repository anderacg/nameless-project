'use strict';

// A city's, a town's or a castle's port is a harbour: a stone quay with its crane, a warehouse, a moored cog (world/lots.js HARBOUR).
Kit.suite(({ok})=>{
  const t=T,H=t.HARBOUR;
  if(!window.THREE){
    const req=new XMLHttpRequest();req.open('GET',t.WORLD3D.lib,false);req.send();(0,eval)(req.responseText)
  }
  const h=new t.Harbor3D({scene:new THREE.Scene(),veiled:m=>m});
  const ports=t.TOWNS.filter(x=>t.bldLv(x,'port')&&t.pierOf(x)),big=ports.filter(x=>t.isHarbour(x)),small=ports.filter(x=>!t.isHarbour(x));
  const count=k=>[...h.groups].filter(([key])=>key.startsWith(k)).reduce((a,[,g])=>a+g.n,0);
  const old={lift:window.liftAt,sight:window.inSight};
  try{
    window.liftAt=()=>0;window.inSight=()=>true;
    ok(big.length>0&&small.length>0,'the world has '+big.length+' harbour(s) and '+small.length+' jetties');
    ok(big.every(x=>H.kinds.includes(x.kind))&&small.every(x=>!H.kinds.includes(x.kind)),'a harbour is a city\'s, a town\'s or a castle\'s port');
    ok(big.every(x=>[H.store,...t.ESTATE_LOT.port].includes(t.lotAt(x,'port').type))&&big.some(x=>t.lotAt(x,'port').type===H.store)&&small.every(x=>t.lotAt(x,'port').type!==H.store),'a harbour keeps a warehouse ('+big.filter(x=>t.lotAt(x,'port').type===H.store).length+' of '+big.length+'; a hut where none has room), a jetty its fisher\'s hut');
    h.begin(big,0);h.end();
    ok(count('quay:')===big.length&&!count('pier:'),'a harbour\'s pier is a stone quay');
    ok(h.decks.length===big.length&&h.decks.every(d=>d.half>H.half),'a walker stands on the whole width of the quay');
    {const d=h.decks[0],side=H.half-.5;ok(h.stand(d.x+d.dx*4-d.dz*side,d.z+d.dz*4+d.dx*side,0,null)===d.y&&h.stand(d.x-d.dz*40,d.z+d.dx*40,0,null)===null,'on its edge he stands on it, off it not')}
    ok(big.filter(x=>t.bldLv(x,'port')>=H.cog).every(x=>t.estateBoats(x,t.bldLv(x,'port')).some(b=>b.big)||!t.estateBoats(x,t.bldLv(x,'port')).length),'a cog lies moored at a harbour of level '+H.cog+', where its water has room');
    ok(small.every(x=>t.bldLv(x,'port')>=3||!t.estateBoats(x,t.bldLv(x,'port')).some(b=>b.big)),'none at a jetty under level 3');
    h.begin(small,0);h.end();
    ok(count('pier:')===small.length&&!count('quay:'),'any other port keeps its wooden jetty');
    // (a League port, whatever its kind, has its port: a city with no room for a warehouse had none)
    {const L=t.TOWNS.filter(x=>x.style==='port'),no=L.filter(x=>!t.bldLv(x,'port'));ok(L.length>0&&!no.length,'every port of the League has a port ('+L.length+')'+(no.length?': not '+no.map(x=>x.name).join(', '):''))}
    ok([...h.groups.values()].every(g=>g.geo.attributes.position.array.every(Number.isFinite)),'all model coordinates finite')
  }finally{window.liftAt=old.lift;window.inSight=old.sight}
});
