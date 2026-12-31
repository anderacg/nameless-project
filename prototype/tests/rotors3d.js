'use strict';
// A mill's moving parts in the 3D view (the owner, 2026-12-26: "Does windmill have animation?", then "Yes, mill and windmill"; a
// windmill stood there a bare tower, a watermill had no wheel): Rotor3D (gfx/rotors3d.js) lays a windmill's sails and a watermill's
// wheel as themselves from the model's ghost (engine/model.js: its sm), each a mesh of its own on its building's (buildings3d.js
// modelMesh), turned about its axle as the 2D map turns its picture (gfx/structures.js drawRotors).
Kit.suite(({ok,info})=>{
  const t=T,id=z=>z,flat=t.Round3D.flat,K=t.ROTORS3D,CULT=['vale','league','karn','ashgor','sylvan'];
  if(!window.THREE){const x=new XMLHttpRequest();x.open('GET',t.WORLD3D.lib,false);x.send();(0,eval)(x.responseText)}
  const T3=window.THREE,view={tex:im=>new T3.CanvasTexture(im),veiled:m=>m};
  const model=(type,culture,seed,o)=>t.PX.buildingModel(Object.assign({type,culture,seed,env:'grass'},o));
  // (a rotor's points about its hub: [along its plane's level way, along its axle, up])
  const about=R=>{const [ax,ay]=R.axle,u=[ay,-ax];return R.faces.flatMap(f=>f.P.map(flat)).map(([x,y,z])=>[x*u[0]+y*u[1],x*ax+y*ay,z])};
  // ---- every people's windmill has its sails and every watermill its wheel: one rotor, of its ghost's size, round its hub, its
  //      axle out of the building
  {const bad=[];let n=0;
   for(const culture of CULT)for(const [type,kind] of [['windmill','sails'],['watermill','wheel']])for(const seed of [1,2,3]){
     const m=model(type,culture,seed),F=m.px.F,G=F.filter(f=>f.ghost&&f.sm&&f.sm.k==='rotor'),L=t.Rotor3D.parts(m,F,id),R=L[0],tag=culture+' '+type+' '+seed;n++;
     if(L.length!==1||!G.length||R.kind!==kind||!R.faces.length){bad.push(tag+': '+L.length+' rotors');continue}
     const b=t.Round3D.box(G),r=Math.max(b.a,b.b),P=about(R),far=Math.max(...P.map(p=>Math.hypot(p[0],p[2]))),hub=flat(R.hub),
       W=F.filter(f=>!f.ghost&&f.cls==='wall'&&f.P&&f.P.length>2).flatMap(f=>f.P.map(flat)),mid=[0,1].map(i=>W.reduce((s,p)=>s+p[i],0)/W.length);
     if(far<r*.95||far>r*1.1)bad.push(tag+': reaches '+far.toFixed(1)+' of '+r);/* (a sail's far corner stands a little past its stock's end) */
     if(Math.hypot(hub[0]-b.x,hub[1]-b.y)>.01)bad.push(tag+': its hub is off its ghost\'s middle');
     if((hub[0]-mid[0])*R.axle[0]+(hub[1]-mid[1])*R.axle[1]<=0)bad.push(tag+': its axle points into the building');
     const mats=new Set(Object.values(G[0].sm.mats)),odd=R.faces.map(f=>f.mat).filter(q=>!mats.has(q));if(odd.length)bad.push(tag+': '+odd[0]+' is not of its plan\'s materials')}
   ok(!bad.length,n+' mills: each has its one rotor, as wide as its ghost, about its hub, its axle out of the building, in its plan\'s materials'+(bad.length?': '+bad.slice(0,6).join('; '):''))}
  // ---- sails: four stocks at 45 degrees unturned (as the 2D rotor's), cloth and laths leaning back from the wind
  {const m=model('windmill','vale',1),R=t.Rotor3D.parts(m,m.px.F,id)[0],P=about({axle:R.axle,faces:R.faces.filter(f=>f.mat==='timber')}),r=Math.max(...P.map(p=>Math.hypot(p[0],p[2]))),tips=P.filter(p=>Math.hypot(p[0],p[2])>r*.99),
     turns=new Set(tips.map(p=>Math.floor(((Math.atan2(p[2],p[0])*180/Math.PI+360)%360)/90))),off=Math.max(...tips.map(p=>{const a=((Math.atan2(p[2],p[0])*180/Math.PI+360)%90);return Math.abs(a-45)}));
   ok(turns.size===4&&off<6,'a windmill\'s four stocks stand at 45 degrees unturned ('+turns.size+' ways, '+off.toFixed(1)+' degrees off)');
   const cloth=R.faces.filter(f=>f.mat==='canvas'),back=Math.min(...cloth.flatMap(f=>f.P.map(flat)).map(([x,y])=>x*R.axle[0]+y*R.axle[1]));
   ok(cloth.length===4&&back<-.5&&R.faces.some(f=>f.mat==='plank')&&R.faces.some(f=>f.mat==='timber'),'each sail has its cloth, leaning back off the wind ('+back.toFixed(2)+' px), on laths and a stock');
   const e=t.Rotor3D.parts(model('windmill','sylvan',1),model('windmill','sylvan',1).px.F,id)[0];
   ok(e.faces.some(f=>f.mat==='bark')&&!e.faces.some(f=>f.mat==='timber'),'the elves\' sails are of their own wood (their plan\'s tint reaches its rotor)')}
  // ---- a wheel: two rims round, floats to its full radius, an axle into the mill; one at the ground stands in the race
  {const m=model('watermill','vale',2),G=m.px.F.filter(f=>f.ghost&&f.sm),b=t.Round3D.box(G),r=Math.max(b.a,b.b),R=t.Rotor3D.parts(m,m.px.F,id)[0],P=about(R),
     rim=P.filter(p=>Math.abs(Math.hypot(p[0],p[2])-r*K.wheel.out)<.01),sides=new Set(rim.map(p=>Math.round(Math.atan2(p[2],p[0])*100))),ends=new Set(rim.map(p=>Math.round(p[1]*100))),
     inn=Math.min(...P.map(p=>p[1])),low=Math.min(...R.faces.flatMap(f=>f.P).map(p=>p[2]+R.hub[2]));
   ok(sides.size===K.wheel.sides&&ends.size===4,'a mill wheel has two rims, '+sides.size+' sides round');
   ok(P.filter(p=>Math.abs(Math.hypot(p[0],p[2])-r)<.01).length>=K.wheel.floats*2&&inn<-Math.min(b.a,b.b)-K.wheel.shaft+.01,'its floats stand to its full radius and its axle runs into the mill ('+(-inn).toFixed(1)+' px)');
   ok(low<0&&low>-r*.3,'a wheel at the ground stands in the race ('+low.toFixed(2)+' px under it)')}
  // ---- the mesh: the rotor a mesh of its own on the building's, at its hub, turned about its axle by the clock and the seed; no
  //      shadow of its own; let go with its building; a picture taken of the building has none (the 2D map turns its own over it)
  {const m=model('windmill','vale',1),M=t.modelMesh(view,m,0,0,m.cell),L=M.userData.rotors||[],o=L[0],R=t.Rotor3D.parts(m,m.px.F,z=>z)[0],now=performance.now;
   ok(L.length===1&&o.parent===M&&o.isMesh&&!o.castShadow&&o.geometry.attributes.position.count>100,'a windmill\'s mesh carries its sails, a mesh of their own, not in the sun\'s kept map ('+(o&&o.geometry.attributes.position.count)+' points)');
   const D=t.PX.MODEL_CAMERA.depth;ok(o&&Math.abs(o.position.x-R.hub[0])<.01&&Math.abs(o.position.z-R.hub[1]/D)<.01&&o.position.y>m.cell*.2,'at its hub, up the tower ('+o.position.toArray().map(v=>v.toFixed(1))+')');
   try{const q=[];for(const ms of [0,1000,2500]){performance.now=()=>ms;o.onBeforeRender();q.push(o.quaternion.clone())}
     const ang=(a,b)=>2*Math.acos(Math.min(1,Math.abs(a.dot(b)))),w=t.PX.ROTORS.spin.sails*2*Math.PI,axis=new T3.Vector3(q[1].x,q[1].y,q[1].z).normalize();
     ok(Math.abs(ang(q[0],q[1])-w)<.01&&Math.abs(ang(q[1],q[2])-w*1.5)<.01,'it turns by the clock, PX.ROTORS.spin turns a second ('+ang(q[0],q[1]).toFixed(3)+' rad in one)');
     ok(Math.abs(Math.abs(axis.x*R.axle[0]+axis.z*R.axle[1])-1)<.01&&Math.abs(axis.y)<.01,'about its axle, level');
     performance.now=()=>0;o.onBeforeRender();const a0=o.quaternion.clone(),M2=t.modelMesh(view,model('windmill','vale',2),0,0,64),o2=M2.userData.rotors[0];o2.onBeforeRender();
     ok(ang(a0,o2.quaternion)>.05,'another seed\'s stands at another angle')}
   finally{performance.now=now}
   // (its shadow: a caster in the people's map while it stands in the scene and may show; drawn again as it turns; gone with it)
   {const T=T3,scene=new T.Scene(),cam=new T.OrthographicCamera(-200,200,200,-200,1,4000);cam.position.set(0,900,900);cam.lookAt(0,0,0);cam.updateMatrixWorld(true);cam.updateProjectionMatrix();const RS=new t.RotorShade({cam,flip:{value:1},veilU:{sunM:{value:new T.Matrix4()},sunMap:{value:null}}},scene);let see=true;RS.seen=()=>see;
    const off=RS.stands();scene.add(M);scene.updateMatrixWorld(true);const on=RS.stands(),s0=RS.sig;o.quaternion.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(R.axle[0],0,R.axle[1]),.3));RS.stands();const s1=RS.sig,G=on&&RS.shade({menA:{value:new T.Vector2(1,0)},tall:{value:.5}});
    ok(!off&&on&&s0!==s1&&G.children.length===1&&G.children[0].geometry===o.geometry&&G.children[0].material.uniforms.tall.value===1&&/sunLit\(vSun\)<\.5\)discard/.test(G.children[0].material.fragmentShader),'its shadow turns with it: a caster among the people\'s, drawn again as it turns, as long as it truly falls; none of what is out of the sun itself');
    M.position.x=9000;scene.updateMatrixWorld(true);ok(!RS.stands(),'none far out of the view');M.position.x=0;M.visible=false;ok(!RS.stands(),'nor of a mill not shown');M.visible=true;see=false;ok(!RS.stands(),'nor out of your sight');scene.remove(M)}
   let gone=0;o.geometry.dispose=()=>{gone++};t.dropMesh(M);ok(gone===1&&!t.Rotor3D.live.has(o),'let go with its building, its shadow too');
   const pic=t.modelMesh(Object.assign({dress:true},view),m,0,0,m.cell);ok(!(pic.userData.rotors||[]).length,'a picture taken of the building has no sails in it: the 2D map turns its own over it');
   const w=t.modelMesh(view,model('watermill','karn',1),0,0,32);ok((w.userData.rotors||[]).length===1,'a watermill\'s mesh carries its wheel');
   const h=t.modelMesh(view,model('cottage','vale',1),0,0,32);ok(!h.userData.rotors,'a house has none')}
});
