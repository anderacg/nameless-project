'use strict';
// Single walkers on the one list (world/footgrid.js FootGrid, FootWalk; the owner, 2026-12-25: "Yes, bring the single walkers onto
// the same list"): whoever is one point on the map (a worker, a herd, a hunter, a beast, a band not marched man by man, the watch)
// walks round what the marching army walks round, laid by the same rule; a holding's people keep their streets clear of it. What
// was walked through before: a worker his own barn, a hunter the hall, a townsman a cart, a well, a garden.
Kit.suite(({ok,info})=>{const t=T,TL=t.TILE,W=t.W,P=t.P,FG=t.FootGrid,FW=t.FootWalk,S=t.FOOT_WALK;Kit.begin('soldier',1);Kit.clear();Kit.world({encCool:1e9});
 const open=(x,y)=>t.walkAt(x,y)&&!FG.at(x,y)&&!t.TownWall.at(Math.floor(x/TL),Math.floor(y/TL));
 // (a building with open ground straight above and below its middle, m px clear of it: [holding, lot, its footing's box])
 const span=f=>{const x0=Math.min(...f.map(r=>r.x)),y0=Math.min(...f.map(r=>r.y)),x1=Math.max(...f.map(r=>r.x+r.w)),y1=Math.max(...f.map(r=>r.y+r.h));return{x0,y0,x1,y1,cx:(x0+x1)/2}},
  lane=(b,m)=>{for(let y=b.y0-m;y<=b.y1+m;y+=2)if(!t.walkAt(b.cx,y))return false;return open(b.cx,b.y0-m)&&open(b.cx,b.y1+m)};
 let H=null;for(const h of t.TOWNS){for(const l of h.lots||[]){if(l.k!=='house'||l.st!=='built')continue;const f=t.lotFooting(h,l);if(!f.length)continue;const b=span(f);if(b.x1-b.x0>12&&lane(b,14)){H={h,l,f,b};break}}if(H)break}
 const {h,l,f,b}=H;Kit.goTo(b.cx+40,b.y1+40);
 // ---- the same list, laid by the same rule
 {const cs=S.cell,x0=Math.floor((b.x0-40)/cs)*cs,y0=Math.floor((b.y0-40)/cs)*cs,C=Math.ceil((b.x1-b.x0+80)/cs),R=Math.ceil((b.y1-b.y0+80)/cs),g=t.layFootings(t.Footings.in(x0,y0,x0+C*cs,y0+R*cs),x0,y0,C,R,cs,new Uint8Array(C*R));
  let same=0,shut=0,inside=0;for(let r=0;r<R;r++)for(let c=0;c<C;c++){const v=FG.at(x0+(c+.5)*cs,y0+(r+.5)*cs);if(g[r*C+c]){shut++;if(v===1)same++}else if(v===1)same=-1e9;else if(v===2)inside++}
  ok(shut>8&&same===shut,'the single walkers\' ground is the marching army\'s list, laid by its rule (layFootings): '+same+' of '+shut+' cells shut round a house of '+h.name+', none more');
  ok(inside>0&&f.every(r=>FG.at(r.x+r.w/2,r.y+r.h/2)===1),'a house\'s floor within its walls is inside it ('+inside+' cells), its footings shut');
  ok(FG.at(b.cx,b.y0-14)===0&&FG.at(b.cx,b.y1+14)===0&&FG.at(-5,-5)===0,'open ground before and behind it; off the map nothing')}
 // ---- kept true: a building gone, a view turned
 {const st=l.st,r=f[0],x=r.x+r.w/2,y=r.y+r.h/2,t0=t.Time.t;l.st='ruined';try{const stale=FG.at(x,y);t.Time.t=t0+S.every+.01;const now=FG.at(x,y);
   ok(stale===1&&now===0,'a building fallen to ruin stands in no one\'s way within '+S.every+' s (a ruin is stepped over: MARCH_FOOT.free)')}finally{l.st=st;delete l._ft;t.Time.t=t0+2*S.every+.02;FG.at(x,y)}
  ok(FG.at(x,y)===1,'and raised again, it stands again');
  const on=S.on,pf=t.PATHS.footing;S.on=false;const a=FG.at(x,y);S.on=on;t.PATHS.footing=false;const c=FG.at(x,y);t.PATHS.footing=pf;ok(a===0&&c===0,'the rule off (FOOT_WALK.on, PATHS.footing): nothing stands for them')}
 // ---- a walker goes round it
 // (back: the steps that turned back on the one before, more than 150 degrees: a sway on the spot; a corner turned is none)
 const go=(o,gx,gy,n,opt={})=>{let inn=0,moved=0,pass=false,back=0,px=0,py=0;const was=FG.at(o.x,o.y);let out=!was;for(let i=0;i<n&&Math.hypot(gx-o.x,gy-o.y)>1.5;i++){const d=Math.hypot(gx-o.x,gy-o.y),x=o.x,y=o.y;
    if(opt.travel)t.Router.travel(o,{x:gx,y:gy},Math.min(d,.6));else t.walk(o,gx-o.x,gy-o.y,Math.min(d,.6),opt.ok,opt.foot);const mx=o.x-x,my=o.y-y;moved+=Math.hypot(mx,my);if(mx*px+my*py<-.87*Math.hypot(mx,my)*Math.hypot(px,py)-1e-9)back++;px=mx;py=my;
    const v=FG.at(o.x,o.y);if(!v)out=true;else if(out)inn++;if(FW.held.get(o)?.pass)pass=true}
   return{inn,moved,pass,back,left:Math.hypot(gx-o.x,gy-o.y)}};
 {const o={x:b.cx,y:b.y1+14},r=go(o,b.cx,b.y0-14,1500),straight=b.y1-b.y0+28;
  ok(r.left<=1.5&&r.inn===0&&!r.pass,'a walker sent straight through a house goes round it: steps inside '+r.inn+', there after '+Math.round(r.moved)+' px (straight: '+Math.round(straight)+')');
  ok(r.back===0&&r.moved<straight*2.5,'by the way found round it, its corners cut: '+r.back+' steps turned back on the one before (sliding by the nearest heading, it swayed on the spot at the wall)');
  const o2={x:b.cx,y:b.y0-14},r2=go(o2,b.cx,b.y1+14,1500);ok(r2.left<=1.5&&r2.inn===0&&!r2.pass&&r2.back===0,'and back the other way: steps inside '+r2.inn+', turned back '+r2.back);
  const o3={x:b.cx,y:b.y1+14},r3=go(o3,b.cx,b.y0-14,1500,{travel:true});ok(r3.left<=1.5&&r3.inn===0&&r3.back===0,'one led by the router (its way found by tiles, through the house) goes round it too: steps inside '+r3.inn+', turned back '+r3.back)}
 // ---- from within, out; into the thing his goal is in
 {let q=null;for(let y=b.y0;y<b.y1&&!q;y+=2)for(let x=b.x0;x<b.x1;x+=2)if(FG.at(x,y)===2){q={x,y};break}
  const o={x:q.x,y:q.y},r=go(o,b.cx,b.y1+14,400);ok(r.left<=1.5&&!r.pass,'one inside a house (a man out of his door) walks out of it freely');
  // (its lowest footing, its middle: from below, the line on to it lies in the house from its wall on)
  const w=f.slice().sort((u,v)=>(v.y+v.h)-(u.y+u.h))[0],gx=w.x+w.w/2,gy=w.y+w.h/2,o2={x:gx,y:b.y1+14},r2=go(o2,gx,gy,400);
  ok(FG.at(gx,gy)===1&&r2.left<=1.5&&!r2.pass,'one whose goal is in the house walks in to it, not held up');
  const o3={x:gx,y:b.y1+14};let barred=0;for(let i=0;i<200;i++){const y=o3.y;t.walk(o3,0,-1,.6);if(FG.at(o3.x,o3.y))barred++}ok(barred===0,'a heading alone (one px long: a herd\'s) is no goal: it is kept out')}
 // ---- a yard fenced on three sides, a nook: the way out and round is found (sliding along the fence, he paced to and fro for good)
 {let q=null;for(let r=40;r<400&&!q;r+=24)for(let a=0;a<6.28&&!q;a+=.5){const x=Math.round(h.x+Math.cos(a)*r),y=Math.round(h.y+Math.sin(a)*r);let free=true;for(let v=-52;v<=52&&free;v+=4)for(let u=-52;u<=52;u+=4)if(!open(x+u,y+v)){free=false;break}if(free)q={x,y}}
  const cup=[{x:q.x-24,y:q.y-12,w:48,h:4},{x:q.x-24,y:q.y-12,w:4,h:36},{x:q.x+20,y:q.y-12,w:4,h:36}],kind={name:'test cup',boxes:()=>cup,sig(){}},px=P.x,py=P.y;
  t.Footings.kinds.push(kind);FG.map.clear();P.x=q.x+30;P.y=q.y+30;
  try{const o={x:q.x,y:q.y+4},r=go(o,q.x,q.y-40,3000);
   ok(FG.at(q.x,q.y-10)===1&&FG.at(q.x,q.y)===0&&r.left<=1.5&&r.inn===0&&!r.pass&&r.back<=1&&r.moved<44*4,'one in a yard fenced on three sides, his goal beyond its back fence, walks out by its open side and round: steps inside '+r.inn+', turned back '+r.back+', '+Math.round(r.moved)+' px (straight: 44)');
   const o2={x:q.x,y:q.y+4},r2=go(o2,q.x,q.y-40,3000,{travel:true});ok(r2.left<=1.5&&r2.inn===0&&r2.back<=1,'and one led by the router: steps inside '+r2.inn+', turned back '+r2.back+', '+Math.round(r2.moved)+' px');
   const o3={x:q.x,y:q.y+4};for(let i=0;i<60&&!FW.led(o3);i++)t.walk(o3,q.x-o3.x,q.y-40-o3.y,.6);const led=FW.led(o3);t.walk(o3,60,0,.6);ok(led&&!FW.led(o3),'led round it from the step he is barred; his goal moved elsewhere ('+S.aim+' px and more), he is led no more');
   // (on a way of the router's he makes for the point of that way S.beyond px on along it, further on where that lies in a thing,
   // not for its end: router.js wayBeyond. Made 40 px here, within the ground known open; a way of tiles straight up from him)
   {const b0=S.beyond,o5={x:q.x,y:q.y+4},path=[],far5={x:q.x,y:q.y-400};for(let k=1;k<=10;k++)path.push(Math.floor((q.y+4-k*TL)/TL)*t.MW+Math.floor(q.x/TL));
    try{S.beyond=40;const r5={path,pi:0,li:1,legs:[0]},p5=t.wayBeyond(o5,r5,far5),d5=Math.hypot(p5.x-o5.x,p5.y-o5.y),y5=p5.y,a5=FG.at(p5.x,p5.y);
     cup.push({x:q.x-12,y:y5-6,w:24,h:12});FG.map.clear();const r6={path,pi:0,li:1,legs:[0]},p6=t.wayBeyond(o5,r6,far5),y6=p6.y,a6=FG.at(p6.x,p6.y);cup.pop();FG.map.clear();
     ok(p5!==far5&&r5.bi>=0&&a5===0&&d5>30&&d5<=40.5&&y5<q.y-12&&a6===0&&y6<y5-6,'on a way of the router\'s he makes for the point of it FOOT_WALK.beyond px on along it ('+d5.toFixed(1)+' px from him at 40, beyond the fence), further on where that lies in a thing ('+(y5-y6).toFixed(1)+' px on, past one put there), not for its end 400 px off')}
    finally{S.beyond=b0}}
   // (one standing in a thing his goal is not in goes out of it by the nearest way, not along inside it: a box 40 by 12, he 2 px
   // in from its south side at its west end, his goal off its east end)
   {cup.push({x:q.x-20,y:q.y+30,w:40,h:12});FG.map.clear();
    try{const o6={x:q.x-16,y:q.y+40},a6=FG.at(o6.x,o6.y);let in6=0,i6=0;for(;i6<400&&Math.hypot(q.x+36-o6.x,q.y+36-o6.y)>1.5;i6++){t.walk(o6,q.x+36-o6.x,q.y+36-o6.y,.6);if(FG.at(o6.x,o6.y))in6++}
     ok(a6===1&&in6<=8&&Math.hypot(q.x+36-o6.x,q.y+36-o6.y)<=1.5,'one standing in a thing his goal is not in goes out by the nearest way, not along inside it: '+in6+' steps within (straight through its length: 60), there in '+i6)}
    finally{cup.pop();FG.map.clear()}}
   // (and gets to a place far off, round the fence)
   let far=null;for(let r=160;r<=320&&!far;r+=32)for(const a of [0,.4,-.4,.8,-.8]){const x=q.x+Math.sin(a)*r,y=q.y-Math.cos(a)*r;if(open(x,y)&&t.Router.reach({x:q.x,y:q.y+4},{x,y})){far={x,y};break}}
   if(far){const o4={x:q.x,y:q.y+4},D=Math.hypot(far.x-o4.x,far.y-o4.y),r4=go(o4,far.x,far.y,6000,{travel:true});
    ok(r4.left<=1.5&&r4.inn===0&&r4.back<=2&&r4.moved<D+160,'and one on his way to a place '+Math.round(D)+' px off gets there round the fence: steps inside '+r4.inn+', turned back '+r4.back+', '+Math.round(r4.moved)+' px')}
   else info('no open place 160 to 320 px north of the made yard to walk to')}
  finally{t.Footings.kinds.pop();FG.map.clear();P.x=px;P.y=py}
  // (the two it was found at, both ways, by the router as folk.js walks its workers: 2026-12-25)
  const bad=[];let n=0;for(const [nm,k] of [['Highwick','farm'],['Coldmarch','quarry']]){const tw=t.TOWNS.find(z=>z.name===nm),sp=tw&&t.bldSpots(tw)[k];if(!sp)continue;n++;const home={x:tw.x,y:tw.y+10},door={x:sp.x,y:sp.y+5};P.x=(home.x+door.x)/2;P.y=(home.y+door.y)/2;
   for(const [a,c,w] of [[home,door,'out'],[door,home,'back']]){const o={x:a.x,y:a.y},r=go(o,c.x,c.y,6000,{travel:true});if(r.left>2||r.back>4)bad.push(nm+' '+k+' '+w+': '+Math.round(r.left)+' px off, turned back '+r.back)}}
  P.x=px;P.y=py;if(n)ok(!bad.length,'the workers of Highwick\'s farm and Coldmarch\'s quarry reach their doors and home again'+(bad.length?': not '+bad.join('; '):''));else info('this world has neither Highwick\'s farm nor Coldmarch\'s quarry')}
 // ---- no way round: let through, and no one kept
 {const o={x:b.cx,y:b.y1+14},x0=o.x,r=go(o,b.cx,b.y0-14,1500,{ok:x=>Math.abs(x-x0)<1.5}),e=FW.held.get(o);
  ok(r.left<=1.5&&r.pass&&r.inn>0&&r.back===0&&e&&!e.pass,'one with no way round (hemmed to a lane) is let through at once, as he walked before the rule, and out the far side walks round things again')}
 // ---- a long step (a fast clock, a far tier) never over a wall
 {const o={x:b.cx,y:b.y1+3},st=b.y1-b.y0+8;let over=0,moved=0;for(let i=0;i<40;i++){const x=o.x,y=o.y;t.walk(o,0,-1,st);const d=Math.hypot(o.x-x,o.y-y);moved+=d;for(let s=0;s<=d;s++)if(FG.at(x+(o.x-x)*s/(d||1),y+(o.y-y)*s/(d||1))){over++;break}}
  ok(!over,'a step longer than a house is deep ('+Math.round(st)+' px, a heading alone) is never over it: '+over+' of 40 steps crossed a thing ('+Math.round(moved)+' px walked)')}
 // ---- who it is not for, each with why
 {const names=Object.keys(S.free),far={x:P.x+S.near+50,y:P.y},near={x:P.x+20,y:P.y+20},wf=t.WAY_FOOT;
  ok(names.length>=6&&names.every(k=>typeof S.free[k]==='string'&&S.free[k].length>30),'each one the list is not for is named with why: '+names.join(', '));
  ok(!FW.minds(P)&&!FW.minds(far)&&FW.minds(near),'not you (your men are marched round it), not one far from you; one near you, yes');
  // (a band marched man by man is not led: its point is no one to see. A caravan's is its cart: led though its guards are marched, 2026-12-28)
  {const z=h,to=t.TOWNS.find(q=>q!==z),c=t.asParty({cv:true,fac:z.owner,from:z.name,to:to.name,x:P.x+20,y:P.y+20,goods:{grain:2},guards:3,cool:0,dir:1}),l=W.lords.find(q=>!q.dead),lx=l.x,ly=l.y;
   try{l.x=P.x+24;l.y=P.y+16;t.MarchArmy.of(c);t.MarchArmy.of(l);ok(!!t.marchLive(l)&&!FW.minds(l),'a lord\'s band, marched: its point is not led round the list');
    ok(!!t.marchLive(c)&&FW.minds(c),'a caravan, its guards marched: its cart is led round it all the same')}finally{l.x=lx;l.y=ly;t.MARCH_ARMIES.delete(c);t.MARCH_ARMIES.delete(l)}}
  const o={x:b.cx,y:b.y1+14};let inn=0;for(let i=0;i<120;i++){t.walk(o,b.cx-o.x,b.y0-14-o.y,.6,null,false);if(FG.at(o.x,o.y))inn++}ok(inn>0,'a site\'s own people in their yard are told so by their step (walk\'s foot false): not barred')}
 // ---- a holding's people: their streets by the same list
 {const C=t.TownFolk.make(h)||t.TownFolk.of.get(h),Wk=C.walk,D=t.lotDress(h).flatMap(d=>t.dressFooting(d));let dear=0,tiles=0;
  for(let j=0;j<Wk.free.length;j++){if(!Wk.free[j])continue;const x=Wk.x0+j%Wk.w,y=Wk.y0+Math.floor(j/Wk.w);if(FG.tile(x,y)){tiles++;const k=t.tiles[y*t.MW+x],base=k===t.T_ROAD||k===t.T_FORD?1:k===t.T_OPEN?1.3:k===t.T_HILL?1.8:k===t.T_FOREST?2.4:1.6;const K=t.TOWNFOLK.cost;/* (a street's tile, or one off the streets) */if([K.road,base*K.off,base].some(c=>Math.abs(Wk.cost[j]-c*K.foot)<1e-4))dear++}}
  ok(tiles>0&&dear===tiles,'a tile in town with something standing in it (a cart, a well, a garden: '+tiles+' at '+h.name+') costs them '+t.TOWNFOLK.cost.foot+' times: gone round, never shut');
  let n=0,inn=0;for(const p of C.ppl){for(const s of [p.home,p.job,C.square,C.tavern,...C.noon]){if(!s||!s.area)continue;for(let k=0;k<4;k++){p.shifts=k;const q=t.TownFolk.stand(C,p,s);n++;if(FG.at(q.x,q.y))inn++}}p.shifts=0}
  ok(n>20&&inn<=n*.02,'they stand beside what is there, not in it: '+inn+' of '+n+' places to stand in a thing');
  const c=D.find(r=>r.w>=4&&r.h>=1&&open(r.x-6,r.y+r.h/2)&&open(r.x+r.w+6,r.y+r.h/2));
  ok(!c||!Wk.clear(c.x-6,c.y+c.h/2,c.x+c.w+6,c.y+c.h/2),'no straight line of theirs crosses a thing in the street'+(c?'':' (none standing clear in a street here)'))}
 // ---- the map alive: workers, herds, hunters, beasts, bands: none steps from open ground into a thing, but one let through
 {Kit.world({encCool:1e9});t.Clock.passHours((33-t.Clock.hour)%24);const kinds={workers:()=>W.folk,herds:()=>W.critters,hunters:()=>t.Hunters.seen(),beasts:()=>W.monsters,bands:()=>W.parties.filter(o=>o!==P&&!t.marchLive(o))},tot={},bad={},last=new Map();let stuck=0;
  for(const town of t.TOWNS.slice(0,5)){Kit.goTo(town.x+30,town.y+60);G.encCool=1e9;
   for(let i=0;i<1000&&G.mode==='world';i++){const pre=new Map();for(const k in kinds)for(const o of kinds[k]())pre.set(o,FW.minds(o)&&!FG.at(o.x,o.y)?[o.x,o.y]:null);t.updateWorld(.05);
    for(const k in kinds)for(const o of kinds[k]()){const p=pre.get(o);if(!p||(p[0]===o.x&&p[1]===o.y)||Math.hypot(o.x-p[0],o.y-p[1])>3)continue;tot[k]=(tot[k]||0)+1;
     if(FG.at(o.x,o.y)&&!FW.held.get(o)?.pass&&!(k==='workers'&&o.wp&&o.wp[0]&&FG.at(o.wp[0].x,o.wp[0].y))&&!(k==='workers'&&o.plan&&o.plan.pier))bad[k]=(bad[k]||0)+1}}
   if(G.mode!=='world')Kit.world({encCool:1e9})}
  const steps=Object.values(tot).reduce((a,v)=>a+v,0),into=Object.values(bad).reduce((a,v)=>a+v,0);
  ok(steps>3000&&into<=steps*.002,'round five holdings in the morning, '+steps+' steps of single walkers ('+Object.keys(tot).map(k=>tot[k]+' '+k).join(', ')+'): '+into+' from open ground into a thing'+(into?' ('+JSON.stringify(bad)+')':''))}
 // ---- led round a thing as he passes out of your reach (FOOT_WALK.near), he is led on to its end (FOOT_WALK.hold; 2026-12-31: a
 // caravan paced on that line for good): a cart from Granitehold to Ironheim by the road, you 640 px off where it is led round things
 {const px=P.x,py=P.y,hd=S.hold;t.installWorld(t.genWorld({preset:'normal',seed:'s1'}));t.initWorld();
  const a=t.TOWNS.find(z=>z.name==='Granitehold'),b=t.TOWNS.find(z=>z.name==='Ironheim'),n={0:0,[hd]:0};let trips=0,there=0;
  if(a&&b){const s=t.gateSpot(a),g={...t.gateGoal(b),road:true},w={x:s.x,y:s.y},at=[];let was=false;
   for(let i=0;i<4000&&Math.hypot(w.x-g.x,w.y-g.y)>3;i++){t.Router.travel(w,g,2);P.x=w.x;P.y=w.y+30;const l=FW.led(w);if(l&&!was)at.push([w.x,w.y]);was=l}
   for(const [x,y] of at.slice(0,6))for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])for(const off of [4,14,28])for(const h of [0,hd]){S.hold=h;P.x=x+dx*(S.near-off);P.y=y+dy*(S.near-off);if(P.x<0||P.y<0||P.x>t.MW*TL||P.y>t.MH*TL)continue;
     const o={x:s.x,y:s.y};let lx=o.x,ly=o.y,i=0,paced=false;for(;i<6000&&!paced&&Math.hypot(o.x-g.x,o.y-g.y)>3;i++){if(!t.Router.travel(o,g,2))break;if(i%120===119){paced=Math.hypot(o.x-lx,o.y-ly)<8;lx=o.x;ly=o.y}}
     if(paced)n[h]++;if(h){trips++;if(Math.hypot(o.x-g.x,o.y-g.y)<=3)there++}}
   S.hold=hd;ok(trips>4&&n[hd]===0&&there===trips,'a caravan led round things just as it passes out of your reach gets there: '+there+' of '+trips+' trips, '+n[hd]+' pacing on the line for good ('+n[0]+' without FOOT_WALK.hold)')}
  else info('Normal s1 has no Granitehold or no Ironheim');t.installClassic();t.initWorld();P.x=px;P.y=py}
 // ---- the caravan that went round for good (2026-12-25, found by tests/straightways.js before it was live): the world Normal s3,
 // Moonmere to Skullrock by the roads, a fenced yard on its road at Thornwick. His far goal the way-finder's, he was led off the
 // road toward it and came back by his way to the same yard, 20000 steps and more
 {const W0=t.WM;try{t.useWorld(t.genWorld({preset:'normal',seed:'s3'}).map);const a=t.TOWNS.find(z=>z.name==='Moonmere'),b=t.TOWNS.find(z=>z.name==='Skullrock');
   if(a&&b){const s=t.gateSpot(a),goal={...t.gateGoal(b),road:true},run=on=>{S.on=on;FG.map.clear();const w={x:s.x,y:s.y};let i=0,near=0,moved=true;
      for(;i<20000&&Math.hypot(w.x-goal.x,w.y-goal.y)>3&&moved;i++){const x0=w.x,y0=w.y;moved=t.Router.travel(w,goal,2)&&(w.x!==x0||w.y!==y0);if(FW.minds(w))near++}return{i,near,there:Math.hypot(w.x-goal.x,w.y-goal.y)<=3}};
     const off=run(false),on=run(true);ok(off.there&&on.there&&on.near>100&&on.i<=off.i*1.03,'a caravan from Moonmere to Skullrock (Normal s3) gets there round the yard on its road: '+on.i+' steps, '+on.near+' of them near you ('+off.i+' straight through it)')}
   else info('Normal s3 has no Moonmere or no Skullrock')}
  finally{S.on=true;FG.map.clear();if(t.WM!==W0)t.useWorld(W0)}}
 ok(!ERR.length,'no runtime errors'+(ERR.length?': '+ERR[0]:''));
});
