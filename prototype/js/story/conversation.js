'use strict';
/* ---------- conversations: talking with someone (doc/DIALOGUE_DESIGN.md; phase 1) ----------
   A Conversation is one talk with one Speaker: the speaker's face, name and standing (its head), what has been said this visit
   (lines: {who, html}, a speaker's quoted, the rest told), the replies you can give (each {act, arg, label, why, primary}: an
   action its own system already answers, as a button numbered 1-9), what else stands on the page (body: the speaker's own
   blocks, a lord's relation or job, a worker's deeds) and its bottom bar (the frame rule: nav, Back on the left, the way out on
   the right; Esc follows it). A reply may carry a note (what it does, under its label). It is drawn in the dialog (showPanel) or inside a holding's rail (estateRail).
   A Speaker wraps whoever talks: a lord (LordSpeaker), a townsperson (FolkSpeaker), a worker (WorkerSpeaker); its role picks its words (data/dialogue.js DIALOGUE) and its face (TALK_PIC).
   TalkMemory: what each person remembers of you (met: the day you met, last: the day you last talked; a lord's: tried, the day
   you last tried each check; slight and threat, the day you last slighted or threatened him; temper, his manner known to you),
   saved with the world (key talk); its greeting is by it: first words, or again, or what he holds against you.
   A lord (phase 2) has a temper (TEMPERS: drawn once from the stream talk): his words by it, and the checks it makes easier or
   harder (DIALOGUE.checks: praise him, ask a favour, threaten him), each a roll with its odds read by Insight and its outcome
   shown on the button; his temper hinted in his words, named once your Insight is sharp or another lord told you of it.
   A companion (phase 3, CompanionSpeaker; their words: DIALOGUE.comps): from the Army's Role tab; greets you by approval (in
   words: apName), tells their story, what they think of your last deed they cared about, and, trusted (DIALOGUE.trust), their
   wish: their own quest (a step kind), its prize their approval and experience. Turning angry, they warn you first (core/state.js
   mood). Banter: now and then on the road two companions of yours speak (DIALOGUE.banter: once a day at most, the stream talk).
   Phase 4: your captor speaks (CaptorSpeaker: the captive's page, its choices the replies); a story's page step may name who
   speaks (its spec's who: {name, pic, sub}): the page draws their head and tells its text as theirs (story/choice.js). ---------- */
