'use strict';
/* ---------- letters of state (doc/LETTERS_DESIGN.md; the owner, 2026-12-19: "Once you encounter a lord you can send a message to
   them for declare a war etc. same goes for them. The message can be from courier or pigeon or Messenger birds … the message should
   take time to travel like base on distance"). Numbers: data/dispatches.js DISPATCH; the Journal's Letters: ui/dispatches.js.
   - who writes: you as a free company ('free': hostility, P.hostile) or as a ruler ('ruler': the realm you rule, Crown.rules); a
     vassal's war and peace are his liege's. To a realm's ruler, once one of its lords is known to you (KNOWLEDGE).
   - how: a courier (a rider's pace, the roads' winding, from you to the ruler where he is) or a bird (pace times faster, straight,
     loft to loft: from a holding with a loft near you to the realm's court); to you, a bird to your loft nearest you and a rider on.
     The time is set when it is sent (due, Clock.hours).
   - what: war (it holds when it arrives), peace or an alliance (the reader decides when it arrives; the answer, yes or no, rides
     back and holds when it comes). One letter of a kind on its way between you and a realm at a time.
   - the realms write too (day): war on the realm you rule (Realm#dayWith's roll, by letter now), war on a free company they hate,
     peace when at war a while, an alliance against a foe in common. Their offers wait in your Letters (inbox) for DISPATCH.answer days.
   - face to face (replies: a lord's talk): Declare war on his realm, at once.
   Saved: dispatches {list, inbox, n, asked} ---------- */
class Dispatches{
  static clear(){this.list=[];this.inbox=[];this.n=0;this.asked={}}
  // ---- who you are in this: 'ruler', 'free', or 'vassal' (none of it yours)
  static role(){return Crown.rules&&P.fac===Crown.rules?'ruler':P.fac?'vassal':'free'}
  static atWar(g){return this.role()==='ruler'?atWar(Crown.rules,g):hostileTo(g)}
  static standing(g){return this.atWar(g)?'war':this.role()==='ruler'?relOf(Crown.rules,g).s:'peace'}
  // a realm you may write to: standing, not yours, one of its lords known to you
  static writable(g){return FIDS.includes(g)&&!W.dead[g]&&g!==Crown.rules&&W.lords.some(l=>l.fac===g&&!l.gone&&KNOWLEDGE.knowsLord(l))}
  static realms(){return this.role()==='vassal'?[]:FIDS.filter(g=>this.writable(g))}
  // (a letter of kind k between you and g on its way, or its answer, or their offer waiting for yours)
  static pending(k,g){return this.list.some(d=>(d.to===g||d.from===g)&&(d.k===k||d.re===k))||this.inbox.some(o=>o.from===g&&o.k===k)}
  // why you cannot write kind k to g now ('' you may; false: not offered)
  static why(k,g){const r=this.role();if(r==='vassal'||!this.writable(g)||k==='ally'&&r!=='ruler')return false;
    if(this.pending(k,g))return this.list.some(d=>d.from==='you'&&d.to===g&&d.k===k)?'A letter is on its way':'Waiting for an answer';
    if(r==='ruler'){const w=Crown.diploWhy(g,k);return w===false?false:w}
    if(k==='war')return this.atWar(g)?'At war already':'';
    return !this.atWar(g)?'Not at war':(this.asked[g]||0)>G.day?'They answered lately':''}

  // ---- the way: lofts, courts, hours
  static loft(t){return !!t&&!t.gone&&(HOLDING_TYPES[t.kind]?.tier||0)>=DISPATCH.bird.loft}
  // (the loft you may send a bird from: a holding's near you, not hostile to you)
  static loftNear(){const t=Spatial.nearestHolding(P.x,P.y,t=>this.loft(t)&&!hostileTo(t.owner));return t&&Math.hypot(t.x-P.x,t.y-P.y)<=DISPATCH.bird.reach*TILE?t:null}
  // (a realm's court: its ruler's house seat, else its greatest holding with a loft)
  static court(g){const r=Crown.ruler(g),h=r&&r.house&&Houses.byId(r.house),s=h&&townBy(h.seat);if(s&&s.owner===g&&this.loft(s))return s;
    return fiefsOf(g).filter(t=>this.loft(t)).sort((a,b)=>b.T.tier-a.T.tier||(b.pop||0)-(a.pop||0)||a.name.localeCompare(b.name))[0]||null}
  // (your own loft nearest you: a holding of yours or of the realm you rule)
  static home(){return Spatial.nearestHolding(P.x,P.y,t=>this.loft(t)&&(t.owner==='player'||!!Crown.rules&&t.owner===Crown.rules))}
  // (where the ruler of g is: him, in the field or a holding; held or fallen, his court)
  static reader(g){const r=Crown.ruler(g);return r&&!r.dead&&!r.held?r:this.court(g)}
  static hours(by,a,b){const D=DISPATCH[by],ph=WORLD_LOG.tiles*TILE/24,d=Math.hypot(a.x-b.x,a.y-b.y);return Math.max(D.minHours,by==='bird'?d/(ph*D.pace):d*D.road/ph)}
  // your letter to g: its hours (null: it cannot go that way), and why not
  static wayWhy(by,g){if(!this.reader(g))return 'No one to read it';if(by==='bird'){if(!this.loftNear())return 'No loft near: be at a town or castle';if(!this.court(g))return 'They have no loft'}
    return P.gold<DISPATCH[by].cost?'Not enough gold':''}
  static yourHours(by,g){return by==='bird'?this.hours('bird',this.loftNear(),this.court(g)):this.hours('courier',P,this.reader(g))}
  // theirs to you: a bird to your loft and a rider on when you have a loft and they a court, else a courier to you
  static theirWay(g){const c=this.court(g),h=this.home(),from=this.reader(g)||c;
    return c&&h?{by:'bird',h:this.hours('bird',c,h)+this.hours('courier',h,P)}:{by:'courier',h:from?this.hours('courier',from,P):DISPATCH.courier.minHours}}
  static due(h){return Math.ceil(Clock.hours()+h)}

