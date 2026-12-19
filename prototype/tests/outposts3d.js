'use strict';

Kit.suite(({ok})=>{
  const t=T;
  if(!window.THREE){
    const req=new XMLHttpRequest();req.open('GET',t.WORLD3D.lib,false);req.send();(0,eval)(req.responseText)
  }
  const view={scene:new THREE.Scene(),veiled:m=>m},batch=new t.Outposts3D(view);
  const bounds={x:0,y:0,w:200,h:200},cam=new THREE.OrthographicCamera(-50,50,50,-50,1,1000);
  const s=Object.assign(Object.create(t.Outpost.prototype),{type:'outpost',x:94,y:100,seed:3,owner:'vale',lv:1,seen:true});
  const count=k=>batch.groups.get(k)?.n||0;
  const draw=b=>{
    const ents=[];batch.begin(bounds,b);s.draw(ents,bounds,200,batch);batch.end();
    return ents.length
  };
  const old=window.liftAt;
  try{
    window.liftAt=()=>0;
    const pics=t.OUTPOST_PICS.size;
    ok(!draw()&&count('standard')===1&&count('device:vale')===1&&!count('fence'),'the claim post stands alone without a second sprite');
    s.lv=2;draw();
    ok(count('timber:8.5')===1&&count('ladder:8.5')===1&&count('rail:timber:sidegap')===1,'the watch platform opens onto its ladder');
    s.lv=3;draw();
    ok(count('stone:9.5')===1&&count('shelter')===1&&count('fence')===2&&!count('ladder:8.5'),'a stone post has a guard hut and a palisade');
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
    ok(!batch.ladders.size&&!count('ladder:9.5')&&count('stone:9.5:broken')===1&&count('device:skull')===1&&!count('device:vale'),'capture removes the platform and replaces the device');
    s.lv=2;s.owner=null;draw();
    ok(count('timber:8.5:broken')===1&&count('cloth:rag')===1&&!count('device:skull'),'vacant ruins have a broken timber tower and short rag');
    s.broken=false;draw();
    ok(count('timber:8.5')===1&&!count('timber:8.5:broken'),'mending restores the platform');
    ok([...batch.groups.values()].every(g=>g.geo.attributes.position.array.every(Number.isFinite)&&Number.isFinite(g.mesh.boundingSphere.radius)),'all model coordinates and bounds finite');
    batch.begin(bounds);batch.place(s);batch.place({...s,x:600});batch.place(s);batch.end();
    ok(count('standard')===2&&count('timber:8.5')===2,'posts share geometry and skip distant sites');
    batch.begin(bounds);batch.end();
    ok(!batch.visible.size&&[...batch.groups.values()].every(g=>!g.mesh.visible),'no stale models when the camera moves away')
  }finally{window.liftAt=old}
});
