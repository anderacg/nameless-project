'use strict';
/* ---------- the crown: each realm's ruler, your ambition to rule, and ruling (doc/AMBITION_DESIGN.md; the owner, 2026-12-04: "Add
   ambition, become a ruler where you make everyone respect you and let you become the ruler"; "Both paths", "Depends on support",
   "War and peace, Lords answer you, Taxes and fiefs, Duties and risk"). Numbers: data/crown.js CROWN; the Journal's Crown: ui/crown.js
   - rulers: each realm's is one of its lords (Crown.rulers, by realm: his id), the most renowned, the first listed on a tie; gone, the
     next (told). His title by his realm (CROWN.titles). You, ruling one: 'you' there (Crown.rules: the realm you rule).
   - two paths to a crown, both on the respect you earn (renown, honour, the people's standing of you, the lords' regard):
     - a claim on a realm (claim): renown, honour with it, its people behind you and enough of its lords (backing: a lord backs you at
       claim.back regard or more, and more than he likes his ruler). Backers claim.peace of its lords or more: the ruler yields; fewer,
       but claim.war or more: civil war, the ruler and the rest break off with the holdings nearest them (rebel: a realm made in play,
       world/legacy.js, at war with yours; when it falls its lords bend the knee to yours again, Crown.fell).
     - your own realm proclaimed (proclaim): proclaim.holdings of your own and renown; a realm made in play, 'Kingdom of <seat>', your
       banner's colour, its wars yours were. Lords of other realms may swear to it (swear, in their talk), bringing their house's seat.
   - ruling (P.fac the realm you rule): your own holdings (owner 'player') are of it (Realm#fiefs), its lords defend and rest there;
     its wars and peace are yours to make (declare, offerPeace, ally: realms.js dayWith rolls none for it but theirs on you); a share
     of its taxes each day (taxes); its holdings granted to its lords (grant); your lords called to your host (summon, world/hosts.js);
     their regard drifts with your rule (moods) and too low, they plot: go over to another realm or rise against you (plots).
   - once you rule, the beasts' invasions (world/invasion.js Invasion). ---------- */
class Crown{
  // ---- rulers
  static ruler(f){if(!FACS[f]||f==='player'||this.rules===f)return null;const id=this.rulers[f],l=id&&W.lords.find(o=>o.id===id&&o.fac===f&&!o.gone);return l||this.crown(f)}
  static crown(f){const c=lordsOf(f).filter(o=>!o.gone).sort((a,b)=>(b.renown||0)-(a.renown||0)||String(a.id).localeCompare(String(b.id)))[0]||null;if(c)this.rulers[f]=c.id;return c}
  static isRuler(l){return !!l&&!l.gone&&this.ruler(l.fac)===l}
  static title(f,she){const T=CROWN.titles[f]||CROWN.titles[FACS[f]?.rebelOf]||CROWN.titles._;return T[she?1:0]}
  static titleOf(l){return this.title(l.fac,genderOf(l)==='f')}
  static yourTitle(){return this.rules?this.title(this.rules,P.gender==='f'):''}
  // (his role as named: "Queen of the Vale Crown", else none)
  static roleOf(l){return this.isRuler(l)?this.titleOf(l):''}

