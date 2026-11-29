'use strict';
// (temporary: the real loop left running, a march on the map or a fight; each frame's time kept in arrays made once)
window.RUN=()=>{const t=T,G=t.G,P=t.P,W=t.W;Kit.begin('soldier',51);G.paused=false;G.speed=1;t.GUIDE.on=false;W.seen.fill(1);
 (0,eval)('CASUAL.on=true;PHYSICS.on=true;JOSTLE.on=true;TERRAIN.on=true;DEFENCE.on=true;AMBIENT.on=true;FOG.on=true');
 const Q=new URLSearchParams(location.search),n=+Q.get('n')||40;G.mode='world';G.modal=false;P.troops={hum_levy:Math.round(n*.4),hum_spear:Math.round(n*.3),hum_bow:Math.round(n*.3)};
 if(Q.get('mode')==='world'){P.tx=P.x+900;P.ty=P.y+120}
 else{const e=t.asParty({kind:'bandits',troops:Array(n).fill('militia'),x:P.x+90,y:P.y,cool:0});W.parties.push(e);G.enc={kind:'party',ref:e,list:e.troops.slice(),allies:[],foes:[],mine:true};
  t.startBattle({enemies:G.enc.list,tournament:false,deploy:true});const B=t.B;if(B.muster)B.muster.active=false;B.ready=false;B.paused=false;
  // (the fight kept going: both sides' health topped up so it lasts the measurement)
  if(Q.get('keep'))setInterval(()=>{const b=t.B;if(b)for(const u of b.units)if(u.hp>0)u.hp=Math.max(u.hp,u.max*.6)},500)}
 const R=window.REC={n:0,t:new Float64Array(40000),d:new Float64Array(40000),mode:''},f0=window.frame;
 window.frame=()=>{const a=performance.now();f0();if(R.n<40000){R.t[R.n]=a;R.d[R.n]=performance.now()-a;R.n++}R.mode=G.mode+(t.B?' battle '+t.B.units.filter(u=>u.hp>0).length:'')};
 console.info('READY')};
