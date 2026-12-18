'use strict';

Kit.suite(({ok})=>{
  const t=T;
  if(!window.THREE){
    const req=new XMLHttpRequest();req.open('GET',t.WORLD3D.lib,false);req.send();(0,eval)(req.responseText)
  }
  const view={scene:new THREE.Scene(),veiled:m=>m,tex:()=>null},street=new t.Market3D(view);
  const types=t.StreetModel3D.types;
  street.begin();
  for(const kind of types)for(const x of [0,32])street.place(kind,x,3,4,x);
  street.end();
  ok(street.groups.size===types.size&&[...street.groups.values()].every(g=>g.mesh.isInstancedMesh&&g.n===2),'each furniture design shares a mesh across placements');
  for(const [kind,g] of street.groups){
    g.geo.computeBoundingBox();
    const b=g.geo.boundingBox;
    ok(Number.isFinite(g.mesh.boundingSphere.radius)&&b.min.y>=-.01&&b.min.y<.2&&b.max.y>1&&g.geo.index.count<=960,kind+' sits on its foot and stays under 320 triangles')
  }
  const paint=(cu,kind,s,v,snow=false)=>{
    const p={w:1,h:1,s,kind,snow},h=()=>v;
    return cu?t.dressArt(cu,p,h,1):t.dressPic(p,h,1)
  };
  const fronts=[['','bench','tub'],['karn','stoneSeat','brazier'],['ashgor','logSeat','standard','hearth'],['sylvan','moonLamp','planter']];
  for(const [cu,...expected] of fronts){
    for(const side of [-1,1]){
      const cv=paint(cu,'bench',side,.12);
      ok(expected.every(k=>cv.goods.some(p=>p.kind===k))&&cv.goods.every(p=>p.x>0&&p.x<16&&p.z>0&&p.z<16),
        (cu||'vale')+' front furniture on side '+side);
      ok(!t.standCells(cv.up,4).length&&t.standCells(cv,4).length>0,'front keeps its 2D picture without duplicate upright sprites')
    }
    const shop=paint(cu,'goods',1,.1);
    ok(shop.goods.length>=3&&!t.standCells(shop.up,4).length&&t.standCells(shop,4).length>0,(cu||'vale')+' goods leave no duplicate sprites')
  }
  ok(paint('karn','bench',1,.5,true).goods.some(p=>p.kind==='snowSeat')&&paint('','bench',1,.99).goods.length===1,'snow cover and optional tub follow the painted yard');
  const inn=(culture,yaw)=>{
    const m=t.PX.buildingModel({type:'tavern',culture,detail:2,seed:1,yaw});
    const mesh=t.Market3D.building(view,m,0,0,64);
    street.begin();street.yard(mesh);street.end();
    return mesh.userData.market
  };
  const vale=inn('vale',2),seats=vale.filter(p=>p.type==='bench'),table=vale.find(p=>p.type==='table');
  ok(seats.length===2&&table&&table.yaw===2&&seats.every(s=>Math.abs(s.x-table.x)>(1.03*s.k+1.34*table.k)),
    'a rotated tavern places its table clear of both seats');
  ok(vale.some(p=>p.type==='trough')&&vale.filter(p=>p.type==='barrel').length===2,'tavern retains its trough and casks');
  const court=inn('sylvan',0);
  ok(court.filter(p=>p.type==='bench'&&p.y>0).length===2&&!court.some(p=>p.type==='table'),'raised seats follow the deck and leave the stairs clear');
  const feast=inn('ashgor',0);
  ok(feast.filter(p=>p.type==='logSeat').length===4&&feast.filter(p=>p.type==='table').length===2,'each pair of seats under the feast awning has a table');
  ok(inn('karn',0).filter(p=>p.type==='stoneSeat').length===2,'Karn alehouse uses stone seats');
  street.begin();street.end();
  ok([...street.groups.values()].every(g=>!g.mesh.visible),'leaving town clears the instances')
});