  // ---- respect: a realm's lords for you or against you, its people's standing of you
  static backing(f){const C=CROWN.claim,r=this.ruler(f),o={back:[],loyal:[],wavering:[],ruler:r};
    for(const l of lordsOf(f)){if(l.gone||l===r)continue;const v=relWith(l),tie=r?lordRel(l,r):-100;(v>=C.back&&v>tie?o.back:v<=C.oppose||tie>=v?o.loyal:o.wavering).push(l)}
    o.n=o.back.length+o.loyal.length+o.wavering.length;o.share=o.n?o.back.length/o.n:1;return o}
  static people(f){const ts=TOWNS.filter(t=>t.owner===f);return ts.length?Math.round(ts.reduce((a,t)=>a+standingAt(t),0)/ts.length):0}
  // (a claim's steps: what it needs, what you have)
  static claimSteps(f){const C=CROWN.claim,b=this.backing(f);
    return [{label:'Renown',have:P.renown|0,need:C.renown},{label:'Honour with the '+FACS[f].n,have:honorWith(f),need:C.honor},{label:'Its people (your mean standing at its holdings)',have:this.people(f),need:C.people},
      {label:'Its lords behind you',have:b.back.length,need:Math.ceil(C.war*b.n),of:b.n}].map(s=>({...s,ok:s.have>=s.need}))}
  // (why not now: '' you may; false: none to claim)
  static claimWhy(f){if(!FACS[f]||!FIDS.includes(f)||W.dead[f])return false;if(this.rules)return 'You rule the '+FACS[this.rules].n;if(hostileTo(f))return 'The '+FACS[f].n+' are your foes';
    const bad=this.claimSteps(f).find(s=>!s.ok);if(bad)return bad.label+': '+bad.have+' of '+bad.need;
    if(this.backing(f).share<CROWN.claim.peace&&TOWNS.filter(t=>t.owner===f).length<2)return 'Too few lords back you, and too few holdings to fight over';return ''}
  // (what pressing it would bring: the ruler yields, or civil war)
  static claimHow(f){return this.backing(f).share>=CROWN.claim.peace?'yield':'war'}

  // ---- the claim pressed: the crown yours; with too few behind you, the ruler and the rest hold the holdings nearest them against you
  static claim(f){if(this.claimWhy(f)!=='')return false;const b=this.backing(f),old=b.ruler,F=FACS[f].n,me=heroName()||'You';
    if(b.share>=CROWN.claim.peace){this.take(f);if(old)changeRel(old,CROWN.crowned.yielded,'you took '+pr(old).his+' crown');
      worldEvent({text:(old?old.name+' yields the crown of the '+F+' to ':'The lords of the '+F+' crown ')+me+'.',cls:'good',fac:[f],involved:true,x:P.x,y:P.y,past:(old?old.name+' yielded the crown of the '+F+' to ':'the lords of the '+F+' crowned ')+me})}
    else{const loyal=[old,...b.loyal,...b.wavering].filter(Boolean),own=TOWNS.filter(t=>t.owner===f),at=old||loyal[0],k=clamp(Math.round(own.length*loyal.length/(loyal.length+b.back.length+1)),1,own.length-1);
      const ts=own.slice().sort((a,c)=>Math.hypot(a.x-at.x,a.y-at.y)-Math.hypot(c.x-at.x,c.y-at.y)).slice(0,k);this.take(f);const id=this.rebel(f,loyal,ts,at,'loyal');
      worldEvent({text:'Civil war in the '+F+'! '+me+' takes its crown; '+FACS[id].n+' hold '+ts.map(t=>t.name).join(', ')+' against '+(P.gender==='f'?'her':'him')+'.',cls:'bad',fac:[f,id],involved:true,x:P.x,y:P.y,towns:ts,past:'civil war broke out in the '+F})}
    b.back.forEach(l=>changeRel(l,CROWN.crowned.rel,'you took the crown'));return true}
  // (a crown yours: you rule it, its ruler you; your contract with another ended)
  static take(f){const was=P.fac;if(was&&was!==f&&FACS[was])log('Your contract with the '+FACS[was].n+' ends.','gold','war');
    P.fac=f;Timed.of(P,'hostile').clear(f);this.rules=f;this.since=G.day;this.rulers[f]='you';P.renown+=CROWN.crowned.renown;
    if(this.next==null)this.next=G.day+CROWN.invade.after;
    log('You are '+this.yourTitle()+' of the '+FACS[f].n+'.','good','war');W.lords.forEach(l=>{if(l.fac===f&&!l.dead&&!l.gone&&l.state!=='siege')lordThink(l)});worldEmit('crown:taken',{fac:f})}
  // (your rule over: the realm fallen, or left)
  static lose(why){const f=this.rules;if(!f)return;this.rules=null;this.since=null;this.next=null;this.grants={};this.plotting={};delete this.rulers[f];
    log(why==='fallen'?'Your realm has fallen. You rule no more.':'You no longer rule the '+FACS[f].n+'.','bad','war');worldEmit('crown:lost',{fac:f,why})}

