'use strict';
/* ---------- places you must earn (doc/START_AND_GATES_DESIGN.md §2; the owner, 2026-11-05: soft locks: the land stays open, places
   and people refuse you until you have earned them, "all depends on situations"): a holding's gate (Gates.admits: GATES by its
   kind, its seal) and a great lord's audience (Gates.audience: LORD_AUDIENCE). Each answers {ok, why, need: [the ways in, as
   words]}. A holding that refuses you shows its gate (Gates.showGate: the market outside its walls, or leave; with passes, bribes
   and slipping in, phase G2), at its ring's gate on the map too (Gates.stops); a lord, his steward's word. Sealed holdings (by a quest: Gates.seal) kept in W.sealed, saved ---------- */
class Gates{
  // (open to you whatever its kind: yours, your service's, your home, a quest of yours takes you there)
  static ownWay(t){
    if(t.owner==='player'||P.fac&&t.owner===P.fac||t.name===P.home)return 'yours';
    // (a quest of yours that sends you there: its own holding, where it is reported (a lord's: only the holding it names, not every one
    // of his realm's), or its place)
    if(P.quests.some(q=>q.home===t.name||!q.lord&&canReportAt(q,t)||[q.to,q.town,q.village].some(n=>n===t.name||n&&n.town===t.name)))return 'quest';
    return null}
  // a holding's gate: {ok, why, need}
  static admits(t){
    if(!GATES.on)return{ok:true};
    const s=W.sealed&&W.sealed[t.name];if(s)return{ok:false,sealed:true,why:s.why,need:['what is wrong there put right']};
    if(this.ownWay(t)||this.pass(t))return{ok:true};
    const g=GATES[t.kind];if(!g)return{ok:true};
    const hon=t.owner&&FACS[t.owner]?honorWith(t.owner):0,need=[];
    if(g.renown!=null){if(P.renown>=g.renown)return{ok:true};need.push('renown '+g.renown+' (you have '+P.renown+')')}
    if(g.honor!=null&&t.owner&&FACS[t.owner]){if(hon>=g.honor)return{ok:true};need.push('honour '+g.honor+' with the '+FACS[t.owner].n+' (you have '+hon+')')}
    need.push('a pass (a letter of introduction, a guild token or a writ)','a quest that takes you there');
    return{ok:false,why:t.kind==='castle'||t.kind==='fort'?'No one enters without the lord’s leave.':'The gate-wardens look you over and send you on.',need}}
  /* (the owner, 2026-12-25, asked "A. Close the gap. If the wardens refuse you, you are stopped at the gate on the map too, whatever
     your band's size. You must earn your way in first (renown, a pass, a bribe, by night). The market outside the walls stays
     open, as now": "A") whether t's gate stops you on the map as you step into its ring (world/retinue.js halt: put back outside
     it, its gate's page open): it refuses you, a sealed one too. A way in won there (tryWay) is a pass, and you walk in. The rule's
     one place: false here, and anyone walks in past the wardens to its streets as before */
  static stops(t){return !this.admits(t).ok}
  // a lord's audience: {ok, why, need}
  static audience(l){
    const X=LORD_AUDIENCE;if(!X.on)return{ok:true};
    const lr=l.renown||0;if(lr<X.great||P.fac===l.fac)return{ok:true};
    if(P.quests.some(q=>q.lord&&q.giver===l.name||q.foeName===l.name))return{ok:true};
    const want=Math.ceil(lr*X.need),hon=honorWith(l.fac),rel=Math.round(Relations.withYou(l)),need=[];
    if(P.renown>=want)return{ok:true};need.push('renown '+want+' (you have '+P.renown+')');
    if(hon>=X.honor)return{ok:true};need.push('honour '+X.honor+' with the '+FACS[l.fac].n+' (you have '+hon+')');
    if(rel>=X.rel)return{ok:true};need.push('his regard '+X.rel+' (you have '+rel+')');
    need.push('his work, or service in his realm');
    return{ok:false,why:'“My lord does not see every sellsword who comes to the gate.”',need}}
  // (a pass of yours for t: a letter, a token, a writ; a bribe's or a night's for its day)
  static pass(t){const p=P.passes&&P.passes[t.name];return !!p&&(p.until==null||G.day<=p.until)}
  static give(t,kind,from,until){if(!P.passes)P.passes={};P.passes[t.name]={kind,day:G.day,...(from?{from}:{}),...(until!=null?{until}:{})}}
  // (a quest done: a reeve's or an innkeeper's work, a letter of introduction; a merchant's, a guild token; to the nearest town or
  // city that would refuse you, within GATE_WAYS.letter tiles)
  static reward(q){
    if(!GATES.on)return;const [home,role]=String(q.who||'').split(':'),h=townBy(home),kinds=role==='merchant'?['city','town']:role==='reeve'||role==='innkeeper'?['town','city']:null;if(!h||!kinds)return;
    let best=null,bd=Infinity;for(const t of TOWNS){if(!kinds.includes(t.kind)||this.admits(t).ok)continue;const d=Math.hypot(t.tx-h.tx,t.ty-h.ty)+kinds.indexOf(t.kind)*20;if(d<=GATE_WAYS.letter&&d<bd){bd=d;best=t}}
    if(!best)return;const g=q.person,kind=role==='merchant'?'token':'letter';this.give(best,kind,h.name);
    log((g?Givers.label(g):'The '+role+' of '+h.name)+' gives you '+(kind==='token'?'a guild token for the market of ':'a letter of introduction to ')+best.name+'. Its gate will open to you.','gold','story')}
  // (the odds of a way in: a bribe, a night's slip; the words for them)
  // (a bribe's by Persuasion and Trade, the harder by its kind (t: the holding); a night's by Scouting and Athletics)
  static odds(way,t){const X=GATE_WAYS[way];return clamp(way==='bribe'?X.base+skill('pers')*X.pers+skill('trade')*X.trade-(X.hard[t?.kind]||0):X.base+skill('scout')*X.scout+skill('athl')*X.athl,.05,.9)}
  // (a bribe tried at its gate today, refused or not)
  static bribed(t){return (P.gateTried&&P.gateTried[t.name])===G.day}
  // (what your skills give a way's odds: the die's bonus, ui/dice.js)
  static mine(way){const X=GATE_WAYS[way];return way==='bribe'?skill('pers')*X.pers+skill('trade')*X.trade:skill('scout')*X.scout+skill('athl')*X.athl}
  static oddsWord(p){return p>=.7?'likely':p>=.45?'an even chance':p>=.25?'a long shot':'all but hopeless'}
  static barred(t){return (P.gateBan&&P.gateBan[t.name]||0)>=G.day}
  // a quest seals a holding (why: the words at its gate) or opens it again (why null)
  static seal(t,why,by){if(!W.sealed)W.sealed={};if(why)W.sealed[t.name]={why,by:by||null};else delete W.sealed[t.name]}
  // the gate of t, refused (g: admits; go: what you were walking to inside (Retinue.halt): let in, you walk on to it)
  static showGate(t,g,go){
    G.gate=t;G.gateGo=go||null;G.lastTown=t;P.tx=null;G.chase=null;G.mode='gate';const f=t.owner&&FACS[t.owner];
    showPanel('<div class="top"><h2>The gate of '+t.name+'</h2><span class="muted">'+cap1(t.label)+(f?' of the <span style="color:'+f.col+'">'+f.n+'</span>':'')+'</span></div>'+
      '<p>'+g.why+'</p>'+(g.need&&g.need.length?'<p class="muted">The way in: '+g.need.join(', or ')+'.</p>':'')+
      '<div class="btns">'+(g.sealed?'':'<button class="btn primary" type="button" data-act="gt-market">The market outside the walls</button>'+this.waysHtml(t))+'</div>'+
      (G.gateSay?'<p class="'+G.gateSay[0]+'">'+G.gateSay[1]+'</p>':'')+
      nav(null,['gt-leave',null,'Leave']));
  }
  // (the ways in at its gate: a writ, a bribe, a night's slip; greyed with their reason)
  static waysHtml(t){
    const W2=GATE_WAYS,b=(a,label,why,tip)=>'<button class="btn" type="button" data-act="'+a+'"'+(why?' disabled title="'+why+'"':tip?' title="'+tip+'"':'')+'>'+label+'</button>',ban=this.barred(t)&&'The wardens know your face.';
    const writ=W2.writ[t.kind],bribe=W2.bribe[t.kind],night=Clock.isNight;
    return (writ?b('gt-writ','Buy a writ, '+writ+' gold',P.gold<writ?'Not enough gold.':standingAt(t)<W2.writ.rep?'Your name is not good here.':'','A steward\u2019s writ: the gate opens to you from now on.'):'')+
      (bribe?b('gt-bribe','Bribe the warden, '+bribe+' gold, '+this.oddsWord(this.odds('bribe',t)),ban||(this.bribed(t)?'You tried the warden today.':P.gold<bribe?'Not enough gold.':''),'Persuasion and Trade help. Refused, your coin back; caught, your coin taken, and honour and reputation lost.'):'')+
      b('gt-slip','Slip in by night, '+this.oddsWord(this.odds('slip',t)),ban||(night?'':'Only after dark.'),'Scouting and Athletics help. Caught, a fine, and honour and reputation lost.')}
  // a way in tried at t's gate: true when in
  static tryWay(t,a){
    const X=GATE_WAYS,R=rngOf('gates');G.gateSay=null;
    if(a==='gt-writ'){const c=X.writ[t.kind];if(!c||P.gold<c||standingAt(t)<X.writ.rep)return false;P.gold-=c;this.give(t,'writ');log('You buy a writ for '+t.name+' ('+c+' gold).','gold');return true}
    if(this.barred(t))return false;
    // (one bribe a day at a gate: taken, you are in; refused, your coin back; caught, your coin taken and your name marked)
    if(a==='gt-bribe'){const c=X.bribe[t.kind];if(!c||P.gold<c||this.bribed(t))return false;(P.gateTried??={})[t.name]=G.day;
      const won=Dice.check(this.odds('bribe',t),'Bribe the warden',()=>R.next(),this.mine('bribe'));return Dice.after(()=>{if(won){P.gold-=c;this.give(t,'bribe',null,G.day);log('The warden pockets '+c+' gold and looks the other way.','gold');return true}
      if(R.next()<X.bribe.caught){P.gold-=c;if(t.owner&&FACS[t.owner])addHonor(t.owner,-X.bribe.honor,true);addRep(t.name,-X.bribe.rep,true);(P.gateBan??={})[t.name]=G.day+X.bribe.ban;G.gateSay=['bad','The warden takes your coin and calls his sergeant. You are marked as a briber (honour \u2212'+X.bribe.honor+', reputation \u2212'+X.bribe.rep+').']}
      else G.gateSay=['muted','The warden pushes your coin back across the table. Not today.'];return false})}
    if(a==='gt-slip'){if(!Clock.isNight)return false;
      const won=Dice.check(this.odds('slip',t),'Slip in by night',()=>R.next(),this.mine('slip'));return Dice.after(()=>{if(won){this.give(t,'night',null,G.day);log('You slip into '+t.name+' in the dark.','gold');return true}
      const fine=Math.floor(P.gold*X.slip.fine);P.gold-=fine;if(t.owner&&FACS[t.owner])addHonor(t.owner,-X.slip.honor,true);addRep(t.name,-X.slip.rep,true);(P.gateBan??={})[t.name]=G.day+X.slip.ban;
      G.gateSay=['bad','The watch catches you at the wall. A fine of '+fine+' gold, and they will know your face (honour \u2212'+X.slip.honor+', reputation \u2212'+X.slip.rep+').'];return false})}
    return false}
  // the steward's word: a great lord who will not see you yet (g: audience)
  static showSteward(l,g){
    G.mode='dialog';G.enc={kind:'steward',ref:l};P.tx=null;
    showPanel('<div class="top"><h2>'+lordName(l)+'’s steward</h2><span class="muted">of the '+FACS[l.fac].n+'</span></div>'+
      '<p>'+g.why+'</p><p class="muted">To be heard: '+g.need.join(', or ')+'.</p>'+nav(null,['gt-steward',null,'Leave']));
  }
}
// its pages' answers: the market outside (the holding's window with its market alone), leave
onAct('gt-',a=>{
  if(a==='gt-market'&&G.mode==='gate'&&G.gate){const t=G.gate;G.gate=null;enterTown(t,null,true);return true}
  if((a==='gt-writ'||a==='gt-bribe'||a==='gt-slip')&&G.mode==='gate'&&G.gate){const t=G.gate;Dice.wait(Gates.tryWay(t,a),ok=>{const go=G.gateGo;if(ok){G.gate=G.gateGo=null;G.gateSay=null;if(go)Retinue.goOn(go);else enterTown(t)}else Gates.showGate(t,Gates.admits(t),go)});return true}
  if(a==='gt-leave'){G.gate=G.gateGo=null;G.gateSay=null;G.mode='world';hidePanel();return true}
  if(a==='gt-steward'){G.enc=null;G.mode=G.town?'town':'world';if(G.town)renderTown();else hidePanel();return true}
});
Saves.add({key:'sealed',order:360,defaults:{},save:()=>W.sealed||{},load:v=>{W.sealed=v||{}}});
