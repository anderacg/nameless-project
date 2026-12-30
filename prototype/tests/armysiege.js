'use strict';
// Your armies before a wall and inside one (doc/COMMANDER_DESIGN.md step 2; world/armysiege.js ArmySiege): which order a holding takes;
// Besiege: the march, the camp outside a gate, its days, hunger and surrender, the storm (by itself, told to, won, thrown back), the
// lords who ride to break it, leaving and coming back; Defend: in by the gate or camped by it, its men on the walls, a lord's siege held
// and lost, the sally, raiders; your own siege beside it; save and load; and the bar and the taps.
Kit.suite(({ok})=>{
 const t=T,G=t.G,P=t.P,W=t.W,O=t.ArmyOrders,S=t.ArmySiege,H=t.HighCommand,X=t.ARMY_SIEGE,TL=t.TILE,pn=performance.now;
 window.requestAnimationFrame=()=>0;t.TOWN_WALL.on=t.GATES.on=t.TERRAIN.on=true;Kit.begin('soldier',1);Kit.clear();Kit.world();t.GUIDE.on=false;G.quietEvents=true;G.encCool=1e9;
 let now=1e7;performance.now=()=>now;const L=[],log0=window.log;window.log=(m,...a)=>{L.push(m);return log0(m,...a)};const rnd=Math.random;
 try{
 const near=(a,b,r)=>Math.hypot(a.x-b.x,a.y-b.y)<=r,world=()=>{t.hidePanel();G.mode='world';G.modal=false;G.enc=null;G.chase=null;P.tx=null;P.path=null;G.capture=null};
 const clear=()=>{W.monsters=[];W.critters=[];W.patrols=[];W.caravans=[];W.fights=[];t.bandits.length=0;P.food=900;W.lords.forEach(l=>{l.fight=null;l.inside=null;l.dead=true;l.back=1e9})};
 const army=(id,x,y,k='hum_knight',n=20)=>{P.comps[id]={ap:5,role:''};const c=t.compInit(id);c.ap=5;c.lv=20;P.troops={hum_levy:30,[k]:n+20};c.party=null;t.cpGive(id,k,1);const p=c.party;p.troops=Array(n).fill(k);p.x=x;p.y=y;p.cool=0;p.order='hold';p.aim=null;p.next=null;return p};
 const HS=t.DAY/24,CK=t.DAY/t.DAY_SECONDS/t.WORLD_PACE,run=(p,s,until,d=.2)=>{for(let i=0;i<s/d;i++){now+=d*1000;G.clock+=d*CK;p.brain.think(p,d);if(until&&until())return true}return !until};
 clear();world();t.seenArr().fill(1);
 // a walled castle or fort of a realm, on land
 const F=t.TOWNS.filter(z=>z.owner&&z.owner!=='player'&&t.TownWall.of(z)&&t.wallOf(z)>=1&&!z.gone),
   A=F.find(z=>z.kind==='castle')||F[0],V=t.TOWNS.find(z=>z.owner&&z!==A&&!t.TownWall.of(z)&&!z.gone&&z.owner!==A.owner),me=t.TOWNS.find(z=>z!==A&&z!==V&&z.owner!==A.owner&&t.TownWall.of(z)&&z.kind!=='village'&&!z.gone);
 ok(A&&V&&me,'walled and open holdings to try: '+[A,V,me].map(z=>z&&z.name+' '+z.kind+' '+z.owner).join(', ')+' of '+t.TOWNS.map(z=>z.kind[0]+t.wallOf(z)+z.owner).join(' '));
 const foe=(z,on=true)=>{t.Timed.of(P,'hostile').set(z.owner,on?1000:0)},fill=z=>{t.ensureEcon(z);for(const g of t.FOODS)z.stock[g]=500},empty=z=>{for(const g of t.FOODS)z.stock[g]=0};
 // ---- which order a holding takes
 P.x=A.x+900;P.y=A.y;const c0=t.TownWall.camp(A,{x:A.x+400,y:A.y}),out=t.Router.open(c0.x+(c0.x>A.x?150:-150)*(Math.abs(c0.x-A.x)>40?1:0),c0.y+(Math.abs(c0.x-A.x)>40?0:c0.y>A.y?150:-150),P);
 let b=army('brann',out.x,out.y);P.x=b.x;P.y=b.y;const oA=A.owner;
 ok(S.order(A)==='go'&&!O.give(b,'besiege',O.atHold(A))&&b.order==='hold','a holding of no foe: a place to go; Besiege refused ('+A.name+')');
 foe(A);ok(S.foe(A)&&S.order(A)==='besiege','its realm your foe: Besiege');
 const oM=me.owner;me.owner='player';ok(S.order(me)==='defend'&&!O.give(b,'besiege',O.atHold(me))&&!O.give(b,'defend',O.atHold(A)),'yours: Defend; none to besiege, nor a foe\'s to defend');
 // ---- the march, the camp, the days
 fill(A);A.gar=8;const go=(p,z=A)=>{P.x=p.x;P.y=p.y;return O.give(p,'besiege',O.atHold(z))};
 ok(go(b)&&b.order==='besiege'&&b.aim.sd==null&&/^Going to besiege/.test(O.status(b))&&O.eta(b)>0,'Besiege: '+O.status(b)+', '+O.long(O.eta(b)));
 L.length=0;let jump=0,px=b.x,py=b.y;const there=run(b,900,()=>{jump=Math.max(jump,Math.hypot(b.x-px,b.y-py));px=b.x;py=b.y;return S.camped(b)}),r=t.TownWall.of(A),bt=[Math.floor(b.x/TL),Math.floor(b.y/TL)];
 ok(there&&jump<=t.moveStep(t.partySpeed(b,b.troops),.2)*1.6+1&&!t.TownWall.inside(r,...bt)&&near(b,b.aim,12),'it walks step by step (the longest '+jump.toFixed(1)+' px, '+Math.hypot(b.x-b.aim.x,b.y-b.aim.y).toFixed(0)+' from its aim, '+bt+')'+' to the walls and camps outside a gate ('+Math.hypot(b.x-A.x,b.y-A.y).toFixed(0)+' px from its middle)');
 ok(L.length===1&&/lays siege to/.test(L[0]),'one line: '+L[0]);
 ok(t.besieged(A)&&A.closed()&&t.TownWall.shutTo(A)&&!A.besiegers().length&&O.eta(b)==null,'the holding is besieged, its gates shut');
 const days=n=>{for(let i=0;i<n;i++)S.day()},need=S.days(A),wall0=A.wall;
 // ---- too weak: it waits for hunger, then the last surrender
 b.troops=Array(4).fill('hum_levy');A.gar=20;ok(S.odds(A)<X.poor&&/Too strong/.test(S.words(b)),'four levies: too strong to storm ('+S.odds(A).toFixed(2)+')');
 L.length=0;days(need-1);ok(!S.ready(b)&&b.aim.sd===need-1&&A.gar===20,'day '+b.aim.sd+' of '+need+': not ready, and no guard lost with food inside');days(1);
 ok(S.ready(b)&&b.order==='besiege'&&L.some(m=>/too weak to storm/.test(m)),'ready, too weak: it waits and says so: '+L[L.length-1]);
 empty(A);days(5);ok(A.gar===15&&b.order==='besiege','no food inside: a guard a day');
 A.gar=3;L.length=0;G.capture=null;days(3);ok(G.capture===A&&A.gar===0&&L.some(m=>/surrenders/.test(m))&&b.order==='defend','the last gives up: its fate is yours to choose');
 {b.brain.think(b,.2);ok(b.order==='defend'&&!b.inside,'till you choose it stands by');t.showCapture();const q=document.getElementById('panel').textContent;ok(/has fallen/.test(q),'the window: '+q.slice(0,60));
  t.act('cap-peace');ok(A.owner==='player'&&!t.besieged(A),'taken in peace: yours');world();L.length=0;const inn=run(b,400,()=>b.inside===A.name||b.campOut===A.name);ok(inn&&/^Defending/.test(O.status(b)),'and it goes in to hold it: '+O.status(b))}
 // ---- strong: it storms by itself when ready; a storm told to; thrown back
 const back=(p,g=6)=>{if(p.inside)p.leave();p.campOut=null;world();clear();A.owner=oA;A.gar=g;foe(A);delete A.scar;fill(A);A.wall=wall0;t.Timed.of(A).set('sacked',0);t.Timed.of(A).set('turmoil',0);p.x=out.x;p.y=out.y;p.order='hold';p.aim=null;p.cool=0;L.length=0;go(p);run(p,900,()=>S.camped(p));P.x=p.x;P.y=p.y};
 {b.troops=Array(40).fill('hum_knight');back(b);t.breach;const n0=b.troops.length;ok(S.odds(A)>=X.dare,'forty knights: strong enough ('+S.odds(A).toFixed(1)+')');Math.random=()=>.5;days(need-1);ok(!G.capture,'not before it is ready');days(1);Math.random=rnd;
  ok(G.capture===A&&b.troops.length<=n0&&b.troops.length>n0*.5&&L.some(m=>/storms .* and takes it/.test(m)),'ready: it storms and takes it: '+L[L.length-1]);ok(t.Scars.of(A)?.gate,'its gate broken, as after a storm of a lord\'s');
  t.showCapture();t.act('cap-leave');world();L.length=0;b.brain.think(b,.2);ok(A.owner===oA&&b.order==='hold'&&!b.inside,'sacked and left: it does not stay: '+L[L.length-1])}
 {b.troops=Array(5).fill('hum_levy');back(b,12);ok(O.give(b,'besiege',{...b.aim,storm:true})&&b.aim.storm&&S.camped(b)&&!b.fight,'Storm told before it is ready: it will as soon as it is');Math.random=()=>.5;days(need);Math.random=rnd;
  ok(!G.capture&&b.order==='hold'&&A.gar<12&&L.some(m=>/thrown back/.test(m)),'too weak: thrown back, the garrison worn too ('+A.gar+' left): '+L[L.length-1]);ok(!t.besieged(A),'the siege is over')}
 {b.troops=Array(12).fill('hum_knight');back(b);b.aim.sd=need;Math.random=()=>.5;ok(O.give(b,'besiege',{...b.aim,storm:true})&&(G.capture===A||b.order==='hold'),'Storm when ready: at once');Math.random=rnd}
 // ---- a garrison big enough to hold its keep (world/keephold.js KeepHold): the walls stormed, the keep holds; the stair by the dice
 {const KH=t.KeepHold,H=t.KEEP_HOLD,F=t.KEEP_FIGHT,d0=G.day,f0=F.on;F.on=true;try{b.troops=Array(60).fill('hum_knight');back(b,20);Math.random=()=>.5;days(need);Math.random=rnd;const nm=t.KeepFight.name(A);
  ok(!G.capture&&KH.on(A)&&A.owner===oA&&A.gar>=F.least&&A.gar<=F.most&&S.camped(b)&&L.some(m=>/storms the walls of /.test(m)&&m.includes('hold the '+nm)),'a garrison of 20: it storms the walls and '+A.gar+' shut themselves in: '+L[L.length-1]);
  ok(t.Scars.of(A)?.gate&&KH.left(A)===H.days&&t.besieged(A),'its gate broken; the '+nm+' can hold '+H.days+' days');
  // (too weak for the stair: thrown back, it holds yet)
  {const g=A.gar,k=b.troops;b.troops=Array(8).fill('hum_levy');L.length=0;let i=0;Math.random=()=>[0,.999][i++]??.5;G.day++;days(1);Math.random=rnd;
   ok(!G.capture&&KH.on(A)&&A.gar<g&&A.gar>=1&&b.troops.length<=8&&L.some(m=>/thrown back from the /.test(m)),'eight levies at the stair: thrown back, the holders worn ('+g+' to '+A.gar+'): '+L[L.length-1]);b.troops=k}
  // (you make camp before it: your siege's page is the keep's)
  {P.x=b.x+10;P.y=b.y;G.bes=A;G.mode='besiege';t.showSiege();t.act('sg-camp');const k=P.siege&&P.siege.keep;
   ok(!!k&&k.list.length===A.gar&&k.day===KH.of(A).day&&document.getElementById('panel').textContent.includes('The '+nm+' of '+A.name)&&/data-act="kp-storm"/.test(document.getElementById('panel').innerHTML),'you make camp before it: the keep is yours to storm ('+(k&&k.list.length)+' hold it)');
   const sd=b.aim.sd;days(1);ok(!G.capture&&KH.on(A),'your siege there: your army waits for your word');P.siege=null;world();P.x=b.x;P.y=b.y}
  // (strong: the stair taken)
  {L.length=0;let i=0;Math.random=()=>[.999,0][i++]??.5;G.day++;days(1);Math.random=rnd;// (the stair's two throws: theirs high, the holders' low)
   ok(G.capture===A&&L.some(m=>m.includes('storms the '+nm+' of '+A.name+' and takes it')),'sixty knights at the stair: taken: '+L[L.length-1]);ok(!KH.on(A)||A.owner===oA,'its fate yours to decide');t.showCapture();t.act('cap-leave');world();ok(!KH.on(A),'sacked and left: no keep holding');L.length=0;b.brain.think(b,.2)}
  // (its stores gone: it yields)
  {b.troops=Array(60).fill('hum_knight');back(b,20);Math.random=()=>.5;days(need);const k=b.troops;b.troops=Array(8).fill('hum_levy');G.day+=H.days;L.length=0;days(1);Math.random=rnd;
   ok(G.capture===A&&L.some(m=>/it yields, its stores gone/.test(m)),'day '+H.days+' of it: the '+nm+' yields: '+L[L.length-1]);b.troops=k;t.showCapture();t.act('cap-leave');world();L.length=0;b.brain.think(b,.2)}
  // (the rule off: whole, as before)
  {H.on=false;b.troops=Array(60).fill('hum_knight');back(b,20);Math.random=()=>.5;days(need);Math.random=rnd;ok(G.capture===A&&!KH.on(A),'KEEP_HOLD.on false: it takes it whole');H.on=true;t.showCapture();t.act('cap-leave');world();L.length=0;b.brain.think(b,.2)}
  }finally{F.on=f0;H.on=true;G.day=d0}}
 // ---- away and back
 {b.troops=Array(20).fill('hum_knight');back(b);days(1);const x=b.x,y=b.y,aim={...b.aim};O.give(b,'go',O.atPoint(out.x,out.y));ok(!t.besieged(A),'sent off: the siege is lifted');run(b,.4);O.give(b,'besiege',aim);ok(b.aim.sd===1&&t.besieged(A),'called back at once: its days go on');
  b.x=out.x;b.y=out.y;L.length=0;run(b,.4);ok(b.aim.sd==null&&L.some(m=>/lifted/.test(m)),'driven off its camp: lifted: '+L[0])}
 // ---- two armies, one siege
 {back(b);const c=army('tavi',out.x+30,out.y,'hum_knight',10);go(c);run(c,900,()=>S.camped(c));ok(S.at(A).length===2&&S.at(A)[0]===b&&!near(b,c,6)&&S.might(S.at(A))>b.power(),'a second army joins the siege, its own place beside the first');P.comps.tavi.party=null}
 // ---- a lord rides to break it
 {back(b);const l=W.lords[0];l.dead=false;l.gone=false;l.fac=oA;l.troops=Array(9).fill('hum_foot');l.inside=null;l.fight=null;l.follow=null;l.with=null;l.defend=null;l.aid=null;l.state='relieve';l.tgt=A.name;l.cool=0;l.x=out.x;l.y=out.y;P.x=A.x+1500;P.y=A.y;
  const dd=t.LandDefence.lordPasses;t.LandDefence.lordPasses=()=>false;let met=false;for(let i=0;i<1500&&!met;i++){now+=200;G.clock+=.2*CK;l.brain.think(l,.2);met=!!l.fight}t.LandDefence.lordPasses=dd;ok(met&&b.fight===l.fight,'its realm\'s lord rides at the besiegers: a fight before the walls ('+Math.hypot(l.x-b.x,l.y-b.y).toFixed(0)+' px off, '+l.state+')');
  if(b.fight){const f=W.fights.find(f=>f.id===b.fight);t.endFight(f,f.sides.findIndex(s=>s.includes(b.uid)))}run(b,10);ok(S.camped(b),'beaten: the siege goes on')}
 // ---- your own siege leads
 {back(b);b.aim.sd=need+3;P.siege={town:A.name,days:1};days(1);ok(!G.capture&&b.aim.sd===need+4,'your own siege there: it waits for you');P.x=b.x+10;P.y=b.y;G.bes=A;G.mode='besiege';t.showSiege();ok(/They storm beside you/.test(document.getElementById('panel').textContent),'the siege\'s page counts it');
  const sb=window.startBattle;let e=null;window.startBattle=()=>{e=G.enc};try{t.startAssault(A,'siege',false)}finally{window.startBattle=sb}ok(e&&e.allies.some(f=>(f.src||f)===b),'and it storms beside you');P.siege=null;world()}
 // ---- defend: in by the gate, on the walls
 b.troops=Array(8).fill('hum_foot');b.order='hold';b.aim=null;clear();world();const g=t.gateGoal(me),st=t.Router.open(g.x,g.y+180,g);b.x=st.x;b.y=st.y;P.x=b.x;P.y=b.y;L.length=0;me.gar=4;fill(me);const in0=t.insideTroops(me).length;
 ok(O.give(b,'defend',O.atHold(me))&&/^Going to defend/.test(O.status(b)),'Defend: '+O.status(b));ok(run(b,900,()=>b.inside===me.name)&&L.length===1,'it goes in: '+L[0]);ok(t.insideTroops(me).length===in0+8&&/^Defending/.test(O.status(b))&&O.eta(b)==null,'its men stand with the garrison');
 {const gold=P.gold=100;b.troops=b.troops;const cd=t.canDraft;t.canDraft=()=>false;try{t.compDay()}finally{t.canDraft=cd}ok(P.gold<=gold&&b.inside===me.name,'no lodging to pay')}
 // a lord's siege: held, then lost
 const l=W.lords.find(o=>o.fac!=='player'&&o.fac!==P.fac&&t.atWar(o.fac,'player'))||W.lords.find(o=>o.fac===oA);t.setRel?.('player',l.fac,'war');Object.assign(l,{dead:false,gone:false,inside:null,fight:null,state:'siege',tgt:me.name,sd:3,follow:null,with:null});l.x=g.x+60;l.y=g.y+200;l.troops=Array(12).fill('hum_foot');
 {const hold=t.siegeHold(me);b.inside=null;const bare=t.siegeHold(me);b.inside=me.name;ok(hold>bare*1.3,'the walls hold the more for them ('+bare.toFixed(0)+' to '+hold.toFixed(0)+')');b.brain.think(b,.2);ok(b.inside===me.name,'besieged, it stays in');
  L.length=0;const n0=b.troops.length;t.siegeFails(l,me);ok(b.inside===me.name&&b.troops.length<=n0&&L.some(m=>/holds the walls/.test(m)),'the siege held: '+L.find(m=>/holds the walls/.test(m)))}
 {b.troops=Array(8).fill('hum_foot');ok(S.sallies(me,l).includes(b)===t.armyRelation(b,l)<0,'it sallies only at a foe');P.hostile={...(P.hostile||{})};t.Timed.of(P,'hostile').set(l.fac,1000);ok(S.sallies(me,l)[0]===b,'he is one: it would ride out with the lords inside');
  l.state='siege';l.tgt=me.name;l.troops=Array(3).fill('hum_levy');t.sallyOut(me,S.sallies(me,l),[l]);ok(b.fight&&b.fight===l.fight&&!b.inside,'and does');const f=W.fights.find(f=>f.id===b.fight);if(f)t.endFight(f,f.sides.findIndex(s=>s.includes(b.uid)));l.dead=true;l.state='rest';b.cool=0;ok(run(b,600,()=>b.inside===me.name),'won: back in')}
 {b.troops=Array(8).fill('hum_foot');const f=t.asParty({kind:'bandits',n:2,list:t.makeEnemies(2,false,'bandits'),x:0,y:0,t:0,a:0,idle:true,cool:9e9}),h=t.LandDefence;const q=t.Router.open(g.x+10,g.y+40,g);f.x=q.x;f.y=q.y;
  t.bandits.push(f);const nr=S.near(me,f);L.length=0;O.mind(b).look=0;S.guard(b);ok(!nr||!b.inside&&/rides out/.test(L.join(' ')),'raiders by its homes: it rides out ('+nr+') '+(L[0]||''));t.bandits.length=0;if(!b.inside)ok(run(b,600,()=>b.inside===me.name),'and goes back in ('+[b.order,b.fight,b.campOut,Math.round(b.x-g.x),Math.round(b.y-g.y),t.besieged(me)]+') '+L.slice(1).join(' | '))}
 // more men than beds: camped by the gate, in at once when a foe marches on it
 {const q0=me.T.quarter,n=Math.max(12,(q0||0)+20);b.leave();b.order='hold';b.troops=Array(n).fill('hum_foot');const g2=t.Router.open(g.x,g.y+90,g);b.x=g2.x;b.y=g2.y;P.x=b.x;P.y=b.y;const full=!!t.roomFor(me,n);O.give(b,'defend',O.atHold(me));run(b,900,()=>b.inside===me.name||b.campOut===me.name);ok(!full||b.campOut===me.name&&!b.inside,'no beds for '+n+': it camps by the gate ('+full+')');
  if(full){const x=b.x,y=b.y;run(b,5);ok(near(b,{x,y},1)&&/camped by its gate/.test(O.status(b)),'and stands: '+O.status(b));const sh=t.TownWall.shutTo;t.TownWall.shutTo=z=>z===me||sh.call(t.TownWall,z);try{run(b,.4);ok(b.inside===me.name&&b.packed,'a foe marches on it: all in, on the walls')}finally{t.TownWall.shutTo=sh}O.mind(b).look=0;ok(run(b,60,()=>b.campOut===me.name&&!b.inside),'he gone: back to its camp')}}
 {O.give(b,'follow');ok(!b.campOut&&!b.inside&&b.order==='follow','called away: its camp struck')}
 {b.troops=Array(20).fill('hum_foot');b.order='defend';O.setOut(b,'defend',O.atHold(me));b.campOut=null;b.enter(me,true);L.length=0;S.fell(me);ok(!b.inside&&b.order==='hold'&&b.troops.length<20&&/cuts its way out/.test(L[0]),'lost: '+L[0])}
 // ---- save and load
 {back(b);days(1);const r=JSON.parse(JSON.stringify(t.saveRecord())).P.comps.brann.party;ok(r.order==='besiege'&&r.aim.town===A.name&&r.aim.sd===1,'its siege is saved')}
 // ---- an open village
 if(V){foe(V);V.gar=3;b.leave;const q=t.Router.open(V.x+140,V.y+60,V);b.x=q.x;b.y=q.y;b.order='hold';b.aim=null;b.troops=Array(20).fill('hum_knight');go(b,V);ok(run(b,900,()=>S.camped(b))&&S.days(V)===2,'an open village: before it, two days ('+V.name+')');Math.random=()=>.5;days(2);Math.random=rnd;ok(G.capture===V,'and taken');G.capture=null}
 // ---- from above: a tap on a holding, the bar
 {back(b);H.select(b);H.bar(true);const bar=document.getElementById('armyBar'),q=k=>bar.querySelector('[data-army="'+k+'"]');ok(q('storm')&&q('storm').disabled&&!q('patrol')&&/Besieging .*day 0 of/.test(bar.textContent),'the bar: '+bar.querySelector('small').textContent);
  b.aim.sd=need;H.bar(true);ok(!q('storm').disabled,'ready: Storm can be told');const at=window.pickAt,far=t.MapCam.afar;window.pickAt=()=>A;try{const g=H.target(A.x,A.y);ok(far||g&&g.k==='besiege'&&g.aim.town===A.name,'a tap on a foe\'s castle: '+(g&&g.k));window.pickAt=()=>me;const m=H.target(me.x,me.y);ok(far||m&&m.k==='defend','a tap on yours: '+(m&&m.k))}finally{window.pickAt=at}
  O.give(b,'hold');H.bar(true);ok(!q('storm')&&q('patrol'),'away from the walls: Patrol again');H.drop()}
 A.owner=oA;me.owner=oM;
 }finally{performance.now=pn;window.log=log0;Math.random=rnd}
 ok(!ERR.length,'no runtime errors'+(ERR.length?': '+ERR[0]:''));
});