  // ---- a realm broken off one (a civil war's loyalists, a rising's rebels): made in play (world/legacy.js), at war with the one it left
  static rebel(parent,lords,ts,lead,kind){let n=1;while(FACS['rebel'+n])n++;const id='rebel'+n,P0=FACS[parent],me=heroName()||'the crown';
    const def={n:(kind==='loyal'?'Loyalists of ':'Rebels of ')+lead.name,col:crownShade(P0.col),races:P0.races.slice(),lords:[],gender:{},rebelOf:parent,
      d:kind==='loyal'?'Those of the '+P0.n+' who stand by '+lead.name+' against '+me+'.':'Lords of the '+P0.n+' risen against '+me+' under '+lead.name+'.'};
    Legacy.realms[id]=def;Legacy.install(id,def);
    for(const l of lords)this.moveLord(l,id);for(const t of ts){t.owner=id;delete this.grants[t.name]}this.rulers[id]=lead.id;
    for(const g of FIDS)if(g!==id&&g!==parent&&!W.dead[g]&&relOf(parent,g).s==='war')W.rel[rk(id,g)]={s:'war',since:G.day};
    setRel(id,parent,'war');lords.forEach(l=>{if(!l.dead&&l.state!=='siege')lordThink(l)});return id}
  // (a lord to another realm: out of any host he led or marched in; his house with him)
  static moveLord(l,to){if(l.campaign)Host.disband(l);l.with=null;l.wseq=null;l.fac=to;const h=l.house&&Houses.byId(l.house);if(h)h.fac=to}
  // (a realm fallen (realms.js Realm#fall, before its lords go): yours, your rule over; a broken-off one, its lords back to the realm it
  // left, still standing: that realm, else none)
  static fell(f){if(this.rules===f)this.lose('fallen');const up=FACS[f]?.rebelOf;if(!up||!FACS[up]||W.dead[up])return null;
    if(up===this.rules){P.renown+=CROWN.invade.reward.renown/2;log('The '+FACS[f].n+' are broken. Their lords bend the knee to you.','good','war')}return up}

  // ---- your own realm proclaimed
  static seat(){const h=townBy(P.home);return h&&h.owner==='player'?h:playerFiefs()[0]||null}
  static proclaimWhy(){if(this.rules)return 'You rule the '+FACS[this.rules].n;const C=CROWN.proclaim,n=playerFiefs().length;
    if(n<C.holdings)return 'Hold '+C.holdings+' holdings of your own (you hold '+n+')';if(P.renown<C.renown)return 'Renown '+C.renown+' (you have '+(P.renown|0)+')';return ''}
  static proclaim(){if(this.proclaimWhy())return null;const seat=this.seat(),foes=FIDS.filter(g=>realmOf('player').atWar(g));let n=1;while(FACS['crown'+n])n++;const id='crown'+n;
    const def={n:'Kingdom of '+seat.name,col:FACS.player.col,d:'The realm '+(heroName()||'a hero')+' proclaimed at '+seat.name+'.',races:[...new Set([P.race||'human',...playerFiefs().flatMap(t=>t.races)])].filter(r=>RACES[r]),lords:[],gender:{},made:'crown'};
    Legacy.realms[id]=def;Legacy.install(id,def);for(const g of foes)W.rel[rk(id,g)]={s:'war',since:G.day};this.take(id);
    worldEvent({text:(heroName()||'A hero')+' proclaims the '+def.n+' at '+seat.name+'.',cls:'good',fac:[id],involved:true,x:seat.x,y:seat.y,towns:[seat],past:(heroName()||'a hero')+' proclaimed the '+def.n});return id}

