'use strict';
/* no moonwalk in a fight (gfx/unit3d.js FOOTING, footing, tread, twist; gfx/render.js BackStep; the owner, 2026-12-24: "Make sure units
   are not moonwalking in world map and when battle. Especially when targetting at something"): his legs go the way he goes while his
   trunk looks at his foe, no further round than a waist goes; giving ground he steps backward; running from a foe he turns and goes; a
   mount and a beast go the way they run; and in the 2D view a sprite pushed back plays its steps backward */
window.RUN=()=>{
  const r=Kit.report(),s=document.createElement('script');window.requestAnimationFrame=()=>0;s.src=WORLD3D.lib;
  s.onerror=()=>{r.ok(false,'Three.js loads');r.out()};
  s.onload=()=>{const was=B,c0=ctx,R0=Math.random;try{run(r)}catch(e){r.exc(e)}finally{B=was;ctx=c0;Math.random=R0}r.out()};
  document.body.appendChild(s)
};
function run(r){
  const T=THREE,Q=FOOTING,scene=new T.Scene(),cam=new T.OrthographicCamera(-40,40,48,-0,-200,200),gl=new T.WebGLRenderer();
  const M=new Units3D({scene,cam,r:gl,cv:gl.domElement,rise:.8,flip:{value:1},veiled:m=>m},scene,null,()=>0,cam);
  const turn=a=>Math.atan2(Math.sin(a),Math.cos(a)),off=(a,b)=>Math.abs(turn(a-b));let draws=0;
  // (a man walked way for 2 s, his foe on the +x side; how he stands at the end, and the strides he took)
  const go=(way,{spd=20,four=false,foe=1,o={}}={})=>{B={t:0,units:[]};const u={x:0,y:0,face:1,s:{spd:40},spdNow:spd,nearW:!!foe,walkPhase:0,tgt:foe?{hp:9,x:0,y:0}:null,...o};let s;
    for(let i=0;i<100;i++){B.t+=.02;u.x+=Math.cos(way)*spd*.02;u.y+=Math.sin(way)*spd*.02;if(u.tgt){u.tgt.x=u.x+30;u.tgt.y=u.y}u.walkPhase+=spd*.02/UNIT_STEP;s=M.footing(u,true,false,four);M.tread(s,u,8)}return{s,steps:s.ph,u}};

  // ---- on foot, his foe beside him
  {const bad=[],most=[];for(let i=-6;i<=6;i++){const way=i/6*Math.PI,{s,steps}=go(way,{spd:15}),legs=s.back?turn(way+Math.PI):way;
     if(off(s.d,0)>.02||off(s.l,legs)>.02||(steps<0)!==s.back)bad.push(way.toFixed(2)+' l '+s.l.toFixed(2)+' d '+s.d.toFixed(2)+' '+steps.toFixed(1));most.push(Math.abs(s.t));
     if(off(way,0)<1.2&&s.back||off(way,0)>1.9&&!s.back)bad.push('back '+way.toFixed(2))}
   r.ok(!bad.length,'his foe at hand, he looks at him and his legs go the way he goes, backward when he gives ground, all round'+(bad.length?': '+bad.join(', '):''));
   r.ok(Math.max(...most)<=Q.twist+1e-9&&Math.max(...most)>.5,'his trunk turned on his hips, no further than a waist goes: '+Math.max(...most).toFixed(2)+' rad')}
  // ---- running from him, no blow struck: he turns and goes; striking, he does not turn his back
  {const a=go(Math.PI,{spd:40});r.ok(!a.s.back&&off(a.s.l,Math.PI)<.05&&off(a.s.d,Math.PI)<.05&&a.steps>0,'running from his foe he turns and runs');
   const b=go(Math.PI,{spd:40,o:{shot:{t:0,aim:1}}});r.ok(b.s.back&&off(b.s.d,0)<.05&&b.steps<0,'aiming at him as he goes, he backs off, his steps backward')}
  // ---- no foe: he looks where he goes
  {const bad=[];for(const way of [0,.7,2,3.1,-1.2,-2.6]){const {s}=go(way,{foe:0});if(off(s.d,way)>.02||s.back||Math.abs(s.t)>.02)bad.push(way)}r.ok(!bad.length,'with no foe he looks and walks one way'+(bad.length?': not '+bad.join():''))}
  // ---- a mount, a beast at a run: the way it goes, whatever is looked at
  {const bad=[];for(const way of [0,.9,1.6,2.4,3.1,-1.9]){const {s,steps}=go(way,{spd:36,four:true,o:{shot:{t:0,aim:1}}});if(off(s.l,way)>.05||s.back||steps<0||Math.abs(s.t)>Q.seat+1e-9)bad.push(way+' '+s.l.toFixed(2))}
   r.ok(!bad.length,'a mount runs the way it goes, its rider turned to his foe in the saddle, no further than he can sit'+(bad.length?': '+bad.join(', '):''))}
  // ---- struck (the owner, 2026-12-24: "shaking or dodging or something rather than turn a whole body")
  {const S=STAGGER.struck,hit=(kx,ky,o={})=>{const {u,s}=go(0,{spd:0});const d=s.d;let w=0,l=0;u.hitAt=B.t;u.kx=kx;u.ky=ky;u.vel=0;Object.assign(u,o);
     for(let i=0;i<S.hold/.02;i++){B.t+=.02;u.x+=u.kx*.02;u.y+=u.ky*.02;const q=M.footing(u,true,false);w=Math.max(w,off(q.d,d));l=Math.max(l,off(q.l,d))}return{w,l,u,d}};
   const A=[[90,0],[0,90],[-90,0],[0,-90]].map(k=>hit(...k));r.ok(A.every(a=>a.w<.3&&a.l<.3),'thrown any way, he keeps the way he stands, and his legs with him: '+Math.max(...A.map(a=>Math.max(a.w,a.l))).toFixed(2)+' rad at most');
   const n=hit(0,0,{tgt:{hp:9,x:-30,y:0}});r.ok(n.w<.45,'struck as he turns to a foe behind him, he takes the blow first: '+n.w.toFixed(2)+' rad');
   for(let i=0;i<60;i++){B.t+=.02;n.u.tgt.x=n.u.x-30;n.u.tgt.y=n.u.y;var z=M.footing(n.u,false,false)}r.ok(off(z.d,Math.PI)<.05,'and comes round to him after');
   const f=hit(0,0,{down:.9,tgt:{hp:9,x:-30,y:0}});r.ok(f.w<1e-9&&f.l<1e-9,'lying, he is not turned on the ground')}
  // ---- turned, never snapped
  {const {s,u}=go(0);let w=0,l=s.l;for(let i=0;i<60;i++){B.t+=.02;u.y+=.3;u.tgt.x=u.x;u.tgt.y=u.y-30;const q=M.footing(u,true,false);w=Math.max(w,off(q.l,l));l=q.l}r.ok(w<=2*WORLD3D.units.turn*.02+1e-6,'his legs and his look turned, never snapped: '+w.toFixed(2)+' rad a picture at most')}
  // ---- the figure: the trunk's turn its own number, the rest of him as before
  {ctx={__tape:{units:M}};const L=lookOf('hum_sword',0,false,0),AT=UNIT_AT;M.begin(1);M.put(L,0,0,0,0,1,.5,'walk',.2,'guard',.3);const j=M.j,plain=[...M.data.slice(j,j+AT.size)];M.put(L,0,0,0,0,1,.5,'walk',.2,'guard',.3);M.twist(.8);const q=[...M.data.slice(M.j,M.j+AT.size)];M.end();
   r.ok(plain[AT.twist]===0&&Math.abs(q[AT.twist]-.8)<1e-6&&q.every((v,i)=>i===AT.twist||v===plain[i]),'one number turns his trunk, all else of him as it was')}

  // ---- the 2D view: pushed back, his steps go backward; footfalls as before
  {B={t:0,units:[]};const u={x:0,y:0,plx:0,ply:0,face:1,walkPhase:0,v:0},step=(dx,dy)=>{u.x+=dx;u.y+=dy;const f=Math.hypot(dx,dy),b=BackStep.of(u,f),far=f/4;u.walkPhase+=far;BackStep.tread(u,b?far:0);u.plx=u.x;u.ply=u.y;return b};
   for(let i=0;i<40;i++)step(.5,0);r.ok(u.legs===undefined&&legPhase(u)===u.walkPhase,'going the way he looks, his steps are as they were');
   for(let i=0;i<20;i++)step(-.5,0);const a=legPhase(u),w=u.walkPhase;for(let i=0;i<20;i++)step(-.5,.1);r.ok(legPhase(u)<a-2&&u.walkPhase>w+2,'pushed back, his steps go backward ('+(legPhase(u)-a).toFixed(1)+'), the ground he covered still counted for his footfalls');
   u.face=-1;const b=step(-.5,0);r.ok(!b,'turned to go that way, they go forward at once');
   for(let i=0;i<30;i++)step(0,.5);r.ok(!step(0,.5),'up or down the field, forward');
   r.ok(!step(-60,0),'a leap or a throw is no step');
   u.s={spd:40};u.spdNow=20;u.legs=4096;const f0=procPose(u,true);u.legs=4095;const f1=procPose(u,true);r.ok(f0===2&&f1===5,'his walk\'s pictures in turn, the other way round')}
  {const n=Math.random;Math.random=()=>{draws++;return .5};go(1);Math.random=n;r.ok(!draws,'no draw of Math.random')}
}
