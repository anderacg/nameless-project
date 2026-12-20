'use strict';

Kit.suite(({ok})=>{
  const t=T;
  if(!window.THREE){
    const req=new XMLHttpRequest();req.open('GET',t.WORLD3D.lib,false);req.send();(0,eval)(req.responseText)
  }
  const scene=new THREE.Scene(),view={scene,tex:c=>new THREE.CanvasTexture(c),veiled:m=>m};
  const lots=new t.Lots3D(view),cam=new THREE.OrthographicCamera(-30,30,30,-30,1,1000);
  const l={k:'house',st:'built',seed:22,n:2,x:2,y:2,lv:1,type:'cottage'};
  const h=Object.assign(Object.create(t.Holding.prototype),{name:'Test',x:48,y:48,owner:'vale',races:['human'],wall:0,lots:[l]});
  const heights=[];
  for(const [i,kind] of ['village','town','castle'].entries()){
    h.kind=kind;
    for(const yaw of [0,2,4,6]){
      l.yaw=yaw;
      const o=lots.make(h,l,'one',0,'recruit'),m=o.mesh,g=m.geometry;
      g.computeBoundingBox();
      const b=g.boundingBox;
      ok(m.position.x===48&&m.position.z===48&&Math.max(b.max.x,b.max.z,-b.min.x,-b.min.z)<=16&&
        g.attributes.position.array.every(Number.isFinite)&&g.attributes.uv.array.every(Number.isFinite)&&g.index.count<4800&&
        !!m.material.emissiveMap&&m.userData.wins.length>0,kind+' '+yaw+' fits its plot with night windows and a single mesh');
      const sides=[[0,1],[-1,0],[0,-1],[1,0]],[x,z]=sides[yaw/2];
      ok(Math.abs(o.guard[0]*x+o.guard[2]*z-7.6)<.01&&o.mount.x*x+o.mount.z*z>2,kind+' sentry and lantern face the road at yaw '+yaw);
      if(!yaw){
        heights.push(b.max.y);
        cam.position.set(48,90,98);cam.lookAt(48,0,48);
        ok(t.Barracks3D.hit(m,48,48,cam)&&!t.Barracks3D.hit(m,81,48,cam),'tap the '+kind+' hall from a tilted view');
      }
      lots.lots.set(l,o);lots.drop(l)
    }
  }
  ok(new Set(heights).size===3&&!scene.children.length,'three silhouettes and no meshes left behind');
  const stable={...l,x:5},types=new Set();
  h.lots.push(stable);
  for(const kind of ['village','town','fort','city','castle']){
    h.kind=kind;
    const house=t.housePick(h,stable);
    ok(t.HoldSpots.stable(h)===stable&&t.HoldSpots.barracks(h)===l&&house.stable&&house.kindN()==='Stable',
      kind+' reserves distinct lots for the stable and barracks');
    if(kind==='city'||kind==='fort')continue;
    for(const yaw of [0,2,4,6]){
      stable.yaw=yaw;
      const o=lots.make(h,stable,'stall',0,'stable'),g=o.mesh.geometry;
      g.computeBoundingBox();
      const b=g.boundingBox,[dx,dz]=[[0,1],[-1,0],[0,-1],[1,0]][yaw/2];
      types.add(b.max.y);
      ok(o.shop==='stable'&&!o.guard&&o.mount.x*dx+o.mount.z*dz>2&&o.mesh.userData.wins.length&&
        Math.max(b.max.x,b.max.z,-b.min.x,-b.min.z)<=16&&g.index.count<=6900&&
        g.attributes.position.array.every(Number.isFinite)&&g.attributes.uv.array.every(Number.isFinite),
        kind+' stable faces its lane at yaw '+yaw+' and fits its lot in one lit mesh');
      if(!yaw)ok(t.Shop3D.hit(o.mesh,96,48,cam)&&!t.Shop3D.hit(o.mesh,126,48,cam),'a turned view picks the '+kind+' stable');
      lots.lots.set(stable,o);lots.drop(stable)
    }
  }
  ok(types.size===3&&!scene.children.length,'three stable silhouettes and complete cleanup');
  h.kind='hamlet';ok(!t.HoldSpots.stable(h),'no stable in a hamlet');
  h.kind='village';stable.st='ruined';
  ok(!t.housePick(h,stable).stable,'a destroyed stable loses the visit action');
  h.lots.pop();ok(!t.HoldSpots.stable(h),'one plot keeps its barracks and the stable uses its fallback badge');
  const h1=new t.Barracks3D(h,l,true);h._memCol=t.facCol(h);h.owner='karn';
  const h2=new t.Barracks3D(h,l,false),h3=new t.Barracks3D(h,l,true);
  ok(h1.col===h2.col&&h3.col!==h1.col&&h3.device!==h1.device,'a change of owner updates both cloth and device in sight');
  ok(t.HoldSpots.barracks(h)===l&&t.housePick(h,l).barracks,'even a single house can host the recruiting desk');
  l.st='ruined';ok(!t.housePick(h,l).barracks&&t.Worksite3D.stage(h,l)===-1,'a burnt lot uses its ruins');
  h.lots=[];ok(!t.HoldSpots.barracks(h),'no invented plot in a holding without houses')
});
