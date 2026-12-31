'use strict';
// Your armies attacking together (doc/COMMANDER_DESIGN.md step 2; world/armyorders.js ArmyOrders gather, data/armyorders.js
// ARMY_RULES.pact; the owner, 2026-12-29): two sent at one foe know each other, the first there waits in sight of it and follows it,
// the other comes up beside it, they go in as one; together they dare what one would not, and not what both cannot; the wait has an
// end; one sent elsewhere leaves the other alone; the one that waits falls back from a strong foe and keeps its order; three.
Kit.suite(({ok})=>{
 const t=T,G=t.G,P=t.P,W=t.W,O=t.ArmyOrders,H=t.HighCommand,C=t.MapCam,SZ=t.STRATEGIC_ZOOM,R=t.ARMY_RULES,TL=t.TILE,pn=performance.now;
 window.requestAnimationFrame=()=>0;Kit.begin('soldier',1);Kit.clear();Kit.world();t.GUIDE.on=false;G.quietEvents=true;G.encCool=1e9;
 let now=1e7;performance.now=()=>now;
 // (a 3x screen, as tests/strategiczoom.js: the country's stops are there to see)
 const cap0=t.RENDER.cap,dprD=Object.getOwnPropertyDescriptor(window,'devicePixelRatio');Object.defineProperty(window,'devicePixelRatio',{get:()=>3,configurable:true});t.RENDER.cap=Infinity;
 const TOAST=[],toast0=window.toast;window.toast=m=>{TOAST.push(m)};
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
 // ---- two armies sent at one foe
 const runAll=(ps,s,until,d=.2)=>{for(let i=0;i<s/d;i++){now+=d*1000;G.clock+=d*CK;for(const p of ps)if(!p.fight)p.brain.think(p,d);if(until&&until())return true}return !until};
 const fightOf=p=>W.fights.find(f=>f.id===p.fight||f===p.fight),side=(f,p)=>f.sides.findIndex(s=>s.includes(p.uid)),free=(...ps)=>{for(const f of [...W.fights])t.endFight(f,0);for(const p of ps){p.fight=null;p.cool=0;p.order='hold';p.aim=null;p.next=null;O.mind(p).off=null;O.mind(p).wait=null;O.mind(p).said=null}clear();LOG.L.length=0;TOAST.length=0};
 clear();P.x=S.x;P.y=S.y;world();const b=army('brann',S.x+20,S.y),e=army('elske',S.x+M*.8,S.y+10),PK=R.pact,dist=(a,c)=>Math.hypot(a.x-c.x,a.y-c.y);
 ok(b&&e&&O.all().length===2&&PK.back>t.WORLD_SCALE.ai.compFlee&&PK.back<R.see&&PK.near<PK.back,'two armies of yours; the waiting place is in sight of the foe and out of the reach it runs from');
 {const f=band(S.x-M*.8,S.y,3);ok(O.give(b,'attack',O.at(f))&&!TOAST.length&&O.pact(b).length===0&&O.withWhom(b)==='','one sent at a band: alone, as ever');
  ok(O.give(e,'attack',O.at(f))&&TOAST.length===1&&/Brann/.test(TOAST[0])&&/Elske/.test(TOAST[0])&&/together/.test(TOAST[0]),'a second sent at the same band: '+TOAST[0]);
  ok(O.pact(b).includes(e)&&O.pact(e).includes(b)&&/with Elske/.test(O.status(b))&&/with Brann/.test(O.status(e)),'each knows the other: '+O.status(b)+' | '+O.status(e));
  // (the first one there waits)
  let least=1e9;const there=runAll([b],900,()=>{least=Math.min(least,dist(b,f));return O.waits(b,f)});
  ok(there&&!b.fight&&!f.fight&&dist(b,f)<=R.see&&least>PK.back-12,'the nearer one comes up to the band and waits, '+dist(b,f).toFixed(0)+' px off it');
  ok(LOG.L.length===1&&/waits/.test(LOG.L[0])&&/Elske/.test(LOG.L[0])&&/waiting for Elske/.test(O.status(b)),'one line, and its bar says so: '+LOG.L[0]+' | '+O.status(b));
  const x=b.x,y=b.y;runAll([b],40);ok(near(b,{x,y},2)&&b.order==='attack'&&!b.fight,'it stands there while the other is on its way');
  ok(!/about/.test(H.words(b)[1])&&/about/.test(H.words(e)[1]),'no time on the bar of the one that waits: '+H.words(b)[1]+' | '+H.words(e)[1]);
  // (the band moves: it keeps it in sight)
  for(let k=0;k<150;k++){f.x-=.2;O.mind(b).wait.since=t.Clock.hours();runAll([b],.4)}ok(dist(b,f)<=PK.back+6&&dist(b,f)>PK.back-12&&!b.fight,'the band moves off: it follows, as far off as before ('+dist(b,f).toFixed(0)+' px)');
  // (the other comes up beside it, then both go in)
  let beside=1e9,first=null;const h0=t.Clock.hours(),met=runAll([b,e],1500,()=>{if(!f.fight)beside=Math.min(beside,dist(b,e));else if(!first)first=[!!b.fight,!!e.fight];return !!b.fight&&!!e.fight});
  const F=fightOf(b);ok(met&&F&&F===fightOf(e)&&side(F,b)===side(F,e)&&side(F,b)!==side(F,f)&&beside<PK.near*.75,'the other comes up beside it ('+beside.toFixed(0)+' px, '+(t.Clock.hours()-h0).toFixed(1)+' h on) and they fight the band as one');
  ok(first&&first[0]&&first[1],'both are in the fight from its first moment');
  if(F)t.endFight(F,side(F,b));ok(b.order==='hold'&&e.order==='hold'&&!b.fight&&!e.fight,'won: both hold where they fought');free(b,e)}
 // ---- together they dare what one alone would not
 {b.x=S.x+20;b.y=S.y;e.x=S.x+50;e.y=S.y+10;let f=null,n=4;for(;n<200;n++){t.bandits.length=0;f=band(S.x-M*.8,S.y,n);if(f.power()>Math.max(b.power(),e.power())*R.dare)break}
  const fits=f.power()>b.power()*R.dare&&f.power()>e.power()*R.dare&&f.power()<=(b.power()+e.power())*R.dare;
  O.give(b,'attack',O.at(f));O.give(e,'attack',O.at(f));LOG.L.length=0;const met=runAll([b,e],1500,()=>!!b.fight&&!!e.fight||b.order==='hold'||e.order==='hold');
  ok(fits&&met&&!!b.fight&&!!e.fight&&!LOG.L.some(m=>/too strong|keeps off/.test(m)),'a band too strong for either ('+f.fighters+' against '+b.fighters+' and '+e.fighters+'), a match for both: they attack it together'+(LOG.L.length?': '+LOG.L.join(' | '):''));
  ok(!/Too strong/.test(H.words(b)[1]),'and the bar does not call it too strong');free(b,e);
  // (alone against the same band: it holds off)
  b.x=S.x+20;b.y=S.y;for(let k=0;k<200;k++){t.bandits.length=0;f=band(S.x-M*.8,S.y,n+(k>>3));if(f.power()>b.power()*R.dare*1.05)break}/* (each band drawn anew: as strong a one) */O.give(b,'attack',O.at(f));LOG.L.length=0;runAll([b],900,()=>b.order==='hold');ok(b.order==='hold'&&!b.fight&&/too strong for it \(/.test(LOG.L[0]||''),'alone it would not: '+LOG.L[0]);free(b,e)}
 // ---- too strong even together
 {b.x=S.x+20;b.y=S.y;e.x=S.x+50;e.y=S.y+10;const f=band(S.x-M*.8,S.y,90);O.give(b,'attack',O.at(f));O.give(e,'attack',O.at(f));LOG.L.length=0;runAll([b,e],1500,()=>b.order==='hold'&&e.order==='hold');
  ok(f.power()>(b.power()+e.power())*R.dare&&b.order==='hold'&&e.order==='hold'&&!b.fight&&!e.fight&&LOG.L.some(m=>/even together/.test(m)),'a host too strong for both: they hold off and say so: '+LOG.L.join(' | '));free(b,e)}
 // ---- the other never comes
 {b.x=S.x+20;b.y=S.y;e.x=S.x+M*.8;e.y=S.y+10;const f=band(S.x-M*.8,S.y,3);O.give(b,'attack',O.at(f));O.give(e,'attack',O.at(f));runAll([b],900,()=>O.waits(b,f));LOG.L.length=0;
  O.mind(b).wait.since-=PK.wait+1;const met=runAll([b],600,()=>!!b.fight);ok(met&&!e.fight&&LOG.L.length>=1&&/waits no longer/.test(LOG.L[0]),'the other does not come in '+PK.wait+' hours: it goes in alone: '+LOG.L[0]);free(b,e)}
 // ---- the other sent elsewhere
 {b.x=S.x+20;b.y=S.y;e.x=S.x+M*.8;e.y=S.y+10;const f=band(S.x-M*.8,S.y,3);O.give(b,'attack',O.at(f));O.give(e,'attack',O.at(f));runAll([b],900,()=>O.waits(b,f));
  O.give(e,'hold');ok(O.pact(b).length===0&&O.withWhom(b)==='','the other given another order: it is alone again');const met=runAll([b],600,()=>!!b.fight);ok(met&&!e.fight,'and goes in');free(b,e)}
 // ---- the one that waits is not thrown at a strong foe, and does not give up its order
 {b.x=S.x+20;b.y=S.y;e.x=S.x+M*.8;e.y=S.y+10;let f=null,n=4;for(;n<200;n++){t.bandits.length=0;f=band(S.x-M*.8,S.y,n);if(f.power()>Math.max(b.power(),e.power())*R.dare)break}
  O.give(b,'attack',O.at(f));O.give(e,'attack',O.at(f));const there=runAll([b],900,()=>O.waits(b,f)||b.order==='hold');LOG.L.length=0;
  f.x=b.x-40;f.y=b.y;runAll([b],60);const off=dist(b,f);O.mind(b).off&&(O.mind(b).off.since-=R.wait+1);runAll([b],20);
  ok(there&&b.order==='attack'&&!b.fight&&off>=t.WORLD_SCALE.ai.compFlee-4&&!LOG.L.some(m=>/keeps off|cannot get past/.test(m)),'the band comes at the one that waits: it falls back ('+off.toFixed(0)+' px off), says nothing, keeps its order'+(LOG.L.length?': '+LOG.L.join(' | '):''));
  // (an order still on its way counts as coming)
  free(b,e);b.x=S.x+20;b.y=S.y;const g=band(S.x-M*.8,S.y,3);O.give(b,'attack',O.at(g));e.next={k:'attack',aim:O.at(g),due:t.Clock.hours()+99};ok(O.pact(b).includes(e)&&!O.up(b,e,g),'one whose order is still on its way is waited for too');e.next=null;free(b,e)}
 // ---- three
 {const v=army('tavi',S.x+M*.5,S.y-30);b.x=S.x+20;b.y=S.y;e.x=S.x+M*.8;e.y=S.y+10;const f=band(S.x-M*.8,S.y,3);for(const p of [b,e,v])O.give(p,'attack',O.at(f));
  ok(/Brann, Elske and Tavi|Tavi, Brann and Elske|and/.test(TOAST[TOAST.length-1])&&O.pact(b).length===2,'three sent at one band: '+TOAST[TOAST.length-1]);
  const met=runAll([b,e,v],2500,()=>!!b.fight&&!!e.fight&&!!v.fight),F=fightOf(b);ok(met&&F===fightOf(e)&&F===fightOf(v)&&side(F,b)===side(F,v),'all three go in as one');free(b,e,v)}
 }finally{LOG.off();window.toast=toast0;performance.now=pn;t.RENDER.cap=cap0;if(dprD)Object.defineProperty(window,'devicePixelRatio',dprD);else delete window.devicePixelRatio}
});