class TalkMemory{
  static all={};
  static knows(key){return !!this.all[key]?.met}
  static of(key){return this.all[key]||(this.all[key]={})}
  // (gen: the generation of your line who met them last (world/legacy.js Legacy.fallen): one met by one of your line before you
  // knows you not, your name nor your words to them, but remembers that one)
  static meet(key){const m=this.of(key);m.met??=G.day;m.last=G.day;m.gen=Legacy.fallen;return m}
  static mine(key){const m=this.all[key];return !!m?.met&&(m.gen??Legacy.fallen)===Legacy.fallen}
  static save(){return Object.keys(this.all).length?this.all:null}
  static load(v){this.all=v||{}}
}
class Speaker{
  constructor(o,t){this.o=o;this.t=t||null}
  get role(){return 'folk'}
  get key(){return this.role}
  name(){return 'Someone'}
  sub(){return ''}
  // (their portrait, TALK_PIC's; while pictures are taken of the models (gfx/busts.js): their own figure's, the one the map shows (fig))
  pic(){const f=TALK_PIC[this.role],old=()=>f?f(this.o,this.t):'';if(!Busts.on())return old();const L=this.fig();return L?Busts.pic(L,old):old()}
  // (their figure on the map, or its look: TALK_FIG's; null: none of their own, their kind's (TALK_PIC))
  fig(){try{const f=TALK_FIG[this.role];return f&&f(this.o,this.t)||null}catch(e){return null}}
  // (their painting, for the dialogue box (ui/dialoguebox.js; the owner, 2026-12-04: "Portraits (if no portrait use sprite)"): TALK_ART's, '' none;
  //  none while pictures are taken of the models)
  art(){const f=TALK_ART[this.role];return f&&!Busts.on()&&typeof NamedPortraits!=='undefined'?f(this.o,this.t)||'':''}
  // (how they stand with you, under their portrait: [word, class]; none)
  tag(){return null}
  // (what stands under its name: html; its replies; the rest of the page: html)
  facts(){return ''}
  replies(){return []}
  // (its topics: {id, label, note, has}; a reply of a topic (its topic: id) is shown once that topic is opened; has: shown with none)
  topics(){return []}
  body(){return ''}
  // (its first words: by role, first meeting or again; '' says nothing)
  greet(again){const g=DIALOGUE.greet[this.role]||{},s=again?g.again:g.first;return s?this.fill(s):''}
  // (who the words are of: {he}, {his} and the like are theirs, core/pronouns.js)
  who(){return this.o}
  fill(s){return prFill(s,this.who()).replace(/\{N\}/g,this.name()).replace(/\{you\}/g,heroName()||'Stranger').replace(/\{town\}/g,this.t?.name||'').replace(/\{realm\}/g,this.realm?.()||'')}
}
class LordSpeaker extends Speaker{
  get role(){return 'lord'}
  get key(){return 'lord:'+this.o.id}
  name(){return this.o.name}
  realm(){return FACS[this.o.fac].n}
  temper(){return lordTemper(this.o)}
  tag(){const [,n,c]=relLevel(relWith(this.o));return [n,c]}
  knowsTemper(){return insightLv()>=2||!!TalkMemory.all[this.key]?.temper}
  sub(){const l=this.o,f=FACS[l.fac];return (Crown.roleOf(l)||cap1(lordWord(l)))+' of the <span style="color:'+f.col+'">'+f.n+'</span>, leading '+l.troops.length+' soldiers (power '+l.power()+' vs your '+partyPower()+')'+(this.knowsTemper()?', '+this.temper():'')}
  // (his first words: what he holds against you first (a threat a month, a slight a week), else by his temper)
  greet(again){const m=TalkMemory.mine(this.key)?TalkMemory.all[this.key]:{},G0=DIALOGUE.greet.lord,g=G0[this.temper()]||G0;
    return this.fill(m.threat!=null&&G.day-m.threat<=30?G0.threatened:m.slight!=null&&G.day-m.slight<=7?G0.slighted:again?g.again:g.first)}
  // ---- what he remembers and tells you as you meet (DIALOGUE.remember): the first few that hold, each said once (m.said)
  remarks(){const l=this.o,D=DIALOGUE.remember,m=TalkMemory.of(this.key),said=m.said??=[],out=[],R=Relations,v=relWith(l),days=n=>n<=0?'today':n===1?'yesterday':n+' days ago';
    const add=(k,line)=>{if(out.length>=D.most||!line||said.includes(k))return;said.push(k);out.push(this.fill(line))},sub=(t,o)=>t.replace(/\{(\w+)\}/g,(x,k)=>o[k]!=null?o[k]:x);
    // (your line: the last of it he met, fallen since; kin of that one, or a stranger under their banner)
    const L=Legacy.line.find(r=>m.met&&m.gen!=null&&r.n===m.gen+1);
    if(L&&m.gen<Legacy.fallen){const P0=pr(L.g||null);add('line:'+L.n,sub(Legacy.kin?.rel&&Legacy.kin.of===L.n?D.kin:D.stranger,{who:htmlText(L.who),them:P0.him,they:P0.he,by:htmlText(L.by)}))}
    if(DEATH.on&&l.house){const h=Houses.byId(l.house);if(h){const close=v>=DEATH.house.tell,gr=h.grudged()&&h.grudge;
      if(gr)add('grudge:'+gr.day,sub(gr.half?D.kinGrudge:D.grudge,{name:htmlText(gr.name)}));
      const d=h.buried.filter(x=>G.day-x.day<=D.days&&!(gr&&x.name===gr.name)).pop();
      if(d)add('mourn:'+d.id,close?sub(D.mourn,{name:htmlText(d.name),ago:days(G.day-d.day),How:cap1(htmlText(d.how))}):D.mournVague);
      const kid=h.kinLive.filter(k=>!k.inlaw&&k.born!=null&&G.day-k.born<=D.days&&G.day>=k.born).pop(),wed=h.kinLive.filter(k=>k.inlaw&&k.wed!=null&&G.day-k.wed<=D.days).pop();
      if(kid){add('born:'+kid.id,close?sub(D.born,{child:kid.gender==='f'?'daughter':'son',ago:days(G.day-kid.born),name:htmlText(kid.name)}):D.bornVague);if(close)h.learn([kid.id])}
      if(wed){const to=h.person(wed.spouse);add('wed:'+wed.id,close&&to?sub(D.wed,{name:htmlText(to.name),spouse:htmlText(wed.name)}):D.wedVague);if(close)h.learn([wed.id])}
      const pre=l.succeeded&&h.dead.find(x=>x.id===l.succeeded);if(pre&&G.day-pre.day<=D.deed)add('rose:'+pre.id,sub(D.rose,{name:htmlText(pre.name),they:pr(pre).he}))}}
    // (your last deed toward him, in his words: "you let them go" his "you let me go"; none naming a lord you do not know, nor what
    // you said to him this visit (a check's), nor the grudge he named already)
    const w=(P.lrelWhy||{})[l.id]?.slice(-1)[0];
    const gr0=DEATH.on&&l.house&&Houses.byId(l.house)?.grudged()&&Houses.byId(l.house).grudge;
    if(w&&G.day-w.d<=D.deed&&!/^what you said/.test(w.why)&&!(gr0&&w.why.includes(gr0.name))&&!W.lords.some(o=>o!==l&&!KNOWLEDGE.knowsLord(o)&&w.why.includes(o.name))){const why=w.why.replace(/\bthem\b/g,'me').replace(/\btheir\b/g,'my').replace(/\bthey\b/g,'I').replace(/\bto (him|her)\b/g,'to me');
      add('deed:'+w.d+':'+w.why,sub(w.n>0?D.good:D.bad,{why,Why:cap1(why)}))}
    // (the war his realm is in: yours too, a foe you share, or his alone; once a month (D.month) at most; your name once to each of your line)
    const foes=FIDS.filter(f=>f!==l.fac&&!W.dead[f]&&atWar(l.fac,f));
    if(foes.length&&!hostileTo(l.fac)){const foe=foes.find(f=>P.fac&&P.fac!==l.fac&&atWar(P.fac,f))||foes[0],F=FACS[foe].n;
      add('war:'+foe+':'+Math.floor(G.day/D.month),sub(P.fac===l.fac?D.ally:P.fac&&atWar(P.fac,foe)?D.shared:D.war,{realm:htmlText(FACS[l.fac].n),foe:htmlText(F)}))}
    if(!TalkMemory.mine(this.key)&&P.renown>=D.known)add('name:'+Legacy.fallen,P.renown>=D.famed?D.famed:D.known);
    if(said.length>D.keep)m.said=said.slice(-D.keep);return out}
  // ---- the checks: why not now ('' free; false: not offered), the odds, the outcome won or lost
  checkWhy(id){const l=this.o,m=TalkMemory.mine(this.key)?TalkMemory.all[this.key]:{},v=relWith(l);
    if(id==='follow'){const w=Host.askWhy(l);if(w!=='')return w===false?false:w}
    if(id==='threaten'&&P.fac===l.fac)return false;if(id==='favour'&&v>=RELATION.troopsAt)return false;
    if(m.tried?.[id]===G.day)return 'Not again today';if(id==='favour')return v<0?pr(l).He+' does not like you enough':lendWhy(l);
    if(id==='threaten'&&partyPower()<l.power())return 'Your army is weaker';return ''}
  // (a way to put it: why not ('' free), its need: his liking Warm, or your army the stronger)
  wayWhy(w){const n=DIALOGUE.ways[w]?.need;return n==='warm'&&relWith(this.o)<10?pr(this.o).He+' is not warm enough to you':n==='power'&&partyPower()<this.o.power()?'Your army is weaker':''}
  // (the odds of an aim, put one way (w; none: the aim's own manner))
  odds(id,w){const C=DIALOGUE.checks,X=C[id],l=this.o,pw=Math.max(0,partyPower()/Math.max(1,l.power())-1),T=w?DIALOGUE.ways[w].temper:X.temper;
    return clamp(X.base+skill('pers')*(X.pers||0)+P.renown*(X.renown||0)+honorWith(l.fac)*(X.honor||0)+relWith(l)*(X.rel||0)+Math.min(1,pw)*(X.power||0)+(T[this.temper()]||0)+(has('silver')?CAPTIVITY.traits.silver:0),C.min,C.max)}
  // (what you bring to it yourself, your words, name and tongue: the die's bonus, ui/dice.js)
  mine(id){const X=DIALOGUE.checks[id];return skill('pers')*(X.pers||0)+P.renown*(X.renown||0)+(has('silver')?CAPTIVITY.traits.silver:0)}
  // (won (true), won in part ('part'), lost (false): its outcome; a part's lend and days are done by act)
  outcome(id,won){const X=DIALOGUE.checks[id],o=won==='part'?X.part:won?X.win:X.lose,l=this.o,out={};if(!o)return out;
    if(o.gold)out.gold=Math.min(o.gold,treas(l.fac));if(o.rel)out.rel=[l,o.rel,'what you said to '+pr(l).him];if(o.honor)out.honor=[l.fac,o.honor];return out}
  // (the ways open for an aim, the one his manner suits best first marked: by Insight (rough), or his manner known)
  ways(id){return (DIALOGUE.checks[id].ways||[]).filter(w=>DIALOGUE.ways[w])}
  best(id){const t=this.temper();return this.ways(id).filter(w=>!this.wayWhy(w)).sort((a,b)=>(DIALOGUE.ways[b].temper[t]||0)-(DIALOGUE.ways[a].temper[t]||0))[0]}
  // (his topics: talk (news, other lords, his house), ask (his soldiers, his company), sway (praise or threaten), work (his job, the board's))
  topics(){const l=this.o;return [{id:'talk',label:'Talk with '+pr(l).him},{id:'ask',label:'Ask '+pr(l).him+' for something'},{id:'sway',label:'Sway '+pr(l).him},
    {id:'work',label:'Work',has:!!lordJobHtml(l),note:'What '+pr(l).he+' would have you do'}]}
  replies(){const l=this.o,C=DIALOGUE.checks;
    return [{act:'lr-rumours',arg:l.id,label:'Ask for rumours',short:'rumours',topic:'talk'},{act:'lr-lords',arg:l.id,label:'Ask about other lords',short:'other lords',topic:'talk'},
      // (his house, the rule on: told only to a close friend, world/lineage.js LordHouse#tell)
      ...(DEATH.on?[{act:'lr-house',arg:l.id,label:'Tell me of your house',short:pr(l).his+' house',topic:'talk',why:LordHouse.of(l).tellWhy(l)}]:[]),
      ...this.aims(),
      ...(this.cv?.aim?[]:relReplies(l)),...(this.cv?.aim?[]:Crown.replies(l)),...(this.cv?.aim?[]:Dispatches.replies(l)),...Questbook.replies(l).map(r=>({...r,topic:'work'})),...(this.cv?.aim||hostileTo(l.fac)?[]:QuestTalk.rows(this))]}
  aimLabel(id){return this.fill(DIALOGUE.checks[id].label)}
  // (what you can try to win of him (an aim: praise him, his soldiers, his company, tribute); an aim open (cv.aim), its ways instead)
  aims(){const l=this.o,C=DIALOGUE.checks,cv=this.cv,topicOf=id=>id==='flatter'||id==='threaten'?'sway':'ask';
    if(cv?.aim&&C[cv.aim]){const id=cv.aim,best=this.best(id),hint=insightLv()>=1||this.knowsTemper(),why=this.checkWhy(id);
      return this.ways(id).map(w=>({act:'talk-way_'+w,arg:l.id,label:this.fill(DIALOGUE.ways[w].label),odds:this.odds(id,w),topic:topicOf(id),why:why||this.wayWhy(w),
        note:hint&&w===best?'suits '+pr(l).his+' manner':''}))}
    return ['flatter','favour','threaten','follow'].map(id=>{const why=this.checkWhy(id);if(why===false)return null;const win=Outcome.describe(this.outcome(id,true)),part=Outcome.describe(this.outcome(id,'part')),lose=Outcome.describe(this.outcome(id,false));
      const won=id==='favour'?RELATION.troops+' soldiers':id==='follow'?pr(l).he+' follows you for some days':win;
      return {act:'talk-'+id,arg:l.id,label:this.fill(C[id].label),topic:topicOf(id),short:this.fill(C[id].short||C[id].label),
        note:won+' / in part: '+(id==='favour'?C[id].part.lend+' soldiers':id==='follow'?C[id].part.days+' days':part)+(lose?' / failing: '+lose:''),why:why||(this.ways(id).every(w=>this.wayWhy(w))?this.wayWhy(this.ways(id)[0]):'')}})}
  /* an aim chosen: with more than one way open, its ways to choose from (cv.aim); one way (or a way chosen: way_<w>), tried: your
     words, the roll (the stream talk), his answer by temper (won, in part, lost), what came of it; remembered (once a day each) */
  act(id,cv){const l=this.o;if(id.startsWith('way_'))return this.attempt(cv.aim,id.slice(4),cv);const X=DIALOGUE.checks[id];if(!X||this.checkWhy(id))return;
    const open=this.ways(id).filter(w=>!this.wayWhy(w));if(open.length>1){cv.aim=id;return cv.reshow()}if(!open.length&&this.ways(id).length)return cv.reshow();return this.attempt(id,open[0]||null,cv)}
  attempt(id,w,cv){const l=this.o,X=DIALOGUE.checks[id];cv.aim=null;if(!X||this.checkWhy(id)||w&&this.wayWhy(w))return cv.reshow();const m=TalkMemory.meet(this.key);(m.tried||(m.tried={}))[id]=G.day;
    // (your words: what you ask (none for his regard: the way is the asking), then the way you put it)
    const W0=w&&DIALOGUE.ways[w],me=heroName()||'You';if(!(w&&X.ways.length>1)||X.ask)cv.say(this.fill(X.ask||X.you),false,me);if(w&&X.ways.length>1)cv.say(this.fill(W0.you),false,me);
    const p=this.odds(id,w),r=rngOf('talk').next(),won=r<p?true:r<p+DIALOGUE.part?'part':false,words=won==='part'?X.half:won?X.yes:X.no;
    // (the roll shown as it falls: ui/dice.js)
    Dice.show({p,r,part:DIALOGUE.part,bonus:this.mine(id),label:this.fill(X.label)+(w&&X.ways.length>1?': '+this.fill(W0.label):'')});
    return Dice.after(()=>{train('pers',won?3:1);cv.say(this.fill(words[this.temper()]||words.plain));const o=this.outcome(id,won);
    // (a way's cost whatever comes of it: leaning on him for what is not tribute, his liking)
    if(W0?.cost&&id!=='threaten')o.rel=[l,(o.rel?.[1]||0)+W0.cost,'you leaned on them'];
    if(won&&id==='favour'){const got=lordLend(l,won==='part'?X.part.lend:undefined);cv.say(l.name+' lends you '+got.join(', ')+'.',true)}
    if(won&&id==='follow'){const n=Host.lead(l,won==='part'?X.part.days:undefined);cv.say(l.name+' will follow you for '+n+' days.',true)}// (his place in your host: world/hosts.js)
    if(o.gold)W.treas[l.fac]=Math.max(0,treas(l.fac)-o.gold);Outcome.apply(o,{});const d=Outcome.describe(o);if(d)cv.say('<span class="muted">'+d+'</span>',true);
    if(id==='threaten')m.threat=G.day;else if(!won&&id!=='follow')m.slight=G.day;updateHUD(true);lordMeet(l)})}
  facts(){const l=this.o,f=FACS[l.fac],st=hostileTo(l.fac)?'Your realms are at odds, but '+l.name+' will not draw on a friend.':P.fac===l.fac?'You serve the '+f.n+'.':P.fac?'Your employer is at '+(relOf(P.fac,l.fac).s==='ally'?'alliance':'peace')+' with them.':'They have no quarrel with you.';
    return '<p class="muted">Level '+lordStats(l).lv+', renown '+(l.renown||0)+', Leadership '+Math.round(lordSkill(l,'lead')*PROF.per)+', Tactics '+Math.round(lordSkill(l,'tact')*PROF.per)+', Medicine '+Math.round(lordSkill(l,'med')*PROF.per)+', leads up to '+lcapOf(l)+'.</p><p>'+st+'</p>'}
  // (the page under the replies: his standing toward you and the way to attack him; in his Work, his job; in another topic, none)
  body(talk){const l=this.o,f=FACS[l.fac],free=P.fac===l.fac||l.inside,tp=talk?.cv?.topic;if(tp)return tp==='work'?lordJobHtml(l):'';
    return relHtml(l,!talk?.lords)+(l.inside?'<p class="muted">Holding court in '+l.inside+', with '+l.troops.length+' soldiers quartered alongside the garrison.</p>':'')+
      '<div class="btns">'+(!free&&Campaign.rival(l)?'<button class="btn primary" type="button" data-act="ambition-challenge">Challenge rival company</button>':'')+(free?'':'<button class="btn" type="button" data-act="lord-attack">Attack</button>')+'</div>'+(free?'':'<p class="muted">Attacking makes the '+f.n+' hostile to you for 20 days.</p>')}
}
// Townsfolk share news and let you take the holding's current jobs through their Work topic.
// a townsperson's news: the place itself, a war, a monster abroad, or idle talk
function townGossip(t){
  const opts=[...TOWN_GOSSIP];ensureEcon(t);
  const short=Object.keys(GOODS).filter(g=>itemGood(g)&&marketState(t,g)==='shortage').map(g=>GOODS[g].n.toLowerCase());if(short.length)opts.push('We are short of '+short.slice(0,2).join(' and ')+'. Prices are up.');
  if(foodDays(t)<3)opts.push('There is hardly any bread left. People are leaving.');
  const war=FIDS.flatMap(a=>FIDS.filter(b=>a<b&&atWar(a,b)).map(b=>[a,b]))[0];if(war)opts.push('The '+FACS[war[0]].n+' and the '+FACS[war[1]].n+' are at war. Bad for trade.');
  const myth=mythicNews('was seen');if(myth)opts.push(myth+' Nobody sleeps well.');
  return opts[rint(0,opts.length-1)];
}
class FolkSpeaker extends Speaker{
  get key(){return 'folk:'+(this.t?.name||'')}
  name(){return this.o?.name||'A townsperson'}
  topics(){return this.asked?.work?[{id:'work',label:'Local jobs',has:true}]:[]}
  workOpen(){return this.t&&!this.t.gone&&!this.t.ruined()&&!foeAt(this.t)}
  workOffers(){return this.workOpen()?jobsAt(this.t).slice():[]}
  // (what he can tell, as the talk began: a townsperson's own (world/townfolk.js TownDweller#knows), anyone else news and work)
  knows(){return this.kn??=this.o?.knows?.()||{news:true,work:true}}
  replies(){if(!this.t)return [];const a=this.asked||{},D=DIALOGUE.folk,k=this.knows();
    return [!a.news&&k.news&&{act:'talk-news',arg:'folk',label:D.news},!a.work&&k.work&&{act:'talk-work',arg:'folk',label:D.work},
      // (a job picked: take it, or back to the others; not the list again under it: the owner, 2026-12-05, "If selected quest, then
      // the choice still have quest to select")
      ...(this.selected!=null?[{act:'talk-job-take',arg:this.selected,label:'Accept '+htmlText(this.offers[this.selected].title),primary:true,topic:'work'},
        this.offers.length>1&&{act:'talk-job-back',arg:'work',label:D.others,topic:'work'}]:(this.offers||[]).map((raw,i)=>{const q=Quest.as(raw);return {act:'talk-job-info',arg:i,label:htmlText(q.title),
        note:q.rewardLine(),topic:'work',why:q.state==='locked'?htmlText(q.needs().filter(n=>!n.met).map(n=>n.what).join('; ')):''}}))];
  }
  jobAct(a,arg,cv){if(cv.topic!=='work'||!this.workOpen())return;
    if(a==='talk-job-back'){if(this.selected==null)return;this.selected=null;cv.say(DIALOGUE.folk.others,false,heroName()||'You');cv.say(DIALOGUE.folk.which);return cv.reshow()}
    if(!/^\d+$/.test(String(arg)))return;
    const i=+arg,raw=this.offers?.[i];if(!raw)return;
    if(!jobsAt(this.t).includes(raw)){
      this.offers=this.workOffers();this.selected=null;cv.say('That job is no longer available.');return cv.reshow();
    }
    const q=Quest.as(raw);if(q.state!=='available'){this.selected=null;return cv.reshow()}
    if(a==='talk-job-info'){
      this.selected=i;cv.say(htmlText(q.text||q.title));
      cv.say([q.rewardLine(),htmlText(q.timing()||''),htmlText(q.reportLine()||'')].filter(Boolean).join(' · '),true);
    }else if(this.selected===i){
      const accepted=takeTownJob(this.t,raw);this.offers=this.workOffers();this.selected=null;
      cv.say(accepted?'I’ll let them know you’ve taken the job.':'You can’t take that job right now.');updateHUD(true);
    }
    cv.reshow();
  }
  act(k,cv){const t=this.t,a=this.asked||(this.asked={}),D=DIALOGUE.folk;if(!t||a[k]||!D[k])return;a[k]=true;cv.say(D[k],false,heroName()||'You');
    // (a rumour heard in town; none, gossip not said yet this talk)
    if(k==='news'){let s=rumourSay(rumourSource('estate','folk:'+t.name,t,{from:'a townsperson of '+t.name}));for(let i=0;!s&&i<6;i++){const g=townGossip(t);if(!cv.lines.some(l=>l.html===g))s=g}cv.say(s||D.nothing)}
    if(k==='work'){this.offers=this.workOffers();cv.topic='work';const n=this.offers.length;cv.say(n>1?D.many.replace('{n}',n):n?D.one:D.none)}
    cv.reshow()}
}
/* someone with their piece to say on a page of its own (the owner, 2026-12-04: "Make sure the dialogue is apply every where"): a
   watch's captain stopping you (world/patrols.js), a lord riding up or his marshal's call (world/hosts.js), a temple's priest
   (ui/town.js Temple): w {role (their face's, TALK_PIC and TALK_ART, of o and t), key, name, sub, facts (over their words), replies (the
   page's buttons: {act, arg, label, why, primary}, their own systems' acts)}; their words the talk's lines */