  // ---- sending
  static add(d){d.id='d'+(++this.n);d.day=G.day;this.list.push(d);return d}
  static send(k,g,by){if(this.why(k,g)!==''||this.wayWhy(by,g)!=='')return null;P.gold-=DISPATCH[by].cost;
    const d=this.add({k,from:'you',to:g,by,due:this.due(this.yourHours(by,g))});
    log('Your '+(by==='bird'?'bird flies':'courier rides')+' with '+DISPATCH.says[k]+' for the '+FACS[g].n+'.','','war');return d}
  // their letter to you (re: the kind it answers)
  static theirs(k,g,re){const w=this.theirWay(g);return this.add({k,from:g,to:'you',by:w.by,due:this.due(w.h),...(re?{re}:{})})}
  // your answer to their offer o: yes, by courier or bird (its cost); no: none sent
  static answerWhy(o,by){return !o||G.day>o.until?false:this.wayWhy(by,o.from)}
  static accept(id,by){const o=this.inbox.find(x=>x.id===id);if(this.answerWhy(o,by)!=='')return null;this.inbox=this.inbox.filter(x=>x!==o);P.gold-=DISPATCH[by].cost;
    const d=this.add({k:'yes',re:o.k,from:'you',to:o.from,by,due:this.due(this.yourHours(by,o.from))});
    log('Your '+(by==='bird'?'bird flies':'courier rides')+' with your acceptance to the '+FACS[o.from].n+'.','','war');return d}
  static refuse(id){const o=this.inbox.find(x=>x.id===id);if(!o)return;this.inbox=this.inbox.filter(x=>x!==o);log('You leave the '+FACS[o.from].n+'\'s '+DISPATCH.says[o.k].replace(/^an? /,'')+' unanswered.','','war')}

  // ---- what holds: war, peace, an alliance (mine: yours to them; else theirs to you); told at once (worldlog.js worldPart)
  static war(g,mine){const D=DISPATCH.war;
    if(this.role()==='ruler')return worldPart(()=>mine?Crown.declare(g):(setRel(g,Crown.rules,'war'),true));
    Timed.of(P,'hostile').extend(g,D.days);if(mine)addHonor(g,-D.honor,true);return true}
  static peace(g){if(this.role()==='ruler')worldPart(()=>setRel(Crown.rules,g,'peace'));else Timed.of(P,'hostile').clear(g)}
  static ally(g){worldPart(()=>setRel(Crown.rules,g,'ally'))}
  // (their odds of taking your peace)
  static peaceOdds(g){if(this.role()==='ruler')return Crown.peaceOdds(g);const D=DISPATCH.peace,sg=P.siege&&townBy(P.siege.town);
    return clamp(D.base+honorWith(g)*D.honor+(sg&&sg.owner===g?D.siege:0),D.min,D.max)}
  static whose(g){const r=Crown.ruler(g);return r?Crown.titleOf(r)+' '+r.name+' of the '+FACS[g].n:'The '+FACS[g].n}

