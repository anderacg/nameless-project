'use strict';
// Where quests point (the owner, 2027-01-02: "audit the quests and givers and make sure it pointing to the correct givers and
// locations"): every kind of work every holding's givers give, taken and done: its mark stands on the very one who hears it, and
// its words name them; a letter leads to whom it is for, never back to its sender; a hunt to the game till you carry it; a report
// step, a captive's prison, a lord's work and the board's papers the same; a board never names a place that is not built.
Kit.suite(({ok,info})=>{const t=T,P=t.P,G=t.G,GF=t.GiverFigure,Q=t.Quest;Kit.begin('soldier',23);Kit.world();Kit.clear();P.quests=[];
 const label=g=>t.Givers.label(g),at=(g,f)=>!!g&&!!f&&Math.hypot(g.x-f.x,g.y-f.y)<1,T0=t.TOWNS.filter(x=>GF.at(x)),seen={},bad=[],kinds=new Set();let n=0;
 // (game by each innkeeper's holding, so that they ask for a hunt)
 {const C=t.W.critters.map(t.asHerd).filter(c=>c.wild&&c.n>0&&t.CRITTERS[c.id].meat>0);T0.filter(h=>t.Givers.of(h).some(g=>g.role==='innkeeper')).slice(0,C.length).forEach((h,i)=>{C[i].x=h.x+9*t.TILE;C[i].y=h.y+3*t.TILE})}
 // ---- every giver, every kind they give
 for(const h of T0)for(const g of t.Givers.of(h)){const f=GF.find(h,g.key);if(!f)continue;
  for(const k of g.jobs){if((seen[k]||0)>=6)continue;P.quests=[];let q=null;for(let i=0;i<4&&!q;i++)q=t.makeQuest(k,h,null,g);if(!q||!t.acceptQuest(q))continue;
   const J=Q.as(P.quests[0]),say=x=>bad.push(k+' at '+h.name+': '+x);n++;seen[k]=(seen[k]||0)+1;kinds.add(k);
   if(J.person?.key!==g.key)say('not from '+g.name);if(/Not done yet/.test(J.todo()))say('its tracker line says nothing');
   if(k==='courier'||k==='convoy'){const to=t.townBy(J.to);if(k==='courier'){const w=t.QuestTalk.to(J,to),fw=GF.find(to,w.key),gl=J.goal();if(!at(gl,fw)||gl.giver!==w.key)say('leads to '+(gl&&gl.name)+', not '+label(w));if(!J.todo().includes(w.name))say('words: '+J.todo())}continue}
   if(k==='hunt'){const gl=J.goal(),L=t.Troubles.game(h);if(!gl?.r||gl.giver||!L.some(c=>Math.hypot(c.x-gl.x,c.y-gl.y)<=gl.r*t.TILE))say('no game where it leads ('+(gl&&gl.name)+')');
    const r=J.ready;J.ready=()=>true;const g1=J.goal();if(!at(g1,f)||!/^Bring /.test(J.aim()))say('carried, not to '+g.name);delete J.ready;continue}
   if(k==='message'&&!J.back)continue;
   J.done=true;const gl=J.goal();if(!at(gl,f)||gl.giver!==g.key)say('done, leads to '+(gl&&gl.name)+', not '+label(g));
   for(const s of [J.handsOver?J.aim():J.progress(),t.qwReturnTo(J),J.reportLine()])if(!s.includes(label(g)))say('words: '+s)}}
 P.quests=[];ok(n>20&&!bad.length,n+' jobs of '+kinds.size+' kinds ('+[...kinds].join(', ')+'): each leads to the right one, and names them'+(bad.length?': '+bad.slice(0,6).join('; '):''));
 // ---- a lord's: done, at his realm's nearest holding, whoever its words name
 {const l=t.W.lords.find(x=>!x.dead&&!x.gone&&!t.hostileTo(x.fac)&&t.fiefsOf(x.fac).length);let q=null;for(let i=0;i<20&&!q;i++)q=t.lordJob(l);if(q&&t.acceptQuest(q)){const J=Q.as(q);J.done=true;const gl=J.goal(),h=gl.giver&&t.townBy(gl.giver.split(':')[0]);
   ok(h&&J.reportableAt(h)&&at(gl,GF.find(h,gl.giver))&&J.progress().includes(l.name)&&J.progress().includes(gl.name),'a lord\'s work done: '+J.progress()+' (its mark: '+gl.name+')')}else info('no work of a lord here');P.quests=[]}
 // ---- a report step: on the one who hears it, not the hall
 {const h=T0.find(x=>t.Givers.of(x).some(g=>g.role==='reeve')),q=Q.make('report',h,null,{to:{town:h.name},role:'reeve'});q.accept();const gl=q.goal(),w=t.QuestTalk.to(q,h);
  ok(w.role==='reeve'&&at(gl,GF.find(h,w.key))&&q.todo().includes(label(w))&&t.questGlyph(q,gl)==='report','a report step: '+q.todo());P.quests=[];
  const c=Q.make('held',h,null,{held:{k:'holding',town:h.name,fac:h.owner},n:'Aldo',price:50});c.accept();ok(c.goal().spot===h.name+':keep','a captive held there: the badge its prison is entered by');P.quests=[]}
 // ---- the board's words: no place that is not built
 {const miss=[];let m=0;for(const h of T0)for(const g of t.Givers.of(h)){const G0=t.GIVERS[g.role],w=t.Givers.place(g);if(G0.stand!=='keep'&&!t.HoldSpots.lotOf(h,G0.stand)){m++;if(w===G0.where)miss.push(g.key)}}
  ok(!miss.length,'givers whose place is not built ('+m+'): "at the hall", where they stand'+(miss.length?': '+miss.join():''))}
 // ---- an offer's Show on map: who posted it
 {const h=T0.find(x=>t.jobsAt(x).some(q=>Q.as(q).person));if(h){const q=Q.as(t.jobsAt(h).find(q=>Q.as(q).person)),gl=t.qwGoal({o:q});ok(at(gl,GF.find(h,q.person.key)),'an offer of '+h.name+' shown on the map: on '+(gl&&gl.name))}}
 // ---- a questbook's paper from one of the holding's own: taken from them
 {const h=T0.find(x=>t.QuestProgression.field(x)&&GF.at(x));if(h){Kit.goHome(h);t.QuestChain.store().on=[];delete t.QuestChain.store().once;P.quests=[];P.level=1;t.jobsAt(h);const g=t.Questbook.giverAt('local_rounds',h),f=GF.find(h,g.key);
  t.enterTown(h,'jobs');ok(Kit.qa('.nb-note [data-act="gv-go"]').some(b=>b.dataset.arg==='blocal_rounds'&&b.textContent==='Go to '+g.name)&&!Kit.q('[data-act="qb-take"][data-arg="local_rounds"]'),'its first work: the board sends you to '+label(g));t.toWorld();Kit.world();
  ok(GF.posts(f).length>0,'marked as having work posted');P.x=f.x+4;P.y=f.y;t.GiverTalk.meet(f);const b=Kit.q('[data-act="gvt-book"]');ok(!!b,'in their talk: '+(b&&b.textContent.trim()));t.act('gvt-book','local_rounds');
  const th=t.QuestChain.list().on.find(x=>x.k==='book:local_rounds');ok(th&&G.mode==='world','taken from them: begun, the talk closed');if(th){th.end('left')}}}
 ok(!ERR.length,'no runtime errors'+(ERR.length?': '+ERR[0]:''));
});
