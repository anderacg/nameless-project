'use strict';
// Production encounters use real anchors, dry/reachable footprints and transactional scene setup.
Kit.suite(({ok})=>{const t=T,P=t.P,G=t.G;Kit.begin('soldier',23);Kit.world();Kit.clear();
 const E=t.EncounterSites,town=t.TOWNS.find(a=>E.lot(a,'pasture')&&E.meeting(a,'pasture'));
 ok(!!town,'a live pasture has a reachable meeting point');if(!town)return;
 const p=E.meeting(town,'pasture');P.x=p.x;P.y=p.y;
 ok(E.walk(p.x,p.y,3)&&t.Router.reach(P,p),'the estate meeting point is clear and reachable');
 ok(E.origin('warning',p.x,p.y)?.town===town.name&&E.fits('sheep',p.x,p.y),'shepherd encounters bind to the actual pasture holding');
 ok(!E.walk(-1,-1)&&!t.roadSpawnAt('warning',-1,-1),'out-of-world positions cannot spawn an encounter');
 const lot=E.lot(town,'pasture'),v=town.bld.pasture;town.bld.pasture=0;ok(!E.lot(town,'pasture')&&!E.fits('sheep',p.x,p.y),'a removed pasture is not a valid shepherd anchor');town.bld.pasture=v;
 const state=lot.st;lot.st='ruined';ok(!E.lot(town,'pasture'),'ruined estate lots cannot anchor encounters');lot.st=state;
 const water=Array.from(t.tiles).findIndex((k,i)=>k===t.T_WATER&&!t.WorldGround.bridge((i%t.MW+.5)*t.TILE,(Math.floor(i/t.MW)+.5)*t.TILE)?.[2]);
 ok(water>=0&&!E.walk((water%t.MW+.5)*t.TILE,(Math.floor(water/t.MW)+.5)*t.TILE),'open water is rejected by the shared ground check');
 const scene=t.ROAD_ENC.warning.scene,R=t.roadSt(),before={n:R.n,on:R.on.length,cd:R.cd.warning};
 t.ROAD_ENC.warning.scene=()=>[['worker','herder',0,0],['cart','',0,0,{at:[-100,-100]}]];
 let tried=false;try{const c=t.lotMid(lot);for(let y=-10;y<=10&&!tried;y++)for(let x=-10;x<=10&&!tried;x++){const a={x:c.x+x*t.TILE,y:c.y+y*t.TILE};if(E.walk(a.x,a.y,3)&&t.ENC_ON.open(Math.floor(a.x/t.TILE),Math.floor(a.y/t.TILE))&&E.fits('warning',a.x,a.y)&&t.Router.reach(P,a)){tried=true;ok(!t.roadSpawnAt('warning',a.x,a.y),'a valid central actor cannot leave a scene member out of bounds')}}}finally{t.ROAD_ENC.warning.scene=scene}
 ok(tried&&R.on.length===before.on&&R.n===before.n&&R.cd.warning===before.cd,'failed scene validation leaves no encounter, daily count or cooldown behind');
 let placed=null;const c=t.lotMid(lot);for(let y=-10;y<=10&&!placed;y++)for(let x=-10;x<=10&&!placed;x++){const a={x:c.x+x*t.TILE,y:c.y+y*t.TILE};if(E.near(town,'pasture',a))placed=t.roadSpawnAt('warning',a.x,a.y)}
 ok(!!placed&&placed.origin.town===town.name&&E.scene(placed),'a real shepherd scene spawns with every piece on valid ground');
 if(placed){const saved=placed.save();ok(saved.origin?.town===town.name,'encounter provenance survives serialization')}
 const far=t.TOWNS.find(z=>Math.hypot(z.x-P.x,z.y-P.y)>t.WORLD_SCALE.law.eventNear*t.TILE*2);if(far){const c=new t.EncounterContext(far.x,far.y);ok(c.nearest===far&&c.nearHold===far&&c.weather===t.Weather.at(far.x,far.y),'encounter eligibility reads the target location, not the player location')}
 ok(!ERR.length,'placement checks produce no runtime errors');
});