  // ---- each hour: the letters due arrive
  static hour(){const now=Clock.hours();if(!this.list.some(d=>d.due<=now))return;const come=this.list.filter(d=>d.due<=now);this.list=this.list.filter(d=>d.due>now);
    for(const d of come)this.arrive(d)}
  static arrive(d){const g=d.from==='you'?d.to:d.from,F='the '+FACS[g].n,r=this.role(),how=d.by==='bird'?'A bird':'A rider';
    if(!FACS[g]||W.dead[g])return;
    if(r==='vassal'){if(d.from==='you')log('Your letter to '+F+' comes to nothing: you serve the '+FACS[P.fac].n+' now.','','war');return}
    if(d.from==='you'){
      if(d.k==='war'){if(this.atWar(g))return log('Your declaration reached '+F+', already your foes.','','war');this.war(g,true);
        return log('Your declaration reached '+F+': you are at war.','bad','war')}
      if(d.k==='yes'){if(d.re==='peace'&&this.atWar(g)){this.peace(g);return log('Your answer reached '+F+': there is peace.','good','war')}
        if(d.re==='ally'&&r==='ruler'&&relOf(Crown.rules,g).s==='peace'){this.ally(g);return log('Your answer reached '+F+': you are allied.','good','war')}return}
      // (your offer read: their answer rides back)
      const yes=d.k==='peace'?this.atWar(g)&&Math.random()<this.peaceOdds(g):r==='ruler'&&relOf(Crown.rules,g).s==='peace'&&Crown.allyOk(g);
      this.theirs(yes?'yes':'no',g,d.k);return}
    if(d.k==='war'){if(this.atWar(g))return;this.war(g,false);return log(how+' from '+F+': '+this.whose(g)+' declares war on you.','bad','war')}
    if(d.k==='yes'){if(d.re==='peace'&&this.atWar(g)){this.peace(g);return log(how+' from '+F+': they accept your offer of peace.','good','war')}
      if(d.re==='ally'&&r==='ruler'&&relOf(Crown.rules,g).s==='peace'){this.ally(g);return log(how+' from '+F+': they accept your alliance.','good','war')}return}
    if(d.k==='no'){if(d.re==='peace'){this.asked[g]=G.day+CROWN.diplo.wait;if(r==='ruler')Crown.asked[g]=this.asked[g]}
      return log(how+' from '+F+': they refuse your '+DISPATCH.says[d.re].replace(/^an? /,'')+'.','bad','war')}
    // (their offer: yours to answer)
    this.inbox.push({id:d.id,k:d.k,from:g,day:G.day,until:G.day+DISPATCH.answer});
    log(how+' from '+F+': '+this.whose(g)+' sends you '+DISPATCH.says[d.k]+'. Answer it in the Journal\'s Letters.','gold','war')}

  // ---- each day: offers lapse; the realms write (a draw only when one can be sent)
  static day(){const A=DISPATCH.ai,r=this.role();
    this.inbox=this.inbox.filter(o=>{if(G.day<=o.until)return true;log('The '+FACS[o.from].n+'\'s '+DISPATCH.says[o.k].replace(/^an? /,'')+' lapses unanswered.','','war');return false});
    if(r==='vassal')return;
    for(const g of FIDS){if(W.dead[g]||g===Crown.rules)continue;const war=this.atWar(g);
      const k=r==='free'&&!war&&honorWith(g)<=A.war.honor?'war':war&&this.longWar(g)?'peace':
        r==='ruler'&&!war&&relOf(Crown.rules,g).s==='peace'&&FIDS.some(c=>c!==g&&c!==Crown.rules&&atWar(Crown.rules,c)&&atWar(g,c))?'ally':null;
      if(k&&!this.pending(k,g)&&this.reader(g)&&Math.random()<A[k].chance)this.theirs(k,g)}}
  // (at war long enough to want peace: the realm you rule for after days; your free company with more than that many days left)
  static longWar(g){const n=DISPATCH.ai.peace.after;return this.role()==='ruler'?Clock.daysSince(relOf(Crown.rules,g).since)>=n:Timed.of(P,'hostile').end(g)-G.day>n}
  // a realm's war on the realm you rule (Realm#dayWith's roll): by letter
  static declareOn(g){if(!this.pending('war',g))this.theirs('war',g)}

  // ---- face to face: Declare war on his realm (a lord's talk: story/conversation.js LordSpeaker)
  static faceWhy(l){const r=this.role();if(r==='vassal'||!l||!FIDS.includes(l.fac)||l.fac===Crown.rules||W.dead[l.fac])return false;return this.atWar(l.fac)?false:r==='ruler'?Crown.diploWhy(l.fac,'war'):''}
  static replies(l){const w=this.faceWhy(l);if(w===false)return [];const F=FACS[l.fac].n,cost=this.role()==='ruler'?Crown.warCost(l.fac):DISPATCH.war.honor;
    return [{act:'dp-face',arg:l.id,label:'Declare war on the '+F,short:'declare war',topic:'sway',note:'War at once; honour with them −'+cost,why:w}]}
  static face(l){if(this.faceWhy(l)!==''||!this.war(l.fac,true))return false;log('You declare war on the '+FACS[l.fac].n+' to '+l.name+'\'s face.','bad','war');return true}

  // (none of it: its key left out of the save, core/saves.js)
  static save(){return this.list.length||this.inbox.length||Object.keys(this.asked).length?{list:this.list,inbox:this.inbox,n:this.n,asked:this.asked}:undefined}
  static load(v){this.clear();if(v)Object.assign(this,{list:v.list||[],inbox:v.inbox||[],n:v.n||0,asked:v.asked||{}})}
}
Dispatches.clear();
onWorld(()=>Dispatches.clear());
onAct('dp-',(a,arg)=>{
  if(a==='dp-face'){const l=W.lords.find(o=>o.id===arg);if(l&&Dispatches.face(l))act('lord-leave');return}
  LettersUI.act(a,arg)});
Systems.add({name:'letters',order:{day:52.5,hour:31},day:()=>Dispatches.day(),hour:()=>Dispatches.hour()});
Saves.add({key:'dispatches',order:348,defaults:null,save:()=>Dispatches.save(),load:v=>Dispatches.load(v)});
