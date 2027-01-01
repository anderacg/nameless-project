'use strict';
Kit.suite(({ok})=>{
 const t=T,P=t.P,G=t.G;Kit.begin('soldier',1);Kit.clear();Kit.world();t.GUIDE.on=false;t.WORLD_BATTLE.on=true;
 const h=Kit.goHome('Ashford');Kit.goTo(h.x+160,h.y+120);P.troops={hum_bow:2};const e=t.asParty({kind:'bandits',troops:['militia'],x:P.x+70,y:P.y,cool:0});G.enc={kind:'party',ref:e,list:e.troops.slice(),allies:[],foes:[],mine:true};t.startBattle({enemies:G.enc.list,tournament:false});
 const b=t.B,c=t.ctx,k=t.WORLD_BATTLE.sprite,world=b.world;
 const spy=fn=>{const methods=['arc','ellipse','fillRect','stroke','drawImage','fill','lineTo','moveTo'],old=methods.map(n=>c[n]),calls=[];c.save();c.setTransform(1,0,0,1,0,0);
  try{methods.forEach((n,i)=>c[n]=function(...args){const m=this.getTransform();calls.push({n,args,k:Math.hypot(m.a,m.b),m,style:this.fillStyle,width:this.lineWidth});return old[i].apply(this,args)});fn();return calls}finally{methods.forEach((n,i)=>c[n]=old[i]);c.restore()}
 };
 for(const kind of ['dust','frost','ember','ghost','glow']){const p={k:kind,x:300,y:250,r:8,z:4,vx:12,vy:-4,life:.5,max:1,col:kind==='dust'?'170,152,112':'#ffc080',sp:t.actorSprite(b.hero,0,true),face:1},before=JSON.stringify(p,(key,v)=>key==='sp'?null:v);b.vfx=[p];
  const calls=spy(()=>kind==='dust'||kind==='frost'?t.vfxGround():t.vfxAir()),paint=calls.find(q=>['arc','fillRect','drawImage','stroke','fill'].includes(q.n));
  const oy=p.y-t.fieldLift(p.x,p.y);// (its origin as drawn: up by its ground's lift, as the men there, vfx.js fieldLift)
  ok(paint&&Math.abs(paint.k-k)<.001&&(kind==='ghost'?Math.hypot(paint.m.e-p.x,paint.m.f-oy)<.001:Math.abs(paint.m.a*p.x+paint.m.c*p.y+paint.m.e-p.x)<.001&&Math.abs(paint.m.b*p.x+paint.m.d*p.y+paint.m.f-oy)<.001),kind+' scales around its own origin, up by its ground\'s lift ('+(p.y-oy).toFixed(1)+')');
  ok(JSON.stringify(p,(key,v)=>key==='sp'?null:v)===before,kind+' drawing does not alter particle state');
 }
 // (a drop of blood, in the field's own px: its size a man's, where it is, its state left alone: sparks.js Sparks)
 {const p={k:'blood',x:300,y:250,z:4,vx:12,vy:-4,vz:10,life:.5,max:1},was=JSON.stringify(p);b.vfx=[p];const q=spy(()=>t.vfxAir()).find(q=>q.n==='arc'),y=p.y-p.z*k-t.fieldLift(p.x,p.y);
  ok(q&&Math.abs(q.args[0]*q.m.a+q.m.e-p.x)<.01&&Math.abs(q.args[1]*q.m.d+q.m.f-y)<.01&&Math.abs(q.args[2]*q.k-.62*k)<.01&&JSON.stringify(p)===was,'blood a drop at his scale, where it flies')}
 b.vfx=[{k:'shock',x:300,y:250,r:40,area:true,life:.5,max:1,col:'255,200,100'}];let calls=spy(()=>t.vfxGround()),ring=calls.find(q=>q.n==='ellipse'),stroke=calls.find(q=>q.n==='stroke');
 ok(ring&&ring.k===1&&Math.abs(ring.args[2]-30)<.001&&stroke.width===3*k,'area shockwave preserves its radius while scaling stroke weight');
 const slash={kind:'arc',x:300,y:250,r:45,a:0,arc:1,dir:1,w:3,life:.1,max:.2},before=JSON.stringify(slash);calls=spy(()=>t.drawSlash(slash));const reach=Math.max(...calls.filter(q=>q.n==='lineTo').map(q=>Math.hypot(q.args[0]-300,q.args[1]-250)*q.k));// (its edge runs along its reach: a ribbon, sparks.js fxSweep)
 ok(Math.abs(reach-45)<.5&&JSON.stringify(slash)===before,'slash detail scales while preserving combat reach and source state');
 b.vfx=[];b.arrows=[{magic:true,x:b.hero.x,y:b.hero.y,col:'#aabbff'}];b.parts=[{x:b.hero.x,y:b.hero.y,stuck:1,life:3}];
 calls=spy(()=>t.drawBattle());const bolt=calls.find(q=>q.n==='arc'&&q.args[0]===b.hero.x&&q.args[1]===b.hero.y&&q.args[2]===2.5),stuck=calls.find(q=>q.n==='fillRect'&&q.style==='#c9b48a'&&q.args[2]===1&&q.args[3]===2);
 ok(bolt&&Math.abs(bolt.k-b.cam.z*k)<.001,'magic bolt core and glow use world sprite scale');
 ok(stuck&&Math.abs(stuck.k-b.cam.z*k)<.001,'ground-stuck arrows use the same scale as flying arrows');
 b.world=null;b.vfx=[{k:'ember',x:300,y:250,life:.5,max:1,col:'#ffc080'}];calls=spy(()=>t.vfxAir());ok(calls.some(q=>q.n==='fill'&&q.k===1),'separate tactical battle effects retain their original scale');b.world=world;
 // (a battle's floating text at the battle's scale, never too big nor too small (the owner, 2026-11-30: "Can you make text show in
 //  battle scale as well and make it not too big"; sprites.js floatTxt): its font the fighters' scale times 8 px, held to FLOAT_TEXT's
 //  CSS px, in whole steps of 8 canvas px)
 {const F=t.FLOAT_TEXT,cv=document.getElementById('game'),r=cv.clientWidth&&cv.width?cv.clientWidth/cv.width:1,rows=[];let good=true;
  for(const w of [world,null])for(const z of [.15,.33,.6,1,3,6]){b.world=w;c.save();c.setTransform(z,0,0,z,0,0);const n=t.floatTxtPx();c.restore();
   const base=8*(w?k:1)*z*r,want=Math.max(F.min,Math.min(F.max,base));rows.push((w?'map ':'arena ')+z+': '+n);if(n%8||n<8||Math.abs(n*r-want)>4*r+.01&&!(n===8&&8*r>want))good=false}
  b.world=world;ok(good,'battle text at the battle\'s scale, its font held to '+F.min+'-'+F.max+' CSS px, crisp (canvas px: '+rows.join(', ')+')');
  b.floats=[{x:b.hero.x,y:b.hero.y-20,t:'12',life:1,c:'#ffffff',age:.5}];const f=c.fillText,seen=[];c.fillText=function(...a){seen.push({s:a[0],font:this.font,m:this.getTransform()});return f.apply(this,a)};
  try{t.drawBattle()}finally{c.fillText=f}const q=seen.filter(x=>x.s==='12');
  ok(q.length===2&&q.every(x=>x.m.a===1&&x.m.d===1&&parseInt(x.font)%8===0),'drawn at the screen\'s own pixels, its shadow under it ('+(q[0]&&q[0].font)+')');b.floats=[]}
});
