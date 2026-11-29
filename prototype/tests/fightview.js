'use strict';
// A fight on the map, its view moving: the men keep their places on the ground (the owner, 2026-11-29: "I still see bandits or other
// unit shaking the grass, also in the battle"; battle/worldbattle.js pan). The map under the fight and the fight's own men are drawn
// by two hands, each rounding the view to the screen's px its own way; the view went by any part of a px (it follows your hero as the
// men walk to their places, and goes where you drag it), so at most of its places the men stood a screen px off the ground and the
// grass, and stepped to and fro on it as it moved. Now the view lies on 1/VS px, as on the march. Here nothing moves but the view, by
// 0.11 px a step: at every step the ground with its grass, and one of your men standing on it, are the first look's own px moved by
// one whole number of screen px, the same number for both.
Kit.suite(({ok,info})=>{const t=T,G=t.G,P=t.P,W=t.W,pn=performance.now;let now=pn.call(performance)+2000;
 Kit.begin('soldier',1);Kit.clear(['critters']);Kit.world();G.mode='world';G.modal=false;const f=Kit.field(t.townBy('Ashford')||t.TOWNS[0]);Kit.goTo(f[0],f[1]);P.troops={hum_foot:8};
 for(let i=0;i<300;i++){t.drawWorld();t.WorldArt.step(60)}
 const e=t.asParty({kind:'bandits',troops:Array(8).fill('militia'),x:P.x+70,y:P.y+30,cool:999,t:0,a:0,idle:false});W.parties.push(e);t.bandits.push(e);
 G.enc={kind:'party',ref:e,list:e.troops.slice(),allies:[],foes:[],mine:true};t.startBattle({enemies:G.enc.list,tournament:false});
 const B=t.B,w=B.world,cv=document.querySelector('canvas'),g=cv.getContext('2d',{willReadFrequently:true}),ring=t.OPEN_FIGHT.ring,on=t.OPEN_FIGHT.on;
 // (the clock held and no wind: nothing moves by itself; the fight's edge, which pulses, not drawn)
 t.Wind.hold={s:0,d:1};performance.now=()=>now;t.OPEN_FIGHT.ring=false;t.OPEN_FIGHT.on=true;
 const grab=()=>{t.frame();return new Uint32Array(g.getImageData(0,0,cv.width,cv.height).data.buffer)};
 try{for(let i=0;i<30;i++){now+=33;t.updateBattle(.033)}grab();
  if(t.VS<=1||!w)info('no part px in this view (VS '+t.VS+') or no fight on the map: not checked');else{
   // (two windows on the screen: the one of your men standing lowest, away from the banners over the band and the ring under your
   //  hero, which go by whole game px; bare ground and grass 90 px west of the band)
   const Wd=cv.width,sc=Wd/t.VW,men=B.units.filter(u=>u.hp>0&&!u.team&&u!==B.hero).map(u=>w.world(u)),low=men.reduce((a,p)=>p.y>a.y?p:a),cx=men.reduce((n,p)=>n+p.x,0)/men.length,cy=men.reduce((n,p)=>n+p.y,0)/men.length;
   const scr=p=>[(p.x-G.cam.x)*sc,(p.y-t.liftAt(p.x,p.y)-G.cam.y)*sc],win=(q,x0,y0,x1,y1)=>[Math.round(q[0]+x0*sc),Math.round(q[1]+y0*sc),Math.round(q[0]+x1*sc),Math.round(q[1]+y1*sc)];
   const WM=win(scr(low),-7,-16,7,3),WG=win(scr({x:cx-90,y:cy+40}),-30,-24,30,24),F0=grab(),x0=G.cam.x,rows=[];
   const fit=(F,Q,s)=>{let bad=0;for(let y=Q[1];y<=Q[3];y++)for(let x=Q[0];x<=Q[2];x++)if(F[y*Wd+x-s]!==F0[y*Wd+x])bad++;return bad},best=(F,Q)=>{let b=[1e9,0];for(let s=-1;s<=6;s++){const v=fit(F,Q,s);if(v<b[0])b=[v,s]}return b};
   let split=0,rough=0,moved=0;
   for(let k=1;k<=24;k++){w.pan(.11,0);const F=grab(),a=best(F,WG),b=best(F,WM);rows.push((G.cam.x-x0).toFixed(1)+':'+a[1]+'/'+b[1]+(a[0]||b[0]?'!':''));if(a[1]!==b[1])split++;if(a[0]||b[0])rough++;if(a[1])moved++}
   info('the view\'s move: the ground\'s and the man\'s on the screen (px): '+rows.join(' '));
   ok(moved>0&&Math.abs(G.cam.x-x0-2.64)<=.5/t.VS+1e-6,'the view moved by 0.11 px a step goes east on the screen\'s px ('+(G.cam.x-x0).toFixed(2)+' px in 24 steps)');
   ok(!rough,'at every step the ground with its grass, and your man on it, are the first look\'s px moved whole ('+rough+' of 24 steps not)');
   ok(!split,'and by the same px: he keeps his place on the ground ('+split+' of 24 steps apart)')}
 }finally{performance.now=pn;t.Wind.hold=null;t.OPEN_FIGHT.ring=ring;t.OPEN_FIGHT.on=on}});
