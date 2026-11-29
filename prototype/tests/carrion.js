'use strict';
// Carrion birds (the owner, 2026-11-29: "Can you make crow react slower? Not every time the battle ends it should also drop down to
// corpse not just flying in circle above ... it has to have more realistic behavior"; gfx/carrion.js CARRION, Carrion, CarrionBird):
// none over a fight while it lasts; after it, not always (by its bodies), not at once (game hours on, by day), one at a time; each
// flies in from beyond the view, circles lower, comes down by a body no other is at and no one is near, feeds with its head down and
// a hop now and then; flushed by anyone coming near, it circles and comes down again, a few times, then is off; fed, it flies off.
// In the battle screen the same birds once it is over. Its own PRNG, never Math.random.
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,P=t.P,W=t.W,A=t.AMBIENT,AV=t.AMBV,C=t.CARRION,Car=t.Carrion,pn=performance.now,on0=A.on,R0=Math.random;let now=pn.call(performance)+1000;
 Kit.begin('soldier',1);Kit.clear();Kit.world();G.mode='world';G.modal=false;G.encCool=1e9;
 const [fx,fy]=Kit.field(t.TOWNS[0]);Kit.goTo(fx,fy);
 try{performance.now=()=>now;A.on=true;AV.q=4242;G.clock=t.DAY*.3;
  const frames=n=>{for(let i=0;i<n;i++){now+=100;t.drawWorld()}},all=()=>true,place={x:P.x+40,y:P.y+20};frames(3);
  const lay=n=>{t.Carcass.list.length=0;for(let i=0;i<n;i++)t.Carcass.list.push(t.asCarcass({cc:1,x:place.x-12+i*12,y:place.y+(i%2)*6,type:'militia',face:1,day:G.day+t.Clock.frac,items:[]}))};
  const meal=(roll=0)=>{AV.meals.clear();t.ambRemains(place);const m=[...AV.meals.values()][0];m.roll=roll;return m};
  // (its birds stepped by hand, dt a step, till f says so or n steps are done: the states each went through)
  const run=(m,n,F=[],f=null)=>{const seen=m.birds.map(()=>[]);for(let i=0;i<n;i++){Car.step(.1,F,all);m.birds.forEach((b,k)=>{const s=seen[k]||(seen[k]=[]);if(s[s.length-1]!==b.st)s.push(b.st)});if(f&&f(m))break}return seen};
  // ---- not at once, and not always
  lay(3);{const m=meal(0),h=t.Clock.hours();run(m,100);
   ok(m.due-h>=C.arrive[0]-1e-9&&m.due-h<=C.arrive[1]+1e-9&&!m.birds.length,'none at once: the first is due '+(m.due-h).toFixed(1)+' game hours after the fight ('+C.arrive.join(' to ')+'), none before');
   const few=meal(.99);few.due=h-1;run(few,100);const none=meal(.5);t.Carcass.list.length=0;none.due=h-1;run(none,100);
   lay(3);const some=meal(.5);some.due=h-1;run(some,3);
   ok(!few.birds.length&&few.come===false&&!none.birds.length&&some.come===true&&some.birds.length===1,'not every time: by its bodies ('+C.chance[0]+' with none, +'+C.chance[1]+' a body, '+C.chance[2]+' at most): a roll of .5 brings them to three bodies, not to an empty field')}
  // ---- one at a time, each from beyond the view, round and down to a body of its own, feeding
  lay(3);{const m=meal(0);m.due=t.Clock.hours()-1;Car.step(.1,[],all);const b=m.birds[0],far=Math.hypot(b.x-place.x,b.y-place.y);
   ok(m.birds.length===1&&m.most===2&&b.st==='come'&&far>=t.vis()*.69&&b.alt>=C.alt[0],'the first comes alone, from beyond your view ('+Math.round(far)+' px off, '+Math.round(b.alt)+' px up); '+m.most+' at most to three bodies');
   const t0=b.t;let second=null,low=1e9,top=b.alt;const seen=run(m,1500,[],q=>{if(q.birds.length>1&&second==null)second=q.birds[0].t-t0;if(b.st==='circle')low=Math.min(low,b.alt);return q.birds.length>1&&q.birds.every(z=>z.st==='feed')});
   const two=m.birds.slice(),bodies=Car.bodies(m),by=z=>Math.min(...bodies.map(c=>Math.hypot(c.x-z.x,(c.y-z.y)*2)));
   ok(second>=C.gap[0]-.2&&seen[0].join()==='come,circle,drop,feed','the second '+second.toFixed(1)+' s behind it; each flies in, circles, comes down and feeds ('+seen[0].join(' > ')+')');
   ok(low<top-2&&two.length===2&&two.every(z=>z.st==='feed'&&z.alt===0&&!z.air&&by(z)<=C.reach+1)&&two[0].spot!==two[1].spot,'it circles lower ('+Math.round(top)+' to '+Math.round(low)+' px), then down on the ground by a body, no two by the same (each '+two.map(z=>by(z).toFixed(1)).join(', ')+' px from one)');
   // (its pictures: on the wing its species' from above; down, from the side, head up and head down)
   const S=t.ambSpr(),airP=S.air.crow,downP=S.down.crow.flat(),pics=new Set();for(let i=0;i<40;i++){two[0].t+=.15;pics.add(two[0].pic(false))}
   ok([...pics].every(p=>downP.includes(p))&&pics.size>=2&&S.down.vulture[0][0].width===9&&S.down.crow[0][0].width===5&&S.down.raven===S.raven,'down, it is drawn from the side, its head up and down as it tears ('+pics.size+' pictures; a crow 5 px, a vulture 9)');
   // ---- anyone coming near flushes it; it circles and comes down again once it is quiet
   const z=two[0],F=[{x:z.x+6,y:z.y}];Car.step(.1,F,all);const up=z.st==='flush';run(m,30,F);const round=z.st==='circle'&&z.alt>0;
   const again=run(m,600,[],()=>z.st==='feed');
   ok(up&&round&&z.st==='feed'&&z.backs===1,'someone within '+C.scare+' px: it is up and away, circles, and comes down again once it is quiet (flushed '+z.backs+' time)');
   // (someone staying by the bodies: it circles, never comes down, and is off)
   const stay=[{x:place.x,y:place.y}];Car.step(.1,stay,all);const st2=run(m,900,stay,q=>!q.birds.includes(z));
   ok(!m.birds.includes(z),'with someone staying by the fallen it does not come down, and is off after a while');
   // ---- fed, it flies off
   lay(3);const m2=meal(0);m2.due=t.Clock.hours()-1;const s2=run(m2,3000,[],q=>q.sent>=1&&!q.birds.length||q.sent>q.most);
   ok(s2[0].join()==='come,circle,drop,feed,leave','fed, it flies off ('+s2[0].join(' > ')+')')}
  // ---- its coming down in step with its way (the owner, 2026-11-29: "birds etc when droping to the ground it not sync, the position
  //  shift a lot"): its height by the way it has left, so it touches down as it arrives: never on the ground short of its place,
  //  never over its place still in the air, never climbing as it comes down
  lay(3);{const m=meal(0);m.due=t.Clock.hours()-1;let skim=0,hover=0,up=0,drops=0,last=null;run(m,1500,[],q=>{const b=q.birds[0];if(b&&b.st==='drop'){drops++;const d=Math.hypot(b.to.x-b.x,b.to.y-b.y);if(b.alt<=0&&d>1.5)skim++;if(d<1&&b.alt>1)hover++;if(last!=null&&b.alt>last+1e-9)up++;last=b.alt}return b&&b.st==='feed'});
   ok(drops>=2&&!skim&&!hover&&!up&&m.birds[0].alt===0,'it comes down by the way it has left: on the ground as it arrives ('+drops+' steps down; '+skim+' skimming, '+hover+' hanging over its place, '+up+' climbing)')}
  // ---- by day only, only where you see, none to bones; the switch
  lay(3);{const m=meal(0);m.due=t.Clock.hours()-1;G.clock=t.DAY*.75;run(m,60);const night=m.birds.length;G.clock=t.DAY*.3;
   const farM=meal(0);farM.x=P.x+5000;farM.due=t.Clock.hours()-1;run(farM,60);const far=farM.birds.length;
   for(const c of t.Carcass.list)c.day=G.day+t.Clock.frac-t.BODY_ROT.bones-.01;const bones=meal(0);const nb=Car.bodies(bones).length;lay(3);
   const off=meal(0);off.due=t.Clock.hours()-1;C.on=false;run(off,60);const offN=off.birds.length;C.on=true;
   ok(!night&&!far&&!nb&&!offN,'none new by night, none where you do not see, none to bones; CARRION.on false: none')}
  // ---- on the map's frame: drawn, no Math.random
  lay(3);{const m=meal(0);m.due=t.Clock.hours()-1;let n=0,err='';Math.random=()=>{n++;return R0()};run(m,700,[],q=>q.birds.some(z=>z.st==='feed')&&q.birds.some(z=>z.air));Math.random=R0;
   const ents=[];Car.ground(ents,{x:0,y:0});let air=0;Car.air(()=>air++);try{frames(4)}catch(e){err=e.message}
   ok(n===0&&ents.length>=1&&ents.every(e=>e.nf&&Object.keys(e).every(k=>k in t.WORLD_ENT))&&air>=1&&!err,'those down are drawn by their feet with everyone ('+ents.length+'), those up in the air ('+air+'); no Math.random; the map draws'+(err?' ('+err+')':''))}
  // ---- none over a fight while it lasts
  {AV.meals.clear();AV.list.length=0;W.fights=[{id:'zz',x:place.x,y:place.y,sides:[[],[]]}];const anc=t.ambAnchors();W.fights=[];
   ok(!anc.some(a=>a[0]==='fzz')&&!anc.some(a=>String(a[0]).startsWith('m')),'no crows stand circling over a fight, nor over its fallen')}
  // ---- the battle screen, once it is over
  {Kit.world();G.enc={kind:'party',ref:{cool:0,x:P.x+40,y:P.y},list:['militia','militia']};t.startBattle({enemies:['militia','militia'],tournament:false,deploy:false});const Bt=t.B,v=t.camView(),w0=C.battle.chance;
   const far=[0,1,2,3].map(i=>({x:v.x+v.w*(.2+.2*i),y:v.y+v.h*.8})).filter(c=>!Bt.units.some(u=>Math.hypot(u.x-c.x,u.y-c.y)<C.battle.clear+10));Bt.corpses=far.slice(0,2);
   try{AV.bt=null;C.battle.chance=0;Bt.over=true;t.ambientBattle();const no=!AV.bt.meal;
    AV.bt=null;C.battle.chance=1;t.ambientBattle();const M=AV.bt.meal,first=M&&M.birds.length;let fed=false;for(let i=0;i<900&&!fed;i++){now+=100;t.ambientBattle();fed=M.birds.some(b=>b.st==='feed')}
    const b=M.birds.find(z=>z.st==='feed');
    ok(far.length>=2&&no&&M&&first===0&&fed&&Bt.corpses.some(c=>Math.hypot(c.x-b.x,c.y-b.y)<=C.reach*C.battle.scale+1),'in the battle screen, once it is over: none at once, then a bird down on the fallen (and none when the roll says so)')}
   finally{C.battle.chance=w0;Bt.over=true;Bt.endT=0;window.eval('B=null');t.fieldDone();Kit.world()}}
 }finally{performance.now=pn;Math.random=R0;A.on=on0;C.on=true;AV.meals.clear();t.Carcass.list.length=0}
});
