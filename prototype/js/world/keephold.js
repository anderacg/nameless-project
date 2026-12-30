'use strict';
/* ---------- the keep holds (doc/COMMANDER_DESIGN.md "The keep holds, by the dice"; the owner, 2026-12-30: "Fix", to what the
   stand in your keep left unbuilt: "When an army or a lord storms an enemy holding without you, it still takes it whole")
   ----------
   A walled holding whose walls a lord storms by the dice (world/realms.js resolveSiege), or your armies storm without you
   (world/armysiege.js storm), no longer falls with them. Its men shut themselves in the keep (shut: KEEP_FIGHT.share of those
   who held the walls, most at most; fewer than least and no lord inside: it falls whole, as before) and the siege goes on
   against the keep: W.keeps[its name] = {day: the door shut, owner: whose it was}, saved; over when it changes hands or no one
   besieges it (of). Each day after, the besiegers' best go up the stair (KeepStand.stormers: odds for each holder) against the
   holders, each worth KEEP_HOLD.mul in its hall (day: a lord's; armyDay: your armies'): won, the holding falls as it always did
   (realms.js siegeFalls; yours: siege.js siegeWon, armysiege.js taken); thrown back, the holders are worn (worn); either way the
   stair costs the besiegers cost of their men. On day days the keep yields, its stores gone. So a holding stormed has days more to be relieved in: beat the
   besieger and it is saved, its garrison the keep's few (held: what the walls cost those inside it).
   Yours to take a hand in: you make camp before a keep your armies hold the walls of, and your siege's page is the keep's
   (yours; world/keepfight.js). You hold one yourself: world/keepstand.js, its day asked first (KeepStand.call). Not where you
   stay inside and left the walls to the garrison (world/wallstand.js: the dice, whole). KEEP_HOLD.on false: none of it ---------- */
const KEEP_HOLD={on:true,days:4,mul:3,worn:.7,cost:.1,held:.6};
class KeepHold{
  // (t's keep holding out, its walls lost: its record; null: none, or over)
  static of(t){const k=W.keeps&&W.keeps[t.name];if(!k)return null;if(k.owner!==t.owner||!besieged(t)){delete W.keeps[t.name];return null}return k}
  static on(t){return !!KeepHold.of(t)}
  static mark(t){(W.keeps||(W.keeps={}))[t.name]={day:G.day,owner:t.owner}}
  // (the days it can hold yet, today one of them)
  static left(t){const k=KeepHold.of(t);return k?Math.max(1,KEEP_HOLD.days-(G.day-k.day)):0}
  // (who holds it: the garrison's and those of the lords and armies inside, the best first)
  static holders(t){return KeepFight.best(garList(t).concat(insideTroops(t))).slice(0,KEEP_FIGHT.most)}
  // (the walls of t won by the dice: its men shut themselves in; false: too few, it falls whole)
  static shut(t){const K=KEEP_HOLD,F=KEEP_FIGHT,ls=lordsInside(t),ins=[...ls,...ArmySiege.inside(t)];
    if(!K.on||!F.on||!walled(t)||KeepHold.on(t)||mySiege(t)||P.stay&&P.stay.town===t.name)return false;
    const n=Math.min(F.most,Math.round((t.gar+ins.reduce((a,o)=>a+o.troops.length,0))*F.share));if(n<(ls.length?1:F.least))return false;
    t.gar=Math.max(1,Math.min(t.gar,n));for(const o of ins)cull(o,K.held);KeepHold.mark(t);return true}
  // (the stair stormed by the dice: troops the besiegers' men, tac their captains' worth; true: the hall is theirs)
  static storm(t,troops,tac){const K=KEEP_HOLD,hold=KeepHold.holders(t),r=()=>.8+Math.random()*.4;
    if(power(KeepStand.stormers(troops,hold.length))*tac*r()>power(hold)*K.mul*r())return true;t.gar=Math.max(1,Math.round(t.gar*K.worn));return false}
  static spent(t){return G.day-KeepHold.of(t).day>=KEEP_HOLD.days||!KeepHold.holders(t).length}
  // ---- a lord's day before it (realms.js, in place of his siege's): yours to meet where you hold it, else the dice
  static day(l,t){if(KeepStand.call(l,t))return;const ls=Host.besiegers(l,t);if(KeepHold.spent(t))return siegeFalls(l,t);
    const won=KeepHold.storm(t,ls.flatMap(o=>o.troops),lordTac(ls));ls.forEach(o=>cull(o,KEEP_HOLD.cost));if(won)siegeFalls(l,t)}
  // (his walls' storm won, the keep shut: the word of it)
  static told(l,t){const F=FACS[l.fac].n,mine=t.owner==='player',d=KEEP_HOLD.days;
    worldEvent({text:'The walls of '+t.name+' fall to '+l.name+' of the '+F+', but its defenders hold the '+KeepFight.name(t)+'.'+(mine?' Your fief can hold '+d+' days more: relieve it.':''),cls:l.fac===P.fac?'good':mine||t.owner===P.fac?'bad':'',x:t.x,y:t.y,fac:[l.fac,t.owner],towns:[t],
      seen:'You see the banners of the '+F+' on the walls of '+t.name+', and its own still over the '+KeepFight.name(t)+'.',past:'the walls of '+t.name+' fell to '+l.name+', its keep holding'})}
  // ---- your armies' day before it (armysiege.js dayAt, L: those camped there); true: it is taken
  static armyDay(t,L){const lead=L[0],nm=KeepFight.name(t),take=why=>{ArmyOrders.news(lead,why,'good');siegeWon({kind:'siege',ref:t,lords:lordsInside(t)});ArmySiege.taken(t,L);return true};
    if(KeepHold.spent(t))return take('takes the '+nm+' of '+t.name+': it yields, its stores gone.');
    const n0=ArmySiege.men(L),won=KeepHold.storm(t,L.flatMap(p=>p.troops),1);for(const p of L)p.cull(KEEP_HOLD.cost);const lost=n0-ArmySiege.men(L),fell=lost?lost+(lost===1?' soldier':' soldiers')+' lost':'without a loss';
    if(won)return take('storms the '+nm+' of '+t.name+' and takes it, '+fell+'.');
    ArmyOrders.news(lead,'is thrown back from the '+nm+' of '+t.name+', '+fell+'. It holds yet.','bad');return false}
  // ---- you make camp before a keep your armies hold the walls of: its holders shut in as before your own storm (keepfight.js shut)
  static yours(t){const k=KeepHold.of(t);if(!k||!mySiege(t)||!KEEP_FIGHT.on)return false;const list=KeepHold.holders(t);for(const o of lordsInside(t))o.troops=[];t.gar=list.length;
    P.siege.keep={list,day:k.day,asked:-1};return true}
  static save(){return W.keeps&&Object.keys(W.keeps).length?W.keeps:undefined}
  static load(v){W.keeps=v||{}}
}
Saves.add({key:'keeps',order:349,defaults:null,save:()=>KeepHold.save(),load:v=>KeepHold.load(v)});
