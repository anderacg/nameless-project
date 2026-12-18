'use strict';

Kit.suite(({ok})=>{
  const t=T;
  if(!window.THREE){
    const req=new XMLHttpRequest();req.open('GET',t.WORLD3D.lib,false);req.send();(0,eval)(req.responseText)
  }
  const h=new t.Harbor3D({scene:new THREE.Scene(),veiled:m=>m}),mid=t.MW*10+10;
  const close=(a,b)=>Math.abs(a-b)<.001,point=(d,u)=>[d.x+u*d.dx,d.z+u*d.dz];
  const old={lift:window.liftAt,wet:window.drawnWet,x:t.P.x,y:t.P.y,route:t.ROUTES.get(t.P),crossings:t.WM.crossings};
  try{
    window.liftAt=()=>0;window.drawnWet=()=>false;
    for(const step of [1,-1,t.MW,-t.MW]){
      const c={kind:'ferry',i:mid,j:mid+step*6},f=new t.Ferry3D(c),u=f.len*.55;
      const [x,y]=point(f,u),o=t.P,r={v:t.WAYV,path:{ferry:c.j}};
      o.x=x;o.y=y;
      t.ROUTES.set(o,r);
      ok(f.visible({x:x-1,y:y-1,w:2,h:2})&&!f.visible({x:0,y:0,w:5,h:5}),'cull by the whole crossing '+step);
      ok(close(f.rider(o),u)&&f.far,'outbound ride '+step);
      r.path.ferry=c.i;
      ok(close(f.rider(o),u)&&!f.far,'return trip '+step);
      r.v--;
      ok(f.rider(o)===null,'discard stale routes '+step);
      t.ROUTES.delete(o);
      h.begin();f.show(h,u);h.end();
      const [a,b,d]=h.decks,center=point(d,d.len/2);
      ok(a.dx===-b.dx&&a.dz===-b.dz&&center.every((v,i)=>close(v,[x,y][i])),'landing directions and raft centre '+step);
      ok(h.stand(x,y,2,-3)===d.y-2&&h.stand(...point(a,4),0,-3)===a.y,'feet on raft and jetty '+step);
      ok(h.stand(x+6*d.dz,y-6*d.dx,0,-3)===-3,'water clear outside the raft '+step);
      const rope=h.groups.get('rope:0'),m=new THREE.Matrix4(),p=new THREE.Vector3();
      let last=null,linked=true,guide=false;
      for(let i=0;i<rope.n;i++){
        rope.mesh.getMatrixAt(i,m);p.set(0,0,0).applyMatrix4(m);
        if(last&&p.distanceTo(last)>.001)linked=false;
        if(close(p.y,d.y+4.2)&&close(p.x,x+3.6*f.dz)&&close(p.z,y-3.6*f.dx))guide=true;
        last=new THREE.Vector3(1,0,0).applyMatrix4(m)
      }
      ok(linked&&guide,'rope runs continuously through the guide '+step)
    }
    const c={kind:'ferry',i:mid,j:mid+2},f=new t.Ferry3D(c);
    t.WM.crossings=[c,{...c,kind:'ford'}];
    const bounds={x:f.x,y:f.z,w:40,h:20};
    t.P.x=f.x+16;t.P.y=f.z;
    t.ROUTES.set(t.P,{v:t.WAYV,path:{ferry:c.j}});
    h.begin();h.ferries.draw(h,bounds);h.end();
    ok(h.decks.length===3&&h.ferries.routes[0].far,'draw one ferry for the player and skip the ford');
    t.ROUTES.delete(t.P);
    h.begin();f.show(h,0);h.end();
    const [a,b,d]=h.decks;
    ok(close(a.x+a.len,d.x)&&close(b.x-b.len,d.x+d.len),'one water tile still fits two landings and the raft');
    h.begin();h.ferries.draw(h,{x:-100,y:-100,w:1,h:1});h.end();
    ok(!h.decks.length&&[...h.groups.values()].every(g=>!g.mesh.visible),'no ferry instances left outside the camera')
  }finally{
    window.liftAt=old.lift;window.drawnWet=old.wet;t.WM.crossings=old.crossings;
    t.P.x=old.x;t.P.y=old.y;t.ROUTES.delete(t.P);
    if(old.route)t.ROUTES.set(t.P,old.route)
  }
});
