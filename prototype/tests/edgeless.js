'use strict';
// A fight on the map with no edge (doc/OPEN_WORLD_FIGHTS_DESIGN.md; the owner, 2026-12-28: "can we just remove the battle rings concept
// then, make it like rts game?"; battle/fightground.js FightGround, FightReach; worldbattle.js EDGELESS): no ring drawn and no way to
// bring it back; a man goes where he is sent, 400 px of the map off; the ground under the fight made again round it, no one moved, the
// same ground as if read afresh, its walls and houses solid; one who runs is cut down wherever he is, and away once none has been
// within reach of him; the fight over when the sides have parted; a siege as it was with some of its men gone far off.
Kit.suite(({ok,info})=>{
 const t=T,P=t.P,G=t.G,W=t.W,X=t.EDGELESS,s=t.WORLD_BATTLE.scale;window.requestAnimationFrame=()=>0;t.TOWN_WALL.on=t.FIELD_SIZES.on=t.TERRAIN.on=t.RING_FIGHT.on=true;Kit.begin('soldier',61);t.GUIDE.on=false;t.SEAMLESS.on=true;
 try{localStorage.setItem('ashmark.separate','1')}catch(e){}
 // (open ground with room west and east of it, no water by: the first such tile a way off every holding)
 const open=(()=>{const K=t.WM.kind;for(let y=30;y<t.MH-30;y++)for(let x=60;x<t.MW-60;x++){if(t.TOWNS.some(h=>Math.abs(h.tx-x)<14&&Math.abs(h.ty-y)<14))continue;let good=true;for(let dx=-34;dx<=34&&good;dx+=1)for(let dy=-3;dy<=3;dy++){const k=K[(y+dy)*t.MW+x+dx];if(k===t.T_WATER||k===t.T_MOUNT||k===t.T_FORD||t.WM.edge[(y+dy)*t.MW+x+dx]){good=false;break}}if(good)return[x,y]}return null})();
 const fight=(mine,foes,at,dx=60)=>{Kit.clear();Kit.world();P.hp=P.max||P.hp;Kit.goTo((at[0]+.5)*t.TILE,(at[1]+.5)*t.TILE);P.troops=mine;const e=t.asParty({kind:'bandits',troops:foes,x:P.x+dx,y:P.y,cool:0});W.parties.push(e);
  G.enc={kind:'party',ref:e,list:e.troops.slice(),allies:[],foes:[],mine:true};{const S=t.WorldBattleSetup.prototype,st=S.start;S.start=function(...q){const r=st.apply(this,q);r&&r.catch&&r.catch(e=>info('start: '+e.stack));return r};try{t.startBattle({enemies:G.enc.list,tournament:false,deploy:false})}finally{S.start=st}}const b=t.B;if(!b)info('no fight at '+at+' '+G.mode+' '+t.worldBattleEligible({}));if(b?.muster)b.muster.active=false;if(b){b.ready=true;b.paused=false}t.setAuto(false,true);return b};
 const done=()=>{if(t.B)t.BattleSetup.undo();Kit.world()},own=b=>b.units.filter(u=>u.team===0&&u.hp>0),them=b=>b.units.filter(u=>u.team===1&&u.hp>0),run=(b,secs,f)=>{for(let i=0;i<secs*20&&t.B===b&&!b.over;i++){t.updateBattle(.05);if(f&&f()===false)break}};
 const pin=u=>{u.s={...u.s,spd:0,range:0,dmg:0};u.hp=u.max=1e6};// (one who stands where he is and hurts no one)
 ok(!!open,'open ground found for it');if(!open)return;
 // ---- no ring
 {const b=fight({hum_foot:4,hum_bow:2},['militia','militia','militia'],open),a=b.world;ok(!!a,'a fight on the map');
  const arc=ctx.arc,arcs=[];try{ctx.arc=function(x,y,r,...q){arcs.push(r*Math.hypot(this.getTransform().a,this.getTransform().b));return arc.call(this,x,y,r,...q)};t.frame()}finally{ctx.arc=arc}
  const R=a.r*t.VS;ok(!('separate' in t.PREFS)&&typeof a.drawBoundary==='undefined'&&!('ring' in t.OPEN_FIGHT)&&!arcs.some(r=>Math.abs(r-R)<R*.08),'no ring drawn, and none an old saved choice could bring back');
  const cam=[G.cam.x,G.cam.y];a.look(a.x+900,a.y);ok(G.cam.x+t.VW/2>a.x+880,'the view goes where it is dragged, no ring holding it');a.look(cam[0]+t.VW/2,cam[1]+t.VH/2);done()}
 // ---- a group sent 400 px off while the rest fight on: the window follows, no man moved by it
 {const b=fight({hum_foot:4,hum_bow:2},['militia','militia'],open,40),a=b.world,g=b.groups[b.units.find(u=>u.team===0&&u.type==='hum_bow').grp],men=t.grpUnits(g.id),c0=t.centroid(men),dx=open[0]>t.MW/2?-1:1;
  for(const u of them(b))pin(u);for(const u of own(b))if(!men.includes(u)){u.hp=u.max=1e6}
  // (its way straight on at the middle row of the open strip, in legs, as clicks would send it)
  const to={x:c0.x+dx*400*s,y:c0.y};g.moveTo(to.x,to.y,{run:true});ok(Math.abs(g.ax-to.x)<1&&Math.abs(g.ay-to.y)<1,'an order 400 px of the map off is taken as given');
  const take=a.ground.take;let moved=0,shifted=0,worst=0,takes=0;a.ground.take=function(N,w){const at=b.units.map(u=>[u.x,u.y]),mk=(b.arrows||[]).map(q=>[q.x,q.y]),an=Object.values(b.groups).map(q=>[q.ax,q.ay]);take.call(this,N,w);takes++;
   if(b.units.some((u,i)=>u.x!==at[i][0]||u.y!==at[i][1])||(b.arrows||[]).some((q,i)=>q.x!==mk[i][0]||q.y!==mk[i][1])||Object.values(b.groups).some((q,i)=>q.ax!==an[i][0]||q.ay!==an[i][1]))shifted++};
  let last=men.map(u=>[u.x,u.y]),solid=0;run(b,150,()=>{men.forEach((u,i)=>{if(u.hp>0)worst=Math.max(worst,Math.hypot(u.x-last[i][0],u.y-last[i][1]));if(b.terrain.solid[t.tIx(b.terrain,u.x,u.y)]===1)solid++});last=men.map(u=>[u.x,u.y]);const c=t.centroid(men);moved=Math.abs(c.x-c0.x)/s;return moved<390});
  const T2=b.terrain,m=men[0],c=Math.floor((m.x-T2.ox)/T2.cs),r=Math.floor((m.y-T2.oy)/T2.cs);
  ok(moved>=390&&!b.over,'a group sent 400 px of the map off gets there ('+Math.round(moved)+' px), the fight going on behind it');
  ok(c>=0&&r>=0&&c<T2.C&&r<T2.R&&!solid&&worst<40,'on real ground all the way: never in a wall or a rock, no step longer than a man\'s ('+worst.toFixed(1)+' field px)');
  ok(takes>0&&a.ground.moves===takes&&!shifted,'the ground under the fight moved with them '+takes+' times, no man, missile or mark with it ('+shifted+')');
  g.moveTo(c0.x,c0.y,{run:true});run(b,4);ok(t.grpUnits(g.id).length===men.length&&Math.abs(t.centroid(men).x-c0.x)/s<moved-4,'and they come back when called');done()}
 // ---- the window's ground as if read afresh, its walls and houses solid
 {const h=t.TOWNS.find(z=>t.TownWall.of(z)&&z.walled()&&(z.lots||[]).length>6)||t.TOWNS[0],b=fight({hum_foot:3},['militia'],[h.tx+22>t.MW-12?h.tx-22:h.tx+22,h.ty]),a=b.world,F=a.ground,x=(h.tx+.5)*t.TILE*s,y=(h.ty+.5)*t.TILE*s,w=t.FightGround.snap([x-900,y-900,x+900,y+900]);
  const it=F.make(w);let q;do q=it.next();while(!q.done);F.take(q.value,w);const L=b.terrain,N=t.FightGround.bare(w,a.env);for(const _ of t.gridCells(N,N.ox/s,N.oy/s,s,null))continue;t.OutpostTower.lay(N,a);N.routes.build(8,t.BH-8);N.index();
  let bad=0;for(const k of ['kind','lvl','road','wall','built','solid','woodSum'])for(let i=0;i<N[k].length;i++)if(N[k][i]!==L[k][i])bad++;for(let i=0;i<N.route.foot.cost.length;i++)if(N.route.foot.cost[i]!==L.route.foot.cost[i])bad++;
  let walls=0,open=0;for(const v of t.TownWall.of(h)?.shut||[]){const p={x:(v%t.MW+.5)*t.TILE*s,y:(Math.floor(v/t.MW)+.5)*t.TILE*s};if(!F.holds(p,8))continue;walls++;if(!L.solid[t.tIx(L,p.x,p.y)])open++}
  let houses=0,thru=0;for(const f of t.marchFootings(x/s-140,y/s-140,x/s+140,y/s+140)){if(f.w<6||f.h<6)continue;houses++;if(!L.solid[t.tIx(L,(f.x+f.w/2)*s,(f.y+f.h/2)*s)])thru++}
  ok(!bad,'the moved window\'s ground, its walls and its ways are what the map read afresh gives ('+bad+' cells off)');
  ok(houses>4&&!thru&&walls>8&&!open,'in it '+h.name+'\'s houses ('+houses+') and walls are solid ('+thru+' and '+open+' of '+walls+' open)');done()}
 // ---- one who runs: cut down far from where the fight began; away once none is near him
 {const b=fight({hum_foot:4},['militia','militia','archer','archer'],open,40),a=b.world,x0=a.x,y0=a.y,foes=them(b),f=foes.find(u=>u.type==='militia'),m=own(b).find(u=>!u.hero),D=(open[0]>t.MW/2?-1:1)*300*s;for(const u of own(b)){u.hp=u.max=1e6}
  a.ground.cover([f.x+D-300,f.y-300,f.x+D+300,f.y+300]);f.x+=D;m.x=f.x-24;m.y=f.y;for(const u of foes)if(u!==f)pin(u);
  t.rout(f);f.shattered=true;f.rout=true;const g=b.groups[f.grp];g.resolve.routed=true;g.resolve.shattered=true;f.s={...f.s,spd:f.s.spd*.4};f.hp=Math.min(f.hp,6);b.groups[m.grp].attack(f,{run:true,individual:true});
  let fled=false;run(b,20,()=>{m.tgt=f;if(f.left)fled=true;return f.hp>0&&!f.left});
  ok(f.hp<=0&&!f.left&&!fled&&Math.hypot(f.x/s-x0,f.y/s-y0)>200,'one who runs is cut down '+Math.round(Math.hypot(f.x/s-x0,f.y/s-y0))+' px of the map from where the fight began, as anywhere');done()}
 {const b=fight({hum_foot:3},['militia','militia','archer','archer'],open,60),a=b.world,foes=them(b),f=foes.find(u=>u.type==='militia');for(const u of own(b))pin(u);for(const u of foes)if(u!==f)pin(u);
  for(const id in b.groups)if(b.groups[id].player)b.groups[id].hold();run(b,1);const g=b.groups[f.grp];g.resolve.route();g.resolve.shattered=true;f.shattered=true;f.rout=true;const hp=f.hp;
  const D=(open[0]>t.MW/2?-1:1)*3*X.foe*s;a.ground.cover([f.x+D-300,f.y-300,f.x+D+300,f.y+300]);f.x+=D;f.reached=f.pressed=b.t;const t0=b.t;const sb=t.BattleSight.seen;let at=null;try{t.BattleSight.seen=(k,u)=>u===f?false:sb.call(t.BattleSight,k,u);run(b,X.loose+4,()=>{if(f.left){at=b.t-t0;return false}})}finally{t.BattleSight.seen=sb}
  ok(f.left&&f.fled&&f.hpLeft===hp&&at>=X.loose-.6,'one nobody goes after gets away, alive and whole, once none has been within reach of him for '+X.loose+' s ('+(at==null?'never':at.toFixed(1)+' s')+')');done()}
 // ---- the tire clock runs from when one turns to run, not from the fight's start: a foe in reach of him the while (archers who never closed)
 {const b=fight({hum_foot:3},['militia','militia'],open),a=b.world,N=a.near,mine=own(b),f=them(b)[0],m=mine[0],pass=secs=>{for(let i=0;i<secs*2;i++){b.t+=.5;N.next=0;N.scan()}};
  for(const u of mine){u.x=m.x;u.y=m.y}for(const u of them(b)){u.x=m.x+(X.press+15)*s;u.y=m.y}pass(X.tire+10);
  f.rout=true;pass(1);const at=N.away(f);pass(X.tire-3);const mid=N.away(f);pass(4);ok(!at&&!mid&&N.away(f),'one who runs after '+(X.tire+10)+' s of fighting, a foe within reach of him, has not got away at once, but once none has been at his heels for '+X.tire+' s');
  f.rout=false;for(const u of mine)b.groups[u.grp].order='withdraw';pass(1);const c=N.clear;pass(X.tire-3);ok(!c&&!N.clear,'nor have yours, told to withdraw with a foe still in reach');done()}
 // ---- the sides part: your withdrawal, wherever it comes to it
 {const b=fight({hum_foot:4,hum_bow:2},['militia','militia'],open,40),a=b.world,dx=open[0]>t.MW/2?-1:1,x0=P.x;for(const u of them(b))pin(u);for(const u of own(b)){u.hp=u.max=1e6}run(b,2);ok(!b.over,'two sides within reach fight on');
  const gone=(X.part+90)*s;for(const id of t.playerGroups()){const g=b.groups[id];g.moveTo(g.ax+dx*gone,g.ay,{run:true})}run(b,120);
  const gap=a.near.gap/s;ok(b.over&&b.retreat&&!b.win&&b.parted===true&&gap>X.part,'all of yours walked off, the foe left behind: it is over, a withdrawal ('+Math.round(gap)+' px between them)');
  for(let i=0;i<200&&t.B===b;i++)t.updateBattle(.05);ok(t.B!==b&&Math.abs(P.x-x0)>X.part*.5&&own(b).length>0,'and you are on the map where they stand, '+Math.round(Math.abs(P.x-x0))+' px from where you were');if(t.B)done();else{G.loot=null;Kit.world()}}
 // ---- a siege: some of its men sent far past the old circle, its walls and its defenders as they were
 {const h=t.TOWNS.filter(z=>z.owner&&z.owner!=='player'&&z.walled()&&t.wallOf(z)>=2&&t.TownWall.of(z)&&t.TownWall.of(z).plan.gates.some(g=>g.side==='S'))[0];ok(!!h,'a walled holding to storm');if(!h)return;
  Kit.clear();Kit.world();P.troops={hum_foot:8,archer:4};t.Router.holdings();t.Timed.of(P,'hostile').extend(h.owner,60);const p=t.TownWall.of(h).plan,g0=p.gates.find(g=>g.side==='S'),[gx,gy]=p.px(g0.x+g0.w/2,g0.y+g0.h/2);
  Kit.goTo(gx,gy+56);P.siege={town:h.name,days:9};G.bes=h;G.mode='besiege';t.startAssault(h,'siege');Kit.engage();const b=t.B,w=b.works,a=b.world,S=p.S;b.paused=false;t.setAuto(false,true);
  const look=()=>{let n=0,bad=0;for(let i=0;i<S*S;i++)if(w.K[i]===1||w.K[i]===2)w.cells(i%S,(i/S)|0,c=>{n++;if(!w.up[c]||!b.terrain.lift[c]||b.terrain.built[c])bad++});return[n,bad,JSON.stringify(b.terrain.towers||[])]},before=look(),posts=b.units.filter(u=>u.team!==0&&u.hp>0).length,wall0=w.mid(3,3);
  const g=b.groups[b.units.find(u=>u.team===0&&u.type==='archer').grp],men=t.grpUnits(g.id);for(const u of own(b))u.hp=u.max=1e6;for(const id of t.playerGroups())if(b.groups[id]!==g)b.groups[id].hold();
  const c0=t.centroid(men),dy=gy+400<t.MH*t.TILE-60?1:0;const to=a.openPoint({x:c0.x+(dy?0:-300*s),y:c0.y+dy*300*s});g.moveTo(to.x,to.y,{run:true});let far=0;run(b,60,()=>{far=Math.hypot(t.centroid(men).x-c0.x,t.centroid(men).y-c0.y)/s;return far<200});const after=look();
  ok(far>120&&!b.over&&b.works===w,'a siege goes on with a group of yours sent '+Math.round(far)+' px off ('+Math.round(a.ring)+' px was its circle)');
  ok(before[0]===after[0]&&!before[1]&&!after[1]&&w.mid(3,3).x===wall0.x&&a.ground.covers(a.keep),'its walls as they stood, every cell of them ('+after[0]+'; '+after[1]+' wrong), the ground moved '+a.ground.moves+' times under them');
  ok(b.units.filter(u=>u.team!==0&&u.hp>0).length===posts,'its '+posts+' defenders all still there');
  t.B=null;t.fieldDone();P.siege=null;Kit.world()}
 ok(!ERR.length,'no runtime errors '+ERR.slice(0,2).join(' | '))});
