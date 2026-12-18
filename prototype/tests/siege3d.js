'use strict';

Kit.suite(({ok})=>{
  const t=T,L=t.BattleLab,V=t.World3D;
  if(!window.THREE){
    const req=new XMLHttpRequest();req.open('GET',t.WORLD3D.lib,false);req.send();(0,eval)(req.responseText)
  }
  const flags=[t.TOWN_WALL,t.TERRAIN,t.FIELD_SIZES],keep=flags.map(f=>f.on);
  for(const f of flags)f.on=true;
  Kit.begin('soldier',1);Kit.clear();Kit.world();t.Router.holdings();
  t.G.quietEvents=true;t.G.mode='world';t.G.modal=false;t.hidePanel();
  const view={scene:new THREE.Scene(),veiled:m=>m,tex:()=>null},s=new t.Siege3D(view);
  const n=k=>s.groups.get(k)?.n||0,mat=k=>{const m=new THREE.Matrix4();s.groups.get(k).mesh.getMatrixAt(0,m);return m};
  const close=(a,b)=>Math.abs(a-b)<.002;
  const draw=fn=>{s.begin();fn();s.end()};
  const old={place:t.CampSite.place,laying:V.laying,siege:V.siege};
  try{
    const camp={days:1},town={x:500,y:510};
    let scans=0;
    t.CampSite.place=()=>{scans++;return Array.from({length:5},(_,i)=>({x:300+i*35,y:200}))};
    for(const [days,ladders,ram,count] of [[1,0,0,0],[2,2,0,0],[4,2,1,0],[6,2,1,1],[9,2,1,2],[12,2,1,3]]){
      camp.days=days;draw(()=>s.camp(camp,town,300,300));
      ok(n('ladder')===ladders&&n('ram')===ram&&n('frame')===count,'siege camp on day '+days)
    }
    ok(scans===1,'one camp layout as the equipment is built');
    t.CampSite.place=old.place;
    const pic=t.CampArt.army(0,6,'grass','#805642'),stood=new t.Stood3D(view);
    stood.begin();stood.put(pic,3,5,1,8,1,.4);
    const tent=stood.list[0]?.mesh;
    ok(tent&&close(tent.scale.y,.4)&&tent.position.y===8,'partly raised canvas stays on the ground');
    stood.begin();stood.put(pic,3,5,1,8);
    ok(tent&&tent.scale.y===1&&stood.list.length===1,'full tent reuses the same mesh at normal height');
    draw(()=>s.roll(40,30,1,'#6a5a44'));
    ok(n('roll:6a5a44')===1,'strapped bedroll');
    const preset=L.builtins().find(p=>p.config.type.kind==='siege');
    L.start({...preset.config,deploy:false,paused:true,ai:true});
    const w=t.B.works,e=w.engines[0],k=w.k/w.a.scale,at=w.a.world(e);
    const fight=(time,motion=true)=>draw(()=>s.fight(w,time,motion));
    fight(0);
    ok(s.battle===w&&w.a===t.B.world&&n('frame')===1&&n('shed')===1&&n('ram')===1,'live siege rig for the battle lab castle');
    ok(n('mantlet')===w.mantlets.length&&n('ladder')===w.lad.length,'defences follow live counts');
    const m=mat('frame');
    ok(close(m.elements[12],at.x)&&close(m.elements[14],at.y),'engine anchored at its battle position');
    const gate=w.ramGate();
    gate.ramT=.1;fight(.2);
    const hit=mat('ram');fight(.2);
    ok(hit.equals(mat('ram')),'paused battle holds the same ram pose');
    fight(.2,false);
    ok(!hit.equals(mat('ram')),'reduced motion stops the swing');
    const ladder=w.lad[0];
    if(ladder){
      const top=new THREE.Vector3(0,32,0).applyMatrix4(mat('ladder')),q=w.a.world(ladder);
      ok(close(top.x,q.x)&&close(top.z,q.y),'ladder reaches its own wall edge');
      ladder.up=false;ladder.tilt=.12;fight(.21);
      ok(Math.abs(mat('ladder').elements[5])<.001,'thrown ladder lies flat');
      const keep=w.K[ladder.i];w.K[ladder.i]=0;fight(.22);
      ok(n('ladder')===w.lad.length-1,'collapsed section loses its ladder');
      w.K[ladder.i]=keep;ladder.up=true
    }
    const target=w.mark(),shot={fx:e.x+10,fy:e.y-34,tx:target.x,ty:target.y,sec:target,t:0,T:t.SIEGE_ENGINE.flight};
    w.shots.push(shot);e.shotT=1;fight(1);
    const rest=mat('arm'),stones=n('stone'),start=mat('stone');
    shot.t=.3;fight(1.3);
    ok(!rest.equals(mat('arm'))&&n('stone')===stones,'arm lifts and releases one stone');
    shot.t=.9;fight(1.9);
    const live=s.groups.get('stone'),positions=[];
    for(let i=0;i<live.n;i++){const m=new THREE.Matrix4();live.mesh.getMatrixAt(i,m);positions.push(m.elements[13])}
    ok(Math.max(...positions)>start.elements[13]+10*k,'flight clears the throwing arm');
    w.shots.pop();e.hp=0;fight(4);
    ok(n('smashed')===1&&!n('frame')&&!n('arm'),'destroyed trebuchet has no moving parts');
    const art=t.RingFightArt,calls=[],saved={};
    try{
      for(const key of ['bars','posts','slits','flag','ram','ladders','mantlet','trebuchet','stones']){
        saved[key]=art[key];art[key]=()=>calls.push(key)
      }
      V.siege=s;V.laying=true;art.draw(w);
      ok(calls.join()==='posts,slits,flag','keep indicators without drawing flat machines twice');
      calls.length=0;V.laying=false;art.draw(w);
      ok(calls.includes('trebuchet')&&calls.includes('ram')&&calls.includes('stones'),'2D painter still draws siege equipment')
    }finally{Object.assign(art,saved)}
    draw(()=>{});
    ok(!s.battle&&[...s.groups.values()].every(g=>!g.mesh.visible&&g.geo.attributes.position.array.every(Number.isFinite)),'finite models cleared after the battle')
  }finally{
    V.siege=old.siege;V.laying=old.laying;t.CampSite.place=old.place;
    if(L.session)L.exit();
    flags.forEach((f,i)=>f.on=keep[i])
  }
});
