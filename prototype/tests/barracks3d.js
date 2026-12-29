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
        // men on its track (the owner, 2026-12-29: the bigger field's gate stands open, so an army can halt in it): told from men
        // beside it, so the horse waits for them as for guests
        let on=true;for(let i=0;i<40;i++){const a=t.Stable3D.horseAt(o,lap*i/40,0);on&&=t.Stable3D.onTrack(o,a.x,a.y)&&!t.Stable3D.onTrack(o,a.x+90,a.y+90)}
        ok(on,'men on the horse\'s track are told from men beside it at yaw '+yaw)
      }
      lots.lots.set(stable,o);lots.drop(stable)
    }
  }
  ok(types.size===3&&!scene.children.length,'three stable silhouettes and complete cleanup');
  // the stable on a yard of its own (the owner, 2026-12-25: "Make stable size more bigger and have realistic portions"; 2026-12-29:
  // "Stables field or tracks is too small right?", its riding field): StableYard3D on a plot of 5 tiles
  {
    const Y3=t.StableYard3D,half=Y3.size*8,yard={...stable,n:Y3.size,x:8,y:8,type:'stable',st:'built'},tall=[],mid=(8+Y3.size/2)*16;
    const S=Y3.stalls,T0=Y3.track,N=Y3.pen,B=Y3.barn,lap=2*(T0.walk+T0.rest),horse=11;
    ok(t.Shop3D.model('stable',yard)===Y3&&t.Shop3D.model('stable',stable)===t.Stable3D&&t.Shop3D.model('stable',{...yard,n:4})===t.Stable3D&&
      t.lotSize(t.STABLE_YARD.type)===Y3.size,'a yard of its own on a plot of '+Y3.size+' tiles only, the lot its building asks for');
    ok(2*T0.x>=5*horse&&2*T0.y>=3*horse&&N.x1-N.x0>=2*T0.x+6&&N.y1-N.y0>=2*T0.y+6,
      'the worn track is '+(2*T0.x/horse).toFixed(1)+' horses long and '+(2*T0.y/horse).toFixed(1)+' wide ('+2*T0.x+' x '+2*T0.y+' px), 3 px and more from its rails all round');
    const on=t.WORLD3D.on,state=t.World3D.state;t.WORLD3D.on=true;t.World3D.state='lost';const had=h.lots;h.lots=[l,yard];// (the 3D view's footings, its yard the holding's own stable)
    for(const kind of ['village','town','castle'])for(const yaw of [0,2,4,6]){
      h.kind=kind;yard.yaw=yaw;
      const o=lots.make(h,yard,'yard',0,'stable'),g=o.mesh.geometry;
      g.computeBoundingBox();
      const b=g.boundingBox,[dx,dz]=[[0,1],[-1,0],[0,-1],[1,0]][yaw/2],own=p=>[(p.x-mid)*dz-(p.y-mid)*dx,(p.x-mid)*dx+(p.y-mid)*dz];
      if(!yaw)tall.push(b.max.y);
      ok(o.shop==='stable'&&Math.max(b.max.x,b.max.z,-b.min.x,-b.min.z)<=half&&b.max.y>18&&b.max.y<34&&g.index.count<=19500&&Math.abs(own({x:mid+o.mount.x,y:mid+o.mount.z})[0]-B.x0-1.9)<.01&&
        g.attributes.position.array.every(Number.isFinite)&&g.attributes.uv.array.every(Number.isFinite),
        kind+' stable yard fits its plot at yaw '+yaw+' in one mesh, its lantern by the barn, '+b.max.y.toFixed(1)+' px tall, '+g.index.count/3+' faces');
      if(kind!=='village')continue;
      const pens=Y3.pens(yard),F=t.lotFooting(h,yard),door=own(Y3.door(yard));
      // (footing rects in the plot's own px; is (x, y) within r px of one)
      const R=F.map(r=>{const a=own({x:r.x,y:r.y}),c=own({x:r.x+r.w,y:r.y+r.h});return{x0:Math.min(a[0],c[0]),y0:Math.min(a[1],c[1]),x1:Math.max(a[0],c[0]),y1:Math.max(a[1],c[1])}});
      const hit=(x,y,r=0)=>R.some(q=>x>q.x0-r&&x<q.x1+r&&y>q.y0-r&&y<q.y1+r);
      ok(pens.length>=t.REST.yard&&pens.every(p=>own(p)[1]>S.back&&own(p)[1]<S.front&&own(p.via)[1]>S.front),pens.length+' stalls for guests at yaw '+yaw+', each led to from the ground before it');
      ok(pens.slice(1).every((p,i)=>Math.hypot(p.x-pens[i].x,p.y-pens[i].y)>6)&&S.front-S.back>11,'a horse, 11 px long, has a stall as deep and 6 px wide');
      ok(pens.every(p=>[p,p.via].every(q=>Math.max(...own(q).map(Math.abs))<half)&&!hit(...own(p),1)&&!hit(...own(p.via),2)&&own(p.via)[1]<N.y0-3),
        'guests\' places and the ground they are led over lie in the plot, clear of what stands there, at yaw '+yaw);
      ok(Math.abs(door[0]-(B.x0+B.x1)/2)<.01&&door[1]<N.y0,'the door is the barn\'s, at the end of the lane');
      let inside=true,clear=true;
      for(let i=0;i<400;i++){const [x,y]=own(t.Stable3D.horseAt(o,lap*i/400,0));inside&&=x>N.x0+2.9&&x<N.x1-2.9&&y>N.y0+2.9&&y<N.y1-2.9;clear&&=!hit(x,y,2)}
      ok(inside&&clear,'its horse keeps inside the field\'s rails all round its lap, clear of the hay, the water and the poles, at yaw '+yaw);
      // the rails are solid all round the field, its gate on the lane open
      const [g0,g1]=N.gate,rail=[];
      for(let x=N.x0;x<=N.x1;x+=.5)rail.push([x,N.y0],[x,N.y1]);
      for(let y=N.y0;y<=N.y1;y+=.5){rail.push([N.x0,y]);if(y<=g0||y>=g1)rail.push([N.x1,y])}
      let open=true;for(let y=g0+1;y<=g1-1;y+=.5)for(let x=N.x1-3;x<=N.x1+.4;x+=.2)open&&=!hit(x,y);
      ok(rail.every(([x,y])=>hit(x,y,.3))&&open,'the field\'s rails block all round, its open gate does not, at yaw '+yaw);
      // (on the march's own ground, as a door's way out is read: lotdoors.js DoorGround. The gate is the field's one way out)
      {const box=t.lotBox(yard),at=(x,y)=>Y3.spot(yard,x,y),G1=new t.DoorGround(box,F),bar=at(N.x1,g0),end=at(N.x1,g1),
         shut=F.concat([{x:Math.min(bar.x,end.x)-1,y:Math.min(bar.y,end.y)-1,w:Math.abs(end.x-bar.x)+2,h:Math.abs(end.y-bar.y)+2}]),G0=new t.DoorGround(box,shut);
       const c=at(T0.cx,T0.centre),lane=[...Array(26).keys()].map(i=>at((B.x0+B.x1)/2+1.5,half-1-i*2)),court=pens.map(p=>p.via);
       ok(G1.walksOut(c.x,c.y)&&!G0.walksOut(c.x,c.y),'the march walks into the field by its gate and by no other way at yaw '+yaw);
       ok(lane.every(p=>G1.walksOut(p.x,p.y))&&court.every(p=>G1.walksOut(p.x,p.y)),'the lane from the street to the barn\'s doors and the forecourt before the stalls are the march\'s ground at yaw '+yaw)}
      lots.lots.set(yard,o);lots.drop(yard)
    }
    t.WORLD3D.on=on;t.World3D.state=state;h.lots=had;
    ok(new Set(tall.map(v=>v.toFixed(1))).size===3,'a stable taller by the holding: '+tall.map(v=>v.toFixed(1)).join(', '))
  }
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
  // (the yard's straw man, 2026-12-25, "Can you audit the structures and remove blocky looking things?": turned round, not a stack of boxes)
  {const d=new t.Barracks3D(h,l,true);d.out.length=0;d.dummy(0,0);const straw=d.out.filter(f=>f.mat==='straw'),side=straw.filter(f=>f.P.length===4),
     dirs=new Set(side.map(f=>{const c=[0,1].map(k=>f.P.reduce((s,p)=>s+p[k],0)/4);return(Math.round(Math.atan2(c[1],c[0])*4/Math.PI)+8)%8}));
   ok(straw.length>40&&dirs.size===8,'the yard\'s straw man is turned round: '+straw.length+' straw faces looking '+dirs.size+' ways')}
  l.st='ruined';ok(!t.housePick(h,l).barracks&&t.Worksite3D.stage(h,l)===-1,'a burnt lot uses its ruins');
  h.lots=[];ok(!t.HoldSpots.barracks(h),'no invented plot in a holding without houses')
});