  // ---- a lord of another realm swears to yours (his talk: replies), his house's seat with him while his realm keeps another
  static swearWhy(l){const C=CROWN.swear;if(!this.rules||!l||l.fac===this.rules||l.gone||l.held||l.dead||!FACS[l.fac])return false;if(this.isRuler(l))return pr(l).He+' rules a realm of '+pr(l).his+' own';
    const v=relWith(l),r=this.ruler(l.fac),tie=r?lordRel(l,r):-100;if(v<C.rel)return pr(l).He+' does not esteem you enough ('+Math.round(v)+' of '+C.rel+')';if(tie>v-C.over)return pr(l).He+' keeps faith with '+(r?r.name:'the '+FACS[l.fac].n);return ''}
  static seatOf(l,from){const h=typeof LordHouse!=='undefined'?LordHouse.of(l):null,t=h&&townBy(h.seat);return t&&t.owner===from&&TOWNS.filter(o=>o.owner===from).length>1?t:null}
  static swear(l){if(this.swearWhy(l)!=='')return false;const from=l.fac,f=this.rules,C=CROWN.swear,t=this.seatOf(l,from);this.turn(l,f,t?[t]:[]);
    addHonor(from,-C.honor,true);lordsOf(from).filter(o=>!o.gone&&!o.dead).forEach(o=>changeRel(o,C.turncoat,'their fellow '+l.name+' went over to you'));
    worldEvent({text:l.name+' leaves the '+FACS[from].n+' and swears to '+(heroName()||'you')+(t?', bringing '+t.name:'')+'.',cls:'good',fac:[f,from],involved:true,x:l.x,y:l.y,towns:t?[t]:[],past:l.name+' swore to '+(heroName()||'you')});return true}
  // (his talk's reply, while you rule: swear to you (story/conversation.js LordSpeaker#replies))
  static replies(l){const w=this.swearWhy(l);if(w===false)return [];const F=FACS[this.rules].n,p=pr(l);
    return [{act:'cr-swear',arg:l.id,label:'Ask '+p.him+' to swear to you',short:'fealty',topic:'ask',note:p.He+' joins the '+F+'; '+p.his+' house\'s seat with '+p.him+', and war with '+p.his+' realm for it',why:w}]}
  // (a lord over to realm to, with holdings: theirs now, war with the realm he left for them)
  static turn(l,to,ts){const from=l.fac;this.moveLord(l,to);for(const t of ts){t.owner=to;delete this.grants[t.name]}
    if(ts.length&&!atWar(from,to)&&FACS[from]&&!W.dead[from])setRel(from,to,'war');if(!l.dead&&l.state!=='siege')lordThink(l)}

  // ---- ruling: war and peace
  static diploWhy(g,s){const f=this.rules;if(!f||g===f||!FACS[g]||W.dead[g]||!FIDS.includes(g))return false;const r=relOf(f,g).s;
    if(s==='war')return r==='war'?'At war already':'';if(s==='peace')return r!=='war'?'Not at war':(this.asked[g]||0)>G.day?'They answered lately':'';
    if(s==='ally')return r==='ally'?'Allied already':r==='war'?'At war':this.allyOk(g)?'':'No foe in common, and their ruler is not your friend';return false}
  static allyOk(g){const f=this.rules,r=this.ruler(g);return FIDS.some(c=>c!==f&&c!==g&&atWar(f,c)&&atWar(g,c))||!!r&&relWith(r)>=CROWN.diplo.ally}
  // (war declared: honour lost with them, more breaking a fresh truce or an alliance)
  static warCost(g){const D=CROWN.diplo,r=relOf(this.rules,g);return r.s==='ally'||G.day-r.since<=D.truce?D.breakTruce:D.war}
  static declare(g){if(this.diploWhy(g,'war')!=='')return false;addHonor(g,-this.warCost(g),true);setRel(this.rules,g,'war');return true}
  static peaceOdds(g){const D=CROWN.diplo.peace,f=this.rules,r=relOf(f,g),lead=TOWNS.filter(t=>realmOf(f).holds(t)).length-TOWNS.filter(t=>t.owner===g).length;
    return clamp(D.base+Math.max(0,G.day-r.since)*D.day+Math.max(0,lead)*D.fief+(econWeary(g)?D.weary:0),0,D.max)}
  static offerPeace(g){if(this.diploWhy(g,'peace')!=='')return null;this.asked[g]=G.day+CROWN.diplo.wait;const ok=Math.random()<this.peaceOdds(g);
    if(ok)setRel(this.rules,g,'peace');else log('The '+FACS[g].n+' refuse your offer of peace.','bad','war');return ok}
  static ally(g){if(this.diploWhy(g,'ally')!=='')return false;setRel(this.rules,g,'ally');return true}

