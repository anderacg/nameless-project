'use strict';
// Foes on the road (the owner, 2026-12-21: "Make sure caravan, lord have their interaction with enemy such as bandits, monsters";
// world/defence.js lordPasses, lordSeesAid, lordAids; world/brains.js BandBrain dread, CaravanBrain foe; data/factions.js
// ROAD_FOES): a lord on the road turns on a band he can beat, as on a beast, and on a caravan of a realm at war with his; he
// rides to a fight where a caravan of his realm is set on and joins it on its side; a band runs from a lord far stronger; a
// caravan runs from a band, a beast or a lord at war that outmatches its guards, for its gate or away; and with ROAD_FOES off,
// all as before.
window.RUN=()=>{const o=[],ok=(c,m)=>o.push((c?'PASS ':'FAIL ')+m),info=m=>o.push('INFO '+m);
try{
 const t=T,G=t.G,P=t.P,W=t.W,D=t.DEFEND,X=t.ROAD_FOES;try{localStorage.clear()}catch(e){}
 t.act('begin','soldier');G.quietEvents=true;G.encCool=1e9;
 t.WORLD_LOD.on=false;// (every one thinking every frame, you far off)
 const world=()=>{G.mode='world';G.modal=false;t.hidePanel();G.enc=null;G.fg=null};
 const clear=()=>{world();t.bandits.length=0;W.monsters=[];W.fights=[];W.patrols=[];W.caravans=[];W.lords.forEach(l=>{l.x=-9000;l.y=-9000;l.inside=null;l.fight=null;l.defend=null;l.aid=null;l.defT=0});P.x=-9999;P.y=-9999;P.tx=null;G.encCool=1e9;t.LandDefence.grid=null};
 const band=(x,y,list)=>{const b=t.asParty({x,y,n:list.length,kind:'bandits',list,t:9,a:0,idle:true,cool:0});t.bandits.push(b);return b};
 const beast=(id,x,y,lv,n)=>{const m=t.asMonster({id,x,y,hx:x,hy:y,lv,n,t:9,a:0,cool:0});W.monsters.push(m);return m};
 // (open ground in the wilds, a stretch of it east: no holding's land)
 const wild=(()=>{for(let ty=20;ty<t.MH-20;ty++)for(let tx=20;tx<t.MW-30;tx++){const x=(tx+.5)*16,y=(ty+.5)*16;let k=0;for(;k<14&&t.terrAt(x+k*16,y)===t.T_OPEN&&t.terrAt(x+k*16,y+16)===t.T_OPEN&&!t.landHold(x+k*16,y);k++);if(k===14)return{x,y}}})();
 const f=t.FIDS.find(x=>t.TOWNS.filter(y=>y.owner===x).length>=2),[to,from]=t.TOWNS.filter(y=>y.owner===f);
 const caravan=(x,y,fac,guards)=>{const c=t.asParty({x,y,cv:true,fac,troops:Array(guards).fill('militia'),guards,from:from.name,to:to.name,goods:{grain:4},dir:1,cool:0});W.caravans.push(c);return c};
 const lordOf=fac=>W.lords.find(q=>!q.dead&&q.fac===fac),lordNot=fac=>W.lords.find(q=>!q.dead&&q.fac!==fac);
 const runFight=(fi,n)=>{let i=0;for(;i<(n||20000)&&W.fights.includes(fi);i++)t.updateFights(.05);return i};
 const near=(a,b)=>Math.round(Math.hypot(a.x-b.x,a.y-b.y));
 // (the standing between two realms set for a case, and put back: realms.js relWith reads W.rel)
 const stand=(a,b,st,fn)=>{const k=t.rk(a,b),had=k in W.rel,old=W.rel[k];W.rel[k]={s:st,since:G.day};try{fn()}finally{if(had)W.rel[k]=old;else delete W.rel[k]}};
 ok(!!wild&&!!to&&!!from,'the stage: open wilds, and a realm with two holdings for a caravan');
 // ---- a lord on the road turns on a band he can beat, kills it and marches on
 {clear();const l=lordNot(f),z=t.TOWNS.find(q=>q.owner&&q.owner!==l.fac)||t.TOWNS[0];
  Object.assign(l,{troops:Array(20).fill('hum_knight'),x:wild.x+D.pass*.7,y:wild.y,state:'march',tgt:z.name,cool:0});const b=band(wild.x,wild.y,Array(5).fill('militia'));
  t.updateLords(.05);ok(l.defend===b.uid&&l.defWild,l.name+', marching through the wilds, turns on a band of 5 '+Math.round(D.pass*.7)+' px from him');
  let i=0;for(;i<3000&&t.bandits.includes(b);i++){t.updateLords(.05);t.updateFights(.05)}
  t.updateLords(.05);ok(!t.bandits.includes(b)&&!l.defend&&l.state==='march'&&l.tgt===z.name,'routs it ('+i+' steps) and marches on to '+z.name)}
 {clear();const l=lordNot(f);Object.assign(l,{troops:['militia'],x:wild.x+D.pass*.7,y:wild.y,state:'march',cool:0});band(wild.x,wild.y,Array(12).fill('militia'));
  t.updateLords(.05);ok(!l.defend,'one too weak for the band leaves it be')}
 {clear();const l=lordNot(f);Object.assign(l,{troops:Array(20).fill('hum_knight'),x:wild.x+D.pass*.7,y:wild.y,state:'march',cool:0});band(wild.x,wild.y,Array(5).fill('militia'));
  X.on=false;try{t.updateLords(.05);ok(!l.defend,'ROAD_FOES off: he passes the band by, as before')}finally{X.on=true}}
 // ---- a lord at war with a caravan's realm falls on it; one at peace leaves it be
 {clear();const l=lordNot(f);
  stand(l.fac,f,'war',()=>{Object.assign(l,{troops:Array(20).fill('hum_knight'),x:wild.x+D.pass*.7,y:wild.y,state:'march',cool:0});const c=caravan(wild.x,wild.y,f,2);
   t.updateLords(.05);ok(l.defend===c.uid,l.name+', at war with the caravan\'s realm, turns on it');
   let i=0;for(;i<600&&!c.fight;i++){t.updateLords(.05);t.BRAINS.caravan.think(c,.05)}
   ok(!!c.fight&&c.fight===l.fight,'rides it down and falls on it: a fight on the map ('+i+' steps)');
   const fi=W.fights.find(x=>x.id===c.fight),n=fi?runFight(fi):0;ok(c.gone&&!W.caravans.includes(c),'its guards beaten, the caravan is seized ('+n+' steps)');
   });clear();stand(l.fac,f,'peace',()=>{Object.assign(l,{troops:Array(20).fill('hum_knight'),x:wild.x+D.pass*.7,y:wild.y,state:'march',cool:0});caravan(wild.x,wild.y,f,2);
   t.updateLords(.05);ok(!l.defend,'at peace with it, he leaves it be')})}
 // ---- a lord rides to the aid of his realm's caravan set on by a band
 {clear();const l=lordOf(f);if(!l)ok(false,'(a lord of the caravan\'s realm)');else{
  const c=caravan(wild.x+130,wild.y,f,5),b=band(wild.x+136,wild.y,Array(8).fill('militia'));t.startFight([c],[b]);const fi=W.fights[0];
  Object.assign(l,{troops:Array(20).fill('hum_knight'),x:wild.x,y:wild.y,state:'march',cool:0,tgt:to.name});const d0=near(l,fi);
  t.updateLords(.05);ok(l.aid===fi.id,l.name+' sees a band set on a caravan of his realm '+d0+' px off and rides to it');
  let i=0;for(;i<2000&&!fi.sides.flat().includes(l.uid)&&W.fights.includes(fi);i++){t.updateLords(.02);t.updateFights(.02)}
  const side=fi.sides.findIndex(s=>s.includes(c.uid));ok(side>=0&&fi.sides[side].includes(l.uid),'and joins the fight on the caravan\'s side ('+i+' steps)');
  const n=runFight(fi);ok(!t.bandits.includes(b)&&W.caravans.includes(c)&&!c.fight,'the band is beaten, the caravan saved ('+n+' steps)');
  t.updateLords(.05);ok(!l.aid,'and he goes on his way')}}
 {clear();const l=lordNot(f);
  stand(l.fac,f,'peace',()=>{const c=caravan(wild.x+130,wild.y,f,2),b=band(wild.x+136,wild.y,Array(8).fill('militia'));t.startFight([c],[b]);
   Object.assign(l,{troops:Array(20).fill('hum_knight'),x:wild.x,y:wild.y,state:'march',cool:0});t.updateLords(.05);ok(!l.aid,'a lord of another realm, neither friend nor foe of it, does not ride to its aid')})}
 // ---- a band runs from a lord far stronger
 {clear();const l=lordNot(f);Object.assign(l,{troops:Array(30).fill('hum_knight'),x:wild.x,y:wild.y,state:'rest',cool:0,defT:1e9});const b=band(wild.x+60,wild.y,Array(4).fill('militia'));
  const d0=near(b,l);ok(t.BRAINS.band.dread(b)===l,'a band of 4 sees a lord with 30 knights '+d0+' px off: it dreads him');
  for(let i=0;i<40;i++)t.BRAINS.band.think(b,.05,false);ok(near(b,l)>d0,'and runs from him ('+d0+' → '+near(b,l)+' px)');
  b.waylay={};ok(!t.BRAINS.band.dread(b),'not while it lies in wait');b.waylay=null;
  Object.assign(l,{troops:['militia']});ok(!t.BRAINS.band.dread(b),'a lord weaker than it: no dread')}
 // ---- a caravan runs from a band, a beast or a lord at war that outmatches its guards
 {clear();const c=caravan(wild.x+70,wild.y,f,1),b=band(wild.x+70+50,wild.y,Array(10).fill('militia'));b.cvT=1;// (the band out of its hunt: only the caravan moves here)
  b.cvT=0;ok(t.BRAINS.caravan.foe(c)===b,'a caravan with 1 guard sees a band of 10 50 px off: a foe');
  const d0=near(c,b),g=t.gateGoal(to),gd0=Math.hypot(g.x-c.x,g.y-c.y);for(let i=0;i<40;i++)t.BRAINS.caravan.think(c,.05);
  ok(near(c,b)>d0||Math.hypot(g.x-c.x,g.y-c.y)<gd0-3,'it runs: away from it, or for its gate when that is nearer ('+d0+' → '+near(c,b)+' px from the band)');
  t.bandits.length=0;band(wild.x+70+50,wild.y,['militia']);ok(!t.BRAINS.caravan.foe(c),'a band its guards outmatch: no foe')}
 {clear();const c=caravan(wild.x+70,wild.y,f,1),m=beast('troll',wild.x+120,wild.y,2,2);ok(t.BRAINS.caravan.foe(c)===m,'trolls that dare it are a foe to it');
  const d0=near(c,m);for(let i=0;i<40;i++)t.BRAINS.caravan.think(c,.05);ok(near(c,m)>d0||W.fights.length,'it runs from them ('+d0+' → '+near(c,m)+' px)')}
 {clear();const l=lordNot(f);
  stand(l.fac,f,'war',()=>{Object.assign(l,{troops:Array(20).fill('hum_knight'),x:wild.x+120,y:wild.y,state:'rest',cool:0,defT:1e9});const c=caravan(wild.x+70,wild.y,f,1);
   ok(t.BRAINS.caravan.foe(c)===l,'a lord at war with its realm is a foe to it');W.rel[t.rk(l.fac,f)].s='peace';ok(!t.BRAINS.caravan.foe(c),'at peace: none')})}
 {clear();const c=caravan(wild.x+70,wild.y,f,1);band(wild.x+120,wild.y,Array(10).fill('militia'));X.on=false;try{ok(!t.BRAINS.caravan.foe(c)&&!t.BRAINS.band.dread(t.bandits[0]),'ROAD_FOES off: no foes, no dread')}finally{X.on=true}}
 // ---- no stale marks after a load
 {clear();const l=lordOf(f)||W.lords[0];l.aid='f999';t.updateLords(.05);ok(!l.aid,'an aid mark for a fight that is gone is cleared')}
 clear();t.drawWorld();ok(true,'the map draws it all');
}catch(e){o.push('EXC '+e.message+' '+e.stack)}
const d=document.createElement('pre');d.id='OUT';d.textContent=o.concat(ERR.map(e=>'ERR '+e)).join('\n');document.body.appendChild(d)};
