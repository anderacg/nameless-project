'use strict';
// Pools (core/pool.js; the owner, 2026-11-29: "make it generic and profile first"): Pool, things that live as long as they live
// (take, give, sweep, drain; idle ones kept at most); FramePool, a frame's things let go together (rewind, take: the same ones in the
// same order every frame); each counting itself, listed by its name in Pools.all.
Kit.suite(({ok,info})=>{const t=T,Pool=t.Pool,FramePool=t.FramePool,Pools=t.Pools;
 try{
  // ---- Pool: taken, given back, handed out again
  {let built=0;const p=new Pool('zz spark',()=>({x:0,y:0,id:++built}),3),a=p.take(),b=p.take();
   ok(built===2&&a!==b&&p.made===2&&p.out===2&&p.idle===0,'take makes a new one while none is idle (2 made, 2 out)');
   p.give(a);const c=p.take();ok(c===a&&built===2&&p.out===2&&p.idle===0,'one given back is the next one taken: none made');
   // (sweep: a filter in place, the refused given back)
   const list=[];for(let i=0;i<6;i++){const o=p.take();o.x=i;list.push(o)}const same=list,got=p.sweep(list,o=>o.x%2===0);
   ok(got===same&&list.length===3&&list.map(o=>o.x).join()==='0,2,4'&&p.idle===3,'sweep keeps the list\'s own array, its kept members in order, the rest given back ('+list.map(o=>o.x).join()+'; '+p.idle+' idle)');
   // (idle kept at most: the rest left to the collector)
   p.drain(list);ok(list.length===0&&p.idle===3&&p.most===3,'drain gives all back and empties the list; idle ones kept at most '+p.most);
   const m=p.made,r=[];for(let i=0;i<3;i++)r.push(p.take());ok(p.made===m&&new Set(r).size===3,'the idle ones are handed out before any is made')}
  // ---- FramePool: the same ones in the same order every frame
  {let built=0;const f=new FramePool('zz entry',()=>({x:0,f:null,id:++built})),one=[];f.rewind();for(let i=0;i<5;i++)one.push(f.take());
   f.rewind();const two=[];for(let i=0;i<3;i++)two.push(f.take());
   ok(built===5&&two.every((o,i)=>o===one[i])&&f.out===3&&f.idle===2&&f.made===5,'a frame takes, the next rewinds and is handed the same ones in order (5 made, 3 out, 2 idle)');
   f.rewind();for(let i=0;i<8;i++)f.take();ok(built===8&&f.made===8,'a bigger frame makes only what it lacks (8 made)')}
  // ---- listed by name, counted
  ok(Pools.all.get('zz spark')instanceof Pool&&Pools.all.get('zz entry')instanceof FramePool&&/zz spark \d+ out, \d+ idle, \d+ made/.test(Pools.report()),'each is listed by its name and counts itself (Pools.all, Pools.report)');
  info('the game\'s pools: '+[...Pools.all.keys()].filter(k=>!k.startsWith('zz')).join(', '));
 }finally{Pools.all.delete('zz spark');Pools.all.delete('zz entry')}
});
