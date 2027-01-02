'use strict';
// A skill's reach on the 3D ground (gfx/vfx.js GROUND3, gfx/render.js areaGround; the owner, 2027-01-02: "Make sure all skills range
// indicators or effect areas are locate in 3d"): on the sheet that is the 3D view's plan of the ground (onPlan) every ring and reach
// is a true circle about its foot's point, nothing lifted; the shooters' range is painted there itself, in the fight's own px, and not by
// the screen's layer; and with the 3D view drawing the fight's ground nothing of it is drawn again over the men. In 2D all as it was.
Kit.suite(({ok,info})=>{
 const t=T,c=t.ctx,G3=t.GROUND3,lv=t.World3D.live,F3=t.World3D.F3,chant0=t.SKILL_CHANT.on,arc0=c.arc,el0=c.ellipse,di0=c.drawImage,ln0=c.lineTo;
 const spy=f=>{const S=[],at=(k,a)=>{const m=c.getTransform();S.push([k,m.a*a[0]+m.e,m.d*a[1]+m.f,m.a*(a[2]||0),m.d*((k==='ellipse'?a[3]:a[2])||0)])};
  c.arc=function(...a){at('arc',a);return arc0.apply(this,a)};c.ellipse=function(...a){at('ellipse',a);return el0.apply(this,a)};c.drawImage=function(...a){S.push(['img']);return di0.apply(this,a)};c.lineTo=function(...a){at('line',a);return ln0.apply(this,a)};
  c.save();c.setTransform(1,0,0,1,0,0);try{f()}finally{c.restore();c.arc=arc0;c.ellipse=el0;c.drawImage=di0;c.lineTo=ln0}return S};
 const round=S=>S.filter(s=>s[0]==='arc'||s[0]==='ellipse'),near=(a,b,e=.01)=>Math.abs(a-b)<e;
 const three=f=>{const P=t.World3D;P.live=()=>true;P.F3={on:true};try{return f()}finally{P.live=lv;P.F3=F3}};
 const start=()=>{Kit.world();t.startBattle({enemies:['militia','militia','militia'],tournament:false});Kit.engage();const B=t.B;B.rings.length=0;B.slashes.length=0;B.vfx=[];t.FXP.length=0;const X=t.HeroHands.of();X.sp=X.mp=999;X.cds={};return B};
 t.SKILL_CHANT.on=false;
 try{
  // ---- which ground: 2D none of it; the 3D view's on
  const B=start(),h=B.hero;ok(!t.laid3()&&three(()=>t.laid3())&&!t.laid3(),'the 3D ground only while the 3D view draws this fight');
  ok(t.fxTilt(.45)===.45&&three(()=>t.fxTilt(.45))===1&&t.fxLie(.4)===.4&&t.onPlan(()=>t.fxLie(.4))===1&&!G3.plan,'what was painted foreshortened is true in 3D, its camera foreshortens it; the plan only while its sheet is drawn');
  // ---- each skill's ring about its foot's point
  for(const id of ['cry','quake','nova','heal']){B.rings.length=0;const X=t.HeroHands.of();X.sp=X.mp=999;X.cds={};t.castAbility(h,id);const r=B.rings[0];
   if(!r){ok(false,id+': no ring');continue}B.slashes.length=0;B.vfx=[];B.rings.length=1;B.rings[0]=r;
   const S=round(three(()=>spy(()=>t.onPlan(()=>t.areaGround())))).filter(s=>near(s[3],r.r*(1-.5*r.life/r.max),.5));
   ok(S.length>0&&S.every(s=>near(s[2],h.y)&&near(s[1],h.x)&&near(s[3],s[4])),id+': its ring a circle about his feet on the ground ('+S.length+')')}
  // ---- and not over the men as well
  {B.slashes.length=0;B.vfx=[];B.rings=[t.fxAt({x:h.x,y:h.y-6,r:70,life:.25,max:.5,col:'255,0,0'},6)];
   ok(spy(()=>t.areaGround()).length===0,'off the plan nothing of it: in 2D it is drawn as it was');
   ok(/if\(!G3\)fxEach\(B\.rings/.test(t.drawBattle+'')&&/B\.blocking&&\(!G3\|\|h\.lifted\)/.test(t.drawBattle+''),'over the picture no ring of a skill, nor your block\'s front, in 3D')}
  // ---- a heavy blow: the wave it strikes in on the ground, as wide as it reaches, the falling stroke over the men
  {B.rings=[];const s=t.fxAt({x:h.x,y:h.y-6,a:0,r:40,area:50,kind:'slam',life:.02,max:.2,w:3,dir:1},6);B.slashes=[s];
   const q=(1-.1-.3)/.7,S=round(three(()=>spy(()=>t.onPlan(()=>t.areaGround())))).filter(a=>near(a[3],50*q+2,.5));
   ok(S.length&&S.every(a=>near(a[1],h.x+24)&&near(a[2],h.y)&&near(a[3],a[4])),'a heavy blow\'s wave a circle where it lands ('+S.length+')');
   ok(round(three(()=>spy(()=>t.drawSlash(s)))).length===0&&round(spy(()=>t.drawSlash(s))).length===1,'and not over the men again in 3D; in 2D as it was')}
  // ---- a ring at his feet: round on the plan, no bigger to the eye; flat where it is drawn over the picture
  {const S=p=>spy(()=>{const f=()=>{c.beginPath();t.fxFoot(10,20,7,.5)};p?t.onPlan(f):f()})[0];const a=S(true),b=S(false);ok(near(a[3],a[4])&&a[3]<7&&near(b[3],7)&&near(b[4],3.5),'a ring at a man\'s feet: '+a[3].toFixed(1)+' px round on the plan, 7 by 3.5 in 2D')}
  // ---- the shooters' range: painted on the sheet, in the fight's own px
  {const u=B.units.find(x=>x.team===1);u.s={...u.s,range:120};const W=window.CAM_WIDE;
   const on=[...'12'].map((_,i)=>{(0,eval)('CAM_WIDE='+(i?'{x:0,y:0,w:900,h:700,z:1}':'null'));try{return spy(()=>t.drawReach([u],t.FIRE.red))}finally{(0,eval)('CAM_WIDE=null')}});
   const far=on[1].filter(s=>s[0]==='arc'&&near(s[3],120)),img=on[1].some(s=>s[0]==='img');
   ok(far.length&&far.every(s=>near(s[1],u.x)&&near(s[2],u.y))&&!img&&on[0].some(s=>s[0]==='img'),'a shooter\'s reach on the 3D ground about him, as far as he shoots, by no layer of the screen\'s ('+far.length+')')}
  // ---- a fight on the map: the lift of the land no part of the plan, and a tap still finds the ground it shows
  {const la=window.liftAt;const has=typeof t.liftAt==='function';if(has){window.liftAt=()=>9;const w=B.world;B.world={x0:0,y0:0,scale:6};try{ok(t.fieldLift(10,10)===54&&t.onPlan(()=>t.fieldLift(10,10))===0&&t.onPlan(()=>t.groundRise(10,10))===54&&t.onPlan(()=>t.fieldGround(10,10))===64&&t.onPlan(()=>t.wuiL(3,3))===0&&t.wuiL(3,3)===9,'the land\'s height lifts what is drawn over the picture, and nothing on the plan')}finally{B.world=w;window.liftAt=la}}}
  // ---- a bridge's deck reads the same marks
  {const V=t.View3D.prototype,m={onBeforeCompile(s){s.fragmentShader='void main() {'+t.VEILED_GLSL+'}'},customProgramCacheKey:()=>'veil'},U={marks:{},markR:{}},s={uniforms:{},fragmentShader:''};V.marked.call(U,m);m.onBeforeCompile(s);
   ok(s.uniforms.marks===U.marks&&/vLampW\.xz\.x-markR\.x/.test(s.fragmentShader)&&m.customProgramCacheKey()==='veil-marks','the men\'s rings and a reach lie on a bridge\'s deck too')}
 }finally{c.arc=arc0;c.ellipse=el0;c.drawImage=di0;c.lineTo=ln0;t.World3D.live=lv;t.World3D.F3=F3;G3.plan=false;t.SKILL_CHANT.on=chant0}
});
