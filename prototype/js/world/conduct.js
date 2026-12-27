'use strict';
/* ---------- conduct: what your deeds cost, and the small dialogs for meeting people on the map ---------- */
// Everything you do to people and estates has a price, set in CONDUCT (data/conduct.js): reputation where it happened, honor
// with the owner, the owner's hostility, frightened workers (half a holding's output for days), lost prosperity, your
// band's morale, and your companions' approval.

// charge a deed (a CONDUCT entry, or part of one) against holding t; returns what it cost, as a phrase for the dialog
function wrong(t,c){
  const cost=[];
  if(c.rep){addRep(t.name,-c.rep,true);cost.push('reputation in '+t.name+' −'+c.rep);
    // the holding's guards remember it: they stop you and demand a fine (patrols.js)
    if(t.owner&&t.owner!=='player'){const old=crimeAt(t);t.crime={until:G.day+PATROL.wanted,fine:(old?old.fine:0)+c.rep*PATROL.fine}}}
  if(c.pros)t.pros=Math.max(0,t.pros-c.pros);
  if(c.fear)frighten(t,c.fear);
  if(c.morale){P.morale=clamp(P.morale-c.morale,0,100);cost.push('morale −'+c.morale)}
  // (its realm: honour, its lords' regard, hostility: realms.js Realm.wronged)
  if(t.owner&&t.owner!=='player')realmOf(t.owner).wronged(t,c,cost);
  // (a free folk's (no realm): the folk themselves remember it, hostile a while (siege.js foeAt))
  else if(!t.owner&&c.hostile){t.angry=Math.max(t.angry||0,G.day+c.hostile);cost.push('the free folk of '+t.name+' hostile '+c.hostile+' days')}
  return cost.join(', ');
}
// frightened workers run home and keep away: half the holding's output for a few days
const frighten=(t,days)=>{Timed.of(t).extend('fear',days);for(const f of W.folk)if(f.home===t.name&&folkOut(f)){f.st='back';const door=folkDoor(t,f.k);f.tx=door.x;f.ty=door.y}};// (its workers on the road hurry back in: folk.js)

/* dialogs */
// a dialog button; why (if set) disables it and says why
const dlgBtn=(act,arg,label,why,primary)=>'<button class="btn'+(primary?' primary':'')+'" type="button" data-act="'+act+'"'+(arg!=null?' data-arg="'+arg+'"':'')+(why?' disabled title="'+why+'"':'')+'>'+label+(why?', '+why:'')+'</button>';
/* a moment's grace given for nothing (a talk ended, a lodging left): n as G.encCool counts, nothing on the road falls on you. Had
   again only once GRACE.rest times as long has gone by after it: talk to a guard, or step into an inn and out, over and over,
   and you could never be caught (the owner, 2026-12-27). One bought with odds or blood (an escape, a fight) is its own */
const GRACE={rest:3};
function freeGrace(n){if(G.encRest>0)return;G.encCool=Math.max(G.encCool||0,n);G.encRest=n*(1+GRACE.rest)}
onWorld(()=>{if(typeof G!=='undefined')G.encRest=0});
const closeDialog=()=>{G.wk=G.rf=G.est=G.par=null;if(typeof Conversation!=='undefined')Conversation.now=null;G.mode='world';freeGrace(1);hidePanel();updateHUD(true)};
// a moment's notice in the dialog, then back to the map
function notice(title,msg,cls){G.mode='dialog';showPanel('<h2>'+title+'</h2><p class="'+(cls||'')+'">'+msg+'</p>'+nav(null,['dlg-ok',null,'Continue']));updateHUD(true)}
const levyOf=race=>RACES[race]?RACES[race].melee:'militia';
onAct('dlg-',()=>closeDialog());
