'use strict';
// Introductory work is dependable; progression records success, uses real sites, and survives archive pruning/saves.
Kit.suite(({ok})=>{const t=T,P=t.P,G=t.G,Q=t.Questbook;Kit.begin('soldier',23);Kit.world();Kit.clear();
 const town=t.TOWNS.find(a=>t.QuestProgression.field(a));ok(!!town,'a friendly holding provides a valid introductory destination');if(!town)return;
 Kit.goHome(town);const C=t.Stories.ctx({town:town.name});t.QuestChain.store().on=[];delete t.QuestChain.store().once;P.quests=[];P.level=1;P.renown=0;
 const offers=Q.offers('board',C);ok(offers[0]==='local_rounds'&&offers.length<=t.QUESTBOOK_OFFER.offers,'introductory work is pinned without increasing board clutter');
 ok(!Q.offers('board',C).includes('valley_watch'),'regional work is not offered before the introduction');
 const th=Q.take('local_rounds',C);ok(th&&t.QuestTrack.key()===th.journalKey,'accepting the introduction tracks the one main objective');
 th.end('left');ok(!t.QuestProgression.completed('local_rounds')&&Q.ready('local_rounds'),'deferring or abandoning does not unlock progression or permanently remove introductory work');
 const th2=Q.take('local_rounds',C);th2.end('done');ok(t.QuestProgression.completed('local_rounds',town.name)&&!Q.ready('local_rounds'),'successful completion is recorded once for its actual region');
 P.level=3;ok(Q.offers('board',C).includes('valley_watch'),'regional work unlocks after local success and company experience');
 const other=t.TOWNS.find(a=>a.name!==town.name);ok(!Q.offers('board',t.Stories.ctx({town:other.name})).includes('valley_watch'),'a local chain does not switch to an unrelated holding');
 const store=t.QuestChain.store();store.ended=[];const rec=t.Saves.saveOf('threads');ok(rec.threads?.once['book-complete:local_rounds:'+town.name]!=null,'success milestones survive a pruned history and are included in existing saves');
 const field=t.QuestProgression.field(town);ok(field&&t.EncounterSites.walk(field.x,field.y)&&t.Router.reach(P,field),'the introductory goal points at a real accessible place');
 const n=t.W.sites.length;t.QuestProgression.site(town);t.QuestProgression.boss(town);ok(t.W.sites.length===n,'regional and boss offers never create fake lairs');
 const lm=t.W.sites.find(s=>(s instanceof t.Lair||s instanceof t.Cave)&&!s.cleared);if(lm){const q=t.Quest.make('lair',town,null,{site:lm.i,strict:true});ok(q&&q.strict,'progression expeditions can bind an exact site');if(q){q.accept();const gold=P.gold;lm.cleared=true;q.lapse();ok(P.gold===gold&&!P.quests.includes(q),'a vanished strict target closes without a payout or unrelated retarget');lm.cleared=false}}
 t.Saves.part('threads').load(JSON.parse(JSON.stringify(rec.threads)));ok(t.QuestProgression.completed('local_rounds',town.name)&&!Q.ready('local_rounds'),'loading the existing quest-chain save restores success milestones');
 const run=Q.take('local_rounds',C,'fields',true),inspect=run&&P.quests.find(q=>q.id===run.wait?.id);ok(inspect&&inspect.to.x===field.x&&inspect.to.y===field.y,'the actual introductory goal binds the accessible estate point');
 // (the owner, 2026-12-04: "have delay timer show when inspect in certain area, then when report back it should talk to the person who
 // give it, not just walk back and auto complete")
 if(inspect){P.x=inspect.to.x;P.y=inspect.to.y;P.tx=P.ty=null;ok(inspect.near(),'the estate objective can be reached on the world map');const S=t.Steps,st=inspect.stay;G.mode='world';G.modal=false;
  ok(st>0&&!S.frame(1)&&P.quests.includes(inspect)&&S.timer()?.share>0&&/Inspecting/.test(S.timer().text),'there, a stay begins: its timer over you ('+(S.timer()&&S.timer().text)+', '+st+' s)');
  P.x+=400;S.frame(1);ok(!S.timer()&&P.quests.includes(inspect),'leaving the area stops it, and it starts over');P.x=inspect.to.x;
  {const h=()=>S.held.get(inspect.id)||0,a=h(),q=G.quietEvents,sp=G.speed;G.quietEvents=true;G.speed=3;
   try{t.updateRoad(t.WORLD_PACE*3,t.Time.map(1));ok(Math.abs(h()-a-3)<1e-9,'its timer counts game seconds by the speed set, not the map\'s: x1 a real second a second ('+(h()-a).toFixed(2)+' s for 1 s at x3)')}
   finally{G.quietEvents=q;G.speed=sp}}
  // (the owner, 2026-12-13: "the timer is quicker than 8 secs": it counted on the way in. Now only once you stand there, and its
  // seconds shown are real ones at the speed set)
  {const h=()=>S.held.get(inspect.id)||0,a=h(),sp=G.speed;P.tx=P.x+5;P.ty=P.y;S.frame(1);const walked=h()-a;P.tx=P.ty=null;
   G.speed=2;const L2=S.timer().left;G.speed=1;const L1=S.timer().left;G.speed=sp;
   ok(walked===0&&Math.abs(L2*2-L1)<1e-9,'walking inside the area holds the stay ('+walked+' s counted), and its seconds shown are real ones: '+L1.toFixed(1)+' s at x1, '+L2.toFixed(1)+' s at x2')}
  S.frame(st/2);ok(P.quests.includes(inspect),'half the stay: still inspecting');
  {let bad='';try{t.ctx.save();t.Speech.draw({x:Math.floor(P.x-t.VW/2),y:Math.floor(P.y-t.VH/2)})}catch(x){bad=x.message}finally{t.ctx.restore()}ok(!bad,'its timer drawn over you, no error'+(bad?': '+bad:''))}
  S.frame(st/2+.01);const report=P.quests.find(q=>q.id===run.wait?.id),gold=P.gold;ok(!P.quests.includes(inspect)&&report?.to.town===town.name,'the stay done, inspection advances to the original holding for the report');
  report?.arrive(town);ok(t.QuestChain.store().on.includes(run)&&P.quests.includes(report)&&P.gold===gold,'arriving there does not complete it: it is told in a talk');
  const g=t.QuestTalk.to(report,town),cv=g&&new t.Conversation(new t.GiverSpeaker(g,town)),row=cv&&t.QuestTalk.rows(cv.sp).find(r=>r.act==='qtalk-hand');
  ok(g&&g.role==='reeve'===(t.Givers.of(town).some(x=>x.role==='reeve'))&&row&&/Report/.test(row.label),'the one who gave it hears it: '+(g&&g.name+', the '+g.n)+', "'+(row&&row.label)+'" in their talk');
  if(cv){t.QuestTalk.hand(report,cv,town);ok(!t.QuestChain.store().on.includes(run)&&P.gold===gold+35&&cv.lines.some(l=>l.you&&/fields/.test(l.html)),'reported in the talk: the chain completes and pays its promised gold once')}}
 ok(!ERR.length,'progression checks produce no runtime errors');
});
