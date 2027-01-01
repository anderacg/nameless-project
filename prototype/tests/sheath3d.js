'use strict';
/* weapons put away out of a fight in the 3D view (gfx/sheath3d.js, rig3d.js, unit3d.js): where each kind hangs, what stays in hand, a
   fight's drawing and putting away, the body that stands in till a man's own is made */
window.RUN=()=>{
  const r=Kit.report(),s=document.createElement('script');window.requestAnimationFrame=()=>0;s.src=WORLD3D.lib;
  s.onerror=()=>{r.ok(false,'Three.js loads');r.out()};
  s.onload=()=>{const Q=WORLD3D.units,kept={...Q},was=ctx,now=World3D.now,b0=B;try{run(r)}catch(e){r.exc(e)}finally{Object.assign(Q,kept);ctx=was;World3D.now=now;B=b0}r.out()};
  document.body.appendChild(s)
};
function run(r){
  const T=THREE,Q=WORLD3D.units,gl=new T.WebGLRenderer({preserveDrawingBuffer:true});gl.setSize(160,96);
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-40,40,48,-0,-200,200),V={scene,cam,r:gl,cv:gl.domElement,rise:.8,flip:{value:1},veiled:m=>m},M=new Units3D(V,scene,null,()=>0,cam),S=M.store;
  const look=(k,o={})=>({...unitSprite(k,0,false,0,0,false,true,'#3a6ac0')?.who,...o}),rig=(L,o={})=>new Rig3D(L,{bare:true,detail:1,...o});
  const base=look('hum_sword',{weaponStyle:null,offWeapon:null,cape:null}),arm=w=>({...base,weapon:w,shield:null});
  // (the corners a rig has on a joint, and the lowest and highest of those it did not have bare)
  const on=(R,b)=>{const o=[],J=R.joints||R.geo.attributes.skinIndex.array;for(let i=0;i<J.length;i+=4)if(J[i]===b.userData.i)o.push(i/4);return o},hand=R=>on(R,R.grip).length;

  // ---- where each kind goes
  const kinds=Object.keys(SHEATH3D.at),off=[],low=[];
  for(const w of kinds){
    const L=arm(w),k=Sheath3D.place(L),p=SHEATH3D.put[k],held=rig(L),put=rig(L,{stow:true}),free=rig(L,{empty:true}),j=put[p.on];
    if(!hand(held)||hand(put)||on(put,j).length<=on(free,free[p.on]).length||put.stowed!==p.on||put.weapon)off.push(w);
    for(const i of on(put,j))if(p.on==='hip'&&put.points[i*3+1]<1.5)low.push(w)
  }
  r.ok(!off.length,'put away, each hangs at the hip or on the back and his hand is free: '+(off.join()||kinds.join()));
  r.ok(!low.length,'none at the hip drags on the ground: '+(low.join()||'ok'));
  const poles=['spear','pike','lance','staff','halberd'].filter(w=>Sheath3D.can(arm(w)));
  r.ok(!poles.length,'a pole has no sheath and stays in his hand, its foot on the ground: '+poles.join());
  {const L=arm('spear'),a=rig(L),b=rig(L,{stow:true});r.ok(hand(a)===hand(b)&&b.weapon==='spear'&&Units3D.sheathed(L)===0,'asked to put a spear away he keeps it as it is')}
  r.ok(Sheath3D.place({...arm('hammer'),shield:'wood'})==='belt'&&Sheath3D.place(arm('hammer'))==='haft'&&!Sheath3D.can({...arm('club'),race:'troll'}),'a hammer beside a shield goes to the belt, in two hands to the back; a troll keeps his club');
  {const L=arm('sword'),put=rig(L,{stow:true}),free=rig(L,{empty:true}),seen=new Set(on(free,free.hip).map(i=>free.points.slice(i*3,i*3+3).map(v=>v.toFixed(2)).join()));
   const blade=on(put,put.hip).filter(i=>!seen.has(put.points.slice(i*3,i*3+3).map(v=>v.toFixed(2)).join())).map(i=>put.points.slice(i*3,i*3+3)),foot=blade.reduce((a,c)=>c[1]<a[1]?c:a),hilt=blade.reduce((a,c)=>c[1]>a[1]?c:a);
   r.ok(hilt[0]>1&&foot[1]<hilt[1]-4&&foot[2]<hilt[2],'a sword hangs at his left hip, pointing down and back: hilt '+hilt.map(v=>v.toFixed(1))+', point '+foot.map(v=>v.toFixed(1)))}
  {const L={...arm('sword'),offWeapon:'dagger'},two=rig(L,{stow:true}),one=rig(arm('sword'),{stow:true});r.ok(!on(two,two.hold).length&&on(two,two.hip).length>on(one,one.hip).length,'a second blade at his other hip')}

  // ---- looks and bodies
  const feet=Object.keys(ST).map(k=>[k,look(k)]).filter(([,L])=>unitLooks(L)),bad=feet.filter(([,L])=>{const R=rig(L,{stow:true});return R.points.some(v=>!Number.isFinite(v))||R.joints.length/4!==R.points.length/3||R.colors.length!==R.points.length}).map(([k])=>k);
  r.ok(feet.length>40&&!bad.length,'every kind of man can put his away: '+(bad.join()||feet.length));
  Q.on=true;Q.make=1e3;Q.cards=0;Q.plain=0;M.begin(1);
  {const L=arm('sword'),a=S.body(L,0),b=S.body(L,Units3D.sheathed(L));r.ok(a&&b&&a!==b&&a.stance!==b.stance,'a body and a stance of its own with it put away')}
  {const put=S.pose(S.body(arm('sword'),UNIT_SHEATHED).stance,'draw',.2),held=S.pose(S.body(arm('sword'),0).stance,'draw',.8);r.ok(put>0&&held>0,'the drawing baked for both')}
  {const own=arm('sword'),other={...own,hair:'grey',skin:'skinTan'};Q.make=0;S.tick();const k=UnitStore.kind(own);r.ok(S.body(other,0)===S.like.get(k+0)&&!S.body({...other,helm:'great',outer:'gilt'},0),'no room to make him this frame: one of his kind stands in, not another kind');Q.make=1e3;S.tick();r.ok(S.body(other,0)!==S.body(own,0),'then his own')}

  // ---- those who work with theirs, and the map's figures
  r.ok(['woodcutter','builder'].every(k=>WORK_LOOK[k].tool),'a woodcutter and a builder work with theirs in hand');

  // ---- a fight: begun, struck, won
  const L=arm('sword'),u=(o={})=>({id:3,team:0,...o}),d=(t,o={},b={})=>{B={t,over:false,...b};return Sheath3D.drawn(o.of||u(o),L)};
  {const a=u();r.ok(d(0,{of:a})===0&&d(.1,{of:a})===0&&d(.1+SHEATH3D.draw.s+SHEATH3D.draw.late,{of:a})===1,'put away before the fight begins, in hand within '+(SHEATH3D.draw.s+SHEATH3D.draw.late)+' s of it')}
  {const a=u();d(.1,{of:a});let p=0,up=true;for(let t=.1;t<1.3;t+=.05){const v=d(t,{of:a});if(v<p)up=false;p=v}r.ok(up&&p===1,'it only comes out')}
  {const a=u({id:0});d(.1,{of:a});a.atkAt=.15;r.ok(d(.2,{of:a})===1,'a blow finds it in his hand')}
  {const at=i=>{const a=u({id:i});d(.1,{of:a});return d(.5,{of:a})};r.ok(new Set([0,1,2,3,4].map(at)).size>2,'not all at one instant')}
  r.ok(d(1,{of:u({atkAt:.5})})===1,'seen first in the middle of a fight, it is out');
  {const end={over:true,win:true,endT:0},a=u({id:0});B={t:5};r.ok(d(30,{of:a},end)===0&&d(30,{of:u({id:0,team:1,atkAt:1})},end)===1&&d(30,{of:u({id:0,atkAt:1})},{...end,win:false})===1,'the winners put theirs away, the beaten do not')}
  // (on the map a fight ends with no pause: each puts his away on the march)
  {const live=WorldCombat.live,T0=Time.t,m={},a=u({id:0,marchUnit:m});WorldCombat.live=()=>true;try{
     const mid=d(3,{of:{...a,atkAt:1}}),fell=Sheath3D.back({},L),v=[];for(const t of [0,.1,.3,.6,1.1]){Time.t=T0+t;v.push(Sheath3D.back(m,L))}
     r.ok(mid===1&&fell===0&&v[0]===1&&v.every((n,i)=>!i||n<=v[i-1])&&v[2]<1&&v[2]>0&&v[4]===0&&d(3,{of:{...a,atkAt:1}},{over:true,win:true,endT:0})===1,'from a fight on the map, put away as he walks on: '+v.map(n=>n.toFixed(2)).join(' '))}finally{WorldCombat.live=live;Time.t=T0}}
  r.ok((B={t:0},Sheath3D.drawn(u(),arm('spear')))===1,'a spear is always in hand');

  // ---- your hero
  {const H=new Hero3D({scene,veiled:m=>m}),L={...HERO_LOOK.bare,skin:'skin',hair:'brown',weapon:'sword'},idle={time:0,phase:0,move:0,run:0,attack:0,draw:0,block:0,hit:0},show=o=>{H.place(L,0,0,0,.5,0,{...idle,...o});return H.rig};
   const a=show({stow:true}),x=a.stowed==='hip'&&!hand(a),b=show({}),y=!b.stowed&&hand(b)>0;show({stow:true,sheath:.2,clip:'draw',t:.2});r.ok(x&&y&&H.mesh.visible,'your hero wears his at the hip and has it in hand in a fight')}
}
