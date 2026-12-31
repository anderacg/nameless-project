'use strict';
// No battle stands still (the owner, 2026-10-30: "the battle sometimes seems stuck: I fought watch guards, they rout and at the same
// time the bandits joined, my AI-controlled units stop doing anything"): an army coming in is known where it stepped in
// (worldbattle.js heralded), a captain with no foe in sight that still fights goes looking (those withdrawing are none), in a world
// battle toward its ring's middle, and the stall watch (commander.js stallWatch) sends every AI group at its nearest foe once no
// blow has landed for FOE_CMD.stall s. Under Auto your army goes after the bandits.
Kit.suite(({ok,info})=>{
 const t=T,P=t.P,G=t.G,W=t.W;Kit.begin('soldier',1);Kit.clear();Kit.world();t.GUIDE.on=false;
 const town=t.TOWNS.find(h=>h.owner&&h.owner!=='player'),fac=town.owner;
 const fight=()=>{Kit.world();P.fac=null;P.hostile={[fac]:G.day+20};Kit.goTo(town.x+120,town.y+80);
  const guard=t.asParty({pt:true,home:town.name,fac,x:P.x+18,y:P.y,troops:Array(4).fill('hum_foot'),cool:0}),band=t.asParty({kind:'bandits',x:P.x-30,y:P.y+10,troops:Array(5).fill('militia'),cool:0});
  W.lords=[];W.patrols=[guard];W.monsters=[];t.bandits.length=0;P.troops={hum_foot:8};
  const e={kind:'patrol',ref:guard,list:guard.troops.slice(),allies:[],foes:[],mine:true};G.enc=e;t.startBattle({enemies:e.list,tournament:false});const b=t.B;Kit.engage();t.setAuto(true,true);
  // (the bandits a little way off, coming in: their nearest man just within the ground fought on, worldbattle.js knows: since
  // 2026-11-20 only an army that near takes part, and since 2026-12-28 there is no ring to stand outside of)
  const A=b.world;band.x=A.x-(A.reach()+t.marchOuter(band)-2);band.y=A.y;t.bandits.push(band);return {b,guard,band}};
 try{
  const {b,guard,band}=fight();
  // (one still on its way in, a big army's middle past the fight's: its marker; those as near as this band step in from where they stand)
  {const A=b.world,x0=band.x,m1={o:band,team:A.teamFor(band)};band.x=A.x-(A.r+20);A.pending.push(m1);t.drawBattle();const m=A.marks?.get(band),q=A.field(band);
   ok(m&&m.col===t.ARRIVAL.col.foe&&/andit/i.test(m.name),'(the owner, 2026-10-30) an army on its way in: a marker over it, or at the view\'s edge toward it, in a foe\'s colour, named ('+(m&&m.name)+')');
   ok(m&&Math.hypot(m.x-q.x,m.y-q.y)<1,'where it is, as it closes in');A.pending.splice(A.pending.indexOf(m1),1);band.x=x0;
   const e0=performance.now;let now=e0.call(performance);performance.now=()=>now+=2000;try{t.drawBattle()}finally{performance.now=e0}ok(m&&!A.marks.has(band),'once it is in, it fades away')}
  {const r0=Math.random;Math.random=()=>.05;try{for(let i=0;i<60&&!b.units.some(u=>u.sourceArmy===band||u.sourceArmy?.src===band);i++){b.t+=t.JOIN_RULES.every;b.world.reinforce(.5)}}finally{Math.random=r0}}/* (a band rides in by the dice, weighed every few seconds: worldbattle.js JOIN_RULES) */
  const bm=b.units.filter(u=>u.sourceArmy===band||u.sourceArmy?.src===band);ok(bm.length&&b.sides.active,'the bandits join, an army of their own ('+bm.length+' men)');
  ok(bm.every(u=>t.lastSeen(0,u)),'where they stepped in, your side knows (the battle told of them)');
  // (the watch breaks)
  for(const g of Object.values(b.groups))if(g.resolve&&b.units.some(u=>u.grp===g.id&&(u.sourceArmy===guard||u.sourceArmy?.src===guard)))g.resolve.route();
  const hp0=bm.reduce((n,u)=>n+u.hp,0);let n=0;for(;n<1500&&!b.over&&t.B===b;n++){t.updateBattle(.05);if(bm.reduce((q,u)=>q+Math.max(0,u.hp),0)<hp0)break}
  info('bandits first struck after '+(n*.05).toFixed(1)+' s');ok(n<1500,'under Auto your army goes after the bandits as the watch runs (struck within '+(n*.05).toFixed(1)+' s)');
  if(t.B===b){b.over=true;b.endT=0;t.updateBattle(.01);if(t.B)t.finishBattle();t.act('cont');t.hidePanel()}
  // (the stall watch: no blow for FOE_CMD.stall s, a foe still fighting: every AI group goes at its nearest)
  {const {b}=fight();const mine=Object.values(b.groups).filter(g=>g.player&&!g.role?.startsWith('hero'));for(const g of mine)g.standAt(g.centre().x,g.centre().y);b.lastHit=b.t;t.stallWatch();
   const before=mine.map(g=>g.order+(g.hasTarget?'T':''));b.t+=t.FOE_CMD.stall+1;t.stallWatch();const after=mine.map(g=>g.order+(g.hasTarget?'T':''));
   ok(after.join()!==before.join()&&mine.some(g=>g.hasTarget||g.order!=='hold'),'no blow in '+t.FOE_CMD.stall+' s with a foe on the field: your AI groups are sent at him ('+before.join(' ')+' → '+after.join(' ')+')');
   b.over=true;b.endT=0;t.updateBattle(.01);if(t.B)t.finishBattle();t.act('cont');t.hidePanel()}
 }catch(x){ok(false,'EXC '+x.message+' '+x.stack)}
 ok(!ERR.length,'no runtime errors'+(ERR.length?': '+ERR[0]:''));
});
