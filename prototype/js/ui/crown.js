'use strict';
/* ---------- the Journal's Crown (journal.js sections; world/crown.js Crown, world/invasion.js Invasion; doc/AMBITION_DESIGN.md §7) ----------
   Not ruling: your ambition. A realm of your own (its steps, Proclaim), and each known realm's crown (its ruler, how far you are; its
   page: each step, its lords for you and against you, Press your claim, what it would bring). Ruling: your rule (your share, the
   treasury, the beasts), Call your lords, your lords (regard, holdings, plots), its holdings (Grant: its page, your lords to choose
   from), the other realms (war, peace, alliance). What cannot be undone asks first (a page: Confirm). Inner pages (G.crownPg, runtime
   only) have Back on the bar; Esc follows it. ---------- */
const CrownUI={
  sw:f=>'<span style="color:'+FACS[f].col+'">'+htmlText(FACS[f].n)+'</span>',
  step:s=>'<div class="row"><div class="info"><strong>'+htmlText(s.label)+'</strong><small>'+s.have+' of '+s.need+(s.of!=null?' (of '+s.of+' lords)':'')+'</small></div><span class="own '+(s.ok?'good':'bad')+'">'+(s.ok?'Done':'Not yet')+'</span></div>',
  realms(){return FIDS.filter(f=>!W.dead[f]&&(KNOWLEDGE.knowsRealm(f)||P.fac===f))},
  rulerLine(f){const r=Crown.ruler(f);return r?'Ruled by '+Crown.titleOf(r)+' '+htmlText(r.name):'No ruler'},
  // ---- your ambition
  ambition(){const pw=Crown.proclaimWhy(),C=CROWN.proclaim;
    return '<p class="muted">Rise to rule. Win the respect of a realm\'s lords and people and claim its crown, or proclaim a realm of your own from your holdings. Lords back you at regard +'+CROWN.claim.back+' and more than they like their ruler.</p>'+
      '<div class="lab">A realm of your own</div>'+railRow('Proclaim your realm','Holdings of your own: '+playerFiefs().length+' of '+C.holdings+'. Renown: '+(P.renown|0)+' of '+C.renown+'.',qwBtn('cr-proclaim','','Proclaim',pw,'primary'))+
      '<div class="lab" style="margin-top:6px">A realm\'s crown</div>'+(this.realms().map(f=>{const st=Crown.claimSteps(f),n=st.filter(s=>s.ok).length;
        return railRow(this.sw(f),this.rulerLine(f)+'. Your claim: '+n+' of '+st.length+' steps.',qwBtn('cr-realm',f,'Look'))}).join('')||'<p class="muted">No realms known yet.</p>')},
  realmPage(f){const b=Crown.backing(f),why=Crown.claimWhy(f),how=Crown.claimHow(f),row=(l,tag)=>railRow(htmlText(l.name),tag,'',relTag(relWith(l)));
    return '<div class="lab">'+this.sw(f)+'</div><p>'+this.rulerLine(f)+'.</p>'+Crown.claimSteps(f).map(this.step).join('')+
      '<div class="lab" style="margin-top:6px">Its lords</div>'+[...b.back.map(l=>row(l,'Backs you')),...b.wavering.map(l=>row(l,'Wavers')),...b.loyal.map(l=>row(l,'Stands with '+(b.ruler?htmlText(b.ruler.name):'the crown')))].join('')+
      '<p class="'+(how==='yield'?'good':'bad')+'">'+(how==='yield'?'Pressed now, '+(b.ruler?htmlText(b.ruler.name):'the realm')+' would yield the crown to you.':'Pressed now, it would be civil war: those not with you hold the holdings nearest them against you.')+'</p>'+
      '<div class="btns">'+qwBtn('cr-claim',f,'Press your claim',why,'primary')+'</div>'},
  // ---- your rule
  rule(){const f=Crown.rules,R=realmOf(f),sw=this.sw(f),lords=Crown.lords(),sum=Crown.summonWhy(),inv=Invasion.on?Invasion.live(Invasion.on).length:0;
    return '<div class="lab">Your rule</div><p>'+Crown.yourTitle()+' of the '+sw+' since day '+Crown.since+'. Its treasury: '+Math.round(treas(f))+' gold; your share of its taxes yesterday: '+(Crown.paid||0)+' gold.</p>'+
      '<p class="'+(inv?'bad':'muted')+'">'+(inv?'A tide of beasts is in the land: '+inv+' band'+(inv>1?'s':'')+' still march.':Crown.next!=null?'Beasts stir in the wilds. Hunters fear a tide by day '+Crown.next+'.':'')+'</p>'+
      '<div class="btns">'+qwBtn('cr-summon','','Call your lords',sum,'primary')+'</div>'+
      '<div class="lab" style="margin-top:6px">Your lords</div>'+(lords.map(l=>{const fs=Crown.fiefsOfLord(l),pl=Crown.plotting[l.id]!=null;
        return railRow(htmlText(l.name),(fs.length?'Holds '+fs.map(t=>t.name).join(', '):'No holding of '+pr(l).his+' own')+(pl?'. <span class="bad">Plots against you</span>':''),'',relTag(relWith(l)))}).join('')||'<p class="muted">No lords swear to you yet. Lords of other realms who esteem you may swear to you when you talk with them.</p>')+
      '<div class="lab" style="margin-top:6px">Its holdings</div>'+R.fiefs().map(t=>{const id=Crown.grants[t.name],l=id&&W.lords.find(o=>o.id===id);
        return railRow(htmlText(t.name),(t.owner==='player'?'Your own':'The realm\'s')+(l?', held by '+htmlText(l.name):''),qwBtn('cr-grantpg',t.name,'Grant',Crown.grantWhy(t)||(lords.length?'':'No lords to grant it to')))}).join('')+
      '<div class="lab" style="margin-top:6px">Other realms</div>'+FIDS.filter(g=>g!==f&&!W.dead[g]).map(g=>{const s=relOf(f,g).s,pw=Crown.diploWhy(g,'peace');
        return railRow(this.sw(g),this.rulerLine(g)+'. '+(s==='war'?'<span class="bad">At war</span>':s==='ally'?'<span class="good">Allied</span>':'At peace'),
          (s==='war'?qwBtn('cr-peace',g,'Offer peace'+(pw?'':' ('+Math.round(Crown.peaceOdds(g)*100)+'%)'),pw):qwBtn('cr-war',g,'Declare war',Crown.diploWhy(g,'war'))+(s==='peace'?qwBtn('cr-ally',g,'Alliance',Crown.diploWhy(g,'ally')):'')))}).join('')},
  grantPage(t){const lords=Crown.lords();return '<div class="lab">Grant '+htmlText(t.name)+'</div><p class="muted">The lord you grant it to thinks better of you (+'+CROWN.grant.rel+'); those left landless think less ('+CROWN.grant.envy+').'+(t.owner==='player'?' It is your own now: granted, it is the realm\'s, kept by him.':'')+'</p>'+
    lords.map(l=>railRow(htmlText(l.name),(Crown.fiefsOfLord(l).map(o=>o.name).join(', ')||'No holding'),qwBtn('cr-grant',l.id,'Grant',Crown.grantWhy(t,l)),relTag(relWith(l)))).join('')},
  // (what cannot be undone: its page, Confirm)
  ASK:{claim:f=>'Press your claim on the crown of the '+FACS[f].n+'? '+(Crown.claimHow(f)==='yield'?'Its ruler will yield.':'It will be civil war.'),
    proclaim:()=>'Proclaim a realm of your own at '+(Crown.seat()?.name||'your seat')+'? You leave any realm you serve.',
    war:g=>'Declare war on the '+FACS[g].n+'? Your honour with them falls by '+Crown.warCost(g)+'.',ally:g=>'Ally with the '+FACS[g].n+'? Their wars become yours.'},
  confirmPage(c){return '<p>'+htmlText(this.ASK[c.k](c.arg))+'</p><div class="btns">'+qwBtn('cr-do','','Confirm','','primary')+'</div>'},
  render(){const g=G.crownPg;if(g?.pg==='realm'&&FACS[g.f])return this.realmPage(g.f);if(g?.pg==='grant'&&townBy(g.t))return this.grantPage(townBy(g.t));if(g?.pg==='confirm')return this.confirmPage(g);
    G.crownPg=null;return Crown.rules?this.rule():this.ambition()},
  back(){return G.crownPg?['cr-back',null,'Back']:null},
  act(a,arg){const g=G.crownPg,ask=(k,x)=>{G.crownPg={pg:'confirm',k,arg:x,from:g}};
    if(a==='cr-back')G.crownPg=g?.from||null;
    else if(a==='cr-realm')G.crownPg={pg:'realm',f:arg};
    else if(a==='cr-claim'&&Crown.claimWhy(arg)==='')ask('claim',arg);
    else if(a==='cr-proclaim'&&!Crown.proclaimWhy())ask('proclaim');
    else if(a==='cr-war'&&Crown.diploWhy(arg,'war')==='')ask('war',arg);
    else if(a==='cr-ally'&&Crown.diploWhy(arg,'ally')==='')ask('ally',arg);
    else if(a==='cr-peace')Crown.offerPeace(arg);
    else if(a==='cr-summon'){const ls=Crown.summon();if(ls.length)log(ls.map(l=>l.name).join(', ')+' ride to join you.','good','war')}
    else if(a==='cr-grantpg')G.crownPg={pg:'grant',t:arg,from:g};
    else if(a==='cr-grant'&&g?.pg==='grant'){const l=W.lords.find(o=>o.id===arg);if(Crown.grant(townBy(g.t),l))G.crownPg=null}
    else if(a==='cr-do'&&g?.pg==='confirm'){const k=g.k,x=g.arg;G.crownPg=null;if(k==='claim')Crown.claim(x);else if(k==='proclaim')Crown.proclaim();else if(k==='war')Crown.declare(x);else if(k==='ally')Crown.ally(x)}
    updateHUD(true);if(G.mode==='journal')renderJournal()}
};
onWorld(()=>{G.crownPg=null});
defineJournalSection('crown',{label:'Crown',icon:'tower',render:()=>'<div class="fb-scroll" data-fb-scroll="journal:crown">'+CrownUI.render()+'</div>',back:()=>CrownUI.back(),
  sub:()=>Crown.rules?Crown.yourTitle()+' of the '+FACS[Crown.rules].n:'Your ambition'});
