'use strict';

Kit.suite(({ok})=>{
  const t=T,PX=t.PX;
  if(!window.THREE){
    const req=new XMLHttpRequest();req.open('GET',t.WORLD3D.lib,false);req.send();(0,eval)(req.responseText)
  }
  const V={scene:new THREE.Scene(),veiled:m=>m,tex:()=>null},yard=new t.Market3D(V);
  const parts=type=>{
    const m=PX.buildingModel({type,culture:'vale',detail:2,seed:1,yaw:2});
    const mesh=t.Market3D.building(V,m,0,0,32);
    yard.yard(mesh);
    return mesh.userData.market
  };
  yard.begin();
  const shed=parts('lumbershed'),mine=parts('minehead'),crane=parts('crane');
  ok(shed.filter(p=>p.type==='logs').length===4&&shed.some(p=>p.type==='logs'&&p.y>0)&&shed.some(p=>p.type==='stump'),'the lumber shed keeps the upper timber stack and chopping stump');
  ok(mine.some(p=>p.type==='minecart'&&p.yaw===2)&&mine.some(p=>p.type==='spoil'),'the cart turns with the minehead and its rails');
  ok(crane.filter(p=>p.type==='block').length>=2,'the quarry crane keeps its cut blocks');
  yard.end();
  const finite=g=>g.geo.attributes.position.array.every(Number.isFinite)&&g.mesh.instanceMatrix.array.every(Number.isFinite);
  ok([...yard.groups.values()].every(finite),'yard meshes and transforms are finite');
  window.requestAnimationFrame=()=>0;Kit.begin('soldier',1);Kit.world();
  const d=t.DEPOSITS.find(q=>q.kind==='ore'&&!t.occAt(q.tx,q.ty)&&[t.T_HILL,t.T_MOUNT].includes(t.tAt(q.tx,q.ty)));
  const L=[],X=d.tx*16,Y=d.ty*16;
  t.Ore3D.collect(L,X,Y,8,16);t.Ore3D.collect(L,X+8,Y,8,16);
  ok(L.length===1&&L[0].d===d,'an outcrop on a chunk boundary belongs to one chunk');
  const vein=rich=>{
    const b=new t.PropBatch3D();
    t.Ore3D.draw(b,X,0,Y,{...d,rich},'grass');
    return b
  };
  const small=vein(1),rich=vein(2);
  ok(small.idx.length<rich.idx.length&&rich.idx.length<600&&rich.col.every(Number.isFinite),'a rich deposit has more exposed ore, under 200 triangles');
  yard.begin();
  for(const i of [0,1])t.HarvestModel3D.quarry(yard,{x:X+i*16,z:Y,n:true,s:true,e:i===1,w:i===0,ladder:!i});
  yard.end();
  const count=k=>[...yard.groups].reduce((n,[key,g])=>n+(key.startsWith(k+':')?g.n:0),0);
  ok(count('ledge')===16&&count('ladder')===1&&count('block')>=2,'a double quarry leaves the shared edge open and places one ladder');
  const grain=new t.Grain3D(V);
  const plot=(kind,stage)=>{
    const mask=new Uint8Array(1024).fill(1),{roots}=PX.worldCrop(kind,'grass',1,{fine:2,stage,soilOnly:true});
    if(roots.length)mask[roots[1]*32+roots[0]]=0;
    grain.begin();
    grain.plot({kind,variant:1,stage,roots,mask,tx:d.tx,ty:d.ty,fine:2});
    grain.end();
    const g=grain.groups.get(stage);
    return roots.length?g.n===roots.length/2-1&&finite(g)&&!g.mesh.castShadow:[...grain.groups.values()].every(q=>!q.mesh.visible)
  };
  for(const kind of ['wheat','rye','barley','hay']){
    ok(['young',t.FARM.grow[kind].summer,'stubble','bare'].every(stage=>plot(kind,stage)),kind+' follows the painted furrows, clipping and harvest')
  }
  const flex=stage=>grain.groups.get(stage).geo.attributes.flex.array;
  ok(flex('ripe').some(v=>v>0)&&flex('stubble').every(v=>v===0),'ripe grain sways and cut stalks stay still');
  const town=t.TOWNS.find(q=>t.bldLv(q,'farm')>0);
  const field=t.estateGround(town,'farm',t.bldLv(town,'farm'),true);
  ok(field.crops.some(p=>p.roots&&p.mask),'3D estate passes the seeded plants and field mask to the renderer')
});
