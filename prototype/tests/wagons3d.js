'use strict';

Kit.suite(({ok})=>{
  const t=T,W=t.World3D;
  if(!window.THREE){
    const req=new XMLHttpRequest();req.open('GET',t.WORLD3D.lib,false);req.send();(0,eval)(req.responseText)
  }
  const view={scene:new THREE.Scene(),veiled:m=>m},w=new t.Wagons3D(view),h=new t.Harbor3D(view);
  const count=k=>w.groups.get(k)?.n||0,close=(a,b)=>Math.abs(a-b)<.001;
  const matrix=(key,i=0)=>{const m=new THREE.Matrix4();w.groups.get(key).mesh.getMatrixAt(i,m);return m};
  const old={lift:window.liftAt,stand:window.stand3,now:W.now,wagons:W.wagons,harbor:W.harbor,on:t.WORLD_BATTLE.on,n:t.BANNERQ.length};
  const cam=new THREE.OrthographicCamera(-50,50,50,-50,1,1000);
  const c=t.asParty({cv:true,x:42,y:44,goods:{ale:8,grain:7,cloth:3},guards:1,dir:1,fac:'vale'});
  const saved=JSON.stringify(c),k=t.cvK();
  try{
    window.liftAt=()=>0;window.stand3=()=>[0,0,0];
    W.wagons=w;W.harbor=h;W.now={up:0};t.WORLD_BATTLE.on=false;
    const ents=[];c.inView=()=>true;
    c.draw(ents,{x:0,y:0},0);
    w.begin();ents[0].f();w.end();
    ok(count('cart')===1&&count('cover')===1&&count('wheels')===1,'party draws a covered cart and axle');
    ok(count('team')===1&&count('hoof')===4&&count('boot')===2,'one ox and one drover');
    ok(count('barrel')===1&&count('sack')===1&&!count('crate'),'the two largest loads show at the back');
    ok(t.BANNERQ.at(-1).o===c&&JSON.stringify(c)===saved,'banner kept and saved fields unchanged');
    const root=w.visible.get(c),axle=matrix('wheels'),cover=w.groups.get('cover');
    ok(close(axle.elements[12],c.x-18.5*k)&&close(axle.elements[13],5.5*k),'wheel on the road at march scale');
    for(const a of [0,1.4,3.1,4.3]){
      cam.position.set(60*Math.sin(a),74,60*Math.cos(a));cam.lookAt(0,0,0);
      const dir=cam.getWorldDirection(new THREE.Vector3());
      const hit=(x,y,z)=>{
        const p=new THREE.Vector3(x,y,z).applyMatrix4(root);
        p.addScaledVector(dir,-p.y/dir.y);
        return w.hit(c,p.x,p.z,cam)
      };
      ok(hit(0,21,0)&&hit(27,8,0)&&hit(42,10,2)&&!hit(90,0,90),'pick canopy, ox and driver at yaw '+a)
    }
    const other={x:52,y:60,goods:{timber:12,tools:9},dir:-1};
    t.CARAVAN_HEAD.set(other,[0,1]);t.WALKED.set(c,5.5*k*Math.PI/2);
    w.begin();w.caravan(c,'#e07a48',h);w.caravan(other,'#6b9cf0',h);w.end();
    ok(count('logs')===1&&count('crate')===1,'timber bundles and tool crates');
    ok(count('cover')===2&&w.groups.get('cover')===cover&&cover.mesh.instanceColor.getX(0)!==cover.mesh.instanceColor.getX(1),'two factions share one cover mesh with distinct tints');
    ok(close(matrix('wheels').elements[0],0)&&close(matrix('wheels').elements[1],-k),'quarter circumference rolls a quarter turn');
    ok(close(matrix('team',1).elements[2],k),'southbound team follows recorded heading');
    other.x+=4;other.goods={grain:0};
    w.begin();w.caravan(other,'#6b9cf0',h);w.end();
    ok(close(matrix('team').elements[0],k)&&!w.visible.has(c),'team turns with movement and unseen rigs leave picking');
    ok(!['sack','barrel','crate','logs'].some(count),'an empty return wagon has no cargo');
    window.stand3=x=>[2,x/10,-1];
    w.place(30,25,0,h,false);
    ok(close(w.root.elements[12],32-18.5*k)&&close(w.root.elements[14],24)&&w.root.elements[1]>0,'axle and team follow the bridge offset and grade');
    window.stand3=()=>[0,0,0];
    for(const [kind,key] of [['oldcart','abandoned'],['cart','cart'],['wreck','wreck']]){
      const e={x:5,y:0,dir:1,seed:1,D:{scene:()=>[[kind,'',0,0]]}},list=[];
      t.ENC_SCENE.draw(e,list,{x:0,y:0});
      w.begin();list[0].f();w.end();
      ok(count(key)===1&&count('team')===Number(kind==='cart')&&count('cover')===Number(kind!=='wreck'),'road encounter '+kind)
    }
    w.begin();w.end();
    ok([...w.groups.values()].every(g=>!g.mesh.visible&&g.geo.attributes.position.array.every(Number.isFinite)),'all geometry finite and unused batches hidden')
  }finally{
    window.liftAt=old.lift;window.stand3=old.stand;W.now=old.now;W.wagons=old.wagons;W.harbor=old.harbor;
    t.BANNERQ.length=old.n;t.WORLD_BATTLE.on=old.on
  }
});
