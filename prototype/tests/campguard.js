'use strict';
// An army too big for a holding (world/stay.js StaySplit) and a big camp's guard (world/campguard.js CampGuard, data/wallwatch.js
// CAMP_GUARD; the owner, 2026-12-27: "make a realistic display where your army will require to stay military camp ( if there are
// hundreds or the normal castle, forts, stronghold, keep or that structure cannot handle many units there). Some of them may display
// as guards or patrol around that stayed area"): the beds fill first and the rest camp by the gate, no man in both; sentries past
// the tents and a patrol round them, more the bigger it is, to a cap; a tap on one of a lord's is a tap on him.
Kit.suite(({ok,info})=>{const t=T,P=t.P,G=t.G,W=t.W,X=t.CAMP_GUARD,CG=t.CampGuard,CS=t.CampSite,SS=t.StaySplit;Kit.begin('soldier',1);Kit.world();G.quietEvents=true;G.encCool=1e9;t.WORLD_BATTLE.on=true;G.clock=t.DAY*.4;
 const sf=t.standingAt,ids=L=>new Set(L.map(u=>u.id));window.standingAt=()=>40;for(const l of W.lords){l.x=9;l.y=9;l.inside=null}
 const camp=(at,n)=>{CS.strike('you');const C=P.stay?.camp;return C?{...CS.yours(C.x,C.y),n:SS.out(),only:SS.who(),heroAway:true}:null};
 try{
 // ---- the split, at a holding of each kind that is too small
 for(const k of ['village','town','castle']){const z=t.TOWNS.find(h=>h.kind===k&&h.owner&&!t.ruined(h)&&!t.besieged(h)&&!t.hostileTo(h.owner));if(!z){info('no '+k);continue}const q=z.T.quarter;P.stay=null;P.troops={hum_spear:q,hum_bow:20,hum_knight:40};P.gold=900;Kit.goTo(z.x+10,z.y+40);
  ok(t.startStay(z)&&P.stay.camp&&SS.out()===60,k+' '+z.name+' ('+q+' beds): of your '+t.partySize()+' men '+SS.out()+' camp by its gate');
  const c=camp(),L=CS.layoutOf(c),who=SS.who(),A=t.MarchArmy.of(P);ok(who.size===60&&A.units.filter(u=>who.has(u.id)&&t.ST[u.type].mounted).length===40,'those on foot are given the beds first: every rider is in the camp');
  const folk=CS.folkOf(c,L),g=CG.of(c,L),rope=t.Picket.of(c,L).flatMap(l=>l.mounts),drill=t.Drill.of(c,L)?.men||[],seen=[...folk,...g.men,...g.walk?.men||[],...drill];
  ok(seen.length>4&&[...seen,...rope].every(u=>who.has(u.id))&&ids(seen).size===seen.length,'the camp\'s people, its guard, its men at drill and its mounts are its own, each once ('+folk.length+', '+(g.men.length+(g.walk?2:0))+', '+drill.length+', '+rope.length+')');
  ok(g.men.length>=2&&g.men.length<=X.most&&g.men.every(u=>t.walkAt(u.x,u.y)&&!t.lotOf(Math.floor(u.x/t.TILE),Math.floor(u.y/t.TILE))&&!t.FootGrid.at(u.x,u.y)&&L.every(q=>Math.hypot(q.x-u.x,q.y-u.y)>X.clear[0]-2)),'sentries on open ground past its tents: '+g.men.length);
  t.Quarters.of.clear();t.Quarters.make(P,z);const Q=t.Quarters.of.get(P);ok(Q&&[...Q.mounts,...Q.men,...Q.drill].every(u=>!who.has(u.id)),'none of the camp seen inside as well'+(Q?' ('+Q.men.length+' about)':''));
  P.troops={hum_spear:10};SS.step(z);ok(!P.stay.camp&&!SS.out(),'fewer than its beds: the camp is struck');t.leaveStay();P.stay=null}
 // ---- more the bigger, to a cap; the patrol goes round, no farther than its gait, on open ground
 {P.troops={hum_spear:200};const o=(()=>{for(const z of t.TOWNS){Kit.goTo(z.x+10,z.y+40);const s=CS.spotNear(z,200);if(s)return s}})(),at=n=>{P.troops={hum_spear:n};CS.strike('you');const c={...CS.yours(o.x,o.y),n,heroAway:true};return[c,CS.layoutOf(c)]},of=n=>CG.of(...at(n));
  const ns=[10,X.from,60,200,400].map(n=>of(n)?.men.length||0);ok(!ns[0]&&ns[1]>=2&&ns.every((n,i)=>!i||n>=ns[i-1])&&ns[4]<=X.most,'sentries: '+ns.join(', ')+' for 10, '+X.from+', 60, 200, 400 men');
  ok(!of(X.patrol.from-1)?.walk,'no patrol under '+X.patrol.from+' men');
  const spots=[o];for(const z of t.TOWNS.slice(0,12)){const s=CS.spotNear(z,120);if(s)spots.push(s)}let walks=0,far=0,off=0,hit=0;const t0=t.Time.t,v=t.footStep(X.patrol.gait,1);
  for(const s of spots){P.troops={hum_spear:120};CS.strike('you');const c={...CS.yours(s.x,s.y),n:120,heroAway:true},L=CS.layoutOf(c),g=CG.of(c,L);if(!g?.walk)continue;walks++;let p=null;for(let i=0;i<400;i++){t.Time.t+=.25;CG.step(c,g.walk);const u=g.walk.men[0];if(p&&Math.hypot(u.x-p.x,u.y-p.y)>v*.25+.01)far++;if(!t.walkAt(u.x,u.y)||t.FootGrid.at(u.x,u.y))off++;if(L.some(q=>Math.hypot(q.x-u.x,q.y-u.y)<X.clear[0]-3))hit++;p={x:u.x,y:u.y}}}t.Time.t=t0;
  ok(walks>=spots.length/2&&!far&&!hit,'a patrol walks round '+walks+' of '+spots.length+' camps, never a leap, never into a tent'+(far||hit?' ('+far+', '+hit+')':''));ok(off<=walks*2,'on open ground all the way'+(off?' ('+off+' moments brushing a thing\'s edge)':''))}
 // ---- its ground cleared: nothing that grows is drawn in its fire, on its seats or under a tent; there again once struck
 {const s=t.TOWNS.map(z=>CS.spotNear(z,40)).find(Boolean);P.troops={hum_spear:40};CS.strike('you');const c={...CS.yours(s.x,s.y),n:40},L=CS.layoutOf(c),r=CS.rev,all=()=>[CS.cleared(s.x,s.y),CS.cleared(s.x-10,s.y),...L.map(q=>CS.cleared(q.x,q.y-3))];
  ok(L.length>1&&all().every(Boolean)&&!CS.cleared(s.x+400,s.y)&&!CS.cleared(s.x,s.y+17),'nothing grows in its fire, on its seats or under its '+L.length+' tents');CS.layoutOf(c);const same=CS.rev===r;CS.strike('you');ok(same&&CS.rev!==r&&!all().some(Boolean),'it is there again once the camp is struck')}
 // ---- a lord's camp by the gate of a place too small: his men on guard are not in his ranks too, and answer for him
 {const z=t.TOWNS.find(h=>h.kind==='village'&&CS.spotNear(h,60)),l=W.lords.find(x=>!x.dead),g=t.gateGoal(z);CS.strike('you');P.troops={hum_spear:5};Object.assign(l,{x:g.x,y:g.y,inside:null,fight:null,state:'rest',tgt:z.name,troops:Array(70).fill('hum_spear')});const s=CS.spotNear(z,70);Kit.goTo(s.x+30,s.y+25);G.cam={x:P.x-t.VW/2,y:P.y-t.VH/2};
  SS.parties();const sp=SS.of.get(l),A=t.MarchArmy.of(l),q=z.T.quarter;ok(sp&&sp.n===70-q&&sp.ids.size===70-q&&sp.bed.size===q&&![...sp.ids].some(i=>sp.bed.has(i)),'of his 70 men '+q+' have beds in '+z.name+' and '+(70-q)+' camp, none in both');
  t.GateFile.camps([],G.cam,t.vis());const on=CG.on('l:'+l.id),men=t.GateFile.campMen(l),E=[];t.marchDraw(E,l,{x:0,y:0});ok([...men].every(i=>sp.ids.has(i))&&E.length<=A.units.length-q+2,'the camp\'s are its own, and none of the bedded stands in his ranks outside ('+E.length+' drawn)');
  ok(t.GuestWatch.host(z)===l&&t.GuestWatch.size(l)===q,'the bedded stand his guard at its lord\'s house');
ok(on.length>=2&&on.every(u=>men.has(u.id)),'at '+z.name+' the lord\'s camp has '+on.length+' on guard, out of his ranks');
  const u=on.find(u=>Math.hypot(u.x-l.x,u.y-l.y)>40&&t.inSight(u.x,u.y));ok(!u||t.pickAt(u.x,u.y-2)===l,u?'a tap on one is a tap on him':'(none far enough from him to tell)');
  ok(l.troops.length===70&&!l.inside,'he is out there still, with all his men, to be met or attacked');
  // (he marches off: the bedded come out to the rest; fewer than its beds, he goes in with none of them walking in twice)
  l.state='march';SS.parties();ok(!SS.of.has(l)&&t.GateFile.list.some(f=>f.o===l&&f.a),'he marches: they come out of the gate to their places');
  t.GateFile.drop(l);Object.assign(l,{state:'rest',x:g.x,y:g.y});SS.parties();l.troops=Array(q).fill('hum_spear');ok(!t.roomFor(z,l.troops.length),'fewer than its beds: there is room for him');l.enter(z);SS.parties();ok(l.inside===z.name&&!SS.of.has(l),'and he is inside, his camp gone');l.inside=null}
 }finally{window.standingAt=sf;P.stay=null}
});
