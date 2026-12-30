'use strict';
/* ---------- staying in a holding: your band goes inside and waits while the world's time runs on (pause, 1x, 2x, 3x).
   Inside you are off the map (nothing chases you, the frost and the desert cannot reach you), you recover far faster, and
   you can still use the town. Free for as long as you like where they know you (your own fief, your employer's holding,
   standing 30 or more); elsewhere the inn charges for each day, and sends you out when you cannot pay. Castles take no
   paying guests. A siege on the holding is the one thing that interrupts you. ---------- */
// P.stay: {town, paidTo (world time the paid days run to), cost (what that day cost), warned (siege seen), camp (your army's camp by the gate, {x, y}: none
// when the holding has room for them)}
/* camped by the gate (the owner, 2026-11-14: "add auto camp near holding for exceed case"): a holding with no room for your army
   (world/gatefile.js roomFor: its kind's quarter) still takes you, and as many of your men as it has beds for (StaySplit); the rest pitch camp beside its gate (its ground nearest the gate,
   off the roads, as big as those men need: world/campsite.js spotNear; none: an open spot STAY_CAMP.off px to its side), drawn there with your banner, and the inn charges for you alone (STAY_BASE). Off: no stay */
const STAY_CAMP={on:true,off:[30,10]};
const STAY_FREE=30,STAY_BASE=5;
/* (the owner, 2026-12-27: "if there are hundreds or the normal castle, forts, stronghold, keep or that structure cannot handle many
   units there") an army over a holding's room, split: its beds fill first (your companions, men on foot, then riders), the rest are
   in the camp by the gate. Who sleeps where is only seen (campsite.js, quarters.js), nothing of it in what they cost or how they fight.
   A lord's or a companion's army the same (2026-12-28: it camped whole, a hamlet's beds empty): he is out by his camp, to be met or
   attacked there as before, and every man of his fights */
