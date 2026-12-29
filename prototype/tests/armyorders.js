'use strict';
// Your armies under orders from the map (doc/COMMANDER_DESIGN.md step 1; data/armyorders.js, world/armyorders.js ArmyOrders,
// ui/highcommand.js HighCommand): each order's march by the router's ways, arrival, the foe gone, lost, too strong or in the way, an
// order out of sight on its way, Cancel, save and load; then from above: a tap that chooses an army, a tap that sends it, in the
// country and in the realm, travel untouched with none chosen, the bar, the list.
Kit.suite(({ok})=>{
 const t=T,G=t.G,P=t.P,W=t.W,O=t.ArmyOrders,H=t.HighCommand,C=t.MapCam,SZ=t.STRATEGIC_ZOOM,R=t.ARMY_RULES,TL=t.TILE,pn=performance.now;
 window.requestAnimationFrame=()=>0;Kit.begin('soldier',1);Kit.clear();Kit.world();t.GUIDE.on=false;G.quietEvents=true;G.encCool=1e9;
 let now=1e7;performance.now=()=>now;
 // (a 3x screen, as tests/strategiczoom.js: the country's stops are there to see)
 const cap0=t.RENDER.cap,dprD=Object.getOwnPropertyDescriptor(window,'devicePixelRatio');Object.defineProperty(window,'devicePixelRatio',{get:()=>3,configurable:true});t.RENDER.cap=Infinity;
 const said=()=>{const L=[];return{L,off:(o=>{window.log=(m,...a)=>{L.push(m);return o(m,...a)};return()=>{window.log=o}})(window.log)}},LOG=said();
 try{
 const world=()=>{t.hidePanel();G.mode='world';G.modal=false;G.enc=null;G.chase=null;P.tx=null;P.path=null},near=(a,b,r)=>Math.hypot(a.x-b.x,a.y-b.y)<=r;
 // open ground, wide, far from every holding
 const open=(tx,ty,r)=>{for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(t.tAt(tx+i,ty+j)!==t.T_OPEN)return false;return true};
 let S=null;for(const r of [16,12,9]){for(let ty=60;ty<t.MH-60&&!S;ty+=2)for(let tx=80;tx<t.MW-80&&!S;tx+=2)if(open(tx,ty,r)&&t.TOWNS.every(z=>Math.hypot(z.x-tx*TL,z.y-ty*TL)>r*TL+60))S={x:tx*TL+8,y:ty*TL+8,r:r*TL};if(S)break}
 t.seenArr().fill(1);const M=S.r-12;
 const clear=()=>{W.monsters=[];W.critters=[];W.lords.forEach(l=>{if(near(l,S,900)){l.x+=l.x>t.MW*8?-2500:2500}});W.patrols=[];W.caravans=[];t.bandits.length=0;P.food=900};
 const spare=t.moveStep(1,1),army=(id,x,y,k='hum_spear',n=12)=>{P.comps[id]={ap:5,role:''};const c=t.compInit(id);c.ap=5;c.lv=8;P.troops={hum_levy:30,[k]:30};t.cpGive(id,k,n);const p=c.party;p.x=x;p.y=y;p.cool=0;p.order='hold';p.aim=null;p.next=null;return p};
 const band=(x,y,n)=>{const b=t.asParty({kind:'bandits',n,list:t.makeEnemies(n,false,'bandits'),x,y,t:0,a:0,idle:true,cool:9e9});t.bandits.push(b);return b};
 // (one army's mind alone, s seconds of it, the world's clock with it: hours an hour's share)
 // (p's side wins its fight)
 const won=p=>{const f=W.fights.find(f=>f.id===p.fight||f===p.fight);t.endFight(f,f.sides.findIndex(s=>s.includes(p.uid)))};
 const HS=t.DAY/24,CK=t.DAY/t.DAY_SECONDS/t.WORLD_PACE,run=(p,s,until,d=.2)=>{for(let i=0;i<s/d;i++){now+=d*1000;G.clock+=d*CK;p.brain.think(p,d);if(until&&until())return true}return !until};
 clear();P.x=S.x;P.y=S.y;world();const b=army('brann',S.x-60,S.y);
 ok(spare>0&&b&&b.mapKind==='cparty'&&O.all().includes(b)&&O.why(b,'go',{x:S.x+40,y:S.y})==='','an army of yours: a companion\'s party');
 // ---- go
 {const a=O.atPoint(S.x+M*.6,S.y+M*.5);LOG.L.length=0;ok(O.give(b,'go',a)&&b.order==='go'&&!b.next&&near(b.aim,a,1),'Go, in your sight: it has the order at once');
  const w=O.way(b),h=O.eta(b);ok(w&&w.pts.length>=2&&near({x:w.pts[w.pts.length-1][0],y:w.pts[w.pts.length-1][1]},a,2)&&h>0,'its way is drawn to the place, '+O.long(h));
  let px=b.x,py=b.y,jump=0,c0=G.clock;const there=run(b,900,()=>{jump=Math.max(jump,Math.hypot(b.x-px,b.y-py));px=b.x;py=b.y;return b.order==='hold'}),hrs=(G.clock-c0)/HS;
  ok(there&&near(b,a,R.at+2)&&jump<=t.moveStep(t.partySpeed(b,b.troops),.2)*1.6+1,'it marches there step by step (the longest '+jump.toFixed(1)+' px) and holds');
  ok(LOG.L.filter(m=>/reached/.test(m)).length===1&&LOG.L.length===1,'one plain line: '+LOG.L[0]);
  ok(Math.abs(hrs-h)<Math.max(.6,h*.5),'about when it said ('+h.toFixed(2)+' h said, '+hrs.toFixed(2)+' h taken)');
  const x=b.x,y=b.y;run(b,30);ok(near(b,{x,y},1),'holding, it stands')}
 // ---- hold against what comes near, and back to its post
 {const f=band(b.x+60,b.y,2);ok(O.minds(b,f,60)&&run(b,60,()=>!!b.fight||f.fight),'holding, it turns on a weak band by its post');if(b.fight)won(b);clear();b.fight=null;b.cool=0;
  const q={...b.aim};b.x+=30;run(b,60);ok(b.order==='hold'&&near(b,q,8),'and goes back to its post')}
 // ---- attack
 {const f=band(b.x-120,b.y-40,3);LOG.L.length=0;ok(O.kindOf(f)==='foe'&&O.give(b,'attack',O.at(f))&&b.order==='attack','Attack a band');
  let met=false;for(let k=0;k<600&&!met;k++){f.x-=.05;run(b,.4);met=!!b.fight}ok(met&&b.fight&&near(b,f,40),'it goes after it and meets it: a fight');
  if(met)won(b);ok(b.order==='hold'&&!b.fight,'won: it holds where it fought');clear();b.fight=null;b.cool=0}
 {b.x=S.x;b.y=S.y;const f=band(b.x-100,b.y,3);O.give(b,'attack',O.at(f));run(b,2);t.bandits.length=0;LOG.L.length=0;run(b,300,()=>b.order==='hold');ok(b.order==='hold'&&LOG.L.length===1&&/gone/.test(LOG.L[0]),'its foe gone: it holds and says so: '+LOG.L[0])}
 {b.x=S.x;b.y=S.y;const f=band(b.x-100,b.y,3);O.give(b,'attack',O.at(f));P.x=S.x+5000;f.x=b.x+4000;f.y=b.y;LOG.L.length=0;run(b,900,()=>b.order==='hold');
  ok(b.order==='hold'&&LOG.L.length===1&&/lost/.test(LOG.L[0]),'its foe out of everyone\'s sight: it goes to where it was last seen, no farther: '+LOG.L.join(' | ')+' ('+b.order+', '+!!b.next+')');P.x=S.x;P.y=S.y;clear()}
 // ---- too weak
 {b.x=S.x-M*.6;b.y=S.y;const f=band(S.x+M*.7,S.y,40);O.give(b,'attack',O.at(f));LOG.L.length=0;let least=1e9;run(b,900,()=>{least=Math.min(least,Math.hypot(b.x-f.x,b.y-f.y));return b.order==='hold'});
  ok(f.power()>b.power()*R.dare&&b.order==='hold'&&!b.fight&&least>30&&LOG.L.length===1&&/too strong/.test(LOG.L[0]),'a host too strong: it does not throw itself at it ('+least.toFixed(0)+' px off), stops and sends word: '+LOG.L[0]);
  // (the same across its way, going past)
  const a=O.atPoint(f.x+8,f.y);b.x=f.x-140;b.y=f.y;t.ArmyOrders.mind(b).said=null;O.give(b,'go',a);LOG.L.length=0;least=1e9;run(b,400,()=>{least=Math.min(least,Math.hypot(b.x-f.x,b.y-f.y));return b.order==='hold'});
  ok(!b.fight&&least>30&&LOG.L.length>=1&&LOG.L.length<=2&&/keeps off/.test(LOG.L[0]),'across its way: it keeps off, said once, and gives up in the end ('+LOG.L.length+' lines, order '+b.order+')');clear();O.mind(b).off=null}
 // ---- nowhere to go
 {const reach=t.Router.reach;t.Router.reach=()=>false;try{ok(!O.give(b,'go',{x:S.x,y:S.y})&&b.order==='hold','a place with no way there: refused, its order as it was')}finally{t.Router.reach=reach}
  const travel=t.Router.travel;O.give(b,'go',O.atPoint(S.x+60,S.y+60));t.Router.travel=()=>false;LOG.L.length=0;try{run(b,1)}finally{t.Router.travel=travel}ok(b.order==='hold'&&LOG.L.length===1&&/cannot get/.test(LOG.L[0]),'its way barred: it holds and says so: '+LOG.L[0])}
 // ---- escort
 {const c=t.asParty({kind:'caravan',mapKind:'caravan',x:S.x-40,y:S.y+40}),o=band(S.x-40,S.y+40,2);t.bandits.length=0;const rel=O.kindOf,by=t.partyBy;
  // (a friend by hand: a lord's party of the hero's own side stands for the caravan)
  const L=W.lords.find(l=>!l.dead&&O.kindOf(l)==='friend');if(L){const x0=L.x,y0=L.y;L.inside=null;L.x=S.x-40;L.y=S.y+40;b.x=S.x-120;b.y=S.y;LOG.L.length=0;ok(O.give(b,'escort',O.at(L))&&b.order==='escort','Escort a friend ('+t.followName(L)+')');
   for(let k=0;k<200;k++){if(k<120)L.x+=.35;run(b,.4)}ok(near(b,L,R.by+12)&&!near(b,L,4)&&b.order==='escort','it keeps by them as they walk ('+Math.hypot(b.x-L.x,b.y-L.y).toFixed(0)+' px off; '+b.order+(LOG.L.length?', '+LOG.L.join(' | '):'')+')');
   const x=b.x;run(b,10);ok(Math.abs(b.x-x)<2,'and stands when they stand');L.x=x0;L.y=y0;const d=L.dead;L.dead=true;LOG.L.length=0;run(b,1);L.dead=d;ok(b.order==='hold'&&LOG.L.length===1,'they are gone: '+LOG.L[0])}else ok(false,'no friend to escort in this world')}
 // ---- the older orders, and Return
 {O.give(b,'patrol',{x:b.x,y:b.y});ok(b.order==='patrol'&&!!b.base&&!b.aim,'Patrol: the holding nearest it, '+b.base);t.cpOrder('brann','follow');ok(b.order==='follow'&&!b.aim&&!b.next,'Follow as ever')}
 // ---- out of sight: the order on its way
 {b.order='hold';b.aim=null;b.x=S.x-M*.5;b.y=S.y;P.x=S.x+3000;P.y=S.y;const a=O.atPoint(S.x,S.y);ok(!O.heard(b)&&O.give(b,'go',a)&&b.order==='hold'&&b.next?.k==='go','out of your sight: the order is on its way ('+O.hours(b).toFixed(1)+' h)');
  ok(/on its way/.test(O.status(b))&&O.eta(b)>=O.hours(b)-.01,'and says so: '+O.status(b)+', '+O.long(O.eta(b)));
  const x=b.x;run(b,20);ok(b.next&&Math.abs(b.x-x)<8,'till then it does as it did');b.next.due=t.Clock.hours();run(b,1);ok(!b.next&&b.order==='go','it comes: it sets out');
  O.give(b,'hold');ok(b.next?.k==='hold'&&!b.next.aim,'Hold sent after it');run(b,5);const q={x:b.x,y:b.y};b.next.due=0;run(b,1);ok(b.order==='hold'&&near(b.aim,q,8),'and it holds where the order found it')}
 // ---- save and load
 {O.give(b,'go',O.atPoint(S.x+60,S.y));b.order='go';b.aim={x:S.x+60,y:S.y,since:3};const rec=JSON.parse(JSON.stringify(t.saveRecord())),r=rec.P.comps.brann.party;ok(r.order==='go'&&r.aim.x===b.aim.x&&r.next?.k==='go'&&r.next.due===b.next.due,'its order, aim and the order on its way are saved');
  const old=t.asParty({cid:'brann',uid:b.uid,x:S.x,y:S.y,troops:['hum_levy'],order:'patrol',base:t.TOWNS[0].name,wx:null,wy:null,cool:0,dir:1,fight:null,fseq:0});let e=null;try{old.brain.think(old,.2);O.status(old);O.eta(old)}catch(x){e=x}ok(!e&&!old.aim&&!old.next,'an older save\'s party has neither, and goes on'+(e?': '+e.message:''))}
 // ---- from above
 SZ.force=true;P.x=S.x;P.y=S.y;P.stay=null;world();clear();b.next=null;b.order='hold';b.aim=null;b.x=S.x-M*.7;b.y=S.y-M*.5;t.reveal();t.fitScreen();t.frame();
 const pass=ms=>{for(let i=0,n=Math.ceil(ms/20);i<n;i++){now+=20;t.frame()}},cv=document.querySelector('canvas'),bar=document.getElementById('armyBar'),btn=document.getElementById('camArmies');G.paused=true;
 const fire=(type,c)=>cv.dispatchEvent(new PointerEvent(type,{...c,pointerId:1,isPrimary:true,pointerType:'touch',button:type==='pointermove'?-1:0,buttons:type==='pointerup'?0:1,bubbles:true,cancelable:true}));
 const tap=q=>{const r=cv.parentElement.getBoundingClientRect(),c={clientX:r.left+q.x,clientY:r.top+q.y};fire('pointerdown',c);fire('pointerup',c);pass(40)},mark=p=>H.marks.find(m=>m.p===p);
 for(const band_ of ['country','realm']){const s=C.stops().find(s=>C.band(s)===band_&&(band_==='realm'||s<=2));world();H.select(null);b.next=null;b.order='hold';b.aim=null;C.pin=null;C.glideOn(s,()=>P);pass(900);
  ok(C.band()===band_&&mark(P)&&mark(b)&&bar.hidden,'the '+band_+': a marker over each army, yours too ('+[C.band(),C.s,G.mode,!!G.modal,H.marks.length,H.sel,bar.hidden,O.all().length].join()+')');if(!mark(b)||!mark(P))continue;
  const m=mark(b),mp=mark(P);ok(Math.hypot(m.x-mp.x,m.y-mp.y)>=t.HIGH_COMMAND.step[1]-3,'side by side, not one on the other ('+Math.hypot(m.x-mp.x,m.y-mp.y).toFixed(0)+' px)');
  tap({x:m.x+12,y:m.y+10});ok(H.army()===b&&!bar.hidden&&/Brann/.test(bar.textContent)&&P.tx==null&&!H.was,'a tap on it chooses it; its bar opens; you go nowhere');
  // (ground free of every mark: a little way off, wherever nothing else is near)
  let q=null;for(let r=70;r<260&&!q;r+=14)for(let k=0;k<16&&!q;k++){const c={x:cv.clientWidth/2+Math.cos(k*.39)*r,y:cv.clientHeight/2+Math.sin(k*.39)*r},w=(d=>C.at({x:c.x*d/t.VS,y:c.y*d/t.VS}))(t.dprOf());
   if(c.x<10||c.y<10||c.x>cv.clientWidth-10||c.y>cv.clientHeight-10)continue;const g=H.hit(w.x,w.y)?null:H.target(w.x,w.y);if(g&&g.k==='go'&&!O.why(b,'go',g.aim))q=c}
  if(q)tap(q);ok(q&&(b.order==='go'||b.next?.k==='go')&&P.tx==null&&H.was?.k==='hold','a tap on the land sends it there at once: Go; you stay');
  ok(/Going|on its way/.test(bar.textContent)&&/about/.test(bar.textContent),'the bar says so, and how long: '+bar.querySelector('small')?.textContent);
  bar.querySelector('[data-army="cancel"]').click();ok(b.order==='hold'&&!b.next||b.next?.k==='hold','Cancel: it does what it did before');b.next=null;b.order='hold';b.aim=null;
  tap(mark(P));ok(b.order==='return'||b.next?.k==='return','a tap on your own marker calls it back: Return');b.next=null;b.order='hold';b.aim=null;
  Kit.key('Escape','Escape');pass(40);ok(!H.army()&&C.band()===band_&&bar.hidden,'Esc: none chosen, the view stays');
  if(q)tap(q);ok(P.tx!=null&&b.order==='hold'&&!b.next,'with none chosen the same tap is yours to travel, as ever');world();
  tap(mark(P));ok(H.army()===P&&!bar.hidden,'your own marker: your band chosen');if(q)tap(q);ok(P.tx!=null,'and a tap travels');world();H.drop()}
 // a foe tapped, near enough to see
 {const s=C.stops().find(s=>C.band(s)==='country');C.glideOn(s,()=>P);pass(900);const f=band(S.x+50,S.y+40,3);pass(40);H.select(b);const k=H.at(f.x,f.y);tap(k);ok((b.order==='attack'||b.next?.k==='attack')&&(b.next||b).aim?.uid===f.uid,'a foe tapped: Attack');
  pass(300);ok(/Attack/.test(bar.textContent),'the bar: '+bar.querySelector('small').textContent);H.drop();b.next=null;b.order='hold';b.aim=null;clear()}
 // ---- the list
 {pass(300);ok(!btn.hidden&&/2/.test(btn.textContent),'the Armies button: '+btn.textContent);btn.click();const p=document.getElementById('panel'),rows=[...p.querySelectorAll('.armyrow')];
  ok(G.mode==='armies'&&G.modal&&rows.length===2&&/Brann/.test(rows[1].textContent)&&/Holding/.test(rows[1].textContent)&&rows[1].querySelector('img')&&!!p.querySelector('.nav [data-nav="close"]'),'the list: a header, a row an army (banner, leader, men, order), the way out at the foot');
  rows[1].click();pass(900);ok(G.mode==='world'&&H.army()===b&&C.afar&&Math.abs(C.cx-b.x)<40&&Math.abs(C.cy-b.y)<40,'a row: the view on that army, and it is chosen');H.drop();
  C.home();pass(2500);const pt=P.comps.brann.party;P.comps.brann.party=null;pass(300);ok(btn.hidden,'with your own army alone the street has no such button');
  C.glideOn(C.stops().find(s=>C.band(s)==='country'),()=>P);pass(900);ok(!btn.hidden,'from above it is there');btn.click();ok(p.querySelectorAll('.armyrow').length===1&&/can lead/.test(p.textContent)&&!!p.querySelector('[data-act="army-new"]'),'the list then says how to have another, with the way to do it');
  p.querySelector('[data-act="army-new"]').click();ok(G.mode==='char'&&/Brann/.test(p.textContent),'its button opens the companion\'s card');P.comps.brann.party=pt}
 }finally{LOG.off();performance.now=pn;SZ.force=false;H.sel=null;t.RENDER.cap=cap0;if(dprD)Object.defineProperty(window,'devicePixelRatio',dprD);else delete window.devicePixelRatio}
});
