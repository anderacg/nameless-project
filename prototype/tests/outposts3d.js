'use strict';

Kit.suite(({ok})=>{
  const t=T;
  if(!window.THREE){
    const req=new XMLHttpRequest();req.open('GET',t.WORLD3D.lib,false);req.send();(0,eval)(req.responseText)
  }
  const view={scene:new THREE.Scene(),veiled:m=>m},batch=new t.Outposts3D(view);
  const bounds={x:0,y:0,w:200,h:200},cam=new THREE.OrthographicCamera(-50,50,50,-50,1,1000);
  const s=Object.assign(Object.create(t.Outpost.prototype),{type:'outpost',x:94,y:100,seed:3,owner:'vale',lv:1,seen:true});
  const count=k=>batch.groups.get(k)?.n||0,fences=()=>t.OUTPOST.foot.yard.fence.runs.filter(([a,b])=>count('fence:'+(b-a))).length;
  const draw=b=>{
    const ents=[];batch.begin(bounds,b);s.draw(ents,bounds,200,batch);batch.end();
    return ents.length
  };
  const old=window.liftAt;
  try{
    window.liftAt=()=>0;
    const pics=t.OUTPOST_PICS.size;
    ok(!draw()&&count('standard')===1&&count('device:vale')===1&&!fences(),'the claim post stands alone without a second sprite');
    s.lv=2;draw();
    ok(count('timber:16')===1&&count('ladder:16')===1&&count('rail:timber:sidegap')===1,'the watch platform opens onto its ladder');
    ok(t.OutpostTower.top(s,3)===16&&t.OutpostTower.top(s,2)<10,'its deck stands near two men high in the 3D view (a man about 9 px): he walks under it and climbs to it');
    ok(count('shelter')===1&&count('gate')===1&&fences()===2,'a watch post is a fenced yard: a guard hut, a gate, a palisade');
    // (the owner, 2026-12-27, of a hut its own guards stood taller than: "Make sure structure building is in correct proportion")
    {
      const man=16.4*t.WORLD_BATTLE.sprite/t.WORLD_BATTLE.scale,Y=t.OUTPOST.foot.yard,size=k=>{const g=batch.groups.get(k).geo;g.computeBoundingBox();return g.boundingBox};
      const hut=size('shelter'),pale=size('fence:'+(Y.fence.runs[0][1]-Y.fence.runs[0][0])),b=s.footing()[1],west=b.x+b.w/2+Y.shelter.x-Y.shelter.w/2;
      ok(hut.max.y>man*1.7&&Y.shelter.w>man*1.4&&Y.shelter.d>man*1.2&&hut.max.x-hut.min.x>=Y.shelter.w,'its hut is a house to its guards: '+hut.max.y.toFixed(1)+' high, a man '+man.toFixed(1));
      ok(pale.max.y>man*.8&&pale.max.y<man*1.25,'its palisade stands to a man\'s head ('+pale.max.y.toFixed(1)+')');
      ok(west>=s.x+t.OUTPOST_PLACE.body[0]*t.TILE-t.TILE/2&&Y.shelter.x+Y.shelter.w/2<-b.w/2,'its hut stands clear of its tower, on the tiles kept free for the post')
    }
    {
      const was=[t.WORLD3D.on,t.World3D.state],G=t.OUTPOST.foot.yard.gate,tb=s.towerBox(),X=tb.x+tb.w/2,Z=tb.y+tb.h/2;
      try{
        t.WORLD3D.on=true;t.World3D.state='lost';
        const row=s.yardBoxes().filter(b=>Math.abs(b.y+b.h/2-(Z+G.z))<.01);
        ok(row.length===2&&row.every(b=>b.x+b.w<=X-G.half+G.post+.01||b.x>=X+G.half-G.post-.01),'its gate stands open between two blocked stretches of fence');
        s.broken=true;
        ok(!s.yardBoxes().some(b=>Math.abs(b.y+b.h/2-(Z+G.z))<.01),'a broken post has lost its gate');
        s.broken=false
      }finally{t.WORLD3D.on=was[0];t.World3D.state=was[1]}
    }
    for(const [realm,look] of [['horde','ashgor'],['sylvan','sylvan']]){
      s.owner=realm;draw();
      ok(count('gate:::'+look)===1&&count('shelter:::'+look)===1&&count('timber:16::'+look)===1&&!count('gate'),'a post of '+realm+' is dressed '+look)
    }
    s.owner='vale';draw();
    s.lv=3;draw();
    ok(count('stone:19')===1&&count('shelter')===1&&fences()===2&&!count('ladder:16'),'a stone post has a guard hut and a palisade');
    ok(t.OUTPOST_PICS.size===pics,'visible models use the footprints without making 2D pictures');
    const f=s.footing()[1],X=f.x+f.w/2,Z=f.y+f.h/2;
    for(const side of [0,1,2,3]){
      const w={s,ladder:side,z:19};
      draw({world:{scale:6},terrain:{towers:[w]}});
      const m=new THREE.Matrix4();batch.groups.get('ladder:9.5').mesh.getMatrixAt(0,m);
      const v=new THREE.Vector3().setFromMatrixPosition(m),out=new THREE.Vector3(0,0,1).transformDirection(m);
      const axis=new THREE.Vector3([1,0,-1,0][side],0,[0,1,0,-1][side]);
      ok(batch.ladders.has(w)&&v.sub(new THREE.Vector3(X,0,Z)).dot(axis)>5&&out.dot(axis)>.99&&
        count('rail:stone:'+(side%2?'side':'end')+'gap')===1,'a single open parapet and ladder facing battle side '+side);
      cam.position.set(axis.x*68,74,axis.z*68);cam.lookAt(0,0,0);
      const dir=cam.getWorldDirection(new THREE.Vector3()),hit=(x,y,z)=>{
        const q=new THREE.Vector3(x,y,z).addScaledVector(dir,-y/dir.y);
        return batch.hit(s,q.x,q.z,cam)
      };
      ok(hit(X,9,Z)&&hit(s.x,14,s.y+5)&&hit(X-16,6,Z-1)&&!hit(10,0,10),'pick deck, standard and hut at quarter turn '+side)
    }
    s.broken=true;s.owner='bandits';draw();
    ok(!batch.ladders.size&&!count('ladder:9.5')&&count('stone:19:broken')===1&&count('device:skull')===1&&!count('device:vale')&&!count('gate'),'capture removes the platform and the gate and replaces the device');
    s.lv=2;s.owner=null;draw();
    ok(count('timber:16:broken')===1&&count('cloth:rag')===1&&!count('device:skull'),'vacant ruins have a broken timber tower and short rag');
    s.broken=false;draw();
    ok(count('timber:16')===1&&!count('timber:16:broken'),'mending restores the platform');
    ok([...batch.groups.values()].every(g=>g.geo.attributes.position.array.every(Number.isFinite)&&Number.isFinite(g.mesh.boundingSphere.radius)),'all model coordinates and bounds finite');
    batch.begin(bounds);batch.place(s);batch.place({...s,x:600});batch.place(s);batch.end();
    ok(count('standard')===2&&count('timber:16')===2,'posts share geometry and skip distant sites');
    batch.begin(bounds);batch.end();
    ok(!batch.visible.size&&[...batch.groups.values()].every(g=>!g.mesh.visible),'no stale models when the camera moves away')
  }finally{window.liftAt=old}
});
