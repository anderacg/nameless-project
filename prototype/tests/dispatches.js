'use strict';
// Letters of state (world/dispatches.js Dispatches, ui/dispatches.js LettersUI; doc/LETTERS_DESIGN.md; the owner, 2026-12-19: "Once
// you encounter a lord you can send a message to them for declare a war etc. same goes for them. The message can be from courier or
// pigeon or Messenger birds … the message should take time to travel like base on distance"): written to a realm once one of its
// lords is known; a courier or a bird (loft to loft), the time by distance; war holds when it arrives, peace and alliances answered
// back; the realms write too; face to face at once; saved; the Journal's Letters.
Kit.suite(({ok,info})=>{
 const t=T,P=t.P,G=t.G,W=t.W,D=t.Dispatches,X=t.DISPATCH,rnd=Math.random;
 const setup=()=>{Kit.begin('soldier',1);Kit.clear();Kit.world({encCool:1e9});G.quietEvents=true;t.GUIDE.on=false;P.fac=null;P.gold=500;P.honor={};t.Timed.of(P,'hostile').clear('sylvan');D.clear();
   for(const f of t.FIDS){const r=t.Crown.ruler(f),c=D.court(f);if(r&&c){r.x=c.x;r.y=c.y}}};// (each ruler at his court: Kit.clear sends lords away)
 const g='sylvan',lord=()=>W.lords.find(l=>l.fac===g&&!l.gone),loftOf=f=>t.TOWNS.find(x=>x.owner===f&&D.loft(x));
 // (the letters due now arrive)
 const land=()=>{for(const d of D.list)d.due=0;D.hour()};
 try{
  // ---- who may write, and how
  setup();
  {ok(!D.writable(g)&&D.why('war',g)===false,'no lord of the Sylvan Court known: no letter to them');
   t.KNOWLEDGE.lord(lord());ok(D.writable(g)&&D.realms().includes(g)&&D.why('war',g)===''&&D.why('peace',g)==='Not at war'&&D.why('ally',g)===false,'one of its lords known: war you may declare; peace "'+D.why('peace',g)+'"; an alliance only a ruler makes');
   P.x=-1e5;P.y=-1e5;ok(/loft/.test(D.wayWhy('bird',g))&&D.wayWhy('courier',g)==='','far from any loft: by courier only ("'+D.wayWhy('bird',g)+'")');
   const home=t.TOWNS.find(x=>D.loft(x)&&x.owner!==g);P.x=home.x;P.y=home.y;const c=D.yourHours('courier',g),b=D.yourHours('bird',g);
   ok(D.wayWhy('bird',g)===''&&b<c,'at '+home.name+' (a '+home.kind+'): a bird flies faster ('+Math.round(b)+' h) than a courier rides ('+Math.round(c)+' h)');
   const far=t.TOWNS.filter(x=>D.loft(x)).sort((a,q)=>Math.hypot(q.x-D.court(g).x,q.y-D.court(g).y)-Math.hypot(a.x-D.court(g).x,a.y-D.court(g).y))[0];P.x=far.x;P.y=far.y;
   ok(D.yourHours('bird',g)>b||far===home,'farther away, longer on the way ('+Math.round(D.yourHours('bird',g))+' h from '+far.name+')');
   const v=t.TOWNS.find(x=>x.kind==='village');ok(v&&!D.loft(v)&&D.loft(D.court(g)),'a village has no loft; their court ('+D.court(g).name+') has')}
  // ---- war declared by letter: it holds when it arrives
  {const g0=P.gold,d=D.send('war',g,'courier');ok(d&&P.gold===g0-X.courier.cost&&d.due>t.Clock.hours(),'sent by courier: '+X.courier.cost+' gold, due in '+Math.round(d.due-t.Clock.hours())+' h');
   ok(!t.hostileTo(g)&&D.why('war',g)==='A letter is on its way','on its way: not at war yet, no second letter');
   D.hour();ok(!t.hostileTo(g),'an hour later: still on its way');
   land();ok(t.hostileTo(g)&&t.Timed.of(P,'hostile').daysLeft(g)>=X.war.days-1&&t.honorWith(g)===-X.war.honor,'arrived: the Sylvan Court your foes for '+X.war.days+' days, honour −'+X.war.honor+' (a surprise attack costs 15 to 20)')}
  // ---- peace offered: they decide when it arrives, their answer rides back
  {Math.random=()=>.99;try{D.send('peace',g,'courier');land()}finally{Math.random=rnd}
   const no=D.list.find(d=>d.from===g&&d.k==='no');ok(no&&no.re==='peace'&&t.hostileTo(g),'refused: their "no" rides back');land();ok(/answered lately/.test(D.why('peace',g)),'their refusal come: not again for a while ("'+D.why('peace',g)+'")');
   D.asked={};Math.random=()=>0;try{D.send('peace',g,'courier');land()}finally{Math.random=rnd}const yes=D.list.find(d=>d.from===g&&d.k==='yes');
   ok(yes&&t.hostileTo(g),'taken: their "yes" rides back, the war on till it comes');ok(/Waiting for their answer/.test(t.LettersUI.main()),'the Letters page: waiting for their answer');
   land();ok(!t.hostileTo(g),'their answer come: peace')}
  // ---- they write: war on a free company they hate; peace when hostile long; your answer
  setup();
  {t.KNOWLEDGE.lord(lord());P.honor[g]=-60;Math.random=()=>0;try{D.day()}finally{Math.random=rnd}const w=D.list.find(d=>d.from===g&&d.k==='war');
   ok(w&&!t.hostileTo(g),'honour '+P.honor[g]+' with the Sylvan Court: their declaration on its way ('+w?.by+')');land();ok(t.hostileTo(g),'it came: at war');
   Math.random=()=>0;try{D.day()}finally{Math.random=rnd}const p=D.list.find(d=>d.from===g&&d.k==='peace');ok(p,'hostile with '+t.Timed.of(P,'hostile').daysLeft(g)+' days left: they offer peace');
   land();const o=D.inbox.find(x=>x.from===g);ok(o&&o.until===G.day+X.answer&&D.why('peace',g)==='Waiting for an answer','it came: yours to answer by day '+o?.until);
   t.openJournal('letters');const pn=document.getElementById('panel');ok(/Waiting for your answer/.test(pn.textContent)&&pn.querySelector('[data-act="dp-answer"]'),'the Letters page: waiting for your answer, Answer');
   t.act('dp-answer',o.id);ok(/Offer of peace/.test(pn.textContent)&&pn.querySelectorAll('[data-act="dp-accept"]').length===2&&pn.querySelector('[data-act="dp-refuse"]')&&/Back/.test(pn.querySelector('.nav').textContent),'its page: accept by courier or bird, Refuse, Back on the bar');
   t.act('dp-accept','courier');const a=D.list.find(d=>d.from==='you'&&d.k==='yes');ok(a&&!D.inbox.length&&!G.letPg&&t.hostileTo(g),'accepted: your answer rides, still at war');
   land();ok(!t.hostileTo(g),'your answer came: peace');t.act('journal-close')}
  // ---- an offer left lapses
  {D.inbox.push({id:'x',k:'peace',from:g,day:G.day,until:G.day});G.day++;D.day();ok(!D.inbox.length,'an offer left past its day lapses');G.day--}
  // ---- face to face
  setup();
  {const l=lord(),sp=new t.LordSpeaker(l),r=sp.replies().find(x=>x&&x.act==='dp-face');ok(r&&!r.why,'his talk: "'+r?.label+'"');
   ok(D.face(l)&&t.hostileTo(g)&&t.honorWith(g)===-X.war.honor,'declared to his face: at war at once, honour −'+X.war.honor);
   ok(!new t.LordSpeaker(l).replies().some(x=>x&&x.act==='dp-face'),'at war: not offered again')}
  // ---- a vassal: his liege's
  setup();
  {t.KNOWLEDGE.lord(lord());P.fac='vale';P.honor[g]=-90;ok(D.role()==='vassal'&&!D.realms().length&&/liege/.test(t.LettersUI.main()),'serving the Vale Crown: war and peace your liege\'s');
   Math.random=()=>0;try{D.day()}finally{Math.random=rnd}ok(!D.list.length,'nor do the realms write to you');P.fac=null}
  // ---- ruling: their war on your realm comes by letter
  setup();
  {const f='vale',h='karn';t.Crown.rules=f;P.fac=f;G.day=Math.max(G.day,20);W.rel[t.rk?t.rk(f,h):(f<h?f+'|'+h:h+'|'+f)]={s:'peace',since:0};
   Math.random=()=>0;try{t.realmOf(f).dayWith(h)}finally{Math.random=rnd}const w=D.list.find(d=>d.from===h&&d.k==='war');
   ok(w&&!t.atWar(f,h),'the Karn Clans roll war on your realm: their declaration rides ('+w?.by+'), no war yet');land();ok(t.atWar(f,h),'it came: at war');
   t.KNOWLEDGE.lord(W.lords.find(l=>l.fac===h&&!l.gone));ok(D.why('peace',h)===''&&D.why('ally',h)===false||D.why('peace',h)==='','ruling, at war: you may offer peace');t.Crown.clear();P.fac=null}
  // ---- saved and loaded
  setup();
  {t.KNOWLEDGE.lord(lord());D.send('war',g,'courier');D.inbox.push({id:'d9',k:'peace',from:'karn',day:G.day,until:G.day+3});const s=JSON.parse(JSON.stringify(t.Saves.part('dispatches').save()));
   D.clear();t.Saves.part('dispatches').load(s);ok(D.list.length===1&&D.list[0].k==='war'&&D.inbox.length===1&&D.n===s.n,'saved and loaded: letters on their way and offers waiting');
   D.clear();t.Saves.part('dispatches').load(null);ok(!D.list.length&&!D.inbox.length,'an old save: none')}
  // ---- the Journal's Letters; the siege's word
  setup();
  {t.KNOWLEDGE.lord(lord());t.openJournal('letters');const pn=document.getElementById('panel');
   ok(/Write/.test(pn.textContent)&&pn.querySelector('[data-act="dp-write"][data-arg="war:'+g+'"]'),'the Letters page: Write, Declare war on the Sylvan Court');
   t.act('dp-write','war:'+g);ok(/Declare war: Sylvan Court/.test(pn.textContent)&&pn.querySelectorAll('[data-act="dp-send"]').length===2,'its page: what it does, by courier or by bird');
   const scr=document.getElementById('screen'),css=scr.style.cssText;scr.style.cssText+=';width:844px;height:390px';t.renderJournal();const b=pn.querySelector('.fb-scroll');ok(b&&b.scrollWidth<=b.clientWidth+1,'at 844 x 390 nothing sideways');scr.style.cssText=css;
   t.act('dp-send','courier');ok(!G.letPg&&D.list.length===1&&/On their way/.test(pn.textContent),'sent: back to the page, on its way');t.act('journal-close');
   const town=t.TOWNS.find(x=>x.owner==='karn');t.KNOWLEDGE.lord(W.lords.find(l=>l.fac==='karn'&&!l.gone));ok(/Declared by letter first/.test(t.PLACES.siege.cost(town)),'the siege camp: a declared war costs less')}
 }finally{Math.random=rnd;t.Crown.clear();D.clear()}
});
