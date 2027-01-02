'use strict';
// Any soldier may give himself up (battle/surrender.js; the owner, 2027-01-02: "The units can surrender or run away (all Units)"): a
// broken man run down throws down his weapon or runs on; he kneels, drawn, struck by no one, out of the fight; won, the foes who did
// are your prisoners, as many as you can hold, off their army and not among those who got away; beaten, yours are led away or slip
// back hurt; the field his own side's, he is its man still. Heroes, beasts, the undead and a holding's guards do not.
Kit.suite(({ok,info})=>{
 const t=T,P=t.P,G=t.G,W=t.W,X=t.SURRENDER,Y=t.Surrender;window.requestAnimationFrame=()=>0;t.TOWN_WALL.on=t.FIELD_SIZES.on=t.TERRAIN.on=t.RING_FIGHT.on=true;Kit.begin('soldier',61);t.GUIDE.on=false;t.SEAMLESS.on=true;X.on=true;
 const open=(()=>{const K=t.WM.kind;for(let y=30;y<t.MH-30;y++)for(let x=60;x<t.MW-60;x++){if(t.TOWNS.some(h=>Math.abs(h.tx-x)<14&&Math.abs(h.ty-y)<14))continue;let good=true;for(let dx=-34;dx<=34&&good;dx+=1)for(let dy=-3;dy<=3;dy++){const k=K[(y+dy)*t.MW+x+dx];if(k===t.T_WATER||k===t.T_MOUNT||k===t.T_FORD||t.WM.edge[(y+dy)*t.MW+x+dx]){good=false;break}}if(good)return[x,y]}return null})();
 const fight=(mine,foes,dx=60)=>{Kit.clear();Kit.world();P.hp=P.max||P.hp;P.prisoners={};P.wounded={};P.woundedGroups=[];Kit.goTo((open[0]+.5)*t.TILE,(open[1]+.5)*t.TILE);P.troops=mine;const e=t.asParty({kind:'bandits',troops:foes,x:P.x+dx,y:P.y,cool:0});t.bandits.push(e);
  G.enc={kind:'party',ref:e,list:e.troops.slice(),allies:[],foes:[],mine:true};t.startBattle({enemies:G.enc.list,tournament:false,deploy:false});const b=t.B;if(b?.muster)b.muster.active=false;if(b){b.ready=true;b.paused=false}t.setAuto(false,true);b.band=e;return b};
 const done=()=>{if(t.B)t.BattleSetup.undo();Kit.world()},own=b=>b.units.filter(u=>u.team===0&&u.hp>0&&!u.hero),them=b=>b.units.filter(u=>u.team===1&&u.hp>0);
 const logs=[],log0=window.log,rnd=Math.random;window.log=(m,...a)=>{logs.push(m)};const said=r=>logs.find(m=>r.test(m));
 // (u, running, with foe e upon him, looked at n times, the dice showing v)
 const look=(u,e,v,n=1)=>{const b=t.B;u.rout=true;e.x=u.x+4;e.y=u.y;Y.next.set(u,b.t);Math.random=()=>v;let r=false;try{for(let i=0;i<n&&!r;i++){b.t+=X.look;r=Y.step(u)}}finally{Math.random=rnd}return r};
 ok(!!open,'open ground found for it');if(!open)return;
 try{
 // ---- who does, and when
 {const b=fight({hum_foot:6},Array(6).fill('militia')),u=them(b)[0],v=own(b)[0];b.paused=true;const far=them(b)[1];
  far.rout=true;far.x=v.x+400;Y.next.set(far,b.t-.1);Math.random=()=>0;const no=Y.step(far);Math.random=rnd;ok(!no,'no foe upon him: he runs on');far.rout=false;
  ok(!look(u,v,.99,6)&&u.hp>0,'run down, by luck he runs on');ok(look(u,v,0)&&u.kneels&&u.left&&u.hp===0&&u.hpLeft>0,'or he gives himself up: out of the fight, alive');
  ok(!t.fighting(u)&&!t.B.units.filter(e=>e.hp>0).includes(u),'no one strikes him');
  b.world.syncCamera();G.cam.x=P.x-t.VW/2;G.cam.y=P.y-t.VH/2;b.world.syncCamera();ok(t.battleEnts().includes(u),'he is seen on his knees till it is over');const L=t.Units3D.prototype.wears.call({},u,false);ok(!L.weapon&&!L.shield,'his weapon down');
  ok(!Y.can(b.hero),'your hero does not');const w=own(b)[1];w.post={key:'x'};ok(!Y.can(w),'nor a holding\'s guard here (he has his own way)');delete w.post;
  const s0=u.type;ok(!Y.takes({...v,type:'wolf',hp:5}),'nor anyone to a beast ('+s0+')');ok(look(own(b)[2],them(b)[2],0)&&b.lastOut!=='left','one of yours may too, and it is no withdrawal');
  X.on=false;ok(!look(own(b)[3],them(b)[3],0),'the switch off: as before');X.on=true;done()}
 // ---- won: bound, room or not; off their army, not among those away
 {const b=fight({hum_foot:8},Array(6).fill('militia')),L=them(b),v=own(b)[0],m=own(b)[1];b.paused=true;const run=L[5];for(const u of L.slice(0,4))look(u,v,0);look(m,L[4],0);const n0=P.size;
  Math.random=rnd;const r0=P.prisonCap;P.prisonCap=()=>3;logs.length=0;t.Actor.of(L[4]).wound(999,1,'pierce',v,false);run.fled=true;t.leaveField(run);b.over=true;b.win=true;const e=G.enc;try{t.finishBattle()}finally{delete P.prisonCap;void r0}
  const n=Object.values(P.prisoners).reduce((a,k)=>a+k,0);ok(n===3,'won, four gave up: as many bound as there is room for ('+n+')');ok(!!said(/4 foes gave up: 3 bound .* 1 disarmed/),'told: '+said(/gave up/));
  ok(e.ran?.length===1,'the one who ran got away, and only he');ok(e.felled?.length===5,'the rest are lost to their band ('+e.felled?.length+')');ok(P.size===n0&&!said(/your men gave/),'your own who knelt is up again with his band');Kit.world()}
 // ---- beaten: yours led away, or back hurt; the foes who knelt are their band's still
 {const b=fight({hum_foot:8},Array(6).fill('militia')),M=own(b),L=them(b);b.paused=true;look(L[0],M[7],0);for(const u of M.slice(0,4))look(u,L[1],0);const band=b.band,n0=P.size,k0=band.troops.length;
  for(const u of b.units)if(u.team===0&&u.hp>0){u.rout=true;u.fled=true;t.leaveField(u)}b.over=true;b.win=false;logs.length=0;Math.random=rnd;const seq=[.1,.9,.1,.9];let i=0;Math.random=()=>i<4?seq[i++]:.5;try{Y.settle(b)}finally{Math.random=rnd}
  ok(P.size===n0-4,'beaten, your four who knelt are off your band ('+n0+' to '+P.size+')');ok(P.wounded.hum_foot===2,'two of them slip back to it, hurt');ok(!!said(/4 of your men gave themselves up: 2 are led away, 2 slip back/),'told: '+said(/gave themselves/));
  ok(band.troops.length===k0&&!L[0].taken,'the foe who knelt is their man still');done()}
 // ---- fought out: some run, some kneel, and it ends
 {let knelt=0,ran=0,ends=0;for(let k=0;k<3;k++){const b=fight({hum_knight:8,hum_guard:10},Array(14).fill('militia'),40);t.setAuto(true,true);let i=0;for(;i<150*20&&t.B===b&&!b.over;i++)t.updateBattle(.05);const F=b.units.filter(u=>u.team===1);knelt+=F.filter(u=>u.kneels).length;ran+=F.filter(u=>u.rout||u.fled).length;if(b.over)ends++;
   ok(F.every(u=>!u.kneels||u.hp===0&&!u.rout),'fight '+(k+1)+': '+F.filter(u=>u.kneels).length+' of 14 knelt, '+F.filter(u=>u.hp<=0&&!u.left).length+' fell, '+F.filter(u=>u.rout||u.fled).length+' ran, '+Math.round(b.t)+' s');done()}
  ok(ends===3&&knelt>0,'all three end, '+knelt+' gave up and '+ran+' got away')}
 }finally{window.log=log0;Math.random=rnd;X.on=false;done()}
 ok(!ERR.length,'no runtime errors');
});
