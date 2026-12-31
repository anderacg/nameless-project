'use strict';
// What still has something on it, in the 3D view (the owner, 2026-12-31: "3d model loot effects not work, make the lootable corpse,
// carcass highlighted and have a light pointing up"; gfx/loot3d.js): a gold edge round its model and a shaft of light up from it,
// only while there is something to take; shared out where many lie near, never more than the most.
Kit.suite(({ok,info})=>{
  const t=T,L=t.LOOT_LIGHT,R=t.LOOT_RIM,near=(a,b,e=1e-5)=>Math.abs(a-b)<e;
  if(!window.THREE){const x=new XMLHttpRequest();x.open('GET',t.WORLD3D.lib,false);x.send();(0,eval)(x.responseText)}
  const T3=window.THREE,scene=new T3.Scene(),cam=new T3.OrthographicCamera(-100,100,100,-100,1,4000),V={scene,cam,cv:{height:400},r:{capabilities:{vertexTextures:true}},rise:.8,flip:{value:1},veiled:m=>m};
  cam.position.set(0,400,400);cam.lookAt(0,0,0);cam.updateMatrixWorld(true);const still=window.reducedMotion;
  // ---- its light: comes up, stays while it is marked, dies away once it is not
  try{
    window.reducedMotion=()=>true;
    const K=new t.LootLight3D(V),A={},run=(o,n,from,dark=0)=>{for(let i=0;i<n;i++){K.begin();for(const [k,x] of o)K.mark(k,x,0,0,9);K.sync(dark,from+i*.1)}},a=i=>K.look.getX(i*8);
    K.begin();K.sync(0,1);ok(!K.mesh,'nothing is made while nothing lies there');
    run([[A,0]],1,2);const first=a(0);run([[A,0]],12,2.1);const full=a(0);
    ok(K.n===1&&first<full*.6&&near(full,L.strong[0])&&K.mesh.visible&&K.mesh.geometry.drawRange.count===12,'its shaft and its glow come up over '+L.fade+' s ('+first.toFixed(2)+' to '+full.toFixed(2)+')');
    run([],2,3.3);const less=a(0);run([],12,3.5);ok(less<full&&less>0&&K.n===0&&!K.mesh.visible&&!K.up.size,'taken: it dies away, then is gone and forgotten');
    run([[A,0]],12,6,1);ok(near(a(0),L.strong[1])&&L.strong[1]<L.strong[0],'softer at night, where the dark shows it better');
    // (many near: each less, so the bodies are still seen; far apart, each whole)
    const B=[{},{},{}];run([],12,8);run(B.map((o,i)=>[o,i*4]),12,10);ok(K.n===3&&[0,1,2].every(i=>near(a(i),L.strong[0]/(1+L.crowd[1]*2))),'three together share it ('+a(0).toFixed(2)+' each)');
    run([],12,12);run(B.map((o,i)=>[o,i*200]),12,14);ok([0,1,2].every(i=>near(a(i),L.strong[0])),'three far apart: each whole');
    run([],12,16);const many=Array.from({length:L.most+30},()=>({}));run(many.map((o,i)=>[o,i*50]),3,19);ok(K.n===L.most,'never more than '+L.most);
    ok(K.mesh.material.blending===T3.AdditiveBlending&&K.mesh.material.depthTest&&!K.mesh.material.depthWrite,'light: added to what is there, cut by what stands before it');
    L.on=false;ok(K.mark({},0,0,0,9)===false,'LOOT_LIGHT.on false: the plain glow instead');
  }finally{L.on=true;window.reducedMotion=still}
  // ---- its edge: the men's records with something on them, no one else's
  {const M=new t.Units3D(V,scene,null,()=>0,cam),Q=t.WORLD3D.units,kept={...Q},S=t.UNIT_AT.size,was=t.ctx,now=t.World3D.now;Q.on=true;Q.make=1e3;Q.cards=0;
   const who={type:'bandit',team:1,v:0,id:3},wild={type:t.wildTroop('deer'),team:1,v:0,id:4},lie=(w,x,loot)=>{t.World3D.now={footX:x,up:0,footZ:0,back:0,e:{}};return M.lain({x,y:0,day:t.G.day},w,'fresh',loot)};
   try{
     M.begin(1);const put=lie(who,0,true)&&lie(who,20,false)&&lie(wild,40,true);M.end();const o=i=>M.data[i*S+13];
     ok(put&&M.n===3&&o(0)===3&&o(1)!==3&&o(2)===3&&!M.spoil,'a man and a carcass with something on them are marked, one picked clean is not');
     ok(M.rim.n===2&&M.rim.mesh.visible&&M.rim.geo.instanceCount===6&&M.rim.data[0]===0&&M.rim.data[S]===40,'each of the two edged in gold, drawn before the models');
     ok(M.rim.mesh.renderOrder<M.mesh.renderOrder&&!M.rim.mesh.material.depthWrite,'the body itself covers all of it but the edge');
     M.begin(1);lie(who,0,false);M.end();ok(M.rim.n===0&&!M.rim.mesh.visible,'picked clean: its edge gone at once');
     const lv=t.World3D.pace.lv;try{for(const [k,n] of [[0,R.most],[1,R.slow]]){t.World3D.pace.lv=k;M.begin(1);for(let i=0;i<R.most+6;i++)lie(who,i*3,true);M.end();ok(M.rim.n===n,'at most '+n+' edged'+(k?' once the pace has stepped down':''))}}finally{t.World3D.pace.lv=lv}
   }catch(e){ok(false,'the edge: '+e.message+' '+(e.stack||'').split('\n')[1])}finally{Object.assign(Q,kept);t.World3D.now=now}}
  // ---- a heap of spoils: sacks and a roll, not the bag's picture stood up
  {const D=new t.Roadside3D(V),keys=[],add=D.add;D.add=(k,...a)=>{keys.push(k.split(':')[0]);return add.call(D,k,...a)};let bad='';try{D.begin?.();D.spoils(10,0,10)}catch(e){bad=e.message}
   ok(!bad&&keys.filter(k=>k==='sack').length===2&&keys.includes('bedroll'),'spoils lie as two sacks and a roll'+(bad?' ('+bad+')':''))}
  // ---- the last kill's motes on their way to your hero as the fight ends: where the 3D camera shows them, not where the flat map would
  {const W3=t.World3D,W=t.WorldCombat,keep=[W3.live,W3.scr,W3.high],p={x:t.P.x+30,y:t.P.y+20},flat=W.glowAt(p,8);
   try{W3.live=()=>true;W3.scr=(x,y)=>({x:x*2,y:y*3});W3.high=u=>u/2;const q=W.glowAt(p,8);ok(near(q.x,p.x*2)&&near(q.y,(p.y-t.liftAt(p.x,p.y))*3-4),'the last kill\'s glints follow the 3D camera')}finally{[W3.live,W3.scr,W3.high]=keep}
   ok(near(flat.x,p.x-t.G.cam.x)&&near(flat.y,p.y-t.liftAt(p.x,p.y)-8-t.G.cam.y),'on the flat map as before')}
  // ---- in the 2D view as it was: the glow drawn, nothing asked of the 3D view
  {const c=t.asCarcass({cc:1,x:50,y:50,type:'bandit',items:[{k:'good',id:'meat',n:1}],day:t.G.day}),e=[],glow=window.lootGlow;let n=0;window.lootGlow=()=>n++;
   try{t.BodyRot.ents(e,c,{x:0,y:0},c.day,(g,p)=>c.paint(g,p),false,1,true,9,c.lying());for(const x of e)x.f();ok(n===1&&t.World3D.lootAt(c,9)===false,'the 2D view keeps its glow')}finally{window.lootGlow=glow}}
  info('LOOT_LIGHT '+JSON.stringify(L)+' LOOT_RIM '+JSON.stringify(R));
});