class PieceSpeaker extends Speaker{
  constructor(w){super(w.o??null,w.t);this.w=w}
  get role(){return this.w.role||'folk'}
  fig(){try{return this.w.fig?this.w.fig()||null:super.fig()}catch(e){return null}}// (w.fig: their figure on the map, where the role's is another)
  get key(){return this.w.key||this.role}
  name(){return this.w.name}
  sub(){return this.w.sub||''}
  get factsSaid(){return !!this.w.facts}
  facts(){return this.w.facts||''}
  greet(){return ''}
  replies(){return this.w.replies||[]}
}
/* a building's keeper (data/dialogue.js KEEPERS; the owner, 2026-12-04: "Make sure the dialogue is apply every where, like people in
   building as well", "Shop first, Talk button"): one of the holding's people, their name by its seed, over its place's page (ui/town.js
   keeperHead) with today's greeting and Talk. In the box: their wares (back to the page), their own question (TELL: what the place
   knows), and news and work as any townsperson's */
class KeeperSpeaker extends FolkSpeaker{
  // (their name: the holding's own turn through its race's names, each keeper the next by a step, so no two of one holding share one)
  constructor(place,t){const K=KEEPERS[place],race=t.races?.[0]||'human',N=FOLK_NAMES[race]||FOLK_NAMES.human,h=folkHash(t.name),i=Object.keys(KEEPERS).indexOf(place),st=N.length%7?7:5;
    super({id:'keep:'+t.name+':'+place,name:N[((h>>>16)+i*st)%N.length],v:(folkHash(t.name+'|'+place)>>>8)%4,race,role:K.role,keeper:place},t);this.place=place;this.K=K}
  static portrait(place,t){const keeper=new this(place,t);return keeper.art()||keeper.pic()}
  get role(){return 'keeper'}
  get key(){return 'keeper:'+this.t.name+':'+this.place}
  sub(){return cap1(this.K.n)+' of '+this.t.name}
  greet(again){const L=again&&this.K.again||this.K.say;return this.fill(L[folkHash(this.key+'|'+G.day)%L.length])}
  // (their greeting today, over the place's page: as the box would open with it)
  line(){return this.greet(TalkMemory.mine(this.key))}
  replies(){return [{act:'talk-keeper-wares',arg:this.place,label:this.K.wares,primary:true},!this.asked?.ask&&{act:'talk-ask',arg:'folk',label:this.K.ask},...super.replies()]}
  act(k,cv){if(k!=='ask')return super.act(k,cv);const a=this.asked||(this.asked={});if(a.ask)return;a.ask=true;
    cv.say(this.K.ask,false,heroName()||'You').say(KeeperSpeaker.TELL[this.place]?.(this.t)||'Nothing worth telling.');cv.reshow()}
  static and(a){return a.length>1?a.slice(0,-1).join(', ')+' and '+a[a.length-1]:a.join('')}
  // (what each place knows, said in answer to your question)
  static TELL={
    trade:t=>{ensureEcon(t);const gs=Object.keys(GOODS).filter(itemGood),of=s=>gs.filter(g=>marketState(t,g)===s).slice(0,2).map(g=>GOODS[g].n.toLowerCase()),a=of('shortage'),b=of('surplus');
      return (a.length?'We are short of '+KeeperSpeaker.and(a)+'. Bring some and I pay well.':'Nothing is short just now.')+(b.length?' There is more '+KeeperSpeaker.and(b)+' than anyone wants.':'')},
    smith:t=>{ensureEcon(t);const s=marketState(t,'steel');return s==='shortage'?'Steel is short here, so my prices are up. Bring your own and I ask only for the work.':
      s==='surplus'?'Plenty of good steel this week. A fair time to buy.':'Good metal, fair prices. Bring your own and I ask only for the work.'},
    tavern:t=>{const c=compsHere(t).map(id=>COMPS[id].n);return c.length?KeeperSpeaker.and(c)+(c.length>1?' are':' is')+' by the fire, looking for work.':'Only the usual crowd tonight. A bed is yours, if you want one.'},
    stable:t=>{const s=stableStock(t).map(id=>ITEMS[id]).sort((a,b)=>b.v-a.v)[0];return s?'The '+s.n.toLowerCase()+'. Not cheap, but worth every coin.':'Nothing worth your coin today, I am afraid.'},
    recruit:t=>{const n=Math.floor(t.vol||0);return n?n+' here would take up arms, if the pay is right.':'No one left who would take up arms, not this week.'},
    hall:t=>{const l=lordsInside(t).filter(l=>!l.gone);return l.length?l[0].name+' holds court here today.'+(l.length>1?' '+(l.length-1)+' more with '+pr(l[0]).him+'.':''):'The lord is away. You may wait, or leave word.'},
    tourney:t=>'The town\'s champion. Nobody has beaten '+(folkHash(t.name)%2?'her':'him')+' this season.',
    joust:t=>{const r=Joust.rival(t);return r.name+'. '+['New to the lists, and it shows.','A steady seat, and a steady hand.','Few have kept the saddle against '+(folkHash(t.name+'j')%2?'her':'him')+'.'][Math.min(2,Math.floor(r.skill*3))]},
    prison:t=>{const n=Prisons.of(t.name).length;return n?n+' behind these bars. Some go free, for a price.':'Empty, for once. Keep it that way.'},
    fief:t=>'Food for '+foodDays(t)+' days, prosperity '+Math.round(t.pros)+'%, and '+fiefIncome(t)+' gold a day to your purse.',
    temple:t=>Questbook.offers('temple',Stories.ctx({town:t.name})).length?'A soul of this parish is in need. Ask me of it.':'All is quiet in the parish, the gods be thanked.'
  };
}
// a holding's giver (world/givers.js): who gave you work there, or whom you carry word to; met where they stand on the map
// (world/giverfigure.js: the work they posted, GiverTalk.rows), or from the board (story/questtalk.js: your quests for them are their talk's choices)
class GiverSpeaker extends Speaker{
  get role(){return 'giver'}
  get key(){return 'giver:'+this.o.key}
  name(){return this.o.name}
  sub(){return 'The '+this.o.n+' of '+this.o.town}
  greet(again){const g=DIALOGUE.greet.giver;return this.fill((again?g.again:g.first).replace(/\{trade\}/g,this.o.n).replace(/\{why\}/g,GIVERS[this.o.role]?.why||''))}
  facts(){const r=Givers.regard(this.o);return '<p class="muted">'+htmlText(cap1(this.o.n))+' of '+htmlText(this.o.town)+'. Their regard for you: '+signedNum(r)+'.</p>'}
  replies(){return [...QuestTalk.rows(this),...GiverTalk.rows(this)]}
}
class WorkerSpeaker extends Speaker{
  get role(){return 'worker'}
  get key(){return 'worker:'+this.o.id}
  name(){return cap1(an(this.o.job))+' of '+this.t.name}
  sub(){return this.t.owner?'Subject of the '+FACS[this.t.owner].n:''}
}
/* a band of a holding's hunters met on the map (world/hunters.js HunterBand): their first man speaks, what they are about; where the
   game is (the nearest wild herd to you and which way), and news and the holding's work as any townsperson's */
