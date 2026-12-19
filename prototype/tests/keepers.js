'use strict';
// Keepers and the dialogue box everywhere (data/dialogue.js KEEPERS; story/conversation.js KeeperSpeaker, PieceSpeaker; ui/town.js
// keeperHead; the owner, 2026-12-04: "Make sure the dialogue is apply every where, like people in building as well", "Shop first,
// Talk button"): every building of a holding has its keeper over its page (their face, name and today's greeting, and Talk); no two
// of one holding share a name; Talk opens the dialogue box (their wares back to the page, their own question answered from what the
// place knows, news and work as anyone's); a lord riding up and a marshal's call speak in the box too.
Kit.suite(({ok,info})=>{
 const t=T,P=t.P,G=t.G,K=t.KEEPERS;Kit.begin('soldier',1);Kit.clear();Kit.world();G.quietEvents=true;
 const ash=t.townBy('Ashford'),pn=()=>document.getElementById('panel'),q=s=>pn().querySelector(s),box=()=>pn().classList.contains('talkbox');
 t.enterTown(ash);
 // ---- over each page
 {const seen=[],bad=[];for(const k of Object.keys(K)){if(!t.townPlaces(ash).includes(k))continue;t.act('tab',k);const h=q('.keeper');
   if(!h||!h.querySelector('img.keeper-pic')||!h.querySelector('[data-act="talk-keeper"][data-arg="'+k+'"]')||!/“|&ldquo;/.test(h.innerHTML))bad.push(k);else seen.push(k+': '+h.querySelector('b').textContent+', '+K[k].n)}
  ok(seen.length>=7&&!bad.length,'each of Ashford\'s buildings its keeper over its page, a face, a greeting and Talk: '+seen.join('; ')+(bad.length?' (none: '+bad.join(', ')+')':''));
  const names=seen.map(s=>s.split(':')[1].split(',')[0]);ok(new Set(names).size===names.length,'no two keepers of one holding share a name')}
 t.act('tab','home');ok(!q('.keeper'),'none over the holding\'s overview');
 {const a=new t.KeeperSpeaker('smith',ash).name(),b=new t.KeeperSpeaker('smith',ash).name();ok(a===b,'a keeper\'s name is the holding\'s own, the same each time ('+a+')')}
 // ---- Talk: the box
 t.act('tab','smith');const smithPic=q('.keeper img')?.getAttribute('src');
 ok(smithPic&&q('.rcard img.rc-pic')?.getAttribute('src')===smithPic,'the smith shares one portrait between the shop header and card');
 t.act('talk-keeper','smith');
 const rows=()=>[...pn().querySelectorAll('.talk-replies button')].map(b=>b.dataset.act);
 ok(box()&&G.mode==='dialog'&&rows()[0]==='talk-keeper-wares'&&rows().includes('talk-ask')&&rows().includes('talk-news')&&rows().includes('talk-work'),'Talk: the smith in the dialogue box, their wares first, then your question, news and work ('+rows().join(', ')+')');
 ok(smithPic&&q('.talk-pic.art')?.getAttribute('src')===smithPic,'the smith keeps the same portrait in dialogue');
 ok(q('.nav [data-act="talk-keeper-wares"]')&&/Back to the smithy/.test(q('.nav').textContent),'its bar\'s way out back to the smithy');
 {t.ensureEcon(ash);const s0=ash.stock.steel;ash.stock.steel=0;t.act('talk-ask','folk');const L=[...pn().querySelectorAll('.talk-line')].map(x=>x.textContent);ash.stock.steel=s0;
  ok(/How is your metal/.test(L.join(' '))&&/Steel is short/.test(L[L.length-1]),'asked of their metal, with no steel in the stores: "'+L[L.length-1]+'"');
  ok(!rows().includes('talk-ask'),'asked once a talk')}
 t.act('talk-work','folk');ok(pn().querySelector('.lab.talk-topic')||/work/i.test(pn().textContent),'their work, as anyone\'s');
 t.act('talk-keeper-wares','smith');ok(G.mode==='town'&&!box()&&G.town.tab==='smith'&&q('.keeper'),'their wares: back to the smithy\'s page');
 {const sp=new t.KeeperSpeaker('smith',ash),L=sp.line();ok(K.smith.again.map(s=>sp.fill(s)).includes(L),'met, they greet you as one they know: "'+L+'"')}
 // ---- the tavern's and the market's answers
 {t.act('tab','tavern');t.act('talk-keeper','tavern');t.act('talk-ask','folk');const L=[...pn().querySelectorAll('.talk-line')].map(x=>x.textContent);ok(L.length>=3,'the innkeeper on who drinks there: "'+L[L.length-1]+'"');t.act('talk-keeper-wares','tavern')}
 {t.act('tab','trade');t.act('talk-keeper','trade');t.act('talk-ask','folk');const L=[...pn().querySelectorAll('.talk-line')].map(x=>x.textContent);ok(/short|plenty|more/.test(L[L.length-1]),'the merchant on what sells: "'+L[L.length-1]+'"');t.act('talk-keeper-wares','trade')}
 // ---- at a phone's size
 {t.act('tab','smith');const scr=document.getElementById('screen'),css=scr.style.cssText;scr.style.cssText+=';width:844px;height:390px';const h=q('.keeper'),b=q('.rwbody');
  ok(h&&b&&h.getBoundingClientRect().right<=b.getBoundingClientRect().right+.5&&b.scrollWidth<=b.clientWidth+1,'at 844 x 390 the keeper fits over the page, nothing sideways');scr.style.cssText=css}
 t.act('leave');
 // ---- the temple (the owner, 2026-12-19: "Walk the street system should be removed"): its priest in the town window
 {const tp=t.TOWNS.find(z=>z.T.temple&&!z.gone&&(!z.owner||!t.hostileTo(z.owner)));if(!tp)info('no holding with a temple');else{G.mode='world';G.modal=false;G.lastTown=null;t.enterTown(tp);
  ok(t.townPlaces(tp).includes('temple')&&!t.townPlaces(t.TOWNS.find(z=>!z.T.temple)).includes('temple'),'a holding with a temple has its Temple, one without none ('+tp.name+')');
  t.act('tab','temple');ok(q('.keeper [data-act="talk-keeper"][data-arg="temple"]')&&q('[data-act="tp-pray"]'),'its priest over its page, and Pray');
  tp.blessDay=null;P.morale=50;t.act('tp-pray');const m1=P.morale;t.act('tp-pray');
  ok(m1===50+t.BLESSING.morale&&P.morale===m1&&/once a day/.test(pn().textContent),'Pray: morale +'+t.BLESSING.morale+', once a day');
  t.act('talk-keeper','temple');t.act('talk-ask','folk');const L=[...pn().querySelectorAll('.talk-line')].map(x=>x.textContent);ok(/parish/.test(L[L.length-1]),'the priest on the parish: "'+L[L.length-1]+'"');
  t.act('talk-keeper-wares','temple');ok(G.mode==='town'&&G.town.tab==='temple','their wares: back to the temple');t.act('leave')}}
 // ---- a lord riding up, and his marshal's call
 {const l=t.W.lords.find(x=>!x.dead&&!x.inside);if(l){G.mode='world';t.Host.offer(l);ok(box()&&/May I ride with you/.test(pn().textContent)&&(q('.talk-replies [data-act="hs-accept"]')||/Not now: Accept/.test(pn().textContent))&&q('.nav [data-act="hs-decline"]'),'a lord riding up speaks in the dialogue box: Accept a reply (greyed with why, if he may not: "'+(t.Host.askWhy(l)||'')+'"), Decline the way out');
  t.act('hs-decline');ok(G.mode==='world'&&!G.hostOffer,'declined: back on the road')}}
 ok(!ERR.length,'no runtime errors'+(ERR.length?': '+ERR[0]:''));
});
