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
  // ---- the bands (the owner, 2027-01-01: "The light beam seems untealistic and shadows look not align with it"): the same ones always, no seam, light and none
  {const a=t.beamBands(),b=t.beamBands(),W=256,H=32,at=(x,y)=>a[((y%H)*W+x%W)*4],diff=(x,y,x2,y2)=>Math.abs(at(x,y)-at(x2,y2));let seam=0,inner=0,lit=0,dark=0,across=0,along=0;
   for(let y=0;y<H;y++){seam=Math.max(seam,diff(W-1,y,W,y));for(let x=0;x<W;x++){inner=Math.max(inner,diff(x,y,x+1,y));across+=diff(x,y,x+1,y);along+=diff(x,y,x,y+1)*(R.bands[0]/W)/(R.bands[1]/H);lit+=at(x,y)>120;dark+=at(x,y)<30}}
   ok(a.length===W*H*4&&a.every((v,i)=>v===b[i])&&seam<=inner,'the bands the same every time, without a seam ('+seam+' of '+inner+' across it)');
   ok(lit>W*H*.1&&dark>W*H*.25&&across>along*4,'some of it light, some not, long along the sun\'s way: '+(across/along).toFixed(1)+' times as quick to change across it')}
  // ---- they stay where they lie as the view moves, and turn about what you look at as the sun does
  {const un=a=>[Math.sin(a),Math.cos(a)],B=(h,[dx,dz],x,z)=>[h.a+(x-h.x)*dz-(z-h.z)*dx,h.b+(x-h.x)*dx+(z-h.z)*dz];let h=K.held(null,1000,2000,...un(.7));const was=B(h,un(.7),1100,1900);h=K.held(h,1300,1750,...un(.7));const now=B(h,un(.7),1100,1900),mid=B(h,un(.7),1300,1750);
   h=K.held(h,1300,1750,...un(.75));const turned=B(h,un(.75),1300,1750);ok(near(was[0],now[0])&&near(was[1],now[1])&&near(mid[0],turned[0])&&near(mid[1],turned[1]),'the view moved, each band lies where it lay; the sun turned, they turn about the view\'s middle')}
  // ---- a frame of them: one sheet, made once, come up slowly, gone with the setting, the shadows, the pace
  {const scene=new T3.Scene(),cam=new T3.OrthographicCamera(-200,200,200,-200,1,4000);cam.position.set(0,900,900);cam.lookAt(0,0,0);cam.updateMatrixWorld(true);
   const U=t.lampU(new T3.Color(),new T3.Color()),V={scene,cam,sun:{color:new T3.Color(1,.8,.5)},veilU:{veilA:{value:null},veilG:{value:null},veilR:{value:new T3.Vector4(0,0,1,1)},...U}},r=new K(V),b={x:0,y:0,w:900,h:900},k=at(.05),shade=t.World3D.shadows,get=t.World3D.pace.get,draw=(n=1,from=1)=>{for(let i=0;i<n;i++)r.sync(b,k,clear,from+i*.1)};let sh=true,pace=true;
   try{t.World3D.shadows=()=>sh;t.World3D.pace.get=q=>q==='rays'?pace:get.call(t.World3D.pace,q);t.prefSet('rays3d',true);
    draw(2);const first=r.U.col.value.r,mesh=r.mesh;draw(40,2);const full=r.U.col.value.r;
    ok(r.mesh===mesh&&mesh.visible&&scene.children.length===1,'one sheet over the view, made once');
    ok(first<full*.5&&Math.abs(full-R.strong*K.power(k,clear))<1e-6,'they come up slowly, never a blink ('+first.toFixed(3)+' to '+full.toFixed(3)+')');
    // (on the screen a band's edge and the shadow of an upright thing run the same way, whichever way the camera looks and the sun stands)
    {let worst=0;for(const f of [.04,.15,.3,.46])for(const yaw of [0,.9,2.6]){cam.position.set(Math.sin(yaw)*900,900,Math.cos(yaw)*900);cam.lookAt(0,0,0);cam.updateMatrixWorld(true);const q=at(f),P=(x,z)=>{const v=new T3.Vector3(x,0,z).project(cam);return[v.x,v.y]},o=P(0,0);r.sync(b,q,clear,50);
      const s=P(-q.way[0]/q.way[1]*30,-q.way[2]/q.way[1]*30),e=P(-r.U.dir.value.x*30,-r.U.dir.value.y*30),A=(p)=>Math.atan2(p[1]-o[1],p[0]-o[0]);worst=Math.max(worst,Math.abs(Math.sin(A(s)-A(e))))}
     ok(worst<1e-6,'they run as the shadows do, at every hour and however the camera is turned ('+worst.toExponential(1)+')')}
    ok(Math.abs(new T3.Vector3(...k.way).normalize().x)>.5&&(r.sync(b,k,clear,60),cam.position.set(0,900,900),cam.lookAt(0,0,0),cam.updateMatrixWorld(true),r.sync(b,k,clear,61),r.U.to.value.x>.9),'the glow from the side of the view the sun is on');
    // (the ray to the camera and the ground under a px: what stands h px up is drawn there over the ground its look starts from)
    {const q=r.U.ray.value,p=new T3.Vector3(10,0,20).project(cam),u=new T3.Vector3(10+q.x*30,30,20+q.z*30).project(cam);ok(Math.abs(p.x-u.x)<1e-6&&Math.abs(p.y-u.y)<1e-6&&q.y===1,'a look up from the ground goes to the camera: one px of the screen all the way')}
    for(const [n,on,off] of [['Settings: Sun rays off',()=>t.prefSet('rays3d',true),()=>t.prefSet('rays3d',false)],['Shadows off',()=>sh=true,()=>sh=false],['a slow phone\'s step',()=>pace=true,()=>pace=false]]){off();draw(1,70);const h=!r.mesh.visible;on();draw(3,71);ok(h&&r.mesh.visible,n+': none; back with it')}
    const F=mesh.material.fragmentShader;ok(/sunLit\(vSun\+vUp\*/.test(F)&&F.includes(t.SEEN_GLSL)&&/if\(see_>0\.\)/.test(F)&&['sunM','sunMap','sunOld','sunB','sunWas','veilA','veilG','veilR'].every(n=>r.U[n]===V.veilU[n]),'cut by what stands in the sun\'s way, read in the sun\'s own map; only where you see');
    ok(mesh.material.blendSrc===T3.DstColorFactor&&mesh.material.blendDst===T3.OneFactor&&!mesh.material.depthWrite,'it multiplies what is there: lit, not hidden in a mist; black stays black')
   }finally{t.World3D.shadows=shade;t.World3D.pace.get=get;t.prefSet('rays3d',t.PREFS.rays3d.def)}}
  // ---- one shade, not two: people's shadows out of the sun keep only a little; a rotor's part out of it lays none
  {const P=t.WORLD3D.pace,U=(m,s)=>{m.onBeforeCompile(s);return s.fragmentShader};ok(S.shaded>0&&S.shaded<.5&&P.base.rays&&!P.steps.every(s=>s.rays!==false),'people\'s shadows in a building\'s own: '+S.shaded+' of their dark; a slow phone drops the rays');
   const V={veilU:{sunM:{value:new T3.Matrix4()},sunMap:{value:null}},flip:{value:1}},m=t.View3D.menMat(false,V.flip,{},{pars:'',main:'',fpars:'/*f*/',cut:'/*c*/',U:{}});ok(/\/\*f\*\//.test(m.fragmentShader)&&/main\(\)\{\/\*c\*\//.test(m.fragmentShader),'a caster may say what of it lays none');
   const src=String(t.RotorShade);ok(/cut:'if\(sunLit\(vSun\)<\.5\)discard;'/.test(src)&&/sunMap:this\.V\.veilU\.sunMap/.test(src),'a mill\'s wheel on its far side lays none: read in the sun\'s map')}
  info('SUN_RAYS '+JSON.stringify(R));
});
