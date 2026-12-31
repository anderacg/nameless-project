'use strict';
// The sun in the 3D view (the owner, 2026-12-31: "Make sure the shadow is cast correctly. Why mills shadow show when the sun is on
// the right? ... And also add lightbeam or sun rays?"): shadows fall away from the side the dial has the sun on, nobody and no mill
// wheel lays a second dark shadow inside a building's own, and SunRays3D (gfx/sunrays3d.js) shows the sun's shafts and glow by day in
// clear weather only, over ground you see only, with the setting and the shadows on.
Kit.suite(({ok,info})=>{
  const t=T,R=t.SUN_RAYS,K=t.SunRays3D,L=t.WORLD3D.light,S=t.WORLD3D.shade.men,id=t.WEATHER_KINDS,mix=o=>id.map(k=>o[k]||0),clear=mix({clear:1});
  if(!window.THREE){const x=new XMLHttpRequest();x.open('GET',t.WORLD3D.lib,false);x.send();(0,eval)(x.responseText)}
  const T3=window.THREE,at=f=>t.skyAt(f,0),near=(a,b)=>Math.abs(a-b)<1e-6;
  // ---- the sun by the hour: in the east (the dial's right) in the morning, in the west (its left) in the evening, up all day
  {const m=at(.05),n=at(.25),e=at(.45);ok(m.day&&m.way[0]>.5&&e.day&&e.way[0]<-.5&&Math.abs(n.way[0])<.05&&[m,n,e].every(k=>k.way[1]>0),'the sun stands east in the morning, west in the evening: shadows fall west, then east ('+[m,n,e].map(k=>k.way[0].toFixed(2)).join(', ')+')');
   ok(n.up>m.up&&n.up>e.up,'highest at noon')}
  // ---- how strong its rays are: at the day's ends most, at noon least, by weather, none at night
  {const p=(f,w=clear)=>K.power(at(f),w),day=[.03,.1,.17,.25];
   ok(day.every((f,i)=>!i||p(f)<=p(day[i-1])+1e-9||i===1)&&p(.05)>.6&&near(p(.25),R.noon*Math.min(1,at(.25).I/L.hour.sun)),'strong morning and evening, a third at noon ('+[.05,.15,.25,.35,.45].map(f=>p(f).toFixed(2)).join(' ')+')');
   ok(p(.75)===0&&K.power(null,clear)===0,'none at night');
   ok(['cloudy','rain','storm','snow','blizzard','sandstorm'].filter(w=>id.includes(w)).every(w=>p(.05,mix({[w]:1}))===0)&&p(.05,mix({fog:1}))>0&&p(.05,mix({fog:1}))<p(.05)&&near(p(.05,mix({clear:.5,rain:.5})),p(.05)/2),'none under cloud, rain or snow, some in mist; a half-cleared sky half of it')}
  // ---- where they stand: the same cells every time, some with none, inside their cell, thin
  {const L=[];let none=0;for(let z=-20;z<20;z++)for(let x=-20;x<20;x++){const a=K.cell(x,z),b=K.cell(x,z);if(JSON.stringify(a)!==JSON.stringify(b))L.push('moves');if(!a){none++;continue}if(a.x<x*R.cell||a.x>(x+1)*R.cell||a.z<z*R.cell||a.z>(z+1)*R.cell||a.w<R.wide[0]||a.w>R.wide[1])L.push('out')}
   ok(!L.length&&Math.abs(1-none/1600-R.take)<.06,'a shaft a cell of the ground, the same ones always, '+Math.round(100-none/16)+'% of the cells')}
  // ---- a frame of them: made once, no more than the most, come up slowly over ground you see, gone with the setting, the shadows, the pace
  {const scene=new T3.Scene(),cam=new T3.OrthographicCamera(-200,200,200,-200,1,4000);cam.position.set(0,900,900);cam.lookAt(0,0,0);cam.updateMatrixWorld(true);
   const V={scene,cam,sun:{color:new T3.Color(1,.8,.5)},veilU:{sunM:{value:new T3.Matrix4()},sunMap:{value:null},sunN:{value:512}}},r=new K(V),b={x:0,y:0,w:900,h:900},k=at(.05),A=t.ARMY_SIGHT,see=A.at,shade=t.World3D.shadows,get=t.World3D.pace.get,draw=(n=1,from=1)=>{for(let i=0;i<n;i++)r.sync(b,k,clear,from+i*.1)};let sight=()=>true,sh=true,pace=true;
   try{A.at=()=>({sees:(x,y)=>sight(x,y)});t.World3D.shadows=()=>sh;t.World3D.pace.get=q=>q==='rays'?pace:get.call(t.World3D.pace,q);t.prefSet('rays3d',true);
    draw(1);const first=Math.max(...r.look.array.filter((v,i)=>i%2)),mesh=r.mesh;draw(40,2);const full=Math.max(...r.look.array.filter((v,i)=>i%2));
    ok(r.mesh===mesh&&r.n>0&&r.n<=R.most&&r.mesh.geometry.drawRange.count===r.n*6&&r.mesh.visible&&r.glow.visible,'one mesh, at most '+R.most+' shafts ('+r.n+')');
    ok(first<full*.5&&full<=R.strong+1e-6,'they come up slowly, never a blink ('+first.toFixed(3)+' to '+full.toFixed(3)+')');
    const w=r.U.way.value,s=r.U.side.value,f=new T3.Vector3(0,-1,-1).normalize();ok(w.x>.5&&w.y>0&&Math.abs(w.dot(s))<1e-6&&Math.abs(s.dot(f))<1e-6,'they lean the way the sun shines, turned to the camera');
    ok(r.G.to.value.x>.9,'the glow from the side of the view the sun is on');
    sight=()=>false;draw(40,10);ok(r.n===0&&!r.mesh.visible,'none over the fog');
    // (a shaft whose foot you see but whose top is drawn over the fog: none)
    sight=x=>x<300;draw(40,20);let far=0;for(let i=0;i<r.n;i++)far=Math.max(far,r.foot.getX(i*4));ok(r.n>0&&far<300-R.long*.4,'nor one that would shine over the fog ('+Math.round(far)+' of 300 px)');
    sight=()=>true;draw(40,30);for(const [n,on,off] of [['Settings: Sun rays off',()=>t.prefSet('rays3d',true),()=>t.prefSet('rays3d',false)],['Shadows off',()=>sh=true,()=>sh=false],['a slow phone\'s step',()=>pace=true,()=>pace=false]]){off();draw(1,40);const h=!r.mesh.visible&&!r.glow.visible&&r.n===0;on();draw(3,41);ok(h&&r.mesh.visible,n+': none; back with it')}
    // (the shader: each px of a shaft read in the sun's map over its width, the glow a multiply, so black stays black)
    ok(/sunLit\(vSun-vS\)/.test(mesh.material.fragmentShader)&&mesh.material.depthTest&&!mesh.material.depthWrite&&r.glow.material.blendSrc===T3.DstColorFactor&&r.glow.material.blendDst===T3.OneFactor,'cut by what stands in the sun\'s way; the glow lights only what is there')
   }finally{A.at=see;t.World3D.shadows=shade;t.World3D.pace.get=get;t.prefSet('rays3d',t.PREFS.rays3d.def)}}
  // ---- one shade, not two: people's shadows out of the sun keep only a little; a rotor's part out of it lays none
  {const P=t.WORLD3D.pace,U=(m,s)=>{m.onBeforeCompile(s);return s.fragmentShader};ok(S.shaded>0&&S.shaded<.5&&P.base.rays&&!P.steps.every(s=>s.rays!==false),'people\'s shadows in a building\'s own: '+S.shaded+' of their dark; a slow phone drops the rays');
   const V={veilU:{sunM:{value:new T3.Matrix4()},sunMap:{value:null}},flip:{value:1}},m=t.View3D.menMat(false,V.flip,{},{pars:'',main:'',fpars:'/*f*/',cut:'/*c*/',U:{}});ok(/\/\*f\*\//.test(m.fragmentShader)&&/main\(\)\{\/\*c\*\//.test(m.fragmentShader),'a caster may say what of it lays none');
   const src=String(t.RotorShade);ok(/cut:'if\(sunLit\(vSun\)<\.5\)discard;'/.test(src)&&/sunMap:this\.V\.veilU\.sunMap/.test(src),'a mill\'s wheel on its far side lays none: read in the sun\'s map')}
  info('SUN_RAYS '+JSON.stringify(R));
});
