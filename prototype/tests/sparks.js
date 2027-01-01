'use strict';
// the sparks of steel on steel, splinters and blood (gfx/sparks.js; the owner, 2027-01-01: "Improve the effects like spark or small metal
// hitting each other etc. like now they seems to be squared"): none a square, they fly, fall and skip, they stay where they are in the
// round however the 3D view is turned, and the battle's own draws are left alone
Kit.suite(({ok,info})=>{
 const t=T,P=t.P,G=t.G;Kit.begin('soldier',1);Kit.clear();Kit.world();t.GUIDE.on=false;t.WORLD_BATTLE.on=true;
 const h=Kit.goHome('Ashford');Kit.goTo(h.x+160,h.y+120);P.troops={hum_bow:2};const e=t.asParty({kind:'bandits',troops:['militia'],x:P.x+70,y:P.y,cool:0});G.enc={kind:'party',ref:e,list:e.troops.slice(),allies:[],foes:[],mine:true};t.startBattle({enemies:G.enc.list,tournament:false});
 const B=t.B,c=t.ctx,S=t.Sparks,hero=B.hero,foe=B.units.find(u=>u.team),rnd0=Math.random;
 const rec=(names,fn)=>{const old=names.map(n=>c[n]),calls=[];names.forEach((n,i)=>c[n]=function(...a){calls.push({n,a});return old[i].apply(this,a)});try{fn()}finally{names.forEach((n,i)=>c[n]=old[i])}return calls};
 const blow=()=>{B.vfx=[];S.list.length=0;t.vfxHit(hero,foe,20);S.draw();return S.list.slice()};
 // ---- what a blow throws
 const L=blow(),steel=L.filter(p=>p.k===0),glint=L.filter(p=>p.k===2);
 ok(steel.length>=4&&glint.length===1,'a blow throws sparks and one glint where the blades met ('+steel.length+', '+glint.length+')');
 ok(steel.every(p=>p.h>4),'born up on him, not at his feet ('+Math.min(...steel.map(p=>p.h)).toFixed(0)+' px up)');
 {let n=0;Math.random=()=>{n++;return rnd0()};try{S.draw()}finally{Math.random=rnd0}ok(n===0,'drawn with no Math.random, which the battle draws by')}
 {const calls=rec(['fillRect','quadraticCurveTo','arc'],()=>S.draw());ok(!calls.some(q=>q.n==='fillRect')&&calls.some(q=>q.n==='quadraticCurveTo'),'no square among them: pointed streaks and round drops')}
 {const keep=JSON.stringify(B.vfx.map(p=>[p.k,p.x,p.y,p.life]));S.draw();ok(JSON.stringify(B.vfx.map(p=>[p.k,p.x,p.y,p.life]))===keep,'the battle\'s own effects as they were')}
 // ---- how they fly: still while the fight is, out, down, off the ground, and gone
 {const at=steel.map(p=>[p.x,p.h]);S.draw();S.draw();ok(steel.every((p,i)=>p.x===at[i][0]&&p.h===at[i][1]),'still while the fight is paused')}
 let skips=0,low=0,far=0;const x0=steel.map(p=>[p.x,p.y]),vh=steel.map(p=>p.vh);
 for(let i=0;i<80;i++){t.vfxStep(.0125);S.draw();steel.forEach((p,j)=>{if(p.vh>vh[j]+1)skips++;vh[j]=p.vh;low=Math.min(low,p.h);far=Math.max(far,Math.hypot(p.x-x0[j][0],p.y-x0[j][1]))})}
 ok(low===0&&far>20,'they fly out ('+far.toFixed(0)+' px) and never under the ground');info('skips off the ground: '+skips);
 ok(!S.list.length,'all burnt out within a second');
 {const H=t.SPARKS.heat.map(h=>h[1].split(',').map(Number));ok(H.every((q,i)=>!i||q[2]<H[i-1][2]&&q[1]<H[i-1][1]),'they cool: white, yellow, orange, red')}
 // ---- a shield's splinters are chips of wood, not sparks
 {B.vfx=[];S.list.length=0;t.vfx({k:'spark',x:foe.x,y:foe.y-20,vx:40,vy:-30,life:.4,col:'#c8945a'});S.draw();ok(S.list.length===1&&S.list[0].k===1,'a splinter off a shield a chip of wood')}
 // ---- never more than the graphics level allows
 {B.vfx=[];for(let i=0;i<30;i++)t.vfxHit(hero,foe,20);S.draw();ok(S.list.length<=t.Quality.now.fxCap&&S.list.length<=t.SPARKS.most,'in a crowd no more than the level\'s share ('+S.list.length+')')}
 // ---- in the round: put down by the view's own P, its height straight up the screen however the view is turned
 {const spy=yaw=>{const C=Math.cos(yaw),D=Math.sin(yaw);let got=null;
   t.World3D.play.call({V:{rise:.8}},{ops:[['raw',at=>{got=[at(300,200,0),at(300,200,30)]},[1,0,0,1,0,0]]]},{a:1,b:0,c:0,d:1,e:0,f:0},(x,y)=>[x*C-y*D,x*D+y*C]);return got};
  for(const yaw of [0,1.57,3.14]){let q=null;try{q=spy(yaw)}catch(e){info('play: '+e.message)}ok(q&&Math.abs(q[0][0]-q[1][0])<.01&&Math.abs(q[0][1]-q[1][1]-24)<.01,'the view turned '+yaw+': 30 px up in the air stands 24 px over its ground (the view\'s tilt)')}}
 B.vfx=[];S.list.length=0;
});
