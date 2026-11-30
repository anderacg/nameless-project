'use strict';
// A mark over whoever has just noticed you (the owner, 2026-11-30: "Can you make a spot mark when enemy spot you or spook icon when
// wildlife spot or alert"; gfx/render.js AlertMarks, ALERT_MARK): a foe the moment it sees you, a red burst with a "!"; wild game
// as it sees you or bolts, a startle mark. Each once (not again within again s), popping up, held, faded, then gone; none over a
// friend; drawn over its head.
Kit.suite(({ok,info})=>{const t=T,G=t.G,P=t.P,A=t.ALERT_MARK,M=t.AlertMarks,st0=window.travelDetectionState,pn=performance.now;
 Kit.begin('soldier',1);Kit.clear();Kit.world();G.mode='world';G.modal=false;t.CHEAT.noFog=true;
 let now=pn.call(performance);performance.now=()=>now;let rows=[];window.travelDetectionState=()=>({rows});
 try{
  const band=t.asParty({kind:'bandits',x:P.x+40,y:P.y,troops:['militia','militia'],t:0,a:0,idle:true,cool:9}),friend=t.asParty({kind:'bandits',x:P.x-40,y:P.y,troops:['militia'],t:0,a:0,idle:true,cool:9});t.bandits.push(band,friend);
  const herd={crit:true,id:Object.keys(t.CRITTERS).find(k=>!t.CRITTERS[k].live&&t.CRITTERS[k].shy),x:P.x,y:P.y+40,hx:P.x,hy:P.y+40,n:3,t:0,a:0,dir:1,st:'graze'};t.W.critters.push(herd);
  M.list.length=0;const of=o=>M.list.filter(m=>m.o===o),tick=s=>{now+=s*1000;M.watch(now/1000)};
  rows=[{o:band,sees:false,danger:true},{o:friend,sees:true,danger:false}];tick(.1);
  ok(!of(band).length&&!of(friend).length,'none over a foe not yet seeing you, nor over one that sees you but means no harm');
  rows[0].sees=true;tick(.1);const m=of(band)[0];
  ok(of(band).length===1&&m.kind==='spot','a foe the moment it sees you: a spot mark over it');
  tick(.1);rows[0].sees=false;tick(.1);rows[0].sees=true;tick(.1);
  ok(of(band).length===1,'seeing you on, or losing you and finding you again within '+A.spot.again+' s: no second mark');
  rows[0].sees=false;tick(A.spot.again);rows[0].sees=true;tick(.1);
  ok(of(band).length===2,'found again after '+A.spot.again+' s: a new mark');
  herd.st='flee';tick(.1);
  ok(of(herd).length===1&&of(herd)[0].kind==='spook','wild game bolting: a startle mark over it');
  // (drawn: popping up, held, faded, gone; over its head)
  const c=t.ctx,di=c.drawImage,calls=[];c.drawImage=function(im,...a){calls.push({im,a});return di.call(this,im,...a)};const cam={x:P.x-t.VW/2,y:P.y-t.VH/2};
  const at=dt=>{now=(m.t+dt)*1000;calls.length=0;M.draw(cam);const k=calls.find(q=>q.im===M.pic('spot'));return k?{w:k.a[2],x:k.a[0]+k.a[2]/2,y:k.a[1]+k.a[3],a:null}:null};
  M.list=[m];// (the first alone: the later one is not up yet at these moments)
  try{const p0=at(.02),p1=at(A.pop),p2=at(A.pop*3),gone=at(A.spot.hold+A.fade+.1),w=M.pic('spot').width/t.VS;
   ok(p0&&p1&&p2&&p0.w<p1.w&&p1.w>p2.w&&Math.abs(p2.w-w)<.01,'it pops up: '+(p0?p0.w.toFixed(1):'-')+' px wide, then '+(p1?p1.w.toFixed(1):'-')+', settling at '+(p2?p2.w.toFixed(1):'-'));
   ok(p2&&Math.abs(p2.x-(band.x-cam.x))<6&&p2.y<band.y-cam.y-4,'over its head ('+(p2?p2.x.toFixed(0)+','+p2.y.toFixed(0):'-')+'; it at '+(band.x-cam.x).toFixed(0)+','+(band.y-cam.y).toFixed(0)+')');
   ok(!gone&&!M.list.some(q=>q.o===band&&q.t===m.t),'after '+(A.spot.hold+A.fade)+' s it is gone')}
  finally{delete c.drawImage;if(c.drawImage!==di)c.drawImage=di}
  ok(M.pic('spot').width>0&&M.pic('spook').width>0,'both pictures paint')}
 finally{window.travelDetectionState=st0;performance.now=pn}
});
