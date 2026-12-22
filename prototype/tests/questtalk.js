'use strict';
// Quests told in a talk (story/questtalk.js, world/quests.js MessageQuest; the owner, 2026-12-04: "Make quests able to integrated
// with dialogue like some quest has to deliver a message to someone, or have to talk to submit quest"): word carried to a giver at
// another holding, given in a talk with them (their first choice); its answer brought home and reported in a talk with the sender;
// a job's Report at the notice board a talk with its giver, a courier's letter handed to the steward in one; a lord's job reported
// in his talk, its first choice; word carried to a lord, given in his.
Kit.suite(({ok,info})=>{
 T.GIVER_FIG.on=false;// (the board's own Accept and Report, as when no giver stands out (a foe's or besieged holding): the givers where they stand, tests/giverfigure.js)
 const t=T,P=t.P,G=t.G,W=t.W,q=Kit.q,qa=Kit.qa;Kit.begin('soldier',1);Kit.world();Kit.clear();t.GUIDE.on=false;t.TalkMemory.all={};P.quests=[];P.gold=0;
 const rows=()=>qa('#panel .talk-replies [data-key]'),said=()=>qa('#panel .talk-lines>*').map(e=>e.textContent).join(' | '),you=()=>t.heroName()||'You';
 // (a message from home's giver to a giver elsewhere; the stream's draw retried till it is one)
 const home=t.TOWNS.find(x=>!x.gone&&x.owner&&!t.hostileTo(x.owner)&&t.Givers.for(x,'message'));
 let m=null;for(let k=0;k<30&&!(m&&m.toKey.startsWith('giver:'));k++)m=t.makeQuest('message',home);
 if(!m||!m.toKey.startsWith('giver:')){info('no message from '+home?.name+': not tried');ok(true,'skipped');return}
 const M=t.Quest.as(m),to=t.townBy(m.to),g=t.Givers.byKey(m.toKey.slice(6)),from=M.person;
 ok(/^Word for /.test(m.title)&&m.words&&/Give it to them yourself/.test(m.text)&&t.MESSAGE_JOB.words[from.role].some(w=>w.replace(/\{town\}/g,home.name)===m.words)&&to&&to!==home&&g,'a message: '+from.name+' of '+home.name+' sends word to '+m.toName+': “'+m.words+'”');
 m.back=true;ok(t.acceptQuest(m)&&M.state==='active'&&!M.ready()&&M.goal()?.name===to.name,'taken: it points you to '+to.name);
 // ---- given in a talk at its holding's board
 t.heroAtGate(to);t.enterTown(to);
 const sp=q('.qw-later [data-act="qtalk-talk"]');ok(G.town.tab==='jobs'&&sp&&sp.textContent==='Speak with '+g.name,'at '+to.name+': you come in at the notice board, "Speak with '+g.name+'"');
 sp.click();ok(t.DialogueBox.shown()&&q('.talk-head h2').textContent===g.name&&q('#panel [data-key="1"]')?.dataset.act==='qtalk-word','a talk with '+g.name+' ('+q('.tbx-sub')?.textContent+'): giving word their first choice');
 t.Conversation.key('1');const ln=said();
 ok(ln.includes('Word from '+from.name)&&ln.includes(m.words)&&new RegExp('Take this back to '+from.name).test(ln)&&M.done&&M.ready()&&!q('#panel [data-act="qtalk-word"]'),'given: your words, theirs, and their answer to take home ("'+m.answer+'")');
 t.act('qtalk-done');ok(G.mode==='town'&&!t.DialogueBox.shown()&&!q('.qw-later [data-act="qtalk-talk"]'),'Back: to the board, nothing more to give here');t.act('leave');
 // ---- its answer reported in a talk with the sender
 const g0=P.gold;t.heroAtGate(home);t.enterTown(home);
 const rb=q('.qw-ready [data-act="qtalk-talk"]');ok(G.town.tab==='jobs'&&rb&&rb.textContent==='Report','home: Report at the board');
 rb.click();ok(t.DialogueBox.shown()&&q('.talk-head h2').textContent===from.name&&/You are back/.test(said())&&q('#panel [data-key="1"]')?.dataset.act==='qtalk-hand','a talk with '+from.name+', who asks; your report their first choice');
 t.Conversation.key('1');
 ok(!P.quests.length&&P.gold>g0&&said().includes(m.toName.split(',')[0]+' sends answer')&&said().includes(m.answer)&&t.QuestReward.open(),'reported: the answer told, paid ('+(P.gold-g0)+' gold), the reward over the talk');
 t.QuestReward.close();t.act('qtalk-done');t.act('leave');
 // ---- word paid as it is given (none to bring back)
 let m2=null;for(let k=0;k<30&&!(m2&&m2.toKey.startsWith('giver:'));k++)m2=t.makeQuest('message',home);
 if(m2&&m2.toKey.startsWith('giver:')){m2.back=false;t.acceptQuest(m2);const d2=t.townBy(m2.to),g2=P.gold;t.heroAtGate(d2);t.enterTown(d2);t.act('qtalk-talk',String(m2.id));t.Conversation.key('1');
  ok(!P.quests.length&&P.gold>g2&&!said().includes('Take this back'),'none to bring back: paid as it is given');t.QuestReward.close();t.act('qtalk-done');t.act('leave')}
 // ---- a job's Report: a talk with its giver
 P.quests=[];const jobs=t.jobsAt(home),jb=jobs.find(x=>{const Q=t.Quest.as(x);return Q.state==='available'&&!Q.handsOver&&x.type!=='message'&&Q.person});
 if(jb&&t.acceptQuest(jb)){jb.done=true;const g3=P.gold;t.heroAtGate(home);t.enterTown(home);t.act('qtalk-talk',String(jb.id));
  ok(q('.talk-head h2').textContent===t.Quest.as(jb).person.name&&q('#panel [data-key="1"]')?.textContent.includes('Report: '+jb.title),'a job ('+jb.type+'): Report opens a talk with '+t.Quest.as(jb).person.name+', its giver');
  t.Conversation.key('1');ok(!P.quests.length&&P.gold>g3&&said().includes('It is done: '+jb.title),'reported in it: your words, the pay, their thanks');t.QuestReward.close();t.act('qtalk-done');t.act('leave')}
 else info('no job to report at '+home.name);
 // ---- a courier's letter handed to the steward
 const sh=t.TOWNS.find(x=>!x.gone&&x.owner&&!t.hostileTo(x.owner)&&t.Givers.of(x).some(g=>g.role==='steward'));let c=null;for(let k=0;k<10&&!c;k++)c=t.makeQuest('courier',sh);
 if(c&&t.acceptQuest(c)){const d=t.townBy(c.to),st=t.QuestTalk.to(t.Quest.as(c),d),g4=P.gold;t.heroAtGate(d);t.enterTown(d);t.act('qtalk-talk',String(c.id));
  ok(q('.talk-head h2').textContent===st.name&&q('#panel [data-key="1"]')?.textContent.includes('Hand over: '+c.title),'a letter: handed over in a talk with '+st.name+', the '+st.n+' of '+d.name);
  t.Conversation.key('1');ok(!P.quests.length&&P.gold>g4&&/The seal is whole/.test(said()),'its seal whole: paid in full');t.QuestReward.close();t.act('qtalk-done');t.act('leave')}
 else info('no courier from '+sh?.name);
 // ---- a lord's job, reported in his talk: its first choice
 const lord=W.lords.find(l=>!l.dead&&!t.hostileTo(l.fac));Object.assign(lord,{x:P.x+3,y:P.y,inside:null,cool:0});
 const seat=t.Spatial.nearest(t.fiefsOf(lord.fac),lord.x,lord.y)||home,far=W.lords.find(l=>l!==lord&&!l.dead&&!t.hostileTo(l.fac)&&!t.atWar(l.fac,lord.fac));if(far)Object.assign(far,{x:seat.x+30*t.TILE,y:seat.y,inside:null});
 let lq=null;for(let k=0;k<30&&!lq;k++)lq=t.makeQuest('message',seat,lord);
 ok(!lq||lq.toKey.startsWith('lord:')&&lq.toName!==lord.name,'a lord sends word to another lord'+(lq?': '+lq.toName:''));
 if(lq&&t.acceptQuest(lq)){lq.done=true;lq.said=true;lq.answer='Tell them we are ready.';const h0=t.honorWith(lord.fac);t.lordMeet(lord);
  const r1=q('#panel [data-key="1"]');ok(r1&&r1.dataset.act==='qtalk-lord'&&/Report: /.test(r1.textContent),'his job done: reporting it his talk\'s first choice, before his topics');
  t.Conversation.key('1');ok(!P.quests.length&&t.honorWith(lord.fac)>h0&&said().includes('Tell them we are ready.'),'reported to him: the answer told, his honour paid');t.QuestReward.close();t.act('lord-leave')}
 else info('no message from '+lord.name);
 // ---- word for a lord, given in his talk
 const l2=W.lords.find(l=>l!==lord&&!l.dead&&!t.hostileTo(l.fac));Object.assign(l2,{x:P.x+3,y:P.y,inside:null,cool:0});
 let m3=null;for(let k=0;k<30&&!m3;k++){const x=t.makeQuest('message',home);if(x&&x.toKey.startsWith('giver:'))m3=x}
 if(m3){Object.assign(m3,{toKey:'lord:'+l2.id,toName:l2.name,back:false});delete m3.to;t.acceptQuest(m3);const g5=P.gold;
  ok(t.Quest.as(m3).goal()?.name===l2.name,'word for a lord: it points you to him');
  t.lordMeet(l2);const r=q('#panel [data-key="1"]');ok(r&&r.dataset.act==='qtalk-word','met: giving it his talk\'s first choice');
  t.Conversation.key('1');ok(!P.quests.length&&P.gold>g5&&said().includes(m3.words),'given to him: paid');t.QuestReward.close();t.act('lord-leave')}
 // ---- kept in a save; over when the one it is for is
 let m4=null;for(let k=0;k<30&&!(m4&&m4.toKey.startsWith('giver:'));k++)m4=t.makeQuest('message',home);
 if(m4){t.acceptQuest(m4);t.saveGame();P.quests=[];t.act('load');const r=P.quests.find(x=>x.type==='message');
  ok(r&&r.toKey===m4.toKey&&r.words===m4.words&&r.said===false&&t.Quest.as(r).talkAt(t.townBy(r.to))?.key===m4.toKey.slice(6),'saved and loaded: who it is for and what it says');
  const d=t.townBy(r.to);d.gone=true;try{t.questDay();ok(!P.quests.length,'their holding gone: the job over')}finally{d.gone=false}}
 ok(t.NOTICE.kinds.message&&t.GIVERS.reeve.jobs.includes('message')&&t.GIVERS.steward.jobs.includes('message'),'offered on the boards: '+t.NOTICE.kinds.message);
});