  // ---- ruling: your lords, their holdings, their regard
  static lords(){return this.rules?lordsOf(this.rules).filter(l=>!l.gone):[]}
  static fiefsOfLord(l){return TOWNS.filter(t=>this.grants[t.name]===l.id&&!!this.rules&&realmOf(this.rules).holds(t))}
  static grantWhy(t,l){if(!this.rules||!t||!realmOf(this.rules).holds(t))return false;if(l&&this.grants[t.name]===l.id)return 'Granted to '+pr(l).him+' already';if(besieged(t))return 'Under siege';return ''}
  // (a holding granted: his regard up, the landless others' down; one of your own given into the realm's keeping)
  static grant(t,l){if(!l||l.fac!==this.rules||this.grantWhy(t,l)!=='')return false;const C=CROWN.grant,prev=this.grants[t.name]&&W.lords.find(o=>o.id===this.grants[t.name]);
    if(t.owner==='player')t.owner=this.rules;this.grants[t.name]=l.id;changeRel(l,C.rel,'you granted '+pr(l).him+' '+t.name);if(prev&&prev!==l)changeRel(prev,-C.rel,'you took '+t.name+' from '+pr(prev).him);
    for(const o of this.lords())if(o!==l&&o!==prev&&!this.fiefsOfLord(o).length)changeRel(o,C.envy,'you passed '+pr(o).him+' over for '+t.name);
    log('You grant '+t.name+' to '+l.name+'.','good','war');return true}
  // (his mood under your rule, a day's change: his holdings, none while another has one, the treasury, your wars)
  static mood(l,ctx){const C=CROWN.mood,n=this.fiefsOfLord(l).length;return n*C.fief+(!n&&ctx.landed?C.landless:0)+(ctx.broke?C.broke:0)+Math.max(0,ctx.wars-1)*C.wars}
  static moodCtx(){const f=this.rules;return {landed:this.lords().some(o=>this.fiefsOfLord(o).length),broke:ECON.mode!=='off'&&treas(f)<0,wars:enemiesOf(f).length}}
  static moods(){const ctx=this.moodCtx();P.lrel=P.lrel||{};for(const l of this.lords()){const d=this.mood(l,ctx);if(d)P.lrel[l.id]=clamp(relWith(l)+d,-100,100)}}
  // (the lords who plot against you; a day: one goes over to the realm whose ruler he likes best, or, enough of them, they rise)
  static plotters(){return this.lords().filter(l=>!l.held&&!l.follow&&relWith(l)<=CROWN.plot)}
  static haven(l){let best=null,bv=-10;for(const g of FIDS){if(g===l.fac||W.dead[g]||FACS[g]?.rebelOf===this.rules)continue;const r=this.ruler(g);if(!r)continue;const v=lordRel(l,r);if(v>bv){bv=v;best=g}}return best}
  static plots(){const ps=this.plotters();for(const l of ps)if(!this.plotting[l.id]){this.plotting[l.id]=G.day;log(l.name+' speaks against your rule.','bad','war')}
    for(const id in this.plotting)if(!ps.some(l=>l.id===id))delete this.plotting[id];
    if(ps.length>=CROWN.rebel.n&&Math.random()<CROWN.rebel.chance)return this.rise(ps);
    for(const l of ps){if(Math.random()>=CROWN.defect)continue;const to=this.haven(l);if(!to)continue;const ts=this.fiefsOfLord(l);this.turn(l,to,ts);delete this.plotting[l.id];
      worldEvent({text:l.name+' forsakes you for the '+FACS[to].n+(ts.length?', taking '+ts.map(t=>t.name).join(', '):'')+'.',cls:'bad',fac:[this.rules,to],involved:true,x:l.x,y:l.y,towns:ts,past:l.name+' forsook '+(heroName()||'you')+' for the '+FACS[to].n});return}}
  // (a rising: the plotters a realm of their own, with their holdings, else the realm's holding nearest their leader)
  static rise(ps){const f=this.rules,lead=ps.slice().sort((a,b)=>(b.renown||0)-(a.renown||0))[0];let ts=ps.flatMap(l=>this.fiefsOfLord(l));
    if(!ts.length){const t=Spatial.nearest(TOWNS.filter(t=>t.owner===f&&!besieged(t)),lead.x,lead.y);if(t)ts=[t]}if(!ts.length)return;
    const id=this.rebel(f,ps,ts,lead,'rise');ps.forEach(l=>delete this.plotting[l.id]);
    worldEvent({text:'Rebellion! '+ps.map(l=>l.name).join(', ')+' rise against you at '+ts.map(t=>t.name).join(', ')+': the '+FACS[id].n+'.',cls:'bad',fac:[f,id],involved:true,x:lead.x,y:lead.y,towns:ts,past:ps.length+' lords rose against '+(heroName()||'you')})}
  // ---- ruling: your lords called to your host (world/hosts.js), as many as it holds
  static summonable(){return this.lords().filter(l=>!l.dead&&!l.held&&!l.follow&&!l.with&&!l.campaign&&!l.fight&&l.troops.length>=CROWN.summon.troops&&!['siege','relieve'].includes(l.state)&&!Host.defending(l)&&Router.reach(l,P))}
  static summonWhy(){if(!this.rules)return false;if(Host.lords().length>=CROWN.summon.max)return 'Your host has lords enough';return this.summonable().length?'':'None of your lords is free to come'}
  static summon(){if(this.summonWhy()!=='')return [];const room=CROWN.summon.max-Host.lords().length,ls=this.summonable().sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y)).slice(0,room);
    for(const l of ls){Host.lead(l,rint(...CROWN.summon.days));changeRel(l,-CROWN.summon.cost,'you called '+pr(l).him+' to your side')}return ls}
  // ---- ruling: your share of its taxes (what its own holdings pay it), from its treasury
  static taxes(){const f=this.rules,due=Math.round(TOWNS.filter(t=>t.owner===f).reduce((a,t)=>a+taxOf(t,1),0)*CROWN.tax),g=ECON.mode==='off'?due:Math.max(0,Math.min(due,treas(f)));
    if(g>0){if(ECON.mode!=='off')W.treas[f]-=g;P.gold+=g}this.paid=g;return g}

  // ---- each day: the realms' rulers (a new one told); yours ruled: kept, its lands, your share, their moods and plots
  static day(){for(const f of FIDS){if(W.dead[f]||f===this.rules)continue;const was=this.rulers[f],r=this.ruler(f);
      if(r&&was&&was!=='you'&&was!==r.id)worldEvent({text:r.name+' is now '+this.titleOf(r)+' of the '+FACS[f].n+'.',fac:[f],x:r.x,y:r.y,past:r.name+' became '+this.titleOf(r)+' of the '+FACS[f].n})}
    const f=this.rules;if(!f)return;if(!FACS[f]||W.dead[f]||P.fac!==f)return this.lose('left');if(!realmOf(f).fiefs().length)return fallFaction(f);
    for(const n in this.grants)if(!townBy(n)||!realmOf(f).holds(townBy(n))||!W.lords.some(l=>l.id===this.grants[n]&&l.fac===f&&!l.gone))delete this.grants[n];
    this.taxes();this.moods();this.plots()}
  static clear(){this.rulers={};this.rules=null;this.since=null;this.grants={};this.plotting={};this.asked={};this.paid=0;this.next=null}
  static save(){return this.rules||Object.keys(this.rulers).length?{rulers:this.rulers,rules:this.rules,since:this.since,grants:this.grants,plotting:this.plotting,asked:this.asked,next:this.next}:null}
  static load(v){this.clear();if(!v)return;Object.assign(this,{rulers:v.rulers||{},rules:v.rules||null,since:v.since??null,grants:v.grants||{},plotting:v.plotting||{},asked:v.asked||{},next:v.next??null})}
}
Crown.clear();
// (a broken-off realm's colour: its parent's, darker)
const crownShade=c=>'#'+[1,3,5].map(i=>Math.round(parseInt(String(c).slice(i,i+2),16)*.7||0).toString(16).padStart(2,'0')).join('');
onWorld(()=>Crown.clear());
onAct('cr-',(a,arg)=>{
  if(a==='cr-swear'){const l=W.lords.find(o=>o.id===arg);if(l&&Crown.swear(l)){const cv=G.enc?.talk?.cv;if(cv)cv.say(l.name+' kneels and swears to you.',true)}if(l)lordMeet(l);return}
  CrownUI.act(a,arg)});
Systems.add({name:'crown',order:{day:52},day:()=>Crown.day()});
Saves.add({key:'crown',order:346,defaults:null,save:()=>Crown.save(),load:v=>Crown.load(v)});
