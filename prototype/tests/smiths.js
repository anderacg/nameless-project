'use strict';
// Smiths at work (world/townfolk.js TownFolk post, atPost, blow; data/townfolk.js TOWNFOLK.work.smithy.at, craft; gfx/hearths.js
// Hearths.anvil, work; the owner, 2026-12-04: "Do we have a blacksmith working there", "Go"): a smithy's two smiths, at work, at
// their posts: one beside its anvil, facing it, hammering at its beat, sparks off the anvil as each blow lands; the other before its
// fire, working it, the fire flaring; in a smith's look; off to the square at midday and back; their greeting by their post; drawn
// without Math.random; with no posts (at none), at the door as before.
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,F=t.TOWNFOLK,TF=t.TownFolk,TILE=t.TILE,SF=t.SEEN_FADE,sf0=SF.on,now0=performance.now,r0=Math.random,at0=F.work.smithy.at;
 const setCtx=(0,eval)('c=>{const o=ctx;ctx=c;return o}');let draws=0;
 const counted=fn=>{Math.random=()=>{draws++;return r0()};try{return fn()}finally{Math.random=r0}};
 Kit.begin('soldier',1);Kit.clear();Kit.world();
 const town=t.TOWNS.filter(h=>h.lots&&h.lots.some(l=>l.k==='smithy'&&l.st==='built')).sort((a,b)=>b.pop-a.pop)[0];
 const near=fr=>{Kit.goTo(town.x,town.y+40);G.clock=t.DAY*fr;TF.of.clear();counted(()=>TF.step(.05));return TF.of.get(town)};
 const work=(F.day.work[1]+F.day.noon[0])/2;
 try{SF.on=false;
  const C=near(work),sm=C.ppl.filter(p=>p.role==='smith'),an=sm.find(p=>p.post&&p.post.k==='anvil'),fo=sm.find(p=>p.post&&p.post.k==='forge');
  info(town.name+': '+sm.map(p=>p.name+' '+(p.post?p.post.k:'-')+' '+p.mode).join(', '));
  ok(sm.length===2&&an&&fo,'the smithy of '+town.name+': its two smiths, one\'s post at its anvil, the other\'s at its fire');
  ok(sm.every(p=>TF.atPost(p)&&p.dir===p.post.dir),'at work they stand at their posts, facing their work');
  {const none=[];for(const h of t.TOWNS){if(!h.lots||!h.lots.some(l=>l.k==='smithy'&&l.st==='built'))continue;Kit.goTo(h.x,h.y+40);G.clock=t.DAY*work;TF.of.clear();counted(()=>TF.step(.05));const c=TF.of.get(h),ps=c?c.ppl.filter(p=>p.role==='smith').map(p=>p.post?.k):[];if(!ps.length||ps.some(k=>!k))none.push(h.name+' '+ps.join('/'))}
   Kit.goTo(town.x,town.y+40);G.clock=t.DAY*work;TF.of.clear();counted(()=>TF.step(.05));ok(!none.length,'whichever way a smithy faces, each smith has his post (a small place: one, at the anvil)'+(none.length?': none in '+none.join(', '):''))}
  // (kept in their yards, never two on one spot: one smith was drawn over the other; the owner, 2026-12-05)
  {let n=0,least=1e9,where='';for(const h of t.TOWNS){if(!h.lots||!h.lots.some(l=>l.k==='smithy'&&l.st==='built'))continue;Kit.goTo(h.x,h.y+40);TF.of.clear();counted(()=>TF.step(.05));const c=TF.of.get(h),ps=c?c.ppl.filter(p=>p.post):[];
    for(const a of ps)for(const b of ps)if(a.i<b.i&&a.post.lot===b.post.lot){n++;const d=Math.max(Math.abs(a.post.x-b.post.x),Math.abs(a.post.y-b.post.y));if(d<least){least=d;where=h.name}}}
   Kit.goTo(town.x,town.y+40);G.clock=t.DAY*work;TF.of.clear();counted(()=>TF.step(.05));
   ok(n>0&&least>=F.apart,'in every town with a smithy ('+n+' pairs) its two posts stand '+F.apart+' px apart at least (the nearest '+least.toFixed(1)+', '+where+')')}
  {const lot=an.post.lot,m=t.lotModel(town,lot),A=t.Hearths.anvil(m.img,m)||t.Hearths.seat(m,'anvil');// (its picture's anvil, else, round the back, its model's)
   ok(A&&Math.abs(an.post.at[1]-an.y)<14&&(an.post.at[0]-an.x)*an.dir>0&&Math.abs(an.post.at[0]-an.x)<12,'the first beside the anvil, its face just before him ('+(an.post.at[0]-an.x).toFixed(1)+' px aside, '+(an.y-an.post.at[1]).toFixed(1)+' px up)')}
  ok(an.where()==='at the anvil'&&fo.where()==='at the forge','where they are: at the anvil, at the forge');
  ok(F.greet.anvil.length&&F.greet.forge.length,'a greeting of their own');
  // ---- drawn: in a smith's look, hammering, sparks as each blow lands
  const cam={x:Math.floor(an.x-t.VW/2),y:Math.floor(an.y-t.VH/2)},V=t.vis(),cv=document.createElement('canvas');cv.width=t.VW;cv.height=t.VH;const c=cv.getContext('2d');
  const look=(p,ms)=>{performance.now=()=>ms;const e=[];counted(()=>TF.draw(e,cam,V));const E=e.find(o=>o.x===p.x&&o.y>=p.y);if(!E)return '';
   const o=setCtx(c);try{c.clearRect(0,0,cv.width,cv.height);counted(()=>E.f())}finally{setCtx(o)}return c.getImageData(0,0,cv.width,cv.height).data.join()};
  const Q=F.craft.anvil,shots=[0,1,2,3,4,5].map(i=>look(an,1e7+i*1000/Q.beat));
  ok(shots[0]&&new Set(shots).size>=3,'his figure as his blows rise and fall ('+new Set(shots).size+' looks over six beats)');
  {const p0=t.personAt('smith',an.race,an.v,0,null),p1=t.personAt('folk',an.race,an.v,0,null);ok(p0&&p1&&p0.toDataURL()!==p1.toDataURL(),'in a smith\'s look, not a townsman\'s')}
  {let lit=0;for(let n=0;n<6;n++){const o=setCtx(c);try{c.clearRect(0,0,cv.width,cv.height);TF.blow(an,Q,n+2+.4,cam)}finally{setCtx(o)}const d=c.getImageData(0,0,cv.width,cv.height).data;for(let i=3;i<d.length;i+=4)if(d[i])lit++}
   ok(lit>=6,'sparks off the anvil as each blow lands ('+lit+' px over 6 blows)')}
  {const H=t.Hearths;H.worked.delete(fo.post.lot);TF.blow(fo,F.craft.forge,3.2,cam);ok(H.worked.has(fo.post.lot),'the other works the fire: it flares')}
  ok(!draws,'drawn without the world\'s Math.random ('+draws+')');
  // ---- the day done: from their posts out by the door and home
  {const C2=near(work),s2=C2.ppl.filter(p=>p.role==='smith'),end=F.day.home[1]+.005;let out=0;
   counted(()=>{for(let f=work;f<end;f+=.01){G.clock=t.DAY*f;TF.step(.1)}G.clock=t.DAY*end;for(let i=0;i<900&&!s2.every(p=>p.hid);i++){TF.step(.1);out+=s2.filter(p=>!p.hid&&!TF.atPost(p)&&C2.walk.okAt(p.x,p.y)).length}});
   ok(s2.every(p=>p.hid)&&out>0,'the day done, they leave their posts by the door and go home ('+s2.filter(p=>p.hid).length+' of '+s2.length+' home)')}
  // ---- no posts: at the door as before
  F.work.smithy.at=undefined;{const C3=near(work),s3=C3.ppl.filter(p=>p.role==='smith');ok(s3.length&&s3.every(p=>!p.post&&!TF.atPost(p)),'with no posts given: at the smithy\'s door, as before')}
 }finally{F.work.smithy.at=at0;SF.on=sf0;performance.now=now0;Math.random=r0;TF.of.clear()}
 ok(!ERR.length,'no runtime errors'+(ERR.length?': '+ERR[0]:''));
});