class HunterSpeaker extends FolkSpeaker{
  get role(){return 'hunter'}
  get key(){return 'hunter:'+this.o.id}
  name(){return this.o.men[0].name}
  sub(){return (this.o.men.length>1?'Hunters':'A hunter')+' of '+this.o.home}
  who(){return this.o.men[0]}
  greet(){return this.fill(DIALOGUE.hunter.greet.replace('{doing}',this.o.doing()))}
  replies(){return [!this.asked?.game&&{act:'talk-game',arg:'folk',label:DIALOGUE.hunter.ask},...super.replies()]}
  act(k,cv){if(k!=='game')return super.act(k,cv);const a=this.asked||(this.asked={}),D=DIALOGUE.hunter,h=this.herd();if(a.game)return;a.game=true;
    cv.say(D.ask,false,heroName()||'You').say(h?D.game.replace('{herd}',cap1(CRITTERS[h.id].n.toLowerCase())).replace('{dir}',compass(h.x-P.x,h.y-P.y)):D.none);cv.reshow()}
  // (the nearest wild herd within HUNTERS.range of you; null: none)
  herd(){let b=null,bd=HUNTERS.range;for(const c of W.critters){if(!(c.n>0)||c.gone||!CRITTERS[c.id]||CRITTERS[c.id].live)continue;const d=Math.hypot(c.x-P.x,c.y-P.y);if(d<bd){bd=d;b=c}}return b}
}
class CompanionSpeaker extends Speaker{
  get role(){return 'companion'}
  get key(){return 'comp:'+this.o}
  get c(){return compInit(this.o)}
  get D(){return DIALOGUE.comps[this.o]||{}}
  name(){return COMPS[this.o].n}
  sub(){const a=this.c.ap;return 'Companion, <span title="Approval '+a+' (from −10 to 10)">'+apName(a)+'</span>'}
  greet(){const g=this.D.greet;return g?g[apName(this.c.ap).toLowerCase()]||'':''}
  // (what they think: of the last deed they cared about, liked or not; none, by how they feel)
  thinks(){const d=this.c.deed,F=DIALOGUE.feel;return (d&&F[d[0]]?.[d[1]>0?'good':'bad'])||F.none[apName(this.c.ap).toLowerCase()]}
  wishWhy(){const D=this.D,c=this.c;if(!D.wish)return false;if(c.wish)return c.wish==='asked'&&P.quests.some(q=>q.wish===this.o)?'You are helping already':false;return ''}
  replies(){const id=this.o,w=this.wishWhy();return [{act:'talk-about',arg:id,label:'Tell me about yourself'},{act:'talk-think',arg:id,label:'How do you think we are doing?'},
    w!==false&&{act:'talk-wish',arg:id,label:'Is there anything you want?',why:w},...Questbook.compReplies(id)]}
  act(k,cv){const D=this.D,c=this.c;
    if(k==='about'){cv.say('Tell me about yourself.',false,heroName()||'You').say(D.about||'There is not much to tell.')}
    if(k==='think'){cv.say('How do you think we are doing?',false,heroName()||'You').say(this.thinks())}
    if(k==='wish'&&this.wishWhy()===''){cv.say('Is there anything you want?',false,heroName()||'You');
      if(c.ap<DIALOGUE.trust)cv.say('Ask me again when I know you better.');
      else{const q=this.wishQuest();if(q){c.wish='asked';cv.say(D.wish.ask).say('<span class="muted">New quest: '+q.title+'.</span>',true)}else cv.say('Not now. Ask me another time.')}}
    this.show(cv)}
  // (their quest: its place by its kind (a hideout near their home, the hungriest holding near you, the farthest one), its spec)
  wishQuest(){const W0=this.D.wish,home=townBy(COMPS[this.o].town)||Spatial.nearestHolding(P.x,P.y),s={...W0.spec};
    if(W0.kind==='lair')s.near=home;
    if(W0.kind==='deliver'){const t=TOWNS.filter(t=>!foeAt(t)).sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y)).slice(0,5).sort((a,b)=>a.pros-b.pros)[0];if(!t)return null;s.to={town:t.name};s.text='Bring grain and cloth to the hungry of '+t.name+', with Elske.'}
    if(W0.kind==='visit'){const t=TOWNS.slice().sort((a,b)=>Math.hypot(b.x-P.x,b.y-P.y)-Math.hypot(a.x-P.x,a.y-P.y))[0];if(!t)return null;s.to={town:t.name};s.text='Take '+COMPS[this.o].short+' to '+t.name+', the farthest holding there is.'}
    const q=Quest.make(W0.kind,home,null,s);if(!q)return null;q.wish=this.o;return q.accept()?q:null}
  show(cv){cv.show({close:['talk-back',null,'Back to the army']})}
}
// your captor (phase 4; world/captivity.js Captivity.open): their chief, the lord himself, the realm's captain or the broker; the
// page's choices its replies (Captivity.replies)
class CaptorSpeaker extends Speaker{
  get role(){return 'captor'}
  get key(){return 'captor:'+(this.o.id??this.o.town??this.o.fac??this.o.k)}
  get lord(){return Captivity.lord(this.o)}
  who(){return this.lord}
  name(){const c=this.o;return this.lord?.name||(c.k==='broker'?cap1(c.name):c.k==='band'?'Their chief':'Their captain')}
  sub(){const c=this.o;return c.k==='broker'?'Holds you, bought from your captors':'Holds you: '+c.name}
  pic(){return this.lord?TALK_PIC.lord(this.lord):TALK_PIC.captor(this.o)}
  fig(){return null}
  art(){return Busts.on()?'':this.lord?TALK_ART.lord(this.lord):TALK_ART.captor(this.o)}
  // (what holds you, said over their words in the dialogue box: not a card to open)
  get factsSaid(){return true}
  greet(){return this.fill(DIALOGUE.captor[this.o.took?'robbed':this.o.k]||'')}
  facts(){return Captivity.facts(this.o)}
  replies(){return Captivity.replies(this.o)}
}
// in their cage: the guard at its door (world/captivity.js cell)
class GaolerSpeaker extends CaptorSpeaker{
  get key(){return 'gaoler:'+(this.o.id??this.o.town??this.o.fac??this.o.k)}
  who(){return null}
  name(){return 'Your guard'}
  sub(){return 'Holds you for '+this.o.name}
  pic(){return TALK_PIC.captor(this.o)}
  art(){return Busts.on()?'':TALK_ART.captor(this.o)}
  greet(){return this.fill(DIALOGUE.captor.guard)}
  facts(){return Captivity.cellFacts(this.o)}
  topics(){return [{id:'break',label:'Try to break out'}]}
  replies(){return Captivity.cellReplies(this.o)}
}
// let go: who held you, sending you off; out on your own (o.out), you
class FreedSpeaker extends CaptorSpeaker{
  get key(){return 'freed'}
  name(){return this.o.out?heroName()||'You':super.name()}
  sub(){return 'Free, near '+this.o.near}
  pic(){return this.o.out?portrait('hero',true):super.pic()}
  art(){return this.o.out?'':super.art()}
  greet(){return this.o.out?'':this.fill(DIALOGUE.captor.free)}
  facts(){return '<p>'+this.o.say+'</p>'}
  replies(){return []}
}
class Conversation{
  // (a new talk: its greeting first, by what they remember of you, and what else they remember (remarks); then they remember you)
  constructor(sp){this.sp=sp;sp.cv=this;this.lines=[];const g=sp.greet(TalkMemory.mine(sp.key));if(g)this.say(g);for(const r of sp.remarks?.()||[])this.say(r);TalkMemory.meet(sp.key)}
  // (a line: quoted, the speaker's; told (who null), as it is)
  say(html,told=false,who=null){if(html)this.lines.push({who:told?null:who||this.sp.name(),you:!!who,html});return this}
  // the page's parts: head (face, name, standing), what was said, the replies (numbered), the speaker's own blocks
  head(){return Conversation.headOf({pic:this.sp.pic(),name:this.sp.name(),sub:this.sp.sub()})}
  // (a speaker's head: face, name and standing; a story's page with someone speaking draws one too: story/choice.js ChoicePage)
  static headOf(w){return '<div class="talk-head">'+(w.pic?'<img class="talk-pic" src="'+w.pic+'" alt="">':'')+'<div class="talk-who"><h2>'+htmlText(w.name)+'</h2>'+(w.sub?'<span class="muted">'+w.sub+'</span>':'')+'</div></div>'}
  said(){return this.lines.length?'<div class="talk-lines">'+this.lines.slice(-TALK.lines).map(Conversation.line).join('')+'</div>':''}
  static line(l){return l.who?'<p class="talk-line'+(l.you?' you':'')+'"><b>'+htmlText(l.who)+'</b> &ldquo;'+l.html+'&rdquo;</p>':'<div class="talk-told">'+l.html+'</div>'}
  /* what the dialogue box shows of it (ui/dialoguebox.js DialogueBox.show): the speaker (their painting, else TALK_PIC's), the last
     TALK.lines said (those before the last exchange old: the Log's), the replies, the page's own blocks (o.body), its bar */
  view(o){const sp=this.sp,n=this.lines.length;if(n>(this.seen||0)){this.from=this.seen||0;this.seen=n}const from=this.from||0,k=Math.max(0,n-TALK.lines),art=sp.art();
    return {key:this,head:{pic:art||sp.pic(),art:!!art,name:sp.name(),sub:sp.sub(),tag:sp.tag()},lines:this.lines.slice(k).map((l,i)=>({html:Conversation.line(l),old:k+i<from,you:!!l.you})),
      lead:sp.factsSaid?'<div class="tbx-facts">'+sp.facts()+'</div>':'',info:sp.factsSaid?'':sp.facts(),body:o.body??'',under:!!this.topic,rows:this.answers(sp.replies()),back:this.backTo()||o.back||null,close:o.close}}
  /* the replies shown: an open topic's (its bar's Back to the rest: show), else those of no topic and one button for each
     topic; numbered, as keys; those that cannot be chosen now folded into one line under them, each with why. A reply's odds
     (odds: a chance) a small chip by its label, read by Insight */
  answers(rs){rs=rs.filter(Boolean);const T=this.sp.topics(),tp=T.find(x=>x.id===this.topic),ofT=r=>T.some(x=>x.id===r.topic);
    let shown=tp?rs.filter(r=>r.topic===tp.id):rs.filter(r=>!ofT(r));
    // (a quest's (first: story/questtalk.js) before the topics)
    if(!tp)shown=[...shown.filter(r=>r.first),...T.map(x=>{const of=rs.filter(r=>r.topic===x.id),free=of.filter(r=>!r.why);if(!of.length&&!x.has)return null;
      return {act:'talk-topic',arg:x.id,label:x.label,note:x.note||free.map(r=>r.short||r.label).join(', '),why:free.length||x.has?'':of.map(r=>r.why)[0]}}).filter(Boolean),...shown.filter(r=>!r.first)];
    const can=shown.filter(r=>!r.why),cant=shown.filter(r=>r.why);
    const btn=(r,i)=>'<button class="btn talk-r'+(r.primary?' primary':'')+(r.back?' talk-back':'')+'" type="button" data-act="'+r.act+'"'+(r.arg!=null?' data-arg="'+r.arg+'"':'')+(i<9?' data-key="'+(i+1)+'"':'')+'>'+
      (i<9?'<b class="talk-k">'+(i+1)+'</b>':'')+'<span class="talk-l">'+r.label+(r.odds!=null?Conversation.odds(r.odds):'')+'</span>'+(r.note?'<small class="talk-out">'+r.note+'</small>':'')+'</button>';
    return (tp?'<div class="lab talk-topic">'+tp.label+(this.aim&&this.sp.aimLabel?', '+this.sp.aimLabel(this.aim):'')+'</div>':'')+(can.length?'<div class="btns talk-replies">'+can.map(btn).join('')+'</div>':'')+
      (cant.length?'<p class="talk-not">Not now: '+cant.map(r=>'<span>'+r.label+' <i>('+r.why+')</i></span>').join(', ')+'</p>':'')}
  // (a chance, as Insight reads it: ? (none), likely or a long chance (rough), its number (sharp))
  static odds(p){const l=insightLv(),w=['odds?',p>=.5?'likely':'a long chance',Math.round(p*100)+'%'][l];
    return '<span class="talk-odds'+(l?(p>=.5?' good':' bad'):'')+'" title="'+(l===2?'Your odds':'Scouting '+(l?INSIGHT.exact:INSIGHT.rough)+' to know your odds better')+'">'+w+'</span>'}
  html(o={}){return '<div class="talk">'+(o.head===false?'':this.head())+this.sp.facts()+this.said()+this.answers(this.sp.replies())+(o.body??'')+'</div>'}
  // shown: in the dialog, or in a holding's rail ({rail: [from, tab, key]}); close (and back) its bottom bar's
  show(o){Conversation.now=this;this.last=o;if(o.rail){const [from,tab,k]=o.rail;estateRail(from,tab,{title:this.sp.name(),sub:this.sp.sub(),body:this.html({...o,head:false}),back:this.backTo()||o.back,close:o.close},k);return}
    if(DialogueBox.on())return DialogueBox.show(this.view(o));showPanel(this.html(o)+nav(this.backTo()||o.back||null,o.close))}
  // (its bar's Back: an aim's ways back to its topic, a topic back to the rest; none: the page's own)
  backTo(){return this.aim?['talk-topic',this.topic,'Back']:this.topic?['talk-topic','','Back']:null}
  // (drawn again as it stands: its own way (again: a lord's audience), else as last shown)
  reshow(){if(this.again)return this.again();if(this.last)this.show(this.last)}
  // (a talk open on the map: the world waits till you leave it, as with a lord (main.js stepSimulation; the owner, 2026-12-05:
  // "Talking to anyone will pause the game (like lord interaction)"))
  static pauses(){return G.mode==='world'&&!ov.hidden&&(DialogueBox.shown()||!!Conversation.now&&G.modal)}
  // a number key: that reply, on the conversation shown (input.js)
  static key(k){if(ov.hidden)return false;const b=panel.querySelector('.talk-replies [data-key="'+k+'"]');if(!b||b.disabled)return false;act(b.dataset.act,b.dataset.arg);return true}
  static save(){return TalkMemory.save()}
}
const TALK={lines:6};
onWorld(()=>{TalkMemory.all={};Conversation.now=null});
// the talks' own actions: a companion's, opened from the Army (talk-comp) and closed back to it (talk-back); a lord's check or a
// companion's topic, on the talk shown with them (their Speaker's act)
onAct('talk-',(a,arg)=>{
  if(a==='talk-topic'){const cv=Conversation.now;if(!cv||ov.hidden)return;cv.topic=arg||null;cv.aim=null;cv.reshow();return}
  if(a==='talk-comp'){if(!P.comps[arg]||P.comps[arg].jail||!['char','dialog'].includes(G.mode))return;G.mode='dialog';const sp=new CompanionSpeaker(arg);sp.show(new Conversation(sp));return}
  if(a==='talk-back'){hidePanel();G.mode='world';openChar();return}
  if(a==='talk-keeper'){const t=G.town?.ref;if(!t||!KEEPERS[arg]||G.town.tab!==arg)return;G.mode='dialog';new Conversation(new KeeperSpeaker(arg,t)).show({close:['talk-keeper-wares',arg,'Back to the '+(PLACES[arg].short||PLACES[arg].n).toLowerCase()]});return}
  const cv=Conversation.now,sp=cv?.sp;
  // (a keeper's: their wares back to the page; their question, news and work as anyone's)
  if(sp instanceof KeeperSpeaker){if(!G.town||G.mode!=='dialog')return;if(a==='talk-keeper-wares'){Conversation.now=null;renderTown();return}
    if(/^talk-job-(info|take|back)$/.test(a))return sp.jobAct(a,arg,cv);if(arg==='folk')sp.act(a.slice(5),cv);return}
  if(sp instanceof CompanionSpeaker){if(sp.o===arg&&P.comps[arg])sp.act(a.slice(5),cv);return}
  if(sp instanceof FolkSpeaker){if(ov.hidden||!G.modal||G.mode!=='world')return;
    if(a==='talk-folk-leave'&&G.mode==='world'){Conversation.now=null;hidePanel();return}
    if(/^talk-job-(info|take|back)$/.test(a))return sp.jobAct(a,arg,cv);
    if(arg==='folk')sp.act(a.slice(5),cv);return}
  if(!(sp instanceof LordSpeaker)||String(sp.o.id)!==String(arg)||G.enc?.kind!=='lord'||G.enc.ref!==sp.o||sp.o.dead)return;sp.act(a.slice(5),cv)});
// banter: an hour on the road (not in a holding, nor held), once a day at most, two companions of yours speak (DIALOGUE.banter)
const Banter={hour(){const m=TalkMemory.of('banter'),here=compsInBand();if(m.day===G.day||here.length<2||P.stay||G.town||Captivity.held||G.mode!=='world')return;
    const R=rngOf('talk');if(!R.chance(DIALOGUE.banterDay/12))return;const ok=DIALOGUE.banter.filter(b=>here.includes(b.a)&&here.includes(b.b));if(!ok.length)return;
    const b=R.pick(ok);m.day=G.day;log(COMPS[b.a].short+': “'+b.lines[0]+'” '+COMPS[b.b].short+': “'+b.lines[1]+'”','','band')}};
Systems.add({name:'banter',order:{hour:170},hour:()=>Banter.hour()});
Saves.add({key:'talk',order:340,defaults:null,save:()=>TalkMemory.save(),load:v=>TalkMemory.load(v)});
