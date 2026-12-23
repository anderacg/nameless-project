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
      ok(o.shop==='stable'&&!o.guard&&o.mount.x*dx+o.mount.z*dz>-3&&o.mesh.userData.wins.length&&
        Math.max(b.max.x,b.max.z,-b.min.x,-b.min.z)<=16&&g.index.count<=6900&&
        g.attributes.position.array.every(Number.isFinite)&&g.attributes.uv.array.every(Number.isFinite),
        kind+' stable faces its lane at yaw '+yaw+' and fits its lot in one lit mesh');
      if(!yaw)ok(t.Shop3D.hit(o.mesh,96,48,cam)&&!t.Shop3D.hit(o.mesh,126,48,cam),'a turned view picks the '+kind+' stable');
      if(kind==='village'){
        const poses=new Set(),T0=t.Stable3D.track,lap=2*(T0.walk+T0.rest);
        const at=(sec,view)=>t.Stable3D.horseAt(o,sec,view);
        o.mesh.position.y=6;
        let inside=true,facing=true,rest=true;
        for(let i=0;i<260;i++){
          const time=lap*i/260,view=i*.05,a=at(time,view),b=at(time+.001,view);
          const x=(a.x-96)*dz-(a.y-48)*dx,y=(a.x-96)*dx+(a.y-48)*dz;
          const r=Math.hypot(x/T0.x,(y-T0.centre)/T0.y);
          poses.add(a.pose);
          inside&&=Math.abs(1-r)<.001&&Math.abs(x)<8&&y>.5&&y<11&&a.lift>6;
          if(a.pose===1)rest&&=a.x===b.x&&a.y===b.y;
          const step=(b.x-a.x)*Math.cos(view)-(b.y-a.y)*Math.sin(view);
          if(Math.abs(step)>.0001)facing&&=step*a.face*(Math.cos(view)<0?-1:1)>0
        }
        ok(inside&&facing&&rest&&poses.size===6,'horse follows its track, faces travel and stops to graze at yaw '+yaw)
        // guests' mounts in the yard: it goes on, without a jump, to the left rail and stays there; then on from there
        const pens=t.Stable3D.pens(stable),X=(stable.x+stable.n/2)*16,Y=(stable.y+stable.n/2)*16;
        const own=p=>[(p.x-X)*dz-(p.y-Y)*dx,(p.x-X)*dx+(p.y-Y)*dz];
        ok(pens.length===t.REST.yard&&pens.every(p=>Math.abs(own(p)[0])<13&&own(p)[1]>3&&own(p)[1]<12),
          pens.length+' guests\' places lie inside the yard at yaw '+yaw);
        let last=t.Stable3D.horseAt(o,1,0),jump=0,held=null;
        for(let sec=1;sec<lap*3;sec+=.05){
          const a=t.Stable3D.horseAt(o,sec,0,sec>lap*.7&&sec<lap*2.3);
          jump=Math.max(jump,Math.hypot(a.x-last.x,a.y-last.y));last=a;
          if(sec>lap*2.2&&sec<lap*2.25)held=held?held&&held.x===a.x&&held.y===a.y&&a:a
        }
        ok(jump<.6&&held,'the stable\'s own horse makes room for guests\' at yaw '+yaw+', '+jump.toFixed(2)+' px a step at most')
      }
      lots.lots.set(stable,o);lots.drop(stable)
    }
  }
  ok(types.size===3&&!scene.children.length,'three stable silhouettes and complete cleanup');
  const grazing=t.figHorse('horseW',1,true),standing=t.figHorse('horseW',0,true);
  const top=pic=>pic.getContext('2d').getImageData(0,0,32,32).data.findIndex((v,i)=>i%4===3&&v)>>7;
  ok(grazing===t.figHorse('horseW',1,true)&&standing!==t.figHorse('horseW',0)&&top(grazing)>top(standing),
    'grazing lowers the head and loose horse frames are cached separately from riding horses');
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
