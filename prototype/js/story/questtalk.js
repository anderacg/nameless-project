'use strict';
/* ---------- quests told in a talk (doc/QUESTS_DESIGN.md §14; the owner, 2026-12-04: "Make quests able to integrated with dialogue
   like some quest has to deliver a message to someone, or have to talk to submit quest") ----------
   A quest of yours adds choices to the talk of whoever it concerns, before the rest (rows(sp)):
   - turning it in is a talk with whom it is reported to: a holding's job with its giver there (to: their own giver; a courier's
     letter, the steward, else the reeve; else whoever keeps the board), opened from the notice board's Report or Hand over
     (qtalk-talk); a lord's job with the lord, in his talk (qtalk-lord). Your line, its pay (the quest's own: turnIn, pay; the reward's
     window over the talk), their thanks (QUEST_TALK, data/dialogue.js);
   - a quest's own (talkRows(sp)): a message's Give word (world/quests.js MessageQuest), to a giver met at their board (talkAt) or
     a lord wherever you meet him.
   A talk from the board closes back to it (qtalk-done). ---------- */
const QuestTalk={
  // (whom at the holding t quest q is reported to)
  // (one who is there: not its captain slain or driven off, world/giverfigure.js away)
  to(q,t){
    const gs=Givers.of(t).filter(g=>!GiverFigure.away(t,g)),g=q.person,own=g&&g.town===t.name&&gs.find(x=>x.key===g.key);
    if(own)return own;
    const by=q.type==='courier'?['steward','reeve']:['steward','reeve','captain'];
    return by.map(r=>gs.find(x=>x.role===r)).find(Boolean)||gs[0]||null;
  },
  // (your quests' choices in the talk of sp: each quest's own, then those ready to report to them)
  rows(sp){
    const out=[],t=sp.t;
    for(const q0 of P.quests){
      const q=Quest.as(q0);
      out.push(...(q.talkRows?.(sp)||[]));
      if(!q.ready())continue;
      if(sp instanceof LordSpeaker&&q.lord&&q.giver===sp.o.name)out.push(this.row(q,'qtalk-lord'));
      else if(sp instanceof GiverSpeaker&&t&&q.reportableAt(t)&&this.to(q,t)?.key===sp.o.key)out.push(this.row(q,'qtalk-hand'));
    }
    return out;
  },
  row(q,act){
    return {act,arg:q.id,label:(q.handsOver?'Hand over: ':'Report: ')+htmlText(q.title),note:q.earned()?q.earned()+' gold':'',primary:true,first:true};
  },
  // from the notice board at t: a talk with whom q is for (a message) or reported to; they ask what you bring
  open(q,t){
    const g=q.talkAt?.(t)||this.to(q,t);
    if(!g)return false;
    const cv=new Conversation(new GiverSpeaker(g,t));
    if(q.ready())cv.say(QUEST_TALK.ask);
    G.mode='dialog';
    cv.show({close:['qtalk-done',null,'Back to the board']});
    return true;
  },
  // (your line and theirs for q: an answer brought home, a letter, goods handed over, a deed reported)
  words(q){
    const own=q.talkWords?.();if(own)return own;
    const Q=QUEST_TALK,L=q.type==='courier'&&q.carried(),k=q.answer?'back':L?'letter':q.handsOver?'hand':'report';
    const f=s=>s.replace(/\{title\}/g,htmlText(q.title)).replace(/\{from\}/g,htmlText(q.from?q.from().split(',')[0]:q.giver)).replace(/\{to\}/g,htmlText((q.toName||'').split(',')[0])).replace(/\{answer\}/g,q.answer||'');
    return {you:f(Q[k].you),they:k==='letter'?Q.letter[L.seal?'sealed':'broken']:f(Q[k].they[q.id%Q[k].they.length])};
  },
  // reported in the talk cv: your line, the pay (at the holding t, or where a lord pays: lordPayAt), theirs
  hand(q,cv,t){
    const w=this.words(q);
    if(t?!(q.reportableAt(t)&&q.ready()):!q.done)return;
    cv.say(w.you,false,heroName()||'You');
    if(t){if(q.done&&!q.handsOver)q.pay(t.name);else q.turnIn(t)}
    else q.pay(lordPayAt(q.giverLord())?.name);
    cv.say(w.they);
  },
};
onAct('qtalk-',(a,arg)=>{
  const cv=Conversation.now,t=G.town?.ref||(cv?.sp instanceof GiverSpeaker?cv.sp.t:null),q=questBy(+arg),Q=q&&Quest.as(q);// (met where they stand: their holding)
  if(a==='qtalk-talk'){if(Q&&t)QuestTalk.open(Q,t);return}
  if(a==='qtalk-done'){Conversation.now=null;G.mode='town';updateHUD(true);if(G.town)renderTown();else toWorld();return}
  if(!Q||!cv||ov.hidden)return;
  if(a==='qtalk-word'){if(!Q.said&&cv.sp.key===Q.toKey){Q.give(cv);updateHUD(true)}}
  else if(a==='qtalk-hand'){if(t&&cv.sp instanceof GiverSpeaker){QuestTalk.hand(Q,cv,t);updateHUD(true)}}
  else if(a==='qtalk-lord'){if(cv.sp instanceof LordSpeaker&&Q.lord&&Q.giver===cv.sp.o.name){QuestTalk.hand(Q,cv,null);updateHUD(true)}}
  cv.reshow();
});
