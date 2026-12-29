'use strict';
// The chase's end in a fight on the map (battle/fightground.js FightReach chase, held; worldbattle.js EDGELESS.chase; commander.js
// ArmyTactics.local; the owner, 2026-12-29: "the fight would never end if the game keep chasing"): one the game leads goes after a
// runner so long and so far, then lets him go and takes up no runner for a while; a shooter still shoots one within his shot, one who
// stands is fought as ever, your hero is yours. Foes faster than you at your heels: your withdrawal ends the fight, where without
// the rule they held it open.
Kit.suite(({ok,info})=>{
 const t=T,P=t.P,G=t.G,W=t.W,X=t.EDGELESS,C=X.chase,s=t.WORLD_BATTLE.scale,AT=t.ArmyTactics;window.requestAnimationFrame=()=>0;t.TOWN_WALL.on=t.FIELD_SIZES.on=t.TERRAIN.on=t.RING_FIGHT.on=true;Kit.begin('soldier',61);t.GUIDE.on=false;t.SEAMLESS.on=true;
 const open=(()=>{const K=t.WM.kind;for(let y=30;y<t.MH-30;y++)for(let x=60;x<t.MW-60;x++){if(t.TOWNS.some(h=>Math.abs(h.tx-x)<14&&Math.abs(h.ty-y)<14))continue;let good=true;for(let dx=-34;dx<=34&&good;dx+=1)for(let dy=-3;dy<=3;dy++){const k=K[(y+dy)*t.MW+x+dx];if(k===t.T_WATER||k===t.T_MOUNT||k===t.T_FORD||t.WM.edge[(y+dy)*t.MW+x+dx]){good=false;break}}if(good)return[x,y]}return null})();
 const fight=(mine,foes,at,dx=60)=>{Kit.clear();Kit.world();P.hp=P.max||P.hp;Kit.goTo((at[0]+.5)*t.TILE,(at[1]+.5)*t.TILE);P.troops=mine;const e=t.asParty({kind:'bandits',troops:foes,x:P.x+dx,y:P.y,cool:0});W.parties.push(e);
  G.enc={kind:'party',ref:e,list:e.troops.slice(),allies:[],foes:[],mine:true};t.startBattle({enemies:G.enc.list,tournament:false,deploy:false});const b=t.B;if(b?.muster)b.muster.active=false;if(b){b.ready=true;b.paused=false}t.setAuto(false,true);return b};
 const done=()=>{if(t.B)t.BattleSetup.undo();Kit.world()},own=b=>b.units.filter(u=>u.team===0&&u.hp>0),them=b=>b.units.filter(u=>u.team===1&&u.hp>0),run=(b,secs)=>{for(let i=0;i<secs*20&&t.B===b&&!b.over;i++)t.updateBattle(.05)};
 ok(!!open,'open ground found for it');if(!open)return;
 // ---- one man's chase: so long, so far, then no runner for a while
 {const b=fight({hum_foot:3},['militia','militia'],open),a=b.world,N=a?.near;ok(!!N,'a fight on the map');if(N){b.paused=true;
  const u=them(b)[0],e=own(b).find(v=>!v.hero),st=own(b).find(v=>!v.hero&&v.grp!==e.grp)||b.hero,look=n=>{for(let i=0;i<n;i++){b.t+=X.look;N.chase()}};
  b.groups[e.grp].order='withdraw';u.tgt=e;u.letGo=0;u.chase=null;look(Math.floor(C.t/X.look)-1);
  ok(u.tgt===e&&!!u.chase&&AT.local(u,e),'a foe goes after one of yours who withdraws: '+Math.round(b.t-u.chase.t)+' s on, still after him');
  look(3);ok(u.tgt===null&&u.letGo>b.t&&!AT.local(u,e),C.t+' s of it: he lets him go, and takes up no runner');
  ok(AT.local(u,st),'one who stands is his foe as ever');
  {const s0=u.s;u.s={...u.s,range:1e4};u.empty=false;ok(AT.local(u,e),'a shooter still shoots a runner within his shot');u.s=s0}
  b.t+=C.rest+.1;ok(AT.local(u,e),C.rest+' s on he may go after one again');
  u.tgt=e;u.chase=null;N.chase();u.x+=C.far*s+2;b.t+=X.look;N.chase();ok(u.tgt===null&&u.letGo>b.t,'or '+C.far+' px from where he took it up: let go');
  {const s0=u.s;u.s={...u.s,mounted:true};u.letGo=0;u.tgt=e;u.chase=null;N.chase();look(Math.ceil(C.t/X.look)+1);const on=u.tgt===e;look(Math.ceil(C.t*(C.cav-1)/X.look)+1);ok(on&&u.tgt===null,'a rider keeps it up '+C.cav+' times as long');u.s=s0}
  {for(const f of them(b)){f.letGo=b.t+100;f.tgt=null}u.x=e.x+40*s;u.y=e.y;e.reached=e.pressed=b.t;for(let i=0;i<=(X.loose+1)/X.look;i++){b.t+=X.look;N.scan()}
   const got=N.away(e);for(const f of them(b))f.letGo=0;N.scan();ok(got&&!N.away(e),'let go, one 40 px off has got away in '+X.loose+' s: his pursuer holds him in the fight no more (as one who may go after him does)')}
  {const h=b.hero,f=them(b)[1];b.groups[f.grp].order='withdraw';h.tgt=f;h.letGo=0;h.chase=null;look(Math.ceil(C.t*2/X.look));ok(h.tgt===f&&!(h.letGo>b.t),'your hero goes after whom you will')}
  done()}}
 // ---- a beaten foe falls back and the game's own captain has your men: with the rule they let him go and the fight closes
 // (no one can fall, so only the chase's end can close it; the same with the rule off told beside it, not checked, a fight's chances
 // being its own: measured 2026-12-29, your own withdrawal 16 to 18 s against 50; a foe falling back 25 s against 20 to 39)
 const flee=(rule,who)=>{const c0={...C};if(!rule)C.t=C.far=1e9;try{const b=fight({hum_foot:4},['militia','militia','militia','militia'],open,40),a=b.world;if(!a)return null;
   const mine=own(b),foes=them(b);for(const u of b.units)u.hp=u.max=1e6;const going=who?mine:foes,after=who?foes:mine;if(!who)t.setAuto(true,true);
   for(let i=0;i<40;i++)t.updateBattle(.05);for(const u of going)b.groups[u.grp].order='withdraw';const t0=b.t;run(b,150);const r={over:!!b.over,win:!!b.win,retreat:!!b.retreat,secs:Math.round(b.t-t0),let:after.filter(u=>u.letGo>0).length};t.setAuto(false,true);done();return r}finally{Object.assign(C,c0)}};
 const A=flee(true,0),Z=flee(false,0),A2=flee(true,1),Z2=flee(false,1);
 if(A&&Z){ok(A.over&&A.win,'a foe falling back, your men the game\'s to lead: they let him go and the fight is won ('+A.secs+' s; '+A.let+' gave up the chase)');
  info('the same with the rule off: '+(Z.over?'over in '+Z.secs+' s':'still open after '+Z.secs+' s'));
  ok(A2.over&&A2.retreat,'you withdraw with the foe on you: it ends, a withdrawal ('+A2.secs+' s)');info('the same with the rule off: '+(Z2.over?'over in '+Z2.secs+' s':'still open after '+Z2.secs+' s'))}else info('no fight on the map');
 ok(!ERR.length,'no runtime errors');
});
