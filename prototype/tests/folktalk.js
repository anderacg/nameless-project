'use strict';
// The living folk talk as anyone does (the owner, 2026-12-04: "all living like town folks should interact the same as NPC, bring
// dialogue system. If some busy and not bring the dialogue, just add a text callout above their head like they saying and ensure
// player cannot spam clicking with them"): a word over someone's head (ui/speech.js Speech), said once and nothing more a while;
// a townsperson busy (a child at play, a smith at his post) or far calls out, near and free talks; hunters talk (where the game is),
// stalking they hush you; refugees and caravans in the dialogue box; a camp's person talks, his place there his reply, at a chore
// he calls out.
Kit.suite(({ok})=>{
 const t=T,G=t.G,W=t.W,P=t.P,C=t.Speech,cam=()=>({x:Math.floor(P.x-t.VW/2),y:Math.floor(P.y-t.VH/2)});
 Kit.begin('soldier',1);Kit.clear();Kit.world();
 const drawn=()=>{let bad='';try{t.ctx.save();C.draw(cam())}catch(x){bad=x.message}finally{t.ctx.restore()}return bad};
 const free=()=>{G.mode='world';G.modal=false;t.Conversation.now=null;t.hidePanel();C.list.clear()};
 // ---- a word over someone's head: said, then none from them while it shows and a moment after
 {const o={x:P.x+4,y:P.y,inView:()=>true};free();
  ok(C.say(o,'Good day to you.')&&C.said(o)==='Good day to you.'&&C.busy(o),'a word over their head');
  ok(!C.say(o,'Again!')&&C.said(o)==='Good day to you.','said again at once: nothing more from them');
  const e=C.list.get(o);e.t-=60;e.end-=60;ok(!C.busy(o)&&C.said(o)==null&&C.say(o,'Again!'),'a while after: they speak again');
  const c=C.pic('A longer line to see that it breaks into rows over the head.'),c2=C.pic('Short');ok(c.width>0&&c.height>c2.height,'its picture: a long line in rows, taller than a short one');
  free()}
 // ---- a townsperson: busy or far, a word over his head; near and free, a talk
 {const town=t.TOWNS.find(x=>!x.gone&&t.TownFolk.count(x)>2&&!t.hostileTo(x.owner)),TF=t.TownFolk,Cf=TF.of.get(town)||TF.make(town),p=Cf.ppl[0];
  ok(!!p,'a townsperson of '+(town&&town.name));
  if(p){const old={x:p.x,y:p.y,hid:p.hid,child:p.child,hurry:p.hurry,post:p.post,mode:p.mode};
   try{Kit.goTo(town.x,town.y+30);Object.assign(p,{x:P.x+3,y:P.y,hid:false,hurry:false,post:null,mode:'noon'});free();
    p.child=true;t.approach(p);ok(!G.modal&&!!C.said(p),'a child at play: a word over the head, no talk ("'+C.said(p)+'")');
    {const bad=drawn();ok(!bad,'drawn over his head, no error'+(bad?': '+bad:''))}
    const e=C.list.get(p).t;t.approach(p);t.approach(p);ok(C.list.get(p).t===e&&!G.modal,'clicked again and again: nothing more');
    p.child=false;free();p.knows=()=>null;t.approach(p);ok(!G.modal&&!!C.said(p),'grown and free, nothing for you: a word over his head, no talk ("'+C.said(p)+'")');
    free();p.knows=()=>({news:true,work:false});t.approach(p);const cv=t.Conversation.now;
    ok(G.modal&&cv?.sp instanceof t.FolkSpeaker&&!C.said(p)&&Kit.q('[data-act="talk-news"]')&&!Kit.q('[data-act="talk-work"]'),'with news for you: a talk, news his only question');t.act('talk-folk-leave');
    {const k=(()=>{let n=0;for(let d=0;d<40;d++){G.day+=1;delete p.knows;if(p.knows())n++}G.day-=40;return n})();ok(k>4&&k<36,'what he knows changes by the day: something for you on '+k+' of 40 days')}}
   finally{delete p.knows;Object.assign(p,old);free()}}}
 // ---- a job picked in a talk: Accept it or back to the others, not the list again under it (the owner, 2026-12-05: "If selected
 // quest, then the choice still have quest to select")
 {const town=t.TOWNS.find(x=>!x.gone&&!t.hostileTo(x.owner)&&!t.foeAt(x)&&t.jobsAt(x).filter(j=>t.Quest.as(j).state!=='locked').length>1);// (two you may take: one beyond you is named, not picked)
  if(town){Kit.goTo(town.x,town.y+30);free();G.modal=true;const cv=new t.Conversation(new t.FolkSpeaker({name:'Edwin',v:1},town));cv.show({close:['talk-folk-leave',null,'Leave']});
   t.act('talk-work','folk');const info=()=>Kit.qa('[data-act="talk-job-info"]').length,n=info();ok(n>1,'asked for work: '+n+' jobs to pick from');
   t.act('talk-job-info','0');ok(Kit.q('[data-act="talk-job-take"]')&&!info()&&Kit.q('[data-act="talk-job-back"]'),'one picked: Accept it, or the other jobs; the jobs not listed again');
   t.act('talk-job-back','work');ok(info()===n&&!Kit.q('[data-act="talk-job-take"]'),'the other jobs: the list again, none picked');
   t.act('talk-folk-leave');free()}
  else ok(true,'no holding with two jobs')}
 // ---- hunters: a talk, where the game is; stalking, they hush you over their heads
 {const town=t.TOWNS.find(x=>!x.gone&&!t.hostileTo(x.owner)),h=t.Hunters.make(town,0);h.st='out';Kit.goTo(town.x+40,town.y+40);h.x=P.x+3;h.y=P.y;free();t.Hunters.list.push(h);
  try{h.meet();const cv=t.Conversation.now;ok(cv?.sp instanceof t.HunterSpeaker&&Kit.q('[data-act="talk-game"]')&&/We are out/.test(Kit.text()),'hunters met: a talk with '+h.men[0].name+', their greeting');
   t.act('talk-game','folk');ok(cv.lines.some(l=>l.you)&&!Kit.q('[data-act="talk-game"]'),'asked where the game is, they tell: "'+cv.lines[cv.lines.length-1].html+'"');t.act('talk-folk-leave');
   free();h.st='stalk';h.meet();ok(!G.modal&&!!C.said(h),'stalking: they hush you over their heads ("'+C.said(h)+'")');h.meet();ok(!G.modal,'and stay hushed')}
  finally{t.Hunters.list=t.Hunters.list.filter(x=>x!==h);free()}}
 // ---- a talk pauses the world till you leave it, as a lord's does (the owner, 2026-12-05: "Talking to anyone will pause the game
 // (like lord interaction)"); a word over a head does not
 {const town=t.TOWNS.find(x=>!x.gone&&!t.hostileTo(x.owner)),h=t.Hunters.make(town,0);h.st='out';Kit.goTo(town.x+40,town.y+40);h.x=P.x+3;h.y=P.y;free();t.Hunters.list.push(h);
  try{h.meet();const c0=G.clock;for(let i=0;i<10;i++)t.stepSimulation(.05);ok(t.Conversation.pauses()&&G.clock===c0,'talking: the world waits (the clock at '+c0.toFixed(2)+')');
   t.act('talk-folk-leave');for(let i=0;i<10;i++)t.stepSimulation(.05);ok(!t.Conversation.pauses()&&G.clock>c0,'left: the world goes on');
   free();h.st='stalk';h.meet();const c1=G.clock;for(let i=0;i<10;i++)t.stepSimulation(.05);ok(!!C.said(h)&&G.clock>c1,'a word over their heads: the world goes on')}
  finally{t.Hunters.list=t.Hunters.list.filter(x=>x!==h);free()}}
 // ---- refugees, in the dialogue box: their plea said, your deeds the replies
 {const src=t.TOWNS.find(x=>!x.gone&&x.owner),dst=t.TOWNS.find(x=>!x.gone&&x!==src),r=t.sendRefugees(src,dst,'hunger');Kit.goTo(src.x+60,src.y+60);r.x=P.x;r.y=P.y;free();
  t.refugeeMeet(r);const cv=t.Conversation.now;ok(cv?.sp.role==='refugee'&&Kit.q('[data-act="rf-rob"]')&&/Refugees from/.test(Kit.text())&&cv.lines.some(l=>/left/.test(l.html)),'refugees met: a talk, their plea and your deeds');
  t.act('dlg-close');ok(!G.modal&&G.mode==='world'&&!t.Conversation.now,'Leave: back on the map');W.refugees=W.refugees.filter(x=>x!==r)}
 // ---- a caravan: its master speaks; its trade under it, the same talk after a deed
 {const from=t.TOWNS.find(x=>!x.gone&&x.owner&&!t.hostileTo(x.owner)),c=t.sendCaravan(from);
  if(c){Kit.goTo(c.x,c.y);free();t.interact(c);const cv=t.Conversation.now;ok(cv?.sp.role==='merchant'&&/Caravan of/.test(Kit.text())&&Kit.q('[data-act="cv-buy"]'),'a caravan met: a talk with its master, its wares under it');
   const g=Object.keys(c.goods)[0];P.gold=5000;t.act('cv-buy',g);ok(t.Conversation.now===cv&&cv.lines.length===1,'a deed: the same talk, drawn again');
   t.act('cv-leave');ok(!G.modal&&!t.Conversation.now,'Leave: back on the map');W.caravans=W.caravans.filter(x=>x!==c)}
  else ok(true,'no caravan to send here')}
 // ---- a camp's person: a talk, his place his reply; at a chore, a word over his head
 {const s=W.sites.find(x=>x instanceof t.Encampment&&!x.cleared);
  if(s){Kit.goTo(s.x,s.y+20);s.known=()=>true;t.CampFolk.step(.05);const Cs=t.CampFolk.of.get(s),p=Cs?.ppl[0];
   if(p){const ch=p.chore;try{p.chore=null;free();t.CampFolk.meet(p);ok(t.Conversation.now?.sp.role==='camper'&&Kit.q('[data-act="cf-go"]'),'a camp\'s person met: a talk, his place there his reply');
     t.act('cf-leave');ok(!G.modal&&!t.Conversation.now,'Leave: back on the map');
     free();p.chore={name:'hauling water'};t.CampFolk.meet(p);ok(!G.modal&&!!C.said(p),'at a chore: a word over his head ("'+C.said(p)+'")')}
    finally{p.chore=ch;free()}}else ok(true,'no camp folk about')}
  else ok(true,'no camp in this world')}
 ok(!ERR.length,'no runtime errors'+(ERR.length?': '+ERR.join('; '):''));
});
