'use strict';
// Supply lines (doc/COMMANDER_DESIGN.md "Supply lines, as built"; world/supplylines.js SupplyLines, ui/supplyview.js SupplyView): an
// army's camp before a wall: its base and its line, its food counting down and filled again, a foe on the line and off it, a band
// too small, hunger (the siege's days stand still, men leave, the siege lifted); a lord's siege the same, and the lord too weak to
// relieve a holding who stands on the line; your own camp fed into your packs, free from a fief and bought elsewhere, nothing
// through a cut line, a hungry band building nothing; the flag; what is known and drawn from above; save and load.
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,P=t.P,W=t.W,O=t.ArmyOrders,S=t.ArmySiege,SL=t.SupplyLines,SV=t.SupplyView,H=t.HighCommand,K=t.SUPPLY_LINES,TL=t.TILE,pn=performance.now;
 window.requestAnimationFrame=()=>0;t.TOWN_WALL.on=t.GATES.on=t.TERRAIN.on=true;const on0=K.on;K.on=true;Kit.begin('soldier',1);Kit.clear();Kit.world();t.GUIDE.on=false;G.quietEvents=true;G.encCool=1e9;
 let now=1e7;performance.now=()=>now;const L=[],log0=window.log;window.log=(m,...a)=>{L.push(m);return log0(m,...a)};const rnd=Math.random,yours0=S.yours;
 try{
 const near=(a,b,r)=>Math.hypot(a.x-b.x,a.y-b.y)<=r,world=()=>{t.hidePanel();G.mode='world';G.modal=false;G.enc=null;G.chase=null;P.tx=null;P.path=null;G.capture=null};
 const clear=()=>{W.monsters=[];W.critters=[];W.patrols=[];W.caravans=[];W.fights=[];t.bandits.length=0;W.lords.forEach(l=>{l.fight=null;l.inside=null;l.dead=true;l.back=1e9})};
 const army=(id,x,y,k,n)=>{P.comps[id]={ap:5,role:''};const c=t.compInit(id);c.ap=5;c.lv=20;P.troops={hum_levy:30,[k]:n+20};c.party=null;t.cpGive(id,k,1);const p=c.party;p.troops=Array(n).fill(k);p.x=x;p.y=y;p.cool=0;p.order='hold';p.aim=null;p.next=null;return p};
 const CK=t.DAY/t.DAY_SECONDS/t.WORLD_PACE,run=(p,s,until,d=.2)=>{for(let i=0;i<s/d;i++){now+=d*1000;G.clock+=d*CK;p.brain.think(p,d);if(until&&until())return true}return !until};
 const band=(x,y,n)=>{const b=t.asParty({kind:'bandits',n,list:t.makeEnemies(n,false,'bandits'),x,y,t:0,a:0,idle:true,cool:9e9});t.bandits.push(b);return b};
 const foe=(f,on=true)=>{t.Timed.of(P,'hostile').set(f,on?1000:0)},fill=z=>{t.ensureEcon(z);for(const g of t.FOODS)z.stock[g]=500},stock=z=>t.FOODS.reduce((a,g)=>a+(z.stock[g]||0),0);
 const bag=()=>{for(const g of t.FOODS)t.goodTake(g,1e9)},hours=n=>{for(let i=0;i<n;i++){now+=2000;SL.hour()}},said=re=>L.filter(m=>re.test(m)),pt=q=>({x:q[0],y:q[1]});
 clear();world();t.seenArr().fill(1);
 // a walled castle or fort of a realm, and a holding of yours it can be reached from by the road
 const F=t.TOWNS.filter(z=>z.owner&&z.owner!=='player'&&t.TownWall.of(z)&&t.wallOf(z)>=1&&!z.gone),A=F.find(z=>z.kind==='castle')||F[0],oA=A.owner,
   me=t.TOWNS.filter(z=>z!==A&&z.owner&&z.owner!==oA&&!z.gone&&z.kind!=='village'&&t.Router.reach(t.gateGoal(z),t.gateGoal(A))).sort((a,b)=>Math.hypot(a.x-A.x,a.y-A.y)-Math.hypot(b.x-A.x,b.y-A.y))[0];
 ok(A&&me,'a walled holding to besiege and one to feed the camp: '+[A,me].map(z=>z&&z.name+' '+z.kind+' '+z.owner).join(', ')+'; you serve '+P.fac);
 const oM=me.owner;me.owner='player';foe(oA);t.TOWNS.forEach(fill);A.gar=60;
 const c0=t.TownWall.camp(A,{x:me.x,y:me.y}),out=t.Router.open(c0.x+(c0.x>A.x?150:-150)*(Math.abs(c0.x-A.x)>40?1:0),c0.y+(Math.abs(c0.x-A.x)>40?0:c0.y>A.y?150:-150),P);
 const go=(p,z=A)=>{P.x=p.x;P.y=p.y;const r=O.give(p,'besiege',O.atHold(z));P.x=A.x+1500;P.y=A.y;return r};
 // ---- an army's camp: its base, its line
 let b=army('brann',out.x,out.y,'hum_levy',20);ok(SL.on()&&!SL.camps().length&&SL.words(b.aim)==='','no siege: no camp, no words');
 ok(go(b)&&run(b,900,()=>S.camped(b)),'the army camps before '+A.name);
 const cb=()=>SL.campOf(b);hours(1);const s=b.aim.sup,B=s&&t.townBy(s.base),cand=SL.bases(cb()),pts=SL.line(cb());
 ok(SL.camps().length===1&&cb().t===A&&B&&cand.includes(B)&&S.yours(B)&&cand.every(z=>t.Router.days(t.gateGoal(B),b.aim)<=t.Router.days(t.gateGoal(z),b.aim)+1e-9),'its base: the nearest holding of yours by the road with food, '+(B&&B.name)+' of '+cand.map(z=>z.name).join(', '));
 ok(pts&&pts.length>1&&near(pt(pts[0]),t.gateGoal(B),2*TL)&&near(pt(pts[pts.length-1]),b.aim,2*TL)&&SL.length(pts)>=Math.hypot(B.x-b.aim.x,B.y-b.aim.y)-2*TL,'its line: the way from the base\'s gate to the camp ('+(pts&&pts.length)+' points, '+(pts&&SL.length(pts).toFixed(0))+' px)');
 ok(SL.line(cb())===pts,'the line is kept, not planned again');
 ok(s.food===K.start&&!s.cut&&SL.words(b.aim)==='food for '+K.start+' days, from '+B.name&&O.status(b).endsWith(SL.words(b.aim)),'pitched with '+K.start+' days of food: '+O.status(b));
 // ---- food counts down and is filled again
 const need=SL.men(cb())*K.ration;let f0=stock(B);S.day();
 ok(b.aim.sd===1&&s.food===K.start+K.bring-1&&f0-stock(B)===Math.ceil(need*K.bring),'an open line: '+K.bring+' days of food come ('+(f0-stock(B))+' out of '+B.name+'\'s stores for '+SL.men(cb())+' men), one eaten: '+s.food);
 f0=stock(B);S.day();ok(b.aim.sd===2&&s.food===K.store-1&&f0-stock(B)===Math.ceil(need),'the next day: filled to its '+K.store+' at most, one eaten: '+s.food);
 // ---- a foe on the line cuts it; off the line, or too few, it does not
 const mid=SL.along(pts,.5),bd=band(mid.x,mid.y,K.men+2);L.length=0;hours(1);
 ok(s.cut&&s.cut.why==='foe'&&said(/supply line is cut by/).length===1&&/^Brann|supply line is cut by the /.test(said(/cut by/)[0]),'a band of '+bd.troops.length+' on the line cuts it: '+said(/cut by/)[0]);
 hours(23);ok(said(/supply line is cut by/).length===1,'said once');
 f0=stock(B);S.day();ok(b.aim.sd===3&&s.food===K.store-2&&stock(B)===f0&&/^supply cut .*: food for 3 days$/.test(SL.words(b.aim)),'nothing comes, the camp eats its own: '+SL.words(b.aim));
 bd.x=mid.x+K.cut*4;bd.y=mid.y+K.cut*4;L.length=0;hours(1);const offD=SL.off(pts,bd.x,bd.y);
 ok(offD>K.cut&&!s.cut&&said(/supply line before .* is open again/).length===1,'the band '+offD.toFixed(0)+' px off the line: open again, said once: '+L[0]);
 hours(3);ok(L.length===1,'and no more of it');
 bd.x=mid.x;bd.y=mid.y;hours(K.half-1);bd.x=mid.x+K.cut*4;bd.y=mid.y+K.cut*4;hours(1);f0=stock(B);S.day();ok(stock(B)<f0&&s.food===K.store-1,'cut for '+(K.half-1)+' hours of a day: the wagons still come');
 bd.troops=bd.troops.slice(0,K.men-1);bd.x=mid.x;bd.y=mid.y;L.length=0;hours(2);ok(!s.cut&&!L.length,'a band of '+bd.troops.length+' on the line: too few to cut it');
 {army('elske',mid.x,mid.y,'hum_levy',12);hours(1);ok(!s.cut,'an army of yours on it: no cut');P.comps.elske.party=null}
 // ---- hunger: the siege's days stand still, men leave, the siege is lifted
 bd.troops=t.makeEnemies(K.men+2,false,'bandits');hours(1);ok(s.cut,'cut again');
 s.food=1;const day=()=>{hours(24);S.day()};L.length=0;day();const sd0=b.aim.sd;ok(s.food===0&&!s.hungry&&sd0===5,'its last day of food eaten: day '+sd0);
 day();ok(s.hungry===1&&b.aim.sd===sd0&&said(/goes hungry before/).length===1&&SL.words(b.aim)==='hungry, day 1','no food: the day does not count ('+b.aim.sd+'), said: '+said(/hungry/)[0]);
 for(let i=1;i<K.desert;i++)day();ok(s.hungry===K.desert&&b.troops.length===20&&b.aim.sd===sd0,K.desert+' hungry days: no one has left yet');
 day();const lost=20-b.troops.length;ok(lost===Math.round(20*K.loss)&&said(/to hunger before/).length===1&&b.order==='besiege','day '+s.hungry+': '+lost+' of 20 leave: '+said(/to hunger/)[0]);
 b.troops=Array(K.least+1).fill('hum_levy');day();ok(b.troops.length===K.least,'never under '+K.least+' men: '+b.troops.length);
 {L.length=0;let n=0;while(b.order==='besiege'&&n++<K.lift)day();ok(s.hungry===K.lift&&b.order==='defend'&&b.aim.town===B.name&&b.troops.length===K.least&&said(/lifts the siege of .*no food.*falls back to/).length===1&&!S.on(A),K.lift+' hungry days: it lifts the siege and falls back to its base: '+said(/lifts the siege/)[0])}
 ok(!SL.camps().length,'no camp left');
 // ---- fed again: hunger ends
 t.bandits.length=0;b=army('brann',out.x,out.y,'hum_levy',20);ok(go(b)&&run(b,900,()=>S.camped(b)),'a new siege');hours(1);
 {const z=b.aim.sup,m2=SL.along(SL.line(cb()),.5);z.food=0;z.hungry=0;band(m2.x,m2.y,K.men+2);day();ok(z.hungry===1,'hungry');t.bandits.length=0;L.length=0;day();ok(!z.hungry&&b.aim.sd===1&&said(/eats again before/).length===1&&said(/open again/).length===1,'the line open: it eats again and the day counts: '+L.join(' / '))}
 // ---- its base lost: another, or none
 {const z=b.aim.sup,was=t.townBy(z.base),o=was.owner;L.length=0;was.owner=oA;hours(1);const nb=z.base&&t.townBy(z.base);was.owner=o;
  ok(nb!==was&&(nb?said(/is fed from/).length===1:z.cut&&z.cut.why==='base'&&said(/has no holding to feed it/).length===1),'its base taken: '+(nb?'fed from '+nb.name:'no holding to feed it')+': '+L[0]);
  delete z.seek;z.base=null;hours(1);ok(z.base===was.name&&!z.cut,'yours again: its base again')}
 // ---- a lord's siege: fed from a fief of his realm, hungry, lifted
 const fl=t.FIDS.find(f=>f!==oA&&f!==P.fac&&t.fiefsOf(f).some(z=>z!==A&&t.Router.reach(t.gateGoal(z),t.gateGoal(A)))),l=W.lords[0],lc=t.TownWall.camp(A,{x:A.x,y:A.y+400});
 O.stop(b);b.x=out.x;b.y=out.y;P.x=A.x+1500;P.y=A.y;
 Object.assign(l,{dead:false,gone:false,fac:fl,inside:null,fight:null,follow:null,with:null,defend:null,aid:null,campaign:null,state:'siege',tgt:A.name,sd:0,cool:0,x:lc.x,y:lc.y});l.troops=Array(20).fill('hum_foot');delete l.sup;
 W.rel[t.rk(fl,oA)]={s:'war',since:G.day};
 ok(fl&&t.atWar(fl,oA)&&SL.camps().length===1&&SL.campOf(l),'a lord of '+fl+' besieges '+A.name);
 hours(1);const ls=l.sup,LB=ls&&t.townBy(ls.base);ok(LB&&LB.owner===fl&&LB!==A&&SL.line(SL.campOf(l)),'his base: a fief of his realm, '+(LB&&LB.name));
 {f0=stock(LB);Math.random=()=>.5;try{t.worldDay()}finally{Math.random=rnd}ok(l.state==='siege'&&l.sd===1&&ls.food===K.start+K.bring-1&&stock(LB)<f0,'his day (realms.js): fed, the day counts: day '+l.sd+', food '+ls.food)}
 {const own=t.fiefsOf(fl),was=own.map(z=>z.owner);own.forEach(z=>{z.owner=oA});ok(!t.fiefsOf(fl).length&&!SL.campOf(l)&&SL.feed(l,A,l)===true&&ls.food===K.start+K.bring-1,'his realm with no holding left: he lives off the land, no line, no hunger');own.forEach((z,i)=>{z.owner=was[i]})}
 const lp=SL.line(SL.campOf(l)),lm=SL.along(lp,.5);foe(fl);P.x=lm.x;P.y=lm.y;L.length=0;hours(1);
 ok(P.fighters>=K.men&&ls.cut&&ls.cut.by==='your band'&&said(/^You cut .* supply line before /).length===1,'you on his line: '+L[0]);
 ls.food=0;{hours(24);Math.random=()=>.5;try{t.worldDay()}finally{Math.random=rnd}ok(l.state==='siege'&&l.sd===1&&ls.hungry===1,'hungry: his day does not count')}
 {const lday=()=>{hours(24);return SL.feed(l,A,l)};for(let i=1;i<K.desert;i++)lday();lday();ok(l.troops.length===20-Math.round(20*K.loss),'past '+K.desert+' hungry days his men leave: '+l.troops.length+' of 20');
  let n=0;while(l.state==='siege'&&n++<K.lift)lday();ok(l.state!=='siege'&&!l.sup&&(!l.tgt||t.townBy(l.tgt).owner===fl)&&!SL.camps().length,K.lift+' hungry days: he lifts the siege and goes '+l.state+' to '+l.tgt)}
 // ---- a lord too weak to relieve a holding stands on the besiegers' line
 foe(fl,false);P.x=A.x+1500;P.y=A.y;b=army('brann',out.x,out.y,'hum_knight',20);ok(go(b)&&run(b,900,()=>S.camped(b)),'your army before '+A.name+' again');hours(1);
 {const z=b.aim.sup,bp=SL.line(cb()),q=SL.along(bp,1-K.sit);Object.assign(l,{dead:false,fac:oA,state:'relieve',tgt:A.name,cool:0,fight:null,inside:null,x:out.x+60,y:out.y+60});
  l.troops=Array(80).fill('hum_knight');ok(!SL.sits(l,[b],1),'a lord strong enough ('+l.power().toFixed(0)+' against '+S.might([b]).toFixed(0)+'): at the army, as before');
  l.troops=Array(K.men-1).fill('hum_levy');ok(!SL.sits(l,[b],1),'too few men to cut a line: at the army');
  l.troops=Array(K.men+3).fill('hum_levy');let n=0,all=true;while(!near(l,q,7)&&n++<6000){now+=200;all=S.relief(l,A,3)&&all}
  ok(all&&near(l,q,7)&&!b.fight&&!l.fight,'too weak ('+l.power().toFixed(0)+'): he goes to stand on its line, '+Math.hypot(l.x-q.x,l.y-q.y).toFixed(0)+' px from its middle, after '+n+' steps');
  L.length=0;hours(1);ok(z.cut&&z.cut.by===t.lordName(l)&&said(/supply line is cut by/).length===1,'and cuts it: '+L[0]);l.dead=true;hours(1);ok(!z.cut,'gone: open')}
 // ---- your own camp: fed into your packs
 O.stop(b);b.x=out.x;b.y=out.y;P.x=c0.x;P.y=c0.y;P.siege={town:A.name,days:0};t.BAND.hungry=0;hours(1);
 const ys=P.siege.sup,YB=ys&&t.townBy(ys.base),eat=Math.ceil(t.bandFoodHour(false)*24),cp=()=>SL.campOf(P);
 ok(SL.camps().length===1&&YB&&S.yours(YB)&&SL.line(cp())&&/Wagons from /.test(SL.page(P.siege,A)),'your camp before '+A.name+': fed from '+(YB&&YB.name)+'; your band eats '+eat+' a day');
 bag();P.gold=500;f0=stock(YB);L.length=0;t.siegeDay();
 ok(t.foodN()===K.bring*eat&&f0-stock(YB)===K.bring*eat&&P.gold===500&&P.siege.days>=1&&said(/^Wagons from .* bring \d+ food to your camp\.$/).length===1,'a fief of yours: '+t.foodN()+' food into your packs, free: '+said(/Wagons/)[0]);
 {const g0=t.foodN();for(let i=0;i<4;i++)t.siegeDay();ok(t.foodN()>g0&&t.foodN()<=K.store*eat,'kept to '+K.store+' days of food at most: '+t.foodN())}
 S.yours=()=>false;delete ys.seek;ys.base=null;hours(1);const MB=ys.base&&t.townBy(ys.base);
 {bag();P.gold=500;L.length=0;f0=stock(MB);t.siegeDay();const paid=500-P.gold;ok(MB&&!t.hostileTo(MB.owner)&&t.foodN()===K.bring*eat&&paid>0&&f0-stock(MB)===K.bring*eat&&said(/bring \d+ food to your camp, for \d+ gold\.$/).length===1&&/bought at its market/.test(SL.page(P.siege,A)),'no holding of your side: bought at '+(MB&&MB.name)+'\'s market for '+paid+' gold: '+said(/Wagons/)[0]);
  bag();P.gold=0;L.length=0;t.siegeDay();ok(t.foodN()===0&&said(/No gold to buy food at/).length===1,'no gold: nothing bought: '+L[0]);t.siegeDay();ok(said(/No gold to buy food at/).length===1,'said once')}
 S.yours=yours0;delete ys.seek;ys.base=null;hours(1);P.gold=500;
 {const yp=SL.line(cp()),ym=SL.along(yp,.5);band(ym.x,ym.y,K.men+2);bag();L.length=0;hours(24);const d0=P.siege.days;t.siegeDay();
  ok(ys.cut&&said(/^Your supply line is cut by/).length===1&&t.foodN()===0&&/is cut by/.test(SL.page(P.siege,A))&&P.siege.days>d0,'a band on your line: nothing comes ('+said(/cut by/)[0]+'); the camp still builds while you have food');
  t.BAND.hungry=5;L.length=0;const d1=P.siege.days;t.siegeDay();ok(P.siege.days===d1&&said(/builds nothing before/).length===1,'your band hungry: nothing built that day: '+L[0]);t.siegeDay();ok(P.siege.days===d1&&said(/builds nothing/).length===1,'said once');
  t.BAND.hungry=0;t.bandits.length=0;L.length=0;hours(1);ok(!ys.cut&&said(/^Your supply line before .* is open again/).length===1,'the band gone: '+L[0]);const d2=P.siege.days;t.siegeDay();ok(P.siege.days>d2&&t.foodN()>0,'fed, it builds again')}
 // ---- seen from above: your lines, and a foe's where his camp is known
 ok(go(b)&&run(b,900,()=>S.camped(b)),'your army camps again');P.x=c0.x;P.y=c0.y;hours(1);
 {Object.assign(l,{dead:false,fac:fl,state:'siege',tgt:me.name,sd:0,x:me.x+2000,y:me.y+2000,fight:null,inside:null});me.owner=oM;const kn=()=>{SV.seenAt=-1e9;return SV.camps().map(c=>c.o)};
  const k1=kn();ok(k1.includes(P)&&k1.includes(b)&&!k1.includes(l),'your camps\' lines known; a lord\'s far camp, unseen: not');
  l.x=b.x+20;l.y=b.y;ok(kn().includes(l),'seen by your army: known');l.x=me.x+2000;l.y=me.y+2000;me.owner='player';ok(kn().includes(l),'before a holding of yours: known');l.dead=true;
  const calls=[],cols=new Set,g=new Proxy({},{get:(o,k)=>k in o?o[k]:(...a)=>{calls.push(k)},set:(o,k,v)=>{o[k]=v;if(k==='strokeStyle')cols.add(v);return true}}),n=k=>calls.filter(c=>c===k).length;
  SV.seenAt=-1e9;SV.draw(g,H);ok(n('save')===2&&n('restore')===2&&n('stroke')>=4&&cols.has(K.map.col)&&!cols.has(K.map.bad)&&n('rect')===2,'drawn: two wheat lines, a wagon on each ('+n('stroke')+' strokes)');
  const bp=SL.line(cb()),bm=SL.along(bp,.5);band(bm.x,bm.y,K.men+2);hours(1);calls.length=0;cols.clear();SV.draw(g,H);ok(b.aim.sup.cut&&cols.has(K.map.bad)&&n('rect')===[P.siege,b.aim].filter(h=>!h.sup.cut).length&&n('save')===2,'a cut line: red past the cut, no wagon ('+n('rect')+' left)');t.bandits.length=0;hours(1)}
 // ---- saved with what it belongs to; an old save: made afresh
 {Object.assign(l,{dead:false,fac:fl,state:'siege',tgt:A.name,sd:0,x:lc.x,y:lc.y});delete l.sup;hours(1);const r=JSON.parse(JSON.stringify(t.saveRecord())),rl=r.world.lords.find(x=>x.id===l.id);
  ok(r.P.siege.sup.base===ys.base&&r.P.comps.brann.party.aim.sup.food===b.aim.sup.food&&rl&&rl.sup&&rl.sup.base===l.sup.base&&!!l.sup.base,'saved: your siege\'s, the army\'s (on its aim), the lord\'s');
  ok(!JSON.stringify(r.P.siege.sup).includes('pts'),'the line itself is not saved: planned again');
  delete b.aim.sup;ok(SL.words(b.aim)===''&&O.status(b).startsWith('Besieging'),'an old save, no state: no words');S.day();ok(b.aim.sup&&b.aim.sup.base&&b.aim.sup.food===K.start+K.bring-1,'made afresh on its day: '+SL.words(b.aim));l.dead=true}
 // ---- off with the flag
 {K.on=false;const sd=b.aim.sd,z=b.aim.sup.food;ok(!SL.camps().length&&SL.feed(b,A,b.aim)===true&&SL.yourDay(P.siege,A)===true&&SL.words(b.aim)===''&&SL.page(P.siege,A)===''&&b.aim.sup.food===z,'SUPPLY_LINES.on false: no camps, every day fed, no words');
  band(mid.x,mid.y,K.men+2);hours(24);S.day();ok(b.aim.sd===sd+1&&!b.aim.sup.cut,'its siege\'s days count as before');t.bandits.length=0;K.on=true}
 // ---- a real save and load
 {const f=b.aim.sup.food,base=b.aim.sup.base,yb=P.siege.sup.base;t.saveGame(true,'quick');b.aim.sup.food=99;P.siege.sup.base='nowhere';t.loadGame('quick');const p=t.P.comps.brann.party;
  ok(p&&p.aim.sup&&p.aim.sup.food===f&&p.aim.sup.base===base&&t.P.siege.sup.base===yb&&/food for .* days, from /.test(SL.words(p.aim)),'loaded: '+(p&&SL.words(p.aim)));G.mode='world';G.modal=false;t.hidePanel();
  SL.hour();ok(SL.line(SL.campOf(p))&&SL.camps().length===2,'and its line planned again')}
 t.P.siege=null;A.owner=oA;me.owner=oM;
 }finally{performance.now=pn;window.log=log0;Math.random=rnd;S.yours=yours0;K.on=on0;T.BAND.hungry=0}
 ok(!ERR.length,'no runtime errors'+(ERR.length?': '+ERR[0]:''));
});
