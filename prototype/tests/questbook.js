'use strict';
// The questbook (story/questbook.js, data/questbook/, doc/QUESTBOOK_DESIGN.md phase 1): every entry's steps, givers, goals,
// conditions and checks known; every entry walked through each of its branches (a goal reached or failed, a choice taken, a
// check won and lost) to an end; the givers' offers (a tavern's card, a board's row, a lord's reply, the road's day); once and
// cool; the console's book.
Kit.suite(({ok})=>{
 const t=T,P=t.P,G=t.G,W=t.W,B=t.QUESTBOOK,Q=t.Questbook;Kit.begin('soldier',1);Kit.clear();Kit.world();t.GUIDE.on=false;
 const ids=Object.keys(B),panel=()=>document.getElementById('panel').innerHTML,live=id=>t.QuestChain.list().on.find(th=>th.k==='book:'+id);
 const reset=()=>{Kit.world();t.QuestChain.store().on=[];delete t.QuestChain.store().once;P.quests=[];P.gold=5000;P.fac=null};
 // ---- every entry: its steps linked, everything it names known
 {const bad=[];for(const id of ids){const E=B[id],S=E.steps||{},has=s=>s==null||!!S[s];
   if(!t.kindOf(t.QUESTCHAIN_SHAPE,'book:'+id))bad.push(id+': no quest chain');if(!t.kindOf('giver',E.giver?.by))bad.push(id+': giver '+E.giver?.by);
   for(const [c] of Object.entries({...E.when,...E.giver?.at}))if(c!=='not'&&!t.kindOf('cond',c))bad.push(id+': condition '+c);
   for(const [sid,s] of Object.entries(S)){if(s.goal&&!t.kindOf('goal',s.goal))bad.push(id+'.'+sid+': goal '+s.goal);if(!has(s.next)||!has(s.failed))bad.push(id+'.'+sid+': next');
    for(const o of s.choose||[]){if(!has(o.next)||!has(o.win)||!has(o.lose))bad.push(id+'.'+sid+': '+o.label);if(typeof o.check==='string'&&!t.QUEST_CHECKS[o.check])bad.push(id+'.'+sid+': check '+o.check)}}}
  ok(ids.length>=4&&!bad.length,'every entry ('+ids.length+') linked, its giver, goals, conditions and checks known'+(bad.length?': '+bad.join('; '):''))}
 // ---- every entry walked through each branch: a path is the choices made at its pages and goals (goal: 'ok' or 'fail'; a
 // choice: its place, a check's with w or l)
 const begin=id=>{reset();const town=t.TOWNS.find(x=>x.T.tabs.includes('tavern')&&x.kind==='town')||t.TOWNS[0],l=W.lords.find(x=>!x.dead&&x.fac===town.owner)||W.lords[0];Kit.goHome(town);
  {const g=t.FIDS.find(x=>x!==town.owner);W.rel[t.rk(town.owner,g)]={s:'war',since:1}}// (a war, for the entries that need an enemy)
  return Q.take(id,t.Stories.ctx({town:town.name,fac:l.fac,lord:l.name,lordRef:l}),null,true)};
 const step=(th,k)=>{const s=th.current;if(!s)return false;
   if(th.pageSpec){const [i,wl]=[parseInt(k),k.slice(-1)];Kit.world();th.showPage();if(G.mode!=='story')return false;Kit.stubStream('road',wl==='w'?0:wl==='l'?.9999:.5,()=>t.act('thr-do',String(i)));return true}
   const q=th.wait&&P.quests.find(x=>x.id===th.wait.id);if(!q)return false;const Qq=t.Quest.as(q);if(k==='ok')Qq.pay('arrived');else Qq.fail(null,'late');return true};
 const options=th=>{if(th.pageSpec)return th.choices().flatMap((c,i)=>c.shown(th)&&!c.why(th)?(c.odds?[i+'w',i+'l']:[String(i)]):[]);return th.wait?['ok','fail']:[]};
 for(const id of ids){const ends=[],stuck=[];let n=0;
  const walk=path=>{if(++n>60)return;const th=begin(id);if(!th){stuck.push('not begun');return}let cur=th;
   for(const k of path){if(!live(id))break;const snap=JSON.stringify(cur),y=t.QuestChain.load(JSON.parse(JSON.stringify(cur.save())));if(!y||JSON.stringify(y)!==snap)stuck.push(path.join('>')+' (its record)');
    if(!step(cur,k)){stuck.push(path.join('>'));return}cur=live(id)||cur}
   const on=live(id);if(!on){ends.push(path.join('>')+'='+th.how);return}const os=options(on);if(!os.length){stuck.push(path.join('>')+' at '+on.at);return}for(const k of os)walk(path.concat(k))};
  walk([]);ok(ends.length&&!stuck.length,id+': every branch reaches an end, saved and loaded at each step ('+ends.length+': '+ends.join(', ')+')'+(stuck.length?'; stuck: '+stuck.join(', '):''))}
 // ---- an end pays its reward; a failed end fails it
 {const th=begin('millers_debt'),g0=P.gold;step(th,'ok');step(live('millers_debt'),'0');const a=t.QuestArchive?.list?.()||P.archive||[];
  ok(!live('millers_debt')&&P.gold===g0-80&&th.how==='done','the miller: his debt paid, 80 gold, the quest done')}
 {const th=begin('shepherds_wolves');step(th,'0l');ok(!live('shepherds_wolves')&&th.how==='failed','the shepherd: the trail lost, the quest failed')}
 // ---- its goals set things on the map: a band, beasts
 {const th=begin('millers_debt');step(th,'ok');step(live('millers_debt'),'2');const q=P.quests.find(x=>x.id===live('millers_debt')?.wait?.id),b=q&&t.bandits.find(x=>x.qid===q.id);
  ok(q&&q.type==='band'&&b&&b.name==='Red Vipers','hunting the band: the Red Vipers set near '+q?.home);t.worldEmit('band:beaten',{band:b});ok(!live('millers_debt'),'broken: the quest ends')}
 {const th=begin('shepherds_wolves');step(th,'0w');const q=P.quests.find(x=>x.id===live('shepherds_wolves')?.wait?.id),m=q&&W.monsters.find(x=>x.qid===q.id);
  ok(q&&q.type==='beasts'&&m,'the trail found: '+(m&&t.MONSTERS[m.id].n.toLowerCase())+' set near '+q?.home);t.worldEmit('monster:slain',{monster:m});ok(!live('shepherds_wolves'),'slain: the quest ends')}
 // ---- a check's odds on its button, read by Insight
 {const th=begin('millers_debt');step(th,'ok');const on=live('millers_debt');Kit.world();on.showPage();ok(G.mode==='story'&&/Talk them out of it/.test(panel())&&/Persuasion/.test(panel()),'a check on its button: the stats that help');t.QuestChain.store().on=[];Kit.world()}
 // ---- the givers: a tavern's card, a board's row, a lord's reply, the road
 reset();{const town=t.TOWNS.find(x=>x.T.tabs.includes('tavern')&&(x.kind==='village'||x.kind==='town'));Kit.goHome(town);t.enterTown(town);t.act('tab','tavern');
  ok(/The miller/.test(panel())&&document.querySelector('[data-act="qb-take"][data-arg="millers_debt"]'),'a tavern of '+town.name+': the miller’s card');t.act('qb-take','millers_debt');ok(!!live('millers_debt')&&!document.querySelector('[data-arg="millers_debt"]'),'taken: under way, offered no more');t.toWorld()}
 reset();{const town=t.TOWNS.find(x=>x.kind==='town'||x.kind==='city'),p0=town.pros,has=()=>!!document.querySelector('[data-act="qb-take"][data-arg="poorhouse_grain"]');
  town.pros=20;t.enterTown(town);t.act('tab','jobs');ok(has(),'the notice board of '+town.name+', poor (prosperity 20): bread for the poorhouse');t.toWorld();
  town.pros=80;t.enterTown(town);t.act('tab','jobs');ok(!has(),'prosperous (80): none (the owner, 2026-11-04: "at poor village or city")');t.toWorld();town.pros=p0}
 // ---- the poorhouse's grain handed over at its door: walking up to it is not enough; its page's Deliver, greyed till you carry it
 reset();{const th=begin('poorhouse_grain'),q=P.quests.find(x=>x.id===th.wait.id),Qq=t.Quest.as(q),town=t.townBy(q.to.town);
  ok(Qq.byHand&&q.to.name==='the poorhouse of '+town.name&&/hand it over at its door/.test(Qq.todo()),'to the poorhouse of '+town.name+', by your hand: '+Qq.todo());
  P.inv=P.inv.map(()=>null);t.invAdd('good','grain',10);P.x=q.to.x;P.y=q.to.y;t.Steps.frame();ok(P.quests.includes(q),'at its door with the grain: not handed over by itself');
  const l=town.lots.find(l=>l.k==='house'&&Math.hypot(t.lotMid(l).x-q.to.x,t.lotMid(l).y-q.to.y)<1),h=t.housePick(town,l);
  t.goodTake('grain',10);t.houseMeet(h);let b=document.querySelector('[data-act="house-give"]');
  ok(b&&b.disabled&&/You carry 0 \/ 10 grain/.test(b.textContent)&&/The poorhouse/.test(document.getElementById('panel').textContent),'its page: The poorhouse, Deliver 10 grain greyed: "'+(b&&b.querySelector('.rka-why')?.textContent)+'"');t.act('house-close');
  t.invAdd('good','grain',10);t.houseMeet(h);b=document.querySelector('[data-act="house-give"]');ok(b&&!b.disabled,'carrying it: Deliver');b.click();
  ok(!P.quests.includes(q)&&t.goodN('grain')===0,'delivered at its door: the grain handed over, the quest done')}
 reset();{const l=W.lords.find(x=>!x.dead),r=Q.replies(l);ok(r.some(x=>x.arg==='lords_word@'+l.id),'a lord’s talk: ask about work');t.act('qb-take','lords_word@'+l.id);const th=live('lords_word');ok(th&&th.memory.lord===l.name&&!!th.memory.to,'taken from '+l.name+': carry his word to '+th?.memory?.to)}
 reset();{const by=h=>t.EncounterSites.origin('sheep',h.x+60,h.y+40),near=t.TOWNS.find(by);/* (a shepherd is met by a pasture: stand by a holding that has one, wherever the world put them) */if(near&&!t.EncounterSites.origin('sheep',P.x,P.y))Kit.goTo(near.x+60,near.y+40);
  const t0=t.Spatial.nearestHolding(P.x,P.y),id=Object.keys(t.MONSTERS).find(k=>!t.MONSTERS[k].mythic);W.monsters.push(t.asMonster({id,x:t0.x+120,y:t0.y,hx:t0.x+120,hy:t0.y,lv:1,n:2,t:0,a:0,cool:0}));/* (beasts by the fields: the shepherd's trouble, threat 'beast') */G.quietEvents=false;try{Kit.stubStream('quests',0,()=>Q.day())}finally{G.quietEvents=true}ok(!!live('shepherds_wolves')&&G.mode==='story','on the road: the shepherd waves you down, his page');Kit.world()}
 // ---- once a game; again after its cool days
 reset();{const th=begin('millers_debt');step(th,'ok');step(live('millers_debt'),'0');ok(!Q.ready('millers_debt'),'once a game: done, never again');
  const p=begin('poorhouse_grain');step(p,'ok');ok(!Q.ready('poorhouse_grain'),'done: not again for a while');G.day+=B.poorhouse_grain.cool;ok(Q.ready('poorhouse_grain'),B.poorhouse_grain.cool+' days on: offered again')}
 // ---- phase 2: a deadline for the whole of it; a lord to beat; a rescue; the temple's and a companion's offers; a stage's name
 {const th=begin('lords_enemy'),q=P.quests.find(x=>x.id===th.wait?.id),l=q&&W.lords.find(x=>x.id===t.Quest.as(q).target),r0=t.relWith(W.lords.find(x=>x.name===th.memory.lord));
  ok(q&&q.type==='foe'&&l&&t.atWar(th.memory.fac,l.fac)&&/days left/.test(th.note),'an enemy lord to beat: '+l?.name+' of a realm at war with his ('+th.note+')');
  G.day=th.memory.due+1;t.Stories.day();ok(!live('lords_enemy')&&!P.quests.includes(q)&&th.how==='expired'&&t.relWith(W.lords.find(x=>x.name===th.memory.lord))<r0,'out of time: failed, his quest dropped, his regard lower')}
 {const th=begin('lords_enemy'),q=P.quests.find(x=>x.id===th.wait?.id),l=W.lords.find(x=>x.id===t.Quest.as(q).target);t.worldEmit('lord:beaten',{lord:l});ok(!live('lords_enemy')&&th.how==='ok','beaten in time: done')}
 {const th=begin('pilgrim_taken'),q=t.Quest.as(P.quests.find(x=>x.id===th.wait?.id)),s=q&&q.lair();ok(q&&q.type==='held'&&q.held.k==='lair'&&s&&th.memory.to,'a rescue: Brother Aldo held in '+th.memory.to);
  t.worldEmit('site:cleared',{site:s});ok(!live('pilgrim_taken')&&th.how==='ok','its hideout cleared: freed, done');
  const h=t.Stories.held({held:'holding'},th),b=t.Stories.held({held:'band',n:'Aldo'},th);ok(h?.k==='holding'&&t.townBy(h.town)&&b?.k==='band'&&t.bandCarrying(b.cap),'or held in a holding’s prison ('+h?.town+'), or by a band set near')}
 reset();{const town=t.TOWNS.find(x=>x.T.temple);ok(town&&/qb-take.*pilgrim_taken/.test(Q.priest(town)),'the priest of '+town?.name+' asks for help')}
 reset();{P.comps={elske:{ap:2,role:''}};t.compInit('elske');const r=Q.compReplies('elske');ok(r.some(x=>x.arg==='elske_fever#elske'),'Elske, approving: something on her mind');
  t.act('qb-take','elske_fever#elske');const th=live('elske_fever');ok(th&&th.memory.comp==='elske','taken from her talk');Kit.world();th.showPage();t.act('thr-do','1');ok(!live('elske_fever')&&P.comps.elske.ap===1,'turned down: her approval −1');P.comps={}}
 ok(t.kindOf(t.QUESTCHAIN_SHAPE,'book:lords_enemy').steps[0].stage({memory:{}})==='The enemy lord','a step’s own stage name');
 // ---- the console
 reset();{const D=t.DevConsole,out=D.execute('book');ok(/millers_debt/.test(out),'book: the entries');const m=D.execute('book millers_debt what');ok(live('millers_debt')?.at==='what'&&/Begun/.test(m),'book millers_debt what: begun at that step')}
 reset();
 ok(!ERR.length,'no runtime errors');
});
