'use strict';
// The wind (the owner, 2026-11-29: "make the wind system so the grass not always sway, it should sway based on wind, same goes for
// trees with leaf falling and flow with the wind (but not too much)"; gfx/wind.js Wind, Leaves; data/weather.js WIND): its strength
// by the weather times its gusts, so the air of a clear day stands still between breezes and a storm never drops; its way by what
// falls, else the day's; the grass and the crops upright in still air, swaying by its strength, leaning downwind in a gale; a
// tree's crown moved a fine px or two, its foot still, a stone never; leaves let go by the trees in a wind, drifting downwind and
// falling, lying, fading, each from a pool; Ambient life off or still air: none. No Math.random.
Kit.suite(({ok,info})=>{const t=T,G=t.G,P=t.P,W=t.WIND,Wd=t.Wind,Lv=t.Leaves,WK=t.WEATHER_KINDS,A=t.AMBIENT,pn=performance.now,R0=Math.random,samp0=t.Weather.sample,on0=A.on;
 Kit.begin('soldier',1);Kit.clear();Kit.world();G.mode='world';G.modal=false;const [fx,fy]=Kit.field(t.TOWNS[0]);Kit.goTo(fx,fy);
 let now=pn.call(performance)+1000;const sky=k=>{t.Weather.sample=(x,y,out=new Float64Array(WK.length))=>{out.fill(0);out[WK.indexOf(k)]=1;return out}};
 try{performance.now=()=>now;
  // ---- its strength: the weather's, times its gusts
  {const over=k=>{sky(k);const v=[];for(let i=0;i<600;i++)v.push(Wd.read(P.x,P.y,1000+i*.5).s);return{lo:Math.min(...v),hi:Math.max(...v),still:v.filter(s=>s<W.calm).length/v.length}};
   const c=over('clear'),r=over('rain'),s=over('storm'),f=over('fog');
   ok(c.still>.3&&c.still<.9&&c.hi<=W.kinds.clear+1e-9&&c.hi>W.calm,'a clear day: the air stands still between breezes ('+Math.round(c.still*100)+'% of the time under '+W.calm+'; its most '+c.hi.toFixed(2)+')');
   ok(s.still===0&&s.hi>.95&&s.lo>=W.gust.lull[1]-1e-9&&r.still===0&&r.hi<s.hi&&f.still===1,'a storm never drops ('+s.lo.toFixed(2)+' to '+s.hi.toFixed(2)+'), rain blows steadily ('+r.lo.toFixed(2)+' to '+r.hi.toFixed(2)+'), fog hangs still');
   // (its way: what falls slants it; else the day's and the region's, held)
   sky('rain');const dr=Wd.read(P.x,P.y,5).d;sky('sandstorm');const ds=Wd.read(P.x,P.y,5).d;sky('clear');const d1=Wd.read(P.x,P.y,5).d,d2=Wd.read(P.x,P.y,500).d;
   ok(dr===-1&&ds===1&&Math.abs(d1)===1&&d1===d2,'its way: the rain\'s slant west, the sandstorm\'s east; on a clear day the day\'s own, held ('+d1+')')}
  // ---- the grass by it
  {const n=t.PX.flora.lean,leans=(s,d)=>{Wd.hold={s,d};const v=[];for(let q=0;q<40;q++){Wd.read(0,0,100+q*.37);for(let i=0;i<60;i++)v.push(Wd.grassLean(i*17,i*11,n))}return v},mean=v=>v.reduce((a,b)=>a+b,0)/v.length,part=v=>v.filter(Boolean).length/v.length;
   const still=leans(0,1),low=leans(W.calm-.01,1),breeze=leans(.3,1),gale=leans(1,1),west=leans(1,-1);
   ok(still.every(v=>v===0)&&low.every(v=>v===0),'in still air every clump stands upright (under '+W.calm+')');
   ok(part(breeze)>.02&&part(breeze)<part(gale)&&Math.max(...breeze.map(Math.abs))<=2,'a breeze stirs a few ('+Math.round(part(breeze)*100)+'% leaning, a px or two), a gale most ('+Math.round(part(gale)*100)+'%)');
   ok(mean(gale)>.5&&mean(west)<-.5&&gale.every(v=>Math.abs(v)<=n),'in a gale it leans downwind (east '+mean(gale).toFixed(2)+', west '+mean(west).toFixed(2)+' px on average), never past its most ('+n+')');
   // (the owner, 2026-11-29: "make sure grass sway with the wind directions, and less sway when there no wind": it rocked both ways
   //  about upright. Now always the wind's way, at any strength; and the lighter the air the fewer lean and the less they move)
   {const S=[.13,W.kinds.clear,.42,.7,1],E=S.map(s=>leans(s,1)),Wt=S.map(s=>leans(s,-1)),against=E.reduce((a,v)=>a+v.filter(x=>x<0).length,0)+Wt.reduce((a,v)=>a+v.filter(x=>x>0).length,0);
    ok(against===0&&E.every(v=>v.some(x=>x>0))&&Wt.every(v=>v.some(x=>x<0)),'at every strength a clump leans the wind\'s way or stands upright, none against it ('+against+' against, of '+E.length*2*E[0].length+' looks east and west)');
    // (how much it moves: a clump's lean changing from one look to the next, 0.37 s on)
    const stir=s=>{Wd.hold={s,d:1};let c=0,m=0;const was=[];for(let q=0;q<40;q++){Wd.read(0,0,100+q*.37);for(let i=0;i<60;i++){const v=Wd.grassLean(i*17,i*11,n);if(q){m++;if(v!==was[i])c++}was[i]=v}}return c/m},P1=E.map(part),M1=E.map(mean),St=S.map(stir);
    ok(P1.every((v,i)=>!i||v>P1[i-1])&&M1.every((v,i)=>!i||v>M1[i-1])&&P1[1]<.25&&St[0]<St[4]&&St[1]<St[4],'the lighter the air the fewer lean and the less: '+S.map((s,i)=>s+': '+Math.round(P1[i]*100)+'%, '+M1[i].toFixed(2)+' px').join('; ')+' (a clear day\'s most '+W.kinds.clear+': under a quarter of the clumps; changing a look '+St.map(v=>Math.round(v*100)+'%').join(', ')+')')}
   Wd.hold={s:.7,d:1};Wd.read(0,0,50);const crop=t.CropWind.phase(80,80,'wheat',50),veg=Array.from({length:40},(_,i)=>Math.abs(t.CropWind.phase(80,80,'veg',i*.5))),wh=Array.from({length:40},(_,i)=>Math.abs(t.CropWind.phase(80,80,'wheat',i*.5)));
   ok(Math.max(...wh)>=Math.max(...veg)&&Math.max(...wh)>0&&Math.abs(crop)<=t.CropWind.lean,'the crops by the same wind, wheat more than broad leaves')}
  // ---- what stands
  {const tree={kind:'tree',x:300,y:200},rock={kind:'boulder',x:300,y:200},bush={kind:'bush',x:300,y:200},sh=(p,s,d)=>{Wd.hold={s,d};const v=[];for(let q=0;q<200;q++){Wd.read(0,0,q*.31);v.push(Wd.shift(p))}return v},mean=v=>v.reduce((a,b)=>a+b,0)/v.length;
   const calm=sh(tree,W.tree.from-.01,1),br=sh(tree,.45,1),ga=sh(tree,1,1),gw=sh(tree,1,-1),st=sh(rock,1,1),bu=sh(bush,1,1);
   ok(calm.every(v=>v===0)&&st.every(v=>v===0),'a tree stands still under '+W.tree.from+'; a stone in any wind');
   ok(br.some(Boolean)&&br.filter(Boolean).length<br.length*.7&&Math.max(...br.map(Math.abs))===1,'in a fresh wind its crown stirs a fine px now and then ('+Math.round(br.filter(Boolean).length/br.length*100)+'% of the time)');
   ok(Math.max(...ga.map(Math.abs))<=W.tree.most&&mean(ga)>.3&&mean(gw)<-.3&&mean(bu.map(Math.abs))<=mean(ga.map(Math.abs)),'in a gale it leans downwind, '+W.tree.most+' fine px at most ("not too much"); a bush less');
   ok(![...br,...ga,...bu].some(v=>v<0)&&!gw.some(v=>v>0),'and never against the wind, as the grass');
   // (laid: whole in still air; its foot still, its crown moved)
   const c=t.ctx,di=c.drawImage,calls=[];c.drawImage=function(...a){calls.push(a)};
   try{const im=document.createElement('canvas');im.width=20;im.height=40;Wd.lay(im,100,50,10,20,2,0);const one=calls.length;calls.length=0;Wd.lay(im,100,50,10,20,2,2);
    const foot=calls.find(a=>a[2]+a[4]===40),top=calls.find(a=>a[2]===0);
    ok(one===1&&calls.length===3&&foot&&foot[5]===100&&top&&top[5]===101&&calls.reduce((n,a)=>n+a[4],0)===40,'laid whole in still air; in a wind its foot where it stood, its crown '+(top[5]-100)+' px over (2 fine px), no row lost')}
   finally{delete c.drawImage;if(c.drawImage!==di)c.drawImage=di}}
  // ---- leaves
  {const im=document.createElement('canvas');im.width=24;im.height=40;const g=im.getContext('2d');g.fillStyle='#4a8a3a';g.fillRect(2,0,20,16);g.fillStyle='#35682a';g.fillRect(4,4,10,6);g.fillStyle='#5a4030';g.fillRect(10,16,4,24);
   const bare=document.createElement('canvas');bare.width=24;bare.height=40;bare.getContext('2d').fillRect(10,0,4,40);
   const trees=()=>{for(let i=0;i<30;i++)Lv.seen({kind:'tree',x:P.x-80+i*6,y:P.y+(i%5)*8,s:im})},cam={x:P.x-200,y:P.y-100},pool=Lv.pool;let n=0;
   const run=(secs,feed=true)=>{for(let i=0;i<secs*20;i++){now+=50;if(feed)trees();Lv.frame(cam)}};
   A.on=true;t.AMBV.q=4242;Math.random=()=>{n++;return R0()};
   ok(t.climAt(P.x,P.y)==='grass'&&Lv.colOf(im)&&Lv.colOf(im).every(c=>/^#[0-9a-f]{6}$/.test(c))&&Lv.colOf(bare)===null,'a leaf takes its tree\'s own green, a little lighter ('+Lv.colOf(im).join(', ')+'); a bare trunk lets none go');
   Wd.hold={s:W.leaf.from-.02,d:1};Wd.read(0,0);run(4);const calm=Lv.list.length;
   Wd.hold={s:1,d:1};Wd.read(0,0);Lv.t=0;run(2);const first=Lv.list.filter(o=>o.z>3),x0=first.map(o=>o.x),z0=first.map(o=>o.z);run(1);
   const drift=first.filter((o,i)=>o.x>x0[i]).length,fell=first.filter((o,i)=>o.z<z0[i]).length;run(6);const many=Lv.list.length;
   ok(calm===0&&first.length>0&&fell===first.length&&drift>=first.length*.8&&many<=W.leaf.most&&many>3,'under '+W.leaf.from+' none falls; in a gale the trees let leaves go, each falling and drifting downwind ('+first.length+' at first, '+many+' in the air and on the ground after 7 s, '+W.leaf.most+' at most)');
   ok(pool.out===Lv.list.length&&pool.made<=W.leaf.most+2,'each leaf is taken from the pool and no more made than are ever out at once ('+pool.made+' made, '+pool.out+' out)');
   const made=pool.made;run(W.leaf.rest+16,false);ok(Lv.list.length===0&&pool.out===0&&pool.idle>0&&pool.made===made,'landed, a leaf lies a moment, fades and is given back (all '+pool.idle+' idle again)');
   // (riding the wind (the owner, 2026-11-29: "Leaf fall out from trees looks weird fix it, make it flow with the wind more"): leaves
   //  let go with the wind held at s (a dozen times as many, to have enough): those up a while go at its speed (each by its own share), a breeze's slower;
   //  landed a while, a gale skitters them on along the ground, a breeze leaves them lying)
   {const rate=W.leaf.rate,ride=s=>{Wd.hold={s,d:1};Wd.read(0,0);pool.drain(Lv.list);Lv.t=0;run(5);
      const up=Lv.list.filter(o=>o.z>1&&o.t>1.2),v=up.reduce((a,o)=>a+o.vx/o.k,0)/Math.max(1,up.length),grd=Lv.list.filter(o=>o.z===0&&o.t-o.land>1.2);
      return{n:up.length,v,want:W.leaf.air+W.leaf.wind*s,skid:grd.filter(o=>Math.abs(o.vx)>2).length,grd:grd.length}};
    W.leaf.rate=rate*12;let gale,breeze;try{gale=ride(1);breeze=ride(.35)}finally{W.leaf.rate=rate;pool.drain(Lv.list)}Wd.hold={s:1,d:1};
    ok(gale.n>2&&breeze.n>2&&Math.abs(gale.v/gale.want-1)<.2&&Math.abs(breeze.v/breeze.want-1)<.2&&gale.v>breeze.v*2,'in the air a leaf goes with the wind: '+gale.v.toFixed(1)+' px a second in a gale (the wind '+gale.want+'), '+breeze.v.toFixed(1)+' in a breeze ('+breeze.want.toFixed(1)+'; '+gale.n+' and '+breeze.n+' leaves)');
    ok(gale.grd>0&&breeze.grd>0&&gale.skid>=gale.grd*.8&&breeze.skid===0,'landed, a gale skitters it on along the ground ('+gale.skid+' of '+gale.grd+'), a breeze leaves it lying ('+breeze.grd+' lying)')}
   Wd.read(0,0);run(2);const some=Lv.list.length;A.on=false;trees();Lv.frame(cam);const off=Lv.list.length;A.on=true;Math.random=R0;
   ok(some>0&&off===0&&n===0,'Ambient life off: none; and no Math.random drawn ('+n+')')}
  // ---- the wind seen: streaks (the owner, 2026-11-29: "Can you add the wind effect?")
  {const Gu=t.Gusts,S=W.streak,cam={x:P.x-200,y:P.y-100},run=secs=>{for(let i=0;i<secs*20;i++){now+=50;Gu.frame(cam)}};let n=0;A.on=true;Math.random=()=>{n++;return R0()};
   Wd.hold={s:S.from-.02,d:1};Wd.read(0,0);Gu.t=0;run(3);const calm=Gu.list.length;
   Wd.hold={s:1,d:1};Wd.read(0,0);run(2);const some=Gu.list.slice(),x0=some.map(o=>o.x);run(.2);const east=some.filter((o,i)=>o.x>x0[i]).length;
   Wd.hold={s:1,d:-1};Wd.read(0,0);Gu.pool.drain(Gu.list);run(1.5);const w0=Gu.list.slice(),xw=w0.map(o=>o.x);run(.2);const west=w0.filter((o,i)=>o.x<xw[i]).length;
   ok(calm===0&&some.length>=2&&some.length<=S.most&&east>=some.length-2&&w0.length>0&&west>=w0.length-2,'under '+S.from+' no streak; in a gale they sweep downwind across the view, east or west as it blows ('+some.length+' at once, '+S.most+' at most)');
   Wd.hold={s:0,d:1};Wd.read(0,0);run(3);const gone=Gu.list.length,idle=Gu.pool.idle;Wd.hold={s:1,d:1};Wd.read(0,0);run(1);A.on=false;Gu.frame(cam);const off=Gu.list.length;A.on=true;Math.random=R0;
   ok(gone===0&&idle>0&&Gu.pool.out===0&&off===0&&n===0,'the wind dropped, they fade and are given back to their pool; Ambient life off: none; no Math.random ('+n+')')}
  // ---- the switch
  {Wd.hold=null;W.on=false;const N=Wd.read(P.x,P.y);ok(N.sway===1&&N.tree===0,'WIND.on false: the grass sways by one steady wind, nothing else moves');W.on=true}
  // ---- on the map's frame
  {Wd.hold={s:1,d:1};let err='';try{for(let i=0;i<6;i++){now+=50;t.drawWorld()}}catch(e){err=e.message}ok(!err&&Wd.now.s===1,'the map draws in a gale'+(err?' ('+err+')':''))}
 }finally{performance.now=pn;Math.random=R0;t.Weather.sample=samp0;Wd.hold=null;W.on=true;A.on=on0;Lv.pool.drain(Lv.list);t.Gusts.pool.drain(t.Gusts.list)}
});