class StaySplit{
  static M=null;
  // (how many of your men t has no bed for; how many are camped now by the holding you stay in: none by a gate's camp of your own, retinue.js)
  static over(t){return STAY_CAMP.on&&roomFor(t,partySize())?partySize()-t.T.quarter:0}
  static out(){const t=P.stay?.camp&&stayTown();return t&&!Retinue.at(t)?this.over(t):0}
  // (the ids of n of your men, the last to have a bed; null: none)
  static who(n=this.out()){const A=n>0&&WORLD_BATTLE.on?MarchArmy.of(P):null;if(!A)return null;A.sync();const M=this.M,rows=marchRows(P);if(M&&M.A===A&&M.rows===rows&&M.n===n)return M.ids;
    const ids=this.last(A,n);this.M={A,rows,n,ids};return ids}
  // (the last n of army A's men to have a bed: those on foot first, then riders and beasts; no leader or companion among them)
  static last(A,n){const men=A.units.filter(u=>!u.dead&&u.type!=='hero'&&!u.character),rank=u=>ST[u.type]?.mounted||ST[u.type]?.beast?1:0;return new Set(men.sort((a,b)=>rank(a)-rank(b)).slice(Math.max(0,men.length-n)).map(u=>u.id))}
  // (your men grown fewer than its beds: the camp struck, all inside)
  static step(t){if(P.stay.camp&&!Retinue.at(t)&&!this.over(t)){delete P.stay.camp;CampSite.strike('you');log('There is a bed for every man of yours in '+t.name+' now. The camp by its gate is struck.')}}
  /* ---- a lord's or a companion's: of: army -> {t, n (men camped), key (its camp's), rows, ids (who camps), bed (who is inside)}, those near you */
  static of=new Map();
  // (the holding o rests by with more men than its beds, he and his camp outside its gate; null: none)
  static at(o){if(!STAY_CAMP.on||o.dead||o.inside||o.fight||!(o.mapKind==='cparty'?(o.order==='stay'||o.order==='defend')&&o.campOut:o.state==='rest')||fightHolds(o))return null;const t=townBy(o.mapKind==='cparty'?o.campOut:o.tgt),g=t&&gateGoal(t);
    return g&&Math.hypot(o.x-g.x,o.y-g.y)<=16&&roomFor(t,o.troops.length)?t:null}
  static key(o){return o.mapKind==='cparty'?'c:'+o.cid:'l:'+o.id}
  // (who of o's is at t inside: how many)
  static inside(o,t){return o.inside===t.name?o.size:this.of.get(o)?.t===t?Math.max(0,o.size-this.of.get(o).n):0}
  // (each such army near you, split; as he comes the bedded walk in, as he goes they come out to the rest: gatefile.js; none after one
  //  gone from there at a jump. Drawn only)
  static parties(){if(!WORLD_BATTLE.on)return this.of.clear();const far=vis()+MARCH_MOVE.active;
    for(const [o,s] of [...this.of])if(this.at(o)!==s.t||Math.hypot(o.x-P.x,o.y-P.y)>far){this.of.delete(o);const c=CampSite.spots.get(s.key);if(!o.dead&&!o.inside&&!o.fight&&!fightHolds(o)&&c&&Math.hypot(o.x-c.x,o.y-c.y)<=MARCH_MOVE.teleport)GateFile.out(o,s.t,{...c,ids:s.ids})}
    for(const o of [...W.lords,...cparties()]){const t=this.at(o);if(!t||Math.hypot(o.x-P.x,o.y-P.y)>far)continue;const n=o.troops.length-t.T.quarter,rows=marchRows(o),was=this.of.get(o);if(was&&was.n===n&&was.rows===rows)continue;
      const A=MarchArmy.of(o);A.sync();const ids=this.last(A,n),key=this.key(o);this.of.set(o,{t,n,key,rows,ids,bed:new Set(A.units.filter(u=>!ids.has(u.id)&&u.row!=='leader').map(u=>u.id))});if(!was&&CampSite.pitching(key,n))GateFile.start(o,t,new Set([...ids,...A.units.filter(u=>u.row==='leader').map(u=>u.id)]))}}
}
const stayMen=()=>troopCount()+woundedN()+compsInBand().length;
// (a day's lodging: you and your men inside; your army camped outside (t has no room for it, or your stay's camp): you alone)
// (your band already camped at its gate, you inside its ring with a few (world/retinue.js): that camp is the stay's, one camp)
const stayOut=t=>t?Retinue.at(t)||STAY_CAMP.on&&!!roomFor(t,partySize()):!!(P.stay&&P.stay.camp);
const stayCost=t=>stayOut(t)?STAY_BASE:STAY_BASE+Math.ceil(stayMen()/2);
// (what you owe as you go in: a day already paid there still runs when you come back to it (P.lodged {town, paidTo, cost}, left:
// leaveStay), more only for more men; it was paid whole again each time you stepped out)
const stayPaid=t=>P.lodged&&P.lodged.town===t.name&&P.lodged.paidTo>worldTime()?P.lodged:null;
const stayDue=t=>Math.max(0,stayCost(t)-(stayPaid(t)?.cost||0));
const stayFree=t=>t.owner==='player'||!!P.fac&&t.owner===P.fac||standingAt(t)>=STAY_FREE||t.name===P.home;// (where you began, a bed for nothing: world/start.js)
const worldTime=()=>Clock.worldTime();// (clock.js)
const stayTown=()=>P.stay&&townBy(P.stay.town);
// why you may not stay here ('' if you may)
// (the rules for you and your companions' parties; every party has its own: parties.js shelterWhy)
function yourShelterWhy(t,cost){
  if(typeof outsideWalls==='function'&&outsideWalls(t))return 'You are outside its walls';// (at the market outside a gate that will not have you: world/gates.js)
  if(hostileTo(t.owner))return 'Its realm is hostile to you';
  if(besieged(t))return 'The gates are barred for the siege';
  if(ruined(t))return 'It lies in ruins';
  if(standingAt(t)<0)return 'They will not have you';
  const free=stayFree(t);
  if(!t.takesGuests(free))return 'A '+t.label+' takes no paying guests';
  if(!free&&cost!=null&&P.gold<cost)return 'Not enough gold for a day';
  return '';
}
const stayWhy=t=>P.shelterWhy(t);
// the terms, for the button
const stayTerms=t=>(stayFree(t)?'free (they know you)':stayCost(t)+'g a day'+(stayPaid(t)?', today '+(stayDue(t)?stayDue(t)+'g':'paid'):''))+(stayOut(t)?', '+(!Retinue.at(t)&&StaySplit.over(t)<partySize()?StaySplit.over(t)+' of your men':'your army')+' camped by its gate':'');
const stayBtn=t=>{const why=stayWhy(t);return '<button class="btn" type="button" data-act="sy-stay" data-arg="'+t.name+'"'+(why?' disabled title="'+why+'"':'')+'>Stay, '+(why||stayTerms(t))+'</button>'};
// the day your gold runs out at this rate
const stayUntil=()=>Math.floor((P.stay.paidTo+Math.floor(P.gold/stayCost())*DAY)/DAY);
function startStay(t){
  if(stayWhy(t))return false;const free=stayFree(t),paid=!free&&stayPaid(t),cost=free?0:Math.max(stayCost(t),paid?.cost||0);
  if(!free)P.gold-=stayDue(t);delete P.lodged;
  const out=stayOut(t),n=partySize(),k=StaySplit.over(t),g=gateGoal(t),gc=Retinue.at(t)?P.gateCamp:null,camp=gc||(out?CampSite.spotNear(t,k||n,null,CampSite.yours(0,0))||Router.open(g.x+STAY_CAMP.off[0]*(P.x<t.x?-1:1),g.y+STAY_CAMP.off[1],g):null);CampSite.strike('you');if(camp&&!gc)CampSite.pitch('you');if(!camp||gc||k)GateFile.start(P,t,camp&&!gc?StaySplit.who(k):null);// (the gate's camp stands: those with you go to their beds)
  P.stay={town:t.name,paidTo:paid?paid.paidTo:worldTime()+DAY,cost,warned:false,...(camp?{camp:{x:Math.round(camp.x),y:Math.round(camp.y)}}:{})};P.tx=null;G.chase=null;P.x=t.x;P.y=t.y;G.lastTown=t;
  G.town=null;G.mode='world';hidePanel();
  log((gc?'Your band keeps its camp at the gate of '+t.name+', and you take a bed inside':camp?t.name+' has beds for '+(n-k)+' of your '+n+' men: the other '+k+' pitch camp by its gate, and you take a bed inside':'Your band takes lodgings in '+t.name)+(free?'. They will not take your coin.':' for '+stayCost()+' gold a day.'),'good');
  updateHUD(true);return true;
}
// (your army's camp by the gate while you stay: its tents, fire and your banner, by their feet among everyone: render.js drawWorld)
// (your band's camp at the gate, made as you walked in with a few: that very camp, its own men about it: world/retinue.js)
function stayCampEnts(ents,cam){const C=P.stay&&P.stay.camp,c=C&&Retinue.camp();if(c){CampSite.draw(ents,cam,c);Retinue.mounts(ents,cam,c)}else if(C)CampSite.draw(ents,cam,{...CampSite.yours(C.x,C.y),n:StaySplit.out()||partySize(),only:StaySplit.who(),heroAway:true})}// (you are inside the holding: your men by the fire without you)
// out of the gate (why: the message, if it was not your choice)
function leaveStay(why,cls){
  const t=stayTown(),C=P.stay?.camp,ids=StaySplit.who(),out=!!C&&!ids;if(t&&!stayFree(t))P.lodged={town:t.name,paidTo:P.stay.paidTo,cost:P.stay.cost||0};P.stay=null;CampSite.strike('you');if(t){heroAtGate(t);G.lastTown=t;if(!out)GateFile.out(P,t,ids&&{...C,ids})}freeGrace(2);P.tx=null;G.chase=null;
  log(why||'You leave '+(t?t.name:'your lodgings')+' and take the road again.',cls||'');updateHUD(true);
}
// each moment inside: stay at the gate (unseen), recover, and watch for trouble; true if it opened a window
function stayTick(d){
  const t=stayTown();if(!t){P.stay=null;return false}
  if(hostileTo(t.owner)){leaveStay('The gates of '+t.name+' are no longer open to you. You are put out on the road.','bad');return false}
  P.x=t.x;P.y=t.y;P.tx=null;G.chase=null;G.encCool=Math.max(G.encCool,.5);G.lastTown=t;
  regenVitals(d/DAY);P.morale=Math.min(100,P.morale+15*d/DAY);// on top of the road's rate: 4x in all
  StaySplit.step(t);
  if(KeepStand.tick())return true;// (shut in its keep, its walls lost: he comes for the hall, world/keepstand.js)
  if(WallStand.tick())return true;// (the besiegers' assault come: yours to fight on the walls, world/wallstand.js)
  if(!P.stay.warned&&siegeLordsAt(t).length){P.stay.warned=true;staySiege(t);return true}
  if(!stayFree(t)&&!KeepStand.at(t)&&worldTime()>=P.stay.paidTo){// (no innkeeper's bill in a keep shut against its besiegers)
    if(P.gold<stayCost()){leaveStay('You cannot pay for another day. The innkeeper of '+t.name+' sends your band out.','bad');return false}
    P.gold-=P.stay.cost=stayCost();P.stay.paidTo+=DAY;
  }
  return false;
}
// clicking on the map while you stay: the holding opens its panel, anything else reminds you to leave first
function stayClick(wx,wy){
  const t=stayTown(),o=pickAt(wx,wy);
  if(o===t){if(siegeLordsAt(t).length)return staySiege(t);return enterTown(t)}
  const now=performance.now();if(now-(G.stayNag||-1e9)>2500){G.stayNag=now;log('You are staying in '+t.name+'. Leave first (Leave, under the minimap).')}
}
// a siege on the holding while you are inside: man the walls, slip out, or wait it out
function staySiege(t){
  const ls=siegeLordsAt(t);if(!ls.length)return;if(KeepStand.at(t))return KeepStand.show();// (shut in its keep: that page, world/keepstand.js)
  G.mode='dialog';P.tx=null;
  const l=ls.slice().sort((a,b)=>lordSpeed(b)-lordSpeed(a))[0],od=fleeOdds({kind:'lord',ref:l,foes:ls.filter(o=>o!==l&&Math.hypot(o.x-l.x,o.y-l.y)>40)});
  showPanel('<div class="top"><h2>'+t.name+' is besieged</h2><span class="muted">You are inside</span></div>'+
    '<p>'+ls.map(o=>o.name+' of the '+FACS[o.fac].n+' ('+o.troops.length+' soldiers, power '+o.power()+')').join(' and ')+' '+(ls.length>1?'surround':'surrounds')+' the walls. Your power <strong>'+partyPower()+'</strong>, the garrison '+t.gar+'.</p>'+
    '<div class="btns" style="flex-direction:column;align-items:stretch">'+
    ls.map((o,i)=>dlgBtn('sy-defend',i,(WallStand.yours(o,t)?'Ride out: attack ':'Defend the walls: attack ')+o.name+(hostileTo(o.fac)?'':' (the '+FACS[o.fac].n+' turns hostile)'),P.fac&&P.fac===o.fac?'Your employer':'',!i)).join('')+
    dlgBtn('sy-slip','','Slip out past '+l.name+(od.ch>0?', '+Math.round(od.ch*100)+'% to get away':''),od.ch>0?'':od.why)+
    dlgBtn('sy-wait','','Stay inside and wait it out')+'</div>'+
    '<p class="muted" style="font-size:13px">'+(WallStand.yours(l,t)?'If you wait, you can defend the walls beside the garrison when they storm them. ':'')+'If you wait and '+t.name+' falls, you are thrown out with the defeated and a quarter of your soldiers are lost. Slipping out and caught, your rearguard pays and you must fight.</p>');
}
// the holding falls while you are inside
function stayFall(t){
  if(!P.stay||P.stay.town!==t.name)return;const lost={};
  for(const k in P.troops){const n=Math.round(P.troops[k]*.25);if(n)lost[k]=n}applyLosses(lost);
  leaveStay(t.name+' falls with your band inside. You are thrown out with the defeated'+(Object.keys(lost).length?', and lose '+lossText(lost):'')+'.','bad');
}
function stayAct(a,arg){
  if(a==='sy-stay'){const t=townBy(arg);if(t)startStay(t);return}
  // (besieged, there is no walking out by the gate: defend it, slip out or wait: staySiege)
  if(a==='sy-leave'){if(G.mode!=='world'&&G.mode!=='town')return;if(G.mode!=='world'){G.town=null;G.mode='world';hidePanel()}const s=stayTown();if(s&&siegeLordsAt(s).length)return staySiege(s);leaveStay();return}
  const t=stayTown();if(!t){closeDialog();return}
  if(a==='sy-wait'){G.mode='world';hidePanel();log('Your band waits inside the walls of '+t.name+'.');return}
  if(a==='sy-defend'){const l=siegeLordsAt(t)[+arg];if(!l||P.fac&&P.fac===l.fac)return;
    realmOf(l.fac).provoke(20,15);
    leaveStay('You lead your band out of the gate of '+t.name+' against '+l.name+'.');G.encCool=0;startEncounter({kind:'lord',ref:l,list:l.troops.slice(),mine:true,sally:true});return}
  if(a==='sy-slip'){const ls=siegeLordsAt(t),l=ls.slice().sort((a,b)=>lordSpeed(b)-lordSpeed(a))[0];if(!l)return;
    const e={kind:'lord',ref:l,list:l.troops.slice(),foes:ls.filter(o=>o!==l&&Math.hypot(o.x-l.x,o.y-l.y)>40),mine:false};if(fleeOdds(e).ch<=0)return;
    leaveStay('Your band slips out of '+t.name+' by night.');e.foes=[];G.enc=e;flee();return}
}
onAct('sy-',stayAct);
onWorld(()=>StaySplit.of.clear());
// its work in the world's day and frame (core/systems.js) (a stay's moment ends the frame while it runs: stayTick)
Systems.add({name:'stay',order:{frame:10},frame:d=>P.stay&&stayTick(d),ends:true});
